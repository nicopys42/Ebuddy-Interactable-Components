import React, { useEffect, useMemo, useRef, useState } from 'react';
import '../physics/OpticsLabs.css';
import './ReproductionLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import {
  TOPIC_MODE, makeRng, makeStrand, buildLineage, lineageSummary, DRASTIC_CHANGES,
  makeBacteria, surviveHeat, regrow, ASEXUAL_ORGANISMS, plasmodiumNuclei, addCut, evenCuts, regenerationPieces,
  sporeGerminates, gameteChromosomes, zygoteChromosomes, chromosomesAfterGenerations, makeGamete,
  FLOWER_PARTS, FLOWER_TYPES, pollinationPossible, MALE_PARTS, FEMALE_PARTS, FEMALE_STAGES, stageAt,
  cycleState, nextCycleStarts, CYCLE_DAYS, EGG_RELEASE_DAY, CONTRACEPTIVES, contraceptive, fertilisationPossible, STDS,
  bodyGrowthRate, reproductiveMaturity, PUBERTY_CHANGES,
} from './reproductionModel.js';

const INK = '#29343b';
const MUTED = '#667078';
const GREEN = '#56856b';
const DKGREEN = '#385f4b';
const WARM = '#bd752b';
const TEAL = '#287f88';
const PAPER = '#fffefa';
const ROSE = '#c98b80';
const BASE_COLOR = { A: '#287f88', T: '#bd752b', G: '#56856b', C: '#8a6a9a' };

const HEADINGS = {
  dna: ['Copying DNA, generation after generation', 'Divide the cell, then raise copying errors and watch small changes build up.', 'DNA copy + cell apparatus → 2 cells'],
  variation: ['Variation and a warming pond', 'Set the variation, heat the water, then let the survivors divide.', 'Variation → some survive a changed niche'],
  asexual: ['One parent, new individuals', 'Pick an organism and play its time-lapse.', 'Asexual: one parent → new individuals'],
  fission: ['Fission in single-celled organisms', 'Pick an organism, play the division, and change the plane in Amoeba.', 'Binary: 1 → 2 · Multiple: 1 → many'],
  fragmentation: ['Spirogyra breaks into fragments', 'Choose how many fragments, then play.', 'Filament → fragments → new filaments'],
  regeneration: ['Cut a Planaria and watch each piece', 'Click the worm to cut it (or use Add a cut), then play.', 'n cuts → n + 1 pieces → n + 1 organisms'],
  budding: ['Budding', 'Play the time-lapse and watch the bud grow and detach.', 'Outgrowth → tiny individual → detaches'],
  vegetative: ['Vegetative propagation', 'Pick a plant method and play.', 'Root, stem or leaf → new plant'],
  spores: ['Spore formation in Rhizopus', 'Choose where the spores land, then play.', 'Sporangium → spores → new mould'],
  gametes: ['Gametes carry half the chromosomes', 'Make gametes, fertilise, then turn meiosis off and compare.', '2n → n + n → 2n'],
  flower: ['From flower to seed', 'Step through the stages. Click any flower part to identify it.', 'Pollination → fertilisation → seed and fruit'],
  puberty: ['Puberty: growth slows, reproductive tissue matures', 'Move the age slider and change the timing.', 'Puberty = sexual maturation'],
  male: ['Male reproductive system', 'Click an organ, then play to follow the sperms.', 'Testis → vas deferens → urethra'],
  female: ['Female reproductive system', 'Click an organ, then play from egg release to placenta.', 'Egg + sperm (oviduct) → zygote → embryo'],
  cycle: ['When the egg is not fertilised', 'Drag the dial or the day slider. Toggle fertilisation.', 'No fertilisation → lining breaks down → menstruation'],
  health: ['Contraception and reproductive health', 'Choose a method and see where it stops sperm and egg meeting.', 'Barrier · Hormonal · Device in uterus · Surgical'],
};

/* ------------------------------------------------------------------ */

export default function ReproductionLab({ topicId, onSimulationActivity }) {
  const mode = TOPIC_MODE[topicId] || 'dna';
  const [title, line, formula] = HEADINGS[mode];
  const Mode = MODE_COMPONENT[mode];
  return (
    <section className="optics-lab repro-lab" aria-label={title}>
      <div className="optics-lab-heading">
        <div><span className="optics-eyebrow">CLASS 10 · HOW DO ORGANISMS REPRODUCE?</span><h2>{title}</h2><p>{line}</p></div>
        <span className="optics-formula">{formula}</span>
      </div>
      <Mode mode={mode} />
      <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...checkFor(mode)} />
    </section>
  );
}

/* ---------------- shared helpers ---------------- */

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function usePlayback(duration = 7000) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const tRef = useRef(0);
  tRef.current = t;
  useEffect(() => {
    if (!playing) return undefined;
    if (prefersReducedMotion()) { setT(100); setPlaying(false); return undefined; }
    let raf;
    let last = performance.now();
    const step = (now) => {
      const next = Math.min(100, tRef.current + ((now - last) / duration) * 100);
      last = now;
      tRef.current = next;
      setT(next);
      if (next >= 100) { setPlaying(false); return; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, duration]);
  return {
    t,
    playing,
    play() { if (tRef.current >= 100) { tRef.current = 0; setT(0); } setPlaying((p) => !p); },
    scrub(v) { setPlaying(false); setT(v); },
    reset() { setPlaying(false); setT(0); },
    end() { setPlaying(false); setT(100); },
  };
}

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, f) => a + (b - a) * f;

function pathLengths(points) {
  const acc = [0];
  for (let i = 1; i < points.length; i += 1) acc.push(acc[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return acc;
}
function pointAlong(points, f) {
  const acc = pathLengths(points);
  const target = clamp(f) * acc[acc.length - 1];
  for (let i = 1; i < points.length; i += 1) {
    if (acc[i] >= target) {
      const k = (target - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
      return [lerp(points[i - 1][0], points[i][0], k), lerp(points[i - 1][1], points[i][1], k)];
    }
  }
  return points[points.length - 1];
}
function fractionAt(points, index) {
  const acc = pathLengths(points);
  return acc[index] / acc[acc.length - 1];
}
const poly = (points) => points.map((p) => p.join(',')).join(' ');

function smoothClosed(pts) {
  const n = pts.length;
  const f = (v) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[(i - 1 + n) % n]; const p1 = pts[i]; const p2 = pts[(i + 1) % n]; const p3 = pts[(i + 2) % n];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}
function blobPath(cx, cy, r, seed = 0, wobble = 0.1) {
  const pts = [];
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const rr = r * (1 + wobble * Math.sin(a * 3 + seed) + wobble * 0.6 * Math.cos(a * 5 + seed * 2));
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return smoothClosed(pts);
}

function svgPoint(event) {
  const svg = event.currentTarget.ownerSVGElement || event.currentTarget;
  const ctm = svg.getScreenCTM?.();
  if (!ctm) return { x: 0, y: 0 };
  const pt = svg.createSVGPoint();
  pt.x = event.clientX; pt.y = event.clientY;
  return pt.matrixTransform(ctm.inverse());
}

function Diagram({ label, children }) {
  return <div className="optics-diagram-wrap repro-diagram"><svg viewBox="0 0 840 410" role="img" aria-label={label}>
    <rect width="840" height="410" rx="18" fill="#f0eee5" />
    <defs>
      <marker id="repro-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill={MUTED} /></marker>
      <marker id="repro-arrow-warm" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill={WARM} /></marker>
    </defs>
    {children}
  </svg></div>;
}

function Range({ label, value, display, min, max, step = 1, onChange }) {
  return <label>{label}<output>{display ?? value}</output><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}
function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }
function Toggle({ on, onClick, children, disabled }) {
  return <button type="button" className={on ? 'active' : ''} aria-pressed={on} onClick={onClick} disabled={disabled}>{children}</button>;
}
function PlayButton({ pb }) {
  return <button type="button" className="repro-play" onClick={pb.play} aria-pressed={pb.playing}>{pb.playing ? '❚❚ Pause' : pb.t >= 100 ? '↺ Replay' : '▶ Play'}</button>;
}
function TimeRange({ pb, label = 'Time-lapse' }) {
  return <Range label={label} value={Math.round(pb.t)} display={`${Math.round(pb.t)}%`} min={0} max={100} onChange={pb.scrub} />;
}
function Leader({ x, y, tx, ty, text, anchor = 'start', muted }) {
  return <g className="repro-leader"><line x1={x} y1={y} x2={tx} y2={ty} stroke={MUTED} strokeWidth="1.2" /><text x={x + (anchor === 'end' ? -5 : anchor === 'middle' ? 0 : 5)} y={y + 5} textAnchor={anchor} className={`lab-label${muted ? ' muted' : ''}`}>{text}</text></g>;
}
function Caption({ children, y = 396 }) { return <text x="420" y={y} textAnchor="middle" className="lab-label repro-caption">{children}</text>; }

/* ================= 7.1 DNA copying ================= */

const ORIGINAL_DNA = makeStrand(10, 7);

function DnaMode() {
  const [errorPct, setErrorPct] = useState(5);
  const [generations, setGenerations] = useState(1);
  const [seed, setSeed] = useState(1);
  const levels = useMemo(() => buildLineage({ original: ORIGINAL_DNA, generations, errorRate: errorPct / 100, seed }), [generations, errorPct, seed]);
  const summary = lineageSummary(levels);
  const possible = 2 ** generations;

  return <>
    <Diagram label={`DNA lineage after ${generations} divisions with ${errorPct} copying errors per 100 bases: ${summary.living} living cells, ${summary.died} died, most changed living copy differs at ${summary.mostChanged} bases.`}>
      {levels.map((row, g) => {
        const y = 34 + g * 84;
        const slot = 840 / row.length;
        const w = Math.min(22, (slot - 16) / 10);
        return <g key={`${g}-${seed}`} className={g === generations ? 'repro-fade' : undefined}>
          <text x="10" y={y - 9} className="lab-label muted">{g === 0 ? 'Parent cell' : `Generation ${g}`}</text>
          {row.map((cell, i) => {
            const cx = slot * (i + 0.5);
            const parent = g > 0 ? levels[g - 1][Math.floor(i / 2)] : null;
            if (!cell || (g > 0 && !parent?.alive)) return null;
            const parentX = g > 0 ? (840 / levels[g - 1].length) * (Math.floor(i / 2) + 0.5) : cx;
            const link = g > 0 ? <line x1={parentX} y1={y - 50} x2={cx} y2={y} stroke="#b5b0a3" strokeWidth="1.5" /> : null;
            const x0 = cx - 5 * w;
            return <g key={i} opacity={cell.alive ? 1 : 0.55}>
              {link}
              <rect x={x0 - 6} y={y} width={10 * w + 12} height={w + 12} rx="8" fill={cell.alive ? '#e6eee3' : '#dcd9d0'} stroke={cell.alive ? GREEN : '#9a978d'} strokeWidth="1.5" />
              {cell.strand.map((b, k) => {
                const changed = parent && parent.strand[k] !== b;
                return <g key={k}>
                  <rect x={x0 + k * w} y={y + 6} width={w - 1} height={w} fill={cell.alive ? BASE_COLOR[b] : '#a9a69c'} stroke={changed ? WARM : 'none'} strokeWidth={changed ? 3 : 0} />
                  {w >= 18 && <text x={x0 + k * w + (w - 1) / 2} y={y + 6 + w / 2 + 5} textAnchor="middle" className="repro-base">{b}</text>}
                </g>;
              })}
              {!cell.alive && <path d={`M${cx - 16} ${y + 2}l32 ${w + 8}M${cx + 16} ${y + 2}l-32 ${w + 8}`} stroke="#8d5148" strokeWidth="3" />}
            </g>;
          })}
        </g>;
      })}
      <g transform="translate(14 372)">
        {Object.entries(BASE_COLOR).map(([b, c], i) => <g key={b} transform={`translate(${i * 44} 0)`}><rect width="16" height="16" fill={c} /><text x="21" y="13" className="lab-label">{b}</text></g>)}
        <rect x="190" y="0" width="16" height="16" fill="#e6eee3" stroke={WARM} strokeWidth="3" /><text x="212" y="13" className="lab-label muted">changed in this copy</text>
        <path d="M400 0l16 16M416 0l-16 16" stroke="#8d5148" strokeWidth="3" /><text x="424" y="13" className="lab-label muted">{`${DRASTIC_CHANGES}+ changes: copy cannot work, cell dies`}</text>
      </g>
    </Diagram>
    <div className="circuit-parts repro-actions">
      <button type="button" onClick={() => setGenerations((g) => Math.min(3, g + 1))} disabled={generations >= 3}>Copy DNA and divide</button>
      <button type="button" onClick={() => setGenerations(0)}>Back to one cell</button>
      <button type="button" onClick={() => setSeed((s) => s + 1)}>Run the copying again</button>
    </div>
    <div className="optics-controls">
      <Range label="Copying errors" value={errorPct} display={`${errorPct} per 100 bases`} min={0} max={25} onChange={setErrorPct} />
      <Range label="Generations" value={generations} display={generations} min={0} max={3} onChange={setGenerations} />
    </div>
    <div className="optics-results">
      <Result label="Living cells" value={`${summary.living} of ${possible}`} />
      <Result label="Copies that died" value={summary.died} />
      <Result label="Exact copies of the parent" value={summary.identicalToOriginal} />
      <Result label="Most changed living copy" value={`${summary.mostChanged} bases`} />
    </div>
    <p className="optics-explanation">{errorPct === 0
      ? 'With perfect copying every cell is an exact copy. No biochemical reaction is absolutely reliable, so real DNA copies vary a little.'
      : summary.died > 0
        ? 'Some copies changed so much that they cannot work with the cell apparatus they inherit, so those cells die. The survivors are similar but subtly different.'
        : 'Each copy is made from a copy that already carries earlier changes, so small variations accumulate generation after generation.'}</p>
  </>;
}

/* ================= 7.1.1 Variation ================= */

function bacteriumColor(tol) {
  const f = clamp((tol - 25) / 10);
  const a = [40, 127, 136]; const b = [189, 117, 43];
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], f))).join(',')})`;
}

function VariationMode() {
  const [variation, setVariation] = useState(2);
  const [temperature, setTemperature] = useState(28);
  const [population, setPopulation] = useState(null);
  const [round, setRound] = useState(1);
  const base = useMemo(() => makeBacteria({ variation }), [variation]);
  const tolerances = population || base;
  const alive = surviveHeat(tolerances, temperature);
  const survivors = alive.filter(Boolean).length;
  const bins = {};
  return <>
    <Diagram label={`Pond at ${temperature} degrees Celsius. ${survivors} of ${tolerances.length} bacteria survive. Variation in heat tolerance plus or minus ${variation} degrees.`}>
      <rect x="28" y="44" width="540" height="320" rx="10" fill="#dcebea" stroke="#9fbfbd" strokeWidth="2" />
      <text x="40" y="34" className="lab-label">Bacteria in temperate water · round {round}</text>
      {tolerances.map((tol, i) => {
        const col = i % 8; const row = Math.floor(i / 8);
        const x = 66 + col * 65 + ((i * 37) % 17) - 8;
        const y = 82 + row * 60 + ((i * 53) % 15) - 7;
        const rot = ((i * 47) % 120) - 60;
        return <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <g className={alive[i] ? 'repro-wiggle' : undefined} style={{ animationDelay: `${(i % 7) * -0.3}s` }}>
            <rect x="-17" y="-7" width="34" height="14" rx="7" fill={alive[i] ? bacteriumColor(tol) : '#c9c6bc'} stroke={alive[i] ? INK : '#9a978d'} strokeWidth="1" />
            {!alive[i] && <path d="M-6 -6l12 12M6 -6l-12 12" stroke="#8d5148" strokeWidth="2" />}
          </g>
        </g>;
      })}
      {/* Heat tolerance scale and thermometer */}
      <text x="604" y="34" className="lab-label">Heat tolerance of each</text>
      {[24, 27, 30, 33, 36].map((v) => { const y = 340 - ((v - 24) / 12) * 280; return <g key={v}><line x1="652" y1={y} x2="662" y2={y} stroke={MUTED} /><text x="646" y={y + 5} textAnchor="end" className="lab-label muted">{v} °C</text></g>; })}
      <rect x="656" y="56" width="12" height="288" rx="6" fill={PAPER} stroke={MUTED} />
      <circle cx="662" cy="356" r="13" fill="#c0614f" />
      <rect x="659" y={340 - ((temperature - 24) / 12) * 280} width="6" height={((temperature - 24) / 12) * 280 + 6} fill="#c0614f" />
      {tolerances.map((tol, i) => {
        const key = Math.round(tol * 2) / 2;
        bins[key] = (bins[key] || 0) + 1;
        const y = 340 - ((clamp(tol, 24, 36) - 24) / 12) * 280;
        return <circle key={i} cx={672 + bins[key] * 9} cy={y} r="4" fill={alive[i] ? bacteriumColor(tol) : '#c9c6bc'} stroke={alive[i] ? 'none' : '#9a978d'} />;
      })}
      <line x1="640" y1={340 - ((temperature - 24) / 12) * 280} x2="830" y2={340 - ((temperature - 24) / 12) * 280} stroke="#c0614f" strokeWidth="2" strokeDasharray="6 4" />
      <text x="826" y={334 - ((temperature - 24) / 12) * 280} textAnchor="end" className="lab-label">Water {temperature} °C</text>
      <text x="604" y="392" className="lab-label muted">Dots above the line survive</text>
      {survivors === 0 && <text x="298" y="214" textAnchor="middle" className="lab-label repro-alert">Population wiped out</text>}
    </Diagram>
    <div className="circuit-parts repro-actions">
      <button type="button" disabled={survivors === 0 || survivors === tolerances.length} onClick={() => { setPopulation(regrow({ tolerances, temperature, seed: round + 4 })); setRound((r) => r + 1); }}>Let survivors divide</button>
      <button type="button" onClick={() => { setPopulation(null); setRound(1); setTemperature(28); }}>Fresh population</button>
    </div>
    <div className="optics-controls">
      <Range label="Variation in heat tolerance" value={variation} display={`± ${variation} °C`} min={0} max={5} step={0.5} onChange={(v) => { setVariation(v); setPopulation(null); setRound(1); }} />
      <Range label="Water temperature" value={temperature} display={`${temperature} °C`} min={24} max={36} onChange={setTemperature} />
    </div>
    <div className="optics-results">
      <Result label="Survivors" value={`${survivors} of ${tolerances.length}`} />
      <Result label="Most heat-tolerant" value={`${Math.max(...tolerances)} °C`} />
      <Result label="Outcome" value={survivors === 0 ? 'Wiped out' : survivors === tolerances.length ? 'All suited to the niche' : 'Variants survive and grow'} />
    </div>
    <p className="optics-explanation">{variation === 0
      ? 'With no variation every bacterium is the same, so if the water warms past their limit the whole population is wiped out.'
      : survivors > 0 && survivors < tolerances.length
        ? 'Most bacteria die, but the few heat-resistant variants survive and can grow further. Variation helps the species survive, not every individual.'
        : 'Raise the water temperature, as global warming might, and compare a varied population with a uniform one.'}</p>
  </>;
}

/* ================= 7.2 Asexual reproduction ================= */

const ASEXUAL_OPTIONS = {
  asexual: ['amoeba', 'plasmodium', 'spirogyra', 'planaria', 'hydra', 'bryophyllum', 'rhizopus'],
  fission: ['amoeba', 'leishmania', 'plasmodium'],
  fragmentation: ['spirogyra'],
  regeneration: ['planaria'],
  budding: ['hydra', 'yeast'],
  vegetative: ['bryophyllum', 'potato', 'tissue'],
  spores: ['rhizopus'],
};

function AsexualMode({ mode }) {
  const options = ASEXUAL_OPTIONS[mode];
  const [organism, setOrganism] = useState(options[0]);
  const pb = usePlayback(organism === 'tissue' ? 9000 : 7000);
  const [angle, setAngle] = useState(30);
  const [fragments, setFragments] = useState(3);
  const [buds, setBuds] = useState(1);
  const [cuts, setCuts] = useState([0.35, 0.68]);
  const [surface, setSurface] = useState('moist');
  const t = pb.t;
  const info = ASEXUAL_ORGANISMS[organism];
  const opts = { angle, fragments, buds, cuts, surface, canCut: t < 5, onCut: (x) => setCuts((c) => addCut(c, x)) };
  const view = VIEWS[organism];
  const stage = view.stage(t, opts);

  return <>
    {options.length > 1 && <div className="circuit-parts repro-picker" role="group" aria-label="Organism">
      {options.map((o) => <Toggle key={o} on={organism === o} onClick={() => { setOrganism(o); pb.reset(); }}>{ASEXUAL_ORGANISMS[o].name}{mode === 'asexual' ? ` · ${ASEXUAL_ORGANISMS[o].method}` : ''}</Toggle>)}
    </div>}
    <Diagram label={`${info.name}, ${info.method}. ${stage}. Time-lapse ${Math.round(t)} percent.`}>
      <text x="20" y="32" className="lab-label">{info.name}</text>
      <text x="20" y="52" className="lab-label muted">{info.method}</text>
      {view.draw(t, opts)}
      <Caption>{stage}</Caption>
    </Diagram>
    <div className="optics-controls">
      <div className="repro-play-cell"><PlayButton pb={pb} /></div>
      <TimeRange pb={pb} />
      {organism === 'amoeba' && <Range label="Plane of division" value={angle} display={`${angle}°`} min={0} max={170} step={10} onChange={setAngle} />}
      {organism === 'spirogyra' && <Range label="Fragments" value={fragments} min={2} max={4} onChange={(v) => { setFragments(v); pb.reset(); }} />}
      {organism === 'hydra' && <Range label="Buds on the parent" value={buds} min={1} max={2} onChange={setBuds} />}
      {organism === 'rhizopus' && <label>Spores land on<select value={surface} onChange={(e) => setSurface(e.target.value)}><option value="moist">Moist bread</option><option value="dry">Dry surface</option></select></label>}
      {organism === 'planaria' && <div className="circuit-parts repro-inline">
        <button type="button" onClick={() => { setCuts(evenCuts(Math.min(3, cuts.length + 1))); pb.reset(); }} disabled={cuts.length >= 3}>Add a cut</button>
        <button type="button" onClick={() => { setCuts([]); pb.reset(); }}>Clear cuts</button>
      </div>}
    </div>
    <div className="optics-results">
      <Result label="Method" value={info.method} />
      <Result label="Stage" value={stage} />
      {organism === 'planaria' && <Result label="Pieces → organisms" value={`${cuts.length + 1} → ${t >= 100 ? cuts.length + 1 : '…'}`} />}
      {(organism === 'amoeba' || organism === 'leishmania' || organism === 'plasmodium') && <Result label="Daughter cells" value={t >= 100 ? info.offspring : '…'} />}
      {organism === 'rhizopus' && <Result label="Spores grow?" value={t < 80 ? '…' : sporeGerminates(surface) ? 'Yes, new hyphae' : 'No, they wait'} />}
    </div>
    <p className="optics-explanation">{EXPLAIN_ASEXUAL[organism]}</p>
  </>;
}

const EXPLAIN_ASEXUAL = {
  amoeba: 'Amoeba splits into two equal halves. The splitting can take place in any plane: change the plane and play again.',
  leishmania: 'Leishmania (which causes kala-azar) has a whip-like structure at one end, so binary fission happens in a definite orientation to it.',
  plasmodium: 'The malarial parasite Plasmodium divides into many daughter cells at the same time. This is multiple fission.',
  spirogyra: 'Spirogyra is a simple filament of cells. On maturing it breaks into pieces, and each fragment grows into a new filament by cell division.',
  planaria: 'Each piece of Planaria grows the parts it lacks, because specialised cells multiply and develop into all the tissues. Regeneration is not the same as reproduction: organisms do not normally depend on being cut up.',
  hydra: 'In Hydra a bud forms as an outgrowth from repeated cell division at one specific site. It grows into a tiny individual and detaches when mature.',
  yeast: 'Yeast puts out small buds that separate and grow further, as in Activity 7.1.',
  bryophyllum: 'Buds made in the notches along the Bryophyllum leaf margin fall on the soil and develop into new plants. Layering and grafting use the same ability in sugarcane, roses and grapes.',
  potato: 'Activity 7.5: only the potato pieces with a notch (bud) give fresh green shoots and roots.',
  tissue: 'In tissue culture, cells from the growing tip divide into a callus, then hormones make plantlets. Many disease-free plants come from one parent.',
  rhizopus: 'Threads on bread are hyphae; they are not reproductive. The blobs on stalks are sporangia full of spores. Spores have thick walls and grow only when they reach a moist surface.',
};

/* ---- organism views ---- */

const VIEWS = {
  amoeba: {
    stage: (t) => (t < 35 ? 'Nucleus divides' : t < 85 ? 'Cytoplasm divides' : 'Two daughter amoebae'),
    draw(t, { angle }) {
      const p1 = seg(t, 0, 35); const p2 = seg(t, 35, 85); const p3 = seg(t, 85, 100);
      const r = 78 - 22 * p2; const d = 8 + 55 * p2 + 45 * p3;
      const blobs = [[-d, 1], [d, 4]];
      const rad = (angle * Math.PI) / 180;
      return <g>
        <g transform={`rotate(${angle} 420 205)`}>
          {blobs.map(([x, s]) => <path key={`s${s}`} d={blobPath(420 + x, 205, r, s)} fill="none" stroke={GREEN} strokeWidth="5" />)}
          {blobs.map(([x, s]) => <path key={`f${s}`} d={blobPath(420 + x, 205, r, s)} fill="#e3ecd9" />)}
          {[[-30, -20], [25, 30], [-15, 35], [35, -28]].map(([x, y], i) => <circle key={i} cx={420 + x * (r / 78) + (x < 0 ? -d : d)} cy={205 + y * (r / 78)} r="5" fill="#c7d6b5" />)}
          {p1 < 0.5
            ? <ellipse cx="420" cy="205" rx={16 + 30 * p1} ry={16 - 5 * p1} fill={DKGREEN} />
            : [-1, 1].map((s) => <circle key={s} cx={420 + s * Math.max(24 * p1, d)} cy="205" r="13" fill={DKGREEN} />)}
          {p3 < 1 && <line x1="420" y1="95" x2="420" y2="315" stroke={WARM} strokeWidth="2.5" strokeDasharray="8 6" />}
        </g>
        {p3 < 1 && <text x={420 + 135 * Math.sin(rad)} y={205 - 135 * Math.cos(rad)} textAnchor="middle" className="lab-label repro-warm">plane of division</text>}
        {t < 20 && <Leader x={600} y={300} tx={436} ty={212} text="Nucleus" />}
      </g>;
    },
  },
  leishmania: {
    stage: (t) => (t < 35 ? 'Nucleus and flagellum duplicate' : t < 85 ? 'Cell splits along its length' : 'Two daughter cells'),
    draw(t) {
      const p1 = seg(t, 0, 35); const p2 = seg(t, 35, 85); const p3 = seg(t, 85, 100);
      const dd = 3 + 48 * p2 + 26 * p3; const sy = 1 - 0.42 * p2;
      const cell = 'M-120 0 Q-60 -42 40 -36 Q110 -28 125 0 Q110 28 40 36 Q-60 42 -120 0Z';
      const ys = [-dd, dd];
      return <g>
        {ys.map((y, i) => <path key={`s${i}`} d={cell} transform={`translate(400 ${205 + y}) scale(1 ${sy})`} fill="none" stroke={GREEN} strokeWidth={5 / sy} />)}
        {ys.map((y, i) => <path key={`f${i}`} d={cell} transform={`translate(400 ${205 + y}) scale(1 ${sy})`} fill="#e3ecd9" />)}
        {ys.map((y, i) => (i === 0 || p1 > 0.5) && <path key={`fl${i}`} d="M125 0c18 -16 36 16 54 0s36 16 54 0" transform={`translate(400 ${205 + y + (p2 === 0 && i === 1 ? 8 : 0)})`} fill="none" stroke={DKGREEN} strokeWidth="3" />)}
        {p1 < 0.5
          ? <ellipse cx="385" cy="205" rx="17" ry={15 + 10 * p1} fill={DKGREEN} />
          : ys.map((y, i) => <circle key={`n${i}`} cx="385" cy={205 + Math.sign(y || (i ? 1 : -1)) * Math.max(14 * p1, Math.abs(y))} r="12" fill={DKGREEN} />)}
        {p3 < 1 && <line x1="250" y1="205" x2="590" y2="205" stroke={WARM} strokeWidth="2.5" strokeDasharray="8 6" />}
        {p3 < 1 && <text x="250" y="196" textAnchor="end" className="lab-label repro-warm">definite plane</text>}
        <Leader x={660} y={110} tx={600} ty={205 - dd} text="Whip-like flagellum" />
      </g>;
    },
  },
  plasmodium: {
    stage: (t) => (t < 68 ? `Nucleus divides again and again: ${plasmodiumNuclei(t)} nuclei` : t < 84 ? 'Cytoplasm gathers around each nucleus' : 'Many daughter cells released at once'),
    draw(t) {
      const n = plasmodiumNuclei(Math.min(t, 67.9));
      const p3 = seg(t, 68, 84); const p4 = seg(t, 84, 100);
      return <g>
        <circle cx="420" cy="200" r="112" fill="#efe3d3" stroke={WARM} strokeWidth="3" opacity={1 - p4} strokeDasharray={p4 > 0 ? '10 8' : undefined} />
        {Array.from({ length: n }, (_, i) => {
          const a = i * 2.39996; const rr = n === 1 ? 0 : 78 * Math.sqrt((i + 0.5) / n);
          const k = 1 + 0.9 * p4;
          const x = 420 + Math.cos(a) * rr * k; const y = 200 + Math.sin(a) * rr * k;
          return <g key={i}>{p3 > 0 && <circle cx={x} cy={y} r={20 * p3} fill="#e3ecd9" stroke={GREEN} strokeWidth="1.5" />}<circle cx={x} cy={y} r={n === 1 ? 16 : 8} fill={DKGREEN} /></g>;
        })}
        <text x="640" y="190" className="lab-label">Nuclei: {n}</text>
        <text x="640" y="214" className="lab-label muted">{t >= 100 ? '16 daughter cells' : '1 → 2 → 4 → 8 → 16'}</text>
      </g>;
    },
  },
  spirogyra: {
    stage: (t) => (t < 2 ? 'Mature filament' : t < 25 ? 'Filament breaks into fragments' : 'Each fragment grows into a new filament'),
    draw(t, { fragments: k }) {
      const p1 = seg(t, 0, 25); const p2 = seg(t, 25, 100);
      const sizes = Array.from({ length: k }, (_, i) => Math.floor(16 / k) + (i < 16 % k ? 1 : 0));
      let start = 0;
      return <g>
        {sizes.map((size, i) => {
          const x0 = lerp(116 + start * 38, 150, p1); const y0 = lerp(200, 205 + (i - (k - 1) / 2) * 82, p1);
          start += size;
          const cells = size + Math.round((15 - size) * p2);
          return <g key={i}>
            {p1 > 0.5 && <text x={x0 - 12} y={y0 + 5} textAnchor="end" className="lab-label muted">Fragment {i + 1}</text>}
            {Array.from({ length: cells }, (_, c) => {
              const x = x0 + c * 38 + (p1 < 1 && p1 > 0 ? 0 : 0);
              const isNew = c >= size;
              return <g key={c}>
                <rect x={x} y={y0 - 13} width="38" height="26" fill={isNew ? '#eef4e6' : '#dfead2'} stroke={GREEN} strokeWidth="1.5" />
                <path d={`M${x + 2} ${y0 - 8}L${x + 11} ${y0 + 8}L${x + 20} ${y0 - 8}L${x + 29} ${y0 + 8}L${x + 36} ${y0 - 4}`} fill="none" stroke={isNew ? '#8db57a' : '#4f8a3f'} strokeWidth="3" strokeLinejoin="round" />
              </g>;
            })}
          </g>;
        })}
        {t < 2 && <Leader x={300} y={120} tx={330} ty={190} text="Spiral chloroplast in each cell" muted />}
      </g>;
    },
  },
  planaria: {
    stage: (t, { cuts }) => (t < 5 ? (cuts.length ? `${cuts.length} cut${cuts.length > 1 ? 's' : ''}: ${cuts.length + 1} pieces` : 'Click the worm to cut it') : t < 30 ? 'Pieces separate' : t < 100 ? 'Each piece regrows the parts it lacks' : `${cuts.length + 1} complete Planaria`),
    draw(t, { cuts, canCut, onCut }) {
      const pieces = regenerationPieces(cuts);
      const k = pieces.length;
      const L = Math.min(300, 840 / k - 40);
      const x0 = 420 - L / 2; const y = 210;
      const p1 = seg(t, 5, 30); const g = seg(t, 30, 100);
      const worm = `M0 0 Q4 -20 22 -26 Q30 -14 42 -15 L${L - 34} -13 Q${L} -10 ${L} 0 Q${L} 10 ${L - 34} 13 L42 15 Q30 14 22 26 Q4 20 0 0Z`;
      return <g>
        {pieces.map((pc, i) => {
          const a = pc.from; const b = pc.to;
          const ga = a * (1 - g); const gb = b + (1 - b) * g;
          const co = (a + b) / 2; const mid = (ga + gb) / 2;
          const slot = (840 * (i + 0.5)) / k;
          const dx = p1 * (slot - x0 - co * L) - (mid - co) * L;
          const id = `pl-${i}`;
          return <g key={i} transform={`translate(${x0 + dx} ${y})`}>
            <defs>
              <clipPath id={`${id}-all`}><rect x={ga * L} y="-40" width={(gb - ga) * L} height="80" /></clipPath>
              <clipPath id={`${id}-old`}><rect x={a * L} y="-40" width={(b - a) * L} height="80" /></clipPath>
            </defs>
            <path d={worm} fill="#ecdcc6" stroke="#8b6a4c" strokeWidth="2" clipPath={`url(#${id}-all)`} />
            <path d={worm} fill="#b98a63" clipPath={`url(#${id}-old)`} />
            <g clipPath={`url(#${id}-all)`}><circle cx="30" cy="-7" r="4" fill={INK} /><circle cx="30" cy="7" r="4" fill={INK} /></g>
            {g > 0.35 && pc.regrowsHead && <text x={ga * L + 10} y="-34" className="lab-label repro-warm">new head</text>}
            {g > 0.35 && pc.regrowsTail && <text x={gb * L - 10} y="44" textAnchor="end" className="lab-label repro-warm">new tail</text>}
          </g>;
        })}
        {canCut && cuts.map((c, i) => <g key={i}><line x1={x0 + c * L} y1={y - 48} x2={x0 + c * L} y2={y + 48} stroke={WARM} strokeWidth="2.5" strokeDasharray="6 5" /><text x={x0 + c * L} y={y - 54} textAnchor="middle" className="lab-label repro-warm">✂</text></g>)}
        {canCut && <rect className="repro-hit" x={x0 - 10} y={y - 40} width={L + 20} height="80" fill="transparent" onClick={(e) => { const pt = svgPoint(e); onCut((pt.x - x0) / L); }} />}
        {t < 5 && <><text x={x0} y={y + 72} className="lab-label muted">Head</text><text x={x0 + L} y={y + 72} textAnchor="end" className="lab-label muted">Tail</text></>}
        {t >= 30 && <text x="420" y="345" textAnchor="middle" className="lab-label muted">Dark: original piece · Light: regrown tissue</text>}
      </g>;
    },
  },
  hydra: {
    stage: (t) => (t < 55 ? 'Bud grows by repeated cell division at one site' : t < 80 ? 'Bud develops tentacles: a tiny individual' : 'Mature bud detaches: a new Hydra'),
    draw(t, { buds }) {
      const p1 = seg(t, 0, 55); const p2 = seg(t, 50, 80); const p3 = seg(t, 80, 100);
      const budList = [{ ax: 342, ay: 272, rot: 58, tx: 560 }, { ax: 302, ay: 232, rot: -58, tx: 130 }].slice(0, buds);
      return <g>
        <rect x="40" y="350" width="760" height="10" rx="5" fill="#cfc7b4" />
        <g transform="translate(322 352)"><HydraShape tentacles={1} /></g>
        {budList.map((b, i) => {
          const s = lerp(0.08, 0.5, p1);
          const x = lerp(b.ax, b.tx, p3); const y = lerp(b.ay, 352, p3);
          const rot = lerp(b.rot, 0, p3);
          return <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s + 0.05 * p3})`}><HydraShape tentacles={p2} /></g>;
        })}
        <text x="322" y="140" textAnchor="middle" className="lab-label">Parent Hydra</text>
        <Leader x={470} y={200} tx={p3 > 0.5 ? 560 : 342 + 34 * lerp(0.08, 0.5, p1)} ty={p3 > 0.5 ? 300 : 272 - 21 * lerp(0.08, 0.5, p1)} text={p3 > 0.5 ? 'New Hydra' : 'Bud'} />
        <Leader x={160} y={160} tx={292} ty={180} text="Tentacles" anchor="end" muted />
      </g>;
    },
  },
  yeast: {
    stage: (t) => (t < 45 ? 'A small bud grows out' : t < 80 ? 'The bud puts out its own bud' : 'Buds separate and grow further'),
    draw(t) {
      const p1 = seg(t, 0, 45); const p2 = seg(t, 40, 80); const p3 = seg(t, 80, 100);
      const r1 = 42 * p1; const r2 = 28 * p2; const shift = 70 * p3;
      return <g>
        <ellipse cx="330" cy="205" rx="72" ry="58" fill="#efe3c8" stroke={WARM} strokeWidth="3" />
        <circle cx="318" cy="200" r="13" fill="#a57a4a" />
        {r1 > 1 && <circle cx={400 + r1 * 0.75 + shift} cy="195" r={r1} fill="#f4ead6" stroke={WARM} strokeWidth="3" />}
        {r2 > 1 && <circle cx={400 + 42 * 0.75 + 42 + r2 * 0.75 + shift} cy="185" r={r2} fill="#f7efdf" stroke={WARM} strokeWidth="3" />}
        <text x="330" y="295" textAnchor="middle" className="lab-label">Yeast cell</text>
        {r1 > 10 && <text x={432 + shift} y="270" textAnchor="middle" className="lab-label repro-warm">Bud</text>}
      </g>;
    },
  },
  bryophyllum: {
    stage: (t) => (t < 35 ? 'Buds form in the notches of the leaf margin' : t < 55 ? 'The leaf falls on the soil' : 'Each bud develops into a new plant'),
    draw(t) {
      const p1 = seg(t, 0, 35); const p2 = seg(t, 35, 55); const p3 = seg(t, 55, 100);
      const cy = lerp(140, 262, p2);
      const notchX = [-150, -90, -30, 30, 90, 150];
      const ey = (x) => 62 * Math.sqrt(1 - (x / 220) ** 2);
      const top = notchX.map((x) => [x, -ey(x)]); const bot = notchX.map((x) => [x, ey(x)]).reverse();
      let d = 'M-220 0';
      [...top, [220, 0]].forEach(([x, y], i, arr) => { const [px, py] = i ? arr[i - 1] : [-220, 0]; d += ` Q${(px + x) / 2} ${(py + y) / 2 - 22} ${x} ${y}`; });
      [...bot, [-220, 0]].forEach(([x, y], i, arr) => { const [px, py] = i ? arr[i - 1] : [220, 0]; d += ` Q${(px + x) / 2} ${(py + y) / 2 + 22} ${x} ${y}`; });
      const notches = [...top, ...bot];
      return <g>
        <rect x="40" y="318" width="760" height="62" rx="6" fill="#d9c7a7" />
        <text x="60" y="370" className="lab-label muted">Soil</text>
        <line x1="130" y1="318" x2="130" y2="60" stroke={DKGREEN} strokeWidth="8" opacity={1} />
        {p2 < 1 && <line x1="130" y1={lerp(140, 262, 0)} x2="200" y2={cy} stroke={DKGREEN} strokeWidth="4" opacity={1 - p2} />}
        <g transform={`translate(420 ${cy}) scale(1 ${lerp(1, 0.55, p2)})`}>
          <path d={d} fill="#9fc48a" stroke={DKGREEN} strokeWidth="2.5" />
          <path d="M-215 0H215" stroke="#6c9c5a" strokeWidth="2" />
        </g>
        {notches.map(([x, y], i) => {
          const bx = 420 + x; const by = cy + y * lerp(1, 0.55, p2);
          const h = 46 * p3;
          return <g key={i}>
            {p3 > 0 && <path d={`M${bx} ${by}v${-h}`} stroke={GREEN} strokeWidth="2.5" />}
            {p3 > 0 && <path d={`M${bx} ${by}l-6 ${22 * p3}M${bx} ${by}l5 ${26 * p3}`} stroke="#8b6a4c" strokeWidth="1.5" />}
            {p3 > 0 && <><ellipse cx={bx - 8} cy={by - h} rx={9 * p3} ry={4 * p3} fill="#6fa55a" /><ellipse cx={bx + 8} cy={by - h} rx={9 * p3} ry={4 * p3} fill="#6fa55a" /></>}
            <circle cx={bx} cy={by} r={6 * p1} fill={DKGREEN} stroke={PAPER} strokeWidth="1.5" />
          </g>;
        })}
        {p1 > 0.4 && p3 === 0 && <Leader x={680} y={70} tx={420 + 150} ty={cy - ey(150) * lerp(1, 0.55, p2)} text="Bud in a notch" />}
      </g>;
    },
  },
  potato: {
    stage: (t) => (t < 15 ? 'Cut the potato: some pieces have a bud (notch)' : t < 100 ? 'Pieces on wet cotton for a few days' : 'Only pieces with a bud give shoots and roots'),
    draw(t) {
      const p0 = seg(t, 0, 15); const p1 = seg(t, 20, 100);
      const hasBud = [true, false, true, false];
      return <g>
        <rect x="70" y="318" width="700" height="40" rx="8" fill="#c9b79a" />
        <path d="M80 318q30 -12 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0" fill="#f4f6f8" stroke="#c8d3da" strokeWidth="2" />
        <text x="420" y="350" textAnchor="middle" className="lab-label muted">Wet cotton in a tray</text>
        {hasBud.map((bud, i) => {
          const x = lerp(420 + (i - 1.5) * 84, 150 + i * 180, p0); const y = lerp(150, 285, p0);
          const h = 92 * p1;
          return <g key={i}>
            <path d={blobPath(x, y, 40, i * 2, 0.08)} fill="#d9b98a" stroke="#9a7449" strokeWidth="2" />
            {bud && <path d={`M${x - 8} ${y - 18}q8 -8 16 0`} fill="none" stroke="#6b4c2c" strokeWidth="3" />}
            {bud && p1 > 0 && <g>
              <path d={`M${x} ${y - 22}v${-h}`} stroke={GREEN} strokeWidth="4" />
              <ellipse cx={x - 12} cy={y - 22 - h * 0.6} rx={14 * p1} ry={6 * p1} fill="#6fa55a" />
              <ellipse cx={x + 12} cy={y - 22 - h * 0.85} rx={14 * p1} ry={6 * p1} fill="#6fa55a" />
              <path d={`M${x - 10} ${y + 34}l-8 ${26 * p1}M${x + 6} ${y + 36}l4 ${28 * p1}`} stroke="#8b6a4c" strokeWidth="2" />
            </g>}
            {p0 >= 1 && <text x={x} y="388" textAnchor="middle" className={`lab-label${bud ? '' : ' muted'}`}>{bud ? (p1 >= 1 ? 'Bud: shoot + roots' : 'Has a bud') : (p1 >= 1 ? 'No bud: no shoot' : 'No bud')}</text>}
          </g>;
        })}
      </g>;
    },
  },
  tissue: {
    stage: (t) => ['Tissue taken from the growing tip', 'Cells divide in an artificial medium', 'A small group of cells forms: callus', 'Callus moved to a medium with hormones', 'Plantlets form', 'Plantlets placed in soil'][Math.min(5, Math.floor(t / 16.67))],
    draw(t) {
      const k = Math.min(5, Math.floor(t / 16.67));
      const local = (i) => (i < k ? 1 : i === k ? (t - i * 16.67) / 16.67 : 0);
      const xs = [75, 213, 351, 489, 627, 765];
      const captions = [['Growing', 'tip'], ['Cells in', 'medium'], ['Callus', ''], ['Hormone', 'medium'], ['Plantlets', ''], ['In soil', '']];
      const flask = (x) => `M${x - 18} 120v40l-38 70q-6 14 10 14h92q16 0 10 -14l-38 -70v-40z`;
      return <g>
        <text x="420" y="88" textAnchor="middle" className="lab-label muted">Many plants from one parent, in disease-free conditions</text>
        {xs.map((x, i) => <g key={i} opacity={i <= k ? 1 : 0.28}>
          {i < 5 && <line x1={x + 50} y1="210" x2={x + 88} y2="210" stroke={MUTED} strokeWidth="2" markerEnd="url(#repro-arrow)" />}
          {i === 0 && <g><line x1={x} y1="270" x2={x} y2="150" stroke={DKGREEN} strokeWidth="5" /><ellipse cx={x - 18} cy="220" rx="18" ry="7" fill="#6fa55a" /><ellipse cx={x + 18} cy="190" rx="18" ry="7" fill="#6fa55a" /><circle cx={x} cy="148" r="14" fill="none" stroke={WARM} strokeWidth="3" strokeDasharray="5 3" /></g>}
          {(i === 1 || i === 2) && <g><ellipse cx={x} cy="225" rx="56" ry="20" fill="#f3ecd4" stroke="#a59b84" strokeWidth="2" />
            {i === 1 && Array.from({ length: 1 + Math.round(local(1) * 7) }, (_, c) => <circle key={c} cx={x - 24 + (c % 4) * 16} cy={220 + Math.floor(c / 4) * 10} r="5" fill="#9fc48a" stroke={GREEN} />)}
            {i === 2 && <path d={blobPath(x, 218, 12 + 12 * local(2), 3, 0.15)} fill="#b9d49f" stroke={GREEN} strokeWidth="2" />}</g>}
          {(i === 3 || i === 4) && <g><path d={flask(x)} fill="#eef3f1" stroke="#8ea6a4" strokeWidth="2" /><path d={`M${x - 46} 214h92l14 26q4 8 -8 8h-104q-12 0 -8 -8z`} fill={i === 3 ? '#e9dcae' : '#dfe8c5'} />
            {i === 3 && <><path d={blobPath(x, 226, 16, 5, 0.15)} fill="#b9d49f" stroke={GREEN} strokeWidth="2" />{local(3) > 0.3 && <path d={`M${x - 6} 214v${-14 * local(3)}M${x + 6} 214v${-10 * local(3)}`} stroke={GREEN} strokeWidth="3" />}</>}
            {i === 4 && [-26, 0, 26].map((dx) => <g key={dx}><path d={`M${x + dx} 236v${-34 * Math.max(0.3, local(4))}`} stroke={GREEN} strokeWidth="3" /><ellipse cx={x + dx - 6} cy={236 - 30 * Math.max(0.3, local(4))} rx="7" ry="3" fill="#6fa55a" /><ellipse cx={x + dx + 6} cy={236 - 24 * Math.max(0.3, local(4))} rx="7" ry="3" fill="#6fa55a" /></g>)}</g>}
          {i === 5 && <g><path d={`M${x - 40} 230h80l-12 46h-56z`} fill="#b7774e" /><rect x={x - 42} y="224" width="84" height="10" rx="3" fill="#8e5a3b" /><path d={`M${x} 226v${-30 - 50 * local(5)}`} stroke={GREEN} strokeWidth="4" /><ellipse cx={x - 14} cy={206 - 30 * local(5)} rx="15" ry="6" fill="#6fa55a" /><ellipse cx={x + 14} cy={190 - 40 * local(5)} rx="15" ry="6" fill="#6fa55a" /></g>}
          <text x={x} y="310" textAnchor="middle" className={`lab-label${i === k ? ' repro-warm' : ''}`}>{captions[i][0]}</text>
          <text x={x} y="328" textAnchor="middle" className={`lab-label${i === k ? ' repro-warm' : ''}`}>{captions[i][1]}</text>
        </g>)}
      </g>;
    },
  },
  rhizopus: {
    stage: (t, { surface }) => (t < 30 ? 'Hyphae spread over the moist bread' : t < 55 ? 'Sporangia form on stalks' : t < 78 ? 'Sporangia burst and release spores' : sporeGerminates(surface) ? 'Spores on a moist surface grow into new mould' : 'Spores on a dry surface wait, protected by thick walls'),
    draw(t, { surface }) {
      const p1 = seg(t, 0, 30); const p2 = seg(t, 25, 55); const p3 = seg(t, 55, 65); const p4 = seg(t, 55, 78); const p5 = seg(t, 78, 100);
      const moist = sporeGerminates(surface);
      const stalks = [110, 170, 235, 295, 345];
      const hyphae = (x0, prog) => [0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${x0 + i * 42} 262q${18 + (i % 3) * 6} ${-14 - (i % 2) * 8} ${44} ${-2}`} fill="none" stroke="#7c8a8e" strokeWidth="2" pathLength="100" strokeDasharray={`${prog * 100} 100`} />);
      return <g>
        <path d="M60 262h320q14 0 14 14v44q0 12 -12 12h-318q-12 0 -12 -12v-44q0 -14 14 -14z" fill="#e7c98f" stroke="#b28a4d" strokeWidth="3" />
        <text x="220" y="304" textAnchor="middle" className="lab-label muted">Moist bread</text>
        {hyphae(70, p1)}
        {stalks.map((x, i) => {
          const h = 92 * p2 * (0.8 + (i % 3) * 0.12);
          return <g key={x}><line x1={x} y1="262" x2={x} y2={262 - h} stroke="#7c8a8e" strokeWidth="2.5" />
            {p2 > 0.3 && <circle cx={x} cy={262 - h - 10} r={11 * p2} fill="#4c5559" opacity={1 - p3} />}</g>;
        })}
        {moist
          ? <><path d="M460 262h320q14 0 14 14v44q0 12 -12 12h-318q-12 0 -12 -12v-44q0 -14 14 -14z" fill="#e7c98f" stroke="#b28a4d" strokeWidth="3" />{[490, 560, 690, 750].map((x) => <path key={x} d={`M${x} 276q4 -8 8 0a4 4 0 0 1 -8 0z`} fill="#9cc4d6" />)}</>
          : <ellipse cx="620" cy="290" rx="170" ry="34" fill="#e2e0da" stroke="#a8a49a" strokeWidth="3" />}
        <text x="620" y={moist ? 304 : 340} textAnchor="middle" className="lab-label muted">{moist ? 'Another moist slice' : 'Dry surface'}</text>
        {moist && hyphae(470, p5)}
        {moist && p5 > 0.6 && [520, 610, 700].map((x) => <g key={x}><line x1={x} y1="262" x2={x} y2={262 - 50 * (p5 - 0.6) / 0.4} stroke="#7c8a8e" strokeWidth="2" /><circle cx={x} cy={252 - 50 * (p5 - 0.6) / 0.4} r="6" fill="#4c5559" /></g>)}
        {p4 > 0 && Array.from({ length: 15 }, (_, i) => {
          const sx = stalks[i % 5]; const sy = 262 - 92 * (0.8 + ((i % 5) % 3) * 0.12) - 10;
          const ex = 480 + i * 19; const ey = moist ? 258 : 284;
          const x = lerp(sx, ex, p4); const y = lerp(sy, ey, p4) - Math.sin(p4 * Math.PI) * 110;
          return <circle key={i} cx={x} cy={y} r={moist || p4 < 1 ? 3.5 : 5} fill="#4c5559" stroke={!moist && p4 >= 1 ? INK : 'none'} strokeWidth="2.5" />;
        })}
        {p2 > 0.3 && p3 < 1 && <Leader x={60} y={120} tx={stalks[2] - 12} ty={262 - 92 * p2 * 1.04 - 10} text="Sporangium" />}
        <Leader x={140} y={372} tx={150} ty={262} text="Hyphae (not reproductive)" />
        {p4 > 0.2 && <text x="560" y="110" className="lab-label">Spores</text>}
      </g>;
    },
  },
};

function HydraShape({ tentacles = 1 }) {
  const angles = [-70, -40, -12, 12, 40, 70];
  return <g>
    {angles.map((a) => {
      const len = 70 * tentacles; const rad = (a * Math.PI) / 180;
      return tentacles > 0.02 && <path key={a} d={`M0 -158q${Math.sin(rad) * len * 0.5} ${-len * 0.6} ${Math.sin(rad) * len} ${-Math.cos(rad) * len * 0.4 - len * 0.2}`} fill="none" stroke="#7aa16a" strokeWidth="5" strokeLinecap="round" />;
    })}
    <path d="M-16 0Q-24 -60 -18 -120Q-16 -150 0 -164Q16 -150 18 -120Q24 -60 16 0Z" fill="#b9cfa6" stroke={GREEN} strokeWidth="3" />
    <ellipse cx="0" cy="0" rx="22" ry="6" fill="#9cb98a" />
  </g>;
}

/* ================= 7.3.1 Gametes ================= */

const PAIR_LENGTHS = [46, 30];

function ChromosomeSet({ cx, cy, chromosomes, maxW = 150, maxH = 140 }) {
  // chromosomes: [{ pair, version, parent }]; the set is scaled down to fit its cell.
  const compact = chromosomes.length > 8;
  const cols = compact ? Math.ceil(Math.sqrt(chromosomes.length * 1.6)) : Math.min(4, chromosomes.length);
  const w = compact ? 8 : 16; const gap = compact ? 4 : 10; const rowH = compact ? 24 : 54;
  const rows = Math.ceil(chromosomes.length / cols);
  const naturalW = cols * (w + gap); const naturalH = rows * rowH;
  const k = Math.min(1, maxW / naturalW, maxH / naturalH);
  return <g transform={`translate(${cx} ${cy}) scale(${k})`}>
    {chromosomes.map((c, i) => {
      const col = i % cols; const row = Math.floor(i / cols);
      const len = compact ? 18 : PAIR_LENGTHS[c.pair % 2];
      const x = (col - (cols - 1) / 2) * (w + gap);
      const y = (row - (rows - 1) / 2) * rowH;
      const fill = c.parent === 'male' ? (c.version ? '#6fb3ba' : TEAL) : (c.version ? '#e0a868' : WARM);
      return <rect key={i} x={x - w / 2} y={y - len / 2} width={w} height={len} rx={w / 2} fill={fill} stroke={INK} strokeWidth="0.8" />;
    })}
  </g>;
}

function GametesMode() {
  const [species, setSpecies] = useState('model');
  const [meiosis, setMeiosis] = useState(true);
  const [step, setStep] = useState(0);
  const [seed, setSeed] = useState(3);
  const [generations, setGenerations] = useState(1);
  const pb = usePlayback(2200);
  const body = species === 'model' ? 4 : 46;
  const pairs = body / 2;
  const parentSet = (parent) => Array.from({ length: body }, (_, i) => ({ pair: Math.floor(i / 2), version: i % 2, parent }));
  const gameteSet = (parent, s) => (meiosis ? makeGamete(pairs, makeRng(s)).map((c) => ({ ...c, parent })) : parentSet(parent));
  const sperm = gameteSet('male', seed); const egg = gameteSet('female', seed + 101);
  const g = gameteChromosomes(body, meiosis); const z = zygoteChromosomes(g, g);
  const after = chromosomesAfterGenerations(body, generations, meiosis);
  const go = (s) => { setStep(s); pb.reset(); requestAnimationFrame(() => pb.play()); };
  const f = step === 2 ? pb.t / 100 : 0;
  const showGametes = step >= 1;
  const spermPos = [lerp(250, 400, f), lerp(270, 318, f)]; const eggPos = [lerp(590, 430, f), lerp(270, 318, f)];

  return <>
    <Diagram label={`Body cells have ${body} chromosomes. ${meiosis ? 'Meiosis halves this' : 'Without meiosis gametes keep all'}: gametes have ${g}. The zygote has ${z}.`}>
      {[['male', 150, 'Parent 1 body cell'], ['female', 690, 'Parent 2 body cell']].map(([p, x, label]) => <g key={p} opacity={step === 2 ? 0.45 : 1}>
        <circle cx={x} cy="112" r="88" fill={PAPER} stroke={p === 'male' ? TEAL : WARM} strokeWidth="3" />
        <ChromosomeSet cx={x} cy={112} chromosomes={parentSet(p)} maxW={140} maxH={130} />
        <text x={x} y="222" textAnchor="middle" className="lab-label">{label}: {body}</text>
      </g>)}
      {showGametes && <g className="repro-fade" key={`g${seed}${meiosis}${species}`}>
        {step === 1 && <><path d="M170 210Q200 240 225 262" stroke={MUTED} strokeWidth="2" fill="none" markerEnd="url(#repro-arrow)" /><path d="M670 210Q640 240 615 260" stroke={MUTED} strokeWidth="2" fill="none" markerEnd="url(#repro-arrow)" />
          <text x="420" y="250" textAnchor="middle" className="lab-label repro-warm">{meiosis ? 'Meiosis: half the chromosomes' : 'No meiosis: all the chromosomes'}</text></>}
        {f < 1 && <g transform={`translate(${spermPos[0]} ${spermPos[1]})`}>
          <path d="M-40 0q-20 -12 -40 0t-40 0" fill="none" stroke={TEAL} strokeWidth="3" />
          <ellipse cx="0" cy="0" rx="40" ry="30" fill="#e4f0f0" stroke={TEAL} strokeWidth="2.5" />
          <ChromosomeSet cx={0} cy={0} chromosomes={sperm} maxW={62} maxH={46} />
        </g>}
        {f < 1 && <g transform={`translate(${eggPos[0]} ${eggPos[1]})`}>
          <circle r="58" fill="#f8ecd9" stroke={WARM} strokeWidth="2.5" />
          {[[-36, -20], [30, 28], [-26, 34], [38, -18], [0, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#e6c99a" />)}
          <ChromosomeSet cx={0} cy={0} chromosomes={egg} maxW={80} maxH={74} />
        </g>}
        {step === 1 && <><text x="250" y="332" textAnchor="middle" className="lab-label">Male gamete: {g}</text><text x="250" y="352" textAnchor="middle" className="lab-label muted">small, motile</text>
          <text x="590" y="350" textAnchor="middle" className="lab-label">Female gamete: {g}</text><text x="590" y="370" textAnchor="middle" className="lab-label muted">large, stores food</text></>}
        {step === 2 && f >= 1 && <g className="repro-fade">
          <circle cx="420" cy="312" r="70" fill="#f3eee0" stroke={z === body ? GREEN : '#b65d53'} strokeWidth="3.5" />
          <ChromosomeSet cx={420} cy={312} chromosomes={[...sperm, ...egg]} maxW={110} maxH={100} />
          <text x="520" y="300" className="lab-label">Zygote: {g} + {g} = {z}</text>
          <text x="520" y="322" className={`lab-label ${z === body ? 'muted' : 'repro-alert'}`}>{z === body ? 'Same as the parents' : 'Twice the parents’ DNA!'}</text>
        </g>}
      </g>}
      {step === 0 && <text x="420" y="320" textAnchor="middle" className="lab-label muted">Each colour pair: one chromosome of each kind, two versions</text>}
    </Diagram>
    <div className="circuit-parts repro-actions">
      <Toggle on={step === 0} onClick={() => go(0)}>1 · Body cells</Toggle>
      <Toggle on={step === 1} onClick={() => go(1)}>2 · Make gametes</Toggle>
      <Toggle on={step === 2} onClick={() => go(2)}>3 · Fertilise</Toggle>
      <button type="button" onClick={() => { setSeed((s) => s + 1); if (step === 2) pb.end(); }} disabled={!meiosis || step === 0}>Make different gametes</button>
      <Toggle on={meiosis} onClick={() => setMeiosis((m) => !m)}>{meiosis ? 'Meiosis on' : 'Meiosis off'}</Toggle>
    </div>
    <div className="optics-controls">
      <label>Organism<select value={species} onChange={(e) => setSpecies(e.target.value)}><option value="model">Model cell (4 chromosomes)</option><option value="human">Human (46 chromosomes)</option></select></label>
      <Range label="Generations of sexual reproduction" value={generations} min={1} max={4} onChange={setGenerations} />
    </div>
    <div className="optics-results">
      <Result label="Body cell" value={body} />
      <Result label="Each gamete" value={g} />
      <Result label="Zygote" value={z} />
      <Result label={`After ${generations} generation${generations > 1 ? 's' : ''}`} value={`${after} per cell`} />
    </div>
    <p className="optics-explanation">{meiosis
      ? 'Meiosis puts only half the chromosomes into each germ-cell, so when two germ-cells fuse the number is re-established. Each gamete carries a different mix, so every zygote is a new combination of variations from two individuals.'
      : 'Without halving, every generation would have twice the DNA of the one before. This would mess up control of the cell apparatus by the DNA.'}</p>
  </>;
}

/* ================= 7.3.2 Flowering plants ================= */

function Flower({ x, y, s = 1, type = 'bisexual', picked, onPick, wither = 0, fruit = 0, glowStigma }) {
  const has = FLOWER_TYPES[type];
  const part = (id, children) => <g className={`repro-part${picked === id ? ' picked' : ''}${onPick ? ' repro-hit' : ''}`} onClick={onPick ? () => onPick(id) : undefined}>{children}</g>;
  const fade = 1 - 0.85 * wither;
  const droop = 25 * wither;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0v70" stroke={DKGREEN} strokeWidth="6" />
    <g opacity={fade}>
      {part('sepal', [-1, 1].map((d) => <path key={d} transform={`rotate(${d * droop} 0 0)`} d={`M${d * 26} 0C${d * 80} 4 ${d * 112} -48 ${d * 104} -80C${d * 82} -40 ${d * 55} -14 ${d * 26} -8Z`} fill="#8db57a" stroke={DKGREEN} strokeWidth="2" />))}
      {part('petal', [-1, 1].map((d) => <path key={d} transform={`rotate(${d * droop * 1.4} 0 0)`} d={`M${d * 30} -6C${d * 122} -22 ${d * 172} -150 ${d * 142} -214C${d * 116} -150 ${d * 82} -62 ${d * 30} -18Z`} fill="#eeb2a6" stroke="#b46c5f" strokeWidth="2" />))}
    </g>
    <ellipse cx="0" cy="-4" rx="36" ry="10" fill="#a9c792" />
    {has.stamens && <g opacity={fade}>
      {[-1, 1].map((d) => <g key={d} transform={`rotate(${d * droop} 0 0)`}>
        {part('filament', <><path d={`M${d * 22} -8Q${d * 52} -80 ${d * 70} -158`} fill="none" stroke="#c49a52" strokeWidth="4" /><path d={`M${d * 16} -8Q${d * 70} -60 ${d * 96} -128`} fill="none" stroke="#c49a52" strokeWidth="4" /></>)}
        {part('anther', <><ellipse cx={d * 70} cy={-170} rx="9" ry="15" fill="#e9c443" stroke="#a8861d" strokeWidth="2" /><ellipse cx={d * 97} cy={-140} rx="9" ry="15" fill="#e9c443" stroke="#a8861d" strokeWidth="2" /></>)}
      </g>)}
    </g>}
    {has.pistil && <g>
      <g opacity={fade}>
        {part('style', <rect x="-5" y="-196" width="10" height={118} rx="4" fill="#9cc28a" stroke={GREEN} strokeWidth="1.5" />)}
        {part('stigma', <ellipse cx="0" cy="-200" rx="20" ry="9" fill={glowStigma ? '#f1d36b' : '#b7d36f'} stroke={GREEN} strokeWidth="2" />)}
      </g>
      {part('ovary', <ellipse cx="0" cy={-42 - 18 * fruit} rx={34 + 40 * fruit} ry={40 + 34 * fruit} fill={fruit > 0.5 ? '#e39a4d' : '#bcd8a2'} stroke={fruit > 0.5 ? '#a35f24' : GREEN} strokeWidth="2.5" />)}
      {part('ovule', [-1, 0, 1].map((k) => <ellipse key={k} cx={k * (14 + 20 * fruit)} cy={-42 - 18 * fruit + (k === 0 ? -14 : 8)} rx={7 + 6 * fruit} ry={10 + 6 * fruit} fill={fruit > 0.5 ? '#7a5534' : '#f6efd8'} stroke={fruit > 0.5 ? '#4f341c' : GREEN} strokeWidth={1.5 + 2 * fruit} />))}
    </g>}
  </g>;
}

const FLOWER_STAGES = [['parts', 'Parts'], ['pollination', 'Pollination'], ['tube', 'Pollen tube and fertilisation'], ['fruit', 'Seed and fruit'], ['germination', 'Germination']];

function FlowerMode() {
  const [stage, setStage] = useState('parts');
  const [type, setType] = useState('bisexual');
  const [picked, setPicked] = useState('anther');
  const [kind, setKind] = useState('cross');
  const [agent, setAgent] = useState('insect');
  const pb = usePlayback(6500);
  const t = pb.t;
  const possible = pollinationPossible(kind, type);
  const pick = (s) => { setStage(s); pb.reset(); };

  let drawing; let label; let readouts; let explain;
  if (stage === 'parts') {
    const has = FLOWER_TYPES[type];
    drawing = <>
      <Flower x={420} y={318} type={type} picked={picked} onPick={setPicked} />
      {has.stamens && <><Leader x={200} y={130} tx={344} ty={150} text="Anther" anchor="end" /><Leader x={200} y={200} tx={360} ty={210} text="Filament" anchor="end" /></>}
      <Leader x={200} y={262} tx={300} ty={240} text="Petal" anchor="end" />
      <Leader x={200} y={318} tx={330} ty={290} text="Sepal" anchor="end" />
      {has.pistil && <><Leader x={640} y={118} tx={440} ty={118} text="Stigma" /><Leader x={640} y={180} tx={426} ty={180} text="Style" /><Leader x={640} y={250} tx={452} ty={262} text="Ovary" /><Leader x={640} y={300} tx={436} ty={286} text="Ovule" /></>}
    </>;
    const info = FLOWER_PARTS[picked];
    label = `Longitudinal section of a ${FLOWER_TYPES[type].label} flower. Selected part: ${info.label}.`;
    readouts = <><Result label="Selected part" value={info.label} /><Result label="Male, female or neither" value={info.sex === 'male' ? 'Male (stamen)' : info.sex === 'female' ? 'Female (pistil)' : 'Not reproductive'} /><Result label="Function" value={info.note} /></>;
    explain = 'Stamens (anther + filament) are the male parts and make pollen. The pistil (stigma, style, ovary) is the female part; each ovule in the ovary has an egg cell.';
  } else if (stage === 'pollination') {
    const from = [230 + 70 * 0.72, 330 - 170 * 0.72];
    const tgt = kind === 'self' ? [230, 330 - 200 * 0.72] : [610, 330 - 200 * 0.72];
    const f = seg(t, 5, 85);
    const ctrl = kind === 'self' ? [from[0] + 30, 70] : [420, agent === 'wind' ? 40 : 80];
    const pos = (k) => { const a = [lerp(from[0], ctrl[0], k), lerp(from[1], ctrl[1], k)]; const b = [lerp(ctrl[0], tgt[0], k), lerp(ctrl[1], tgt[1], k)]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
    const leftType = type === 'bisexual' ? 'bisexual' : 'unisexual-male';
    const rightType = type === 'bisexual' ? 'bisexual' : 'unisexual-female';
    const landed = possible && t >= 85;
    drawing = <>
      <Flower x={230} y={330} s={0.72} type={leftType} glowStigma={landed && kind === 'self'} />
      <Flower x={610} y={330} s={0.72} type={rightType} glowStigma={landed && kind === 'cross'} />
      <text x="230" y="400" textAnchor="middle" className="lab-label muted">Flower A</text>
      <text x="610" y="400" textAnchor="middle" className="lab-label muted">Flower B</text>
      {possible && agent === 'wind' && [70, 110, 150].map((yy) => <path key={yy} d={`M40 ${yy}q40 -14 80 0t80 0`} fill="none" stroke="#9fb6c0" strokeWidth="2" strokeDasharray="6 6" />)}
      {possible && t > 5 && [0, 0.06, 0.12, 0.18].map((o) => { const [px, py] = pos(clamp(f - o * (agent === 'wind' ? 1 : 0.3))); return <circle key={o} cx={px + (agent === 'wind' ? Math.sin((f + o) * 20) * 6 : o * 30 - 8)} cy={py + (agent === 'wind' ? Math.cos((f + o) * 15) * 6 : 14)} r="5" fill="#e9c443" stroke="#a8861d" />; })}
      {possible && agent === 'insect' && t > 5 && t < 95 && (() => { const [bx, by] = pos(f); return <g transform={`translate(${bx} ${by})`}><ellipse rx="16" ry="10" fill="#e6b52e" stroke={INK} strokeWidth="1.5" /><path d="M-6 -9v18M2 -9v18" stroke={INK} strokeWidth="3" /><ellipse cx="-2" cy="-14" rx="10" ry="6" fill="#dfeef2" stroke={MUTED} /></g>; })()}
      {!possible && <text x="420" y="60" textAnchor="middle" className="lab-label repro-alert">No self-pollination: a unisexual flower has only stamens or only a pistil</text>}
      {landed && <text x="420" y="60" textAnchor="middle" className="lab-label">Pollen has landed on the stigma of flower {kind === 'self' ? 'A' : 'B'}</text>}
    </>;
    label = `${kind === 'self' ? 'Self' : 'Cross'}-pollination by ${agent}. ${possible ? (landed ? 'Pollen reached the stigma.' : 'Pollen is moving.') : 'Not possible for unisexual flowers.'}`;
    readouts = <><Result label="Pollination" value={kind === 'self' ? 'Self: same flower' : 'Cross: another flower'} /><Result label="Carried by" value={agent === 'insect' ? 'An insect (animal)' : 'Wind'} /><Result label="Pollen on stigma?" value={!possible ? 'Not possible' : landed ? 'Yes' : '…'} /></>;
    explain = 'Pollination is the transfer of pollen from the anther to the stigma. In the same flower it is self-pollination; from one flower to another it is cross-pollination, carried by wind, water or animals.';
  } else if (stage === 'tube') {
    const tube = [[420, 66], [416, 110], [422, 170], [418, 230], [424, 270], [404, 300], [380, 316]];
    const p = seg(t, 5, 72); const fuse = seg(t, 72, 90);
    const tip = pointAlong(tube, p);
    const shown = []; for (let i = 0; i < tube.length; i += 1) { if (fractionAt(tube, i) <= p) shown.push(tube[i]); } shown.push(tip);
    drawing = <>
      <ellipse cx="420" cy="62" rx="70" ry="22" fill="#b7d36f" stroke={GREEN} strokeWidth="2.5" />
      <rect x="402" y="80" width="36" height="190" rx="12" fill="#cfe2bd" stroke={GREEN} strokeWidth="2" />
      <ellipse cx="420" cy="318" rx="110" ry="72" fill="#bcd8a2" stroke={GREEN} strokeWidth="2.5" />
      <ellipse cx="380" cy="322" rx="34" ry="44" fill="#f6efd8" stroke={GREEN} strokeWidth="2" />
      <circle cx="378" cy="332" r={14} fill={fuse >= 1 ? '#7fae6b' : '#f2c9a8'} stroke={fuse >= 1 ? DKGREEN : WARM} strokeWidth="2.5" />
      <circle cx="420" cy="54" r="12" fill="#e9c443" stroke="#a8861d" strokeWidth="2" />
      {p > 0 && <polyline points={poly(shown)} fill="none" stroke="#c99a2e" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
      {p > 0 && fuse < 1 && <circle cx={lerp(tip[0], 378, fuse)} cy={lerp(tip[1], 332, fuse)} r="6" fill={TEAL} />}
      <Leader x={600} y={50} tx={432} ty={54} text="Pollen grain on stigma" />
      <Leader x={600} y={120} tx={438} ty={130} text="Style" />
      {p > 0.15 && <Leader x={210} y={170} tx={414} ty={170} text="Pollen tube" anchor="end" />}
      <Leader x={600} y={300} tx={500} ty={300} text="Ovary" />
      <Leader x={210} y={260} tx={360} ty={292} text="Ovule" anchor="end" />
      <Leader x={210} y={370} tx={366} ty={338} text={fuse >= 1 ? 'Zygote' : 'Egg cell (female gamete)'} anchor="end" />
      {p > 0.3 && fuse < 1 && <Leader x={600} y={220} tx={tip[0] + 6} ty={tip[1]} text="Male germ-cell" />}
    </>;
    label = fuse >= 1 ? 'The male germ-cell has fused with the egg cell: fertilisation has formed a zygote.' : `The pollen tube has grown ${Math.round(p * 100)} percent of the way through the style to the ovule.`;
    readouts = <><Result label="Pollen tube" value={`${Math.round(p * 100)}% of the way to the ovule`} /><Result label="Fertilisation" value={fuse >= 1 ? 'Done: zygote formed' : 'Not yet'} /></>;
    explain = 'After pollen lands on the stigma, a tube grows out of the pollen grain and travels through the style to the ovary. The male germ-cell fuses with the egg in the ovule: this fertilisation gives the zygote.';
  } else if (stage === 'fruit') {
    const w = seg(t, 0, 70); const fr = seg(t, 15, 100);
    drawing = <>
      <Flower x={420} y={330} type="bisexual" wither={w} fruit={fr} />
      <Leader x={640} y={180} tx={420 + 40 + 40 * fr} ty={260 - 30 * fr} text={fr > 0.5 ? 'Ovary → fruit' : 'Ovary'} />
      <Leader x={640} y={330} tx={426 + 20 * fr} ty={290 - 14 * fr} text={fr > 0.5 ? 'Ovule → seed' : 'Ovule'} />
      {w > 0.5 && <text x="160" y="110" textAnchor="middle" className="lab-label muted">Petals, sepals, stamens,</text>}
      {w > 0.5 && <text x="160" y="130" textAnchor="middle" className="lab-label muted">style, stigma may shrivel</text>}
    </>;
    label = `After fertilisation: ${Math.round(fr * 100)} percent ripened. The ovary becomes the fruit and ovules become seeds.`;
    readouts = <><Result label="Ovary" value={fr > 0.5 ? 'Fruit' : 'Growing'} /><Result label="Ovule" value={fr > 0.5 ? 'Seed with a tough coat' : 'Developing'} /><Result label="Zygote" value="Embryo inside the seed" /></>;
    explain = 'The zygote divides to form an embryo in the ovule. The ovule develops a tough coat and becomes a seed; the ovary grows and ripens into a fruit.';
  } else {
    const p1 = seg(t, 0, 40); const p2 = seg(t, 30, 100);
    drawing = <>
      <rect x="30" y="230" width="780" height="150" fill="#d9c7a7" />
      <text x="50" y="370" className="lab-label muted">Moist soil</text>
      <path d={`M420 ${248}v${110 * p1}`} stroke="#b08a5d" strokeWidth="6" strokeLinecap="round" />
      {p1 > 0.3 && <path d={`M420 ${280}l-22 ${36 * p1}M420 ${300}l20 ${34 * p1}`} stroke="#b08a5d" strokeWidth="2.5" />}
      <path d={`M420 236v${-150 * p2}`} stroke={GREEN} strokeWidth="6" strokeLinecap="round" />
      {p2 > 0.2 && <><ellipse cx={406 - 10 * p2} cy={236 - 150 * p2} rx={20 * p2} ry={8 * p2} fill="#6fa55a" /><ellipse cx={434 + 10 * p2} cy={236 - 150 * p2} rx={20 * p2} ry={8 * p2} fill="#6fa55a" /></>}
      <path d={`M420 240C${380 - 10 * p2} ${200 - 8 * p2} ${350 - 20 * p2} 250 ${388 - 10 * p2} ${266}Z`} fill="#e6c98d" stroke="#a7864a" strokeWidth="2.5" />
      <path d={`M420 240C${460 + 10 * p2} ${200 - 8 * p2} ${490 + 20 * p2} 250 ${452 + 10 * p2} ${266}Z`} fill="#e6c98d" stroke="#a7864a" strokeWidth="2.5" />
      <Leader x={600} y={Math.max(90, 236 - 150 * p2)} tx={440} ty={Math.max(96, 236 - 150 * p2)} text="Plumule (future shoot)" />
      <Leader x={600} y={250} tx={468 + 10 * p2} ty={248} text="Cotyledon (food store)" />
      <Leader x={240} y={340} tx={416} ty={248 + 100 * p1} text="Radicle (future root)" anchor="end" />
    </>;
    label = `Germination of a Bengal gram seed: radicle ${Math.round(p1 * 100)} percent, plumule ${Math.round(p2 * 100)} percent grown.`;
    readouts = <><Result label="Radicle" value={p1 > 0 ? 'Grows down into a root' : 'Inside the seed'} /><Result label="Plumule" value={p2 > 0 ? 'Grows up into the shoot' : 'Inside the seed'} /><Result label="Cotyledons" value="Store food for the seedling" /></>;
    explain = 'The seed contains the future plant, the embryo. Under suitable conditions it develops into a seedling: this is germination (Activity 7.7, Bengal gram).';
  }

  return <>
    <div className="circuit-parts repro-picker" role="group" aria-label="Stage">
      {FLOWER_STAGES.map(([id, name], i) => <Toggle key={id} on={stage === id} onClick={() => pick(id)}>{i + 1} · {name}</Toggle>)}
    </div>
    <Diagram label={label}>{drawing}</Diagram>
    {stage === 'parts' ? <div className="circuit-parts repro-actions" role="group" aria-label="Flower parts">
      {Object.entries(FLOWER_PARTS).filter(([id]) => (FLOWER_TYPES[type].stamens || FLOWER_PARTS[id].sex !== 'male') && (FLOWER_TYPES[type].pistil || FLOWER_PARTS[id].sex !== 'female')).map(([id, p]) => <Toggle key={id} on={picked === id} onClick={() => setPicked(id)}>{p.label}</Toggle>)}
    </div> : null}
    <div className="optics-controls">
      {stage !== 'parts' && <><div className="repro-play-cell"><PlayButton pb={pb} /></div><TimeRange pb={pb} /></>}
      {(stage === 'parts' || stage === 'pollination') && <label>Flower type<select value={type} onChange={(e) => { const v = e.target.value; setType(v); if (stage === 'parts' && !FLOWER_TYPES[v][FLOWER_PARTS[picked].sex === 'male' ? 'stamens' : 'pistil'] && FLOWER_PARTS[picked].sex !== 'none') setPicked('petal'); pb.reset(); }}>{Object.entries(FLOWER_TYPES).map(([id, ft]) => <option key={id} value={id}>{ft.label}</option>)}</select></label>}
      {stage === 'pollination' && <>
        <label>Pollination<select value={kind} onChange={(e) => { setKind(e.target.value); pb.reset(); }}><option value="cross">Cross-pollination</option><option value="self">Self-pollination</option></select></label>
        <label>Carried by<select value={agent} onChange={(e) => { setAgent(e.target.value); pb.reset(); }}><option value="insect">Insect</option><option value="wind">Wind</option></select></label>
      </>}
    </div>
    <div className="optics-results">{readouts}</div>
    <p className="optics-explanation">{explain}</p>
  </>;
}

/* ================= Human reproduction ================= */

const LEFT_VAS = [[340, 302], [318, 252], [310, 192], [318, 134], [338, 94], [365, 84], [382, 102], [386, 140], [394, 172], [410, 194]];
const URETHRA_DOWN = [[420, 206], [420, 240], [420, 300], [420, 344]];
const MALE_ROUTE = [...LEFT_VAS, ...URETHRA_DOWN];
const mirror = (pts) => pts.map(([x, y]) => [840 - x, y]);

function MaleSystem({ picked, onPick, t, urine }) {
  const part = (id, children) => <g className={`repro-part repro-hit${picked === id ? ' picked' : ''}`} onClick={() => onPick(id)}>{children}</g>;
  const vesicleF = fractionAt(MALE_ROUTE, 9);
  return <g>
    {part('bladder', <path d="M366 82Q420 50 474 82Q494 130 452 160Q420 176 388 160Q346 130 366 82Z" fill="#eadfb8" stroke="#a89660" strokeWidth="2.5" />)}
    <path d="M372 80L340 40M468 80L500 40" stroke="#a89660" strokeWidth="4" />
    {part('vesicle', [380, 460].map((x) => <path key={x} d={blobPath(x, 180, 16, x / 50, 0.2)} fill="#d9c3dd" stroke="#8a6a9a" strokeWidth="2" />))}
    {part('prostate', <ellipse cx="420" cy="202" rx="30" ry="17" fill="#cdb7cf" stroke="#8a6a9a" strokeWidth="2.5" />)}
    {part('penis', <rect x="403" y="222" width="34" height="126" rx="16" fill="#e8cdb6" stroke="#a37b5c" strokeWidth="2.5" />)}
    {part('urethra', <polyline points={poly([[420, 160], ...URETHRA_DOWN])} fill="none" stroke="#c4a24a" strokeWidth="6" strokeLinecap="round" />)}
    {part('scrotum', [340, 500].map((x) => <ellipse key={x} cx={x} cy="332" rx="38" ry="46" fill="#f1dfcf" stroke="#a37b5c" strokeWidth="2" strokeDasharray="6 4" />))}
    {part('testis', [340, 500].map((x) => <ellipse key={x} cx={x} cy="334" rx="22" ry="30" fill="#e2b6a2" stroke="#9a5f4c" strokeWidth="2.5" />))}
    {part('vas', [LEFT_VAS, mirror(LEFT_VAS)].map((pts, i) => <polyline key={i} points={poly(pts)} fill="none" stroke="#5f8fa0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />))}
    {t > 0 && !urine && [MALE_ROUTE, mirror(MALE_ROUTE)].map((route, side) => [0, 1, 2, 3, 4].map((i) => {
      const f = clamp((t / 100) * 1.5 - i * 0.12);
      if (f <= 0 || f >= 1) return null;
      const [x, y] = pointAlong(route, f);
      return <g key={`${side}-${i}`}>{f > vesicleF && <circle cx={x} cy={y} r="8" fill="#cfe3ec" opacity="0.9" />}<circle cx={x} cy={y} r="4" fill={TEAL} /></g>;
    }))}
    {t > 0 && urine && [0, 1, 2, 3].map((i) => {
      const f = clamp((t / 100) * 1.4 - i * 0.12);
      if (f <= 0 || f >= 1) return null;
      const [x, y] = pointAlong([[420, 130], [420, 160], ...URETHRA_DOWN], f);
      return <circle key={i} cx={x} cy={y} r="5" fill="#d7b630" />;
    })}
    <Leader x={250} y={110} tx={318} ty={130} text="Vas deferens" anchor="end" />
    <Leader x={250} y={186} tx={364} ty={182} text="Seminal vesicle" anchor="end" />
    <Leader x={250} y={300} tx={318} ty={330} text="Testis" anchor="end" />
    <Leader x={250} y={370} tx={306} ty={360} text="Scrotum" anchor="end" />
    <Leader x={560} y={76} tx={472} ty={96} text="Urinary bladder" />
    <Leader x={560} y={210} tx={450} ty={204} text="Prostate gland" />
    <Leader x={560} y={250} tx={424} ty={250} text="Urethra" />
    <Leader x={560} y={292} tx={437} ty={296} text="Penis" />
  </g>;
}

function MaleMode() {
  const [picked, setPicked] = useState('testis');
  const [urine, setUrine] = useState(false);
  const pb = usePlayback(6000);
  const info = MALE_PARTS[picked];
  const where = pb.t === 0 ? 'Not started' : urine ? 'Urine: bladder → urethra' : pb.t < 45 ? 'In the vas deferens' : pb.t < 62 ? 'Glands add fluid' : 'In the urethra';
  return <>
    <Diagram label={`Schematic male reproductive system. Selected: ${info.label}. ${urine ? 'Showing the urine path.' : `Sperm path: ${where}.`}`}>
      <MaleSystem picked={picked} onPick={setPicked} t={pb.t} urine={urine} />
      <text x="20" y="32" className="lab-label muted">Schematic, front view</text>
      <Caption>{urine ? 'The urethra is a common passage for urine and sperms' : 'Sperms: testis → vas deferens → urethra'}</Caption>
    </Diagram>
    <div className="circuit-parts repro-actions" role="group" aria-label="Organs">
      {Object.entries(MALE_PARTS).map(([id, p]) => <Toggle key={id} on={picked === id} onClick={() => setPicked(id)}>{p.label}</Toggle>)}
    </div>
    <div className="optics-controls">
      <div className="repro-play-cell"><PlayButton pb={pb} /></div>
      <TimeRange pb={pb} label="Follow the path" />
      <label>Show the path of<select value={urine ? 'urine' : 'sperm'} onChange={(e) => { setUrine(e.target.value === 'urine'); pb.reset(); }}><option value="sperm">Sperms</option><option value="urine">Urine</option></select></label>
    </div>
    <div className="optics-results">
      <Result label={info.label} value={info.note} />
      <Result label="Moving dots" value={where} />
    </div>
    <p className="optics-explanation">Sperms form in the testes and travel through the vas deferens. The seminal vesicles and prostate add fluid (pale halo) that makes transport easier and gives nutrition. Testosterone from the testes also brings the changes of puberty in boys.</p>
  </>;
}

const L_OVIDUCT = [[222, 150], [232, 122], [255, 105], [285, 100], [320, 108], [355, 122], [378, 142]];
const SPERM_UP = [[420, 372], [420, 280], [420, 250], [404, 190], [385, 150], [355, 122], [320, 108], [285, 100]];

function uterusPath(i) {
  const a = 350 + i; const b = 490 - i; const top = 108 + i; const bot = 252 - i * 1.4; const cx = 420;
  return `M${a + 18} ${top}L${b - 18} ${top}Q${b} ${top} ${b} ${top + 20}Q${b - 8} ${bot - 40} ${cx + 14} ${bot}L${cx - 14} ${bot}Q${a + 8} ${bot - 40} ${a} ${top + 20}Q${a} ${top} ${a + 18} ${top}Z`;
}

function FemaleSystem({ picked, onPick, lining = 0.7, labels = true, children }) {
  const part = (id, el) => <g className={`repro-part${onPick ? ' repro-hit' : ''}${picked === id ? ' picked' : ''}`} onClick={onPick ? () => onPick(id) : undefined}>{el}</g>;
  return <g>
    {part('oviduct', [L_OVIDUCT, mirror(L_OVIDUCT)].map((pts, i) => <g key={i}><polyline points={poly(pts)} fill="none" stroke="#c99486" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /><polyline points={poly(pts)} fill="none" stroke="#f3dcd4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {[-14, -4, 6, 16].map((d) => <line key={d} x1={pts[0][0]} y1={pts[0][1]} x2={pts[0][0] + d * (i ? -1 : 1) * 0.6 - (i ? -6 : 6)} y2={pts[0][1] + 16} stroke="#c99486" strokeWidth="3" strokeLinecap="round" />)}</g>))}
    {part('ovary', [250, 590].map((x) => <ellipse key={x} cx={x} cy="186" rx="30" ry="20" fill="#e7c3b4" stroke="#9a5f4c" strokeWidth="2.5" />))}
    {part('uterus', <><path d={uterusPath(0)} fill="#e9d0c0" stroke="#9a5f4c" strokeWidth="2.5" /><path d={uterusPath(10)} fill="#d7988b" opacity={0.35 + 0.65 * lining} /><path d={uterusPath(12 + 24 * lining)} fill="#f8efe8" /></>)}
    {part('cervix', <rect x="404" y="244" width="32" height="34" rx="6" fill="#e2c1b2" stroke="#9a5f4c" strokeWidth="2.5" />)}
    {part('vagina', <path d="M400 276h40v92q0 10 -10 10h-20q-10 0 -10 -10z" fill="#f0d9cd" stroke="#9a5f4c" strokeWidth="2.5" />)}
    {children}
    {labels && <>
      <text x="250" y="68" textAnchor="middle" className="lab-label">Oviduct (fallopian tube)</text><line x1="250" y1="74" x2="262" y2="100" stroke={MUTED} strokeWidth="1.2" />
      <text x="250" y="232" textAnchor="middle" className="lab-label">Ovary</text>
      <Leader x={300} y={300} tx={372} ty={200} text="Uterus" anchor="end" />
      <Leader x={300} y={330} tx={402} ty={262} text="Cervix" anchor="end" />
      <Leader x={300} y={364} tx={398} ty={346} text="Vagina" anchor="end" />
    </>}
  </g>;
}

function EmbryoBall({ x, y, cells = 4, r = 7 }) {
  const pos = cells <= 1 ? [[0, 0]] : Array.from({ length: cells }, (_, i) => { const a = (i / cells) * Math.PI * 2; return [Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9]; });
  return <g transform={`translate(${x} ${y})`}>{pos.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={cells <= 1 ? r + 2 : r * 0.75} fill="#a7c792" stroke={DKGREEN} strokeWidth="1.5" />)}</g>;
}

function FemaleMode() {
  const [picked, setPicked] = useState('oviduct');
  const pb = usePlayback(9000);
  const t = pb.t;
  const stage = stageAt(FEMALE_STAGES, t);
  const info = FEMALE_PARTS[picked];
  const F = [285, 100];
  const toF = L_OVIDUCT.slice(0, 4);
  const toUterus = [F, [320, 108], [355, 122], [378, 142], [396, 170]];
  let egg = null;
  if (t > 0 && t < 42) {
    const [x, y] = t < 15 ? [lerp(250, 222, t / 15), lerp(186, 150, t / 15)] : pointAlong(toF, seg(t, 15, 42));
    egg = <circle cx={x} cy={y} r="9" fill="#f5e3c3" stroke={WARM} strokeWidth="2.5" />;
  } else if (t >= 42 && t < 68) {
    const [x, y] = pointAlong(toUterus, seg(t, 50, 68));
    egg = <EmbryoBall x={x} y={y} cells={t < 50 ? 1 : t < 56 ? 2 : t < 62 ? 4 : 8} r={8} />;
  } else if (t >= 68) {
    const grow = seg(t, 80, 100);
    egg = <g>{t >= 80 && <><ellipse cx="380" cy="178" rx="9" ry="20" fill="#b8574f" opacity="0.8" /><path d={`M388 178Q${400 + 6 * grow} 170 ${404 + 4 * grow} 180`} stroke="#b8574f" strokeWidth="3" fill="none" /></>}<EmbryoBall x={400 + 10 * grow} y={180} cells={8} r={9 + 12 * grow} /></g>;
  }
  const sperms = t >= 30 && t < 44 ? [0, 1, 2, 3, 4].map((i) => { const [x, y] = pointAlong(SPERM_UP, clamp(seg(t, 30, 42) * 1.25 - i * 0.06)); return <circle key={i} cx={x + i * 2} cy={y} r="3.5" fill={TEAL} />; }) : null;
  const ex = seg(t, 80, 100);
  return <>
    <Diagram label={`Schematic female reproductive system. ${stage.label}. Selected organ: ${info.label}.`}>
      <text x="20" y="32" className="lab-label muted">Schematic, front view</text>
      <FemaleSystem picked={picked} onPick={setPicked} lining={1}>{sperms}{egg}</FemaleSystem>
      {t >= 42 && t < 56 && <Leader x={150} y={110} tx={F[0] - 8} ty={F[1]} text="Zygote" anchor="end" />}
      {t >= 80 && <g className="repro-fade">
        <rect x="566" y="236" width="258" height="160" rx="10" fill={PAPER} stroke="#d6d2c8" />
        <text x="578" y="258" className="lab-label">Placenta (zoomed)</text>
        {[600, 660, 720, 780].map((x) => <ellipse key={x} cx={x} cy="296" rx="24" ry="14" fill="#e2a198" />)}
        <text x="578" y="282" className="lab-label muted">Mother’s blood spaces</text>
        {[615, 645, 690, 750].map((x) => <path key={x} d={`M${x} 372v-56q0 -10 8 -10t8 10v56`} fill="#cfe2bd" stroke={GREEN} strokeWidth="1.5" />)}
        <text x="578" y="390" className="lab-label muted">Villi (embryo’s side)</text>
        <path d="M718 300v34" stroke={WARM} strokeWidth="2.5" markerEnd="url(#repro-arrow-warm)" opacity={ex} />
        <path d="M770 344v-30" stroke={MUTED} strokeWidth="2.5" markerEnd="url(#repro-arrow)" opacity={ex} />
        <text x="706" y="350" textAnchor="end" className="lab-label repro-warm" opacity={ex}>glucose, O₂</text>
        <text x="814" y="362" textAnchor="end" className="lab-label muted" opacity={ex}>wastes</text>
      </g>}
      <Caption>{stage.label}</Caption>
    </Diagram>
    <div className="circuit-parts repro-actions" role="group" aria-label="Organs">
      {Object.entries(FEMALE_PARTS).map(([id, p]) => <Toggle key={id} on={picked === id} onClick={() => setPicked(id)}>{p.label}</Toggle>)}
    </div>
    <div className="optics-controls">
      <div className="repro-play-cell"><PlayButton pb={pb} /></div>
      <TimeRange pb={pb} label="Egg release → placenta" />
    </div>
    <div className="optics-results">
      <Result label={info.label} value={info.note} />
      <Result label="Stage" value={stage.label} />
      <Result label="Fertilisation happens in" value="The oviduct" />
    </div>
    <p className="optics-explanation">{t < 68
      ? 'One egg is released every month by one ovary and carried through the oviduct. Sperms travel up and may meet it there; the fertilised egg (zygote) divides into a ball of cells, the embryo.'
      : 'The embryo implants in the thick, blood-rich lining of the uterus. The placenta, a disc in the uterine wall, has villi on the embryo’s side and blood spaces on the mother’s side: glucose and oxygen pass to the embryo, wastes pass back. Development takes about nine months.'}</p>
  </>;
}

/* ---- Puberty ---- */

function PubertyMode() {
  const [age, setAge] = useState(12);
  const [timing, setTiming] = useState('average');
  const X = (a) => 70 + ((a - 6) / 14) * 470;
  const Y = (v) => 330 - v * 240;
  const curve = (fn) => Array.from({ length: 57 }, (_, i) => { const a = 6 + i * 0.25; return [X(a), Y(fn(a, timing))]; });
  const g = bodyGrowthRate(age, timing); const m = reproductiveMaturity(age, timing);
  const groups = ['Both', 'Girls', 'Boys'];
  let row = 0;
  return <>
    <Diagram label={`Age ${age}, ${timing} timing. Body growth rate ${Math.round(g * 100)} percent, reproductive maturity ${Math.round(m * 100)} percent.`}>
      <line x1="70" y1="330" x2="545" y2="330" stroke={INK} strokeWidth="1.5" /><line x1="70" y1="330" x2="70" y2="80" stroke={INK} strokeWidth="1.5" />
      {[6, 8, 10, 12, 14, 16, 18, 20].map((a) => <text key={a} x={X(a)} y="352" textAnchor="middle" className="lab-label muted">{a}</text>)}
      <text x="308" y="378" textAnchor="middle" className="lab-label muted">Age (years) · schematic, not to scale</text>
      <polyline points={poly(curve(bodyGrowthRate))} fill="none" stroke={TEAL} strokeWidth="4" />
      <polyline points={poly(curve(reproductiveMaturity))} fill="none" stroke={WARM} strokeWidth="4" />
      <text x="84" y="80" className="lab-label" style={{ fill: TEAL }}>Rate of body growth</text>
      <text x="530" y="100" textAnchor="end" className="lab-label" style={{ fill: WARM }}>Reproductive tissue matures</text>
      <line x1={X(age)} y1="70" x2={X(age)} y2="330" stroke={INK} strokeDasharray="5 4" />
      <circle cx={X(age)} cy={Y(g)} r="7" fill={TEAL} /><circle cx={X(age)} cy={Y(m)} r="7" fill={WARM} />
      <text x="580" y="40" className="lab-label">Changes that have begun</text>
      {groups.map((grp) => {
        const items = PUBERTY_CHANGES.filter((c) => c.group === grp);
        const y0 = 70 + row * 26; row += items.length + 1;
        return <g key={grp}>
          <text x="580" y={y0} className="lab-label muted">{grp}</text>
          {items.map((c, i) => { const on = m >= c.at; return <text key={c.text} x="596" y={y0 + 24 * (i + 1)} className={`lab-label repro-small${on ? '' : ' repro-off'}`}>{on ? '✓ ' : '· '}{c.text}</text>; })}
        </g>;
      })}
    </Diagram>
    <div className="optics-controls">
      <Range label="Age" value={age} display={`${age} years`} min={6} max={20} step={0.5} onChange={setAge} />
      <label>This person matures<select value={timing} onChange={(e) => setTiming(e.target.value)}><option value="early">Early</option><option value="average">Around the usual time</option><option value="late">Late</option></select></label>
    </div>
    <div className="optics-results">
      <Result label="Body growth" value={g > 0.7 ? 'Fast' : g > 0.3 ? 'Slowing down' : 'Nearly stopped'} />
      <Result label="Reproductive tissue" value={m < 0.2 ? 'Not yet maturing' : m < 0.85 ? 'Maturing: puberty' : 'Mature'} />
      <Result label="Changes begun" value={`${PUBERTY_CHANGES.filter((c) => m >= c.at).length} of ${PUBERTY_CHANGES.length}`} />
    </div>
    <p className="optics-explanation">While the body grows, its resources go mainly to growth. As general growth slows down, reproductive tissues begin to mature: this is puberty. The changes come slowly, not all at once and not at an exact age; they differ between people.</p>
  </>;
}

/* ---- Menstrual cycle (egg not fertilised) ---- */

function CycleMode() {
  const [day, setDay] = useState(3);
  const [menses, setMenses] = useState(5);
  const [fertilised, setFertilised] = useState(false);
  const [playing, setPlaying] = useState(false);
  const dayRef = useRef(day);
  dayRef.current = day;
  useEffect(() => {
    if (!playing) return undefined;
    if (prefersReducedMotion()) { setDay(CYCLE_DAYS); setPlaying(false); return undefined; }
    const id = setInterval(() => {
      if (dayRef.current >= CYCLE_DAYS) { setPlaying(false); return; }
      setDay((d) => Math.min(CYCLE_DAYS, d + 1));
    }, 380);
    return () => clearInterval(id);
  }, [playing]);
  const s = cycleState(day, { menstruationDays: menses, fertilised });
  const C = [190, 205]; const R = 140;
  const angleOf = (d) => ((d - 1) / CYCLE_DAYS) * Math.PI * 2 - Math.PI / 2;
  const at = (d, r) => [C[0] + r * Math.cos(angleOf(d)), C[1] + r * Math.sin(angleOf(d))];
  const arc = (d0, d1, r) => { const [x0, y0] = at(d0, r); const [x1, y1] = at(d1, r); return `M${x0} ${y0}A${r} ${r} 0 ${d1 - d0 > CYCLE_DAYS / 2 ? 1 : 0} 1 ${x1} ${y1}`; };
  const setFromPointer = (e) => {
    const pt = svgPoint(e);
    let a = Math.atan2(pt.y - C[1], pt.x - C[0]) + Math.PI / 2;
    if (a < 0) a += Math.PI * 2;
    setDay(Math.min(CYCLE_DAYS, Math.max(1, Math.round((a / (Math.PI * 2)) * CYCLE_DAYS) + 1)));
    setPlaying(false);
  };
  const [hx, hy] = at(day + 0.5, R - 34);
  const T = (x, y) => [304 + x * 0.8, -6 + y * 0.8]; // uterus panel: scale 0.8 about the panel
  const eggPos = s.egg === 'alive' ? T(232, 122) : null;
  return <>
    <Diagram label={`Day ${day} of a ${CYCLE_DAYS}-day cycle: ${s.phase}. Uterus lining ${Math.round(s.lining * 100)} percent thick. Egg ${s.egg}.`}>
      <g className="repro-hit" onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); setFromPointer(e); }} onPointerMove={(e) => { if (e.buttons) setFromPointer(e); }}>
        <circle cx={C[0]} cy={C[1]} r={R + 14} fill={PAPER} stroke="#d6d2c8" />
        <path d={arc(1, menses + 1, R)} stroke="#b65d53" strokeWidth="22" fill="none" />
        <path d={arc(menses + 1, fertilised ? EGG_RELEASE_DAY + 1 : CYCLE_DAYS + 0.999, R)} stroke="#e3b5a6" strokeWidth="22" fill="none" />
        {fertilised && <path d={arc(EGG_RELEASE_DAY + 1, CYCLE_DAYS + 0.999, R)} stroke="#a7c792" strokeWidth="22" fill="none" />}
        {Array.from({ length: CYCLE_DAYS }, (_, i) => { const [x0, y0] = at(i + 1, R - 14); const [x1, y1] = at(i + 1, R - 8); return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={MUTED} />; })}
        {[1, 7, 14, 21, 28].map((d) => { const [x, y] = at(d + 0.5, R - 30); return <text key={d} x={x} y={y + 5} textAnchor="middle" className="lab-label muted">{d}</text>; })}
        {(() => { const [x, y] = at(EGG_RELEASE_DAY + 0.5, R); return <circle cx={x} cy={y} r="9" fill="#f5e3c3" stroke={WARM} strokeWidth="2.5" />; })()}
        <line x1={C[0]} y1={C[1]} x2={hx} y2={hy} stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <circle cx={C[0]} cy={C[1]} r="40" fill={PAPER} stroke={INK} strokeWidth="1.5" />
        <text x={C[0]} y={C[1] - 2} textAnchor="middle" className="lab-label">Day</text>
        <text x={C[0]} y={C[1] + 20} textAnchor="middle" className="lab-label repro-big">{day}</text>
      </g>
      <text x="20" y="390" className="lab-label" style={{ fill: '#b65d53' }}>■ menstruation</text>
      <text x="160" y="390" className="lab-label" style={{ fill: '#c38a7b' }}>■ lining thickens</text>
      <text x="300" y="390" className="lab-label" style={{ fill: WARM }}>● egg released</text>
      <g transform="translate(304 -6) scale(0.8)">
        <FemaleSystem lining={s.lining} labels={false}>
          {s.phase === 'menstruation' && [0, 1, 2].map((i) => <circle key={i} className="repro-drip" style={{ animationDelay: `${i * 0.45}s` }} cx={420} cy={290} r="6" fill="#b65d53" />)}
          {fertilised && s.phase !== 'menstruation' && day > EGG_RELEASE_DAY && <EmbryoBall x={day >= 21 ? 404 : lerp(285, 396, (day - 15) / 6)} y={day >= 21 ? 176 : lerp(100, 170, (day - 15) / 6)} cells={8} r={9} />}
        </FemaleSystem>
      </g>
      {eggPos && <circle cx={eggPos[0]} cy={eggPos[1]} r="7" fill="#f5e3c3" stroke={WARM} strokeWidth="2.5" />}
      <text x="640" y="34" textAnchor="middle" className="lab-label">Uterus lining: {s.lining > 0.75 ? 'thick, spongy' : s.lining > 0.4 ? 'thickening' : 'thin'}</text>
      <text x="640" y="360" textAnchor="middle" className="lab-label muted">{s.phase === 'menstruation' ? 'Lining breaks and flows out' : s.egg === 'alive' ? 'Egg in the oviduct (lives about one day)' : fertilised && day > EGG_RELEASE_DAY ? (day >= 21 ? 'Embryo implanted: lining kept' : 'Zygote moving to the uterus') : s.egg === 'gone' ? 'Egg not fertilised: it has died' : 'Egg maturing in the ovary'}</text>
      <text x="640" y="384" textAnchor="middle" className="lab-label">{day === CYCLE_DAYS ? (fertilised ? 'Next: lining kept' : 'Next: menstruation') : ''}</text>
    </Diagram>
    <div className="circuit-parts repro-actions">
      <button type="button" className="repro-play" aria-pressed={playing} onClick={() => { if (day >= CYCLE_DAYS) setDay(1); setPlaying((p) => !p); }}>{playing ? '❚❚ Pause' : '▶ Run the month'}</button>
      <Toggle on={fertilised} onClick={() => setFertilised((f) => !f)}>{fertilised ? 'Egg fertilised this month' : 'Egg not fertilised'}</Toggle>
    </div>
    <div className="optics-controls">
      <Range label="Day of cycle" value={day} display={`Day ${day}`} min={1} max={CYCLE_DAYS} onChange={(v) => { setDay(v); setPlaying(false); }} />
      <Range label="Menstruation lasts" value={menses} display={`${menses} days`} min={2} max={8} onChange={setMenses} />
    </div>
    <div className="optics-results">
      <Result label="Phase" value={s.phase} />
      <Result label="Lining" value={`${Math.round(s.lining * 100)}% of full thickness`} />
      <Result label="End of this cycle" value={nextCycleStarts(fertilised)} />
    </div>
    <p className="optics-explanation">{fertilised
      ? 'When the egg is fertilised, the thick lining is needed to nourish the embryo, so it is kept and menstruation does not occur.'
      : 'Every month the uterus lining becomes thick and spongy to receive a fertilised egg. An unfertilised egg lives about one day; the lining is then not needed, so it slowly breaks and comes out through the vagina as blood and mucous. This menstruation lasts about two to eight days.'}</p>
  </>;
}

/* ---- Reproductive health ---- */

const ROUTE_NODES = {
  testis: [80, 110, 'Testis'], vas: [230, 110, 'Vas deferens'], penis: [380, 110, 'Penis'],
  vagina: [380, 270, 'Vagina'], cervix: [500, 270, 'Cervix'], uterus: [620, 270, 'Uterus'], oviduct: [750, 270, 'Oviduct'],
  ovary: [750, 110, 'Ovary'],
};
const SPERM_ROUTE = ['testis', 'vas', 'penis', 'vagina', 'cervix', 'uterus', 'oviduct'];

function HealthMode() {
  const [method, setMethod] = useState('none');
  const pb = usePlayback(5000);
  const m = contraceptive(method);
  const ok = fertilisationPossible(method);
  const route = SPERM_ROUTE.map((id) => ROUTE_NODES[id].slice(0, 2));
  const stopIndex = { vas: 1.5, penis: 2.5, cervix: 3.5, uterus: 5, oviduct: 5.5 }[m.blocksAt];
  const stopF = stopIndex === undefined ? 1 : lerp(fractionAt(route, Math.floor(stopIndex)), fractionAt(route, Math.ceil(stopIndex)), stopIndex % 1);
  const eggReleased = m.blocksAt !== 'ovary';
  const eggF = seg(pb.t, 20, 70);
  const met = ok && pb.t >= 100;
  const block = m.blocksAt && !['ovary', 'uterus'].includes(m.blocksAt) ? pointAlong(route, stopF) : null;
  const vertical = m.blocksAt === 'penis';
  return <>
    <div className="circuit-parts repro-picker" role="group" aria-label="Method">
      {CONTRACEPTIVES.map((c) => <Toggle key={c.id} on={method === c.id} onClick={() => { setMethod(c.id); pb.reset(); requestAnimationFrame(() => pb.play()); }}>{c.name}</Toggle>)}
    </div>
    <Diagram label={`${m.name}. ${m.category}. ${ok ? 'Sperm can reach the egg.' : 'Fertilisation is prevented.'} STD protection: ${m.stdProtection}.`}>
      <text x="20" y="32" className="lab-label muted">Route of sperm and egg (schematic)</text>
      <polyline points={poly(route)} fill="none" stroke="#d6d2c8" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
      <line x1="750" y1="135" x2="750" y2="245" stroke="#ecd2c8" strokeWidth="10" strokeLinecap="round" />
      {Object.entries(ROUTE_NODES).map(([id, [x, y, name]]) => <g key={id}>
        <rect x={x - 54} y={y - 22} width="108" height="44" rx="10" fill={PAPER} stroke={['testis', 'vas', 'penis'].includes(id) ? TEAL : ROSE} strokeWidth="2" />
        <text x={x} y={y + 5} textAnchor="middle" className="lab-label">{name}</text>
      </g>)}
      {pb.t > 0 && [0, 1, 2, 3, 4].map((i) => {
        const f = Math.min(stopF - 0.01 * i, clamp((pb.t / 100) * 1.1 - i * 0.05));
        if (f <= 0) return null;
        const [x, y] = pointAlong(route, f);
        return <circle key={i} cx={x} cy={y + (i - 2) * 3} r="5" fill={TEAL} opacity={f >= stopF - 0.06 && !ok ? 0.5 : 1} />;
      })}
      {eggReleased && pb.t > 20 && <circle cx="750" cy={lerp(140, m.blocksAt === 'oviduct' ? 250 : 255, eggF)} r="10" fill="#f5e3c3" stroke={WARM} strokeWidth="2.5" />}
      {!eggReleased && <text x="750" y="160" textAnchor="middle" className="lab-label repro-alert">No egg released</text>}
      {block && <g><rect x={block[0] - (vertical ? 32 : 7)} y={block[1] - (vertical ? 7 : 32)} width={vertical ? 64 : 14} height={vertical ? 14 : 64} rx="4" fill="#b65d53" /><text x={block[0] + (vertical ? 44 : 0)} y={block[1] + (vertical ? 5 : -40)} textAnchor={vertical ? 'start' : 'middle'} className="lab-label repro-alert">{m.id === 'condom' ? 'Barrier on the penis' : m.id === 'vaginal' ? 'Barrier in the vagina' : 'Blocked here'}</text></g>}
      {m.id === 'copper-t' && <g><path d="M600 214h40M620 214v36" stroke="#b87333" strokeWidth="6" strokeLinecap="round" /><text x="620" y="200" textAnchor="middle" className="lab-label repro-alert">Copper-T in the uterus</text></g>}
      <text x="420" y="370" textAnchor="middle" className="lab-label">{ok ? (met ? 'Sperm meets egg in the oviduct: pregnancy is possible' : 'Sperms move towards the egg…') : `Fertilisation prevented · ${m.category}`}</text>
      <text x="420" y="394" textAnchor="middle" className="lab-label muted">STD protection: {m.stdProtection === 'some' ? 'helps, to some extent' : m.stdProtection === 'not stated' ? 'not stated in NCERT' : 'none'}</text>
    </Diagram>
    <div className="optics-controls">
      <div className="repro-play-cell"><PlayButton pb={pb} /></div>
      <TimeRange pb={pb} label="Follow sperm and egg" />
    </div>
    <div className="repro-compare-wrap">
      <table className="repro-compare">
        <thead><tr><th>Method</th><th>Type</th><th>How it works</th><th>STDs</th></tr></thead>
        <tbody>{CONTRACEPTIVES.filter((c) => c.id !== 'none').map((c) => <tr key={c.id} className={c.id === method ? 'is-selected' : undefined}><td>{c.name}</td><td>{c.category}</td><td>{c.how}</td><td>{c.stdProtection === 'some' ? 'Helps, to some extent' : c.stdProtection === 'not stated' ? 'Not stated' : 'No'}</td></tr>)}</tbody>
      </table>
    </div>
    <div className="optics-results">
      <Result label="Sexually transmitted diseases (bacterial)" value={STDS.bacterial.join(', ')} />
      <Result label="Sexually transmitted diseases (viral)" value={STDS.viral.join(', ')} />
      {m.sideEffect && <Result label="Note" value={m.sideEffect} />}
    </div>
    <p className="optics-explanation">Pregnancy makes major demands on a woman’s body and mind, so contraceptive methods are used to avoid it. Only a barrier such as the condom also helps to reduce the spread of sexually transmitted diseases.</p>
  </>;
}

/* ---------------- mode registry and checks ---------------- */

const MODE_COMPONENT = {
  dna: DnaMode, variation: VariationMode, asexual: AsexualMode, fission: AsexualMode, fragmentation: AsexualMode, regeneration: AsexualMode,
  budding: AsexualMode, vegetative: AsexualMode, spores: AsexualMode, gametes: GametesMode, flower: FlowerMode, puberty: PubertyMode,
  male: MaleMode, female: FemaleMode, cycle: CycleMode, health: HealthMode,
};

const C = (value, label) => ({ value, label });
function checkFor(mode) {
  const checks = {
    dna: { question: 'Set copying errors high. Why do some cells turn grey and stop dividing?', choices: [C('drastic', 'Their DNA changed so much it cannot work with the cell apparatus'), C('food', 'They ran out of food'), C('species', 'They became a new species')], answer: 'drastic', explanation: 'Some variations are so drastic that the new DNA copy cannot work with the cellular apparatus it inherits; such a cell simply dies.' },
    variation: { question: 'Set variation to 0 and warm the water to 32 °C. What happens?', choices: [C('all', 'The whole population dies'), C('half', 'About half survive'), C('none', 'All survive')], answer: 'all', explanation: 'Identical individuals all have the same limit, so a drastic change in the niche can wipe out the population. Variation gives some a chance to survive.' },
    asexual: { question: 'Which organism makes many daughter cells at the same time?', choices: [C('plasmodium', 'Plasmodium'), C('amoeba', 'Amoeba'), C('hydra', 'Hydra')], answer: 'plasmodium', explanation: 'Plasmodium, the malarial parasite, divides by multiple fission into many daughter cells simultaneously.' },
    fission: { question: 'How does fission in Leishmania differ from Amoeba?', choices: [C('plane', 'Leishmania splits in a definite orientation; Amoeba in any plane'), C('many', 'Leishmania makes many cells at once'), C('bud', 'Leishmania forms a bud')], answer: 'plane', explanation: 'Leishmania has a whip-like structure at one end, so its binary fission occurs in a definite orientation. Amoeba can split in any plane.' },
    fragmentation: { question: 'Why can Spirogyra reproduce just by breaking up?', choices: [C('simple', 'Its filament is simple, so each fragment can grow by cell division'), C('organs', 'It has special reproductive organs'), C('spores', 'Each fragment is a spore')], answer: 'simple', explanation: 'Spirogyra has a relatively simple body organisation, so each fragment can grow into a new individual.' },
    regeneration: { question: 'You make 3 cuts in a Planaria. How many complete organisms grow?', choices: [C('4', '4'), C('3', '3'), C('1', '1')], answer: '4', explanation: '3 cuts give 4 pieces, and each piece regrows into a complete organism. This is regeneration, which organisms do not normally depend on to reproduce.' },
    budding: { question: 'How does a bud form on Hydra?', choices: [C('site', 'Repeated cell division at one specific site'), C('spore', 'A spore lands on the body'), C('split', 'The parent splits into two halves')], answer: 'site', explanation: 'In Hydra a bud develops as an outgrowth due to repeated cell division at one specific site, then detaches when mature.' },
    vegetative: { question: 'Which is an advantage of vegetative propagation given in NCERT?', choices: [C('similar', 'New plants are genetically similar to the parent and flower earlier'), C('variation', 'It creates more variation than seeds'), C('pollen', 'It needs pollen from another plant')], answer: 'similar', explanation: 'Plants raised this way bear flowers and fruits earlier and are similar enough to the parent to have all its characteristics. It also propagates seedless plants like banana and orange.' },
    spores: { question: 'Set the landing surface to dry. Why do the spores not grow?', choices: [C('moist', 'They need a moist surface; thick walls protect them until then'), C('light', 'They need bright light'), C('dead', 'Spores are always dead')], answer: 'moist', explanation: 'Spores are covered by thick walls that protect them until they come into contact with a moist surface and can begin to grow.' },
    gametes: { question: 'Turn meiosis off. What happens to the chromosome number each generation?', choices: [C('double', 'It doubles'), C('same', 'It stays the same'), C('half', 'It halves')], answer: 'double', explanation: 'If germ-cells were not made with half the DNA, each generation would have twice the DNA of the one before. Meiosis prevents this.' },
    flower: { question: 'After fertilisation, what does the ovary become?', choices: [C('fruit', 'The fruit'), C('seed', 'The seed'), C('embryo', 'The embryo')], answer: 'fruit', explanation: 'The ovary grows rapidly and ripens to form a fruit; the ovule becomes the seed and the zygote becomes the embryo.' },
    puberty: { question: 'From the graph, when do reproductive tissues begin to mature?', choices: [C('slow', 'As general body growth begins to slow down'), C('birth', 'Right from birth'), C('stop', 'Only after growth has fully stopped')], answer: 'slow', explanation: 'As the rate of general body growth begins to slow down, reproductive tissues begin to mature. This period in adolescence is called puberty.' },
    male: { question: 'Why are the testes in the scrotum, outside the abdominal cavity?', choices: [C('cool', 'Sperm formation needs a lower temperature'), C('urine', 'To store urine'), C('hormone', 'So they can stop making testosterone')], answer: 'cool', explanation: 'Sperm formation requires a temperature lower than the normal body temperature, so the testes lie outside the abdomen in the scrotum.' },
    female: { question: 'Play the journey. Where does fertilisation take place?', choices: [C('oviduct', 'In the oviduct'), C('uterus', 'In the uterus'), C('ovary', 'In the ovary')], answer: 'oviduct', explanation: 'Sperms travel up to the oviduct, where they may meet the egg. The zygote then moves on to the uterus.' },
    cycle: { question: 'With the egg not fertilised, why does menstruation occur?', choices: [C('lining', 'The thick lining is not needed, so it breaks down'), C('egg', 'Because an egg is being released'), C('embryo', 'Because an embryo implants')], answer: 'lining', explanation: 'The lining thickens each month to receive a fertilised egg. If the egg is not fertilised, the lining is not needed and breaks down as menstruation.' },
    health: { question: 'Will a copper-T protect a woman from sexually transmitted diseases?', choices: [C('no', 'No'), C('yes', 'Yes, fully'), C('bacterial', 'Only from bacterial ones')], answer: 'no', explanation: 'A copper-T is placed in the uterus to prevent pregnancy. It does not stop the transmission of infections; a condom helps with that to some extent.' },
  };
  return checks[mode];
}
