// Pure science model for the Class 10 "Acids, Bases and Salts" lab (NCERT Chapter 2).
// No React here: everything is testable with node:test.

/* ---------- formulas and equations ---------- */

// Parse "Ca(OH)2", "CuSO4·5H2O", "CaSO4·0.5H2O", "H3O^+", "SO4^2-" into atom counts and charge.
export function parseFormula(formula) {
  const [body, chargeText = ''] = formula.split('^');
  const atoms = {};
  for (const part of body.split('·')) {
    const lead = part.match(/^(\d+(?:\.\d+)?)/);
    const multiplier = lead ? Number(lead[1]) : 1;
    const rest = lead ? part.slice(lead[1].length) : part;
    const counts = parseGroup(rest);
    for (const [el, n] of Object.entries(counts)) atoms[el] = (atoms[el] || 0) + n * multiplier;
  }
  let charge = 0;
  if (chargeText) {
    const m = chargeText.match(/^(\d*)([+-])$/);
    if (!m) throw new Error(`Bad charge in ${formula}`);
    charge = (m[1] ? Number(m[1]) : 1) * (m[2] === '+' ? 1 : -1);
  }
  return { atoms, charge };
}

function parseGroup(text) {
  const stack = [{}];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '(') { stack.push({}); i += 1; continue; }
    if (ch === ')') {
      i += 1;
      let digits = '';
      while (i < text.length && /\d/.test(text[i])) digits += text[i++];
      const group = stack.pop();
      const top = stack[stack.length - 1];
      const n = digits ? Number(digits) : 1;
      for (const [el, c] of Object.entries(group)) top[el] = (top[el] || 0) + c * n;
      continue;
    }
    const m = text.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
    if (!m) throw new Error(`Cannot parse ${text}`);
    const top = stack[stack.length - 1];
    top[m[1]] = (top[m[1]] || 0) + (m[2] ? Number(m[2]) : 1);
    i += m[0].length;
  }
  if (stack.length !== 1) throw new Error(`Unbalanced brackets in ${text}`);
  return stack[0];
}

function sideTotals(side) {
  const atoms = {};
  let charge = 0;
  for (const [coef, formula] of side) {
    const parsed = parseFormula(formula);
    for (const [el, n] of Object.entries(parsed.atoms)) atoms[el] = (atoms[el] || 0) + n * coef;
    charge += parsed.charge * coef;
  }
  return { atoms, charge };
}

export function isBalanced(equation) {
  const left = sideTotals(equation.lhs);
  const right = sideTotals(equation.rhs);
  const elements = new Set([...Object.keys(left.atoms), ...Object.keys(right.atoms)]);
  for (const el of elements) if (Math.abs((left.atoms[el] || 0) - (right.atoms[el] || 0)) > 1e-9) return false;
  return Math.abs(left.charge - right.charge) < 1e-9;
}

const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };

function prettyNumber(n) {
  if (n === 0.5) return '½';
  if (n === 1.5) return '1½';
  return String(n);
}

// "Ca(OH)2" -> "Ca(OH)₂", "CuSO4·5H2O" -> "CuSO₄·5H₂O", "SO4^2-" -> "SO₄²⁻"
export function prettyFormula(formula) {
  const [body, charge = ''] = formula.split('^');
  const parts = body.split('·').map((part) => {
    const lead = part.match(/^(\d+(?:\.\d+)?)/);
    const head = lead ? prettyNumber(Number(lead[1])) : '';
    const rest = lead ? part.slice(lead[1].length) : part;
    let out = '';
    for (let i = 0; i < rest.length; i += 1) {
      const ch = rest[i];
      const prev = rest[i - 1];
      out += /\d/.test(ch) && prev && /[A-Za-z)\d]/.test(prev) ? SUB[ch] : ch;
    }
    return head + out;
  });
  const sup = charge.split('').map((c) => SUP[c] || c).join('');
  return parts.join('·') + sup;
}

export function formatEquation(equation, { states = true } = {}) {
  const side = (terms) => terms.map(([coef, formula, state]) => `${coef === 1 ? '' : prettyNumber(coef)}${prettyFormula(formula)}${states && state ? `(${state})` : ''}`).join(' + ');
  return `${side(equation.lhs)} → ${side(equation.rhs)}`;
}

/* ---------- Every NCERT Chapter 2 equation used in the lab ---------- */
export const EQUATIONS = {
  znH2so4: { lhs: [[1, 'Zn', 's'], [1, 'H2SO4', 'aq']], rhs: [[1, 'ZnSO4', 'aq'], [1, 'H2', 'g']] },
  znHcl: { lhs: [[1, 'Zn', 's'], [2, 'HCl', 'aq']], rhs: [[1, 'ZnCl2', 'aq'], [1, 'H2', 'g']] },
  znCh3cooh: { lhs: [[1, 'Zn', 's'], [2, 'CH3COOH', 'aq']], rhs: [[1, 'Zn(CH3COO)2', 'aq'], [1, 'H2', 'g']] },
  znNaoh: { lhs: [[2, 'NaOH', 'aq'], [1, 'Zn', 's']], rhs: [[1, 'Na2ZnO2', 's'], [1, 'H2', 'g']] },
  mgH2so4: { lhs: [[1, 'Mg', 's'], [1, 'H2SO4', 'aq']], rhs: [[1, 'MgSO4', 'aq'], [1, 'H2', 'g']] },
  mgHcl: { lhs: [[1, 'Mg', 's'], [2, 'HCl', 'aq']], rhs: [[1, 'MgCl2', 'aq'], [1, 'H2', 'g']] },
  mgCh3cooh: { lhs: [[1, 'Mg', 's'], [2, 'CH3COOH', 'aq']], rhs: [[1, 'Mg(CH3COO)2', 'aq'], [1, 'H2', 'g']] },
  na2co3Hcl: { lhs: [[1, 'Na2CO3', 's'], [2, 'HCl', 'aq']], rhs: [[2, 'NaCl', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']] },
  nahco3Hcl: { lhs: [[1, 'NaHCO3', 's'], [1, 'HCl', 'aq']], rhs: [[1, 'NaCl', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']] },
  caco3Hcl: { lhs: [[1, 'CaCO3', 's'], [2, 'HCl', 'aq']], rhs: [[1, 'CaCl2', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']] },
  limewater: { lhs: [[1, 'Ca(OH)2', 'aq'], [1, 'CO2', 'g']], rhs: [[1, 'CaCO3', 's'], [1, 'H2O', 'l']] },
  limewaterExcess: { lhs: [[1, 'CaCO3', 's'], [1, 'H2O', 'l'], [1, 'CO2', 'g']], rhs: [[1, 'Ca(HCO3)2', 'aq']] },
  naohHcl: { lhs: [[1, 'NaOH', 'aq'], [1, 'HCl', 'aq']], rhs: [[1, 'NaCl', 'aq'], [1, 'H2O', 'l']] },
  ionicNeutralisation: { lhs: [[1, 'H^+', 'aq'], [1, 'OH^-', 'aq']], rhs: [[1, 'H2O', 'l']] },
  cuoHcl: { lhs: [[1, 'CuO', 's'], [2, 'HCl', 'aq']], rhs: [[1, 'CuCl2', 'aq'], [1, 'H2O', 'l']] },
  hclWater: { lhs: [[1, 'HCl'], [1, 'H2O']], rhs: [[1, 'H3O^+'], [1, 'Cl^-']] },
  hydronium: { lhs: [[1, 'H^+'], [1, 'H2O']], rhs: [[1, 'H3O^+']] },
  naclH2so4: { lhs: [[2, 'NaCl', 's'], [1, 'H2SO4', 'l']], rhs: [[1, 'Na2SO4', 's'], [2, 'HCl', 'g']] },
  naohDissolve: { lhs: [[1, 'NaOH', 's']], rhs: [[1, 'Na^+', 'aq'], [1, 'OH^-', 'aq']] },
  mgOh2Dissolve: { lhs: [[1, 'Mg(OH)2', 's']], rhs: [[1, 'Mg^2+', 'aq'], [2, 'OH^-', 'aq']] },
  antacid: { lhs: [[1, 'Mg(OH)2', 's'], [2, 'HCl', 'aq']], rhs: [[1, 'MgCl2', 'aq'], [2, 'H2O', 'l']] },
  chlorAlkali: { lhs: [[2, 'NaCl', 'aq'], [2, 'H2O', 'l']], rhs: [[2, 'NaOH', 'aq'], [1, 'Cl2', 'g'], [1, 'H2', 'g']] },
  bleachingPowder: { lhs: [[2, 'Ca(OH)2'], [2, 'Cl2']], rhs: [[1, 'Ca(ClO)2'], [1, 'CaCl2'], [2, 'H2O']] },
  bakingSoda: { lhs: [[1, 'NaCl'], [1, 'H2O'], [1, 'CO2'], [1, 'NH3']], rhs: [[1, 'NH4Cl'], [1, 'NaHCO3']] },
  heatBakingSoda: { lhs: [[2, 'NaHCO3']], rhs: [[1, 'Na2CO3'], [1, 'H2O'], [1, 'CO2']] },
  washingSoda: { lhs: [[1, 'Na2CO3'], [10, 'H2O']], rhs: [[1, 'Na2CO3·10H2O']] },
  copperSulphateHeat: { lhs: [[1, 'CuSO4·5H2O', 's']], rhs: [[1, 'CuSO4', 's'], [5, 'H2O', 'g']] },
  gypsumHeat: { lhs: [[1, 'CaSO4·2H2O', 's']], rhs: [[1, 'CaSO4·0.5H2O', 's'], [1.5, 'H2O', 'g']] },
  plasterSetting: { lhs: [[1, 'CaSO4·0.5H2O', 's'], [1.5, 'H2O', 'l']], rhs: [[1, 'CaSO4·2H2O', 's']] },
};

/* ---------- Indicators (Activity 2.1, 2.2, chapter opening) ---------- */
// The nine Activity 2.1 solutions plus distilled water.
export const LAB_SOLUTIONS = [
  { id: 'hcl', name: 'Hydrochloric acid', formula: 'HCl', nature: 'acid' },
  { id: 'h2so4', name: 'Sulphuric acid', formula: 'H2SO4', nature: 'acid' },
  { id: 'hno3', name: 'Nitric acid', formula: 'HNO3', nature: 'acid' },
  { id: 'ch3cooh', name: 'Acetic acid', formula: 'CH3COOH', nature: 'acid' },
  { id: 'naoh', name: 'Sodium hydroxide', formula: 'NaOH', nature: 'base' },
  { id: 'caoh2', name: 'Calcium hydroxide', formula: 'Ca(OH)2', nature: 'base' },
  { id: 'koh', name: 'Potassium hydroxide', formula: 'KOH', nature: 'base' },
  { id: 'mgoh2', name: 'Magnesium hydroxide', formula: 'Mg(OH)2', nature: 'base' },
  { id: 'nh4oh', name: 'Ammonium hydroxide', formula: 'NH4OH', nature: 'base' },
  { id: 'water', name: 'Distilled water', formula: 'H2O', nature: 'neutral' },
];

export const INDICATORS = [
  { id: 'red-litmus', name: 'Red litmus', kind: 'colour', start: '#d8504a' },
  { id: 'blue-litmus', name: 'Blue litmus', kind: 'colour', start: '#4f69b8' },
  { id: 'phenolphthalein', name: 'Phenolphthalein', kind: 'colour', start: '#f4f6f4' },
  { id: 'methyl-orange', name: 'Methyl orange', kind: 'colour', start: '#ef8a2c' },
  { id: 'turmeric', name: 'Turmeric', kind: 'colour', start: '#e7c227' },
  { id: 'onion', name: 'Onion', kind: 'odour' },
  { id: 'vanilla', name: 'Vanilla essence', kind: 'odour' },
  { id: 'clove', name: 'Clove oil', kind: 'odour' },
];

const COLOURS = { red: '#d8504a', blue: '#4f69b8', pink: '#e2539b', colourless: '#eef3f3', yellow: '#efd23c', orange: '#ef8a2c', 'reddish-brown': '#9c3d1e' };

// Returns { colourName, hex } for colour indicators or { odour: 'stays'|'goes' } for olfactory ones.
export function indicatorResult(indicatorId, nature) {
  const basic = nature === 'base';
  const acidic = nature === 'acid';
  let colourName;
  switch (indicatorId) {
    case 'red-litmus': colourName = basic ? 'blue' : 'red'; break;
    case 'blue-litmus': colourName = acidic ? 'red' : 'blue'; break;
    case 'phenolphthalein': colourName = basic ? 'pink' : 'colourless'; break;
    case 'methyl-orange': colourName = acidic ? 'red' : basic ? 'yellow' : 'orange'; break;
    case 'turmeric': colourName = basic ? 'reddish-brown' : 'yellow'; break;
    case 'onion': case 'vanilla': case 'clove': return { odour: basic ? 'goes' : 'stays' };
    default: throw new Error(`Unknown indicator ${indicatorId}`);
  }
  return { colourName, hex: COLOURS[colourName] };
}

/* ---------- pH (Sections 2.3, 2.2.1) ---------- */
export const KW = 1e-14;
export const KA_ACETIC = 1.8e-5;

// Solve the charge balance [H+] + [Na+] = [OH-] + [Cl-] + [CH3COO-] by bisection on log[H+].
// Concentrations in mol/L. Weak-acid pH is approximate (Ka at 25 °C).
export function solvePH({ strongAcid = 0, weakAcid = 0, strongBase = 0, ka = KA_ACETIC } = {}) {
  const f = (h) => h + strongBase - KW / h - strongAcid - (weakAcid * ka) / (ka + h);
  let lo = -16;
  let hi = 1.5;
  for (let i = 0; i < 100; i += 1) {
    const mid = (lo + hi) / 2;
    if (f(10 ** mid) > 0) hi = mid; else lo = mid;
  }
  return -(lo + hi) / 2;
}

export function natureFromPH(pH) {
  if (pH < 6.95) return 'acidic';
  if (pH > 7.05) return 'basic';
  return 'neutral';
}

// Universal indicator colour, roughly following Fig. 2.7 (colours are only a rough guide).
const UNIVERSAL = ['#c8102e', '#df2f1f', '#ec5a23', '#f48a25', '#f6b02b', '#f2d23b', '#c3d63a', '#69bb46', '#37a05a', '#259488', '#2c74b2', '#3555a3', '#4a3f95', '#5a2f85', '#4a1f6e'];
export function universalIndicatorColour(pH) {
  const p = Math.min(14, Math.max(0, pH));
  const i = Math.min(13, Math.floor(p));
  return mixHex(UNIVERSAL[i], UNIVERSAL[i + 1], p - i);
}

export function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((k) => parseInt(a.slice(k, k + 2), 16));
  const pb = [1, 3, 5].map((k) => parseInt(b.slice(k, k + 2), 16));
  const c = pa.map((v, k) => Math.round(v + (pb[k] - v) * Math.min(1, Math.max(0, t))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

// Dots for the particle zoom: a log picture. One step in pH = 1.4 dots; both are 11 at pH 7.
export function ionDots(pH) {
  const p = Math.min(14, Math.max(0, pH));
  return { h: Math.round(1 + (14 - p) * 1.4), oh: Math.round(1 + p * 1.4) };
}

export const STOCK_MOLAR = 0.1;
export const POUR_ML = 10;
export const BEAKER_MAX_ML = 200;

// Beaker contents in millimoles and mL. Returns pH and the main readouts.
export function beakerState({ hcl = 0, ch3cooh = 0, naoh = 0, volume = 0 }) {
  if (volume <= 0) return { empty: true, pH: 7, nature: 'neutral' };
  const pH = solvePH({ strongAcid: hcl / volume, weakAcid: ch3cooh / volume, strongBase: naoh / volume });
  return { empty: false, pH, nature: natureFromPH(pH), approximate: ch3cooh > 0 };
}

// Fig. 2.7: pH of some common substances (approximate).
export const COMMON_SUBSTANCES = [
  { id: 'gastric', name: 'Gastric juice', pH: 1.2 },
  { id: 'lemon', name: 'Lemon juice', pH: 2.2 },
  { id: 'water', name: 'Pure water', pH: 7 },
  { id: 'blood', name: 'Blood', pH: 7.4 },
  { id: 'magnesia', name: 'Milk of magnesia', pH: 10 },
  { id: 'naoh', name: 'Sodium hydroxide solution', pH: 14 },
];

/* ---------- Neutralisation (Activity 2.6, Exercise 3) ---------- */
export const TITRATION = { naohMolar: 0.08, hclMolar: 0.1 };

export function titrationState({ naohMl, hclMl, extraNaohMl = 0 }) {
  const ohMmol = (naohMl + extraNaohMl) * TITRATION.naohMolar;
  const hMmol = hclMl * TITRATION.hclMolar;
  const volume = naohMl + extraNaohMl + hclMl;
  const pH = solvePH({ strongAcid: hMmol / volume, strongBase: ohMmol / volume });
  const excessOH = Math.max(0, ohMmol - hMmol);
  const excessH = Math.max(0, hMmol - ohMmol);
  return {
    pH,
    ohMmol,
    hMmol,
    excessOH,
    excessH,
    waterMmol: Math.min(ohMmol, hMmol),
    saltMmol: Math.min(ohMmol, hMmol),
    phenolphthalein: phenolphthaleinColour(pH),
    neutral: Math.abs(ohMmol - hMmol) < 1e-9,
  };
}

export function hclNeededMl(naohMl) {
  return (naohMl * TITRATION.naohMolar) / TITRATION.hclMolar;
}

export function phenolphthaleinColour(pH) {
  if (pH < 8.2) return { name: 'colourless', hex: '#eef3f3', strength: 0 };
  const strength = Math.min(1, (pH - 8.2) / 1.8);
  return { name: 'pink', hex: mixHex('#f6d6e6', '#d9408e', strength), strength };
}

/* ---------- Metals (Activities 2.3, 2.4, Exercise 10) ---------- */
export const METAL_REAGENTS = [
  { id: 'h2so4', name: 'Dilute H₂SO₄', kind: 'acid' },
  { id: 'hcl', name: 'Dilute HCl', kind: 'acid' },
  { id: 'ch3cooh', name: 'Dilute CH₃COOH', kind: 'acid' },
  { id: 'naoh', name: 'NaOH solution', kind: 'base' },
];

export function metalReaction(reagentId, metalId, warm = false) {
  const key = `${metalId}${{ h2so4: 'H2so4', hcl: 'Hcl', ch3cooh: 'Ch3cooh', naoh: 'Naoh' }[reagentId]}`;
  const salts = {
    znH2so4: 'zinc sulphate', znHcl: 'zinc chloride', znCh3cooh: 'zinc acetate', znNaoh: 'sodium zincate',
    mgH2so4: 'magnesium sulphate', mgHcl: 'magnesium chloride', mgCh3cooh: 'magnesium acetate',
  };
  if (reagentId === 'naoh' && metalId !== 'zn') return { reacts: false, rate: 0, gas: null, reason: 'Such reactions are not possible with all metals.' };
  if (reagentId === 'naoh' && !warm) return { reacts: false, rate: 0, gas: null, reason: 'Warm the test tube: zinc reacts with NaOH on warming.', equation: EQUATIONS[key], salt: salts[key] };
  // Bubbles per second: strong acids fizz faster than acetic acid at the same concentration (more H⁺ ions).
  const baseRate = { h2so4: 6, hcl: 6, ch3cooh: 1.5, naoh: 3 }[reagentId];
  const metalFactor = metalId === 'mg' ? 1.4 : 1;
  return { reacts: true, rate: baseRate * metalFactor, gas: 'H2', equation: EQUATIONS[key], salt: salts[key] };
}

/* ---------- Carbonates and lime water (Activity 2.5) ---------- */
export const CARBONATES = [
  { id: 'na2co3', label: 'A · Na₂CO₃', name: 'sodium carbonate', equation: 'na2co3Hcl' },
  { id: 'nahco3', label: 'B · NaHCO₃', name: 'sodium hydrogencarbonate', equation: 'nahco3Hcl' },
  { id: 'caco3', label: 'Egg shell · CaCO₃', name: 'calcium carbonate', equation: 'caco3Hcl' },
];
export const LIMEWATER_CAPACITY = 2; // CO2 portions needed to precipitate all Ca(OH)2

// turbidity 0..1. Milky while CaCO3 forms, clears again with excess CO2 as Ca(HCO3)2 dissolves.
export function limewaterState(co2) {
  const cap = LIMEWATER_CAPACITY;
  if (co2 <= 0) return { turbidity: 0, stage: 'clear' };
  if (co2 <= cap) return { turbidity: co2 / cap, stage: 'milky' };
  if (co2 < 2 * cap) return { turbidity: 1 - (co2 - cap) / cap, stage: 'clearing' };
  return { turbidity: 0, stage: 'clear-again' };
}

/* ---------- Metal oxide + acid (Activity 2.7) ---------- */
export const CUO_UNITS = 4;
export function copperOxideState(hclUnits) {
  const dissolved = Math.min(CUO_UNITS, hclUnits / 2);
  return { dissolved, remaining: CUO_UNITS - dissolved, fraction: dissolved / CUO_UNITS, colour: mixHex('#eef3f3', '#2f9b8e', dissolved / CUO_UNITS) };
}

/* ---------- Conductivity (Activity 2.8, Exercise 7) ---------- */
export const CONDUCTIVITY_SAMPLES = [
  { id: 'hcl', name: 'Dilute HCl', ions: ['H^+', 'Cl^-'], conducts: true },
  { id: 'h2so4', name: 'Dilute H₂SO₄', ions: ['H^+', 'SO4^2-'], conducts: true },
  { id: 'naoh', name: 'NaOH solution', ions: ['Na^+', 'OH^-'], conducts: true },
  { id: 'glucose', name: 'Glucose solution', molecule: 'C6H12O6', conducts: false },
  { id: 'alcohol', name: 'Alcohol solution', molecule: 'C2H5OH', conducts: false },
  { id: 'distilled', name: 'Distilled water', molecule: 'H2O', conducts: false },
  { id: 'rain', name: 'Rain water', ions: ['H^+', 'HCO3^-'], conducts: true },
];

/* ---------- Dilution (Section 2.2.1) ---------- */
export function ionsPerUnitVolume(totalIons, volumeMl, unitMl = 10) {
  return (totalIons * unitMl) / volumeMl;
}

/* ---------- Salts (Activities 2.13, 2.14) ---------- */
export const ACIDS = {
  hcl: { id: 'hcl', formula: 'HCl', name: 'hydrochloric acid', anion: 'Cl', anionName: 'chloride', protons: 1, strong: true, polyatomic: false },
  h2so4: { id: 'h2so4', formula: 'H2SO4', name: 'sulphuric acid', anion: 'SO4', anionName: 'sulphate', protons: 2, strong: true, polyatomic: true },
  hno3: { id: 'hno3', formula: 'HNO3', name: 'nitric acid', anion: 'NO3', anionName: 'nitrate', protons: 1, strong: true, polyatomic: true },
  ch3cooh: { id: 'ch3cooh', formula: 'CH3COOH', name: 'acetic acid', anion: 'CH3COO', anionName: 'acetate', protons: 1, strong: false, polyatomic: true },
  h2co3: { id: 'h2co3', formula: 'H2CO3', name: 'carbonic acid', anion: 'CO3', anionName: 'carbonate', protons: 2, strong: false, polyatomic: true },
};

export const BASES = {
  naoh: { id: 'naoh', formula: 'NaOH', name: 'sodium hydroxide', cation: 'Na', cationName: 'sodium', hydroxides: 1, strong: true, polyatomic: false },
  koh: { id: 'koh', formula: 'KOH', name: 'potassium hydroxide', cation: 'K', cationName: 'potassium', hydroxides: 1, strong: true, polyatomic: false },
  caoh2: { id: 'caoh2', formula: 'Ca(OH)2', name: 'calcium hydroxide', cation: 'Ca', cationName: 'calcium', hydroxides: 2, strong: true, polyatomic: false },
  mgoh2: { id: 'mgoh2', formula: 'Mg(OH)2', name: 'magnesium hydroxide', cation: 'Mg', cationName: 'magnesium', hydroxides: 2, strong: false, polyatomic: false, approxAcidicPH: 6 },
  nh4oh: { id: 'nh4oh', formula: 'NH4OH', name: 'ammonium hydroxide', cation: 'NH4', cationName: 'ammonium', hydroxides: 1, strong: false, polyatomic: true, approxAcidicPH: 5 },
  cuoh2: { id: 'cuoh2', formula: 'Cu(OH)2', name: 'copper hydroxide', cation: 'Cu', cationName: 'copper', hydroxides: 2, strong: false, polyatomic: false, approxAcidicPH: 4 },
  znoh2: { id: 'znoh2', formula: 'Zn(OH)2', name: 'zinc hydroxide', cation: 'Zn', cationName: 'zinc', hydroxides: 2, strong: false, polyatomic: false, approxAcidicPH: 5 },
  aloh3: { id: 'aloh3', formula: 'Al(OH)3', name: 'aluminium hydroxide', cation: 'Al', cationName: 'aluminium', hydroxides: 3, strong: false, polyatomic: false, approxAcidicPH: 3 },
};

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const group = (ion, n, poly) => (n === 1 ? ion : poly ? `(${ion})${n}` : `${ion}${n}`);

// Builds the normal salt of an acid and a base, its balanced neutralisation equation and its nature.
export function buildSalt(acidId, baseId) {
  const acid = ACIDS[acidId];
  const base = BASES[baseId];
  const g = gcd(acid.protons, base.hydroxides);
  const cationCount = acid.protons / g;
  const anionCount = base.hydroxides / g;
  const formula = `${group(base.cation, cationCount, base.polyatomic)}${group(acid.anion, anionCount, acid.polyatomic)}`;
  const equation = {
    lhs: [[base.hydroxides / g, acid.formula], [acid.protons / g, base.formula]],
    rhs: [[1, formula], [(acid.protons * base.hydroxides) / g, 'H2O']],
  };
  const nature = saltNature(acid.strong, base.strong);
  let approxPH = null;
  if (nature === 'neutral') approxPH = 7;
  else if (nature === 'acidic') approxPH = base.approxAcidicPH ?? 5;
  else if (nature === 'basic') approxPH = acidId === 'h2co3' ? 11 : 9;
  else if (acidId === 'ch3cooh' && baseId === 'nh4oh') approxPH = 7;
  return { formula, display: displaySalt(formula, acidId), name: `${base.cationName} ${acid.anionName}`, equation, nature, approxPH, acid, base, cation: base.cation, anion: acid.anion };
}

function displaySalt(formula, acidId) {
  // NCERT writes sodium acetate as CH3COONa.
  if (acidId === 'ch3cooh') {
    const m = formula.match(/^(.*?)(\(CH3COO\)(\d)|CH3COO)$/);
    if (m) return prettyFormula(m[3] ? `(CH3COO)${m[3]}${m[1]}` : `CH3COO${m[1]}`);
  }
  return prettyFormula(formula);
}

export function saltNature(acidStrong, baseStrong) {
  if (acidStrong && baseStrong) return 'neutral';
  if (acidStrong && !baseStrong) return 'acidic';
  if (!acidStrong && baseStrong) return 'basic';
  return 'depends';
}

// Activity 2.13 salts and the acid + base each comes from.
export const ACTIVITY_SALTS = [
  { name: 'Potassium sulphate', acid: 'h2so4', base: 'koh' },
  { name: 'Sodium sulphate', acid: 'h2so4', base: 'naoh' },
  { name: 'Calcium sulphate', acid: 'h2so4', base: 'caoh2' },
  { name: 'Magnesium sulphate', acid: 'h2so4', base: 'mgoh2' },
  { name: 'Copper sulphate', acid: 'h2so4', base: 'cuoh2' },
  { name: 'Sodium chloride', acid: 'hcl', base: 'naoh' },
  { name: 'Sodium nitrate', acid: 'hno3', base: 'naoh' },
  { name: 'Sodium carbonate', acid: 'h2co3', base: 'naoh' },
  { name: 'Ammonium chloride', acid: 'hcl', base: 'nh4oh' },
];

// Families with two or more members among the given salts (same positive or same negative radical).
export function saltFamilies(salts = ACTIVITY_SALTS) {
  const families = {};
  for (const s of salts) {
    const built = buildSalt(s.acid, s.base);
    const keyC = `${built.base.cationName} salts`;
    const keyA = `${built.acid.anionName} salts`;
    (families[keyC] ||= []).push(s.name);
    (families[keyA] ||= []).push(s.name);
  }
  return Object.fromEntries(Object.entries(families).filter(([, members]) => members.length > 1));
}

// Activity 2.14 salts (plus NH4Cl). pH values are approximate, for typical dilute solutions.
export const SALT_PH_SAMPLES = [
  { id: 'nacl', formula: 'NaCl', name: 'Sodium chloride', acid: 'hcl', base: 'naoh' },
  { id: 'kno3', formula: 'KNO3', name: 'Potassium nitrate', acid: 'hno3', base: 'koh' },
  { id: 'alcl3', formula: 'AlCl3', name: 'Aluminium chloride', acid: 'hcl', base: 'aloh3' },
  { id: 'znso4', formula: 'ZnSO4', name: 'Zinc sulphate', acid: 'h2so4', base: 'znoh2' },
  { id: 'cuso4', formula: 'CuSO4', name: 'Copper sulphate', acid: 'h2so4', base: 'cuoh2', tint: '#5b9fd6' },
  { id: 'ch3coona', formula: 'CH3COONa', name: 'Sodium acetate', acid: 'ch3cooh', base: 'naoh' },
  { id: 'na2co3', formula: 'Na2CO3', name: 'Sodium carbonate', acid: 'h2co3', base: 'naoh' },
  { id: 'nahco3', formula: 'NaHCO3', name: 'Sodium hydrogencarbonate', acid: 'h2co3', base: 'naoh', approxPH: 8.3 },
  { id: 'nh4cl', formula: 'NH4Cl', name: 'Ammonium chloride', acid: 'hcl', base: 'nh4oh' },
];

export function saltPH(sample) {
  const built = buildSalt(sample.acid, sample.base);
  return { ...built, approxPH: sample.approxPH ?? built.approxPH };
}

/* ---------- Chlor-alkali process (Section 2.4.3) ---------- */
// mmol of NaCl electrolysed -> mmol of each product (2NaCl + 2H2O -> 2NaOH + Cl2 + H2).
export function chlorAlkaliProducts(naclMmol) {
  return { naoh: naclMmol, cl2: naclMmol / 2, h2: naclMmol / 2 };
}

/* ---------- Water of crystallisation (Activity 2.15, Plaster of Paris) ---------- */
export const HYDRATES = {
  cuso4: { id: 'cuso4', name: 'Copper sulphate', anhydrous: 'CuSO4', full: 5, heated: 0, colours: ['#2f73c9', '#f3f1ea'] },
  gypsum: { id: 'gypsum', name: 'Gypsum', anhydrous: 'CaSO4', full: 2, heated: 0.5, colours: ['#e6e1d3', '#fbfaf6'] },
};

// dehydration 0 = fully hydrated, 1 = fully heated.
export function hydrateState(id, dehydration) {
  const h = HYDRATES[id];
  const d = Math.min(1, Math.max(0, dehydration));
  const waters = h.full - (h.full - h.heated) * d;
  const shown = Math.round(waters * 2) / 2;
  const formula = shown === 0 ? h.anhydrous : `${h.anhydrous}·${shown}H2O`;
  return { waters, formula, colour: mixHex(h.colours[0], h.colours[1], d), waterReleased: h.full - waters };
}

/* ---------- pH in everyday life (Section 2.3.1) ---------- */
export const TOOTH_DECAY_PH = 5.5;
export const ACID_RAIN_PH = 5.6;
export const BODY_PH_RANGE = [7.0, 7.8];
export const isToothDecaying = (pH) => pH < TOOTH_DECAY_PH;
export const isAcidRain = (pH) => pH < ACID_RAIN_PH;

// Stomach model: units of excess HCl. One antacid tablet of Mg(OH)2 neutralises 2 units (Mg(OH)2 + 2HCl).
export function stomachAfterAntacid(excessAcid, tablets) {
  return Math.max(0, excessAcid - 2 * tablets);
}

/* ---------- Household items on the pH scale (Activity 2.11, Fig. 2.7) ---------- */
// Approximate pH values of typical samples; real samples vary.
export const PH_ITEMS = [
  { id: 'hcl', name: '1 M HCl', pH: 0 },
  { id: 'gastric', name: 'Gastric juice', pH: 1.2 },
  { id: 'lemon', name: 'Lemon juice', pH: 2.2 },
  { id: 'soda', name: 'Aerated drink', pH: 3 },
  { id: 'tomato', name: 'Tomato juice', pH: 4.2 },
  { id: 'coffee', name: 'Coffee', pH: 5 },
  { id: 'saliva-after', name: 'Saliva after a meal', pH: 5.8 },
  { id: 'water', name: 'Pure water', pH: 7 },
  { id: 'blood', name: 'Blood', pH: 7.4 },
  { id: 'baking-soda', name: 'Baking soda solution', pH: 8.3 },
  { id: 'magnesia', name: 'Milk of magnesia', pH: 10 },
  { id: 'naoh', name: '1 M NaOH', pH: 14 },
];

// The three bands of the pH scale.
export function phBand(pH) {
  return natureFromPH(pH);
}

/* ---------- Oxides (Sections 2.1.5, 2.1.6) ---------- */
export const OXIDES = [
  { id: 'cuo', formula: 'CuO', name: 'copper oxide', metal: true },
  { id: 'mgo', formula: 'MgO', name: 'magnesium oxide', metal: true },
  { id: 'cao', formula: 'CaO', name: 'calcium oxide (quick lime)', metal: true },
  { id: 'co2', formula: 'CO2', name: 'carbon dioxide', metal: false },
  { id: 'so2', formula: 'SO2', name: 'sulphur dioxide', metal: false },
];
// Metallic oxides react with acids (basic oxides); non-metallic oxides react with bases (acidic).
export const oxideNature = (oxide) => (oxide.metal ? 'basic' : 'acidic');

/* ---------- Soil (Activity 2.12, Section 2.3.1 Q4) ---------- */
// Most crops grow best near neutral soil; acidic soil is treated with quick lime, slaked lime or chalk.
export function soilAdvice(pH) {
  if (pH < 6) return 'acidic: add quick lime, slaked lime or chalk';
  if (pH > 8) return 'basic';
  return 'good for most crops';
}

/* ---------- Heating baking soda (Section 2.4.3) ---------- */
// mmol of NaHCO3 heated -> mmol of products (2NaHCO3 -> Na2CO3 + H2O + CO2).
export function heatBakingSodaProducts(nahco3Mmol) {
  return { na2co3: nahco3Mmol / 2, h2o: nahco3Mmol / 2, co2: nahco3Mmol / 2 };
}
