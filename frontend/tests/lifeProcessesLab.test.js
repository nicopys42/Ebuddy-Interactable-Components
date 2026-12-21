import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHOTOSYNTHESIS_EQUATION, isBalanced, countAtoms, diffusionSupply, photosynthesisRate, stomatalOpening, iodineResult,
  amoebaStage, AMOEBA_STAGES, DIGESTIVE_STAGES, nutrientsAfter, RESPIRATION_PATHWAYS, GLUCOSE_CARBONS, PYRUVATE_CARBONS,
  carbonsOut, choosePathway, RELATIVE_ENERGY, breathsNeeded, MEDIUM_OXYGEN, DOUBLE_CIRCULATION, FISH_CIRCULATION,
  heartPassesPerCycle, cardiacPhase, arterialPressure, xylemFlow, phloemTranslocation, kidneyOutput, DAILY_FILTRATE_LITRES,
  NEPHRON_FATE, isFiltered, dialysisPass, plantGasExchange, PLANT_EXCRETION,
} from '../src/components/class10_science/biology/lifeProcessesModel.js';

test('photosynthesis equation from NCERT is balanced (6CO2 + 12H2O -> C6H12O6 + 6O2 + 6H2O)', () => {
  assert.equal(isBalanced(PHOTOSYNTHESIS_EQUATION), true);
  assert.deepEqual(countAtoms(PHOTOSYNTHESIS_EQUATION.reactants), { C: 6, O: 24, H: 24 });
  assert.deepEqual(PHOTOSYNTHESIS_EQUATION.conditions, ['chlorophyll', 'sunlight']);
  const unbalanced = { reactants: [{ formula: 'CO2', coefficient: 1 }, { formula: 'H2O', coefficient: 1 }], products: [{ formula: 'C6H12O6', coefficient: 1 }, { formula: 'O2', coefficient: 6 }] };
  assert.equal(isBalanced(unbalanced), false);
});

test('diffusion supplies every cell of a small body but not the inside of a large one', () => {
  assert.equal(diffusionSupply({ layers: 1 }).starved, 0);
  assert.equal(diffusionSupply({ layers: 4 }).starved, 0);
  const big = diffusionSupply({ layers: 7 });
  assert.equal(big.total, 49);
  assert.equal(big.starved, 9); // inner 3 x 3 block is more than 2 layers deep
  assert.equal(diffusionSupply({ layers: 9, transport: true }).starved, 0);
});

test('photosynthesis: the factor in shortest supply limits the rate', () => {
  const dim = photosynthesisRate({ light: 20, co2: 100, water: 100 });
  assert.equal(dim.limiting, 'light');
  assert.equal(dim.rate, 20);
  const brighter = photosynthesisRate({ light: 60, co2: 100, water: 100 });
  assert.ok(brighter.rate > dim.rate);
  const noCo2 = photosynthesisRate({ light: 100, co2: 0, water: 100 });
  assert.equal(noCo2.rate, 0);
  assert.equal(noCo2.limiting, 'carbon dioxide');
  // more light does not help once CO2 limits
  assert.equal(photosynthesisRate({ light: 100, co2: 30, water: 100 }).rate, photosynthesisRate({ light: 80, co2: 30, water: 100 }).rate);
  assert.equal(photosynthesisRate({ light: 100, co2: 100, water: 100, chlorophyll: false }).rate, 0);
});

test('guard cells: pore opens when swollen with water, closes when shrunk or in the dark', () => {
  assert.ok(stomatalOpening({ water: 90, light: 80 }) > 0.9);
  assert.equal(stomatalOpening({ water: 10, light: 80 }), 0);
  assert.ok(stomatalOpening({ water: 90, light: 0 }) < 0.2);
});

test('iodine test matches Activities 5.1 and 5.2', () => {
  // destarched variegated leaf after sunlight: green part blue-black, non-green part brown
  assert.equal(iodineResult({ destarched: true, lightHours: 6, chlorophyll: true, co2Available: true }), 'blue-black');
  assert.equal(iodineResult({ destarched: true, lightHours: 6, chlorophyll: false, co2Available: true }), 'brown');
  // plant with KOH (no CO2) makes no starch
  assert.equal(iodineResult({ destarched: true, lightHours: 2, chlorophyll: true, co2Available: false }), 'brown');
  // no light
  assert.equal(iodineResult({ destarched: true, lightHours: 0, chlorophyll: true, co2Available: true }), 'brown');
});

test('Amoeba feeding stages run in NCERT order', () => {
  assert.equal(AMOEBA_STAGES[amoebaStage(0)], 'Pseudopodia extend');
  assert.match(AMOEBA_STAGES[amoebaStage(0.25)], /food vacuole/);
  assert.match(AMOEBA_STAGES[amoebaStage(0.99)], /Undigested/);
});

test('digestion: enzymes act in the right organs and end with simple molecules', () => {
  const byId = Object.fromEntries(DIGESTIVE_STAGES.map((s) => [s.id, s]));
  assert.ok(byId.mouth.agents.includes('Salivary amylase'));
  assert.deepEqual(byId.stomach.agents, ['Hydrochloric acid', 'Pepsin', 'Mucus']);
  assert.ok(byId['small-intestine'].agents.includes('Trypsin'));
  assert.ok(byId['small-intestine'].agents.includes('Lipase'));
  assert.ok(byId['small-intestine'].agents.includes('Bile salts'));
  assert.equal(nutrientsAfter(0).carbohydrate, 'starch + simple sugar');
  assert.equal(nutrientsAfter(0).protein, 'protein');
  assert.equal(nutrientsAfter(2).medium, 'acidic');
  const intestine = nutrientsAfter(3);
  assert.equal(intestine.medium, 'alkaline');
  assert.equal(intestine.protein, 'amino acids');
  assert.equal(intestine.carbohydrate, 'glucose');
  assert.equal(intestine.fat, 'fatty acids + glycerol');
  assert.match(nutrientsAfter(4).carbohydrate, /absorbed/);
  assert.equal(nutrientsAfter(5).water, 'water absorbed');
});

test('respiration conserves carbon: glucose (6C) -> 2 pyruvate (3C) -> products', () => {
  assert.equal(GLUCOSE_CARBONS, 2 * PYRUVATE_CARBONS);
  for (const id of Object.keys(RESPIRATION_PATHWAYS)) assert.equal(carbonsOut(id), PYRUVATE_CARBONS, id);
  assert.equal(RESPIRATION_PATHWAYS.aerobic.site, 'mitochondria');
  assert.deepEqual(RESPIRATION_PATHWAYS.yeast.products.map((p) => p.name), ['Ethanol', 'Carbon dioxide']);
  assert.deepEqual(RESPIRATION_PATHWAYS.muscle.products.map((p) => p.name), ['Lactic acid']);
  assert.ok(RELATIVE_ENERGY.aerobic > RELATIVE_ENERGY.yeast && RELATIVE_ENERGY.aerobic > RELATIVE_ENERGY.muscle);
});

test('pathway depends on oxygen and organism', () => {
  assert.equal(choosePathway({ organism: 'yeast', oxygen: 0 }), 'yeast');
  assert.equal(choosePathway({ organism: 'muscle', oxygen: 10 }), 'muscle');
  assert.equal(choosePathway({ organism: 'muscle', oxygen: 90 }), 'aerobic');
});

test('aquatic animals breathe faster than terrestrial ones for the same oxygen need', () => {
  const demand = 60;
  assert.ok(breathsNeeded({ demand, oxygenPerBreath: MEDIUM_OXYGEN.water }) > breathsNeeded({ demand, oxygenPerBreath: MEDIUM_OXYGEN.air }));
});

test('double circulation passes through the heart twice; fish once', () => {
  assert.equal(heartPassesPerCycle(DOUBLE_CIRCULATION), 2);
  assert.equal(heartPassesPerCycle(FISH_CIRCULATION), 1);
  assert.deepEqual(DOUBLE_CIRCULATION.slice(1, 6), ['right atrium', 'right ventricle', 'lungs', 'left atrium', 'left ventricle']);
});

test('cardiac cycle: atria then ventricles contract; valves stop backflow; pressure 120/80', () => {
  const atria = cardiacPhase(0.1);
  assert.equal(atria.atria, 'contract');
  assert.equal(atria.avValvesOpen, true);
  const ventricles = cardiacPhase(0.5);
  assert.equal(ventricles.ventricles, 'contract');
  assert.equal(ventricles.avValvesOpen, false);
  assert.equal(ventricles.arterialValvesOpen, true);
  const samples = Array.from({ length: 100 }, (_, i) => arterialPressure(i / 100));
  assert.equal(Math.max(...samples), 120);
  assert.equal(Math.min(...samples), 80);
});

test('xylem: transpiration pull by day, root pressure at night, faster in dry air', () => {
  const day = xylemFlow({ light: 90, humidity: 30, soilWater: 90 });
  assert.equal(day.driver, 'transpiration pull');
  const night = xylemFlow({ light: 0, humidity: 30, soilWater: 90 });
  assert.equal(night.transpirationPull, 0);
  assert.equal(night.driver, 'root pressure');
  assert.ok(xylemFlow({ light: 90, humidity: 10, soilWater: 90 }).total > xylemFlow({ light: 90, humidity: 90, soilWater: 90 }).total);
  assert.equal(xylemFlow({ light: 90, humidity: 10, soilWater: 0 }).total, 0);
});

test('phloem translocation needs ATP and follows the plant needs', () => {
  assert.equal(phloemTranslocation({ season: 'summer', atp: false }).moving, false);
  assert.equal(phloemTranslocation({ season: 'spring', atp: true }).to, 'growing buds');
  assert.equal(phloemTranslocation({ season: 'summer', atp: true }).from, 'leaves');
});

test('kidney: 180 L filtrate a day, only a litre or two of urine; more water drunk, more urine', () => {
  for (const waterIntake of [0.5, 1, 2, 3, 5]) {
    const out = kidneyOutput({ waterIntake });
    assert.equal(out.filtrate, DAILY_FILTRATE_LITRES);
    assert.ok(out.urine >= 0.5 && out.urine <= 2.5, `${waterIntake}: ${out.urine}`);
    assert.ok(Math.abs(out.filtrate - out.reabsorbedWater - out.urine) < 1e-9);
    assert.ok(out.reabsorbedPercent > 98);
  }
  assert.ok(kidneyOutput({ waterIntake: 4 }).urine > kidneyOutput({ waterIntake: 1 }).urine);
  assert.equal(NEPHRON_FATE.glucose, 'reabsorbed');
  assert.equal(NEPHRON_FATE.urea, 'excreted in urine');
  assert.equal(isFiltered('blood cells'), false);
  assert.equal(isFiltered('urea'), true);
});

test('dialysis removes urea by diffusion over repeated passes', () => {
  assert.equal(dialysisPass({ urea: 100, passes: 0 }), 100);
  assert.ok(dialysisPass({ urea: 100, passes: 3 }) < dialysisPass({ urea: 100, passes: 1 }));
});

test('plant excretion: oxygen leaves by day, CO2 at night; NCERT routes listed', () => {
  assert.equal(plantGasExchange({ light: 80 }).out, 'oxygen');
  assert.equal(plantGasExchange({ light: 0 }).out, 'carbon dioxide');
  assert.deepEqual(PLANT_EXCRETION.map((r) => r.id), ['gases', 'water', 'leaves', 'vacuoles', 'resins', 'soil']);
});

// ---------- game logic ----------
import {
  bodySupply, leafIodine, SUN_HOURS_NEEDED, sunLight, vacuoleStage, JUICES, JUICES_AT, initialFood, applyJuice, canMoveOn,
  moveFood, absorbInVilli, respire, chestVolume, airFlow, beatDelivery, isNextInTrace, TRACE_ORDER, plantWater,
  bagDropletsPerHour, tubuleDecision,
} from '../src/components/class10_science/biology/lifeProcessesModel.js';

test('level 1: a vessel from the surface feeds the inner cells; a vessel not reaching the surface does not', () => {
  assert.equal(bodySupply({ size: 7 }).starved, 9);
  const across = Array.from({ length: 7 }, (_, c) => `3,${c}`);
  assert.equal(bodySupply({ size: 7, vessels: across }).starved, 0);
  const island = ['3,3'];
  assert.equal(bodySupply({ size: 7, vessels: island }).starved, 9);
  assert.equal(bodySupply({ size: 3 }).starved, 0);
});

test('level 2: iodine test of a destarched variegated leaf', () => {
  assert.deepEqual(leafIodine({ destarched: true, hoursWithCO2: SUN_HOURS_NEEDED }), { green: 'blue-black', pale: 'brown', valid: true });
  // KOH absorbed the CO2: no starch anywhere
  assert.deepEqual(leafIodine({ destarched: true, hoursWithCO2: 0 }), { green: 'brown', pale: 'brown', valid: true });
  assert.equal(leafIodine({ destarched: false, hoursWithCO2: 0 }).valid, false);
  assert.ok(sunLight(70) === 100 && sunLight(320) === 0);
});

test('level 3: a food vacuole forms, digests, then leaves waste', () => {
  assert.equal(vacuoleStage(0.2), 'forming');
  assert.equal(vacuoleStage(3), 'digesting');
  assert.equal(vacuoleStage(10), 'waste');
});

test('level 4: each juice acts only in its organ, in the NCERT order', () => {
  assert.equal(JUICES.saliva.actsIn, 'mouth');
  assert.ok(JUICES.gastric.contains.includes('Pepsin') && JUICES.gastric.contains.includes('Hydrochloric acid'));
  assert.equal(JUICES.bile.source, 'Liver');
  assert.deepEqual(JUICES.pancreatic.contains, ['Trypsin', 'Lipase']);
  let food = initialFood();
  assert.equal(applyJuice(food, 'gastric').ok, false); // gastric juice is not in the mouth
  assert.equal(canMoveOn(food).ok, false);
  food = applyJuice(food, 'saliva').food;
  assert.equal(food.starch, 'sugar-partly');
  food = moveFood(food).food; // oesophagus: no juice
  assert.equal(food.stop, 'oesophagus');
  food = moveFood(food).food;
  assert.equal(applyJuice(food, 'saliva').ok, false);
  food = applyJuice(food, 'gastric').food;
  assert.equal(food.medium, 'acidic');
  food = moveFood(food).food;
  assert.equal(food.stop, 'small-intestine');
  assert.equal(applyJuice(food, 'pancreatic').ok, false); // still acidic: bile first
  assert.equal(absorbInVilli(food).ok, false);
  for (const id of JUICES_AT['small-intestine']) food = applyJuice(food, id).food;
  assert.equal(food.medium, 'alkaline');
  assert.deepEqual([food.starch, food.protein, food.fat], ['glucose', 'amino-acids', 'fatty-acids']);
  assert.equal(moveFood(food).ok, false); // must absorb first
  food = absorbInVilli(food).food;
  food = moveFood(food).food;
  assert.equal(food.stop, 'large-intestine');
  food = moveFood(food).food;
  assert.equal(food.waterAbsorbed, true);
});

test('level 5: mitochondria need oxygen and release far more energy; yeast gives CO2, muscle does not', () => {
  assert.equal(respire('aerobic', { oxygen: 0 }).ok, false);
  const aerobic = respire('aerobic', { oxygen: 50 });
  const yeast = respire('yeast');
  const muscle = respire('muscle');
  assert.ok(aerobic.energy > yeast.energy && aerobic.energy > muscle.energy);
  assert.equal(yeast.co2, true);
  assert.equal(muscle.co2, false);
  assert.deepEqual(muscle.products, ['Lactic acid']);
  assert.ok(chestVolume(1) > chestVolume(0));
  assert.equal(airFlow(0, 0.8), 'in');
  assert.equal(airFlow(0.8, 0.1), 'out');
});

test('level 6: a leaky valve lowers delivery; trace follows double circulation', () => {
  assert.ok(beatDelivery({ leakyValve: true }) < beatDelivery());
  assert.equal(isNextInTrace(null, 'right atrium'), true);
  assert.equal(isNextInTrace('right ventricle', 'left atrium'), false);
  assert.equal(isNextInTrace('right ventricle', 'lungs'), true);
  assert.equal(isNextInTrace('left ventricle', 'body'), true);
  assert.equal(heartPassesPerCycle(['body', ...TRACE_ORDER]), 2);
});

test('level 7: wind speeds transpiration; a bagged plant makes droplets, a bagged stick does not', () => {
  const calm = plantWater({ light: 90, humidity: 60, wind: 0 });
  const windy = plantWater({ light: 90, humidity: 60, wind: 100 });
  assert.ok(windy.total > calm.total);
  assert.equal(plantWater({ light: 90, humidity: 40, bagged: true }).droplets, 1);
  assert.equal(plantWater({ light: 0, humidity: 40, bagged: true }).droplets, 0);
  assert.ok(plantWater({ light: 0, humidity: 40 }).total > 0); // root pressure at night
  assert.equal(bagDropletsPerHour({ hasPlant: false, light: 90 }), 0);
  assert.ok(bagDropletsPerHour({ hasPlant: true, light: 90 }) > 0);
});

test('level 8: tubule keeps glucose and amino acids, lets urea go, water depends on need', () => {
  assert.equal(tubuleDecision('glucose'), 'reabsorb');
  assert.equal(tubuleDecision('amino acids'), 'reabsorb');
  assert.equal(tubuleDecision('urea'), 'excrete');
  assert.equal(tubuleDecision('water', { bodyWater: 40 }), 'reabsorb');
  assert.equal(tubuleDecision('water', { bodyWater: 90 }), 'excrete');
});

test('every Chapter 5 topic opens a level', async () => {
  const { readFileSync } = await import('node:fs');
  const { LAB_LEVELS, TOPIC_LEVEL } = await import('../src/components/class10_science/biology/lifeProcessesModel.js');
  const chapter = JSON.parse(readFileSync(new URL('../src/curriculum/class10/science/chapters/chapter-05.json', import.meta.url), 'utf8'));
  const ids = new Set(LAB_LEVELS.map((l) => l.id));
  for (const topic of chapter.topics) assert.ok(ids.has(TOPIC_LEVEL[topic.topicId]), topic.topicId);
});

test('human body level: organs snap only to their own outline, systems need their organs', async () => {
  const { BODY_ORGANS, dropOrgan, systemMissing } = await import('../src/components/class10_science/biology/lifeProcessesModel.js');
  const slot = (id) => BODY_ORGANS.find((o) => o.id === id).slot;
  assert.equal(dropOrgan('heart', slot('heart')).result, 'placed');
  assert.deepEqual(dropOrgan('heart', slot('bladder')), { result: 'wrong', other: 'bladder' });
  assert.equal(dropOrgan('brain', { x: 700, y: 400 }).result, 'miss');
  assert.equal(dropOrgan('heart', slot('heart'), new Set(['heart'])).result, 'miss');
  assert.equal(BODY_ORGANS.find((o) => o.id === 'kidneys').system, 'Excretory system');
  assert.deepEqual(systemMissing('digest', new Set(['stomach', 'liver'])), ['small-intestine', 'large-intestine']);
  assert.deepEqual(systemMissing('breathe', new Set(['lungs'])), []);
});
