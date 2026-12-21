import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './LifeProcessesLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import HumanBodyLevel from './HumanBodyLevel.jsx';
import {
  GameStage, ToolTile, PartLabel, Gloss, MicroscopeView, SceneFeedback,
  useGameLoop, useGoals, useFeedback, svgPoint, inCircle, inRect, prefersReducedMotion,
} from '../game/GameKit.jsx';
import {
  bodySupply, cellDepth, leafIodine, SUN_HOURS_NEEDED, sunLight, stomatalOpening, vacuoleStage, VACUOLE_TIMES,
  JUICES, JUICES_AT, initialFood, applyJuice, moveFood, absorbInVilli, CANAL_STOPS,
  respire, chestVolume, beatDelivery, isNextInTrace, TRACE_ORDER, cardiacPhase,
  plantWater, bagDropletsPerHour, tubuleDecision, isFiltered, plantGasExchange, LAB_LEVELS, TOPIC_LEVEL,
} from './lifeProcessesModel.js';

// Class 10 Science, Chapter 5 "Life Processes" as a set of playable levels.
// Every topic opens one level; the level tabs let the student play the others too.

const CHAPTER = 'Chapter 5 · Life Processes';

const LEVELS = LAB_LEVELS;

const levelForTopic = (topicId) => TOPIC_LEVEL[topicId] || 'photosynthesis';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);


// Pointer dragging in scene (SVG) units. The level components render GameStage themselves, so the
// kit's scene context is not available here; the SVG is found from the element being dragged.
const sceneSvg = (el) => (el && (el.ownerSVGElement || (el.tagName === 'svg' ? el : null)));
function useDrag({ onStart, onDrag, onDrop, disabled = false } = {}) {
  const handlers = useRef({ onStart, onDrag, onDrop });
  handlers.current = { onStart, onDrag, onDrop };
  const [dragging, setDragging] = useState(false);
  const onPointerDown = useCallback((event) => {
    if (disabled || (event.button !== undefined && event.button > 0)) return;
    event.preventDefault(); event.stopPropagation();
    const target = event.currentTarget;
    const svg = sceneSvg(target);
    target.setPointerCapture?.(event.pointerId);
    setDragging(true);
    handlers.current.onStart?.(svgPoint(svg, event.clientX, event.clientY));
    const move = (e) => handlers.current.onDrag?.(svgPoint(svg, e.clientX, e.clientY));
    const up = (e) => {
      target.removeEventListener('pointermove', move); target.removeEventListener('pointerup', up); target.removeEventListener('pointercancel', up);
      setDragging(false);
      handlers.current.onDrop?.(svgPoint(svg, e.clientX, e.clientY));
    };
    target.addEventListener('pointermove', move); target.addEventListener('pointerup', up); target.addEventListener('pointercancel', up);
  }, [disabled]);
  return { dragging, dragProps: { onPointerDown, style: { cursor: disabled ? 'default' : dragging ? 'grabbing' : 'grab', touchAction: 'none' } } };
}

// Shared level state: goals, feedback, celebration.
function useLevel(goals) {
  const [celebrate, setCelebrate] = useState(false);
  const onAllDone = useCallback(() => { setCelebrate(true); setTimeout(() => setCelebrate(false), 2800); }, []);
  const g = useGoals(goals, { onAllDone });
  const fb = useFeedback();
  return { ...g, ...fb, celebrate };
}

function stageProps(nav, level, extra) {
  return { chapter: CHAPTER, levels: LEVELS, level: nav.level, onLevel: nav.onLevel, goals: extra.goals, done: level.done, stars: level.stars, celebrate: level.celebrate };
}

// Keyboard activation for SVG hotspots.
const keyActivate = (fn) => (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fn(); } };

/* ------------------------------------------------------------------ */
/* Shared painted scenery                                              */
/* ------------------------------------------------------------------ */

function Garden({ light = 100, groundY = 330, hills = true }) {
  const night = 1 - light / 100;
  return <g>
    <rect width="840" height={groundY + 10} fill="url(#gk-sky)" />
    <rect width="840" height={groundY + 10} fill="#1b2546" opacity={night * 0.78} />
    {night > 0.4 && [[90, 40], [180, 90], [300, 30], [640, 60], [760, 30], [560, 110], [40, 150]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#fff" opacity={(night - 0.4) * 1.6} />)}
    <path d="M60 70c10-16 40-18 52-4 14-10 38-4 40 12 16 2 18 22 0 24H64c-18-2-20-28-4-32z" fill="#fff" opacity={0.85 - night * 0.6} />
    {hills && <>
      <path d={`M0 ${groundY - 40}C120 ${groundY - 95} 230 ${groundY - 70} 330 ${groundY - 48}S560 ${groundY - 110} 840 ${groundY - 56}V${groundY + 10}H0z`} fill="#9bc97a" />
      <path d={`M0 ${groundY - 40}C120 ${groundY - 95} 230 ${groundY - 70} 330 ${groundY - 48}S560 ${groundY - 110} 840 ${groundY - 56}V${groundY + 10}H0z`} fill="#16223d" opacity={night * 0.6} />
    </>}
    <path d={`M0 ${groundY}C200 ${groundY - 14} 420 ${groundY + 8} 840 ${groundY - 10}V470H0z`} fill="#6fae4e" />
    <path d={`M0 ${groundY + 26}C220 ${groundY + 12} 520 ${groundY + 34} 840 ${groundY + 18}V470H0z`} fill="url(#gk-soil)" />
    {Array.from({ length: 34 }, (_, i) => { const x = i * 25 + (i % 3) * 6; return <path key={i} d={`M${x} ${groundY + 6}q3-12 1-20M${x + 6} ${groundY + 6}q-2-9 3-15`} stroke="#4c8a36" strokeWidth="2" fill="none" strokeLinecap="round" />; })}
    <rect y={groundY} width="840" height={470 - groundY} fill="#0f1830" opacity={night * 0.55} />
  </g>;
}

function DraggableSun({ sun, setSun, minX = 120, maxX = 560, minY = 40, maxY = 330, onDrop, id = 'sun' }) {
  const { dragProps } = useDrag({
    onDrag: (p) => setSun({ x: clamp(p.x, minX, maxX), y: clamp(p.y, minY, maxY) }),
    onDrop,
  });
  const down = sun.y > 290;
  const keys = (e) => {
    const step = { ArrowUp: [0, -20], ArrowDown: [0, 20], ArrowLeft: [-20, 0], ArrowRight: [20, 0] }[e.key];
    if (!step) return; e.preventDefault();
    const next = { x: clamp(sun.x + step[0], minX, maxX), y: clamp(sun.y + step[1], minY, maxY) };
    setSun(next); onDrop?.(next);
  };
  return <g className="lp-sun" transform={`translate(${sun.x} ${sun.y})`} {...dragProps} tabIndex={0} role="slider" aria-label="Sun: drag up for day, down below the hills for night" aria-valuenow={sunLight(sun.y)} onKeyDown={keys} id={id}>
    <circle r="62" fill="url(#gk-sun)" opacity={down ? 0.2 : 0.9} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -40l4 9h-8z" fill="#ffc531" opacity={down ? 0.2 : 0.85} transform={`rotate(${i * 30})`} />)}
    <circle r="25" fill="#ffd84a" stroke="#f3a712" strokeWidth="3" />
    <circle r="25" fill="url(#gk-highlight)" />
    <path d="M-9 4q9 8 18 0" stroke="#c97a0a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <circle cx="-8" cy="-4" r="2.4" fill="#c97a0a" /><circle cx="8" cy="-4" r="2.4" fill="#c97a0a" />
  </g>;
}

function TissueBackdrop({ tint = '#f3d4c6', dim = 0 }) {
  return <g>
    <rect width="840" height="470" fill={tint} />
    <rect width="840" height="470" fill="url(#gk-tissue)" opacity=".55" />
    <path d="M-20 420C120 380 260 470 420 430S700 380 860 430" stroke="#e7a99a" strokeWidth="26" fill="none" opacity=".35" />
    <path d="M-20 40C140 80 300 10 460 50S720 90 860 30" stroke="#e7a99a" strokeWidth="18" fill="none" opacity=".3" />
    {dim > 0 && <rect width="840" height="470" fill="#2b1a14" opacity={dim} />}
  </g>;
}

function Meter({ x, y, value, label, w = 64, danger = 30, color = '#d8473b' }) {
  const v = clamp(value / 100);
  return <g transform={`translate(${x} ${y})`} pointerEvents="none">
    <rect x="-3" y="-3" width={w + 6} height="16" rx="8" fill="#2b2a26" opacity=".85" />
    <rect width={w} height="10" rx="5" fill="#5c574d" />
    <rect width={w * v} height="10" rx="5" fill={value < danger ? '#f0a33a' : color} />
    <line x1={w * danger / 100} x2={w * danger / 100} y1="-2" y2="12" stroke="#fff" strokeWidth="1.5" opacity=".8" />
    {label && <text x={w / 2} y="28" textAnchor="middle" className="gk-scene-text lp-small">{label}</text>}
  </g>;
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export default function LifeProcessesLab({ topicId, onSimulationActivity, paused }) {
  const [level, setLevel] = useState(() => levelForTopic(topicId));
  const nav = { level, onLevel: setLevel };
  const Level = LEVEL_COMPONENTS[level];
  return <div className="lp-game">
    <Level key={level} nav={nav} paused={paused} />
    <SimulationCheck key={`check-${level}`} topicId={topicId} onActivity={onSimulationActivity} {...checkFor(level)} />
  </div>;
}

/* ------------------------------------------------------------------ */
/* Level 1: Grow a body (5.1, why diffusion is not enough)            */
/* ------------------------------------------------------------------ */

const D_CX = 380; const D_CY = 240; const D_CS = 40;

function blobPath(x, y, r, seed = 0, k = 0.12) {
  const pts = [];
  const n = 8;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + k * Math.sin(seed * 12.9898 + i * 2.3) * Math.cos(seed * 3.1 + i));
    pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]);
  }
  let d = '';
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[i]; const p1 = pts[(i + 1) % n];
    const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    if (i === 0) { const pl = pts[n - 1]; d += `M${((pl[0] + p0[0]) / 2).toFixed(1)} ${((pl[1] + p0[1]) / 2).toFixed(1)}`; }
    d += `Q${p0[0].toFixed(1)} ${p0[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return `${d}Z`;
}

function smoothThrough(points) {
  if (points.length === 1) return `M${points[0].x} ${points[0].y}l0.1 0`;
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const m = { x: (points[i].x + points[i + 1].x) / 2, y: (points[i].y + points[i + 1].y) / 2 };
    d += `Q${points[i].x} ${points[i].y} ${m.x} ${m.y}`;
  }
  const last = points[points.length - 1];
  return `${d}L${last.x} ${last.y}`;
}

const D_GOALS = [
  { id: 'grow', label: 'Drag the edge: grow the body to 7 cells across' },
  { id: 'find', label: 'Tap a cell that is starving for oxygen' },
  { id: 'vessels', label: 'Draw blood vessels from the surface until every cell gets oxygen' },
];

function DiffusionLevel({ nav }) {
  const L = useLevel(D_GOALS);
  const [size, setSize] = useState(3);
  const [strokes, setStrokes] = useState([]);
  const [drawing, setDrawing] = useState(false);
  const [found, setFound] = useState(null);
  const drawRef = useRef(null);
  const vessels = useMemo(() => new Set(strokes.flat()), [strokes]);
  const supply = useMemo(() => bodySupply({ size, vessels }), [size, vessels]);
  const half = (size * D_CS) / 2;
  const left = D_CX - half; const top = D_CY - half;
  const centre = (r, c) => ({ x: left + c * D_CS + D_CS / 2, y: top + r * D_CS + D_CS / 2 });

  useEffect(() => {
    if (size >= 7) L.complete('grow');
    if (size >= 7 && supply.starved === 0 && supply.connectedVessels > 0) { L.complete('vessels'); }
  }, [size, supply.starved, supply.connectedVessels]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeSize = (next) => {
    const n = clamp(Math.round(next), 2, 9);
    if (n === size) return;
    if (strokes.length) setStrokes([]);
    setSize(n); setFound(null);
    const after = bodySupply({ size: n });
    if (after.starved > 0 && bodySupply({ size }).starved === 0) L.show('Inner cells are too deep for oxygen!', { x: D_CX, y: D_CY - (n * D_CS) / 2 - 30, tone: 'bad' });
  };
  const { dragProps: handleDrag, dragging } = useDrag({ onDrag: (p) => changeSize(((p.x - D_CX) * 2) / D_CS) });

  const cellAt = (p) => {
    const c = Math.floor((p.x - left) / D_CS); const r = Math.floor((p.y - top) / D_CS);
    return r >= 0 && c >= 0 && r < size && c < size ? { r, c } : null;
  };
  const addCell = (p) => {
    const cell = cellAt(p);
    if (!cell) return;
    setStrokes((list) => {
      const current = list[list.length - 1] || [];
      const key = `${cell.r},${cell.c}`;
      if (current[current.length - 1] === key) return list;
      const additions = [];
      const lastKey = current[current.length - 1];
      if (lastKey) { // fill gaps so the vessel is continuous
        let [r, c] = lastKey.split(',').map(Number);
        while (r !== cell.r || c !== cell.c) {
          if (r !== cell.r) r += Math.sign(cell.r - r); else c += Math.sign(cell.c - c);
          additions.push(`${r},${c}`);
        }
      } else additions.push(key);
      return [...list.slice(0, -1), [...current, ...additions]];
    });
  };
  const startStroke = (event) => {
    if (!drawing) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drawRef.current = true;
    setStrokes((list) => [...list, []]);
    addCell(svgPoint(sceneSvg(event.currentTarget), event.clientX, event.clientY));
  };
  const moveStroke = (event) => { if (drawRef.current) addCell(svgPoint(sceneSvg(event.currentTarget), event.clientX, event.clientY)); };
  const strokesRef = useRef(strokes); strokesRef.current = strokes;
  const endStroke = () => {
    if (!drawRef.current) return;
    drawRef.current = false;
    const last = strokesRef.current[strokesRef.current.length - 1];
    setStrokes((list) => list.filter((st) => st.length));
    if (last && last.length) {
      const touchesSurface = last.some((k) => { const [r, c] = k.split(',').map(Number); return cellDepth(r, c, size) === 1; });
      const p = centre(...last[last.length - 1].split(',').map(Number));
      if (!touchesSurface) L.show('This vessel does not reach the surface', { x: p.x, y: p.y - 26, tone: 'bad' });
    }
  };
  const autoVessel = () => {
    if (size < 3) return;
    const mid = Math.floor(size / 2);
    const row = Array.from({ length: size }, (_, c) => `${mid},${c}`);
    const col = Array.from({ length: size }, (_, r) => `${r},${mid}`);
    setStrokes((list) => [...list, row, col]);
  };
  const tapCell = (r, c, ok) => {
    const p = centre(r, c);
    if (ok) { L.show(cellDepth(r, c, size) <= 2 ? 'Near the surface: oxygen diffuses in' : 'A blood vessel feeds this cell', { x: p.x, y: p.y - 30, tone: 'good' }); return; }
    setFound(`${r},${c}`); L.complete('find');
    L.show('Starving: too far from the surface', { x: p.x, y: p.y - 30, tone: 'bad' });
  };

  // Oxygen dots diffusing in from the water: they stop about two cell layers inside the body.
  const dots = useMemo(() => Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2 + (i % 3) * 0.12;
    const out = half + 70 + (i % 4) * 14;
    const stop = Math.max(8, half - D_CS * 1.7);
    const cos = Math.cos(a); const sin = Math.sin(a);
    const k = Math.max(Math.abs(cos), Math.abs(sin)); // square body: scale to its edge
    return { x: D_CX + (cos / k) * out * 0.82, y: D_CY + (sin / k) * out * 0.82, dx: (cos / k) * (stop - out) * 0.82, dy: (sin / k) * (stop - out) * 0.82, delay: (i % 9) * 0.33 };
  }), [half]);

  const allFed = supply.starved === 0;
  const starving = supply.starved;

  return <GameStage {...stageProps(nav, L, { goals: D_GOALS })} theme="micro" title="Why big bodies need transport"
    instruction={drawing ? 'Draw with your finger from the edge of the body into the middle.' : 'Drag the glowing edge to grow the body. Oxygen only seeps in from the water.'}
    rule="Diffusion is slow: oxygen reaches only cells near the surface."
    sceneLabel="A many-celled body in pond water. Oxygen diffuses in from the water."
    tray={<>
      <ToolTile active={drawing} onUse={() => setDrawing((v) => !v)} label="Draw vessel" hint="Draw blood vessels on the body"
        icon={<svg viewBox="0 0 32 32"><path d="M4 26C10 18 14 22 18 14S26 8 28 4" stroke="#c8362f" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="18" cy="14" r="2.4" fill="#f6a39b" /></svg>} />
      <ToolTile onUse={() => setStrokes([])} disabled={!strokes.length} label="Clear vessels"
        icon={<svg viewBox="0 0 32 32"><path d="M8 8l16 16M24 8L8 24" stroke="#6f6a5f" strokeWidth="4" strokeLinecap="round" /></svg>} />
    </>}
    footer={<button type="button" className="gk-btn secondary" onClick={autoVessel} disabled={size < 3}>Add a vessel across the body</button>}>
    <defs>
      <linearGradient id="lp-pond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe3e6" /><stop offset="1" stopColor="#6fb3bd" /></linearGradient>
      <radialGradient id="lp-cell-ok" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#ffe3d3" /><stop offset=".7" stopColor="#f3a98e" /><stop offset="1" stopColor="#d77a63" /></radialGradient>
      <radialGradient id="lp-cell-starve" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#e7e3ea" /><stop offset=".7" stopColor="#a79fb2" /><stop offset="1" stopColor="#77708a" /></radialGradient>
    </defs>
    <rect width="840" height="470" fill="url(#lp-pond)" />
    {[[80, 380, 34], [720, 90, 26], [760, 400, 40], [110, 90, 22]].map(([x, y, r], i) => <path key={i} d={blobPath(x, y, r, i + 3, 0.25)} fill="#5fa37a" opacity=".35" />)}
    {[[60, 300], [140, 420], [700, 300], [790, 200], [640, 430], [200, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4 + (i % 3) * 2} fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" className="lp-bubble" style={{ animationDelay: `${i * 0.6}s` }} />)}
    <text x="40" y="40" className="gk-scene-text lp-o2label">O₂ in the water</text>

    {/* body */}
    <g filter="url(#gk-shadow)">
      <path d={`M${left - 14} ${D_CY}C${left - 14} ${top - 10} ${left - 6} ${top - 14} ${D_CX} ${top - 14}S${left + 2 * half + 14} ${top - 10} ${left + 2 * half + 14} ${D_CY}S${left + 2 * half + 6} ${top + 2 * half + 14} ${D_CX} ${top + 2 * half + 14}S${left - 14} ${top + 2 * half + 6} ${left - 14} ${D_CY}Z`}
        fill="#f7cdbb" stroke="#b4644f" strokeWidth="4" />
    </g>
    <g onPointerDown={startStroke} onPointerMove={moveStroke} onPointerUp={endStroke} onPointerCancel={endStroke} style={{ cursor: drawing ? 'crosshair' : 'default', touchAction: drawing ? 'none' : 'auto' }}>
      {supply.grid.map((row, r) => row.map((ok, c) => {
        const p = centre(r, c);
        const key = `${r},${c}`;
        return <g key={key} className={`gk-hotspot ${ok ? '' : 'lp-starving'}`} role="button" tabIndex={drawing || ok ? -1 : 0} aria-label={ok ? 'Cell with oxygen' : 'Starving cell'}
          onClick={() => !drawing && tapCell(r, c, ok)} onKeyDown={keyActivate(() => tapCell(r, c, ok))}>
          <path d={blobPath(p.x, p.y, D_CS * 0.47, r * 9 + c)} fill={ok ? 'url(#lp-cell-ok)' : 'url(#lp-cell-starve)'} stroke={ok ? '#c66d55' : '#6a6280'} strokeWidth="1.5" />
          <circle cx={p.x - 2} cy={p.y - 1} r={D_CS * 0.12} fill={ok ? '#9a4f6e' : '#5a536b'} opacity=".85" />
          {!ok && <path d={`M${p.x - 6} ${p.y + 10}q6-5 12 0`} stroke="#4a4458" strokeWidth="1.6" fill="none" strokeLinecap="round" />}
          {found === key && <circle cx={p.x} cy={p.y} r={D_CS * 0.55} fill="none" stroke="#b23a2c" strokeWidth="3" className="gk-pulse" />}
        </g>;
      }))}
      {/* blood vessels */}
      {strokes.map((stroke, i) => {
        const pts = stroke.map((k) => centre(...k.split(',').map(Number)));
        if (!pts.length) return null;
        const d = smoothThrough(pts);
        return <g key={i} pointerEvents="none">
          <path d={d} stroke="#7d1d1a" strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} stroke="#cf3b33" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} stroke="#ffb3aa" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeDasharray="2 14" className="lp-flow" />
        </g>;
      })}
      {drawing && <rect x={left} y={top} width={size * D_CS} height={size * D_CS} fill="transparent" />}
    </g>
    {/* oxygen diffusing in */}
    <g pointerEvents="none">{dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="4.2" fill="#3d8fd1" stroke="#fff" strokeWidth="1.2" className="lp-o2dot" style={{ '--dx': `${d.dx}px`, '--dy': `${d.dy}px`, animationDelay: `${d.delay}s` }} />)}</g>

    {/* edge handle */}
    <g transform={`translate(${D_CX + half + 22} ${D_CY})`} {...handleDrag} tabIndex={0} role="slider" aria-label="Body size in cells" aria-valuemin={2} aria-valuemax={9} aria-valuenow={size}
      onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); changeSize(size + 1); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); changeSize(size - 1); } }}>
      <circle r="24" fill="#ffd560" opacity={dragging ? 0.5 : 0.3} className="gk-pulse" />
      <circle r="15" fill="#fff6d6" stroke="#c7891c" strokeWidth="3" />
      <path d="M-7 0h14M3-5l5 5-5 5M-3-5l-5 5 5 5" stroke="#a36a10" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </g>
    {/* tally on the body */}
    <g transform={`translate(${D_CX} ${top + size * D_CS + 44})`} pointerEvents="none">
      <text textAnchor="middle" className="gk-scene-text">{size} cells across · {starving ? `${starving} starving` : 'every cell has oxygen'}</text>
    </g>
    {found && <PartLabel x={centre(...found.split(',').map(Number)).x} y={centre(...found.split(',').map(Number)).y} tx={D_CX + half + 70} ty={D_CY - half + 10} text="Inner cell: no oxygen" />}
    {allFed && size >= 7 && <PartLabel x={D_CX} y={D_CY} tx={D_CX + half + 70} ty={D_CY + half - 20} text="Transport system" />}
    <SceneFeedback items={L.feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 2: Starch garden (Activities 5.1 and 5.2, stomata Fig 5.3)    */
/* ------------------------------------------------------------------ */

const LEAF_OUT = 'M0 0C16-15 44-19 76 0C44 19 16 15 0 0Z';
const LEAF_IN = 'M7 0C20-8 40-10 60 0C40 10 20 8 7 0Z';
const IODINE = { 'blue-black': '#262a52', brown: '#b5732f' };

function VariegatedLeaf({ x, y, rot = 0, s = 1, green = 'url(#gk-leaf)', pale = 'url(#gk-leaf-pale)', opacity = 1 }) {
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
    <path d={LEAF_OUT} fill={pale} stroke="#8c8a4c" strokeWidth={1.2 / s} />
    <path d={LEAF_IN} fill={green} />
    <path d="M0 0Q38 -2 74 0" stroke="#e9efc2" strokeWidth={1.4 / s} fill="none" opacity=".8" />
    {[18, 32, 46].map((v) => <path key={v} d={`M${v} 0q8-4 14-9M${v} 0q8 4 14 9`} stroke="#e9efc2" strokeWidth={0.9 / s} fill="none" opacity=".6" />)}
  </g>;
}

const PLANT_LEAVES = [
  { x: 0, y: -150, rot: -150, s: 0.9 }, { x: 0, y: -150, rot: -30, s: 0.9 },
  { x: 0, y: -112, rot: 200, s: 1 }, { x: 0, y: -100, rot: -18, s: 1 },
  { x: 0, y: -66, rot: 162, s: 1.05 }, { x: 0, y: -58, rot: 12, s: 1.05 },
];

function PottedPlant({ picked = [], dim = 0 }) {
  return <g>
    <path d="M0 0C-3-40 3-90 -1-176" stroke="url(#gk-stem)" strokeWidth="7" fill="none" strokeLinecap="round" />
    {PLANT_LEAVES.map((leaf, i) => <VariegatedLeaf key={i} {...leaf} opacity={picked.includes(i) ? 0.15 : 1} />)}
    <path d="M-1-176c-8-10-4-22 2-26 6 6 8 16-2 26z" fill="url(#gk-leaf)" />
    {/* pot */}
    <path d="M-46 2h92l-12 62h-68z" fill="#c2673d" />
    <path d="M-52-8h104v14h-104z" fill="#d97b4a" />
    <path d="M-40 10h10l-6 48h-6z" fill="#fff" opacity=".18" />
    <ellipse cx="0" cy="-7" rx="50" ry="5" fill="#5a3a22" />
    {dim > 0 && <rect x="-90" y="-210" width="180" height="280" fill="#000" opacity={dim} />}
  </g>;
}

function StomaInset({ open, water, cx = 745, cy = 118, r = 82, co2 }) {
  const pore = 3 + 18 * open;
  const bulge = 20 + 12 * (water / 100);
  return <g>
    <circle cx={cx} cy={cy} r={r + 6} fill="#3b342a" />
    <clipPath id="lp-stoma-clip"><circle cx={cx} cy={cy} r={r} /></clipPath>
    <g clipPath="url(#lp-stoma-clip)">
      <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill="#9ccf7c" />
      {[[-60, -50], [0, -70], [60, -46], [-70, 10], [70, 14], [-56, 64], [0, 76], [58, 64]].map(([dx, dy], i) => <path key={i} d={blobPath(cx + dx, cy + dy, 34, i + 20, 0.18)} fill="#b6dd95" stroke="#6ea653" strokeWidth="2" />)}
      {/* guard cells */}
      <g filter="url(#gk-shadow)">
        <path d={`M${cx} ${cy - 46}C${cx - bulge - 16} ${cy - 40} ${cx - bulge - 16} ${cy + 40} ${cx} ${cy + 46}C${cx - pore} ${cy + 22} ${cx - pore} ${cy - 22} ${cx} ${cy - 46}Z`} fill="#e9ef8a" stroke="#7e8e2c" strokeWidth="2.2" />
        <path d={`M${cx} ${cy - 46}C${cx + bulge + 16} ${cy - 40} ${cx + bulge + 16} ${cy + 40} ${cx} ${cy + 46}C${cx + pore} ${cy + 22} ${cx + pore} ${cy - 22} ${cx} ${cy - 46}Z`} fill="#e9ef8a" stroke="#7e8e2c" strokeWidth="2.2" />
        <path d={`M${cx} ${cy - 44}C${cx - pore} ${cy - 20} ${cx - pore} ${cy + 20} ${cx} ${cy + 44}C${cx + pore} ${cy + 20} ${cx + pore} ${cy - 20} ${cx} ${cy - 44}Z`} fill="#2f4a26" />
        {[[-1, -24], [-1, 0], [-1, 24], [1, -24], [1, 0], [1, 24]].map(([side, dy], i) => <ellipse key={i} cx={cx + side * (pore + bulge * 0.45)} cy={cy + dy} rx="4.5" ry="3" fill="#4f9a3f" />)}
      </g>
      {co2 && open > 0.4 && [0, 1, 2].map((i) => <circle key={i} cx={cx} cy={cy} r="4" fill="#8c8c8c" stroke="#fff" className="lp-co2in" style={{ animationDelay: `${i * 0.5}s` }} />)}
    </g>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="#5a5040" strokeWidth="4" />
    <text x={cx} y={cy + r + 22} textAnchor="middle" className="gk-scene-text lp-small">Leaf surface ×400</text>
  </g>;
}

const P_GOALS = [
  { id: 'destarch', label: 'Destarch the plant: put it in the dark cupboard' },
  { id: 'chlorophyll', label: 'After 2 hours of sun, iodine-test a leaf: starch only where it was green' },
  { id: 'co2', label: 'Activity 5.2: with KOH in the jar, show that no starch forms' },
  { id: 'stomata', label: 'Fill the guard cells with water to open the stoma' },
];

const POT_TABLE = { x: 380, y: 330 };
const POT_CUPBOARD = { x: 107, y: 404 };
const CUPBOARD = { x: 24, y: 120, w: 166, h: 300 };
const JAR = { x: 285, y: 100, w: 190, h: 230 };
const KOH_IN = { x: 432, y: 326 }; const KOH_HOME = { x: 520, y: 326 };
const IODINE_HOME = { x: 578, y: 300 };
const DROPPER_HOME = { x: 648, y: 196 };
const TILE = { x: 618, y: 248, w: 206, h: 84 };

function PhotosynthesisLevel({ nav, paused }) {
  const L = useLevel(P_GOALS);
  const [sun, setSun] = useState({ x: 480, y: 70 });
  const light = sunLight(sun.y);
  const [pot, setPot] = useState('table'); // 'table' | 'cupboard' | 'dragging'
  const [potDrag, setPotDrag] = useState(null);
  const [darkAnim, setDarkAnim] = useState(0); // seconds left of the "3 days" animation
  const [plant, setPlant] = useState({ destarched: false, hoursLight: 0, hoursWithCO2: 0 });
  const [koh, setKoh] = useState(false);
  const [kohDrag, setKohDrag] = useState(null);
  const [iodineDrag, setIodineDrag] = useState(null);
  const [test, setTest] = useState(null); // { green, pale, age }
  const [picked, setPicked] = useState([]);
  const [water, setWater] = useState(15);
  const [dropDrag, setDropDrag] = useState(null);
  const reduced = prefersReducedMotion();
  const open = stomatalOpening({ water, light });

  useGameLoop((dt) => {
    if (darkAnim > 0) {
      const left = darkAnim - dt;
      if (left <= 0) {
        setDarkAnim(0);
        setPlant({ destarched: true, hoursLight: 0, hoursWithCO2: 0 });
        L.complete('destarch');
        L.show('3 days in the dark: the starch is used up', { x: 107, y: 96, tone: 'good' });
      } else setDarkAnim(left);
    }
    if (pot === 'table' && light >= 50) {
      const h = dt * 0.9;
      setPlant((p) => ({ ...p, hoursLight: p.hoursLight + h, hoursWithCO2: p.hoursWithCO2 + (koh ? 0 : h) }));
    }
    setWater((w) => Math.max(0, w - dt * 3));
    if (test && test.age < 1.2) setTest((t) => t && { ...t, age: t.age + dt });
  }, true); // games keep running; the studio's play toggle starts paused

  useEffect(() => { if (open >= 0.75) L.complete('stomata'); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const putInCupboard = () => {
    setPot('cupboard'); setDarkAnim(reduced ? 0.01 : 1.8);
  };
  const putOnTable = () => { setPot('table'); if (light < 50) L.show('It is night: drag the sun up', { x: 380, y: 80, tone: 'info' }); };

  const potPos = pot === 'cupboard' ? POT_CUPBOARD : POT_TABLE;
  const { dragProps: potDragProps } = useDrag({
    disabled: darkAnim > 0,
    onStart: (p) => setPotDrag({ dx: potPos.x - p.x, dy: potPos.y - p.y, x: potPos.x, y: potPos.y }),
    onDrag: (p) => setPotDrag((d) => d && { ...d, x: p.x + d.dx, y: p.y + d.dy }),
    onDrop: (p) => {
      setPotDrag(null);
      if (inRect(p, CUPBOARD)) { if (pot !== 'cupboard') putInCupboard(); return; }
      if (inRect(p, { x: 250, y: 90, w: 300, h: 300 })) { if (pot !== 'table') putOnTable(); }
    },
  });

  const { dragProps: kohProps } = useDrag({
    onStart: (p) => setKohDrag(p), onDrag: (p) => setKohDrag(p),
    onDrop: (p) => {
      setKohDrag(null);
      const inJar = inRect(p, JAR);
      if (inJar && !koh) { setKoh(true); L.show('KOH absorbs CO₂ from the air in the jar', { x: 380, y: 80, tone: 'info' }); }
      if (!inJar && koh) setKoh(false);
    },
  });

  const doTest = (point) => {
    if (pot !== 'table') { L.show('Bring the plant out of the cupboard first', { x: point.x, y: point.y - 30, tone: 'bad' }); return; }
    const res = leafIodine(plant);
    const leafIndex = [0, 1, 2, 3, 4, 5].find((i) => !picked.includes(i));
    setPicked((list) => (list.length >= 5 ? [] : [...list, leafIndex]));
    setTest({ ...res, age: reduced ? 2 : 0 });
    const at = { x: TILE.x + TILE.w / 2, y: TILE.y - 26 };
    if (!res.valid) { L.show('Not destarched: old starch is still there', { ...at, tone: 'bad' }); return; }
    if (plant.hoursLight < SUN_HOURS_NEEDED) { L.show(`Only ${plant.hoursLight.toFixed(1)} h of sun: needs 2 h`, { ...at, tone: 'bad' }); return; }
    if (res.green === 'blue-black') { L.complete('chlorophyll'); L.show('Blue-black only where there is chlorophyll', { ...at, tone: 'good' }); return; }
    if (koh || plant.hoursWithCO2 < SUN_HOURS_NEEDED) { L.complete('co2'); L.show('No CO₂ (KOH took it): no starch made', { ...at, tone: 'good' }); }
  };
  const { dragProps: iodineProps } = useDrag({
    onStart: (p) => setIodineDrag(p), onDrag: (p) => setIodineDrag(p),
    onDrop: (p) => {
      setIodineDrag(null);
      const onPlant = pot === 'table' ? inRect(p, { x: 300, y: 130, w: 160, h: 200 }) : inRect(p, CUPBOARD);
      if (onPlant) doTest(p);
      else if (inRect(p, TILE)) L.show('Drop the iodine on a leaf of the plant', { x: p.x, y: p.y - 30, tone: 'info' });
    },
  });
  const { dragProps: dropProps } = useDrag({
    onStart: (p) => setDropDrag(p), onDrag: (p) => setDropDrag(p),
    onDrop: (p) => {
      setDropDrag(null);
      if (inCircle(p, { x: 745, y: 118 }, 90)) addWater();
    },
  });
  const addWater = () => {
    setWater((w) => Math.min(100, w + 40));
    if (light < 10) L.show('At night the plant keeps its stomata closed', { x: 745, y: 230, tone: 'info' });
    else L.show('Guard cells swell: the pore opens', { x: 720, y: 228, tone: 'good' });
  };

  const potShown = potDrag ? { x: potDrag.x, y: potDrag.y } : potPos;
  const potScale = potDrag ? 0.9 : pot === 'cupboard' ? 0.72 : 1;
  const kohPos = kohDrag || (koh ? KOH_IN : KOH_HOME);
  const iodinePos = iodineDrag || IODINE_HOME;
  const dropPos = dropDrag || DROPPER_HOME;
  const door = darkAnim > 0 ? 0 : 1; // 1 = open
  const tileGreen = test ? IODINE[test.green] : null;
  const tilePale = test ? IODINE[test.pale] : null;
  const revealR = test ? clamp(test.age / 1.1) * 130 : 0;

  return <GameStage {...stageProps(nav, L, { goals: P_GOALS })} theme="plant" title="Starch garden"
    instruction="Drag the pot, the KOH dish, the iodine dropper and the sun. A variegated leaf has green and non-green parts."
    rule="6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O  (chlorophyll, sunlight)"
    sceneLabel="A garden with a cupboard, a potted variegated plant under a bell jar, a KOH watch-glass, iodine and a white tile."
    tray={<>
      <ToolTile label={pot === 'cupboard' ? 'Pot to sun' : 'Pot to dark'} onUse={() => (pot === 'cupboard' ? putOnTable() : putInCupboard())} disabled={darkAnim > 0}
        icon={<svg viewBox="0 0 32 32"><path d="M7 14h18l-3 14H10z" fill="#c2673d" /><path d="M16 14V6M16 9c-5-4-9-1-9-1 4 4 9 1 9 1zM16 8c4-4 8-2 8-2-3 4-8 2-8 2z" stroke="#3f7d34" strokeWidth="2" fill="#6fb052" /></svg>} />
      <ToolTile label={koh ? 'Remove KOH' : 'KOH in jar'} active={koh} onUse={() => setKoh((v) => !v)}
        icon={<svg viewBox="0 0 32 32"><ellipse cx="16" cy="20" rx="12" ry="5" fill="#dfeff4" stroke="#7aa" strokeWidth="2" /><ellipse cx="16" cy="19" rx="8" ry="2.6" fill="#f4f4f4" /></svg>} />
      <ToolTile label="Iodine test" onUse={() => doTest({ x: 380, y: 200 })}
        icon={<svg viewBox="0 0 32 32"><path d="M12 4h8v6l3 4v14H9V14l3-4z" fill="#7a4a1c" /><rect x="12" y="2" width="8" height="4" rx="1" fill="#333" /></svg>} />
      <ToolTile label="Water guard cells" onUse={addWater}
        icon={<svg viewBox="0 0 32 32"><path d="M16 4C11 12 9 16 9 20a7 7 0 0014 0c0-4-2-8-7-16z" fill="#4c9cc4" /></svg>} />
    </>}>
    <Garden light={light} groundY={340} />
    <DraggableSun sun={sun} setSun={setSun} minX={200} maxX={560} />

    {/* cupboard */}
    <g filter="url(#gk-shadow)">
      <path d={`M${CUPBOARD.x - 8} ${CUPBOARD.y - 14}h${CUPBOARD.w + 16}v18h-${CUPBOARD.w + 16}z`} fill="#7a4b2a" />
      <rect x={CUPBOARD.x} y={CUPBOARD.y} width={CUPBOARD.w} height={CUPBOARD.h} rx="4" fill="#8a5a36" />
      <rect x={CUPBOARD.x + 10} y={CUPBOARD.y + 12} width={CUPBOARD.w - 20} height={CUPBOARD.h - 24} fill="#1d150f" />
      <rect x={CUPBOARD.x + 10} y={CUPBOARD.y + 12} width={CUPBOARD.w - 20} height={CUPBOARD.h - 24} fill="url(#gk-vignette)" opacity=".6" />
      <path d={`M${CUPBOARD.x + 10} ${CUPBOARD.y + 210}h${CUPBOARD.w - 20}`} stroke="#3a2818" strokeWidth="6" />
    </g>
    <text x={CUPBOARD.x + CUPBOARD.w / 2} y={CUPBOARD.y + 40} textAnchor="middle" className="gk-scene-text light lp-small">Dark cupboard</text>

    {/* table with glass plate */}
    <path d="M232 336h600v14H232z" fill="#9b6a3f" filter="url(#gk-shadow)" />
    <path d="M250 350h14v110h-14zM800 350h14v110h-14z" fill="#7a4f2c" />
    <path d="M290 330h180l6 6H284z" fill="#cfe6ef" opacity=".8" />

    {/* plant and pot */}
    <g transform={`translate(${potShown.x} ${potShown.y - 64 * potScale}) scale(${potScale})`} {...potDragProps} className="lp-pot" role="button" tabIndex={0} aria-label={pot === 'cupboard' ? 'Potted plant in the cupboard. Press Enter to move it to the sun.' : 'Potted variegated plant. Press Enter to put it in the dark cupboard.'}
      onKeyDown={keyActivate(() => (pot === 'cupboard' ? putOnTable() : putInCupboard()))}>
      <PottedPlant picked={pot === 'table' ? picked : []} dim={pot === 'cupboard' && !potDrag ? 0.45 : 0} />
    </g>
    {/* cupboard door */}
    <g transform={`translate(${CUPBOARD.x + CUPBOARD.w} ${CUPBOARD.y}) scale(${door ? -0.35 : 1} 1)`} pointerEvents="none" className="lp-door">
      <rect x={-CUPBOARD.w} y="0" width={CUPBOARD.w} height={CUPBOARD.h} rx="4" fill="#a06a40" stroke="#6e4524" strokeWidth="3" />
      <rect x={-CUPBOARD.w + 16} y="18" width={CUPBOARD.w - 32} height={CUPBOARD.h - 36} rx="4" fill="none" stroke="#7a4b2a" strokeWidth="3" />
      <circle cx={-CUPBOARD.w + 22} cy={CUPBOARD.h / 2} r="6" fill="#e7c26a" />
    </g>
    {darkAnim > 0 && <g pointerEvents="none">
      <rect x={CUPBOARD.x + 20} y={CUPBOARD.y + 110} width={CUPBOARD.w - 40} height="74" rx="10" fill="#fffaf0" stroke="#3b342a" strokeWidth="3" />
      <text x={CUPBOARD.x + CUPBOARD.w / 2} y={CUPBOARD.y + 140} textAnchor="middle" className="lp-calendar">Day {Math.min(3, 1 + Math.floor((1.8 - darkAnim) / 0.6))}</text>
      <text x={CUPBOARD.x + CUPBOARD.w / 2} y={CUPBOARD.y + 166} textAnchor="middle" className="gk-scene-text lp-small">in the dark</text>
    </g>}

    {/* bell jar */}
    <g pointerEvents="none">
      <path d={`M${JAR.x} ${JAR.y + JAR.h}V${JAR.y + 80}C${JAR.x} ${JAR.y - 10} ${JAR.x + JAR.w} ${JAR.y - 10} ${JAR.x + JAR.w} ${JAR.y + 80}V${JAR.y + JAR.h}`} fill="url(#gk-glass)" stroke="#9fc3cf" strokeWidth="3" />
      <path d={`M${JAR.x + 22} ${JAR.y + 200}V${JAR.y + 90}C${JAR.x + 22} ${JAR.y + 40} ${JAR.x + 50} ${JAR.y + 22} ${JAR.x + 70} ${JAR.y + 18}`} stroke="#fff" strokeWidth="5" fill="none" opacity=".55" strokeLinecap="round" />
      <path d={`M${JAR.x + JAR.w / 2 - 10} ${JAR.y + 14}c0-14 20-14 20 0`} stroke="#9fc3cf" strokeWidth="4" fill="none" />
    </g>
    {pot === 'table' && !potDrag && <g pointerEvents="none" transform={`translate(${POT_TABLE.x + 66} ${POT_TABLE.y - 120})`}>
      <rect x="-4" y="-16" width="70" height="24" rx="12" fill="#fffaf0" stroke="#e0a915" strokeWidth="2" />
      <circle cx="9" cy="-4" r="6" fill="#ffd84a" />
      <text x="20" y="1" className="lp-tag">{Math.min(9.9, plant.hoursLight).toFixed(1)} h</text>
    </g>}

    {/* KOH watch-glass */}
    <g transform={`translate(${kohPos.x} ${kohPos.y})`} {...kohProps} role="button" tabIndex={0} aria-label={koh ? 'Watch-glass with KOH inside the bell jar' : 'Watch-glass with potassium hydroxide'} onKeyDown={keyActivate(() => setKoh((v) => !v))}>
      <ellipse cx="0" cy="0" rx="26" ry="8" fill="url(#gk-glass)" stroke="#7fa9b6" strokeWidth="2" />
      <ellipse cx="0" cy="-1" rx="17" ry="4" fill="#f3f6f7" />
      <rect x="-14" y="-6" width="28" height="12" fill="transparent" />
    </g>
    {!kohDrag && <text x={kohPos.x} y={kohPos.y + 24} textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">KOH</text>}

    {/* iodine dropper bottle */}
    <g transform={`translate(${iodinePos.x} ${iodinePos.y})`} {...iodineProps} role="button" tabIndex={0} aria-label="Iodine solution dropper: drag onto a leaf" onKeyDown={keyActivate(() => doTest({ x: 380, y: 200 }))} filter="url(#gk-shadow)">
      <path d="M-14 8h28v28h-28z" fill="#7a4a1c" />
      <path d="M-14 8h28v28h-28z" fill="url(#gk-highlight)" />
      <path d="M-6-30h12v10l4 6v22h-20v-22l4-6z" fill="#3a2a1a" />
      <path d="M-2-46h4v18h-4z" fill="#e8e2d6" />
      <ellipse cx="0" cy="-48" rx="7" ry="5" fill="#2b2a26" />
      <rect x="-10" y="16" width="20" height="10" rx="2" fill="#f6efe0" />
    </g>
    {!iodineDrag && <text x={iodinePos.x} y={iodinePos.y + 54} textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">Iodine</text>}

    {/* white tile with the tested leaf */}
    <g pointerEvents="none">
      <rect x={TILE.x} y={TILE.y} width={TILE.w} height={TILE.h} rx="8" fill="#fbfbf7" stroke="#cfcab9" strokeWidth="2" filter="url(#gk-shadow)" />
      {!test && <text x={TILE.x + TILE.w / 2} y={TILE.y + 38} textAnchor="middle" className="lp-tile-hint">Tested leaf appears here</text>}
      {test && <>
        <VariegatedLeaf x={TILE.x + 26} y={TILE.y + 42} s={2.0} />
        <clipPath id="lp-reveal"><circle cx={TILE.x + 100} cy={TILE.y + 42} r={revealR} /></clipPath>
        <g clipPath="url(#lp-reveal)"><VariegatedLeaf x={TILE.x + 26} y={TILE.y + 42} s={2.0} green={tileGreen} pale={tilePale} /></g>
      </>}
    </g>
    {test && test.age >= 1 && <>
      <PartLabel x={TILE.x + 100} y={TILE.y + 42} tx={834} ty={TILE.y + 106} anchor="end" text={test.green === 'blue-black' ? 'Green part: blue-black = starch' : 'Green part: brown = no starch'} />
      <PartLabel x={TILE.x + 166} y={TILE.y + 40} tx={834} ty={TILE.y + 130} anchor="end" text="Non-green part: brown = no starch" />
    </>}

    {/* stomata zoom */}
    <StomaInset open={open} water={water} co2={!koh} />
    <g transform={`translate(${dropPos.x} ${dropPos.y})`} {...dropProps} role="button" tabIndex={0} aria-label="Water dropper: drag onto the guard cells" onKeyDown={keyActivate(addWater)} filter="url(#gk-shadow)">
      <path d="M-5-26h10v26l-5 10-5-10z" fill="url(#gk-glass)" stroke="#6b9fb4" strokeWidth="2" />
      <path d="M-4-8h8v8l-4 8-4-8z" fill="#4c9cc4" />
      <rect x="-7" y="-40" width="14" height="16" rx="6" fill="#d25a4a" />
    </g>
    {open >= 0.75 && <PartLabel x={745} y={118} tx={652} ty={36} text="Stomatal pore open" anchor="start" />}
    <SceneFeedback items={L.feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 3: Microscope feeding (Amoeba Fig 5.5, Paramoecium)          */
/* ------------------------------------------------------------------ */

const F_GOALS = [
  { id: 'engulf', label: 'Steer Amoeba: wrap pseudopodia round 3 food particles' },
  { id: 'digest', label: 'Watch a food vacuole digest its food' },
  { id: 'expel', label: 'Drag undigested waste out of the cell' },
  { id: 'cilia', label: 'Paramoecium: beat the cilia to sweep 3 particles into its mouth' },
];

const SCOPE = { x: 420, y: 235, r: 205 };
let foodSeq = 0;
const newFood = (rand = Math.random) => {
  const a = rand() * Math.PI * 2; const d = 60 + rand() * 140;
  foodSeq += 1;
  return { id: foodSeq, x: SCOPE.x + Math.cos(a) * d, y: SCOPE.y + Math.sin(a) * d * 0.85, kind: foodSeq % 3, vx: (rand() - 0.5) * 10, vy: (rand() - 0.5) * 10, rot: rand() * 180 };
};

function FoodParticle({ kind, x, y, rot = 0, s = 1 }) {
  if (kind === 0) return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><ellipse rx="9" ry="6" fill="#6fb052" stroke="#2f6b2a" strokeWidth="1.5" /><circle cx="-2" cy="-1" r="2" fill="#2f6b2a" /></g>;
  if (kind === 1) return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x="-10" y="-3.5" width="20" height="7" rx="3.5" fill="#b98a4a" stroke="#7a5524" strokeWidth="1.4" /></g>;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><circle r="6.5" fill="#d9b44a" stroke="#8e6d16" strokeWidth="1.4" /><circle cx="2" cy="-2" r="1.6" fill="#fff6c4" /></g>;
}

function amoebaPath(cx, cy, R, dir, reach, t) {
  const n = 28; let d = '';
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    let diff = Math.atan2(Math.sin(a - dir), Math.cos(a - dir));
    const pseudo = reach * Math.exp(-(diff * diff) / 0.18);
    const side = 0.35 * reach * Math.exp(-((Math.abs(diff) - 1.1) ** 2) / 0.08);
    const wob = 4 * Math.sin(a * 3 + t * 1.7) + 3 * Math.sin(a * 5 - t * 1.1);
    const r = R + pseudo + side + wob;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[i]; const p1 = pts[(i + 1) % n];
    const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    if (i === 0) { const pl = pts[n - 1]; d += `M${((pl[0] + p0[0]) / 2).toFixed(1)} ${((pl[1] + p0[1]) / 2).toFixed(1)}`; }
    d += `Q${p0[0].toFixed(1)} ${p0[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return `${d}Z`;
}

function FeedingLevel({ nav, paused }) {
  const L = useLevel(F_GOALS);
  const [organism, setOrganism] = useState('amoeba');
  const [world, setWorld] = useState(() => {
    let s = 7; const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    return { t: 0, amoeba: { x: 360, y: 250, dir: 0, reach: 0 }, target: { x: 360, y: 250 }, food: Array.from({ length: 7 }, () => newFood(rand)), vacuoles: [], engulfed: 0, swept: 0, beating: false, para: [] };
  });
  const firstPseudo = useRef(false);
  const [labels, setLabels] = useState({});
  const [wasteDrag, setWasteDrag] = useState(null);
  const wasteRef = useRef(null); wasteRef.current = wasteDrag;

  useEffect(() => { if (world.engulfed >= 3) L.complete('engulf'); }, [world.engulfed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (world.swept >= 3) L.complete('cilia'); }, [world.swept]); // eslint-disable-line react-hooks/exhaustive-deps

  useGameLoop((dt) => {
    setWorld((w) => {
      const t = w.t + dt;
      const food = w.food.map((f) => {
        let x = f.x + f.vx * dt; let y = f.y + f.vy * dt;
        if (Math.hypot(x - SCOPE.x, y - SCOPE.y) > SCOPE.r - 20) { x = f.x - f.vx * dt; y = f.y - f.vy * dt; return { ...f, x, y, vx: -f.vx, vy: -f.vy }; }
        return { ...f, x, y, rot: f.rot + dt * 20 };
      });
      if (organism === 'amoeba') {
        const a = { ...w.amoeba };
        const dx = w.target.x - a.x; const dy = w.target.y - a.y; const d = Math.hypot(dx, dy);
        const want = d > 30 ? Math.atan2(dy, dx) : a.dir;
        const diff = Math.atan2(Math.sin(want - a.dir), Math.cos(want - a.dir));
        a.dir += diff * Math.min(1, dt * 4);
        a.reach = lerp(a.reach, d > 30 ? Math.min(46, d * 0.4) : 6, Math.min(1, dt * 3));
        const sp = d > 30 ? 46 : 0;
        a.x += Math.cos(a.dir) * sp * dt * Math.min(1, d / 80); a.y += Math.sin(a.dir) * sp * dt * Math.min(1, d / 80);
        const off = Math.hypot(a.x - SCOPE.x, a.y - SCOPE.y);
        if (off > SCOPE.r - 70) { a.x = SCOPE.x + ((a.x - SCOPE.x) / off) * (SCOPE.r - 70); a.y = SCOPE.y + ((a.y - SCOPE.y) / off) * (SCOPE.r - 70); }
        // engulf: food touched by the leading pseudopodium
        const tip = { x: a.x + Math.cos(a.dir) * (40 + a.reach * 0.7), y: a.y + Math.sin(a.dir) * (40 + a.reach * 0.7) };
        let engulfed = w.engulfed; const vacuoles = [...w.vacuoles]; const remaining = [];
        for (const f of food) {
          if (dist(f, tip) < 30 || dist(f, a) < 48) {
            engulfed += 1;
            vacuoles.push({ id: f.id, kind: f.kind, ox: f.x - a.x, oy: f.y - a.y, age: 0, expelled: false });
          } else remaining.push(f);
        }
        while (remaining.length < 6) remaining.push(newFood());
        const aged = vacuoles.map((v) => {
          const age = v.age + dt;
          // vacuole drifts into the cytoplasm, waste drifts to the rear edge
          const targetR = vacuoleStage(age) === 'waste' ? 26 : 12;
          const r = Math.hypot(v.ox, v.oy) || 1;
          const k = lerp(r, targetR, Math.min(1, dt * 1.5)) / r;
          return { ...v, age, ox: v.ox * k, oy: v.oy * k };
        }).filter((v) => !v.expelled);
        return { ...w, t, amoeba: a, food: remaining, vacuoles: aged.slice(-6), engulfed };
      }
      // Paramoecium: cilia beating create a current that sweeps nearby food into the oral groove
      const mouth = { x: 432, y: 246 };
      let swept = w.swept; const remaining = [];
      const para = w.para.map((p) => ({ ...p, age: p.age + dt })).filter((p) => p.age < 6);
      for (const f of food) {
        const d = dist(f, mouth);
        if (w.beating && d < 170) {
          const pull = 90 * dt;
          const nx = f.x + ((mouth.x - f.x) / d) * pull; const ny = f.y + ((mouth.y - f.y) / d) * pull;
          if (d < 14) { swept += 1; para.push({ id: f.id, kind: f.kind, age: 0 }); continue; }
          remaining.push({ ...f, x: nx, y: ny });
        } else remaining.push(f);
      }
      while (remaining.length < 6) remaining.push(newFood());
      return { ...w, t, food: remaining, swept, para };
    });
  }, true); // games keep running; the studio's play toggle starts paused

  // reveal labels and goals as things happen
  useEffect(() => {
    if (organism !== 'amoeba') return;
    if (!firstPseudo.current && world.amoeba.reach > 25) { firstPseudo.current = true; setLabels((l) => ({ ...l, pseudo: true })); }
    if (world.vacuoles.some((v) => vacuoleStage(v.age) === 'digesting') && !labels.vacuole) setLabels((l) => ({ ...l, vacuole: true }));
    if (world.vacuoles.some((v) => vacuoleStage(v.age) === 'waste') && !labels.waste) {
      setLabels((l) => ({ ...l, waste: true })); L.complete('digest');
      L.show('Digested food diffused into the cytoplasm', { x: world.amoeba.x, y: world.amoeba.y - 90, tone: 'good' });
    }
  }, [world, organism]); // eslint-disable-line react-hooks/exhaustive-deps

  const steer = (event) => {
    if (organism !== 'amoeba') return;
    const p = svgPoint(sceneSvg(event.currentTarget), event.clientX, event.clientY);
    setWorld((w) => ({ ...w, target: p }));
  };
  const keys = (e) => {
    if (organism === 'paramoecium') { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setWorld((w) => ({ ...w, beating: true })); setTimeout(() => setWorld((w) => ({ ...w, beating: false })), 600); } return; }
    const step = { ArrowUp: [0, -40], ArrowDown: [0, 40], ArrowLeft: [-40, 0], ArrowRight: [40, 0] }[e.key];
    if (!step) return; e.preventDefault();
    setWorld((w) => ({ ...w, target: { x: w.amoeba.x + step[0] * 2, y: w.amoeba.y + step[1] * 2 } }));
  };
  const expel = (id, point) => {
    setWorld((w) => ({ ...w, vacuoles: w.vacuoles.map((v) => (v.id === id ? { ...v, expelled: true } : v)) }));
    L.complete('expel');
    L.show('Undigested material thrown out', { x: point.x, y: point.y - 30, tone: 'good' });
  };
  const wasteDragProps = useDrag({
    onStart: (p) => setWasteDrag((d) => d && { ...d, x: p.x, y: p.y }),
    onDrag: (p) => setWasteDrag((d) => d && { ...d, x: p.x, y: p.y }),
    onDrop: (p) => {
      const d = wasteRef.current; setWasteDrag(null);
      if (!d) return;
      if (dist(p, world.amoeba) > 62) expel(d.id, p);
      else L.show('Drag it right out of the cell', { x: p.x, y: p.y - 30, tone: 'info' });
    },
  });
  const a = world.amoeba;
  const firstWaste = world.vacuoles.find((v) => vacuoleStage(v.age) === 'waste');
  const switchOrganism = () => {
    setOrganism((o) => (o === 'amoeba' ? 'paramoecium' : 'amoeba'));
    setWorld((w) => ({ ...w, beating: false }));
  };

  return <GameStage {...stageProps(nav, L, { goals: F_GOALS })} theme="micro" title={organism === 'amoeba' ? 'Feed the Amoeba' : 'Feed the Paramoecium'}
    instruction={organism === 'amoeba' ? 'Move your pointer in the field: the Amoeba pushes out pseudopodia towards it. Arrow keys work too.' : 'Press and hold on the slide to beat the cilia (or press Space).'}
    rule="Complex food → food vacuole → simple substances diffuse into the cytoplasm"
    sceneLabel="A drop of pond water under the microscope with food particles."
    footer={<button type="button" className="gk-btn" onClick={switchOrganism}>{organism === 'amoeba' ? 'Switch to Paramoecium' : 'Back to Amoeba'}</button>}>
    <MicroscopeView cx={SCOPE.x} cy={SCOPE.y} r={SCOPE.r} label="× 400">
      <g onPointerMove={steer} onPointerDown={(e) => { steer(e); if (organism === 'paramoecium') setWorld((w) => ({ ...w, beating: true })); }}
        onPointerUp={() => setWorld((w) => ({ ...w, beating: false }))} onPointerLeave={() => setWorld((w) => ({ ...w, beating: false }))}
        tabIndex={0} role="application" aria-label={organism === 'amoeba' ? 'Steer the Amoeba with arrow keys' : 'Press Space to beat the cilia'} onKeyDown={keys} style={{ touchAction: 'none', outline: 'none' }}>
        <circle cx={SCOPE.x} cy={SCOPE.y} r={SCOPE.r} fill="transparent" />
        {[[300, 150, 30], [540, 330, 22], [500, 120, 16], [330, 360, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="#b9cfa4" strokeWidth="1.5" opacity=".7" />)}
        {world.food.map((f) => <FoodParticle key={f.id} {...f} s={1.5} />)}
        {organism === 'amoeba' ? <g>
          <path d={amoebaPath(a.x, a.y, 60, a.dir, a.reach, world.t)} fill="url(#gk-cell)" stroke="#6f8f55" strokeWidth="3" />
          <path d={amoebaPath(a.x, a.y, 48, a.dir, a.reach * 0.85, world.t + 0.3)} fill="#e8f2db" opacity=".55" />
          {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={a.x + Math.cos(i * 2.4) * (8 + (i % 5) * 7)} cy={a.y + Math.sin(i * 2.4) * (8 + (i % 5) * 7)} r="1.6" fill="#8aa870" />)}
          <ellipse cx={a.x - Math.cos(a.dir) * 16} cy={a.y - Math.sin(a.dir) * 16} rx="18" ry="14" fill="url(#gk-nucleus)" stroke="#4f3a78" strokeWidth="1.5" />
          <circle cx={a.x - Math.cos(a.dir + 1.2) * 30} cy={a.y - Math.sin(a.dir + 1.2) * 30} r="7" fill="#d9eef6" stroke="#7fb2c8" strokeWidth="1.5" />
          {world.vacuoles.map((v) => {
            const stage = vacuoleStage(v.age);
            const x = a.x + v.ox; const y = a.y + v.oy;
            const k = stage === 'digesting' ? 1 - (v.age - VACUOLE_TIMES.forming) / VACUOLE_TIMES.digesting : 1;
            if (stage === 'waste') {
              const pos = wasteDrag && wasteDrag.id === v.id ? wasteDrag : { x: x - Math.cos(a.dir) * 18, y: y - Math.sin(a.dir) * 18 };
              return <g key={v.id} transform={`translate(${pos.x} ${pos.y})`} {...wasteDragProps.dragProps}
                onPointerDownCapture={() => setWasteDrag({ id: v.id, x: pos.x, y: pos.y })} role="button" tabIndex={0} aria-label="Undigested waste. Press Enter to throw it out."
                onKeyDown={keyActivate(() => expel(v.id, pos))}>
                <circle r="16" fill="#fff" opacity=".01" />
                <circle r="9" fill="#c9b48c" stroke="#7a6440" strokeWidth="1.6" className="gk-pulse" />
                <circle cx="-2" cy="1" r="3" fill="#7a6440" />
              </g>;
            }
            return <g key={v.id} pointerEvents="none">
              <circle cx={x} cy={y} r={stage === 'forming' ? 16 - v.age * 3 : 13} fill="#eef6e4" stroke="#7d9a5f" strokeWidth="1.6" />
              <FoodParticle kind={v.kind} x={x} y={y} s={Math.max(0.25, k)} />
              {stage === 'digesting' && [0, 1, 2, 3].map((i) => <circle key={i} cx={x + Math.cos(i * 1.6 + v.age) * (14 + (1 - k) * 16)} cy={y + Math.sin(i * 1.6 + v.age) * (14 + (1 - k) * 16)} r="2" fill="#d9a53a" opacity={k} />)}
            </g>;
          })}
        </g> : <Paramoecium beating={world.beating} t={world.t} para={world.para} />}
      </g>
    </MicroscopeView>
    {organism === 'amoeba' ? <g>
          {labels.pseudo && <PartLabel x={a.x + Math.cos(a.dir) * (50 + a.reach)} y={a.y + Math.sin(a.dir) * (50 + a.reach)} tx={640} ty={70} text="Pseudopodium" />}
          {labels.vacuole && world.vacuoles[0] && <PartLabel x={a.x + world.vacuoles[0].ox} y={a.y + world.vacuoles[0].oy} tx={640} ty={110} text="Food vacuole" />}
          {firstWaste && <PartLabel x={a.x + firstWaste.ox} y={a.y + firstWaste.oy} tx={640} ty={150} text="Waste: drag it out" />}
          <PartLabel x={a.x - Math.cos(a.dir) * 16} y={a.y - Math.sin(a.dir) * 16} tx={180} ty={400} text="Nucleus" show={world.engulfed > 0} anchor="start" />
    </g> : <g>
      <PartLabel x={554} y={236} tx={650} ty={190} text="Cilia beat food in" />
      <PartLabel x={432} y={246} tx={650} ty={400} text="Oral groove (mouth)" />
    </g>}
    <g pointerEvents="none" transform="translate(40 40)">
      <rect width="150" height="54" rx="12" fill="#2b2a26" opacity=".85" />
      <text x="14" y="23" className="lp-hud-text">Food eaten</text>
      <text x="14" y="44" className="lp-hud-num">{organism === 'amoeba' ? world.engulfed : world.swept}</text>
    </g>
    <SceneFeedback items={L.feedback} />
  </GameStage>;
}

function Paramoecium({ beating, t, para }) {
  // slipper-shaped cell, cilia all round, oral groove leading to the mouth
  const outline = 'M300 238C300 196 360 176 430 182C500 188 552 212 552 240C552 270 500 296 430 298C360 300 300 280 300 238Z';
  const cilia = [];
  for (let i = 0; i < 46; i += 1) {
    const a = (i / 46) * Math.PI * 2;
    const x = 426 + Math.cos(a) * 126; const y = 240 + Math.sin(a) * 58;
    const nx = Math.cos(a); const ny = Math.sin(a) * 2.2; const nl = Math.hypot(nx, ny);
    const sweep = Math.sin(t * (beating ? 18 : 4) - i * 0.5) * (beating ? 0.9 : 0.35);
    const ang = Math.atan2(ny, nx) + sweep;
    cilia.push(<path key={i} d={`M${x} ${y}q${Math.cos(ang) * 8 - Math.sin(ang) * 3} ${Math.sin(ang) * 8 + Math.cos(ang) * 3} ${Math.cos(ang) * 14} ${Math.sin(ang) * 14}`} stroke="#6f8f55" strokeWidth="1.6" fill="none" strokeLinecap="round" />);
  }
  return <g pointerEvents="none">
    {cilia}
    <path d={outline} fill="url(#gk-cell)" stroke="#6f8f55" strokeWidth="3" />
    <path d="M330 236C350 210 400 200 432 214C452 224 448 240 432 246" fill="none" stroke="#7d9a5f" strokeWidth="9" opacity=".45" strokeLinecap="round" />
    <path d="M330 236C350 210 400 200 432 214C452 224 448 240 432 246" fill="none" stroke="#5c7a45" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="470" cy="250" rx="26" ry="15" fill="url(#gk-nucleus)" stroke="#4f3a78" strokeWidth="1.5" />
    <circle cx="350" cy="252" r="9" fill="#d9eef6" stroke="#7fb2c8" strokeWidth="1.5" />
    <circle cx="520" cy="236" r="9" fill="#d9eef6" stroke="#7fb2c8" strokeWidth="1.5" />
    {para.map((p, i) => {
      const k = clamp(1 - p.age / 6);
      return <g key={p.id}>
        <circle cx={440 + i * 6} cy={262 + (i % 2) * 8} r={10} fill="#eef6e4" stroke="#7d9a5f" strokeWidth="1.4" opacity={k} />
        <FoodParticle kind={p.kind} x={440 + i * 6} y={262 + (i % 2) * 8} s={0.3 + 0.6 * k} />
      </g>;
    })}
  </g>;
}

/* ------------------------------------------------------------------ */
/* Level 4: Digestion journey (Fig 5.6 alimentary canal)              */
/* ------------------------------------------------------------------ */

const G_GOALS = [
  { id: 'mouth', label: 'Mouth: give the food the juice that starts starch digestion' },
  { id: 'stomach', label: 'Stomach: start protein digestion' },
  { id: 'intestine', label: 'Small intestine: add the three juices in the right order' },
  { id: 'absorb', label: 'Absorb the food through the villi, then pass the waste out' },
];

const STOP_POS = {
  mouth: { x: 330, y: 74 }, oesophagus: { x: 316, y: 150 }, stomach: { x: 356, y: 250 },
  'small-intestine': { x: 300, y: 346 }, 'large-intestine': { x: 382, y: 352 }, anus: { x: 302, y: 440 },
};
const STOP_LABEL = { mouth: 'Mouth', oesophagus: 'Oesophagus', stomach: 'Stomach', 'small-intestine': 'Small intestine', 'large-intestine': 'Large intestine', anus: 'Anus' };

const JUICE_ART = {
  saliva: { x: 498, fill: '#cfe8f3', name: ['Saliva'] },
  gastric: { x: 566, fill: '#f2d36b', name: ['Gastric', 'juice'] },
  bile: { x: 634, fill: '#8fb43a', name: ['Bile'] },
  pancreatic: { x: 702, fill: '#f0b48c', name: ['Pancreatic', 'juice'] },
  intestinal: { x: 770, fill: '#f3c6cf', name: ['Intestinal', 'juice'] },
};
const BOTTLE_Y = 404;
const JUICE_TOAST = { saliva: 'Salivary amylase: starch → sugar', gastric: 'HCl + pepsin start protein digestion', bile: 'Bile: alkaline food, fat in small drops', pancreatic: 'Trypsin: proteins · lipase: fats', intestinal: 'Digestion complete: small molecules' };

function Bottle({ fill, glow }) {
  return <g>
    {glow && <ellipse cx="0" cy="0" rx="34" ry="44" fill="#ffd560" opacity=".45" className="gk-pulse" />}
    <path d="M-8-38h16v12c12 6 18 14 18 26v30c0 6-4 10-10 10h-32c-6 0-10-4-10-10V0c0-12 6-20 18-26z" fill="url(#gk-glass)" stroke="#5b7c88" strokeWidth="2" />
    <path d="M-23 4h46v26c0 5-3 8-8 8h-30c-5 0-8-3-8-8z" fill={fill} opacity=".9" />
    <path d="M-16 -8c-4 6-4 30 0 38" stroke="#fff" strokeWidth="4" opacity=".6" fill="none" strokeLinecap="round" />
    <rect x="-10" y="-48" width="20" height="12" rx="3" fill="#6b4a2f" />
  </g>;
}

function Hexagon({ x, y, r = 8, fill = '#7cc06a' }) {
  const d = Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${(x + r * Math.cos((i * Math.PI) / 3)).toFixed(1)} ${(y + r * Math.sin((i * Math.PI) / 3)).toFixed(1)}`).join('') + 'Z';
  return <path d={d} fill={fill} stroke="#2f6b2a" strokeWidth="1.4" />;
}

// Molecules in the food close-up: chains break into small units as each juice acts.
function FoodCloseUp({ food, cx, cy }) {
  const starchUnits = Array.from({ length: 8 }, (_, i) => i);
  const groups = { starch: [8], 'sugar-partly': [4, 2, 2], glucose: [1, 1, 1, 1, 1, 1, 1, 1] }[food.starch] || [8];
  const pGroups = { protein: [8], partly: [3, 3, 2], peptides: [2, 2, 2, 2], 'amino-acids': [1, 1, 1, 1, 1, 1, 1, 1] }[food.protein] || [8];
  const beadColours = ['#e0574a', '#e98b3a', '#c9468a', '#e0574a', '#7f62c4', '#e98b3a', '#c9468a', '#e0574a'];
  let idx = 0;
  const starch = groups.map((n, g) => {
    const gx = cx - 92 + g * (groups.length > 3 ? 23 : 62); const gy = cy - 58 + (groups.length > 3 ? (g % 2) * 14 : 0);
    return <g key={`s${g}`}>{Array.from({ length: n }, (_, i) => { idx += 1; return <Hexagon key={i} x={gx + i * 14} y={gy} r={7.5} fill={food.starch === 'starch' ? '#7cc06a' : '#a9dc8a'} />; })}</g>;
  });
  let b = 0;
  const protein = pGroups.map((n, g) => {
    const gx = cx - 92 + g * (pGroups.length > 4 ? 23 : pGroups.length === 4 ? 46 : 62); const gy = cy - 4 + (pGroups.length > 4 ? (g % 2) * 14 : 0);
    return <g key={`p${g}`}>{n > 1 && <path d={`M${gx} ${gy}h${(n - 1) * 13}`} stroke="#7a3b2a" strokeWidth="2" />}{Array.from({ length: n }, (_, i) => { b += 1; return <circle key={i} cx={gx + i * 13} cy={gy + (i % 2) * 3} r="6" fill={beadColours[(b - 1) % 8]} stroke="#6a2a20" strokeWidth="1.2" />; })}</g>;
  });
  let fat;
  if (food.fat === 'fat') fat = <g><ellipse cx={cx} cy={cy + 58} rx="44" ry="22" fill="#f7d65a" stroke="#c49a1c" strokeWidth="2" /><ellipse cx={cx - 14} cy={cy + 50} rx="14" ry="6" fill="#fff6c4" opacity=".8" /></g>;
  else if (food.fat === 'emulsified' || food.fat === 'partly') fat = <g>{Array.from({ length: food.fat === 'emulsified' ? 7 : 10 }, (_, i) => <circle key={i} cx={cx - 70 + i * (food.fat === 'emulsified' ? 23 : 16)} cy={cy + 56 + (i % 2) * 10} r={food.fat === 'emulsified' ? 9 : 6} fill="#f7d65a" stroke="#c49a1c" strokeWidth="1.4" />)}</g>;
  else fat = <g>{Array.from({ length: 5 }, (_, i) => { const x = cx - 80 + i * 36; const y = cy + 56; return <g key={i}><rect x={x} y={y - 9} width="5" height="18" rx="2" fill="#e0a915" /><path d={`M${x + 5} ${y - 7}h18M${x + 5} ${y}h18M${x + 5} ${y + 7}h18`} stroke="#c49a1c" strokeWidth="2" /></g>; })}</g>;
  const mediumColour = { neutral: '#7cc06a', acidic: '#e0574a', alkaline: '#4f8fbf' }[food.medium];
  return <g>
    {starch}{protein}{fat}
    <text x={cx - 80} y={cy - 74} className="lp-mol">{food.starch === 'glucose' ? 'glucose' : food.starch === 'starch' ? 'starch' : 'starch → sugar'}</text>
    <text x={cx - 92} y={cy - 20} className="lp-mol">{food.protein === 'amino-acids' ? 'amino acids' : 'protein'}</text>
    <text x={cx} y={cy + 98} className="lp-mol" textAnchor="middle">{food.fat === 'fatty-acids' ? 'fatty acids + glycerol' : food.fat === 'fat' ? 'fat' : 'fat droplets'}</text>
    <g transform={`translate(${cx - 34} ${cy - 110})`}><rect width="68" height="18" rx="9" fill={mediumColour} /><text x="34" y="13" textAnchor="middle" className="lp-ph">{food.medium}</text></g>
  </g>;
}

function Villi({ cx, cy, absorbing }) {
  return <g>
    <rect x={cx - 130} y={cy + 30} width="260" height="100" fill="#e9a08f" />
    {[-96, -48, 0, 48, 96].map((dx) => <g key={dx}>
      <path d={`M${cx + dx - 18} ${cy + 46}C${cx + dx - 20} ${cy - 20} ${cx + dx - 12} ${cy - 40} ${cx + dx} ${cy - 40}C${cx + dx + 12} ${cy - 40} ${cx + dx + 20} ${cy - 20} ${cx + dx + 18} ${cy + 46}`} fill="url(#gk-organ-pink)" stroke="#b8675f" strokeWidth="2" />
      <path d={`M${cx + dx - 7} ${cy + 46}V${cy - 20}Q${cx + dx} ${cy - 32} ${cx + dx + 7} ${cy - 20}V${cy + 46}`} stroke="#c8362f" strokeWidth="2.4" fill="none" />
      <path d={`M${cx + dx} ${cy + 46}V${cy - 26}`} stroke="#f3e3a0" strokeWidth="2" />
      {absorbing && <circle cx={cx + dx} cy={cy - 50} r="4" fill="#a9dc8a" className="lp-absorb" />}
    </g>)}
  </g>;
}

function DigestionLevel({ nav }) {
  const L = useLevel(G_GOALS);
  const [food, setFood] = useState(initialFood);
  const [bolusDrag, setBolusDrag] = useState(null);
  const [juiceDrag, setJuiceDrag] = useState(null); // { id, x, y }
  const [selected, setSelected] = useState(null);
  const [splash, setSplash] = useState(0);
  const [labels, setLabels] = useState(() => new Set(['mouth']));
  const [cluster, setCluster] = useState(null);
  const reveal = (...names) => setLabels((s) => { const n = new Set(s); names.forEach((x) => n.add(x)); return n; });
  const pos = STOP_POS[food.stop];
  const CU = { x: 650, y: 184, r: 118 };
  const villiMode = food.stop === 'small-intestine' && food.applied.length === 3 && !food.absorbed;

  const pour = (id) => {
    const res = applyJuice(food, id);
    if (!res.ok) { L.show(res.reason, { x: pos.x + 40, y: pos.y - 34, tone: 'bad' }); return; }
    setFood(res.food); setSplash((v) => v + 1); setSelected(null);
    L.show(JUICE_TOAST[id], { x: pos.x + 40, y: pos.y - 34, tone: 'good' });
    if (id === 'saliva') L.complete('mouth');
    if (id === 'gastric') L.complete('stomach');
    if (id === 'bile') reveal('liver');
    if (id === 'pancreatic') reveal('pancreas');
    if (id === 'intestinal') L.complete('intestine');
  };
  const advance = () => {
    const res = moveFood(food);
    if (!res.ok) { L.show(res.reason, { x: pos.x + 40, y: pos.y - 34, tone: 'bad' }); return; }
    setFood(res.food); reveal(res.food.stop);
    if (res.food.stop === 'large-intestine') L.show('Water is absorbed here', { x: STOP_POS['large-intestine'].x, y: STOP_POS['large-intestine'].y - 34, tone: 'info' });
    if (res.food.stop === 'anus') { L.complete('absorb'); L.show('Waste leaves through the anus', { x: 302, y: 400, tone: 'good' }); }
  };
  const absorb = () => {
    const res = absorbInVilli(food);
    if (!res.ok) { L.show(res.reason, { x: CU.x, y: CU.y - 90, tone: 'bad' }); return; }
    setFood(res.food);
    L.show('Villi absorb the small molecules into blood', { x: CU.x, y: CU.y - 100, tone: 'good' });
  };

  const { dragProps: bolusProps } = useDrag({
    onStart: (p) => setBolusDrag(p), onDrag: (p) => setBolusDrag(p),
    onDrop: (p) => {
      setBolusDrag(null);
      const index = CANAL_STOPS.indexOf(food.stop);
      const next = CANAL_STOPS[index + 1];
      if (next && dist(p, STOP_POS[next]) < 60) advance();
      else if (dist(p, pos) > 40) L.show('Follow the canal to the next organ', { x: p.x, y: p.y - 30, tone: 'info' });
    },
  });
  const juiceDragProps = useDrag({
    onDrag: (p) => setJuiceDrag((d) => d && { ...d, x: p.x, y: p.y }),
    onDrop: (p) => {
      const d = juiceDragRef.current; setJuiceDrag(null);
      if (!d) return;
      if (dist(p, pos) < 70) pour(d.id);
      else L.show('Drop the juice on the food', { x: p.x, y: p.y - 40, tone: 'info' });
    },
  });
  const juiceDragRef = useRef(null); juiceDragRef.current = juiceDrag;
  const { dragProps: clusterProps } = useDrag({
    onStart: (p) => setCluster(p), onDrag: (p) => setCluster(p),
    onDrop: (p) => { setCluster(null); if (p.y > CU.y - 10) absorb(); else L.show('Drag the molecules into the villi', { x: CU.x, y: CU.y - 100, tone: 'info' }); },
  });

  const bolus = bolusDrag || pos;
  const showLabel = (name) => labels.has(name);
  const stopIndex = CANAL_STOPS.indexOf(food.stop);
  const nextStop = CANAL_STOPS[stopIndex + 1];
  const ready = food.stop !== 'anus' && moveFood(food).ok;

  return <GameStage {...stageProps(nav, L, { goals: G_GOALS })} theme="body" title="Digestion journey"
    instruction="Drag a juice bottle onto the food. When the organ has done its work, drag the food on down the canal."
    rule="Starch → glucose · Protein → amino acids · Fat → fatty acids + glycerol"
    sceneLabel="The human alimentary canal with the food, a food close-up and five digestive juices."
    tray={Object.keys(JUICES).map((id) => <ToolTile key={id} label={JUICES[id].name} active={selected === id}
      onUse={() => (selected === id ? pour(id) : setSelected(id))} hint={`${JUICES[id].name}: select, then click the food`}
      icon={<svg viewBox="0 0 32 32"><path d="M13 3h6v5c5 2 7 5 7 10v9c0 2-1 3-3 3H9c-2 0-3-1-3-3v-9c0-5 2-8 7-10z" fill={JUICE_ART[id].fill} stroke="#5b7c88" strokeWidth="1.6" /></svg>} />)}
    footer={<button type="button" className="gk-btn" onClick={advance} disabled={food.stop === 'anus'}>Move food to {nextStop ? STOP_LABEL[nextStop].toLowerCase() : 'the end'}</button>}>
    <TissueBackdrop tint="#f6e3d6" />
    {/* body outline */}
    <path d="M270 60C268 22 292 6 314 8C340 10 356 30 356 50L366 64L356 68C356 80 350 92 336 96L330 112H290L288 96C276 88 270 76 270 60Z" fill="#f2c7a5" stroke="#c48d6a" strokeWidth="3" />
    <path d="M290 112C270 128 230 132 200 146C178 158 176 200 180 260C184 330 196 420 200 470H404C408 420 420 330 424 260C428 200 426 158 404 146C374 132 334 128 330 112Z" fill="#f2c7a5" stroke="#c48d6a" strokeWidth="3" filter="url(#gk-shadow)" />
    <path d="M196 170C200 300 210 400 214 470M408 170C404 300 394 400 390 470" stroke="#e5b28f" strokeWidth="10" opacity=".5" fill="none" />
    {/* mouth cavity and tongue */}
    <path d="M296 66C306 58 332 58 350 66C344 82 314 86 296 78Z" fill="#9b3c3f" />
    <path d="M300 76C312 68 330 68 344 72C334 80 312 82 300 76Z" fill="#e57e86" />
    {/* diaphragm */}
    <path d="M186 214C236 186 366 186 418 214" stroke="url(#gk-muscle)" strokeWidth="9" fill="none" strokeLinecap="round" />
    {/* oesophagus */}
    <path d="M314 84C310 120 314 170 320 200" stroke="#c9705f" strokeWidth="16" fill="none" strokeLinecap="round" />
    <path d="M314 84C310 120 314 170 320 200" stroke="#eba08e" strokeWidth="9" fill="none" strokeLinecap="round" />
    {/* liver and gall bladder */}
    <path d="M196 214C230 198 300 202 324 214C320 236 298 250 262 256C236 260 206 252 196 240Z" fill="url(#gk-liver)" filter="url(#gk-shadow)" />
    <Gloss d="M196 214C230 198 300 202 324 214C320 236 298 250 262 256C236 260 206 252 196 240Z" opacity=".5" />
    <ellipse cx="266" cy="258" rx="11" ry="8" fill="#6f9a2a" stroke="#4a6b18" strokeWidth="1.5" />
    {/* large intestine (behind small intestine) */}
    <path d="M244 402C224 402 218 384 220 362L222 314C222 300 236 296 250 298L362 298C376 298 382 306 382 320L382 384C382 404 362 412 330 416C314 420 304 428 302 442" stroke="#b86a58" strokeWidth="24" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M244 402C224 402 218 384 220 362L222 314C222 300 236 296 250 298L362 298C376 298 382 306 382 320L382 384C382 404 362 412 330 416C314 420 304 428 302 442" stroke="#e39a84" strokeWidth="18" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M244 402C224 402 218 384 220 362L222 314C222 300 236 296 250 298L362 298C376 298 382 306 382 320L382 384C382 404 362 412 330 416" stroke="#b86a58" strokeWidth="18" fill="none" strokeDasharray="1.5 13" opacity=".7" />
    <path d="M232 404c-6 10-4 20 4 24" stroke="#c9705f" strokeWidth="6" fill="none" strokeLinecap="round" />
    {/* stomach */}
    <path d="M318 196C342 190 384 200 396 228C406 256 386 286 350 294C328 298 310 290 298 278C312 272 330 266 338 254C346 240 334 224 318 222Z" fill="url(#gk-organ-pink)" stroke="#a9554b" strokeWidth="2.5" filter="url(#gk-shadow)" />
    <path d="M330 214C356 214 378 230 380 254M322 230C342 232 360 248 358 270" stroke="#c97a70" strokeWidth="2" fill="none" opacity=".6" />
    <Gloss d="M318 196C342 190 384 200 396 228C406 256 386 286 350 294C328 298 310 290 298 278C312 272 330 266 338 254C346 240 334 224 318 222Z" opacity=".55" />
    {/* pancreas */}
    <path d="M262 282C290 272 334 286 356 296C342 306 300 304 266 294Z" fill="#f2c08f" stroke="#c48a55" strokeWidth="1.8" />
    {/* small intestine */}
    <path d="M300 280C270 290 252 302 256 316C260 330 346 320 350 334C354 348 262 344 260 358C258 372 348 368 350 382C352 394 300 398 248 400" stroke="#b8675f" strokeWidth="15" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M300 280C270 290 252 302 256 316C260 330 346 320 350 334C354 348 262 344 260 358C258 372 348 368 350 382C352 394 300 398 248 400" stroke="#f1b2a4" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* anus */}
    <circle cx="302" cy="446" r="5" fill="#8f4a3e" />

    {/* organ labels revealed as the food visits */}
    <PartLabel show={showLabel('mouth')} x={336} y={70} tx={400} ty={40} text="Mouth" />
    <PartLabel show={showLabel('oesophagus')} x={316} y={150} tx={400} ty={150} text="Oesophagus" />
    <PartLabel show={showLabel('stomach')} x={380} y={236} tx={436} ty={212} text="Stomach" />
    <PartLabel show={showLabel('liver')} x={222} y={226} tx={170} ty={190} text="Liver (bile)" anchor="end" />
    <PartLabel show={showLabel('pancreas')} x={270} y={288} tx={170} ty={276} text="Pancreas" anchor="end" />
    <PartLabel show={showLabel('small-intestine')} x={256} y={316} tx={170} ty={330} text="Small intestine" anchor="end" />
    <PartLabel show={showLabel('large-intestine')} x={382} y={352} tx={436} ty={350} text="Large intestine" />
    <PartLabel show={showLabel('anus')} x={302} y={446} tx={170} ty={440} text="Anus" anchor="end" />

    {/* next stop marker */}
    {ready && nextStop && <circle cx={STOP_POS[nextStop].x} cy={STOP_POS[nextStop].y} r="18" fill="none" stroke="#f2b632" strokeWidth="3" strokeDasharray="5 4" className="gk-pulse" pointerEvents="none" />}
    {food.stop === 'oesophagus' && <g pointerEvents="none">{[0, 1].map((i) => <ellipse key={i} cx={316} cy={124 + i * 52} rx="14" ry="5" fill="none" stroke="#a9554b" strokeWidth="3" className="lp-peristalsis" style={{ animationDelay: `${i * 0.5}s` }} />)}</g>}

    {/* the food bolus */}
    <g transform={`translate(${bolus.x} ${bolus.y})`} {...bolusProps} role="button" tabIndex={0} aria-label={`Food in the ${STOP_LABEL[food.stop]}. Press Enter to move it on, or apply the selected juice.`}
      onClick={() => selected && pour(selected)} onKeyDown={keyActivate(() => (selected ? pour(selected) : advance()))} filter="url(#gk-shadow)">
      <circle r="22" fill="#fff" opacity=".01" />
      <path d={blobPath(0, 0, 13, 3, 0.18)} fill={food.absorbed ? '#a07a4a' : '#d9a85a'} stroke="#8a5d24" strokeWidth="2" />
      {!food.absorbed && <><circle cx="-4" cy="-3" r="2.6" fill="#7cc06a" /><circle cx="4" cy="2" r="2.4" fill="#e0574a" /><circle cx="1" cy="-6" r="2" fill="#f7d65a" /></>}
      <circle key={splash} r="13" fill="none" stroke="#4f8fbf" strokeWidth="3" className={splash ? 'lp-splash' : ''} opacity="0" />
    </g>
    {food.stop === 'large-intestine' && <g pointerEvents="none">{[0, 1, 2].map((i) => <g key={i} transform={`translate(${382 + (i - 1) * 12} ${352})`}><path d="M0-6C-4 0-5 3-5 5a5 5 0 0010 0c0-2-1-5-5-11z" fill="#4c9cc4" className="lp-water-out" style={{ animationDelay: `${i * 0.4}s` }} /></g>)}</g>}

    {/* close-up */}
    <g>
      <circle cx={CU.x} cy={CU.y} r={CU.r + 6} fill="#3b342a" />
      <circle cx={CU.x} cy={CU.y} r={CU.r} fill={villiMode || food.absorbed ? '#f7dcd2' : '#fdf3e4'} />
      <clipPath id="lp-cu-clip"><circle cx={CU.x} cy={CU.y} r={CU.r} /></clipPath>
      <g clipPath="url(#lp-cu-clip)">
        {villiMode ? <>
          <Villi cx={CU.x} cy={CU.y + 20} absorbing={false} />
          <g transform={cluster ? `translate(${cluster.x - CU.x} ${cluster.y - (CU.y - 64)})` : ''} {...clusterProps} role="button" tabIndex={0} aria-label="Digested molecules: drag into the villi" onKeyDown={keyActivate(absorb)}>
            <rect x={CU.x - 70} y={CU.y - 96} width="140" height="64" rx="20" fill="#fff" opacity=".01" />
            {Array.from({ length: 12 }, (_, i) => {
              const x = CU.x - 56 + (i % 6) * 22; const y = CU.y - 80 + Math.floor(i / 6) * 24;
              return i % 3 === 0 ? <Hexagon key={i} x={x} y={y} r={7} fill="#a9dc8a" /> : i % 3 === 1 ? <circle key={i} cx={x} cy={y} r="6" fill="#e98b3a" stroke="#6a2a20" /> : <rect key={i} x={x - 3} y={y - 8} width="5" height="16" rx="2" fill="#e0a915" />;
            })}
          </g>
        </> : food.absorbed ? <>
          <Villi cx={CU.x} cy={CU.y + 20} absorbing />
          {food.stop === 'large-intestine' || food.stop === 'anus' ? <text x={CU.x} y={CU.y - 60} textAnchor="middle" className="lp-mol">{food.stop === 'anus' ? 'Undigested waste removed' : 'Water absorbed from waste'}</text> : <text x={CU.x} y={CU.y - 60} textAnchor="middle" className="lp-mol">Absorbed into the blood</text>}
        </> : <FoodCloseUp food={food} cx={CU.x} cy={CU.y} />}
      </g>
      <text x={CU.x} y={CU.y - CU.r - 14} textAnchor="middle" className="gk-scene-text lp-small">{villiMode || food.absorbed ? 'Villi in the small intestine' : `Food close-up · ${STOP_LABEL[food.stop]}`}</text>
    </g>

    {/* juice shelf */}
    <path d="M470 452h360v10H470z" fill="#9b6a3f" />
    {Object.keys(JUICE_ART).map((id) => {
      const art = JUICE_ART[id];
      const dragging = juiceDrag && juiceDrag.id === id;
      const x = dragging ? juiceDrag.x : art.x; const y = dragging ? juiceDrag.y : BOTTLE_Y;
      return <g key={id}>
        <g transform={`translate(${x} ${y})`} {...juiceDragProps.dragProps} onPointerDownCapture={() => setJuiceDrag({ id, x: art.x, y: BOTTLE_Y })} role="button" tabIndex={0} aria-label={`${JUICES[id].name} from the ${JUICES[id].source.toLowerCase()}`}
          onKeyDown={keyActivate(() => pour(id))} filter="url(#gk-shadow)" className={food.applied.includes(id) ? 'lp-used' : ''}>
          <Bottle fill={art.fill} glow={selected === id} />
        </g>
        {!dragging && art.name.map((line, i) => <text key={i} x={art.x} y={BOTTLE_Y - 62 + i * 14} textAnchor="middle" className="lp-bottle-label" pointerEvents="none">{line}</text>)}
      </g>;
    })}
    <SceneFeedback items={L.feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 5: Energy from glucose (Fig 5.8, Fig 5.9, Activities 5.4 5.5) */
/* ------------------------------------------------------------------ */

const R_GOALS = [
  { id: 'glucose', label: 'Drag glucose into the cytoplasm to split it into pyruvate' },
  { id: 'breathe', label: 'Pull the diaphragm down to breathe in oxygen' },
  { id: 'compare', label: 'Send pyruvate to the yeast, the sprinting muscle and the mitochondria' },
  { id: 'lime', label: 'Turn the lime water milky with CO₂ from the yeast' },
];

const CELL = { x: 420, y: 252 };
const MITO = { x: 470, y: 330 };
const YEAST = { x: 650, y: 150 };
const MUSCLE = { x: 712, y: 360 };
const DIA_TOP = 300; const DIA_DROP = 40;

function Triangle3C({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0-12L11 8H-11Z" fill="#f2a33a" stroke="#a5621a" strokeWidth="1.8" strokeLinejoin="round" />
    <text y="5" textAnchor="middle" className="lp-mini">3C</text>
  </g>;
}

function RespirationLevel({ nav, paused }) {
  const L = useLevel(R_GOALS);
  const [drop, setDrop] = useState(0);
  const [holding, setHolding] = useState(false);
  const [oxygen, setOxygen] = useState(0);
  const [glucoseDrag, setGlucoseDrag] = useState(null);
  const [pyruvates, setPyruvates] = useState([]);
  const [pyrDrag, setPyrDrag] = useState(null);
  const [energy, setEnergy] = useState({ yeast: 0, muscle: 0, aerobic: 0 });
  const [lime, setLime] = useState(0);
  const [bubbles, setBubbles] = useState(0);
  const [used, setUsed] = useState(() => new Set());
  const [cramp, setCramp] = useState(0);
  const [splitFx, setSplitFx] = useState(null);
  const deepRef = useRef(false);
  const pyrRef = useRef(null); pyrRef.current = pyrDrag;

  useGameLoop((dt) => {
    if (!holding && drop > 0) setDrop((d) => Math.max(0, d - dt * 1.4));
    if (cramp > 0) setCramp((c) => Math.max(0, c - dt));
  }, true); // games keep running; the studio's play toggle starts paused

  const { dragProps: diaProps } = useDrag({
    onStart: () => setHolding(true),
    onDrag: (p) => {
      const d = clamp((p.y - DIA_TOP) / DIA_DROP);
      setDrop(d);
      if (d > 0.8 && !deepRef.current) {
        deepRef.current = true;
        setOxygen((o) => Math.min(100, o + 40));
        L.complete('breathe');
        L.show('Air rushes in: alveoli fill with oxygen', { x: 135, y: 30, tone: 'good' });
      }
    },
    onDrop: () => { setHolding(false); deepRef.current = false; },
  });
  const breatheKey = () => {
    setDrop(1); setOxygen((o) => Math.min(100, o + 40)); L.complete('breathe');
    L.show('Air rushes in: alveoli fill with oxygen', { x: 135, y: 30, tone: 'good' });
  };

  const insideCell = (p) => ((p.x - CELL.x) / 142) ** 2 + ((p.y - CELL.y) / 172) ** 2 < 1;
  const splitGlucose = (p) => {
    const id = Date.now();
    setPyruvates((list) => [...list, { id, x: p.x - 18, y: p.y }, { id: id + 1, x: p.x + 18, y: p.y + 6 }].slice(-6));
    setSplitFx({ x: p.x, y: p.y, k: Date.now() });
    L.complete('glucose');
    L.show('Glucose (6C) → 2 pyruvate (3C)', { x: p.x, y: p.y - 40, tone: 'good' });
  };
  const { dragProps: glucoseProps } = useDrag({
    onStart: (p) => setGlucoseDrag(p), onDrag: (p) => setGlucoseDrag(p),
    onDrop: (p) => {
      setGlucoseDrag(null);
      if (insideCell(p) && !inCircle(p, MITO, 50)) splitGlucose(p);
      else if (inCircle(p, MITO, 50)) L.show('Glucose is split first, in the cytoplasm', { x: p.x, y: p.y - 40, tone: 'bad' });
      else L.show('Drop the glucose inside the cell', { x: p.x, y: p.y - 40, tone: 'info' });
    },
  });

  const send = (dest, pyr) => {
    const res = respire(dest, { oxygen });
    const at = dest === 'aerobic' ? MITO : dest === 'yeast' ? YEAST : MUSCLE;
    if (!res.ok) { L.show(res.reason, { x: at.x, y: at.y - 60, tone: 'bad' }); return false; }
    setPyruvates((list) => list.filter((p) => p.id !== pyr.id));
    setEnergy((e) => ({ ...e, [dest]: e[dest] + res.energy }));
    if (dest === 'aerobic') setOxygen((o) => Math.max(0, o - 25));
    if (dest === 'yeast') { setBubbles((b) => b + 1); const n = Math.min(1, lime + 0.55); setLime(n); if (n >= 1) setTimeout(() => { L.complete('lime'); L.show('CO₂ turns lime water milky', { x: 760, y: 40, tone: 'good' }); }, 900); }
    if (dest === 'muscle') setCramp(2);
    const msg = { yeast: 'Ethanol + CO₂: a little energy', muscle: 'Lactic acid: cramp! A little energy', aerobic: 'CO₂ + water: a lot of energy!' }[dest];
    L.show(msg, { x: at.x, y: at.y - 60, tone: 'good' });
    const nextUsed = new Set(used).add(dest); setUsed(nextUsed); if (nextUsed.size === 3) L.complete('compare');
    return true;
  };
  const pyrDragProps = useDrag({
    onDrag: (p) => setPyrDrag((d) => d && { ...d, x: p.x, y: p.y }),
    onDrop: (p) => {
      const d = pyrRef.current; setPyrDrag(null);
      if (!d) return;
      if (inCircle(p, MITO, 60)) send('aerobic', d);
      else if (inRect(p, { x: 590, y: 50, w: 130, h: 180 })) send('yeast', d);
      else if (inRect(p, { x: 600, y: 290, w: 230, h: 140 })) send('muscle', d);
      else if (!insideCell(p)) L.show('Drop it on yeast, muscle or mitochondrion', { x: p.x, y: p.y - 40, tone: 'info' });
      else setPyruvates((list) => list.map((q) => (q.id === d.id ? { ...q, x: p.x, y: p.y } : q)));
    },
  });
  const firstPyr = pyruvates[0];
  const keySend = (dest) => { if (firstPyr) send(dest, firstPyr); else L.show('Split a glucose first', { x: CELL.x, y: 80, tone: 'info' }); };

  const lungScale = 0.86 + 0.22 * drop;
  const diaY = DIA_TOP + DIA_DROP * drop;
  const ENERGY_MAX = 40;

  return <GameStage {...stageProps(nav, L, { goals: R_GOALS })} theme="body" title="Energy from glucose"
    instruction="Breathe with the diaphragm, split glucose in the cell, then drag each pyruvate to where it is broken down."
    rule="Glucose → pyruvate → no O₂: ethanol + CO₂ · less O₂: lactic acid · O₂: CO₂ + H₂O"
    sceneLabel="Lungs with a diaphragm, a body cell with a mitochondrion, a yeast flask with lime water and a sprinter's leg muscle."
    tray={<>
      <ToolTile label="Breathe in" onUse={breatheKey} icon={<svg viewBox="0 0 32 32"><path d="M15 4v10c-6-2-11 3-11 10 0 4 3 5 5 4 4-2 6-6 6-10M17 4v10c6-2 11 3 11 10 0 4-3 5-5 4-4-2-6-6-6-10" fill="#e39b93" stroke="#b8675f" strokeWidth="1.6" /></svg>} />
      <ToolTile label="Split glucose" onUse={() => splitGlucose({ x: 380, y: 230 })} icon={<svg viewBox="0 0 32 32"><path d="M16 4l10 6v12l-10 6-10-6V10z" fill="#f7f0c8" stroke="#a58a1a" strokeWidth="2" /></svg>} />
      <ToolTile label="To yeast" onUse={() => keySend('yeast')} disabled={!firstPyr} icon={<svg viewBox="0 0 32 32"><path d="M12 4h8v8l7 14c1 2 0 3-2 3H7c-2 0-3-1-2-3l7-14z" fill="#f2e3b0" stroke="#8a7a40" strokeWidth="1.6" /></svg>} />
      <ToolTile label="To muscle" onUse={() => keySend('muscle')} disabled={!firstPyr} icon={<svg viewBox="0 0 32 32"><path d="M4 16C8 8 24 8 28 16 24 24 8 24 4 16z" fill="#c8443d" /></svg>} />
      <ToolTile label="To mitochondria" onUse={() => keySend('aerobic')} disabled={!firstPyr} icon={<svg viewBox="0 0 32 32"><ellipse cx="16" cy="16" rx="13" ry="8" fill="#e98b6a" stroke="#9a4a2a" strokeWidth="1.6" /><path d="M7 16q3-5 5 0t5 0 5 0 4 0" stroke="#9a4a2a" strokeWidth="1.6" fill="none" /></svg>} />
    </>}>
    <TissueBackdrop tint="#f4dcd0" />

    {/* ---- chest: trachea, lungs, diaphragm (Fig 5.9) ---- */}
    <g>
      <path d="M22 70C40 40 230 40 248 70V352H22Z" fill="#f6d9c8" stroke="#d9a48a" strokeWidth="2" opacity=".9" />
      {[100, 140, 180, 220, 260].map((y) => <path key={y} d={`M30 ${y}C80 ${y - 18} 190 ${y - 18} 240 ${y}`} stroke="#e8c1a8" strokeWidth="7" fill="none" opacity=".7" />)}
      <g transform={`translate(135 120) scale(${lungScale}) translate(-135 -120)`}>
        <path d="M118 112C82 104 52 136 46 190C40 244 52 290 80 296C104 300 120 282 122 250L124 140Z" fill="url(#gk-organ-pink)" stroke="#b8675f" strokeWidth="2.5" filter="url(#gk-shadow)" />
        <path d="M152 112C188 104 218 136 224 190C230 244 218 290 190 296C166 300 150 282 148 250L146 140Z" fill="url(#gk-organ-pink)" stroke="#b8675f" strokeWidth="2.5" filter="url(#gk-shadow)" />
        <path d="M135 112V140M135 140L110 160L96 200M135 140L160 160L174 200M110 160L84 176M160 160L186 176M96 200L80 230M174 200L190 230" stroke="#e8e2d6" strokeWidth="5" fill="none" strokeLinecap="round" />
        {[[70, 210], [90, 250], [100, 180], [190, 210], [176, 250], [170, 180]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6 + drop * 2} fill="#f3b9b0" stroke="#c9837a" strokeWidth="1.2" />)}
      </g>
      <path d="M125 40h20v76h-20z" fill="#e8e2d6" stroke="#b9ab94" strokeWidth="2" />
      {[50, 62, 74, 86, 98].map((y) => <path key={y} d={`M125 ${y}h20`} stroke="#b9ab94" strokeWidth="2" />)}
      {/* air particles */}
      {drop > 0.05 && holding && [0, 1, 2].map((i) => <circle key={i} cx="135" cy="40" r="4" fill="#3d8fd1" stroke="#fff" className="lp-air-in" style={{ animationDelay: `${i * 0.3}s` }} />)}
      {!holding && drop > 0.05 && [0, 1].map((i) => <circle key={i} cx="135" cy="110" r="4" fill="#8c8c8c" stroke="#fff" className="lp-air-out" style={{ animationDelay: `${i * 0.3}s` }} />)}
      {/* diaphragm */}
      <path d={`M24 ${diaY + 14}C70 ${diaY - 20 + drop * 18} 200 ${diaY - 20 + drop * 18} 246 ${diaY + 14}`} stroke="url(#gk-muscle)" strokeWidth="13" fill="none" strokeLinecap="round" />
      <path d={`M24 ${diaY + 14}C70 ${diaY - 20 + drop * 18} 200 ${diaY - 20 + drop * 18} 246 ${diaY + 14}`} stroke="url(#gk-muscle-fibres)" strokeWidth="13" fill="none" />
      <g transform={`translate(135 ${diaY - 2 + drop * 10})`} {...diaProps} role="slider" tabIndex={0} aria-label="Diaphragm: drag down to breathe in" aria-valuenow={Math.round(drop * 100)} onKeyDown={keyActivate(breatheKey)}>
        <circle r="22" fill="#ffd560" opacity=".3" className="gk-pulse" />
        <circle r="13" fill="#fff6d6" stroke="#c7891c" strokeWidth="3" />
        <path d="M0-6v12M-5 2l5 5 5-5" stroke="#a36a10" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>
      <PartLabel show={L.done.has('breathe') || drop > 0.3} x={60} y={diaY + 6} tx={160} ty={414} text="Diaphragm" />
      <PartLabel show={L.done.has('breathe')} x={90} y={250} tx={34} ty={34} text="Lungs and alveoli" />
      <Meter x={52} y={372} value={oxygen} label="O₂ in blood" w={140} danger={25} color="#3d8fd1" />
    </g>

    {/* ---- capillary with glucose ---- */}
    <path d="M262 30C340 18 500 18 580 30" stroke="#7d1d1a" strokeWidth="24" fill="none" strokeLinecap="round" />
    <path d="M262 30C340 18 500 18 580 30" stroke="url(#gk-vessel-red)" strokeWidth="18" fill="none" strokeLinecap="round" />
    {[300, 360, 480, 540].map((x) => <ellipse key={x} cx={x} cy="24" rx="7" ry="4" fill="#f08c80" pointerEvents="none" />)}

    {/* ---- the cell ---- */}
    <path d="M420 80C520 78 566 160 562 250C558 350 512 424 420 426C328 428 280 350 278 252C276 160 320 82 420 80Z" fill="url(#gk-cell)" stroke="#7e9a62" strokeWidth="4" filter="url(#gk-shadow)" />
    <ellipse cx="360" cy="170" rx="38" ry="30" fill="url(#gk-nucleus)" stroke="#4f3a78" strokeWidth="2" />
    <circle cx="352" cy="164" r="8" fill="#4f3a78" opacity=".6" />
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={320 + ((i * 53) % 200)} cy={260 + ((i * 37) % 120)} r="2" fill="#9fb986" />)}
    {/* mitochondrion */}
    <g transform={`translate(${MITO.x} ${MITO.y}) rotate(-12)`} filter="url(#gk-shadow)">
      <path d="M-58 0C-58-26-30-32 0-32S58-26 58 0 30 32 0 32-58 26-58 0Z" fill="#e98b6a" stroke="#9a4a2a" strokeWidth="2.5" />
      <path d="M-46 0C-46-18-24-22 0-22S46-18 46 0 24 22 0 22-46 18-46 0Z" fill="#f6c0a4" />
      <path d="M-40 6C-36-14-30-14-28 4S-20 18-16 0-10-16-6 2 2 18 6 0 14-16 18 2 26 18 30 0 36-12 40 4" stroke="#b5603a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Gloss d="M-58 0C-58-26-30-32 0-32S58-26 58 0 30 32 0 32-58 26-58 0Z" opacity=".5" />
    </g>
    <PartLabel show x={MITO.x + 40} y={MITO.y - 20} tx={498} ty={112} text="Mitochondrion" />
    {used.has('aerobic') && <g pointerEvents="none">{[0, 1, 2].map((i) => <text key={i} x={MITO.x - 20 + i * 18} y={MITO.y - 40} className="lp-spark" style={{ animationDelay: `${i * 0.2}s` }}>⚡</text>)}</g>}
    <Meter x={360} y={392} value={(energy.aerobic / ENERGY_MAX) * 100} w={120} danger={0} color="#f2b632" label={`Energy ${energy.aerobic}`} />
    {splitFx && <g key={splitFx.k} transform={`translate(${splitFx.x} ${splitFx.y})`} pointerEvents="none"><circle r="10" fill="none" stroke="#f2b632" strokeWidth="4" className="lp-splash" /></g>}

    {/* glucose source */}
    {(() => {
      const g = glucoseDrag || { x: 420, y: 26 };
      return <g transform={`translate(${g.x} ${g.y})`} {...glucoseProps} role="button" tabIndex={0} aria-label="Glucose: drag into the cell" onKeyDown={keyActivate(() => splitGlucose({ x: 380, y: 230 }))} filter="url(#gk-shadow)">
        <circle r="22" fill="#fff" opacity=".01" />
        <path d="M0-17L15-8.5V8.5L0 17-15 8.5V-8.5Z" fill="#f7f0c8" stroke="#a58a1a" strokeWidth="2.4" />
        <text y="5" textAnchor="middle" className="lp-mini dark">6C</text>
        {!glucoseDrag && <circle r="24" fill="none" stroke="#f2b632" strokeWidth="3" className="gk-pulse" />}
      </g>;
    })()}
    <text x="420" y="66" textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">Glucose from the blood</text>

    {/* pyruvates */}
    {pyruvates.map((p) => {
      const d = pyrDrag && pyrDrag.id === p.id ? pyrDrag : p;
      return <g key={p.id} {...pyrDragProps.dragProps} onPointerDownCapture={() => setPyrDrag({ id: p.id, x: p.x, y: p.y })} role="button" tabIndex={0} aria-label="Pyruvate (3 carbon)">
        <circle cx={d.x} cy={d.y} r="18" fill="#fff" opacity=".01" />
        <Triangle3C x={d.x} y={d.y} />
      </g>;
    })}
    {pyruvates.length > 0 && <PartLabel x={pyruvates[0].x} y={pyruvates[0].y} tx={300} ty={448} text="Pyruvate" />}

    {/* ---- yeast flask with lime water (Activity 5.5) ---- */}
    <g filter="url(#gk-shadow)">
      <path d={`M${YEAST.x - 14} ${YEAST.y - 90}h28v40l44 78c4 8 0 14-8 14h-100c-8 0-12-6-8-14l44-78z`} fill="url(#gk-glass)" stroke="#6b9fb4" strokeWidth="2.5" />
      <path d={`M${YEAST.x - 30} ${YEAST.y - 14}h60l30 56c3 6 0 10-6 10h-108c-6 0-9-4-6-10z`} fill="#f2e3b0" />
      {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={YEAST.x - 36 + i * 10} cy={YEAST.y - 14 + (i % 2) * 3} r={4 + (i % 3)} fill="#fffaf0" opacity=".9" />)}
      <rect x={YEAST.x - 18} y={YEAST.y - 104} width="36" height="18" rx="4" fill="#6b4a2f" />
    </g>
    <path d={`M${YEAST.x} ${YEAST.y - 104}V${YEAST.y - 124}H780V${YEAST.y - 30}`} stroke="#b9d2dc" strokeWidth="5" fill="none" />
    <g filter="url(#gk-shadow)">
      <path d="M764 60h32v120c0 10-7 16-16 16s-16-6-16-16z" fill="url(#gk-glass)" stroke="#6b9fb4" strokeWidth="2.5" />
      <path d="M766 100h28v80c0 8-6 13-14 13s-14-5-14-13z" fill={`rgb(${lerp(215, 245, lime)}, ${lerp(236, 244, lime)}, ${lerp(240, 236, lime)})`} />
      {lime > 0 && <path d="M766 100h28v80c0 8-6 13-14 13s-14-5-14-13z" fill="#fff" opacity={lime * 0.75} />}
    </g>
    {bubbles > 0 && <g key={bubbles} pointerEvents="none">{[0, 1, 2].map((i) => <circle key={i} cx="780" cy="180" r="3.5" fill="#fff" stroke="#8fb6c4" className="lp-bubble-up" style={{ animationDelay: `${i * 0.25}s` }} />)}</g>}
    <text x={YEAST.x} y={YEAST.y + 76} textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">{used.has('yeast') ? 'Yeast → ethanol + CO₂' : 'Yeast · no oxygen'}</text>
    <text x="780" y="216" textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">Lime water</text>
    <Meter x={596} y={244} value={(energy.yeast / ENERGY_MAX) * 100} w={110} danger={0} color="#f2b632" label={`Energy ${energy.yeast}`} />

    {/* ---- sprinter's leg muscle ---- */}
    <g transform={`translate(${MUSCLE.x} ${MUSCLE.y})`} filter="url(#gk-shadow)"><g className={cramp > 0 ? 'lp-cramp' : ''}>
      <path d="M-104 0C-80-46 80-46 104 0C80 46-80 46-104 0Z" fill="url(#gk-muscle)" stroke="#6e1f1c" strokeWidth="2.5" />
      <path d="M-104 0C-80-46 80-46 104 0C80 46-80 46-104 0Z" fill="url(#gk-muscle-fibres)" />
      <path d="M-104 0h-14M104 0h14" stroke="#efe6d6" strokeWidth="10" strokeLinecap="round" />
      <Gloss d="M-90-6C-60-36 60-36 90-6C60-20-60-20-90-6Z" opacity=".7" />
      {cramp > 0 && <text y="6" textAnchor="middle" className="lp-cramp-text">lactic acid</text>}
    </g></g>
    <text x={MUSCLE.x} y={MUSCLE.y - 52} textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">{used.has('muscle') ? 'Muscle → lactic acid' : 'Sprinting leg muscle (less O₂)'}</text>
    <Meter x={760} y={414} value={(energy.muscle / ENERGY_MAX) * 100} w={64} danger={0} color="#f2b632" label={`Energy ${energy.muscle}`} />
    <SceneFeedback items={L.feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 6: Heart pump (Fig 5.10, Fig 5.11)                            */
/* ------------------------------------------------------------------ */

const H_GOALS = [
  { id: 'fill', label: 'Tap the heart to beat it: fill the brain, muscles and gut with oxygen' },
  { id: 'keep', label: 'Keep the rhythm: all three above the line for 15 s' },
  { id: 'valve', label: 'Leaky valve challenge: find the valve that lets blood flow back' },
  { id: 'trace', label: 'Trace one blood cell through the heart and lungs' },
];

const HC = { x: 430, y: 280 };
const ORGANS = [
  { id: 'brain', label: 'Brain', x: 735, y: 92 },
  { id: 'muscles', label: 'Muscles', x: 735, y: 250 },
  { id: 'gut', label: 'Gut', x: 735, y: 376 },
];
const ROUTES = {
  pulmonaryArtery: { colour: 'blue', pts: [[402, 196], [392, 140], [330, 118], [262, 112]] },
  pulmonaryVein: { colour: 'red', pts: [[250, 150], [330, 170], [400, 190], [486, 208]] },
  aorta: { colour: 'red', pts: [[452, 190], [450, 120], [520, 96], [600, 110], [660, 110]] },
  toBrain: { colour: 'red', pts: [[660, 110], [690, 96]] },
  toMuscles: { colour: 'red', pts: [[600, 110], [620, 240], [688, 250]] },
  toGut: { colour: 'red', pts: [[620, 240], [630, 368], [686, 376]] },
  vein: { colour: 'blue', pts: [[784, 130], [810, 200], [800, 450], [520, 456], [300, 452], [292, 380], [300, 270], [350, 236]] },
};
const toPts = (r) => r.pts.map(([x, y]) => ({ x, y }));
function pointAlong(pts, s) {
  const lens = []; let total = 0;
  for (let i = 1; i < pts.length; i += 1) { const l = dist(pts[i - 1], pts[i]); lens.push(l); total += l; }
  let d = (((s % 1) + 1) % 1) * total;
  for (let i = 0; i < lens.length; i += 1) {
    if (d <= lens[i]) { const k = d / lens[i]; return { x: lerp(pts[i].x, pts[i + 1].x, k), y: lerp(pts[i].y, pts[i + 1].y, k) }; }
    d -= lens[i];
  }
  return pts[pts.length - 1];
}

const VALVES = [
  { id: 'right-av', label: 'Valve between right atrium and ventricle', x: -62, y: -12 },
  { id: 'left-av', label: 'Valve between left atrium and ventricle', x: 66, y: -12 },
  { id: 'pulmonary', label: 'Valve into the pulmonary artery', x: -20, y: -78 },
  { id: 'aortic', label: 'Valve into the aorta', x: 22, y: -82 },
];

const TRACE_PARTS = {
  'right atrium': { x: HC.x - 66, y: HC.y - 50 }, 'right ventricle': { x: HC.x - 50, y: HC.y + 30 },
  lungs: { x: 170, y: 100 }, 'left atrium': { x: HC.x + 66, y: HC.y - 50 }, 'left ventricle': { x: HC.x + 52, y: HC.y + 30 }, body: { x: 735, y: 250 },
};

function OrganArt({ id }) {
  if (id === 'brain') return <g>
    <path d="M-40 8C-48-14-30-38-6-38C8-46 34-40 40-20C52-10 48 14 34 20C30 34 8 36-2 28C-16 36-38 28-40 8Z" fill="url(#gk-brain)" stroke="#a9665f" strokeWidth="2" />
    <path d="M-28-6c8-10 16 2 24-8M-10 14c6-8 16 0 22-8M10-24c4 8 14 6 18 14M-30 10c6 4 10 0 14 6" stroke="#b97a76" strokeWidth="2" fill="none" strokeLinecap="round" />
  </g>;
  if (id === 'muscles') return <g>
    <path d="M-44 0C-30-28 30-28 44 0C30 28-30 28-44 0Z" fill="url(#gk-muscle)" stroke="#6e1f1c" strokeWidth="2" />
    <path d="M-44 0C-30-28 30-28 44 0C30 28-30 28-44 0Z" fill="url(#gk-muscle-fibres)" />
    <path d="M-44 0h-8M44 0h8" stroke="#efe6d6" strokeWidth="7" strokeLinecap="round" />
  </g>;
  return <g>
    <path d="M-38-14C-38-30 38-30 38-14C38 0-30-4-30 8C-30 18 38 14 38 26C38 38-38 38-38 26" stroke="#b8675f" strokeWidth="14" fill="none" strokeLinecap="round" />
    <path d="M-38-14C-38-30 38-30 38-14C38 0-30-4-30 8C-30 18 38 14 38 26C38 38-38 38-38 26" stroke="#f1b2a4" strokeWidth="9" fill="none" strokeLinecap="round" />
  </g>;
}

function HeartLevel({ nav, paused }) {
  const L = useLevel(H_GOALS);
  const [o2, setO2] = useState({ brain: 45, muscles: 45, gut: 45 });
  const [beat, setBeat] = useState(1); // seconds since last beat start (≥0.8 = idle)
  const [flow, setFlow] = useState(0);
  const [phase, setPhase] = useState(0);
  const [keepTime, setKeepTime] = useState(0);
  const [leaky, setLeaky] = useState(null);
  const [trace, setTrace] = useState({ on: false, at: null });
  const delivered = useRef(false);
  const beatLen = 0.8;

  useGameLoop((dt) => {
    const nb = beat + dt;
    setBeat(nb);
    if (nb >= 0.3 * beatLen && !delivered.current && nb < beatLen) {
      delivered.current = true;
      const k = beatDelivery({ leakyValve: Boolean(leaky) });
      setO2((o) => ({ brain: Math.min(100, o.brain + 16 * k), muscles: Math.min(100, o.muscles + 16 * k), gut: Math.min(100, o.gut + 16 * k) }));
    }
    setFlow((f) => Math.max(0, f - dt * 1.2));
    setPhase((p) => p + dt * (0.05 + flow * 0.5));
    setO2((o) => ({ brain: Math.max(0, o.brain - dt * 8), muscles: Math.max(0, o.muscles - dt * 9), gut: Math.max(0, o.gut - dt * 7) }));
    setKeepTime((t) => (o2.brain > 30 && o2.muscles > 30 && o2.gut > 30 ? t + dt : 0));
  }, true); // games keep running; the studio's play toggle starts paused

  useEffect(() => { if (o2.brain >= 85 && o2.muscles >= 85 && o2.gut >= 85) L.complete('fill'); }, [o2]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (keepTime >= 15) L.complete('keep'); }, [keepTime >= 15]); // eslint-disable-line react-hooks/exhaustive-deps

  const doBeat = () => {
    if (beat < beatLen * 0.55) { L.show('Too fast: let the chambers fill first', { x: HC.x, y: HC.y - 160, tone: 'bad' }); return; }
    setBeat(0); delivered.current = false; setFlow(1);
  };
  const cp = beat < beatLen ? cardiacPhase(beat / beatLen) : cardiacPhase(0.85);
  const atriaS = cp.atria === 'contract' ? 0.88 : 1;
  const ventS = cp.ventricles === 'contract' ? 0.9 : 1;

  const tapPart = (part) => {
    if (!trace.on) { doBeat(); return; }
    if (!part) return;
    const p = TRACE_PARTS[part];
    if (isNextInTrace(trace.at, part)) {
      setTrace({ on: part !== 'body', at: part === 'body' ? null : part });
      if (part === 'body') { L.complete('trace'); L.show('Twice through the heart: double circulation', { x: p.x - 60, y: p.y - 60, tone: 'good' }); }
      else L.show(part === 'lungs' ? 'CO₂ out, O₂ in at the lungs' : `Into the ${part}`, { x: p.x, y: p.y - 46, tone: 'good' });
    } else {
      const hint = { null: 'Blood from the body enters the right atrium', 'right atrium': 'The atrium pushes blood down into its ventricle', 'right ventricle': 'Oxygen-poor blood must go to the lungs', lungs: 'Blood from the lungs returns to the left atrium', 'left atrium': 'Next the muscular left ventricle', 'left ventricle': 'Now out to the body' }[String(trace.at)];
      L.show(hint, { x: p.x, y: p.y - 46, tone: 'bad' });
    }
  };
  const tapValve = (valve) => {
    if (!leaky) { tapPart(null); return; }
    const p = { x: HC.x + valve.x, y: HC.y + valve.y };
    if (valve.id === leaky) { setLeaky(null); L.complete('valve'); L.show('Valve fixed: no more backflow', { x: p.x, y: p.y - 40, tone: 'good' }); }
    else L.show('This valve shuts tight. Watch for backflow', { x: p.x, y: p.y - 40, tone: 'bad' });
  };
  const startLeak = () => {
    const pick = VALVES[Math.floor(Math.random() * VALVES.length)].id;
    setLeaky(pick); setTrace({ on: false, at: null });
    L.show('A valve is leaking! Organs get less blood', { x: HC.x, y: 40, tone: 'bad' });
  };

  const chamber = (part, d, fill) => <path d={d} fill={fill} stroke="#5b1a18" strokeWidth="2" className="gk-hotspot" role="button" tabIndex={trace.on ? 0 : -1} aria-label={part}
    onClick={(e) => { e.stopPropagation(); tapPart(part); }} onKeyDown={keyActivate(() => tapPart(part))} />;
  const leakValve = leaky && VALVES.find((v) => v.id === leaky);
  const backflow = leakValve && cp.ventricles === 'contract' && beat < beatLen;
  const allAbove = o2.brain > 30 && o2.muscles > 30 && o2.gut > 30;

  return <GameStage {...stageProps(nav, L, { goals: H_GOALS })} theme="body" title="Keep the heart pumping"
    instruction={trace.on ? 'Tap the parts in the order a blood cell visits them, starting where blood from the body comes in.' : 'Tap the heart (or press Space) about once a second. Atria squeeze, then ventricles.'}
    rule="Body → right atrium → right ventricle → lungs → left atrium → left ventricle → body"
    sceneLabel="A sectional view of the human heart connected to the lungs, brain, muscles and gut."
    tray={<>
      <ToolTile label="Beat" onUse={doBeat} icon={<svg viewBox="0 0 32 32"><path d="M16 28C6 20 3 14 3 10a6.5 6.5 0 0113-1 6.5 6.5 0 0113 1c0 4-3 10-13 18z" fill="#c8443d" /></svg>} />
      <ToolTile label="Trace a blood cell" active={trace.on} onUse={() => setTrace((t) => ({ on: !t.on, at: null }))} icon={<svg viewBox="0 0 32 32"><ellipse cx="16" cy="16" rx="11" ry="7" fill="#e0574a" stroke="#8a2522" strokeWidth="2" /><ellipse cx="16" cy="16" rx="5" ry="2.6" fill="#b8352f" /></svg>} />
    </>}
    footer={<button type="button" className="gk-btn secondary" onClick={startLeak} disabled={Boolean(leaky)}>{leaky ? 'Find the leaking valve…' : 'Leaky valve challenge'}</button>}>
    <TissueBackdrop tint="#f1d3c6" />
    {/* lungs */}
    <g filter="url(#gk-shadow)" onClick={() => tapPart('lungs')} className="gk-hotspot" role="button" tabIndex={trace.on ? 0 : -1} aria-label="lungs" onKeyDown={keyActivate(() => tapPart('lungs'))}>
      <path d="M160 40C120 34 86 70 82 120C78 166 96 196 126 196C150 196 162 176 162 150Z" fill="url(#gk-organ-pink)" stroke="#b8675f" strokeWidth="2.5" />
      <path d="M180 40C220 34 254 70 258 120C262 166 244 196 214 196C190 196 178 176 178 150Z" fill="url(#gk-organ-pink)" stroke="#b8675f" strokeWidth="2.5" />
      {[[110, 110], [130, 150], [120, 80], [220, 110], [208, 150], [214, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill="none" stroke="#c94b48" strokeWidth="1.5" opacity=".6" />)}
      <path d="M170 10V50M170 50L140 80M170 50L200 80" stroke="#e8e2d6" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
    <text x="170" y="222" textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">Lungs</text>

    {/* vessels */}
    {Object.entries(ROUTES).map(([key, r]) => {
      const d = smoothThrough(toPts(r));
      return <g key={key} pointerEvents="none">
        <path d={d} stroke={r.colour === 'red' ? '#7d1d1a' : '#24335e'} strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={r.colour === 'red' ? 'url(#gk-vessel-red)' : 'url(#gk-vessel-blue)'} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>;
    })}
    {/* blood cells moving along vessels */}
    <g pointerEvents="none">{Object.entries(ROUTES).flatMap(([key, r]) => {
      const pts = toPts(r);
      const n = key === 'vein' ? 9 : 3;
      return Array.from({ length: n }, (_, i) => {
        const p = pointAlong(pts, phase + i / n);
        return <ellipse key={`${key}${i}`} cx={p.x} cy={p.y} rx="4.5" ry="3" fill={r.colour === 'red' ? '#ff9a8e' : '#a9b8e8'} />;
      });
    })}</g>

    {/* organs with oxygen meters */}
    {ORGANS.map((o) => <g key={o.id}>
      <g transform={`translate(${o.x} ${o.y})`} filter="url(#gk-shadow)" className={o2[o.id] < 20 ? 'lp-faint' : ''} onClick={() => tapPart('body')} role="button" tabIndex={trace.on ? 0 : -1} aria-label={o.label} onKeyDown={keyActivate(() => tapPart('body'))}>
        <OrganArt id={o.id} />
      </g>
      <Meter x={o.x - 40} y={o.y + 40} value={o2[o.id]} w={80} danger={30} label={`${o.label} O₂`} />
    </g>)}
    {keepTime > 0 && allAbove && <text x="735" y="20" textAnchor="middle" className="lp-tag" pointerEvents="none">Rhythm {Math.min(15, keepTime).toFixed(0)} / 15 s</text>}

    {/* the heart */}
    <g transform={`translate(${HC.x} ${HC.y})`} onClick={() => tapPart(null)} role="button" tabIndex={0} aria-label="Heart: press Space or Enter to beat" onKeyDown={keyActivate(doBeat)} style={{ cursor: 'pointer' }}>
      <path d="M-30-100C-80-118-132-92-128-32C-124 28-84 86-18 126C4 138 30 132 52 112C96 72 128 22 122-38C116-96 66-116 26-100Z" fill="url(#gk-muscle)" stroke="#5b1a18" strokeWidth="3" filter="url(#gk-shadow)" />
      <path d="M-30-100C-80-118-132-92-128-32C-124 28-84 86-18 126C4 138 30 132 52 112C96 72 128 22 122-38C116-96 66-116 26-100Z" fill="url(#gk-muscle-fibres)" opacity=".5" />
      <Gloss d="M-30-100C-80-118-132-92-128-32C-124 28-84 86-18 126C4 138 30 132 52 112C96 72 128 22 122-38C116-96 66-116 26-100Z" opacity=".35" />
      <path d="M-118-10C-100 30-70 70-30 104M112-30C104 20 80 60 40 100" stroke="#e0574a" strokeWidth="3" fill="none" opacity=".55" strokeLinecap="round" />
      <path d="M-112 6C-96 40-74 70-44 96" stroke="#5a73b8" strokeWidth="2.5" fill="none" opacity=".45" strokeLinecap="round" />
      {/* atria */}
      <g transform={`translate(-62 -50) scale(${atriaS}) translate(62 50)`}>{chamber('right atrium', 'M-104-56C-108-92-54-98-30-74C-24-54-28-34-36-22H-98C-104-30-104-44-104-56Z', 'url(#gk-heart-co2)')}</g>
      <g transform={`translate(66 -50) scale(${atriaS}) translate(-66 50)`}>{chamber('left atrium', 'M32-74C54-98 108-92 106-56C106-44 104-30 100-22H40C32-36 28-56 32-74Z', 'url(#gk-heart-o2)')}</g>
      {/* ventricles */}
      <g transform={`translate(-46 30) scale(${ventS}) translate(46 -30)`}>{chamber('right ventricle', 'M-98-4H-40C-30 36-14 76 2 106C-46 82-94 44-98-4Z', 'url(#gk-heart-co2)')}</g>
      <g transform={`translate(50 30) scale(${ventS}) translate(-50 -30)`}>{chamber('left ventricle', 'M42-4H104C102 44 62 86 14 112C28 74 38 34 42-4Z', 'url(#gk-heart-o2)')}</g>
      {/* septum */}
      <path d="M2-96C-2-40 0 40 8 120" stroke="#6e1f1c" strokeWidth="10" fill="none" strokeLinecap="round" pointerEvents="none" />
      {/* valves */}
      {VALVES.map((v) => {
        const isAv = v.id.endsWith('-av');
        const open = isAv ? cp.avValvesOpen : cp.arterialValvesOpen;
        const ang = open ? 55 : 8;
        return <g key={v.id} transform={`translate(${v.x} ${v.y})`} onClick={(e) => { e.stopPropagation(); tapValve(v); }} role="button" tabIndex={leaky ? 0 : -1} aria-label={v.label} onKeyDown={keyActivate(() => tapValve(v))} className="gk-hotspot">
          <circle r="16" fill="#fff" opacity=".01" />
          <path d={`M-14 0l14 ${isAv ? 1 : -1}`} stroke="#fff6e6" strokeWidth="6" strokeLinecap="round" transform={`rotate(${isAv ? ang : -ang} -14 0)`} />
          <path d={`M14 0l-14 ${isAv ? 1 : -1}`} stroke="#fff6e6" strokeWidth="6" strokeLinecap="round" transform={`rotate(${isAv ? -ang : ang} 14 0)`} />
        </g>;
      })}
      {backflow && <g pointerEvents="none">{[0, 1, 2].map((i) => <circle key={i} cx={leakValve.x} cy={leakValve.y} r="4" fill={leakValve.x < 0 ? '#a9b8e8' : '#ff9a8e'} className={leakValve.id.endsWith('-av') ? 'lp-backflow-up' : 'lp-backflow-down'} style={{ animationDelay: `${i * 0.08}s` }} />)}</g>}
      {trace.on && trace.at && TRACE_PARTS[trace.at] && null}
    </g>
    {/* the traced blood cell */}
    {trace.on && <g pointerEvents="none" transform={`translate(${trace.at ? TRACE_PARTS[trace.at].x : 300} ${trace.at ? TRACE_PARTS[trace.at].y : 440})`}>
      <circle r="16" fill="#ffd560" opacity=".5" className="gk-pulse" />
      <ellipse rx="9" ry="6" fill={trace.at && ['lungs', 'left atrium', 'left ventricle'].includes(trace.at) ? '#e0574a' : '#5a73b8'} stroke="#fff" strokeWidth="2" />
    </g>}
    <PartLabel show={trace.on || L.done.has('trace')} x={HC.x - 70} y={HC.y - 56} tx={250} ty={300} text="Right atrium" anchor="end" />
    <PartLabel show={trace.on || L.done.has('trace')} x={HC.x - 54} y={HC.y + 40} tx={250} ty={350} text="Right ventricle" anchor="end" />
    <PartLabel show={trace.on || L.done.has('trace')} x={HC.x + 70} y={HC.y - 56} tx={600} ty={300} text="Left atrium" />
    <PartLabel show={trace.on || L.done.has('trace')} x={HC.x + 56} y={HC.y + 40} tx={600} ty={350} text="Left ventricle" />
    <text x={150} y={300} textAnchor="middle" className="lp-tag" pointerEvents="none">{beat < beatLen ? cp.label : 'Heart relaxes and fills'}</text>
    <SceneFeedback items={L.feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 7: Water up a plant (Fig 5.12, Activity 5.8, phloem)          */
/* ------------------------------------------------------------------ */

const T_GOALS = [
  { id: 'fast', label: 'Use the sun, dry air and the fan to pull water up fast' },
  { id: 'bag', label: 'Activity 5.8: bag the plant and the stick, and collect droplets' },
  { id: 'night', label: 'At night: see root pressure still push water up' },
  { id: 'sugar', label: 'Drag sugar from a leaf through the phloem to the bud and to the root' },
];

const PX = 330; // plant stem x
const STICK_X = 560;
const T_LEAVES = [
  { x: PX, y: 140, rot: -160, s: 1.25 }, { x: PX, y: 150, rot: -25, s: 1.25 },
  { x: PX, y: 200, rot: 195, s: 1.35 }, { x: PX, y: 212, rot: -10, s: 1.35 },
  { x: PX, y: 262, rot: 168, s: 1.3 }, { x: PX, y: 272, rot: 15, s: 1.3 },
];
const SUGAR_HOME = { x: PX + 70, y: 214 };

function PlainLeaf({ x, y, rot, s }) {
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={LEAF_OUT} fill="url(#gk-leaf)" stroke="#2f6b2a" strokeWidth={1.2 / s} />
    <path d="M0 0Q38 -2 74 0" stroke="#bfe39b" strokeWidth={1.4 / s} fill="none" />
    {[16, 30, 44, 58].map((v) => <path key={v} d={`M${v} 0q8-4 13-9M${v} 0q8 4 13 9`} stroke="#bfe39b" strokeWidth={0.9 / s} fill="none" opacity=".7" />)}
  </g>;
}

function Bag({ x, y, droplets = 0, w = 150, h = 210 }) {
  return <g pointerEvents="none">
    <path d={`M${x - w / 2} ${y}C${x - w / 2 - 10} ${y - h * 0.6} ${x - w / 2 + 10} ${y - h} ${x} ${y - h}C${x + w / 2 - 10} ${y - h} ${x + w / 2 + 10} ${y - h * 0.6} ${x + w / 2} ${y}Z`} fill="#eaf6fb" opacity=".35" stroke="#a9cbd6" strokeWidth="2" />
    <path d={`M${x - w / 2 + 14} ${y - 20}C${x - w / 2 + 6} ${y - h * 0.6} ${x - w / 2 + 24} ${y - h + 20} ${x - 10} ${y - h + 10}`} stroke="#fff" strokeWidth="5" fill="none" opacity=".6" strokeLinecap="round" />
    <path d={`M${x - w / 2} ${y}h${w}`} stroke="#8fb6c4" strokeWidth="4" />
    {Array.from({ length: Math.min(28, Math.floor(droplets)) }, (_, i) => {
      const a = (i * 0.618 * Math.PI * 2) % (Math.PI * 2);
      const side = i % 2 ? 1 : -1;
      const yy = y - 20 - ((i * 37) % (h - 50));
      const xx = x + side * (w / 2 - 6 - ((i * 13) % 18)) * (0.6 + 0.4 * Math.abs(Math.cos(a)));
      return <ellipse key={i} cx={xx} cy={yy} rx="3.2" ry="4" fill="#cfeaf6" stroke="#6aaecb" strokeWidth="1" />;
    })}
  </g>;
}

function Fan({ spin }) {
  return <g>
    <path d="M-6 0h12l6 70h-24z" fill="url(#gk-metal)" />
    <ellipse cx="0" cy="72" rx="30" ry="8" fill="#6c757d" />
    <circle r="40" fill="#fff" opacity=".25" stroke="#8a949c" strokeWidth="3" />
    <g transform={`rotate(${spin})`}>{[0, 120, 240].map((a) => <path key={a} d="M0 0C10-8 30-10 34 0C30 8 10 6 0 0Z" fill="#4f8fbf" transform={`rotate(${a})`} />)}</g>
    <circle r="6" fill="#2b2a26" />
  </g>;
}

function PlantTransportLevel({ nav, paused }) {
  const L = useLevel(T_GOALS);
  const [sun, setSun] = useState({ x: 200, y: 70 });
  const [cloud, setCloud] = useState({ x: 360, y: 70 });
  const [fan, setFan] = useState({ x: 760, y: 360 });
  const [bags, setBags] = useState({ plant: false, stick: false });
  const [bagDrag, setBagDrag] = useState(null); // { which, x, y }
  const [droplets, setDroplets] = useState({ plant: 0, stick: 0 });
  const [rise, setRise] = useState(0);
  const [spin, setSpin] = useState(0);
  const [fastT, setFastT] = useState(0);
  const [nightT, setNightT] = useState(0);
  const [sugarDrag, setSugarDrag] = useState(null);
  const [sugarTrips, setSugarTrips] = useState([]); // { id, to, age }
  const [delivered, setDelivered] = useState(() => new Set());
  const bagRef = useRef(null); bagRef.current = bagDrag;

  const light = sunLight(sun.y);
  const humidity = Math.round(20 + 70 * clamp(1 - Math.abs(cloud.x - PX) / 180) * clamp(1 - Math.abs(cloud.y - 90) / 160));
  const wind = Math.round(100 * clamp(1 - Math.abs(fan.x - PX) / 420));
  const water = plantWater({ light, humidity, wind, bagged: bags.plant });

  useGameLoop((dt) => {
    setRise((r) => r + dt * (water.total / 100) * 1.4);
    setSpin((s) => s + dt * wind * 9);
    if (bags.plant) setDroplets((d) => ({ ...d, plant: d.plant + dt * bagDropletsPerHour({ hasPlant: true, light }) * 0.9 }));
    setFastT((t) => (water.total >= 82 ? t + dt : 0));
    setNightT((t) => (light === 0 && water.total > 0 ? t + dt : 0));
    if (sugarTrips.length) {
      setSugarTrips((list) => {
        const next = list.map((s) => ({ ...s, age: s.age + dt }));
        next.filter((s) => s.age >= 1.6 && s.age - dt < 1.6).forEach((s) => setDelivered((set) => new Set(set).add(s.to)));
        return next.filter((s) => s.age < 1.8);
      });
    }
  }, true); // games keep running; the studio's play toggle starts paused

  useEffect(() => { if (fastT > 1) { L.complete('fast'); } }, [fastT > 1]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (nightT > 2) { L.complete('night'); L.show('Night: root pressure still pushes water', { x: PX, y: 120, tone: 'good' }); } }, [nightT > 2]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (bags.plant && bags.stick && droplets.plant >= 6) { L.complete('bag'); } }, [bags.plant, bags.stick, droplets.plant >= 6]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (delivered.has('bud') && delivered.has('root')) L.complete('sugar');
  }, [delivered]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (fastT > 1) L.show('Transpiration pull: water rushes up', { x: PX + 120, y: 120, tone: 'good' }); }, [fastT > 1]); // eslint-disable-line react-hooks/exhaustive-deps

  const { dragProps: cloudProps } = useDrag({ onDrag: (p) => setCloud({ x: clamp(p.x, 60, 780), y: clamp(p.y, 40, 200) }) });
  const { dragProps: fanProps } = useDrag({ onDrag: (p) => setFan({ x: clamp(p.x, 500, 790), y: 360 }) });
  const placeBag = (which, target) => {
    setBags((b) => ({ ...b, [which]: false, ...(target ? { [target]: true } : {}) }));
  };
  const bagDragProps = useDrag({
    onDrag: (p) => setBagDrag((d) => d && { ...d, x: p.x, y: p.y }),
    onDrop: (p) => {
      const d = bagRef.current; setBagDrag(null);
      if (!d) return;
      const target = Math.abs(p.x - PX) < 110 && p.y < 360 ? 'plant' : Math.abs(p.x - STICK_X) < 90 && p.y < 380 ? 'stick' : null;
      if (target && bags[target] && d.from !== target) { L.show('That one is already covered', { x: p.x, y: p.y - 40, tone: 'info' }); return; }
      if (d.from) setBags((b) => ({ ...b, [d.from]: false }));
      if (target) {
        setBags((b) => ({ ...b, [target]: true }));
        if (target === 'stick') L.show('A stick has no leaves: it loses no water', { x: STICK_X, y: 140, tone: 'info' });
      }
    },
  });
  const sendSugar = (to) => {
    setSugarTrips((list) => [...list, { id: Date.now(), to, age: 0 }]);
    L.show(to === 'bud' ? 'Sugar moves up the phloem to the bud' : 'Sugar moves down the phloem to the root', { x: PX + 120, y: to === 'bud' ? 80 : 360, tone: 'good' });
  };
  const { dragProps: sugarProps } = useDrag({
    onStart: (p) => setSugarDrag(p), onDrag: (p) => setSugarDrag(p),
    onDrop: (p) => {
      setSugarDrag(null);
      if (light < 20) { L.show('No light: the leaf makes no new sugar', { x: p.x, y: p.y - 40, tone: 'bad' }); return; }
      if (inCircle(p, { x: PX, y: 92 }, 40)) sendSugar('bud');
      else if (inRect(p, { x: PX - 70, y: 350, w: 140, h: 90 })) sendSugar('root');
      else L.show('Drop the sugar on the bud or the roots', { x: p.x, y: p.y - 40, tone: 'info' });
    },
  });

  const vapour = water.transpirationPull;
  const bagSpots = { plant: { x: PX, y: 352 }, stick: { x: STICK_X, y: 372 } };
  const bagHome = { plant: { x: 690, y: 150 }, stick: { x: 760, y: 150 } };
  const bagList = ['plant', 'stick'];

  return <GameStage {...stageProps(nav, L, { goals: T_GOALS })} theme="plant" title="Water up a plant"
    instruction="Drag the sun, the rain cloud, the fan and the plastic bags. Watch the water column in the xylem."
    rule="Xylem: water and minerals up from roots · Phloem: food to buds, roots, fruits and seeds"
    sceneLabel="A plant in a glass pot with its xylem and phloem shown, a stick in a second pot, a fan, a cloud and plastic bags."
    tray={<>
      <ToolTile label={light > 0 ? 'Make night' : 'Make day'} onUse={() => setSun((s) => ({ x: s.x, y: light > 0 ? 330 : 70 }))} icon={<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="8" fill="#ffd84a" stroke="#f3a712" strokeWidth="2" /></svg>} />
      <ToolTile label={humidity > 50 ? 'Clear the cloud' : 'Humid air'} onUse={() => setCloud(humidity > 50 ? { x: 90, y: 60 } : { x: PX, y: 80 })} icon={<svg viewBox="0 0 32 32"><path d="M8 24a6 6 0 010-12 8 8 0 0115-1 6 6 0 011 13z" fill="#dfe7ee" stroke="#8a949c" strokeWidth="1.6" /></svg>} />
      <ToolTile label={wind > 50 ? 'Fan away' : 'Fan near'} onUse={() => setFan({ x: wind > 50 ? 790 : 500, y: 360 })} icon={<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="none" stroke="#8a949c" strokeWidth="2" /><path d="M16 16c3-6 8-6 9-3M16 16c-6 0-8 5-6 7M16 16c4 5 2 9-1 9" stroke="#4f8fbf" strokeWidth="3" fill="none" /></svg>} />
      <ToolTile label="Bag both pots" onUse={() => setBags({ plant: true, stick: true })} icon={<svg viewBox="0 0 32 32"><path d="M8 28C6 16 10 4 16 4s10 12 8 24z" fill="#eaf6fb" stroke="#8fb6c4" strokeWidth="1.6" /></svg>} />
      <ToolTile label="Sugar to bud" onUse={() => sendSugar('bud')} icon={<svg viewBox="0 0 32 32"><rect x="9" y="9" width="14" height="14" rx="2" fill="#fff" stroke="#c9a96b" strokeWidth="2" /></svg>} />
      <ToolTile label="Sugar to root" onUse={() => sendSugar('root')} icon={<svg viewBox="0 0 32 32"><rect x="9" y="9" width="14" height="14" rx="2" fill="#fff" stroke="#c9a96b" strokeWidth="2" /><path d="M16 26v4" stroke="#8a5a3a" strokeWidth="2" /></svg>} />
    </>}>
    <Garden light={light} groundY={340} />
    <DraggableSun sun={sun} setSun={setSun} minX={90} maxX={620} />
    {/* cloud */}
    <g transform={`translate(${cloud.x} ${cloud.y})`} {...cloudProps} role="button" tabIndex={0} aria-label={`Rain cloud: humid air ${humidity}%`} onKeyDown={keyActivate(() => setCloud(humidity > 50 ? { x: 90, y: 60 } : { x: PX, y: 80 }))} filter="url(#gk-shadow)">
      <path d="M-56 18C-74 18-76-8-56-12C-54-36-20-40-10-22C0-42 38-40 40-14C62-14 66 18 44 18Z" fill="#e9eef3" stroke="#a5b1bb" strokeWidth="2.5" />
      <path d="M-40 4C-30-8-10-6 0 2" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
    <text x={cloud.x} y={cloud.y - 36} textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">Air humidity {humidity}%</text>

    {/* stick pot */}
    <g filter="url(#gk-shadow)">
      <path d={`M${STICK_X - 40} 372h80l-10 70h-60z`} fill="#c2673d" />
      <rect x={STICK_X - 46} y="362" width="92" height="14" fill="#d97b4a" />
      <path d={`M${STICK_X - 2} 368V168`} stroke="#8a5a36" strokeWidth="7" strokeLinecap="round" />
      <path d={`M${STICK_X - 2} 250l18-24`} stroke="#8a5a36" strokeWidth="4" strokeLinecap="round" />
    </g>

    {/* plant in a glass pot (roots visible) */}
    <g>
      <path d={`M${PX - 70} 352h140l-8 76h-124z`} fill="url(#gk-glass)" stroke="#8fb6c4" strokeWidth="3" />
      <path d={`M${PX - 66} 362h132l-7 62h-118z`} fill="url(#gk-soil)" opacity=".92" />
      {/* roots */}
      <path d={`M${PX} 352C${PX - 4} 376 ${PX + 4} 396 ${PX - 2} 418M${PX} 372C${PX - 20} 382 ${PX - 34} 396 ${PX - 44} 414M${PX} 380C${PX + 22} 390 ${PX + 36} 402 ${PX + 44} 416M${PX - 20} 400l-14 6M${PX + 24} 404l12 4`} stroke="#f0e2c0" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${PX - 40 + i * 6} ${392 + (i % 4) * 7}l${i % 2 ? 5 : -5} 4`} stroke="#f0e2c0" strokeWidth="1.2" />)}
      {/* water entering roots */}
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={PX - 40 + i * 20} cy={414} r="2.6" fill="#4c9cc4" className="lp-root-in" style={{ animationDelay: `${i * 0.3}s`, animationDuration: `${2.6 - water.total / 60}s` }} />)}
    </g>
    <PartLabel show x={PX - 44} y={410} tx={190} ty={400} text="Roots take in water" anchor="end" />

    {/* stem with a window into xylem and phloem */}
    <path d={`M${PX} 356C${PX - 3} 300 ${PX + 3} 200 ${PX} 96`} stroke="url(#gk-stem)" strokeWidth="22" fill="none" strokeLinecap="round" />
    <rect x={PX - 9} y="150" width="8" height="200" rx="3" fill="#d8eef7" stroke="#2f6b8a" strokeWidth="1.2" />
    <rect x={PX + 2} y="150" width="7" height="200" rx="3" fill="#f6e3c3" stroke="#a5621a" strokeWidth="1.2" />
    {Array.from({ length: 10 }, (_, i) => { const y = 350 - ((((rise + i / 10) % 1) + 1) % 1) * 200; return <circle key={i} cx={PX - 5} cy={y} r="2.6" fill="#2f86c4" pointerEvents="none" />; })}
    {[180, 230, 280, 330].map((y) => <path key={y} d={`M${PX + 2} ${y}h7`} stroke="#a5621a" strokeWidth="1.2" />)}
    {T_LEAVES.map((leaf, i) => <PlainLeaf key={i} {...leaf} />)}
    {/* growing bud */}
    <g transform={`translate(${PX} 92)`}>
      <path d="M0 8C-14 0-12-20 0-28C12-20 14 0 0 8Z" fill="url(#gk-petal)" stroke="#b8466c" strokeWidth="1.8" />
      <path d="M0 8C-10 4-14-6-12-12M0 8C10 4 14-6 12-12" stroke="#4f9a3f" strokeWidth="3" fill="none" />
    </g>
    {/* vapour leaving leaves */}
    {vapour > 3 && <g pointerEvents="none">{T_LEAVES.map((leaf, i) => {
      const dir = leaf.rot > 90 || leaf.rot < -90 ? -1 : 1;
      return <path key={i} d={`M${PX + dir * 70} ${leaf.y - 6}c${dir * 6}-8 ${dir * -4}-14 ${dir * 4}-24`} stroke="#9ccbe0" strokeWidth="2.4" fill="none" strokeLinecap="round" className="lp-vapour" style={{ animationDelay: `${i * 0.25}s`, opacity: clamp(vapour / 60) }} />;
    })}</g>}
    <PartLabel show x={PX - 5} y={300} tx={170} ty={300} text="Xylem: water up" anchor="end" />
    <PartLabel show x={PX + 6} y={250} tx={170} ty={250} text="Phloem: food" anchor="end" />

    {/* bags */}
    {bags.plant && <Bag x={bagSpots.plant.x} y={bagSpots.plant.y} droplets={droplets.plant} w={190} h={290} />}
    {bags.stick && <Bag x={bagSpots.stick.x} y={bagSpots.stick.y} droplets={droplets.stick} w={110} h={220} />}
    {bagList.map((which, i) => {
      const placed = bags[which];
      const dragging = bagDrag && bagDrag.which === which;
      if (placed && !dragging) {
        const s = bagSpots[which];
        return <g key={which} transform={`translate(${s.x + (which === 'plant' ? 84 : 46)} ${s.y - 30})`} {...bagDragProps.dragProps} onPointerDownCapture={() => setBagDrag({ which, from: which, x: s.x, y: s.y })} role="button" tabIndex={0} aria-label={`Remove the bag from the ${which}`} onKeyDown={keyActivate(() => placeBag(which, null))}>
          <circle r="12" fill="#fffaf0" stroke="#8fb6c4" strokeWidth="2" /><path d="M-4-4l8 8M4-4l-8 8" stroke="#6f6a5f" strokeWidth="2" />
        </g>;
      }
      const home = dragging ? bagDrag : bagHome[bagList[i]];
      if (placed && dragging) return <g key={which} transform={`translate(${home.x} ${home.y})`} pointerEvents="none"><path d="M-22 40C-28 0-12-40 0-40S28 0 22 40Z" fill="#eaf6fb" opacity=".7" stroke="#8fb6c4" strokeWidth="2" /></g>;
      return <g key={which} transform={`translate(${home.x} ${home.y})`} {...bagDragProps.dragProps} onPointerDownCapture={() => setBagDrag({ which, from: null, x: home.x, y: home.y })} role="button" tabIndex={0} aria-label={`Plastic bag: put it over the ${which}`} onKeyDown={keyActivate(() => placeBag(which, which))} filter="url(#gk-shadow)">
        <path d="M-22 40C-28 0-12-40 0-40S28 0 22 40Z" fill="#eaf6fb" opacity=".8" stroke="#8fb6c4" strokeWidth="2" />
        <path d="M-12 30C-16 6-8-24 0-30" stroke="#fff" strokeWidth="3" fill="none" />
      </g>;
    })}
    {!bags.plant && !bags.stick && !bagDrag && <text x="725" y="214" textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">Plastic bags</text>}
    {bags.plant && <text x={PX} y="54" textAnchor="middle" className="lp-tag" pointerEvents="none">Droplets: {Math.floor(droplets.plant)}</text>}
    {bags.stick && <text x={STICK_X} y="140" textAnchor="middle" className="lp-tag" pointerEvents="none">Droplets: 0</text>}

    {/* fan */}
    <g transform={`translate(${fan.x} ${fan.y - 40})`} {...fanProps} role="slider" tabIndex={0} aria-label={`Fan: wind ${wind}%`} aria-valuenow={wind}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); setFan((f) => ({ ...f, x: clamp(f.x - 30, 500, 790) })); } if (e.key === 'ArrowRight') { e.preventDefault(); setFan((f) => ({ ...f, x: clamp(f.x + 30, 500, 790) })); } }} filter="url(#gk-shadow)">
      <Fan spin={spin} />
    </g>
    {wind > 10 && <g pointerEvents="none">{[0, 1, 2].map((i) => <path key={i} d={`M${fan.x - 50} ${fan.y - 60 + i * 20}h-40`} stroke="#c9dbe6" strokeWidth="3" strokeLinecap="round" className="lp-wind" style={{ animationDelay: `${i * 0.2}s` }} />)}</g>}

    {/* sugar */}
    {sugarTrips.map((s) => {
      const k = clamp(s.age / 1.6);
      const y = s.to === 'bud' ? lerp(214, 100, k) : lerp(214, 380, k);
      return <rect key={s.id} x={PX + 1} y={y - 5} width="10" height="10" rx="2" fill="#fff" stroke="#c9a96b" strokeWidth="1.6" pointerEvents="none" />;
    })}
    {light >= 20 && <g transform={`translate(${(sugarDrag || SUGAR_HOME).x} ${(sugarDrag || SUGAR_HOME).y})`} {...sugarProps} role="button" tabIndex={0} aria-label="Sugar made in the leaf: drag it to the bud or the root" onKeyDown={keyActivate(() => sendSugar(delivered.has('bud') ? 'root' : 'bud'))}>
      <circle r="18" fill="#fff" opacity=".01" />
      <circle r="14" fill="#fff6c4" opacity=".6" className="gk-pulse" />
      <rect x="-7" y="-7" width="14" height="14" rx="2.5" fill="#fff" stroke="#c9a96b" strokeWidth="2" transform="rotate(12)" />
    </g>}
    {light >= 20 && !sugarDrag && <PartLabel x={SUGAR_HOME.x + 8} y={SUGAR_HOME.y} tx={470} ty={214} text="Sugar made in the leaf" />}
    <g pointerEvents="none" transform="translate(824 452)">
      <text className="lp-tag" textAnchor="end">Water flow {water.total} · {water.driver}</text>
    </g>
    <SceneFeedback items={L.feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 8: Kidney filter (Fig 5.13, Fig 5.14)                         */
/* ------------------------------------------------------------------ */

const K_GOALS = [
  { id: 'save', label: 'Drag 5 glucose or amino acids back into the blood capillaries' },
  { id: 'urea', label: 'Let 5 urea reach the bladder in the urine' },
  { id: 'water', label: 'Thirsty! Drink, then keep body water in the green zone for 15 s' },
];

const TUBULE = [[214, 128], [250, 150], [270, 112], [300, 150], [324, 112], [350, 140], [362, 180], [362, 300], [366, 400], [392, 420], [418, 400], [420, 300], [420, 190], [440, 150], [470, 120], [500, 158], [530, 124], [566, 140], [574, 200], [574, 300], [574, 400], [600, 430], [660, 420]].map(([x, y]) => ({ x, y }));
const CAPILLARY = [[176, 86], [230, 70], [300, 74], [350, 96], [340, 170], [340, 300], [344, 420], [392, 448], [440, 424], [446, 300], [446, 200], [490, 196], [540, 180], [600, 170], [610, 240]].map(([x, y]) => ({ x, y }));
const K_TYPES = {
  glucose: { name: 'Glucose', colour: '#f2c94c', stroke: '#a5821a' },
  'amino acids': { name: 'Amino acid', colour: '#7cc06a', stroke: '#2f6b2a' },
  salts: { name: 'Salt', colour: '#f4f4f4', stroke: '#8a8a8a' },
  water: { name: 'Water', colour: '#7fc4e6', stroke: '#2f86c4' },
  urea: { name: 'Urea', colour: '#b98ad6', stroke: '#6a3f8a' },
};
const K_SPAWN = ['water', 'urea', 'glucose', 'water', 'amino acids', 'urea', 'salts', 'water', 'glucose', 'urea', 'amino acids', 'water'];

function distToPolyline(p, pts) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1]; const b = pts[i];
    const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    const t = clamp(((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2);
    best = Math.min(best, dist(p, { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }));
  }
  return best;
}

function Particle({ type, x, y }) {
  const t = K_TYPES[type];
  if (type === 'glucose') return <path d={`M${x} ${y - 9}l8 4.5v9l-8 4.5-8-4.5v-9z`} fill={t.colour} stroke={t.stroke} strokeWidth="1.6" />;
  if (type === 'amino acids') return <path d={`M${x} ${y - 9}l9 9-9 9-9-9z`} fill={t.colour} stroke={t.stroke} strokeWidth="1.6" />;
  if (type === 'salts') return <rect x={x - 6} y={y - 6} width="12" height="12" rx="1.5" fill={t.colour} stroke={t.stroke} strokeWidth="1.6" />;
  if (type === 'water') return <path d={`M${x} ${y - 10}C${x - 5} ${y - 2} ${x - 7} ${y + 1} ${x - 7} ${y + 3}a7 7 0 0014 0c0-2-2-5-7-13z`} fill={t.colour} stroke={t.stroke} strokeWidth="1.6" />;
  return <rect x={x - 10} y={y - 5} width="20" height="10" rx="5" fill={t.colour} stroke={t.stroke} strokeWidth="1.6" />;
}

function KidneyLevel({ nav, paused }) {
  const L = useLevel(K_GOALS);
  const [parts, setParts] = useState([]); // { id, type, s }
  const [drag, setDrag] = useState(null); // { id, x, y }
  const [bodyWater, setBodyWater] = useState(30);
  const [saved, setSaved] = useState(0);
  const [urea, setUrea] = useState(0);
  const [urine, setUrine] = useState(0);
  const [greenT, setGreenT] = useState(0);
  const [glassDrag, setGlassDrag] = useState(null);
  const [drunk, setDrunk] = useState(false);
  const [bloodPhase, setBloodPhase] = useState(0);
  const [seen, setSeen] = useState({});
  const dragRef = useRef(null); dragRef.current = drag;
  const spawnIndex = useRef(0);
  const idRef = useRef(0);
  const traverse = 15;

  const partsRef = useRef(parts); partsRef.current = parts;
  const spawnRef = useRef(0.3);
  useGameLoop((dt) => {
    setBloodPhase((p) => p + dt * 0.12);
    setBodyWater((w) => Math.max(0, w - dt * 0.9));
    setGreenT((t) => (drunk && bodyWater >= 40 && bodyWater <= 75 ? t + dt : t));
    const next = [];
    const arrived = [];
    for (const p of partsRef.current) {
      if (dragRef.current && dragRef.current.id === p.id) { next.push(p); continue; }
      const s = p.s + dt / traverse;
      if (s >= 1) arrived.push(p.type); else next.push({ ...p, s });
    }
    spawnRef.current -= dt;
    if (spawnRef.current <= 0) {
      spawnRef.current = 1.25;
      const type = K_SPAWN[spawnIndex.current % K_SPAWN.length]; spawnIndex.current += 1; idRef.current += 1;
      if (next.length < 13) next.push({ id: idRef.current, type, s: 0 });
    }
    partsRef.current = next;
    setParts(next);
    arrived.forEach((type) => {
      if (type === 'glucose' || type === 'amino acids') L.show(`${K_TYPES[type].name} lost in urine!`, { x: 720, y: 300, tone: 'bad' });
      if (type === 'urea') setUrea((u) => u + 1);
      if (type === 'water') { setBodyWater((w) => Math.max(0, w - 5)); setUrine((u) => Math.min(1, u + 0.05)); }
      else setUrine((u) => Math.min(1, u + 0.02));
    });
  }, true); // games keep running; the studio's play toggle starts paused

  useEffect(() => { if (saved >= 5) L.complete('save'); }, [saved]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (urea >= 5) L.complete('urea'); }, [urea]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (greenT >= 15) L.complete('water'); }, [greenT >= 15]); // eslint-disable-line react-hooks/exhaustive-deps
  const reachedFilter = parts.some((p) => p.s > 0.05);
  const reachedDuct = parts.some((p) => p.s > 0.8);
  useEffect(() => { if (reachedFilter && !seen.filtered) setSeen((s) => ({ ...s, filtered: true })); }, [reachedFilter, seen.filtered]);
  useEffect(() => { if (reachedDuct && !seen.duct) setSeen((s) => ({ ...s, duct: true })); }, [reachedDuct, seen.duct]);

  const posOf = (p) => pointAlong(TUBULE, Math.min(0.999, p.s));
  const reabsorb = (p, at) => {
    const decision = tubuleDecision(p.type, { bodyWater });
    setParts((list) => list.filter((q) => q.id !== p.id));
    if (decision === 'excrete' && p.type === 'urea') {
      L.show('Urea is waste: it must leave in urine', { x: at.x, y: at.y - 34, tone: 'bad' });
      setParts((list) => [...list, { ...p, s: Math.min(0.95, p.s + 0.02) }]);
      return;
    }
    if (p.type === 'glucose' || p.type === 'amino acids') { setSaved((s) => s + 1); L.show(`${K_TYPES[p.type].name} reabsorbed`, { x: at.x, y: at.y - 34, tone: 'good' }); }
    if (p.type === 'water') {
      setBodyWater((w) => Math.min(100, w + 4));
      L.show(decision === 'excrete' ? 'Body has excess water: let it go' : 'Water saved', { x: at.x, y: at.y - 34, tone: decision === 'excrete' ? 'info' : 'good' });
    }
    if (p.type === 'salts') L.show('Some salts are reabsorbed', { x: at.x, y: at.y - 34, tone: 'good' });
  };
  const partDrag = useDrag({
    onDrag: (pt) => setDrag((d) => d && { ...d, x: pt.x, y: pt.y }),
    onDrop: (pt) => {
      const d = dragRef.current; setDrag(null);
      if (!d) return;
      const p = parts.find((q) => q.id === d.id);
      if (!p) return;
      if (distToPolyline(pt, CAPILLARY) < 26) reabsorb(p, pt);
      else if (distToPolyline(pt, TUBULE) > 30) L.show('Drop it on a blood capillary', { x: pt.x, y: pt.y - 34, tone: 'info' });
    },
  });
  const drink = () => {
    setBodyWater((w) => Math.min(100, w + 30)); setDrunk(true);
    L.show('Gulp! More water in the body', { x: 740, y: 120, tone: 'good' });
  };
  const { dragProps: glassProps } = useDrag({
    onStart: (p) => setGlassDrag(p), onDrag: (p) => setGlassDrag(p),
    onDrop: (p) => { setGlassDrag(null); if (inRect(p, { x: 640, y: 20, w: 200, h: 140 })) drink(); },
  });
  const nextUseful = () => { const p = parts.find((q) => q.type === 'glucose' || q.type === 'amino acids'); if (p) reabsorb(p, posOf(p)); else L.show('No glucose or amino acids in the tubule now', { x: 420, y: 60, tone: 'info' }); };

  const glass = glassDrag || { x: 690, y: 92 };
  const wz = { lo: 40, hi: 75 };

  return <GameStage {...stageProps(nav, L, { goals: K_GOALS })} theme="body" title="Kidney filter"
    instruction="Filtrate flows down the tubule. Drag useful particles onto the blood capillaries before they reach the bladder."
    rule="Filtration in Bowman's capsule → selective reabsorption in the tubule → urine"
    sceneLabel="A nephron: glomerulus in Bowman's capsule, a long tubule wrapped by capillaries, the collecting duct and the bladder."
    tray={<>
      <ToolTile label="Drink water" onUse={drink} icon={<svg viewBox="0 0 32 32"><path d="M8 6h16l-2 22H10z" fill="#dff1f8" stroke="#6b9fb4" strokeWidth="1.6" /><path d="M9 14h14l-1.4 14H10.4z" fill="#7fc4e6" /></svg>} />
      <ToolTile label="Reabsorb glucose" onUse={nextUseful} icon={<svg viewBox="0 0 32 32"><path d="M16 5l9 5v11l-9 5-9-5V10z" fill="#f2c94c" stroke="#a5821a" strokeWidth="1.6" /></svg>} />
    </>}>
    <TissueBackdrop tint="#f3dad0" />
    <text x="30" y="98" className="gk-scene-text lp-small" pointerEvents="none">From renal artery</text>
    <text x="30" y="452" className="gk-scene-text lp-small" pointerEvents="none">To renal vein</text>
    {/* artery in, vein out */}
    <path d="M20 110C80 110 120 104 160 106" stroke="#7d1d1a" strokeWidth="15" fill="none" strokeLinecap="round" />
    <path d="M20 110C80 110 120 104 160 106" stroke="url(#gk-vessel-red)" strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d={`${smoothThrough([{ x: 610, y: 240 }, { x: 612, y: 330 }, { x: 470, y: 452 }, { x: 200, y: 440 }, { x: 20, y: 432 }])}`} stroke="#24335e" strokeWidth="15" fill="none" strokeLinecap="round" />
    <path d={`${smoothThrough([{ x: 610, y: 240 }, { x: 612, y: 330 }, { x: 470, y: 452 }, { x: 200, y: 440 }, { x: 20, y: 432 }])}`} stroke="url(#gk-vessel-blue)" strokeWidth="10" fill="none" strokeLinecap="round" />
    {/* capillaries round the tubule: drop target */}
    <path d={smoothThrough(CAPILLARY)} stroke="#7d1d1a" strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
    <path d={smoothThrough(CAPILLARY)} stroke="url(#lp-capillary)" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <defs><linearGradient id="lp-capillary" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d8473b" /><stop offset=".6" stopColor="#9a4a8a" /><stop offset="1" stopColor="#4a64a3" /></linearGradient></defs>
    {drag && <path d={smoothThrough(CAPILLARY)} stroke="#ffd560" strokeWidth="26" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity=".35" className="gk-pulse" pointerEvents="none" />}
    {/* blood cells and proteins stay in the blood */}
    {Array.from({ length: 8 }, (_, i) => { const p = pointAlong(CAPILLARY, bloodPhase + i / 8); return <ellipse key={i} cx={p.x} cy={p.y} rx="4.5" ry="3" fill="#ff9a8e" pointerEvents="none" />; })}

    {/* tubule */}
    <path d={smoothThrough(TUBULE)} stroke="#c99a4e" strokeWidth="24" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={smoothThrough(TUBULE)} stroke="#f7e3a8" strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {/* collecting duct */}
    <path d="M574 140V420" stroke="#c99a4e" strokeWidth="30" fill="none" strokeLinecap="round" />
    <path d="M574 140V420" stroke="#f3dc98" strokeWidth="22" fill="none" strokeLinecap="round" />
    {/* glomerulus in Bowman's capsule */}
    <g filter="url(#gk-shadow)">
      <path d="M200 64C252 60 262 156 206 160C186 162 172 150 168 140C186 146 204 138 206 112C208 88 192 78 172 82C178 70 188 64 200 64Z" fill="#f7e3a8" stroke="#c99a4e" strokeWidth="3" />
      {[[0, 0], [10, -10], [14, 8], [-2, 14], [-8, -6]].map(([dx, dy], i) => <path key={i} d={`M${184 + dx} ${110 + dy}c-12-14 10-22 14-8s-16 18-14 4`} stroke="#c8362f" strokeWidth="4" fill="none" strokeLinecap="round" />)}
    </g>
    <PartLabel show x={190} y={112} tx={60} ty={170} text="Glomerulus" anchor="start" />
    <PartLabel show x={232} y={84} tx={238} ty={40} text="Bowman's capsule" />
    <PartLabel show={seen.filtered} x={362} y={250} tx={250} ty={260} text="Tubule" anchor="end" />
    <PartLabel show={seen.filtered} x={340} y={360} tx={250} ty={360} text="Capillaries" anchor="end" />
    <PartLabel show={seen.duct} x={584} y={280} tx={636} ty={260} text="Collecting duct" />

    {/* bladder */}
    <g filter="url(#gk-shadow)">
      <path d="M660 420C650 360 690 330 730 330C770 330 810 360 800 420C795 448 770 460 730 460C690 460 665 448 660 420Z" fill="url(#gk-organ-pink)" stroke="#a9554b" strokeWidth="3" />
      <clipPath id="lp-bladder"><path d="M664 420C654 362 692 334 730 334C768 334 806 362 796 420C791 446 768 456 730 456C692 456 669 446 664 420Z" /></clipPath>
      <rect x="650" y={456 - 120 * urine} width="160" height={120 * urine} fill="#f3dc6a" opacity=".85" clipPath="url(#lp-bladder)" />
    </g>
    <text x="730" y="380" textAnchor="middle" className="gk-scene-text lp-small" pointerEvents="none">Bladder</text>
    <g transform="translate(730 408)" pointerEvents="none"><Particle type="urea" x={-20} y={0} /><text x="-4" y="5" className="lp-tag">× {urea}</text></g>

    {/* body water gauge and a glass */}
    <g transform="translate(756 40)" pointerEvents="none">
      <path d="M0 0C-18 26-26 44-26 60a26 26 0 0052 0C26 44 18 26 0 0Z" fill="#fffaf0" stroke="#2f86c4" strokeWidth="3" />
      <clipPath id="lp-drop"><path d="M0 2C-17 27-24 44-24 60a24 24 0 0048 0C24 44 17 27 0 2Z" /></clipPath>
      <rect x="-30" y={86 - 84 * (bodyWater / 100)} width="60" height="90" fill={bodyWater >= wz.lo && bodyWater <= wz.hi ? '#4c9cc4' : '#f0a33a'} clipPath="url(#lp-drop)" />
      <line x1="-30" x2="30" y1={86 - 84 * (wz.lo / 100)} y2={86 - 84 * (wz.lo / 100)} stroke="#3f8f5a" strokeWidth="2" strokeDasharray="3 3" />
      <line x1="-30" x2="30" y1={86 - 84 * (wz.hi / 100)} y2={86 - 84 * (wz.hi / 100)} stroke="#3f8f5a" strokeWidth="2" strokeDasharray="3 3" />
      <text y="108" textAnchor="middle" className="gk-scene-text lp-small">Body water</text>
    </g>
    <g transform={`translate(${glass.x} ${glass.y})`} {...glassProps} role="button" tabIndex={0} aria-label="Glass of water: drag to the body water drop to drink" onKeyDown={keyActivate(drink)} filter="url(#gk-shadow)">
      <path d="M-16-26h32l-4 50h-24z" fill="url(#gk-glass)" stroke="#6b9fb4" strokeWidth="2" />
      <path d="M-14-8h28l-3 30h-22z" fill="#7fc4e6" opacity=".85" />
    </g>
    {drunk && greenT > 0 && greenT < 15 && <text x="756" y="168" textAnchor="middle" className="lp-tag" pointerEvents="none">{greenT.toFixed(0)} / 15 s</text>}

    {/* filtrate particles */}
    {parts.map((p) => {
      const dragging = drag && drag.id === p.id;
      const at = dragging ? drag : posOf(p);
      return <g key={p.id} {...partDrag.dragProps} onPointerDownCapture={() => setDrag({ id: p.id, ...posOf(p) })} role="button" tabIndex={0} aria-label={`${K_TYPES[p.type].name} in the tubule. Press Enter to reabsorb it.`} onKeyDown={keyActivate(() => reabsorb(p, at))}>
        <circle cx={at.x} cy={at.y} r="15" fill="#fff" opacity=".01" />
        <Particle type={p.type} x={at.x} y={at.y} />
      </g>;
    })}
    <g transform="translate(300 22)" pointerEvents="none">{Object.keys(K_TYPES).map((type, i) => <g key={type} transform={`translate(${[0, 88, 196, 258, 336][i]} 0)`}><Particle type={type} x={0} y={-4} /><text x="14" y="1" className="lp-legend">{K_TYPES[type].name}</text></g>)}</g>
    <SceneFeedback items={L.feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 9: Plant wastes (5.5.2)                                       */
/* ------------------------------------------------------------------ */

const X_GOALS = [
  { id: 'leaves', label: 'Pull off 3 old yellow leaves that carry stored wastes' },
  { id: 'resin', label: 'Tap the old xylem in the trunk to find resins and gums' },
  { id: 'gases', label: 'Watch the leaf: O₂ goes out by day, CO₂ at night' },
  { id: 'soil', label: 'Tap the roots: some wastes go into the soil' },
];

// A scalloped outline (tree crowns, clouds of leaves).
function bumpyPath(x, y, r, n = 9, seed = 0) {
  let d = '';
  for (let i = 0; i <= n; i += 1) {
    const a = (i / n) * Math.PI * 2 + seed;
    const rr = r * (0.92 + 0.08 * Math.sin(seed * 7 + i * 2.1));
    const px = x + rr * Math.cos(a); const py = y + rr * Math.sin(a) * 0.9;
    if (i === 0) { d += `M${px.toFixed(1)} ${py.toFixed(1)}`; continue; }
    const m = a - Math.PI / n; const cr = r * 1.28;
    d += `Q${(x + cr * Math.cos(m)).toFixed(1)} ${(y + cr * Math.sin(m) * 0.9).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return `${d}Z`;
}

const OLD_LEAVES = [{ id: 0, x: 286, y: 150, rot: 30 }, { id: 1, x: 486, y: 130, rot: -20 }, { id: 2, x: 250, y: 222, rot: 70 }, { id: 3, x: 520, y: 214, rot: -60 }];
const TRUNK = { x: 380 };

function PlantExcretionLevel({ nav, paused }) {
  const L = useLevel(X_GOALS);
  const [sun, setSun] = useState({ x: 700, y: 70 });
  const light = sunLight(sun.y);
  const gas = plantGasExchange({ light });
  const [fallen, setFallen] = useState([]); // { id, x, y, age }
  const [leafDrag, setLeafDrag] = useState(null);
  const [resin, setResin] = useState(0);
  const [soil, setSoil] = useState(0);
  const [seen, setSeen] = useState({ day: 0, night: 0 });
  const dragRef = useRef(null); dragRef.current = leafDrag;

  useGameLoop((dt) => {
    setFallen((list) => list.map((f) => (f.age < 1 ? { ...f, age: Math.min(1, f.age + dt * 1.2) } : f)));
    if (resin > 0 && resin < 1) setResin((r) => Math.min(1, r + dt * 0.6));
    if (soil > 0 && soil < 1) setSoil((r) => Math.min(1, r + dt * 0.5));
    setSeen((s) => (light > 20 ? { ...s, day: s.day + dt } : light === 0 ? { ...s, night: s.night + dt } : s));
  }, true); // games keep running; the studio's play toggle starts paused
  useEffect(() => { if (seen.day > 1.5 && seen.night > 1.5) L.complete('gases'); }, [seen.day > 1.5 && seen.night > 1.5]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (fallen.length >= 3) L.complete('leaves'); }, [fallen.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const shed = (leaf, at) => {
    if (fallen.some((f) => f.id === leaf.id)) return;
    setFallen((list) => [...list, { id: leaf.id, x0: at.x, y0: at.y, x: at.x + (leaf.x < TRUNK.x ? -40 : 40), y: 380 + (leaf.id % 2) * 16, rot: leaf.rot, age: 0 }]);
    L.show('The leaf falls and takes its wastes away', { x: at.x, y: at.y - 40, tone: 'good' });
  };
  const leafDragProps = useDrag({
    onDrag: (p) => setLeafDrag((d) => d && { ...d, x: p.x, y: p.y }),
    onDrop: (p) => {
      const d = dragRef.current; setLeafDrag(null);
      if (!d) return;
      const leaf = OLD_LEAVES.find((l) => l.id === d.id);
      if (dist(p, leaf) > 40) shed(leaf, p);
    },
  });
  const tapGreenLeaf = (e) => {
    const p = { x: 380, y: 120 };
    L.show('Pull off the old yellow leaves', { ...p, tone: 'bad' });
    e?.stopPropagation?.();
  };
  const tapTrunk = () => { if (!resin) { setResin(0.01); L.complete('resin'); L.show('Resin and gum stored in old xylem', { x: TRUNK.x, y: 270, tone: 'good' }); } };
  const tapRoots = () => { if (!soil) { setSoil(0.01); L.complete('soil'); L.show('Some wastes are excreted into the soil', { x: TRUNK.x, y: 380, tone: 'good' }); } };

  const day = light > 20;
  const crown = [[300, 150, 70], [380, 110, 80], [460, 150, 70], [340, 200, 66], [430, 204, 66], [380, 170, 60]];
  return <GameStage {...stageProps(nav, L, { goals: X_GOALS })} theme="plant" title="How a plant gets rid of wastes"
    instruction="Drag the yellow leaves off, tap the trunk and roots, and drag the sun down for night."
    rule="Plants store wastes in vacuoles, old leaves, resins and gums; O₂ and CO₂ leave through stomata"
    sceneLabel="A tree with old yellow leaves, a cut-away trunk, roots in the soil and a close-up of a leaf stoma."
    tray={<>
      <ToolTile label="Shed a leaf" onUse={() => { const leaf = OLD_LEAVES.find((l) => !fallen.some((f) => f.id === l.id)); if (leaf) shed(leaf, leaf); }} icon={<svg viewBox="0 0 32 32"><path d="M4 16C10 4 26 4 28 16 26 28 10 28 4 16z" fill="#e3c04a" stroke="#a5821a" strokeWidth="1.6" /></svg>} />
      <ToolTile label="Old xylem" onUse={tapTrunk} icon={<svg viewBox="0 0 32 32"><rect x="10" y="4" width="12" height="24" rx="3" fill="#8a5a36" /><circle cx="16" cy="18" r="3" fill="#e0a915" /></svg>} />
      <ToolTile label="Roots" onUse={tapRoots} icon={<svg viewBox="0 0 32 32"><path d="M16 4v12M16 16l-8 10M16 16l8 10M16 16v12" stroke="#8a5a36" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>} />
      <ToolTile label={day ? 'Make night' : 'Make day'} onUse={() => setSun((s) => ({ x: s.x, y: day ? 330 : 70 }))} icon={<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="8" fill={day ? '#2b3a66' : '#ffd84a'} /></svg>} />
    </>}>
    <Garden light={light} groundY={330} />
    <DraggableSun sun={sun} setSun={setSun} minX={600} maxX={790} />
    {/* roots */}
    <g onClick={tapRoots} className="gk-hotspot" role="button" tabIndex={0} aria-label="Roots in the soil" onKeyDown={keyActivate(tapRoots)}>
      <path d={`M${TRUNK.x} 350C${TRUNK.x - 30} 380 ${TRUNK.x - 80} 400 ${TRUNK.x - 140} 420M${TRUNK.x} 350C${TRUNK.x + 30} 384 ${TRUNK.x + 90} 402 ${TRUNK.x + 150} 418M${TRUNK.x} 360V450M${TRUNK.x - 60} 396l-20 30M${TRUNK.x + 70} 398l20 30`} stroke="#6b4426" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d={`M${TRUNK.x - 150} 380H${TRUNK.x + 160}V460H${TRUNK.x - 150}Z`} fill="transparent" />
      {soil > 0 && Array.from({ length: 10 }, (_, i) => <circle key={i} cx={TRUNK.x - 130 + i * 28 + Math.sin(i) * 8} cy={420 + (i % 3) * 10 + soil * 10} r={3 + soil * 2} fill="#c9b48c" opacity={0.3 + 0.6 * soil} />)}
    </g>
    {/* trunk and branches */}
    <path d={`M${TRUNK.x - 26} 352C${TRUNK.x - 20} 290 ${TRUNK.x - 16} 230 ${TRUNK.x - 10} 180H${TRUNK.x + 10}C${TRUNK.x + 16} 230 ${TRUNK.x + 20} 290 ${TRUNK.x + 26} 352Z`} fill="#8a5a36" stroke="#5a3a22" strokeWidth="2.5" filter="url(#gk-shadow)" />
    <path d={`M${TRUNK.x - 6} 200C${TRUNK.x - 40} 170 ${TRUNK.x - 70} 160 ${TRUNK.x - 96} 150M${TRUNK.x + 6} 196C${TRUNK.x + 40} 160 ${TRUNK.x + 80} 140 ${TRUNK.x + 106} 132M${TRUNK.x - 8} 240C${TRUNK.x - 60} 234 ${TRUNK.x - 100} 228 ${TRUNK.x - 130} 222M${TRUNK.x + 8} 236C${TRUNK.x + 60} 228 ${TRUNK.x + 110} 220 ${TRUNK.x + 140} 214`} stroke="#7a4b2a" strokeWidth="9" fill="none" strokeLinecap="round" />
    {[[-14, 300], [6, 270], [-4, 330]].map(([dx, y], i) => <path key={i} d={`M${TRUNK.x + dx} ${y}q6-8 2-16`} stroke="#5a3a22" strokeWidth="2" fill="none" />)}
    {/* crown of green leaves */}
    <g onClick={tapGreenLeaf} filter="url(#gk-shadow)">
      {crown.map(([x, y, r], i) => <path key={i} d={bumpyPath(x, y, r * 0.6, 9, i * 0.7)} fill={i % 2 ? 'url(#gk-leaf)' : '#5fa647'} stroke="#2f6b2a" strokeWidth="2" />)}
      {crown.map(([x, y], i) => <g key={`v${i}`} opacity=".55">{[0, 1, 2].map((k) => <path key={k} d={`M${x - 20 + k * 16} ${y - 8 + (k % 2) * 16}q6-8 12 0q-6 8-12 0z`} fill="#a8d98a" />)}</g>)}
    </g>
    {/* cut-away window into old xylem */}
    <g onClick={tapTrunk} className="gk-hotspot" role="button" tabIndex={0} aria-label="Cut-away window into the old xylem of the trunk" onKeyDown={keyActivate(tapTrunk)}>
      <ellipse cx={TRUNK.x} cy="296" rx="16" ry="30" fill="#d9b07a" stroke="#5a3a22" strokeWidth="2" />
      {[24, 17, 10].map((ry) => <ellipse key={ry} cx={TRUNK.x} cy="296" rx={ry * 0.5} ry={ry} fill="none" stroke="#a5703a" strokeWidth="1.5" />)}
      {resin > 0 && <>
        <path d={`M${TRUNK.x + 12} 290c6 4 8 ${10 + resin * 30} 4 ${14 + resin * 34}c-4 4-10 0-8-6`} fill="#e7a21b" stroke="#a5620a" strokeWidth="1.5" opacity=".95" />
        <ellipse cx={TRUNK.x - 6} cy={300 + resin * 4} rx="4" ry="6" fill="#f3c24a" stroke="#a5620a" />
      </>}
      {!resin && <circle cx={TRUNK.x} cy="296" r="34" fill="none" stroke="#ffd560" strokeWidth="3" strokeDasharray="5 4" className="gk-pulse" />}
    </g>
    <PartLabel show={resin > 0} x={TRUNK.x + 14} y={300} tx={460} ty={300} text="Resin and gum in old xylem" />
    <PartLabel show={soil > 0} x={TRUNK.x + 90} y={420} tx={560} ty={440} text="Wastes into the soil" />
    {/* old yellow leaves */}
    {OLD_LEAVES.filter((l) => !fallen.some((f) => f.id === l.id)).map((leaf) => {
      const dragging = leafDrag && leafDrag.id === leaf.id;
      const at = dragging ? leafDrag : leaf;
      return <g key={leaf.id} transform={`translate(${at.x} ${at.y}) rotate(${leaf.rot})`} {...leafDragProps.dragProps} onPointerDownCapture={() => setLeafDrag({ id: leaf.id, x: leaf.x, y: leaf.y })} role="button" tabIndex={0} aria-label="Old yellow leaf: drag it off the tree" onKeyDown={keyActivate(() => shed(leaf, leaf))} filter="url(#gk-shadow)">
        <path d="M-30 0C-18-15 12-17 34 0C12 17-18 15-30 0Z" fill="#e3c04a" stroke="#a5821a" strokeWidth="1.6" />
        <path d="M-30 0H32" stroke="#b5902a" strokeWidth="1.4" />
        {[-10, 4, 18].map((x) => <circle key={x} cx={x} cy={(x % 3) * 2} r="2.4" fill="#8a6a1a" opacity=".6" />)}
      </g>;
    })}
    {fallen.map((f) => {
      const x = lerp(f.x0, f.x, f.age); const y = lerp(f.y0, f.y, f.age * f.age);
      return <g key={f.id} transform={`translate(${x + Math.sin(f.age * 9) * 10} ${y}) rotate(${f.rot + f.age * 140})`} pointerEvents="none">
        <path d="M-30 0C-18-15 12-17 34 0C12 17-18 15-30 0Z" fill="#d9a83a" stroke="#8a6a1a" strokeWidth="1.6" />
      </g>;
    })}

    {/* leaf close-up with a stoma and gases */}
    <g transform="translate(118 196)">
      <circle r="96" fill="#3b342a" />
      <circle r="90" fill="#9ccf7c" />
      {[[-50, -46], [30, -60], [60, 10], [-60, 30], [10, 60]].map(([dx, dy], i) => <path key={i} d={blobPath(dx, dy, 32, i + 60, 0.16)} fill="#b6dd95" stroke="#6ea653" strokeWidth="2" />)}
      <path d="M0-34C-26-30-26 30 0 34C-6 14-6-14 0-34ZM0-34C26-30 26 30 0 34C6 14 6-14 0-34Z" fill="#e9ef8a" stroke="#7e8e2c" strokeWidth="2" />
      <path d={`M0-30C-${day ? 6 : 2}-10-${day ? 6 : 2} 10 0 30C${day ? 6 : 2} 10 ${day ? 6 : 2}-10 0-30Z`} fill="#2f4a26" />
      {[0, 1, 2].map((i) => <g key={`o${i}`} className="lp-gas-out" style={{ animationDelay: `${i * 0.6}s` }}>
        <circle r="11" fill={gas.out === 'oxygen' ? '#5fb0e6' : '#9a9a9a'} stroke="#fff" strokeWidth="1.5" />
        <text y="4" textAnchor="middle" className="lp-gas">{gas.out === 'oxygen' ? 'O₂' : 'CO₂'}</text>
      </g>)}
      {[0, 1].map((i) => <g key={`i${i}`} className="lp-gas-in" style={{ animationDelay: `${i * 0.9}s` }}>
        <circle r="9" fill={gas.in === 'oxygen' ? '#5fb0e6' : '#9a9a9a'} stroke="#fff" strokeWidth="1.5" opacity=".8" />
        <text y="3" textAnchor="middle" className="lp-gas small">{gas.in === 'oxygen' ? 'O₂' : 'CO₂'}</text>
      </g>)}
      <text y="118" textAnchor="middle" className="gk-scene-text lp-small">{day ? 'Day: O₂ out through stomata' : 'Night: CO₂ out through stomata'}</text>
    </g>
    <SceneFeedback items={L.feedback} />
  </GameStage>;
}

function BodyLevel({ nav }) {
  return <HumanBodyLevel stageProps={{ chapter: CHAPTER, levels: LEVELS, level: nav.level, onLevel: nav.onLevel }} />;
}

const LEVEL_COMPONENTS = {
  body: BodyLevel,
  diffusion: DiffusionLevel,
  photosynthesis: PhotosynthesisLevel,
  feeding: FeedingLevel,
  digestion: DigestionLevel,
  respiration: RespirationLevel,
  heart: HeartLevel,
  'plant-transport': PlantTransportLevel,
  kidney: KidneyLevel,
  'plant-excretion': PlantExcretionLevel,
};

/* ------------------------------------------------------------------ */
/* One quick check per level                                           */
/* ------------------------------------------------------------------ */

function checkFor(level) {
  const c = (question, choices, answer, explanation) => ({ question, choices: choices.map(([value, label]) => ({ value, label })), answer, explanation });
  switch (level) {
    case 'body': return c('Which organ system do the kidneys and the urinary bladder belong to?', [['excretory', 'Excretory system'], ['digestive', 'Digestive system'], ['respiratory', 'Respiratory system']], 'excretory', 'The kidneys filter urea out of the blood as urine, and the urinary bladder stores the urine. Together they are part of the excretory system.');
    case 'diffusion': return c('Grow the body to 7 cells across with no blood vessels. Which cells get no oxygen?', [['inner', 'The inner cells, far from the surface'], ['outer', 'The cells on the surface'], ['none', 'Every cell gets enough oxygen']], 'inner', 'Diffusion is too slow to reach cells deep inside a large body. A transport system carries oxygen to them.');
    case 'photosynthesis': return c('A destarched variegated leaf is kept in sunlight, then tested with iodine. Which part turns blue-black?', [['green', 'Only the green part'], ['pale', 'Only the non-green part'], ['all', 'The whole leaf']], 'green', 'Only the green part has chlorophyll, so only it made starch. Chlorophyll is essential for photosynthesis.');
    case 'feeding': return c('How does Amoeba take in a food particle?', [['pseudo', 'Pseudopodia fuse over it to form a food vacuole'], ['cilia', 'Cilia sweep it to one fixed spot'], ['outside', 'It digests the food outside the cell first']], 'pseudo', 'Temporary finger-like extensions fuse over the food particle and form a food vacuole, where it is broken down.');
    case 'digestion': return c('Why must bile act on the food before pancreatic enzymes?', [['alkaline', 'Bile makes the acidic food alkaline and breaks fat into small globules'], ['protein', 'Bile digests protein into amino acids'], ['acid', 'Bile makes the medium acidic for pepsin']], 'alkaline', 'Food from the stomach is acidic. Bile makes it alkaline so pancreatic enzymes can act, and its salts emulsify fat for lipase.');
    case 'respiration': return c('Where is pyruvate broken down when oxygen is present, and what is released?', [['mito', 'In mitochondria: CO₂, water and a lot of energy'], ['cyto', 'In cytoplasm: lactic acid and a lot of energy'], ['yeast', 'In cytoplasm: ethanol and CO₂']], 'mito', 'With oxygen, pyruvate is broken down in the mitochondria into carbon dioxide and water. This releases much more energy than anaerobic respiration.');
    case 'heart': return c('How many times does blood pass through the human heart in one round of the body?', [['two', 'Twice: double circulation'], ['one', 'Once, as in fish'], ['four', 'Four times, once per chamber']], 'two', 'Blood goes body → right side of the heart → lungs → left side of the heart → body, so it passes through the heart twice.');
    case 'plant-transport': return c('At night the stomata are closed. What mainly pushes water up the xylem then?', [['root', 'Root pressure'], ['transpiration', 'Transpiration pull'], ['phloem', 'ATP in the phloem']], 'root', 'Transpiration stops when stomata close, so root pressure is more important at night. By day, transpiration pull is the main force.');
    case 'kidney': return c('Which of these is normally reabsorbed from the tubule back into the blood?', [['glucose', 'Glucose and amino acids'], ['urea', 'Urea'], ['cells', 'Blood cells, which were filtered out']], 'glucose', 'Useful substances such as glucose, amino acids, salts and much of the water are selectively reabsorbed. Urea stays in the urine.');
    default: return c('Which of these is a way plants get rid of wastes?', [['leaves', 'Storing wastes in old leaves that fall off'], ['kidney', 'Filtering them in nephrons'], ['sweat', 'Sweating them out through the bark']], 'leaves', 'Plants store wastes in vacuoles, in leaves that fall off, or as resins and gums in old xylem. Some wastes go into the soil.');
  }
}
