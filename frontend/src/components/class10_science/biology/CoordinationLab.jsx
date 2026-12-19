import React, { useEffect, useMemo, useState } from 'react';
import '../physics/OpticsLabs.css';
import './CoordinationLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import {
  TOPIC_MODE, clamp, impulseRoute, reflexTiming, heatExposure, THINKING_MS, BRAIN_REGIONS, BRAIN_TASKS, regionForTask,
  shockReachingTissue, muscleCellState, leafletFold, motorCellWater, MIMOSA_SPREAD_MS, MIMOSA_FOLD_MS, plantMovement,
  tropismTargets, growOrgan, extendOrgan, rotateOrgan, auxinShadedShare, tendrilCoil, pollenTubeProgress,
  PLANT_HORMONES, plantHormoneResponse, GLANDS, glandById, thyroidResponse, growthOutcome, adrenalineResponse,
  simulateBloodSugar, summariseBloodSugar, pubertyHormone,
} from './coordinationModel.js';

const INK = '#29343b';
const MUTED = '#667078';
const GREEN = '#56856b';
const DARK_GREEN = '#385f4b';
const WARM = '#bd752b';
const TEAL = '#287f88';
const PAPER = '#fffefa';

// ---------- shared animation helpers ----------
function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Runs a clock from 0 to `duration` ms each time `start()` is called. Reduced motion jumps to the end state. */
function useTimeline(duration) {
  const [run, setRun] = useState(0);
  const [t, setT] = useState(null);
  useEffect(() => {
    if (!run) return undefined;
    if (prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function') { setT(duration); return undefined; }
    let frame = 0;
    let begin = null;
    const tick = (now) => {
      if (begin === null) begin = now;
      const elapsed = now - begin;
      setT(Math.min(duration, elapsed));
      if (elapsed < duration) frame = window.requestAnimationFrame(tick);
    };
    setT(0);
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [run, duration]);
  return {
    t,
    started: t !== null,
    running: t !== null && t < duration,
    done: t !== null && t >= duration,
    start: () => setRun((value) => value + 1),
    reset: () => { setRun(0); setT(null); },
  };
}

function pointAlong(points, fraction) {
  if (points.length === 1) return points[0];
  const lengths = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const l = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    lengths.push(l); total += l;
  }
  let target = clamp(fraction, 0, 1) * total;
  for (let i = 0; i < lengths.length; i += 1) {
    if (target <= lengths[i] || i === lengths.length - 1) {
      const f = lengths[i] ? clamp(target / lengths[i], 0, 1) : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * f, points[i][1] + (points[i + 1][1] - points[i][1]) * f];
    }
    target -= lengths[i];
  }
  return points[points.length - 1];
}

const toPath = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

function RangeControl({ label, value, unit, min, max, step = 1, onChange, display }) {
  return <label>{label}<output>{display ?? `${value} ${unit}`}</output><input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}
function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }
function Toggle({ on, onClick, children }) { return <button type="button" className={on ? 'active' : ''} aria-pressed={on} onClick={onClick}>{children}</button>; }
function Action({ onClick, disabled, children }) { return <button type="button" className="cc-action" disabled={disabled} onClick={onClick}>{children}</button>; }

/** Keyboard + mouse handler for clickable SVG parts. */
function svgButton(onActivate, label, pressed) {
  return {
    role: 'button', tabIndex: 0, 'aria-label': label, 'aria-pressed': pressed, className: 'cc-hit',
    onClick: onActivate,
    onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onActivate(); } },
  };
}

function Arrow({ id, color }) {
  return <marker id={id} markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill={color} /></marker>;
}

// ---------- main component ----------
const HEADINGS = {
  neuron: { title: 'How a nerve impulse travels', lead: 'Stimulate a dendrite and follow the impulse across the synapse.', formula: 'Dendrite → Cell body → Axon → Nerve ending ⇢ Synapse' },
  reflex: { title: 'Reflex arc: hand on a flame', lead: 'Touch the flame. Compare the spinal-cord shortcut with thinking first.', formula: 'Receptor → Sensory neuron → Spinal cord → Motor neuron → Muscle' },
  brain: { title: 'Parts of the human brain', lead: 'Pick an action to light the part that controls it, or click a part.', formula: 'Fore-brain · Mid-brain · Hind-brain' },
  protection: { title: 'How the brain and spinal cord are protected', lead: 'Remove a layer, then give the head and back a bump.', formula: 'Skull + fluid-filled balloon · Vertebral column' },
  muscle: { title: 'How nervous tissue causes action', lead: 'Send an impulse to the muscle and watch its cells shorten.', formula: 'Impulse → proteins rearrange → muscle cell shortens' },
  'plant-compare': { title: 'Two kinds of movement in plants', lead: 'Touch the chhui-mui. Grow the seedling, then stop its growth.', formula: 'Chhui-mui: no growth · Seedling: growth' },
  mimosa: { title: 'Chhui-mui: the sensitive plant', lead: 'Touch any leaflet and watch where the leaf moves.', formula: 'Touch → signal cell to cell → cells lose water → leaflets fold' },
  tropism: { title: 'Movement due to growth', lead: 'Change the stimulus, then let the plant grow.', formula: 'Tropism: growth towards or away from a stimulus' },
  hormones: { title: 'Hormones in animals', lead: 'Click a gland. Change its input and watch the body respond.', formula: 'Gland → hormone in blood → target organ' },
};

export default function CoordinationLab({ topicId, onSimulationActivity }) {
  const mode = TOPIC_MODE[topicId] || 'neuron';
  const heading = HEADINGS[mode];
  const Scene = SCENES[mode];
  return (
    <section className={`optics-lab cc-lab cc-mode-${mode}`} aria-label={heading.title}>
      <div className="optics-lab-heading">
        <div><span className="optics-eyebrow">CLASS 10 · CONTROL AND COORDINATION</span><h2>{heading.title}</h2><p>{heading.lead}</p></div>
        <span className="optics-formula">{heading.formula}</span>
      </div>
      <Scene />
      <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[mode]} />
    </section>
  );
}

// ---------- 6.1 Neuron ----------
const NEURON_X = [
  ['dendrite-1', 60, 118], ['cell-body-1', 118, 182], ['axon-1', 182, 392], ['ending-1', 392, 428], ['synapse', 428, 458],
  ['dendrite-2', 458, 488], ['cell-body-2', 488, 552], ['axon-2', 552, 732], ['ending-2', 732, 770],
];
const RECEPTORS = {
  heat: { label: 'Heat receptor in skin', short: 'Hot object' },
  taste: { label: 'Gustatory receptor (taste)', short: 'Sugar on tongue' },
  smell: { label: 'Olfactory receptor (smell)', short: 'Agarbatti smell' },
};

function NeuronScene() {
  const [start, setStart] = useState(1);
  const [receptor, setReceptor] = useState('heat');
  const clock = useTimeline(4200);
  const route = useMemo(() => impulseRoute(start), [start]);
  const path = start === 1
    ? [[72, 150], [150, 200], [392, 200], [428, 200], [458, 200], [520, 200], [732, 200], [770, 200]]
    : [[458, 200], [520, 200], [732, 200], [770, 200]];
  const progress = clock.started ? clock.t / 4200 : 0;
  const [x, y] = pointAlong(path, progress);
  const partId = clock.started ? (NEURON_X.find(([, a, b]) => x >= a && x < b) || NEURON_X[NEURON_X.length - 1])[0] : null;
  const part = route.find((p) => p.id === partId) || null;
  const passed = (id) => clock.started && route.some((p) => p.id === id) && x >= NEURON_X.find(([pid]) => pid === id)[1];
  const chemical = part?.signal === 'chemical';
  const muscleShort = clock.done;
  const neuronStroke = (n) => (clock.started && route.some((p) => p.neuron === n) ? DARK_GREEN : '#8e9a92');
  const fire = (n) => { setStart(n); clock.start(); };
  const desc = !clock.started ? 'Two neurons joined by a synapse, ending on a muscle cell. No impulse yet.'
    : `Impulse started at neuron ${start}. Now at the ${part?.label.toLowerCase() ?? 'muscle'}: ${part?.signal ?? 'chemical'} signal.${start === 2 ? ' Neuron 1 stays inactive.' : ''}`;

  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={desc}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      <defs><Arrow id="cc-n-arrow" color={MUTED} /></defs>
      {/* neuron 1 */}
      <g stroke={neuronStroke(1)} strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M150 200 L72 150 M150 200 L66 205 M150 200 L84 258 M100 168 L86 132 M98 230 L70 238" />
        <path d="M182 200 H392" />
        <path d="M392 200 L426 180 M392 200 L428 200 M392 200 L426 222" />
      </g>
      {[212, 262, 312, 352].map((mx) => <rect key={mx} x={mx} y="191" width="34" height="18" rx="9" fill="#e7e2d5" stroke={neuronStroke(1)} strokeWidth="2" />)}
      <circle cx="150" cy="200" r="32" fill={passed('cell-body-1') ? '#dfeadf' : PAPER} stroke={neuronStroke(1)} strokeWidth="4" />
      <circle cx="150" cy="200" r="10" fill={neuronStroke(1)} />
      {/* synapse gap */}
      <rect x="428" y="165" width="30" height="70" fill="#e9f2f3" stroke={TEAL} strokeDasharray="4 4" />
      {/* neuron 2 */}
      <g stroke={neuronStroke(2)} strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M520 200 L460 180 M520 200 L458 200 M520 200 L460 222" />
        <path d="M552 200 H732" />
        <path d="M732 200 L766 182 M732 200 L768 200 M732 200 L766 218" />
      </g>
      {[572, 622, 672].map((mx) => <rect key={mx} x={mx} y="191" width="34" height="18" rx="9" fill="#e7e2d5" stroke={neuronStroke(2)} strokeWidth="2" />)}
      <circle cx="520" cy="200" r="32" fill={passed('cell-body-2') ? '#dfeadf' : PAPER} stroke={neuronStroke(2)} strokeWidth="4" />
      <circle cx="520" cy="200" r="10" fill={neuronStroke(2)} />
      {/* muscle cell */}
      <rect x={772} y={muscleShort ? 172 : 160} width={muscleShort ? 52 : 52} height={muscleShort ? 56 : 80} rx="12" fill="#e9d3c6" stroke="#9b6843" strokeWidth="3" className="cc-smooth" />
      <text x="798" y="272" textAnchor="middle" className="lab-label muted">Muscle</text>
      <text x="798" y="290" textAnchor="middle" className="lab-label muted">cell</text>
      {/* stimulus at dendrite tip */}
      <g {...svgButton(() => fire(1), `Stimulate neuron 1: ${RECEPTORS[receptor].short}`, undefined)}>
        <circle cx="66" cy="140" r="24" fill={receptor === 'heat' ? '#f3d9c2' : receptor === 'taste' ? '#f1ece0' : '#e7ecef'} stroke={WARM} strokeWidth="2" />
        <text x="66" y="145" textAnchor="middle" className="cc-small">{receptor === 'heat' ? 'heat' : receptor === 'taste' ? 'sugar' : 'smell'}</text>
      </g>
      <g {...svgButton(() => fire(2), 'Stimulate the dendrite of neuron 2', undefined)}>
        <circle cx="470" cy="148" r="14" fill={PAPER} stroke={TEAL} strokeWidth="2" />
        <text x="470" y="153" textAnchor="middle" className="cc-small">2</text>
      </g>
      {/* labels */}
      <text x="40" y="104" className="lab-label">{RECEPTORS[receptor].label}</text>
      <text x="80" y="300" className="lab-label muted">Dendrite</text>
      <text x="125" y="262" className="lab-label muted">Cell body</text>
      <text x="270" y="240" className="lab-label muted">Axon</text>
      <text x="352" y="160" className="lab-label muted">Nerve ending</text>
      <text x="443" y="258" textAnchor="middle" className="lab-label" fill={TEAL}>Synapse</text>
      <text x="150" y="60" className="lab-label">Neuron 1</text>
      <text x="520" y="60" className="lab-label">Neuron 2</text>
      {/* chemicals crossing the gap */}
      {chemical && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x - 10 + (i % 3) * 9} cy={186 + i * 7} r="4" fill={TEAL} />)}
      {clock.running && !chemical && <circle cx={x} cy={y} r="11" fill={WARM} className="cc-glow" />}
      {/* travel direction */}
      <path d="M190 345 H690" stroke={MUTED} strokeWidth="2" markerEnd="url(#cc-n-arrow)" />
      <text x="440" y="335" textAnchor="middle" className="lab-label muted">Impulses travel this way only</text>
      <text x="440" y="385" textAnchor="middle" className="lab-label">{!clock.started ? 'Click the stimulus or use the buttons below' : clock.done ? `Message delivered to the muscle cell${start === 2 ? ' · neuron 1 never fired' : ''}` : `${part?.label}: ${part?.signal} signal`}</text>
    </svg></div>
    <div className="circuit-parts cc-row">
      <Action onClick={() => fire(1)} disabled={clock.running}>Stimulate neuron 1 (dendrite)</Action>
      <Action onClick={() => fire(2)} disabled={clock.running}>Stimulate neuron 2 (dendrite)</Action>
    </div>
    <div className="optics-controls">
      <label>Receptor at the dendrite tip<select value={receptor} onChange={(e) => { setReceptor(e.target.value); clock.reset(); }}>{Object.entries(RECEPTORS).map(([k, r]) => <option key={k} value={k}>{r.short} · {r.label}</option>)}</select></label>
    </div>
    <div className="optics-results">
      <Result label="Impulse is in" value={part ? `${part.label}${part.neuron ? ` (neuron ${part.neuron})` : ''}` : clock.done ? 'Muscle cell' : '—'} />
      <Result label="Type of signal" value={part ? (part.signal === 'chemical' ? 'Chemical' : 'Electrical') : '—'} />
      <Result label="Neuron 1" value={!clock.started ? 'Resting' : start === 1 ? 'Fired' : 'Not reached'} />
    </div>
    <p className="optics-explanation">{start === 2 && clock.started
      ? 'Chemicals are released only at the end of an axon, so the impulse from neuron 2 cannot cross back into neuron 1.'
      : 'Information is acquired at the dendrite tip and travels as an electrical impulse to the axon end. There it releases chemicals that cross the synapse and start a new impulse.'}</p>
  </>;
}

// ---------- 6.1.1 Reflex arc ----------
const REFLEX_SLOW = 30; // animation is 30 times slower than real time

function ReflexScene() {
  const [path, setPath] = useState('reflex');
  const timing = useMemo(() => reflexTiming(path), [path]);
  const duration = timing.totalMs * REFLEX_SLOW + 1600;
  const clock = useTimeline(duration);
  const realMs = clock.started ? Math.min(clock.t / REFLEX_SLOW, timing.totalMs + 1600 / REFLEX_SLOW) : 0;
  const withdrawn = clock.started && realMs >= timing.totalMs;
  const contactMs = clock.started ? Math.min(realMs, timing.totalMs) : 0;
  const heat = heatExposure(contactMs);

  const sensory = [[118, 302], [250, 330], [400, 300], [430, 266]];
  const relay = [[430, 266], [452, 252], [470, 262]];
  const motor = [[470, 262], [360, 205], [250, 210], [205, 226]];
  const up = [[430, 266], [438, 200], [438, 96]];
  const down = [[462, 96], [462, 200], [470, 262]];
  const upMs = (timing.centreMs - THINKING_MS - 4) / 2;
  const phases = path === 'reflex'
    ? [[sensory, timing.sensoryMs], [relay, timing.centreMs], [motor, timing.motorMs]]
    : [[sensory, timing.sensoryMs], [up, upMs], [[[450, 80]], THINKING_MS + 4], [down, upMs], [motor, timing.motorMs]];
  let dot = null; let inBrain = false; let label = '';
  if (clock.started && !withdrawn) {
    let acc = 0;
    const names = path === 'reflex' ? ['Sensory neuron', 'Relay neuron in spinal cord', 'Motor neuron'] : ['Sensory neuron', 'Up the spinal cord', 'Brain is thinking', 'Down the spinal cord', 'Motor neuron'];
    for (let i = 0; i < phases.length; i += 1) {
      const [pts, ms] = phases[i];
      if (realMs <= acc + ms || i === phases.length - 1) {
        dot = pointAlong(pts, (realMs - acc) / ms); label = names[i]; inBrain = names[i] === 'Brain is thinking';
        break;
      }
      acc += ms;
    }
  }
  // In the reflex arc the information also goes on to the brain (after the hand has already moved).
  const afterMs = realMs - timing.sensoryMs;
  const echo = path === 'reflex' && clock.started && afterMs > 0 ? pointAlong(up, afterMs / 12) : null;
  const desc = `${path === 'reflex' ? 'Reflex arc through the spinal cord' : 'Path through the brain'}. ${!clock.started ? 'Hand is near a flame.' : withdrawn ? `Hand withdrawn after ${timing.totalMs.toFixed(0)} milliseconds.` : `Signal in ${label}.`}`;

  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={desc}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      {/* flame */}
      <rect x="60" y="340" width="36" height="46" rx="4" fill="#efe6d2" stroke="#b9a989" />
      <path d="M78 338 C62 318 74 300 78 284 C84 300 96 316 78 338Z" fill="#e8a04b" stroke={WARM} className="cc-flicker" />
      {/* arm */}
      <g transform={`rotate(${withdrawn ? 35 : 0} 250 215)`} className="cc-smooth">
        <path d="M110 300 C140 290 190 250 250 215" stroke="#d9b79c" strokeWidth="30" strokeLinecap="round" fill="none" />
        <ellipse cx="110" cy="304" rx="24" ry="16" fill="#e2c3a8" stroke="#b28d70" strokeWidth="2" />
        <circle cx="118" cy="302" r="7" fill={clock.started ? WARM : PAPER} stroke={WARM} strokeWidth="2" />
        <ellipse cx="208" cy="226" rx="30" ry="15" fill={withdrawn ? '#c98466' : '#e0a98c'} stroke="#9b6843" strokeWidth="2" />
      </g>
      <path d="M250 215 C300 180 330 175 360 170" stroke="#d9b79c" strokeWidth="30" strokeLinecap="round" fill="none" />
      {/* nerves */}
      <path d={toPath(sensory)} stroke={TEAL} strokeWidth="4" fill="none" />
      <path d={toPath(motor)} stroke={WARM} strokeWidth="4" fill="none" />
      <path d={toPath(relay)} stroke={DARK_GREEN} strokeWidth="4" fill="none" />
      {/* spinal cord + brain */}
      <rect x="425" y="88" width="50" height="230" rx="22" fill="#e3e8e2" stroke="#7f938a" strokeWidth="2" />
      <ellipse cx="450" cy="266" rx="40" ry="32" fill="#eef1ec" stroke="#7f938a" strokeWidth="2" />
      <path d="M432 266 C440 248 460 248 468 266 C460 284 440 284 432 266Z" fill="#c9d3c9" />
      <path d={toPath(up)} stroke={path === 'brain' ? TEAL : '#a7c4c7'} strokeWidth="3" fill="none" strokeDasharray={path === 'brain' ? undefined : '5 5'} />
      {path === 'brain' && <path d={toPath(down)} stroke={WARM} strokeWidth="3" fill="none" />}
      <ellipse cx="450" cy="62" rx="74" ry="40" fill={inBrain ? '#f0dcc5' : '#e7e2d5'} stroke="#8c7b63" strokeWidth="3" className={inBrain ? 'cc-pulse' : ''} />
      <text x="450" y="67" textAnchor="middle" className="lab-label">Brain</text>
      {/* labels */}
      <text x="40" y="270" className="lab-label">Receptor (skin)</text>
      <text x="250" y="352" className="lab-label" fill={TEAL}>Sensory neuron</text>
      <text x="282" y="160" className="lab-label" fill={WARM}>Motor neuron</text>
      <text x="168" y="186" className="lab-label muted">Muscle</text>
      <text x="500" y="270" className="lab-label">Spinal cord</text>
      <text x="500" y="290" className="lab-label muted">relay neuron</text>
      {dot && <circle cx={dot[0]} cy={dot[1]} r="9" fill={WARM} className="cc-glow" />}
      {echo && <circle cx={echo[0]} cy={echo[1]} r="6" fill={TEAL} opacity=".7" />}
      {echo && afterMs / 12 >= 1 && <text x="530" y="110" className="lab-label muted">Information also reaches the brain</text>}
      {/* timer and heat meter */}
      <g transform="translate(610 170)">
        <rect width="200" height="150" rx="10" fill={PAPER} stroke="#d6d2c8" />
        <text x="16" y="30" className="lab-label">Hand on flame</text>
        <text x="16" y="66" className="cc-big">{contactMs.toFixed(0)} ms</text>
        <rect x="16" y="88" width="168" height="16" rx="8" fill="#ece7dc" />
        <rect x="16" y="88" width={168 * heat} height="16" rx="8" fill={heat > 0.6 ? '#b65d53' : WARM} />
        <text x="16" y="132" className="lab-label muted">{withdrawn ? (heat > 0.6 ? 'Burnt!' : 'Pulled away in time') : 'Heat on skin'}</text>
      </g>
      <text x="610" y="350" className="lab-label muted">Animation 30× slower</text>
    </svg></div>
    <div className="circuit-parts cc-row">
      <Toggle on={path === 'reflex'} onClick={() => { setPath('reflex'); clock.reset(); }}>Reflex arc (spinal cord)</Toggle>
      <Toggle on={path === 'brain'} onClick={() => { setPath('brain'); clock.reset(); }}>Think first (via brain)</Toggle>
      <Action onClick={clock.start} disabled={clock.running}>Touch the flame</Action>
    </div>
    <div className="optics-results">
      <Result label="Time to pull hand back" value={withdrawn ? `${timing.totalMs.toFixed(0)} ms` : clock.started ? '…' : '—'} />
      <Result label="Connection made in" value={timing.centre} />
      <Result label="Synapses on the way" value={`${timing.synapses}`} />
    </div>
    <p className="optics-explanation">{path === 'reflex'
      ? 'The sensory nerve connects to the motor nerve in the spinal cord, so the hand moves without waiting for thought. The information still goes on to the brain.'
      : 'Thinking about the pain first sends the signal all the way to the brain and back. That takes long enough for us to get burnt.'}</p>
  </>;
}

// ---------- 6.1.2 Human brain ----------
const BRAIN_SHAPES = {
  cerebrum: { d: 'M210 230 C170 150 230 60 360 52 C480 44 610 80 640 170 C655 220 630 258 590 262 C540 266 520 240 480 246 C440 252 420 238 380 246 C320 258 250 270 210 230Z', fill: '#dfe9df', label: [300, 150], text: 'Cerebrum (fore-brain)' },
  hypothalamus: { d: 'M398 252 C400 240 440 238 446 252 C444 264 404 266 398 252Z', fill: '#cfe0d2', label: [262, 300], text: 'Hypothalamus', line: [[330, 296], [404, 260]] },
  pituitary: { d: 'M412 280 m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0', fill: '#e7d8c4', label: [254, 336], text: 'Pituitary gland', line: [[360, 330], [410, 286]] },
  midbrain: { d: 'M454 250 C470 240 494 244 500 256 C496 272 470 276 456 266Z', fill: '#d6e7e8', label: [470, 210], text: 'Mid-brain', line: [[490, 216], [478, 248]] },
  pons: { d: 'M470 290 C470 270 512 266 520 284 C524 302 478 312 470 290Z', fill: '#efdfcf', label: [330, 372], text: 'Pons', line: [[372, 366], [474, 296]] },
  medulla: { d: 'M486 312 C496 306 518 304 524 314 L520 352 C514 358 496 358 492 352Z', fill: '#efdfcf', label: [556, 380], text: 'Medulla', line: [[556, 374], [520, 340]] },
  cerebellum: { d: 'M540 268 C560 252 640 250 660 280 C672 312 620 336 580 330 C548 324 530 296 540 268Z', fill: '#efdfcf', label: [676, 318], text: 'Cerebellum' },
  spinal: { d: 'M494 356 L520 356 L516 404 L498 404Z', fill: '#e3e8e2', label: [398, 404], text: 'Spinal cord' },
};
const PART_COLOR = { 'Fore-brain': '#56856b', 'Mid-brain': TEAL, 'Hind-brain': '#9b6843' };

function BrainScene() {
  const [task, setTask] = useState('walk');
  const [region, setRegion] = useState(regionForTask('walk'));
  const info = BRAIN_REGIONS[region];
  const chooseTask = (id) => { setTask(id); setRegion(regionForTask(id)); };
  const chooseRegion = (id) => { setRegion(id); setTask(BRAIN_TASKS.find((t) => t.region === id && t.id === task) ? task : ''); };
  const currentTask = BRAIN_TASKS.find((t) => t.id === task);
  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Human brain, side view. ${info.name} (${info.part}) is lit. ${info.does}`}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      <text x="96" y="250" className="lab-label muted">Front</text><text x="700" y="240" className="lab-label muted">Back</text>
      {/* skull outline for context */}
      <path d="M190 250 C130 140 220 24 370 22 C540 20 690 80 690 220 C690 300 640 350 560 350" fill="none" stroke="#cfc8b8" strokeWidth="6" />
      {Object.entries(BRAIN_SHAPES).map(([id, shape]) => {
        const on = region === id;
        return <g key={id}>
          <path d={shape.d} fill={on ? '#f2c999' : shape.fill} stroke={on ? WARM : '#8c8a7c'} strokeWidth={on ? 4 : 2} className={on ? 'cc-pulse' : ''} {...svgButton(() => chooseRegion(id), `${BRAIN_REGIONS[id].name}, ${BRAIN_REGIONS[id].part}`, on)} />
          {shape.line && <path d={toPath(shape.line)} stroke={MUTED} strokeWidth="1.5" />}
          <text x={shape.label[0]} y={shape.label[1]} className="lab-label" fill={on ? '#8a4f17' : INK} pointerEvents="none">{shape.text}</text>
        </g>;
      })}
      {[560, 580, 600, 620].map((cx) => <path key={cx} d={`M${cx} 266 C${cx + 10} 290 ${cx + 6} 312 ${cx - 6} 326`} stroke="#b59a80" strokeWidth="1.5" fill="none" pointerEvents="none" />)}
      <g transform="translate(700 24)">
        <rect width="130" height="92" rx="8" fill={PAPER} stroke="#d6d2c8" />
        {Object.entries(PART_COLOR).map(([name, color], i) => <g key={name} transform={`translate(12 ${22 + i * 26})`}><rect width="14" height="14" rx="3" fill={color} /><text x="22" y="13" className="cc-small">{name}</text></g>)}
      </g>
      <rect x="40" y="380" width="8" height="8" fill={PART_COLOR[info.part] || MUTED} />
      <text x="56" y="390" className="lab-label">{currentTask ? `${currentTask.label} → ${info.name}` : `${info.name} · ${info.part}`}</text>
    </svg></div>
    <div className="circuit-parts cc-row" role="group" aria-label="Choose an action">
      {BRAIN_TASKS.map((t) => <Toggle key={t.id} on={task === t.id} onClick={() => chooseTask(t.id)}>{t.label}</Toggle>)}
    </div>
    <div className="optics-controls">
      <label>Brain part<select value={region} onChange={(e) => chooseRegion(e.target.value)}>{Object.entries(BRAIN_REGIONS).map(([id, r]) => <option key={id} value={id}>{r.name}</option>)}</select></label>
    </div>
    <div className="optics-results">
      <Result label="Part" value={info.name} />
      <Result label="Region" value={info.part} />
      <Result label="Kind of action" value={currentTask ? currentTask.kind : '—'} />
    </div>
    <p className="optics-explanation">{info.does}{region === 'spinal' ? ' Pulling a hand from a flame is a reflex: the brain is informed, but the spinal cord makes the connection.' : ''}</p>
  </>;
}

// ---------- 6.1.3 Protection ----------
function ProtectionScene() {
  const [skull, setSkull] = useState(true);
  const [fluid, setFluid] = useState(true);
  const [vertebrae, setVertebrae] = useState(true);
  const [impact, setImpact] = useState(70);
  const clock = useTimeline(1400);
  const brainShock = shockReachingTissue({ impact: impact / 100, skull, fluid, organ: 'brain' });
  const cordShock = shockReachingTissue({ impact: impact / 100, vertebrae, organ: 'spinal' });
  const t = clock.started ? clock.t : 1400;
  const wobble = (share) => share * 26 * Math.sin(t / 45) * Math.exp(-t / 380);
  const headJolt = (impact / 100) * 18 * Math.sin(t / 45) * Math.exp(-t / 250);
  const hurt = (share) => (clock.started ? share : 0);
  const tissue = (share) => `rgb(${Math.round(232 - 20 * share)}, ${Math.round(205 - 120 * share)}, ${Math.round(200 - 120 * share)})`;
  const vertebraYs = [70, 120, 170, 220, 270, 320];
  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Head and back cut open. Shock reaching brain ${Math.round(brainShock * 100)} percent, spinal cord ${Math.round(cordShock * 100)} percent.`}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      <g transform={`translate(${headJolt} 0)`}>
        {skull && <ellipse cx="230" cy="200" rx="170" ry="140" fill="#efe9dc" stroke="#b9a989" strokeWidth="18" />}
        {!skull && <ellipse cx="230" cy="200" rx="170" ry="140" fill="none" stroke="#c9c2b2" strokeWidth="2" strokeDasharray="8 6" />}
        {fluid && <ellipse cx="230" cy="200" rx="148" ry="118" fill="#d8ecf0" stroke={TEAL} strokeWidth="2" />}
        <g transform={`translate(${clock.started ? wobble(brainShock) : 0} 0)`}>
          <ellipse cx="230" cy="200" rx="124" ry="96" fill={tissue(hurt(brainShock))} stroke="#9a7a70" strokeWidth="3" />
          <path d="M140 180 C170 150 200 200 230 170 C260 140 290 200 320 170 M150 230 C190 210 220 250 260 225 C290 210 310 240 330 225" stroke="#b08b80" strokeWidth="2" fill="none" />
          <text x="230" y="205" textAnchor="middle" className="lab-label">Brain</text>
        </g>
      </g>
      <text x="74" y="380" className="lab-label">{skull ? 'Skull (bony box)' : 'No skull'}</text>
      <text x="250" y="380" className="lab-label" fill={TEAL}>{fluid ? 'Fluid-filled balloon' : 'No fluid'}</text>
      {/* back */}
      <g transform={`translate(${headJolt} 0)`}>
        {vertebraYs.map((vy) => vertebrae
          ? <g key={vy}><rect x="560" y={vy} width="120" height="42" rx="10" fill="#efe9dc" stroke="#b9a989" strokeWidth="3" /><rect x="682" y={vy + 10} width="44" height="22" rx="8" fill="#efe9dc" stroke="#b9a989" strokeWidth="2" /></g>
          : <rect key={vy} x="560" y={vy} width="120" height="42" rx="10" fill="none" stroke="#c9c2b2" strokeDasharray="6 5" />)}
        <rect x={604 + (clock.started ? wobble(cordShock) : 0)} y="56" width="32" height="320" rx="14" fill={tissue(hurt(cordShock))} stroke="#9a7a70" strokeWidth="3" />
      </g>
      <text x="520" y="44" className="lab-label">{vertebrae ? 'Vertebral column' : 'No vertebral column'}</text>
      <text x="700" y="380" className="lab-label muted">Spinal cord</text>
      {clock.started && <path d="M20 200 h40 M20 185 l40 15 l-40 15" stroke={WARM} strokeWidth="4" fill="none" opacity={1 - t / 1400} />}
    </svg></div>
    <div className="circuit-parts cc-row">
      <Toggle on={skull} onClick={() => { setSkull((v) => !v); clock.reset(); }}>Skull</Toggle>
      <Toggle on={fluid} onClick={() => { setFluid((v) => !v); clock.reset(); }}>Fluid-filled balloon</Toggle>
      <Toggle on={vertebrae} onClick={() => { setVertebrae((v) => !v); clock.reset(); }}>Vertebral column</Toggle>
      <Action onClick={clock.start} disabled={clock.running}>Give a bump</Action>
    </div>
    <div className="optics-controls">
      <RangeControl label="Strength of bump" value={impact} unit="%" min={10} max={100} step={10} onChange={setImpact} />
    </div>
    <div className="optics-results">
      <Result label="Shock reaching brain" value={`${Math.round(brainShock * 100)} %`} />
      <Result label="Shock reaching spinal cord" value={`${Math.round(cordShock * 100)} %`} />
    </div>
    <p className="optics-explanation">The brain sits in a bony box, inside a fluid-filled balloon that absorbs shock. The hard, bumpy vertebral column protects the spinal cord. Values are illustrative.</p>
  </>;
}

// ---------- 6.1.4 Muscle action ----------
function MuscleScene() {
  const [hold, setHold] = useState(false);
  const clock = useTimeline(2600);
  let activation = 0;
  let impulse = null;
  if (hold) activation = 1;
  else if (clock.started) {
    const t = clock.t;
    if (t < 700) impulse = t / 700;
    activation = t < 800 ? 0 : t < 1100 ? (t - 800) / 300 : t < 1700 ? 1 : clamp(1 - (t - 1700) / 800, 0, 1);
  }
  const state = muscleCellState(activation);
  const cellW = 440 * state.length;
  const cellX = 330;
  const filaments = 6;
  const sarcomere = cellW / filaments;
  const overlap = state.overlap;
  const forearm = 20 + 70 * activation; // degrees raised
  const rad = (forearm * Math.PI) / 180;
  const elbow = [190, 300];
  const hand = [elbow[0] - 120 * Math.cos(rad), elbow[1] - 120 * Math.sin(rad)];
  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Muscle cell at ${Math.round(state.length * 100)} percent of its relaxed length. ${state.shortened ? 'Proteins overlap more; the arm bends.' : 'Relaxed.'}`}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      {/* arm */}
      <path d="M190 300 L230 150" stroke="#d9b79c" strokeWidth="34" strokeLinecap="round" />
      <path d={`M${elbow[0]} ${elbow[1]} L${hand[0]} ${hand[1]}`} stroke="#d9b79c" strokeWidth="28" strokeLinecap="round" />
      <ellipse cx={204 - 4 * activation} cy={225} rx={14 + 8 * activation} ry={58 - 14 * activation} fill={activation > 0.5 ? '#c98466' : '#e0a98c'} stroke="#9b6843" strokeWidth="2" transform="rotate(15 204 225)" />
      <text x="40" y="380" className="lab-label">{activation > 0.5 ? 'Muscle shortens: arm bends' : 'Muscle relaxed'}</text>
      {/* nerve to muscle cell */}
      <path d="M330 70 H420 V120" stroke={DARK_GREEN} strokeWidth="5" fill="none" />
      <text x="330" y="58" className="lab-label">Nerve ending</text>
      {impulse !== null && <circle cx={impulse < 0.7 ? 330 + (impulse / 0.7) * 90 : 420} cy={impulse < 0.7 ? 70 : 70 + ((impulse - 0.7) / 0.3) * 50} r="9" fill={WARM} className="cc-glow" />}
      {/* muscle cell */}
      <rect x={cellX} y="130" width={cellW} height="150" rx="40" fill="#f2ddd2" stroke="#9b6843" strokeWidth="3" />
      {Array.from({ length: filaments }, (_, i) => {
        const x0 = cellX + i * sarcomere;
        const thickW = 34; // protein filaments keep their length; they slide over each other
        const thinW = 24;
        return <g key={i}>
          <line x1={x0 + 2} y1="145" x2={x0 + 2} y2="265" stroke="#b28d70" strokeWidth="2" />
          {[165, 195, 225, 255].map((fy) => <g key={fy}>
            <line x1={x0 + 3} y1={fy} x2={x0 + 3 + thinW} y2={fy} stroke={TEAL} strokeWidth="3" />
            <line x1={x0 + sarcomere - 3 - thinW} y1={fy} x2={x0 + sarcomere - 3} y2={fy} stroke={TEAL} strokeWidth="3" />
            <line x1={x0 + (sarcomere - thickW) / 2} y1={fy - 7} x2={x0 + (sarcomere + thickW) / 2} y2={fy - 7} stroke={WARM} strokeWidth="5" />
          </g>)}
        </g>;
      })}
      <text x={cellX} y="310" className="lab-label">Muscle cell · {Math.round(state.length * 100)} % of relaxed length</text>
      <g transform="translate(330 340)">
        <line x1="0" y1="8" x2="26" y2="8" stroke={TEAL} strokeWidth="3" /><text x="34" y="13" className="cc-small">protein</text>
        <line x1="110" y1="8" x2="136" y2="8" stroke={WARM} strokeWidth="5" /><text x="144" y="13" className="cc-small">protein</text>
        <text x="230" y="13" className="cc-small">{overlap > 0.6 ? 'new arrangement: more overlap' : 'relaxed arrangement'}</text>
      </g>
    </svg></div>
    <div className="circuit-parts cc-row">
      <Action onClick={() => { setHold(false); clock.start(); }} disabled={clock.running || hold}>Send one nerve impulse</Action>
      <Toggle on={hold} onClick={() => { setHold((v) => !v); clock.reset(); }}>Keep sending impulses</Toggle>
    </div>
    <div className="optics-results">
      <Result label="Muscle cell length" value={`${Math.round(state.length * 100)} %`} />
      <Result label="Proteins" value={state.shortened ? 'Changed shape and arrangement' : 'Relaxed arrangement'} />
      <Result label="Arm" value={activation > 0.5 ? 'Bends' : 'Straight'} />
    </div>
    <p className="optics-explanation">When a nerve impulse reaches the muscle, special proteins change their shape and arrangement. The new arrangement gives the muscle cell a shorter form, so the muscle pulls. The drawing is simplified.</p>
  </>;
}

// ---------- Sensitive plant drawing (shared) ----------
function MimosaLeaf({ base, length, pairs, folds, droop, onTouch, leafletSize = 34, interactive = true }) {
  const step = length / pairs;
  return <g transform={`rotate(${droop} ${base[0]} ${base[1]})`} className="cc-smooth">
    <line x1={base[0]} y1={base[1]} x2={base[0] + length} y2={base[1]} stroke={DARK_GREEN} strokeWidth="5" strokeLinecap="round" />
    {Array.from({ length: pairs }, (_, i) => {
      const cx = base[0] + (i + 0.7) * step;
      const fold = folds[i] ?? 0;
      const angle = 75 - 62 * fold; // spread out → folded up against the leaf stalk
      const props = interactive && onTouch ? svgButton(() => onTouch(i), `Touch leaflet pair ${i + 1}`, undefined) : {};
      return <g key={i} {...props}>
        {[-1, 1].map((side) => <ellipse key={side} cx={cx} cy={base[1] + side * leafletSize * 0.55} rx={leafletSize * 0.28} ry={leafletSize * 0.6}
          fill={fold > 0.5 ? '#86a98d' : '#9cc19f'} stroke="#56856b" strokeWidth="1.5"
          transform={`rotate(${side * (90 - angle)} ${cx} ${base[1]})`} />)}
      </g>;
    })}
    <circle cx={base[0]} cy={base[1]} r="9" fill="#c3b48c" stroke="#8c7b63" />
  </g>;
}

// ---------- 6.2 Plants: two kinds of movement ----------
function PlantCompareScene() {
  const [days, setDays] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [frozen, setFrozen] = useState(0);
  const clock = useTimeline(4000);
  const pairs = 6;
  const tt = clock.started ? clock.t : -1;
  const folds = Array.from({ length: pairs }, (_, i) => (tt < 0 ? 0 : tt < 2600 ? leafletFold(i, pairs - 1, tt) : clamp(1 - (tt - 2600) / 1400, 0, 1)));
  const maxFold = Math.max(...folds);
  const effectiveDays = stopped ? frozen : days;
  const seedling = plantMovement({ kind: 'seedling', growthAllowed: !stopped, days });
  const origin = [600, 250];
  const shoot = growOrgan({ startAngle: 70, target: 0, days: effectiveDays, segmentsPerDay: 3, turnPerSegment: 12, segmentLength: 9, origin });
  const root = growOrgan({ startAngle: 110, target: 180, days: effectiveDays, segmentsPerDay: 3, turnPerSegment: 12, segmentLength: 6.5, origin });
  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Chhui-mui leaf ${maxFold > 0.5 ? 'folded' : 'open'}. Seedling after ${days} days${stopped ? ', growth stopped' : ''}.`}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      <line x1="420" y1="30" x2="420" y2="380" stroke="#d6d2c8" strokeWidth="2" />
      {/* chhui-mui */}
      <rect x="60" y="330" width="90" height="50" rx="6" fill="#c9a77d" />
      <path d="M105 330 V200" stroke={DARK_GREEN} strokeWidth="6" />
      <MimosaLeaf base={[105, 200]} length={260} pairs={pairs} folds={folds} droop={22 * maxFold} onTouch={() => clock.start()} />
      <text x="40" y="60" className="lab-label">Chhui-mui (sensitive plant)</text>
      <text x="40" y="82" className="lab-label muted">{maxFold > 0.5 ? 'Leaflets folded · no growth' : 'Click a leaflet to touch it'}</text>
      {/* seedling */}
      <rect x="450" y="250" width="340" height="130" fill="#d7c4a2" />
      <line x1="450" y1="250" x2="790" y2="250" stroke="#a88f68" strokeWidth="2" />
      <path d={toPath(root.points)} stroke="#c3a57a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d={toPath(shoot.points)} stroke={GREEN} strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cx={origin[0]} cy={origin[1]} rx="18" ry="12" fill="#e5d3a7" stroke="#9b8558" strokeWidth="2" />
      <text x="450" y="60" className="lab-label">Germinating seed</text>
      <text x="450" y="82" className="lab-label muted">{stopped ? 'Growth stopped: no movement' : `Day ${days}: root goes down, stem comes up`}</text>
      {stopped && <text x="620" y="190" textAnchor="middle" className="lab-label" fill="#a5523f">Growth stopped</text>}
    </svg></div>
    <div className="circuit-parts cc-row">
      <Action onClick={clock.start} disabled={clock.running}>Touch the chhui-mui</Action>
      <Toggle on={stopped} onClick={() => { setFrozen(days); setStopped((v) => !v); }}>{stopped ? 'Growth stopped' : 'Stop seedling growth'}</Toggle>
    </div>
    <div className="optics-controls">
      <RangeControl label="Days after germination" value={days} unit="days" min={0} max={6} onChange={setDays} />
    </div>
    <div className="optics-results">
      <Result label="Chhui-mui movement" value="Quick · no growth" />
      <Result label="Seedling movement" value={seedling.moves ? 'Slow · caused by growth' : stopped ? 'None: growth stopped' : 'Not grown yet'} />
    </div>
    <p className="optics-explanation">{stopped
      ? 'With its growth stopped, the seedling does not move at all. Its movement depends on growth. The chhui-mui still folds when touched.'
      : 'The leaves of the sensitive plant move quickly when touched, with no growth. The seedling’s directional movement is caused by growth.'}</p>
  </>;
}

// ---------- 6.2.1 Sensitive plant close-up ----------
function MimosaScene() {
  const pairs = 8;
  const [touched, setTouched] = useState(null);
  const [recovering, setRecovering] = useState(false);
  const [chosen, setChosen] = useState(6);
  const foldDuration = (pairs - 1) * MIMOSA_SPREAD_MS + MIMOSA_FOLD_MS;
  const clock = useTimeline(recovering ? 1600 : foldDuration);
  const t = clock.started ? clock.t : 0;
  const folds = Array.from({ length: pairs }, (_, i) => {
    if (touched === null) return 0;
    if (recovering) return clamp(1 - t / 1600, 0, 1);
    return leafletFold(i, touched, clock.started ? t : -1);
  });
  const maxFold = Math.max(...folds);
  const folded = folds.filter((f) => f > 0.5).length;
  const water = motorCellWater(maxFold);
  const touch = (i) => { setTouched(i); setRecovering(false); setChosen(i); clock.start(); };
  const recover = () => { setRecovering(true); clock.start(); };
  const base = [150, 170];
  const length = 600;
  const step = length / pairs;
  // signal spreading from the touched leaflet along the leaf stalk, cell to cell
  const spread = touched !== null && !recovering && clock.started ? t / MIMOSA_SPREAD_MS : -1;
  const cellScale = 0.55 + 0.45 * (water / 100);
  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Sensitive plant leaf with ${pairs} leaflet pairs; ${folded} folded. Water in cells at the leaf base ${water} percent.`}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      <path d="M60 400 C80 300 120 220 150 170" stroke={DARK_GREEN} strokeWidth="8" fill="none" />
      <MimosaLeaf base={base} length={length} pairs={pairs} folds={folds} droop={8 * maxFold} onTouch={touch} leafletSize={46} />
      {spread >= 0 && Array.from({ length: pairs }, (_, i) => {
        const reach = Math.abs(i - touched) <= spread;
        return reach ? <circle key={i} cx={base[0] + (i + 0.7) * step} cy={base[1]} r="6" fill={WARM} opacity=".85" /> : null;
      })}
      {touched !== null && <text x={base[0] + (touched + 0.7) * step} y="70" textAnchor="middle" className="lab-label" fill={WARM}>touched here</text>}
      {/* motor cells inset */}
      <g transform="translate(60 250)">
        <rect width="300" height="140" rx="10" fill={PAPER} stroke="#d6d2c8" />
        <text x="14" y="26" className="lab-label">Cells at the leaf base</text>
        {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${40 + i * 52} 80)`}>
          <rect x={-22 * cellScale} y={-24 * cellScale} width={44 * cellScale} height={48 * cellScale} rx="8" fill="#d8ecf0" stroke={TEAL} strokeWidth="2" className="cc-smooth" />
        </g>)}
        {maxFold > 0.3 && [0, 1, 2].map((i) => <circle key={i} cx={70 + i * 80} cy={118 + maxFold * 8} r="4" fill={TEAL} opacity={maxFold} />)}
        <text x="14" y="130" className="cc-small">{maxFold > 0.5 ? 'Water leaves: cells shrink' : 'Cells full of water'}</text>
      </g>
      <text x="400" y="300" className="lab-label">Water in these cells: {water} %</text>
      <text x="400" y="325" className="lab-label muted">No nervous tissue · no muscle</text>
      <text x="400" y="350" className="lab-label muted">Signal: electrical-chemical, cell to cell</text>
    </svg></div>
    <div className="circuit-parts cc-row">
      <Action onClick={() => touch(chosen)} disabled={clock.running}>Touch leaflet pair {chosen + 1}</Action>
      <Action onClick={recover} disabled={touched === null || recovering || clock.running}>Leave it alone (leaf reopens)</Action>
    </div>
    <div className="optics-controls">
      <RangeControl label="Leaflet pair to touch" value={chosen + 1} unit="" min={1} max={pairs} onChange={(v) => setChosen(v - 1)} display={`pair ${chosen + 1} of ${pairs}`} />
    </div>
    <div className="optics-results">
      <Result label="Leaflet pairs folded" value={`${folded} of ${pairs}`} />
      <Result label="Water in base cells" value={`${water} %`} />
      <Result label="Growth involved" value="No" />
    </div>
    <p className="optics-explanation">The leaf moves at places other than the point of touch, so the information must travel from cell to cell. Plant cells change shape by changing the amount of water in them, which makes them swell or shrink.</p>
  </>;
}

// ---------- 6.2.2 Movement due to growth ----------
const STIMULI = [
  ['light', 'Light'], ['gravity', 'Gravity'], ['water', 'Water'], ['chemical', 'Chemical (pollen tube)'], ['touch', 'Touch (tendril)'], ['hormones', 'Plant hormones'],
];
const GROW = { segmentsPerDay: 2, turnPerSegment: 11, segmentLength: 12 };
const ORIGIN = [420, 215];
const MAX_DAYS = 8;
const freshSeedling = () => ({ shoot: { points: [ORIGIN], tipAngle: 0 }, root: { points: [ORIGIN], tipAngle: 180 }, days: 0, turned: 0 });

function TropismScene() {
  const [stimulus, setStimulus] = useState('light');
  const choose = (id) => setStimulus(id);
  return <>
    <div className="circuit-parts cc-row cc-tabs" role="group" aria-label="Stimulus">
      {STIMULI.map(([id, label]) => <Toggle key={id} on={stimulus === id} onClick={() => choose(id)}>{label}</Toggle>)}
    </div>
    {stimulus === 'chemical' ? <PollenTube key="c" /> : stimulus === 'touch' ? <Tendril key="t" /> : stimulus === 'hormones' ? <PlantHormones key="h" /> : <DirectionalGrowth key={stimulus} stimulus={stimulus} />}
  </>;
}

function DirectionalGrowth({ stimulus }) {
  const [plant, setPlant] = useState(freshSeedling);
  const [prev, setPrev] = useState(null);
  const [lightAngle, setLightAngle] = useState(-60);
  const [waterSide, setWaterSide] = useState(1);
  const clock = useTimeline(900);
  const targets = tropismTargets(stimulus, { lightAngle, waterSide });
  const grow = (days) => {
    setPrev(plant);
    setPlant((p) => ({ ...p, days: p.days + days, shoot: extendOrgan(p.shoot, targets.shoot, days, GROW), root: extendOrgan(p.root, targets.root, days, GROW) }));
    clock.start();
  };
  const turn = (deg) => { setPrev(null); clock.reset(); setPlant((p) => ({ ...p, turned: (p.turned + deg) % 360, shoot: rotateOrgan(p.shoot, deg, ORIGIN), root: rotateOrgan(p.root, deg, ORIGIN) })); };
  const shown = (organ, before) => {
    if (!clock.running || !before) return organ.points;
    const n = before.points.length + Math.ceil((organ.points.length - before.points.length) * (clock.t / 900));
    return organ.points.slice(0, Math.max(1, n));
  };
  const shootPts = shown(plant.shoot, prev?.shoot);
  const rootPts = shown(plant.root, prev?.root);
  const lampRad = (lightAngle * Math.PI) / 180;
  const lamp = [ORIGIN[0] + Math.sin(lampRad) * 220, ORIGIN[1] - Math.cos(lampRad) * 170];
  const share = auxinShadedShare(lightAngle, plant.shoot.tipAngle);
  const tip = plant.shoot.points[plant.shoot.points.length - 1];
  const shadedSign = Math.sign(-(lightAngle - plant.shoot.tipAngle)) || 1;
  const tipRad = (plant.shoot.tipAngle * Math.PI) / 180;
  const perp = [Math.cos(tipRad) * shadedSign, Math.sin(tipRad) * shadedSign];
  const container = stimulus === 'light'
    ? <g transform={`rotate(${plant.turned} ${ORIGIN[0]} ${ORIGIN[1]})`}>
      <path d={`M${ORIGIN[0] - 26} ${ORIGIN[1] + 4} L${ORIGIN[0] - 26} ${ORIGIN[1] + 40} L${ORIGIN[0] - 110} ${ORIGIN[1] + 175} H${ORIGIN[0] + 110} L${ORIGIN[0] + 26} ${ORIGIN[1] + 40} V${ORIGIN[1] + 4}`} fill="#dbeef2" fillOpacity=".7" stroke="#7fa3aa" strokeWidth="3" />
      <line x1={ORIGIN[0] - 30} y1={ORIGIN[1] + 4} x2={ORIGIN[0] + 30} y2={ORIGIN[1] + 4} stroke="#59666c" strokeWidth="3" strokeDasharray="3 3" />
    </g>
    : <g transform={`rotate(${plant.turned} ${ORIGIN[0]} ${ORIGIN[1]})`}>
      <path d={`M${ORIGIN[0] - 120} ${ORIGIN[1] - 6} L${ORIGIN[0] - 95} ${ORIGIN[1] + 170} H${ORIGIN[0] + 95} L${ORIGIN[0] + 120} ${ORIGIN[1] - 6}Z`} fill="#d7c4a2" stroke="#9b6843" strokeWidth="3" />
      {stimulus === 'water' && <ellipse cx={ORIGIN[0] + waterSide * 80} cy={ORIGIN[1] + 120} rx="34" ry="26" fill="#9fcbd6" opacity=".8" />}
    </g>;
  const desc = `${stimulus} stimulus. After ${plant.days} days the shoot points ${Math.round(plant.shoot.tipAngle)} degrees and the root ${Math.round(plant.root.tipAngle)} degrees from straight up.`;
  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={desc}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      {stimulus === 'light' && <>
        <path d={`M${lamp[0]} ${lamp[1]} L${ORIGIN[0]} ${ORIGIN[1] - 60}`} stroke="#e8c574" strokeWidth="18" opacity=".35" />
        <circle cx={lamp[0]} cy={lamp[1]} r="22" fill="#f6d77d" stroke={WARM} strokeWidth="3" />
        <text x={lamp[0]} y={lamp[1] - 30} textAnchor="middle" className="lab-label">Light</text>
      </>}
      {stimulus === 'gravity' && <><path d="M780 120 V300" stroke={MUTED} strokeWidth="3" markerEnd="url(#cc-g-arrow)" /><text x="770" y="100" textAnchor="end" className="lab-label muted">Gravity</text></>}
      <defs><Arrow id="cc-g-arrow" color={MUTED} /></defs>
      {container}
      <path d={toPath(rootPts)} stroke="#c3a57a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d={toPath(shootPts)} stroke={GREEN} strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx={ORIGIN[0]} cy={ORIGIN[1]} rx="15" ry="10" fill="#e5d3a7" stroke="#9b8558" strokeWidth="2" />
      {stimulus === 'light' && plant.days > 0 && share > 0.5 && [0, 1, 2].map((i) => <circle key={i} cx={tip[0] + perp[0] * 9 - Math.sin(tipRad) * i * 9} cy={tip[1] + perp[1] * 9 + Math.cos(tipRad) * i * 9} r="4" fill="#a5523f" />)}
      {/* inset: shoot tip cells */}
      {stimulus === 'light' && <g transform="translate(640 250)">
        <rect width="180" height="140" rx="10" fill={PAPER} stroke="#d6d2c8" />
        <text x="12" y="22" className="cc-small">Shoot tip cells</text>
        {[0, 1, 2].map((r) => <g key={r}>
          <rect x="30" y={112 - (r + 1) * 18} width="50" height="18" fill="#dfeadf" stroke={GREEN} />
          <rect x="100" y={112 - (r + 1) * (share > 0.5 ? 28 : 18)} width="50" height={share > 0.5 ? 28 : 18} fill="#f3e0cc" stroke={WARM} />
        </g>)}
        <text x="30" y="130" className="cc-small">lit side</text>
        <text x="100" y="130" className="cc-small">shaded side</text>
      </g>}
      <text x="40" y="44" className="lab-label">{stimulus === 'light' ? 'Phototropism' : stimulus === 'gravity' ? 'Geotropism' : 'Hydrotropism'}</text>
      <text x="40" y="68" className="lab-label muted">Day {plant.days}</text>
      <text x="24" y="392" className="cc-small">{stimulus === 'light' ? 'Bean seedling on a wire mesh over a flask of water' : 'Seedling in a pot of soil'}</text>
    </svg></div>
    <div className="circuit-parts cc-row">
      <Action onClick={() => grow(1)} disabled={clock.running || plant.days >= MAX_DAYS}>Grow 1 day</Action>
      <Action onClick={() => grow(3)} disabled={clock.running || plant.days + 3 > MAX_DAYS}>Grow 3 days</Action>
      <Action onClick={() => turn(stimulus === 'gravity' ? 90 : 180)} disabled={clock.running}>{stimulus === 'light' ? 'Turn the flask round' : stimulus === 'gravity' ? 'Turn pot 90°' : 'Turn pot 180°'}</Action>
      <Action onClick={() => { clock.reset(); setPrev(null); setPlant(freshSeedling()); }}>New seedling</Action>
    </div>
    <div className="optics-controls">
      {stimulus === 'light' && <RangeControl label="Light position" value={lightAngle} unit="°" min={-80} max={80} step={10} onChange={setLightAngle} display={lightAngle === 0 ? 'Overhead' : `${Math.abs(lightAngle)}° to the ${lightAngle < 0 ? 'left' : 'right'}`} />}
      {stimulus === 'water' && <label>Water in the soil<select value={waterSide} onChange={(e) => setWaterSide(Number(e.target.value))}><option value={-1}>Left side</option><option value={1}>Right side</option></select></label>}
    </div>
    <div className="optics-results">
      <Result label="Rule" value={targets.rule} />
      <Result label="Shoot tip points" value={describeAngle(plant.shoot.tipAngle)} />
      <Result label="Root tip points" value={describeAngle(plant.root.tipAngle)} />
      {stimulus === 'light' && <Result label="Auxin on shaded side" value={`${Math.round(share * 100)} %`} />}
    </div>
    <p className="optics-explanation">{stimulus === 'light'
      ? 'Auxin made at the shoot tip diffuses to the shady side, and those cells grow longer, so the shoot bends towards light. Turn the flask: old parts keep their direction, new growth bends again.'
      : stimulus === 'gravity' ? 'Roots grow downwards and shoots grow upwards, away from the earth: geotropism. Turn the pot and only the new growth changes direction.'
        : 'Roots grow towards water in the soil: hydrotropism. Move the water and grow again to see new growth change direction.'}</p>
  </>;
}

function describeAngle(angle) {
  const a = Math.round(angle);
  if (Math.abs(a) <= 10) return 'Up';
  if (Math.abs(a) >= 170) return 'Down';
  const side = a < 0 ? 'left' : 'right';
  if (Math.abs(a) < 80) return `Up and to the ${side}`;
  if (Math.abs(a) <= 100) return `Sideways (${side})`;
  return `Down and to the ${side}`;
}

function PollenTube() {
  const [days, setDays] = useState(0);
  const [ovule, setOvule] = useState('left');
  const progress = pollenTubeProgress(days);
  const ovulePos = ovule === 'left' ? [380, 330] : [470, 330];
  const start = [425, 92];
  const ctrl = [425, 260];
  const pts = Array.from({ length: 21 }, (_, i) => {
    const s = (i / 20) * progress;
    return [(1 - s) ** 2 * start[0] + 2 * (1 - s) * s * ctrl[0] + s * s * ovulePos[0], (1 - s) ** 2 * start[1] + 2 * (1 - s) * s * ctrl[1] + s * s * ovulePos[1]];
  });
  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Pollen tube ${Math.round(progress * 100)} percent of the way to the ${ovule} ovule.`}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      <path d="M395 80 C380 60 470 60 455 80 L438 250 C520 270 520 380 425 385 C330 380 330 270 412 250Z" fill="#e7ecd9" stroke={GREEN} strokeWidth="3" />
      {[[380, 330], [470, 330]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx="20" ry="26" fill={x === ovulePos[0] ? '#f2d9b8' : '#efe9dc'} stroke="#9b6843" strokeWidth="2" />
        {x === ovulePos[0] && [0, 1, 2, 3].map((i) => <circle key={i} cx={x + Math.cos(i * 1.6) * 34} cy={y - 30 + Math.sin(i * 1.6) * 20} r="3" fill={WARM} opacity=".7" />)}
      </g>)}
      <circle cx="425" cy="80" r="11" fill="#e8c574" stroke={WARM} strokeWidth="2" />
      <path d={toPath(pts)} stroke={WARM} strokeWidth="4" fill="none" strokeLinecap="round" />
      <text x="470" y="72" className="lab-label">Pollen grain on stigma</text>
      <text x="470" y="180" className="lab-label muted">Style</text>
      <text x="530" y="330" className="lab-label">Ovules in ovary</text>
      <text x="40" y="44" className="lab-label">Chemotropism: the pollen tube grows towards an ovule</text>
    </svg></div>
    <div className="optics-controls">
      <RangeControl label="Time" value={days} unit="" min={0} max={4} step={0.5} onChange={setDays} display={progress >= 1 ? 'Tube reached the ovule' : `${Math.round(progress * 100)} % of the way`} />
      <label>Ovule giving the chemical signal<select value={ovule} onChange={(e) => setOvule(e.target.value)}><option value="left">Left ovule</option><option value="right">Right ovule</option></select></label>
    </div>
    <div className="optics-results"><Result label="Stimulus" value="Chemicals" /><Result label="Response" value="Growth towards the ovule" /></div>
    <p className="optics-explanation">‘Chemo’ refers to chemicals. The growth of a pollen tube towards an ovule is an example of chemotropism.</p>
  </>;
}

function Tendril() {
  const [days, setDays] = useState(0);
  const [support, setSupport] = useState(true);
  const coil = tendrilCoil(days);
  const reach = Math.min(1, days / 1.5);
  const tipX = 200 + reach * 300;
  const turns = support ? coil.turns : 0;
  const coilPts = [];
  if (support && days > 1) {
    const n = Math.max(2, Math.round(turns * 24));
    for (let i = 0; i <= n; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      coilPts.push([520 + Math.cos(a + Math.PI) * 22, 170 - i * (110 / Math.max(n, 1)) * Math.min(1, turns / 3) + Math.sin(a) * 6]);
    }
  }
  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Pea tendril after ${days} days, ${support ? `coiled ${turns.toFixed(1)} turns around the support` : 'no support nearby'}.`}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      <path d="M160 390 C150 300 180 220 200 170" stroke={DARK_GREEN} strokeWidth="9" fill="none" />
      <ellipse cx="160" cy="250" rx="30" ry="14" fill="#9cc19f" stroke={GREEN} />
      {support && <rect x="512" y="40" width="16" height="350" rx="5" fill="#b99a72" stroke="#8c7056" />}
      <path d={`M200 170 C300 ${170 - 20 * reach} 400 ${170 - 10 * reach} ${tipX} 170`} stroke={GREEN} strokeWidth="4" fill="none" />
      {coilPts.length > 1 && <path d={toPath(coilPts)} stroke={GREEN} strokeWidth="4" fill="none" />}
      <text x="40" y="44" className="lab-label">Pea tendril {support ? 'touching a stick' : 'with nothing to touch'}</text>
      <g transform="translate(600 250)">
        <rect width="210" height="140" rx="10" fill={PAPER} stroke="#d6d2c8" />
        <text x="12" y="22" className="cc-small">Tendril cells</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * 44} y="40" width="40" height="22" fill="#dfeadf" stroke={GREEN} />)}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * (support ? 26 : 44)} y="76" width={support ? 22 : 40} height="22" fill="#f3e0cc" stroke={WARM} />)}
        <text x="20" y="34" className="cc-small">away from support</text>
        <text x="20" y="116" className="cc-small">{support ? 'touching support: slower' : 'same growth'}</text>
      </g>
    </svg></div>
    <div className="circuit-parts cc-row"><Toggle on={support} onClick={() => setSupport((v) => !v)}>{support ? 'Support present' : 'Support removed'}</Toggle></div>
    <div className="optics-controls"><RangeControl label="Days of growth" value={days} unit="days" min={0} max={6} onChange={setDays} /></div>
    <div className="optics-results"><Result label="Turns round the support" value={turns.toFixed(1)} /><Result label="Side touching the support" value={support ? 'Grows slower' : '—'} /></div>
    <p className="optics-explanation">The part of the tendril in contact with the support does not grow as rapidly as the part away from it. This makes the tendril circle around the support and cling to it.</p>
  </>;
}

function PlantHormones() {
  const [added, setAdded] = useState({ auxin: false, gibberellin: false, cytokinin: false, abscisic: false });
  const r = plantHormoneResponse(added);
  const baseY = 350;
  const topY = baseY - r.stemHeight * 1.4;
  const droop = r.wilting ? 45 : 0;
  const leafYs = [0.35, 0.6, 0.85].map((f) => baseY - (baseY - topY) * f);
  const cellsPerSide = Math.sqrt(r.fruitCells);
  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Plant ${r.stemHeight} units tall; fruit with ${r.fruitCells} cells; ${r.wilting ? 'leaves wilting' : 'leaves firm'}.`}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      <rect x="180" y={baseY} width="120" height="44" rx="6" fill="#c9a77d" />
      <line x1="240" y1={baseY} x2="240" y2={topY} stroke={GREEN} strokeWidth="8" className="cc-smooth" />
      {leafYs.map((ly, i) => [-1, 1].map((s) => <ellipse key={`${i}${s}`} cx={240 + s * 38} cy={ly} rx="36" ry="12" fill={r.wilting ? '#b5bf8f' : '#9cc19f'} stroke={GREEN} transform={`rotate(${s * (-15 + droop)} 240 ${ly})`} className="cc-smooth" />))}
      <rect x={232} y={topY - 18 * r.tipCellLength} width="16" height={18 * r.tipCellLength} rx="4" fill={added.auxin ? '#f3e0cc' : '#dfeadf'} stroke={added.auxin ? WARM : GREEN} />
      <text x="262" y={topY - 4} className="cc-small">shoot tip</text>
      <text x="40" y="44" className="lab-label">Stem height: {r.stemHeight} (relative)</text>
      {/* fruit with cells */}
      <g transform="translate(520 110)">
        <circle cx="110" cy="110" r="100" fill="#f2d9b8" stroke="#9b6843" strokeWidth="3" />
        {Array.from({ length: r.fruitCells }, (_, i) => {
          const size = 120 / cellsPerSide;
          const cx = 50 + (i % cellsPerSide) * size;
          const cy = 50 + Math.floor(i / cellsPerSide) * size;
          return <rect key={i} x={cx} y={cy} width={size - 4} height={size - 4} rx="6" fill="#fff4e4" stroke="#c49a6c" />;
        })}
        <text x="110" y="238" textAnchor="middle" className="lab-label">Cells in a growing fruit: {r.fruitCells}</text>
      </g>
    </svg></div>
    <div className="circuit-parts cc-row" role="group" aria-label="Add a plant hormone">
      {PLANT_HORMONES.map((h) => <Toggle key={h.id} on={added[h.id]} onClick={() => setAdded((a) => ({ ...a, [h.id]: !a[h.id] }))}>Add {h.name.toLowerCase()}</Toggle>)}
    </div>
    <div className="optics-results">
      {PLANT_HORMONES.map((h) => <Result key={h.id} label={h.name} value={h.effect} />)}
    </div>
    <p className="optics-explanation">Auxin, gibberellins and cytokinins promote growth. Abscisic acid is a signal to stop growing; its effects include wilting of leaves. Sizes in the drawing are illustrative.</p>
  </>;
}

// ---------- 6.3 Hormones in animals ----------
const GLAND_POS = {
  hypothalamus: [160, 62], pituitary: [160, 82], thyroid: [160, 132], adrenal: [160, 225], pancreas: [150, 262], testes: [160, 335], ovaries: [160, 300],
};

function HormonesScene() {
  const [gland, setGland] = useState('pancreas');
  const [sex, setSex] = useState('male');
  const [iodine, setIodine] = useState(100);
  const [scared, setScared] = useState(false);
  const [capacity, setCapacity] = useState(100);
  const [gh, setGh] = useState(100);
  const [age, setAge] = useState(8);
  const meal = useTimeline(6000);
  const feedback = useTimeline(3000);
  const thyroid = thyroidResponse(iodine / 100);
  const adrenaline = adrenalineResponse(scared ? 1 : 0);
  const samples = useMemo(() => simulateBloodSugar({ capacity: capacity / 100 }), [capacity]);
  const summary = summariseBloodSugar(samples);
  const shownMinutes = meal.started ? Math.round((meal.t / 6000) * 300) : 0;
  const now = samples[shownMinutes];
  const growth = growthOutcome(gh / 100);
  const puberty = pubertyHormone(age);
  const info = glandById(gland);
  const visibleGlands = GLANDS.filter((g) => !g.sex || g.sex === sex);
  const pick = (id) => setGland(id);
  const beat = 60 / adrenaline.heartRate;

  return <>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Endocrine glands. Selected ${info.name}, which releases ${info.hormone}. ${panelDescription(gland, { summary, thyroid, adrenaline, growth, puberty, now })}`}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      {/* body */}
      <g>
        <circle cx="160" cy="70" r="42" fill="#efe1d2" stroke="#b28d70" strokeWidth="2" />
        <path d={`M${146 - 10 * thyroid.neckSwelling} 110 H${174 + 10 * thyroid.neckSwelling} V140 H${146 - 10 * thyroid.neckSwelling}Z`} fill="#efe1d2" stroke="#b28d70" strokeWidth="2" />
        <path d="M110 145 H210 L222 300 L190 390 H130 L98 300Z" fill="#efe1d2" stroke="#b28d70" strokeWidth="2" />
        <path d="M110 150 L60 290 M210 150 L260 290" stroke="#efe1d2" strokeWidth="22" strokeLinecap="round" />
        {gland === 'adrenal' && <path d="M180 190 c-8 -10 -22 -2 -14 10 l14 14 l14 -14 c8 -12 -6 -20 -14 -10Z" fill="#b65d53" className="cc-heart" style={{ animationDuration: `${beat}s` }} />}
        {visibleGlands.map((g) => {
          const [gx, gy] = GLAND_POS[g.id];
          const on = gland === g.id;
          const r = g.id === 'thyroid' ? 10 + 8 * thyroid.neckSwelling : 9;
          return <g key={g.id} {...svgButton(() => pick(g.id), `${g.name}: releases ${g.hormone}`, on)}>
            {g.id === 'adrenal'
              ? [[-26, 0], [26, 0]].map(([dx]) => <circle key={dx} cx={160 + dx} cy={gy} r={r} fill={on ? WARM : '#e1c9a3'} stroke="#8c7b63" strokeWidth="2" />)
              : g.id === 'testes' || g.id === 'ovaries'
                ? [[-16], [16]].map(([dx]) => <circle key={dx} cx={gx + dx} cy={gy} r={r - 1} fill={on ? WARM : '#e1c9a3'} stroke="#8c7b63" strokeWidth="2" />)
                : <circle cx={gx} cy={gy} r={g.id === 'pancreas' ? 12 : r} fill={on ? WARM : '#e1c9a3'} stroke="#8c7b63" strokeWidth="2" />}
          </g>;
        })}
      </g>
      <text x="20" y="400" className="cc-small">Click a gland</text>
      <line x1="290" y1="20" x2="290" y2="390" stroke="#d6d2c8" strokeWidth="2" />
      <text x="310" y="40" className="lab-label">{info.name} → {info.hormone}</text>
      <text x="310" y="62" className="lab-label muted">{info.fn}</text>
      <GlandPanel gland={gland} samples={samples} shownMinutes={shownMinutes} mealStarted={meal.started} thyroid={thyroid} adrenaline={adrenaline} scared={scared} growth={growth} gh={gh} feedback={feedback} puberty={puberty} age={age} sex={sex} />
    </svg></div>
    <div className="circuit-parts cc-row" role="group" aria-label="Endocrine glands">
      {visibleGlands.map((g) => <Toggle key={g.id} on={gland === g.id} onClick={() => pick(g.id)}>{g.name}</Toggle>)}
      <Toggle on={sex === 'female'} onClick={() => { const next = sex === 'male' ? 'female' : 'male'; setSex(next); if (gland === 'testes' || gland === 'ovaries') setGland(next === 'male' ? 'testes' : 'ovaries'); }}>{sex === 'male' ? 'Showing male' : 'Showing female'}</Toggle>
    </div>
    <div className="optics-controls">
      {gland === 'pancreas' && <>
        <RangeControl label="Insulin the pancreas can make" value={capacity} unit="%" min={10} max={100} step={10} onChange={(v) => { setCapacity(v); }} />
        <label>Meal<button type="button" className="cc-inline-action" onClick={meal.start} disabled={meal.running}>{meal.started ? 'Eat another meal' : 'Eat a meal'}</button></label>
      </>}
      {gland === 'thyroid' && <RangeControl label="Iodine in the diet" value={iodine} unit="%" min={0} max={100} step={10} onChange={setIodine} display={iodine >= 100 ? 'Iodised salt (100 %)' : `${iodine} % of need`} />}
      {gland === 'adrenal' && <label>Situation<button type="button" className="cc-inline-action" aria-pressed={scared} onClick={() => setScared((v) => !v)}>{scared ? 'Scary situation · calm down' : 'Calm · make it scary'}</button></label>}
      {gland === 'pituitary' && <RangeControl label="Growth hormone in childhood" value={gh} unit="%" min={20} max={150} step={10} onChange={setGh} display={`${gh} % of normal`} />}
      {gland === 'hypothalamus' && <label>Growth hormone level<button type="button" className="cc-inline-action" onClick={feedback.start} disabled={feedback.running}>Growth hormone falls low</button></label>}
      {(gland === 'testes' || gland === 'ovaries') && <RangeControl label="Age" value={age} unit="years" min={6} max={16} onChange={setAge} />}
    </div>
    <div className="optics-results">
      {gland === 'pancreas' && <><Result label="Blood sugar" value={meal.started ? `${now.sugar.toFixed(0)} mg/dL` : `${summary.fasting.toFixed(0)} mg/dL (before meal)`} /><Result label="Insulin" value={meal.started ? now.insulin.toFixed(0) : samples[0].insulin.toFixed(0)} /><Result label="After the meal" value={summary.highAfterMeal ? 'Sugar stays high (diabetes)' : 'Sugar returns to normal'} /></>}
      {gland === 'thyroid' && <><Result label="Thyroxin" value={`${Math.round(thyroid.thyroxin * 100)} % of normal`} /><Result label="Neck" value={thyroid.goitre ? 'Swollen: goitre' : 'Normal'} /></>}
      {gland === 'adrenal' && <><Result label="Heart rate" value={`${adrenaline.heartRate} beats/min`} /><Result label="Breathing rate" value={`${adrenaline.breathingRate} per min`} /><Result label="Blood to skeletal muscles" value={`${adrenaline.bloodToMuscles} %`} /></>}
      {gland === 'pituitary' && <><Result label="Adult height" value={`about ${growth.heightCm} cm`} /><Result label="Outcome" value={growth.label} /></>}
      {gland === 'hypothalamus' && <Result label="Feedback" value={feedback.done ? 'Growth hormone restored' : feedback.running ? 'Releasing hormone → pituitary' : 'Waiting'} />}
      {(gland === 'testes' || gland === 'ovaries') && <Result label={info.hormone} value={puberty > 0.3 ? 'Rising: changes of puberty' : 'Low'} />}
    </div>
    <p className="optics-explanation">{EXPLAIN_GLAND[gland]} Numbers are illustrative.</p>
  </>;
}

const EXPLAIN_GLAND = {
  pancreas: 'When blood sugar rises, pancreas cells detect it and make more insulin; as sugar falls, insulin secretion is reduced. This is a feedback mechanism. If too little insulin is made, sugar stays high (diabetes).',
  thyroid: 'Iodine is needed by the thyroid gland to make thyroxin, which regulates carbohydrate, protein and fat metabolism for growth. Without enough iodine, goitre can develop: a swollen neck.',
  adrenal: 'In a scary situation adrenaline goes into the blood. The heart beats faster, breathing quickens, and blood is diverted from the digestive system and skin to skeletal muscles.',
  pituitary: 'Growth hormone from the pituitary regulates growth and development. A deficiency in childhood leads to dwarfism.',
  hypothalamus: 'When growth hormone is low, the hypothalamus releases growth hormone releasing factor, which stimulates the pituitary to release growth hormone.',
  testes: 'At about 10–12 years, testosterone causes the changes associated with puberty in males.',
  ovaries: 'At about 10–12 years, oestrogen causes the changes associated with puberty in females.',
};

function panelDescription(gland, { summary, thyroid, adrenaline, growth, puberty }) {
  if (gland === 'pancreas') return `Peak blood sugar ${summary.peak.toFixed(0)}, ending at ${summary.end.toFixed(0)}.`;
  if (gland === 'thyroid') return thyroid.goitre ? 'Low iodine: goitre.' : 'Enough iodine.';
  if (gland === 'adrenal') return `Heart rate ${adrenaline.heartRate}.`;
  if (gland === 'pituitary') return growth.label;
  if (gland === 'testes' || gland === 'ovaries') return puberty > 0.3 ? 'Hormone rising.' : 'Hormone low.';
  return '';
}

function Bar({ x, y, w, label, value, color }) {
  return <g transform={`translate(${x} ${y})`}>
    <text x="0" y="0" className="cc-small">{label}</text>
    <rect x="0" y="8" width={w} height="16" rx="8" fill="#ece7dc" />
    <rect x="0" y="8" width={w * clamp(value, 0, 1)} height="16" rx="8" fill={color} className="cc-smooth" />
  </g>;
}

function GlandPanel({ gland, samples, shownMinutes, mealStarted, thyroid, adrenaline, scared, growth, gh, feedback, puberty, age, sex }) {
  if (gland === 'pancreas') {
    const gx = 340; const gy = 90; const gw = 470; const gh2 = 250;
    const sx = (t) => gx + (t / 300) * gw;
    const sy = (s) => gy + gh2 - ((clamp(s, 60, 260) - 60) / 200) * gh2;
    const iy = (i) => gy + gh2 - (clamp(i, 0, 60) / 60) * gh2;
    const visible = mealStarted ? samples.slice(0, shownMinutes + 1) : samples.slice(0, 1);
    return <g>
      <rect x={gx} y={gy} width={gw} height={gh2} fill={PAPER} stroke="#d6d2c8" />
      <rect x={gx} y={sy(140)} width={gw} height={sy(70) - sy(140)} fill="#e9f0e7" />
      <text x={gx + 6} y={sy(140) + 16} className="cc-small">usual range</text>
      <path d={toPath(visible.map((s) => [sx(s.t), sy(s.sugar)]))} stroke={WARM} strokeWidth="3" fill="none" />
      <path d={toPath(visible.map((s) => [sx(s.t), iy(s.insulin)]))} stroke={TEAL} strokeWidth="3" fill="none" strokeDasharray="6 4" />
      <text x={gx} y={gy + gh2 + 22} className="cc-small">0 h</text><text x={gx + gw} y={gy + gh2 + 22} textAnchor="end" className="cc-small">5 h</text>
      <text x={sx(20)} y={gy + gh2 + 22} textAnchor="middle" className="cc-small">meal</text>
      <g transform={`translate(${gx + 250} ${gy + gh2 + 44})`}><line x1="0" y1="-5" x2="24" y2="-5" stroke={WARM} strokeWidth="3" /><text x="30" y="0" className="cc-small">blood sugar</text><line x1="120" y1="-5" x2="144" y2="-5" stroke={TEAL} strokeWidth="3" strokeDasharray="6 4" /><text x="150" y="0" className="cc-small">insulin</text></g>
    </g>;
  }
  if (gland === 'thyroid') {
    return <g>
      <rect x="340" y="110" width="90" height="120" rx="8" fill={PAPER} stroke="#9b8558" strokeWidth="2" />
      <text x="385" y="160" textAnchor="middle" className="cc-small">salt</text>
      <text x="385" y="180" textAnchor="middle" className="cc-small">{thyroid.thyroxin >= 1 ? 'iodised' : 'low iodine'}</text>
      <path d="M440 170 H520" stroke={MUTED} strokeWidth="3" markerEnd="url(#cc-h-arrow)" />
      <defs><Arrow id="cc-h-arrow" color={MUTED} /></defs>
      <path d={`M${560 - 20 * thyroid.neckSwelling} 150 c-30 0 -40 50 0 50 h${40 + 40 * thyroid.neckSwelling} c40 0 30 -50 0 -50Z`} fill="#e1c9a3" stroke="#8c7b63" strokeWidth="2" />
      <text x="580" y="230" textAnchor="middle" className="cc-small">thyroid gland</text>
      <Bar x={340} y={280} w={440} label="Thyroxin made" value={thyroid.thyroxin} color={GREEN} />
      {thyroid.goitre && <text x="340" y="350" className="lab-label" fill="#a5523f">Goitre: swollen neck</text>}
    </g>;
  }
  if (gland === 'adrenal') {
    return <g>
      <path d="M560 150 c-24 -30 -70 -6 -44 30 l44 44 l44 -44 c26 -36 -20 -60 -44 -30Z" fill="#b65d53" className="cc-heart" style={{ animationDuration: `${60 / adrenaline.heartRate}s` }} />
      <text x="560" y="255" textAnchor="middle" className="lab-label">{adrenaline.heartRate} beats per minute</text>
      <Bar x={340} y={280} w={200} label="Blood to skeletal muscles" value={adrenaline.bloodToMuscles / 100} color={WARM} />
      <Bar x={580} y={280} w={200} label="Blood to digestion and skin" value={adrenaline.bloodToDigestionAndSkin / 100} color={TEAL} />
      <text x="340" y="355" className="lab-label muted">{scared ? 'Ready to fight or run away' : 'Resting'} · breathing {adrenaline.breathingRate} per min</text>
    </g>;
  }
  if (gland === 'pituitary') {
    const h = growth.heightCm;
    const scale = (cm) => cm * 1.4;
    return <g>
      <line x1="340" y1="360" x2="800" y2="360" stroke="#b9a989" strokeWidth="2" />
      {[['Child', 110], ['Adult', h]].map(([label, cm], i) => {
        const px = 450 + i * 200; const top = 360 - scale(cm);
        return <g key={label}>
          <circle cx={px} cy={top + 14} r="14" fill="#efe1d2" stroke="#b28d70" strokeWidth="2" />
          <rect x={px - 14} y={top + 30} width="28" height={Math.max(10, scale(cm) - 30)} rx="10" fill="#efe1d2" stroke="#b28d70" strokeWidth="2" />
          <text x={px + 26} y={top + 20} className="cc-small">{label} · {cm} cm</text>
        </g>;
      })}
      <Bar x={340} y={90} w={440} label={`Growth hormone in childhood: ${gh} %`} value={gh / 150} color={GREEN} />
    </g>;
  }
  if (gland === 'hypothalamus') {
    const t = feedback.started ? feedback.t / 3000 : 0;
    const level = feedback.started ? (t < 0.2 ? 0.3 : 0.3 + 0.7 * clamp((t - 0.6) / 0.4, 0, 1)) : 1;
    return <g>
      <rect x="360" y="110" width="150" height="50" rx="10" fill={t > 0.2 && t < 0.6 ? '#f2c999' : PAPER} stroke="#8c7b63" />
      <text x="435" y="140" textAnchor="middle" className="cc-small">Hypothalamus</text>
      <path d="M435 160 V220" stroke={MUTED} strokeWidth="3" markerEnd="url(#cc-h2-arrow)" />
      <defs><Arrow id="cc-h2-arrow" color={MUTED} /></defs>
      {t > 0.2 && t < 0.6 && <circle cx="435" cy={160 + ((t - 0.2) / 0.4) * 60} r="7" fill={WARM} />}
      <text x="450" y="196" className="cc-small">releasing hormone</text>
      <rect x="360" y="225" width="150" height="50" rx="10" fill={t >= 0.6 ? '#f2c999' : PAPER} stroke="#8c7b63" />
      <text x="435" y="255" textAnchor="middle" className="cc-small">Pituitary</text>
      <Bar x={560} y={180} w={230} label="Growth hormone in blood" value={level} color={GREEN} />
    </g>;
  }
  return <g>
    <Bar x={340} y={130} w={440} label={`${sex === 'male' ? 'Testosterone' : 'Oestrogen'} at age ${age}`} value={puberty} color={WARM} />
    <text x="340" y="230" className="lab-label">{puberty > 0.3 ? 'Changes of puberty begin' : 'Before puberty'}</text>
    <text x="340" y="256" className="lab-label muted">Puberty changes start at about 10–12 years</text>
  </g>;
}

// ---------- checks ----------
const CHECKS = {
  neuron: { question: 'Stimulate neuron 1. In which part is the electrical impulse changed into a chemical signal?', choices: [{ value: 'ending', label: 'At the nerve ending of the axon' }, { value: 'dendrite', label: 'At the dendrite tip' }, { value: 'body', label: 'In the cell body' }], answer: 'ending', explanation: 'At the end of the axon the impulse sets off the release of chemicals, which cross the synapse to the next neuron.' },
  reflex: { question: 'Where is the connection between the sensory and motor nerve made in a reflex arc?', choices: [{ value: 'spinal', label: 'In the spinal cord' }, { value: 'fore', label: 'In the thinking fore-brain' }, { value: 'muscle', label: 'In the arm muscle' }], answer: 'spinal', explanation: 'Reflex arcs are formed in the spinal cord, where input and output nerves first meet, so the response is quick.' },
  brain: { question: 'Which part of the brain lets you walk in a straight line and keep your balance?', choices: [{ value: 'cerebellum', label: 'Cerebellum' }, { value: 'medulla', label: 'Medulla' }, { value: 'cerebrum', label: 'Cerebrum' }], answer: 'cerebellum', explanation: 'The cerebellum in the hind-brain is responsible for precision of voluntary actions and for posture and balance.' },
  protection: { question: 'Remove the vertebral column and give a bump. What does the vertebral column protect?', choices: [{ value: 'spinal', label: 'The spinal cord' }, { value: 'brain', label: 'The brain' }, { value: 'heart', label: 'The heart' }], answer: 'spinal', explanation: 'The vertebral column, or backbone, protects the spinal cord. The skull and a fluid-filled balloon protect the brain.' },
  muscle: { question: 'How does a muscle cell shorten when an impulse arrives?', choices: [{ value: 'proteins', label: 'Special proteins change shape and arrangement' }, { value: 'water', label: 'It loses water' }, { value: 'grow', label: 'It grows new cells' }], answer: 'proteins', explanation: 'Muscle cells have special proteins that change their shape and arrangement in response to nerve impulses, giving a shorter form.' },
  'plant-compare': { question: 'Stop the seedling’s growth and change the days. What happens to its movement?', choices: [{ value: 'none', label: 'It does not move' }, { value: 'faster', label: 'It moves faster' }, { value: 'same', label: 'It moves as before' }], answer: 'none', explanation: 'The directional movement of a seedling is caused by growth. If it is prevented from growing, it will not show any movement.' },
  mimosa: { question: 'How do the leaflets of the sensitive plant fold?', choices: [{ value: 'water', label: 'Cells change their water content and shape' }, { value: 'muscle', label: 'Muscle cells contract' }, { value: 'growth', label: 'Cells grow on one side' }], answer: 'water', explanation: 'Plants have no muscle tissue. Cells change shape by changing the amount of water in them, which swells or shrinks them.' },
  tropism: { question: 'Light comes from the left. Where does auxin collect in the shoot?', choices: [{ value: 'shaded', label: 'On the right, shaded side' }, { value: 'lit', label: 'On the left, lit side' }, { value: 'root', label: 'In the root tip' }], answer: 'shaded', explanation: 'Auxin diffuses towards the shady side. Those cells grow longer, so the shoot bends towards light.' },
  hormones: { question: 'Set insulin to 20 % and eat a meal. What happens to blood sugar?', choices: [{ value: 'high', label: 'It rises and stays high' }, { value: 'normal', label: 'It returns to normal quickly' }, { value: 'low', label: 'It falls below normal' }], answer: 'high', explanation: 'Insulin from the pancreas regulates blood sugar. If not enough is secreted, the sugar level in the blood rises: diabetes.' },
};

const SCENES = {
  neuron: NeuronScene,
  reflex: ReflexScene,
  brain: BrainScene,
  protection: ProtectionScene,
  muscle: MuscleScene,
  'plant-compare': PlantCompareScene,
  mimosa: MimosaScene,
  tropism: TropismScene,
  hormones: HormonesScene,
};
