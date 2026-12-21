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

// ---------- lesson orders ----------
import {
  TOPIC_LESSONS, PROCESS_ORGANS, CANAL_ORDER, AIR_PATH, HEART_FLOW, URINE_PATH, NEPHRON_ORDER, isNextInOrder,
  JUICES, JUICE_SOURCE, NUTRITION_MODE, HETEROTROPH_STRATEGY, tubuleDecision, chestVolume,
} from '../src/components/class10_science/biology/lifeProcessesModel.js';

test('every Chapter 5 topic opens its own lesson', async () => {
  const { readFileSync } = await import('node:fs');
  const chapter = JSON.parse(readFileSync(new URL('../src/curriculum/class10/science/chapters/chapter-05.json', import.meta.url), 'utf8'));
  assert.deepEqual([...TOPIC_LESSONS].sort(), chapter.topics.map((t) => t.topicId).sort());
});

test('life processes map to their organs', () => {
  assert.deepEqual(PROCESS_ORGANS.respiration, ['lungs']);
  assert.deepEqual(PROCESS_ORGANS.transportation, ['heart']);
  assert.deepEqual(PROCESS_ORGANS.excretion, ['kidneys']);
  assert.ok(PROCESS_ORGANS.nutrition.includes('small-intestine'));
});

test('food, air, blood and urine follow the NCERT order', () => {
  assert.deepEqual(CANAL_ORDER, ['mouth', 'oesophagus', 'stomach', 'small-intestine', 'large-intestine', 'anus']);
  assert.deepEqual(AIR_PATH, ['nose', 'pharynx', 'trachea', 'bronchus', 'alveoli']);
  assert.deepEqual(URINE_PATH, ['kidney', 'ureter', 'bladder', 'urethra']);
  assert.deepEqual(NEPHRON_ORDER, ['artery', 'glomerulus', 'bowman', 'tubule', 'collecting-duct']);
  // the heart path is double circulation: right side to the lungs, left side to the body
  assert.ok(HEART_FLOW.indexOf('right ventricle') < HEART_FLOW.indexOf('pulmonary artery'));
  assert.ok(HEART_FLOW.indexOf('pulmonary artery') < HEART_FLOW.indexOf('left atrium'));
  assert.equal(HEART_FLOW.at(-1), 'aorta');
  assert.ok(isNextInOrder(CANAL_ORDER, 0, 'mouth'));
  assert.ok(!isNextInOrder(CANAL_ORDER, 1, 'stomach'));
  assert.ok(isNextInOrder(CANAL_ORDER, 2, 'stomach'));
});

test('digestive juices come from the right organs', () => {
  assert.equal(JUICE_SOURCE.bile, 'liver');
  assert.equal(JUICE_SOURCE.pancreatic, 'pancreas');
  assert.equal(JUICE_SOURCE.saliva, 'salivary-glands');
  assert.equal(JUICE_SOURCE.gastric, 'stomach');
  assert.deepEqual(Object.keys(JUICE_SOURCE).sort(), Object.keys(JUICES).sort());
  assert.ok(JUICES.pancreatic.contains.includes('Trypsin') && JUICES.pancreatic.contains.includes('Lipase'));
  assert.ok(JUICES.gastric.contains.includes('Pepsin'));
});

test('only green plants are autotrophs; heterotroph strategies follow 5.2.2', () => {
  for (const [k, v] of Object.entries(NUTRITION_MODE)) assert.equal(v, k === 'plant' ? 'autotroph' : 'heterotroph');
  assert.equal(HETEROTROPH_STRATEGY.mould, 'outside');
  assert.equal(HETEROTROPH_STRATEGY.cow, 'inside');
  assert.equal(HETEROTROPH_STRATEGY.cuscuta, 'parasite');
});

test('tubule keeps glucose and amino acids, lets urea go, water depends on need', () => {
  assert.equal(tubuleDecision('glucose'), 'reabsorb');
  assert.equal(tubuleDecision('amino acids'), 'reabsorb');
  assert.equal(tubuleDecision('urea'), 'excrete');
  assert.equal(tubuleDecision('water', { bodyWater: 40 }), 'reabsorb');
  assert.equal(tubuleDecision('water', { bodyWater: 90 }), 'excrete');
});

test('breathing in enlarges the chest cavity', () => {
  assert.ok(chestVolume(1) > chestVolume(0));
  assert.equal(chestVolume(2), chestVolume(1));
});
