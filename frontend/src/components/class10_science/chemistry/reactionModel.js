// Pure chemistry model for the Class 10 "Chemical Reactions and Equations" lab.
// Every equation here comes from NCERT Science Class X, Chapter 1 (and Activity 3.14 for rusting).

export const ELEMENTS = {
  H: { name: 'Hydrogen', color: '#f4f2ea', ink: '#29343b', r: 8 },
  O: { name: 'Oxygen', color: '#d4473d', ink: '#ffffff', r: 11 },
  C: { name: 'Carbon', color: '#3c4247', ink: '#ffffff', r: 11 },
  N: { name: 'Nitrogen', color: '#3f6fc0', ink: '#ffffff', r: 11 },
  Cl: { name: 'Chlorine', color: '#5fae4a', ink: '#ffffff', r: 12 },
  Na: { name: 'Sodium', color: '#8a62b8', ink: '#ffffff', r: 13 },
  K: { name: 'Potassium', color: '#6b4c9a', ink: '#ffffff', r: 14 },
  Mg: { name: 'Magnesium', color: '#7fae6a', ink: '#ffffff', r: 13 },
  Ca: { name: 'Calcium', color: '#8f9a86', ink: '#ffffff', r: 14 },
  Fe: { name: 'Iron', color: '#b0703a', ink: '#ffffff', r: 13 },
  Cu: { name: 'Copper', color: '#c9743f', ink: '#ffffff', r: 13 },
  Zn: { name: 'Zinc', color: '#7c8c9c', ink: '#ffffff', r: 13 },
  S: { name: 'Sulphur', color: '#e2bd2f', ink: '#29343b', r: 12 },
  Ag: { name: 'Silver', color: '#b9bfc4', ink: '#29343b', r: 13 },
  Ba: { name: 'Barium', color: '#2f8a86', ink: '#ffffff', r: 14 },
  Pb: { name: 'Lead', color: '#55606e', ink: '#ffffff', r: 14 },
  I: { name: 'Iodine', color: '#7b3f8c', ink: '#ffffff', r: 13 },
  // Groups of atoms (ions) drawn as one particle in the reaction-type view.
  SO4: { name: 'Sulphate', color: '#e2bd2f', ink: '#29343b', r: 16, label: 'SO₄', group: true },
  NO3: { name: 'Nitrate', color: '#5d86cf', ink: '#ffffff', r: 16, label: 'NO₃', group: true },
};

// Molecule pictures: [unit, dx, dy] in viewBox pixels around the molecule centre.
export const SPECIES = {
  Mg: { formula: 'Mg', name: 'Magnesium', layout: [['Mg', 0, 0]] },
  O2: { formula: 'O2', name: 'Oxygen', layout: [['O', -10, 0], ['O', 10, 0]] },
  MgO: { formula: 'MgO', name: 'Magnesium oxide', layout: [['Mg', -11, 0], ['O', 12, 0]] },
  H2: { formula: 'H2', name: 'Hydrogen', layout: [['H', -7, 0], ['H', 7, 0]] },
  H2O: { formula: 'H2O', name: 'Water', layout: [['O', 0, -3], ['H', -13, 8], ['H', 13, 8]] },
  Fe: { formula: 'Fe', name: 'Iron', layout: [['Fe', 0, 0]] },
  Fe3O4: { formula: 'Fe3O4', name: 'Iron oxide', layout: [['Fe', -22, -11], ['Fe', 0, -11], ['Fe', 22, -11], ['O', -30, 11], ['O', -10, 11], ['O', 10, 11], ['O', 30, 11]] },
  Zn: { formula: 'Zn', name: 'Zinc', layout: [['Zn', 0, 0]] },
  H2SO4: { formula: 'H2SO4', name: 'Sulphuric acid', layout: [['S', 0, 0], ['O', 0, -20], ['O', 0, 20], ['O', -20, 0], ['O', 20, 0], ['H', -34, 0], ['H', 34, 0]] },
  ZnSO4: { formula: 'ZnSO4', name: 'Zinc sulphate', layout: [['Zn', -38, 0], ['O', -20, 0], ['S', 0, 0], ['O', 0, -20], ['O', 0, 20], ['O', 20, 0]] },
  CH4: { formula: 'CH4', name: 'Methane', layout: [['C', 0, 0], ['H', 0, -17], ['H', 0, 17], ['H', -17, 0], ['H', 17, 0]] },
  CO2: { formula: 'CO2', name: 'Carbon dioxide', layout: [['O', -20, 0], ['C', 0, 0], ['O', 20, 0]] },
  Cl2: { formula: 'Cl2', name: 'Chlorine', layout: [['Cl', -11, 0], ['Cl', 11, 0]] },
  HCl: { formula: 'HCl', name: 'Hydrogen chloride', layout: [['H', -10, 0], ['Cl', 8, 0]] },
  Na: { formula: 'Na', name: 'Sodium', layout: [['Na', 0, 0]] },
  NaOH: { formula: 'NaOH', name: 'Sodium hydroxide', layout: [['Na', -14, 0], ['O', 9, 0], ['H', 23, -6]] },
  N2: { formula: 'N2', name: 'Nitrogen', layout: [['N', -10, 0], ['N', 10, 0]] },
  NH3: { formula: 'NH3', name: 'Ammonia', layout: [['N', 0, -4], ['H', -15, 7], ['H', 15, 7], ['H', 0, 16]] },
  CaO: { formula: 'CaO', name: 'Calcium oxide', layout: [['Ca', -12, 0], ['O', 13, 0]] },
  'Ca(OH)2': { formula: 'Ca(OH)2', name: 'Calcium hydroxide', layout: [['O', -24, 0], ['Ca', 0, 0], ['O', 24, 0], ['H', -38, -7], ['H', 38, -7]] },
  CaCO3: { formula: 'CaCO3', name: 'Calcium carbonate', layout: [['Ca', -34, 6], ['C', 4, 0], ['O', 4, -20], ['O', 22, 10], ['O', -14, 10]] },
  'Pb(NO3)2': { formula: 'Pb(NO3)2', name: 'Lead nitrate', layout: [['Pb', 0, 0], ['N', -28, 0], ['O', -40, -16], ['O', -40, 16], ['O', -16, -18], ['N', 28, 0], ['O', 40, -16], ['O', 40, 16], ['O', 16, 18]] },
  PbO: { formula: 'PbO', name: 'Lead oxide', layout: [['Pb', -12, 0], ['O', 13, 0]] },
  NO2: { formula: 'NO2', name: 'Nitrogen dioxide', layout: [['N', 0, -4], ['O', -17, 7], ['O', 17, 7]] },
  AgCl: { formula: 'AgCl', name: 'Silver chloride', layout: [['Ag', -12, 0], ['Cl', 13, 0]] },
  Ag: { formula: 'Ag', name: 'Silver', layout: [['Ag', 0, 0]] },
  Cu: { formula: 'Cu', name: 'Copper', layout: [['Cu', 0, 0]] },
  CuO: { formula: 'CuO', name: 'Copper(II) oxide', layout: [['Cu', -12, 0], ['O', 12, 0]] },
  ZnO: { formula: 'ZnO', name: 'Zinc oxide', layout: [['Zn', -12, 0], ['O', 12, 0]] },
  C: { formula: 'C', name: 'Carbon', layout: [['C', 0, 0]] },
  CO: { formula: 'CO', name: 'Carbon monoxide', layout: [['C', -10, 0], ['O', 10, 0]] },
  Pb: { formula: 'Pb', name: 'Lead', layout: [['Pb', 0, 0]] },
  // Ionic compounds drawn with their sulphate / nitrate group as one particle.
  'CuSO4~ion': { formula: 'CuSO4', name: 'Copper sulphate', layout: [['Cu', -15, 0], ['SO4', 14, 0]] },
  'FeSO4~ion': { formula: 'FeSO4', name: 'Iron sulphate', layout: [['Fe', -15, 0], ['SO4', 14, 0]] },
  'ZnSO4~ion': { formula: 'ZnSO4', name: 'Zinc sulphate', layout: [['Zn', -15, 0], ['SO4', 14, 0]] },
  'Na2SO4~ion': { formula: 'Na2SO4', name: 'Sodium sulphate', layout: [['Na', -18, -14], ['Na', -18, 14], ['SO4', 12, 0]] },
  BaCl2: { formula: 'BaCl2', name: 'Barium chloride', layout: [['Cl', -24, 0], ['Ba', 0, 0], ['Cl', 24, 0]] },
  'BaSO4~ion': { formula: 'BaSO4', name: 'Barium sulphate', layout: [['Ba', -15, 0], ['SO4', 15, 0]] },
  NaCl: { formula: 'NaCl', name: 'Sodium chloride', layout: [['Na', -12, 0], ['Cl', 12, 0]] },
  'Pb(NO3)2~ion': { formula: 'Pb(NO3)2', name: 'Lead nitrate', layout: [['NO3', -29, 0], ['Pb', 0, 0], ['NO3', 29, 0]] },
  KI: { formula: 'KI', name: 'Potassium iodide', layout: [['K', -13, 0], ['I', 13, 0]] },
  PbI2: { formula: 'PbI2', name: 'Lead iodide', layout: [['I', -26, 0], ['Pb', 0, 0], ['I', 26, 0]] },
  'KNO3~ion': { formula: 'KNO3', name: 'Potassium nitrate', layout: [['K', -15, 0], ['NO3', 15, 0]] },
};

// ---------- Formulae and balancing ----------

export function parseFormula(formula) {
  const counts = {};
  const stack = [counts];
  let i = 0;
  const readNumber = () => {
    let digits = '';
    while (i < formula.length && /\d/.test(formula[i])) digits += formula[i++];
    return digits ? Number(digits) : 1;
  };
  while (i < formula.length) {
    const ch = formula[i];
    if (ch === '(') { stack.push({}); i += 1; continue; }
    if (ch === ')') {
      i += 1;
      const group = stack.pop();
      const n = readNumber();
      const top = stack[stack.length - 1];
      for (const [el, c] of Object.entries(group)) top[el] = (top[el] || 0) + c * n;
      continue;
    }
    const match = /^[A-Z][a-z]?/.exec(formula.slice(i));
    if (!match) throw new Error(`Cannot read formula ${formula}`);
    i += match[0].length;
    const n = readNumber();
    const top = stack[stack.length - 1];
    top[match[0]] = (top[match[0]] || 0) + n;
  }
  return counts;
}

function addCounts(target, counts, times) {
  for (const [el, c] of Object.entries(counts)) target[el] = (target[el] || 0) + c * times;
}

export function sideCounts(species, coefficients) {
  const total = {};
  species.forEach((key, index) => addCounts(total, parseFormula(SPECIES[key]?.formula || key), coefficients[index]));
  return total;
}

export function atomTally(equation, coefficients) {
  const lhs = sideCounts(equation.reactants, coefficients.slice(0, equation.reactants.length));
  const rhs = sideCounts(equation.products, coefficients.slice(equation.reactants.length));
  const elements = [];
  for (const key of [...equation.reactants, ...equation.products]) {
    for (const el of Object.keys(parseFormula(SPECIES[key]?.formula || key))) if (!elements.includes(el)) elements.push(el);
  }
  return elements.map((element) => ({ element, lhs: lhs[element] || 0, rhs: rhs[element] || 0 }));
}

export function isBalanced(equation, coefficients) {
  return coefficients.every((c) => c > 0) && atomTally(equation, coefficients).every((row) => row.lhs === row.rhs);
}

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
export function coefficientGcd(coefficients) { return coefficients.reduce((g, c) => gcd(g, c), 0); }

export function balanceStatus(equation, coefficients) {
  if (!isBalanced(equation, coefficients)) return 'unbalanced';
  return coefficientGcd(coefficients) === 1 ? 'balanced' : 'not-simplest';
}

// Hit-and-trial search for the smallest whole-number coefficients.
export function solveBalance(equation, max = 8) {
  const n = equation.reactants.length + equation.products.length;
  let best = null;
  const coeffs = new Array(n).fill(1);
  const visit = (index) => {
    if (index === n) {
      if (isBalanced(equation, coeffs)) {
        const sum = coeffs.reduce((a, b) => a + b, 0);
        if (!best || sum < best.sum) best = { sum, coeffs: [...coeffs] };
      }
      return;
    }
    for (let c = 1; c <= max; c += 1) { coeffs[index] = c; visit(index + 1); }
  };
  visit(0);
  return best ? best.coeffs : null;
}

export const BALANCE_EQUATIONS = [
  { id: 'mg', words: ['Magnesium', 'Oxygen', 'Magnesium oxide'], reactants: ['Mg', 'O2'], products: ['MgO'], states: ['s', 'g', 's'], answer: [2, 1, 2], source: 'Eq. 1.2 · burning magnesium ribbon' },
  { id: 'zn', words: ['Zinc', 'Sulphuric acid', 'Zinc sulphate', 'Hydrogen'], reactants: ['Zn', 'H2SO4'], products: ['ZnSO4', 'H2'], states: ['s', 'aq', 'aq', 'g'], answer: [1, 1, 1, 1], source: 'Eq. 1.3 · Activity 1.3' },
  { id: 'fe', words: ['Iron', 'Steam', 'Iron oxide', 'Hydrogen'], reactants: ['Fe', 'H2O'], products: ['Fe3O4', 'H2'], states: ['s', 'g', 's', 'g'], answer: [3, 4, 1, 4], source: 'Eq. 1.4 → 1.10' },
  { id: 'h2o', words: ['Hydrogen', 'Oxygen', 'Water'], reactants: ['H2', 'O2'], products: ['H2O'], states: ['g', 'g', 'l'], answer: [2, 1, 2], source: 'Eq. 1.16' },
  { id: 'ch4', words: ['Methane', 'Oxygen', 'Carbon dioxide', 'Water'], reactants: ['CH4', 'O2'], products: ['CO2', 'H2O'], states: ['g', 'g', 'g', 'g'], answer: [1, 2, 1, 2], source: 'Eq. 1.17 · burning natural gas' },
  { id: 'hcl', words: ['Hydrogen', 'Chlorine', 'Hydrogen chloride'], reactants: ['H2', 'Cl2'], products: ['HCl'], states: ['g', 'g', 'g'], answer: [1, 1, 2], source: 'Intext question 2(i)' },
  { id: 'na', words: ['Sodium', 'Water', 'Sodium hydroxide', 'Hydrogen'], reactants: ['Na', 'H2O'], products: ['NaOH', 'H2'], states: ['s', 'l', 'aq', 'g'], answer: [2, 2, 2, 1], source: 'Intext question 2(iii)' },
  { id: 'nh3', words: ['Nitrogen', 'Hydrogen', 'Ammonia'], reactants: ['N2', 'H2'], products: ['NH3'], states: ['g', 'g', 'g'], answer: [1, 3, 2], source: 'Exercise 5(a)' },
];

// ---------- Reaction types ----------

export const TYPE_REACTIONS = [
  { id: 'cao', label: 'CaO + H₂O', reactants: [['CaO', 1, 's'], ['H2O', 1, 'l']], products: [['Ca(OH)2', 1, 'aq']], type: 'Combination', energy: 'released', condition: '', source: 'Activity 1.4 · Eq. 1.13',
    note: 'Quick lime and water combine into one product, slaked lime. The beaker becomes hot: heat is given out.',
    scene: { kind: 'beaker', before: '#e9e6dc', after: '#f4f3ee', solidBefore: '#f7f6f0', milky: true, thermometer: 'up' } },
  { id: 'mg', label: '2Mg + O₂', reactants: [['Mg', 2, 's'], ['O2', 1, 'g']], products: [['MgO', 2, 's']], type: 'Combination', energy: 'released', condition: '', source: 'Activity 1.1',
    note: 'Magnesium burns with a dazzling white flame and forms a single product, white magnesium oxide powder. Heat is given out.',
    scene: { kind: 'ribbon' } },
  { id: 'caco3', label: 'CaCO₃ (heat)', reactants: [['CaCO3', 1, 's']], products: [['CaO', 1, 's'], ['CO2', 1, 'g']], type: 'Decomposition', energy: 'heat', condition: 'Heat', source: 'Eq. 1.20',
    note: 'One reactant, limestone, breaks down into quick lime and carbon dioxide when heated. This is thermal decomposition.',
    scene: { kind: 'tube', solidBefore: '#f2f0e8', solidAfter: '#fbfaf5', gas: '#ffffff00', source: 'heat' } },
  { id: 'pbno3', label: '2Pb(NO₃)₂ (heat)', reactants: [['Pb(NO3)2', 2, 's']], products: [['PbO', 2, 's'], ['NO2', 4, 'g'], ['O2', 1, 'g']], type: 'Decomposition', energy: 'heat', condition: 'Heat', source: 'Activity 1.6 · Eq. 1.21',
    note: 'Heating lead nitrate gives off brown fumes of nitrogen dioxide. One reactant gives three products.',
    scene: { kind: 'tube', solidBefore: '#f5f4ef', solidAfter: '#e8c35a', gas: '#a4552a', source: 'heat' } },
  { id: 'agcl', label: '2AgCl (sunlight)', reactants: [['AgCl', 2, 's']], products: [['Ag', 2, 's'], ['Cl2', 1, 'g']], type: 'Decomposition', energy: 'light', condition: 'Sunlight', source: 'Activity 1.8 · Eq. 1.22',
    note: 'White silver chloride turns grey in sunlight as it decomposes into silver and chlorine. Light supplies the energy.',
    scene: { kind: 'dish', solidBefore: '#f7f7f3', solidAfter: '#8c9094', source: 'light' } },
  { id: 'water', label: '2H₂O (electricity)', reactants: [['H2O', 2, 'l']], products: [['H2', 2, 'g'], ['O2', 1, 'g']], type: 'Decomposition', energy: 'electricity', condition: 'Electricity', source: 'Activity 1.7',
    note: 'Electric current splits water. The test tube over one electrode collects twice the volume of gas: hydrogen.',
    scene: { kind: 'electrolysis', source: 'electricity' } },
  { id: 'fecuso4', label: 'Fe + CuSO₄', reactants: [['Fe', 1, 's'], ['CuSO4~ion', 1, 'aq']], products: [['FeSO4~ion', 1, 'aq'], ['Cu', 1, 's']], type: 'Displacement', energy: null, condition: '', source: 'Activity 1.9 · Eq. 1.24',
    note: 'Iron displaces copper from copper sulphate. The blue colour fades and the iron nail gets a brownish coat of copper.',
    scene: { kind: 'nail', before: '#3f8fd0', after: '#9cc7a4' } },
  { id: 'zncuso4', label: 'Zn + CuSO₄', reactants: [['Zn', 1, 's'], ['CuSO4~ion', 1, 'aq']], products: [['ZnSO4~ion', 1, 'aq'], ['Cu', 1, 's']], type: 'Displacement', energy: null, condition: '', source: 'Eq. 1.25',
    note: 'Zinc is more reactive than copper, so it displaces copper from copper sulphate solution.',
    scene: { kind: 'granule', before: '#3f8fd0', after: '#e7eef0' } },
  { id: 'bacl2', label: 'Na₂SO₄ + BaCl₂', reactants: [['Na2SO4~ion', 1, 'aq'], ['BaCl2', 1, 'aq']], products: [['BaSO4~ion', 1, 's'], ['NaCl', 2, 'aq']], type: 'Double displacement', energy: null, condition: '', source: 'Activity 1.10 · Eq. 1.27',
    note: 'The reactants exchange ions. Ba²⁺ and SO₄²⁻ form a white precipitate of barium sulphate.',
    scene: { kind: 'precipitate', before: '#eef4f6', precipitate: '#ffffff' } },
  { id: 'pbi2', label: 'Pb(NO₃)₂ + 2KI', reactants: [['Pb(NO3)2~ion', 1, 'aq'], ['KI', 2, 'aq']], products: [['PbI2', 1, 's'], ['KNO3~ion', 2, 'aq']], type: 'Double displacement', energy: null, condition: '', source: 'Activity 1.2',
    note: 'Lead nitrate and potassium iodide exchange ions. Yellow lead iodide comes out as a precipitate.',
    scene: { kind: 'precipitate', before: '#eef4f6', precipitate: '#f1cd2c' } },
];

export const TYPE_START = {
  'types-of-chemical-reactions': 'cao',
  'combination-reaction': 'cao',
  'decomposition-reaction': 'caco3',
  'displacement-reaction': 'fecuso4',
  'double-displacement-reaction': 'bacl2',
};

export function describeType(reaction) {
  if (reaction.type !== 'Decomposition') return reaction.type;
  if (reaction.energy === 'heat') return 'Thermal decomposition';
  if (reaction.energy === 'light') return 'Decomposition by light';
  return 'Decomposition by electricity';
}

export function energyLabel(reaction) {
  if (reaction.energy === 'released') return 'Exothermic · heat given out';
  if (reaction.energy) return `Endothermic · ${reaction.energy} absorbed`;
  return 'Not the focus here';
}

// Classify from the equation itself (used to cross-check the labels above).
export function classifyReaction(reaction) {
  const r = reaction.reactants.map(([k]) => SPECIES[k]);
  const p = reaction.products.map(([k]) => SPECIES[k]);
  const isElement = (s) => Object.keys(parseFormula(s.formula)).length === 1;
  if (p.length === 1 && r.length >= 2) return 'Combination';
  if (r.length === 1 && p.length >= 2) return 'Decomposition';
  if (r.length === 2 && p.length === 2) {
    const elementIn = r.filter(isElement).length;
    const elementOut = p.filter(isElement).length;
    if (elementIn === 1 && elementOut === 1) return 'Displacement';
    if (elementIn === 0 && elementOut === 0) return 'Double displacement';
  }
  return 'Other';
}

export function reactionCounts(reaction) {
  const keys = { reactants: reaction.reactants.map(([k]) => k), products: reaction.products.map(([k]) => k) };
  const coeffs = [...reaction.reactants, ...reaction.products].map(([, c]) => c);
  return { tally: atomTally(keys, coeffs), balanced: isBalanced(keys, coeffs) };
}

// ---------- Oxidation and reduction ----------

export const REDOX_REACTIONS = [
  { id: 'cuo', label: 'CuO + H₂', reactants: [['CuO', 1, 's'], ['H2', 1, 'g']], products: [['Cu', 1, 's'], ['H2O', 1, 'l']], condition: 'Heat', source: 'Eq. 1.29',
    note: 'Hydrogen passed over heated copper(II) oxide takes its oxygen. The black coating turns brown as copper forms.', colour: ['#2b2a28', '#b8693a'] },
  { id: 'cu', label: '2Cu + O₂', reactants: [['Cu', 2, 's'], ['O2', 1, 'g']], products: [['CuO', 2, 's']], condition: 'Heat', source: 'Activity 1.11 · Eq. 1.28',
    note: 'Heated copper powder gains oxygen from air and gets a black coating of copper(II) oxide.', colour: ['#b8693a', '#2b2a28'] },
  { id: 'zno', label: 'ZnO + C', reactants: [['ZnO', 1, 's'], ['C', 1, 's']], products: [['Zn', 1, 's'], ['CO', 1, 'g']], condition: '', source: 'Eq. 1.31',
    note: 'Carbon takes oxygen from zinc oxide. Carbon is oxidised to CO and zinc oxide is reduced to zinc.', colour: ['#f1efe6', '#8f9ca8'] },
  { id: 'pbo', label: '2PbO + C', reactants: [['PbO', 2, 's'], ['C', 1, 's']], products: [['Pb', 2, 's'], ['CO2', 1, 'g']], condition: '', source: 'Exercise 1',
    note: 'Carbon gains oxygen and becomes carbon dioxide. Lead oxide loses oxygen and is reduced to lead.', colour: ['#e3b24c', '#5e6872'] },
];

function coreElements(formula) {
  const counts = parseFormula(formula);
  const core = Object.keys(counts).filter((el) => el !== 'O');
  return { counts, core };
}

// A substance that gains oxygen is oxidised; one that loses oxygen is reduced (NCERT 1.2.5).
export function redoxRoles(reaction) {
  const oxidised = [];
  const reduced = [];
  for (const [key] of reaction.reactants) {
    const { counts, core } = coreElements(SPECIES[key].formula);
    if (!core.length) continue; // O2 itself only supplies oxygen
    const main = core[0];
    const productKey = reaction.products.map(([k]) => k).find((k) => parseFormula(SPECIES[k].formula)[main]);
    if (!productKey) continue;
    const after = parseFormula(SPECIES[productKey].formula);
    const before = (counts.O || 0) / counts[main];
    const later = (after.O || 0) / after[main];
    if (later > before) oxidised.push(key);
    if (later < before) reduced.push(key);
  }
  return { oxidised, reduced };
}

// ---------- Particle choreography for animations ----------

export function unitRadius(label) { return ELEMENTS[label]?.r ?? 11; }

export function placeSide(entries, box, side = 'r', sinkSolids = false, scale = 1) {
  const molecules = [];
  const columns = entries.length;
  const colW = box.w / columns;
  entries.forEach(([key, count, state], col) => {
    const species = SPECIES[key];
    const xs = species.layout.map(([, dx]) => dx);
    const width = (Math.max(...xs) - Math.min(...xs) + 34) * scale;
    const perRow = Math.max(1, Math.min(count, Math.floor(colW / width)));
    const rows = Math.ceil(count / perRow);
    const rowH = Math.min(62 * scale, box.h / rows);
    const sink = sinkSolids && state === 's';
    for (let i = 0; i < count; i += 1) {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, count - row * perRow);
      const slot = i % perRow;
      const cx = box.x + colW * col + colW / 2 + (slot - (inRow - 1) / 2) * width;
      const cy = sink ? box.y + box.h - 18 - row * rowH : box.y + box.h / 2 + (row - (rows - 1) / 2) * rowH;
      molecules.push({ id: `${side}-${col}-${i}`, key, state, cx, cy });
    }
  });
  return molecules;
}

function moleculeUnits(molecule, scale = 1) {
  return SPECIES[molecule.key].layout.map(([label, dx, dy], index) => ({ label, x: molecule.cx + dx * scale, y: molecule.cy + dy * scale, mol: molecule.id, index }));
}

export function bondsFor(layout) {
  const bonds = [];
  for (let a = 0; a < layout.length; a += 1) {
    for (let b = a + 1; b < layout.length; b += 1) {
      const [la, xa, ya] = layout[a];
      const [lb, xb, yb] = layout[b];
      if (Math.hypot(xa - xb, ya - yb) <= unitRadius(la) + unitRadius(lb) + 6) bonds.push([a, b]);
    }
  }
  return bonds;
}

// Each atom (or ion group) keeps its identity: it starts in a reactant molecule and ends in a product molecule.
export function buildParticleMap(reaction, { left, right, sinkSolids = false, scale = 1 }) {
  const startMolecules = placeSide(reaction.reactants, left, 'r', false, scale);
  const endMolecules = placeSide(reaction.products, right, 'p', sinkSolids, scale);
  const startUnits = startMolecules.flatMap((m) => moleculeUnits(m, scale));
  const endUnits = endMolecules.flatMap((m) => moleculeUnits(m, scale));
  const used = new Set();
  const atoms = startUnits.map((start, id) => {
    // Prefer a destination whose partners differ least: nearest free unit with the same label.
    let bestIndex = -1;
    let bestDistance = Infinity;
    endUnits.forEach((end, index) => {
      if (used.has(index) || end.label !== start.label) return;
      const d = Math.hypot(end.x - start.x, end.y - start.y);
      if (d < bestDistance) { bestDistance = d; bestIndex = index; }
    });
    if (bestIndex < 0) throw new Error(`No product place for ${start.label} in ${reaction.id}`);
    used.add(bestIndex);
    return { id, label: start.label, from: start, to: endUnits[bestIndex] };
  });
  if (used.size !== endUnits.length) throw new Error(`Atoms not conserved in ${reaction.id}`);
  return { atoms, startMolecules, endMolecules, scale };
}

export function partnersOf(molecules, molId) {
  const molecule = molecules.find((m) => m.id === molId);
  return SPECIES[molecule.key].layout.map(([label]) => label).filter((l) => l !== 'O').sort().join(',');
}

// Oxygen atoms that change partner (used to highlight oxygen transfer in redox).
export function movingOxygen(map) {
  return map.atoms.filter((a) => a.label === 'O' && partnersOf(map.startMolecules, a.from.mol) !== partnersOf(map.endMolecules, a.to.mol)).map((a) => a.id);
}

// Inverse of the travel easing, so a dragged atom can set the timeline.
export function progressForTravel(f) {
  const x = Math.max(0, Math.min(1, f));
  const e = x < 0.5 ? Math.sqrt(x / 2) : 1 - Math.sqrt((1 - x) / 2);
  return 0.4 + 0.4 * e;
}

export function ease(t) { return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; }

// Reaction timeline: 0–0.25 reactants vibrate, 0.25–0.4 bonds break, 0.4–0.8 atoms travel, 0.8–1 new bonds form.
export function phaseAt(t) {
  return {
    oldBonds: t < 0.25 ? 1 : t < 0.4 ? 1 - (t - 0.25) / 0.15 : 0,
    travel: t < 0.4 ? 0 : t > 0.8 ? 1 : ease((t - 0.4) / 0.4),
    newBonds: t < 0.8 ? 0 : Math.min(1, (t - 0.8) / 0.15),
  };
}

export function atomPosition(atom, t) {
  const { travel } = phaseAt(t);
  const lift = Math.sin(travel * Math.PI) * -28 * ((atom.id % 3) - 1);
  return { x: atom.from.x + (atom.to.x - atom.from.x) * travel, y: atom.from.y + (atom.to.y - atom.from.y) * travel + lift };
}

// ---------- Corrosion (NCERT Activity 3.14) and rancidity ----------

export const RUST_TUBES = [
  { id: 'A', title: 'A · air + water', air: true, water: true },
  { id: 'B', title: 'B · boiled water + oil', air: false, water: true },
  { id: 'C', title: 'C · dry air (CaCl₂)', air: true, water: false },
];

export function rustFraction({ air, water, painted = false }, days) {
  if (!air || !water || painted || days <= 0) return 0;
  return 1 - Math.exp(-days / 2.5);
}

export const BAG_GASES = { air: { label: 'Air', oxygen: 0.21 }, nitrogen: { label: 'Nitrogen', oxygen: 0.01 } };

// Simplified first-order model: rancidity speed follows the oxygen in the bag; antioxidants slow oxidation.
export function rancidity({ gas, antioxidant = false }, days) {
  const oxygen = BAG_GASES[gas].oxygen;
  const rate = 0.12 * (oxygen / 0.21) * (antioxidant ? 0.3 : 1);
  return 1 - Math.exp(-rate * Math.max(0, days));
}
