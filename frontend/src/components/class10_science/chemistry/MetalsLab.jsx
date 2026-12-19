import React, { useEffect, useMemo, useRef, useState } from 'react';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import '../physics/OpticsLabs.css';
import './MetalsLab.css';
import * as M from './metalsModel.js';

const TOPIC_MODE = {
  'physical-properties-metals-nonmetals': 'properties',
  'metals-physical-properties': 'properties',
  'nonmetals-physical-properties': 'properties',
  'chemical-properties-metals': 'oxygen',
  'metals-burning-air': 'oxygen',
  'metals-water': 'water',
  'metals-acids': 'acid',
  'metal-salt-solutions': 'displacement',
  'reactivity-series': 'displacement',
  'metal-nonmetal-reactions': 'ionic',
  'ionic-compounds': 'ionicProps',
  'occurrence-metals': 'extraction',
  'extraction-metals': 'extraction',
  'enrichment-ores': 'enrichment',
  'extraction-low-activity-metals': 'extraction',
  'extraction-middle-activity-metals': 'extraction',
  'extraction-high-activity-metals': 'extraction',
  'refining-metals': 'refining',
  'corrosion-metals': 'corrosion',
  'prevention-corrosion': 'prevention',
};

const INK = '#29343b';
const MUTED = '#667078';
const GREEN = '#56856b';
const DGREEN = '#385f4b';
const WARM = '#bd752b';
const TEAL = '#287f88';
const PAPER = '#fffefa';
const GLASS = '#dfe8ea';
const P = M.pretty;

/* ------------------------------------------------------------------ */
/* Shared hooks and small pieces                                        */
/* ------------------------------------------------------------------ */

function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && Boolean(window.matchMedia?.(query).matches));
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const list = window.matchMedia(query);
    const update = () => setReduced(list.matches);
    list.addEventListener?.('change', update);
    return () => list.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

/** 0 → 1 over `duration` each time `runKey` changes (a positive counter). Reduced motion jumps to 1. */
function useTween(runKey, duration = 1800) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(1);
  useEffect(() => {
    if (!runKey || reduced) { setProgress(1); return undefined; }
    let frame;
    const start = performance.now();
    const step = (now) => {
      const value = Math.min(1, (now - start) / duration);
      setProgress(value);
      if (value < 1) frame = requestAnimationFrame(step);
    };
    setProgress(0);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [runKey, duration, reduced]);
  return progress;
}

/** Seconds elapsed while `running`. Reduced motion holds still at `stillValue`. */
function useClock(running, stillValue = 0) {
  const reduced = useReducedMotion();
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (!running || reduced) return undefined;
    let frame;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setTime((value) => value + dt);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [running, reduced]);
  return reduced ? stillValue : time;
}

/** Advance a numeric state towards `max` while playing (used by the time sliders). */
function usePlayback(playing, value, setValue, max, perSecond, onEnd) {
  const reduced = useReducedMotion();
  const valueRef = useRef(value);
  valueRef.current = value;
  useEffect(() => {
    if (!playing) return undefined;
    if (reduced) { setValue(max); onEnd(); return undefined; }
    let frame;
    let last = performance.now();
    let current = valueRef.current;
    const step = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      current = Math.min(max, current + dt * perSecond);
      setValue(current);
      if (current >= max) { onEnd(); return; }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp01(t)).toString(16).padStart(2, '0')).join('')}`;
}

function Heading({ title, hint, formula }) {
  return <div className="optics-lab-heading">
    <div><span className="optics-eyebrow">CLASS 10 · METALS AND NON-METALS</span><h2>{title}</h2><p>{hint}</p></div>
    <span className="optics-formula">{formula}</span>
  </div>;
}

function Stage({ label, children, svgRef, ...rest }) {
  return <div className="optics-diagram-wrap ml-stage">
    <svg ref={svgRef} viewBox="0 0 840 410" role="img" aria-label={label} {...rest}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      {children}
    </svg>
  </div>;
}

function ChoiceRow({ label, options, value, onChange }) {
  return <div className="circuit-parts ml-row" role="group" aria-label={label}>
    <span className="ml-row-label">{label}</span>
    {options.map((option) => <button key={option.value} type="button" className={value === option.value ? 'active' : ''} aria-pressed={value === option.value} onClick={() => onChange(option.value)}>{option.label}</button>)}
  </div>;
}

function RangeControl({ label, value, display, min, max, step = 1, onChange, disabled }) {
  return <label>{label}<output>{display ?? value}</output><input type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}

function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }

function hitProps(onActivate, label, pressed) {
  return {
    role: 'button', tabIndex: 0, 'aria-label': label, className: 'ml-hit', ...(pressed === undefined ? {} : { 'aria-pressed': pressed }),
    onClick: onActivate,
    onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onActivate(); } },
  };
}

function Bubbles({ t, x, width, bottom, top, rate, seed = 1, r = 3.2 }) {
  if (!rate) return null;
  const n = Math.round(rate * 5);
  return <g>{Array.from({ length: n }, (_, i) => {
    const phase = (t * (0.35 + rate * 0.25) + i / n + seed * 0.137) % 1;
    const bx = x + (((i * 37 + seed * 23) % 100) / 100) * width + Math.sin((t + i) * 3) * 2.5;
    const by = bottom - phase * (bottom - top);
    return <circle key={i} cx={bx} cy={by} r={r * (0.7 + ((i * 7) % 5) / 9)} fill="#ffffff" fillOpacity=".8" stroke="#7c9aa2" strokeWidth="1" />;
  })}</g>;
}

function Burner({ x, y, size = 1, t = 0 }) {
  const flicker = Math.sin(t * 17) * 3;
  return <g>
    <rect x={x - 34} y={y + 70} width="68" height="14" rx="3" fill="#7b8186" />
    <rect x={x - 9} y={y} width="18" height="72" fill="#9aa0a5" stroke="#6d7378" />
    <path d={`M${x - 12 * size} ${y} Q${x} ${y - (58 + flicker) * size} ${x + 12 * size} ${y} Z`} fill="#6c8fd6" fillOpacity=".85" />
    <path d={`M${x - 6 * size} ${y} Q${x} ${y - 28 * size} ${x + 6 * size} ${y} Z`} fill="#c9dcff" />
  </g>;
}

function TestTube({ x, top, bottom, width = 44, fill, level, children }) {
  const r = width / 2;
  const path = `M${x - r} ${top} V${bottom - r} A${r} ${r} 0 0 0 ${x + r} ${bottom - r} V${top}`;
  const liquid = `M${x - r} ${level} V${bottom - r} A${r} ${r} 0 0 0 ${x + r} ${bottom - r} V${level} Z`;
  return <g>
    {fill && <path d={liquid} fill={fill} />}
    {children}
    <path d={path} fill="none" stroke="#8c9aa0" strokeWidth="2.5" />
  </g>;
}

/* ------------------------------------------------------------------ */
/* Mode 1: physical properties bench                                    */
/* ------------------------------------------------------------------ */

function SampleShape({ sample, x, y, w, h, shine = 1, dullness = 0 }) {
  if (sample.state === 'liquid') {
    return <g><ellipse cx={x + w / 2} cy={y + h - 10} rx={w / 2} ry="13" fill={sample.colour} stroke="#7d858c" strokeWidth="1.5" />
      <ellipse cx={x + w / 2 - 18} cy={y + h - 14} rx="16" ry="3.5" fill="#fff" opacity=".8" /></g>;
  }
  if (sample.id === 'diamond') {
    const pts = `${x + w * 0.25},${y} ${x + w * 0.75},${y} ${x + w},${y + h * 0.38} ${x + w / 2},${y + h} ${x},${y + h * 0.38}`;
    return <g><polygon points={pts} fill={sample.colour} stroke="#6f9cab" strokeWidth="2" />
      <path d={`M${x} ${y + h * 0.38}H${x + w}M${x + w * 0.25} ${y}L${x + w / 2} ${y + h}L${x + w * 0.75} ${y}`} stroke="#8fb7c4" fill="none" />
      <path d={`M${x + w * 0.3} ${y + 6}l10 10`} stroke="#fff" strokeWidth="3" opacity={shine} /></g>;
  }
  const lump = sample.type === 'non-metal';
  const body = lump
    ? <path d={`M${x + 6} ${y + h} L${x} ${y + h * 0.45} L${x + w * 0.22} ${y + 4} L${x + w * 0.55} ${y} L${x + w * 0.86} ${y + h * 0.18} L${x + w} ${y + h * 0.62} L${x + w * 0.9} ${y + h} Z`} fill={sample.colour} stroke="#55585c" strokeWidth="1.5" />
    : <rect x={x} y={y} width={w} height={h} rx="5" fill={sample.colour} stroke="#5e656b" strokeWidth="1.5" />;
  return <g>
    {body}
    {sample.lustrous && <g opacity={shine * 0.85}><path d={`M${x + w * 0.18} ${y + h * 0.75} L${x + w * 0.36} ${y + h * 0.2}`} stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d={`M${x + w * 0.45} ${y + h * 0.7} L${x + w * 0.55} ${y + h * 0.35}`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></g>}
    {dullness > 0 && (lump ? null : <rect x={x} y={y} width={w} height={h} rx="5" fill="#77746a" opacity={dullness * 0.7} />)}
  </g>;
}

const BENCH_Y = 330;

function PropertyScene({ sample, testId, p, value, clock }) {
  const cx = 270;
  if (!testId) {
    return <g>
      <SampleShape sample={sample} x={cx - 60} y={BENCH_Y - 50} w={120} h={50} />
      <text x={cx} y={150} textAnchor="middle" className="ml-text">{sample.name} on the bench</text>
      <text x={cx} y={175} textAnchor="middle" className="ml-muted">Pick a test above to try it on this sample</text>
    </g>;
  }
  if (testId === 'lustre') {
    const dull = sample.lustrous ? 1 - p : 0;
    const paperX = cx - 70 + ((Math.sin(p * Math.PI * 5) + 1) / 2) * 90;
    return <g>
      <SampleShape sample={sample} x={cx - 80} y={BENCH_Y - 60} w={160} h={60} shine={sample.lustrous ? p : 0} dullness={dull} />
      {p < 1 && <g><rect x={paperX} y={BENCH_Y - 78} width="50" height="20" rx="3" fill="#c7a46a" stroke="#8d6f3e" /><text x={paperX + 25} y={BENCH_Y - 86} textAnchor="middle" className="ml-muted">sandpaper</text></g>}
    </g>;
  }
  if (testId === 'knife') {
    const cuts = value === true;
    const liquid = value === null;
    const top = BENCH_Y - 50;
    const bladeBottom = cuts ? top - 40 + Math.min(1, p / 0.6) * 90 : top - 40 + Math.min(1, p / 0.4) * 40 - (p > 0.4 ? Math.sin((p - 0.4) * 30) * 4 * (1 - p) : 0);
    const gap = cuts ? Math.max(0, (p - 0.6) / 0.4) * 26 : 0;
    return <g>
      {cuts ? <>
        <g transform={`translate(${-gap} 0)`}><SampleShape sample={sample} x={cx - 70} y={top} w={70} h={50} /></g>
        <g transform={`translate(${gap} 0)`}><SampleShape sample={sample} x={cx} y={top} w={70} h={50} /></g>
      </> : <SampleShape sample={sample} x={cx - 70} y={top} w={140} h={50} />}
      {!liquid && <g transform={`translate(${cx} ${bladeBottom})`}>
        <path d="M-4 0 L4 0 L8 -70 L-8 -70 Z" fill="#d9dee2" stroke="#7b858c" />
        <rect x="-10" y="-120" width="20" height="52" rx="4" fill="#6b4a33" />
      </g>}
    </g>;
  }
  if (testId === 'hammer') {
    const q = clamp01((p - 0.5) / 0.5);
    const malleable = value === true;
    const liquid = value === null;
    const w = malleable ? 120 + 130 * q : 120;
    const h = malleable ? 44 - 30 * q : 44;
    const impactTop = BENCH_Y - 30 - 44;
    const restTop = BENCH_Y - 30 - h;
    const headBottom = p < 0.5 ? 140 + (impactTop - 140) * (p / 0.5) : restTop - q * 110;
    return <g>
      <path d={`M${cx - 90} ${BENCH_Y} L${cx - 70} ${BENCH_Y - 30} H${cx + 70} L${cx + 90} ${BENCH_Y} Z`} fill="#6d7378" />
      <text x={cx + 100} y={BENCH_Y - 8} className="ml-muted">iron block</text>
      {liquid ? <g>
        <SampleShape sample={sample} x={cx - 60} y={BENCH_Y - 30 - 26} w={120} h={26} />
        {q > 0 && [0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={cx + Math.cos(-Math.PI * (k + 0.5) / 6) * 80 * q} cy={BENCH_Y - 40 + Math.sin(-Math.PI * (k + 0.5) / 6) * 50 * q * (1 - q) * 2} r="5" fill={sample.colour} stroke="#7d858c" />)}
      </g> : malleable || q === 0 ? <SampleShape sample={sample} x={cx - w / 2} y={BENCH_Y - 30 - h} w={w} h={h} shine={0.8} /> : <g>
        {[0, 1, 2, 3, 4, 5, 6].map((k) => {
          const angle = Math.PI + (k / 6) * Math.PI;
          const d = 30 + 70 * q;
          const px = cx + Math.cos(angle) * d;
          const py = Math.min(BENCH_Y - 40, BENCH_Y - 52 + Math.sin(angle) * 40 * (1 - q));
          return <polygon key={k} points={`${px - 10},${py + 10} ${px - 4},${py - 8} ${px + 9},${py - 4} ${px + 8},${py + 10}`} fill={sample.colour} stroke="#55585c" />;
        })}
      </g>}
      <g transform={`translate(${cx} ${headBottom})`}>
        <rect x="-45" y="-40" width="90" height="40" rx="4" fill="#4d555b" />
        <rect x="35" y="-160" width="14" height="124" rx="5" fill="#8c6141" transform="rotate(18 42 -40)" />
      </g>
    </g>;
  }
  if (testId === 'wire') {
    const ductile = value === true;
    const plateX = 360;
    const barW = ductile ? 160 * (1 - 0.65 * p) : 160;
    const wireLen = ductile ? 140 * p : 0;
    const broken = value === false && p > 0.45;
    const shift = broken ? (p - 0.45) * 60 : 0;
    return <g>
      <rect x={plateX} y={BENCH_Y - 130} width="16" height="130" fill="#7a8187" />
      <text x={plateX + 8} y={BENCH_Y - 140} textAnchor="middle" className="ml-muted">draw plate</text>
      {value === null ? <SampleShape sample={sample} x={plateX - 170} y={BENCH_Y - 40} w={160} h={40} /> : broken ? <>
        <SampleShape sample={sample} x={plateX - 170} y={BENCH_Y - 82} w={95} h={32} />
        <g transform={`translate(${shift} ${shift * 0.6})`}><SampleShape sample={sample} x={plateX - 70} y={BENCH_Y - 82} w={62} h={32} /></g>
      </> : <SampleShape sample={sample} x={plateX - barW - 8} y={BENCH_Y - 82} w={barW} h={32} />}
      {wireLen > 0 && <line x1={plateX + 16} y1={BENCH_Y - 66} x2={plateX + 16 + wireLen} y2={BENCH_Y - 66} stroke={sample.colour} strokeWidth="4" strokeLinecap="round" />}
      {wireLen > 0 && <path d={`M${plateX + 16 + wireLen} ${BENCH_Y - 66} l14 -10 m-14 10 l14 10`} stroke="#4d555b" strokeWidth="4" />}
    </g>;
  }
  if (testId === 'circuit') {
    const on = value === true;
    const glow = on ? p : 0;
    const path = [[70, 290], [70, 90], [470, 90], [470, 290], [350, 290], [190, 290], [70, 290]];
    const lens = path.slice(1).map((pt, i) => Math.hypot(pt[0] - path[i][0], pt[1] - path[i][1]));
    const total = lens.reduce((a, b) => a + b, 0);
    const pointAt = (d) => {
      let rest = ((d % total) + total) % total;
      for (let i = 0; i < lens.length; i += 1) {
        if (rest <= lens[i]) { const f = rest / lens[i]; return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f]; }
        rest -= lens[i];
      }
      return path[0];
    };
    return <g>
      <path d="M70 290 V215 M70 175 V90 H248 M292 90 H470 V290 H346 M194 290 H70" fill="none" stroke="#6a7379" strokeWidth="3" />
      <line x1="52" y1="215" x2="88" y2="215" stroke={INK} strokeWidth="4" /><line x1="60" y1="200" x2="80" y2="200" stroke={INK} strokeWidth="4" />
      <line x1="52" y1="190" x2="88" y2="190" stroke={INK} strokeWidth="4" /><line x1="60" y1="175" x2="80" y2="175" stroke={INK} strokeWidth="4" />
      <text x="96" y="200" className="ml-muted">cells</text>
      <circle cx="270" cy="90" r={30 + glow * 30} fill="#ffd45a" opacity={glow * 0.45} />
      <circle cx="270" cy="90" r="22" fill={on ? mix('#f3f1e8', '#ffe27a', glow) : '#f3f1e8'} stroke="#8c9aa0" strokeWidth="2" />
      <path d="M260 98 q5 -16 10 0 q5 -16 10 0" fill="none" stroke={on && glow > 0.3 ? '#c5761a' : '#7b858c'} strokeWidth="2" />
      <text x="270" y="50" textAnchor="middle" className="ml-muted">bulb</text>
      <SampleShape sample={sample} x={200} y={272} w={140} h={sample.state === 'liquid' ? 36 : 34} />
      <circle cx="194" cy="290" r="6" fill={WARM} /><circle cx="346" cy="290" r="6" fill={WARM} />
      <text x="186" y="322" className="ml-muted">A</text><text x="342" y="322" className="ml-muted">B</text>
      {on && Array.from({ length: 14 }, (_, i) => { const [ex, ey] = pointAt(clock * 70 + (i * total) / 14); return <circle key={i} cx={ex} cy={ey} r="3.5" fill={TEAL} />; })}
    </g>;
  }
  // bell / sonority
  const q = clamp01((p - 0.3) / 0.7);
  const rodY = p < 0.3 ? 140 + (p / 0.3) * 90 : 230 - q * 60;
  return <g>
    <rect x="80" y={BENCH_Y} width="380" height="14" fill="#a79d8b" />
    <SampleShape sample={sample} x={cx - 60} y={BENCH_Y - 44} w={120} h={44} />
    <g transform={`translate(${cx + 60} ${rodY})`}><rect x="-5" y="-90" width="10" height="90" rx="4" fill="#5f666c" /><circle cx="0" cy="0" r="9" fill="#4a5157" /></g>
    {value && q > 0 && q < 1 && [0, 1, 2].map((k) => { const r = 30 + q * 120 + k * 28; return <path key={k} d={`M${cx - r} ${BENCH_Y - 40} A${r} ${r * 0.8} 0 0 1 ${cx + r} ${BENCH_Y - 40}`} fill="none" stroke={TEAL} strokeWidth="2.5" opacity={1 - q} />; })}
    {q > 0 && <text x={cx} y={150} textAnchor="middle" className="ml-big" fill={value ? TEAL : MUTED}>{value ? 'ring!' : value === null ? '—' : 'thud'}</text>}
  </g>;
}

function PropertyTable({ records }) {
  const ids = Object.keys(records).slice(-9);
  const x0 = 545;
  const cols = M.PROPERTY_TESTS;
  return <g>
    <rect x="530" y="18" width="296" height="374" rx="10" fill={PAPER} stroke="#dedbd1" />
    <text x="545" y="42" className="ml-text">Table 3.1 · your record</text>
    {cols.map((col, i) => <text key={col.id} x={x0 + 112 + i * 29} y={112} transform={`rotate(-50 ${x0 + 112 + i * 29} 112)`} className="ml-muted">{col.column}</text>)}
    <line x1="540" y1="120" x2="816" y2="120" stroke="#dedbd1" />
    {ids.length === 0 && <text x="678" y="160" textAnchor="middle" className="ml-muted">Results appear as you test</text>}
    {ids.map((id, row) => {
      const sample = M.sampleById(id);
      const y = 142 + row * 27;
      const short = sample.name.replace('Carbon (', '').replace(')', '');
      return <g key={id}>
        <circle cx={x0 + 4} cy={y - 5} r="5" fill={sample.type === 'metal' ? TEAL : WARM} />
        <text x={x0 + 14} y={y} className="ml-small">{short}</text>
        {cols.map((col, i) => {
          const v = records[id][col.id];
          if (v === undefined) return null;
          return <text key={col.id} x={x0 + 112 + i * 29} y={y} textAnchor="middle" className="ml-mark" fill={v === true ? DGREEN : v === false ? '#a3542a' : MUTED}>{v === true ? '✓' : v === false ? '✗' : '—'}</text>;
        })}
      </g>;
    })}
    <circle cx="552" cy="378" r="5" fill={TEAL} /><text x="562" y="383" className="ml-small">metal</text>
    <circle cx="622" cy="378" r="5" fill={WARM} /><text x="632" y="383" className="ml-small">non-metal</text>
  </g>;
}

function PropertiesMode({ topicId, paused }) {
  const initial = topicId === 'nonmetals-physical-properties' ? 'sulphur' : topicId === 'metals-physical-properties' ? 'iron' : 'copper';
  const [sampleId, setSampleId] = useState(initial);
  const [active, setActive] = useState(null);
  const [records, setRecords] = useState({});
  const runs = useRef(0);
  const p = useTween(active?.key || 0, 1700);
  const sample = M.sampleById(sampleId);
  const result = active ? M.runPropertyTest(sampleId, active.testId) : null;
  const clock = useClock(Boolean(result?.value && active?.testId === 'circuit') && !paused);

  function runTest(testId) {
    runs.current += 1;
    setActive({ testId, key: runs.current });
    const value = M.runPropertyTest(sampleId, testId).value;
    setRecords((r) => ({ ...r, [sampleId]: { ...(r[sampleId] || {}), [testId]: value } }));
  }
  function pick(id) { setSampleId(id); setActive(null); }

  const tested = records[sampleId] ? Object.keys(records[sampleId]).length : 0;
  return <>
    <Heading title="Property testing bench" hint="Pick a sample, then hammer it, cut it, wire it into a circuit or strike it." formula="Metals: lustrous · malleable · ductile · conductors · sonorous" />
    <ChoiceRow label="Sample" value={sampleId} onChange={pick} options={M.SAMPLES.map((s) => ({ value: s.id, label: s.name }))} />
    <ChoiceRow label="Test" value={active?.testId} onChange={runTest} options={M.PROPERTY_TESTS.map((t) => ({ value: t.id, label: t.label }))} />
    <Stage label={`${sample.name} on the test bench. ${result ? result.text : 'No test run yet.'} ${Object.keys(records).length} samples recorded in the table.`}>
      <PropertyScene sample={sample} testId={active?.testId} p={p} value={result?.value} clock={clock} />
      {result && p >= 1 && <text x="270" y="385" textAnchor="middle" className="ml-text" fill={result.value ? DGREEN : '#8a4a24'}>{result.text}</text>}
      <PropertyTable records={records} />
    </Stage>
    <div className="optics-results">
      <Result label="Sample" value={`${sample.name} · ${sample.type}`} />
      <Result label="Observation" value={result ? result.text : 'Run a test'} />
      <Result label="Tests done on this sample" value={`${tested} of ${M.PROPERTY_TESTS.length}`} />
    </div>
    <p className="optics-explanation">{sample.note || (sample.type === 'metal' ? 'Metals in their pure state have a shining surface, can be beaten into sheets and drawn into wires, and conduct electricity.' : 'Most non-metals are dull and brittle and do not conduct electricity. Check the exceptions: iodine, graphite and diamond.')}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 2: burning in air, oxide nature                                 */
/* ------------------------------------------------------------------ */

const LITMUS = { red: '#d1625a', blue: '#4f74b8' };

function OxygenMode({ paused }) {
  const [symbol, setSymbol] = useState('Mg');
  const [heatKey, setHeatKey] = useState(0);
  const [testKey, setTestKey] = useState(0);
  const sample = M.BURN_SAMPLES[symbol];
  const p = useTween(heatKey, 2600);
  const q = useTween(testKey, 1800);
  const heated = heatKey > 0 && p >= 1;
  const burning = heatKey > 0 && p < 1 && sample.burns;
  const t = useClock(!paused && heatKey > 0 && p < 1, 0);
  const litmus = M.litmusResult(symbol);
  const tested = testKey > 0;
  const runs = useRef(0);

  function choose(next) { setSymbol(next); setHeatKey(0); setTestKey(0); }
  function heat() { runs.current += 1; setHeatKey(runs.current); setTestKey(0); }
  function test() { runs.current += 1; setTestKey(runs.current); }

  const metalColour = { Na: '#d6d3c4', Mg: '#b5b9bd', Al: '#c4c9ce', Zn: '#a9b0b5', Fe: '#6f757b', Cu: '#b86a3e', Ag: '#d4d7da', Au: '#d3a52b', S: '#e6cf3f' }[symbol];
  const changed = heatKey > 0 ? p : 0;
  const bodyColour = !sample.product ? metalColour : symbol === 'Cu' || symbol === 'Al' || symbol === 'Zn' ? mix(metalColour, sample.productColour, changed * (symbol === 'Cu' ? 1 : 0.6)) : metalColour;
  const consumed = sample.burns && symbol !== 'Fe' ? changed : 0;
  const flameSize = burning ? Math.min(1, p / 0.25) * (p > 0.85 ? (1 - p) / 0.15 : 1) : 0;
  const strips = { red: tested ? mix(LITMUS.red, LITMUS[litmus.red], q) : LITMUS.red, blue: tested ? mix(LITMUS.blue, LITMUS[litmus.blue], q) : LITMUS.blue };

  return <>
    <Heading title="Burning metals in air" hint="Hold a sample in the flame, then dissolve the product in water and test it with litmus." formula="Metal + Oxygen → Metal oxide" />
    <ChoiceRow label="Sample" value={symbol} onChange={choose} options={Object.entries(M.BURN_SAMPLES).map(([value, s]) => ({ value, label: s.name }))} />
    <div className="circuit-parts ml-row">
      <button type="button" onClick={heat}>Hold in the flame</button>
      <button type="button" onClick={test} disabled={!heated || !sample.product}>Dissolve product · test litmus</button>
    </div>
    <Stage label={`${sample.name}: ${heated ? sample.flameText : 'not heated yet'}. ${tested ? litmus.text : ''}`}>
      <Burner x={250} y={262} t={t} />
      {symbol === 'S' && <g>
        <path d="M222 60 V170 A28 28 0 0 0 278 170 V60" fill={mix('#ffffff', '#d8d3c0', heatKey ? p : 0)} fillOpacity=".7" stroke="#8c9aa0" strokeWidth="2.5" transform="rotate(180 250 115)" />
        <text x="292" y="90" className="ml-muted">test tube collects the gas</text>
      </g>}
      <path d="M540 120 L262 200 M540 132 L262 210" stroke="#59636a" strokeWidth="4" />
      <text x="470" y="110" className="ml-muted">tongs</text>
      {symbol === 'Fe' ? <g>
        {(heatKey ? Array.from({ length: 22 }, (_, i) => i) : []).map((i) => {
          const fall = clamp01(p * 1.3 - i / 40);
          return <circle key={i} cx={232 + ((i * 13) % 36)} cy={150 + fall * 100} r="2.4" fill={fall > 0.5 && fall < 1 ? '#ffb347' : '#3b3d40'} />;
        })}
        {burning && Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + t * 3; const len = 14 + ((i * 7) % 10); return <line key={i} x1={250 + Math.cos(a) * 10} y1={218 + Math.sin(a) * 10} x2={250 + Math.cos(a) * (10 + len)} y2={218 + Math.sin(a) * (10 + len)} stroke="#ff9a3c" strokeWidth="2" />; })}
        {heated && <ellipse cx="250" cy="352" rx="34" ry="6" fill="#2f2b29" />}
      </g> : <g>
        {consumed < 1 && <rect x={232} y={196} width={36 * (1 - consumed * 0.6)} height="14" rx="3" fill={bodyColour} stroke="#5e656b" />}
        {sample.product && symbol !== 'S' && (heated || consumed > 0.3) && sample.burns && <ellipse cx="248" cy="208" rx={10 + consumed * 10} ry="6" fill={sample.productColour} stroke="#b9b5aa" />}
      </g>}
      {burning && sample.flame && symbol !== 'Fe' && <g>
        {symbol === 'Mg' && <circle cx="250" cy="200" r={70 * flameSize} fill="#ffffff" opacity={0.85 * flameSize} />}
        <path d={`M${232} 205 Q${250 + Math.sin(t * 12) * 6} ${205 - 70 * flameSize} ${268} 205 Z`} fill={sample.flame} opacity=".9" />
      </g>}
      {symbol === 'S' && heatKey > 0 && p < 1 && [0, 1, 2].map((k) => <path key={k} d={`M${240 + k * 10} ${190 - ((t * 30 + k * 20) % 60)} q6 -8 0 -16 q-6 -8 0 -16`} fill="none" stroke="#b6ad94" strokeWidth="2" />)}

      <g>
        <path d="M580 220 V340 H730 V220" fill="#e8f1f3" stroke="#8c9aa0" strokeWidth="2.5" />
        <rect x="582" y="250" width="146" height="88" fill="#cfe6ec" />
        <rect x="610" y="170" width="14" height="140" fill={strips.red} stroke="#7d6b64" />
        <rect x="690" y="170" width="14" height="140" fill={strips.blue} stroke="#5d6b7d" />
        <text x="617" y="162" textAnchor="middle" className="ml-small">red litmus</text>
        <text x="697" y="162" textAnchor="middle" className="ml-small">blue litmus</text>
        <text x="655" y="362" textAnchor="middle" className="ml-muted">water</text>
        {tested && q < 1 && <ellipse cx="655" cy={200 + q * 120} rx="10" ry="6" fill={sample.productColour} stroke="#9c988c" />}
        {tested && q >= 1 && sample.dissolves === false && <ellipse cx="655" cy="333" rx="14" ry="5" fill={sample.productColour} stroke="#9c988c" />}
      </g>
      <text x="40" y="40" className="ml-text">{sample.name}</text>
      <text x="40" y="64" className="ml-muted">{heated ? sample.flameText : 'Not heated yet'}</text>
      {heated && sample.equation && <text x="40" y="392" className="ml-formula">{P(sample.equation)}</text>}
      {tested && <text x="820" y="392" textAnchor="end" className="ml-text">{litmus.text}</text>}
    </Stage>
    <div className="optics-results">
      <Result label="Product" value={heated ? (sample.product ? `${P(sample.product)} · ${sample.productName}` : 'None') : '—'} />
      <Result label="Nature of oxide" value={heated && sample.oxide ? sample.oxide : '—'} />
      <Result label="In water" value={tested ? (sample.waterEquation ? P(sample.waterEquation) : 'Insoluble in water') : '—'} />
    </div>
    <p className="optics-explanation">{sample.oxide === 'amphoteric' && heated
      ? `${P(sample.product)} is amphoteric: it reacts with both acids and bases to give salt and water.${sample.acidEquation ? ` ${P(sample.acidEquation)}; ${P(sample.baseEquation)}.` : ''}`
      : sample.note || (symbol === 'S' ? 'Most non-metals give acidic oxides. Compare the litmus result with magnesium oxide.' : 'Most metal oxides are basic. Oxides that dissolve in water form alkalis.')}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 3: metals and water                                             */
/* ------------------------------------------------------------------ */

const WATER_COLOURS = { K: '#cfd0c6', Na: '#d6d3c4', Ca: '#d9d8cf', Mg: '#b5b9bd', Al: '#c4c9ce', Zn: '#a9b0b5', Fe: '#6f757b', Pb: '#6f747c', Cu: '#b86a3e', Ag: '#d4d7da', Au: '#d3a52b' };

function WaterScene({ symbol, condition, paused }) {
  const reaction = M.waterReaction(symbol, condition);
  const t = useClock(!paused, 6);
  const colour = WATER_COLOURS[symbol];
  if (condition === 'steam') {
    const gas = reaction.reacts ? Math.min(1, t * 0.06 * reaction.vigour) : 0;
    const jarTop = 200;
    const waterTop = jarTop + gas * 110;
    return <g>
      <rect x="120" y="180" width="320" height="40" rx="20" fill="#eef4f5" stroke="#8c9aa0" strokeWidth="2.5" />
      <rect x="132" y="186" width="50" height="28" rx="10" fill="#f6f1e2" stroke="#c9c0a6" />
      <text x="157" y="170" textAnchor="middle" className="ml-small">wet glass wool</text>
      <rect x="300" y="190" width="44" height="20" rx="4" fill={reaction.reacts ? mix(colour, '#3a3a3a', Math.min(1, t * 0.05)) : colour} stroke="#5e656b" />
      <text x="322" y="170" textAnchor="middle" className="ml-small">metal</text>
      <Burner x={157} y={244} size={0.7} t={t} />
      <Burner x={322} y={244} size={0.8} t={t} />
      {[0, 1, 2].map((k) => <circle key={k} cx={190 + (((t * 60) + k * 40) % 110)} cy={200 + Math.sin(t * 4 + k) * 5} r="5" fill="#ffffff" stroke="#aac" opacity=".8" />)}
      <path d="M440 200 H520 V340 H620" fill="none" stroke="#8c9aa0" strokeWidth="5" />
      <rect x="560" y="300" width="240" height="70" fill="#cfe6ec" stroke="#8c9aa0" strokeWidth="2.5" />
      <rect x="640" y={jarTop} width="70" height="150" fill="none" stroke="#8c9aa0" strokeWidth="2.5" />
      <rect x="642" y={waterTop} width="66" height={348 - waterTop} fill="#cfe6ec" />
      {reaction.reacts && <Bubbles t={t} x={650} width={50} bottom={345} top={waterTop + 4} rate={reaction.vigour + 1} />}
      <text x="675" y="190" textAnchor="middle" className="ml-small">{reaction.reacts ? 'hydrogen collects' : 'no gas'}</text>
      <text x="40" y="40" className="ml-text">Steam over hot {M.metalName(symbol).toLowerCase()} (Fig. 3.3)</text>
    </g>;
  }
  const hot = condition === 'hot';
  const surface = 190;
  let pieceX = 420;
  let pieceY = 322;
  if (reaction.fire) { pieceX = 420 + Math.sin(t * 2.1) * 80; pieceY = surface - 6; } else if (reaction.floats) { pieceY = surface - 2 + Math.sin(t * 2) * 2; }
  return <g>
    {hot && <><Burner x={420} y={360} size={0.6} t={t} /><path d="M330 360 H510" stroke="#6d7378" strokeWidth="4" /></>}
    <path d="M300 130 V350 H540 V130" fill="#eef4f5" stroke="#8c9aa0" strokeWidth="2.5" />
    <rect x="302" y={surface} width="236" height="158" fill={hot ? '#d4e6ec' : '#dcecf2'} />
    {hot && [0, 1, 2].map((k) => <path key={k} d={`M${360 + k * 50} ${170 - ((t * 20 + k * 15) % 40)} q8 -10 0 -20 q-8 -10 0 -20`} fill="none" stroke="#b8c4c8" strokeWidth="2" />)}
    <rect x={pieceX - 16} y={pieceY - 8} width="32" height="16" rx="4" fill={colour} stroke="#5e656b" />
    {reaction.reacts && !reaction.fire && <Bubbles t={t} x={pieceX - 30} width={60} bottom={pieceY} top={surface} rate={reaction.vigour + 1} />}
    {reaction.floats && [0, 1, 2, 3].map((k) => <circle key={k} cx={pieceX - 14 + k * 9} cy={pieceY + 10} r="4" fill="#fff" stroke="#7c9aa2" />)}
    {reaction.fire && <g>
      <path d={`M${pieceX - 12} ${pieceY - 6} Q${pieceX + Math.sin(t * 15) * 5} ${pieceY - 52} ${pieceX + 12} ${pieceY - 6} Z`} fill={symbol === 'K' ? '#b48bd6' : '#f5b82e'} opacity=".9" />
      {[0, 1, 2, 3].map((k) => <circle key={k} cx={pieceX - 30 + k * 18 + Math.sin(t * 9 + k) * 3} cy={pieceY + 2} r="3" fill="#fff" stroke="#7c9aa2" />)}
    </g>}
    <text x="40" y="40" className="ml-text">{hot ? 'Hot water' : 'Cold water'} · {M.metalName(symbol)}</text>
  </g>;
}

function WaterMode({ paused }) {
  const [symbol, setSymbol] = useState('Na');
  const [condition, setCondition] = useState('cold');
  const [record, setRecord] = useState({ Na: { cold: true } });
  const reaction = M.waterReaction(symbol, condition);
  function set(nextSymbol, nextCondition) {
    setSymbol(nextSymbol); setCondition(nextCondition);
    setRecord((r) => ({ ...r, [nextSymbol]: { ...(r[nextSymbol] || {}), [nextCondition]: M.waterReaction(nextSymbol, nextCondition).reacts } }));
  }
  const rows = Object.keys(record).slice(-6);
  const observation = !reaction.reacts ? 'No reaction' : reaction.fire ? 'Violent; hydrogen catches fire' : reaction.floats ? 'Bubbles stick to it; it floats' : condition === 'steam' ? 'Hydrogen gas collects' : 'Bubbles of hydrogen';
  return <>
    <Heading title="Metals with water" hint="Choose a metal and try cold water, hot water, then steam." formula="Metal + Water → Metal oxide (or hydroxide) + Hydrogen" />
    <ChoiceRow label="Metal" value={symbol} onChange={(s) => set(s, condition)} options={Object.keys(M.WATER_METALS).map((s) => ({ value: s, label: M.metalName(s) }))} />
    <ChoiceRow label="Water" value={condition} onChange={(c) => set(symbol, c)} options={[{ value: 'cold', label: 'Cold water' }, { value: 'hot', label: 'Hot water' }, { value: 'steam', label: 'Steam' }]} />
    <Stage label={`${M.metalName(symbol)} in ${condition === 'steam' ? 'steam' : `${condition} water`}: ${observation}.`}>
      <WaterScene key={`${symbol}-${condition}`} symbol={symbol} condition={condition} paused={paused} />
      <g>
        <rect x="604" y="22" width="220" height={40 + rows.length * 22} rx="8" fill={PAPER} stroke="#dedbd1" />
        <text x="616" y="44" className="ml-small">Reacts with:</text>
        {['cold', 'hot', 'steam'].map((c, i) => <text key={c} x={706 + i * 40} y="44" textAnchor="middle" className="ml-small">{c}</text>)}
        {rows.map((s, row) => <g key={s}>
          <text x="616" y={66 + row * 22} className="ml-small">{M.metalName(s)}</text>
          {['cold', 'hot', 'steam'].map((c, i) => { const v = record[s][c]; return v === undefined ? null : <text key={c} x={706 + i * 40} y={66 + row * 22} textAnchor="middle" className="ml-mark" fill={v ? DGREEN : '#a3542a'}>{v ? '✓' : '✗'}</text>; })}
        </g>)}
      </g>
      {reaction.equation && <text x="40" y="392" className="ml-formula">{P(reaction.equation)}</text>}
    </Stage>
    <div className="optics-results">
      <Result label="Observation" value={observation} />
      <Result label="Equation" value={reaction.equation ? P(reaction.equation) : '—'} />
      <Result label="Reacts first with" value={M.WATER_METALS[symbol].from ? (M.WATER_METALS[symbol].from === 'steam' ? 'steam' : `${M.WATER_METALS[symbol].from} water`) : 'Does not react with water at all'} />
    </div>
    <p className="optics-explanation">{symbol === 'Na' || symbol === 'K' ? 'The reaction is so violent and exothermic that the evolved hydrogen catches fire.' : symbol === 'Ca' ? 'The reaction of calcium is less violent; the heat is not enough to ignite the hydrogen. Calcium floats because hydrogen bubbles stick to it.' : symbol === 'Mg' ? 'Magnesium does not react with cold water. It reacts with hot water and floats on the bubbles of hydrogen.' : ['Al', 'Zn', 'Fe'].includes(symbol) ? 'Aluminium, iron and zinc react with neither cold nor hot water, but they react with steam to give the metal oxide and hydrogen.' : 'Lead, copper, silver and gold do not react with water at all.'}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 4: metals and dilute hydrochloric acid                          */
/* ------------------------------------------------------------------ */

function AcidMode({ paused }) {
  const metals = Object.keys(M.ACID_METALS);
  const [addedAt, setAddedAt] = useState({});
  const [selected, setSelected] = useState('Mg');
  const anyAdded = Object.keys(addedAt).length > 0;
  const t = useClock(anyAdded && !paused, 0);
  const reduced = useReducedMotion();
  function add(symbol) { setSelected(symbol); setAddedAt((a) => (symbol in a ? a : { ...a, [symbol]: t })); }
  const temps = Object.fromEntries(metals.map((s) => {
    if (!(s in addedAt)) return [s, 30];
    const elapsed = reduced ? 10 : t - addedAt[s];
    return [s, 30 + M.ACID_METALS[s].tempRise * clamp01(elapsed / 5)];
  }));
  const done = metals.filter((s) => s in addedAt);
  const hottest = done.length ? done.reduce((a, b) => (temps[a] >= temps[b] ? a : b)) : null;
  const eq = M.ACID_METALS[selected].equation;
  return <>
    <Heading title="Metals with dilute hydrochloric acid" hint="Drop each metal into its test tube of acid. Compare the bubbles and the thermometers." formula="Metal + Dilute acid → Salt + Hydrogen" />
    <div className="circuit-parts ml-row" role="group" aria-label="Add a metal">
      <span className="ml-row-label">Add</span>
      {metals.map((s) => <button key={s} type="button" className={s in addedAt ? 'active' : ''} aria-pressed={s in addedAt} onClick={() => add(s)}>{M.metalName(s)}</button>)}
    </div>
    <Stage label={`Test tubes of dilute hydrochloric acid. ${done.length ? done.map((s) => `${M.metalName(s)} ${temps[s].toFixed(0)} °C`).join(', ') : 'No metal added yet'}.`}>
      <rect x="70" y="300" width="700" height="16" rx="4" fill="#b59a76" />
      {metals.map((s, i) => {
        const x = 150 + i * 135;
        const on = s in addedAt;
        const level = 190;
        const tempH = ((temps[s] - 20) / 30) * 120;
        const vigour = M.ACID_METALS[s].vigour;
        return <g key={s} {...hitProps(() => add(s), `Add ${M.metalName(s)} to dilute hydrochloric acid`, on)}>
          <rect x={x - 40} y="70" width="80" height="300" fill="transparent" />
          <TestTube x={x} top={95} bottom={330} width={50} fill="#e6f0d9" level={level}>
            {on && <rect x={x - 14} y="300" width="16" height="22" rx="2" fill={WATER_COLOURS[s]} stroke="#5e656b" />}
            {on && <Bubbles t={t} x={x - 18} width={22} bottom={300} top={level + 2} rate={vigour + (vigour ? 1 : 0)} seed={i + 1} r={2.6} />}
          </TestTube>
          <line x1={x + 12} y1="60" x2={x + 12} y2="290" stroke="#c8ced1" strokeWidth="5" strokeLinecap="round" />
          <line x1={x + 12} y1="290" x2={x + 12} y2={290 - tempH} stroke="#c8443b" strokeWidth="3" />
          <circle cx={x + 12} cy="292" r="5" fill="#c8443b" />
          <text x={x} y="48" textAnchor="middle" className="ml-text">{temps[s].toFixed(0)} °C</text>
          <text x={x} y="356" textAnchor="middle" className="ml-text">{M.metalName(s)}</text>
          {selected === s && <rect x={x - 46} y="28" width="92" height="340" rx="10" fill="none" stroke={GREEN} strokeWidth="2" strokeDasharray="5 4" />}
        </g>;
      })}
      <text x="30" y="395" className="ml-formula">{eq ? P(eq) : 'Copper: no bubbles, no temperature change'}</text>
    </Stage>
    <div className="optics-results">
      <Result label="Fastest bubbling" value={done.length ? M.metalName(done.reduce((a, b) => (M.ACID_METALS[a].vigour >= M.ACID_METALS[b].vigour ? a : b))) : '—'} />
      <Result label="Highest temperature" value={hottest ? `${M.metalName(hottest)} · ${temps[hottest].toFixed(0)} °C` : '—'} />
      <Result label="Order seen" value={done.length > 1 ? [...done].sort((a, b) => M.ACID_METALS[b].vigour - M.ACID_METALS[a].vigour).join(' > ') : 'Add more metals'} />
    </div>
    <p className="optics-explanation">Reactivity with dilute acid decreases in the order Mg &gt; Al &gt; Zn &gt; Fe. Copper does not react with dilute HCl because it is below hydrogen in the activity series. Temperatures shown are illustrative.</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 5: displacement tray and reactivity series                      */
/* ------------------------------------------------------------------ */

function DisplacementMode({ topicId }) {
  const [metal, setMetal] = useState('Fe');
  const [salt, setSalt] = useState('Cu');
  const [done, setDone] = useState({});
  const [dropKey, setDropKey] = useState(0);
  const runs = useRef(0);
  const p = useTween(dropKey, 2600);
  const saltInfo = M.TRAY_SALTS.find((s) => s.metal === salt);
  const result = M.displacementEquation(metal, salt, saltInfo.anion);
  const label = M.saltLabel(salt, saltInfo.anion);
  const dropped = Boolean(done[`${metal}-${salt}`]);

  function drop(m, s) {
    if (m === s) return;
    setMetal(m); setSalt(s);
    runs.current += 1; setDropKey(runs.current);
    setDone((d) => ({ ...d, [`${m}-${s}`]: true }));
  }
  const reactionsSeen = Object.keys(done).filter((k) => { const [m, s] = k.split('-'); return M.canDisplace(m, s); }).length;
  const progress = dropped ? p : 0;
  const tubeColour = result ? mix(saltInfo.colour, M.SOLUTION_COLOUR[metal], progress) : saltInfo.colour;
  const cell = 62;
  const gx = 110;
  const gy = 84;

  return <>
    <Heading title={topicId === 'reactivity-series' ? 'Build the reactivity series' : 'Metals in salt solutions'} hint="Put a metal strip into a salt solution. A reaction shows the metal is more reactive." formula="Metal A + Salt solution of B → Salt solution of A + Metal B" />
    <div className="optics-controls">
      <label>Metal strip<select value={metal} onChange={(e) => setMetal(e.target.value)}>{M.TRAY_METALS.map((m) => <option key={m} value={m}>{M.metalName(m)}</option>)}</select></label>
      <label>Salt solution<select value={salt} onChange={(e) => setSalt(e.target.value)}>{M.TRAY_SALTS.map((s) => <option key={s.metal} value={s.metal}>{M.saltLabel(s.metal, s.anion).name}</option>)}</select></label>
      <label>Leave for 20 minutes<button type="button" className="ml-action" disabled={metal === salt} onClick={() => drop(metal, salt)}>{metal === salt ? 'Same metal: choose another' : 'Put the strip in'}</button></label>
    </div>
    <Stage label={`${M.metalName(metal)} strip in ${label.name}. ${dropped && p >= 1 ? (result ? `Displacement: ${result.equation}` : 'No reaction') : 'Not yet placed'}. ${reactionsSeen} displacements seen.`}>
      {M.TRAY_SALTS.map((s, c) => <text key={s.metal} x={gx + c * cell + cell / 2} y={gy - 12} textAnchor="middle" className="ml-small">{P(M.saltLabel(s.metal, s.anion).formula)}</text>)}
      <text x={gx + 2.5 * cell} y="40" textAnchor="middle" className="ml-muted">salt solutions</text>
      {M.TRAY_METALS.map((m, r) => <g key={m}>
        <text x={gx - 12} y={gy + r * cell + cell / 2 + 5} textAnchor="end" className="ml-text">{m}</text>
        {M.TRAY_SALTS.map((s, c) => {
          const cx = gx + c * cell + cell / 2;
          const cy = gy + r * cell + cell / 2;
          if (m === s.metal) return <g key={s.metal}><circle cx={cx} cy={cy} r="22" fill="#e4e1d7" /><text x={cx} y={cy + 5} textAnchor="middle" className="ml-muted">—</text></g>;
          const key = `${m}-${s.metal}`;
          const isDone = done[key];
          const reacts = M.canDisplace(m, s.metal);
          const current = m === metal && s.metal === salt;
          const f = isDone ? (current ? p : 1) : 0;
          return <g key={s.metal} {...hitProps(() => drop(m, s.metal), `${M.metalName(m)} strip in ${M.saltLabel(s.metal, s.anion).name}${isDone ? (reacts ? ': displacement' : ': no reaction') : ''}`)}>
            <circle cx={cx} cy={cy} r="24" fill={reacts ? mix(s.colour, M.SOLUTION_COLOUR[m], f) : s.colour} stroke={current ? GREEN : '#a9a597'} strokeWidth={current ? 3 : 1.5} />
            {isDone && <rect x={cx - 3} y={cy - 18} width="6" height="30" rx="2" fill={reacts && f > 0.4 ? M.DEPOSIT_COLOUR[s.metal] : WATER_COLOURS[m]} />}
            {isDone && f >= 1 && <text x={cx + 14} y={cy + 20} className="ml-mark" fill={reacts ? DGREEN : '#a3542a'}>{reacts ? '✓' : '✗'}</text>}
          </g>;
        })}
      </g>)}
      <text x={gx - 12} y={gy - 12} textAnchor="end" className="ml-muted">strip</text>

      <TestTube x={500} top={60} bottom={330} width={64} fill={tubeColour} level={130}>
        {dropped && <g>
          <rect x="492" y={40 + (1 - Math.min(1, p * 3)) * -60} width="16" height="270" rx="3" fill={WATER_COLOURS[metal]} stroke="#5e656b" />
          {result && Array.from({ length: 16 }, (_, i) => <circle key={i} cx={490 + (i % 2) * 20} cy={140 + i * 10} r={4 + (i % 3)} fill={M.DEPOSIT_COLOUR[salt]} opacity={clamp01((p - 0.3) / 0.6)} />)}
        </g>}
      </TestTube>
      <text x="500" y="360" textAnchor="middle" className="ml-small">{dropped ? (p >= 1 ? 'after 20 minutes' : 'reacting…') : 'test tube'}</text>

      <g>
        <text x="610" y="34" className="ml-small">Table 3.2 · activity series</text>
        {M.REACTIVITY_SERIES.map((entry, i) => {
          const y = 52 + i * 24.5;
          const isMetal = entry.symbol === metal;
          const isSalt = entry.symbol === salt;
          return <g key={entry.symbol}>
            <rect x="606" y={y} width="150" height="21" rx="4" fill={isMetal ? '#dcebe0' : isSalt ? '#f5e6d3' : 'transparent'} stroke={isMetal ? GREEN : isSalt ? WARM : 'none'} />
            <text x="614" y={y + 15} className="ml-small" fontWeight="700">{entry.symbol === 'H' ? '[H]' : entry.symbol}</text>
            <text x="648" y={y + 15} className="ml-small">{entry.symbol === 'H' ? '[Hydrogen]' : entry.name}</text>
          </g>;
        })}
        <path d="M776 58 V362" stroke={MUTED} strokeWidth="2" markerEnd="url(#ml-arrow)" />
        <text x="792" y="210" transform="rotate(90 792 210)" textAnchor="middle" className="ml-small">reactivity decreases</text>
        <defs><marker id="ml-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill={MUTED} /></marker></defs>
      </g>
      <text x="30" y="395" className="ml-formula">{dropped && p >= 1 ? (result ? P(result.equation) : `No reaction: ${M.metalName(metal).toLowerCase()} is less reactive than ${M.metalName(salt).toLowerCase()}`) : ' '}</text>
    </Stage>
    <div className="optics-results">
      <Result label="Observation" value={!dropped ? 'Put the strip in' : p < 1 ? 'Wait…' : result ? `${M.metalName(salt)} coats the strip; solution becomes ${result.productSaltName}` : 'Nothing changes'} />
      <Result label="More reactive" value={M.canDisplace(metal, salt) ? M.metalName(metal) : M.metalName(salt)} />
      <Result label="Displacements found" value={`${reactionsSeen} of 10`} />
    </div>
    <p className="optics-explanation">{metal === 'Fe' && salt === 'Cu' ? 'Iron displaces copper: the blue colour of copper sulphate fades and a brown coat of copper forms on the iron nail.' : metal === 'Cu' && salt === 'Fe' ? 'Copper is less reactive than iron, so the copper wire does not change in iron sulphate solution.' : 'If metal A displaces metal B from its solution, A is more reactive than B. Fill the tray to rank all five metals.'}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 6: ionic bonding by dragging electrons                          */
/* ------------------------------------------------------------------ */

const SHELL_R = [22, 42, 62];
const SUP = { '+': '⁺', '-': '⁻', 2: '²' };
function ionLabel(symbol, charge) { const n = Math.abs(charge); return `${symbol}${n > 1 ? SUP[n] : ''}${charge > 0 ? SUP['+'] : SUP['-']}`; }

function buildAtoms(pair) {
  const f = M.ionicFormula(pair.metal, pair.nonmetal);
  const list = [];
  if (f.metalCount === 1 && f.nonmetalCount === 1) list.push(pair.metal, pair.nonmetal);
  else if (f.nonmetalCount === 2) list.push(pair.nonmetal, pair.metal, pair.nonmetal);
  else list.push(pair.metal, pair.nonmetal, pair.metal);
  const xs = list.length === 2 ? [270, 570] : [150, 420, 690];
  return list.map((symbol, i) => ({ symbol, x: xs[i], y: 200, metal: symbol === pair.metal, shells: M.shells(M.ATOMIC_NUMBER[symbol]) }));
}

function IonicMode() {
  const [pairId, setPairId] = useState('NaCl');
  const pair = M.IONIC_PAIRS.find((x) => x.id === pairId);
  const atoms = useMemo(() => buildAtoms(pair), [pair]);
  const [moves, setMoves] = useState([]);
  const [drag, setDrag] = useState(null);
  const [moveKey, setMoveKey] = useState(0);
  const [hint, setHint] = useState('');
  const svgRef = useRef(null);
  const suppressClick = useRef(false);
  const p = useTween(moveKey, 650);
  const formula = M.ionicFormula(pair.metal, pair.nonmetal);
  const need = M.electronsToTransfer(pair.nonmetal);

  const metalElectrons = [];
  atoms.forEach((atom, ai) => {
    if (!atom.metal) return;
    const v = atom.shells[atom.shells.length - 1];
    const targets = atoms.map((a, i) => ({ a, i })).filter((o) => !o.a.metal).sort((m, n) => Math.abs(m.a.x - atom.x) - Math.abs(n.a.x - atom.x));
    for (let e = 0; e < v; e += 1) {
      const target = v === 2 && targets.length > 1 ? targets[e % targets.length] : targets[0];
      const angle = target.a.x > atom.x ? 0 : Math.PI;
      const spread = v === 2 && targets.length === 1 ? (e === 0 ? -0.45 : 0.45) : 0;
      metalElectrons.push({ id: `${ai}-${e}`, atom: ai, x: atom.x + Math.cos(angle + spread) * SHELL_R[atom.shells.length - 1], y: atom.y + Math.sin(angle + spread) * SHELL_R[atom.shells.length - 1], target: target.i });
    }
  });
  const moved = new Set(moves.map((m) => m.id));
  const received = (ai) => moves.filter((m) => m.to === ai).length;
  const lost = (ai) => moves.filter((m) => m.atom === ai).length;
  const complete = moves.length === formula.electrons;

  function slotOf(ai, k) {
    const atom = atoms[ai];
    const own = atom.shells[atom.shells.length - 1];
    const index = own + k;
    const angle = (index / 8) * Math.PI * 2 + Math.PI / 8 + (atom.x < 420 ? 0 : Math.PI);
    const r = SHELL_R[atom.shells.length - 1];
    return { x: atom.x + Math.cos(angle) * r, y: atom.y + Math.sin(angle) * r };
  }
  function transfer(electron, toIndex) {
    if (moved.has(electron.id)) return;
    const to = toIndex ?? electron.target;
    if (received(to) >= need) { setHint(`${atoms[to].symbol} already has a complete octet.`); return; }
    setMoves((m) => [...m, { id: electron.id, atom: electron.atom, to, from: { x: electron.x, y: electron.y }, slot: received(to) }]);
    setMoveKey((k) => k + 1);
    setHint('');
  }
  function nextElectron() {
    const electron = metalElectrons.find((e) => !moved.has(e.id));
    if (!electron) return;
    const to = received(electron.target) < need ? electron.target : atoms.findIndex((a, i) => !a.metal && received(i) < need);
    transfer(electron, to);
  }
  function toSvg(event) {
    const svg = svgRef.current;
    const point = svg.createSVGPoint();
    point.x = event.clientX; point.y = event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  }
  function onPointerDown(event, electron) {
    event.preventDefault();
    svgRef.current.setPointerCapture?.(event.pointerId);
    const pt = toSvg(event);
    setDrag({ electron, x: pt.x, y: pt.y, startX: pt.x, startY: pt.y });
  }
  function onPointerMove(event) { if (drag) { const pt = toSvg(event); setDrag((d) => d && { ...d, x: pt.x, y: pt.y }); } }
  function onPointerUp() {
    if (!drag) return;
    const movedFar = Math.hypot(drag.x - drag.startX, drag.y - drag.startY) > 8;
    if (!movedFar) { setDrag(null); return; }
    suppressClick.current = true;
    const target = atoms.findIndex((a) => !a.metal && Math.hypot(a.x - drag.x, a.y - drag.y) < 95);
    if (target >= 0) transfer(drag.electron, target); else setHint('Drop the electron on a non-metal atom.');
    setDrag(null);
  }
  function choosePair(id) { setPairId(id); setMoves([]); setHint(''); }

  const last = moves[moves.length - 1];
  return <>
    <Heading title="Electron transfer: forming ions" hint="Drag each outer electron of the metal atom to the non-metal atom (or use the button)." formula={`${pair.metal} → ${ionLabel(pair.metal, M.electronsToTransfer(pair.metal))} + ${M.electronsToTransfer(pair.metal)}e⁻ ;  ${pair.nonmetal} + ${need}e⁻ → ${ionLabel(pair.nonmetal, -need)}`} />
    <ChoiceRow label="Compound" value={pairId} onChange={choosePair} options={M.IONIC_PAIRS.map((x) => ({ value: x.id, label: `${x.name} (${P(x.id)})` }))} />
    <div className="circuit-parts ml-row">
      <button type="button" onClick={nextElectron} disabled={complete}>Transfer next electron</button>
      <button type="button" onClick={() => setMoves([])} disabled={!moves.length}>Undo all transfers</button>
    </div>
    <Stage svgRef={svgRef} label={`${pair.name}. ${moves.length} of ${formula.electrons} electrons transferred.${complete ? ` Ions formed: ${atoms.map((a) => (a.metal ? ionLabel(a.symbol, M.electronsToTransfer(a.symbol)) : ionLabel(a.symbol, -need))).join(', ')}.` : ''}`} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => setDrag(null)}>
      {complete && atoms.slice(1).map((a, i) => <g key={i}><line x1={atoms[i].x + 40} y1="320" x2={a.x - 40} y2="320" stroke={TEAL} strokeWidth="2" strokeDasharray="6 5" /><text x={(atoms[i].x + a.x) / 2} y="342" textAnchor="middle" className="ml-small">attraction</text></g>)}
      {atoms.map((atom, ai) => {
        const isIon = atom.metal ? lost(ai) === atom.shells[atom.shells.length - 1] : received(ai) === need;
        const outer = atom.shells.length - 1;
        const charge = atom.metal ? lost(ai) : -received(ai);
        const config = M.ionConfiguration(atom.symbol, -charge);
        return <g key={ai}>
          {atom.shells.map((count, si) => {
            const r = SHELL_R[si];
            const empty = atom.metal && si === outer && isIon;
            return <g key={si}>
              <circle cx={atom.x} cy={atom.y} r={r} fill="none" stroke={empty ? '#c3c0b6' : '#8f9a9f'} strokeWidth="1.5" strokeDasharray={empty ? '4 5' : undefined} />
              {(atom.metal && si === outer) || (!atom.metal && si === outer) ? null : Array.from({ length: count }, (_, k) => {
                const angle = (k / count) * Math.PI * 2 + Math.PI / 4;
                return <circle key={k} cx={atom.x + Math.cos(angle) * r} cy={atom.y + Math.sin(angle) * r} r="4" fill={INK} />;
              })}
              {!atom.metal && si === outer && Array.from({ length: count }, (_, k) => { const s = slotOf(ai, k - count); return <circle key={k} cx={s.x} cy={s.y} r="4.5" fill={INK} />; })}
            </g>;
          })}
          <circle cx={atom.x} cy={atom.y} r="15" fill={atom.metal ? '#dcebe0' : '#f5e6d3'} stroke={atom.metal ? GREEN : WARM} />
          <text x={atom.x} y={atom.y + 5} textAnchor="middle" className="ml-text">{atom.symbol}</text>
          <text x={atom.x} y={atom.y - 82} textAnchor="middle" className="ml-text" fill={charge ? (charge > 0 ? DGREEN : '#8a4a24') : INK}>{charge === 0 ? atom.symbol : ionLabel(atom.symbol, charge)}</text>
          <text x={atom.x} y={atom.y + 95} textAnchor="middle" className="ml-small">{charge === 0 ? M.shells(M.ATOMIC_NUMBER[atom.symbol]).join(',') : config}</text>
        </g>;
      })}
      {moves.map((m, i) => {
        const slot = slotOf(m.to, m.slot);
        const anim = m === last && p < 1;
        const x = anim ? m.from.x + (slot.x - m.from.x) * p : slot.x;
        const y = anim ? m.from.y + (slot.y - m.from.y) * p - Math.sin(p * Math.PI) * 40 : slot.y;
        return <circle key={i} cx={x} cy={y} r="6" fill={WARM} stroke="#7a4a1c" />;
      })}
      {metalElectrons.filter((e) => !moved.has(e.id)).map((e) => {
        const dragging = drag?.electron.id === e.id;
        return <circle key={e.id} cx={dragging ? drag.x : e.x} cy={dragging ? drag.y : e.y} r="8" fill={WARM} stroke="#7a4a1c" strokeWidth="2"
          onPointerDown={(event) => onPointerDown(event, e)} {...hitProps(() => { if (suppressClick.current) { suppressClick.current = false; return; } transfer(e); }, `Outer electron of ${atoms[e.atom].symbol}; press Enter to transfer it`)} className="ml-hit ml-electron" />;
      })}
      <text x="30" y="385" className="ml-formula">{complete ? `${atoms.filter((a) => a.metal).length > 1 ? '2' : ''}${pair.metal} + ${atoms.filter((a) => !a.metal).length > 1 ? '2' : ''}${pair.nonmetal} → ${P(pair.id)} (${pair.name.toLowerCase()})` : hint || 'Orange dots: electrons that move'}</text>
    </Stage>
    <div className="optics-results">
      <Result label="Electrons transferred" value={`${moves.length} of ${formula.electrons}`} />
      <Result label={pair.metal} value={`${M.shells(M.ATOMIC_NUMBER[pair.metal]).join(',')} → ${M.ionConfiguration(pair.metal, -M.electronsToTransfer(pair.metal))} (${ionLabel(pair.metal, M.electronsToTransfer(pair.metal))})`} />
      <Result label={pair.nonmetal} value={`${M.shells(M.ATOMIC_NUMBER[pair.nonmetal]).join(',')} → ${M.ionConfiguration(pair.nonmetal, need)} (${ionLabel(pair.nonmetal, -need)})`} />
    </div>
    <p className="optics-explanation">{complete ? `Every ion now has a complete outer shell. The oppositely charged ions are held by strong electrostatic forces of attraction; ${pair.name.toLowerCase()} is an aggregate of ions, not molecules.` : `${pair.metal} loses ${M.electronsToTransfer(pair.metal)} electron${M.electronsToTransfer(pair.metal) > 1 ? 's' : ''} to reach an octet; ${pair.nonmetal} gains ${need}. Compounds formed by this transfer are ionic (electrovalent) compounds.`}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 7: properties of ionic compounds                                */
/* ------------------------------------------------------------------ */

function IonicPropsMode({ paused }) {
  const [compound, setCompound] = useState('NaCl');
  const [medium, setMedium] = useState('none');
  const [temperature, setTemperature] = useState(300);
  const [switchOn, setSwitchOn] = useState(true);
  const [crushKey, setCrushKey] = useState(0);
  const data = M.IONIC_COMPOUNDS[compound];
  const maxT = Math.min(data.mp + 300, data.bp - 20);
  const temp = medium === 'none' ? Math.min(temperature, maxT) : 300;
  const state = M.ionicState(compound, temp, medium);
  const conducts = M.ionicConducts(compound, temp, medium, switchOn);
  const t = useClock(!paused, 2);
  const crush = useTween(crushKey, 900);
  const crushed = crushKey > 0 && state.phase === 'solid';
  const liquidColour = medium === 'water' ? '#dcecf2' : medium === 'kerosene' ? '#f3e9c4' : state.phase === 'molten' ? '#f3c98b' : 'none';

  const ions = [];
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      const positive = (r + c) % 2 === 0;
      const i = r * 6 + c;
      const latticeX = 314 + c * 22;
      const latticeY = 318 - r * 22;
      let x = latticeX;
      let y = latticeY;
      if (state.ionsFree) {
        const left = 262;
        const width = 196;
        const wanderX = Math.sin(t * 0.9 + i * 1.7) * 18;
        const drift = switchOn ? (positive ? -1 : 1) * t * 22 : 0;
        x = left + ((((c * 34 + i * 7 + drift + wanderX) % width) + width) % width);
        y = (medium === 'water' ? 190 : 250) + ((i * 37) % (medium === 'water' ? 140 : 80)) + Math.cos(t * 1.1 + i) * 8;
      } else {
        const amp = medium === 'none' ? 0.6 + 3 * (temp / data.mp) : 0.6;
        x += Math.sin(t * 25 + i) * amp;
        y += Math.cos(t * 23 + i * 2) * amp;
        if (crushed) { const chunk = c < 2 ? -1 : c < 4 ? 0 : 1; x += chunk * 26 * crush; y += (chunk === 0 ? 10 : -4) * crush; }
      }
      ions.push(<g key={i}><circle cx={x} cy={y} r={positive ? 7 : 9.5} fill={positive ? '#cfe5e6' : '#f2d9c6'} stroke={positive ? TEAL : WARM} /><text x={x} y={y + 4} textAnchor="middle" className="ml-ion">{positive ? '+' : '−'}</text></g>);
    }
  }
  const barScale = 240 / 3200;
  return <>
    <Heading title="Properties of ionic compounds" hint="Heat a salt until it melts, or dissolve it. Close the switch and watch the bulb." formula="Ions must be free to move to conduct" />
    <ChoiceRow label="Compound" value={compound} onChange={(c) => { setCompound(c); setCrushKey(0); }} options={Object.keys(M.IONIC_COMPOUNDS).map((c) => ({ value: c, label: P(c) }))} />
    <ChoiceRow label="Sample is" value={medium} onChange={(m) => { setMedium(m); setCrushKey(0); }} options={[{ value: 'none', label: 'Heated alone' }, { value: 'water', label: 'In water' }, { value: 'kerosene', label: 'In kerosene' }]} />
    <div className="optics-controls">
      <RangeControl label="Temperature" value={temp} display={`${Math.round(temp)} K`} min={300} max={maxT} step={10} onChange={setTemperature} disabled={medium !== 'none'} />
      <label>Circuit<button type="button" className={`ml-action ${switchOn ? 'active' : ''}`} aria-pressed={switchOn} onClick={() => setSwitchOn((v) => !v)}>{switchOn ? 'Switch closed' : 'Switch open'}</button></label>
      <label>Brittleness<button type="button" className="ml-action" disabled={state.phase !== 'solid'} onClick={() => setCrushKey((k) => k + 1)}>Press the crystal</button></label>
    </div>
    <Stage label={`${compound} ${state.phase} at ${Math.round(temp)} kelvin. Bulb ${conducts ? 'glows' : 'is off'}.`}>
      {medium === 'none' && [300, 360, 420].map((fx, k) => { const size = 0.3 + 0.7 * ((temp - 300) / (maxT - 300)); return <path key={k} d={`M${fx - 12} 398 Q${fx + Math.sin(t * 15 + k) * 3} ${398 - 44 * size} ${fx + 12} 398 Z`} fill="#6c8fd6" opacity=".85" />; })}
      <path d="M250 150 V350 H470 V150" fill="#eef4f5" stroke="#8c9aa0" strokeWidth="2.5" />
      {liquidColour !== 'none' && <rect x="252" y={medium === 'water' ? 180 : medium === 'kerosene' ? 200 : 240} width="216" height={medium === 'water' ? 168 : medium === 'kerosene' ? 148 : 108} fill={liquidColour} />}
      {ions}
      <rect x="276" y="110" width="10" height="210" fill="#4f565c" /><rect x="434" y="110" width="10" height="210" fill="#4f565c" />
      <text x="281" y="104" textAnchor="middle" className="ml-text">−</text><text x="439" y="104" textAnchor="middle" className="ml-text">+</text>
      <path d="M281 110 V60 H298 M322 60 H340 M380 60 H402 M416 60 H439 V110" fill="none" stroke="#6a7379" strokeWidth="3" />
      <circle cx="298" cy="60" r="3" fill={INK} /><circle cx="322" cy="60" r="3" fill={INK} />
      <line x1="298" y1="60" x2={switchOn ? 322 : 318} y2={switchOn ? 60 : 44} stroke={INK} strokeWidth="3" />
      <line x1="402" y1="46" x2="402" y2="74" stroke={INK} strokeWidth="4" /><line x1="416" y1="52" x2="416" y2="68" stroke={INK} strokeWidth="4" />
      <text x="310" y="30" textAnchor="middle" className="ml-small">switch</text><text x="409" y="30" textAnchor="middle" className="ml-small">cells</text>
      <circle cx="360" cy="60" r={conducts ? 44 : 0} fill="#ffd45a" opacity=".45" />
      <circle cx="360" cy="60" r="20" fill={conducts ? '#ffe27a' : '#f3f1e8'} stroke="#8c9aa0" strokeWidth="2" />
      <text x="40" y="40" className="ml-text">{P(compound)} · {state.phase}</text>
      <text x="40" y="64" className="ml-muted">{conducts ? 'ions move to opposite electrodes' : state.ionsFree ? 'switch is open' : 'ions are locked in place'}</text>
      <g>
        <text x="540" y="140" className="ml-small">Melting points (Table 3.4)</text>
        {Object.entries(M.IONIC_COMPOUNDS).map(([name, d], i) => <g key={name}>
          <text x="540" y={168 + i * 34} className="ml-small" fontWeight={name === compound ? 700 : 400}>{P(name)}</text>
          <rect x="590" y={156 + i * 34} width={d.mp * barScale} height="14" rx="3" fill={name === compound ? WARM : '#d8c6ad'} />
          <text x={596 + d.mp * barScale} y={168 + i * 34} className="ml-small">{d.mp} K</text>
        </g>)}
        {medium === 'none' && <><line x1={590 + temp * barScale} y1="148" x2={590 + temp * barScale} y2="330" stroke="#c8443b" strokeWidth="2" /><text x={590 + temp * barScale} y="346" textAnchor="middle" className="ml-small" fill="#c8443b">{Math.round(temp)} K</text></>}
      </g>
    </Stage>
    <div className="optics-results">
      <Result label="State" value={state.phase} />
      <Result label="Bulb" value={conducts ? 'Glows: conducts' : 'Off: no conduction'} />
      <Result label="Melting / boiling point" value={`${data.mp} K / ${data.bp} K`} />
    </div>
    <p className="optics-explanation">{medium === 'kerosene' ? 'Ionic compounds are generally insoluble in kerosene and petrol, so the crystal stays whole and no ions are free.' : state.phase === 'solid' ? (crushed ? 'Ionic solids are hard but brittle: pressure breaks the crystal into pieces. Ions cannot move in the rigid solid, so it does not conduct.' : 'In the solid, ions are held in a rigid structure. A lot of energy is needed to break the strong attraction, so the melting point is high.') : state.phase === 'molten' ? 'In the molten state the heat overcomes the attraction between ions, so they move freely and carry the current.' : 'In water the ionic compound dissolves; the ions move to the opposite electrodes and the solution conducts.'}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 8: extraction flowchart                                         */
/* ------------------------------------------------------------------ */

const FLOW_NODES = {
  ore: { x: 515, y: 34, w: 210, label: 'Ore' },
  enrich: { x: 515, y: 86, w: 210, label: 'Enrichment of ore' },
  convert: { x: 515, y: 142, w: 210, label: 'Roasting or calcination' },
  oxide: { x: 515, y: 194, w: 210, label: 'Metal oxide' },
  reduce: { x: 515, y: 246, w: 210, label: 'Reduction to metal' },
  electrolysis: { x: 300, y: 194, w: 176, label: 'Electrolysis of', label2: 'molten compound' },
  heat: { x: 728, y: 194, w: 160, label: 'Sulphide heated', label2: 'in air alone' },
  refine: { x: 515, y: 302, w: 210, label: 'Refining' },
  pure: { x: 515, y: 362, w: 210, label: 'Pure metal' },
};
const FLOW_EDGES = [
  ['ore', 'enrich', 'M515 51 V69'],
  ['enrich', 'convert', 'M515 103 V125'],
  ['convert', 'oxide', 'M515 159 V177'],
  ['enrich', 'oxide', 'M410 92 H392 V180 H410'],
  ['oxide', 'reduce', 'M515 211 V229'],
  ['reduce', 'refine', 'M515 263 V285'],
  ['refine', 'pure', 'M515 319 V345'],
  ['enrich', 'electrolysis', 'M410 80 H300 V172'],
  ['electrolysis', 'pure', 'M300 216 V362 H410'],
  ['enrich', 'heat', 'M620 86 H728 V172'],
  ['heat', 'refine', 'M728 216 V302 H620'],
  ['enrich', 'refine', 'M620 96 H822 V310 H620'],
];
const BAND_INFO = { high: { colour: '#e8dcef', label: 'Electrolysis' }, middle: { colour: '#f5e6d3', label: 'Carbon' }, low: { colour: '#dcebe0', label: 'Heat' }, native: { colour: '#f3edc9', label: 'Free' } };

function ExtractionMode({ topicId }) {
  const initial = { 'occurrence-metals': 'Au', 'extraction-low-activity-metals': 'Hg', 'extraction-middle-activity-metals': 'Zn', 'extraction-high-activity-metals': 'Na' }[topicId] || 'Zn';
  const [metal, setMetal] = useState(initial);
  const [option, setOption] = useState('sulphide');
  const [ironOption, setIronOption] = useState('carbon');
  const [step, setStep] = useState(0);
  const [stepKey, setStepKey] = useState(0);
  const pulse = useTween(stepKey, 700);
  const route = M.extractionRoute(metal, metal === 'Fe' ? ironOption : option);
  const current = route.steps[step];
  const visited = new Set(route.steps.slice(0, step + 1).map((s) => s.node));
  const onRoute = new Set(route.steps.map((s) => s.node));
  const edgeOn = (a, b) => route.steps.some((s, i) => i > 0 && route.steps[i - 1].node === a && s.node === b);
  function choose(m) { setMetal(m); setStep(0); setStepKey((k) => k + 1); }
  function next() { setStep((s) => Math.min(route.steps.length - 1, s + 1)); setStepKey((k) => k + 1); }
  const title = { 'occurrence-metals': 'Where metals come from', 'extraction-low-activity-metals': 'Metals low in the activity series', 'extraction-middle-activity-metals': 'Metals in the middle of the series', 'extraction-high-activity-metals': 'Metals at the top of the series' }[topicId] || 'Extraction of metals';
  return <>
    <Heading title={title} hint="Pick a metal on the activity series. Its reactivity decides the route; step through it." formula="Reactivity decides the method of extraction" />
    <div className="circuit-parts ml-row">
      <button type="button" onClick={next} disabled={step >= route.steps.length - 1}>Next step</button>
      <button type="button" onClick={() => { setStep(0); setStepKey((k) => k + 1); }} disabled={step === 0}>Back to ore</button>
      {metal === 'Zn' && <><button type="button" className={option === 'sulphide' ? 'active' : ''} aria-pressed={option === 'sulphide'} onClick={() => { setOption('sulphide'); setStep(0); }}>Sulphide ore (ZnS)</button><button type="button" className={option === 'carbonate' ? 'active' : ''} aria-pressed={option === 'carbonate'} onClick={() => { setOption('carbonate'); setStep(0); }}>Carbonate ore (ZnCO₃)</button></>}
      {metal === 'Fe' && <><button type="button" className={ironOption === 'carbon' ? 'active' : ''} aria-pressed={ironOption === 'carbon'} onClick={() => { setIronOption('carbon'); setStep(0); }}>Reduce with carbon</button><button type="button" className={ironOption === 'aluminium' ? 'active' : ''} aria-pressed={ironOption === 'aluminium'} onClick={() => { setIronOption('aluminium'); setStep(0); }}>Thermit (aluminium)</button></>}
    </div>
    <Stage label={`${M.metalName(metal)}: found ${route.found}. Step ${step + 1} of ${route.steps.length}: ${current.title}.`}>
      {M.EXTRACTION_METALS.map((s, i) => {
        const y = 26 + i * 29;
        const band = M.extractionBand(s);
        const selected = s === metal;
        return <g key={s} {...hitProps(() => choose(s), `${M.metalName(s)}, ${BAND_INFO[band].label}`, selected)}>
          <rect x="22" y={y} width="150" height="26" rx="4" fill={selected ? '#ffffff' : BAND_INFO[band].colour} stroke={selected ? DGREEN : 'none'} strokeWidth="2.5" />
          <text x="32" y={y + 18} className="ml-small" fontWeight="700">{s}</text>
          <text x="64" y={y + 18} className="ml-small">{M.metalName(s)}</text>
        </g>;
      })}
      {Object.entries({ high: ['K', 'Al'], middle: ['Zn', 'Pb'], low: ['Cu', 'Hg'], native: ['Ag', 'Au'] }).map(([band, [a, b]]) => {
        const y1 = 26 + M.EXTRACTION_METALS.indexOf(a) * 29;
        const y2 = 26 + M.EXTRACTION_METALS.indexOf(b) * 29 + 26;
        return <g key={band}><path d={`M178 ${y1 + 2} h6 V${y2 - 2} h-6`} fill="none" stroke={MUTED} /><text x="196" y={(y1 + y2) / 2} transform={`rotate(-90 196 ${(y1 + y2) / 2})`} textAnchor="middle" className="ml-small">{BAND_INFO[band].label}</text></g>;
      })}
      {FLOW_EDGES.map(([a, b, d]) => {
        const on = edgeOn(a, b);
        if (!on && ((a === 'enrich' && b === 'oxide') || (a === 'enrich' && b === 'refine'))) return null;
        return <path key={`${a}-${b}`} d={d} fill="none" stroke={on ? DGREEN : '#c7c3b8'} strokeWidth={on ? 3 : 1.5} strokeDasharray={on && !(visited.has(a) && visited.has(b)) ? '6 5' : undefined} />;
      })}
      {Object.entries(FLOW_NODES).map(([id, node]) => {
        const isCurrent = current.node === id;
        const done = visited.has(id);
        const h = node.label2 ? 44 : 34;
        const label = id === 'ore' ? `${M.metalName(metal)} ore` : id === 'pure' ? `Pure ${M.metalName(metal).toLowerCase()}` : node.label;
        return <g key={id} opacity={onRoute.has(id) ? 1 : 0.32}>
          <rect x={node.x - node.w / 2} y={node.y - h / 2} width={node.w} height={h} rx="8" fill={isCurrent ? '#dcebe0' : done ? '#f1f6f1' : PAPER} stroke={onRoute.has(id) ? DGREEN : '#c7c3b8'} strokeWidth={isCurrent ? 2 + (1 - pulse) * 3 : 1.5} />
          <text x={node.x} y={node.y + (node.label2 ? -3 : 5)} textAnchor="middle" className="ml-small" fontWeight={isCurrent ? 700 : 500}>{label}</text>
          {node.label2 && <text x={node.x} y={node.y + 14} textAnchor="middle" className="ml-small" fontWeight={isCurrent ? 700 : 500}>{node.label2}</text>}
        </g>;
      })}
      {route.band === 'native' && <text x="815" y="330" textAnchor="end" className="ml-small">found free: no reduction</text>}
    </Stage>
    <div className="optics-results">
      <Result label="Found in nature" value={route.found} />
      <Result label={`Step ${step + 1} of ${route.steps.length}`} value={P(current.title)} />
      <Result label="Reaction" value={current.equations.length ? current.equations.map((e) => P(e)).join(' ;  ') : '—'} />
    </div>
    <p className="optics-explanation">{route.band === 'high' ? 'Metals at the top are so reactive that carbon cannot reduce their oxides: they have more affinity for oxygen than carbon. They are obtained by electrolytic reduction; the metal is deposited at the cathode.' : route.band === 'middle' ? (metal === 'Fe' && ironOption === 'aluminium' ? 'Aluminium is more reactive than iron, so it displaces iron from its oxide. So much heat is given out that iron is produced molten: this thermit reaction joins railway tracks.' : 'Sulphide and carbonate ores are first converted to oxides (roasting in excess air, calcination in limited air), because it is easier to get a metal from its oxide. The oxide is then reduced, for example with carbon.') : route.band === 'low' ? 'Metals low in the activity series are very unreactive, so heating alone reduces their compounds to the metal.' : 'Gold and silver are the least reactive and are often found in the free state.'}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 9: enrichment of ores                                           */
/* ------------------------------------------------------------------ */

function EnrichmentMode({ paused }) {
  const [bed, setBed] = useState(() => M.makeOreBed(60));
  const [previous, setPrevious] = useState(null);
  const [flow, setFlow] = useState(50);
  const [washKey, setWashKey] = useState(0);
  const p = useTween(washKey, 1600);
  const t = useClock(!paused, 0);
  const purity = M.orePurity(bed);
  const start = M.orePurity(M.makeOreBed(60));
  function wash() { setPrevious(bed); setBed((b) => M.washOre(b, flow / 100)); setWashKey((k) => k + 1); }
  function fresh() { setBed(M.makeOreBed(60)); setPrevious(null); setWashKey(0); }
  const slope = (x) => 230 + (x - 100) * 0.12;
  let tankCount = 0;
  return <>
    <Heading title="Enrichment of ores" hint="Set the water flow and wash the mined ore. Light gangue is carried away; heavy ore stays." formula="Ore − gangue (soil, sand) → enriched ore" />
    <div className="optics-controls">
      <RangeControl label="Water flow" value={flow} display={`${flow}%`} min={0} max={100} step={5} onChange={setFlow} />
      <label>Wash the ore<button type="button" className="ml-action" onClick={wash}>Wash with water</button></label>
      <label>Start again<button type="button" className="ml-action" onClick={fresh}>Fresh mined ore</button></label>
    </div>
    <Stage label={`Ore bed with water flow ${flow} percent. Ore is ${(purity.purity * 100).toFixed(0)} percent of what remains; ${(purity.oreKept * 100).toFixed(0)} percent of the ore kept.`}>
      <path d={`M100 ${slope(100)} L680 ${slope(680)} L680 ${slope(680) + 24} L100 ${slope(100) + 24} Z`} fill="#b9b1a1" stroke="#8d8576" />
      <path d={`M100 ${slope(100) - 6 - flow * 0.35} L680 ${slope(680) - 6 - flow * 0.35} L680 ${slope(680)} L100 ${slope(100)} Z`} fill="#8fc3d6" opacity={0.15 + flow / 250} />
      {flow > 0 && Array.from({ length: 8 }, (_, i) => { const x = 110 + ((t * (40 + flow * 2) + i * 72) % 560); return <line key={i} x1={x} y1={slope(x) - 4 - flow * 0.2} x2={x + 22} y2={slope(x + 22) - 4 - flow * 0.2} stroke="#ffffff" strokeWidth="2" opacity=".8" />; })}
      <rect x="700" y="300" width="120" height="70" fill="none" stroke="#8c9aa0" strokeWidth="2.5" />
      <text x="760" y="390" textAnchor="middle" className="ml-small">washed away</text>
      {bed.map((particle) => {
        const wasWashed = previous && !previous[particle.id].washed && particle.washed;
        const r = particle.ore ? 7 : 4.5;
        const fill = particle.ore ? '#5b4a3f' : particle.id % 2 ? '#e0c68e' : '#b08a5a';
        const baseX = 150 + particle.x * 470;
        const baseY = slope(baseX) - 4 - particle.y * 16;
        if (particle.washed && !(wasWashed && p < 1)) {
          const n = tankCount; tankCount += 1;
          return <circle key={particle.id} cx={712 + (n % 16) * 6.5} cy={362 - Math.floor(n / 16) * 7} r={particle.ore ? 4 : 2.6} fill={fill} />;
        }
        const x = wasWashed ? baseX + (760 - baseX) * p : baseX;
        const y = wasWashed ? baseY + (330 - baseY) * p * p : baseY;
        return <circle key={particle.id} cx={x} cy={y} r={r} fill={fill} stroke="#3e352e" strokeWidth=".6" />;
      })}
      <g>
        <text x="40" y="44" className="ml-text">Ore in what remains</text>
        <rect x="40" y="56" width="300" height="18" rx="4" fill="#e4e1d7" />
        <rect x="40" y="56" width={300 * purity.purity} height="18" rx="4" fill={GREEN} />
        <text x="350" y="70" className="ml-text">{(purity.purity * 100).toFixed(0)}%</text>
        <text x="40" y="100" className="ml-text">Ore kept</text>
        <rect x="40" y="110" width="300" height="18" rx="4" fill="#e4e1d7" />
        <rect x="40" y="110" width={300 * purity.oreKept} height="18" rx="4" fill={purity.oreKept < 1 ? WARM : GREEN} />
        <text x="350" y="124" className="ml-text">{(purity.oreKept * 100).toFixed(0)}%</text>
      </g>
      <circle cx="560" cy="44" r="7" fill="#5b4a3f" /><text x="574" y="49" className="ml-small">ore (heavy)</text>
      <circle cx="560" cy="70" r="4.5" fill="#e0c68e" /><text x="574" y="75" className="ml-small">sand (gangue)</text>
      <circle cx="560" cy="94" r="4.5" fill="#b08a5a" /><text x="574" y="99" className="ml-small">soil (gangue)</text>
    </Stage>
    <div className="optics-results">
      <Result label="Ore in sample" value={`${(start.purity * 100).toFixed(0)}% → ${(purity.purity * 100).toFixed(0)}%`} />
      <Result label="Ore kept" value={`${(purity.oreKept * 100).toFixed(0)}%`} />
      <Result label="Water flow" value={flow >= 85 ? 'Too strong: ore is lost' : flow < 30 ? 'Gentle: little gangue moves' : 'Good for separating'} />
    </div>
    <p className="optics-explanation">Ores mined from the earth carry impurities such as soil and sand, called gangue. Separation uses a difference between gangue and ore; here the ore is heavier, so a stream of water carries the lighter gangue away. A flow that is too strong washes ore away too.</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 10: electrolytic refining                                       */
/* ------------------------------------------------------------------ */

const REFINE_METALS = {
  Cu: { name: 'copper', ion: 'Cu²⁺', electrolyte: 'acidified copper sulphate solution', colour: '#8fbfe0', metal: '#b86a3e' },
  Zn: { name: 'zinc', ion: 'Zn²⁺', electrolyte: 'zinc sulphate solution', colour: '#e3ecee', metal: '#a9b0b5' },
  Ag: { name: 'silver', ion: 'Ag⁺', electrolyte: 'silver nitrate solution', colour: '#e6ebee', metal: '#d4d7da' },
};

function RefiningMode({ paused }) {
  const [metal, setMetal] = useState('Cu');
  const [minutes, setMinutes] = useState(0);
  const [playing, setPlaying] = useState(false);
  usePlayback(playing && !paused, minutes, setMinutes, 60, 6, () => setPlaying(false));
  const t = useClock(playing && !paused, 0);
  const info = REFINE_METALS[metal];
  const s = M.refiningState(minutes / 60);
  const anodeW = 16 + 44 * (s.anode / 100);
  const cathodeW = 6 + 40 * ((s.cathode - 10) / 72);
  const mudH = 4 + s.anodeMud * 3;
  return <>
    <Heading title="Electrolytic refining" hint="Pass the current. Watch the impure anode thin, the pure cathode grow and anode mud collect." formula={`Anode: impure ${info.name} · Cathode: pure ${info.name}`} />
    <ChoiceRow label="Metal" value={metal} onChange={(m) => { setMetal(m); setMinutes(0); setPlaying(false); }} options={Object.entries(REFINE_METALS).map(([value, m]) => ({ value, label: m.name[0].toUpperCase() + m.name.slice(1) }))} />
    <div className="optics-controls">
      <RangeControl label="Time current has passed" value={Math.round(minutes)} display={`${Math.round(minutes)} min`} min={0} max={60} onChange={(v) => { setMinutes(v); setPlaying(false); }} />
      <label>Current<button type="button" className={`ml-action ${playing ? 'active' : ''}`} aria-pressed={playing} onClick={() => { if (minutes >= 60) setMinutes(0); setPlaying((v) => !v); }}>{playing ? 'Switch off current' : 'Pass current'}</button></label>
    </div>
    <Stage label={`Refining ${info.name}, ${Math.round(minutes)} minutes. Anode ${s.anode.toFixed(0)} grams, cathode ${s.cathode.toFixed(0)} grams, anode mud ${s.anodeMud.toFixed(1)} grams.`}>
      <path d="M220 150 V370 H640 V150" fill="#eef4f5" stroke="#8c9aa0" strokeWidth="2.5" />
      <rect x="222" y="175" width="416" height="193" fill={info.colour} opacity=".8" />
      <rect x={300 - anodeW / 2} y="110" width={anodeW} height="200" rx="3" fill={info.metal} stroke="#5e656b" />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={300 - anodeW / 2 + 5 + ((i * 13) % Math.max(6, anodeW - 8))} cy={130 + i * 17} r="2.6" fill="#4b4f55" />)}
      <rect x={560 - cathodeW / 2} y="110" width={cathodeW} height="200" rx="2" fill={info.metal} stroke="#5e656b" />
      <path d={`M${300 - 40} 366 Q300 ${366 - mudH * 2} ${300 + 40} 366 Z`} fill="#5d5650" />
      {Array.from({ length: Math.round(s.solubleImpurity * 3) }, (_, i) => <circle key={i} cx={240 + ((i * 53) % 380)} cy={200 + ((i * 29) % 150)} r="3" fill="#7f9a5a" />)}
      {playing && Array.from({ length: 9 }, (_, i) => { const f = (t * 0.35 + i / 9) % 1; const x = 300 + anodeW / 2 + f * (560 - cathodeW / 2 - 300 - anodeW / 2); return <g key={i}><circle cx={x} cy={170 + ((i * 23) % 120)} r="7" fill="#fff" stroke={TEAL} /><text x={x} y={174 + ((i * 23) % 120)} textAnchor="middle" className="ml-ion">+</text></g>; })}
      <path d="M300 110 V70 H400 M460 70 H560 V110" fill="none" stroke="#6a7379" strokeWidth="3" />
      <line x1="415" y1="52" x2="415" y2="88" stroke={INK} strokeWidth="4" /><line x1="430" y1="60" x2="430" y2="80" stroke={INK} strokeWidth="4" />
      <line x1="400" y1="70" x2="415" y2="70" stroke="#6a7379" strokeWidth="3" /><line x1="430" y1="70" x2="460" y2="70" stroke="#6a7379" strokeWidth="3" />
      <text x="405" y="44" textAnchor="middle" className="ml-text">+</text><text x="440" y="44" textAnchor="middle" className="ml-text">−</text>
      <text x="300" y="100" textAnchor="middle" className="ml-small">Anode (+): impure</text>
      <text x="560" y="100" textAnchor="middle" className="ml-small">Cathode (−): pure</text>
      <text x="300" y="392" textAnchor="middle" className="ml-small">anode mud</text>
      <text x="430" y="345" textAnchor="middle" className="ml-small">{info.electrolyte}</text>
      {playing && <text x="430" y="160" textAnchor="middle" className="ml-small">{info.ion} ions → cathode</text>}
      <g>
        <text x="670" y="180" className="ml-small">Anode</text><rect x="730" y="168" width={s.anode * 0.9} height="14" fill={info.metal} /><text x="736" y="198" className="ml-small">{s.anode.toFixed(0)} g</text>
        <text x="670" y="230" className="ml-small">Cathode</text><rect x="730" y="218" width={s.cathode * 0.9} height="14" fill={info.metal} /><text x="736" y="248" className="ml-small">{s.cathode.toFixed(0)} g</text>
        <text x="670" y="280" className="ml-small">Mud</text><rect x="730" y="268" width={s.anodeMud * 9} height="14" fill="#5d5650" /><text x="736" y="298" className="ml-small">{s.anodeMud.toFixed(1)} g</text>
      </g>
    </Stage>
    <div className="optics-results">
      <Result label="Anode (impure)" value={`${s.anode.toFixed(1)} g`} />
      <Result label="Cathode (pure)" value={`${s.cathode.toFixed(1)} g`} />
      <Result label="Anode mud · in solution" value={`${s.anodeMud.toFixed(1)} g · ${s.solubleImpurity.toFixed(1)} g`} />
    </div>
    <p className="optics-explanation">Pure {info.name} from the anode dissolves into the electrolyte, and an equivalent amount of pure {info.name} is deposited on the cathode. Soluble impurities go into the solution; insoluble impurities settle below the anode as anode mud.</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 11: corrosion                                                   */
/* ------------------------------------------------------------------ */

function Nail({ x, top, bottom, rust }) {
  return <g>
    <rect x={x - 14} y={top} width="28" height="7" rx="2" fill="#7d8389" />
    <path d={`M${x - 5} ${top + 7} V${bottom - 12} L${x} ${bottom} L${x + 5} ${bottom - 12} V${top + 7} Z`} fill="#7d8389" stroke="#5e656b" />
    {rust > 0 && Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={x + (i % 2 ? 3 : -3)} cy={top + 20 + i * ((bottom - top - 30) / 9)} rx={2 + rust * 5} ry={2 + rust * 6} fill="#9c4f22" opacity={Math.min(1, rust * 1.4)} />)}
  </g>;
}

function CorrosionMode({ paused }) {
  const [scene, setScene] = useState('rust');
  const [days, setDays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [cleanedAt, setCleanedAt] = useState(0);
  usePlayback(playing && !paused, days, setDays, 10, 1.6, () => setPlaying(false));
  const tubes = Object.entries(M.RUST_TUBES);
  const silver = clamp01(days / 10);
  const copper = clamp01((days - cleanedAt) / 10);
  return <>
    <Heading title={scene === 'rust' ? 'When does iron rust?' : 'Tarnishing of silver and copper'} hint="Let time pass and compare the samples." formula={scene === 'rust' ? 'Iron + air + water → rust' : 'Silver → silver sulphide · Copper → basic copper carbonate'} />
    <ChoiceRow label="Experiment" value={scene} onChange={(s) => { setScene(s); setDays(0); setCleanedAt(0); setPlaying(false); }} options={[{ value: 'rust', label: 'Iron nails (Activity 3.14)' }, { value: 'tarnish', label: 'Silver and copper' }]} />
    <div className="optics-controls">
      <RangeControl label={scene === 'rust' ? 'Days left' : 'Time in air (months)'} value={Math.round(days * 10) / 10} display={`${days.toFixed(0)}`} min={0} max={10} step={0.5} onChange={(v) => { setDays(v); setPlaying(false); }} />
      <label>Time<button type="button" className={`ml-action ${playing ? 'active' : ''}`} aria-pressed={playing} onClick={() => { if (days >= 10) { setDays(0); setCleanedAt(0); } setPlaying((v) => !v); }}>{playing ? 'Pause' : 'Let time pass'}</button></label>
      {scene === 'tarnish' && <label>Copper vessel<button type="button" className="ml-action" onClick={() => setCleanedAt(days)}>Clean with lemon juice</button></label>}
    </div>
    {scene === 'rust' ? <Stage label={`After ${days.toFixed(0)} days: ${tubes.map(([k, tube]) => `tube ${k} ${M.rustAmount(tube, days) > 0 ? 'rusted' : 'no rust'}`).join(', ')}.`}>
      {tubes.map(([key, tube], i) => {
        const x = 180 + i * 240;
        const rust = M.rustAmount(tube, days);
        const level = key === 'A' ? 250 : key === 'B' ? 130 : 400;
        return <g key={key}>
          <rect x={x - 26} y="62" width="52" height="22" rx="4" fill="#a7825a" />
          <TestTube x={x} top={80} bottom={345} width={60} fill={key === 'C' ? null : '#dcecf2'} level={level}>
            {key === 'B' && <rect x={x - 29} y="118" width="58" height="12" fill="#e7c95a" opacity=".9" />}
            {key === 'C' && Array.from({ length: 18 }, (_, k) => <circle key={k} cx={x - 20 + (k % 6) * 8} cy={330 - Math.floor(k / 6) * 9} r="4.5" fill="#f4f2ec" stroke="#bdb8aa" />)}
            <Nail x={x} top={key === 'C' ? 110 : 115} bottom={key === 'C' ? 300 : 325} rust={rust} />
          </TestTube>
          <text x={x} y="40" textAnchor="middle" className="ml-text">{key}</text>
          <text x={x} y="372" textAnchor="middle" className="ml-small">{tube.contents}</text>
          <text x={x} y="394" textAnchor="middle" className="ml-small" fontWeight="700" fill={rust > 0 ? '#9c4f22' : DGREEN}>{rust > 0 ? 'rusts' : 'no rust'}</text>
        </g>;
      })}
      <text x="40" y="40" className="ml-text">Day {days.toFixed(0)}</text>
    </Stage> : <Stage label={`After ${days.toFixed(0)} months: silver spoon ${silver > 0.3 ? 'black' : 'shiny'}, copper vessel ${copper > 0.3 ? 'green' : 'shiny brown'}.`}>
      <g>
        <ellipse cx="250" cy="180" rx="60" ry="80" fill={mix('#d6d9dc', '#2c2c30', silver)} stroke="#8a8f94" strokeWidth="2" />
        <rect x="240" y="255" width="20" height="120" rx="8" fill={mix('#d6d9dc', '#2c2c30', silver)} stroke="#8a8f94" strokeWidth="2" />
        <path d="M220 140 q10 -30 30 -40" stroke="#fff" strokeWidth="5" fill="none" opacity={1 - silver} strokeLinecap="round" />
        <text x="250" y="60" textAnchor="middle" className="ml-text">Silver spoon</text>
        <text x="250" y="398" textAnchor="middle" className="ml-small">{silver > 0.3 ? 'black coat: silver sulphide' : 'shiny'}</text>
      </g>
      <g>
        <path d="M480 130 H700 L680 330 Q590 360 500 330 Z" fill="#c46a3a" stroke="#8a4a24" strokeWidth="2" />
        {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={500 + ((i * 41) % 180)} cy={150 + ((i * 67) % 170)} r={4 + copper * 14} fill="#5e9e83" opacity={clamp01(copper * 1.3 - (i % 5) * 0.08)} />)}
        <ellipse cx="590" cy="130" rx="110" ry="14" fill="#a65a30" stroke="#8a4a24" />
        <text x="590" y="60" textAnchor="middle" className="ml-text">Copper vessel</text>
        <text x="590" y="398" textAnchor="middle" className="ml-small">{copper > 0.3 ? 'green coat: basic copper carbonate' : 'shiny brown'}</text>
      </g>
      <text x="40" y="40" className="ml-text">Month {days.toFixed(0)}</text>
    </Stage>}
    <div className="optics-results">
      {scene === 'rust' ? <>
        <Result label="Tube A: air + water" value={M.rustAmount(M.RUST_TUBES.A, days) > 0 ? 'Rust forms' : 'No rust yet'} />
        <Result label="Tube B: no air" value="No rust" />
        <Result label="Tube C: no water" value="No rust" />
      </> : <>
        <Result label="Silver reacts with" value="sulphur in the air" />
        <Result label="Copper reacts with" value="moist carbon dioxide in the air" />
        <Result label="Copper surface" value={copper > 0.3 ? 'Green' : 'Shiny brown'} />
      </>}
    </div>
    <p className="optics-explanation">{scene === 'rust' ? 'Iron rusts only in tube A, where both air and water reach the nail. Oil keeps air out of the boiled water in B, and anhydrous calcium chloride keeps the air in C dry.' : 'Lemon juice is acidic: it dissolves the basic copper carbonate layer, so the vessel shines again.'}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Mode 12: prevention of corrosion                                     */
/* ------------------------------------------------------------------ */

function PreventionMode({ paused }) {
  const [method, setMethod] = useState('paint');
  const [scratched, setScratched] = useState(false);
  const [days, setDays] = useState(4);
  const t = useClock(!paused, 1.3);
  const m = M.PROTECTION_METHODS[method];
  const rust = M.protectedRust(method, scratched, days);
  const baseColour = m.base === 'iron' ? '#7d8389' : m.base === 'aluminium' ? '#c9ced3' : '#b3bcc3';
  const layerH = method === 'anodise' ? 18 : method === 'oil' ? 8 : 11;
  const surface = 250;
  const hasLayer = Boolean(m.layer);
  const sx = 400;
  const sw = 44;
  const inScratch = (x) => scratched && x > sx && x < sx + sw;
  const blocked = (x) => hasLayer && !inScratch(x);
  return <>
    <Heading title="Preventing corrosion" hint="Choose a protection, then scratch it. Watch where air and water reach the metal." formula="Rusting needs both air and water: block either one" />
    <ChoiceRow label="Protection" value={method} onChange={setMethod} options={Object.entries(M.PROTECTION_METHODS).map(([value, p]) => ({ value, label: p.label }))} />
    <div className="optics-controls">
      <RangeControl label="Days in moist air" value={days} display={`${days} days`} min={0} max={10} onChange={setDays} />
      <label>Surface<button type="button" className={`ml-action ${scratched ? 'active' : ''}`} aria-pressed={scratched} onClick={() => setScratched((v) => !v)}>{scratched ? 'Scratched' : 'Scratch the surface'}</button></label>
    </div>
    <Stage label={`${m.label}, ${scratched ? 'scratched' : 'unscratched'}, ${days} days. ${rust.surface || rust.scratch ? 'Rust forms' : 'No rust'}${rust.zincCorrodes ? '; zinc corrodes instead of iron' : ''}.`}>
      {Array.from({ length: 16 }, (_, i) => {
        const x = 170 + i * 33 + (i % 2) * 6;
        const water = i % 2 === 0;
        const travel = (t * 55 + i * 47) % 220;
        const stopY = blocked(x) ? surface - layerH - 8 : inScratch(x) ? surface + 14 : surface - 8;
        const y = Math.min(40 + travel, stopY);
        const fade = y >= stopY ? 0.35 : 1;
        return <g key={i} opacity={fade}>{water
          ? <g><circle cx={x} cy={y} r="6" fill="#5f9fd6" /><circle cx={x - 6} cy={y - 5} r="3" fill="#fff" stroke="#5f9fd6" /><circle cx={x + 6} cy={y - 5} r="3" fill="#fff" stroke="#5f9fd6" /></g>
          : <g><circle cx={x - 4} cy={y} r="5" fill="#d1625a" /><circle cx={x + 4} cy={y} r="5" fill="#d1625a" /></g>}</g>;
      })}
      <circle cx="60" cy="50" r="6" fill="#5f9fd6" /><text x="74" y="55" className="ml-small">water</text>
      <circle cx="56" cy="78" r="5" fill="#d1625a" /><circle cx="64" cy="78" r="5" fill="#d1625a" /><text x="74" y="83" className="ml-small">oxygen (air)</text>
      <path d={`M150 ${surface} H${scratched ? sx : 690} ${scratched ? `L${sx + sw / 2} ${surface + 18} L${sx + sw} ${surface} H690` : ''} V340 H150 Z`} fill={baseColour} stroke="#5e656b" />
      {hasLayer && <>
        <rect x="150" y={surface - layerH} width={scratched ? sx - 150 : 540} height={layerH} fill={m.layerColour} />
        {scratched && <rect x={sx + sw} y={surface - layerH} width={690 - sx - sw} height={layerH} fill={m.layerColour} />}
        <text x="700" y={surface - layerH / 2 + 4} className="ml-small">{m.layer}</text>
      </>}
      <text x="700" y="300" className="ml-small">{m.base}</text>
      {rust.surface > 0 && Array.from({ length: 20 }, (_, i) => <ellipse key={i} cx={160 + i * 27} cy={surface} rx={6 + rust.surface * 8} ry={3 + rust.surface * 5} fill="#9c4f22" opacity={Math.min(1, rust.surface * 1.4)} />)}
      {rust.scratch > 0 && <ellipse cx={sx + sw / 2} cy={surface + 10} rx={10 + rust.scratch * 14} ry={4 + rust.scratch * 8} fill="#9c4f22" opacity={Math.min(1, rust.scratch * 1.4)} />}
      {rust.zincCorrodes > 0 && <><ellipse cx={sx - 8} cy={surface - layerH / 2} rx={6 + rust.zincCorrodes * 8} ry="6" fill="#f1f0ea" stroke="#bdb8aa" /><ellipse cx={sx + sw + 8} cy={surface - layerH / 2} rx={6 + rust.zincCorrodes * 8} ry="6" fill="#f1f0ea" stroke="#bdb8aa" /></>}
      <text x="420" y="384" textAnchor="middle" className="ml-text" fill={rust.surface || rust.scratch ? '#9c4f22' : DGREEN}>{rust.surface ? 'The whole surface rusts' : rust.scratch ? 'Rust forms at the scratch' : rust.zincCorrodes ? 'Zinc reacts first: the iron stays protected' : m.rustFree ? (method === 'alloy' ? 'Stainless steel does not rust' : 'Thick oxide layer resists corrosion') : 'Coating blocks air and water: no rust'}</text>
    </Stage>
    <div className="optics-results">
      <Result label="What it blocks" value={hasLayer ? 'Air and water from the metal' : m.rustFree ? 'Nothing: the metal itself resists' : 'Nothing'} />
      <Result label="Rust on iron" value={rust.surface ? 'Everywhere' : rust.scratch ? 'At the scratch' : 'None'} />
      <Result label="Base metal" value={m.base} />
    </div>
    <p className="optics-explanation">{method === 'galvanise' ? 'Galvanising coats iron with zinc. The article stays protected even if the coating breaks: zinc is more reactive than iron, so zinc reacts instead.' : method === 'alloy' ? 'Iron mixed with nickel and chromium gives stainless steel, which is hard and does not rust.' : method === 'anodise' ? 'Anodising makes the natural oxide layer of aluminium thicker by electrolysis with dilute sulphuric acid, so it resists further corrosion.' : method === 'none' ? 'Bare iron in moist air gets a brown, flaky coat of rust.' : `${m.label} keeps air and water away from the iron. Once the layer is scratched, the exposed iron can rust.`}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* Checks and root component                                            */
/* ------------------------------------------------------------------ */

const CHECKS = {
  properties: { question: 'Which non-metal lights the bulb in the circuit test?', choices: [{ value: 'graphite', label: 'Graphite' }, { value: 'sulphur', label: 'Sulphur' }, { value: 'iodine', label: 'Iodine' }], answer: 'graphite', explanation: 'Graphite, an allotrope of carbon, conducts electricity even though carbon is a non-metal.' },
  oxygen: { question: 'Magnesium oxide dissolved in water turns red litmus blue. What does this show?', choices: [{ value: 'basic', label: 'Metal oxides are basic' }, { value: 'acidic', label: 'Metal oxides are acidic' }, { value: 'neutral', label: 'The oxide is neutral' }], answer: 'basic', explanation: 'Most metal oxides are basic. Sulphur dioxide, a non-metal oxide, turns blue litmus red instead.' },
  water: { question: 'Iron did not react with cold or hot water. What happens with steam?', choices: [{ value: 'oxide', label: 'Iron oxide and hydrogen form' }, { value: 'fire', label: 'Hydrogen catches fire' }, { value: 'none', label: 'Still no reaction' }], answer: 'oxide', explanation: '3Fe + 4H₂O → Fe₃O₄ + 4H₂. Aluminium, iron and zinc react only with steam.' },
  acid: { question: 'Why are no bubbles seen when copper is put in dilute HCl?', choices: [{ value: 'below', label: 'Copper is below hydrogen in the activity series' }, { value: 'layer', label: 'The acid is too cold' }, { value: 'fast', label: 'The gas escapes too fast to see' }], answer: 'below', explanation: 'Only metals above hydrogen in the activity series displace hydrogen from dilute acids.' },
  displacement: { question: 'An iron nail is put in copper sulphate solution. What do you see?', choices: [{ value: 'coat', label: 'Brown coat on nail; blue colour fades' }, { value: 'none', label: 'No change' }, { value: 'silver', label: 'Nail turns silvery; solution goes darker blue' }], answer: 'coat', explanation: 'Iron is more reactive than copper: Fe + CuSO₄ → FeSO₄ + Cu.' },
  ionic: { question: 'In forming MgCl₂, how many electrons does each magnesium atom lose?', choices: [{ value: '2', label: 'Two, one to each chlorine' }, { value: '1', label: 'One' }, { value: '0', label: 'None; they are shared' }], answer: '2', explanation: 'Mg (2,8,2) loses two electrons to become Mg²⁺ (2,8). Each Cl (2,8,7) gains one to become Cl⁻ (2,8,8).' },
  ionicProps: { question: 'Solid sodium chloride does not conduct, but molten sodium chloride does. Why?', choices: [{ value: 'move', label: 'Ions can move in the molten state' }, { value: 'electrons', label: 'Heating creates free electrons' }, { value: 'molecules', label: 'Molecules break into atoms' }], answer: 'move', explanation: 'In the solid, ions are fixed in a rigid structure. Heat overcomes the attraction, so molten ions move freely.' },
  extraction: { question: 'Why is sodium obtained by electrolysis and not by heating its oxide with carbon?', choices: [{ value: 'affinity', label: 'Sodium has more affinity for oxygen than carbon' }, { value: 'free', label: 'Sodium is found free in nature' }, { value: 'cost', label: 'Carbon is too costly' }], answer: 'affinity', explanation: 'Metals at the top of the activity series hold oxygen more strongly than carbon does, so carbon cannot reduce their oxides.' },
  enrichment: { question: 'What is gangue?', choices: [{ value: 'impurity', label: 'Soil, sand and other impurities in the ore' }, { value: 'metal', label: 'The pure metal in the ore' }, { value: 'mud', label: 'Impurities that collect below the anode' }], answer: 'impurity', explanation: 'Gangue is the soil, sand and other impurities mixed with mined ore. It is removed before the metal is extracted.' },
  refining: { question: 'In electrolytic refining of copper, what is the cathode?', choices: [{ value: 'pure', label: 'A thin strip of pure copper' }, { value: 'impure', label: 'A block of impure copper' }, { value: 'carbon', label: 'A carbon rod' }], answer: 'pure', explanation: 'The impure metal is the anode, a thin strip of pure metal is the cathode, and a salt solution of the metal is the electrolyte.' },
  corrosion: { question: 'In Activity 3.14, why does the nail in tube B not rust?', choices: [{ value: 'air', label: 'The boiled water and oil keep air out' }, { value: 'water', label: 'There is no water in tube B' }, { value: 'calcium', label: 'Calcium chloride protects it' }], answer: 'air', explanation: 'Rusting needs both air and water. Boiling removes dissolved air and the oil layer stops more air dissolving.' },
  prevention: { question: 'A galvanised iron sheet is scratched. Why does the iron still not rust?', choices: [{ value: 'zinc', label: 'Zinc is more reactive and reacts first' }, { value: 'paint', label: 'Zinc is a kind of paint' }, { value: 'dry', label: 'Galvanised iron never gets wet' }], answer: 'zinc', explanation: 'Zinc is above iron in the activity series, so the zinc corrodes and the iron is protected even where the coating is broken.' },
};

const MODES = {
  properties: PropertiesMode,
  oxygen: OxygenMode,
  water: WaterMode,
  acid: AcidMode,
  displacement: DisplacementMode,
  ionic: IonicMode,
  ionicProps: IonicPropsMode,
  extraction: ExtractionMode,
  enrichment: EnrichmentMode,
  refining: RefiningMode,
  corrosion: CorrosionMode,
  prevention: PreventionMode,
};

export { TOPIC_MODE };

export default function MetalsLab({ topicId, onSimulationActivity, paused }) {
  const mode = TOPIC_MODE[topicId] || 'properties';
  const Mode = MODES[mode];
  return <section className="optics-lab ml-lab" aria-label="Metals and non-metals lab">
    <Mode topicId={topicId} paused={Boolean(paused)} />
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[mode]} />
  </section>;
}
