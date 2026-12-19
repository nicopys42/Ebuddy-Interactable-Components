// Pure science model for the Carbon and its Compounds lab (NCERT Class 10, Chapter 4).
// No React here: everything is testable with node:test.

export const VALENCY = { H: 1, C: 4, N: 3, O: 2, S: 2, Cl: 1, Br: 1 };
export const VALENCE_ELECTRONS = { H: 1, C: 4, N: 5, O: 6, S: 6, Cl: 7, Br: 7 };
export const ATOMIC_MASS = { H: 1, C: 12, N: 14, O: 16, Na: 23, Cl: 35.5, Br: 80 };
const STEMS = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];

// ---------- formulas and equations ----------

/** Count atoms in a plain formula such as "CH3CH2OH" or "2CH3CH2ONa". Charges (+, -) are ignored. */
export function parseFormula(formula) {
  const counts = {};
  const clean = formula.replace(/[+\-−⁺⁻]/g, '');
  const re = /([A-Z][a-z]?)(\d*)/g;
  let match;
  while ((match = re.exec(clean))) {
    if (!match[1]) continue;
    counts[match[1]] = (counts[match[1]] || 0) + (match[2] ? Number(match[2]) : 1);
  }
  return counts;
}

function addCounts(target, counts, times = 1) {
  for (const [el, k] of Object.entries(counts)) target[el] = (target[el] || 0) + k * times;
  return target;
}

/** equation = { reactants: [[coef, formula]], products: [[coef, formula]] } */
export function sideCounts(side) {
  return side.reduce((acc, [coef, formula]) => addCounts(acc, parseFormula(formula), coef), {});
}

export function isBalanced(equation) {
  const left = sideCounts(equation.reactants);
  const right = sideCounts(equation.products);
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  return [...keys].every((k) => Math.abs((left[k] || 0) - (right[k] || 0)) < 1e-9);
}

export function equationText(equation, arrowLabel = '') {
  const side = (items) => items.map(([c, f]) => `${c === 1 ? '' : c}${f}`).join(' + ');
  return `${side(equation.reactants)} ${arrowLabel ? `—${arrowLabel}→` : '→'} ${side(equation.products)}`;
}

/** Hill order: C, H, then other elements alphabetically. */
export function hillFormula(counts) {
  const keys = Object.keys(counts).filter((k) => counts[k] > 0);
  const ordered = [];
  if (counts.C) ordered.push('C');
  if (counts.C && counts.H) ordered.push('H');
  for (const k of keys.sort()) if (!ordered.includes(k)) ordered.push(k);
  return ordered.map((k) => `${k}${counts[k] === 1 ? '' : counts[k]}`).join('');
}

export function molecularMass(counts) {
  return Object.entries(counts).reduce((sum, [el, k]) => sum + ATOMIC_MASS[el] * k, 0);
}

// ---------- 4.1 covalent bond builder ----------

export const BOND_MOLECULES = {
  H2: { label: 'H₂', name: 'Hydrogen', atoms: [{ el: 'H', x: 360, y: 210 }, { el: 'H', x: 480, y: 210 }], bonds: [[0, 1]] },
  Cl2: { label: 'Cl₂', name: 'Chlorine', atoms: [{ el: 'Cl', x: 360, y: 210 }, { el: 'Cl', x: 480, y: 210 }], bonds: [[0, 1]] },
  O2: { label: 'O₂', name: 'Oxygen', atoms: [{ el: 'O', x: 360, y: 210 }, { el: 'O', x: 480, y: 210 }], bonds: [[0, 1]] },
  N2: { label: 'N₂', name: 'Nitrogen', atoms: [{ el: 'N', x: 360, y: 210 }, { el: 'N', x: 480, y: 210 }], bonds: [[0, 1]] },
  H2O: { label: 'H₂O', name: 'Water', atoms: [{ el: 'O', x: 420, y: 180 }, { el: 'H', x: 320, y: 255 }, { el: 'H', x: 520, y: 255 }], bonds: [[0, 1], [0, 2]] },
  NH3: { label: 'NH₃', name: 'Ammonia', atoms: [{ el: 'N', x: 420, y: 170 }, { el: 'H', x: 300, y: 170 }, { el: 'H', x: 540, y: 170 }, { el: 'H', x: 420, y: 290 }], bonds: [[0, 1], [0, 2], [0, 3]] },
  CH4: { label: 'CH₄', name: 'Methane', atoms: [{ el: 'C', x: 420, y: 205 }, { el: 'H', x: 420, y: 85 }, { el: 'H', x: 300, y: 205 }, { el: 'H', x: 540, y: 205 }, { el: 'H', x: 420, y: 325 }], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  CO2: { label: 'CO₂', name: 'Carbon dioxide', atoms: [{ el: 'O', x: 290, y: 210 }, { el: 'C', x: 420, y: 210 }, { el: 'O', x: 550, y: 210 }], bonds: [[1, 0], [1, 2]] },
};

/** Electrons each atom has in its outer shell, counting shared pairs for both atoms. */
export function shellStatus(molecule, orders) {
  return molecule.atoms.map((atom, index) => {
    let shared = 0;
    molecule.bonds.forEach(([a, b], k) => { if (a === index || b === index) shared += orders[k] || 0; });
    const own = VALENCE_ELECTRONS[atom.el];
    const target = atom.el === 'H' ? 2 : 8;
    const count = own + shared;
    return { el: atom.el, own, shared, unshared: own - shared, count, target, full: count === target };
  });
}

export function isMoleculeComplete(molecule, orders) {
  return shellStatus(molecule, orders).every((s) => s.full);
}

/** A bond can gain a shared pair only if both atoms still have unpaired valence electrons to share. */
export function canAddPair(molecule, orders, bondIndex) {
  if ((orders[bondIndex] || 0) >= 3) return false;
  const status = shellStatus(molecule, orders);
  const [a, b] = molecule.bonds[bondIndex];
  return [a, b].every((i) => status[i].shared < VALENCY[status[i].el]);
}

export function bondName(order) {
  return ['no bond', 'single bond', 'double bond', 'triple bond'][order] || 'no bond';
}

// ---------- 4.2 carbon skeletons ----------

export const BOND_SPACING = 74;

function angleDiff(a, b) {
  const d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
}

const CARDINALS = [-Math.PI / 2, Math.PI / 2, Math.PI, 0];

/** Angles at which to draw the hydrogens of one atom. */
export function hydrogenAngles(neighbours, count, ringOutward = null) {
  if (count <= 0) return [];
  if (ringOutward !== null) return count === 1 ? [ringOutward] : [ringOutward - 0.62, ringOutward + 0.62].slice(0, count);
  if (neighbours.length === 0) return CARDINALS.slice(0, count);
  if (neighbours.length === 1 && count === 1) return [neighbours[0] + Math.PI];
  if (neighbours.length === 1 && count === 2) return [neighbours[0] + Math.PI - Math.PI / 3, neighbours[0] + Math.PI + Math.PI / 3];
  const free = CARDINALS.filter((c) => neighbours.every((n) => angleDiff(c, n) > 0.9));
  const score = (c) => Math.min(...neighbours.map((n) => angleDiff(c, n))) + (Math.abs(Math.sin(c)) < 0.1 ? 0.01 : 0);
  const chosen = free.length > count && count === 1 ? [...free].sort((a, b) => score(b) - score(a)) : free;
  return chosen.slice(0, count);
}

/** Carbon skeleton only: positions of carbons and C–C bonds. */
export function carbonSkeleton(kind, n, centre = { x: 420, y: 215 }, spacing = BOND_SPACING) {
  const atoms = [];
  const bonds = [];
  if (kind === 'ring') {
    const radius = spacing / (2 * Math.sin(Math.PI / n));
    for (let i = 0; i < n; i += 1) {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
      atoms.push({ el: 'C', x: centre.x + radius * Math.cos(a), y: centre.y + radius * Math.sin(a) });
      bonds.push({ a: i, b: (i + 1) % n, order: 1 });
    }
    return { kind, n, atoms, bonds, ringCentre: centre };
  }
  const main = kind === 'branched' ? n - 1 : n;
  for (let i = 0; i < main; i += 1) atoms.push({ el: 'C', x: centre.x + (i - (main - 1) / 2) * spacing, y: centre.y + (kind === 'branched' ? 30 : 0) });
  for (let i = 0; i < main - 1; i += 1) bonds.push({ a: i, b: i + 1, order: 1 });
  if (kind === 'branched') {
    atoms.push({ el: 'C', x: atoms[1].x, y: atoms[1].y - spacing });
    bonds.push({ a: 1, b: main, order: 1 });
  }
  return { kind, n, atoms, bonds, ringCentre: null };
}

export function bondTotals(molecule) {
  const totals = molecule.atoms.map(() => 0);
  for (const bond of molecule.bonds) { totals[bond.a] += bond.order; totals[bond.b] += bond.order; }
  return totals;
}

/** Fill free carbon valencies with hydrogen atoms (positions included for drawing). */
export function addHydrogens(molecule, spacing = BOND_SPACING) {
  const atoms = molecule.atoms.map((a) => ({ ...a }));
  const bonds = molecule.bonds.map((b) => ({ ...b }));
  const totals = bondTotals(molecule);
  const distance = spacing * 0.66;
  molecule.atoms.forEach((atom, index) => {
    if (atom.el !== 'C') return;
    const count = VALENCY.C - totals[index];
    const neighbours = molecule.bonds.filter((b) => b.a === index || b.b === index).map((b) => {
      const other = molecule.atoms[b.a === index ? b.b : b.a];
      return Math.atan2(other.y - atom.y, other.x - atom.x);
    });
    const outward = molecule.ringCentre ? Math.atan2(atom.y - molecule.ringCentre.y, atom.x - molecule.ringCentre.x) : null;
    for (const angle of hydrogenAngles(neighbours, count, outward)) {
      atoms.push({ el: 'H', x: atom.x + distance * Math.cos(angle), y: atom.y + distance * Math.sin(angle) });
      bonds.push({ a: index, b: atoms.length - 1, order: 1 });
    }
  });
  return { ...molecule, atoms, bonds };
}

export function elementCounts(molecule) {
  return molecule.atoms.reduce((acc, a) => { acc[a.el] = (acc[a.el] || 0) + 1; return acc; }, {});
}

/** Every atom uses exactly its valency (C 4, H 1, O 2, Cl 1). */
export function valencySatisfied(molecule) {
  const totals = bondTotals(molecule);
  return molecule.atoms.every((a, i) => totals[i] === VALENCY[a.el]);
}

export function maxOrderFor(kind) { return kind === 'ring' ? 2 : 3; }

/** Try the next bond order on a C–C bond (single → double → triple → single). */
export function cycleBondOrder(skeleton, orders, index) {
  const max = maxOrderFor(skeleton.kind);
  const next = orders[index] >= max ? 1 : orders[index] + 1;
  const trial = orders.map((o, i) => (i === index ? next : o));
  const withOrders = { ...skeleton, bonds: skeleton.bonds.map((b, i) => ({ ...b, order: trial[i] })) };
  const over = bondTotals(withOrders).findIndex((t) => t > 4);
  if (over >= 0) {
    const reset = orders.map((o, i) => (i === index ? 1 : o));
    return { orders: reset, ok: false, message: 'A carbon atom can form only 4 bonds (valency 4), so this bond goes back to single.' };
  }
  return { orders: trial, ok: true, message: '' };
}

export function buildHydrocarbon(kind, n, orders, centre, spacing = BOND_SPACING) {
  const skeleton = carbonSkeleton(kind, n, centre, spacing);
  const withOrders = { ...skeleton, bonds: skeleton.bonds.map((b, i) => ({ ...b, order: orders?.[i] || 1 })) };
  return addHydrogens(withOrders, spacing);
}

export function alkaneName(n) { return `${STEMS[n - 1]}ane`; }

/** NCERT-level classification and name of a hydrocarbon from its skeleton. */
export function describeHydrocarbon(kind, n, orders) {
  const doubles = orders.filter((o) => o === 2).length;
  const triples = orders.filter((o) => o === 3).length;
  const saturated = doubles === 0 && triples === 0;
  const hydrogens = 2 * n + 2 - (kind === 'ring' ? 2 : 0) - 2 * doubles - 4 * triples;
  const formula = hillFormula({ C: n, H: hydrogens });
  let family = saturated ? 'Alkane' : triples ? 'Alkyne' : 'Alkene';
  let name = null;
  if (kind === 'straight') {
    if (saturated) name = alkaneName(n);
    else if (doubles + triples === 1) name = `${STEMS[n - 1]}${triples ? 'yne' : 'ene'}`;
  } else if (kind === 'branched') {
    if (saturated) name = `branched isomer of ${alkaneName(n)}`;
  } else if (kind === 'ring') {
    family = saturated ? 'Cyclic, saturated' : 'Cyclic, unsaturated';
    if (saturated) name = `cyclo${alkaneName(n)}`;
    else if (n === 6 && doubles === 3 && orders.every((o, i) => o !== orders[(i + 1) % 6])) name = 'benzene';
  }
  const sharedPairs = (n - 1 + (kind === 'ring' ? 1 : 0)) + doubles + 2 * triples + hydrogens;
  return { formula, hydrogens, saturated, family, name, doubles, triples, sharedPairs };
}

// ---------- 4.2.3 – 4.2.5 functional groups and names ----------

export const FUNCTIONAL_GROUPS = {
  none: { label: 'None', cls: 'Alkane', formula: '—', minN: 1 },
  Cl: { label: '–Cl', cls: 'Halo (chloro) alkane', formula: '—Cl', minN: 1 },
  Br: { label: '–Br', cls: 'Halo (bromo) alkane', formula: '—Br', minN: 1 },
  OH: { label: '–OH', cls: 'Alcohol', formula: '—OH', minN: 1 },
  CHO: { label: '–CHO', cls: 'Aldehyde', formula: '—CHO', minN: 1 },
  CO: { label: '–CO–', cls: 'Ketone', formula: '—CO—', minN: 3 },
  COOH: { label: '–COOH', cls: 'Carboxylic acid', formula: '—COOH', minN: 1 },
  ene: { label: 'C=C', cls: 'Alkene', formula: 'C=C', minN: 2 },
  yne: { label: 'C≡C', cls: 'Alkyne', formula: 'C≡C', minN: 2 },
};

/** Name by NCERT Table 4.4 rules, with the steps used. */
export function nameCompound(n, group) {
  const parent = alkaneName(n);
  const stem = parent.slice(0, -1); // drop final 'e'
  switch (group) {
    case 'Cl': return { name: `chloro${parent}`, rule: `chloro + ${parent}` };
    case 'Br': return { name: `bromo${parent}`, rule: `bromo + ${parent}` };
    case 'OH': return { name: `${stem}ol`, rule: `${parent} − e + ol` };
    case 'CHO': return { name: `${stem}al`, rule: `${parent} − e + al` };
    case 'CO': return { name: `${stem}one`, rule: `${parent} − e + one` };
    case 'COOH': return { name: `${stem}oic acid`, rule: `${parent} − e + oic acid` };
    case 'ene': return { name: `${STEMS[n - 1]}ene`, rule: `${parent}: ane → ene` };
    case 'yne': return { name: `${STEMS[n - 1]}yne`, rule: `${parent}: ane → yne` };
    default: return { name: parent, rule: `${n} carbon${n > 1 ? 's' : ''} → ${parent}` };
  }
}

/** Condensed formula in NCERT style (e.g. CH3CH2OH, CH3COCH3, CH3COOH). */
export function condensedFormula(n, group) {
  const middle = (k) => 'CH2'.repeat(Math.max(0, k));
  switch (group) {
    case 'Cl': case 'Br': return n === 1 ? `CH3${group}` : `CH3${middle(n - 2)}CH2${group}`;
    case 'OH': return n === 1 ? 'CH3OH' : `CH3${middle(n - 2)}CH2OH`;
    case 'CHO': return n === 1 ? 'HCHO' : `CH3${middle(n - 2)}CHO`;
    case 'COOH': return n === 1 ? 'HCOOH' : `CH3${middle(n - 2)}COOH`;
    case 'CO': return `CH3CO${middle(n - 3)}CH3`;
    case 'ene': return n === 2 ? 'CH2=CH2' : `CH2=CH${middle(n - 3)}CH3`;
    case 'yne': return n === 2 ? 'CH≡CH' : `CH≡C${middle(n - 3)}CH3`;
    default: return n === 1 ? 'CH4' : `CH3${middle(n - 2)}CH3`;
  }
}

/** Straight chain of n carbons carrying one functional group, with positions for drawing. */
export function buildFunctionalCompound(n, group, centre = { x: 420, y: 230 }, spacing = BOND_SPACING) {
  const extraRight = group === 'OH' || group === 'COOH' ? 1.4 : group === 'Cl' || group === 'Br' ? 0.85 : 0;
  const shiftedCentre = { x: centre.x - (extraRight * spacing) / 2, y: centre.y };
  const skeleton = carbonSkeleton('straight', n, shiftedCentre, spacing);
  if (group === 'ene') skeleton.bonds[0].order = 2;
  if (group === 'yne') skeleton.bonds[0].order = 3;
  const atoms = skeleton.atoms;
  const bonds = skeleton.bonds;
  const t = n - 1;
  const end = atoms[t];
  const add = (el, x, y, from, order = 1) => { atoms.push({ el, x, y }); bonds.push({ a: from, b: atoms.length - 1, order }); return atoms.length - 1; };
  if (group === 'Cl' || group === 'Br') add(group, end.x + spacing * 0.85, end.y, t);
  if (group === 'OH') { const o = add('O', end.x + spacing * 0.85, end.y, t); add('H', atoms[o].x + spacing * 0.6, end.y, o); }
  if (group === 'CHO') add('O', end.x, end.y - spacing * 0.85, t, 2);
  if (group === 'COOH') { add('O', end.x, end.y - spacing * 0.85, t, 2); const o = add('O', end.x + spacing * 0.85, end.y, t); add('H', atoms[o].x + spacing * 0.6, end.y, o); }
  if (group === 'CO') add('O', atoms[1].x, atoms[1].y - spacing * 0.85, 1, 2);
  return addHydrogens({ ...skeleton, atoms, bonds }, spacing);
}

// ---------- 4.2.4 homologous series ----------

// Boiling points in K (rounded reference values; NCERT Table 4.1 gives methane 111 K and ethanol 351 K).
const BOILING_POINTS = {
  alkane: [111, 185, 231, 273, 309, 342, 372, 399, 424, 447],
  alkene: [null, 169, 225, 267, 303, 337, 367, 394, 420, 444],
  alkyne: [null, 189, 250, 281, 313, 344, 373, 399, 424, 447],
  alcohol: [338, 351, 370, 391, 411, 430, 449, 468, 487, 504],
};

export const SERIES = {
  alkane: { label: 'Alkanes', general: 'CₙH₂ₙ₊₂', group: 'none', minN: 1 },
  alkene: { label: 'Alkenes', general: 'CₙH₂ₙ', group: 'ene', minN: 2 },
  alkyne: { label: 'Alkynes', general: 'CₙH₂ₙ₋₂', group: 'yne', minN: 2 },
  alcohol: { label: 'Alcohols', general: 'CₙH₂ₙ₊₁OH', group: 'OH', minN: 1 },
};

export function seriesMember(series, n) {
  const counts = series === 'alkane' ? { C: n, H: 2 * n + 2 }
    : series === 'alkene' ? { C: n, H: 2 * n }
      : series === 'alkyne' ? { C: n, H: 2 * n - 2 }
        : { C: n, H: 2 * n + 2, O: 1 };
  const formula = series === 'alcohol' ? `${n === 1 ? 'C' : `C${n}`}H${2 * n + 1}OH` : hillFormula(counts);
  return {
    n,
    formula,
    counts,
    mass: molecularMass(counts),
    name: nameCompound(n, SERIES[series].group).name,
    boilingPoint: BOILING_POINTS[series][n - 1],
  };
}

// ---------- 4.3.1 combustion ----------

export const FUELS = {
  methane: { label: 'Methane', formula: 'CH4', saturated: true, state: 'gas (CNG, bio-gas)' },
  ethanol: { label: 'Ethanol', formula: 'CH3CH2OH', saturated: true, state: 'liquid (alcohol)' },
  naphthalene: { label: 'Naphthalene', formula: 'C10H8', saturated: false, state: 'solid' },
  ethyne: { label: 'Ethyne', formula: 'C2H2', saturated: false, state: 'gas' },
};

function gcd(a, b) { return b ? gcd(b, a % b) : a; }

/** Balanced complete-combustion equation for any CxHyOz fuel. */
export function combustionEquation(fuelFormula) {
  const { C = 0, H = 0, O = 0 } = parseFormula(fuelFormula);
  // x CO2 + y/2 H2O ; O2 = x + y/4 - z/2. Multiply by 4 to clear fractions then reduce.
  let fuel = 4;
  let oxygen = 4 * C + H - 2 * O;
  let co2 = 4 * C;
  let water = 2 * H;
  const g = [fuel, oxygen, co2, water].filter(Boolean).reduce((acc, v) => gcd(acc, v));
  fuel /= g; oxygen /= g; co2 /= g; water /= g;
  return {
    reactants: [[fuel, fuelFormula], [oxygen, 'O2']],
    products: [[co2, 'CO2'], ...(water ? [[water, 'H2O']] : [])],
  };
}

/** Flame seen in Activity 4.3 / 4.4. airHole: 0 (closed) to 100 (fully open). */
export function flameFor({ saturated, airHole, supply = 'air' }) {
  if (supply === 'oxygen') return { type: 'blue', complete: true, soot: false };
  if (!saturated) return { type: 'sooty', complete: false, soot: true };
  return airHole >= 50 ? { type: 'blue', complete: true, soot: false } : { type: 'sooty', complete: false, soot: true };
}

// ---------- 4.3.2 oxidation ----------

export const OXIDISERS = {
  kmno4: { label: 'Alkaline KMnO₄ (5%)', colour: '#8a2f8f', spentColour: 'transparent' },
  k2cr2o7: { label: 'Acidified K₂Cr₂O₇', colour: '#e07a1f', spentColour: '#5f9a55' },
};

export const OXIDATION_EQUATION = { reactants: [[1, 'CH3CH2OH'], [2, 'O']], products: [[1, 'CH3COOH'], [1, 'H2O']] };

/** Each drop of oxidising agent oxidises one portion of ethanol until none is left. */
export function oxidationAfterDrops(drops, ethanolPortions = 6) {
  const oxidised = Math.min(drops, ethanolPortions);
  const excess = Math.max(0, drops - ethanolPortions);
  return { ethanolLeft: ethanolPortions - oxidised, acidFormed: oxidised, excess, colourPersists: excess > 0 };
}

// ---------- 4.3.3 addition, 4.3.4 substitution ----------

export const HYDROGENATION_EQUATION = { reactants: [[1, 'C2H4'], [1, 'H2']], products: [[1, 'C2H6']] };

/** Add one H2 across the first multiple bond. Returns null if there is no multiple bond. */
export function hydrogenateOnce(orders) {
  const index = orders.findIndex((o) => o > 1);
  if (index < 0) return null;
  return orders.map((o, i) => (i === index ? o - 1 : o));
}

const CHLORO = [
  { formula: 'CH4', name: 'Methane' },
  { formula: 'CH3Cl', name: 'Chloromethane' },
  { formula: 'CH2Cl2', name: 'Dichloromethane' },
  { formula: 'CHCl3', name: 'Trichloromethane (chloroform)' },
  { formula: 'CCl4', name: 'Tetrachloromethane' },
];

export function chlorinationStep(step) {
  const s = Math.max(0, Math.min(4, step));
  const current = CHLORO[s];
  const equation = s === 0 ? null : { reactants: [[1, CHLORO[s - 1].formula], [1, 'Cl2']], products: [[1, current.formula], [1, 'HCl']] };
  return { ...current, chlorines: s, hydrogens: 4 - s, hclFormed: s, equation };
}

/** In sunlight each Cl2 replaces one H; in the dark nothing happens. */
export function addChlorine(step, sunlight) {
  if (!sunlight || step >= 4) return step;
  return step + 1;
}

// ---------- 4.4 ethanol and ethanoic acid ----------

export const SODIUM_EQUATION = { reactants: [[2, 'Na'], [2, 'CH3CH2OH']], products: [[2, 'CH3CH2ONa'], [1, 'H2']] };
export const DEHYDRATION_EQUATION = { reactants: [[1, 'CH3CH2OH']], products: [[1, 'C2H4'], [1, 'H2O']] };
export const DEHYDRATION_TEMPERATURE = 443;
export const ESTER_EQUATION = { reactants: [[1, 'CH3COOH'], [1, 'CH3CH2OH']], products: [[1, 'CH3COOCH2CH3'], [1, 'H2O']] };
export const SAPONIFICATION_EQUATION = { reactants: [[1, 'CH3COOC2H5'], [1, 'NaOH']], products: [[1, 'C2H5OH'], [1, 'CH3COONa']] };
export const NEUTRALISATION_EQUATION = { reactants: [[1, 'NaOH'], [1, 'CH3COOH']], products: [[1, 'CH3COONa'], [1, 'H2O']] };
export const CARBONATE_EQUATIONS = {
  Na2CO3: { reactants: [[2, 'CH3COOH'], [1, 'Na2CO3']], products: [[2, 'CH3COONa'], [1, 'H2O'], [1, 'CO2']] },
  NaHCO3: { reactants: [[1, 'CH3COOH'], [1, 'NaHCO3']], products: [[1, 'CH3COONa'], [1, 'H2O'], [1, 'CO2']] },
};

/** Hydrogen from sodium and excess ethanol: 2 mol Na give 1 mol H2 (about 24 L per mol at room conditions). */
export function hydrogenFromSodium(sodiumMg) {
  const mmolNa = sodiumMg / ATOMIC_MASS.Na;
  const mmolH2 = mmolNa / 2;
  return { mmolNa, mmolH2, volumeMl: mmolH2 * 24 };
}

export function dehydrationProduct(temperatureK) {
  return temperatureK >= DEHYDRATION_TEMPERATURE ? 'ethene' : null;
}

const ACETIC_KA = 1.8e-5;

/** pH of a dilute acid. HCl is completely ionised; ethanoic acid is a weak acid. */
export function acidPH(acid, molar) {
  if (acid === 'HCl') return -Math.log10(molar);
  const h = (-ACETIC_KA + Math.sqrt(ACETIC_KA * ACETIC_KA + 4 * ACETIC_KA * molar)) / 2;
  return -Math.log10(h);
}

export function universalIndicatorColour(pH) {
  const stops = [[0, '#c62f2a'], [1, '#d9412b'], [2, '#e8622d'], [3, '#f08a2f'], [4, '#f4b13a'], [5, '#e9cf44'], [6, '#c4d34a'], [7, '#73b752']];
  const p = Math.max(0, Math.min(7, pH));
  const i = Math.min(stops.length - 2, Math.floor(p));
  return p - i < 0.5 ? stops[i][1] : stops[i + 1][1];
}

/** Simplified: fraction of the acid turned into ester after warming (equilibrium about two-thirds). */
export function esterFraction(minutes) {
  return 0.67 * (1 - Math.exp(-Math.max(0, minutes) / 2.5));
}

export const ESTER_SMELL_THRESHOLD = 0.55;

/** CO2 given by a carbonate (2 acid : 1 CO2) or a hydrogencarbonate (1 acid : 1 CO2). */
export function co2FromAcid(salt, mmolAcid) {
  return salt === 'Na2CO3' ? mmolAcid / 2 : mmolAcid;
}

// ---------- 4.5 soaps and detergents ----------

/** Activity 4.11 / 4.12: foam and scum. */
export function foamTest({ water, cleanser }) {
  const scum = water === 'hard' && cleanser === 'soap';
  return { scum, foam: scum ? 'little' : 'lots' };
}

/** Positions for soap molecules around a micelle core. In water the tails point in; in a hydrocarbon the ionic heads point in. */
export function micelleLayout(count, solvent, coreRadius = 62, length = 46) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (2 * Math.PI * i) / count;
    const inner = coreRadius - 10;
    const outer = inner + length;
    const headRadius = solvent === 'water' ? outer : inner;
    const tailRadius = solvent === 'water' ? inner : outer;
    return { angle, headRadius, tailRadius };
  });
}
