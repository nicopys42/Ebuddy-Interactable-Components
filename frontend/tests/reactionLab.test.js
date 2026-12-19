import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BALANCE_EQUATIONS, REDOX_REACTIONS, RUST_TUBES, SPECIES, TYPE_REACTIONS,
  atomTally, balanceStatus, buildParticleMap, classifyReaction, isBalanced, movingOxygen,
  parseFormula, rancidity, reactionCounts, redoxRoles, rustFraction, solveBalance,
} from '../src/components/class10_science/chemistry/reactionModel.js';

test('formula parser counts atoms, including brackets', () => {
  assert.deepEqual(parseFormula('H2SO4'), { H: 2, S: 1, O: 4 });
  assert.deepEqual(parseFormula('Ca(OH)2'), { Ca: 1, O: 2, H: 2 });
  assert.deepEqual(parseFormula('Pb(NO3)2'), { Pb: 1, N: 2, O: 6 });
  assert.deepEqual(parseFormula('Fe3O4'), { Fe: 3, O: 4 });
  assert.deepEqual(parseFormula('Al2(SO4)3'), { Al: 2, S: 3, O: 12 });
});

test('every molecule picture has exactly the atoms of its formula', () => {
  for (const [key, species] of Object.entries(SPECIES)) {
    const drawn = {};
    for (const [unit] of species.layout) {
      for (const [el, n] of Object.entries(parseFormula(unit))) drawn[el] = (drawn[el] || 0) + n;
    }
    assert.deepEqual(drawn, parseFormula(species.formula), key);
  }
});

test('skeletal Mg + O2 → MgO is unbalanced; NCERT coefficients balance it', () => {
  const mg = BALANCE_EQUATIONS.find((e) => e.id === 'mg');
  assert.equal(isBalanced(mg, [1, 1, 1]), false);
  assert.deepEqual(atomTally(mg, [1, 1, 1]).find((r) => r.element === 'O'), { element: 'O', lhs: 2, rhs: 1 });
  assert.equal(balanceStatus(mg, [2, 1, 2]), 'balanced');
  assert.equal(balanceStatus(mg, [4, 2, 4]), 'not-simplest');
});

test('NCERT 3Fe + 4H2O → Fe3O4 + 4H2 is balanced with 8 H atoms on each side', () => {
  const fe = BALANCE_EQUATIONS.find((e) => e.id === 'fe');
  assert.equal(isBalanced(fe, [3, 4, 1, 4]), true);
  assert.deepEqual(atomTally(fe, [3, 4, 1, 4]).find((r) => r.element === 'H'), { element: 'H', lhs: 8, rhs: 8 });
});

test('hit-and-trial solver finds the smallest whole-number coefficients for every equation', () => {
  for (const equation of BALANCE_EQUATIONS) {
    assert.equal(isBalanced(equation, equation.answer), true, equation.id);
    assert.deepEqual(solveBalance(equation), equation.answer, equation.id);
    assert.equal(equation.states.length, equation.reactants.length + equation.products.length, equation.id);
  }
});

test('every reaction-type and redox equation is balanced', () => {
  for (const reaction of [...TYPE_REACTIONS, ...REDOX_REACTIONS]) {
    assert.equal(reactionCounts(reaction).balanced, true, reaction.id);
  }
});

test('reaction types follow from the reactants and products', () => {
  for (const reaction of TYPE_REACTIONS) assert.equal(classifyReaction(reaction), reaction.type, reaction.id);
  const exothermic = TYPE_REACTIONS.filter((r) => r.energy === 'released').map((r) => r.id);
  assert.deepEqual(exothermic, ['cao', 'mg']);
  for (const r of TYPE_REACTIONS.filter((x) => x.type === 'Decomposition')) assert.ok(['heat', 'light', 'electricity'].includes(r.energy));
});

test('particle animation conserves every atom', () => {
  const boxes = { left: { x: 30, y: 60, w: 240, h: 240 }, right: { x: 330, y: 60, w: 240, h: 240 } };
  for (const reaction of [...TYPE_REACTIONS, ...REDOX_REACTIONS]) {
    const map = buildParticleMap(reaction, boxes);
    const count = (side) => side.flatMap((m) => SPECIES[m.key].layout.map(([u]) => u)).sort().join();
    assert.equal(count(map.startMolecules), count(map.endMolecules), reaction.id);
    assert.equal(map.atoms.length, map.startMolecules.flatMap((m) => SPECIES[m.key].layout).length);
  }
});

test('electrolysis of water gives twice as many hydrogen molecules as oxygen molecules', () => {
  const water = TYPE_REACTIONS.find((r) => r.id === 'water');
  const h2 = water.products.find(([k]) => k === 'H2')[1];
  const o2 = water.products.find(([k]) => k === 'O2')[1];
  assert.equal(h2 / o2, 2);
});

test('redox: gain of oxygen is oxidation, loss of oxygen is reduction', () => {
  const roles = Object.fromEntries(REDOX_REACTIONS.map((r) => [r.id, redoxRoles(r)]));
  assert.deepEqual(roles.cuo, { oxidised: ['H2'], reduced: ['CuO'] });
  assert.deepEqual(roles.cu, { oxidised: ['Cu'], reduced: [] });
  assert.deepEqual(roles.zno, { oxidised: ['C'], reduced: ['ZnO'] });
  assert.deepEqual(roles.pbo, { oxidised: ['C'], reduced: ['PbO'] });
  const cuo = buildParticleMap(REDOX_REACTIONS[0], { left: { x: 0, y: 0, w: 200, h: 200 }, right: { x: 300, y: 0, w: 200, h: 200 } });
  assert.equal(movingOxygen(cuo).length, 1);
});

test('iron rusts only when both air and water are present (Activity 3.14)', () => {
  const after = RUST_TUBES.map((tube) => rustFraction(tube, 7) > 0);
  assert.deepEqual(after, [true, false, false]);
  assert.equal(rustFraction({ air: true, water: true }, 0), 0);
  assert.equal(rustFraction({ air: true, water: true, painted: true }, 7), 0);
  assert.ok(rustFraction({ air: true, water: true }, 6) > rustFraction({ air: true, water: true }, 2));
});

test('chips in air go rancid faster than chips flushed with nitrogen', () => {
  assert.ok(rancidity({ gas: 'air' }, 20) > 0.8);
  assert.ok(rancidity({ gas: 'nitrogen' }, 20) < 0.15);
  assert.ok(rancidity({ gas: 'air', antioxidant: true }, 20) < rancidity({ gas: 'air' }, 20));
  assert.equal(rancidity({ gas: 'air' }, 0), 0);
});
