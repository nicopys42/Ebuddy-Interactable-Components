import React, { useEffect, useMemo, useRef, useState } from 'react';
import '../physics/OpticsLabs.css';
import './EnvironmentLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import {
  ORGANISMS, NCERT_CHAINS, validateChain, energyAtLevels, fractionOfProducerEnergy,
  WEB, webAfterRemoval, MAGNIFICATION_CHAIN, magnification, ECOSYSTEMS, simulateEcosystem,
  WASTE_ITEMS, remainingFraction, isCorrectBin, wasteToDump, ozoneFraction, uvAtGround,
} from './environmentModel.js';

const TOPIC_MODE = {
  'ecosystem-components': 'ecosystem',
  'food-chains-webs': 'chain',
  'human-activities-environment': 'magnify',
  'ozone-layer-depletion': 'ozone',
  'managing-garbage': 'garbage',
};

const EYEBROW = 'CLASS 10 · OUR ENVIRONMENT';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Seconds since start, driven by requestAnimationFrame. Stays at 0 when reduced motion or paused. */
function useClock(active = true) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active || prefersReducedMotion()) return undefined;
    let id;
    const start = performance.now();
    const loop = (now) => { setT((now - start) / 1000); id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
  return t;
}

/** Plays a value from its current position to `max` over `seconds`; jumps when reduced motion. */
function usePlayer(value, setValue, max, seconds) {
  const [playing, setPlaying] = useState(false);
  const valueRef = useRef(value);
  valueRef.current = value;
  useEffect(() => {
    if (!playing) return undefined;
    if (prefersReducedMotion()) { setValue(max); setPlaying(false); return undefined; }
    let id;
    let last = performance.now();
    const loop = (now) => {
      const next = Math.min(max, valueRef.current + ((now - last) / 1000) * (max / seconds));
      last = now;
      setValue(next);
      if (next >= max) { setPlaying(false); return; }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [playing, max, seconds, setValue]);
  const play = () => { if (valueRef.current >= max) setValue(0); setPlaying(true); };
  return { playing, play, stop: () => setPlaying(false) };
}

export default function EnvironmentLab({ topicId, onSimulationActivity, paused }) {
  const mode = TOPIC_MODE[topicId] || 'ecosystem';
  const common = { topicId, onSimulationActivity, paused };
  if (mode === 'chain') return <FoodChainLab {...common} />;
  if (mode === 'magnify') return <MagnifyLab {...common} standalone />;
  if (mode === 'ozone') return <OzoneLab {...common} />;
  if (mode === 'garbage') return <GarbageLab {...common} />;
  return <EcosystemLab {...common} />;
}

function Heading({ title, hint, formula }) {
  return <div className="optics-lab-heading">
    <div><span className="optics-eyebrow">{EYEBROW}</span><h2>{title}</h2><p>{hint}</p></div>
    <span className="optics-formula">{formula}</span>
  </div>;
}

function RangeControl({ label, value, display, min, max, step = 1, onChange }) {
  return <label>{label}<output>{display ?? value}</output><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}
function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }
function Toggle({ on, onClick, children }) { return <button type="button" className={on ? 'active' : ''} aria-pressed={on} onClick={onClick}>{children}</button>; }

function wrapText(text, max) {
  const lines = [''];
  for (const word of text.split(' ')) {
    if ((lines[lines.length - 1] + ' ' + word).trim().length > max) lines.push(word);
    else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + word).trim();
  }
  return lines;
}
function seeded(i, salt = 1) { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); }
function fmtKJ(v) {
  if (v >= 100) return `${Math.round(v).toLocaleString('en-IN')} kJ`;
  if (v >= 1) return `${v.toFixed(1)} kJ`;
  if (v >= 0.01) return `${v.toFixed(2)} kJ`;
  return `${v.toPrecision(1)} kJ`;
}
function fmtPpm(v) { return v >= 10 ? `${Math.round(v)} ppm` : v >= 1 ? `${v.toFixed(1)} ppm` : `${v.toFixed(2)} ppm`; }

/* ======================= 13.1 Ecosystem ======================= */

const ECO_EMOJI = {
  pond: { producers: ['🌿', '🌱', '🌿'], consumers: ['🐟', '🐸', '🐌'] },
  garden: { producers: ['🌻', '🌹', '🌿'], consumers: ['🐸', '🐛', '🐦'] },
  aquarium: { producers: ['🌿', '🌱', '🌿'], consumers: ['🐟', '🐠', '🐌'] },
};

function EcosystemLab({ topicId, onSimulationActivity, paused }) {
  const [eco, setEco] = useState('pond');
  const [decomposers, setDecomposers] = useState(true);
  const [day, setDay] = useState(0);
  const [highlight, setHighlight] = useState(null);
  const [cleanedOnDay, setCleanedOnDay] = useState(null);
  const player = usePlayer(day, setDay, 60, 8);
  const t = useClock(!paused);
  const days = Math.round(day);
  const sim = useMemo(() => simulateEcosystem({ ecosystem: eco, days, decomposers, cleanedOnDay: cleanedOnDay !== null && cleanedOnDay < days ? cleanedOnDay : null }), [eco, days, decomposers, cleanedOnDay]);
  const info = ECOSYSTEMS[eco];
  const pileCount = Math.min(64, Math.round(sim.dead));
  const nutrientCount = Math.min(36, Math.round(sim.nutrients));
  const isGarden = eco === 'garden';
  const isTank = eco === 'aquarium';
  const medium = isGarden ? { x: 60, y: 268, w: 720, h: 128 } : isTank ? { x: 220, y: 118, w: 400, h: 232 } : { x: 170, y: 178, w: 500, h: 172 };
  const base = isGarden ? 266 : 344;
  const plantScale = 0.55 + 0.45 * sim.plantHealth;
  const plantFill = sim.plantHealth > 0.5 ? '#4f8a5b' : sim.plantHealth > 0.2 ? '#9a9a4a' : '#a07a4a';
  const dim = (group) => (highlight && highlight !== group ? 0.25 : 1);
  const emoji = ECO_EMOJI[eco];
  const producerXs = isGarden ? [150, 260, 560] : isTank ? [270, 330, 560] : [220, 300, 610];
  const consumerSpots = isGarden ? [[380, 240], [470, 220], [650, 120]] : isTank ? [[360, 210 + 8 * Math.sin(t)], [480, 250 - 6 * Math.sin(t * 1.3)], [590, 330]] : [[390 + 20 * Math.sin(t * 0.7), 250], [520, 172], [600, 330]];
  const describe = `${info.name}, a ${info.type} ecosystem, day ${days}. Decomposers ${decomposers ? 'present' : 'removed'}. Dead remains ${sim.dead.toFixed(0)} units, nutrients ${sim.nutrients.toFixed(0)} units, plants ${sim.plantHealth > 0.5 ? 'healthy' : 'wilting'}.`;

  const switchEco = (id) => { setEco(id); setDay(0); setCleanedOnDay(null); player.stop(); };

  return <section className="optics-lab env-lab" aria-label="Ecosystem components">
    <Heading title="What is in an ecosystem?" hint="Remove the decomposers and run 60 days. Watch dead remains and nutrients." formula="Ecosystem = biotic + abiotic components" />
    <div className="circuit-parts" role="group" aria-label="Choose an ecosystem">
      {Object.entries(ECOSYSTEMS).map(([id, e]) => <Toggle key={id} on={eco === id} onClick={() => switchEco(id)}>{e.name} · {e.type}</Toggle>)}
    </div>
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={describe}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <g opacity={dim('abiotic')}>
          <circle cx="70" cy="62" r="30" fill="#f2c65c" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={70 + 38 * Math.cos(i * Math.PI / 4)} y1={62 + 38 * Math.sin(i * Math.PI / 4)} x2={70 + 50 * Math.cos(i * Math.PI / 4)} y2={62 + 50 * Math.sin(i * Math.PI / 4)} stroke="#e0a93a" strokeWidth="3" />)}
          <EcoTag x={110} y={40} kind="abiotic">Sunlight · temperature</EcoTag>
          <g transform="translate(700 36)"><ellipse cx="40" cy="20" rx="44" ry="18" fill="#dfe3e2" /><ellipse cx="12" cy="26" rx="24" ry="14" fill="#dfe3e2" />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={10 + i * 18} y1={44 + ((t * 40 + i * 9) % 18)} x2={6 + i * 18} y2={52 + ((t * 40 + i * 9) % 18)} stroke="#5a9bb0" strokeWidth="2" />)}
          </g>
          <EcoTag x={636} y={98} kind="abiotic">Rainfall · wind</EcoTag>
        </g>

        {/* medium: soil, pond water or aquarium water */}
        {isGarden && <rect x="0" y="262" width="840" height="148" fill="#cdb892" />}
        {!isGarden && !isTank && <><rect x="0" y="160" width="840" height="250" fill="#d6c9a6" /><path d="M160 178 Q420 150 680 178 L670 350 Q420 372 180 350Z" fill="#b9d8d4" /></>}
        {isTank && <><rect x="0" y="360" width="840" height="50" fill="#d9d2c0" /><rect x="220" y="110" width="400" height="250" rx="6" fill="#c7e1df" stroke="#7d9698" strokeWidth="4" /><rect x="224" y="335" width="392" height="22" fill="#b5a689" />
          <rect x="586" y="300" width="22" height="36" rx="3" fill="#7d8b8e" />
          {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={597 + 5 * Math.sin(t * 3 + i)} cy={300 - ((t * 60 + i * 30) % 180)} r="4" fill="none" stroke="#6e9aa0" strokeWidth="1.5" />)}
          <text x="632" y="306" className="env-small">Aerator (oxygen pump)</text></>}
        <g opacity={dim('abiotic')}>
          <EcoTag x={isGarden ? 60 : isTank ? 236 : 186} y={isGarden ? 380 : isTank ? 128 : 200} kind="abiotic">{isGarden ? 'Soil · minerals' : 'Water · oxygen · minerals'}</EcoTag>
        </g>

        {/* nutrients released by decomposers */}
        <g opacity={dim('abiotic')}>
          {Array.from({ length: nutrientCount }, (_, i) => <circle key={i} cx={medium.x + 20 + seeded(i, 3) * (medium.w - 40)} cy={medium.y + 24 + seeded(i, 7) * (medium.h - 60)} r="4" fill="#3d9a6a" opacity=".8" />)}
        </g>

        {/* producers */}
        <g opacity={dim('biotic')}>
          {producerXs.map((x, i) => <g key={x} transform={`translate(${x} ${base}) scale(${plantScale})`}>
            <path d="M0 0 C-6 -40 -18 -60 -8 -90 M0 0 C4 -40 16 -70 10 -100 M0 0 C-2 -30 -30 -40 -36 -66" fill="none" stroke={plantFill} strokeWidth="5" strokeLinecap="round" />
            {isGarden && i < 2 && <text x="-4" y="-104" fontSize="30" textAnchor="middle">{emoji.producers[i]}</text>}
          </g>)}
          {/* consumers */}
          {consumerSpots.map(([x, y], i) => <text key={i} x={x} y={y} fontSize="30" textAnchor="middle">{emoji.consumers[i]}</text>)}
          <EcoTag x={producerXs[0] - 40} y={base - 150} kind="biotic">Producers</EcoTag>
          <EcoTag x={consumerSpots[0][0] - 30} y={consumerSpots[0][1] - 52} kind="biotic">Consumers</EcoTag>
        </g>

        {/* dead remains pile */}
        {Array.from({ length: pileCount }, (_, i) => {
          const col = i % 16; const row = Math.floor(i / 16);
          return <ellipse key={i} cx={300 + col * 16 + (row % 2) * 8} cy={base - 4 - row * 7} rx="8" ry="4" fill={i % 3 ? '#8b6a43' : '#6f5638'} transform={`rotate(${(seeded(i) - 0.5) * 50} ${300 + col * 16} ${base - 4 - row * 7})`} />;
        })}
        {pileCount > 0 && <text x="420" y={base - 18 - Math.floor((pileCount - 1) / 16) * 7} textAnchor="middle" className="env-small">Dead remains and waste</text>}

        {/* decomposers */}
        <g opacity={dim('biotic')}>
          {decomposers ? <>
            {Array.from({ length: 10 }, (_, i) => <rect key={i} x={290 + i * 26 + 3 * Math.sin(t * 4 + i)} y={base + 6 + (i % 2) * 6} width="9" height="4" rx="2" fill="#7c5a9b" />)}
            <EcoTag x={isGarden ? 560 : 480} y={base + (isGarden ? 34 : 30)} kind="biotic">Decomposers: bacteria, fungi</EcoTag>
            <path d={`M560 ${base - 10} C 640 ${base - 60} 640 ${base - 120} ${producerXs[2] + 10} ${base - 110}`} fill="none" stroke="#3d9a6a" strokeWidth="2.5" strokeDasharray="7 5" markerEnd="url(#env-eco-arrow)" />
            <text x="650" y={base - 60} className="env-small" fill="#2f6f4d">nutrients back to plants</text>
          </> : <text x="420" y={base + 30} textAnchor="middle" className="env-warn">No decomposers: nothing breaks down the dead remains</text>}
        </g>
        <defs><marker id="env-eco-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#3d9a6a" /></marker></defs>
        <text x="20" y="398" className="env-small">Day {days}</text>
      </svg>
    </div>
    <div className="circuit-parts env-controls-row">
      <Toggle on={decomposers} onClick={() => setDecomposers((v) => !v)}>{decomposers ? 'Decomposers present' : 'Decomposers removed'}</Toggle>
      <Toggle on={highlight === 'biotic'} onClick={() => setHighlight((h) => (h === 'biotic' ? null : 'biotic'))}>Show biotic</Toggle>
      <Toggle on={highlight === 'abiotic'} onClick={() => setHighlight((h) => (h === 'abiotic' ? null : 'abiotic'))}>Show abiotic</Toggle>
      <button type="button" onClick={player.playing ? player.stop : player.play}>{player.playing ? 'Pause' : 'Run 60 days'}</button>
      {isTank && <button type="button" onClick={() => setCleanedOnDay(days)} disabled={days === 0}>Clean the aquarium</button>}
    </div>
    <div className="optics-controls">
      <RangeControl label="Days passed" value={days} display={`${days} days`} min={0} max={60} onChange={(v) => { player.stop(); setDay(v); }} />
    </div>
    <div className="optics-results">
      <Result label="Ecosystem" value={`${info.name} · ${info.type}`} />
      <Result label="Dead remains" value={`${sim.dead.toFixed(0)} units`} />
      <Result label="Nutrients in soil/water" value={`${sim.nutrients.toFixed(0)} units`} />
      <Result label="Plants" value={sim.plantHealth > 0.5 ? 'Healthy' : sim.plantHealth > 0.2 ? 'Short of nutrients' : 'Wilting'} />
    </div>
    <p className="optics-explanation">{!decomposers
      ? 'Without bacteria and fungi the dead remains are not broken down. The soil is not replenished, so plants run short of nutrients.'
      : isTank ? 'An aquarium is a human-made ecosystem. Fish food and waste collect faster than they break down here, so it needs cleaning once in a while.'
        : 'Decomposers break down complex organic substances into simple inorganic substances. Plants use these again, so the pile stays small.'} <span className="env-note">Amounts are illustrative.</span></p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity}
      question="Remove the decomposers and run 60 days. What happens?"
      choices={[{ value: 'pile', label: 'Dead remains pile up and the soil is not replenished' }, { value: 'same', label: 'Nothing changes; plants recycle the remains' }, { value: 'faster', label: 'Consumers break the remains down faster' }]}
      answer="pile" explanation="Bacteria and fungi break down dead remains into simple substances that go back to the soil. Without them, the remains pile up and nutrients are not returned." />
  </section>;
}

function EcoTag({ x, y, kind, children }) {
  const w = String(children).length * 7.4 + 18;
  return <g className={`env-tag env-tag-${kind}`}><rect x={x} y={y - 15} width={w} height="22" rx="5" /><text x={x + 9} y={y + 1}>{children}</text></g>;
}

/* ======================= 13.1.1 Food chains and webs ======================= */

const ORG_EMOJI = { grass: '🌾', trees: '🌳', 'aquatic-plants': '🌿', grasshopper: '🦗', deer: '🦌', goat: '🐐', 'aquatic-insect': '🪲', frog: '🐸', fish: '🐟', snake: '🐍', tiger: '🐅', crane: '🐦', eagle: '🦅', human: '🧑' };
const LEVEL_SHORT = ['Producer', 'Primary consumer', 'Secondary consumer', 'Tertiary consumer', 'Level 5'];
const SLOT_X = [110, 265, 420, 575, 730];

function FoodChainLab({ topicId, onSimulationActivity, paused }) {
  const [view, setView] = useState('chain');
  return <section className="optics-lab env-lab" aria-label="Food chains and webs">
    <div className="circuit-parts env-view-row" role="group" aria-label="Choose a view">
      <Toggle on={view === 'chain'} onClick={() => setView('chain')}>Food chain · energy</Toggle>
      <Toggle on={view === 'web'} onClick={() => setView('web')}>Food web</Toggle>
      <Toggle on={view === 'magnify'} onClick={() => setView('magnify')}>Pesticides in the chain</Toggle>
    </div>
    {view === 'chain' && <ChainEnergy topicId={topicId} onSimulationActivity={onSimulationActivity} paused={paused} />}
    {view === 'web' && <FoodWeb topicId={topicId} onSimulationActivity={onSimulationActivity} />}
    {view === 'magnify' && <MagnifyBody topicId={topicId} onSimulationActivity={onSimulationActivity} paused={paused} />}
  </section>;
}

function ChainEnergy({ topicId, onSimulationActivity, paused }) {
  const [chain, setChain] = useState(NCERT_CHAINS.grassland.slice(0, 3));
  const [sunlight, setSunlight] = useState(100000);
  const [capture, setCapture] = useState(1);
  const [transfer, setTransfer] = useState(10);
  const [dropHover, setDropHover] = useState(false);
  const t = useClock(!paused);
  const check = validateChain(chain);
  const energies = energyAtLevels({ sunlightKJ: sunlight, capturePercent: capture, transferPercent: transfer, levels: Math.max(1, check.validLength) });
  const producerE = energies[0];
  const add = (id) => setChain((c) => (c.length >= 5 ? c : [...c, id]));
  const topLevel = check.validLength;
  const topE = topLevel ? energies[topLevel - 1] : 0;
  const describe = `Food chain ${chain.map((id) => ORGANISMS[id].name).join(' to ') || 'empty'}. ${check.valid ? '' : check.error} Producers get ${fmtKJ(producerE)}${topLevel > 1 ? `, level ${topLevel} gets ${fmtKJ(topE)}` : ''}.`;

  return <>
    <Heading title="Energy along a food chain" hint="Drag or tap organisms to build a chain. Change the sunlight and see the energy left at each trophic level." formula="≈1 % of sunlight captured · ≈10 % passed on" />
    <div className="circuit-parts env-palette" role="group" aria-label="Organisms: tap to add to the chain">
      {Object.entries(ORGANISMS).map(([id, o]) => <button key={id} type="button" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', id)} onClick={() => add(id)} disabled={chain.length >= 5}>
        <span aria-hidden="true">{ORG_EMOJI[id]}</span> {o.name}</button>)}
    </div>
    <div className={`optics-diagram-wrap ${dropHover ? 'env-drop-hover' : ''}`} onDragOver={(e) => { e.preventDefault(); setDropHover(true); }} onDragLeave={() => setDropHover(false)} onDrop={(e) => { e.preventDefault(); setDropHover(false); const id = e.dataTransfer.getData('text/plain'); if (ORGANISMS[id]) add(id); }}>
      <svg viewBox="0 0 840 410" role="img" aria-label={describe}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <defs><marker id="env-chain-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill="#56856b" /></marker>
          <marker id="env-heat-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#bd752b" /></marker></defs>
        <circle cx="34" cy="44" r="18" fill="#f2c65c" /><text x="58" y="30" className="env-small">Sunlight {sunlight.toLocaleString('en-IN')} kJ · {capture} % captured</text>
        {chain.length > 0 && <path d="M44 58 L80 74" stroke="#e0a93a" strokeWidth="3" markerEnd="url(#env-heat-arrow)" />}
        {SLOT_X.map((x, i) => {
          const id = chain[i];
          const bad = id && i >= check.validLength;
          return <g key={x}>
            {i > 0 && i < chain.length && <path d={`M${SLOT_X[i - 1] + 38} 84 L${x - 40} 84`} stroke={bad ? '#b65d53' : '#56856b'} strokeWidth="3" markerEnd="url(#env-chain-arrow)" />}
            {id ? <>
              <circle cx={x} cy="84" r="34" fill={bad ? '#f4e1dc' : '#fffefa'} stroke={bad ? '#b65d53' : '#8aa894'} strokeWidth="2.5" />
              <text x={x} y="96" fontSize="32" textAnchor="middle">{ORG_EMOJI[id]}</text>
              <text x={x} y="136" textAnchor="middle" className="lab-label">{ORGANISMS[id].name}</text>
            </> : <><circle cx={x} cy="84" r="34" fill="none" stroke="#b9b5aa" strokeWidth="2" strokeDasharray="6 5" /><text x={x} y="89" textAnchor="middle" className="env-small">{i === chain.length ? 'add' : ''}</text></>}
          </g>;
        })}
        {/* energy particles moving along valid links */}
        {Array.from({ length: Math.max(0, check.validLength - 1) }, (_, link) => {
          const n = Math.max(1, 5 - 2 * link);
          return Array.from({ length: n }, (_, k) => {
            const p = (t * 0.45 + k / n) % 1;
            return <circle key={`${link}-${k}`} cx={SLOT_X[link] + 40 + p * (SLOT_X[link + 1] - SLOT_X[link] - 80)} cy={84} r={4} fill="#e0a93a" opacity={0.9 - 0.25 * link} />;
          });
        })}
        {!check.valid && chain.length > 0 && <text x="420" y="166" textAnchor="middle" className="env-warn">{check.error}</text>}
        {/* energy bars, linear scale relative to producers */}
        <line x1="40" y1="360" x2="810" y2="360" stroke="#b9b5aa" />
        {energies.slice(0, check.validLength).map((e, i) => {
          const h = Math.max(2, 170 * (e / producerE));
          return <g key={i}>
            <rect x={SLOT_X[i] - 34} y={360 - h} width="68" height={h} rx="3" fill={i === 0 ? '#7fb08a' : i === 1 ? '#a8c47a' : i === 2 ? '#c9a27a' : '#b88a8a'} />
            <text x={SLOT_X[i]} y={352 - h} textAnchor="middle" className="lab-label">{fmtKJ(e)}</text>
            <text x={SLOT_X[i]} y="380" textAnchor="middle" className="env-small">{LEVEL_SHORT[i]}</text>
            <text x={SLOT_X[i]} y="398" textAnchor="middle" className="env-small">{Math.round(fractionOfProducerEnergy(i + 1, transfer) * 100000) / 1000} % of level 1</text>
            {i < check.validLength - 1 && <path d={`M${SLOT_X[i] + 36} ${Math.max(205, 352 - h)} q 14 -12 0 -24 q -14 -12 0 -24`} fill="none" stroke="#bd752b" strokeWidth="2" markerEnd="url(#env-heat-arrow)" transform={`translate(${6 + 2 * Math.sin(t * 3 + i)} 0)`} />}
          </g>;
        })}
        {check.validLength > 1 && <text x={SLOT_X[0] + 52} y="196" className="env-small" fill="#96581f">{100 - transfer} % lost as heat, digestion, work</text>}
      </svg>
    </div>
    <div className="circuit-parts env-controls-row" role="group" aria-label="Chain presets">
      <button type="button" onClick={() => setChain(NCERT_CHAINS.forest)}>Forest</button>
      <button type="button" onClick={() => setChain(NCERT_CHAINS.grassland)}>Grassland</button>
      <button type="button" onClick={() => setChain(NCERT_CHAINS.pond)}>Pond</button>
      <button type="button" onClick={() => setChain(NCERT_CHAINS.exercise)}>Grass → goat → human</button>
      <button type="button" onClick={() => setChain((c) => c.slice(0, -1))} disabled={!chain.length}>Remove last</button>
      <button type="button" onClick={() => setChain([])} disabled={!chain.length}>Clear</button>
    </div>
    <div className="optics-controls">
      <RangeControl label="Sunlight falling on leaves" value={sunlight} display={`${sunlight.toLocaleString('en-IN')} kJ`} min={10000} max={1000000} step={10000} onChange={setSunlight} />
      <RangeControl label="Share captured by plants (NCERT ≈ 1 %)" value={capture} display={`${capture} %`} min={0.5} max={3} step={0.5} onChange={setCapture} />
      <RangeControl label="Share passed to next level (NCERT ≈ 10 %)" value={transfer} display={`${transfer} %`} min={5} max={20} onChange={setTransfer} />
    </div>
    <div className="optics-results">
      <Result label="Trophic levels" value={`${check.validLength}`} />
      <Result label="Producers" value={fmtKJ(producerE)} />
      <Result label={`Level ${Math.max(1, topLevel)}`} value={fmtKJ(topE)} />
      <Result label="Energy flow" value="One way: Sun → producers → consumers" />
    </div>
    <p className="optics-explanation">{check.validLength >= 4
      ? `By level ${check.validLength} only ${fmtKJ(topE)} is left, so very little usable energy remains. This is why food chains generally have only three or four steps.`
      : 'At each step most of the food energy is lost as heat or used in digestion and work. Only about 10 % becomes body mass for the next level.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity}
      question="Build a four-level chain with 10 % passed on. What share of the producers’ energy reaches the fourth level?"
      choices={[{ value: '10', label: '10 %' }, { value: '1', label: '1 %' }, { value: '0.1', label: '0.1 %' }]}
      answer="0.1" explanation="Each step keeps about 10 %: 10 % × 10 % × 10 % = 0.1 % of the producers’ energy reaches the fourth level." />
  </>;
}

const WEB_POS = {
  plants: [420, 360], grasshopper: [130, 268], mouse: [330, 268], rabbit: [520, 268], deer: [710, 268],
  frog: [130, 168], snake: [330, 168], fox: [560, 168], peacock: [160, 66], eagle: [420, 66], tiger: [710, 66],
};
const WEB_EMOJI = { plants: '🌿', grasshopper: '🦗', mouse: '🐁', rabbit: '🐇', deer: '🦌', frog: '🐸', snake: '🐍', fox: '🦊', peacock: '🦚', eagle: '🦅', tiger: '🐅' };

function FoodWeb({ topicId, onSimulationActivity }) {
  const [removed, setRemoved] = useState([]);
  const effects = useMemo(() => webAfterRemoval(removed), [removed]);
  const toggle = (id) => setRemoved((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]));
  const statusOf = (id) => (removed.includes(id) ? 'removed' : effects.starving.includes(id) ? 'starving' : effects.fewerFoods.includes(id) ? 'fewer' : effects.mayIncrease.includes(id) ? 'increase' : 'ok');
  const names = (ids) => ids.map((id) => WEB[id].name).join(', ') || 'none';
  const describe = removed.length ? `Removed ${names(removed)}. Lose all food: ${names(effects.starving)}. Fewer foods: ${names(effects.fewerFoods)}. May increase: ${names(effects.mayIncrease)}.` : 'Food web of eleven species. Arrows point from the food to the eater.';

  return <>
    <Heading title="A food web" hint="Tap a species to remove it. See who loses food and who may increase." formula="Food web = branching food chains" />
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={describe}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <defs><marker id="env-web-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#6d7b74" /></marker></defs>
        {Object.entries(WEB).flatMap(([id, sp]) => sp.eats.map((food) => {
          const [x1, y1] = WEB_POS[food]; const [x2, y2] = WEB_POS[id];
          const len = Math.hypot(x2 - x1, y2 - y1); const ux = (x2 - x1) / len; const uy = (y2 - y1) / len;
          const broken = removed.includes(food) || removed.includes(id) || effects.starving.includes(food) || effects.starving.includes(id);
          return <line key={`${food}-${id}`} x1={x1 + ux * 30} y1={y1 + uy * 30} x2={x2 - ux * 32} y2={y2 - uy * 32} stroke={broken ? '#c9c4b8' : '#6d7b74'} strokeWidth="2" strokeDasharray={broken ? '5 5' : undefined} markerEnd={broken ? undefined : 'url(#env-web-arrow)'} />;
        }))}
        {Object.keys(WEB).map((id) => {
          const [x, y] = WEB_POS[id]; const st = statusOf(id);
          return <g key={id} className={`env-web-node env-web-${st}`} role="button" tabIndex={0} aria-pressed={removed.includes(id)} aria-label={`${WEB[id].name}: ${st === 'ok' ? 'present' : st}. Press to ${removed.includes(id) ? 'restore' : 'remove'}.`}
            onClick={() => toggle(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(id); } }}>
            <circle cx={x} cy={y} r="28" />
            <text x={x} y={y + 10} fontSize="28" textAnchor="middle" opacity={st === 'removed' ? 0.25 : 1}>{WEB_EMOJI[id]}</text>
            {st === 'removed' && <path d={`M${x - 18} ${y - 18}L${x + 18} ${y + 18}M${x + 18} ${y - 18}L${x - 18} ${y + 18}`} stroke="#b65d53" strokeWidth="4" />}
            <text x={x} y={y + 46} textAnchor="middle" className="lab-label">{WEB[id].name}{st === 'increase' ? ' ↑' : st === 'starving' ? ' ✗ food' : ''}</text>
          </g>;
        })}
      </svg>
    </div>
    <div className="circuit-parts env-controls-row" role="group" aria-label="Remove or restore species">
      {Object.keys(WEB).map((id) => <Toggle key={id} on={removed.includes(id)} onClick={() => toggle(id)}>{removed.includes(id) ? `Restore ${WEB[id].name}` : `Remove ${WEB[id].name}`}</Toggle>)}
    </div>
    <div className="optics-results env-legend">
      <Result label="Lose all their food" value={names(effects.starving)} />
      <Result label="Have fewer foods" value={names(effects.fewerFoods)} />
      <Result label="May increase (fewer eaters)" value={names(effects.mayIncrease)} />
    </div>
    <p className="optics-explanation">{removed.length ? 'An eater with other foods survives on them; an eater that loses all its food dies out. Removing one species changes the numbers of others.' : 'Each organism is generally eaten by two or more kinds of organisms. Branching links make a food web.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity}
      question="Remove the frog. Does the snake lose all its food?"
      choices={[{ value: 'no', label: 'No, it can still eat mice' }, { value: 'yes', label: 'Yes, it dies out' }, { value: 'more', label: 'It gets more food' }]}
      answer="no" explanation="In a food web the snake has more than one food. It loses the frog but can still eat mice." />
  </>;
}

/* ======================= Biological magnification ======================= */

const MAG_X = [100, 260, 420, 580, 740];
const MAG_EMOJI = ['💧', '🌿', '🐟', '🐠', '🧑'];

function MagnifyLab({ topicId, onSimulationActivity, paused }) {
  return <section className="optics-lab env-lab" aria-label="Pesticides in the food chain">
    <MagnifyBody topicId={topicId} onSimulationActivity={onSimulationActivity} paused={paused} human />
  </section>;
}

function MagnifyBody({ topicId, onSimulationActivity, paused, human = false }) {
  const [water, setWater] = useState(0.02);
  const [multiplier, setMultiplier] = useState(10);
  const [degradable, setDegradable] = useState(false);
  const [sprayed, setSprayed] = useState(true);
  const t = useClock(!paused);
  const conc = magnification({ waterPpm: sprayed ? water : 0, multiplierPerLevel: multiplier, degradable });
  const describe = sprayed ? `Pesticide ${fmtPpm(conc[0])} in water rises to ${fmtPpm(conc[4])} in humans with an illustrative ×${multiplier} per level.${degradable ? ' Degradable chemical: broken down, no build-up.' : ''}` : 'No pesticide sprayed.';
  const barH = (c) => (c <= 0 ? 0 : Math.max(6, 34 + 42 * Math.log10(c / Math.max(water, 1e-6))));

  return <>
    <Heading title={human ? 'Our activities reach the food chain' : 'Biological magnification'} hint="Spray pesticide on the crop field. Follow the chemical up the food chain to us." formula="Non-degradable chemical: concentration rises at each level" />
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={describe}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <defs><marker id="env-mag-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#56856b" /></marker></defs>
        {/* crop field with spray washing into the water */}
        <rect x="24" y="22" width="150" height="54" rx="6" fill="#d8c98f" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${34 + i * 16} 76 v-26 m0 10 l-6 -8 m6 4 l6 -8`} stroke="#6c8f3f" strokeWidth="2" fill="none" />)}
        <text x="186" y="40" className="env-small">Crop field</text>
        {sprayed && Array.from({ length: 8 }, (_, i) => { const p = (t * 0.35 + i / 8) % 1; return <circle key={i} cx={60 + i * 12 + p * 20} cy={80 + p * 90} r="3.5" fill="#c0508a" opacity={1 - p * 0.5} />; })}
        {sprayed && <text x="186" y="64" className="env-small">Pesticide washed into water</text>}
        {MAGNIFICATION_CHAIN.map((name, i) => {
          const c = conc[i]; const dots = !sprayed ? 0 : degradable ? (i === 0 ? 5 : 0) : Math.min(36, 4 + i * 8);
          const h = barH(c);
          return <g key={name}>
            {i > 0 && <path d={`M${MAG_X[i - 1] + 44} 200 L${MAG_X[i] - 46} 200`} stroke="#56856b" strokeWidth="3" markerEnd="url(#env-mag-arrow)" />}
            <circle cx={MAG_X[i]} cy="200" r="42" fill="#fffefa" stroke="#8aa894" strokeWidth="2" />
            <text x={MAG_X[i]} y="212" fontSize="32" textAnchor="middle" opacity=".55">{MAG_EMOJI[i]}</text>
            {Array.from({ length: dots }, (_, k) => <circle key={k} cx={MAG_X[i] + (seeded(k, i + 2) - 0.5) * 56} cy={200 + (seeded(k, i + 9) - 0.5) * 56} r="3" fill="#c0508a" />)}
            <text x={MAG_X[i]} y="262" textAnchor="middle" className="lab-label">{name}</text>
            <rect x={MAG_X[i] - 26} y={390 - h} width="52" height={h} rx="3" fill="#d58ab0" />
            <text x={MAG_X[i]} y={382 - h} textAnchor="middle" className="lab-label">{c > 0 ? fmtPpm(c) : i > 0 && sprayed ? 'broken down' : '0'}</text>
          </g>;
        })}
        {sprayed && !degradable && MAG_X.slice(0, -1).map((x, i) => { const p = (t * 0.4 + i * 0.2) % 1; return <circle key={i} cx={x + 44 + p * 72} cy={200} r="4" fill="#c0508a" />; })}
        <text x="820" y="300" textAnchor="end" className="env-small">Concentration (log scale) · illustrative ×{multiplier} per level</text>
      </svg>
    </div>
    <div className="circuit-parts env-controls-row">
      <Toggle on={sprayed} onClick={() => setSprayed((v) => !v)}>{sprayed ? 'Pesticide sprayed' : 'No pesticide'}</Toggle>
      <Toggle on={degradable} onClick={() => setDegradable((v) => !v)}>{degradable ? 'Chemical breaks down (what if?)' : 'Chemical not degradable'}</Toggle>
    </div>
    <div className="optics-controls">
      <RangeControl label="Pesticide in water" value={water} display={fmtPpm(water)} min={0.01} max={0.1} step={0.01} onChange={setWater} />
      <RangeControl label="Build-up per level (illustrative)" value={multiplier} display={`× ${multiplier}`} min={2} max={10} onChange={setMultiplier} />
    </div>
    <div className="optics-results">
      <Result label="In water" value={fmtPpm(conc[0])} />
      <Result label="In big fish" value={conc[3] > 0 ? fmtPpm(conc[3]) : '0'} />
      <Result label="In humans (top level)" value={conc[4] > 0 ? fmtPpm(conc[4]) : '0'} />
      <Result label="Times the water level" value={conc[0] > 0 ? `× ${Math.round(conc[4] / conc[0]).toLocaleString('en-IN')}` : '—'} />
    </div>
    <p className="optics-explanation">{!sprayed ? 'No chemical enters the water, so nothing enters the food chain.' : degradable ? 'If a chemical were broken down, it would not build up. Real pesticides like these are not degradable.' : 'The chemical is not degradable, so it accumulates at each trophic level. Humans are at the top, so the most collects in our bodies. This is biological magnification.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity}
      question="Which level of this chain collects the highest pesticide concentration?"
      choices={[{ value: 'plants', label: 'Aquatic plants' }, { value: 'fish', label: 'Small fish' }, { value: 'human', label: 'Humans at the top' }]}
      answer="human" explanation="A non-degradable chemical accumulates progressively at each trophic level, so the top level, humans, gets the maximum concentration." />
  </>;
}

/* ======================= 13.2.1 Ozone ======================= */

const FREEZE_LEVEL = 60;

function OzoneLab({ topicId, onSimulationActivity, paused }) {
  const [cfc, setCfc] = useState(0);
  const [layer, setLayer] = useState(true);
  const [freeze, setFreeze] = useState(false);
  const t = useClock(!paused);
  const ozone = ozoneFraction(cfc, layer);
  const uv = uvAtGround(ozone);
  const rays = 10;
  const passing = Math.round(rays * uv / 100);
  const o3Count = Math.round(30 * ozone);
  const cfcCount = Math.round(cfc / 8);
  const setCfcClamped = (v) => setCfc(freeze ? Math.min(v, FREEZE_LEVEL) : v);
  const phase = (t / 1.4) % 3;
  const describe = `${layer ? `Ozone layer at ${Math.round(ozone * 100)} percent` : 'No ozone layer'}. CFC release ${cfc} on a 0 to 100 scale. ${passing} of ${rays} UV rays reach the ground; UV at ground ${uv} percent.`;

  return <section className="optics-lab env-lab" aria-label="Ozone layer">
    <Heading title="The ozone layer and CFCs" hint="Release CFCs or remove the layer. Watch how much UV reaches the ground." formula="O₂ —UV→ O + O ;  O + O₂ → O₃" />
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={describe}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <rect x="0" y="0" width="840" height="110" fill="#e4e7ee" />
        <circle cx="56" cy="50" r="32" fill="#f2c65c" /><text x="100" y="40" className="env-small">Sun: UV radiation</text>
        {/* ozone layer */}
        <rect x="0" y="112" width="840" height="56" fill="#8fb7c9" opacity={0.12 + 0.45 * ozone} />
        {Array.from({ length: o3Count }, (_, i) => { const x = 20 + seeded(i, 4) * 800; const y = 124 + seeded(i, 5) * 32; return <g key={i} fill="#2f7c89"><circle cx={x} cy={y} r="4" /><circle cx={x + 7} cy={y - 3} r="4" /><circle cx={x + 14} cy={y} r="4" /></g>; })}
        <text x="826" y="104" textAnchor="end" className="lab-label">{layer ? `Ozone layer · ${Math.round(ozone * 100)} %` : 'Ozone layer removed'}</text>
        {/* UV rays */}
        {Array.from({ length: rays }, (_, i) => {
          const x = 170 + i * 46; const through = i < passing; const yEnd = through ? 330 : 140;
          const p = (t * 0.8 + i * 0.13) % 1; const py = 70 + p * (yEnd - 70);
          return <g key={i}>
            <line x1={x} y1="70" x2={x} y2={yEnd} stroke="#8a5fb8" strokeWidth="2" strokeDasharray="4 4" opacity=".7" />
            <circle cx={x} cy={py} r="4" fill="#8a5fb8" />
            {!through && <path d={`M${x - 8} 140h16M${x} 132v16`} stroke="#2f7c89" strokeWidth="2.5" />}
            {through && <circle cx={x} cy="334" r={6 + 2 * Math.sin(t * 6 + i)} fill="#c77dff" opacity=".55" />}
          </g>;
        })}
        {/* ground */}
        <rect x="0" y="338" width="840" height="72" fill="#cdb892" />
        <text x="190" y="330" fontSize="30">🧍</text><text x="290" y="330" fontSize="28">🌱</text><text x="390" y="330" fontSize="28">🐄</text>
        <text x="186" y="372" className="lab-label">UV reaching the ground: {uv} %</text>
        {/* refrigerator releasing CFCs */}
        <rect x="600" y="262" width="46" height="76" rx="4" fill="#fffefa" stroke="#7d8b8e" strokeWidth="2" /><line x1="600" y1="288" x2="646" y2="288" stroke="#7d8b8e" strokeWidth="2" />
        <text x="520" y="394" className="env-small">Refrigerators, fire extinguishers</text>
        {Array.from({ length: cfcCount }, (_, i) => { const p = (t * 0.25 + i / Math.max(1, cfcCount)) % 1; return <g key={i}><circle cx={623 + 18 * Math.sin(i * 2.1 + p * 4)} cy={255 - p * 100} r="7" fill="#c9a03a" opacity={1 - p * 0.4} /><text x={623 + 18 * Math.sin(i * 2.1 + p * 4)} y={259 - p * 100} textAnchor="middle" className="env-tiny">CFC</text></g>; })}
        {/* ozone formation inset */}
        <g transform="translate(664 192)">
          <rect width="160" height="112" rx="8" fill="#fffefa" stroke="#d6d2c8" />
          <text x="10" y="20" className="env-small">How ozone forms</text>
          {phase < 1 && <><Atom x={60} y={62} /><Atom x={76} y={62} /><path d={`M20 ${34 + 20 * phase} l8 6 l-8 6 l8 6`} stroke="#8a5fb8" strokeWidth="2" fill="none" /><text x="10" y="100" className="env-small">UV hits O₂</text></>}
          {phase >= 1 && phase < 2 && <><Atom x={60 - 20 * (phase - 1)} y={62} /><Atom x={76 + 20 * (phase - 1)} y={62} /><text x="10" y="100" className="env-small">O₂ → O + O</text></>}
          {phase >= 2 && <><Atom x={40 + 32 * (phase - 2)} y={62} /><Atom x={92} y={62} /><Atom x={108} y={62} /><text x="10" y="100" className="env-small">O + O₂ → O₃</text></>}
        </g>
        {freeze && <text x="826" y="40" textAnchor="end" className="env-small" fill="#355646">UNEP 1987: CFC production frozen at 1986 levels</text>}
      </svg>
    </div>
    <div className="circuit-parts env-controls-row">
      <Toggle on={layer} onClick={() => setLayer((v) => !v)}>{layer ? 'Ozone layer present' : 'Ozone layer removed'}</Toggle>
      <Toggle on={freeze} onClick={() => { setFreeze((v) => !v); if (!freeze) setCfc((c) => Math.min(c, FREEZE_LEVEL)); }}>Apply 1987 UNEP agreement</Toggle>
    </div>
    <div className="optics-controls">
      <RangeControl label={`CFCs released (relative${freeze ? ', frozen at 1986 level' : ''})`} value={cfc} display={`${cfc} / 100`} min={0} max={100} step={5} onChange={setCfcClamped} />
    </div>
    <div className="optics-results">
      <Result label="Ozone left" value={layer ? `${Math.round(ozone * 100)} %` : 'none'} />
      <Result label="UV rays reaching ground" value={`${passing} of ${rays}`} />
      <Result label="Risk to living things" value={uv < 15 ? 'Low' : uv < 50 ? 'Raised' : 'High (e.g. skin cancer)'} />
    </div>
    <p className="optics-explanation">{!layer ? 'Without ozone, the UV radiation reaches the surface. UV is highly damaging to organisms; it causes skin cancer in humans.' : cfc > 0 ? 'CFCs, used as refrigerants and in fire extinguishers, have been linked to the drop in ozone since the 1980s. Less ozone lets more UV through.' : 'High in the atmosphere, UV splits O₂ into O atoms, which join O₂ to form ozone. The layer shields the Earth from UV.'} <span className="env-note">Amounts are illustrative.</span></p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity}
      question="Raise the CFC release. What happens at the ground?"
      choices={[{ value: 'more-uv', label: 'More UV radiation reaches the ground' }, { value: 'less-uv', label: 'Less UV reaches the ground' }, { value: 'more-o2', label: 'More oxygen for breathing' }]}
      answer="more-uv" explanation="CFCs deplete the ozone layer. With less ozone, more of the Sun’s UV radiation reaches living things." />
  </section>;
}

function Atom({ x, y }) { return <g><circle cx={x} cy={y} r="10" fill="#d4544a" /><text x={x} y={y + 4} textAnchor="middle" className="env-tiny" fill="#fff">O</text></g>; }

/* ======================= 13.2.2 Garbage ======================= */

const WASTE_EMOJI = { peel: '🍌', tea: '🍵', food: '🍞', leaves: '🍂', paper: '📰', cloth: '👕', milk: '🥛', cup: '🥤', strip: '💊', bottle: '🍾', can: '🥫' };
const WASTE_SHORT = { peel: 'Peels', tea: 'Tea leaves', food: 'Spoilt food', leaves: 'Dry leaves', paper: 'Paper', cloth: 'Cotton cloth', milk: 'Milk packet', cup: 'Plastic cup', strip: 'Medicine strip', bottle: 'Glass bottle', can: 'Metal can' };
const TRAY = WASTE_ITEMS.map((w, i) => ({ ...w, x: 70 + (i % 6) * 140, y: i < 6 ? 60 : 150 }));
const BINS = { bio: { x: 110, y: 250, w: 290, h: 146, label: 'Biodegradable' }, non: { x: 440, y: 250, w: 290, h: 146, label: 'Non-biodegradable' } };

function GarbageLab({ topicId, onSimulationActivity, paused }) {
  const [view, setView] = useState('sort');
  return <section className="optics-lab env-lab" aria-label="Managing garbage">
    <Heading title="Managing the garbage we produce" hint={view === 'sort' ? 'Drag each waste item into a bin, or pick it and press a bin button.' : view === 'bury' ? 'Bury the waste and observe it every 15 days.' : 'Make choices at home and see what goes to the dump.'} formula="Biodegradable: broken down by bacteria and saprophytes" />
    <div className="circuit-parts env-view-row" role="group" aria-label="Choose a view">
      <Toggle on={view === 'sort'} onClick={() => setView('sort')}>1 · Sort the waste</Toggle>
      <Toggle on={view === 'bury'} onClick={() => setView('bury')}>2 · Bury and observe</Toggle>
      <Toggle on={view === 'choices'} onClick={() => setView('choices')}>3 · Reduce, reuse, recycle</Toggle>
    </div>
    {view === 'sort' && <SortGame />}
    {view === 'bury' && <BuryPit paused={paused} />}
    {view === 'choices' && <Choices />}
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity}
      question="After burying the waste for 180 days, which items are still unchanged?"
      choices={[{ value: 'non', label: 'Plastic cup, glass bottle, metal can' }, { value: 'bio', label: 'Peels, tea leaves, paper' }, { value: 'all', label: 'Every item has gone' }]}
      answer="non" explanation="Bacteria and saprophytes have enzymes that break down only certain substances. Plastics, glass and metal are not broken down, so they persist for a long time." />
  </section>;
}

function svgPoint(svg, clientX, clientY) {
  const pt = svg.createSVGPoint(); pt.x = clientX; pt.y = clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

function SortGame() {
  const [placed, setPlaced] = useState({});
  const [selected, setSelected] = useState(TRAY[0].id);
  const [drag, setDrag] = useState(null);
  const svgRef = useRef(null);
  const place = (id, bin) => { setPlaced((p) => ({ ...p, [id]: bin })); const next = TRAY.find((w) => w.id !== id && !placed[w.id]); if (next) setSelected(next.id); };
  const binAt = (x, y) => Object.entries(BINS).find(([, b]) => x >= b.x && x <= b.x + b.w && y >= b.y - 20 && y <= b.y + b.h)?.[0];
  const correct = Object.entries(placed).filter(([id, bin]) => isCorrectBin(id, bin)).length;
  const total = Object.keys(placed).length;
  const onDown = (e, id) => { const p = svgPoint(svgRef.current, e.clientX, e.clientY); e.currentTarget.setPointerCapture?.(e.pointerId); setSelected(id); setDrag({ id, x: p.x, y: p.y }); };
  const onMove = (e) => { if (!drag) return; const p = svgPoint(svgRef.current, e.clientX, e.clientY); setDrag((d) => ({ ...d, x: p.x, y: p.y })); };
  const onUp = () => { if (!drag) return; const bin = binAt(drag.x, drag.y); if (bin) place(drag.id, bin); setDrag(null); };
  const slotIndex = (id) => Object.keys(placed).filter((k) => placed[k] === placed[id]).indexOf(id);
  const wrong = Object.entries(placed).filter(([id, bin]) => !isCorrectBin(id, bin)).map(([id]) => WASTE_SHORT[id]);

  return <>
    <div className="optics-diagram-wrap">
      <svg ref={svgRef} viewBox="0 0 840 410" role="img" aria-label={`Sorting game: ${total} of ${TRAY.length} items placed, ${correct} correct.`} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => setDrag(null)} className="env-sort-svg">
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        {Object.entries(BINS).map(([key, b]) => <g key={key} onClick={() => selected && !placed[selected] && place(selected, key)} className="env-bin">
          <path d={`M${b.x} ${b.y} h${b.w} l-14 ${b.h} h${-(b.w - 28)} z`} fill={key === 'bio' ? '#d7e7d6' : '#dcdedf'} stroke={key === 'bio' ? '#56856b' : '#6c7479'} strokeWidth="3" />
          <rect x={b.x - 6} y={b.y - 14} width={b.w + 12} height="16" rx="5" fill={key === 'bio' ? '#56856b' : '#6c7479'} />
          <text x={b.x + b.w / 2} y={b.y - 22} textAnchor="middle" className="lab-label">{b.label}</text>
        </g>)}
        {TRAY.map((w) => {
          const bin = placed[w.id];
          let x = w.x; let y = w.y;
          if (bin) { const k = slotIndex(w.id); x = BINS[bin].x + 36 + (k % 5) * 54; y = BINS[bin].y + 36 + Math.floor(k / 5) * 50; }
          if (drag?.id === w.id) { x = drag.x; y = drag.y; }
          const ok = bin && isCorrectBin(w.id, bin);
          return <g key={w.id} className={`env-waste ${selected === w.id ? 'is-selected' : ''}`} onPointerDown={(e) => !bin && onDown(e, w.id)} style={{ cursor: bin ? 'default' : 'grab' }}>
            {!bin && <rect x={x - 30} y={y - 30} width="60" height="52" rx="8" fill="#fffefa" stroke={selected === w.id ? '#bd752b' : '#d6d2c8'} strokeWidth={selected === w.id ? 3 : 1.5} />}
            <text x={x} y={y + 8} fontSize={bin ? 26 : 30} textAnchor="middle">{WASTE_EMOJI[w.id]}</text>
            {!bin && drag?.id !== w.id && <text x={x} y={y + 40} textAnchor="middle" className="env-small">{WASTE_SHORT[w.id]}</text>}
            {bin && <text x={x + 16} y={y - 10} className={ok ? 'env-ok' : 'env-bad'}>{ok ? '✓' : '✗'}</text>}
          </g>;
        })}
      </svg>
    </div>
    <div className="optics-controls">
      <label>Waste item<select value={selected} onChange={(e) => setSelected(e.target.value)}>{TRAY.map((w) => <option key={w.id} value={w.id}>{w.name}{placed[w.id] ? ' (placed)' : ''}</option>)}</select></label>
    </div>
    <div className="circuit-parts env-controls-row">
      <button type="button" onClick={() => place(selected, 'bio')}>Put in biodegradable bin</button>
      <button type="button" onClick={() => place(selected, 'non')}>Put in non-biodegradable bin</button>
      <button type="button" onClick={() => setPlaced({})} disabled={!total}>Empty the bins</button>
    </div>
    <div className="optics-results">
      <Result label="Placed" value={`${total} of ${TRAY.length}`} />
      <Result label="Correct" value={`${correct}`} />
      <Result label="Check again" value={wrong.join(', ') || 'none'} />
    </div>
    <p className="optics-explanation">{wrong.length ? `${wrong[0]}: think whether bacteria or saprophytes can break it down.` : total === TRAY.length ? 'All sorted. Kitchen waste, paper, leaves and cotton are biodegradable; plastic, glass and metal are not.' : 'Substances broken down by biological processes are biodegradable. Others are non-biodegradable.'}</p>
  </>;
}

function BuryPit({ paused }) {
  const [day, setDay] = useState(0);
  const player = usePlayer(day, setDay, 180, 9);
  const t = useClock(!paused);
  const days = Math.round(day / 15) * 15;
  const unchanged = WASTE_ITEMS.filter((w) => remainingFraction(w, days) === 1).map((w) => WASTE_SHORT[w.id]);
  const gone = WASTE_ITEMS.filter((w) => remainingFraction(w, days) === 0).map((w) => WASTE_SHORT[w.id]);
  const fastest = [...WASTE_ITEMS].filter((w) => w.bio).sort((a, b) => a.daysToBreak - b.daysToBreak)[0];

  return <>
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={`Buried waste on day ${days}. Broken down: ${gone.join(', ') || 'none'}. Unchanged: ${unchanged.join(', ')}.`}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <rect x="0" y="120" width="840" height="290" fill="#cdb892" />
        <rect x="90" y="150" width="660" height="240" rx="10" fill="#b79f74" />
        <rect x="90" y="150" width="660" height="34" fill="#a68c60" />
        <text x="420" y="172" textAnchor="middle" className="env-small" fill="#fffefa">15 cm of soil, kept moist</text>
        {[0, 1, 2, 3, 4].map((i) => <text key={i} x={140 + i * 140} y="112" fontSize="24" textAnchor="middle">{i % 2 ? '🌱' : '🌿'}</text>)}
        <text x="20" y="40" className="lab-label">Day {days}</text>
        {WASTE_ITEMS.map((w, i) => {
          const col = i % 6; const row = Math.floor(i / 6);
          const x = 150 + col * 108; const y = 236 + row * 92;
          const left = remainingFraction(w, days);
          const active = w.bio && left > 0 && left < 1;
          return <g key={w.id}>
            {left === 0 && <ellipse cx={x} cy={y} rx="30" ry="12" fill="#6f5638" opacity=".6" />}
            <text x={x} y={y + 10} fontSize={30 * (0.4 + 0.6 * left)} textAnchor="middle" opacity={0.1 + 0.9 * left}>{WASTE_EMOJI[w.id]}</text>
            {active && Array.from({ length: 5 }, (_, k) => <rect key={k} x={x - 24 + k * 11 + 2 * Math.sin(t * 4 + k)} y={y + 16 + (k % 2) * 5} width="7" height="3" rx="1.5" fill="#7c5a9b" />)}
            <text x={x} y={y + 44} textAnchor="middle" className="env-small" fill="#29343b">{left === 0 ? 'mixed into soil' : WASTE_SHORT[w.id]}</text>
          </g>;
        })}
      </svg>
    </div>
    <div className="circuit-parts env-controls-row">
      <button type="button" onClick={player.playing ? player.stop : player.play}>{player.playing ? 'Pause' : 'Observe for 180 days'}</button>
    </div>
    <div className="optics-controls">
      <RangeControl label="Days buried (observe every 15 days)" value={days} display={`${days} days`} min={0} max={180} step={15} onChange={(v) => { player.stop(); setDay(v); }} />
    </div>
    <div className="optics-results">
      <Result label="Broken down" value={gone.join(', ') || 'none yet'} />
      <Result label="Unchanged" value={unchanged.join(', ')} />
      <Result label="Changes fastest" value={WASTE_SHORT[fastest.id]} />
    </div>
    <p className="optics-explanation">Enzymes are specific, so decomposers break down only some substances. Plastics, glass and metal persist for a long time. <span className="env-note">Times are illustrative.</span></p>
  </>;
}

const CUPS = {
  plastic: { label: 'Plastic cup', emoji: '🥤', note: 'Hygienic, but millions are thrown away daily and do not break down.' },
  kulhad: { label: 'Kulhad (clay)', emoji: '🏺', note: 'Made on a large scale, kulhads cause loss of fertile top-soil.' },
  paper: { label: 'Paper cup', emoji: '☕', note: 'Disposable and biodegradable.' },
};

function Choices() {
  const [opts, setOpts] = useState({ clothBag: false, compost: false, recycle: false });
  const [cup, setCup] = useState('plastic');
  const res = wasteToDump(opts);
  const base = wasteToDump();
  const flip = (k) => setOpts((o) => ({ ...o, [k]: !o[k] }));
  const colors = { kitchen: '#8b6a43', paper: '#c9b27a', plasticBags: '#6c9fb3', bottlesCans: '#7d8b8e' };
  const labels = { kitchen: 'Kitchen waste', paper: 'Paper', plasticBags: 'Plastic bags', bottlesCans: 'Bottles, cans' };
  let yTop = 360;
  return <>
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={`Daily waste sent to the dump: ${res.total} of ${base.total} units. Tea served in a ${CUPS[cup].label}.`}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <text x="60" y="40" className="lab-label">Daily waste sent to the dump</text>
        <line x1="60" y1="360" x2="400" y2="360" stroke="#8b8577" strokeWidth="2" />
        {Object.entries(res.parts).map(([k, v]) => {
          if (!v) return null; const h = v * 24; yTop -= h;
          return <g key={k}><rect x="110" y={yTop} width="180" height={h - 2} rx="4" fill={colors[k]} /><text x="300" y={yTop + h / 2 + 5} className="env-small">{labels[k]}</text></g>;
        })}
        <rect x="110" y={360 - base.total * 24} width="180" height={base.total * 24} fill="none" stroke="#b9b5aa" strokeDasharray="6 5" />
        <text x="110" y={352 - base.total * 24} className="env-small">without the choices: {base.total} units</text>
        <text x="200" y="384" textAnchor="middle" className="lab-label">{res.total} units</text>
        <line x1="470" y1="40" x2="470" y2="380" stroke="#d6d2c8" />
        <text x="500" y="60" className="lab-label">Tea in trains: which cup?</text>
        <text x="620" y="190" fontSize="80" textAnchor="middle">{CUPS[cup].emoji}</text>
        <text x="620" y="232" textAnchor="middle" className="lab-label">{CUPS[cup].label}</text>
        {wrapText(CUPS[cup].note, 34).map((line, i) => <text key={i} x="620" y={266 + i * 20} textAnchor="middle" className="env-small">{line}</text>)}
      </svg>
    </div>
    <div className="circuit-parts env-controls-row">
      <Toggle on={opts.clothBag} onClick={() => flip('clothBag')}>Carry a cloth bag (reuse)</Toggle>
      <Toggle on={opts.compost} onClick={() => flip('compost')}>Compost kitchen waste</Toggle>
      <Toggle on={opts.recycle} onClick={() => flip('recycle')}>Recycle paper, bottles, cans</Toggle>
    </div>
    <div className="circuit-parts env-controls-row" role="group" aria-label="Cup for tea">
      {Object.entries(CUPS).map(([id, c]) => <Toggle key={id} on={cup === id} onClick={() => setCup(id)}>{c.label}</Toggle>)}
    </div>
    <div className="optics-results">
      <Result label="To the dump" value={`${res.total} of ${base.total} units`} />
      <Result label="Non-biodegradable part" value={`${res.nonBio} units`} />
    </div>
    <p className="optics-explanation">Disposable things and new packaging make much of our waste non-biodegradable. Reducing, reusing and recycling keeps it out of the dump. <span className="env-note">Amounts are illustrative.</span></p>
  </>;
}
