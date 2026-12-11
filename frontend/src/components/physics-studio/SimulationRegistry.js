import { lazy } from 'react';

export const SIMULATIONS = {
  reflection: {
    id: 'reflection-game',
    title: 'Reflection Explorer',
    description: 'Adjust a ray and observe the law of reflection.',
    sourceType: 'original',
    attribution: 'Original eBuddy learning activity.',
    license: null,
    controls: ['ray angle', 'play/pause', 'reset', 'zoom', 'fullscreen'],
    supportsMeasurements: true,
    supportsPlayback: true,
    Component: lazy(() => import('../class10_science/physics/ReflectionGame.jsx')),
  },
  mirrors: {
    id: 'spherical-mirror-lab',
    title: 'Spherical Mirror Lab',
    description: 'Move an object and inspect mirror images and principal rays.',
    sourceType: 'original',
    attribution: 'Original eBuddy ray geometry and mirror calculations.',
    license: null,
    controls: ['object position', 'focal length', 'mirror type', 'ray and label toggles', 'reset', 'zoom', 'fullscreen'],
    supportsMeasurements: false,
    supportsPlayback: false,
    Component: lazy(() => import('../class10_science/physics/SphericalMirrorLab.jsx')),
    supplementary: 'geometric-optics-basics',
  },
  refraction: {
    id: 'refraction-explorer',
    title: 'Refraction Explorer',
    description: 'Change media and incidence angle to explore Snell’s law.',
    sourceType: 'original',
    attribution: 'Original eBuddy implementation using Snell’s law.',
    license: null,
    controls: ['media', 'incident angle', 'angle labels', 'play/pause', 'reset', 'zoom', 'fullscreen'],
    formulas: ['n₁ sin(i) = n₂ sin(r)'],
    supportsMeasurements: true,
    supportsPlayback: true,
    Component: lazy(() => import('../class10_science/physics/RefractionExplorer.jsx')),
  },
  'glass-slab': {
    id: 'glass-slab-lab', title: 'Glass Slab Lab',
    description: 'Trace refraction and lateral displacement through a parallel glass slab.',
    sourceType: 'original', attribution: 'Original eBuddy ray diagram using Snell’s law and slab geometry.', license: null,
    controls: ['incident angle', 'glass refractive index', 'slab thickness'], formulas: ['n₁ sin(i) = n₂ sin(r)'],
    supportsMeasurements: true, supportsPlayback: false,
    Component: lazy(() => import('../class10_science/physics/GlassSlabLab.jsx')),
  },
  'lens-lab': {
    id: 'lens-image-lab', title: 'Lens Image Lab',
    description: 'Explore image position, nature, orientation and magnification for thin lenses.',
    sourceType: 'original', attribution: 'Original eBuddy thin lens calculation and diagram.', license: null,
    controls: ['lens type', 'object distance', 'focal length'], formulas: ['1/v − 1/u = 1/f', 'm = v/u'],
    supportsMeasurements: false, supportsPlayback: false,
    Component: lazy(() => import('../class10_science/physics/LensLab.jsx')),
  },
  'vision-lab': {
    id: 'vision-and-colour-lab', title: 'Vision & Colour Lab',
    description: 'Visual models for the eye, accommodation, vision correction, prisms and atmospheric optics.',
    sourceType: 'original', attribution: 'Original eBuddy schematic learning models; atmospheric effects are qualitative.', license: null,
    controls: ['near/far accommodation', 'vision defect and corrective lens', 'prism rotation and incidence angle', 'atmospheric layers and scattering inputs'],
    formulas: ['Snell’s law in a prism', 'Rayleigh scattering varies approximately as 1/λ⁴'], supportsMeasurements: false, supportsPlayback: false,
    Component: lazy(() => import('../class10_science/physics/VisionLab.jsx')),
  },
  'electricity-lab': {
    id: 'electricity-lab', title: 'Electricity Lab',
    description: 'Interactive low-voltage circuit schematics and numerical experiments for Class 10 electricity.',
    sourceType: 'original', attribution: 'Original eBuddy models using standard circuit and electricity relations.', license: null,
    controls: ['toggle cell, switch, bulb, resistor, ammeter and voltmeter', 'voltage and resistance', 'wire material, length, area and temperature', 'series and parallel resistors', 'heating time and current'],
    formulas: ['V = IR', 'R = ρL/A', 'H = I²Rt', 'P = VI'], supportsMeasurements: false, supportsPlayback: false,
    Component: lazy(() => import('../class10_science/physics/ElectricityLab.jsx')),
  },
  'magnetism-lab': {
    id: 'magnetism-lab', title: 'Magnetism Lab',
    description: 'Qualitative models of magnetic fields, electromagnets, force and domestic circuit safety.',
    sourceType: 'original', attribution: 'Original eBuddy schematic illustrations; domestic circuit is an educational diagram only.', license: null,
    controls: ['current and field direction', 'wire distance', 'coil turns and radius', 'solenoid length and core material', 'force angle', 'domestic circuit fault and fuse'],
    formulas: ['B = μ₀I/(2πr)', 'B = μ₀NI/(2R)', 'B ≈ μ₀μᵣNI/L', 'F = BIL sin θ'], supportsMeasurements: false, supportsPlayback: false,
    Component: lazy(() => import('../class10_science/physics/MagnetismLab.jsx')),
  },
  'geometric-optics-basics': {
    id: 'geometric-optics-basics',
    title: 'Geometric Optics: Basics',
    description: 'An additional PhET activity for introductory lens and mirror exploration.',
    sourceType: 'phet-html',
    attribution: 'Simulation by PhET Interactive Simulations, University of Colorado Boulder.',
    license: 'CC BY-NC 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/',
    sourceUrl: 'https://github.com/phetsims/geometric-optics-basics',
    controls: ['controls are provided by the PhET simulation'],
    supportsMeasurements: false,
    supportsPlayback: false,
    Component: lazy(() => import('../class10_science/physics/GeometricOpticsSimulation.jsx')),
  },
};

const TOPIC_SIMULATION = new Map([
  ['reflection-of-light', 'reflection'],
  ['spherical-mirrors', 'mirrors'],
  ['image-formation-by-spherical-mirrors', 'mirrors'],
  ['spherical-mirror-ray-diagrams', 'mirrors'],
  ['mirror-sign-convention', 'mirrors'],
  ['mirror-formula-and-magnification', 'mirrors'],
  ['refraction-of-light', 'refraction'],
  ['refractive-index', 'refraction'],
  ['refraction-through-glass-slab', 'glass-slab'],
  ['refraction-by-spherical-lenses', 'lens-lab'],
  ['image-formation-by-lenses', 'lens-lab'],
  ['lens-ray-diagrams', 'lens-lab'],
  ['lens-sign-convention', 'lens-lab'],
  ['lens-formula-and-magnification', 'lens-lab'],
  ['power-of-a-lens', 'lens-lab'],
  ['human-eye', 'vision-lab'],
  ['power-of-accommodation', 'vision-lab'],
  ['defects-of-vision', 'vision-lab'],
  ['refraction-through-prism', 'vision-lab'],
  ['dispersion-white-light', 'vision-lab'],
  ['atmospheric-refraction', 'vision-lab'],
  ['scattering-of-light', 'vision-lab'],
  ['tyndall-effect', 'vision-lab'],
  ['blue-sky-scattering', 'vision-lab'],
  ['electric-current-circuit', 'electricity-lab'],
  ['electric-potential-difference', 'electricity-lab'],
  ['circuit-diagram', 'electricity-lab'],
  ['ohms-law', 'electricity-lab'],
  ['factors-resistance', 'electricity-lab'],
  ['resistance-system-resistors', 'electricity-lab'],
  ['resistors-series', 'electricity-lab'],
  ['resistors-parallel', 'electricity-lab'],
  ['heating-effect-electric-current', 'electricity-lab'],
  ['practical-heating-effect', 'electricity-lab'],
  ['electric-power', 'electricity-lab'],
  ['magnetic-field-field-lines', 'magnetism-lab'],
  ['magnetic-field-current', 'magnetism-lab'],
  ['magnetic-field-straight-conductor', 'magnetism-lab'],
  ['right-hand-thumb-rule', 'magnetism-lab'],
  ['magnetic-field-circular-loop', 'magnetism-lab'],
  ['magnetic-field-solenoid', 'magnetism-lab'],
  ['force-on-current-carrying-conductor', 'magnetism-lab'],
  ['domestic-electric-circuits', 'magnetism-lab'],
]);

export function getSimulationForTopic(topicId) {
  const simulationId = TOPIC_SIMULATION.get(topicId);
  return simulationId ? SIMULATIONS[simulationId] : null;
}

const chapterForSimulation = {
  reflection: 'chapter-09', mirrors: 'chapter-09', refraction: 'chapter-09', 'glass-slab': 'chapter-09',
  'lens-lab': 'chapter-09', 'geometric-optics-basics': 'chapter-09', 'vision-lab': 'chapter-10',
  'electricity-lab': 'chapter-11', 'magnetism-lab': 'chapter-12',
};

for (const [key, simulation] of Object.entries(SIMULATIONS)) {
  simulation.chapterId = chapterForSimulation[key];
  simulation.topicIds = [...TOPIC_SIMULATION.entries()].filter(([, id]) => id === key).map(([topicId]) => topicId);
  simulation.learningObjectives = simulation.learningObjectives || [simulation.description];
  simulation.teacherExplanation = simulation.teacherExplanation || simulation.description;
  simulation.quizConfiguration = simulation.quizConfiguration || { source: 'topic practice', available: simulation.topicIds.length > 0 };
}
