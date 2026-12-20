import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  TOPIC_MODE, impulseRoute, impulseAt, reflexTiming, heatExposure, regionForTask, BRAIN_REGIONS, BRAIN_TASKS,
  shockReachingTissue, muscleCellState, leafletFold, motorCellWater, plantMovement, tropismTargets, growOrgan,
  auxinShadedShare, plantHormoneResponse, PLANT_HORMONES, GLANDS, glandById, thyroidResponse, growthOutcome,
  adrenalineResponse, simulateBloodSugar, summariseBloodSugar, normaliseAngle,
} from '../src/components/class10_science/biology/coordinationModel.js';

test('every Chapter 6 topic maps to a coordination lab mode', () => {
  const chapter = JSON.parse(readFileSync(resolve('src/curriculum/class10/science/chapters/chapter-06.json'), 'utf8'));
  for (const topic of chapter.topics) assert.ok(TOPIC_MODE[topic.topicId], `${topic.topicId} has a mode`);
});

test('impulse travels dendrite → cell body → axon → nerve ending → synapse → next neuron', () => {
  const route = impulseRoute(1).map((part) => part.id);
  assert.deepEqual(route.slice(0, 6), ['dendrite-1', 'cell-body-1', 'axon-1', 'ending-1', 'synapse', 'dendrite-2']);
  assert.equal(impulseRoute(1).find((p) => p.id === 'synapse').signal, 'chemical');
  assert.equal(impulseRoute(1).find((p) => p.id === 'axon-1').signal, 'electrical');
  assert.equal(impulseAt(0, 1).id, 'dendrite-1');
  assert.equal(impulseAt(1, 1).id, 'ending-2');
});

test('impulse travels one way: stimulating the second neuron never reaches the first', () => {
  const route = impulseRoute(2);
  assert.ok(route.length > 0);
  assert.ok(route.every((part) => part.neuron !== 1));
  assert.ok(!route.some((part) => part.id === 'synapse'));
});

test('reflex arc through the spinal cord is faster than thinking through the brain', () => {
  const reflex = reflexTiming('reflex');
  const brain = reflexTiming('brain');
  assert.equal(reflex.centre, 'spinal cord');
  assert.equal(reflex.synapses, 2);
  assert.ok(brain.totalMs > reflex.totalMs * 4);
  assert.ok(heatExposure(brain.totalMs) > heatExposure(reflex.totalMs));
  assert.ok(Math.abs(reflex.totalMs - (reflex.sensoryMs + reflex.centreMs + reflex.motorMs)) < 1e-9);
});

test('brain tasks light the NCERT regions', () => {
  assert.equal(regionForTask('walk'), 'cerebellum');
  assert.equal(regionForTask('cycle'), 'cerebellum');
  assert.equal(regionForTask('salivation'), 'medulla');
  assert.equal(regionForTask('blood-pressure'), 'medulla');
  assert.equal(regionForTask('vomit'), 'medulla');
  assert.equal(regionForTask('think'), 'cerebrum');
  assert.equal(BRAIN_REGIONS.cerebrum.part, 'Fore-brain');
  assert.equal(BRAIN_REGIONS.cerebellum.part, 'Hind-brain');
  assert.equal(BRAIN_REGIONS.medulla.part, 'Hind-brain');
  for (const task of BRAIN_TASKS) assert.ok(BRAIN_REGIONS[task.region], task.id);
});

test('skull, fluid and vertebral column each reduce the shock that reaches nervous tissue', () => {
  const bare = shockReachingTissue({ impact: 1, skull: false, fluid: false });
  const skull = shockReachingTissue({ impact: 1, skull: true, fluid: false });
  const both = shockReachingTissue({ impact: 1, skull: true, fluid: true });
  assert.equal(bare, 1);
  assert.ok(skull < bare && both < skull);
  assert.ok(shockReachingTissue({ organ: 'spinal', vertebrae: true }) < shockReachingTissue({ organ: 'spinal', vertebrae: false }));
});

test('muscle cells shorten as proteins rearrange', () => {
  const relaxed = muscleCellState(0);
  const active = muscleCellState(1);
  assert.equal(relaxed.length, 1);
  assert.ok(active.length < relaxed.length);
  assert.ok(active.overlap > relaxed.overlap);
});

test('sensitive plant: fold spreads outward from the touched leaflet and cells lose water', () => {
  assert.equal(leafletFold(3, null, 1000), 0);
  assert.ok(leafletFold(3, 3, 400) > leafletFold(0, 3, 400));
  assert.equal(leafletFold(0, 3, 5000), 1);
  assert.ok(motorCellWater(1) < motorCellWater(0));
  assert.equal(plantMovement({ kind: 'sensitive', touched: true }).growth, false);
  assert.equal(plantMovement({ kind: 'seedling', growthAllowed: false, days: 5 }).moves, false);
  assert.equal(plantMovement({ kind: 'seedling', growthAllowed: true, days: 5 }).moves, true);
});

test('phototropism: shoot bends towards light and root away; geotropism: root down, shoot up', () => {
  const light = tropismTargets('light', { lightAngle: -60 });
  assert.equal(light.shoot, -60);
  assert.equal(light.root, 120);
  const shoot = growOrgan({ startAngle: 0, target: light.shoot, days: 5 });
  assert.equal(shoot.tipAngle, -60);
  assert.ok(shoot.points.at(-1)[0] < 0, 'shoot tip moves toward the light on the left');
  const gravity = tropismTargets('gravity');
  const rotatedRoot = growOrgan({ startAngle: 90, target: gravity.root, days: 6 });
  assert.equal(rotatedRoot.tipAngle, 180);
  assert.equal(growOrgan({ startAngle: 30, target: 0, days: 0 }).points.length, 1);
  assert.equal(normaliseAngle(270), -90);
});

test('auxin collects on the shaded side when light comes from one side', () => {
  assert.equal(auxinShadedShare(0), 0.5);
  assert.ok(auxinShadedShare(-70) > 0.5);
});

test('plant hormones: gibberellins lengthen the stem, cytokinins add cells, abscisic acid inhibits growth', () => {
  const base = plantHormoneResponse({});
  assert.ok(plantHormoneResponse({ gibberellin: true }).stemHeight > base.stemHeight);
  assert.ok(plantHormoneResponse({ cytokinin: true }).fruitCells > base.fruitCells);
  const aba = plantHormoneResponse({ abscisic: true });
  assert.ok(aba.stemHeight < base.stemHeight);
  assert.equal(aba.wilting, true);
  assert.deepEqual(PLANT_HORMONES.filter((h) => !h.promotes).map((h) => h.id), ['abscisic']);
});

test('Table 6.1 glands and hormones', () => {
  assert.equal(glandById('pituitary').hormone, 'Growth hormone');
  assert.equal(glandById('thyroid').hormone, 'Thyroxin');
  assert.equal(glandById('pancreas').hormone, 'Insulin');
  assert.equal(glandById('testes').hormone, 'Testosterone');
  assert.equal(glandById('ovaries').hormone, 'Oestrogen');
  assert.equal(glandById('adrenal').hormone, 'Adrenaline');
  assert.equal(glandById('hypothalamus').hormone, 'Releasing hormones');
  assert.equal(GLANDS.length, 7);
});

test('iodine deficiency gives goitre; low growth hormone in childhood gives dwarfism', () => {
  assert.equal(thyroidResponse(1).goitre, false);
  assert.equal(thyroidResponse(0.1).goitre, true);
  assert.ok(thyroidResponse(0.1).neckSwelling > 0);
  assert.equal(growthOutcome(0.3).deficient, true);
  assert.ok(growthOutcome(1).heightCm > growthOutcome(0.3).heightCm);
});

test('adrenaline raises heart and breathing rate and diverts blood to skeletal muscles', () => {
  const calm = adrenalineResponse(0);
  const scared = adrenalineResponse(1);
  assert.ok(scared.heartRate > calm.heartRate);
  assert.ok(scared.breathingRate > calm.breathingRate);
  assert.ok(scared.bloodToMuscles > calm.bloodToMuscles);
  assert.ok(scared.bloodToDigestionAndSkin < calm.bloodToDigestionAndSkin);
});

test('feedback: sugar rises after a meal, insulin rises, sugar falls back; low insulin keeps sugar high', () => {
  const normal = simulateBloodSugar({ capacity: 1 });
  const s = summariseBloodSugar(normal);
  assert.ok(Math.abs(s.fasting - 90) < 2);
  assert.ok(s.peak > s.fasting + 25);
  assert.ok(s.end < s.fasting + 5);
  const peakInsulin = Math.max(...normal.map((x) => x.insulin));
  assert.ok(peakInsulin > normal[0].insulin * 2, 'pancreas makes more insulin when sugar rises');
  assert.ok(normal.at(-1).insulin < peakInsulin, 'insulin secretion falls as sugar falls');
  const low = summariseBloodSugar(simulateBloodSugar({ capacity: 0.2 }));
  assert.ok(low.peak > s.peak);
  assert.equal(low.highAfterMeal, true);
  assert.equal(s.highAfterMeal, false);
});

test('turning the flask: old growth keeps its direction, new growth bends back to the light', async () => {
  const { extendOrgan, rotateOrgan } = await import('../src/components/class10_science/biology/coordinationModel.js');
  let shoot = { points: [[0, 0]], tipAngle: 0 };
  shoot = extendOrgan(shoot, -70, 3);
  const before = shoot.points.length;
  shoot = rotateOrgan(shoot, 180, [0, 0]);
  assert.ok(Math.abs(shoot.tipAngle - 110) < 1e-9, 'after turning, the old shoot points away from the light');
  const rotatedOld = shoot.points.slice(0, before).map((p) => p.join());
  shoot = extendOrgan(shoot, -70, 5);
  assert.ok(shoot.points.at(-1)[1] < shoot.points[before][1], 'new growth turns back up');
  assert.deepEqual(shoot.points.slice(0, before).map((p) => p.join()), rotatedOld, 'old parts do not change');
  assert.equal(shoot.tipAngle, -70);
});

// ---------------- Game rules used by the playable levels ----------------
import {
  relayOutcome, reflexSlotVerdict, brainDropVerdict, protectorFits, dropDamage, muscleActivationStep, armLift,
  hormoneMatches, injectInsulin, fastingState, mealInput, bloodSugarStep, thyroidWeek, heightAtAge, seedlingBend,
  plantHormoneVerdict, tendrilCurl, mirrorOrgan, extendOrgan, burnAfter, SUGAR_BAND,
} from '../src/components/class10_science/biology/coordinationModel.js';

test('neuron relay: the impulse passes only through neurons facing dendrite-first; a gap or backwards neuron stops it', () => {
  assert.deepEqual(relayOutcome(['forward', 'forward', 'forward']), { complete: true, stopAt: null, reason: null });
  assert.deepEqual(relayOutcome(['forward', 'reversed', 'forward']), { complete: false, stopAt: 1, reason: 'reversed' });
  assert.deepEqual(relayOutcome(['forward', null, 'forward']), { complete: false, stopAt: 1, reason: 'gap' });
});

test('reflex arc: each neuron card fits only its own path, and a reflex burns less than thinking', () => {
  for (const id of ['sensory', 'relay', 'motor']) assert.equal(reflexSlotVerdict(id, id).correct, true);
  assert.equal(reflexSlotVerdict('motor', 'relay').correct, false);
  assert.equal(reflexSlotVerdict('relay', 'sensory').correct, false);
  assert.ok(burnAfter(34) < burnAfter(250));
});

test('brain sorter: actions land on the NCERT brain part, wrong drops give a reason', () => {
  assert.equal(brainDropVerdict('walk', 'cerebellum').correct, true);
  assert.equal(brainDropVerdict('cycle', 'cerebellum').correct, true);
  assert.equal(brainDropVerdict('blood-pressure', 'medulla').correct, true);
  assert.equal(brainDropVerdict('vomit', 'medulla').correct, true);
  assert.equal(brainDropVerdict('full', 'hypothalamus').correct, true);
  assert.equal(brainDropVerdict('think', 'cerebrum').correct, true);
  const wrong = brainDropVerdict('salivation', 'cerebrum');
  assert.equal(wrong.correct, false);
  assert.match(wrong.reason, /medulla/);
  assert.ok(wrong.reason.length <= 48, 'reason fits a scene toast');
});

test('drop test: skull and fluid protect the brain, the vertebral column protects the spinal cord', () => {
  assert.ok(protectorFits('skull', 'brain') && protectorFits('fluid', 'brain') && protectorFits('vertebrae', 'spinal'));
  assert.ok(!protectorFits('vertebrae', 'brain') && !protectorFits('skull', 'spinal'));
  assert.ok(dropDamage('brain', 1, {}) > 0.9);
  assert.ok(dropDamage('brain', 1, { skull: true }) > 0.2, 'skull alone is not enough for the goal');
  assert.ok(dropDamage('brain', 1, { skull: true, fluid: true }) < 0.2);
  assert.ok(dropDamage('spinal', 1, { vertebrae: true }) < 0.35);
});

test('muscle: impulses build activation that fades; heavier weights need more', () => {
  let a = 0;
  for (let i = 0; i < 20; i += 1) a = muscleActivationStep(a, 0.2, 1);
  assert.ok(a > 0.8);
  assert.ok(muscleActivationStep(a, 3, 0) < 0.1, 'relaxes when impulses stop');
  assert.ok(armLift(0.6, 1) > armLift(0.6, 5));
  assert.equal(armLift(0.1, 3), 0);
});

test('hormone labels match Table 6.1 glands', () => {
  assert.ok(hormoneMatches('Insulin', 'pancreas'));
  assert.ok(hormoneMatches('Thyroxin', 'thyroid'));
  assert.ok(hormoneMatches('Adrenaline', 'adrenal'));
  assert.ok(hormoneMatches('Growth hormone', 'pituitary'));
  assert.ok(!hormoneMatches('Insulin', 'thyroid'));
});

test('diabetes challenge: without insulin a meal pushes sugar out of the band; timed doses keep it in', () => {
  const run = (doses) => { let s = fastingState(0.2); let max = 0; for (let t = 0; t <= 180; t += 1) { if (doses.includes(t)) s = injectInsulin(s); s = bloodSugarStep(s, { capacity: 0.2, mealInput: mealInput(t) }); max = Math.max(max, s.sugar); } return max; };
  assert.ok(run([]) > SUGAR_BAND.high);
  assert.ok(run([0, 30]) <= SUGAR_BAND.high);
});

test('thyroid: weeks of plain salt give goitre, iodised salt removes it', () => {
  let s = { iodine: 1, swelling: 0 };
  for (let w = 0; w < 6; w += 1) s = thyroidWeek(s, false);
  assert.equal(s.goitre, true);
  for (let w = 0; w < 8; w += 1) s = thyroidWeek(s, true);
  assert.equal(s.goitre, false);
  assert.ok(s.swelling < 0.1);
});

test('growth: low growth hormone in childhood gives a shorter adult', () => {
  assert.ok(heightAtAge(18, 0.4) < heightAtAge(18, 1) - 20);
  assert.ok(heightAtAge(5, 1) < heightAtAge(15, 1));
});

test('plants: seedling bending needs growth; plant hormones act where NCERT says', () => {
  assert.equal(seedlingBend(5, false), 0);
  assert.ok(seedlingBend(3, true) > 0);
  assert.equal(plantHormoneVerdict('auxin', 'tip').correct, true);
  assert.equal(plantHormoneVerdict('gibberellin', 'stem').correct, true);
  assert.equal(plantHormoneVerdict('cytokinin', 'fruit').correct, true);
  assert.equal(plantHormoneVerdict('abscisic', 'leaf').correct, true);
  assert.equal(plantHormoneVerdict('cytokinin', 'stem').correct, false);
  assert.equal(tendrilCurl(4).curlsTowardSupport, true);
  assert.ok(tendrilCurl(4).turns > tendrilCurl(2).turns);
});

test('turning the flask round on the table mirrors old growth; new growth bends back to light', () => {
  let shoot = extendOrgan({ points: [[0, 0]], tipAngle: 0 }, 70, 4);
  const turned = mirrorOrgan(shoot, 0);
  assert.ok(turned.tipAngle < 0, 'shoot now points away from the light on the right');
  assert.ok(turned.points.every(([, y], i) => y === shoot.points[i][1]), 'still pointing up, not upside down');
  const regrown = extendOrgan(turned, 70, 5);
  assert.ok(regrown.tipAngle > 40);
});
