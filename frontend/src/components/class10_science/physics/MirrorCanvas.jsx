import React from 'react';
import { calculateMirrorImage } from './mirrorCalculations.js';
import { calculateLensImage } from './opticsCalculations.js';
import { useDrag } from '../lesson/LessonKit.jsx';
import './lt-light.css';

// OpticalBench: a clean white ray diagram for a spherical mirror or a thin lens.
// Distances are in cm and follow the New Cartesian Sign Convention (pole / optical centre at the
// origin, light from the left). The image position always comes from the tested calculation
// modules (mirrorCalculations.js, opticsCalculations.js); the rays are straight lines drawn
// through the object, the mirror or lens, the foci and that image point.

export const BENCH_W = 1000;
export const BENCH_H = 520;
const AXIS_Y = 260;
const APERTURE = 215; // half-height of the drawn mirror / lens in screen units

export const RAY_COLORS = { parallel: '#d9480f', focus: '#1971c2', centre: '#2b8a3e', pole: '#7048e8' };

export function isMirror(device) { return device.endsWith('mirror'); }

// Image of the object for any device, using the calculation modules.
export function solveBench(device, u, f, h = 1) {
  if (isMirror(device)) {
    const r = calculateMirrorImage({ mirrorType: device.split('-')[0], objectDistance: u, focalLength: f, objectHeight: h });
    return {
      u: r.objectDistanceSigned, v: r.isAtInfinity ? Infinity : r.imageDistanceSigned, f: r.focalLength,
      m: r.isAtInfinity ? Infinity : r.magnification, nature: r.nature.startsWith('real') ? 'real' : 'virtual',
      orientation: r.orientation, size: r.size, atInfinity: r.isAtInfinity, region: r.objectRegion, raw: r,
    };
  }
  const r = calculateLensImage({ lensType: device.split('-')[0], objectDistance: u, focalLength: f });
  return {
    u: r.objectDistanceSigned, v: r.imageDistance, f: r.focalLength, m: r.magnification,
    nature: r.nature.startsWith('real') ? 'real' : 'virtual', orientation: r.orientation,
    size: r.size === 'same size' ? 'same-sized' : r.size === 'highly enlarged' ? 'magnified' : r.size,
    atInfinity: r.atInfinity, region: lensRegion(device, u, f), raw: r,
  };
}

const near = (a, b) => Math.abs(a - b) < 0.26;

export function lensRegion(device, u, f) {
  if (device === 'concave-lens') return 'In front of the lens';
  if (near(u, f)) return 'At F₁';
  if (near(u, 2 * f)) return 'At 2F₁';
  if (u > 2 * f) return 'Beyond 2F₁';
  if (u > f) return 'Between F₁ and 2F₁';
  return 'Between F₁ and O';
}

export function mirrorRegion(device, u, f) {
  if (device === 'convex-mirror') return 'In front of the mirror';
  if (near(u, f)) return 'At F';
  if (near(u, 2 * f)) return 'At C';
  if (u > 2 * f) return 'Beyond C';
  if (u > f) return 'Between C and F';
  return 'Between F and P';
}

// Where the image lies, in the words of NCERT Tables 9.1, 9.2, 9.4 and 9.5.
export function imagePlace(device, s, f) {
  if (s.atInfinity) return 'At infinity';
  const v = s.v;
  const a = Math.abs(v);
  if (device === 'concave-mirror') {
    if (v > 0) return 'Behind the mirror';
    if (near(a, 2 * f)) return 'At C';
    if (a > 2 * f) return 'Beyond C';
    return 'Between F and C';
  }
  if (device === 'convex-mirror') return 'Between P and F, behind the mirror';
  if (device === 'concave-lens') return 'Between F₁ and O, same side as the object';
  if (v < 0) return 'On the same side as the object';
  if (near(a, 2 * f)) return 'At 2F₂';
  if (a > 2 * f) return 'Beyond 2F₂';
  return 'Between F₂ and 2F₂';
}

export function natureText(s) {
  if (s.atInfinity) return 'Real, inverted, highly enlarged';
  const size = s.size === 'same-sized' ? 'same size' : s.size === 'magnified' ? 'enlarged' : s.size;
  return `${s.nature[0].toUpperCase()}${s.nature.slice(1)}, ${s.orientation}, ${size}`;
}

export const lc1 = (t) => t.charAt(0).toLowerCase() + t.slice(1);

export function fmt(x, d = 1) {
  if (!Number.isFinite(x)) return x > 0 ? '+∞' : '−∞';
  const r = Number(x.toFixed(d));
  return `${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r).toFixed(d)}`;
}

/* ---------------- geometry helpers ---------------- */

function lineAtX(p, q, x) { // y on line pq at x
  if (Math.abs(q.x - p.x) < 1e-9) return null;
  return p.y + (q.y - p.y) * (x - p.x) / (q.x - p.x);
}

// Extend the ray from p through q until it leaves the bench (screen coords).
function toEdge(p, q) {
  const dx = q.x - p.x; const dy = q.y - p.y;
  const ts = [];
  if (dx > 1e-9) ts.push((BENCH_W + 40 - p.x) / dx);
  if (dx < -1e-9) ts.push((-40 - p.x) / dx);
  if (dy > 1e-9) ts.push((BENCH_H + 40 - p.y) / dy);
  if (dy < -1e-9) ts.push((-40 - p.y) / dy);
  const t = Math.min(...ts.filter((v) => v > 0));
  return Number.isFinite(t) ? { x: p.x + dx * t, y: p.y + dy * t } : q;
}

function Seg({ a, b, color, dashed, arrow = true, at = 0.5, width = 3 }) {
  if (!a || !b || !Number.isFinite(a.x + a.y + b.x + b.y)) return null;
  const mx = a.x + (b.x - a.x) * at; const my = a.y + (b.y - a.y) * at;
  const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return <g pointerEvents="none">
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={dashed ? width * 0.8 : width} strokeDasharray={dashed ? '10 8' : undefined} strokeLinecap="round" opacity={dashed ? 0.85 : 1} />
    {arrow && !dashed && len > 60 && <path d="M -11 -8 L 5 0 L -11 8 z" fill={color} transform={`translate(${mx} ${my}) rotate(${ang})`} />}
  </g>;
}

// An upright or inverted arrow standing on the axis.
function Upright({ x, top, color, dashed, width = 6, label, labelBelow }) {
  const up = top < AXIS_Y;
  const head = 16;
  const tipY = top;
  const baseY = AXIS_Y;
  const shaftEnd = up ? tipY + head : tipY - head;
  return <g pointerEvents="none">
    <line x1={x} y1={baseY} x2={x} y2={shaftEnd} stroke={color} strokeWidth={width} strokeDasharray={dashed ? '10 7' : undefined} />
    <path d={`M ${x - 12} ${shaftEnd} L ${x} ${tipY} L ${x + 12} ${shaftEnd} z`} fill={dashed ? '#fff' : color} stroke={color} strokeWidth={dashed ? 3 : 0} />
    {label && <text x={x} y={up && !labelBelow ? Math.min(tipY - 16, AXIS_Y - 64) : Math.max(tipY + 36, AXIS_Y + 86)} textAnchor="middle" className="lt-bench-text" fill={color}>{label}</text>}
  </g>;
}

/* ---------------- the bench ---------------- */

// device: 'concave-mirror' | 'convex-mirror' | 'convex-lens' | 'concave-lens'
// u, f: object distance and focal length (cm, positive). scale: px per cm.
// rays: ids from 'parallel' | 'focus' | 'centre' | 'pole'. showImage, extensions: show the image
// and the dashed backward extensions. beam: parallel beam from far away instead of an object.
// screen: paper position (cm from P, signed) for the focusing activity. marks: labels to draw.
// highlight: a mark id to ring. signs: draw the New Cartesian axes. measures: draw u, v, f.
// onU: drag handler (cm); uMin / uMax clamp the object.
export default function OpticalBench({
  device = 'concave-mirror', u = 30, f = 15, h, scale, rays = [], showImage = true, extensions = true,
  beam = false, beamRays = 5, screen = null, marks = ['P', 'F', 'C'], highlight = null, signs = false,
  measures = false, showObject = true, unit = 'cm', onU, uMin = 2, uMax = 60, objectLabel = 'Object', imageLabel = 'Image', caption,
}) {
  const mirror = isMirror(device);
  const PX = mirror ? (device === 'convex-mirror' ? 600 : 760) : 500;
  const S = scale || (mirror ? 300 / (2 * f) : 290 / (2 * f));
  const H = h ?? Math.min(f * 0.5, 95 / S);
  const X = (x) => PX + x * S;
  const Y = (y) => AXIS_Y - y * S;
  const fs = mirror ? (device === 'concave-mirror' ? -f : f) : (device === 'convex-lens' ? f : -f);

  // Displayed surface: a shallow curve (paraxial optics), so rays meet the drawn surface.
  const sag = (yPx) => (mirror ? (device === 'concave-mirror' ? -1 : 1) * 14 * (yPx / APERTURE) ** 2 : 0);
  const hit = (yCm) => { const yp = AXIS_Y - Y(yCm); return { x: PX + sag(yp), y: Y(yCm) }; };

  const drag = useDrag({
    onMove: (p) => onU?.(Math.round(Math.min(uMax, Math.max(uMin, (PX - p.x) / S)) * 2) / 2),
  });

  const sol = beam ? null : solveBench(device, u, f, H);
  const O = { x: X(-u), y: Y(H) };
  const I = sol && !sol.atInfinity ? { x: X(sol.v), y: Y(sol.m * H) } : null;
  const Fp = { x: X(fs), y: AXIS_Y }; // principal focus (mirror F; lens F2 for convex, F1-side virtual for concave)
  const segs = [];
  const add = (a, b, color, dashed, arrow) => segs.push({ a, b, color, dashed, arrow: arrow !== false, at: typeof arrow === 'number' ? arrow : 0.5 });

  if (!beam && sol) {
    const reflectLeft = mirror;
    // Ray 1: parallel to the axis.
    if (rays.includes('parallel')) {
      const A = hit(H); const c = RAY_COLORS.parallel;
      add(O, A, c);
      if (mirror) {
        if (device === 'concave-mirror') {
          const far = toEdge(A, Fp); add(A, far, c);
          if (extensions && sol.nature === 'virtual' && I) add(A, I, c, true);
        } else {
          const away = toEdge(A, { x: A.x - (Fp.x - A.x), y: A.y - (Fp.y - A.y) }); add(A, away, c);
          if (extensions) add(A, Fp, c, true);
        }
      } else if (device === 'convex-lens') {
        add(A, toEdge(A, Fp), c);
        if (extensions && sol.nature === 'virtual' && I) add(A, I, c, true);
      } else {
        const F1 = { x: X(-f), y: AXIS_Y };
        add(A, toEdge(A, { x: 2 * A.x - F1.x, y: 2 * A.y - F1.y }), c);
        if (extensions) add(A, F1, c, true);
      }
    }
    // Ray 2: through (or towards) the focus, leaves parallel to the axis.
    if (rays.includes('focus')) {
      const c = RAY_COLORS.focus;
      const Fin = mirror ? { x: fs, y: 0 } : { x: device === 'convex-lens' ? -f : f, y: 0 };
      const yB = lineAtX({ x: -u, y: H }, Fin, 0);
      if (yB !== null && Math.abs(yB * S) < APERTURE * 1.6) {
        const B = hit(yB);
        add(O, B, c);
        const out = reflectLeft ? { x: -40, y: B.y } : { x: BENCH_W + 40, y: B.y };
        add(B, out, c);
        if (extensions && sol.nature === 'virtual' && I) add(B, { x: I.x, y: B.y }, c, true);
        const towards = device === 'convex-mirror' || device === 'concave-lens';
        if (extensions && towards) add(B, { x: X(Fin.x), y: AXIS_Y }, c, true);
      }
    }
    // Ray 3 (mirror): through the centre of curvature, retraces its path.
    if (rays.includes('centre')) {
      const c = RAY_COLORS.centre;
      if (mirror) {
        const C = { x: 2 * fs, y: 0 };
        const yC = Math.abs(u - 2 * f) < 0.6 && device === 'concave-mirror' ? null : lineAtX({ x: -u, y: H }, C, 0);
        if (yC !== null && Math.abs(yC * S) < APERTURE * 1.6) {
          const B = hit(yC);
          add(O, B, c, false, 0.3);
          add(B, toEdge(B, O), c, false, 0.3);
          if (extensions && device === 'convex-mirror') add(B, { x: X(C.x), y: AXIS_Y }, c, true);
          if (extensions && device === 'concave-mirror' && sol.nature === 'virtual' && I) add(B, I, c, true);
        }
      } else {
        // Lens: through the optical centre, undeviated.
        const Oc = { x: PX, y: AXIS_Y };
        add(O, Oc, c); add(Oc, toEdge(O, Oc), c);
        if (extensions && device === 'convex-lens' && sol.nature === 'virtual' && I) add(O, I, c, true);
      }
    }
    // Ray 4 (mirror): at the pole, reflects at an equal angle with the axis.
    if (rays.includes('pole') && mirror) {
      const c = RAY_COLORS.pole; const P = { x: PX, y: AXIS_Y };
      add(O, P, c); add(P, toEdge(P, { x: O.x, y: 2 * AXIS_Y - O.y }), c);
      if (extensions && sol.nature === 'virtual' && I) add(P, I, c, true);
    }
  }

  // Parallel beam (Activity 9.2 / 9.11): rays from a distant source.
  let spot = null;
  if (beam) {
    const c = '#e8590c';
    const n = beamRays;
    for (let k = 0; k < n; k += 1) {
      const yPx = (k - (n - 1) / 2) * (APERTURE * 1.5 / (n - 1));
      const yCm = -yPx / S;
      const A = hit(yCm);
      const start = { x: mirror ? -40 : -40, y: A.y };
      add(start, A, c, false, k % 2 === 0);
      if (device === 'concave-mirror' || device === 'convex-lens') {
        if (screen !== null) {
          const sx = X(screen);
          const yS = lineAtX(A, Fp, sx);
          add(A, { x: sx, y: yS }, c, false, false);
        } else add(A, toEdge(A, Fp), c, false, false);
      } else {
        const Fv = mirror ? Fp : { x: X(-f), y: AXIS_Y };
        add(A, toEdge(A, { x: 2 * A.x - Fv.x, y: 2 * A.y - Fv.y }), c, false, false);
        add(A, Fv, c, true);
      }
    }
    if (screen !== null && (device === 'concave-mirror' || device === 'convex-lens')) {
      const sx = X(screen);
      const edgeY = lineAtX(hit(-(APERTURE * 0.75) / S), Fp, sx);
      spot = { x: sx, r: Math.max(5, Math.abs(edgeY - AXIS_Y)) };
    }
  }

  const markList = [];
  if (mirror) {
    if (marks.includes('P')) markList.push({ id: 'P', x: PX, label: 'P' });
    if (marks.includes('F')) markList.push({ id: 'F', x: X(fs), label: 'F' });
    if (marks.includes('C')) markList.push({ id: 'C', x: X(2 * fs), label: 'C' });
  } else {
    if (marks.includes('O')) markList.push({ id: 'O', x: PX, label: 'O' });
    if (marks.includes('F')) { markList.push({ id: 'F1', x: X(-f), label: 'F₁' }); markList.push({ id: 'F2', x: X(f), label: 'F₂' }); }
    if (marks.includes('2F')) { markList.push({ id: '2F1', x: X(-2 * f), label: '2F₁' }); markList.push({ id: '2F2', x: X(2 * f), label: '2F₂' }); }
  }
  const ringAt = highlight && markList.find((m) => m.id === highlight);

  const surface = mirror
    ? `M ${PX + sag(-APERTURE)} ${AXIS_Y - APERTURE} Q ${PX + sag(0) - (sag(APERTURE) - sag(0))} ${AXIS_Y} ${PX + sag(APERTURE)} ${AXIS_Y + APERTURE}`
    : null;
  const lensPath = device === 'convex-lens'
    ? `M ${PX} ${AXIS_Y - APERTURE} Q ${PX + 34} ${AXIS_Y} ${PX} ${AXIS_Y + APERTURE} Q ${PX - 34} ${AXIS_Y} ${PX} ${AXIS_Y - APERTURE} z`
    : `M ${PX - 22} ${AXIS_Y - APERTURE} L ${PX + 22} ${AXIS_Y - APERTURE} Q ${PX + 4} ${AXIS_Y} ${PX + 22} ${AXIS_Y + APERTURE} L ${PX - 22} ${AXIS_Y + APERTURE} Q ${PX - 4} ${AXIS_Y} ${PX - 22} ${AXIS_Y - APERTURE} z`;

  const objectTop = Y(H);
  const imageOff = I && (I.x < 0 || I.x > BENCH_W || I.y < 0 || I.y > BENCH_H);
  const label = `${device.replace('-', ' ')}${beam ? ' with a parallel beam' : `, object ${u} ${unit} away${sol ? `, image ${natureText(sol).toLowerCase()}` : ''}`}`;

  return <figure className="lt-bench">
    <svg viewBox={`0 0 ${BENCH_W} ${BENCH_H}`} role="img" aria-label={label}>
      <defs><clipPath id="lt-bench-clip"><rect x="0" y="0" width={BENCH_W} height={BENCH_H} /></clipPath></defs>
      <rect x="0" y="0" width={BENCH_W} height={BENCH_H} fill="#fff" />
      <g clipPath="url(#lt-bench-clip)">
        {signs && <g pointerEvents="none">
          <line x1={PX} y1="20" x2={PX} y2={BENCH_H - 20} stroke="#adb5bd" strokeWidth="2" strokeDasharray="4 6" />
          <path d={`M ${PX + 150} ${AXIS_Y + 150} l 110 0 m -14 -10 l 14 10 l -14 10`} stroke="#2b8a3e" strokeWidth="4" fill="none" />
          <text x={PX + 160} y={AXIS_Y + 136} className="lt-bench-text" fill="#2b8a3e">+ x</text>
          <path d={`M ${PX - 150} ${AXIS_Y + 150} l -110 0 m 14 -10 l -14 10 l 14 10`} stroke="#c92a2a" strokeWidth="4" fill="none" />
          <text x={PX - 250} y={AXIS_Y + 136} className="lt-bench-text" fill="#c92a2a">− x</text>
          <path d={`M ${PX + 40} ${AXIS_Y - 70} l 0 -110 m -10 14 l 10 -14 l 10 14`} stroke="#2b8a3e" strokeWidth="4" fill="none" />
          <text x={PX + 56} y={AXIS_Y - 150} className="lt-bench-text" fill="#2b8a3e">+ y</text>
          <path d={`M ${PX + 40} ${AXIS_Y + 70} l 0 110 m -10 -14 l 10 14 l 10 -14`} stroke="#c92a2a" strokeWidth="4" fill="none" />
          <text x={PX + 56} y={AXIS_Y + 170} className="lt-bench-text" fill="#c92a2a">− y</text>
        </g>}
        <line x1="0" y1={AXIS_Y} x2={BENCH_W} y2={AXIS_Y} stroke="#868e96" strokeWidth="2" />
        {mirror ? <g>
          <path d={surface} fill="none" stroke="#1f2933" strokeWidth="6" />
          {Array.from({ length: 15 }, (_, k) => {
            const yp = -APERTURE + k * (2 * APERTURE / 14);
            const x = PX + sag(yp);
            return <line key={k} x1={x + 3} y1={AXIS_Y + yp} x2={x + 20} y2={AXIS_Y + yp - 14} stroke="#868e96" strokeWidth="2" />;
          })}
        </g> : <path d={lensPath} fill="#a5d8ff" fillOpacity="0.35" stroke="#1c7ed6" strokeWidth="3" />}
        {markList.map((m) => <g key={m.id} pointerEvents="none">
          <circle cx={m.x} cy={AXIS_Y} r="6" fill="#1f2933" />
          <text x={m.x} y={AXIS_Y + 40} textAnchor="middle" className="lt-bench-mark">{m.label}</text>
        </g>)}
        {ringAt && <ellipse cx={ringAt.x} cy={AXIS_Y + 12} rx="38" ry="44" className="lk-ring" fill="none" strokeWidth="3" />}
        {highlight === 'axis' && <rect x="8" y={AXIS_Y - 14} width={BENCH_W - 16} height="28" rx="14" fill="none" stroke="#1f2933" strokeWidth="3" strokeDasharray="10 8" />}
        {highlight === 'R' && mirror && <g pointerEvents="none">
          <line x1={X(2 * fs)} y1={AXIS_Y + 70} x2={PX} y2={AXIS_Y + 70} stroke="#1f2933" strokeWidth="3" />
          <text x={(X(2 * fs) + PX) / 2} y={AXIS_Y + 100} textAnchor="middle" className="lt-bench-text">R = PC = {Math.abs(2 * f)} cm</text>
          <text x={(X(fs) + PX) / 2} y={AXIS_Y - 20} textAnchor="middle" className="lt-bench-text">f = {f} cm</text>
        </g>}
        {segs.map((s, k) => <Seg key={k} {...s} />)}
        {spot && <g pointerEvents="none">
          <line x1={spot.x} y1={AXIS_Y - APERTURE} x2={spot.x} y2={AXIS_Y + APERTURE} stroke="#495057" strokeWidth="8" />
          <ellipse cx={spot.x} cy={AXIS_Y} rx={Math.min(18, spot.r / 2 + 6)} ry={Math.min(APERTURE, spot.r)} fill="#ffd43b" opacity={Math.max(0.35, 1 - spot.r / 160)} />
          <text x={spot.x} y={AXIS_Y - APERTURE - 12} textAnchor="middle" className="lt-bench-text">paper</text>
        </g>}
        {!beam && showImage && I && !imageOff && <Upright x={I.x} top={I.y} color="#c2255c" dashed={sol.nature === 'virtual'} label={imageLabel} labelBelow={showObject && Math.abs(I.x - O.x) < 190 && I.y < AXIS_Y} />}
        {!beam && showObject && <g>
          <Upright x={O.x} top={objectTop} color="#1f2933" label={objectLabel} />
          {onU && <g {...drag.dragProps} role="slider" tabIndex={0} aria-label="Object distance" aria-valuemin={uMin} aria-valuemax={uMax} aria-valuenow={u}
            aria-valuetext={`${u} centimetres from the ${mirror ? 'pole' : 'optical centre'}`} className="lt-handle"
            onKeyDown={(e) => {
              const k = e.key; const step = e.shiftKey ? 5 : 1;
              if (k === 'ArrowLeft' || k === 'ArrowDown') { e.preventDefault(); onU(Math.min(uMax, u + step)); }
              if (k === 'ArrowRight' || k === 'ArrowUp') { e.preventDefault(); onU(Math.max(uMin, u - step)); }
            }}>
            <rect x={O.x - 34} y={objectTop - 20} width="68" height={AXIS_Y - objectTop + 54} fill="transparent" />
            <circle cx={O.x} cy={AXIS_Y + 22} r="15" fill="#fff" stroke="#1f2933" strokeWidth="3" />
            <path d={`M ${O.x - 7} ${AXIS_Y + 22} h 14 M ${O.x - 7} ${AXIS_Y + 22} l 5 -5 M ${O.x - 7} ${AXIS_Y + 22} l 5 5 M ${O.x + 7} ${AXIS_Y + 22} l -5 -5 M ${O.x + 7} ${AXIS_Y + 22} l -5 5`} stroke="#1f2933" strokeWidth="2.5" fill="none" />
          </g>}
        </g>}
        {measures && sol && <g pointerEvents="none">
          <Brace x1={O.x} x2={PX} y={AXIS_Y + 120} text={`u = ${fmt(sol.u, unit === 'cm' ? 0 : 2)} ${unit}`} color="#1f2933" />
          {I && !imageOff && <Brace x1={I.x} x2={PX} y={AXIS_Y + 180} text={`v = ${fmt(sol.v, unit === 'cm' ? 1 : 2)} ${unit}`} color="#c2255c" />}
          <Brace x1={X(fs)} x2={PX} y={AXIS_Y - 190} text={`f = ${fmt(sol.f, unit === 'cm' ? 0 : 2)} ${unit}`} color="#1971c2" />
        </g>}
      </g>
      {caption && <text x="20" y="40" className="lt-bench-text">{caption}</text>}
      {!beam && showImage && (imageOff || sol?.atInfinity) && <text x={BENCH_W - 20} y="40" textAnchor="end" className="lt-bench-text" fill="#c2255c">
        {sol?.atInfinity ? 'Image at infinity' : 'Image is off the bench →'}
      </text>}
    </svg>
  </figure>;
}

function Brace({ x1, x2, y, text, color }) {
  const a = Math.min(x1, x2); const b = Math.max(x1, x2);
  return <g>
    <line x1={a} y1={y} x2={b} y2={y} stroke={color} strokeWidth="2.5" />
    <line x1={a} y1={y - 12} x2={a} y2={y + 12} stroke={color} strokeWidth="2.5" />
    <line x1={b} y1={y - 12} x2={b} y2={y + 12} stroke={color} strokeWidth="2.5" />
    <text x={(a + b) / 2} y={y - 12} textAnchor="middle" className="lt-bench-text" fill={color}>{text}</text>
  </g>;
}
