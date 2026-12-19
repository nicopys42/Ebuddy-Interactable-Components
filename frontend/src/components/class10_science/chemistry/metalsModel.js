// Pure science model for the Metals and Non-metals lab (NCERT Class 10, Chapter 3).
// No React here: every function is deterministic so it can be tested with node:test.

/* ------------------------------------------------------------------ */
/* Formula helpers                                                     */
/* ------------------------------------------------------------------ */

const SUBSCRIPTS = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };

/** Turn "2Al + 3CuSO4" into "2Al + 3CuSO₄": digits after a letter or ")" become subscripts. */
export function pretty(text) {
  return String(text).replace(/([A-Za-z)])(\d+)/g, (_, lead, digits) => lead + digits.split('').map((d) => SUBSCRIPTS[d]).join(''));
}

/** Count atoms in a formula such as "Al2(SO4)3" or "Ca(OH)2". */
export function parseFormula(formula) {
  const counts = {};
  const stack = [counts];
  let i = 0;
  const add = (target, element, n) => { target[element] = (target[element] || 0) + n; };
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
      const n = readNumber();
      const group = stack.pop();
      for (const [element, count] of Object.entries(group)) add(stack[stack.length - 1], element, count * n);
      continue;
    }
    if (/[A-Z]/.test(ch)) {
      let element = ch;
      i += 1;
      while (i < formula.length && /[a-z]/.test(formula[i])) element += formula[i++];
      add(stack[stack.length - 1], element, readNumber());
      continue;
    }
    throw new Error(`Cannot parse "${formula}" at "${ch}"`);
  }
  return counts;
}

function sideCounts(side) {
  const total = {};
  for (const raw of side.split(' + ')) {
    const term = raw.trim().replace(/\((s|l|g|aq)\)/g, '');
    if (!term || /heat/i.test(term)) continue;
    const match = term.match(/^(\d*)(.+)$/);
    const coefficient = match[1] ? Number(match[1]) : 1;
    for (const [element, n] of Object.entries(parseFormula(match[2]))) total[element] = (total[element] || 0) + coefficient * n;
  }
  return total;
}

/** True when every element has the same count on both sides of "A + B → C + D". */
export function isBalanced(equation) {
  const [left, right] = equation.split('→');
  const a = sideCounts(left);
  const b = sideCounts(right);
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) if ((a[key] || 0) !== (b[key] || 0)) return false;
  return true;
}

function gcd(a, b) { return b === 0 ? Math.abs(a) : gcd(b, a % b); }

/* ------------------------------------------------------------------ */
/* Reactivity series (NCERT Table 3.2)                                 */
/* ------------------------------------------------------------------ */

export const REACTIVITY_SERIES = [
  { symbol: 'K', name: 'Potassium' },
  { symbol: 'Na', name: 'Sodium' },
  { symbol: 'Ca', name: 'Calcium' },
  { symbol: 'Mg', name: 'Magnesium' },
  { symbol: 'Al', name: 'Aluminium' },
  { symbol: 'Zn', name: 'Zinc' },
  { symbol: 'Fe', name: 'Iron' },
  { symbol: 'Pb', name: 'Lead' },
  { symbol: 'H', name: 'Hydrogen' },
  { symbol: 'Cu', name: 'Copper' },
  { symbol: 'Hg', name: 'Mercury' },
  { symbol: 'Ag', name: 'Silver' },
  { symbol: 'Au', name: 'Gold' },
];

export function reactivityRank(symbol) {
  const index = REACTIVITY_SERIES.findIndex((entry) => entry.symbol === symbol);
  if (index < 0) throw new Error(`Unknown metal ${symbol}`);
  return index;
}

export function metalName(symbol) {
  return REACTIVITY_SERIES.find((entry) => entry.symbol === symbol)?.name || symbol;
}

/** Metals above hydrogen displace hydrogen from dilute acids. */
export function displacesHydrogen(symbol) { return reactivityRank(symbol) < reactivityRank('H'); }

/* ------------------------------------------------------------------ */
/* Displacement from salt solutions (Activity 3.12)                    */
/* ------------------------------------------------------------------ */

const ION_CHARGE = { Mg: 2, Zn: 2, Fe: 2, Cu: 2, Ag: 1, Al: 3, Pb: 2, Na: 1, K: 1, Ca: 2 };
const ANIONS = { SO4: { charge: 2, label: 'sulphate' }, NO3: { charge: 1, label: 'nitrate' } };

function saltFormula(metal, anion) {
  const m = ION_CHARGE[metal];
  const a = ANIONS[anion].charge;
  const g = gcd(m, a);
  const metalCount = a / g;
  const anionCount = m / g;
  const anionPart = anionCount === 1 ? anion : `(${anion})${anionCount}`;
  return { formula: `${metal}${metalCount === 1 ? '' : metalCount}${anionPart}`, metalCount, anionCount };
}

const SALT_NAMES = {
  MgSO4: 'magnesium sulphate', ZnSO4: 'zinc sulphate', FeSO4: 'iron(II) sulphate', CuSO4: 'copper(II) sulphate', AgNO3: 'silver nitrate',
  'Cu(NO3)2': 'copper(II) nitrate', 'Fe(NO3)2': 'iron(II) nitrate', 'Zn(NO3)2': 'zinc nitrate', 'Mg(NO3)2': 'magnesium nitrate',
};

/** Salt solutions on the tray, with the colours NCERT describes (CuSO4 blue, FeSO4 pale green). */
export const TRAY_SALTS = [
  { metal: 'Mg', anion: 'SO4', colour: '#e9eef0' },
  { metal: 'Zn', anion: 'SO4', colour: '#e9eef0' },
  { metal: 'Fe', anion: 'SO4', colour: '#cfe3b4' },
  { metal: 'Cu', anion: 'SO4', colour: '#5f9fd6' },
  { metal: 'Ag', anion: 'NO3', colour: '#e9eef0' },
];
export const TRAY_METALS = ['Mg', 'Zn', 'Fe', 'Cu', 'Ag'];

export const SOLUTION_COLOUR = { Mg: '#e9eef0', Zn: '#e9eef0', Fe: '#cfe3b4', Cu: '#5f9fd6', Ag: '#e9eef0' };
export const DEPOSIT_COLOUR = { Mg: '#c2c5c8', Zn: '#9ea7ad', Fe: '#4c4f52', Cu: '#a0522d', Ag: '#d9dcdf' };

export function canDisplace(metal, saltMetal) {
  if (metal === saltMetal) return false;
  return reactivityRank(metal) < reactivityRank(saltMetal);
}

/** Balanced equation for metal A dropped into the salt of metal B, or null when there is no reaction. */
export function displacementEquation(metal, saltMetal, anion) {
  if (!canDisplace(metal, saltMetal)) return null;
  const saltB = saltFormula(saltMetal, anion);
  const saltA = saltFormula(metal, anion);
  const g = gcd(saltB.anionCount, saltA.anionCount);
  const b = saltA.anionCount / g;
  const c = saltB.anionCount / g;
  const d = b * saltB.metalCount;
  const a = c * saltA.metalCount;
  const coef = (n) => (n === 1 ? '' : String(n));
  return {
    equation: `${coef(a)}${metal} + ${coef(b)}${saltB.formula} → ${coef(c)}${saltA.formula} + ${coef(d)}${saltMetal}`,
    reactantSalt: saltB.formula,
    productSalt: saltA.formula,
    productSaltName: SALT_NAMES[saltA.formula] || saltA.formula,
  };
}

export function saltLabel(saltMetal, anion) {
  const formula = saltFormula(saltMetal, anion).formula;
  return { formula, name: SALT_NAMES[formula] || formula };
}

/* ------------------------------------------------------------------ */
/* Physical properties bench (Activities 3.1–3.7)                      */
/* ------------------------------------------------------------------ */

// null means the test is not meaningful for this sample (for example hammering a liquid).
export const SAMPLES = [
  { id: 'iron', name: 'Iron', symbol: 'Fe', type: 'metal', state: 'solid', colour: '#7d8389', lustrous: true, cutsWithKnife: false, malleable: true, ductile: true, conducts: true, sonorous: true },
  { id: 'copper', name: 'Copper', symbol: 'Cu', type: 'metal', state: 'solid', colour: '#b86a3e', lustrous: true, cutsWithKnife: false, malleable: true, ductile: true, conducts: true, sonorous: true },
  { id: 'aluminium', name: 'Aluminium', symbol: 'Al', type: 'metal', state: 'solid', colour: '#c4c9ce', lustrous: true, cutsWithKnife: false, malleable: true, ductile: true, conducts: true, sonorous: true },
  { id: 'magnesium', name: 'Magnesium', symbol: 'Mg', type: 'metal', state: 'solid', colour: '#b5b9bd', lustrous: true, cutsWithKnife: false, malleable: true, ductile: true, conducts: true, sonorous: true },
  { id: 'gold', name: 'Gold', symbol: 'Au', type: 'metal', state: 'solid', colour: '#d3a52b', lustrous: true, cutsWithKnife: false, malleable: true, ductile: true, conducts: true, sonorous: true, note: 'Gold is the most ductile metal: about 2 km of wire from 1 g.' },
  { id: 'sodium', name: 'Sodium', symbol: 'Na', type: 'metal', state: 'solid', colour: '#d6d3c4', lustrous: true, cutsWithKnife: true, malleable: true, ductile: null, conducts: true, sonorous: null, note: 'Alkali metals are so soft that they can be cut with a knife.' },
  { id: 'mercury', name: 'Mercury', symbol: 'Hg', type: 'metal', state: 'liquid', colour: '#b7bec5', lustrous: true, cutsWithKnife: null, malleable: null, ductile: null, conducts: true, sonorous: null, note: 'Mercury is the only metal that is a liquid at room temperature.' },
  { id: 'coal', name: 'Carbon (coal)', symbol: 'C', type: 'non-metal', state: 'solid', colour: '#2f3032', lustrous: false, cutsWithKnife: false, malleable: false, ductile: false, conducts: false, sonorous: false },
  { id: 'graphite', name: 'Carbon (graphite)', symbol: 'C', type: 'non-metal', state: 'solid', colour: '#4b4f55', lustrous: true, cutsWithKnife: false, malleable: false, ductile: false, conducts: true, sonorous: false, note: 'Graphite is a non-metal that conducts electricity.' },
  { id: 'diamond', name: 'Carbon (diamond)', symbol: 'C', type: 'non-metal', state: 'solid', colour: '#dff0f5', lustrous: true, cutsWithKnife: false, malleable: false, ductile: false, conducts: false, sonorous: false, note: 'Diamond is the hardest natural substance known.' },
  { id: 'sulphur', name: 'Sulphur', symbol: 'S', type: 'non-metal', state: 'solid', colour: '#e6cf3f', lustrous: false, cutsWithKnife: false, malleable: false, ductile: false, conducts: false, sonorous: false },
  { id: 'iodine', name: 'Iodine', symbol: 'I', type: 'non-metal', state: 'solid', colour: '#4a3a5c', lustrous: true, cutsWithKnife: false, malleable: false, ductile: false, conducts: false, sonorous: false, note: 'Iodine is a non-metal but it is lustrous.' },
];

export const PROPERTY_TESTS = [
  { id: 'lustre', label: 'Rub with sandpaper', column: 'Lustre' },
  { id: 'knife', label: 'Cut with a knife', column: 'Cut' },
  { id: 'hammer', label: 'Strike with hammer', column: 'Malleable' },
  { id: 'wire', label: 'Draw into a wire', column: 'Ductile' },
  { id: 'circuit', label: 'Bulb circuit', column: 'Conducts' },
  { id: 'bell', label: 'Drop on a hard floor', column: 'Sonorous' },
];

const TEST_KEY = { lustre: 'lustrous', knife: 'cutsWithKnife', hammer: 'malleable', wire: 'ductile', circuit: 'conducts', bell: 'sonorous' };

export function sampleById(id) { return SAMPLES.find((sample) => sample.id === id); }

/** Observation for one bench test: { value: true|false|null, text }. */
export function runPropertyTest(sampleId, testId) {
  const sample = sampleById(sampleId);
  const value = sample[TEST_KEY[testId]];
  const liquid = sample.state === 'liquid';
  const texts = {
    lustre: value ? 'Shining surface: lustrous' : 'Stays dull: no lustre',
    knife: liquid ? 'A liquid: nothing to cut' : value ? 'Cuts easily: very soft' : sample.id === 'diamond' ? 'No scratch: hardest natural substance' : 'Knife does not cut: hard',
    hammer: liquid ? 'Liquid splashes: cannot be beaten' : value ? 'Flattens into a sheet: malleable' : 'Breaks into pieces: brittle',
    wire: liquid ? 'A liquid: cannot be drawn' : value ? 'Draws into a thin wire: ductile' : value === null ? 'Too soft to draw into a wire' : 'Snaps: not ductile',
    circuit: value ? 'Bulb glows: conducts electricity' : 'Bulb stays off: does not conduct',
    bell: liquid ? 'A liquid: no ringing sound' : value ? 'Rings: sonorous' : value === null ? 'Not tested: too soft' : 'Dull thud: not sonorous',
  };
  return { value, text: texts[testId] };
}

/* ------------------------------------------------------------------ */
/* Burning in air (Activity 3.8, 3.9)                                  */
/* ------------------------------------------------------------------ */

export const BURN_SAMPLES = {
  Na: { name: 'Sodium', burns: true, flame: '#f5b82e', flameText: 'catches fire with a golden-yellow flame', product: 'Na2O', productName: 'sodium oxide', productColour: '#f3f1ea', equation: '4Na + O2 → 2Na2O', oxide: 'basic', dissolves: true, waterEquation: 'Na2O + H2O → 2NaOH', note: 'Sodium is so reactive that it is kept immersed in kerosene oil.' },
  Mg: { name: 'Magnesium', burns: true, flame: '#ffffff', flameText: 'burns with a dazzling white flame', product: 'MgO', productName: 'magnesium oxide', productColour: '#f5f5f2', equation: '2Mg + O2 → 2MgO', oxide: 'basic', dissolves: true, waterEquation: 'MgO + H2O → Mg(OH)2' },
  Al: { name: 'Aluminium', burns: false, flame: null, flameText: 'does not catch fire; a thin oxide layer covers it', product: 'Al2O3', productName: 'aluminium oxide', productColour: '#d9dcdf', equation: '4Al + 3O2 → 2Al2O3', oxide: 'amphoteric', dissolves: false, acidEquation: 'Al2O3 + 6HCl → 2AlCl3 + 3H2O', baseEquation: 'Al2O3 + 2NaOH → 2NaAlO2 + H2O' },
  Zn: { name: 'Zinc', burns: false, flame: null, flameText: 'does not catch fire; a thin oxide layer covers it', product: 'ZnO', productName: 'zinc oxide', productColour: '#ecebe4', equation: '2Zn + O2 → 2ZnO', oxide: 'amphoteric', dissolves: false },
  Fe: { name: 'Iron filings', burns: true, flame: '#ff9a3c', flameText: 'a strip does not burn, but filings sprinkled in the flame burn with sparks', product: 'Fe3O4', productName: 'iron oxide', productColour: '#2f2b29', equation: '3Fe + 2O2 → Fe3O4', oxide: 'basic', dissolves: false },
  Cu: { name: 'Copper', burns: false, flame: null, flameText: 'does not burn; the hot metal gets a black coat', product: 'CuO', productName: 'copper(II) oxide', productColour: '#1f1f22', equation: '2Cu + O2 → 2CuO', oxide: 'basic', dissolves: false, acidEquation: 'CuO + 2HCl → CuCl2 + H2O' },
  Ag: { name: 'Silver', burns: false, flame: null, flameText: 'no reaction, even at high temperature', product: null, oxide: null, dissolves: false },
  Au: { name: 'Gold', burns: false, flame: null, flameText: 'no reaction, even at high temperature', product: null, oxide: null, dissolves: false },
  S: { name: 'Sulphur (non-metal)', burns: true, flame: '#5b7fe0', flameText: 'burns and gives a choking gas', product: 'SO2', productName: 'sulphur dioxide', productColour: '#e6e2d6', equation: 'S + O2 → SO2', oxide: 'acidic', dissolves: true, waterEquation: 'SO2 + H2O → H2SO3' },
};

/** Litmus colours after testing the product's solution. */
export function litmusResult(symbol) {
  const sample = BURN_SAMPLES[symbol];
  if (!sample.product || !sample.dissolves) return { red: 'red', blue: 'blue', text: sample.product ? 'Oxide does not dissolve: no colour change' : 'No product formed' };
  if (sample.oxide === 'basic') return { red: 'blue', blue: 'blue', text: 'Red litmus turns blue: basic solution' };
  return { red: 'red', blue: 'red', text: 'Blue litmus turns red: acidic solution' };
}

/* ------------------------------------------------------------------ */
/* Metals with water (Activity 3.10)                                   */
/* ------------------------------------------------------------------ */

export const WATER_CONDITIONS = ['cold', 'hot', 'steam'];

export const WATER_METALS = {
  K: { from: 'cold', vigour: 4, fire: true, floats: false, equation: '2K + 2H2O → 2KOH + H2', product: 'KOH' },
  Na: { from: 'cold', vigour: 4, fire: true, floats: false, equation: '2Na + 2H2O → 2NaOH + H2', product: 'NaOH' },
  Ca: { from: 'cold', vigour: 2, fire: false, floats: true, equation: 'Ca + 2H2O → Ca(OH)2 + H2', product: 'Ca(OH)2' },
  Mg: { from: 'hot', vigour: 2, fire: false, floats: true, equation: 'Mg + 2H2O → Mg(OH)2 + H2', product: 'Mg(OH)2' },
  Al: { from: 'steam', vigour: 1, fire: false, floats: false, equation: '2Al + 3H2O → Al2O3 + 3H2', product: 'Al2O3' },
  Zn: { from: 'steam', vigour: 1, fire: false, floats: false, equation: 'Zn + H2O → ZnO + H2', product: 'ZnO' },
  Fe: { from: 'steam', vigour: 1, fire: false, floats: false, equation: '3Fe + 4H2O → Fe3O4 + 4H2', product: 'Fe3O4' },
  Pb: { from: null, vigour: 0 },
  Cu: { from: null, vigour: 0 },
  Ag: { from: null, vigour: 0 },
  Au: { from: null, vigour: 0 },
};

export function waterReaction(symbol, condition) {
  const metal = WATER_METALS[symbol];
  const needed = metal.from === null ? Infinity : WATER_CONDITIONS.indexOf(metal.from);
  const reacts = WATER_CONDITIONS.indexOf(condition) >= needed;
  if (!reacts) return { reacts: false, vigour: 0, fire: false, floats: false, equation: null };
  return { reacts: true, vigour: metal.vigour, fire: metal.fire, floats: metal.floats && condition !== 'steam', equation: metal.equation };
}

/* ------------------------------------------------------------------ */
/* Metals with dilute hydrochloric acid (Activity 3.11)                */
/* ------------------------------------------------------------------ */

// Vigour follows NCERT: Mg > Al > Zn > Fe, copper does not react. Temperature rises are illustrative.
export const ACID_METALS = {
  Mg: { vigour: 4, tempRise: 14, equation: 'Mg + 2HCl → MgCl2 + H2' },
  Al: { vigour: 3, tempRise: 9, equation: '2Al + 6HCl → 2AlCl3 + 3H2' },
  Zn: { vigour: 2, tempRise: 5, equation: 'Zn + 2HCl → ZnCl2 + H2' },
  Fe: { vigour: 1, tempRise: 2, equation: 'Fe + 2HCl → FeCl2 + H2' },
  Cu: { vigour: 0, tempRise: 0, equation: null },
};

/* ------------------------------------------------------------------ */
/* Ionic bonding (Section 3.3, Table 3.3)                              */
/* ------------------------------------------------------------------ */

export const ATOMIC_NUMBER = { Na: 11, Mg: 12, K: 19, Ca: 20, Cl: 17, O: 8 };

/** Shell populations (K, L, M, N) for Z ≤ 20, as in Table 3.3. */
export function shells(z) {
  const caps = [2, 8, 8, 2];
  const result = [];
  let left = z;
  for (const cap of caps) {
    if (left <= 0) break;
    const n = Math.min(cap, left);
    result.push(n);
    left -= n;
  }
  return result;
}

export function valenceElectrons(symbol) { const s = shells(ATOMIC_NUMBER[symbol]); return s[s.length - 1]; }

/** Electrons a metal gives away or a non-metal needs to reach a noble-gas configuration. */
export function electronsToTransfer(symbol) {
  const v = valenceElectrons(symbol);
  return v <= 3 ? v : 8 - v;
}

export function ionicFormula(metal, nonmetal) {
  const give = electronsToTransfer(metal);
  const take = electronsToTransfer(nonmetal);
  const g = gcd(give, take);
  const metalCount = take / g;
  const nonmetalCount = give / g;
  const formula = `${metal}${metalCount === 1 ? '' : metalCount}${nonmetal}${nonmetalCount === 1 ? '' : nonmetalCount}`;
  return { metalCount, nonmetalCount, formula, electrons: metalCount * give };
}

/** Configuration string like "2,8,1" after losing or gaining electrons. */
export function ionConfiguration(symbol, change) {
  return shells(ATOMIC_NUMBER[symbol] + change).join(',');
}

export const IONIC_PAIRS = [
  { id: 'NaCl', metal: 'Na', nonmetal: 'Cl', name: 'Sodium chloride' },
  { id: 'MgCl2', metal: 'Mg', nonmetal: 'Cl', name: 'Magnesium chloride' },
  { id: 'Na2O', metal: 'Na', nonmetal: 'O', name: 'Sodium oxide' },
  { id: 'MgO', metal: 'Mg', nonmetal: 'O', name: 'Magnesium oxide' },
];

/* ------------------------------------------------------------------ */
/* Properties of ionic compounds (Table 3.4)                           */
/* ------------------------------------------------------------------ */

export const IONIC_COMPOUNDS = {
  NaCl: { mp: 1074, bp: 1686, cation: 'Na+', anion: 'Cl−' },
  LiCl: { mp: 887, bp: 1600, cation: 'Li+', anion: 'Cl−' },
  CaCl2: { mp: 1045, bp: 1900, cation: 'Ca2+', anion: 'Cl−' },
  CaO: { mp: 2850, bp: 3120, cation: 'Ca2+', anion: 'O2−' },
  MgCl2: { mp: 981, bp: 1685, cation: 'Mg2+', anion: 'Cl−' },
};

/** medium: 'none' (heated alone), 'water' or 'kerosene'. */
export function ionicState(compound, temperatureK, medium) {
  const data = IONIC_COMPOUNDS[compound];
  if (medium === 'water') return { phase: 'solution', ionsFree: true };
  if (medium === 'kerosene') return { phase: 'undissolved solid', ionsFree: false };
  if (temperatureK >= data.mp) return { phase: 'molten', ionsFree: true };
  return { phase: 'solid', ionsFree: false };
}

export function ionicConducts(compound, temperatureK, medium, switchClosed = true) {
  return switchClosed && ionicState(compound, temperatureK, medium).ionsFree;
}

/* ------------------------------------------------------------------ */
/* Occurrence and extraction (Fig. 3.9, 3.10, Sections 3.4.3–3.4.5)    */
/* ------------------------------------------------------------------ */

export const EXTRACTION_METALS = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'Cu', 'Hg', 'Ag', 'Au'];

export function extractionBand(symbol) {
  const rank = reactivityRank(symbol);
  if (rank <= reactivityRank('Al')) return 'high';
  if (rank <= reactivityRank('Pb')) return 'middle';
  if (symbol === 'Cu' || symbol === 'Hg') return 'low';
  return 'native';
}

const ELECTROLYSIS = {
  K: { cathode: 'K+ + e– → K', chloride: 'KCl' },
  Na: { cathode: 'Na+ + e– → Na', chloride: 'NaCl' },
  Ca: { cathode: 'Ca2+ + 2e– → Ca', chloride: 'CaCl2' },
  Mg: { cathode: 'Mg2+ + 2e– → Mg', chloride: 'MgCl2' },
};

/**
 * Ordered steps for extracting a metal. Each step: { node, title, equations[] }.
 * node ids match the flowchart: ore, enrich, electrolysis, convert, oxide, reduce, heat, refine, pure.
 * option: for Zn 'sulphide' | 'carbonate'; for Fe 'carbon' | 'aluminium'.
 */
export function extractionRoute(symbol, option) {
  const band = extractionBand(symbol);
  const name = metalName(symbol);
  const start = { node: 'ore', title: `${name} ore is mined`, equations: [] };
  const enrich = { node: 'enrich', title: 'Enrichment: gangue (soil, sand) is removed', equations: [] };
  const refine = { node: 'refine', title: 'Refining: electrolytic refining', equations: [] };
  const pure = { node: 'pure', title: `Pure ${name.toLowerCase()}`, equations: [] };
  if (band === 'high') {
    const step = symbol === 'Al'
      ? { node: 'electrolysis', title: 'Electrolytic reduction of aluminium oxide', equations: [] }
      : { node: 'electrolysis', title: `Electrolysis of molten ${ELECTROLYSIS[symbol].chloride}`, equations: [`At cathode: ${ELECTROLYSIS[symbol].cathode}`, 'At anode: 2Cl– → Cl2 + 2e–'] };
    return { band, found: 'never free; always as compounds', steps: [start, enrich, step, pure] };
  }
  if (band === 'middle') {
    if (symbol === 'Zn') {
      const convert = option === 'carbonate'
        ? { node: 'convert', title: 'Calcination: ZnCO3 heated strongly in limited air', equations: ['ZnCO3 → ZnO + CO2'] }
        : { node: 'convert', title: 'Roasting: ZnS heated strongly in excess air', equations: ['2ZnS + 3O2 → 2ZnO + 2SO2'] };
      return { band, found: 'as oxides, sulphides or carbonates', steps: [start, enrich, convert, { node: 'oxide', title: 'Zinc oxide', equations: [] }, { node: 'reduce', title: 'Reduction with carbon', equations: ['ZnO + C → Zn + CO'] }, refine, pure] };
    }
    if (symbol === 'Fe') {
      const reduce = option === 'aluminium'
        ? { node: 'reduce', title: 'Thermit reaction: reduction with aluminium', equations: ['Fe2O3 + 2Al → 2Fe + Al2O3'] }
        : { node: 'reduce', title: 'Reduction with carbon (coke)', equations: ['Fe2O3 + 3C → 2Fe + 3CO'] };
      return { band, found: 'mainly as oxides', steps: [start, enrich, { node: 'oxide', title: 'Iron(III) oxide, Fe2O3', equations: [] }, reduce, refine, pure] };
    }
    return { band, found: 'mainly as sulphides', steps: [start, enrich, { node: 'convert', title: 'Roasting: PbS heated in excess air', equations: ['2PbS + 3O2 → 2PbO + 2SO2'] }, { node: 'oxide', title: 'Lead oxide', equations: [] }, { node: 'reduce', title: 'Reduction with carbon', equations: ['PbO + C → Pb + CO'] }, refine, pure] };
  }
  if (band === 'low') {
    const equations = symbol === 'Hg'
      ? ['2HgS + 3O2 → 2HgO + 2SO2', '2HgO → 2Hg + O2']
      : ['2Cu2S + 3O2 → 2Cu2O + 2SO2', '2Cu2O + Cu2S → 6Cu + SO2'];
    const ore = symbol === 'Hg' ? 'Cinnabar (HgS)' : 'Cu2S';
    return { band, found: symbol === 'Hg' ? 'as cinnabar, HgS' : 'free, and as sulphide (Cu2S) or oxide ores', steps: [{ ...start, title: `${ore} is mined` }, enrich, { node: 'heat', title: 'Heating in air alone', equations }, refine, pure] };
  }
  return { band, found: 'in the free (native) state', steps: [{ ...start, title: `${name} is found free in nature` }, enrich, refine, pure] };
}

/* ------------------------------------------------------------------ */
/* Enrichment of ores: washing away lighter gangue                     */
/* ------------------------------------------------------------------ */

/** Seeded particle bed: ore particles are heavy (need strong flow to move), gangue light. */
export function makeOreBed(count = 60, seed = 7) {
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  return Array.from({ length: count }, (_, id) => {
    const ore = id % 3 === 0;
    return { id, ore, threshold: ore ? 0.82 + rand() * 0.18 : 0.08 + rand() * 0.6, x: rand(), y: rand(), washed: false };
  });
}

/** Water flow 0–1 carries away every particle whose threshold is below the flow. */
export function washOre(bed, flow) {
  return bed.map((p) => (p.washed || p.threshold < flow ? { ...p, washed: true } : p));
}

export function orePurity(bed) {
  const left = bed.filter((p) => !p.washed);
  if (!left.length) return { purity: 0, oreKept: 0 };
  const ore = left.filter((p) => p.ore).length;
  const totalOre = bed.filter((p) => p.ore).length;
  return { purity: ore / left.length, oreKept: ore / totalOre };
}

/* ------------------------------------------------------------------ */
/* Electrolytic refining (Fig. 3.12)                                   */
/* ------------------------------------------------------------------ */

/**
 * progress 0–1 of the run. The anode starts as `anodeMass` g with `impurity` fraction impure,
 * split between soluble and insoluble impurities. Pure metal moves anode → solution → cathode.
 */
export function refiningState(progress, { anodeMass = 100, cathodeMass = 10, impurity = 0.1, insolubleShare = 0.6 } = {}) {
  const p = Math.max(0, Math.min(1, progress));
  const pureMetal = anodeMass * (1 - impurity);
  const impurities = anodeMass * impurity;
  const dissolved = anodeMass * 0.8 * p; // the anode never fully disappears in the run
  const metalMoved = dissolved * (1 - impurity);
  const impurityReleased = dissolved * impurity;
  return {
    anode: anodeMass - dissolved,
    cathode: cathodeMass + metalMoved,
    anodeMud: impurityReleased * insolubleShare,
    solubleImpurity: impurityReleased * (1 - insolubleShare),
    metalMoved,
    pureMetal,
    impurities,
  };
}

/* ------------------------------------------------------------------ */
/* Corrosion (Activity 3.14) and prevention (Section 3.5.1)            */
/* ------------------------------------------------------------------ */

export const RUST_TUBES = {
  A: { label: 'A', air: true, water: true, contents: 'Water, air above' },
  B: { label: 'B', air: false, water: true, contents: 'Boiled water + oil layer' },
  C: { label: 'C', air: true, water: false, contents: 'Dry air, anhydrous CaCl2' },
};

/** Rust grows only when both air (oxygen) and water reach iron. Returns 0–1. */
export function rustAmount({ air, water }, days) {
  if (!air || !water) return 0;
  return Math.min(1, Math.max(0, days) / 7);
}

export const PROTECTION_METHODS = {
  none: { label: 'Bare iron', base: 'iron', layer: null, blocks: false, scratchRusts: true, rustFree: false },
  paint: { label: 'Painting', base: 'iron', layer: 'Paint', layerColour: '#3f7f9b', blocks: true, scratchRusts: true, rustFree: false },
  oil: { label: 'Oiling / greasing', base: 'iron', layer: 'Oil / grease', layerColour: '#c9a64a', blocks: true, scratchRusts: true, rustFree: false },
  galvanise: { label: 'Galvanising (zinc)', base: 'iron', layer: 'Zinc', layerColour: '#a9b3ba', blocks: true, scratchRusts: false, sacrificial: true, rustFree: false },
  chrome: { label: 'Chrome plating', base: 'iron', layer: 'Chromium', layerColour: '#d8dde2', blocks: true, scratchRusts: true, rustFree: false },
  alloy: { label: 'Alloying (stainless steel)', base: 'stainless steel', layer: null, blocks: false, scratchRusts: false, rustFree: true },
  anodise: { label: 'Anodising (aluminium)', base: 'aluminium', layer: 'Thick oxide', layerColour: '#8fb8c9', blocks: true, scratchRusts: false, rustFree: true },
};

/** Where iron rusts for a protection method: { surface, scratch } each 0–1. */
export function protectedRust(method, scratched, days) {
  const m = PROTECTION_METHODS[method];
  const level = rustAmount({ air: true, water: true }, days);
  if (m.rustFree) return { surface: 0, scratch: 0, zincCorrodes: 0 };
  if (!m.blocks) return { surface: level, scratch: level, zincCorrodes: 0 };
  if (!scratched) return { surface: 0, scratch: 0, zincCorrodes: 0 };
  if (m.sacrificial) return { surface: 0, scratch: 0, zincCorrodes: level };
  return { surface: 0, scratch: level, zincCorrodes: 0 };
}
