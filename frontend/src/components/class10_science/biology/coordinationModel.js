// Pure science logic for the Class 10 "Control and Coordination" lab (NCERT Chapter 6).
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

// ---------- 6.1 Neuron: dendrite → cell body → axon → nerve ending → synapse → next dendrite ----------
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

/** Parts an impulse visits when the dendrite of `startNeuron` is stimulated. Travel is one way only. */
export function impulseRoute(startNeuron = 1) {
  const startIndex = NEURON_PARTS.findIndex((part) => part.id === `dendrite-${startNeuron}`);
  if (startIndex < 0) return [];
  return NEURON_PARTS.slice(startIndex);
}

/** Which part the impulse is in at progress 0..1 along its route. */
export function impulseAt(progress, startNeuron = 1) {
  const route = impulseRoute(startNeuron);
  if (!route.length) return null;
  const index = clamp(Math.floor(clamp(progress, 0, 0.9999) * route.length), 0, route.length - 1);
  return route[index];
}

// ---------- 6.1.1 Reflex arc timing (illustrative values) ----------
export const NERVE_SPEED_M_PER_S = 50; // illustrative conduction speed
export const SYNAPSE_DELAY_MS = 1; // illustrative delay per synapse
export const THINKING_MS = 200; // illustrative time for the thinking fore-brain to decide

/**
 * Time from touching the hot object to the muscle pulling the hand back.
 * path: 'reflex' (receptor → sensory neuron → spinal cord relay → motor neuron → muscle)
 *       'brain'  (the signal goes up to the brain, which thinks and sends the order back)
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

/** Heat exposure grows with contact time (illustrative, 0..1). */
export function heatExposure(contactMs) {
  return clamp(contactMs / 250, 0, 1);
}

// ---------- 6.1.2 Human brain ----------
export const BRAIN_REGIONS = {
  cerebrum: { name: 'Cerebrum', part: 'Fore-brain', does: 'Main thinking part. Sensory areas for hearing, smell and sight; motor areas move voluntary muscles.' },
  hypothalamus: { name: 'Hypothalamus', part: 'Fore-brain', does: 'Part of the fore-brain. Releases hormones that act on the pituitary gland.' },
  pituitary: { name: 'Pituitary gland', part: 'Endocrine gland', does: 'Secretes growth hormone and other hormones.' },
  midbrain: { name: 'Mid-brain', part: 'Mid-brain', does: 'With the hind-brain, controls many involuntary actions.' },
  pons: { name: 'Pons', part: 'Hind-brain', does: 'Part of the hind-brain, which controls many involuntary actions.' },
  medulla: { name: 'Medulla', part: 'Hind-brain', does: 'Controls involuntary actions: blood pressure, salivation, vomiting.' },
  cerebellum: { name: 'Cerebellum', part: 'Hind-brain', does: 'Precision of voluntary actions; posture and balance of the body.' },
  spinal: { name: 'Spinal cord', part: 'Central nervous system', does: 'Carries nerves to and from the brain; reflex arcs form here.' },
};

export const BRAIN_TASKS = [
  { id: 'think', label: 'Think and decide', region: 'cerebrum', kind: 'voluntary' },
  { id: 'move-chair', label: 'Move a chair', region: 'cerebrum', kind: 'voluntary' },
  { id: 'smell', label: 'Smell an agarbatti', region: 'cerebrum', kind: 'sensory' },
  { id: 'full', label: 'Feel full after eating', region: 'hypothalamus', kind: 'hunger centre' },
  { id: 'salivation', label: 'Mouth waters (salivation)', region: 'medulla', kind: 'involuntary' },
  { id: 'blood-pressure', label: 'Control blood pressure', region: 'medulla', kind: 'involuntary' },
  { id: 'vomit', label: 'Vomiting', region: 'medulla', kind: 'involuntary' },
  { id: 'walk', label: 'Walk in a straight line', region: 'cerebellum', kind: 'precision and balance' },
  { id: 'cycle', label: 'Ride a bicycle', region: 'cerebellum', kind: 'precision and balance' },
  { id: 'pencil', label: 'Pick up a pencil', region: 'cerebellum', kind: 'precision and balance' },
  { id: 'withdraw', label: 'Pull hand from a flame', region: 'spinal', kind: 'reflex' },
];

export function regionForTask(taskId) {
  return BRAIN_TASKS.find((task) => task.id === taskId)?.region ?? null;
}

export function tasksForRegion(regionId) {
  return BRAIN_TASKS.filter((task) => task.region === regionId);
}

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

// ---------- 6.1.4 Muscle cells shorten when proteins rearrange ----------
/** activation 0..1 → relative cell length (1 relaxed, 0.7 fully shortened) and protein overlap 0..1. */
export function muscleCellState(activation) {
  const a = clamp(activation, 0, 1);
  return { length: 1 - 0.3 * a, overlap: 0.25 + 0.75 * a, shortened: a > 0.5 };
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

/** Water in the motor cells at the leaf base, as % of the open-leaf amount. Cells lose water → shrink → leaf folds. */
export function motorCellWater(fold) {
  return Math.round(100 - 45 * clamp(fold, 0, 1));
}

/** Seedling movement needs growth; the touch response does not. */
export function plantMovement({ kind, growthAllowed = true, days = 0, touched = false }) {
  if (kind === 'sensitive') return { moves: touched, cause: 'change in water content of cells', speed: 'quick', growth: false };
  const progress = growthAllowed ? clamp(days / 6, 0, 1) : 0;
  return { moves: progress > 0, progress, cause: 'growth', speed: 'slow', growth: true };
}

// ---------- 6.2.2 Tropisms (directional growth) ----------
// Angles are in degrees from straight up, clockwise positive (−90 = pointing left, 90 = right, 180 = down).

export function normaliseAngle(angle) {
  let a = ((angle + 180) % 360 + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
}

/** Target directions for shoot and root for a stimulus. */
export function tropismTargets(stimulus, { lightAngle = 0, waterSide = 1 } = {}) {
  if (stimulus === 'light') {
    // Phototropism: shoot bends towards light, root bends away from it (Activity 6.2).
    return { shoot: lightAngle, root: normaliseAngle(lightAngle + 180), rule: 'Shoot towards light; root away from light' };
  }
  if (stimulus === 'gravity') {
    return { shoot: 0, root: 180, rule: 'Shoot grows up, away from the earth; root grows down' };
  }
  if (stimulus === 'water') {
    return { shoot: 0, root: waterSide > 0 ? 135 : -135, rule: 'Root grows towards water (hydrotropism)' };
  }
  return { shoot: 0, root: 180, rule: '' };
}

/**
 * Grows an organ as a chain of segments. Old segments keep their direction; each new segment turns toward `target`.
 * Returns points and the tip direction.
 */
export function growOrgan({ startAngle = 0, target = 0, days = 0, segmentsPerDay = 3, turnPerSegment = 14, segmentLength = 14, origin = [0, 0] }) {
  const count = Math.max(0, Math.round(days * segmentsPerDay));
  const points = [origin];
  let angle = startAngle;
  let [x, y] = origin;
  for (let i = 0; i < count; i += 1) {
    let diff = normaliseAngle(target - angle);
    // A shoot turned upside down turns back through 'up'; a root through 'down'.
    if (Math.abs(diff) === 180) diff = (Math.abs(target) < 90) === (angle > 0) ? -180 : 180;
    angle = normaliseAngle(angle + clamp(diff, -turnPerSegment, turnPerSegment));
    const rad = (angle * Math.PI) / 180;
    x += Math.sin(rad) * segmentLength;
    y -= Math.cos(rad) * segmentLength;
    points.push([x, y]);
  }
  return { points, tipAngle: angle };
}

/** Auxin made at the shoot tip collects on the side away from light. Returns share on the shaded side (0.5 = even). */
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

// ---------- Plant hormones ----------
export const PLANT_HORMONES = [
  { id: 'auxin', name: 'Auxin', effect: 'Made at the shoot tip; helps cells grow longer.', promotes: true },
  { id: 'gibberellin', name: 'Gibberellins', effect: 'Help in the growth of the stem.', promotes: true },
  { id: 'cytokinin', name: 'Cytokinins', effect: 'Promote cell division; more in fruits and seeds.', promotes: true },
  { id: 'abscisic', name: 'Abscisic acid', effect: 'Inhibits growth; its effects include wilting of leaves.', promotes: false },
];

/** Illustrative plant response to added hormones (each flag true = extra hormone supplied). */
export function plantHormoneResponse({ auxin = false, gibberellin = false, cytokinin = false, abscisic = false }) {
  const growthFactor = abscisic ? 0.35 : 1;
  const stemHeight = Math.round((100 + (gibberellin ? 60 : 0) + (auxin ? 25 : 0)) * growthFactor);
  const tipCellLength = auxin ? 1.6 : 1;
  const fruitCells = cytokinin ? 16 : 4;
  return { stemHeight, tipCellLength, fruitCells, wilting: abscisic, growthFactor };
}

// ---------- 6.3 Hormones in animals (Table 6.1, Fig. 6.7) ----------
export const GLANDS = [
  { id: 'hypothalamus', name: 'Hypothalamus', hormone: 'Releasing hormones', fn: 'Stimulates the pituitary gland to release hormones' },
  { id: 'pituitary', name: 'Pituitary gland', hormone: 'Growth hormone', fn: 'Stimulates growth in all organs' },
  { id: 'thyroid', name: 'Thyroid gland', hormone: 'Thyroxin', fn: 'Regulates metabolism for body growth' },
  { id: 'adrenal', name: 'Adrenal gland', hormone: 'Adrenaline', fn: 'Prepares the body to fight or run away' },
  { id: 'pancreas', name: 'Pancreas', hormone: 'Insulin', fn: 'Regulates blood sugar level' },
  { id: 'testes', name: 'Testes', hormone: 'Testosterone', fn: 'Changes of puberty in males', sex: 'male' },
  { id: 'ovaries', name: 'Ovaries', hormone: 'Oestrogen', fn: 'Development of female sex organs, regulates menstrual cycle', sex: 'female' },
];

export function glandById(id) {
  return GLANDS.find((gland) => gland.id === id) ?? null;
}

/** Thyroid: iodine 0..1 (1 = iodised salt). Thyroxin cannot be made without iodine; deficiency → goitre. */
export function thyroidResponse(iodine) {
  const i = clamp(iodine, 0, 1);
  const thyroxin = i;
  const goitre = i < 0.5;
  const neckSwelling = goitre ? (0.5 - i) * 2 : 0;
  return { thyroxin, goitre, neckSwelling };
}

/** Growth hormone (pituitary) during childhood, 0..1 of normal → adult height outcome. */
export function growthOutcome(growthHormone) {
  const g = clamp(growthHormone, 0, 1.5);
  const heightCm = Math.round(110 + 55 * Math.min(g, 1) + 60 * Math.max(0, g - 1));
  const label = g < 0.6 ? 'Dwarfism (growth hormone deficient in childhood)' : g > 1.2 ? 'Very tall' : 'Normal growth';
  return { heightCm, label, deficient: g < 0.6 };
}

/** Adrenaline: heart beats faster, breathing rate rises, blood diverted from digestive system and skin to skeletal muscles. */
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
export function bloodSugarStep({ sugar, insulin }, { capacity = 1, mealInput = 0 } = {}) {
  const dSugar = mealInput + 0.45 - (0.0005 + 0.00045 * insulin) * sugar;
  const target = capacity * (10 + 0.5 * Math.max(0, sugar - 90)); // pancreas detects high sugar → more insulin
  const dInsulin = 0.05 * (target - insulin);
  return { sugar: Math.max(40, sugar + dSugar), insulin: Math.max(0, insulin + dInsulin) };
}

/** Simulates fasting then a meal at minute `mealAt`. Returns one sample per minute (illustrative mg/dL and insulin units). */
export function simulateBloodSugar({ capacity = 1, minutes = 300, mealAt = 20, meal = true } = {}) {
  let state = { sugar: 90, insulin: 10 };
  for (let t = 0; t < 2000; t += 1) state = bloodSugarStep(state, { capacity });
  const samples = [];
  for (let t = 0; t <= minutes; t += 1) {
    const mealInput = meal && t >= mealAt ? 3.5 * Math.exp(-(t - mealAt) / 30) : 0;
    state = bloodSugarStep(state, { capacity, mealInput });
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

/** Puberty hormones rise at about 10–12 years (illustrative curve, 0..1). */
export function pubertyHormone(age) {
  return clamp((age - 9) / 4, 0, 1);
}

/** Adds new growth to an existing organ. Old segments keep their direction (Activity 6.2). */
export function extendOrgan(organ, target, days, options = {}) {
  const last = organ.points[organ.points.length - 1];
  const grown = growOrgan({ ...options, startAngle: organ.tipAngle, target, days, origin: last });
  return { points: [...organ.points, ...grown.points.slice(1)], tipAngle: grown.tipAngle };
}

/** Turns an organ (with its pot or flask) by `degrees` clockwise about `centre`. */
export function rotateOrgan(organ, degrees, [cx, cy]) {
  const rad = (degrees * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const points = organ.points.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
  });
  return { points, tipAngle: normaliseAngle(organ.tipAngle + degrees) };
}

// ================= Game rules (used by the playable levels) =================

/**
 * Neuron relay: each slot holds a neuron placed 'forward' (dendrite towards the receptor),
 * 'reversed' (axon towards the receptor) or null (empty). The impulse enters a neuron only at its
 * dendrite and leaves only from its axon ending, so a reversed neuron or a gap stops it.
 */
export function relayOutcome(orientations) {
  for (let i = 0; i < orientations.length; i += 1) {
    if (orientations[i] == null) return { complete: false, stopAt: i, reason: 'gap' };
    if (orientations[i] === 'reversed') return { complete: false, stopAt: i, reason: 'reversed' };
  }
  return { complete: orientations.length > 0, stopAt: null, reason: null };
}

/** Receptors from section 6.1: which stimulus each detects. */
export const RECEPTORS = {
  tongue: { organ: 'Tongue', receptor: 'Gustatory receptors', stimulus: 'Sugar', sense: 'taste' },
  nose: { organ: 'Nose', receptor: 'Olfactory receptors', stimulus: 'Agarbatti smoke', sense: 'smell' },
  skin: { organ: 'Skin', receptor: 'Heat and pain receptors', stimulus: 'Hot pin', sense: 'touch' },
};

// Reflex arc (Fig. 6.2): each neuron belongs in one place.
export const REFLEX_SLOTS = {
  sensory: { label: 'Sensory neuron', place: 'skin → spinal cord' },
  relay: { label: 'Relay neuron', place: 'inside the spinal cord' },
  motor: { label: 'Motor neuron', place: 'spinal cord → muscle' },
};

/** Short verdict (fits a scene toast) when a neuron card is dropped on a path of the reflex arc. */
export function reflexSlotVerdict(neuronId, slotId) {
  if (neuronId === slotId) return { correct: true, reason: `${REFLEX_SLOTS[slotId].label} in place` };
  const neuron = REFLEX_SLOTS[neuronId];
  return { correct: false, reason: neuron ? `No: the ${neuron.label.toLowerCase()} goes ${neuron.place}` : 'Not a neuron of the reflex arc' };
}

/** Burn on the hand after a response time in ms (0..1), from heatExposure. */
export function burnAfter(responseMs) {
  return heatExposure(Math.max(0, responseMs));
}

// Brain sorter: reasons shown when a card lands on the wrong part.
const REGION_REASON = {
  cerebrum: 'thinking and senses use the cerebrum',
  hypothalamus: 'hunger centre is in the hypothalamus',
  medulla: 'involuntary: the medulla controls it',
  cerebellum: 'balance and precision: cerebellum',
  spinal: 'a reflex: the spinal cord handles it',
};

export function brainDropVerdict(taskId, regionId) {
  const task = BRAIN_TASKS.find((item) => item.id === taskId);
  if (!task) return { correct: false, reason: 'Unknown action' };
  if (task.region === regionId) return { correct: true, reason: `${BRAIN_REGIONS[regionId].name} controls this.` };
  return { correct: false, reason: `Not here: ${REGION_REASON[task.region]}` };
}

// Protection: which structure protects which organ.
export const PROTECTORS = {
  skull: { name: 'Skull (bony box)', protects: 'brain' },
  fluid: { name: 'Fluid-filled balloon', protects: 'brain' },
  vertebrae: { name: 'Vertebral column', protects: 'spinal' },
};

export function protectorFits(tool, organ) {
  return PROTECTORS[tool]?.protects === organ;
}

/** Damage 0..1 when the organ falls from `heightShare` (0..1 of the tower) with its protection. */
export function dropDamage(organ, heightShare, protection = {}) {
  return shockReachingTissue({
    impact: clamp(heightShare, 0, 1),
    organ,
    skull: Boolean(protection.skull),
    fluid: Boolean(protection.fluid),
    vertebrae: Boolean(protection.vertebrae),
  });
}

// Muscle: every impulse raises activation; it fades when impulses stop (illustrative).
export function muscleActivationStep(activation, dt, impulses = 0) {
  return clamp(activation * Math.exp(-dt / 0.9) + impulses * 0.22, 0, 1);
}

/** Forearm angle (degrees lifted, 0..100) for an activation and a weight in kg. Heavier weights need more activation. */
export function armLift(activation, weightKg = 2) {
  const needed = clamp(0.15 + weightKg * 0.07, 0, 0.9);
  if (activation <= needed) return 0;
  return Math.round(clamp((activation - needed) / (1 - needed), 0, 1) * 100);
}

// Hormones: drag a hormone label onto the gland that secretes it (Table 6.1).
export function hormoneMatches(hormone, glandId) {
  return glandById(glandId)?.hormone === hormone;
}

export const SUGAR_BAND = { low: 70, high: 165 }; // illustrative healthy band for the game

/** Insulin injection used in the diabetes challenge (illustrative units added to blood). */
export function injectInsulin(state, dose = 35) {
  return { ...state, insulin: state.insulin + dose };
}

/** Steady fasting state for a pancreas with this capacity. */
export function fastingState(capacity = 1) {
  let state = { sugar: 90, insulin: 10 };
  for (let t = 0; t < 2000; t += 1) state = bloodSugarStep(state, { capacity });
  return state;
}

/** Meal sugar entering the blood `minutesSinceMeal` after eating. */
export function mealInput(minutesSinceMeal) {
  if (minutesSinceMeal == null || minutesSinceMeal < 0) return 0;
  return 3.5 * Math.exp(-minutesSinceMeal / 30);
}

/** Thyroxin follows iodine in the diet slowly: one step per week. */
export function thyroidWeek(state, iodisedSalt) {
  const iodine = clamp(state.iodine + ((iodisedSalt ? 1 : 0) - state.iodine) * 0.35, 0, 1);
  const swelling = clamp(state.swelling + (iodine < 0.5 ? 0.18 : -0.22), 0, 1);
  return { iodine, swelling, thyroxin: thyroidResponse(iodine).thyroxin, goitre: swelling > 0.35 };
}

/** Height (cm) of a person at `age` years with growth hormone level `gh` in childhood (1 normal). */
export function heightAtAge(age, gh = 1) {
  const adult = growthOutcome(gh).heightCm;
  const a = clamp(age, 0, 20);
  const birth = 50;
  const share = a >= 18 ? 1 : 1 - Math.exp(-a / 5.2) * (1 - a / 60);
  return Math.round(birth + (adult - birth) * clamp(share / (1 - Math.exp(-18 / 5.2) * 0.7), 0, 1));
}

/** Two kinds of plant movement: the touch response needs no growth, directional movement does. */
export function seedlingBend(days, growing = true) {
  return growing ? clamp(days / 4, 0, 1) : 0;
}

/** Turning the flask half-way round on the table mirrors it left-to-right about the flask's axis `cx`. */
export function mirrorOrgan(organ, cx) {
  return { points: organ.points.map(([x, y]) => [2 * cx - x, y]), tipAngle: normaliseAngle(-organ.tipAngle) };
}

/** Where each plant hormone acts in the hormone level (NCERT 6.2.2). */
export const PLANT_HORMONE_TARGET = {
  auxin: { part: 'tip', hint: 'Auxin is made at the shoot tip' },
  gibberellin: { part: 'stem', hint: 'Gibberellins help the stem grow' },
  cytokinin: { part: 'fruit', hint: 'Cytokinins: fast cell division in fruit' },
  abscisic: { part: 'leaf', hint: 'Abscisic acid: look for wilting leaves' },
};

export function plantHormoneVerdict(hormoneId, part) {
  const target = PLANT_HORMONE_TARGET[hormoneId];
  if (!target) return { correct: false, reason: 'Unknown hormone' };
  return target.part === part ? { correct: true, reason: target.hint } : { correct: false, reason: target.hint };
}

/** Tendril touching a support: the side in contact grows more slowly, so the tendril curls toward it. */
export function tendrilCurl(daysInContact) {
  const { contactSideGrowth, farSideGrowth, turns } = tendrilCoil(daysInContact);
  return { turns, curlsTowardSupport: contactSideGrowth < farSideGrowth };
}
