import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  TOPIC_MODE, tapInOrder, NEURON_ORDER, impulseRoute, synapseTransfer, REFLEX_ARC, reflexTiming, heatExposure, pupilDiameter,
  BRAIN_REGIONS, BRAIN_TASKS, regionForTask, brainDropVerdict, RESPONSE_KINDS, shockReachingTissue, protectorFits, muscleCellState,
  MUSCLE_KINDS, PLANT_MOVEMENTS, seedlingBend, leafletFold, motorCellWater, tropismResponse, auxinShadedShare, tendrilCoil,
  pollenTubeProgress, PLANT_HORMONES, plantHormoneVerdict, GLANDS, glandById, hormoneMatches, thyroidResponse, adrenalineResponse,
  simulateBloodSugar, summariseBloodSugar, normaliseAngle,
} from '../src/components/class10_science/biology/coordinationModel.js';

test('every Chapter 6 topic maps to a coordination lesson', () => {
  const chapter = JSON.parse(readFileSync(resolve('src/curriculum/class10/science/chapters/chapter-06.json'), 'utf8'));
  for (const topic of chapter.topics) assert.ok(TOPIC_MODE[topic.topicId], `${topic.topicId} has a lesson`);
});

test('tapInOrder accepts only the next part and reports the expected one', () => {
  const order = ['a', 'b', 'c'];
  assert.deepEqual(tapInOrder(order, 0, 'a'), { ok: true, done: 1, finished: false });
  assert.equal(tapInOrder(order, 1, 'c').ok, false);
  assert.equal(tapInOrder(order, 1, 'c').expected, 'b');
  assert.equal(tapInOrder(order, 2, 'c').finished, true);
});

test('impulse travels dendrite → cell body → axon → nerve ending → synapse → next neuron', () => {
  assert.deepEqual(NEURON_ORDER, ['dendrite', 'cell-body', 'axon', 'ending']);
  const route = impulseRoute(1).map((part) => part.id);
  assert.deepEqual(route.slice(0, 6), ['dendrite-1', 'cell-body-1', 'axon-1', 'ending-1', 'synapse', 'dendrite-2']);
  assert.equal(impulseRoute(1).find((p) => p.id === 'synapse').signal, 'chemical');
  assert.equal(impulseRoute(1).find((p) => p.id === 'axon-1').signal, 'electrical');
});

test('impulse travels one way: stimulating the second neuron never reaches the first', () => {
  const route = impulseRoute(2);
  assert.ok(route.length > 0);
  assert.ok(route.every((part) => part.neuron !== 1));
});

test('at the synapse chemicals are released first, then cross and start the next impulse', () => {
  assert.equal(synapseTransfer(0).released, 0);
  assert.equal(synapseTransfer(0.3).crossed, 0);
  assert.ok(synapseTransfer(0.5).released === 1 && synapseTransfer(0.5).crossed > 0);
  assert.equal(synapseTransfer(1).nextImpulse, true);
});

test('reflex arc order is receptor, sensory neuron, spinal cord, motor neuron, muscle', () => {
  assert.deepEqual(REFLEX_ARC.map((s) => s.id), ['receptor', 'sensory', 'relay', 'motor', 'effector']);
});

test('reflex arc through the spinal cord is faster than thinking through the brain', () => {
  const reflex = reflexTiming('reflex');
  const brain = reflexTiming('brain');
  assert.equal(reflex.centre, 'spinal cord');
  assert.equal(reflex.synapses, 2);
  assert.ok(brain.totalMs > reflex.totalMs * 4);
  assert.ok(heatExposure(brain.totalMs) > heatExposure(reflex.totalMs));
});

test('pupil gets smaller in bright light', () => {
  assert.ok(pupilDiameter(100) < pupilDiameter(0));
  assert.equal(pupilDiameter(0), 8);
  assert.equal(pupilDiameter(100), 2);
});

test('brain tasks go to the NCERT regions', () => {
  assert.equal(regionForTask('walk'), 'cerebellum');
  assert.equal(regionForTask('cycle'), 'cerebellum');
  assert.equal(regionForTask('pencil'), 'cerebellum');
  for (const id of ['salivation', 'blood-pressure', 'vomit']) assert.equal(regionForTask(id), 'medulla');
  assert.equal(regionForTask('think'), 'cerebrum');
  assert.equal(BRAIN_REGIONS.medulla.part, 'Hind-brain');
  assert.equal(BRAIN_REGIONS.cerebellum.part, 'Hind-brain');
  assert.equal(BRAIN_REGIONS.cerebrum.part, 'Fore-brain');
  for (const task of BRAIN_TASKS) assert.ok(BRAIN_REGIONS[task.region], task.id);
  assert.equal(brainDropVerdict('walk', 'cerebellum').correct, true);
  assert.equal(brainDropVerdict('walk', 'medulla').correct, false);
});

test('response kinds cover reflex, involuntary and voluntary actions', () => {
  const kinds = new Set(RESPONSE_KINDS.map((r) => r.kind));
  assert.deepEqual([...kinds].sort(), ['involuntary', 'reflex', 'voluntary']);
  assert.equal(RESPONSE_KINDS.find((r) => r.id === 'pull-hand').kind, 'reflex');
});

test('skull and fluid protect the brain; the vertebral column protects the spinal cord', () => {
  const bare = shockReachingTissue({ skull: false, fluid: false });
  const skull = shockReachingTissue({ skull: true, fluid: false });
  const both = shockReachingTissue({});
  assert.ok(bare > skull && skull > both);
  assert.ok(shockReachingTissue({ organ: 'spinal', vertebrae: false }) > shockReachingTissue({ organ: 'spinal' }));
  assert.ok(protectorFits('vertebrae', 'spinal') && !protectorFits('skull', 'spinal'));
});

test('muscle cells shorten when activated', () => {
  assert.equal(muscleCellState(0).length, 1);
  assert.ok(muscleCellState(1).length < muscleCellState(0.4).length);
  assert.equal(muscleCellState(1).shortened, true);
  assert.equal(MUSCLE_KINDS.find((m) => m.id === 'cardiac').control, 'involuntary');
});

test('only the sensitive plant movement is independent of growth', () => {
  assert.deepEqual(PLANT_MOVEMENTS.filter((m) => !m.growth).map((m) => m.id), ['mimosa']);
  assert.equal(seedlingBend(4, false), 0);
  assert.equal(seedlingBend(4, true), 1);
});

test('sensitive plant: folding spreads from the touched leaflet and cells lose water', () => {
  assert.equal(leafletFold(3, 3, 600), 1);
  assert.equal(leafletFold(0, 3, 600), 0);
  assert.ok(leafletFold(0, 3, 2000) > 0);
  assert.ok(motorCellWater(1) < motorCellWater(0));
});

test('tropisms: shoot towards light, root away; root down with gravity; pollen tube to the ovule', () => {
  assert.equal(tropismResponse('light', 'shoot'), 'towards');
  assert.equal(tropismResponse('light', 'root'), 'away');
  assert.equal(tropismResponse('gravity', 'root'), 'towards');
  assert.equal(tropismResponse('gravity', 'shoot'), 'away');
  assert.equal(tropismResponse('water', 'root'), 'towards');
  assert.equal(tropismResponse('chemical', 'pollenTube'), 'towards');
  assert.equal(normaliseAngle(270), -90);
});

test('auxin collects on the shaded side; the tendril coils because the contact side grows slower', () => {
  assert.equal(auxinShadedShare(0), 0.5);
  assert.ok(auxinShadedShare(-90) > 0.5);
  const coil = tendrilCoil(4);
  assert.ok(coil.contactSideGrowth < coil.farSideGrowth && coil.turns > 0);
  assert.equal(pollenTubeProgress(10), 1);
});

test('plant hormones: abscisic acid inhibits growth; the others promote it', () => {
  assert.deepEqual(PLANT_HORMONES.filter((h) => !h.promotes).map((h) => h.id), ['abscisic']);
  assert.equal(plantHormoneVerdict('auxin', 'tip').correct, true);
  assert.equal(plantHormoneVerdict('cytokinin', 'seed').correct, true);
  assert.equal(plantHormoneVerdict('gibberellin', 'leaf').correct, false);
});

test('Table 6.1 hormones match their glands', () => {
  assert.equal(glandById('pancreas').hormone, 'Insulin');
  assert.equal(glandById('thyroid').hormone, 'Thyroxin');
  assert.ok(hormoneMatches('Adrenaline', 'adrenal'));
  assert.ok(!hormoneMatches('Insulin', 'thyroid'));
  assert.equal(GLANDS.length, 7);
});

test('no iodine → goitre; adrenaline raises heart and breathing rates and sends blood to muscles', () => {
  assert.equal(thyroidResponse(0).goitre, true);
  assert.equal(thyroidResponse(1).goitre, false);
  const calm = adrenalineResponse(0); const scared = adrenalineResponse(1);
  assert.ok(scared.heartRate > calm.heartRate && scared.breathingRate > calm.breathingRate);
  assert.ok(scared.bloodToMuscles > calm.bloodToMuscles && scared.bloodToDigestionAndSkin < calm.bloodToDigestionAndSkin);
});

test('feedback: a healthy pancreas brings blood sugar back after a meal; with little insulin it stays high until insulin is injected', () => {
  const healthy = summariseBloodSugar(simulateBloodSugar({ capacity: 1 }));
  const diabetic = summariseBloodSugar(simulateBloodSugar({ capacity: 0.15 }));
  const treated = summariseBloodSugar(simulateBloodSugar({ capacity: 0.15, injectAt: 30 }));
  assert.equal(healthy.highAfterMeal, false);
  assert.ok(diabetic.highAfterMeal);
  assert.ok(diabetic.peak > healthy.peak);
  assert.ok(treated.end < diabetic.end - 20);
  const healthySamples = simulateBloodSugar({ capacity: 1 });
  assert.ok(healthySamples[60].insulin > healthySamples[0].insulin, 'insulin rises when sugar rises');
});
