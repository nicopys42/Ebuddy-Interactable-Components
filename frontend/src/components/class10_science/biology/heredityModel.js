// Pure science model for the Class 10 Heredity lab (NCERT Chapter 8).
// No React here: everything is deterministic given a seed so it can be tested.

/** Small seeded pseudo-random generator (mulberry32). Returns a function giving 0 <= x < 1. */
export function createRng(seed = 1) {
  let state = (Number(seed) >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* 8.1 Accumulation of variation                                       */
/* ------------------------------------------------------------------ */

// Visible body-design genes of the model organism. Variant 0 is the founder's design.
export const BODY_GENES = [
  { key: 'colour', label: 'body colour', variants: 4 },
  { key: 'spots', label: 'spots', variants: 4 },
  { key: 'antenna', label: 'feeler length', variants: 3 },
  { key: 'size', label: 'body size', variants: 3 },
  { key: 'legs', label: 'leg length', variants: 3 },
];

export const VARIATION_GENERATIONS = { asexual: 5, sexual: 4 };

function founderGenes(values, origin) {
  return values.map((value) => ({ value, origin: value === 0 ? 'base' : origin, gen: 0 }));
}

function copyWithErrors(genes, rng, errorRate, gen, nextId) {
  return genes.map((gene, index) => {
    if (rng() >= errorRate) return gene;
    const count = BODY_GENES[index].variants;
    const shift = 1 + Math.floor(rng() * (count - 1));
    return { value: (gene.value + shift) % count, origin: `v${nextId()}`, gen };
  });
}

/** Founders of a lineage: one individual for asexual, two slightly different parents for sexual. */
export function founders(reproduction = 'asexual') {
  if (reproduction === 'asexual') return [{ genes: founderGenes([0, 0, 0, 0, 0], 'base'), parents: [] }];
  return [
    { genes: founderGenes([0, 1, 0, 1, 0], 'A'), parents: [] },
    { genes: founderGenes([1, 0, 1, 0, 1], 'B'), parents: [] },
  ];
}

/** Asexual division: one parent gives two offspring, each a copy of its DNA with small copying errors. */
export function divideOrganism(parent, parentIndex, rng, { errorRate = 0.02, gen = 1, nextId }) {
  return [0, 1].map(() => ({ genes: copyWithErrors(parent.genes, rng, errorRate, gen, nextId), parents: [parentIndex] }));
}

/** Sexual reproduction: the child takes each gene from one of the two parents, then copying errors apply. */
export function mateOrganisms(a, b, parentIndices, rng, { errorRate = 0.02, gen = 1, nextId }) {
  const mixed = a.genes.map((gene, index) => (rng() < 0.5 ? gene : b.genes[index]));
  return { genes: copyWithErrors(mixed, rng, errorRate, gen, nextId), parents: parentIndices };
}

/** Genes in this individual that changed by a copying error in its own generation. */
export function newVariations(individual, gen) {
  return individual.genes.map((gene, index) => ({ gene, index })).filter(({ gene }) => gene.gen === gen && gen > 0)
    .map(({ index }) => BODY_GENES[index].label);
}

/**
 * Builds generation rows like NCERT Fig. 8.1.
 * Asexual: one founder divides; each individual gives two, copying its DNA with small errors.
 * Sexual: two slightly different founders; every child takes each gene from one of two parents,
 * then the same small copying errors apply.
 */
export function runLineage({ reproduction = 'asexual', errorRate = 0.02, seed = 1 } = {}) {
  const rng = createRng(seed);
  let counter = 0;
  const nextId = () => { counter += 1; return counter; };
  const rows = [founders(reproduction)];
  const generations = VARIATION_GENERATIONS[reproduction === 'asexual' ? 'asexual' : 'sexual'];
  for (let gen = 1; gen < generations; gen += 1) {
    const previous = rows[gen - 1];
    const row = [];
    if (reproduction === 'asexual') {
      previous.forEach((parent, parentIndex) => row.push(...divideOrganism(parent, parentIndex, rng, { errorRate, gen, nextId })));
    } else {
      for (let i = 0; i < previous.length * 2; i += 1) {
        const a = Math.floor(rng() * previous.length);
        let b = Math.floor(rng() * (previous.length - 1));
        if (b >= a) b += 1;
        row.push(mateOrganisms(previous[a], previous[b], [a, b], rng, { errorRate, gen, nextId }));
      }
    }
    rows.push(row);
  }
  return rows;
}

export function designKey(individual) { return individual.genes.map((gene) => gene.value).join(''); }

export function countDistinctDesigns(row) { return new Set(row.map(designKey)).size; }

/** Average number of body-design genes that differ between all pairs in a row. */
export function meanPairwiseDifference(row) {
  if (row.length < 2) return 0;
  let total = 0; let pairs = 0;
  for (let i = 0; i < row.length; i += 1) {
    for (let j = i + 1; j < row.length; j += 1) {
      total += row[i].genes.reduce((sum, gene, g) => sum + (gene.value !== row[j].genes[g].value ? 1 : 0), 0);
      pairs += 1;
    }
  }
  return total / pairs;
}

/** New variations (copying errors) present in a row, most widespread first. */
export function variationSpread(row) {
  const map = new Map();
  row.forEach((individual) => individual.genes.forEach((gene, index) => {
    if (gene.gen < 1) return;
    const entry = map.get(gene.origin) || { origin: gene.origin, gen: gene.gen, gene: BODY_GENES[index].label, carriers: 0 };
    entry.carriers += 1;
    map.set(gene.origin, entry);
  }));
  return [...map.values()]
    .map((entry) => ({ ...entry, fraction: entry.carriers / row.length }))
    .sort((a, b) => b.carriers - a.carriers || a.gen - b.gen);
}

/* ------------------------------------------------------------------ */
/* 8.2.1 Earlobes (Activity 8.1)                                       */
/* ------------------------------------------------------------------ */

/** A made-up class for the tally activity. This is sample data, not a population statistic. */
export function generateClass(size = 24, seed = 1) {
  const rng = createRng(seed * 7919 + 3);
  return Array.from({ length: size }, () => (rng() < 0.6 ? 'free' : 'attached'));
}

export function tallyEarlobes(marks) {
  const values = Object.values(marks).filter((mark) => mark === 'free' || mark === 'attached');
  const free = values.filter((mark) => mark === 'free').length;
  const attached = values.length - free;
  const pct = (count) => (values.length ? (100 * count) / values.length : 0);
  return { counted: values.length, free, attached, freePercent: pct(free), attachedPercent: pct(attached) };
}

/* ------------------------------------------------------------------ */
/* 8.2.2 Mendel's crosses                                              */
/* ------------------------------------------------------------------ */

export const TRAITS = {
  T: { gene: 'plant height', dominant: 'tall', recessive: 'short' },
  R: { gene: 'seed shape', dominant: 'round', recessive: 'wrinkled' },
  Y: { gene: 'seed colour', dominant: 'yellow', recessive: 'green' },
};

/** Split a genotype such as 'RrYy' into allele pairs ['Rr', 'Yy']. */
export function genePairs(genotype) {
  const pairs = [];
  for (let i = 0; i < genotype.length; i += 2) pairs.push(genotype.slice(i, i + 2));
  return pairs;
}

/** Write each pair with the dominant (capital) allele first: 'tT' -> 'Tt'. */
export function normaliseGenotype(genotype) {
  return genePairs(genotype).map((pair) => [...pair].sort((a, b) => (a === a.toUpperCase() ? 0 : 1) - (b === b.toUpperCase() ? 0 : 1)).join('')).join('');
}

/** Germ cells take one allele of every pair, independently (Fig. 8.5). */
export function gametes(genotype) {
  return genePairs(genotype).reduce((combos, pair) => {
    const options = [...new Set(pair.split(''))];
    return combos.flatMap((combo) => options.map((allele) => combo + allele));
  }, ['']).filter((value, index, list) => list.indexOf(value) === index);
}

/** Every gamete slot (with repeats) so that Tt gives ['T','t'] and TT gives ['T','T']. */
export function gameteSlots(genotype) {
  return genePairs(genotype).reduce((combos, pair) => combos.flatMap((combo) => pair.split('').map((allele) => combo + allele)), ['']);
}

/** True when a germ-cell token carries exactly one allele of every gene pair of the parent. */
export function isGameteOf(genotype, token) {
  const pairs = genePairs(genotype);
  if (token.length !== pairs.length) return false;
  return pairs.every((pair, index) => pair.includes(token[index]));
}

/** Allele that belongs in one slot of a Punnett cell: slot 0 comes from the row (egg), slot 1 from the column (pollen). */
export function punnettSlotAllele(rowGamete, colGamete, slot) {
  return slot === 0 ? rowGamete : colGamete;
}

export function fertilise(eggGamete, pollenGamete) {
  let genotype = '';
  for (let i = 0; i < eggGamete.length; i += 1) genotype += eggGamete[i] + pollenGamete[i];
  return normaliseGenotype(genotype);
}

export function phenotype(genotype) {
  return genePairs(genotype).map((pair) => {
    const trait = TRAITS[pair[0].toUpperCase()];
    return pair.includes(pair[0].toUpperCase()) ? trait.dominant : trait.recessive;
  }).join(', ');
}

/** What a seed looks like: dominant R gives round, dominant Y gives yellow. */
export function seedLook(genotype) {
  return { round: genotype.includes('R'), yellow: genotype.includes('Y') };
}

/** Punnett square: rows are one parent's gametes, columns the other's. */
export function punnettSquare(parentA, parentB) {
  const rows = gametes(parentA);
  const cols = gametes(parentB);
  return { rows, cols, cells: rows.map((r) => cols.map((c) => fertilise(r, c))) };
}

export function countPhenotypes(genotypes) {
  const counts = {};
  genotypes.forEach((genotype) => { const p = phenotype(genotype); counts[p] = (counts[p] || 0) + 1; });
  return counts;
}

/**
 * Counts of a grown field of plants (monohybrid height). Percentages come only from plants actually
 * grown, so the denominator is never zero or negative. ratio is tall per short (null with no short plants).
 */
export function fieldCounts(genotypes = []) {
  const list = Array.isArray(genotypes) ? genotypes.filter((g) => typeof g === 'string' && g.length > 0) : [];
  const grown = list.length;
  const tall = list.filter((g) => phenotype(g) === 'tall').length;
  const short = grown - tall;
  const pct = (n) => (grown > 0 ? (100 * n) / grown : 0);
  return { grown, tall, short, tallPercent: pct(tall), shortPercent: pct(short), ratio: short > 0 ? tall / short : null };
}

/** Phenotype ratio implied by equally likely gamete combinations. */
export function expectedPhenotypeFractions(parentA, parentB) {
  const a = gameteSlots(parentA); const b = gameteSlots(parentB);
  const all = a.flatMap((x) => b.map((y) => fertilise(x, y)));
  const counts = countPhenotypes(all);
  return Object.fromEntries(Object.entries(counts).map(([key, value]) => [key, value / all.length]));
}

/** Grow n offspring by random fertilisation. Seeded so the same seed gives the same field. */
export function sampleOffspring(parentA, parentB, n, seed = 1) {
  const rng = createRng(seed);
  const a = gameteSlots(parentA); const b = gameteSlots(parentB);
  const offspring = [];
  for (let i = 0; i < n; i += 1) offspring.push(fertilise(a[Math.floor(rng() * a.length)], b[Math.floor(rng() * b.length)]));
  return offspring;
}

export const CROSSES = {
  mono: { parentA: 'TT', parentB: 'tt', order: ['tall', 'short'] },
  // NCERT Fig. 8.4 / 8.5: round green RRyy x wrinkled yellow rrYY.
  di: { parentA: 'RRyy', parentB: 'rrYY', order: ['round, yellow', 'round, green', 'wrinkled, yellow', 'wrinkled, green'] },
};

// Mendel's counted F2 seeds as printed in NCERT Fig. 8.5.
export const NCERT_DIHYBRID_COUNTS = { 'round, yellow': 315, 'round, green': 108, 'wrinkled, yellow': 101, 'wrinkled, green': 32 };

/* ------------------------------------------------------------------ */
/* 8.2.3 Gene -> enzyme -> hormone -> height                           */
/* ------------------------------------------------------------------ */

export const ENZYME_OUTPUT = { T: 50, t: 5 }; // hormone units made by one gene copy's enzyme (model values)
export const TALL_THRESHOLD = 40; // hormone units needed for full growth (model value)

export function expressHeight(genotype) {
  const alleles = genotype.split('');
  const efficient = alleles.filter((allele) => allele === 'T').length;
  const hormone = alleles.reduce((sum, allele) => sum + ENZYME_OUTPUT[allele], 0);
  const growth = Math.min(1, hormone / TALL_THRESHOLD); // growth response saturates
  return { efficient, altered: alleles.length - efficient, hormone, growth, trait: growth >= 1 ? 'tall' : 'short' };
}

/* ------------------------------------------------------------------ */
/* 8.2.4 Sex determination                                             */
/* ------------------------------------------------------------------ */

export const MOTHER = 'XX';
export const FATHER = 'XY';

export function childFromGametes(egg, sperm) {
  const chromosomes = [egg, sperm].sort().join('');
  return { chromosomes, sex: chromosomes === 'XX' ? 'girl' : 'boy' };
}

/** Sperm made by the father (XY): half carry X and half carry Y, in random order. */
export function makeSpermPool(n, rng) {
  const pool = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 'X' : 'Y'));
  for (let i = pool.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool;
}

/** Each birth: the egg always carries X; the sperm carries X or Y with equal chance. */
export function simulateBirths(n, rng) {
  const tally = { girls: 0, boys: 0, eggs: { X: 0, Y: 0 }, sperm: { X: 0, Y: 0 } };
  for (let i = 0; i < n; i += 1) {
    const egg = MOTHER[Math.floor(rng() * 2)];
    const sperm = FATHER[Math.floor(rng() * 2)];
    tally.eggs[egg] += 1; tally.sperm[sperm] += 1;
    if (childFromGametes(egg, sperm).sex === 'girl') tally.girls += 1; else tally.boys += 1;
  }
  return tally;
}

/**
 * Temperature-dependent sex in eggs of many turtles (illustrative model, not NCERT data):
 * warmer nests give more females, with an even split near 29 °C.
 */
export function turtleFemaleChance(temperatureC) {
  return 1 / (1 + Math.exp(-1.6 * (temperatureC - 29)));
}
