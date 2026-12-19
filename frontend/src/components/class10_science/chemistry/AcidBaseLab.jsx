import React, { useEffect, useRef, useState } from 'react';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import '../physics/OpticsLabs.css';
import './AcidBaseLab.css';
import {
  ACTIVITY_SALTS, ACIDS, BASES, BEAKER_MAX_ML, CARBONATES, COMMON_SUBSTANCES, CONDUCTIVITY_SAMPLES, EQUATIONS,
  INDICATORS, LAB_SOLUTIONS, POUR_ML, SALT_PH_SAMPLES, STOCK_MOLAR, TOOTH_DECAY_PH, ACID_RAIN_PH,
  beakerState, buildSalt, chlorAlkaliProducts, copperOxideState, formatEquation, hclNeededMl, hydrateState,
  indicatorResult, ionDots, ionsPerUnitVolume, isAcidRain, isToothDecaying, limewaterState, metalReaction, mixHex,
  prettyFormula, saltPH, stomachAfterAntacid, titrationState, universalIndicatorColour,
} from './acidBaseModel.js';

const TOPIC_MODE = {
  'understanding-acid-base-properties': 'indicators',
  'acids-bases-laboratory': 'indicators',
  'acids-bases-metals': 'metals',
  'metal-carbonates-acids': 'carbonates',
  'acid-base-neutralisation': 'titration',
  'metallic-oxides-acids': 'metal-oxide',
  'nonmetallic-oxides-bases': 'nonmetal-oxide',
  'common-acid-base-properties': 'conductivity',
  'acids-bases-water-solution': 'water',
  'strength-of-acid-base-solutions': 'phscale',
  'importance-of-ph': 'everyday',
  'more-about-salts': 'salts',
  'family-of-salts': 'salts',
  'ph-of-salts': 'saltph',
  'chemicals-from-common-salt': 'chloralkali',
  'crystals-of-salts': 'crystals',
};

const META = {
  indicators: ['Indicator bench', 'Pick an indicator, then click a test tube to add one drop.', 'Acid: blue litmus → red · Base: red litmus → blue'],
  metals: ['Metals with acids and bases', 'Choose a solution and a metal. Then bring a burning candle to the bubbles.', 'Acid + Metal → Salt + Hydrogen gas'],
  carbonates: ['Carbonates with dilute acid', 'Add dilute HCl and pass the gas through lime water.', 'Metal carbonate + Acid → Salt + CO₂ + Water'],
  titration: ['Neutralisation, drop by drop', 'Add HCl to NaOH with phenolphthalein until the pink colour just goes.', 'Base + Acid → Salt + Water'],
  'metal-oxide': ['Copper oxide in dilute acid', 'Add dilute HCl while stirring. Watch the black solid and the colour.', 'Metal oxide + Acid → Salt + Water'],
  'nonmetal-oxide': ['Carbon dioxide with a base', 'Pass CO₂ through lime water, a solution of the base Ca(OH)₂.', 'Base + Non-metallic oxide → Salt + Water'],
  conductivity: ['Which solutions conduct electricity?', 'Choose a solution and close the switch.', 'Acids give H⁺(aq) ions in water'],
  water: ['Acids need water to form ions', 'Test HCl gas with dry and wet blue litmus. Then dilute an acid.', 'HCl + H₂O → H₃O⁺ + Cl⁻'],
  phscale: ['pH scale beaker', 'Pour acid, base or water. Watch the indicator, the meter and the ions.', 'Lower pH → more H⁺(aq) ions'],
  everyday: ['pH in everyday life', 'Pick a place, then change its pH.', 'Tooth decay: pH < 5.5 · Acid rain: pH < 5.6'],
  salts: ['Family of salts', 'Choose an acid and a base to make a salt.', 'Acid + Base → Salt + Water'],
  saltph: ['pH of salts', 'Click a salt solution to add universal indicator.', 'Strong acid + weak base → pH < 7'],
  chloralkali: ['Chemicals from common salt', 'Pass current through brine, then follow each product.', '2NaCl + 2H₂O → 2NaOH + Cl₂ + H₂'],
  crystals: ['Are salt crystals really dry?', 'Heat the crystals, then add a few drops of water.', 'CuSO₄·5H₂O (blue) → CuSO₄ (white) + 5H₂O'],
};

export default function AcidBaseLab({ topicId, onSimulationActivity, paused }) {
  const mode = TOPIC_MODE[topicId] || 'indicators';
  const reduced = useReducedMotion();
  const [title, instruction, formula] = META[mode];
  const Mode = MODES[mode];
  return (
    <section className="optics-lab acb-lab" aria-label={title}>
      <div className="optics-lab-heading">
        <div><span className="optics-eyebrow">CLASS 10 · ACIDS, BASES AND SALTS</span><h2>{title}</h2><p>{instruction}</p></div>
        <span className="optics-formula">{formula}</span>
      </div>
      <Mode reduced={reduced} paused={paused} mode={mode} />
      <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[mode]} />
    </section>
  );
}

/* ---------------- hooks and shared drawing ---------------- */

function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const mq = typeof window !== 'undefined' ? window.matchMedia?.(query) : null;
    if (!mq) return undefined;
    const handler = () => setReduced(mq.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);
  return reduced;
}

// Animation clock in seconds. Frozen when reduced motion is on or the studio is paused.
function useClock(active) {
  const [t, setT] = useState(1.7);
  const tRef = useRef(1.7);
  useEffect(() => {
    if (!active) return undefined;
    let id;
    const start = performance.now() - tRef.current * 1000;
    const loop = (now) => { tRef.current = (now - start) / 1000; setT(tRef.current); id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
  return t;
}

// Calls onTick(dt) every frame while active.
function useTicker(active, onTick) {
  const ref = useRef(onTick);
  ref.current = onTick;
  useEffect(() => {
    if (!active) return undefined;
    let id;
    let last = performance.now();
    const loop = (now) => { const dt = Math.min(0.1, (now - last) / 1000); last = now; ref.current(dt); id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
}

function Stage({ label, interactive = false, children }) {
  return <div className="optics-diagram-wrap">
    <svg viewBox="0 0 840 410" role={interactive ? 'group' : 'img'} aria-label={label}>
      <rect width="840" height="410" rx="18" fill="#f0eee5" />
      {children}
    </svg>
    <p className="acb-sr" aria-live="polite">{label}</p>
  </div>;
}

function Parts({ label, children }) { return <div className="circuit-parts" role="group" aria-label={label}>{children}</div>; }
function Btn({ active, onClick, children, toggle = false, disabled }) {
  return <button type="button" className={active ? 'active' : ''} aria-pressed={toggle || active !== undefined ? !!active : undefined} onClick={onClick} disabled={disabled}>{children}</button>;
}
function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }
function Explain({ children }) { return <p className="optics-explanation">{children}</p>; }
function Eq({ x, y, eq, size, anchor = 'middle' }) { return <text x={x} y={y} textAnchor={anchor} className={size === 'big' ? 'acb-eq acb-eq-big' : 'acb-eq'}>{formatEquation(eq, { states: false })}</text>; }

function hit(onActivate, label) {
  return {
    role: 'button', tabIndex: 0, 'aria-label': label, className: 'acb-hit', onClick: onActivate,
    onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onActivate(); } },
  };
}

function Tube({ cx, top, width = 40, height = 170, level = 0.55, fill = '#eef3f3', children }) {
  const r = width / 2;
  const bottom = top + height - r;
  const ly = top + height * (1 - level);
  return <g>
    {level > 0 && <path d={`M${cx - r + 3} ${ly} V${bottom} A${r - 3} ${r - 3} 0 0 0 ${cx + r - 3} ${bottom} V${ly} Z`} fill={fill} className="acb-liquid" />}
    {children}
    <path d={`M${cx - r} ${top} V${bottom} A${r} ${r} 0 0 0 ${cx + r} ${bottom} V${top}`} fill="#ffffff22" stroke="#59666c" strokeWidth="2.5" />
    <path d={`M${cx - r - 4} ${top} H${cx + r + 4}`} stroke="#59666c" strokeWidth="3" strokeLinecap="round" />
  </g>;
}

function Beaker({ x, y, w, h, level, fill, children }) {
  const ly = y + h * (1 - level);
  return <g>
    {level > 0 && <rect x={x + 3} y={ly} width={w - 6} height={Math.max(0, y + h - ly - 3)} rx="5" fill={fill} className="acb-liquid" />}
    {children}
    <path d={`M${x - 8} ${y - 4} L${x} ${y} V${y + h - 8} Q${x} ${y + h} ${x + 8} ${y + h} H${x + w - 8} Q${x + w} ${y + h} ${x + w} ${y + h - 8} V${y}`} fill="#ffffff1a" stroke="#59666c" strokeWidth="3" strokeLinejoin="round" />
  </g>;
}

function Bubbles({ t, count, x, y0, y1, spread = 8, r = 4, fill = '#ffffffcc', stroke = '#6c8a92', speed = 45 }) {
  const height = y0 - y1;
  if (count <= 0 || height <= 0) return null;
  return <g>{Array.from({ length: count }, (_, i) => {
    const p = (t * speed + (i * height) / count) % height;
    const wobble = Math.sin(i * 2.1 + t * 2.4) * spread * (0.3 + (i % 3) / 3);
    return <circle key={i} cx={x + wobble + ((i * 13) % 9) - 4} cy={y0 - p} r={r * (0.7 + ((i * 7) % 5) / 8)} fill={fill} stroke={stroke} strokeWidth="1" />;
  })}</g>;
}

function Flame({ x, y, scale = 1, t = 0 }) {
  const s = scale * (1 + Math.sin(t * 9) * 0.05);
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 C-14 -12 -8 -30 0 -44 C8 -30 14 -12 0 0Z" fill="#f2a33a" />
    <path d="M0 -2 C-7 -10 -4 -20 0 -28 C4 -20 7 -10 0 -2Z" fill="#fbe08a" />
  </g>;
}

function Burner({ x, y, on, t }) {
  return <g>
    <rect x={x - 16} y={y} width="32" height="50" rx="3" fill="#8a939a" />
    <rect x={x - 30} y={y + 50} width="60" height="10" rx="3" fill="#6c757b" />
    {on && <Flame x={x} y={y} scale={0.9} t={t} />}
  </g>;
}

function spiral(n, cx, cy, r) {
  return Array.from({ length: n }, (_, i) => {
    const rr = r * Math.sqrt((i + 0.5) / Math.max(1, n));
    const a = (i + 0.5) * 2.39996;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  });
}

// Interleave particle kinds so no colour clumps in one ring.
function interleave(groups) {
  const out = [];
  const queues = groups.map(([kind, n]) => ({ kind, n }));
  let left = queues.reduce((s, q) => s + q.n, 0);
  while (left > 0) for (const q of queues) if (q.n > 0) { out.push(q.kind); q.n -= 1; left -= 1; }
  return out;
}

const ION_STYLE = {
  H: { fill: '#c84a3e', sign: '+' }, OH: { fill: '#3e6fb3', sign: '−' }, Na: { fill: '#8a6bb8', sign: '+' }, Cl: { fill: '#4f9a62', sign: '−' },
  water: { fill: '#c9d4d6', sign: '' }, weak: { fill: '#9aa3a8', sign: '' },
};

function Particles({ kinds, cx, cy, r, t, radius = 9 }) {
  const pts = spiral(kinds.length, cx, cy, r - radius - 4);
  return <g>{kinds.map((kind, i) => {
    const style = ION_STYLE[kind];
    const [px, py] = pts[i];
    const jx = Math.sin(t * 2 + i * 1.7) * 3;
    const jy = Math.cos(t * 1.6 + i * 2.3) * 3;
    return kind === 'weak'
      ? <ellipse key={i} cx={px + jx} cy={py + jy} rx={radius + 4} ry={radius - 2} fill={style.fill} />
      : <g key={i}><circle cx={px + jx} cy={py + jy} r={kind === 'water' ? radius - 2 : radius} fill={style.fill} />{style.sign && <text x={px + jx} y={py + jy + 4.5} textAnchor="middle" className="acb-sign">{style.sign}</text>}</g>;
  })}</g>;
}

function Legend({ x, y, items }) {
  let cursor = x;
  return <g>{items.map(([kind, label]) => {
    const at = cursor;
    cursor += 34 + label.length * 8.5;
    return <g key={label}><circle cx={at + 8} cy={y - 5} r="7" fill={ION_STYLE[kind].fill} /><text x={at + 20} y={y} className="acb-t">{label}</text></g>;
  })}</g>;
}

function PHBar({ x, y, w, pH, label }) {
  const stops = Array.from({ length: 15 }, (_, i) => i);
  const mx = x + (Math.min(14, Math.max(0, pH)) / 14) * w;
  return <g>
    <defs><linearGradient id={`acb-ph-${x}-${y}`}>{stops.map((s) => <stop key={s} offset={`${(s / 14) * 100}%`} stopColor={universalIndicatorColour(s)} />)}</linearGradient></defs>
    <rect x={x} y={y} width={w} height="14" rx="4" fill={`url(#acb-ph-${x}-${y})`} />
    {[0, 7, 14].map((s) => <text key={s} x={x + (s / 14) * w} y={y + 32} textAnchor="middle" className="acb-t">{s}</text>)}
    <path d={`M${mx} ${y - 2} l-7 -12 h14z`} fill="#29343b" />
    {label && <text x={mx} y={y - 19} textAnchor="middle" className="acb-t acb-strong">{label}</text>}
  </g>;
}

/* ---------------- Mode: indicator bench (2.1, 2.1.1) ---------------- */

const INDICATOR_RULE = {
  'red-litmus': 'Red litmus turns blue in a base. It stays red in an acid and in water.',
  'blue-litmus': 'Blue litmus turns red in an acid. It stays blue in a base and in water.',
  phenolphthalein: 'Phenolphthalein stays colourless in an acid and in water. It turns pink in a base.',
  'methyl-orange': 'Methyl orange turns red in an acid and yellow in a base.',
  turmeric: 'Turmeric is yellow. A base turns it reddish-brown, like a curry stain scrubbed with soap.',
  onion: 'Onion is an olfactory indicator: its smell cannot be detected in a base, but stays in an acid.',
  vanilla: 'Vanilla essence is an olfactory indicator: its smell goes in a base and stays in an acid.',
  clove: 'Clove oil is an olfactory indicator: its smell goes in a base and stays in an acid.',
};

function IndicatorMode({ reduced, paused }) {
  const [indicatorId, setIndicatorId] = useState('blue-litmus');
  const [tested, setTested] = useState({});
  const [last, setLast] = useState(null);
  const t = useClock(!reduced && !paused && Object.keys(tested).length > 0);
  const indicator = INDICATORS.find((i) => i.id === indicatorId);
  const lastSolution = last && LAB_SOLUTIONS.find((s) => s.id === last.id);
  const lastResult = last && indicatorResult(last.indicator, lastSolution.nature);
  const lastIndicator = last && INDICATORS.find((i) => i.id === last.indicator);
  const describe = lastResult ? `${lastIndicator.name} in ${lastSolution.name}: ${lastResult.odour ? (lastResult.odour === 'goes' ? 'smell goes' : 'smell stays') : lastResult.colourName}` : 'Ten test tubes of colourless solutions';
  const add = (id) => { setTested((prev) => ({ ...prev, [id]: indicatorId })); setLast({ id, indicator: indicatorId, key: Date.now() }); };
  const count = Object.keys(tested).length;
  return <>
    <Parts label="Indicator">{INDICATORS.map((i) => <Btn key={i.id} active={i.id === indicatorId} onClick={() => setIndicatorId(i.id)}>{i.name}</Btn>)}</Parts>
    <Stage interactive label={`Indicator bench. ${describe}.`}>
      <text x="420" y="38" textAnchor="middle" className="lab-label">Click a tube to add a drop of {indicator.name.toLowerCase()}</text>
      {LAB_SOLUTIONS.map((s, i) => {
        const cx = 52 + i * 82;
        const usedIndicator = tested[s.id];
        const result = usedIndicator ? indicatorResult(usedIndicator, s.nature) : null;
        const fill = result?.hex || '#eef3f3';
        const isLast = last?.id === s.id;
        return <g key={s.id} {...hit(() => add(s.id), `Add ${indicator.name} to ${s.name}`)}>
          <rect x={cx - 38} y="60" width="76" height="300" fill="transparent" />
          {isLast && <g key={last.key}><path d={`M${cx - 6} 58 h12 v18 l-6 10 l-6 -10z`} fill="#7d8a90" /><circle cx={cx} cy="96" r="5" fill={result?.hex || '#bcd0d6'} className="acb-drop" /></g>}
          <Tube cx={cx} top={110} height={180} fill={fill} />
          {result?.odour === 'stays' && [0, 1, 2].map((k) => <path key={k} d={`M${cx - 12 + k * 12} 104 q-6 -10 0 -20 q6 -10 0 -20`} fill="none" stroke="#8b6a3e" strokeWidth="2" opacity={0.5 + 0.4 * Math.sin(t * 3 + k)} />)}
          {result?.odour === 'goes' && <text x={cx} y="98" textAnchor="middle" className="acb-t">no smell</text>}
          <text x={cx} y="322" textAnchor="middle" className="acb-formula">{prettyFormula(s.formula)}</text>
          {result && <text x={cx} y="344" textAnchor="middle" className="acb-t">{result.odour ? (result.odour === 'goes' ? 'smell gone' : 'smell stays') : result.colourName}</text>}
        </g>;
      })}
      <text x="420" y="390" textAnchor="middle" className="acb-t">Distilled water (last tube) is neutral.</text>
    </Stage>
    <Parts label="Bench"><Btn onClick={() => { setTested({}); setLast(null); }}>Wash all tubes</Btn></Parts>
    <div className="optics-results">
      <Result label="Tubes tested" value={`${count} of ${LAB_SOLUTIONS.length}`} />
      <Result label="Last observation" value={lastResult ? `${prettyFormula(lastSolution.formula)}: ${lastResult.odour ? (lastResult.odour === 'goes' ? 'smell gone' : 'smell stays') : lastResult.colourName}` : '—'} />
      <Result label="So the solution is" value={lastSolution ? (lastSolution.nature === 'acid' ? 'an acid' : lastSolution.nature === 'base' ? 'a base' : 'neutral') : '—'} />
    </div>
    <Explain>{INDICATOR_RULE[indicatorId]}</Explain>
  </>;
}

/* ---------------- Mode: metals (2.1.2) ---------------- */

const REAGENTS = [['h2so4', 'Dilute H₂SO₄'], ['hcl', 'Dilute HCl'], ['ch3cooh', 'Dilute CH₃COOH'], ['naoh', 'NaOH solution']];

function MetalsMode({ reduced, paused }) {
  const [reagent, setReagent] = useState('h2so4');
  const [metal, setMetal] = useState('zn');
  const [warm, setWarm] = useState(false);
  const [candle, setCandle] = useState(false);
  const reaction = metalReaction(reagent, metal, warm);
  const t = useClock(!reduced && !paused);
  const count = reaction.reacts ? Math.round(reaction.rate * 1.6) : 0;
  const soapCount = reaction.reacts ? Math.max(2, Math.round(reaction.rate / 1.5)) : 0;
  const label = reaction.reacts
    ? `${metal === 'zn' ? 'Zinc' : 'Magnesium'} in ${REAGENTS.find((r) => r[0] === reagent)[1]} gives hydrogen bubbles${candle ? ' that burn with a pop near the candle' : ''}.`
    : `No gas. ${reaction.reason}`;
  return <>
    <Parts label="Solution">{REAGENTS.map(([id, name]) => <Btn key={id} active={reagent === id} onClick={() => setReagent(id)}>{name}</Btn>)}</Parts>
    <Stage label={label}>
      {/* stand and test tube */}
      <rect x="60" y="60" width="10" height="300" fill="#9a8f80" /><rect x="40" y="360" width="140" height="10" fill="#9a8f80" /><rect x="65" y="150" width="100" height="8" fill="#9a8f80" />
      <Tube cx={170} top={110} height={190} width={46} level={0.5}>
        {metal === 'zn'
          ? [0, 1, 2, 3].map((k) => <path key={k} d={`M${152 + k * 10} ${287 - (k % 2) * 7} l6 -8 l8 3 l-1 9 l-9 3z`} fill="#8c969c" stroke="#5f686d" />)
          : <rect x="160" y="200" width="6" height="90" fill="#b8bec2" stroke="#7d868b" transform="rotate(12 163 245)" />}
        <Bubbles t={t} count={count} x={170} y0={282} y1={210} spread={10} r={3.2} />
      </Tube>
      <rect x="155" y="98" width="30" height="16" rx="3" fill="#a77d56" />
      <path d="M170 98 V70 H430 V300" fill="none" stroke="#8fa1a8" strokeWidth="6" strokeLinejoin="round" />
      {reagent === 'naoh' && <Burner x={170} y={318} on={warm} t={t} />}
      {/* soap solution trough */}
      <path d="M360 300 h160 v36 q0 12 -12 12 h-136 q-12 0 -12 -12z" fill="#dfe9ec" stroke="#59666c" strokeWidth="2.5" />
      <text x="440" y="378" textAnchor="middle" className="acb-t">Soap solution</text>
      {soapCount > 0 && Array.from({ length: soapCount }, (_, i) => {
        const p = ((t * 0.28 + i / soapCount) % 1);
        const bx = 440 + p * 170;
        const by = 292 - p * 170 - Math.sin(p * 6 + i) * 8;
        const nearCandle = candle && p > 0.72;
        return nearCandle
          ? <g key={i}><circle cx={bx} cy={by} r={16 * (p - 0.6) * 4} fill="#f6c35a" opacity={Math.max(0, 1 - (p - 0.72) * 3.5)} />{p < 0.85 && <text x={bx} y={by - 22} textAnchor="middle" className="lab-label">pop!</text>}</g>
          : <circle key={i} cx={bx} cy={by} r="13" fill="#ffffff88" stroke="#7aa0ae" strokeWidth="1.5" />;
      })}
      {/* candle */}
      <g opacity={candle ? 1 : 0.35}>
        <rect x="648" y="160" width="22" height="120" rx="3" fill="#efe5c8" stroke="#b9a77c" />
        <rect x="628" y="280" width="62" height="10" rx="3" fill="#b9a77c" />
        {candle && <Flame x={659} y={158} t={t} />}
      </g>
      <text x="659" y="318" textAnchor="middle" className="acb-t">{candle ? 'Burning candle' : 'Candle (not near)'}</text>
      <text x="170" y="52" textAnchor="middle" className="acb-t">{metal === 'zn' ? 'Zinc granules' : 'Magnesium ribbon'} + {REAGENTS.find((r) => r[0] === reagent)[1]}</text>
      {reaction.equation && reaction.reacts && <Eq x={600} y={52} eq={reaction.equation} />}
      {!reaction.reacts && <text x="600" y="52" textAnchor="middle" className="acb-t acb-strong">No gas</text>}
    </Stage>
    <Parts label="Apparatus">
      <Btn active={metal === 'zn'} onClick={() => setMetal('zn')}>Zinc granules</Btn>
      <Btn active={metal === 'mg'} onClick={() => setMetal('mg')}>Magnesium ribbon</Btn>
      {reagent === 'naoh' && <Btn toggle active={warm} onClick={() => setWarm((v) => !v)}>Warm with burner</Btn>}
      <Btn toggle active={candle} onClick={() => setCandle((v) => !v)}>Bring burning candle near bubbles</Btn>
    </Parts>
    <div className="optics-results">
      <Result label="Gas" value={reaction.reacts ? 'Hydrogen (H₂)' : 'None'} />
      <Result label="Salt formed" value={reaction.reacts ? reaction.salt : '—'} />
      <Result label="Fizzing" value={!reaction.reacts ? 'None' : reaction.rate >= 6 ? 'Vigorous' : 'Slow'} />
      <Result label="Candle test" value={reaction.reacts && candle ? 'Gas burns with a pop' : '—'} />
    </div>
    <Explain>{!reaction.reacts ? reaction.reason
      : reagent === 'naoh' ? 'Zinc also gives hydrogen with warm NaOH and forms sodium zincate, Na₂ZnO₂. Such reactions are not possible with all metals.'
        : reagent === 'ch3cooh' ? 'Acetic acid gives fewer H⁺ ions than HCl at the same concentration, so the fizzing is slower. The gas is still hydrogen.'
          : 'The metal displaces hydrogen from the acid as hydrogen gas and forms a salt. Hydrogen burns with a pop sound.'}</Explain>
  </>;
}

/* ---------------- Mode: carbonates (2.1.3) ---------------- */

function CarbonatesMode({ reduced, paused }) {
  const [carbonate, setCarbonate] = useState('na2co3');
  const [co2, setCo2] = useState(0);
  const [pending, setPending] = useState(0);
  const [acidAdded, setAcidAdded] = useState(0);
  const fizzing = pending > 0.001;
  const t = useClock(!reduced && !paused && fizzing);
  useTicker(fizzing && !paused, (dt) => {
    const d = Math.min(pending, dt * 0.45);
    setPending((p) => Math.max(0, p - d));
    setCo2((c) => c + d);
  });
  const lime = limewaterState(co2);
  const item = CARBONATES.find((c) => c.id === carbonate);
  const addAcid = () => {
    setAcidAdded((n) => n + 1);
    if (reduced) setCo2((c) => c + 1); else setPending((p) => p + 1);
  };
  const choose = (id) => { setCarbonate(id); setCo2(0); setPending(0); setAcidAdded(0); };
  const limeFill = mixHex('#e9f1f2', '#fbfaf4', lime.turbidity);
  const stageText = { clear: 'clear', milky: 'milky', clearing: 'clearing', 'clear-again': 'clear again' }[lime.stage];
  return <>
    <Parts label="Solid in test tube">{CARBONATES.map((c) => <Btn key={c.id} active={carbonate === c.id} onClick={() => choose(c.id)}>{c.label}</Btn>)}</Parts>
    <Stage label={`${item.name} with ${acidAdded} additions of dilute HCl. Lime water is ${stageText}.`}>
      <Tube cx={190} top={110} height={200} width={50} level={acidAdded ? 0.42 : 0.12} fill={acidAdded ? '#eef3f3' : '#f7f6f0'}>
        {Array.from({ length: Math.max(0, 9 - acidAdded * 2) }, (_, i) => <circle key={i} cx={176 + (i % 4) * 9} cy={296 - Math.floor(i / 4) * 7} r="5" fill={carbonate === 'caco3' ? '#efe6d2' : '#ffffff'} stroke="#c9c2b2" />)}
        {fizzing && <Bubbles t={t} count={12} x={190} y0={298} y1={232} spread={12} r={3} />}
      </Tube>
      <rect x="174" y="98" width="32" height="16" rx="3" fill="#a77d56" />
      <path d="M190 98 V70 H560 V300" fill="none" stroke="#8fa1a8" strokeWidth="6" strokeLinejoin="round" />
      <Tube cx={560} top={150} height={200} width={56} level={0.7} fill={limeFill}>
        {lime.turbidity > 0.05 && Array.from({ length: Math.round(lime.turbidity * 28) }, (_, i) => <circle key={i} cx={540 + ((i * 17) % 40)} cy={215 + ((i * 29) % 120)} r="2.2" fill="#ffffff" stroke="#d8d4c6" strokeWidth=".6" />)}
        {fizzing && <Bubbles t={t} count={6} x={560} y0={300} y1={220} spread={6} r={4} />}
      </Tube>
      <text x="190" y="345" textAnchor="middle" className="acb-t">{item.label}</text>
      <text x="560" y="385" textAnchor="middle" className="acb-t">Lime water, Ca(OH)₂: {stageText}</text>
      <text x="375" y="60" textAnchor="middle" className="acb-t">CO₂ gas →</text>
      <g transform="translate(640 120)">
        <text x="0" y="0" className="acb-t acb-strong">CO₂ passed</text>
        <rect x="0" y="12" width="150" height="14" rx="4" fill="#fffefa" stroke="#d6d2c8" />
        <rect x="0" y="12" width={Math.min(150, (co2 / 4) * 150)} height="14" rx="4" fill="#8aa8b0" />
        <line x1="75" y1="8" x2="75" y2="30" stroke="#29343b" />
        <text x="75" y="48" textAnchor="middle" className="acb-t">all Ca(OH)₂ used</text>
      </g>
      {acidAdded > 0 && <Eq x={420} y={32} eq={EQUATIONS[item.equation]} />}
    </Stage>
    <Parts label="Actions"><Btn onClick={addAcid}>Add 2 mL dilute HCl</Btn></Parts>
    <div className="optics-results">
      <Result label="Gas" value={acidAdded ? 'Carbon dioxide (CO₂)' : '—'} />
      <Result label="Lime water" value={lime.stage === 'clear-again' ? 'Clear again: Ca(HCO₃)₂ dissolves' : lime.stage === 'clear' ? 'Clear' : 'Milky: white CaCO₃'} />
      <Result label="Equation in lime water" value={co2 > 2 ? formatEquation(EQUATIONS.limewaterExcess, { states: false }) : formatEquation(EQUATIONS.limewater, { states: false })} />
    </div>
    <Explain>{co2 === 0 ? 'Add dilute HCl. Every metal carbonate and hydrogencarbonate reacts with an acid to give a salt, carbon dioxide and water.'
      : co2 <= 2 ? 'Carbon dioxide reacts with lime water to form white calcium carbonate, so the lime water turns milky.'
        : 'With excess carbon dioxide, calcium carbonate changes to calcium hydrogencarbonate, which is soluble in water. The milkiness goes.'}</Explain>
  </>;
}

/* ---------------- Mode: titration (2.1.4) ---------------- */

function TitrationMode({ reduced, paused }) {
  const [naohMl, setNaohMl] = useState(10);
  const [hclMl, setHclMl] = useState(0);
  const [extraNaoh, setExtraNaoh] = useState(0);
  const [drop, setDrop] = useState(null);
  const t = useClock(!reduced && !paused);
  const s = titrationState({ naohMl, hclMl, extraNaohMl: extraNaoh });
  const needed = hclNeededMl(naohMl);
  const flaskFill = s.phenolphthalein.hex;
  const unit = 0.1; // mmol per particle
  const kinds = interleave([
    ['Na', Math.round(s.ohMmol / unit)], ['Cl', Math.round(s.hMmol / unit)], ['OH', Math.round(s.excessOH / unit)],
    ['H', Math.round(s.excessH / unit)], ['water', Math.round(s.waterMmol / unit)],
  ]);
  const add = (ml, kind) => {
    if (kind === 'hcl') setHclMl((v) => v + ml); else setExtraNaoh((v) => v + ml);
    setDrop({ kind, key: Date.now() });
  };
  const changeVolume = (ml) => { setNaohMl(ml); setHclMl(0); setExtraNaoh(0); setDrop(null); };
  const buretteLevel = Math.max(0.05, 1 - hclMl / 40);
  const state = s.neutral ? 'neutral, colourless' : s.excessOH > 0 ? 'basic, pink' : 'acidic, colourless';
  return <>
    <Parts label="NaOH in the flask"><Btn active={naohMl === 10} onClick={() => changeVolume(10)}>10 mL NaOH</Btn><Btn active={naohMl === 20} onClick={() => changeVolume(20)}>20 mL NaOH</Btn></Parts>
    <Stage label={`${naohMl} mL NaOH with phenolphthalein. ${hclMl} mL HCl added. Solution is ${state}, pH ${s.pH.toFixed(1)}.`}>
      {/* burette */}
      <rect x="282" y="24" width="36" height="200" rx="4" fill="#fffefa" stroke="#59666c" strokeWidth="2.5" />
      <rect x="285" y={24 + 197 * (1 - buretteLevel)} width="30" height={197 * buretteLevel} fill="#e6eef0" />
      {[0, 1, 2, 3, 4].map((k) => <line key={k} x1="282" x2="296" y1={44 + k * 40} y2={44 + k * 40} stroke="#59666c" />)}
      <rect x="294" y="224" width="12" height="18" fill="#59666c" /><rect x="282" y="230" width="36" height="6" rx="2" fill="#7d8a90" />
      <text x="330" y="40" className="acb-t">HCl (0.1 M)</text>
      {drop && <circle key={drop.key} cx="300" cy="250" r="5" fill={drop.kind === 'hcl' ? '#d6e4e8' : '#e7dcf0'} stroke="#7aa0ae" className="acb-drop" />}
      {drop?.kind === 'naoh' && <text x="200" y="250" className="acb-t">NaOH drop</text>}
      {/* conical flask */}
      <path d="M285 262 V292 L225 372 Q220 382 232 382 H368 Q380 382 375 372 L315 292 V262" fill="#ffffff22" stroke="#59666c" strokeWidth="3" />
      <path d={`M${300 - 15 - 40} ${325} L232 372 Q228 379 236 379 H364 Q372 379 368 372 L${300 + 15 + 40} 325Z`} fill={flaskFill} className="acb-liquid" />
      <text x="300" y="404" textAnchor="middle" className="acb-t">NaOH + phenolphthalein</text>
      <g transform="translate(70 120)"><rect width="120" height="62" rx="6" fill="#29343b" /><text x="60" y="26" textAnchor="middle" className="acb-meter-small">pH meter</text><text x="60" y="52" textAnchor="middle" className="acb-meter">{s.pH.toFixed(1)}</text></g>
      <path d="M190 160 C230 160 250 250 280 340" fill="none" stroke="#29343b" strokeWidth="2" />
      {/* particle zoom */}
      <circle cx="610" cy="185" r="140" fill="#fffefa" stroke="#7d8a90" strokeWidth="2" />
      <line x1="372" y1="350" x2="480" y2="270" stroke="#7d8a90" strokeDasharray="5 5" />
      <Particles kinds={kinds} cx={610} cy={185} r={140} t={t} />
      <Legend x={442} y={350} items={[['Na', 'Na⁺'], ['OH', 'OH⁻'], ['H', 'H⁺'], ['Cl', 'Cl⁻'], ['water', 'H₂O']]} />
      <text x="610" y="385" textAnchor="middle" className="acb-t">H⁺ + OH⁻ → H₂O · each dot = 0.1 mmol</text>
    </Stage>
    <Parts label="Burette">
      <Btn onClick={() => add(0.5, 'hcl')}>Add 1 drop HCl (0.5 mL)</Btn>
      <Btn onClick={() => add(2, 'hcl')}>Add 2 mL HCl</Btn>
      <Btn onClick={() => add(0.5, 'naoh')} disabled={hclMl === 0}>Add 1 drop NaOH</Btn>
    </Parts>
    <div className="optics-results">
      <Result label="HCl added" value={`${hclMl} mL`} />
      <Result label="Colour" value={s.phenolphthalein.name} />
      <Result label="pH" value={s.pH.toFixed(1)} />
      <Result label="Left over" value={s.neutral ? 'Only salt + water' : s.excessOH > 0 ? `${(s.excessOH * 1000).toFixed(0)} µmol OH⁻` : `${(s.excessH * 1000).toFixed(0)} µmol H⁺`} />
    </div>
    <Explain>{s.neutral ? `Neutralised at ${needed} mL HCl. Every OH⁻ ion has reacted with an H⁺ ion to form water. NaCl stays in solution.`
      : s.excessOH > 0 ? (extraNaoh > 0 ? 'The added NaOH is more than the acid, so OH⁻ ions are left and the pink colour returns.' : 'OH⁻ ions are still left, so phenolphthalein stays pink. Add HCl drop by drop.')
        : 'There is now excess acid, so phenolphthalein is colourless. Add a drop of NaOH and watch the pink colour.'}</Explain>
  </>;
}

/* ---------------- Mode: oxides (2.1.5, 2.1.6) ---------------- */

function OxidesMode({ reduced, paused, mode }) {
  const [sub, setSub] = useState(mode === 'nonmetal-oxide' ? 'co2' : 'cuo');
  const [hclUnits, setHclUnits] = useState(0);
  const [co2, setCo2] = useState(0);
  const [pending, setPending] = useState(0);
  const [pourKey, setPourKey] = useState(0);
  const bubbling = pending > 0.001;
  const t = useClock(!reduced && !paused && (sub === 'co2' ? bubbling : hclUnits > 0));
  useTicker(bubbling && !paused, (dt) => {
    const d = Math.min(pending, dt * 0.4);
    setPending((p) => Math.max(0, p - d));
    setCo2((c) => c + d);
  });
  const cuo = copperOxideState(hclUnits);
  const lime = limewaterState(co2);
  const passCo2 = () => { if (reduced) setCo2((c) => c + 0.5); else setPending((p) => p + 0.5); };
  const isCuo = sub === 'cuo';
  const powder = Math.round(cuo.remaining * 6);
  return <>
    <Parts label="Oxide"><Btn active={isCuo} onClick={() => setSub('cuo')}>Copper oxide + dilute HCl</Btn><Btn active={!isCuo} onClick={() => setSub('co2')}>CO₂ + lime water</Btn></Parts>
    <Stage label={isCuo ? `Copper oxide with dilute HCl. ${Math.round(cuo.fraction * 100)} percent dissolved; solution ${cuo.fraction > 0 ? 'blue-green' : 'colourless'}.` : `Carbon dioxide through lime water. Lime water is ${lime.stage.replace('-', ' ')}.`}>
      {isCuo ? <>
        {pourKey > 0 && <rect key={pourKey} x="300" y="60" width="8" height="150" fill="#d6e4e8" className="acb-pour" />}
        <path d="M262 30 h80 v28 l-30 10 h-30z" fill="#e6eef0" stroke="#59666c" strokeWidth="2" /><text x="302" y="22" textAnchor="middle" className="acb-t">Dilute HCl</text>
        <Beaker x={190} y={130} w={240} h={220} level={hclUnits ? Math.min(0.75, 0.2 + hclUnits * 0.07) : 0.02} fill={cuo.colour}>
          {Array.from({ length: powder }, (_, i) => <circle key={i} cx={225 + ((i * 37) % 170)} cy={340 - ((i * 11) % 12)} r="5" fill="#1f2326" />)}
        </Beaker>
        {hclUnits > 0 && <line x1={310 + Math.sin(t * 3) * 40} y1="110" x2={310 - Math.sin(t * 3) * 25} y2="340" stroke="#b9a77c" strokeWidth="6" strokeLinecap="round" />}
        <text x="310" y="385" textAnchor="middle" className="acb-t">{cuo.remaining > 0 ? `Black copper oxide left: ${Math.round((1 - cuo.fraction) * 100)}%` : 'All copper oxide dissolved'}</text>
        <g transform="translate(520 120)">
          <text className="lab-label">Same pattern</text>
          <text y="40" className="acb-t">Base + Acid → Salt + Water</text>
          <text y="70" className="acb-t acb-strong">Metal oxide + Acid → Salt + Water</text>
          <text y="120" className="acb-eq">{formatEquation(EQUATIONS.cuoHcl, { states: false })}</text>
          <rect y="150" width="34" height="22" rx="4" fill={cuo.colour} stroke="#59666c" /><text x="44" y="166" className="acb-t">copper(II) chloride: blue-green</text>
        </g>
      </> : <>
        <Beaker x={70} y={170} w={150} h={170} level={0.5} fill="#eef3f3">
          {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${90 + i * 17} 336 l7 -9 l9 4 l-2 7z`} fill="#e8e3d6" stroke="#b9b29f" />)}
          {bubbling && <Bubbles t={t} count={10} x={145} y0={330} y1={262} spread={30} r={3} />}
        </Beaker>
        <text x="145" y="370" textAnchor="middle" className="acb-t">Marble chips + HCl</text>
        <rect x="120" y="156" width="50" height="14" rx="3" fill="#a77d56" />
        <path d="M145 156 V110 H470 V300" fill="none" stroke="#8fa1a8" strokeWidth="6" strokeLinejoin="round" />
        <Tube cx={470} top={160} height={190} width={60} level={0.7} fill={mixHex('#e9f1f2', '#fbfaf4', lime.turbidity)}>
          {lime.turbidity > 0.05 && Array.from({ length: Math.round(lime.turbidity * 26) }, (_, i) => <circle key={i} cx={450 + ((i * 17) % 40)} cy={225 + ((i * 29) % 110)} r="2.2" fill="#fff" stroke="#d8d4c6" strokeWidth=".6" />)}
          {bubbling && <Bubbles t={t} count={6} x={470} y0={312} y1={226} spread={6} r={4} />}
        </Tube>
        <text x="470" y="390" textAnchor="middle" className="acb-t">Lime water, Ca(OH)₂ (a base)</text>
        <g transform="translate(560 120)">
          <text className="lab-label">Same pattern</text>
          <text y="40" className="acb-t">Base + Acid → Salt + Water</text>
          <text y="70" className="acb-t acb-strong">Base + Non-metallic oxide →</text>
          <text y="92" className="acb-t acb-strong">Salt + Water</text>
          <text y="140" className="acb-eq">{formatEquation(EQUATIONS.limewater, { states: false })}</text>
          <text y="166" className="acb-t">CaCO₃ is the salt (white solid)</text>
        </g>
      </>}
    </Stage>
    <Parts label="Actions">
      {isCuo
        ? <Btn onClick={() => { setHclUnits((u) => u + 2); setPourKey(Date.now()); }} disabled={cuo.remaining <= 0}>Add dilute HCl and stir</Btn>
        : <Btn onClick={passCo2} disabled={co2 >= 2}>Pass CO₂</Btn>}
    </Parts>
    <div className="optics-results">
      {isCuo ? <>
        <Result label="Copper oxide dissolved" value={`${Math.round(cuo.fraction * 100)}%`} />
        <Result label="Solution colour" value={cuo.fraction ? 'Blue-green' : 'Colourless'} />
        <Result label="Type of oxide" value="Metallic oxide = basic oxide" />
      </> : <>
        <Result label="Lime water" value={lime.turbidity > 0 ? 'Milky (CaCO₃ formed)' : 'Clear'} />
        <Result label="Products" value={co2 > 0 ? 'Salt (CaCO₃) + water' : '—'} />
        <Result label="Type of oxide" value="Non-metallic oxide = acidic oxide" />
      </>}
    </div>
    <Explain>{isCuo ? 'Copper oxide dissolves and copper(II) chloride makes the solution blue-green. A metal oxide reacts with an acid like a base does, so metallic oxides are basic oxides.'
      : 'Calcium hydroxide is a base. It reacts with carbon dioxide to give a salt and water, like a base with an acid. So non-metallic oxides are acidic.'}</Explain>
  </>;
}

/* ---------------- Mode: conductivity (2.2) ---------------- */

function ConductivityMode({ reduced, paused }) {
  const [sampleId, setSampleId] = useState('hcl');
  const [on, setOn] = useState(false);
  const sample = CONDUCTIVITY_SAMPLES.find((s) => s.id === sampleId);
  const t = useClock(!reduced && !paused);
  const glowing = on && sample.conducts;
  const flow = glowing ? 1 : 0;
  const particles = Array.from({ length: 12 }, (_, i) => {
    const baseX = 345 + ((i * 47) % 150);
    const baseY = 262 + ((i * 31) % 80);
    const cation = i % 2 === 0;
    const drift = flow * ((t * 18 + i * 9) % 60) * (cation ? 1 : -1);
    let x = baseX + drift + Math.sin(t * 2 + i) * 3;
    if (x > 500) x -= 150; if (x < 345) x += 150;
    return { x, y: baseY + Math.cos(t * 1.7 + i) * 3, cation };
  });
  const [cationName, anionName] = sample.ions || [];
  return <>
    <Parts label="Solution in beaker">{CONDUCTIVITY_SAMPLES.map((s) => <Btn key={s.id} active={s.id === sampleId} onClick={() => setSampleId(s.id)}>{s.name}</Btn>)}</Parts>
    <Stage label={`${sample.name}, switch ${on ? 'closed' : 'open'}. The bulb ${glowing ? 'glows' : 'does not glow'}.`}>
      {/* circuit */}
      <rect x="90" y="60" width="90" height="46" rx="5" fill="#59666c" /><text x="135" y="89" textAnchor="middle" className="acb-meter-small">6 V</text>
      <text x="135" y="125" textAnchor="middle" className="acb-t">Battery</text>
      <path d="M180 83 H300" stroke="#a5683f" strokeWidth="4" />
      <circle cx="300" cy="83" r="5" fill="#29343b" /><line x1="300" y1="83" x2={on ? 350 : 340} y2={on ? 83 : 56} stroke="#29343b" strokeWidth="4" strokeLinecap="round" /><circle cx="350" cy="83" r="5" fill="#29343b" />
      <text x="325" y="125" textAnchor="middle" className="acb-t">Switch</text>
      <path d="M350 83 H520" stroke="#a5683f" strokeWidth="4" />
      {glowing && <circle cx="560" cy="80" r="62" fill="#ffd96a" opacity={0.35 + 0.08 * Math.sin(t * 6)} />}
      <circle cx="560" cy="80" r="28" fill={glowing ? '#ffe9a0' : '#f4f2ea'} stroke="#59666c" strokeWidth="2.5" />
      <path d="M548 92 q12 -26 24 0" fill="none" stroke={glowing ? '#c77a16' : '#8b9399'} strokeWidth="2.5" />
      <rect x="548" y="106" width="24" height="16" fill="#8b9399" /><text x="560" y="150" textAnchor="middle" className="acb-t">Bulb</text>
      <path d="M520 83 H532 M588 83 H700 V180 H460 V230" fill="none" stroke="#a5683f" strokeWidth="4" />
      <path d="M90 83 H60 V180 H380 V230" fill="none" stroke="#a5683f" strokeWidth="4" />
      <Beaker x={320} y={200} w={200} h={160} level={0.72} fill={sampleId === 'distilled' || sampleId === 'rain' ? '#e3eef2' : '#e9f0ee'}>
        {sample.ions ? particles.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r="10" fill={p.cation ? '#c84a3e' : '#4f9a62'} /><text x={p.x} y={p.y + 4.5} textAnchor="middle" className="acb-sign">{p.cation ? '+' : '−'}</text></g>)
          : particles.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx="13" ry="8" fill="#9aa3a8" />)}
      </Beaker>
      <rect x="350" y="200" width="140" height="18" rx="4" fill="#a77d56" />
      <rect x="376" y="212" width="8" height="110" fill="#6f777c" /><rect x="456" y="212" width="8" height="110" fill="#6f777c" />
      <text x="380" y="340" textAnchor="middle" className="acb-t acb-strong">+</text><text x="460" y="340" textAnchor="middle" className="acb-t acb-strong">−</text>
      <g transform="translate(560 230)">
        {sample.ions ? <>
          <circle cx="10" cy="0" r="10" fill="#c84a3e" /><text x="10" y="4.5" textAnchor="middle" className="acb-sign">+</text><text x="28" y="5" className="acb-t">{prettyFormula(cationName)}(aq)</text>
          <circle cx="10" cy="32" r="10" fill="#4f9a62" /><text x="10" y="36.5" textAnchor="middle" className="acb-sign">−</text><text x="28" y="37" className="acb-t">{prettyFormula(anionName)}(aq)</text>
          <text y="80" className="acb-t">{glowing ? 'Ions move: they carry the current' : 'Close the switch'}</text>
        </> : <>
          <ellipse cx="12" cy="0" rx="13" ry="8" fill="#9aa3a8" /><text x="32" y="5" className="acb-t">{prettyFormula(sample.molecule)} molecules</text>
          <text y="40" className="acb-t">No ions, so no current</text>
        </>}
      </g>
    </Stage>
    <Parts label="Circuit"><Btn toggle active={on} onClick={() => setOn((v) => !v)}>{on ? 'Open switch' : 'Close switch'}</Btn></Parts>
    <div className="optics-results">
      <Result label="Bulb" value={glowing ? 'Glows' : 'Off'} />
      <Result label="Particles in water" value={sample.ions ? 'Ions' : 'Molecules only'} />
      <Result label="Conducts electricity" value={sample.conducts ? 'Yes' : 'No'} />
    </div>
    <Explain>{sample.id === 'glucose' || sample.id === 'alcohol' ? 'Glucose and alcohol contain hydrogen, but they do not give H⁺ ions in water. So they are not acids and do not conduct.'
      : sample.id === 'distilled' ? 'Distilled water has almost no ions, so the bulb does not glow.'
        : sample.id === 'rain' ? 'Rain water has dissolved acidic gases that give ions, so it conducts electricity.'
          : sample.id === 'naoh' ? 'Bases give OH⁻(aq) ions in water. The ions carry the current, so alkali solutions conduct too.'
            : 'Acids give H⁺(aq) ions in water. Ions carry the electric current, so the bulb glows.'}</Explain>
  </>;
}

/* ---------------- Mode: acids in water, dilution (2.2.1) ---------------- */

const DILUTE_IONS = 24;

function WaterMode({ reduced, paused }) {
  const [wet, setWet] = useState(false);
  const [inGas, setInGas] = useState(false);
  const [volume, setVolume] = useState(10);
  const t = useClock(!reduced && !paused);
  const turnsRed = wet && inGas;
  const perUnit = ionsPerUnitVolume(DILUTE_IONS, volume);
  const level = 0.08 + (volume / 100) * 0.8;
  const top = 150 + 200 * (1 - level);
  const dots = Array.from({ length: DILUTE_IONS }, (_, i) => [535 + ((i * 53) % 200), top + 10 + ((i * 37) % 100) / 100 * Math.max(8, 340 - top - 18)]);
  return <>
    <Parts label="Litmus paper"><Btn active={!wet} onClick={() => setWet(false)}>Dry blue litmus</Btn><Btn active={wet} onClick={() => setWet(true)}>Wet blue litmus</Btn><Btn toggle active={inGas} onClick={() => setInGas((v) => !v)}>Hold paper in HCl gas</Btn></Parts>
    <Stage label={`${wet ? 'Wet' : 'Dry'} blue litmus ${inGas ? 'in HCl gas' : 'outside the gas'}: ${turnsRed ? 'turns red' : 'stays blue'}. Acid diluted to ${volume} mL: ${perUnit.toFixed(1)} H3O+ ions per 10 mL.`}>
      <Tube cx={110} top={150} height={170} width={46} level={0.3} fill="#f1efe6">
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={96 + (i % 4) * 7} y={296 - Math.floor(i / 4) * 7} width="6" height="6" fill="#fff" stroke="#c9c2b2" />)}
        {!reduced && <Bubbles t={t} count={5} x={110} y0={300} y1={272} spread={8} r={2.5} />}
      </Tube>
      <text x="110" y="355" textAnchor="middle" className="acb-t">NaCl + conc. H₂SO₄</text>
      <rect x="94" y="138" width="32" height="16" rx="3" fill="#a77d56" />
      <path d="M110 138 V100 H290" fill="none" stroke="#8fa1a8" strokeWidth="6" strokeLinejoin="round" />
      {[0, 1, 2, 3, 4].map((k) => { const p = ((t * 0.5 + k / 5) % 1); return <circle key={k} cx={296 + p * 70} cy={100 + Math.sin(p * 8 + k) * 8} r={3 + p * 5} fill="#c9d3d6" opacity={1 - p} />; })}
      <text x="320" y="72" textAnchor="middle" className="acb-t">HCl gas</text>
      <g transform={`translate(${inGas ? 340 : 330} ${inGas ? 110 : 190})`}>
        <rect x="-4" y="-46" width="8" height="40" fill="#9a8f80" />
        <rect x="-14" y="-8" width="28" height="70" rx="2" fill={turnsRed ? '#d8504a' : '#4f69b8'} className="acb-liquid" />
        {wet && [0, 1, 2].map((k) => <circle key={k} cx={-6 + k * 6} cy={10 + k * 14} r="2.5" fill="#cfe3ee" />)}
      </g>
      <text x="335" y="300" textAnchor="middle" className="acb-t acb-strong">{turnsRed ? 'Turns red' : 'Stays blue'}</text>
      <text x="335" y="322" textAnchor="middle" className="acb-t">{wet ? 'HCl + H₂O → H₃O⁺ + Cl⁻' : 'Dry: no H⁺ ions form'}</text>
      <line x1="440" y1="30" x2="440" y2="390" stroke="#d6d2c8" strokeWidth="2" />
      <Beaker x={520} y={150} w={230} h={200} level={level} fill="#eaf1f0">
        {dots.map(([x, y], i) => <g key={i}><circle cx={x + Math.sin(t * 1.5 + i) * 3} cy={y} r="8" fill="#c84a3e" /><text x={x + Math.sin(t * 1.5 + i) * 3} y={y + 4.5} textAnchor="middle" className="acb-sign">+</text></g>)}
      </Beaker>
      <text x="635" y="60" textAnchor="middle" className="lab-label">Dilution</text>
      <text x="635" y="88" textAnchor="middle" className="acb-t">Same {DILUTE_IONS} H₃O⁺ ions in {volume} mL</text>
      <text x="635" y="112" textAnchor="middle" className="acb-t acb-strong">{perUnit.toFixed(1)} ions per 10 mL</text>
      <text x="635" y="385" textAnchor="middle" className="acb-t">Always add acid to water, slowly, with stirring.</text>
    </Stage>
    <Parts label="Dilution"><Btn onClick={() => setVolume((v) => Math.min(100, v + 10))} disabled={volume >= 100}>Add 10 mL water</Btn></Parts>
    <div className="optics-results">
      <Result label="Blue litmus" value={turnsRed ? 'Turns red' : 'No change'} />
      <Result label="Reason" value={wet ? 'Water lets HCl form H₃O⁺ ions' : 'No water, so no H⁺ ions'} />
      <Result label="H₃O⁺ per 10 mL" value={perUnit.toFixed(1)} />
    </div>
    <Explain>{volume > 10 ? 'Adding water spreads the same ions through more volume, so the concentration of H₃O⁺ ions per unit volume decreases. This is dilution.'
      : turnsRed ? 'With water, HCl gives hydrogen ions. Hydrogen ions do not exist alone; they join water as H₃O⁺.'
        : 'Dry HCl gas does not change dry litmus. The separation of H⁺ ions from HCl needs water.'}</Explain>
  </>;
}

/* ---------------- Mode: pH scale (2.3) ---------------- */

function PHScaleMode({ reduced, paused }) {
  const [acid, setAcid] = useState('hcl');
  const [mix, setMix] = useState({ hcl: 0, ch3cooh: 0, naoh: 0, volume: 0 });
  const [sampleId, setSampleId] = useState('mix');
  const [pour, setPour] = useState(null);
  const t = useClock(!reduced && !paused);
  const sample = COMMON_SUBSTANCES.find((s) => s.id === sampleId);
  const state = sample ? { empty: false, pH: sample.pH, nature: sample.pH < 7 ? 'acidic' : sample.pH > 7 ? 'basic' : 'neutral' } : beakerState(mix);
  const volume = sample ? 120 : mix.volume;
  const pH = state.pH;
  const fill = universalIndicatorColour(pH);
  const dots = ionDots(pH);
  const freeOH = Math.max(0, mix.naoh - mix.hcl);
  const weakLeft = sample ? 0 : Math.max(0, mix.ch3cooh - freeOH);
  const weakDots = !sample && mix.volume ? Math.min(14, Math.round((weakLeft / mix.volume / STOCK_MOLAR) * 10)) : 0;
  const kinds = state.empty ? [] : interleave([['H', dots.h], ['OH', dots.oh], ['weak', weakDots]]);
  const full = mix.volume + POUR_ML > BEAKER_MAX_ML;
  const doPour = (kind) => {
    const mmol = POUR_ML * STOCK_MOLAR;
    setSampleId('mix');
    setMix((m) => {
      const base = sampleId === 'mix' ? m : { hcl: 0, ch3cooh: 0, naoh: 0, volume: 0 };
      const next = { ...base, volume: base.volume + POUR_ML };
      if (kind !== 'water') next[kind] = base[kind] + mmol;
      return next;
    });
    setPour({ kind, key: Date.now() });
  };
  const pourColour = pour?.kind === 'naoh' ? '#e7dcf0' : pour?.kind === 'water' ? '#dcebf3' : '#f1e3d6';
  const approx = state.approximate ? '≈ ' : '';
  return <>
    <Parts label="Acid in bottle"><Btn active={acid === 'hcl'} onClick={() => setAcid('hcl')}>HCl (strong)</Btn><Btn active={acid === 'ch3cooh'} onClick={() => setAcid('ch3cooh')}>CH₃COOH (weak)</Btn></Parts>
    <Stage label={state.empty ? 'Empty beaker.' : `${sample ? sample.name : `${volume} mL mixture`}: pH ${approx}${pH.toFixed(1)}, ${state.nature}. Universal indicator colour shown.`}>
      {pour && <rect key={pour.key} x="296" y="40" width="10" height="230" fill={pourColour} className="acb-pour" />}
      <Beaker x={170} y={120} w={250} h={250} level={Math.min(0.92, volume / BEAKER_MAX_ML)} fill={state.empty ? '#eef3f3' : fill} />
      {[50, 100, 150].map((v) => <g key={v}><line x1="170" x2="190" y1={370 - (v / BEAKER_MAX_ML) * 250} y2={370 - (v / BEAKER_MAX_ML) * 250} stroke="#59666c" /><text x="196" y={375 - (v / BEAKER_MAX_ML) * 250} className="acb-t">{v} mL</text></g>)}
      <text x="295" y="395" textAnchor="middle" className="acb-t">{sample ? sample.name : 'Beaker + universal indicator'}</text>
      {/* pH meter */}
      <g transform="translate(30 40)"><rect width="120" height="66" rx="6" fill="#29343b" /><text x="60" y="24" textAnchor="middle" className="acb-meter-small">pH meter</text><text x="60" y="54" textAnchor="middle" className="acb-meter">{state.empty ? '—' : `${approx}${pH.toFixed(1)}`}</text></g>
      <path d="M150 74 C200 74 230 120 230 300" fill="none" stroke="#29343b" strokeWidth="2" />
      <rect x="225" y="240" width="10" height="90" rx="4" fill="#59666c" />
      <PHBar x={460} y={40} w={340} pH={pH} label={state.empty ? '' : `pH ${pH.toFixed(1)}`} />
      <text x="460" y="96" className="acb-t">acidic</text><text x="800" y="96" textAnchor="end" className="acb-t">basic</text>
      {/* zoom */}
      <circle cx="630" cy="225" r="112" fill="#fffefa" stroke="#7d8a90" strokeWidth="2" />
      <Particles kinds={kinds} cx={630} cy={225} r={112} t={t} radius={8} />
      {state.empty && <text x="630" y="230" textAnchor="middle" className="acb-t">Pour something in</text>}
      <Legend x={505} y={365} items={[['H', 'H⁺'], ['OH', 'OH⁻'], ['weak', 'CH₃COOH not ionised']]} />
      <text x="630" y="392" textAnchor="middle" className="acb-t">Dots on a log scale: 1.4 more dots = 10× more ions</text>
    </Stage>
    <Parts label="Pour 10 mL">
      <Btn onClick={() => doPour(acid)} disabled={full && sampleId === 'mix'}>Pour {acid === 'hcl' ? 'HCl' : 'CH₃COOH'}</Btn>
      <Btn onClick={() => doPour('naoh')} disabled={full && sampleId === 'mix'}>Pour NaOH</Btn>
      <Btn onClick={() => doPour('water')} disabled={full && sampleId === 'mix'}>Pour water</Btn>
      <Btn onClick={() => { setMix({ hcl: 0, ch3cooh: 0, naoh: 0, volume: 0 }); setSampleId('mix'); setPour(null); }}>Empty beaker</Btn>
    </Parts>
    <div className="optics-controls">
      <label>Or test a common substance (Fig. 2.7)<select value={sampleId} onChange={(e) => { setSampleId(e.target.value); setPour(null); }}><option value="mix">My mixture</option>{COMMON_SUBSTANCES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
    </div>
    <div className="optics-results">
      <Result label="pH" value={state.empty ? '—' : `${approx}${pH.toFixed(1)}`} />
      <Result label="Nature" value={state.empty ? '—' : state.nature} />
      <Result label="Volume" value={`${volume} mL`} />
      <Result label="Bottles" value={`0.1 M each (${POUR_ML} mL per pour)`} />
    </div>
    <Explain>{state.empty ? 'Each bottle has the same concentration. Pour 10 mL of HCl, empty the beaker, then pour 10 mL of CH₃COOH and compare.'
      : weakDots > 2 && pH < 7 ? 'Acetic acid gives fewer H⁺ ions than HCl at the same concentration, so its pH is higher. It is a weak acid. Weak-acid pH values here are approximate.'
        : pH < 7 ? 'Higher the hydronium ion concentration, lower the pH. Adding water lowers the H⁺ concentration and raises the pH towards 7.'
          : pH > 7.05 ? 'pH above 7 means more OH⁻ ions than H⁺ ions. A basic solution still has a few H⁺ ions.'
            : 'pH 7: H⁺ and OH⁻ ions are equal, so the solution is neutral.'}</Explain>
  </>;
}

/* ---------------- Mode: pH in everyday life (2.3.1) ---------------- */

function EverydayMode({ reduced, paused }) {
  const [scene, setScene] = useState('mouth');
  const [mouthPH, setMouthPH] = useState(7);
  const [bacteria, setBacteria] = useState(false);
  const [erosion, setErosion] = useState(0);
  const [excessAcid, setExcessAcid] = useState(0);
  const [tablets, setTablets] = useState(0);
  const [soilPH, setSoilPH] = useState(5);
  const [tested, setTested] = useState(false);
  const [rainPH, setRainPH] = useState(6);
  const decaying = isToothDecaying(mouthPH);
  const t = useClock(!reduced && !paused);
  useTicker(scene === 'mouth' && decaying && !reduced && !paused, (dt) => setErosion((e) => Math.min(1, e + dt * 0.04 * (TOOTH_DECAY_PH - mouthPH + 0.3))));
  const pits = reduced ? (decaying ? 5 : Math.round(erosion * 8)) : Math.round(erosion * 8);
  const stomachLeft = stomachAfterAntacid(excessAcid, tablets);
  const riverPH = 7 - (7 - rainPH) * 0.6;
  const fish = Math.max(0, Math.min(5, Math.round((riverPH - 4.8) * 3)));
  const label = scene === 'mouth' ? `Mouth pH ${mouthPH.toFixed(1)}. ${decaying ? 'Below 5.5: enamel is corroding.' : 'Enamel is safe.'}`
    : scene === 'stomach' ? `Stomach with ${stomachLeft} units of excess acid. ${stomachLeft > 2 ? 'Pain and irritation.' : 'No pain.'}`
      : scene === 'soil' ? `Soil filtrate pH ${soilPH.toFixed(1)}.`
        : `Rain pH ${rainPH.toFixed(1)}${isAcidRain(rainPH) ? ', acid rain' : ''}. River pH about ${riverPH.toFixed(1)}; ${fish} fish.`;
  return <>
    <Parts label="Place">{[['mouth', 'Mouth and teeth'], ['stomach', 'Stomach'], ['soil', 'Soil'], ['river', 'Rain and river']].map(([id, name]) => <Btn key={id} active={scene === id} onClick={() => setScene(id)}>{name}</Btn>)}</Parts>
    <Stage label={label}>
      {scene === 'mouth' && <>
        <path d="M250 120 q30 -40 70 -10 q30 -30 60 0 q40 -30 70 10 q20 60 -10 110 l-20 120 q-10 20 -25 0 l-20 -90 q-10 -15 -20 0 l-20 90 q-15 20 -25 0 l-20 -120 q-30 -50 -10 -110z" fill="#fbf8ef" stroke="#a99c80" strokeWidth="4" />
        {Array.from({ length: pits }, (_, i) => <ellipse key={i} cx={285 + ((i * 43) % 110)} cy={140 + ((i * 29) % 70)} rx={6 + (i % 3) * 2} ry="4" fill="#8f7a52" opacity=".75" />)}
        {bacteria && Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={260 + ((i * 41) % 180) + Math.sin(t * 2 + i) * 4} cy={100 + ((i * 17) % 30)} rx="7" ry="4" fill="#79a85a" transform={`rotate(${i * 40} ${260 + ((i * 41) % 180)} ${100 + ((i * 17) % 30)})`} />)}
        <text x="350" y="385" textAnchor="middle" className="acb-t">{bacteria ? 'Bacteria break down sugar and food bits into acids' : 'Tooth enamel: calcium hydroxyapatite'}</text>
        <PHBar x={520} y={140} w={280} pH={mouthPH} label={`pH ${mouthPH.toFixed(1)}`} />
        <line x1={520 + (5.5 / 14) * 280} x2={520 + (5.5 / 14) * 280} y1="132" y2="170" stroke="#29343b" strokeWidth="2" strokeDasharray="3 3" />
        <text x={520 + (5.5 / 14) * 280} y="205" textAnchor="middle" className="acb-t acb-strong">5.5</text>
        <text x="660" y="250" textAnchor="middle" className="lab-label">{decaying ? 'Enamel corrodes' : 'Enamel safe'}</text>
        <text x="660" y="276" textAnchor="middle" className="acb-t">Decay starts below pH 5.5</text>
      </>}
      {scene === 'stomach' && <>
        <path d="M230 90 q-10 60 40 90 q30 25 10 80 q-20 60 60 80 q110 20 160 -60 q50 -90 -20 -150 q-60 -40 -110 0 q-30 20 -60 -40z" fill="#f2d7cf" stroke="#b07f70" strokeWidth="4" />
        <path d="M290 330 q-20 -40 20 -60 q60 -20 120 -10 q40 10 40 -30 l0 0 q-10 70 -90 100 q-60 20 -90 0z" fill={mixHex('#f4e7b0', '#e8a04d', Math.min(1, stomachLeft / 4))} opacity=".85" />
        {stomachLeft > 2 && [0, 1, 2].map((k) => <path key={k} d={`M${470 + k * 22} ${120 + k * 30} l12 -10 l-6 14 l14 -8`} fill="none" stroke="#c84a3e" strokeWidth="3" opacity={0.6 + 0.4 * Math.sin(t * 6 + k)} />)}
        {tablets > 0 && Array.from({ length: Math.min(tablets, 3) }, (_, i) => <circle key={i} cx={340 + i * 30} cy={300} r="9" fill="#f5f5f0" stroke="#9aa3a8" />)}
        <text x="350" y="385" textAnchor="middle" className="acb-t">Stomach makes HCl to help digestion</text>
        <g transform="translate(560 110)">
          <text className="lab-label">Excess acid</text>
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 36} y="16" width="30" height="24" rx="3" fill={i < stomachLeft ? '#e8a04d' : '#fffefa'} stroke="#d6d2c8" />)}
          <text y="80" className="acb-t acb-strong">{stomachLeft > 2 ? 'Indigestion: pain, irritation' : 'Comfortable'}</text>
          <text y="130" className="acb-eq">{formatEquation(EQUATIONS.antacid, { states: false })}</text>
          <text y="156" className="acb-t">Milk of magnesia is a mild base (antacid)</text>
        </g>
      </>}
      {scene === 'soil' && <>
        <rect x="60" y="250" width="380" height="120" fill={mixHex('#7a5636', '#a3865f', (soilPH - 4) / 5)} />
        <path d="M60 250 q190 -14 380 0" fill="#6a8f4e" />
        {[120, 240, 360].map((x) => <g key={x}><path d={`M${x} 250 V180`} stroke="#4f7a3a" strokeWidth="5" /><ellipse cx={x - 16} cy="200" rx="18" ry="8" fill="#6fa055" transform={`rotate(-25 ${x - 16} 200)`} /><ellipse cx={x + 16} cy="185" rx="18" ry="8" fill="#6fa055" transform={`rotate(25 ${x + 16} 185)`} /></g>)}
        {soilPH > 5 && Array.from({ length: Math.round((soilPH - 5) * 6) }, (_, i) => <circle key={i} cx={70 + ((i * 37) % 360)} cy={256 + ((i * 13) % 10)} r="3" fill="#f6f4ec" />)}
        <Tube cx={540} top={150} height={170} width={44} level={0.5} fill="#e9e3cf" />
        <text x="540" y="350" textAnchor="middle" className="acb-t">Filtrate of soil + water</text>
        <g transform="translate(640 150)">
          <rect width="34" height="120" rx="3" fill={tested ? universalIndicatorColour(soilPH) : '#efe9c9'} stroke="#9a8f80" className="acb-liquid" />
          <text x="17" y="145" textAnchor="middle" className="acb-t">pH paper</text>
          <text x="60" y="60" className="lab-label">{tested ? `pH ${soilPH.toFixed(1)}` : '?'}</text>
          <text x="60" y="85" className="acb-t">{tested ? (soilPH < 6.95 ? 'acidic soil' : soilPH > 7.05 ? 'basic soil' : 'neutral soil') : 'not tested'}</text>
        </g>
        <text x="250" y="395" textAnchor="middle" className="acb-t">White specks: lime added</text>
      </>}
      {scene === 'river' && <>
        <path d="M80 60 q40 -40 100 -10 q40 -30 90 0 q50 -20 70 20 q-30 30 -80 15 q-40 25 -90 5 q-60 20 -90 -30z" fill={isAcidRain(rainPH) ? '#8e9599' : '#b9c4c9'} />
        {Array.from({ length: 16 }, (_, i) => { const p = (t * 0.9 + i / 16) % 1; return <line key={i} x1={110 + (i * 23) % 220} x2={106 + (i * 23) % 220} y1={90 + p * 150} y2={102 + p * 150} stroke="#6e8fb0" strokeWidth="2" />; })}
        <path d="M40 270 q200 -30 400 0 q200 30 380 0 V380 H40z" fill={mixHex('#6aa7c4', '#8a9a7c', (7 - riverPH) / 2)} />
        {Array.from({ length: fish }, (_, i) => { const fx = 120 + i * 140 + Math.sin(t + i) * 20; return <g key={i} transform={`translate(${fx} ${325 + (i % 2) * 22})`}><ellipse rx="18" ry="8" fill="#e6a44e" /><path d="M16 0 l12 -8 v16z" fill="#e6a44e" /><circle cx="-9" cy="-2" r="2" fill="#29343b" /></g>; })}
        <PHBar x={460} y={70} w={330} pH={rainPH} label={`rain pH ${rainPH.toFixed(1)}`} />
        <line x1={460 + (ACID_RAIN_PH / 14) * 330} x2={460 + (ACID_RAIN_PH / 14) * 330} y1="62" y2="100" stroke="#29343b" strokeWidth="2" strokeDasharray="3 3" />
        <text x={460 + (ACID_RAIN_PH / 14) * 330} y="134" textAnchor="middle" className="acb-t acb-strong">5.6</text>
        <text x="625" y="180" textAnchor="middle" className="lab-label">{isAcidRain(rainPH) ? 'Acid rain' : 'Not acid rain'}</text>
        <text x="625" y="206" textAnchor="middle" className="acb-t">River water pH about {riverPH.toFixed(1)}</text>
        <text x="625" y="230" textAnchor="middle" className="acb-t">{fish < 5 ? 'Aquatic life finds it hard to survive' : 'Fish survive'}</text>
      </>}
    </Stage>
    {scene === 'mouth' && <>
      <Parts label="Mouth"><Btn onClick={() => { setMouthPH(5); setBacteria(true); }}>Eat sweets, do not clean</Btn><Btn onClick={() => { setMouthPH(7.5); setBacteria(false); }}>Brush with toothpaste (basic)</Btn></Parts>
      <div className="optics-controls"><label>Mouth pH<output>{mouthPH.toFixed(1)}</output><input type="range" min="4" max="8" step="0.1" value={mouthPH} onChange={(e) => setMouthPH(Number(e.target.value))} /></label></div>
    </>}
    {scene === 'stomach' && <Parts label="Stomach"><Btn onClick={() => setExcessAcid(Math.min(6, stomachLeft + 2) + 2 * tablets)} disabled={stomachLeft >= 6}>Overeat (more acid)</Btn><Btn onClick={() => setTablets((n) => n + 1)} disabled={stomachLeft === 0}>Take antacid tablet</Btn></Parts>}
    {scene === 'soil' && <>
      <Parts label="Soil"><Btn toggle active={tested} onClick={() => setTested((v) => !v)}>Dip universal indicator paper</Btn><Btn onClick={() => setSoilPH((p) => Math.min(7, p + 0.5))} disabled={soilPH >= 7}>Add slaked lime, Ca(OH)₂</Btn></Parts>
      <div className="optics-controls"><label>Soil sample pH<output>{tested ? soilPH.toFixed(1) : 'test it'}</output><input type="range" min="4" max="9" step="0.5" value={soilPH} onChange={(e) => setSoilPH(Number(e.target.value))} /></label></div>
    </>}
    {scene === 'river' && <div className="optics-controls"><label>Rain water pH<output>{rainPH.toFixed(1)}</output><input type="range" min="4" max="7" step="0.1" value={rainPH} onChange={(e) => setRainPH(Number(e.target.value))} /></label></div>}
    <div className="optics-results">
      {scene === 'mouth' && <><Result label="Mouth pH" value={mouthPH.toFixed(1)} /><Result label="Enamel" value={decaying ? 'Corroding' : 'Safe'} /></>}
      {scene === 'stomach' && <><Result label="Excess acid" value={`${stomachLeft} units`} /><Result label="Antacid tablets" value={tablets} /></>}
      {scene === 'soil' && <><Result label="Soil pH" value={tested ? soilPH.toFixed(1) : 'Not tested'} /><Result label="Treatment" value={soilPH < 7 ? 'Acidic: add lime or chalk' : 'Not acidic'} /></>}
      {scene === 'river' && <><Result label="Rain" value={isAcidRain(rainPH) ? 'Acid rain' : 'Normal'} /><Result label="Fish" value={fish} /></>}
      <Result label="Our body works at" value="pH 7.0 – 7.8" />
    </div>
    <Explain>{scene === 'mouth' ? (decaying ? 'Below pH 5.5 the acid corrodes tooth enamel. Cleaning the mouth after eating and using basic toothpaste neutralise the excess acid.' : 'Tooth enamel does not dissolve in water. It is corroded only when the mouth pH falls below 5.5.')
      : scene === 'stomach' ? 'During indigestion the stomach makes too much acid. An antacid such as milk of magnesia, a mild base, neutralises the excess acid.'
        : scene === 'soil' ? 'Plants need a specific pH range. A farmer treats acidic soil with quick lime, slaked lime or chalk.'
          : 'When rain water has pH below 5.6 it is acid rain. It lowers the pH of rivers, and aquatic life finds it hard to survive.'}</Explain>
  </>;
}

/* ---------------- Mode: family of salts (2.4, 2.4.1) ---------------- */

const ACID_ORDER = ['hcl', 'h2so4', 'hno3', 'ch3cooh', 'h2co3'];
const BASE_ORDER = ['naoh', 'koh', 'caoh2', 'mgoh2', 'nh4oh', 'cuoh2'];

function SaltsMode({ reduced, paused }) {
  const [acidId, setAcidId] = useState('hcl');
  const [baseId, setBaseId] = useState('naoh');
  const [key, setKey] = useState(0);
  const t = useClock(!reduced && !paused);
  const salt = buildSalt(acidId, baseId);
  const choose = (a, b) => { setAcidId(a); setBaseId(b); setKey(Date.now()); };
  const crystalFill = baseId === 'cuoh2' ? '#4f8fd0' : '#ffffff';
  return <>
    <Parts label="Acid">{ACID_ORDER.map((id) => <Btn key={id} active={acidId === id} onClick={() => choose(id, baseId)}>{prettyFormula(ACIDS[id].formula)}</Btn>)}</Parts>
    <Parts label="Base">{BASE_ORDER.map((id) => <Btn key={id} active={baseId === id} onClick={() => choose(acidId, id)}>{prettyFormula(BASES[id].formula)}</Btn>)}</Parts>
    <Stage interactive label={`${ACIDS[acidId].name} and ${BASES[baseId].name} give ${salt.name}, ${salt.formula}, and water.`}>
      <Eq x={230} y={44} eq={salt.equation} size="big" />
      <g><path d="M60 90 h70 v30 l20 30 v90 h-110 v-90 l20 -30z" fill="#f1e3d6" stroke="#59666c" strokeWidth="2.5" /><text x="95" y="210" textAnchor="middle" className="acb-formula">{prettyFormula(ACIDS[acidId].formula)}</text><text x="95" y="232" textAnchor="middle" className="acb-t">acid</text></g>
      <g><path d="M330 90 h70 v30 l20 30 v90 h-110 v-90 l20 -30z" fill="#e7dcf0" stroke="#59666c" strokeWidth="2.5" /><text x="365" y="210" textAnchor="middle" className="acb-formula">{prettyFormula(BASES[baseId].formula)}</text><text x="365" y="232" textAnchor="middle" className="acb-t">base</text></g>
      <path d="M150 200 Q200 230 205 270" fill="none" stroke="#9aa3a8" strokeWidth="3" markerEnd="url(#acb-arrow)" />
      <path d="M310 200 Q260 230 255 270" fill="none" stroke="#9aa3a8" strokeWidth="3" markerEnd="url(#acb-arrow)" />
      <defs><marker id="acb-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill="#9aa3a8" /></marker></defs>
      <path d="M150 290 q80 70 160 0" fill="#f6f4ec" stroke="#59666c" strokeWidth="2.5" />
      <g key={key} className="acb-pop">{Array.from({ length: 7 }, (_, i) => <rect key={i} x={186 + i * 13} y={302 + ((i * 7) % 10) + Math.sin(t + i) * 0.5} width="10" height="10" fill={crystalFill} stroke="#9aa3a8" transform={`rotate(${i * 17} ${191 + i * 13} ${307})`} />)}</g>
      <text x="230" y="372" textAnchor="middle" className="lab-label">{salt.display} · {salt.name}</text>
      <text x="230" y="396" textAnchor="middle" className="acb-t">+ water</text>
      <text x="660" y="44" textAnchor="middle" className="lab-label">Activity 2.13 salts</text>
      {ACTIVITY_SALTS.map((s, i) => {
        const b = buildSalt(s.acid, s.base);
        const x = 500 + (i % 3) * 110;
        const y = 64 + Math.floor(i / 3) * 92;
        const same = b.formula === salt.formula;
        const sameCation = b.cation === salt.cation;
        const sameAnion = b.anion === salt.anion;
        return <g key={s.name} {...hit(() => choose(s.acid, s.base), `Make ${s.name}`)}>
          <rect x={x} y={y} width="100" height="80" rx="6" fill={same ? '#e8efe8' : '#fffefa'} stroke={sameCation ? '#56856b' : sameAnion ? '#bd752b' : '#d6d2c8'} strokeWidth={sameCation || sameAnion ? 3 : 1.5} strokeDasharray={sameAnion && !sameCation ? '6 3' : undefined} />
          <text x={x + 50} y={y + 34} textAnchor="middle" className="acb-formula">{b.display}</text>
          <text x={x + 50} y={y + 58} textAnchor="middle" className="acb-t">{s.name.split(' ')[0]}</text>
        </g>;
      })}
      <text x="500" y="356" className="acb-t"><tspan fill="#385f4b" fontWeight="700">Solid green</tspan>: same positive radical</text>
      <text x="500" y="378" className="acb-t"><tspan fill="#96581f" fontWeight="700">Dashed orange</tspan>: same negative radical</text>
    </Stage>
    <div className="optics-results">
      <Result label="Salt" value={`${salt.display} · ${salt.name}`} />
      <Result label="Families" value={`${salt.base.cationName} salts · ${salt.acid.anionName} salts`} />
      <Result label="Made from" value={`${salt.acid.name} + ${salt.base.name}`} />
    </div>
    <Explain>Salts with the same positive or negative radical belong to a family. NaCl and Na₂SO₄ are sodium salts; NaCl and KCl are chloride salts. Click a tile to see which acid and base make it.</Explain>
  </>;
}

/* ---------------- Mode: pH of salts (2.4.2) ---------------- */

function SaltPHMode() {
  const [tested, setTested] = useState({});
  const [selected, setSelected] = useState(null);
  const sample = SALT_PH_SAMPLES.find((s) => s.id === selected);
  const info = sample && saltPH(sample);
  const test = (id) => { setTested((p) => ({ ...p, [id]: true })); setSelected(id); };
  const strength = (strong) => (strong ? 'strong' : 'weak');
  return <>
    <Stage interactive label={info ? `${sample.name}: pH about ${info.approxPH}, ${info.nature}.` : 'Nine salt solutions in test tubes.'}>
      <text x="420" y="36" textAnchor="middle" className="lab-label">Click a tube to add universal indicator</text>
      {SALT_PH_SAMPLES.map((s, i) => {
        const cx = 62 + i * 89;
        const done = tested[s.id];
        const p = saltPH(s).approxPH;
        return <g key={s.id} {...hit(() => test(s.id), `Test ${s.name}`)}>
          <rect x={cx - 40} y="50" width="80" height="300" fill="transparent" />
          <Tube cx={cx} top={70} height={180} fill={done ? universalIndicatorColour(p) : s.tint || '#eef3f3'} />
          {selected === s.id && <path d={`M${cx} 60 l-8 -12 h16z`} fill="#29343b" />}
          <text x={cx} y="282" textAnchor="middle" className="acb-formula">{prettyFormula(s.formula)}</text>
          <text x={cx} y="304" textAnchor="middle" className="acb-t">{done ? `pH ≈ ${p}` : '?'}</text>
        </g>;
      })}
      <PHBar x={90} y={350} w={660} pH={info ? info.approxPH : 7} label={info ? prettyFormula(sample.formula) : ''} />
    </Stage>
    <div className="optics-results">
      <Result label="Salt" value={info ? sample.name : 'Pick a tube'} />
      <Result label="Acid used" value={info ? `${info.acid.name} (${strength(info.acid.strong)})` : '—'} />
      <Result label="Base used" value={info ? `${info.base.name} (${strength(info.base.strong)})` : '—'} />
      <Result label="Nature" value={info ? `${info.nature} · pH ≈ ${info.approxPH}` : '—'} />
    </div>
    <Explain>{!info ? 'Salts of a strong acid and a strong base are neutral (pH 7). Strong acid + weak base gives an acidic salt. Strong base + weak acid gives a basic salt.'
      : info.nature === 'neutral' ? 'Strong acid + strong base: the salt is neutral, pH 7.'
        : info.nature === 'acidic' ? 'Strong acid + weak base: the salt solution is acidic, pH below 7.'
          : 'Strong base + weak acid: the salt solution is basic, pH above 7.'} pH values shown are approximate.</Explain>
  </>;
}

/* ---------------- Mode: chemicals from common salt (2.4.3) ---------------- */

const SALT_STEPS = [
  { id: 'electrolysis', name: 'Brine electrolysis' },
  { id: 'bleaching', name: 'Bleaching powder', inputs: ['Cl₂ gas', 'dry slaked lime Ca(OH)₂'], product: 'Ca(ClO)₂ bleaching powder', eq: 'bleachingPowder', uses: 'Bleaching cotton, linen, wood pulp and washed clothes; oxidising agent; making drinking water free from germs.' },
  { id: 'baking', name: 'Baking soda', inputs: ['NaCl + H₂O', 'CO₂ + NH₃'], product: 'NaHCO₃ baking soda (+ NH₄Cl)', eq: 'bakingSoda', uses: 'Baking powder (with tartaric acid), antacids, soda-acid fire extinguishers. It is a mild non-corrosive basic salt.' },
  { id: 'heating', name: 'Heat baking soda', inputs: ['NaHCO₃', 'heat (cooking)'], product: 'Na₂CO₃ + H₂O + CO₂', eq: 'heatBakingSoda', uses: 'The CO₂ formed makes bread and cake rise, soft and spongy.' },
  { id: 'washing', name: 'Washing soda', inputs: ['Na₂CO₃', '10 H₂O (recrystallise)'], product: 'Na₂CO₃·10H₂O washing soda', eq: 'washingSoda', uses: 'Glass, soap and paper industries; making borax; cleaning; removing permanent hardness of water.' },
];

function ChlorAlkaliMode({ reduced, paused }) {
  const [step, setStep] = useState('electrolysis');
  const [on, setOn] = useState(false);
  const [charge, setCharge] = useState(0);
  const [done, setDone] = useState({});
  const [runAt, setRunAt] = useState({});
  const t = useClock(!reduced && !paused);
  useTicker(step === 'electrolysis' && on && !paused && !reduced, (dt) => setCharge((c) => Math.min(20, c + dt * 0.8)));
  const products = chlorAlkaliProducts(charge);
  const info = SALT_STEPS.find((s) => s.id === step);
  const toggleCurrent = () => { setOn((v) => !v); if (reduced && !on) setCharge(20); };
  const runStep = () => { setDone((d) => ({ ...d, [step]: true })); setRunAt((r) => ({ ...r, [step]: t })); };
  const isDone = !!done[step];
  const progress = isDone ? (reduced ? 1 : Math.min(1, (t - (runAt[step] ?? t)) / 1.6)) : 0;
  const naohShade = Math.min(0.55, products.naoh / 20);
  const label = step === 'electrolysis' ? `Brine electrolysis, current ${on ? 'on' : 'off'}. Chlorine at anode ${products.cl2.toFixed(1)}, hydrogen at cathode ${products.h2.toFixed(1)}, sodium hydroxide ${products.naoh.toFixed(1)} millimoles.`
    : `${info.name}: ${isDone ? `made ${info.product}` : 'not run yet'}.`;
  return <>
    <Parts label="Process step">{SALT_STEPS.map((s) => <Btn key={s.id} active={step === s.id} onClick={() => setStep(s.id)}>{s.name}</Btn>)}</Parts>
    <Stage label={label}>
      {step === 'electrolysis' ? <>
        <rect x="360" y="40" width="120" height="44" rx="5" fill="#59666c" /><text x="420" y="68" textAnchor="middle" className="acb-meter-small">Battery</text>
        <path d="M360 62 H290 V200 M480 62 H550 V200" fill="none" stroke="#a5683f" strokeWidth="4" />
        <text x="300" y="34" className="acb-t">+</text><text x="530" y="34" className="acb-t">−</text>
        <Beaker x={180} y={170} w={480} h={190} level={0.8} fill="#e3edf0">
          <rect x={430} y={210} width={226} height={146} fill="#b9a6d6" opacity={naohShade} />
          {on && <Bubbles t={t} count={9} x={290} y0={340} y1={215} spread={14} r={4} fill="#d9e27a" stroke="#9aa83a" />}
          {on && <Bubbles t={t + 0.4} count={9} x={550} y0={340} y1={215} spread={14} r={4} />}
        </Beaker>
        <rect x="282" y="190" width="16" height="160" fill="#4a4f52" /><rect x="542" y="190" width="16" height="160" fill="#8b9399" />
        <text x="250" y="160" textAnchor="middle" className="acb-t acb-strong">Anode (+)</text>
        <text x="590" y="160" textAnchor="middle" className="acb-t acb-strong">Cathode (−)</text>
        <text x="200" y="125" className="acb-t">Cl₂ gas: {products.cl2.toFixed(1)} mmol</text>
        <text x="560" y="125" className="acb-t">H₂ gas: {products.h2.toFixed(1)} mmol</text>
        <text x="420" y="395" textAnchor="middle" className="acb-t">Brine (NaCl solution) · NaOH forms near the cathode (shaded): {products.naoh.toFixed(1)} mmol</text>
        <rect x="690" y="200" width="130" height="150" rx="6" fill="#fffefa" stroke="#d6d2c8" />
        <text x="755" y="225" textAnchor="middle" className="acb-t acb-strong">Uses</text>
        <text x="700" y="252" className="acb-t">Cl₂: bleach,</text><text x="700" y="272" className="acb-t">water treatment</text>
        <text x="700" y="300" className="acb-t">H₂: fuels</text>
        <text x="700" y="328" className="acb-t">NaOH: soaps</text>
      </> : <>
        <Eq x={420} y={52} eq={EQUATIONS[info.eq]} size="big" />
        {info.inputs.map((inp, i) => <g key={inp}><rect x="40" y={110 + i * 120} width="200" height="70" rx="8" fill="#fffefa" stroke="#bd752b" strokeWidth="2" /><text x="140" y={151 + i * 120} textAnchor="middle" className="acb-t acb-strong">{inp}</text>
          <path d={`M240 ${145 + i * 120} Q300 ${145 + i * 120} 330 205`} fill="none" stroke="#9aa3a8" strokeWidth="3" markerEnd="url(#acb-arrow2)" />
          {isDone && progress < 1 && <circle cx={240 + 90 * progress} cy={145 + i * 120 + (205 - 145 - i * 120) * progress} r="7" fill="#bd752b" />}
        </g>)}
        <defs><marker id="acb-arrow2" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill="#9aa3a8" /></marker></defs>
        <circle cx="390" cy="205" r="58" fill={isDone ? '#e8efe8' : '#fffefa'} stroke="#56856b" strokeWidth="2.5" />
        {step === 'heating' && <Flame x={390} y={240} t={t} scale={0.7} />}
        <text x="390" y="200" textAnchor="middle" className="acb-t acb-strong">{step === 'heating' ? 'Heat' : 'React'}</text>
        <path d="M448 205 H520" stroke="#9aa3a8" strokeWidth="3" markerEnd="url(#acb-arrow2)" />
        <rect x="525" y="160" width="290" height="90" rx="8" fill={isDone ? '#e8efe8' : '#f6f4ec'} stroke={isDone ? '#56856b' : '#d6d2c8'} strokeWidth="2" strokeDasharray={isDone ? undefined : '6 4'} />
        <text x="670" y="212" textAnchor="middle" className={isDone ? 'lab-label' : 'acb-t'} opacity={isDone ? Math.max(0.2, progress) : 1}>{isDone ? info.product : 'Product appears here'}</text>
      </>}
    </Stage>
    <Parts label="Run">
      {step === 'electrolysis' ? <Btn toggle active={on} onClick={toggleCurrent}>{on ? 'Switch current off' : 'Switch current on'}</Btn> : <Btn onClick={runStep} disabled={isDone}>{isDone ? 'Done' : `Run: make ${info.name.toLowerCase()}`}</Btn>}
    </Parts>
    <div className="optics-results">
      {step === 'electrolysis' ? <>
        <Result label="At anode" value={`Chlorine gas, ${products.cl2.toFixed(1)} mmol`} />
        <Result label="At cathode" value={`Hydrogen gas, ${products.h2.toFixed(1)} mmol`} />
        <Result label="Near cathode" value={`NaOH solution, ${products.naoh.toFixed(1)} mmol`} />
      </> : <>
        <Result label="Equation" value={formatEquation(EQUATIONS[info.eq], { states: false })} />
        <Result label="Uses" value={info.uses} />
      </>}
    </div>
    <Explain>{step === 'electrolysis' ? 'Passing electricity through brine is the chlor-alkali process: chlor for chlorine, alkali for sodium hydroxide. For every 2 NaOH, one Cl₂ and one H₂ form.'
      : step === 'bleaching' ? 'Chlorine from the chlor-alkali process acts on dry slaked lime to make bleaching powder, written as Ca(ClO)₂.'
        : step === 'baking' ? 'Baking soda, sodium hydrogencarbonate, is made using sodium chloride as one raw material.'
          : step === 'heating' ? 'On heating during cooking, sodium hydrogencarbonate gives sodium carbonate, water and carbon dioxide.'
            : 'Recrystallisation of sodium carbonate gives washing soda, Na₂CO₃·10H₂O. It is a basic salt.'}</Explain>
  </>;
}

/* ---------------- Mode: water of crystallisation (2.4.4) ---------------- */

function CrystalsMode({ reduced, paused }) {
  const [substance, setSubstance] = useState('cuso4');
  const [heat, setHeat] = useState(false);
  const [dehydration, setDehydration] = useState(0);
  const [set, setSet] = useState(false);
  const t = useClock(!reduced && !paused);
  useTicker(heat && dehydration < 1 && !paused && !reduced, (dt) => setDehydration((d) => Math.min(1, d + dt * 0.12)));
  const s = hydrateState(substance, dehydration);
  const isCu = substance === 'cuso4';
  const toggleHeat = () => { const next = !heat; setHeat(next); if (next && reduced) setDehydration(1); if (next) setSet(false); };
  const addWater = () => { setHeat(false); setDehydration(0); if (!isCu) setSet(true); };
  const choose = (id) => { setSubstance(id); setHeat(false); setDehydration(0); setSet(false); };
  const droplets = Math.round(s.waterReleased * (isCu ? 2 : 4));
  const tempK = heat ? (isCu ? 'hot' : '373 K') : 'room temperature';
  // particle zoom: CuSO4 shows one formula unit; gypsum shows two units (2 × CaSO4 share 1 H2O when hemihydrate).
  const units = isCu ? 1 : 2;
  const waters = Math.round(s.waters * units);
  return <>
    <Parts label="Salt"><Btn active={isCu} onClick={() => choose('cuso4')}>Copper sulphate crystals</Btn><Btn active={!isCu} onClick={() => choose('gypsum')}>Gypsum → Plaster of Paris</Btn></Parts>
    <Stage label={`${isCu ? 'Copper sulphate' : 'Gypsum'} at ${tempK}. Formula now ${s.formula}. ${isCu ? (dehydration > 0.9 ? 'White' : dehydration > 0.1 ? 'Pale blue' : 'Blue') : set ? 'Set into a hard solid' : dehydration > 0.9 ? 'Plaster of Paris powder' : 'Gypsum'}.`}>
      <g transform="rotate(-12 230 240)">
        <Tube cx={230} top={90} height={220} width={54} level={0}>
          {set && !isCu ? <rect x="210" y="262" width="40" height="34" rx="6" fill="#ece8dc" stroke="#a9a28f" strokeWidth="2" />
            : Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${208 + (i % 5) * 9} ${294 - Math.floor(i / 5) * 9} l5 -7 l7 2 l1 7 l-7 4z`} fill={s.colour} stroke={isCu ? mixHex('#1f4f8f', '#b9b39f', dehydration) : '#b9b39f'} className="acb-liquid" />)}
          {Array.from({ length: droplets }, (_, i) => <circle key={i} cx={i % 2 ? 248 : 212} cy={110 + i * 9} r="3.2" fill="#cfe3ee" stroke="#86a9bb" />)}
        </Tube>
      </g>
      <rect x="120" y="140" width="80" height="8" fill="#9a8f80" /><rect x="60" y="60" width="10" height="300" fill="#9a8f80" /><rect x="40" y="360" width="120" height="10" fill="#9a8f80" /><rect x="65" y="140" width="60" height="8" fill="#9a8f80" />
      <Burner x={262} y={318} on={heat} t={t} />
      <text x="290" y="60" className="acb-t">{droplets ? 'Water droplets on the cool part of the tube' : ''}</text>
      {!isCu && <text x="350" y="300" className="acb-t">{heat ? 'Heating at 373 K' : ''}</text>}
      {/* zoom */}
      <circle cx="630" cy="200" r="140" fill="#fffefa" stroke="#7d8a90" strokeWidth="2" />
      {Array.from({ length: units }, (_, u) => <g key={u}><rect x={isCu ? 580 : 540 + u * 110} y="178" width="100" height="44" rx="8" fill={isCu ? s.colour : '#ece8dc'} stroke="#59666c" strokeWidth="2" /><text x={(isCu ? 580 : 540 + u * 110) + 50} y="206" textAnchor="middle" className="acb-formula">{isCu ? 'CuSO₄' : 'CaSO₄'}</text></g>)}
      {Array.from({ length: waters }, (_, i) => {
        const a = (i / Math.max(1, waters)) * Math.PI * 2 - Math.PI / 2;
        const wx = 630 + Math.cos(a) * 95 + Math.sin(t * 2 + i) * 2;
        const wy = 200 + Math.sin(a) * 85;
        return <g key={i}><circle cx={wx} cy={wy} r="11" fill="#d8504a" /><circle cx={wx - 11} cy={wy + 7} r="6.5" fill="#f4f6f4" stroke="#9aa3a8" /><circle cx={wx + 11} cy={wy + 7} r="6.5" fill="#f4f6f4" stroke="#9aa3a8" /></g>;
      })}
      <text x="630" y="372" textAnchor="middle" className="lab-label">{prettyFormula(s.formula)}</text>
      <text x="630" y="396" textAnchor="middle" className="acb-t">{isCu ? `${Math.round(s.waters)} water molecules per formula unit` : waters === 1 ? 'Two CaSO₄ units share one H₂O' : `${waters} water molecules for two units`}</text>
    </Stage>
    <Parts label="Actions">
      <Btn toggle active={heat} onClick={toggleHeat}>{heat ? 'Burner off' : 'Heat with burner'}</Btn>
      <Btn onClick={addWater} disabled={dehydration < 0.2}>Add a few drops of water</Btn>
    </Parts>
    <div className="optics-results">
      <Result label="Formula" value={prettyFormula(s.formula)} />
      <Result label="Colour" value={isCu ? (dehydration > 0.9 ? 'White' : dehydration > 0.1 ? 'Fading blue' : 'Blue') : set ? 'White hard solid' : 'White powder'} />
      <Result label="Water of crystallisation" value={s.waters < 0.05 ? 'None' : `${s.waters === 0.5 ? '½' : Math.round(s.waters * 10) / 10} H₂O per formula unit`} />
    </div>
    <Explain>{isCu ? (dehydration > 0.9 ? 'Heating removed the water of crystallisation, so the salt turned white. Add water and the blue colour comes back.' : 'Crystals that seem dry contain water of crystallisation: five water molecules in one formula unit of copper sulphate.')
      : set ? 'Plaster of Paris mixed with water changes back to gypsum, a hard solid mass. Doctors use this to support fractured bones.'
        : dehydration > 0.9 ? 'At 373 K gypsum loses water and becomes calcium sulphate hemihydrate, Plaster of Paris. Two formula units share one water molecule.'
          : 'Gypsum, CaSO₄·2H₂O, has two water molecules of crystallisation. Heat it at 373 K.'}</Explain>
  </>;
}

const MODES = {
  indicators: IndicatorMode,
  metals: MetalsMode,
  carbonates: CarbonatesMode,
  titration: TitrationMode,
  'metal-oxide': OxidesMode,
  'nonmetal-oxide': OxidesMode,
  conductivity: ConductivityMode,
  water: WaterMode,
  phscale: PHScaleMode,
  everyday: EverydayMode,
  salts: SaltsMode,
  saltph: SaltPHMode,
  chloralkali: ChlorAlkaliMode,
  crystals: CrystalsMode,
};

const c = (value, label) => ({ value, label });
const CHECKS = {
  indicators: { question: 'You have only red litmus. It turns blue in one test tube. That tube holds…', choices: [c('acid', 'an acid'), c('base', 'a base'), c('water', 'distilled water')], answer: 'base', explanation: 'Bases turn red litmus blue. Dip that blue strip in the other two tubes: the acid turns it red and water leaves it blue.' },
  metals: { question: 'Zinc and dilute sulphuric acid give a gas that burns with a pop. The gas is…', choices: [c('h2', 'hydrogen'), c('co2', 'carbon dioxide'), c('o2', 'oxygen')], answer: 'h2', explanation: 'Acid + metal → salt + hydrogen gas. Hydrogen burns with a pop sound.' },
  carbonates: { question: 'Why does lime water turn milky when the gas is passed through it?', choices: [c('caco3', 'White calcium carbonate forms'), c('h2', 'Hydrogen dissolves in it'), c('salt', 'Sodium chloride forms')], answer: 'caco3', explanation: 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O. Calcium carbonate is a white solid.' },
  titration: { question: '10 mL of NaOH needs 8 mL of HCl. How much of the same HCl does 20 mL of NaOH need?', choices: [c('8', '8 mL'), c('16', '16 mL'), c('4', '4 mL')], answer: '16', explanation: 'Twice the NaOH has twice the OH⁻ ions, so it needs twice the H⁺ ions: 16 mL.' },
  'metal-oxide': { question: 'Copper oxide reacts with HCl to give a salt and water. So metallic oxides are…', choices: [c('basic', 'basic oxides'), c('acidic', 'acidic oxides'), c('neutral', 'neutral oxides')], answer: 'basic', explanation: 'They react with acids like bases do, so metallic oxides are basic oxides.' },
  'nonmetal-oxide': { question: 'CO₂ reacts with calcium hydroxide to give a salt and water. So non-metallic oxides are…', choices: [c('acidic', 'acidic'), c('basic', 'basic'), c('neutral', 'neutral')], answer: 'acidic', explanation: 'They react with bases like acids do, so non-metallic oxides are acidic in nature.' },
  conductivity: { question: 'Glucose contains hydrogen. Why does its solution not light the bulb?', choices: [c('ions', 'It gives no H⁺ ions in water'), c('dense', 'It is too thick'), c('cold', 'It is too cold')], answer: 'ions', explanation: 'Current is carried by ions. Glucose stays as molecules, so it is not an acid and does not conduct.' },
  water: { question: 'Dry HCl gas does not change dry blue litmus because…', choices: [c('noh', 'H⁺ ions form only with water'), c('weak', 'HCl is a weak acid'), c('base', 'HCl gas is a base')], answer: 'noh', explanation: 'HCl + H₂O → H₃O⁺ + Cl⁻. Without water, no hydrogen ions form.' },
  phscale: { question: '0.1 M HCl and 0.1 M CH₃COOH: which has the lower pH?', choices: [c('hcl', 'HCl'), c('acetic', 'CH₃COOH'), c('same', 'Both the same')], answer: 'hcl', explanation: 'HCl is a strong acid and gives more H⁺ ions, so its pH is lower.' },
  everyday: { question: 'Tooth decay starts when the pH of the mouth is lower than…', choices: [c('7', '7.0'), c('5.5', '5.5'), c('3', '3.0')], answer: '5.5', explanation: 'Tooth enamel is corroded when the mouth pH falls below 5.5.' },
  salts: { question: 'NaCl and Na₂SO₄ belong to the family of…', choices: [c('sodium', 'sodium salts'), c('chloride', 'chloride salts'), c('sulphate', 'sulphate salts')], answer: 'sodium', explanation: 'Both have the same positive radical, Na⁺, so they are sodium salts.' },
  saltph: { question: 'NH₄Cl is made from HCl and NH₄OH. Its solution is…', choices: [c('acidic', 'acidic'), c('neutral', 'neutral'), c('basic', 'basic')], answer: 'acidic', explanation: 'Strong acid (HCl) + weak base (NH₄OH) gives an acidic salt with pH below 7.' },
  chloralkali: { question: 'In the electrolysis of brine, which gas is given off at the anode?', choices: [c('cl2', 'Chlorine'), c('h2', 'Hydrogen'), c('o2', 'Oxygen')], answer: 'cl2', explanation: 'Chlorine gas forms at the anode, hydrogen at the cathode, and NaOH near the cathode.' },
  crystals: { question: 'Blue copper sulphate crystals turn white on heating because they…', choices: [c('water', 'lose water of crystallisation'), c('burn', 'burn away'), c('melt', 'melt')], answer: 'water', explanation: 'CuSO₄·5H₂O loses its five water molecules and becomes white anhydrous CuSO₄.' },
};
