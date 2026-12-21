// Pure science model for the Class 10 "Life Processes" lab (NCERT Science X, Chapter 5).
// Everything here is plain data and arithmetic so it can be tested with node:test.

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

// ---------- Chemistry helpers ----------

export function parseFormula(formula) {
  const counts = {};
  const re = /([A-Z][a-z]?)(\d*)/g;
  let match;
  while ((match = re.exec(formula))) {
    if (!match[1]) continue;
    counts[match[1]] = (counts[match[1]] || 0) + (match[2] ? Number(match[2]) : 1);
  }
  return counts;
}

export function countAtoms(side) {
  const total = {};
  for (const { formula, coefficient } of side) {
    for (const [element, n] of Object.entries(parseFormula(formula))) total[element] = (total[element] || 0) + n * coefficient;
  }
  return total;
}

export function isBalanced(equation) {
  const left = countAtoms(equation.reactants);
  const right = countAtoms(equation.products);
  const elements = new Set([...Object.keys(left), ...Object.keys(right)]);
  return [...elements].every((element) => left[element] === right[element]);
}

// NCERT p. 82: 6CO2 + 12H2O --(chlorophyll, sunlight)--> C6H12O6 + 6O2 + 6H2O
export const PHOTOSYNTHESIS_EQUATION = {
  reactants: [{ formula: 'CO2', coefficient: 6 }, { formula: 'H2O', coefficient: 12 }],
  products: [{ formula: 'C6H12O6', coefficient: 1 }, { formula: 'O2', coefficient: 6 }, { formula: 'H2O', coefficient: 6 }],
  conditions: ['chlorophyll', 'sunlight'],
};

// ---------- 5.1 Why diffusion is not enough ----------

/**
 * A square body `layers` cells thick. Oxygen diffuses in from the surface and reaches
 * only `reach` layers deep. With a transport system every cell is supplied.
 */
export function diffusionSupply({ layers, reach = 2, transport = false }) {
  const size = Math.max(1, Math.round(layers));
  let supplied = 0;
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const depth = Math.min(row, col, size - 1 - row, size - 1 - col) + 1;
      if (transport || depth <= reach) supplied += 1;
    }
  }
  const total = size * size;
  return { total, supplied, starved: total - supplied, fraction: supplied / total };
}

export function cellDepth(row, col, size) {
  return Math.min(row, col, size - 1 - row, size - 1 - col) + 1;
}

// ---------- 5.2.1 Photosynthesis ----------

/** Guard cells swell when water flows in and the pore opens; the plant closes pores when it does not need CO2 (dark). */
export function stomatalOpening({ water, light }) {
  const turgor = clamp((water - 20) / 60);
  const needCO2 = light > 5 ? 1 : 0.1;
  return clamp(turgor * needCO2);
}

/**
 * Rate of photosynthesis (0–100) limited by the factor in shortest supply.
 * light, co2, water are 0–100. chlorophyll: whether the leaf area has chlorophyll.
 */
export function photosynthesisRate({ light, co2, water, chlorophyll = true }) {
  if (!chlorophyll) return { rate: 0, limiting: 'chlorophyll', opening: stomatalOpening({ water, light }) };
  const opening = stomatalOpening({ water, light });
  const co2In = co2 * (0.25 + 0.75 * opening);
  const factors = { light, 'carbon dioxide': co2In, water };
  let limiting = 'light';
  for (const [name, value] of Object.entries(factors)) if (value < factors[limiting]) limiting = name;
  return { rate: Math.round(clamp(factors[limiting] / 100) * 100), limiting, opening };
}

/**
 * Iodine test result for one part of a leaf (Activities 5.1 and 5.2).
 * Starch forms only where chlorophyll, light and carbon dioxide were all present after destarching.
 */
export function iodineResult({ destarched, lightHours, chlorophyll, co2Available }) {
  const madeStarch = chlorophyll && co2Available && lightHours > 0;
  const hasStarch = madeStarch || !destarched;
  return hasStarch ? 'blue-black' : 'brown';
}

// ---------- 5.2.2–5.2.3 Heterotrophic nutrition ----------

export const HETEROTROPHS = {
  amoeba: { name: 'Amoeba', strategy: 'Takes in whole food', intake: 'Pseudopodia (temporary finger-like extensions) fuse over the food particle to form a food vacuole.', digestion: 'inside the food vacuole' },
  paramoecium: { name: 'Paramoecium', strategy: 'Takes in whole food', intake: 'Cilia over the whole surface move food to one specific spot.', digestion: 'inside the cell' },
  mould: { name: 'Bread mould', strategy: 'Breaks down food outside the body', intake: 'Food is broken down outside the body and then absorbed.', digestion: 'outside the body' },
  cuscuta: { name: 'Cuscuta (amar-bel)', strategy: 'Parasitic', intake: 'Takes nutrition from the host plant without killing it.', digestion: 'from the host' },
};

/** Amoeba feeding stages over one cycle; phase is 0–1. */
export const AMOEBA_STAGES = ['Pseudopodia extend', 'Pseudopodia fuse: food vacuole', 'Digestion in vacuole', 'Simple substances diffuse into cytoplasm', 'Undigested material thrown out'];
export function amoebaStage(phase) {
  const p = ((phase % 1) + 1) % 1;
  return Math.min(AMOEBA_STAGES.length - 1, Math.floor(p * AMOEBA_STAGES.length));
}

// ---------- 5.2.4 Human digestion ----------

export const DIGESTIVE_STAGES = [
  { id: 'mouth', organ: 'Mouth', juice: 'Saliva (salivary glands)', agents: ['Salivary amylase'], action: 'Teeth crush food; tongue mixes it with saliva. Salivary amylase breaks starch into simple sugar.' },
  { id: 'oesophagus', organ: 'Oesophagus', juice: 'None', agents: ['Peristalsis'], action: 'Rhythmic muscle contractions push the food to the stomach.' },
  { id: 'stomach', organ: 'Stomach', juice: 'Gastric juice (gastric glands)', agents: ['Hydrochloric acid', 'Pepsin', 'Mucus'], action: 'HCl makes the medium acidic for pepsin; pepsin digests protein; mucus protects the stomach lining.' },
  { id: 'small-intestine', organ: 'Small intestine', juice: 'Bile (liver), pancreatic juice, intestinal juice', agents: ['Bile salts', 'Trypsin', 'Lipase', 'Intestinal juice'], action: 'Bile makes food alkaline and emulsifies fat; trypsin digests protein; lipase digests fat; intestinal juice completes digestion.' },
  { id: 'villi', organ: 'Villi (small intestine)', juice: 'None', agents: ['Villi'], action: 'Finger-like villi increase surface area; blood vessels absorb the digested food.' },
  { id: 'large-intestine', organ: 'Large intestine', juice: 'None', agents: ['Water absorption'], action: 'The wall absorbs more water; waste leaves via the anus, regulated by the anal sphincter.' },
];

/**
 * Nutrient state after food has passed through stage index `upTo` (inclusive).
 * Each value: 'complex' | 'partly' | 'emulsified' | simple product | 'absorbed'.
 */
export function nutrientsAfter(upTo) {
  const state = { carbohydrate: 'starch', protein: 'protein', fat: 'large fat globules', medium: 'neutral', water: 'in food' };
  if (upTo >= 0) state.carbohydrate = 'starch + simple sugar';
  if (upTo >= 2) { state.protein = 'partly digested protein'; state.medium = 'acidic'; }
  if (upTo >= 3) {
    state.medium = 'alkaline';
    state.fat = 'fatty acids + glycerol';
    state.protein = 'amino acids';
    state.carbohydrate = 'glucose';
  }
  if (upTo >= 4) { state.carbohydrate = 'glucose absorbed'; state.protein = 'amino acids absorbed'; state.fat = 'fatty acids + glycerol absorbed'; }
  if (upTo >= 5) state.water = 'water absorbed';
  return state;
}

// ---------- 5.3 Respiration ----------

export const GLUCOSE_CARBONS = 6;
export const PYRUVATE_CARBONS = 3;

export const RESPIRATION_PATHWAYS = {
  yeast: { label: 'Absence of oxygen (in yeast)', site: 'cytoplasm', oxygen: 'absent', products: [{ name: 'Ethanol', carbons: 2, perPyruvate: 1 }, { name: 'Carbon dioxide', carbons: 1, perPyruvate: 1 }], type: 'anaerobic', energy: 'low' },
  muscle: { label: 'Lack of oxygen (in muscle cells)', site: 'cytoplasm', oxygen: 'lacking', products: [{ name: 'Lactic acid', carbons: 3, perPyruvate: 1 }], type: 'anaerobic', energy: 'low' },
  aerobic: { label: 'Presence of oxygen (in mitochondria)', site: 'mitochondria', oxygen: 'present', products: [{ name: 'Carbon dioxide', carbons: 1, perPyruvate: 3 }, { name: 'Water', carbons: 0, perPyruvate: 1 }], type: 'aerobic', energy: 'high' },
};

/** Relative energy (ATP made) per glucose; aerobic releases "a lot greater" energy (NCERT). Values are relative units. */
export const RELATIVE_ENERGY = { yeast: 1, muscle: 1, aerobic: 18 };

export function carbonsOut(pathwayId) {
  return RESPIRATION_PATHWAYS[pathwayId].products.reduce((sum, p) => sum + p.carbons * p.perPyruvate, 0);
}

/** Which pathway runs for an organism and an oxygen supply level (0–100). */
export function choosePathway({ organism, oxygen }) {
  if (organism === 'yeast') return oxygen <= 0 ? 'yeast' : 'aerobic';
  return oxygen < 35 ? 'muscle' : 'aerobic';
}

/** Lime water turns milky faster when more CO2 passes through (Activity 5.4). Returns seconds (model). */
export function limeWaterTime({ co2Percent }) {
  if (co2Percent <= 0) return Infinity;
  return Math.round(40 / co2Percent);
}

/**
 * Breathing rate needed to collect a fixed oxygen demand. Dissolved oxygen in water is much lower
 * than oxygen in air, so aquatic animals breathe much faster (NCERT p. 89). `oxygenPerBreath` is relative.
 */
export function breathsNeeded({ demand, oxygenPerBreath }) {
  return Math.round(demand / oxygenPerBreath);
}
export const MEDIUM_OXYGEN = { air: 4, water: 1 }; // relative oxygen gained per breath (model units, not measured values)

// ---------- 5.4.1 Heart and circulation ----------

export const DOUBLE_CIRCULATION = ['body', 'right atrium', 'right ventricle', 'lungs', 'left atrium', 'left ventricle', 'body'];
export const FISH_CIRCULATION = ['body', 'atrium', 'ventricle', 'gills', 'body'];
const HEART_PARTS = new Set(['right atrium', 'right ventricle', 'left atrium', 'left ventricle', 'atrium', 'ventricle']);

export function heartPassesPerCycle(path) {
  let passes = 0;
  let inside = false;
  for (const stop of path) {
    const isHeart = HEART_PARTS.has(stop);
    if (isHeart && !inside) passes += 1;
    inside = isHeart;
  }
  return passes;
}

/**
 * Cardiac cycle phase (0–1 within one beat).
 * 0–0.3 atria contract (AV valves open), 0.3–0.7 ventricles contract (semilunar valves open), 0.7–1 relaxation.
 */
export function cardiacPhase(phase) {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.3) return { atria: 'contract', ventricles: 'relax', avValvesOpen: true, arterialValvesOpen: false, label: 'Atria contract' };
  if (p < 0.7) return { atria: 'relax', ventricles: 'contract', avValvesOpen: false, arterialValvesOpen: true, label: 'Ventricles contract' };
  return { atria: 'relax', ventricles: 'relax', avValvesOpen: true, arterialValvesOpen: false, label: 'Heart relaxes and fills' };
}

/** Arterial pressure (mm Hg): 120 at ventricular systole, falls to 80 during diastole. */
export function arterialPressure(phase, { systolic = 120, diastolic = 80 } = {}) {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.3) return diastolic;
  if (p < 0.5) return Math.round(diastolic + (systolic - diastolic) * ((p - 0.3) / 0.2));
  return Math.round(systolic - (systolic - diastolic) * ((p - 0.5) / 0.5));
}

export function beatPeriodSeconds(beatsPerMinute) {
  return 60 / beatsPerMinute;
}

/** Blood pumped per minute (mL) for a stroke volume in mL. */
export function bloodPerMinute({ beatsPerMinute, strokeVolume = 70 }) {
  return beatsPerMinute * strokeVolume;
}

// ---------- 5.4.2 Transport in plants ----------

/**
 * Water movement in xylem (relative 0–100).
 * Transpiration pull needs open stomata (day) and is greater in dry air; root pressure works all the time
 * and is more important at night (NCERT p. 95). No water in soil: nothing moves.
 */
export function xylemFlow({ light, humidity, soilWater }) {
  const supply = clamp(soilWater / 100);
  const stomata = light > 5 ? clamp(light / 100) : 0;
  const transpirationPull = Math.round(80 * stomata * (1 - clamp(humidity / 100)) * supply);
  const rootPressure = Math.round(15 * supply);
  const total = transpirationPull + rootPressure;
  return { transpirationPull, rootPressure, total, driver: transpirationPull > rootPressure ? 'transpiration pull' : 'root pressure' };
}

/** Phloem translocation: sucrose loaded using ATP; moves to tissues with less pressure. */
export function phloemTranslocation({ season, atp }) {
  if (!atp) return { moving: false, from: null, to: null, direction: 'none' };
  if (season === 'spring') return { moving: true, from: 'root and stem stores', to: 'growing buds', direction: 'up' };
  return { moving: true, from: 'leaves', to: 'roots, fruits and seeds', direction: 'down' };
}

// ---------- 5.5 Excretion ----------

export const DAILY_FILTRATE_LITRES = 180;

/**
 * Urine made per day (L) from a daily water intake (L). The healthy kidney excretes about a litre or
 * two a day; more excess water means less is reabsorbed and more urine is made.
 */
export function kidneyOutput({ waterIntake }) {
  const urine = Math.round(clamp(0.4 * waterIntake + 0.2, 0.6, 2.4) * 10) / 10;
  const reabsorbedWater = Math.round((DAILY_FILTRATE_LITRES - urine) * 10) / 10;
  return {
    filtrate: DAILY_FILTRATE_LITRES,
    urine,
    reabsorbedWater,
    reabsorbedPercent: Math.round((reabsorbedWater / DAILY_FILTRATE_LITRES) * 1000) / 10,
    concentration: urine < 1 ? 'concentrated' : urine > 1.8 ? 'dilute' : 'normal',
  };
}

/** What happens to each substance that enters the nephron. */
export const NEPHRON_FATE = {
  'blood cells': 'stay in blood',
  protein: 'stays in blood',
  glucose: 'reabsorbed',
  'amino acids': 'reabsorbed',
  salts: 'partly reabsorbed',
  water: 'mostly reabsorbed',
  urea: 'excreted in urine',
};

export function isFiltered(substance) {
  return !['blood cells', 'protein'].includes(substance);
}

/** Dialysis: wastes leave by diffusion into dialysing fluid; there is no reabsorption. */
export function dialysisPass({ urea, passes }) {
  let remaining = urea;
  for (let i = 0; i < passes; i += 1) remaining *= 0.6;
  return Math.round(remaining * 10) / 10;
}

export const PLANT_EXCRETION = [
  { id: 'gases', label: 'Oxygen and CO2 through stomata', detail: 'Oxygen from photosynthesis leaves through stomata in the day; CO2 at night.' },
  { id: 'water', label: 'Excess water by transpiration', detail: 'Water vapour is lost from the aerial parts.' },
  { id: 'leaves', label: 'Wastes stored in leaves that fall off', detail: 'Old leaves carry stored wastes away when they fall.' },
  { id: 'vacuoles', label: 'Stored in cell vacuoles', detail: 'Many waste products are stored in cellular vacuoles.' },
  { id: 'resins', label: 'Resins and gums in old xylem', detail: 'Other wastes are stored as resins and gums, especially in old xylem.' },
  { id: 'soil', label: 'Excreted into the soil', detail: 'Some waste substances are excreted into the soil around the roots.' },
];

/** Main gas leaving a leaf: day → oxygen (CO2 from respiration is used in photosynthesis); night → CO2. */
export function plantGasExchange({ light }) {
  return light > 5 ? { out: 'oxygen', in: 'carbon dioxide' } : { out: 'carbon dioxide', in: 'oxygen' };
}

// ---------- Levels: every chapter topic opens one level ----------

export const LAB_LEVELS = [
  { id: 'body', label: 'Human body' },
  { id: 'diffusion', label: 'Grow a body' },
  { id: 'photosynthesis', label: 'Starch garden' },
  { id: 'feeding', label: 'Microscope feeding' },
  { id: 'digestion', label: 'Digestion journey' },
  { id: 'respiration', label: 'Energy from glucose' },
  { id: 'heart', label: 'Heart pump' },
  { id: 'plant-transport', label: 'Water up a plant' },
  { id: 'kidney', label: 'Kidney filter' },
  { id: 'plant-excretion', label: 'Plant wastes' },
];

export const TOPIC_LEVEL = {
  'life-processes-introduction': 'body',
  nutrition: 'photosynthesis',
  'autotrophic-nutrition': 'photosynthesis',
  'heterotrophic-nutrition': 'feeding',
  'nutrition-in-organisms': 'feeding',
  'human-nutrition': 'digestion',
  respiration: 'respiration',
  transportation: 'heart',
  'transportation-human-beings': 'heart',
  'transportation-plants': 'plant-transport',
  excretion: 'kidney',
  'excretion-human-beings': 'kidney',
  'excretion-plants': 'plant-excretion',
};

// =====================================================================
// Game logic for the level-based lab. Pure functions so the science is testable.
// =====================================================================

// ---------- Level 1: a growing body and drawn blood vessels ----------

const cellKey = (row, col) => `${row},${col}`;

/**
 * Oxygen supply in a square body `size` cells across.
 * A cell gets oxygen if it is within `reach` layers of the surface (diffusion), or if it is next to
 * (or part of) a blood vessel that is connected to the surface. A vessel that does not reach the
 * surface cannot pick up oxygen, so it supplies nothing.
 * vessels: iterable of "row,col" keys.
 */
export function bodySupply({ size, vessels = [], reach = 2 }) {
  const n = Math.max(1, Math.round(size));
  const vesselSet = new Set([...vessels].filter((key) => {
    const [r, c] = key.split(',').map(Number);
    return r >= 0 && c >= 0 && r < n && c < n;
  }));
  // vessel cells connected (4-neighbour) to a surface cell
  const connected = new Set();
  const queue = [...vesselSet].filter((key) => {
    const [r, c] = key.split(',').map(Number);
    return cellDepth(r, c, n) === 1;
  });
  queue.forEach((key) => connected.add(key));
  while (queue.length) {
    const [r, c] = queue.shift().split(',').map(Number);
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const key = cellKey(r + dr, c + dc);
      if (vesselSet.has(key) && !connected.has(key)) { connected.add(key); queue.push(key); }
    }
  }
  const grid = [];
  let supplied = 0;
  for (let r = 0; r < n; r += 1) {
    const row = [];
    for (let c = 0; c < n; c += 1) {
      let ok = cellDepth(r, c, n) <= reach;
      if (!ok) {
        for (let dr = -1; dr <= 1 && !ok; dr += 1) for (let dc = -1; dc <= 1 && !ok; dc += 1) if (connected.has(cellKey(r + dr, c + dc))) ok = true;
      }
      row.push(ok);
      if (ok) supplied += 1;
    }
    grid.push(row);
  }
  return { total: n * n, supplied, starved: n * n - supplied, grid, connectedVessels: connected.size };
}

// ---------- Level 2: photosynthesis garden (Activities 5.1, 5.2) ----------

export const SUN_HOURS_NEEDED = 2; // Activity 5.2: "Keep the plants in sunlight for about two hours"

/**
 * Iodine colour of the green and non-green parts of a variegated leaf.
 * hoursWithCO2: hours of sunlight since destarching while CO2 was available (no KOH in the jar).
 * A plant that was never destarched still holds old starch in its green part, so the test proves nothing.
 */
export function leafIodine({ destarched, hoursWithCO2 }) {
  const brown = 'brown';
  if (!destarched) return { green: 'blue-black', pale: brown, valid: false };
  const made = hoursWithCO2 >= SUN_HOURS_NEEDED;
  return {
    green: iodineResult({ destarched, lightHours: made ? hoursWithCO2 : 0, chlorophyll: true, co2Available: true }),
    pale: iodineResult({ destarched, lightHours: hoursWithCO2, chlorophyll: false, co2Available: true }),
    valid: true,
  };
}

/** Light reaching the garden (0–100) from the sun's height above the horizon (SVG y grows downward). */
export function sunLight(sunY, { horizon = 300, noon = 70 } = {}) {
  return Math.round(clamp((horizon - sunY) / (horizon - noon)) * 100);
}

// ---------- Level 3: Amoeba food vacuole ----------

export const VACUOLE_TIMES = { forming: 1.2, digesting: 5 };

/** Stage of a food vacuole `age` seconds after the food was engulfed. */
export function vacuoleStage(age) {
  if (age < VACUOLE_TIMES.forming) return 'forming';
  if (age < VACUOLE_TIMES.forming + VACUOLE_TIMES.digesting) return 'digesting';
  return 'waste';
}

// ---------- Level 4: digestive juices ----------

export const CANAL_STOPS = ['mouth', 'oesophagus', 'stomach', 'small-intestine', 'large-intestine', 'anus'];

export const JUICES = {
  saliva: { name: 'Saliva', source: 'Salivary glands', contains: ['Salivary amylase'], actsIn: 'mouth', does: 'Salivary amylase breaks starch into simple sugar' },
  gastric: { name: 'Gastric juice', source: 'Gastric glands', contains: ['Hydrochloric acid', 'Pepsin', 'Mucus'], actsIn: 'stomach', does: 'HCl makes it acidic; pepsin digests protein; mucus protects the lining' },
  bile: { name: 'Bile', source: 'Liver', contains: ['Bile salts'], actsIn: 'small-intestine', does: 'Makes the food alkaline and breaks fat into small globules' },
  pancreatic: { name: 'Pancreatic juice', source: 'Pancreas', contains: ['Trypsin', 'Lipase'], actsIn: 'small-intestine', does: 'Trypsin digests proteins; lipase breaks down emulsified fats' },
  intestinal: { name: 'Intestinal juice', source: 'Wall of small intestine', contains: ['Intestinal enzymes'], actsIn: 'small-intestine', does: 'Finishes digestion: glucose, amino acids, fatty acids and glycerol' },
};

/** Juices needed at each stop, in order. */
export const JUICES_AT = { mouth: ['saliva'], oesophagus: [], stomach: ['gastric'], 'small-intestine': ['bile', 'pancreatic', 'intestinal'], 'large-intestine': [], anus: [] };

export function initialFood() {
  return { stop: 'mouth', applied: [], starch: 'starch', protein: 'protein', fat: 'fat', medium: 'neutral', absorbed: false, waterAbsorbed: false };
}

const ORGAN_NAMES = { mouth: 'mouth', oesophagus: 'oesophagus', stomach: 'stomach', 'small-intestine': 'small intestine', 'large-intestine': 'large intestine', anus: 'anus' };

/** Try a juice on the food at its current stop. Returns { ok, reason, food }. */
export function applyJuice(food, juiceId) {
  const juice = JUICES[juiceId];
  if (!juice) return { ok: false, reason: 'Unknown juice', food };
  const needed = JUICES_AT[food.stop];
  if (juice.actsIn !== food.stop) {
    return { ok: false, reason: `${juice.name} works in the ${ORGAN_NAMES[juice.actsIn]}`, food };
  }
  if (food.applied.includes(juiceId)) return { ok: false, reason: `${juice.name} has already acted here`, food };
  const nextNeeded = needed.find((id) => !food.applied.includes(id));
  if (nextNeeded !== juiceId) {
    if (juiceId === 'pancreatic') return { ok: false, reason: 'Still acidic: bile must act first', food };
    return { ok: false, reason: 'Trypsin and lipase must act first', food };
  }
  const next = { ...food, applied: [...food.applied, juiceId] };
  if (juiceId === 'saliva') next.starch = 'sugar-partly';
  if (juiceId === 'gastric') { next.protein = 'partly'; next.medium = 'acidic'; }
  if (juiceId === 'bile') { next.fat = 'emulsified'; next.medium = 'alkaline'; }
  if (juiceId === 'pancreatic') { next.protein = 'peptides'; next.fat = 'partly'; }
  if (juiceId === 'intestinal') { next.starch = 'glucose'; next.protein = 'amino-acids'; next.fat = 'fatty-acids'; }
  return { ok: true, reason: juice.does, food: next };
}

/** Whether the food may move on from its stop. */
export function canMoveOn(food) {
  const done = JUICES_AT[food.stop].every((id) => food.applied.includes(id));
  if (!done) return { ok: false, reason: `Digest it in the ${ORGAN_NAMES[food.stop]} first` };
  if (food.stop === 'small-intestine' && !food.absorbed) return { ok: false, reason: 'Absorb the food in the villi first' };
  return { ok: true };
}

export function moveFood(food) {
  const check = canMoveOn(food);
  if (!check.ok) return { ok: false, reason: check.reason, food };
  const index = CANAL_STOPS.indexOf(food.stop);
  if (index >= CANAL_STOPS.length - 1) return { ok: false, reason: 'Already at the end', food };
  const stop = CANAL_STOPS[index + 1];
  return { ok: true, food: { ...food, stop, applied: [], waterAbsorbed: food.waterAbsorbed || stop === 'anus' } };
}

/** Villi absorb only fully digested food (small molecules). */
export function absorbInVilli(food) {
  if (food.stop !== 'small-intestine') return { ok: false, reason: 'Villi line the small intestine', food };
  if (food.starch !== 'glucose' || food.protein !== 'amino-acids' || food.fat !== 'fatty-acids') return { ok: false, reason: 'Too big to absorb: finish digestion first', food };
  return { ok: true, food: { ...food, absorbed: true } };
}

// ---------- Level 5: respiration destinations ----------

/**
 * Send one pyruvate to a destination. oxygen: oxygen available in the cell (0–100).
 * The mitochondrial (aerobic) pathway needs oxygen.
 */
export function respire(destination, { oxygen = 0 } = {}) {
  if (destination === 'aerobic' && oxygen <= 0) return { ok: false, reason: 'No oxygen in the cell: breathe in first' };
  const pathway = RESPIRATION_PATHWAYS[destination];
  if (!pathway) return { ok: false, reason: 'Unknown destination' };
  const products = pathway.products.map((p) => p.name);
  return { ok: true, products, energy: RELATIVE_ENERGY[destination], co2: products.includes('Carbon dioxide'), oxygenUsed: destination === 'aerobic' ? 1 : 0 };
}

/** Pulling the diaphragm down enlarges the chest cavity; air is sucked into the lungs. drop: 0 (relaxed) to 1. */
export function chestVolume(drop) {
  return Math.round((0.5 + 0.5 * clamp(drop)) * 100) / 100;
}
export function airFlow(previousDrop, drop) {
  if (drop > previousDrop) return 'in';
  if (drop < previousDrop) return 'out';
  return 'none';
}

// ---------- Level 6: heart pump game ----------

/** Fraction of each beat's blood that reaches the body. A leaky valve lets blood flow backwards. */
export function beatDelivery({ leakyValve = false } = {}) {
  return leakyValve ? 0.4 : 1;
}

export const TRACE_ORDER = ['right atrium', 'right ventricle', 'lungs', 'left atrium', 'left ventricle', 'body'];

/** Is `part` the next stop after `current` (null = start) for a blood cell arriving from the body? */
export function isNextInTrace(current, part) {
  const index = current == null ? -1 : TRACE_ORDER.indexOf(current);
  return TRACE_ORDER[index + 1] === part;
}

// ---------- Level 7: transport in plants ----------

/**
 * Water movement with wind and a plastic bag. Wind carries moist air away from leaves (like drier air);
 * a bag traps the vapour (humid air). Water vapour condenses on the inside of a bag over a plant in light.
 */
export function plantWater({ light, humidity, wind = 0, bagged = false, soilWater = 100 }) {
  const effectiveHumidity = bagged ? Math.max(humidity, 85) : clamp((humidity / 100) * (1 - 0.6 * clamp(wind / 100))) * 100;
  const flow = xylemFlow({ light, humidity: effectiveHumidity, soilWater });
  const transpiring = light > 5 && soilWater > 0;
  return { ...flow, effectiveHumidity: Math.round(effectiveHumidity), droplets: bagged && transpiring ? 1 : 0 };
}

/** A stick has no stomata or xylem: it loses no water, so no droplets form (Activity 5.8). */
export function bagDropletsPerHour({ hasPlant, light }) {
  return hasPlant && light > 5 ? 4 : 0;
}

// ---------- Level 8: nephron sorting ----------

export const NEPHRON_PARTICLES = ['glucose', 'amino acids', 'salts', 'water', 'urea'];

/**
 * Should the tubule return this particle to the blood? bodyWater 0–100: above 70 means excess water.
 * Returns 'reabsorb', 'excrete' or 'either' (salts are partly reabsorbed).
 */
export function tubuleDecision(substance, { bodyWater = 50 } = {}) {
  if (substance === 'glucose' || substance === 'amino acids') return 'reabsorb';
  if (substance === 'urea') return 'excrete';
  if (substance === 'water') return bodyWater > 70 ? 'excrete' : 'reabsorb';
  return 'either';
}

// ---------- Human body level: organs, their places and their systems ----------

// Slots are in body units (the body is drawn at 1.2× in the scene); the body's midline is x = 300.
export const BODY_ORGANS = [
  { id: 'brain', name: 'Brain', system: 'Nervous system', job: 'thinks and controls the body', slot: { x: 300, y: 56 } },
  { id: 'lungs', name: 'Lungs', system: 'Respiratory system', job: 'take in oxygen, give out carbon dioxide', slot: { x: 300, y: 176 } },
  { id: 'heart', name: 'Heart', system: 'Circulatory system', job: 'pumps blood to the lungs and the body', slot: { x: 310, y: 204 } },
  { id: 'liver', name: 'Liver', system: 'Digestive system', job: 'makes bile, which breaks fat into small drops', slot: { x: 282, y: 246 } },
  { id: 'stomach', name: 'Stomach', system: 'Digestive system', job: 'acid and pepsin start protein digestion', slot: { x: 328, y: 250 } },
  { id: 'kidneys', name: 'Kidneys', system: 'Excretory system', job: 'filter blood and remove urea as urine', slot: { x: 300, y: 286 } },
  { id: 'large-intestine', name: 'Large intestine', system: 'Digestive system', job: 'absorbs water; waste leaves through the anus', slot: { x: 300, y: 305 } },
  { id: 'small-intestine', name: 'Small intestine', system: 'Digestive system', job: 'completes digestion; villi absorb the food', slot: { x: 300, y: 308 } },
  { id: 'bladder', name: 'Urinary bladder', system: 'Excretory system', job: 'stores urine until it is passed out', slot: { x: 300, y: 374 } },
];

export const BODY_SNAP = 36;

/** Where a dragged organ lands: its own slot, another organ's slot, or nowhere. */
export function dropOrgan(id, point, placed = new Set()) {
  const organ = BODY_ORGANS.find((o) => o.id === id);
  if (!organ || placed.has(id)) return { result: 'miss' };
  const d = (o) => Math.hypot(point.x - o.slot.x, point.y - o.slot.y);
  if (d(organ) <= BODY_SNAP) return { result: 'placed' };
  const other = BODY_ORGANS.filter((o) => o.id !== id && d(o) <= BODY_SNAP).sort((a, b) => d(a) - d(b))[0];
  return other ? { result: 'wrong', other: other.id } : { result: 'miss' };
}

// Each body system runs only when the organs it needs are in place.
export const BODY_SYSTEMS = {
  breathe: { name: 'Breathing', needs: ['lungs'] },
  blood: { name: 'Blood flow', needs: ['heart', 'lungs'] },
  digest: { name: 'Digestion', needs: ['stomach', 'liver', 'small-intestine', 'large-intestine'] },
  urine: { name: 'Making urine', needs: ['heart', 'kidneys', 'bladder'] },
};

export function systemMissing(system, placed = new Set()) {
  return (BODY_SYSTEMS[system]?.needs || []).filter((id) => !placed.has(id));
}
