import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../physics/OpticsLabs.css'; // shared SimulationCheck styles
import './HeredityLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import {
  GameStage, Gloss, PartLabel, SceneFeedback, ToolTile, inCircle, prefersReducedMotion, useFeedback, useGameLoop, useGoals, useSvgDrag,
} from '../game/GameKit.jsx';
import {
  CROSSES, ENZYME_OUTPUT, NCERT_DIHYBRID_COUNTS, TALL_THRESHOLD, childFromGametes, countDistinctDesigns, createRng,
  divideOrganism, expressHeight, fertilise as fuse, fieldCounts, founders, gametes, generateClass, isGameteOf, makeSpermPool, mateOrganisms, newVariations,
  phenotype, punnettSlotAllele, punnettSquare, sampleOffspring, seedLook, tallyEarlobes,
} from './heredityModel.js';

/* ------------------------------------------------------------------ */
/* Levels and topic mapping                                            */
/* ------------------------------------------------------------------ */

const LEVELS = [
  { id: 'variation', label: 'Variation' },
  { id: 'earlobe', label: 'Earlobe survey' },
  { id: 'garden', label: 'Mendel’s garden' },
  { id: 'dihybrid', label: 'Two traits' },
  { id: 'expression', label: 'Gene to height' },
  { id: 'sex', label: 'Boy or girl?' },
];

const TOPIC_LEVEL = {
  'accumulation-of-variation': 'variation',
  heredity: 'garden',
  'inherited-traits': 'earlobe',
  'rules-inheritance-traits': 'dihybrid',
  'expression-of-traits': 'expression',
  'sex-determination': 'sex',
};

const CHAPTER = 'Class 10 · Heredity';

const CHECKS = {
  variation: { question: 'In an asexual species, trait A is in 10% of the population and trait B is in 60%. Which trait probably arose earlier?', choices: [{ value: 'b', label: 'Trait B, the more widespread one' }, { value: 'a', label: 'Trait A, the rarer one' }, { value: 'same', label: 'Both arose at the same time' }], answer: 'b', explanation: 'A variation passes to all descendants of the individual it arose in. One that arose earlier has had more generations to spread, so it is found in more individuals.' },
  earlobe: { question: 'The lowest part of an ear joins the side of the head directly. Which type is it?', choices: [{ value: 'attached', label: 'Attached earlobe' }, { value: 'free', label: 'Free earlobe' }, { value: 'neither', label: 'Neither type' }], answer: 'attached', explanation: 'An attached earlobe is closely joined to the side of the head. A free earlobe hangs below the point where the ear joins the head.' },
  garden: { question: 'In the F2 of a tall (TT) × short (tt) cross, about what fraction of plants are short?', choices: [{ value: 'none', label: 'None' }, { value: 'quarter', label: 'About one quarter' }, { value: 'half', label: 'About half' }], answer: 'quarter', explanation: 'Each F1 plant is Tt. Self-pollination gives TT, Tt, Tt and tt. Only tt is short, so one quarter of the F2 is short.' },
  dihybrid: { question: 'F2 seeds of RRyy × rrYY include round green and wrinkled yellow seeds, and also round yellow and wrinkled green. What does this show?', choices: [{ value: 'independent', label: 'Seed shape and seed colour are inherited independently' }, { value: 'linked', label: 'R and y always travel together' }, { value: 'blend', label: 'The traits blend in the F2' }], answer: 'independent', explanation: 'Each germ cell takes one of R/r and one of Y/y separately, so new combinations such as round yellow and wrinkled green appear.' },
  expression: { question: 'Why is a Tt pea plant tall?', choices: [{ value: 'enough', label: 'One T copy makes enough working enzyme, so enough hormone' }, { value: 'switch', label: 'The t copy changes into T' }, { value: 'parent', label: 'The parent plant sends extra hormone' }], answer: 'enough', explanation: 'The T copy makes an efficient enzyme. It makes enough growth hormone for a tall plant, so T is dominant over t.' },
  sex: { question: 'Every child gets an X chromosome from the mother. What decides if the child is a girl or a boy?', choices: [{ value: 'father', label: 'Whether the father’s sperm carries X or Y' }, { value: 'mother', label: 'Which X the mother gives' }, { value: 'size', label: 'The size of the egg' }], answer: 'father', explanation: 'The mother always gives X. A child who gets X from the father is a girl (XX). A child who gets Y from the father is a boy (XY).' },
};

export default function HeredityLab({ topicId, onSimulationActivity }) {
  const [level, setLevel] = useState(TOPIC_LEVEL[topicId] || 'garden');
  const common = { levels: LEVELS, level, onLevel: setLevel };
  return (
    <div className="hd-lab">
      {level === 'variation' && <VariationLevel key="variation" {...common} />}
      {level === 'earlobe' && <EarlobeLevel key="earlobe" {...common} />}
      {level === 'garden' && <GardenLevel key="garden" {...common} />}
      {level === 'dihybrid' && <DihybridLevel key="dihybrid" {...common} />}
      {level === 'expression' && <ExpressionLevel key="expression" {...common} />}
      {level === 'sex' && <SexLevel key="sex" {...common} />}
      <SimulationCheck key={`check-${level}`} topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[level]} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared helpers and art                                              */
/* ------------------------------------------------------------------ */

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function useTimeout() {
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return useCallback((fn, ms) => { const id = setTimeout(fn, prefersReducedMotion() ? 0 : ms); timers.current.push(id); return id; }, []);
}

// A draggable scene object that springs back home. A tap (no movement) or Enter/Space calls onTap.
function DragItem({ x, y, onDrop, onTap, onMove, children, label, disabled = false, className = '' }) {
  const [offset, setOffset] = useState(null);
  const start = useRef(null);
  const { dragging, dragProps } = useSvgDrag({
    disabled,
    onStart: (p) => { start.current = p; setOffset({ x: 0, y: 0 }); },
    onDrag: (p) => { setOffset({ x: p.x - start.current.x, y: p.y - start.current.y }); onMove?.(p); },
    onDrop: (p) => {
      const moved = start.current && dist(p, start.current) > 6;
      setOffset(null);
      if (moved) onDrop?.(p); else onTap?.();
    },
  });
  const dx = offset ? offset.x : 0; const dy = offset ? offset.y : 0;
  return <g className={`hd-drag ${dragging ? 'is-dragging' : ''} ${className}`} transform={`translate(${x + dx} ${y + dy})`} {...dragProps}
    tabIndex={disabled ? -1 : 0} role="button" aria-label={label} aria-disabled={disabled || undefined}
    onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onTap?.(); } }}>
    {children}
  </g>;
}

// A tappable scene hotspot with keyboard support.
function Hotspot({ onTap, label, children, className = '' }) {
  return <g className={`gk-hotspot ${className}`} role="button" tabIndex={0} aria-label={label} onClick={onTap}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } }}>{children}</g>;
}

function HdDefs() {
  return <defs>
    <radialGradient id="hd-seed-y" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#fff6b8" /><stop offset=".55" stopColor="#ecc62a" /><stop offset="1" stopColor="#a8800a" /></radialGradient>
    <radialGradient id="hd-seed-g" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#dcf2b0" /><stop offset=".55" stopColor="#74b23e" /><stop offset="1" stopColor="#3b6e1e" /></radialGradient>
    <radialGradient id="hd-violet" cx="40%" cy="70%" r="85%"><stop offset="0" stopColor="#f6e6fb" /><stop offset=".55" stopColor="#c486de" /><stop offset="1" stopColor="#7d3aa0" /></radialGradient>
    <radialGradient id="hd-wing" cx="40%" cy="40%" r="80%"><stop offset="0" stopColor="#fbeefd" /><stop offset="1" stopColor="#b77ad3" /></radialGradient>
    <radialGradient id="hd-pod" cx="40%" cy="30%" r="80%"><stop offset="0" stopColor="#c9ec8f" /><stop offset=".6" stopColor="#6eab3c" /><stop offset="1" stopColor="#3f7424" /></radialGradient>
    <linearGradient id="hd-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c7955f" /><stop offset="1" stopColor="#8b5a2e" /></linearGradient>
    <linearGradient id="hd-wood-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8d5f35" /><stop offset="1" stopColor="#5b3a1c" /></linearGradient>
    <linearGradient id="hd-board" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3c5e49" /><stop offset="1" stopColor="#22392b" /></linearGradient>
    <linearGradient id="hd-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f5e6c8" /><stop offset="1" stopColor="#e9d3a8" /></linearGradient>
    <linearGradient id="hd-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c99a68" /><stop offset="1" stopColor="#a0703f" /></linearGradient>
    <linearGradient id="hd-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9d68a" /><stop offset="1" stopColor="#79b45c" /></linearGradient>
    <linearGradient id="hd-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4e2bd" /><stop offset="1" stopColor="#cfae79" /></linearGradient>
    <radialGradient id="hd-egg" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#fffaf0" /><stop offset=".7" stopColor="#f6dcc0" /><stop offset="1" stopColor="#d9a984" /></radialGradient>
    <radialGradient id="hd-sperm" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#ffffff" /><stop offset=".7" stopColor="#dfe6f2" /><stop offset="1" stopColor="#9aa9c4" /></radialGradient>
    <radialGradient id="hd-enzyme-on" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#ffd9a0" /><stop offset=".6" stopColor="#f08a3c" /><stop offset="1" stopColor="#b2501c" /></radialGradient>
    <radialGradient id="hd-enzyme-off" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#dfe3ea" /><stop offset=".6" stopColor="#9aa4b4" /><stop offset="1" stopColor="#5f6878" /></radialGradient>
    <radialGradient id="hd-hormone" cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="#fffbd0" /><stop offset="1" stopColor="#f0b21a" /></radialGradient>
    <radialGradient id="hd-pot" cx="35%" cy="20%" r="90%"><stop offset="0" stopColor="#e98d5e" /><stop offset="1" stopColor="#9b4423" /></radialGradient>
    {['#5c8fe0,#2f5fb8,#1b3878', '#5fd0c2,#249b8e,#11605a', '#f08a70,#cc4a36,#82261b', '#c39be6,#8a55c0,#55297e'].map((c, i) => {
      const [a, b, d] = c.split(',');
      return <radialGradient key={i} id={`hd-bt-${i}`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor={a} /><stop offset=".6" stopColor={b} /><stop offset="1" stopColor={d} /></radialGradient>;
    })}
    {['#f6d2b3,#d9a179', '#e8b98f,#bf8556', '#c98f62,#93603a', '#a36d47,#6f4428'].map((c, i) => {
      const [a, b] = c.split(',');
      return <radialGradient key={i} id={`hd-skin-${i}`} cx="40%" cy="35%" r="75%"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient>;
    })}
  </defs>;
}

/* ----- Pea plant, flower, seed ----- */

function PeaFlower({ x = 0, y = 0, scale = 1, faded = false }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={faded ? 0.5 : 1}>
    <path d="M-2 6 C-5 2 -4 -2 0 -3 C4 -2 5 2 2 6Z" fill="#5d9a3c" />
    <path d="M0 -2 C-11 -3 -13 -17 -5 -19 C-2 -20 0 -17 0 -15 C0 -17 2 -20 5 -19 C13 -17 11 -3 0 -2Z" fill="url(#hd-violet)" stroke="#7d3aa0" strokeWidth=".6" />
    <path d="M-1 -3 C-8 -4 -9 -10 -4 -10 C-1 -9 0 -6 -1 -3Z M1 -3 C8 -4 9 -10 4 -10 C1 -9 0 -6 1 -3Z" fill="url(#hd-wing)" />
    <path d="M0 -15 L0 -6" stroke="#8a4aa8" strokeWidth=".6" opacity=".6" />
  </g>;
}

function PeaPod({ x = 0, y = 0, scale = 1, rotate = 20 }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
    <path d="M0 0 C6 -6 26 -7 36 -1 C30 6 8 7 0 0Z" fill="url(#hd-pod)" stroke="#3f7424" strokeWidth=".8" />
    <path d="M6 -1 C14 -4 24 -4 32 -1" fill="none" stroke="#9fd06a" strokeWidth="1" opacity=".7" />
    {[9, 17, 25].map((cx) => <ellipse key={cx} cx={cx} cy="0" rx="3.4" ry="3" fill="#8cc35a" opacity=".55" />)}
  </g>;
}

function PeaLeaf({ side = 1, scale = 1 }) {
  const s = side;
  return <g transform={`scale(${s * scale} ${scale})`}>
    <path d="M0 0 C-3 4 -12 6 -14 1 C-15 -4 -6 -5 0 0Z" fill="url(#gk-leaf)" opacity=".95" />
    <path d="M0 0 C10 -4 20 -10 30 -14" fill="none" stroke="#3f7d34" strokeWidth="1.6" />
    {[{ x: 9, y: -4 }, { x: 19, y: -9 }].map((p, i) => <g key={i}>
      <path d={`M${p.x} ${p.y} C${p.x - 4} ${p.y - 6} ${p.x + 2} ${p.y - 16} ${p.x + 8} ${p.y - 15} C${p.x + 10} ${p.y - 9} ${p.x + 5} ${p.y - 3} ${p.x} ${p.y}Z`} fill="url(#gk-leaf)" />
      <path d={`M${p.x} ${p.y} C${p.x + 6} ${p.y + 2} ${p.x + 16} ${p.y - 2} ${p.x + 17} ${p.y - 8} C${p.x + 11} ${p.y - 10} ${p.x + 4} ${p.y - 5} ${p.x} ${p.y}Z`} fill="url(#gk-leaf)" />
      <path d={`M${p.x} ${p.y} L${p.x + 6} ${p.y - 12} M${p.x} ${p.y} L${p.x + 13} ${p.y - 6}`} stroke="#2f6b2a" strokeWidth=".6" opacity=".6" />
    </g>)}
    <path d="M30 -14 C36 -18 38 -26 33 -27 C29 -27 30 -22 33 -22" fill="none" stroke="#5c9a3e" strokeWidth="1.1" />
  </g>;
}

// Pea plant drawn from the soil line (x, y) upwards. height in px at scale 1.
function PeaPlant({ x, y, height, scale = 1, flowers = 2, pods = 0, bag = false, className = '' }) {
  const nodes = Math.max(2, Math.round(height / 34));
  const step = height / nodes;
  let d = 'M0 0';
  const points = [];
  for (let i = 1; i <= nodes; i += 1) {
    const yy = -i * step; const xx = i % 2 ? 3 : -3;
    d += ` Q${-xx * 1.4} ${yy + step / 2} ${xx} ${yy}`;
    points.push({ x: xx, y: yy });
  }
  const top = points[points.length - 1];
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><g className={className}>
    <ellipse cx="0" cy="2" rx="16" ry="4" fill="#3a2414" opacity=".35" />
    <path d={d} fill="none" stroke="url(#gk-stem)" strokeWidth="4" strokeLinecap="round" />
    {points.slice(0, -1).map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${i % 2 ? 8 : -8})`}><PeaLeaf side={i % 2 ? -1 : 1} scale={1 - i * 0.04} /></g>)}
    {Array.from({ length: flowers }, (_, i) => {
      const p = points[Math.max(0, points.length - 1 - i)];
      return <g key={`f${i}`}><path d={`M${p.x} ${p.y} q${i % 2 ? -8 : 8} -4 ${i % 2 ? -12 : 12} -6`} stroke="#4f8f3a" strokeWidth="1.3" fill="none" />
        <PeaFlower x={p.x + (i % 2 ? -12 : 12)} y={p.y - 6} scale={1} /></g>;
    })}
    {Array.from({ length: pods }, (_, i) => {
      const p = points[Math.max(0, points.length - 2 - i)];
      return <PeaPod key={`p${i}`} x={p.x} y={p.y + 4} rotate={i % 2 ? 150 : 30} scale={0.9} />;
    })}
    {bag && <g transform={`translate(${top.x + 10} ${top.y - 14})`}><PaperBag scale={0.55} /></g>}
  </g></g>;
}

function PaperBag({ scale = 1 }) {
  return <g transform={`scale(${scale})`} filter="url(#gk-shadow)">
    <path d="M-22 -30 L22 -30 L26 26 C10 32 -10 32 -26 26Z" fill="url(#hd-paper)" stroke="#9c7a45" strokeWidth="1.5" />
    <path d="M-22 -30 L-16 -22 L-10 -30 L-4 -22 L2 -30 L8 -22 L14 -30 L22 -30" fill="none" stroke="#9c7a45" strokeWidth="1.2" />
    <path d="M-25 18 C-8 22 10 22 25 18" fill="none" stroke="#b8925a" strokeWidth="3" />
    <path d="M-14 -18 L-12 14" stroke="#fff" strokeOpacity=".4" strokeWidth="3" />
  </g>;
}

// Pea seed. Round seeds are smooth; wrinkled seeds have a crinkled outline.
function PeaSeed({ x = 0, y = 0, r = 10, round = true, yellow = true }) {
  const fill = yellow ? 'url(#hd-seed-y)' : 'url(#hd-seed-g)';
  const stroke = yellow ? '#9a7608' : '#3b6e1e';
  if (round) {
    const d = `M${-r} 0 C${-r} ${-r * 0.6} ${-r * 0.6} ${-r} 0 ${-r} C${r * 0.62} ${-r} ${r} ${-r * 0.55} ${r} 0.5 C${r} ${r * 0.6} ${r * 0.55} ${r} 0 ${r} C${-r * 0.6} ${r} ${-r} ${r * 0.6} ${-r} 0Z`;
    return <g transform={`translate(${x} ${y})`}>
      <path d={d} fill={fill} stroke={stroke} strokeWidth="0.8" />
      <ellipse cx={r * 0.55} cy={r * 0.1} rx={r * 0.12} ry={r * 0.22} fill={stroke} opacity=".5" />
      <ellipse cx={-r * 0.3} cy={-r * 0.38} rx={r * 0.32} ry={r * 0.2} fill="#fff" opacity=".55" />
    </g>;
  }
  let d = '';
  const n = 9;
  for (let i = 0; i <= n; i += 1) {
    const a = (i / n) * Math.PI * 2; const am = ((i - 0.5) / n) * Math.PI * 2;
    const px = Math.cos(a) * r * 0.9; const py = Math.sin(a) * r * 0.86;
    const cx = Math.cos(am) * r * 0.72; const cy = Math.sin(am) * r * 0.7;
    d += i === 0 ? `M${px.toFixed(1)} ${py.toFixed(1)}` : ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return <g transform={`translate(${x} ${y})`}>
    <path d={`${d}Z`} fill={fill} stroke={stroke} strokeWidth="0.8" />
    <path d={`M${-r * 0.5} ${-r * 0.2} q${r * 0.3} ${r * 0.25} ${r * 0.6} 0 M${-r * 0.2} ${r * 0.35} q${r * 0.3} -${r * 0.2} ${r * 0.6} 0`} fill="none" stroke={stroke} strokeWidth=".8" opacity=".55" />
    <ellipse cx={-r * 0.3} cy={-r * 0.4} rx={r * 0.25} ry={r * 0.14} fill="#fff" opacity=".45" />
  </g>;
}

function GardenBackdrop({ soilTop = 300 }) {
  return <g>
    <rect width="840" height="470" fill="url(#gk-sky)" />
    <circle cx="770" cy="60" r="70" fill="url(#gk-sun)" />
    <path d="M0 230 C120 190 220 215 330 200 C450 182 560 215 680 196 C760 185 810 200 840 196 L840 320 L0 320Z" fill="url(#hd-hill)" opacity=".75" />
    <g opacity=".85">{Array.from({ length: 15 }, (_, i) => <g key={i} transform={`translate(${i * 60 + 8} ${soilTop - 48})`}>
      <path d="M0 0 L5 -8 L10 0 L10 46 L0 46Z" fill="url(#hd-wood)" stroke="#7a4d26" strokeWidth=".8" />
    </g>)}<rect x="0" y={soilTop - 36} width="840" height="6" fill="#a8743f" /><rect x="0" y={soilTop - 16} width="840" height="6" fill="#a8743f" /></g>
    <path d={`M0 ${soilTop} C200 ${soilTop - 8} 600 ${soilTop + 6} 840 ${soilTop - 4} L840 470 L0 470Z`} fill="url(#gk-soil)" />
    {Array.from({ length: 28 }, (_, i) => <ellipse key={i} cx={(i * 97) % 840} cy={soilTop + 20 + ((i * 53) % (460 - soilTop))} rx="3" ry="1.6" fill="#3d2616" opacity=".45" />)}
    {Array.from({ length: 40 }, (_, i) => <path key={`g${i}`} d={`M${i * 21 + 4} ${soilTop + 3} q2 -8 5 -10 M${i * 21 + 8} ${soilTop + 3} q0 -7 -3 -9`} stroke="#5d9a3c" strokeWidth="1.4" fill="none" />)}
  </g>;
}

function WoodSign({ x, y, w, h, children }) {
  return <g transform={`translate(${x} ${y})`} filter="url(#gk-shadow)">
    <rect x="6" y="6" width={w - 12} height={h - 12} rx="10" fill="url(#hd-wood)" stroke="#6e4522" strokeWidth="3" />
    {[0.33, 0.66].map((f) => <path key={f} d={`M12 ${h * f} C${w * 0.3} ${h * f - 3} ${w * 0.7} ${h * f + 3} ${w - 12} ${h * f}`} stroke="#9c6a3a" strokeWidth="1" fill="none" opacity=".6" />)}
    <rect x="12" y="12" width={w - 24} height={h - 24} rx="7" fill="#fbf2df" opacity=".94" />
    {children}
  </g>;
}

/* ------------------------------------------------------------------ */
/* Level 1: Variation over generations (Fig. 8.1)                      */
/* ------------------------------------------------------------------ */

const ERROR_RATE = 0.09;
const MAX_ROWS = { asexual: 4, sexual: 3 };

function Beetle({ genes, scale = 1 }) {
  const [c, sp, an, sz, lg] = genes.map((gene) => gene.value);
  const s = scale * [0.86, 1, 1.14][sz];
  const leg = [8, 13, 17][lg];
  const ant = [10, 17, 25][an];
  const dark = ['#1b3878', '#11605a', '#82261b', '#55297e'][c];
  const body = 'M0 -20 C18 -20 23 -4 22 12 C21 27 11 34 0 34 C-11 34 -21 27 -22 12 C-23 -4 -18 -20 0 -20Z';
  return <g transform={`scale(${s})`}>
    {[-8, 3, 14].map((ly, i) => <g key={ly} stroke="#2b2420" strokeWidth="2.2" fill="none" strokeLinecap="round">
      <path d={`M-19 ${ly} q${-leg * 0.6} ${-3 + i * 2} ${-leg} ${4 + i * 4}`} />
      <path d={`M19 ${ly} q${leg * 0.6} ${-3 + i * 2} ${leg} ${4 + i * 4}`} />
      {lg === 2 && <path d={`M${-19 - leg * 0.6} ${ly + 1} l-3 -4 M${19 + leg * 0.6} ${ly + 1} l3 -4`} strokeWidth="1.4" />}
    </g>)}
    <g stroke="#2b2420" strokeWidth="1.8" fill="none" strokeLinecap="round">
      <path d={`M-4 -31 q-4 ${-ant * 0.5} -10 ${-ant}`} /><path d={`M4 -31 q4 ${-ant * 0.5} 10 ${-ant}`} />
    </g>
    <circle cx="-10" cy={-31 - ant} r="2.6" fill="#2b2420" /><circle cx="10" cy={-31 - ant} r="2.6" fill="#2b2420" />
    <path d="M-10 -28 C-10 -36 10 -36 10 -28 C10 -22 -10 -22 -10 -28Z" fill={dark} />
    <circle cx="-5" cy="-30" r="1.8" fill="#fff" /><circle cx="5" cy="-30" r="1.8" fill="#fff" />
    <path d="M-15 -19 C-14 -26 14 -26 15 -19 C10 -16 -10 -16 -15 -19Z" fill={dark} />
    <path d={body} fill={`url(#hd-bt-${c})`} stroke={dark} strokeWidth="1.4" />
    <path d="M0 -18 L0 33" stroke={dark} strokeWidth="1.4" />
    {sp === 1 && <><circle cx="-10" cy="4" r="4" fill={dark} /><circle cx="10" cy="4" r="4" fill={dark} /></>}
    {sp === 2 && [[-10, -4], [10, -4], [-11, 14], [11, 14]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.4" fill={dark} />)}
    {sp === 3 && <path d="M-21 6 C-10 2 10 2 21 6 L21 12 C10 8 -10 8 -21 12Z" fill="#f6e7a6" opacity=".9" />}
    <Gloss d="M-14 -12 C-12 -18 -4 -18 -3 -12 C-4 0 -12 4 -14 -4Z" />
  </g>;
}

function rowY(mode, r) { return mode === 'asexual' ? [62, 168, 278, 392][r] : [80, 232, 392][r]; }
function rowX(n, i) { const spacing = Math.min(200, 780 / n); return 420 + (i - (n - 1) / 2) * spacing; }

function VariationLevel({ levels, level, onLevel }) {
  const rngRef = useRef(createRng(20261));
  const idRef = useRef(0);
  const nextId = useCallback(() => { idRef.current += 1; return idRef.current; }, []);
  const [mode, setMode] = useState('asexual');
  const [trees, setTrees] = useState({ asexual: { rows: [founders('asexual')], next: null }, sexual: { rows: [founders('sexual')], next: null } });
  const [picked, setPicked] = useState(null);
  const [inspect, setInspect] = useState(null);
  const goalList = useMemo(() => [
    { id: 'asexual', label: 'One parent: tap beetles to divide until the 4th generation has 8' },
    { id: 'spot', label: 'Tap a sparkle to find a new variation (a DNA copying error)' },
    { id: 'sexual', label: 'Two parents: pick pairs to mate until the 3rd generation has 8' },
    { id: 'compare', label: 'Compare the bottom rows of both family trees' },
  ], []);
  const { done, complete, allDone, stars } = useGoals(goalList);
  const { feedback, show } = useFeedback();
  const tree = trees[mode];
  const parentRow = tree.rows[tree.rows.length - 1];
  const genOfParents = tree.rows.length - 1;
  const canBreed = tree.rows.length < MAX_ROWS[mode];

  const commit = useCallback((m, nextTree) => {
    if (nextTree.next && nextTree.next.every(Boolean)) {
      nextTree = { rows: [...nextTree.rows, nextTree.next], next: null };
    }
    setTrees((t) => ({ ...t, [m]: nextTree }));
    if (nextTree.rows.length === MAX_ROWS[m]) complete(m);
  }, [complete]);

  useEffect(() => { if (done.has('asexual') && done.has('sexual')) complete('compare'); }, [done, complete]);

  const tapParent = (index) => {
    const p = { x: rowX(parentRow.length, index), y: rowY(mode, genOfParents) };
    if (!canBreed) { show('This family tree is complete.', { ...p, y: p.y - 40 }); return; }
    const next = tree.next || Array(parentRow.length * 2).fill(null);
    const gen = genOfParents + 1;
    if (mode === 'asexual') {
      if (next[index * 2]) { show('This beetle has already divided.', { ...p, y: p.y - 40, tone: 'bad' }); return; }
      const kids = divideOrganism(parentRow[index], index, rngRef.current, { errorRate: ERROR_RATE, gen, nextId });
      const filled = [...next]; filled[index * 2] = kids[0]; filled[index * 2 + 1] = kids[1];
      commit('asexual', { rows: tree.rows, next: filled });
      return;
    }
    if (picked === null) { setPicked(index); show('Now pick a second parent.', { ...p, y: p.y - 44, ms: 1400 }); return; }
    if (picked === index) { setPicked(null); return; }
    const free = next.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    const filled = [...next];
    free.slice(0, 2).forEach((slot) => { filled[slot] = mateOrganisms(parentRow[picked], parentRow[index], [picked, index], rngRef.current, { errorRate: ERROR_RATE, gen, nextId }); });
    setPicked(null);
    commit('sexual', { rows: tree.rows, next: filled });
    show('Two offspring: each gene comes from one parent.', { x: 420, y: rowY('sexual', genOfParents + 1) + 52, tone: 'good' });
  };

  const dropParent = (index, point) => {
    if (mode !== 'sexual') { tapParent(index); return; }
    const target = parentRow.findIndex((_, i) => i !== index && dist(point, { x: rowX(parentRow.length, i), y: rowY(mode, genOfParents) }) < 40);
    if (target < 0) { show('Drop the beetle on another parent to mate them.', { x: point.x, y: point.y - 30, tone: 'bad' }); return; }
    const next = tree.next || Array(parentRow.length * 2).fill(null);
    const gen = genOfParents + 1;
    const free = next.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    const filled = [...next];
    free.slice(0, 2).forEach((slot) => { filled[slot] = mateOrganisms(parentRow[index], parentRow[target], [index, target], rngRef.current, { errorRate: ERROR_RATE, gen, nextId }); });
    setPicked(null);
    commit('sexual', { rows: tree.rows, next: filled });
  };

  const allRows = tree.next ? [...tree.rows, tree.next] : tree.rows;
  const summary = (m) => { const t = trees[m]; return t.rows.length === MAX_ROWS[m] ? countDistinctDesigns(t.rows[t.rows.length - 1]) : null; };

  return <GameStage chapter={CHAPTER} title="Variation builds up over generations" theme="plant" celebrate={allDone}
    instruction={mode === 'asexual' ? 'Tap a glowing beetle: it divides into two. Copying DNA makes small errors.' : 'Tap two glowing parents (or drag one onto another) to mate them.'}
    goals={goalList} done={done} stars={stars} levels={levels} level={level} onLevel={onLevel}
    rule="Offspring inherit differences from parents and add new ones"
    sceneLabel="Family tree of beetles"
    tray={<>
      <ToolTile icon={<svg viewBox="-30 -50 60 90"><Beetle genes={founders('asexual')[0].genes} /></svg>} label="One parent" active={mode === 'asexual'} onUse={() => { setMode('asexual'); setPicked(null); }} />
      <ToolTile icon={<svg viewBox="-60 -50 120 90"><g transform="translate(-24 0)"><Beetle genes={founders('sexual')[0].genes} /></g><g transform="translate(24 0)"><Beetle genes={founders('sexual')[1].genes} /></g></svg>} label="Two parents" active={mode === 'sexual'} onUse={() => { setMode('sexual'); setPicked(null); }} />
    </>}>
    <HdDefs />
    <rect width="840" height="470" fill="url(#gk-sky)" />
    <path d="M0 120 C200 100 400 130 840 110 L840 470 L0 470Z" fill="#cfe7b4" />
    <path d="M0 300 C220 280 500 320 840 290 L840 470 L0 470Z" fill="#b6d896" />
    {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${(i * 61) % 840} ${140 + ((i * 89) % 320)} q3 -10 6 -12 M${(i * 61) % 840 + 4} ${140 + ((i * 89) % 320)} q-1 -8 -4 -11`} stroke="#7fb35a" strokeWidth="1.5" fill="none" opacity=".7" />)}
    <text x="18" y="30" className="gk-scene-text">{mode === 'asexual' ? 'One parent (asexual)' : 'Two parents (sexual)'}</text>
    {allRows.map((row, r) => <text key={`g${r}`} x="18" y={rowY(mode, r) + 5} className="hd-gen-label">{r === 0 ? 'P' : `Gen ${r}`}</text>)}
    {/* lines */}
    {allRows.slice(1).map((row, r) => row.map((child, i) => child && child.parents.map((pi, k) => {
      const from = { x: rowX(allRows[r].length, pi), y: rowY(mode, r) + 30 };
      const to = { x: rowX(row.length, i), y: rowY(mode, r + 1) - 34 };
      return <path key={`${r}-${i}-${k}`} d={`M${from.x} ${from.y} C${from.x} ${(from.y + to.y) / 2} ${to.x} ${(from.y + to.y) / 2} ${to.x} ${to.y}`} fill="none" stroke={k ? '#c47a3a' : '#5f7d4a'} strokeWidth="2" strokeDasharray={k ? '5 4' : ''} opacity=".7" />;
    })))}
    {allRows.map((row, r) => row.map((ind, i) => {
      if (!ind) return <circle key={`${r}-${i}`} cx={rowX(row.length, i)} cy={rowY(mode, r)} r="14" fill="none" stroke="#7fa36a" strokeDasharray="4 4" opacity=".6" />;
      const x = rowX(row.length, i); const y = rowY(mode, r);
      const scale = row.length >= 8 ? 0.82 : 1;
      const isParent = r === genOfParents && canBreed;
      const fresh = newVariations(ind, r);
      const beetle = <g filter="url(#gk-shadow)"><Beetle genes={ind.genes} scale={scale} /></g>;
      return <g key={`${r}-${i}`} className="hd-pop">
        {isParent ? <DragItem x={x} y={y} label={`Beetle ${i + 1} of generation ${r}`} onTap={() => tapParent(i)} onDrop={(p) => dropParent(i, p)}>
          <ellipse cx="0" cy="4" rx="34" ry="42" fill="none" stroke={picked === i ? '#e0703c' : '#f2b632'} strokeWidth={picked === i ? 4 : 3} className={picked === i ? '' : 'gk-pulse'} />
          {beetle}
        </DragItem> : <g transform={`translate(${x} ${y})`}>{beetle}</g>}
        {fresh.length > 0 && <Hotspot label={`New variation: ${fresh.join(', ')}`} onTap={() => { setInspect({ x, y, text: `New: ${fresh.join(', ')}` }); complete('spot'); }}>
          <g transform={`translate(${x + 24} ${y - 26})`} className="hd-sparkle"><circle r="13" fill="#fff" opacity=".01" /><path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5Z" fill="#ffd23f" stroke="#c9900c" strokeWidth="1" /></g>
        </Hotspot>}
      </g>;
    }))}
    {inspect && <PartLabel x={inspect.x + 20} y={inspect.y - 20} tx={Math.min(inspect.x + 60, 700)} ty={inspect.y - 52} text={inspect.text} />}
    {['asexual', 'sexual'].map((m, k) => summary(m) !== null && <g key={m} transform={`translate(${620} ${16 + k * 40})`}>
      <rect width="206" height="32" rx="16" fill={m === 'asexual' ? '#fff8e6' : '#fde9dc'} stroke="#c7a16a" />
      <text x="103" y="21" textAnchor="middle" className="hd-chip-text">{m === 'asexual' ? 'One parent' : 'Two parents'}: {summary(m)} designs in last row</text>
    </g>)}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 2: Earlobe survey (Activity 8.1, Fig. 8.2)                    */
/* ------------------------------------------------------------------ */

const CLASS_SIZE = 12;
const SEATS = Array.from({ length: CLASS_SIZE }, (_, i) => {
  const row = Math.floor(i / 4); const col = i % 4;
  const scale = [0.8, 0.9, 1][row];
  return { x: 80 + col * 118 + row * 6, y: [118, 232, 352][row], scale };
});

// Big ear seen from the side. free: the lobe hangs below where the ear joins the head.
function EarArt({ free, skin = 'url(#hd-ear-skin)' }) {
  const lobe = free
    ? 'C30 52 34 76 18 86 C4 94 -10 86 -12 72 C-13 64 -16 58 -22 56'
    : 'C22 58 8 70 -6 76 C-14 79 -20 76 -24 70';
  return <g>
    <path d={`M-20 -78 C14 -96 54 -76 56 -34 C58 -4 46 22 34 40 ${lobe} C-26 40 -30 0 -32 -30 C-33 -58 -28 -72 -20 -78Z`} fill={skin} stroke="#5e3420" strokeWidth="3.6" />
    <path d="M-14 -66 C12 -80 42 -64 42 -34 C42 -10 32 10 22 26" fill="none" stroke="#b97650" strokeWidth="3" strokeLinecap="round" />
    <path d="M-8 -50 C10 -58 28 -46 28 -28 C28 -12 18 2 6 10" fill="none" stroke="#c98a63" strokeWidth="5" strokeLinecap="round" opacity=".7" />
    <path d="M-10 -20 C2 -34 18 -24 14 -6 C10 8 -4 12 -14 4 C-20 -4 -18 -12 -10 -20Z" fill="#a8613f" opacity=".55" />
    <path d="M-26 -8 C-20 -14 -16 -8 -20 0" fill="none" stroke="#9a5f3e" strokeWidth="3" strokeLinecap="round" />
    {free && <path d="M6 74 C10 80 16 80 20 74" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />}
  </g>;
}

function Student({ kind, index, selected, mark }) {
  const skin = `url(#hd-skin-${index % 4})`;
  const hair = ['#2b1d14', '#4a2e1b', '#16110d', '#5b3a22', '#1f1a17'][index % 5];
  const shirt = ['#f2f2f2', '#e9eef7'][index % 2];
  const longHair = index % 3 === 1;
  return <g>
    <path d="M-38 70 C-36 40 36 40 38 70Z" fill={shirt} stroke="#b8bfca" strokeWidth="1.2" />
    <path d="M-10 44 L0 58 L10 44" fill="none" stroke="#4062a0" strokeWidth="3" />
    <path d="M-8 30 L-8 46 L8 46 L8 30Z" fill={skin} />
    <path d="M-30 -4 C-32 -34 -10 -46 8 -44 C28 -42 38 -24 36 -2 C34 22 20 36 2 36 C-14 36 -26 26 -30 12 L-37 8 C-39 4 -34 0 -30 -4Z" fill={skin} stroke="#8a5536" strokeWidth="1.2" />
    <path d={longHair ? 'M-32 -8 C-36 -44 30 -58 40 -14 C44 10 40 38 30 50 C34 20 30 0 26 -8 C14 -18 -10 -26 -32 -8Z' : 'M-32 -6 C-36 -44 30 -56 39 -12 C36 -18 30 -22 22 -24 C8 -28 -16 -26 -32 -6Z'} fill={hair} />
    <circle cx="-14" cy="-2" r="2.4" fill="#2b1d14" />
    <path d="M-22 16 C-16 20 -10 20 -6 17" fill="none" stroke="#7a3e2a" strokeWidth="1.6" strokeLinecap="round" />
    <g transform="translate(16 2) scale(0.19)"><EarArt free={kind === 'free'} skin={skin} /></g>
    {selected && <circle cx="16" cy="4" r="22" fill="none" stroke="#e0703c" strokeWidth="3" className="gk-pulse" />}
    {mark && <g transform="translate(-26 -48)"><rect x="-16" y="-12" width="32" height="22" rx="11" fill={mark === 'free' ? '#3f8f5a' : '#4f6fb8'} /><text y="4" textAnchor="middle" className="hd-badge-text">{mark === 'free' ? 'Free' : 'Att.'}</text></g>}
  </g>;
}

function ChalkTally({ x, y, n }) {
  return <g transform={`translate(${x} ${y})`} stroke="#f5f1e4" strokeWidth="2.6" strokeLinecap="round">
    {Array.from({ length: n }, (_, i) => {
      const group = Math.floor(i / 5); const k = i % 5; const gx = group * 44;
      if (k === 4) return <path key={i} d={`M${gx - 4} 20 L${gx + 32} 2`} />;
      return <path key={i} d={`M${gx + k * 8} 0 L${gx + k * 8 + 1} 22`} />;
    })}
  </g>;
}

function Stamp({ choice, x, y, onTap, onDrop }) {
  return <DragItem x={x} y={y} label={`Stamp: ${choice} earlobe`} onTap={() => onTap(choice)} onDrop={(p) => onDrop(choice, p)}>
  <g filter="url(#gk-shadow)">
    <path d="M-12 -40 C-12 -50 12 -50 12 -40 L10 -14 L-10 -14Z" fill="url(#hd-wood)" stroke="#6e4522" strokeWidth="1.5" />
    <path d="M-34 -14 L34 -14 L30 4 L-30 4Z" fill="url(#hd-wood-dark)" />
    <rect x="-36" y="4" width="72" height="22" rx="5" fill={choice === 'free' ? '#3f8f5a' : '#4f6fb8'} />
    <text y="20" textAnchor="middle" className="hd-stamp-text">{choice === 'free' ? 'FREE' : 'ATTACHED'}</text>
  </g>
</DragItem>;
}

function EarlobeLevel({ levels, level, onLevel }) {
  const kinds = useMemo(() => {
    const list = generateClass(CLASS_SIZE, 4);
    if (!list.includes('attached')) list[3] = 'attached';
    if (!list.includes('free')) list[0] = 'free';
    return list;
  }, []);
  const [marks, setMarks] = useState({});
  const [selected, setSelected] = useState(0);
  const [wobble, setWobble] = useState(0);
  const goalList = useMemo(() => [
    { id: 'free', label: 'Stamp a free earlobe' },
    { id: 'attached', label: 'Stamp an attached earlobe' },
    { id: 'all', label: 'Survey all 12 students and read the class percentages' },
  ], []);
  const { done, complete, allDone, stars } = useGoals(goalList);
  const { feedback, show } = useFeedback();
  const tally = tallyEarlobes(marks);
  const LOUPE = { x: 700, y: 330, r: 108 };

  const classify = (choice) => {
    if (selected === null) return;
    const truth = kinds[selected];
    if (choice !== truth) {
      setWobble((w) => w + 1);
      show(truth === 'free' ? 'Look again: the lobe hangs below the join.' : 'Look again: the lobe joins the head directly.', { x: LOUPE.x, y: LOUPE.y - LOUPE.r - 6, tone: 'bad' });
      return;
    }
    const nextMarks = { ...marks, [selected]: truth };
    setMarks(nextMarks);
    complete(truth);
    show(truth === 'free' ? 'Free earlobe ✓' : 'Attached earlobe ✓', { x: LOUPE.x, y: LOUPE.y - LOUPE.r - 6, tone: 'good' });
    if (Object.keys(nextMarks).length === CLASS_SIZE) complete('all');
    const next = Array.from({ length: CLASS_SIZE }, (_, k) => (selected + 1 + k) % CLASS_SIZE).find((k) => !nextMarks[k]);
    setSelected(next ?? null);
  };

  const dropStamp = (choice, p) => {
    if (inCircle(p, LOUPE, LOUPE.r + 10)) { classify(choice); return; }
    const seat = SEATS.findIndex((s) => dist(p, s) < 45 * s.scale);
    if (seat >= 0 && !marks[seat]) { setSelected(seat); show('Now stamp the big ear in the magnifier.', { x: p.x, y: p.y - 40 }); return; }
    show('Drop the stamp on the ear in the magnifier.', { x: p.x, y: p.y - 30, tone: 'bad' });
  };


  return <GameStage chapter={CHAPTER} title="Free or attached earlobe?" theme="body" celebrate={allDone}
    instruction="Tap a student to look at the ear. Drag the right stamp onto the magnified ear."
    goals={goalList} done={done} stars={stars} levels={levels} level={level} onLevel={onLevel}
    sceneLabel="Classroom earlobe survey"
    tray={<>
      <ToolTile icon={<svg viewBox="-40 -50 80 80"><rect x="-36" y="-10" width="72" height="22" rx="5" fill="#3f8f5a" /></svg>} label="Free" onUse={() => classify('free')} />
      <ToolTile icon={<svg viewBox="-40 -50 80 80"><rect x="-36" y="-10" width="72" height="22" rx="5" fill="#4f6fb8" /></svg>} label="Attached" onUse={() => classify('attached')} />
    </>}>
    <HdDefs />
    <defs><radialGradient id="hd-ear-skin" cx="40%" cy="35%" r="80%"><stop offset="0" stopColor={['#f6d2b3', '#e8b98f', '#c98f62', '#a36d47'][(selected ?? 0) % 4]} /><stop offset="1" stopColor={['#c98a62', '#a8703f', '#7f4f2e', '#5e3820'][(selected ?? 0) % 4]} /></radialGradient></defs>
    <rect width="840" height="470" fill="url(#hd-wall)" />
    <rect y="300" width="840" height="170" fill="url(#hd-floor)" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 110 - 40} 470 L${i * 95 + 10} 300`} stroke="#8a5d33" strokeWidth="1" opacity=".35" />)}
    <rect x="200" y="10" width="120" height="50" rx="4" fill="#bfe3f5" stroke="#b08850" strokeWidth="5" />
    <path d="M260 10 L260 60 M200 35 L320 35" stroke="#b08850" strokeWidth="3" />
    {/* blackboard */}
    <g filter="url(#gk-shadow)"><rect x="548" y="14" width="278" height="190" rx="6" fill="url(#hd-board)" stroke="#8b5a2e" strokeWidth="8" /></g>
    <text x="566" y="44" className="hd-chalk">Our class</text>
    <text x="566" y="82" className="hd-chalk small">Free</text>
    <ChalkTally x={650} y={64} n={tally.free} />
    <text x="566" y="126" className="hd-chalk small">Attached</text>
    <ChalkTally x={650} y={108} n={tally.attached} />
    <text x="566" y="164" className="hd-chalk small">Counted {tally.counted} / {CLASS_SIZE}</text>
    {tally.counted === CLASS_SIZE && <text x="566" y="190" className="hd-chalk small hd-pop">Free {Math.round(tally.freePercent)}% · Attached {Math.round(tally.attachedPercent)}%</text>}
    {/* desks and students, back row first */}
    {SEATS.map((s, i) => <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.scale})`}>
      <Hotspot label={`Student ${i + 1}${marks[i] ? `, ${marks[i]} earlobe` : ''}`} onTap={() => setSelected(i)}>
        <Student kind={kinds[i]} index={i} selected={selected === i} mark={marks[i]} />
      </Hotspot>
      <path d="M-50 62 L50 62 L56 80 L-56 80Z" fill="url(#hd-wood)" stroke="#6e4522" strokeWidth="1.5" />
      <path d="M-46 80 L-46 96 M46 80 L46 96" stroke="#5b3a1c" strokeWidth="4" />
    </g>)}
    {/* magnifier */}
    {selected !== null && <line x1={SEATS[selected].x + 16 * SEATS[selected].scale} y1={SEATS[selected].y} x2={LOUPE.x - LOUPE.r} y2={LOUPE.y} stroke="#e0703c" strokeWidth="2" strokeDasharray="6 5" />}
    <g key={wobble} className={wobble ? 'gk-wobble' : ''}>
      <path d={`M${LOUPE.x + 70} ${LOUPE.y + 80} L${LOUPE.x + 104} ${LOUPE.y + 130}`} stroke="#5b3a1c" strokeWidth="18" strokeLinecap="round" />
      <circle cx={LOUPE.x} cy={LOUPE.y} r={LOUPE.r + 10} fill="url(#gk-metal)" filter="url(#gk-shadow)" />
      <clipPath id="hd-loupe"><circle cx={LOUPE.x} cy={LOUPE.y} r={LOUPE.r} /></clipPath>
      <g clipPath="url(#hd-loupe)">
        <rect x={LOUPE.x - LOUPE.r} y={LOUPE.y - LOUPE.r} width={LOUPE.r * 2} height={LOUPE.r * 2} fill={['#f3cfb2', '#e2b48c', '#c48c60', '#9c6a45'][(selected ?? 0) % 4]} />
        {selected !== null ? <>
          <path d={`M${LOUPE.x - 110} ${LOUPE.y + 70} C${LOUPE.x - 40} ${LOUPE.y + 110} ${LOUPE.x + 20} ${LOUPE.y + 100} ${LOUPE.x + 110} ${LOUPE.y + 30}`} fill="none" stroke="#9a5f3e" strokeWidth="2" opacity=".5" />
          <path d={`M${LOUPE.x + 40} ${LOUPE.y - 110} C${LOUPE.x + 80} ${LOUPE.y - 60} ${LOUPE.x + 100} ${LOUPE.y - 10} ${LOUPE.x + 110} ${LOUPE.y}`} fill={['#2b1d14', '#4a2e1b', '#16110d', '#5b3a22', '#1f1a17'][selected % 5]} opacity=".9" />
          <g transform={`translate(${LOUPE.x + 2} ${LOUPE.y - 10}) scale(0.8)`}>
            <path d="M-34 -84 C-36 -20 -34 40 -24 62" fill="none" stroke="#7a4a2c" strokeWidth="1.6" strokeDasharray="5 5" opacity=".55" />
            <g transform="translate(7 10)" opacity=".4"><EarArt free={kinds[selected] === 'free'} skin="#3a2014" /></g>
            <EarArt free={kinds[selected] === 'free'} />
          </g>
          {marks[selected] && <PartLabel x={LOUPE.x + 6} y={LOUPE.y + 76} tx={LOUPE.x - 60} ty={LOUPE.y + 96} anchor="end" text={marks[selected] === 'free' ? 'free earlobe' : 'attached earlobe'} />}
        </> : <text x={LOUPE.x} y={LOUPE.y} textAnchor="middle" className="gk-scene-text">Survey done!</text>}
        <circle cx={LOUPE.x} cy={LOUPE.y} r={LOUPE.r} fill="url(#gk-glass)" pointerEvents="none" opacity=".35" />
      </g>
    </g>
    <Stamp choice="free" x={548} y={300} onTap={classify} onDrop={dropStamp} />
    <Stamp choice="attached" x={548} y={410} onTap={classify} onDrop={dropStamp} />
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 3: Mendel's garden (Fig. 8.3) + Punnett square               */
/* ------------------------------------------------------------------ */

const LOUPE_G = { x: 420, y: 168, r: 126 };
const ANTHERS = [{ x: -40, y: -30 }, { x: -24, y: -56 }, { x: 4, y: -68 }, { x: 30, y: -56 }, { x: 44, y: -28 }];
const STIGMA = { x: 4, y: -40 };
const FLOWER_SCALE = 0.85;
const FLOWER_DY = 30;
const SHORT_FLOWER = { x: 712, y: 344 };
const F1_HOLES = [300, 420, 540, 660];
const FIELD = Array.from({ length: 40 }, (_, i) => ({ x: 110 + (i % 10) * 74 + (Math.floor(i / 10) % 2) * 22, y: 345 + Math.floor(i / 10) * 37 }));
const F2_GENOTYPES = sampleOffspring('Tt', 'Tt', 40, 5);
const MONO = punnettSquare('Tt', 'Tt');
const PUN = { x: 400, y: 92, cell: 86 };

function BigFlower({ removed, pollinated, bagged, pod }) {
  if (pod) {
    return <g>
      <path d="M-70 40 C-40 0 40 -10 80 20" fill="none" stroke="url(#gk-stem)" strokeWidth="8" strokeLinecap="round" />
      <g transform="translate(-60 30) rotate(-18) scale(3.4)" className="hd-pop"><PeaPod /></g>
      <path d="M-62 30 C-70 24 -74 16 -70 8" fill="none" stroke="#c9a2d8" strokeWidth="3" opacity=".7" />
    </g>;
  }
  return <g>
    <path d="M0 10 C-70 6 -108 -60 -80 -100 C-58 -128 -16 -116 0 -86 C16 -116 58 -128 80 -100 C108 -60 70 6 0 10Z" fill="url(#hd-violet)" stroke="#7d3aa0" strokeWidth="2" />
    {[-50, -25, 0, 25, 50].map((a) => <path key={a} d={`M0 0 C${a * 0.6} -30 ${a * 1.2} -70 ${a * 1.4} -96`} stroke="#8a4aa8" strokeWidth="1.2" fill="none" opacity=".45" />)}
    <path d="M-6 20 C-60 30 -90 0 -70 -30 C-50 -50 -20 -30 -8 -10Z" fill="url(#hd-wing)" stroke="#9a5fc0" strokeWidth="1.5" />
    <path d="M6 20 C60 30 90 0 70 -30 C50 -50 20 -30 8 -10Z" fill="url(#hd-wing)" stroke="#9a5fc0" strokeWidth="1.5" />
    <path d="M-30 40 C-40 10 -24 -6 -10 -8 L-2 60Z" fill="#f3e3f7" stroke="#b789cf" strokeWidth="1.5" />
    <path d="M30 40 C40 10 24 -6 10 -8 L2 60Z" fill="#f3e3f7" stroke="#b789cf" strokeWidth="1.5" />
    <path d="M-16 76 C-26 60 -20 50 -10 44 L10 44 C20 50 26 60 16 76 C8 84 -8 84 -16 76Z" fill="#7cb24a" stroke="#4f8a2f" strokeWidth="1.5" />
    {/* pistil */}
    <path d={`M0 60 C-4 30 -6 0 -2 -20 C0 -30 2 -36 ${STIGMA.x} ${STIGMA.y}`} fill="none" stroke="#7fb24f" strokeWidth="7" strokeLinecap="round" />
    <ellipse cx={STIGMA.x} cy={STIGMA.y - 4} rx="9" ry="7" fill="#a8d46a" stroke="#5c8f34" strokeWidth="1.5" />
    {pollinated && Array.from({ length: 9 }, (_, i) => <circle key={i} cx={STIGMA.x - 6 + (i % 3) * 6} cy={STIGMA.y - 8 + Math.floor(i / 3) * 4} r="2.6" fill="url(#gk-pollen)" />)}
    {/* stamens */}
    {ANTHERS.map((a, i) => <g key={i}>
      <path d={`M0 54 C${a.x * 0.3} 20 ${a.x * 0.8} ${a.y + 30} ${a.x} ${a.y + 8}`} fill="none" stroke="#e6e0c8" strokeWidth="3" strokeDasharray={removed.has(i) ? '0' : ''} opacity={removed.has(i) ? 0.35 : 1} />
      {!removed.has(i) && <g><ellipse cx={a.x} cy={a.y} rx="10" ry="7" fill="url(#gk-pollen)" stroke="#b88a10" strokeWidth="1.2" /><path d={`M${a.x - 6} ${a.y} L${a.x + 6} ${a.y}`} stroke="#b88a10" strokeWidth="1" /></g>}
    </g>)}
    {bagged && <g transform="translate(0 -30) scale(2.6)" opacity=".92"><PaperBag /></g>}
  </g>;
}

function Tweezers() {
  return <g filter="url(#gk-shadow)"><rect x="-14" y="-40" width="28" height="70" fill="#fff" opacity=".01" /><path d="M-4 -34 L-2 22 L0 24 L2 22 L4 -34" fill="none" stroke="url(#gk-metal)" strokeWidth="5" strokeLinecap="round" /><path d="M-6 -34 L6 -34" stroke="#6c757d" strokeWidth="6" strokeLinecap="round" /></g>;
}
function Brush({ loaded }) {
  return <g filter="url(#gk-shadow)" transform="rotate(-20)"><rect x="-3" y="-30" width="6" height="40" rx="3" fill="#b5442a" /><rect x="-4" y="8" width="8" height="8" fill="url(#gk-metal)" /><path d="M-4 16 C-6 24 -2 32 0 34 C2 32 6 24 4 16Z" fill={loaded ? 'url(#gk-pollen)' : '#e9dcc0'} stroke="#8a6a3a" strokeWidth="1" /></g>;
}
function AlleleToken({ allele, size = 30 }) {
  const dom = allele === allele.toUpperCase();
  return <g filter="url(#gk-shadow)"><circle r={size / 2} fill={dom ? '#e0703c' : '#4f8fbf'} stroke="#fff" strokeWidth="2.5" /><text y={size * 0.2} textAnchor="middle" className="hd-allele-text" style={{ fontSize: size * 0.62 }}>{allele}</text></g>;
}

function GardenLevel({ levels, level, onLevel }) {
  const later = useTimeout();
  const [phase, setPhase] = useState('cross');
  const [removed, setRemoved] = useState(() => new Set());
  const [brushLoaded, setBrushLoaded] = useState(false);
  const [pollinated, setPollinated] = useState(false);
  const [bagged, setBagged] = useState(false);
  const [pod, setPod] = useState(false);
  const [planted, setPlanted] = useState(0);
  const [selfBag, setSelfBag] = useState(null);
  const [selfPod, setSelfPod] = useState(false);
  const [sown, setSown] = useState(() => new Set());
  const [slots, setSlots] = useState({});
  const goalList = useMemo(() => [
    { id: 'cross', label: 'Cross tall × short: remove stamens, dust pollen, bag the flower' },
    { id: 'f1', label: 'Sow the F1 seeds and see how tall they grow' },
    { id: 'f2', label: 'Bag an F1 flower to self-pollinate, then sow the F2 field' },
    { id: 'punnett', label: 'Fill the Punnett square to explain the F2 count' },
  ], []);
  const { done, complete, allDone, stars } = useGoals(goalList);
  const { feedback, show } = useFeedback();
  const emasculated = removed.size === ANTHERS.length;
  const loupe = (pt) => ({ x: LOUPE_G.x + pt.x * FLOWER_SCALE, y: LOUPE_G.y + FLOWER_DY + pt.y * FLOWER_SCALE });

  const removeAnther = (i) => {
    if (removed.has(i)) return;
    const next = new Set(removed).add(i); setRemoved(next);
    if (next.size === ANTHERS.length) show('All stamens removed: no self-pollination now.', { ...loupe(STIGMA), y: LOUPE_G.y - LOUPE_G.r + 4, tone: 'good' });
  };
  const applyTweezers = (p) => {
    if (p) {
      const hit = ANTHERS.findIndex((a, i) => !removed.has(i) && dist(p, loupe(a)) < 26);
      if (hit >= 0) removeAnther(hit); else show('Pick a yellow anther (stamen) with the tweezers.', { x: p.x, y: p.y - 30, tone: 'bad' });
    } else {
      const next = ANTHERS.findIndex((_, i) => !removed.has(i)); if (next >= 0) removeAnther(next);
    }
  };
  const applyPollen = (at) => {
    if (!emasculated) { show('Remove all stamens first, or the flower pollinates itself.', { ...at, tone: 'bad' }); return; }
    if (!brushLoaded) { show('Load the brush with pollen from the short plant.', { ...at, tone: 'bad' }); return; }
    setPollinated(true); setBrushLoaded(false);
    show('Short-plant pollen is on the stigma.', { ...at, tone: 'good' });
  };
  const applyBrush = (p) => {
    if (!p) { if (!brushLoaded) { setBrushLoaded(true); show('Brush dusted with pollen.', { x: SHORT_FLOWER.x, y: SHORT_FLOWER.y - 40, tone: 'good' }); } else applyPollen({ x: LOUPE_G.x, y: LOUPE_G.y - LOUPE_G.r + 4 }); return; }
    if (dist(p, SHORT_FLOWER) < 50) { setBrushLoaded(true); show('Brush dusted with pollen from the short plant.', { x: SHORT_FLOWER.x - 60, y: SHORT_FLOWER.y - 50, tone: 'good' }); return; }
    if (dist(p, loupe(STIGMA)) < 60) { applyPollen({ x: p.x, y: p.y - 40 }); return; }
    show('Touch the short plant’s flower, then the stigma.', { x: p.x, y: p.y - 30, tone: 'bad' });
  };
  const applyBag = (p) => {
    const at = p ? { x: p.x, y: p.y - 30 } : { x: LOUPE_G.x, y: LOUPE_G.y - LOUPE_G.r + 4 };
    if (p && !inCircle(p, LOUPE_G, LOUPE_G.r + 20) && dist(p, { x: 140, y: 200 }) > 50) { show('Cover the crossed flower with the bag.', { ...at, tone: 'bad' }); return; }
    if (!pollinated) { show(emasculated ? 'Dust pollen on the stigma before bagging.' : 'Remove the stamens and dust pollen first.', { ...at, tone: 'bad' }); return; }
    setBagged(true);
    show('Bagged: no stray pollen can reach it.', { ...at, tone: 'good' });
    later(() => setPod(true), 1600);
  };
  const harvestPod = () => { complete('cross'); setPhase('f1'); show('F1 seeds harvested. Sow them!', { x: 770, y: 340, tone: 'good' }); };

  const sowSeed = (p) => {
    const hole = p ? F1_HOLES.findIndex((hx, i) => i === planted && Math.abs(p.x - hx) < 50 && Math.abs(p.y - 440) < 50) : planted;
    if (hole < 0 || hole !== planted) { show('Drop the seed in the next soil hole.', { x: p.x, y: p.y - 30, tone: 'bad' }); return; }
    const n = planted + 1; setPlanted(n);
    if (n === F1_HOLES.length) later(() => { complete('f1'); setPhase('self'); show('All F1 plants are tall. No medium-height plants!', { x: 480, y: 120, tone: 'good' }); }, 900);
  };

  const bagF1 = (p) => {
    const plant = p ? F1_HOLES.findIndex((hx) => Math.abs(p.x - hx) < 55 && p.y > 220 && p.y < 330) : 1;
    if (plant < 0) { show('Bag the flower at the top of an F1 plant.', { x: p.x, y: p.y - 30, tone: 'bad' }); return; }
    setSelfBag(plant);
    show('Bagged: the flower gets only its own pollen.', { x: F1_HOLES[plant], y: 200, tone: 'good' });
    later(() => setSelfPod(true), 1400);
  };

  const lastSow = useRef(null);
  const sowAt = (p, end = false) => {
    // Sow every furrow spot passed along the drag path since the last pointer sample.
    const from = lastSow.current || p;
    const steps = Math.max(1, Math.ceil(dist(from, p) / 12));
    const path = Array.from({ length: steps + 1 }, (_, k) => ({ x: from.x + ((p.x - from.x) * k) / steps, y: from.y + ((p.y - from.y) * k) / steps }));
    lastSow.current = end ? null : p;
    setSown((set) => {
      let next = set;
      FIELD.forEach((c, i) => { if (!next.has(i) && path.some((q) => dist(q, c) < 36)) { if (next === set) next = new Set(set); next.add(i); } });
      return next;
    });
  };
  const sowRow = () => setSown((set) => { const next = new Set(set); FIELD.map((_, i) => i).filter((i) => !next.has(i)).slice(0, 10).forEach((i) => next.add(i)); return next; });
  useEffect(() => {
    if (phase === 'f2' && sown.size === FIELD.length) later(() => { complete('f2'); setPhase('punnett'); }, 900);
  }, [sown, phase, complete, later]);

  const field = fieldCounts([...sown].map((i) => F2_GENOTYPES[i]));
  const { tall, short } = field;

  const slotPos = (r, c, s) => ({ x: PUN.x + c * PUN.cell + PUN.cell / 2 + (s ? 18 : -18), y: PUN.y + r * PUN.cell + 30 });
  const dropAllele = (allele, p) => {
    let hit = null;
    for (let r = 0; r < 2; r += 1) for (let c = 0; c < 2; c += 1) for (let s = 0; s < 2; s += 1) if (!slots[`${r}${c}${s}`] && dist(p, slotPos(r, c, s)) < 20) hit = { r, c, s };
    if (!hit) { show('Drop the allele into an empty box in the square.', { x: p.x, y: p.y - 30, tone: 'bad' }); return; }
    const want = punnettSlotAllele(MONO.rows[hit.r], MONO.cols[hit.c], hit.s);
    if (want !== allele) { show(hit.s ? `This column’s pollen carries ${want}.` : `This row’s egg carries ${want}.`, { x: p.x, y: p.y - 30, tone: 'bad' }); return; }
    const next = { ...slots, [`${hit.r}${hit.c}${hit.s}`]: allele }; setSlots(next);
    if (Object.keys(next).length === 8) { complete('punnett'); show('1 TT : 2 Tt : 1 tt → 3 tall : 1 short', { x: 520, y: 330, tone: 'good' }); }
  };
  const tapAllele = (allele) => {
    for (let r = 0; r < 2; r += 1) for (let c = 0; c < 2; c += 1) for (let s = 0; s < 2; s += 1) {
      if (!slots[`${r}${c}${s}`] && punnettSlotAllele(MONO.rows[r], MONO.cols[c], s) === allele) { dropAllele(allele, slotPos(r, c, s)); return; }
    }
    show(`No empty box needs ${allele}.`, { x: 700, y: 140, tone: 'bad' });
  };

  const instruction = {
    cross: !emasculated ? 'Drag the tweezers to each yellow anther to remove the stamens.' : !pollinated ? 'Dust the brush on the short plant’s flower, then on the stigma.' : !bagged ? 'Drag the paper bag over the crossed flower.' : pod ? 'Tap the pea pod to harvest the F1 seeds.' : 'Waiting for the pod to grow…',
    f1: 'Drag each F1 seed into a soil hole.',
    self: selfPod ? 'Tap the pod to collect the F2 seeds.' : 'Drag the bag onto the flower of an F1 plant.',
    f2: 'Drag the seed pouch along the furrows to sow the F2 field.',
    punnett: 'Drag T and t into the boxes: egg allele left, pollen allele right.',
  }[phase];

  return <GameStage chapter={CHAPTER} title="Mendel’s pea garden" theme="plant" celebrate={allDone} instruction={instruction}
    goals={goalList} done={done} stars={stars} levels={levels} level={level} onLevel={onLevel}
    rule={phase === 'punnett' ? 'One T is enough for a tall plant: T is dominant, t is recessive' : null}
    sceneLabel="Pea garden"
    tray={phase === 'cross' ? <>
      <ToolTile icon={<svg viewBox="-20 -40 40 70"><Tweezers /></svg>} label="Tweezers" onUse={() => applyTweezers(null)} />
      <ToolTile icon={<svg viewBox="-20 -40 40 80"><Brush loaded={brushLoaded} /></svg>} label={brushLoaded ? 'Brush (pollen)' : 'Brush'} onUse={() => applyBrush(null)} />
      <ToolTile icon={<svg viewBox="-30 -34 60 66"><PaperBag /></svg>} label="Paper bag" onUse={() => applyBag(null)} />
    </> : phase === 'f1' ? <ToolTile icon={<svg viewBox="-14 -14 28 28"><PeaSeed r={11} /></svg>} label="Sow a seed" onUse={() => sowSeed(null)} disabled={planted >= 4} />
      : phase === 'self' ? <ToolTile icon={<svg viewBox="-30 -34 60 66"><PaperBag /></svg>} label={selfPod ? 'Harvest pod' : 'Bag F1 flower'} onUse={() => (selfPod ? setPhase('f2') : bagF1(null))} />
        : phase === 'f2' ? <ToolTile icon={<svg viewBox="-30 -30 60 60"><path d="M-18 -10 C-24 20 24 20 18 -10Z" fill="url(#hd-paper)" /></svg>} label="Sow a row" onUse={sowRow} />
          : <><ToolTile icon={<svg viewBox="-17 -17 34 34"><AlleleToken allele="T" /></svg>} label="T" onUse={() => tapAllele('T')} /><ToolTile icon={<svg viewBox="-17 -17 34 34"><AlleleToken allele="t" /></svg>} label="t" onUse={() => tapAllele('t')} /></>}>
    <HdDefs />
    <GardenBackdrop soilTop={phase === 'f2' || phase === 'punnett' ? 316 : 300} />
    {phase === 'cross' && <g>
      <PeaPlant x={140} y={430} height={230} flowers={2} bag={bagged} />
      <PartLabel x={140} y={426} tx={58} ty={448} text="Tall (TT)" anchor="start" />
      <PeaPlant x={712} y={430} height={76} flowers={1} />
      <PartLabel x={712} y={426} tx={736} ty={448} text="Short (tt)" />
      {!pollinated && <circle cx={SHORT_FLOWER.x} cy={SHORT_FLOWER.y} r="30" fill="none" stroke="#f2b632" strokeWidth="3" strokeDasharray="5 4" className={emasculated ? 'gk-pulse' : ''} opacity={emasculated ? 1 : 0.35} />}
      <path d={`M156 196 L${LOUPE_G.x - LOUPE_G.r + 8} ${LOUPE_G.y - 20}`} stroke="#7d3aa0" strokeWidth="2" strokeDasharray="6 5" />
      <circle cx="152" cy="196" r="16" fill="none" stroke="#7d3aa0" strokeWidth="2" />
      <circle cx={LOUPE_G.x} cy={LOUPE_G.y} r={LOUPE_G.r + 9} fill="url(#gk-metal)" filter="url(#gk-shadow)" />
      <clipPath id="hd-gloupe"><circle cx={LOUPE_G.x} cy={LOUPE_G.y} r={LOUPE_G.r} /></clipPath>
      <g clipPath="url(#hd-gloupe)">
        <circle cx={LOUPE_G.x} cy={LOUPE_G.y} r={LOUPE_G.r} fill="#eaf6df" />
        <g transform={`translate(${LOUPE_G.x} ${LOUPE_G.y + FLOWER_DY}) scale(${FLOWER_SCALE})`}><BigFlower removed={removed} pollinated={pollinated} bagged={bagged && !pod} pod={pod} /></g>
        {pod && <Hotspot label="Harvest the pea pod" onTap={harvestPod}><circle cx={LOUPE_G.x} cy={LOUPE_G.y + 30} r="70" fill="#fff" opacity=".01" /><circle cx={LOUPE_G.x} cy={LOUPE_G.y + 30} r="62" fill="none" stroke="#f2b632" strokeWidth="4" className="gk-pulse" /></Hotspot>}
        <circle cx={LOUPE_G.x} cy={LOUPE_G.y} r={LOUPE_G.r} fill="url(#gk-glass)" pointerEvents="none" opacity=".5" />
      </g>
      {!emasculated && <PartLabel x={loupe(ANTHERS[4]).x + 8} y={loupe(ANTHERS[4]).y} tx={LOUPE_G.x + 160} ty={250} text="stamens (make pollen)" />}
      {emasculated && !pod && <PartLabel x={loupe(STIGMA).x + 6} y={loupe(STIGMA).y - 4} tx={LOUPE_G.x + 160} ty={250} text="stigma" />}
      <path d="M282 410 L560 410 L572 462 L270 462Z" fill="url(#hd-wood)" stroke="#6e4522" strokeWidth="2" filter="url(#gk-shadow)" />
      <DragItem x={330} y={430} label="Tweezers" disabled={emasculated} onTap={() => applyTweezers(null)} onDrop={applyTweezers} className={emasculated ? 'hd-used' : ''}><Tweezers /></DragItem>
      <DragItem x={420} y={426} label={brushLoaded ? 'Brush with pollen' : 'Brush'} disabled={pollinated} onTap={() => applyBrush(null)} onDrop={applyBrush} className={pollinated ? 'hd-used' : ''}><Brush loaded={brushLoaded} /></DragItem>
      {!bagged && <DragItem x={512} y={432} label="Paper bag" onTap={() => applyBag(null)} onDrop={applyBag}><PaperBag scale={0.8} /></DragItem>}
    </g>}
    {(phase === 'f1' || phase === 'self') && <g>
      <PeaPlant x={60} y={440} height={230} scale={0.6} flowers={1} />
      <PeaPlant x={130} y={440} height={76} scale={0.6} flowers={1} />
      <text x="95" y="462" textAnchor="middle" className="gk-scene-text">P</text>
      {F1_HOLES.map((hx, i) => <g key={hx}>
        <ellipse cx={hx} cy={444} rx="26" ry="8" fill="#3a2414" opacity=".6" />
        {i < planted && <PeaPlant className="hd-sprout" x={hx} y={444} height={230} scale={0.8} flowers={2} bag={selfBag === i && !selfPod} pods={selfBag === i && selfPod ? 2 : 0} />}
      </g>)}
      {planted === 4 && <PartLabel x={F1_HOLES[3] + 6} y={290} tx={760} ty={250} text="F1: all tall (Tt)" />}
      {phase === 'f1' && <g>
        <path d="M720 420 C720 450 820 450 820 420Z" fill="url(#hd-pot)" stroke="#6e2f16" strokeWidth="2" filter="url(#gk-shadow)" />
        {Array.from({ length: 4 - planted }, (_, k) => <DragItem key={k + planted} x={742 + k * 18} y={414} label="F1 seed" onTap={() => sowSeed(null)} onDrop={sowSeed}><PeaSeed r={9} /></DragItem>)}
        <text x="770" y="466" textAnchor="middle" className="gk-scene-text">F1 seeds</text>
      </g>}
      {phase === 'self' && !selfPod && selfBag === null && <DragItem x={770} y={410} label="Paper bag" onTap={() => bagF1(null)} onDrop={bagF1}><PaperBag scale={0.8} /></DragItem>}
      {phase === 'self' && selfPod && <Hotspot label="Collect F2 seeds" onTap={() => setPhase('f2')}><circle cx={F1_HOLES[selfBag]} cy={360} r="46" fill="#fff" opacity=".01" /><circle cx={F1_HOLES[selfBag]} cy={360} r="40" fill="none" stroke="#f2b632" strokeWidth="4" className="gk-pulse" /></Hotspot>}
    </g>}
    {(phase === 'f2' || phase === 'punnett') && <g>
      {[0, 1, 2, 3].map((r) => <path key={r} d={`M70 ${350 + r * 37} C300 ${346 + r * 37} 560 ${354 + r * 37} 820 ${350 + r * 37}`} stroke="#3a2414" strokeWidth="6" opacity=".4" fill="none" />)}
      {FIELD.map((c, i) => sown.has(i) && <PeaPlant key={i} className="hd-sprout" x={c.x} y={c.y} height={phenotype(F2_GENOTYPES[i]) === 'tall' ? 230 : 76} scale={0.42} flowers={1} />)}
      <WoodSign x={10} y={14} w={phase === 'punnett' ? 214 : 250} h={phase === 'punnett' ? 170 : 150}>
        <text x="28" y="44" className="hd-sign-title">F2 field</text>
        <text x="28" y="76" className="hd-sign-text">Tall: {tall}</text>
        <text x="28" y="104" className="hd-sign-text">Short: {short}</text>
        {field.ratio !== null && <text x="28" y="128" className="hd-sign-small">≈ {field.ratio.toFixed(1)} : 1 ({Math.round(field.shortPercent)}% short)</text>}
        {phase === 'punnett' && <text x="28" y="152" className="hd-sign-small">about 3 : 1</text>}
      </WoodSign>
      {phase === 'f2' && <DragItem x={60} y={300} label="Pouch of F2 seeds" onTap={sowRow} onMove={(p) => sowAt(p)} onDrop={(p) => sowAt(p, true)}>
        <g filter="url(#gk-shadow)"><path d="M-22 -14 C-30 26 30 26 22 -14 C12 -8 -12 -8 -22 -14Z" fill="url(#hd-paper)" stroke="#8a6a3a" strokeWidth="1.5" /><path d="M-14 -16 C-6 -24 6 -24 14 -16" fill="none" stroke="#8a6a3a" strokeWidth="2" /><text y="10" textAnchor="middle" className="hd-pouch-text">F2</text></g>
      </DragItem>}
    </g>}
    {phase === 'punnett' && <g className="hd-pop">
      <WoodSign x={300} y={10} w={290} h={300}>
        <text x="145" y="32" textAnchor="middle" className="hd-sign-small">F1 (Tt) × F1 (Tt)</text>
      </WoodSign>
      <text x={PUN.x + PUN.cell} y={PUN.y - 30} textAnchor="middle" className="hd-axis">pollen</text>
      <text x={PUN.x - 48} y={PUN.y + PUN.cell} textAnchor="middle" className="hd-axis" transform={`rotate(-90 ${PUN.x - 48} ${PUN.y + PUN.cell})`}>egg</text>
      {MONO.cols.map((g, c) => <g key={`c${c}`} transform={`translate(${PUN.x + c * PUN.cell + PUN.cell / 2} ${PUN.y - 14})`}><AlleleToken allele={g} size={24} /></g>)}
      {MONO.rows.map((g, r) => <g key={`r${r}`} transform={`translate(${PUN.x - 18} ${PUN.y + r * PUN.cell + PUN.cell / 2})`}><AlleleToken allele={g} size={24} /></g>)}
      {MONO.rows.map((rg, r) => MONO.cols.map((cg, c) => {
        const filled = slots[`${r}${c}0`] && slots[`${r}${c}1`];
        const geno = MONO.cells[r][c];
        return <g key={`${r}${c}`}>
          <rect x={PUN.x + c * PUN.cell} y={PUN.y + r * PUN.cell} width={PUN.cell} height={PUN.cell} fill={filled ? '#eef7e4' : '#fffdf6'} stroke="#8b5a2e" strokeWidth="2" />
          {[0, 1].map((s) => { const p = slotPos(r, c, s); const v = slots[`${r}${c}${s}`]; return <g key={s}>{v ? <g transform={`translate(${p.x} ${p.y})`}><AlleleToken allele={v} size={28} /></g> : <rect x={p.x - 15} y={p.y - 15} width="30" height="30" rx="8" fill="none" stroke="#c7a16a" strokeWidth="2" strokeDasharray="4 3" />}</g>; })}
          {filled && <g className="hd-pop"><PeaPlant x={PUN.x + c * PUN.cell + PUN.cell / 2} y={PUN.y + r * PUN.cell + PUN.cell - 6} height={phenotype(geno) === 'tall' ? 230 : 76} scale={0.16} flowers={1} />
            <text x={PUN.x + c * PUN.cell + 8} y={PUN.y + r * PUN.cell + PUN.cell - 8} className="hd-cell-tag">{phenotype(geno)}</text></g>}
        </g>;
      }))}
      <g transform="translate(680 70)">
        <path d="M-60 0 L60 0 L50 70 L-50 70Z" fill="url(#hd-wood)" stroke="#6e4522" strokeWidth="2" filter="url(#gk-shadow)" />
        <text x="0" y="92" textAnchor="middle" className="gk-scene-text">Allele tokens</text>
      </g>
      <DragItem x={650} y={104} label="Allele T (tall)" onTap={() => tapAllele('T')} onDrop={(p) => dropAllele('T', p)}><AlleleToken allele="T" size={40} /></DragItem>
      <DragItem x={712} y={104} label="Allele t (short)" onTap={() => tapAllele('t')} onDrop={(p) => dropAllele('t', p)}><AlleleToken allele="t" size={40} /></DragItem>
    </g>}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 4: Two traits (Fig. 8.5)                                      */
/* ------------------------------------------------------------------ */

const DI_F1 = 'RrYy';
const DI_GAMETES = gametes(DI_F1);
const DI_TOKENS = [...DI_GAMETES, 'Rr', 'Yy'];
const DI_GRID = { x: 330, y: 118, cell: 64 };
const BINS = CROSSES.di.order.map((label, i) => ({ label, x: 640, y: 14 + i * 112, w: 186, h: 102 }));
const binOf = (geno) => CROSSES.di.order.indexOf(phenotype(geno));

function DihybridLevel({ levels, level, onLevel }) {
  const [headers, setHeaders] = useState([null, null, null, null]);
  const [sorted, setSorted] = useState(() => new Set());
  const [harvest, setHarvest] = useState([0, 0, 0, 0]);
  const [pours, setPours] = useState(0);
  const goalList = useMemo(() => [
    { id: 'gametes', label: 'Drag the 4 kinds of germ cells of RrYy onto the square' },
    { id: 'sort', label: 'Sort the F2 seeds from the square into the four bins' },
    { id: 'harvest', label: 'Harvest 556 F2 seeds, like Mendel, and compare' },
  ], []);
  const { done, complete, allDone, stars } = useGoals(goalList);
  const { feedback, show } = useFeedback();
  const ready = headers.every(Boolean);
  const cells = useMemo(() => (ready ? headers.map((r) => headers.map((c) => fuse(r, c))) : null), [headers, ready]);

  const placeToken = (token, slot) => {
    const at = { x: DI_GRID.x + slot * DI_GRID.cell + DI_GRID.cell / 2, y: DI_GRID.y - 60 };
    if (!isGameteOf(DI_F1, token)) { show('A germ cell gets ONE copy of each gene: R or r, and Y or y.', { ...at, tone: 'bad' }); return; }
    if (headers.includes(token)) { show(`${token} is already on the square.`, { ...at, tone: 'bad' }); return; }
    const next = [...headers]; next[slot] = token; setHeaders(next);
    if (next.every(Boolean)) { complete('gametes'); show('Both F1 parents make the same 4 germ cells.', { x: 420, y: 60, tone: 'good' }); }
  };
  const dropToken = (token, p) => {
    const slot = [0, 1, 2, 3].find((s) => !headers[s] && Math.abs(p.x - (DI_GRID.x + s * DI_GRID.cell + DI_GRID.cell / 2)) < 32 && Math.abs(p.y - (DI_GRID.y - 22)) < 30);
    if (slot === undefined) { show('Drop the germ cell on an empty slot above the square.', { x: p.x, y: p.y - 30, tone: 'bad' }); return; }
    placeToken(token, slot);
  };
  const tapToken = (token) => { const slot = headers.findIndex((h) => !h); if (slot >= 0) placeToken(token, slot); };

  const sortSeed = (key, geno, bin, at) => {
    if (bin !== binOf(geno)) {
      const look = seedLook(geno);
      show(`${geno}: ${look.round ? 'has R → round' : 'rr → wrinkled'}, ${look.yellow ? 'has Y → yellow' : 'yy → green'}.`, { ...at, tone: 'bad' });
      return;
    }
    const next = new Set(sorted).add(key);
    if (next.size >= 8 && next.size < 16) {
      cells.forEach((row, r) => row.forEach((_, c) => next.add(`${r}${c}`)));
      show('Great sorting! The rest are sorted for you.', { x: 520, y: 40, tone: 'good' });
    }
    setSorted(next);
    if (next.size === 16) complete('sort');
  };
  const dropSeed = (key, geno, p) => {
    const bin = BINS.findIndex((b) => p.x >= b.x - 10 && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (bin < 0) { show('Drop the seed into one of the bins.', { x: p.x, y: p.y - 30, tone: 'bad' }); return; }
    sortSeed(key, geno, bin, { x: BINS[bin].x + 60, y: BINS[bin].y + 20 });
  };
  const [pickedSeed, setPickedSeed] = useState(null);

  const pour = () => {
    const batch = sampleOffspring(DI_F1, DI_F1, 139, 100 + pours);
    const add = [0, 0, 0, 0]; batch.forEach((g) => { add[binOf(g)] += 1; });
    const total = harvest.map((v, i) => v + add[i]); setHarvest(total);
    const n = pours + 1; setPours(n);
    if (n === 4) { complete('harvest'); show('556 seeds: close to 9 : 3 : 3 : 1, like Mendel’s.', { x: 420, y: 440, tone: 'good' }); }
  };
  const squareCounts = [0, 0, 0, 0];
  if (cells) cells.forEach((row, r) => row.forEach((g, c) => { if (sorted.has(`${r}${c}`)) squareCounts[binOf(g)] += 1; }));
  const harvestTotal = harvest.reduce((a, b) => a + b, 0);
  const mendel = CROSSES.di.order.map((k) => NCERT_DIHYBRID_COUNTS[k]);

  return <GameStage chapter={CHAPTER} title="Two traits at once" theme="plant" celebrate={allDone}
    instruction={!ready ? 'Which germ cells can an RrYy plant make? Drag them onto the slots.' : !done.has('sort') ? 'Drag each F2 seed into the bin that matches its look.' : 'Harvest more F2 seeds and watch the bins.'}
    goals={goalList} done={done} stars={stars} levels={levels} level={level} onLevel={onLevel}
    rule={ready ? 'Seed shape and colour are inherited independently' : null}
    sceneLabel="Dihybrid cross on a potting bench"
    footer={<button type="button" className="gk-btn" disabled={!done.has('sort') || pours >= 4} onClick={pour}>Harvest 139 more F2 seeds ({harvestTotal}/556)</button>}
    tray={!ready ? DI_TOKENS.map((t) => <ToolTile key={t} label={t} icon={<span className="hd-tile-token">{t}</span>} disabled={headers.includes(t)} onUse={() => tapToken(t)} />) : null}>
    <HdDefs />
    <rect width="840" height="470" fill="#e9dcc2" />
    <rect width="840" height="470" fill="url(#hd-wall)" opacity=".6" />
    <path d="M0 392 L840 392 L840 470 L0 470Z" fill="url(#hd-wood)" />
    <path d="M0 392 L840 392" stroke="#6e4522" strokeWidth="4" />
    {[412, 436, 456].map((y) => <path key={y} d={`M0 ${y} C300 ${y - 4} 560 ${y + 4} 840 ${y}`} stroke="#9c6a3a" strokeWidth="1" opacity=".5" fill="none" />)}
    {/* P and F1 */}
    <WoodSign x={6} y={8} w={262} h={226}>
      <text x="24" y="38" className="hd-sign-small">P</text>
      <PeaSeed x={64} y={64} r={15} round yellow={false} />
      <text x="64" y="96" textAnchor="middle" className="hd-geno">RRyy</text>
      <text x="64" y="112" textAnchor="middle" className="hd-tiny">round, green</text>
      <text x="131" y="70" textAnchor="middle" className="hd-sign-title">×</text>
      <PeaSeed x={196} y={64} r={15} round={false} yellow />
      <text x="196" y="96" textAnchor="middle" className="hd-geno">rrYY</text>
      <text x="196" y="112" textAnchor="middle" className="hd-tiny">wrinkled, yellow</text>
      <path d="M131 120 L131 146" stroke="#6e4522" strokeWidth="2" markerEnd="" />
      <text x="24" y="168" className="hd-sign-small">F1</text>
      <PeaSeed x={131} y={166} r={15} round yellow />
      <text x="131" y="198" textAnchor="middle" className="hd-geno">RrYy</text>
      <text x="131" y="211" textAnchor="middle" className="hd-tiny">round, yellow (self-pollinate)</text>
    </WoodSign>
    {/* Gamete dish */}
    {!ready && <g>
      <ellipse cx="136" cy="318" rx="128" ry="40" fill="url(#gk-glass)" stroke="#9fb7c2" strokeWidth="2" filter="url(#gk-shadow)" />
      <text x="136" y="272" textAnchor="middle" className="gk-scene-text">Germ cells?</text>
      {DI_TOKENS.map((t, i) => !headers.includes(t) && <DragItem key={t} x={46 + (i % 3) * 90} y={304 + Math.floor(i / 3) * 34} label={`Germ cell ${t}`} onTap={() => tapToken(t)} onDrop={(p) => dropToken(t, p)}>
        <g filter="url(#gk-shadow)"><ellipse rx="30" ry="15" fill="#fff6e4" stroke="#c48a3a" strokeWidth="2" /><text y="6" textAnchor="middle" className="hd-geno">{t}</text></g>
      </DragItem>)}
    </g>}
    {/* Punnett grid */}
    <text x={DI_GRID.x + DI_GRID.cell * 2} y={DI_GRID.y - 50} textAnchor="middle" className="hd-axis">pollen germ cells</text>
    <text x={DI_GRID.x - 22} y={DI_GRID.y - 6} textAnchor="middle" className="hd-axis">egg</text>
    {[0, 1, 2, 3].map((s) => <g key={`h${s}`}>
      {headers[s] ? <g transform={`translate(${DI_GRID.x + s * DI_GRID.cell + DI_GRID.cell / 2} ${DI_GRID.y - 22})`} className="hd-pop"><ellipse rx="28" ry="14" fill="#fff6e4" stroke="#c48a3a" strokeWidth="2" /><text y="6" textAnchor="middle" className="hd-geno">{headers[s]}</text></g>
        : <rect x={DI_GRID.x + s * DI_GRID.cell + 4} y={DI_GRID.y - 38} width={DI_GRID.cell - 8} height="30" rx="14" fill="none" stroke="#c48a3a" strokeWidth="2" strokeDasharray="5 4" className="gk-pulse" />}
      {ready && <g transform={`translate(${DI_GRID.x - 22} ${DI_GRID.y + s * DI_GRID.cell + DI_GRID.cell / 2})`} className="hd-pop"><ellipse rx="22" ry="13" fill="#fff6e4" stroke="#c48a3a" strokeWidth="2" /><text y="5" textAnchor="middle" className="hd-geno small">{headers[s]}</text></g>}
    </g>)}
    {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => {
      const x = DI_GRID.x + c * DI_GRID.cell; const y = DI_GRID.y + r * DI_GRID.cell;
      const geno = cells?.[r][c]; const key = `${r}${c}`; const look = geno && seedLook(geno);
      return <g key={key}>
        <rect x={x} y={y} width={DI_GRID.cell} height={DI_GRID.cell} fill="#fffdf6" stroke="#8b5a2e" strokeWidth="1.5" />
        {geno && !sorted.has(key) && <g className="hd-pop" style={{ animationDelay: `${(r * 4 + c) * 60}ms` }}>
          <DragItem x={x + DI_GRID.cell / 2} y={y + 26} label={`Seed ${geno}`} onTap={() => setPickedSeed(pickedSeed === key ? null : key)} onDrop={(p) => dropSeed(key, geno, p)}>
            {pickedSeed === key && <circle r="20" fill="none" stroke="#e0703c" strokeWidth="3" />}
            <PeaSeed r={15} round={look.round} yellow={look.yellow} />
          </DragItem>
          <text x={x + DI_GRID.cell / 2} y={y + DI_GRID.cell - 6} textAnchor="middle" className="hd-geno tiny">{geno}</text>
        </g>}
        {geno && sorted.has(key) && <text x={x + DI_GRID.cell / 2} y={y + DI_GRID.cell / 2 + 5} textAnchor="middle" className="hd-geno tiny faded">{geno}</text>}
      </g>;
    }))}
    {/* bins */}
    {BINS.map((b, i) => {
      const look = { round: b.label.startsWith('round'), yellow: b.label.endsWith('yellow') };
      const count = harvestTotal ? harvest[i] : squareCounts[i];
      const pile = Math.min(28, harvestTotal ? Math.round(harvest[i] / 11) : squareCounts[i]);
      return <g key={b.label}>
        <Hotspot label={`Bin: ${b.label}`} onTap={() => { if (pickedSeed) { const [r, c] = pickedSeed.split('').map(Number); sortSeed(pickedSeed, cells[r][c], i, { x: b.x + 60, y: b.y + 20 }); setPickedSeed(null); } }}>
          <path d={`M${b.x} ${b.y + 18} L${b.x + b.w} ${b.y + 18} L${b.x + b.w - 10} ${b.y + b.h} L${b.x + 10} ${b.y + b.h}Z`} fill="url(#hd-wood)" stroke="#6e4522" strokeWidth="2" filter="url(#gk-shadow)" />
          <rect x={b.x + 6} y={b.y + 24} width={b.w - 12} height={b.h - 30} rx="6" fill="#5b3a1c" opacity=".55" />
        </Hotspot>
        {Array.from({ length: pile }, (_, k) => <PeaSeed key={k} x={b.x + 24 + (k % 10) * 15} y={b.y + b.h - 14 - Math.floor(k / 10) * 13} r={7} round={look.round} yellow={look.yellow} />)}
        <rect x={b.x + 6} y={b.y} width={b.w - 12} height="30" rx="15" fill="#fffaf0" stroke="#c7a16a" />
        <PeaSeed x={b.x + 24} y={b.y + 15} r={10} round={look.round} yellow={look.yellow} />
        <text x={b.x + 40} y={b.y + 20} className="hd-bin-label">{b.label}</text>
        <text x={b.x + b.w - 14} y={b.y + 20} textAnchor="end" className="hd-bin-count">{count}</text>
      </g>;
    })}
    {pours >= 4 && <g className="hd-pop"><WoodSign x={6} y={240} w={276} h={112}>
      <text x="22" y="40" className="hd-sign-small">Ours: {harvest.join(' : ')}</text>
      <text x="22" y="64" className="hd-sign-small">Mendel: {mendel.join(' : ')}</text>
      <text x="22" y="88" className="hd-sign-small">Expected: 9 : 3 : 3 : 1</text>
    </WoodSign></g>}
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 5: Gene → enzyme → hormone → height                           */
/* ------------------------------------------------------------------ */

const GENE_SLOTS = [{ x: 160, y: 236, who: 'mother' }, { x: 236, y: 236, who: 'father' }];
const ENZYMES = [{ x: 410, y: 138 }, { x: 410, y: 330 }];

function GeneToken({ allele, size = 1 }) {
  const dom = allele === 'T';
  return <g transform={`scale(${size})`} filter="url(#gk-shadow)">
    <rect x="-24" y="-17" width="48" height="34" rx="9" fill={dom ? '#e0703c' : '#4f8fbf'} stroke="#fff" strokeWidth="2.5" />
    <path d="M-20 -8 C-12 8 -4 -8 4 8 C12 -8 16 4 20 -2" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
    <text y="8" textAnchor="middle" className="hd-allele-text" style={{ fontSize: 22 }}>{allele}</text>
  </g>;
}

function Enzyme({ allele, spin }) {
  if (!allele) return <circle r="34" fill="none" stroke="#9aa4b4" strokeWidth="2" strokeDasharray="6 5" />;
  const good = allele === 'T';
  const shape = good
    ? 'M-34 -4 C-36 -26 -14 -38 6 -34 C26 -30 38 -12 34 8 C30 28 10 38 -10 34 C-24 31 -30 20 -22 12 C-14 4 -32 12 -34 -4Z'
    : 'M-34 -4 C-36 -26 -14 -38 6 -34 C18 -32 22 -20 14 -14 C6 -8 30 -6 34 8 C30 28 10 38 -10 34 C-30 30 -32 14 -34 -4Z';
  return <g transform={`rotate(${spin})`}>
    <path d={shape} fill={good ? 'url(#hd-enzyme-on)' : 'url(#hd-enzyme-off)'} stroke={good ? '#9a4316' : '#4f5868'} strokeWidth="2" />
    <path d="M-20 -14 C-10 -22 4 -22 10 -16" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
  </g>;
}

function ExpressionLevel({ levels, level, onLevel }) {
  const [genes, setGenes] = useState([null, null]);
  const [growth, setGrowth] = useState(0);
  const [particles, setParticles] = useState([]);
  const [spin, setSpin] = useState([0, 0]);
  const acc = useRef([0, 0]);
  const goalList = useMemo(() => [
    { id: 'short', label: 'Make a short plant' },
    { id: 'tall2', label: 'Make a tall plant with two T copies' },
    { id: 'tall1', label: 'Make a tall plant with only ONE T copy' },
  ], []);
  const { done, complete, allDone, stars } = useGoals(goalList);
  const { feedback, show } = useFeedback();
  const full = genes.every(Boolean);
  const genotype = full ? [...genes].sort((a, b) => (a === 'T' ? -1 : 1) - (b === 'T' ? -1 : 1)).join('') : null;
  const expr = genotype ? expressHeight(genotype) : null;
  const target = expr ? expr.growth : 0;
  const settled = full && Math.abs(growth - target) < 0.03;
  const reduced = prefersReducedMotion();

  useGameLoop((dt) => {
    setGrowth((g) => (reduced ? target : g + (target - g) * Math.min(1, dt * 2.2)));
    setSpin((s) => s.map((v, i) => v + dt * (genes[i] === 'T' ? 160 : genes[i] === 't' ? 20 : 0)));
    if (reduced) return;
    const born = [];
    genes.forEach((allele, i) => {
      if (!allele) return;
      acc.current[i] += dt * ENZYME_OUTPUT[allele] / 9;
      while (acc.current[i] >= 1) { acc.current[i] -= 1; born.push({ id: Math.random(), x: ENZYMES[i].x + 30, y: ENZYMES[i].y + (Math.random() - 0.5) * 30, vy: (240 - ENZYMES[i].y) * 0.35 }); }
    });
    setParticles((list) => [...list.filter((p) => p.x < 650), ...born].map((p) => ({ ...p, x: p.x + dt * 120, y: p.y + dt * p.vy * (p.x < 520 ? 1 : 0.2) + (p.x > 520 ? dt * 60 : 0) })));
  }, true); // game levels run on the student's actions, not the studio play button

  useEffect(() => {
    if (!settled || !genotype) return;
    if (genotype === 'tt') complete('short');
    if (genotype === 'TT') complete('tall2');
    if (genotype === 'Tt') complete('tall1');
  }, [settled, genotype, complete]);
  const prevGeno = useRef(null);
  useEffect(() => {
    if (!settled || !genotype || prevGeno.current === genotype) return;
    prevGeno.current = genotype;
    show(expr.trait === 'tall' ? (expr.efficient === 1 ? 'One T makes enough hormone: tall!' : 'Plenty of hormone: tall!') : 'Too little hormone: short plant.', { x: 660, y: 40, tone: expr.trait === 'tall' ? 'good' : 'info' });
  }, [settled, genotype, expr, show]);

  const place = (allele, slot) => {
    const next = [...genes]; next[slot] = allele; setGenes(next); prevGeno.current = null;
  };
  const dropGene = (allele, p) => {
    const slot = GENE_SLOTS.findIndex((s) => dist(p, s) < 42);
    if (slot < 0) { show('Drop the gene on a chromosome inside the nucleus.', { x: p.x, y: p.y - 30, tone: 'bad' }); return; }
    place(allele, slot);
  };
  const tapGene = (allele) => { const slot = genes.findIndex((g) => !g); place(allele, slot >= 0 ? slot : 1); };
  const plantH = 60 + 190 * growth;
  const hormone = genes.reduce((sum, a) => sum + (a ? ENZYME_OUTPUT[a] : 0), 0);
  const gaugeMax = ENZYME_OUTPUT.T * 2;

  return <GameStage chapter={CHAPTER} title="From gene to plant height" theme="micro" celebrate={allDone}
    instruction="Drag T or t gene copies onto the two chromosomes. Each copy makes one enzyme."
    goals={goalList} done={done} stars={stars} levels={levels} level={level} onLevel={onLevel}
    rule="Gene → enzyme → growth hormone → height"
    sceneLabel="Inside a pea plant cell"
    tray={<>
      <ToolTile icon={<svg viewBox="-27 -20 54 40"><GeneToken allele="T" /></svg>} label="T copy" onUse={() => tapGene('T')} />
      <ToolTile icon={<svg viewBox="-27 -20 54 40"><GeneToken allele="t" /></svg>} label="t copy" onUse={() => tapGene('t')} />
      <ToolTile icon={<svg viewBox="-20 -20 40 40"><path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#b23a2c" strokeWidth="4" strokeLinecap="round" /></svg>} label="Clear genes" onUse={() => { setGenes([null, null]); prevGeno.current = null; }} />
    </>}>
    <HdDefs />
    <rect width="840" height="470" fill="#e8f0de" />
    <rect x="560" width="280" height="470" fill="url(#gk-sky)" />
    <path d="M560 420 C640 414 760 424 840 418 L840 470 L560 470Z" fill="url(#gk-soil)" />
    {/* plant cell */}
    <path d="M30 40 C30 18 50 12 80 12 L500 14 C534 14 548 30 548 60 L546 410 C546 440 530 456 500 456 L74 458 C44 458 28 440 28 410Z" fill="#8fbf5e" stroke="#4f7d2f" strokeWidth="6" filter="url(#gk-shadow)" />
    <path d="M44 52 C44 32 60 28 84 28 L492 30 C520 30 532 42 532 66 L530 404 C530 428 518 440 494 440 L80 442 C56 442 44 430 44 406Z" fill="url(#gk-cell)" />
    {[[90, 80], [480, 70], [470, 410], [300, 412], [330, 60], [500, 240]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 40})`}><path d="M-20 0 C-20 -10 20 -10 20 0 C20 10 -20 10 -20 0Z" fill="#5fa83f" stroke="#3a7a26" strokeWidth="1.5" /><path d="M-14 -2 L14 -2 M-12 3 L12 3" stroke="#3a7a26" strokeWidth="1" opacity=".7" /></g>)}
    <path d="M198 132 C292 126 318 190 314 240 C310 300 270 344 196 342 C118 340 80 296 82 236 C84 172 122 136 198 132Z" fill="url(#gk-nucleus)" stroke="#4a3570" strokeWidth="3" opacity=".9" />
    <circle cx="258" cy="180" r="14" fill="#4a3570" opacity=".5" />
    <text x="198" y="160" textAnchor="middle" className="gk-scene-text light">nucleus</text>
    {GENE_SLOTS.map((s, i) => <g key={i}>
      <path d={`M${s.x - 7} ${s.y - 80} C${s.x - 12} ${s.y - 40} ${s.x - 10} ${s.y + 40} ${s.x - 7} ${s.y + 80} L${s.x + 7} ${s.y + 80} C${s.x + 10} ${s.y + 40} ${s.x + 12} ${s.y - 40} ${s.x + 7} ${s.y - 80}Z`} fill={i ? '#7fb2e5' : '#f2a3b8'} stroke="#2b2a26" strokeWidth="1.5" />
      {[-60, -40, 40, 60].map((dy) => <path key={dy} d={`M${s.x - 9} ${s.y + dy} L${s.x + 9} ${s.y + dy}`} stroke="#2b2a26" strokeWidth="1.2" opacity=".4" />)}
      {genes[i] ? <Hotspot label={`Remove gene ${genes[i]}`} onTap={() => place(null, i)}><g transform={`translate(${s.x} ${s.y})`} className="hd-pop"><GeneToken allele={genes[i]} size={0.9} /></g></Hotspot>
        : <rect x={s.x - 24} y={s.y - 17} width="48" height="34" rx="9" fill="#fff" fillOpacity=".35" stroke="#fff" strokeWidth="2" strokeDasharray="5 4" className="gk-pulse" />}
      <text x={s.x} y={s.y + 100} textAnchor="middle" className="hd-tiny light">{s.who}</text>
      {genes[i] && <path d={`M${s.x + 24} ${s.y} C${330} ${s.y} ${330} ${ENZYMES[i].y} ${ENZYMES[i].x - 38} ${ENZYMES[i].y}`} fill="none" stroke={genes[i] === 'T' ? '#e0703c' : '#4f8fbf'} strokeWidth="2.5" strokeDasharray="3 5" />}
    </g>)}
    {ENZYMES.map((e, i) => <g key={i} transform={`translate(${e.x} ${e.y})`} filter="url(#gk-shadow)"><Enzyme allele={genes[i]} spin={spin[i]} /></g>)}
    {genes[0] && <PartLabel x={ENZYMES[0].x + 20} y={ENZYMES[0].y - 30} tx={ENZYMES[0].x + 40} ty={ENZYMES[0].y - 66} text={genes[0] === 'T' ? 'efficient enzyme' : 'less efficient enzyme'} />}
    {genes[1] && <PartLabel x={ENZYMES[1].x + 20} y={ENZYMES[1].y + 30} tx={ENZYMES[1].x + 40} ty={ENZYMES[1].y + 70} text={genes[1] === 'T' ? 'efficient enzyme' : 'less efficient enzyme'} />}
    {particles.map((p) => <circle key={p.id} cx={p.x} cy={p.y} r="5" fill="url(#hd-hormone)" stroke="#c98a0c" strokeWidth=".8" />)}
    {reduced && hormone > 0 && <text x="470" y="244" className="gk-scene-text">hormone →</text>}
    {/* plant */}
    <path d="M640 470 L648 410 L732 410 L740 470Z" fill="url(#hd-pot)" stroke="#6e2f16" strokeWidth="2" />
    <rect x="636" y="402" width="108" height="14" rx="4" fill="#b85a30" />
    <PeaPlant x={690} y={406} height={plantH} flowers={growth > 0.5 ? 2 : 1} />
    {settled && <PartLabel x={694} y={406 - plantH} tx={600} ty={Math.max(40, 380 - plantH)} anchor="end" text={`${genotype}: ${expr.trait}`} />}
    {/* hormone gauge */}
    <g transform="translate(796 70)">
      <rect x="-14" y="0" width="28" height="300" rx="14" fill="url(#gk-glass)" stroke="#7d8a92" strokeWidth="2" />
      <rect x="-10" y={296 - 292 * Math.min(1, hormone / gaugeMax)} width="20" height={292 * Math.min(1, hormone / gaugeMax)} rx="10" fill="url(#hd-hormone)" />
      <path d={`M-22 ${296 - 292 * TALL_THRESHOLD / gaugeMax} L22 ${296 - 292 * TALL_THRESHOLD / gaugeMax}`} stroke="#2f7a4a" strokeWidth="3" />
      <text x="-24" y={292 - 292 * TALL_THRESHOLD / gaugeMax} textAnchor="end" className="hd-tiny">enough</text>
      <text x="0" y="-10" textAnchor="middle" className="hd-tiny">hormone</text>
    </g>
    {/* gene dish */}
    <ellipse cx="135" cy="410" rx="92" ry="26" fill="url(#gk-glass)" stroke="#9fb7c2" strokeWidth="2" />
    <DragItem x={98} y={404} label="Gene copy T (efficient enzyme)" onTap={() => tapGene('T')} onDrop={(p) => dropGene('T', p)}><GeneToken allele="T" /></DragItem>
    <DragItem x={172} y={404} label="Gene copy t (less efficient enzyme)" onTap={() => tapGene('t')} onDrop={(p) => dropGene('t', p)}><GeneToken allele="t" /></DragItem>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

/* ------------------------------------------------------------------ */
/* Level 6: Sex determination (Fig. 8.6)                               */
/* ------------------------------------------------------------------ */

const EGG = { x: 650, y: 262, r: 100 };
const SPERM_BOX = { x: 50, y: 150, w: 380, h: 280 };

function Chromosome({ kind, x = 0, y = 0, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {kind === 'X'
      ? <path d="M-8 -14 C-4 -6 -2 -3 -2 0 C-2 3 -4 6 -8 14 L-4 16 C0 8 0 4 0 2 C0 4 0 8 4 16 L8 14 C4 6 2 3 2 0 C2 -3 4 -6 8 -14 L4 -16 C0 -8 0 -4 0 -2 C0 -4 0 -8 -4 -16Z" fill="#c2487a" stroke="#7d2048" strokeWidth=".8" />
      : <path d="M-7 -12 C-3 -6 -2 -3 -2 0 L-2 9 L2 9 L2 0 C2 -3 3 -6 7 -12 L3 -14 C0 -8 0 -5 0 -3 C0 -5 0 -8 -3 -14Z" fill="#3a7ec2" stroke="#1d4a7a" strokeWidth=".8" />}
  </g>;
}

function Sperm({ kind, phase = 0 }) {
  const w = Math.sin(phase) * 7;
  return <g>
    <path d={`M-16 0 C-30 ${w} -44 ${-w} -58 ${w * 0.8} C-70 ${-w} -80 ${w * 0.6} -92 0`} fill="none" stroke="#dfe6f2" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M-18 -3 L-8 -3 L-8 3 L-18 3Z" fill="#c9d3e6" />
    <path d="M-10 0 C-10 -11 4 -13 14 -8 C20 -4 20 4 14 8 C4 13 -10 11 -10 0Z" fill="url(#hd-sperm)" stroke="#7d8db0" strokeWidth="1.2" />
    <Chromosome kind={kind} x={3} y={0} scale={0.55} />
  </g>;
}

function Person({ female }) {
  return <g fill="#fdf8ee" stroke="#5b4636" strokeWidth="1.8">
    <circle cx="0" cy="-34" r="11" />
    {female ? <path d="M-10 -20 C-16 -10 -14 4 -12 10 C-18 24 -20 36 -18 46 L18 46 C20 36 18 24 12 10 C14 4 16 -10 10 -20Z" />
      : <path d="M-12 -20 C-18 -8 -16 10 -12 22 L-10 46 L10 46 L12 22 C16 10 18 -8 12 -20Z" />}
  </g>;
}

let spermId = 0;
function newSperm(kind, rng, x) {
  spermId += 1;
  return { id: spermId, kind, x: x ?? SPERM_BOX.x + rng() * SPERM_BOX.w, y: SPERM_BOX.y + rng() * SPERM_BOX.h, heading: rng() * Math.PI * 2, phase: rng() * 6, speed: 26 + rng() * 18 };
}

function SexLevel({ levels, level, onLevel }) {
  const rngRef = useRef(createRng(8086));
  const spermRef = useRef(null);
  if (!spermRef.current) spermRef.current = makeSpermPool(8, rngRef.current).map((k) => newSperm(k, rngRef.current));
  const sperm = spermRef.current;
  const [, setFrame] = useState(0);
  const redraw = useCallback(() => setFrame((f) => f + 1), []);
  const dragId = useRef(null);
  const zygoteRef = useRef(null);
  const [eggOpen, setEggOpen] = useState(false);
  const [zygote, setZygote] = useState(null);
  const [tally, setTally] = useState({ girls: 0, boys: 0 });
  const [race, setRace] = useState(false);
  const later = useTimeout();
  const goalList = useMemo(() => [
    { id: 'egg', label: 'Tap the egg: which sex chromosome does it carry?' },
    { id: 'girl', label: 'Drag an X sperm to the egg' },
    { id: 'boy', label: 'Drag a Y sperm to the egg' },
    { id: 'many', label: 'Reach 40 births and compare girls and boys' },
  ], []);
  const { done, complete, allDone, stars } = useGoals(goalList);
  const { feedback, show } = useFeedback();
  const births = tally.girls + tally.boys;
  const reduced = prefersReducedMotion();

  useEffect(() => { if (births >= 40) complete('many'); }, [births, complete]);

  const fertilise = useCallback((s) => {
    if (zygoteRef.current) return;
    const child = childFromGametes('X', s.kind);
    zygoteRef.current = child;
    setZygote({ ...child, sperm: s.kind });
    setRace(false);
    spermRef.current = [...spermRef.current.filter((x) => x.id !== s.id), newSperm(rngRef.current() < 0.5 ? 'X' : 'Y', rngRef.current, SPERM_BOX.x)];
    redraw();
    setTally((t) => ({ girls: t.girls + (child.sex === 'girl' ? 1 : 0), boys: t.boys + (child.sex === 'boy' ? 1 : 0) }));
    complete(child.sex);
    show(child.sex === 'girl' ? 'X from father + X from mother = XX: a girl' : 'Y from father + X from mother = XY: a boy', { x: EGG.x - 60, y: EGG.y - EGG.r - 24, tone: 'good' });
    later(() => { zygoteRef.current = null; setZygote(null); }, 1800);
  }, [complete, show, later, redraw]);

  useGameLoop((dt) => {
    let winner = null;
    spermRef.current = spermRef.current.map((s) => {
      if (s.id === dragId.current) return { ...s, phase: s.phase + dt * 14 };
      let { x, y, heading } = s;
      if (race && !zygote) {
        const target = Math.atan2(EGG.y - y, EGG.x - EGG.r + 10 - x);
        heading += (target - heading) * Math.min(1, dt * 4);
        const sp = s.speed * 4.5;
        x += Math.cos(heading) * sp * dt; y += Math.sin(heading) * sp * dt;
        if (!winner && Math.hypot(x - EGG.x, y - EGG.y) < EGG.r + 6) winner = s;
      } else {
        heading += (Math.sin(s.phase * 0.3) * 0.8) * dt;
        x += Math.cos(heading) * s.speed * dt; y += Math.sin(heading) * s.speed * dt;
        if (x < SPERM_BOX.x || x > SPERM_BOX.x + SPERM_BOX.w) { heading = Math.PI - heading; x = Math.max(SPERM_BOX.x, Math.min(SPERM_BOX.x + SPERM_BOX.w, x)); }
        if (y < SPERM_BOX.y || y > SPERM_BOX.y + SPERM_BOX.h) { heading = -heading; y = Math.max(SPERM_BOX.y, Math.min(SPERM_BOX.y + SPERM_BOX.h, y)); }
      }
      return { ...s, x, y, heading, phase: s.phase + dt * 12 };
    });
    redraw();
    if (winner) fertilise(winner);
  }, !reduced);

  const startRace = () => {
    if (zygote) return;
    if (reduced) { const s = sperm[Math.floor(rngRef.current() * sperm.length)]; fertilise(s); return; }
    setRace(true);
  };
  const quickBirths = () => {
    let girls = 0; let boys = 0;
    for (let i = 0; i < 20; i += 1) { if (childFromGametes('X', rngRef.current() < 0.5 ? 'X' : 'Y').sex === 'girl') girls += 1; else boys += 1; }
    setTally((t) => ({ girls: t.girls + girls, boys: t.boys + boys }));
    show(`20 more births: ${girls} girls, ${boys} boys`, { x: 650, y: 400, tone: 'info' });
  };

  return <GameStage chapter={CHAPTER} title="Who decides: boy or girl?" theme="body" celebrate={allDone}
    instruction="Drag a sperm to the egg. Each sperm carries an X or a Y chromosome."
    goals={goalList} done={done} stars={stars} levels={levels} level={level} onLevel={onLevel}
    rule="Mother XX gives X · Father XY gives X or Y"
    sceneLabel="Fertilisation of an egg"
    footer={<><button type="button" className="gk-btn" onClick={startRace} disabled={!!zygote || race}>Release a race</button><button type="button" className="gk-btn secondary" onClick={quickBirths}>Add 20 births</button></>}
    tray={<>
      <ToolTile icon={<svg viewBox="-96 -16 116 32"><Sperm kind="X" /></svg>} label="X sperm" onUse={() => { const s = sperm.find((x) => x.kind === 'X'); if (s) fertilise(s); }} />
      <ToolTile icon={<svg viewBox="-96 -16 116 32"><Sperm kind="Y" /></svg>} label="Y sperm" onUse={() => { const s = sperm.find((x) => x.kind === 'Y'); if (s) fertilise(s); }} />
    </>}>
    <HdDefs />
    <rect width="840" height="470" fill="url(#gk-tissue)" />
    <path d="M0 120 C200 100 420 150 600 130 C700 120 790 140 840 130 L840 470 L0 470Z" fill="#f7d9d0" opacity=".75" />
    <path d="M0 120 C200 100 420 150 600 130 C700 120 790 140 840 130" fill="none" stroke="#d9978a" strokeWidth="4" />
    {/* parents, Fig 8.6 */}
    <g transform="translate(60 64)"><Person /><circle cx="0" cy="8" r="14" fill="#fff" stroke="#5b4636" /><text x="0" y="13" textAnchor="middle" className="hd-xy">XY</text></g>
    <text x="88" y="40" className="gk-scene-text">Father</text>
    <path d="M86 90 C120 110 140 120 160 140" stroke="#5b4636" strokeWidth="1.6" fill="none" strokeDasharray="4 4" />
    <text x="96" y="132" className="hd-tiny">sperm: X or Y</text>
    <g transform="translate(780 64)"><Person female /><circle cx="0" cy="8" r="14" fill="#fff" stroke="#5b4636" /><text x="0" y="13" textAnchor="middle" className="hd-xy">XX</text></g>
    <text x="752" y="40" textAnchor="end" className="gk-scene-text">Mother</text>
    <path d="M770 100 C750 120 730 140 710 160" stroke="#5b4636" strokeWidth="1.6" fill="none" strokeDasharray="4 4" />
    {/* egg */}
    <Hotspot label="Egg" onTap={() => { setEggOpen(true); complete('egg'); show('The egg always carries X.', { x: EGG.x, y: EGG.y + EGG.r + 30, tone: 'good' }); }}>
      {Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return <ellipse key={i} cx={EGG.x + Math.cos(a) * (EGG.r + 14)} cy={EGG.y + Math.sin(a) * (EGG.r + 14)} rx="11" ry="8" transform={`rotate(${(a * 180) / Math.PI} ${EGG.x + Math.cos(a) * (EGG.r + 14)} ${EGG.y + Math.sin(a) * (EGG.r + 14)})`} fill="#f3c9b4" stroke="#c98e76" strokeWidth="1" />; })}
      <circle cx={EGG.x} cy={EGG.y} r={EGG.r} fill="url(#hd-egg)" stroke="#d1a07a" strokeWidth="6" filter="url(#gk-shadow)" className={zygote ? 'hd-flash' : ''} />
      <circle cx={EGG.x} cy={EGG.y} r={EGG.r - 8} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
      <circle cx={EGG.x - 10} cy={EGG.y + 6} r="36" fill="url(#gk-nucleus)" opacity=".85" />
      {zygote ? <g className="hd-pop"><Chromosome kind="X" x={EGG.x - 24} y={EGG.y + 6} scale={1.4} /><Chromosome kind={zygote.sperm} x={EGG.x + 4} y={EGG.y + 6} scale={1.4} /></g>
        : eggOpen ? <Chromosome kind="X" x={EGG.x - 10} y={EGG.y + 6} scale={1.6} /> : <text x={EGG.x - 10} y={EGG.y + 14} textAnchor="middle" className="hd-q">?</text>}
      <Gloss d={`M${EGG.x - 70} ${EGG.y - 30} C${EGG.x - 60} ${EGG.y - 80} ${EGG.x - 10} ${EGG.y - 90} ${EGG.x + 10} ${EGG.y - 80} C${EGG.x - 30} ${EGG.y - 60} ${EGG.x - 50} ${EGG.y - 40} ${EGG.x - 70} ${EGG.y - 30}Z`} />
    </Hotspot>
    {eggOpen && !zygote && <PartLabel x={EGG.x - 4} y={EGG.y - 10} tx={EGG.x + 60} ty={EGG.y - EGG.r - 30} text="egg: X" />}
    {zygote && <g className="hd-pop" transform={`translate(${EGG.x - 160} ${EGG.y + 60})`}>
      <rect x="-56" y="-46" width="112" height="92" rx="14" fill="#fffaf0" stroke={zygote.sex === 'girl' ? '#d0577f' : '#3a7ec2'} strokeWidth="3" filter="url(#gk-shadow)" />
      <circle cx="0" cy="-12" r="18" fill="url(#hd-skin-1)" /><path d="M-22 14 C-20 -2 20 -2 22 14 L22 24 L-22 24Z" fill={zygote.sex === 'girl' ? '#f3b5c8' : '#a9cdf0'} />
      <circle cx="-6" cy="-14" r="1.8" fill="#2b1d14" /><circle cx="6" cy="-14" r="1.8" fill="#2b1d14" /><path d="M-5 -6 C-2 -3 2 -3 5 -6" stroke="#7a3e2a" strokeWidth="1.4" fill="none" />
      <text x="0" y="40" textAnchor="middle" className="hd-baby">{zygote.sex} · {zygote.chromosomes}</text>
    </g>}
    {sperm.map((s) => <SpermSprite key={s.id} s={s} onGrab={() => { dragId.current = s.id; }} onRelease={(p) => {
      dragId.current = null;
      if (dist(p, EGG) < EGG.r + 20) { fertilise(s); return; }
      if (zygoteRef.current === null && p.x > SPERM_BOX.x + SPERM_BOX.w + 40) show('Bring the sperm all the way to the egg.', { x: p.x, y: p.y - 30, tone: 'bad' });
      spermRef.current = spermRef.current.map((x) => (x.id === s.id ? { ...x, x: Math.max(SPERM_BOX.x, Math.min(SPERM_BOX.x + SPERM_BOX.w, p.x)), y: Math.max(SPERM_BOX.y, Math.min(SPERM_BOX.y + SPERM_BOX.h, p.y)) } : x));
      redraw();
    }} onMove={(p) => { spermRef.current = spermRef.current.map((x) => (x.id === s.id ? { ...x, x: p.x, y: p.y, heading: 0 } : x)); redraw(); }} onTap={() => fertilise(s)} />)}
    {/* tally */}
    <g transform="translate(470 398)">
      <rect width="360" height="62" rx="14" fill="#fffaf0" stroke="#c7a16a" strokeWidth="2" filter="url(#gk-shadow)" />
      <text x="18" y="26" className="hd-tally-text">Girls (XX): {tally.girls}</text>
      <text x="196" y="26" className="hd-tally-text">Boys (XY): {tally.boys}</text>
      <rect x="18" y="38" width="324" height="12" rx="6" fill="#a9cdf0" />
      <rect x="18" y="38" width={births ? (324 * tally.girls) / births : 162} height="12" rx="6" fill="#f3b5c8" />
      <path d="M180 34 L180 54" stroke="#2b2a26" strokeWidth="2" />
    </g>
    <SceneFeedback items={feedback} />
  </GameStage>;
}

function SpermSprite({ s, onGrab, onRelease, onMove, onTap }) {
  const start = useRef(null);
  const { dragProps } = useSvgDrag({
    onStart: (p) => { start.current = p; onGrab(); },
    onDrag: (p) => onMove(p),
    onDrop: (p) => { if (start.current && dist(p, start.current) < 6) onTap(); else onRelease(p); },
  });
  return <g transform={`translate(${s.x} ${s.y}) rotate(${(s.heading * 180) / Math.PI})`} {...dragProps} className="hd-drag" role="button" tabIndex={0}
    aria-label={`Sperm carrying ${s.kind}`} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } }}>
    <circle cx="-30" cy="0" r="34" fill="#fff" opacity=".01" />
    <Sperm kind={s.kind} phase={s.phase} />
  </g>;
}
