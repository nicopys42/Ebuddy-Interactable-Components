import React, { useEffect, useMemo, useRef, useState } from 'react';
import '../physics/OpticsLabs.css';
import './LifeProcessesLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import {
  AMOEBA_STAGES, DIGESTIVE_STAGES, HETEROTROPHS, PLANT_EXCRETION, RELATIVE_ENERGY, RESPIRATION_PATHWAYS,
  amoebaStage, arterialPressure, cardiacPhase, cellDepth, choosePathway, dialysisPass, diffusionSupply,
  heartPassesPerCycle, DOUBLE_CIRCULATION, FISH_CIRCULATION, kidneyOutput, nutrientsAfter, phloemTranslocation,
  photosynthesisRate, plantGasExchange, xylemFlow, MEDIUM_OXYGEN, breathsNeeded,
} from './lifeProcessesModel.js';

const TOPIC_MODE = {
  'life-processes-introduction': 'diffusion',
  nutrition: 'photosynthesis',
  'autotrophic-nutrition': 'photosynthesis',
  'heterotrophic-nutrition': 'heterotrophic',
  'nutrition-in-organisms': 'heterotrophic',
  'human-nutrition': 'digestion',
  respiration: 'respiration',
  transportation: 'heart',
  'transportation-human-beings': 'heart',
  'transportation-plants': 'plant-transport',
  excretion: 'nephron',
  'excretion-human-beings': 'nephron',
  'excretion-plants': 'plant-excretion',
};

const MODE_META = {
  diffusion: { title: 'Why a big body cannot live on diffusion alone', hint: 'Make the body bigger, then add a transport system.', formula: 'Nutrition · Respiration · Transportation · Excretion' },
  photosynthesis: { title: 'Photosynthesis in a leaf', hint: 'Change light, CO₂ and water. Destarch the leaf, give it light, then do the iodine test.', formula: '6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O  (chlorophyll, sunlight)' },
  heterotrophic: { title: 'How heterotrophs get their food', hint: 'Pick an organism and feed it. Drag the stage slider to step through.', formula: 'Complex food → (enzymes) → simpler substances' },
  digestion: { title: 'Food on its way through the alimentary canal', hint: 'Drag the food along the canal, or use Next organ. Watch the molecules break down.', formula: 'Starch → glucose · Protein → amino acids · Fat → fatty acids + glycerol' },
  respiration: { title: 'Breaking down glucose for energy', hint: 'Change the oxygen supply and the organism. Then look at the lungs and at breathing in water.', formula: 'Glucose (6C) → 2 Pyruvate (3C) + energy' },
  heart: { title: 'Double circulation through the heart', hint: 'Change the heart rate and watch the chambers, valves and blood.', formula: 'Body → RA → RV → Lungs → LA → LV → Body' },
  'plant-transport': { title: 'Water up the xylem, food through the phloem', hint: 'Change light, air humidity and soil water. Switch the season and the ATP supply.', formula: 'Xylem: water and minerals ↑ · Phloem: food ↑↓ (uses ATP)' },
  nephron: { title: 'Making urine in a nephron', hint: 'Change how much water you drink. Switch to the artificial kidney.', formula: 'Filtration → Selective reabsorption → Urine' },
  'plant-excretion': { title: 'How plants get rid of wastes', hint: 'Pick a route. Change day to night. Let an old leaf fall.', formula: 'Day: O₂ out · Night: CO₂ out · Wastes stored, shed or excreted' },
};

// ---------- shared helpers ----------

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!media) return undefined;
    const update = () => setReduced(media.matches);
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

function useClock(paused) {
  const reduced = usePrefersReducedMotion();
  const [t, setT] = useState(0);
  useEffect(() => {
    if (reduced || paused) return undefined;
    let raf;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setT((value) => value + dt);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reduced, paused]);
  return { t, reduced };
}

/** Calls fn(dt) whenever the clock moves forward. */
function useTick(t, fn) {
  const last = useRef(t);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    const dt = t - last.current;
    last.current = t;
    if (dt > 0) fnRef.current(dt);
  }, [t]);
}

function polyline(points) {
  const lengths = [0];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    lengths.push(lengths[i - 1] + Math.hypot(x1 - x0, y1 - y0));
  }
  const total = lengths[lengths.length - 1];
  const at = (s) => {
    const d = Math.min(Math.max(s, 0), 1) * total;
    let i = 1;
    while (i < lengths.length - 1 && lengths[i] < d) i += 1;
    const seg = lengths[i] - lengths[i - 1] || 1;
    const f = (d - lengths[i - 1]) / seg;
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, nx: -(y1 - y0) / len, ny: (x1 - x0) / len };
  };
  const fractionOfPoint = (index) => lengths[index] / total;
  const d = `M${points.map((p) => p.join(' ')).join('L')}`;
  return { at, d, total, fractionOfPoint };
}

const frac = (v) => ((v % 1) + 1) % 1;
const lerp = (a, b, f) => a + (b - a) * Math.min(1, Math.max(0, f));

function RangeControl({ label, value, unit = '', min, max, step = 1, onChange, display }) {
  return <label>{label}<output>{display ?? `${value}${unit ? ` ${unit}` : ''}`}</output><input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}
function SelectControl({ label, value, options, onChange }) {
  return <label>{label}<select value={value} onChange={(event) => onChange(event.target.value)}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>;
}
function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }
function Toggle({ on, onClick, children }) { return <button type="button" className={on ? 'active' : ''} aria-pressed={on} onClick={onClick}>{children}</button>; }
function Choice({ value, current, onPick, children }) { return <button type="button" className={value === current ? 'active' : ''} aria-pressed={value === current} onClick={() => onPick(value)}>{children}</button>; }

function Diagram({ label, children, svgRef, className = '' }) {
  return <div className="optics-diagram-wrap"><svg ref={svgRef} className={`lp-svg ${className}`} viewBox="0 0 840 410" role="img" aria-label={label}>
    <rect width="840" height="410" rx="18" fill="#f0eee5" />
    <defs>
      <marker id="lp-arrow" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0L12 6L0 12z" fill="#29343b" /></marker>
      <marker id="lp-arrow-warm" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0L12 6L0 12z" fill="#bd752b" /></marker>
      <marker id="lp-arrow-teal" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0L12 6L0 12z" fill="#287f88" /></marker>
    </defs>
    {children}
  </svg></div>;
}

// ---------- main component ----------

export default function LifeProcessesLab({ topicId, onSimulationActivity, paused }) {
  const mode = TOPIC_MODE[topicId] || 'photosynthesis';
  const meta = MODE_META[mode];
  const { t, reduced } = useClock(paused);
  const shared = { t, reduced };
  return (
    <section className="optics-lab lp-lab" aria-label={meta.title}>
      <div className="optics-lab-heading">
        <div><span className="optics-eyebrow">CLASS 10 · LIFE PROCESSES</span><h2>{meta.title}</h2><p>{meta.hint}</p></div>
        <span className="optics-formula">{meta.formula}</span>
      </div>
      {mode === 'diffusion' && <DiffusionMode {...shared} />}
      {mode === 'photosynthesis' && <PhotosynthesisMode {...shared} />}
      {mode === 'heterotrophic' && <HeterotrophMode {...shared} />}
      {mode === 'digestion' && <DigestionMode {...shared} />}
      {mode === 'respiration' && <RespirationMode {...shared} />}
      {mode === 'heart' && <HeartMode {...shared} />}
      {mode === 'plant-transport' && <PlantTransportMode {...shared} />}
      {mode === 'nephron' && <NephronMode {...shared} />}
      {mode === 'plant-excretion' && <PlantExcretionMode {...shared} />}
      <SimulationCheck key={mode} topicId={topicId} onActivity={onSimulationActivity} {...checkFor(mode)} />
    </section>
  );
}

// ---------- 5.1 diffusion ----------

function DiffusionMode({ t, reduced }) {
  const [layers, setLayers] = useState(3);
  const [transport, setTransport] = useState(false);
  const reach = 2;
  const supply = diffusionSupply({ layers, reach, transport });
  const cell = 300 / layers;
  const x0 = 470;
  const y0 = 55;
  const cells = [];
  for (let r = 0; r < layers; r += 1) for (let c = 0; c < layers; c += 1) {
    const ok = transport || cellDepth(r, c, layers) <= reach;
    cells.push(<g key={`${r}-${c}`}>
      <rect x={x0 + c * cell + 1.5} y={y0 + r * cell + 1.5} width={cell - 3} height={cell - 3} rx={Math.min(10, cell / 5)} fill={ok ? '#cfe2d2' : '#ddd6cc'} stroke={ok ? '#56856b' : '#a8988a'} strokeWidth="1.5" />
      <circle cx={x0 + (c + 0.5) * cell} cy={y0 + (r + 0.5) * cell} r={Math.max(2.5, cell / 9)} fill={ok ? '#385f4b' : '#9d8f82'} />
      {!ok && cell > 34 && <text x={x0 + (c + 0.5) * cell} y={y0 + (r + 0.5) * cell + cell / 3.2} textAnchor="middle" className="lp-small lp-bad">no O₂</text>}
    </g>);
  }
  const reachPx = Math.min(reach, layers / 2) * cell;
  const dots = [];
  for (let i = 0; i < 28; i += 1) {
    const side = i % 4;
    const along = ((i * 37) % 100) / 100;
    const p = reduced ? 0.7 : frac(t * 0.35 + i * 0.13);
    const depth = -20 + p * (reachPx + 20);
    const pos = side === 0 ? [x0 + along * 300, y0 + depth] : side === 1 ? [x0 + 300 - depth, y0 + along * 300] : side === 2 ? [x0 + along * 300, y0 + 300 - depth] : [x0 + depth, y0 + along * 300];
    dots.push(<circle key={i} cx={pos[0]} cy={pos[1]} r="3.5" fill="#287f88" opacity={1 - p * 0.6} />);
  }
  const vessel = transport ? polyline([[x0 - 30, y0 + 150], [x0 + 300 + 30, y0 + 150]]) : null;
  const vessel2 = transport ? polyline([[x0 + 150, y0 - 25], [x0 + 150, y0 + 325]]) : null;
  const label = `A body ${layers} cells across. ${supply.supplied} of ${supply.total} cells get oxygen${transport ? ' because blood vessels carry it to every cell' : ` by diffusion; ${supply.starved} inner cells get none`}.`;
  return <>
    <Diagram label={label}>
      <text x="200" y="40" textAnchor="middle" className="lp-label">Single-celled organism</text>
      <circle cx="200" cy="200" r="78" fill="#d7e8dc" stroke="#56856b" strokeWidth="3" />
      <circle cx="210" cy="205" r="16" fill="#385f4b" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const p = reduced ? 0.6 : frac(t * 0.35 + i * 0.21);
        const r = 120 - p * 100;
        return <circle key={i} cx={200 + Math.cos(a) * r} cy={200 + Math.sin(a) * r} r="3.5" fill="#287f88" />;
      })}
      <text x="200" y="320" textAnchor="middle" className="lp-small">Whole surface touches the surroundings</text>
      <text x="200" y="340" textAnchor="middle" className="lp-small">Diffusion reaches every part</text>
      <text x={x0 + 150} y="40" textAnchor="middle" className="lp-label">Multi-cellular body · {layers} × {layers} cells</text>
      {cells}
      {dots}
      {transport && <>
        <path d={vessel.d} stroke="#b5413a" strokeWidth="9" strokeLinecap="round" opacity=".75" />
        <path d={vessel2.d} stroke="#b5413a" strokeWidth="9" strokeLinecap="round" opacity=".75" />
        {Array.from({ length: 10 }, (_, i) => { const p = vessel.at(reduced ? i / 10 : frac(t * 0.25 + i / 10)); const q = vessel2.at(reduced ? i / 10 : frac(t * 0.25 + i / 10)); return <g key={i}><circle cx={p.x} cy={p.y} r="3" fill="#fff" /><circle cx={q.x} cy={q.y} r="3" fill="#fff" /></g>; })}
        <text x={x0 + 300 + 34} y={y0 + 140} className="lp-small" fill="#8d2f29">blood</text>
      </>}
      <text x={x0 + 150} y="385" textAnchor="middle" className="lp-small">Diffusion reaches only {reach} cell layers in</text>
    </Diagram>
    <div className="optics-controls">
      <RangeControl label="Body size (cells across)" value={layers} min={1} max={9} onChange={setLayers} display={`${layers} cells`} />
      <label>Transport system<span className="circuit-parts lp-inline"><Toggle on={transport} onClick={() => setTransport((v) => !v)}>{transport ? 'Blood vessels on' : 'Add blood vessels'}</Toggle></span></label>
    </div>
    <div className="optics-results">
      <Result label="Cells getting oxygen" value={`${supply.supplied} of ${supply.total}`} />
      <Result label="Cells with no oxygen" value={supply.starved} />
      <Result label="Enough by diffusion alone?" value={supply.starved === 0 ? 'Yes' : 'No'} />
    </div>
    <p className="optics-explanation">{supply.starved > 0 ? 'Inner cells are not in contact with the surroundings, so simple diffusion cannot supply them. Specialised tissues and a transport system are needed.' : transport && layers > 4 ? 'Blood carries oxygen and food to every cell, and carries wastes away for excretion.' : 'Every cell is close to the surface, so diffusion is enough here.'}</p>
  </>;
}

// ---------- 5.2.1 photosynthesis ----------

const LEAF_PATH = 'M70 210 C130 70 330 60 430 210 C330 350 130 345 70 210Z';
const GREEN_PATH = 'M120 210 C150 130 230 112 300 140 C340 120 380 170 392 210 C370 260 320 290 270 272 C220 300 150 280 120 210Z';
const STARCH_SPOTS = Array.from({ length: 30 }, (_, i) => [150 + ((i * 53) % 220), 160 + ((i * 29) % 100)]);

function PhotosynthesisMode({ t, reduced }) {
  const [light, setLight] = useState(80);
  const [co2, setCo2] = useState(70);
  const [water, setWater] = useState(80);
  const [koh, setKoh] = useState(false);
  const [variegated, setVariegated] = useState(true);
  const [starch, setStarch] = useState(55);
  const [marginStarch, setMarginStarch] = useState(30);
  const [tested, setTested] = useState(false);
  const [hours, setHours] = useState(0);
  const co2Eff = koh ? 0 : co2;
  const { rate, limiting, opening } = photosynthesisRate({ light, co2: co2Eff, water, chlorophyll: true });
  const marginHasChlorophyll = !variegated;

  useTick(t, (dt) => {
    if (tested) return;
    const h = dt * 0.5;
    setHours((v) => v + (light > 5 ? h : 0));
    setStarch((s) => Math.max(0, Math.min(100, s + (rate / 100) * 15 * h - (light <= 5 ? 1.5 * h : 0))));
    if (marginHasChlorophyll) setMarginStarch((s) => Math.max(0, Math.min(100, s + (rate / 100) * 15 * h)));
  });

  const destarch = () => { setStarch(0); setMarginStarch(0); setTested(false); setHours(0); };
  const sunSixHours = () => {
    setStarch((s) => Math.min(100, s + rate * 0.9));
    if (marginHasChlorophyll) setMarginStarch((s) => Math.min(100, s + rate * 0.9));
    setHours((v) => v + (light > 5 ? 6 : 0));
  };
  const iodine = (level) => (level > 5 ? `rgba(29,38,64,${0.55 + Math.min(0.45, level / 120)})` : '#b8823d');
  const greenResult = starch > 5 ? 'blue-black' : 'brown (no starch)';
  const marginResult = (marginHasChlorophyll ? starch : marginStarch) > 5 ? 'blue-black' : 'brown (no starch)';
  const bubbles = Math.round(rate / 10);
  const gap = 2 + 20 * opening;
  const guard = (side) => {
    const s = side === 'left' ? -1 : 1;
    const inner = 670 + (s * 4 * gap) / 3;
    const outer = 670 + (s * 4 * (gap + 24 + 6 * opening)) / 3;
    return `M670 92 C${outer} 92 ${outer} 208 670 208 C${inner} 196 ${inner} 104 670 92Z`;
  };
  const label = `Leaf with light ${light}%, carbon dioxide ${co2Eff}%, water ${water}%. Stomata ${opening > 0.5 ? 'open' : opening > 0.15 ? 'partly open' : 'closed'}. Photosynthesis rate ${rate} percent, limited by ${limiting}.${tested ? ` Iodine test: green part ${greenResult}, ${variegated ? 'non-green' : 'outer'} part ${marginResult}.` : ` Starch ${Math.round(starch)} percent.`}`;

  return <>
    <Diagram label={label}>
      <circle cx="58" cy="52" r="30" fill="#f1c25b" opacity={0.15 + light / 120} />
      {light > 5 && Array.from({ length: 4 }, (_, i) => <line key={i} x1={88 + i * 6} y1={70 + i * 18} x2={130 + i * 20} y2={110 + i * 22} stroke="#e0a63a" strokeWidth="3" opacity={light / 110} strokeDasharray="8 6" />)}
      <text x="58" y="100" textAnchor="middle" className="lp-small">Sunlight</text>
      <path d="M70 210 Q50 300 40 395" stroke="#6f8f5a" strokeWidth="7" fill="none" />
      {Array.from({ length: Math.round(water / 20) }, (_, i) => { const p = reduced ? i / 5 : frac(t * 0.3 + i / 5); return <circle key={i} cx={40 + 30 * p - 4 * p * (1 - p)} cy={395 - 185 * p} r="4" fill="#3f7fb5" />; })}
      <text x="62" y="392" className="lp-small">water from roots</text>
      {tested ? <>
        <path d={LEAF_PATH} fill={iodine(marginHasChlorophyll ? starch : marginStarch)} stroke="#6b5a3a" strokeWidth="2" />
        <path d={GREEN_PATH} fill={iodine(starch)} stroke="#2c3550" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="250" y="320" textAnchor="middle" className="lp-small">After boiling in alcohol + iodine</text>
      </> : <>
        <path d={LEAF_PATH} fill={variegated ? '#ecdf9e' : '#4f8a4c'} stroke="#3f6a3a" strokeWidth="2" />
        <path d={GREEN_PATH} fill="#4f8a4c" stroke="none" />
        <path d="M70 210 C200 205 320 208 430 210" stroke="#d9e6b8" strokeWidth="2.5" fill="none" />
        {STARCH_SPOTS.slice(0, Math.round(starch / 3.4)).map(([x, y], i) => <rect key={i} x={x} y={y} width="7" height="5" rx="2" fill="#f4f1e6" opacity=".9" />)}
        <text x="250" y="320" textAnchor="middle" className="lp-small">White grains = stored starch</text>
      </>}
      {variegated && <text x="400" y="140" className="lp-small">{tested ? '' : 'no chlorophyll'}</text>}
      {Array.from({ length: bubbles }, (_, i) => { const p = reduced ? (i + 1) / (bubbles + 1) : frac(t * 0.4 + i / Math.max(1, bubbles)); return <g key={i} opacity={1 - p}><circle cx={180 + ((i * 47) % 180)} cy={150 - p * 110} r="13" fill="#fffefa" stroke="#287f88" strokeWidth="1.6" /><text x={180 + ((i * 47) % 180)} y={155 - p * 110} textAnchor="middle" className="lp-tiny lp-teal">O₂</text></g>; })}
      {/* stoma panel */}
      <rect x="540" y="40" width="270" height="215" rx="10" fill="#eef2e6" stroke="#c9cfbd" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={548 + c * 66} y={48 + r * 68} width="60" height="62" rx="6" fill="#f7f6ef" stroke="#d5d8c8" />))}
      <path d={guard('left')} fill="#7db06b" stroke="#3f6a3a" strokeWidth="2" />
      <path d={guard('right')} fill="#7db06b" stroke="#3f6a3a" strokeWidth="2" />
      {[122, 141, 160, 179].map((y, i) => <g key={y}><circle cx={670 - gap - 14 - (i % 2) * 8} cy={y} r="5" fill="#2f6b34" /><circle cx={670 + gap + 14 + (i % 2) * 8} cy={y} r="5" fill="#2f6b34" /></g>)}
      <ellipse cx="670" cy="150" rx={Math.max(1, gap)} ry="48" fill="#d8d2c2" />
      {opening > 0.15 && Array.from({ length: Math.round(co2Eff / 20) }, (_, i) => { const p = reduced ? 0.6 : frac(t * 0.5 + i / 4); const sx = i % 2 ? 750 : 590; return <text key={i} x={sx + (670 - sx) * p} y={70 + p * 80} textAnchor="middle" className="lp-tiny lp-co2" opacity={1 - p * 0.7}>CO₂</text>; })}
      <text x="675" y="35" textAnchor="middle" className="lp-small">Stoma (magnified) · {opening > 0.5 ? 'open' : opening > 0.15 ? 'partly open' : 'closed'}</text>
      <text x="548" y="244" className="lp-small">Guard cells {water >= 50 ? 'swollen with water' : 'losing water'}</text>
      {/* limiting factor bars */}
      {[['Light', light, 'light'], ['CO₂ in', Math.round(co2Eff * (0.25 + 0.75 * opening)), 'carbon dioxide'], ['Water', water, 'water']].map(([name, v, key], i) => <g key={name}>
        <text x="540" y={290 + i * 26} className="lp-small">{name}</text>
        <rect x="605" y={279 + i * 26} width="160" height="14" rx="3" fill="#e3e0d6" />
        <rect x="605" y={279 + i * 26} width={1.6 * v} height="14" rx="3" fill={limiting === key ? '#bd752b' : '#56856b'} />
        {limiting === key && <text x="770" y={290 + i * 26} className="lp-small lp-warm">limits</text>}
      </g>)}
      <text x="540" y="380" className="lp-label">Rate</text>
      <rect x="605" y="366" width="160" height="18" rx="3" fill="#e3e0d6" />
      <rect x="605" y="366" width={1.6 * rate} height="18" rx="3" fill="#287f88" />
      <text x="770" y="380" className="lp-label">{rate}%</text>
    </Diagram>
    <div className="circuit-parts lp-actions">
      <button type="button" onClick={destarch}>Keep in dark for 3 days (destarch)</button>
      <button type="button" onClick={sunSixHours}>Give 6 hours of these conditions</button>
      <Toggle on={tested} onClick={() => setTested((v) => !v)}>{tested ? 'Iodine test shown' : 'Do the iodine test'}</Toggle>
      <Toggle on={koh} onClick={() => setKoh((v) => !v)}>{koh ? 'KOH in bell-jar (no CO₂)' : 'Add KOH to bell-jar'}</Toggle>
      <Toggle on={variegated} onClick={() => { setVariegated((v) => !v); setTested(false); }}>{variegated ? 'Variegated leaf' : 'All-green leaf'}</Toggle>
    </div>
    <div className="optics-controls">
      <RangeControl label="Sunlight" value={light} unit="%" min={0} max={100} onChange={setLight} />
      <RangeControl label="Carbon dioxide in air" value={co2} unit="%" min={0} max={100} onChange={setCo2} display={koh ? 'absorbed by KOH' : `${co2} %`} />
      <RangeControl label="Water in soil" value={water} unit="%" min={0} max={100} onChange={setWater} />
    </div>
    <div className="optics-results">
      <Result label="Photosynthesis rate" value={`${rate}%`} />
      <Result label="Limiting factor" value={limiting} />
      <Result label="Starch in green part" value={tested ? greenResult : `${Math.round(starch)}%`} />
      <Result label={variegated ? 'Non-green part' : 'Leaf edge'} value={tested ? marginResult : variegated ? 'no chlorophyll' : `${Math.round(starch)}%`} />
      <Result label="Hours in light" value={Math.round(hours)} />
    </div>
    <p className="optics-explanation">{tested
      ? variegated && marginStarch > 5 ? 'The non-green part still has old starch. Keep the plant in the dark for 3 days first, so the test shows only new starch.'
      : variegated ? 'Only the parts that were green turn blue-black, so only they made starch. Chlorophyll is essential for photosynthesis.' : koh ? 'With KOH absorbing carbon dioxide, a destarched leaf makes no new starch. Carbon dioxide is essential.' : 'Blue-black shows starch. Starch is the stored form of the carbohydrate made in photosynthesis.'
      : rate === 0 ? `Photosynthesis has stopped: there is no ${limiting === 'water' ? 'water' : limiting === 'light' ? 'sunlight' : 'carbon dioxide'}.` : `The factor in shortest supply (${limiting}) sets the rate. Raising the other factors does not help.`}</p>
  </>;
}

// ---------- 5.2.2–5.2.3 heterotrophs ----------

const CYCLE = 9;

function HeterotrophMode({ t, reduced }) {
  const [organism, setOrganism] = useState('amoeba');
  const [feedStart, setFeedStart] = useState(0);
  const [stillPhase, setStillPhase] = useState(1); // used when motion is reduced
  const phase = reduced ? stillPhase : Math.min(1, Math.max(0, (t - feedStart) / CYCLE));
  const setPhase = (p) => (reduced ? setStillPhase(p) : setFeedStart(t - p * CYCLE));
  const info = HETEROTROPHS[organism];
  const stage = organism === 'amoeba' ? AMOEBA_STAGES[amoebaStage(Math.min(0.999, phase))]
    : organism === 'paramoecium' ? (phase < 0.45 ? 'Cilia beat and sweep food along' : phase < 0.65 ? 'Food enters at one specific spot' : 'Food vacuole digests food')
      : organism === 'mould' ? (phase < 0.35 ? 'Enzymes released onto the bread' : phase < 0.7 ? 'Food broken down outside the body' : 'Simple substances absorbed')
        : (phase < 0.5 ? 'Haustoria reach the host stem' : 'Food flows from host to cuscuta');
  const label = `${info.name}: ${info.strategy}. Stage: ${stage}.`;
  return <>
    <Diagram label={label}>
      {organism === 'amoeba' && <Amoeba phase={phase} t={t} reduced={reduced} />}
      {organism === 'paramoecium' && <Paramoecium phase={phase} t={t} reduced={reduced} />}
      {organism === 'mould' && <BreadMould phase={phase} />}
      {organism === 'cuscuta' && <Cuscuta phase={phase} t={t} reduced={reduced} />}
      <rect x="20" y="360" width="800" height="36" rx="8" fill="#fffefa" stroke="#dedbd1" />
      <rect x="20" y="360" width={800 * phase} height="36" rx="8" fill="#e8efe8" />
      <text x="420" y="384" textAnchor="middle" className="lp-label">{stage}</text>
    </Diagram>
    <div className="circuit-parts lp-actions">
      {Object.entries(HETEROTROPHS).map(([id, o]) => <Choice key={id} value={id} current={organism} onPick={(v) => { setOrganism(v); setFeedStart(t); }}>{o.name}</Choice>)}
      <button type="button" className="lp-go" onClick={() => setFeedStart(t)}>{organism === 'cuscuta' ? 'Attach to host again' : organism === 'mould' ? 'Put fresh bread' : 'Drop a food particle'}</button>
    </div>
    <div className="optics-controls">
      <RangeControl label="Stage (step through)" value={Math.round(phase * 100)} min={0} max={100} onChange={(v) => setPhase(v / 100)} display={`${Math.round(phase * 100)} %`} />
    </div>
    <div className="optics-results">
      <Result label="Organism" value={info.name} />
      <Result label="Strategy" value={info.strategy} />
      <Result label="Food broken down" value={info.digestion} />
    </div>
    <p className="optics-explanation">{info.intake} Heterotrophs depend directly or indirectly on autotrophs for food.</p>
  </>;
}

function Amoeba({ phase: p, t, reduced }) {
  const extend = p < 0.2 ? p / 0.2 : p < 0.3 ? 1 : Math.max(0, 1 - (p - 0.3) / 0.12);
  const wob = reduced ? 0 : t;
  const pts = [];
  for (let i = 0; i <= 72; i += 1) {
    const a = (i / 72) * Math.PI * 2;
    let r = 105 + 7 * Math.sin(3 * a + wob * 1.3) + 5 * Math.sin(5 * a - wob);
    const d1 = ((a + Math.PI) % (2 * Math.PI)) - Math.PI;
    r += 125 * extend * (Math.exp(-(((d1 - 0.42) / 0.16) ** 2)) + Math.exp(-(((d1 + 0.42) / 0.16) ** 2)));
    pts.push(`${(400 + Math.cos(a) * r * 1.15).toFixed(1)} ${(190 + Math.sin(a) * r * 0.9).toFixed(1)}`);
  }
  const foodX = p < 0.24 ? 640 : lerp(640, 470, (p - 0.24) / 0.16);
  const foodR = p < 0.45 ? 22 : p < 0.62 ? lerp(22, 9, (p - 0.45) / 0.17) : 9;
  const residueX = p < 0.8 ? 470 : lerp(470, 220, (p - 0.8) / 0.2);
  const showVacuole = p > 0.22 && p < 0.8;
  return <g>
    <path d={`M${pts.join('L')}Z`} fill="#dbe8df" stroke="#56856b" strokeWidth="3" />
    <circle cx="350" cy="205" r="26" fill="#b8cbbc" stroke="#385f4b" strokeWidth="2" />
    <text x="350" y="250" textAnchor="middle" className="lp-small">nucleus</text>
    {p < 0.8 && <circle cx={foodX} cy="190" r={foodR} fill="#bd752b" />}
    {showVacuole && <circle cx={foodX} cy="190" r={Math.max(foodR + 12, 30)} fill="none" stroke="#287f88" strokeWidth="2.5" strokeDasharray="5 4" />}
    {p > 0.45 && p < 0.8 && Array.from({ length: 10 }, (_, i) => { const a = i * 0.63; const spread = p < 0.62 ? 26 : lerp(26, 70, (p - 0.62) / 0.18); return <circle key={i} cx={lerp(foodX, 430, (p - 0.62) / 0.18) + Math.cos(a) * spread} cy={190 + Math.sin(a) * spread * 0.7} r="4" fill="#e0a34f" />; })}
    {p >= 0.8 && Array.from({ length: 10 }, (_, i) => <circle key={i} cx={430 + Math.cos(i * 0.63) * 70} cy={190 + Math.sin(i * 0.63) * 50} r="4" fill="#e0a34f" opacity=".7" />)}
    {p >= 0.8 && <rect x={residueX - 7} y="183" width="14" height="14" rx="3" fill="#6d5a45" />}
    {p < 0.24 && <text x="640" y="235" textAnchor="middle" className="lp-small">food particle</text>}
    {extend > 0.5 && <text x="560" y="88" textAnchor="middle" className="lp-small">pseudopodia</text>}
    {showVacuole && <text x={foodX} y="142" textAnchor="middle" className="lp-small lp-teal">food vacuole</text>}
    {p >= 0.8 && <text x={residueX} y="225" textAnchor="middle" className="lp-small">undigested</text>}
  </g>;
}

function Paramoecium({ phase: p, t, reduced }) {
  const cilia = [];
  for (let i = 0; i < 40; i += 1) {
    const a = (i / 40) * Math.PI * 2;
    const beat = reduced ? 0 : Math.sin(t * 9 - i * 0.6) * 0.35;
    const x = 410 + Math.cos(a) * 200;
    const y = 190 + Math.sin(a) * 78;
    cilia.push(<line key={i} x1={x} y1={y} x2={x + Math.cos(a + beat) * 14} y2={y + Math.sin(a + beat) * 14} stroke="#56856b" strokeWidth="2" />);
  }
  const path = polyline([[720, 330], [600, 300], [480, 262], [430, 240], [420, 210], [360, 190], [300, 175]]);
  const food = [0, 0.06, 0.12].map((o) => path.at(Math.max(0, Math.min(1, p * 1.25 - o))));
  return <g>
    {cilia}
    <ellipse cx="410" cy="190" rx="200" ry="78" fill="#dbe8df" stroke="#56856b" strokeWidth="3" />
    <path d="M470 262 Q440 225 430 240 Q420 215 395 206" fill="none" stroke="#385f4b" strokeWidth="3" />
    <ellipse cx="330" cy="190" rx="34" ry="20" fill="#b8cbbc" stroke="#385f4b" strokeWidth="2" />
    {food.map((f, i) => <circle key={i} cx={f.x} cy={f.y} r="7" fill="#bd752b" />)}
    {p > 0.6 && <circle cx={food[0].x} cy={food[0].y} r="20" fill="none" stroke="#287f88" strokeWidth="2.5" strokeDasharray="5 4" />}
    <text x="410" y="95" textAnchor="middle" className="lp-small">cilia cover the whole surface</text>
    <text x="520" y="300" className="lp-small">food taken in at one spot</text>
    <text x="330" y="235" textAnchor="middle" className="lp-small">nucleus</text>
  </g>;
}

function BreadMould({ phase: p }) {
  const enzymes = p < 0.35 ? p / 0.35 : 1;
  const broken = p < 0.35 ? 0 : Math.min(1, (p - 0.35) / 0.35);
  const absorbed = p < 0.7 ? 0 : (p - 0.7) / 0.3;
  return <g>
    <rect x="170" y="250" width="500" height="80" rx="18" fill="#e7c88f" stroke="#a9834a" strokeWidth="2" />
    <text x="420" y="350" textAnchor="middle" className="lp-small">bread (complex food)</text>
    {[220, 300, 380, 460, 540, 620].map((x, i) => <g key={x}>
      <path d={`M${x} 250 Q${x + 18} 190 ${x + 4} 130`} stroke="#8c8f86" strokeWidth="2.5" fill="none" />
      <circle cx={x + 4} cy="124" r="9" fill="#3c4146" />
      <path d={`M${x} 250 Q${x + 40} 240 ${x + 70} 252`} stroke="#8c8f86" strokeWidth="2" fill="none" />
      {Array.from({ length: 3 }, (_, k) => <circle key={k} cx={x + 10 + k * 18} cy={250 + 30 * enzymes - k * 4} r="4" fill="#287f88" opacity={1 - absorbed} />)}
      {Array.from({ length: 3 }, (_, k) => {
        const big = 1 - broken;
        const cx = x + 14 + k * 16;
        const cy = lerp(300, 240, absorbed) - k * 3;
        return big > 0.05 ? <rect key={`f${k}`} x={cx - 8 * big - 3} y={295 - 8 * big} width={16 * big + 6} height={16 * big + 6} rx="3" fill="#bd752b" opacity=".9" /> : <circle key={`f${k}`} cx={cx} cy={cy} r="4" fill="#bd752b" opacity={1 - absorbed * 0.6} />;
      })}
      {i === 0 && <text x={x - 10} y="105" className="lp-small">sporangium</text>}
    </g>)}
    <text x="420" y="60" textAnchor="middle" className="lp-label">Bread mould: hyphae on bread</text>
    <text x="700" y="240" className="lp-small lp-teal">enzymes</text>
    <text x="700" y="300" className="lp-small lp-warm">food</text>
  </g>;
}

function Cuscuta({ phase: p, t, reduced }) {
  const attach = Math.min(1, p / 0.5);
  const flow = p > 0.5;
  const coil = [];
  for (let i = 0; i <= 60; i += 1) { const y = 330 - i * 4.6; coil.push(`${(420 + Math.sin(i * 0.45) * 34).toFixed(1)} ${y.toFixed(1)}`); }
  return <g>
    <rect x="0" y="335" width="840" height="20" fill="#cdb894" />
    <rect x="404" y="40" width="32" height="300" rx="10" fill="#5f8c4a" />
    <line x1="420" y1="45" x2="420" y2="335" stroke="#bd752b" strokeWidth="3" strokeDasharray="6 5" />
    {[[436, 90, 1], [404, 150, -1], [436, 210, 1]].map(([x, y, s], i) => <path key={i} d={`M${x} ${y} q${s * 60} -30 ${s * 110} 0 q${-s * 50} 30 ${-s * 110} 0`} fill="#6fa25a" />)}
    <path d={`M${coil.join('L')}`} fill="none" stroke="#e5b23a" strokeWidth="6" strokeLinecap="round" />
    {[0.2, 0.45, 0.7].map((f, i) => { const y = 330 - f * 276; return <line key={i} x1={420 + 40} y1={y} x2={420 + 40 - 24 * attach} y2={y} stroke="#c98d1d" strokeWidth="5" strokeLinecap="round" />; })}
    {flow && Array.from({ length: 6 }, (_, i) => { const q = reduced ? i / 6 : frac(t * 0.5 + i / 6); const y = 330 - (0.2 + (i % 3) * 0.25) * 276; return <circle key={i} cx={420 + 40 * q} cy={y} r="4.5" fill="#bd752b" />; })}
    <text x="170" y="120" className="lp-label">Host plant</text>
    <text x="170" y="142" className="lp-small">makes food by photosynthesis</text>
    <text x="520" y="290" className="lp-label">Cuscuta (amar-bel)</text>
    <text x="520" y="312" className="lp-small">takes food without killing the host</text>
  </g>;
}

// ---------- 5.2.4 human digestion ----------

const CANAL_SEGMENTS = [
  { stage: 0, points: [[330, 45], [330, 70]] },
  { stage: 1, points: [[330, 70], [338, 110], [350, 150]] },
  { stage: 2, points: [[350, 150], [380, 160], [430, 165], [458, 190], [445, 222], [400, 232], [380, 240]] },
  { stage: 3, points: [[380, 240], [380, 274], [300, 274], [300, 294], [460, 294], [460, 314]] },
  { stage: 4, points: [[460, 314], [300, 314], [300, 334], [460, 334], [460, 354], [300, 354]] },
  { stage: 5, points: [[300, 354], [255, 357], [250, 258], [505, 256], [510, 366], [400, 380], [400, 398]] },
];
const CANAL_POINTS = CANAL_SEGMENTS.reduce((all, seg, i) => all.concat(i === 0 ? seg.points : seg.points.slice(1)), []);
const CANAL = polyline(CANAL_POINTS);
const STAGE_START = (() => { let idx = 0; return CANAL_SEGMENTS.map((seg, i) => { const f = CANAL.fractionOfPoint(idx); idx += i === 0 ? seg.points.length - 1 : seg.points.length - 1; return f; }); })();
const stageFor = (s) => { let st = 0; STAGE_START.forEach((f, i) => { if (s >= f - 1e-6) st = i; }); return st; };

function DigestionMode({ t, reduced }) {
  const [s, setS] = useState(0.01);
  const svgRef = useRef(null);
  const dragging = useRef(false);
  const stage = stageFor(s);
  const info = DIGESTIVE_STAGES[stage];
  const n = nutrientsAfter(stage);
  const pos = CANAL.at(s);
  const toSvg = (event) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint(); pt.x = event.clientX; pt.y = event.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  const nearest = ({ x, y }) => { let best = s; let bd = Infinity; for (let i = 0; i <= 400; i += 1) { const p = CANAL.at(i / 400); const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = i / 400; } } return best; };
  const onDown = (e) => { dragging.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const onMove = (e) => { if (dragging.current) setS(nearest(toSvg(e))); };
  const onUp = () => { dragging.current = false; };
  const next = () => setS(stage >= 5 ? 0.01 : Math.min(0.995, STAGE_START[stage + 1] + 0.03));
  const bolusR = 14 - stage * 1.4;
  const pulse = reduced ? 0 : Math.sin(t * 6);
  const organHi = (st) => (stage === st ? '#bd752b' : 'none');
  const label = `Food is in the ${info.organ}. ${info.action} Carbohydrate: ${n.carbohydrate}. Protein: ${n.protein}. Fat: ${n.fat}. Medium: ${n.medium}.`;
  const glands = { 0: [[282, 62]], 2: [[400, 168], [445, 200], [410, 228]], 3: [[262, 198], [460, 238]] };
  return <>
    <Diagram label={label} svgRef={svgRef}>
      <g onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>
        <rect x="150" y="20" width="400" height="385" fill="transparent" />
        <ellipse cx="330" cy="40" rx="40" ry="22" fill="#f3d9cf" stroke="#c99486" />
        <text x="380" y="34" className="lp-small">mouth</text>
        <circle cx="282" cy="62" r="11" fill={stage === 0 ? '#f2c9a4' : '#eadbc9'} stroke="#c99486" /><text x="160" y="85" className="lp-small">salivary glands</text>
        <path d="M190 150 Q250 118 340 148 Q335 190 262 200 Q205 196 190 150Z" fill="#a8674d" stroke={organHi(3)} strokeWidth="3" /><text x="190" y="128" className="lp-small">liver (bile)</text>
        <path d="M445 232 Q490 222 525 230 Q520 244 480 245 Q455 245 445 232Z" fill="#e5c07a" stroke={organHi(3)} strokeWidth="2" /><text x="478" y="215" className="lp-small">pancreas</text>
        {stage === 3 && <path d="M262 200 Q300 240 372 262 M450 240 Q410 262 390 266" stroke="#6b8a3a" strokeWidth="3" fill="none" strokeDasharray="4 3" />}
        <path d={CANAL.d} fill="none" stroke="#e7b7a6" strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M350 150 C380 140 440 150 465 190 C470 222 440 240 380 242 C365 220 350 190 350 150Z" fill="#edc0b0" stroke={organHi(2)} strokeWidth="3" />
        <text x="472" y="180" className="lp-small">stomach</text>
        <text x="380" y="330" textAnchor="middle" className="lp-small lp-halo">small intestine</text>
        <text x="240" y="300" textAnchor="end" className="lp-small lp-halo">large intestine</text>
        <text x="410" y="400" className="lp-small">anus</text>
        <text x="345" y="112" className="lp-small">oesophagus</text>
        {CANAL_SEGMENTS.map((seg) => seg.stage === stage && <path key={seg.stage} d={polyline(seg.points).d} fill="none" stroke="#bd752b" strokeWidth="4" strokeDasharray="7 5" strokeLinejoin="round" />)}
        {(glands[stage] || []).map(([gx, gy], i) => Array.from({ length: 3 }, (_, k) => { const q = reduced ? (k + 1) / 4 : frac(t * 0.8 + k / 3 + i * 0.2); return <circle key={`${i}${k}`} cx={lerp(gx, pos.x, q)} cy={lerp(gy, pos.y, q)} r="4" fill={stage === 2 ? '#c4473d' : stage === 3 ? '#6b8a3a' : '#3f7fb5'} />; }))}
        <circle cx={pos.x} cy={pos.y} r={bolusR + 10 + pulse * 2} fill="none" stroke="#e29a86" strokeWidth="5" opacity=".7" />
        <circle cx={pos.x} cy={pos.y} r={bolusR + 6} fill="transparent" className="lp-drag" onPointerDown={onDown} />
        <circle cx={pos.x} cy={pos.y} r={bolusR} fill="#8a5a2b" stroke="#fffefa" strokeWidth="2" pointerEvents="none" />
      </g>
      <MoleculePanel stage={stage} n={n} t={t} reduced={reduced} />
    </Diagram>
    <div className="circuit-parts lp-actions">
      <button type="button" className="lp-go" onClick={next}>{stage >= 5 ? 'Start a new meal' : 'Next organ →'}</button>
      {DIGESTIVE_STAGES.map((st, i) => <Choice key={st.id} value={i} current={stage} onPick={(v) => setS(Math.min(0.995, STAGE_START[v] + 0.03))}>{st.organ}</Choice>)}
    </div>
    <div className="optics-controls">
      <RangeControl label="Food position along the canal" value={Math.round(s * 100)} min={0} max={100} onChange={(v) => setS(Math.max(0.005, v / 100))} display={info.organ} />
    </div>
    <div className="optics-results">
      <Result label="Organ" value={info.organ} />
      <Result label="Juice" value={info.juice} />
      <Result label="Acting now" value={info.agents.join(', ')} />
      <Result label="Medium" value={n.medium} />
    </div>
    <p className="optics-explanation">{info.action}</p>
  </>;
}

function MoleculePanel({ stage, n, t, reduced }) {
  const x = 570;
  const starchLen = stage === 0 ? 4 : stage >= 3 ? 1 : 4;
  const sugars = stage === 0 ? 2 : 0;
  const proteinLen = stage < 2 ? 8 : stage === 2 ? 4 : 1;
  const absorbed = stage >= 4;
  const wobble = reduced ? 0 : Math.sin(t * 3) * 1.5;
  const hex = (cx, cy, key, fill = '#e0a34f') => <path key={key} d={`M${cx - 9} ${cy}l4.5 -8h9l4.5 8l-4.5 8h-9z`} fill={fill} stroke="#8a5a2b" strokeWidth="1" />;
  const row = (y, title, state) => <g><text x={x} y={y - 18} className="lp-small lp-strong">{title}</text><text x={x + 250} y={y - 18} textAnchor="end" className="lp-small">{state}</text></g>;
  return <g>
    <rect x={x - 15} y="22" width="270" height="372" rx="10" fill="#fffefa" stroke="#dedbd1" />
    {row(64, 'Carbohydrate', n.carbohydrate.replace(' absorbed', ''))}
    {stage < 3 ? <>{Array.from({ length: starchLen * 2 }, (_, i) => hex(x + 12 + i * 19, 70 + wobble * (i % 2 ? 1 : -1), i))}{Array.from({ length: sugars }, (_, i) => hex(x + 180 + i * 26, 92, `s${i}`, '#f0c870'))}</>
      : Array.from({ length: 6 }, (_, i) => hex(x + 12 + i * 40, absorbed ? 72 + ((i % 2) * 4) : 72, i, '#f0c870'))}
    {row(130, 'Protein', n.protein.replace(' absorbed', ''))}
    {Array.from({ length: 8 / proteinLen }, (_, piece) => { const px = x + 14 + piece * (proteinLen * 20 + (proteinLen === 1 ? 10 : 22)); return <g key={piece}>
      {proteinLen > 1 && <line x1={px} y1="138" x2={px + (proteinLen - 1) * 20} y2="138" stroke="#4e5b60" strokeWidth="2.5" />}
      {Array.from({ length: proteinLen }, (_, k) => <circle key={k} cx={px + k * 20} cy={138} r="8" fill={['#7aa66a', '#5d8fb0', '#b5766a', '#8f7bb5'][(piece * proteinLen + k) % 4]} />)}
    </g>; })}
    {row(196, 'Fat', n.fat.replace(' absorbed', ''))}
    {stage < 3 ? <circle cx={x + 60} cy="205" r="20" fill="#f3e08a" stroke="#b9a24a" />
      : Array.from({ length: 8 }, (_, i) => i % 4 === 3 ? <path key={i} d={`M${x + 16 + i * 26} 198v14`} stroke="#8a7a2a" strokeWidth="5" strokeLinecap="round" /> : <path key={i} d={`M${x + 8 + i * 26} 205 l5 -5 l5 5 l5 -5 l5 5`} fill="none" stroke="#b9a24a" strokeWidth="3" />)}
    {stage === 3 && <text x={x + 10} y="236" className="lp-small lp-teal">bile emulsifies → lipase acts</text>}
    {/* villi */}
    <text x={x} y="262" className="lp-small lp-strong">Villi (inner wall of small intestine)</text>
    {Array.from({ length: 6 }, (_, i) => <g key={i}>
      <path d={`M${x + 8 + i * 38} 380 v-70 a14 14 0 0 1 28 0 v70`} fill={stage === 4 ? '#f2c9b8' : '#ead8cf'} stroke="#c99486" />
      <path d={`M${x + 16 + i * 38} 378 v-62 a6 6 0 0 1 12 0 v62`} fill="none" stroke="#b5413a" strokeWidth="1.5" />
      {stage === 4 && Array.from({ length: 2 }, (_, k) => { const q = reduced ? 0.5 : frac(t * 0.6 + k / 2 + i * 0.13); return <circle key={k} cx={x + 22 + i * 38} cy={300 + q * 75} r="3" fill={k ? '#f0c870' : '#7aa66a'} />; })}
    </g>)}
    {stage === 5 && <text x={x + 10} y="236" className="lp-small lp-teal">large intestine absorbs water</text>}
  </g>;
}

// ---------- 5.3 respiration ----------

function RespirationMode({ t, reduced }) {
  const [view, setView] = useState('glucose');
  return <>
    <div className="circuit-parts lp-actions lp-tabs">
      <Choice value="glucose" current={view} onPick={setView}>Break-down of glucose</Choice>
      <Choice value="lungs" current={view} onPick={setView}>Lungs and alveoli</Choice>
      <Choice value="water" current={view} onPick={setView}>Breathing: water vs air</Choice>
    </div>
    {view === 'glucose' && <GlucoseView t={t} reduced={reduced} />}
    {view === 'lungs' && <LungsView t={t} reduced={reduced} />}
    {view === 'water' && <BreathingRateView t={t} reduced={reduced} />}
  </>;
}

function Chain({ x, y, n, fill = '#4e5b60', label, labelBelow = true }) {
  return <g>
    {n > 1 && <line x1={x} y1={y} x2={x + (n - 1) * 20} y2={y} stroke="#4e5b60" strokeWidth="2.5" />}
    {Array.from({ length: n }, (_, i) => <g key={i}><circle cx={x + i * 20} cy={y} r="8.5" fill={fill} /><text x={x + i * 20} y={y + 4} textAnchor="middle" className="lp-atom">C</text></g>)}
    {label && <text x={x + ((n - 1) * 20) / 2} y={labelBelow ? y + 26 : y - 16} textAnchor="middle" className="lp-small">{label}</text>}
  </g>;
}
function CO2({ x, y }) { return <g><circle cx={x - 15} cy={y} r="6.5" fill="#c4473d" /><circle cx={x} cy={y} r="8.5" fill="#4e5b60" /><text x={x} y={y + 4} textAnchor="middle" className="lp-atom">C</text><circle cx={x + 15} cy={y} r="6.5" fill="#c4473d" /></g>; }
function H2O({ x, y }) { return <g><circle cx={x} cy={y} r="7.5" fill="#c4473d" /><circle cx={x - 10} cy={y + 7} r="5" fill="#9fb8d6" /><circle cx={x + 10} cy={y + 7} r="5" fill="#9fb8d6" /></g>; }

function GlucoseView({ t, reduced }) {
  const [organism, setOrganism] = useState('yeast');
  const [oxygen, setOxygen] = useState(0);
  const path = choosePathway({ organism, oxygen });
  const p = reduced ? 1 : frac(t / 7);
  const split = p > 0.25;
  const products = p > 0.72;
  const info = RESPIRATION_PATHWAYS[path];
  const ends = { yeast: [560, 95], muscle: [560, 205], aerobic: [575, 320] };
  const co2Made = path !== 'muscle' && products;
  const energyWidth = (190 * ((split ? 0.5 : 0) + (products ? RELATIVE_ENERGY[path] : 0))) / (RELATIVE_ENERGY.aerobic + 0.5);
  const travel = p > 0.45 && p <= 0.72 ? (p - 0.45) / 0.27 : 0;
  const label = `${organism === 'yeast' ? 'Yeast' : 'Muscle cell'} with oxygen ${oxygen}%. Glucose, a six-carbon molecule, breaks into two three-carbon pyruvate molecules in the cytoplasm. Pathway: ${info.label}, giving ${info.products.map((x) => x.name).join(' and ')} and ${info.energy === 'high' ? 'much more' : 'a little'} energy.`;
  return <>
    <Diagram label={label}>
      <rect x="20" y="20" width="800" height="370" rx="40" fill="#f6eedf" stroke="#cbb99a" strokeWidth="2" />
      <text x="40" y="48" className="lp-small">Cytoplasm</text>
      <ellipse cx="600" cy="322" rx="175" ry="56" fill={path === 'aerobic' ? '#f4d9c4' : '#efe6d9'} stroke="#bd752b" strokeWidth="2" />
      <path d="M445 322 q30 -30 50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#d6a57d" strokeWidth="2" />
      <text x="600" y="396" textAnchor="middle" className="lp-small">Mitochondria</text>
      {/* glucose */}
      <g opacity={split ? 0.3 : 1}>
        <polygon points={Array.from({ length: 6 }, (_, i) => `${100 + Math.cos((i / 6) * Math.PI * 2) * 30},${205 + Math.sin((i / 6) * Math.PI * 2) * 30}`).join(' ')} fill="none" stroke="#4e5b60" strokeWidth="2.5" />
        {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; const sh = reduced || split ? 0 : Math.sin(t * 20 + i) * 1.5; return <g key={i}><circle cx={100 + Math.cos(a) * 30 + sh} cy={205 + Math.sin(a) * 30} r="8.5" fill="#4e5b60" /><text x={100 + Math.cos(a) * 30 + sh} y={209 + Math.sin(a) * 30} textAnchor="middle" className="lp-atom">C</text></g>; })}
        <text x="100" y="262" textAnchor="middle" className="lp-small">Glucose (6 C)</text>
      </g>
      <line x1="150" y1="205" x2="225" y2="205" stroke="#29343b" strokeWidth="2" markerEnd="url(#lp-arrow)" />
      <text x="188" y="192" textAnchor="middle" className="lp-small">in cytoplasm</text>
      {split && <>
        <Chain x={250} y={180} n={3} />
        <Chain x={250} y={230} n={3} label="2 Pyruvate (3 C each)" />
        <text x="270" y="290" textAnchor="middle" className="lp-small lp-warm">+ energy</text>
      </>}
      {Object.entries(ends).map(([id, [ex, ey]]) => <path key={id} d={`M320 205 C380 205 400 ${ey} ${ex - 60} ${ey}`} fill="none" stroke={id === path ? '#bd752b' : '#c8c2b6'} strokeWidth={id === path ? 4 : 2} strokeDasharray={id === path ? 'none' : '6 5'} markerEnd={id === path ? 'url(#lp-arrow-warm)' : undefined} />)}
      <text x="430" y="78" textAnchor="middle" className="lp-small">absence of O₂ (yeast)</text>
      <text x="430" y="196" textAnchor="middle" className="lp-small">lack of O₂ (muscle)</text>
      <text x="400" y="300" textAnchor="middle" className="lp-small">presence of O₂</text>
      {travel > 0 && (() => { const [ex, ey] = ends[path]; const bx = 320 + (ex - 60 - 320) * travel; const by = 205 + (ey - 205) * (travel < 0.5 ? travel * travel * 2 : 1 - ((1 - travel) ** 2) * 2); return <Chain x={bx - 20} y={by} n={3} />; })()}
      {products && path === 'yeast' && <><Chain x={510} y={95} n={2} label="Ethanol (2 C)" /><CO2 x={640} y={95} /><text x="640" y="121" textAnchor="middle" className="lp-small">CO₂</text><text x="700" y="100" className="lp-small">× 2</text></>}
      {products && path === 'muscle' && <><Chain x={510} y={205} n={3} label="Lactic acid (3 C)" /><text x="600" y="210" className="lp-small">× 2</text></>}
      {products && path === 'aerobic' && <><CO2 x={510} y={318} /><CO2 x={560} y={318} /><CO2 x={610} y={318} /><H2O x={668} y={312} /><text x="560" y="346" textAnchor="middle" className="lp-small">3 CO₂ + water</text><text x="700" y="322" className="lp-small">× 2</text></>}
      {/* energy */}
      <text x="40" y="330" className="lp-small lp-strong">Energy → ATP</text>
      <rect x="40" y="340" width="190" height="20" rx="4" fill="#e3e0d6" />
      <rect x="40" y="340" width={energyWidth} height="20" rx="4" fill="#bd752b" />
      <text x="40" y="378" className="lp-small">{products ? (info.energy === 'high' ? 'Aerobic: much more energy' : 'Anaerobic: little energy') : 'Pyruvate step: a little energy'}</text>
      {/* lime water */}
      <rect x="752" y="40" width="40" height="120" rx="14" fill="#fffefa" stroke="#7f8a90" strokeWidth="2" />
      <rect x="755" y="90" width="34" height="66" rx="12" fill={co2Made ? '#f7f6f1' : '#d9ecf2'} stroke={co2Made ? '#c9c6bb' : 'none'} />
      {co2Made && Array.from({ length: 5 }, (_, i) => <circle key={i} cx={762 + i * 6} cy={reduced ? 120 : 150 - frac(t * 0.8 + i / 5) * 55} r="3" fill="#fffefa" stroke="#9aa" />)}
      <text x="772" y="180" textAnchor="middle" className="lp-small">lime water</text>
      <text x="772" y="198" textAnchor="middle" className="lp-small">{co2Made ? 'milky' : 'clear'}</text>
    </Diagram>
    <div className="circuit-parts lp-actions">
      <Choice value="yeast" current={organism} onPick={setOrganism}>Yeast in sugar solution</Choice>
      <Choice value="muscle" current={organism} onPick={setOrganism}>Our muscle cell</Choice>
    </div>
    <div className="optics-controls">
      <RangeControl label="Oxygen supply" value={oxygen} unit="%" min={0} max={100} onChange={setOxygen} display={oxygen === 0 ? 'none' : oxygen < 35 ? `${oxygen} % (lacking)` : `${oxygen} %`} />
    </div>
    <div className="optics-results">
      <Result label="Pathway" value={info.type === 'aerobic' ? 'Aerobic respiration' : 'Anaerobic respiration'} />
      <Result label="Where pyruvate breaks down" value={info.site} />
      <Result label="Products (per pyruvate)" value={info.products.map((x) => (x.perPyruvate > 1 ? `${x.perPyruvate} ${x.name}` : x.name)).join(' + ')} />
      <Result label="Energy released" value={info.energy === 'high' ? 'Much more' : 'Less'} />
    </div>
    <p className="optics-explanation">{path === 'yeast' ? 'In the absence of oxygen, yeast converts pyruvate into ethanol and carbon dioxide. This is fermentation; the CO₂ turns lime water milky.' : path === 'muscle' ? 'When muscle cells lack oxygen during sudden activity, pyruvate becomes lactic acid (3 C). Its build-up causes cramps.' : 'With oxygen, pyruvate breaks down in the mitochondria into three CO₂ and water. Much more energy is released and stored as ATP.'}</p>
  </>;
}

function LungsView({ t, reduced }) {
  const [rate, setRate] = useState(15);
  const [haemoglobin, setHaemoglobin] = useState(100);
  const period = 60 / rate;
  const phase = reduced ? 0.25 : frac(t / period);
  const breath = Math.sin(phase * Math.PI * 2);
  const inhaling = breath > 0;
  const fill = 0.45 + 0.55 * Math.max(0, breath);
  const sc = 1 + 0.06 * breath;
  const delivered = haemoglobin;
  const cap = polyline([[545, 235], [585, 266], [640, 280], [695, 266], [735, 235]]);
  const lungs = (side) => {
    const s = side === 'L' ? -1 : 1;
    return <path d={`M${220 + s * 18} 120 C${220 + s * 110} 100 ${220 + s * 120} 300 ${220 + s * 30} 310 C${220 + s * 18} 250 ${220 + s * 16} 170 ${220 + s * 18} 120Z`} fill={`rgba(222,150,140,${0.45 + 0.35 * fill})`} stroke="#b5675e" strokeWidth="2.5" transform={`translate(220 210) scale(${sc}) translate(-220 -210)`} />;
  };
  const label = `Breathing ${rate} times a minute, now ${inhaling ? 'breathing in: ribs lift, diaphragm flattens' : 'breathing out'}. Alveoli take in oxygen and release carbon dioxide. Haemoglobin ${haemoglobin}%, oxygen delivered to tissues about ${delivered}% of normal.`;
  return <>
    <Diagram label={label}>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${100 - (inhaling ? 6 : 0) * breath} ${140 + i * 36 - 6 * breath} Q220 ${110 + i * 36 - 14 * breath} ${340 + 6 * breath} ${140 + i * 36 - 6 * breath}`} fill="none" stroke="#d8cbb8" strokeWidth="5" />)}
      {lungs('L')}{lungs('R')}
      <rect x="212" y="30" width="16" height="95" rx="6" fill="#f3d9cf" stroke="#b5675e" />
      {[45, 60, 75, 90, 105].map((y) => <line key={y} x1="210" y1={y} x2="230" y2={y} stroke="#b5675e" strokeWidth="2" />)}
      <path d="M220 125 L180 160 M220 125 L260 160 M180 160 l-20 30 M180 160 l10 34 M260 160 l20 30 M260 160 l-10 34" stroke="#b5675e" strokeWidth="3" fill="none" />
      <path d={`M80 ${335 - 22 * (1 - Math.max(0, breath))} Q220 ${300 + 30 * Math.max(0, breath) - 10} 360 ${335 - 22 * (1 - Math.max(0, breath))}`} fill="none" stroke="#8a5a2b" strokeWidth="5" />
      <text x="360" y="352" className="lp-small">diaphragm {inhaling ? 'flattens' : 'domes up'}</text>
      <text x="240" y="40" className="lp-small">trachea: rings of cartilage</text>
      <text x="70" y="390" className="lp-label">{inhaling ? 'Breathing in ↓ air' : 'Breathing out ↑ air'}</text>
      <path d="M300 230 L460 200" stroke="#7f8a90" strokeDasharray="5 4" />
      {/* alveolus */}
      <circle cx="640" cy="190" r={70 + 12 * Math.max(0, breath)} fill={`rgba(245,226,215,${0.6 + 0.4 * fill})`} stroke="#b5675e" strokeWidth="3" />
      <circle cx="640" cy="190" r="46" fill="none" stroke="#d8b8a8" strokeDasharray="3 4" />
      <text x="640" y="135" textAnchor="middle" className="lp-small">alveolus</text>
      <text x="640" y="195" textAnchor="middle" className="lp-tiny">residual air</text>
      <path d={cap.d} fill="none" stroke="url(#lp-blood)" strokeWidth="14" strokeLinecap="round" />
      <defs><linearGradient id="lp-blood" x1="545" x2="735" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#3f6fa8" /><stop offset="0.55" stopColor={haemoglobin > 30 ? '#b5413a' : '#7f5a7a'} /><stop offset="1" stopColor={haemoglobin > 30 ? '#b5413a' : '#7f5a7a'} /></linearGradient></defs>
      {Array.from({ length: 5 }, (_, i) => { const q = reduced ? 0.4 + i * 0.08 : frac(t * 0.6 + i / 5); return <g key={i}><circle cx={600 + i * 20} cy={222 + q * 48} r="4" fill="#287f88" opacity={i < Math.round(haemoglobin / 20) ? 1 : 0.2} /><circle cx={610 + i * 20} cy={272 - q * 48} r="4" fill="#bd752b" /></g>; })}
      <text x="525" y="318" className="lp-small">capillary: blood from body → to heart</text>
      <circle cx="560" cy="60" r="5" fill="#287f88" /><text x="570" y="65" className="lp-small">O₂ into blood</text>
      <circle cx="690" cy="60" r="5" fill="#bd752b" /><text x="700" y="65" className="lp-small">CO₂ out</text>
    </Diagram>
    <div className="optics-controls">
      <RangeControl label="Breathing rate" value={rate} unit="per min" min={8} max={30} onChange={setRate} />
      <RangeControl label="Haemoglobin in blood" value={haemoglobin} unit="% of normal" min={10} max={100} onChange={setHaemoglobin} />
    </div>
    <div className="optics-results">
      <Result label="Now" value={inhaling ? 'Breathing in' : 'Breathing out'} />
      <Result label="Alveolar surface if spread out" value="about 80 m²" />
      <Result label="Oxygen carried to tissues" value={`${delivered}% of normal`} />
      <Result label="CO₂ is carried" value="mostly dissolved in plasma" />
    </div>
    <p className="optics-explanation">{haemoglobin < 60 ? 'With less haemoglobin, blood picks up less oxygen in the alveoli, so tissues get less oxygen. Haemoglobin in red blood corpuscles has a very high affinity for oxygen.' : 'Breathing in lifts the ribs and flattens the diaphragm, so air fills the alveoli. Thin alveolar walls and a dense capillary network allow oxygen in and carbon dioxide out.'}</p>
  </>;
}

function BreathingRateView({ t, reduced }) {
  const [demand, setDemand] = useState(15);
  const human = breathsNeeded({ demand: demand * MEDIUM_OXYGEN.air, oxygenPerBreath: MEDIUM_OXYGEN.air });
  const fish = breathsNeeded({ demand: demand * MEDIUM_OXYGEN.air, oxygenPerBreath: MEDIUM_OXYGEN.water });
  const fishPhase = reduced ? 0.25 : frac((t * fish) / 60);
  const humanPhase = reduced ? 0.25 : frac((t * human) / 60);
  const mouthOpen = fishPhase < 0.5;
  const chest = Math.sin(humanPhase * Math.PI * 2);
  const label = `In water the fish breathes about ${fish} times a minute; in air the person breathes about ${human} times a minute, for the same oxygen need. Fish mouth ${mouthOpen ? 'open, gill cover closed' : 'closed, gill cover open'}.`;
  return <>
    <Diagram label={label}>
      <rect x="20" y="20" width="400" height="370" rx="14" fill="#d8ecef" />
      <text x="40" y="50" className="lp-label">Water · little dissolved O₂</text>
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={50 + ((i * 61) % 340)} cy={80 + ((i * 43) % 280)} r="3" fill="#287f88" opacity=".45" />)}
      <path d="M90 210 Q180 120 300 190 L360 150 L350 210 L360 270 L300 230 Q180 300 90 210Z" fill="#e0a34f" stroke="#9b6a2a" strokeWidth="2" />
      <circle cx="130" cy="195" r="7" fill="#29343b" />
      <path d={mouthOpen ? 'M90 210 L70 196 M90 210 L70 226' : 'M90 210 L74 210'} stroke="#9b6a2a" strokeWidth="4" />
      <path d={mouthOpen ? 'M170 165 Q185 210 170 255' : 'M170 165 Q200 210 170 255'} fill="none" stroke="#9b6a2a" strokeWidth="5" />
      {!mouthOpen && Array.from({ length: 4 }, (_, i) => <circle key={i} cx={190 + (fishPhase - 0.5) * 80} cy={180 + i * 18} r="4" fill="#287f88" />)}
      {mouthOpen && Array.from({ length: 3 }, (_, i) => <circle key={i} cx={70 + fishPhase * 120} cy={200 + i * 10} r="4" fill="#287f88" />)}
      <text x="200" y="150" className="lp-small">operculum (gill cover)</text>
      <text x="40" y="330" className="lp-label">Fish: {fish} breaths / min</text>
      <text x="40" y="355" className="lp-small">{mouthOpen ? 'mouth opens · gill cover closes' : 'mouth closes · water forced past gills'}</text>
      <rect x="440" y="20" width="380" height="370" rx="14" fill="#f6f4ed" stroke="#dedbd1" />
      <text x="460" y="50" className="lp-label">Air · much more O₂</text>
      <circle cx="630" cy="110" r="38" fill="#e8c9b0" stroke="#9b6a2a" strokeWidth="2" />
      <path d={`M${570 - 10 * chest} 160 Q630 ${150 - 6 * chest} ${690 + 10 * chest} 160 L${700 + 10 * chest} 290 L${560 - 10 * chest} 290Z`} fill="#c7d9e0" stroke="#5d7b88" strokeWidth="2" />
      <text x="630" y="235" textAnchor="middle" className="lp-small">chest {chest > 0 ? 'expands' : 'falls'}</text>
      <text x="460" y="330" className="lp-label">Person: {human} breaths / min</text>
      <text x="460" y="355" className="lp-small">same oxygen need, at rest</text>
    </Diagram>
    <div className="optics-controls">
      <RangeControl label="Person's breathing rate (sets the oxygen need)" value={demand} unit="per min" min={10} max={30} onChange={setDemand} />
    </div>
    <div className="optics-results">
      <Result label="Fish (water)" value={`${fish} per min`} />
      <Result label="Person (air)" value={`${human} per min`} />
      <Result label="Why" value="Dissolved O₂ in water is low" />
    </div>
    <p className="optics-explanation">Water holds much less oxygen than air, so aquatic animals breathe much faster than terrestrial animals. The fish opens its mouth while the gill cover closes, then forces water past the gills. (Rates here are a model.)</p>
  </>;
}

// ---------- 5.4.1 heart ----------

const HUMAN_LOOP = polyline([[420, 385], [200, 385], [200, 170], [300, 170], [340, 170], [340, 265], [410, 245], [410, 80], [410, 50], [560, 50], [560, 80], [560, 170], [480, 170], [480, 265], [660, 265], [660, 385], [420, 385]]);
const HUMAN_LUNG_MID = HUMAN_LOOP.fractionOfPoint(8) + (HUMAN_LOOP.fractionOfPoint(9) - HUMAN_LOOP.fractionOfPoint(8)) / 2;
const FISH_LOOP = polyline([[420, 385], [200, 385], [200, 220], [345, 220], [475, 220], [560, 220], [560, 50], [700, 50], [700, 385], [420, 385]]);
const FISH_GILL_MID = FISH_LOOP.fractionOfPoint(6) + (FISH_LOOP.fractionOfPoint(7) - FISH_LOOP.fractionOfPoint(6)) / 2;

function HeartMode({ t, reduced }) {
  const [bpm, setBpm] = useState(72);
  const [animal, setAnimal] = useState('human');
  const [lymph, setLymph] = useState(false);
  const beat = reduced ? 0.5 : frac((t * bpm) / 60);
  const state = cardiacPhase(beat);
  const pressure = arterialPressure(beat);
  const isHuman = animal === 'human';
  const loop = isHuman ? HUMAN_LOOP : FISH_LOOP;
  const oxyStart = isHuman ? HUMAN_LUNG_MID : FISH_GILL_MID;
  const flow = reduced ? 0 : (t * bpm) / 60 / 10;
  const passes = heartPassesPerCycle(isHuman ? DOUBLE_CIRCULATION : FISH_CIRCULATION);
  const aS = state.atria === 'contract' ? 0.9 : 1;
  const vS = state.ventricles === 'contract' ? 0.88 : 1;
  const chamber = (x, y, w, h, scale, fill, _name, wall) => <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${scale}) translate(${-(x + w / 2)} ${-(y + h / 2)})`}>
    <rect x={x} y={y} width={w} height={h} rx="16" fill={fill} stroke="#7a3b35" strokeWidth={wall} />
  </g>;
  const chamberLabels = isHuman
    ? [[340, 150, 'Right atrium'], [340, 290, 'Right ventricle'], [480, 150, 'Left atrium'], [480, 290, 'Left ventricle']]
    : [[345, 245, 'Atrium'], [475, 248, 'Ventricle']];
  // A valve: two flaps across the vessel. Closed flaps meet in a V; open flaps lie along the flow.
  const flap = (x, y, open, flow) => {
    const g = { stroke: '#29343b', strokeWidth: 3.5, strokeLinecap: 'round' };
    if (flow === 'right') return open
      ? <g {...g}><line x1={x} y1={y - 11} x2={x + 16} y2={y - 11} /><line x1={x} y1={y + 11} x2={x + 16} y2={y + 11} /></g>
      : <g {...g}><line x1={x} y1={y - 13} x2={x + 6} y2={y} /><line x1={x} y1={y + 13} x2={x + 6} y2={y} /></g>;
    const d = flow === 'up' ? -1 : 1;
    return open
      ? <g {...g}><line x1={x - 12} y1={y} x2={x - 12} y2={y + 16 * d} /><line x1={x + 12} y1={y} x2={x + 12} y2={y + 16 * d} /></g>
      : <g {...g}><line x1={x - 13} y1={y} x2={x} y2={y + 6 * d} /><line x1={x + 13} y1={y} x2={x} y2={y + 6 * d} /></g>;
  };
  const blood = Array.from({ length: 34 }, (_, i) => {
    const s = frac(flow + i / 34);
    const p = loop.at(s);
    const rich = s >= oxyStart;
    return <circle key={i} cx={p.x} cy={p.y} r="5" fill={rich ? '#b5413a' : '#3f6fa8'} stroke="#fffefa" strokeWidth="1" />;
  });
  const label = isHuman
    ? `Four-chambered heart at ${bpm} beats per minute. ${state.label}. Blood passes through the heart ${passes} times in one round: body, right atrium, right ventricle, lungs, left atrium, left ventricle, body. Arterial pressure now ${pressure} millimetres of mercury.`
    : `Fish heart with two chambers. Blood goes from the heart to the gills, then straight to the body, passing through the heart once per round.`;
  return <>
    <Diagram label={label}>
      {isHuman ? <rect x="380" y="25" width="210" height="50" rx="12" fill="#f4dcd6" stroke="#c99486" /> : <rect x="545" y="25" width="170" height="50" rx="12" fill="#f4dcd6" stroke="#c99486" />}
      <text x={isHuman ? 485 : 630} y="18" textAnchor="middle" className="lp-small">{isHuman ? 'Lungs (oxygen enters blood)' : 'Gills (oxygen enters blood)'}</text>
      <rect x="230" y="365" width="460" height="40" rx="12" fill="#efe6d9" stroke="#cbb99a" />
      <text x="430" y="402" textAnchor="middle" className="lp-small">Body organs (oxygen used)</text>
      <path d={loop.d} fill="none" stroke="#d9d2c6" strokeWidth="14" strokeLinejoin="round" />
      {isHuman ? <>
        {chamber(290, 125, 100, 85, aS, '#7f9fc7', 'Right atrium', 4)}
        {chamber(290, 215, 100, 105, vS, '#5f86b8', 'Right ventricle', 8)}
        {chamber(430, 125, 100, 85, aS, '#d98b84', 'Left atrium', 4)}
        {chamber(430, 215, 100, 105, vS, '#c4615a', 'Left ventricle', 11)}
        {flap(340, 210, state.avValvesOpen, 'down')}{flap(480, 210, state.avValvesOpen, 'down')}
        {flap(410, 228, state.arterialValvesOpen, 'up')}{flap(538, 265, state.arterialValvesOpen, 'right')}
        <text x="120" y="160" className="lp-small">vena cava</text>
        <text x="425" y="110" className="lp-small">pulmonary artery</text>
        <text x="575" y="120" className="lp-small">pulmonary vein</text>
        <text x="675" y="300" className="lp-small">aorta</text>
        <text x="140" y="335" className="lp-tiny">viewer's left = heart's right side</text>
      </> : <>
        {chamber(300, 190, 90, 60, aS, '#7f9fc7', 'Atrium', 4)}
        {chamber(420, 185, 110, 70, vS, '#5f86b8', 'Ventricle', 8)}
        <text x="430" y="290" className="lp-small">one atrium + one ventricle</text>
      </>}
      {blood}
      {chamberLabels.map(([lx, ly, name]) => <text key={name} x={lx} y={ly} textAnchor="middle" className="lp-small lp-onfill">{name}</text>)}
      {lymph && isHuman && <g>
        <rect x="690" y="290" width="140" height="70" rx="8" fill="#fffefa" stroke="#dedbd1" />
        <line x1="700" y1="305" x2="820" y2="305" stroke="#b5413a" strokeWidth="6" />
        {Array.from({ length: 4 }, (_, i) => { const q = reduced ? 0.5 : frac(t * 0.5 + i / 4); return <circle key={i} cx={712 + i * 30} cy={308 + q * 30} r="3" fill="#e2c35a" />; })}
        <line x1="700" y1="348" x2="820" y2="348" stroke="#e2c35a" strokeWidth="6" />
        <text x="700" y="285" className="lp-tiny">capillary → tissue fluid → lymph vessel → veins</text>
      </g>}
      {isHuman && <g>
        <circle cx="755" cy="105" r="52" fill="#fffefa" stroke="#7f8a90" strokeWidth="2" />
        {[0, 40, 80, 120, 160].map((v) => { const a = Math.PI * (1.1 + (v / 160) * 0.8); return <text key={v} x={755 + Math.cos(a) * 38} y={110 + Math.sin(a) * 38} textAnchor="middle" className="lp-tiny">{v}</text>; })}
        {(() => { const a = Math.PI * (1.1 + (pressure / 160) * 0.8); return <line x1="755" y1="105" x2={755 + Math.cos(a) * 32} y2={105 + Math.sin(a) * 32} stroke="#bd752b" strokeWidth="3" />; })()}
        <text x="755" y="135" textAnchor="middle" className="lp-small">{pressure} mm Hg</text>
        <text x="755" y="175" textAnchor="middle" className="lp-tiny">in arteries · 120/80</text>
      </g>}
    </Diagram>
    <div className="circuit-parts lp-actions">
      <Choice value="human" current={animal} onPick={setAnimal}>Human: 4 chambers</Choice>
      <Choice value="fish" current={animal} onPick={setAnimal}>Fish: 2 chambers</Choice>
      {isHuman && <Toggle on={lymph} onClick={() => setLymph((v) => !v)}>Show lymph</Toggle>}
    </div>
    <div className="optics-controls">
      <RangeControl label="Heart rate" value={bpm} unit="beats/min" min={40} max={160} onChange={setBpm} />
    </div>
    <div className="optics-results">
      <Result label="Phase" value={state.label} />
      <Result label="Valves" value={state.avValvesOpen ? 'Atrium → ventricle valves open' : 'Valves to arteries open'} />
      <Result label="Times through heart per round" value={passes === 2 ? '2 (double circulation)' : '1 (single circulation)'} />
      {isHuman && <Result label="Arterial pressure" value={`${pressure} mm Hg`} />}
    </div>
    <p className="optics-explanation">{isHuman ? 'The right side sends oxygen-poor blood (blue) to the lungs; the left side pumps oxygen-rich blood (red) to the body. Keeping them separate gives birds and mammals an efficient oxygen supply. Valves stop blood flowing backwards.' : 'In fish, blood is pumped to the gills, oxygenated there, and passes directly to the rest of the body. It goes through the heart only once in each round.'}</p>
  </>;
}

// ---------- 5.4.2 transport in plants ----------

function PlantTransportMode({ t, reduced }) {
  const [light, setLight] = useState(80);
  const [humidity, setHumidity] = useState(40);
  const [soil, setSoil] = useState(80);
  const [season, setSeason] = useState('summer');
  const [atp, setAtp] = useState(true);
  const [bag, setBag] = useState(false);
  const [mist, setMist] = useState(0);
  const flow = xylemFlow({ light, humidity, soilWater: soil });
  const phloem = phloemTranslocation({ season, atp });
  useTick(t, (dt) => { if (bag) setMist((m) => Math.min(30, m + (flow.transpirationPull / 80) * dt * 2.5)); });
  const xylem = polyline([[322, 380], [322, 330], [322, 90]]);
  const phl = polyline([[338, 90], [338, 330], [338, 380]]);
  const leaves = [[250, 120, -1], [410, 105, 1], [240, 200, -1], [420, 190, 1], [270, 270, -1], [400, 265, 1]];
  const sky = light > 5 ? `rgb(${220 + light * 0.2},${230 + light * 0.15},${236})` : '#3c4a63';
  const label = `Plant in ${light > 5 ? 'daylight' : 'the dark'}, humidity ${humidity}%, soil water ${soil}%. Water moves up the xylem, mainly by ${flow.driver}. Phloem ${phloem.moving ? `moves food from ${phloem.from} to ${phloem.to}` : 'has stopped: no ATP to load sugar'}.${bag ? ` Water drops on the plastic bag: ${Math.round(mist)}.` : ''}`;
  return <>
    <Diagram label={label}>
      <rect x="0" y="0" width="840" height="330" rx="18" fill={sky} />
      {light > 5 ? <circle cx="70" cy="60" r="28" fill="#f1c25b" opacity={0.3 + light / 140} /> : <path d="M70 40 a22 22 0 1 0 18 34 a18 18 0 1 1 -18 -34z" fill="#e8e4d4" />}
      <rect x="0" y="330" width="840" height="80" fill={`rgb(${150 - soil * 0.4},${118 - soil * 0.3},${84 - soil * 0.2})`} />
      <path d="M330 330 L300 380 M330 330 L360 385 M330 330 L330 395 M300 380 l-25 15 M360 385 l25 10" stroke="#a5835a" strokeWidth="4" fill="none" />
      <rect x="314" y="80" width="32" height="252" rx="8" fill="#7d9a5c" />
      <path d={xylem.d} stroke="#3f7fb5" strokeWidth="6" fill="none" />
      <path d={phl.d} stroke="#bd752b" strokeWidth="6" fill="none" />
      {leaves.map(([x, y, s], i) => <g key={i}><line x1="330" y1={y + 10} x2={x} y2={y} stroke="#5f7d45" strokeWidth="4" /><ellipse cx={x + s * 30} cy={y} rx="44" ry="18" fill="#5b9a4c" transform={`rotate(${s * -12} ${x + s * 30} ${y})`} /></g>)}
      {season === 'spring' && [[330, 70], [300, 82], [360, 82]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill="#a8c76a" stroke="#5f7d45" />)}
      {Array.from({ length: 12 }, (_, i) => { const s = reduced || flow.total === 0 ? i / 12 : frac(t * (flow.total / 220) + i / 12); const p = xylem.at(s); return <circle key={i} cx={p.x} cy={p.y} r="4" fill="#d8ecf7" stroke="#3f7fb5" />; })}
      {phloem.moving && Array.from({ length: 8 }, (_, i) => { const base = reduced ? i / 8 : frac(t * 0.12 + i / 8); const s = phloem.direction === 'down' ? base * 0.8 : 0.8 - base * 0.8; const p = phl.at(s); return <rect key={i} x={p.x - 4} y={p.y - 4} width="8" height="8" rx="2" fill="#f0c870" stroke="#bd752b" />; })}
      {flow.transpirationPull > 0 && leaves.map(([x, y, s], i) => Array.from({ length: Math.ceil(flow.transpirationPull / 30) }, (_, k) => { const q = reduced ? 0.5 : frac(t * 0.6 + k / 3 + i * 0.17); return <path key={`${i}${k}`} d={`M${x + s * (35 + k * 8)} ${y - 14 - q * 40} q4 -6 0 -12 q-4 -6 0 -12`} stroke="#7fb4d0" strokeWidth="2" fill="none" opacity={1 - q} />; }))}
      {bag && <>
        <path d="M200 340 C170 200 200 40 330 35 C460 40 490 200 460 340" fill="rgba(255,255,255,.28)" stroke="#9aa8b0" strokeWidth="2" strokeDasharray="6 4" />
        {Array.from({ length: Math.round(mist) }, (_, i) => <circle key={i} cx={215 + ((i * 71) % 240)} cy={60 + ((i * 47) % 250)} r="4" fill="#bfe0f0" stroke="#7fb4d0" />)}
        <path d="M560 340 C545 260 560 150 600 145 C640 150 655 260 640 340" fill="rgba(255,255,255,.28)" stroke="#9aa8b0" strokeWidth="2" strokeDasharray="6 4" />
        <rect x="596" y="190" width="8" height="140" fill="#8a6a45" />
        <text x="600" y="135" textAnchor="middle" className="lp-small">stick: no drops</text>
        <text x="330" y="28" textAnchor="middle" className="lp-small">water drops inside bag</text>
      </>}
      <text x="312" y="318" textAnchor="end" className="lp-small lp-halo lp-blue">xylem: water ↑</text>
      <text x="350" y="318" className="lp-small lp-halo lp-warm">phloem: food {phloem.direction === 'up' ? '↑' : phloem.direction === 'down' ? '↓' : '■'}</text>
      <rect x="660" y="190" width="165" height="132" rx="10" fill="#fffefa" opacity=".92" />
      <text x="670" y="210" className="lp-small lp-strong">Water pulled up by</text>
      {[['Transpiration', flow.transpirationPull, '#287f88'], ['Root pressure', flow.rootPressure, '#56856b']].map(([n, v, c], i) => <g key={n}>
        <text x="670" y={236 + i * 40} className="lp-small">{n}</text>
        <rect x="670" y={242 + i * 40} width="145" height="12" rx="3" fill="#e3e0d6" />
        <rect x="670" y={242 + i * 40} width={1.8 * v} height="12" rx="3" fill={c} />
      </g>)}
      <text x="670" y="314" className="lp-tiny">main: {flow.total === 0 ? 'no water to move' : flow.driver}</text>
    </Diagram>
    <div className="circuit-parts lp-actions">
      <Choice value="summer" current={season} onPick={setSeason}>Summer: leaves → roots, fruits</Choice>
      <Choice value="spring" current={season} onPick={setSeason}>Spring: stores → buds</Choice>
      <Toggle on={atp} onClick={() => setAtp((v) => !v)}>{atp ? 'ATP energy on' : 'ATP energy off'}</Toggle>
      <Toggle on={bag} onClick={() => { setBag((v) => !v); setMist(0); }}>{bag ? 'Plastic bags on' : 'Cover with plastic bags (Activity 5.8)'}</Toggle>
    </div>
    <div className="optics-controls">
      <RangeControl label="Light (day ↔ night)" value={light} unit="%" min={0} max={100} onChange={setLight} display={light > 5 ? `day ${light} %` : 'night'} />
      <RangeControl label="Air humidity" value={humidity} unit="%" min={0} max={100} onChange={setHumidity} />
      <RangeControl label="Water in soil" value={soil} unit="%" min={0} max={100} onChange={setSoil} />
    </div>
    <div className="optics-results">
      <Result label="Water movement" value={`${flow.total} (relative)`} />
      <Result label="Main driving force" value={flow.total === 0 ? 'none' : flow.driver} />
      <Result label="Phloem" value={phloem.moving ? `${phloem.from} → ${phloem.to}` : 'stopped'} />
    </div>
    <p className="optics-explanation">{!atp ? 'Translocation in phloem uses energy: sucrose is loaded into the phloem using ATP. Without ATP the food stops moving, even though water still rises in the xylem.' : light <= 5 ? 'At night the stomata close, so transpiration stops. Root pressure is then the main force pushing water up.' : 'Evaporation of water from the leaves (transpiration) creates a suction that pulls water up the xylem from the roots. Dry air increases it.'}</p>
  </>;
}

// ---------- 5.5.1 nephron ----------

const TUBULE_POINTS = [[207, 130], [240, 110], [262, 150], [285, 110], [308, 150], [330, 120], [360, 140], [375, 200], [380, 330], [405, 352], [430, 330], [432, 160], [455, 130], [478, 165], [500, 125], [525, 160], [560, 135], [610, 135], [610, 360]];
const TUBULE = polyline(TUBULE_POINTS);
/** Peritubular capillary: runs beside the tubule (offset along the normal) so reabsorbed substances visibly enter blood. */
const CAPILLARY_D = (() => {
  const pts = [0, 6, 7, 8, 9, 10, 11, 12, 16].map((i) => TUBULE_POINTS[i]);
  const off = pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    return [x - ((by - ay) / len) * 45, y + ((bx - ax) / len) * 45];
  });
  return `M140 142 L100 150 L100 ${off[0][1]} L${off.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L')} L585 95`;
})();
const KINDS = [
  { kind: 'water', color: '#3f7fb5', n: 14 },
  { kind: 'glucose', color: '#e2b23a', n: 4, at: [0.06, 0.2] },
  { kind: 'amino acids', color: '#6fa25a', n: 3, at: [0.08, 0.22] },
  { kind: 'salts', color: '#8f7bb5', n: 4, at: [0.25, 0.7] },
  { kind: 'urea', color: '#7a5a3a', n: 4 },
];

function NephronMode({ t, reduced }) {
  const [intake, setIntake] = useState(2.5);
  const [dialysis, setDialysis] = useState(false);
  const [bladder, setBladder] = useState(0.2);
  const [dialysisStart, setDialysisStart] = useState(0);
  const out = kidneyOutput({ waterIntake: intake });
  useTick(t, (dt) => { if (!dialysis) setBladder((b) => Math.min(1, b + out.urine * dt * 0.02)); });
  const keepWater = out.urine / 2.6;
  const particles = [];
  let idx = 0;
  for (const k of KINDS) {
    for (let i = 0; i < k.n; i += 1) {
      const id = idx; idx += 1;
      const s = reduced ? frac(id * 0.137) : frac(t * 0.07 + id * 0.137);
      let reabsorbAt = null;
      if (k.kind === 'water' && i / k.n >= keepWater) reabsorbAt = 0.08 + ((i * 0.13) % 0.75);
      if (k.at) reabsorbAt = k.kind === 'salts' && i % 2 ? null : k.at[0] + (i / k.n) * (k.at[1] - k.at[0]);
      let x; let y; let op = 1;
      if (reabsorbAt !== null && s > reabsorbAt) {
        const p = TUBULE.at(reabsorbAt);
        const d = Math.min(1, (s - reabsorbAt) * 12);
        x = p.x + p.nx * 42 * d; y = p.y + p.ny * 42 * d; op = 1 - d * 0.85;
      } else { const p = TUBULE.at(s); x = p.x; y = p.y; }
      particles.push(<circle key={id} cx={x} cy={y} r={k.kind === 'urea' ? 5 : 4} fill={k.color} opacity={op} />);
    }
  }
  const urineColour = out.concentration === 'concentrated' ? '#d9a62e' : out.concentration === 'dilute' ? '#f3e7a6' : '#e8cc62';
  const passes = reduced ? 3 : Math.floor((t - dialysisStart) / 3);
  const ureaLeft = dialysisPass({ urea: 100, passes });
  const label = dialysis
    ? `Artificial kidney. Blood flows through tubes in dialysing fluid. Urea diffuses out; there is no reabsorption. Urea left in blood: ${ureaLeft}%.`
    : `Nephron with water intake ${intake} litres a day. About ${out.filtrate} litres of filtrate a day; ${out.reabsorbedPercent}% is reabsorbed; urine about ${out.urine} litres a day, ${out.concentration}. Bladder ${Math.round(bladder * 100)}% full.`;
  return <>
    <Diagram label={label}>
      {!dialysis ? <>
        <path d="M30 118 L150 120" stroke="#b5413a" strokeWidth="12" strokeLinecap="round" />
        <path d={CAPILLARY_D} stroke="#c46a64" strokeWidth="6" fill="none" strokeLinejoin="round" opacity=".75" markerEnd="url(#lp-arrow)" />
        <text x="22" y="106" className="lp-small">blood in</text>
        <text x="590" y="90" className="lp-small">blood out</text>
        <text x="110" y="300" className="lp-small">capillary takes back</text>
        <text x="110" y="318" className="lp-small">useful substances</text>
        <path d="M150 86 A46 46 0 1 1 150 174" fill="#e6efe6" stroke="#56856b" strokeWidth="10" />
        {[[160, 118], [175, 135], [150, 140], [170, 108], [185, 122]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="13" fill="none" stroke="#b5413a" strokeWidth="5" />)}
        <text x="110" y="62" className="lp-small">Bowman's capsule</text>
        <text x="115" y="210" className="lp-small">glomerulus</text>
        <path d={TUBULE.d} fill="none" stroke="#9fc3a8" strokeWidth="14" strokeLinejoin="round" strokeLinecap="round" />
        {Array.from({ length: 4 }, (_, i) => { const q = reduced ? i / 4 : frac(t * 0.3 + i / 4); return <g key={i}><circle cx={30 + q * 110} cy={118} r="5" fill="#8d2f29" /><circle cx={150 - q * 70} cy={142 + q * 8} r="5" fill="#8d2f29" /></g>; })}
        {particles}
        <text x="250" y="95" className="lp-small">tubule: selective reabsorption</text>
        <text x="620" y="200" className="lp-small">collecting duct</text>
        <path d="M610 360 Q640 395 700 370" stroke="#c9b25a" strokeWidth="8" fill="none" />
        <path d="M700 300 Q700 400 760 400 Q820 400 820 300 Q820 250 760 250 Q700 250 700 300Z" fill="#fffefa" stroke="#7f8a90" strokeWidth="2" />
        <clipPath id="lp-bladder"><path d="M700 300 Q700 400 760 400 Q820 400 820 300 Q820 250 760 250 Q700 250 700 300Z" /></clipPath>
        <rect x="700" y={400 - 150 * bladder} width="120" height={150 * bladder} fill={urineColour} clipPath="url(#lp-bladder)" />
        <text x="760" y="240" textAnchor="middle" className="lp-small">urinary bladder</text>
        <text x="620" y="400" className="lp-tiny">ureter</text>
        {KINDS.map((k, i) => <g key={k.kind}><circle cx={660} cy={40 + i * 22} r="5" fill={k.color} /><text x={672} y={45 + i * 22} className="lp-small">{k.kind}</text></g>)}
        <circle cx="660" cy="150" r="5" fill="#8d2f29" /><text x="672" y="155" className="lp-small">blood cells, protein</text>
      </> : <>
        <rect x="250" y="90" width="360" height="230" rx="16" fill="#dcecf3" stroke="#7fa6b8" strokeWidth="2" />
        <text x="430" y="80" textAnchor="middle" className="lp-small">tank of dialysing fluid (no nitrogenous waste)</text>
        <path d="M60 200 L250 200 C290 120 330 280 370 200 C410 120 450 280 490 200 C530 120 570 280 610 200 L780 200" stroke="#c46a64" strokeWidth="14" fill="none" opacity=".75" />
        <path d="M60 200 L250 200 C290 120 330 280 370 200 C410 120 450 280 490 200 C530 120 570 280 610 200 L780 200" stroke="#fffefa" strokeWidth="3" strokeDasharray="4 6" fill="none" />
        <text x="60" y="185" className="lp-small">blood from patient</text>
        <text x="650" y="185" className="lp-small">purified blood back</text>
        {Array.from({ length: 10 }, (_, i) => { const q = reduced ? i / 10 : frac(t * 0.12 + i / 10); const x = 60 + q * 720; const inside = x > 250 && x < 610; const drift = inside ? Math.min(1, (x - 250) / 360) : x >= 610 ? 1 : 0; return <g key={i}><circle cx={x} cy={200} r="4" fill="#e2b23a" />{i < 6 && <circle cx={x + 8} cy={200 + (i % 2 ? -1 : 1) * 60 * drift} r="5" fill="#7a5a3a" opacity={x >= 610 ? 0.15 : 1} />}</g>; })}
        {Array.from({ length: Math.min(24, passes * 3) }, (_, i) => <circle key={i} cx={270 + ((i * 53) % 320)} cy={i % 2 ? 110 + ((i * 7) % 30) : 280 + ((i * 11) % 30)} r="5" fill="#7a5a3a" opacity=".7" />)}
        <circle cx="300" cy="360" r="5" fill="#7a5a3a" /><text x="312" y="365" className="lp-small">urea diffuses out</text>
        <circle cx="490" cy="360" r="5" fill="#e2b23a" /><text x="502" y="365" className="lp-small">glucose stays in blood</text>
      </>}
    </Diagram>
    <div className="circuit-parts lp-actions">
      <Toggle on={dialysis} onClick={() => { setDialysis((v) => !v); setDialysisStart(t); }}>{dialysis ? 'Artificial kidney (dialysis)' : 'Switch to artificial kidney'}</Toggle>
      {!dialysis && <button type="button" onClick={() => setBladder(0)}>Empty bladder (urethra)</button>}
    </div>
    {!dialysis && <div className="optics-controls">
      <RangeControl label="Water you drink" value={intake} min={0.5} max={5} step={0.5} onChange={setIntake} display={`${intake} L / day`} />
    </div>}
    <div className="optics-results">
      {dialysis ? <>
        <Result label="Passes through tank" value={passes} />
        <Result label="Urea left in blood" value={`${ureaLeft}%`} />
        <Result label="Reabsorption" value="none" />
      </> : <>
        <Result label="Filtrate made" value={`${out.filtrate} L / day`} />
        <Result label="Water reabsorbed" value={`${out.reabsorbedWater} L (${out.reabsorbedPercent}%)`} />
        <Result label="Urine" value={`${out.urine} L / day · ${out.concentration}`} />
      </>}
    </div>
    <p className="optics-explanation">{dialysis ? 'Blood passes through tubes with a semi-permeable lining. Nitrogenous wastes diffuse into the dialysing fluid, which has the same osmotic pressure as blood. Unlike a nephron, nothing is reabsorbed.' : `Blood is filtered in the glomerulus into Bowman's capsule. Glucose, amino acids, salts and most water are reabsorbed along the tubule; urea stays in the urine. ${intake >= 3.5 ? 'With extra water in the body, less water is reabsorbed and more dilute urine is made.' : intake <= 1 ? 'With little water, more is reabsorbed and urine is concentrated.' : ''}`}</p>
  </>;
}

// ---------- 5.5.2 plant excretion ----------

const OLD_LEAVES = [[230, 250, -1], [430, 245, 1], [215, 300, -1]];

function PlantExcretionMode({ t, reduced }) {
  const [route, setRoute] = useState('gases');
  const [light, setLight] = useState(80);
  const [falls, setFalls] = useState([]);
  const gas = plantGasExchange({ light });
  const info = PLANT_EXCRETION.find((r) => r.id === route);
  const shed = () => { if (falls.length < OLD_LEAVES.length) setFalls((f) => [...f, t]); };
  const hi = (id) => (route === id ? 'lp-focus' : '');
  const label = `Plant in ${light > 5 ? 'daylight' : 'the dark'}: ${gas.out} leaves through the stomata. ${falls.length} of ${OLD_LEAVES.length} old leaves with stored wastes have fallen. Route shown: ${info.label}.`;
  return <>
    <Diagram label={label}>
      <rect x="0" y="0" width="840" height="330" rx="18" fill={light > 5 ? '#eaf1f2' : '#3c4a63'} />
      <rect x="0" y="330" width="840" height="80" fill="#9c7a55" />
      <rect x="315" y="70" width="30" height="262" rx="8" fill="#7a5e40" className={hi('resins')} />
      <path d="M330 330 L295 385 M330 330 L365 390 M330 330 L330 400" stroke="#6d5236" strokeWidth="5" fill="none" />
      {[[250, 110, -1], [410, 100, 1], [240, 180, -1], [420, 170, 1]].map(([x, y, s], i) => <g key={i}><line x1="330" y1={y + 10} x2={x} y2={y} stroke="#5f7d45" strokeWidth="4" /><ellipse cx={x + s * 30} cy={y} rx="44" ry="18" fill="#5b9a4c" transform={`rotate(${s * -12} ${x + s * 30} ${y})`} className={i === 1 ? hi('gases') : ''} /></g>)}
      {OLD_LEAVES.map(([x, y, s], i) => {
        const start = falls[i];
        const fallen = start !== undefined;
        const q = fallen ? (reduced ? 1 : Math.min(1, (t - start) / 2.5)) : 0;
        const fx = x + s * 30 + (fallen ? Math.sin(q * 8) * 20 + s * 40 * q : 0);
        const fy = y + (fallen ? q * (345 - y) : 0);
        return <g key={i} className={hi('leaves')}>
          {!fallen && <line x1="330" y1={y + 10} x2={x} y2={y} stroke="#5f7d45" strokeWidth="4" />}
          <ellipse cx={fx} cy={fy} rx="40" ry="16" fill="#d8b64a" transform={`rotate(${s * -12 + q * 70} ${fx} ${fy})`} />
          {[-16, 0, 16].map((dx) => <circle key={dx} cx={fx + dx} cy={fy} r="3.5" fill="#7a5a3a" />)}
        </g>;
      })}
      {route === 'gases' && Array.from({ length: 6 }, (_, i) => { const q = reduced ? 0.5 : frac(t * 0.5 + i / 6); const [x, y] = [[440, 100], [210, 110], [460, 170]][i % 3]; return <text key={i} x={x + (x > 330 ? 1 : -1) * q * 60} y={y - q * 50} textAnchor="middle" className={`lp-small ${gas.out === 'oxygen' ? 'lp-teal' : 'lp-warm'}`} opacity={1 - q}>{gas.out === 'oxygen' ? 'O₂' : 'CO₂'}</text>; })}
      {route === 'water' && Array.from({ length: 6 }, (_, i) => { const q = reduced ? 0.5 : frac(t * 0.5 + i / 6); const [x, y] = [[440, 100], [210, 110], [460, 170]][i % 3]; return <path key={i} d={`M${x} ${y - 14 - q * 40} q4 -6 0 -12 q-4 -6 0 -12`} stroke="#7fb4d0" strokeWidth="2" fill="none" opacity={light > 5 ? 1 - q : 0.15} />; })}
      {route === 'soil' && Array.from({ length: 8 }, (_, i) => { const q = reduced ? 0.6 : frac(t * 0.4 + i / 8); const a = -0.3 + (i / 8) * 3.7; return <circle key={i} cx={330 + Math.cos(a) * (20 + q * 120)} cy={370 + Math.sin(a) * 18 * q} r="4" fill="#3b2b1c" opacity={1 - q * 0.7} />; })}
      {/* insets */}
      <g className={hi('resins')}>
        <circle cx="690" cy="105" r="70" fill="#c9a16b" stroke="#7a5e40" strokeWidth="3" />
        {[55, 40, 25].map((r) => <circle key={r} cx="690" cy="105" r={r} fill="none" stroke="#9b7a4c" strokeWidth="2" />)}
        <circle cx="690" cy="105" r="22" fill="#8a6a3a" />
        {[[682, 98], [698, 112], [690, 92], [678, 115]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={route === 'resins' ? '#e8a020' : '#c98d1d'} />)}
        <text x="690" y="196" textAnchor="middle" className="lp-small lp-halo">old xylem: resins, gums</text>
      </g>
      <g className={hi('vacuoles')}>
        <rect x="620" y="208" width="140" height="88" rx="10" fill="#e3efd9" stroke="#56856b" strokeWidth="2" />
        <rect x="645" y="221" width="90" height="62" rx="20" fill="#f6f4ed" stroke="#8aa38f" />
        {[[668, 244], [690, 258], [712, 242], [680, 268]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 6}l6 6l-6 6l-6 -6z`} fill="#7a5a3a" />)}
        <text x="690" y="316" textAnchor="middle" className="lp-small lp-halo">vacuole stores wastes</text>
      </g>
      <text x="20" y="30" className={`lp-label ${light > 5 ? '' : 'lp-light'}`}>{light > 5 ? 'Day: oxygen leaves the leaves' : 'Night: carbon dioxide leaves'}</text>
      <text x="20" y="398" className="lp-small lp-light">{info.detail}</text>
    </Diagram>
    <div className="circuit-parts lp-actions">
      {PLANT_EXCRETION.map((r) => <Choice key={r.id} value={r.id} current={route} onPick={setRoute}>{r.label}</Choice>)}
      <button type="button" className="lp-go" onClick={shed} disabled={falls.length >= OLD_LEAVES.length}>{falls.length >= OLD_LEAVES.length ? 'All old leaves fallen' : 'Let an old leaf fall'}</button>
    </div>
    <div className="optics-controls">
      <RangeControl label="Light (day ↔ night)" value={light} unit="%" min={0} max={100} onChange={setLight} display={light > 5 ? `day ${light} %` : 'night'} />
    </div>
    <div className="optics-results">
      <Result label="Gas leaving leaves" value={gas.out} />
      <Result label="Old leaves fallen" value={`${falls.length} of ${OLD_LEAVES.length}`} />
      <Result label="Route" value={info.label} />
    </div>
    <p className="optics-explanation">Plants have no excretory organs. Oxygen from photosynthesis is itself a waste. Other wastes are stored in vacuoles, in leaves that fall, or as resins and gums; some go into the soil.</p>
  </>;
}

// ---------- checks ----------

function checkFor(mode) {
  const c = (question, choices, answer, explanation) => ({ question, choices: choices.map(([value, label]) => ({ value, label })), answer, explanation });
  switch (mode) {
    case 'diffusion': return c('Make the body 7 cells across with no blood vessels. Which cells get no oxygen?', [['inner', 'The inner cells, far from the surface'], ['outer', 'The cells on the surface'], ['none', 'Every cell gets enough oxygen']], 'inner', 'Diffusion reaches only cells near the surface. Inner cells need a transport system to bring oxygen and food.');
    case 'photosynthesis': return c('Destarch a variegated leaf, give it sunlight, then do the iodine test. Which part turns blue-black?', [['green', 'Only the green part'], ['pale', 'Only the non-green part'], ['all', 'The whole leaf']], 'green', 'Only the green part has chlorophyll, so only it made starch. Chlorophyll is essential for photosynthesis.');
    case 'heterotrophic': return c('How does Amoeba take in a food particle?', [['pseudo', 'Pseudopodia fuse around it to form a food vacuole'], ['cilia', 'Cilia sweep it to one fixed spot'], ['outside', 'It digests the food outside the cell first']], 'pseudo', 'Temporary finger-like extensions fuse over the food, forming a food vacuole where it is digested.');
    case 'digestion': return c('Move the food to the small intestine. What does bile do there?', [['emulsify', 'Breaks fat into small globules and makes the food alkaline'], ['protein', 'Digests protein into amino acids'], ['acid', 'Makes the medium acidic for pepsin']], 'emulsify', 'Bile salts emulsify fat so lipase can act faster, and bile makes the acidic food alkaline for pancreatic enzymes.');
    case 'respiration': return c('Raise the oxygen for a muscle cell. Where does pyruvate now break down, and what is released?', [['mito', 'In mitochondria: CO₂, water and much more energy'], ['cyto', 'In cytoplasm: lactic acid and more energy'], ['yeast', 'In cytoplasm: ethanol and CO₂']], 'mito', 'With oxygen, pyruvate breaks down in mitochondria into carbon dioxide and water, releasing much more energy than anaerobic pathways.');
    case 'heart': return c('Follow one blood cell. How many times does it pass through the human heart in one round of the body?', [['two', 'Twice: double circulation'], ['one', 'Once, like in fish'], ['four', 'Four times, once per chamber']], 'two', 'Blood goes body → right side → lungs → left side → body, so it passes through the heart twice in each round.');
    case 'plant-transport': return c('Switch to night. What mainly pushes water up the xylem now?', [['root', 'Root pressure'], ['transpiration', 'Transpiration pull'], ['phloem', 'ATP in the phloem']], 'root', 'At night the stomata close and transpiration stops; root pressure is more important then.');
    case 'nephron': return c('Increase the water you drink. What happens to the urine?', [['more', 'More, dilute urine, because less water is reabsorbed'], ['less', 'Less urine, because more water is reabsorbed'], ['same', 'No change; filtration decides everything']], 'more', 'The amount of water reabsorbed depends on how much excess water there is in the body.');
    default: return c('Which of these is a way plants get rid of wastes?', [['leaves', 'Storing wastes in old leaves that fall off'], ['kidney', 'Filtering them in nephrons'], ['sweat', 'Sweating them out through the bark']], 'leaves', 'Plants store wastes in vacuoles, in leaves that fall, or as resins and gums in old xylem; some go into the soil.');
  }
}
