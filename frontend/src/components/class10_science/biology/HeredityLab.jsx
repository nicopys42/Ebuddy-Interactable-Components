import React, { useEffect, useMemo, useRef, useState } from 'react';
import '../physics/OpticsLabs.css';
import './HeredityLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import {
  BODY_GENES, CROSSES, NCERT_DIHYBRID_COUNTS, countDistinctDesigns, countPhenotypes, createRng,
  expectedPhenotypeFractions, expressHeight, generateClass, meanPairwiseDifference, phenotype, punnettSquare,
  runLineage, sampleOffspring, simulateBirths, tallyEarlobes, turtleFemaleChance, variationSpread,
} from './heredityModel.js';

const TOPIC_MODE = {
  'accumulation-of-variation': 'variation',
  heredity: 'mendel',
  'inherited-traits': 'earlobe',
  'rules-inheritance-traits': 'mendel',
  'expression-of-traits': 'expression',
  'sex-determination': 'sex',
};

const HEADINGS = {
  variation: { title: 'Variation building up over generations', lead: 'Grow one generation at a time. Compare one parent with two parents.', formula: 'Inherited differences + new copying errors' },
  earlobe: { title: 'Free and attached earlobes in a class', lead: 'Tap each ear to mark it free or attached. Read the class percentages.', formula: '% free = free ÷ counted × 100' },
  mendel: { title: 'Mendel’s pea plant crosses', lead: 'Drag pollen to cross the parents. Self-pollinate the F1 and count the F2.', formula: 'F2: 3 : 1 (one trait) · 9 : 3 : 3 : 1 (two traits)' },
  expression: { title: 'From gene to plant height', lead: 'Choose the two gene copies. Watch how much hormone the plant makes.', formula: 'Gene → enzyme → hormone → height' },
  sex: { title: 'How the sex of a child is decided', lead: 'Fertilise eggs one at a time or in batches. Watch the tally.', formula: 'XX × XY → 1 girl : 1 boy' },
};

const CHECKS = {
  variation: { question: 'In an asexual lineage, variation P is in half of the newest row and variation Q is in one-eighth. Which arose earlier?', choices: [{ value: 'p', label: 'P, the more widespread one' }, { value: 'q', label: 'Q, the rarer one' }, { value: 'same', label: 'Both arose at the same time' }], answer: 'p', explanation: 'A variation passes to every descendant. One that arose in an early generation has had more generations to spread, so it is found in more individuals.' },
  earlobe: { question: 'The lowest part of an ear joins the side of the head directly. Which type is it?', choices: [{ value: 'attached', label: 'Attached earlobe' }, { value: 'free', label: 'Free earlobe' }, { value: 'neither', label: 'Neither type' }], answer: 'attached', explanation: 'An attached earlobe is closely joined to the side of the head. A free earlobe hangs below the point where the ear joins the head.' },
  mendel: { question: 'In the F2 of a tall (TT) × short (tt) cross, about what fraction of plants are short?', choices: [{ value: 'none', label: 'None' }, { value: 'quarter', label: 'About one quarter' }, { value: 'half', label: 'About half' }], answer: 'quarter', explanation: 'Each F1 plant is Tt. Self-pollination gives TT, Tt, Tt and tt. Only tt is short, so one quarter of the F2 is short.' },
  expression: { question: 'Why is a Tt pea plant tall?', choices: [{ value: 'enough', label: 'One T copy makes enough working enzyme, so enough hormone' }, { value: 'switch', label: 'The t copy changes into T' }, { value: 'parent', label: 'The parent plant sends extra hormone' }], answer: 'enough', explanation: 'The T copy makes an efficient enzyme. It makes enough growth hormone for a tall plant, so T is dominant over t.' },
  sex: { question: 'Every child gets an X chromosome from the mother. What decides if the child is a girl or a boy?', choices: [{ value: 'father', label: 'Whether the father’s sperm carries X or Y' }, { value: 'mother', label: 'Which X the mother gives' }, { value: 'size', label: 'The size of the egg' }], answer: 'father', explanation: 'The mother always gives X. A child who gets X from the father is a girl (XX). A child who gets Y from the father is a boy (XY).' },
};

export default function HeredityLab({ topicId, onSimulationActivity }) {
  const mode = TOPIC_MODE[topicId] || 'mendel';
  const heading = HEADINGS[mode];
  const reduced = useReducedMotion();
  return (
    <section className="optics-lab hd-lab" aria-label={heading.title}>
      <div className="optics-lab-heading">
        <div><span className="optics-eyebrow">CLASS 10 · HEREDITY</span><h2>{heading.title}</h2><p>{heading.lead}</p></div>
        <span className="optics-formula">{heading.formula}</span>
      </div>
      {mode === 'variation' && <VariationMode reduced={reduced} />}
      {mode === 'earlobe' && <EarlobeMode />}
      {mode === 'mendel' && <MendelMode reduced={reduced} />}
      {mode === 'expression' && <ExpressionMode reduced={reduced} />}
      {mode === 'sex' && <SexMode reduced={reduced} />}
      <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[mode]} />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && Boolean(window.matchMedia?.(query).matches));
  useEffect(() => {
    const list = typeof window !== 'undefined' ? window.matchMedia?.(query) : null;
    if (!list) return undefined;
    const update = () => setReduced(list.matches);
    list.addEventListener?.('change', update);
    return () => list.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

/** Seconds since `key` last changed, ticking with requestAnimationFrame while active. */
function useClock(active, key) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    setTime(0);
    if (!active) return undefined;
    let frame;
    const start = performance.now();
    const loop = (now) => { setTime((now - start) / 1000); frame = requestAnimationFrame(loop); };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [active, key]);
  return time;
}

function RangeControl({ label, value, unit, min, max, step = 1, onChange }) {
  return <label>{label}<output>{value}{unit ? ` ${unit}` : ''}</output><input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}
function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }
function Toggle({ active, onClick, children, disabled }) {
  return <button type="button" className={active ? 'active' : ''} aria-pressed={active} onClick={onClick} disabled={disabled}>{children}</button>;
}

function svgPoint(svg, event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX; point.y = event.clientY;
  return point.matrixTransform(svg.getScreenCTM().inverse());
}

/* ------------------------------------------------------------------ */
/* 8.1 Accumulation of variation                                       */
/* ------------------------------------------------------------------ */

const BUG_COLOURS = ['#56856b', '#bd752b', '#287f88', '#8a5a8c'];

function Bug({ x, y, genes, ring, fresh }) {
  const [colour, spots, antenna, size, legs] = genes.map((gene) => gene.value);
  const body = [11, 13.5, 16][size];
  const feeler = [5, 9, 13][antenna];
  const leg = [4, 7, 10][legs];
  const headY = -body - 5;
  return <g transform={`translate(${x} ${y})`}><g className={fresh ? 'hd-pop' : undefined}>
    {ring && <circle r="25" cy="-6" fill="#fbf1e3" stroke="#bd752b" strokeWidth="2.5" />}
    {[-0.5, 0, 0.5].map((k) => <g key={k} stroke="#4c5559" strokeWidth="1.6">
      <line x1={-body * 0.62} y1={k * body} x2={-body * 0.62 - leg} y2={k * body + 3} />
      <line x1={body * 0.62} y1={k * body} x2={body * 0.62 + leg} y2={k * body + 3} />
    </g>)}
    <line x1="-2" y1={headY - 3} x2={-4 - feeler * 0.5} y2={headY - 3 - feeler} stroke="#4c5559" strokeWidth="1.6" />
    <line x1="2" y1={headY - 3} x2={4 + feeler * 0.5} y2={headY - 3 - feeler} stroke="#4c5559" strokeWidth="1.6" />
    <circle cy={headY} r="5" fill="#3f4a50" />
    <ellipse rx={body * 0.68} ry={body} fill={BUG_COLOURS[colour]} stroke="#29343b" strokeWidth="1.2" />
    {Array.from({ length: spots }, (_, i) => <circle key={i} cy={-body * 0.45 + i * body * 0.45} r="2.6" fill="#fffefa" />)}
  </g></g>;
}

function VariationMode({ reduced }) {
  const [reproduction, setReproduction] = useState('asexual');
  const [errorPct, setErrorPct] = useState(3);
  const [seed, setSeed] = useState(1);
  const [shown, setShown] = useState(1);
  const [highlight, setHighlight] = useState(0);
  const rows = useMemo(() => runLineage({ reproduction, errorRate: errorPct / 100, seed }), [reproduction, errorPct, seed]);
  const total = rows.length;
  const visible = rows.slice(0, shown);
  const newest = visible[visible.length - 1];
  const spreads = variationSpread(newest);
  const selected = spreads[Math.min(highlight, spreads.length - 1)];
  const distinct = countDistinctDesigns(newest);
  const spacing = total === 5 ? 82 : 104;
  const rowY = (r) => 52 + r * spacing;
  const rowX = (count, i) => 100 + (i + 0.5) * (730 / count);
  const sexual = reproduction === 'sexual';

  function choose(next) { setReproduction(next); setShown(1); setHighlight(0); }
  const description = `${sexual ? 'Sexual' : 'Asexual'} reproduction, generation ${shown - 1} of ${total - 1}: ${newest.length} individuals with ${distinct} different body designs.${selected ? ` Ringed: a ${selected.gene} variation from generation ${selected.gen}, in ${Math.round(selected.fraction * 100)}% of the newest row.` : ''}`;

  return <>
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={description}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        {visible.map((row, r) => <g key={`row-${r}`}>
          <text x="16" y={rowY(r) + 4} className="lab-label muted">Gen {r}</text>
          {r > 0 && row.map((child, i) => child.parents.map((p) => <line key={`${i}-${p}`} x1={rowX(visible[r - 1].length, p)} y1={rowY(r - 1) + 16} x2={rowX(row.length, i)} y2={rowY(r) - 32} stroke="#b9b2a2" strokeWidth="1.4" className={r === shown - 1 && !reduced ? 'hd-fade' : undefined} />))}
        </g>)}
        {visible.map((row, r) => row.map((individual, i) => <Bug key={`${seed}-${reproduction}-${r}-${i}`} x={rowX(row.length, i)} y={rowY(r)} genes={individual.genes} fresh={r === shown - 1 && r > 0 && !reduced} ring={Boolean(selected) && individual.genes.some((gene) => gene.origin === selected.origin)} />))}
        {shown < total && <text x="465" y={rowY(shown) - 6} textAnchor="middle" className="lab-label muted">Press “Next generation” to reproduce</text>}
      </svg>
    </div>
    <div className="circuit-parts hd-parts">
      <Toggle active={!sexual} onClick={() => choose('asexual')}>Asexual · one parent</Toggle>
      <Toggle active={sexual} onClick={() => choose('sexual')}>Sexual · two parents</Toggle>
      <button type="button" disabled={shown >= total} onClick={() => setShown((value) => Math.min(total, value + 1))}>Next generation</button>
      <button type="button" disabled={shown >= total} onClick={() => setShown(total)}>Grow all</button>
      <button type="button" onClick={() => { setSeed((value) => value + 1); setShown(1); setHighlight(0); }}>New run</button>
    </div>
    <div className="optics-controls">
      <RangeControl label="DNA copying errors per gene" value={errorPct} unit="%" min={0} max={10} onChange={setErrorPct} />
      <label>Ring a new variation<select value={highlight} onChange={(event) => setHighlight(Number(event.target.value))} disabled={!spreads.length}>
        {spreads.length ? spreads.slice(0, 6).map((spread, index) => <option key={spread.origin} value={index}>{spread.gene} · from gen {spread.gen} · {Math.round(spread.fraction * 100)}%</option>) : <option value={0}>No new variation yet</option>}
      </select></label>
    </div>
    <div className="optics-results">
      <Result label="How offspring form" value={sexual ? 'Genes from two parents' : 'Each parent divides into two'} />
      <Result label="Generation" value={`${shown - 1} of ${total - 1}`} />
      <Result label="Individuals in newest row" value={newest.length} />
      <Result label="Different body designs" value={`${distinct} of ${newest.length}`} />
      <Result label="Average differences between two" value={`${meanPairwiseDifference(newest).toFixed(1)} of ${BODY_GENES.length} features`} />
    </div>
    <p className="optics-explanation">{sexual
      ? 'Each child mixes the genes of two different parents and adds a few copying errors. New combinations appear in every generation, so variation is much greater.'
      : errorPct === 0 ? 'With no copying errors, every bacterium is an exact copy of the first one. There is no variation.' : 'Each copy keeps its parent’s differences and may add a new one. Variations from early generations are carried by more descendants.'}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* 8.2.1 Earlobes                                                      */
/* ------------------------------------------------------------------ */

function Ear({ x, y, type }) {
  const a = x - 30;
  const free = `M${a} ${y - 40} C${x + 5} ${y - 66} ${x + 32} ${y - 52} ${x + 28} ${y - 15} C${x + 26} ${y + 8} ${x + 16} ${y + 18} ${x + 14} ${y + 30} C${x + 12} ${y + 48} ${x - 12} ${y + 50} ${x - 17} ${y + 34} C${x - 20} ${y + 27} ${x - 24} ${y + 24} ${a} ${y + 24} Z`;
  const attached = `M${a} ${y - 40} C${x + 5} ${y - 66} ${x + 32} ${y - 52} ${x + 28} ${y - 15} C${x + 26} ${y + 8} ${x + 16} ${y + 18} ${x + 8} ${y + 26} C${x} ${y + 32} ${x - 18} ${y + 38} ${a} ${y + 44} Z`;
  return <g>
    <path d={`M${x - 54} ${y - 62} H${a} V${y + 40} Q${a - 6} ${y + 48} ${x - 54} ${y + 48} Z`} fill="#e9cfb4" />
    <line x1={a} y1={y - 62} x2={a} y2={y + 44} stroke="#b88f6c" strokeWidth="1.5" />
    <path d={type === 'free' ? free : attached} fill="#efd6bd" stroke="#9b6843" strokeWidth="2" />
    <path d={`M${x - 16} ${y - 32} C${x + 2} ${y - 48} ${x + 20} ${y - 34} ${x + 16} ${y - 10} C${x + 14} ${y + 4} ${x + 4} ${y + 8} ${x - 2} ${y + 14}`} fill="none" stroke="#b07f58" strokeWidth="1.6" />
  </g>;
}

function EarlobeMode() {
  const [seed, setSeed] = useState(1);
  const [marks, setMarks] = useState({});
  const [checking, setChecking] = useState(false);
  const students = useMemo(() => generateClass(24, seed), [seed]);
  const tally = tallyEarlobes(marks);
  const mistakes = Object.entries(marks).filter(([index, mark]) => students[index] !== mark).length;
  const cycle = (index) => setMarks((current) => {
    const next = { ...current };
    const order = [undefined, 'free', 'attached'];
    const value = order[(order.indexOf(current[index]) + 1) % order.length];
    if (value) next[index] = value; else delete next[index];
    return next;
  });

  return <>
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="group" aria-label={`Ears of 24 students. ${tally.counted} marked: ${tally.free} free, ${tally.attached} attached.`}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        {students.map((type, index) => {
          const col = index % 8; const row = Math.floor(index / 8);
          const x = 62 + col * 103; const y = 78 + row * 130;
          const mark = marks[index];
          const right = mark === type;
          return <g key={`${seed}-${index}`} className="hd-ear" role="button" tabIndex={0}
            aria-label={`Student ${index + 1}: ${mark ? `marked ${mark}` : 'not marked'}${checking && mark ? (right ? ', correct' : ', wrong') : ''}. Press to change.`}
            onClick={() => cycle(index)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); cycle(index); } }}>
            <rect className="hd-ear-cell" x={x - 58} y={y - 70} width="99" height="126" rx="8" fill={mark ? '#fffefa' : '#f6f4ed'} stroke={mark ? '#789b83' : '#dcd8cd'} strokeWidth="1.5" />
            <Ear x={x} y={y - 10} type={type} />
            <text x={x - 8} y={y + 52} textAnchor="middle" className={`lab-label ${mark ? '' : 'muted'}`}>{mark ? (mark === 'free' ? 'Free' : 'Attached') : 'Tap'}</text>
            {checking && mark && <text x={x + 30} y={y - 50} textAnchor="middle" className="hd-verdict" fill={right ? '#385f4b' : '#a4473d'}>{right ? '✓' : '✗'}</text>}
          </g>;
        })}
      </svg>
    </div>
    <div className="hd-tally" aria-hidden="true">
      <span style={{ width: `${tally.freePercent}%` }} className="hd-tally-free">{tally.free ? `Free ${tally.freePercent.toFixed(0)}%` : ''}</span>
      <span style={{ width: `${tally.attachedPercent}%` }} className="hd-tally-attached">{tally.attached ? `Attached ${tally.attachedPercent.toFixed(0)}%` : ''}</span>
    </div>
    <div className="circuit-parts hd-parts">
      <Toggle active={checking} onClick={() => setChecking((value) => !value)}>Check my sorting</Toggle>
      <button type="button" onClick={() => setMarks({})}>Clear marks</button>
      <button type="button" onClick={() => { setSeed((value) => value + 1); setMarks({}); }}>New class</button>
    </div>
    <div className="optics-results">
      <Result label="Students counted" value={`${tally.counted} of 24`} />
      <Result label="Free earlobes" value={`${tally.free} · ${tally.freePercent.toFixed(1)}%`} />
      <Result label="Attached earlobes" value={`${tally.attached} · ${tally.attachedPercent.toFixed(1)}%`} />
      <Result label="Sorting mistakes" value={checking ? `${mistakes}` : 'Press “Check my sorting”'} />
    </div>
    <p className="optics-explanation">A free earlobe hangs below the point where the ear joins the head. An attached earlobe is joined to the side of the head. Both are variants found in human populations. In your own class, also find out your parents’ earlobe types.</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* 8.2.2 Mendel                                                        */
/* ------------------------------------------------------------------ */

const SEED_YELLOW = '#e2b93b';
const SEED_GREEN = '#86a957';

function Seed({ x, y, r = 10, round, yellow }) {
  const fill = yellow ? SEED_YELLOW : SEED_GREEN;
  if (round) return <circle cx={x} cy={y} r={r} fill={fill} stroke="#5e5a3c" strokeWidth="1.2" />;
  const points = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    const radius = i % 2 ? r * 0.8 : r;
    return `${(x + Math.cos(angle) * radius).toFixed(1)},${(y + Math.sin(angle) * radius).toFixed(1)}`;
  }).join(' ');
  return <polygon points={points} fill={fill} stroke="#5e5a3c" strokeWidth="1.2" strokeLinejoin="round" />;
}

function seedLook(pheno) { return { round: pheno.startsWith('round'), yellow: pheno.endsWith('yellow') }; }

function PeaPlant({ x, ground, height, flower = true, scale = 1 }) {
  const top = ground - height;
  const leaves = [];
  for (let y = ground - 22 * scale; y > top + 16 * scale; y -= 28 * scale) leaves.push(y);
  return <g>
    <line x1={x} y1={ground} x2={x} y2={top} stroke="#4f7a4f" strokeWidth={3 * scale} strokeLinecap="round" />
    {leaves.map((y, i) => <ellipse key={y} cx={x + (i % 2 ? -9 : 9) * scale} cy={y} rx={9 * scale} ry={4.5 * scale} fill="#7ea76c" transform={`rotate(${i % 2 ? 25 : -25} ${x + (i % 2 ? -9 : 9) * scale} ${y})`} />)}
    {flower && <g>
      <ellipse cx={x - 7 * scale} cy={top - 4 * scale} rx={8 * scale} ry={6 * scale} fill="#fffefa" stroke="#9a8fae" />
      <ellipse cx={x + 7 * scale} cy={top - 4 * scale} rx={8 * scale} ry={6 * scale} fill="#fffefa" stroke="#9a8fae" />
    </g>}
  </g>;
}

function MendelMode({ reduced }) {
  const [cross, setCross] = useState('mono');
  const [stage, setStage] = useState(0);
  const [n, setN] = useState(100);
  const [seed, setSeed] = useState(1);
  const [filled, setFilled] = useState(0);
  const [pollen, setPollen] = useState(null);
  const [grown, setGrown] = useState(0);
  const svgRef = useRef(null);
  const grownRef = useRef(0);
  const seedRef = useRef(seed);
  const mono = cross === 'mono';
  const { parentA, parentB, order } = CROSSES[cross];
  const f1 = punnettSquare(parentA, parentB).cells[0][0];
  const square = useMemo(() => punnettSquare(f1, f1), [f1]);
  const cellCount = square.rows.length * square.cols.length;
  const offspring = useMemo(() => sampleOffspring(f1, f1, n, seed * 101 + (mono ? 0 : 7)), [f1, n, seed, mono]);
  const counts = useMemo(() => countPhenotypes(offspring.slice(0, grown)), [offspring, grown]);
  const expected = useMemo(() => expectedPhenotypeFractions(f1, f1), [f1]);

  const anther = mono ? { x: 88, y: 52 } : { x: 88, y: 82 };
  const stigmaB = mono ? { x: 220, y: 136 } : { x: 220, y: 82 };
  const pollenAt = pollen || anther;

  useEffect(() => {
    if (stage < 2) { setFilled(0); return undefined; }
    if (reduced) { setFilled(cellCount); return undefined; }
    setFilled(0);
    let count = 0;
    const timer = setInterval(() => { count += 1; setFilled(count); if (count >= cellCount) clearInterval(timer); }, mono ? 420 : 150);
    return () => clearInterval(timer);
  }, [stage, cellCount, reduced, mono]);

  useEffect(() => {
    if (stage < 2) { grownRef.current = 0; setGrown(0); return undefined; }
    const from = seedRef.current !== seed ? 0 : Math.min(grownRef.current, n);
    seedRef.current = seed;
    if (reduced) { grownRef.current = n; setGrown(n); return undefined; }
    let frame;
    const start = performance.now();
    const loop = (now) => {
      const k = Math.min(1, (now - start) / 1600);
      const value = Math.round(from + (n - from) * k);
      grownRef.current = value; setGrown(value);
      if (k < 1) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [stage, n, seed, reduced]);

  function chooseCross(next) { setCross(next); setStage(0); setPollen(null); }
  function onPointerDown(event) { if (stage > 0) return; event.currentTarget.setPointerCapture?.(event.pointerId); setPollen(svgPoint(svgRef.current, event)); }
  function onPointerMove(event) { if (!pollen || stage > 0) return; const p = svgPoint(svgRef.current, event); setPollen({ x: p.x, y: p.y }); }
  function onPointerUp() {
    if (!pollen) return;
    if (Math.hypot(pollen.x - stigmaB.x, pollen.y - stigmaB.y) < 34) setStage(1);
    setPollen(null);
  }

  const shownIcons = Math.min(grown, 120);
  const pheno = (g) => phenotype(g);
  const ratioText = (() => {
    if (grown === 0) return '—';
    if (mono) return counts.short ? `${((counts.tall || 0) / counts.short).toFixed(2)} : 1` : `${counts.tall || 0} : 0`;
    const base = counts['wrinkled, green'];
    return base ? order.map((key) => ((counts[key] || 0) / base).toFixed(1)).join(' : ') : order.map((key) => counts[key] || 0).join(' : ');
  })();
  const parentLabel = (g) => `${g} · ${phenotype(g)}`;
  const description = stage === 0 ? `Parents ${parentLabel(parentA)} and ${parentLabel(parentB)}. Drag pollen to cross them.` : stage === 1 ? `F1 are all ${f1}, ${phenotype(f1)}.` : `F2 of ${grown} plants: ${order.map((key) => `${counts[key] || 0} ${key}`).join(', ')}.`;
  const cell = mono ? 62 : 44;
  const gridX = mono ? 392 : 360;
  const gridY = mono ? 110 : 86;
  const cellFill = { tall: '#dfeadf', short: '#f3e2cf', 'round, yellow': '#f5e8b8', 'round, green': '#dde9cf', 'wrinkled, yellow': '#f3d9b3', 'wrinkled, green': '#e4e1d6' };

  return <>
    <div className="optics-diagram-wrap">
      <svg ref={svgRef} viewBox="0 0 840 410" role="img" aria-label={description}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <text x="14" y="30" className="lab-label">P</text>
        {mono ? <>
          <PeaPlant x={80} ground={200} height={140} />
          <PeaPlant x={220} ground={200} height={56} />
        </> : <>
          <PeaPlant x={80} ground={200} height={110} /><Seed x={112} y={188} round yellow={false} />
          <PeaPlant x={220} ground={200} height={110} /><Seed x={252} y={188} round={false} yellow />
        </>}
        <text x="80" y="224" textAnchor="middle" className="lab-label">{parentA}</text>
        <text x="220" y="224" textAnchor="middle" className="lab-label">{parentB}</text>
        <text x="80" y="241" textAnchor="middle" className="lab-label muted">{phenotype(parentA)}</text>
        <text x="220" y="241" textAnchor="middle" className="lab-label muted">{phenotype(parentB)}</text>
        <circle cx={stigmaB.x} cy={stigmaB.y} r={stage === 0 ? 14 : 6} fill="none" stroke="#287f88" strokeWidth="2" strokeDasharray={stage === 0 ? '4 3' : undefined} className={stage === 0 && !reduced ? 'hd-pulse' : undefined} />
        <circle cx={stigmaB.x} cy={stigmaB.y} r="3.5" fill="#56856b" />
        {stage === 0 && <>
          <line x1={anther.x} y1={anther.y} x2={stigmaB.x} y2={stigmaB.y} stroke="#bd752b" strokeDasharray="3 6" strokeWidth="1.5" />
          <circle cx={pollenAt.x} cy={pollenAt.y} r="9" fill="#e7b730" stroke="#96581f" strokeWidth="2" className="hd-drag" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => setPollen(null)} aria-hidden="true" />
          <text x={150} y={stigmaB.y < 100 ? 40 : 110} textAnchor="middle" className="lab-label muted">drag pollen →</text>
        </>}
        <line x1="20" y1="258" x2="290" y2="258" stroke="#d6d2c8" />
        <text x="14" y="282" className="lab-label">F1</text>
        {stage >= 1 ? <g className={reduced ? undefined : 'hd-pop'}>
          {[85, 150, 215].map((x) => (mono ? <PeaPlant key={x} x={x} ground={372} height={78} scale={0.8} /> : <Seed key={x} x={x} y={338} r={14} round yellow />))}
          <text x="150" y="396" textAnchor="middle" className="lab-label">{`All ${f1} · ${phenotype(f1)}`}</text>
        </g> : <text x="150" y="335" textAnchor="middle" className="lab-label muted">F1 appears after the cross</text>}

        <line x1="305" y1="20" x2="305" y2="392" stroke="#d6d2c8" />
        <text x="440" y="34" textAnchor="middle" className="lab-label">F1 × F1 (self-pollination)</text>
        {stage >= 1 && <>
          {square.cols.map((g, c) => <text key={`c${g}`} x={gridX + c * cell + cell / 2} y={gridY - 10} textAnchor="middle" className="lab-label hd-gamete">{g}</text>)}
          {square.rows.map((g, r) => <text key={`r${g}`} x={gridX - 8} y={gridY + r * cell + cell / 2 + 5} textAnchor="end" className="lab-label hd-gamete">{g}</text>)}
        </>}
        {square.cells.map((row, r) => row.map((g, c) => {
          const index = r * square.cols.length + c;
          const on = stage >= 2 && index < filled;
          return <g key={`${r}-${c}`}>
            <rect x={gridX + c * cell} y={gridY + r * cell} width={cell} height={cell} fill={on ? cellFill[pheno(g)] : '#f6f4ed'} stroke="#c9c4b7" />
            {on && <text x={gridX + c * cell + cell / 2} y={gridY + r * cell + cell / 2 + 5} textAnchor="middle" className="lab-label hd-cell">{g}</text>}
          </g>;
        }))}
        {mono
          ? <text x="454" y="270" textAnchor="middle" className="lab-label muted">{stage >= 2 ? 'TT, Tt → tall · tt → short' : 'Squares fill after self-pollination'}</text>
          : order.map((key, i) => <g key={key} transform={`translate(${330 + (i % 2) * 120} ${290 + Math.floor(i / 2) * 22})`}>
            <rect width="14" height="14" y="-11" fill={cellFill[key]} stroke="#c9c4b7" /><text x="20" className="lab-label muted">{key}</text>
          </g>)}
        {mono && stage >= 2 && <text x="454" y="292" textAnchor="middle" className="lab-label muted">Genotypes 1 TT : 2 Tt : 1 tt</text>}

        <line x1="572" y1="20" x2="572" y2="392" stroke="#d6d2c8" />
        <text x="700" y="34" textAnchor="middle" className="lab-label">F2 field</text>
        {stage >= 2 ? <>
          {offspring.slice(0, shownIcons).map((g, i) => {
            const x = 592 + (i % 12) * 19; const y = 56 + Math.floor(i / 12) * 18;
            const p = pheno(g);
            if (mono) return <line key={i} x1={x} y1={y + 8} x2={x} y2={p === 'tall' ? y - 8 : y + 2} stroke={p === 'tall' ? '#4f7a4f' : '#bd752b'} strokeWidth="3" strokeLinecap="round" />;
            return <Seed key={i} x={x} y={y} r={6.5} {...seedLook(p)} />;
          })}
          <text x="700" y="250" textAnchor="middle" className="lab-label muted">{grown > 120 ? `showing 120 of ${grown} grown` : `${grown} grown`}</text>
          {order.map((key, i) => {
            const count = counts[key] || 0; const fraction = grown ? count / grown : 0;
            const y = 270 + i * (mono ? 50 : 32);
            return <g key={key}>
              <text x="586" y={y} className="lab-label hd-small">{key}</text>
              <text x="826" y={y} textAnchor="end" className="lab-label hd-small">{count} · {(fraction * 100).toFixed(1)}%</text>
              <rect x="586" y={y + 5} width="240" height="9" rx="2" fill="#e4e0d5" />
              <rect x="586" y={y + 5} width={240 * fraction} height="9" rx="2" fill={mono ? (key === 'tall' ? '#56856b' : '#bd752b') : (key.endsWith('yellow') ? SEED_YELLOW : SEED_GREEN)} />
              <line x1={586 + 240 * expected[key]} x2={586 + 240 * expected[key]} y1={y + 1} y2={y + 18} stroke="#29343b" strokeWidth="2" />
            </g>;
          })}
        </> : <text x="700" y="200" textAnchor="middle" className="lab-label muted">F2 grows here</text>}
      </svg>
    </div>
    <div className="circuit-parts hd-parts">
      <Toggle active={mono} onClick={() => chooseCross('mono')}>One trait · plant height</Toggle>
      <Toggle active={!mono} onClick={() => chooseCross('di')}>Two traits · seed shape and colour</Toggle>
      <button type="button" disabled={stage > 0} onClick={() => setStage(1)}>Transfer pollen</button>
      <button type="button" disabled={stage !== 1} onClick={() => setStage(2)}>Self-pollinate F1</button>
      <button type="button" disabled={stage < 2} onClick={() => setSeed((value) => value + 1)}>Grow a new F2</button>
    </div>
    {stage >= 2 && <div className="optics-controls">
      <RangeControl label="F2 plants grown" value={n} min={4} max={1000} onChange={setN} />
    </div>}
    <div className="optics-results">
      <Result label="Parents (P)" value={`${parentA} × ${parentB}`} />
      <Result label="F1" value={stage >= 1 ? `all ${f1} · ${phenotype(f1)}` : 'not crossed yet'} />
      <Result label={mono ? 'F2 tall : short' : 'F2 ratio (order as in Fig. 8.5)'} value={stage >= 2 ? ratioText : '—'} />
      <Result label="Expected" value={mono ? '3 : 1' : '9 : 3 : 3 : 1'} />
      {!mono && <Result label="Mendel’s count (Fig. 8.5)" value={order.map((key) => NCERT_DIHYBRID_COUNTS[key]).join(' : ')} />}
    </div>
    <p className="optics-explanation">{mono
      ? stage === 0 ? 'Tall (TT) and short (tt) plants each carry two copies of the height factor. Cross them to see the F1.'
        : stage === 1 ? 'All F1 plants are tall. There are no medium-height plants. Only the tall trait is seen, but each F1 plant is Tt.'
          : 'One quarter of the F2 is short, so the short trait was carried by the F1. T is dominant and t is recessive. Grow more plants and the ratio comes closer to 3 : 1.'
      : stage === 0 ? 'A round, green (RRyy) parent is crossed with a wrinkled, yellow (rrYY) parent.'
        : stage === 1 ? 'All F1 seeds are round and yellow. Round and yellow are the dominant traits.'
          : 'New combinations appear: round green and wrinkled yellow seeds. Seed shape and seed colour are inherited independently.'}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* 8.2.3 Expression                                                    */
/* ------------------------------------------------------------------ */

function Enzyme({ x, y, works }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={works ? 'M0 0 L16 -10 A19 19 0 1 0 16 10 Z' : 'M0 0 L10 -16 A19 19 0 1 0 18 6 Z'} transform={works ? undefined : 'rotate(18)'} fill={works ? '#56856b' : '#a7a49a'} stroke="#29343b" strokeWidth="1.2" />
    {!works && <path d="M-12 -8 l6 6 m0 -6 l-6 6" stroke="#a4473d" strokeWidth="2" />}
  </g>;
}

function ExpressionMode({ reduced }) {
  const [genotype, setGenotype] = useState('TT');
  const [run, setRun] = useState(0);
  const result = expressHeight(genotype);
  const time = useClock(!reduced, `${genotype}-${run}`);
  const progress = reduced ? 1 : Math.min(1, time / 2.6);
  const eased = 1 - (1 - progress) ** 3;
  const height = 30 + 240 * result.growth * eased;
  const ground = 360;
  const particles = Math.round(result.hormone / 5);
  const alleles = genotype.split('');
  const pathPoint = (k) => {
    const x0 = 380; const y0 = 196; const x1 = 696; const y1 = ground - Math.max(30, height * 0.7);
    const t = k; const mx = 520; const my = 120;
    return { x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, y: (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1 };
  };
  const description = `Gene copies ${genotype}: ${result.efficient} make a working enzyme. Hormone made ${result.hormone} units. The plant grows ${result.trait}.`;

  return <>
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={description}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <text x="115" y="48" textAnchor="middle" className="lab-label">Gene (DNA)</text>
        <text x="300" y="48" textAnchor="middle" className="lab-label">Enzyme</text>
        <text x="520" y="48" textAnchor="middle" className="lab-label">Growth hormone</text>
        <text x="720" y="48" textAnchor="middle" className="lab-label">Plant height</text>
        {alleles.map((allele, i) => {
          const x = 72 + i * 88; const y = 166 + (i ? 70 : 0);
          return <g key={i}>
            <rect x={x - 13} y="80" width="26" height="250" rx="13" fill="#d9d3c4" stroke="#8b8475" />
            <rect x={x - 13} y={i ? 230 : 160} width="26" height="30" fill={allele === 'T' ? '#56856b' : '#bd752b'} />
            <text x={x + 22} y={i ? 251 : 181} className="lab-label hd-allele">{allele}</text>
            <text x={x} y="352" textAnchor="middle" className="lab-label muted">{i ? 'from father' : 'from mother'}</text>
            <line x1={x + 40} y1={y + 9} x2="262" y2={y + 9} stroke="#8b8475" strokeWidth="2" markerEnd="url(#hd-arrow)" />
            <Enzyme x={290} y={y + 9} works={allele === 'T'} />
            <text x="320" y={y + 14} className="lab-label hd-small">{allele === 'T' ? 'works well' : 'works poorly'}</text>
          </g>;
        })}
        <defs><marker id="hd-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#8b8475" /></marker></defs>
        <path d={`M380 196 Q520 120 696 ${ground - Math.max(30, height * 0.7)}`} fill="none" stroke="#c9dcdc" strokeWidth="14" strokeLinecap="round" />
        {Array.from({ length: particles }, (_, i) => {
          const k = reduced ? (i + 0.5) / particles : ((time * 0.35 + i / particles) % 1);
          const p = pathPoint(k);
          return <circle key={i} cx={p.x} cy={p.y} r="4.5" fill="#287f88" />;
        })}
        <text x="520" y="160" textAnchor="middle" className="lab-label muted">{result.hormone} units made</text>
        <line x1="620" y1={ground} x2="830" y2={ground} stroke="#8b7760" strokeWidth="3" />
        <PeaPlant x={700} ground={ground} height={height} />
        <line x1="790" y1={ground} x2="790" y2="70" stroke="#8b8475" strokeWidth="1.5" />
        {[0, 1, 2, 3, 4, 5].map((k) => <line key={k} x1="784" x2="796" y1={ground - k * 56} y2={ground - k * 56} stroke="#8b8475" />)}
        <text x="700" y={Math.max(70, ground - height - 18)} textAnchor="middle" className="lab-label">{progress >= 1 ? result.trait : 'growing…'}</text>
      </svg>
    </div>
    <div className="circuit-parts hd-parts">
      {['TT', 'Tt', 'tt'].map((g) => <Toggle key={g} active={genotype === g} onClick={() => setGenotype(g)}>{g}</Toggle>)}
      <button type="button" onClick={() => setRun((value) => value + 1)}>Grow again</button>
    </div>
    <div className="optics-results">
      <Result label="Gene copies" value={genotype} />
      <Result label="Copies making a working enzyme" value={`${result.efficient} of 2`} />
      <Result label="Hormone made (model units)" value={`${result.hormone} · ${result.hormone >= 40 ? 'enough' : 'too little'}`} />
      <Result label="Plant" value={result.trait} />
    </div>
    <p className="optics-explanation">{genotype === 'TT'
      ? 'Both gene copies make an efficient enzyme. A lot of hormone is made, and the plant is tall.'
      : genotype === 'Tt' ? 'The altered t copy makes a less efficient enzyme. The T copy still makes enough hormone, so the plant is tall. T is dominant.'
        : 'Both copies make the less efficient enzyme. Little hormone is made, and the plant is short. Genes control traits through proteins.'}</p>
  </>;
}

/* ------------------------------------------------------------------ */
/* 8.2.4 Sex determination                                             */
/* ------------------------------------------------------------------ */

function ChromosomeTile({ x, y, letter, short }) {
  return <g>
    <rect x={x - 15} y={y - (short ? 22 : 30)} width="30" height={short ? 34 : 42} rx="7" fill={letter === 'Y' ? '#d9e8ea' : '#f1e1ec'} stroke={letter === 'Y' ? '#287f88' : '#8a5a8c'} strokeWidth="1.5" />
    <text x={x} y={y + 1} textAnchor="middle" className="hd-chromosome" fill={letter === 'Y' ? '#1f6870' : '#6e4471'}>{letter}</text>
  </g>;
}

function Sperm({ x, y, letter, wiggle = 0 }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M-12 0 C-20 ${-6 + wiggle} -26 ${6 - wiggle} -36 ${wiggle}`} fill="none" stroke="#667078" strokeWidth="2" />
    <ellipse rx="12" ry="9" fill={letter === 'Y' ? '#d9e8ea' : '#f1e1ec'} stroke={letter === 'Y' ? '#287f88' : '#8a5a8c'} strokeWidth="1.5" />
    <text y="5" textAnchor="middle" className="lab-label hd-small">{letter}</text>
  </g>;
}

const POOL = [[230, 78, 'X'], [272, 104, 'Y'], [226, 132, 'Y'], [276, 160, 'X'], [232, 186, 'X'], [282, 52, 'Y']];

function SexMode({ reduced }) {
  const [species, setSpecies] = useState('human');
  const [tally, setTally] = useState({ girls: 0, boys: 0 });
  const [flight, setFlight] = useState(null);
  const [last, setLast] = useState(null);
  const [temperature, setTemperature] = useState(29);
  const rngRef = useRef(createRng(2026));
  const time = useClock(Boolean(flight) && !reduced, flight?.id);
  const progress = flight ? (reduced ? 1 : Math.min(1, time / 1.4)) : 0;

  useEffect(() => {
    if (!flight || progress < 1) return;
    setTally((current) => ({ girls: current.girls + (flight.letter === 'X' ? 1 : 0), boys: current.boys + (flight.letter === 'Y' ? 1 : 0) }));
    setLast(flight.letter === 'X' ? 'girl' : 'boy');
    setFlight(null);
  }, [flight, progress]);

  function fertiliseOne() {
    if (flight) return;
    const letter = rngRef.current() < 0.5 ? 'X' : 'Y';
    setLast(null);
    setFlight({ letter, id: Math.random() });
  }
  function batch(count) {
    const result = simulateBirths(count, rngRef.current);
    setTally((current) => ({ girls: current.girls + result.girls, boys: current.boys + result.boys }));
    setLast(null);
  }

  const total = tally.girls + tally.boys;
  const girlShare = total ? tally.girls / total : 0.5;
  const start = flight ? POOL.find((p) => p[2] === flight.letter) : null;
  const egg = { x: 470, y: 250 };
  const spermPos = start ? { x: start[0] + (egg.x - 62 - start[0]) * progress, y: start[1] + (egg.y - start[1]) * progress } : null;
  const showChild = last || (flight && progress >= 1);

  const eggs = useMemo(() => { const rng = createRng(77); return Array.from({ length: 12 }, () => rng()); }, []);
  const femaleChance = turtleFemaleChance(temperature);
  const females = eggs.filter((v) => v < femaleChance).length;

  if (species === 'turtle') {
    return <>
      <div className="optics-diagram-wrap">
        <svg viewBox="0 0 840 410" role="img" aria-label={`Turtle nest at ${temperature} degrees Celsius: ${females} of 12 hatchlings female.`}>
          <rect width="840" height="410" rx="18" fill="#f0eee5" />
          <rect x="70" y="70" width="26" height="260" rx="13" fill="#fffefa" stroke="#8b8475" strokeWidth="2" />
          <rect x="74" y={326 - ((temperature - 24) / 10) * 246} width="18" height={((temperature - 24) / 10) * 246} rx="9" fill="#bd752b" />
          <circle cx="83" cy="342" r="20" fill="#bd752b" />
          <text x="110" y="80" className="lab-label muted">34 °C</text><text x="110" y="330" className="lab-label muted">24 °C</text>
          <text x="83" y="392" textAnchor="middle" className="lab-label">{temperature} °C</text>
          <ellipse cx="430" cy="270" rx="250" ry="90" fill="#d9c7a3" />
          {eggs.map((v, i) => {
            const x = 270 + (i % 6) * 64; const y = 240 + Math.floor(i / 6) * 62;
            const female = v < femaleChance;
            return <g key={i}><ellipse cx={x} cy={y} rx="24" ry="28" fill="#fffefa" stroke={female ? '#8a5a8c' : '#287f88'} strokeWidth="3" />
              <text x={x} y={y + 5} textAnchor="middle" className="lab-label hd-small">{female ? 'female' : 'male'}</text></g>;
          })}
          <text x="430" y="70" textAnchor="middle" className="lab-label">Eggs kept warmer → more females</text>
          <text x="430" y="96" textAnchor="middle" className="lab-label muted">No X or Y chromosome decides it here</text>
        </svg>
      </div>
      <div className="circuit-parts hd-parts">
        <Toggle active={false} onClick={() => setSpecies('human')}>Human beings</Toggle>
        <Toggle active onClick={() => {}}>Some reptiles · turtle eggs</Toggle>
      </div>
      <div className="optics-controls"><RangeControl label="Temperature of the eggs" value={temperature} unit="°C" min={24} max={34} onChange={setTemperature} /></div>
      <div className="optics-results">
        <Result label="Females" value={`${females} of 12`} />
        <Result label="Males" value={`${12 - females} of 12`} />
        <Result label="Decided by" value="Temperature of the eggs" />
      </div>
      <p className="optics-explanation">In a few reptiles, the temperature at which fertilised eggs are kept decides the sex. In animals such as snails, individuals can change sex. In human beings, sex is largely decided by genes.</p>
    </>;
  }

  return <>
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={`Mother XX, father XY. ${total} births: ${tally.girls} girls and ${tally.boys} boys.${last ? ` Last child: ${last}.` : ''}`}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <text x="90" y="40" textAnchor="middle" className="lab-label">Father</text>
        <ChromosomeTile x={72} y={90} letter="X" /><ChromosomeTile x={108} y={94} letter="Y" short />
        <text x="90" y="132" textAnchor="middle" className="lab-label muted">XY</text>
        <text x="250" y="30" textAnchor="middle" className="lab-label muted">Sperm: X or Y</text>
        {POOL.map(([x, y, letter], i) => (flight && start === POOL[i] ? null : <Sperm key={i} x={x} y={y} letter={letter} wiggle={reduced ? 0 : Math.sin(time * 6 + i) * 3} />))}
        <text x="90" y="250" textAnchor="middle" className="lab-label">Mother</text>
        <ChromosomeTile x={72} y={300} letter="X" /><ChromosomeTile x={108} y={300} letter="X" />
        <text x="90" y="342" textAnchor="middle" className="lab-label muted">XX</text>
        <line x1="140" y1="300" x2="398" y2="272" stroke="#c9c4b7" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx={egg.x} cy={egg.y} r="62" fill="#fbf3e6" stroke="#8a5a8c" strokeWidth="2.5" />
        <text x={egg.x} y={egg.y - 70} textAnchor="middle" className="lab-label muted">Egg: always X</text>
        {showChild ? <>
          <text x={egg.x} y={egg.y - 2} textAnchor="middle" className="hd-chromosome">{last === 'boy' || flight?.letter === 'Y' ? 'XY' : 'XX'}</text>
          <text x={egg.x} y={egg.y + 26} textAnchor="middle" className="lab-label">{last === 'boy' || flight?.letter === 'Y' ? 'boy' : 'girl'}</text>
        </> : <text x={egg.x} y={egg.y + 8} textAnchor="middle" className="hd-chromosome" fill="#6e4471">X</text>}
        {spermPos && <Sperm x={spermPos.x} y={spermPos.y} letter={flight.letter} wiggle={reduced ? 0 : Math.sin(time * 18) * 4} />}

        <line x1="600" y1="20" x2="600" y2="392" stroke="#d6d2c8" />
        <text x="715" y="40" textAnchor="middle" className="lab-label">{total} births</text>
        {[['girls', 660, '#8a5a8c', girlShare], ['boys', 770, '#287f88', 1 - girlShare]].map(([label, x, colour, share]) => <g key={label}>
          <rect x={x - 32} y="70" width="64" height="270" fill="#e4e0d5" rx="4" />
          <rect x={x - 32} y={340 - 270 * (total ? share : 0)} width="64" height={270 * (total ? share : 0)} fill={colour} rx="4" />
          <text x={x} y="362" textAnchor="middle" className="lab-label">{label}</text>
          <text x={x} y="384" textAnchor="middle" className="lab-label muted">{label === 'girls' ? tally.girls : tally.boys}{total ? ` · ${(share * 100).toFixed(1)}%` : ''}</text>
        </g>)}
        <line x1="616" y1="205" x2="814" y2="205" stroke="#29343b" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x="818" y="200" textAnchor="end" className="lab-label hd-small">50%</text>
      </svg>
    </div>
    <div className="circuit-parts hd-parts">
      <Toggle active onClick={() => {}}>Human beings</Toggle>
      <Toggle active={false} onClick={() => setSpecies('turtle')}>Some reptiles · turtle eggs</Toggle>
      <button type="button" disabled={Boolean(flight)} onClick={fertiliseOne}>Fertilise one egg</button>
      <button type="button" onClick={() => batch(10)}>+10 births</button>
      <button type="button" onClick={() => batch(100)}>+100 births</button>
      <button type="button" onClick={() => batch(1000)}>+1000 births</button>
      <button type="button" onClick={() => { setTally({ girls: 0, boys: 0 }); setLast(null); }}>Clear tally</button>
    </div>
    <div className="optics-results">
      <Result label="Mother gives" value="X every time" />
      <Result label="Father gives" value="X or Y, equally likely" />
      <Result label="Girls : boys" value={total ? `${tally.girls} : ${tally.boys}` : '—'} />
      <Result label="Share of girls" value={total ? `${(girlShare * 100).toFixed(1)}%` : '—'} />
    </div>
    <p className="optics-explanation">{last
      ? `The sperm carried ${last === 'girl' ? 'X, so the child is XX, a girl' : 'Y, so the child is XY, a boy'}. The father’s chromosome decides the sex.`
      : total >= 100 ? 'With many births, the tally comes close to half girls and half boys.' : 'Women are XX and men are XY. Every child gets X from the mother. The X or Y from the father decides the sex.'}</p>
  </>;
}
