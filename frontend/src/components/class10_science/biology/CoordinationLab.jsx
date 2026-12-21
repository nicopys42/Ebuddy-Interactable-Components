import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Picture, Arrow, useTicker } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import './CoordinationLab.css';
import {
  TOPIC_MODE, clamp, tapInOrder, synapseTransfer, reflexTiming, heatExposure, pupilDiameter, BRAIN_REGIONS, BRAIN_TASKS, brainDropVerdict,
  shockReachingTissue, muscleCellState, MUSCLE_KINDS, PLANT_MOVEMENTS, leafletFold, motorCellWater, MIMOSA_SPREAD_MS, auxinShadedShare,
  tendrilCoil, pollenTubeProgress, PLANT_HORMONES, plantHormoneVerdict, GLANDS, glandById, hormoneMatches, thyroidResponse, adrenalineResponse,
  simulateBloodSugar, SUGAR_BAND, seedlingBend,
} from './coordinationModel.js';
import credits from '../assets/coordination/credits.json';
import nervesImg from '../assets/coordination/nerves.webp';
import neuronImg from '../assets/coordination/neuron.webp';
import synapseImg from '../assets/coordination/synapse.webp';
import reflexImg from '../assets/coordination/reflex-arc.webp';
import eyeDimImg from '../assets/coordination/eye-dim.webp';
import eyeBrightImg from '../assets/coordination/eye-bright.webp';
import brainSagImg from '../assets/coordination/brain-sagittal.webp';
import brainPartsImg from '../assets/coordination/brain-parts.webp';
import csfImg from '../assets/coordination/csf.webp';
import meningesImg from '../assets/coordination/meninges.webp';
import vertebralImg from '../assets/coordination/vertebral-column.webp';
import nmjImg from '../assets/coordination/nmj.webp';
import muscleImg from '../assets/coordination/muscle-types.webp';
import mimosaOpenImg from '../assets/coordination/mimosa-open.webp';
import mimosaClosedImg from '../assets/coordination/mimosa-closed.webp';
import turgorImg from '../assets/coordination/turgor.webp';
import phototropismImg from '../assets/coordination/phototropism.webp';
import seedlingImg from '../assets/coordination/seedling.webp';
import kalanchoeImg from '../assets/coordination/kalanchoe.webp';
import tendrilImg from '../assets/coordination/tendril.webp';
import pollenImg from '../assets/coordination/pollen-tube.webp';
import maleImg from '../assets/coordination/endocrine-male.webp';
import femaleImg from '../assets/coordination/endocrine-female.webp';
import goitreImg from '../assets/coordination/goitre.webp';
import insulinImg from '../assets/coordination/insulin.webp';

// Control and Coordination (NCERT Class 10 Science, Chapter 6): one realistic lesson per topic.

const FONT = { font: '700 26px Inter, system-ui, sans-serif' };
const BLUE = '#2f5fd0';
const RED = '#d0342c';
const GREEN = '#2f8a5b';
const ORANGE = '#e08a1e';

/* =====================================================================
   Shared lesson pieces
   ===================================================================== */

// Second image drawn over the first, faded in by t (0..1). Both images must have the same size.
function Fade({ src, w, h, t }) {
  return <image href={src} x="0" y="0" width={w} height={h} opacity={clamp(t, 0, 1)} pointerEvents="none" preserveAspectRatio="xMidYMid meet" />;
}

function Badge({ x, y, n, color = BLUE, r = 24 }) {
  return <g pointerEvents="none"><circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={r / 5} /><text x={x} y={y + r * 0.38} textAnchor="middle" fill="#fff" style={{ font: `700 ${Math.round(r * 1.1)}px Inter, system-ui, sans-serif` }}>{n}</text></g>;
}

// Text with a white halo, in image units.
function Tag({ x, y, children, size = 26, anchor = 'middle', color = '#1f2933' }) {
  return <text x={x} y={y} textAnchor={anchor} pointerEvents="none" className="cl-tag" style={{ fontSize: size, fill: color, stroke: color === '#fff' ? 'rgba(20,26,33,0.85)' : '#fff', strokeWidth: size / 5 }}>{children}</text>;
}

// Tap the parts of a picture in a fixed order; numbered arrows build up between them.
function OrderTap({ img, w, h, alt, items, prompt, kicker = 'Try', start, finish, missText, colorAt = () => BLUE, zoom = null, badge = 24, maxHeight }) {
  const [done, setDone] = useState(0);
  const [miss, setMiss] = useState(null);
  const tap = (id) => {
    const r = tapInOrder(items.map((i) => i.id), done, id);
    if (r.ok) { setDone(r.done); setMiss(null); } else if (!r.finished) setMiss(items.find((i) => i.id === id));
  };
  const path = items.slice(0, done);
  const last = path[path.length - 1];
  return <>
    <Prompt kicker={kicker}>{prompt}</Prompt>
    <Picture src={img} w={w} h={h} alt={alt} parts={items} onPart={tap} zoom={zoom} maxHeight={maxHeight}>
      {path.slice(1).map((f, i) => <Arrow key={f.id} x1={path[i].at.x} y1={path[i].at.y} x2={f.at.x} y2={f.at.y} color={colorAt(i + 1)} width={badge / 3} head={badge} />)}
      {path.map((f, i) => <Badge key={f.id} x={f.at.x} y={f.at.y} n={i + 1} color={colorAt(i)} r={badge} />)}
    </Picture>
    <Row><span className="lk-count">{done} of {items.length} parts</span><Button ghost onClick={() => { setDone(0); setMiss(null); }}>Reset</Button></Row>
    {miss ? <Caption tone="warn" term="Not yet">{missText(miss, last)}</Caption>
      : done === items.length ? <Caption term={finish.term}>{finish.text}</Caption>
      : done ? <Caption term={last.label}>{last.note}</Caption>
      : <Caption term={start.term}>{start.text}</Caption>}
  </>;
}

// Tap a part on the picture: it is ringed and explained.
function TapParts({ img, w, h, alt, parts, prompt, intro, kicker = 'Explore', zoomOnTap = false, maxHeight, children }) {
  const [id, setId] = useState(null);
  const p = parts.find((x) => x.id === id);
  return <>
    <Prompt kicker={kicker}>{prompt}</Prompt>
    <Picture src={img} w={w} h={h} alt={alt} parts={parts} activePart={id} onPart={setId} zoom={zoomOnTap ? p?.zoom || null : null} maxHeight={maxHeight}>
      {p?.ring && <ellipse key={p.id} cx={p.ring.cx} cy={p.ring.cy} rx={p.ring.rx} ry={p.ring.ry} className="lk-ring" style={{ strokeWidth: Math.max(w, h) / 220 }} pointerEvents="none" />}
      {children?.(p)}
    </Picture>
    {zoomOnTap && p && <Row><Button ghost onClick={() => setId(null)}>Whole picture</Button></Row>}
    {p ? <Caption term={p.label}>{p.text}</Caption> : <Caption term={intro.term}>{intro.text}</Caption>}
  </>;
}

// Segmented zoom buttons over one picture.
function ZoomStep({ img, w, h, alt, options, prompt, maxHeight, children }) {
  const [value, setValue] = useState(options[0].value);
  const o = options.find((x) => x.value === value);
  return <>
    <Prompt kicker="Explore">{prompt}</Prompt>
    <Segments value={value} onChange={setValue} options={options.map(({ value: v, label }) => ({ value: v, label }))} />
    <Picture src={img} w={w} h={h} alt={alt} zoom={o.zoom || null} ring={o.ring || null} maxHeight={maxHeight}>{children?.(o)}</Picture>
    <Caption term={o.term}>{o.text}</Caption>
  </>;
}

// Drag a card (or tap a card, then tap a place) onto a drop target on the picture.
function DropCards({ img, w, h, alt, targets, cards, verdict, prompt, intro, finish, maxHeight, zoom = null, children }) {
  const [placed, setPlaced] = useState({});
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState(null);
  const [ghost, setGhost] = useState(null);
  const [flash, setFlash] = useState(null);
  const drag = useRef(null);
  const drop = (cardId, targetId) => {
    if (!cardId || !targetId || placed[cardId]) return;
    const v = verdict(cardId, targetId);
    const card = cards.find((c) => c.id === cardId);
    setNote({ ok: v.correct, term: card.label, text: v.reason });
    setFlash({ id: targetId, ok: v.correct, at: Date.now() });
    if (v.correct) { setPlaced((p) => ({ ...p, [cardId]: targetId })); setSelected(null); }
  };
  const onDown = (e, card) => {
    if (placed[card.id] || e.button > 0) return;
    drag.current = { id: card.id, x0: e.clientX, y0: e.clientY, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    const d = drag.current; if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) d.moved = true;
    if (d.moved) setGhost({ id: d.id, x: e.clientX, y: e.clientY });
  };
  const onUp = (e) => {
    const d = drag.current; drag.current = null; setGhost(null);
    if (!d) return;
    if (!d.moved) { setSelected((s) => (s === d.id ? null : d.id)); return; }
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const target = el?.closest?.('[data-drop]')?.getAttribute('data-drop');
    if (target) drop(d.id, target); else setSelected(d.id);
  };
  const count = Object.keys(placed).length;
  const fresh = flash && Date.now() - flash.at < 1600;
  return <>
    <Prompt kicker="Try">{prompt}</Prompt>
    <div className="cl-tray" role="group" aria-label="Cards">
      {cards.map((c) => <button key={c.id} type="button" className={`cl-card ${placed[c.id] ? 'placed' : ''} ${selected === c.id ? 'selected' : ''}`}
        aria-pressed={selected === c.id} disabled={Boolean(placed[c.id])}
        onPointerDown={(e) => onDown(e, c)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { drag.current = null; setGhost(null); }}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected((s) => (s === c.id ? null : c.id)); } }}>
        {placed[c.id] ? `✓ ${c.label}` : c.label}
      </button>)}
    </div>
    <Picture src={img} w={w} h={h} alt={alt} maxHeight={maxHeight} zoom={zoom}>
      {children}
      {targets.map((t) => {
        const lit = fresh && flash.id === t.id;
        return <g key={t.id}>
          <rect data-drop={t.id} x={t.x} y={t.y} width={t.w} height={t.h} rx={Math.min(t.w, t.h) * 0.15} role="button" tabIndex={0} aria-label={`Drop on ${t.label}`}
            className={`cl-drop ${selected ? 'armed' : ''} ${lit ? (flash.ok ? 'good' : 'bad') : ''}`}
            onClick={() => drop(selected, t.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(selected, t.id); } }} />
          {t.tag && <Tag x={t.tag.x} y={t.tag.y} anchor={t.tag.anchor || 'middle'} size={t.tag.size || 26} color={t.tag.color || '#1f2933'}>{t.label}</Tag>}
        </g>;
      })}
    </Picture>
    {ghost && <div className="cl-ghost" style={{ left: ghost.x, top: ghost.y }}>{cards.find((c) => c.id === ghost.id)?.label}</div>}
    <Row><span className="lk-count">{count} of {cards.length} placed</span><Button ghost onClick={() => { setPlaced({}); setNote(null); setSelected(null); }}>Reset</Button></Row>
    {count === cards.length ? <Caption term={finish.term}>{finish.text}</Caption>
      : note ? <Caption tone={note.ok ? 'good' : 'warn'} term={note.ok ? note.term : 'Not there'}>{note.text}</Caption>
      : <Caption term={intro.term}>{intro.text}</Caption>}
  </>;
}

// A choice that reveals the answer on the picture.
function Predict({ question, options, answer, onReveal }) {
  const [pick, setPick] = useState(null);
  useEffect(() => { onReveal?.(pick); }, [pick]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="cl-predict" role="group" aria-label={question}>
    {options.map((o) => <Button key={o.value} ghost={pick !== o.value} active={pick === o.value && o.value === answer} onClick={() => setPick(o.value)}>{o.label}</Button>)}
  </div>;
}

function Meter({ label, value, max, unit, color = GREEN, note }) {
  return <div className="cl-meter">
    <span className="cl-meter-label">{label}<b>{Math.round(value)}{unit}</b></span>
    <span className="cl-meter-track"><i style={{ width: `${clamp(value / max, 0, 1) * 100}%`, background: color }} /></span>
    {note && <small>{note}</small>}
  </div>;
}

function useTopicLesson(steps) {
  const [step, setStep] = useState(steps[0].id);
  return [step, setStep];
}

/* =====================================================================
   6.1 Animals: nervous system
   ===================================================================== */

const NERVES_VIEW = [
  { value: 'body', label: 'Whole body', term: 'Nervous system', text: 'Nerves run to every part of the body. Receptors at their tips, for example in the nose and tongue, detect changes around us.' },
  { value: 'cord', label: 'Spinal cord', zoom: { x: 215, y: 60, w: 400, h: 520 }, ring: { cx: 415, cy: 320, rx: 42, ry: 255 }, term: 'Spinal cord', text: 'Nerves from all over the body meet in a bundle in the spinal cord on their way to the brain.' },
  { value: 'nerves', label: 'Nerves', zoom: { x: 0, y: 240, w: 360, h: 680 }, ring: { cx: 170, cy: 560, rx: 130, ry: 260 }, term: 'Nerves', text: 'A nerve is a bundle of nerve cells, or neurons. They carry messages as electrical impulses.' },
];

const NEURON_PARTS = [
  { id: 'dendrite', label: 'Dendrite', x: 150, y: 420, w: 150, h: 190, at: { x: 228, y: 520 }, ring: { cx: 228, cy: 510, rx: 90, ry: 110 }, text: 'Information is acquired at the tip of a dendrite. It sets off a chemical reaction that creates an electrical impulse.', note: 'The dendrite tip picks up the information.' },
  { id: 'cell-body', label: 'Cell body', x: 150, y: 260, w: 145, h: 140, at: { x: 218, y: 330 }, ring: { cx: 218, cy: 330, rx: 85, ry: 80 }, text: 'The cell body has the nucleus. The impulse passes from the dendrite to the cell body.', note: 'The impulse passes through the cell body.' },
  { id: 'axon', label: 'Axon', x: 340, y: 105, w: 380, h: 110, at: { x: 520, y: 165 }, ring: { cx: 520, cy: 175, rx: 220, ry: 80 }, text: 'The impulse travels along the long axon as an electrical impulse.', note: 'The electrical impulse travels along the axon.' },
  { id: 'ending', label: 'Nerve ending', x: 735, y: 90, w: 165, h: 150, at: { x: 815, y: 185 }, ring: { cx: 815, cy: 170, rx: 95, ry: 90 }, text: 'At the end of the axon the impulse sets off the release of chemicals. Here the electrical signal becomes a chemical signal.', note: 'At the nerve ending, chemicals are released.' },
];

const SYN_START = [[372, 590], [390, 610], [362, 625], [440, 690], [395, 640], [380, 605]];
const SYN_END = [[205, 815], [300, 812], [355, 800], [425, 785], [470, 750], [250, 820]];

function NeuronLesson() {
  const steps = [{ id: 'system', title: 'Nerves carry messages' }, { id: 'parts', title: 'Parts of a neuron' }, { id: 'impulse', title: 'Follow the impulse' }, { id: 'synapse', title: 'Across the synapse' }];
  const [step, setStep] = useTopicLesson(steps);
  return <Lesson section="6.1 Animals: Nervous System" title="Animals: Nervous System" steps={steps} step={step} onStep={setStep} credits={credits}>
    {step === 'system' && <ZoomStep img={nervesImg} w={750} h={1000} alt="Human back showing the spinal cord and nerves" options={NERVES_VIEW} prompt="Tap a part to zoom in." maxHeight={460} />}
    {step === 'parts' && <TapParts img={neuronImg} w={1000} h={644} alt="Structure of a neuron" parts={NEURON_PARTS} prompt={<>Tap the parts of a <b>neuron</b> (nerve cell).</>} intro={{ term: 'Neuron', text: 'Nervous tissue is a network of neurons. Find where information is picked up, where it travels and where it becomes a chemical signal.' }} />}
    {step === 'impulse' && <OrderTap img={neuronImg} w={1000} h={644} alt="Neuron: tap the parts in the order the impulse travels" items={NEURON_PARTS}
      prompt="Tap the parts in the order an impulse travels through the neuron." start={{ term: 'Start', text: 'Information is picked up at the tip of a dendrite.' }}
      finish={{ term: 'One way only', text: 'Dendrite → cell body → axon → nerve ending. The impulse always travels in this direction.' }}
      missText={(m, last) => `The impulse reaches the ${m.label.toLowerCase()} later. Where does it go ${last ? `after the ${last.label.toLowerCase()}` : 'first'}?`}
      colorAt={(i) => (i === 3 ? ORANGE : BLUE)} />}
    {step === 'synapse' && <SynapseStep />}
  </Lesson>;
}

function SynapseStep() {
  const [p, setP] = useState(0);
  const [playing, setPlaying] = useState(false);
  const t = useTicker(playing);
  const start = useRef(0);
  useEffect(() => { if (playing) start.current = t - p * 3; }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (playing) { const v = clamp((t - start.current) / 3, 0, 1); setP(v); if (v >= 1) setPlaying(false); } }, [t, playing]);
  const s = synapseTransfer(p);
  return <>
    <Prompt kicker="Observe">Move the slider. An impulse reaches the nerve ending. Watch the chemicals.</Prompt>
    <Picture src={synapseImg} w={600} h={1000} alt="Synapse between the nerve ending of one neuron and the next neuron" zoom={{ x: 0, y: 470, w: 600, h: 400 }} maxHeight={440}>
      {SYN_START.map(([x0, y0], i) => {
        const r = s.released; const c = clamp(s.crossed * 1.1 - i * 0.04, 0, 1);
        const x = c > 0 ? x0 + (SYN_END[i][0] - x0) * c : x0; const y = c > 0 ? y0 + (SYN_END[i][1] - y0) * c : y0;
        return r > 0 && <circle key={i} cx={x} cy={y} r={11} fill={ORANGE} stroke="#fff" strokeWidth="3" opacity={r} pointerEvents="none" />;
      })}
      <ellipse cx={330} cy={775} rx={250} ry={34} fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="12 9" pointerEvents="none" />
      {s.nextImpulse && <><rect x={60} y={840} width={480} height={24} rx={12} fill="#ffd34d" opacity="0.85" pointerEvents="none" /><Tag x={300} y={830}>New impulse starts</Tag></>}
    </Picture>
    <Slider label="Impulse" value={Math.round(p * 100)} min={0} max={100} onChange={(v) => { setPlaying(false); setP(v / 100); }} left="Arrives at the nerve ending" right="Crosses to the next neuron" />
    <Row><Button active={playing} onClick={() => { if (p >= 1) setP(0); setPlaying(!playing); }}>{playing ? 'Pause' : 'Send impulse'}</Button></Row>
    <Caption term={s.nextImpulse ? 'Synapse' : s.crossed > 0 ? 'Chemicals cross the gap' : s.released > 0 ? 'Chemicals released' : 'Electrical impulse'}>
      {s.nextImpulse ? 'The chemicals start a similar electrical impulse in the next neuron. A synapse also passes impulses to muscle or gland cells.'
        : s.crossed > 0 ? 'The chemicals cross the gap between the two neurons. This gap is the synapse.'
        : s.released > 0 ? 'The electrical impulse sets off the release of chemicals at the end of the axon.'
        : 'The electrical impulse travels down the axon to the nerve ending.'}
    </Caption>
  </>;
}

/* =====================================================================
   6.1.1 Reflex actions
   ===================================================================== */

const ARC = [
  { id: 'receptor', label: 'Receptor', x: 215, y: 455, w: 100, h: 70, at: { x: 250, y: 492 }, note: 'Receptors in the skin of the finger detect the heat.' },
  { id: 'sensory', label: 'Sensory neuron', x: 520, y: 205, w: 230, h: 70, at: { x: 552, y: 262 }, note: 'The sensory neuron carries the impulse to the spinal cord.' },
  { id: 'relay', label: 'Spinal cord', x: 555, y: 80, w: 150, h: 115, at: { x: 625, y: 135 }, note: 'In the spinal cord the input nerve connects to the output nerve.' },
  { id: 'motor', label: 'Motor neuron', x: 585, y: 280, w: 165, h: 45, at: { x: 700, y: 300 }, note: 'The motor neuron carries the order to the arm muscle.' },
  { id: 'effector', label: 'Muscle', x: 478, y: 415, w: 80, h: 100, at: { x: 515, y: 462 }, note: 'The muscle contracts and pulls the hand away.' },
];
const ARC_PATH = [[250, 492], [480, 500], [545, 280], [600, 230], [740, 230], [760, 160], [700, 110], [650, 140], [690, 150], [745, 185], [748, 295], [580, 300], [520, 380], [500, 440]];

function pointOnPath(pts, f) {
  const seg = []; let total = 0;
  for (let i = 1; i < pts.length; i += 1) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
  let goal = clamp(f, 0, 1) * total;
  for (let i = 0; i < seg.length; i += 1) {
    if (goal <= seg[i]) { const k = seg[i] ? goal / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
    goal -= seg[i];
  }
  return pts[pts.length - 1];
}

function ReflexLesson() {
  const steps = [{ id: 'arc', title: 'The reflex arc' }, { id: 'race', title: 'Reflex or thinking?' }, { id: 'pupil', title: 'Bright light on the eye' }];
  const [step, setStep] = useTopicLesson(steps);
  return <Lesson section="6.1.1 Reflex Actions" title="What Happens in Reflex Actions?" steps={steps} step={step} onStep={setStep} credits={credits}>
    {step === 'arc' && <OrderTap img={reflexImg} w={1000} h={644} alt="Reflex arc: the finger touches a flame" items={ARC}
      prompt="A finger touches a flame. Tap the parts in the order the message travels." start={{ term: 'Start', text: 'The finger touches the flame. Where is the heat detected?' }}
      finish={{ term: 'Reflex arc', text: 'Receptor → sensory neuron → spinal cord → motor neuron → muscle. The hand moves before we think.' }}
      missText={(m, last) => `The message reaches the ${m.label.toLowerCase()} later. Where does it go ${last ? `after the ${last.label.toLowerCase()}` : 'first'}?`}
      colorAt={(i) => (i < 3 ? BLUE : RED)} />}
    {step === 'race' && <RaceStep />}
    {step === 'pupil' && <PupilStep />}
  </Lesson>;
}

function RaceStep() {
  const [pick, setPick] = useState(null);
  const [run, setRun] = useState(null); // { path, done }
  const t = useTicker(Boolean(run && !run.done));
  const t0 = useRef(0);
  useEffect(() => { if (run && !run.done) t0.current = t; }, [run?.path, run?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const reflex = reflexTiming('reflex'); const brain = reflexTiming('brain');
  const slow = 12; // slow motion: 1 ms of nerve time = 12 ms on screen
  const total = run?.path === 'brain' ? brain.totalMs : reflex.totalMs;
  const ms = run ? (run.done ? total : clamp((t - t0.current) * 1000 / slow, 0, total)) : 0;
  const f = clamp(ms / total, 0, 1);
  const [dx, dy] = pointOnPath(ARC_PATH, f);
  useEffect(() => { if (run && !run.done && f >= 1) setRun({ ...run, done: true }); }, [f, run]);
  const start = (path) => setRun((r) => ({ path, done: false, n: (r?.n || 0) + 1 }));
  const shown = run?.path;
  const doneRun = run?.done;
  return <>
    <Prompt kicker="Predict">Which is faster: the reflex arc in the spinal cord, or thinking in the brain first?</Prompt>
    <Predict question="Which is faster?" answer="reflex" onReveal={setPick} options={[{ value: 'reflex', label: 'Reflex arc' }, { value: 'brain', label: 'Thinking in the brain' }]} />
    <Picture src={reflexImg} w={1000} h={644} alt="Reflex arc with an impulse moving along it">
      {run && !doneRun && <circle cx={dx} cy={dy} r={16} fill="#ffd34d" stroke="#1f2933" strokeWidth="4" pointerEvents="none" />}
      {shown === 'brain' && !doneRun && f > 0.3 && f < 0.75 && <><ellipse cx={465} cy={230} rx={70} ry={50} fill="none" stroke={ORANGE} strokeWidth="6" strokeDasharray="12 8" pointerEvents="none" /><Tag x={465} y={170}>Thinking…</Tag></>}
    </Picture>
    <Row>
      <Button disabled={!pick} onClick={() => start('reflex')}>Touch flame: reflex</Button>
      <Button disabled={!pick} ghost onClick={() => start('brain')}>Touch flame: think first</Button>
    </Row>
    <div className="cl-meters">
      <Meter label="Reflex arc (spinal cord)" value={shown === 'reflex' ? (doneRun ? reflex.totalMs : ms) : 0} max={brain.totalMs} unit=" ms" color={GREEN} note={shown === 'reflex' && doneRun ? `Heat on skin: ${Math.round(heatExposure(reflex.totalMs) * 100)}%` : ''} />
      <Meter label="Thinking in the brain" value={shown === 'brain' ? (doneRun ? brain.totalMs : ms) : 0} max={brain.totalMs} unit=" ms" color={RED} note={shown === 'brain' && doneRun ? `Heat on skin: ${Math.round(heatExposure(brain.totalMs) * 100)}%` : ''} />
    </div>
    {!pick ? <Caption term="Predict first">Choose an answer, then touch the flame both ways. The times are illustrative.</Caption>
      : pick === 'brain' ? <Caption tone="warn" term="Think again">Thinking uses many neurons in the brain, so it takes longer. Try both buttons.</Caption>
      : <Caption term="Reflex arc">The connection is made in the spinal cord, where the nerves first meet. No thinking is needed, so the hand moves away before it is burnt.</Caption>}
  </>;
}

// Eye photos cropped to the same size (900 × 480) with the pupils aligned.
function PupilStep() {
  const [light, setLight] = useState(10);
  const d = pupilDiameter(light);
  return <>
    <Prompt kicker="Try">Shine a light into the eye. Move the slider.</Prompt>
    <Picture src={eyeDimImg} w={900} h={480} alt="Human eye: the pupil changes size with light">
      <Fade src={eyeBrightImg} w={900} h={480} t={light / 100} />
      <rect x={0} y={0} width={900} height={480} fill="#000" opacity={(1 - light / 100) * 0.25} pointerEvents="none" />
    </Picture>
    <Slider label="Light" value={light} min={0} max={100} onChange={setLight} format={() => `pupil ≈ ${d} mm`} left="Dim light" right="Bright light" />
    <Caption term={light > 50 ? 'Pupil gets smaller' : 'Pupil gets larger'}>
      {light > 50 ? 'Receptors in the eye detect bright light. A reflex makes the pupil small, so less light enters. We do not think about it.' : 'In dim light the pupil opens wide to let in more light. This change in pupil size is a reflex action.'}
    </Caption>
  </>;
}

/* =====================================================================
   6.1.2 Human brain
   ===================================================================== */

const CNS_VIEW = [
  { value: 'cns', label: 'Brain and spinal cord', ring: { cx: 545, cy: 380, rx: 290, ry: 340 }, term: 'Central nervous system', text: 'The brain and spinal cord form the central nervous system. They receive information from all parts of the body and integrate it.' },
  { value: 'brain', label: 'Brain', zoom: { x: 280, y: 90, w: 480, h: 420 }, ring: { cx: 520, cy: 290, rx: 250, ry: 210 }, term: 'Brain', text: 'The brain is the main coordinating centre of the body. It sits inside the skull.' },
  { value: 'cord', label: 'Spinal cord', zoom: { x: 470, y: 450, w: 200, h: 300 }, ring: { cx: 565, cy: 610, rx: 45, ry: 140 }, term: 'Spinal cord', text: 'Cranial nerves arise from the brain and spinal nerves from the spinal cord. Together they form the peripheral nervous system.' },
];

const BRAIN_THREE = [
  { value: 'fore', label: 'Fore-brain', zoom: { x: 190, y: 140, w: 800, h: 520 }, ring: { cx: 590, cy: 390, rx: 390, ry: 240 }, term: 'Fore-brain', text: 'The main thinking part. Separate areas are for hearing, smell and sight. The hunger centre is in a separate part of the fore-brain.' },
  { value: 'mid', label: 'Mid-brain', zoom: { x: 420, y: 440, w: 280, h: 240 }, ring: { cx: 580, cy: 560, rx: 80, ry: 70 }, term: 'Mid-brain', text: 'The mid-brain, with the hind-brain, controls many involuntary actions.' },
  { value: 'hind', label: 'Hind-brain', zoom: { x: 480, y: 600, w: 440, h: 270 }, ring: { cx: 690, cy: 725, rx: 200, ry: 115 }, term: 'Hind-brain', text: 'The hind-brain has the pons, the medulla and the cerebellum.' },
];

const BRAIN_PARTS = [
  { id: 'cerebrum', label: 'Cerebrum (fore-brain)', x: 300, y: 95, w: 460, h: 140, ring: { cx: 525, cy: 220, rx: 250, ry: 130 }, text: BRAIN_REGIONS.cerebrum.does },
  { id: 'hypothalamus', label: 'Hypothalamus (fore-brain)', x: 466, y: 292, w: 56, h: 44, ring: { cx: 492, cy: 314, rx: 40, ry: 32 }, text: 'The hunger centre: it tells us we have eaten enough. It also releases hormones that act on the pituitary.' },
  { id: 'pituitary', label: 'Pituitary gland', x: 443, y: 350, w: 54, h: 44, ring: { cx: 468, cy: 372, rx: 36, ry: 32 }, text: BRAIN_REGIONS.pituitary.does },
  { id: 'cerebellum', label: 'Cerebellum (hind-brain)', x: 555, y: 350, w: 175, h: 130, ring: { cx: 635, cy: 415, rx: 100, ry: 75 }, text: BRAIN_REGIONS.cerebellum.does },
  { id: 'medulla', label: 'Pons and medulla (hind-brain)', x: 498, y: 345, w: 52, h: 145, ring: { cx: 525, cy: 420, rx: 40, ry: 85 }, text: 'The medulla controls involuntary actions such as blood pressure, salivation and vomiting.' },
  { id: 'spinal', label: 'Spinal cord', x: 540, y: 520, w: 55, h: 200, ring: { cx: 565, cy: 620, rx: 40, ry: 110 }, text: BRAIN_REGIONS.spinal.does },
];

const BRAIN_TARGETS = [
  { id: 'cerebrum', label: 'Cerebrum', x: 300, y: 95, w: 460, h: 150 },
  { id: 'cerebellum', label: 'Cerebellum', x: 555, y: 350, w: 175, h: 130 },
  { id: 'medulla', label: 'Medulla', x: 495, y: 400, w: 55, h: 100, tag: { x: 485, y: 480, anchor: 'end' } },
];

function BrainLesson() {
  const steps = [{ id: 'cns', title: 'Central nervous system' }, { id: 'three', title: 'Three regions of the brain' }, { id: 'parts', title: 'Parts and their jobs' }, { id: 'sort', title: 'Which part controls it?' }];
  const [step, setStep] = useTopicLesson(steps);
  return <Lesson section="6.1.2 Human Brain" title="Human Brain" steps={steps} step={step} onStep={setStep} credits={credits}>
    {step === 'cns' && <ZoomStep img={brainSagImg} w={1000} h={750} alt="Section of the head showing the brain and spinal cord" options={CNS_VIEW} prompt="Tap a part to zoom in." />}
    {step === 'three' && <ZoomStep img={brainPartsImg} w={1000} h={892} alt="Human brain showing the cerebrum, midbrain, pons, medulla and cerebellum" options={BRAIN_THREE} prompt="The brain has three major regions. Tap one to zoom in." />}
    {step === 'parts' && <TapParts img={brainSagImg} w={1000} h={750} alt="Section of the brain; tap a part" parts={BRAIN_PARTS} prompt="Tap a part of the brain to see its job." intro={{ term: 'Different parts, different jobs', text: 'Each part of the brain integrates different inputs and outputs.' }} />}
    {step === 'sort' && <DropCards img={brainSagImg} w={1000} h={750} alt="Brain section with drop places on the cerebrum, cerebellum and medulla" targets={BRAIN_TARGETS}
      cards={BRAIN_TASKS} verdict={brainDropVerdict} prompt="Drag each action to the part of the brain that controls it. You can also tap a card, then tap a part."
      intro={{ term: 'Voluntary and involuntary', text: 'Thinking and voluntary actions, involuntary actions, and balance are controlled by different parts.' }}
      finish={{ term: 'All placed', text: 'The cerebrum thinks and moves voluntary muscles. The medulla controls involuntary actions. The cerebellum gives precision and balance.' }} />}
  </Lesson>;
}

/* =====================================================================
   6.1.3 Protection
   ===================================================================== */

const PROTECT_VIEW = [
  { value: 'head', label: 'Whole head', term: 'Protecting the brain', text: 'The brain is delicate and important, so the body protects it carefully.' },
  { value: 'skull', label: 'Skull', zoom: { x: 560, y: 110, w: 280, h: 330 }, ring: { cx: 745, cy: 300, rx: 50, ry: 130 }, term: 'Bony box', text: 'The brain sits inside a bony box, the skull.' },
  { value: 'fluid', label: 'Fluid', zoom: { x: 270, y: 110, w: 500, h: 320 }, ring: { cx: 520, cy: 255, rx: 245, ry: 120 }, term: 'Fluid-filled balloon', text: 'Inside the skull, the brain is in a fluid-filled balloon. The fluid (blue) absorbs shocks.' },
  { value: 'spine', label: 'Backbone', zoom: { x: 430, y: 420, w: 270, h: 330 }, ring: { cx: 560, cy: 610, rx: 85, ry: 150 }, term: 'Vertebral column', text: 'The bones of the backbone surround the spinal cord and protect it.' },
];

const LAYERS = [
  { id: 'scalp', label: 'Scalp', x: 280, y: 340, w: 500, h: 60, at: { x: 640, y: 372 }, note: 'Skin and hair cover the head.' },
  { id: 'bone', label: 'Skull bone', x: 130, y: 420, w: 620, h: 85, at: { x: 520, y: 465 }, note: 'The skull is the hard bony box.' },
  { id: 'membranes', label: 'Membranes', x: 85, y: 520, w: 400, h: 45, at: { x: 250, y: 545 }, note: 'Tough membranes line the inside of the skull.' },
  { id: 'fluid', label: 'Fluid layer', x: 500, y: 520, w: 240, h: 60, at: { x: 640, y: 560 }, note: 'Fluid in this space acts like a balloon and absorbs shocks.' },
  { id: 'brain', label: 'Brain', x: 150, y: 640, w: 490, h: 170, at: { x: 420, y: 730 }, note: 'The brain is safe in the middle.' },
];

const SPINE_PARTS = [
  { id: 'vertebral', label: 'Vertebral column', x: 215, y: 180, w: 65, h: 560, ring: { cx: 247, cy: 460, rx: 42, ry: 290 }, text: 'This hard, bumpy column of bones is the backbone. The spinal cord runs inside it and is protected by it.' },
  { id: 'ribs', label: 'Ribs', x: 90, y: 360, w: 115, h: 220, ring: { cx: 150, cy: 470, rx: 70, ry: 110 }, text: 'The ribs protect the heart and lungs, not the spinal cord.' },
  { id: 'pelvis', label: 'Pelvis', x: 145, y: 750, w: 200, h: 140, ring: { cx: 245, cy: 800, rx: 120, ry: 80 }, text: 'The hip bones (pelvis) support the body. They do not cover the spinal cord.' },
];

function ProtectionLesson() {
  const steps = [{ id: 'box', title: 'Bony box and fluid' }, { id: 'layers', title: 'Layers around the brain' }, { id: 'bump', title: 'Test the protection' }, { id: 'spine', title: 'What protects the spinal cord?' }];
  const [step, setStep] = useTopicLesson(steps);
  return <Lesson section="6.1.3 Protection" title="How Are These Tissues Protected?" steps={steps} step={step} onStep={setStep} credits={credits}>
    {step === 'box' && <ZoomStep img={csfImg} w={1000} h={750} alt="Section of the head: skull, fluid around the brain, and spinal cord" options={PROTECT_VIEW} prompt="Tap a part to zoom in." />}
    {step === 'layers' && <OrderTap img={meningesImg} w={1000} h={1000} alt="Layers covering the brain" items={LAYERS} maxHeight={460}
      prompt="Tap the layers from the outside to the brain." start={{ term: 'Start outside', text: 'Which layer would a bump touch first?' }}
      finish={{ term: 'Layers of protection', text: 'Scalp, skull bone, membranes and fluid all lie between a bump and the brain.' }}
      badge={30} missText={(m, last) => `The ${m.label.toLowerCase()} is further in or further out. What comes ${last ? `after the ${last.label.toLowerCase()}` : 'first, on the outside'}?`} />}
    {step === 'bump' && <BumpStep />}
    {step === 'spine' && <TapParts img={vertebralImg} w={500} h={962} alt="Skeleton seen from the back: vertebral column, ribs and pelvis" parts={SPINE_PARTS} maxHeight={460} kicker="Try"
      prompt="Run your hand down the middle of your back. Tap the part that protects the spinal cord." intro={{ term: 'Hard and bumpy', text: 'The bumps you feel down your back are bones.' }} />}
  </Lesson>;
}

function BumpStep() {
  const [skull, setSkull] = useState(true);
  const [fluid, setFluid] = useState(true);
  const [hit, setHit] = useState(0);
  const playing = hit > 0;
  const t = useTicker(playing);
  const t0 = useRef(0);
  useEffect(() => { if (playing) t0.current = t; }, [hit]); // eslint-disable-line react-hooks/exhaustive-deps
  const a = playing ? clamp((t - t0.current) / 1.2, 0, 1) : 0;
  useEffect(() => { if (a >= 1) setHit(0); }, [a]);
  const share = shockReachingTissue({ skull, fluid });
  const y = 260 + a * 440;
  return <>
    <Prompt kicker="Try">Remove or keep the skull and the fluid. Then bump the head.</Prompt>
    <Row>
      <Button active={skull} ghost={!skull} onClick={() => setSkull(!skull)}>{skull ? 'Skull: on' : 'Skull: off'}</Button>
      <Button active={fluid} ghost={!fluid} onClick={() => setFluid(!fluid)}>{fluid ? 'Fluid: on' : 'Fluid: off'}</Button>
      <Button onClick={() => setHit((h) => h + 1)}>Bump</Button>
    </Row>
    <Picture src={meningesImg} w={1000} h={1000} alt="Layers covering the brain with a bump test" maxHeight={440}>
      {!skull && <rect x={120} y={415} width={640} height={95} fill="#fff" opacity="0.8" pointerEvents="none" />}
      {!fluid && <rect x={80} y={515} width={670} height={80} fill="#fff" opacity="0.8" pointerEvents="none" />}
      {playing && <Arrow x1={450} y1={y - 140} x2={450} y2={y} color={RED} width={14 * (a < 0.45 ? 1 : 0.4 + share)} head={36} />}
      {playing && a > 0.85 && <circle cx={450} cy={720} r={30 + share * 160} fill={RED} opacity={0.25} pointerEvents="none" />}
    </Picture>
    <Meter label="Shock reaching the brain" value={share * 100} max={100} unit="%" color={share > 0.4 ? RED : share > 0.15 ? ORANGE : GREEN} />
    <Caption tone={share > 0.4 ? 'bad' : 'good'} term={skull && fluid ? 'Well protected' : !skull && !fluid ? 'No protection' : 'Partly protected'}>
      {skull && fluid ? 'The bony skull and the fluid-filled balloon together let only a small part of the shock reach the brain (illustrative values).'
        : !skull && !fluid ? 'Without the skull and fluid, the whole shock reaches the delicate brain.'
        : skull ? 'The skull stops much of the bump, but without fluid more shock reaches the brain.' : 'The fluid absorbs some shock, but without the bony box the brain is easily hurt.'}
    </Caption>
  </>;
}

/* =====================================================================
   6.1.4 How nervous tissue causes action
   ===================================================================== */

const NMJ = [
  { id: 'axon', label: 'Axon of motor neuron', x: 395, y: 60, w: 80, h: 210, at: { x: 432, y: 140 }, note: 'The electrical impulse comes down the axon.' },
  { id: 'ending', label: 'Nerve ending', x: 255, y: 330, w: 460, h: 220, at: { x: 480, y: 460 }, note: 'The impulse reaches the nerve ending on the muscle.' },
  { id: 'chemicals', label: 'Chemicals cross', x: 255, y: 565, w: 340, h: 70, at: { x: 420, y: 605 }, note: 'Chemicals cross the small gap to the muscle cell.' },
  { id: 'muscle', label: 'Muscle fibre', x: 600, y: 615, w: 390, h: 130, at: { x: 780, y: 680 }, note: 'The muscle fibre gets the message.' },
];

const MUSCLE_PANELS = [
  { id: 'skeletal', label: 'Muscle (a)', x: 0, y: 0, w: 600, h: 290, ring: { cx: 300, cy: 140, rx: 300, ry: 150 } },
  { id: 'smooth', label: 'Muscle (b)', x: 0, y: 345, w: 600, h: 290, ring: { cx: 300, cy: 488, rx: 300, ry: 150 } },
  { id: 'cardiac', label: 'Muscle (c)', x: 0, y: 690, w: 600, h: 285, ring: { cx: 300, cy: 832, rx: 300, ry: 150 } },
];

function MuscleLesson() {
  const steps = [{ id: 'junction', title: 'Nerve meets muscle' }, { id: 'shorten', title: 'Muscle cells shorten' }, { id: 'kinds', title: 'Voluntary and involuntary muscle' }];
  const [step, setStep] = useTopicLesson(steps);
  return <Lesson section="6.1.4 Nervous Tissue and Action" title="How Does the Nervous Tissue Cause Action?" steps={steps} step={step} onStep={setStep} credits={credits}>
    {step === 'junction' && <OrderTap img={nmjImg} w={1000} h={760} alt="Neuromuscular junction: a nerve ending on a muscle fibre" items={NMJ}
      prompt="Tap the parts in the order the message reaches the muscle." start={{ term: 'Start', text: 'A motor neuron brings the decision to the muscle. Where does the impulse arrive?' }}
      finish={{ term: 'Neuromuscular junction', text: 'A synapse lets the impulse pass from the neuron to the muscle cell. Now the muscle does the final job.' }}
      missText={(m, last) => `The message reaches the ${m.label.toLowerCase()} later. What comes ${last ? `after the ${last.label.toLowerCase()}` : 'first'}?`}
      colorAt={(i) => (i >= 2 ? RED : BLUE)} />}
    {step === 'shorten' && <ShortenStep />}
    {step === 'kinds' && <MuscleKindsStep />}
  </Lesson>;
}

function ShortenStep() {
  const [a, setA] = useState(0);
  const s = muscleCellState(a / 100);
  const L = 520 * s.length; const x0 = 300 - L / 2; const x1 = 300 + L / 2;
  const gap = 70 * (1 - s.overlap);
  return <>
    <Prompt kicker="Try">Send nerve impulses to the muscle. Watch its length.</Prompt>
    <Picture src={muscleImg} w={600} h={1010} alt="Voluntary muscle fibres under a microscope" zoom={{ x: 0, y: 0, w: 600, h: 290 }} maxHeight={360}>
      <g pointerEvents="none">
        {[70, 110, 150, 190, 230].map((y, i) => <g key={y}>
          <line x1={x0} y1={y} x2={300 - gap} y2={y} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
          <line x1={300 + gap} y1={y} x2={x1} y2={y} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
          <line x1={300 - 120} y1={y + (i % 2 ? 5 : -5)} x2={300 + 120} y2={y + (i % 2 ? 5 : -5)} stroke="#1f2a37" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        </g>)}
        <line x1={x0} y1={40} x2={x0} y2={260} stroke="#1f2933" strokeWidth="6" />
        <line x1={x1} y1={40} x2={x1} y2={260} stroke="#1f2933" strokeWidth="6" />
        <Arrow x1={300} y1={278} x2={x0 + 6} y2={278} color="#1f2933" width={4} head={14} />
        <Arrow x1={300} y1={278} x2={x1 - 6} y2={278} color="#1f2933" width={4} head={14} />
        <Tag x={300} y={30}>{Math.round(s.length * 100)}% length</Tag>
      </g>
    </Picture>
    <Slider label="Nerve impulses" value={a} min={0} max={100} onChange={setA} left="None: relaxed" right="Many: contracted" />
    <Caption term={s.shortened ? 'Shorter form' : 'Relaxed'}>
      {s.shortened ? 'Special proteins in the muscle cell change their shape and arrangement. The new arrangement makes the cell shorter.' : 'With few impulses the proteins (dark and white lines, drawn over the photo) overlap little and the cell is long.'}
    </Caption>
  </>;
}

function MuscleKindsStep() {
  const [id, setId] = useState('skeletal');
  const [answers, setAnswers] = useState({});
  const kind = MUSCLE_KINDS.find((k) => k.id === id);
  const panel = MUSCLE_PANELS.find((p) => p.id === id);
  const ans = answers[id];
  const right = Object.entries(answers).filter(([k, v]) => MUSCLE_KINDS.find((m) => m.id === k).control === v).length;
  return <>
    <Prompt kicker="Think">Tap a muscle on the picture. Is it voluntary or involuntary?</Prompt>
    <Picture src={muscleImg} w={600} h={1010} alt="Three kinds of muscle under a microscope" parts={MUSCLE_PANELS} activePart={id} onPart={setId} ring={panel.ring} maxHeight={460}>
      {MUSCLE_PANELS.map((p) => <Tag key={p.id} x={20} y={p.y + 40} anchor="start" color="#fff">{p.label}</Tag>)}
    </Picture>
    <Row>
      <Button ghost={ans !== 'voluntary'} onClick={() => setAnswers({ ...answers, [id]: 'voluntary' })}>Voluntary</Button>
      <Button ghost={ans !== 'involuntary'} onClick={() => setAnswers({ ...answers, [id]: 'involuntary' })}>Involuntary</Button>
      <span className="lk-count">{right} of 3 right</span>
    </Row>
    {!ans ? <Caption term={panel.label}>Look at the picture, then choose.</Caption>
      : ans === kind.control ? <Caption term={kind.name}>Found in the {kind.where}. {kind.control === 'voluntary' ? 'It moves when we decide to move.' : 'It works without our thinking about it.'}</Caption>
      : <Caption tone="warn" term="Not quite">This muscle is found in the {kind.where}. Do we decide when it moves?</Caption>}
  </>;
}

/* =====================================================================
   6.2 Coordination in plants
   ===================================================================== */

const MOVE_PICS = {
  mimosa: { img: mimosaClosedImg, w: 1000, h: 750, alt: 'Sensitive plant with folded leaflets' },
  'shoot-light': { img: phototropismImg, w: 500, h: 376, alt: 'Onion shoots bending towards light' },
  'root-down': { img: seedlingImg, w: 1000, h: 750, alt: 'Bean seedling with roots growing down' },
  tendril: { img: tendrilImg, w: 750, h: 1000, alt: 'Tendril coiled into a spring' },
};

function PlantsLesson() {
  const steps = [{ id: 'touch', title: 'A quick movement' }, { id: 'grow', title: 'A slow movement' }, { id: 'sort', title: 'Two kinds of movement' }];
  const [step, setStep] = useTopicLesson(steps);
  return <Lesson section="6.2 Coordination in Plants" title="Coordination in Plants" steps={steps} step={step} onStep={setStep} credits={credits}>
    {step === 'touch' && <QuickTouchStep />}
    {step === 'grow' && <GrowStep />}
    {step === 'sort' && <SortMovesStep />}
  </Lesson>;
}

function QuickTouchStep() {
  const [touched, setTouched] = useState(false);
  const [f, setF] = useState(0);
  const t = useTicker(touched && f < 1);
  const t0 = useRef(0);
  useEffect(() => { if (touched) t0.current = t; }, [touched]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (touched) setF(clamp((t - t0.current) / 1.5, 0, 1)); }, [t, touched]);
  const parts = [{ id: 'leaf', label: 'Touch the leaf', x: 40, y: 80, w: 840, h: 640 }];
  return <>
    <Prompt kicker="Try">Touch the leaf of the chhui-mui (sensitive plant).</Prompt>
    <Picture src={mimosaOpenImg} w={1000} h={750} alt="Leaf of the sensitive plant; tap to touch it" parts={parts} onPart={() => { setF(0); setTouched(true); }}>
      <Fade src={mimosaClosedImg} w={1000} h={750} t={f} />
      {!touched && <Tag x={500} y={720} color="#fff">Tap the leaf</Tag>}
    </Picture>
    <Row><span className="lk-count">{touched ? `${(f * 1.5).toFixed(1)} s after touch` : 'Not touched'}</span><Button ghost onClick={() => { setTouched(false); setF(0); }}>Reset</Button></Row>
    {f >= 1 ? <Caption term="Quick, without growth">The leaflets fold and droop within seconds. No growth is involved in this movement.</Caption>
      : <Caption term="No nerves, no muscles">Plants have neither a nervous system nor muscles. Yet they respond to stimuli.</Caption>}
  </>;
}

function GrowStep() {
  const [days, setDays] = useState(0);
  const [growing, setGrowing] = useState(true);
  const bend = seedlingBend(days, growing);
  const ang = bend * 26; // degrees of lean towards the light (to the left)
  return <>
    <Prompt kicker="Predict">Light comes from the left. Let the shoots grow, or stop their growth. Move the days slider.</Prompt>
    <Row>
      <Button active={growing} ghost={!growing} onClick={() => setGrowing(true)}>Let them grow</Button>
      <Button active={!growing} ghost={growing} onClick={() => setGrowing(false)}>Stop growth</Button>
    </Row>
    <LightOnions lean={ang} />
    <Slider label="Days" value={days} min={0} max={4} step={0.5} onChange={setDays} format={(v) => `day ${v}`} left="Day 0" right="Day 4" />
    <Caption tone={growing ? 'good' : 'warn'} term={growing ? (days ? 'Slow, by growth' : 'Day 0') : 'No growth, no movement'}>
      {growing ? (days ? 'Day by day the shoots grow towards the light. This movement is caused by growth, so it is slow. The photo shows the result.' : 'The arrows show the direction of each shoot. The dashed lines are straight up.')
        : 'A seedling that is prevented from growing does not show any movement towards light.'}
    </Caption>
  </>;
}

function SortMovesStep() {
  const [id, setId] = useState('mimosa');
  const [answers, setAnswers] = useState({});
  const m = PLANT_MOVEMENTS.find((x) => x.id === id);
  const pic = MOVE_PICS[id];
  const ans = answers[id];
  const right = PLANT_MOVEMENTS.filter((x) => answers[x.id] === (x.growth ? 'growth' : 'none')).length;
  return <>
    <Prompt kicker="Think">Choose a movement. Does it depend on growth?</Prompt>
    <Segments value={id} onChange={setId} options={PLANT_MOVEMENTS.map((x) => ({ value: x.id, label: x.label }))} label="Movement" />
    <Picture src={pic.img} w={pic.w} h={pic.h} alt={pic.alt} maxHeight={380} />
    <Row>
      <Button ghost={ans !== 'growth'} onClick={() => setAnswers({ ...answers, [id]: 'growth' })}>Needs growth</Button>
      <Button ghost={ans !== 'none'} onClick={() => setAnswers({ ...answers, [id]: 'none' })}>No growth</Button>
      <span className="lk-count">{right} of {PLANT_MOVEMENTS.length} right</span>
    </Row>
    {!ans ? <Caption term={m.label}>Is this movement quick or slow?</Caption>
      : (ans === 'growth') === m.growth ? <Caption term={m.growth ? 'Depends on growth' : 'Independent of growth'}>{m.growth ? 'This slow, directional movement happens because the plant grows in one direction.' : 'This quick movement happens without growth: cells change shape.'}</Caption>
      : <Caption tone="warn" term="Think again">This movement is {m.speed}. {m.growth ? 'Would it happen if the plant could not grow?' : 'Could growth happen in a few seconds?'}</Caption>}
  </>;
}

/* =====================================================================
   6.2.1 Immediate response to stimulus
   ===================================================================== */

const PINNAE = [
  { id: 'p0', label: 'Leaflets 1', x: 50, y: 160, w: 230, h: 200, base: { x: 325, y: 390 } },
  { id: 'p1', label: 'Leaflets 2', x: 280, y: 110, w: 130, h: 250, base: { x: 408, y: 385 } },
  { id: 'p2', label: 'Leaflets 3', x: 410, y: 85, w: 120, h: 270, base: { x: 505, y: 378 } },
  { id: 'p3', label: 'Leaflets 4', x: 530, y: 95, w: 120, h: 260, base: { x: 605, y: 372 } },
  { id: 'p4', label: 'Leaflets 5', x: 660, y: 110, w: 130, h: 230, base: { x: 722, y: 360 } },
];

function MimosaLesson() {
  const steps = [{ id: 'spread', title: 'Touch here, move there' }, { id: 'water', title: 'Cells change shape with water' }, { id: 'compare', title: 'Plant and animal movement' }];
  const [step, setStep] = useTopicLesson(steps);
  return <Lesson section="6.2.1 Immediate Response" title="Immediate Response to Stimulus" steps={steps} step={step} onStep={setStep} credits={credits}>
    {step === 'spread' && <SpreadStep />}
    {step === 'water' && <WaterStep />}
    {step === 'compare' && <CompareStep />}
  </Lesson>;
}

function SpreadStep() {
  const [touched, setTouched] = useState(null);
  const [ms, setMs] = useState(0);
  const t = useTicker(touched != null);
  const t0 = useRef(0);
  useEffect(() => { if (touched != null) t0.current = t; }, [touched]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (touched != null) setMs((t - t0.current) * 1000); }, [t, touched]);
  const folds = PINNAE.map((_, i) => leafletFold(i, touched, ms));
  const all = folds.every((f) => f >= 1);
  const mean = folds.reduce((a, b) => a + b, 0) / folds.length;
  const reached = folds.filter((f) => f > 0).length;
  return <>
    <Prompt kicker="Observe">Touch one set of leaflets. Watch where the message travels.</Prompt>
    <Picture src={mimosaOpenImg} w={1000} h={750} alt="Sensitive plant leaf; tap one set of leaflets" parts={PINNAE} onPart={(id) => { setMs(0); setTouched(PINNAE.findIndex((p) => p.id === id)); }}>
      <Fade src={mimosaClosedImg} w={1000} h={750} t={all ? clamp((ms - (MIMOSA_SPREAD_MS * 4 + 500)) / 600, 0, 1) : 0} />
      {touched != null && !all && PINNAE.map((p, i) => folds[i] > 0 && <g key={p.id} pointerEvents="none">
        {i !== touched && <Arrow x1={PINNAE[touched].base.x} y1={PINNAE[touched].base.y + 18} x2={p.base.x} y2={p.base.y + 18} color="#ffd34d" width={6} head={18} />}
        <circle cx={p.base.x} cy={p.base.y} r={18 + folds[i] * 10} fill="none" stroke="#ffd34d" strokeWidth="6" />
      </g>)}
      {touched != null && <><circle cx={PINNAE[touched].x + PINNAE[touched].w / 2} cy={PINNAE[touched].y + PINNAE[touched].h / 2} r={34} fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="10 7" pointerEvents="none" /><Tag x={PINNAE[touched].x + PINNAE[touched].w / 2} y={PINNAE[touched].y + PINNAE[touched].h / 2 - 46} color="#fff">Touched</Tag></>}
    </Picture>
    <Row><span className="lk-count">{touched == null ? 'Not touched' : `Signal reached ${reached} of 5 leaf bases`}</span><Button ghost onClick={() => { setTouched(null); setMs(0); }}>Reset</Button></Row>
    {touched == null ? <Caption term="Where is it touched?">The plant is touched at one place. Which parts will move?</Caption>
      : all && mean >= 1 ? <Caption term="Information is passed on">The movement happens at places different from the point of touch. Information passes from cell to cell by electrical-chemical means, without special nerve tissue.</Caption>
      : <Caption term="Cell to cell">The message spreads from the touched leaflets to the bases of the others (yellow rings).</Caption>}
  </>;
}

const TURGOR_RING = [{ cx: 165, cy: 148, rx: 150, ry: 140 }, { cx: 495, cy: 148, rx: 150, ry: 140 }, { cx: 830, cy: 148, rx: 150, ry: 140 }];

function WaterStep() {
  const [water, setWater] = useState(100);
  const idx = water < 34 ? 0 : water < 67 ? 1 : 2;
  const fold = clamp((100 - water) / 100, 0, 1);
  return <>
    <Prompt kicker="Try">Change the water in the cells at the base of a leaflet.</Prompt>
    <div className="cl-pair">
      <Picture src={turgorImg} w={1000} h={340} alt="Plant cells that have lost water, have some water and are full of water" ring={TURGOR_RING[idx]} maxHeight={300} />
      <Picture src={mimosaOpenImg} w={1000} h={750} alt="Sensitive plant leaf opening or folding" maxHeight={300}><Fade src={mimosaClosedImg} w={1000} h={750} t={fold} /></Picture>
    </div>
    <Slider label="Water in the cells" value={water} min={0} max={100} onChange={setWater} format={() => `${motorCellWater(fold)}% of full`} left="Water lost: cells shrink" right="Water in: cells swell" />
    <Caption term={idx === 2 ? 'Swollen cells: leaf open' : idx === 1 ? 'Losing water' : 'Shrunken cells: leaf folds'}>
      {idx === 2 ? 'Cells full of water are swollen and firm, so the leaflets stay open.' : idx === 1 ? 'As water leaves, the cells become soft and start to change shape.' : 'Plant cells change shape by changing the amount of water in them. Shrinking cells make the leaflets fold and droop.'}
    </Caption>
  </>;
}

function CompareStep() {
  const [pick, setPick] = useState(null);
  return <>
    <Prompt kicker="Think">Your leg moves when muscle cells shorten. What changes shape in the sensitive plant?</Prompt>
    <div className="cl-pair">
      <Picture src={muscleImg} w={600} h={1010} alt="Muscle fibres" zoom={{ x: 0, y: 0, w: 600, h: 290 }} maxHeight={240} />
      <Picture src={mimosaClosedImg} w={1000} h={750} alt="Folded sensitive plant" maxHeight={240} />
    </div>
    <Predict question="What changes shape in the plant?" answer="water" onReveal={setPick} options={[{ value: 'muscle', label: 'Special muscle proteins' }, { value: 'water', label: 'Cells gain or lose water' }, { value: 'growth', label: 'New cells grow' }]} />
    {!pick ? <Caption term="Compare">Animals use muscle tissue. Plants have no muscle tissue.</Caption>
      : pick === 'water' ? <Caption term="Different ways to move">Animal muscle cells shorten because special proteins rearrange. Plant cells swell or shrink as water moves in or out.</Caption>
      : <Caption tone="warn" term="Not in the plant">{pick === 'muscle' ? 'Plants have no muscle tissue or muscle proteins.' : 'The folding takes seconds. Growth is far slower.'}</Caption>}
  </>;
}

/* =====================================================================
   6.2.2 Movement due to growth
   ===================================================================== */

const LIGHT_SIDES = [{ value: 'left', label: 'Light from the left' }, { value: 'top', label: 'Light from above' }, { value: 'right', label: 'Light from the right' }];
const HORMONE_TARGETS = [
  { id: 'tip', label: 'Shoot tip', x: 395, y: 25, w: 125, h: 70, tag: { x: 540, y: 62, anchor: 'start', size: 34, color: '#fff' } },
  { id: 'leaf', label: 'Young leaves', x: 390, y: 100, w: 130, h: 105, tag: { x: 540, y: 160, anchor: 'start', size: 34, color: '#fff' } },
  { id: 'stem', label: 'Stem', x: 410, y: 210, w: 80, h: 130, tag: { x: 395, y: 280, anchor: 'end', size: 34, color: '#fff' } },
  { id: 'seed', label: 'Seed', x: 520, y: 330, w: 220, h: 200, tag: { x: 760, y: 440, anchor: 'start', size: 34, color: '#fff' } },
];

function TropismLesson() {
  const steps = [{ id: 'light', title: 'Shoots and light' }, { id: 'auxin', title: 'How auxin bends a shoot' }, { id: 'gravity', title: 'Roots down, shoots up' }, { id: 'more', title: 'Touch and chemicals' }, { id: 'hormones', title: 'Plant hormones' }];
  const [step, setStep] = useTopicLesson(steps);
  return <Lesson section="6.2.2 Movement Due to Growth" title="Movement Due to Growth" steps={steps} step={step} onStep={setStep} credits={credits}>
    {step === 'light' && <LightStep />}
    {step === 'auxin' && <AuxinStep />}
    {step === 'gravity' && <GravityStep />}
    {step === 'more' && <MoreTropismsStep />}
    {step === 'hormones' && <DropCards img={seedlingImg} w={1000} h={750} alt="Bean seedling with drop places on the shoot tip, young leaves, stem and seed" targets={HORMONE_TARGETS}
      cards={PLANT_HORMONES.map((h) => ({ id: h.id, label: h.name }))} verdict={(c, part) => { const v = plantHormoneVerdict(c, part); return { correct: v.correct, reason: v.correct ? v.reason : `Not here. ${v.reason}` }; }}
      prompt="Drag each plant hormone to where it acts or collects. You can also tap a card, then tap a place."
      intro={{ term: 'Plant hormones', text: 'Plant hormones are made away from where they act and diffuse to the area of action.' }}
      finish={{ term: 'Promote and inhibit', text: 'Auxin, gibberellins and cytokinins promote growth. Abscisic acid inhibits growth.' }} />}
  </Lesson>;
}

function LightStep() {
  const [pick, setPick] = useState(null);
  return <>
    <Prompt kicker="Predict">Activity 6.2: light comes from one side only. Which way will the shoots grow?</Prompt>
    <Predict question="Which way will the shoots grow?" answer="towards" onReveal={setPick} options={[{ value: 'towards', label: 'Towards the light' }, { value: 'away', label: 'Away from the light' }, { value: 'up', label: 'Straight up' }]} />
    <LightOnions lean={pick ? 24 : null} />
    {!pick ? <Caption term="Phototropism">The onion shoots have grown for some days with light from the left.</Caption>
      : pick === 'towards' ? <Caption term="Shoots bend towards light">Shoots bend towards light and roots bend away from it. Old parts keep their shape; only new growth changes direction.</Caption>
      : <Caption tone="warn" term="Look at the photo">The green arrows follow the shoots. They lean towards the light.</Caption>}
  </>;
}

function AuxinStep() {
  const [side, setSide] = useState('left');
  const angle = side === 'left' ? -90 : side === 'right' ? 90 : 0;
  const shaded = auxinShadedShare(angle);
  const shadeX = side === 'left' ? 478 : side === 'right' ? 422 : null;
  const dots = Array.from({ length: 10 }, (_, i) => ({ y: 120 + i * 22, x: shadeX ?? (i % 2 ? 425 : 475) }));
  return <>
    <Prompt kicker="Try">Shine light on the shoot from one side. Where does auxin collect?</Prompt>
    <Segments value={side} onChange={setSide} options={LIGHT_SIDES} label="Light direction" />
    <Picture src={seedlingImg} w={1000} h={750} alt="Bean seedling shoot with auxin shown" zoom={{ x: 250, y: 20, w: 400, h: 360 }}>
      {side === 'left' && [100, 200, 300].map((y) => <Arrow key={y} x1={260} y1={y} x2={385} y2={y} color="#f2b705" width={7} head={22} />)}
      {side === 'right' && [100, 200, 300].map((y) => <Arrow key={y} x1={640} y1={y} x2={515} y2={y} color="#f2b705" width={7} head={22} />)}
      {side === 'top' && [380, 450, 520].map((x) => <Arrow key={x} x1={x} y1={-20} x2={x} y2={30} color="#f2b705" width={7} head={22} />)}
      {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={8} fill={ORANGE} stroke="#fff" strokeWidth="2" pointerEvents="none" />)}
      {shadeX && <path d={`M450 340 Q450 200 ${side === 'left' ? 330 : 570} 70`} fill="none" stroke={GREEN} strokeWidth="6" strokeDasharray="14 9" pointerEvents="none" />}
      <Tag x={270} y={360} anchor="start" size={20} color="#fff">Auxin on shaded side: {Math.round(shaded * 100)}%</Tag>
    </Picture>
    <Caption term={shadeX ? 'Bends towards light' : 'Grows straight'}>
      {shadeX ? `Auxin, made at the shoot tip, diffuses to the shady ${side === 'left' ? 'right' : 'left'} side. Cells there grow longer, so the shoot bends towards the light (dashed line).`
        : 'With light from above, auxin is even on both sides. Both sides grow equally and the shoot grows straight.'}
    </Caption>
  </>;
}

function GravityStep() {
  const [view, setView] = useState('seedling');
  const [tapped, setTapped] = useState({});
  const parts = [
    { id: 'shoot', label: 'Shoot', x: 395, y: 30, w: 125, h: 320 },
    { id: 'root', label: 'Root', x: 280, y: 440, w: 400, h: 290 },
  ];
  const last = tapped.last;
  return <>
    <Prompt kicker="Explore">{view === 'seedling' ? 'Tap the shoot and the root. Which way does each grow?' : 'This plant fell over. Look at the new growth.'}</Prompt>
    <Segments value={view} onChange={setView} options={[{ value: 'seedling', label: 'Seedling' }, { value: 'fallen', label: 'Fallen plant' }]} label="Picture" />
    {view === 'seedling' ? <Picture src={seedlingImg} w={1000} h={750} alt="Bean seedling: shoot up, roots down" parts={parts} onPart={(id) => setTapped({ ...tapped, [id]: true, last: id })}>
      <Arrow x1={880} y1={150} x2={880} y2={560} color="#9aa5b1" width={8} head={28} /><Tag x={880} y={120}>Gravity</Tag>
      {tapped.shoot && <><Arrow x1={560} y1={260} x2={560} y2={40} color={GREEN} width={8} head={28} /><Tag x={575} y={150} anchor="start" color="#fff">Away from gravity</Tag></>}
      {tapped.root && <><Arrow x1={230} y1={470} x2={230} y2={700} color={ORANGE} width={8} head={28} /><Tag x={215} y={600} anchor="end" color="#fff">Towards gravity</Tag></>}
    </Picture>
      : <Picture src={kalanchoeImg} w={1000} h={750} alt="Fallen Kalanchoe plant whose branches turn upwards">
        <Arrow x1={640} y1={425} x2={380} y2={500} color="#fff" width={7} head={24} dashed />
        {[[790, 330, 800, 150], [430, 380, 430, 110], [125, 470, 95, 280]].map(([x1, y1, x2, y2]) => <Arrow key={x1} x1={x1} y1={y1} x2={x2} y2={y2} color={GREEN} width={8} head={26} />)}
        <Tag x={520} y={540} color="#fff">Old stem: lying flat</Tag>
      </Picture>}
    {view === 'fallen' ? <Caption term="Shoots grow up again">The old stem lies flat, but new growth (green arrows) turns upwards, away from the pull of the earth.</Caption>
      : last ? <Caption term={last === 'shoot' ? 'Shoot: away from gravity' : 'Root: towards gravity'}>{last === 'shoot' ? 'The shoot grows upwards, away from the earth.' : 'The roots grow downwards, in the direction of gravity.'} This growth in response to gravity is geotropism.</Caption>
      : <Caption term="Geotropism">The pull of the earth is a stimulus too.</Caption>}
  </>;
}

const POLLEN_PATH = [[215, 70], [225, 150], [235, 250], [240, 350], [240, 430], [232, 525]];

// Onion shoots (photo 500 × 376) with light from the left. lean: degrees towards the light, or null to hide the arrows.
const ONION_BASES = [[140, 292, 1.15], [310, 290, 0.8], [465, 330, 0.55]];
function LightOnions({ lean }) {
  return <Picture src={phototropismImg} w={500} h={376} alt="Onion shoots in soil bending towards light from the left">
    {[60, 120, 180].map((y) => <Arrow key={y} x1={0} y1={y - 30} x2={55} y2={y} color="#f2b705" width={4} head={13} />)}
    <Tag x={8} y={26} anchor="start" size={16}>Light</Tag>
    {lean != null && ONION_BASES.map(([x, y, k]) => {
      const r = (lean * k * Math.PI) / 180; const L = 200;
      return <g key={x} pointerEvents="none">
        <line x1={x} y1={y} x2={x} y2={y - L} stroke="#fff" strokeWidth="2.5" strokeDasharray="6 5" opacity="0.85" />
        <Arrow x1={x} y1={y} x2={x - Math.sin(r) * L} y2={y - Math.cos(r) * L} color={BLUE} width={4} head={14} />
      </g>;
    })}
  </Picture>;
}

function MoreTropismsStep() {
  const [view, setView] = useState('tendril');
  const [days, setDays] = useState(4);
  const coil = tendrilCoil(days);
  const p = pollenTubeProgress(days);
  const pt = pointOnPath(POLLEN_PATH, p);
  return <>
    <Prompt kicker="Explore">{view === 'tendril' ? 'A tendril touches a support. Move the days slider.' : 'A pollen grain lands on the stigma. Move the days slider.'}</Prompt>
    <Segments value={view} onChange={setView} options={[{ value: 'tendril', label: 'Tendril (touch)' }, { value: 'pollen', label: 'Pollen tube (chemicals)' }]} label="Example" />
    {view === 'tendril' ? <Picture src={tendrilImg} w={750} h={1000} alt="Tendril coiled into a spring" maxHeight={420}
      zoom={days < 2 ? { x: 150, y: 80, w: 450, h: 340 } : null} ring={{ cx: 375, cy: 480, rx: 120, ry: 330 }}>
      <Tag x={375} y={940} color="#fff">{coil.turns.toFixed(1)} turns</Tag>
    </Picture>
      : <Picture src={pollenImg} w={960} h={742} alt="Pollen tubes growing down the style to the ovules" zoom={{ x: 0, y: 0, w: 480, h: 742 }} maxHeight={420}>
        <polyline points={POLLEN_PATH.map((q, i) => (i / (POLLEN_PATH.length - 1) <= p ? q.join(',') : null)).filter(Boolean).concat([pt.join(',')]).join(' ')} fill="none" stroke={ORANGE} strokeWidth="9" strokeLinecap="round" pointerEvents="none" />
        <circle cx={pt[0]} cy={pt[1]} r={11} fill={ORANGE} stroke="#fff" strokeWidth="3" pointerEvents="none" />
      </Picture>}
    <Slider label="Days" value={days} min={0} max={6} step={0.5} onChange={setDays} format={(v) => `day ${v}`} left="Day 0" right="Day 6" />
    {view === 'tendril' ? <Caption term="Tendril coils">The part of the tendril touching the support grows more slowly than the part away from it. So the tendril circles around the support and clings to it.</Caption>
      : <Caption term={p >= 1 ? 'Chemotropism' : 'Growing to the ovule'}>{p >= 1 ? 'The pollen tube has reached the ovule. Growth towards chemicals is chemotropism.' : 'Chemicals from the ovule guide the pollen tube down the style.'}</Caption>}
  </>;
}

/* =====================================================================
   6.3 Hormones in animals
   ===================================================================== */

const GLAND_BOXES = {
  male: {
    img: maleImg, h: 800, view: { x: 30, y: 50, w: 620, h: 560 },
    parts: [
      { id: 'pituitary', x: 178, y: 118, w: 44, h: 36, zoom: { x: 50, y: 20, w: 300, h: 230 }, ring: { cx: 200, cy: 136, rx: 22, ry: 18 } },
      { id: 'thyroid', x: 183, y: 196, w: 44, h: 36, zoom: { x: 55, y: 105, w: 300, h: 230 }, ring: { cx: 205, cy: 214, rx: 22, ry: 18 } },
      { id: 'adrenal', x: 168, y: 322, w: 84, h: 38, zoom: { x: 60, y: 240, w: 300, h: 230 }, ring: { cx: 210, cy: 342, rx: 44, ry: 22 } },
      { id: 'pancreas', x: 160, y: 362, w: 74, h: 42, zoom: { x: 60, y: 260, w: 300, h: 230 }, ring: { cx: 196, cy: 380, rx: 40, ry: 22 } },
      { id: 'testes', x: 188, y: 536, w: 44, h: 36, zoom: { x: 60, y: 435, w: 300, h: 230 }, ring: { cx: 210, cy: 553, rx: 24, ry: 18 } },
    ],
  },
  female: {
    img: femaleImg, h: 760, view: { x: 20, y: 30, w: 640, h: 560 },
    parts: [
      { id: 'pituitary', x: 168, y: 110, w: 42, h: 34, zoom: { x: 40, y: 15, w: 300, h: 230 }, ring: { cx: 188, cy: 127, rx: 22, ry: 18 } },
      { id: 'thyroid', x: 168, y: 188, w: 44, h: 34, zoom: { x: 45, y: 95, w: 300, h: 230 }, ring: { cx: 190, cy: 205, rx: 24, ry: 18 } },
      { id: 'adrenal', x: 150, y: 320, w: 82, h: 36, zoom: { x: 40, y: 240, w: 300, h: 230 }, ring: { cx: 190, cy: 338, rx: 44, ry: 22 } },
      { id: 'pancreas', x: 150, y: 360, w: 86, h: 46, zoom: { x: 45, y: 270, w: 300, h: 230 }, ring: { cx: 193, cy: 380, rx: 45, ry: 25 } },
      { id: 'ovaries', x: 150, y: 470, w: 82, h: 34, zoom: { x: 40, y: 375, w: 300, h: 230 }, ring: { cx: 190, cy: 487, rx: 44, ry: 18 } },
    ],
  },
};

const MATCH_TARGETS = [
  { id: 'pituitary', x: 165, y: 108, w: 70, h: 52 },
  { id: 'thyroid', x: 170, y: 186, w: 70, h: 56 },
  { id: 'adrenal', x: 160, y: 315, w: 100, h: 42 },
  { id: 'pancreas', x: 150, y: 360, w: 95, h: 50 },
  { id: 'testes', x: 172, y: 520, w: 76, h: 62 },
].map((t) => ({ ...t, label: glandById(t.id).name }));

function HormonesLesson() {
  const steps = [{ id: 'glands', title: 'Endocrine glands' }, { id: 'match', title: 'Which gland makes it?' }, { id: 'adrenaline', title: 'Adrenaline: fight or run' }, { id: 'iodine', title: 'Iodine and the thyroid' }, { id: 'sugar', title: 'Insulin and blood sugar' }];
  const [step, setStep] = useTopicLesson(steps);
  return <Lesson section="6.3 Hormones in Animals" title="Hormones in Animals" steps={steps} step={step} onStep={setStep} credits={credits}>
    {step === 'glands' && <GlandsStep />}
    {step === 'match' && <DropCards img={maleImg} w={1000} h={800} alt="Male endocrine glands with drop places" maxHeight={460} zoom={{ x: 40, y: 80, w: 330, h: 530 }}
      targets={MATCH_TARGETS}
      cards={GLANDS.filter((g) => GLAND_BOXES.male.parts.some((p) => p.id === g.id)).map((g) => ({ id: g.hormone, label: g.hormone }))}
      verdict={(hormone, glandId) => (hormoneMatches(hormone, glandId) ? { correct: true, reason: `${glandById(glandId).name}: ${glandById(glandId).fn.toLowerCase()}.` } : { correct: false, reason: `The ${glandById(glandId).name.toLowerCase()} makes ${glandById(glandId).hormone.toLowerCase()}, not ${hormone.toLowerCase()}.` })}
      prompt="Table 6.1: drag each hormone onto the gland that secretes it. You can also tap a card, then tap a gland."
      intro={{ term: 'Hormones', text: 'Endocrine glands secrete hormones directly into the blood. The blood carries them all over the body.' }}
      finish={{ term: 'Table 6.1 done', text: 'In females, the ovaries secrete oestrogen. The hypothalamus releases hormones that make the pituitary release its hormones.' }} />}
    {step === 'adrenaline' && <AdrenalineStep />}
    {step === 'iodine' && <IodineStep />}
    {step === 'sugar' && <SugarStep />}
  </Lesson>;
}

function GlandsStep() {
  const [sex, setSex] = useState('female');
  const [id, setId] = useState(null);
  const set = GLAND_BOXES[sex];
  const parts = set.parts.map((p) => ({ ...p, label: glandById(p.id).name }));
  const p = parts.find((x) => x.id === id);
  const g = id && glandById(id);
  return <>
    <Prompt kicker="Explore">Activity 6.3: tap a gland on the body to zoom in.</Prompt>
    <Segments value={sex} onChange={(v) => { setSex(v); setId(null); }} options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }]} label="Body" />
    <Picture src={set.img} w={1000} h={set.h} alt={`Endocrine glands in a ${sex} body`} parts={parts} activePart={id} onPart={setId} zoom={p ? p.zoom : set.view} ring={p?.ring} maxHeight={440} />
    <Row>{p && <Button ghost onClick={() => setId(null)}>Whole body</Button>}<span className="lk-count">{parts.length} glands to find</span></Row>
    {g ? <Caption term={`${g.name} → ${g.hormone}`}>{g.fn}.</Caption>
      : <Caption term="Endocrine system">Hormones are a second way of control and coordination. Tap the pituitary, thyroid, adrenal glands, pancreas and {sex === 'female' ? 'ovaries' : 'testes'}.</Caption>}
  </>;
}

function AdrenalineStep() {
  const [level, setLevel] = useState(0);
  const r = adrenalineResponse(level / 100);
  return <>
    <Prompt kicker="Try">A squirrel sees danger. Raise the adrenaline in the blood.</Prompt>
    <Picture src={femaleImg} w={1000} h={760} alt="Adrenal glands above the kidneys" zoom={{ x: 40, y: 240, w: 300, h: 220 }} ring={{ cx: 190, cy: 338, rx: 48, ry: 26 }} maxHeight={320}>
      {level > 10 && [0, 1, 2].map((i) => <circle key={i} cx={170 + i * 20} cy={360 + ((level / 8 + i * 9) % 40)} r={2.5} fill={RED} opacity={level / 100} pointerEvents="none" />)}
    </Picture>
    <Slider label="Adrenaline" value={level} min={0} max={100} onChange={setLevel} left="Calm" right="Scared" />
    <div className="cl-meters">
      <Meter label="Heart rate" value={r.heartRate} max={140} unit=" /min" color={RED} />
      <Meter label="Breathing rate" value={r.breathingRate} max={30} unit=" /min" color={BLUE} />
      <Meter label="Blood to skeletal muscles" value={r.bloodToMuscles} max={80} unit="%" color={GREEN} />
      <Meter label="Blood to digestive system and skin" value={r.bloodToDigestionAndSkin} max={40} unit="%" color={ORANGE} />
    </div>
    <Caption term="Adrenaline">Secreted by the adrenal glands into the blood. The heart beats faster, breathing speeds up, and blood is sent to the muscles. The body is ready to fight or run (values illustrative).</Caption>
  </>;
}

function IodineStep() {
  const [iodine, setIodine] = useState(100);
  const th = thyroidResponse(iodine / 100);
  return <>
    <Prompt kicker="Try">Change the iodine in the diet. Iodised salt gives enough iodine.</Prompt>
    <div className="cl-pair">
      <Picture src={maleImg} w={1000} h={800} alt="Thyroid gland in the neck" zoom={{ x: 85, y: 120, w: 240, h: 190 }} ring={{ cx: 205, cy: 214, rx: 24 + th.neckSwelling * 10, ry: 20 + th.neckSwelling * 8 }} maxHeight={300} />
      <Picture src={goitreImg} w={1000} h={750} alt="Person with goitre: a swelling in the neck" maxHeight={300}>
        {th.goitre && <ellipse cx={470} cy={470} rx={230} ry={120} fill="none" stroke="#fff" strokeWidth="7" strokeDasharray="16 10" pointerEvents="none" />}
      </Picture>
    </div>
    <Slider label="Iodine in the diet" value={iodine} min={0} max={100} onChange={setIodine} format={() => `thyroxin ${Math.round(th.thyroxin * 100)}%`} left="Too little" right="Iodised salt" />
    <Caption tone={th.goitre ? 'warn' : 'good'} term={th.goitre ? 'Goitre' : 'Enough thyroxin'}>
      {th.goitre ? 'Without enough iodine the thyroid cannot make thyroxin. The thyroid in the neck swells: this is goitre (photo).' : 'Iodine is needed to make thyroxin. Thyroxin controls carbohydrate, protein and fat metabolism for growth.'}
    </Caption>
  </>;
}

// Blood sugar chart in its own white panel (thin lines on white).
function SugarChart({ samples, t, injectAt }) {
  const W = 640; const H = 260; const pad = { l: 56, r: 16, t: 16, b: 40 };
  const x = (m) => pad.l + (m / 240) * (W - pad.l - pad.r);
  const y = (s) => pad.t + (1 - (s - 50) / (250 - 50)) * (H - pad.t - pad.b);
  const d = samples.filter((s) => s.t <= t).map((s, i) => `${i ? 'L' : 'M'}${x(s.t).toFixed(1)} ${y(s.sugar).toFixed(1)}`).join(' ');
  const now = samples[Math.min(t, samples.length - 1)];
  return <svg viewBox={`0 0 ${W} ${H}`} className="cl-chart" role="img" aria-label={`Blood sugar ${Math.round(now.sugar)} mg/dL at ${t} minutes`}>
    <rect x={x(0)} y={y(SUGAR_BAND.high)} width={x(240) - x(0)} height={y(SUGAR_BAND.low) - y(SUGAR_BAND.high)} fill="#e7f3ec" />
    <text x={x(236)} y={y(SUGAR_BAND.high) + 16} textAnchor="end" className="cl-chart-note">normal range</text>
    {[50, 100, 150, 200, 250].map((v) => <g key={v}><line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#eef0f3" /><text x={pad.l - 8} y={y(v) + 4} textAnchor="end" className="cl-chart-axis">{v}</text></g>)}
    {[0, 60, 120, 180, 240].map((m) => <text key={m} x={x(m)} y={H - 18} textAnchor="middle" className="cl-chart-axis">{m}</text>)}
    <text x={(W + pad.l) / 2} y={H - 2} textAnchor="middle" className="cl-chart-axis">minutes</text>
    <text x={14} y={H / 2} textAnchor="middle" className="cl-chart-axis" transform={`rotate(-90 14 ${H / 2})`}>mg/dL</text>
    <line x1={x(20)} x2={x(20)} y1={pad.t} y2={H - pad.b} stroke="#9aa5b1" strokeDasharray="4 4" /><text x={x(20) + 4} y={pad.t + 12} className="cl-chart-note">meal</text>
    {injectAt != null && <><line x1={x(injectAt)} x2={x(injectAt)} y1={pad.t} y2={H - pad.b} stroke={BLUE} strokeDasharray="4 4" /><text x={x(injectAt) + 4} y={pad.t + 26} className="cl-chart-note" fill={BLUE}>insulin</text></>}
    <path d={d} fill="none" stroke={RED} strokeWidth="3" />
    <circle cx={x(now.t)} cy={y(now.sugar)} r="6" fill={RED} stroke="#fff" strokeWidth="2" />
  </svg>;
}

function SugarStep() {
  const [body, setBody] = useState('healthy');
  const [t, setT] = useState(0);
  const [injectAt, setInjectAt] = useState(null);
  const capacity = body === 'healthy' ? 1 : 0.15;
  const samples = useMemo(() => simulateBloodSugar({ capacity, minutes: 240, injectAt }), [capacity, injectAt]);
  const now = samples[t];
  const high = now.sugar > SUGAR_BAND.high;
  return <>
    <Prompt kicker="Try">Eat a meal at minute 20. Move the time slider and watch the blood sugar.</Prompt>
    <Segments value={body} onChange={(v) => { setBody(v); setInjectAt(null); }} options={[{ value: 'healthy', label: 'Healthy pancreas' }, { value: 'diabetes', label: 'Too little insulin' }]} label="Pancreas" />
    <div className="cl-pair cl-pair-chart">
      <SugarChart samples={samples} t={t} injectAt={injectAt} />
      <Picture src={insulinImg} w={960} h={720} alt="Insulin pen and syringe used to inject insulin" maxHeight={240} />
    </div>
    <Slider label="Time" value={t} min={0} max={240} step={5} onChange={setT} format={(v) => `${v} min · ${Math.round(now.sugar)} mg/dL`} left="0 min" right="240 min" />
    {body === 'diabetes' && <Row><Button disabled={injectAt != null || t > 200} onClick={() => setInjectAt(t)}>Inject insulin now</Button>{injectAt != null && <Button ghost onClick={() => setInjectAt(null)}>Undo injection</Button>}</Row>}
    {body === 'healthy' ? <Caption term={t < 25 ? 'Before the meal' : high ? 'Sugar rises' : 'Feedback brings it back'}>{t < 25 ? 'Sugar from food will soon enter the blood.' : high ? 'Cells of the pancreas detect the high sugar and produce more insulin.' : 'Insulin lowers the sugar. As it falls, insulin secretion is reduced. This is a feedback mechanism.'}</Caption>
      : injectAt != null ? <Caption term="Insulin injection">The injected insulin brings the blood sugar down. This is why some people with diabetes take insulin injections.</Caption>
      : <Caption tone={high ? 'warn' : 'good'} term="Diabetes">The pancreas secretes too little insulin, so the blood sugar rises and stays high. Try an insulin injection.</Caption>}
  </>;
}

/* =====================================================================
   Quick checks and the lab
   ===================================================================== */

const LESSONS = {
  neuron: NeuronLesson,
  reflex: ReflexLesson,
  brain: BrainLesson,
  protection: ProtectionLesson,
  muscle: MuscleLesson,
  'plant-compare': PlantsLesson,
  mimosa: MimosaLesson,
  tropism: TropismLesson,
  hormones: HormonesLesson,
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

// The studio passes `paused` (it starts paused); these lessons run on the student's own actions and ignore it.
export default function CoordinationLab({ topicId, onSimulationActivity }) {
  const mode = TOPIC_MODE[topicId] || 'neuron';
  const LessonComp = LESSONS[mode];
  return <div className={`cl-lab cl-mode-${mode}`}>
    <LessonComp />
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[mode]} />
  </div>;
}
