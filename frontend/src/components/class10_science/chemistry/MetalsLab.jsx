import React, { useMemo, useState } from 'react';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Picture, Arrow, useDrag } from '../lesson/LessonKit.jsx';
import './MetalsLab.css';

// Metals and Non-metals (NCERT Class 10, Chapter 3): one realistic lesson per topic, built from
// real photos with thin overlays. The step player below is shared with the Carbon lab.

import mixedSrc from '../assets/metals/tray-mixed.webp';
import metalsTraySrc from '../assets/metals/tray-metals.webp';
import nonmetalsSrc from '../assets/metals/tray-nonmetals.webp';
import burnTraySrc from '../assets/metals/tray-burn.webp';
import waterTraySrc from '../assets/metals/tray-water.webp';
import oresSrc from '../assets/metals/tray-ores.webp';
import rustsSrc from '../assets/metals/tray-corrosion.webp';
import stripsSrc from '../assets/metals/tray-strips.webp';
import naCl2Src from '../assets/metals/tray-na-cl.webp';
import allotropesSrc from '../assets/metals/diamond-graphite.webp';
import sodiumSrc from '../assets/metals/sodium.webp';
import sulphurSrc from '../assets/metals/sulphur.webp';
import ironSrc from '../assets/metals/iron.webp';
import alBlockSrc from '../assets/metals/aluminium.webp';
import galvanisedSrc from '../assets/metals/galvanised.webp';
import latticeSrc from '../assets/metals/nacl-lattice.webp';
import copperWireSrc from '../assets/metals/copper-wire.webp';
import alFoilSrc from '../assets/metals/aluminium-foil.webp';
import mgBurnSrc from '../assets/metals/mg-burning.webp';
import naWaterSrc from '../assets/metals/na-water.webp';
import acidTubeSrc from '../assets/metals/rack.webp';
import silver1Src from '../assets/metals/silver-1.webp';
import rackSrc from '../assets/metals/tray-tubes.webp';
import samplesSrc from '../assets/metals/lab-samples.webp';
import haliteSrc from '../assets/metals/halite.webp';
import panningSrc from '../assets/metals/panning.webp';
import cinnabarSrc from '../assets/metals/cinnabar.webp';
import mercurySrc from '../assets/metals/mercury.webp';
import furnaceSrc from '../assets/metals/tray-zinc.webp';
import thermiteMixSrc from '../assets/metals/thermite-mix.webp';
import thermiteSrc from '../assets/metals/thermite.webp';
import refiningSrc from '../assets/metals/tray-refining.webp';
import rustSrc from '../assets/metals/rust.webp';
import brassSrc from '../assets/metals/brass.webp';
import nativeCopperSrc from '../assets/metals/native-copper.webp';
import credits from '../assets/metals/credits.json';
import * as M from './metalsModel.js';

/* ------------------------------------------------------------------ */
/* Step player: each topic is data (steps of a few kinds) shown with the LessonKit look.
   Exported so the Carbon lab can use the same player. */

const fontFor = (w) => Math.max(24, Math.round(w * 0.032));

export function TopicLesson({ topic, credits, topicId, onActivity }) {
  const steps = topic.steps.map((s, i) => ({ id: `s${i}`, title: s.title }));
  const [step, setStep] = useState('s0');
  const index = Number(step.slice(1));
  const spec = topic.steps[index];
  return <>
    <Lesson section={topic.section} title={topic.title} steps={steps} step={step} onStep={setStep} credits={credits}>
      <StepView key={`${topicId}-${step}`} spec={spec} />
    </Lesson>
    {topic.check && <SimulationCheck key={topicId} topicId={topicId} onActivity={onActivity} {...topic.check} />}
  </>;
}

function StepView({ spec }) {
  const Kind = KINDS[spec.type];
  return <>
    <Prompt kicker={spec.kicker}>{spec.prompt}</Prompt>
    <Kind spec={spec} />
  </>;
}

function Pic({ img, zoom, ring, parts, onPart, activePart, children, alt }) {
  return <Picture src={img.src} w={img.w} h={img.h} alt={alt || img.alt} zoom={zoom} ring={ring} parts={parts} onPart={onPart} activePart={activePart} maxHeight={img.maxHeight || 420}>{children}</Picture>;
}

// A text tag drawn on the picture, sized in image pixels.
export function Tag({ x, y, text, w, color = '#1f2933', anchor = 'middle', size, halo = '#fff' }) {
  const fs = size || fontFor(w);
  return <text x={x} y={y} textAnchor={anchor} pointerEvents="none" style={{ font: `700 ${fs}px Inter, system-ui, sans-serif`, fill: color, paintOrder: 'stroke', stroke: halo, strokeWidth: halo === 'none' ? 0 : fs / 4, strokeLinejoin: 'round' }}>{text}</text>;
}

function Marker({ x, y, n, w, color = '#1f2a37' }) {
  const r = Math.max(18, w * 0.026);
  return <g pointerEvents="none"><circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={r / 4} />
    <text x={x} y={y + r * 0.36} textAnchor="middle" fill="#fff" style={{ font: `700 ${r * 1.05}px Inter, system-ui, sans-serif` }}>{n}</text></g>;
}

/* Zoom: segmented buttons zoom into the picture with a dashed ring. */
function ZoomStep({ spec }) {
  const [i, setI] = useState(0);
  const o = spec.options[i];
  const img = o.img || spec.img;
  return <>
    <Segments value={i} onChange={setI} options={spec.options.map((x, k) => ({ value: k, label: x.label }))} />
    <Pic img={img} zoom={o.zoom || null} ring={o.ring || null}>{o.overlay?.(img)}</Pic>
    <Caption term={o.term}>{o.text}</Caption>
  </>;
}

/* Tap: tap regions of the picture; each shows its own caption. */
function TapStep({ spec }) {
  const [id, setId] = useState(null);
  const [seen, setSeen] = useState([]);
  const p = spec.parts.find((x) => x.id === id);
  const tap = (k) => { setId(k); setSeen((s) => (s.includes(k) ? s : [...s, k])); };
  return <>
    <Pic img={spec.img} parts={spec.parts} onPart={tap} activePart={id} ring={p?.ring || (p ? { cx: p.x + p.w / 2, cy: p.y + p.h / 2, rx: p.w * 0.6, ry: p.h * 0.6 } : null)}>
      {spec.overlay?.(spec.img, seen)}
      {spec.parts.map((q) => seen.includes(q.id) && q.tag !== false && <Tag key={q.id} x={q.tx ?? q.x + q.w / 2} y={q.ty ?? q.y - 12} text={q.tag || q.label} w={spec.img.w} />)}
    </Pic>
    {spec.parts.length > 2 && <Row><span className="lk-count">{seen.length} of {spec.parts.length} tapped</span></Row>}
    {p ? <Caption term={p.term || p.label}>{p.text}</Caption> : <Caption term={spec.intro.term}>{spec.intro.text}</Caption>}
    {seen.length === spec.parts.length && spec.done && <Caption term={spec.done.term}>{spec.done.text}</Caption>}
  </>;
}

/* Order: tap regions in the right order; numbered markers and arrows build up. */
function OrderStep({ spec }) {
  const [done, setDone] = useState(0);
  const [miss, setMiss] = useState(null);
  const list = spec.parts;
  const next = list[done];
  const at = (p) => p.at || { x: p.x + p.w / 2, y: p.y + p.h / 2 };
  const tap = (id) => {
    if (!next) return;
    if (id === next.id) { setDone(done + 1); setMiss(null); } else setMiss(list.find((f) => f.id === id));
  };
  const path = list.slice(0, done);
  const w = spec.img.w;
  return <>
    <Pic img={spec.img} parts={list} onPart={tap}>
      {spec.overlay?.(spec.img, done)}
      {spec.arrows !== false && path.slice(1).map((f, k) => { const a = at(path[k]); const b = at(f); return <Arrow key={f.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} color="#287fd1" width={w * 0.008} head={w * 0.025} />; })}
      {path.map((f, k) => <Marker key={f.id} {...at(f)} n={k + 1} w={w} />)}
      {path.map((f) => f.tag && <Tag key={`t${f.id}`} x={at(f).x} y={at(f).y + w * 0.075} text={f.tag} w={w} />)}
    </Pic>
    <Row><span className="lk-count">{done} of {list.length}</span><Button ghost onClick={() => { setDone(0); setMiss(null); }}>Reset</Button></Row>
    {miss ? <Caption tone="warn" term="Not yet">{miss.early || `${miss.label} comes later.`} {spec.hint}</Caption>
      : done === list.length ? <Caption term={spec.done.term}>{spec.done.text}</Caption>
        : done ? <Caption term={list[done - 1].label}>{list[done - 1].text}</Caption>
          : <Caption term={spec.intro.term}>{spec.intro.text}</Caption>}
  </>;
}

/* Fade: a slider cross-fades two photos of the same scene (before and after). */
function FadeStep({ spec }) {
  const [v, setV] = useState(spec.start ?? 0);
  const stage = [...spec.stages].reverse().find((s) => v >= s.at) || spec.stages[0];
  const t = v / 100;
  return <>
    <div className="mt-stack">
      <Pic img={spec.img}>{!spec.img2 && spec.overlay?.(t, spec.img)}</Pic>
      {spec.img2 && <div className="mt-over" style={{ opacity: spec.fade ? spec.fade(t) : t }} aria-hidden="true"><Pic img={spec.img2} alt="">{spec.overlay?.(t, spec.img2)}</Pic></div>}
    </div>
    <Slider label={spec.label} value={v} min={0} max={100} onChange={setV} format={spec.format ? () => spec.format(t) : undefined} left={spec.left} right={spec.right} />
    <Caption term={stage.term} tone={stage.tone}>{stage.text}</Caption>
  </>;
}

/* Predict, then reveal: pick an answer; the result photo and its caption appear. */
function ChoiceStep({ spec }) {
  const [pick, setPick] = useState(null);
  const shown = pick !== null;
  const right = pick === spec.answer;
  const img = shown && spec.img2 ? spec.img2 : spec.img;
  return <>
    <Pic img={img}>{shown ? spec.overlay?.(img) : spec.before?.(img)}</Pic>
    <p className="mt-question">{spec.question}</p>
    <Row>{spec.choices.map((c) => <Button key={c.value} ghost={pick !== c.value} active={shown && c.value === spec.answer} disabled={shown && pick !== c.value && c.value !== spec.answer} onClick={() => setPick(c.value)}>{c.label}</Button>)}
      {shown && <Button ghost onClick={() => setPick(null)}>Try again</Button>}</Row>
    {!shown ? <Caption term="Predict" tone="warn">{spec.wait || 'Choose an answer to see what happens.'}</Caption>
      : <Caption term={right ? spec.reveal.term : `Not quite. ${spec.reveal.term}`} tone={right ? 'good' : 'warn'}>{spec.reveal.text}</Caption>}
  </>;
}

/* Count: a button marks the next item on the picture. */
function CountStep({ spec }) {
  const [n, setN] = useState(0);
  const w = spec.img.w;
  const cur = spec.marks[n - 1];
  return <>
    <Pic img={spec.img} ring={cur?.ring || null}>
      {spec.marks.slice(0, n).map((m, k) => <g key={k}><Marker x={m.x} y={m.y} n={k + 1} w={w} color={m.color} />{m.tag && <Tag x={m.tx ?? m.x} y={m.ty ?? m.y + w * 0.07} text={m.tag} w={w} />}</g>)}
    </Pic>
    <Row><Button disabled={n >= spec.marks.length} onClick={() => setN(n + 1)}>{spec.button || 'Count next'}</Button><span className="lk-count">{n} of {spec.marks.length}</span>{n > 0 && <Button ghost onClick={() => setN(0)}>Reset</Button>}</Row>
    {n === 0 ? <Caption term={spec.intro.term}>{spec.intro.text}</Caption>
      : n === spec.marks.length && spec.done ? <Caption term={spec.done.term}>{cur.text ? `${cur.text} ` : ''}{spec.done.text}</Caption>
        : <Caption term={cur.term || cur.tag}>{cur.text}</Caption>}
  </>;
}

/* Drag: drag items onto targets on the picture. Click an item, then tap a target, also works. */
function DragStep({ spec }) {
  const [sel, setSel] = useState(spec.items[0].id);
  const [results, setResults] = useState({}); // targetId -> { item, ...judge }
  const [last, setLast] = useState(null);
  const w = spec.img.w;
  const drop = (itemId, targetId) => {
    const r = spec.judge(itemId, targetId);
    setResults((old) => ({ ...old, [targetId]: { item: itemId, ...r } }));
    setLast(r);
  };
  const targetAt = (p) => spec.targets.find((t) => p.x >= t.x && p.x <= t.x + t.w && p.y >= t.y && p.y <= t.y + t.h);
  const placed = Object.values(results).length;
  return <>
    <Pic img={spec.img} parts={spec.targets} onPart={(id) => drop(sel, id)}>
      {spec.targets.map((t) => { const r = results[t.id]; return <g key={t.id} pointerEvents="none">
        {spec.tint && r?.tint && <rect x={t.x} y={t.y + t.h * (spec.tintTop ?? 0.45)} width={t.w} height={t.h * (1 - (spec.tintTop ?? 0.45))} rx={t.w * 0.2} fill={r.tint} opacity="0.45" />}
        {!t.hidden && <rect x={t.x} y={t.y} width={t.w} height={t.h} rx={Math.min(t.w, t.h) * 0.15} fill="none" stroke={r ? (r.ok ? '#2f8a5b' : '#c9732c') : '#287fd1'} strokeWidth={w * 0.004} strokeDasharray={r ? undefined : `${w * 0.012} ${w * 0.009}`} />}
        {t.label && <Tag x={t.x + t.w / 2} y={t.ly ?? t.y - w * 0.012} text={t.label} w={w} size={t.size} />}
        {spec.draw?.(t, r, w)}
        {r?.mark && <Tag x={t.x + t.w / 2} y={t.my ?? t.y + t.h + fontFor(w) * 1.1} text={r.mark} w={w} color={r.ok ? '#2f8a5b' : '#b5561c'} size={t.size} />}
      </g>; })}
      {spec.extra?.(results, w)}
      {spec.items.map((it) => <DragItem key={it.id} item={it} w={w} selected={sel === it.id} onSelect={() => setSel(it.id)} onDrop={(p) => { const t = targetAt(p); if (t) drop(it.id, t.id); }} />)}
    </Pic>
    {spec.items.length > 1 && <Segments label="Choose what to place" value={sel} onChange={setSel} options={spec.items.map((it) => ({ value: it.id, label: it.label }))} />}
    <Row><span className="lk-count">{spec.countLabel ? spec.countLabel(placed) : `${placed} of ${spec.targets.length} tried`}</span>{placed > 0 && <Button ghost onClick={() => { setResults({}); setLast(null); }}>Reset</Button>}</Row>
    {spec.done && placed === spec.targets.length && Object.values(results).every((r) => r.ok) ? <Caption term={spec.done.term}>{spec.done.text}</Caption>
      : last ? <Caption term={last.term} tone={last.ok ? 'good' : 'warn'}>{last.text}</Caption> : <Caption term={spec.intro.term}>{spec.intro.text}</Caption>}
  </>;
}

function DragItem({ item, w, selected, onSelect, onDrop }) {
  const [pos, setPos] = useState(null);
  const size = item.size || w * 0.11;
  const { dragging, dragProps } = useDrag({
    onMove: (p) => setPos(p),
    onEnd: (p, dist) => { setPos(null); if (dist < 6) onSelect(); else onDrop(p); },
  });
  const x = pos ? pos.x - size / 2 : item.x; const y = pos ? pos.y - size / 2 : item.y;
  const fs = Math.round(size * 0.24);
  return <g {...dragProps} role="button" tabIndex={0} aria-label={`Drag ${item.label}`} aria-pressed={selected}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(); } }} opacity={dragging ? 0.9 : 1}>
    <rect x={x - 6} y={y - 6} width={size + 12} height={size + fs * 1.5 + 12} rx="10" fill="#fff" stroke={selected ? '#1f2a37' : '#c9ced6'} strokeWidth={selected ? 5 : 3} />
    {item.icon ? item.icon(x, y, size) : item.crop ? <svg x={x} y={y} width={size} height={size} viewBox={`${item.crop.x} ${item.crop.y} ${item.crop.w} ${item.crop.h}`} preserveAspectRatio="xMidYMid slice"><image href={item.crop.src} width={item.crop.iw} height={item.crop.ih} /></svg> : item.img ? <image href={item.img.src} x={x} y={y} width={size} height={size} preserveAspectRatio="xMidYMid slice" />
      : <rect x={x} y={y} width={size} height={size} rx="8" fill={item.color || '#9aa3ad'} />}
    <text x={x + size / 2} y={y + size + fs * 1.15} textAnchor="middle" style={{ font: `700 ${fs}px Inter, system-ui, sans-serif`, fill: '#1f2933' }}>{item.short || item.label}</text>
  </g>;
}

/* Custom step: the topic supplies its own component (used for electron sharing, micelles). */
function CustomStep({ spec }) { const C = spec.render; return <C spec={spec} />; }

const KINDS = { zoom: ZoomStep, tap: TapStep, order: OrderStep, fade: FadeStep, choice: ChoiceStep, count: CountStep, drag: DragStep, custom: CustomStep };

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

/* ------------------------------------------------------------------ */
/* Photos with the overlay coordinates measured on each image           */

const PIC = (src, w, h, alt, more = {}) => ({ src, w, h, alt, ...more });

const PHOTOS = {
  allotropes: PIC(allotropesSrc, 961, 562, 'Photo of a piece of graphite (left) and a diamond crystal (right)', {
    graphiteZoom: { x: 30, y: 40, w: 520, h: 490 }, graphiteRing: { cx: 290, cy: 290, rx: 270, ry: 250 },
    diamondZoom: { x: 560, y: 290, w: 300, h: 240 }, diamondRing: { cx: 718, cy: 410, rx: 115, ry: 105 },
    graphiteAt: { x: 290, y: 550 }, diamondAt: { x: 718, y: 270 },
  }),
  sodium: PIC(sodiumSrc, 1000, 750, 'Photo of freshly cut pieces of sodium metal'),
  sulphur: PIC(sulphurSrc, 1000, 750, 'Photo of yellow lumps of sulphur'),
  iron: PIC(ironSrc, 960, 668, 'Photo of iron nails'),
  alBlock: PIC(alBlockSrc, 706, 706, 'Photo of a block of aluminium'),
  galvanised: PIC(galvanisedSrc, 900, 600, 'Photo of a galvanised steel sheet with zinc crystals', { zoom: { x: 380, y: 230, w: 300, h: 200 }, ring: { cx: 530, cy: 330, rx: 120, ry: 85 } }),
  lattice: PIC(latticeSrc, 1000, 948, 'Model of a sodium chloride crystal: purple sodium ions and green chloride ions'),
  copperWire: PIC(copperWireSrc, 661, 664, 'Photo of stranded copper wire', { wire: [{ x: 175, y: 150 }, { x: 330, y: 124 }, { x: 498, y: 94 }] }),
  alFoil: PIC(alFoilSrc, 960, 720, 'Photo of a roll of thin aluminium foil'),
  mgBurn: PIC(mgBurnSrc, 1000, 666, 'Photo of a magnesium ribbon burning with a dazzling white flame', { options: [
    { label: 'Whole photo', term: 'Burning magnesium', text: 'A coil of magnesium ribbon, cleaned with sandpaper, burns in air.' },
    { label: 'Ribbon', zoom: { x: 140, y: 270, w: 300, h: 260 }, ring: { cx: 270, cy: 400, rx: 120, ry: 100 }, term: 'Magnesium ribbon', text: 'A shiny metal before it burns.' },
    { label: 'Flame', zoom: { x: 300, y: 260, w: 300, h: 300 }, ring: { cx: 440, cy: 430, rx: 110, ry: 120 }, term: 'Dazzling white flame', text: 'Magnesium combines with oxygen of the air, giving out heat and light.' },
    { label: 'White ash', zoom: { x: 180, y: 380, w: 440, h: 220 }, ring: { cx: 390, cy: 520, rx: 170, ry: 60 }, term: 'Magnesium oxide', text: 'The white powder left behind is magnesium oxide, MgO.' },
  ] }),
  naWater: PIC(naWaterSrc, 960, 904, 'Photo of sodium reacting with water in a dish: it catches fire with an orange flame'),
  acidTube: PIC(acidTubeSrc, 960, 764, 'Photo of two clean test tubes in a rack', { itemX: 670, liquid: { x: 300, y: 440, w: 170, h: 320 } }),
  silver1: PIC(silver1Src, 1000, 666, 'Photo of silver crystals grown on a copper coil in silver nitrate solution, which has turned blue'),
  rack: PIC(rackSrc, 988, 550, 'Four clean test tubes in a rack (the same photo twice)', { tintTop: 0.45, itemX: [22, 22, 22], itemY: [30, 165, 300], tubes: [135, 250, 621, 736].map((x) => ({ x, y: 140, w: 115, h: 330 })) }),
  samples: PIC(samplesSrc, 960, 900, 'Photo of test tubes of coloured salt solutions in a rack'),
  halite: PIC(haliteSrc, 960, 900, 'Photo of clear cube-shaped crystals of rock salt (halite)', { edgeZoom: { x: 110, y: 30, w: 560, h: 470 }, edgeRing: { cx: 380, cy: 260, rx: 260, ry: 210 } }),
  panning: PIC(panningSrc, 960, 774, 'Photo of people washing crushed earth in pans of water in a stream', { pan: { cx: 360, cy: 640, rx: 150, ry: 70 } }),
  cinnabar: PIC(cinnabarSrc, 960, 796, 'Photo of red cinnabar (HgS), the ore of mercury'),
  mercury: PIC(mercurySrc, 960, 1042, 'Photo of liquid mercury metal poured into a dish'),
  nativeCopper: PIC(nativeCopperSrc, 1000, 946, 'Photo of native copper'),
  furnace: PIC(furnaceSrc, 994, 390, 'Zinc blende (ZnS), calamine (ZnCO₃) and coke (carbon)', { tiles: true }),
  thermiteMix: PIC(thermiteMixSrc, 960, 640, 'Photo of thermite mixture: iron(III) oxide and aluminium powder'),
  thermite: PIC(thermiteSrc, 960, 720, 'Photo of thermite welding of a railway track: molten iron flows into the joint'),
  refining: PIC(refiningSrc, 994, 390, 'Impure copper, copper sulphate crystals and pure copper wire', { labels: { anode: { x: 165, y: 40 }, cathode: { x: 829, y: 40 }, mud: { x: 165, y: 300 }, ions: { y: 150 } } }),
  rust: PIC(rustSrc, 760, 600, 'Photo of a rusted iron surface'),
  brass: PIC(brassSrc, 960, 612, 'Photo of a brass block beside pieces of zinc and copper'),
};

/* ------------------------------------------------------------------ */
/* Images                                                               */


// Sample trays are composites of real photos (see credits). Tile layout must match compose.py.
const GAP = 16; const LAB = 56;
function trayParts(items, cols, tile) {
  return items.map((it, i) => {
    const r = Math.floor(i / cols); const c = i % cols;
    const x = GAP + c * (tile + GAP); const y = GAP + r * (tile + LAB + GAP);
    return { ...it, x, y, w: tile, h: tile, ring: { cx: x + tile / 2, cy: y + tile / 2, rx: tile * 0.56, ry: tile * 0.56 }, tx: x + tile / 2, ty: y + tile + 42, at: { x: x + tile / 2, y: y + tile / 2 } };
  });
}
const traySize = (n, cols, tile) => ({ w: GAP + cols * (tile + GAP), h: GAP + Math.ceil(n / cols) * (tile + LAB + GAP) - GAP + 8 });
const trayLabels = (parts) => (img) => parts.map((p) => <Tag key={p.id} x={p.tx} y={p.ty} text={p.name || p.label} w={img.w} size={Math.max(24, Math.min(34, p.w * 0.15))} />);
const tileZoom = (p) => ({ x: p.x - 10, y: p.y - 10, w: p.w + 20, h: p.h + LAB + 10 });

const MIXED = trayParts([
  { id: 'cu', label: 'Copper', text: 'A metal. Its surface shines with a reddish-brown lustre.' },
  { id: 'al', label: 'Aluminium', text: 'A metal. Freshly cut, it is silvery and shiny.' },
  { id: 'au', label: 'Gold', text: 'A metal. Shiny yellow crystals; it never loses its lustre.' },
  { id: 's', label: 'Sulphur', text: 'A non-metal. Yellow, dull and brittle: it crumbles.' },
  { id: 'i', label: 'Iodine', text: 'A non-metal, yet it is lustrous. An exception!' },
  { id: 'c', label: 'Graphite', text: 'A non-metal form of carbon. It conducts electricity: another exception.' },
], 3, 310);
const METALS = trayParts([
  { id: 'cu', label: 'Copper', name: 'Copper' }, { id: 'al', label: 'Aluminium', name: 'Aluminium' }, { id: 'fe', label: 'Iron', name: 'Iron' },
  { id: 'au', label: 'Gold', name: 'Gold' }, { id: 'na', label: 'Sodium', name: 'Sodium' },
], 3, 310);
const NONMETALS = trayParts([
  { id: 's', label: 'Sulphur', text: 'Yellow and dull. Struck with a hammer it breaks into powder: brittle.' },
  { id: 'i', label: 'Iodine', text: 'Violet-black crystals with a shine. Iodine is a non-metal but it is lustrous.' },
  { id: 'gr', label: 'Graphite', text: 'Soft and slippery. It is the only non-metal here that conducts electricity.' },
  { id: 'd', label: 'Diamond', text: 'The hardest natural substance known, with a very high melting point.' },
], 4, 230);
const BURN = trayParts([
  { id: 'Na', label: 'Sodium' }, { id: 'Mg', label: 'Magnesium' }, { id: 'Fe', label: 'Iron' }, { id: 'Cu', label: 'Copper' }, { id: 'Au', label: 'Gold' },
], 3, 310);
const WATERS = trayParts([
  { id: 'Na', label: 'Sodium' }, { id: 'Mg', label: 'Magnesium' }, { id: 'Al', label: 'Aluminium' }, { id: 'Fe', label: 'Iron' }, { id: 'Cu', label: 'Copper' },
], 3, 310);
const ORES = trayParts([
  { id: 'Au', label: 'Gold', text: 'Found free in nature as nuggets: gold is at the bottom of the activity series.' },
  { id: 'Cu', label: 'Native copper', text: 'Copper is sometimes found free, but mostly as its sulphide (Cu₂S) or oxide.' },
  { id: 'Hg', label: 'Cinnabar', text: 'Cinnabar, HgS, is the ore of mercury: a sulphide ore.' },
  { id: 'Fe', label: 'Haematite', text: 'Haematite, Fe₂O₃, is the main ore of iron: an oxide ore.' },
  { id: 'Al', label: 'Bauxite', text: 'Bauxite, Al₂O₃·2H₂O, is the ore of aluminium. Aluminium is never found free.' },
], 3, 310);
const RUSTS = trayParts([
  { id: 'fe', label: 'Iron', text: 'Iron left in moist air gets a coat of a brown flaky substance: rust.' },
  { id: 'ag', label: 'Silver', text: 'Silver turns black in air. It reacts with sulphur in the air to form silver sulphide.' },
  { id: 'cu', label: 'Copper', text: 'Copper gains a green coat. It reacts with moist carbon dioxide to form basic copper carbonate.' },
], 3, 310);

const ZINC = trayParts([{ id: 'zns', label: 'Zinc blende, ZnS' }, { id: 'znco3', label: 'Calamine, ZnCO₃' }, { id: 'c', label: 'Coke, C' }], 3, 310);
const REFINE = trayParts([
  { id: 'anode', label: 'Anode', name: 'Anode', tag: false, term: 'Anode: impure copper', text: 'A thick block of impure copper is joined to the positive terminal.' },
  { id: 'electrolyte', label: 'Electrolyte', name: 'Electrolyte', tag: false, term: 'Electrolyte: acidified copper sulphate', text: 'A solution of a salt of the metal. Its copper ions carry the current.' },
  { id: 'cathode', label: 'Cathode', name: 'Cathode', tag: false, term: 'Cathode: pure copper', text: 'A thin strip of pure copper is joined to the negative terminal.' },
], 3, 310);

const STRIPS = trayParts(['Mg', 'Al', 'Zn', 'Fe', 'Cu', 'Ag'].map((id) => ({ id, label: id })), 6, 150);
const STRIPS_SIZE = traySize(6, 6, 150);
// A metal sample cut from the strips tray, used as a draggable thumbnail.
const thumb = (id) => { const p = STRIPS.find((s) => s.id === id); return { src: stripsSrc, iw: STRIPS_SIZE.w, ih: STRIPS_SIZE.h, x: p.x, y: p.y, w: p.w, h: p.h }; };

const IMG = {
  oreRing: { cx: ORES[4].x + ORES[4].w * 0.5, cy: ORES[4].y + ORES[4].h * 0.5, rx: ORES[4].w * 0.3, ry: ORES[4].h * 0.3 },
  mixed: PIC(mixedSrc, traySize(6, 3, 310).w, traySize(6, 3, 310).h, 'Real samples: copper, aluminium, gold, sulphur, iodine and graphite'),
  metals: PIC(metalsTraySrc, traySize(5, 3, 310).w, traySize(5, 3, 310).h, 'Real samples of copper, aluminium, iron, gold and sodium'),
  nonmetals: PIC(nonmetalsSrc, traySize(4, 4, 230).w, traySize(4, 4, 230).h, 'Real samples of sulphur, iodine, graphite and diamond'),
  burn: PIC(burnTraySrc, traySize(5, 3, 310).w, traySize(5, 3, 310).h, 'Real samples of sodium, magnesium, iron, copper and gold'),
  water: PIC(waterTraySrc, traySize(5, 3, 310).w, traySize(5, 3, 310).h, 'Real samples of sodium, magnesium, aluminium, iron and copper'),
  ores: PIC(oresSrc, traySize(5, 3, 310).w, traySize(5, 3, 310).h, 'Gold nugget, native copper, cinnabar, haematite and bauxite'),
  naCl2: PIC(naCl2Src, traySize(2, 2, 470).w, traySize(2, 2, 470).h, 'Photos of sodium metal (left) and chlorine gas (right)'),
  rusts: PIC(rustsSrc, traySize(3, 3, 310).w, traySize(3, 3, 310).h, 'Rusted iron, tarnished silver and green copper'),
  ...PHOTOS,
};

/* ------------------------------------------------------------------ */
/* Steps that need their own picture logic                              */

// Displacement game: drag metal strips into salt solutions (Activity 3.12, Table 3.2).
function displacementStep(title, prompt) {
  const r = IMG.rack;
  return {
    type: 'drag', title, kicker: 'Try', prompt,
    img: r, tint: true, tintTop: r.tintTop,
    items: [
      { id: 'Zn', label: 'Zinc', short: 'Zn', crop: thumb('Zn'), x: r.itemX[0], y: r.itemY[0] },
      { id: 'Fe', label: 'Iron', short: 'Fe', crop: thumb('Fe'), x: r.itemX[1], y: r.itemY[1] },
      { id: 'Cu', label: 'Copper', short: 'Cu', crop: thumb('Cu'), x: r.itemX[2], y: r.itemY[2] },
    ],
    targets: r.tubes.map((t, i) => ({ ...t, id: ['Cu', 'Fe', 'Zn', 'Ag'][i], label: ['CuSO₄', 'FeSO₄', 'ZnSO₄', 'AgNO₃'][i], ly: i % 2 ? r.h - 22 : t.y - 14, my: t.y + t.h * (i % 2 ? 0.78 : 0.45) })),
    judge: (metal, salt) => {
      const anion = salt === 'Ag' ? 'NO3' : 'SO4';
      if (metal === salt) return { ok: true, mark: 'same metal', term: 'No change', text: `${M.metalName(metal)} in its own salt solution: nothing to displace.` };
      const eq = M.displacementEquation(metal, salt, anion);
      if (!eq) return { ok: false, mark: 'no change', term: `${M.metalName(metal)} is less reactive`, text: `${M.metalName(metal)} is below ${M.metalName(salt).toLowerCase()} in the reactivity series, so it cannot displace it. No reaction.` };
      const deposit = { Cu: 'a reddish-brown coat of copper', Fe: 'a dark grey coat of iron', Zn: 'a grey coat of zinc', Ag: 'shiny crystals of silver' }[salt];
      const colour = salt === 'Cu' ? ' The blue colour fades.' : salt === 'Fe' ? ' The pale green colour fades.' : salt === 'Ag' && metal === 'Cu' ? ' The solution turns blue.' : '';
      return { ok: true, mark: `${M.metalName(metal).toLowerCase()} wins`, tint: metal === 'Cu' ? '#5f9fd6' : '#eef2f3', term: M.pretty(eq.equation), text: `The strip gets ${deposit}.${colour} ${M.metalName(metal)} is more reactive than ${M.metalName(salt).toLowerCase()}.` };
    },
    countLabel: (n) => `${n} of 4 solutions tried`,
    intro: { term: 'Displacement', text: 'A more reactive metal pushes a less reactive metal out of its salt solution.' },
  };
}

// Electron transfer Na → Cl drawn over photos of the two elements (Fig. 3.5).
const NA_AT = { x: 251, y: 251 }; const CL_AT = { x: 737, y: 251 };
function shellsAt(c, counts, r0, colour, w, lostIndex) {
  return [<circle key="bg" cx={c.x} cy={c.y} r={r0 * 2.9} fill="#fff" opacity="0.82" pointerEvents="none" />, <circle key="n" cx={c.x} cy={c.y} r={r0 * 0.45} fill={colour} pointerEvents="none" />, ...counts.map((n, k) => {
    const r = r0 + k * r0 * 0.75;
    return <g key={k} pointerEvents="none"><circle cx={c.x} cy={c.y} r={r} fill="none" stroke="#1f2933" strokeWidth={w * 0.0028} opacity="0.75" />
      {Array.from({ length: n }, (_, j) => { const a = (2 * Math.PI * j) / n - Math.PI / 2; return <circle key={j} cx={c.x + r * Math.cos(a)} cy={c.y + r * Math.sin(a)} r={w * 0.011} fill={lostIndex === k && j === n - 1 ? '#d0342c' : colour} stroke="#fff" strokeWidth="3" />; })}</g>;
  })];
}
const electronStep = {
  type: 'drag', title: 'Sodium gives, chlorine takes', kicker: 'Try', prompt: <>Drag sodium's <b>outer electron</b> to chlorine. You can also tap chlorine.</>,
  img: null, // set below once IMG exists
  items: [{ id: 'e', label: 'Outer electron', short: 'e⁻', icon: (x, y, s) => <circle cx={x + s / 2} cy={y + s * 0.42} r={s * 0.2} fill="#d0342c" stroke="#fff" strokeWidth="4" />, x: 440, y: 40, size: 100 }],
  targets: [{ id: 'cl', x: 520, y: 30, w: 440, h: 440, label: '', hidden: true }, { id: 'na', x: 30, y: 30, w: 440, h: 440, label: '', hidden: true }],
  judge: (_, t) => (t === 'cl'
    ? { ok: true, term: 'Na⁺ and Cl⁻ form', text: `Na (${M.shells(11).join(',')}) loses one electron to become Na⁺ (${M.ionConfiguration('Na', -1)}). Cl (${M.shells(17).join(',')}) gains it to become Cl⁻ (${M.ionConfiguration('Cl', 1)}). Both now have full outer shells.` }
    : { ok: false, term: 'Give it away', text: 'Sodium has one electron in its outer shell. It is easier for sodium to lose it than to gain seven more.' }),
  draw: () => null,
  extra: (res, w) => {
    const moved = res.cl?.ok;
    return <g pointerEvents="none">
      {shellsAt(NA_AT, moved ? [2, 8] : [2, 8, 1], 46, '#2f5fd0', w, moved ? -1 : 2)}
      {shellsAt(CL_AT, moved ? [2, 8, 8] : [2, 8, 7], 46, '#2f8a5b', w, moved ? 2 : -1)}
      <Tag x={NA_AT.x} y={NA_AT.y + 180} text={moved ? `Na⁺ (${M.ionConfiguration('Na', -1)})` : `Na (${M.shells(11).join(', ')})`} w={w} />
      <Tag x={CL_AT.x} y={CL_AT.y + 180} text={moved ? `Cl⁻ (${M.ionConfiguration('Cl', 1)})` : `Cl (${M.shells(17).join(', ')})`} w={w} />
      {moved && <Arrow x1={NA_AT.x + 140} y1={NA_AT.y} x2={CL_AT.x - 140} y2={CL_AT.y} color="#d0342c" width={6} head={22} />}
    </g>;
  },
  countLabel: (n) => (n ? 'Try again with Reset' : 'One electron to move'),
  intro: { term: 'Sodium and chlorine', text: 'Sodium is a soft metal; chlorine is a greenish-yellow gas.' },
};

// Ionic compounds conduct only when ions can move (Activity 3.13).
const conductOptions = [
  { label: 'Solid', key: ['NaCl', 298, 'none'], term: 'Solid: no current', text: 'The ions are held in a rigid structure and cannot move, so the bulb stays off.' },
  { label: 'Molten', key: ['NaCl', 1100, 'none'], term: 'Molten: bulb glows', text: 'Strong heat overcomes the attraction between ions. The free ions move and carry current.' },
  { label: 'In water', key: ['NaCl', 298, 'water'], term: 'In water: bulb glows', text: 'In solution the ions separate and move, so the solution conducts.' },
  { label: 'In kerosene', key: ['NaCl', 298, 'kerosene'], term: 'In kerosene: no current', text: 'Ionic compounds do not dissolve in kerosene or petrol, so no ions are free.' },
];

/* ------------------------------------------------------------------ */
/* Lessons, one per topic                                               */

const bubbles = (x, y, n, w, spread = 60) => <g pointerEvents="none">{Array.from({ length: n }, (_, k) => <circle key={k} cx={x + ((k * 37) % spread) - spread / 2} cy={y - k * (w * 0.03)} r={w * (0.008 + (k % 3) * 0.004)} fill="none" stroke="#287fd1" strokeWidth={w * 0.0035} />)}</g>;

function buildTopics() {
  const P = IMG;
  electronStep.img = P.naCl2;
  return {
    'physical-properties-metals-nonmetals': {
      section: '3.1 Physical Properties', title: 'Physical properties',
      steps: [
        {
          type: 'tap', title: 'Metal or non-metal?', kicker: 'Explore', prompt: 'Tap each real sample to see whether it is a metal or a non-metal.',
          img: P.mixed, parts: MIXED, overlay: trayLabels(MIXED),
          intro: { term: 'Look at the surfaces', text: 'Metals in their pure state have a shining surface. This property is metallic lustre.' },
          done: { term: 'Exceptions exist', text: 'Most non-metals are dull, but iodine shines and graphite conducts. We cannot sort elements by physical properties alone.' },
        },
        {
          type: 'choice', title: 'Which one lights the bulb?', kicker: 'Predict', prompt: 'Activity 3.6: each sample is placed in a circuit with a bulb.',
          img: P.allotropes, question: 'Diamond and graphite are both carbon, a non-metal. Which one makes the bulb glow?',
          choices: [{ value: 'g', label: 'Graphite' }, { value: 'd', label: 'Diamond' }, { value: 'none', label: 'Neither' }],
          answer: 'g', reveal: { term: 'Graphite conducts', text: 'Graphite, an allotrope of carbon, conducts electricity. Diamond does not, and it is the hardest natural substance known.' },
          overlay: (img) => <><Tag x={img.graphiteAt.x} y={img.graphiteAt.y} text="graphite" w={img.w} /><Tag x={img.diamondAt.x} y={img.diamondAt.y} text="diamond" w={img.w} /></>,
          before: (img) => <><Tag x={img.graphiteAt.x} y={img.graphiteAt.y} text="graphite" w={img.w} /><Tag x={img.diamondAt.x} y={img.diamondAt.y} text="diamond" w={img.w} /></>,
        },
        {
          type: 'zoom', title: 'Hard and soft', kicker: 'Explore', prompt: 'Tap a sample. Metals are generally hard, but not all.',
          options: [
            { label: 'Iron', img: P.metals, zoom: tileZoom(METALS[2]), ring: METALS[2].ring, term: 'Iron: hard', text: 'Most metals are hard, and the hardness varies from metal to metal.' },
            { label: 'Sodium', img: P.metals, zoom: tileZoom(METALS[4]), ring: METALS[4].ring, term: 'Sodium: soft', text: 'Alkali metals such as sodium are so soft that they can be cut with a knife.' },
            { label: 'Diamond', img: P.nonmetals, zoom: tileZoom(NONMETALS[3]), ring: NONMETALS[3].ring, term: 'Diamond: hardest', text: 'A non-metal that is the hardest natural substance known.' },
          ],
        },
      ],
      check: CHECKS.properties,
    },

    'metals-physical-properties': {
      section: '3.1.1 Metals', title: 'Physical properties of metals',
      steps: [
        {
          type: 'zoom', title: 'Metallic lustre', kicker: 'Explore', prompt: 'Tap a metal to zoom in on its surface.',
          options: [{ label: 'All', img: P.metals, overlay: trayLabels(METALS), term: 'Five metals', text: 'Copper, aluminium, iron, gold and sodium. All have a shining surface when fresh.' },
            ...METALS.slice(0, 4).map((p) => ({ label: p.label, img: P.metals, zoom: tileZoom(p), ring: p.ring, term: `${p.label}: lustrous`, text: { cu: 'Clean copper has a reddish-brown shine.', al: 'Aluminium is silvery white and shiny.', fe: 'Pure iron is grey and shiny.', au: 'Gold keeps its yellow shine; it does not react with air.' }[p.id] }))],
        },
        {
          type: 'fade', title: 'Malleability', kicker: 'Try', prompt: 'Activity 3.3: move the slider to strike the metal with a hammer.',
          img: P.alBlock, img2: P.alFoil, label: 'Hammer strikes', format: (t) => `${Math.round(t * 5)} strikes`, left: 'Block', right: 'Thin sheet',
          stages: [
            { at: 0, term: 'A block of aluminium', text: 'Place the metal on an iron block and strike it.' },
            { at: 40, term: 'It flattens', text: 'The metal spreads out and does not break.' },
            { at: 85, term: 'Malleability', text: 'Metals can be beaten into thin sheets, like aluminium foil. Gold and silver are the most malleable metals.' },
          ],
        },
        {
          type: 'choice', title: 'Ductility', kicker: 'Predict', prompt: 'Activity 3.4: wires are made of copper and aluminium.',
          img: P.copperWire, question: 'How long a wire can be drawn from just one gram of gold?',
          choices: [{ value: '2cm', label: 'About 2 cm' }, { value: '2m', label: 'About 2 m' }, { value: '2km', label: 'About 2 km' }],
          answer: '2km', reveal: { term: 'Ductility', text: 'The ability to be drawn into thin wires is ductility. Gold is the most ductile metal: about 2 km of wire from 1 g.' },
        },
        {
          type: 'fade', title: 'Metals conduct heat', kicker: 'Try', prompt: 'Activity 3.5: a pin is fixed with wax to the end of a copper wire. Heat the other end.',
          img: P.copperWire, label: 'Heating time',
          overlay: (t, img) => <HeatOverlay t={t} img={img} />,
          stages: [
            { at: 0, term: 'Start heating', text: 'The flame heats the wire near the clamp.' },
            { at: 40, term: 'Heat travels along the wire', text: 'The far end gets hot although only one end is heated.' },
            { at: 85, term: 'The wax melts; the pin drops', text: 'Metals are good conductors of heat and have high melting points: the wire does not melt. Silver and copper conduct heat best.' },
          ],
        },
      ],
      check: { question: 'Why are school bells made of metal?', choices: [{ value: 'son', label: 'Metals are sonorous: they ring when struck' }, { value: 'shine', label: 'Metals are shiny' }, { value: 'heat', label: 'Metals conduct heat' }], answer: 'son', explanation: 'Metals that produce a sound on striking a hard surface are sonorous. That is why bells are made of metal.' },
    },

    'nonmetals-physical-properties': {
      section: '3.1.2 Non-metals', title: 'Physical properties of non-metals',
      steps: [
        {
          type: 'tap', title: 'Four non-metals', kicker: 'Explore', prompt: 'Activity 3.7: tap each sample.',
          img: P.nonmetals, parts: NONMETALS, overlay: trayLabels(NONMETALS),
          intro: { term: 'Non-metals', text: 'Non-metals are solids or gases, except bromine, which is a liquid.' },
          done: { term: 'Mostly dull and brittle', text: 'Non-metals are generally dull, brittle and poor conductors, but iodine is lustrous and graphite conducts.' },
        },
        {
          type: 'choice', title: 'Strike sulphur', kicker: 'Predict', prompt: 'Place a piece of sulphur on an iron block and strike it with a hammer.',
          img: P.sulphur, question: 'What happens to the sulphur?',
          choices: [{ value: 'brittle', label: 'It breaks into powder' }, { value: 'sheet', label: 'It flattens into a sheet' }, { value: 'wire', label: 'It stretches into a wire' }],
          answer: 'brittle', reveal: { term: 'Brittle', text: 'Non-metals are not malleable or ductile. Solid non-metals such as sulphur break into pieces.' },
        },
        {
          type: 'zoom', title: 'Carbon: two forms', kicker: 'Explore', prompt: 'Carbon exists in different forms called allotropes. Tap one.',
          options: [
            { label: 'Graphite', img: P.allotropes, zoom: P.allotropes.graphiteZoom, ring: P.allotropes.graphiteRing, term: 'Graphite', text: 'Soft, slippery and a conductor of electricity.' },
            { label: 'Diamond', img: P.allotropes, zoom: P.allotropes.diamondZoom, ring: P.allotropes.diamondRing, term: 'Diamond', text: 'The hardest natural substance, with a very high melting and boiling point.' },
          ],
        },
      ],
      check: { question: 'Which non-metal is a liquid at room temperature?', choices: [{ value: 'br', label: 'Bromine' }, { value: 'i', label: 'Iodine' }, { value: 's', label: 'Sulphur' }], answer: 'br', explanation: 'Non-metals are either solids or gases, except bromine, which is a liquid.' },
    },

    'chemical-properties-metals': {
      section: '3.2 Chemical Properties of Metals', title: 'Chemical properties of metals',
      steps: [
        {
          type: 'zoom', title: 'Burn a magnesium ribbon', kicker: 'Observe', prompt: 'Activity 3.8: tap a part of the photo.',
          options: P.mgBurn.options.map((o) => ({ ...o, img: P.mgBurn })),
        },
        {
          type: 'choice', title: 'Test the ash', kicker: 'Predict', prompt: 'The white ash (magnesium oxide) is dissolved in water and tested with litmus.',
          img: P.mgBurn, question: 'What happens to red litmus paper?',
          choices: [{ value: 'blue', label: 'It turns blue' }, { value: 'red', label: 'It stays red' }],
          answer: 'blue', reveal: { term: 'Metal oxides are basic', text: `${M.pretty(M.BURN_SAMPLES.Mg.equation)}, then ${M.pretty(M.BURN_SAMPLES.Mg.waterEquation)}. Sulphur dioxide, a non-metal oxide, is acidic instead.` },
        },
        {
          type: 'choice', title: 'Amphoteric oxides', kicker: 'Think', prompt: `Aluminium oxide reacts with acids (${M.pretty(M.BURN_SAMPLES.Al.acidEquation)}) and with bases too.`,
          img: P.metals, question: 'What are oxides that react with both acids and bases called?',
          choices: [{ value: 'amph', label: 'Amphoteric oxides' }, { value: 'basic', label: 'Basic oxides' }, { value: 'acidic', label: 'Acidic oxides' }],
          answer: 'amph', reveal: { term: 'Amphoteric', text: `${M.pretty(M.BURN_SAMPLES.Al.baseEquation)}. Aluminium oxide and zinc oxide give salt and water with both acids and bases.` },
        },
      ],
      check: CHECKS.oxygen,
    },

    'metals-burning-air': {
      section: '3.2.1 Metals Burnt in Air', title: 'What happens when metals are burnt in air?',
      steps: [
        {
          type: 'order', title: 'Most to least reactive with oxygen', kicker: 'Try', prompt: 'Activity 3.9: tap the metals from the one that burns most vigorously to the one that does not react.',
          img: P.burn, parts: BURN.map((p) => ({ ...p, text: `${p.label} ${M.BURN_SAMPLES[p.id].flameText}.`, early: `${p.label} ${M.BURN_SAMPLES[p.id].flameText}: it comes later.` })), overlay: trayLabels(BURN), arrows: true,
          intro: { term: 'Different reactivities', text: 'All metals do not react with oxygen at the same rate.' },
          done: { term: 'Sodium > magnesium > iron > copper > gold', text: 'Sodium and potassium catch fire in open air. Gold and silver do not react with oxygen even at high temperatures.' },
        },
        {
          type: 'choice', title: 'Stored under kerosene', kicker: 'Think', prompt: 'Sodium is kept immersed in kerosene oil in the laboratory.',
          img: P.sodium, question: 'Why?',
          choices: [{ value: 'fire', label: 'In air it reacts so fast that it catches fire' }, { value: 'soft', label: 'It is too soft to hold' }, { value: 'shine', label: 'To keep it shiny for display' }],
          answer: 'fire', reveal: { term: 'Very reactive', text: `${M.pretty(M.BURN_SAMPLES.Na.equation)}. Kerosene keeps air and moisture away and prevents accidental fires.` },
        },
        {
          type: 'choice', title: 'Why aluminium does not rust away', kicker: 'Think', prompt: 'Aluminium, zinc and lead are covered with a thin oxide layer.',
          img: P.alBlock, question: 'What does the oxide layer do?',
          choices: [{ value: 'protect', label: 'It protects the metal from further oxidation' }, { value: 'shine', label: 'It makes the metal shine more' }, { value: 'burn', label: 'It makes the metal burn faster' }],
          answer: 'protect', reveal: { term: 'Anodising', text: 'Aluminium is made the anode in dilute sulphuric acid so a thicker oxide layer forms. The layer gives better protection and can be dyed.' },
        },
      ],
      check: CHECKS.oxygen,
    },

    'metals-water': {
      section: '3.2.2 Metals and Water', title: 'What happens when metals react with water?',
      steps: [
        {
          type: 'choice', title: 'Sodium in water', kicker: 'Predict', prompt: 'A small piece of sodium is put into cold water.',
          img: P.sodium, img2: P.naWater, question: 'What happens?',
          choices: [{ value: 'violent', label: 'It reacts violently and the hydrogen may catch fire' }, { value: 'slow', label: 'It reacts slowly over days' }, { value: 'none', label: 'Nothing' }],
          answer: 'violent', reveal: { term: M.pretty(M.WATER_METALS.Na.equation) + ' + heat', text: 'The reaction is so fast and gives so much heat that the hydrogen catches fire.' },
        },
        {
          type: 'zoom', title: 'Cold water, hot water, steam', kicker: 'Try', prompt: 'Activity 3.10: choose the water. Which metals react?',
          options: ['cold', 'hot', 'steam'].map((cond) => ({
            label: { cold: 'Cold water', hot: 'Hot water', steam: 'Steam' }[cond], img: P.water,
            overlay: (img) => WATERS.map((p) => { const r = M.waterReaction(p.id, cond); return <g key={p.id}><Tag x={p.tx} y={p.ty} text={p.label} w={img.w} size={30} />{r.reacts ? <>{bubbles(p.x + p.w * 0.5, p.y + p.h * 0.8, 3 + r.vigour * 2, img.w, 90)}<Tag x={p.x + p.w / 2} y={p.y + 36} text={r.fire ? 'catches fire' : r.floats ? 'floats, fizzes' : 'reacts'} w={img.w} size={26} color="#2f8a5b" /></> : <Tag x={p.x + p.w / 2} y={p.y + 36} text="no reaction" w={img.w} size={26} color="#b5561c" />}</g>; }),
            term: { cold: 'Cold water', hot: 'Hot water', steam: 'Steam' }[cond],
            text: { cold: `Only sodium (and potassium, calcium) react. ${M.pretty(M.WATER_METALS.Na.equation)}.`, hot: `Magnesium reacts with hot water and floats: hydrogen bubbles stick to it. ${M.pretty(M.WATER_METALS.Mg.equation)}.`, steam: `Aluminium and iron react only with steam to give a metal oxide and hydrogen. ${M.pretty(M.WATER_METALS.Fe.equation)}. Copper does not react at all.` }[cond],
          })),
        },
        {
          type: 'choice', title: 'Why does magnesium float?', kicker: 'Think', prompt: 'Calcium and magnesium start floating as they react.',
          img: P.water, question: 'Why do they float?',
          choices: [{ value: 'h2', label: 'Bubbles of hydrogen gas stick to the surface' }, { value: 'light', label: 'They are lighter than water' }, { value: 'oil', label: 'An oily layer forms' }],
          answer: 'h2', reveal: { term: 'Hydrogen bubbles', text: 'The bubbles of hydrogen formed stick to the metal and lift it.' },
        },
      ],
      check: CHECKS.water,
    },

    'metals-acids': {
      section: '3.2.3 Metals and Acids', title: 'What happens when metals react with acids?',
      steps: [
        {
          type: 'drag', title: 'Metals in dilute acid', kicker: 'Try', prompt: 'Activity 3.11: drag each metal into the dilute hydrochloric acid. You can also pick a metal, then tap the acid.',
          img: P.acidTube,
          items: ['Mg', 'Al', 'Zn', 'Fe', 'Cu'].map((id, i) => ({ id, label: M.metalName(id), short: id, crop: thumb(id), x: P.acidTube.itemX + (i % 2) * 150, y: 40 + Math.floor(i / 2) * 200, size: 110 })),
          targets: [{ id: 'acid', ...P.acidTube.liquid, label: 'dil. HCl' }],
          judge: (metal) => { const a = M.ACID_METALS[metal]; return a.vigour ? { ok: true, vigour: a.vigour, mark: ['', 'slow bubbles', 'steady bubbles', 'fast bubbles', 'very fast bubbles'][a.vigour], term: M.pretty(a.equation), text: `${M.metalName(metal)} is above hydrogen in the activity series, so it displaces hydrogen.${a.vigour >= 3 ? ' The test tube gets warm.' : ''}` } : { ok: false, vigour: 0, mark: 'no bubbles', term: 'Copper does not react', text: 'Copper is below hydrogen in the activity series, so it cannot displace hydrogen from the acid.' }; },
          draw: (t, r, w) => r?.vigour > 0 && bubbles(t.x + t.w / 2, t.y + t.h * 0.9, r.vigour * 4, w, t.w * 0.6),
          countLabel: (n) => (n ? 'Try another metal' : 'No metal added yet'),
          intro: { term: 'Dilute hydrochloric acid', text: 'Metal + dilute acid → salt + hydrogen, for metals above hydrogen.' },
        },
        {
          type: 'order', title: 'Fastest to slowest', kicker: 'Try', prompt: 'Tap the metals from the fastest to the slowest bubbles.',
          img: P.water, parts: WATERS.filter((p) => p.id !== 'Na').map((p) => ({ ...p, text: M.ACID_METALS[p.id].vigour ? `${p.label}: ${['', 'slow', 'steady', 'fast', 'very fast'][M.ACID_METALS[p.id].vigour]} bubbles.` : 'Copper: no bubbles at all.' })).sort((a, b) => M.ACID_METALS[b.id].vigour - M.ACID_METALS[a.id].vigour),
          overlay: trayLabels(WATERS.filter((p) => p.id !== 'Na')), hint: 'Think of which gave the most bubbles.',
          intro: { term: 'Rate of bubbles', text: 'The faster the bubbles, the more reactive the metal.' },
          done: { term: 'Mg > Al > Zn > Fe', text: 'Magnesium reacts fastest and gets hottest. Copper does not react.' },
        },
        {
          type: 'choice', title: 'Nitric acid is different', kicker: 'Think', prompt: 'Hydrogen gas is not given off when metals react with nitric acid.',
          img: P.acidTube, question: 'Why not?',
          choices: [{ value: 'ox', label: 'Nitric acid is a strong oxidising agent' }, { value: 'weak', label: 'Nitric acid is too weak' }, { value: 'cold', label: 'The acid is too cold' }],
          answer: 'ox', reveal: { term: 'Oxidising agent', text: 'Nitric acid oxidises the hydrogen produced to water and is itself reduced to nitrogen oxides. Only magnesium and manganese give hydrogen with very dilute nitric acid.' },
        },
      ],
      check: CHECKS.acid,
    },

    'metal-salt-solutions': {
      section: '3.2.4 Metals and Salt Solutions', title: 'How do metals react with solutions of other metal salts?',
      steps: [
        {
          type: 'zoom', title: 'Copper in silver nitrate', kicker: 'Observe', prompt: 'A copper coil was left in colourless silver nitrate solution. Tap a part of the photo.',
          options: [
            { label: 'Whole photo', img: P.silver1, term: 'After some hours', text: 'The coil is covered with grey crystals and the solution has turned blue.' },
            { label: 'Copper coil', img: P.silver1, zoom: { x: 230, y: 0, w: 440, h: 330 }, ring: { cx: 445, cy: 150, rx: 210, ry: 160 }, term: 'Copper', text: 'The reddish-brown copper coil is slowly used up.' },
            { label: 'Grey crystals', img: P.silver1, zoom: { x: 160, y: 300, w: 600, h: 360 }, ring: { cx: 450, cy: 470, rx: 270, ry: 170 }, term: 'Silver', text: 'Copper has displaced silver from the solution. The crystals are silver metal.' },
            { label: 'Blue solution', img: P.silver1, zoom: { x: 720, y: 60, w: 280, h: 400 }, ring: { cx: 860, cy: 260, rx: 120, ry: 170 }, term: M.pretty(M.displacementEquation('Cu', 'Ag', 'NO3').equation), text: 'Copper nitrate formed in the solution gives the blue colour.' },
          ],
        },
        displacementStep('Which metal wins?', 'Drag a metal strip into a salt solution. You can also pick a strip, then tap a tube.'),
        {
          type: 'choice', title: 'An iron nail in copper sulphate', kicker: 'Predict', prompt: 'Activity 3.12: a clean iron nail is dipped in blue copper sulphate solution for 20 minutes.',
          img: P.iron, question: 'What do you see?',
          choices: [{ value: 'coat', label: 'A brown coat on the nail; the blue colour fades' }, { value: 'none', label: 'No change' }, { value: 'silver', label: 'The nail turns silvery' }],
          answer: 'coat', reveal: { term: M.pretty(M.displacementEquation('Fe', 'Cu', 'SO4').equation), text: 'Iron is more reactive than copper, so it displaces copper. Copper coats the nail and pale green iron sulphate forms.' },
        },
      ],
      check: CHECKS.displacement,
    },

    'reactivity-series': {
      section: '3.2.5 The Reactivity Series', title: 'The reactivity series',
      steps: [
        {
          type: 'order', title: 'Build the series', kicker: 'Try', prompt: 'Tap the metals from the most reactive to the least reactive.',
          img: P.water, parts: WATERS.map((p) => ({ ...p, text: { Na: 'Sodium reacts violently even with cold water.', Mg: 'Magnesium reacts with hot water.', Al: 'Aluminium reacts with steam.', Fe: 'Iron reacts with steam, slowly.', Cu: 'Copper does not react with water or dilute acids.' }[p.id] })).sort((a, b) => M.reactivityRank(a.id) - M.reactivityRank(b.id)),
          overlay: trayLabels(WATERS),
          intro: { term: 'Reactivity series', text: 'A list of metals arranged in order of decreasing activity.' },
          done: { term: 'Na > Mg > Al > Fe > Cu', text: `The full series: ${M.REACTIVITY_SERIES.map((m) => m.symbol).join(' > ')}. Metals above hydrogen displace it from dilute acids.` },
        },
        displacementStep('Test the series', 'A metal displaces any metal below it. Drag strips into the solutions to check.'),
        {
          type: 'choice', title: 'Place a mystery metal', kicker: 'Think', prompt: 'Metal A displaces copper from copper sulphate but cannot displace iron from iron sulphate.',
          img: P.samples, question: 'Where does A belong in the series?',
          choices: [{ value: 'between', label: 'Between iron and copper' }, { value: 'above', label: 'Above iron' }, { value: 'below', label: 'Below copper' }],
          answer: 'between', reveal: { term: 'Between iron and copper', text: 'It is more reactive than copper but less reactive than iron, like lead.' },
        },
      ],
      check: CHECKS.displacement,
    },

    'metal-nonmetal-reactions': {
      section: '3.3 Metals and Non-metals', title: 'How do metals and non-metals react?',
      steps: [
        electronStep,
        {
          type: 'zoom', title: 'A crystal of ions', kicker: 'Explore', prompt: 'Tap to zoom into sodium chloride.',
          options: [
            { label: 'Crystal', img: P.halite, term: 'Sodium chloride crystal', text: 'Common salt forms hard, cube-shaped crystals.' },
            { label: 'Ions inside', img: P.lattice, term: 'Na⁺ and Cl⁻ ions', text: 'Purple spheres are sodium ions; green spheres are chloride ions. Opposite charges hold them together: an ionic bond.' },
            { label: 'Close up', img: P.lattice, zoom: { x: 330, y: 300, w: 340, h: 340 }, ring: { cx: 500, cy: 470, rx: 120, ry: 120 }, term: 'Each ion is surrounded', text: 'Every sodium ion is surrounded by chloride ions, and every chloride ion by sodium ions.' },
          ],
        },
        {
          type: 'choice', title: 'Magnesium chloride', kicker: 'Predict', prompt: `Magnesium is ${M.shells(12).join(', ')}. Chlorine is ${M.shells(17).join(', ')}.`,
          img: P.lattice, question: 'How many electrons does each magnesium atom give away?',
          choices: [{ value: '2', label: 'Two, one to each of two chlorine atoms' }, { value: '1', label: 'One' }, { value: '0', label: 'None; they are shared' }],
          answer: '2', reveal: { term: `Mg²⁺ (${M.ionConfiguration('Mg', -2)}) and 2Cl⁻`, text: `The formula is ${M.pretty(M.ionicFormula('Mg', 'Cl').formula)}. Compounds formed by transfer of electrons are ionic compounds.` },
        },
      ],
      check: CHECKS.ionic,
    },

    'ionic-compounds': {
      section: '3.3.1 Properties of Ionic Compounds', title: 'Properties of ionic compounds',
      steps: [
        {
          type: 'zoom', title: 'Hard and brittle', kicker: 'Explore', prompt: 'Tap to look closely at a salt crystal.',
          options: [
            { label: 'Crystal', img: P.halite, term: 'Solid and hard', text: 'Ionic compounds are solids and somewhat hard because the ions attract each other strongly.' },
            { label: 'Edges', img: P.halite, zoom: P.halite.edgeZoom, ring: P.halite.edgeRing, term: 'Brittle', text: 'They break into pieces when pressure is applied.' },
          ],
        },
        {
          type: 'zoom', title: 'When does it conduct?', kicker: 'Try', prompt: 'Activity 3.13: choose the state of sodium chloride in the circuit.',
          options: conductOptions.map((o) => ({ ...o, img: P.lattice, overlay: (img) => <Bulb on={M.ionicConducts(...o.key)} img={img} />, term: o.term })),
        },
        {
          type: 'choice', title: 'High melting points', kicker: 'Think', prompt: `Sodium chloride melts at ${M.IONIC_COMPOUNDS.NaCl.mp} K and boils at ${M.IONIC_COMPOUNDS.NaCl.bp} K.`,
          img: P.halite, question: 'Why is the melting point so high?',
          choices: [{ value: 'force', label: 'A lot of energy is needed to overcome the strong attraction between ions' }, { value: 'metal', label: 'Sodium is a metal' }, { value: 'water', label: 'The crystal contains water' }],
          answer: 'force', reveal: { term: 'Strong inter-ionic attraction', text: `Calcium oxide melts at ${M.IONIC_COMPOUNDS.CaO.mp} K. Ionic compounds dissolve in water but not in kerosene or petrol.` },
        },
      ],
      check: CHECKS.ionicProps,
    },

    'occurrence-metals': {
      section: '3.4 Occurrence of Metals', title: 'Occurrence of metals',
      steps: [
        {
          type: 'tap', title: 'Minerals and ores', kicker: 'Explore', prompt: 'Tap each real sample.',
          img: P.ores, parts: ORES, overlay: trayLabels(ORES),
          intro: { term: 'The earth\'s crust', text: 'Elements or compounds that occur naturally in the crust are minerals. A mineral from which a metal can be extracted profitably is an ore.' },
          done: { term: 'Free or combined', text: 'Unreactive metals are found free. Reactive metals occur only as compounds: oxides, sulphides or carbonates.' },
        },
        {
          type: 'choice', title: 'Found free?', kicker: 'Predict', prompt: 'Think about the reactivity series.',
          img: P.ores, question: 'Which metal is found in the free state in nature?',
          choices: [{ value: 'au', label: 'Gold' }, { value: 'na', label: 'Sodium' }, { value: 'al', label: 'Aluminium' }],
          answer: 'au', reveal: { term: 'Gold', text: 'Gold, silver, platinum and copper are at the bottom of the series and can be found free. Sodium and aluminium never are.' },
        },
      ],
      check: { question: 'Most metal ores are oxides. Why?', choices: [{ value: 'o2', label: 'Oxygen is very reactive and abundant on the earth' }, { value: 'water', label: 'Oxides dissolve in sea water' }, { value: 'free', label: 'Oxides are found free' }], answer: 'o2', explanation: 'Oxygen is a very reactive element and is very abundant, so many metals are found as their oxides.' },
    },

    'extraction-metals': {
      section: '3.4.1 Extraction of Metals', title: 'Extraction of metals',
      steps: [
        {
          type: 'tap', title: 'Three groups of metals', kicker: 'Explore', prompt: 'Tap each ore. Its place in the activity series decides how the metal is extracted.',
          img: P.ores, parts: ORES.map((p) => ({ ...p, text: { native: 'Low reactivity: found free and just needs refining.', low: 'Low reactivity: the ore is heated in air.', middle: 'Middle reactivity: the oxide is reduced with carbon.', high: 'High reactivity: electrolysis of the molten ore.' }[M.extractionBand(p.id)] })), overlay: trayLabels(ORES),
          intro: { term: 'Fig. 3.9', text: 'Metals of low, medium and high reactivity are extracted in different ways.' },
          done: { term: 'Reactivity decides the method', text: 'High: electrolysis. Middle: reduction using carbon. Low: heating alone.' },
        },
        {
          type: 'order', title: 'Most reactive metal first', kicker: 'Try', prompt: 'Tap the ores from the most reactive metal to the least reactive one.',
          img: P.ores, arrows: true, overlay: trayLabels(ORES),
          parts: ['Al', 'Fe', 'Cu', 'Hg', 'Au'].map((id) => { const p = ORES.find((o) => o.id === id); return { ...p, text: `${M.metalName(id)}: ${{ high: 'electrolysis', middle: 'reduction with carbon', low: 'heating in air', native: 'found free' }[M.extractionBand(id)]}.`, early: `${M.metalName(id)} is lower in the series.` }; }),
          intro: { term: 'Reactivity series', text: 'Aluminium, iron, copper, mercury, gold.' },
          done: { term: 'Metallurgy', text: 'After the ore is enriched, the metal is extracted by the method that suits its reactivity and then refined. These steps are called metallurgy.' },
        },
      ],
      check: CHECKS.extraction,
    },

    'enrichment-ores': {
      section: '3.4.2 Enrichment of Ores', title: 'Enrichment of ores',
      steps: [
        {
          type: 'zoom', title: 'Ore and gangue', kicker: 'Explore', prompt: 'Tap to look at a lump of bauxite.',
          options: [
            { label: 'Whole lump', img: P.ores, zoom: tileZoom(ORES[4]), term: 'Bauxite', text: 'Mined ore is mixed with soil, sand and rock.' },
            { label: 'Ore', img: P.ores, zoom: tileZoom(ORES[4]), ring: P.oreRing, term: 'Ore', text: 'The part that contains the metal compound.' },
          ],
        },
        {
          type: 'custom', title: 'Wash away the gangue', kicker: 'Try', prompt: 'Increase the water flow. Light gangue washes away; heavy ore stays.',
          render: WashStep,
        },
        {
          type: 'choice', title: 'What is gangue?', kicker: 'Think', prompt: 'Ores are enriched before the metal is extracted.',
          img: P.panning, question: 'Which part is removed?',
          choices: [{ value: 'g', label: 'Gangue: soil, sand and other impurities' }, { value: 'metal', label: 'The metal compound' }],
          answer: 'g', reveal: { term: 'Gangue', text: 'Methods to remove gangue use differences in physical or chemical properties, such as density.' },
        },
      ],
      check: CHECKS.enrichment,
    },

    'extraction-low-activity-metals': {
      section: '3.4.3 Metals Low in the Activity Series', title: 'Extracting metals low in the activity series',
      steps: [
        {
          type: 'fade', title: 'Heat cinnabar', kicker: 'Try', prompt: 'Heat cinnabar (HgS) in air. Move the slider.',
          img: P.cinnabar, img2: P.mercury, label: 'Heating', left: 'Cinnabar, HgS', right: 'Mercury, Hg',
          stages: M.extractionRoute('Hg').steps.find((s) => s.node === 'heat').equations.map((e, i) => ({ at: i * 55, term: M.pretty(e), text: i === 0 ? 'Roasting: the sulphide is changed into mercuric oxide.' : 'On further heating, mercuric oxide is reduced to mercury.' })),
        },
        {
          type: 'choice', title: 'Copper from its sulphide', kicker: 'Predict', prompt: 'Copper is found as Cu₂S.',
          img: P.nativeCopper, question: 'How is copper obtained from Cu₂S?',
          choices: [{ value: 'heat', label: 'By heating it in air alone' }, { value: 'elec', label: 'By electrolysis of the molten ore' }, { value: 'al', label: 'By heating with aluminium' }],
          answer: 'heat', reveal: { term: 'Heating alone', text: M.extractionRoute('Cu').steps.find((s) => s.node === 'heat').equations.map(M.pretty).join('; ') + '.' },
        },
      ],
      check: CHECKS.extraction,
    },

    'extraction-middle-activity-metals': {
      section: '3.4.4 Metals in the Middle of the Series', title: 'Extracting metals in the middle of the series',
      steps: [
        {
          type: 'zoom', title: 'Roasting and calcination', kicker: 'Explore', prompt: 'Zinc ores are changed to zinc oxide first, then reduced with carbon. Tap a step.',
          options: [
            { label: 'Roasting', img: P.furnace, zoom: tileZoom(ZINC[0]), ring: ZINC[0].ring, overlay: trayLabels(ZINC), term: M.pretty(M.extractionRoute('Zn', 'sulphide').steps.find((s) => s.node === 'convert').equations[0]), text: 'Sulphide ores are heated strongly in excess air.' },
            { label: 'Calcination', img: P.furnace, zoom: tileZoom(ZINC[1]), ring: ZINC[1].ring, overlay: trayLabels(ZINC), term: M.pretty(M.extractionRoute('Zn', 'carbonate').steps.find((s) => s.node === 'convert').equations[0]), text: 'Carbonate ores are heated strongly in limited air.' },
            { label: 'Reduction', img: P.furnace, zoom: tileZoom(ZINC[2]), ring: ZINC[2].ring, overlay: trayLabels(ZINC), term: M.pretty(M.extractionRoute('Zn').steps.find((s) => s.node === 'reduce').equations[0]), text: 'The oxide is then reduced to the metal with carbon.' },
          ],
        },
        {
          type: 'fade', title: 'The thermit reaction', kicker: 'Observe', prompt: 'Iron(III) oxide and aluminium powder are ignited. Move the slider.',
          img: P.thermiteMix, img2: P.thermite, label: 'Reaction', left: 'Mixture', right: 'Molten iron',
          stages: [
            { at: 0, term: 'Iron oxide + aluminium powder', text: 'Aluminium is more reactive than iron.' },
            { at: 50, term: M.pretty(M.extractionRoute('Fe', 'aluminium').steps.find((s) => s.node === 'reduce').equations[0]), text: 'The reaction gives so much heat that the iron formed is molten. It is used to join railway tracks and broken machine parts.' },
          ],
        },
        {
          type: 'choice', title: 'Why aluminium?', kicker: 'Think', prompt: 'Highly reactive metals such as aluminium can be used as reducing agents.',
          img: P.thermite, question: 'Why can aluminium take oxygen from iron oxide?',
          choices: [{ value: 'react', label: 'It is more reactive than iron' }, { value: 'heavy', label: 'It is heavier than iron' }, { value: 'cheap', label: 'It is cheaper than carbon' }],
          answer: 'react', reveal: { term: 'Displacement', text: 'Aluminium displaces iron from its oxide because it is higher in the reactivity series.' },
        },
      ],
      check: { question: 'Zinc carbonate is heated strongly in limited air. What is this called?', choices: [{ value: 'calc', label: 'Calcination' }, { value: 'roast', label: 'Roasting' }, { value: 'refine', label: 'Refining' }], answer: 'calc', explanation: 'ZnCO₃ → ZnO + CO₂. Carbonate ores are calcined; sulphide ores are roasted in excess air.' },
    },

    'extraction-high-activity-metals': {
      section: '3.4.5 Metals towards the Top of the Series', title: 'Extracting metals at the top of the series',
      steps: [
        {
          type: 'choice', title: 'Why not carbon?', kicker: 'Predict', prompt: 'Sodium, magnesium, calcium and aluminium are very reactive.',
          img: P.sodium, question: 'Why can carbon not reduce sodium oxide to sodium?',
          choices: [{ value: 'aff', label: 'Sodium holds oxygen more strongly than carbon does' }, { value: 'free', label: 'Sodium is found free' }, { value: 'cost', label: 'Carbon is too costly' }],
          answer: 'aff', reveal: { term: 'Electrolytic reduction', text: 'These metals have more affinity for oxygen than carbon. They are obtained by electrolysis of their molten chlorides.' },
        },
        {
          type: 'drag', title: 'Electrolysis of molten sodium chloride', kicker: 'Try', prompt: 'Drag each ion to the electrode that attracts it. You can also pick an ion, then tap an electrode.',
          img: P.naCl2,
          items: [
            { id: 'na', label: 'Na⁺ ion', short: 'Na⁺', icon: (x, y, s) => <g><circle cx={x + s / 2} cy={y + s * 0.42} r={s * 0.3} fill="#8a5cc8" /><text x={x + s / 2} y={y + s * 0.52} textAnchor="middle" fill="#fff" style={{ font: `700 ${s * 0.26}px Inter, sans-serif` }}>Na⁺</text></g>, x: 444, y: 60, size: 100 },
            { id: 'cl', label: 'Cl⁻ ion', short: 'Cl⁻', icon: (x, y, s) => <g><circle cx={x + s / 2} cy={y + s * 0.42} r={s * 0.36} fill="#34b84a" /><text x={x + s / 2} y={y + s * 0.52} textAnchor="middle" fill="#fff" style={{ font: `700 ${s * 0.26}px Inter, sans-serif` }}>Cl⁻</text></g>, x: 444, y: 250, size: 100 },
          ],
          targets: [{ id: 'cathode', x: 30, y: 30, w: 400, h: 440, label: 'cathode (–)', ly: 80 }, { id: 'anode', x: 558, y: 30, w: 400, h: 440, label: 'anode (+)', ly: 80 }],
          judge: (ion, el) => (ion === 'na' && el === 'cathode' ? { ok: true, mark: 'sodium metal', term: 'At the cathode: Na⁺ + e⁻ → Na', text: 'Positive sodium ions move to the negative electrode and gain electrons. Sodium metal forms.' }
            : ion === 'cl' && el === 'anode' ? { ok: true, mark: 'chlorine gas', term: 'At the anode: 2Cl⁻ → Cl₂ + 2e⁻', text: 'Negative chloride ions move to the positive electrode and lose electrons. Chlorine gas forms.' }
              : { ok: false, mark: 'repelled', term: 'Opposite charges attract', text: 'An ion moves to the electrode with the opposite charge.' }),
          intro: { term: 'Molten NaCl', text: 'In the molten state the ions are free to move. The photos show the two products: sodium metal and chlorine gas.' },
          done: { term: 'Metal at the cathode', text: 'Metals are deposited at the cathode. Aluminium is obtained in the same way from aluminium oxide.' },
        },
      ],
      check: CHECKS.extraction,
    },

    'refining-metals': {
      section: '3.4.6 Refining of Metals', title: 'Electrolytic refining of copper',
      steps: [
        {
          type: 'tap', title: 'The refining cell', kicker: 'Explore', prompt: 'Fig. 3.12: the cell is made from these three things. Tap each one.',
          img: P.refining, parts: REFINE, overlay: trayLabels(REFINE),
          intro: { term: 'Electrolytic refining', text: 'The most widely used method for refining impure copper, zinc, tin, nickel, silver and gold.' },
          done: { term: 'Impure anode, pure cathode', text: 'The electrolyte is a solution of a salt of the metal: acidified copper sulphate.' },
        },
        {
          type: 'fade', title: 'Pass the current', kicker: 'Try', prompt: 'Move the slider to pass current for longer.',
          img: P.refining, label: 'Time',
          overlay: (t, img) => <>{trayLabels(REFINE)(img)}<RefineOverlay t={t} img={img} /></>,
          stages: [
            { at: 0, term: 'Start', text: 'Copper dissolves from the impure anode into the electrolyte.' },
            { at: 30, term: 'Copper moves across', text: 'An equal amount of pure copper is deposited on the cathode. Soluble impurities stay in the solution.' },
            { at: 70, term: 'Anode mud', text: 'Insoluble impurities settle at the bottom of the anode as anode mud.' },
          ],
        },
        {
          type: 'choice', title: 'Which is pure?', kicker: 'Think', prompt: 'After refining, copper is 99.9% pure.',
          img: P.refining, question: 'Where is the pure copper collected?',
          choices: [{ value: 'cat', label: 'On the cathode' }, { value: 'an', label: 'On the anode' }, { value: 'mud', label: 'In the anode mud' }],
          answer: 'cat', reveal: { term: 'Cathode', text: 'The thin strip of pure copper grows thicker as pure copper is deposited on it.' },
        },
      ],
      check: CHECKS.refining,
    },

    'corrosion-metals': {
      section: '3.5 Corrosion', title: 'Corrosion',
      steps: [
        {
          type: 'tap', title: 'Corroded metals', kicker: 'Explore', prompt: 'Tap each corroded metal.',
          img: P.rusts, parts: RUSTS, overlay: trayLabels(RUSTS),
          intro: { term: 'Corrosion', text: 'Metals are attacked by substances around them such as moisture and acids.' },
          done: { term: 'Rust costs money', text: 'Corrosion causes damage to car bodies, bridges, iron railings, ships and all objects made of iron and steel.' },
        },
        {
          type: 'zoom', title: 'Activity 3.14: three test tubes', kicker: 'Try', prompt: 'Iron nails are kept in three test tubes for a few days. Choose a tube.',
          options: Object.entries(M.RUST_TUBES).map(([k, t]) => {
            const rust = M.rustAmount(t, 7) > 0;
            return { label: `Tube ${k}`, img: rust ? P.rust : P.iron, term: `Tube ${k}: ${t.contents}`, text: rust ? 'Air and water both reach the nail. After a few days it is covered with rust.' : k === 'B' ? 'Boiling removes dissolved air and the oil stops air dissolving again. No rust.' : 'Anhydrous calcium chloride absorbs moisture from the air. No rust.' };
          }),
        },
        {
          type: 'choice', title: 'What does rusting need?', kicker: 'Think', prompt: 'Compare tubes A, B and C.',
          img: P.rust, question: 'Rusting needs…',
          choices: [{ value: 'both', label: 'Both air and water' }, { value: 'air', label: 'Only air' }, { value: 'water', label: 'Only water' }],
          answer: 'both', reveal: { term: 'Air and water', text: 'Only the nail in tube A rusted, where both air (oxygen) and water were present.' },
        },
      ],
      check: CHECKS.corrosion,
    },

    'prevention-corrosion': {
      section: '3.5.1 Prevention of Corrosion', title: 'Prevention of corrosion',
      steps: [
        {
          type: 'zoom', title: 'Galvanised iron', kicker: 'Explore', prompt: 'Tap to zoom into a galvanised sheet.',
          options: [
            { label: 'Sheet', img: P.galvanised, term: 'Galvanisation', text: 'Steel and iron are protected by a thin coat of zinc.' },
            { label: 'Zinc crystals', img: P.galvanised, zoom: P.galvanised.zoom, ring: P.galvanised.ring, term: 'Zinc coat', text: 'The spangled pattern is crystals of zinc on the surface.' },
          ],
        },
        {
          type: 'choice', title: 'A scratched coating', kicker: 'Predict', prompt: 'The zinc coat on a galvanised sheet is scratched.',
          img: P.galvanised, question: 'Does the iron under the scratch rust?',
          choices: [{ value: 'no', label: 'No; the zinc reacts first and protects it' }, { value: 'yes', label: 'Yes, like painted iron' }],
          answer: 'no', reveal: { term: 'Zinc is more reactive', text: `Zinc is above iron in the reactivity series, so zinc corrodes instead. A scratched painted sheet, by contrast, rusts at the scratch.` },
        },
        {
          type: 'zoom', title: 'Alloys', kicker: 'Explore', prompt: 'An alloy is a mixture of two or more metals, or a metal and a non-metal. Tap one.',
          options: [
            { label: 'Brass', img: P.brass, term: 'Brass: copper + zinc', text: 'Alloys have lower electrical conductivity and melting point than the pure metals.' },
            { label: 'Steel', img: P.iron, term: 'Steel: iron + carbon', text: 'These nails are steel: iron with a little carbon, which is harder and stronger than pure iron. Mixed with nickel and chromium, it becomes stainless steel, which does not rust.' },
            { label: '22 carat gold', img: P.metals, zoom: tileZoom(METALS[3]), ring: METALS[3].ring, term: '22 carat gold', text: 'Pure gold (24 carat) is very soft. Jewellery gold is alloyed with silver or copper: 22 parts gold and 2 parts copper or silver.' },
          ],
        },
      ],
      check: CHECKS.prevention,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Overlays that change with a control (drawn thin over real photos)    */

// Activity 3.5: heat creeps along the wire from the flame end; the wax melts and the pin drops.
function HeatOverlay({ t, img }) {
  const pts = img.wire; // points along the wire, flame end first
  const total = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - pts[i].x, p.y - pts[i].y), 0);
  const reach = Math.min(1, t / 0.85) * total;
  let acc = 0; const hot = [pts[0]];
  for (let i = 1; i < pts.length; i += 1) {
    const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (acc + seg <= reach) { hot.push(pts[i]); acc += seg; } else { const f = (reach - acc) / seg; hot.push({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f }); break; }
  }
  const end = pts[pts.length - 1]; const dropped = t >= 0.85;
  return <g pointerEvents="none">
    <polyline points={hot.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#e8541c" strokeWidth={img.w * 0.012} strokeLinecap="round" opacity="0.55" />
    <Tag x={pts[0].x} y={pts[0].y + img.w * 0.07} text="flame here" w={img.w} color="#b5561c" />
    <g transform={`translate(${end.x} ${end.y + (dropped ? img.w * 0.12 : 0)})`}>
      <circle r={img.w * 0.012} fill={dropped ? '#fff' : '#f0d27a'} stroke="#8a6a1c" strokeWidth="3" />
      <line x1="0" y1={img.w * 0.012} x2="0" y2={img.w * 0.07} stroke="#5f6b76" strokeWidth={img.w * 0.004} />
    </g>
    <Tag x={end.x} y={end.y - img.w * 0.03} text={dropped ? 'wax melted: pin drops' : 'pin fixed with wax'} w={img.w} />
  </g>;
}

// Activity 3.13: ions move (arrows) when the compound conducts.
function Bulb({ on, img }) {
  return <g pointerEvents="none">
    {on ? [[250, 300], [600, 220], [420, 560], [720, 640]].map(([x, y], k) => <Arrow key={k} x1={x} y1={y} x2={x + (k % 2 ? -110 : 110)} y2={y + 20} color={k % 2 ? '#2f8a5b' : '#7b4fd0'} width={10} head={30} />) : null}
    <rect x={img.w / 2 - 230} y={img.h - 96} width="460" height="70" rx="12" fill="#fff" stroke={on ? '#2f8a5b' : '#c9732c'} strokeWidth="5" />
    <Tag x={img.w / 2} y={img.h - 48} text={on ? 'ions move: bulb glows' : 'ions fixed: bulb off'} w={img.w} color={on ? '#2f8a5b' : '#b5561c'} />
  </g>;
}

// Enrichment: water washes light gangue particles out of the pan.
function WashStep() {
  const [flow, setFlow] = useState(0);
  const img = IMG.panning; const pan = img.pan;
  const bed = useMemo(() => M.makeOreBed(70, 11), []);
  const washed = M.washOre(bed, flow / 100);
  const { purity, oreKept } = M.orePurity(washed);
  return <>
    <Picture src={img.src} w={img.w} h={img.h} alt={img.alt} maxHeight={420}>
      {washed.map((p) => {
        const a = p.x * Math.PI * 2; const r = Math.sqrt(p.y) * 0.85;
        const x = pan.cx + Math.cos(a) * pan.rx * r + (p.washed ? pan.rx * 1.3 : 0); const y = pan.cy + Math.sin(a) * pan.ry * r + (p.washed ? pan.ry * 0.4 : 0);
        return <circle key={p.id} cx={x} cy={y} r={p.ore ? img.w * 0.011 : img.w * 0.008} fill={p.ore ? '#3b3f45' : '#d9b77a'} stroke="#fff" strokeWidth="2" opacity={p.washed ? 0.25 : 0.95} pointerEvents="none" />;
      })}
      <Tag x={pan.cx} y={pan.cy - pan.ry - 20} text={`ore ${Math.round(purity * 100)}% of what is left`} w={img.w} />
    </Picture>
    <Slider label="Water flow" value={flow} min={0} max={100} onChange={setFlow} left="Still" right="Strong" format={(v) => `${v}%`} />
    <Caption term={flow < 10 ? 'Crushed ore' : oreKept < 1 ? 'Too strong!' : purity > 0.9 ? 'Enriched ore' : 'Gangue washes away'} tone={oreKept < 1 ? 'warn' : 'good'}>
      {flow < 10 ? 'Dark grains are ore; light grains are gangue.' : oreKept < 1 ? 'The flow is so strong that some heavy ore is lost too. Turn it down a little.' : purity > 0.9 ? 'Nearly all the light gangue is gone and all the heavy ore stays. This uses the difference in density.' : 'Light sand and soil are carried away first.'}
    </Caption>
  </>;
}

// Electrolytic refining: masses from the model at the anode, cathode and anode mud.
function RefineOverlay({ t, img }) {
  const s = M.refiningState(t);
  const L = img.labels;
  return <g pointerEvents="none">
    <Tag x={L.anode.x} y={L.anode.y} text={`${s.anode.toFixed(0)} g`} w={img.w} color="#b5561c" />
    <Tag x={L.cathode.x} y={L.cathode.y} text={`${s.cathode.toFixed(0)} g`} w={img.w} color="#2f8a5b" />
    {s.anodeMud > 0.5 && <Tag x={L.mud.x} y={L.mud.y} text={`mud ${s.anodeMud.toFixed(1)} g`} w={img.w} />}
    {t > 0.05 && [0, 1, 2].map((k) => { const f = (t * 3 + k / 3) % 1; const x = L.anode.x + (L.cathode.x - L.anode.x) * f; return <circle key={k} cx={x} cy={L.ions.y + k * 30} r={img.w * 0.012} fill="#287fd1" stroke="#fff" strokeWidth="3" />; })}
    {t > 0.05 && <Tag x={(L.anode.x + L.cathode.x) / 2} y={L.ions.y - 30} text="Cu²⁺ →" w={img.w} color="#287fd1" />}
  </g>;
}


/* ------------------------------------------------------------------ */

const TOPICS = buildTopics();

export default function MetalsLab({ topicId, onSimulationActivity }) {
  const id = TOPICS[topicId] ? topicId : 'physical-properties-metals-nonmetals';
  return <section className="mt-lab" aria-label="Metals and non-metals">
    <TopicLesson topic={TOPICS[id]} credits={credits} topicId={id} onActivity={onSimulationActivity} />
  </section>;
}

export { TOPICS };
