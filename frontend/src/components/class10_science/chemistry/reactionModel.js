// Pure chemistry model for the Class 10 "Chemical Reactions and Equations" lessons.
// Every equation here comes from NCERT Science Class X, Chapter 1 (and Activity 3.14 for rusting).

export const SPECIES = {
  Mg: { formula: 'Mg', name: 'Magnesium' },
  O2: { formula: 'O2', name: 'Oxygen' },
  MgO: { formula: 'MgO', name: 'Magnesium oxide' },
  H2: { formula: 'H2', name: 'Hydrogen' },
  H2O: { formula: 'H2O', name: 'Water' },
  Fe: { formula: 'Fe', name: 'Iron' },
  Fe3O4: { formula: 'Fe3O4', name: 'Iron oxide' },
  Fe2O3: { formula: 'Fe2O3', name: 'Ferric oxide' },
  FeSO4: { formula: 'FeSO4', name: 'Ferrous sulphate' },
  SO2: { formula: 'SO2', name: 'Sulphur dioxide' },
  SO3: { formula: 'SO3', name: 'Sulphur trioxide' },
  Zn: { formula: 'Zn', name: 'Zinc' },
  H2SO4: { formula: 'H2SO4', name: 'Sulphuric acid' },
  ZnSO4: { formula: 'ZnSO4', name: 'Zinc sulphate' },
  CH4: { formula: 'CH4', name: 'Methane' },
  CO2: { formula: 'CO2', name: 'Carbon dioxide' },
  Cl2: { formula: 'Cl2', name: 'Chlorine' },
  HCl: { formula: 'HCl', name: 'Hydrogen chloride' },
  Na: { formula: 'Na', name: 'Sodium' },
  NaOH: { formula: 'NaOH', name: 'Sodium hydroxide' },
  N2: { formula: 'N2', name: 'Nitrogen' },
  NH3: { formula: 'NH3', name: 'Ammonia' },
  CaO: { formula: 'CaO', name: 'Calcium oxide' },
  'Ca(OH)2': { formula: 'Ca(OH)2', name: 'Calcium hydroxide' },
  CaCO3: { formula: 'CaCO3', name: 'Calcium carbonate' },
  'Pb(NO3)2': { formula: 'Pb(NO3)2', name: 'Lead nitrate' },
  PbO: { formula: 'PbO', name: 'Lead oxide' },
  NO2: { formula: 'NO2', name: 'Nitrogen dioxide' },
  AgCl: { formula: 'AgCl', name: 'Silver chloride' },
  Ag: { formula: 'Ag', name: 'Silver' },
  Cu: { formula: 'Cu', name: 'Copper' },
  CuO: { formula: 'CuO', name: 'Copper(II) oxide' },
  CuSO4: { formula: 'CuSO4', name: 'Copper sulphate' },
  ZnO: { formula: 'ZnO', name: 'Zinc oxide' },
  C: { formula: 'C', name: 'Carbon' },
  CO: { formula: 'CO', name: 'Carbon monoxide' },
  Pb: { formula: 'Pb', name: 'Lead' },
  Na2SO4: { formula: 'Na2SO4', name: 'Sodium sulphate' },
  BaCl2: { formula: 'BaCl2', name: 'Barium chloride' },
  BaSO4: { formula: 'BaSO4', name: 'Barium sulphate' },
  NaCl: { formula: 'NaCl', name: 'Sodium chloride' },
  KI: { formula: 'KI', name: 'Potassium iodide' },
  PbI2: { formula: 'PbI2', name: 'Lead iodide' },
  KNO3: { formula: 'KNO3', name: 'Potassium nitrate' },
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

const formulaOf = (key) => SPECIES[key]?.formula || key;

function addCounts(target, counts, times) {
  for (const [el, c] of Object.entries(counts)) target[el] = (target[el] || 0) + c * times;
}

export function sideCounts(species, coefficients) {
  const total = {};
  species.forEach((key, index) => addCounts(total, parseFormula(formulaOf(key)), coefficients[index]));
  return total;
}

// Rows of { element, lhs, rhs } in the order the elements first appear.
export function atomTally(equation, coefficients) {
  const lhs = sideCounts(equation.reactants, coefficients.slice(0, equation.reactants.length));
  const rhs = sideCounts(equation.products, coefficients.slice(equation.reactants.length));
  const elements = [];
  for (const key of [...equation.reactants, ...equation.products]) {
    for (const el of Object.keys(parseFormula(formulaOf(key)))) if (!elements.includes(el)) elements.push(el);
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

export const STATE_SYMBOLS = { s: 'solid', l: 'liquid', g: 'gas', aq: 'aqueous (in water)' };

// The four observations that show a chemical reaction has taken place (NCERT 1, after Activity 1.3).
export const REACTION_SIGNS = {
  colour: 'Change in colour',
  state: 'Change in state',
  gas: 'Evolution of a gas',
  temperature: 'Change in temperature',
};

// What each opening activity shows. Every listed sign is a correct answer.
export const ACTIVITY_SIGNS = {
  'act-1.1': ['colour', 'state', 'temperature'], // shiny ribbon burns to white powder with heat and light
  'act-1.2': ['colour', 'state'], // yellow solid forms in two clear solutions
  'act-1.3': ['gas', 'temperature'], // hydrogen bubbles, flask becomes warm
};

// ---------- Reaction types ----------

export const TYPE_REACTIONS = [
  { id: 'cao', reactants: [['CaO', 1, 's'], ['H2O', 1, 'l']], products: [['Ca(OH)2', 1, 'aq']], type: 'Combination', energy: 'released', source: 'Activity 1.4 · Eq. 1.13' },
  { id: 'mg', reactants: [['Mg', 2, 's'], ['O2', 1, 'g']], products: [['MgO', 2, 's']], type: 'Combination', energy: 'released', source: 'Activity 1.1' },
  { id: 'coal', reactants: [['C', 1, 's'], ['O2', 1, 'g']], products: [['CO2', 1, 'g']], type: 'Combination', energy: 'released', source: 'Eq. 1.15' },
  { id: 'h2o', reactants: [['H2', 2, 'g'], ['O2', 1, 'g']], products: [['H2O', 2, 'l']], type: 'Combination', energy: 'released', source: 'Eq. 1.16' },
  { id: 'feso4', reactants: [['FeSO4', 2, 's']], products: [['Fe2O3', 1, 's'], ['SO2', 1, 'g'], ['SO3', 1, 'g']], type: 'Decomposition', energy: 'heat', source: 'Activity 1.5 · Eq. 1.19' },
  { id: 'caco3', reactants: [['CaCO3', 1, 's']], products: [['CaO', 1, 's'], ['CO2', 1, 'g']], type: 'Decomposition', energy: 'heat', source: 'Eq. 1.20' },
  { id: 'pbno3', reactants: [['Pb(NO3)2', 2, 's']], products: [['PbO', 2, 's'], ['NO2', 4, 'g'], ['O2', 1, 'g']], type: 'Decomposition', energy: 'heat', source: 'Activity 1.6 · Eq. 1.21' },
  { id: 'water', reactants: [['H2O', 2, 'l']], products: [['H2', 2, 'g'], ['O2', 1, 'g']], type: 'Decomposition', energy: 'electricity', source: 'Activity 1.7' },
  { id: 'agcl', reactants: [['AgCl', 2, 's']], products: [['Ag', 2, 's'], ['Cl2', 1, 'g']], type: 'Decomposition', energy: 'light', source: 'Activity 1.8 · Eq. 1.22' },
  { id: 'fecuso4', reactants: [['Fe', 1, 's'], ['CuSO4', 1, 'aq']], products: [['FeSO4', 1, 'aq'], ['Cu', 1, 's']], type: 'Displacement', energy: null, source: 'Activity 1.9 · Eq. 1.24' },
  { id: 'zncuso4', reactants: [['Zn', 1, 's'], ['CuSO4', 1, 'aq']], products: [['ZnSO4', 1, 'aq'], ['Cu', 1, 's']], type: 'Displacement', energy: null, source: 'Eq. 1.25' },
  { id: 'bacl2', reactants: [['Na2SO4', 1, 'aq'], ['BaCl2', 1, 'aq']], products: [['BaSO4', 1, 's'], ['NaCl', 2, 'aq']], type: 'Double displacement', energy: null, source: 'Activity 1.10 · Eq. 1.27' },
  { id: 'pbi2', reactants: [['Pb(NO3)2', 1, 'aq'], ['KI', 2, 'aq']], products: [['PbI2', 1, 's'], ['KNO3', 2, 'aq']], type: 'Double displacement', energy: null, source: 'Activity 1.2' },
];

export const REACTION_TYPES = ['Combination', 'Decomposition', 'Displacement', 'Double displacement'];

// Classify from the equation itself (used to cross-check the labels above).
export function classifyReaction(reaction) {
  const r = reaction.reactants.map(([k]) => formulaOf(k));
  const p = reaction.products.map(([k]) => formulaOf(k));
  const isElement = (f) => Object.keys(parseFormula(f)).length === 1;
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

// Heat released → exothermic; heat, light or electricity absorbed → endothermic.
export function energyKind(reaction) {
  if (reaction.energy === 'released') return 'exothermic';
  if (reaction.energy) return 'endothermic';
  return null;
}

const SUBSCRIPT = '₀₁₂₃₄₅₆₇₈₉';
export const pretty = (formula) => formula.replace(/\d/g, (d) => SUBSCRIPT[d]);
export function equationText(reaction, withState = false) {
  const term = ([key, count, state]) => `${count > 1 ? count : ''}${pretty(formulaOf(key))}${withState && state ? `(${state})` : ''}`;
  return `${reaction.reactants.map(term).join(' + ')} → ${reaction.products.map(term).join(' + ')}`;
}

// ---------- Displacement: a more reactive metal displaces a less reactive one ----------

// Order used in NCERT (most reactive first); only the part needed for Chapter 1.
export const REACTIVITY = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'Cu', 'Ag', 'Au'];

export function displaces(metal, saltMetal) {
  const a = REACTIVITY.indexOf(metal);
  const b = REACTIVITY.indexOf(saltMetal);
  if (a < 0 || b < 0) throw new Error(`Unknown metal ${metal} or ${saltMetal}`);
  return a < b;
}

// ---------- Double displacement: the two reactants exchange ions ----------

// Each reactant is [cation, anion]; the products swap partners.
export function exchangeIons([[c1, a1], [c2, a2]]) {
  return [[c1, a2], [c2, a1]];
}

export const ION_CHARGE = { Na: 1, K: 1, Ag: 1, Ba: 2, Pb: 2, Cu: 2, Zn: 2, Fe: 2, Cl: -1, I: -1, NO3: -1, SO4: -2 };

// Neutral formula of a cation and an anion, e.g. ('Na', 'Cl') → 'NaCl', ('Pb', 'I') → 'PbI2'.
export function saltFormula(cation, anion) {
  const p = ION_CHARGE[cation]; const q = -ION_CHARGE[anion];
  const g = gcd(p, q); const nc = q / g; const na = p / g;
  const group = (ion, n) => (n === 1 ? ion : ion.length > 2 ? `(${ion})${n}` : `${ion}${n}`);
  return `${group(cation, nc)}${group(anion, na)}`;
}

// Insoluble products that appear as a precipitate in Chapter 1, with their colour.
export const PRECIPITATES = { BaSO4: 'white', PbI2: 'yellow', AgCl: 'white' };

// ---------- Electrolysis of water (Activity 1.7) ----------

// Volume of gas (mL) collected over each electrode; hydrogen is always twice oxygen.
export function electrolysisVolumes(minutes, rate = 0.6) {
  const o2 = Math.max(0, minutes) * rate;
  return { h2: 2 * o2, o2 };
}

// ---------- Oxidation and reduction ----------

export const REDOX_REACTIONS = [
  { id: 'cuo', reactants: [['CuO', 1, 's'], ['H2', 1, 'g']], products: [['Cu', 1, 's'], ['H2O', 1, 'l']], source: 'Eq. 1.29' },
  { id: 'cu', reactants: [['Cu', 2, 's'], ['O2', 1, 'g']], products: [['CuO', 2, 's']], source: 'Activity 1.11 · Eq. 1.28' },
  { id: 'zno', reactants: [['ZnO', 1, 's'], ['C', 1, 's']], products: [['Zn', 1, 's'], ['CO', 1, 'g']], source: 'Eq. 1.31' },
  { id: 'mg', reactants: [['Mg', 2, 's'], ['O2', 1, 'g']], products: [['MgO', 2, 's']], source: 'Recall Activity 1.1' },
  { id: 'pbo', reactants: [['PbO', 2, 's'], ['C', 1, 's']], products: [['Pb', 2, 's'], ['CO2', 1, 'g']], source: 'Exercise 1' },
];

// A substance that gains oxygen is oxidised; one that loses oxygen is reduced (NCERT 1.2.5).
export function redoxRoles(reaction) {
  const oxidised = [];
  const reduced = [];
  for (const [key] of reaction.reactants) {
    const counts = parseFormula(formulaOf(key));
    const core = Object.keys(counts).filter((el) => el !== 'O');
    if (!core.length) continue; // O2 itself only supplies oxygen
    const main = core[0];
    const productKey = reaction.products.map(([k]) => k).find((k) => parseFormula(formulaOf(k))[main]);
    if (!productKey) continue;
    const after = parseFormula(formulaOf(productKey));
    const before = (counts.O || 0) / counts[main];
    const later = (after.O || 0) / after[main];
    if (later > before) oxidised.push(key);
    if (later < before) reduced.push(key);
  }
  return { oxidised, reduced };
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
