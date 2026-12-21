import React, { useState } from 'react';
import {
  calculateEquivalentResistance,
  calculateHeating,
  calculateOhmsLaw,
  calculateParallelMeasurements,
  calculatePower,
  calculateSeriesMeasurements,
  calculateWireResistance,
  WIRE_MATERIALS,
} from '../../../services/physics/electricityCalculations.js';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Arrow, useTicker, useDrag } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import cellImg from '../assets/electricity/cell.webp';
import bulbImg from '../assets/electricity/bulb.webp';
import ammeterImg from '../assets/electricity/ammeter.webp';
import voltmeterImg from '../assets/electricity/voltmeter.webp';
import nichromeImg from '../assets/electricity/nichrome.webp';
import heaterImg from '../assets/electricity/heater.webp';
import ironImg from '../assets/electricity/iron.webp';
import fuseImg from '../assets/electricity/fuse.webp';
import meterImg from '../assets/electricity/meter.webp';
import resistorImg from '../assets/electricity/resistors.webp';
import filamentImg from '../assets/electricity/filament.webp';
import credits from '../assets/electricity/credits.json';
import './el-lab.css';

// NCERT Class 10 Science, Chapter 11 Electricity (11.4 to 11.8) as realistic step lessons.
// The file also exports the shared circuit-drawing kit used by CircuitNetworkLab and MagnetismLab.

/* ---------------- Shared drawing kit for Chapters 11 and 12 (exported for the other two labs) ---------------- */
// Clean NCERT circuit symbols on a white board, in board units (default 1000 × 560).

const INK = '#1f2933';
export const BLUE = '#287fd1';
export const RED = '#c2412d';
export const GREEN = '#2f8a5b';

export function Board({ w = 1000, h = 560, alt, children, svgRef, maxHeight = 540 }) {
  return <figure className="el-board"><svg ref={svgRef} viewBox={`0 0 ${w} ${h}`} style={{ maxHeight, maxWidth: (maxHeight * w) / h, aspectRatio: `${w} / ${h}` }} role="group" aria-label={alt}>{children}</svg></figure>;
}

export function T({ x, y, children, size = 28, anchor = 'middle', fill, muted, weight }) {
  return <text x={x} y={y} textAnchor={anchor} className={muted ? 'el-t el-t-muted' : 'el-t'} style={{ fontSize: size, strokeWidth: size / 5, fill, fontWeight: weight }} pointerEvents="none">{children}</text>;
}

// A real photo inside a board, fitted into a box with a thin frame.
export function Photo({ src, x, y, w, h, frame = true, opacity = 1 }) {
  return <g pointerEvents="none" opacity={opacity}>
    {frame && <rect x={x} y={y} width={w} height={h} rx="10" className="el-photo" />}
    <image href={src} x={x + (frame ? 6 : 0)} y={y + (frame ? 6 : 0)} width={w - (frame ? 12 : 0)} height={h - (frame ? 12 : 0)} preserveAspectRatio="xMidYMid meet" />
  </g>;
}

// A lit bulb photo cross-faded with a dark, unlit copy of itself. level 0 = off, 1 = full brightness.
export function BulbPhoto({ src, x, y, w, h, level = 0, frame = true }) {
  const l = Math.max(0, Math.min(1, level));
  return <g pointerEvents="none">
    {frame && <rect x={x} y={y} width={w} height={h} rx="10" className="el-photo" />}
    <image href={src} x={x + 4} y={y + 4} width={w - 8} height={h - 8} preserveAspectRatio="xMidYMid meet" style={{ filter: 'grayscale(1) brightness(0.32)' }} />
    <image href={src} x={x + 4} y={y + 4} width={w - 8} height={h - 8} preserveAspectRatio="xMidYMid meet" opacity={l} style={{ transition: 'opacity .35s ease', filter: `brightness(${0.6 + 0.5 * l})` }} />
  </g>;
}

export function tapProps(onTap, label) {
  return { role: 'button', tabIndex: 0, 'aria-label': label, onClick: onTap, onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } } };
}

// A tappable region (transparent hit box that highlights on hover, focus and selection).
export function Tap({ x, y, w, h, label, onTap, on, bad, children }) {
  return <g className={`el-tap ${on ? 'el-on' : ''} ${bad ? 'el-bad' : ''}`} {...tapProps(onTap, label)}>
    {children}
    <rect className="el-hit" x={x} y={y} width={w} height={h} rx="12" />
  </g>;
}

export function Wire({ pts, color = INK, width = 5, dashed }) {
  return <polyline points={pts.map((p) => p.join(',')).join(' ')} className="el-ink" style={{ stroke: color, strokeWidth: width, strokeDasharray: dashed ? '12 10' : undefined }} />;
}

// Rotation helper: symbols are drawn horizontally; vertical=true turns them 90°.
function Turn({ x, y, vertical, children }) { return <g transform={vertical ? `rotate(90 ${x} ${y})` : undefined}>{children}</g>; }
function Cover({ x, y, half }) { return <rect x={x - half} y={y - 9} width={half * 2} height="18" fill="#fff" />; }

// Cell or battery: long thin plate is +, short thick plate is −. The + plate is on the left (or top).
export function CellSym({ x, y, n = 1, vertical, flip }) {
  const pitch = 34; const half = (n * pitch) / 2 + 4;
  const plates = Array.from({ length: n }, (_, i) => { const px = x - (n * pitch) / 2 + i * pitch + 8; return <g key={i}><line x1={px} y1={y - 32} x2={px} y2={y + 32} stroke={INK} strokeWidth="4" /><line x1={px + 16} y1={y - 16} x2={px + 16} y2={y + 16} stroke={INK} strokeWidth="10" /></g>; });
  return <Turn x={x} y={y} vertical={vertical}><g transform={flip ? `rotate(180 ${x} ${y})` : undefined}><Cover x={x} y={y} half={half} />{plates}</g></Turn>;
}

export function BulbSym({ x, y, vertical, glow = 0, gid }) {
  return <Turn x={x} y={y} vertical={vertical}><Cover x={x} y={y} half={30} />
    {glow > 0 && <circle cx={x} cy={y} r={30 + 40 * glow} fill={`url(#${gid})`} opacity={Math.min(1, glow)} />}
    <circle cx={x} cy={y} r="26" fill={glow > 0 ? '#fff7cc' : '#fff'} stroke={INK} strokeWidth="4" />
    <line x1={x - 18} y1={y - 18} x2={x + 18} y2={y + 18} stroke={INK} strokeWidth="4" /><line x1={x - 18} y1={y + 18} x2={x + 18} y2={y - 18} stroke={INK} strokeWidth="4" />
  </Turn>;
}

export function ResistorSym({ x, y, vertical, color = INK, width = 100 }) {
  const n = 6; const a = 16; const s = width / n;
  const pts = [[x - width / 2, y]]; for (let i = 0; i < n; i += 1) pts.push([x - width / 2 + s * (i + 0.5), y + (i % 2 ? a : -a)]); pts.push([x + width / 2, y]);
  return <Turn x={x} y={y} vertical={vertical}><Cover x={x} y={y} half={width / 2} /><polyline points={pts.map((p) => p.join(',')).join(' ')} className="el-ink" style={{ stroke: color, strokeWidth: 4 }} /></Turn>;
}

export function RheostatSym({ x, y, vertical }) {
  return <Turn x={x} y={y} vertical={vertical}><ResistorSym x={x} y={y} /><line x1={x - 40} y1={y + 30} x2={x + 34} y2={y - 26} stroke={INK} strokeWidth="4" /><polygon points={`${x + 44},${y - 34} ${x + 22},${y - 30} ${x + 36},${y - 14}`} fill={INK} /></Turn>;
}

// Plug key: ( · ) is closed (plug in), (   ) is open.
export function KeySym({ x, y, closed, vertical }) {
  return <Turn x={x} y={y} vertical={vertical}><Cover x={x} y={y} half={34} />
    <path d={`M${x - 14} ${y - 22} A 26 26 0 0 0 ${x - 14} ${y + 22}`} className="el-ink" style={{ strokeWidth: 4 }} />
    <path d={`M${x + 14} ${y - 22} A 26 26 0 0 1 ${x + 14} ${y + 22}`} className="el-ink" style={{ strokeWidth: 4 }} />
    <line x1={x - 34} y1={y} x2={x - 26} y2={y} stroke={INK} strokeWidth="5" /><line x1={x + 26} y1={y} x2={x + 34} y2={y} stroke={INK} strokeWidth="5" />
    {closed && <circle cx={x} cy={y} r="8" fill={INK} />}
  </Turn>;
}

export function MeterSym({ x, y, letter = 'A' }) {
  return <g><Cover x={x} y={y} half={30} /><circle cx={x} cy={y} r="28" fill="#fff" stroke={INK} strokeWidth="4" />
    <text x={x} y={y + 11} textAnchor="middle" style={{ fontSize: 32, fontWeight: 700, fill: INK }}>{letter}</text>
    <text x={x - 40} y={y - 22} textAnchor="middle" style={{ fontSize: 24, fontWeight: 700, fill: INK }}>+</text></g>;
}

// Moving charges along a polyline. Points are listed in the direction of conventional current
// (+ terminal round to − terminal); electrons drift the opposite way.
function pathLength(pts) { let L = 0; for (let i = 1; i < pts.length; i += 1) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function pointAt(pts, d) {
  for (let i = 1; i < pts.length; i += 1) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= l) { const f = l ? d / l : 0; return [pts[i - 1][0] + f * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + f * (pts[i][1] - pts[i - 1][1])]; }
    d -= l;
  }
  return pts[pts.length - 1];
}
export function Electrons({ pts, t, speed = 60, gap = 70, color = BLUE, r = 7, electrons = true }) {
  const L = pathLength(pts); const n = Math.max(1, Math.floor(L / gap));
  const shift = ((electrons ? -1 : 1) * t * speed) % L;
  return <g pointerEvents="none">{Array.from({ length: n }, (_, i) => { const d = (((i * L) / n + shift) % L + L) % L; const [px, py] = pointAt(pts, d); return <circle key={i} cx={px} cy={py} r={r} fill={color} stroke="#fff" strokeWidth="2" />; })}</g>;
}

export function GlowDef({ id, color = '#ffd34d' }) {
  return <defs><radialGradient id={id}><stop offset="0%" stopColor="#fff8d0" stopOpacity="1" /><stop offset="35%" stopColor={color} stopOpacity=".8" /><stop offset="100%" stopColor={color} stopOpacity="0" /></radialGradient></defs>;
}

export function useGid(name) { return `el-${name}-${React.useId().replace(/[^a-zA-Z0-9]/g, '')}`; }

// Analogue meter face drawn as an overlay: needle sweeps over the top half.
export function Dial({ x, y, r = 80, value, max, unit, label, color = INK }) {
  const f = Math.max(0, Math.min(1, value / max)); const a = Math.PI + f * Math.PI;
  const ticks = Array.from({ length: 11 }, (_, i) => { const ang = Math.PI + (i / 10) * Math.PI; const r1 = i % 5 ? r * 0.86 : r * 0.78; return <line key={i} x1={x + r1 * Math.cos(ang)} y1={y + r1 * Math.sin(ang)} x2={x + r * 0.96 * Math.cos(ang)} y2={y + r * 0.96 * Math.sin(ang)} stroke={INK} strokeWidth="3" />; });
  return <g pointerEvents="none">
    <path d={`M${x - r - 14} ${y + 14} A ${r + 14} ${r + 14} 0 0 1 ${x + r + 14} ${y + 14} Z`} fill="#fff" stroke="#c9ced6" strokeWidth="3" />
    {ticks}
    <text x={x - r * 0.92} y={y + 36} textAnchor="middle" style={{ fontSize: 22, fill: '#5f6b76', fontWeight: 600 }}>0</text>
    <text x={x + r * 0.92} y={y + 36} textAnchor="middle" style={{ fontSize: 22, fill: '#5f6b76', fontWeight: 600 }}>{max}</text>
    <line x1={x} y1={y} x2={x + r * 0.82 * Math.cos(a)} y2={y + r * 0.82 * Math.sin(a)} stroke={RED} strokeWidth="5" strokeLinecap="round" style={{ transition: 'all .35s ease' }} />
    <circle cx={x} cy={y} r="8" fill={INK} />
    <text x={x} y={y - r * 0.32} textAnchor="middle" style={{ fontSize: 30, fontWeight: 800, fill: color }}>{label}</text>
    <text x={x} y={y + 52} textAnchor="middle" className="el-t" style={{ fontSize: 30, strokeWidth: 6 }}>{unit}</text>
  </g>;
}

// Drag or tap a token onto drop targets. targets: [{ id, x, y, r }]. Keyboard users use the buttons the step renders.
export function nearest(targets, p, within = 90) {
  let best = null; let bd = within;
  for (const t of targets) { const d = Math.hypot(t.x - p.x, t.y - p.y); if (d < bd) { bd = d; best = t; } }
  return best;
}

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export function sci(v) { const e = Math.floor(Math.log10(Math.abs(v))); const m = v / 10 ** e; return `${m.toFixed(2)} × 10${String(e).split('').map((c) => SUP[c]).join('')}`; }

export function fmt(v, d = 2) { return Number.isFinite(v) ? Number(v.toFixed(d)).toString() : '—'; }

export function LessonRunner({ lesson, topicId, onSimulationActivity, credits }) {
  const [step, setStep] = React.useState(lesson.steps[0].id);
  const [shared, setSharedState] = React.useState({});
  const setShared = React.useCallback((patch) => setSharedState((s) => ({ ...s, ...patch })), []);
  const S = lesson.steps.find((s) => s.id === step)?.C || lesson.steps[0].C;
  const used = lesson.files ? credits.filter((c) => lesson.files.some((f) => c.file.startsWith(f))) : credits;
  return <div className="el-wrap">
    <Lesson section={lesson.section} title={lesson.title} steps={lesson.steps} step={step} onStep={setStep} credits={used}>
      <S key={step} shared={shared} setShared={setShared} />
    </Lesson>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...lesson.check} />
  </div>;
}

/* ===================== 11.4 Ohm's law (Activity 11.1, Fig. 11.2) ===================== */
// Circuit on the left half of the board: battery (left), ammeter (top), key (bottom), nichrome wire XY (right),
// voltmeter across XY. Meters, photos and the graph go on the right half.
const OL = 90; const OR = 450; const OT = 140; const OB = 420; const OM = 280;
const OHM_R = 5; // ohms, the nichrome wire XY in this model
const OHM_LOOP = [[OL, OM - 40], [OL, OT], [OR, OT], [OR, OB], [OL, OB], [OL, OM + 40]];

function OhmCircuit({ cells = 1, t = 0, closed = true, ring, rheostat = false }) {
  return <>
    <Wire pts={[[OL, OM - 40], [OL, OT], [OR, OT], [OR, OB], [OL, OB], [OL, OM + 40]]} />
    <CellSym x={OL} y={OM} n={cells} vertical />
    <MeterSym x={270} y={OT} letter="A" />
    {rheostat ? <RheostatSym x={190} y={OB} /> : null}
    <KeySym x={rheostat ? 350 : 270} y={OB} closed={closed} />
    <ResistorSym x={OR} y={OM} vertical width={120} color="#b0541f" />
    <Wire pts={[[OR, OM - 60], [540, OM - 60], [540, OM - 30]]} color={GREEN} width={4} />
    <Wire pts={[[OR, OM + 60], [540, OM + 60], [540, OM + 30]]} color={GREEN} width={4} />
    <MeterSym x={540} y={OM} letter="V" />
    <T x={OR - 24} y={OM - 62} anchor="end" size={26}>X</T><T x={OR - 24} y={OM + 82} anchor="end" size={26}>Y</T>
    {closed && <Electrons pts={OHM_LOOP} t={t} speed={25 + 25 * cells} />}
    {ring && <ellipse cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} className="lk-ring" style={{ strokeWidth: 4 }} />}
  </>;
}

const OHM_PARTS = {
  battery: { label: 'Battery', img: cellImg, ring: { cx: OL, cy: OM, rx: 70, ry: 90 }, text: 'Four cells of 1.5 V each can be joined in series. Using 1, 2, 3 or 4 cells changes the potential difference.' },
  ammeter: { label: 'Ammeter', img: ammeterImg, ring: { cx: 270, cy: OT, rx: 70, ry: 60 }, text: 'Measures the current I. It is joined in series, so the whole current passes through it.' },
  voltmeter: { label: 'Voltmeter', img: voltmeterImg, ring: { cx: 520, cy: OM, rx: 70, ry: 110 }, text: 'Measures the potential difference V across the nichrome wire XY. It is joined in parallel.' },
  wire: { label: 'Nichrome XY', img: nichromeImg, ring: { cx: OR, cy: OM, rx: 50, ry: 100 }, text: 'A nichrome wire about 0.5 m long. This is the conductor we are testing.' },
};

function OhmSetupStep() {
  const [part, setPart] = useState('battery'); const p = OHM_PARTS[part];
  return <>
    <Prompt kicker="Explore">This is the circuit of Activity 11.1. Tap a part to find it.</Prompt>
    <Segments value={part} onChange={setPart} options={Object.entries(OHM_PARTS).map(([value, o]) => ({ value, label: o.label }))} />
    <Board alt="Circuit for Ohm's law: battery, ammeter, plug key, nichrome wire XY and a voltmeter across it">
      <OhmCircuit ring={p.ring} closed={false} />
      <Photo src={p.img} x={630} y={90} w={330} h={330} />
      <T x={795} y={470} size={30}>{p.label}</T>
    </Board>
    <Caption term={p.label}>{p.text}</Caption>
  </>;
}

function OhmMeasureStep({ shared, setShared }) {
  const [cells, setCells] = useState(1); const t = useTicker(true);
  const { current } = calculateOhmsLaw({ voltage: 1.5 * cells, resistance: OHM_R });
  const rows = shared.ohmRows || [];
  const record = () => setShared({ ohmRows: [...rows.filter((r) => r.cells !== cells), { cells, v: 1.5 * cells, i: current }].sort((a, b) => a.cells - b.cells) });
  return <>
    <Prompt kicker="Try">Use 1 to 4 cells. Read both meters and record each reading.</Prompt>
    <Board alt={`${cells} cells: voltmeter ${1.5 * cells} volts, ammeter ${fmt(current)} amperes`}>
      <OhmCircuit cells={cells} t={t} />
      <Dial x={800} y={170} r={95} value={1.5 * cells} max={6} unit={`${fmt(1.5 * cells, 1)} V`} label="V" />
      <Dial x={800} y={420} r={95} value={current} max={1.5} unit={`${fmt(current)} A`} label="A" />
    </Board>
    <Slider label="Number of cells" value={cells} min={1} max={4} onChange={setCells} format={(v) => `${v} × 1.5 V`} left="1 cell" right="4 cells" />
    <Row><Button onClick={record}>Record reading</Button><span className="lk-count">{rows.length} of 4 readings</span></Row>
    {rows.length > 0 && <table className="el-table"><thead><tr><th>Cells</th><th>V (volt)</th><th>I (ampere)</th><th>V / I (Ω)</th></tr></thead><tbody>{rows.map((r) => <tr key={r.cells}><td>{r.cells}</td><td>{fmt(r.v, 1)}</td><td>{fmt(r.i)}</td><td>{fmt(r.v / r.i, 1)}</td></tr>)}</tbody></table>}
    <Caption term={rows.length >= 3 ? 'V / I stays the same' : 'More cells, more current'}>{rows.length >= 3 ? `Every row gives V / I = ${OHM_R} Ω. This constant is the resistance of the wire.` : 'Doubling the potential difference doubles the current through the wire.'}</Caption>
  </>;
}

function VIGraph({ x, y, w, h, maxI, maxV, points = [], lines = [] }) {
  const px = (i) => x + (i / maxI) * w; const py = (v) => y + h - (v / maxV) * h;
  return <g>
    {Array.from({ length: 5 }, (_, k) => <g key={k}><line x1={x} y1={py((maxV * (k + 1)) / 5)} x2={x + w} y2={py((maxV * (k + 1)) / 5)} stroke="#e3e7eb" strokeWidth="2" /><line x1={px((maxI * (k + 1)) / 5)} y1={y} x2={px((maxI * (k + 1)) / 5)} y2={y + h} stroke="#e3e7eb" strokeWidth="2" />
      <text x={x - 12} y={py((maxV * (k + 1)) / 5) + 8} textAnchor="end" style={{ fontSize: 22, fill: '#5f6b76' }}>{fmt((maxV * (k + 1)) / 5, 1)}</text>
      <text x={px((maxI * (k + 1)) / 5)} y={y + h + 30} textAnchor="middle" style={{ fontSize: 22, fill: '#5f6b76' }}>{fmt((maxI * (k + 1)) / 5, 1)}</text></g>)}
    <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke="#1f2933" strokeWidth="3" /><line x1={x} y1={y} x2={x} y2={y + h} stroke="#1f2933" strokeWidth="3" />
    <T x={x + w / 2} y={y + h + 64} size={24}>Current I (A)</T>
    <text x={x - 70} y={y + h / 2} transform={`rotate(-90 ${x - 70} ${y + h / 2})`} textAnchor="middle" className="el-t" style={{ fontSize: 24, strokeWidth: 5 }}>Potential difference V (V)</text>
    {lines.map((l) => { const iEnd = Math.min(maxI, maxV / l.r); return <g key={l.r}><line x1={px(0)} y1={py(0)} x2={px(iEnd)} y2={py(iEnd * l.r)} stroke={l.color} strokeWidth="5" /><T x={px(iEnd) - 10} y={py(iEnd * l.r) - 14} anchor="end" size={24} fill={l.color}>{`R = ${l.r} Ω`}</T></g>; })}
    {points.map((p, k) => <circle key={k} cx={px(p.i)} cy={py(p.v)} r="10" fill={RED} stroke="#fff" strokeWidth="3" />)}
  </g>;
}

function OhmGraphStep({ shared }) {
  const [r, setR] = useState(OHM_R);
  const rows = shared.ohmRows?.length >= 2 ? shared.ohmRows : [1, 2, 3, 4].map((c) => ({ cells: c, v: 1.5 * c, i: (1.5 * c) / OHM_R }));
  const lines = [{ r: OHM_R, color: '#b0541f' }]; if (r !== OHM_R) lines.push({ r, color: BLUE });
  return <>
    <Prompt kicker="Observe">Your readings lie on a straight line through the origin. Change the wire and compare the line.</Prompt>
    <Board alt="V–I graph: a straight line through the origin" h={560}>
      <VIGraph x={140} y={40} w={560} h={400} maxI={1.5} maxV={6} points={rows} lines={lines} />
      <Photo src={nichromeImg} x={760} y={60} w={210} h={210} />
      <T x={865} y={310} size={24}>Nichrome wire</T>
    </Board>
    <Slider label="Resistance of the wire" value={r} min={2} max={12} onChange={setR} format={(v) => `${v} Ω`} left="Thicker or shorter wire" right="Thinner or longer wire" />
    <Caption term="Ohm's law: V = I R">The potential difference across a metallic wire is directly proportional to the current through it, at a fixed temperature. A larger resistance gives a steeper V–I line: less current for the same V.</Caption>
  </>;
}

/* ===================== 11.5 Factors on which resistance depends (Activity 11.3, Fig. 11.5) ===================== */
const FL = 90; const FR = 560; const FT = 150; const FB = 430; const FM = 290;
const SERIES_R = 1; // a 1 Ω protective resistor keeps the current finite for copper wires
function FactorCircuit({ length, areaMm2, material, t }) {
  const { resistance } = calculateWireResistance({ material, length, areaMm2 });
  const current = 1.5 / (resistance + SERIES_R);
  const wireLen = 150 + 150 * (length / 2); // drawn length on the board
  const colour = material === 'copper' ? '#c46a2b' : material === 'aluminium' ? '#9aa3ad' : '#6f6a62';
  return { resistance, current, svg: <>
    <Wire pts={[[FL, FM - 30], [FL, FT], [FR, FT], [FR, FM - 40]]} />
    <Wire pts={[[FR, FM + 40], [FR, FB], [FL, FB], [FL, FM + 30]]} />
    <CellSym x={FL} y={FM} vertical />
    <MeterSym x={260} y={FT} letter="A" />
    <ResistorSym x={430} y={FT} width={80} />
    <T x={430} y={FT - 30} size={22} muted>1 Ω</T>
    <KeySym x={320} y={FB} closed />
    {/* the wire under test, laid in a meander between X and Y */}
    <g>
      <circle cx={FR} cy={FM - 40} r="9" fill="#1f2933" /><circle cx={FR} cy={FM + 40} r="9" fill="#1f2933" />
      <path d={`M${FR} ${FM - 40} H ${FR + wireLen * 0.6} V ${FM + 40} H ${FR}`} fill="none" stroke={colour} strokeWidth={2 + areaMm2 * 8} strokeLinecap="round" />
      <T x={FR - 24} y={FM - 32} anchor="end" size={24}>X</T><T x={FR - 24} y={FM + 56} anchor="end" size={24}>Y</T>
    </g>
    <Electrons pts={[[FL, FM - 30], [FL, FT], [FR, FT], [FR, FM - 40]]} t={t} speed={20 + 40 * current} gap={80} />
    <Electrons pts={[[FR, FM + 40], [FR, FB], [FL, FB], [FL, FM + 30]]} t={t} speed={20 + 40 * current} gap={80} />
    <Dial x={830} y={470} r={85} value={current} max={1.5} unit={`${fmt(current)} A`} label="A" />
  </> };
}

function FactorStep({ vary }) {
  const [length, setLength] = useState(1); const [area, setArea] = useState(0.5); const [material, setMaterial] = useState('nichrome');
  const t = useTicker(true);
  const f = FactorCircuit({ length: vary === 'length' ? length : 1, areaMm2: vary === 'area' ? area : 0.5, material: vary === 'material' ? material : 'nichrome', t });
  const prompt = { length: 'Use a nichrome wire. Make it longer and watch the ammeter.', area: 'Keep the length 1 m. Use a thicker nichrome wire of the same length.', material: 'Keep the length and thickness the same. Change the material.' }[vary];
  return <>
    <Prompt kicker="Try">{prompt}</Prompt>
    {vary === 'area' && <Segments value={area} onChange={setArea} options={[{ value: 0.5, label: 'Thin · 0.5 mm²' }, { value: 1, label: 'Thick · 1 mm²' }]} label="Thickness" />}
    {vary === 'material' && <Segments value={material} onChange={setMaterial} options={Object.entries(WIRE_MATERIALS).map(([value, m]) => ({ value, label: m.label }))} label="Material" />}
    <Board alt={`Wire under test: resistance ${fmt(f.resistance, 3)} ohm, current ${fmt(f.current)} ampere`} h={580}>
      {f.svg}
      <Photo src={nichromeImg} x={760} y={60} w={210} h={250} />
      <T x={865} y={345} size={22} muted>{vary === 'material' ? WIRE_MATERIALS[material].label : 'Nichrome'} wire</T>
    </Board>
    {vary === 'length' && <Slider label="Length of wire" value={length} min={0.5} max={2} step={0.5} onChange={setLength} format={(v) => `${v} m`} left="0.5 m" right="2 m" />}
    <div className="el-readout"><div><span>Resistance of XY</span><strong>{fmt(f.resistance, 3)} Ω</strong></div><div><span>Current</span><strong>{fmt(f.current)} A</strong></div></div>
    {vary === 'length' && <Caption term="Resistance is proportional to length">Doubling the length doubles the resistance, so the current falls.</Caption>}
    {vary === 'area' && <Caption term="Resistance is inversely proportional to area">A wire twice as thick (double the area of cross-section) has half the resistance.</Caption>}
    {vary === 'material' && <Caption term={`Resistivity ρ = ${sci(WIRE_MATERIALS[material].resistivity)} Ω m`}>R = ρ l / A. Copper and aluminium have low resistivity, so they are used for wires. The alloy nichrome has a high resistivity, so it is used in heaters.</Caption>}
  </>;
}

/* ===================== 11.6 Resistance of a system of resistors ===================== */
function SeriesNet({ rs, labels = true, t, current = 0.5 }) {
  const xs = [330, 500, 670];
  return <>
    <Wire pts={[[120, 250], [120, 150], [880, 150], [880, 430], [120, 430], [120, 310]]} />
    <CellSym x={120} y={280} n={4} vertical />
    {rs.map((r, k) => <g key={k}><ResistorSym x={xs[k]} y={150} />{labels && <T x={xs[k]} y={110} size={26}>{`R${k + 1}${r ? ` = ${r} Ω` : ''}`}</T>}</g>)}
    <KeySym x={500} y={430} closed />
    {t != null && <Electrons pts={[[120, 250], [120, 150], [880, 150], [880, 430], [120, 430], [120, 310]]} t={t} speed={30 + 60 * current} />}
  </>;
}
function ParallelNet({ rs, t, currents = [], labels = true, off = [] }) {
  const ys = [150, 260, 370];
  return <>
    <Wire pts={[[120, 270], [120, 150], [300, 150]]} />
    <Wire pts={[[300, 150], [300, 370]]} /><Wire pts={[[700, 150], [700, 370]]} />
    {ys.map((y, k) => <Wire key={k} pts={[[300, y], [700, y]]} color={off.includes(k) ? '#c9ced6' : undefined} />)}
    <Wire pts={[[700, 260], [850, 260], [850, 480], [120, 480], [120, 330]]} />
    <CellSym x={120} y={300} n={4} vertical />
    <KeySym x={480} y={480} closed />
    {rs.map((r, k) => <g key={k}><ResistorSym x={500} y={ys[k]} />{labels && <T x={590} y={ys[k] - 22} anchor="start" size={24}>{`R${k + 1}${r ? ` = ${r} Ω` : ''}`}</T>}</g>)}
    {t != null && ys.map((y, k) => !off.includes(k) && <Electrons key={k} pts={[[300, y], [700, y]]} t={t} speed={20 + 40 * (currents[k] || 0)} gap={60} />)}
    {t != null && <><Electrons pts={[[120, 270], [120, 150], [300, 150]]} t={t} speed={20 + 40 * currents.reduce((a, b) => a + b, 0)} gap={60} /><Electrons pts={[[700, 260], [850, 260], [850, 480], [120, 480], [120, 330]]} t={t} speed={20 + 40 * currents.reduce((a, b) => a + b, 0)} gap={60} /></>}
  </>;
}

function TwoWaysStep() {
  const [kind, setKind] = useState('series'); const t = useTicker(true);
  return <>
    <Prompt kicker="Explore">Resistors can be joined in two ways. Compare the paths for the current.</Prompt>
    <Segments value={kind} onChange={setKind} options={[{ value: 'series', label: 'Series (Fig. 11.6)' }, { value: 'parallel', label: 'Parallel (Fig. 11.7)' }]} />
    <Board alt={kind === 'series' ? 'Three resistors end to end in one path' : 'Three resistors side by side between two points'}>
      {kind === 'series' ? <SeriesNet rs={[0, 0, 0]} t={t} /> : <ParallelNet rs={[0, 0, 0]} t={t} currents={[0.5, 0.5, 0.5]} />}
      <Photo src={resistorImg} x={kind === 'series' ? 400 : 880} y={kind === 'series' ? 220 : 40} w={kind === 'series' ? 200 : 110} h={kind === 'series' ? 170 : 110} />
    </Board>
    <Caption term={kind === 'series' ? 'Series' : 'Parallel'}>{kind === 'series' ? 'The resistors are joined end to end. There is only one path, so the same current flows through each.' : 'The resistors are joined between the same two points. The current divides among the branches.'}</Caption>
  </>;
}

const TOKENS = [{ id: 'a', r: 2 }, { id: 'b', r: 3 }, { id: 'c', r: 6 }];
function DragResistorsStep() {
  const [kind, setKind] = useState('series');
  const [slots, setSlots] = useState({}); const [sel, setSel] = useState(null);
  const [drag, setDrag] = useState(null); // { id, x, y }
  const slotPos = kind === 'series' ? [{ x: 330, y: 150 }, { x: 500, y: 150 }, { x: 670, y: 150 }] : [{ x: 500, y: 150 }, { x: 500, y: 260 }, { x: 500, y: 370 }];
  const targets = slotPos.map((p, k) => ({ id: k, ...p }));
  const trayPos = (k) => ({ x: 280 + k * 220, y: 545 });
  const placed = Object.values(slots).map((id) => TOKENS.find((tk) => tk.id === id).r);
  const filled = slotPos.every((_, k) => slots[k]);
  const req = filled ? calculateEquivalentResistance(placed, kind) : null;
  const t = useTicker(filled);
  function put(k, id) { const next = {}; for (const [s, v] of Object.entries(slots)) if (v !== id) next[s] = v; next[k] = id; setSlots(next); setSel(null); }
  const dragId = React.useRef(null);
  const dragApi = useDrag({
    onMove: (p) => setDrag((d) => d && { ...d, x: p.x, y: p.y }),
    onEnd: (p, dist) => { const id = dragId.current; dragId.current = null; setDrag(null); if (id && dist > 8) { const tg = nearest(targets, p, 100); if (tg) put(tg.id, id); } },
  });
  return <>
    <Prompt kicker="Try">Drag the 2 Ω, 3 Ω and 6 Ω resistors into the gaps (or tap a resistor, then a gap).</Prompt>
    <Segments value={kind} onChange={(v) => { setKind(v); setSlots({}); }} options={[{ value: 'series', label: 'Series circuit' }, { value: 'parallel', label: 'Parallel circuit' }]} />
    <Board alt={`${kind} circuit with three gaps for resistors`} h={640}>
      {kind === 'series' ? <SeriesNet rs={[]} labels={false} t={filled ? t : null} current={filled ? 6 / req : 0} /> : <ParallelNet rs={[]} labels={false} t={filled ? t : null} currents={filled ? placed.map((r) => 6 / r) : []} />}
      {slotPos.map((p, k) => { const tk = TOKENS.find((x) => x.id === slots[k]); return <Tap key={k} x={p.x - 60} y={p.y - 40} w={120} h={80} label={tk ? `Gap ${k + 1}: ${tk.r} ohm` : `Empty gap ${k + 1}`} onTap={() => sel && put(k, sel)}>
        {tk ? <><ResistorSym x={p.x} y={p.y} /><T x={p.x} y={p.y - 26} size={24}>{`${tk.r} Ω`}</T></> : <><rect x={p.x - 55} y={p.y - 14} width="110" height="28" fill="#fff" /><rect x={p.x - 50} y={p.y - 26} width="100" height="52" rx="10" className="el-drop" /></>}
      </Tap>; })}
      <T x={940} y={300} size={24} muted>6 V</T>
      {TOKENS.map((tk, k) => { const used = Object.values(slots).includes(tk.id); const p = drag?.id === tk.id ? drag : trayPos(k);
        return <g key={tk.id} opacity={used && drag?.id !== tk.id ? 0.3 : 1} className={`el-tap ${sel === tk.id ? 'el-on' : ''}`} role="button" tabIndex={0} aria-label={`Resistor ${tk.r} ohm`}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(tk.id); } }}
          onClick={() => setSel(tk.id)}
          onPointerDown={(e) => { dragId.current = tk.id; setDrag({ id: tk.id, ...trayPos(k) }); setSel(tk.id); dragApi.dragProps.onPointerDown(e); }} style={{ cursor: 'grab', touchAction: 'none' }}>
          <rect className="el-hit" x={p.x - 85} y={p.y - 50} width="170" height="90" rx="12" />
          <line x1={p.x - 75} y1={p.y} x2={p.x + 75} y2={p.y} stroke="#1f2933" strokeWidth="4" /><ResistorSym x={p.x} y={p.y} />
          <T x={p.x} y={p.y - 24} size={26}>{`${tk.r} Ω`}</T>
        </g>; })}
    </Board>
    <div className="el-readout"><div><span>Equivalent resistance</span><strong>{req ? `${fmt(req)} Ω` : '—'}</strong></div><div><span>Current from 6 V</span><strong>{req ? `${fmt(6 / req)} A` : '—'}</strong></div></div>
    <Row><Button ghost onClick={() => { setSlots({}); setSel(null); }}>Clear</Button></Row>
    {req ? <Caption term={kind === 'series' ? `Rs = 2 + 3 + 6 = ${fmt(req)} Ω` : `1/Rp = 1/2 + 1/3 + 1/6 = 1, so Rp = ${fmt(req)} Ω`}>{kind === 'series' ? 'In series the resistances add, so the total is larger than the largest resistor.' : 'In parallel the total is smaller than the smallest resistor, so more current flows.'}</Caption>
      : <Caption term={sel ? `${TOKENS.find((x) => x.id === sel).r} Ω selected` : 'Fill all three gaps'}>{sel ? 'Now tap an empty gap.' : 'The meter reads once the circuit is complete.'}</Caption>}
  </>;
}

function PredictSystemStep() {
  const [pick, setPick] = useState(null);
  const rs = calculateEquivalentResistance([2, 3, 6], 'series'); const rp = calculateEquivalentResistance([2, 3, 6], 'parallel');
  return <>
    <Prompt kicker="Predict">The same three resistors (2 Ω, 3 Ω, 6 Ω) and the same 6 V battery. Which way draws more current?</Prompt>
    <div className="el-choices"><Button ghost={pick !== 's'} onClick={() => setPick('s')}>Series</Button><Button ghost={pick !== 'p'} onClick={() => setPick('p')}>Parallel</Button></div>
    <Board alt="Series and parallel arrangements side by side with their currents" h={420}>
      <Photo src={resistorImg} x={380} y={20} w={240} h={150} />
      {[{ k: 's', x: 40, label: 'Series', r: rs }, { k: 'p', x: 640, label: 'Parallel', r: rp }].map((c) => <g key={c.k}>
        <T x={c.x + 160} y={60} size={30}>{c.label}</T>
        <rect x={c.x + 20} y={240} width="280" height="40" rx="8" fill="#eef1f4" />
        {pick && <rect x={c.x + 20} y={240} width={Math.max(10, 280 * (6 / c.r) / 6)} height="40" rx="8" fill={c.k === 'p' ? GREEN : '#8b95a3'} style={{ transition: 'width .5s' }} />}
        <T x={c.x + 160} y={330} size={28}>{pick ? `R = ${fmt(c.r)} Ω` : 'R = ?'}</T>
        <T x={c.x + 160} y={380} size={28}>{pick ? `I = ${fmt(6 / c.r)} A` : 'I = ?'}</T>
      </g>)}
    </Board>
    {!pick ? <Caption term="Think">Adding a resistor in series adds to the path; adding one in parallel adds a new path.</Caption>
      : pick === 'p' ? <Caption term="Parallel draws more">Rp = 1 Ω, so I = 6 A. In series Rs = 11 Ω and I is only about 0.55 A.</Caption>
      : <Caption tone="warn" term="Not quite">Series gives 11 Ω and only about 0.55 A. Parallel gives 1 Ω and 6 A.</Caption>}
  </>;
}

/* ===================== 11.6.1 Resistors in series ===================== */
const SER_RS = [2, 4, 6];
function SameCurrentStep() {
  const m = calculateSeriesMeasurements({ resistors: SER_RS, voltage: 6 });
  const [pos, setPos] = useState(0); const [seen, setSeen] = useState([0]); const t = useTicker(true);
  const spots = [{ x: 215, y: 150 }, { x: 415, y: 150 }, { x: 585, y: 150 }, { x: 775, y: 150 }];
  const go = (k) => { setPos(k); if (!seen.includes(k)) setSeen([...seen, k]); };
  return <>
    <Prompt kicker="Try">Activity 11.4: move the ammeter to different places in the series circuit. Tap a dashed spot.</Prompt>
    <Board alt={`Ammeter at position ${pos + 1} reads ${fmt(m.totalCurrent)} amperes`}>
      <SeriesNet rs={SER_RS} t={t} current={m.totalCurrent} />
      {spots.map((s, k) => k === pos ? <MeterSym key={k} x={s.x} y={s.y} letter="A" /> : <Tap key={k} x={s.x - 35} y={s.y - 35} w={70} h={70} label={`Move the ammeter to spot ${k + 1}`} onTap={() => go(k)}><circle cx={s.x} cy={s.y} r="24" className="el-drop" /></Tap>)}
      <Dial x={500} y={360} r={85} value={m.totalCurrent} max={1} unit={`${fmt(m.totalCurrent)} A`} label="A" />
      <Photo src={ammeterImg} x={680} y={250} w={150} h={150} />
    </Board>
    <Row>{spots.map((_, k) => <Button key={k} ghost={pos !== k} onClick={() => go(k)}>{`Spot ${k + 1}`}</Button>)}</Row>
    <Caption term={seen.length >= 3 ? 'The same current everywhere' : `${fmt(m.totalCurrent)} A`}>{seen.length >= 3 ? 'In a series circuit the current is the same in every part.' : 'Try the other spots. Does the reading change?'}</Caption>
  </>;
}

function VoltagesAddStep() {
  const m = calculateSeriesMeasurements({ resistors: SER_RS, voltage: 6 });
  const [at, setAt] = useState(null); const [seen, setSeen] = useState([]); const t = useTicker(true);
  const xs = [330, 500, 670];
  const go = (k) => { setAt(k); if (!seen.includes(k)) setSeen([...seen, k]); };
  return <>
    <Prompt kicker="Count">Activity 11.5: tap each resistor to put the voltmeter across it.</Prompt>
    <Board alt="Series circuit; voltmeter across one resistor">
      <SeriesNet rs={SER_RS} t={t} current={m.totalCurrent} />
      {xs.map((x, k) => <Tap key={k} x={x - 60} y={80} w={120} h={110} label={`Put the voltmeter across R${k + 1}`} on={at === k} onTap={() => go(k)} />)}
      {at != null && <><Wire pts={[[xs[at] - 50, 150], [xs[at] - 50, 240], [xs[at] - 30, 240]]} color={GREEN} width={4} /><Wire pts={[[xs[at] + 50, 150], [xs[at] + 50, 240], [xs[at] + 30, 240]]} color={GREEN} width={4} /><MeterSym x={xs[at]} y={240} letter="V" /></>}
      {xs.map((x, k) => seen.includes(k) && <T key={k} x={x} y={330} size={28} fill={GREEN}>{`V${k + 1} = ${fmt(m.branches[k].voltage)} V`}</T>)}
      {seen.length === 3 && <T x={500} y={395} size={30}>{`V1 + V2 + V3 = ${fmt(m.branches.reduce((a, b) => a + b.voltage, 0))} V = V`}</T>}
    </Board>
    <Caption term={seen.length === 3 ? 'V = V1 + V2 + V3' : 'Same current, different voltages'}>{seen.length === 3 ? `The voltages add up to the battery's 6 V. Since each V = I R, the total resistance is Rs = R1 + R2 + R3 = ${fmt(m.equivalentResistance)} Ω.` : `The current is ${fmt(m.totalCurrent)} A in each. A bigger resistor has a bigger potential difference across it.`}</Caption>
  </>;
}

function BulbPair({ kind, off, onToggle, t }) {
  const gid = useGid('g');
  const lit = (k) => kind === 'series' ? off.length === 0 : !off.includes(k);
  const bx = [380, 620];
  return <>
    <GlowDef id={gid} />
    {kind === 'series' ? <>
      <Wire pts={[[150, 250], [150, 130], [850, 130], [850, 470], [150, 470], [150, 310]]} />
      {bx.map((x, k) => <g key={k}><BulbSym x={x} y={130} glow={lit(k) ? 1 : 0} gid={gid} /></g>)}
    </> : <>
      <Wire pts={[[150, 250], [150, 130], [850, 130], [850, 470], [150, 470], [150, 310]]} />
      {bx.map((x, k) => <g key={k}><Wire pts={[[x, 130], [x, 470]]} color={off.includes(k) ? '#c9ced6' : undefined} /><BulbSym x={x} y={300} vertical glow={lit(k) ? 1 : 0} gid={gid} /></g>)}
    </>}
    <CellSym x={150} y={280} n={4} vertical />
    {bx.map((x, k) => { const py = kind === 'series' ? 170 : 340; return <Tap key={k} x={x - 85} y={py - 10} w={170} h={140} label={`${off.includes(k) ? 'Put back' : 'Remove'} bulb ${k + 1}`} onTap={() => onToggle(k)}>
      <g opacity={off.includes(k) ? 0.3 : 1}><BulbPhoto src={bulbImg} x={x - 75} y={py} w={150} h={120} level={lit(k) ? 1 : 0} /></g>
    </Tap>; })}
    {kind === 'series' ? off.length === 0 && <Electrons pts={[[150, 250], [150, 130], [850, 130], [850, 470], [150, 470], [150, 310]]} t={t} /> : <Electrons pts={[[150, 250], [150, 130], [850, 130], [850, 470], [150, 470], [150, 310]]} t={t} speed={off.length === 2 ? 0 : 60} />}
  </>;
}

function BulbsStep({ kind }) {
  const [off, setOff] = useState([]); const t = useTicker(true);
  const toggle = (k) => setOff(off.includes(k) ? off.filter((x) => x !== k) : [...off, k]);
  return <>
    <Prompt kicker="Try">Tap a bulb to take it out of the {kind} circuit.</Prompt>
    <Board alt={`${kind} circuit with two bulbs; ${off.length} removed`}>
      <BulbPair kind={kind} off={off} onToggle={toggle} t={t} />
    </Board>
    <Row><Button ghost onClick={() => toggle(0)}>{off.includes(0) ? 'Put back bulb 1' : 'Remove bulb 1'}</Button><Button ghost onClick={() => toggle(1)}>{off.includes(1) ? 'Put back bulb 2' : 'Remove bulb 2'}</Button></Row>
    {kind === 'series'
      ? (off.length ? <Caption tone="warn" term="All bulbs go out">The series circuit has only one path. Breaking it anywhere stops the current everywhere.</Caption> : <Caption term="One path">Both bulbs glow with the same current.</Caption>)
      : (off.length === 1 ? <Caption term="The other bulb stays on">Each bulb has its own path across the battery. This is why the appliances in a house are joined in parallel.</Caption> : off.length === 2 ? <Caption tone="warn" term="Both removed">With no branch left, no current flows.</Caption> : <Caption term="Two paths">Each bulb gets the full potential difference of the battery.</Caption>)}
  </>;
}

/* ===================== 11.6.2 Resistors in parallel ===================== */
const PAR_RS = [5, 10, 30];
function ParallelMeterStep({ meter }) {
  const m = calculateParallelMeasurements({ resistors: PAR_RS, voltage: 6 });
  const [at, setAt] = useState(null); const [seen, setSeen] = useState([]); const t = useTicker(true);
  const ys = [150, 260, 370];
  const go = (k) => { setAt(k); if (!seen.includes(k)) setSeen([...seen, k]); };
  const isV = meter === 'V';
  return <>
    <Prompt kicker={isV ? 'Try' : 'Count'}>{isV ? 'Activity 11.6: tap a branch to put the voltmeter across that resistor.' : 'Tap each branch to put the ammeter in it, then compare with the total current.'}</Prompt>
    <Board alt="Three resistors in parallel across a 6 volt battery">
      <ParallelNet rs={PAR_RS} t={t} currents={m.branches.map((b) => b.current)} />
      {ys.map((y, k) => <Tap key={k} x={330} y={y - 45} w={340} h={90} label={`${isV ? 'Voltmeter across' : 'Ammeter in'} R${k + 1}`} on={at === k} onTap={() => go(k)} />)}
      {at != null && (isV
        ? <><Wire pts={[[430, ys[at]], [430, ys[at] + 42], [472, ys[at] + 42]]} color={GREEN} width={4} /><Wire pts={[[570, ys[at]], [570, ys[at] + 42], [528, ys[at] + 42]]} color={GREEN} width={4} /><g transform={`translate(0 ${ys[at] + 42}) scale(0.8) translate(0 ${-(ys[at] + 42)})`}><MeterSym x={625} y={ys[at] + 42} letter="V" /></g></>
        : <MeterSym x={370} y={ys[at]} letter="A" />)}
      {seen.map((k) => <T key={k} x={760} y={ys[k] - 14} anchor="start" size={24} fill={GREEN}>{isV ? '6 V' : `I${k + 1} = ${fmt(m.branches[k].current)} A`}</T>)}
      {!isV && seen.length === 3 && <T x={500} y={540} size={26}>{`I = I1 + I2 + I3 = ${fmt(m.totalCurrent)} A`}</T>}
      {isV && <Photo src={voltmeterImg} x={880} y={360} w={110} h={110} />}
    </Board>
    {isV ? <Caption term={seen.length >= 2 ? 'Same potential difference' : 'Voltmeter'}>{seen.length >= 2 ? 'Every branch has 6 V across it, the full potential difference of the battery.' : 'Compare the reading across different branches.'}</Caption>
      : <Caption term={seen.length === 3 ? `1/Rp = 1/5 + 1/10 + 1/30, Rp = ${fmt(m.equivalentResistance)} Ω` : 'Branch currents'}>{seen.length === 3 ? `The branch currents add up to the total current. The total resistance is less than the smallest resistor (5 Ω).` : 'The smallest resistor carries the largest current, since I = V / R.'}</Caption>}
  </>;
}

/* ===================== 11.7 Heating effect of electric current ===================== */
const HEATER_R = 20; // ohms, the electric iron of Question 3 (20 Ω, 5 A, 30 s)
function HeaterPhoto({ x, y, w, h, level }) {
  return <g pointerEvents="none">
    <image href={heaterImg} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet" style={{ filter: 'grayscale(1) brightness(0.55) contrast(1.1)' }} />
    <image href={heaterImg} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet" opacity={Math.max(0, Math.min(1, level))} style={{ transition: 'opacity .3s' }} />
  </g>;
}

function HeatGlowStep() {
  const [current, setCurrent] = useState(0); const time = 30;
  const heat = current > 0 ? calculateHeating({ current, resistance: HEATER_R, time }) : 0;
  return <>
    <Prompt kicker="Try">Pass a current through the heating element. Move the slider.</Prompt>
    <Board alt={`Heating element with ${current} amperes`} h={600}>
      <HeaterPhoto x={20} y={20} w={960} h={460} level={(current / 5) ** 2} />
      <T x={500} y={540} size={30}>{`H = I²Rt = ${fmt(current, 1)}² × ${HEATER_R} Ω × ${time} s = ${fmt(heat, 0)} J`}</T>
    </Board>
    <Slider label="Current" value={current} min={0} max={5} step={0.5} onChange={setCurrent} format={(v) => `${fmt(v, 1)} A`} left="Off" right="5 A" />
    <Caption term={current === 5 ? 'Question 3: 15 000 J' : "Joule's law of heating"}>{current === 5 ? 'An iron of 20 Ω taking 5 A produces 5² × 20 × 30 = 15 000 J in 30 s.' : 'The heat produced in a resistor is H = I²Rt. The element glows red when it gets very hot.'}</Caption>
  </>;
}

function DoubleCurrentStep() {
  const [pick, setPick] = useState(null);
  const h1 = calculateHeating({ current: 1, resistance: HEATER_R, time: 30 }); const h2 = calculateHeating({ current: 2, resistance: HEATER_R, time: 30 });
  return <>
    <Prompt kicker="Predict">The same element runs for the same time. The current is doubled from 1 A to 2 A. How much heat now?</Prompt>
    <div className="el-choices">{[['2', 'Twice'], ['4', 'Four times'], ['1', 'The same']].map(([v, l]) => <Button key={v} ghost={pick !== v} onClick={() => setPick(v)}>{l}</Button>)}</div>
    <Board alt="Heat at 1 A and 2 A" h={480}>
      <HeaterPhoto x={20} y={20} w={420} h={300} level={0.2} /><T x={230} y={360} size={26}>1 A</T>
      <HeaterPhoto x={560} y={20} w={420} h={300} level={pick ? 0.8 : 0.2} /><T x={770} y={360} size={26}>2 A</T>
      <rect x={60} y={400} width={pick ? 200 : 200} height="34" rx="8" fill="#c9732c" /><T x={160} y={466} size={24}>{`${fmt(h1, 0)} J`}</T>
      {pick && <><rect x={560} y={400} width={400} height="34" rx="8" fill={RED} style={{ transition: 'width .5s' }} /><T x={760} y={466} size={24}>{`${fmt(h2, 0)} J`}</T></>}
    </Board>
    {!pick ? <Caption term="H = I²Rt">Think about the square of the current.</Caption>
      : pick === '4' ? <Caption term="Four times">H depends on I², and 2² = 4. So 600 J becomes 2400 J.</Caption>
      : <Caption tone="warn" term="Not quite">H = I²Rt. Doubling I multiplies H by 2² = 4: 600 J becomes 2400 J.</Caption>}
  </>;
}

function CordStep() {
  const [part, setPart] = useState('element');
  const parts = { element: { label: 'Element (nichrome)', r: HEATER_R }, cord: { label: 'Cord (copper)', r: 0.05 } };
  const h = calculateHeating({ current: 4, resistance: parts[part].r, time: 60 });
  return <>
    <Prompt kicker="Think">The same 4 A flows through the cord and the element. Why does only the element glow? Compare them.</Prompt>
    <Segments value={part} onChange={setPart} options={Object.entries(parts).map(([value, p]) => ({ value, label: p.label }))} />
    <Board alt="The element of a heater and its copper cord" h={520}>
      <HeaterPhoto x={20} y={20} w={600} h={380} level={1} />
      <Photo src={nichromeImg} x={660} y={40} w={300} h={200} opacity={part === 'element' ? 1 : 0.35} />
      <path d="M 640 470 C 760 420, 860 520, 980 440" fill="none" stroke="#c46a2b" strokeWidth={part === 'cord' ? 14 : 8} strokeLinecap="round" opacity={part === 'cord' ? 1 : 0.4} />
      <T x={810} y={300} size={24}>{part === 'cord' ? 'Copper cord' : 'Nichrome element'}</T>
      <T x={320} y={470} size={28}>{`In 1 minute: H = ${fmt(h, 0)} J`}</T>
      {part === 'element' && <ellipse cx={308} cy={191} rx={120} ry={125} className="lk-ring" style={{ strokeWidth: 4 }} />}
    </Board>
    <Caption term={part === 'cord' ? 'Copper: tiny resistance' : 'Nichrome: large resistance'}>{part === 'cord' ? 'The cord has a resistance of about 0.05 Ω, so it produces very little heat and stays cool.' : 'With the same current, H = I²Rt is far larger in the high-resistance element, so it glows.'}</Caption>
  </>;
}

/* ===================== 11.7.1 Practical applications ===================== */
const DEVICES = [
  { id: 'iron', img: ironImg, label: 'Electric iron', text: 'A nichrome element heats the metal plate. Alloys do not oxidise readily at high temperature.' },
  { id: 'heater', img: heaterImg, label: 'Room heater', text: 'Its coil glows red hot and warms the room.' },
  { id: 'bulb', img: bulbImg, label: 'Electric bulb', text: 'The filament gets so hot that it gives out light as well as heat.' },
  { id: 'fuse', img: fuseImg, label: 'Fuse', text: 'A thin wire that melts when the current is too large, breaking the circuit.' },
];
function DevicesStep() {
  const [seen, setSeen] = useState([]); const [cur, setCur] = useState(null);
  const d = DEVICES.find((x) => x.id === cur);
  return <>
    <Prompt kicker="Explore">These devices use the heating effect of current. Tap each one.</Prompt>
    <Board alt="Electric iron, heater, bulb and fuse" h={520}>
      {DEVICES.map((x, k) => { const px = 20 + (k % 2) * 490; const py = 10 + Math.floor(k / 2) * 255; return <Tap key={x.id} x={px} y={py} w={470} h={245} label={x.label} on={cur === x.id} onTap={() => { setCur(x.id); if (!seen.includes(x.id)) setSeen([...seen, x.id]); }}>
        <Photo src={x.img} x={px} y={py} w={470} h={245} />
        {seen.includes(x.id) && <T x={px + 235} y={py + 230} size={26}>{x.label}</T>}
      </Tap>; })}
    </Board>
    <span className="lk-count">{seen.length} of {DEVICES.length} explored</span>
    {d ? <Caption term={d.label}>{d.text}</Caption> : <Caption term="Joule heating at work">Toasters, ovens, kettles and heaters also use it.</Caption>}
  </>;
}

function FilamentStep() {
  const [current, setCurrent] = useState(0.3);
  const level = current / 0.5; const temp = Math.round(20 + level * level * 2480);
  return <>
    <Prompt kicker="Observe">Raise the current through the tungsten filament of a bulb.</Prompt>
    <Board alt={`Bulb filament at about ${temp} degrees Celsius`} h={600}>
      <rect x={0} y={0} width={1000} height={600} fill="#111" />
      <image href={filamentImg} x={60} y={10} width={420} height={580} preserveAspectRatio="xMidYMid meet" style={{ filter: `grayscale(${1 - level}) brightness(${0.25 + 0.85 * level})`, transition: 'filter .3s' }} />
      <rect x={600} y={80} width={60} height={440} rx="30" fill="#333" stroke="#888" strokeWidth="3" />
      <rect x={606} y={86 + 428 * (1 - Math.min(1, temp / 3400))} width={48} height={428 * Math.min(1, temp / 3400)} rx="24" fill={temp > 1500 ? '#ffb02e' : '#c2412d'} style={{ transition: 'all .3s' }} />
      <line x1={590} y1={86 + 428 * (1 - 3380 / 3400)} x2={720} y2={86 + 428 * (1 - 3380 / 3400)} stroke="#fff" strokeWidth="3" strokeDasharray="8 6" />
      <text x={560} y={60} style={{ fontSize: 24, fill: '#fff', fontWeight: 600 }}>Tungsten melts at 3380 °C</text>
      <text x={690} y={330} style={{ fontSize: 34, fill: '#fff', fontWeight: 800 }}>{`≈ ${temp} °C`}</text>
    </Board>
    <Slider label="Current" value={current} min={0} max={0.5} step={0.05} onChange={setCurrent} format={(v) => `${fmt(v)} A`} left="Off" right="0.5 A" />
    <Caption term="Tungsten filament">{level > 0.8 ? 'The filament glows white hot but stays below the melting point of tungsten. The bulb is filled with nitrogen and argon to make the filament last longer.' : 'The filament must keep most of its heat so that it gets hot enough to give out light.'}</Caption>
  </>;
}

const RATINGS = [1, 2, 3, 5, 10];
function FuseStep() {
  const [rating, setRating] = useState(null);
  const current = 1000 / 220; const blown = rating != null && rating < current;
  return <>
    <Prompt kicker="Try">An electric iron uses 1 kW at 220 V. Choose the fuse for its circuit.</Prompt>
    <Segments value={rating} onChange={setRating} options={RATINGS.map((r) => ({ value: r, label: `${r} A` }))} label="Fuse rating" />
    <Board alt="Cartridge fuse in series with an electric iron" h={500}>
      <Photo src={fuseImg} x={20} y={20} w={440} h={300} />
      <Photo src={ironImg} x={540} y={20} w={440} h={300} />
      <Wire pts={[[60, 420], [200, 420]]} /><Wire pts={[[300, 420], [940, 420]]} />
      <rect x={200} y={395} width={100} height={50} rx="10" fill="#fff" stroke="#1f2933" strokeWidth="4" />
      {blown ? <><line x1={200} y1={420} x2={240} y2={420} stroke={RED} strokeWidth="4" /><line x1={262} y1={420} x2={300} y2={420} stroke={RED} strokeWidth="4" /><circle cx={240} cy={420} r="5" fill={RED} /><circle cx={262} cy={420} r="5" fill={RED} /></> : <line x1={200} y1={420} x2={300} y2={420} stroke="#1f2933" strokeWidth="3" />}
      <T x={250} y={480} size={24}>{rating ? `${rating} A fuse` : 'Fuse'}</T>
      <T x={680} y={480} size={24}>{`I = P / V = 1000 / 220 = ${(Math.floor(current * 100) / 100).toFixed(2)} A`}</T>
    </Board>
    {rating == null ? <Caption term="Fuse in series">The fuse is placed in series with the device. Its wire melts if the current is more than its rating.</Caption>
      : blown ? <Caption tone="bad" term="Fuse melts">The iron needs 4.54 A, more than {rating} A. The fuse wire melts and the iron will not work.</Caption>
      : rating === 5 ? <Caption term="5 A is right">The iron draws 4.54 A, just below 5 A. A larger current from a fault would melt the fuse.</Caption>
      : <Caption tone="warn" term="Too large">A 10 A fuse would let a dangerous current flow before it melts. Use the smallest rating above 4.54 A: 5 A.</Caption>}
  </>;
}

/* ===================== 11.8 Electric power ===================== */
function PowerBulbStep() {
  const [current, setCurrent] = useState(0.5); const V = 220;
  const p = calculatePower({ voltage: V, current, resistance: V / current }); const gid = useGid('p');
  return <>
    <Prompt kicker="Try">A bulb is connected to 220 V. Change the current it draws.</Prompt>
    <Board alt={`Bulb drawing ${current} amperes uses ${fmt(p.vi, 0)} watts`} h={520}>
      <GlowDef id={gid} />
      <BulbPhoto src={bulbImg} x={100} y={30} w={400} h={440} level={0.25 + 0.75 * current} />
      <Dial x={760} y={250} r={110} value={p.vi} max={220} unit={`${fmt(p.vi, 0)} W`} label="P" />
      <T x={760} y={420} size={28}>{`P = V I = 220 V × ${fmt(current)} A`}</T>
    </Board>
    <Slider label="Current" value={current} min={0.1} max={1} step={0.05} onChange={setCurrent} format={(v) => `${fmt(v)} A`} left="0.1 A" right="1 A" />
    <Caption term={`P = ${fmt(p.vi, 0)} W`}>{current === 0.5 ? 'NCERT example: 220 V × 0.50 A = 110 W.' : 'Electric power is the rate at which electric energy is used: P = VI = I²R = V²/R. The SI unit is the watt: 1 W = 1 V × 1 A.'}</Caption>
  </>;
}

function IronStep() {
  const [mode, setMode] = useState(840); const V = 220;
  const I = mode / V; const R = V / I;
  return <>
    <Prompt kicker="Count">NCERT example: an electric iron uses 840 W at maximum heat and 360 W at minimum. Switch its setting.</Prompt>
    <Segments value={mode} onChange={setMode} options={[{ value: 840, label: 'Maximum · 840 W' }, { value: 360, label: 'Minimum · 360 W' }]} label="Heat setting" />
    <Board alt={`Electric iron at ${mode} watts`} h={480}>
      <Photo src={ironImg} x={20} y={20} w={480} h={440} />
      <T x={740} y={120} size={30}>{`I = P / V = ${mode} / 220`}</T>
      <T x={740} y={170} size={34} fill={BLUE}>{`= ${fmt(I)} A`}</T>
      <T x={740} y={290} size={30}>{`R = V / I = 220 / ${fmt(I)}`}</T>
      <T x={740} y={340} size={34} fill={BLUE}>{`= ${fmt(R, 1)} Ω`}</T>
    </Board>
    <Caption term={mode === 840 ? 'More power, more current' : 'Less power, larger resistance'}>{mode === 840 ? 'At 840 W the iron draws 3.82 A and its resistance is about 57.6 Ω.' : 'At 360 W it draws 1.64 A; its resistance is about 134 Ω.'}</Caption>
  </>;
}

function EnergyStep() {
  const [days, setDays] = useState(0);
  const kwh = (400 * 8 * days) / 1000; const cost = kwh * 3;
  return <>
    <Prompt kicker="Count">NCERT example: a 400 W refrigerator runs 8 hours a day. Run it day by day and read the meter.</Prompt>
    <Board alt={`Energy meter after ${days} days: ${kwh} kilowatt hours`} h={520}>
      <Photo src={meterImg} x={20} y={20} w={440} h={480} />
      <rect x={520} y={70} width={440} height={100} rx="12" fill="#1f2933" />
      <text x={740} y={140} textAnchor="middle" style={{ fontSize: 56, fontFamily: 'monospace', fill: '#9ef0a5', fontWeight: 700 }}>{kwh.toFixed(1).padStart(6, '0')}</text>
      <T x={740} y={210} size={26}>kW h ("units")</T>
      <T x={740} y={300} size={26}>{`400 W × 8 h × ${days} days`}</T>
      <T x={740} y={350} size={30} fill={BLUE}>{`= ${fmt(kwh, 1)} kW h`}</T>
      <T x={740} y={430} size={30}>{`Cost at Rs 3.00 = Rs ${cost.toFixed(2)}`}</T>
    </Board>
    <Row><Button onClick={() => setDays(Math.min(30, days + 1))} disabled={days >= 30}>Run 1 day</Button><Button onClick={() => setDays(30)} ghost disabled={days >= 30}>Run 30 days</Button><Button ghost onClick={() => setDays(0)}>Reset</Button><span className="lk-count">{days} days</span></Row>
    <Caption term="1 kW h = 3.6 × 10⁶ J">{days === 30 ? 'In 30 days it uses 96 kW h, costing Rs 288.00. We pay for energy, not for electrons.' : 'Energy = power × time. The commercial unit is the kilowatt hour, called a "unit".'}</Caption>
  </>;
}

/* ===================== Lessons ===================== */
const LESSONS = {
  'ohms-law': {
    section: '11.4 Ohm’s law', title: 'Ohm’s law',
    steps: [{ id: 'setup', title: 'Set up the circuit', C: OhmSetupStep }, { id: 'measure', title: 'Read V and I', C: OhmMeasureStep }, { id: 'graph', title: 'The V–I graph', C: OhmGraphStep }],
    check: { question: 'For a fixed resistor, what happens to current when voltage doubles?', choices: [{ value: 'doubles', label: 'It doubles' }, { value: 'halves', label: 'It halves' }, { value: 'same', label: 'It stays the same' }], answer: 'doubles', explanation: 'Ohm’s law gives I = V/R, so current is directly proportional to voltage when resistance is constant.' },
  },
  'factors-resistance': {
    section: '11.5 Factors on which resistance depends', title: 'What changes resistance?',
    steps: [{ id: 'length', title: 'Length of the wire', C: () => <FactorStep vary="length" /> }, { id: 'area', title: 'Thickness of the wire', C: () => <FactorStep vary="area" /> }, { id: 'material', title: 'Material of the wire', C: () => <FactorStep vary="material" /> }],
    check: { question: 'If the wire gets thicker but material and length stay the same, what happens to resistance?', choices: [{ value: 'decreases', label: 'It decreases' }, { value: 'increases', label: 'It increases' }, { value: 'same', label: 'It stays the same' }], answer: 'decreases', explanation: 'Resistance is inversely proportional to the area of cross-section: R = ρl/A.' },
  },
  'resistance-system-resistors': {
    section: '11.6 Resistance of a system of resistors', title: 'Joining resistors',
    steps: [{ id: 'ways', title: 'Two ways to join', C: TwoWaysStep }, { id: 'drag', title: 'Build the circuit', C: DragResistorsStep }, { id: 'predict', title: 'Which draws more current?', C: PredictSystemStep }],
    check: { question: 'Which arrangement of the same resistors gives the smallest total resistance?', choices: [{ value: 'parallel', label: 'All in parallel' }, { value: 'series', label: 'All in series' }, { value: 'same', label: 'Both give the same' }], answer: 'parallel', explanation: 'In parallel, 1/Rp = 1/R1 + 1/R2 + …, so Rp is less than the smallest resistance.' },
  },
  'resistors-series': {
    section: '11.6.1 Resistors in series', title: 'Resistors in series',
    steps: [{ id: 'current', title: 'The same current', C: SameCurrentStep }, { id: 'voltages', title: 'Voltages add up', C: VoltagesAddStep }, { id: 'bulbs', title: 'Take out one bulb', C: () => <BulbsStep kind="series" /> }],
    check: { question: 'What is the same through each resistor in a series circuit?', choices: [{ value: 'current', label: 'Current' }, { value: 'voltage', label: 'Voltage' }, { value: 'resistance', label: 'Resistance' }], answer: 'current', explanation: 'A series circuit has only one path, so the same current passes through each component.' },
  },
  'resistors-parallel': {
    section: '11.6.2 Resistors in parallel', title: 'Resistors in parallel',
    steps: [{ id: 'voltage', title: 'The same voltage', C: () => <ParallelMeterStep meter="V" /> }, { id: 'currents', title: 'Currents add up', C: () => <ParallelMeterStep meter="A" /> }, { id: 'bulbs', title: 'Switch off one bulb', C: () => <BulbsStep kind="parallel" /> }],
    check: { question: 'What is the same across branches connected in parallel?', choices: [{ value: 'voltage', label: 'Voltage' }, { value: 'current', label: 'Current' }, { value: 'resistance', label: 'Resistance' }], answer: 'voltage', explanation: 'Each branch is connected across the same two points, so each gets the same potential difference.' },
  },
  'heating-effect-electric-current': {
    section: '11.7 Heating effect of electric current', title: 'Heating effect of current',
    steps: [{ id: 'glow', title: 'The element glows', C: HeatGlowStep }, { id: 'double', title: 'Double the current', C: DoubleCurrentStep }, { id: 'cord', title: 'Why the cord stays cool', C: CordStep }],
    check: { question: 'If current doubles for the same resistor and time, how does the heat produced change?', choices: [{ value: 'four', label: 'It becomes four times as large' }, { value: 'two', label: 'It doubles' }, { value: 'same', label: 'It stays the same' }], answer: 'four', explanation: 'H = I²Rt, so doubling I multiplies H by 2² = 4.' },
  },
  'practical-heating-effect': {
    section: '11.7.1 Practical applications of heating effect', title: 'Uses of the heating effect',
    steps: [{ id: 'devices', title: 'Devices that heat', C: DevicesStep }, { id: 'filament', title: 'The bulb filament', C: FilamentStep }, { id: 'fuse', title: 'Choose a fuse', C: FuseStep }],
    check: { question: 'Why is tungsten used for bulb filaments?', choices: [{ value: 'melting', label: 'It has a very high melting point' }, { value: 'cheap', label: 'It has very low resistance' }, { value: 'magnet', label: 'It is magnetic' }], answer: 'melting', explanation: 'Tungsten melts at 3380 °C, so the filament can glow white hot without melting.' },
  },
  'electric-power': {
    section: '11.8 Electric power', title: 'Electric power',
    steps: [{ id: 'pvi', title: 'P = V I', C: PowerBulbStep }, { id: 'iron', title: 'Current and resistance from power', C: IronStep }, { id: 'energy', title: 'Paying for energy', C: EnergyStep }],
    check: { question: 'What is the commercial unit of electric energy?', choices: [{ value: 'kwh', label: 'Kilowatt hour (kW h)' }, { value: 'watt', label: 'Watt (W)' }, { value: 'volt', label: 'Volt (V)' }], answer: 'kwh', explanation: '1 kW h, called one unit, is 1000 W used for one hour: 3.6 × 10⁶ J.' },
  },
};

export default function ElectricityLab({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['ohms-law'];
  return <LessonRunner lesson={lesson} topicId={topicId || 'ohms-law'} onSimulationActivity={onSimulationActivity} credits={credits} />;
}
