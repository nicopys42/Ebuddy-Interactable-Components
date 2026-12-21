import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOND_MOLECULES, shellStatus, isMoleculeComplete, canAddPair,
  carbonSkeleton, buildHydrocarbon, buildFunctionalCompound, describeHydrocarbon, cycleBondOrder, valencySatisfied, elementCounts, hillFormula,
  nameCompound, condensedFormula, FUNCTIONAL_GROUPS, seriesMember, parseFormula,
  combustionEquation, isBalanced, FUELS, flameFor,
  oxidationAfterDrops, OXIDATION_EQUATION, HYDROGENATION_EQUATION, hydrogenateOnce, chlorinationStep, addChlorine,
  SODIUM_EQUATION, DEHYDRATION_EQUATION, ESTER_EQUATION, SAPONIFICATION_EQUATION, NEUTRALISATION_EQUATION, CARBONATE_EQUATIONS,
  hydrogenFromSodium, dehydrationProduct, acidPH, esterFraction, ESTER_SMELL_THRESHOLD, co2FromAcid, foamTest, micelleLayout,
} from '../src/components/class10_science/chemistry/carbonModel.js';

const TARGET_ORDERS = { H2: [1], Cl2: [1], O2: [2], N2: [3], H2O: [1, 1], NH3: [1, 1, 1], CH4: [1, 1, 1, 1], CO2: [2, 2] };

test('every molecule in the bond builder reaches noble-gas shells with its NCERT bonds', () => {
  for (const [key, orders] of Object.entries(TARGET_ORDERS)) {
    const molecule = BOND_MOLECULES[key];
    assert.equal(isMoleculeComplete(molecule, orders), true, key);
    assert.equal(isMoleculeComplete(molecule, orders.map(() => 0)), false, `${key} needs shared pairs`);
  }
  const h = shellStatus(BOND_MOLECULES.H2, [1]);
  assert.deepEqual(h.map((s) => s.count), [2, 2]);
  const n2 = shellStatus(BOND_MOLECULES.N2, [3]);
  assert.deepEqual(n2.map((s) => s.count), [8, 8]);
});

test('an atom cannot share more electrons than its valency', () => {
  assert.equal(canAddPair(BOND_MOLECULES.H2, [1], 0), false, 'H forms only one bond');
  assert.equal(canAddPair(BOND_MOLECULES.O2, [2], 0), false, 'O forms two bonds');
  assert.equal(canAddPair(BOND_MOLECULES.N2, [2], 0), true);
  assert.equal(canAddPair(BOND_MOLECULES.N2, [3], 0), false);
  assert.equal(canAddPair(BOND_MOLECULES.CO2, [2, 1], 1), true);
});

test('hydrocarbon skeletons follow valency 4 and NCERT names', () => {
  const cases = [
    ['straight', 1, [], 'CH4', 'methane', true],
    ['straight', 2, [1], 'C2H6', 'ethane', true],
    ['straight', 3, [1, 1], 'C3H8', 'propane', true],
    ['straight', 6, [1, 1, 1, 1, 1], 'C6H14', 'hexane', true],
    ['straight', 10, Array(9).fill(1), 'C10H22', 'decane', true],
    ['straight', 2, [2], 'C2H4', 'ethene', false],
    ['straight', 2, [3], 'C2H2', 'ethyne', false],
    ['straight', 3, [3, 1], 'C3H4', 'propyne', false],
    ['ring', 6, Array(6).fill(1), 'C6H12', 'cyclohexane', true],
    ['ring', 5, Array(5).fill(1), 'C5H10', 'cyclopentane', true],
    ['ring', 6, [2, 1, 2, 1, 2, 1], 'C6H6', 'benzene', false],
  ];
  for (const [kind, n, orders, formula, name, saturated] of cases) {
    const info = describeHydrocarbon(kind, n, orders);
    assert.equal(info.formula, formula, name);
    assert.equal(info.name, name);
    assert.equal(info.saturated, saturated);
    const molecule = buildHydrocarbon(kind, n, orders);
    assert.equal(valencySatisfied(molecule), true, `${name} valency`);
    assert.equal(hillFormula(elementCounts(molecule)), formula, `${name} drawn atoms`);
  }
});

test('ethane has 7 covalent bonds (NCERT exercise 1)', () => {
  assert.equal(describeHydrocarbon('straight', 2, [1]).sharedPairs, 7);
});

test('butane and its branched isomer share the formula C4H10', () => {
  const straight = buildHydrocarbon('straight', 4, [1, 1, 1]);
  const branched = buildHydrocarbon('branched', 4, [1, 1, 1]);
  assert.equal(hillFormula(elementCounts(straight)), 'C4H10');
  assert.equal(hillFormula(elementCounts(branched)), 'C4H10');
  assert.equal(valencySatisfied(branched), true);
  assert.equal(carbonSkeleton('branched', 4).bonds.length, 3);
});

test('cycling bond order rejects a fifth bond on carbon', () => {
  const skeleton = carbonSkeleton('straight', 3);
  const first = cycleBondOrder(skeleton, [2, 1], 1); // C=C=C is allowed (2 + 2 = 4 on the middle carbon)
  assert.equal(first.ok, true);
  const second = cycleBondOrder(skeleton, [3, 1], 1); // C≡C=C would give the middle carbon 5 bonds
  assert.equal(second.ok, false);
  assert.deepEqual(second.orders, [3, 1]);
});

test('functional groups give NCERT Table 4.4 names and valid structures', () => {
  const expected = { Cl: 'chloropropane', Br: 'bromopropane', OH: 'propanol', CHO: 'propanal', CO: 'propanone', COOH: 'propanoic acid', ene: 'propene', yne: 'propyne', none: 'propane' };
  for (const [group, name] of Object.entries(expected)) {
    assert.equal(nameCompound(3, group).name, name);
    const molecule = buildFunctionalCompound(3, group);
    assert.equal(valencySatisfied(molecule), true, `${name} valency`);
    assert.deepEqual(elementCounts(molecule), parseFormula(condensedFormula(3, group)), `${name} condensed formula matches drawing`);
  }
  assert.equal(nameCompound(2, 'COOH').name, 'ethanoic acid');
  assert.equal(nameCompound(4, 'CO').name, 'butanone');
  assert.equal(nameCompound(6, 'CHO').name, 'hexanal');
  assert.equal(condensedFormula(2, 'OH'), 'CH3CH2OH');
  assert.equal(condensedFormula(2, 'COOH'), 'CH3COOH');
  assert.equal(condensedFormula(3, 'CO'), 'CH3COCH3');
  for (const group of Object.keys(FUNCTIONAL_GROUPS)) {
    for (let n = FUNCTIONAL_GROUPS[group].minN; n <= 10; n += 1) {
      assert.equal(valencySatisfied(buildFunctionalCompound(n, group)), true, `${group} n=${n}`);
      assert.deepEqual(elementCounts(buildFunctionalCompound(n, group)), parseFormula(condensedFormula(n, group)), `${group} n=${n}`);
    }
  }
});

test('homologous series members differ by CH2 and 14 u', () => {
  for (const series of ['alkane', 'alkene', 'alkyne', 'alcohol']) {
    const start = series === 'alkene' || series === 'alkyne' ? 2 : 1;
    for (let n = start; n < 10; n += 1) {
      const a = seriesMember(series, n);
      const b = seriesMember(series, n + 1);
      assert.equal(b.mass - a.mass, 14);
      assert.equal(b.counts.C - a.counts.C, 1);
      assert.equal(b.counts.H - a.counts.H, 2);
      assert.ok(b.boilingPoint > a.boilingPoint, `${series} boiling point rises`);
    }
  }
  assert.equal(seriesMember('alkene', 2).formula, 'C2H4');
  assert.equal(seriesMember('alkene', 5).formula, 'C5H10');
  assert.equal(seriesMember('alcohol', 3).formula, 'C3H7OH');
  assert.equal(seriesMember('alkane', 1).boilingPoint, 111);
  assert.equal(seriesMember('alcohol', 2).boilingPoint, 351);
});

test('combustion equations balance', () => {
  for (const fuel of Object.values(FUELS)) assert.equal(isBalanced(combustionEquation(fuel.formula)), true, fuel.label);
  assert.deepEqual(combustionEquation('CH4'), { reactants: [[1, 'CH4'], [2, 'O2']], products: [[1, 'CO2'], [2, 'H2O']] });
  assert.deepEqual(combustionEquation('CH3CH2OH'), { reactants: [[1, 'CH3CH2OH'], [3, 'O2']], products: [[2, 'CO2'], [3, 'H2O']] });
  assert.deepEqual(combustionEquation('C2H2'), { reactants: [[2, 'C2H2'], [5, 'O2']], products: [[4, 'CO2'], [2, 'H2O']] });
  assert.deepEqual(combustionEquation('C'), { reactants: [[1, 'C'], [1, 'O2']], products: [[1, 'CO2']] });
});

test('flames: saturated burn blue with air, unsaturated or limited air give soot', () => {
  assert.equal(flameFor({ saturated: true, airHole: 80 }).type, 'blue');
  assert.equal(flameFor({ saturated: true, airHole: 10 }).type, 'sooty');
  assert.equal(flameFor({ saturated: false, airHole: 100 }).type, 'sooty');
  assert.equal(flameFor({ saturated: false, airHole: 100, supply: 'oxygen' }).type, 'blue');
});

test('reaction equations in the lab are balanced', () => {
  const equations = [OXIDATION_EQUATION, HYDROGENATION_EQUATION, SODIUM_EQUATION, DEHYDRATION_EQUATION, ESTER_EQUATION, SAPONIFICATION_EQUATION, NEUTRALISATION_EQUATION, ...Object.values(CARBONATE_EQUATIONS)];
  for (const eq of equations) assert.equal(isBalanced(eq), true, JSON.stringify(eq));
  for (let s = 1; s <= 4; s += 1) assert.equal(isBalanced(chlorinationStep(s).equation), true, `chlorination ${s}`);
});

test('KMnO4 colour persists only after all ethanol is oxidised', () => {
  assert.equal(oxidationAfterDrops(3, 6).colourPersists, false);
  assert.equal(oxidationAfterDrops(6, 6).colourPersists, false);
  assert.equal(oxidationAfterDrops(7, 6).colourPersists, true);
  assert.equal(oxidationAfterDrops(7, 6).acidFormed, 6);
});

test('hydrogenation removes one multiple bond per H2', () => {
  assert.deepEqual(hydrogenateOnce([2]), [1]);
  assert.deepEqual(hydrogenateOnce([1, 3]), [1, 2]);
  assert.equal(hydrogenateOnce([1, 1]), null);
  const oil = [1, 1, 2, 1, 1, 2, 1, 1, 1];
  assert.equal(describeHydrocarbon('straight', 10, oil).formula, 'C10H18');
  assert.equal(describeHydrocarbon('straight', 10, hydrogenateOnce(hydrogenateOnce(oil))).formula, 'C10H22');
});

test('substitution needs sunlight and replaces H one at a time', () => {
  assert.equal(addChlorine(0, false), 0);
  assert.equal(addChlorine(0, true), 1);
  assert.equal(addChlorine(4, true), 4);
  assert.equal(chlorinationStep(1).formula, 'CH3Cl');
  assert.equal(chlorinationStep(3).formula, 'CHCl3');
});

test('ethanol reactions', () => {
  const h = hydrogenFromSodium(23);
  assert.equal(h.mmolH2, 0.5);
  assert.equal(h.volumeMl, 12);
  assert.equal(dehydrationProduct(443), 'ethene');
  assert.equal(dehydrationProduct(400), null);
});

test('ethanoic acid is a weaker acid than HCl at the same concentration', () => {
  assert.ok(Math.abs(acidPH('HCl', 0.1) - 1) < 1e-9);
  const acetic = acidPH('CH3COOH', 0.1);
  assert.ok(acetic > 2.8 && acetic < 3, `acetic pH ${acetic}`);
  assert.ok(esterFraction(5) >= ESTER_SMELL_THRESHOLD);
  assert.ok(esterFraction(2) < ESTER_SMELL_THRESHOLD);
  assert.equal(co2FromAcid('Na2CO3', 2), 1);
  assert.equal(co2FromAcid('NaHCO3', 2), 2);
});

test('soap forms scum only in hard water; micelle orientation depends on solvent', () => {
  assert.deepEqual(foamTest({ water: 'hard', cleanser: 'soap' }), { scum: true, foam: 'little' });
  assert.deepEqual(foamTest({ water: 'hard', cleanser: 'detergent' }), { scum: false, foam: 'lots' });
  assert.deepEqual(foamTest({ water: 'soft', cleanser: 'soap' }), { scum: false, foam: 'lots' });
  for (const m of micelleLayout(12, 'water')) assert.ok(m.tailRadius < m.headRadius, 'tails point into the oil');
  for (const m of micelleLayout(12, 'hydrocarbon')) assert.ok(m.headRadius < m.tailRadius, 'heads point inwards');
});

test('lesson numbers: alkane steps add 14 u, ester smell appears after about 4.3 minutes, weak acid pH', () => {
  for (let n = 2; n <= 5; n += 1) assert.equal(seriesMember('alkane', n).mass - seriesMember('alkane', n - 1).mass, 14);
  assert.equal(seriesMember('alkane', 5).formula, 'C5H12');
  const smellAt = -2.5 * Math.log(1 - ESTER_SMELL_THRESHOLD / 0.67);
  assert.ok(esterFraction(smellAt + 0.01) >= ESTER_SMELL_THRESHOLD && esterFraction(smellAt - 0.01) < ESTER_SMELL_THRESHOLD);
  assert.ok(acidPH('acetic', 0.1) > acidPH('HCl', 0.1));
  assert.equal(Math.round(acidPH('HCl', 0.1)), 1);
});
