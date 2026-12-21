import React, { useState } from 'react';
import { Lesson, Prompt, Segments, Caption, Picture, Split } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import OpticalBench from './MirrorCanvas.jsx';
import { PHOTOS, LIGHT_CREDITS, Photo, MoveObjectStep, PredictStep, RayRulesStep, BuildRaysStep, PartsStep, BeamStep, SignStep, FormulaStep, ExampleStep } from './MirrorChallenges.jsx';
import './lt-light.css';

// Spherical mirrors, NCERT Class 10 Science sections 9.2 – 9.2.4. One lesson per topic.

const F = 15;

/* ---------- 9.2 Spherical mirrors ---------- */
function SpoonStep() {
  const [side, setSide] = useState('inner');
  const p = side === 'inner' ? PHOTOS.spoonConcave : PHOTOS.spoonConvex;
  return <>
    <Prompt kicker="Observe">A shining spoon is a curved mirror (Activity 9.1). Tap a side of the spoon.</Prompt>
    <Segments label="Side of the spoon" value={side} onChange={setSide} options={[{ value: 'inner', label: 'Inner side (curved in)' }, { value: 'outer', label: 'Outer side (bulging out)' }]} />
    <Picture src={p.src} w={p.w} h={p.h} alt={p.alt} maxHeight={380} />
    {p.note && <p className="lt-photo-note">{p.note}</p>}
    <Caption term={side === 'inner' ? 'Concave mirror' : 'Convex mirror'}>{side === 'inner'
      ? 'The inner surface curves inwards, towards the centre of the sphere. Seen from arm’s length, your face looks upside down.'
      : 'The outer surface bulges outwards. Your face looks upright and smaller, and you see a wide view around it.'}</Caption>
  </>;
}

const MIRROR_PARTS = [
  { id: 'P', label: 'Pole P', mark: 'P', text: 'The centre of the reflecting surface. It lies on the mirror.' },
  { id: 'C', label: 'Centre C', term: 'Centre of curvature C', mark: 'C', text: 'The centre of the sphere the mirror is part of. It is not on the mirror; for a concave mirror it is in front.' },
  { id: 'R', label: 'Radius R', term: 'Radius of curvature R', mark: 'R', text: 'The radius of that sphere, the distance PC. For small mirrors R = 2f, so F is midway between P and C.' },
  { id: 'axis', label: 'Principal axis', mark: 'axis', text: 'The straight line through P and C. It is normal to the mirror at its pole.' },
  { id: 'F', label: 'Focus F', term: 'Principal focus F', mark: 'F', beam: true, text: 'Rays parallel to the principal axis meet at F after reflection. PF is the focal length f.' },
];

function ConvexSpreadStep() {
  const [kind, setKind] = useState('concave-mirror');
  return <>
    <Prompt kicker="Observe">Send a parallel beam to each mirror. Tap a mirror.</Prompt>
    <Segments label="Mirror" value={kind} onChange={setKind} options={[{ value: 'concave-mirror', label: 'Concave' }, { value: 'convex-mirror', label: 'Convex' }]} />
    <Split side={<Photo photo={kind === 'concave-mirror' ? PHOTOS.solar : PHOTOS.road} maxHeight={220} />}>
      <OpticalBench device={kind} f={F} beam beamRays={5} marks={['P', 'F', 'C']} />
    </Split>
    <Caption term={kind === 'concave-mirror' ? 'Converging mirror' : 'Diverging mirror'}>{kind === 'concave-mirror'
      ? 'The reflected rays meet at F in front of the mirror.'
      : 'The reflected rays spread out. Traced back (dashed), they appear to come from F behind the mirror.'}</Caption>
  </>;
}

/* ---------- 9.2.1 uses of spherical mirrors ---------- */
const USES = {
  torch: { label: 'Torch', photo: 'torch', term: 'Concave mirror: reflector', text: 'The bulb sits at the focus of a concave mirror, so the reflected light leaves as a strong parallel beam.' },
  shaving: { label: 'Shaving mirror', photo: 'shaving', term: 'Concave mirror: face inside F', text: 'Your face is between P and F, so you see an erect, enlarged image.' },
  solar: { label: 'Solar cooker', photo: 'solarLeh', term: 'Concave mirror: sunlight to a point', text: 'Large concave mirrors bring sunlight to the focus to heat a pot. Far-away people look upside down in it: their image is real and inverted.' },
  wing: { label: 'Rear-view mirror', photo: 'wing', term: 'Convex mirror', text: 'It always gives an erect, diminished image and a wider field of view, so the driver sees more of the traffic behind.' },
};

function UsesStep() {
  const [use, setUse] = useState('torch');
  const u = USES[use];
  return <>
    <Prompt kicker="Explore">Tap a use. Which mirror is it, and why?</Prompt>
    <Segments label="Use" value={use} onChange={setUse} options={Object.entries(USES).map(([value, x]) => ({ value, label: x.label }))} />
    <Photo photo={PHOTOS[u.photo]} maxHeight={360} />
    <Caption term={u.term}>{u.text}</Caption>
  </>;
}

/* ---------- lessons ---------- */
const LESSONS = {
  'spherical-mirrors': {
    section: '9.2 Spherical mirrors',
    steps: [
      { id: 'spoon', title: 'A spoon is a curved mirror', render: () => <SpoonStep /> },
      { id: 'parts', title: 'Pole, centre and principal axis', render: () => <PartsStep device="concave-mirror" f={F} parts={MIRROR_PARTS} photo={PHOTOS.concaveMirror} /> },
      { id: 'sun', title: 'Find the focus with sunlight', render: () => <BeamStep device="concave-mirror" f={F} photo={PHOTOS.solar} prompt="Activity 9.2: sunlight falls on a concave mirror. Move the paper to get the sharpest, brightest spot." /> },
      { id: 'convex', title: 'Concave and convex mirrors', render: () => <ConvexSpreadStep /> },
    ],
    check: { question: 'The radius of curvature of a spherical mirror is 20 cm. What is its focal length?', choices: [{ value: '10', label: '10 cm' }, { value: '20', label: '20 cm' }, { value: '40', label: '40 cm' }], answer: '10', explanation: 'For small mirrors R = 2f, so f = R/2 = 10 cm.' },
  },
  'image-formation-by-spherical-mirrors': {
    section: '9.2.1 Image formation by spherical mirrors',
    steps: [
      { id: 'move', title: 'Move the object: concave mirror', render: () => <MoveObjectStep device="concave-mirror" f={F} photo={PHOTOS.shaving} /> },
      { id: 'predict', title: 'Predict the image', render: () => <PredictStep device="concave-mirror" f={F} photo={PHOTOS.concaveMirror} /> },
      { id: 'convex', title: 'A convex mirror', render: () => <MoveObjectStep device="convex-mirror" f={F} start={2.4} photo={PHOTOS.road} prompt={<>Drag the object near and far from the convex mirror. Does the image ever change its nature?</>} /> },
      { id: 'uses', title: 'Uses of spherical mirrors', render: () => <UsesStep /> },
    ],
    check: { question: 'Where should an object be placed in front of a concave mirror to get an erect, enlarged image?', choices: [{ value: 'fp', label: 'Between P and F' }, { value: 'c', label: 'At C' }, { value: 'beyond', label: 'Beyond C' }], answer: 'fp', explanation: 'Only between P and F does a concave mirror give a virtual, erect and enlarged image (Table 9.1).' },
  },
  'spherical-mirror-ray-diagrams': {
    section: '9.2.2 Representation of images using ray diagrams',
    steps: [
      { id: 'rules', title: 'Four useful rays', render: () => <RayRulesStep device="concave-mirror" f={F} photo={PHOTOS.concaveMirror} /> },
      { id: 'real', title: 'Two rays locate the image', render: () => <BuildRaysStep device="concave-mirror" f={F} start={2.6} photo={PHOTOS.concaveMirror} /> },
      { id: 'virtual', title: 'Object between P and F', render: () => <BuildRaysStep device="concave-mirror" f={F} start={0.55} photo={PHOTOS.shaving} prompt={<>The object is between P and F. Add two rays. They spread out, so follow their dashed extensions <b>behind</b> the mirror.</>} /> },
      { id: 'convex', title: 'Ray diagram for a convex mirror', render: () => <BuildRaysStep device="convex-mirror" f={F} start={2} photo={PHOTOS.wing} /> },
    ],
    check: { question: 'A ray passing through the centre of curvature of a concave mirror, after reflection…', choices: [{ value: 'back', label: 'is reflected back along the same path' }, { value: 'f', label: 'passes through F' }, { value: 'parallel', label: 'becomes parallel to the axis' }], answer: 'back', explanation: 'A ray through C meets the mirror along the normal, so it retraces its path.' },
  },
  'mirror-sign-convention': {
    section: '9.2.3 Sign convention for spherical mirrors',
    steps: [
      { id: 'concave', title: 'Signs for a concave mirror', render: () => <SignStep device="concave-mirror" f={F} u={30} photo={PHOTOS.concaveMirror} /> },
      { id: 'virtual', title: 'A virtual image', render: () => <SignStep device="concave-mirror" f={F} u={9} photo={PHOTOS.shaving} /> },
      { id: 'convex', title: 'Signs for a convex mirror', render: () => <SignStep device="convex-mirror" f={F} u={30} photo={PHOTOS.wing} /> },
    ],
    check: { question: 'In the New Cartesian Sign Convention, the focal length of a concave mirror is…', choices: [{ value: 'neg', label: 'negative' }, { value: 'pos', label: 'positive' }, { value: 'zero', label: 'zero' }], answer: 'neg', explanation: 'F of a concave mirror is in front of it, to the left of P, so f is negative.' },
  },
  'mirror-formula-and-magnification': {
    section: '9.2.4 Mirror formula and magnification',
    steps: [
      { id: 'formula', title: 'The mirror formula', render: () => <FormulaStep device="concave-mirror" f={F} photo={PHOTOS.concaveMirror} /> },
      { id: 'mag', title: 'Magnification', render: () => <FormulaStep device="concave-mirror" f={F} start={1.6} focus="mag" photo={PHOTOS.shaving} /> },
      { id: 'ex1', title: 'Example 9.1: a rear-view mirror', render: () => <ExampleStep device="convex-mirror" u={5} f={1.5} h={1.2} unit="m"
        question="A convex rear-view mirror has R = 3.00 m. A bus is 5.00 m away. Where is the image?"
        options={[{ value: 'a', label: 'v = +1.15 m, behind the mirror' }, { value: 'b', label: 'v = −1.15 m, in front' }, { value: 'c', label: 'v = +2.14 m, behind the mirror' }]} answer="a"
        working="f = R/2 = +1.50 m, u = −5.00 m. 1/v = 1/f − 1/u = 1/1.50 + 1/5.00 = 6.50/7.50, so v = +1.15 m. m = −v/u = +0.23."
        term="The image is 1.15 m behind the mirror: virtual, erect and 0.23 times the size of the bus." photo={PHOTOS.wing} /> },
      { id: 'ex2', title: 'Example 9.2: where to put the screen', render: () => <ExampleStep device="concave-mirror" u={25} f={15} h={4} scale={11}
        question="A 4.0 cm object is 25.0 cm in front of a concave mirror, f = 15.0 cm. Where should the screen go?"
        options={[{ value: 'a', label: '37.5 cm in front of the mirror' }, { value: 'b', label: '9.4 cm in front of the mirror' }, { value: 'c', label: '37.5 cm behind the mirror' }]} answer="a"
        working="u = −25.0 cm, f = −15.0 cm. 1/v = 1/f − 1/u = −1/15 + 1/25 = −2/75, so v = −37.5 cm. h′ = −v h / u = −6.0 cm."
        term="The image is real, inverted and enlarged: 6.0 cm tall, 37.5 cm in front of the mirror." photo={PHOTOS.concaveMirror} /> },
    ],
    check: { question: 'A mirror gives magnification m = −2. The image is…', choices: [{ value: 'real', label: 'real, inverted, twice the size' }, { value: 'virtual', label: 'virtual, erect, twice the size' }, { value: 'half', label: 'real, erect, half the size' }], answer: 'real', explanation: 'A negative m means a real, inverted image; |m| = 2 means it is twice as tall.' },
  },
};

export default function SphericalMirrorLab({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['image-formation-by-spherical-mirrors'];
  const [step, setStep] = useState(lesson.steps[0].id);
  const current = lesson.steps.find((s) => s.id === step) || lesson.steps[0];
  return <div className="lt-lab">
    <Lesson section={lesson.section} title={lesson.section} steps={lesson.steps} step={current.id} onStep={setStep} credits={LIGHT_CREDITS}>
      <React.Fragment key={current.id}>{current.render()}</React.Fragment>
    </Lesson>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...lesson.check} />
  </div>;
}
