import React, { useState } from 'react';
import './LifeProcessesLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Picture, Arrow, useTicker, useDrag } from '../lesson/LessonKit.jsx';
import {
  PROCESS_ORGANS, CANAL_ORDER, AIR_PATH, URINE_PATH, NEPHRON_ORDER, isNextInOrder, JUICES, JUICE_SOURCE,
  NUTRITION_MODE, HETEROTROPH_STRATEGY, tubuleDecision, kidneyOutput, DAILY_FILTRATE_LITRES, AMOEBA_STAGES,
  RESPIRATION_PATHWAYS, RELATIVE_ENERGY, chestVolume, plantGasExchange, phloemTranslocation, xylemFlow, HEART_FLOW,
} from './lifeProcessesModel.js';
import organsSrc from '../assets/life-processes/organs.webp';
import digestiveSrc from '../assets/life-processes/digestive.webp';
import villiSrc from '../assets/life-processes/villi.webp';
import respiratorySrc from '../assets/life-processes/respiratory.webp';
import alveoliSrc from '../assets/life-processes/alveoli.webp';
import cardiovascularSrc from '../assets/life-processes/cardiovascular.webp';
import bloodCellsSrc from '../assets/life-processes/blood-cells.webp';
import urinarySrc from '../assets/life-processes/urinary.webp';
import nephronSrc from '../assets/life-processes/nephron.webp';
import amoebaSrc from '../assets/life-processes/amoeba.webp';
import parameciumSrc from '../assets/life-processes/paramecium.webp';
import breadMouldSrc from '../assets/life-processes/bread-mould.webp';
import cuscutaSrc from '../assets/life-processes/cuscuta.webp';
import leafSectionSrc from '../assets/life-processes/leaf-section.webp';
import leafVariegatedSrc from '../assets/life-processes/leaf-variegated.webp';
import leafIodineSrc from '../assets/life-processes/leaf-iodine.webp';
import stomaOpenSrc from '../assets/life-processes/stoma-open.webp';
import stomaClosedSrc from '../assets/life-processes/stoma-closed.webp';
import vascularSrc from '../assets/life-processes/vascular-bundle.webp';
import plantCuttingSrc from '../assets/life-processes/plant-cutting.webp';
import plantPotSrc from '../assets/life-processes/plant-pot.webp';
import yeastSrc from '../assets/life-processes/yeast.webp';
import mitochondriaSrc from '../assets/life-processes/mitochondria.webp';
import resinSrc from '../assets/life-processes/resin.webp';
import heartChestSrc from '../assets/life-processes/heart-in-chest.webp';
import heartSectionSrc from '../assets/life-processes/heart-section.webp';
import heartRelaxedSrc from '../assets/life-processes/heart-relaxed.webp';
import heartContractSrc from '../assets/life-processes/heart-contract.webp';
import allCredits from '../assets/life-processes/credits.json';

// Class 10 Science, Chapter 5 "Life Processes": one realistic lesson per topic.
// Real medical illustrations and photos; SVG overlays (rings, arrows, dots, chips) are drawn in each image's pixel units.

const IMG = {
  organs: { src: organsSrc, w: 750, h: 1500, file: 'organs.webp' },
  digestive: { src: digestiveSrc, w: 1000, h: 1000, file: 'digestive.webp' },
  villi: { src: villiSrc, w: 1000, h: 750, file: 'villi.webp' },
  respiratory: { src: respiratorySrc, w: 1000, h: 800, file: 'respiratory.webp' },
  alveoli: { src: alveoliSrc, w: 1000, h: 758, file: 'alveoli.webp' },
  cardiovascular: { src: cardiovascularSrc, w: 1000, h: 1000, file: 'cardiovascular.webp' },
  bloodCells: { src: bloodCellsSrc, w: 500, h: 326, file: 'blood-cells.webp' },
  urinary: { src: urinarySrc, w: 1000, h: 1000, file: 'urinary.webp' },
  nephron: { src: nephronSrc, w: 1000, h: 1000, file: 'nephron.webp' },
  amoeba: { src: amoebaSrc, w: 1000, h: 746, file: 'amoeba.webp' },
  paramecium: { src: parameciumSrc, w: 500, h: 380, file: 'paramecium.webp' },
  mould: { src: breadMouldSrc, w: 1000, h: 750, file: 'bread-mould.webp' },
  cuscuta: { src: cuscutaSrc, w: 1000, h: 748, file: 'cuscuta.webp' },
  leafSection: { src: leafSectionSrc, w: 1000, h: 668, file: 'leaf-section.webp' },
  leafVariegated: { src: leafVariegatedSrc, w: 563, h: 474, file: 'leaf-variegated.webp' },
  leafIodine: { src: leafIodineSrc, w: 563, h: 474, file: 'leaf-iodine.webp' },
  stomaOpen: { src: stomaOpenSrc, w: 1000, h: 564, file: 'stoma-open.webp' },
  stomaClosed: { src: stomaClosedSrc, w: 1000, h: 564, file: 'stoma-closed.webp' },
  vascular: { src: vascularSrc, w: 1000, h: 596, file: 'vascular-bundle.webp' },
  cutting: { src: plantCuttingSrc, w: 1000, h: 1228, file: 'plant-cutting.webp' },
  pot: { src: plantPotSrc, w: 1000, h: 666, file: 'plant-pot.webp' },
  yeast: { src: yeastSrc, w: 960, h: 720, file: 'yeast.webp' },
  mito: { src: mitochondriaSrc, w: 500, h: 376, file: 'mitochondria.webp' },
  resin: { src: resinSrc, w: 1000, h: 750, file: 'resin.webp' },
  heartChest: { src: heartChestSrc, w: 1000, h: 1000, file: 'heart-in-chest.webp' },
  heartSection: { src: heartSectionSrc, w: 1000, h: 1000, file: 'heart-section.webp' },
  heartRelaxed: { src: heartRelaxedSrc, w: 1000, h: 834, file: 'heart-relaxed.webp' },
  heartContract: { src: heartContractSrc, w: 1000, h: 834, file: 'heart-contract.webp' },
};

const creditsFor = (names) => allCredits.filter((c) => names.some((n) => IMG[n].file === c.file));

const O2 = '#d0342c';   // oxygen-rich
const CO2 = '#5b6470';  // carbon dioxide
const FOOD = '#d88a1a'; // digested food
const WATER = '#287fd1';
/* ------------------------------------------------------------------ */
/* Shared step patterns (all built from LessonKit)                     */
/* ------------------------------------------------------------------ */

const FONT = '700 30px Inter, "Segoe UI", system-ui, sans-serif';

// "Tap a part to zoom in": segmented buttons zoom the picture and ring the part.
function ZoomStep({ kicker = 'Explore', prompt, img, alt, options, children }) {
  const [value, setValue] = useState(options[0].value);
  const o = options.find((x) => x.value === value);
  return <>
    <Prompt kicker={kicker}>{prompt}</Prompt>
    <Segments value={value} onChange={setValue} options={options.map(({ value: v, label }) => ({ value: v, label }))} />
    <Picture src={img.src} w={img.w} h={img.h} alt={alt} zoom={o.zoom || null} ring={o.ring || null}>{children?.(value)}</Picture>
    <Caption term={o.term}>{o.text}</Caption>
  </>;
}

// Tap the parts of a picture; the chosen part gets a ring and a caption.
function TapStep({ kicker = 'Explore', prompt, img, alt, parts, intro, children }) {
  const [id, setId] = useState(null);
  const [seen, setSeen] = useState(() => new Set());
  const p = parts.find((x) => x.id === id);
  const tap = (pid) => { setId(pid); setSeen((s) => new Set(s).add(pid)); };
  return <>
    <Prompt kicker={kicker}>{prompt}</Prompt>
    <Picture src={img.src} w={img.w} h={img.h} alt={alt} parts={parts} activePart={id} onPart={tap} ring={p?.ring || (p && ringOf(p))}>
      {children?.(id)}
    </Picture>
    <Row><span className="lp-count">{seen.size} of {parts.length} parts found</span></Row>
    {p ? <Caption term={p.label}>{p.text}</Caption> : <Caption term={intro.term}>{intro.text}</Caption>}
  </>;
}

const ringOf = (p) => ({ cx: p.x + p.w / 2, cy: p.y + p.h / 2, rx: p.w / 2 + 8, ry: p.h / 2 + 8 });
const centreOf = (p) => p.at || { x: p.x + p.w / 2, y: p.y + p.h / 2 };

// Numbered marker on a picture.
function Marker({ x, y, n, color = '#2f5fd0', r = 26 }) {
  return <g pointerEvents="none"><circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={r / 5} />
    <text x={x} y={y + r * 0.38} textAnchor="middle" fill="#fff" style={{ font: `700 ${Math.round(r * 1.08)}px Inter, system-ui, sans-serif` }}>{n}</text></g>;
}

// Tap the parts in order; numbered markers and arrows build up along the path.
function OrderStep({ kicker = 'Try', prompt, img, alt, parts, order, start, done: doneText, color = '#287fd1', colorAt, r = 26, width = 8 }) {
  const [done, setDone] = useState(0);
  const [miss, setMiss] = useState(null);
  const byId = Object.fromEntries(parts.map((p) => [p.id, p]));
  const path = order.slice(0, done).map((id) => byId[id]);
  const tap = (raw) => {
    if (done >= order.length) return;
    const id = byId[raw]?.alias || raw;
    if (isNextInOrder(order, done, id)) { setDone(done + 1); setMiss(null); } else setMiss(byId[raw]);
  };
  const last = path[path.length - 1];
  const tint = (i) => colorAt?.(i) || color;
  return <>
    <Prompt kicker={kicker}>{prompt}</Prompt>
    <Picture src={img.src} w={img.w} h={img.h} alt={alt} parts={parts} onPart={tap}>
      {path.slice(1).map((p, i) => { const a = centreOf(path[i]); const b = centreOf(p); return <Arrow key={p.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} color={tint(i + 1)} width={width} head={width * 3} />; })}
      {path.map((p, i) => { const c = centreOf(p); return <Marker key={p.id} x={c.x} y={c.y} n={i + 1} r={r} color={tint(i)} />; })}
    </Picture>
    <Row><span className="lp-count">{done} of {order.length} parts</span><Button ghost onClick={() => { setDone(0); setMiss(null); }}>Reset</Button></Row>
    {miss ? <Caption tone="warn" term="Not yet">{miss.later || `The ${miss.label.toLowerCase()} comes later.`} What comes after the {last ? last.label.toLowerCase() : 'start'}?</Caption>
      : done === order.length ? <Caption term={doneText.term}>{doneText.text}</Caption>
      : done ? <Caption term={last.label}>{last.note}</Caption>
      : <Caption term={start.term}>{start.text}</Caption>}
  </>;
}

// Two pictures of the same size; the second fades in as t goes from 0 to 1.
function CrossFade({ a, b, alt, t, children }) {
  return <div className="lp-stack">
    <Picture src={a.src} w={a.w} h={a.h} alt={alt} />
    <div className="lp-stack-top" style={{ opacity: t }}><Picture src={b.src} w={b.w} h={b.h} alt="" /></div>
    {children && <div className="lp-stack-top"><Picture src={TRANSPARENT} w={a.w} h={a.h} alt="" background="transparent">{children}</Picture></div>}
  </div>;
}
const TRANSPARENT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

// Show one picture at a time and sort it with a choice button.
function SortStep({ kicker = 'Try', prompt, items, choices, answerOf, doneText }) {
  const [i, setI] = useState(0);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const item = items[Math.min(i, items.length - 1)];
  const finished = i >= items.length;
  const pick = (v) => {
    if (result) return;
    const ok = answerOf(item.id) === v;
    setResult({ ok, v }); if (ok) setScore(score + 1);
  };
  const next = () => { setI(i + 1); setResult(null); };
  return <>
    <Prompt kicker={kicker}>{prompt}</Prompt>
    <Picture src={item.img.src} w={item.img.w} h={item.img.h} alt={item.alt} zoom={item.zoom || null} />
    <Row><span className="lp-count">{finished ? items.length : i + 1} of {items.length}: <b>{item.name}</b></span></Row>
    {!finished && <Row>{choices.map((c) => <Button key={c.value} ghost={!(result && result.v === c.value)} active={result?.v === c.value && result.ok} onClick={() => pick(c.value)}>{c.label}</Button>)}
      {result && <Button onClick={next}>{i === items.length - 1 ? 'Finish' : 'Next picture'}</Button>}</Row>}
    {finished ? <Caption term={`${score} of ${items.length} right`}>{doneText}</Caption>
      : result ? <Caption tone={result.ok ? 'good' : 'warn'} term={result.ok ? 'Right' : 'Not quite'}>{item.why}</Caption>
      : <Caption term={item.name}>{item.hint}</Caption>}
  </>;
}

// Predict first, then reveal. Choices are buttons; the reveal shows the result caption.
function PredictRow({ choices, answer, picked, onPick }) {
  return <Row>{choices.map((c) => <Button key={c.value} ghost={picked !== c.value} active={picked === c.value && c.value === answer} onClick={() => onPick(c.value)}>{c.label}</Button>)}</Row>;
}

// A label chip drawn on the picture. Drag it, or press Enter on it and then tap a target.
function Chip({ chip, pos, selected, placed, onSelect, onDrop, size = 30 }) {
  const [drag, setDrag] = useState(null);
  const { dragProps } = useDrag({
    onStart: () => { onSelect(chip.id); },
    onMove: (p) => setDrag(p),
    onEnd: (p, moved) => { setDrag(null); if (moved > 12) onDrop(chip.id, p); },
  });
  const at = drag || pos;
  const wide = Math.max(140, chip.label.length * size * 0.56 + size * 1.2);
  const hgt = size * 1.7;
  return <g className={`lp-chip ${selected ? 'sel' : ''} ${placed ? 'placed' : ''}`} transform={`translate(${at.x - wide / 2} ${at.y - hgt / 2})`}
    {...(placed ? {} : dragProps)} role="button" tabIndex={placed ? -1 : 0} aria-pressed={selected} aria-label={`${chip.label}${placed ? ', placed' : ''}`}
    onKeyDown={(e) => { if (!placed && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect(chip.id); } }}>
    <rect width={wide} height={hgt} rx={hgt / 2} strokeWidth={size / 9} />
    <text x={wide / 2} y={hgt / 2 + size * 0.36} textAnchor="middle" style={{ fontSize: size }}>{chip.label}</text>
  </g>;
}

// Drag chips onto targets on a picture. check(chipId, targetId) -> { ok, text }.
function DropStep({ kicker = 'Try', prompt, img, alt, chips, targets, check, intro, doneText, size = 30 }) {
  const [placed, setPlaced] = useState({}); // chipId -> targetId
  const [sel, setSel] = useState(null);
  const [msg, setMsg] = useState(null);
  const tryPlace = (chipId, targetId) => {
    if (!chipId || placed[chipId]) return;
    const r = check(chipId, targetId);
    setMsg({ ...r, chip: chips.find((c) => c.id === chipId).label });
    if (r.ok) { setPlaced({ ...placed, [chipId]: targetId }); setSel(null); }
  };
  const dropAt = (chipId, p) => {
    const t = targets.find((x) => p.x >= x.x && p.x <= x.x + x.w && p.y >= x.y && p.y <= x.y + x.h);
    if (t) tryPlace(chipId, t.id); else setMsg({ ok: false, text: 'Drop it on a part of the picture.', chip: chips.find((c) => c.id === chipId).label });
  };
  const all = chips.every((c) => placed[c.id]);
  const slotOf = (chip) => {
    const t = targets.find((x) => x.id === placed[chip.id]);
    const same = chips.filter((c) => placed[c.id] === t.id);
    const k = same.findIndex((c) => c.id === chip.id);
    const base = t.label_at || { x: t.x + t.w / 2, y: t.y + t.h / 2 };
    return { x: base.x, y: base.y + k * size * 1.9 };
  };
  return <>
    <Prompt kicker={kicker}>{prompt}</Prompt>
    <Picture src={img.src} w={img.w} h={img.h} alt={alt} parts={targets} onPart={(tid) => sel && tryPlace(sel, tid)}>
      {chips.map((c) => <Chip key={c.id} chip={c} size={size} pos={placed[c.id] ? slotOf(c) : c} selected={sel === c.id} placed={!!placed[c.id]}
        onSelect={setSel} onDrop={dropAt} />)}
    </Picture>
    <Row><span className="lp-count">{Object.keys(placed).length} of {chips.length} placed</span>
      <Button ghost onClick={() => { setPlaced({}); setSel(null); setMsg(null); }}>Reset</Button></Row>
    {all ? <Caption term={doneText.term}>{doneText.text}</Caption>
      : msg ? <Caption tone={msg.ok ? 'good' : 'warn'} term={msg.ok ? msg.chip : 'Not there'}>{msg.text}</Caption>
      : sel ? <Caption term={chips.find((c) => c.id === sel).label}>Now tap the part of the picture where it belongs.</Caption>
      : <Caption term={intro.term}>{intro.text}</Caption>}
  </>;
}

// Dots that move from a to b over and over (gas, water, food). t in seconds.
function FlowDots({ a, b, t, n = 5, r = 9, color = '#287fd1', speed = 0.5, label }) {
  return <g pointerEvents="none">
    {Array.from({ length: n }, (_, i) => {
      const f = ((t * speed + i / n) % 1 + 1) % 1;
      return <circle key={i} cx={a.x + (b.x - a.x) * f} cy={a.y + (b.y - a.y) * f} r={r} fill={color} stroke="#fff" strokeWidth={r / 3} opacity={Math.sin(f * Math.PI) * 0.9 + 0.1} />;
    })}
    {label && <text x={label.x} y={label.y} textAnchor={label.anchor || 'middle'} className="lp-svg-text" style={{ fontSize: label.size || 30, fill: color }}>{label.text}</text>}
  </g>;
}

/* ------------------------------------------------------------------ */
/* 5.1 What are life processes?                                        */
/* ------------------------------------------------------------------ */

const ORGAN_ZOOM = [
  { value: 'body', label: 'Whole body', term: 'Life processes go on all the time', text: 'Even when you sleep, your organs keep working. Together these maintenance jobs are called life processes.' },
  { value: 'lungs', label: 'Lungs', zoom: { x: 170, y: 420, w: 420, h: 330 }, ring: { cx: 385, cy: 590, rx: 200, ry: 140 }, term: 'Respiration', text: 'The lungs take in oxygen. Cells use it to break down food and release energy.' },
  { value: 'heart', label: 'Heart', zoom: { x: 320, y: 600, w: 210, h: 190 }, ring: { cx: 425, cy: 700, rx: 75, ry: 62 }, term: 'Transportation', text: 'The heart pumps blood that carries food and oxygen to every cell and takes wastes away.' },
  { value: 'gut', label: 'Stomach and intestines', zoom: { x: 180, y: 700, w: 420, h: 520 }, ring: { cx: 390, cy: 960, rx: 190, ry: 240 }, term: 'Nutrition', text: 'Food from outside is broken down here and taken into the blood. Food gives energy and raw material to grow.' },
];

function IntroOrgansStep() {
  return <ZoomStep prompt="Tap a part to zoom in." img={IMG.organs} alt="Organs in the human chest and abdomen" options={ORGAN_ZOOM} />;
}

function IntroDiffusionStep() {
  const [pick, setPick] = useState(null);
  const t = useTicker(true);
  const right = pick === 'no';
  // oxygen dots diffusing in from all round the Amoeba's surface
  const dots = [[150, 120, 300, 300], [560, 120, 420, 260], [700, 330, 520, 360], [620, 640, 480, 500], [180, 560, 320, 450], [80, 360, 260, 370]];
  return <>
    <Prompt kicker="Predict">An Amoeba is one cell. Oxygen reaches it by diffusion through its surface. Is diffusion enough for all the cells of your body?</Prompt>
    <Picture src={pick ? IMG.organs.src : IMG.amoeba.src} w={pick ? IMG.organs.w : IMG.amoeba.w} h={pick ? IMG.organs.h : IMG.amoeba.h}
      zoom={pick ? { x: 140, y: 260, w: 480, h: 680 } : null}
      alt={pick ? 'Lungs, heart and blood vessels inside the body' : 'Amoeba under a microscope with oxygen diffusing in'}>
      {!pick && dots.map(([x1, y1, x2, y2], i) => <FlowDots key={i} a={{ x: x1, y: y1 }} b={{ x: x2, y: y2 }} t={t} n={3} r={11} color={O2} speed={0.35} />)}
      {!pick && <text x="40" y="60" className="lp-svg-text" style={{ fontSize: 32, fill: O2 }}>O₂ diffuses in through the surface</text>}
    </Picture>
    <PredictRow choices={[{ value: 'yes', label: 'Yes, diffusion is enough' }, { value: 'no', label: 'No, it is too slow' }]} answer="no" picked={pick} onPick={setPick} />
    {pick ? <Caption tone={right ? 'good' : 'warn'} term={right ? 'Right: diffusion is not enough' : 'Not quite'}>Most of your cells are deep inside the body, far from the air. Diffusion is too slow to reach them, so special organs take in oxygen and blood carries it to every cell.</Caption>
      : <Caption term="One cell">The whole surface of an Amoeba touches water, so food and oxygen can enter and wastes can leave directly.</Caption>}
  </>;
}

const INTRO_PARTS = {
  organs: [
    { id: 'lungs', label: 'Lungs', x: 205, y: 480, w: 140, h: 220 },
    { id: 'lungs-2', alias: 'lungs', label: 'Lungs', x: 420, y: 470, w: 145, h: 180 },
    { id: 'heart', label: 'Heart', x: 365, y: 655, w: 120, h: 95 },
    { id: 'liver', label: 'Liver', x: 200, y: 725, w: 160, h: 105 },
    { id: 'stomach', label: 'Stomach', x: 445, y: 795, w: 110, h: 80 },
    { id: 'small-intestine', label: 'Small intestine', x: 285, y: 905, w: 220, h: 210 },
  ],
  urinary: [
    { id: 'kidneys', label: 'Kidney', x: 330, y: 200, w: 125, h: 165 },
    { id: 'kidneys-2', alias: 'kidneys', label: 'Kidney', x: 540, y: 195, w: 125, h: 170 },
    { id: 'bladder', label: 'Urinary bladder', x: 445, y: 570, w: 105, h: 60 },
  ],
};
const INTRO_QUESTIONS = [
  { process: 'nutrition', img: 'organs', ask: 'Tap an organ where food is broken down and taken in.', yes: 'Food is digested in the stomach and small intestine, then absorbed into the blood.' },
  { process: 'respiration', img: 'organs', ask: 'Tap the organ that takes in oxygen.', yes: 'The lungs take in oxygen and give out carbon dioxide.' },
  { process: 'transportation', img: 'organs', ask: 'Tap the organ that pumps blood around the body.', yes: 'The heart pumps blood through the blood vessels to every part of the body.' },
  { process: 'excretion', img: 'urinary', ask: 'Tap the organ that removes nitrogen wastes from the blood.', yes: 'The kidneys filter wastes such as urea out of the blood and make urine.' },
];

function IntroMatchStep() {
  const [q, setQ] = useState(0);
  const [msg, setMsg] = useState(null);
  const cur = INTRO_QUESTIONS[Math.min(q, INTRO_QUESTIONS.length - 1)];
  const done = q >= INTRO_QUESTIONS.length;
  const parts = INTRO_PARTS[cur.img];
  const tap = (id) => {
    if (done) return;
    const part = parts.find((p) => p.id === id); const organ = part.alias || id;
    if (PROCESS_ORGANS[cur.process].includes(organ)) { setMsg({ ok: true, term: `${part.label}: ${cur.process}`, text: cur.yes, ring: ringOf(part), img: cur.img }); setQ(q + 1); }
    else setMsg({ ok: false, term: 'Not this one', text: `The ${part.label.toLowerCase()} does a different job. Try another organ.` });
  };
  const img = IMG[done ? 'urinary' : cur.img];
  return <>
    <Prompt kicker="Try">{done ? 'All four life processes matched.' : cur.ask}</Prompt>
    <Picture src={img.src} w={img.w} h={img.h} alt="Body organs; tap the organ for the life process" parts={done ? [] : parts} onPart={tap}
      zoom={(done ? 'urinary' : cur.img) === 'urinary' ? { x: 250, y: 150, w: 500, h: 520 } : { x: 150, y: 420, w: 450, h: 740 }} ring={msg?.ok && msg.img === (done ? 'urinary' : cur.img) ? msg.ring : null} />
    <Row><span className="lp-count">{Math.min(q, 4)} of 4 life processes</span>{done && <Button ghost onClick={() => { setQ(0); setMsg(null); }}>Again</Button>}</Row>
    {done ? <Caption term="Life processes">Nutrition, respiration, transportation and excretion together keep the body maintained and alive.</Caption>
      : msg ? <Caption tone={msg.ok ? 'good' : 'warn'} term={msg.term}>{msg.text}</Caption>
      : <Caption term={cur.process[0].toUpperCase() + cur.process.slice(1)}>Find the organ that does this job.</Caption>}
  </>;
}

/* ------------------------------------------------------------------ */
/* 5.2 Nutrition                                                       */
/* ------------------------------------------------------------------ */

const NUTRITION_ITEMS = [
  { id: 'plant', name: 'Green plant', img: IMG.leafVariegated, alt: 'Green leaves of a plant', hint: 'Does it make its own food from carbon dioxide and water?', why: 'Green plants use sunlight and chlorophyll to make food from carbon dioxide and water. They are autotrophs.' },
  { id: 'mould', name: 'Bread mould', img: IMG.mould, alt: 'Mould growing on bread', hint: 'Where does the mould get its food?', why: 'Mould is a fungus. It cannot make food; it breaks down the bread and absorbs it. It is a heterotroph.' },
  { id: 'amoeba', name: 'Amoeba', img: IMG.amoeba, alt: 'Amoeba under a microscope', hint: 'Does it have chlorophyll?', why: 'Amoeba takes in other tiny organisms as food. It is a heterotroph.' },
  { id: 'cuscuta', name: 'Cuscuta (amar-bel)', img: IMG.cuscuta, alt: 'Yellow threads of Cuscuta on a green plant', hint: 'It is a plant, but look at its colour.', why: 'Cuscuta has no green leaves. It takes food from the plant it grows on, so it is a heterotroph.' },
];

function NutritionSortStep() {
  return <SortStep prompt="Is it an autotroph (makes its own food) or a heterotroph (uses food made by others)?" items={NUTRITION_ITEMS}
    choices={[{ value: 'autotroph', label: 'Autotroph' }, { value: 'heterotroph', label: 'Heterotroph' }]} answerOf={(id) => NUTRITION_MODE[id]}
    doneText="Autotrophs (green plants and some bacteria) make food from simple inorganic substances. Heterotrophs, such as animals and fungi, depend on them directly or indirectly." />;
}

function NutritionStarchStep() {
  const [found, setFound] = useState(false);
  const parts = [{ id: 'dark', label: 'Blue-black part', x: 190, y: 250, w: 80, h: 130 }, { id: 'dark2', label: 'Blue-black part', x: 300, y: 20, w: 80, h: 150 }];
  return <>
    <Prompt kicker="Observe">These leaves were tested with iodine. Iodine turns starch blue-black. Tap a part that has starch.</Prompt>
    <Picture src={IMG.leafIodine.src} w={IMG.leafIodine.w} h={IMG.leafIodine.h} alt="Leaves after the iodine test: blue-black patches show starch" parts={parts} onPart={() => setFound(true)} ring={found ? { cx: 230, cy: 315, rx: 60, ry: 85 } : null} />
    {found ? <Caption term="Starch: the plant's food store">Food the plant does not use at once is stored as starch. We store some of the energy from our food as glycogen.</Caption>
      : <Caption term="Iodine test">Blue-black means starch is present. Yellow-brown means no starch.</Caption>}
  </>;
}

function NutritionEnzymeStep() {
  return <ZoomStep kicker="Explore" prompt="Heterotrophs must break complex food into simple pieces. Tap a part to zoom in." img={IMG.digestive} alt="Human digestive system" options={[
    { value: 'all', label: 'Digestive system', term: 'Complex food', text: 'Our food has starch, proteins and fats. They are too big to be absorbed, so they must be broken down.' },
    { value: 'mouth', label: 'Mouth', zoom: { x: 440, y: 100, w: 220, h: 150 }, ring: { cx: 555, cy: 175, rx: 70, ry: 50 }, term: 'Enzymes', text: 'Bio-catalysts called enzymes break complex substances into simpler ones. Saliva has an enzyme that acts on starch.' },
    { value: 'gut', label: 'Small intestine', zoom: { x: 380, y: 450, w: 280, h: 260 }, ring: { cx: 515, cy: 590, rx: 110, ry: 95 }, term: 'Simple molecules', text: 'The simple molecules pass into the blood and reach every cell.' },
  ]} />;
}

/* ------------------------------------------------------------------ */
/* 5.2.1 Autotrophic nutrition                                         */
/* ------------------------------------------------------------------ */

const LEAF_PARTS = [
  { id: 'chloroplast', label: 'Chloroplast', x: 780, y: 250, w: 60, h: 60, text: 'The green dots are chloroplasts. They contain chlorophyll, which absorbs light energy.' },
  { id: 'palisade', label: 'Palisade cells', x: 222, y: 225, w: 120, h: 125, text: 'Tall cells packed with chloroplasts, just under the upper surface where the light falls.' },
  { id: 'spongy', label: 'Spongy cells and air spaces', x: 240, y: 390, w: 130, h: 105, text: 'Loosely packed cells with air spaces. Carbon dioxide spreads through these spaces to the cells.' },
  { id: 'stoma', label: 'Stoma', x: 395, y: 548, w: 110, h: 70, text: 'A tiny pore in the lower surface. Carbon dioxide enters and oxygen and water vapour leave through it.' },
];

function LeafSectionStep() {
  return <TapStep prompt="This is a cross-section of a leaf (Fig. 5.1). Tap the parts." img={IMG.leafSection} alt="Labelled cross-section of a leaf" parts={LEAF_PARTS}
    intro={{ term: 'Inside a leaf', text: 'Photosynthesis happens in the green cells of the leaf.' }} />;
}

const IODINE_STEPS = [
  { id: 'dark', label: 'Keep in dark 3 days', text: 'All the starch in the leaves is used up.' },
  { id: 'sun', label: 'Sunlight 6 hours', text: 'The plant can photosynthesise again.' },
  { id: 'alcohol', label: 'Boil in alcohol', text: 'The leaf is dipped in boiling water, then heated in alcohol on a water-bath. The chlorophyll dissolves and the leaf turns pale.' },
  { id: 'iodine', label: 'Add iodine', text: 'Dilute iodine solution is added, then rinsed off.' },
];

function IodineActivityStep() {
  const [done, setDone] = useState(0);
  const [guess, setGuess] = useState(null);
  const tested = done >= IODINE_STEPS.length;
  const pale = done >= 3;
  return <>
    <Prompt kicker="Try">Activity 5.1: test a variegated leaf for starch. Do the steps in order. Predict before you add iodine.</Prompt>
    <div className="lp-stack">
      <Picture src={IMG.leafVariegated.src} w={IMG.leafVariegated.w} h={IMG.leafVariegated.h} alt="Variegated leaves with green and white parts" />
      <div className="lp-stack-top lp-fade" style={{ opacity: tested ? 1 : 0 }}><Picture src={IMG.leafIodine.src} w={IMG.leafIodine.w} h={IMG.leafIodine.h} alt="" /></div>
      {pale && !tested && <div className="lp-stack-top lp-pale" />}
    </div>
    <Row>{IODINE_STEPS.map((s, i) => <Button key={s.id} ghost={i !== done} active={i < done} disabled={i !== done || (s.id === 'iodine' && !guess)} onClick={() => setDone(i + 1)}>{i + 1}. {s.label}</Button>)}</Row>
    {done === 3 && <><span className="lp-count">Which part will turn blue-black?</span>
      <PredictRow choices={[{ value: 'green', label: 'Green parts' }, { value: 'white', label: 'White parts' }, { value: 'all', label: 'Whole leaf' }]} answer="green" picked={guess} onPick={setGuess} /></>}
    {tested ? <Caption tone={guess === 'green' ? 'good' : 'warn'} term={guess === 'green' ? 'Prediction right' : 'Look again'}>Only the parts that were green turned blue-black. Starch was made only where there was chlorophyll, so chlorophyll is needed for photosynthesis.</Caption>
      : done ? <Caption term={IODINE_STEPS[done - 1].label}>{IODINE_STEPS[done - 1].text}</Caption>
      : <Caption term="Variegated leaf">The leaf has green parts with chlorophyll and white parts without it.</Caption>}
  </>;
}

function StomataStep() {
  const [open, setOpen] = useState('open');
  const img = open === 'open' ? IMG.stomaOpen : IMG.stomaClosed;
  return <>
    <Prompt kicker="Explore">Guard cells open and close the stomatal pore. Choose a state.</Prompt>
    <Segments value={open} onChange={setOpen} options={[{ value: 'open', label: 'Guard cells swollen' }, { value: 'closed', label: 'Guard cells shrunk' }]} />
    <Picture src={img.src} w={img.w} h={img.h} alt={open === 'open' ? 'Open stomatal pore between two guard cells, under a microscope' : 'Closed stomatal pore, under a microscope'}
      ring={open === 'open' ? { cx: 655, cy: 300, rx: 95, ry: 80 } : { cx: 598, cy: 295, rx: 95, ry: 75 }}>
      {open === 'open' && <Arrow x1={655} y1={470} x2={655} y2={345} color={CO2} width={6} head={18} />}
      {open === 'open' && <text x="672" y="480" className="lp-svg-text" style={{ fontSize: 30, fill: CO2 }}>CO₂ in</text>}
    </Picture>
    {open === 'open' ? <Caption term="Pore open">Water flows into the guard cells and they swell. The pore opens and carbon dioxide can enter the leaf.</Caption>
      : <Caption term="Pore closed">The guard cells shrink and the pore closes. The plant closes stomata when it does not need carbon dioxide, so it loses less water.</Caption>}
  </>;
}

/* ------------------------------------------------------------------ */
/* 5.2.2 Heterotrophic nutrition                                       */
/* ------------------------------------------------------------------ */

const STRATEGY_ITEMS = [
  { id: 'mould', name: 'Bread mould', img: IMG.mould, alt: 'Mould on bread', hint: 'Look at how it covers the bread.', why: 'Fungi like bread mould break down food outside the body and then absorb it.' },
  { id: 'amoeba', name: 'Amoeba', img: IMG.amoeba, alt: 'Amoeba under a microscope', hint: 'It wraps itself around its food.', why: 'Amoeba takes in the whole food particle and breaks it down inside the cell.' },
  { id: 'cuscuta', name: 'Cuscuta (amar-bel)', img: IMG.cuscuta, alt: 'Cuscuta on a host plant', hint: 'It grows over another living plant.', why: 'Cuscuta takes food from a living host plant without killing it. This is parasitic nutrition.' },
];

function StrategySortStep() {
  return <SortStep prompt="How does each organism get its food?" items={STRATEGY_ITEMS}
    choices={[{ value: 'outside', label: 'Breaks down food outside' }, { value: 'inside', label: 'Takes in whole food' }, { value: 'parasite', label: 'Parasite' }]}
    answerOf={(id) => HETEROTROPH_STRATEGY[id]} doneText="Heterotrophs use different strategies. Ticks, lice, leeches and tapeworms are parasites too; cows and lions take in whole food." />;
}

function MouldStep() {
  return <ZoomStep prompt="Tap a part to zoom in." img={IMG.mould} alt="Bread covered with mould" options={[
    { value: 'all', label: 'Bread roll', term: 'Bread mould', text: 'This bread was left in a damp place for many days. A fungus grew all over it.' },
    { value: 'mould', label: 'Mould', zoom: { x: 300, y: 200, w: 330, h: 250 }, ring: { cx: 465, cy: 320, rx: 150, ry: 110 }, term: 'Fungus threads', text: 'The fuzzy mould is made of fine threads. They release enzymes onto the bread.' },
    { value: 'bread', label: 'Bread left', zoom: { x: 600, y: 130, w: 250, h: 240 }, ring: { cx: 720, cy: 230, rx: 90, ry: 85 }, term: 'Digested outside', text: 'The enzymes break the bread down outside the fungus. The fungus then absorbs the simple food.' },
  ]} />;
}

function CuscutaStep() {
  return <TapStep prompt="Cuscuta (amar-bel) grows over a host plant. Tap the parts." img={IMG.cuscuta} alt="Yellow Cuscuta threads twined over green host leaves" parts={[
    { id: 'cuscuta', label: 'Cuscuta stem', x: 470, y: 490, w: 140, h: 60, text: 'Thin yellow stems with no green leaves. Cuscuta has almost no chlorophyll, so it cannot make enough food.' },
    { id: 'coil', label: 'Where it twines', x: 370, y: 395, w: 70, h: 70, text: 'Cuscuta coils around the host and grows suckers into its stem to take food and water.' },
    { id: 'host', label: 'Host plant', x: 330, y: 160, w: 150, h: 140, text: 'The green host plant makes food by photosynthesis. Cuscuta takes it without killing the host.' },
    { id: 'flowers', label: 'Flowers', x: 780, y: 300, w: 100, h: 80, text: 'Cuscuta is a flowering plant, but it lives as a parasite.' },
  ]} intro={{ term: 'Parasitic nutrition', text: 'Some organisms get food from living plants or animals without killing them.' }} />;
}

/* ------------------------------------------------------------------ */
/* 5.2.3 How do organisms obtain their nutrition?                      */
/* ------------------------------------------------------------------ */

function AmoebaPartsStep() {
  return <TapStep prompt="Amoeba under a microscope. Tap the parts." img={IMG.amoeba} alt="Amoeba with finger-like pseudopodia, under a microscope" parts={[
    { id: 'pseudo', label: 'Pseudopodia', x: 600, y: 250, w: 80, h: 200, text: 'Temporary finger-like extensions of the cell surface. They change shape all the time.' },
    { id: 'cyto', label: 'Cytoplasm', x: 300, y: 290, w: 200, h: 200, text: 'The grainy jelly inside the cell. Digested food spreads into it.' },
    { id: 'food', label: 'Food particle', x: 715, y: 500, w: 70, h: 65, text: 'A tiny food particle in the water. Amoeba will take it in.' },
  ]} intro={{ term: 'Amoeba', text: 'A single-celled organism that lives in water. Its whole surface can take in food.' }} />;
}

function AmoebaFeedStep() {
  const [s, setS] = useState(0);
  const t = useTicker(s >= 3);
  const fx = 748; const fy = 532; // food particle in the photo
  const reach = Math.min(1, s / 1);
  const arm = (side) => {
    const sx = side > 0 ? 640 : 610; const sy = side > 0 ? 470 : 590;
    const ex = fx + side * 10; const ey = fy - side * 60 * reach;
    return `M${sx} ${sy} Q ${fx + side * 90 * reach} ${fy - side * 90} ${ex + (side > 0 ? 40 : -10) * reach} ${ey}`;
  };
  return <>
    <Prompt kicker="Try">Move the slider to watch Amoeba take in food (Fig. 5.5).</Prompt>
    <Picture src={IMG.amoeba.src} w={IMG.amoeba.w} h={IMG.amoeba.h} alt="Amoeba feeding stages drawn over a photo" zoom={{ x: 420, y: 320, w: 440, h: 360 }}>
      {s === 0 && <><path d={arm(1)} className="lp-pseudo" /><path d={arm(-1)} className="lp-pseudo" /></>}
      {s >= 1 && <circle cx={fx} cy={fy} r={s >= 2 ? 42 : 50} className="lp-vacuole" />}
      {s >= 1 && s < 3 && <circle cx={fx} cy={fy} r={s >= 2 ? 12 : 20} fill="#4a3a2a" opacity={s >= 2 ? 0.45 : 0.8} />}
      {s >= 2 && s < 4 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={fx + 18 * Math.cos(i) } cy={fy + 18 * Math.sin(i * 2)} r={5} fill={FOOD} />)}
      {s === 3 && <FlowDots a={{ x: fx - 30, y: fy - 10 }} b={{ x: 560, y: 440 }} t={t} n={5} r={7} color={FOOD} speed={0.4} />}
      {s === 4 && <><circle cx={fx + 70} cy={fy + 50} r={14} fill="#4a3a2a" opacity=".7" /><Arrow x1={fx + 20} y1={fy + 15} x2={fx + 60} y2={fy + 42} color="#4a3a2a" width={5} head={15} /></>}
      <text x={440} y={350} className="lp-svg-text" style={{ fontSize: 24 }}>{s + 1}. {AMOEBA_STAGES[s]}</text>
    </Picture>
    <Slider label="Stage" value={s} min={0} max={4} onChange={setS} format={(v) => `${v + 1} of 5`} left="Food found" right="Waste out" />
    <Caption term={AMOEBA_STAGES[s]}>{[
      'Pseudopodia stretch out around the food particle.',
      'The pseudopodia fuse over the particle and form a food vacuole.',
      'Inside the food vacuole, complex substances are broken down into simpler ones.',
      'The simple substances diffuse into the cytoplasm.',
      'The undigested material is moved to the cell surface and thrown out.',
    ][s]}</Caption>
  </>;
}

function ParameciumStep() {
  const [found, setFound] = useState(false);
  const [miss, setMiss] = useState(null);
  const t = useTicker(found);
  const parts = [
    { id: 'groove', label: 'Oral groove', x: 235, y: 205, w: 70, h: 60 },
    { id: 'cilia', label: 'Cilia', x: 150, y: 60, w: 90, h: 55 },
    { id: 'vacuole', label: 'Food vacuoles', x: 300, y: 225, w: 95, h: 65 },
  ];
  const tap = (id) => { if (id === 'groove') { setFound(true); setMiss(null); } else setMiss(parts.find((p) => p.id === id).label); };
  return <>
    <Prompt kicker="Try">Paramoecium has a fixed shape and takes in food at one spot. Tap that spot.</Prompt>
    <Picture src={IMG.paramecium.src} w={IMG.paramecium.w} h={IMG.paramecium.h} alt="Paramoecium under a microscope, covered with cilia" parts={parts} onPart={tap}
      ring={found ? { cx: 268, cy: 236, rx: 42, ry: 34 } : null}>
      {found && <>
        <FlowDots a={{ x: 470, y: 330 }} b={{ x: 300, y: 270 }} t={t} n={4} r={5} color={FOOD} speed={0.45} />
        <FlowDots a={{ x: 90, y: 160 }} b={{ x: 240, y: 240 }} t={t + 0.3} n={4} r={5} color={FOOD} speed={0.45} />
        <text x="20" y="360" className="lp-svg-text" style={{ fontSize: 18 }}>Cilia sweep food to the oral groove</text>
      </>}
    </Picture>
    {found ? <Caption term="Oral groove">Cilia cover the whole cell. Their beating moves food to this spot, where it enters the cell and forms food vacuoles.</Caption>
      : miss ? <Caption tone="warn" term={miss}>Not the entry point. Look for the dent in the side of the cell.</Caption>
      : <Caption term="Paramoecium">A single-celled organism covered in fine hair-like cilia.</Caption>}
  </>;
}

/* ------------------------------------------------------------------ */
/* 5.2.4 Nutrition in human beings                                     */
/* ------------------------------------------------------------------ */

const CANAL_PARTS = [
  { id: 'mouth', label: 'Mouth', x: 530, y: 150, w: 80, h: 55, at: { x: 568, y: 180 }, note: 'Teeth crush the food and saliva wets it.' },
  { id: 'oesophagus', label: 'Oesophagus', x: 492, y: 230, w: 52, h: 150, at: { x: 517, y: 300 }, note: 'Peristalsis pushes the food down the food-pipe.' },
  { id: 'stomach', label: 'Stomach', x: 545, y: 385, w: 105, h: 80, at: { x: 600, y: 428 }, note: 'Muscular walls mix food with gastric juice.' },
  { id: 'small-intestine', label: 'Small intestine', x: 455, y: 545, w: 135, h: 115, at: { x: 505, y: 600 }, note: 'Digestion is completed and food is absorbed.' },
  { id: 'large-intestine', label: 'Large intestine', x: 405, y: 470, w: 45, h: 180, at: { x: 425, y: 560 }, note: 'Water is absorbed from the leftover material.' },
  { id: 'anus', label: 'Anus', x: 490, y: 685, w: 55, h: 45, at: { x: 515, y: 712 }, note: 'The anal sphincter controls the exit of waste.' },
];

function CanalStep() {
  return <OrderStep prompt="Tap the parts in the order food passes through them (Fig. 5.6)." img={IMG.digestive} alt="Human alimentary canal; tap the parts in order"
    parts={CANAL_PARTS} order={CANAL_ORDER} color={FOOD}
    start={{ term: 'Alimentary canal', text: 'A long tube from the mouth to the anus. Each part has its own job.' }}
    done={{ term: 'Mouth to anus', text: 'Food moves along the canal by peristalsis: rhythmic contractions of the muscles in its walls.' }} />;
}

const JUICE_CHIPS = [
  { id: 'saliva', label: 'Saliva', x: 150, y: 680 },
  { id: 'gastric', label: 'Gastric juice', x: 150, y: 760 },
  { id: 'bile', label: 'Bile', x: 150, y: 840 },
  { id: 'pancreatic', label: 'Pancreatic juice', x: 840, y: 700 },
  { id: 'intestinal', label: 'Intestinal juice', x: 840, y: 780 },
];
const JUICE_TARGETS = [
  { id: 'salivary-glands', label: 'Salivary glands', x: 490, y: 125, w: 50, h: 55 },
  { id: 'liver', label: 'Liver', x: 405, y: 385, w: 125, h: 75 },
  { id: 'stomach', label: 'Stomach', x: 545, y: 385, w: 105, h: 80 },
  { id: 'pancreas', label: 'Pancreas', x: 470, y: 470, w: 110, h: 50 },
  { id: 'small-intestine', label: 'Small intestine', x: 455, y: 545, w: 135, h: 115 },
];

function JuicesStep() {
  return <DropStep prompt="Drag each digestive juice onto the organ that makes it. Or tap a juice, then tap the organ." img={IMG.digestive} alt="Digestive system with juice labels to place"
    chips={JUICE_CHIPS} targets={JUICE_TARGETS} size={30}
    check={(juice, organ) => JUICE_SOURCE[juice] === organ ? { ok: true, text: `${JUICES[juice].does}.` } : { ok: false, text: `${JUICES[juice].name} is not made in the ${JUICE_TARGETS.find((t) => t.id === organ).label.toLowerCase()}.` }}
    intro={{ term: 'Digestive juices', text: 'Glands along the canal add juices with enzymes that break food down.' }}
    doneText={{ term: 'All juices placed', text: 'Starch, proteins and fats end up as glucose, amino acids, and fatty acids with glycerol, small enough to be absorbed.' }} />;
}

function VilliStep() {
  const t = useTicker(true);
  return <ZoomStep prompt="The inner lining of the small intestine. Tap a part to zoom in." img={IMG.villi} alt="Villi lining the small intestine" options={[
    { value: 'villi', label: 'Villi', term: 'Villi', text: 'Numerous finger-like projections that increase the surface area for absorbing digested food.' },
    { value: 'tip', label: 'One villus', zoom: { x: 60, y: 40, w: 330, h: 330 }, ring: { cx: 310, cy: 200, rx: 75, ry: 140 }, term: 'Into the blood', text: 'Villi are richly supplied with blood vessels. They take the absorbed food to every cell of the body.' },
    { value: 'cells', label: 'Lining cells', zoom: { x: 400, y: 100, w: 170, h: 280 }, ring: { cx: 478, cy: 238, rx: 72, ry: 120 }, term: 'Lining cells', text: 'Each cell has its own tiny folds, which add even more surface for absorption.' },
  ]}>{(v) => v !== 'cells' && <>
    <FlowDots a={{ x: 225, y: 40 }} b={{ x: 140, y: 260 }} t={t} n={5} r={9} color={FOOD} speed={0.35} />
    <FlowDots a={{ x: 225, y: 40 }} b={{ x: 310, y: 260 }} t={t + 0.5} n={5} r={9} color={FOOD} speed={0.35} />
  </>}</ZoomStep>;
}

/* ------------------------------------------------------------------ */
/* 5.3 Respiration                                                     */
/* ------------------------------------------------------------------ */

function YeastStep() {
  const [pick, setPick] = useState(null);
  const t = useTicker(!!pick);
  return <>
    <Prompt kicker="Predict">Activity 5.5: yeast is added to sugar solution in these bottles. A gas fills the red balloons. Which gas is it?</Prompt>
    <Picture src={IMG.yeast.src} w={IMG.yeast.w} h={IMG.yeast.h} alt="Bottles of yeast in sugar solution with balloons filled by gas">
      {pick && <>
        <FlowDots a={{ x: 400, y: 640 }} b={{ x: 372, y: 230 }} t={t} n={6} r={10} color={CO2} speed={0.4} />
        <FlowDots a={{ x: 715, y: 630 }} b={{ x: 760, y: 230 }} t={t + 0.4} n={6} r={10} color={CO2} speed={0.4} />
        <text x="30" y="60" className="lp-svg-text" style={{ fontSize: 34, fill: CO2 }}>CO₂ bubbles up from the yeast</text>
      </>}
    </Picture>
    <PredictRow choices={[{ value: 'o2', label: 'Oxygen' }, { value: 'co2', label: 'Carbon dioxide' }, { value: 'n2', label: 'Nitrogen' }]} answer="co2" picked={pick} onPick={setPick} />
    {pick ? <Caption tone={pick === 'co2' ? 'good' : 'warn'} term={pick === 'co2' ? 'Right: carbon dioxide' : 'It is carbon dioxide'}>Yeast breaks down sugar without oxygen (fermentation) and gives off carbon dioxide. The gas turns lime water milky. Air we breathe out also turns lime water milky, faster than ordinary air (Activity 5.4), because it has more carbon dioxide.</Caption>
      : <Caption term="Fermentation">Yeast is a single-celled fungus. It uses the sugar for energy.</Caption>}
  </>;
}

const PATHWAYS = [
  { value: 'yeast', label: 'No oxygen (yeast)', ring: { cx: 250, cy: 300, rx: 90, ry: 55 } },
  { value: 'muscle', label: 'Lack of oxygen (muscle)', ring: { cx: 250, cy: 300, rx: 90, ry: 55 } },
  { value: 'aerobic', label: 'Oxygen (mitochondria)', ring: { cx: 365, cy: 125, rx: 108, ry: 103 } },
];
const PATH_TEXT = {
  yeast: 'Pyruvate is changed into ethanol and carbon dioxide in the cytoplasm. This anaerobic respiration happens in yeast during fermentation.',
  muscle: 'When muscle cells lack oxygen during sudden activity, pyruvate becomes lactic acid. Lactic acid build-up causes cramps.',
  aerobic: 'With oxygen, pyruvate is broken down in the mitochondria into carbon dioxide and water. This aerobic respiration releases much more energy.',
};

function PathwayStep() {
  const [p, setP] = useState('aerobic');
  const o = PATHWAYS.find((x) => x.value === p); const path = RESPIRATION_PATHWAYS[p];
  const bar = (RELATIVE_ENERGY[p] / RELATIVE_ENERGY.aerobic) * 440;
  return <>
    <Prompt kicker="Explore">Glucose is first split into pyruvate in the cytoplasm. Choose the oxygen supply to see what happens next (Fig. 5.8).</Prompt>
    <Segments value={p} onChange={setP} options={PATHWAYS.map(({ value, label }) => ({ value, label }))} />
    <Picture src={IMG.mito.src} w={IMG.mito.w} h={IMG.mito.h} alt="Electron micrograph of a cell with two mitochondria in the cytoplasm" ring={o.ring}>
      <rect x="20" y="318" width="460" height="38" rx="8" fill="#fff" opacity=".88" />
      <rect x="30" y="327" width={Math.max(8, bar)} height="20" rx="5" fill={p === 'aerobic' ? '#2f8a5b' : '#c9732c'} />
      <text x="36" y="343" className="lp-svg-text" style={{ fontSize: 15 }}>Energy released</text>
      <text x={o.ring.cx} y={o.ring.cy + o.ring.ry + (p === 'aerobic' ? 22 : 20)} textAnchor="middle" className="lp-svg-text" style={{ fontSize: 17 }}>{path.site}</text>
    </Picture>
    <Caption term={`Pyruvate → ${path.products.map((x) => x.name.toLowerCase()).join(' + ')}`}>{PATH_TEXT[p]}</Caption>
  </>;
}

const AIR_PARTS = [
  { id: 'nose', label: 'Nostrils', x: 600, y: 150, w: 75, h: 50, at: { x: 640, y: 178 }, note: 'Fine hairs and mucus in the nose filter the air.' },
  { id: 'pharynx', label: 'Throat (pharynx)', x: 530, y: 205, w: 50, h: 80, at: { x: 555, y: 245 }, note: 'Air passes through the throat.' },
  { id: 'trachea', label: 'Windpipe (trachea)', x: 500, y: 305, w: 52, h: 110, at: { x: 526, y: 360 }, note: 'Rings of cartilage stop the air-passage from collapsing.' },
  { id: 'bronchus', label: 'Bronchus', x: 540, y: 418, w: 65, h: 45, at: { x: 568, y: 440 }, note: 'The passage divides into smaller and smaller tubes inside the lungs.' },
  { id: 'alveoli', label: 'Alveoli', x: 395, y: 380, w: 115, h: 105, at: { x: 452, y: 430 }, note: 'The tubes end in balloon-like alveoli.' },
];

function AirPathStep() {
  return <OrderStep prompt="Tap the parts in the order air passes through them (Fig. 5.9)." img={IMG.respiratory} alt="Human respiratory system; tap the parts in order"
    parts={AIR_PARTS} order={AIR_PATH} color={WATER}
    start={{ term: 'Breathing in', text: 'Air is taken into the body through the nostrils.' }}
    done={{ term: 'Nostrils to alveoli', text: 'The alveoli give a huge, thin surface where oxygen and carbon dioxide are exchanged with the blood.' }} />;
}

function BreathingStep() {
  const [v, setV] = useState(0);
  const [playing, setPlaying] = useState(false);
  const t = useTicker(playing);
  const drop = playing ? (1 - Math.cos(t * Math.PI * 0.8)) / 2 : v / 100;
  const prev = playing ? (1 - Math.cos((t - 0.05) * Math.PI * 0.8)) / 2 : drop;
  const flow = playing ? (drop > prev ? 'in' : 'out') : drop > 0.5 ? 'in' : 'out';
  const domeY = 470 + 95 * drop; const sideY = 560 + 40 * drop;
  const ribs = 14 * drop;
  return <>
    <Prompt kicker="Try">Move the slider to breathe in. Watch the diaphragm and the ribs.</Prompt>
    <Picture src={IMG.respiratory.src} w={IMG.respiratory.w} h={IMG.respiratory.h} alt="Respiratory system with the diaphragm line moving as you breathe">
      <path d={`M360 ${sideY} Q 540 ${domeY - 70} 720 ${sideY}`} className="lp-diaphragm" />
      {drop > 0.08 && <Arrow x1={540} y1={domeY - 60} x2={540} y2={domeY - 60 + 50 * drop} color="#c9732c" width={6} head={18} />}
      <Arrow x1={370} y1={440} x2={370 - 20 - ribs * 2} y2={440} color="#5b6470" width={drop > 0.1 ? 6 : 0} head={drop > 0.1 ? 16 : 0} />
      <Arrow x1={700} y1={440} x2={720 + ribs * 2} y2={440} color="#5b6470" width={drop > 0.1 ? 6 : 0} head={drop > 0.1 ? 16 : 0} />
      {flow === 'in' ? <Arrow x1={790} y1={150} x2={680} y2={170} color={WATER} width={7} head={22} /> : <Arrow x1={680} y1={170} x2={790} y2={150} color={CO2} width={7} head={22} />}
      <text x="690" y="215" className="lp-svg-text" style={{ fontSize: 26, fill: flow === 'in' ? WATER : CO2 }}>{flow === 'in' ? 'Air in' : 'Air out'}</text>
    </Picture>
    <Slider label="Chest" value={Math.round(drop * 100)} min={0} max={100} onChange={(x) => { setPlaying(false); setV(x); }} format={() => `chest size ${Math.round(chestVolume(drop) * 100)}%`} left="Breathe out" right="Breathe in" />
    <Row><Button active={playing} onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Breathe'}</Button></Row>
    {flow === 'in' ? <Caption term="Breathing in">We lift our ribs and flatten the diaphragm. The chest cavity becomes larger, so air is sucked into the lungs and fills the alveoli.</Caption>
      : <Caption term="Breathing out">The ribs move down and the diaphragm curves up again. The chest cavity gets smaller and air is pushed out. Some air always stays in the lungs.</Caption>}
  </>;
}

function AlveoliStep() {
  const [on, setOn] = useState(false);
  const t = useTicker(on);
  return <>
    <Prompt kicker="Observe">Alveoli are wrapped in blood capillaries. Start the exchange.</Prompt>
    <Picture src={IMG.alveoli.src} w={IMG.alveoli.w} h={IMG.alveoli.h} alt="Alveoli with a network of blood capillaries" zoom={on ? { x: 600, y: 220, w: 400, h: 330 } : null} ring={on ? null : { cx: 800, cy: 400, rx: 160, ry: 150 }}>
      {on && <>
        <FlowDots a={{ x: 790, y: 410 }} b={{ x: 700, y: 300 }} t={t} n={4} r={9} color={O2} speed={0.4} />
        <FlowDots a={{ x: 820, y: 420 }} b={{ x: 880, y: 300 }} t={t + 0.2} n={4} r={9} color={O2} speed={0.4} />
        <FlowDots a={{ x: 930, y: 470 }} b={{ x: 840, y: 440 }} t={t + 0.5} n={4} r={9} color={CO2} speed={0.4} />
        <text x="615" y="250" className="lp-svg-text" style={{ fontSize: 24, fill: O2 }}>O₂ into blood</text>
        <text x="760" y="540" className="lp-svg-text" style={{ fontSize: 24, fill: CO2 }}>CO₂ into alveolus</text>
      </>}
    </Picture>
    <Row><Button active={on} onClick={() => setOn(!on)}>{on ? 'Pause' : 'Exchange gases'}</Button></Row>
    {on ? <Caption term="Gas exchange">Oxygen from the alveolar air passes into the blood. Haemoglobin in red blood cells carries it to all cells. Carbon dioxide passes from the blood into the alveoli and is breathed out.</Caption>
      : <Caption term="Alveoli">If the alveolar surface were spread out it would cover about 80 m². Their walls have a dense network of blood vessels.</Caption>}
  </>;
}

/* ------------------------------------------------------------------ */
/* 5.4 Transportation                                                  */
/* ------------------------------------------------------------------ */

function BloodStep() {
  return <TapStep prompt="Blood seen under an electron microscope. Tap the parts of blood." img={IMG.bloodCells} alt="Red blood cell, platelet and white blood cell, electron micrograph" parts={[
    { id: 'rbc', label: 'Red blood corpuscle', x: 20, y: 80, w: 240, h: 200, text: 'Contains haemoglobin, which carries oxygen from the lungs to the tissues.' },
    { id: 'wbc', label: 'White blood cell', x: 300, y: 8, w: 195, h: 165, text: 'Helps the body fight germs.' },
    { id: 'platelet', label: 'Platelet', x: 248, y: 150, w: 130, h: 140, text: 'Platelets plug leaks: they help blood clot at an injury so less blood is lost.' },
    { id: 'plasma', label: 'Plasma', x: 20, y: 8, w: 220, h: 60, text: 'The fluid part of blood. It carries food, carbon dioxide and nitrogen wastes in dissolved form.' },
  ]} intro={{ term: 'Blood', text: 'A fluid connective tissue: cells floating in plasma. It transports food, oxygen and wastes.' }} />;
}

function CircuitStep() {
  return <ZoomStep prompt="The heart pumps blood through two circuits. Tap a part to zoom in." img={IMG.cardiovascular} alt="Cardiovascular system with the pulmonary and systemic circuits" options={[
    { value: 'all', label: 'Whole system', term: 'Heart, blood and blood vessels', text: 'The heart is the pump. Blood vessels are a network of tubes that reach all the tissues.' },
    { value: 'heart', label: 'Heart', zoom: { x: 430, y: 540, w: 220, h: 200 }, ring: { cx: 540, cy: 645, rx: 88, ry: 85 }, term: 'Pump', text: 'A muscular organ about as big as your fist.' },
    { value: 'lungs', label: 'To the lungs', zoom: { x: 120, y: 340, w: 780, h: 600 }, ring: { cx: 255, cy: 640, rx: 120, ry: 280 }, term: 'Pulmonary circuit', text: 'Blood goes from the heart to the lungs, picks up oxygen and returns to the heart.' },
    { value: 'body', label: 'To the body', zoom: { x: 260, y: 190, w: 480, h: 810 }, ring: { cx: 500, cy: 880, rx: 215, ry: 110 }, term: 'Systemic circuit', text: 'Oxygen-rich blood goes from the heart to the body and comes back with carbon dioxide.' },
  ]} />;
}

function VesselStep() {
  return <TapStep prompt="Tap an artery, a vein and the capillaries." img={IMG.cardiovascular} alt="Blood vessels: arteries in red, veins in blue, capillary networks" parts={[
    { id: 'artery', label: 'Artery', x: 500, y: 470, w: 55, h: 90, text: 'Carries blood away from the heart under high pressure, so it has thick, elastic walls.' },
    { id: 'vein', label: 'Vein', x: 445, y: 440, w: 45, h: 130, text: 'Brings blood back to the heart. Its walls are thinner, and valves keep blood flowing one way.' },
    { id: 'cap', label: 'Capillaries', x: 400, y: 260, w: 200, h: 130, text: 'The smallest vessels, with walls one cell thick. Materials are exchanged with the cells here.' },
  ]} intro={{ term: 'Blood vessels', text: 'Arteries divide into smaller vessels and finally capillaries; capillaries join to form veins.' }} />;
}

/* ------------------------------------------------------------------ */
/* 5.4.1 The human heart (Fig. 5.10, 5.11)                             */
/* ------------------------------------------------------------------ */

const CHEST_PARTS = [
  { value: 'chest', label: 'Whole chest', term: 'The heart in the chest', text: 'The heart lies between the two lungs, a little to the left, protected by the rib cage. The diaphragm is below it.' },
  { value: 'heart', label: 'Heart', zoom: { x: 380, y: 360, w: 360, h: 360 }, ring: { cx: 560, cy: 530, rx: 150, ry: 140 }, term: 'Heart', text: 'A muscular organ about the size of your fist. It pumps blood all around the body.' },
  { value: 'lungs', label: 'Lungs', zoom: { x: 120, y: 160, w: 780, h: 520 }, ring: { cx: 545, cy: 420, rx: 380, ry: 240 }, term: 'Lungs', text: 'Blood from the heart goes to the lungs to pick up oxygen and give out carbon dioxide.' },
  { value: 'diaphragm', label: 'Diaphragm', zoom: { x: 150, y: 540, w: 720, h: 300 }, ring: { cx: 470, cy: 660, rx: 330, ry: 100 }, term: 'Diaphragm', text: 'A sheet of muscle below the lungs and heart. It separates the chest from the abdomen.' },
];

const CHAMBERS = [
  { id: 'ra', label: 'Right atrium', x: 280, y: 300, w: 170, h: 170, ring: { cx: 365, cy: 390, rx: 95, ry: 95 }, text: 'Receives oxygen-poor blood from the body through the vena cava.' },
  { id: 'rv', label: 'Right ventricle', x: 340, y: 600, w: 220, h: 230, ring: { cx: 450, cy: 720, rx: 120, ry: 120 }, text: 'Pumps oxygen-poor blood to the lungs.' },
  { id: 'la', label: 'Left atrium', x: 560, y: 330, w: 160, h: 150, ring: { cx: 635, cy: 410, rx: 90, ry: 85 }, text: 'Receives oxygen-rich blood from the lungs through the pulmonary veins.' },
  { id: 'lv', label: 'Left ventricle', x: 570, y: 560, w: 220, h: 260, ring: { cx: 670, cy: 690, rx: 120, ry: 130 }, text: 'Has the thickest wall. It pumps oxygen-rich blood to the whole body.' },
];

// HEART_FLOW (model) gives the order; these are the tap regions on the section image.
const FLOW_PARTS = [
  { id: 'vena cava', label: 'Vena cava', x: 300, y: 40, w: 120, h: 260, at: { x: 360, y: 200 }, note: 'Oxygen-poor blood comes back from the body.' },
  { id: 'right atrium', label: 'Right atrium', x: 280, y: 300, w: 170, h: 170, at: { x: 365, y: 390 }, note: 'The right atrium fills, then squeezes.' },
  { id: 'right ventricle', label: 'Right ventricle', x: 340, y: 600, w: 220, h: 230, at: { x: 450, y: 720 }, note: 'The right ventricle pumps blood to the lungs.' },
  { id: 'pulmonary artery', label: 'Pulmonary artery', x: 640, y: 210, w: 170, h: 110, at: { x: 720, y: 270 }, note: 'Blood goes to the lungs to take in oxygen.' },
  { id: 'left atrium', label: 'Left atrium', x: 560, y: 330, w: 160, h: 150, at: { x: 635, y: 410 }, note: 'Oxygen-rich blood returns from the lungs.' },
  { id: 'left ventricle', label: 'Left ventricle', x: 570, y: 560, w: 220, h: 260, at: { x: 670, y: 690 }, note: 'The left ventricle pumps hard.' },
  { id: 'aorta', label: 'Aorta', x: 480, y: 30, w: 200, h: 180, at: { x: 560, y: 120 }, note: 'Oxygen-rich blood leaves for the whole body.' },
];

function HeartWhereStep() {
  return <ZoomStep prompt="Tap a part to zoom in." img={IMG.heartChest} alt="Heart in the chest, between the lungs and above the diaphragm" options={CHEST_PARTS} />;
}

function HeartInsideStep() {
  const [chamber, setChamber] = useState(null);
  const c = CHAMBERS.find((x) => x.id === chamber);
  return <>
    <Prompt kicker="Explore">The heart has <b>four chambers</b>. Tap a chamber.</Prompt>
    <Picture src={IMG.heartSection.src} w={1000} h={1000} alt="Section of the heart showing four chambers" parts={CHAMBERS} activePart={chamber} onPart={setChamber} ring={c?.ring} />
    {c ? <Caption term={c.label}>{c.text}</Caption> : <Caption term="Four chambers">Two upper chambers are atria. Two lower chambers are ventricles. Ventricles have thicker muscular walls because they pump blood out to the organs.</Caption>}
  </>;
}

function HeartFlowStep() {
  return <OrderStep prompt="Tap the parts in the order blood flows through them. Start where blood comes back from the body." img={IMG.heartSection}
    alt="Section of the heart; tap the parts in the order of blood flow" parts={FLOW_PARTS} order={HEART_FLOW} width={9} r={26}
    colorAt={(i) => (i < 3 ? '#2f5fd0' : i === 3 ? '#7b4fd0' : O2)}
    start={{ term: 'Start', text: 'Oxygen-poor blood returns from the body through the vena cava.' }}
    done={{ term: 'Double circulation', text: 'Blood passes through the heart twice in one round: once to the lungs and once to the body. This keeps oxygen-rich and oxygen-poor blood apart.' }} />;
}

function HeartValvesStep() {
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(false);
  const t = useTicker(playing);
  const phase = playing ? (Math.sin(t * Math.PI * 1.2) + 1) / 2 : beat / 100;
  return <>
    <Prompt kicker="Think">Move the slider to make the ventricles squeeze. Watch the valves.</Prompt>
    <CrossFade a={IMG.heartRelaxed} b={IMG.heartContract} t={phase} alt="Heart with ventricles relaxing and contracting" />
    <Slider label="Ventricles" value={Math.round(phase * 100)} min={0} max={100} onChange={(v) => { setPlaying(false); setBeat(v); }} left="Relaxed: they fill" right="Contracting: they pump" />
    <Row><Button active={playing} onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Beat'}</Button></Row>
    <Caption term={phase > 0.5 ? 'Ventricles contract' : 'Ventricles relax'}>
      {phase > 0.5 ? 'Valves between atria and ventricles shut, so blood is pushed out into the arteries and cannot flow back.' : 'Blood flows from the atria into the ventricles through open valves.'}
    </Caption>
  </>;
}

/* ------------------------------------------------------------------ */
/* 5.4.2 Transportation in plants                                      */
/* ------------------------------------------------------------------ */

function BundleStep() {
  return <TapStep prompt="A vascular bundle in a stem, under a microscope. Tap the labelled tissues." img={IMG.vascular} alt="Vascular bundle in a Rumex stem, labelled A to D" parts={[
    { id: 'xylem', label: 'C: Xylem', x: 340, y: 285, w: 230, h: 160, text: 'Wide, empty-looking vessels. Xylem moves water and minerals from the roots to all parts of the plant.' },
    { id: 'phloem', label: 'A: Phloem', x: 380, y: 120, w: 200, h: 100, text: 'Small sieve tubes and companion cells. Phloem carries food made in the leaves to other parts.' },
    { id: 'cambium', label: 'B: Cambium', x: 340, y: 235, w: 240, h: 45, text: 'A thin layer of dividing cells between phloem and xylem.' },
    { id: 'sheath', label: 'D: Fibre sheath', x: 470, y: 450, w: 120, h: 50, text: 'Tough fibres that protect the bundle.' },
  ]} intro={{ term: 'Vascular tissue', text: 'Plants have two separate conducting tubes: xylem and phloem.' }} />;
}

function WaterUpStep() {
  const [time, setTime] = useState('day');
  const t = useTicker(true);
  const flow = xylemFlow(time === 'day' ? { light: 90, humidity: 40, soilWater: 100 } : { light: 0, humidity: 70, soilWater: 100 });
  const speed = 0.15 + flow.total / 160;
  return <>
    <Prompt kicker="Explore">Water travels from the roots to the leaves in the xylem. Compare day and night.</Prompt>
    <Segments value={time} onChange={setTime} options={[{ value: 'day', label: 'Day: stomata open' }, { value: 'night', label: 'Night: stomata closed' }]} />
    <Picture src={IMG.cutting.src} w={IMG.cutting.w} h={IMG.cutting.h} alt="Young plant with roots in a bottle of water" maxHeight={460}>
      <FlowDots a={{ x: 655, y: 1000 }} b={{ x: 668, y: 420 }} t={t} n={7} r={11} color={WATER} speed={speed} />
      <FlowDots a={{ x: 660, y: 400 }} b={{ x: 640, y: 120 }} t={t + 0.3} n={4} r={10} color={WATER} speed={speed} />
      {time === 'day' && <>
        <FlowDots a={{ x: 330, y: 420 }} b={{ x: 230, y: 250 }} t={t} n={3} r={12} color="#9fb7cc" speed={0.5} />
        <FlowDots a={{ x: 850, y: 430 }} b={{ x: 950, y: 250 }} t={t + 0.5} n={3} r={12} color="#9fb7cc" speed={0.5} />
        <text x="40" y="230" className="lp-svg-text" style={{ fontSize: 34, fill: '#4f6f8c' }}>water vapour out</text>
      </>}
      <text x="40" y="1180" className="lp-svg-text" style={{ fontSize: 34, fill: WATER }}>{flow.driver === 'transpiration pull' ? 'Transpiration pull' : 'Root pressure'} drives water up</text>
    </Picture>
    {time === 'day' ? <Caption term="Transpiration pull">Water evaporates from the leaves through open stomata. This creates a suction that pulls water up the xylem from the roots. It also cools the plant.</Caption>
      : <Caption term="Root pressure">Root cells take up ions from the soil, so water moves into the roots and is pushed up. Root pressure matters most at night, when stomata are closed.</Caption>}
  </>;
}

function BagStep() {
  const [pick, setPick] = useState(null);
  const [mins, setMins] = useState(0);
  const drops = pick ? Math.round((mins / 30) * 14) : 0;
  const spots = [[470, 70], [520, 150], [800, 60], [840, 150], [470, 240], [830, 250], [500, 330], [800, 330], [560, 40], [760, 40], [480, 410], [820, 420], [520, 470], [790, 480]];
  return <>
    <Prompt kicker="Predict">Activity 5.8: a plant and a stick are each covered with a plastic bag and kept in sunlight for half an hour. Which bag gets water drops inside?</Prompt>
    <Picture src={IMG.pot.src} w={IMG.pot.w} h={IMG.pot.h} alt="Young plant in a pot; a plastic bag outline covers the plant">
      <rect x="440" y="18" width="430" height="490" rx="60" className="lp-bag" />
      <text x="880" y="40" className="lp-svg-text" style={{ fontSize: 26 }}>plastic bag</text>
      {spots.slice(0, drops).map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="9" ry="12" className="lp-drop" /><circle cx={x - 3} cy={y - 4} r="3" fill="#fff" /></g>)}
    </Picture>
    <PredictRow choices={[{ value: 'plant', label: 'The bag over the plant' }, { value: 'stick', label: 'The bag over the stick' }, { value: 'both', label: 'Both bags' }]} answer="plant" picked={pick} onPick={setPick} />
    {pick && <Slider label="Time in sunlight" value={mins} min={0} max={30} onChange={setMins} format={(v) => `${v} min`} left="0 min" right="30 min" />}
    {pick ? <Caption tone={pick === 'plant' ? 'good' : 'warn'} term={pick === 'plant' ? 'Right: only the plant' : 'Only the plant'}>The plant loses water vapour from its leaves: this is transpiration. The vapour condenses as drops on the bag. The stick loses no water, and the soil was covered, so its bag stays dry.</Caption>
      : <Caption term="Fair test">Both pots have the same soil, both are covered, and the soil surface is sealed so water cannot evaporate from it.</Caption>}
  </>;
}

function PhloemStep() {
  const [season, setSeason] = useState('spring');
  const t = useTicker(true);
  const r = phloemTranslocation({ season, atp: true });
  const up = r.direction === 'up';
  return <>
    <Prompt kicker="Explore">Phloem moves food to where the plant needs it. Choose a season.</Prompt>
    <Segments value={season} onChange={setSeason} options={[{ value: 'spring', label: 'Spring: buds growing' }, { value: 'summer', label: 'Summer: leaves making food' }]} />
    <Picture src={IMG.cutting.src} w={IMG.cutting.w} h={IMG.cutting.h} alt="Plant with roots, showing the direction of food transport" maxHeight={460}>
      {up ? <>
        <FlowDots a={{ x: 655, y: 980 }} b={{ x: 650, y: 110 }} t={t} n={9} r={11} color={FOOD} speed={0.3} />
        <circle cx={650} cy={75} r={45} fill="none" stroke={FOOD} strokeWidth="5" strokeDasharray="10 8" />
        <text x="710" y="80" className="lp-svg-text" style={{ fontSize: 34, fill: FOOD }}>growing bud</text>
      </> : <>
        <FlowDots a={{ x: 330, y: 420 }} b={{ x: 660, y: 430 }} t={t} n={4} r={11} color={FOOD} speed={0.35} />
        <FlowDots a={{ x: 850, y: 420 }} b={{ x: 670, y: 440 }} t={t + 0.4} n={4} r={11} color={FOOD} speed={0.35} />
        <FlowDots a={{ x: 665, y: 450 }} b={{ x: 655, y: 1000 }} t={t} n={7} r={11} color={FOOD} speed={0.3} />
      </>}
      <text x="40" y="1180" className="lp-svg-text" style={{ fontSize: 34, fill: FOOD }}>Food: {r.from} → {r.to}</text>
    </Picture>
    <Caption term="Translocation">{up ? 'In spring, sugar stored in the root and stem is carried up to the buds, which need energy to grow.' : 'Sugar made in the leaves is carried to the roots, fruits and seeds for storage.'} Phloem uses energy from ATP to load sucrose; the pressure this creates moves food up or down.</Caption>
  </>;
}

/* ------------------------------------------------------------------ */
/* 5.5 Excretion                                                       */
/* ------------------------------------------------------------------ */

function CellWasteStep() {
  const [dir, setDir] = useState('out');
  const t = useTicker(true);
  const pairs = [[380, 360, 170, 600], [430, 300, 600, 110], [470, 450, 760, 640], [330, 300, 90, 150]];
  return <>
    <Prompt kicker="Observe">A single cell removes wastes by simple diffusion. Choose what moves.</Prompt>
    <Segments value={dir} onChange={setDir} options={[{ value: 'in', label: 'Oxygen in' }, { value: 'out', label: 'Wastes out' }]} />
    <Picture src={IMG.amoeba.src} w={IMG.amoeba.w} h={IMG.amoeba.h} alt="Amoeba with wastes diffusing out into the water">
      {pairs.map(([x1, y1, x2, y2], i) => dir === 'out'
        ? <FlowDots key={i} a={{ x: x1, y: y1 }} b={{ x: x2, y: y2 }} t={t + i * 0.2} n={3} r={11} color="#8a6d1e" speed={0.3} />
        : <FlowDots key={i} a={{ x: x2, y: y2 }} b={{ x: x1, y: y1 }} t={t + i * 0.2} n={3} r={11} color={O2} speed={0.3} />)}
      <text x="40" y="60" className="lp-svg-text" style={{ fontSize: 32, fill: dir === 'out' ? '#8a6d1e' : O2 }}>{dir === 'out' ? 'Nitrogen wastes diffuse out' : 'Oxygen diffuses in'}</text>
    </Picture>
    <Caption term="Excretion">Removing harmful wastes made by the body's chemical reactions is called excretion. Many single-celled organisms let wastes diffuse from the body surface into the water. Large animals need special organs.</Caption>
  </>;
}

const URINARY_ZOOM = [
  { value: 'all', label: 'Whole system', term: 'Excretory system', text: 'A pair of kidneys, a pair of ureters, a urinary bladder and a urethra (Fig. 5.13).' },
  { value: 'kidneys', label: 'Kidneys', zoom: { x: 300, y: 170, w: 400, h: 220 }, ring: { cx: 497, cy: 282, rx: 190, ry: 100 }, term: 'Kidneys', text: 'In the abdomen, one on either side of the backbone. They filter wastes such as urea out of the blood.' },
  { value: 'ureters', label: 'Ureters', zoom: { x: 380, y: 300, w: 240, h: 320 }, ring: { cx: 492, cy: 460, rx: 85, ry: 140 }, term: 'Ureters', text: 'Two long tubes that carry urine from the kidneys to the bladder.' },
  { value: 'bladder', label: 'Bladder', zoom: { x: 410, y: 530, w: 180, h: 140 }, ring: { cx: 497, cy: 598, rx: 62, ry: 40 }, term: 'Urinary bladder', text: 'A muscular bag that stores urine. We can usually control the urge to pass it out.' },
  { value: 'urethra', label: 'Urethra', zoom: { x: 420, y: 600, w: 160, h: 170 }, ring: { cx: 497, cy: 690, rx: 30, ry: 58 }, term: 'Urethra', text: 'The tube through which urine leaves the body.' },
];

function UrinaryStep() {
  return <ZoomStep prompt="Tap a part to zoom in." img={IMG.urinary} alt="Human urinary system" options={URINARY_ZOOM} />;
}

const URINE_PARTS = [
  { id: 'kidney', label: 'Kidney', x: 540, y: 195, w: 125, h: 170, at: { x: 600, y: 290 }, note: 'The kidney makes urine from the blood.' },
  { id: 'kidney-2', alias: 'kidney', label: 'Kidney', x: 330, y: 200, w: 125, h: 165, at: { x: 392, y: 290 }, note: 'The kidney makes urine from the blood.' },
  { id: 'ureter', label: 'Ureter', x: 525, y: 380, w: 45, h: 180, at: { x: 548, y: 460 }, note: 'Urine flows down the ureter.' },
  { id: 'ureter-2', alias: 'ureter', label: 'Ureter', x: 412, y: 380, w: 45, h: 180, at: { x: 435, y: 460 }, note: 'Urine flows down the ureter.' },
  { id: 'bladder', label: 'Bladder', x: 445, y: 572, w: 105, h: 58, at: { x: 497, y: 600 }, note: 'Urine is stored in the bladder.' },
  { id: 'urethra', label: 'Urethra', x: 478, y: 655, w: 40, h: 90, at: { x: 497, y: 700 }, note: 'Urine leaves the body through the urethra.' },
];

function UrinePathStep() {
  return <OrderStep prompt="Tap the parts in the order urine passes through them." img={IMG.urinary} alt="Urinary system; tap the parts in order"
    parts={URINE_PARTS} order={URINE_PATH} color="#c9a227"
    start={{ term: 'Path of urine', text: 'Urine is made in the kidneys.' }}
    done={{ term: 'Kidney → ureter → bladder → urethra', text: 'Urine made in the kidneys passes through the ureters into the bladder, where it is stored until it is released through the urethra.' }} />;
}

/* ------------------------------------------------------------------ */
/* 5.5.1 Excretion in human beings: the nephron                        */
/* ------------------------------------------------------------------ */

function NephronZoomStep() {
  return <ZoomStep prompt="Tap a part to zoom in, from the body to one nephron." img={IMG.nephron} alt="Body, kidney and one nephron" options={[
    { value: 'body', label: 'Body', zoom: { x: 20, y: 20, w: 300, h: 660 }, ring: { cx: 188, cy: 250, rx: 55, ry: 40 }, term: 'Kidneys', text: 'Blood reaches the kidneys through the renal arteries.' },
    { value: 'kidney', label: 'Kidney', zoom: { x: 285, y: 20, w: 210, h: 300 }, ring: { cx: 372, cy: 44, rx: 26, ry: 34 }, term: 'Inside a kidney', text: 'Each kidney has large numbers of filtration units called nephrons, packed close together.' },
    { value: 'nephron', label: 'Nephron', zoom: { x: 440, y: 180, w: 540, h: 780 }, term: 'Nephron', text: 'A cluster of thin-walled capillaries (glomerulus) sits in the cup-shaped end of a coiled tube (Bowman\'s capsule) (Fig. 5.14).' },
  ]} />;
}

const NEPHRON_PARTS = [
  { id: 'artery', label: 'Artery bringing blood', x: 455, y: 470, w: 60, h: 75, at: { x: 487, y: 505 }, note: 'Blood with wastes arrives at the nephron.' },
  { id: 'glomerulus', label: 'Glomerulus', x: 568, y: 392, w: 68, h: 62, at: { x: 602, y: 423 }, note: 'Blood is filtered through the thin capillary walls.' },
  { id: 'bowman', label: "Bowman's capsule", x: 520, y: 372, w: 46, h: 92, at: { x: 545, y: 418 }, note: 'The cup collects the filtrate.' },
  { id: 'tubule', label: 'Tubule', x: 640, y: 290, w: 120, h: 90, at: { x: 700, y: 330 }, note: 'Useful substances are reabsorbed along the tube.' },
  { id: 'collecting-duct', label: 'Collecting duct', x: 822, y: 560, w: 80, h: 300, at: { x: 862, y: 700 }, note: 'Urine collects and goes on to the ureter.' },
];

function FiltrationStep() {
  return <OrderStep prompt="Tap the parts in the order blood and filtrate pass through a nephron." img={IMG.nephron} alt="Nephron; tap the parts in filtration order"
    parts={NEPHRON_PARTS} order={NEPHRON_ORDER} color="#7b4fd0" r={22} width={7}
    start={{ term: 'Filtration', text: 'Start with the blood that comes to the nephron.' }}
    done={{ term: 'Filter, then reabsorb', text: 'The glomerulus filters blood into Bowman\'s capsule. About 180 L of filtrate is made a day, but most of it is reabsorbed in the tubule.' }} />;
}

const SUBSTANCE_CHIPS = [
  { id: 'glucose', label: 'Glucose', x: 150, y: 610 },
  { id: 'amino acids', label: 'Amino acids', x: 150, y: 680 },
  { id: 'salts', label: 'Salts', x: 150, y: 750 },
  { id: 'water', label: 'Water', x: 150, y: 820 },
  { id: 'urea', label: 'Urea', x: 150, y: 890 },
];
const SUBSTANCE_TARGETS = [
  { id: 'blood', label: 'Back into the blood (capillaries)', x: 590, y: 620, w: 150, h: 220 },
  { id: 'urine', label: 'Into urine (collecting duct)', x: 822, y: 560, w: 80, h: 300 },
];

function ReabsorbStep() {
  return <DropStep prompt="Sort the filtrate: drag each substance to the blood capillaries (reabsorbed) or to the collecting duct (urine)." img={IMG.nephron}
    alt="Nephron with substances to sort" chips={SUBSTANCE_CHIPS} targets={SUBSTANCE_TARGETS} size={28}
    check={(s, target) => {
      const d = tubuleDecision(s);
      if (d === 'either') return { ok: true, text: 'Salts are partly reabsorbed; the extra salt leaves in urine.' };
      if (s === 'water') return target === 'blood' ? { ok: true, text: 'Most of the water is reabsorbed. How much depends on how much excess water the body has.' } : { ok: false, text: 'Most water goes back into the blood; only the extra water stays in urine.' };
      const want = d === 'reabsorb' ? 'blood' : 'urine';
      return target === want ? { ok: true, text: d === 'reabsorb' ? `${s[0].toUpperCase() + s.slice(1)} is useful, so it is selectively reabsorbed.` : 'Urea is a nitrogenous waste, so it leaves in urine.' }
        : { ok: false, text: d === 'reabsorb' ? 'The body needs this. It goes back into the blood.' : 'Urea is a waste. The body gets rid of it.' };
    }}
    intro={{ term: 'Selective reabsorption', text: 'The first filtrate holds useful substances as well as wastes.' }}
    doneText={{ term: 'Urine', text: 'Glucose, amino acids, most salts and most water go back to the blood. Urea and extra water and salt leave as urine.' }} />;
}

function UrineAmountStep() {
  const [drink, setDrink] = useState(2);
  const k = kidneyOutput({ waterIntake: drink });
  const h = (k.urine / 2.4) * 300;
  return <>
    <Prompt kicker="Try">Change how much water you drink in a day. Watch how much urine the kidneys make.</Prompt>
    <Picture src={IMG.urinary.src} w={IMG.urinary.w} h={IMG.urinary.h} alt="Urinary system with a meter showing urine made per day" zoom={{ x: 280, y: 160, w: 680, h: 620 }} ring={{ cx: 497, cy: 598, rx: 62, ry: 40 }}>
      <rect x="880" y="300" width="64" height="320" rx="10" fill="#fff" stroke="#1f2933" strokeWidth="3" />
      <rect x="888" y={610 - h} width="48" height={h} rx="6" fill="#e3c34a" />
      <text x="912" y="290" textAnchor="middle" className="lp-svg-text" style={{ fontSize: 24 }}>{k.urine} L</text>
      <text x="912" y="650" textAnchor="middle" className="lp-svg-text" style={{ fontSize: 22 }}>urine/day</text>
    </Picture>
    <Slider label="Water drunk" value={drink} min={0.5} max={5} step={0.5} onChange={setDrink} format={(v) => `${v} L a day`} left="Little" right="A lot" />
    <Caption term={`${DAILY_FILTRATE_LITRES} L filtered, ${k.urine} L excreted`}>The kidneys filter about {DAILY_FILTRATE_LITRES} L a day but reabsorb {k.reabsorbedPercent}% of it. With more excess water, less is reabsorbed and more dilute urine is made.</Caption>
  </>;
}

/* ------------------------------------------------------------------ */
/* 5.5.2 Excretion in plants                                           */
/* ------------------------------------------------------------------ */

function PlantGasStep() {
  const [time, setTime] = useState('day');
  const t = useTicker(true);
  const g = plantGasExchange({ light: time === 'day' ? 90 : 0 });
  return <>
    <Prompt kicker="Explore">Gases leave a leaf through the stomata. Compare day and night.</Prompt>
    <Segments value={time} onChange={setTime} options={[{ value: 'day', label: 'Day' }, { value: 'night', label: 'Night' }]} />
    <Picture src={IMG.leafSection.src} w={IMG.leafSection.w} h={IMG.leafSection.h} alt="Leaf cross-section with gases leaving through a stoma" zoom={{ x: 220, y: 330, w: 500, h: 330 }}>
      <FlowDots a={{ x: 450, y: 470 }} b={{ x: 445, y: 650 }} t={t} n={4} r={11} color={g.out === 'oxygen' ? O2 : CO2} speed={0.4} />
      <text x="470" y="640" className="lp-svg-text" style={{ fontSize: 26, fill: g.out === 'oxygen' ? O2 : CO2 }}>{g.out === 'oxygen' ? 'O₂ out' : 'CO₂ out'}</text>
    </Picture>
    {time === 'day' ? <Caption term="Day: oxygen leaves">Oxygen made in photosynthesis is a waste product for the plant. Carbon dioxide from respiration is used up in photosynthesis, so little leaves.</Caption>
      : <Caption term="Night: carbon dioxide leaves">With no photosynthesis, carbon dioxide from respiration is the main gas released.</Caption>}
  </>;
}

function ResinStep() {
  return <TapStep prompt="Resin oozing from a tree trunk. Tap the parts." img={IMG.resin} alt="Thick resin oozing out of tree bark" parts={[
    { id: 'resin', label: 'Resin', x: 370, y: 150, w: 320, h: 500, text: 'Some plant wastes are stored as resins and gums, especially in old xylem. They ooze out when the bark is cut.' },
    { id: 'bark', label: 'Bark', x: 60, y: 450, w: 260, h: 220, text: 'Many plant tissues are made of dead cells. Wastes can be stored in them without harming the plant.' },
  ]} intro={{ term: 'Resins and gums', text: 'Plants have no kidneys. They store or shed many wastes instead.' }} />;
}

function PlantWasteStep() {
  return <TapStep prompt="Where does a plant put its wastes? Tap each part of the plant." img={IMG.cutting} alt="Young plant with leaves, stem and roots" parts={[
    { id: 'leaf', label: 'Leaves', x: 120, y: 320, w: 300, h: 170, text: 'Wastes are stored in leaves that later fall off. Many wastes are also stored in cell vacuoles.' },
    { id: 'stomata', label: 'Leaf surface', x: 720, y: 340, w: 220, h: 170, text: 'Excess water is lost as vapour by transpiration through the stomata.' },
    { id: 'stem', label: 'Stem (old xylem)', x: 625, y: 190, w: 60, h: 190, text: 'Resins and gums are stored in old xylem.' },
    { id: 'roots', label: 'Roots', x: 520, y: 830, w: 260, h: 260, text: 'Plants excrete some waste substances into the soil around them.' },
  ]} intro={{ term: 'Excretion in plants', text: 'Plants use very different ways from animals to get rid of wastes.' }} />;
}

/* ------------------------------------------------------------------ */
/* Lessons, one per topic                                              */
/* ------------------------------------------------------------------ */

const L = (section, title, images, steps, check) => ({ section, title, images, steps, check });
const c = (question, choices, answer, explanation) => ({ question, choices: choices.map(([value, label]) => ({ value, label })), answer, explanation });

const LESSONS = {
  'life-processes-introduction': L('5.1 What are life processes?', 'Life processes', ['organs', 'amoeba', 'urinary'], [
    { id: 'organs', title: 'Maintenance never stops', Body: IntroOrgansStep },
    { id: 'diffusion', title: 'Why diffusion is not enough', Body: IntroDiffusionStep },
    { id: 'match', title: 'Match each process to its organ', Body: IntroMatchStep },
  ], c('Why is diffusion not enough to supply oxygen to all the cells of a human?', [['deep', 'Most cells are deep inside the body, far from the air'], ['skin', 'The skin does not let any gas through'], ['need', 'Human cells do not need oxygen']], 'deep', 'In a large multicellular body most cells are not in contact with the air. Diffusion is too slow over such distances, so lungs and blood transport are needed.')),
  nutrition: L('5.2 Nutrition', 'Nutrition', ['leafVariegated', 'mould', 'amoeba', 'cuscuta', 'leafIodine', 'digestive'], [
    { id: 'sort', title: 'Who makes their own food?', Body: NutritionSortStep },
    { id: 'starch', title: 'Food stored as starch', Body: NutritionStarchStep },
    { id: 'enzymes', title: 'Breaking down complex food', Body: NutritionEnzymeStep },
  ], c('Which of these is an autotroph?', [['plant', 'A green plant'], ['fungus', 'A mushroom'], ['animal', 'A cow']], 'plant', 'Green plants make carbohydrates from carbon dioxide and water using sunlight and chlorophyll. Fungi and animals are heterotrophs.')),
  'autotrophic-nutrition': L('5.2.1 Autotrophic nutrition', 'Autotrophic nutrition', ['leafSection', 'leafVariegated', 'leafIodine', 'stomaOpen', 'stomaClosed'], [
    { id: 'leaf', title: 'Inside a leaf', Body: LeafSectionStep },
    { id: 'iodine', title: 'Is chlorophyll needed?', Body: IodineActivityStep },
    { id: 'stomata', title: 'Stomata let carbon dioxide in', Body: StomataStep },
  ], c('Why is the plant kept in the dark for three days before the starch test?', [['use', 'So that all the starch already in the leaves is used up'], ['grow', 'So that it grows more leaves'], ['water', 'So that it takes in more water']], 'use', 'Destarching makes sure any starch found later was made during the experiment.')),
  'heterotrophic-nutrition': L('5.2.2 Heterotrophic nutrition', 'Heterotrophic nutrition', ['mould', 'amoeba', 'cuscuta'], [
    { id: 'sort', title: 'Three ways to feed', Body: StrategySortStep },
    { id: 'mould', title: 'Digesting food outside the body', Body: MouldStep },
    { id: 'cuscuta', title: 'A parasite plant', Body: CuscutaStep },
  ], c('Which organism breaks down food outside its body and then absorbs it?', [['mould', 'Bread mould'], ['lion', 'Lion'], ['cuscuta', 'Cuscuta']], 'mould', 'Fungi such as bread mould, yeast and mushrooms break down food outside the body and absorb it. Cuscuta is a parasite; a lion takes in whole food.')),
  'nutrition-in-organisms': L('5.2.3 How do organisms obtain their nutrition?', 'Nutrition in single cells', ['amoeba', 'paramecium'], [
    { id: 'amoeba', title: 'Meet Amoeba', Body: AmoebaPartsStep },
    { id: 'feed', title: 'Amoeba takes in food', Body: AmoebaFeedStep },
    { id: 'paramecium', title: 'Paramoecium feeds at one spot', Body: ParameciumStep },
  ], c('How does Amoeba take in a food particle?', [['pseudo', 'Pseudopodia fuse over it to form a food vacuole'], ['cilia', 'Cilia sweep it to one fixed spot'], ['outside', 'It digests the food outside the cell first']], 'pseudo', 'Temporary finger-like extensions fuse over the food particle and form a food vacuole, where it is broken down.')),
  'human-nutrition': L('5.2.4 Nutrition in human beings', 'Nutrition in human beings', ['digestive', 'villi'], [
    { id: 'canal', title: 'Follow the food', Body: CanalStep },
    { id: 'juices', title: 'Digestive juices', Body: JuicesStep },
    { id: 'villi', title: 'Villi absorb digested food', Body: VilliStep },
  ], c('Why must bile act on the food before pancreatic enzymes?', [['alkaline', 'Bile makes the acidic food alkaline and breaks fat into small globules'], ['protein', 'Bile digests protein into amino acids'], ['acid', 'Bile makes the medium acidic for pepsin']], 'alkaline', 'Food from the stomach is acidic. Bile makes it alkaline so pancreatic enzymes can act, and bile salts emulsify fat for lipase.')),
  respiration: L('5.3 Respiration', 'Respiration', ['yeast', 'mito', 'respiratory', 'alveoli'], [
    { id: 'yeast', title: 'Yeast gives off a gas', Body: YeastStep },
    { id: 'pathways', title: 'Breaking down glucose', Body: PathwayStep },
    { id: 'air', title: 'The path of air', Body: AirPathStep },
    { id: 'breathe', title: 'Breathing in and out', Body: BreathingStep },
    { id: 'alveoli', title: 'Gas exchange in the alveoli', Body: AlveoliStep },
  ], c('Where is pyruvate broken down when oxygen is present, and what is released?', [['mito', 'In mitochondria: CO₂, water and a lot of energy'], ['cyto', 'In cytoplasm: lactic acid and a lot of energy'], ['yeast', 'In cytoplasm: ethanol and CO₂']], 'mito', 'With oxygen, pyruvate is broken down in the mitochondria into carbon dioxide and water. This releases much more energy than anaerobic respiration.')),
  transportation: L('5.4 Transportation', 'Transportation', ['bloodCells', 'cardiovascular'], [
    { id: 'blood', title: 'What blood is made of', Body: BloodStep },
    { id: 'circuits', title: 'Two circuits', Body: CircuitStep },
    { id: 'vessels', title: 'Arteries, veins and capillaries', Body: VesselStep },
  ], c('Why do arteries have thick, elastic walls?', [['pressure', 'Blood leaves the heart under high pressure'], ['valves', 'To hold valves'], ['slow', 'Blood in them moves very slowly']], 'pressure', 'Arteries carry blood away from the heart under high pressure. Veins carry blood back at low pressure and have valves instead.')),
  'transportation-human-beings': L('5.4.1 Transportation in human beings', 'The human heart', ['heartChest', 'heartSection', 'heartRelaxed', 'heartContract'], [
    { id: 'where', title: 'Where is the heart?', Body: HeartWhereStep },
    { id: 'inside', title: 'Inside the heart', Body: HeartInsideStep },
    { id: 'flow', title: 'Follow the blood', Body: HeartFlowStep },
    { id: 'valves', title: 'Valves keep blood moving one way', Body: HeartValvesStep },
  ], c('How many times does blood pass through the human heart in one round of the body?', [['two', 'Twice: double circulation'], ['one', 'Once, as in fish'], ['four', 'Four times, once per chamber']], 'two', 'Blood goes body → right side of the heart → lungs → left side of the heart → body, so it passes through the heart twice.')),
  'transportation-plants': L('5.4.2 Transportation in plants', 'Transportation in plants', ['vascular', 'cutting', 'pot'], [
    { id: 'bundle', title: 'Xylem and phloem', Body: BundleStep },
    { id: 'water', title: 'Water moves up', Body: WaterUpStep },
    { id: 'bag', title: 'Plants lose water vapour', Body: BagStep },
    { id: 'phloem', title: 'Food moves where it is needed', Body: PhloemStep },
  ], c('At night the stomata are closed. What mainly pushes water up the xylem then?', [['root', 'Root pressure'], ['transpiration', 'Transpiration pull'], ['phloem', 'ATP in the phloem']], 'root', 'Transpiration stops when stomata close, so root pressure is more important at night. By day, transpiration pull is the main force.')),
  excretion: L('5.5 Excretion', 'Excretion', ['amoeba', 'urinary'], [
    { id: 'cell', title: 'Wastes leave a single cell', Body: CellWasteStep },
    { id: 'system', title: 'The excretory system', Body: UrinaryStep },
    { id: 'path', title: 'The path of urine', Body: UrinePathStep },
  ], c('The kidneys in human beings are a part of the system for:', [['excretion', 'Excretion'], ['nutrition', 'Nutrition'], ['respiration', 'Respiration']], 'excretion', 'The kidneys filter nitrogenous wastes such as urea out of the blood and make urine.')),
  'excretion-human-beings': L('5.5.1 Excretion in human beings', 'Excretion in human beings', ['nephron', 'urinary'], [
    { id: 'zoom', title: 'From kidney to nephron', Body: NephronZoomStep },
    { id: 'filter', title: 'Filtration in a nephron', Body: FiltrationStep },
    { id: 'reabsorb', title: 'What goes back into the blood?', Body: ReabsorbStep },
    { id: 'amount', title: 'How much urine?', Body: UrineAmountStep },
  ], c('Which of these is normally reabsorbed from the tubule back into the blood?', [['glucose', 'Glucose and amino acids'], ['urea', 'Urea'], ['cells', 'Blood cells, which were filtered out']], 'glucose', 'Useful substances such as glucose, amino acids, salts and much of the water are selectively reabsorbed. Urea stays in the urine.')),
  'excretion-plants': L('5.5.2 Excretion in plants', 'Excretion in plants', ['leafSection', 'resin', 'cutting'], [
    { id: 'gases', title: 'Gases as wastes', Body: PlantGasStep },
    { id: 'resin', title: 'Resins and gums', Body: ResinStep },
    { id: 'where', title: 'Where plant wastes go', Body: PlantWasteStep },
  ], c('Which of these is a way plants get rid of wastes?', [['leaves', 'Storing wastes in old leaves that fall off'], ['kidney', 'Filtering them in nephrons'], ['sweat', 'Sweating them out through the bark']], 'leaves', 'Plants store wastes in vacuoles, in leaves that fall off, or as resins and gums in old xylem. Some wastes go into the soil.')),
};

function LessonView({ lesson }) {
  const [step, setStep] = useState(lesson.steps[0].id);
  const s = lesson.steps.find((x) => x.id === step) || lesson.steps[0];
  const Body = s.Body;
  return <Lesson section={lesson.section} title={lesson.title} steps={lesson.steps} step={s.id} onStep={setStep} credits={creditsFor(lesson.images)}>
    <Body key={s.id} />
  </Lesson>;
}

export default function LifeProcessesLab({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['life-processes-introduction'];
  return <div className="lp-lab">
    <LessonView key={topicId} lesson={lesson} />
    <SimulationCheck key={`check-${topicId}`} topicId={topicId} onActivity={onSimulationActivity} {...lesson.check} />
  </div>;
}
