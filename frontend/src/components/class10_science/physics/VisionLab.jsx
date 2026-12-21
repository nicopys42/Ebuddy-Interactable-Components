import React, { useState } from 'react';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Picture, Arrow, useTicker } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import { calculateLensImage, calculatePrismRefraction, calculateRayleighScatteringRatio } from './opticsCalculations.js';
import { calculateAtmosphericRefraction } from '../../../services/physics/atmosphereCalculations.js';
import './VisionLab.css';
import eyeImg from '../assets/vision/eye-anatomy.webp';
import eyeSectionImg from '../assets/vision/eye-section.webp';
import irisImg from '../assets/vision/iris.webp';
import cataractImg from '../assets/vision/cataract.webp';
import presbyopiaImg from '../assets/vision/presbyopia.webp';
import prismLaserImg from '../assets/vision/prism-laser.webp';
import prismSpectrumImg from '../assets/vision/prism-dispersion.webp';
import rainbowImg from '../assets/vision/rainbow.webp';
import starsImg from '../assets/vision/stars.webp';
import hazeImg from '../assets/vision/heat-haze.webp';
import sunsetImg from '../assets/vision/sunset.webp';
import skyImg from '../assets/vision/sky-clouds.webp';
import fogImg from '../assets/vision/fog-signal.webp';
import beamImg from '../assets/vision/smoke-beam.webp';
import forestImg from '../assets/vision/forest-rays.webp';
import limbImg from '../assets/vision/earth-limb.webp';
import credits from '../assets/vision/credits.json';

// NCERT Class 10 Science, Chapter 10: The Human Eye and the Colourful World.
// Each topic opens its own short lesson on real photos and medical illustrations.

const SECTION = 'Chapter 10 · The Human Eye and the Colourful World';

const IMG = {
  eye: { src: eyeImg, w: 1000, h: 750 },
  section: { src: eyeSectionImg, w: 1000, h: 750 },
  iris: { src: irisImg, w: 1000, h: 594 },
  cataract: { src: cataractImg, w: 1000, h: 726 },
  presbyopia: { src: presbyopiaImg, w: 800, h: 1200 },
  prismLaser: { src: prismLaserImg, w: 1000, h: 750 },
  spectrum: { src: prismSpectrumImg, w: 900, h: 1098 },
  rainbow: { src: rainbowImg, w: 1000, h: 526 },
  stars: { src: starsImg, w: 1000, h: 672 },
  haze: { src: hazeImg, w: 1000, h: 668 },
  sunset: { src: sunsetImg, w: 1000, h: 666 },
  sky: { src: skyImg, w: 1000, h: 668 },
  fog: { src: fogImg, w: 1000, h: 800 },
  beam: { src: beamImg, w: 1000, h: 660 },
  forest: { src: forestImg, w: 1000, h: 667 },
  limb: { src: limbImg, w: 1000, h: 664 },
};

function Pic({ img, as, ...rest }) {
  const i = IMG[img]; const box = IMG[as] || i;
  return <Picture src={i.src} w={box.w} h={box.h} {...rest} />;
}

// Two photos of the same size; the top one fades in with `mix` (0..1).
function CrossFade({ base, top, mix, alt, children, maxHeight }) {
  return <div className="vl-stack">
    <Pic img={base} alt={alt} maxHeight={maxHeight}>{children}</Pic>
    <div className="vl-stack-top" style={{ opacity: mix }}><Pic img={top} as={base} alt="" maxHeight={maxHeight} /></div>
  </div>;
}

// A ray diagram with a real photo beside it for context (stacks on phones).
function WithPhoto({ img, note, children, zoom }) {
  return <div className="lk-split vl-with-photo">
    <div className="lk-split-main">{children}</div>
    <aside className="lk-split-side"><Pic img={img} alt={note} zoom={zoom} maxHeight={260} /><span className="vl-note">{note}</span></aside>
  </div>;
}

// Clean white figure for ray diagrams (own SVG, no image).
function Figure({ w, h, alt, children }) {
  return <figure className="vl-figure"><svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={alt} style={{ maxHeight: 440 }}>{children}</svg></figure>;
}

function T({ x, y, children, size = 24, anchor = 'start', fill, muted, weight }) {
  return <text x={x} y={y} textAnchor={anchor} className={`vl-text ${muted ? 'vl-muted' : ''}`} style={{ fontSize: size, strokeWidth: size / 5, fill, fontWeight: weight }} pointerEvents="none">{children}</text>;
}

// A tappable spot on an SVG overlay (keyboard: Enter or Space).
function Tap({ label, onTap, children, ring }) {
  return <g className="vl-tap" role="button" tabIndex={0} aria-label={label} onClick={onTap}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } }}>
    {ring}
    {children}
  </g>;
}

const DEG = Math.PI / 180;
const pt = (x, y, ang, len) => ({ x: x + len * Math.cos(ang * DEG), y: y + len * Math.sin(ang * DEG) });
function arcPath(cx, cy, r, a1, a2) {
  const p1 = pt(cx, cy, a1, r); const p2 = pt(cx, cy, a2, r);
  const large = Math.abs(a2 - a1) > 180 ? 1 : 0; const sweep = a2 > a1 ? 1 : 0;
  return `M${p1.x} ${p1.y} A${r} ${r} 0 ${large} ${sweep} ${p2.x} ${p2.y}`;
}
function intersect(p, d1, q, d2) {
  // p + t*d1 = q + s*d2
  const det = d1.x * -d2.y - d1.y * -d2.x;
  if (Math.abs(det) < 1e-9) return null;
  const t = ((q.x - p.x) * -d2.y - (q.y - p.y) * -d2.x) / det;
  return { x: p.x + t * d1.x, y: p.y + t * d1.y };
}
const dir = (ang) => ({ x: Math.cos(ang * DEG), y: Math.sin(ang * DEG) });

/* =============================== The eye model =============================== */
// Simple eye model: the cornea and lens act as one converging lens; the retina is about 2.3 cm behind it.
export const EYE_DEPTH_CM = 2.3;
/** Image distance (cm) inside the eye for an object at `distanceCm` and an eye lens of focal length `focalCm`. */
export function eyeImageDistance(distanceCm, focalCm) {
  return calculateLensImage({ lensType: 'convex', objectDistance: distanceCm, focalLength: focalCm }).imageDistance;
}
/** Focal length the eye needs so that an object at `distanceCm` is focused on the retina. */
export function focalForRetina(distanceCm) { return 1 / (1 / EYE_DEPTH_CM + 1 / distanceCm); }
/** Corrective lens power in dioptres. Myopia: concave lens, P = -1/far point. Hypermetropia: P = 1/0.25 m - 1/near point. */
export function correctionPower(defect, pointCm) {
  return defect === 'myopia' ? -100 / pointCm : 100 / 25 - 100 / pointCm;
}

// Drawing scale on the Blausen eye (eye-anatomy.webp): optical axis, lens and retina in image pixels.
const AX = 345; const LENS_X = 650; const RETINA_X = 325; const PX_CM = (LENS_X - RETINA_X) / EYE_DEPTH_CM;
const EYE_VIEW = { x: 270, y: 110, w: 1040, h: 470 };
const OBJ_X = 1240;

// Rays that leave the eye lens at heights ±h and meet at focusX on the axis.
function EyeRays({ inFrom, h = 58, hIn, focusX, color = '#f0a020', spectacle }) {
  const lines = [];
  for (const s of [-1, 1]) {
    const yL = AX + s * h;
    const start = inFrom === 'far' ? { x: OBJ_X, y: AX + s * (hIn ?? h) } : { x: OBJ_X, y: AX };
    if (spectacle) {
      const yS = inFrom === 'far' ? AX + s * (hIn ?? h) : AX + s * spectacle.h;
      lines.push(<line key={`a${s}`} x1={start.x} y1={start.y} x2={spectacle.x} y2={yS} stroke={color} strokeWidth="5" />);
      lines.push(<line key={`b${s}`} x1={spectacle.x} y1={yS} x2={LENS_X} y2={yL} stroke={color} strokeWidth="5" />);
    } else lines.push(<line key={`a${s}`} x1={start.x} y1={start.y} x2={LENS_X} y2={yL} stroke={color} strokeWidth="5" />);
    if (focusX >= RETINA_X) {
      const yR = AX - s * h * (focusX - RETINA_X) / (LENS_X - focusX);
      lines.push(<polyline key={`c${s}`} points={`${LENS_X},${yL} ${focusX},${AX} ${RETINA_X},${yR}`} className="vl-ray" stroke={color} strokeWidth="5" />);
    } else {
      const yR = AX + s * h * (RETINA_X - focusX) / (LENS_X - focusX);
      lines.push(<line key={`c${s}`} x1={LENS_X} y1={yL} x2={RETINA_X} y2={yR} stroke={color} strokeWidth="5" />);
      lines.push(<line key={`d${s}`} x1={RETINA_X} y1={yR} x2={focusX} y2={AX} stroke={color} strokeWidth="4" strokeDasharray="10 8" opacity=".8" />);
    }
  }
  const onRetina = Math.abs(focusX - RETINA_X) < 6;
  return <g pointerEvents="none">
    {lines}
    <circle cx={focusX} cy={AX} r="11" fill={onRetina ? '#2f8a5b' : '#c2412d'} stroke="#fff" strokeWidth="4" />
  </g>;
}

function EyeObject({ kind }) {
  return kind === 'far'
    ? <g pointerEvents="none"><T x={OBJ_X} y={AX + 160} size={26} anchor="end">Light from a distant object</T><T x={OBJ_X} y={AX + 192} size={24} anchor="end" muted>(rays arrive parallel)</T></g>
    : <g pointerEvents="none"><circle cx={OBJ_X} cy={AX} r="12" fill="#1f2933" /><T x={OBJ_X} y={AX - 30} size={26} anchor="middle">Near object</T></g>;
}

function EyeLensShape({ rx }) {
  return <ellipse cx={LENS_X} cy={AX} rx={rx} ry="88" fill="#ffd2e0" fillOpacity=".35" stroke="#fff" strokeWidth="4" strokeDasharray="10 6" pointerEvents="none" />;
}

/* ---------------- 10.1 The human eye ---------------- */
const EYE_PARTS = {
  whole: { label: 'Whole eye', zoom: null, ring: null, term: 'The human eye', text: 'The eyeball is nearly a sphere about 2.3 cm across. Light enters at the front and is focused on the back.' },
  cornea: { label: 'Cornea', zoom: { x: 600, y: 150, w: 330, h: 390 }, ring: { cx: 770, cy: 345, rx: 45, ry: 160 }, term: 'Cornea', text: 'A thin, clear bulge at the front. Light enters here, and most of the bending of light happens at its outer surface.' },
  iris: { label: 'Iris and pupil', zoom: { x: 580, y: 170, w: 300, h: 350 }, ring: { cx: 715, cy: 345, rx: 50, ry: 135 }, term: 'Iris and pupil', text: 'The iris is a dark muscular diaphragm. It controls the size of the pupil, the opening that lets light in.' },
  lens: { label: 'Eye lens', zoom: { x: 540, y: 200, w: 260, h: 290 }, ring: { cx: 650, cy: 345, rx: 55, ry: 95 }, term: 'Eye lens', text: 'A clear, jelly-like convex lens. It fine-tunes the focus so the image falls on the retina.' },
  retina: { label: 'Retina', zoom: { x: 270, y: 90, w: 420, h: 560 }, ring: { cx: 470, cy: 360, rx: 190, ry: 250 }, term: 'Retina', text: 'A delicate screen at the back with a huge number of light-sensitive cells. The image forms here.' },
  nerve: { label: 'Optic nerve', zoom: { x: 230, y: 270, w: 220, h: 200 }, ring: { cx: 310, cy: 380, rx: 55, ry: 45 }, term: 'Optic nerve', text: 'The light-sensitive cells make electrical signals. The optic nerve carries them to the brain.' },
};

const LIGHT_PATH = [
  { id: 'cornea', label: 'Cornea', x: 750, y: 190, w: 70, h: 120, at: { x: 785, y: 300 }, note: 'Light enters through the clear cornea, which bends it the most.' },
  { id: 'pupil', label: 'Pupil', x: 690, y: 300, w: 45, h: 90, at: { x: 712, y: 345 }, note: 'Light passes through the pupil, the opening in the iris.' },
  { id: 'lens', label: 'Eye lens', x: 605, y: 260, w: 80, h: 170, at: { x: 645, y: 345 }, note: 'The eye lens adjusts the focus.' },
  { id: 'retina', label: 'Retina', x: 300, y: 150, w: 110, h: 180, at: { x: 345, y: 250 }, note: 'An inverted, real image forms on the retina.' },
  { id: 'nerve', label: 'Optic nerve', x: 255, y: 350, w: 80, h: 70, at: { x: 290, y: 388 }, note: 'Signals travel along the optic nerve to the brain.' },
];

function EyePartsStep() {
  const [part, setPart] = useState('whole');
  const p = EYE_PARTS[part];
  return <>
    <Prompt kicker="Explore">Tap a part to zoom in.</Prompt>
    <Segments value={part} onChange={setPart} options={Object.entries(EYE_PARTS).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img="eye" alt="Cut-away illustration of the human eye with its parts labelled" zoom={p.zoom} ring={p.ring} />
    <Caption term={p.term}>{p.text}</Caption>
  </>;
}

function LightPathStep() {
  const [done, setDone] = useState(0);
  const [miss, setMiss] = useState(null);
  const next = LIGHT_PATH[done];
  const tap = (id) => {
    if (!next) return;
    if (id === next.id) { setDone(done + 1); setMiss(null); } else setMiss(LIGHT_PATH.find((p) => p.id === id)?.label);
  };
  const path = LIGHT_PATH.slice(0, done);
  return <>
    <Prompt kicker="Try">Tap the parts in the order light (and then its signal) passes through them.</Prompt>
    <Pic img="eye" alt="Eye illustration; tap the parts in the order light passes through them" parts={LIGHT_PATH} onPart={tap}>
      {done > 0 && <Arrow x1={980} y1={300} x2={path[0].at.x + 18} y2={path[0].at.y} color="#f0a020" width={8} head={24} />}
      {path.slice(1).map((p, i) => <Arrow key={p.id} x1={path[i].at.x} y1={path[i].at.y} x2={p.at.x} y2={p.at.y} color={i < 2 ? '#f0a020' : '#287fd1'} width={8} head={24} />)}
      {path.map((p, i) => <g key={p.id} pointerEvents="none"><circle cx={p.at.x} cy={p.at.y} r="24" fill="#1f2933" stroke="#fff" strokeWidth="5" /><text x={p.at.x} y={p.at.y + 9} textAnchor="middle" fill="#fff" style={{ font: '700 26px Inter, system-ui, sans-serif' }}>{i + 1}</text></g>)}
    </Pic>
    <Row><span className="lk-count">{done} of {LIGHT_PATH.length} parts</span><Button ghost onClick={() => { setDone(0); setMiss(null); }}>Reset</Button></Row>
    {miss ? <Caption tone="warn" term="Not yet">Light reaches the {miss.toLowerCase()} later. What does it meet {done ? `after the ${path[done - 1].label.toLowerCase()}` : 'first, at the front of the eye'}?</Caption>
      : done === LIGHT_PATH.length ? <Caption term="Seeing">Cornea → pupil → lens → retina. The brain reads the signals from the optic nerve and we see the object as it is.</Caption>
        : done ? <Caption term={LIGHT_PATH[done - 1].label}>{LIGHT_PATH[done - 1].note}</Caption>
          : <Caption term="Start">Light comes from the right, into the front of the eye.</Caption>}
  </>;
}

function PupilStep() {
  const [light, setLight] = useState(30);
  // Pupil diameter: about 8 mm in dim light to 2 mm in bright light.
  const mm = 8 - (light / 100) * 6;
  const r = mm * 13; // the iris in the photo is about 12 mm across (158 px radius)
  const s = r / IRIS.pupil;
  return <>
    <Prompt kicker="Observe">Make the room brighter. Watch the pupil in the middle of the iris.</Prompt>
    <div>
      <Pic img="iris" alt="Close-up photograph of a human eye showing the iris and pupil">
        <defs><clipPath id="vl-iris-clip"><circle cx={IRIS.cx} cy={IRIS.cy} r={IRIS.iris * s} /></clipPath></defs>
        {s < 1
          ? <g clipPath="url(#vl-iris-clip)"><image href={irisImg} width={IMG.iris.w} height={IMG.iris.h} transform={`translate(${IRIS.cx} ${IRIS.cy}) scale(${s}) translate(${-IRIS.cx} ${-IRIS.cy})`} /></g>
          : <circle cx={IRIS.cx} cy={IRIS.cy} r={r} fill="#08080a" />}
        <rect x="0" y="0" width={IMG.iris.w} height={IMG.iris.h} fill="#000" opacity={0.5 * (1 - light / 100)} pointerEvents="none" />
      </Pic>
    </div>
    <Slider label="Light in the room" value={light} min={0} max={100} onChange={setLight} left="Dim" right="Bright" format={() => `pupil ≈ ${mm.toFixed(1)} mm`} />
    <Caption term={light > 60 ? 'Bright light: small pupil' : light < 30 ? 'Dim light: large pupil' : 'The iris controls the pupil'}>
      {light > 60 ? 'The iris makes the pupil smaller, so less light enters the eye.' : light < 30 ? 'The iris opens the pupil wide, so more light can enter.' : 'The pupil regulates how much light enters the eye.'}
    </Caption>
  </>;
}
const IRIS = { cx: 475, cy: 272, pupil: 62, iris: 158 };

function RetinaImageStep() {
  const [guess, setGuess] = useState(null);
  const tipY = AX - 110; // top of the object (an upright arrow)
  const yImg = AX + (AX - tipY) * (LENS_X - RETINA_X) / (OBJ_X - LENS_X);
  return <>
    <Prompt kicker="Predict">The object stands upright. How will its image on the retina be?</Prompt>
    <Pic img="eye" alt="Eye with rays from an upright object forming an image on the retina" zoom={EYE_VIEW}>
      <g pointerEvents="none">
        <line x1={OBJ_X} y1={AX} x2={OBJ_X} y2={tipY} stroke="#1f2933" strokeWidth="8" /><polygon points={`${OBJ_X},${tipY - 18} ${OBJ_X - 14},${tipY + 6} ${OBJ_X + 14},${tipY + 6}`} fill="#1f2933" />
        <T x={OBJ_X} y={AX + 45} size={26} anchor="middle">Object</T>
        {guess && <>
          <line x1={OBJ_X} y1={tipY} x2={RETINA_X} y2={yImg} stroke="#f0a020" strokeWidth="5" />
          <line x1={OBJ_X} y1={tipY} x2={LENS_X} y2={tipY + 50} stroke="#f0a020" strokeWidth="5" opacity=".75" />
          <line x1={LENS_X} y1={tipY + 50} x2={RETINA_X} y2={yImg} stroke="#f0a020" strokeWidth="5" opacity=".75" />
          <line x1={RETINA_X + 6} y1={AX} x2={RETINA_X + 6} y2={yImg - 14} stroke="#2f8a5b" strokeWidth="9" />
          <polygon points={`${RETINA_X + 6},${yImg + 8} ${RETINA_X - 8},${yImg - 16} ${RETINA_X + 20},${yImg - 16}`} fill="#2f8a5b" />
        </>}
      </g>
    </Pic>
    <div className="vl-choices">
      <Button ghost={guess !== 'upright'} onClick={() => setGuess('upright')}>Upright</Button>
      <Button ghost={guess !== 'inverted'} onClick={() => setGuess('inverted')}>Upside down</Button>
    </div>
    {guess ? <Caption tone={guess === 'inverted' ? 'good' : 'warn'} term={guess === 'inverted' ? 'Right: inverted and real' : 'Look at the rays'}>Rays from the top of the object cross inside the eye, so the image on the retina is real and inverted. The brain shows it to us the right way up.</Caption>
      : <Caption term="Think">The eye lens is a convex lens, like the ones in Chapter 9.</Caption>}
  </>;
}

/* ---------------- 10.1.1 Power of accommodation ---------------- */
const SECTION_PARTS = {
  whole: { label: 'Front of the eye', zoom: null, ring: null, term: 'Lens and its muscles', text: 'The eye lens hangs behind the iris, held by ligaments joined to the ciliary body.' },
  lens: { label: 'Eye lens', zoom: { x: 200, y: 0, w: 300, h: 380 }, ring: { cx: 325, cy: 190, rx: 95, ry: 175 }, term: 'Eye lens', text: 'Made of fibrous, jelly-like material, so its curvature can change.' },
  ciliary: { label: 'Ciliary muscles', zoom: { x: 230, y: 440, w: 340, h: 260 }, ring: { cx: 360, cy: 580, rx: 120, ry: 80 }, term: 'Ciliary muscles', text: 'These muscles in the ciliary body change the curvature of the eye lens.' },
  ligaments: { label: 'Ligaments', zoom: { x: 220, y: 300, w: 220, h: 200 }, ring: { cx: 320, cy: 380, rx: 70, ry: 55 }, term: 'Suspensory ligaments', text: 'Thin fibres that hold the lens and pull on it when the ciliary muscles relax.' },
};

function CiliaryStep() {
  const [part, setPart] = useState('whole');
  const p = SECTION_PARTS[part];
  return <>
    <Prompt kicker="Explore">Tap a part to zoom in.</Prompt>
    <Segments value={part} onChange={setPart} options={Object.entries(SECTION_PARTS).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img="section" alt="Sectional illustration of the front of the eye: lens, ligaments, ciliary body" zoom={p.zoom} ring={p.ring} />
    <Caption term={p.term}>{p.text}</Caption>
  </>;
}

function FocusStep() {
  const [target, setTarget] = useState('far');
  const [squeeze, setSqueeze] = useState(40);
  const d = target === 'far' ? 1e7 : 25;
  const f = EYE_DEPTH_CM - (squeeze / 100) * 0.25;
  const v = eyeImageDistance(d, f);
  const focusX = LENS_X - v * PX_CM;
  const sharp = Math.abs(v - EYE_DEPTH_CM) < 0.025;
  const power = 100 / f;
  return <>
    <Prompt kicker="Try">Choose an object, then set the ciliary muscles so the image falls on the retina.</Prompt>
    <Segments value={target} onChange={setTarget} label="Object" options={[{ value: 'far', label: 'Distant object' }, { value: 'near', label: 'Book at 25 cm' }]} />
    <Pic img="eye" alt={`Rays focusing ${sharp ? 'on' : v > EYE_DEPTH_CM ? 'behind' : 'in front of'} the retina`} zoom={EYE_VIEW}>
      <EyeObject kind={target} />
      <EyeLensShape rx={20 + squeeze * 0.24} />
      <EyeRays inFrom={target} focusX={focusX} />
      <T x={RETINA_X + 20} y={AX + 170} size={24} muted>not to scale</T>
    </Pic>
    <Slider label="Ciliary muscles" value={squeeze} min={0} max={100} onChange={setSqueeze} left="Relaxed: thin lens" right="Contracted: thick lens" format={() => `f = ${f.toFixed(2)} cm`} />
    <div className="vl-stats"><span>Focal length <b>{f.toFixed(2)} cm</b></span><span>Power <b>{power.toFixed(1)} D</b></span><span>Image <b>{v.toFixed(2)} cm</b> behind the lens</span><span>Retina <b>2.30 cm</b></span></div>
    {sharp ? <Caption term="In focus">{target === 'far' ? 'Relaxed muscles make the lens thin, so its focal length is longer. Distant objects look sharp.' : 'Contracted muscles make the lens thicker and more curved, so its focal length is shorter. Near objects look sharp.'}</Caption>
      : <Caption tone="warn" term={v > EYE_DEPTH_CM ? 'Image behind the retina' : 'Image in front of the retina'}>{v > EYE_DEPTH_CM ? 'The lens is too thin for this object. Contract the muscles more.' : 'The lens is too thick for this object. Relax the muscles.'}</Caption>}
  </>;
}

function NearPointStep() {
  const [dist, setDist] = useState(40);
  // The eye accommodates as far as it can: its focal length cannot go below the value that focuses 25 cm.
  const fMin = focalForRetina(25);
  const f = Math.max(focalForRetina(dist), fMin);
  const v = eyeImageDistance(dist, f);
  const focusX = LENS_X - v * PX_CM;
  const sharp = v <= EYE_DEPTH_CM + 0.005;
  const squeeze = ((EYE_DEPTH_CM - f) / 0.25) * 100;
  return <>
    <Prompt kicker="Try">Bring a near object closer to the eye. When does its image leave the retina?</Prompt>
    <Pic img="eye" alt={`Near object ${dist} cm away; rays focus ${sharp ? 'on' : 'behind'} the retina`} zoom={EYE_VIEW}>
      <EyeObject kind="near" />
      <T x={OBJ_X} y={AX + 60} size={26} anchor="middle">{dist} cm</T>
      <EyeLensShape rx={20 + squeeze * 0.24} />
      <EyeRays inFrom="near" focusX={focusX} />
      <T x={RETINA_X + 20} y={AX + 170} size={24} muted>not to scale</T>
    </Pic>
    <Slider label="Distance of the object from the eye" value={dist} min={10} max={60} onChange={setDist} left="10 cm" right="60 cm" format={(x) => `${x} cm`} />
    <div className="vl-stats"><span>Focal length <b>{f.toFixed(2)} cm</b>{f <= fMin + 1e-9 ? ' (shortest possible)' : ''}</span><span>Image <b>{v.toFixed(2)} cm</b> behind the lens</span><span>Retina <b>2.30 cm</b></span></div>
    {dist < 25 ? <Caption tone="warn" term="Too close: blurred">The focal length of the eye lens cannot get shorter than a minimum. Closer than about 25 cm, the image forms behind the retina and the object looks blurred.</Caption>
      : dist === 25 ? <Caption term="Near point: 25 cm">The least distance of distinct vision. For a young adult with normal vision it is about 25 cm.</Caption>
        : <Caption term="Clear">A normal eye sees clearly from its near point (25 cm) to its far point (infinity).</Caption>}
  </>;
}

function CataractStep() {
  const [tapped, setTapped] = useState(false);
  return <>
    <Prompt kicker="Observe">This eye has a cataract. Tap the part that has gone cloudy.</Prompt>
    <Pic img="cataract" alt="Photograph of an eye with a cataract: the pupil looks milky white" parts={[{ id: 'lens', label: 'Cloudy lens behind the pupil', ...CATARACT.part }]} onPart={() => setTapped(true)} ring={tapped ? CATARACT.ring : null} />
    {tapped ? <Caption term="Cataract">The crystalline lens has become milky and cloudy, so light cannot reach the retina clearly. Cataract surgery can restore vision.</Caption>
      : <Caption term="Look closely">Normally the pupil looks black, because light goes in and is not sent back.</Caption>}
  </>;
}
const CATARACT = { part: { x: 260, y: 110, w: 360, h: 360 }, ring: { cx: 440, cy: 290, rx: 210, ry: 210 } };

/* ---------------- 10.2 Defects of vision ---------------- */
const SPEC_X = 1130;
function specLensPath(kind) {
  return kind === 'concave'
    ? `M${SPEC_X - 22} ${AX - 110} Q${SPEC_X} ${AX} ${SPEC_X - 22} ${AX + 110} L${SPEC_X + 22} ${AX + 110} Q${SPEC_X} ${AX} ${SPEC_X + 22} ${AX - 110} Z`
    : `M${SPEC_X} ${AX - 110} Q${SPEC_X + 36} ${AX} ${SPEC_X} ${AX + 110} Q${SPEC_X - 36} ${AX} ${SPEC_X} ${AX - 110} Z`;
}
function DefectStep({ defect }) {
  const [lens, setLens] = useState('none');
  const myopia = defect === 'myopia';
  const right = myopia ? 'concave' : 'convex';
  const focusX = lens === right ? RETINA_X : myopia ? (lens === 'none' ? 430 : 520) : (lens === 'none' ? 235 : 170);
  const spectacle = lens === 'none' ? null : { x: SPEC_X, h: lens === 'convex' ? 30 : 26 };
  const hIn = myopia ? (lens === 'concave' ? 44 : lens === 'convex' ? 72 : 58) : undefined;
  const h = myopia ? 58 : lens === 'convex' ? 52 : lens === 'concave' ? 64 : 58;
  const lensPath = specLensPath(lens);
  return <>
    <Prompt kicker="Try">{myopia ? 'This eye is myopic. Choose the lens that brings the image of a distant object onto the retina.' : 'This eye is hypermetropic. Choose the lens that brings the image of a near object onto the retina.'}</Prompt>
    <Segments value={lens} onChange={setLens} label="Corrective lens" options={[{ value: 'none', label: 'No lens' }, { value: 'concave', label: 'Concave lens' }, { value: 'convex', label: 'Convex lens' }]} />
    <Pic img="eye" alt={`${myopia ? 'Myopic' : 'Hypermetropic'} eye with ${lens === 'none' ? 'no' : `a ${lens}`} lens`} zoom={EYE_VIEW}>
      <EyeObject kind={myopia ? 'far' : 'near'} />
      {spectacle && <path d={lensPath} fill="#cfe6f5" fillOpacity=".75" stroke="#3c7fb0" strokeWidth="4" pointerEvents="none" />}
      <EyeRays inFrom={myopia ? 'far' : 'near'} focusX={focusX} h={h} hIn={hIn} spectacle={spectacle} />
      <T x={RETINA_X + 20} y={AX + 170} size={24} muted>not to scale</T>
    </Pic>
    {lens === right ? <Caption term={myopia ? 'Concave lens corrects myopia' : 'Convex lens corrects hypermetropia'}>{myopia ? 'The concave lens spreads the rays a little, so the eye now focuses them on the retina.' : 'The convex lens adds converging power, so the image moves forward onto the retina.'}</Caption>
      : lens === 'none' ? <Caption tone="warn" term={myopia ? 'Myopia (near-sightedness)' : 'Hypermetropia (far-sightedness)'}>{myopia ? 'The image of a distant object forms in front of the retina. Cause: too much curvature of the eye lens or an elongated eyeball.' : 'Light from a near object focuses behind the retina. Cause: the focal length is too long or the eyeball is too small.'}</Caption>
        : <Caption tone="bad" term="Worse">{myopia ? 'A convex lens converges the rays even more, so the image moves further from the retina.' : 'A concave lens spreads the rays, so the image moves even further behind the retina.'}</Caption>}
  </>;
}

function PowerStep() {
  const [defect, setDefect] = useState('myopia');
  const [far, setFar] = useState(80);
  const [near, setNear] = useState(100);
  const point = defect === 'myopia' ? far : near;
  const P = correctionPower(defect, point);
  const fCm = 100 / P;
  return <>
    <Prompt kicker="Count">Set the person's {defect === 'myopia' ? 'far point' : 'near point'}. Read the power of the lens they need.</Prompt>
    <Segments value={defect} onChange={setDefect} label="Defect" options={[{ value: 'myopia', label: 'Myopia' }, { value: 'hyper', label: 'Hypermetropia' }]} />
    <Pic img="eye" alt={`Eye with a ${defect === 'myopia' ? 'concave' : 'convex'} spectacle lens of power ${P.toFixed(2)} dioptres`} zoom={EYE_VIEW}>
      <path d={specLensPath(defect === 'myopia' ? 'concave' : 'convex')} fill="#cfe6f5" fillOpacity=".75" stroke="#3c7fb0" strokeWidth="4" pointerEvents="none" />
      <rect x={SPEC_X - 170} y={AX + 125} width="300" height="80" rx="14" fill="#fff" fillOpacity=".94" stroke="#1f2933" strokeWidth="3" pointerEvents="none" />
      <T x={SPEC_X - 20} y={AX + 180} size={40} anchor="middle">{P > 0 ? '+' : '−'}{Math.abs(P).toFixed(2)} D</T>
      <T x={SPEC_X} y={AX - 125} size={24} anchor="middle">spectacle lens</T>
    </Pic>
    {defect === 'myopia'
      ? <Slider label="Far point of the myopic eye" value={far} min={50} max={300} step={10} onChange={setFar} format={(x) => `${x} cm`} left="50 cm" right="3 m" />
      : <Slider label="Near point of the hypermetropic eye" value={near} min={40} max={200} step={10} onChange={setNear} format={(x) => `${x} cm`} left="40 cm" right="2 m" />}
    <div className="vl-stats">{defect === 'myopia'
      ? <span>P = −1 / far point = −1 / {(far / 100).toFixed(2)} m = <b>−{Math.abs(P).toFixed(2)} D</b></span>
      : <span>P = 1 / 0.25 m − 1 / {(near / 100).toFixed(2)} m = <b>+{P.toFixed(2)} D</b></span>}
      <span>Focal length <b>{fCm > 0 ? '+' : '−'}{Math.abs(fCm).toFixed(0)} cm</b></span></div>
    <Caption term={defect === 'myopia' ? 'Concave lens (negative power)' : 'Convex lens (positive power)'}>{defect === 'myopia' ? 'The lens makes a distant object appear at the far point, where the eye can see it. NCERT Exercise 6: 80 cm gives −1.25 D.' : 'The lens makes a book at 25 cm appear at the near point. NCERT Exercise 7: 1 m gives +3.0 D.'}</Caption>
  </>;
}
// Bifocal lens drawn in front of the eye diagram: upper half concave, lower half convex.
const BIFOCAL = {
  upper: { x: SPEC_X - 80, y: AX - 125, w: 160, h: 125, path: `M${SPEC_X - 22} ${AX - 110} Q${SPEC_X - 2} ${AX - 55} ${SPEC_X - 10} ${AX} L${SPEC_X + 10} ${AX} Q${SPEC_X + 2} ${AX - 55} ${SPEC_X + 22} ${AX - 110} Z` },
  lower: { x: SPEC_X - 80, y: AX, w: 160, h: 125, path: `M${SPEC_X - 20} ${AX} L${SPEC_X + 20} ${AX} Q${SPEC_X + 24} ${AX + 60} ${SPEC_X} ${AX + 110} Q${SPEC_X - 24} ${AX + 60} ${SPEC_X - 20} ${AX} Z` },
};

function PresbyopiaStep() {
  const [part, setPart] = useState(null);
  const parts = [
    { id: 'upper', label: 'Upper part of the bifocal lens', ...BIFOCAL.upper },
    { id: 'lower', label: 'Lower part of the bifocal lens', ...BIFOCAL.lower },
  ];
  return <>
    <Prompt kicker="Explore">With age, the eye cannot focus on near things (presbyopia). A bifocal lens helps. Tap its upper and lower parts.</Prompt>
    <div className="lk-split">
      <div className="lk-split-main"><Pic img="eye" alt="Eye with a bifocal spectacle lens; tap the upper or lower part" zoom={{ x: 620, y: 160, w: 680, h: 380 }} parts={parts} activePart={part} onPart={setPart}>
        {['upper', 'lower'].map((k) => <path key={k} d={BIFOCAL[k].path} fill={part === k ? '#9fd0f0' : '#cfe6f5'} fillOpacity=".85" stroke="#3c7fb0" strokeWidth="4" pointerEvents="none" />)}
        <line x1={SPEC_X - 30} y1={AX} x2={SPEC_X + 30} y2={AX} stroke="#3c7fb0" strokeWidth="3" pointerEvents="none" />
        {part && <circle cx={SPEC_X} cy={part === 'upper' ? AX - 58 : AX + 58} r="74" fill="none" stroke="#1f2933" strokeWidth="4" strokeDasharray="10 8" pointerEvents="none" />}
        <T x={SPEC_X} y={AX - 145} size={24} anchor="middle">{part === 'upper' ? 'upper: concave, for distance' : 'bifocal lens'}</T>
        {part === 'lower' && <T x={SPEC_X} y={AX + 165} size={24} anchor="middle">lower: convex, for reading</T>}
      </Pic></div>
      <aside className="lk-split-side"><Pic img="presbyopia" alt="Illustration of a presbyopic eye: the focal point falls behind the retina" zoom={{ x: 0, y: 560, w: 800, h: 520 }} maxHeight={330} /></aside>
    </div>
    {part === 'upper' ? <Caption term="Upper part: concave lens">It helps with distant vision.</Caption>
      : part === 'lower' ? <Caption term="Lower part: convex lens">It helps with near vision, such as reading.</Caption>
        : <Caption term="Presbyopia">The ciliary muscles weaken and the lens becomes less flexible, so the near point moves away. People with both myopia and hypermetropia use bi-focal lenses.</Caption>}
  </>;
}

/* ---------------- 10.3 Refraction through a prism ---------------- */
// Equilateral prism ABC (angle of prism A = 60°), drawn in a 1000 × 600 figure.
const P_A = { x: 470, y: 70 }; const P_B = { x: 230, y: 486 }; const P_C = { x: 710, y: 486 };
const onAB = (t) => ({ x: P_A.x + (P_B.x - P_A.x) * t, y: P_A.y + (P_B.y - P_A.y) * t });

// Ray directions in screen degrees: inward normal of AB is 30°, outward normal of AC is −30°.
export function prismRayGeometry(incidentAngle, n) {
  const r = calculatePrismRefraction({ incidentAngle, prismIndex: n });
  const E = onAB(0.5);
  const inside = 30 - r.firstInternalAngle;
  const F = intersect(E, dir(inside), P_A, { x: P_C.x - P_A.x, y: P_C.y - P_A.y });
  const out = r.totalInternalReflection ? null : -30 + r.emergentAngle;
  return { ...r, E, F, incDir: 30 - incidentAngle, inside, out };
}

function PrismFigure({ geo, show = {}, children }) {
  const { E, F } = geo;
  const P = pt(E.x, E.y, geo.incDir + 180, 330);
  const S = geo.out == null ? null : pt(F.x, F.y, geo.out, 330);
  const G = geo.out == null ? null : intersect(E, dir(geo.incDir), F, dir(geo.out + 180));
  return <Figure w={1000} h={600} alt={`Ray through a glass prism: angle of incidence ${geo.incidentAngle} degrees, deviation ${geo.deviation?.toFixed(1)} degrees`}>
    <polygon points={`${P_A.x},${P_A.y} ${P_B.x},${P_B.y} ${P_C.x},${P_C.y}`} fill="#dcecf4" fillOpacity=".7" stroke="#4a7d96" strokeWidth="4" />
    <T x={P_A.x} y={P_A.y - 16} anchor="middle">A</T><T x={P_B.x - 14} y={P_B.y + 30} anchor="end">B</T><T x={P_C.x + 14} y={P_C.y + 30}>C</T>
    <path d={arcPath(P_A.x, P_A.y, 48, 60, 120)} className="vl-normal" stroke="#4a7d96" strokeDasharray="0" strokeWidth="3" />
    <T x={P_A.x} y={P_A.y + 82} anchor="middle" size={24}>∠A</T>
    {/* normals */}
    <line x1={pt(E.x, E.y, 210, 110).x} y1={pt(E.x, E.y, 210, 110).y} x2={pt(E.x, E.y, 30, 110).x} y2={pt(E.x, E.y, 30, 110).y} className="vl-normal" strokeWidth="3" />
    <line x1={pt(F.x, F.y, -30, 110).x} y1={pt(F.x, F.y, -30, 110).y} x2={pt(F.x, F.y, 150, 110).x} y2={pt(F.x, F.y, 150, 110).y} className="vl-normal" strokeWidth="3" />
    {/* rays */}
    {G && show.deviation && <line x1={E.x} y1={E.y} x2={G.x + (G.x - E.x) * 0.0 + 260 * Math.cos(geo.incDir * DEG)} y2={G.y + 260 * Math.sin(geo.incDir * DEG)} stroke="#8b95a3" strokeWidth="3" strokeDasharray="10 8" />}
    {G && show.deviation && <line x1={F.x} y1={F.y} x2={G.x} y2={G.y} stroke="#8b95a3" strokeWidth="3" strokeDasharray="10 8" />}
    <Arrow x1={P.x} y1={P.y} x2={E.x} y2={E.y} color="#c2412d" width={5} head={20} />
    <line x1={E.x} y1={E.y} x2={F.x} y2={F.y} stroke="#c2412d" strokeWidth="5" />
    {S && <Arrow x1={F.x} y1={F.y} x2={S.x} y2={S.y} color="#c2412d" width={5} head={20} />}
    <T x={P.x - 6} y={P.y + 30} anchor="middle">P</T><T x={E.x - 24} y={E.y - 10} anchor="end">E</T><T x={F.x + 18} y={F.y - 12}>F</T>{S && <T x={S.x} y={S.y + 34} anchor="middle">S</T>}
    {show.angles && <>
      <path d={arcPath(E.x, E.y, 62, 210 - geo.incidentAngle, 210)} fill="none" stroke="#1f2933" strokeWidth="3" />
      <T x={pt(E.x, E.y, 210 - geo.incidentAngle / 2, 92).x} y={pt(E.x, E.y, 210 - geo.incidentAngle / 2, 92).y + 8} anchor="middle" size={24}>i</T>
      <path d={arcPath(E.x, E.y, 62, 30 - geo.firstInternalAngle, 30)} fill="none" stroke="#1f2933" strokeWidth="3" />
      <T x={pt(E.x, E.y, 30 - geo.firstInternalAngle / 2, 90).x} y={pt(E.x, E.y, 30 - geo.firstInternalAngle / 2, 90).y + 8} anchor="middle" size={24}>r</T>
      {S && <><path d={arcPath(F.x, F.y, 62, -30, -30 + geo.emergentAngle)} fill="none" stroke="#1f2933" strokeWidth="3" />
        <T x={pt(F.x, F.y, -30 + geo.emergentAngle / 2, 92).x} y={pt(F.x, F.y, -30 + geo.emergentAngle / 2, 92).y + 8} anchor="middle" size={24}>e</T></>}
    </>}
    {G && show.deviation && <><path d={arcPath(G.x, G.y, 70, geo.incDir, geo.out)} fill="none" stroke="#287fd1" strokeWidth="4" />
      <T x={pt(G.x, G.y, (geo.incDir + geo.out) / 2, 100).x + 6} y={pt(G.x, G.y, (geo.incDir + geo.out) / 2, 100).y + 8} size={24} fill="#287fd1">D</T></>}
    {children}
  </Figure>;
}

function PrismPartsStep() {
  const [part, setPart] = useState('whole');
  const P = PRISM_PHOTO[part];
  return <>
    <Prompt kicker="Explore">A triangular glass prism has two triangular bases and three rectangular faces. Tap to look closer.</Prompt>
    <Segments value={part} onChange={setPart} options={Object.entries(PRISM_PHOTO).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img="prismLaser" alt="Photograph of a laser beam bending as it passes through a glass prism" zoom={P.zoom} ring={P.ring} />
    <Caption term={P.term}>{P.text}</Caption>
  </>;
}
const PRISM_PHOTO = {
  whole: { label: 'Prism', zoom: null, ring: null, term: 'A glass prism', text: 'A laser beam inside a triangular glass prism. Its path changes direction at the faces of the prism.' },
  faces: { label: 'Refracting faces', zoom: { x: 0, y: 40, w: 560, h: 450 }, ring: { cx: 150, cy: 270, rx: 95, ry: 200 }, term: 'Refracting surfaces', text: 'Light enters through one rectangular face and leaves through another. These faces are inclined to each other.' },
  base: { label: 'Triangular base', zoom: { x: 0, y: 40, w: 560, h: 450 }, ring: { cx: 262, cy: 448, rx: 245, ry: 34 }, term: 'Triangular base', text: 'The prism rests on a triangular base. In Activity 10.1 you trace this outline on paper.' },
  angle: { label: 'Angle of prism', zoom: { x: 150, y: 40, w: 220, h: 200 }, ring: { cx: 255, cy: 110, rx: 55, ry: 50 }, term: 'Angle of the prism', text: 'The angle between the two refracting faces is called the angle of the prism.' },
};

function PrismTraceStep() {
  const [i, setI] = useState(48);
  const geo = prismRayGeometry(i, 1.5);
  return <>
    <Prompt kicker="Try">Activity 10.1. Change the angle of incidence and watch the ray PE → EF → FS.</Prompt>
    <WithPhoto img="prismLaser" note="A real laser beam bends at the faces of a glass prism."><PrismFigure geo={geo} show={{ angles: true, deviation: true }} /></WithPhoto>
    <Slider label="Angle of incidence ∠i" value={i} min={35} max={70} onChange={setI} format={(x) => `${x}°`} />
    <div className="vl-stats"><span>∠i <b>{i}°</b></span><span>∠r <b>{geo.firstInternalAngle.toFixed(1)}°</b></span><span>∠e <b>{geo.emergentAngle.toFixed(1)}°</b></span><span>Deviation ∠D <b>{geo.deviation.toFixed(1)}°</b></span></div>
    <Caption term="Angle of deviation">The emergent ray FS bends at an angle D to the direction of the incident ray PE. Here D = i + e − A = {i}° + {geo.emergentAngle.toFixed(1)}° − 60° = {geo.deviation.toFixed(1)}° (glass, n = 1.5).</Caption>
  </>;
}

function PrismBendStep() {
  const [first, setFirst] = useState(null);
  const [second, setSecond] = useState(null);
  const geo = prismRayGeometry(48, 1.5);
  return <>
    <Prompt kicker="Predict">At each face, does the ray bend towards the normal or away from it?</Prompt>
    <WithPhoto img="prismLaser" note="Look where the real beam changes direction." zoom={{ x: 0, y: 40, w: 560, h: 450 }}><PrismFigure geo={geo} show={{ angles: Boolean(first && second) }}>
      {first && <circle cx={geo.E.x} cy={geo.E.y} r="16" fill={first === 'towards' ? '#2f8a5b' : '#c2412d'} />}
      {second && <circle cx={geo.F.x} cy={geo.F.y} r="16" fill={second === 'away' ? '#2f8a5b' : '#c2412d'} />}
    </PrismFigure></WithPhoto>
    <div className="vl-choices">
      <span className="lk-count">At face AB (air → glass)</span>
      <Button ghost={first !== 'towards'} onClick={() => setFirst('towards')}>Towards normal</Button>
      <Button ghost={first !== 'away'} onClick={() => setFirst('away')}>Away from normal</Button>
    </div>
    <div className="vl-choices">
      <span className="lk-count">At face AC (glass → air)</span>
      <Button ghost={second !== 'towards'} onClick={() => setSecond('towards')}>Towards normal</Button>
      <Button ghost={second !== 'away'} onClick={() => setSecond('away')}>Away from normal</Button>
    </div>
    {first && second ? <Caption tone={first === 'towards' && second === 'away' ? 'good' : 'warn'} term={first === 'towards' && second === 'away' ? 'Right' : 'Check again'}>Air to glass: the ray bends towards the normal (r = {geo.firstInternalAngle.toFixed(1)}° &lt; i = 48°). Glass to air: it bends away from the normal (e = {geo.emergentAngle.toFixed(1)}°). Unlike a glass slab, the faces are not parallel, so the ray does not come out parallel.</Caption>
      : <Caption term="Hint">Light slows down as it enters glass and speeds up as it leaves.</Caption>}
  </>;
}

/* ---------------- 10.4 Dispersion ---------------- */
// Flint glass: refractive index rises from red to violet.
export const SPECTRUM = [
  { id: 'R', name: 'Red', color: '#d7261e', n: 1.620 },
  { id: 'O', name: 'Orange', color: '#f07a12', n: 1.624 },
  { id: 'Y', name: 'Yellow', color: '#f2c40f', n: 1.628 },
  { id: 'G', name: 'Green', color: '#2e9e44', n: 1.635 },
  { id: 'B', name: 'Blue', color: '#2a6fd6', n: 1.643 },
  { id: 'I', name: 'Indigo', color: '#4b3fb0', n: 1.650 },
  { id: 'V', name: 'Violet', color: '#8a3fc0', n: 1.660 },
];
const SPREAD = 3; // colour fan drawn 3× wider than the true angles so it can be seen

function DispersionFigure({ i, recombine = false, onColour, picked = [] }) {
  const red = prismRayGeometry(i, SPECTRUM[0].n);
  const E = red.E;
  const P = pt(E.x, E.y, red.incDir + 180, 330);
  const rays = SPECTRUM.map((c) => {
    const g = prismRayGeometry(i, c.n);
    if (g.out == null) return { ...c, g, tir: true };
    const inside = red.inside + (g.inside - red.inside) * SPREAD;
    const F = intersect(E, dir(inside), P_A, { x: P_C.x - P_A.x, y: P_C.y - P_A.y });
    const out = red.out + (g.out - red.out) * SPREAD;
    return { ...c, g, F, out };
  });
  const screenX = onColour ? 840 : 960;
  return <Figure w={1000} h={600} alt="White light entering a glass prism and spreading into a band of colours">
    <polygon points={`${P_A.x},${P_A.y} ${P_B.x},${P_B.y} ${P_C.x},${P_C.y}`} fill="#dcecf4" fillOpacity=".7" stroke="#4a7d96" strokeWidth="4" />
    <Arrow x1={P.x} y1={P.y} x2={E.x} y2={E.y} color="#9aa3ad" width={9} head={22} />
    <T x={P.x + 10} y={P.y - 18}>White light</T>
    {rays.map((c) => c.tir ? null : <line key={c.id} x1={E.x} y1={E.y} x2={c.F.x} y2={c.F.y} stroke={c.color} strokeWidth="3" opacity=".85" />)}
    {!recombine && rays.map((c) => { if (c.tir) return null; const t = (screenX - c.F.x) / Math.cos(c.out * DEG); c.S = pt(c.F.x, c.F.y, c.out, t);
      return <line key={c.id} x1={c.F.x} y1={c.F.y} x2={c.S.x} y2={c.S.y} stroke={c.color} strokeWidth="4" />; })}
    {!recombine && <line x1={screenX} y1={300} x2={screenX} y2={590} stroke="#1f2933" strokeWidth="8" />}
    {!recombine && <T x={screenX - 8} y={290} anchor="end" muted size={24}>screen</T>}
    {onColour && (() => {
      // Enlarged view of the colour band on the screen, so each colour is easy to tap.
      const shown = rays.filter((c) => !c.tir);
      const top = shown[0].S.y; const bottom = shown[shown.length - 1].S.y;
      const bx = 890; const by = 150; const bh = 64;
      return <g>
        <line x1={screenX} y1={top} x2={bx} y2={by} stroke="#8b95a3" strokeWidth="2" strokeDasharray="6 6" />
        <line x1={screenX} y1={bottom} x2={bx} y2={by + bh * shown.length} stroke="#8b95a3" strokeWidth="2" strokeDasharray="6 6" />
        <T x={bx + 50} y={by - 14} anchor="middle" size={24} muted>enlarged</T>
        {shown.map((c, k) => <Tap key={c.id} label={`${c.name} band`} onTap={() => onColour(c.id)} ring={<rect x={bx - 4} y={by + k * bh - 4} width={108} height={bh + 8} className="vl-tap-ring" />}>
          <rect x={bx} y={by + k * bh} width={100} height={bh} fill={c.color} stroke="#fff" strokeWidth="2" />
          {picked.includes(c.id) && <T x={bx + 50} y={by + k * bh + 40} anchor="middle" size={24}>{c.name}</T>}
        </Tap>)}
      </g>;
    })()}
    {recombine && (() => {
      // Second identical prism, inverted. The colours enter its first face and leave its second face together as white light.
      const top = 128; const bot = 540; const L = { x: 740, y: top }; const Rt = { x: 980, y: top }; const tip = { x: 860, y: bot };
      const exit = { x: 905, y: 330 };
      return <>
        <polygon points={`${L.x},${L.y} ${Rt.x},${Rt.y} ${tip.x},${tip.y}`} fill="#dcecf4" fillOpacity=".7" stroke="#4a7d96" strokeWidth="4" />
        {rays.map((c, k) => { if (c.tir) return null; const f = 0.46 + k * 0.018; const hit = { x: L.x + (tip.x - L.x) * f, y: L.y + (tip.y - L.y) * f };
          return <g key={c.id}><line x1={c.F.x} y1={c.F.y} x2={hit.x} y2={hit.y} stroke={c.color} strokeWidth="3.5" /><line x1={hit.x} y1={hit.y} x2={exit.x} y2={exit.y} stroke={c.color} strokeWidth="3" /></g>; })}
        <Arrow x1={exit.x} y1={exit.y} x2={998} y2={exit.y - 34} color="#9aa3ad" width={9} head={22} />
        <T x={995} y={exit.y - 56} anchor="end">White light</T>
      </>;
    })()}
    <T x={20} y={585} muted size={24}>Colour spread drawn {SPREAD}× wider so it can be seen.</T>
  </Figure>;
}

function DispersionPhotoStep() {
  const [part, setPart] = useState('whole');
  const P = SPECTRUM_PHOTO[part];
  return <>
    <Prompt kicker="Observe">Activity 10.2. A narrow beam of light falls on a glass prism. Tap to look closer.</Prompt>
    <Segments value={part} onChange={setPart} options={Object.entries(SPECTRUM_PHOTO).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img="spectrum" alt="Photograph of light passing through a glass prism and spreading into colours" zoom={P.zoom} ring={P.ring} maxHeight={440} />
    <Caption term={P.term}>{P.text}</Caption>
  </>;
}
const SPECTRUM_PHOTO = {
  whole: { label: 'Prism', zoom: null, ring: null, term: 'A band of colours', text: 'The light that comes out of the prism is spread into a band of colours.' },
  beam: { label: 'Light going in', zoom: { x: 0, y: 40, w: 380, h: 300 }, ring: { cx: 190, cy: 180, rx: 160, ry: 110 }, term: 'Incident beam', text: 'A narrow beam of white light falls on one face of the prism.' },
  band: { label: 'Colours out', zoom: { x: 300, y: 300, w: 600, h: 798 }, ring: { cx: 640, cy: 760, rx: 230, ry: 320 }, term: 'Spectrum', text: 'Each colour leaves along its own path. The band of colours is called a spectrum.' },
};

function DispersionTurnStep() {
  const [i, setI] = useState(55);
  const red = prismRayGeometry(i, SPECTRUM[0].n);
  const violet = prismRayGeometry(i, SPECTRUM[6].n);
  return <>
    <Prompt kicker="Try">Turn the prism slowly (change the angle of incidence) until the colours reach the screen.</Prompt>
    <WithPhoto img="spectrum" note="A real prism spreading light into a spectrum."><DispersionFigure i={i} /></WithPhoto>
    <Slider label="Angle of incidence" value={i} min={42} max={70} onChange={setI} format={(x) => `${x}°`} />
    <div className="vl-stats"><span>Red deviates <b>{red.deviation != null ? `${red.deviation.toFixed(1)}°` : '—'}</b></span><span>Violet deviates <b>{violet.deviation != null ? `${violet.deviation.toFixed(1)}°` : 'trapped inside'}</b></span></div>
    {violet.totalInternalReflection ? <Caption tone="warn" term="Some light does not come out">At this angle, violet light is reflected back inside the prism. Turn the prism more.</Caption>
      : <Caption term="Dispersion">Glass bends violet light the most and red light the least, so the colours separate. This splitting of light into its colours is dispersion.</Caption>}
  </>;
}

function VibgyorStep() {
  const [picked, setPicked] = useState([]);
  const [miss, setMiss] = useState(false);
  const order = ['V', 'I', 'B', 'G', 'Y', 'O', 'R'];
  const tap = (id) => {
    if (picked.length >= 7 || picked.includes(id)) return;
    if (order[picked.length] === id) { setPicked([...picked, id]); setMiss(false); } else setMiss(true);
  };
  return <>
    <Prompt kicker="Try">Tap the colours on the screen in order, starting with the colour that bends the most.</Prompt>
    <WithPhoto img="spectrum" note="Red is at one edge of the real band, violet at the other." zoom={{ x: 300, y: 300, w: 600, h: 798 }}><DispersionFigure i={56} onColour={tap} picked={picked} /></WithPhoto>
    <Row><span className="lk-count">{picked.map((id) => id).join(' ') || '—'}</span><Button ghost onClick={() => { setPicked([]); setMiss(false); }}>Reset</Button></Row>
    {picked.length === 7 ? <Caption term="VIBGYOR">Violet, Indigo, Blue, Green, Yellow, Orange, Red. The acronym VIBGYOR helps you remember the order.</Caption>
      : miss ? <Caption tone="warn" term="Not yet">{picked.length === 0 ? 'Start with the colour that bends the most: it lands lowest on the screen.' : 'Go to the next colour up the screen.'}</Caption>
        : <Caption term="Spectrum">The colour that is bent the most lands lowest on the screen.</Caption>}
  </>;
}

function NewtonStep() {
  const [second, setSecond] = useState(false);
  return <>
    <Prompt kicker="Try">Newton placed a second identical prism upside down after the first. Add it.</Prompt>
    <WithPhoto img="spectrum" note="One prism: white light spreads into colours."><DispersionFigure i={56} recombine={second} /></WithPhoto>
    <Row><Button active={second} onClick={() => setSecond(!second)}>{second ? 'Remove second prism' : 'Add inverted prism'}</Button></Row>
    {second ? <Caption term="Recombination">The second prism bends the colours back together, and white light comes out. Sunlight is made up of these seven colours.</Caption>
      : <Caption term="One prism">One prism splits white light into a spectrum.</Caption>}
  </>;
}

const DROP_STEPS = [
  { id: 'in', label: 'Refraction in', note: 'Sunlight bends as it enters the drop, and the colours start to separate (dispersion).' },
  { id: 'reflect', label: 'Internal reflection', note: 'The light reflects from the back of the drop.' },
  { id: 'out', label: 'Refraction out', note: 'The light bends again as it leaves the drop, and the colours spread further apart.' },
];
function RainbowStep() {
  const [done, setDone] = useState(0);
  const [miss, setMiss] = useState(false);
  const D = { cx: 520, cy: 205, r: 100 };
  const entry = { x: D.cx - 35, y: D.cy - 94 };
  const back = { x: D.cx + 82, y: D.cy + 57 };
  const exitR = { x: D.cx - 80, y: D.cy + 60 };
  const exitV = { x: D.cx - 70, y: D.cy + 71 };
  const spots = [
    { id: 'in', x: entry.x, y: entry.y }, { id: 'reflect', x: back.x, y: back.y }, { id: 'out', x: (exitR.x + exitV.x) / 2, y: (exitR.y + exitV.y) / 2 },
  ];
  const tap = (id) => { if (done >= 3) return; if (DROP_STEPS[done].id === id) { setDone(done + 1); setMiss(false); } else setMiss(true); };
  return <>
    <Prompt kicker="Try">A rainbow forms opposite the Sun. Tap what happens to sunlight in a raindrop, in order.</Prompt>
    <Pic img="rainbow" alt="Photograph of a rainbow with a raindrop diagram drawn on it">
      <circle cx={D.cx} cy={D.cy} r={D.r + 30} fill="#fff" fillOpacity=".82" />
      <circle cx={D.cx} cy={D.cy} r={D.r} fill="#d9ecf7" fillOpacity=".9" stroke="#3c7fb0" strokeWidth="4" />
      <T x={D.cx} y={D.cy - D.r - 40} anchor="middle" size={26}>Raindrop</T>
      <Arrow x1={entry.x - 230} y1={entry.y - 20} x2={entry.x} y2={entry.y} color="#f5f5f5" width={7} head={18} />
      <T x={entry.x - 240} y={entry.y - 36} size={24}>Sunlight</T>
      {done >= 1 && <><line x1={entry.x} y1={entry.y} x2={back.x} y2={back.y - 12} stroke="#d7261e" strokeWidth="4" /><line x1={entry.x} y1={entry.y} x2={back.x - 6} y2={back.y} stroke="#8a3fc0" strokeWidth="4" /></>}
      {done >= 2 && <><line x1={back.x} y1={back.y - 12} x2={exitR.x} y2={exitR.y} stroke="#d7261e" strokeWidth="4" /><line x1={back.x - 6} y1={back.y} x2={exitV.x} y2={exitV.y} stroke="#8a3fc0" strokeWidth="4" /></>}
      {done >= 3 && <><Arrow x1={exitR.x} y1={exitR.y} x2={exitR.x - 170} y2={exitR.y + 110} color="#d7261e" width={5} head={18} /><Arrow x1={exitV.x} y1={exitV.y} x2={exitV.x - 140} y2={exitV.y + 130} color="#8a3fc0" width={5} head={18} />
        <T x={exitR.x - 180} y={exitR.y + 100} anchor="end" size={24} fill="#b01f18">red</T><T x={exitV.x - 150} y={exitV.y + 160} anchor="end" size={24} fill="#6a2d98">violet</T></>}
      {spots.map((s, k) => <Tap key={s.id} label={DROP_STEPS.find((d) => d.id === s.id).label} onTap={() => tap(s.id)} ring={<circle cx={s.x} cy={s.y} r="34" className="vl-tap-ring" />}>
        <circle cx={s.x} cy={s.y} r="22" fill={done > DROP_STEPS.findIndex((d) => d.id === s.id) ? '#1f2933' : '#fff'} stroke="#1f2933" strokeWidth="4" />
        {done > DROP_STEPS.findIndex((d) => d.id === s.id) && <text x={s.x} y={s.y + 8} textAnchor="middle" fill="#fff" style={{ font: '700 22px Inter, system-ui, sans-serif' }} pointerEvents="none">{DROP_STEPS.findIndex((d) => d.id === s.id) + 1}</text>}
      </Tap>)}
    </Pic>
    {done === 3 ? <Caption term="Rainbow">Water droplets act like small prisms: refraction, dispersion, internal reflection and refraction again send different colours to your eye.</Caption>
      : miss ? <Caption tone="warn" term="Not yet">Follow the sunlight: where does it touch the drop {done ? 'next' : 'first'}?</Caption>
        : done ? <Caption term={DROP_STEPS[done - 1].label}>{DROP_STEPS[done - 1].note}</Caption>
          : <Caption term="Start">Sunlight comes from behind you and strikes the drop.</Caption>}
  </>;
}

/* ---------------- 10.5 Atmospheric refraction ---------------- */
function HazeStep() {
  const [hot, setHot] = useState(true);
  const t = useTicker(hot);
  const scale = hot ? 9 : 0;
  return <>
    <Prompt kicker="Observe">Hot air rises from this exhaust pipe. Look at the boat behind it, then turn the hot air off.</Prompt>
    <figure className="lk-picture vl-figure">
      <svg viewBox={`0 0 ${IMG.haze.w} ${IMG.haze.h}`} role="img" aria-label="Photograph of hot air above an exhaust pipe making the scene behind waver" style={{ maxHeight: 420 }}>
        <defs><filter id="vl-haze" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="2" seed={Math.floor(t * 6) % 50} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" />
        </filter></defs>
        <image href={hazeImg} width={IMG.haze.w} height={IMG.haze.h} />
        <image href={hazeImg} width={IMG.haze.w} height={IMG.haze.h} filter="url(#vl-haze)" clipPath="url(#vl-haze-clip)" />
        <clipPath id="vl-haze-clip"><rect x={HAZE.x} y={HAZE.y} width={HAZE.w} height={HAZE.h} /></clipPath>
      </svg>
    </figure>
    <Row><Button active={hot} onClick={() => setHot(!hot)}>{hot ? 'Hot air: on' : 'Hot air: off'}</Button></Row>
    <Caption term="Atmospheric refraction">Hot air is less dense and has a slightly lower refractive index than the cooler air above. The air keeps moving, so the bending keeps changing and objects seem to waver.</Caption>
  </>;
}
const HAZE = { x: 380, y: 0, w: 620, h: 425 };

function StarPositionStep() {
  const [elev, setElev] = useState(10);
  const res = calculateAtmosphericRefraction({ trueElevationDeg: elev, densityChange: 100 });
  // Sky drawing: observer at bottom left; elevation angle measured from the horizon.
  const O = { x: 565, y: 492 };
  const R = 430;
  const EXAG = 25; // the real shift is a fraction of a degree, so it is drawn 25× larger
  const trueS = pt(O.x, O.y, elev - 180, R);
  const appS = pt(O.x, O.y, elev + res.refraction * EXAG - 180, R);
  const C = { x: O.x + (appS.x - O.x) * 0.5, y: O.y + (appS.y - O.y) * 0.5 };
  const layers = [0, 1, 2, 3, 4].map((k) => O.y - 85 - k * 85);
  return <>
    <Prompt kicker="Try">Move the star down towards the horizon. Compare its real and apparent positions.</Prompt>
    <Pic img="stars" alt="Night sky photograph with the real and apparent positions of a star">
      {layers.map((y, k) => <rect key={k} x="0" y={y} width="1000" height="85" fill="#9fc2e0" opacity={0.04 + (4 - k) * 0.045} pointerEvents="none" />)}
      <T x={20} y={O.y - 100} size={24}>denser air</T><T x={20} y={O.y - 440} size={24}>thinner air</T>
      <line x1={O.x} y1={O.y} x2={appS.x} y2={appS.y} stroke="#ffd166" strokeWidth="3" strokeDasharray="10 8" />
      <path d={`M${trueS.x} ${trueS.y} Q${C.x} ${C.y} ${O.x} ${O.y}`} fill="none" stroke="#ffd166" strokeWidth="4" />
      <circle cx={trueS.x} cy={trueS.y} r="10" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="4 4" />
      <circle cx={appS.x} cy={appS.y} r="11" fill="#fff" />
      <T x={appS.x - 18} y={appS.y - 14} size={24} anchor="end">apparent position</T>
      <T x={trueS.x - 18} y={trueS.y + 34} size={24} anchor="end">real position</T>
      <T x={O.x + 40} y={O.y + 10} size={24}>You</T>
      <T x={980} y={655} anchor="end" size={24}>shift drawn {EXAG}× larger</T>
    </Pic>
    <Slider label="Real height of the star above the horizon" value={elev} min={1} max={60} onChange={setElev} format={(x) => `${x}°`} left="Near horizon" right="High" />
    <div className="vl-stats"><span>Real <b>{elev.toFixed(1)}°</b></span><span>Apparent <b>{res.apparentElevation.toFixed(2)}°</b></span><span>Shift <b>{(res.refraction * 60).toFixed(0)} arc-minutes</b></span></div>
    <Caption term="The star appears higher">Starlight bends towards the normal as it enters denser and denser air. Its path curves, so the star appears slightly higher than it really is, most of all near the horizon.</Caption>
  </>;
}

function TwinkleStep() {
  const [guess, setGuess] = useState(null);
  const watching = Boolean(guess);
  const t = useTicker(watching);
  const flick = watching ? 0.55 + 0.45 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1)) : 1;
  const jx = watching ? Math.sin(t * 11) * 3 : 0; const jy = watching ? Math.cos(t * 9) * 3 : 0;
  return <>
    <Prompt kicker="Predict">One point is a star, the other a planet. Which one twinkles?</Prompt>
    <Pic img="stars" alt="Night sky with a star and a planet marked">
      <g pointerEvents="none">
        <circle cx={TW.star.x + jx} cy={TW.star.y + jy} r={9 + 5 * flick} fill="#fff" opacity={flick} />
        <circle cx={TW.star.x + jx} cy={TW.star.y + jy} r={26 * flick} fill="#fff" opacity={0.18 * flick} />
        <circle cx={TW.planet.x} cy={TW.planet.y} r="15" fill="#ffe9b8" />
        <circle cx={TW.planet.x} cy={TW.planet.y} r="28" fill="#ffe9b8" opacity=".18" />
        <T x={TW.star.x} y={TW.star.y + 58} anchor="middle" size={24} fill="#1f2933">A</T>
        <T x={TW.planet.x} y={TW.planet.y + 58} anchor="middle" size={24} fill="#1f2933">B</T>
      </g>
    </Pic>
    <div className="vl-choices">
      <Button ghost={guess !== 'A'} onClick={() => setGuess('A')}>A: a tiny point (star)</Button>
      <Button ghost={guess !== 'B'} onClick={() => setGuess('B')}>B: a small disc (planet)</Button>
    </div>
    {guess ? <Caption tone={guess === 'A' ? 'good' : 'warn'} term={guess === 'A' ? 'Right: stars twinkle' : 'Watch again: the star twinkles'}>A star is so far away that it is a point source. Changing air keeps shifting its light, so it looks brighter, then fainter. A planet is closer and acts like many points; their changes average out, so it does not twinkle.</Caption>
      : <Caption term="Think">The planet is much closer to us than the star.</Caption>}
  </>;
}
const TW = { star: { x: 330, y: 200 }, planet: { x: 700, y: 260 } };

function SunriseStep() {
  const [min, setMin] = useState(-3);
  // The Sun rises about 0.25° per minute; near the horizon refraction lifts it by about 0.5° (about 2 minutes).
  const trueAlt = min * 0.25;
  const lift = 0.5;
  const appAlt = trueAlt + lift;
  const PX_PER_DEG = 120;
  const HZ = SUNSET.horizon;
  const rSun = 0.25 * PX_PER_DEG;
  const seen = appAlt >= -0.001; // the Sun counts as risen when the centre of its disc reaches the horizon
  return <>
    <Prompt kicker="Try">Move time towards sunrise. When can you first see the Sun?</Prompt>
    <Pic img="sunset" alt="Photograph of the Sun at the sea horizon, with its real and apparent positions">
      <defs>
        <linearGradient id="vl-sky-patch" gradientUnits="userSpaceOnUse" x1="0" y1={SUNSET.photoSun.cy - 50} x2="0" y2={SUNSET.photoSun.cy + 50}><stop offset="0" stopColor="rgb(228,151,128)" /><stop offset="1" stopColor="rgb(170,134,129)" /></linearGradient>
        <filter id="vl-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      {/* hide the Sun in the photo; the lesson draws it at the chosen time */}
      <circle cx={SUNSET.photoSun.cx} cy={SUNSET.photoSun.cy} r={SUNSET.photoSun.r + 22} fill="url(#vl-sky-patch)" filter="url(#vl-soft)" />
      <rect x="0" y="0" width={IMG.sunset.w} height={IMG.sunset.h} fill="#0b1a2c" opacity={seen ? 0 : 0.35} pointerEvents="none" />
      <circle cx={SUNSET.x} cy={HZ - trueAlt * PX_PER_DEG} r={rSun} fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="8 6" />
      <clipPath id="vl-above-horizon"><rect x="0" y="0" width={IMG.sunset.w} height={HZ} /></clipPath>
      <ellipse cx={SUNSET.x} cy={HZ - appAlt * PX_PER_DEG} rx={rSun} ry={rSun * 0.9} fill="#ffcf7a" stroke="#fff" strokeWidth="2" clipPath="url(#vl-above-horizon)" />
      <line x1="0" y1={HZ} x2={IMG.sunset.w} y2={HZ} stroke="#fff" strokeWidth="2" opacity=".6" />
      <T x={SUNSET.x + rSun + 14} y={HZ - trueAlt * PX_PER_DEG + 8} size={24}>real Sun</T>
      {seen && <T x={SUNSET.x - rSun - 14} y={HZ - appAlt * PX_PER_DEG + 8} size={24} anchor="end">what you see</T>}
      <T x={980} y={650} anchor="end" size={24}>height drawn larger</T>
    </Pic>
    <Slider label="Time from actual sunrise" value={min} min={-4} max={2} step={0.5} onChange={setMin} format={(x) => `${x > 0 ? '+' : ''}${x} min`} left="4 min before" right="2 min after" />
    {seen && trueAlt < 0 ? <Caption term="Advance sunrise">The real Sun is still below the horizon, but its light bends over the horizon, so we see the Sun about 2 minutes early. Sunset is delayed in the same way.</Caption>
      : seen ? <Caption term="After sunrise">The Sun has crossed the horizon. Refraction still lifts it a little and makes its disc look flattened.</Caption>
        : <Caption tone="warn" term="Not yet visible">Even the bent light from the Sun cannot reach you yet.</Caption>}
  </>;
}
const SUNSET = { x: 808, horizon: 236, photoSun: { cx: 808, cy: 134, r: 30 } };

/* ---------------- 10.6 Scattering ---------------- */
// Overlay positions in the sky and fog photographs (image pixels).
const SKY = {
  sky: { x: 670, y: 10, w: 200, h: 200 }, cloud: { x: 430, y: 40, w: 250, h: 260 }, beamY: 330,
};
SKY.sky.ring = { cx: 770, cy: 110, rx: 110, ry: 100 };
SKY.cloud.ring = { cx: 555, cy: 170, rx: 140, ry: 140 };
const FOG = { x: 884, y: 433 };
function ScatterPartsStep() {
  const [part, setPart] = useState(null);
  const parts = [{ id: 'sky', label: 'Blue sky', ...SKY.sky }, { id: 'cloud', label: 'White cloud', ...SKY.cloud }];
  return <>
    <Prompt kicker="Explore">Tap the blue sky, then tap a cloud. Both are lit by the same white sunlight.</Prompt>
    <Pic img="sky" alt="Photograph of white clouds in a blue sky" parts={parts} activePart={part} onPart={setPart} ring={part ? SKY[part].ring : null} />
    {part === 'sky' ? <Caption term="Blue sky: very fine particles">Air molecules are much smaller than the wavelength of light. They scatter mainly blue light.</Caption>
      : part === 'cloud' ? <Caption term="White cloud: large droplets">Cloud particles (water droplets or, in these high clouds, ice crystals) are large enough to scatter all colours, so the scattered light looks white.</Caption>
        : <Caption term="Scattering">Particles in the air send light off in all directions. The colour depends on the size of the particles.</Caption>}
  </>;
}

function ParticleSizeStep() {
  const [size, setSize] = useState(10);
  // 0–100 slider: from air molecules to large droplets (illustrative).
  const mix = size / 100;
  const col = `rgb(${Math.round(70 + 185 * mix)}, ${Math.round(130 + 125 * mix)}, ${Math.round(230 + 25 * mix)})`;
  const dots = Array.from({ length: 26 }, (_, k) => ({ x: 120 + (k * 137) % 760, y: 120 + (k * 89) % 380 }));
  return <>
    <Prompt kicker="Try">Change the size of the particles in the beam. Watch the colour of the scattered light.</Prompt>
    <Pic img="sky" alt="Sky photograph with particles scattering light of changing colour">
      <rect x="0" y={SKY.beamY - 30} width={IMG.sky.w} height="60" fill="#fffbe8" opacity=".55" pointerEvents="none" />
      {dots.map((d, k) => <g key={k} pointerEvents="none">
        <circle cx={d.x} cy={d.y} r={3 + mix * 14} fill="#fff" stroke="#9aa3ad" strokeWidth="1.5" />
        <circle cx={d.x} cy={d.y} r={18 + mix * 18} fill={col} opacity=".5" />
      </g>)}
      <T x={20} y={SKY.beamY - 40} size={24}>sunlight</T>
    </Pic>
    <Slider label="Particle size" value={size} min={0} max={100} onChange={setSize} left="Very fine (air molecules)" right="Large (droplets)" />
    <Caption term={size < 35 ? 'Mostly blue' : size < 75 ? 'Longer wavelengths too' : 'White'}>{size < 35 ? 'Very fine particles scatter mainly blue light.' : size < 75 ? 'Larger particles scatter light of longer wavelengths as well.' : 'If the particles are large enough, the scattered light may even appear white.'}</Caption>
  </>;
}

const SIGNAL = { red: { nm: 650, color: '#ff3b30', label: 'Red' }, green: { nm: 530, color: '#30d158', label: 'Green' }, blue: { nm: 450, color: '#4a7dff', label: 'Blue' } };
function FogSignalStep() {
  const [c, setC] = useState('blue');
  const s = SIGNAL[c];
  // Rayleigh scattering ∝ 1/λ⁴; compare each colour with red.
  const vsRed = c === 'red' ? 1 : calculateRayleighScatteringRatio({ shorterWavelengthNm: s.nm, longerWavelengthNm: 650 });
  const reach = 1 / vsRed;
  return <>
    <Prompt kicker="Try">Danger signals must be seen through fog. Try each colour of lamp.</Prompt>
    <Pic img="fog" alt="Photograph of a road in fog with a signal lamp">
      <circle cx={FOG.x} cy={FOG.y} r={18 + 60 * reach} fill={s.color} opacity={0.25 + 0.3 * reach} pointerEvents="none" />
      <circle cx={FOG.x} cy={FOG.y} r="16" fill={s.color} pointerEvents="none" />
      <rect x={FOG.x - 130} y={FOG.y - 140 - 120 * (1 - reach)} width="260" height={40} fill="#fff" fillOpacity={0.6 * (1 - reach)} pointerEvents="none" />
    </Pic>
    <Segments value={c} onChange={setC} label="Lamp colour" options={Object.entries(SIGNAL).map(([value, o]) => ({ value, label: `${o.label} (${o.nm} nm)` }))} />
    <div className="vl-stats"><span>Scattered compared with red <b>{vsRed.toFixed(1)}×</b></span></div>
    <Caption tone={c === 'red' ? 'good' : 'warn'} term={c === 'red' ? 'Red: least scattered' : `${s.label}: scattered more`}>{c === 'red' ? 'Red light has the longest wavelength, so fog and smoke scatter it the least. It is seen in the same colour from far away.' : `This light is scattered about ${vsRed.toFixed(1)} times as much as red, so its beam fades in the fog.`}</Caption>
  </>;
}

/* ---------------- 10.6.1 Tyndall effect ---------------- */
function SmokeBeamStep() {
  const [smoke, setSmoke] = useState(70);
  return <>
    <Prompt kicker="Try">Sunlight streams through leaves into hazy air. Change the amount of dust and smoke in the air.</Prompt>
    <div className="vl-stack">
      <Pic img="beam" alt="Photograph of beams of sunlight through leaves, made visible by fine particles in the air">
        <rect x="0" y="0" width={IMG.beam.w} height={IMG.beam.h} fill="#000" opacity={0.55 * (1 - smoke / 100)} pointerEvents="none" />
      </Pic>
    </div>
    <Slider label="Dust and smoke in the air" value={smoke} min={0} max={100} onChange={setSmoke} left="Clean air" right="Smoky" />
    <Caption term={smoke > 30 ? 'Tyndall effect' : 'Beam hard to see'}>{smoke > 30 ? 'Fine particles scatter the light towards your eye, so the path of the beam becomes visible.' : 'With few particles, little light is scattered sideways, so you can hardly see the beam.'}</Caption>
  </>;
}

function ForestStep() {
  const [part, setPart] = useState('whole');
  const P = FOREST[part];
  return <>
    <Prompt kicker="Explore">Sunlight through a dense forest canopy. Tap to look closer.</Prompt>
    <Segments value={part} onChange={setPart} options={Object.entries(FOREST).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img="forest" alt="Photograph of sunbeams through trees in a misty forest" zoom={P.zoom} ring={P.ring} />
    <Caption term={P.term}>{P.text}</Caption>
  </>;
}
const FOREST = {
  whole: { label: 'Forest', zoom: null, ring: null, term: 'Beams in a forest', text: 'Shafts of light stand out between the trees.' },
  gaps: { label: 'Canopy gaps', zoom: { x: 300, y: 0, w: 450, h: 300 }, ring: { cx: 520, cy: 140, rx: 170, ry: 110 }, term: 'Gaps in the canopy', text: 'Sunlight comes through gaps between the leaves as narrow beams.' },
  mist: { label: 'Misty air', zoom: { x: 250, y: 250, w: 500, h: 380 }, ring: { cx: 500, cy: 440, rx: 200, ry: 140 }, term: 'Mist scatters light', text: 'Tiny water droplets in the mist scatter light, so the beams become visible. This is the Tyndall effect.' },
};

const MIXTURES = {
  colloid: { label: 'Foggy air', term: 'Fog: beams and glows visible', text: 'Fog is a colloid of tiny water droplets in air. The droplets scatter light from the street lamp and signals, so a glow and the path of the light become visible. This is the Tyndall effect.' },
  solution: { label: 'Clean air (drawn)', term: 'Clean air: no glow', text: 'Without suspended particles, like a true solution, little light is scattered sideways. Each lamp would look like a sharp point with no glow around it. (The dark patches are drawn over the photo.)' },
};
function SolutionStep() {
  const [m, setM] = useState('colloid');
  return <>
    <Prompt kicker="Observe">Street lamps and traffic signals on a foggy evening. Compare foggy air with clean air.</Prompt>
    <Segments value={m} onChange={setM} options={Object.entries(MIXTURES).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img="fog" alt={m === 'colloid' ? 'Photograph of glowing lamps and signals in fog' : 'Fog photograph with the glows around the lamps covered to show clean air'}>
      <defs><radialGradient id="vl-noglow"><stop offset="0.12" stopColor="#0b0d10" stopOpacity="0" /><stop offset="0.2" stopColor="#0b0d10" stopOpacity=".95" /><stop offset="1" stopColor="#0b0d10" stopOpacity=".95" /></radialGradient></defs>
      {m === 'solution' && TYN.map((g, k) => <g key={k} pointerEvents="none"><circle cx={g.cx} cy={g.cy} r={g.r} fill="url(#vl-noglow)" /><circle cx={g.cx} cy={g.cy} r="6" fill={g.color} /></g>)}
      {m === 'colloid' && TYN.map((g, k) => <circle key={k} cx={g.cx} cy={g.cy} r={g.r * 0.8} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="10 8" pointerEvents="none" />)}
    </Pic>
    <Caption term={MIXTURES[m].term}>{MIXTURES[m].text}</Caption>
  </>;
}
// Glowing lights in the fog photograph (image pixels).
const TYN = [{ cx: 189, cy: 144, r: 70, color: '#f4f8ff' }, { cx: 111, cy: 438, r: 55, color: '#40e0c0' }, { cx: 460, cy: 322, r: 60, color: '#40e0c0' }, { cx: 884, cy: 433, r: 75, color: '#ff4040' }];

/* ---------------- 10.6.2 Blue sky and red sunset ---------------- */
function SkyColourStep() {
  const [alt, setAlt] = useState(60);
  // Path through the air grows as the Sun gets lower (≈ 1 / sin(altitude) for a flat atmosphere, capped near the horizon).
  const airMass = Math.min(38, 1 / Math.sin(Math.max(alt, 1.5) * DEG));
  const redness = Math.min(1, Math.max(0, (airMass - 1.5) / 10));
  return <>
    <Prompt kicker="Try">Lower the Sun towards the horizon. Watch the sky and the Sun change colour.</Prompt>
    <CrossFade base="sky" top="sunset" mix={redness} alt="Blue sky photo fading to a red sunset photo as the Sun gets lower" />
    <Slider label="Height of the Sun" value={alt} min={2} max={90} onChange={setAlt} format={(x) => `${x}°`} left="At the horizon" right="Overhead" />
    <div className="vl-stats"><span>Path through the air <b>{airMass.toFixed(1)}×</b> the overhead path</span></div>
    {redness > 0.5 ? <Caption term="Red sunset">Near the horizon, sunlight crosses much more air. Most blue light is scattered away on the way, so the light that reaches us is reddish.</Caption>
      : <Caption term="Blue sky">Fine particles in the air scatter blue light more strongly than red. The scattered blue light reaches our eyes from all over the sky.</Caption>}
  </>;
}

function WavelengthStep() {
  const [nm, setNm] = useState(450);
  const ratio = calculateRayleighScatteringRatio({ shorterWavelengthNm: Math.min(nm, 699), longerWavelengthNm: 700 });
  const vsBlue = (700 / 400) ** 4;
  const pick = SPECTRUM.find((c) => nm < 450 ? c.id === 'V' : nm < 495 ? c.id === 'B' : nm < 570 ? c.id === 'G' : nm < 590 ? c.id === 'Y' : nm < 620 ? c.id === 'O' : c.id === 'R');
  return <>
    <Prompt kicker="Try">Choose a wavelength. How strongly is it scattered compared with red light (700 nm)?</Prompt>
    <Pic img="sky" alt="Blue sky photograph with a scattering bar">
      <rect x="60" y={560} width="880" height="60" rx="10" fill="#fff" fillOpacity=".85" />
      <rect x="70" y={570} width={Math.max(6, 860 * Math.min(1, ratio / vsBlue))} height="40" rx="6" fill={pick.color} />
      <T x={500} y={545} anchor="middle" size={26}>scattered {ratio.toFixed(1)}× as much as red</T>
    </Pic>
    <Slider label="Wavelength" value={nm} min={400} max={700} step={10} onChange={setNm} format={(x) => `${x} nm (${pick.name})`} left="400 nm violet" right="700 nm red" />
    <Caption term="Shorter wavelength, more scattering">Red light has a wavelength about 1.8 times that of blue, so fine air particles scatter blue much more strongly (scattering ∝ 1/λ⁴).</Caption>
  </>;
}

function SpaceSkyStep() {
  const [h, setH] = useState(0);
  const dark = Math.min(1, h / 80);
  return <>
    <Prompt kicker="Try">Fly higher. What happens to the colour of the sky above you?</Prompt>
    <div className="vl-stack">
      <Pic img="sky" alt="Sky photograph that darkens with height" />
      <div className="vl-stack-top" style={{ opacity: dark }}><Pic img="limb" as="sky" alt="" /></div>
    </div>
    <Slider label="Height above the ground" value={h} min={0} max={100} onChange={setH} format={(x) => `${x} km`} left="Ground" right="100 km" />
    {dark > 0.6 ? <Caption term="Dark sky">Very high up there is hardly any air to scatter sunlight, so the sky looks dark. With no atmosphere at all, the sky would look dark even from the ground.</Caption>
      : <Caption term="Blue sky">Down here, the air scatters blue light into our eyes from every direction.</Caption>}
  </>;
}

/* =============================== Lessons per topic =============================== */
const LESSONS = {
  'human-eye': { section: '10.1 The human eye', title: 'The human eye', steps: [['parts', 'Parts of the eye', EyePartsStep], ['path', 'The path of light', LightPathStep], ['pupil', 'The iris controls the pupil', PupilStep], ['image', 'The image on the retina', RetinaImageStep]] },
  'power-of-accommodation': { section: '10.1.1 Power of accommodation', title: 'Power of accommodation', steps: [['muscles', 'The lens and ciliary muscles', CiliaryStep], ['focus', 'Focus near and far', FocusStep], ['near', 'Near point and far point', NearPointStep], ['cataract', 'Cataract', CataractStep]] },
  'defects-of-vision': { section: '10.2 Defects of vision and their correction', title: 'Defects of vision', steps: [['myopia', 'Myopia', () => <DefectStep defect="myopia" />], ['hyper', 'Hypermetropia', () => <DefectStep defect="hyper" />], ['power', 'Power of the lens', PowerStep], ['presbyopia', 'Presbyopia and bifocal lenses', PresbyopiaStep]] },
  'refraction-through-prism': { section: '10.3 Refraction of light through a prism', title: 'Refraction through a prism', steps: [['prism', 'A triangular glass prism', PrismPartsStep], ['trace', 'Trace the ray', PrismTraceStep], ['bend', 'Bending at each face', PrismBendStep]] },
  'dispersion-white-light': { section: '10.4 Dispersion of white light by a glass prism', title: 'Dispersion of white light', steps: [['photo', 'White light through a prism', DispersionPhotoStep], ['turn', 'Turn the prism', DispersionTurnStep], ['order', 'The order of colours', VibgyorStep], ['newton', "Newton's two prisms", NewtonStep], ['rainbow', 'The rainbow', RainbowStep]] },
  'atmospheric-refraction': { section: '10.5 Atmospheric refraction', title: 'Atmospheric refraction', steps: [['haze', 'Wavering above a fire', HazeStep], ['star', 'A star appears higher', StarPositionStep], ['twinkle', 'Twinkling of stars', TwinkleStep], ['sunrise', 'Advance sunrise and delayed sunset', SunriseStep]] },
  'scattering-of-light': { section: '10.6 Scattering of light', title: 'Scattering of light', steps: [['parts', 'Sky and clouds', ScatterPartsStep], ['size', 'Particle size and colour', ParticleSizeStep], ['fog', 'Why danger signals are red', FogSignalStep]] },
  'tyndall-effect': { section: '10.6.1 Tyndall effect', title: 'Tyndall effect', steps: [['room', 'Sunbeams in hazy air', SmokeBeamStep], ['forest', 'Sunlight in a forest', ForestStep], ['glass', 'Solution or colloid?', SolutionStep]] },
  'blue-sky-scattering': { section: '10.6.2 Why is the colour of the clear sky blue?', title: 'Why the sky is blue', steps: [['sky', 'Blue sky, red sunset', SkyColourStep], ['wave', 'Blue scatters more than red', WavelengthStep], ['space', 'The sky from high above', SpaceSkyStep]] },
};

const CHECKS = {
  'human-eye': { question: 'Where does the eye form the image of an object?', choices: [{ value: 'cornea', label: 'Cornea' }, { value: 'iris', label: 'Iris' }, { value: 'pupil', label: 'Pupil' }, { value: 'retina', label: 'Retina' }], answer: 'retina', explanation: 'The eye lens forms an inverted real image on the retina (NCERT Exercise 2).' },
  'power-of-accommodation': { question: 'The change in focal length of the eye lens is caused by the action of the…', choices: [{ value: 'pupil', label: 'Pupil' }, { value: 'retina', label: 'Retina' }, { value: 'ciliary', label: 'Ciliary muscles' }, { value: 'iris', label: 'Iris' }], answer: 'ciliary', explanation: 'Ciliary muscles change the curvature, and so the focal length, of the eye lens (NCERT Exercise 4).' },
  'defects-of-vision': { question: 'The far point of a myopic person is 80 cm. Which lens corrects it?', choices: [{ value: 'concave', label: 'Concave lens, −1.25 D' }, { value: 'convex', label: 'Convex lens, +1.25 D' }, { value: 'concave8', label: 'Concave lens, −0.8 D' }], answer: 'concave', explanation: 'P = 1/f = −1/0.8 m = −1.25 D. A concave lens corrects myopia (NCERT Exercise 6).' },
  'refraction-through-prism': { question: 'When light leaves the prism (glass to air), the ray…', choices: [{ value: 'away', label: 'bends away from the normal' }, { value: 'towards', label: 'bends towards the normal' }, { value: 'straight', label: 'goes straight on' }], answer: 'away', explanation: 'Going from glass into air, the ray bends away from the normal.' },
  'dispersion-white-light': { question: 'Which colour bends the most in a glass prism?', choices: [{ value: 'red', label: 'Red' }, { value: 'green', label: 'Green' }, { value: 'violet', label: 'Violet' }], answer: 'violet', explanation: 'Red light bends the least and violet the most, so the colours separate.' },
  'atmospheric-refraction': { question: 'Why do stars twinkle but planets do not?', choices: [{ value: 'point', label: 'Stars are point sources; a planet acts like many points whose changes average out' }, { value: 'own', label: 'Planets make their own light' }, { value: 'move', label: 'Stars move faster across the sky' }], answer: 'point', explanation: 'Atmospheric refraction keeps shifting starlight; for an extended planet the changes average out (NCERT Exercises 10–11).' },
  'scattering-of-light': { question: 'Why are danger signal lights red?', choices: [{ value: 'least', label: 'Red is scattered least by fog and smoke' }, { value: 'most', label: 'Red is scattered most' }, { value: 'bright', label: 'Red lamps are always brighter' }], answer: 'least', explanation: 'Red has the longest wavelength, so it is scattered least and is seen in the same colour from far away.' },
  'tyndall-effect': { question: 'Through which mixture is the path of a light beam visible?', choices: [{ value: 'colloid', label: 'A colloid, such as milk in water' }, { value: 'solution', label: 'A true solution, such as salt in water' }], answer: 'colloid', explanation: 'Colloidal particles are big enough to scatter light, so the beam shows. This is the Tyndall effect.' },
  'blue-sky-scattering': { question: 'Why does the sky look dark to an astronaut?', choices: [{ value: 'noair', label: 'There is almost no air to scatter sunlight' }, { value: 'night', label: 'It is always night in space' }, { value: 'absorb', label: 'Space absorbs blue light' }], answer: 'noair', explanation: 'With no atmosphere to scatter light, there is no blue sky (NCERT Exercise 12).' },
};

export default function VisionLab({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['human-eye'];
  const id = LESSONS[topicId] ? topicId : 'human-eye';
  const steps = lesson.steps.map(([sid, title]) => ({ id: sid, title }));
  const [step, setStep] = useState(steps[0].id);
  const current = lesson.steps.find(([sid]) => sid === step) || lesson.steps[0];
  const StepView = current[2];
  return <div className="vl-lab">
    <Lesson section={lesson.section} title={lesson.title} steps={steps} step={step} onStep={setStep} credits={credits}>
      <StepView key={`${id}-${step}`} />
    </Lesson>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[id]} />
  </div>;
}
