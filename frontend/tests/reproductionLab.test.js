import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  TOPIC_MODE, makeRng, makeStrand, copyStrand, countDifferences, buildLineage, lineageSummary, DRASTIC_CHANGES,
  makeBacteria, surviveHeat, regrow, fissionOffspring, plasmodiumNuclei, addCut, evenCuts, regenerationPieces,
  potatoPieceSprouts, sporeGerminates, gameteChromosomes, zygoteChromosomes, chromosomesAfterGenerations, makeGamete,
  FLOWER_PARTS, pollinationPossible, AFTER_FERTILISATION, MALE_SPERM_PATH, FERTILISATION_SITE, cycleState, nextCycleStarts,
  CONTRACEPTIVES, contraceptive, fertilisationPossible, STDS, bodyGrowthRate, reproductiveMaturity, visibleChanges,
} from '../src/components/class10_science/biology/reproductionModel.js';

test('every Chapter 7 topic maps to a lab mode', () => {
  const chapter = JSON.parse(readFileSync(resolve('src/curriculum/class10/science/chapters/chapter-07.json'), 'utf8'));
  for (const topic of chapter.topics) assert.ok(TOPIC_MODE[topic.topicId], `${topic.topicId} has a mode`);
});

test('perfect DNA copying gives identical copies; copying errors give variation', () => {
  const original = makeStrand(10, 7);
  const exact = buildLineage({ original, generations: 3, errorRate: 0, seed: 2 });
  assert.equal(exact[3].length, 8);
  assert.ok(exact[3].every((c) => c.alive && countDifferences(c.strand, original) === 0));
  const varied = buildLineage({ original, generations: 3, errorRate: 0.08, seed: 2 });
  const summary = lineageSummary(varied);
  assert.ok(summary.mostChanged > 0, 'some variation accumulates');
});

test('copies that change drastically die and do not divide', () => {
  const original = makeStrand(10, 7);
  const levels = buildLineage({ original, generations: 3, errorRate: 0.4, seed: 9 });
  for (let g = 1; g < levels.length; g += 1) {
    levels[g].forEach((cell, i) => {
      const parent = levels[g - 1][Math.floor(i / 2)];
      if (!parent || !parent.alive) assert.equal(cell, null);
      if (cell) assert.equal(cell.alive, cell.changesFromParent < DRASTIC_CHANGES);
    });
  }
  assert.ok(lineageSummary(levels).died > 0);
});

test('copyStrand only substitutes real bases', () => {
  const copy = copyStrand(['A', 'T', 'G', 'C'], 1, makeRng(4));
  assert.equal(countDifferences(copy, ['A', 'T', 'G', 'C']), 4);
  assert.ok(copy.every((b) => 'ATGC'.includes(b)));
});

test('without variation a temperature rise wipes out the population; with variation some survive', () => {
  const uniform = makeBacteria({ variation: 0 });
  assert.equal(surviveHeat(uniform, 32).filter(Boolean).length, 0);
  const varied = makeBacteria({ variation: 4 });
  const alive = surviveHeat(varied, 32).filter(Boolean).length;
  assert.ok(alive > 0 && alive < varied.length);
  const next = regrow({ tolerances: varied, temperature: 32 });
  assert.equal(next.length, 40);
  const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
  assert.ok(mean(next) > mean(varied), 'heat-resistant variants grow further');
});

test('binary fission gives two cells, multiple fission gives many', () => {
  assert.equal(fissionOffspring('amoeba'), 2);
  assert.equal(fissionOffspring('leishmania'), 2);
  assert.ok(fissionOffspring('plasmodium') > 2);
  assert.equal(plasmodiumNuclei(0), 1);
  assert.equal(plasmodiumNuclei(100), 16);
});

test('Planaria cuts make n + 1 pieces and each piece regrows what it lacks', () => {
  let cuts = addCut([], 0.5);
  cuts = addCut(cuts, 0.52); // too close, ignored
  cuts = addCut(cuts, 0.25);
  assert.deepEqual(cuts, [0.25, 0.5]);
  const pieces = regenerationPieces(cuts);
  assert.equal(pieces.length, 3);
  assert.deepEqual(pieces.map((p) => [p.regrowsHead, p.regrowsTail]), [[false, true], [true, true], [true, false]]);
  assert.equal(regenerationPieces(evenCuts(3)).length, 4);
});

test('vegetative propagation and spores follow NCERT activities', () => {
  assert.equal(potatoPieceSprouts({ hasBud: true }), true);
  assert.equal(potatoPieceSprouts({ hasBud: false }), false);
  assert.equal(sporeGerminates('moist'), true);
  assert.equal(sporeGerminates('dry'), false);
});

test('meiosis halves chromosomes so fertilisation restores the number', () => {
  assert.equal(gameteChromosomes(46), 23);
  assert.equal(zygoteChromosomes(23, 23), 46);
  assert.equal(chromosomesAfterGenerations(46, 5, true), 46);
  assert.equal(chromosomesAfterGenerations(46, 1, false), 92);
  assert.equal(chromosomesAfterGenerations(46, 3, false), 368);
  const gamete = makeGamete(23, makeRng(1));
  assert.equal(gamete.length, 23);
  assert.deepEqual(gamete.map((c) => c.pair), [...Array(23).keys()]);
});

test('flower parts, pollination and fates match NCERT', () => {
  assert.equal(FLOWER_PARTS.anther.sex, 'male');
  for (const part of ['stigma', 'style', 'ovary']) assert.equal(FLOWER_PARTS[part].sex, 'female');
  assert.equal(pollinationPossible('self', 'bisexual'), true);
  assert.equal(pollinationPossible('self', 'unisexual-female'), false);
  assert.equal(pollinationPossible('cross', 'unisexual-female'), true);
  assert.equal(AFTER_FERTILISATION.ovule, 'seed');
  assert.equal(AFTER_FERTILISATION.ovary, 'fruit');
});

test('human reproductive paths', () => {
  assert.equal(MALE_SPERM_PATH[0], 'testis');
  assert.ok(MALE_SPERM_PATH.indexOf('vas') < MALE_SPERM_PATH.indexOf('urethra'));
  assert.equal(FERTILISATION_SITE, 'oviduct');
});

test('unfertilised egg: lining thickens then breaks down as menstruation', () => {
  assert.equal(cycleState(2).phase, 'menstruation');
  assert.ok(cycleState(25).lining > cycleState(8).lining);
  assert.equal(cycleState(14).egg, 'alive');
  assert.equal(cycleState(16).egg, 'gone');
  assert.equal(cycleState(8, { menstruationDays: 8 }).phase, 'menstruation');
  assert.equal(cycleState(25, { fertilised: true }).lining, 1);
  assert.match(nextCycleStarts(false), /menstruation/);
});

test('contraception: only the condom is stated to reduce STD transmission; copper-T does not', () => {
  const protecting = CONTRACEPTIVES.filter((m) => m.stdProtection === 'some').map((m) => m.id);
  assert.deepEqual(protecting, ['condom']);
  assert.equal(contraceptive('copper-t').stdProtection, 'no');
  assert.equal(contraceptive('pill').category, 'Hormonal');
  assert.equal(fertilisationPossible('none'), true);
  for (const m of CONTRACEPTIVES.filter((x) => x.id !== 'none')) assert.equal(fertilisationPossible(m.id), false);
  assert.deepEqual(STDS.bacterial, ['Gonorrhoea', 'Syphilis']);
  assert.deepEqual(STDS.viral, ['Warts', 'HIV-AIDS']);
});

test('puberty: reproductive tissue matures as body growth slows', () => {
  assert.ok(bodyGrowthRate(10) > bodyGrowthRate(17));
  assert.ok(reproductiveMaturity(17) > reproductiveMaturity(10));
  assert.ok(reproductiveMaturity(13, 'early') > reproductiveMaturity(13, 'late'));
  assert.ok(visibleChanges(0.1).length < visibleChanges(0.9).length);
});
