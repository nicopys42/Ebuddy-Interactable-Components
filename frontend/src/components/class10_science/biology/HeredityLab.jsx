import React, { useMemo, useRef, useState } from 'react';
import './HeredityLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Split, Picture, useDrag } from '../lesson/LessonKit.jsx';
import {
  NCERT_DIHYBRID_COUNTS, childFromGametes, countDistinctDesigns, countPhenotypes, createRng, expressHeight, fieldCounts,
  phenotype, punnettSlotAllele, punnettSquare, runLineage, sampleOffspring, simulateBirths, tallyEarlobes, turtleFemaleChance,
} from './heredityModel.js';
import credits from '../assets/heredity/credits.json';
import earsImg from '../assets/heredity/ears.webp';
import flowerOpenImg from '../assets/heredity/pea-flower-open.webp';
import plantsImg from '../assets/heredity/pea-plants.webp';
import plantTallImg from '../assets/heredity/plant-tall.webp';
import plantDwarfImg from '../assets/heredity/plant-dwarf.webp';
import seedsImg from '../assets/heredity/seeds.webp';
import flowersImg from '../assets/heredity/pea-flowers.webp';
import seedRYImg from '../assets/heredity/seed-round-yellow.webp';
import seedRGImg from '../assets/heredity/seed-round-green.webp';
import seedWYImg from '../assets/heredity/seed-wrinkled-yellow.webp';
import seedWGImg from '../assets/heredity/seed-wrinkled-green.webp';
import mendelImg from '../assets/heredity/mendel.webp';
import beetlesImg from '../assets/heredity/beetles.webp';
import bacteriaImg from '../assets/heredity/bacteria.webp';
import sugarcaneImg from '../assets/heredity/sugarcane.webp';
import puppiesImg from '../assets/heredity/puppies.webp';
import dnaImg from '../assets/heredity/dna.webp';
import karyotypeImg from '../assets/heredity/karyotype.webp';
import spermEggImg from '../assets/heredity/sperm-egg.webp';
import turtlesImg from '../assets/heredity/turtles.webp';

/* ------------------------------------------------------------------ */
/* Image sizes and overlay positions (image pixel units)               */
/* ------------------------------------------------------------------ */

const KARYO_PAIRS = [
  [80, 105, 60, 78], [215, 100, 52, 72], [360, 115, 58, 78], [705, 100, 48, 62], [850, 105, 48, 62],
  [75, 295, 42, 58], [218, 297, 36, 52], [355, 297, 42, 48], [493, 300, 38, 42], [637, 302, 36, 42], [782, 297, 38, 42], [925, 297, 38, 42],
  [78, 500, 42, 38], [220, 493, 42, 38], [355, 500, 32, 36], [637, 497, 32, 32], [783, 500, 34, 32], [925, 500, 32, 32],
  [217, 686, 30, 30], [355, 678, 30, 30], [640, 692, 30, 30], [785, 690, 30, 30], [928, 672, 36, 48],
].map(([cx, cy, rx, ry]) => ({ ring: { cx, cy, rx, ry } }));

const IMG = {
  plants: {
    w: 800, h: 1019, alt: 'Painting of a tall pea plant and a dwarf pea plant',
    parts: [
      { id: 'tall', label: 'Tall plant', x: 40, y: 30, w: 420, h: 920 },
      { id: 'dwarf', label: 'Dwarf plant', x: 470, y: 470, w: 320, h: 480 },
    ],
    tallRing: { cx: 270, cy: 490, rx: 250, ry: 470 }, dwarfRing: { cx: 580, cy: 705, rx: 220, ry: 260 },
    meter: { x: 650, y: 90, w: 60, h: 300 },
  },
  seeds: {
    w: 800, h: 1168, alt: 'Painting of two open pea pods with round, wrinkled, yellow and green seeds',
    zoom: { x: 160, y: 280, w: 480, h: 620 },
    parts: [
      { id: 'round, yellow', label: 'Round yellow seed', x: 262, y: 372, w: 60, h: 60 },
      { id: 'wrinkled, yellow', label: 'Wrinkled yellow seed', x: 275, y: 491, w: 60, h: 60 },
      { id: 'wrinkled, green', label: 'Wrinkled green seed', x: 273, y: 553, w: 60, h: 60 },
      { id: 'round, green', label: 'Round green seed', x: 521, y: 535, w: 64, h: 64 },
    ],
  },
  flowers: { w: 1000, h: 772, alt: 'Painting of a violet pea flower and a white pea flower with their seeds and leaves', zoom: { x: 60, y: 120, w: 880, h: 440 },
    parts: [{ id: 'violet', label: 'Violet flower', x: 200, y: 160, w: 180, h: 130 }, { id: 'white', label: 'White flower', x: 590, y: 150, w: 190, h: 130 }] },
  dna: {
    w: 1000, h: 618, alt: 'Diagram: a cell, its nucleus, a chromosome and the DNA double helix',
    views: [
      { value: 'cell', label: 'Cell', zoom: null, ring: { cx: 250, cy: 190, rx: 230, ry: 160 }, term: 'Cell', text: 'Cellular DNA is the information source for making proteins in the cell.' },
      { value: 'nucleus', label: 'Nucleus', zoom: { x: 130, y: 360, w: 240, h: 200 }, ring: { cx: 235, cy: 450, rx: 95, ry: 85 }, term: 'Nucleus', text: 'The DNA of the cell is kept inside the nucleus.' },
      { value: 'chromosome', label: 'Chromosome', zoom: { x: 420, y: 290, w: 240, h: 240 }, ring: { cx: 540, cy: 410, rx: 100, ry: 112 }, term: 'Chromosome', text: 'DNA is packed into separate pieces called chromosomes.' },
      { value: 'dna', label: 'DNA', zoom: { x: 720, y: 120, w: 260, h: 490 }, ring: null, term: 'DNA', text: 'A long double-stranded molecule. The order of its parts carries the information.' },
      { value: 'gene', label: 'Gene', zoom: { x: 720, y: 120, w: 260, h: 490 }, ring: { cx: 845, cy: 300, rx: 85, ry: 62 }, term: 'Gene', text: 'A section of DNA that provides information for one protein is called the gene for that protein.' },
    ],
  },
  beetles: {
    w: 1000, h: 362, alt: 'Three harlequin ladybird beetles of one species with different spot patterns', marker: 26,
    items: [
      { x: 165, y: 185, r: 150, note: 'Orange wing cases with many large black spots.' },
      { x: 515, y: 185, r: 150, note: 'Paler orange, with fewer and smaller spots.' },
      { x: 848, y: 185, r: 150, note: 'Darker orange and almost no spots.' },
    ],
  },
  puppies: {
    w: 1000, h: 682, alt: 'A French bulldog mother lying with her five puppies',
    parts: [
      { id: 'mother', label: 'Mother', x: 180, y: 60, w: 290, h: 270, ring: { cx: 320, cy: 200, rx: 165, ry: 155 }, text: 'White coat with black patches on the head, upright ears and a short muzzle.' },
      { id: 'p1', label: 'Puppy 1', x: 140, y: 335, w: 270, h: 260, ring: { cx: 275, cy: 465, rx: 150, ry: 140 }, text: 'Same body design as its mother. Its large black patches are on its back and head.' },
      { id: 'p2', label: 'Puppy 2', x: 375, y: 430, w: 200, h: 220, ring: { cx: 475, cy: 535, rx: 115, ry: 125 }, text: 'Mostly white, with one round black patch near its tail.' },
      { id: 'p3', label: 'Puppy 3', x: 535, y: 230, w: 115, h: 300, ring: { cx: 600, cy: 380, rx: 85, ry: 160 }, text: 'A black patch over its head and ears, and a white body.' },
      { id: 'p4', label: 'Puppy 4', x: 655, y: 185, w: 125, h: 320, ring: { cx: 720, cy: 345, rx: 85, ry: 170 }, text: 'Black ears and one black spot on its side.' },
      { id: 'p5', label: 'Puppy 5', x: 790, y: 220, w: 190, h: 330, ring: { cx: 875, cy: 390, rx: 115, ry: 180 }, text: 'Black ears and a black patch near its tail.' },
    ],
  },
  sugarcane: { w: 1000, h: 750, alt: 'A field of sugarcane plants that look almost the same' },
  spermEgg: {
    w: 782, h: 532, alt: 'Electron micrograph of a sperm cell reaching the surface of an egg cell',
    parts: [
      { id: 'sperm', label: 'Sperm', x: 200, y: 250, w: 140, h: 200, ring: { cx: 285, cy: 390, rx: 70, ry: 80 }, text: 'The male germ cell. It carries one set of the father’s chromosomes.' },
      { id: 'egg', label: 'Egg', x: 420, y: 300, w: 362, h: 232, ring: { cx: 590, cy: 430, rx: 170, ry: 110 }, text: 'The female germ cell. It carries one set of the mother’s chromosomes.' },
    ],
    egg: { x: 590, y: 430, r: 110 }, xHome: { x: 520, y: 90 }, yHome: { x: 680, y: 90 },
  },
  turtles: { w: 1000, h: 736, alt: 'Two newly hatched river turtles on sand' },
  mendel: { w: 700, h: 950, alt: 'Photograph of Gregor Johann Mendel' },
  bacteria: { w: 1000, h: 715, alt: 'Scanning electron micrograph of Escherichia coli bacteria', dividing: { cx: 305, cy: 290, rx: 230, ry: 90 } },
  karyotype: { w: 1000, h: 784, alt: 'Chromosomes of a human male arranged in pairs by size', marker: 26, pairs: KARYO_PAIRS,
    xZoom: { x: 820, y: 590, w: 170, h: 170 }, xRing: { cx: 917, cy: 672, rx: 24, ry: 40 }, yRing: { cx: 943, cy: 669, rx: 15, ry: 20 } },
};

// Heredity (NCERT Class 10 Science, Chapter 8). One realistic lesson per topic, built from LessonKit.

/* ------------------------------------------------------------------ */
/* Quick checks                                                        */
/* ------------------------------------------------------------------ */

const CHECKS = {
  'accumulation-of-variation': { question: 'In an asexual species, trait A is in 10% of the population and trait B is in 60%. Which trait probably arose earlier?', choices: [{ value: 'b', label: 'Trait B, the more widespread one' }, { value: 'a', label: 'Trait A, the rarer one' }, { value: 'same', label: 'Both arose at the same time' }], answer: 'b', explanation: 'A variation passes to all descendants of the individual it arose in. One that arose earlier has had more generations to spread, so it is found in more individuals.' },
  heredity: { question: 'What do the rules of heredity describe?', choices: [{ value: 'reliable', label: 'How traits are reliably passed from parents to offspring' }, { value: 'random', label: 'Why offspring look nothing like their parents' }, { value: 'growth', label: 'How an adult grows taller with age' }], answer: 'reliable', explanation: 'The rules of heredity decide how traits and characteristics are reliably inherited, so offspring have a similar design to their parents.' },
  'inherited-traits': { question: 'The lowest part of an ear joins the side of the head directly. Which type is it?', choices: [{ value: 'attached', label: 'Attached earlobe' }, { value: 'free', label: 'Free earlobe' }, { value: 'neither', label: 'Neither type' }], answer: 'attached', explanation: 'An attached earlobe is closely joined to the side of the head. A free earlobe hangs below the point where the ear joins the head.' },
  'rules-inheritance-traits': { question: 'In the F2 of a tall (TT) × short (tt) cross, about what fraction of plants are short?', choices: [{ value: 'none', label: 'None' }, { value: 'quarter', label: 'About one quarter' }, { value: 'half', label: 'About half' }], answer: 'quarter', explanation: 'Each F1 plant is Tt. Self-pollination gives TT, Tt, Tt and tt. Only tt is short, so one quarter of the F2 is short.' },
  'expression-of-traits': { question: 'Why is a Tt pea plant tall?', choices: [{ value: 'enough', label: 'One T copy makes enough working enzyme, so enough hormone' }, { value: 'switch', label: 'The t copy changes into T' }, { value: 'parent', label: 'The parent plant sends extra hormone' }], answer: 'enough', explanation: 'The T copy makes an efficient enzyme. It makes enough growth hormone for a tall plant, so T is dominant over t.' },
  'sex-determination': { question: 'Every child gets an X chromosome from the mother. What decides if the child is a girl or a boy?', choices: [{ value: 'father', label: 'Whether the father’s sperm carries X or Y' }, { value: 'mother', label: 'Which X the mother gives' }, { value: 'size', label: 'The size of the egg' }], answer: 'father', explanation: 'The mother always gives X. A child who gets X from the father is a girl (XX). A child who gets Y from the father is a boy (XY).' },
};

const LESSONS = {
  'accumulation-of-variation': VariationLesson,
  heredity: HeredityLesson,
  'inherited-traits': EarlobeLesson,
  'rules-inheritance-traits': MendelLesson,
  'expression-of-traits': ExpressionLesson,
  'sex-determination': SexLesson,
};

export default function HeredityLab({ topicId, onSimulationActivity }) {
  const id = LESSONS[topicId] ? topicId : 'heredity';
  const LessonView = LESSONS[id];
  return <div className="hd-lab">
    <LessonView key={id} />
    <SimulationCheck key={`check-${id}`} topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[id]} />
  </div>;
}

function StepLesson({ section, title, steps, render }) {
  const [step, setStep] = useState(steps[0].id);
  return <Lesson section={section} title={title} steps={steps} step={step} onStep={setStep} credits={credits}>
    {render(step)}
  </Lesson>;
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const fmt = (n) => (Number.isFinite(n) ? Math.round(n) : 0);

function Bars({ rows }) {
  return <div className="hd-bars">
    {rows.map((r, i) => <div className="hd-bar" key={r.label}>
      <span>{r.label}</span>
      <span className="hd-bar-track"><span className={`hd-bar-fill ${i % 2 ? 'alt' : ''}`} style={{ width: `${Math.max(0, Math.min(100, fmt(r.percent)))}%` }} /></span>
      <output>{r.value ?? `${fmt(r.percent)}%`}</output>
    </div>)}
  </div>;
}

// Predict-then-reveal choice. choices: [{ value, label }].
function Predict({ choices, answer, picked, onPick }) {
  return <div className="hd-choices" role="group" aria-label="Your prediction">
    {choices.map((c) => {
      const state = picked == null ? '' : c.value === answer ? 'right' : c.value === picked ? 'wrong' : '';
      return <button key={c.value} type="button" className={`lk-btn ghost ${state}`} aria-pressed={picked === c.value} onClick={() => onPick(c.value)}>{c.label}</button>;
    })}
  </div>;
}

// A small numbered marker drawn on a picture (image units).
function Marker({ x, y, n, r = 22, fill = '#1f2a37' }) {
  return <g pointerEvents="none">
    <circle cx={x} cy={y} r={r} fill={fill} stroke="#fff" strokeWidth={r / 5} />
    <text x={x} y={y + r * 0.36} textAnchor="middle" className="hd-chip-text" style={{ fontSize: r * 1.05 }}>{n}</text>
  </g>;
}

// HTML token that can be dragged onto any element with data-drop, or tapped to select (keyboard friendly).
function DragToken({ children, selected, onSelect, onDrop, onHover, className = '', label, disabled }) {
  const [pos, setPos] = useState(null);
  const start = useRef(null);
  const moved = useRef(false);
  const target = (e) => document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.dataset?.drop)?.dataset.drop;
  return <button type="button" aria-label={label} aria-pressed={!!selected} disabled={disabled}
    className={`hd-token ${className} ${selected ? 'on' : ''} ${pos ? 'dragging' : ''}`}
    style={pos ? { transform: `translate(${pos.dx}px, ${pos.dy}px)` } : undefined}
    onPointerDown={(e) => { if (e.button > 0 || disabled) return; start.current = { x: e.clientX, y: e.clientY }; moved.current = false; e.currentTarget.setPointerCapture?.(e.pointerId); }}
    onPointerMove={(e) => {
      if (!start.current) return;
      const dx = e.clientX - start.current.x; const dy = e.clientY - start.current.y;
      if (!moved.current && Math.hypot(dx, dy) < 6) return;
      moved.current = true; setPos({ dx, dy }); onHover?.(target(e) || null);
    }}
    onPointerUp={(e) => { if (!start.current) return; start.current = null; setPos(null); onHover?.(null); if (moved.current) { const t = target(e); if (t) onDrop?.(t); } }}
    onPointerCancel={() => { start.current = null; setPos(null); onHover?.(null); }}
    onClick={() => { if (moved.current) { moved.current = false; return; } onSelect?.(); }}>
    {children}
  </button>;
}

/* ------------------------------------------------------------------ */
/* 8.1 Accumulation of variation                                       */
/* ------------------------------------------------------------------ */

function VariationLesson() {
  return <StepLesson section="8.1 Accumulation of variation" title="Accumulation of variation during reproduction"
    steps={[{ id: 'similar', title: 'Similar, but not the same' }, { id: 'lineage', title: 'Variations build up over generations' }, { id: 'survive', title: 'Not every variation survives equally' }]}
    render={(step) => <>
      {step === 'similar' && <BeetleStep />}
      {step === 'lineage' && <LineageStep />}
      {step === 'survive' && <HeatStep />}
    </>} />;
}

function BeetleStep() {
  const B = IMG.beetles;
  const [count, setCount] = useState(0);
  const shown = B.items.slice(0, count);
  const last = shown[shown.length - 1];
  return <>
    <Prompt kicker="Count">These beetles belong to one species. Count them one by one and compare their wing cases.</Prompt>
    <Picture src={beetlesImg} w={B.w} h={B.h} alt={B.alt} ring={last ? { cx: last.x, cy: last.y, rx: last.r, ry: last.r } : null}>
      {shown.map((b, i) => <Marker key={i} x={b.x + b.r * 0.75} y={b.y - b.r * 0.75} n={i + 1} r={B.marker} />)}
    </Picture>
    <Row>
      <Button onClick={() => setCount((c) => Math.min(B.items.length, c + 1))} disabled={count === B.items.length}>Count next beetle</Button>
      <Button ghost onClick={() => setCount(0)}>Reset</Button>
      <span className="hd-stat"><b>{count}</b> of {B.items.length}</span>
    </Row>
    {count === B.items.length
      ? <Caption term="Same design, subtle differences">All have the same basic body design, but colours and spots vary. Offspring inherit the common design and small changes in it.</Caption>
      : last ? <Caption term={`Beetle ${count}`}>{last.note}</Caption>
        : <Caption term="One species">Look for what is the same and what is different.</Caption>}
  </>;
}

// Lineage tree drawn beside the bacteria photo (Fig. 8.1). Colour marks a new variation.
const VAR_COLOURS = ['#c2412d', '#287fd1', '#2f8a5b', '#c9732c', '#7b4fd0', '#b8327a', '#5a6b2c', '#0f766e'];

function useLineage(mode) {
  return useMemo(() => runLineage({ reproduction: mode, errorRate: mode === 'asexual' ? 0.07 : 0.07, seed: mode === 'asexual' ? 6 : 4 }), [mode]);
}

function LineageTree({ rows, upto, highlight = null, fade = () => false }) {
  const W = 520; const rowH = 74; const H = rowH * rows.length + 10;
  const pos = rows.map((row, g) => row.map((_, i) => ({ x: (W / row.length) * (i + 0.5), y: 30 + g * rowH })));
  const origins = new Map();
  rows.flat().forEach((ind) => ind.genes.forEach((gene) => { if (gene.gen > 0 && !origins.has(gene.origin)) origins.set(gene.origin, origins.size); }));
  return <svg className="hd-tree" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Family tree of the individuals over generations">
    {rows.slice(1, upto).map((row, gi) => row.map((ind, i) => ind.parents.map((p, k) => <line key={`${gi}-${i}-${k}`} x1={pos[gi][p].x} y1={pos[gi][p].y} x2={pos[gi + 1][i].x} y2={pos[gi + 1][i].y} stroke="#c9ced6" strokeWidth="1.5" />)))}
    {rows.slice(0, upto).map((row, g) => row.map((ind, i) => {
      const vars = ind.genes.filter((gene) => gene.gen > 0);
      const faded = fade(ind, g);
      const r = Math.max(6, Math.min(14, 120 / row.length));
      return <g key={`${g}-${i}`} opacity={faded ? 0.18 : 1}>
        <circle cx={pos[g][i].x} cy={pos[g][i].y} r={r} fill="#fff" stroke={highlight && highlight(ind) ? '#1f2933' : '#8b95a3'} strokeWidth={highlight && highlight(ind) ? 3 : 1.5} />
        {vars.map((gene, k) => <circle key={k} cx={pos[g][i].x + (k - (vars.length - 1) / 2) * r * 0.7} cy={pos[g][i].y} r={r * 0.38} fill={VAR_COLOURS[origins.get(gene.origin) % VAR_COLOURS.length]} />)}
      </g>;
    }))}
    {rows.slice(0, upto).map((row, g) => <text key={g} x="6" y={pos[g][0].y - 16}>Gen {g + 1}: {row.length}</text>)}
  </svg>;
}

function LineageStep() {
  const [mode, setMode] = useState('asexual');
  const rows = useLineage(mode);
  const [gen, setGen] = useState(1);
  const upto = Math.min(gen, rows.length);
  const row = rows[upto - 1];
  const designs = countDistinctDesigns(row);
  const B = IMG.bacteria;
  return <>
    <Prompt kicker="Try">Move the slider to add generations. Each coloured dot is a small change from a copying error in DNA.</Prompt>
    <Segments value={mode} onChange={(m) => { setMode(m); setGen(1); }} options={[{ value: 'asexual', label: 'One bacterium divides' }, { value: 'sexual', label: 'Two parents (sexual)' }]} label="Type of reproduction" />
    <Split side={<LineageTree rows={rows} upto={upto} />}>
      <Picture src={bacteriaImg} w={B.w} h={B.h} alt={B.alt} maxHeight={360} ring={mode === 'asexual' ? B.dividing : null}>
        {mode === 'asexual' && <text x={B.dividing.cx} y={B.dividing.cy - B.dividing.ry - 18} textAnchor="middle" className="hd-mark-text" style={{ fontSize: 36 }}>One bacterium dividing</text>}
      </Picture>
    </Split>
    <Slider label="Generations" value={upto} min={1} max={rows.length} onChange={setGen} format={(v) => `${v} of ${rows.length}`} />
    <Caption term={`${row.length} individual${row.length === 1 ? '' : 's'}, ${designs} different design${designs === 1 ? '' : 's'}`}>
      {mode === 'asexual'
        ? 'Each new generation inherits the differences of its parent and adds a few new ones. The individuals are very similar.'
        : 'Each child mixes the designs of two parents, so even greater diversity appears in fewer generations.'}
    </Caption>
  </>;
}

function HeatStep() {
  const rows = useLineage('asexual');
  const last = rows[rows.length - 1];
  // The heat-tolerant variation: the most widespread copying error in the last row.
  const target = useMemo(() => {
    const counts = new Map();
    last.forEach((ind) => ind.genes.forEach((g) => { if (g.gen > 0) counts.set(g.origin, (counts.get(g.origin) || 0) + 1); }));
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  }, [last]);
  const tolerant = (ind) => ind.genes.some((g) => g.origin === target);
  const survivors = last.filter(tolerant).length;
  const [picked, setPicked] = useState(null);
  const [heat, setHeat] = useState(0);
  const hot = heat >= 70;
  const B = IMG.bacteria;
  return <>
    <Prompt kicker="Predict">A heat wave comes. The ringed bacteria carry a variation that withstands heat. Which bacteria will survive?</Prompt>
    <Split side={<LineageTree rows={rows} upto={rows.length} highlight={tolerant} fade={(ind, g) => hot && g === rows.length - 1 && !tolerant(ind)} />}>
      <Picture src={bacteriaImg} w={B.w} h={B.h} alt={B.alt} maxHeight={360} />
    </Split>
    <Predict picked={picked} onPick={setPicked} answer="variant" choices={[{ value: 'all', label: 'All of them' }, { value: 'variant', label: 'Only the ringed ones' }, { value: 'none', label: 'None of them' }]} />
    <Slider label="Temperature" value={heat} min={0} max={100} onChange={setHeat} left="Normal" right="Heat wave" />
    {hot
      ? <Caption term={`${survivors} of ${last.length} survive`}>Only the bacteria with the heat-tolerant variation survive. Selection of variants by the environment is the basis of evolution.</Caption>
      : picked ? <Caption tone={picked === 'variant' ? 'good' : 'warn'} term={picked === 'variant' ? 'Good prediction' : 'Think again'}>Now raise the temperature and see which bacteria are left.</Caption>
        : <Caption term="Different variations, different chances">Variations do not all have equal chances of surviving.</Caption>}
  </>;
}

/* ------------------------------------------------------------------ */
/* 8.2 Heredity                                                        */
/* ------------------------------------------------------------------ */

function HeredityLesson() {
  return <StepLesson section="8.2 Heredity" title="Heredity"
    steps={[{ id: 'litter', title: 'Offspring of similar design' }, { id: 'compare', title: 'Little or lots of variation' }, { id: 'equal', title: 'Both parents contribute' }]}
    render={(step) => <>
      {step === 'litter' && <LitterStep />}
      {step === 'compare' && <CompareStep />}
      {step === 'equal' && <EqualStep />}
    </>} />;
}

function LitterStep() {
  const P = IMG.puppies;
  const [seen, setSeen] = useState([]);
  const [active, setActive] = useState(null);
  const a = P.parts.find((p) => p.id === active);
  const tap = (id) => { setActive(id); setSeen((s) => (s.includes(id) ? s : [...s, id])); };
  return <>
    <Prompt kicker="Explore">Tap each animal. What do the young share with their mother, and how do they differ?</Prompt>
    <Picture src={puppiesImg} w={P.w} h={P.h} alt={P.alt} parts={P.parts} onPart={tap} activePart={active} ring={a?.ring} />
    <span className="hd-stat"><b>{seen.length}</b> of {P.parts.length} tapped</span>
    {a ? <Caption term={a.label}>{a.text}</Caption>
      : <Caption term="Similar design">Reproduction gives offspring with the same basic design as their parents.</Caption>}
    {seen.length === P.parts.length && <Caption term="Heredity">Traits pass reliably from parents to offspring, but no offspring is an exact copy.</Caption>}
  </>;
}

const COMPARE = {
  sugarcane: { label: 'Sugarcane field', term: 'Very little variation', text: 'Sugarcane is grown from stem cuttings, a kind of asexual reproduction. The plants in a field look almost the same.' },
  beetles: { label: 'Ladybird beetles', term: 'Distinct variations', text: 'In animals that reproduce sexually, quite distinct variations are visible among individuals.' },
};

function CompareStep() {
  const [view, setView] = useState('sugarcane');
  const [picked, setPicked] = useState(null);
  const c = COMPARE[view];
  const I = view === 'sugarcane' ? IMG.sugarcane : IMG.beetles;
  return <>
    <Prompt kicker="Observe">Compare the two groups. Which one shows more variation?</Prompt>
    <Segments value={view} onChange={setView} options={Object.entries(COMPARE).map(([value, o]) => ({ value, label: o.label }))} label="Group" />
    <Picture src={view === 'sugarcane' ? sugarcaneImg : beetlesImg} w={I.w} h={I.h} alt={I.alt} />
    <Predict picked={picked} onPick={setPicked} answer="beetles" choices={[{ value: 'sugarcane', label: 'The sugarcane plants' }, { value: 'beetles', label: 'The beetles' }]} />
    {picked ? <Caption tone={picked === 'beetles' ? 'good' : 'warn'} term={picked === 'beetles' ? 'Right: the beetles' : 'Look again'}>Sexual reproduction mixes the DNA of two parents, so it creates more variation.</Caption>
      : <Caption term={c.term}>{c.text}</Caption>}
  </>;
}

function EqualStep() {
  const S = IMG.spermEgg;
  const [tapped, setTapped] = useState([]);
  const tap = (id) => setTapped((t) => (t.includes(id) ? t : [...t, id]));
  const both = tapped.length === 2;
  const last = S.parts.find((p) => p.id === tapped[tapped.length - 1]);
  return <>
    <Prompt kicker="Explore">Tap the sperm and the egg. Each germ cell carries DNA from one parent.</Prompt>
    <Picture src={spermEggImg} w={S.w} h={S.h} alt={S.alt} parts={S.parts} onPart={tap} activePart={tapped[tapped.length - 1]} ring={last?.ring} />
    {both ? <Caption term="Equal shares">The father and the mother contribute practically equal amounts of genetic material. So every trait has two versions in the child.</Caption>
      : last ? <Caption term={last.label}>{last.text}</Caption>
        : <Caption term="Two parents">Sexual reproduction joins two germ cells.</Caption>}
  </>;
}

/* ------------------------------------------------------------------ */
/* 8.2.1 Inherited traits: earlobes (Activity 8.1)                     */
/* ------------------------------------------------------------------ */

const EARS = [
  { id: 0, type: 'free', x: 0, y: 0, w: 330, h: 400, lobe: { cx: 155, cy: 305, rx: 70, ry: 60 } },
  { id: 1, type: 'attached', x: 335, y: 0, w: 330, h: 400, lobe: { cx: 540, cy: 300, rx: 60, ry: 55 } },
  { id: 2, type: 'free', x: 670, y: 0, w: 330, h: 400, lobe: { cx: 770, cy: 340, rx: 75, ry: 55 } },
  { id: 3, type: 'attached', x: 0, y: 405, w: 330, h: 399, lobe: { cx: 160, cy: 735, rx: 70, ry: 55 } },
  { id: 4, type: 'free', x: 335, y: 405, w: 330, h: 399, lobe: { cx: 490, cy: 700, rx: 60, ry: 60 } },
  { id: 5, type: 'free', x: 670, y: 405, w: 330, h: 399, lobe: { cx: 845, cy: 715, rx: 65, ry: 55 } },
];

function EarlobeLesson() {
  const [marks, setMarks] = useState({});
  return <StepLesson section="8.2.1 Inherited traits" title="Inherited traits: earlobes"
    steps={[{ id: 'look', title: 'Free and attached earlobes' }, { id: 'survey', title: 'Survey the class' }, { id: 'percent', title: 'Work out the percentages' }]}
    render={(step) => <>
      {step === 'look' && <EarLookStep />}
      {step === 'survey' && <EarSurveyStep marks={marks} setMarks={setMarks} />}
      {step === 'percent' && <EarPercentStep marks={marks} />}
    </>} />;
}

const EAR_VIEWS = {
  all: { label: 'All ears', zoom: null, ring: null, term: 'The earlobe', text: 'The earlobe is the lowest part of the ear. Look at where it meets the side of the head.' },
  free: { label: 'Free earlobe', zoom: { x: 20, y: 150, w: 290, h: 240 }, ring: EARS[0].lobe, term: 'Free earlobe', text: 'The lobe hangs below the point where the ear joins the head.' },
  attached: { label: 'Attached earlobe', zoom: { x: 20, y: 555, w: 290, h: 240 }, ring: EARS[3].lobe, term: 'Attached earlobe', text: 'The lobe is closely attached to the side of the head. Nothing hangs free.' },
};

function EarLookStep() {
  const [view, setView] = useState('all');
  const v = EAR_VIEWS[view];
  return <>
    <Prompt kicker="Explore">Tap a type to zoom in on the earlobe.</Prompt>
    <Segments value={view} onChange={setView} options={Object.entries(EAR_VIEWS).map(([value, o]) => ({ value, label: o.label }))} label="Earlobe type" />
    <Picture src={earsImg} w={1000} h={804} alt="Six ears seen from the side" zoom={v.zoom} ring={v.ring} maxHeight={460} />
    <Caption term={v.term}>{v.text}</Caption>
  </>;
}

function EarSurveyStep({ marks, setMarks }) {
  const [active, setActive] = useState(null);
  const [wrong, setWrong] = useState(null);
  const tally = tallyEarlobes(marks);
  const ear = EARS.find((e) => e.id === active);
  const mark = (type) => {
    if (!ear) return;
    if (type !== ear.type) { setWrong(type); return; }
    setWrong(null); setMarks({ ...marks, [ear.id]: type });
    const next = EARS.find((e) => e.id !== ear.id && !marks[e.id]);
    setActive(next ? next.id : null);
  };
  return <>
    <Prompt kicker="Count">Tap an ear, then mark its lobe as free or attached.</Prompt>
    <Picture src={earsImg} w={1000} h={804} alt="Six ears; tap one to classify its earlobe" maxHeight={460}
      parts={EARS.map((e) => ({ id: e.id, label: `Ear ${e.id + 1}`, x: e.x, y: e.y, w: e.w, h: e.h }))} activePart={active} onPart={(id) => { setActive(id); setWrong(null); }}
      ring={ear ? ear.lobe : null}>
      {EARS.map((e) => <g key={e.id} pointerEvents="none">
        <rect x={e.x + 10} y={e.y + 10} width={marks[e.id] ? 230 : 64} height={62} rx={10} fill={marks[e.id] ? '#1f2a37' : 'rgba(255,255,255,.92)'} stroke={active === e.id ? '#287fd1' : 'none'} strokeWidth={5} />
        <text x={e.x + 28} y={e.y + 54} className="hd-chip-text" style={{ fontSize: 38, fill: marks[e.id] ? '#fff' : '#1f2933' }}>{e.id + 1}{marks[e.id] ? `  ${marks[e.id] === 'free' ? 'Free' : 'Attached'}` : ''}</text>
      </g>)}
    </Picture>
    <Row>
      <Button disabled={!ear} onClick={() => mark('free')}>Free</Button>
      <Button disabled={!ear} onClick={() => mark('attached')}>Attached</Button>
      <Button ghost onClick={() => { setMarks({}); setActive(null); setWrong(null); }}>Reset</Button>
      <span className="hd-stat">Free <b>{tally.free}</b> · Attached <b>{tally.attached}</b> · Counted <b>{tally.counted}</b> of {EARS.length}</span>
    </Row>
    {wrong ? <Caption tone="warn" term="Look at the lowest point">{wrong === 'free' ? 'This lobe does not hang below the join. It is attached to the head.' : 'Part of this lobe hangs below the point where it joins the head.'}</Caption>
      : tally.counted === EARS.length ? <Caption term="Tally complete">{tally.free} free and {tally.attached} attached. Now work out the percentages.</Caption>
        : ear ? <Caption term={`Ear ${ear.id + 1}`}>Is any part of the lobe hanging below where the ear joins the head?</Caption>
          : <Caption term="Activity 8.1">Make a list of free and attached earlobes in the group.</Caption>}
  </>;
}

function EarPercentStep({ marks }) {
  const counted = tallyEarlobes(marks);
  const complete = counted.counted === EARS.length;
  const t = complete ? counted : tallyEarlobes(Object.fromEntries(EARS.map((e) => [e.id, e.type])));
  const [picked, setPicked] = useState(null);
  const answer = String(fmt(t.freePercent));
  const options = [...new Set([answer, String(fmt(100 * t.free / (EARS.length + 2))), String(fmt(100 - t.freePercent)), '50'])].slice(0, 3).sort((a, b) => a - b);
  return <>
    <Prompt kicker="Think">{t.free} of {t.counted} ears have free earlobes. What percentage is that?</Prompt>
    <Picture src={earsImg} w={1000} h={804} alt="The six ears with their earlobe type" maxHeight={300}>
      {EARS.map((e) => <g key={e.id} pointerEvents="none">
        <rect x={e.x + 10} y={e.y + 10} width={230} height={62} rx={10} fill={e.type === 'free' ? '#1f2a37' : '#5f6b76'} />
        <text x={e.x + 28} y={e.y + 54} className="hd-chip-text" style={{ fontSize: 38 }}>{e.id + 1}  {e.type === 'free' ? 'Free' : 'Attached'}</text>
      </g>)}
    </Picture>
    <Predict picked={picked} onPick={setPicked} answer={answer} choices={options.map((o) => ({ value: o, label: `${o}%` }))} />
    {picked != null && <Bars rows={[{ label: 'Free', percent: t.freePercent }, { label: 'Attached', percent: t.attachedPercent }]} />}
    {picked == null ? <Caption term="Percentage">Percentage = number with the trait ÷ number counted × 100.</Caption>
      : picked === answer ? <Caption term={`${answer}% free, ${fmt(t.attachedPercent)}% attached`}>Both types appear in one group. Earlobe type is a variation that is inherited from parents.</Caption>
        : <Caption tone="warn" term="Check the sum">{t.free} ÷ {t.counted} × 100 = {answer}%.</Caption>}
    {!complete && <span className="hd-stat">Tip: finish the survey in step 2 to use your own tally.</span>}
  </>;
}

/* ------------------------------------------------------------------ */
/* 8.2.2 Mendel's contributions                                        */
/* ------------------------------------------------------------------ */

function MendelLesson() {
  return <StepLesson section="8.2.2 Rules for the inheritance of traits" title="Mendel’s contributions"
    steps={[{ id: 'traits', title: 'Mendel’s contrasting traits' }, { id: 'cross', title: 'Cross a tall and a short plant' }, { id: 'punnett', title: 'Self-pollinate the F1: Tt × Tt' }, { id: 'count', title: 'Count the F2 plants' }, { id: 'two', title: 'Two traits at once' }]}
    render={(step) => <>
      {step === 'traits' && <TraitsStep />}
      {step === 'cross' && <CrossStep />}
      {step === 'punnett' && <PunnettStep />}
      {step === 'count' && <CountStep />}
      {step === 'two' && <TwoTraitsStep />}
    </>} />;
}

const TRAIT_VIEWS = {
  mendel: { label: 'Gregor Mendel', src: mendelImg, img: IMG.mendel, term: 'Gregor Johann Mendel (1822–1884)', text: 'He grew garden peas and was the first to keep count of the plants showing each trait in every generation.' },
  height: { label: 'Tall / short', src: plantsImg, img: IMG.plants, term: 'Plant height', text: 'Tap each plant.', parts: {
    tall: ['Tall plant', 'A tall pea plant. Mendel crossed tall plants with short (dwarf) plants.'],
    dwarf: ['Short (dwarf) plant', 'A short pea plant. In the F1 there were no halfway, medium-height plants.'] } },
  seeds: { label: 'Seed shape and colour', src: seedsImg, img: IMG.seeds, term: 'Seed shape and colour', text: 'Tap a seed in the open pods.', parts: {
    'round, yellow': ['Round, yellow seed', 'Smooth and round, with a yellow colour.'],
    'wrinkled, yellow': ['Wrinkled, yellow seed', 'The seed coat is wrinkled. Its colour is yellow.'],
    'wrinkled, green': ['Wrinkled, green seed', 'Wrinkled shape and green colour: both contrasting forms together.'],
    'round, green': ['Round, green seed', 'Round shape with a green colour.'] } },
  flower: { label: 'Violet / white', src: flowersImg, img: IMG.flowers, term: 'Flower colour', text: 'Tap each flower.', parts: {
    violet: ['Violet flower', 'One plant has violet flowers.'],
    white: ['White flower', 'Another plant has white flowers. Mendel compared such contrasting forms.'] } },
};

function TraitsStep() {
  const [view, setView] = useState('mendel');
  const [part, setPart] = useState(null);
  const v = TRAIT_VIEWS[view];
  const p = v.parts && part ? v.parts[part] : null;
  const box = p ? v.img.parts.find((x) => x.id === part) : null;
  return <>
    <Prompt kicker="Explore">Mendel used contrasting visible characters of garden peas. Choose a character, then tap the picture.</Prompt>
    <Segments value={view} onChange={(x) => { setView(x); setPart(null); }} options={Object.entries(TRAIT_VIEWS).map(([value, o]) => ({ value, label: o.label }))} label="Character" />
    <Picture src={v.src} w={v.img.w} h={v.img.h} alt={v.img.alt} zoom={v.img.zoom || null} maxHeight={440}
      parts={v.parts ? v.img.parts : []} onPart={setPart} activePart={part}
      ring={box ? { cx: box.x + box.w / 2, cy: box.y + box.h / 2, rx: box.w * 0.62, ry: box.h * 0.62 } : null} />
    {p ? <Caption term={p[0]}>{p[1]}</Caption> : <Caption term={v.term}>{v.text}</Caption>}
  </>;
}

const ANTHERS = [
  { id: 'a1', x: 662, y: 235 }, { id: 'a2', x: 702, y: 245 }, { id: 'a3', x: 725, y: 248 }, { id: 'a4', x: 692, y: 292 },
];
const STIGMA = { x: 598, y: 182, r: 46 };
const POLLEN_HOME = { x: 210, y: 170 };

function CrossStep() {
  const [removed, setRemoved] = useState([]);
  const [pollen, setPollen] = useState(POLLEN_HOME);
  const [done, setDone] = useState(false);
  const [warn, setWarn] = useState(null);
  const allRemoved = removed.length === ANTHERS.length;
  const tryPollinate = () => {
    if (!allRemoved) { setWarn('Remove all the anthers first. Otherwise the flower pollinates itself.'); setPollen(POLLEN_HOME); return; }
    setDone(true); setWarn(null); setPollen({ x: STIGMA.x, y: STIGMA.y });
  };
  const { dragProps } = useDrag({
    onMove: (p) => { if (!done) setPollen(p); },
    onEnd: (p, moved) => {
      if (done) return;
      if (moved < 6) { tryPollinate(); return; }
      if (Math.hypot(p.x - STIGMA.x, p.y - STIGMA.y) < STIGMA.r + 30) tryPollinate(); else setPollen(POLLEN_HOME);
    },
  });
  return <>
    <Prompt kicker="Try">{allRemoved ? 'Drag the pollen from a short plant onto the stigma (or press Enter on it).' : 'Tap each yellow anther to remove the stamens of this tall plant’s flower.'}</Prompt>
    <Picture src={flowerOpenImg} w={800} h={926} alt="Pea flower with petals removed, showing stamens and the stigma" maxHeight={460}
      parts={ANTHERS.filter((a) => !removed.includes(a.id)).map((a) => ({ id: a.id, label: 'Anther', x: a.x - 26, y: a.y - 30, w: 52, h: 60 }))}
      onPart={(id) => { setRemoved((r) => [...r, id]); setWarn(null); }}
      ring={allRemoved && !done ? { cx: STIGMA.x, cy: STIGMA.y, rx: STIGMA.r, ry: STIGMA.r } : null}>
      {removed.map((id) => { const a = ANTHERS.find((x) => x.id === id); return <g key={id} pointerEvents="none"><ellipse cx={a.x} cy={a.y} rx="20" ry="26" fill="#7b777e" filter="url(#hd-soft)" /><circle cx={a.x} cy={a.y} r="20" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="5 5" /></g>; })}
      <defs><filter id="hd-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" /></filter></defs>
      <Label2 x={STIGMA.x - 6} y={STIGMA.y - 14} tx={470} ty={90} text="Stigma" />
      <Label2 x={ANTHERS[2].x + 4} y={ANTHERS[2].y + 20} tx={785} ty={350} text="Anthers" anchor="end" />
      {done && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={STIGMA.x - 20 + (i * 37) % 44} cy={STIGMA.y - 18 + (i * 23) % 40} r="5" fill="#e8b400" stroke="#8a6a00" strokeWidth="1" pointerEvents="none" />)}
      {!done && <g className="hd-drag-handle" role="button" tabIndex={0} aria-label="Pollen from a short plant. Press Enter to place it on the stigma"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryPollinate(); } }} {...dragProps}>
        <circle cx={pollen.x} cy={pollen.y} r="44" fill="#fff" stroke="#1f2933" strokeWidth="3" />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={pollen.x - 18 + (i % 3) * 18} cy={pollen.y - 18 + Math.floor(i / 3) * 18} r="7" fill="#e8b400" stroke="#8a6a00" strokeWidth="1.5" />)}
        <text x={pollen.x} y={pollen.y + 74} textAnchor="middle" className="hd-mark-text">Pollen (short)</text>
      </g>}
    </Picture>
    <span className="hd-stat">Anthers removed: <b>{removed.length}</b> of {ANTHERS.length}</span>
    {warn ? <Caption tone="warn" term="Not yet">{warn}</Caption>
      : done ? <Caption term="Cross-pollinated">Pollen from a short plant reached the stigma of a tall plant. All the F1 seeds grow into tall plants, with no medium-height plants.</Caption>
        : allRemoved ? <Caption term="Stamens removed">Now this flower cannot pollinate itself. The stigma is ready for pollen from a short plant.</Caption>
          : <Caption term="Why remove the stamens?">A pea flower usually pollinates itself. Mendel removed the anthers before they shed pollen.</Caption>}
  </>;
}

// Label with a leader line, sized for overlays (>= 26 image px).
function Label2({ x, y, tx, ty, text, anchor = 'end' }) {
  return <g pointerEvents="none">
    <line x1={x} y1={y} x2={tx} y2={ty} stroke="#fff" strokeWidth="6" />
    <line x1={x} y1={y} x2={tx} y2={ty} stroke="#1f2933" strokeWidth="2.5" />
    <circle cx={x} cy={y} r="5" fill="#1f2933" />
    <text x={tx + (anchor === 'start' ? 8 : -8)} y={ty + 9} textAnchor={anchor} className="hd-mark-text" style={{ fontSize: 30 }}>{text}</text>
  </g>;
}

// Punnett square for Tt × Tt: drag T / t into each of the 8 slots.
const SLOT_IDS = [0, 1].flatMap((r) => [0, 1].flatMap((c) => [0, 1].map((s) => `${r}${c}${s}`)));

function PunnettStep() {
  const square = useMemo(() => punnettSquare('Tt', 'Tt'), []);
  const rowsG = ['T', 't']; const colsG = ['T', 't'];
  const [fill, setFill] = useState({});
  const [held, setHeld] = useState(null);
  const [hot, setHot] = useState(null);
  const [bad, setBad] = useState(null);
  const place = (slotId, allele) => {
    if (!allele) return;
    const [r, c, s] = slotId.split('').map(Number);
    const want = punnettSlotAllele(rowsG[r], colsG[c], s);
    if (allele !== want) { setBad(slotId); return; }
    setBad(null); setFill((f) => ({ ...f, [slotId]: allele })); setHeld(null);
  };
  const cellDone = (r, c) => fill[`${r}${c}0`] && fill[`${r}${c}1`];
  const filled = SLOT_IDS.filter((id) => fill[id]).length;
  const complete = filled === SLOT_IDS.length;
  const bm = bad ? bad.split('').map(Number) : null;
  return <>
    <Prompt kicker="Try">Each F1 plant is Tt. Drag T or t into the boxes: the first letter comes from the egg (row), the second from the pollen (column).</Prompt>
    <div className="hd-tray" aria-label="Gene tokens">
      {['T', 't'].map((a) => <DragToken key={a} label={`Gene ${a}`} selected={held === a} onSelect={() => setHeld(held === a ? null : a)} onDrop={(slot) => place(slot, a)} onHover={setHot}>{a}</DragToken>)}
      <span className="hd-stat">{held ? `Holding ${held}: tap a box` : 'Drag a letter, or tap it and then tap a box.'}</span>
    </div>
    <Split side={<div className="hd-parent"><Picture src={plantTallImg} w={260} h={440} alt="F1 tall pea plant (Tt)" maxHeight={300} background="#ecdbb8" /><Caption term="F1 parent: Tt">Tall, but it carries the hidden t.</Caption></div>}>
    <div className="hd-punnett" role="grid" aria-label="Punnett square for Tt crossed with Tt">
      <div className="hd-head hd-corner">egg ↓<br />pollen →</div>
      {colsG.map((g, c) => <div className="hd-head" key={`c${c}`}>{g}</div>)}
      {rowsG.map((rg, r) => <React.Fragment key={r}>
        <div className="hd-head">{rg}</div>
        {colsG.map((cg, c) => {
          const g = square.cells[r][c];
          return <div className="hd-cell" key={c} role="gridcell">
            {cellDone(r, c) && <><img src={phenotype(g) === 'tall' ? plantTallImg : plantDwarfImg} alt={`${phenotype(g)} pea plant`} /><span className="hd-cell-trait">{g}: {phenotype(g)}</span></>}
            <div className="hd-slots">
              {[0, 1].map((s) => { const id = `${r}${c}${s}`; return <button type="button" key={s} data-drop={id} aria-label={`Row ${rg}, column ${cg}, ${s === 0 ? 'egg' : 'pollen'} letter${fill[id] ? `: ${fill[id]}` : ''}`}
                className={`hd-slot ${fill[id] ? 'filled' : ''} ${bad === id ? 'bad' : ''} ${hot === id ? 'hot' : ''}`} onClick={() => place(id, held)}>{fill[id] || ''}</button>; })}
            </div>
          </div>;
        })}
      </React.Fragment>)}
    </div>
    </Split>
    <Row><span className="hd-stat"><b>{filled}</b> of 8 letters</span><Button ghost onClick={() => { setFill({}); setBad(null); setHeld(null); }}>Reset</Button></Row>
    {bad ? <Caption tone="warn" term="Check the headings">This box takes the {bm[2] === 0 ? 'egg letter from its row' : 'pollen letter from its column'}: {punnettSlotAllele(rowsG[bm[0]], colsG[bm[1]], bm[2])}.</Caption>
      : complete ? <Caption term="1 TT : 2 Tt : 1 tt">TT and Tt plants are tall; only tt is short. A single T is enough, so tall (T) is dominant and short (t) is recessive.</Caption>
        : <Caption term="Germ cells carry one copy">Each germ cell of a Tt plant carries either T or t.</Caption>}
  </>;
}

function CountStep() {
  const [n, setN] = useState(0);
  const [seed, setSeed] = useState(7);
  const field = useMemo(() => sampleOffspring('Tt', 'Tt', 40, seed), [seed]);
  const grown = field.slice(0, n);
  const f = fieldCounts(grown);
  return <>
    <Prompt kicker="Count">Grow the F2 seeds 10 at a time and count tall and short plants.</Prompt>
    <div className="hd-field" aria-label={`${f.grown} plants: ${f.tall} tall and ${f.short} short`}>
      {grown.length === 0 ? <span className="hd-field-empty">No plants yet. Press “Grow 10 plants”.</span>
        : grown.map((g, i) => { const tall = phenotype(g) === 'tall'; return <img key={i} src={tall ? plantTallImg : plantDwarfImg} alt={tall ? 'tall' : 'short'} className={tall ? '' : 'short'} />; })}
    </div>
    <Row>
      <Button onClick={() => setN((v) => Math.min(field.length, v + 10))} disabled={n >= field.length}>Grow 10 plants</Button>
      <Button ghost onClick={() => { setN(0); setSeed((s) => s + 1); }}>New field</Button>
    </Row>
    <Bars rows={[{ label: `Tall ${f.tall}`, percent: f.tallPercent }, { label: `Short ${f.short}`, percent: f.shortPercent }]} />
    {f.grown === 0 ? <Caption term="F2 generation">The F1 tall plants were self-pollinated to give these seeds.</Caption>
      : <Caption term={f.ratio ? `About ${f.ratio.toFixed(1)} tall : 1 short` : `${f.tall} tall, no short yet`}>
        {f.grown < 40 ? 'Keep growing. Larger counts get closer to 3 : 1.'
          : Math.abs(f.shortPercent - 25) <= 8 ? `${fmt(f.shortPercent)}% are short, close to one quarter. The shortness trait was hidden in the F1, not lost.`
            : `${fmt(f.shortPercent)}% are short. Small fields vary by chance; Mendel counted hundreds of plants and found about one quarter short.`}
      </Caption>}
  </>;
}

const SEED_TYPES = [
  { id: 'round, yellow', label: 'Round yellow', img: () => seedRYImg },
  { id: 'round, green', label: 'Round green', img: () => seedRGImg },
  { id: 'wrinkled, yellow', label: 'Wrinkled yellow', img: () => seedWYImg },
  { id: 'wrinkled, green', label: 'Wrinkled green', img: () => seedWGImg },
];
const seedImg = (p) => SEED_TYPES.find((s) => s.id === p).img();

function TwoTraitsStep() {
  const seeds = useMemo(() => {
    const cells = punnettSquare('RrYy', 'RrYy').cells.flat();
    const rng = createRng(12);
    const order = cells.map((g, i) => ({ g, i, k: rng() })).sort((a, b) => a.k - b.k);
    return order.map(({ g, i }) => ({ id: i, genotype: g, type: phenotype(g) }));
  }, []);
  const [sorted, setSorted] = useState({});
  const [held, setHeld] = useState(null);
  const [hot, setHot] = useState(null);
  const [miss, setMiss] = useState(null);
  const put = (seedId, bin) => {
    const s = seeds.find((x) => x.id === seedId);
    if (!s || !bin) return;
    if (s.type !== bin) { setMiss(s); return; }
    setMiss(null); setSorted((m) => ({ ...m, [seedId]: bin })); setHeld(null);
  };
  const counts = countPhenotypes(seeds.filter((s) => sorted[s.id]).map((s) => s.genotype));
  const left = seeds.filter((s) => !sorted[s.id]);
  const done = left.length === 0;
  const total = Object.values(NCERT_DIHYBRID_COUNTS).reduce((a, b) => a + b, 0);
  return <>
    <Prompt kicker="Try">These 16 F2 seeds come from RrYy × RrYy (Fig. 8.5). Drag each seed into its bin, or tap a seed and then a bin.</Prompt>
    <div className="hd-seeds" aria-label="Unsorted seeds">
      {left.length === 0 ? <span className="hd-stat">All seeds sorted.</span>
        : left.map((s) => <DragToken key={s.id} className="seed" label={`Seed ${s.genotype}`} selected={held === s.id} onSelect={() => setHeld(held === s.id ? null : s.id)} onDrop={(bin) => put(s.id, bin)} onHover={setHot}>
          <img src={seedImg(s.type)} alt="" draggable="false" />
        </DragToken>)}
    </div>
    <div className="hd-bins">
      {SEED_TYPES.map((t) => <button type="button" key={t.id} data-drop={t.id} className={`hd-bin ${hot === t.id ? 'hot' : ''}`} onClick={() => put(held, t.id)} aria-label={`${t.label} bin, ${counts[t.id] || 0} seeds`}>
        <span className="hd-bin-head"><img src={t.img()} alt="" />{t.label}</span>
        <span className="hd-bin-count">{counts[t.id] || 0}</span>
        <span className="hd-bin-seeds">{seeds.filter((s) => sorted[s.id] === t.id).map((s) => <img key={s.id} src={t.img()} alt="" />)}</span>
      </button>)}
    </div>
    {miss ? <Caption tone="warn" term="Look at both traits">That seed is {miss.type}. Check its shape and its colour.</Caption>
      : done ? <Caption term="9 : 3 : 3 : 1">Mendel counted {NCERT_DIHYBRID_COUNTS['round, yellow']} : {NCERT_DIHYBRID_COUNTS['round, green']} : {NCERT_DIHYBRID_COUNTS['wrinkled, yellow']} : {NCERT_DIHYBRID_COUNTS['wrinkled, green']} of {total} seeds. New mixes (round green, wrinkled yellow) show that shape and colour are inherited independently.</Caption>
        : <Caption term="Two traits">Round (R) is dominant over wrinkled (r). Yellow (Y) is dominant over green (y).</Caption>}
  </>;
}

/* ------------------------------------------------------------------ */
/* 8.2.3 How do these traits get expressed?                            */
/* ------------------------------------------------------------------ */

function ExpressionLesson() {
  return <StepLesson section="8.2.3 How do these traits get expressed?" title="How traits get expressed"
    steps={[{ id: 'gene', title: 'DNA, genes and proteins' }, { id: 'height', title: 'From gene to plant height' }, { id: 'pairs', title: 'Genes sit on chromosome pairs' }]}
    render={(step) => <>
      {step === 'gene' && <GeneStep />}
      {step === 'height' && <HeightStep />}
      {step === 'pairs' && <PairsStep />}
    </>} />;
}

function GeneStep() {
  const D = IMG.dna;
  const [view, setView] = useState(D.views[0].value);
  const v = D.views.find((x) => x.value === view);
  return <>
    <Prompt kicker="Explore">Tap a part to zoom in, from the cell down to a gene.</Prompt>
    <Segments value={view} onChange={setView} options={D.views.map((x) => ({ value: x.value, label: x.label }))} label="Level" />
    <Picture src={dnaImg} w={D.w} h={D.h} alt={D.alt} zoom={v.zoom} ring={v.ring} maxHeight={440} />
    <Caption term={v.term}>{v.text}</Caption>
  </>;
}

function HeightStep() {
  const [geno, setGeno] = useState('TT');
  const e = expressHeight(geno);
  const P = IMG.plants;
  const max = 100;
  return <>
    <Prompt kicker="Predict">Pick the two gene copies. The gene for an enzyme decides how much growth hormone the plant makes.</Prompt>
    <Segments value={geno} onChange={setGeno} options={[{ value: 'TT', label: 'TT' }, { value: 'Tt', label: 'Tt' }, { value: 'tt', label: 'tt' }]} label="Gene copies" />
    <Picture src={plantsImg} w={P.w} h={P.h} alt={P.alt} maxHeight={420} ring={e.trait === 'tall' ? P.tallRing : P.dwarfRing}>
      <g pointerEvents="none">
        <rect x={P.meter.x} y={P.meter.y} width={P.meter.w} height={P.meter.h} rx={10} fill="#fff" stroke="#1f2933" strokeWidth="3" />
        <rect x={P.meter.x + 6} y={P.meter.y + 6 + (P.meter.h - 12) * (1 - Math.min(1, e.hormone / max))} width={P.meter.w - 12} height={(P.meter.h - 12) * Math.min(1, e.hormone / max)} rx={6} fill="#2f8a5b" style={{ transition: 'all .4s ease' }} />
        <line x1={P.meter.x - 10} x2={P.meter.x + P.meter.w + 10} y1={P.meter.y + 6 + (P.meter.h - 12) * (1 - 40 / max)} y2={P.meter.y + 6 + (P.meter.h - 12) * (1 - 40 / max)} stroke="#c2412d" strokeWidth="4" strokeDasharray="10 6" />
        <text x={P.meter.x + P.meter.w / 2} y={P.meter.y - 16} textAnchor="middle" className="hd-mark-text">Hormone</text>
      </g>
    </Picture>
    <Bars rows={[{ label: 'Hormone', percent: Math.min(100, e.hormone), value: `${e.hormone} units` }]} />
    <Caption term={e.trait === 'tall' ? `${geno}: tall plant` : 'tt: short plant'}>
      {geno === 'TT' && 'Both copies make an efficient enzyme. Plenty of hormone is made, so the plant grows tall.'}
      {geno === 'Tt' && 'One efficient enzyme copy already makes enough hormone (above the red line), so the plant is tall. T is dominant.'}
      {geno === 'tt' && 'Both copies make a less efficient enzyme. Little hormone is made, so the plant stays short.'}
    </Caption>
  </>;
}

function PairsStep() {
  const K = IMG.karyotype;
  const [count, setCount] = useState(0);
  const shown = K.pairs.slice(0, count);
  const last = shown[shown.length - 1];
  return <>
    <Prompt kicker="Count">These are the chromosomes from one human cell, arranged by size. Count the pairs.</Prompt>
    <Picture src={karyotypeImg} w={K.w} h={K.h} alt={K.alt} maxHeight={460} ring={last ? last.ring : null}>
      {shown.map((p, i) => <Marker key={i} x={p.ring.cx} y={p.ring.cy - p.ring.ry - K.marker * 0.6} n={i + 1} r={K.marker} />)}
    </Picture>
    <Row>
      <Button onClick={() => setCount((c) => Math.min(K.pairs.length, c + 1))} disabled={count === K.pairs.length}>Count next pair</Button>
      <Button ghost onClick={() => setCount(K.pairs.length)} disabled={count === K.pairs.length}>Count all</Button>
      <Button ghost onClick={() => setCount(0)}>Reset</Button>
      <span className="hd-stat"><b>{count}</b> of {K.pairs.length} pairs</span>
    </Row>
    {count === K.pairs.length
      ? <Caption term="23 pairs, two copies of each">One copy of each chromosome comes from the mother and one from the father. A germ cell takes one chromosome from each pair, so it has a single set.</Caption>
      : <Caption term="Chromosomes">Each gene set is present as separate pieces of DNA called chromosomes.</Caption>}
  </>;
}

/* ------------------------------------------------------------------ */
/* 8.2.4 Sex determination                                             */
/* ------------------------------------------------------------------ */

function SexLesson() {
  return <StepLesson section="8.2.4 Sex determination" title="Sex determination"
    steps={[{ id: 'env', title: 'Temperature decides in some reptiles' }, { id: 'xy', title: 'Human sex chromosomes' }, { id: 'sperm', title: 'X sperm or Y sperm?' }]}
    render={(step) => <>
      {step === 'env' && <TurtleStep />}
      {step === 'xy' && <XYStep />}
      {step === 'sperm' && <SpermStep />}
    </>} />;
}

function TurtleStep() {
  const T = IMG.turtles;
  const [temp, setTemp] = useState(27);
  const female = turtleFemaleChance(temp);
  return <>
    <Prompt kicker="Try">In some reptiles, the temperature of the eggs decides the sex of the young. Change the nest temperature.</Prompt>
    <Picture src={turtlesImg} w={T.w} h={T.h} alt={T.alt} maxHeight={400} />
    <Slider label="Nest temperature" value={temp} min={24} max={34} step={0.5} onChange={setTemp} format={(v) => `${v.toFixed(1)} °C`} left="Cooler" right="Warmer" />
    <Bars rows={[{ label: 'Female', percent: 100 * female }, { label: 'Male', percent: 100 * (1 - female) }]} />
    <Caption term={female > 0.6 ? 'Mostly females' : female < 0.4 ? 'Mostly males' : 'About half and half'}>In many turtles, warmer nests give more females. Here sex is decided by the environment, not by genes. (Model values.)</Caption>
  </>;
}

function XYStep() {
  const K = IMG.karyotype;
  const [view, setView] = useState('all');
  const views = {
    all: { label: 'All 23 pairs', zoom: null, ring: null, term: '22 pairs + 1 pair', text: 'Most chromosomes come in matching pairs: 22 pairs. One pair, the sex chromosomes, is different.' },
    x: { label: 'X chromosome', zoom: K.xZoom, ring: K.xRing, term: 'X chromosome', text: 'A normal-sized chromosome. Women have a perfect pair: XX.' },
    y: { label: 'Y chromosome', zoom: K.xZoom, ring: K.yRing, term: 'Y chromosome', text: 'A short chromosome. Men have a mismatched pair: XY. This cell is from a man.' },
  };
  const v = views[view];
  return <>
    <Prompt kicker="Explore">Tap to zoom in on the sex chromosomes of this man’s cell.</Prompt>
    <Segments value={view} onChange={setView} options={Object.entries(views).map(([value, o]) => ({ value, label: o.label }))} label="Chromosomes" />
    <Picture src={karyotypeImg} w={K.w} h={K.h} alt={K.alt} zoom={v.zoom} ring={v.ring} maxHeight={440}>
      {view !== 'all' && <g pointerEvents="none">
        <text x={K.xRing.cx - 34} y={K.xRing.cy + 6} textAnchor="end" className="hd-mark-text" style={{ fontSize: 20, strokeWidth: 4 }}>X</text>
        <text x={K.yRing.cx + 24} y={K.yRing.cy + 6} className="hd-mark-text" style={{ fontSize: 20, strokeWidth: 4 }}>Y</text>
      </g>}
    </Picture>
    <Caption term={v.term}>{v.text}</Caption>
  </>;
}

function SpermStep() {
  const S = IMG.spermEgg;
  const homes = { X: S.xHome, Y: S.yHome };
  const [pos, setPos] = useState(homes);
  const [child, setChild] = useState(null);
  const [births, setBirths] = useState(null);
  const [seed, setSeed] = useState(3);
  const fertilise = (k) => { setChild(childFromGametes('X', k)); setPos({ ...homes, [k]: { x: S.egg.x, y: S.egg.y } }); };
  return <>
    <Prompt kicker="Try">The egg always carries X. Drag an X sperm or a Y sperm onto the egg (or press Enter on one).</Prompt>
    <Picture src={spermEggImg} w={S.w} h={S.h} alt={S.alt} maxHeight={440} ring={{ cx: S.egg.x, cy: S.egg.y, rx: S.egg.r, ry: S.egg.r }}>
      <text x={S.egg.x + 30} y={S.egg.y + 12} textAnchor="middle" className="hd-mark-text light" style={{ fontSize: 34 }}>Egg: X</text>
      {['X', 'Y'].map((k) => <SpermToken key={k} k={k} pos={pos[k]} home={homes[k]} egg={S.egg} onMove={(p) => setPos((o) => ({ ...o, [k]: p }))} onDrop={(ok) => (ok ? fertilise(k) : setPos((o) => ({ ...o, [k]: homes[k] })))} />)}
    </Picture>
    <Row>
      <Button ghost onClick={() => { setChild(null); setPos(homes); }}>Reset</Button>
      <Button onClick={() => { setBirths(simulateBirths(100, createRng(seed))); setSeed((s) => s + 1); }}>Show 100 births</Button>
    </Row>
    {births && <Bars rows={[{ label: `Girls ${births.girls}`, percent: births.girls }, { label: `Boys ${births.boys}`, percent: births.boys }]} />}
    {child ? <Caption term={child.sex === 'girl' ? 'XX: a girl' : 'XY: a boy'}>{child.sex === 'girl' ? 'The father gave an X chromosome, so the child is a girl.' : 'The father gave a Y chromosome, so the child is a boy.'} The sex of the child is decided by the father’s sperm.</Caption>
      : births ? <Caption term="About half and half">Half the sperm carry X and half carry Y, so about half the children are girls and half are boys.</Caption>
        : <Caption term="Mother XX, father XY">Every egg carries an X. Half the sperm carry X and half carry Y.</Caption>}
  </>;
}

function SpermToken({ k, pos, home, egg, onMove, onDrop }) {
  const { dragProps } = useDrag({
    onMove,
    onEnd: (p, moved) => { if (moved < 6) { onDrop(true); return; } onDrop(Math.hypot(p.x - egg.x, p.y - egg.y) < egg.r + 20); },
  });
  return <g className="hd-drag-handle" role="button" tabIndex={0} aria-label={`Sperm carrying ${k}. Press Enter to fertilise the egg`}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDrop(true); } }} {...dragProps}>
    <circle cx={pos.x} cy={pos.y} r="40" fill="#fff" stroke="#1f2933" strokeWidth="4" />
    <text x={pos.x} y={pos.y + 15} textAnchor="middle" className="hd-mark-text" style={{ fontSize: 42, stroke: 'none' }}>{k}</text>
    <text x={home.x} y={home.y + 78} textAnchor="middle" className="hd-mark-text light" pointerEvents="none" opacity={pos.x === home.x && pos.y === home.y ? 1 : 0.4}>{k} sperm</text>
  </g>;
}
