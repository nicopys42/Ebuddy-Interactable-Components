import React, { useState } from 'react';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Picture, Arrow, Split, useDrag } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import { PHOTOS, LIGHT_CREDITS, Readout, Photo } from './MirrorChallenges.jsx';
import './RefractionExplorer.css';
import './lt-light.css';

// Reflection of light (NCERT 9.1): the laws of reflection and the image in a plane mirror.
// Rays are drawn on a clean white diagram of a plane mirror, beside a real photo of a mirror.

const DEG = Math.PI / 180;

function angleFrom(x, y, p, side) { // angle between the normal (up) and the line to p, on one side
  const a = Math.atan2(side * (p.x - x), y - p.y) / DEG;
  return Math.round(Math.max(0, Math.min(85, a)));
}

// Incident ray from the upper left to the point (x, y) on the mirror; reflected ray to the upper right.
function MirrorRays({ x, y, i, r, len, size, onI, onR, showR = true, rColor = '#1971c2', guess }) {
  const w = Math.max(3, size / 6);
  const A = { x: x - len * Math.sin(i * DEG), y: y - len * Math.cos(i * DEG) };
  const B = { x: x + len * Math.sin(r * DEG), y: y - len * Math.cos(r * DEG) };
  const dI = useDrag({ onMove: (p) => onI?.(angleFrom(x, y, p, -1)) });
  const dR = useDrag({ onMove: (p) => onR?.(angleFrom(x, y, p, 1)) });
  const key = (cb, v) => (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); cb(Math.min(85, v + 1)); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); cb(Math.max(0, v - 1)); } };
  const arc = (ang, side, rad, color, text) => {
    if (ang < 2) return null;
    const p1 = { x, y: y - rad }; const p2 = { x: x + side * rad * Math.sin(ang * DEG), y: y - rad * Math.cos(ang * DEG) };
    const mid = ang / 2;
    return <g pointerEvents="none"><path d={`M ${p1.x} ${p1.y} A ${rad} ${rad} 0 0 ${side > 0 ? 1 : 0} ${p2.x} ${p2.y}`} fill="none" stroke={color} strokeWidth={w * 0.7} />
      <text x={x + side * (rad + size * 1.4) * Math.sin(mid * DEG)} y={y - (rad + size * 1.4) * Math.cos(mid * DEG) + size * 0.35} textAnchor="middle" className="rx-text" style={{ fontSize: size, fill: color }}>{text}</text></g>;
  };
  return <g>
    <line x1={x} y1={y - len * 1.05} x2={x} y2={y + size * 0.4} stroke="#1f2933" strokeWidth={w * 0.6} strokeDasharray={`${w * 3} ${w * 2}`} pointerEvents="none" />
    <text x={x + size * 0.3} y={y - len * 1.05 - size * 0.3} textAnchor="middle" className="rx-text" style={{ fontSize: size * 0.85 }}>normal</text>
    <Arrow x1={A.x} y1={A.y} x2={x} y2={y} color="#e03131" width={w} head={size * 0.9} />
    {showR && <Arrow x1={x} y1={y} x2={B.x} y2={B.y} color={rColor} width={w} head={size * 0.9} />}
    {guess && <line x1={x} y1={y} x2={x + len * Math.sin(guess * DEG)} y2={y - len * Math.cos(guess * DEG)} stroke="#2b8a3e" strokeWidth={w * 0.7} strokeDasharray={`${w * 2} ${w * 1.5}`} pointerEvents="none" />}
    {arc(i, -1, len * 0.3, '#e03131', `i = ${i}°`)}
    {showR && arc(r, 1, len * 0.38, rColor, `r = ${r}°`)}
    {onI && <g {...dI.dragProps} role="slider" tabIndex={0} aria-label="Angle of incidence" aria-valuemin={0} aria-valuemax={85} aria-valuenow={i} className="rx-handle" onKeyDown={key(onI, i)}>
      <circle cx={A.x} cy={A.y} r={size * 1.2} fill="transparent" /><circle cx={A.x} cy={A.y} r={size * 0.6} fill="#fff" stroke="#e03131" strokeWidth={w} /></g>}
    {onR && showR && <g {...dR.dragProps} role="slider" tabIndex={0} aria-label="Angle of the reflected ray" aria-valuemin={0} aria-valuemax={85} aria-valuenow={r} className="rx-handle" onKeyDown={key(onR, r)}>
      <circle cx={B.x} cy={B.y} r={size * 1.2} fill="transparent" /><circle cx={B.x} cy={B.y} r={size * 0.6} fill="#fff" stroke={rColor} strokeWidth={w} /></g>}
  </g>;
}

// White diagram of a plane mirror seen edge-on, with the reflecting surface on top.
const G = { w: 1000, h: 560, x: 500, y: 470, left: 120, right: 880, len: 360 };
const SIZE = 32;

function MirrorPicture({ children, alt }) {
  return <Split side={<Photo photo={PHOTOS.mirror} maxHeight={230} />}>
    <figure className="lt-bench"><svg viewBox={`0 0 ${G.w} ${G.h}`} role="img" aria-label={alt}>
      <line x1={G.left} y1={G.y} x2={G.right} y2={G.y} stroke="#1f2933" strokeWidth="6" />
      {Array.from({ length: 26 }, (_, k) => G.left + 10 + k * 29).map((x) => <line key={x} x1={x} y1={G.y + 3} x2={x - 18} y2={G.y + 24} stroke="#1f2933" strokeWidth="2" />)}
      <text x={G.right - 8} y={G.y + 62} textAnchor="end" className="rx-text" style={{ fontSize: SIZE * 0.85 }}>plane mirror</text>
      {children}
    </svg></figure>
  </Split>;
}

function LawStep() {
  const g = G; const size = SIZE;
  const [i, setI] = useState(35);
  return <>
    <Prompt kicker="Try">A ray of light falls on a plane mirror. Drag the white handle on the incident ray, or use the slider.</Prompt>
    <MirrorPicture alt={`Plane mirror; incident ray at ${i} degrees to the normal`}><MirrorRays x={g.x} y={g.y} i={i} r={i} len={g.len} size={size} onI={setI} /></MirrorPicture>
    <Slider label="Angle of incidence i" value={i} min={0} max={80} onChange={setI} format={(v) => `${v}°`} />
    <Readout items={[['Angle of incidence i', `${i}°`], ['Angle of reflection r', `${i}°`]]} />
    <Caption term="Laws of reflection">{i === 0 ? 'A ray along the normal reflects straight back along itself.' : 'The angle of incidence equals the angle of reflection. The incident ray, the normal and the reflected ray lie in the same plane.'}</Caption>
  </>;
}

const TARGETS = [30, 50, 20, 62, 42];
function AimStep() {
  const g = G; const size = SIZE;
  const [k, setK] = useState(0);
  const [r, setR] = useState(10);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const i = TARGETS[k % TARGETS.length];
  const ok = Math.abs(r - i) <= 2;
  const check = () => { setChecked(true); if (ok) setScore(score + 1); };
  const next = () => { setK(k + 1); setR(10); setChecked(false); };
  return <>
    <Prompt kicker="Predict">Drag the blue reflected ray to where the light will go, then tap <b>Check</b>.</Prompt>
    <MirrorPicture alt={`Plane mirror; place the reflected ray for an incident ray at ${i} degrees`}><MirrorRays x={g.x} y={g.y} i={i} r={r} len={g.len} size={size} onR={checked ? undefined : setR} guess={checked && !ok ? i : null} /></MirrorPicture>
    <Slider label="Reflected ray angle" value={r} min={0} max={85} onChange={(v) => { if (!checked) setR(v); }} format={(v) => `${v}°`} />
    <Row>{!checked ? <Button onClick={check}>Check</Button> : <Button onClick={next}>Next ray</Button>}<span className="lk-count">{score} correct</span></Row>
    {checked ? <Caption tone={ok ? 'good' : 'warn'} term={ok ? 'Right on target' : `Not quite: r should be ${i}°`}>{ok ? `r = i = ${i}°. The reflected ray makes the same angle with the normal.` : 'The green dashed line shows the true reflected ray. Match the angle on the other side of the normal.'}</Caption>
      : <Caption term={`i = ${i}°`}>Where will the reflected ray go?</Caption>}
  </>;
}

function LateralStep() {
  const [view, setView] = useState('van');
  const flip = view === 'mirror';
  return <>
    <Prompt kicker="Observe">Ambulances have AMBULANCE written reversed on the front. Tap to see the word in a driver's mirror.</Prompt>
    <Segments label="View" value={view} onChange={setView} options={[{ value: 'van', label: 'Front of the ambulance' }, { value: 'mirror', label: 'Seen in a mirror' }]} />
    <Split side={<Photo photo={PHOTOS.mirror} maxHeight={230} />}>
      <figure className="lt-bench"><svg viewBox="0 0 1000 300" role="img" aria-label={flip ? 'The word AMBULANCE reads normally in the mirror' : 'The word AMBULANCE written in mirror writing'}>
        <rect x="60" y="20" width="880" height="220" rx="24" fill="#fff" stroke="#1f2933" strokeWidth="4" />
        <rect x="60" y="200" width="880" height="24" fill="#e03131" />
        <g transform={flip ? '' : 'translate(1000 0) scale(-1 1)'}>
          <text x="500" y="160" textAnchor="middle" style={{ font: '800 110px system-ui, sans-serif', fill: '#c92a2a', letterSpacing: 4 }}>AMBULANCE</text>
        </g>
        <text x="72" y="290" style={{ font: '600 30px system-ui, sans-serif', fill: '#1971c2' }}>{flip ? 'the mirror swaps left and right' : 'written with left and right swapped'}</text>
      </svg></figure>
    </Split>
    <Caption term="Lateral inversion">{flip ? 'A plane mirror swaps left and right. In the driver’s mirror the word reads AMBULANCE the right way round.' : 'The letters are written reversed on purpose, so that a driver ahead can read them in a rear-view mirror.'}</Caption>
  </>;
}

const PROPS = [
  { id: 'virtual', label: 'Virtual and erect', ok: true },
  { id: 'same', label: 'Same size as the object', ok: true },
  { id: 'behind', label: 'As far behind the mirror as the object is in front', ok: true },
  { id: 'lateral', label: 'Laterally inverted', ok: true },
  { id: 'real', label: 'Real: can be caught on a screen', ok: false },
  { id: 'big', label: 'Larger than the object', ok: false },
];

function PropertiesStep() {
  const p = PHOTOS.mirror;
  const [sel, setSel] = useState([]);
  const [shown, setShown] = useState(false);
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  const right = PROPS.filter((x) => x.ok).every((x) => sel.includes(x.id)) && !sel.some((id) => !PROPS.find((x) => x.id === id).ok);
  return <>
    <Prompt kicker="Think">Tap every true property of the image in a plane mirror, then check.</Prompt>
    <Picture src={p.src} w={p.w} h={p.h} alt={p.alt} maxHeight={320} />
    <div className="lt-choices" role="group" aria-label="Properties of the image">
      {PROPS.map((x) => <button key={x.id} type="button" aria-pressed={sel.includes(x.id)} disabled={shown}
        className={shown ? (x.ok ? 'right' : sel.includes(x.id) ? 'wrong' : '') : sel.includes(x.id) ? 'picked' : ''} onClick={() => toggle(x.id)}>{x.label}</button>)}
    </div>
    <Row><Button disabled={!sel.length || shown} onClick={() => setShown(true)}>Check</Button>{shown && <Button ghost onClick={() => { setSel([]); setShown(false); }}>Try again</Button>}</Row>
    {shown ? <Caption tone={right ? 'good' : 'warn'} term={right ? 'All four correct' : 'The four true properties are marked green'}>A plane mirror forms a virtual, erect image of the same size, as far behind the mirror as the object is in front, and laterally inverted.</Caption>
      : <Caption term={`${sel.length} selected`}>Look at the kitten and its reflection: is the image upright? Is it the same size?</Caption>}
  </>;
}

const STEPS = [
  { id: 'law', title: 'The laws of reflection', render: () => <LawStep /> },
  { id: 'aim', title: 'Aim the reflected ray', render: () => <AimStep /> },
  { id: 'lateral', title: 'Left and right swap', render: () => <LateralStep /> },
  { id: 'image', title: 'Image in a plane mirror', render: () => <PropertiesStep /> },
];

export default function ReflectionGame({ topicId, onSimulationActivity }) {
  const [step, setStep] = useState('law');
  const current = STEPS.find((s) => s.id === step) || STEPS[0];
  return <div className="lt-lab">
    <Lesson section="9.1 Reflection of light" title="Reflection of light" steps={STEPS} step={current.id} onStep={setStep} credits={LIGHT_CREDITS}>
      <React.Fragment key={current.id}>{current.render()}</React.Fragment>
    </Lesson>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} question="A ray strikes a plane mirror at 35° to the normal. What is the angle of reflection?" choices={[{ value: '35', label: '35°' }, { value: '55', label: '55°' }, { value: '70', label: '70°' }]} answer="35" explanation="The angle of reflection equals the angle of incidence, both measured from the normal." />
  </div>;
}
