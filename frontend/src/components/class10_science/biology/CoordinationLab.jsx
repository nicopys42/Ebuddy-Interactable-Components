import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameStage, useSvgDrag, useGameLoop, useGoals, useFeedback, SceneFeedback, ToolTile, PartLabel, Gloss, prefersReducedMotion, inCircle, inRect } from '../game/GameKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import './CoordinationLab.css';
import {
  TOPIC_MODE, clamp, relayOutcome, RECEPTORS, REFLEX_SLOTS, reflexSlotVerdict, reflexTiming, burnAfter,
  BRAIN_REGIONS, BRAIN_TASKS, brainDropVerdict, PROTECTORS, protectorFits, dropDamage, muscleActivationStep, armLift,
  muscleCellState, leafletFold, motorCellWater, MIMOSA_SPREAD_MS, MIMOSA_FOLD_MS, seedlingBend, PLANT_HORMONES, plantHormoneVerdict, tendrilCurl,
  tropismTargets, extendOrgan, rotateOrgan, mirrorOrgan, auxinShadedShare, tendrilCoil, pollenTubeProgress, normaliseAngle,
  GLANDS, glandById, hormoneMatches, bloodSugarStep, fastingState, mealInput, injectInsulin, SUGAR_BAND, thyroidWeek,
  adrenalineResponse, heightAtAge, pubertyHormone,
} from './coordinationModel.js';

const CHAPTER = 'Chapter 6 · Control and Coordination';

/* =====================================================================
   Shared helpers
   ===================================================================== */

// A clock that runs while `active` and not paused. Reduced motion skips to `skipTo`.
function useRunClock(active, paused) {
  const [t, setT] = useState(0);
  useGameLoop((dt) => setT((value) => value + dt), active && !paused);
  return [t, setT];
}

const toPath = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
const smoothPath = (points) => {
  if (points.length < 3) return toPath(points);
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const mx = (points[i][0] + points[i + 1][0]) / 2; const my = (points[i][1] + points[i + 1][1]) / 2;
    d += ` Q${points[i][0].toFixed(1)} ${points[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  return `${d} L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
};

function pointAlong(points, fraction) {
  if (points.length === 1) return points[0];
  const lengths = []; let total = 0;
  for (let i = 1; i < points.length; i += 1) { const l = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]); lengths.push(l); total += l; }
  let goal = clamp(fraction, 0, 1) * total;
  for (let i = 0; i < lengths.length; i += 1) {
    if (goal <= lengths[i] || i === lengths.length - 1) { const f = lengths[i] ? goal / lengths[i] : 0; return [points[i][0] + (points[i + 1][0] - points[i][0]) * f, points[i][1] + (points[i + 1][1] - points[i][1]) * f]; }
    goal -= lengths[i];
  }
  return points[points.length - 1];
}

// Samples a cubic bezier path given as [p0, c1, c2, p1] arrays.
function bezierPoints(curves, steps = 14) {
  const out = [];
  curves.forEach(([p0, c1, c2, p1], ci) => {
    for (let s = ci ? 1 : 0; s <= steps; s += 1) {
      const t = s / steps; const u = 1 - t;
      out.push([u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1]]);
    }
  });
  return out;
}
const curvePath = (curves) => curves.map(([p0, c1, c2, p1], i) => `${i ? '' : `M${p0[0]} ${p0[1]} `}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p1[0]} ${p1[1]}`).join(' ');

// useGoals with a stable object and a guarded complete(), so effects that check goals every frame
// never schedule a state update once a goal is already done.
function useLevelGoals(list) {
  const g = useGoals(list);
  const doneRef = useRef(g.done);
  doneRef.current = g.done;
  const baseComplete = g.complete;
  const complete = useCallback((id) => { if (!doneRef.current.has(id)) baseComplete(id); }, [baseComplete]);
  return useMemo(() => ({ done: g.done, stars: g.stars, allDone: g.allDone, reset: g.reset, complete }), [g.done, g.stars, g.allDone, g.reset, complete]);
}

// Keyboard activation for SVG hotspots.
const keyActivate = (fn) => (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fn(); } };
const hotspot = (fn, label) => ({ role: 'button', tabIndex: 0, 'aria-label': label, className: 'gk-hotspot', onClick: fn, onKeyDown: keyActivate(fn) });

// A draggable SVG group that also reports a plain tap (no movement) and keyboard activation.
function Draggable({ x = 0, y = 0, onDragStart, onDragMove, onDrop, onTap, label, disabled, className = '', children, transform }) {
  const start = useRef(null);
  const moved = useRef(false);
  const { dragging, dragProps } = useSvgDrag({
    disabled,
    onStart: (p) => { start.current = p; moved.current = false; onDragStart?.(p); },
    onDrag: (p) => { if (start.current && Math.hypot(p.x - start.current.x, p.y - start.current.y) > 5) moved.current = true; if (moved.current) onDragMove?.(p, start.current); },
    onDrop: (p) => { if (moved.current) onDrop?.(p, start.current); else onTap?.(); start.current = null; },
  });
  return <g {...dragProps} transform={transform ?? `translate(${x} ${y})`} className={`cl-drag ${dragging ? 'is-dragging' : ''} ${className}`} role="button" tabIndex={disabled ? -1 : 0} aria-label={label}
    onKeyDown={keyActivate(() => onTap?.())}>{children}</g>;
}

// Drag a copy of something from home position to a target. Tracks the floating offset.
function useFloating() {
  const [floating, setFloating] = useState(null); // { id, x, y }
  const begin = useCallback((id, p) => setFloating({ id, x: p.x, y: p.y, sx: p.x, sy: p.y }), []);
  const move = useCallback((p) => setFloating((f) => (f ? { ...f, x: p.x, y: p.y } : f)), []);
  const end = useCallback(() => setFloating(null), []);
  const offset = (id) => (floating && floating.id === id ? { dx: floating.x - floating.sx, dy: floating.y - floating.sy } : { dx: 0, dy: 0 });
  return { floating, begin, move, end, offset };
}

/* =====================================================================
   Shared art
   ===================================================================== */

function NerveBackdrop() {
  return <g pointerEvents="none">
    <defs>
      <radialGradient id="cl-nerve-bg" cx="50%" cy="40%" r="75%"><stop offset="0" stopColor="#5a3a6e" /><stop offset=".7" stopColor="#3a2450" /><stop offset="1" stopColor="#24163a" /></radialGradient>
      <radialGradient id="cl-blob" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#c98fd0" stopOpacity=".35" /><stop offset="1" stopColor="#c98fd0" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="840" height="470" fill="url(#cl-nerve-bg)" />
    {[[90, 70, 70], [760, 90, 90], [420, 420, 110], [640, 360, 60], [200, 320, 80], [520, 60, 50]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="url(#cl-blob)" />)}
    <g stroke="#a678b8" strokeOpacity=".18" strokeWidth="2" fill="none">
      <path d="M0 120 C120 100 180 160 300 130 S520 90 640 140 840 110 840 110" />
      <path d="M0 330 C140 300 260 360 380 330 S600 290 720 330 840 310 840 310" />
      <path d="M60 470 C90 400 150 380 170 300" /><path d="M720 0 C700 60 740 100 720 160" />
    </g>
  </g>;
}

function TissueBackdrop({ tint = '#f3d4c6' }) {
  return <g pointerEvents="none">
    <rect width="840" height="470" fill={tint} />
    <rect width="840" height="470" fill="url(#gk-tissue)" opacity=".75" />
    <rect width="840" height="470" fill="url(#gk-vignette)" opacity=".25" />
  </g>;
}

function GardenBackdrop({ ground = 380, sun = true, dark = false }) {
  return <g pointerEvents="none">
    <rect width="840" height={ground} fill={dark ? '#1f3a24' : 'url(#gk-sky)'} />
    {sun && !dark && <circle cx="760" cy="70" r="70" fill="url(#gk-sun)" />}
    {!dark && <g fill="#ffffff" opacity=".85"><path d="M90 80 c10-18 38-18 46-2 c14-6 30 4 28 18 h-86 c-6-10 2-18 12-16z" /><path d="M430 50 c8-14 30-14 36-2 c12-4 24 4 22 14 h-70 c-4-8 2-14 12-12z" /></g>}
    {!dark && <path d={`M0 ${ground - 40} C120 ${ground - 70} 260 ${ground - 30} 400 ${ground - 55} S680 ${ground - 35} 840 ${ground - 60} V${ground} H0Z`} fill="#a8d08a" opacity=".7" />}
    <rect y={ground} width="840" height={470 - ground} fill="url(#gk-soil)" />
    <path d={`M0 ${ground} C80 ${ground - 8} 160 ${ground + 4} 240 ${ground - 4} S420 ${ground + 6} 520 ${ground - 2} 720 ${ground + 4} 840 ${ground - 4} V${ground + 8} H0Z`} fill={dark ? '#2c4a2a' : '#6fae4f'} />
    <g fill="#3f2a1a" opacity=".35">{Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={(i * 97) % 840} cy={ground + 18 + ((i * 37) % (470 - ground - 24))} rx="4" ry="2.5" />)}</g>
  </g>;
}

function RoomBackdrop({ window: showWindow = true, windowX = 640, table = 400 }) {
  return <g pointerEvents="none">
    <defs>
      <linearGradient id="cl-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4ead8" /><stop offset="1" stopColor="#e6d6bb" /></linearGradient>
      <linearGradient id="cl-table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b7834f" /><stop offset="1" stopColor="#7d5430" /></linearGradient>
    </defs>
    <rect width="840" height="470" fill="url(#cl-wall)" />
    {showWindow && <g>
      <path d={`M${windowX} 40 h170 v220 h-170z`} fill="#bfe3f5" stroke="#8a6a44" strokeWidth="10" />
      <circle cx={windowX + 120} cy="90" r="40" fill="url(#gk-sun)" />
      <path d={`M${windowX + 85} 40 v220 M${windowX} 150 h170`} stroke="#8a6a44" strokeWidth="6" />
    </g>}
    <path d={`M0 ${table} H840 V470 H0Z`} fill="url(#cl-table)" />
    <path d={`M0 ${table} H840`} stroke="#5e3d20" strokeWidth="3" />
  </g>;
}

// A painted neuron lying along the x axis from 0 (dendrite tips) to len (nerve ending), like Fig. 6.1(a).
const NEURON_LEN = 150;
const DENDRITES = 'M38 0 C28 -4 20 -14 8 -22 M20 -12 C14 -12 8 -8 1 -10 M38 0 C26 2 16 10 4 18 M16 9 C10 4 4 6 -2 4 M32 -6 C28 -16 26 -24 20 -32 M30 6 C26 16 22 24 14 30 M8 -22 C4 -26 1 -24 -3 -28 M4 18 C0 22 -2 26 -6 26 M20 -32 C16 -34 14 -38 10 -40';
function NeuronArt({ len = NEURON_LEN, glow = false, ghost = false, tone = '#f0cf94' }) {
  const axStart = 56; const axEnd = len - 22;
  const beads = []; for (let x = axStart + 4; x + 14 <= axEnd - 2; x += 18) beads.push(x);
  const ending = `M${axEnd} 0 C${axEnd + 8} 0 ${axEnd + 12} -10 ${axEnd + 20} -14 M${axEnd} 0 C${axEnd + 10} 1 ${axEnd + 16} 3 ${axEnd + 22} 1 M${axEnd} 0 C${axEnd + 8} 2 ${axEnd + 12} 11 ${axEnd + 19} 14`;
  const knobs = [[axEnd + 20, -14], [axEnd + 22, 1], [axEnd + 19, 14]];
  if (ghost) return <g opacity=".5" fill="none" stroke="#f3d6ff" strokeWidth="2" strokeDasharray="5 5"><path d={DENDRITES} /><path d={`M${axStart} 0 H${axEnd}`} /><path d="M24 -6 C26 -18 44 -20 52 -10 C60 -2 58 10 50 16 C40 22 26 18 22 8 C20 2 22 -2 24 -6Z" /><path d={ending} /></g>;
  return <g filter="url(#gk-shadow)">
    {glow && <g filter="url(#gk-glow)" opacity=".85" fill="none" stroke="#ffe27a" strokeWidth="7" strokeLinecap="round"><path d={DENDRITES} /><path d={`M${axStart} 0 H${axEnd}`} /><path d={ending} /></g>}
    <g fill="none" strokeLinecap="round">
      <path d={DENDRITES} stroke="#9a6a35" strokeWidth="5.5" /><path d={DENDRITES} stroke={tone} strokeWidth="3" />
      <path d={`M${axStart} 0 H${axEnd}`} stroke="#9a6a35" strokeWidth="5" /><path d={`M${axStart} 0 H${axEnd}`} stroke={tone} strokeWidth="2.6" />
      <path d={ending} stroke="#9a6a35" strokeWidth="5" /><path d={ending} stroke={tone} strokeWidth="2.6" />
    </g>
    {beads.map((x) => <path key={x} d={`M${x} -5.5 h10 a5.5 5.5 0 0 1 0 11 h-10 a5.5 5.5 0 0 1 0 -11Z`} fill="url(#gk-nerve)" stroke="#b9894a" strokeWidth="1.2" />)}
    {knobs.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.4" fill="#f6dca8" stroke="#9a6a35" strokeWidth="1.4" />)}
    <path d="M24 -6 C26 -18 44 -20 52 -10 C60 -2 58 10 50 16 C40 22 26 18 22 8 C20 2 22 -2 24 -6Z" fill="url(#gk-nerve)" stroke="#9a6a35" strokeWidth="1.6" />
    <ellipse cx="40" cy="-1" rx="6.5" ry="5.5" fill="url(#gk-nucleus)" />
    <Gloss d="M24 -6 C26 -18 44 -20 52 -10 C60 -2 58 10 50 16 C40 22 26 18 22 8 C20 2 22 -2 24 -6Z" />
  </g>;
}

// Spark used for an electrical impulse.
function Spark({ x, y, label }) {
  return <g pointerEvents="none">
    <circle cx={x} cy={y} r="13" fill="#fff3a0" opacity=".45" filter="url(#gk-glow)" />
    <path d={`M${x - 7} ${y} l5 -2 l2 -7 l2 7 l5 2 l-5 2 l-2 7 l-2 -7z`} fill="#fff8c8" stroke="#f0b41e" strokeWidth="1.2" />
    {label && <text x={x} y={y - 18} textAnchor="middle" className="gk-scene-text light cl-small">{label}</text>}
  </g>;
}

// A semicircular dial meter drawn in the scene.
function Meter({ x, y, value, label, good = 'low', width = 110 }) {
  const v = clamp(value, 0, 1);
  const color = good === 'low' ? (v < 0.25 ? '#3f8f5a' : v < 0.6 ? '#e0a52c' : '#c8392d') : (v > 0.75 ? '#3f8f5a' : v > 0.4 ? '#e0a52c' : '#c8392d');
  return <g transform={`translate(${x} ${y})`} pointerEvents="none">
    <path d={`M0 0 h${width} a10 10 0 0 1 0 20 h-${width} a10 10 0 0 1 0 -20z`} fill="#2b2a26" opacity=".85" />
    <path d={`M3 3 h${Math.max(0.1, (width - 6) * v)} a7 7 0 0 1 0 14 h-${Math.max(0.1, (width - 6) * v)} a7 7 0 0 1 0 -14z`} fill={color} />
    <text x={width / 2} y="-6" textAnchor="middle" className="gk-scene-text cl-small">{label}</text>
  </g>;
}

/* =====================================================================
   Level 1: Neuron relay (6.1, Fig. 6.1)
   ===================================================================== */

const SLOT_X = [172, 347, 522];
const AXIS_Y = 215;
const PILE_X = [120, 340, 560];
const PILE_Y = 410;
const RELAY_GOALS = [
  { id: 'chain', label: 'Fill the three gaps between receptor and muscle with neurons' },
  { id: 'oneway', label: 'Fire with a backwards neuron: does the impulse pass?' },
  { id: 'muscle', label: 'Make the muscle twitch' },
  { id: 'receptors', label: 'Send messages from two different receptors' },
];

function buildRelay(orientations) {
  const out = relayOutcome(orientations);
  const segs = [{ kind: 'receptor', dur: 0.6 }];
  const last = out.complete ? 3 : out.stopAt;
  for (let i = 0; i < last; i += 1) { segs.push({ kind: 'neuron', i, dur: 1.1 }); segs.push({ kind: i < 2 ? 'synapse' : 'junction', i, dur: 0.8 }); }
  segs.push(out.complete ? { kind: 'muscle', dur: 1 } : { kind: 'fizzle', i: out.stopAt, dur: 0.9 });
  let at = 0; segs.forEach((s) => { s.start = at; at += s.dur; });
  return { segs, out, total: at };
}

function Receptor({ kind, active }) {
  const glow = active ? 'url(#gk-glow)' : undefined;
  if (kind === 'tongue') return <g>
    <path d="M18 168 C30 130 104 126 152 154 C170 166 170 192 152 204 C104 232 30 228 18 192Z" fill="url(#gk-organ-pink)" stroke="#a8505a" strokeWidth="2" filter="url(#gk-shadow)" />
    <path d="M30 180 C70 176 110 178 150 180" stroke="#c06a72" strokeWidth="2" fill="none" />
    <g fill="#f7b3bb">{[[50, 160], [70, 152], [92, 150], [114, 154], [58, 200], [84, 206], [110, 204], [132, 196], [134, 164]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.2" />)}</g>
    <Gloss d="M18 168 C30 130 104 126 152 154 C170 166 170 192 152 204 C104 232 30 228 18 192Z" />
    <g filter={glow}><path d="M150 180 C158 186 164 196 172 200" stroke={active ? '#ffe27a' : '#f0cf94'} strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="146" cy="178" r="6" fill={active ? '#ffe27a' : '#f6dca8'} stroke="#9a6a35" strokeWidth="1.5" /></g>
  </g>;
  if (kind === 'nose') return <g>
    <path d="M168 96 C126 96 108 118 104 140 C100 160 80 182 66 198 C60 206 66 216 78 216 C92 216 98 220 104 230 C108 244 118 256 130 262 L168 262Z" fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="2" filter="url(#gk-shadow)" />
    <path d="M82 206 C90 200 100 202 106 210" stroke="#7a3d30" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M114 160 C130 150 150 152 166 160" stroke="#c88979" strokeWidth="10" fill="none" opacity=".55" strokeLinecap="round" />
    <g filter={glow}>{[118, 130, 142, 154].map((x) => <path key={x} d={`M${x} 158 v-8`} stroke={active ? '#ffe27a' : '#f0cf94'} strokeWidth="2.5" strokeLinecap="round" />)}
      <path d="M118 152 C140 146 156 160 170 200" stroke={active ? '#ffe27a' : '#f0cf94'} strokeWidth="4" fill="none" strokeLinecap="round" /></g>
    <Gloss d="M168 96 C126 96 108 118 104 140 C100 160 80 182 66 198 C60 206 66 216 78 216 C92 216 98 220 104 230 L168 230Z" opacity=".6" />
  </g>;
  return <g>
    <path d="M14 150 C60 142 120 146 168 150 L168 262 C120 268 60 266 14 262Z" fill="url(#gk-organ-pink)" stroke="#a8505a" strokeWidth="2" filter="url(#gk-shadow)" />
    <path d="M14 150 C60 142 120 146 168 150 L168 168 C120 166 60 164 14 170Z" fill="#f6d2c2" stroke="#c98d7c" strokeWidth="1.5" />
    <g stroke="#6b4a36" strokeWidth="2" fill="none">{[40, 92, 140].map((x) => <path key={x} d={`M${x} 200 C${x + 2} 176 ${x - 2} 160 ${x + 8} 130`} />)}</g>
    <g filter={glow} fill="none" stroke={active ? '#ffe27a' : '#f0cf94'} strokeWidth="3" strokeLinecap="round">
      <path d="M60 174 C80 190 110 196 172 200" /><path d="M100 172 C104 184 112 190 120 194" /><path d="M140 172 C140 182 146 190 152 196" />
    </g>
  </g>;
}

function StimulusArt({ kind }) {
  if (kind === 'tongue') return <g filter="url(#gk-shadow)"><path d="M-16 -10 l16 -8 l16 8 v18 l-16 8 l-16 -8z" fill="#fbfbf7" stroke="#bdb8a8" strokeWidth="1.5" /><path d="M-16 -10 l16 8 l16 -8 M0 -2 v18" stroke="#d9d4c3" fill="none" /><circle cx="-6" cy="-6" r="1.5" fill="#e4dfcf" /><circle cx="7" cy="4" r="1.5" fill="#e4dfcf" /></g>;
  if (kind === 'nose') return <g filter="url(#gk-shadow)"><path d="M-30 18 L26 -10" stroke="#6b3f22" strokeWidth="4" strokeLinecap="round" /><path d="M14 -4 L26 -10" stroke="#c0442f" strokeWidth="5" strokeLinecap="round" /><circle cx="27" cy="-10" r="3" fill="#ffb347" /><path d="M28 -14 C22 -24 34 -30 28 -40 C24 -48 34 -52 30 -60" stroke="#c9c3d6" strokeWidth="3" fill="none" opacity=".8" strokeLinecap="round" /></g>;
  return <g filter="url(#gk-shadow)"><path d="M0 -26 L0 18" stroke="url(#gk-metal)" strokeWidth="4" strokeLinecap="round" /><path d="M-1 18 L0 28 L1 18Z" fill="#6c757d" /><circle cx="0" cy="-28" r="7" fill="#d94a3a" /><path d="M-3 14 C-6 22 6 22 3 14" stroke="#ff8a3d" strokeWidth="2" fill="none" opacity=".8" /></g>;
}

function RelayLevel({ paused }) {
  const goals = useLevelGoals(RELAY_GOALS);
  const { feedback, show } = useFeedback();
  const [receptor, setReceptor] = useState('tongue');
  const [neurons, setNeurons] = useState([{ id: 'a', slot: null, flip: false, pile: 0 }, { id: 'b', slot: null, flip: true, pile: 1 }, { id: 'c', slot: null, flip: false, pile: 2 }]);
  const [drag, setDrag] = useState(null); // { id, x, y, dx, dy }
  const [run, setRun] = useState(null);
  const [seen, setSeen] = useState(() => new Set());
  const [hover, setHover] = useState(null);
  const [okReceptors, setOkReceptors] = useState(() => new Set());
  const stim = useFloating();
  const orientations = [0, 1, 2].map((slot) => { const n = neurons.find((item) => item.slot === slot); return n ? (n.flip ? 'reversed' : 'forward') : null; });

  useEffect(() => { if (neurons.every((n) => n.slot !== null)) goals.complete('chain'); }, [neurons, goals]);

  useGameLoop((dt) => setRun((r) => (r ? { ...r, t: Math.min(r.total, r.t + dt) } : r)), Boolean(run && run.t < run.total) && !paused);

  // Discover labels and finish runs.
  const seg = run ? run.segs.find((s) => run.t >= s.start && run.t < s.start + s.dur) || run.segs[run.segs.length - 1] : null;
  const f = seg ? clamp((run.t - seg.start) / seg.dur, 0, 1) : 0;
  useEffect(() => {
    if (!run || !seg) return;
    const add = [];
    if (seg.kind === 'neuron' && seg.i === 0) { if (f > 0.05) add.push('dendrite'); if (f > 0.3) add.push('body'); if (f > 0.55) add.push('axon'); if (f > 0.85) add.push('ending'); }
    if (seg.kind === 'synapse' && seg.i === 0) add.push('synapse');
    if (add.some((id) => !seen.has(id))) setSeen((s) => new Set([...s, ...add]));
  }, [run, seg, f, seen]);
  useEffect(() => {
    if (!run || run.t < run.total || run.reported) return;
    setRun((r) => ({ ...r, reported: true }));
    const { out } = run;
    if (out.complete) {
      goals.complete('muscle');
      show('Impulse reached the muscle: it contracts!', { x: 700, y: 120, tone: 'good' });
      setOkReceptors((s) => { const next = new Set(s).add(run.receptor); if (next.size >= 2) goals.complete('receptors'); return next; });
    } else if (out.reason === 'reversed') {
      goals.complete('oneway');
      show('Backwards: impulses enter only at dendrites', { x: SLOT_X[out.stopAt] + 75, y: 130, tone: 'bad', ms: 3400 });
    } else {
      show('Empty gap: the impulse cannot jump it', { x: SLOT_X[out.stopAt] + 75, y: 130, tone: 'bad' });
    }
  }, [run, goals, show]);

  const fire = () => {
    if (run && run.t < run.total) return;
    const relay = buildRelay(orientations);
    setRun({ ...relay, t: prefersReducedMotion() ? relay.total : 0, receptor });
  };

  const posOf = (n) => {
    if (drag && drag.id === n.id) return { x: drag.x - drag.dx, y: drag.y - drag.dy };
    return n.slot !== null ? { x: SLOT_X[n.slot], y: AXIS_Y } : { x: PILE_X[n.pile], y: PILE_Y };
  };
  const place = (id, slot) => setNeurons((list) => {
    const occupant = list.find((n) => n.slot === slot && n.id !== id);
    const mover = list.find((n) => n.id === id);
    return list.map((n) => {
      if (n.id === id) return { ...n, slot };
      if (occupant && n.id === occupant.id) return { ...n, slot: mover.slot };
      return n;
    });
  });
  const tapNeuron = (id) => {
    const n = neurons.find((item) => item.id === id);
    if (n.slot !== null) { setNeurons((list) => list.map((item) => (item.id === id ? { ...item, slot: null } : item))); return; }
    const free = [0, 1, 2].find((slot) => !neurons.some((item) => item.slot === slot));
    if (free !== undefined) place(id, free);
  };
  const dropNeuron = (id, p) => {
    const left = p.x - drag.dx; const top = p.y - drag.dy;
    const slot = SLOT_X.findIndex((x) => Math.abs(left - x) < 70 && Math.abs(top - AXIS_Y) < 70);
    setDrag(null);
    if (slot >= 0) place(id, slot);
    else setNeurons((list) => list.map((n) => (n.id === id ? { ...n, slot: null } : n)));
  };
  const flip = (id) => setNeurons((list) => list.map((n) => (n.id === id ? { ...n, flip: !n.flip } : n)));

  const running = run && run.t < run.total;
  const muscleOn = run && seg && seg.kind === 'muscle';
  const stimHome = { tongue: { x: 92, y: 74 }, nose: { x: 52, y: 120 }, skin: { x: 92, y: 96 } }[receptor];
  const so = stim.offset('stim');

  // What travels where right now.
  let travel = null;
  if (run && seg && running) {
    if (seg.kind === 'neuron') travel = <Spark x={SLOT_X[seg.i] + f * NEURON_LEN} y={AXIS_Y} label={seg.i === 0 ? 'electrical impulse' : null} />;
    if (seg.kind === 'synapse' || seg.kind === 'junction') {
      const x0 = SLOT_X[seg.i] + NEURON_LEN - 4; const x1 = seg.kind === 'junction' ? 700 : SLOT_X[seg.i + 1] + 2;
      travel = <g pointerEvents="none">{Array.from({ length: 8 }, (_, k) => { const p = clamp(f * 1.4 - k * 0.06, 0, 1); return <circle key={k} cx={x0 + (x1 - x0) * p} cy={AXIS_Y - 12 + ((k * 7) % 24)} r="3" fill="#7fe0c6" stroke="#1f7a62" strokeWidth="1" opacity={p > 0 && p < 1 ? 1 : 0.3} />; })}
        {seg.i === 0 && <text x={(x0 + x1) / 2} y={AXIS_Y + 44} textAnchor="middle" className="gk-scene-text light cl-small">chemicals</text>}</g>;
    }
    if (seg.kind === 'fizzle') {
      const x = seg.i === 0 ? 170 : SLOT_X[seg.i] - 8;
      travel = <g pointerEvents="none" opacity={1 - f}><circle cx={x} cy={AXIS_Y} r={10 + f * 22} fill="none" stroke="#ff7b6b" strokeWidth="3" /><path d={`M${x - 9} ${AXIS_Y - 9} l18 18 M${x + 9} ${AXIS_Y - 9} l-18 18`} stroke="#ff7b6b" strokeWidth="4" strokeLinecap="round" /></g>;
    }
  }

  return <GameStage chapter={CHAPTER} title="Neuron relay" theme="nerve" instruction="Drag neurons into the gaps. Tap ↻ to turn one round. Then drag the stimulus onto the receptor."
    goals={RELAY_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone}
    rule="Dendrite → cell body → axon → nerve ending ⇢ synapse ⇢ next dendrite"
    tray={Object.entries(RECEPTORS).map(([id, r]) => <ToolTile key={id} label={r.organ} active={receptor === id} hint={r.receptor} onUse={() => { setReceptor(id); setRun(null); }} icon={<svg viewBox="-34 -34 68 68"><StimulusArt kind={id} /></svg>} />)}>
    <NerveBackdrop />
    {/* receptor and muscle */}
    <g transform="translate(0 15)"><Receptor kind={receptor} active={run && seg && seg.kind === 'receptor' && running} /></g>
    <PartLabel x={100} y={receptor === 'skin' ? 230 : 205} tx={30} ty={300} text={RECEPTORS[receptor].receptor} show={seen.has('dendrite')} />
    <g transform={`translate(0 15) translate(835 0) scale(${muscleOn ? 0.86 + 0.14 * Math.abs(Math.cos(f * Math.PI * 2)) : 1} 1) translate(-835 0)`}>
      <path d="M700 150 C744 128 800 130 836 140 L836 262 C800 274 744 272 700 250 C686 228 686 172 700 150Z" fill="url(#gk-muscle)" stroke="#6d1f1f" strokeWidth="2" filter="url(#gk-shadow)" />
      <path d="M700 150 C744 128 800 130 836 140 L836 262 C800 274 744 272 700 250 C686 228 686 172 700 150Z" fill="url(#gk-muscle-fibres)" />
      {[168, 190, 212, 234].map((y) => <path key={y} d={`M700 ${y} C740 ${y - 8} 800 ${y - 6} 836 ${y - 4}`} stroke="#f2a49a" strokeOpacity=".45" strokeWidth="2" fill="none" />)}
      <Gloss d="M700 150 C744 128 800 130 836 140 L836 200 C780 190 730 196 696 210Z" opacity=".5" />
    </g>
    <PartLabel x={760} y={250} tx={720} ty={300} text="Muscle cells" show={goals.done.has('muscle')} anchor="start" />
    {/* gaps */}
    {SLOT_X.map((x, i) => !neurons.some((n) => n.slot === i) && <g key={x} transform={`translate(${x} ${AXIS_Y})`}><NeuronArt ghost /><text x={75} y={46} textAnchor="middle" className="gk-scene-text light cl-small">gap {i + 1}</text></g>)}
    <path d="M10 360 H830" stroke="#f3d6ff" strokeOpacity=".2" strokeWidth="2" strokeDasharray="4 8" />
    <text x="16" y="382" className="gk-scene-text light cl-small">Spare neurons</text>
    {/* neurons */}
    {neurons.map((n) => {
      const pos = posOf(n);
      const active = run && seg && seg.kind === 'neuron' && n.slot === seg.i && running;
      const showLabels = (n.slot === 0 && (seen.size > 0)) || hover === n.id;
      const L = (key) => hover === n.id || (n.slot === 0 && seen.has(key));
      const fx = (lx) => (n.flip ? pos.x + NEURON_LEN - lx : pos.x + lx);
      return <g key={n.id} onPointerEnter={() => setHover(n.id)} onPointerLeave={() => setHover(null)}>
        <Draggable label={`Neuron ${n.id.toUpperCase()}${n.flip ? ', facing backwards' : ''}. Press Enter to ${n.slot === null ? 'put it in the next gap' : 'take it out'}`}
          transform={n.flip ? `translate(${pos.x + NEURON_LEN} ${pos.y}) scale(-1 1)` : `translate(${pos.x} ${pos.y})`}
          onDragStart={(p) => { const home = posOf(n); setDrag({ id: n.id, x: p.x, y: p.y, dx: p.x - home.x, dy: p.y - home.y }); }}
          onDragMove={(p) => setDrag((d) => (d ? { ...d, x: p.x, y: p.y } : d))}
          onDrop={(p) => dropNeuron(n.id, p)} onTap={() => { setDrag(null); tapNeuron(n.id); }} disabled={running}>
          <path d={`M-8 -44 H${NEURON_LEN + 6} V44 H-8Z`} fill="transparent" />
          <NeuronArt glow={active} />
        </Draggable>
        {showLabels && <>
          <PartLabel x={fx(10)} y={pos.y - 20} tx={fx(10) - 10} ty={pos.y - 66} text="Dendrite" show={L('dendrite')} anchor={n.flip ? 'start' : 'end'} />
          <PartLabel x={fx(40)} y={pos.y - 12} tx={fx(40) + (n.flip ? -14 : 14)} ty={pos.y - 82} text="Cell body" show={L('body')} anchor={n.flip ? 'end' : 'start'} />
          <PartLabel x={fx(95)} y={pos.y + 4} tx={fx(95)} ty={pos.y + 58} text="Axon" show={L('axon')} anchor="middle" />
          <PartLabel x={fx(140)} y={pos.y + 12} tx={fx(140) + (n.flip ? -8 : 8)} ty={pos.y + 78} text="Nerve ending" show={L('ending')} anchor="middle" />
        </>}
        {!drag && <g {...hotspot(() => flip(n.id), `Turn neuron ${n.id.toUpperCase()} round`)} transform={`translate(${fx(40)} ${pos.y - 50})`} onPointerDown={(e) => e.stopPropagation()}>
          <circle r="13" fill="#fff8ec" stroke="#7b4fa0" strokeWidth="2" />
          <path d="M-6 -2 A6 6 0 1 1 -2 5" fill="none" stroke="#7b4fa0" strokeWidth="2.4" strokeLinecap="round" /><path d="M-9 -5 l3 4 l4 -3" fill="none" stroke="#7b4fa0" strokeWidth="2.2" strokeLinecap="round" />
        </g>}
      </g>;
    })}
    <PartLabel x={SLOT_X[1] - 12} y={AXIS_Y + 8} tx={SLOT_X[1] + 20} ty={AXIS_Y + 122} text="Synapse" show={seen.has('synapse')} anchor="middle" />
    {/* stimulus */}
    <Draggable label={`${RECEPTORS[receptor].stimulus}: drop on the ${RECEPTORS[receptor].organ.toLowerCase()} to stimulate it`} x={stimHome.x + so.dx} y={stimHome.y + so.dy}
      onDragStart={(p) => stim.begin('stim', p)} onDragMove={(p) => stim.move(p)}
      onDrop={(p) => { stim.end(); if (inRect(p, { x: 10, y: 120, w: 170, h: 160 })) fire(); else show(`Drop it on the ${RECEPTORS[receptor].organ.toLowerCase()}`, { x: p.x, y: p.y - 30 }); }}
      onTap={fire} className={running ? '' : 'gk-pulse'}>
      <circle r="30" fill="transparent" /><StimulusArt kind={receptor} />
    </Draggable>
    {travel}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* =====================================================================
   Level 2: Reflex race (6.1.1, Fig. 6.2)
   ===================================================================== */

const ELBOW = [425, 322];
const ARC = {
  sensoryArm: [[140, 350], [190, 342], [300, 332], [425, 322]],
  sensoryBody: bezierPoints([[[425, 322], [470, 262], [520, 170], [568, 142]], [[568, 142], [590, 136], [610, 140], [626, 152]]]),
  relay: bezierPoints([[[626, 152], [646, 164], [648, 190], [632, 204]]], 10),
  motor: bezierPoints([[[632, 204], [606, 222], [585, 228], [565, 228]], [[565, 228], [525, 250], [490, 310], [466, 356]]]),
  brain: [[626, 152], [650, 110], [652, 60], [652, 18]],
};
const REFLEX_ZONES = { sensory: { x: 300, y: 330 }, relay: { x: 640, y: 178 }, motor: { x: 520, y: 274 } };
const NEURON_COLORS = { sensory: '#e0503f', relay: '#9a62d8', motor: '#2f86c8' };
const REFLEX_GOALS = [
  { id: 'build', label: 'Build the reflex arc: sensory, relay and motor neuron' },
  { id: 'reflex', label: 'Let the reflex arc pull the hand from the flame' },
  { id: 'think', label: 'Race the flame by thinking: tap when it touches' },
];
const REFLEX_SLOW = 2.4; // seconds of slow-motion animation for the 34 ms reflex

function SpinalSection({ glow }) {
  return <g filter="url(#gk-shadow)">
    <path d="M566 150 C566 110 612 90 650 90 C700 90 742 116 742 166 C742 220 700 252 652 252 C604 252 566 212 566 150Z" fill="#fbf1dc" stroke="#b99a6a" strokeWidth="2.5" />
    <path d="M652 92 v22 M652 232 v20" stroke="#b99a6a" strokeWidth="2" />
    <path d="M652 122 C640 116 622 112 616 126 C612 140 630 150 640 166 C630 178 612 192 618 210 C624 226 644 214 652 200 C660 214 680 226 686 210 C692 192 674 178 664 166 C674 150 692 140 688 126 C682 112 664 116 652 122Z" fill={glow ? '#f3a2c8' : '#e9a0bf'} stroke="#b85d86" strokeWidth="1.8" />
    <circle cx="652" cy="168" r="4" fill="#fff" stroke="#b85d86" />
    <path d="M568 142 C574 132 586 130 592 140 C596 150 586 158 576 156 C570 154 566 148 568 142Z" fill="url(#gk-nerve)" stroke="#9a6a35" strokeWidth="1.5" />
    <Gloss d="M566 150 C566 110 612 90 650 90 C700 90 742 116 742 166 L700 150 C680 120 620 112 590 140Z" opacity=".5" />
  </g>;
}

function ReflexLevel({ paused }) {
  const goals = useLevelGoals(REFLEX_GOALS);
  const { feedback, show } = useFeedback();
  const [placed, setPlaced] = useState(() => new Set());
  const [selected, setSelected] = useState(null);
  const cards = useFloating();
  const [mode, setMode] = useState('reflex');
  const [round, setRound] = useState({ phase: 'idle' });
  const [results, setResults] = useState({});
  const realFlare = useRef(0);
  const built = placed.size === 3;
  const [t, setT] = useRunClock(round.phase === 'waiting' || round.phase === 'flare' || round.phase === 'pulling', paused);

  const tryPlace = (cardId, zoneId) => {
    if (placed.has(zoneId)) return;
    const verdict = reflexSlotVerdict(cardId, zoneId);
    const z = REFLEX_ZONES[zoneId];
    if (verdict.correct) {
      const next = new Set(placed).add(zoneId); setPlaced(next); setSelected(null);
      show(`${REFLEX_SLOTS[zoneId].label} in place`, { x: z.x, y: z.y - 46, tone: 'good' });
      if (next.size === 3) goals.complete('build');
    } else show(verdict.reason, { x: z.x, y: z.y - 46, tone: 'bad', ms: 3400 });
  };
  const zoneAt = (p) => Object.entries(REFLEX_ZONES).find(([, z]) => inCircle(p, z, 46))?.[0];

  const startRound = () => {
    if (!built) { show('Build the reflex arc first', { x: 420, y: 60, tone: 'bad' }); return; }
    setT(0);
    setRound({ phase: 'waiting', flareAt: 1 + Math.random() * 2.2, mode });
  };
  // Phase changes driven by the clock.
  useEffect(() => {
    if (round.phase === 'waiting' && t >= round.flareAt) { realFlare.current = performance.now(); setRound((r) => ({ ...r, phase: 'flare', flareT: t })); }
    if (round.phase === 'flare' && round.mode === 'reflex') {
      const timing = reflexTiming('reflex');
      if (prefersReducedMotion() || t - round.flareT >= REFLEX_SLOW) finish(timing.totalMs);
    }
    if (round.phase === 'flare' && round.mode === 'think' && t - round.flareT > 1.6) finish(1600, true);
    if (round.phase === 'pulling' && t - round.pullT > 0.5) setRound((r) => ({ ...r, phase: 'done' }));
  });
  const finish = (ms, missed = false) => {
    setRound((r) => ({ ...r, phase: 'pulling', pullT: t, ms }));
    setResults((res) => ({ ...res, [round.mode]: ms }));
    if (round.mode === 'reflex') { goals.complete('reflex'); show(`Reflex: hand pulled back in ${Math.round(ms)} ms`, { x: 260, y: 230, tone: 'good' }); }
    else if (missed) show('Too slow! The hand got burnt', { x: 260, y: 230, tone: 'bad' });
    else { goals.complete('think'); show(`You took ${Math.round(ms)} ms: thinking is slower`, { x: 260, y: 230, tone: ms > 120 ? 'bad' : 'good', ms: 3200 }); }
  };
  const userTap = () => {
    if (round.mode !== 'think') return;
    if (round.phase === 'waiting') { show('Too early: wait for the flame to touch', { x: 260, y: 230, tone: 'bad' }); return; }
    if (round.phase === 'flare') finish(performance.now() - realFlare.current);
  };

  const flaring = round.phase === 'flare';
  const since = flaring ? t - round.flareT : 0;
  const lift = round.phase === 'pulling' ? clamp((t - round.pullT) / 0.25, 0, 1) * 24 : round.phase === 'done' ? 24 : 0;
  // Impulse position along the arc during the slow-motion reflex.
  let spark = null;
  if (flaring && round.mode === 'reflex') {
    const p = since / REFLEX_SLOW;
    const route = [...ARC.sensoryArm, ...ARC.sensoryBody, ...ARC.relay, ...ARC.motor];
    const [x, y] = pointAlong(route, p);
    spark = <Spark x={x} y={y} label="slow motion ×70" />;
  }
  if (flaring && round.mode === 'think') {
    const route = [...ARC.sensoryArm, ...ARC.sensoryBody, ...ARC.brain];
    const [x, y] = pointAlong(route, clamp(since / 0.7, 0, 1));
    spark = <Spark x={x} y={y} />;
  }
  const flameH = flaring ? 52 : round.phase === 'pulling' ? 40 : 24;
  const arcPath = (pts) => toPath(pts);

  return <GameStage chapter={CHAPTER} title="Reflex race" theme="body" instruction={built ? 'Pick a path below, light the candle and watch the flame.' : 'Drag each neuron card onto its dashed path.'}
    goals={REFLEX_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone}
    rule="Receptor → sensory neuron → relay neuron (spinal cord) → motor neuron → muscle"
    tray={<>
      <ToolTile label="Reflex arc" active={mode === 'reflex'} onUse={() => setMode('reflex')} hint="Spinal cord connects input to output" icon={<svg viewBox="0 0 32 32"><path d="M4 26 C10 10 22 6 28 8" stroke="#e0503f" strokeWidth="3" fill="none" /><path d="M28 8 C22 14 16 22 12 28" stroke="#2f86c8" strokeWidth="3" fill="none" /></svg>} />
      <ToolTile label="Think first" active={mode === 'think'} onUse={() => setMode('think')} hint="Message goes up to the brain; you decide" icon={<svg viewBox="0 0 32 32"><path d="M8 18 C4 10 12 4 18 6 C26 6 30 14 24 20 C22 24 14 24 8 18Z" fill="url(#gk-brain)" stroke="#b97a76" /><path d="M16 22 V30" stroke="#e0503f" strokeWidth="3" /></svg>} />
    </>}
    footer={<button type="button" className="gk-btn" onClick={startRound} disabled={round.phase === 'waiting' || round.phase === 'flare'}>{round.phase === 'idle' ? 'Light the candle' : 'Again'}</button>}>
    <RoomBackdrop window={false} table={440} />
    {/* spinal cord, brain link */}
    <path d={arcPath(ARC.brain)} stroke={round.mode === 'think' && round.phase !== 'idle' ? '#e0503f' : '#c9b9a0'} strokeWidth="5" fill="none" strokeDasharray={round.mode === 'think' ? '' : '6 6'} />
    <path d="M642 30 L652 10 L662 30Z" fill={round.mode === 'think' ? '#e0503f' : '#c9b9a0'} />
    <text x="672" y="28" className="gk-scene-text cl-small">to the brain</text>
    <SpinalSection glow={flaring} />
    <PartLabel x={716} y={226} tx={834} ty={290} text="Spinal cord" show={built} anchor="end" />
    {/* upper arm with biceps */}
    <path d="M398 306 C420 284 470 286 482 306 C502 356 522 420 542 470 L448 470 C438 420 418 372 398 340Z" fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="2" filter="url(#gk-shadow)" />
    <path d="M428 330 C442 316 464 318 470 336 C480 370 492 410 502 440 C490 448 476 446 470 438 C456 404 442 370 428 330Z" fill="url(#gk-muscle)" opacity={round.phase === 'pulling' || round.phase === 'done' ? 1 : 0.75} />
    <path d="M428 330 C442 316 464 318 470 336 C480 370 492 410 502 440 C490 448 476 446 470 438 C456 404 442 370 428 330Z" fill="url(#gk-muscle-fibres)" />
    <path d="M400 300 C420 290 446 294 452 314 C458 336 444 356 424 360 C404 362 390 346 392 326 C393 314 396 306 400 300Z" fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="2" />
    <PartLabel x={486} y={420} tx={560} ty={420} text="Effector: muscle in arm" show={built} />
    {/* candle */}
    <g>
      <path d="M116 440 V396 C116 390 144 390 144 396 V440Z" fill="#f7f1e3" stroke="#cdbf9f" strokeWidth="2" />
      <path d="M116 398 C124 402 136 402 144 398" stroke="#e5dcc4" fill="none" strokeWidth="2" />
      <path d="M130 393 v-6" stroke="#3b2b1a" strokeWidth="2" />
      <g className={flaring ? '' : 'cl-flicker'} style={{ transformOrigin: '130px 390px' }}>
        <path d={`M130 ${390 - flameH} C${144} ${390 - flameH * 0.5} 142 386 130 390 C118 386 116 ${390 - flameH * 0.5} 130 ${390 - flameH}Z`} fill="#ffb347" filter="url(#gk-glow)" />
        <path d={`M130 ${390 - flameH * 0.6} C137 ${390 - flameH * 0.3} 136 388 130 389 C124 388 123 ${390 - flameH * 0.3} 130 ${390 - flameH * 0.6}Z`} fill="#fff3b0" />
      </g>
    </g>
    {/* forearm and hand rotate about the elbow */}
    <g transform={`rotate(${lift} ${ELBOW[0]} ${ELBOW[1]})`}>
      <path d="M432 300 C360 294 262 300 190 310 L190 354 C262 358 360 362 432 352Z" fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="2" filter="url(#gk-shadow)" />
      <path d="M196 306 C176 300 150 302 132 310 C118 316 108 326 104 340 C102 350 108 356 116 354 L118 366 C120 374 130 374 132 366 L134 360 L136 372 C138 380 148 380 150 372 L150 362 L154 370 C158 376 166 374 166 366 L164 356 C176 358 188 358 196 354Z" fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="2" />
      <path d="M104 340 C96 336 88 338 86 346 C86 352 94 356 104 352" fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="2" />
      <path d="M132 362 V350 M150 364 V350 M118 356 C124 350 156 348 166 354" stroke="#b86e5c" strokeWidth="1.5" fill="none" />
      <Gloss d="M432 300 C360 294 262 300 190 310 L190 326 C262 320 360 316 432 318Z" />
      {(round.phase === 'pulling' || round.phase === 'done') && results[round.mode] > 120 && <g fill="#d2453a" opacity=".75"><ellipse cx="138" cy="356" rx="14" ry="6" /><ellipse cx="156" cy="352" rx="7" ry="4" /></g>}
      <path d={arcPath(ARC.sensoryArm)} stroke={placed.has('sensory') ? NEURON_COLORS.sensory : '#ffffff'} strokeWidth={placed.has('sensory') ? 4.5 : 3} strokeDasharray={placed.has('sensory') ? '' : '6 6'} fill="none" strokeLinecap="round" opacity=".95" />
      <circle cx="140" cy="350" r="5" fill="#ffe27a" stroke="#9a6a35" />
    </g>
    <PartLabel x={140} y={352} tx={30} ty={300} text="Receptor in skin" show={built} anchor="start" />
    {/* neuron paths */}
    {['sensory', 'relay', 'motor'].map((id) => {
      const pts = id === 'sensory' ? ARC.sensoryBody : ARC[id];
      const on = placed.has(id);
      return <g key={id}>
        <path d={smoothPath(pts)} stroke={on ? NEURON_COLORS[id] : '#ffffff'} strokeWidth={on ? 4.5 : 3} strokeDasharray={on ? '' : '6 6'} fill="none" strokeLinecap="round" opacity=".95" filter={on ? undefined : undefined} />
        {!on && <g {...hotspot(() => selected && tryPlace(selected, id), `${REFLEX_SLOTS[id].label} path${selected ? ': place the selected card here' : ''}`)} transform={`translate(${REFLEX_ZONES[id].x} ${REFLEX_ZONES[id].y})`}>
          <circle r="22" fill="#ffffff" fillOpacity=".75" stroke="#2b2a26" strokeWidth="2" strokeDasharray="4 4" className="gk-pulse" /><text y="7" textAnchor="middle" className="gk-scene-text" style={{ fontSize: 20 }}>?</text></g>}
      </g>;
    })}
    {placed.has('motor') && <PartLabel x={520} y={274} tx={575} ty={300} text="Motor neuron" />}
    {placed.has('sensory') && <PartLabel x={300} y={331} tx={300} ty={280} text="Sensory neuron" anchor="middle" />}
    {placed.has('relay') && <PartLabel x={646} y={182} tx={700} ty={70} text="Relay neuron" />}
    {/* neuron cards */}
    {['motor', 'sensory', 'relay'].filter((id) => !placed.has(id)).map((id, i) => {
      const o = cards.offset(id);
      return <Draggable key={id} x={630 + o.dx} y={300 + i * 48 + o.dy} label={`${REFLEX_SLOTS[id].label} card${selected === id ? ', selected' : ''}`}
        onDragStart={(p) => cards.begin(id, p)} onDragMove={(p) => cards.move(p)}
        onDrop={(p) => { cards.end(); const zone = zoneAt(p); if (zone) tryPlace(id, zone); }} onTap={() => setSelected(selected === id ? null : id)}>
        <path d="M0 0 h190 a10 10 0 0 1 10 10 v22 a10 10 0 0 1 -10 10 h-190 a10 10 0 0 1 -10 -10 v-22 a10 10 0 0 1 10 -10z" fill="#fffaf0" stroke={selected === id ? '#f2b632' : '#57503f'} strokeWidth={selected === id ? 4 : 2} filter="url(#gk-shadow)" />
        <g transform="translate(4 21) scale(.36)"><NeuronArt tone={NEURON_COLORS[id]} /></g>
        <text x="66" y="27" className="cl-card-text">{REFLEX_SLOTS[id].label}</text>
      </Draggable>;
    })}
    {/* burn meters */}
    {results.reflex != null && <Meter x={24} y={44} width={150} value={burnAfter(results.reflex)} label={`Reflex arc: ${Math.round(results.reflex)} ms`} />}
    {results.think != null && <Meter x={210} y={44} width={150} value={burnAfter(results.think)} label={`Thinking: ${Math.round(results.think)} ms`} />}
    {spark}
    {round.mode === 'think' && (round.phase === 'waiting' || round.phase === 'flare') && <rect width="840" height="470" fill="transparent" role="button" tabIndex={0} aria-label="Tap to pull the hand away" onPointerDown={userTap} onKeyDown={keyActivate(userTap)} ref={(el) => el?.focus({ preventScroll: true })} style={{ cursor: 'pointer', outline: 'none' }} />}
    {round.mode === 'think' && round.phase === 'waiting' && <text x="420" y="120" textAnchor="middle" className="gk-scene-text" style={{ fontSize: 22 }}>Tap as soon as the flame touches!</text>}
    {flaring && round.mode === 'think' && <text x="420" y="120" textAnchor="middle" className="gk-scene-text" style={{ fontSize: 30, fill: '#c8392d' }}>TAP NOW!</text>}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* =====================================================================
   Level 3: Brain sorter (6.1.2, Fig. 6.3)
   ===================================================================== */

const BRAIN_PATHS = {
  cerebrum: 'M118 262 C100 178 148 88 252 66 C356 44 478 70 512 152 C536 212 520 270 484 294 C458 308 432 304 410 288 C380 266 332 258 292 264 C242 272 200 288 168 290 C138 290 122 278 118 262Z',
  midbrain: 'M300 252 C310 234 346 230 362 242 C372 254 368 272 352 280 C335 287 312 282 302 270Z',
  hypothalamus: 'M246 280 C254 268 278 268 284 280 C288 292 272 300 260 296 C250 292 244 287 246 280Z',
  pituitary: 'M258 300 C262 306 254 314 258 322 C264 332 282 330 282 318 C282 306 270 302 264 300Z',
  pons: 'M318 282 C338 274 364 280 370 300 C374 318 360 332 338 330 C320 328 310 314 312 300Z',
  medulla: 'M330 328 C346 330 364 332 368 348 C370 368 362 388 354 398 L336 398 C332 382 326 352 330 328Z',
  spinal: 'M336 398 L354 398 C358 422 362 446 366 470 L340 470 C338 446 337 422 336 398Z',
  cerebellum: 'M386 302 C402 276 452 270 482 290 C508 308 508 346 482 364 C452 382 406 374 388 352 C378 337 378 317 386 302Z',
};
const BRAIN_LABEL_AT = {
  cerebrum: [[300, 110], [300, 30, 'middle']], midbrain: [[340, 256], [140, 200, 'end']], hypothalamus: [[262, 284], [90, 372, 'start']], pituitary: [[270, 318], [90, 400, 'start']],
  pons: [[344, 304], [230, 430, 'end']], medulla: [[350, 360], [250, 455, 'end']], spinal: [[352, 440], [420, 450, 'start']], cerebellum: [[470, 330], [540, 400, 'start']],
};
const GYRI = ['M150 230 C170 210 160 190 180 176 C200 162 196 140 214 128', 'M196 250 C210 232 232 236 240 216 C248 196 270 200 276 180', 'M230 110 C250 120 266 104 286 112 C306 120 322 104 342 112',
  'M360 96 C376 112 398 104 412 120 C426 136 448 130 460 148', 'M440 200 C460 196 470 214 490 212', 'M300 150 C318 140 330 158 350 150 C370 142 384 160 404 156', 'M170 150 C186 140 180 118 200 108', 'M470 250 C480 236 498 240 506 226',
  'M250 160 C262 172 280 166 292 176', 'M420 230 C432 220 446 228 458 220', 'M140 196 C152 186 146 168 160 160',
  'M180 96 C196 110 214 96 230 106 C240 112 236 128 252 132', 'M330 70 C334 86 352 84 356 98', 'M440 84 C442 100 462 102 466 118 C470 132 488 130 494 144', 'M480 170 C494 176 492 192 508 196',
  'M128 232 C140 228 144 214 156 212', 'M160 262 C172 252 186 258 196 246', 'M262 236 C276 226 290 236 300 224', 'M380 140 C392 150 406 144 414 156 C420 164 434 162 440 172', 'M220 140 C232 150 230 166 244 170'];
const DECK_ORDER = ['think', 'salivation', 'walk', 'smell', 'blood-pressure', 'cycle', 'full', 'vomit', 'pencil', 'move-chair', 'withdraw'];
const BRAIN_GOALS = [
  { id: 'fore', label: 'Fore-brain: thinking, smell, moving a chair, feeling full' },
  { id: 'medulla', label: 'Medulla: blood pressure, salivation, vomiting' },
  { id: 'cerebellum', label: 'Cerebellum: walking straight, cycling, picking up a pencil' },
  { id: 'spinal', label: 'Find the part that handles a reflex' },
];
const GOAL_TASKS = { fore: ['think', 'smell', 'move-chair', 'full'], medulla: ['salivation', 'blood-pressure', 'vomit'], cerebellum: ['walk', 'cycle', 'pencil'], spinal: ['withdraw'] };

function brainRegionAt(p) {
  if (inCircle(p, { x: 270, y: 316 }, 15)) return 'pituitary';
  if (inCircle(p, { x: 265, y: 284 }, 17)) return 'hypothalamus';
  if (inCircle(p, { x: 342, y: 304 }, 22)) return 'pons';
  if (inRect(p, { x: 324, y: 330, w: 48, h: 68 })) return 'medulla';
  if (inCircle(p, { x: 335, y: 256 }, 26)) return 'midbrain';
  if (inRect(p, { x: 330, y: 398, w: 42, h: 72 })) return 'spinal';
  if (((p.x - 444) / 66) ** 2 + ((p.y - 326) / 54) ** 2 <= 1) return 'cerebellum';
  if (((p.x - 315) / 205) ** 2 + ((p.y - 172) / 118) ** 2 <= 1 && p.y < 292) return 'cerebrum';
  return null;
}

function TaskIcon({ id }) {
  const s = { fill: 'none', stroke: '#2b2a26', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const icons = {
    think: <><path d="M8 22 C2 22 2 12 9 12 C9 5 20 4 22 10 C28 6 36 12 32 19 C36 24 30 30 24 27 C20 32 10 30 8 22Z" fill="#f8d6d2" stroke="#b97a76" strokeWidth="2" /><circle cx="8" cy="34" r="2.5" fill="#b97a76" /></>,
    'move-chair': <path d="M12 6 V36 M12 22 H30 V36 M12 22 V6 H22" {...s} stroke="#8a5a3a" />,
    smell: <><path d="M14 8 C10 18 6 24 10 28 C14 30 18 28 20 26" {...s} /><path d="M24 12 C28 14 26 18 30 20 M24 22 C28 24 26 28 30 30" {...s} stroke="#8c7fa8" /></>,
    full: <><path d="M4 18 H36 C36 28 28 34 20 34 C12 34 4 28 4 18Z" fill="#f1d6a4" stroke="#a87d3c" strokeWidth="2" /><path d="M10 16 C12 10 18 12 20 8 C22 12 28 10 30 16" {...s} stroke="#a87d3c" /></>,
    salivation: <path d="M20 6 C26 16 30 22 30 26 C30 32 25 36 20 36 C15 36 10 32 10 26 C10 22 14 16 20 6Z" fill="#a9dcef" stroke="#3f8fb5" strokeWidth="2" />,
    'blood-pressure': <><path d="M6 30 A15 15 0 1 1 34 30" {...s} stroke="#c8392d" /><path d="M20 28 L28 14" {...s} /><circle cx="20" cy="28" r="2.5" fill="#2b2a26" /></>,
    vomit: <><path d="M10 10 C18 6 26 10 24 18 C22 26 30 28 34 32" {...s} stroke="#7a9a3a" /><path d="M28 32 L34 32 L32 26" {...s} stroke="#7a9a3a" /></>,
    walk: <><path d="M12 30 C8 26 10 18 14 18 C18 18 18 26 16 30Z" fill="#6f6a5f" /><path d="M24 20 C20 16 22 8 26 8 C30 8 30 16 28 20Z" fill="#6f6a5f" /></>,
    cycle: <><circle cx="10" cy="26" r="7" {...s} /><circle cx="30" cy="26" r="7" {...s} /><path d="M10 26 L17 14 H27 L30 26 M17 14 L21 26 L27 14" {...s} stroke="#c0442f" /></>,
    pencil: <><path d="M8 32 L28 8 L33 13 L13 37 L6 38Z" fill="#ffd34d" stroke="#a87d3c" strokeWidth="2" /><path d="M6 38 L8 32 L13 37Z" fill="#2b2a26" /></>,
    withdraw: <><path d="M20 6 C28 14 30 22 26 30 C24 34 16 34 14 30 C10 22 14 14 20 6Z" fill="#ffb347" stroke="#e0703c" strokeWidth="2" /><path d="M20 20 C23 24 23 28 20 31 C17 28 17 24 20 20Z" fill="#fff3b0" /></>,
  };
  return <svg x="8" y="12" width="40" height="40" viewBox="0 0 40 40">{icons[id]}</svg>;
}

function BrainLevel() {
  const goals = useLevelGoals(BRAIN_GOALS);
  const { feedback, show } = useFeedback();
  const [sorted, setSorted] = useState({}); // taskId -> region
  const [selected, setSelected] = useState(null);
  const [wobble, setWobble] = useState(null);
  const [flash, setFlash] = useState(null);
  const [hover, setHover] = useState(null);
  const drag = useFloating();
  const deck = DECK_ORDER.filter((id) => !sorted[id]).slice(0, 4);
  const found = new Set(Object.values(sorted));

  const drop = (taskId, regionId, at) => {
    const verdict = brainDropVerdict(taskId, regionId);
    const task = BRAIN_TASKS.find((item) => item.id === taskId);
    const [[bx, by]] = BRAIN_LABEL_AT[regionId]; const lx = bx - 36; const ly = by - 4;
    if (verdict.correct) {
      const next = { ...sorted, [taskId]: regionId }; setSorted(next); setSelected(null);
      setFlash(regionId); setTimeout(() => setFlash(null), 900);
      show(`${task.label}: ${BRAIN_REGIONS[regionId].name}`, { x: at?.x ?? lx, y: (at?.y ?? ly) - 30, tone: 'good' });
      Object.entries(GOAL_TASKS).forEach(([goal, ids]) => { if (ids.every((id) => next[id])) goals.complete(goal); });
    } else {
      show(verdict.reason, { x: at?.x ?? lx, y: (at?.y ?? ly) - 30, tone: 'bad', ms: 3200 });
      setWobble(taskId); setTimeout(() => setWobble(null), 450);
    }
  };

  return <GameStage chapter={CHAPTER} title="Brain sorter" theme="nerve" instruction="Drag each action card onto the part of the brain that controls it."
    goals={BRAIN_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Fore-brain thinks · mid- and hind-brain run involuntary actions · cerebellum keeps balance">
    <defs><clipPath id="cl-cerebrum-clip"><path d={BRAIN_PATHS.cerebrum} /></clipPath>
      <linearGradient id="cl-deck" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a2450" /><stop offset="1" stopColor="#2a1a3c" /></linearGradient></defs>
    <rect width="840" height="470" fill="#f3e9f6" />
    <rect width="840" height="470" fill="url(#gk-tissue)" opacity=".25" />
    <rect x="566" width="274" height="470" fill="url(#cl-deck)" />
    <g transform="translate(-36 -4)">
    {/* skull and face */}
    <path d="M92 312 C66 214 108 96 212 52 C316 10 468 26 538 114 C590 180 580 296 526 352 C500 378 466 390 432 392 L400 392 C390 360 370 340 340 336 L250 330 C210 330 180 340 160 352 C140 364 116 362 100 340Z" fill="#f6e7b4" stroke="#7a6440" strokeWidth="2.5" filter="url(#gk-shadow)" />
    <path d="M104 300 C84 214 120 110 214 70 C312 30 456 44 520 122 C566 180 560 282 512 336" fill="none" stroke="#e8a9a0" strokeWidth="6" />
    <path d="M118 316 C128 306 146 310 150 322 C152 334 138 340 126 334 C118 330 114 322 118 316Z" fill="#e0503f" />
    {/* brain parts */}
    {Object.entries(BRAIN_PATHS).map(([id, d]) => <g key={id} onPointerEnter={() => setHover(id)} onPointerLeave={() => setHover(null)}
      {...hotspot(() => { if (selected) drop(selected, id); else setHover(id); }, `${BRAIN_REGIONS[id].name}${selected ? ': drop the selected card here' : ''}`)}>
      <path d={d} fill={id === 'cerebellum' ? '#f3c9a8' : id === 'cerebrum' ? 'url(#gk-brain)' : id === 'spinal' || id === 'medulla' || id === 'pons' ? '#f6c79a' : id === 'pituitary' ? '#f0a58f' : '#f2b9a2'} stroke="#8a5450" strokeWidth="1.8" />
      {id === 'cerebrum' && <g clipPath="url(#cl-cerebrum-clip)" fill="none" stroke="#8f5752" strokeWidth="2.6" strokeLinecap="round">{GYRI.map((g) => <path key={g} d={g} />)}
        <path d="M212 208 C248 160 362 150 424 188 C434 196 428 208 412 204 C362 184 272 184 232 218 C222 226 206 220 212 208Z" fill="#f9c9b8" stroke="#a8706b" strokeWidth="1.6" /></g>}
      {id === 'cerebellum' && <g fill="none" stroke="#a8706b" strokeWidth="1.8" strokeLinecap="round">
        <path d="M400 330 C420 326 432 318 446 304 M420 326 C434 332 450 330 466 318 M430 330 C440 344 456 350 474 348 M420 334 C426 350 438 360 452 366" />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => <path key={k} d={`M${470 + k * 2} ${296 + k * 10} l${12 - Math.abs(k - 3) * 2} ${-2 + k}`} />)}</g>}
      {(found.has(id) || flash === id) && <path d={d} fill="#ffe27a" opacity={flash === id ? 0.7 : 0.32} pointerEvents="none" />}
      {id === 'cerebrum' && <Gloss d="M150 150 C170 100 230 76 290 70 C240 90 200 120 180 170Z" />}
    </g>)}
    {Object.keys(BRAIN_PATHS).map((id) => { const [[x, y], [tx, ty, a]] = BRAIN_LABEL_AT[id]; return <PartLabel key={id} x={x} y={y} tx={tx} ty={ty} anchor={a} text={found.has(id) ? `${BRAIN_REGIONS[id].name} · ${BRAIN_REGIONS[id].part}` : BRAIN_REGIONS[id].name} show={found.has(id) || hover === id} />; })}
    <PartLabel x={540} y={200} tx={548} ty={60} text="Cranium (skull)" show={goals.allDone} anchor="end" />
    </g>
    {/* deck */}
    <text x="703" y="26" textAnchor="middle" className="gk-scene-text light cl-small">Action cards · {DECK_ORDER.length - Object.keys(sorted).length} left</text>
    {deck.map((id, i) => {
      const o = drag.offset(id); const task = BRAIN_TASKS.find((item) => item.id === id);
      return <Draggable key={id} x={584 + o.dx} y={40 + i * 92 + o.dy} label={`Action card: ${task.label}${selected === id ? ', selected' : ''}`} className={wobble === id ? 'gk-wobble' : ''}
        onDragStart={(p) => drag.begin(id, p)} onDragMove={(p) => drag.move(p)}
        onDrop={(p) => { drag.end(); const region = brainRegionAt({ x: p.x + 36, y: p.y + 4 }); if (region) drop(id, region, p); }} onTap={() => setSelected(selected === id ? null : id)}>
        <path d="M10 0 H228 a10 10 0 0 1 10 10 V66 a10 10 0 0 1 -10 10 H10 a10 10 0 0 1 -10 -10 V10 a10 10 0 0 1 10 -10z" fill="#fffaf0" stroke={selected === id ? '#f2b632' : '#57503f'} strokeWidth={selected === id ? 4 : 2} filter="url(#gk-shadow)" />
        <path d="M10 0 H228 a10 10 0 0 1 10 10 V14 H0 V10 a10 10 0 0 1 10 -10z" fill="#e8dcf0" />
        <TaskIcon id={id} />
        <foreignObject x="56" y="16" width="176" height="56"><div xmlns="http://www.w3.org/1999/xhtml" className="cl-card-label">{task.label}</div></foreignObject>
      </Draggable>;
    })}
    {deck.length === 0 && <text x="703" y="220" textAnchor="middle" className="gk-scene-text light">All sorted!</text>}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* =====================================================================
   Level 4: Drop test (6.1.3)
   ===================================================================== */

const FLOOR = 405;
const TOWER_TOP = 80;
const LANES = { brain: 230, spinal: 480 };
const PROTECT_GOALS = [
  { id: 'bare', label: 'Drop the bare brain from high up' },
  { id: 'brainSafe', label: 'Protect the brain, drop it from the top: under 20 % damage' },
  { id: 'spineSafe', label: 'Protect the spinal cord, drop it from the top: under 35 % damage' },
];
const SHELF = { skull: { x: 720, y: 120 }, fluid: { x: 720, y: 240 }, vertebrae: { x: 720, y: 360 } };

function ToolArt({ id, scale = 1 }) {
  if (id === 'skull') return <g transform={`scale(${scale})`} filter="url(#gk-shadow)"><path d="M-36 10 C-40 -20 -20 -38 2 -38 C26 -38 42 -20 38 8 C36 20 28 24 24 30 L-22 30 C-28 24 -34 20 -36 10Z" fill="#f4ead2" stroke="#9c8a62" strokeWidth="2" /><path d="M-18 6 C-12 0 -4 4 -6 12 C-8 18 -18 16 -18 6Z M6 6 C12 0 20 4 18 12 C16 18 6 16 6 6Z" fill="#6b5c3e" /><path d="M-8 30 v-6 M0 30 v-6 M8 30 v-6" stroke="#9c8a62" strokeWidth="2" /><Gloss d="M-30 -6 C-26 -28 -8 -36 6 -34 C-10 -26 -20 -16 -24 0Z" /></g>;
  if (id === 'fluid') return <g transform={`scale(${scale})`} filter="url(#gk-shadow)"><path d="M0 -36 C26 -36 40 -16 40 4 C40 26 22 38 0 38 C-22 38 -40 26 -40 4 C-40 -16 -26 -36 0 -36Z" fill="#a9dcef" fillOpacity=".7" stroke="#3f8fb5" strokeWidth="2" /><path d="M-20 -8 C-10 -16 6 -18 16 -10" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" /><path d="M-6 12 C0 8 8 10 10 16" stroke="#3f8fb5" strokeWidth="2" fill="none" /></g>;
  return <g transform={`scale(${scale})`} filter="url(#gk-shadow)">{[-30, -10, 10, 30].map((y) => <g key={y}><path d={`M-18 ${y - 7} C-18 ${y - 11} 18 ${y - 11} 18 ${y - 7} V${y + 5} C18 ${y + 9} -18 ${y + 9} -18 ${y + 5}Z`} fill="#f1e5c8" stroke="#9c8a62" strokeWidth="1.8" /><path d={`M18 ${y - 2} l14 4 l-14 4`} fill="#e9dbb8" stroke="#9c8a62" strokeWidth="1.5" /></g>)}</g>;
}

function DropBrain({ protection }) {
  const s = 0.27;
  return <g>
    {protection.skull && <path transform={`scale(${s}) translate(-306 -398)`} d="M92 312 C66 214 108 96 212 52 C316 10 468 26 538 114 C590 180 580 296 526 352 C500 378 466 390 432 392 L400 398 L250 398 C200 398 150 380 100 340Z" fill="#f4ead2" stroke="#9c8a62" strokeWidth="9" />}
    {protection.fluid && <path transform={`scale(${s}) translate(-306 -398)`} d={BRAIN_PATHS.cerebrum} fill="#a9dcef" stroke="#7cc8e8" strokeWidth="44" strokeOpacity=".75" />}
    <g transform={`scale(${s}) translate(-306 -398)`}>
      {['cerebellum', 'pons', 'medulla', 'midbrain', 'cerebrum'].map((id) => <path key={id} d={BRAIN_PATHS[id]} fill={id === 'cerebrum' ? 'url(#gk-brain)' : '#f3c9a8'} stroke="#8a5450" strokeWidth="5" />)}
      <g fill="none" stroke="#a8706b" strokeWidth="6" strokeLinecap="round" clipPath="url(#cl-drop-clip)">{GYRI.map((g) => <path key={g} d={g} />)}</g>
    </g>
  </g>;
}

function DropSpine({ protection }) {
  return <g>
    <path d="M-12 -150 C-14 -100 -14 -50 -12 0 L12 0 C14 -50 14 -100 12 -150Z" fill="url(#gk-nerve)" stroke="#9a6a35" strokeWidth="2" />
    {[-130, -100, -70, -40, -12].map((y) => <path key={y} d={`M-12 ${y} l-16 6 M12 ${y} l16 6`} stroke="#d8b06a" strokeWidth="3" strokeLinecap="round" />)}
    {protection.vertebrae && [-132, -100, -68, -36, -6].map((y) => <g key={y}><path d={`M-26 ${y - 12} C-26 ${y - 18} 26 ${y - 18} 26 ${y - 12} V${y + 10} C26 ${y + 16} -26 ${y + 16} -26 ${y + 10}Z`} fill="#f1e5c8" fillOpacity=".92" stroke="#9c8a62" strokeWidth="2" /><path d={`M26 ${y - 4} l18 6 l-18 6`} fill="#e9dbb8" stroke="#9c8a62" strokeWidth="1.5" /><path d={`M-14 ${y} h28`} stroke="#cdbb92" strokeWidth="2" /></g>)}
  </g>;
}

function ProtectionLevel({ paused }) {
  const goals = useLevelGoals(PROTECT_GOALS);
  const { feedback, show } = useFeedback();
  const fresh = { y: FLOOR, vy: 0, falling: false, share: 0, damage: null, bump: 0 };
  const [organs, setOrgans] = useState({ brain: { ...fresh, protection: {} }, spinal: { ...fresh, protection: {} } });
  const [tool, setTool] = useState(null);
  const drag = useFloating();
  const grab = useRef(0);
  const anyFalling = organs.brain.falling || organs.spinal.falling || organs.brain.bump > 0 || organs.spinal.bump > 0;
  const landed = useRef([]);

  useGameLoop((dt) => {
    setOrgans((all) => {
      const next = { ...all };
      Object.entries(all).forEach(([id, o]) => {
        if (o.falling) {
          const vy = o.vy + 2200 * dt; let y = o.y + vy * dt;
          if (y >= FLOOR) { y = FLOOR; const damage = dropDamage(id, o.share, o.protection); next[id] = { ...o, y, vy: 0, falling: false, damage, bump: 1 }; landed.current.push({ id, damage, share: o.share, protection: o.protection }); }
          else next[id] = { ...o, y, vy };
        } else if (o.bump > 0) next[id] = { ...o, bump: Math.max(0, o.bump - dt * 3) };
      });
      return next;
    });
  }, anyFalling && !paused);

  useEffect(() => {
    if (!landed.current.length) return;
    const events = landed.current; landed.current = [];
    events.forEach(({ id, damage, share, protection }) => {
      const x = LANES[id]; const pct = Math.round(damage * 100);
      const bare = !protection.skull && !protection.fluid && !protection.vertebrae;
      if (id === 'brain' && bare && share >= 0.6) goals.complete('bare');
      if (id === 'brain' && share >= 0.8 && damage < 0.2) goals.complete('brainSafe');
      if (id === 'spinal' && share >= 0.8 && damage < 0.35) goals.complete('spineSafe');
      const tone = damage < 0.2 ? 'good' : damage < 0.5 ? 'info' : 'bad';
      show(share < 0.15 ? 'Lift it higher before you let go' : `${pct} % of the shock reached the ${id === 'brain' ? 'brain' : 'spinal cord'}`, { x, y: FLOOR - 190, tone });
    });
  });

  const apply = (toolId, organ) => {
    if (!toolId) return;
    if (!protectorFits(toolId, organ)) {
      show(toolId === 'vertebrae' ? 'The vertebral column guards the spinal cord' : `The ${toolId === 'skull' ? 'skull' : 'fluid balloon'} protects the brain`, { x: LANES[organ], y: 200, tone: 'bad', ms: 3000 });
      return;
    }
    setOrgans((all) => { const o = all[organ]; const on = !o.protection[toolId]; return { ...all, [organ]: { ...o, protection: { ...o.protection, [toolId]: on }, damage: null } }; });
  };

  const organAt = (p) => (Math.abs(p.x - LANES.brain) < 90 ? 'brain' : Math.abs(p.x - LANES.spinal) < 90 ? 'spinal' : null);

  return <GameStage chapter={CHAPTER} title="Drop test" theme="body" instruction="Drag the brain or spinal cord up the tower and let go. Drag protection from the shelf onto it."
    goals={PROTECT_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Brain: bony skull + fluid-filled balloon · Spinal cord: vertebral column"
    tray={Object.entries(PROTECTORS).map(([id, p]) => <ToolTile key={id} label={p.name.replace(' (bony box)', '')} active={tool === id} hint="Select, then tap the brain or spinal cord" onUse={() => setTool(tool === id ? null : id)} icon={<svg viewBox="-42 -42 84 84"><ToolArt id={id} /></svg>} />)}>
    <defs><clipPath id="cl-drop-clip"><path d={BRAIN_PATHS.cerebrum} /></clipPath>
      <linearGradient id="cl-lab-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3eef0" /><stop offset="1" stopColor="#cfdfe2" /></linearGradient></defs>
    <rect width="840" height="470" fill="url(#cl-lab-wall)" />
    <g stroke="#bcd0d4" strokeWidth="1">{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M0 ${i * 34} H840`} />)}</g>
    <path d={`M0 ${FLOOR} H840 V470 H0Z`} fill="#8a9aa0" /><path d={`M0 ${FLOOR} H840`} stroke="#5c6a70" strokeWidth="3" />
    {/* towers */}
    {Object.entries(LANES).map(([id, x]) => <g key={id}>
      <path d={`M${x - 100} ${TOWER_TOP - 20} V${FLOOR}`} stroke="url(#gk-metal)" strokeWidth="8" strokeLinecap="round" />
      {Array.from({ length: 5 }, (_, i) => { const y = FLOOR - (i * (FLOOR - TOWER_TOP)) / 4; return <g key={i}><path d={`M${x - 104} ${y} h18`} stroke="#5c6a70" strokeWidth="2" /><text x={x - 82} y={y + 4} className="cl-tick">{i * 25}</text></g>; })}
      <text x={x - 100} y={TOWER_TOP - 30} textAnchor="middle" className="gk-scene-text cl-small">height %</text>
      <path d={`M${x - 50} ${FLOOR} h100`} stroke="#3f4a4e" strokeWidth="6" strokeLinecap="round" />
    </g>)}
    {/* shelf */}
    <path d="M650 60 H800 V430 H650Z" fill="#7d5430" opacity=".25" />
    {[180, 300, 420].map((y) => <path key={y} d={`M650 ${y - 12} H800`} stroke="#7d5430" strokeWidth="6" />)}
    {Object.entries(SHELF).map(([id, pos]) => { const o = drag.offset(id); return <Draggable key={id} x={pos.x + o.dx} y={pos.y + o.dy} label={`${PROTECTORS[id].name}: drag onto the brain or spinal cord`}
      onDragStart={(p) => drag.begin(id, p)} onDragMove={(p) => drag.move(p)} onDrop={(p) => { drag.end(); const organ = organAt(p); if (organ) apply(id, organ); }} onTap={() => setTool(tool === id ? null : id)}>
      <circle r="44" fill="transparent" /><ToolArt id={id} scale={id === 'vertebrae' ? 1.1 : 1} />
      {tool === id && <circle r="46" fill="none" stroke="#f2b632" strokeWidth="4" />}
    </Draggable>; })}
    {Object.entries(SHELF).map(([id, pos]) => <text key={id} x={pos.x} y={pos.y + 58} textAnchor="middle" className="gk-scene-text cl-small">{PROTECTORS[id].name.replace(' (bony box)', '')}</text>)}
    {/* specimens */}
    {Object.entries(organs).map(([id, o]) => {
      const x = LANES[id];
      const squash = o.bump > 0 ? 1 - 0.18 * Math.sin(o.bump * Math.PI) * (1 - (o.damage ?? 0) * -0.5) : 1;
      const share = clamp((FLOOR - o.y) / (FLOOR - TOWER_TOP), 0, 1);
      return <g key={id}>
        <Draggable label={`${id === 'brain' ? 'Brain' : 'Spinal cord'}: drag up and let go${tool ? `, or press Enter to add the ${PROTECTORS[tool].name}` : ''}`} disabled={o.falling}
          transform={`translate(${x} ${o.y}) scale(${2 - squash} ${squash})`}
          onDragStart={(p) => { grab.current = p.y - o.y; setOrgans((all) => ({ ...all, [id]: { ...all[id], damage: null } })); }}
          onDragMove={(p) => setOrgans((all) => ({ ...all, [id]: { ...all[id], y: clamp(p.y - grab.current, TOWER_TOP, FLOOR) } }))}
          onDrop={() => setOrgans((all) => { const cur = all[id]; const sh = clamp((FLOOR - cur.y) / (FLOOR - TOWER_TOP), 0, 1); return { ...all, [id]: { ...cur, falling: cur.y < FLOOR - 1, share: sh, vy: 0 } }; })}
          onTap={() => apply(tool, id)}>
          <path d={id === 'brain' ? 'M-75 -120 H75 V5 H-75Z' : 'M-50 -165 H55 V5 H-50Z'} fill="transparent" />
          {id === 'brain' ? <DropBrain protection={o.protection} /> : <DropSpine protection={o.protection} />}
          {o.damage != null && o.damage > 0.08 && <g pointerEvents="none">{Array.from({ length: Math.round(o.damage * 7) }, (_, k) => <ellipse key={k} cx={(id === 'brain' ? -40 : -6) + ((k * 23) % (id === 'brain' ? 80 : 14))} cy={(id === 'brain' ? -80 : -140) + ((k * 37) % (id === 'brain' ? 60 : 130))} rx="7" ry="4.5" fill="#7a2c55" opacity=".6" />)}</g>}
        </Draggable>
        {!o.falling && o.y < FLOOR - 2 && <text x={x + 70} y={o.y - 40} className="gk-scene-text">{Math.round(share * 100)} %</text>}
        {o.damage != null && <Meter x={x - 60} y={o.y - (id === 'brain' ? 150 : 200)} width={120} value={o.damage} label={`Damage ${Math.round(o.damage * 100)} %`} />}
        <PartLabel x={x} y={FLOOR - 60} tx={x + 64} ty={FLOOR - 20} text={id === 'brain' ? 'Brain' : 'Spinal cord'} show={o.damage == null && o.y >= FLOOR - 1} />
      </g>;
    })}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* =====================================================================
   Level 5: Muscle at work (6.1.4)
   ===================================================================== */

const ELBOW2 = [290, 330];
const MOTOR_PATH = bezierPoints([[[70, 70], [150, 70], [210, 120], [250, 150]], [[250, 150], [270, 165], [285, 180], [300, 200]]]);
const MUSCLE_GOALS = [
  { id: 'impulse', label: 'Send an impulse down the motor neuron' },
  { id: 'proteins', label: 'Tap fast: make the proteins slide together' },
  { id: 'lift', label: 'Lift the 3 kg or 5 kg weight to the star and hold it' },
  { id: 'relax', label: 'Stop the impulses: watch the muscle relax' },
];

function MuscleLevel({ paused }) {
  const goals = useLevelGoals(MUSCLE_GOALS);
  const { feedback, show } = useFeedback();
  const [weight, setWeight] = useState(3);
  const [act, setAct] = useState(0);
  const [sparks, setSparks] = useState([]);
  const hold = useRef(0);
  const lifted = useRef(false);
  const lift = armLift(act, weight);
  const cell = muscleCellState(act);

  useGameLoop((dt) => {
    let arrived = 0; const next = [];
    sparks.forEach((sp) => { const p = sp + dt / 0.35; if (p >= 1) arrived += 1; else next.push(p); });
    if (sparks.length) setSparks(next);
    setAct((a) => muscleActivationStep(a, dt, arrived));
    if (arrived) goals.complete('impulse');
    if (armLift(act, weight) >= 80 && weight >= 3) { hold.current += dt; if (hold.current > 1.5 && !lifted.current) { lifted.current = true; goals.complete('lift'); show(`${weight} kg lifted: muscle cells shortened!`, { x: 420, y: 40, tone: 'good' }); } } else hold.current = 0;
  }, !paused);
  useEffect(() => { if (cell.overlap >= 0.8) goals.complete('proteins'); if (goals.done.has('lift') && act < 0.08) goals.complete('relax'); }, [cell.overlap, act, goals]);

  const fire = () => setSparks((list) => (list.length > 6 ? list : [...list, 0]));
  const theta = lift; // degrees lifted
  const handAt = (deg) => [ELBOW2[0] + 250 * Math.cos((-deg * Math.PI) / 180), ELBOW2[1] + 250 * Math.sin((-deg * Math.PI) / 180)];
  const star = handAt(80);
  const bulge = 18 + 30 * act;
  const half = 92 * cell.length;

  return <GameStage chapter={CHAPTER} title="Muscle at work" theme="body" instruction="Tap the motor neuron again and again to send impulses. Pick a weight below."
    goals={MUSCLE_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Impulse → special proteins change shape and arrangement → muscle cell shortens"
    tray={[1, 3, 5].map((kg) => <ToolTile key={kg} label={`${kg} kg`} active={weight === kg} onUse={() => { setWeight(kg); lifted.current = false; }} icon={<svg viewBox="0 0 40 24"><path d="M6 4 h6 v16 h-6z M28 4 h6 v16 h-6z" fill="#4a4f55" /><path d="M12 10 h16 v4 h-16z" fill="#9aa1a8" /><text x="20" y="9" textAnchor="middle" fontSize="7" fontWeight="900" fill="#2b2a26">{kg}</text></svg>} />)}>
    <TissueBackdrop tint="#f6dcd0" />
    {/* upper arm */}
    <path d="M230 30 C270 20 320 30 330 60 C334 140 330 240 322 330 C312 360 262 362 252 336 C244 240 236 140 230 30Z" fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="2" filter="url(#gk-shadow)" />
    <path d={`M286 70 C${300 + bulge} 120 ${300 + bulge} 240 300 300 C292 310 280 306 280 296 C${276 + bulge * 0.3} 230 ${276 + bulge * 0.3} 140 286 70Z`} fill="url(#gk-muscle)" stroke="#6d1f1f" strokeWidth="1.5" />
    <path d={`M286 70 C${300 + bulge} 120 ${300 + bulge} 240 300 300 C292 310 280 306 280 296 C${276 + bulge * 0.3} 230 ${276 + bulge * 0.3} 140 286 70Z`} fill="url(#gk-muscle-fibres)" />
    {/* spinal cord stub and motor neuron */}
    <path d="M20 0 C40 30 40 90 30 130 L0 130 V0Z" fill="#fbf1dc" stroke="#b99a6a" strokeWidth="2" />
    <path d={smoothPath(MOTOR_PATH)} stroke="#9a6a35" strokeWidth="7" fill="none" strokeLinecap="round" />
    <path d={smoothPath(MOTOR_PATH)} stroke="#f0cf94" strokeWidth="4" fill="none" strokeLinecap="round" />
    <g {...hotspot(fire, 'Motor neuron: send an impulse')} onPointerDown={(e) => { e.preventDefault(); fire(); }} onClick={undefined}>
      <path d={smoothPath(MOTOR_PATH)} stroke="transparent" strokeWidth="40" fill="none" />
      <circle cx="70" cy="70" r="34" fill="#ffe27a" opacity=".35" className="gk-pulse" />
      <g transform="translate(70 70) scale(1.4) translate(-40 1)"><path d="M24 -6 C26 -18 44 -20 52 -10 C60 -2 58 10 50 16 C40 22 26 18 22 8 C20 2 22 -2 24 -6Z" fill="url(#gk-nerve)" stroke="#9a6a35" strokeWidth="1.6" /><ellipse cx="40" cy="-1" rx="6" ry="5" fill="url(#gk-nucleus)" /></g>
      <text x="70" y="124" textAnchor="middle" className="gk-scene-text">TAP</text>
    </g>
    {sparks.map((s, i) => { const [x, y] = pointAlong(MOTOR_PATH, s); return <Spark key={i} x={x} y={y} />; })}
    <path d="M290 196 C296 200 302 202 306 200" stroke="#f0cf94" strokeWidth="3" fill="none" />
    <circle cx="300" cy="200" r="5" fill="#ffe27a" stroke="#9a6a35" />
    {/* star target */}
    <g transform={`translate(${star[0]} ${star[1]})`} opacity={weight >= 3 ? 1 : 0.4}><path d="M0 -16 l4.6 9.4 10.4 1.5 -7.5 7.3 1.8 10.3 -9.3 -4.9 -9.3 4.9 1.8 -10.3 -7.5 -7.3 10.4 -1.5z" fill={goals.done.has('lift') ? '#f2b632' : '#fff'} stroke="#b4521f" strokeWidth="2" className={goals.done.has('lift') ? '' : 'gk-pulse'} /></g>
    {/* forearm, hand and weight */}
    <g transform={`rotate(${-theta} ${ELBOW2[0]} ${ELBOW2[1]})`}>
      <path d="M262 304 C330 300 450 306 520 312 L520 350 C450 356 330 362 262 360 C246 350 246 314 262 304Z" fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="2" filter="url(#gk-shadow)" />
      <Gloss d="M262 304 C330 300 450 306 520 312 L520 322 C450 318 330 316 262 320Z" />
      <path d="M518 308 C540 300 560 306 566 320 C570 334 562 352 540 356 L518 352Z" fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="2" />
      <g transform="translate(546 330)" filter="url(#gk-shadow)">
        <path d="M-5 -44 h10 v88 h-10z" fill="url(#gk-metal)" />
        <path d={`M-${10 + weight * 3} -${30 + weight * 2} h${20 + weight * 6} v18 h-${20 + weight * 6}z`} fill="#3f454b" />
        <path d={`M-${10 + weight * 3} ${12 + weight * 2} h${20 + weight * 6} v18 h-${20 + weight * 6}z`} fill="#3f454b" />
        <text x="0" y="6" textAnchor="middle" className="gk-scene-text cl-small" transform={`rotate(${theta})`}>{weight} kg</text>
      </g>
    </g>
    <PartLabel x={310} y={150} tx={380} ty={120} text="Muscle (biceps)" show={goals.done.has('impulse')} />
    <PartLabel x={300} y={200} tx={380} ty={210} text="Nerve ending on muscle" show={goals.done.has('impulse')} />
    {/* magnified muscle cell */}
    <path d="M310 170 L585 100 M310 170 L585 250" stroke="#2b2a26" strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="4 4" />
    <g>
      <circle cx="690" cy="175" r="128" fill="#fff6f1" stroke="#3b342a" strokeWidth="5" filter="url(#gk-shadow)" />
      <clipPath id="cl-cell-clip"><circle cx="690" cy="175" r="124" /></clipPath>
      <g clipPath="url(#cl-cell-clip)">
        <path d={`M${690 - half - 26} 96 C${690 - half - 40} 130 ${690 - half - 40} 220 ${690 - half - 26} 254 L${690 + half + 26} 254 C${690 + half + 40} 220 ${690 + half + 40} 130 ${690 + half + 26} 96Z`} fill="#f4b4a8" stroke="#b8413b" strokeWidth="2" />
        {[120, 150, 180, 210, 236].map((y, row) => <g key={y}>
          <path d={`M${690 - 44} ${y} H${690 + 44}`} stroke="#8a2522" strokeWidth="7" strokeLinecap="round" />
          {row < 4 && <><path d={`M${690 - half} ${y + 15} H${690 - half + 64}`} stroke="#e07a8a" strokeWidth="3" /><path d={`M${690 + half} ${y + 15} H${690 + half - 64}`} stroke="#e07a8a" strokeWidth="3" />
            <path d={`M${690 - half} ${y - 15} H${690 - half + 64}`} stroke="#e07a8a" strokeWidth="3" opacity={row ? 1 : 0} /><path d={`M${690 + half} ${y - 15} H${690 + half - 64}`} stroke="#e07a8a" strokeWidth="3" opacity={row ? 1 : 0} /></>}
        </g>)}
        <path d={`M${690 - half} 100 V250 M${690 + half} 100 V250`} stroke="#5a1d17" strokeWidth="4" />
      </g>
      <text x="690" y="290" textAnchor="middle" className="gk-scene-text">Cell length {Math.round(cell.length * 100)} %</text>
      <PartLabel x={690} y={150} tx={600} ty={70} text="Special proteins" show={goals.done.has('proteins')} anchor="end" />
    </g>
    <Meter x={600} y={336} width={180} value={act} good="high" label={`Impulses arriving · lift ${lift}°`} />
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* =====================================================================
   Sensitive plant (6.2, 6.2.1, Fig. 6.4)
   ===================================================================== */

const PINNA_ANGLES = [-52, -18, 16, 50];
const LEAFLET_PAIRS = 12;
const LEAFLET = 'M0 0 C4 -5 14 -6 21 -2 C23 0 21 2 15 3.5 C8 4.5 3 3 0 0Z';

// Touch timing for one compound leaf. Returns fold of each leaflet, droop of the leaf and water in its base cells.
function useMimosa(paused, { reopenAfter = 2600, reopenFor = 4200 } = {}) {
  const [touch, setTouch] = useState(null); // { pinna, index }
  const [t, setT] = useState(0);
  const base = touch ? touch.index * MIMOSA_SPREAD_MS + 200 : 0;
  const done = base + (LEAFLET_PAIRS - 1) * MIMOSA_SPREAD_MS + MIMOSA_FOLD_MS;
  const reopen = touch ? clamp((t - done - reopenAfter) / reopenFor, 0, 1) : 0;
  useGameLoop((dt) => setT((v) => v + dt * 1000), Boolean(touch) && !paused);
  const touchRef = useRef(null);
  useEffect(() => { if (touch && reopen >= 1) { touchRef.current = null; setTouch(null); } }, [touch, reopen]);
  const doTouch = useCallback((pinna, index) => {
    if (touchRef.current) return;
    touchRef.current = { pinna, index };
    // Reduced motion: jump straight to the folded state; the reopening still follows.
    setT(prefersReducedMotion() ? index * MIMOSA_SPREAD_MS + 200 + (LEAFLET_PAIRS - 1) * MIMOSA_SPREAD_MS + MIMOSA_FOLD_MS : 0);
    setTouch(touchRef.current);
  }, []);
  const fold = (pinna, j) => {
    if (!touch) return 0;
    const f = pinna === touch.pinna ? leafletFold(j, touch.index, t) : leafletFold(j, 0, t - base);
    return f * (1 - reopen);
  };
  const droop = touch ? clamp((t - base - 300) / 700, 0, 1) * (1 - reopen) : 0;
  const phase = !touch ? 'open' : reopen > 0 ? 'reopening' : t < done ? 'folding' : 'folded';
  return { touch, doTouch, fold, droop, water: motorCellWater(droop), phase, reopen, t };
}

function MimosaLeaf({ x, y, angle = -25, length = 150, pinnaLength = 190, scale = 1, mimosa, interactive = true, onBase, name = 'Leaflets' }) {
  const swing = (p) => { let s = 0; for (let j = 0; j < LEAFLET_PAIRS; j += 1) s += mimosa.fold(p, j); return s / LEAFLET_PAIRS; };
  const touchHandlers = (p, j) => (interactive ? {
    onPointerDown: (e) => { e.preventDefault(); mimosa.doTouch(p, j); },
    onPointerEnter: (e) => { if (e.buttons) mimosa.doTouch(p, j); },
    style: { cursor: 'pointer' },
  } : {});
  return <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${angle + mimosa.droop * 34})`}>
    <path d={`M0 0 C${length * 0.4} -6 ${length * 0.7} -4 ${length} 0`} stroke="#5c7d2e" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d={`M0 0 C${length * 0.4} -6 ${length * 0.7} -4 ${length} 0`} stroke="#9cc25a" strokeWidth="2" fill="none" strokeLinecap="round" />
    {PINNA_ANGLES.map((a, p) => {
      const s = swing(p);
      return <g key={p} transform={`translate(${length} 0) rotate(${a * (1 - 0.55 * s)})`} role={interactive ? 'button' : undefined} tabIndex={interactive ? 0 : undefined} aria-label={interactive ? `${name}, branch ${p + 1}: touch` : undefined}
        onKeyDown={interactive ? keyActivate(() => mimosa.doTouch(p, 6)) : undefined} onClick={interactive ? () => mimosa.doTouch(p, 6) : undefined}>
        <path d={`M0 0 L${pinnaLength} 0`} stroke="#5c7d2e" strokeWidth="2.5" />
        {Array.from({ length: LEAFLET_PAIRS }, (_, j) => {
          const pos = 14 + (j / (LEAFLET_PAIRS - 1)) * (pinnaLength - 20);
          const f = mimosa.fold(p, j);
          const open = 78 - 66 * f;
          const sz = 0.9 + 0.25 * Math.sin((j / LEAFLET_PAIRS) * Math.PI);
          return <g key={j} transform={`translate(${pos} 0)`} {...touchHandlers(p, j)}>
            <path d={LEAFLET} transform={`rotate(${-open}) scale(${sz})`} fill="url(#gk-leaf)" stroke="#2f6b2a" strokeWidth=".8" />
            <path d={LEAFLET} transform={`rotate(${open}) scale(${sz})`} fill="url(#gk-leaf)" stroke="#2f6b2a" strokeWidth=".8" />
            <circle r="9" fill="transparent" />
          </g>;
        })}
      </g>;
    })}
    {/* pulvinus: swollen leaf base */}
    <g {...(onBase ? hotspot(onBase, 'Swollen base of the leaf') : {})}>
      <path d="M-12 0 C-12 -9 10 -10 14 -3 C16 2 10 9 0 9 C-8 9 -12 5 -12 0Z" fill={mimosa.droop > 0.5 ? '#a8b860' : '#7fae45'} stroke="#3f6a26" strokeWidth="1.5" />
      {onBase && <circle r="20" fill="transparent" />}
    </g>
  </g>;
}

function MotorCells({ cx, cy, r = 100, water }) {
  const w = water / 100;
  const cells = [[-50, -40], [0, -48], [50, -40], [-62, 8], [-12, 2], [38, 8], [-40, 52], [12, 52], [62, 52]];
  return <g>
    <circle cx={cx} cy={cy} r={r} fill="#eef6e2" stroke="#3b342a" strokeWidth="5" filter="url(#gk-shadow)" />
    <clipPath id={`cl-mc-${cx}`}><circle cx={cx} cy={cy} r={r - 3} /></clipPath>
    <g clipPath={`url(#cl-mc-${cx})`}>
      {cells.map(([dx, dy], i) => {
        const k = 0.62 + 0.38 * w;
        return <g key={i} transform={`translate(${cx + dx} ${cy + dy})`}>
          <path d="M-22 -18 C-8 -26 12 -24 22 -16 C28 -4 28 10 20 20 C8 26 -10 26 -20 18 C-28 8 -28 -8 -22 -18Z" fill="#cfe3b9" stroke="#6f9a4f" strokeWidth="2" />
          <path transform={`scale(${k})`} d="M-18 -14 C-6 -20 10 -19 18 -12 C22 -2 22 8 16 15 C6 20 -8 20 -16 14 C-22 6 -22 -6 -18 -14Z" fill="#7cc4e6" opacity=".8" />
        </g>;
      })}
      {w < 0.95 && Array.from({ length: 6 }, (_, i) => <path key={i} transform={`translate(${cx - 70 + i * 28} ${cy + 80 - (1 - w) * 30})`} d="M0 -6 C3 -2 4 1 4 3 C4 6 -4 6 -4 3 C-4 1 -3 -2 0 -6Z" fill="#4c9cc4" opacity={(1 - w) * 2} />)}
    </g>
    <text x={cx} y={cy + r + 22} textAnchor="middle" className="gk-scene-text light">Water in base cells {water} %</text>
  </g>;
}

const MIMOSA_GOALS = [
  { id: 'touch', label: 'Touch a leaflet and watch the fold spread' },
  { id: 'base', label: 'While the leaf droops, tap its swollen base to look inside' },
  { id: 'reopen', label: 'Wait: the base cells refill with water and the leaf reopens' },
];

function MimosaLevel({ paused }) {
  const goals = useLevelGoals(MIMOSA_GOALS);
  const { feedback, show } = useFeedback();
  const leaf = useMimosa(paused);
  const small = useMimosa(paused);
  const [looking, setLooking] = useState(false);
  useEffect(() => { if (leaf.touch) goals.complete('touch'); }, [leaf.touch, goals]);
  const sawFold = useRef(false);
  useEffect(() => { if (leaf.phase === 'reopening' && looking) sawFold.current = true; if (sawFold.current && leaf.phase === 'open') goals.complete('reopen'); }, [leaf.phase, looking, goals]);
  const onBase = () => {
    if (leaf.droop > 0.3) { setLooking(true); goals.complete('base'); show('Base cells lose water and shrink: the leaf droops', { x: 560, y: 120, tone: 'good', ms: 3400 }); }
    else show('Touch the leaflets first, then look here', { x: 300, y: 190, tone: 'bad' });
  };
  return <GameStage chapter={CHAPTER} title="Touch-me-not" theme="plant" instruction="Touch or swipe across the leaflets of the chhui-mui."
    goals={MIMOSA_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Touch → message passes cell to cell → base cells lose water → leaflets fold (no growth, no muscle)">
    <defs><radialGradient id="cl-dark-garden" cx="40%" cy="40%" r="80%"><stop offset="0" stopColor="#2f4a2a" /><stop offset="1" stopColor="#0f1d10" /></radialGradient></defs>
    <rect width="840" height="470" fill="url(#cl-dark-garden)" />
    {[[620, 80, 90], [90, 60, 70], [760, 420, 80], [420, 40, 60]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#4a6e38" opacity=".35" filter="url(#gk-soft)" />)}
    <path d="M90 470 C88 400 92 330 98 250 C102 180 108 110 116 40" stroke="#6b5a2e" strokeWidth="9" fill="none" strokeLinecap="round" />
    <path d="M90 470 C88 400 92 330 98 250 C102 180 108 110 116 40" stroke="#a08850" strokeWidth="3" fill="none" strokeLinecap="round" />
    <MimosaLeaf x={110} y={110} angle={-150} length={40} pinnaLength={80} mimosa={small} scale={0.8} name="Top leaf" />
    <MimosaLeaf x={97} y={250} angle={-18} length={150} pinnaLength={210} mimosa={leaf} onBase={onBase} scale={1.15} />
    {!looking && <g transform="translate(97 250)" pointerEvents="none"><circle r="28" fill="none" stroke="#ffe27a" strokeWidth="3" strokeDasharray="5 5" className="gk-pulse" /></g>}
    <PartLabel x={97} y={250} tx={30} ty={360} text="Leaf base (swollen)" show={looking} />
    {looking && <><path d="M110 255 L610 330" stroke="#ffe27a" strokeOpacity=".5" strokeDasharray="5 5" /><MotorCells cx={710} cy={330} r={95} water={leaf.water} /></>}
    <text x="830" y="30" textAnchor="end" className="gk-scene-text light cl-small">Reopening sped up · {leaf.phase === 'open' ? 'leaf open' : leaf.phase}</text>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* =====================================================================
   Coordination in plants: two kinds of movement + plant hormones (6.2)
   ===================================================================== */

function Pot({ x, y, w = 90, h = 70, color = '#c9673a' }) {
  return <g filter="url(#gk-shadow)">
    <path d={`M${x - w / 2} ${y} H${x + w / 2} L${x + w / 2 - 10} ${y + h} H${x - w / 2 + 10}Z`} fill={color} stroke="#7d3b1f" strokeWidth="2" />
    <path d={`M${x - w / 2 - 6} ${y - 12} H${x + w / 2 + 6} V${y + 4} H${x - w / 2 - 6}Z`} fill="#d8794a" stroke="#7d3b1f" strokeWidth="2" />
    <path d={`M${x - w / 2} ${y - 10} C${x - 20} ${y - 18} ${x + 20} ${y - 18} ${x + w / 2} ${y - 10}`} fill="url(#gk-soil)" />
    <Gloss d={`M${x - w / 2 + 4} ${y + 4} H${x - w / 2 + 18} L${x - w / 2 + 22} ${y + h - 4} H${x - w / 2 + 12}Z`} />
  </g>;
}

function Seedling({ x, y, height, bend, dull = false }) {
  const rad = (bend * Math.PI) / 180;
  const tip = [x + height * Math.sin(rad), y - height * Math.cos(rad)];
  const d = `M${x} ${y} Q${x} ${y - height * 0.62} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`;
  return <g>
    <path d={d} stroke="#3f7d34" strokeWidth="7" fill="none" strokeLinecap="round" />
    <path d={d} stroke={dull ? '#9fb27a' : '#7fbf5a'} strokeWidth="3" fill="none" strokeLinecap="round" />
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${bend})`}>
      <path d="M0 0 C-10 -6 -26 -6 -30 2 C-22 8 -8 6 0 0Z" fill={dull ? 'url(#gk-leaf-pale)' : 'url(#gk-leaf)'} stroke="#2f6b2a" />
      <path d="M0 0 C10 -6 26 -6 30 2 C22 8 8 6 0 0Z" fill={dull ? 'url(#gk-leaf-pale)' : 'url(#gk-leaf)'} stroke="#2f6b2a" />
      <path d="M0 0 C-2 -8 2 -14 0 -18" stroke="#3f7d34" strokeWidth="2.5" fill="none" />
    </g>
  </g>;
}

// Drag around the wheel to make days pass. Click adds one day.
function DayWheel({ cx, cy, days, onDays }) {
  const last = useRef(null);
  const angle = (days % 1) * 360;
  const { dragProps } = useSvgDrag({
    onStart: (p) => { last.current = Math.atan2(p.y - cy, p.x - cx); },
    onDrag: (p) => { const a = Math.atan2(p.y - cy, p.x - cx); let d = a - last.current; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last.current = a; if (d > 0) onDays(d / (2 * Math.PI)); },
  });
  const kx = cx + 44 * Math.cos(((angle - 90) * Math.PI) / 180); const ky = cy + 44 * Math.sin(((angle - 90) * Math.PI) / 180);
  return <g>
    <circle cx={cx} cy={cy} r="56" fill="#fffaf0" stroke="#57503f" strokeWidth="3" filter="url(#gk-shadow)" />
    <path d={`M${cx - 56} ${cy} A56 56 0 0 1 ${cx + 56} ${cy}Z`} fill="#fff1b8" /><path d={`M${cx - 56} ${cy} A56 56 0 0 0 ${cx + 56} ${cy}Z`} fill="#3a4a7a" />
    <circle cx={cx} cy={cy - 28} r="10" fill="#ffd34d" /><path d={`M${cx - 6} ${cy + 22} a10 10 0 1 0 12 12 a8 8 0 1 1 -12 -12z`} fill="#f4f0d8" />
    <text x={cx} y={cy + 6} textAnchor="middle" className="gk-scene-text" style={{ fontSize: 15 }}>Day {Math.floor(days)}</text>
    <g {...dragProps} role="button" tabIndex={0} aria-label={`Day ${Math.floor(days)}. Drag round the wheel, or press Enter, to pass a day`} onKeyDown={keyActivate(() => onDays(1))} onClick={() => onDays(0)}>
      <circle cx={cx} cy={cy} r="58" fill="transparent" />
      <circle cx={kx} cy={ky} r="11" fill="#e0703c" stroke="#fff" strokeWidth="3" className="gk-pulse" />
    </g>
    <text x={cx} y={cy + 76} textAnchor="middle" className="gk-scene-text cl-small">spin to pass days</text>
  </g>;
}

function SprayBottle({ label = 'Abscisic acid', color = '#d98a3a' }) {
  return <g filter="url(#gk-shadow)">
    <path d="M-14 -10 H14 V36 C14 42 -14 42 -14 36Z" fill={color} fillOpacity=".85" stroke="#6b4a20" strokeWidth="2" />
    <path d="M-8 -22 H8 V-10 H-8Z M8 -20 H22 V-14 H8Z" fill="#57503f" />
    <path d="M-10 0 H10 V22 H-10Z" fill="#fffaf0" opacity=".85" aria-label={label} /><path d="M-6 8 h12 M-6 13 h8" stroke="#a87d3c" strokeWidth="1.5" />
    <Gloss d="M-12 -8 H-4 V34 H-12Z" />
  </g>;
}

const MOVE_GOALS = [
  { id: 'quick', label: 'Touch the chhui-mui: it moves at once, with no growth' },
  { id: 'bend', label: 'Spin the day wheel: seedling A bends towards the light' },
  { id: 'stopped', label: 'Spray seedling B so it cannot grow, then pass days: does it bend?' },
];

function TwoMovements({ paused, nav }) {
  const goals = useLevelGoals(MOVE_GOALS);
  const { feedback, show } = useFeedback();
  const mimosa = useMimosa(paused, { reopenAfter: 1500, reopenFor: 3000 });
  const [days, setDays] = useState(0);
  const [sprayedAt, setSprayedAt] = useState(null);
  const spray = useFloating();
  useEffect(() => { if (mimosa.touch) goals.complete('quick'); }, [mimosa.touch, goals]);
  useEffect(() => {
    if (days >= 3) goals.complete('bend');
    if (sprayedAt !== null && days - sprayedAt >= 2) { goals.complete('stopped'); }
  }, [days, sprayedAt, goals]);
  const addDays = (d) => setDays((v) => Math.min(8, v + d));
  const bDays = sprayedAt ?? days;
  const applySpray = (p) => {
    if (inRect(p, { x: 560, y: 160, w: 120, h: 230 })) { if (sprayedAt === null) { setSprayedAt(days); show('Seedling B can no longer grow', { x: 620, y: 140, tone: 'good' }); } }
    else if (inRect(p, { x: 400, y: 160, w: 150, h: 230 })) show('Keep A growing: spray seedling B', { x: 470, y: 140, tone: 'bad' });
    else if (p.x < 380) show('Chhui-mui folds without growing anyway', { x: 200, y: 120, tone: 'bad' });
  };
  const so = spray.offset('spray');
  return <GameStage {...nav} chapter={CHAPTER} title="Two ways plants move" theme="plant" instruction="Touch the chhui-mui. Spin the day wheel to let the seedlings grow."
    goals={MOVE_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Chhui-mui: quick, no growth · Seedling: slow, caused by growth">
    <RoomBackdrop windowX={650} table={400} />
    <path d="M650 60 L520 400 L840 400 L840 60Z" fill="#fff3b0" opacity=".25" />
    <path d="M650 70 L470 160 M650 140 L470 230 M650 210 L470 300" stroke="#ffd34d" strokeWidth="3" opacity=".6" strokeDasharray="10 8" />
    {/* chhui-mui */}
    <Pot x={150} y={330} />
    <path d="M150 320 C148 270 150 220 154 170" stroke="#6b5a2e" strokeWidth="6" fill="none" strokeLinecap="round" />
    <g transform="translate(152 200)"><MimosaLeaf x={0} y={0} angle={-30} length={60} pinnaLength={110} mimosa={mimosa} scale={0.9} /></g>
    <g transform="translate(150 260)"><MimosaLeaf x={0} y={0} angle={-150} length={40} pinnaLength={80} mimosa={mimosa} scale={0.8} interactive={false} /></g>
    <text x="150" y="425" textAnchor="middle" className="gk-scene-text">Chhui-mui</text>
    {/* seedlings */}
    <Pot x={470} y={340} w={80} h={56} /><Pot x={620} y={340} w={80} h={56} />
    <Seedling x={470} y={330} height={60 + 12 * days} bend={55 * seedlingBend(days)} />
    <Seedling x={620} y={330} height={60 + 12 * bDays} bend={55 * seedlingBend(bDays)} dull={sprayedAt !== null} />
    <text x="470" y="425" textAnchor="middle" className="gk-scene-text">A</text><text x="620" y="425" textAnchor="middle" className="gk-scene-text">B{sprayedAt !== null ? ' (not growing)' : ''}</text>
    <DayWheel cx={545} cy={92} days={days} onDays={addDays} />
    <Draggable label="Abscisic acid spray: drag onto seedling B to stop its growth" x={770 + so.dx} y={330 + so.dy}
      onDragStart={(p) => spray.begin('spray', p)} onDragMove={(p) => spray.move(p)} onDrop={(p) => { spray.end(); applySpray(p); }} onTap={() => applySpray({ x: 620, y: 250 })}>
      <circle r="40" fill="transparent" /><SprayBottle />
    </Draggable>
    <text x="770" y="388" textAnchor="middle" className="gk-scene-text cl-small">Abscisic acid</text>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

const HORMONE_GOALS = [
  { id: 'auxin', label: 'Auxin: cells at the shoot tip grow longer' },
  { id: 'gibberellin', label: 'Gibberellins: the stem grows' },
  { id: 'cytokinin', label: 'Cytokinins: cells divide fast in the fruit' },
  { id: 'abscisic', label: 'Abscisic acid: growth stops, leaves wilt' },
];
const DROPPER_COLORS = { auxin: '#e0a52c', gibberellin: '#5fa37a', cytokinin: '#c77dba', abscisic: '#c0603a' };
const PLANT_ZONES = { tip: { x: 330, y: 70, r: 34 }, fruit: { x: 420, y: 250, r: 38 }, leaf: { x: 230, y: 210, r: 46 }, stem: { x: 330, y: 260, w: 30 } };

function PlantHormones({ nav }) {
  const goals = useLevelGoals(HORMONE_GOALS);
  const { feedback, show } = useFeedback();
  const [applied, setApplied] = useState({});
  const drop = useFloating();
  const partAt = (p) => {
    if (inCircle(p, PLANT_ZONES.tip, 38)) return 'tip';
    if (inCircle(p, PLANT_ZONES.fruit, 42)) return 'fruit';
    if (inCircle(p, PLANT_ZONES.leaf, 50) || inCircle(p, { x: 430, y: 160 }, 46)) return 'leaf';
    if (Math.abs(p.x - 330) < 26 && p.y > 90 && p.y < 380) return 'stem';
    return null;
  };
  const apply = (id, part, at) => {
    if (!part) return;
    const v = plantHormoneVerdict(id, part);
    if (v.correct) { setApplied((a) => ({ ...a, [id]: true })); goals.complete(id); show(v.reason, { x: at.x, y: at.y - 40, tone: 'good' }); }
    else show(v.reason, { x: at.x, y: at.y - 40, tone: 'bad', ms: 3000 });
  };
  const stemTop = 90 - (applied.gibberellin ? 30 : 0) * (applied.abscisic ? 0.4 : 1);
  const wilt = applied.abscisic ? 1 : 0;
  return <GameStage {...nav} chapter={CHAPTER} title="Plant hormones" theme="plant" instruction="Drag each hormone dropper onto the part of the plant where it acts."
    goals={HORMONE_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Hormones are made away from where they act and diffuse there">
    <GardenBackdrop ground={390} />
    {/* tomato plant */}
    <path d={`M330 392 C326 320 334 240 330 ${stemTop}`} stroke="#3f7d34" strokeWidth={applied.gibberellin ? 12 : 10} fill="none" strokeLinecap="round" />
    <path d={`M330 392 C326 320 334 240 330 ${stemTop}`} stroke="#7fbf5a" strokeWidth="4" fill="none" strokeLinecap="round" />
    {[[230, 210, -1], [430, 160, 1], [250, 300, -1], [420, 320, 1]].map(([lx, ly, side], i) => <g key={i} transform={`translate(${lx} ${ly}) rotate(${wilt * side * 35} ${side < 0 ? 80 : -80} 0)`}>
      <path d={`M${side < 0 ? 80 : -80} 0 C${side * -30} -30 ${side * -10} -40 ${side * 50} -10 C${side * 20} 30 ${side * -40} 20 ${side < 0 ? 80 : -80} 0Z`} fill={wilt ? 'url(#gk-leaf-pale)' : 'url(#gk-leaf)'} stroke="#2f6b2a" strokeWidth="1.5" filter="url(#gk-shadow)" />
      <path d={`M${side < 0 ? 80 : -80} 0 C${side * 10} -10 ${side * 30} -12 ${side * 50} -10`} stroke="#2f6b2a" strokeWidth="1.2" fill="none" />
    </g>)}
    <path d="M330 250 C360 240 390 236 404 240" stroke="#3f7d34" strokeWidth="4" fill="none" />
    <g filter="url(#gk-shadow)"><path d="M420 214 C448 214 460 236 458 256 C456 280 436 290 418 290 C396 290 382 274 384 252 C386 230 400 214 420 214Z" fill="#e0443a" stroke="#9a2a22" strokeWidth="2" />
      <path d="M408 216 l12 -8 l10 8 l-10 -2z" fill="#3f7d34" /><Gloss d="M400 230 C408 220 420 218 428 222 C418 228 410 236 404 248Z" /></g>
    <path d={`M330 ${stemTop} C322 ${stemTop - 10} 324 ${stemTop - 22} 330 ${stemTop - 28} C336 ${stemTop - 22} 338 ${stemTop - 10} 330 ${stemTop}Z`} fill="#9cd06a" stroke="#3f7d34" />
    {/* hormone effects (magnified) */}
    {applied.auxin && <g transform={`translate(210 ${stemTop - 10})`}><circle r="44" fill="#f4fbea" stroke="#3b342a" strokeWidth="3" />{[-24, -8, 8, 24].map((dx) => <path key={dx} d={`M${dx - 6} -30 h12 v60 h-12z`} fill="#cfe3b9" stroke="#6f9a4f" />)}<text y="60" textAnchor="middle" className="gk-scene-text cl-small">longer cells</text></g>}
    {applied.cytokinin && <g transform="translate(540 250)"><circle r="46" fill="#fff0ee" stroke="#3b342a" strokeWidth="3" />{Array.from({ length: 16 }, (_, k) => <circle key={k} cx={-24 + (k % 4) * 16} cy={-24 + Math.floor(k / 4) * 16} r="7" fill="#f7b3aa" stroke="#b8413b" />)}<text y="64" textAnchor="middle" className="gk-scene-text cl-small">many new cells</text></g>}
    <PartLabel x={330} y={stemTop - 14} tx={360} ty={stemTop - 30} text="Shoot tip" show={Boolean(applied.auxin)} />
    <PartLabel x={332} y={330} tx={370} ty={360} text="Stem" show={Boolean(applied.gibberellin)} />
    {/* dropper rack */}
    <path d="M600 120 H820 V380 H600Z" fill="#fffaf0" opacity=".55" stroke="#c9b9a0" />
    {PLANT_HORMONES.map((h, i) => {
      const o = drop.offset(h.id); const hx = 640 + (i % 2) * 120; const hy = 170 + Math.floor(i / 2) * 120;
      return <g key={h.id}><Draggable x={hx + o.dx} y={hy + o.dy} label={`${h.name} dropper: drag onto the plant`} onDragStart={(p) => drop.begin(h.id, p)} onDragMove={(p) => drop.move(p)} onDrop={(p) => { drop.end(); apply(h.id, partAt(p), p); }} onTap={() => show('Drag the dropper onto the plant', { x: hx, y: hy - 50 })}>
        <circle r="36" fill="transparent" />
        <g filter="url(#gk-shadow)"><path d="M-8 -34 C-8 -44 8 -44 8 -34 V-22 H-8Z" fill="#2b2a26" /><path d="M-10 -22 H10 V18 L2 34 H-2 L-10 18Z" fill="url(#gk-glass)" stroke="#57503f" strokeWidth="1.5" /><path d="M-8 -2 H8 V18 L2 30 H-2 L-8 18Z" fill={DROPPER_COLORS[h.id]} opacity={applied[h.id] ? 0.35 : 0.9} /></g>
        {applied[h.id] && <path d="M14 -20 l6 6 l12 -14" stroke="#3f8f5a" strokeWidth="4" fill="none" />}
      </Draggable><text x={hx} y={hy + 54} textAnchor="middle" className="gk-scene-text cl-small">{h.name}</text></g>;
    })}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* =====================================================================
   Level: Tropism garden (6.2.2, Activity 6.2, Figs 6.5 and 6.6)
   ===================================================================== */

const GROW = { segmentsPerDay: 2, turnPerSegment: 11, segmentLength: 9 };
const DAYS_PER_SECOND = 1.1;

// Grows organs while `growing`. step(organs, segmentDays) returns the new organs.
function useGrowth(initial, growing, paused, step, maxDays = 12) {
  const [state, setState] = useState(() => ({ organs: initial, days: 0, acc: 0 }));
  useGameLoop((dt) => setState((s) => {
    if (s.days >= maxDays) return s;
    let { organs, acc } = s; const dd = dt * DAYS_PER_SECOND;
    acc += dd * GROW.segmentsPerDay;
    while (acc >= 1) { organs = step(organs, 1 / GROW.segmentsPerDay); acc -= 1; }
    return { organs, acc, days: Math.min(maxDays, s.days + dd) };
  }), growing && !paused);
  return [state, setState];
}

function OrganPath({ organ, kind, width = 6 }) {
  const d = smoothPath(organ.points);
  if (kind === 'root') return <g><path d={d} stroke="#a8875a" strokeWidth={width} fill="none" strokeLinecap="round" /><path d={d} stroke="#f1e3c2" strokeWidth={width * 0.45} fill="none" strokeLinecap="round" />
    {organ.points.filter((_, i) => i > 2 && i % 3 === 0).map(([x, y], i) => <path key={i} d={`M${x} ${y} l${i % 2 ? 7 : -7} 5`} stroke="#c9ad80" strokeWidth="1.4" />)}</g>;
  const tip = organ.points[organ.points.length - 1];
  return <g><path d={d} stroke="#3f7d34" strokeWidth={width} fill="none" strokeLinecap="round" /><path d={d} stroke="#8fcf6a" strokeWidth={width * 0.4} fill="none" strokeLinecap="round" />
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${organ.tipAngle})`}>
      <path d="M0 0 C-8 -6 -20 -6 -24 0 C-18 6 -6 5 0 0Z" fill="url(#gk-leaf)" stroke="#2f6b2a" /><path d="M0 0 C8 -6 20 -6 24 0 C18 6 6 5 0 0Z" fill="url(#gk-leaf)" stroke="#2f6b2a" />
    </g></g>;
}

function GrowButtons({ growing, setGrowing, onReset, canGrow = true }) {
  return <>
    <button type="button" className="gk-btn" onClick={() => setGrowing(!growing)} disabled={!canGrow && !growing}>{growing ? 'Pause' : 'Grow'}</button>
    <button type="button" className="gk-btn secondary" onClick={onReset}>Start again</button>
  </>;
}

const SEED = [380, 236];
const LIGHT_GOALS = [
  { id: 'bend', label: 'Put the lamp to one side and grow: shoot bends to light, root away' },
  { id: 'turn', label: 'Tap the flask to turn it round: shoots now face away from light' },
  { id: 'newgrowth', label: 'Grow again: new growth bends back; old parts stay put' },
];
const freshSeedling = (origin) => ({ shoot: extendOrgan({ points: [origin], tipAngle: 0 }, 0, 2, GROW), root: extendOrgan({ points: [origin], tipAngle: 180 }, 180, 2, GROW) });

function LightLevel({ paused, nav }) {
  const goals = useLevelGoals(LIGHT_GOALS);
  const { feedback, show } = useFeedback();
  const [lamp, setLamp] = useState(75);
  const [growing, setGrowing] = useState(false);
  const [turned, setTurned] = useState(0);
  const sinceTurn = useRef(null);
  const target = useRef(tropismTargets('light', { lightAngle: lamp }));
  target.current = tropismTargets('light', { lightAngle: lamp });
  const [g, setG] = useGrowth(freshSeedling(SEED), growing, paused, (o, d) => ({ shoot: extendOrgan(o.shoot, target.current.shoot, d, GROW), root: extendOrgan(o.root, target.current.root, d, GROW) }), 14);
  const { shoot, root } = g.organs;
  const off = (a, b) => Math.abs(normaliseAngle(a - b));
  useEffect(() => {
    if (Math.abs(lamp) >= 40 && off(shoot.tipAngle, lamp) < 30 && off(root.tipAngle, lamp) > 120 && g.days > 1) goals.complete('bend');
    if (turned && sinceTurn.current !== null && g.days - sinceTurn.current >= 1.5 && off(shoot.tipAngle, lamp) < 30) { goals.complete('newgrowth'); }
  }, [g.days, lamp, shoot.tipAngle, root.tipAngle, turned, goals]);
  useEffect(() => { if (g.days >= 14 && growing) setGrowing(false); }, [g.days, growing]);
  const turnFlask = () => {
    setG((s) => ({ ...s, organs: { shoot: mirrorOrgan(s.organs.shoot, SEED[0]), root: mirrorOrgan(s.organs.root, SEED[0]) } }));
    setTurned((v) => v + 1); sinceTurn.current = g.days;
    if (goals.done.has('bend')) { goals.complete('turn'); show('Turned: the shoot now points away from the light', { x: SEED[0], y: 40, tone: 'good' }); }
    else show('Grow it towards the light first', { x: SEED[0], y: 40 });
  };
  const R = 200; const la = (lamp * Math.PI) / 180; const lx = SEED[0] + R * Math.sin(la); const ly = SEED[1] - R * Math.cos(la);
  const lampDrag = useSvgDrag({ onDrag: (p) => { const a = (Math.atan2(p.x - SEED[0], -(p.y - SEED[1])) * 180) / Math.PI; setLamp(Math.round(clamp(a, -115, 115))); } });
  const tip = shoot.points[shoot.points.length - 1];
  const share = auxinShadedShare(lamp, shoot.tipAngle);
  const ta = (shoot.tipAngle * Math.PI) / 180;
  const u = [Math.sin(ta), -Math.cos(ta)]; // shoot direction
  const nR = [Math.cos(ta), Math.sin(ta)]; // right-hand side of the shoot
  const lightDir = [Math.sin(la), -Math.cos(la)];
  const shade = nR[0] * lightDir[0] + nR[1] * lightDir[1] > 0 ? [-nR[0], -nR[1]] : nR;
  return <GameStage {...nav} chapter={CHAPTER} title="Bending to the light" theme="plant" instruction="Drag the lamp around the flask, then press Grow."
    goals={LIGHT_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Auxin collects on the shaded side → those cells grow longer → shoot bends to light"
    footer={<GrowButtons growing={growing} setGrowing={setGrowing} onReset={() => { setGrowing(false); setTurned(0); sinceTurn.current = null; setG({ organs: freshSeedling(SEED), days: 0, acc: 0 }); }} />}>
    <defs><radialGradient id="cl-beam" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform={`translate(${lx} ${ly}) scale(320)`}><stop offset="0" stopColor="#fff3b0" stopOpacity=".75" /><stop offset="1" stopColor="#fff3b0" stopOpacity="0" /></radialGradient></defs>
    <rect width="840" height="470" fill="#3d3a4a" />
    <path d="M0 420 H840 V470 H0Z" fill="#6b5236" />
    <circle cx={lx} cy={ly} r="320" fill="url(#cl-beam)" />
    {/* flask */}
    <g {...hotspot(turnFlask, 'Conical flask: turn it round')}>
      <path d="M356 214 V250 C356 262 300 360 296 404 C294 416 300 420 312 420 H448 C460 420 466 416 464 404 C460 360 404 262 404 250 V214Z" fill="url(#gk-glass)" stroke="#9fc3d1" strokeWidth="3" />
      <path d="M352 268 C330 310 304 370 302 404 C302 412 306 414 314 414 H446 C454 414 458 412 458 404 C456 370 430 310 408 268Z" fill="url(#gk-water)" opacity=".7" />
      <path d="M346 208 H414 V218 H346Z" fill="#c9cdd2" stroke="#6c757d" />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${350 + i * 10} 208 v10`} stroke="#6c757d" />)}
      <path d={`M${turned % 2 ? 420 : 318} 360 h22 v26 h-22z`} fill="#fffaf0" stroke="#c9b9a0" transform={turned % 2 ? 'translate(0 0)' : ''} />
    </g>
    <ellipse cx={SEED[0] - 10} cy={SEED[1] - 26} rx="11" ry="7" fill="#c9a26a" stroke="#7d5a30" />
    <ellipse cx={SEED[0] + 12} cy={SEED[1] - 26} rx="10" ry="7" fill="#c9a26a" stroke="#7d5a30" />
    <g transform="translate(0 -26)"><OrganPath organ={root} kind="root" /><OrganPath organ={shoot} kind="shoot" /></g>
    {share > 0.52 && <g transform="translate(0 -26)" pointerEvents="none">{Array.from({ length: Math.round((share - 0.5) * 34) }, (_, k) => { const back = 4 + (k % 5) * 7; const side = 4 + (k % 2) * 3.5; return <circle key={k} cx={tip[0] - u[0] * back + shade[0] * side} cy={tip[1] - u[1] * back + shade[1] * side} r="2.6" fill="#ff8a3d" stroke="#a84a10" strokeWidth=".6" />; })}</g>}
    <PartLabel x={tip[0] + shade[0] * 8} y={tip[1] - 26 + shade[1] * 8} tx={tip[0] + shade[0] * 70} ty={tip[1] - 26 + shade[1] * 40 + 30} text="Auxin (shaded side)" show={share > 0.6 && g.days > 1} anchor={shade[0] > 0 ? 'start' : 'end'} />
    {/* lamp */}
    <g {...lampDrag.dragProps} role="slider" tabIndex={0} aria-label="Lamp direction" aria-valuenow={lamp} aria-valuemin={-115} aria-valuemax={115}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') setLamp((v) => Math.max(-115, v - 10)); if (e.key === 'ArrowRight') setLamp((v) => Math.min(115, v + 10)); }}>
      <g transform={`translate(${lx} ${ly}) rotate(${lamp + 180})`} filter="url(#gk-shadow)">
        <circle r="34" fill="transparent" />
        <path d="M-22 -8 C-22 -30 22 -30 22 -8 L30 14 H-30Z" fill="#3f8f7a" stroke="#22574a" strokeWidth="2" />
        <path d="M-16 14 C-16 30 16 30 16 14Z" fill="#fff6c4" filter="url(#gk-glow)" />
      </g>
    </g>
    <text x="14" y="26" className="gk-scene-text light">Day {Math.floor(g.days)}{turned ? ' · flask turned' : ''}</text>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

const POT_C = [380, 300];
const GRAVITY_GOALS = [
  { id: 'tip', label: 'Drag the pot rim to lay the pot on its side' },
  { id: 'grow', label: 'Grow: the shoot turns up and the root turns down' },
  { id: 'upside', label: 'Turn the pot upside down and grow again' },
];
const rotPoint = ([x, y], deg, [cx, cy]) => { const r = (deg * Math.PI) / 180; return [cx + (x - cx) * Math.cos(r) - (y - cy) * Math.sin(r), cy + (x - cx) * Math.sin(r) + (y - cy) * Math.cos(r)]; };

function GravityLevel({ paused, nav }) {
  const goals = useLevelGoals(GRAVITY_GOALS);
  const { feedback, show } = useFeedback();
  const [tilt, setTilt] = useState(0);
  const [preview, setPreview] = useState(null);
  const [growing, setGrowing] = useState(false);
  const lastTurn = useRef({ tilt: 0, days: 0 });
  const origin = [POT_C[0], POT_C[1] - 22];
  const init = () => ({ shoot: extendOrgan({ points: [origin], tipAngle: 0 }, 0, 4, GROW), root: extendOrgan({ points: [origin], tipAngle: 180 }, 180, 3, GROW) });
  const [g, setG] = useGrowth(init(), growing, paused, (o, d) => ({ shoot: extendOrgan(o.shoot, 0, d, GROW), root: extendOrgan(o.root, 180, d, GROW) }), 16);
  const { shoot, root } = g.organs;
  const off = (a, b) => Math.abs(normaliseAngle(a - b));
  useEffect(() => {
    const t = Math.abs(normaliseAngle(tilt));
    if (t >= 60) goals.complete('tip');
    const grown = g.days - lastTurn.current.days >= 1.5;
    if (t >= 60 && grown && off(shoot.tipAngle, 0) < 25 && off(root.tipAngle, 180) < 25) goals.complete('grow');
    if (t >= 150 && grown && off(shoot.tipAngle, 0) < 30 && off(root.tipAngle, 180) < 30) goals.complete('upside');
  }, [g.days, tilt, shoot.tipAngle, root.tipAngle, goals]);
  useEffect(() => { if (g.days >= 16 && growing) setGrowing(false); }, [g.days, growing]);
  const angleAt = (p) => (Math.atan2(p.x - POT_C[0], -(p.y - POT_C[1])) * 180) / Math.PI;
  const grab = useRef(0);
  const rim = useSvgDrag({
    onStart: (p) => { grab.current = angleAt(p) - tilt; },
    onDrag: (p) => setPreview(Math.round((angleAt(p) - grab.current) / 15) * 15),
    onDrop: () => { if (preview !== null) commit(preview); setPreview(null); },
  });
  const commit = (next) => {
    const delta = normaliseAngle(next - tilt);
    if (!delta) return;
    setG((s) => ({ ...s, organs: { shoot: rotateOrgan(s.organs.shoot, delta, POT_C), root: rotateOrgan(s.organs.root, delta, POT_C) } }));
    setTilt(normaliseAngle(next)); lastTurn.current = { tilt: next, days: g.days };
    show(`Pot turned ${Math.abs(Math.round(normaliseAngle(next)))}°`, { x: POT_C[0], y: 60 });
  };
  const shown = preview ?? tilt;
  const extra = normaliseAngle(shown - tilt);
  const rimPt = rotPoint([POT_C[0] + 70, POT_C[1] - 50], shown, POT_C);
  return <GameStage {...nav} chapter={CHAPTER} title="Up and down" theme="plant" instruction="Drag the orange knob on the pot rim to turn the pot. Then press Grow."
    goals={GRAVITY_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Geotropism: root grows down with gravity, shoot grows up, away from the earth"
    footer={<GrowButtons growing={growing} setGrowing={setGrowing} onReset={() => { setGrowing(false); setTilt(0); lastTurn.current = { tilt: 0, days: 0 }; setG({ organs: init(), days: 0, acc: 0 }); }} />}>
    <GardenBackdrop ground={430} />
    <path d="M0 430 H840" stroke="#5a3a24" strokeWidth="2" />
    <path d="M760 160 v240 m-14 -24 l14 24 l14 -24" stroke="#4a6fa5" strokeWidth="5" fill="none" strokeLinecap="round" />
    <text x="760" y="146" textAnchor="middle" className="gk-scene-text cl-small">pull of earth</text>
    <g transform={`rotate(${shown} ${POT_C[0]} ${POT_C[1]})`}>
      <path d={`M${POT_C[0] - 60} ${POT_C[1] - 30} H${POT_C[0] + 60} L${POT_C[0] + 46} ${POT_C[1] + 60} H${POT_C[0] - 46}Z`} fill="#c9673a" stroke="#7d3b1f" strokeWidth="2" filter="url(#gk-shadow)" />
      <path d={`M${POT_C[0] - 68} ${POT_C[1] - 44} H${POT_C[0] + 68} V${POT_C[1] - 26} H${POT_C[0] - 68}Z`} fill="#d8794a" stroke="#7d3b1f" strokeWidth="2" />
      <path d={`M${POT_C[0] - 58} ${POT_C[1] - 26} H${POT_C[0] + 58} L${POT_C[0] + 46} ${POT_C[1] + 54} H${POT_C[0] - 46}Z`} fill="url(#gk-soil)" opacity=".9" />
      <Gloss d={`M${POT_C[0] - 54} ${POT_C[1] - 22} H${POT_C[0] - 40} L${POT_C[0] - 34} ${POT_C[1] + 54} H${POT_C[0] - 44}Z`} />
    </g>
    <g transform={extra ? `rotate(${extra} ${POT_C[0]} ${POT_C[1]})` : undefined}><OrganPath organ={root} kind="root" /><OrganPath organ={shoot} kind="shoot" /></g>
    <PartLabel x={shoot.points.at(-1)[0]} y={shoot.points.at(-1)[1]} tx={shoot.points.at(-1)[0] + 40} ty={shoot.points.at(-1)[1] - 20} text="Shoot: negatively geotropic" show={goals.done.has('grow')} />
    <PartLabel x={root.points.at(-1)[0]} y={root.points.at(-1)[1]} tx={root.points.at(-1)[0] - 40} ty={root.points.at(-1)[1] + 30} text="Root: positively geotropic" show={goals.done.has('grow')} anchor="end" />
    <g {...rim.dragProps} role="slider" tabIndex={0} aria-label="Pot angle" aria-valuenow={tilt} onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'Enter') commit(tilt + 45); if (e.key === 'ArrowLeft') commit(tilt - 45); }}>
      <circle cx={rimPt[0]} cy={rimPt[1]} r="22" fill="transparent" />
      <circle cx={rimPt[0]} cy={rimPt[1]} r="12" fill="#e0703c" stroke="#fff" strokeWidth="3" className="gk-pulse" />
    </g>
    <text x="14" y="26" className="gk-scene-text">Day {Math.floor(g.days)} · pot at {Math.abs(Math.round(shown))}°</text>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

const W_SEED = [420, 150];
const WATER_SPOTS = { left: { x: 220, y: 340 }, right: { x: 620, y: 340 } };
const WATER_GOALS = [
  { id: 'water', label: 'Drag the watering can over the soil on one side' },
  { id: 'reach', label: 'Grow: the root reaches the wet soil' },
  { id: 'other', label: 'Water the other side and make new root growth reach it' },
];

function WaterLevel({ paused, nav }) {
  const goals = useLevelGoals(WATER_GOALS);
  const { feedback, show } = useFeedback();
  const [wet, setWet] = useState(null);
  const [growing, setGrowing] = useState(false);
  const reached = useRef(new Set());
  const can = useFloating();
  const sideRef = useRef(0); sideRef.current = wet === 'left' ? -1 : wet === 'right' ? 1 : 0;
  const init = () => ({ shoot: extendOrgan({ points: [W_SEED], tipAngle: 0 }, 0, 3, GROW), root: extendOrgan({ points: [W_SEED], tipAngle: 180 }, 180, 3, GROW) });
  const [g, setG] = useGrowth(init(), growing, paused, (o, d) => {
    const t = sideRef.current ? tropismTargets('water', { waterSide: sideRef.current }) : tropismTargets('gravity');
    return { shoot: o.shoot.points.length > 16 ? o.shoot : extendOrgan(o.shoot, t.shoot, d, GROW), root: extendOrgan(o.root, t.root, d, GROW) };
  }, 20);
  const root = g.organs.root; const shoot = g.organs.shoot; const rtip = root.points.at(-1);
  useEffect(() => {
    if (wet && inCircle({ x: rtip[0], y: rtip[1] }, WATER_SPOTS[wet], 70) && !reached.current.has(wet)) {
      reached.current.add(wet); goals.complete(reached.current.size >= 2 ? 'other' : 'reach'); if (reached.current.size >= 2) goals.complete('reach');
      show('Root reached the water: hydrotropism', { x: WATER_SPOTS[wet].x, y: WATER_SPOTS[wet].y - 90, tone: 'good' }); setGrowing(false);
    }
  }, [rtip, wet, goals, show]);
  useEffect(() => { if (g.days >= 20 && growing) setGrowing(false); }, [g.days, growing]);
  const pour = (p) => {
    const side = p.x < W_SEED[0] ? 'left' : 'right';
    if (p.y > 330) { show('Hold the can above the soil', { x: p.x, y: 120 }); return; }
    setWet(side); goals.complete('water');
  };
  const o = can.offset('can');
  return <GameStage {...nav} chapter={CHAPTER} title="Roots find water" theme="plant" instruction="Drag the watering can over one side, then press Grow."
    goals={WATER_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Hydrotropism: roots grow towards water"
    footer={<GrowButtons growing={growing} setGrowing={setGrowing} canGrow={Boolean(wet)} onReset={() => { setGrowing(false); setWet(null); reached.current = new Set(); setG({ organs: init(), days: 0, acc: 0 }); }} />}>
    <GardenBackdrop ground={150} />
    {wet && <g pointerEvents="none"><defs><radialGradient id="cl-wet" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#3f6f9a" stopOpacity=".75" /><stop offset="1" stopColor="#3f6f9a" stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={WATER_SPOTS[wet].x} cy={WATER_SPOTS[wet].y} rx="110" ry="80" fill="url(#cl-wet)" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} transform={`translate(${WATER_SPOTS[wet].x - 60 + i * 17} ${WATER_SPOTS[wet].y - 20 + (i % 3) * 18})`} d="M0 -6 C3 -2 4 1 4 3 C4 6 -4 6 -4 3 C-4 1 -3 -2 0 -6Z" fill="#a9dcef" />)}</g>}
    <OrganPath organ={root} kind="root" /><OrganPath organ={shoot} kind="shoot" />
    <ellipse cx={W_SEED[0]} cy={W_SEED[1]} rx="12" ry="8" fill="#c9a26a" stroke="#7d5a30" />
    <PartLabel x={rtip[0]} y={rtip[1]} tx={rtip[0] + (wet === 'left' ? -50 : 50)} ty={rtip[1] + 40} text="Root tip" show={g.days > 0.5} anchor={wet === 'left' ? 'end' : 'start'} />
    <Draggable label="Watering can: drag over the soil on one side" x={720 + o.dx} y={70 + o.dy} onDragStart={(p) => can.begin('can', p)} onDragMove={(p) => can.move(p)} onDrop={(p) => { can.end(); pour(p); }} onTap={() => pour({ x: wet === 'right' ? 200 : 640, y: 100 })}>
      <circle r="40" fill="transparent" />
      <g filter="url(#gk-shadow)"><path d="M-26 -14 H18 V22 C18 28 -26 28 -26 22Z" fill="#4f8fbf" stroke="#2d5a7a" strokeWidth="2" /><path d="M18 -6 L44 -24 L48 -20 L22 6Z" fill="#4f8fbf" stroke="#2d5a7a" strokeWidth="2" /><path d="M-26 -8 C-44 -8 -44 16 -26 16" fill="none" stroke="#2d5a7a" strokeWidth="4" /><Gloss d="M-22 -10 H-12 V22 H-22Z" /></g>
      {can.floating && <g fill="#a9dcef">{[0, 1, 2].map((i) => <circle key={i} cx={48 + i * 4} cy={-14 + i * 12} r="3" />)}</g>}
    </Draggable>
    <text x="14" y="26" className="gk-scene-text">Day {Math.floor(g.days)}</text>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

const NODE = [220, 210];
const TENDRIL_GOALS = [
  { id: 'place', label: 'Stand the stick where the growing tendril can touch it' },
  { id: 'coil', label: 'Grow: the tendril coils round the stick' },
];

function TendrilLevel({ paused, nav }) {
  const goals = useLevelGoals(TENDRIL_GOALS);
  const { feedback, show } = useFeedback();
  const [stickX, setStickX] = useState(640);
  const [days, setDays] = useState(0);
  const [contactDay, setContactDay] = useState(null);
  const [growing, setGrowing] = useState(false);
  useGameLoop((dt) => setDays((d) => Math.min(10, d + dt * DAYS_PER_SECOND)), growing && !paused);
  const length = Math.min(330, 50 + 34 * days);
  const tipX = NODE[0] + length * 0.97;
  useEffect(() => {
    if (contactDay === null && stickX > NODE[0] + 30 && tipX >= stickX - 18) { setContactDay(days); goals.complete('place'); show('Touch! The side touching the stick grows slower', { x: Math.min(stickX, 560), y: 70, tone: 'good', ms: 3400 }); }
  }, [tipX, stickX, contactDay, days, goals, show]);
  const curl = contactDay !== null ? tendrilCurl(days - contactDay) : { turns: 0 };
  useEffect(() => { if (curl.turns >= 1.5) { goals.complete('coil'); setGrowing(false); } }, [curl.turns, goals]);
  useEffect(() => { if (days >= 10) setGrowing(false); }, [days]);
  const stick = useSvgDrag({ disabled: contactDay !== null, onDrag: (p) => setStickX(Math.round(clamp(p.x, 300, 780))) });
  const wave = Math.sin(days * 3) * 6;
  let tendril;
  if (contactDay === null) {
    tendril = `M${NODE[0]} ${NODE[1]} C${NODE[0] + length * 0.3} ${NODE[1] - 20 + wave} ${NODE[0] + length * 0.7} ${NODE[1] + 10 - wave} ${tipX - 10} ${NODE[1] - 6 + wave} c6 -2 10 -10 4 -12 c-5 -1 -6 5 -2 6`;
  } else {
    const reach = stickX - 10;
    const pts = [];
    const n = Math.max(1, Math.round(curl.turns * 30));
    for (let k = 0; k <= n; k += 1) { const a = (k / 30) * Math.PI * 2; pts.push([stickX - 12 * Math.cos(a), NODE[1] - 6 - k * 1.6]); }
    tendril = `M${NODE[0]} ${NODE[1]} C${NODE[0] + 80} ${NODE[1] - 20} ${reach - 80} ${NODE[1]} ${reach} ${NODE[1] - 6} ${toPath(pts).replace('M', 'L')}`;
  }
  return <GameStage {...nav} chapter={CHAPTER} title="Tendril climber" theme="plant" instruction="Drag the bamboo stick close to the pea plant, then press Grow."
    goals={TENDRIL_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Part of the tendril touching the support grows slower than the far side → it coils"
    footer={<GrowButtons growing={growing} setGrowing={setGrowing} onReset={() => { setGrowing(false); setDays(0); setContactDay(null); setStickX(640); }} />}>
    <GardenBackdrop ground={400} />
    <Pot x={180} y={360} w={100} h={60} />
    <path d="M180 352 C176 300 186 260 200 230 C212 200 214 160 210 90" stroke="#4f8a3a" strokeWidth="7" fill="none" strokeLinecap="round" />
    {[[200, 290, -1], [208, 160, 1], [196, 230, -1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y})`}><path d={`M0 0 C${s * 20} -18 ${s * 50} -16 ${s * 60} 0 C${s * 50} 14 ${s * 20} 14 0 0Z`} fill="url(#gk-leaf)" stroke="#2f6b2a" /><path d={`M0 0 C${s * 22} 8 ${s * 46} 10 ${s * 58} 22 C${s * 44} 30 ${s * 18} 22 0 0Z`} fill="url(#gk-leaf)" stroke="#2f6b2a" /></g>)}
    <path d={tendril} stroke="#3f7d34" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    <path d={tendril} stroke="#a9d98a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <g {...stick.dragProps} role="slider" tabIndex={0} aria-label="Bamboo stick position" aria-valuenow={stickX} onKeyDown={(e) => { if (contactDay !== null) return; if (e.key === 'ArrowLeft') setStickX((x) => Math.max(300, x - 20)); if (e.key === 'ArrowRight') setStickX((x) => Math.min(780, x + 20)); }}>
      <path d={`M${stickX - 22} 40 H${stickX + 22} V400 H${stickX - 22}Z`} fill="transparent" />
      <path d={`M${stickX - 7} 50 H${stickX + 7} V405 H${stickX - 7}Z`} fill="#d8b46a" stroke="#8a6a2a" strokeWidth="2" filter="url(#gk-shadow)" />
      {[110, 200, 290, 370].map((y) => <path key={y} d={`M${stickX - 8} ${y} h16`} stroke="#8a6a2a" strokeWidth="3" />)}
    </g>
    {contactDay !== null && <><PartLabel x={stickX - 10} y={NODE[1] - 10} tx={stickX + 40} ty={NODE[1] + 60} text="Touching side grows slower" /><PartLabel x={stickX + 12} y={NODE[1] - 30} tx={stickX + 40} ty={NODE[1] - 80} text="Far side grows faster" /></>}
    <PartLabel x={tipX} y={NODE[1] - 6} tx={tipX} ty={NODE[1] + 50} text="Tendril" show={contactDay === null && days > 0.3} anchor="middle" />
    <text x="14" y="26" className="gk-scene-text">Day {Math.floor(days)}{contactDay !== null ? ` · coils ${curl.turns.toFixed(1)}` : ''}</text>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

const STIGMA = { x: 420, y: 110 };
const POLLEN_GOALS = [
  { id: 'pollinate', label: 'Drag a pollen grain onto the sticky stigma' },
  { id: 'reach', label: 'Grow: the pollen tube grows towards the ovule' },
];
const TUBE = bezierPoints([[[420, 112], [418, 180], [422, 250], [420, 300]], [[420, 300], [420, 330], [432, 352], [446, 362]]]);

function PollenLevel({ paused, nav }) {
  const goals = useLevelGoals(POLLEN_GOALS);
  const { feedback, show } = useFeedback();
  const [landed, setLanded] = useState(false);
  const [days, setDays] = useState(0);
  const [growing, setGrowing] = useState(false);
  const grain = useFloating();
  useGameLoop((dt) => setDays((d) => Math.min(4, d + dt * DAYS_PER_SECOND)), growing && landed && !paused);
  const progress = pollenTubeProgress(days);
  useEffect(() => { if (progress >= 1) { goals.complete('reach'); setGrowing(false); } }, [progress, goals]);
  const drop = (p) => {
    if (inCircle(p, STIGMA, 30)) { setLanded(true); goals.complete('pollinate'); show('Pollen on the stigma', { x: STIGMA.x, y: 60, tone: 'good' }); }
    else show('Pollen must land on the stigma', { x: p.x, y: p.y - 40, tone: 'bad' });
  };
  const o = grain.offset('grain');
  const tube = TUBE.slice(0, Math.max(1, Math.round(progress * (TUBE.length - 1)) + 1));
  return <GameStage {...nav} chapter={CHAPTER} title="Pollen tube" theme="plant" instruction="Drag a yellow pollen grain from an anther onto the stigma, then press Grow."
    goals={POLLEN_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Chemotropism: the pollen tube grows towards chemicals from the ovule"
    footer={<GrowButtons growing={growing} setGrowing={setGrowing} canGrow={landed} onReset={() => { setGrowing(false); setDays(0); setLanded(false); }} />}>
    <GardenBackdrop ground={440} />
    {/* flower section */}
    <g filter="url(#gk-shadow)">
      <path d="M420 400 C410 420 404 440 402 470 H438 C436 440 430 420 420 400Z" fill="url(#gk-stem)" />
      <path d="M380 380 C340 370 300 330 290 280 C320 300 360 330 396 352Z M460 380 C500 370 540 330 550 280 C520 300 480 330 444 352Z" fill="url(#gk-leaf)" stroke="#2f6b2a" />
      <path d="M396 360 C340 330 270 250 260 150 C300 170 360 230 404 320Z" fill="url(#gk-petal)" stroke="#b44a6a" strokeWidth="2" />
      <path d="M444 360 C500 330 570 250 580 150 C540 170 480 230 436 320Z" fill="url(#gk-petal)" stroke="#b44a6a" strokeWidth="2" />
      <path d="M392 300 C386 340 394 380 420 392 C446 380 454 340 448 300 C440 290 400 290 392 300Z" fill="#a8d08a" stroke="#4f8a3a" strokeWidth="2" />
      <path d="M412 300 C410 240 412 170 414 120 H426 C428 170 430 240 428 300Z" fill="#c8e6a8" stroke="#4f8a3a" strokeWidth="1.5" />
      <path d="M400 112 C404 96 436 96 440 112 C436 122 404 122 400 112Z" fill="#e8c060" stroke="#a8802a" strokeWidth="2" />
      {[[402, 344], [438, 344], [446, 364], [420, 372]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="7" ry="9" fill={i === 2 ? '#f7e3b0' : '#efe0c0'} stroke="#a88a4a" strokeWidth="1.5" />)}
      {[[-1, 340], [1, 340]].map(([s, x]) => <g key={s}><path d={`M${420 + s * 20} 340 C${420 + s * 40} 280 ${420 + s * 60} 220 ${420 + s * 70} 180`} stroke="#d8c890" strokeWidth="3" fill="none" /><path d={`M${420 + s * 70 - 10} 180 C${420 + s * 70 - 12} 160 ${420 + s * 70 + 12} 160 ${420 + s * 70 + 10} 180 C${420 + s * 70 + 12} 196 ${420 + s * 70 - 12} 196 ${420 + s * 70 - 10} 180Z`} fill="#e9b949" stroke="#a8802a" strokeWidth="1.5" /></g>)}
    </g>
    {tube.length > 1 && <path d={toPath(tube)} stroke="#f0b41e" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
    {[[350, 174], [356, 186], [484, 174], [490, 188]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="url(#gk-pollen)" pointerEvents="none" />)}
    {!landed && <Draggable label="Pollen grain: drag onto the stigma" x={490 + o.dx} y={176 + o.dy} onDragStart={(p) => grain.begin('grain', p)} onDragMove={(p) => grain.move(p)} onDrop={(p) => { grain.end(); drop(p); }} onTap={() => drop(STIGMA)} className="gk-pulse">
      <circle r="18" fill="transparent" /><circle r="8" fill="url(#gk-pollen)" stroke="#a8802a" strokeWidth="1.5" /><circle r="14" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="3 3" /></Draggable>}
    {landed && <circle cx={STIGMA.x + 4} cy={STIGMA.y - 4} r="7" fill="url(#gk-pollen)" stroke="#a8802a" />}
    <PartLabel x={440} y={110} tx={500} ty={90} text="Stigma" show={landed || grain.floating !== null} />
    <PartLabel x={428} y={220} tx={500} ty={240} text="Style" show={landed} />
    <PartLabel x={446} y={364} tx={520} ty={400} text="Ovule" show={landed} />
    <PartLabel x={490} y={180} tx={560} ty={150} text="Anther" show={!landed} />
    {landed && progress > 0 && progress < 1 && <PartLabel x={tube.at(-1)[0]} y={tube.at(-1)[1]} tx={330} ty={tube.at(-1)[1]} text="Pollen tube" anchor="end" />}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* =====================================================================
   Level: Hormones in animals (6.3, Fig. 6.7, Table 6.1)
   ===================================================================== */

const BODY_PATH = 'M0 12 C26 12 42 34 42 62 C42 90 28 106 17 112 V132 C17 140 30 146 60 152 C86 158 98 176 102 210 L118 330 C120 344 104 348 100 336 L82 228 C80 270 78 300 80 340 C82 372 84 410 82 470 H12 L0 446 L-12 470 H-82 C-84 410 -82 372 -80 340 C-78 300 -80 270 -82 228 L-100 336 C-104 348 -120 344 -118 330 L-102 210 C-98 176 -86 158 -60 152 C-30 146 -17 140 -17 132 V112 C-28 106 -42 90 -42 62 C-42 34 -26 12 0 12Z';
const GLAND_AT = { hypothalamus: [0, 62], pituitary: [0, 78], thyroid: [0, 128], adrenal: [40, 272], pancreas: [2, 302], testes: [0, 444], ovaries: [32, 410] };

function GlandShape({ id, sex, lit, swelling = 0 }) {
  const glow = lit ? 'url(#gk-glow)' : undefined;
  const g = {
    hypothalamus: <path d="M-7 62 C-7 56 7 56 7 62 C7 67 -7 67 -7 62Z" fill="#f08a6a" stroke="#8a3a2a" />,
    pituitary: <path d="M-5 74 C-5 70 5 70 5 75 C5 81 -5 82 -5 76Z" fill="#e0603a" stroke="#8a3a2a" />,
    thyroid: <g transform={`translate(0 128) scale(${1 + swelling * 0.9}) translate(0 -128)`}><path d="M-15 124 C-15 114 -4 116 0 123 C4 116 15 114 15 124 C15 136 6 138 0 131 C-6 138 -15 136 -15 124Z" fill="#c0504a" stroke="#6d1f1f" strokeWidth="1.2" /></g>,
    adrenal: <g>{[-1, 1].map((s) => <g key={s}><path d={`M${s * 40 - 13} 300 C${s * 40 - 16} 286 ${s * 40 + 16} 286 ${s * 40 + 13} 300 C${s * 40 + 16} 316 ${s * 40 + 6} 324 ${s * 40} 322 C${s * 40 - 8} 324 ${s * 40 - 16} 316 ${s * 40 - 13} 300Z`} fill="#9a3030" stroke="#5a1a1a" /><path d={`M${s * 40 - 12} 282 C${s * 40 - 6} 268 ${s * 40 + 6} 266 ${s * 40 + 12} 280 C${s * 40 + 6} 286 ${s * 40 - 6} 288 ${s * 40 - 12} 282Z`} fill="#f0a040" stroke="#8a5a1a" /></g>)}</g>,
    pancreas: <path d="M-30 304 C-20 292 18 292 36 296 C42 300 38 308 28 308 C8 310 -16 314 -30 310 C-34 308 -34 306 -30 304Z" fill="#f2b65a" stroke="#9a6a1a" strokeWidth="1.2" />,
    testes: <g><path d="M-14 438 C-14 430 -4 430 -3 438 C-2 448 -14 450 -14 438Z M3 438 C4 430 14 430 14 438 C14 450 2 448 3 438Z" fill="#e0b070" stroke="#8a5a1a" /></g>,
    ovaries: <g><path d="M-16 404 C-10 396 10 396 16 404 C12 414 -12 414 -16 404Z M0 412 V424" fill="#e06a7a" stroke="#8a2a3a" /><path d="M-16 404 C-24 398 -30 402 -32 410 M16 404 C24 398 30 402 32 410" stroke="#e06a7a" strokeWidth="2.5" fill="none" /><ellipse cx="-34" cy="412" rx="6" ry="4.5" fill="#f2a6b0" stroke="#8a2a3a" /><ellipse cx="34" cy="412" rx="6" ry="4.5" fill="#f2a6b0" stroke="#8a2a3a" /></g>,
  }[id];
  if ((id === 'testes' && sex !== 'male') || (id === 'ovaries' && sex !== 'female')) return null;
  return <g filter={glow} opacity={lit ? 1 : 0.92}>{g}</g>;
}

// A front-view body (Fig. 6.7). children are drawn in body coordinates (x centred on 0).
function Body({ x = 260, y = 0, scale = 1, sex = 'male', organs = {}, glands = {}, lit = {}, swelling = 0, onGland, children, skin = 'url(#gk-flesh)' }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d={BODY_PATH} fill={skin} stroke="#a5604f" strokeWidth={2 / scale} filter="url(#gk-shadow)" />
    <path d={BODY_PATH} fill="#fff" opacity=".18" />
    <Gloss d="M-20 30 C-10 18 14 16 24 26 C10 28 -4 36 -12 50Z" />
    {sex === 'female' && <path d="M-80 470 C-60 440 -40 420 -30 400 M80 470 C60 440 40 420 30 400" stroke="#c9806a" strokeWidth="1.5" fill="none" opacity=".4" />}
    {swelling > 0.05 && <path d={`M-17 116 C${-17 - swelling * 18} 126 ${-17 - swelling * 16} 142 -10 146 H10 C${17 + swelling * 16} 142 ${17 + swelling * 18} 126 17 116Z`} fill="url(#gk-flesh)" stroke="#a5604f" strokeWidth="1.5" />}
    {!organs.brain && <path d={sex === 'female' ? 'M-42 66 C-48 20 -20 6 0 6 C24 6 48 20 42 70 C40 92 46 108 54 120 C40 118 34 104 34 88 C34 60 30 34 0 32 C-30 34 -34 60 -34 88 C-34 104 -40 118 -54 120 C-46 108 -40 92 -42 66Z' : 'M-41 58 C-44 24 -20 8 0 8 C22 8 44 22 41 58 C38 44 30 34 0 32 C-30 34 -38 44 -41 58Z'} fill="#4a3426" />}
    <g pointerEvents="none"><ellipse cx="-15" cy="70" rx="3.6" ry="4.4" fill="#2b2a26" /><ellipse cx="15" cy="70" rx="3.6" ry="4.4" fill="#2b2a26" /><circle cx="-14" cy="68.5" r="1.2" fill="#fff" /><circle cx="16" cy="68.5" r="1.2" fill="#fff" />
      <path d="M-22 60 C-18 57 -12 57 -8 59 M8 59 C12 57 18 57 22 60" stroke="#4a3426" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d={organs.scared ? 'M-8 96 C-6 90 6 90 8 96 C6 99 -6 99 -8 96Z' : 'M-9 92 C-4 97 4 97 9 92'} stroke="#8a3a2a" strokeWidth="2" fill={organs.scared ? '#5a1a1a' : 'none'} strokeLinecap="round" />
      <ellipse cx="-24" cy="86" rx="6" ry="3.5" fill="#f08a80" opacity=".35" /><ellipse cx="24" cy="86" rx="6" ry="3.5" fill="#f08a80" opacity=".35" /></g>
    {organs.brain && <path d="M-30 50 C-34 26 34 22 32 48 C30 60 -28 62 -30 50Z" fill="url(#gk-brain)" stroke="#b97a76" opacity=".85" />}
    {organs.lungs && <g opacity=".75" transform={organs.breath ? `translate(0 200) scale(${organs.breath}) translate(0 -200)` : undefined}><path d="M-12 170 C-40 168 -56 200 -54 240 C-52 256 -24 256 -12 246Z" fill="#f2b7c0" stroke="#b06070" /><path d="M12 170 C40 168 56 200 54 240 C52 256 24 256 12 246Z" fill="#f2b7c0" stroke="#b06070" /></g>}
    {organs.heart && <g transform={`translate(-6 214) scale(${organs.beat ?? 1})`}><path d="M0 14 C-22 0 -22 -18 -10 -20 C-4 -21 0 -16 0 -12 C0 -16 4 -21 10 -20 C22 -18 22 0 0 14Z" fill="url(#gk-heart-o2)" stroke="#6d1f1f" strokeWidth="1.5" /></g>}
    {organs.gut && <g opacity={organs.gutOpacity ?? 0.85}><path d="M-6 250 C20 244 40 254 36 270 C32 284 6 282 -4 276 C-14 270 -18 256 -6 250Z" fill="#e8a0a0" stroke="#a05050" /><path d="M-40 330 C-20 320 20 320 40 330 C46 350 30 370 0 372 C-30 370 -46 350 -40 330Z" fill="#f0b8a8" stroke="#a06050" /><path d="M-28 340 C-10 334 10 334 28 340 M-30 354 C-10 348 10 348 30 354" stroke="#c08070" fill="none" /></g>}
    {organs.kidneys && !glands.adrenal && null}
    {organs.muscles && <g opacity={organs.muscleOpacity ?? 0.6}>{[-1, 1].map((s) => <path key={s} d={`M${s * 30} 390 C${s * 50} 400 ${s * 56} 440 ${s * 50} 470 H${s * 22} C${s * 18} 440 ${s * 20} 410 ${s * 30} 390Z`} fill="url(#gk-muscle)" />)}</g>}
    {Object.keys(GLAND_AT).filter((id) => glands[id]).map((id) => <g key={id} {...(onGland ? hotspot(() => onGland(id), glandById(id).name) : {})}><GlandShape id={id} sex={sex} lit={lit[id]} swelling={id === 'thyroid' ? swelling : 0} />
      {onGland && <circle cx={GLAND_AT[id][0] * (id === 'adrenal' || id === 'ovaries' ? 0 : 1)} cy={GLAND_AT[id][1]} r={id === 'adrenal' || id === 'ovaries' ? 0 : 12} fill="transparent" />}
      {onGland && (id === 'adrenal' || id === 'ovaries') && [-1, 1].map((s) => <circle key={s} cx={s * GLAND_AT[id][0]} cy={GLAND_AT[id][1]} r="14" fill="transparent" />)}</g>)}
    {children}
  </g>;
}

const ALL_GLANDS = { hypothalamus: true, pituitary: true, thyroid: true, adrenal: true, pancreas: true, testes: true, ovaries: true };
function glandAtPoint(p, bx, sex, scale = 1) {
  let best = null; let bestD = 30;
  Object.entries(GLAND_AT).forEach(([id, [gx, gy]]) => {
    if ((id === 'testes' && sex !== 'male') || (id === 'ovaries' && sex !== 'female')) return;
    const xs = id === 'adrenal' || id === 'ovaries' ? [-gx, gx] : [gx];
    xs.forEach((x) => { const d = Math.hypot(p.x - (bx + x * scale), p.y - gy * scale); const lim = id === 'hypothalamus' || id === 'pituitary' ? 10 : 30; if (d < lim + 4 && d < bestD) { best = id; bestD = d; } });
  });
  return best;
}

const HORMONE_HINT = {
  'Releasing hormones': 'They act on the pituitary, just below them',
  'Growth hormone': 'Look just below the hypothalamus',
  Thyroxin: 'This gland sits in the neck',
  Adrenaline: 'These glands sit on top of the kidneys',
  Insulin: 'This gland lies below the stomach',
  Testosterone: 'Made in the testes: switch to the male body',
  Oestrogen: 'Made in the ovaries: switch to the female body',
};
const GLAND_GOALS = [
  { id: 'brain', label: 'Hypothalamus and pituitary: releasing and growth hormones' },
  { id: 'neck', label: 'Thyroid and adrenal glands: thyroxin and adrenaline' },
  { id: 'pancreas', label: 'Pancreas: insulin' },
  { id: 'sex', label: 'Testosterone and oestrogen: use both bodies' },
];
const GLAND_GOAL_SETS = { brain: ['hypothalamus', 'pituitary'], neck: ['thyroid', 'adrenal'], pancreas: ['pancreas'], sex: ['testes', 'ovaries'] };
const BX = 310;

function GlandMatch({ nav }) {
  const goals = useLevelGoals(GLAND_GOALS);
  const { feedback, show } = useFeedback();
  const [sex, setSex] = useState('male');
  const [matched, setMatched] = useState({});
  const [hover, setHover] = useState(null);
  const tags = useFloating();
  const drop = (hormone, p) => {
    const gland = glandAtPoint(p, BX, sex);
    if (!gland) return;
    if (hormoneMatches(hormone, gland)) {
      const next = { ...matched, [gland]: true }; setMatched(next);
      show(`${glandById(gland).name}: ${hormone}`, { x: p.x, y: p.y - 36, tone: 'good' });
      Object.entries(GLAND_GOAL_SETS).forEach(([goal, ids]) => { if (ids.every((id) => next[id])) goals.complete(goal); });
    } else show(HORMONE_HINT[hormone], { x: p.x, y: p.y - 36, tone: 'bad', ms: 3000 });
  };
  const hormones = GLANDS.map((g) => ({ id: g.id, hormone: g.hormone }));
  const labelPos = { hypothalamus: [-125, 40], pituitary: [-125, 96], thyroid: [-125, 150], adrenal: [-125, 250], pancreas: [-125, 330], testes: [-125, 440], ovaries: [-125, 400] };
  return <GameStage {...nav} chapter={CHAPTER} title="Gland finder" theme="body" instruction="Drag each hormone label onto the gland that makes it. Switch body below."
    goals={GLAND_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Endocrine gland → hormone into the blood → target organs"
    tray={<><ToolTile label="Male body" active={sex === 'male'} onUse={() => setSex('male')} icon={<svg viewBox="-120 0 240 470"><path d={BODY_PATH} fill="#e3907e" /></svg>} />
      <ToolTile label="Female body" active={sex === 'female'} onUse={() => setSex('female')} icon={<svg viewBox="-120 0 240 470"><path d={BODY_PATH} fill="#e39bb0" /></svg>} /></>}>
    <TissueBackdrop tint="#f7e6dc" />
    <Body x={BX} sex={sex} organs={{ brain: true }} glands={ALL_GLANDS} lit={matched} onGland={(id) => setHover(id)} />
    {Object.keys(GLAND_AT).map((id) => { const [gx, gy] = GLAND_AT[id]; const [dx, dy] = labelPos[id]; const showIt = (matched[id] || hover === id) && !((id === 'testes' && sex !== 'male') || (id === 'ovaries' && sex !== 'female'));
      return <PartLabel key={id} x={BX + gx} y={gy} tx={BX + dx} ty={dy} text={matched[id] ? `${glandById(id).name} · ${glandById(id).hormone}` : glandById(id).name} show={showIt} anchor={dx < 0 ? 'end' : 'start'} />; })}
    <path d="M540 0 H840 V470 H540Z" fill="#3b342a" opacity=".9" />
    <text x="690" y="30" textAnchor="middle" className="gk-scene-text light cl-small">Hormones</text>
    {hormones.map(({ id, hormone }, i) => {
      if (matched[id]) return null;
      const o = tags.offset(id); const x = 560; const y = 50 + i * 56;
      return <Draggable key={id} x={x + o.dx} y={y + o.dy} label={`${hormone}: drag onto its gland`} onDragStart={(p) => tags.begin(id, p)} onDragMove={(p) => tags.move(p)} onDrop={(p) => { tags.end(); drop(hormone, p); }} onTap={() => show('Drag the label onto a gland', { x: 690, y: y - 10 })}>
        <path d="M20 0 H240 a20 20 0 0 1 0 40 H20 a20 20 0 0 1 0 -40z" fill="#fffaf0" stroke="#e0703c" strokeWidth="2.5" filter="url(#gk-shadow)" />
        <circle cx="20" cy="20" r="8" fill="#e0703c" />
        <text x="40" y="26" className="cl-card-text">{hormone}</text>
      </Draggable>;
    })}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

// Shared blood-sugar engine: simulated minutes advance 6 per real second.
const SIM_MIN_PER_S = 6;
function useSugar(capacity, paused) {
  const [s, setS] = useState(() => ({ ...fastingState(capacity), min: 0, mealAt: null, history: [] }));
  useGameLoop((dt) => setS((cur) => {
    let { sugar, insulin, min, history } = cur; const steps = dt * SIM_MIN_PER_S; let acc = cur.acc ?? 0; acc += steps;
    while (acc >= 1) { const st = bloodSugarStep({ sugar, insulin }, { capacity, mealInput: mealInput(cur.mealAt == null ? null : min - cur.mealAt) }); sugar = st.sugar; insulin = st.insulin; min += 1; acc -= 1; if (min % 3 === 0) history = [...history.slice(-79), sugar]; }
    return { ...cur, sugar, insulin, min, acc, history };
  }), !paused);
  return [s, setS];
}

function Glucometer({ x, y, sugar, history }) {
  const inBand = sugar >= SUGAR_BAND.low && sugar <= SUGAR_BAND.high;
  const yOf = (v) => 120 - ((clamp(v, 40, 240) - 40) / 200) * 90;
  return <g transform={`translate(${x} ${y})`} filter="url(#gk-shadow)">
    <path d="M0 14 C0 4 4 0 14 0 H196 C206 0 210 4 210 14 V176 C210 186 206 190 196 190 H14 C4 190 0 186 0 176Z" fill="#3b4a5a" stroke="#1f2a36" strokeWidth="2" />
    <path d="M12 14 H198 V132 H12Z" fill="#cfe8d8" />
    <path d={`M12 ${yOf(SUGAR_BAND.high)} H198 V${yOf(SUGAR_BAND.low)} H12Z`} fill="#8fd0a0" opacity=".55" />
    {history.length > 1 && <path d={toPath(history.map((v, i) => [12 + (i / 79) * 186, yOf(v)]))} stroke="#1f4a2a" strokeWidth="2" fill="none" />}
    <text x="105" y="166" textAnchor="middle" style={{ font: '900 26px Nunito, system-ui, sans-serif', fill: inBand ? '#9ff0b8' : '#ff9a8a' }}>{Math.round(sugar)} mg/dL</text>
    <text x="105" y="184" textAnchor="middle" style={{ font: '700 10px system-ui', fill: '#c9d6e2' }}>blood sugar · green band = healthy</text>
  </g>;
}

function Food({ kind = 'meal' }) {
  return <g filter="url(#gk-shadow)">
    <ellipse cx="0" cy="8" rx="44" ry="14" fill="#f4f4f0" stroke="#bdb8a8" strokeWidth="2" />
    <path d="M-30 2 C-26 -14 -6 -16 0 -4 C4 -16 26 -16 30 0 C20 8 -20 8 -30 2Z" fill="#e8c27a" stroke="#a87d3c" />
    <path d="M-16 -2 C-10 -8 0 -8 4 -2" stroke="#c89a4a" fill="none" />
    {kind === 'salt' && null}
  </g>;
}

function MealDrag({ x, y, onEat, label = 'Plate of food: drag to the mouth' }) {
  const f = useFloating(); const o = f.offset('food');
  return <Draggable label={label} x={x + o.dx} y={y + o.dy} onDragStart={(p) => f.begin('food', p)} onDragMove={(p) => f.move(p)} onDrop={(p) => { f.end(); onEat(p); }} onTap={() => onEat(null)}>
    <circle r="40" fill="transparent" /><Food />
  </Draggable>;
}

// Insulin (blue) and sugar (amber) dots inside a blood vessel running down the arm.
function VesselDots({ sugar, insulin, t }) {
  const nS = Math.round(clamp((sugar - 50) / 10, 2, 20)); const nI = Math.round(clamp(insulin / 3, 0, 18));
  const path = [[-60, 150], [-90, 200], [-104, 260], [-112, 330]];
  return <g pointerEvents="none">
    <path d={toPath(path)} stroke="url(#gk-vessel-red)" strokeWidth="12" fill="none" strokeLinecap="round" opacity=".85" />
    {Array.from({ length: nS }, (_, i) => { const [x, y] = pointAlong(path, ((i / nS) + t * 0.12) % 1); return <path key={`s${i}`} d={`M${x - 3} ${y - 3} h6 v6 h-6z`} fill="#ffd34d" stroke="#a87d1a" strokeWidth=".8" />; })}
    {Array.from({ length: nI }, (_, i) => { const [x, y] = pointAlong(path, ((i / Math.max(1, nI)) + 0.05 + t * 0.12) % 1); return <circle key={`i${i}`} cx={x + 2} cy={y} r="2.6" fill="#4f8fbf" stroke="#1f4a7a" strokeWidth=".8" />; })}
  </g>;
}

const SUGAR_GOALS = [
  { id: 'eat', label: 'Drag the meal to the mouth' },
  { id: 'insulin', label: 'Watch: sugar rises, the pancreas sends out more insulin' },
  { id: 'back', label: 'Wait: sugar falls back and insulin release slows' },
];

function SugarLevel({ paused, nav }) {
  const goals = useLevelGoals(SUGAR_GOALS);
  const { feedback, show } = useFeedback();
  const [s, setS] = useSugar(1, paused);
  const peaked = useRef(false);
  const t = s.min / SIM_MIN_PER_S;
  const eat = (p) => {
    if (p && !inCircle(p, { x: BX, y: 90 }, 60)) { show('Bring the food to the mouth', { x: p.x, y: p.y - 40, tone: 'bad' }); return; }
    if (s.mealAt != null && s.min - s.mealAt < 120) { show('Still digesting the last meal', { x: BX, y: 40 }); return; }
    setS((cur) => ({ ...cur, mealAt: cur.min })); goals.complete('eat'); peaked.current = false; show('Meal eaten: sugar enters the blood', { x: BX, y: 40, tone: 'good' });
  };
  useEffect(() => {
    if (s.mealAt == null) return;
    if (s.insulin >= 22) { goals.complete('insulin'); peaked.current = true; }
    if (peaked.current && s.min - s.mealAt > 60 && s.sugar < 105) goals.complete('back');
  }, [s, goals]);
  return <GameStage {...nav} chapter={CHAPTER} title="Blood sugar balance" theme="body" instruction="Feed the person, then watch the glucometer and the pancreas."
    goals={SUGAR_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Sugar rises → pancreas makes more insulin → sugar falls → less insulin (feedback)">
    <TissueBackdrop tint="#f7e6dc" />
    <Body x={BX} organs={{ gut: true }} glands={{ pancreas: true }} lit={{ pancreas: s.insulin > 16 }}>
      <VesselDots sugar={s.sugar} insulin={s.insulin} t={t} />
      {Array.from({ length: Math.round(clamp((s.insulin - 8) / 4, 0, 8)) }, (_, i) => { const k = ((t * 0.8 + i / 8) % 1); return <circle key={i} cx={-10 - k * 80} cy={300 - k * 120} r="3" fill="#4f8fbf" stroke="#1f4a7a" />; })}
    </Body>
    <PartLabel x={BX + 30} y={302} tx={BX + 150} ty={330} text={`Pancreas · insulin ${Math.round(s.insulin)}`} />
    <PartLabel x={BX - 100} y={260} tx={BX - 140} ty={420} text="Blood: ■ sugar ● insulin" anchor="middle" />
    <Glucometer x={590} y={40} sugar={s.sugar} history={s.history} />
    <path d="M560 400 H820" stroke="#7d5430" strokeWidth="8" strokeLinecap="round" />
    <MealDrag x={690} y={370} onEat={eat} />
    <text x="14" y="460" className="gk-scene-text cl-small">{Math.floor(s.min / 60)} h {s.min % 60} min (sped up)</text>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

const DIABETES_GOALS = [
  { id: 'eat', label: 'This pancreas makes little insulin. Give a meal' },
  { id: 'inject', label: 'Drag the insulin syringe to the arm as sugar climbs' },
  { id: 'band', label: 'Keep sugar in the green band (70–165) for 3 hours after the meal' },
];

function DiabetesLevel({ paused, nav }) {
  const goals = useLevelGoals(DIABETES_GOALS);
  const { feedback, show } = useFeedback();
  const [s, setS] = useSugar(0.2, paused);
  const [attempt, setAttempt] = useState({ failed: false, doses: 0 });
  const syringe = useFloating();
  const t = s.min / SIM_MIN_PER_S;
  const eat = (p) => {
    if (p && !inCircle(p, { x: BX, y: 90 }, 60)) { show('Bring the food to the mouth', { x: p.x, y: p.y - 40, tone: 'bad' }); return; }
    if (s.mealAt != null && s.min - s.mealAt < 180 && !attempt.failed) { show('Finish this meal first', { x: BX, y: 40 }); return; }
    setS((cur) => ({ ...cur, ...fastingState(0.2), mealAt: cur.min })); setAttempt({ failed: false, doses: 0 }); goals.complete('eat');
  };
  const inject = (p) => {
    if (p && !inRect(p, { x: BX - 130, y: 150, w: 70, h: 200 }) && !inRect(p, { x: BX + 60, y: 150, w: 70, h: 200 })) { show('Inject into the upper arm', { x: p.x, y: p.y - 40, tone: 'bad' }); return; }
    setS((cur) => injectInsulin(cur)); setAttempt((a) => ({ ...a, doses: a.doses + 1 }));
    if (s.mealAt != null) goals.complete('inject');
    show('Insulin enters the blood', { x: BX - 100, y: 140, tone: 'good' });
  };
  useEffect(() => {
    if (s.mealAt == null || attempt.failed) return;
    const since = s.min - s.mealAt;
    if (since <= 180 && (s.sugar > SUGAR_BAND.high || s.sugar < SUGAR_BAND.low)) {
      setAttempt((a) => ({ ...a, failed: true }));
      show(s.sugar > SUGAR_BAND.high ? 'Sugar too high! Eat again and try' : 'Too low: too much insulin. Try again', { x: 690, y: 250, tone: 'bad', ms: 3600 });
    } else if (since > 180) { goals.complete('band'); }
  }, [s, attempt.failed, goals, show]);
  const o = syringe.offset('syr');
  return <GameStage {...nav} chapter={CHAPTER} title="Diabetes challenge" theme="body" instruction="Give a meal, then drag insulin to the arm at the right moments."
    goals={DIABETES_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Too little insulin from the pancreas → blood sugar rises (diabetes)">
    <TissueBackdrop tint="#f7e6dc" />
    <Body x={BX} organs={{ gut: true }} glands={{ pancreas: true }} lit={{}}>
      <VesselDots sugar={s.sugar} insulin={s.insulin} t={t} />
    </Body>
    <PartLabel x={BX + 30} y={302} tx={BX + 150} ty={330} text="Pancreas: makes too little insulin" />
    <Glucometer x={590} y={40} sugar={s.sugar} history={s.history} />
    {s.mealAt != null && !attempt.failed && s.min - s.mealAt <= 180 && <Meter x={600} y={260} width={190} value={(s.min - s.mealAt) / 180} good="high" label={`Hold on: ${Math.max(0, 180 - (s.min - s.mealAt))} min left`} />}
    <path d="M560 400 H820" stroke="#7d5430" strokeWidth="8" strokeLinecap="round" />
    <MealDrag x={640} y={370} onEat={eat} />
    <Draggable label="Insulin syringe: drag to the upper arm" x={760 + o.dx} y={350 + o.dy} onDragStart={(p) => syringe.begin('syr', p)} onDragMove={(p) => syringe.move(p)} onDrop={(p) => { syringe.end(); inject(p); }} onTap={() => inject(null)}>
      <circle r="40" fill="transparent" />
      <g transform="rotate(-35)" filter="url(#gk-shadow)"><path d="M-30 -7 H20 V7 H-30Z" fill="url(#gk-glass)" stroke="#57503f" strokeWidth="1.5" /><path d="M-26 -5 H6 V5 H-26Z" fill="#7fb8e0" /><path d="M20 -2 H40 V2 H20Z" fill="url(#gk-metal)" /><path d="M-30 -12 V12 M-30 0 H-44 M-48 -9 V9" stroke="#57503f" strokeWidth="3" /></g>
    </Draggable>
    <text x="760" y="410" textAnchor="middle" className="gk-scene-text cl-small">insulin · {attempt.doses} given</text>
    <text x="14" y="460" className="gk-scene-text cl-small">{Math.floor(s.min / 60)} h {s.min % 60} min (sped up)</text>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

const THYROID_GOALS = [
  { id: 'find', label: 'Tap the neck where the thyroid gland is' },
  { id: 'goitre', label: 'Cook with plain salt week after week until the neck swells' },
  { id: 'cure', label: 'Switch to iodised salt until the swelling goes' },
];

function ThyroidLevel({ nav }) {
  const goals = useLevelGoals(THYROID_GOALS);
  const { feedback, show } = useFeedback();
  const [th, setTh] = useState({ iodine: 1, swelling: 0, thyroxin: 1, goitre: false, week: 0 });
  const [found, setFound] = useState(false);
  const packets = useFloating();
  const hadGoitre = useRef(false);
  const cook = (iodised, p) => {
    if (p && !inCircle(p, { x: 470, y: 380 }, 80)) { show('Shake the salt over the plate', { x: p.x, y: p.y - 40, tone: 'bad' }); return; }
    setTh((cur) => {
      const next = { ...thyroidWeek(cur, iodised), week: cur.week + 1 };
      if (next.goitre) { hadGoitre.current = true; goals.complete('goitre'); }
      if (hadGoitre.current && iodised && next.swelling < 0.1) goals.complete('cure');
      return next;
    });
    show(iodised ? 'A week of meals with iodised salt' : 'A week of meals with plain salt', { x: 470, y: 300, tone: iodised ? 'good' : 'info' });
  };
  const tapNeck = () => { setFound(true); goals.complete('find'); show('Thyroid gland: makes thyroxin, which needs iodine', { x: 300, y: 60, tone: 'good', ms: 3200 }); };
  const S = 2.2;
  return <GameStage {...nav} chapter={CHAPTER} title="Iodine and the thyroid" theme="body" instruction="Shake a salt packet over the plate: each shake is one week of meals."
    goals={THYROID_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Iodine → thyroid makes thyroxin. Too little iodine → goitre (swollen neck)">
    <RoomBackdrop window={false} table={420} />
    <g>
      <Body x={300} y={-20} scale={S} glands={found ? { thyroid: true } : {}} lit={{ thyroid: th.thyroxin > 0.6 }} swelling={th.swelling} />
      <g {...hotspot(tapNeck, 'Neck: thyroid gland')}><circle cx="300" cy={128 * S - 20} r="44" fill="transparent" /></g>
      {!found && <circle cx="300" cy={128 * S - 20} r="40" fill="none" stroke="#e0703c" strokeWidth="3" strokeDasharray="6 6" className="gk-pulse" pointerEvents="none" />}
    </g>
    <PartLabel x={330} y={128 * S - 20} tx={420} ty={210} text={th.goitre ? 'Goitre: swollen thyroid' : 'Thyroid gland'} show={found} />
    <Meter x={600} y={60} width={200} value={th.thyroxin} good="high" label={`Thyroxin made ${Math.round(th.thyroxin * 100)} %`} />
    <Meter x={600} y={120} width={200} value={th.iodine} good="high" label={`Iodine in diet ${Math.round(th.iodine * 100)} %`} />
    <text x="700" y="180" textAnchor="middle" className="gk-scene-text">Week {th.week}</text>
    <g transform="translate(470 400)"><Food /></g>
    {[{ id: 'plain', x: 640, label: 'Salt', iodised: false }, { id: 'iodised', x: 760, label: 'Iodised salt', iodised: true }].map((pk) => {
      const o = packets.offset(pk.id);
      return <g key={pk.id}><Draggable x={pk.x + o.dx} y={330 + o.dy} label={`${pk.label} packet: shake over the plate`} onDragStart={(p) => packets.begin(pk.id, p)} onDragMove={(p) => packets.move(p)} onDrop={(p) => { packets.end(); cook(pk.iodised, p); }} onTap={() => cook(pk.iodised, null)}>
        <path d="M-34 -50 H34 L30 50 H-30Z" fill={pk.iodised ? '#4f8fbf' : '#f4f4f0'} stroke="#57503f" strokeWidth="2" filter="url(#gk-shadow)" />
        <path d="M-34 -50 L-28 -60 H28 L34 -50" fill="#d9d4c3" stroke="#57503f" />
        <text y="-6" textAnchor="middle" style={{ font: '900 13px Nunito, system-ui', fill: pk.iodised ? '#fff' : '#2b2a26' }}>{pk.iodised ? 'IODISED' : 'SALT'}</text>
        {pk.iodised && <text y="12" textAnchor="middle" style={{ font: '800 11px Nunito, system-ui', fill: '#fff' }}>SALT</text>}
        <Gloss d="M-30 -46 H-18 L-20 46 H-28Z" />
      </Draggable></g>;
    })}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

const ADRENALINE_GOALS = [
  { id: 'scare', label: 'Drag the dog out of the bush towards the person' },
  { id: 'gland', label: 'While scared, tap the glands pouring out adrenaline' },
  { id: 'calm', label: 'Send the dog back: wait for the heart to slow down' },
];

function AdrenalineLevel({ paused, nav }) {
  const goals = useLevelGoals(ADRENALINE_GOALS);
  const { feedback, show } = useFeedback();
  const [dogX, setDogX] = useState(720);
  const [level, setLevel] = useState(0);
  const [phase, setPhase] = useState(0);
  const [breathPhase, setBreathPhase] = useState(0);
  const scared = dogX < 600;
  const res = adrenalineResponse(level);
  const wasScared = useRef(false);
  useGameLoop((dt) => {
    setLevel((l) => clamp(l + ((scared ? 1 : 0) - l) * (1 - Math.exp(-dt / (scared ? 0.6 : 2.2))), 0, 1));
    setPhase((p) => (p + dt * (res.heartRate / 60)) % 1);
    setBreathPhase((p) => (p + dt * (res.breathingRate / 60)) % 1);
  }, !paused);
  useEffect(() => { if (scared) { goals.complete('scare'); wasScared.current = true; } if (wasScared.current && goals.done.has('gland') && !scared && res.heartRate < 80) goals.complete('calm'); }, [scared, res.heartRate, goals]);
  const dog = useSvgDrag({ onDrag: (p) => setDogX(Math.round(clamp(p.x, 470, 740))) });
  const beat = 1 + 0.16 * Math.max(0, Math.sin(phase * Math.PI * 2)) ** 4;
  const tapGland = (id) => {
    if (id === 'adrenal' && level > 0.4) { goals.complete('gland'); show('Adrenal glands pour adrenaline into the blood', { x: 260, y: 230, tone: 'good', ms: 3200 }); }
    else if (id === 'adrenal') show('Not much adrenaline yet: bring the dog', { x: 260, y: 230 });
    else show('Look for the glands on top of the kidneys', { x: 260, y: 230, tone: 'bad' });
  };
  const BXA = 280;
  return <GameStage {...nav} chapter={CHAPTER} title="Fight or run" theme="body" instruction="Drag the dog out of the bush. Watch the heart, lungs and muscles."
    goals={ADRENALINE_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Adrenaline → heart beats faster, faster breathing, blood moves from gut and skin to muscles">
    <GardenBackdrop ground={440} />
    <Body x={BXA} sex="male" skin={level > 0.5 ? '#f0c4b4' : 'url(#gk-flesh)'} organs={{ scared: level > 0.4, heart: true, beat, lungs: true, breath: 1 + 0.06 * Math.sin(breathPhase * Math.PI * 2) * (0.6 + level), gut: true, gutOpacity: 0.85 - 0.55 * level, muscles: true, muscleOpacity: 0.45 + 0.5 * level }}
      glands={{ adrenal: true }} lit={{ adrenal: level > 0.3 }} onGland={tapGland}>
      {Array.from({ length: Math.round(level * 16) }, (_, i) => { const k = (phase * 0.25 + i / 16) % 1; const side = i % 2 ? 1 : -1; return <circle key={i} cx={side * 40 + side * k * 30 * Math.sin(i)} cy={272 - k * 220 + (i % 3) * 30} r="3" fill="#7b4fa0" opacity={1 - k * 0.6} />; })}
    </Body>
    <g {...hotspot(() => tapGland('heart'), 'Heart')}><circle cx={BXA - 6} cy={214} r="20" fill="transparent" /></g>
    <PartLabel x={BXA - 6} y={214} tx={BXA + 150} ty={235} text={`Heart ${res.heartRate} beats/min`} />
    <PartLabel x={BXA + 40} y={200} tx={BXA + 150} ty={170} text={`Breathing ${res.breathingRate}/min`} />
    <PartLabel x={BXA + 40} y={420} tx={BXA + 150} ty={420} text={`Blood to muscles ${res.bloodToMuscles} %`} show={level > 0.2} />
    <PartLabel x={BXA - 20} y={350} tx={BXA - 120} ty={330} text={`Gut and skin ${res.bloodToDigestionAndSkin} %`} show={level > 0.2} anchor="end" />
    <PartLabel x={BXA + 40} y={272} tx={BXA + 150} ty={290} text="Adrenal glands" show={goals.done.has('gland')} />
    {/* dog */}
    <g {...dog.dragProps} role="slider" tabIndex={0} aria-label="Dog position" aria-valuenow={dogX} onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'Enter') setDogX(520); if (e.key === 'ArrowRight' || e.key === 'Escape') setDogX(720); }}>
      <g transform={`translate(${dogX} 400)`} filter="url(#gk-shadow)">
        <rect x="-60" y="-80" width="130" height="100" fill="transparent" />
        <path d="M-40 -20 C-42 -44 20 -48 34 -30 L40 -2 L30 0 L26 -16 L-20 -14 L-26 0 L-36 0 Z" fill="#7a5230" stroke="#3f2a18" strokeWidth="2" />
        <path d="M-40 -30 C-58 -36 -70 -54 -62 -64 C-54 -70 -40 -62 -32 -44Z" fill="#7a5230" stroke="#3f2a18" strokeWidth="2" />
        <path d="M-62 -64 l-6 -14 l12 8z M-48 -66 l-2 -14 l10 10z" fill="#5a3a20" />
        <circle cx="-54" cy="-56" r="2.6" fill="#fff" /><path d="M-66 -46 l8 2 l-8 3 z" fill="#fff" />
        <path d="M34 -30 C46 -40 52 -52 50 -58" stroke="#3f2a18" strokeWidth="4" fill="none" strokeLinecap="round" />
        {scared && <text x="-70" y="-86" className="gk-scene-text" style={{ fontSize: 18 }}>WOOF!</text>}
      </g>
    </g>
    <g pointerEvents="none"><path d="M610 440 C600 380 640 330 700 330 C760 320 820 360 830 440Z" fill="url(#gk-leaf)" stroke="#2f6b2a" strokeWidth="2" />
      <path d="M640 400 C660 380 690 384 700 360 M720 380 C740 366 770 372 790 360" stroke="#2f6b2a" fill="none" /></g>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

const GROWTH_GOALS = [
  { id: 'adult', label: 'Drag the age marker to 18 years: watch the child grow' },
  { id: 'puberty', label: 'At 10–12 years, tap the gland that wakes up' },
  { id: 'dwarf', label: 'Pick low growth hormone and grow again: see dwarfism' },
];

function GrowthLevel({ nav }) {
  const goals = useLevelGoals(GROWTH_GOALS);
  const { feedback, show } = useFeedback();
  const [age, setAge] = useState(3);
  const [gh, setGh] = useState(1);
  const [sex, setSex] = useState('male');
  const height = heightAtAge(age, gh);
  const puberty = pubertyHormone(age);
  const FLOORY = 440; const PX = 2.2;
  const scale = (height * PX) / 458;
  useEffect(() => { if (age >= 18 && gh === 1) goals.complete('adult'); if (age >= 18 && gh < 0.6) goals.complete('dwarf'); }, [age, gh, goals]);
  const track = { x0: 520, x1: 800, y: 400 };
  const knobX = track.x0 + (age / 18) * (track.x1 - track.x0);
  const drag = useSvgDrag({ onDrag: (p) => setAge(Math.round(clamp(((p.x - track.x0) / (track.x1 - track.x0)) * 18, 0, 18) * 2) / 2) });
  const tapGland = (id) => {
    if ((id === 'testes' || id === 'ovaries') && age >= 10 && age <= 14) { goals.complete('puberty'); show(`${id === 'testes' ? 'Testosterone' : 'Oestrogen'}: changes of puberty`, { x: 300, y: 80, tone: 'good' }); }
    else if (id === 'testes' || id === 'ovaries') show('Move the age to 10–12 years', { x: 300, y: 80 });
    else if (id === 'pituitary') show('Pituitary: growth hormone for growth', { x: 300, y: 80, tone: 'good' });
    else show('Not this one: which gland changes at puberty?', { x: 300, y: 80, tone: 'bad' });
  };
  return <GameStage {...nav} chapter={CHAPTER} title="Growing up" theme="body" instruction="Drag the orange age marker. Choose growth hormone and boy or girl below."
    goals={GROWTH_GOALS} done={goals.done} stars={goals.stars} celebrate={goals.allDone} rule="Pituitary: growth hormone. Too little in childhood → dwarfism. Puberty: testosterone or oestrogen"
    tray={<>
      <ToolTile label="Normal growth hormone" active={gh === 1} onUse={() => { setGh(1); setAge(3); }} icon={<svg viewBox="0 0 32 32"><path d="M16 4 V28 M8 12 L16 4 L24 12" stroke="#3f8f5a" strokeWidth="4" fill="none" /></svg>} />
      <ToolTile label="Low growth hormone" active={gh < 1} onUse={() => { setGh(0.4); setAge(3); }} icon={<svg viewBox="0 0 32 32"><path d="M16 14 V28 M8 20 L16 14 L24 20" stroke="#c8392d" strokeWidth="4" fill="none" /></svg>} />
      <ToolTile label="Boy" active={sex === 'male'} onUse={() => setSex('male')} icon={<svg viewBox="-120 0 240 470"><path d={BODY_PATH} fill="#e3907e" /></svg>} />
      <ToolTile label="Girl" active={sex === 'female'} onUse={() => setSex('female')} icon={<svg viewBox="-120 0 240 470"><path d={BODY_PATH} fill="#e39bb0" /></svg>} />
    </>}>
    <RoomBackdrop window={false} table={FLOORY} />
    {/* height chart */}
    <path d={`M100 ${FLOORY} V${FLOORY - 190 * PX}`} stroke="#8a6a44" strokeWidth="18" />
    {Array.from({ length: 20 }, (_, i) => { const cm = i * 10; const y = FLOORY - cm * PX; return <g key={i}><path d={`M92 ${y} h${i % 5 === 0 ? 30 : 18}`} stroke="#fffaf0" strokeWidth="2" />{i % 5 === 0 && <text x="128" y={y + 5} className="gk-scene-text cl-small">{cm}</text>}</g>; })}
    <path d={`M100 ${FLOORY - height * PX} H${300}`} stroke="#e0703c" strokeWidth="2" strokeDasharray="6 4" />
    <text x="160" y={FLOORY - height * PX - 8} className="gk-scene-text">{height} cm</text>
    <Body x={300} y={FLOORY - 470 * scale} scale={scale} sex={sex} organs={{ brain: true }} glands={{ pituitary: true, hypothalamus: true, testes: true, ovaries: true }}
      lit={{ pituitary: age < 18 && gh >= 1, testes: puberty > 0.3, ovaries: puberty > 0.3 }} onGland={tapGland} />
    <PartLabel x={300} y={FLOORY - 470 * scale + 78 * scale} tx={420} ty={FLOORY - 470 * scale + 40} text={gh >= 1 ? 'Pituitary: growth hormone' : 'Pituitary: too little growth hormone'} />
    {/* age track */}
    <path d={`M${track.x0} ${track.y} H${track.x1}`} stroke="#57503f" strokeWidth="8" strokeLinecap="round" />
    <path d={`M${track.x0 + (10 / 18) * (track.x1 - track.x0)} ${track.y} H${track.x0 + (12 / 18) * (track.x1 - track.x0)}`} stroke="#c77dba" strokeWidth="8" />
    {[0, 6, 12, 18].map((a) => <text key={a} x={track.x0 + (a / 18) * (track.x1 - track.x0)} y={track.y + 28} textAnchor="middle" className="gk-scene-text cl-small">{a} y</text>)}
    <g {...drag.dragProps} role="slider" tabIndex={0} aria-label="Age in years" aria-valuenow={age} aria-valuemin={0} aria-valuemax={18} onKeyDown={(e) => { if (e.key === 'ArrowRight') setAge((a) => Math.min(18, a + 1)); if (e.key === 'ArrowLeft') setAge((a) => Math.max(0, a - 1)); }}>
      <circle cx={knobX} cy={track.y} r="22" fill="transparent" />
      <circle cx={knobX} cy={track.y} r="14" fill="#e0703c" stroke="#fff" strokeWidth="3" className={age < 1 ? 'gk-pulse' : ''} />
      <text x={knobX} y={track.y - 22} textAnchor="middle" className="gk-scene-text">{age} years</text>
    </g>
    {puberty > 0.3 && age < 18 && <text x={660} y={350} textAnchor="middle" className="gk-scene-text" style={{ fill: '#8a3a8a' }}>Puberty!</text>}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* =====================================================================
   Sub-level wrappers, checks and the lab
   ===================================================================== */

function withSublevels(list) {
  return function Sublevels({ paused }) {
    const [level, setLevel] = useState(list[0].id);
    const item = list.find((entry) => entry.id === level) || list[0];
    const nav = { levels: list.map(({ id, label }) => ({ id, label })), level, onLevel: setLevel };
    const Comp = item.Comp;
    return <Comp key={item.id} paused={paused} nav={nav} />;
  };
}

const PlantsLevel = withSublevels([{ id: 'move', label: 'Two movements', Comp: TwoMovements }, { id: 'hormones', label: 'Plant hormones', Comp: PlantHormones }]);
const TropismLevel = withSublevels([
  { id: 'light', label: 'Light', Comp: LightLevel }, { id: 'gravity', label: 'Gravity', Comp: GravityLevel }, { id: 'water', label: 'Water', Comp: WaterLevel },
  { id: 'tendril', label: 'Tendril', Comp: TendrilLevel }, { id: 'pollen', label: 'Pollen tube', Comp: PollenLevel },
]);
const HormonesLevel = withSublevels([
  { id: 'glands', label: 'Glands', Comp: GlandMatch }, { id: 'sugar', label: 'Blood sugar', Comp: SugarLevel }, { id: 'diabetes', label: 'Diabetes', Comp: DiabetesLevel },
  { id: 'thyroid', label: 'Thyroid', Comp: ThyroidLevel }, { id: 'adrenaline', label: 'Adrenaline', Comp: AdrenalineLevel }, { id: 'growth', label: 'Growth', Comp: GrowthLevel },
]);

const LEVELS = {
  neuron: RelayLevel,
  reflex: ReflexLevel,
  brain: BrainLevel,
  protection: ProtectionLevel,
  muscle: MuscleLevel,
  'plant-compare': PlantsLevel,
  mimosa: MimosaLevel,
  tropism: TropismLevel,
  hormones: HormonesLevel,
};

const CHECKS = {
  neuron: { question: 'In which part of a neuron is the electrical impulse changed into a chemical signal?', choices: [{ value: 'ending', label: 'At the nerve ending of the axon' }, { value: 'dendrite', label: 'At the dendrite tip' }, { value: 'body', label: 'In the cell body' }], answer: 'ending', explanation: 'At the end of the axon the impulse sets off the release of chemicals. They cross the synapse and start a similar impulse in the next neuron.' },
  reflex: { question: 'Where is the connection between the sensory and motor nerve made in a reflex arc?', choices: [{ value: 'spinal', label: 'In the spinal cord' }, { value: 'fore', label: 'In the thinking fore-brain' }, { value: 'muscle', label: 'In the arm muscle' }], answer: 'spinal', explanation: 'Reflex arcs are formed in the spinal cord, where input and output nerves meet, so the response is quick.' },
  brain: { question: 'Which part of the brain lets you walk in a straight line and keep your balance?', choices: [{ value: 'cerebellum', label: 'Cerebellum' }, { value: 'medulla', label: 'Medulla' }, { value: 'cerebrum', label: 'Cerebrum' }], answer: 'cerebellum', explanation: 'The cerebellum in the hind-brain is responsible for precision of voluntary actions and for posture and balance.' },
  protection: { question: 'What protects the spinal cord?', choices: [{ value: 'spinal', label: 'The vertebral column' }, { value: 'skull', label: 'The skull' }, { value: 'fluid', label: 'Only a fluid-filled balloon' }], answer: 'spinal', explanation: 'The vertebral column, or backbone, protects the spinal cord. The skull and a fluid-filled balloon protect the brain.' },
  muscle: { question: 'How does a muscle cell shorten when an impulse arrives?', choices: [{ value: 'proteins', label: 'Special proteins change shape and arrangement' }, { value: 'water', label: 'It loses water' }, { value: 'grow', label: 'It grows new cells' }], answer: 'proteins', explanation: 'Muscle cells have special proteins that change their shape and arrangement in response to nerve impulses, giving a shorter form.' },
  'plant-compare': { question: 'A seedling is stopped from growing. What happens to its movement towards light?', choices: [{ value: 'none', label: 'It does not move' }, { value: 'faster', label: 'It moves faster' }, { value: 'same', label: 'It moves as before' }], answer: 'none', explanation: 'The directional movement of a seedling is caused by growth. If it is prevented from growing, it will not show any movement.' },
  mimosa: { question: 'How do the leaflets of the sensitive plant fold?', choices: [{ value: 'water', label: 'Cells change their water content and shape' }, { value: 'muscle', label: 'Muscle cells contract' }, { value: 'growth', label: 'Cells grow on one side' }], answer: 'water', explanation: 'Plants have no muscle tissue. Cells change shape by changing the amount of water in them, which swells or shrinks them.' },
  tropism: { question: 'Light comes from the left. Where does auxin collect in the shoot?', choices: [{ value: 'shaded', label: 'On the right, shaded side' }, { value: 'lit', label: 'On the left, lit side' }, { value: 'root', label: 'In the root tip' }], answer: 'shaded', explanation: 'Auxin diffuses towards the shady side. Those cells grow longer, so the shoot bends towards light.' },
  hormones: { question: 'The pancreas makes too little insulin. What happens to blood sugar after a meal?', choices: [{ value: 'high', label: 'It rises and stays high' }, { value: 'normal', label: 'It returns to normal quickly' }, { value: 'low', label: 'It falls below normal' }], answer: 'high', explanation: 'Insulin from the pancreas regulates blood sugar. If not enough is secreted, the sugar level in the blood rises: diabetes.' },
};

// The studio's play/pause control is disabled for this lab (supportsPlayback: false), so its `paused`
// prop is always true. The levels are games that animate on the student's own actions, so they ignore it.
export default function CoordinationLab({ topicId, onSimulationActivity }) {
  const mode = TOPIC_MODE[topicId] || 'neuron';
  const Level = LEVELS[mode];
  return <div className={`cl-lab cl-mode-${mode}`}>
    <Level paused={false} />
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[mode]} />
  </div>;
}
