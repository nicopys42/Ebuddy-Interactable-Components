// Pure science model for the Class 10 "How do Organisms Reproduce?" lab (NCERT Chapter 7).
// No React here: everything is deterministic for a given seed so it can be tested with node:test.

export const TOPIC_MODE = {
  'organism-reproduction': 'dna',
  'importance-of-variation': 'pond',
  'asexual-reproduction': 'yeast',
  fission: 'fission',
  fragmentation: 'fragment',
  regeneration: 'planaria',
  budding: 'hydra',
  'vegetative-propagation': 'vegetative',
  'spore-formation': 'spores',
  'sexual-reproduction': 'gametes',
  'why-sexual-reproduction': 'gametes',
  'sexual-reproduction-flowering-plants': 'flower',
  'human-reproduction': 'puberty',
  'male-reproductive-system': 'male',
  'female-reproductive-system': 'female',
  'unfertilised-egg': 'cycle',
  'reproductive-health': 'health',
};

/** Game levels, grouped so each topic shows the neighbouring levels as tabs. */
export const LEVEL_GROUPS = {
  copy: ['dna', 'pond'],
  asexual: ['yeast', 'fission', 'fragment', 'planaria', 'hydra', 'vegetative', 'spores'],
  sexual: ['gametes', 'flower', 'seed'],
  human: ['puberty', 'male', 'female', 'cycle', 'health'],
};

export function groupOfLevel(level) {
  return Object.keys(LEVEL_GROUPS).find((g) => LEVEL_GROUPS[g].includes(level)) || 'copy';
}

/** Small seeded random generator (mulberry32) so every run can be replayed. */
export function makeRng(seed = 1) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- 7.1 DNA copying ---------------- */

export const BASES = ['A', 'T', 'G', 'C'];
/** A copy with this many (or more) changes from its parent cannot work with the cell apparatus it inherits. */
export const DRASTIC_CHANGES = 3;

export function makeStrand(length = 10, seed = 7) {
  const rng = makeRng(seed);
  return Array.from({ length }, () => BASES[Math.floor(rng() * 4)]);
}

export function countDifferences(a, b) {
  let n = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) if (a[i] !== b[i]) n += 1;
  return n;
}

/** Copy a strand base by base. Each base is miscopied with probability errorRate (0–1). */
export function copyStrand(strand, errorRate, rng) {
  return strand.map((base) => {
    if (rng() >= errorRate) return base;
    const others = BASES.filter((b) => b !== base);
    return others[Math.floor(rng() * others.length)];
  });
}

/**
 * Build a lineage of dividing cells. Level g has 2^g slots; a slot is null when its
 * parent died. Each living cell copies its DNA twice (one copy per daughter cell).
 */
export function buildLineage({ original, generations, errorRate, seed = 11 }) {
  const rng = makeRng(seed);
  const levels = [[{ strand: original, alive: true, changesFromParent: 0, changesFromOriginal: 0 }]];
  for (let g = 1; g <= generations; g += 1) {
    const prev = levels[g - 1];
    const next = [];
    for (const parent of prev) {
      for (let k = 0; k < 2; k += 1) {
        if (!parent || !parent.alive) { next.push(null); continue; }
        const strand = copyStrand(parent.strand, errorRate, rng);
        const changesFromParent = countDifferences(parent.strand, strand);
        next.push({
          strand,
          alive: changesFromParent < DRASTIC_CHANGES,
          changesFromParent,
          changesFromOriginal: countDifferences(original, strand),
        });
      }
    }
    levels.push(next);
  }
  return levels;
}

export function lineageSummary(levels) {
  const last = levels[levels.length - 1];
  const living = last.filter((c) => c && c.alive);
  const dead = levels.flat().filter((c) => c && !c.alive).length;
  return {
    living: living.length,
    died: dead,
    identicalToOriginal: living.filter((c) => c.changesFromOriginal === 0).length,
    mostChanged: living.reduce((m, c) => Math.max(m, c.changesFromOriginal), 0),
  };
}

/* ---------------- 7.1.1 Variation and survival ---------------- */

export const BASE_HEAT_TOLERANCE = 30; // °C; bacteria from temperate water, illustrative value

/** Heat tolerance of each bacterium. variation is the spread in °C (0 = all identical). */
export function makeBacteria({ count = 40, variation = 2, seed = 3, mean = BASE_HEAT_TOLERANCE }) {
  const rng = makeRng(seed);
  return Array.from({ length: count }, () => {
    const spread = (rng() + rng() + rng() - 1.5) / 1.5; // roughly bell-shaped in -1..1
    return round1(mean + variation * spread);
  });
}

export function surviveHeat(tolerances, temperature) {
  return tolerances.map((t) => t >= temperature);
}

/** Survivors divide to refill the water. Daughters stay close to their parent (small copying variation). */
export function regrow({ tolerances, temperature, count = 40, seed = 5, copyVariation = 0.4 }) {
  const survivors = tolerances.filter((t) => t >= temperature);
  if (!survivors.length) return [];
  const rng = makeRng(seed);
  return Array.from({ length: count }, (_, i) => {
    const parent = survivors[i % survivors.length];
    return round1(parent + copyVariation * (rng() * 2 - 1));
  });
}

/* ---------------- 7.2 Asexual reproduction ---------------- */

export const ASEXUAL_ORGANISMS = {
  amoeba: { name: 'Amoeba', method: 'Binary fission', offspring: 2, plane: 'any plane' },
  leishmania: { name: 'Leishmania', method: 'Binary fission', offspring: 2, plane: 'definite plane, along the length' },
  plasmodium: { name: 'Plasmodium', method: 'Multiple fission', offspring: 16, plane: 'many daughter cells at once' },
  spirogyra: { name: 'Spirogyra', method: 'Fragmentation' },
  planaria: { name: 'Planaria', method: 'Regeneration' },
  hydra: { name: 'Hydra', method: 'Budding' },
  yeast: { name: 'Yeast', method: 'Budding' },
  bryophyllum: { name: 'Bryophyllum', method: 'Vegetative propagation' },
  potato: { name: 'Potato', method: 'Vegetative propagation' },
  tissue: { name: 'Tissue culture', method: 'Vegetative propagation (artificial)' },
  rhizopus: { name: 'Rhizopus (bread mould)', method: 'Spore formation' },
};

/** Number of daughter cells produced by one cell after fission. */
export function fissionOffspring(organism) {
  return ASEXUAL_ORGANISMS[organism]?.offspring ?? 0;
}

/** Nuclei visible inside a Plasmodium cell at progress t (0–100) before it breaks open. */
export function plasmodiumNuclei(t) {
  const divisions = Math.min(4, Math.floor(Math.max(0, t) / 17));
  return 2 ** divisions;
}

export const MIN_CUT_GAP = 0.14;

/** Add a cut (0–1 along the Planaria body). Rejects cuts too close to an end or to another cut; max 3 cuts. */
export function addCut(cuts, position, maxCuts = 3) {
  const x = Math.round(position * 100) / 100;
  if (cuts.length >= maxCuts) return cuts;
  if (x < MIN_CUT_GAP || x > 1 - MIN_CUT_GAP) return cuts;
  if (cuts.some((c) => Math.abs(c - x) < MIN_CUT_GAP)) return cuts;
  return [...cuts, x].sort((a, b) => a - b);
}

/** Even cut positions for keyboard users: n cuts split the body into n + 1 equal pieces. */
export function evenCuts(n) {
  return Array.from({ length: n }, (_, i) => Math.round(((i + 1) / (n + 1)) * 100) / 100);
}

/** Pieces of the body between cuts. Each piece grows the parts it lacks. */
export function regenerationPieces(cuts) {
  const edges = [0, ...[...cuts].sort((a, b) => a - b), 1];
  return edges.slice(0, -1).map((a, i) => {
    const b = edges[i + 1];
    return { from: a, to: b, regrowsHead: a > 0, regrowsTail: b < 1 };
  });
}

/** Activity 7.5: only potato pieces that contain a bud (notch) give rise to shoots and roots. */
export function potatoPieceSprouts(piece) {
  return Boolean(piece.hasBud);
}

/** Rhizopus spores have thick walls and begin to grow only on a moist surface. */
export function sporeGerminates(surface) {
  return surface === 'moist';
}

export const TISSUE_CULTURE_STEPS = [
  'Tissue taken from the growing tip',
  'Cells divide in an artificial medium',
  'A small group of cells forms: callus',
  'Callus moved to a medium with hormones',
  'Plantlets form',
  'Plantlets placed in soil',
];

/* ---------------- 7.3.1 Why sexual reproduction ---------------- */

/** Germ-cells made by meiosis carry half the chromosomes of a body cell. */
export function gameteChromosomes(bodyCellChromosomes, meiosis = true) {
  return meiosis ? bodyCellChromosomes / 2 : bodyCellChromosomes;
}

export function zygoteChromosomes(maleGamete, femaleGamete) {
  return maleGamete + femaleGamete;
}

/** Chromosomes in a body cell after a number of sexual generations. */
export function chromosomesAfterGenerations(bodyCellChromosomes, generations, meiosis = true) {
  let n = bodyCellChromosomes;
  for (let g = 0; g < generations; g += 1) {
    const gamete = gameteChromosomes(n, meiosis);
    n = zygoteChromosomes(gamete, gamete);
  }
  return n;
}

/** Make one gamete: from every chromosome pair, one of the two versions goes in at random. */
export function makeGamete(pairCount, rng) {
  return Array.from({ length: pairCount }, (_, pair) => ({ pair, version: rng() < 0.5 ? 0 : 1 }));
}

/* ---------------- 7.3.2 Flowering plants ---------------- */

export const FLOWER_PARTS = {
  sepal: { label: 'Sepals', sex: 'none', note: 'Green outer parts that protect the flower in the bud.' },
  petal: { label: 'Petals', sex: 'none', note: 'Coloured parts that can attract insects.' },
  anther: { label: 'Anther', sex: 'male', note: 'Part of the stamen. Makes yellowish pollen grains.' },
  filament: { label: 'Filament', sex: 'male', note: 'Stalk of the stamen that holds up the anther.' },
  stigma: { label: 'Stigma', sex: 'female', note: 'Sticky tip of the pistil. Pollen lands here.' },
  style: { label: 'Style', sex: 'female', note: 'Middle elongated part of the pistil. The pollen tube grows through it.' },
  ovary: { label: 'Ovary', sex: 'female', note: 'Swollen bottom part of the pistil. Contains ovules.' },
  ovule: { label: 'Ovule', sex: 'female', note: 'Each ovule has an egg cell (female germ-cell).' },
};

export const FLOWER_TYPES = {
  bisexual: { label: 'Bisexual (Hibiscus, mustard)', stamens: true, pistil: true },
  'unisexual-male': { label: 'Unisexual, stamens only (papaya)', stamens: true, pistil: false },
  'unisexual-female': { label: 'Unisexual, pistil only (papaya)', stamens: false, pistil: true },
};

/** Can pollen reach a stigma by this kind of pollination? */
export function pollinationPossible(kind, flowerType) {
  if (kind === 'self') return flowerType === 'bisexual';
  return true; // cross-pollination: pollen from another flower carried by wind, water or animals
}

/** What each part becomes after fertilisation (NCERT 7.3.2). */
export const AFTER_FERTILISATION = {
  zygote: 'embryo',
  ovule: 'seed',
  ovary: 'fruit',
  petal: 'may shrivel and fall off',
  sepal: 'may shrivel and fall off',
  stamen: 'may shrivel and fall off',
  style: 'may shrivel and fall off',
  stigma: 'may shrivel and fall off',
};

/* ---------------- 7.3.3 Human reproduction ---------------- */

export const MALE_PARTS = {
  testis: { label: 'Testis', note: 'Makes sperms and the hormone testosterone. Sits in the scrotum, outside the abdomen, because sperm formation needs a lower temperature.' },
  scrotum: { label: 'Scrotum', note: 'Holds the testes outside the abdominal cavity, where it is cooler.' },
  vas: { label: 'Vas deferens', note: 'Carries sperms from the testis. It unites with the tube from the urinary bladder.' },
  vesicle: { label: 'Seminal vesicle', note: 'Adds fluid that makes transport of sperms easier and gives them nutrition.' },
  prostate: { label: 'Prostate gland', note: 'Adds its secretion to the fluid carrying the sperms.' },
  bladder: { label: 'Urinary bladder', note: 'Stores urine. Its tube joins the vas deferens.' },
  urethra: { label: 'Urethra', note: 'Common passage for both sperms and urine.' },
  penis: { label: 'Penis', note: 'Organ that transfers sperms into the female body.' },
};

export const MALE_SPERM_PATH = ['testis', 'vas', 'vesicle', 'prostate', 'urethra', 'penis'];

export const FEMALE_PARTS = {
  ovary: { label: 'Ovary', note: 'Makes eggs and some hormones. One egg is released every month by one of the ovaries.' },
  oviduct: { label: 'Oviduct (fallopian tube)', note: 'Carries the egg from the ovary towards the uterus. Fertilisation happens here.' },
  uterus: { label: 'Uterus', note: 'Elastic bag-like organ where the embryo is implanted and grows.' },
  cervix: { label: 'Cervix', note: 'Opening of the uterus into the vagina.' },
  vagina: { label: 'Vagina', note: 'Passage through which sperms enter.' },
};

export const FERTILISATION_SITE = 'oviduct';

/** Stages of the journey from egg release to a nourished embryo, for progress t 0–100. */
export const FEMALE_STAGES = [
  { from: 0, id: 'release', label: 'Ovary releases an egg' },
  { from: 15, id: 'travel', label: 'Egg moves into the oviduct' },
  { from: 30, id: 'sperm', label: 'Sperms travel up to the oviduct' },
  { from: 42, id: 'zygote', label: 'Fertilisation in the oviduct: zygote' },
  { from: 50, id: 'embryo', label: 'Zygote divides: ball of cells (embryo)' },
  { from: 68, id: 'implant', label: 'Embryo implants in the uterus lining' },
  { from: 80, id: 'placenta', label: 'Placenta passes food and oxygen' },
];

export function stageAt(stages, t) {
  let current = stages[0];
  for (const s of stages) if (t >= s.from) current = s;
  return current;
}

/* ---------------- 7.3.3(c) The monthly cycle ---------------- */

export const CYCLE_DAYS = 28; // "roughly every month"
export const EGG_RELEASE_DAY = 14; // simplified: middle of the cycle

/**
 * State of the uterus lining on a given day (1–28). Day 1 is the first day of menstruation.
 * lining: 0 (thin) to 1 (thick, spongy, rich in blood).
 */
export function cycleState(day, { menstruationDays = 5, fertilised = false } = {}) {
  const d = Math.min(CYCLE_DAYS, Math.max(1, day));
  const egg = d >= EGG_RELEASE_DAY && d < EGG_RELEASE_DAY + 1 ? 'alive' : d >= EGG_RELEASE_DAY + 1 ? (fertilised ? 'zygote' : 'gone') : 'not released';
  if (d <= menstruationDays) {
    return { day: d, phase: 'menstruation', lining: round2(1 - 0.85 * (d / menstruationDays)), egg };
  }
  if (fertilised && d > EGG_RELEASE_DAY) {
    return { day: d, phase: d >= 21 ? 'implanted' : 'embryo travelling', lining: 1, egg };
  }
  const build = (d - menstruationDays) / (CYCLE_DAYS - menstruationDays);
  return { day: d, phase: 'lining thickens', lining: round2(0.15 + 0.85 * Math.min(1, build * 1.3)), egg };
}

/** What happens at the end of this cycle. */
export function nextCycleStarts(fertilised) {
  return fertilised ? 'Lining is kept to nourish the embryo: no menstruation' : 'Lining breaks down and comes out as blood and mucous: menstruation';
}

/* ---------------- 7.3.3(d) Reproductive health ---------------- */

export const CONTRACEPTIVES = [
  { id: 'none', name: 'No method', category: 'None', blocksAt: null, how: 'Sperms can reach the egg in the oviduct.', stdProtection: 'no', sideEffect: '' },
  { id: 'condom', name: 'Condom', category: 'Barrier', blocksAt: 'penis', how: 'A covering on the penis stops sperms reaching the egg.', stdProtection: 'some', sideEffect: '' },
  { id: 'vaginal', name: 'Vaginal covering', category: 'Barrier', blocksAt: 'cervix', how: 'A covering worn in the vagina stops sperms reaching the egg.', stdProtection: 'not stated', sideEffect: '' },
  { id: 'pill', name: 'Oral pills', category: 'Hormonal', blocksAt: 'ovary', how: 'Change the hormonal balance so eggs are not released.', stdProtection: 'no', sideEffect: 'Can cause side-effects because they change hormonal balance.' },
  { id: 'copper-t', name: 'Copper-T / loop', category: 'Device in uterus', blocksAt: 'uterus', how: 'Placed in the uterus to prevent pregnancy.', stdProtection: 'no', sideEffect: 'Can cause side effects due to irritation of the uterus.' },
  { id: 'vas-block', name: 'Vas deferens blocked', category: 'Surgical', blocksAt: 'vas', how: 'Sperm transfer is prevented.', stdProtection: 'no', sideEffect: 'Surgery can cause infections if not performed properly.' },
  { id: 'tube-block', name: 'Fallopian tube blocked', category: 'Surgical', blocksAt: 'oviduct', how: 'The egg cannot reach the uterus.', stdProtection: 'no', sideEffect: 'Surgery can cause infections if not performed properly.' },
];

export function contraceptive(id) {
  return CONTRACEPTIVES.find((m) => m.id === id) || CONTRACEPTIVES[0];
}

export function fertilisationPossible(id) {
  return contraceptive(id).blocksAt === null;
}

export const STDS = {
  bacterial: ['Gonorrhoea', 'Syphilis'],
  viral: ['Warts', 'HIV-AIDS'],
};

/* ---------------- Puberty (7.3.3 introduction) ---------------- */

export const TIMING_SHIFT = { early: -1.5, average: 0, late: 1.5 };

/** Relative rate of general body growth (1 = fast, 0 = stopped). Schematic, not data. */
export function bodyGrowthRate(age, timing = 'average') {
  const s = TIMING_SHIFT[timing] ?? 0;
  return round2(1 / (1 + Math.exp((age - (14.5 + s)) / 1.1)));
}

/** Relative maturity of reproductive tissue (0–1). Schematic, not data. */
export function reproductiveMaturity(age, timing = 'average') {
  const s = TIMING_SHIFT[timing] ?? 0;
  return round2(1 / (1 + Math.exp(-(age - (13.5 + s)) / 1.0)));
}

export const PUBERTY_CHANGES = [
  { group: 'Both', text: 'Hair in armpits, genital area', at: 0.25 },
  { group: 'Both', text: 'Thin hair on arms, legs, face', at: 0.35 },
  { group: 'Both', text: 'Oily skin, pimples', at: 0.45 },
  { group: 'Girls', text: 'Breast size begins to grow', at: 0.3 },
  { group: 'Girls', text: 'Menstruation begins', at: 0.55 },
  { group: 'Boys', text: 'Voice begins to crack', at: 0.45 },
  { group: 'Boys', text: 'Facial hair, slowly at first', at: 0.6 },
];

export function visibleChanges(maturity) {
  return PUBERTY_CHANGES.filter((c) => maturity >= c.at);
}

/* ---------------- Game rules that encode the science ---------------- */

/** Result of one DNA copy, from the number of changes compared with the parent copy. */
export function copyOutcome(changes) {
  if (changes === 0) return 'identical';
  return changes < DRASTIC_CHANGES ? 'variant' : 'dies';
}

/** Leishmania divides along its length (a definite plane): the halves move apart side by side. */
export function leishmaniaPullOk(dx, dy) {
  return Math.abs(dx) > 1.4 * Math.abs(dy) && Math.abs(dx) > 20;
}

/** Amoeba can split in any plane: any clear pull separates the halves. */
export function amoebaPullOk(dx, dy) {
  return Math.hypot(dx, dy) > 20;
}

export const FULL_FILAMENT = 12;
export const MIN_FRAGMENT = 2;

/** Break a Spirogyra filament of n cells after cell k. Each piece must keep at least 2 cells. */
export function splitFragment(cells, k) {
  if (k < MIN_FRAGMENT || cells - k < MIN_FRAGMENT) return null;
  return [k, cells - k];
}

/** Hydra bud stage after a number of meals (the bud grows by repeated cell division at one site). */
export const HYDRA_BUD_STAGES = ['none', 'outgrowth', 'growing', 'tentacles', 'detached'];
export function hydraBudStage(meals) {
  return HYDRA_BUD_STAGES[Math.max(0, Math.min(HYDRA_BUD_STAGES.length - 1, meals))];
}

/** Yeast buds when it has sugar to use as food (Activity 7.1). */
export function yeastBuds(food) {
  return food === 'sugar';
}

/** Vegetative propagation: what grows from a planted part, if the cotton or soil is moist. */
export function plantedPartGrows(part, moist) {
  if (!moist) return false;
  if (part.kind === 'bryophyllum') return true;
  if (part.kind === 'potato') return potatoPieceSprouts(part);
  return false;
}

/** Flower whorls from outside to centre (Fig. 7.7). */
export const FLOWER_WHORLS = ['sepal', 'petal', 'stamen', 'pistil'];
export function flowerPartFits(part, slot) {
  return FLOWER_WHORLS.includes(part) && part === slot;
}

/** Pollination by an insect: anthers first, then a stigma. Another flower = cross-pollination. */
export function pollinationKind(fromFlower, toFlower) {
  if (fromFlower == null || toFlower == null) return null;
  return fromFlower === toFlower ? 'self' : 'cross';
}

/** Germ cells get one chromosome of every pair. chromosome: { pair, version }. */
export function canAddToGerm(germ, chromosome) {
  return !germ.some((c) => c.pair === chromosome.pair);
}
export function germComplete(germ, pairCount) {
  return germ.length === pairCount && new Set(germ.map((c) => c.pair)).size === pairCount;
}

export const SEED_PARTS = {
  plumule: 'Plumule (future shoot)',
  radicle: 'Radicle (future root)',
  cotyledon: 'Cotyledon (food store)',
};

/** Activity 7.7: soaked seeds swell and open; they need water to germinate. */
export function seedGerminates(soaked) {
  return Boolean(soaked);
}

/** Sorting puberty changes. */
export function pubertyGroup(text) {
  return PUBERTY_CHANGES.find((c) => c.text === text)?.group ?? null;
}

/** Where each contraceptive method acts. */
export function methodActsAt(id, site) {
  return contraceptive(id).blocksAt === site;
}
export function reducesStdSpread(id) {
  return contraceptive(id).stdProtection === 'some';
}

/** Fertilisation can only take place in the oviduct. */
export function fertilisationSiteOk(site) {
  return site === FERTILISATION_SITE;
}

/* Path helpers for tracing a route along a duct. pts: [[x, y], ...]. */
export function pathLengths(pts) {
  const out = [0];
  for (let i = 1; i < pts.length; i += 1) out.push(out[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return out;
}
export function pointAlong(pts, cum, s) {
  const total = cum[cum.length - 1];
  const t = Math.max(0, Math.min(total, s));
  for (let i = 1; i < pts.length; i += 1) {
    if (t <= cum[i] || i === pts.length - 1) {
      const seg = cum[i] - cum[i - 1] || 1;
      const k = (t - cum[i - 1]) / seg;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    }
  }
  return pts[pts.length - 1];
}
export function nearestAlong(pts, cum, p) {
  let best = { s: 0, d: Infinity };
  for (let i = 1; i < pts.length; i += 1) {
    const [ax, ay] = pts[i - 1]; const [bx, by] = pts[i];
    const vx = bx - ax; const vy = by - ay; const len2 = vx * vx + vy * vy || 1;
    const k = Math.max(0, Math.min(1, ((p.x - ax) * vx + (p.y - ay) * vy) / len2));
    const x = ax + vx * k; const y = ay + vy * k;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < best.d) best = { s: cum[i - 1] + k * (cum[i] - cum[i - 1]), d };
  }
  return best;
}
/** Move along a route without skipping ahead: a jump larger than maxJump is refused. */
export function advanceAlong(current, candidate, maxJump = 60) {
  return candidate - current > maxJump ? current : Math.max(0, candidate);
}

/** Day (1–28) from a dial angle in degrees, 0 at the top, clockwise. */
export function dayFromAngle(deg) {
  const a = ((deg % 360) + 360) % 360;
  return Math.min(CYCLE_DAYS, Math.floor((a / 360) * CYCLE_DAYS) + 1);
}

function round1(x) { return Math.round(x * 10) / 10; }
function round2(x) { return Math.round(x * 100) / 100; }
