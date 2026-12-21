import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NCERT_CHAINS, validateChain, energyAtLevels, fractionOfProducerEnergy, webAfterRemoval,
  magnification, simulateEcosystem, WASTE_ITEMS, remainingFraction, isCorrectBin, wasteToDump,
  OZONE_REACTIONS, countAtoms, ozoneFraction, uvAtGround,
} from '../src/components/class10_science/environment/environmentModel.js';

test('NCERT food chains are valid and start with producers', () => {
  for (const chain of Object.values(NCERT_CHAINS)) assert.equal(validateChain(chain).valid, true, chain.join(' → '));
});

test('NCERT exercise 2: only grass → goat → human is a food chain', () => {
  assert.equal(validateChain(['grass', 'goat', 'human']).valid, true);
  assert.equal(validateChain(['grass', 'fish', 'goat']).valid, false);
  assert.equal(validateChain(['goat', 'grass']).valid, false);
  const broken = validateChain(['grass', 'grasshopper', 'tiger']);
  assert.equal(broken.validLength, 2);
});

test('about 1 % of sunlight is captured and 10 % passes to each next level', () => {
  const e = energyAtLevels({ sunlightKJ: 100000, levels: 5 });
  assert.deepEqual(e.map((x) => Math.round(x * 1000) / 1000), [1000, 100, 10, 1, 0.1]);
  assert.ok(Math.abs(fractionOfProducerEnergy(4) - 0.001) < 1e-12);
  // Energy only decreases up the chain (flow is unidirectional and lossy).
  for (let i = 1; i < e.length; i += 1) assert.ok(e[i] < e[i - 1]);
});

test('food web: removing a species starves consumers that lose all their food', () => {
  const noDeer = webAfterRemoval(['deer']);
  assert.deepEqual(noDeer.starving, ['tiger']);
  const noPlants = webAfterRemoval(['plants']);
  assert.ok(['grasshopper', 'rabbit', 'deer', 'mouse', 'frog', 'snake', 'peacock', 'fox', 'eagle', 'tiger'].every((id) => noPlants.starving.includes(id)));
  const noFrog = webAfterRemoval(['frog']);
  assert.equal(noFrog.starving.length, 0, 'snake still has mice');
  assert.ok(noFrog.fewerFoods.includes('snake'));
  assert.ok(noFrog.mayIncrease.includes('grasshopper'));
});

test('a non-degradable chemical concentrates up the chain; human is highest', () => {
  const c = magnification({ waterPpm: 0.02, multiplierPerLevel: 10 });
  assert.equal(c.length, 5);
  assert.ok(Math.abs(c[4] - 200) < 1e-9);
  assert.equal(Math.max(...c), c[c.length - 1]);
  assert.deepEqual(magnification({ waterPpm: 0.02, multiplierPerLevel: 10, degradable: true }).slice(1), [0, 0, 0, 0]);
});

test('without decomposers dead matter piles up and nutrients run out', () => {
  const withD = simulateEcosystem({ ecosystem: 'pond', days: 60, decomposers: true });
  const without = simulateEcosystem({ ecosystem: 'pond', days: 60, decomposers: false });
  assert.ok(without.dead > 10 * withD.dead);
  assert.equal(without.nutrients, 0);
  assert.ok(withD.plantHealth > 0.8);
  const dirty = simulateEcosystem({ ecosystem: 'aquarium', days: 60 });
  const cleaned = simulateEcosystem({ ecosystem: 'aquarium', days: 60, cleanedOnDay: 55 });
  assert.ok(dirty.dead > withD.dead, 'aquarium builds up more waste than a pond');
  assert.ok(cleaned.dead < dirty.dead);
});

test('NCERT exercise 1: biodegradable sorting and burial', () => {
  assert.equal(isCorrectBin('peel', 'bio'), true);
  assert.equal(isCorrectBin('cup', 'bio'), false);
  assert.equal(isCorrectBin('can', 'non'), true);
  for (const item of WASTE_ITEMS) {
    if (item.bio) assert.equal(remainingFraction(item, 365), 0, item.name);
    else assert.equal(remainingFraction(item, 365), 1, item.name);
  }
  const peel = WASTE_ITEMS.find((i) => i.id === 'peel');
  const cloth = WASTE_ITEMS.find((i) => i.id === 'cloth');
  assert.ok(remainingFraction(peel, 15) < remainingFraction(cloth, 15), 'peels change fastest');
});

test('reduce, reuse, recycle lowers the waste sent to the dump', () => {
  const base = wasteToDump();
  const all = wasteToDump({ clothBag: true, compost: true, recycle: true });
  assert.ok(base.total > wasteToDump({ clothBag: true }).total);
  assert.equal(all.total, 0);
  assert.equal(wasteToDump({ compost: true }).nonBio, base.nonBio);
});

test('ozone formation equations are balanced', () => {
  for (const r of OZONE_REACTIONS) assert.deepEqual(countAtoms(r.reactants), countAtoms(r.products), r.text);
});

test('more CFCs leave less ozone and more UV at the ground', () => {
  assert.equal(ozoneFraction(0), 1);
  assert.ok(ozoneFraction(80) < ozoneFraction(20));
  assert.ok(uvAtGround(ozoneFraction(80)) > uvAtGround(ozoneFraction(0)));
  assert.equal(uvAtGround(ozoneFraction(0, false)), 100);
});

test('grassland web: removing the frog leaves the snake with mice; removing grass starves everyone', async () => {
  const { GRASSLAND_WEB, trophicLevels, isBiotic } = await import('../src/components/class10_science/environment/environmentModel.js');
  const noFrog = webAfterRemoval(['frog'], GRASSLAND_WEB);
  assert.deepEqual(noFrog.starving, []);
  assert.ok(noFrog.mayIncrease.includes('grasshopper'));
  const noGrass = webAfterRemoval(['grass'], GRASSLAND_WEB);
  assert.equal(noGrass.starving.length, 5);
  const noMouseFrog = webAfterRemoval(['mouse', 'frog'], GRASSLAND_WEB);
  assert.deepEqual(noMouseFrog.starving, ['snake', 'eagle'], 'starving cascades up the web');
  for (const [id, sp] of Object.entries(GRASSLAND_WEB)) for (const food of sp.eats) assert.ok(GRASSLAND_WEB[food], `${id} eats ${food}`);
  const levels = trophicLevels(NCERT_CHAINS.grassland);
  assert.equal(levels[0].level, 1);
  assert.match(levels[1].name, /herbivore/);
  assert.equal(isBiotic('fish'), true);
  assert.equal(isBiotic('sunlight'), false);
});
