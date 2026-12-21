import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVITY_SALTS, ACIDS, BASES, EQUATIONS, LAB_SOLUTIONS, INDICATORS, SALT_PH_SAMPLES,
  beakerState, buildSalt, chlorAlkaliProducts, copperOxideState, formatEquation, hclNeededMl, hydrateState,
  indicatorResult, ionDots, isAcidRain, isBalanced, isToothDecaying, limewaterState, metalReaction, parseFormula,
  prettyFormula, saltFamilies, saltPH, solvePH, stomachAfterAntacid, titrationState, universalIndicatorColour,
} from '../src/components/class10_science/chemistry/acidBaseModel.js';

test('formula parser handles brackets, hydrates and ions', () => {
  assert.deepEqual(parseFormula('Ca(OH)2').atoms, { Ca: 1, O: 2, H: 2 });
  assert.deepEqual(parseFormula('CuSO4·5H2O').atoms, { Cu: 1, S: 1, O: 9, H: 10 });
  assert.deepEqual(parseFormula('CaSO4·0.5H2O').atoms, { Ca: 1, S: 1, O: 4.5, H: 1 });
  assert.equal(parseFormula('SO4^2-').charge, -2);
  assert.equal(parseFormula('H3O^+').charge, 1);
  assert.equal(prettyFormula('Na2CO3·10H2O'), 'Na₂CO₃·10H₂O');
  assert.equal(prettyFormula('CaSO4·0.5H2O'), 'CaSO₄·½H₂O');
  assert.equal(prettyFormula('SO4^2-'), 'SO₄²⁻');
});

test('every NCERT chapter 2 equation in the lab is balanced (atoms and charge)', () => {
  for (const [key, eq] of Object.entries(EQUATIONS)) assert.equal(isBalanced(eq), true, key);
  assert.equal(isBalanced({ lhs: [[1, 'Zn'], [1, 'HCl']], rhs: [[1, 'ZnCl2'], [1, 'H2']] }), false);
  assert.equal(formatEquation(EQUATIONS.chlorAlkali), '2NaCl(aq) + 2H₂O(l) → 2NaOH(aq) + Cl₂(g) + H₂(g)');
  assert.equal(formatEquation(EQUATIONS.plasterSetting, { states: false }), 'CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O');
});

test('indicator colours follow NCERT', () => {
  const nature = (id) => LAB_SOLUTIONS.find((s) => s.id === id).nature;
  assert.equal(indicatorResult('blue-litmus', nature('hcl')).colourName, 'red');
  assert.equal(indicatorResult('red-litmus', nature('naoh')).colourName, 'blue');
  assert.equal(indicatorResult('red-litmus', nature('hcl')).colourName, 'red');
  assert.equal(indicatorResult('phenolphthalein', nature('koh')).colourName, 'pink');
  assert.equal(indicatorResult('phenolphthalein', nature('h2so4')).colourName, 'colourless');
  assert.equal(indicatorResult('methyl-orange', nature('hno3')).colourName, 'red');
  assert.equal(indicatorResult('methyl-orange', nature('caoh2')).colourName, 'yellow');
  assert.equal(indicatorResult('turmeric', 'base').colourName, 'reddish-brown');
  assert.equal(indicatorResult('turmeric', 'acid').colourName, 'yellow');
  assert.equal(indicatorResult('onion', 'base').odour, 'goes');
  assert.equal(indicatorResult('vanilla', 'acid').odour, 'stays');
  // Red litmus alone separates the base from acid and water (chapter opening question).
  const blue = LAB_SOLUTIONS.filter((s) => indicatorResult('red-litmus', s.nature).colourName === 'blue');
  assert.ok(blue.every((s) => s.nature === 'base'));
  assert.equal(INDICATORS.length, 8);
});

test('pH: strong vs weak acid at the same concentration, dilution, neutral water', () => {
  assert.ok(Math.abs(solvePH({ strongAcid: 0.1 }) - 1) < 0.01);
  assert.ok(Math.abs(solvePH({ strongBase: 0.1 }) - 13) < 0.01);
  assert.ok(Math.abs(solvePH({}) - 7) < 0.01);
  const weak = solvePH({ weakAcid: 0.1 });
  assert.ok(weak > 2.8 && weak < 2.95, `acetic acid pH ${weak}`);
  // Dilution tenfold raises strong-acid pH by one.
  assert.ok(Math.abs(solvePH({ strongAcid: 0.01 }) - 2) < 0.01);
  // Beaker: 10 mL 0.1 M HCl + 10 mL 0.1 M NaOH is neutral.
  const mix = beakerState({ hcl: 1, naoh: 1, volume: 20 });
  assert.equal(mix.nature, 'neutral');
  assert.ok(beakerState({ hcl: 1, volume: 10 }).pH < beakerState({ ch3cooh: 1, volume: 10 }).pH);
  // Acetic acid + equal NaOH gives a basic solution (sodium acetate).
  assert.equal(beakerState({ ch3cooh: 1, naoh: 1, volume: 20 }).nature, 'basic');
  assert.equal(ionDots(7).h, ionDots(7).oh);
  assert.ok(ionDots(2).h > ionDots(2).oh && ionDots(12).oh > ionDots(12).h);
  assert.ok(ionDots(13).h >= 1, 'basic solutions still contain some H+');
  assert.match(universalIndicatorColour(7.3), /^#[0-9a-f]{6}$/);
});

test('neutralisation: Exercise 3 volumes and phenolphthalein', () => {
  assert.equal(hclNeededMl(10), 8);
  assert.equal(hclNeededMl(20), 16);
  assert.equal(titrationState({ naohMl: 10, hclMl: 0 }).phenolphthalein.name, 'pink');
  const end = titrationState({ naohMl: 10, hclMl: 8 });
  assert.equal(end.neutral, true);
  assert.ok(Math.abs(end.pH - 7) < 0.01);
  assert.equal(end.phenolphthalein.name, 'colourless');
  assert.equal(titrationState({ naohMl: 10, hclMl: 9 }).phenolphthalein.name, 'colourless');
  // Activity 2.6: adding NaOH back brings the pink colour back.
  assert.equal(titrationState({ naohMl: 10, hclMl: 9, extraNaohMl: 3 }).phenolphthalein.name, 'pink');
});

test('metals with acids and bases give hydrogen; acetic acid fizzes less (Exercise 10)', () => {
  assert.equal(metalReaction('h2so4', 'zn').gas, 'H2');
  assert.ok(metalReaction('hcl', 'mg').rate > metalReaction('ch3cooh', 'mg').rate);
  assert.equal(metalReaction('naoh', 'zn', false).reacts, false);
  assert.equal(metalReaction('naoh', 'zn', true).salt, 'sodium zincate');
  assert.equal(metalReaction('naoh', 'mg', true).reacts, false);
});

test('lime water turns milky then clears with excess CO2', () => {
  assert.equal(limewaterState(0).stage, 'clear');
  assert.equal(limewaterState(2).turbidity, 1);
  assert.equal(limewaterState(3).stage, 'clearing');
  assert.equal(limewaterState(4).stage, 'clear-again');
});

test('copper oxide dissolves 1 : 2 with HCl', () => {
  assert.equal(copperOxideState(0).fraction, 0);
  assert.equal(copperOxideState(4).dissolved, 2);
  assert.equal(copperOxideState(20).remaining, 0);
});

test('salt builder gives correct formulae and balanced equations for every acid + base', () => {
  assert.equal(buildSalt('h2so4', 'naoh').formula, 'Na2SO4');
  assert.equal(buildSalt('h2so4', 'nh4oh').formula, '(NH4)2SO4');
  assert.equal(buildSalt('hno3', 'caoh2').formula, 'Ca(NO3)2');
  assert.equal(buildSalt('hcl', 'aloh3').formula, 'AlCl3');
  assert.equal(buildSalt('h2so4', 'caoh2').formula, 'CaSO4');
  assert.equal(buildSalt('ch3cooh', 'naoh').display, 'CH₃COONa');
  for (const a of Object.keys(ACIDS)) for (const b of Object.keys(BASES)) assert.equal(isBalanced(buildSalt(a, b).equation), true, `${a}+${b}`);
  assert.deepEqual(ACTIVITY_SALTS.map((s) => buildSalt(s.acid, s.base).formula), ['K2SO4', 'Na2SO4', 'CaSO4', 'MgSO4', 'CuSO4', 'NaCl', 'NaNO3', 'Na2CO3', 'NH4Cl']);
  const families = saltFamilies();
  assert.deepEqual(Object.keys(families).sort(), ['chloride salts', 'sodium salts', 'sulphate salts']);
  assert.equal(families['sodium salts'].length, 4);
});

test('pH of salts: strong+strong neutral, strong acid+weak base acidic, weak acid+strong base basic', () => {
  const byId = Object.fromEntries(SALT_PH_SAMPLES.map((s) => [s.id, saltPH(s)]));
  assert.equal(byId.nacl.nature, 'neutral');
  assert.equal(byId.kno3.approxPH, 7);
  assert.equal(byId.nh4cl.nature, 'acidic');
  assert.equal(byId.cuso4.nature, 'acidic');
  assert.ok(byId.alcl3.approxPH < 7);
  assert.equal(byId.na2co3.nature, 'basic');
  assert.ok(byId.ch3coona.approxPH > 7 && byId.nahco3.approxPH > 7);
});

test('chlor-alkali, water of crystallisation, everyday pH thresholds', () => {
  assert.deepEqual(chlorAlkaliProducts(4), { naoh: 4, cl2: 2, h2: 2 });
  assert.equal(hydrateState('cuso4', 0).formula, 'CuSO4·5H2O');
  assert.equal(hydrateState('cuso4', 1).formula, 'CuSO4');
  assert.equal(hydrateState('gypsum', 1).formula, 'CaSO4·0.5H2O');
  assert.equal(hydrateState('gypsum', 1).waterReleased, 1.5);
  assert.equal(isToothDecaying(5.4), true);
  assert.equal(isToothDecaying(5.6), false);
  assert.equal(isAcidRain(5.5), true);
  assert.equal(isAcidRain(5.7), false);
  assert.equal(stomachAfterAntacid(4, 1), 2);
  assert.equal(stomachAfterAntacid(4, 3), 0);
});

import { PH_ITEMS, phBand, OXIDES, oxideNature, soilAdvice, heatBakingSodaProducts } from '../src/components/class10_science/chemistry/acidBaseModel.js';

test('pH scale items, oxides, soil and baking soda used by the lessons', () => {
  const band = (id) => phBand(PH_ITEMS.find((i) => i.id === id).pH);
  assert.equal(band('lemon'), 'acidic');
  assert.equal(band('gastric'), 'acidic');
  assert.equal(band('water'), 'neutral');
  assert.equal(band('magnesia'), 'basic');
  assert.equal(band('baking-soda'), 'basic');
  for (let i = 1; i < PH_ITEMS.length; i += 1) assert.ok(PH_ITEMS[i].pH >= PH_ITEMS[i - 1].pH);
  assert.equal(oxideNature(OXIDES.find((o) => o.id === 'cuo')), 'basic');
  assert.equal(oxideNature(OXIDES.find((o) => o.id === 'co2')), 'acidic');
  assert.match(soilAdvice(5), /lime/);
  assert.equal(soilAdvice(7), 'good for most crops');
  assert.deepEqual(heatBakingSodaProducts(2), { na2co3: 1, h2o: 1, co2: 1 });
  assert.ok(isBalanced(EQUATIONS.heatBakingSoda));
});
