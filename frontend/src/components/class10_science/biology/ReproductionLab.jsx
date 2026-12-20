import React, { useCallback, useMemo, useRef, useState } from 'react';
import './ReproductionLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import {
  GameStage, ToolTile, MicroscopeView, PartLabel, Gloss, SceneFeedback,
  useGameLoop, useGoals, useFeedback, inCircle, inRect, prefersReducedMotion, svgPoint,
} from '../game/GameKit.jsx';
import {
  TOPIC_MODE, LEVEL_GROUPS, groupOfLevel, makeRng, makeStrand, countDifferences, copyOutcome, BASES,
  makeBacteria, surviveHeat, regrow, plasmodiumNuclei, leishmaniaPullOk, amoebaPullOk,
  FULL_FILAMENT, splitFragment, addCut, regenerationPieces, hydraBudStage, yeastBuds, plantedPartGrows,
  sporeGerminates, canAddToGerm, germComplete, chromosomesAfterGenerations, flowerPartFits, pollinationKind,
  seedGerminates, SEED_PARTS, PUBERTY_CHANGES, pubertyGroup, bodyGrowthRate, reproductiveMaturity,
  MALE_PARTS, FEMALE_PARTS, fertilisationSiteOk, cycleState, dayFromAngle, CYCLE_DAYS, EGG_RELEASE_DAY,
  CONTRACEPTIVES, methodActsAt, reducesStdSpread, pathLengths, pointAlong, nearestAlong, advanceAlong,
} from './reproductionModel.js';

const CHAPTER = 'Chapter 7 · How do Organisms Reproduce?';
const r1 = (v) => Math.round(v * 10) / 10;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const RM = () => prefersReducedMotion();

/* ---------------- Geometry helpers ---------------- */

// Smooth closed (or open) curve through points, using Catmull-Rom → cubic Bézier.
function smooth(pts, closed = true) {
  const n = pts.length;
  if (n < 2) return '';
  const get = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i += 1) {
    const p0 = get(i - 1); const p1 = get(i); const p2 = get(i + 1); const p3 = get(i + 2);
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

// Organic blob outline around (cx, cy).
function blob(cx, cy, rx, ry, t = 0, amp = 0.1, n = 16, seed = 1) {
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + amp * (0.6 * Math.sin(3 * a + t + seed) + 0.4 * Math.sin(5 * a - 1.3 * t + seed * 2.1));
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(pts);
}

const polyD = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${r1(p[0])} ${r1(p[1])}`).join('');

/* ---------------- Interaction helpers ---------------- */

// Same as the kit's useSvgDrag, but finds the SVG from the element itself, so it also works
// when the hook is called in a level component (outside the stage's scene context).
function useDrag({ onStart, onDrag, onDrop, disabled = false } = {}) {
  const handlers = useRef({ onStart, onDrag, onDrop });
  handlers.current = { onStart, onDrag, onDrop };
  const [dragging, setDragging] = useState(false);
  const onPointerDown = useCallback((event) => {
    if (disabled) return;
    event.preventDefault(); event.stopPropagation();
    const target = event.currentTarget; const svg = target.ownerSVGElement;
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

// A draggable SVG group. A tap (no movement) or Enter selects it; a drag drops it at a point.
function DragItem({ id, x, y, label, selected, onSelect, onDropAt, onMoveAt, disabled, children, className = '' }) {
  const start = useRef(null);
  const [off, setOff] = useState(null);
  const { dragProps } = useDrag({
    disabled,
    onStart: (p) => { start.current = p; setOff({ dx: 0, dy: 0 }); },
    onDrag: (p) => { setOff({ dx: p.x - start.current.x, dy: p.y - start.current.y }); onMoveAt?.(p, id); },
    onDrop: (p) => {
      const moved = Math.hypot(p.x - start.current.x, p.y - start.current.y);
      setOff(null);
      if (moved < 6) onSelect?.(id); else onDropAt?.(p, id);
    },
  });
  return <g transform={`translate(${r1(x + (off?.dx || 0))} ${r1(y + (off?.dy || 0))})`} {...dragProps}
    tabIndex={disabled ? -1 : 0} role="button" aria-label={label} aria-pressed={selected || undefined}
    className={`repro-drag ${selected ? 'is-selected' : ''} ${off ? 'is-dragging' : ''} ${className}`}
    onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect?.(id); } }}>
    {children}
  </g>;
}

// A clickable/focusable target in the scene (keyboard path for drag-and-drop).
function Hot({ label, onActivate, children, className = '' }) {
  return <g className={`gk-hotspot ${className}`} role="button" tabIndex={0} aria-label={label}
    onClick={onActivate} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onActivate?.(); } }}>{children}</g>;
}

// Records a free swipe across the scene (pointer down → move → up), for cutting.
function SwipeLayer({ onSwipe, onTrail, x = 0, y = 0, w = 840, h = 470 }) {
  const startRef = useRef(null);
  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = svgPoint(e.currentTarget.ownerSVGElement, e.clientX, e.clientY);
    startRef.current = p; onTrail?.([p, p]);
  };
  const onPointerMove = (e) => {
    if (!startRef.current) return;
    onTrail?.([startRef.current, svgPoint(e.currentTarget.ownerSVGElement, e.clientX, e.clientY)]);
  };
  const onPointerUp = (e) => {
    if (!startRef.current) return;
    const a = startRef.current; const b = svgPoint(e.currentTarget.ownerSVGElement, e.clientX, e.clientY);
    startRef.current = null; onTrail?.(null);
    if (Math.hypot(b.x - a.x, b.y - a.y) > 24) onSwipe(a, b);
  };
  return <rect x={x} y={y} width={w} height={h} fill="transparent" style={{ touchAction: 'none', cursor: 'crosshair' }}
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => { startRef.current = null; onTrail?.(null); }} />;
}

// x where segment a–b crosses the horizontal line y (or null).
function crossX(a, b, y) {
  if ((a.y - y) * (b.y - y) > 0 || a.y === b.y) return null;
  return a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x);
}

function Trail({ line }) {
  if (!line) return null;
  return <line x1={line[0].x} y1={line[0].y} x2={line[1].x} y2={line[1].y} className="repro-trail" />;
}

// Common level state: goals, feedback, selection.
function useLevel(goals) {
  const fb = useFeedback();
  const g = useGoals(goals);
  // Only set state when a goal is new, so per-frame effects do not keep re-rendering.
  const complete = (id) => { if (!g.done.has(id)) g.complete(id); };
  return { ...fb, ...g, complete };
}

function Stage({ lv, levelProps, children, ...rest }) {
  return <GameStage chapter={CHAPTER} goals={rest.goals} done={lv.done} stars={lv.stars} celebrate={lv.allDone}
    levels={levelProps.levels} level={levelProps.level} onLevel={levelProps.onLevel} {...rest}>
    <ReproDefs />
    {children}
    <SceneFeedback items={lv.feedback} />
  </GameStage>;
}

/* ---------------- Shared art ---------------- */

function ReproDefs() {
  return <defs>
    <radialGradient id="rp-cyto" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#f3f8e8" /><stop offset=".7" stopColor="#d5e6bf" /><stop offset="1" stopColor="#a9c690" /></radialGradient>
    <radialGradient id="rp-cyto-pink" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#fdf0ee" /><stop offset=".7" stopColor="#f2cfc8" /><stop offset="1" stopColor="#d79f95" /></radialGradient>
    <radialGradient id="rp-cyto-blue" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#eef4fb" /><stop offset=".7" stopColor="#c9dbef" /><stop offset="1" stopColor="#93b2d6" /></radialGradient>
    <radialGradient id="rp-hydra" cx="35%" cy="30%" r="85%"><stop offset="0" stopColor="#d7f2a3" /><stop offset=".6" stopColor="#97cf5a" /><stop offset="1" stopColor="#5d9a32" /></radialGradient>
    <linearGradient id="rp-hydra-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6ea93c" /><stop offset=".45" stopColor="#c4ea8a" /><stop offset="1" stopColor="#6aa23a" /></linearGradient>
    <linearGradient id="rp-planaria" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d99a6e" /><stop offset=".5" stopColor="#b8693f" /><stop offset="1" stopColor="#80421f" /></linearGradient>
    <linearGradient id="rp-planaria-new" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7e6d2" /><stop offset="1" stopColor="#e2bf9c" /></linearGradient>
    <linearGradient id="rp-pond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fb8c9" /><stop offset=".6" stopColor="#3f8ea5" /><stop offset="1" stopColor="#23667e" /></linearGradient>
    <linearGradient id="rp-underwater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd8de" /><stop offset=".55" stopColor="#5faebb" /><stop offset="1" stopColor="#2f7486" /></linearGradient>
    <linearGradient id="rp-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c99b6b" /><stop offset="1" stopColor="#8e6239" /></linearGradient>
    <linearGradient id="rp-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7efe1" /><stop offset="1" stopColor="#eadcc4" /></linearGradient>
    <radialGradient id="rp-bread" cx="40%" cy="35%" r="75%"><stop offset="0" stopColor="#f6e2b8" /><stop offset=".75" stopColor="#e8c88e" /><stop offset="1" stopColor="#c7975a" /></radialGradient>
    <radialGradient id="rp-potato" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#f5e3b5" /><stop offset=".7" stopColor="#dcbf81" /><stop offset="1" stopColor="#ae8a4e" /></radialGradient>
    <radialGradient id="rp-fleshy" cx="38%" cy="32%" r="80%"><stop offset="0" stopColor="#b6e08d" /><stop offset=".6" stopColor="#6eae47" /><stop offset="1" stopColor="#3e7a2b" /></radialGradient>
    <radialGradient id="rp-yeast" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#fffaf0" /><stop offset=".7" stopColor="#f0e2c4" /><stop offset="1" stopColor="#cdb488" /></radialGradient>
    <radialGradient id="rp-egg" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#fff9ec" /><stop offset=".7" stopColor="#f6e1b8" /><stop offset="1" stopColor="#dcb57a" /></radialGradient>
    <radialGradient id="rp-ovary-fruit" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#c8ea8a" /><stop offset=".7" stopColor="#7fb84a" /><stop offset="1" stopColor="#4d8a2c" /></radialGradient>
    <radialGradient id="rp-seed" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#e2b77a" /><stop offset=".7" stopColor="#a8723c" /><stop offset="1" stopColor="#6e4521" /></radialGradient>
    <radialGradient id="rp-gram-open" cx="40%" cy="35%" r="80%"><stop offset="0" stopColor="#fff2c6" /><stop offset=".7" stopColor="#f0d58c" /><stop offset="1" stopColor="#c9a453" /></radialGradient>
    <linearGradient id="rp-organ-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2b8ae" /><stop offset=".6" stopColor="#d9857a" /><stop offset="1" stopColor="#b25f55" /></linearGradient>
    <linearGradient id="rp-lining" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c64f4f" /><stop offset="1" stopColor="#9e3036" /></linearGradient>
    <linearGradient id="rp-duct" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f3d3a0" /><stop offset="1" stopColor="#dca868" /></linearGradient>
    <linearGradient id="rp-board" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c99b62" /><stop offset="1" stopColor="#a9773f" /></linearGradient>
    <pattern id="rp-cork" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#c8995f" /><circle cx="5" cy="6" r="1.6" fill="#a87a43" /><circle cx="15" cy="15" r="1.3" fill="#b88a52" /><circle cx="17" cy="4" r="1" fill="#e0b47a" /><circle cx="7" cy="17" r="1.1" fill="#9d7039" /></pattern>
    <pattern id="rp-woodgrain" width="160" height="26" patternUnits="userSpaceOnUse"><rect width="160" height="26" fill="url(#rp-wood)" /><path d="M0 8c40-4 80 4 160 0M0 19c50 3 90-4 160 1" stroke="#7a5230" strokeOpacity=".28" fill="none" strokeWidth="1.4" /></pattern>
    <pattern id="rp-cloth" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#eef3f6" /><path d="M0 5h10M5 0v10" stroke="#c9d6de" strokeWidth="1" /></pattern>
    <pattern id="rp-grass" width="24" height="16" patternUnits="userSpaceOnUse"><rect width="24" height="16" fill="#7cb956" /><path d="M3 16l2-9 2 9M13 16l1-11 2 11M19 16l2-7 1 7" fill="#5e9c3e" /></pattern>
  </defs>;
}

function Sky({ sun = true, sunX = 720, sunY = 70 }) {
  return <g>
    <rect width="840" height="470" fill="url(#gk-sky)" />
    {sun && <><circle cx={sunX} cy={sunY} r="70" fill="url(#gk-sun)" /><circle cx={sunX} cy={sunY} r="26" fill="#ffe27a" /></>}
    <path d="M60 80c14-16 40-16 52 0 14-6 30 2 30 14H48c-4-8 2-14 12-14z" fill="#fff" opacity=".9" />
    <path d="M420 54c12-13 34-13 44 0 12-5 26 2 26 12h-80c-3-7 1-12 10-12z" fill="#fff" opacity=".8" />
  </g>;
}

function Hills({ y = 300 }) {
  return <g>
    <path d={`M0 ${y}C120 ${y - 50} 240 ${y - 40} 360 ${y - 10}S620 ${y - 60} 840 ${y - 20}V470H0z`} fill="#a6d07f" />
    <path d={`M0 ${y + 30}C160 ${y} 300 ${y + 20} 460 ${y + 10}S720 ${y - 10} 840 ${y + 20}V470H0z`} fill="#86bf62" />
  </g>;
}

function Bench({ y = 360 }) {
  return <g>
    <rect y={y} width="840" height={470 - y} fill="url(#rp-woodgrain)" />
    <rect y={y} width="840" height="6" fill="#e2bb8a" />
    <rect y={y + 6} width="840" height="4" fill="#6f4a2a" opacity=".35" />
  </g>;
}

function Wall() {
  return <g>
    <rect width="840" height="470" fill="url(#rp-wall)" />
    <path d="M0 0h840" stroke="#d9c8aa" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${i * 120} 0v360`} stroke="#e4d4b8" strokeWidth="1" />)}
  </g>;
}

// Body tissue backdrop for the human levels: calm, soft, like an anatomy board.
function TissueBoard() {
  return <g>
    <rect width="840" height="470" fill="url(#gk-tissue)" />
    <rect width="840" height="470" fill="#fff7f0" opacity=".62" />
  </g>;
}

function Bacterium({ x, y, rot = 0, s = 1, fill = 'url(#rp-cyto)', dead = false, flag = true }) {
  return <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${s})`} opacity={dead ? 0.35 : 1}>
    {flag && !dead && <path d="M-22 0c-8 -6 -14 6 -22 0s-12 6 -18 2" fill="none" stroke="#6b7c5a" strokeWidth="1.4" />}
    <rect x="-22" y="-9" width="44" height="18" rx="9" fill={dead ? '#9a9a90' : fill} stroke={dead ? '#6f6f66' : '#4f6b3c'} strokeWidth="1.4" />
    <path d="M-12 -2c6 -4 12 4 18 0" fill="none" stroke={dead ? '#666' : '#6a4f9a'} strokeWidth="2" strokeLinecap="round" opacity=".7" />
    <rect x="-16" y="-6" width="20" height="4" rx="2" fill="#fff" opacity=".45" />
  </g>;
}

// Tiny water flea (Daphnia) as Hydra food.
function Daphnia({ s = 1 }) {
  return <g transform={`scale(${s})`} filter="url(#gk-shadow)">
    <path d="M-12 -2c0-10 10-14 18-10s10 14 4 20-20 4-22-10z" fill="#e6c88a" stroke="#9c7a3c" strokeWidth="1.2" />
    <circle cx="-6" cy="-6" r="2.6" fill="#2b2a26" />
    <path d="M-10 -8c-8-8-14-4-16-10M-8 -10c-2-10 4-14 0-18" stroke="#9c7a3c" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    <path d="M2 4c2 3 6 3 8 1" stroke="#c05a3c" strokeWidth="2" fill="none" />
  </g>;
}

// Generic label chip drawn in the scene (for drag-a-label games).
function Chip({ text, w, tone = 'paper', selected }) {
  const width = w || Math.max(70, text.length * 7.2 + 22);
  return <g>
    <rect x={-width / 2} y={-15} width={width} height={30} rx={15} className={`repro-chip repro-chip-${tone} ${selected ? 'sel' : ''}`} filter="url(#gk-shadow)" />
    <text x="0" y="5" textAnchor="middle" className="repro-chip-text">{text}</text>
  </g>;
}

// Dropper with a coloured liquid.
function Dropper({ color = '#f3d36b', label }) {
  return <g filter="url(#gk-shadow)">
    <path d="M-9 -54h18v10h-18z" fill="#c4553f" />
    <path d="M-12 -46h24l-3 6h-18z" fill="#a34331" />
    <path d="M-6 -40h12v34l-6 12-6-12z" fill="url(#gk-glass)" stroke="#7d8f97" strokeWidth="1.2" />
    <path d="M-5 -24h10v18l-5 10-5-10z" fill={color} opacity=".85" />
    {label && <text x="0" y="24" textAnchor="middle" className="repro-mini">{label}</text>}
  </g>;
}

/* =====================================================================
   7.1  DNA copier
   ===================================================================== */

const BASE_COLORS = { A: '#5fa35a', T: '#e0903c', G: '#8a62b8', C: '#3f86c4' };
const DNA_X0 = 178; const DNA_STEP = 70; const DNA_LEN = 8;

function BaseTile({ base, x, y, state = 'ok', s = 1 }) {
  const fill = base ? BASE_COLORS[base] : '#ffffff';
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-24 -20h48a6 6 0 0 1 6 6v20l-30 16-30-16v-20a6 6 0 0 1 6-6z" fill={base ? fill : '#fffdf6'} fillOpacity={base ? 1 : 0.55}
      stroke={state === 'bad' ? '#c0392b' : state === 'current' ? '#f2b632' : base ? '#2b2a26' : '#8f9a7d'} strokeWidth={state === 'bad' || state === 'current' ? 3.5 : 1.6}
      strokeDasharray={base ? undefined : '5 4'} filter={base ? 'url(#gk-shadow)' : undefined} />
    {base && <path d="M-20 -16h40v6h-40z" fill="#fff" opacity=".28" />}
    {base && <text y="7" textAnchor="middle" className="repro-base">{base}</text>}
    {!base && state === 'current' && <text y="7" textAnchor="middle" className="repro-base dim">?</text>}
  </g>;
}

function Capsule({ x, y, w, h, fill = 'url(#rp-cyto)', dead }) {
  const d = `M${x + h / 2} ${y}H${x + w - h / 2}A${h / 2} ${h / 2} 0 0 1 ${x + w - h / 2} ${y + h}H${x + h / 2}A${h / 2} ${h / 2} 0 0 1 ${x + h / 2} ${y}z`;
  return <g opacity={dead ? 0.55 : 1}>
    <path d={d} fill={dead ? '#b8b5a8' : fill} stroke={dead ? '#77736a' : '#4f6b3c'} strokeWidth="5" filter="url(#gk-shadow)" />
    <path d={d} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" transform={`translate(0 3)`} />
    <Gloss d={d} opacity={0.5} />
  </g>;
}

const DNA_GOALS = [
  { id: 'exact', label: 'Make a perfect copy: 0 changes' },
  { id: 'variant', label: 'Make a copy with 1 or 2 changes: a variant that lives' },
  { id: 'dies', label: 'Find out what 3 or more changes do to a cell' },
];

function DnaLevel(props) {
  const lv = useLevel(DNA_GOALS);
  const [round, setRound] = useState(0);
  const parent = useMemo(() => makeStrand(DNA_LEN, 7 + round * 13), [round]);
  const fresh = () => ({ copy: Array(DNA_LEN).fill(null), auto: Array(DNA_LEN).fill(false), pos: 0, started: false, split: 0 });
  const [s, setS] = useState(fresh);
  const rng = useRef(makeRng(99));
  const speed = 0.3 + round * 0.06; // slots per second the enzyme waits
  const filled = s.copy.every(Boolean);
  const cur = Math.min(DNA_LEN - 1, Math.floor(s.pos));
  const changes = filled ? countDifferences(parent, s.copy) : countDifferences(parent.slice(0, cur), s.copy.slice(0, cur));
  const outcome = filled ? copyOutcome(changes) : null;
  const reported = useRef(false);

  const wrongFor = (b) => { const others = BASES.filter((x) => x !== b); return others[Math.floor(rng.current() * 3)]; };

  useGameLoop((dt) => setS((o) => {
    const done = o.copy.every(Boolean);
    if (done) return o.split < 1 ? { ...o, split: Math.min(1, o.split + (RM() ? 1 : dt / 1.1)) } : o;
    if (!o.started) return o;
    const i = Math.floor(o.pos); const pos = o.pos + dt * speed;
    if (Math.floor(pos) > i && !o.copy[i]) {
      const copy = [...o.copy]; const auto = [...o.auto];
      copy[i] = wrongFor(parent[i]); auto[i] = true;
      return { ...o, pos: i + 1, copy, auto };
    }
    return { ...o, pos };
  }), true);

  React.useEffect(() => {
    if (!filled) { reported.current = false; return; }
    if (reported.current) return; reported.current = true;
    const n = countDifferences(parent, s.copy); const out = copyOutcome(n);
    if (out === 'identical') { lv.complete('exact'); lv.show('Exact copy: both cells get the same DNA', { x: 420, y: 70, tone: 'good' }); }
    if (out === 'variant') { lv.complete('variant'); lv.show(`${n} change${n > 1 ? 's' : ''}: a new variant, and it still lives`, { x: 620, y: 70, tone: 'good' }); }
    if (out === 'dies') { lv.complete('dies'); lv.show('Too many changes: this new cell dies', { x: 620, y: 70, tone: 'bad', ms: 3600 }); }
  }, [filled]); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (base) => {
    if (filled) return;
    const i = Math.floor(s.pos);
    if (base !== parent[i]) lv.show(`Copying error: ${parent[i]} copied as ${base}`, { x: DNA_X0 + i * DNA_STEP, y: 286, tone: 'bad' });
    setS((o) => { const copy = [...o.copy]; copy[Math.floor(o.pos)] = base; return { ...o, copy, pos: Math.floor(o.pos) + 1, started: true }; });
  };
  const dropBase = (p, base) => {
    if (inRect(p, { x: 130, y: 170, w: 600, h: 90 })) place(base);
    else lv.show('Drop the base on the new strand', { x: p.x, y: p.y - 30, tone: 'bad' });
  };
  const again = () => { setRound((r) => r + 1); setS(fresh()); };

  const enzymeX = DNA_X0 + (Math.min(s.pos, DNA_LEN - 0.01)) * DNA_STEP - DNA_STEP / 2 + DNA_STEP / 2;
  const timeLeft = 1 - (s.pos - Math.floor(s.pos));

  return <Stage lv={lv} levelProps={props} goals={DNA_GOALS} theme="micro" title="DNA copier"
    instruction="Drag the matching base onto the new strand before the copying enzyme moves on. Then the cell divides."
    rule="DNA copy + cell apparatus → 2 cells. Copying is never perfectly exact."
    tray={BASES.map((b) => <ToolTile key={b} label={`Base ${b}`} onUse={() => place(b)} disabled={filled}
      icon={<svg viewBox="0 0 32 32"><path d="M6 6h20v12l-10 8-10-8z" fill={BASE_COLORS[b]} stroke="#2b2a26" /><text x="16" y="17" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">{b}</text></svg>} />)}
    footer={filled ? <button type="button" className="gk-btn" onClick={again}>Copy again (faster)</button> : null}>
    <rect width="840" height="470" fill="url(#rp-pond)" />
    {[...Array(14)].map((_, i) => <circle key={i} cx={(i * 131) % 840} cy={(i * 67) % 470} r={2 + (i % 3)} fill="#fff" opacity=".18" />)}
    {!filled || s.split < 0.02 ? <g>
      <path d="M40 210c-20 -10 -30 12 -48 2" stroke="#4f6b3c" strokeWidth="3" fill="none" />
      <Capsule x={36} y={34} w={768} h={350} />
      {[...Array(22)].map((_, i) => <circle key={i} cx={110 + ((i * 97) % 620)} cy={70 + ((i * 53) % 290)} r="2.6" fill="#7c9a5c" opacity=".55" />)}
      <text x="96" y="125" className="gk-scene-text" textAnchor="middle">Parent</text>
      <text x="96" y="143" className="gk-scene-text" textAnchor="middle">DNA</text>
      <path d={`M${DNA_X0 - 40} 100H${DNA_X0 + 7 * DNA_STEP + 40}`} stroke="#6a4f9a" strokeWidth="5" strokeLinecap="round" />
      {parent.map((b, i) => <BaseTile key={i} base={b} x={DNA_X0 + i * DNA_STEP} y={120} />)}
      <text x="96" y="222" className="gk-scene-text" textAnchor="middle">New</text>
      <text x="96" y="240" className="gk-scene-text" textAnchor="middle">copy</text>
      <path d={`M${DNA_X0 - 40} 252H${DNA_X0 + 7 * DNA_STEP + 40}`} stroke="#6a4f9a" strokeWidth="5" strokeLinecap="round" opacity=".6" />
      {s.copy.map((b, i) => <BaseTile key={i} base={b} x={DNA_X0 + i * DNA_STEP} y={222}
        state={b ? (b !== parent[i] ? 'bad' : 'ok') : i === cur ? 'current' : 'empty'} />)}
      {!filled && <g transform={`translate(${r1(enzymeX)} 172)`} className="repro-enzyme">
        <path d={blob(0, 0, 30, 18, s.pos * 3, 0.12, 12, 3)} fill="url(#gk-nucleus)" stroke="#3f2d63" strokeWidth="2" filter="url(#gk-shadow)" />
        <path d={`M-22 22A24 24 0 0 0 ${r1(-22 + 44 * timeLeft)} 22`} stroke="#f2b632" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="-8" cy="-5" r="3" fill="#fff" opacity=".6" />
      </g>}
      <text x="760" y="232" className="gk-scene-text" textAnchor="middle">{changes}</text>
      <text x="760" y="250" className="repro-mini" textAnchor="middle">changes</text>
      <text x="420" y="300" textAnchor="middle" className="repro-mini">{s.started ? 'Bases in the cell: drag one down to the yellow slot' : 'Drag the first base to start copying'}</text>
      {BASES.map((b, i) => <DragItem key={b} id={b} x={300 + i * 80} y={344} label={`Base ${b}: drag to the new strand`} onSelect={place} onDropAt={dropBase} disabled={filled}>
        <circle r="30" fill="#fff" opacity=".35" />
        <BaseTile base={b} x={0} y={0} s={0.9} />
      </DragItem>)}
    </g> : <DividedCells parent={parent} copy={s.copy} t={s.split} outcome={outcome} />}
  </Stage>;
}

function DividedCells({ parent, copy, t, outcome }) {
  const k = 1 - (1 - t) ** 3;
  const lx = lerp(420, 220, k); const rx = lerp(420, 620, k);
  const strip = (strand, cx, compare) => strand.map((b, i) => <BaseTile key={i} base={b} x={cx - 140 + i * 40} y={230} s={0.55}
    state={compare && b !== compare[i] ? 'bad' : 'ok'} />);
  return <g>
    <g opacity={k}>
      <Capsule x={lx - 190} y={120} w={380} h={200} />
      {strip(parent, lx)}
      <text x={lx} y={160} textAnchor="middle" className="gk-scene-text">Daughter cell 1</text>
      <text x={lx} y={290} textAnchor="middle" className="repro-mini">gets one copy</text>
    </g>
    <g opacity={k}>
      <Capsule x={rx - 190} y={120} w={380} h={200} dead={outcome === 'dies' && k > 0.9} />
      {strip(copy, rx, parent)}
      <text x={rx} y={160} textAnchor="middle" className="gk-scene-text">Daughter cell 2</text>
      <text x={rx} y={290} textAnchor="middle" className="repro-mini">{outcome === 'identical' ? 'identical to cell 1' : outcome === 'variant' ? 'a variant: small change, still lives' : 'too many changes: it dies'}</text>
    </g>
    {k > 0.95 && <text x="420" y="370" textAnchor="middle" className="gk-scene-text light">{outcome === 'identical' ? 'Two identical cells' : outcome === 'variant' ? 'Two similar but not identical cells' : 'Only one cell survives'}</text>}
  </g>;
}

/* =====================================================================
   7.1.1  Variation in a pond
   ===================================================================== */

const POND_GOALS = [
  { id: 'survive', label: 'Heat the varied pond to 32 °C or more: some bacteria survive' },
  { id: 'regrow', label: 'Let the survivors divide and refill the pond' },
  { id: 'wipe', label: 'Heat a pond of identical bacteria and compare' },
];
const tempFromSun = (y) => r1(27 + ((y - 40) / 130) * 9);
const tolColor = (t) => `hsl(${Math.round(clamp(215 - ((t - 26) / 9) * 195, 15, 215))} 62% 60%)`;

function PondLevel(props) {
  const lv = useLevel(POND_GOALS);
  const [kind, setKind] = useState('varied');
  const [gen, setGen] = useState(0);
  const [tols, setTols] = useState(() => makeBacteria({ variation: 4, seed: 3 }));
  const [sunY, setSunY] = useState(40);
  const [time, setTime] = useState(0);
  const temp = tempFromSun(sunY);
  const alive = surviveHeat(tols, temp);
  const nAlive = alive.filter(Boolean).length;
  const spots = useMemo(() => { const rng = makeRng(17); return tols.map(() => ({ a: rng() * Math.PI * 2, r: Math.sqrt(rng()), ph: rng() * 6, rot: rng() * 180 })); }, [tols.length]); // eslint-disable-line
  useGameLoop((dt) => setTime((t) => t + dt), !RM());

  const checkHeat = (y) => {
    const T = tempFromSun(y); const n = surviveHeat(tols, T).filter(Boolean).length;
    if (kind === 'varied' && T >= 32 && n > 0) { lv.complete('survive'); lv.show(`${n} heat-tolerant variants survive at ${T} °C`, { x: 420, y: 210, tone: 'good' }); }
    else if (kind === 'same' && n === 0) { lv.complete('wipe'); lv.show('No variation: every bacterium dies together', { x: 420, y: 210, tone: 'bad', ms: 3400 }); }
    else if (n === 0) lv.show('Too hot for all. Move the sun up.', { x: 420, y: 210, tone: 'bad' });
  };
  const { dragProps } = useDrag({ onDrag: (p) => setSunY(clamp(p.y, 40, 170)), onDrop: (p) => checkHeat(clamp(p.y, 40, 170)) });
  const choose = (k) => { setKind(k); setGen(0); setSunY(40); setTols(makeBacteria({ variation: k === 'varied' ? 4 : 0, seed: 3 })); };
  const divide = () => {
    if (!nAlive || nAlive === tols.length) return;
    setTols(regrow({ tolerances: tols, temperature: temp, seed: 5 + gen })); setGen((g) => g + 1);
    if (kind === 'varied') { lv.complete('regrow'); lv.show('Heat-tolerant survivors refill the pond', { x: 420, y: 210, tone: 'good' }); }
  };
  const sunX = 420;
  const glow = (sunY - 40) / 130;

  return <Stage lv={lv} levelProps={props} goals={POND_GOALS} theme="plant" title="Variation saves the pond"
    instruction="Drag the sun down to heat the pond. Colour shows how much heat each bacterium can take."
    rule="Variation → some individuals survive when the niche changes."
    tray={<>
      <ToolTile label="Varied bacteria" active={kind === 'varied'} onUse={() => choose('varied')} icon={<svg viewBox="0 0 32 32">{[0, 1, 2].map((i) => <rect key={i} x="4" y={5 + i * 9} width="24" height="6" rx="3" fill={tolColor(27 + i * 3.5)} />)}</svg>} />
      <ToolTile label="Identical bacteria" active={kind === 'same'} onUse={() => choose('same')} icon={<svg viewBox="0 0 32 32">{[0, 1, 2].map((i) => <rect key={i} x="4" y={5 + i * 9} width="24" height="6" rx="3" fill={tolColor(30)} />)}</svg>} />
    </>}
    footer={<button type="button" className="gk-btn" disabled={!nAlive || nAlive === tols.length} onClick={divide}>Survivors divide</button>}>
    <Sky sun={false} />
    <rect width="840" height="470" fill="#ffb14a" opacity={glow * 0.22} />
    <Hills y={230} />
    <ellipse cx="420" cy="338" rx="380" ry="118" fill="#5d8f3e" />
    <ellipse cx="420" cy="340" rx="362" ry="104" fill="url(#rp-pond)" />
    <ellipse cx="420" cy="300" rx="300" ry="30" fill="#fff" opacity=".12" />
    {[90, 130, 720, 760].map((x, i) => <g key={x}><path d={`M${x} 320q${i % 2 ? 6 : -6} -60 ${i % 2 ? -4 : 4} -110`} stroke="#4b7a2f" strokeWidth="4" fill="none" /><ellipse cx={x + (i % 2 ? -4 : 4)} cy={214} rx="6" ry="18" fill="#7a4e2a" /></g>)}
    {tols.map((t, i) => {
      const sp = spots[i] || spots[0]; const isAlive = alive[i];
      const x = 420 + Math.cos(sp.a) * sp.r * 320 + (isAlive ? Math.sin(time * 0.8 + sp.ph) * 6 : 0);
      const y = 345 + Math.sin(sp.a) * sp.r * 78 + (isAlive ? Math.cos(time + sp.ph) * 3 : 14);
      return <Bacterium key={`${gen}-${i}`} x={x} y={y} rot={sp.rot + (isAlive ? time * 10 : 0)} s={0.62} fill={tolColor(t)} dead={!isAlive} />;
    })}
    <g transform={`translate(${sunX} ${sunY})`} {...dragProps} tabIndex={0} role="slider" aria-label="Sun: drag down to heat the pond" aria-valuenow={temp} aria-valuemin={27} aria-valuemax={36}
      onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const y = clamp(sunY + (e.key === 'ArrowDown' ? 13 : -13), 40, 170); setSunY(y); checkHeat(y); } }} className="repro-drag">
      <circle r={70 + glow * 30} fill="url(#gk-sun)" />
      <circle r="30" fill="#ffd84d" stroke="#f2a51a" strokeWidth="3" />
      {[...Array(10)].map((_, i) => <path key={i} d="M0 -38v-12" transform={`rotate(${i * 36})`} stroke="#f2a51a" strokeWidth="4" strokeLinecap="round" />)}
      <path d="M-10 -6a4 4 0 0 1 0 0M10 -6" stroke="#8a5a12" strokeWidth="3" strokeLinecap="round" />
      <path d="M-9 8q9 7 18 0" stroke="#8a5a12" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M0 52l-8 -8h16z" fill="#2b2a26" opacity=".5" />
    </g>
    <g transform="translate(790 230)" filter="url(#gk-shadow)">
      <rect x="-12" y="-120" width="24" height="170" rx="12" fill="#fff" stroke="#6c757d" strokeWidth="2" />
      <rect x="-5" y={-110 + (1 - (temp - 26) / 11) * 150} width="10" height={(temp - 26) / 11 * 150 + 10} rx="5" fill="#d8453a" />
      <circle cy="58" r="17" fill="#d8453a" stroke="#6c757d" strokeWidth="2" />
      {[28, 30, 32, 34, 36].map((t) => <path key={t} d={`M-12 ${-110 + (1 - (t - 26) / 11) * 150}h8`} stroke="#6c757d" strokeWidth="1.5" />)}
    </g>
    <text x="748" y="98" textAnchor="end" className="gk-scene-text">{temp} °C</text>
    <g transform="translate(70 250)">
      <path d="M0 0v80" stroke="#7a4e2a" strokeWidth="6" />
      <rect x="-48" y="-30" width="96" height="44" rx="6" fill="#f4e2c0" stroke="#7a4e2a" strokeWidth="3" filter="url(#gk-shadow)" />
      <text y="-10" textAnchor="middle" className="repro-mini">alive</text>
      <text y="9" textAnchor="middle" className="repro-tally">{nAlive} / {tols.length}</text>
    </g>
  </Stage>;
}

/* =====================================================================
   7.2  Yeast budding under the microscope (Activity 7.1)
   ===================================================================== */

const YEAST_GOALS = [
  { id: 'sugar', label: 'Add sugar solution to the yeast' },
  { id: 'bud', label: 'Watch a bud grow out of a yeast cell' },
  { id: 'colony', label: 'Grow a colony of 12 yeast cells' },
];
const FIELD = { x: 420, y: 235, r: 205 };

function YeastCell({ c, t }) {
  const wob = Math.sin(t * 1.3 + c.ph) * 0.6;
  return <g transform={`translate(${r1(c.x)} ${r1(c.y)}) rotate(${r1(c.rot)})`}>
    {c.bud >= 0 && <g transform={`rotate(${r1(c.budA - c.rot)})`}>
      <ellipse cx={18 + 9 * c.bud} cy="0" rx={4 + 10 * c.bud} ry={3.5 + 8.5 * c.bud} fill="url(#rp-yeast)" stroke="#9c845a" strokeWidth="1.3" />
    </g>}
    <ellipse rx={20 + wob} ry="16" fill="url(#rp-yeast)" stroke="#9c845a" strokeWidth="1.6" filter="url(#gk-shadow)" />
    <ellipse cx="5" cy="3" rx="7" ry="6" fill="#d9e8ee" opacity=".7" />
    <circle cx="-6" cy="-3" r="3.4" fill="#8b6fae" opacity=".8" />
    <ellipse cx="-8" cy="-8" rx="7" ry="3" fill="#fff" opacity=".6" />
  </g>;
}

function YeastLevel(props) {
  const lv = useLevel(YEAST_GOALS);
  const rng = useRef(makeRng(21));
  const [food, setFood] = useState(null);
  const [sel, setSel] = useState(null);
  const [st, setSt] = useState(() => ({ t: 0, cells: [
    { x: 380, y: 210, rot: 20, bud: -1, budA: 0, cool: 0.5, ph: 1 },
    { x: 470, y: 270, rot: -30, bud: -1, budA: 0, cool: 1.5, ph: 2 },
    { x: 440, y: 160, rot: 70, bud: -1, budA: 0, cool: 2.4, ph: 3 },
  ], budsDone: 0 }));

  useGameLoop((dt) => setSt((o) => {
    const t = o.t + dt;
    if (!yeastBuds(food)) return { ...o, t };
    const k = RM() ? 6 : 1;
    const cells = o.cells.map((c) => ({ ...c }));
    let budsDone = o.budsDone;
    for (const c of o.cells.length < 24 ? cells.slice() : []) {
      if (c.bud < 0) {
        c.cool -= dt * k;
        if (c.cool <= 0) {
          for (let tries = 0; tries < 10; tries += 1) {
            const a = rng.current() * 360; const rad = (a * Math.PI) / 180;
            const nx = c.x + Math.cos(rad) * 36; const ny = c.y + Math.sin(rad) * 30;
            const ok = Math.hypot(nx - FIELD.x, ny - FIELD.y) < FIELD.r - 30 && cells.every((o2) => o2 === c || Math.hypot(o2.x - nx, o2.y - ny) > 30);
            if (ok) { c.bud = 0; c.budA = a; break; }
          }
          if (c.bud < 0) c.cool = 3;
        }
      } else {
        c.bud += dt * 0.5 * k;
        if (c.bud >= 1) {
          const rad = (c.budA * Math.PI) / 180;
          cells.push({ x: c.x + Math.cos(rad) * 36, y: c.y + Math.sin(rad) * 30, rot: c.budA, bud: -1, budA: 0, cool: 0.8 + rng.current() * 1.4, ph: rng.current() * 6 });
          c.bud = -1; c.cool = 1 + rng.current() * 1.5; budsDone += 1;
        }
      }
    }
    return { t, cells, budsDone };
  }), true);

  React.useEffect(() => { if (st.budsDone > 0) lv.complete('bud'); if (st.cells.length >= 12) lv.complete('colony'); }, [st.budsDone, st.cells.length]); // eslint-disable-line
  const firstBud = st.cells.find((c) => c.bud > 0.3);

  const apply = (what, p = { x: 420, y: 235 }) => {
    if (what === 'sugar') { setFood('sugar'); lv.complete('sugar'); lv.show('Sugar is food: the yeast starts to bud', { x: p.x, y: p.y - 40, tone: 'good' }); }
    else { if (food !== 'sugar') setFood('water'); lv.show('No sugar: the yeast hardly grows', { x: p.x, y: p.y - 40, tone: 'bad' }); }
    setSel(null);
  };
  const drop = (p, id) => { if (inCircle(p, FIELD, FIELD.r)) apply(id, p); else lv.show('Drop it on the slide', { x: p.x, y: p.y - 30, tone: 'bad' }); };
  const pick = (id) => (sel === id ? setSel(null) : setSel(id));

  return <Stage lv={lv} levelProps={props} goals={YEAST_GOALS} theme="micro" title="Yeast grows buds"
    instruction="Drag a dropper onto the slide. Which liquid makes the yeast reproduce?"
    rule="Budding: a small bud grows out of the parent cell and separates."
    tray={<>
      <ToolTile label="Sugar solution" active={sel === 'sugar'} onUse={() => (sel === 'sugar' ? apply('sugar') : pick('sugar'))} icon={<svg viewBox="0 0 32 32"><path d="M12 3h8v6h-8zM13 9h6v14l-3 6-3-6z" fill="#f3d36b" stroke="#7d6a2a" /></svg>} />
      <ToolTile label="Plain water" active={sel === 'water'} onUse={() => (sel === 'water' ? apply('water') : pick('water'))} icon={<svg viewBox="0 0 32 32"><path d="M12 3h8v6h-8zM13 9h6v14l-3 6-3-6z" fill="#a9dcef" stroke="#4c7f96" /></svg>} />
    </>}>
    <MicroscopeView label="Yeast × 400">
      <Hot label={sel ? `Put ${sel === 'sugar' ? 'sugar solution' : 'water'} on the slide` : 'Microscope slide'} onActivate={() => sel && apply(sel)}>
        <circle cx={FIELD.x} cy={FIELD.y} r={FIELD.r} fill="transparent" />
      </Hot>
      {food === 'sugar' && <circle cx={FIELD.x} cy={FIELD.y} r={FIELD.r} fill="#f3d36b" opacity=".12" pointerEvents="none" />}
      {food === 'water' && <circle cx={FIELD.x} cy={FIELD.y} r={FIELD.r} fill="#a9dcef" opacity=".12" pointerEvents="none" />}
      <g pointerEvents="none">{st.cells.map((c, i) => <YeastCell key={i} c={c} t={st.t} />)}</g>
      {firstBud && <PartLabel x={firstBud.x + Math.cos(firstBud.budA * Math.PI / 180) * 30} y={firstBud.y + Math.sin(firstBud.budA * Math.PI / 180) * 26} tx={560} ty={110} text="Bud" />}
    </MicroscopeView>
    <text x="110" y="70" textAnchor="middle" className="gk-scene-text light">Droppers</text>
    <DragItem id="sugar" x={110} y={180} label="Sugar solution dropper" selected={sel === 'sugar'} onSelect={pick} onDropAt={drop}>
      <Dropper color="#f3d36b" /><text y="28" textAnchor="middle" className="repro-mini light">sugar solution</text>
    </DragItem>
    <DragItem id="water" x={110} y={340} label="Plain water dropper" selected={sel === 'water'} onSelect={pick} onDropAt={drop}>
      <Dropper color="#a9dcef" /><text y="28" textAnchor="middle" className="repro-mini light">plain water</text>
    </DragItem>
    <text x="740" y="80" textAnchor="middle" className="gk-scene-text light">{st.cells.length}</text>
    <text x="740" y="98" textAnchor="middle" className="repro-mini light">yeast cells</text>
  </Stage>;
}

/* =====================================================================
   7.2.1  Fission: Amoeba, Leishmania, Plasmodium
   ===================================================================== */

const FISSION_GOALS = [
  { id: 'amoeba', label: 'Split an Amoeba in two (any plane works)' },
  { id: 'leish', label: 'Split Leishmania along its length' },
  { id: 'plasmo', label: 'Make Plasmodium release many cells at once' },
];

// Two lobes joined by a neck that thins as the halves separate.
function SplitBody({ cx, cy, dir, sep, rx, ry, t, fill, amp = 0.12, seedA = 1, seedB = 4, outline = '#5c7a45' }) {
  const d = 20 + sep * (rx * 1.05);
  const ux = Math.cos(dir); const uy = Math.sin(dir);
  const ax = cx - ux * d; const ay = cy - uy * d; const bx = cx + ux * d; const by = cy + uy * d;
  const shrink = 1 - 0.28 * sep;
  const neck = Math.max(0, (1 - sep) ** 1.4 * ry * 1.6);
  const parts = (extra) => <>
    <path d={blob(ax, ay, rx * shrink + extra, ry * shrink + extra, t, amp, 16, seedA)} />
    <path d={blob(bx, by, rx * shrink + extra, ry * shrink + extra, t * 1.1, amp, 16, seedB)} />
    {neck > 2 && <line x1={ax} y1={ay} x2={bx} y2={by} strokeWidth={neck + extra * 2} strokeLinecap="round" />}
  </>;
  return <g filter="url(#gk-shadow)">
    <g fill={outline} stroke={outline}>{parts(3)}</g>
    <g fill={fill} stroke={fill}>{parts(0)}</g>
  </g>;
}

function FissionLevel(props) {
  const lv = useLevel(FISSION_GOALS);
  const [org, setOrg] = useState('amoeba');
  const [t, setT] = useState(0);
  const [nuc, setNuc] = useState(0); // 0..1 nucleus division progress
  const [nucTarget, setNucTarget] = useState(0);
  const [sep, setSep] = useState(0);
  const [sepTarget, setSepTarget] = useState(null);
  const [dir, setDir] = useState(0);
  const [taps, setTaps] = useState(0);
  const [burst, setBurst] = useState(-1);
  const startRef = useRef(null);

  useGameLoop((dt) => {
    setT((v) => v + dt);
    const k = RM() ? 50 : 1;
    setNuc((v) => (v < nucTarget ? Math.min(nucTarget, v + dt * 1.6 * k) : v));
    if (sepTarget != null) setSep((v) => { const nv = v + Math.sign(sepTarget - v) * dt * 1.6 * k; return Math.abs(nv - sepTarget) < 0.03 ? sepTarget : nv; });
    if (burst >= 0 && burst < 1) setBurst((b) => Math.min(1, b + dt * 0.8 * k));
  }, true);

  const choose = (o) => { setOrg(o); setNuc(0); setNucTarget(0); setSep(0); setSepTarget(null); setTaps(0); setBurst(-1); setDir(0); };
  const divideNucleus = () => {
    if (org === 'plasmo') {
      if (burst >= 0) return;
      if (taps < 4) { setTaps(taps + 1); lv.show(`${plasmodiumNuclei((taps + 1) * 17)} nuclei inside one cell`, { x: 420, y: 70 }); }
      else { setBurst(0); lv.complete('plasmo'); lv.show('Multiple fission: 16 daughter cells at once', { x: 420, y: 70, tone: 'good' }); }
      return;
    }
    if (nucTarget === 0) { setNucTarget(1); lv.show('The nucleus divides first', { x: 420, y: 70 }); }
  };
  const ready = nuc >= 0.99 && sep < 0.99;
  const { dragProps } = useDrag({
    disabled: !ready || org === 'plasmo',
    onStart: (p) => { startRef.current = p; setSepTarget(null); },
    onDrag: (p) => {
      const dx = p.x - startRef.current.x; const dy = p.y - startRef.current.y;
      if (org === 'amoeba') { setDir(Math.atan2(dy, dx)); setSep(clamp(Math.hypot(dx, dy) / 130, 0, 1)); }
      else setSep(clamp(Math.abs(dx) / 110, 0, 1));
    },
    onDrop: (p) => {
      const dx = p.x - startRef.current.x; const dy = p.y - startRef.current.y;
      if (org === 'amoeba') {
        if (amoebaPullOk(dx, dy) && Math.hypot(dx, dy) > 60) { setSepTarget(1); lv.complete('amoeba'); lv.show('Binary fission: two Amoebae', { x: 420, y: 70, tone: 'good' }); }
        else setSepTarget(0);
      } else if (leishmaniaPullOk(dx, dy) && Math.abs(dx) > 50) { setSepTarget(1); lv.complete('leish'); lv.show('Split lengthwise, in a definite plane', { x: 420, y: 70, tone: 'good' }); }
      else { setSepTarget(0); if (Math.abs(dy) > 25) lv.show('It splits lengthwise: pull sideways', { x: p.x, y: p.y - 30, tone: 'bad' }); }
    },
  });
  const keyPull = () => { if (!ready) return; if (org === 'amoeba') { setDir(0.4); setSepTarget(1); lv.complete('amoeba'); } else if (org === 'leish') { setSepTarget(1); lv.complete('leish'); } };

  const instruction = org === 'plasmo' ? 'Tap the cell again and again: its nucleus divides many times before the cell splits.' : nuc < 0.99 ? 'Tap the nucleus to divide it.' : sep >= 0.99 ? 'Done! Try another organism.' : org === 'amoeba' ? 'Now drag across the cell to pull the two halves apart, in any direction.' : 'Now drag sideways to pull the two halves apart.';

  return <Stage lv={lv} levelProps={props} goals={FISSION_GOALS} theme="micro" title="Fission under the microscope" instruction={instruction}
    rule={org === 'plasmo' ? 'Multiple fission: 1 cell → many cells' : 'Binary fission: 1 cell → 2 cells'}
    tray={<>
      <ToolTile label="Amoeba" active={org === 'amoeba'} onUse={() => choose('amoeba')} icon={<svg viewBox="0 0 32 32"><path d={blob(16, 16, 12, 10, 0, 0.18, 10, 2)} fill="#cfe3b9" stroke="#5c7a45" /><circle cx="16" cy="16" r="3.5" fill="#6a4f9a" /></svg>} />
      <ToolTile label="Leishmania" active={org === 'leish'} onUse={() => choose('leish')} icon={<svg viewBox="0 0 32 32"><path d="M16 4q3 6 0 10M16 14c6 0 6 14 0 16-6-2-6-16 0-16z" fill="#f2cfc8" stroke="#8a5a50" /></svg>} />
      <ToolTile label="Plasmodium" active={org === 'plasmo'} onUse={() => choose('plasmo')} icon={<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#c9dbef" stroke="#4a64a3" />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={16 + 6 * Math.cos(i)} cy={16 + 6 * Math.sin(i)} r="2" fill="#6a4f9a" />)}</svg>} />
    </>}>
    <MicroscopeView label={org === 'amoeba' ? 'Amoeba' : org === 'leish' ? 'Leishmania' : 'Plasmodium'}>
      {[...Array(12)].map((_, i) => <circle key={i} cx={260 + ((i * 89) % 330)} cy={70 + ((i * 61) % 330)} r={2 + (i % 3)} fill="#b9cc9e" opacity=".5" />)}
      {org === 'amoeba' && <g {...dragProps} role="button" tabIndex={0} aria-label="Amoeba: drag to pull apart" onKeyDown={(e) => { if (e.key === 'Enter') { if (nuc < 0.99) divideNucleus(); else keyPull(); } }}>
        <SplitBody cx={420} cy={240} dir={dir} sep={sep} rx={95} ry={80} t={t} fill="url(#rp-cyto)" amp={sep > 0.95 ? 0.16 : 0.13} />
        {[-1, 1].map((sgn) => { const d = (20 + sep * 100) * sgn; const px = -Math.sin(dir) * 34; const py = Math.cos(dir) * 34; return <g key={sgn} pointerEvents="none">
          <circle cx={420 + Math.cos(dir) * d * 1.1 + px * sgn} cy={240 + Math.sin(dir) * d * 1.1 + py * sgn} r="8" fill="#e6f2f6" stroke="#9fb6be" opacity=".85" />
          <circle cx={420 + Math.cos(dir) * d * 0.8 - px * 0.8} cy={240 + Math.sin(dir) * d * 0.8 - py * 0.8} r="4" fill="#d1b06a" opacity=".8" />
        </g>; })}
        {nuc > 0.02 && [-1, 1].map((sgn) => { const d = (nuc < 0.99 ? 22 * nuc : 20 + sep * 100) * sgn; return <circle key={sgn} cx={420 + Math.cos(dir) * d} cy={240 + Math.sin(dir) * d} r="15" fill="url(#gk-nucleus)" pointerEvents="none" />; })}
        {nuc <= 0.02 && <Hot label="Nucleus: tap to divide" onActivate={divideNucleus}><circle cx="420" cy="240" r="22" fill="url(#gk-nucleus)" className="gk-pulse" /></Hot>}
        <PartLabel show={nuc <= 0.02} x={436} y={232} tx={510} ty={140} text="Nucleus" />
      </g>}
      {org === 'leish' && <g {...dragProps} role="button" tabIndex={0} aria-label="Leishmania: drag sideways to split" onKeyDown={(e) => { if (e.key === 'Enter') { if (nuc < 0.99) divideNucleus(); else keyPull(); } }}>
        <rect x="250" y="60" width="340" height="380" fill="transparent" stroke="none" />
        {(nuc > 0.99 ? [-1, 1] : [0]).map((sgn) => { const x = 420 + sgn * (6 + sep * 58); const w = sgn ? 46 - 10 * sep : 50; return <g key={sgn} filter="url(#gk-shadow)">
          <path d={`M${x} 118q${8 + 4 * Math.sin(t * 6)} -22 ${-2} -44 t${2 + 6 * Math.sin(t * 6 + 1)} -40`} stroke="#8a5a50" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d={`M${x} 118C${x + w} 128 ${x + w * 1.15} 260 ${x + w * 0.4} 360C${x + 6} 392 ${x - 6} 392 ${x - w * 0.4} 360C${x - w * 1.15} 260 ${x - w} 128 ${x} 118z`} fill="url(#rp-cyto-pink)" stroke="#8a5a50" strokeWidth="2.5" />
          <path d={`M${x - w * 0.6} 170C${x - w * 0.5} 230 ${x - w * 0.4} 300 ${x - w * 0.2} 350`} stroke="#fff" strokeOpacity=".55" strokeWidth="5" fill="none" strokeLinecap="round" />
          {[...Array(9)].map((_, i) => <circle key={i} cx={x + (i % 2 ? 9 : -9) * (1 - i / 14)} cy={160 + i * 22} r="2.5" fill="#c4765f" opacity=".7" />)}
          {nuc > 0.99 && <ellipse cx={x} cy="235" rx="15" ry="20" fill="url(#gk-nucleus)" />}
        </g>; })}
        {nuc > 0.99 && sep < 0.6 && <path d={`M${420 - 30 * (1 - sep)} 360C420 ${398 - sep * 30} 420 398 ${420 + 30 * (1 - sep)} 360z`} fill="url(#rp-cyto-pink)" />}
        {nuc <= 0.99 && <Hot label="Nucleus: tap to divide" onActivate={divideNucleus}>
          <ellipse cx={420} cy="235" rx={15 + nuc * 22} ry="20" fill="url(#gk-nucleus)" className={nuc === 0 ? 'gk-pulse' : ''} />
        </Hot>}
        <PartLabel show={nuc === 0} x={430} y={228} tx={510} ty={180} text="Nucleus" />
        <PartLabel show={nuc === 0} x={424} y={90} tx={470} ty={112} text="Flagellum" />
        {nuc > 0.99 && sep < 0.3 && <path d="M420 120V380" stroke="#c0392b" strokeWidth="2" strokeDasharray="6 6" opacity=".7" pointerEvents="none" />}
      </g>}
      {org === 'plasmo' && <Hot label="Plasmodium cell: tap to divide the nucleus" onActivate={divideNucleus}>
        {burst < 0 ? <g>
          <path d={blob(420, 235, 120, 112, t * 0.6, 0.04, 18, 2)} fill="url(#rp-cyto-blue)" stroke="#4a64a3" strokeWidth="3" filter="url(#gk-shadow)" />
          <Gloss d={blob(420, 235, 120, 112, t * 0.6, 0.04, 18, 2)} opacity={0.6} />
          {Array.from({ length: plasmodiumNuclei(taps * 17) }, (_, i) => {
            const n = plasmodiumNuclei(taps * 17); const a = i * 2.39996; const rr = n === 1 ? 0 : 22 + 62 * Math.sqrt((i + 0.5) / n);
            return <circle key={i} cx={420 + Math.cos(a) * rr} cy={235 + Math.sin(a) * rr} r={n > 8 ? 9 : 13} fill="url(#gk-nucleus)" />;
          })}
          <text x="420" y="395" textAnchor="middle" className="gk-scene-text">{plasmodiumNuclei(taps * 17)} nucle{taps ? 'i' : 'us'}</text>
        </g> : <g>
          {Array.from({ length: 16 }, (_, i) => {
            const a = i * 2.39996; const rr = (22 + 62 * Math.sqrt((i + 0.5) / 16)) * (1 + burst * 1.4);
            return <g key={i} transform={`translate(${420 + Math.cos(a) * rr} ${235 + Math.sin(a) * rr})`}>
              <path d={blob(0, 0, 18, 15, t + i, 0.1, 10, i)} fill="url(#rp-cyto-blue)" stroke="#4a64a3" strokeWidth="1.6" />
              <circle r="6" fill="url(#gk-nucleus)" />
            </g>;
          })}
          <circle cx="420" cy="235" r={120 + burst * 40} fill="none" stroke="#4a64a3" strokeWidth="3" strokeDasharray="10 14" opacity={1 - burst} />
        </g>}
      </Hot>}
    </MicroscopeView>
  </Stage>;
}

/* =====================================================================
   7.2.2  Fragmentation: Spirogyra
   ===================================================================== */

const FRAG_GOALS = [
  { id: 'break', label: 'Swipe across the filament to break it' },
  { id: 'three', label: 'Break it into 3 or more pieces' },
  { id: 'grown', label: 'Let every piece grow into a full filament' },
];
const CW = 27;

function Filament({ x0, y, cells, grow, t }) {
  const len = (cells + grow) * CW;
  const x1 = x0 + len;
  const spiral = (phase, amp) => {
    const pts = [];
    for (let x = x0 + 2; x <= x1 - 2; x += 4) pts.push([x, y + amp * Math.sin(((x - x0) / CW) * Math.PI * 1.1 + phase)]);
    return pts.length > 1 ? smooth(pts, false) : '';
  };
  return <g filter="url(#gk-shadow)">
    <rect x={x0} y={y - 13} width={len} height="26" rx="12" fill="url(#gk-leaf-pale)" stroke="#5e8a3a" strokeWidth="2" />
    <path d={spiral(t * 0.4, 9)} stroke="#2f6b2a" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d={spiral(t * 0.4 + Math.PI, 9)} stroke="#6fb052" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".55" />
    {Array.from({ length: Math.ceil(cells + grow) - 1 }, (_, i) => <path key={i} d={`M${x0 + (i + 1) * CW} ${y - 12}v24`} stroke="#5e8a3a" strokeWidth="2" />)}
    {Array.from({ length: Math.ceil(cells + grow) }, (_, i) => <circle key={i} cx={x0 + i * CW + CW / 2} cy={y + 1} r="2.6" fill="#6a4f9a" opacity=".6" />)}
    <rect x={x0 + 4} y={y - 10} width={Math.max(0, len - 8)} height="5" rx="2.5" fill="#fff" opacity=".45" />
  </g>;
}

function FragmentLevel(props) {
  const lv = useLevel(FRAG_GOALS);
  const [frags, setFrags] = useState([{ cells: FULL_FILAMENT, grow: 0 }]);
  const [trail, setTrail] = useState(null);
  const [t, setT] = useState(0);
  const rowY = (i, n) => 235 + (i - (n - 1) / 2) * 64;
  const x0Of = (f) => 420 - ((f.cells + f.grow) * CW) / 2;

  useGameLoop((dt) => {
    setT((v) => v + dt);
    setFrags((list) => (list.length < 2 ? list : list.some((f) => f.cells < FULL_FILAMENT)
      ? list.map((f) => { if (f.cells >= FULL_FILAMENT) return f; const g = f.grow + dt * (RM() ? 20 : 0.85); return g >= 1 ? { cells: f.cells + 1, grow: 0 } : { ...f, grow: g }; })
      : list));
  }, true);

  React.useEffect(() => {
    if (frags.length >= 2) lv.complete('break');
    if (frags.length >= 3) lv.complete('three');
    if (frags.length >= 3 && frags.every((f) => f.cells >= FULL_FILAMENT)) { lv.complete('grown'); }
  }, [frags]); // eslint-disable-line

  const cutAt = (i, k, at) => {
    if (frags.length >= 4) { lv.show('Enough pieces: watch them grow', { x: at.x, y: at.y - 30 }); return; }
    const parts = splitFragment(frags[i].cells, k);
    if (!parts) { lv.show('Too short: each piece needs at least 2 cells', { x: at.x, y: at.y - 30, tone: 'bad' }); return; }
    setFrags((list) => [...list.slice(0, i), { cells: parts[0], grow: 0 }, { cells: parts[1], grow: 0 }, ...list.slice(i + 1)]);
    lv.show('Snap! Each piece is a new Spirogyra', { x: at.x, y: at.y - 30, tone: 'good' });
  };
  const onSwipe = (a, b) => {
    for (let i = 0; i < frags.length; i += 1) {
      const y = rowY(i, frags.length); const x = crossX(a, b, y);
      const f = frags[i]; const x0 = x0Of(f);
      if (x != null && x > x0 && x < x0 + f.cells * CW) { cutAt(i, Math.round((x - x0) / CW), { x, y }); return; }
    }
    lv.show('Swipe right across the green filament', { x: b.x, y: b.y - 30 });
  };
  const keyCut = () => {
    let i = 0; frags.forEach((f, j) => { if (f.cells > frags[i].cells) i = j; });
    cutAt(i, Math.floor(frags[i].cells / 2), { x: 420, y: rowY(i, frags.length) });
  };

  return <Stage lv={lv} levelProps={props} goals={FRAG_GOALS} theme="micro" title="Break the Spirogyra"
    instruction="Swipe across the green filament to break it. Each piece grows by cell division."
    rule="Fragmentation: filament → pieces → each grows into a new filament"
    footer={<>
      <button type="button" className="gk-btn secondary" onClick={keyCut}>Break the longest piece</button>
      <button type="button" className="gk-btn secondary" onClick={() => setFrags([{ cells: FULL_FILAMENT, grow: 0 }])}>New filament</button>
    </>}>
    <MicroscopeView label="Spirogyra × 100">
      {[...Array(10)].map((_, i) => <circle key={i} cx={260 + ((i * 97) % 330)} cy={70 + ((i * 59) % 330)} r={1.5 + (i % 3)} fill="#b9cc9e" opacity=".55" />)}
      {frags.map((f, i) => <Filament key={i} x0={x0Of(f)} y={rowY(i, frags.length)} cells={f.cells} grow={f.grow} t={t} />)}
      <PartLabel show={frags.length === 1} x={430} y={244} tx={470} ty={330} text="Spiral chloroplast" />
      <SwipeLayer onSwipe={onSwipe} onTrail={setTrail} x={215} y={30} w={410} h={410} />
      <Trail line={trail} />
    </MicroscopeView>
    <text x="740" y="80" textAnchor="middle" className="gk-scene-text light">{frags.length}</text>
    <text x="740" y="98" textAnchor="middle" className="repro-mini light">{frags.length === 1 ? 'filament' : 'filaments'}</text>
  </Stage>;
}

/* =====================================================================
   7.2.3  Regeneration: Planaria
   ===================================================================== */

const PLAN_GOALS = [
  { id: 'cut', label: 'Swipe across the Planaria to cut it' },
  { id: 'head', label: 'Watch a piece grow a new head' },
  { id: 'three', label: 'Make 3 worms from one Planaria' },
];
const PL = { x0: 210, len: 420, y: 235 };

// Body width along the worm, u = 0 at the head, 1 at the tail.
function planWidth(u) {
  const W = 40;
  if (u < 0.05) return W * (0.25 + 0.95 * (u / 0.05) ** 0.6);
  if (u < 0.1) return W * (1.2 - 0.45 * ((u - 0.05) / 0.05));
  if (u < 0.17) return W * (0.75 + 0.25 * ((u - 0.1) / 0.07));
  if (u < 0.86) return W;
  return W * (1 - 0.85 * ((u - 0.86) / 0.14) ** 1.3);
}

function shapeFrom(samples, y) {
  const top = samples.map((s) => [s.x, y - s.w / 2]);
  const bot = samples.slice().reverse().map((s) => [s.x, y + s.w / 2]);
  return smooth([...top, ...bot]);
}

function PlanariaPiece({ piece, x, y, g, t }) {
  const { from, to, regrowsHead, regrowsTail } = piece;
  const L = PL.len; const wig = (xx) => Math.sin(xx / 40 + t * 2) * 2.5;
  const body = [];
  for (let u = from; u <= to + 1e-6; u += (to - from) / 14) body.push({ x: x + (u - from) * L, w: planWidth(u) });
  const head = []; const tail = [];
  if (regrowsHead && g > 0) for (let k = 0; k <= 8; k += 1) { const u = (k / 8) * 0.17; head.push({ x: x - (0.17 - u) * L * g, w: planWidth(u) * (0.5 + 0.5 * g) }); }
  if (regrowsTail && g > 0) for (let k = 0; k <= 8; k += 1) { const u = 0.86 + (k / 8) * 0.14; tail.push({ x: x + (to - from) * L + (u - 0.86) * L * g, w: planWidth(u) }); }
  const yy = y + wig(x);
  const all = [...head.slice(0, -1), ...body, ...tail.slice(1)];
  const headX = regrowsHead ? (g > 0.6 ? x - 0.17 * L * g : null) : x;
  return <g>
    <path d={shapeFrom(all, yy)} fill="url(#rp-planaria)" stroke="#6a3517" strokeWidth="2" filter="url(#gk-shadow)" />
    {head.length > 0 && <path d={shapeFrom([...head, body[0]], yy)} fill="url(#rp-planaria-new)" opacity=".95" />}
    {tail.length > 0 && <path d={shapeFrom([body[body.length - 1], ...tail], yy)} fill="url(#rp-planaria-new)" opacity=".95" />}
    <path d={`M${all[0].x + 14} ${yy}H${all[all.length - 1].x - 14}`} stroke="#7d3f1d" strokeWidth="3" opacity=".25" strokeLinecap="round" />
    <path d={`M${all[0].x + 10} ${yy - 10}H${all[all.length - 1].x - 18}`} stroke="#fff" strokeWidth="3" opacity=".25" strokeLinecap="round" />
    {headX != null && <g opacity={regrowsHead ? clamp((g - 0.6) / 0.4, 0, 1) : 1}>
      <circle cx={headX + 0.07 * L * (regrowsHead ? g : 1)} cy={yy - 7} r="4" fill="#fff" /><circle cx={headX + 0.07 * L * (regrowsHead ? g : 1) - 1} cy={yy - 7} r="2.2" fill="#2b2a26" />
      <circle cx={headX + 0.07 * L * (regrowsHead ? g : 1)} cy={yy + 7} r="4" fill="#fff" /><circle cx={headX + 0.07 * L * (regrowsHead ? g : 1) - 1} cy={yy + 7} r="2.2" fill="#2b2a26" />
    </g>}
  </g>;
}

function PlanariaLevel(props) {
  const lv = useLevel(PLAN_GOALS);
  const [cuts, setCuts] = useState([]);
  const [g, setG] = useState(null);
  const [trail, setTrail] = useState(null);
  const [t, setT] = useState(0);
  const pieces = regenerationPieces(cuts);
  const n = pieces.length;
  const pieceX = (p, i) => PL.x0 + p.from * PL.len + (i - (n - 1) / 2) * 34;
  const pieceY = (i) => (n === 1 ? PL.y : PL.y + (i % 2 ? 62 : -52));

  useGameLoop((dt) => { setT((v) => v + dt); if (g != null && g < 1) setG((v) => Math.min(1, v + dt * (RM() ? 50 : 0.22))); }, true);
  React.useEffect(() => {
    if (g === 1 && cuts.length) { lv.complete('head'); if (n >= 3) lv.complete('three'); lv.show(`${n} complete worms from one Planaria`, { x: 420, y: 60, tone: 'good' }); }
  }, [g === 1]); // eslint-disable-line

  const tryCut = (u, at) => {
    if (g != null) { lv.show('Start a new worm to cut again', { x: at.x, y: at.y - 40 }); return; }
    const next = addCut(cuts, u);
    if (next === cuts) { lv.show(cuts.length >= 3 ? 'That is enough cuts' : 'Too small a piece: cut further away', { x: at.x, y: at.y - 40, tone: 'bad' }); return; }
    setCuts(next); lv.complete('cut');
  };
  const onSwipe = (a, b) => {
    for (let i = 0; i < n; i += 1) {
      const p = pieces[i]; const y = pieceY(i); const x = crossX(a, b, y); const xl = pieceX(p, i);
      if (x != null && x > xl && x < xl + (p.to - p.from) * PL.len) { tryCut(p.from + (x - xl) / PL.len, { x, y }); return; }
    }
    lv.show('Swipe up or down across the worm', { x: b.x, y: b.y - 30 });
  };

  return <Stage lv={lv} levelProps={props} goals={PLAN_GOALS} theme="plant" title="Cut a Planaria"
    instruction={g == null ? 'Swipe across the worm to cut it (up to 3 cuts). Then let the pieces regrow.' : 'Each piece grows the parts it is missing.'}
    rule="Regeneration: each piece grows into a complete organism"
    footer={<>
      <button type="button" className="gk-btn" disabled={!cuts.length || g != null} onClick={() => setG(0)}>Let the pieces regrow</button>
      <button type="button" className="gk-btn secondary" onClick={() => { setCuts([]); setG(null); }}>New worm</button>
    </>}>
    <Bench y={0} />
    <ellipse cx="420" cy="245" rx="408" ry="210" fill="#6f4a2a" opacity=".25" />
    <ellipse cx="420" cy="238" rx="404" ry="206" fill="url(#gk-glass)" stroke="#9fb9c3" strokeWidth="6" />
    <ellipse cx="420" cy="240" rx="384" ry="190" fill="#bfe0e8" opacity=".55" />
    <path d="M120 120c80-60 200-80 300-80" stroke="#fff" strokeWidth="8" opacity=".5" fill="none" strokeLinecap="round" />
    {pieces.map((p, i) => <Hot key={`${cuts.join()}-${i}`} label={`Piece ${i + 1}: press Enter to cut in the middle`} onActivate={() => tryCut((p.from + p.to) / 2, { x: pieceX(p, i) + 40, y: pieceY(i) })}>
      <PlanariaPiece piece={p} x={pieceX(p, i)} y={pieceY(i)} g={g ?? 0} t={t} />
    </Hot>)}
    {cuts.length === 0 && <>
      <PartLabel x={226} y={228} tx={150} ty={130} text="Head with eyespots" anchor="end" />
      <PartLabel x={620} y={236} tx={690} ty={140} text="Tail" />
    </>}
    {g == null && <SwipeLayer onSwipe={onSwipe} onTrail={setTrail} x={30} y={40} w={780} h={400} />}
    <Trail line={trail} />
  </Stage>;
}

/* =====================================================================
   7.2.4  Budding: Hydra
   ===================================================================== */

const HYDRA_GOALS = [
  { id: 'bump', label: 'Feed the Hydra so a bud grows out' },
  { id: 'tent', label: 'Keep feeding until the bud has tentacles' },
  { id: 'free', label: 'See the bud detach as a new Hydra' },
];

function HydraArt({ x, y, angle = -90, len, w, tl, t, ntent = 6, seed = 0 }) {
  const pts = [[-w * 0.6, 0], [-w * 0.46, -len * 0.3], [-w * 0.38, -len * 0.62], [-w * 0.44, -len * 0.88], [-w * 0.22, -len * 1.0], [w * 0.22, -len * 1.0], [w * 0.44, -len * 0.88], [w * 0.38, -len * 0.62], [w * 0.46, -len * 0.3], [w * 0.6, 0]];
  const d = smooth(pts);
  return <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(angle + 90)})`}>
    {tl > 1 && Array.from({ length: ntent }, (_, i) => {
      const a = -75 + (150 * i) / (ntent - 1); const rad = (a * Math.PI) / 180;
      const sx = Math.sin(rad) * w * 0.2; const sy = -len;
      const wv = Math.sin(t * 1.6 + i * 1.3 + seed) * 10;
      const ex = sx + Math.sin(rad) * tl; const ey = sy - Math.cos(rad) * tl * 0.75 - tl * 0.25;
      return <path key={i} d={`M${r1(sx)} ${r1(sy)}Q${r1((sx + ex) / 2 + wv)} ${r1((sy + ey) / 2 - 10)} ${r1(ex + wv * 0.5)} ${r1(ey)}`} stroke="#6fae3e" strokeWidth={Math.max(2.5, w * 0.16)} fill="none" strokeLinecap="round" />;
    })}
    <path d={d} fill="url(#rp-hydra-body)" stroke="#4f8a2a" strokeWidth="2" filter="url(#gk-shadow)" />
    <ellipse cx="0" cy={-len} rx={w * 0.26} ry={w * 0.14} fill="#a7d86a" stroke="#4f8a2a" strokeWidth="1.2" />
    <path d={`M${-w * 0.2} ${-len * 0.85}C${-w * 0.25} ${-len * 0.6} ${-w * 0.25} ${-len * 0.3} ${-w * 0.35} ${-len * 0.05}`} stroke="#fff" strokeOpacity=".45" strokeWidth={w * 0.12} fill="none" strokeLinecap="round" />
    <ellipse cx="0" cy="0" rx={w * 0.66} ry={w * 0.16} fill="#5d9a32" />
  </g>;
}

function HydraLevel(props) {
  const lv = useLevel(HYDRA_GOALS);
  const [meals, setMeals] = useState(0);
  const [b, setB] = useState(0);
  const [t, setT] = useState(0);
  const [sel, setSel] = useState(null);
  const [foods, setFoods] = useState([{ id: 0, x: 620, y: 110 }, { id: 1, x: 720, y: 200 }, { id: 2, x: 560, y: 250 }]);
  const nextId = useRef(3);
  const MOUTH = { x: 300, y: 112 };

  useGameLoop((dt) => { setT((v) => v + dt); setB((v) => (v < meals ? Math.min(meals, v + dt * (RM() ? 50 : 0.45)) : v)); }, true);
  React.useEffect(() => { if (b >= 1) lv.complete('bump'); if (b >= 3) lv.complete('tent'); if (b >= 4) { lv.complete('free'); } }, [Math.floor(b)]); // eslint-disable-line

  const feed = (id, at) => {
    setFoods((list) => list.filter((f) => f.id !== id));
    setTimeout(() => setFoods((list) => [...list, { id: nextId.current++, x: 560 + ((nextId.current * 83) % 200), y: 90 + ((nextId.current * 61) % 170) }]), 900);
    setSel(null);
    if (meals >= 4) { lv.show('The new Hydra now lives on its own', { x: at.x, y: at.y - 30, tone: 'good' }); return; }
    setMeals((m) => m + 1);
    const msg = ['A bud grows out by repeated cell division', 'The bud grows longer', 'The bud grows tentacles', 'The bud is mature: it detaches'][meals];
    lv.show(msg, { x: 420, y: 60, tone: 'good' });
  };
  const drop = (p, id) => {
    if (inCircle(p, MOUTH, 95)) feed(id, p);
    else if (inRect(p, { x: 250, y: 150, w: 110, h: 260 })) lv.show('Hydra catches food with its tentacles', { x: p.x, y: p.y - 30, tone: 'bad' });
    else lv.show('Bring the food to the tentacles', { x: p.x, y: p.y - 30 });
  };

  // Bud geometry along its life: outgrowth → longer → tentacles → detach and settle.
  const attach = { x: 324, y: 300 };
  const grow = clamp(b, 0, 3);
  const free = clamp(b - 3, 0, 1);
  const budLen = grow < 1 ? 14 * grow : 14 + 56 * Math.min(1, grow - 1) + 20 * clamp(grow - 2, 0, 1) + 40 * free;
  const budW = 10 + 12 * Math.min(1, grow) + 6 * clamp(grow - 1, 0, 1) + 10 * free;
  const budTl = clamp(grow - 2, 0, 1) * 32 + 20 * free;
  const budX = lerp(attach.x, 600, free); const budY = lerp(attach.y, 405, free) - Math.sin(free * Math.PI) * 60;
  const budAngle = lerp(-30, -90, free);

  return <Stage lv={lv} levelProps={props} goals={HYDRA_GOALS} theme="plant" title="Feed the Hydra"
    instruction="Drag a water flea to the Hydra's tentacles. Each meal helps the bud grow."
    rule="Budding: outgrowth → tiny individual → detaches">
    <rect width="840" height="470" fill="url(#rp-underwater)" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${120 + i * 190} 0l${60 + i * 10} 0l-${120 - i * 12} 420l-40 0z`} fill="#fff" opacity=".07" />)}
    <path d="M0 410C160 395 300 420 460 405S720 395 840 412V470H0z" fill="#d8c08c" />
    <path d="M0 430C200 420 400 440 840 428V470H0z" fill="#c4a670" />
    <path d={blob(300, 418, 110, 32, 0, 0.08, 12, 5)} fill="#8c8c80" filter="url(#gk-shadow)" />
    <path d={blob(300, 410, 90, 20, 0, 0.08, 12, 5)} fill="#a8a89c" />
    <path d={blob(620, 425, 70, 18, 0, 0.1, 12, 2)} fill="#9a9a8e" />
    {[60, 90, 780, 810].map((x, i) => <path key={x} d={`M${x} 430C${x + 20} 360 ${x - 20} 300 ${x + Math.sin(t + i) * 12} 230`} stroke="#3f8a4a" strokeWidth="6" fill="none" strokeLinecap="round" />)}
    {[...Array(8)].map((_, i) => <circle key={i} cx={100 + ((i * 113) % 680)} cy={(400 - ((t * 30 + i * 60) % 400))} r={2 + (i % 3)} fill="#fff" opacity=".35" />)}
    <HydraArt x={300} y={408} len={290} w={44} tl={78} t={t} />
    {b > 0.02 && <HydraArt x={budX} y={budY} angle={budAngle} len={budLen} w={budW} tl={budTl} t={t} ntent={5} seed={2} />}
    <Hot label={sel != null ? 'Tentacles: give the food' : 'Hydra tentacles'} onActivate={() => sel != null && feed(sel, MOUTH)}>
      <circle cx={MOUTH.x} cy={MOUTH.y} r="80" fill="transparent" />
    </Hot>
    <PartLabel show={b < 0.5} x={340} y={80} tx={420} ty={70} text="Tentacles" />
    <PartLabel show={b >= 0.8 && b < 3.2} x={attach.x + 14} y={attach.y - 8} tx={430} ty={300} text="Bud" />
    {foods.map((f) => <DragItem key={f.id} id={f.id} x={f.x + Math.sin(t + f.id) * 8} y={f.y + Math.cos(t * 0.8 + f.id) * 6} label="Water flea: drag to the tentacles"
      selected={sel === f.id} onSelect={(id) => setSel(sel === id ? null : id)} onDropAt={drop}>
      <circle r="22" fill="transparent" /><Daphnia s={1.2} />
    </DragItem>)}
    <text x="760" y="440" textAnchor="middle" className="gk-scene-text">{Math.min(meals, 4)} meals</text>
  </Stage>;
}

/* =====================================================================
   7.2.5  Vegetative propagation (Activity 7.5, Fig. 7.5)
   ===================================================================== */

const VEG_GOALS = [
  { id: 'water', label: 'Water the cotton in the tray' },
  { id: 'leaf', label: 'Grow plantlets from the buds in a Bryophyllum leaf' },
  { id: 'eye', label: 'Sprout both potato pieces that have a bud (eye)' },
  { id: 'noeye', label: 'Show that a piece without a bud does not sprout' },
];
const VEG_TRAY = { x: 330, y: 238, w: 470, h: 110 };
const VEG_ITEMS = [
  { id: 'leaf', kind: 'bryophyllum', home: { x: 150, y: 190 }, slot: { x: 440, y: 290 } },
  { id: 'p1', kind: 'potato', hasBud: true, home: { x: 80, y: 315 }, slot: { x: 575, y: 296 }, seed: 1 },
  { id: 'p2', kind: 'potato', hasBud: false, home: { x: 160, y: 318 }, slot: { x: 645, y: 300 }, seed: 2 },
  { id: 'p3', kind: 'potato', hasBud: true, home: { x: 240, y: 315 }, slot: { x: 715, y: 296 }, seed: 3 },
  { id: 'p4', kind: 'potato', hasBud: false, home: { x: 120, y: 392 }, slot: { x: 760, y: 326 }, seed: 4 },
];

function leafPath(rx, ry) {
  const pts = [];
  for (let i = 0; i < 60; i += 1) { const a = (i / 60) * Math.PI * 2; const k = 1 + 0.06 * Math.cos(10 * a); pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); }
  return smooth(pts);
}
const LEAF_NOTCHES = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19].map((k) => (k * Math.PI) / 10);

function Plantlet({ s }) {
  if (s <= 0) return null;
  return <g transform={`scale(${r1(s * 10) / 10})`}>
    <path d="M0 0v10M0 4l-5 8M0 4l5 8" stroke="#f4efe1" strokeWidth="1.5" />
    <path d="M0 0v-12" stroke="#4f9a3f" strokeWidth="2.4" />
    <path d="M0 -10c-10 -8 -16 -2 -14 4 6 1 10 -1 14 -4z" fill="url(#gk-leaf)" />
    <path d="M0 -12c10 -8 16 -2 14 4 -6 1 -10 -1 -14 -4z" fill="url(#gk-leaf)" />
  </g>;
}

function BryophyllumLeaf({ prog }) {
  return <g filter="url(#gk-shadow)">
    <path d="M-72 0h-22" stroke="#4f8a2a" strokeWidth="6" strokeLinecap="round" />
    <path d={leafPath(72, 34)} fill="url(#rp-fleshy)" stroke="#33682a" strokeWidth="2" />
    <path d="M-70 0C-20 -4 30 -2 70 0" stroke="#d8ecb6" strokeWidth="2.5" fill="none" />
    {[-40, -10, 20, 45].map((x) => <path key={x} d={`M${x} 0q10 -14 18 -24M${x} 0q10 14 18 24`} stroke="#bfe09a" strokeWidth="1.2" fill="none" opacity=".8" />)}
    <Gloss d={leafPath(72, 34)} opacity={0.5} />
    {LEAF_NOTCHES.map((a, i) => <g key={i} transform={`translate(${r1(Math.cos(a) * 68)} ${r1(Math.sin(a) * 31)})`}>
      <circle r="3" fill="#8a5a3a" opacity={prog > 0 ? 0.3 : 0.7} />
      {Math.sin(a) < 0 && <Plantlet s={clamp(prog * 1.3 - (i % 3) * 0.1, 0, 1)} />}
    </g>)}
  </g>;
}

function PotatoPiece({ hasBud, prog, seed, grows }) {
  const d = blob(0, 0, 26, 19, seed, 0.12, 10, seed);
  const s = grows ? prog : 0;
  return <g>
    {s > 0 && <g transform="translate(0 10)">{[-12, -2, 9].map((x, i) => <path key={i} d={`M${x} 0q${i - 1} ${14 * s} ${(i - 1) * 6} ${26 * s}`} stroke="#f4efe1" strokeWidth="2" fill="none" />)}</g>}
    <path d={d} fill="url(#rp-potato)" stroke="#8a6a35" strokeWidth="2.5" filter="url(#gk-shadow)" />
    <path d={blob(-4, -3, 17, 11, seed, 0.1, 10, seed)} fill="#f8ecc8" opacity=".6" />
    {hasBud && <g transform="translate(8 -14)"><ellipse rx="6" ry="4" fill="#6e4a24" /><circle cx="0" cy="-2" r="2.5" fill="#b07ab4" /></g>}
    {s > 0 && <g transform="translate(8 -16)">
      <path d={`M0 0C-4 ${-20 * s} 6 ${-40 * s} 2 ${-62 * s}`} stroke="url(#gk-stem)" strokeWidth={3 + 2 * s} fill="none" strokeLinecap="round" />
      {s > 0.4 && <g transform={`translate(${r1(4 * s)} ${r1(-40 * s)})`}><path d="M0 0c-14 -6 -22 2 -20 8 8 2 14 -2 20 -8z" fill="url(#gk-leaf)" /></g>}
      {s > 0.6 && <g transform={`translate(2 ${r1(-62 * s)})`}><path d="M0 0c14 -8 22 0 20 6 -8 2 -14 -1 -20 -6zM0 0c-12 -10 -20 -4 -18 2 6 3 12 1 18 -2z" fill="url(#gk-leaf)" /></g>}
    </g>}
  </g>;
}

function VegetativeLevel(props) {
  const lv = useLevel(VEG_GOALS);
  const [moist, setMoist] = useState(0.1);
  const [planted, setPlanted] = useState({});
  const [prog, setProg] = useState({});
  const [day, setDay] = useState(0);
  const [pour, setPour] = useState(0);
  const [sel, setSel] = useState(null);
  const told = useRef({});

  useGameLoop((dt) => {
    const any = Object.keys(planted).length > 0;
    if (pour > 0) setPour((p) => Math.max(0, p - dt));
    setMoist((m) => Math.max(0, m - dt * 0.025));
    if (!any) return;
    setDay((d) => d + dt * 0.8);
    if (moist > 0.3) setProg((pr) => { const n = { ...pr }; for (const id of Object.keys(planted)) n[id] = Math.min(1, (n[id] || 0) + dt * (RM() ? 50 : 0.11)); return n; });
  }, true);

  React.useEffect(() => {
    const item = (id) => VEG_ITEMS.find((i) => i.id === id);
    if ((prog.leaf || 0) >= 1) lv.complete('leaf');
    if ((prog.p1 || 0) >= 1 && (prog.p3 || 0) >= 1) lv.complete('eye');
    for (const id of ['p2', 'p4']) if ((prog[id] || 0) >= 1 && !told.current[id]) {
      told.current[id] = true; lv.complete('noeye');
      lv.show('No bud on this piece: no shoot, no roots', { x: item(id).slot.x, y: item(id).slot.y - 50, tone: 'bad', ms: 3200 });
    }
    for (const id of ['p1', 'p3']) if ((prog[id] || 0) >= 1 && !told.current[id]) { told.current[id] = true; lv.show('The bud sprouts a shoot and roots', { x: item(id).slot.x - 60, y: item(id).slot.y - 110, tone: 'good' }); }
  }, [prog]); // eslint-disable-line

  const water = () => { setMoist(1); setPour(1.2); lv.complete('water'); lv.show('Moist cotton: the buds can grow', { x: 560, y: 210, tone: 'good' }); setSel(null); };
  const plant = (id) => { setPlanted((p) => ({ ...p, [id]: true })); setSel(null); if (moist < 0.3) lv.show('Dry cotton: water it first', { x: 560, y: 210 }); };
  const drop = (p, id) => {
    if (id === 'can') { if (inRect(p, { x: VEG_TRAY.x - 30, y: VEG_TRAY.y - 150, w: VEG_TRAY.w + 60, h: 260 })) water(); else lv.show('Pour the water over the tray', { x: p.x, y: p.y - 30 }); return; }
    if (inRect(p, VEG_TRAY)) plant(id); else lv.show('Put it on the moist cotton in the tray', { x: p.x, y: p.y - 30, tone: 'bad' });
  };
  const pick = (id) => { if (id === 'can') { water(); return; } setSel(sel === id ? null : id); };
  const cotton = `hsl(200 ${Math.round(10 + moist * 30)}% ${Math.round(94 - moist * 18)}%)`;

  return <Stage lv={lv} levelProps={props} goals={VEG_GOALS} theme="plant" title="Grow new plants without seeds"
    instruction="Drag the leaf and potato pieces onto the tray. Keep the cotton wet with the watering can."
    rule="Vegetative propagation: root, stem or leaf → new plant">
    <Sky sunX={200} sunY={60} />
    <Hills y={200} />
    <rect x="0" y="200" width="840" height="270" fill="#f1e6d0" opacity=".25" />
    <Bench y={350} />
    <rect x="20" y="230" width="290" height="10" rx="4" fill="#8e6239" />
    <path d="M30 240v110M300 240v110" stroke="#6f4a2a" strokeWidth="8" />
    <g filter="url(#gk-shadow)">
      <path d={`M${VEG_TRAY.x - 10} ${VEG_TRAY.y + 40}h${VEG_TRAY.w + 20}l-16 ${VEG_TRAY.h - 30}h${-VEG_TRAY.w + 12}z`} fill="#3f6b8a" />
      <path d={`M${VEG_TRAY.x - 10} ${VEG_TRAY.y + 40}h${VEG_TRAY.w + 20}`} stroke="#6f98b4" strokeWidth="6" strokeLinecap="round" />
    </g>
    <path d={blob(VEG_TRAY.x + VEG_TRAY.w / 2, VEG_TRAY.y + 58, VEG_TRAY.w / 2 - 6, 26, 0, 0.05, 20, 3)} fill={cotton} stroke="#b9c9d2" strokeWidth="2" />
    {[...Array(14)].map((_, i) => <circle key={i} cx={VEG_TRAY.x + 30 + i * 32} cy={VEG_TRAY.y + 52 + (i % 3) * 6} r="9" fill="#fff" opacity={0.5 - moist * 0.3} />)}
    <Hot label={sel ? 'Tray of wet cotton: plant here' : 'Tray of cotton'} onActivate={() => sel && plant(sel)}>
      <rect x={VEG_TRAY.x} y={VEG_TRAY.y} width={VEG_TRAY.w} height={VEG_TRAY.h} fill="transparent" />
    </Hot>
    <g transform="translate(800 260)">
      <path d="M0 -26C10 -10 14 0 0 10C-14 0 -10 -10 0 -26z" fill={moist > 0.3 ? '#4c9cc4' : '#c9b48f'} stroke="#2d5d78" strokeWidth="1.5" />
      <text y="30" textAnchor="middle" className="repro-mini">{moist > 0.3 ? 'moist' : 'dry'}</text>
    </g>
    <text x="560" y="40" textAnchor="middle" className="gk-scene-text">{Object.keys(planted).length ? `Day ${Math.max(1, Math.ceil(day))}` : ''}</text>
    {pour > 0 && [...Array(10)].map((_, i) => <circle key={i} cx={VEG_TRAY.x + 60 + i * 42} cy={VEG_TRAY.y - 30 + ((pour * 120 + i * 17) % 70)} r="3" fill="#4c9cc4" opacity=".8" />)}
    {VEG_ITEMS.map((it) => {
      const isP = planted[it.id]; const pr = prog[it.id] || 0; const pos = isP ? it.slot : it.home;
      const art = it.kind === 'bryophyllum' ? <BryophyllumLeaf prog={isP ? pr : 0} /> : <PotatoPiece hasBud={it.hasBud} prog={pr} seed={it.seed} grows={plantedPartGrows(it, true)} />;
      if (isP) return <g key={it.id} transform={`translate(${pos.x} ${pos.y})`}>{art}</g>;
      return <DragItem key={it.id} id={it.id} x={pos.x} y={pos.y} label={it.kind === 'bryophyllum' ? 'Bryophyllum leaf' : `Potato piece ${it.hasBud ? 'with a notch' : ''}`} selected={sel === it.id} onSelect={pick} onDropAt={drop}>{art}</DragItem>;
    })}
    <PartLabel show={!planted.leaf} x={150} y={160} tx={190} ty={120} text="Bryophyllum leaf" />
    <PartLabel show={!planted.p1} x={88} y={301} tx={60} ty={265} text="Bud (eye)" anchor="end" />
    <DragItem id="can" x={250} y={90} label="Watering can: drag over the tray" onSelect={pick} onDropAt={drop}>
      <g filter="url(#gk-shadow)">
        <path d="M-30 -20h44v40a6 6 0 0 1 -6 6h-32a6 6 0 0 1 -6 -6z" fill="#5fa37a" stroke="#2f6b4a" strokeWidth="2" />
        <path d="M14 -6l34 -22" stroke="#5fa37a" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="50" cy="-30" rx="7" ry="4" fill="#2f6b4a" transform="rotate(-35 50 -30)" />
        <path d="M-30 -14c-18 0 -18 26 0 26" stroke="#2f6b4a" strokeWidth="5" fill="none" />
        <rect x="-26" y="-16" width="8" height="34" rx="4" fill="#fff" opacity=".3" />
      </g>
    </DragItem>
  </Stage>;
}

/* =====================================================================
   7.2.6  Spore formation: Rhizopus on bread (Activity 7.2, Fig. 7.6)
   ===================================================================== */

const SPORE_GOALS = [
  { id: 'moist', label: 'Grow bread mould in a moist, dark place' },
  { id: 'dry', label: 'Compare with a slice kept dry' },
  { id: 'look', label: 'Look at the mould with the magnifying glass' },
  { id: 'burst', label: 'Burst a sporangium to release spores' },
];
const SPOT = { moist: { x: 170, y: 286 }, dry: { x: 680, y: 236 } };

function BreadSlice({ mould = 0, spores = 0, dry = false, seed = 1 }) {
  const crust = 'M-58 34C-62 0 -66 -20 -50 -34C-40 -46 -20 -44 -10 -38C0 -46 20 -48 34 -40C50 -44 64 -30 60 -10C58 8 60 24 58 34z';
  return <g filter="url(#gk-shadow)">
    <path d={crust} fill={dry ? '#b5844a' : '#a8692f'} />
    <path d="M-50 28C-52 0 -56 -16 -44 -26C-36 -36 -20 -34 -10 -28C0 -36 18 -38 30 -31C44 -34 54 -24 51 -8C50 8 52 20 50 28z" fill={dry ? '#ead2a0' : 'url(#rp-bread)'} />
    {[...Array(12)].map((_, i) => <ellipse key={i} cx={-36 + ((i * 23) % 76)} cy={-20 + ((i * 17) % 44)} rx="2.5" ry="1.6" fill="#c7975a" opacity=".6" />)}
    {mould > 0 && <g opacity={clamp(mould, 0, 1)}>
      {[[-20, -6, 22], [16, 4, 18], [-4, 14, 14], [24, -18, 12]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * (0.5 + 0.5 * mould)} fill="#f4f4ee" opacity=".85" />)}
      {[...Array(16)].map((_, i) => { const a = i * 1.7 + seed; return <path key={i} d={`M${r1(Math.cos(a) * 10)} ${r1(Math.sin(a) * 8)}q${r1(Math.cos(a + 1) * 12)} ${r1(Math.sin(a + 1) * 12)} ${r1(Math.cos(a) * 28 * mould)} ${r1(Math.sin(a) * 20 * mould)}`} stroke="#fff" strokeWidth="1.2" fill="none" />; })}
      {spores > 0 && [...Array(18)].map((_, i) => <circle key={i} cx={-30 + ((i * 29) % 62)} cy={-22 + ((i * 19) % 44)} r={1.5 + 1.5 * spores} fill="#2b2a26" />)}
    </g>}
  </g>;
}

function SporesLevel(props) {
  const lv = useLevel(SPORE_GOALS);
  const [where, setWhere] = useState({ a: null, b: null });
  const [day, setDay] = useState(0);
  const [sel, setSel] = useState(null);
  const [lens, setLens] = useState(false);
  const [bursts, setBursts] = useState({});
  const [t, setT] = useState(0);
  const placedMoist = Object.values(where).includes('moist');
  const placedDry = Object.values(where).includes('dry');
  const mould = placedMoist ? clamp((day - 1.2) / 2.5, 0, 1) : 0;
  const spores = placedMoist ? clamp((day - 3.2) / 1.8, 0, 1) : 0;

  useGameLoop((dt) => {
    setT((v) => v + dt);
    if (placedMoist || placedDry) setDay((d) => Math.min(7, d + dt * (RM() ? 10 : 0.6)));
    setBursts((b) => { const keys = Object.keys(b).filter((k) => b[k] < 1); if (!keys.length) return b; const n = { ...b }; keys.forEach((k) => { n[k] = Math.min(1, n[k] + dt * 0.5); }); return n; });
  }, true);
  React.useEffect(() => {
    if (spores > 0.2) lv.complete('moist');
    if (placedDry && day >= 5) { lv.complete('dry'); }
  }, [spores > 0.2, placedDry && day >= 5]); // eslint-disable-line
  const toldDry = useRef(false);
  React.useEffect(() => { if (placedDry && day >= 5 && !toldDry.current) { toldDry.current = true; lv.show('Dry bread: no mould grows on it', { x: SPOT.dry.x, y: SPOT.dry.y - 70, tone: 'good' }); } }, [placedDry && day >= 5]); // eslint-disable-line

  const place = (id, spot) => {
    if (Object.values(where).includes(spot)) { lv.show('A slice is already there', { x: SPOT[spot].x, y: SPOT[spot].y - 70 }); return; }
    setWhere((w) => ({ ...w, [id]: spot })); setSel(null);
    lv.show(spot === 'moist' ? 'Cool, moist and dark: watch for a week' : 'Dry and sunny: watch for a week', { x: SPOT[spot].x, y: SPOT[spot].y - 70 });
  };
  const drop = (p, id) => {
    if (id === 'lens') {
      const overMoist = placedMoist && inCircle(p, SPOT.moist, 90); const overDry = placedDry && inCircle(p, SPOT.dry, 90);
      if (overMoist && spores > 0.2) { setLens(true); lv.complete('look'); }
      else if (overMoist) lv.show('Nothing to see yet: wait a few days', { x: p.x, y: p.y - 40 });
      else if (overDry) lv.show('Only dry bread here: no threads, no spores', { x: p.x, y: p.y - 40, tone: 'bad' });
      else lv.show('Hold the lens over a slice of bread', { x: p.x, y: p.y - 40 });
      return;
    }
    if (inRect(p, { x: 40, y: 60, w: 270, h: 280 })) place(id, 'moist');
    else if (inRect(p, { x: 540, y: 60, w: 280, h: 230 })) place(id, 'dry');
    else lv.show('Put it in the cupboard or on the sill', { x: p.x, y: p.y - 40 });
  };
  const pick = (id) => { if (id === 'lens') { if (spores > 0.2) { setLens(true); lv.complete('look'); } else lv.show('Wait until mould grows', { x: 700, y: 360 }); return; } setSel(sel === id ? null : id); };
  const burst = (i) => { if (bursts[i] != null) return; setBursts((b) => ({ ...b, [i]: 0 })); lv.complete('burst'); lv.show('Spores drift off to grow on moist bread', { x: 420, y: 380, tone: 'good', ms: 3200 }); };
  const STALKS = [[-90, 40, -70], [-40, 50, -110], [10, 45, -90], [60, 40, -120], [100, 50, -75]];

  return <Stage lv={lv} levelProps={props} goals={SPORE_GOALS} theme="body" title="Bread mould"
    instruction={lens ? 'Tap a black sporangium to burst it.' : 'Drag one slice into the moist, dark cupboard and one onto the dry, sunny sill.'}
    rule="Spore formation: sporangia → spores → new Rhizopus">
    <Wall />
    <rect x="0" y="340" width="840" height="130" fill="url(#rp-woodgrain)" />
    <rect x="0" y="340" width="840" height="6" fill="#e2bb8a" />
    <g filter="url(#gk-shadow)">
      <rect x="40" y="60" width="270" height="280" rx="8" fill="#5a3d24" />
      <rect x="56" y="76" width="238" height="250" rx="4" fill="#211a14" />
      <path d="M310 60l70 24v240l-70 16z" fill="#8a5d36" stroke="#5a3d24" strokeWidth="3" />
      <circle cx="362" cy="210" r="6" fill="#d9b15b" />
    </g>
    <rect x="70" y="305" width="210" height="12" rx="3" fill="#3a2c20" />
    <path d={blob(250, 296, 22, 9, 0, 0.1, 10, 2)} fill="#7fb9d6" opacity=".9" />
    <text x="175" y="104" textAnchor="middle" className="gk-scene-text light">cool, moist, dark</text>
    <g filter="url(#gk-shadow)">
      <rect x="560" y="50" width="240" height="190" rx="6" fill="#fff" stroke="#c9b48f" strokeWidth="6" />
      <rect x="570" y="60" width="220" height="170" fill="url(#gk-sky)" />
      <circle cx="740" cy="100" r="42" fill="url(#gk-sun)" /><circle cx="740" cy="100" r="16" fill="#ffd84d" />
      <path d="M680 60v170M570 145h220" stroke="#fff" strokeWidth="6" />
      <rect x="540" y="240" width="280" height="22" rx="4" fill="#e2cfa8" stroke="#b89a68" strokeWidth="2" />
    </g>
    <path d="M600 262l-60 80h300l-30 -80z" fill="#fff4c2" opacity=".35" />
    <text x="680" y="290" textAnchor="middle" className="gk-scene-text">dry, sunny</text>
    <ellipse cx="420" cy="420" rx="110" ry="22" fill="#f4f1ea" stroke="#cfc6b4" strokeWidth="3" filter="url(#gk-shadow)" />
    <Hot label={sel ? 'Cupboard: put the slice here' : 'Moist dark cupboard'} onActivate={() => sel && place(sel, 'moist')}><rect x="56" y="76" width="238" height="250" fill="transparent" /></Hot>
    <Hot label={sel ? 'Window sill: put the slice here' : 'Dry sunny window sill'} onActivate={() => sel && place(sel, 'dry')}><rect x="540" y="180" width="280" height="80" fill="transparent" /></Hot>
    {['a', 'b'].map((id, i) => {
      const w = where[id];
      if (w) return <g key={id} transform={`translate(${SPOT[w].x} ${SPOT[w].y})`}><BreadSlice mould={w === 'moist' ? mould : 0} spores={w === 'moist' ? spores : 0} dry={w === 'dry' && day > 3} seed={i} /></g>;
      return <DragItem key={id} id={id} x={370 + i * 100} y={402} label="Slice of bread: drag to a place" selected={sel === id} onSelect={pick} onDropAt={drop}><BreadSlice seed={i} /></DragItem>;
    })}
    {(placedMoist || placedDry) && <g transform="translate(470 40)">
      <rect x="-40" y="-20" width="80" height="62" rx="6" fill="#fff" stroke="#c9b48f" strokeWidth="2" filter="url(#gk-shadow)" />
      <rect x="-40" y="-20" width="80" height="18" rx="6" fill="#d8453a" />
      <text y="-6" textAnchor="middle" className="repro-mini light">DAY</text>
      <text y="30" textAnchor="middle" className="repro-tally">{Math.max(1, Math.ceil(day))}</text>
    </g>}
    {!lens && <DragItem id="lens" x={740} y={400} label="Magnifying glass: hold over the bread" onSelect={pick} onDropAt={drop}>
      <g filter="url(#gk-shadow)"><path d="M18 18l34 34" stroke="#6f4a2a" strokeWidth="12" strokeLinecap="round" /><circle r="30" fill="url(#gk-glass)" stroke="url(#gk-metal)" strokeWidth="8" /></g>
    </DragItem>}
    {lens && <g>
      <rect width="840" height="470" fill="#1f1c17" opacity=".45" onClick={() => setLens(false)} />
      <circle cx="420" cy="215" r="176" fill="url(#gk-metal)" filter="url(#gk-shadow)" />
      <circle cx="420" cy="215" r="160" fill="#f3ecd9" />
      <g transform="translate(420 270)">
        <path d="M-150 30C-80 10 -40 40 0 24S90 6 150 30" stroke="#d9d2c0" strokeWidth="3" fill="none" />
        <path d="M-150 44C-60 30 0 56 150 40" stroke="#d9d2c0" strokeWidth="2.5" fill="none" />
        {STALKS.map(([x, base, top], i) => <g key={i}>
          <path d={`M${x} ${base - 10}C${x - 6} ${base - 40} ${x + 6} ${top + 40} ${x} ${top}`} stroke="#bdb5a0" strokeWidth="3" fill="none" />
          {bursts[i] == null ? <Hot label={`Sporangium ${i + 1}: tap to burst`} onActivate={() => burst(i)}>
            <circle cx={x} cy={top} r="16" fill="#2b2a26" stroke="#000" strokeWidth="1" className="repro-sporangium" />
            <circle cx={x - 5} cy={top - 5} r="4" fill="#fff" opacity=".35" />
          </Hot> : <g>
            <path d={`M${x - 14} ${top}a14 14 0 0 1 28 0`} fill="none" stroke="#2b2a26" strokeWidth="3" />
            {[...Array(10)].map((_, k) => { const a = -Math.PI / 2 + (k - 4.5) * 0.32; const dd = 10 + bursts[i] * 120; return <circle key={k} cx={x + Math.cos(a) * dd + Math.sin(t * 2 + k) * 4} cy={top + Math.sin(a) * dd * 0.8} r="3" fill="#3a3630" opacity={1 - bursts[i] * 0.7} />; })}
          </g>}
        </g>)}
      </g>
      <PartLabel x={420 + 60} y={150} tx={540} ty={120} text="Sporangium (spores inside)" />
      <PartLabel x={420 - 120} y={300} tx={330} ty={345} text="Hyphae" />
      <Hot label="Close the magnifying glass" onActivate={() => setLens(false)}>
        <circle cx="568" cy="72" r="18" fill="#2b2a26" /><path d="M561 65l14 14M575 65l-14 14" stroke="#fff" strokeWidth="3" />
      </Hot>
    </g>}
  </Stage>;
}

/* =====================================================================
   7.3 / 7.3.1  Germ cells carry half the chromosomes
   ===================================================================== */

const GAMETE_GOALS = [
  { id: 'egg', label: 'Give the egg one chromosome from each pair' },
  { id: 'sperm', label: 'Give the sperm one chromosome from each pair' },
  { id: 'zygote', label: 'Fuse sperm and egg: the zygote has 4 again' },
  { id: 'double', label: 'See what would happen if germ cells were not halved' },
];
const CHROMO = [
  { id: 'f00', parent: 'f', pair: 0, version: 0, color: '#d8556b' }, { id: 'f01', parent: 'f', pair: 0, version: 1, color: '#f0a04b' },
  { id: 'f10', parent: 'f', pair: 1, version: 0, color: '#b85ca8' }, { id: 'f11', parent: 'f', pair: 1, version: 1, color: '#e57d9a' },
  { id: 'm00', parent: 'm', pair: 0, version: 0, color: '#3f7fc4' }, { id: 'm01', parent: 'm', pair: 0, version: 1, color: '#3fae9c' },
  { id: 'm10', parent: 'm', pair: 1, version: 0, color: '#6a5fc4' }, { id: 'm11', parent: 'm', pair: 1, version: 1, color: '#5fa3d8' },
];
const BODY = { f: { x: 210, y: 140 }, m: { x: 630, y: 140 } };
const GERM = { f: { x: 210, y: 336, r: 60 }, m: { x: 630, y: 336, r: 40 } };

function Chromosome({ pair, color, s = 1 }) {
  const h = pair === 0 ? 50 : 30;
  return <g transform={`scale(${s})`}>
    <path d={`M-9 ${-h / 2}a5 5 0 0 1 10 0v${h / 2 - 6}l-1 6 1 6v${h / 2 - 6}a5 5 0 0 1 -10 0v${-h / 2 + 6}l1 -6 -1 -6z`} fill={color} stroke="#2b2a26" strokeWidth="1.4" />
    <path d={`M-1 ${-h / 2}a5 5 0 0 1 10 0v${h / 2 - 6}l-1 6 1 6v${h / 2 - 6}a5 5 0 0 1 -10 0v${-h / 2 + 6}l1 -6 -1 -6z`} fill={color} stroke="#2b2a26" strokeWidth="1.4" />
    <path d={`M-7 ${-h / 2 + 2}v${h - 4}`} stroke="#fff" strokeOpacity=".4" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="0" cy="0" rx="7" ry="2.5" fill="#2b2a26" opacity=".35" />
  </g>;
}

function GametesLevel(props) {
  const lv = useLevel(GAMETE_GOALS);
  const [germ, setGerm] = useState({ f: [], m: [] });
  const [sel, setSel] = useState(null);
  const [fused, setFused] = useState(0); // 0 none, then 0..1 animation
  const [fusing, setFusing] = useState(false);
  const [gens, setGens] = useState(0);
  const [t, setT] = useState(0);
  useGameLoop((dt) => { setT((v) => v + dt); if (fusing) setFused((v) => Math.min(1, v + dt * (RM() ? 50 : 0.8))); }, true);
  const eggDone = germComplete(germ.f, 2); const spermDone = germComplete(germ.m, 2);
  React.useEffect(() => { if (fused >= 1) { lv.complete('zygote'); lv.show('Zygote: 2 + 2 = 4, same as each parent', { x: 420, y: 250, tone: 'good', ms: 3400 }); } }, [fused >= 1]); // eslint-disable-line

  const inGerm = (id) => germ.f.some((c) => c.id === id) || germ.m.some((c) => c.id === id);
  const addTo = (cid, target, at) => {
    const c = CHROMO.find((x) => x.id === cid); setSel(null);
    if (c.parent !== target) { lv.show("Use this parent's own germ cell", { x: at.x, y: at.y - 60, tone: 'bad' }); return; }
    if (!canAddToGerm(germ[target], c)) { lv.show('It already has one from this pair', { x: at.x, y: at.y - 60, tone: 'bad' }); return; }
    const next = [...germ[target], c];
    setGerm((g) => ({ ...g, [target]: next }));
    if (germComplete(next, 2)) { lv.complete(target === 'f' ? 'egg' : 'sperm'); lv.show(`${target === 'f' ? 'Egg' : 'Sperm'} ready: 2 chromosomes, half of 4`, { x: at.x, y: at.y - 80, tone: 'good' }); }
  };
  const drop = (p, cid) => {
    const target = inCircle(p, GERM.f, GERM.f.r + 30) ? 'f' : inCircle(p, GERM.m, 80) ? 'm' : null;
    if (target) addTo(cid, target, GERM[target]); else lv.show('Drop it into a germ cell below', { x: p.x, y: p.y - 30 });
  };
  const fuse = () => { if (eggDone && spermDone && !fusing) setFusing(true); };
  const dropSperm = (p) => { if (inCircle(p, GERM.f, 100)) fuse(); else lv.show('Bring the sperm to the egg', { x: p.x, y: p.y - 30 }); };
  const showDouble = () => { setGens((g) => (g >= 3 ? 0 : g + 1)); if (gens >= 2) lv.complete('double'); };

  const bodyPos = (c) => {
    const b = BODY[c.parent]; const i = c.pair * 2 + c.version;
    return { x: b.x - 42 + i * 28, y: b.y + (c.pair === 0 ? -4 : 6) };
  };
  const germPos = (c, idx) => { const gp = GERM[c.parent]; return { x: gp.x - 12 + idx * 24 - (c.parent === 'm' ? 8 : 0), y: gp.y }; };
  const spermX = lerp(GERM.m.x, GERM.f.x + 70, fused); const spermY = GERM.m.y;

  return <Stage lv={lv} levelProps={props} goals={GAMETE_GOALS} theme="body" title="Make germ cells"
    instruction={eggDone && spermDone ? 'Drag the sperm to the egg.' : 'Drag one chromosome of each pair from each parent cell into its germ cell.'}
    rule="Body cell 4 → germ cell 2 → zygote 2 + 2 = 4"
    footer={<button type="button" className="gk-btn secondary" onClick={showDouble}>{gens ? 'Next generation without halving' : 'What if germ cells were not halved?'}</button>}>
    <TissueBoard />
    {['f', 'm'].map((par) => <g key={par}>
      <path d={blob(BODY[par].x, BODY[par].y, 96, 70, t * 0.4, 0.04, 16, par === 'f' ? 1 : 3)} fill={par === 'f' ? 'url(#rp-cyto-pink)' : 'url(#rp-cyto-blue)'} stroke={par === 'f' ? '#b06a62' : '#4f74a8'} strokeWidth="3" filter="url(#gk-shadow)" />
      <ellipse cx={BODY[par].x} cy={BODY[par].y} rx="70" ry="44" fill="#fff" opacity=".35" stroke={par === 'f' ? '#b06a62' : '#4f74a8'} strokeDasharray="4 4" />
      <text x={BODY[par].x} y={BODY[par].y - 82} textAnchor="middle" className="gk-scene-text">{par === 'f' ? 'Female parent: body cell' : 'Male parent: body cell'}</text>
      <text x={BODY[par].x + 112} y={BODY[par].y + 6} className="repro-tally">4</text>
    </g>)}
    <path d="M210 215v50M630 215v50" stroke="#8a7a6a" strokeWidth="3" strokeDasharray="6 6" />
    <path d="M202 258l8 12 8-12M622 258l8 12 8-12" fill="none" stroke="#8a7a6a" strokeWidth="3" />
    {fused < 1 && <g>
      <circle cx={GERM.f.x} cy={GERM.f.y} r={GERM.f.r + 10} fill="#f6e6c8" opacity=".5" />
      <circle cx={GERM.f.x} cy={GERM.f.y} r={GERM.f.r} fill="url(#rp-egg)" stroke="#b58b4a" strokeWidth="3" filter="url(#gk-shadow)" />
      {[...Array(14)].map((_, i) => <circle key={i} cx={GERM.f.x + Math.cos(i * 2.4) * (24 + (i % 4) * 8)} cy={GERM.f.y + Math.sin(i * 2.4) * (24 + (i % 4) * 8)} r="3" fill="#e0b66a" opacity=".7" />)}
      <Hot label={sel ? 'Egg: put the chromosome here' : 'Egg cell'} onActivate={() => (sel && sel !== 'sperm' ? addTo(sel, 'f', GERM.f) : sel === 'sperm' ? fuse() : null)}><circle cx={GERM.f.x} cy={GERM.f.y} r={GERM.f.r} fill="transparent" /></Hot>
      <text x={GERM.f.x} y={GERM.f.y + 84} textAnchor="middle" className="gk-scene-text">Egg (large, food store)</text>
      <text x={GERM.f.x - 108} y={GERM.f.y + 6} className="repro-tally">{germ.f.length}</text>
    </g>}
    {fused < 1 && germ.f.map((c, i) => { const p = germPos(c, i); return <g key={c.id} transform={`translate(${p.x} ${p.y})`}><Chromosome pair={c.pair} color={c.color} s={0.8} /></g>; })}
    {fused >= 1 && <g>
      <circle cx="430" cy="350" r="80" fill="url(#rp-egg)" stroke="#b58b4a" strokeWidth="3" filter="url(#gk-shadow)" opacity=".95" />
      {[...germ.f, ...germ.m].map((c, i) => <g key={c.id} transform={`translate(${394 + i * 24} 350)`}><Chromosome pair={c.pair} color={c.color} s={0.85} /></g>)}
      <text x="430" y="456" textAnchor="middle" className="gk-scene-text">Zygote</text>
      <text x="530" y="356" className="repro-tally">4</text>
    </g>}
    {fused < 1 && (() => {
      const art = <g>
        <path d={`M30 0C60 ${-14 + Math.sin(t * 8) * 8} 80 ${14 - Math.sin(t * 8) * 8} 120 ${Math.sin(t * 8) * 6}`} stroke="#4f74a8" strokeWidth="4" fill="none" strokeLinecap="round" />
        <ellipse rx={GERM.m.r} ry={GERM.m.r * 0.78} fill="url(#rp-cyto-blue)" stroke="#4f74a8" strokeWidth="3" filter="url(#gk-shadow)" />
        {germ.m.map((c, i) => <g key={c.id} transform={`translate(${-12 + i * 24} 0)`}><Chromosome pair={c.pair} color={c.color} s={0.7} /></g>)}
      </g>;
      return eggDone && spermDone && !fusing
        ? <DragItem id="sperm" x={spermX} y={spermY} label="Sperm: drag to the egg" selected={sel === 'sperm'} onSelect={(id) => (sel === id ? fuse() : setSel(id))} onDropAt={dropSperm} className="gk-pulse-soft">{art}</DragItem>
        : <g transform={`translate(${spermX} ${spermY})`}>{art}
          <Hot label={sel ? 'Sperm: put the chromosome here' : 'Sperm cell'} onActivate={() => sel && addTo(sel, 'm', GERM.m)}><ellipse rx={GERM.m.r + 6} ry={GERM.m.r} fill="transparent" /></Hot>
        </g>;
    })()}
    {fused < 0.05 && <>
      <text x={GERM.m.x} y={GERM.m.y + 70} textAnchor="middle" className="gk-scene-text">Sperm (small, moves)</text>
      <text x={GERM.m.x - 80} y={GERM.m.y + 6} className="repro-tally">{germ.m.length}</text>
    </>}
    {CHROMO.filter((c) => !inGerm(c.id)).map((c) => { const p = bodyPos(c); return <DragItem key={c.id} id={c.id} x={p.x} y={p.y} label={`Chromosome, pair ${c.pair + 1}, ${c.parent === 'f' ? 'female' : 'male'} parent`}
      selected={sel === c.id} onSelect={(id) => setSel(sel === id ? null : id)} onDropAt={drop}>
      <rect x="-14" y="-30" width="28" height="60" fill="transparent" /><Chromosome pair={c.pair} color={c.color} />
    </DragItem>; })}
    {gens > 0 && <g transform="translate(420 70)">
      <rect x="-150" y="-44" width="300" height="88" rx="14" fill="#fffaf0" stroke="#b23a2c" strokeWidth="2" filter="url(#gk-shadow)" />
      <text y="-22" textAnchor="middle" className="repro-mini">Without halving, chromosomes per cell</text>
      {[0, 1, 2, 3].map((g) => <g key={g} opacity={g <= gens ? 1 : 0.25}>
        <text x={-105 + g * 70} y="18" textAnchor="middle" className="repro-tally" fill={g ? '#b23a2c' : '#2b2a26'}>{chromosomesAfterGenerations(4, g, false)}</text>
        {g < 3 && <text x={-70 + g * 70} y="16" textAnchor="middle" className="repro-mini">→</text>}
      </g>)}
      <text y="36" textAnchor="middle" className="repro-mini">doubling every generation</text>
    </g>}
  </Stage>;
}

/* =====================================================================
   7.3.2  Flowering plants: build, pollinate, fertilise (Figs. 7.7, 7.8)
   ===================================================================== */

const FLOWER_GOALS = [
  { id: 'build', label: 'Build the flower: sepals, petals, stamens, pistil' },
  { id: 'cross', label: 'Fly the bee: carry pollen to the other flower’s stigma' },
  { id: 'tube', label: 'Grow the pollen tube down the style to the ovule' },
  { id: 'fruit', label: 'Watch the ovary become a fruit and the ovule a seed' },
];
const FL_Y = 330;
const PART_INFO = {
  sepal: { label: 'Sepals', anchor: [48, -30], hint: 'Sepals are the outer green whorl' },
  petal: { label: 'Petals', anchor: [80, -112], hint: 'Petals form the second whorl, inside the sepals' },
  stamen: { label: 'Stamens', anchor: [36, -116], hint: 'Stamens form the third whorl, inside the petals' },
  pistil: { label: 'Pistil', anchor: [0, -80], hint: 'The pistil sits in the centre' },
};

function FlowerArt({ parts, ghost = false, fruit = 0, pollen = false, tint = 0, bare = false }) {
  const fall = fruit; const keep = 1 - clamp(fruit * 1.5, 0, 1);
  const petalFill = tint ? 'url(#rp-petal-b)' : 'url(#gk-petal)';
  const g = (on) => (ghost && !on ? { fill: 'none', stroke: '#6f6a5f', strokeDasharray: '6 5', strokeWidth: 2, opacity: 0.55 } : null);
  const show = (p) => parts[p] || ghost;
  const ovRx = 20 + 30 * fruit; const ovRy = 25 + 33 * fruit;
  return <g>
    {!bare && <path d="M-7 0C-9 50 -6 90 -8 140H8C6 90 9 50 7 0z" fill="url(#gk-stem)" />}
    {!bare && <path d="M-16 6C-12 -6 12 -6 16 6C10 14 -10 14 -16 6z" fill="#5e9c3e" />}
    {show('sepal') && keep > 0 && <g opacity={parts.sepal ? keep : 1} {...(g(parts.sepal) || {})}>
      {[-1, 1].map((s) => <path key={s} d={`M${s * 6} -2C${s * 30} 0 ${s * 58} -16 ${s * 62} -46C${s * 44} -40 ${s * 22} -24 ${s * 8} -10z`} {...(g(parts.sepal) || { fill: 'url(#gk-leaf)', stroke: '#2f6b2a', strokeWidth: 1.5 })} />)}
    </g>}
    {show('petal') && keep > 0 && <g transform={parts.petal && fall ? `translate(0 ${r1(fall * 80)})` : undefined} opacity={parts.petal ? keep : 1}>
      {[-1, 1].map((s) => <path key={s} d={`M${s * 10} -10C${s * 50} -20 ${s * 110} -80 ${s * 104} -160C${s * 80} -150 ${s * 40} -110 ${s * 14} -40z`} {...(g(parts.petal) || { fill: petalFill, stroke: '#b2456a', strokeWidth: 1.5 })} />)}
      {parts.petal && [-1, 1].map((s) => <path key={`v${s}`} d={`M${s * 14} -30C${s * 40} -60 ${s * 70} -100 ${s * 96} -150`} stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />)}
    </g>}
    {show('pistil') && <g {...(g(parts.pistil) || {})}>
      <ellipse cx="0" cy={-24 - 10 * fruit} rx={ovRx} ry={ovRy} {...(g(parts.pistil) || { fill: fruit > 0.3 ? 'url(#rp-ovary-fruit)' : '#9ccf6a', stroke: '#3f7a2a', strokeWidth: 2 })} />
      {parts.pistil && [-1, 1].map((s, i) => <ellipse key={s} cx={s * (6 + 12 * fruit)} cy={-22 - 10 * fruit + i * 4} rx={4 + 7 * fruit} ry={5 + 9 * fruit} fill={fruit > 0.5 ? 'url(#rp-seed)' : '#f3e6b0'} stroke="#8a6a35" strokeWidth="1" />)}
      {(keep > 0 || ghost) && <g opacity={parts.pistil ? keep : 1}>
        <path d="M-4 -48C-3 -90 -5 -120 -4 -140H4C5 -120 3 -90 4 -48z" {...(g(parts.pistil) || { fill: '#b7dc8a', stroke: '#3f7a2a', strokeWidth: 1.5 })} />
        <path d="M-14 -142C-12 -156 12 -156 14 -142C8 -136 -8 -136 -14 -142z" {...(g(parts.pistil) || { fill: '#e6cf4a', stroke: '#8a7a1a', strokeWidth: 1.5 })} />
        {pollen && <><circle cx="-4" cy="-150" r="4" fill="url(#gk-pollen)" /><circle cx="5" cy="-151" r="3.5" fill="url(#gk-pollen)" /></>}
      </g>}
    </g>}
    {show('stamen') && keep > 0 && <g transform={parts.stamen && fall ? `translate(0 ${r1(fall * 60)})` : undefined} opacity={parts.stamen ? keep : 1}>
      {[-1, 1].map((s) => <g key={s}>
        <path d={`M${s * 10} -10C${s * 20} -50 ${s * 30} -90 ${s * 38} -118`} {...(g(parts.stamen) || { stroke: '#d7c79a', strokeWidth: 3.5, fill: 'none' })} />
        <path d={`M${s * 26} -60C${s * 28} -80 ${s * 26} -96 ${s * 24} -104`} {...(g(parts.stamen) || { stroke: '#d7c79a', strokeWidth: 3, fill: 'none' })} />
        <ellipse cx={s * 39} cy={-124} rx="7" ry="12" transform={`rotate(${s * 20} ${s * 39} -124)`} {...(g(parts.stamen) || { fill: 'url(#gk-pollen)', stroke: '#a77a12', strokeWidth: 1.5 })} />
        <ellipse cx={s * 24} cy={-110} rx="6" ry="10" transform={`rotate(${s * 10} ${s * 24} -110)`} {...(g(parts.stamen) || { fill: 'url(#gk-pollen)', stroke: '#a77a12', strokeWidth: 1.5 })} />
      </g>)}
    </g>}
  </g>;
}

function Bee({ loaded, t }) {
  const flap = Math.sin(t * 40) * 0.4;
  return <g filter="url(#gk-shadow)">
    <ellipse cx="-6" cy="-20" rx="14" ry={9 + flap * 4} fill="url(#gk-glass)" stroke="#8fb3c4" transform="rotate(-25 -6 -20)" />
    <ellipse cx="8" cy="-20" rx="14" ry={9 - flap * 4} fill="url(#gk-glass)" stroke="#8fb3c4" transform="rotate(25 8 -20)" />
    <ellipse rx="24" ry="16" fill="#f2b632" stroke="#2b2a26" strokeWidth="2" />
    <path d="M-8 -15v30M4 -16v32" stroke="#2b2a26" strokeWidth="5" />
    <circle cx="22" cy="-2" r="9" fill="#2b2a26" /><circle cx="25" cy="-5" r="2.4" fill="#fff" />
    <path d="M26 -10q6 -10 12 -10M24 -10q2 -12 8 -14" stroke="#2b2a26" strokeWidth="1.6" fill="none" />
    <path d="M-24 0l-8 2" stroke="#2b2a26" strokeWidth="3" strokeLinecap="round" />
    {loaded && [[-12, 12], [0, 14], [10, 12], [-4, 8]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.6" fill="url(#gk-pollen)" stroke="#a77a12" strokeWidth=".6" />)}
  </g>;
}

function FlowerLevel(props) {
  const lv = useLevel(FLOWER_GOALS);
  const [parts, setParts] = useState({});
  const [sel, setSel] = useState(null);
  const [pollenFrom, setPollenFrom] = useState(null);
  const [target, setTarget] = useState(null);
  const [tube, setTube] = useState(0);
  const [fruit, setFruit] = useState(0);
  const [fertilised, setFertilised] = useState(false);
  const [t, setT] = useState(0);
  const built = ['sepal', 'petal', 'stamen', 'pistil'].every((p) => parts[p]);
  const A = { x: 230, y: FL_Y }; const B = { x: 620, y: FL_Y };
  const flowers = { A, B };
  useGameLoop((dt) => { setT((v) => v + dt); if (fertilised && fruit < 1) setFruit((f) => Math.min(1, f + dt * (RM() ? 50 : 0.3))); }, true);
  React.useEffect(() => { if (built) { lv.complete('build'); lv.show('Built! A second flower has opened.', { x: 420, y: 60, tone: 'good' }); } }, [built]); // eslint-disable-line
  React.useEffect(() => { if (fruit >= 1) { lv.complete('fruit'); lv.show('Ovary → fruit, ovule → seed', { x: 420, y: 50, tone: 'good', ms: 3600 }); } }, [fruit >= 1]); // eslint-disable-line

  const placePart = (part, p) => {
    setSel(null);
    const local = { x: Math.abs(p.x - A.x), y: p.y - A.y };
    let best = null; let bd = Infinity;
    for (const [id, info] of Object.entries(PART_INFO)) { if (parts[id]) continue; const d = Math.hypot(local.x - info.anchor[0], local.y - info.anchor[1]); if (d < bd) { bd = d; best = id; } }
    if (!best || bd > 95) { lv.show('Drop it on the flower outline', { x: p.x, y: p.y - 30 }); return; }
    if (flowerPartFits(part, best)) { setParts((s) => ({ ...s, [part]: true })); lv.show(`${PART_INFO[part].label} in place`, { x: p.x, y: p.y - 30, tone: 'good' }); }
    else lv.show(PART_INFO[part].hint, { x: p.x, y: p.y - 30, tone: 'bad' });
  };
  const beeAt = (p) => {
    for (const [id, f] of Object.entries(flowers)) {
      const anther = Math.min(Math.hypot(p.x - (f.x - 34), p.y - (f.y - 120)), Math.hypot(p.x - (f.x + 34), p.y - (f.y - 120)));
      const stigma = Math.hypot(p.x - f.x, p.y - (f.y - 146));
      if (stigma < 30) {
        if (!pollenFrom) { lv.show('Visit the anthers first to pick up pollen', { x: p.x, y: p.y - 40, tone: 'bad' }); return; }
        const kind = pollinationKind(pollenFrom, id);
        if (kind === 'self') { lv.show('Self-pollination! Try the other flower.', { x: p.x, y: p.y - 40 }); return; }
        setTarget(id); setPollenFrom(null); lv.complete('cross'); lv.show('Cross-pollination! Now grow the pollen tube.', { x: p.x, y: p.y - 40, tone: 'good' }); return;
      }
      if (anther < 40) { setPollenFrom(id); lv.show('Pollen sticks to the bee', { x: p.x, y: p.y - 40, tone: 'good' }); return; }
    }
    lv.show('Fly the bee to anthers, then to a stigma', { x: p.x, y: p.y - 40 });
  };
  const T = target ? flowers[target] : null;
  const tubePts = T ? [[T.x, T.y - 144], [T.x - 1, T.y - 100], [T.x, T.y - 56], [T.x + 2, T.y - 40], [T.x + 6, T.y - 26]] : null;
  const tubeCum = tubePts ? pathLengths(tubePts) : null;
  const tubeTotal = tubeCum ? tubeCum[tubeCum.length - 1] : 0;
  const moveTube = (p) => { if (fertilised) return; const n = nearestAlong(tubePts, tubeCum, p); if (n.d > 50) return; const s = advanceAlong(tube, n.s, 40); setTube(s); if (s >= tubeTotal - 4) finish(); };
  const finish = () => { setTube(tubeTotal); if (!fertilised) { setFertilised(true); lv.complete('tube'); lv.show('Fertilisation in the ovule!', { x: 420, y: 60, tone: 'good' }); } };
  const tubeDrag = useDrag({ disabled: !T || fertilised, onDrag: moveTube, onDrop: moveTube });
  const tip = tubePts ? pointAlong(tubePts, tubeCum, tube) : null;

  const trayParts = ['pistil', 'stamen', 'petal', 'sepal'].filter((p) => !parts[p]);
  const trayPos = { sepal: { x: 500, y: 300 }, petal: { x: 600, y: 230 }, stamen: { x: 700, y: 300 }, pistil: { x: 780, y: 220 } };

  return <Stage lv={lv} levelProps={props} goals={FLOWER_GOALS} theme="plant" title="From flower to seed"
    instruction={!built ? 'Drag each part onto its place in the flower.' : !target ? 'Drag the bee to the yellow anthers, then to the stigma of the other flower.' : !fertilised ? 'Drag the pollen tube tip down the style to the ovule.' : 'Watch the flower change after fertilisation.'}
    rule="Pollination → fertilisation → seed and fruit">
    <defs><radialGradient id="rp-petal-b" cx="30%" cy="70%" r="90%"><stop offset="0" stopColor="#fff1d6" /><stop offset=".6" stopColor="#f6b25c" /><stop offset="1" stopColor="#d9772e" /></radialGradient></defs>
    <Sky />
    <Hills y={250} />
    <rect x="0" y="380" width="840" height="90" fill="url(#rp-grass)" />
    <g transform={`translate(${A.x} ${A.y})`}><FlowerArt parts={parts} ghost={!built} fruit={target === 'A' ? fruit : 0} pollen={target === 'A'} /></g>
    {!built && <PartLabel x={A.x} y={A.y - 10} tx={A.x + 70} ty={A.y + 40} text="Receptacle" />}
    {built && <g transform={`translate(${B.x} ${B.y})`}><FlowerArt parts={{ sepal: 1, petal: 1, stamen: 1, pistil: 1 }} tint={1} fruit={target === 'B' ? fruit : 0} pollen={target === 'B'} /></g>}
    {!built && <Hot label={sel ? `Flower: place the ${PART_INFO[sel].label}` : 'Flower outline'} onActivate={() => sel && placePart(sel, { x: A.x + PART_INFO[sel].anchor[0], y: A.y + PART_INFO[sel].anchor[1] })}>
      <rect x={A.x - 120} y={A.y - 180} width="240" height="190" fill="transparent" />
    </Hot>}
    {trayParts.map((p) => <DragItem key={p} id={p} x={trayPos[p].x} y={trayPos[p].y} label={`${PART_INFO[p].label}: drag onto the flower`} selected={sel === p} onSelect={(id) => setSel(sel === id ? null : id)} onDropAt={(pt, id) => placePart(id, pt)}>
      <circle r="38" fill="#fffaf0" opacity=".85" stroke="#cbbfa6" strokeWidth="2" />
      <g transform={`translate(0 ${p === 'sepal' ? 14 : 28}) scale(${p === 'petal' ? 0.32 : 0.38})`}><FlowerArt parts={{ [p]: true }} bare /></g>
      <text y="54" textAnchor="middle" className="gk-scene-text">{PART_INFO[p].label}</text>
    </DragItem>)}
    {built && target && T && <>
      {fruit < 0.3 && <path d={routeTrail(tubePts, tube)} stroke="#e0a915" strokeWidth="4" fill="none" strokeLinecap="round" />}
      {!fertilised && <g transform={`translate(${tip[0]} ${tip[1]})`} {...tubeDrag.dragProps} role="button" tabIndex={0} aria-label="Pollen tube tip: drag down to the ovule"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); const s = Math.min(tubeTotal, tube + 30); setTube(s); if (s >= tubeTotal - 4) finish(); } }}>
        <circle r="16" fill="#f2b632" opacity=".3" className="gk-pulse" /><circle r="7" fill="url(#gk-pollen)" stroke="#a77a12" strokeWidth="1.5" />
      </g>}
      <PartLabel show={!fertilised} x={T.x + 6} y={T.y - 26} tx={T.x + 90} ty={T.y + 10} text="Ovule (egg cell)" />
      <PartLabel show={!fertilised} x={T.x + 3} y={T.y - 100} tx={T.x + 90} ty={T.y - 70} text="Style" />
      <PartLabel show={fruit >= 1} x={T.x - 40} y={T.y - 50} tx={T.x - 110} ty={T.y - 120} text="Fruit (from ovary)" anchor="end" />
      <PartLabel show={fruit >= 1} x={T.x - 18} y={T.y - 34} tx={T.x - 110} ty={T.y + 20} text="Seed (from ovule)" anchor="end" />
    </>}
    {built && !target && <DragItem id="bee" x={430} y={130 + Math.sin(t * 2) * 6} label={pollenFrom ? 'Bee carrying pollen: drag to a stigma' : 'Bee: drag to the anthers'} onSelect={() => beeAt({ x: pollenFrom === 'A' ? B.x : A.x - 34, y: pollenFrom === 'A' ? B.y - 146 : A.y - 120 })} onDropAt={beeAt}>
      <Bee loaded={!!pollenFrom} t={t} />
    </DragItem>}
    {built && !target && <>
      <PartLabel x={A.x + 39} y={A.y - 128} tx={A.x + 110} ty={A.y - 200} text="Anther" />
      <PartLabel x={B.x} y={B.y - 150} tx={B.x + 80} ty={B.y - 200} text="Stigma" />
    </>}
  </Stage>;
}

/* =====================================================================
   7.3.2  Germination (Activity 7.7, Fig. 7.9)
   ===================================================================== */

const SEED_GOALS = [
  { id: 'soak', label: 'Soak gram seeds in water overnight' },
  { id: 'parts', label: 'Open a soaked seed and find plumule, radicle and cotyledon' },
  { id: 'grow', label: 'Plant a soaked seed and watch it germinate' },
];
const BOWL = { x: 160, y: 300 }; const BOARD = { x: 420, y: 330 }; const POT = { x: 690, y: 300 };

function GramSeed({ soak = 0 }) {
  const s = 1 + soak * 0.35;
  return <g transform={`scale(${s})`} filter="url(#gk-shadow)">
    <path d="M-14 -6C-14 -18 6 -20 12 -10C18 -2 14 12 2 14C-10 16 -14 6 -14 -6z" fill={soak > 0.5 ? '#c99a5a' : '#a8723c'} stroke="#6e4521" strokeWidth="1.5" />
    <path d="M10 -12l6 -6" stroke="#6e4521" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-8 -10c4 -4 10 -4 14 0" stroke="#fff" strokeOpacity=".4" strokeWidth="2" fill="none" />
  </g>;
}

function OpenSeed({ found, onPart }) {
  const part = (id, children) => <Hot label={SEED_PARTS[id]} onActivate={() => onPart(id)} className={found[id] ? 'found' : ''}>{children}</Hot>;
  return <g filter="url(#gk-shadow)">
    {part('cotyledon', <g>
      <path d="M-4 -60C-60 -70 -96 -20 -84 24C-74 62 -26 70 -4 50z" fill="url(#rp-gram-open)" stroke="#a7843a" strokeWidth="2.5" />
      <path d="M4 -60C60 -70 96 -20 84 24C74 62 26 70 4 50z" fill="url(#rp-gram-open)" stroke="#a7843a" strokeWidth="2.5" />
      <path d="M-30 -30c-20 20 -20 40 0 60M30 -30c20 20 20 40 0 60" stroke="#fff" strokeOpacity=".5" strokeWidth="4" fill="none" />
    </g>)}
    {part('radicle', <path d="M-8 -58C-10 -78 -6 -92 0 -104C6 -92 10 -78 8 -58z" fill="#f1e3c0" stroke="#a7843a" strokeWidth="2" />)}
    {part('plumule', <g>
      <path d="M0 -56v28" stroke="#6fa04a" strokeWidth="4" />
      <path d="M0 -30c-12 -6 -16 -16 -10 -22 6 2 10 10 10 22zM0 -30c12 -6 16 -16 10 -22 -6 2 -10 10 -10 22z" fill="#9ccf6a" stroke="#4f8a2a" strokeWidth="1.5" />
    </g>)}
    <PartLabel show={!!found.cotyledon} x={60} y={20} tx={130} ty={-10} text="Cotyledon (food store)" />
    <PartLabel show={!!found.radicle} x={0} y={-96} tx={-90} ty={-110} text="Radicle (future root)" anchor="end" />
    <PartLabel show={!!found.plumule} x={8} y={-40} tx={110} ty={-90} text="Plumule (future shoot)" />
  </g>;
}

function Seedling({ g }) {
  if (g <= 0) return null;
  const root = 70 * g; const shoot = 110 * clamp((g - 0.25) / 0.75, 0, 1);
  return <g>
    <path d={`M0 0C-4 ${root * 0.4} 6 ${root * 0.7} 0 ${root}`} stroke="#f4efe1" strokeWidth="4" fill="none" strokeLinecap="round" />
    {g > 0.5 && [0.4, 0.6, 0.8].map((k, i) => <path key={k} d={`M${i % 2 ? 2 : -2} ${root * k}l${i % 2 ? 14 : -14} ${10}`} stroke="#f4efe1" strokeWidth="2" />)}
    <path d={`M0 0C-6 ${-shoot * 0.4} 6 ${-shoot * 0.7} 0 ${-shoot}`} stroke="url(#gk-stem)" strokeWidth="5" fill="none" strokeLinecap="round" />
    <g transform="translate(0 -6)"><ellipse cx="-16" cy="0" rx="16" ry="11" fill="url(#rp-gram-open)" stroke="#a7843a" /><ellipse cx="16" cy="0" rx="16" ry="11" fill="url(#rp-gram-open)" stroke="#a7843a" /></g>
    {shoot > 40 && <g transform={`translate(0 ${-shoot})`}>
      <path d="M0 0c-20 -12 -34 -4 -32 8 12 4 22 0 32 -8z" fill="url(#gk-leaf)" />
      <path d="M0 0c20 -12 34 -4 32 8 -12 4 -22 0 -32 -8z" fill="url(#gk-leaf)" />
    </g>}
  </g>;
}

function SeedLevel(props) {
  const lv = useLevel(SEED_GOALS);
  const [seeds, setSeeds] = useState([{ id: 0, at: 'bench', soak: 0 }, { id: 1, at: 'bench', soak: 0 }, { id: 2, at: 'bench', soak: 0 }]);
  const [sel, setSel] = useState(null);
  const [found, setFound] = useState({});
  const [g, setG] = useState(0);
  useGameLoop((dt) => {
    setSeeds((list) => (list.some((s) => s.at === 'bowl' && s.soak < 1) ? list.map((s) => (s.at === 'bowl' && s.soak < 1 ? { ...s, soak: Math.min(1, s.soak + dt * (RM() ? 50 : 0.5)) } : s)) : list));
    if (seeds.some((s) => s.at === 'pot') && g < 1) setG((v) => Math.min(1, v + dt * (RM() ? 50 : 0.15)));
  }, true);
  React.useEffect(() => { if (seeds.some((s) => s.soak >= 1)) lv.complete('soak'); }, [seeds]); // eslint-disable-line
  React.useEffect(() => { if (found.plumule && found.radicle && found.cotyledon) lv.complete('parts'); }, [found]); // eslint-disable-line
  React.useEffect(() => { if (g >= 1) { lv.complete('grow'); lv.show('Germination: radicle → root, plumule → shoot', { x: POT.x - 60, y: 60, tone: 'good' }); } }, [g >= 1]); // eslint-disable-line

  const moveTo = (id, place) => {
    const s = seeds.find((x) => x.id === id); setSel(null);
    if (place === 'bowl') { setSeeds((l) => l.map((x) => (x.id === id ? { ...x, at: 'bowl' } : x))); lv.show('Left in water overnight…', { x: BOWL.x, y: BOWL.y - 90 }); return; }
    if (s.soak < 1) { lv.show(place === 'board' ? 'Soak the seed first, so it opens easily' : 'Soak it first: seeds need water', { x: place === 'board' ? BOARD.x : POT.x, y: 200, tone: 'bad' }); return; }
    if (place === 'board') { if (seeds.some((x) => x.at === 'board')) { lv.show('One seed is already open', { x: BOARD.x, y: 200 }); return; } setSeeds((l) => l.map((x) => (x.id === id ? { ...x, at: 'board' } : x))); lv.show('The seed splits open. Tap its parts.', { x: BOARD.x, y: 160, tone: 'good' }); return; }
    if (place === 'pot') { if (seeds.some((x) => x.at === 'pot')) { lv.show('A seed is already planted', { x: POT.x, y: 200 }); return; } setSeeds((l) => l.map((x) => (x.id === id ? { ...x, at: 'pot' } : x))); }
  };
  const drop = (p, id) => {
    if (inCircle(p, BOWL, 90)) moveTo(id, 'bowl');
    else if (inRect(p, { x: BOARD.x - 120, y: BOARD.y - 80, w: 240, h: 130 })) moveTo(id, 'board');
    else if (inRect(p, { x: POT.x - 90, y: POT.y - 90, w: 180, h: 170 })) moveTo(id, 'pot');
    else lv.show('Drop it in the water, on the board or in the pot', { x: p.x, y: p.y - 30 });
  };
  const seedPos = (s, i) => {
    if (s.at === 'bowl') return { x: BOWL.x - 30 + i * 30, y: BOWL.y - 8 + (i % 2) * 6 };
    return { x: 300 + i * 52, y: 425 };
  };
  const open = seeds.find((s) => s.at === 'board');

  return <Stage lv={lv} levelProps={props} goals={SEED_GOALS} theme="plant" title="Inside a seed"
    instruction="Drag gram seeds into the water. Then open one on the board and plant one in the pot."
    rule="Seed = embryo (plumule + radicle) + cotyledons (food store)">
    <Wall />
    <rect x="600" y="40" width="190" height="130" rx="6" fill="url(#gk-sky)" stroke="#c9b48f" strokeWidth="6" />
    <path d="M695 40v130M600 105h190" stroke="#fff" strokeWidth="5" />
    <Bench y={350} />
    <g filter="url(#gk-shadow)">
      <path d={`M${BOWL.x - 90} ${BOWL.y - 20}C${BOWL.x - 86} ${BOWL.y + 60} ${BOWL.x + 86} ${BOWL.y + 60} ${BOWL.x + 90} ${BOWL.y - 20}z`} fill="#e8eef0" stroke="#9fb0b8" strokeWidth="3" />
      <ellipse cx={BOWL.x} cy={BOWL.y - 20} rx="90" ry="20" fill="url(#gk-water)" stroke="#9fb0b8" strokeWidth="3" />
    </g>
    <text x={BOWL.x} y={BOWL.y + 70} textAnchor="middle" className="gk-scene-text">water</text>
    <rect x={BOARD.x - 120} y={BOARD.y - 20} width="240" height="44" rx="8" fill="#d9b382" stroke="#8e6239" strokeWidth="3" filter="url(#gk-shadow)" />
    <g filter="url(#gk-shadow)">
      <path d={`M${POT.x - 70} ${POT.y - 30}h140l-18 110h-104z`} fill="#c2663e" stroke="#8a4024" strokeWidth="3" />
      <rect x={POT.x - 80} y={POT.y - 44} width="160" height="20" rx="5" fill="#d4774c" stroke="#8a4024" strokeWidth="3" />
      <ellipse cx={POT.x} cy={POT.y - 30} rx="66" ry="10" fill="url(#gk-soil)" />
    </g>
    {seeds.some((s) => s.at === 'pot') && <g transform={`translate(${POT.x} ${POT.y - 28})`}>
      <g clipPath="url(#rp-pot-clip)"><Seedling g={g} /></g>
    </g>}
    <defs><clipPath id="rp-pot-clip"><rect x="-200" y="-300" width="400" height="300" /><path d="M-62 0h124l-14 90h-96z" /></clipPath></defs>
    <Hot label="Bowl of water" onActivate={() => sel != null && moveTo(sel, 'bowl')}><circle cx={BOWL.x} cy={BOWL.y} r="90" fill="transparent" /></Hot>
    <Hot label="Board: open the seed here" onActivate={() => sel != null && moveTo(sel, 'board')}><rect x={BOARD.x - 120} y={BOARD.y - 40} width="240" height="70" fill="transparent" /></Hot>
    <Hot label="Pot of soil: plant here" onActivate={() => sel != null && moveTo(sel, 'pot')}><rect x={POT.x - 80} y={POT.y - 60} width="160" height="130" fill="transparent" /></Hot>
    {open && <g transform={`translate(${BOARD.x} ${BOARD.y - 110})`}><OpenSeed found={found} onPart={(id) => { setFound((f) => ({ ...f, [id]: true })); lv.show(SEED_PARTS[id], { x: BOARD.x, y: 70, tone: 'good' }); }} /></g>}
    {seeds.map((s, i) => (s.at === 'bench' || s.at === 'bowl') && <DragItem key={s.id} id={s.id} {...seedPos(s, i)} label={`Gram seed${s.soak >= 1 ? ', soaked' : ''}`} selected={sel === s.id} onSelect={(id) => setSel(sel === id ? null : id)} onDropAt={drop}>
      <circle r="20" fill="transparent" /><GramSeed soak={s.soak} />
    </DragItem>)}
    {seeds.some((s) => s.at === 'bowl' && s.soak < 1) && <g transform={`translate(${BOWL.x + 70} ${BOWL.y - 110})`}><circle r="18" fill="#2b2a26" opacity=".8" /><path d="M4 -10a12 12 0 1 0 6 18a10 10 0 1 1 -6 -18z" fill="#ffe27a" /></g>}
  </Stage>;
}

/* =====================================================================
   7.3.3  Human reproduction: shared schematic organs (NCERT Figs. 7.10, 7.11)
   ===================================================================== */

function cubic(p0, p1, p2, p3, n = 12) {
  const out = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n; const u = 1 - t;
    out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
  }
  return out;
}

// Female system, local coordinates (0, 0) = top of the uterus cavity. Left oviduct points from uterus to funnel.
const F_OVIDUCT_L = cubic([-74, -76], [-120, -112], [-182, -104], [-206, -48], 14);
const F_FERT = F_OVIDUCT_L[9]; // where the egg meets the sperm (in the oviduct)
const femaleSites = (o, k = 1) => {
  const at = (x, y) => ({ x: o.x + x * k, y: o.y + y * k });
  return {
    ovary: at(-178, 6), oviduct: at(-140, -102), uterus: at(0, -30), cervix: at(0, 74), vagina: at(0, 170),
  };
};

function FemaleSystem({ x, y, k = 1, lining = 0.5, menstruation = 0, t = 0, eggFollicle = 0, children }) {
  const duct = (pts, mirror) => polyD(pts.map(([a, b]) => [mirror ? -a : a, b]));
  const lw = 5 + lining * 15;
  return <g transform={`translate(${x} ${y}) scale(${k})`}>
    {[false, true].map((m) => <g key={String(m)}>
      <path d={duct(F_OVIDUCT_L, m)} stroke="#b76a5c" strokeWidth="17" fill="none" strokeLinecap="round" />
      <path d={duct(F_OVIDUCT_L, m)} stroke="url(#rp-organ-wall)" strokeWidth="12" fill="none" strokeLinecap="round" />
      <path d={duct(F_OVIDUCT_L, m)} stroke="#a7454a" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
      <g transform={`scale(${m ? -1 : 1} 1)`}>
        {[-14, -4, 6, 16].map((dx, i) => <path key={i} d={`M-206 -48q${dx * 0.6} 14 ${dx} 26`} stroke="#c9786a" strokeWidth="5" fill="none" strokeLinecap="round" />)}
        <path d="M-150 6C-140 14 -100 6 -80 -10" stroke="#d9a79c" strokeWidth="4" fill="none" />
        <ellipse cx="-178" cy="6" rx="34" ry="22" fill="url(#gk-organ-pink)" stroke="#a5665c" strokeWidth="2.5" filter="url(#gk-shadow)" />
        {[[-190, 2], [-170, 12], [-165, -2]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={i === 0 ? 4 + eggFollicle * 6 : 3} fill="#fbe6d8" stroke="#c98d80" />)}
      </g>
    </g>)}
    <path d="M-78 -70C-82 -112 82 -112 78 -70C74 -20 40 30 26 56L24 92H-24L-26 56C-40 30 -74 -20 -78 -70z" fill="url(#rp-organ-wall)" stroke="#a5665c" strokeWidth="3" filter="url(#gk-shadow)" />
    <path d="M-24 92C-26 140 -28 180 -30 214H30C28 180 26 140 24 92z" fill="url(#gk-organ-pink)" stroke="#a5665c" strokeWidth="3" />
    <path d="M0 96V210" stroke="#a5665c" strokeWidth="3" opacity=".6" />
    <path d="M-50 -66C-40 -78 40 -78 50 -66C30 -30 10 10 5 58H-5C-10 10 -30 -30 -50 -66z" fill="#fbe1da" stroke="url(#rp-lining)" strokeWidth={lw} strokeLinejoin="round" />
    {lining > 0.6 && [...Array(8)].map((_, i) => <circle key={i} cx={-30 + (i % 4) * 20} cy={-56 + Math.floor(i / 4) * 30 + (i % 2) * 8} r="2.2" fill="#c64f4f" opacity=".6" />)}
    <path d="M0 58V92" stroke="#a5665c" strokeWidth="3" />
    <path d="M-70 -78C-50 -100 50 -100 70 -78" stroke="#fff" strokeOpacity=".4" strokeWidth="5" fill="none" strokeLinecap="round" />
    {menstruation > 0 && [...Array(6)].map((_, i) => <circle key={i} cx={(i % 2 ? 3 : -3)} cy={60 + ((t * 40 + i * 26) % 150)} r="3.4" fill="#b8323a" opacity=".85" />)}
    {children}
  </g>;
}

// Drag a token along a route. s is the distance travelled.
function RouteToken({ pts, s, onMove, disabled, label, children }) {
  const cum = useMemo(() => pathLengths(pts), [pts]);
  const total = cum[cum.length - 1];
  const step = (p) => { const n = nearestAlong(pts, cum, p); if (n.d > 46) return; onMove(advanceAlong(s, n.s, 55), total); };
  const { dragProps } = useDrag({ disabled, onDrag: step, onDrop: step });
  const [x, y] = pointAlong(pts, cum, s);
  return <g transform={`translate(${r1(x)} ${r1(y)})`} {...dragProps} role="button" tabIndex={disabled ? -1 : 0} aria-label={label}
    onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === 'ArrowDown')) { e.preventDefault(); onMove(Math.min(total, s + 30), total); } }}>
    {!disabled && <circle r="20" fill="#f2b632" opacity=".28" className="gk-pulse" />}
    {children}
  </g>;
}

function routeTrail(pts, s) {
  const cum = pathLengths(pts); const out = [];
  for (let d = 0; d < s; d += 6) out.push(pointAlong(pts, cum, d));
  out.push(pointAlong(pts, cum, s));
  return polyD(out);
}

const Egg = ({ r = 9 }) => <g><circle r={r + 4} fill="#fff3d6" opacity=".7" /><circle r={r} fill="url(#rp-egg)" stroke="#b58b4a" strokeWidth="1.6" /><circle r={r * 0.35} fill="#c9a2d8" /></g>;
const Sperm = ({ t = 0, angle = 0 }) => <g transform={`rotate(${angle})`}><path d={`M-6 0C-14 ${Math.sin(t * 10) * 5} -20 ${-Math.sin(t * 10) * 5} -30 0`} stroke="#4f74a8" strokeWidth="2.2" fill="none" /><ellipse rx="7" ry="5" fill="url(#rp-cyto-blue)" stroke="#4f74a8" strokeWidth="1.6" /></g>;

function wrap(text, max = 17) {
  const words = text.split(' '); const lines = ['']; 
  for (const w of words) { const cur = lines[lines.length - 1]; if ((cur + ' ' + w).trim().length > max && cur) lines.push(w); else lines[lines.length - 1] = (cur + ' ' + w).trim(); }
  return lines;
}

/* ---------------- 7.3.3 Puberty ---------------- */

const PUB_GOALS = [
  { id: 'age', label: 'Move the age marker to where growth slows and reproductive tissue matures' },
  { id: 'both', label: 'Sort the changes seen in both boys and girls' },
  { id: 'girls', label: 'Sort the changes seen in girls' },
  { id: 'boys', label: 'Sort the changes seen in boys' },
];
const PUB_COLS = { Girls: 402, Both: 572, Boys: 742 };
const CARD_HOME = PUBERTY_CHANGES.map((_, i) => (i < 4 ? { x: 384 + i * 122, y: 62 } : { x: 444 + (i - 4) * 122, y: 112 }));

function PubertyLevel(props) {
  const lv = useLevel(PUB_GOALS);
  const [age, setAge] = useState(9);
  const [placed, setPlaced] = useState({});
  const [sel, setSel] = useState(null);
  const ageX = (a) => 50 + ((a - 8) / 10) * 220;
  const grow = bodyGrowthRate(age); const mature = reproductiveMaturity(age);
  const setA = (a) => { const v = r1(clamp(a, 8, 18)); setAge(v); if (reproductiveMaturity(v) >= 0.5 && bodyGrowthRate(v) <= 0.5) lv.complete('age'); };
  const { dragProps } = useDrag({ onDrag: (p) => setA(8 + ((p.x - 50) / 220) * 10), onDrop: (p) => setA(8 + ((p.x - 50) / 220) * 10) });
  React.useEffect(() => {
    for (const grp of ['Both', 'Girls', 'Boys']) {
      const need = PUBERTY_CHANGES.filter((c) => c.group === grp).map((c) => c.text);
      if (need.every((txt) => placed[txt] === grp)) lv.complete(grp.toLowerCase());
    }
  }, [placed]); // eslint-disable-line
  const put = (text, col, at) => {
    setSel(null);
    const right = pubertyGroup(text);
    if (right === col) { setPlaced((p) => ({ ...p, [text]: col })); lv.show(col === 'Both' ? 'Yes: boys and girls both' : `Yes: in ${col.toLowerCase()}`, { x: at.x, y: at.y - 30, tone: 'good' }); }
    else lv.show(right === 'Both' ? 'This change happens in both boys and girls' : `This change happens in ${right.toLowerCase()}`, { x: at.x, y: at.y - 30, tone: 'bad' });
  };
  const drop = (p, text) => {
    const col = Object.keys(PUB_COLS).find((c) => Math.abs(p.x - PUB_COLS[c]) < 84 && p.y > 140);
    if (col) put(text, col, p); else lv.show('Drop the card into a column', { x: p.x, y: p.y - 30 });
  };
  const stackPos = (text) => { const col = placed[text]; const k = PUBERTY_CHANGES.filter((c) => placed[c.text] === col).findIndex((c) => c.text === text); return { x: PUB_COLS[col], y: 228 + k * 50 }; };
  const Card = ({ text, w = 116 }) => { const lines = wrap(text, 17); return <g>
    <rect x={-w / 2} y="-21" width={w} height="42" rx="6" fill="#fffdf4" stroke="#cbbfa6" strokeWidth="1.5" filter="url(#gk-shadow)" />
    <circle cx="0" cy="-17" r="4" fill="#d8453a" />
    {lines.map((l, i) => <text key={i} y={(lines.length === 1 ? 5 : -2) + i * 14} textAnchor="middle" className="repro-card-text">{l}</text>)}
  </g>; };

  return <Stage lv={lv} levelProps={props} goals={PUB_GOALS} theme="body" title="Growing up: puberty"
    instruction="Drag the age marker. Then sort each change into Girls, Both or Boys."
    rule="Puberty: body growth slows, reproductive tissues mature">
    <Wall />
    <rect x="20" y="20" width="270" height="420" rx="12" fill="#fffaf0" stroke="#d9c8aa" strokeWidth="2" filter="url(#gk-shadow)" />
    <text x="155" y="48" textAnchor="middle" className="gk-scene-text">Age {Math.floor(age)} years</text>
    <path d="M50 80H270" stroke="#8a7a6a" strokeWidth="4" strokeLinecap="round" />
    {[8, 10, 12, 14, 16, 18].map((a) => <g key={a}><path d={`M${ageX(a)} 74v12`} stroke="#8a7a6a" strokeWidth="2" /><text x={ageX(a)} y="102" textAnchor="middle" className="repro-mini">{a}</text></g>)}
    <g transform={`translate(${ageX(age)} 80)`} {...dragProps} role="slider" tabIndex={0} aria-label="Age marker" aria-valuenow={age} aria-valuemin={8} aria-valuemax={18}
      onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setA(age + (e.key === 'ArrowRight' ? 0.5 : -0.5)); } }} className="repro-drag">
      <circle r="15" fill="#e0703c" stroke="#fff" strokeWidth="3" filter="url(#gk-shadow)" /><path d="M-4 -4l4 -5 4 5M-4 4l4 5 4-5" stroke="#fff" strokeWidth="2" fill="none" />
    </g>
    {[{ k: 'Body growth', v: grow, x: 100, c: '#4f8fbf' }, { k: 'Reproductive tissue maturity', v: mature, x: 210, c: '#c77dba' }].map((b) => <g key={b.k}>
      <rect x={b.x - 30} y="140" width="60" height="230" rx="10" fill="#f1e7d4" />
      <rect x={b.x - 30} y={140 + 230 * (1 - b.v)} width="60" height={230 * b.v} rx="10" fill={b.c} />
      <rect x={b.x - 24} y={146 + 230 * (1 - b.v)} width="10" height={Math.max(0, 230 * b.v - 14)} rx="5" fill="#fff" opacity=".3" />
      {wrap(b.k, 14).map((l, i) => <text key={i} x={b.x} y={392 + i * 15} textAnchor="middle" className="repro-mini">{l}</text>)}
    </g>)}
    <rect x="305" y="20" width="520" height="420" rx="10" fill="url(#rp-cork)" stroke="#8e6239" strokeWidth="6" filter="url(#gk-shadow)" />
    {Object.entries(PUB_COLS).map(([c, x]) => <g key={c}>
      <Hot label={sel ? `${c} column: put the card here` : `${c} column`} onActivate={() => sel && put(sel, c, { x, y: 200 })}>
        <rect x={x - 80} y="150" width="160" height="282" rx="8" fill="#fffaf0" opacity=".28" stroke="#fffaf0" strokeDasharray="6 5" strokeWidth="2" />
      </Hot>
      <rect x={x - 46} y="160" width="92" height="30" rx="15" fill={c === 'Girls' ? '#c77dba' : c === 'Boys' ? '#4f8fbf' : '#5fa37a'} />
      <text x={x} y="181" textAnchor="middle" className="repro-chip-text light">{c}</text>
    </g>)}
    {PUBERTY_CHANGES.map((c, i) => {
      if (placed[c.text]) { const p = stackPos(c.text); return <g key={c.text} transform={`translate(${p.x} ${p.y})`}><Card text={c.text} w={150} /></g>; }
      return <DragItem key={c.text} id={c.text} x={CARD_HOME[i].x} y={CARD_HOME[i].y} label={`Change: ${c.text}`} selected={sel === c.text} onSelect={(id) => setSel(sel === id ? null : id)} onDropAt={drop}><Card text={c.text} /></DragItem>;
    })}
  </Stage>;
}

/* ---------------- 7.3.3(a) Male reproductive system ---------------- */

const MALE_GOALS = [
  { id: 'four', label: 'Label 4 organs' },
  { id: 'all', label: 'Label all 8 organs' },
  { id: 'path', label: 'Trace the path of sperms from the testis to the outside' },
];
const MALE_ORG = {
  testis: { at: [440, 398], text: [560, 420] },
  scrotum: { at: [468, 436], text: [560, 455] },
  vas: { at: [486, 236], text: [580, 220] },
  vesicle: { at: [316, 206], text: [190, 170] },
  prostate: { at: [382, 254], text: [190, 260] },
  bladder: { at: [396, 158], text: [560, 120] },
  urethra: { at: [470, 306], text: [580, 290] },
  penis: { at: [548, 346], text: [600, 360] },
};
const MALE_ROUTE = [[440, 372], [462, 340], [480, 290], [488, 230], [480, 160], [450, 110], [400, 96], [350, 112], [330, 150], [338, 200], [362, 238], [388, 258], [404, 286], [430, 300], [480, 316], [530, 334], [566, 352]];

function MaleSystem({ t }) {
  return <g>
    <path d="M130 24H520C540 120 536 220 496 282C486 300 470 312 452 320L404 352C360 380 300 384 250 364C180 334 132 250 130 24z" fill="#f8e3d8" stroke="#d9b3a4" strokeWidth="3" />
    <path d="M150 40C150 200 190 300 260 340" stroke="#fff" strokeOpacity=".6" strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d="M292 40C300 80 330 110 362 128" stroke="#c99a8a" strokeWidth="9" fill="none" strokeLinecap="round" />
    <path d="M292 40C300 80 330 110 362 128" stroke="#f2d5c8" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d={blob(306, 206, 22, 40, 0, 0.1, 12, 4)} fill="url(#rp-duct)" stroke="#a0784a" strokeWidth="2" transform="rotate(-20 306 206)" />
    <path d={blob(396, 160, 58, 52, 0, 0.04, 14, 2)} fill="url(#gk-organ-pink)" stroke="#a5665c" strokeWidth="3" filter="url(#gk-shadow)" />
    <ellipse cx="380" cy="146" rx="26" ry="16" fill="#fff" opacity=".3" />
    <circle cx="384" cy="254" r="27" fill="url(#rp-duct)" stroke="#a0784a" strokeWidth="2.5" />
    <path d="M520 316C540 324 568 338 574 352C568 366 548 360 520 352L452 322z" fill="#e7b8aa" stroke="#b97f71" strokeWidth="2.5" />
    <path d="M396 210C398 240 404 276 432 298C470 314 520 330 568 352" stroke="#b97f71" strokeWidth="8" fill="none" strokeLinecap="round" />
    <path d="M396 210C398 240 404 276 432 298C470 314 520 330 568 352" stroke="#f6d8a8" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d={blob(446, 406, 52, 44, 0, 0.05, 14, 6)} fill="#f0cdbf" stroke="#c99a8a" strokeWidth="3" filter="url(#gk-shadow)" />
    <ellipse cx="440" cy="398" rx="25" ry="32" fill="url(#gk-organ-pink)" stroke="#a5665c" strokeWidth="2.5" />
    <path d="M428 380q12 10 0 20q12 10 0 20" stroke="#c98d80" strokeWidth="2" fill="none" />
    <path d={polyD(MALE_ROUTE.slice(0, 13))} stroke="#a0784a" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={polyD(MALE_ROUTE.slice(0, 13))} stroke="#f3d3a0" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <text x="160" y="60" className="repro-mini">{t >= 0 ? 'Side view' : ''}</text>
  </g>;
}

const SHORT_NOTE = {
  testis: 'Testis makes sperms and testosterone', scrotum: 'Scrotum keeps the testes cooler', vas: 'Vas deferens carries sperms',
  vesicle: 'Seminal vesicle adds fluid', prostate: 'Prostate adds its secretion', bladder: 'Bladder stores urine',
  urethra: 'Urethra: path for sperms and urine', penis: 'Penis transfers sperms',
  ovary: 'Ovary makes eggs and hormones', oviduct: 'Oviduct carries the egg', uterus: 'Uterus: the embryo grows here',
  cervix: 'Cervix opens into the vagina', vagina: 'Sperms enter through the vagina',
};

function LabelGame({ organs, names, placed, setPlaced, sel, setSel, lv, chipsX = 720, chipsY0 = 56, gap = 44, tolerance = 44, onAll }) {
  const remaining = Object.keys(organs).filter((id) => !placed[id]);
  const tryPlace = (id, p) => {
    setSel(null);
    let best = null; let bd = Infinity;
    for (const [oid, o] of Object.entries(organs)) { if (placed[oid]) continue; const d = Math.hypot(p.x - o.at[0], p.y - o.at[1]); if (d < bd) { bd = d; best = oid; } }
    if (best === id && bd < tolerance) { const next = { ...placed, [id]: true }; setPlaced(next); lv.show(SHORT_NOTE[id], { x: organs[id].at[0], y: organs[id].at[1] - 40, tone: 'good', ms: 3400 }); onAll?.(next); }
    else lv.show(`Not here. Hint: ${SHORT_NOTE[id]}`, { x: p.x, y: p.y - 40, tone: 'bad', ms: 3400 });
  };
  return <g>
    {Object.entries(organs).map(([id, o]) => <g key={id}>
      {placed[id] ? <PartLabel x={o.at[0]} y={o.at[1]} tx={o.text[0]} ty={o.text[1]} text={names[id].label} anchor={o.text[0] < o.at[0] ? 'end' : 'start'} />
        : <Hot label={sel ? `Put the ${names[sel].label} label here` : 'Unlabelled organ'} onActivate={() => sel && tryPlace(sel, { x: o.at[0], y: o.at[1] })}>
          <circle cx={o.at[0]} cy={o.at[1]} r="9" fill="#fff" stroke="#2b2a26" strokeWidth="2" className="gk-pulse" />
        </Hot>}
    </g>)}
    {remaining.map((id, i) => <DragItem key={id} id={id} x={chipsX} y={chipsY0 + i * gap} label={`Label ${names[id].label}: drag to the organ`} selected={sel === id} onSelect={(x) => setSel(sel === x ? null : x)} onDropAt={(p, x) => tryPlace(x, p)}>
      <Chip text={names[id].label} selected={sel === id} />
    </DragItem>)}
  </g>;
}

function MaleLevel(props) {
  const lv = useLevel(MALE_GOALS);
  const [placed, setPlaced] = useState({});
  const [sel, setSel] = useState(null);
  const [s, setS] = useState(0);
  const [t, setT] = useState(0);
  useGameLoop((dt) => setT((v) => v + dt), !RM());
  const n = Object.keys(placed).length;
  React.useEffect(() => { if (n >= 4) lv.complete('four'); if (n >= 8) lv.complete('all'); }, [n]); // eslint-disable-line
  const cum = useMemo(() => pathLengths(MALE_ROUTE), []);
  const total = cum[cum.length - 1];
  const stops = useRef({});
  const move = (v) => {
    setS(v);
    const pt = pointAlong(MALE_ROUTE, cum, v);
    const say = (key, text) => { if (!stops.current[key]) { stops.current[key] = true; lv.show(text, { x: pt[0], y: pt[1] - 36, tone: 'good', ms: 3000 }); } };
    if (v > cum[3]) say('vas', 'Vas deferens carries the sperms');
    if (v > cum[10]) say('glands', 'Glands add fluid and nutrition');
    if (v > cum[13]) say('ure', 'Urethra: common passage for sperms and urine');
    if (v >= total - 4) { say('out', 'Delivered through the penis'); lv.complete('path'); }
  };
  return <Stage lv={lv} levelProps={props} goals={MALE_GOALS} theme="body" title="Male reproductive system"
    instruction={n < 8 ? 'Drag each label onto its organ (white dots). Then drag the sperm along the duct.' : 'Drag the sperm from the testis along the duct.'}
    rule="Testis → vas deferens → urethra → outside">
    <TissueBoard />
    <MaleSystem t={t} />
    <path d={routeTrail(MALE_ROUTE, s)} stroke="#4f74a8" strokeWidth="3" fill="none" strokeDasharray="2 6" strokeLinecap="round" />
    <LabelGame organs={MALE_ORG} names={MALE_PARTS} placed={placed} setPlaced={setPlaced} sel={sel} setSel={setSel} lv={lv} chipsX={735} chipsY0={50} gap={42} />
    <RouteToken pts={MALE_ROUTE} s={s} onMove={move} label="Sperm: drag along the duct" disabled={s >= total - 4}>
      <Sperm t={t} angle={-60} />
    </RouteToken>
    {s >= total - 4 && <text x="420" y="455" textAnchor="middle" className="gk-scene-text">Sperms: genetic material + a long tail to move</text>}
  </Stage>;
}

/* ---------------- 7.3.3(b) Female reproductive system ---------------- */

const FEMALE_GOALS = [
  { id: 'labels', label: 'Label the 5 organs' },
  { id: 'egg', label: 'Move an egg from the ovary into the oviduct' },
  { id: 'fert', label: 'Guide a sperm up to the egg: fertilisation' },
  { id: 'implant', label: 'The embryo implants in the uterus lining' },
];
const FO = { x: 330, y: 190 };
const F_ORG = (() => {
  const s = femaleSites(FO);
  return {
    ovary: { at: [s.ovary.x, s.ovary.y + 18], text: [s.ovary.x - 30, s.ovary.y + 90] },
    oviduct: { at: [s.oviduct.x, s.oviduct.y], text: [s.oviduct.x - 40, s.oviduct.y - 50] },
    uterus: { at: [s.uterus.x + 50, s.uterus.y - 30], text: [s.uterus.x + 170, s.uterus.y - 120] },
    cervix: { at: [s.cervix.x + 14, s.cervix.y], text: [s.cervix.x + 120, s.cervix.y + 10] },
    vagina: { at: [s.vagina.x + 26, s.vagina.y], text: [s.vagina.x + 120, s.vagina.y + 20] },
  };
})();
const toScene = (pts, o = FO, k = 1) => pts.map(([a, b]) => [o.x + a * k, o.y + b * k]);

function FemaleLevel(props) {
  const lv = useLevel(FEMALE_GOALS);
  const [placed, setPlaced] = useState({});
  const [sel, setSel] = useState(null);
  const [eggS, setEggS] = useState(0);
  const [spermS, setSpermS] = useState(0);
  const [z, setZ] = useState(-1); // zygote journey 0..1
  const [t, setT] = useState(0);
  const eggPts = useMemo(() => toScene([[-178, 6], [-200, -26], [-206, -48], ...F_OVIDUCT_L.slice(9, 14).reverse().slice(1)]), []);
  const spermPts = useMemo(() => toScene([[0, 206], [0, 92], [0, 56], [-20, -20], [-50, -62], ...F_OVIDUCT_L.slice(0, 10)]), []);
  const zygPts = useMemo(() => toScene([...F_OVIDUCT_L.slice(0, 10).reverse(), [-50, -62], [-26, -40]]), []);
  const zCum = useMemo(() => pathLengths(zygPts), [zygPts]);
  const eggTotal = pathLengths(eggPts).slice(-1)[0]; const spermTotal = pathLengths(spermPts).slice(-1)[0];
  const eggIn = eggS >= eggTotal - 4; const spermIn = spermS >= spermTotal - 4;
  useGameLoop((dt) => { setT((v) => v + dt); if (z >= 0 && z < 1) setZ((v) => Math.min(1, v + dt * (RM() ? 50 : 0.2))); }, true);
  React.useEffect(() => { if (Object.keys(placed).length >= 5) lv.complete('labels'); }, [placed]); // eslint-disable-line
  React.useEffect(() => { if (eggIn) { lv.complete('egg'); lv.show('The egg waits in the oviduct', { x: eggPts[eggPts.length - 1][0], y: eggPts[eggPts.length - 1][1] - 40, tone: 'good' }); } }, [eggIn]); // eslint-disable-line
  React.useEffect(() => {
    if (!spermIn) return;
    if (eggIn && fertilisationSiteOk('oviduct')) { lv.complete('fert'); setZ(0); lv.show('Fertilisation in the oviduct: a zygote forms', { x: 300, y: 50, tone: 'good' }); }
    else lv.show('Bring the egg into the oviduct first', { x: 300, y: 50, tone: 'bad' });
  }, [spermIn, eggIn]); // eslint-disable-line
  React.useEffect(() => { if (z >= 1) { lv.complete('implant'); lv.show('Implanted: placenta brings food and oxygen', { x: 420, y: 455, tone: 'good', ms: 3800 }); } }, [z >= 1]); // eslint-disable-line
  const zp = z >= 0 ? pointAlong(zygPts, zCum, z * zCum[zCum.length - 1]) : null;
  const cells = z < 0 ? 1 : 2 ** Math.min(3, Math.floor(z * 4));

  return <Stage lv={lv} levelProps={props} goals={FEMALE_GOALS} theme="body" title="Female reproductive system"
    instruction={Object.keys(placed).length < 5 ? 'Drag each label onto its organ. Then move the egg and the sperm.' : 'Drag the egg into the oviduct, then the sperm up to meet it.'}
    rule="Egg + sperm meet in the oviduct → zygote → embryo implants in the uterus">
    <TissueBoard />
    <FemaleSystem x={FO.x} y={FO.y} lining={z >= 0 ? 1 : 0.6} t={t} />
    {z >= 1 && <g transform={`translate(${FO.x - 26} ${FO.y - 40})`}>
      <path d="M-14 -14C-30 -8 -30 14 -14 18" stroke="#9e3036" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="4" cy="2" r="13" fill="url(#rp-cyto-pink)" stroke="#a5665c" strokeWidth="2" />
      <PartLabel x={-24} y={-6} tx={-160} ty={-70} text="Placenta" anchor="end" />
      <PartLabel x={10} y={4} tx={150} ty={-110} text="Embryo" />
    </g>}
    <path d={routeTrail(eggPts, eggS)} stroke="#e0a915" strokeWidth="3" fill="none" strokeDasharray="2 6" />
    <path d={routeTrail(spermPts, spermS)} stroke="#4f74a8" strokeWidth="3" fill="none" strokeDasharray="2 6" />
    <LabelGame organs={F_ORG} names={FEMALE_PARTS} placed={placed} setPlaced={setPlaced} sel={sel} setSel={setSel} lv={lv} chipsX={730} chipsY0={70} gap={50} tolerance={50} />
    {z < 0 && <RouteToken pts={eggPts} s={eggS} onMove={setEggS} label="Egg: drag from the ovary into the oviduct" disabled={eggIn}><Egg /></RouteToken>}
    {z < 0 && <RouteToken pts={spermPts} s={spermS} onMove={(v) => setSpermS(v)} label="Sperm: drag up through the uterus into the oviduct" disabled={spermIn && eggIn}><Sperm t={t} angle={-90} /></RouteToken>}
    {zp && z < 1 && <g transform={`translate(${zp[0]} ${zp[1]})`}>
      <circle r="11" fill="url(#rp-egg)" stroke="#b58b4a" />
      {cells > 1 && Array.from({ length: cells }, (_, i) => <circle key={i} cx={Math.cos(i * 2.4) * 4} cy={Math.sin(i * 2.4) * 4} r={9 / Math.sqrt(cells) + 1} fill="#f6e1b8" stroke="#b58b4a" strokeWidth=".8" />)}
    </g>}
  </Stage>;
}

/* ---------------- 7.3.3(c) When the egg is not fertilised ---------------- */

const CYCLE_GOALS = [
  { id: 'egg', label: 'Turn the dial to the day an egg is released' },
  { id: 'thick', label: 'Build the uterus lining to its thickest' },
  { id: 'break', label: 'Go on into the next month: the lining breaks down' },
  { id: 'fert', label: 'Switch on fertilisation: the lining is kept' },
];
const DIAL = { x: 650, y: 235, r: 128 };

function CycleLevel(props) {
  const lv = useLevel(CYCLE_GOALS);
  const [day, setDay] = useState(8);
  const [fert, setFert] = useState(false);
  const [t, setT] = useState(0);
  const seenThick = useRef(false);
  useGameLoop((dt) => setT((v) => v + dt), !RM());
  const effDay = fert && day < EGG_RELEASE_DAY ? CYCLE_DAYS : day;
  const st = cycleState(effDay, { fertilised: fert });
  const setD = (d) => {
    setDay(d);
    const s2 = cycleState(d, { fertilised: fert });
    if (d === EGG_RELEASE_DAY) { lv.complete('egg'); lv.show('Day 14: an ovary releases one egg', { x: 300, y: 40, tone: 'good' }); }
    if (s2.lining >= 0.95) { lv.complete('thick'); seenThick.current = true; }
    if (seenThick.current && !fert && s2.phase === 'menstruation') { lv.complete('break'); lv.show('Lining breaks down: menstruation', { x: 330, y: 440, tone: 'bad', ms: 3600 }); seenThick.current = false; }
    if (fert && d >= 21) lv.complete('fert');
  };
  const angleOf = (d) => ((d - 0.5) / CYCLE_DAYS) * 360;
  const fromPoint = (p) => setD(dayFromAngle((Math.atan2(p.x - DIAL.x, -(p.y - DIAL.y)) * 180) / Math.PI));
  const { dragProps } = useDrag({ onDrag: fromPoint, onDrop: fromPoint });
  const a = (angleOf(day) * Math.PI) / 180;
  const knob = { x: DIAL.x + Math.sin(a) * DIAL.r, y: DIAL.y - Math.cos(a) * DIAL.r };
  const arc = (d0, d1, rr) => { const a0 = ((d0 - 1) / 28) * Math.PI * 2; const a1 = (d1 / 28) * Math.PI * 2; const p = (q) => `${DIAL.x + Math.sin(q) * rr} ${DIAL.y - Math.cos(q) * rr}`; return `M${p(a0)}A${rr} ${rr} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`; };
  const s = femaleSites({ x: 290, y: 200 }, 0.95);
  const eggPt = toScene([F_FERT], { x: 290, y: 200 }, 0.95)[0];

  return <Stage lv={lv} levelProps={props} goals={CYCLE_GOALS} theme="body" title="When the egg is not fertilised"
    instruction="Drag the knob around the dial to move through one month."
    rule="No fertilisation → lining breaks down → menstruation (about every month)"
    footer={<button type="button" className={`gk-btn ${fert ? '' : 'secondary'}`} aria-pressed={fert} onClick={() => { const f = !fert; setFert(f); if (f) { setDay(Math.max(day, 21)); lv.complete('fert'); lv.show('Lining kept to nourish the embryo', { x: 300, y: 440, tone: 'good', ms: 3600 }); } }}>{fert ? 'Fertilisation: on' : 'Fertilisation: off'}</button>}>
    <TissueBoard />
    <FemaleSystem x={290} y={200} k={0.95} lining={st.lining} menstruation={st.phase === 'menstruation' ? 1 : 0} t={t} eggFollicle={effDay < EGG_RELEASE_DAY ? effDay / EGG_RELEASE_DAY : 0} />
    {st.egg === 'alive' && <g transform={`translate(${eggPt[0]} ${eggPt[1]})`}><Egg r={8} /></g>}
    {fert && effDay >= 21 && <g transform={`translate(${290 - 24} ${200 - 36})`}><circle r="11" fill="url(#rp-cyto-pink)" stroke="#a5665c" strokeWidth="2" /></g>}
    <PartLabel x={s.uterus.x + 30} y={s.uterus.y - 40} tx={s.uterus.x + 90} ty={36} text={`Uterus lining: ${st.lining > 0.8 ? 'thick and spongy' : st.phase === 'menstruation' ? 'breaking down' : 'thickening'}`} />
    <circle cx={DIAL.x} cy={DIAL.y} r={DIAL.r + 28} fill="#fffaf0" stroke="#d9c8aa" strokeWidth="3" filter="url(#gk-shadow)" />
    <path d={arc(1, 5, DIAL.r)} stroke="#c64f4f" strokeWidth="16" fill="none" />
    <path d={arc(6, 13, DIAL.r)} stroke="#f2b8ae" strokeWidth="16" fill="none" />
    <path d={arc(14, 14, DIAL.r)} stroke="#f2b632" strokeWidth="16" fill="none" />
    <path d={arc(15, 28, DIAL.r)} stroke="#d9857a" strokeWidth="16" fill="none" />
    {[...Array(28)].map((_, i) => { const q = ((i + 0.5) / 28) * Math.PI * 2; return <circle key={i} cx={DIAL.x + Math.sin(q) * DIAL.r} cy={DIAL.y - Math.cos(q) * DIAL.r} r="1.8" fill="#fff" />; })}
    {[1, 7, 14, 21, 28].map((d) => { const q = ((d - 0.5) / 28) * Math.PI * 2; return <text key={d} x={DIAL.x + Math.sin(q) * (DIAL.r - 30)} y={DIAL.y - Math.cos(q) * (DIAL.r - 30) + 5} textAnchor="middle" className="repro-mini">{d}</text>; })}
    <text x={DIAL.x} y={DIAL.y - 14} textAnchor="middle" className="repro-mini">DAY</text>
    <text x={DIAL.x} y={DIAL.y + 22} textAnchor="middle" className="repro-dial-day">{day}</text>
    <text x={DIAL.x} y={DIAL.y + 46} textAnchor="middle" className="repro-mini">{fert && day >= 15 ? 'embryo nourished' : st.phase === 'menstruation' ? 'menstruation' : day === EGG_RELEASE_DAY ? 'egg released' : 'lining thickens'}</text>
    <g transform={`translate(${knob.x} ${knob.y})`} {...dragProps} role="slider" tabIndex={0} aria-label="Day of the cycle" aria-valuenow={day} aria-valuemin={1} aria-valuemax={28}
      onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); const up = e.key === 'ArrowRight' || e.key === 'ArrowUp'; setD(((day - 1 + (up ? 1 : 27)) % 28) + 1); } }} className="repro-drag">
      <circle r="20" fill="#e0703c" stroke="#fff" strokeWidth="4" filter="url(#gk-shadow)" />
      <circle r="7" fill="#fff" />
    </g>
  </Stage>;
}

/* ---------------- 7.3.3(d) Reproductive health ---------------- */

const HEALTH_GOALS = [
  { id: 'barrier', label: 'Place the two barrier methods' },
  { id: 'inside', label: 'Place the oral pills and the copper-T' },
  { id: 'surgery', label: 'Place the two surgical methods' },
  { id: 'std', label: 'Find the method that also protects against STDs' },
];
const HF = { x: 600, y: 190, k: 0.78 };
const HEALTH_SITES = (() => {
  const f = femaleSites(HF, HF.k);
  return { penis: { x: 200, y: 330 }, vas: { x: 146, y: 214 }, ovary: { x: f.ovary.x, y: f.ovary.y }, oviduct: { x: f.oviduct.x, y: f.oviduct.y }, uterus: { x: f.uterus.x, y: f.uterus.y }, cervix: { x: f.cervix.x, y: f.cervix.y } };
})();
const METHOD_HOW = { condom: 'A barrier covering the penis', vaginal: 'A covering worn in the vagina', pill: 'Pills stop eggs being released', 'copper-t': 'Copper-T is placed in the uterus', 'vas-block': 'Vas deferens blocked: no sperms', 'tube-block': 'Tube blocked: the egg cannot pass' };
const METHOD_SHORT = { condom: 'Condom', vaginal: 'Vaginal covering', pill: 'Oral pills', 'copper-t': 'Copper-T', 'vas-block': 'Block vas deferens', 'tube-block': 'Block fallopian tube' };

function MaleFront() {
  return <g>
    <path d={blob(200, 120, 48, 40, 0, 0.04, 14, 2)} fill="url(#gk-organ-pink)" stroke="#a5665c" strokeWidth="3" filter="url(#gk-shadow)" />
    <circle cx="200" cy="182" r="20" fill="url(#rp-duct)" stroke="#a0784a" strokeWidth="2" />
    <path d={blob(200, 300, 74, 40, 0, 0.04, 14, 5)} fill="#f0cdbf" stroke="#c99a8a" strokeWidth="2.5" opacity=".9" />
    <path d="M186 250C184 290 186 330 192 356C196 366 204 366 208 356C214 330 216 290 214 250z" fill="#e7b8aa" stroke="#b97f71" strokeWidth="2.5" />
    <path d="M200 156V358" stroke="#b97f71" strokeWidth="7" strokeLinecap="round" /><path d="M200 156V358" stroke="#f6d8a8" strokeWidth="3.5" strokeLinecap="round" />
    {[-1, 1].map((sg) => <g key={sg}>
      <ellipse cx={200 + sg * 40} cy="302" rx="22" ry="28" fill="url(#gk-organ-pink)" stroke="#a5665c" strokeWidth="2.5" />
      <path d={`M${200 + sg * 40} 274C${200 + sg * 58} 240 ${200 + sg * 60} 200 ${200 + sg * 40} 176C${200 + sg * 26} 166 ${200 + sg * 14} 172 ${200 + sg * 6} 184`} stroke="#a0784a" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d={`M${200 + sg * 40} 274C${200 + sg * 58} 240 ${200 + sg * 60} 200 ${200 + sg * 40} 176C${200 + sg * 26} 166 ${200 + sg * 14} 172 ${200 + sg * 6} 184`} stroke="#f3d3a0" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>)}
    <path d="M186 254C186 300 188 340 194 360" stroke="#fff" strokeOpacity=".5" strokeWidth="3" fill="none" />
  </g>;
}

function MethodMark({ id }) {
  const s = HEALTH_SITES[contraceptiveSite(id)];
  if (id === 'condom') return <path d="M180 252C178 300 182 346 190 370C196 382 204 382 210 370C218 346 222 300 220 252" fill="#bfe3f0" opacity=".55" stroke="#4c9cc4" strokeWidth="2.5" />;
  if (id === 'vaginal') return <path d={`M${s.x - 22} ${s.y + 14}C${s.x - 22} ${s.y - 12} ${s.x + 22} ${s.y - 12} ${s.x + 22} ${s.y + 14}`} fill="#bfe3f0" opacity=".75" stroke="#4c9cc4" strokeWidth="3" />;
  if (id === 'pill') return <g transform={`translate(${s.x} ${s.y - 34})`}><rect x="-16" y="-8" width="32" height="16" rx="8" fill="#fff" stroke="#c77dba" strokeWidth="2.5" /><path d="M0 -8v16" stroke="#c77dba" strokeWidth="2" /><path d="M-12 30l24 -18" stroke="#b23a2c" strokeWidth="3" /></g>;
  if (id === 'copper-t') return <g transform={`translate(${s.x} ${s.y})`}><path d="M-22 -24H22M0 -24V24" stroke="#c87533" strokeWidth="6" strokeLinecap="round" /><path d="M0 -10l6 4-6 4 6 4-6 4" stroke="#e8a35a" strokeWidth="2" fill="none" /></g>;
  return <g transform={`translate(${s.x} ${s.y})`}><path d="M-14 -10L14 10M-14 10L14 -10" stroke="#b23a2c" strokeWidth="5" strokeLinecap="round" /><circle r="16" fill="none" stroke="#b23a2c" strokeWidth="2" /></g>;
}
const contraceptiveSite = (id) => CONTRACEPTIVES.find((m) => m.id === id)?.blocksAt;

function HealthLevel(props) {
  const lv = useLevel(HEALTH_GOALS);
  const [placed, setPlaced] = useState({});
  const [sel, setSel] = useState(null);
  const ids = Object.keys(METHOD_SHORT);
  const allPlaced = ids.every((id) => placed[id]);
  React.useEffect(() => {
    if (placed.condom && placed.vaginal) lv.complete('barrier');
    if (placed.pill && placed['copper-t']) lv.complete('inside');
    if (placed['vas-block'] && placed['tube-block']) lv.complete('surgery');
  }, [placed]); // eslint-disable-line
  const tryPlace = (id, p) => {
    setSel(null);
    let best = null; let bd = Infinity;
    for (const [site, at] of Object.entries(HEALTH_SITES)) { const d = Math.hypot(p.x - at.x, p.y - at.y); if (d < bd) { bd = d; best = site; } }
    if (bd > 70) { lv.show('Drop it on the organ where it acts', { x: p.x, y: p.y - 30 }); return; }
    if (methodActsAt(id, best)) { setPlaced((s) => ({ ...s, [id]: true })); lv.show(METHOD_HOW[id], { x: HEALTH_SITES[best].x, y: HEALTH_SITES[best].y - 50, tone: 'good', ms: 3400 }); }
    else lv.show(`Not here. Hint: ${METHOD_HOW[id]}`, { x: p.x, y: p.y - 40, tone: 'bad', ms: 3600 });
  };
  const askStd = (id) => {
    if (reducesStdSpread(id)) { lv.complete('std'); lv.show('Condoms also help stop STD spread', { x: 420, y: 440, tone: 'good', ms: 3600 }); }
    else lv.show(`${METHOD_SHORT[id]} does not stop STDs`, { x: 420, y: 440, tone: 'bad', ms: 3200 });
  };
  const chipPos = (i) => ({ x: 150 + (i % 3) * 270, y: i < 3 ? 412 : 450 });

  return <Stage lv={lv} levelProps={props} goals={HEALTH_GOALS} theme="body" title="Preventing pregnancy"
    instruction={allPlaced ? 'Which method also reduces the spread of STDs? Tap its mark.' : 'Drag each method onto the place where it works.'}>
    <TissueBoard />
    <text x="200" y="50" textAnchor="middle" className="gk-scene-text">Male</text>
    <text x={HF.x} y="50" textAnchor="middle" className="gk-scene-text">Female</text>
    <path d="M400 40V380" stroke="#d9b3a4" strokeWidth="2" strokeDasharray="6 6" />
    <MaleFront />
    <FemaleSystem x={HF.x} y={HF.y} k={HF.k} lining={0.6} />
    {Object.entries(HEALTH_SITES).map(([site, at]) => <Hot key={site} label={sel ? `Put ${METHOD_SHORT[sel]} here: ${site}` : site} onActivate={() => sel && tryPlace(sel, at)}>
      <circle cx={at.x} cy={at.y} r="22" fill="transparent" />
    </Hot>)}
    {ids.filter((id) => placed[id]).map((id) => allPlaced
      ? <Hot key={id} label={`${METHOD_SHORT[id]}: does it reduce STD spread?`} onActivate={() => askStd(id)}><MethodMark id={id} /></Hot>
      : <MethodMark key={id} id={id} />)}
    {allPlaced && ids.map((id) => { const at = HEALTH_SITES[contraceptiveSite(id)]; return <Hot key={`q${id}`} label={`${METHOD_SHORT[id]}: does it reduce STD spread?`} onActivate={() => askStd(id)}>
      <g transform={`translate(${at.x + (id === 'condom' ? 46 : id === 'pill' ? -10 : 34)} ${at.y + (id === 'pill' ? -62 : id === 'condom' ? 30 : -6)})`}><Chip text={METHOD_SHORT[id]} /></g>
    </Hot>; })}
    {ids.map((id, i) => !placed[id] && <DragItem key={id} id={id} {...chipPos(i)} label={`${METHOD_SHORT[id]}: drag to where it acts`} selected={sel === id} onSelect={(x) => setSel(sel === x ? null : x)} onDropAt={(p, x) => tryPlace(x, p)}>
      <Chip text={METHOD_SHORT[id]} tone={CONTRACEPTIVES.find((m) => m.id === id).category === 'Surgical' ? 'rose' : CONTRACEPTIVES.find((m) => m.id === id).category === 'Barrier' ? 'blue' : 'gold'} selected={sel === id} />
    </DragItem>)}
  </Stage>;
}

/* =====================================================================
   Level registry, quick checks and the lab component
   ===================================================================== */

const LEVELS = {
  dna: { label: 'DNA copier', C: DnaLevel },
  pond: { label: 'Variation', C: PondLevel },
  yeast: { label: 'Yeast', C: YeastLevel },
  fission: { label: 'Fission', C: FissionLevel },
  fragment: { label: 'Spirogyra', C: FragmentLevel },
  planaria: { label: 'Planaria', C: PlanariaLevel },
  hydra: { label: 'Hydra', C: HydraLevel },
  vegetative: { label: 'Leaf & potato', C: VegetativeLevel },
  spores: { label: 'Bread mould', C: SporesLevel },
  gametes: { label: 'Germ cells', C: GametesLevel },
  flower: { label: 'Flower', C: FlowerLevel },
  seed: { label: 'Seed', C: SeedLevel },
  puberty: { label: 'Puberty', C: PubertyLevel },
  male: { label: 'Male system', C: MaleLevel },
  female: { label: 'Female system', C: FemaleLevel },
  cycle: { label: 'Monthly cycle', C: CycleLevel },
  health: { label: 'Health', C: HealthLevel },
};

const CHECKS = {
  dna: { question: 'Why are the two cells made by division similar but not always identical?', choices: [{ value: 'copy', label: 'DNA copying is not perfectly accurate' }, { value: 'food', label: 'One cell gets more food' }, { value: 'size', label: 'The cells are different sizes' }], answer: 'copy', explanation: 'The biochemical reactions that copy DNA make small errors, so copies are similar but may differ slightly. Too many changes and the new DNA cannot work with the cell apparatus it inherits.' },
  pond: { question: 'The pond water heats up. Which population is more likely to survive?', choices: [{ value: 'varied', label: 'One with variation among its bacteria' }, { value: 'same', label: 'One where all bacteria are identical' }, { value: 'equal', label: 'Both are equally likely' }], answer: 'varied', explanation: 'If a few variants can tolerate heat, they survive and grow further. With no variation, all bacteria die together. Variation helps species survive over time.' },
  yeast: { question: 'In Activity 7.1, how does yeast reproduce in the sugar solution?', choices: [{ value: 'bud', label: 'By budding' }, { value: 'spore', label: 'By spores' }, { value: 'frag', label: 'By fragmentation' }], answer: 'bud', explanation: 'A small bud grows out of the yeast cell and separates. This is budding, an asexual mode with a single parent.' },
  fission: { question: 'How is fission in Leishmania different from fission in Amoeba?', choices: [{ value: 'plane', label: 'Leishmania splits in a definite plane' }, { value: 'many', label: 'Leishmania makes many cells at once' }, { value: 'two', label: 'Leishmania needs two parents' }], answer: 'plane', explanation: 'Amoeba can split in any plane. Leishmania has a whip-like structure at one end and splits lengthwise in a definite orientation. Plasmodium shows multiple fission.' },
  fragment: { question: 'Why can a piece of Spirogyra grow into a new filament?', choices: [{ value: 'simple', label: 'It is a simple organism; each piece can divide and grow' }, { value: 'organs', label: 'Each piece has special reproductive organs' }, { value: 'seed', label: 'Each piece forms a seed' }], answer: 'simple', explanation: 'In simple multicellular organisms like Spirogyra, the filament breaks into small pieces, and each piece grows into a new individual.' },
  planaria: { question: 'A Planaria is cut into 3 pieces. What happens?', choices: [{ value: 'three', label: 'Each piece grows into a complete Planaria' }, { value: 'head', label: 'Only the head piece survives' }, { value: 'none', label: 'None of the pieces survive' }], answer: 'three', explanation: 'Planaria can regenerate: specialised cells in each piece divide and develop into the missing tissues and organs.' },
  hydra: { question: 'In Hydra, where does the new individual come from?', choices: [{ value: 'bud', label: 'A bud grown by repeated cell division at one site' }, { value: 'egg', label: 'A fertilised egg' }, { value: 'spore', label: 'A spore in a sporangium' }], answer: 'bud', explanation: 'A bud develops as an outgrowth due to repeated cell division at one specific site. It grows into a tiny individual and detaches when mature.' },
  vegetative: { question: 'Which potato pieces gave rise to new shoots and roots?', choices: [{ value: 'bud', label: 'Only pieces with a bud (eye)' }, { value: 'big', label: 'Only the biggest pieces' }, { value: 'all', label: 'All pieces' }], answer: 'bud', explanation: 'New shoots and roots grow from the buds (eyes) in the notches. A piece with no bud does not sprout. Bryophyllum leaf buds grow into plantlets in the same way.' },
  spores: { question: 'Why did the dry bread not grow mould?', choices: [{ value: 'moist', label: 'Spores begin to grow only on a moist surface' }, { value: 'light', label: 'Mould needs bright light' }, { value: 'none', label: 'Dry bread has no food in it' }], answer: 'moist', explanation: 'Rhizopus spores have thick protective walls. They start to grow only when they come into contact with another moist surface.' },
  gametes: { question: 'Why do germ cells carry only half the chromosomes of a body cell?', choices: [{ value: 'restore', label: 'So that fertilisation restores the original number' }, { value: 'small', label: 'So that germ cells are smaller' }, { value: 'fast', label: 'So that they divide faster' }], answer: 'restore', explanation: 'Germ cells are made by meiosis and have half the DNA. When two fuse, the zygote has the full number again. Without halving, the DNA would double every generation.' },
  flower: { question: 'After fertilisation, what does the ovule become?', choices: [{ value: 'seed', label: 'A seed' }, { value: 'fruit', label: 'A fruit' }, { value: 'petal', label: 'A new petal' }], answer: 'seed', explanation: 'The zygote grows into an embryo, the ovule develops a tough coat and becomes a seed, and the ovary ripens into a fruit.' },
  seed: { question: 'Which part of the seed grows into the root?', choices: [{ value: 'radicle', label: 'Radicle' }, { value: 'plumule', label: 'Plumule' }, { value: 'cotyledon', label: 'Cotyledon' }], answer: 'radicle', explanation: 'The radicle is the future root and the plumule is the future shoot. Cotyledons store food for the growing seedling.' },
  puberty: { question: 'What happens during puberty?', choices: [{ value: 'mature', label: 'Body growth slows and reproductive tissues begin to mature' }, { value: 'faster', label: 'Body growth becomes faster than ever' }, { value: 'nothing', label: 'Only height changes' }], answer: 'mature', explanation: 'As general body growth slows down, reproductive tissues begin to mature. This period is called puberty.' },
  male: { question: 'Why are the testes located outside the abdominal cavity?', choices: [{ value: 'cool', label: 'Sperm formation needs a lower temperature' }, { value: 'space', label: 'There is no space inside' }, { value: 'urine', label: 'To store urine' }], answer: 'cool', explanation: 'The testes lie in the scrotum, outside the abdominal cavity, because sperm formation requires a lower temperature than the normal body temperature.' },
  female: { question: 'Where does fertilisation take place in the human female?', choices: [{ value: 'oviduct', label: 'In the oviduct (fallopian tube)' }, { value: 'uterus', label: 'In the uterus' }, { value: 'ovary', label: 'In the ovary' }], answer: 'oviduct', explanation: 'The egg is carried from the ovary into the oviduct. Sperms travel up into the oviduct, where they may meet the egg. The zygote then implants in the uterus lining.' },
  cycle: { question: 'What happens to the uterus lining when the egg is not fertilised?', choices: [{ value: 'breaks', label: 'It slowly breaks down and comes out as blood and mucus' }, { value: 'stays', label: 'It stays thick forever' }, { value: 'egg', label: 'It forms a new egg' }], answer: 'breaks', explanation: 'The lining thickens each month to receive a zygote. If no fertilisation happens, it breaks down and comes out through the vagina: menstruation. It lasts about two to eight days.' },
  health: { question: 'Which method also helps protect against sexually transmitted diseases?', choices: [{ value: 'condom', label: 'Condom' }, { value: 'pill', label: 'Oral pills' }, { value: 'copper', label: 'Copper-T' }], answer: 'condom', explanation: 'Condoms are a mechanical barrier: they stop sperms reaching the egg and also help prevent the transmission of infections such as gonorrhoea, syphilis, warts and HIV-AIDS.' },
};

export default function ReproductionLab({ topicId, onSimulationActivity, paused = false }) {
  const start = TOPIC_MODE[topicId] || 'dna';
  const [level, setLevel] = useState(start);
  const group = LEVEL_GROUPS[groupOfLevel(level)];
  const levels = group.map((id) => ({ id, label: LEVELS[id].label }));
  const onLevel = useCallback((id) => setLevel(id), []);
  const { C } = LEVELS[level] || LEVELS.dna;
  return <div className="repro-game">
    <C key={level} levels={levels} level={level} onLevel={onLevel} paused={paused} topicId={topicId} />
    <SimulationCheck key={`check-${level}`} topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[level]} />
  </div>;
}
