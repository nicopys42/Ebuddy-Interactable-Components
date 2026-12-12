function validNode(node, nodeCount) {
  return Number.isInteger(node) && node >= 0 && node < nodeCount;
}

function find(parent, node) {
  if (parent[node] !== node) parent[node] = find(parent, parent[node]);
  return parent[node];
}

function union(parent, a, b) {
  const ra = find(parent, a);
  const rb = find(parent, b);
  if (ra !== rb) parent[rb] = ra;
}

function solveLinearSystem(matrix, vector) {
  const n = vector.length;
  const a = matrix.map((row, index) => [...row, vector[index]]);
  for (let column = 0; column < n; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < n; row += 1) {
      if (Math.abs(a[row][column]) > Math.abs(a[pivot][column])) pivot = row;
    }
    if (Math.abs(a[pivot][column]) < 1e-12) return null;
    [a[column], a[pivot]] = [a[pivot], a[column]];
    const divisor = a[column][column];
    for (let cell = column; cell <= n; cell += 1) a[column][cell] /= divisor;
    for (let row = 0; row < n; row += 1) {
      if (row === column) continue;
      const factor = a[row][column];
      for (let cell = column; cell <= n; cell += 1) a[row][cell] -= factor * a[column][cell];
    }
  }
  return a.map((row) => row[n]);
}

/** Solve a resistor network with one ideal DC source and ideal connecting wires. */
export function calculateDcNetwork({ nodeCount, edges, positiveNode, negativeNode, supplyVoltage }) {
  if (!Number.isInteger(nodeCount) || nodeCount < 2) throw new RangeError('nodeCount must be an integer of at least two.');
  if (!Number.isFinite(supplyVoltage) || supplyVoltage <= 0) throw new RangeError('supplyVoltage must be positive and finite.');
  if (!validNode(positiveNode, nodeCount) || !validNode(negativeNode, nodeCount) || positiveNode === negativeNode) throw new RangeError('Source terminals must be different valid nodes.');
  if (!Array.isArray(edges)) throw new TypeError('edges must be an array.');
  for (const edge of edges) {
    if (!edge || !validNode(edge.from, nodeCount) || !validNode(edge.to, nodeCount) || edge.from === edge.to) throw new RangeError('Every component must connect two different valid nodes.');
    if (edge.type === 'resistor') {
      if (!Number.isFinite(edge.resistance) || edge.resistance <= 0) throw new RangeError('Resistor values must be positive and finite.');
    } else if (edge.type !== 'wire') throw new TypeError('Component type must be wire or resistor.');
  }

  const parent = Array.from({ length: nodeCount }, (_, node) => node);
  edges.filter((edge) => edge.type === 'wire').forEach((edge) => union(parent, edge.from, edge.to));
  const groups = Array.from({ length: nodeCount }, (_, node) => find(parent, node));
  const positiveGroup = groups[positiveNode];
  const negativeGroup = groups[negativeNode];
  if (positiveGroup === negativeGroup) return { status: 'short', nodeVoltages: null, componentReadings: null, current: null, equivalentResistance: null };

  const resistors = edges.filter((edge) => edge.type === 'resistor').map((edge) => ({
    ...edge,
    fromGroup: groups[edge.from],
    toGroup: groups[edge.to],
  }));
  const adjacency = new Map();
  for (const edge of resistors) {
    if (edge.fromGroup === edge.toGroup) continue;
    if (!adjacency.has(edge.fromGroup)) adjacency.set(edge.fromGroup, new Set());
    if (!adjacency.has(edge.toGroup)) adjacency.set(edge.toGroup, new Set());
    adjacency.get(edge.fromGroup).add(edge.toGroup);
    adjacency.get(edge.toGroup).add(edge.fromGroup);
  }

  const reachable = new Set([positiveGroup]);
  const queue = [positiveGroup];
  while (queue.length) {
    const current = queue.shift();
    for (const next of adjacency.get(current) || []) {
      if (!reachable.has(next)) { reachable.add(next); queue.push(next); }
    }
  }
  if (!reachable.has(negativeGroup)) return { status: 'open', nodeVoltages: null, componentReadings: null, current: 0, equivalentResistance: Infinity };

  const unknownGroups = [...reachable].filter((group) => group !== positiveGroup && group !== negativeGroup);
  const unknownIndex = new Map(unknownGroups.map((group, index) => [group, index]));
  const matrix = unknownGroups.map(() => unknownGroups.map(() => 0));
  const vector = unknownGroups.map(() => 0);
  const fixedVoltage = (group) => group === positiveGroup ? supplyVoltage : group === negativeGroup ? 0 : null;

  for (const edge of resistors) {
    const a = edge.fromGroup;
    const b = edge.toGroup;
    if (a === b || !reachable.has(a) || !reachable.has(b)) continue;
    const conductance = 1 / edge.resistance;
    const ia = unknownIndex.get(a);
    const ib = unknownIndex.get(b);
    if (ia !== undefined) {
      matrix[ia][ia] += conductance;
      if (ib !== undefined) matrix[ia][ib] -= conductance;
      else vector[ia] += conductance * fixedVoltage(b);
    }
    if (ib !== undefined) {
      matrix[ib][ib] += conductance;
      if (ia !== undefined) matrix[ib][ia] -= conductance;
      else vector[ib] += conductance * fixedVoltage(a);
    }
  }

  const unknownVoltages = solveLinearSystem(matrix, vector);
  if (unknownVoltages === null) return { status: 'invalid', reason: 'singular-network', nodeVoltages: null, componentReadings: null, current: null, equivalentResistance: null };
  const groupVoltage = new Map([[positiveGroup, supplyVoltage], [negativeGroup, 0]]);
  unknownGroups.forEach((group, index) => groupVoltage.set(group, unknownVoltages[index]));
  const nodeVoltages = groups.map((group) => reachable.has(group) ? groupVoltage.get(group) : null);
  const componentReadings = edges.map((edge) => {
    if (edge.type === 'wire') return { voltage: 0, current: null };
    const a = groupVoltage.get(groups[edge.from]);
    const b = groupVoltage.get(groups[edge.to]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { voltage: null, current: null };
    const signedVoltage = a - b;
    return { voltage: Math.abs(signedVoltage), current: Math.abs(signedVoltage / edge.resistance), polarity: Math.sign(signedVoltage) };
  });
  const current = resistors.reduce((sum, edge) => {
    if (edge.fromGroup === positiveGroup && edge.toGroup !== positiveGroup) return sum + (supplyVoltage - (groupVoltage.get(edge.toGroup) ?? supplyVoltage)) / edge.resistance;
    if (edge.toGroup === positiveGroup && edge.fromGroup !== positiveGroup) return sum + (supplyVoltage - (groupVoltage.get(edge.fromGroup) ?? supplyVoltage)) / edge.resistance;
    return sum;
  }, 0);
  return {
    status: 'closed',
    nodeVoltages,
    componentReadings,
    current,
    equivalentResistance: current > 0 ? supplyVoltage / current : Infinity,
  };
}
