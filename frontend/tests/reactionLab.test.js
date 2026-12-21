import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVITY_SIGNS, BALANCE_EQUATIONS, PRECIPITATES, REACTION_SIGNS, REDOX_REACTIONS, RUST_TUBES, TYPE_REACTIONS,
  atomTally, balanceStatus, classifyReaction, displaces, electrolysisVolumes, energyKind, equationText, exchangeIons,
  isBalanced, parseFormula, rancidity, reactionCounts, redoxRoles, rustFraction, saltFormula, solveBalance,
} from '../src/components/class10_science/chemistry/reactionModel.js';

test('formula parser counts atoms, including brackets', () => {
  assert.deepEqual(parseFormula('H2SO4'), { H: 2, S: 1, O: 4 });
  assert.deepEqual(parseFormula('Ca(OH)2'), { Ca: 1, O: 2, H: 2 });
  assert.deepEqual(parseFormula('Pb(NO3)2'), { Pb: 1, N: 2, O: 6 });
  assert.deepEqual(parseFormula('Fe3O4'), { Fe: 3, O: 4 });
  assert.deepEqual(parseFormula('Al2(SO4)3'), { Al: 2, S: 3, O: 12 });
});

test('skeletal Mg + O2 → MgO is unbalanced; NCERT coefficients balance it', () => {
  const mg = BALANCE_EQUATIONS.find((e) => e.id === 'mg');
  assert.equal(isBalanced(mg, [1, 1, 1]), false);
  assert.deepEqual(atomTally(mg, [1, 1, 1]).find((r) => r.element === 'O'), { element: 'O', lhs: 2, rhs: 1 });
  assert.equal(balanceStatus(mg, [2, 1, 2]), 'balanced');
  assert.equal(balanceStatus(mg, [4, 2, 4]), 'not-simplest');
});

test('Zn + H2SO4 → ZnSO4 + H2 is already balanced (Eq. 1.3)', () => {
  const zn = BALANCE_EQUATIONS.find((e) => e.id === 'zn');
  assert.equal(isBalanced(zn, [1, 1, 1, 1]), true);
  assert.deepEqual(atomTally(zn, [1, 1, 1, 1]).map((r) => r.element), ['Zn', 'H', 'S', 'O']);
});

test('NCERT 3Fe + 4H2O → Fe3O4 + 4H2 is balanced with 8 H atoms on each side', () => {
  const fe = BALANCE_EQUATIONS.find((e) => e.id === 'fe');
  assert.equal(isBalanced(fe, [1, 4, 1, 1]), false); // after Step III only oxygen is balanced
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

test('the opening activities show valid signs of a chemical reaction', () => {
  for (const signs of Object.values(ACTIVITY_SIGNS)) for (const s of signs) assert.ok(REACTION_SIGNS[s], s);
  assert.ok(ACTIVITY_SIGNS['act-1.3'].includes('gas'));
});

test('every reaction-type and redox equation is balanced', () => {
  for (const reaction of [...TYPE_REACTIONS, ...REDOX_REACTIONS]) {
    assert.equal(reactionCounts(reaction).balanced, true, reaction.id);
  }
  assert.equal(equationText(TYPE_REACTIONS.find((r) => r.id === 'feso4')), '2FeSO₄ → Fe₂O₃ + SO₂ + SO₃');
});

test('reaction types follow from the reactants and products', () => {
  for (const reaction of TYPE_REACTIONS) assert.equal(classifyReaction(reaction), reaction.type, reaction.id);
  const exothermic = TYPE_REACTIONS.filter((r) => energyKind(r) === 'exothermic').map((r) => r.id);
  assert.deepEqual(exothermic, ['cao', 'mg', 'coal', 'h2o']);
  for (const r of TYPE_REACTIONS.filter((x) => x.type === 'Decomposition')) {
    assert.ok(['heat', 'light', 'electricity'].includes(r.energy));
    assert.equal(energyKind(r), 'endothermic');
  }
});

test('electrolysis of water gives twice the volume of hydrogen as oxygen', () => {
  const water = TYPE_REACTIONS.find((r) => r.id === 'water');
  const h2 = water.products.find(([k]) => k === 'H2')[1];
  const o2 = water.products.find(([k]) => k === 'O2')[1];
  assert.equal(h2 / o2, 2);
  for (const m of [1, 5, 12]) { const v = electrolysisVolumes(m); assert.equal(v.h2, 2 * v.o2); }
  assert.deepEqual(electrolysisVolumes(0), { h2: 0, o2: 0 });
});

test('a more reactive metal displaces a less reactive one (Eq. 1.24-1.26)', () => {
  assert.equal(displaces('Fe', 'Cu'), true);
  assert.equal(displaces('Zn', 'Cu'), true);
  assert.equal(displaces('Pb', 'Cu'), true);
  assert.equal(displaces('Cu', 'Fe'), false);
  assert.equal(displaces('Cu', 'Zn'), false);
  assert.equal(displaces('Ag', 'Cu'), false);
});

test('double displacement swaps ions and gives the NCERT precipitates', () => {
  const [p1, p2] = exchangeIons([['Na', 'SO4'], ['Ba', 'Cl']]);
  assert.equal(saltFormula(...p1), 'NaCl');
  assert.equal(saltFormula(...p2), 'BaSO4');
  const [q1, q2] = exchangeIons([['Pb', 'NO3'], ['K', 'I']]);
  assert.equal(saltFormula(...q1), 'PbI2');
  assert.equal(saltFormula(...q2), 'KNO3');
  assert.equal(saltFormula('Na', 'SO4'), 'Na2SO4');
  assert.equal(saltFormula('Pb', 'NO3'), 'Pb(NO3)2');
  assert.equal(PRECIPITATES.BaSO4, 'white');
  assert.equal(PRECIPITATES.PbI2, 'yellow');
});

test('redox: gain of oxygen is oxidation, loss of oxygen is reduction', () => {
  const roles = Object.fromEntries(REDOX_REACTIONS.map((r) => [r.id, redoxRoles(r)]));
  assert.deepEqual(roles.cuo, { oxidised: ['H2'], reduced: ['CuO'] });
  assert.deepEqual(roles.cu, { oxidised: ['Cu'], reduced: [] });
  assert.deepEqual(roles.zno, { oxidised: ['C'], reduced: ['ZnO'] });
  assert.deepEqual(roles.mg, { oxidised: ['Mg'], reduced: [] });
  assert.deepEqual(roles.pbo, { oxidised: ['C'], reduced: ['PbO'] });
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
