// Pure science logic for the Class 10 "Control and Coordination" lessons (NCERT Chapter 6).
// Numbers marked "illustrative" are teaching values, not NCERT data.

export const TOPIC_MODE = {
  'animals-nervous-system': 'neuron',
  'reflex-actions': 'reflex',
  'human-brain': 'brain',
  'protection-of-nervous-tissue': 'protection',
  'nervous-tissue-action': 'muscle',
  'coordination-in-plants': 'plant-compare',
  'immediate-response-stimulus': 'mimosa',
  'movement-due-to-growth': 'tropism',
  'hormones-in-animals': 'hormones',
};

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Tap-in-order checker. `order` is the list of ids in the correct order and `done` how many are
 * already in place. Returns the new count and whether the tap was right.
 */
export function tapInOrder(order, done, id) {
  if (done >= order.length) return { ok: false, done, finished: true };
  if (order[done] === id) return { ok: true, done: done + 1, finished: done + 1 === order.length };
  return { ok: false, done, finished: false, expected: order[done] };
}

// ---------- 6.1 Neuron (Fig. 6.1): dendrite → cell body → axon → nerve ending → synapse → next dendrite ----------
export const NEURON_PARTS = [
  { id: 'dendrite-1', neuron: 1, label: 'Dendrite', signal: 'electrical', role: 'acquires information' },
  { id: 'cell-body-1', neuron: 1, label: 'Cell body', signal: 'electrical', role: 'impulse passes through' },
  { id: 'axon-1', neuron: 1, label: 'Axon', signal: 'electrical', role: 'carries the electrical impulse' },
  { id: 'ending-1', neuron: 1, label: 'Nerve ending', signal: 'chemical', role: 'impulse releases chemicals' },
  { id: 'synapse', neuron: 0, label: 'Synapse', signal: 'chemical', role: 'chemicals cross the gap' },
  { id: 'dendrite-2', neuron: 2, label: 'Dendrite', signal: 'electrical', role: 'a similar impulse starts' },
  { id: 'cell-body-2', neuron: 2, label: 'Cell body', signal: 'electrical', role: 'impulse passes through' },
  { id: 'axon-2', neuron: 2, label: 'Axon', signal: 'electrical', role: 'carries the electrical impulse' },
  { id: 'ending-2', neuron: 2, label: 'Nerve ending', signal: 'chemical', role: 'chemicals reach the muscle cell' },
];

/** The order an impulse visits the parts of one neuron. */
export const NEURON_ORDER = ['dendrite', 'cell-body', 'axon', 'ending'];

/** Parts an impulse visits when the dendrite of `startNeuron` is stimulated. Travel is one way only. */
export function impulseRoute(startNeuron = 1) {
  const startIndex = NEURON_PARTS.findIndex((part) => part.id === `dendrite-${startNeuron}`);
  if (startIndex < 0) return [];
  return NEURON_PARTS.slice(startIndex);
}

/** Synapse: chemicals released at the nerve ending cross the gap. progress 0..1 → share that has reached the next dendrite. */
export function synapseTransfer(progress) {
  const p = clamp(progress, 0, 1);
  const released = clamp(p / 0.35, 0, 1);
  const crossed = clamp((p - 0.35) / 0.45, 0, 1);
  return { released, crossed, nextImpulse: crossed >= 1 };
}

// ---------- 6.1.1 Reflex arc (Fig. 6.2) ----------
export const REFLEX_ARC = [
  { id: 'receptor', label: 'Receptor in the skin', short: 'Receptor' },
  { id: 'sensory', label: 'Sensory neuron', short: 'Sensory neuron' },
  { id: 'relay', label: 'Relay neuron in the spinal cord', short: 'Spinal cord' },
  { id: 'motor', label: 'Motor neuron', short: 'Motor neuron' },
  { id: 'effector', label: 'Effector: the arm muscle', short: 'Muscle' },
];

export const NERVE_SPEED_M_PER_S = 50; // illustrative conduction speed
export const SYNAPSE_DELAY_MS = 1; // illustrative delay per synapse
export const THINKING_MS = 200; // illustrative time for the thinking fore-brain to decide

/**
 * Time from touching the hot object to the muscle pulling the hand back.
 * 'reflex': receptor → sensory neuron → relay in the spinal cord → motor neuron → muscle.
 * 'brain': the signal goes up to the brain, which thinks and sends the order back.
 */
export function reflexTiming(path = 'reflex') {
  const handToSpinalM = 0.8;
  const spinalToBrainM = 0.5;
  const sensoryMs = (handToSpinalM / NERVE_SPEED_M_PER_S) * 1000;
  const motorMs = sensoryMs;
  if (path === 'brain') {
    const upMs = (spinalToBrainM / NERVE_SPEED_M_PER_S) * 1000;
    const synapses = 4;
    const centreMs = upMs * 2 + THINKING_MS + synapses * SYNAPSE_DELAY_MS;
    return { path, sensoryMs, centreMs, motorMs, synapses, totalMs: sensoryMs + centreMs + motorMs, centre: 'brain' };
  }
  const synapses = 2; // sensory → relay → motor
  const centreMs = synapses * SYNAPSE_DELAY_MS;
  return { path, sensoryMs, centreMs, motorMs, synapses, totalMs: sensoryMs + centreMs + motorMs, centre: 'spinal cord' };
}

/** Heat reaching the skin grows with contact time (illustrative, 0..1). */
export function heatExposure(contactMs) {
  return clamp(contactMs / 250, 0, 1);
}

/** Pupil reflex: brighter light → smaller pupil. light 0..100 → diameter in mm (illustrative 2–8 mm). */
export function pupilDiameter(light) {
  return Math.round((8 - 6 * clamp(light, 0, 100) / 100) * 10) / 10;
}

// ---------- 6.1.2 Human brain (Fig. 6.3) ----------
export const BRAIN_REGIONS = {
  cerebrum: { name: 'Cerebrum', part: 'Fore-brain', does: 'The main thinking part. It has areas for hearing, smell and sight, and motor areas that move voluntary muscles.' },
  hypothalamus: { name: 'Hypothalamus', part: 'Fore-brain', does: 'A part of the fore-brain. It releases hormones that act on the pituitary gland.' },
  pituitary: { name: 'Pituitary gland', part: 'Endocrine gland', does: 'Hangs below the brain. It secretes growth hormone.' },
  midbrain: { name: 'Mid-brain', part: 'Mid-brain', does: 'With the hind-brain, it controls many involuntary actions.' },
  pons: { name: 'Pons', part: 'Hind-brain', does: 'A part of the hind-brain. It helps control involuntary actions.' },
  medulla: { name: 'Medulla', part: 'Hind-brain', does: 'Controls involuntary actions such as blood pressure, salivation and vomiting.' },
  cerebellum: { name: 'Cerebellum', part: 'Hind-brain', does: 'Makes voluntary actions precise and keeps posture and balance.' },
  spinal: { name: 'Spinal cord', part: 'Central nervous system', does: 'Carries nerves to and from the brain. Reflex arcs form here.' },
};

export const BRAIN_TASKS = [
  { id: 'think', label: 'Think and decide', region: 'cerebrum', kind: 'voluntary' },
  { id: 'smell', label: 'Smell an agarbatti', region: 'cerebrum', kind: 'sensory' },
  { id: 'move-chair', label: 'Move a chair', region: 'cerebrum', kind: 'voluntary' },
  { id: 'salivation', label: 'Mouth waters', region: 'medulla', kind: 'involuntary' },
  { id: 'blood-pressure', label: 'Blood pressure', region: 'medulla', kind: 'involuntary' },
  { id: 'vomit', label: 'Vomiting', region: 'medulla', kind: 'involuntary' },
  { id: 'walk', label: 'Walk in a straight line', region: 'cerebellum', kind: 'precision and balance' },
  { id: 'cycle', label: 'Ride a bicycle', region: 'cerebellum', kind: 'precision and balance' },
  { id: 'pencil', label: 'Pick up a pencil', region: 'cerebellum', kind: 'precision and balance' },
];

export function regionForTask(taskId) {
  return BRAIN_TASKS.find((task) => task.id === taskId)?.region ?? null;
}

const REGION_REASON = {
  cerebrum: 'thinking, senses and voluntary movement use the cerebrum',
  medulla: 'this is involuntary, so the medulla controls it',
  cerebellum: 'balance and precise movement need the cerebellum',
};

export function brainDropVerdict(taskId, regionId) {
  const task = BRAIN_TASKS.find((item) => item.id === taskId);
  if (!task) return { correct: false, reason: 'Unknown action' };
  if (task.region === regionId) return { correct: true, reason: `${BRAIN_REGIONS[regionId].name} controls this.` };
  return { correct: false, reason: `Not the ${BRAIN_REGIONS[regionId]?.name.toLowerCase() || 'right part'}: ${REGION_REASON[task.region]}.` };
}

/** Kinds of nervous response (What you have learnt). */
export const RESPONSE_KINDS = [
  { id: 'pull-hand', label: 'Pull hand back from a flame', kind: 'reflex' },
  { id: 'pupil', label: 'Pupil shrinks in bright light', kind: 'reflex' },
  { id: 'heart', label: 'Heart beats', kind: 'involuntary' },
  { id: 'saliva', label: 'Mouth waters at food', kind: 'involuntary' },
  { id: 'write', label: 'Write a letter', kind: 'voluntary' },
  { id: 'clap', label: 'Clap at the end of a show', kind: 'voluntary' },
];

// ---------- 6.1.3 Protection (illustrative shock fractions) ----------
export function shockReachingTissue({ impact = 1, skull = true, fluid = true, vertebrae = true, organ = 'brain' }) {
  let share = clamp(impact, 0, 1);
  if (organ === 'brain') {
    if (skull) share *= 0.35; // bony box
    if (fluid) share *= 0.4; // fluid-filled balloon absorbs shock
  } else if (vertebrae) {
    share *= 0.3; // vertebral column
  }
  return share;
}

export const PROTECTORS = {
  skull: { name: 'Skull', protects: 'brain' },
  fluid: { name: 'Fluid-filled balloon', protects: 'brain' },
  vertebrae: { name: 'Vertebral column', protects: 'spinal' },
};

export function protectorFits(tool, organ) {
  return PROTECTORS[tool]?.protects === organ;
}

// ---------- 6.1.4 Muscle cells shorten when proteins rearrange ----------
/** activation 0..1 → relative cell length (1 relaxed, 0.7 fully shortened) and protein overlap 0..1. */
export function muscleCellState(activation) {
  const a = clamp(activation, 0, 1);
  return { length: 1 - 0.3 * a, overlap: 0.25 + 0.75 * a, shortened: a > 0.5 };
}

export const MUSCLE_KINDS = [
  { id: 'skeletal', name: 'Voluntary (skeletal) muscle', control: 'voluntary', where: 'arms and legs' },
  { id: 'smooth', name: 'Involuntary (smooth) muscle', control: 'involuntary', where: 'stomach, intestine, blood vessels' },
  { id: 'cardiac', name: 'Cardiac muscle', control: 'involuntary', where: 'heart' },
];

// ---------- 6.2 Two kinds of plant movement ----------
export const PLANT_MOVEMENTS = [
  { id: 'mimosa', label: 'Sensitive plant folds its leaves', growth: false, speed: 'quick' },
  { id: 'shoot-light', label: 'Shoot bends towards light', growth: true, speed: 'slow' },
  { id: 'root-down', label: 'Root grows down', growth: true, speed: 'slow' },
  { id: 'tendril', label: 'Tendril coils round a stick', growth: true, speed: 'slow' },
];

/** Seedling bend 0..1 after `days`; a seedling stopped from growing does not bend. */
export function seedlingBend(days, growing = true) {
  return growing ? clamp(days / 4, 0, 1) : 0;
}

// ---------- 6.2.1 Sensitive plant (chhui-mui) ----------
export const MIMOSA_SPREAD_MS = 260; // illustrative delay per leaflet pair as the signal passes cell to cell
export const MIMOSA_FOLD_MS = 500;

/** Fold amount 0 (open) .. 1 (folded) for leaflet pair `index` at time `t` ms after touching pair `touched`. */
export function leafletFold(index, touched, t) {
  if (touched == null || t < 0) return 0;
  const start = Math.abs(index - touched) * MIMOSA_SPREAD_MS;
  return clamp((t - start) / MIMOSA_FOLD_MS, 0, 1);
}

/** Water in the cells at the leaf base, as % of the open-leaf amount. Cells lose water → shrink → leaf folds. */
export function motorCellWater(fold) {
  return Math.round(100 - 45 * clamp(fold, 0, 1));
}

// ---------- 6.2.2 Tropisms ----------
export function normaliseAngle(angle) {
  let a = ((angle + 180) % 360 + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
}

/** Direction of growth of a plant part for a stimulus: 'towards' or 'away'. */
export const TROPISMS = {
  light: { name: 'Phototropism', shoot: 'towards', root: 'away' },
  gravity: { name: 'Geotropism', shoot: 'away', root: 'towards' },
  water: { name: 'Hydrotropism', shoot: null, root: 'towards' },
  chemical: { name: 'Chemotropism', pollenTube: 'towards' },
};

export function tropismResponse(stimulus, organ) {
  return TROPISMS[stimulus]?.[organ] ?? null;
}

/** Auxin made at the shoot tip collects on the side away from light. Returns the share on the shaded side (0.5 = even). */
export function auxinShadedShare(lightAngle, shootAngle = 0) {
  const off = Math.abs(normaliseAngle(lightAngle - shootAngle));
  if (off < 5) return 0.5;
  return clamp(0.5 + 0.3 * Math.sin((Math.min(off, 90) * Math.PI) / 180), 0.5, 0.8);
}

/** Tendril: the side in contact grows more slowly, so the tendril coils round the support. */
export function tendrilCoil(days) {
  const d = clamp(days, 0, 6);
  return { turns: Math.max(0, (d - 1) * 0.6), contactSideGrowth: 0.4, farSideGrowth: 1 };
}

/** Chemotropism: pollen tube grows from the stigma towards the ovule. progress 0..1 */
export function pollenTubeProgress(days) {
  return clamp(days / 4, 0, 1);
}

export const PLANT_HORMONES = [
  { id: 'auxin', name: 'Auxin', effect: 'Made at the shoot tip. It helps cells grow longer.', promotes: true, part: 'tip' },
  { id: 'gibberellin', name: 'Gibberellins', effect: 'Help the stem grow.', promotes: true, part: 'stem' },
  { id: 'cytokinin', name: 'Cytokinins', effect: 'Promote cell division, so there is more in fruits and seeds.', promotes: true, part: 'seed' },
  { id: 'abscisic', name: 'Abscisic acid', effect: 'Inhibits growth. Its effects include wilting of leaves.', promotes: false, part: 'leaf' },
];

export function plantHormoneVerdict(hormoneId, part) {
  const h = PLANT_HORMONES.find((x) => x.id === hormoneId);
  if (!h) return { correct: false, reason: 'Unknown hormone' };
  return { correct: h.part === part, reason: h.effect };
}

// ---------- 6.3 Hormones in animals (Table 6.1, Fig. 6.7) ----------
export const GLANDS = [
  { id: 'hypothalamus', name: 'Hypothalamus', hormone: 'Releasing hormones', fn: 'Stimulates the pituitary gland to release hormones' },
  { id: 'pituitary', name: 'Pituitary gland', hormone: 'Growth hormone', fn: 'Stimulates growth in all organs' },
  { id: 'thyroid', name: 'Thyroid gland', hormone: 'Thyroxin', fn: 'Regulates metabolism for body growth' },
  { id: 'adrenal', name: 'Adrenal gland', hormone: 'Adrenaline', fn: 'Prepares the body to fight or run away' },
  { id: 'pancreas', name: 'Pancreas', hormone: 'Insulin', fn: 'Regulates blood sugar level' },
  { id: 'testes', name: 'Testes', hormone: 'Testosterone', fn: 'Changes of puberty in males', sex: 'male' },
  { id: 'ovaries', name: 'Ovaries', hormone: 'Oestrogen', fn: 'Development of female sex organs; regulates the menstrual cycle', sex: 'female' },
];

export function glandById(id) {
  return GLANDS.find((gland) => gland.id === id) ?? null;
}

export function hormoneMatches(hormone, glandId) {
  return glandById(glandId)?.hormone === hormone;
}

/** Thyroid: iodine 0..1 (1 = iodised salt). Thyroxin cannot be made without iodine; deficiency → goitre. */
export function thyroidResponse(iodine) {
  const i = clamp(iodine, 0, 1);
  const goitre = i < 0.5;
  return { thyroxin: i, goitre, neckSwelling: goitre ? (0.5 - i) * 2 : 0 };
}

/** Adrenaline: faster heart and breathing, blood diverted from the digestive system and skin to skeletal muscles. */
export function adrenalineResponse(level) {
  const a = clamp(level, 0, 1);
  return {
    heartRate: Math.round(72 + 58 * a), // beats per minute, illustrative
    breathingRate: Math.round(15 + 13 * a), // breaths per minute, illustrative
    bloodToMuscles: Math.round(20 + 50 * a), // % of blood flow, illustrative
    bloodToDigestionAndSkin: Math.round(35 - 25 * a),
  };
}

/** One minute of the blood sugar / insulin feedback loop. capacity 0..1 = how much insulin the pancreas can make. */
export function bloodSugarStep({ sugar, insulin }, { capacity = 1, mealInput = 0, injected = 0 } = {}) {
  const dSugar = mealInput + 0.45 - (0.0005 + 0.00045 * (insulin + injected)) * sugar;
  const target = capacity * (10 + 0.5 * Math.max(0, sugar - 90)); // pancreas detects high sugar → more insulin
  const dInsulin = 0.05 * (target - insulin);
  return { sugar: Math.max(40, sugar + dSugar), insulin: Math.max(0, insulin + dInsulin) };
}

/** Meal sugar entering the blood `minutesSinceMeal` after eating (illustrative). */
export function mealInput(minutesSinceMeal) {
  if (minutesSinceMeal == null || minutesSinceMeal < 0) return 0;
  return 3.5 * Math.exp(-minutesSinceMeal / 30);
}

/** Insulin from an injection given at `injectAt`, fading over a few hours (illustrative units). */
export function injectedInsulin(t, injectAt, dose = 35) {
  if (injectAt == null || t < injectAt) return 0;
  return dose * Math.exp(-(t - injectAt) / 120);
}

/**
 * Fasting, then a meal at minute `mealAt`. capacity 1 = healthy pancreas, 0.15 = diabetes.
 * injectAt: minute an insulin injection is given (null = none). One sample per minute, illustrative mg/dL.
 */
export function simulateBloodSugar({ capacity = 1, minutes = 240, mealAt = 20, meal = true, injectAt = null } = {}) {
  let state = { sugar: 90, insulin: 10 };
  for (let t = 0; t < 2000; t += 1) state = bloodSugarStep(state, { capacity });
  const samples = [];
  for (let t = 0; t <= minutes; t += 1) {
    state = bloodSugarStep(state, { capacity, mealInput: meal ? mealInput(t - mealAt) : 0, injected: injectedInsulin(t, injectAt) });
    samples.push({ t, sugar: state.sugar, insulin: state.insulin });
  }
  return samples;
}

export function summariseBloodSugar(samples) {
  const fasting = samples[0].sugar;
  const peak = samples.reduce((best, s) => (s.sugar > best.sugar ? s : best), samples[0]);
  const end = samples[samples.length - 1].sugar;
  return { fasting, peak: peak.sugar, peakAt: peak.t, end, highAfterMeal: end > 125 || fasting > 125 };
}

export const SUGAR_BAND = { low: 70, high: 140 }; // illustrative normal range, mg/dL
