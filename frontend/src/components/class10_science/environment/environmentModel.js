// Pure science model for the Class 10 "Our Environment" lab (NCERT Chapter 13).
// Numbers marked "illustrative" are teaching values, not NCERT data.

/* ---------- Food chains (NCERT Fig. 13.1) and trophic levels (Fig. 13.2) ---------- */

export const ORGANISMS = {
  grass: { name: 'Grass', kind: 'producer', eats: [] },
  trees: { name: 'Trees', kind: 'producer', eats: [] },
  'aquatic-plants': { name: 'Aquatic plants', kind: 'producer', eats: [] },
  grasshopper: { name: 'Grasshopper', kind: 'herbivore', eats: ['grass'] },
  deer: { name: 'Deer', kind: 'herbivore', eats: ['grass', 'trees'] },
  goat: { name: 'Goat', kind: 'herbivore', eats: ['grass'] },
  'aquatic-insect': { name: 'Aquatic insect', kind: 'herbivore', eats: ['aquatic-plants'] },
  frog: { name: 'Frog', kind: 'carnivore', eats: ['grasshopper', 'aquatic-insect'] },
  fish: { name: 'Fish', kind: 'carnivore', eats: ['aquatic-insect'] },
  snake: { name: 'Snake', kind: 'carnivore', eats: ['frog'] },
  tiger: { name: 'Tiger', kind: 'carnivore', eats: ['deer', 'goat'] },
  crane: { name: 'Crane', kind: 'carnivore', eats: ['fish', 'frog'] },
  eagle: { name: 'Eagle', kind: 'carnivore', eats: ['snake', 'frog'] },
  human: { name: 'Human', kind: 'omnivore', eats: ['goat', 'fish'] },
};

export const NCERT_CHAINS = {
  forest: ['trees', 'deer', 'tiger'],
  grassland: ['grass', 'grasshopper', 'frog', 'snake', 'eagle'],
  pond: ['aquatic-plants', 'aquatic-insect', 'fish', 'crane'],
  exercise: ['grass', 'goat', 'human'],
};

export const TROPHIC_NAMES = ['Producers', 'Primary consumers (herbivores)', 'Secondary consumers (small carnivores)', 'Tertiary consumers (larger carnivores)', 'Fifth level'];

export function eats(predatorId, preyId) {
  return Boolean(ORGANISMS[predatorId]?.eats.includes(preyId));
}

/** Check a chain of organism ids. Returns { valid, validLength, error }. */
export function validateChain(chain) {
  if (!chain.length) return { valid: false, validLength: 0, error: 'Start with a producer.' };
  const first = ORGANISMS[chain[0]];
  if (!first || first.kind !== 'producer') return { valid: false, validLength: 0, error: `${first?.name ?? 'This'} is not a producer. A food chain starts with a green plant.` };
  for (let i = 1; i < chain.length; i += 1) {
    if (!eats(chain[i], chain[i - 1])) {
      return { valid: false, validLength: i, error: `${ORGANISMS[chain[i]].name} does not eat ${ORGANISMS[chain[i - 1]].name.toLowerCase()}.` };
    }
  }
  return { valid: true, validLength: chain.length, error: '' };
}

/* ---------- Energy flow: ~1 % of sunlight captured, ~10 % passed on (NCERT 13.1.1) ---------- */

export const NCERT_CAPTURE_PERCENT = 1;
export const NCERT_TRANSFER_PERCENT = 10;

/** Energy (kJ) available at each trophic level, level 1 = producers. */
export function energyAtLevels({ sunlightKJ, capturePercent = NCERT_CAPTURE_PERCENT, transferPercent = NCERT_TRANSFER_PERCENT, levels }) {
  const out = [];
  let energy = sunlightKJ * (capturePercent / 100);
  for (let i = 0; i < levels; i += 1) {
    out.push(energy);
    energy *= transferPercent / 100;
  }
  return out;
}

/** Share of producer energy that reaches a level (level 1 = 1). */
export function fractionOfProducerEnergy(level, transferPercent = NCERT_TRANSFER_PERCENT) {
  return (transferPercent / 100) ** (level - 1);
}

/* ---------- Food web (built from organisms in NCERT Fig. 13.3) ---------- */

export const WEB = {
  plants: { name: 'Plants', eats: [] },
  grasshopper: { name: 'Grasshopper', eats: ['plants'] },
  rabbit: { name: 'Rabbit', eats: ['plants'] },
  deer: { name: 'Deer', eats: ['plants'] },
  mouse: { name: 'Mouse', eats: ['plants'] },
  frog: { name: 'Frog', eats: ['grasshopper'] },
  snake: { name: 'Snake', eats: ['frog', 'mouse'] },
  peacock: { name: 'Peacock', eats: ['grasshopper', 'snake'] },
  fox: { name: 'Fox', eats: ['rabbit', 'mouse'] },
  eagle: { name: 'Eagle', eats: ['snake', 'rabbit', 'mouse'] },
  tiger: { name: 'Tiger', eats: ['deer'] },
};

/**
 * Remove species from the web. A consumer starves when none of its foods remain
 * (this cascades). Prey that lost a predator may increase in number.
 */
export function webAfterRemoval(removedIds, web = WEB) {
  const removed = new Set(removedIds);
  const starving = new Set();
  let changed = true;
  while (changed) {
    changed = false;
    for (const [id, sp] of Object.entries(web)) {
      if (removed.has(id) || starving.has(id) || sp.eats.length === 0) continue;
      const foodLeft = sp.eats.some((food) => !removed.has(food) && !starving.has(food));
      if (!foodLeft) { starving.add(id); changed = true; }
    }
  }
  const gone = new Set([...removed, ...starving]);
  const fewerFoods = [];
  const mayIncrease = [];
  for (const [id, sp] of Object.entries(web)) {
    if (gone.has(id)) continue;
    if (sp.eats.some((food) => gone.has(food))) fewerFoods.push(id);
    const predators = Object.entries(web).filter(([, p]) => p.eats.includes(id)).map(([pid]) => pid);
    if (predators.some((p) => gone.has(p))) mayIncrease.push(id);
  }
  return { starving: [...starving], fewerFoods, mayIncrease };
}

/* ---------- Biological magnification (illustrative multiplier) ---------- */

export const MAGNIFICATION_CHAIN = ['Water', 'Aquatic plants', 'Small fish', 'Big fish', 'Human'];

/** Concentration at each step; a non-degradable chemical is multiplied at each trophic level. */
export function magnification({ waterPpm, multiplierPerLevel, degradable = false, steps = MAGNIFICATION_CHAIN.length }) {
  return Array.from({ length: steps }, (_, i) => (degradable ? (i === 0 ? waterPpm : 0) : waterPpm * multiplierPerLevel ** i));
}

/* ---------- Ecosystem: decomposers recycle dead matter into nutrients (illustrative) ---------- */

export const ECOSYSTEMS = {
  pond: { name: 'Pond', type: 'natural', deathsPerDay: 1, feedWastePerDay: 0, decomposeRate: 0.25 },
  garden: { name: 'Garden', type: 'human-made', deathsPerDay: 1, feedWastePerDay: 0, decomposeRate: 0.25 },
  aquarium: { name: 'Aquarium', type: 'human-made', deathsPerDay: 0.5, feedWastePerDay: 0.6, decomposeRate: 0.08 },
};

/**
 * Step the ecosystem day by day. Dead remains and waste pile up; decomposers turn a share of
 * them into nutrients each day; plants use nutrients to grow.
 */
export function simulateEcosystem({ ecosystem = 'pond', days, decomposers = true, startNutrients = 20, cleanedOnDay = null }) {
  const eco = ECOSYSTEMS[ecosystem];
  let dead = 0;
  let nutrients = startNutrients;
  for (let d = 0; d < days; d += 1) {
    if (cleanedOnDay !== null && d === cleanedOnDay) dead = 0;
    dead += eco.deathsPerDay + eco.feedWastePerDay;
    if (decomposers) {
      const broken = dead * eco.decomposeRate;
      dead -= broken;
      nutrients += broken;
    }
    const uptake = Math.min(nutrients, eco.deathsPerDay);
    nutrients -= uptake;
  }
  const plantHealth = Math.max(0, Math.min(1, nutrients / startNutrients));
  return { dead, nutrients, plantHealth };
}

/* ---------- Garbage: biodegradable vs non-biodegradable (Activity 13.5) ---------- */

// daysToBreak is an illustrative order for the buried-pit activity, not NCERT data.
export const WASTE_ITEMS = [
  { id: 'peel', name: 'Vegetable peels', bio: true, daysToBreak: 30 },
  { id: 'tea', name: 'Used tea leaves', bio: true, daysToBreak: 45 },
  { id: 'food', name: 'Spoilt food', bio: true, daysToBreak: 30 },
  { id: 'leaves', name: 'Dry leaves', bio: true, daysToBreak: 90 },
  { id: 'paper', name: 'Waste paper', bio: true, daysToBreak: 75 },
  { id: 'cloth', name: 'Old cotton cloth', bio: true, daysToBreak: 150 },
  { id: 'milk', name: 'Plastic milk packet', bio: false },
  { id: 'cup', name: 'Plastic cup', bio: false },
  { id: 'strip', name: 'Medicine strip', bio: false },
  { id: 'bottle', name: 'Glass bottle', bio: false },
  { id: 'can', name: 'Metal can', bio: false },
];

/** Fraction of an item left after burial for `days` (1 = unchanged). */
export function remainingFraction(item, days) {
  if (!item.bio) return 1;
  return Math.max(0, 1 - days / item.daysToBreak);
}

export function isCorrectBin(itemId, bin) {
  const item = WASTE_ITEMS.find((w) => w.id === itemId);
  return Boolean(item) && (bin === 'bio') === item.bio;
}

/** Daily household waste (illustrative units) left for the dump under different choices. */
export const DAILY_WASTE = { kitchen: 4, plasticBags: 2, bottlesCans: 2, paper: 2 };

export function wasteToDump({ clothBag = false, compost = false, recycle = false } = {}) {
  const parts = {
    kitchen: compost ? 0 : DAILY_WASTE.kitchen,
    plasticBags: clothBag ? 0 : DAILY_WASTE.plasticBags,
    bottlesCans: recycle ? 0 : DAILY_WASTE.bottlesCans,
    paper: recycle ? 0 : DAILY_WASTE.paper,
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  const nonBio = parts.plasticBags + parts.bottlesCans;
  return { parts, total, nonBio };
}

/* ---------- Ozone layer (illustrative) ---------- */

// UV formation of ozone, as in NCERT: O2 --UV--> O + O ; O + O2 -> O3
export const OZONE_REACTIONS = [
  { reactants: ['O2'], products: ['O', 'O'], text: 'O₂ → O + O (UV)' },
  { reactants: ['O', 'O2'], products: ['O3'], text: 'O + O₂ → O₃' },
];

/** Count atoms of each element in a list of formulas like 'O2', 'O', 'O3'. */
export function countAtoms(formulas) {
  const counts = {};
  for (const f of formulas) {
    for (const [, el, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) counts[el] = (counts[el] || 0) + (n ? Number(n) : 1);
  }
  return counts;
}

/** Relative ozone left (0..1) for a CFC level 0..100 (illustrative curve). */
export function ozoneFraction(cfcLevel, layerPresent = true) {
  if (!layerPresent) return 0;
  return 1 / (1 + 0.02 * Math.max(0, cfcLevel));
}

/** Relative UV reaching the ground (0..100). With the full layer most harmful UV is absorbed. */
export function uvAtGround(ozone) {
  const absorbedByFullLayer = 0.97;
  return Math.round(100 * (1 - absorbedByFullLayer * ozone));
}

/* ---------- Lesson helpers ---------- */

// A small grassland web made from the organisms in the grassland food chain (Fig. 13.1 b)
// plus one more plant eater (a mouse), in the style of Fig. 13.3.
export const GRASSLAND_WEB = {
  grass: { name: 'Grass', eats: [] },
  grasshopper: { name: 'Grasshopper', eats: ['grass'] },
  mouse: { name: 'Mouse', eats: ['grass'] },
  frog: { name: 'Frog', eats: ['grasshopper'] },
  snake: { name: 'Snake', eats: ['frog', 'mouse'] },
  eagle: { name: 'Eagle', eats: ['snake', 'mouse'] },
};

/** Trophic level (1 = producer) of each organism in a straight food chain. */
export function trophicLevels(chain) {
  return chain.map((id, i) => ({ id, level: i + 1, name: TROPHIC_NAMES[i] }));
}

// Biotic = living parts; abiotic = physical factors (NCERT 13.1).
export const ECOSYSTEM_FACTORS = {
  plants: 'biotic', animals: 'biotic', fish: 'biotic', birds: 'biotic', insects: 'biotic', bacteria: 'biotic', fungi: 'biotic',
  water: 'abiotic', sunlight: 'abiotic', soil: 'abiotic', air: 'abiotic', temperature: 'abiotic', rainfall: 'abiotic', minerals: 'abiotic', rocks: 'abiotic',
};

export function isBiotic(factor) {
  return ECOSYSTEM_FACTORS[factor] === 'biotic';
}
