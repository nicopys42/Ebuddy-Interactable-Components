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
/** Flattening the diaphragm and lifting the ribs enlarges the chest cavity; air is sucked in. drop: 0 (out) to 1 (in). */
export function chestVolume(drop) {
  return Math.round((0.5 + 0.5 * clamp(drop)) * 100) / 100;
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

// ---------- Lessons: the order of things the student taps ----------

// Every Chapter 5 topic opens its own lesson.
export const TOPIC_LESSONS = [
  'life-processes-introduction', 'nutrition', 'autotrophic-nutrition', 'heterotrophic-nutrition',
  'nutrition-in-organisms', 'human-nutrition', 'respiration', 'transportation', 'transportation-human-beings',
  'transportation-plants', 'excretion', 'excretion-human-beings', 'excretion-plants',
];

// Life process -> organs that carry it out in human beings (NCERT 5.1).
export const PROCESS_ORGANS = { nutrition: ['stomach', 'small-intestine'], respiration: ['lungs'], transportation: ['heart'], excretion: ['kidneys'] };

// Food passes through the alimentary canal in this order (Fig 5.6).
export const CANAL_ORDER = ['mouth', 'oesophagus', 'stomach', 'small-intestine', 'large-intestine', 'anus'];

// Air path in human beings (Fig 5.9): nostrils -> throat -> windpipe -> bronchi -> alveoli.
export const AIR_PATH = ['nose', 'pharynx', 'trachea', 'bronchus', 'alveoli'];

// Blood through the heart in one round (Fig 5.11), starting from the vena cava.
export const HEART_FLOW = ['vena cava', 'right atrium', 'right ventricle', 'pulmonary artery', 'left atrium', 'left ventricle', 'aorta'];

// Urine path (Fig 5.13) and filtrate path in a nephron (Fig 5.14).
export const URINE_PATH = ['kidney', 'ureter', 'bladder', 'urethra'];
export const NEPHRON_ORDER = ['artery', 'glomerulus', 'bowman', 'tubule', 'collecting-duct'];

/** Is `id` the next item of `order` after `done` correct taps? */
export function isNextInOrder(order, done, id) {
  return order[done] === id;
}

// Where each digestive juice is made (NCERT p. 85-86).
export const JUICE_SOURCE = { saliva: 'salivary-glands', gastric: 'stomach', bile: 'liver', pancreatic: 'pancreas', intestinal: 'small-intestine' };

// Kinds of nutrition (5.2-5.2.2).
export const NUTRITION_MODE = {
  plant: 'autotroph', mould: 'heterotroph', cuscuta: 'heterotroph', amoeba: 'heterotroph', mushroom: 'heterotroph', cow: 'heterotroph',
};
export const HETEROTROPH_STRATEGY = {
  mould: 'outside', mushroom: 'outside', yeast: 'outside', cow: 'inside', lion: 'inside', amoeba: 'inside',
  cuscuta: 'parasite', tick: 'parasite', leech: 'parasite', tapeworm: 'parasite', lice: 'parasite',
};

// ---------- 5.2.4 Digestive juices ----------

export const JUICES = {
  saliva: { name: 'Saliva', source: 'Salivary glands', contains: ['Salivary amylase'], actsIn: 'mouth', does: 'Salivary amylase breaks starch into simple sugar' },
  gastric: { name: 'Gastric juice', source: 'Gastric glands', contains: ['Hydrochloric acid', 'Pepsin', 'Mucus'], actsIn: 'stomach', does: 'HCl makes it acidic; pepsin digests protein; mucus protects the lining' },
  bile: { name: 'Bile', source: 'Liver', contains: ['Bile salts'], actsIn: 'small-intestine', does: 'Makes the food alkaline and breaks fat into small globules' },
  pancreatic: { name: 'Pancreatic juice', source: 'Pancreas', contains: ['Trypsin', 'Lipase'], actsIn: 'small-intestine', does: 'Trypsin digests proteins; lipase breaks down emulsified fats' },
  intestinal: { name: 'Intestinal juice', source: 'Wall of small intestine', contains: ['Intestinal enzymes'], actsIn: 'small-intestine', does: 'Finishes digestion: glucose, amino acids, fatty acids and glycerol' },
};

// ---------- 5.5.1 What the tubule does with each substance ----------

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
