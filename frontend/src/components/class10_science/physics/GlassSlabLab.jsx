import React, { useState } from 'react';
import { Lesson, Prompt, Caption, Slider, Button, Row, Picture, Arrow, useDrag } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import { calculateGlassSlab } from './opticsCalculations.js';
import { PHOTOS, LIGHT_CREDITS, Readout, Choices } from './MirrorChallenges.jsx';
import './RefractionExplorer.css';
import './lt-light.css';

// Refraction through a rectangular glass slab (NCERT 9.3.1, Activity 9.10, Fig. 9.10).
// Rays are drawn over a real photo of a glass slab. Angles and the sideways shift come from
// calculateGlassSlab in opticsCalculations.js.

const DEG = Math.PI / 180;

// The slab in the photo is tilted, so the rays are worked out in a local frame: the entry face
// is the local x-axis, the inward normal is the local +y axis and O (the point of incidence on
// face AB) is the origin. g.t and g.n are those unit directions in image pixels; g.thick is the
// distance between the faces in pixels.
const toImg = (g, lx, ly) => ({ x: g.O.x + lx * g.t.x + ly * g.n.x, y: g.O.y + lx * g.t.y + ly * g.n.y });
const toLocal = (g, p) => { const dx = p.x - g.O.x; const dy = p.y - g.O.y; return { x: dx * g.t.x + dy * g.t.y, y: dx * g.n.x + dy * g.n.y }; };

function slabPath(g, i, n) {
  const res = calculateGlassSlab({ incidentAngle: i, slabIndex: n, thickness: g.thickMm });
  const t = g.thick; const L = g.len;
  const si = Math.sin(i * DEG); const ci = Math.cos(i * DEG); const tr = Math.tan(res.refractedAngle * DEG);
  const loc = {
    E: { x: -L * si, y: -L * ci }, O: { x: 0, y: 0 }, O2: { x: t * tr, y: t },
    H: { x: t * tr + L * si, y: t + L * ci }, P: { x: (t + L * ci) * Math.tan(i * DEG), y: t + L * ci },
  };
  const pts = Object.fromEntries(Object.entries(loc).map(([k, v]) => [k, toImg(g, v.x, v.y)]));
  const shiftPx = t * Math.sin((i - res.refractedAngle) * DEG) / Math.cos(res.refractedAngle * DEG);
  return { res, ...pts, loc, shiftPx, t };
}

function SlabRays({ g, i, n, size, onAngle, produced, arcs = true, labels = true }) {
  const { res, O, O2, E, H, P, loc, shiftPx } = slabPath(g, i, n);
  const w = Math.max(3, size / 6);
  const drag = useDrag({ onMove: (p) => { const q = toLocal(g, p); onAngle?.(Math.round(Math.max(0, Math.min(75, Math.atan2(-q.x, -q.y) / DEG)))); } });
  const at = (base, dx, dy) => toImg(g, base.x + dx, base.y + dy);
  const N1a = at(loc.O, 0, -size * 3.2); const N1b = at(loc.O, 0, size * 3.2);
  const N2a = at(loc.O2, 0, -size * 3.2); const N2b = at(loc.O2, 0, size * 3.2);
  const c = '#e03131';
  return <g>
    <line x1={N1a.x} y1={N1a.y} x2={N1b.x} y2={N1b.y} stroke="#fff" strokeWidth={w * 0.55} strokeDasharray={`${w * 3} ${w * 2}`} pointerEvents="none" />
    <line x1={N2a.x} y1={N2a.y} x2={N2b.x} y2={N2b.y} stroke="#fff" strokeWidth={w * 0.55} strokeDasharray={`${w * 3} ${w * 2}`} pointerEvents="none" />
    {produced && <line x1={O.x} y1={O.y} x2={P.x} y2={P.y} stroke={c} strokeWidth={w * 0.6} strokeDasharray={`${w * 1.2} ${w * 1.6}`} opacity="0.8" pointerEvents="none" />}
    <Arrow x1={E.x} y1={E.y} x2={O.x} y2={O.y} color={c} width={w} head={size * 0.8} />
    <Arrow x1={O.x} y1={O.y} x2={O2.x} y2={O2.y} color="#1971c2" width={w} head={size * 0.8} />
    <Arrow x1={O2.x} y1={O2.y} x2={H.x} y2={H.y} color={c} width={w} head={size * 0.8} />
    {labels && (() => { const a = at(loc.O, -size * 1.2, size * 1.6); const b = at(loc.O2, size * 1.4, -size * 0.6); return <g pointerEvents="none">
      <text x={a.x} y={a.y} textAnchor="middle" className="rx-text" style={{ fontSize: size }}>O</text>
      <text x={b.x} y={b.y} textAnchor="middle" className="rx-text" style={{ fontSize: size }}>O′</text></g>; })()}
    {arcs && i > 0 && (() => { const a = at(loc.O, -size * 2.6, -size * 2.2); const b = at(loc.O, size * 2.4, size * 2.6); const c2 = at(loc.O2, size * 2.6, size * 2.4); return <g pointerEvents="none">
      <text x={a.x} y={a.y} textAnchor="middle" className="rx-text" style={{ fontSize: size, fill: '#c92a2a' }}>i = {i}°</text>
      <text x={b.x} y={b.y} textAnchor="middle" className="rx-text" style={{ fontSize: size, fill: '#1971c2' }}>r = {res.refractedAngle.toFixed(0)}°</text>
      <text x={c2.x} y={c2.y} textAnchor="middle" className="rx-text" style={{ fontSize: size, fill: '#c92a2a' }}>e = {i}°</text></g>; })()}
    {produced && i > 0 && (() => {
      // The produced incident ray lies a perpendicular distance shiftPx from the emergent ray.
      const k = 0.6; const A = { x: loc.O2.x + (loc.H.x - loc.O2.x) * k, y: loc.O2.y + (loc.H.y - loc.O2.y) * k };
      const B = { x: A.x + shiftPx * Math.cos(i * DEG), y: A.y - shiftPx * Math.sin(i * DEG) };
      const a = toImg(g, A.x, A.y); const b = toImg(g, B.x, B.y); const m = toImg(g, (A.x + B.x) / 2 + size * 0.8, (A.y + B.y) / 2 + size * 1.2);
      return <g pointerEvents="none"><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#e599f7" strokeWidth={w * 0.9} />
        <text x={m.x} y={m.y} className="rx-text" style={{ fontSize: size * 0.9, fill: '#862e9c' }}>shift</text></g>;
    })()}
    {onAngle && <g {...drag.dragProps} role="slider" tabIndex={0} aria-label="Angle of incidence" aria-valuemin={0} aria-valuemax={75} aria-valuenow={i} className="rx-handle"
      onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onAngle(Math.min(75, i + 1)); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onAngle(Math.max(0, i - 1)); } }}>
      <circle cx={E.x} cy={E.y} r={size * 1.2} fill="transparent" />
      <circle cx={E.x} cy={E.y} r={size * 0.6} fill="#fff" stroke={c} strokeWidth={w} />
    </g>}
  </g>;
}

function SlabPicture({ children, alt }) {
  const p = PHOTOS.slab;
  return <Picture src={p.src} w={p.w} h={p.h} alt={alt || p.alt} maxHeight={430}>{children}</Picture>;
}

/* Step 1: Activity 9.10 – trace the ray, point by point */
const TRACE = [
  { id: 'E', label: 'Pin E', note: 'Light from the pins E and F travels along the incident ray EO.' },
  { id: 'O', label: 'Point O on face AB', note: 'At O the ray enters glass from air and bends towards the normal.' },
  { id: 'O2', label: 'Point O′ on face CD', note: 'At O′ the ray leaves glass for air and bends away from the normal.' },
  { id: 'H', label: 'Pin H', note: 'Pins G and H line up with the images of E and F: this is the emergent ray O′H.' },
];

function TraceStep() {
  const p = PHOTOS.slab; const g = p.geom; const size = p.w / 34;
  const { O, O2, E, H, loc } = slabPath(g, 45, 1.5);
  const pts = { E, O, O2, H };
  const [done, setDone] = useState(0);
  const [miss, setMiss] = useState(false);
  const tap = (id) => { if (done < TRACE.length && TRACE[done].id === id) { setDone(done + 1); setMiss(false); } else setMiss(true); };
  const parts = TRACE.map((t) => ({ id: t.id, label: t.label, x: pts[t.id].x - size * 1.4, y: pts[t.id].y - size * 1.4, w: size * 2.8, h: size * 2.8 }));
  const F2 = { x: E.x + (O.x - E.x) * 0.4, y: E.y + (O.y - E.y) * 0.4 };
  const G = { x: O2.x + (H.x - O2.x) * 0.6, y: O2.y + (H.y - O2.y) * 0.6 };
  const seq = [E, O, O2, H];
  return <>
    <Prompt kicker="Try">Activity 9.10: tap the points in the order the light passes them: pin E, then where it enters, where it leaves, and pin H.</Prompt>
    <Picture src={p.src} w={p.w} h={p.h} alt="Glass slab with four pins; tap the points along the light path" parts={parts} onPart={tap} maxHeight={430}>
      {[['E', E], ['F', F2], ['G', G], ['H', H]].map(([n, q]) => <g key={n} pointerEvents="none"><circle cx={q.x} cy={q.y} r={size * 0.32} fill="#1f2933" stroke="#fff" strokeWidth={size / 10} /><text x={q.x} y={q.y - size * 1.0} textAnchor="middle" className="rx-text" style={{ fontSize: size }}>{n}</text></g>)}
      {seq.slice(1, done).map((q, k) => <Arrow key={k} x1={seq[k].x} y1={seq[k].y} x2={q.x} y2={q.y} color={k === 1 ? '#1971c2' : '#e03131'} width={size / 6} head={size * 0.8} />)}
      {[[2, loc.O], [3, loc.O2]].filter(([k]) => done >= k).map(([k, q]) => { const a = toImg(g, q.x, q.y - size * 3); const b = toImg(g, q.x, q.y + size * 3);
        return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#fff" strokeWidth={size / 12} strokeDasharray={`${size / 3} ${size / 4}`} pointerEvents="none" />; })}
      {seq.slice(0, done).map((q, k) => <g key={k} pointerEvents="none"><circle cx={q.x} cy={q.y} r={size * 0.7} fill={k === 2 || k === 1 ? '#1971c2' : '#e03131'} stroke="#fff" strokeWidth={size / 8} /><text x={q.x} y={q.y + size * 0.36} textAnchor="middle" fill="#fff" style={{ font: `700 ${size}px Inter, system-ui, sans-serif` }}>{k + 1}</text></g>)}
    </Picture>
    <Row><span className="lk-count">{done} of {TRACE.length} points</span><Button ghost onClick={() => { setDone(0); setMiss(false); }}>Reset</Button></Row>
    {miss ? <Caption tone="warn" term="Not yet">Follow the light: it starts at the pins on the incident side.</Caption>
      : done === TRACE.length ? <Caption term="Incident, refracted and emergent rays">EO is the incident ray, OO′ the refracted ray and O′H the emergent ray. The ray bends at both faces.</Caption>
        : done ? <Caption term={TRACE[done - 1].label}>{TRACE[done - 1].note}</Caption>
          : <Caption term="Pins E, F, G, H">The slab outline is ABCD: AB is the top face, CD the bottom face.</Caption>}
  </>;
}

/* Step 2: drag the incidence angle */
function AngleStep() {
  const p = PHOTOS.slab; const g = p.geom; const size = p.w / 34;
  const [i, setI] = useState(45);
  const { res } = slabPath(g, i, 1.5);
  return <>
    <Prompt kicker="Try">Drag the white handle on the incoming ray, or use the slider. Compare the angles at the two faces.</Prompt>
    <SlabPicture alt={`Glass slab; ray at ${i} degrees`}><SlabRays g={g} i={i} n={1.5} size={size} onAngle={setI} /></SlabPicture>
    <Slider label="Angle of incidence i" value={i} min={0} max={75} onChange={setI} format={(v) => `${v}°`} />
    <Readout items={[['Angle of incidence i', `${i}°`], ['Angle of refraction r', `${res.refractedAngle.toFixed(1)}°`], ['Angle of emergence e', `${res.emergentAngle.toFixed(1)}°`], ['sin i / sin r', i > 0 ? (Math.sin(i * DEG) / Math.sin(res.refractedAngle * DEG)).toFixed(2) : '—']]} />
    <Caption term={i === 0 ? 'Along the normal' : 'Equal and opposite bending'}>{i === 0 ? 'The ray meets the face along the normal, so it passes straight through.' : `At O the ray bends towards the normal (r = ${res.refractedAngle.toFixed(1)}°). At O′ it bends away by the same amount, so e = i.`}</Caption>
  </>;
}

/* Step 3: emergent ray parallel, shifted sideways */
function ShiftStep() {
  const p = PHOTOS.slab; const g = p.geom; const size = p.w / 34;
  const [n, setN] = useState(1.5);
  const i = 45;
  const { res } = slabPath(g, i, n);
  return <>
    <Prompt kicker="Observe">The dotted line continues the incident ray. Change the glass and watch the sideways shift.</Prompt>
    <SlabPicture alt="Glass slab with the incident ray produced, showing the sideways shift"><SlabRays g={g} i={i} n={n} size={size} produced arcs={false} /></SlabPicture>
    <Slider label="Refractive index of the slab" value={n} min={1.3} max={1.9} step={0.01} onChange={setN} format={(v) => v.toFixed(2)} left="less dense" right="optically denser" />
    <Readout items={[['Angle inside glass r', `${res.refractedAngle.toFixed(1)}°`], ['Emergent ray', 'parallel to incident ray'], [`Sideways shift (${g.thickMm} mm slab)`, `${res.lateralDisplacement.toFixed(1)} mm`]]} />
    <Caption term="Lateral displacement">The emergent ray is parallel to the incident ray but shifted sideways. Denser glass bends the ray more, so the shift is larger.</Caption>
  </>;
}

/* Step 4: predict normal incidence */
function NormalStep() {
  const p = PHOTOS.slab; const g = p.geom; const size = p.w / 34;
  const [picked, setPicked] = useState(null);
  const [shown, setShown] = useState(false);
  return <>
    <Prompt kicker="Predict">A ray falls on the slab along the normal (i = 0°). What happens to it?</Prompt>
    <Choices options={[{ value: 'straight', label: 'It goes straight through without bending' }, { value: 'towards', label: 'It bends towards the normal' }, { value: 'back', label: 'It reflects straight back' }]} picked={picked} answer="straight" revealed={shown} onPick={setPicked} />
    <Row><Button disabled={!picked || shown} onClick={() => setShown(true)}>Reveal</Button>{shown && <Button ghost onClick={() => { setPicked(null); setShown(false); }}>Try again</Button>}</Row>
    <SlabPicture alt="Glass slab with a ray along the normal">{shown && <SlabRays g={g} i={0} n={1.5} size={size} arcs={false} />}</SlabPicture>
    {shown ? <Caption tone={picked === 'straight' ? 'good' : 'warn'} term="No bending along the normal">With i = 0, sin i = 0, so r = 0 too. The ray slows down inside the glass but keeps its direction.</Caption>
      : <Caption term="Think">Snell's law: sin i / sin r is constant. What is sin 0°?</Caption>}
  </>;
}

const STEPS = [
  { id: 'trace', title: 'Trace the ray through the slab', render: () => <TraceStep /> },
  { id: 'angle', title: 'Change the angle of incidence', render: () => <AngleStep /> },
  { id: 'shift', title: 'The emergent ray is parallel', render: () => <ShiftStep /> },
  { id: 'normal', title: 'A ray along the normal', render: () => <NormalStep /> },
];

export default function GlassSlabLab({ topicId, onSimulationActivity }) {
  const [step, setStep] = useState('trace');
  const current = STEPS.find((s) => s.id === step) || STEPS[0];
  return <div className="lt-lab">
    <Lesson section="9.3.1 Refraction through a rectangular glass slab" title="Refraction through a glass slab" steps={STEPS} step={current.id} onStep={setStep} credits={LIGHT_CREDITS}>
      <React.Fragment key={current.id}>{current.render()}</React.Fragment>
    </Lesson>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} question="After a ray leaves a parallel-sided glass slab, how is it directed?" choices={[{ value: 'parallel', label: 'Parallel to the incident ray, shifted sideways' }, { value: 'perpendicular', label: 'At right angles to the incident ray' }, { value: 'same-path', label: 'Back along the incident path' }]} answer="parallel" explanation="The bending at the two parallel faces is equal and opposite, so the emergent ray is parallel to the incident ray but shifted sideways." />
  </div>;
}
