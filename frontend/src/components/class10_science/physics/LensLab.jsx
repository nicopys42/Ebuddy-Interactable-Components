import React, { useState } from 'react';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Split, Picture } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import OpticalBench from './MirrorCanvas.jsx';
import { PHOTOS, LIGHT_CREDITS, Photo, Readout, MoveObjectStep, PredictStep, RayRulesStep, BuildRaysStep, PartsStep, BeamStep, SignStep, FormulaStep, ExampleStep } from './MirrorChallenges.jsx';
import './lt-light.css';

// Spherical lenses, NCERT Class 10 Science sections 9.3.3 – 9.3.8. One lesson per topic.

const F = 15;

/* ---------- 9.3.3 two kinds of lens ---------- */
function LensKindsStep() {
  const [kind, setKind] = useState('convex');
  const p = kind === 'convex' ? PHOTOS.convexLens : PHOTOS.concaveLens;
  return <>
    <Prompt kicker="Observe">Tap a lens. Look at where the glass is thickest.</Prompt>
    <Segments label="Lens" value={kind} onChange={setKind} options={[{ value: 'convex', label: 'Convex lens' }, { value: 'concave', label: 'Concave lens' }]} />
    <Split side={<OpticalBench device={`${kind}-lens`} f={F} beam beamRays={5} marks={['O', 'F']} />}>
      <Picture src={p.src} w={p.w} h={p.h} alt={p.alt} maxHeight={320} />
    </Split>
    <Caption term={kind === 'convex' ? 'Convex lens: converging' : 'Concave lens: diverging'}>{kind === 'convex'
      ? 'It is thicker at the middle than at the edges. It bends parallel rays so that they meet.'
      : 'It is thicker at the edges than at the middle. It spreads parallel rays out.'}</Caption>
  </>;
}

const LENS_PARTS = [
  { id: 'O', label: 'Optical centre O', mark: 'O', text: 'The central point of the lens. A ray through O goes straight on without bending.' },
  { id: 'axis', label: 'Principal axis', mark: 'axis', text: 'The line through the centres of curvature of the two surfaces and through O.' },
  { id: 'F', label: 'Foci F₁, F₂', term: 'Principal foci F₁ and F₂', mark: 'F2', beam: true, text: 'A lens has two principal foci, one on each side. Parallel rays meet at F₂ after a convex lens. OF₂ is the focal length f.' },
  { id: '2F', label: '2F₁, 2F₂', term: 'Twice the focal length', mark: '2F1', text: '2F₁ and 2F₂ are at twice the focal length from O. They help describe where the object and image are.' },
];

/* ---------- 9.3.4 uses ---------- */
function MagnifierStep() {
  return <>
    <MoveObjectStep device="convex-lens" f={F} start={0.6} photo={PHOTOS.magnifier} kicker="Try"
      prompt={<>A magnifying glass is a convex lens held close to the object. Keep the object <b>between F₁ and O</b> and watch the image.</>} />
  </>;
}

function ProjectorStep() {
  return <MoveObjectStep device="convex-lens" f={F} start={1.4} photo={PHOTOS.projector}
    prompt={<>A projector puts the slide <b>between F₁ and 2F₁</b>. Drag the object there: the image on the far side is real, inverted and enlarged.</>} />;
}

/* ---------- 9.3.8 power ---------- */
function PowerStep() {
  const [fcm, setFcm] = useState(25);
  const [kind, setKind] = useState('convex-lens');
  const sign = kind === 'convex-lens' ? 1 : -1;
  const P = sign * 100 / fcm;
  return <>
    <Prompt kicker="Try">Change the focal length. A shorter focal length bends light more, so the power is larger.</Prompt>
    <Segments label="Lens" value={kind} onChange={setKind} options={[{ value: 'convex-lens', label: 'Convex lens' }, { value: 'concave-lens', label: 'Concave lens' }]} />
    <OpticalBench device={kind} f={fcm} scale={6} beam beamRays={5} marks={['O', 'F']} />
    <Slider label="Focal length" value={fcm} min={10} max={50} step={5} onChange={setFcm} format={(v) => `${v} cm = ${(v / 100).toFixed(2)} m`} left="short: strong lens" right="long: weak lens" />
    <p className="lt-formula"><b>Power</b>P = 1/f = 1/({sign > 0 ? '+' : '−'}{(fcm / 100).toFixed(2)} m) = {P > 0 ? '+' : '−'}{Math.abs(P).toFixed(1)} D</p>
    <Caption term={`${P > 0 ? '+' : '−'}${Math.abs(P).toFixed(1)} dioptre`}>{kind === 'convex-lens' ? 'A convex lens has positive power.' : 'A concave lens has negative power.'} 1 D is the power of a lens of focal length 1 m.</Caption>
  </>;
}

const PRESCRIPTIONS = [
  { value: '+2.0', P: 2, label: '+2.0 D' },
  { value: '-2.5', P: -2.5, label: '−2.5 D' },
  { value: '+0.5', P: 0.5, label: '+0.5 D' },
  { value: '-4.0', P: -4, label: '−4.0 D' },
];

function PrescriptionStep() {
  const [rx, setRx] = useState('+2.0');
  const [picked, setPicked] = useState(null);
  const p = PRESCRIPTIONS.find((x) => x.value === rx);
  const kind = p.P > 0 ? 'convex' : 'concave';
  const f = 1 / p.P;
  return <>
    <Prompt kicker="Think">An optician writes the power of a lens. Pick a power, then say which lens it is.</Prompt>
    <Segments label="Power" value={rx} onChange={(v) => { setRx(v); setPicked(null); }} options={PRESCRIPTIONS.map((x) => ({ value: x.value, label: x.label }))} />
    <Row><Button ghost={picked !== 'convex'} onClick={() => setPicked('convex')}>Convex lens</Button><Button ghost={picked !== 'concave'} onClick={() => setPicked('concave')}>Concave lens</Button></Row>
    <Split side={picked ? <OpticalBench device={`${kind}-lens`} f={Math.abs(f) * 100} scale={Math.min(8, 230 / (Math.abs(f) * 200))} beam beamRays={5} marks={['O', 'F']} /> : null}>
      <Photo photo={PHOTOS.spectacles} maxHeight={280} />
    </Split>
    {picked ? <Caption tone={picked === kind ? 'good' : 'warn'} term={picked === kind ? `${p.label}: ${kind} lens` : 'Look at the sign'}>
      {picked === kind ? `f = 1/P = 1/(${p.label.replace(' D', '')}) m = ${f > 0 ? '+' : '−'}${Math.abs(f).toFixed(2)} m.` : 'A positive power means a convex lens; a negative power means a concave lens.'}</Caption>
      : <Caption term="P = 1/f">The SI unit of power is the dioptre, D. Use f in metres.</Caption>}
  </>;
}

const TRIAL = [0.25, 0.5, 1, 2, -0.5, -1];
function ContactStep() {
  const [lenses, setLenses] = useState([2]);
  const total = lenses.reduce((a, b) => a + b, 0);
  const target = 2.25;
  return <>
    <Prompt kicker="Try">An optician stacks trial lenses in the test frame. Add lenses to make a total of <b>+2.25 D</b>.</Prompt>
    <Split side={<><Readout items={[['Lenses in frame', lenses.map((x) => `${x > 0 ? '+' : '−'}${Math.abs(x)}`).join(', ') || 'none'], ['Total power', `${total >= 0 ? '+' : '−'}${Math.abs(total).toFixed(2)} D`]]} />
      <Row>{TRIAL.map((x) => <Button key={x} ghost onClick={() => setLenses([...lenses, x].slice(-4))}>{x > 0 ? '+' : '−'}{Math.abs(x)} D</Button>)}</Row>
      <Row><Button ghost onClick={() => setLenses(lenses.slice(0, -1))} disabled={!lenses.length}>Remove last</Button><Button ghost onClick={() => setLenses([])}>Clear</Button></Row></>}>
      <Photo photo={PHOTOS.trialLenses} maxHeight={300} />
    </Split>
    <p className="lt-formula"><b>Lenses in contact</b>P = P₁ + P₂ + … = {lenses.length ? lenses.map((x) => `(${x > 0 ? '+' : '−'}${Math.abs(x)})`).join(' + ') : '0'} = {total >= 0 ? '+' : '−'}{Math.abs(total).toFixed(2)} D</p>
    <Caption tone={Math.abs(total - target) < 1e-9 ? 'good' : 'warn'} term={Math.abs(total - target) < 1e-9 ? 'Made +2.25 D' : 'Keep adding'}>
      {Math.abs(total - target) < 1e-9 ? 'The powers of lenses in contact simply add up. +2.0 D and +0.25 D act like one +2.25 D lens.' : `The total is ${total >= 0 ? '+' : '−'}${Math.abs(total).toFixed(2)} D. Powers add as signed numbers.`}
    </Caption>
  </>;
}

/* ---------- lessons ---------- */
const LESSONS = {
  'refraction-by-spherical-lenses': {
    section: '9.3.3 Refraction by spherical lenses',
    steps: [
      { id: 'kinds', title: 'Convex and concave lenses', render: () => <LensKindsStep /> },
      { id: 'sun', title: 'Focus sunlight with a lens', render: () => <BeamStep device="convex-lens" f={F} photo={PHOTOS.lensBurn} prompt="Activity 9.11: hold a convex lens in sunlight. Move the paper until the spot is sharpest and brightest." /> },
      { id: 'parts', title: 'Optical centre and foci', render: () => <PartsStep device="convex-lens" f={F} parts={LENS_PARTS} photo={PHOTOS.convexLens} /> },
    ],
    check: { question: 'Which lens is thicker at the middle than at the edges?', choices: [{ value: 'convex', label: 'Convex lens' }, { value: 'concave', label: 'Concave lens' }, { value: 'both', label: 'Both' }], answer: 'convex', explanation: 'A convex (converging) lens bulges outwards, so it is thicker at the middle.' },
  },
  'image-formation-by-lenses': {
    section: '9.3.4 Image formation by lenses',
    steps: [
      { id: 'move', title: 'Move the object: convex lens', render: () => <MoveObjectStep device="convex-lens" f={F} photo={PHOTOS.convexLens} /> },
      { id: 'predict', title: 'Predict the image', render: () => <PredictStep device="convex-lens" f={F} photo={PHOTOS.projector} /> },
      { id: 'magnifier', title: 'A magnifying glass', render: () => <MagnifierStep /> },
      { id: 'concave', title: 'A concave lens', render: () => <MoveObjectStep device="concave-lens" f={F} start={2.4} photo={PHOTOS.concaveLens} prompt={<>Drag the object near and far from the concave lens. Does the image ever become real?</>} /> },
    ],
    check: { question: 'A concave lens forms an image that is always…', choices: [{ value: 'v', label: 'virtual, erect and diminished' }, { value: 'r', label: 'real, inverted and diminished' }, { value: 'e', label: 'virtual, erect and enlarged' }], answer: 'v', explanation: 'Table 9.5: wherever the object is, a concave lens gives a virtual, erect, diminished image between F₁ and O.' },
  },
  'lens-ray-diagrams': {
    section: '9.3.5 Image formation in lenses using ray diagrams',
    steps: [
      { id: 'rules', title: 'Three useful rays', render: () => <RayRulesStep device="convex-lens" f={F} photo={PHOTOS.convexLens} /> },
      { id: 'real', title: 'Two rays locate the image', render: () => <BuildRaysStep device="convex-lens" f={F} start={2.6} photo={PHOTOS.projector} /> },
      { id: 'virtual', title: 'Object between F₁ and O', render: () => <BuildRaysStep device="convex-lens" f={F} start={0.6} photo={PHOTOS.magnifier} prompt={<>The object is between F₁ and O. Add two rays and follow their dashed extensions back to the image.</>} /> },
      { id: 'concave', title: 'Ray diagram for a concave lens', render: () => <BuildRaysStep device="concave-lens" f={F} start={2} photo={PHOTOS.concaveLens} /> },
    ],
    check: { question: 'A ray through the optical centre of a lens…', choices: [{ value: 'straight', label: 'goes straight on without bending' }, { value: 'f', label: 'passes through F₂' }, { value: 'parallel', label: 'becomes parallel to the axis' }], answer: 'straight', explanation: 'At the optical centre the two faces are parallel, so the ray emerges undeviated.' },
  },
  'lens-sign-convention': {
    section: '9.3.6 Sign convention for spherical lenses',
    steps: [
      { id: 'convex', title: 'Signs for a convex lens', render: () => <SignStep device="convex-lens" f={F} u={25} photo={PHOTOS.convexLens} /> },
      { id: 'virtual', title: 'A virtual image', render: () => <SignStep device="convex-lens" f={F} u={9} photo={PHOTOS.magnifier} /> },
      { id: 'concave', title: 'Signs for a concave lens', render: () => <SignStep device="concave-lens" f={F} u={30} photo={PHOTOS.concaveLens} /> },
    ],
    check: { question: 'The focal length of a concave lens is taken as…', choices: [{ value: 'neg', label: 'negative' }, { value: 'pos', label: 'positive' }, { value: 'either', label: 'either, depending on the object' }], answer: 'neg', explanation: 'By the sign convention, a convex lens has positive f and a concave lens has negative f.' },
  },
  'lens-formula-and-magnification': {
    section: '9.3.7 Lens formula and magnification',
    steps: [
      { id: 'formula', title: 'The lens formula', render: () => <FormulaStep device="convex-lens" f={F} photo={PHOTOS.convexLens} /> },
      { id: 'mag', title: 'Magnification', render: () => <FormulaStep device="convex-lens" f={F} start={1.5} focus="mag" photo={PHOTOS.projector} /> },
      { id: 'ex3', title: 'Example 9.3: a concave lens', render: () => <ExampleStep device="concave-lens" u={30} f={15} h={4} scale={8}
        question="A concave lens has f = 15 cm. Where must the object be so that the image is 10 cm from the lens?"
        options={[{ value: 'a', label: '30 cm in front of the lens' }, { value: 'b', label: '6 cm in front of the lens' }, { value: 'c', label: '30 cm behind the lens' }]} answer="a"
        working="v = −10 cm, f = −15 cm. 1/u = 1/v − 1/f = −1/10 + 1/15 = −1/30, so u = −30 cm. m = v/u = +0.33."
        term="The object is 30 cm from the lens. The image is virtual, erect and one-third the size." photo={PHOTOS.concaveLens} /> },
      { id: 'ex4', title: 'Example 9.4: a convex lens', render: () => <ExampleStep device="convex-lens" u={15} f={10} h={2} scale={14}
        question="A 2.0 cm object is 15 cm from a convex lens of focal length 10 cm. Where is the image, and how tall?"
        options={[{ value: 'a', label: 'v = +30 cm, h′ = −4.0 cm' }, { value: 'b', label: 'v = +6 cm, h′ = −0.8 cm' }, { value: 'c', label: 'v = −30 cm, h′ = +4.0 cm' }]} answer="a"
        working="u = −15 cm, f = +10 cm. 1/v = 1/u + 1/f = −1/15 + 1/10 = 1/30, so v = +30 cm. h′ = h (v/u) = 2.0 × (30/−15) = −4.0 cm, m = −2."
        term="A real, inverted image, 4 cm tall, forms 30 cm on the other side. It is two times enlarged." photo={PHOTOS.projector} /> },
    ],
    check: { question: 'For a lens, the magnification is…', choices: [{ value: 'vu', label: 'm = h′/h = v/u' }, { value: 'mvu', label: 'm = h′/h = −v/u' }, { value: 'uv', label: 'm = u/v' }], answer: 'vu', explanation: 'For lenses m = v/u (Eq. 9.10). The minus sign belongs to the mirror formula for m.' },
  },
  'power-of-a-lens': {
    section: '9.3.8 Power of a lens',
    steps: [
      { id: 'power', title: 'Power is 1/f', render: () => <PowerStep /> },
      { id: 'rx', title: 'Reading a prescription', render: () => <PrescriptionStep /> },
      { id: 'contact', title: 'Lenses in contact', render: () => <ContactStep /> },
    ],
    check: { question: 'What is the power of a concave lens of focal length 2 m?', choices: [{ value: '-0.5', label: '−0.5 D' }, { value: '+0.5', label: '+0.5 D' }, { value: '-2', label: '−2 D' }], answer: '-0.5', explanation: 'P = 1/f = 1/(−2 m) = −0.5 D. A concave lens has negative power.' },
  },
};

export default function LensLab({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['image-formation-by-lenses'];
  const [step, setStep] = useState(lesson.steps[0].id);
  const current = lesson.steps.find((s) => s.id === step) || lesson.steps[0];
  return <div className="lt-lab">
    <Lesson section={lesson.section} title={lesson.section} steps={lesson.steps} step={current.id} onStep={setStep} credits={LIGHT_CREDITS}>
      <React.Fragment key={current.id}>{current.render()}</React.Fragment>
    </Lesson>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...lesson.check} />
  </div>;
}
