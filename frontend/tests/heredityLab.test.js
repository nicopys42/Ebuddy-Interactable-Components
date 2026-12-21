import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRng, runLineage, countDistinctDesigns, meanPairwiseDifference, variationSpread, VARIATION_GENERATIONS,
  generateClass, tallyEarlobes, gametes, punnettSquare, phenotype, normaliseGenotype, expectedPhenotypeFractions,
  sampleOffspring, countPhenotypes, CROSSES, NCERT_DIHYBRID_COUNTS, expressHeight, simulateBirths, childFromGametes,
  turtleFemaleChance, fieldCounts, divideOrganism, mateOrganisms, founders, newVariations, isGameteOf, punnettSlotAllele,
  seedLook, makeSpermPool,
} from '../src/components/class10_science/biology/heredityModel.js';

test('seeded generator is reproducible', () => {
  const a = createRng(42); const b = createRng(42);
  for (let i = 0; i < 20; i += 1) assert.equal(a(), b());
  const values = Array.from({ length: 1000 }, createRng(7));
  assert.ok(values.every((v) => v >= 0 && v < 1));
});

test('asexual lineage follows Fig. 8.1: 1, 2, 4, 8, 16 and no change without copying errors', () => {
  const rows = runLineage({ reproduction: 'asexual', errorRate: 0, seed: 3 });
  assert.deepEqual(rows.map((row) => row.length), [1, 2, 4, 8, 16]);
  assert.equal(countDistinctDesigns(rows.at(-1)), 1);
  assert.deepEqual(runLineage({ reproduction: 'asexual', errorRate: 0.05, seed: 9 }), runLineage({ reproduction: 'asexual', errorRate: 0.05, seed: 9 }));
});

test('variations accumulate: a variation from generation g reaches at most 1/2^g of the last asexual row', () => {
  for (let seed = 1; seed <= 40; seed += 1) {
    const rows = runLineage({ reproduction: 'asexual', errorRate: 0.08, seed });
    for (const spread of variationSpread(rows.at(-1))) assert.ok(spread.fraction <= 1 / 2 ** spread.gen + 1e-9);
  }
});

test('sexual reproduction generates more diversity than asexual at the same copying error', () => {
  let asexual = 0; let sexual = 0;
  for (let seed = 1; seed <= 60; seed += 1) {
    asexual += meanPairwiseDifference(runLineage({ reproduction: 'asexual', errorRate: 0.02, seed }).at(-1));
    sexual += meanPairwiseDifference(runLineage({ reproduction: 'sexual', errorRate: 0.02, seed }).at(-1));
  }
  assert.ok(sexual > asexual * 2, `sexual ${sexual} vs asexual ${asexual}`);
  const rows = runLineage({ reproduction: 'sexual', errorRate: 0, seed: 5 });
  assert.equal(rows.length, VARIATION_GENERATIONS.sexual);
  assert.equal(rows.at(-1).length, 16);
  rows.slice(1).forEach((row) => row.forEach((child) => assert.notEqual(child.parents[0], child.parents[1])));
});

test('earlobe tally gives percentages of counted students', () => {
  const tally = tallyEarlobes({ 0: 'free', 1: 'free', 2: 'attached', 3: 'free' });
  assert.equal(tally.counted, 4);
  assert.equal(tally.freePercent, 75);
  assert.equal(tally.attachedPercent, 25);
  assert.equal(generateClass(24, 2).length, 24);
  assert.deepEqual(generateClass(24, 2), generateClass(24, 2));
});

test('monohybrid cross TT x tt gives all tall Tt, and F1 self gives 1:2:1 genotypes and 3:1 phenotypes', () => {
  const f1 = punnettSquare('TT', 'tt');
  assert.ok(f1.cells.flat().every((g) => g === 'Tt'));
  assert.equal(phenotype('Tt'), 'tall');
  assert.equal(phenotype('tt'), 'short');
  assert.equal(normaliseGenotype('tT'), 'Tt');
  const f2 = punnettSquare('Tt', 'Tt');
  const genotypes = f2.cells.flat();
  assert.deepEqual(genotypes.sort(), ['TT', 'Tt', 'Tt', 'tt']);
  assert.deepEqual(expectedPhenotypeFractions('Tt', 'Tt'), { tall: 0.75, short: 0.25 });
});

test('dihybrid cross RRyy x rrYY follows Fig. 8.5', () => {
  assert.deepEqual(gametes('RRyy'), ['Ry']);
  assert.deepEqual(gametes('rrYY'), ['rY']);
  assert.deepEqual(gametes('RrYy'), ['RY', 'Ry', 'rY', 'ry']);
  const f1 = punnettSquare(CROSSES.di.parentA, CROSSES.di.parentB).cells.flat();
  assert.deepEqual(f1, ['RrYy']);
  assert.equal(phenotype('RrYy'), 'round, yellow');
  const f2 = punnettSquare('RrYy', 'RrYy');
  assert.equal(f2.cells.flat().length, 16);
  assert.deepEqual(countPhenotypes(f2.cells.flat()), { 'round, yellow': 9, 'round, green': 3, 'wrinkled, yellow': 3, 'wrinkled, green': 1 });
  const total = Object.values(NCERT_DIHYBRID_COUNTS).reduce((a, b) => a + b, 0);
  assert.equal(total, 556);
});

test('sampled F2 converges to 3:1 and is reproducible', () => {
  const field = sampleOffspring('Tt', 'Tt', 20000, 11);
  const short = field.filter((g) => phenotype(g) === 'short').length / field.length;
  assert.ok(Math.abs(short - 0.25) < 0.015, `short fraction ${short}`);
  assert.deepEqual(sampleOffspring('Tt', 'Tt', 50, 4), sampleOffspring('Tt', 'Tt', 50, 4));
  const diField = countPhenotypes(sampleOffspring('RrYy', 'RrYy', 16000, 2));
  assert.ok(Math.abs(diField['round, yellow'] / 16000 - 9 / 16) < 0.02);
  assert.ok(Math.abs(diField['wrinkled, green'] / 16000 - 1 / 16) < 0.01);
});

test('one efficient enzyme copy makes enough hormone for a tall plant', () => {
  assert.equal(expressHeight('TT').trait, 'tall');
  assert.equal(expressHeight('Tt').trait, 'tall');
  assert.equal(expressHeight('tt').trait, 'short');
  assert.ok(expressHeight('TT').hormone > expressHeight('Tt').hormone);
  assert.ok(expressHeight('Tt').hormone > expressHeight('tt').hormone);
});

test('sex determination: mother gives X, father decides, ratio near 1:1', () => {
  assert.equal(childFromGametes('X', 'X').sex, 'girl');
  assert.equal(childFromGametes('X', 'Y').sex, 'boy');
  const tally = simulateBirths(20000, createRng(8));
  assert.equal(tally.eggs.Y, 0);
  assert.equal(tally.girls, tally.sperm.X);
  assert.ok(Math.abs(tally.girls / 20000 - 0.5) < 0.015);
  assert.ok(turtleFemaleChance(33) > 0.9 && turtleFemaleChance(25) < 0.1);
});

test('F2 field counts never use a zero or negative denominator', () => {
  const empty = fieldCounts([]);
  assert.deepEqual(empty, { grown: 0, tall: 0, short: 0, tallPercent: 0, shortPercent: 0, ratio: null });
  assert.equal(fieldCounts(undefined).grown, 0);
  const allTall = fieldCounts(['Tt', 'TT', 'Tt']);
  assert.equal(allTall.tallPercent, 100);
  assert.equal(allTall.ratio, null);
  const f = fieldCounts(['TT', 'Tt', 'Tt', 'tt', '', null]);
  assert.equal(f.grown, 4);
  assert.equal(f.tall, 3); assert.equal(f.short, 1);
  assert.equal(f.tallPercent, 75); assert.equal(f.shortPercent, 25);
  assert.equal(f.ratio, 3);
  const field = fieldCounts(sampleOffspring('Tt', 'Tt', 40, 5));
  assert.equal(field.grown, 40);
  assert.ok(field.tallPercent >= 0 && field.tallPercent <= 100 && field.shortPercent >= 0);
  assert.equal(field.tall + field.short, field.grown);
});

test('game helpers: division, mating, germ cells, Punnett slots, seed looks and sperm pool', () => {
  let id = 0; const nextId = () => { id += 1; return id; };
  const rng = createRng(3);
  const [a, b] = divideOrganism(founders('asexual')[0], 0, rng, { errorRate: 0, gen: 1, nextId });
  assert.deepEqual(a.genes, founders('asexual')[0].genes); assert.deepEqual(b.parents, [0]);
  const [p, q] = founders('sexual');
  const child = mateOrganisms(p, q, [0, 1], rng, { errorRate: 0, gen: 1, nextId });
  child.genes.forEach((gene, i) => assert.ok(gene === p.genes[i] || gene === q.genes[i]));
  const mutated = divideOrganism(founders('asexual')[0], 0, createRng(1), { errorRate: 1, gen: 2, nextId })[0];
  assert.equal(newVariations(mutated, 2).length, 5);
  assert.ok(isGameteOf('RrYy', 'rY')); assert.ok(!isGameteOf('RrYy', 'Rr')); assert.ok(!isGameteOf('RrYy', 'Yy')); assert.ok(!isGameteOf('RRyy', 'rY'));
  assert.equal(punnettSlotAllele('t', 'T', 0), 't'); assert.equal(punnettSlotAllele('t', 'T', 1), 'T');
  assert.deepEqual(seedLook('rrYy'), { round: false, yellow: true }); assert.deepEqual(seedLook('Rryy'), { round: true, yellow: false });
  const pool = makeSpermPool(8, createRng(2));
  assert.equal(pool.filter((k) => k === 'X').length, 4); assert.equal(pool.filter((k) => k === 'Y').length, 4);
});

test('lesson percentages are never NaN or negative for any partial F2 field or empty tally', () => {
  const field = sampleOffspring('Tt', 'Tt', 40, 7);
  for (let n = 0; n <= field.length; n += 1) {
    const f = fieldCounts(field.slice(0, n));
    for (const v of [f.tallPercent, f.shortPercent]) assert.ok(Number.isFinite(v) && v >= 0 && v <= 100, `n=${n} gave ${v}`);
    assert.ok(f.ratio === null || (Number.isFinite(f.ratio) && f.ratio >= 0));
    if (n > 0) assert.ok(Math.abs(f.tallPercent + f.shortPercent - 100) < 1e-9);
  }
  const empty = tallyEarlobes({});
  assert.equal(empty.freePercent, 0); assert.equal(empty.attachedPercent, 0);
  assert.equal(tallyEarlobes({ 0: 'free', 1: 'unsure' }).counted, 1);
});

test('sorting the 16 dihybrid F2 seeds by look gives 9:3:3:1 bins', () => {
  const seeds = punnettSquare('RrYy', 'RrYy').cells.flat();
  const bins = { 'round, yellow': 0, 'round, green': 0, 'wrinkled, yellow': 0, 'wrinkled, green': 0 };
  seeds.forEach((g) => { const look = seedLook(g); bins[`${look.round ? 'round' : 'wrinkled'}, ${look.yellow ? 'yellow' : 'green'}`] += 1; assert.equal(`${look.round ? 'round' : 'wrinkled'}, ${look.yellow ? 'yellow' : 'green'}`, phenotype(g)); });
  assert.deepEqual(bins, { 'round, yellow': 9, 'round, green': 3, 'wrinkled, yellow': 3, 'wrinkled, green': 1 });
  const tt = punnettSquare('Tt', 'Tt');
  tt.rows.forEach((r, i) => tt.cols.forEach((c, j) => assert.equal(normaliseGenotype(punnettSlotAllele(r, c, 0) + punnettSlotAllele(r, c, 1)), tt.cells[i][j])));
});
