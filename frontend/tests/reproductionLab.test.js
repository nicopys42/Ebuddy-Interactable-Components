import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  LESSON_TOPICS, makeRng, makeStrand, copyStrand, countDifferences, buildLineage, lineageSummary, DRASTIC_CHANGES, copyOutcome,
  makeBacteria, surviveHeat, regrow, fissionOffspring, plasmodiumNuclei, addCut, evenCuts, regenerationPieces, splitFragment,
  hydraBudStage, potatoPieceSprouts, plantedPartGrows, sporeGerminates, TISSUE_CULTURE_STEPS,
  gameteChromosomes, zygoteChromosomes, chromosomesAfterGenerations, makeGamete,
  FLOWER_PARTS, pollinationPossible, pollinationKind, AFTER_FERTILISATION, SEED_PARTS, seedGerminates,
  MALE_SPERM_PATH, FERTILISATION_SITE, EGG_PATH, SPERM_PATH_FEMALE, nextOnRoute, fertilisationSiteOk,
  cycleState, nextCycleStarts, CONTRACEPTIVES, contraceptive, fertilisationPossible, methodActsAt, reducesStdSpread, STDS,
  bodyGrowthRate, reproductiveMaturity, visibleChanges, pubertyGroup, PUBERTY_CHANGES,
} from '../src/components/class10_science/biology/reproductionModel.js';

test('every Chapter 7 topic has its own lesson', () => {
  const chapter = JSON.parse(readFileSync(resolve('src/curriculum/class10/science/chapters/chapter-07.json'), 'utf8'));
  assert.deepEqual([...LESSON_TOPICS].sort(), chapter.topics.map((t) => t.topicId).sort());
  const lab = readFileSync(resolve('src/components/class10_science/biology/ReproductionLab.jsx'), 'utf8');
  for (const id of LESSON_TOPICS) assert.ok(lab.includes(`'${id}'`), `${id} is wired in the lab`);
});

test('DNA copy outcome: 0 changes identical, 1-2 a living variant, 3+ the cell dies', () => {
  assert.equal(copyOutcome(0), 'identical');
  assert.equal(copyOutcome(1), 'variant');
  assert.equal(copyOutcome(DRASTIC_CHANGES - 1), 'variant');
  assert.equal(copyOutcome(DRASTIC_CHANGES), 'dies');
});

test('perfect copying gives identical copies; copying errors give variation', () => {
  const original = makeStrand(12, 3);
  const perfect = buildLineage({ original, generations: 3, errorRate: 0 });
  assert.equal(lineageSummary(perfect).identicalToOriginal, 8);
  const sloppy = lineageSummary(buildLineage({ original, generations: 4, errorRate: 0.08 }));
  assert.ok(sloppy.mostChanged > 0);
  const copy = copyStrand(original, 0.5, makeRng(2));
  assert.ok(copy.every((b) => 'ATGC'.includes(b)));
  assert.equal(countDifferences(original, original), 0);
});

test('without variation a temperature rise wipes out the population; with variation some survive', () => {
  const same = makeBacteria({ count: 40, variation: 0 });
  const varied = makeBacteria({ count: 40, variation: 4 });
  assert.equal(surviveHeat(same, 32).filter(Boolean).length, 0);
  const alive = surviveHeat(varied, 32).filter(Boolean).length;
  assert.ok(alive > 0 && alive < 40);
  const next = regrow({ tolerances: varied, temperature: 32 });
  assert.equal(next.length, 40);
  assert.ok(next.every((t) => t >= 31.5), 'the new population is made of heat-resistant variants');
  assert.deepEqual(regrow({ tolerances: same, temperature: 32 }), []);
});

test('fission, fragmentation, regeneration and budding', () => {
  assert.equal(fissionOffspring('amoeba'), 2);
  assert.ok(fissionOffspring('plasmodium') > 2);
  assert.equal(plasmodiumNuclei(0), 1);
  assert.equal(plasmodiumNuclei(100), 16);
  assert.deepEqual(splitFragment(12, 4), [4, 8]);
  assert.equal(splitFragment(12, 1), null);
  let cuts = addCut([], 0.5); cuts = addCut(cuts, 0.52); cuts = addCut(cuts, 0.25);
  assert.deepEqual(cuts, [0.25, 0.5]);
  const pieces = regenerationPieces(evenCuts(2));
  assert.equal(pieces.length, 3);
  assert.deepEqual(pieces.map((p) => [p.regrowsHead, p.regrowsTail]), [[false, true], [true, true], [true, false]]);
  assert.equal(hydraBudStage(0), 'none');
  assert.equal(hydraBudStage(9), 'detached');
});

test('vegetative propagation and spores follow NCERT activities', () => {
  assert.equal(potatoPieceSprouts({ hasBud: true }), true);
  assert.equal(potatoPieceSprouts({ hasBud: false }), false);
  assert.equal(plantedPartGrows({ kind: 'money-plant', hasLeaf: true }, true), true);
  assert.equal(plantedPartGrows({ kind: 'money-plant', hasLeaf: false }, true), false);
  assert.equal(plantedPartGrows({ kind: 'bryophyllum' }, false), false);
  assert.equal(sporeGerminates('moist'), true);
  assert.equal(sporeGerminates('dry'), false);
  assert.match(TISSUE_CULTURE_STEPS[2], /callus/);
});

test('meiosis halves chromosomes so fertilisation restores the number', () => {
  assert.equal(gameteChromosomes(46), 23);
  assert.equal(zygoteChromosomes(23, 23), 46);
  assert.equal(chromosomesAfterGenerations(46, 3), 46);
  assert.equal(chromosomesAfterGenerations(46, 3, false), 368);
  const g = makeGamete(4, makeRng(1));
  assert.deepEqual(g.map((c) => c.pair), [0, 1, 2, 3]);
});

test('flower parts, pollination and what each part becomes', () => {
  assert.equal(FLOWER_PARTS.anther.sex, 'male');
  assert.equal(FLOWER_PARTS.stigma.sex, 'female');
  assert.equal(pollinationKind('a', 'a'), 'self');
  assert.equal(pollinationKind('a', 'b'), 'cross');
  assert.equal(pollinationPossible('self', 'unisexual-female'), false);
  assert.equal(AFTER_FERTILISATION.ovule, 'seed');
  assert.equal(AFTER_FERTILISATION.ovary, 'fruit');
  assert.equal(AFTER_FERTILISATION.zygote, 'embryo');
  assert.ok(SEED_PARTS.plumule && SEED_PARTS.radicle && SEED_PARTS.cotyledon);
  assert.equal(seedGerminates(true), true);
});

test('human reproductive routes', () => {
  assert.deepEqual(MALE_SPERM_PATH.slice(0, 2), ['testis', 'vas']);
  assert.ok(MALE_SPERM_PATH.indexOf('urethra') > MALE_SPERM_PATH.indexOf('prostate'));
  assert.deepEqual(EGG_PATH, ['ovary', 'oviduct', 'uterus']);
  assert.equal(SPERM_PATH_FEMALE.at(-1), FERTILISATION_SITE);
  assert.ok(fertilisationSiteOk('oviduct') && !fertilisationSiteOk('uterus'));
  assert.ok(nextOnRoute(EGG_PATH, 0, 'ovary'));
  assert.ok(!nextOnRoute(EGG_PATH, 0, 'uterus'));
});

test('unfertilised egg: lining thickens then breaks down as menstruation', () => {
  assert.equal(cycleState(2).phase, 'menstruation');
  assert.ok(cycleState(10).lining > cycleState(5).lining);
  assert.ok(cycleState(26).lining > 0.9);
  assert.equal(cycleState(14).egg, 'alive');
  assert.equal(cycleState(20).egg, 'gone');
  assert.match(nextCycleStarts(false), /menstruation/);
  assert.match(nextCycleStarts(true), /no menstruation/);
});

test('contraception: sites of action; only the condom is stated to reduce STD transmission', () => {
  assert.ok(methodActsAt('pill', 'ovary'));
  assert.ok(methodActsAt('copper-t', 'uterus'));
  assert.ok(methodActsAt('vas-block', 'vas'));
  assert.ok(methodActsAt('tube-block', 'oviduct'));
  assert.ok(!methodActsAt('pill', 'uterus'));
  assert.ok(reducesStdSpread('condom'));
  assert.ok(CONTRACEPTIVES.filter((m) => reducesStdSpread(m.id)).length === 1);
  assert.equal(fertilisationPossible('none'), true);
  assert.equal(fertilisationPossible('copper-t'), false);
  assert.equal(contraceptive('missing').id, 'none');
  assert.deepEqual(STDS.bacterial, ['Gonorrhoea', 'Syphilis']);
});

test('puberty: reproductive tissue matures as body growth slows', () => {
  assert.ok(bodyGrowthRate(10) > bodyGrowthRate(17));
  assert.ok(reproductiveMaturity(17) > reproductiveMaturity(10));
  assert.ok(visibleChanges(1).length === PUBERTY_CHANGES.length);
  assert.equal(visibleChanges(0).length, 0);
  assert.equal(pubertyGroup('Voice begins to crack'), 'Boys');
});
