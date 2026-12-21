import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACID_METALS, BURN_SAMPLES, IONIC_COMPOUNDS, IONIC_PAIRS, PROTECTION_METHODS, RUST_TUBES, SAMPLES, TRAY_METALS, TRAY_SALTS, WATER_METALS,
  canDisplace, displacementEquation, displacesHydrogen, electronsToTransfer, extractionBand, extractionRoute, ionConfiguration, ionicConducts,
  ionicFormula, isBalanced, litmusResult, makeOreBed, orePurity, parseFormula, pretty, protectedRust, reactivityRank, refiningState,
  runPropertyTest, rustAmount, shells, washOre, waterReaction, EXTRACTION_METALS,
} from '../src/components/class10_science/chemistry/metalsModel.js';

test('formula parser counts grouped atoms', () => {
  assert.deepEqual(parseFormula('Al2(SO4)3'), { Al: 2, S: 3, O: 12 });
  assert.deepEqual(parseFormula('Ca(OH)2'), { Ca: 1, O: 2, H: 2 });
  assert.equal(isBalanced('2Mg + O2 → 2MgO'), true);
  assert.equal(isBalanced('Mg + O2 → MgO'), false);
  assert.equal(pretty('2Al + 3CuSO4 → Al2(SO4)3 + 3Cu'), '2Al + 3CuSO₄ → Al₂(SO₄)₃ + 3Cu');
});

test('every molecular equation in the model is balanced', () => {
  const equations = [];
  for (const s of Object.values(BURN_SAMPLES)) equations.push(s.equation, s.waterEquation, s.acidEquation, s.baseEquation);
  for (const m of Object.values(WATER_METALS)) equations.push(m.equation);
  for (const m of Object.values(ACID_METALS)) equations.push(m.equation);
  for (const symbol of EXTRACTION_METALS) {
    for (const option of ['sulphide', 'carbonate', 'carbon', 'aluminium']) {
      for (const step of extractionRoute(symbol, option).steps) equations.push(...step.equations.filter((e) => !e.includes('e–')));
    }
  }
  const checked = equations.filter(Boolean);
  assert.ok(checked.length > 25);
  for (const equation of checked) assert.equal(isBalanced(equation), true, equation);
});

test('NCERT reactivity order and hydrogen displacement', () => {
  assert.ok(reactivityRank('K') < reactivityRank('Na'));
  assert.ok(reactivityRank('Mg') < reactivityRank('Al') && reactivityRank('Al') < reactivityRank('Zn') && reactivityRank('Zn') < reactivityRank('Fe'));
  assert.equal(displacesHydrogen('Zn'), true);
  assert.equal(displacesHydrogen('Cu'), false);
  assert.equal(displacesHydrogen('Ag'), false);
});

test('displacement happens only when the metal is more reactive', () => {
  assert.equal(canDisplace('Fe', 'Cu'), true); // Activity 3.12: iron nail in copper sulphate
  assert.equal(canDisplace('Cu', 'Fe'), false); // copper wire in iron sulphate
  assert.equal(canDisplace('Zn', 'Fe'), true); // Question 5
  assert.equal(canDisplace('Cu', 'Ag'), true); // Exercise 1(d)
  assert.equal(canDisplace('Ag', 'Fe'), false); // Exercise 1(c)
  assert.equal(displacementEquation('Fe', 'Cu', 'SO4').equation, 'Fe + CuSO4 → FeSO4 + Cu');
  assert.equal(displacementEquation('Cu', 'Ag', 'NO3').equation, 'Cu + 2AgNO3 → Cu(NO3)2 + 2Ag');
  assert.equal(displacementEquation('Al', 'Cu', 'SO4').equation, '2Al + 3CuSO4 → Al2(SO4)3 + 3Cu');
  assert.equal(displacementEquation('Cu', 'Fe', 'SO4'), null);
  let reactions = 0;
  for (const metal of TRAY_METALS) {
    for (const salt of TRAY_SALTS) {
      const result = displacementEquation(metal, salt.metal, salt.anion);
      if (result) { reactions += 1; assert.equal(isBalanced(result.equation), true, result.equation); }
    }
  }
  assert.equal(reactions, 10); // 5 metals in a strict order: 4+3+2+1
});

test('water reactions follow cold, hot and steam thresholds', () => {
  assert.equal(waterReaction('Na', 'cold').fire, true);
  assert.equal(waterReaction('Ca', 'cold').floats, true);
  assert.equal(waterReaction('Ca', 'cold').fire, false);
  assert.equal(waterReaction('Mg', 'cold').reacts, false);
  assert.equal(waterReaction('Mg', 'hot').reacts, true);
  assert.equal(waterReaction('Fe', 'hot').reacts, false);
  assert.equal(waterReaction('Fe', 'steam').reacts, true);
  for (const metal of ['Pb', 'Cu', 'Ag', 'Au']) assert.equal(waterReaction(metal, 'steam').reacts, false);
});

test('acid vigour order is Mg > Al > Zn > Fe and copper does not react', () => {
  const order = Object.entries(ACID_METALS).sort((a, b) => b[1].vigour - a[1].vigour).map(([m]) => m);
  assert.deepEqual(order, ['Mg', 'Al', 'Zn', 'Fe', 'Cu']);
  assert.equal(ACID_METALS.Cu.equation, null);
});

test('oxides: metal oxides basic, sulphur dioxide acidic', () => {
  assert.equal(litmusResult('Mg').red, 'blue');
  assert.equal(litmusResult('S').blue, 'red');
  assert.equal(BURN_SAMPLES.Al.oxide, 'amphoteric');
  assert.equal(BURN_SAMPLES.Zn.oxide, 'amphoteric');
  assert.equal(BURN_SAMPLES.Au.product, null);
});

test('physical property exceptions from NCERT', () => {
  assert.equal(runPropertyTest('mercury', 'hammer').value, null);
  assert.equal(runPropertyTest('sodium', 'knife').value, true);
  assert.equal(runPropertyTest('iodine', 'lustre').value, true);
  assert.equal(runPropertyTest('graphite', 'circuit').value, true);
  assert.equal(runPropertyTest('sulphur', 'hammer').value, false);
  assert.equal(SAMPLES.filter((s) => s.type === 'metal').every((s) => s.conducts), true);
});

test('electron configurations and ionic formulae', () => {
  assert.deepEqual(shells(11), [2, 8, 1]);
  assert.deepEqual(shells(17), [2, 8, 7]);
  assert.deepEqual(shells(20), [2, 8, 8, 2]);
  assert.equal(ionConfiguration('Na', -1), '2,8');
  assert.equal(ionConfiguration('Cl', 1), '2,8,8');
  assert.equal(ionConfiguration('Mg', -2), '2,8');
  assert.equal(electronsToTransfer('O'), 2);
  for (const pair of IONIC_PAIRS) {
    const f = ionicFormula(pair.metal, pair.nonmetal);
    assert.equal(f.formula, pair.id);
    assert.equal(f.metalCount * electronsToTransfer(pair.metal), f.nonmetalCount * electronsToTransfer(pair.nonmetal));
  }
});

test('ionic compounds conduct only when ions can move', () => {
  assert.equal(ionicConducts('NaCl', 300, 'none'), false);
  assert.equal(ionicConducts('NaCl', IONIC_COMPOUNDS.NaCl.mp, 'none'), true);
  assert.equal(ionicConducts('NaCl', 300, 'water'), true);
  assert.equal(ionicConducts('NaCl', 300, 'kerosene'), false);
  assert.equal(ionicConducts('NaCl', 300, 'water', false), false);
  assert.ok(IONIC_COMPOUNDS.CaO.mp > IONIC_COMPOUNDS.NaCl.mp);
});

test('extraction route depends on reactivity', () => {
  assert.equal(extractionBand('Na'), 'high');
  assert.equal(extractionBand('Al'), 'high');
  assert.equal(extractionBand('Zn'), 'middle');
  assert.equal(extractionBand('Hg'), 'low');
  assert.equal(extractionBand('Au'), 'native');
  assert.ok(extractionRoute('Na').steps.some((s) => s.node === 'electrolysis'));
  assert.ok(!extractionRoute('Na').steps.some((s) => s.node === 'reduce'));
  assert.ok(extractionRoute('Zn', 'carbonate').steps.some((s) => s.title.startsWith('Calcination')));
  assert.ok(extractionRoute('Zn', 'sulphide').steps.some((s) => s.title.startsWith('Roasting')));
  assert.ok(extractionRoute('Hg').steps.some((s) => s.node === 'heat'));
});

test('washing removes light gangue first; too strong a flow loses ore', () => {
  const bed = makeOreBed();
  const start = orePurity(bed);
  const gentle = orePurity(washOre(bed, 0.75));
  const strong = orePurity(washOre(bed, 0.95));
  assert.ok(gentle.purity > start.purity);
  assert.equal(gentle.oreKept, 1);
  assert.ok(strong.oreKept < 1);
});

test('electrolytic refining conserves metal and makes anode mud', () => {
  const before = refiningState(0);
  const after = refiningState(1);
  assert.ok(after.anode < before.anode);
  assert.ok(after.cathode > before.cathode);
  const lost = before.anode - after.anode;
  const gained = after.cathode - before.cathode;
  assert.ok(Math.abs(lost - (gained + after.anodeMud + after.solubleImpurity)) < 1e-9);
  assert.ok(after.anodeMud > 0);
});

test('rusting needs both air and water; coatings block it', () => {
  assert.ok(rustAmount(RUST_TUBES.A, 5) > 0);
  assert.equal(rustAmount(RUST_TUBES.B, 5), 0);
  assert.equal(rustAmount(RUST_TUBES.C, 5), 0);
  assert.ok(protectedRust('none', false, 5).surface > 0);
  assert.equal(protectedRust('paint', false, 5).surface, 0);
  assert.ok(protectedRust('paint', true, 5).scratch > 0);
  const galvanised = protectedRust('galvanise', true, 5);
  assert.equal(galvanised.scratch, 0);
  assert.ok(galvanised.zincCorrodes > 0);
  assert.equal(protectedRust('alloy', true, 7).scratch, 0);
  assert.equal(Object.keys(PROTECTION_METHODS).length, 7);
});

test('displacement game outcomes follow the reactivity series (Activity 3.12)', () => {
  const salts = { Cu: 'SO4', Fe: 'SO4', Zn: 'SO4', Ag: 'NO3' };
  const expected = {
    Zn: { Cu: true, Fe: true, Zn: false, Ag: true },
    Fe: { Cu: true, Fe: false, Zn: false, Ag: true },
    Cu: { Cu: false, Fe: false, Zn: false, Ag: true },
  };
  for (const [metal, row] of Object.entries(expected)) {
    for (const [salt, reacts] of Object.entries(row)) {
      assert.equal(canDisplace(metal, salt), reacts, `${metal} in ${salt} salt`);
      const eq = displacementEquation(metal, salt, salts[salt]);
      assert.equal(Boolean(eq), reacts);
      if (eq) assert.equal(isBalanced(eq.equation), true, eq.equation);
    }
  }
  assert.equal(displacementEquation('Cu', 'Ag', 'NO3').equation, 'Cu + 2AgNO3 → Cu(NO3)2 + 2Ag');
  assert.equal(displacementEquation('Fe', 'Cu', 'SO4').equation, 'Fe + CuSO4 → FeSO4 + Cu');
});

test('acid lesson: bubbles order Mg > Al > Zn > Fe and copper gives none', () => {
  const order = ['Mg', 'Al', 'Zn', 'Fe', 'Cu'].sort((a, b) => ACID_METALS[b].vigour - ACID_METALS[a].vigour);
  assert.deepEqual(order, ['Mg', 'Al', 'Zn', 'Fe', 'Cu']);
  assert.equal(ACID_METALS.Cu.vigour, 0);
  for (const m of ['Mg', 'Al', 'Zn', 'Fe']) assert.equal(displacesHydrogen(m), true);
  assert.equal(displacesHydrogen('Cu'), false);
});

test('water lesson: which metals react in cold water, hot water and steam', () => {
  const reacting = (cond) => ['Na', 'Mg', 'Al', 'Fe', 'Cu'].filter((m) => waterReaction(m, cond).reacts);
  assert.deepEqual(reacting('cold'), ['Na']);
  assert.deepEqual(reacting('hot'), ['Na', 'Mg']);
  assert.deepEqual(reacting('steam'), ['Na', 'Mg', 'Al', 'Fe']);
});

test('extraction lesson: ore order and method bands', () => {
  assert.deepEqual(['Al', 'Fe', 'Cu', 'Hg', 'Au'].map(extractionBand), ['high', 'middle', 'low', 'low', 'native']);
  const ranks = ['Al', 'Fe', 'Cu', 'Hg', 'Au'].map(reactivityRank);
  assert.deepEqual([...ranks].sort((a, b) => a - b), ranks);
});
