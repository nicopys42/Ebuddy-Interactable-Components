import React, { useState } from 'react';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Split, Picture, useDrag } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import { calculateRefraction } from './opticsCalculations.js';
import { PHOTOS, LIGHT_CREDITS, Photo, Readout, Choices } from './MirrorChallenges.jsx';
import './RefractionExplorer.css';
import './lt-light.css';

// Refraction of light (9.3) and the refractive index (9.3.2). Snell's-law rays are drawn over
// real photos; every angle comes from calculateRefraction in opticsCalculations.js.

const DEG = Math.PI / 180;
const MEDIA = { air: 1.0003, water: 1.33, kerosene: 1.44, glass: 1.52, diamond: 2.42, glassSlab: 1.5 };

// A ray crossing one flat boundary, drawn in a local frame: the boundary is the local x-axis and
// light travels towards local +y (from medium 1 into medium 2). frame = { O, t, n } gives the
// origin and the unit directions of local x and y in image pixels, so the boundary can lie at any
// angle in a photo. For a plain horizontal boundary use t = (1, 0), n = (0, 1).
// i: angle of incidence (degrees); len: ray length in image pixels; size: label size.
export function Boundary({ frame, i, n1, n2, len, size = 28, onAngle, showArcs = true, maxAngle = 80, color = '#e03131', normalLen, labelColor }) {
  const { O, t, n } = frame;
  const P = (lx, ly) => ({ x: O.x + lx * t.x + ly * n.x, y: O.y + lx * t.y + ly * n.y });
  const res = calculateRefraction({ incidentIndex: n1, refractedIndex: n2, incidentAngle: i });
  const tir = res.totalInternalReflection;
  const r = res.refractedAngle;
  const si = Math.sin(i * DEG); const ci = Math.cos(i * DEG);
  const start = P(-len * si, -len * ci);
  const end = tir ? P(len * si, -len * ci) : P(len * Math.sin(r * DEG), len * Math.cos(r * DEG));
  const w = Math.max(3, size / 7);
  const drag = useDrag({ onMove: (q) => {
    const dx = q.x - O.x; const dy = q.y - O.y; const lx = dx * t.x + dy * t.y; const ly = dx * n.x + dy * n.y;
    onAngle?.(Math.round(Math.max(0, Math.min(maxAngle, Math.atan2(-lx, -ly) / DEG))));
  } });
  const nl = normalLen || len * 0.85;
  const N1 = P(0, -nl); const N2 = P(0, nl);
  const poly = (pts) => pts.map((q) => `${q.x},${q.y}`).join(' ');
  const inArc = Array.from({ length: 13 }, (_, k) => { const a = i * DEG * k / 12; return P(-len * 0.28 * Math.sin(a), -len * 0.28 * Math.cos(a)); });
  const outAng = tir ? null : r;
  const outArc = outAng === null ? [] : Array.from({ length: 13 }, (_, k) => { const a = outAng * DEG * k / 12; return P(len * 0.36 * Math.sin(a), len * 0.36 * Math.cos(a)); });
  const iLab = P(-(len * 0.28 + size * 1.5) * Math.sin(i * DEG / 2), -(len * 0.28 + size * 1.5) * Math.cos(i * DEG / 2));
  const rLab = outAng === null ? null : P((len * 0.36 + size * 1.5) * Math.sin(outAng * DEG / 2), (len * 0.36 + size * 1.5) * Math.cos(outAng * DEG / 2));
  const head = (a, b) => <path d={`M -${size * 0.5} -${size * 0.36} L ${size * 0.25} 0 L -${size * 0.5} ${size * 0.36} z`} fill={color} transform={`translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) / DEG})`} pointerEvents="none" />;
  return <g>
    <line x1={N1.x} y1={N1.y} x2={N2.x} y2={N2.y} stroke={labelColor || '#1f2933'} strokeWidth={w * 0.6} strokeDasharray={`${w * 3} ${w * 2.4}`} pointerEvents="none" />
    <line x1={start.x} y1={start.y} x2={O.x} y2={O.y} stroke={color} strokeWidth={w} strokeLinecap="round" pointerEvents="none" />
    {head(start, O)}
    <line x1={O.x} y1={O.y} x2={end.x} y2={end.y} stroke={color} strokeWidth={w} strokeLinecap="round" pointerEvents="none" />
    {head(O, end)}
    {showArcs && i > 2 && <g pointerEvents="none"><polyline points={poly(inArc)} fill="none" stroke="#e03131" strokeWidth={w * 0.7} />
      <text x={iLab.x} y={iLab.y + size / 3} textAnchor="middle" className="rx-text" style={{ fontSize: size, fill: '#c92a2a' }}>i = {i}°</text></g>}
    {showArcs && rLab && r > 2 && <g pointerEvents="none"><polyline points={poly(outArc)} fill="none" stroke="#1971c2" strokeWidth={w * 0.7} />
      <text x={rLab.x} y={rLab.y + size / 3} textAnchor="middle" className="rx-text" style={{ fontSize: size, fill: '#1864ab' }}>r = {r.toFixed(0)}°</text></g>}
    {onAngle && <g {...drag.dragProps} role="slider" tabIndex={0} aria-label="Angle of incidence" aria-valuemin={0} aria-valuemax={maxAngle} aria-valuenow={i} className="rx-handle"
      onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onAngle(Math.min(maxAngle, i + 1)); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onAngle(Math.max(0, i - 1)); } }}>
      <circle cx={start.x} cy={start.y} r={size * 1.1} fill="transparent" />
      <circle cx={start.x} cy={start.y} r={size * 0.55} fill="#fff" stroke={color} strokeWidth={w} />
    </g>}
  </g>;
}

const FLAT = (x, y) => ({ O: { x, y }, t: { x: 1, y: 0 }, n: { x: 0, y: 1 } });

/* ---------- 9.3 refraction of light ---------- */
function PencilStep() {
  const p = PHOTOS.pencil;
  const [zone, setZone] = useState('all');
  const z = p.zones[zone];
  return <>
    <Prompt kicker="Observe">A pencil stands partly in water. Tap a part to zoom in.</Prompt>
    <Segments label="Part" value={zone} onChange={setZone} options={Object.entries(p.zones).map(([value, x]) => ({ value, label: x.label }))} />
    <Picture src={p.src} w={p.w} h={p.h} alt={p.alt} zoom={z.zoom} ring={z.ring} maxHeight={400}>
      {zone !== 'above' && zone !== 'all' && <g pointerEvents="none">
        <line x1="615" y1="45" x2="340" y2="460" stroke="#fff" strokeWidth="3" strokeDasharray="10 8" />
        <text x="352" y="478" className="rx-text" style={{ fontSize: zone === 'surface' ? 13 : 16 }}>straight line</text>
      </g>}
    </Picture>
    <Caption term={z.term}>{z.text}{zone === 'below' || zone === 'surface' ? ' The dashed line shows where a straight pencil would continue.' : ''}</Caption>
  </>;
}

// Activity 9.8 as a thin cross-section diagram (like NCERT's figures), beside a real photo of
// coins under water. The light path is found with calculateRefraction (water → air).
const BOWL = { left: 220, right: 780, rimY: 200, bottom: 520, full: 262, eye: { x: 60, y: 90 }, coin: { x: 470, y: 512 }, coinR: 34 };

function coinPath(level) {
  const g = BOWL;
  let best = null;
  for (let x = g.coin.x - 2; x > g.left; x -= 0.5) {
    const iW = Math.atan2(g.coin.x - x, g.coin.y - level) / DEG;
    const res = calculateRefraction({ incidentIndex: MEDIA.water, refractedIndex: 1, incidentAngle: iW });
    if (res.totalInternalReflection) break;
    const rA = res.refractedAngle * DEG;
    const xe = x - (level - g.eye.y) * Math.tan(rA);
    const err = Math.abs(xe - g.eye.x);
    if (!best || err < best.err) best = { x, err, rA };
  }
  if (!best || best.err > 4) return null;
  const s = { x: best.x, y: level };
  const xAtRim = s.x - (level - g.rimY) * Math.tan(best.rA);
  return { s, seen: xAtRim <= g.left, apparent: { x: g.coin.x, y: level + (g.coin.x - s.x) / Math.tan(best.rA) } };
}

function CoinStep() {
  const [water, setWater] = useState(0);
  const g = BOWL;
  const level = g.bottom - (g.bottom - g.full) * water / 100;
  const path = water > 4 ? coinPath(level) : null;
  const seen = !!path?.seen;
  const W = 1000; const H = 600; const sz = 30;
  return <>
    <Prompt kicker="Try">Activity 9.8: the coin is just hidden by the rim of the bowl. Pour water in and watch the light from the coin.</Prompt>
    <Split side={<Photo photo={PHOTOS.coinsWater} maxHeight={230} />}>
      <figure className="lt-bench"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Bowl ${water}% full of water; the coin is ${seen ? 'visible' : 'hidden'} from the eye`}>
        {water > 0 && <rect x={g.left} y={level} width={g.right - g.left} height={g.bottom - level} fill="#a5d8ff" opacity="0.45" />}
        {water > 0 && <line x1={g.left} y1={level} x2={g.right} y2={level} stroke="#1c7ed6" strokeWidth="3" />}
        <path d={`M ${g.left} ${g.rimY} L ${g.left} ${g.bottom} L ${g.right} ${g.bottom} L ${g.right} ${g.rimY}`} fill="none" stroke="#1f2933" strokeWidth="6" strokeLinejoin="round" />
        <ellipse cx={g.coin.x} cy={g.coin.y - 2} rx={g.coinR} ry="8" fill="#c9a227" stroke="#8d6e10" strokeWidth="2" />
        <circle cx={g.eye.x} cy={g.eye.y} r="12" fill="#1f2933" />
        <text x={g.eye.x - 8} y={g.eye.y - 24} className="rx-text" style={{ fontSize: sz }}>eye</text>
        {!path && <><line x1={g.coin.x} y1={g.coin.y - 6} x2={g.eye.x} y2={g.eye.y} stroke="#e03131" strokeWidth="4" strokeDasharray="14 10" />
          <circle cx={g.left} cy={g.eye.y + (g.left - g.eye.x) * (g.coin.y - g.eye.y) / (g.coin.x - g.eye.x)} r="12" fill="none" stroke="#c92a2a" strokeWidth="4" />
          <text x={g.left + 24} y={150} className="rx-text" style={{ fontSize: sz, fill: '#c92a2a' }}>blocked by the side of the bowl</text></>}
        {path && <>
          <line x1={g.coin.x} y1={g.coin.y - 6} x2={path.s.x} y2={path.s.y} stroke="#e03131" strokeWidth="4" />
          {seen ? <line x1={path.s.x} y1={path.s.y} x2={g.eye.x} y2={g.eye.y} stroke="#e03131" strokeWidth="4" />
            : <line x1={path.s.x} y1={path.s.y} x2={g.left} y2={path.s.y + (g.left - path.s.x) * (g.eye.y - path.s.y) / (g.eye.x - path.s.x)} stroke="#e03131" strokeWidth="4" />}
          <line x1={path.s.x} y1={path.s.y} x2={path.s.x} y2={path.s.y + 90} stroke="#1f2933" strokeWidth="2" strokeDasharray="8 6" />
          <line x1={path.s.x} y1={path.s.y} x2={path.apparent.x} y2={path.apparent.y} stroke="#e03131" strokeWidth="2.5" strokeDasharray="10 8" />
          <ellipse cx={path.apparent.x} cy={path.apparent.y} rx={g.coinR} ry="8" fill="none" stroke="#e8590c" strokeWidth="3" strokeDasharray="8 5" />
          <text x={path.apparent.x + g.coinR + 12} y={path.apparent.y + 8} className="rx-text" style={{ fontSize: sz, fill: '#d9480f' }}>coin seems here</text>
        </>}
        <text x={g.coin.x + g.coinR + 12} y={g.coin.y + 4} className="rx-text" style={{ fontSize: sz }}>coin</text>
      </svg></figure>
      <Slider label="Water poured" value={water} min={0} max={100} onChange={setWater} format={(v) => `${v}%`} left="empty" right="full" />
    </Split>
    <Caption term={seen ? 'The coin is visible again' : water > 4 ? 'Keep pouring' : 'The coin is hidden'}>{seen
      ? 'Light from the coin bends away from the normal as it leaves the water. Now it clears the side of the bowl, and the coin appears raised.'
      : water > 4 ? 'The ray already bends at the water surface, but not yet enough to clear the side of the bowl.' : 'Light travels in straight lines. The side of the bowl blocks the straight path from the coin to your eye.'}</Caption>
  </>;
}

// The tilted glass block in the photo: entry face through O, exit face through O2 (where the
// real beam enters and leaves). Both faces share the same local axes t and n.
function slabFrames() {
  const g = PHOTOS.slab.geom;
  const r = calculateRefraction({ incidentIndex: 1, refractedIndex: MEDIA.glassSlab, incidentAngle: 45 }).refractedAngle * DEG;
  const O2 = { x: g.O.x + g.thick * Math.tan(r) * g.t.x + g.thick * g.n.x, y: g.O.y + g.thick * Math.tan(r) * g.t.y + g.thick * g.n.y };
  return { entry: { O: g.O, t: g.t, n: g.n }, exit: { O: O2, t: g.t, n: g.n } };
}

function BendStep({ allowReverse }) {
  const p = PHOTOS.slab;
  const [i, setI] = useState(45);
  const [dir, setDir] = useState('in');
  const n1 = dir === 'in' ? MEDIA.air : MEDIA.glassSlab; const n2 = dir === 'in' ? MEDIA.glassSlab : MEDIA.air;
  const res = calculateRefraction({ incidentIndex: n1, refractedIndex: n2, incidentAngle: i });
  const frames = slabFrames();
  const size = p.w / 32;
  const maxA = dir === 'in' ? 80 : 60;
  return <>
    <Prompt kicker="Try">{allowReverse ? 'Choose where the light crosses the surface. Drag the white handle to change the angle of incidence.' : 'A real light beam enters a glass block. Drag the white handle on the drawn ray (or use the slider) and watch it bend at the surface.'}</Prompt>
    {allowReverse && <Segments label="Direction" value={dir} onChange={(v) => { setDir(v); setI(v === 'in' ? 45 : 28); }} options={[{ value: 'in', label: 'Air → glass (entering)' }, { value: 'out', label: 'Glass → air (leaving)' }]} />}
    <Picture src={p.src} w={p.w} h={p.h} alt={p.alt} maxHeight={430}>
      <text x="90" y="300" className="rx-text" style={{ fontSize: size }}>Air</text>
      <text x="600" y="480" className="rx-text" style={{ fontSize: size }}>Glass</text>
      <Boundary frame={dir === 'in' ? frames.entry : frames.exit} i={i} n1={n1} n2={n2} len={210} size={size} onAngle={setI} maxAngle={maxA} labelColor="#fff" />
    </Picture>
    <Slider label="Angle of incidence i" value={i} min={0} max={maxA} onChange={setI} format={(v) => `${v}°`} />
    <Readout items={[['Angle of incidence i', `${i}°`], ['Angle of refraction r', res.totalInternalReflection ? 'no ray leaves' : `${res.refractedAngle.toFixed(1)}°`], ['The ray bends', i === 0 ? 'not at all' : res.bending === 'towards' ? 'towards the normal' : res.bending === 'away' ? 'away from the normal' : 'back into the glass']]} />
    <Caption term={i === 0 ? 'Along the normal' : res.totalInternalReflection ? 'All the light reflects back' : dir === 'in' ? 'Rarer to denser: towards the normal' : 'Denser to rarer: away from the normal'}>
      {i === 0 ? 'A ray that meets the surface along the normal goes straight on without bending.'
        : res.totalInternalReflection ? 'At this steep angle no light leaves the glass; it all reflects back inside.'
          : dir === 'in' ? 'Light slows down in glass, so the ray bends towards the normal: r is smaller than i.' : 'Light speeds up in air, so the ray bends away from the normal: r is larger than i.'}
    </Caption>
  </>;
}

/* ---------- 9.3.2 refractive index ---------- */
const SPEED_MEDIA = {
  air: { label: 'Air', n: MEDIA.air, photo: 'pencil' },
  water: { label: 'Water', n: MEDIA.water, photo: 'coinsWater' },
  glass: { label: 'Crown glass', n: MEDIA.glass, photo: 'slab' },
  diamond: { label: 'Diamond', n: MEDIA.diamond, photo: 'diamond' },
};

function SpeedStep() {
  const [m, setM] = useState('water');
  const med = SPEED_MEDIA[m];
  const v = 3e8 / med.n;
  const W = 1000; const H = 620; const y0 = 300; const x0 = 500;
  return <>
    <Prompt kicker="Explore">Tap a medium from Table 9.3. Compare the speed of light and the bending.</Prompt>
    <Segments label="Medium" value={m} onChange={setM} options={Object.entries(SPEED_MEDIA).map(([value, x]) => ({ value, label: x.label }))} />
    <Split side={<Photo photo={PHOTOS[med.photo]} maxHeight={230} />}>
      <figure className="lt-bench"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Ray from air into ${med.label} at 45 degrees`}>
        <rect x="0" y={y0} width={W} height={H - y0} fill="#d0ebff" opacity={Math.min(0.9, (med.n - 1) * 0.9)} />
        <line x1="0" y1={y0} x2={W} y2={y0} stroke="#1c7ed6" strokeWidth="3" />
        <text x="24" y="50" className="rx-text" style={{ fontSize: 30 }}>Air · n = 1.0003</text>
        <text x="24" y={H - 28} className="rx-text" style={{ fontSize: 30 }}>{med.label} · n = {med.n}</text>
        <Boundary frame={FLAT(x0, y0)} i={45} n1={MEDIA.air} n2={med.n} len={260} size={30} />
      </svg></figure>
    </Split>
    <Readout items={[['Refractive index n', med.n.toString()], ['Speed of light v = c/n', `${(v / 1e8).toFixed(2)} × 10⁸ m/s`], ['Angle of refraction (i = 45°)', `${calculateRefraction({ incidentIndex: MEDIA.air, refractedIndex: med.n, incidentAngle: 45 }).refractedAngle.toFixed(1)}°`]]} />
    <Caption term={`n = c / v = ${med.n}`}>{m === 'air' ? 'Light in air is almost as fast as in vacuum (3 × 10⁸ m/s), so it hardly bends.' : `Light is ${med.n.toFixed(2)} times slower in ${med.label.toLowerCase()} than in air. The slower the light, the more the ray bends towards the normal.`}</Caption>
  </>;
}

function SnellStep() {
  const p = PHOTOS.slab;
  const [i, setI] = useState(30);
  const [rows, setRows] = useState([]);
  const res = calculateRefraction({ incidentIndex: 1, refractedIndex: MEDIA.glassSlab, incidentAngle: i });
  const ratio = i > 0 ? Math.sin(i * DEG) / Math.sin(res.refractedAngle * DEG) : null;
  const record = () => { if (i > 0 && !rows.some((x) => x.i === i)) setRows([...rows, { i, r: res.refractedAngle, k: ratio }].slice(-4)); };
  return <>
    <Prompt kicker="Count">Set an angle, then tap <b>Record reading</b>. Record three different angles and compare sin i / sin r.</Prompt>
    <Split side={<><table className="lt-table"><thead><tr><th>i</th><th>r</th><th>sin i / sin r</th></tr></thead>
      <tbody>{rows.length ? rows.map((x) => <tr key={x.i}><td>{x.i}°</td><td>{x.r.toFixed(1)}°</td><td>{x.k.toFixed(2)}</td></tr>) : <tr><td colSpan="3">No readings yet</td></tr>}</tbody></table>
      <Row><Button onClick={record} disabled={i === 0}>Record reading</Button><Button ghost onClick={() => setRows([])}>Clear</Button></Row></>}>
      <Picture src={p.src} w={p.w} h={p.h} alt="Glass block with a ray drawn at the chosen angle of incidence" maxHeight={380}>
        <Boundary frame={slabFrames().entry} i={i} n1={1} n2={MEDIA.glassSlab} len={210} size={p.w / 32} onAngle={setI} labelColor="#fff" />
      </Picture>
      <Slider label="Angle of incidence i" value={i} min={0} max={80} onChange={setI} format={(v) => `${v}°`} />
    </Split>
    <Caption term={rows.length >= 3 ? `Snell's law: sin i / sin r = ${MEDIA.glassSlab.toFixed(2)}` : `${rows.length} of 3 readings`}>{rows.length >= 3
      ? 'Different angles, same ratio. This constant is the refractive index of the glass with respect to air.'
      : `Now: sin ${i}° / sin ${res.refractedAngle.toFixed(1)}° = ${ratio ? ratio.toFixed(2) : '—'}.`}</Caption>
  </>;
}

function DenserStep() {
  const [picked, setPicked] = useState(null);
  const [shown, setShown] = useState(false);
  const W = 1000; const H = 560;
  return <>
    <Prompt kicker="Predict">Kerosene is lighter than water: it floats on water. Which liquid bends light more?</Prompt>
    <Choices options={[{ value: 'water', label: 'Water bends light more' }, { value: 'kerosene', label: 'Kerosene bends light more' }, { value: 'same', label: 'They bend it equally' }]} picked={picked} answer="kerosene" revealed={shown} onPick={setPicked} />
    <Row><Button disabled={!picked || shown} onClick={() => setShown(true)}>Reveal</Button>{shown && <Button ghost onClick={() => { setPicked(null); setShown(false); }}>Try again</Button>}</Row>
    <Split side={shown ? <figure className="lt-bench"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Rays at 50 degrees into water and into kerosene">
      <rect x="0" y="260" width={W / 2 - 6} height={H - 260} fill="#d0ebff" opacity="0.5" />
      <rect x={W / 2 + 6} y="260" width={W / 2 - 6} height={H - 260} fill="#fff3bf" opacity="0.8" />
      <line x1="0" y1="260" x2={W} y2="260" stroke="#495057" strokeWidth="3" />
      <Boundary frame={FLAT(250, 260)} i={50} n1={1} n2={MEDIA.water} len={220} size={30} />
      <Boundary frame={FLAT(750, 260)} i={50} n1={1} n2={MEDIA.kerosene} len={220} size={30} />
      <text x="250" y={H - 24} textAnchor="middle" className="rx-text" style={{ fontSize: 30 }}>Water n = 1.33</text>
      <text x="750" y={H - 24} textAnchor="middle" className="rx-text" style={{ fontSize: 30 }}>Kerosene n = 1.44</text>
    </svg></figure> : null}>
      <Photo photo={PHOTOS.kerosene} maxHeight={300} />
    </Split>
    {shown ? <Caption tone={picked === 'kerosene' ? 'good' : 'warn'} term="Optically denser ≠ denser by mass">Kerosene has the higher refractive index (1.44 against 1.33), so it is optically denser, even though it is lighter than water.</Caption>
      : <Caption term="Optical density">A medium with a larger refractive index is optically denser: light travels more slowly in it.</Caption>}
  </>;
}

const LESSONS = {
  'refraction-of-light': {
    section: '9.3 Refraction of light',
    steps: [
      { id: 'pencil', title: 'A pencil in water looks broken', render: () => <PencilStep /> },
      { id: 'coin', title: 'The coin that reappears', render: () => <CoinStep /> },
      { id: 'bend', title: 'Light bends at the surface', render: () => <BendStep /> },
      { id: 'reverse', title: 'Towards or away from the normal', render: () => <BendStep allowReverse /> },
    ],
    check: { question: 'A ray of light goes from air into water at an angle. It bends…', choices: [{ value: 'towards', label: 'towards the normal' }, { value: 'away', label: 'away from the normal' }, { value: 'none', label: 'it does not bend' }], answer: 'towards', explanation: 'Light slows down in water (an optically denser medium), so it bends towards the normal.' },
  },
  'refractive-index': {
    section: '9.3.2 The refractive index',
    steps: [
      { id: 'speed', title: 'Light slows down in a medium', render: () => <SpeedStep /> },
      { id: 'snell', title: "Snell's law", render: () => <SnellStep /> },
      { id: 'denser', title: 'Optically denser medium', render: () => <DenserStep /> },
    ],
    check: { question: 'The refractive index of diamond is 2.42. What does this mean?', choices: [{ value: 'speed', label: 'Light travels 2.42 times slower in diamond than in air' }, { value: 'mass', label: 'Diamond is 2.42 times heavier than water' }, { value: 'faster', label: 'Light travels 2.42 times faster in diamond' }], answer: 'speed', explanation: 'n = c/v, so the speed of light in diamond is c/2.42.' },
  },
};

export default function RefractionExplorer({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['refraction-of-light'];
  const [step, setStep] = useState(lesson.steps[0].id);
  const current = lesson.steps.find((s) => s.id === step) || lesson.steps[0];
  return <div className="lt-lab">
    <Lesson section={lesson.section} title={lesson.section} steps={lesson.steps} step={current.id} onStep={setStep} credits={LIGHT_CREDITS}>
      <React.Fragment key={current.id}>{current.render()}</React.Fragment>
    </Lesson>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...lesson.check} />
  </div>;
}
