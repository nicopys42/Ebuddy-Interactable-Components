import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../physics/OpticsLabs.css';
import './ReactionLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import {
  BAG_GASES, BALANCE_EQUATIONS, ELEMENTS, REDOX_REACTIONS, RUST_TUBES, SPECIES, TYPE_REACTIONS, TYPE_START,
  atomPosition, atomTally, balanceStatus, bondsFor, buildParticleMap, describeType, energyLabel, movingOxygen,
  phaseAt, placeSide, progressForTravel, rancidity, reactionCounts, redoxRoles, rustFraction,
} from './reactionModel.js';

const TOPIC_MODE = {
  'chemical-equations': 'balance',
  'writing-a-chemical-equation': 'balance',
  'balanced-chemical-equations': 'balance',
  'types-of-chemical-reactions': 'types',
  'combination-reaction': 'types',
  'decomposition-reaction': 'types',
  'displacement-reaction': 'types',
  'double-displacement-reaction': 'types',
  'oxidation-and-reduction': 'redox',
  'oxidation-in-everyday-life': 'corrosion',
  corrosion: 'corrosion',
  rancidity: 'rancidity',
};

const SUBSCRIPT = '₀₁₂₃₄₅₆₇₈₉';
const fmt = (formula) => formula.replace(/\d/g, (d) => SUBSCRIPT[d]);
const formulaOf = (key) => SPECIES[key].formula;
const termText = ([key, count, state], withState = true) => `${count > 1 ? count : ''}${fmt(formulaOf(key))}${withState && state ? `(${state})` : ''}`;
const equationText = (reaction, withState = true) => `${reaction.reactants.map((t) => termText(t, withState)).join(' + ')} → ${reaction.products.map((t) => termText(t, withState)).join(' + ')}`;

function lerpColor(a, b, p) {
  const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
  return `#${pa.slice(0, 3).map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, p))).toString(16).padStart(2, '0')).join('')}`;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const change = () => setReduced(query.matches);
    query.addEventListener?.('change', change);
    return () => query.removeEventListener?.('change', change);
  }, []);
  return reduced;
}

function useTimeline(duration, initial = 0) {
  const reduced = usePrefersReducedMotion();
  const [t, setT] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const frame = useRef(0);
  const play = useCallback((from = 0) => {
    cancelAnimationFrame(frame.current);
    if (reduced) { setT(1); setPlaying(false); return; }
    const start = performance.now() - from * duration;
    setPlaying(true);
    const step = (now) => {
      const value = Math.min(1, (now - start) / duration);
      setT(value);
      if (value < 1) frame.current = requestAnimationFrame(step); else setPlaying(false);
    };
    frame.current = requestAnimationFrame(step);
  }, [duration, reduced]);
  const scrub = useCallback((value) => { cancelAnimationFrame(frame.current); setPlaying(false); setT(value); }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return { t, play, scrub, playing, reduced };
}

function useTween(target, reduced) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (reduced) { current.current = target; setValue(target); return undefined; }
    let id = 0;
    const step = () => {
      const diff = target - current.current;
      if (Math.abs(diff) < 0.05) { current.current = target; setValue(target); return; }
      current.current += diff * 0.16;
      setValue(current.current);
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [target, reduced]);
  return value;
}

function Heading({ title, line, formula }) {
  return <div className="optics-lab-heading">
    <div><span className="optics-eyebrow">CLASS 10 · CHEMICAL REACTIONS</span><h2>{title}</h2><p>{line}</p></div>
    <span className="optics-formula">{formula}</span>
  </div>;
}

function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }

function Atom({ label, x, y, scale = 1, ring = false }) {
  const el = ELEMENTS[label];
  const r = el.r * scale;
  const text = el.label || label;
  return <g>
    {ring && <circle cx={x} cy={y} r={r + 6} fill="none" stroke="#bd752b" strokeWidth="3" />}
    <circle cx={x} cy={y} r={r} fill={el.color} stroke="#29343b" strokeOpacity=".45" strokeWidth="1.4" />
    <circle cx={x - r * 0.35} cy={y - r * 0.38} r={r * 0.32} fill="#ffffff" opacity=".35" />
    <text x={x} y={y + 4.5 * Math.min(1, scale + 0.2)} textAnchor="middle" className="rl-atom-text" style={{ fill: el.ink, fontSize: `${Math.max(12, Math.min(14, r))}px` }}>{text}</text>
  </g>;
}

function Molecule({ speciesKey, cx, cy, scale = 1 }) {
  const layout = SPECIES[speciesKey].layout;
  return <g>
    {bondsFor(layout).map(([a, b]) => <line key={`${a}-${b}`} x1={cx + layout[a][1] * scale} y1={cy + layout[a][2] * scale} x2={cx + layout[b][1] * scale} y2={cy + layout[b][2] * scale} className="rl-bond" />)}
    {layout.map(([label, dx, dy], i) => <Atom key={i} label={label} x={cx + dx * scale} y={cy + dy * scale} scale={scale} />)}
  </g>;
}

// ---------------- Balancing equations ----------------

function Scale({ element, lhs, rhs, cx, width, reduced }) {
  const target = Math.max(-20, Math.min(20, (rhs - lhs) * 6));
  const angle = useTween(target, reduced);
  const a = (angle * Math.PI) / 180;
  const half = Math.min(78, width / 2 - 18);
  const py = 318;
  const left = { x: cx - half * Math.cos(a), y: py - half * Math.sin(a) };
  const right = { x: cx + half * Math.cos(a), y: py + half * Math.sin(a) };
  const balanced = lhs === rhs;
  const pan = (p, n, side) => <g>
    <line x1={p.x} y1={p.y} x2={p.x} y2={p.y + 24} className="rl-string" />
    <path d={`M${p.x - 30} ${p.y + 24} Q${p.x} ${p.y + 44} ${p.x + 30} ${p.y + 24}Z`} fill="#fffefa" stroke="#8b8e86" strokeWidth="1.5" />
    {Array.from({ length: Math.min(n, 10) }, (_, i) => <circle key={i} cx={p.x - 22 + (i % 5) * 11} cy={p.y + 18 - Math.floor(i / 5) * 10} r="5" fill={ELEMENTS[element].color} stroke="#29343b" strokeOpacity=".4" />)}
    <text x={p.x} y={p.y + 62} textAnchor="middle" className="lab-label">{side} {n}</text>
  </g>;
  return <g aria-hidden="true">
    <path d={`M${cx} ${py} L${cx - 16} 392 L${cx + 16} 392 Z`} fill={balanced ? '#56856b' : '#a8a497'} />
    <line x1={left.x} y1={left.y} x2={right.x} y2={right.y} stroke={balanced ? '#385f4b' : '#bd752b'} strokeWidth="6" strokeLinecap="round" />
    <circle cx={cx} cy={py} r="5" fill="#29343b" />
    {pan(left, lhs, 'L')}{pan(right, rhs, 'R')}
    <Atom label={element} x={cx} y={py - 30} />
  </g>;
}

function BalanceMode({ topicId, onSimulationActivity }) {
  const reduced = usePrefersReducedMotion();
  const [eqId, setEqId] = useState('mg');
  const [coeffs, setCoeffs] = useState([1, 1, 1]);
  const [showStates, setShowStates] = useState(topicId === 'balanced-chemical-equations');
  const [showWords, setShowWords] = useState(topicId !== 'balanced-chemical-equations');
  const equation = BALANCE_EQUATIONS.find((e) => e.id === eqId);
  const keys = [...equation.reactants, ...equation.products];
  const tally = atomTally(equation, coeffs);
  const status = balanceStatus(equation, coeffs);
  const firstOff = tally.find((row) => row.lhs !== row.rhs);

  const choose = (id) => { const next = BALANCE_EQUATIONS.find((e) => e.id === id); setEqId(id); setCoeffs(new Array(next.reactants.length + next.products.length).fill(1)); };
  const bump = (index, delta) => setCoeffs((list) => list.map((c, i) => (i === index ? Math.max(1, Math.min(8, c + delta)) : c)));

  const crowd = Math.max(...coeffs) > 4 ? 1.05 : 1.45;
  const sideMolecules = (start, list, box) => placeSide(list.map((key, i) => [key, coeffs[start + i], '']), box, 'r', false, crowd);
  const lhsMolecules = sideMolecules(0, equation.reactants, { x: 20, y: 48, w: 380, h: 180 });
  const rhsMolecules = sideMolecules(equation.reactants.length, equation.products, { x: 440, y: 48, w: 380, h: 180 });
  const colW = 840 / tally.length;
  const statusText = status === 'balanced' ? 'Balanced: same atoms on both sides' : status === 'not-simplest' ? 'Balanced, but use the smallest whole numbers' : 'Not balanced yet';
  const word = (i) => equation.words[i];

  return <>
    <Heading title="Balance a chemical equation" line="Change only the numbers in front of each formula until every scale is level." formula="Atoms on LHS = atoms on RHS" />
    <div className="circuit-parts rl-eq-picker" role="group" aria-label="Choose an NCERT equation">
      {BALANCE_EQUATIONS.map((e) => <button key={e.id} type="button" className={e.id === eqId ? 'active' : ''} aria-pressed={e.id === eqId} onClick={() => choose(e.id)}>{e.reactants.map(fmt).join(' + ')} → {e.products.map(fmt).join(' + ')}</button>)}
    </div>
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={`${keys.map((k, i) => `${coeffs[i]} ${SPECIES[k].formula}`).join(', ')}. ${statusText}. ${tally.map((r) => `${r.element}: ${r.lhs} left, ${r.rhs} right`).join('; ')}.`}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <rect x="14" y="12" width="392" height="226" rx="10" className="rl-side" />
        <rect x="434" y="12" width="392" height="226" rx="10" className="rl-side" />
        <text x="30" y="34" className="lab-label muted">Reactants (LHS)</text>
        <text x="450" y="34" className="lab-label muted">Products (RHS)</text>
        <path d="M410 125 H428 M422 117 L431 125 L422 133" fill="none" stroke="#29343b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {lhsMolecules.map((m) => <Molecule key={m.id} speciesKey={m.key} cx={m.cx} cy={m.cy} scale={crowd} />)}
        {rhsMolecules.map((m) => <Molecule key={m.id} speciesKey={m.key} cx={m.cx} cy={m.cy} scale={crowd} />)}
        <text x="420" y="262" textAnchor="middle" className={`rl-status ${status}`}>{statusText}</text>
        {tally.map((row, i) => <Scale key={`${eqId}-${row.element}`} element={row.element} lhs={row.lhs} rhs={row.rhs} cx={colW * (i + 0.5)} width={colW} reduced={reduced} />)}
      </svg>
    </div>
    <div className="optics-controls rl-equation" role="group" aria-label="Coefficients">
      {keys.map((key, i) => <React.Fragment key={`${eqId}-${key}`}>
        {i > 0 && <span className="rl-op" aria-hidden="true">{i === equation.reactants.length ? '→' : '+'}</span>}
        <div className="rl-term">
          <div className="rl-stepper">
            <button type="button" aria-label={`Fewer ${SPECIES[key].formula}`} disabled={coeffs[i] <= 1} onClick={() => bump(i, -1)}>−</button>
            <output aria-live="polite" aria-label={`Coefficient of ${SPECIES[key].formula}`}>{coeffs[i]}</output>
            <button type="button" aria-label={`More ${SPECIES[key].formula}`} disabled={coeffs[i] >= 8} onClick={() => bump(i, 1)}>+</button>
          </div>
          <strong className="rl-formula">{coeffs[i] > 1 ? coeffs[i] : ''}{fmt(SPECIES[key].formula)}{showStates && <sub className="rl-state">({equation.states[i]})</sub>}</strong>
          {showWords && <small>{word(i)}</small>}
        </div>
      </React.Fragment>)}
    </div>
    <div className="circuit-parts rl-toggles">
      <button type="button" className={showWords ? 'active' : ''} aria-pressed={showWords} onClick={() => setShowWords((v) => !v)}>Word equation</button>
      <button type="button" className={showStates ? 'active' : ''} aria-pressed={showStates} onClick={() => setShowStates((v) => !v)}>State symbols (s) (l) (g) (aq)</button>
      <button type="button" onClick={() => setCoeffs(keys.map(() => 1))}>Back to skeletal equation</button>
    </div>
    <div className="optics-results">
      {tally.map((row) => <Result key={row.element} label={ELEMENTS[row.element].name} value={`${row.lhs} | ${row.rhs}${row.lhs === row.rhs ? ' ✓' : ''}`} />)}
      <Result label="Equation" value={status === 'unbalanced' ? 'Skeletal (unbalanced)' : status === 'balanced' ? 'Balanced' : 'Balanced · not simplest'} />
    </div>
    <p className="optics-explanation">{status === 'unbalanced'
      ? `${ELEMENTS[firstOff.element].name}: ${firstOff.lhs} atom${firstOff.lhs === 1 ? '' : 's'} on the left, ${firstOff.rhs} on the right. Change a coefficient, never the formula: write 4H₂O, not H₂O₄.`
      : status === 'balanced' ? `Each element has the same number of atoms before and after, so mass is conserved. ${equation.source}.` : 'All the numbers share a common factor. Divide them to get the smallest whole-number coefficients.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} question="Balance Fe + H₂O → Fe₃O₄ + H₂. How many hydrogen atoms are on each side?" choices={[{ value: '2', label: '2' }, { value: '4', label: '4' }, { value: '8', label: '8' }]} answer="8" explanation="3Fe + 4H₂O → Fe₃O₄ + 4H₂. Four H₂O give 8 H atoms on the left and four H₂ give 8 on the right." />
  </>;
}

// ---------------- Particle view shared by reaction types and redox ----------------

function ParticleScene({ map, t, ring = [], onAtomPointerDown, playing }) {
  const phase = phaseAt(t);
  const positions = map.atoms.map((atom) => {
    const p = atomPosition(atom, t);
    const jitter = playing && t < 0.4 ? Math.sin(t * 90 + atom.id * 1.7) * 1.6 : 0;
    return { x: p.x + jitter, y: p.y - jitter };
  });
  const startIndex = new Map(map.atoms.map((a, i) => [`${a.from.mol}:${a.from.index}`, i]));
  const endIndex = new Map(map.atoms.map((a, i) => [`${a.to.mol}:${a.to.index}`, i]));
  const bonds = (molecules, index, opacity, prefix) => (opacity <= 0 ? null : molecules.flatMap((m) => bondsFor(SPECIES[m.key].layout).map(([a, b]) => {
    const p = positions[index.get(`${m.id}:${a}`)];
    const q = positions[index.get(`${m.id}:${b}`)];
    return <line key={`${prefix}${m.id}-${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="rl-bond" opacity={opacity} />;
  })));
  return <g>
    {ring.map((id) => { const a = map.atoms[id]; return <line key={`trail-${id}`} x1={a.from.x} y1={a.from.y} x2={a.to.x} y2={a.to.y} className="rl-trail" />; })}
    {bonds(map.startMolecules, startIndex, phase.oldBonds, 's')}
    {bonds(map.endMolecules, endIndex, phase.newBonds, 'e')}
    {map.atoms.map((atom, i) => <g key={atom.id} className={onAtomPointerDown && ring.includes(atom.id) ? 'rl-draggable' : undefined} onPointerDown={onAtomPointerDown && ring.includes(atom.id) ? (event) => onAtomPointerDown(event, atom) : undefined}>
      <Atom label={atom.label} x={positions[i].x} y={positions[i].y} scale={map.scale} ring={ring.includes(atom.id)} />
    </g>)}
  </g>;
}

function columnCentres(entries, box) { return entries.map((_, i) => box.x + (box.w / entries.length) * (i + 0.5)); }

const LEFT_BOX = { x: 24, y: 78, w: 236, h: 222 };
const RIGHT_BOX = { x: 330, y: 78, w: 246, h: 222 };
const PARTICLE_SCALE = 1.3;

function SideLabels({ reaction, t, tags }) {
  const show = t >= 0.85;
  return <g>
    {columnCentres(reaction.reactants, LEFT_BOX).map((x, i) => <g key={`r${i}`}>
      <text x={x} y="330" textAnchor="middle" className="lab-label">{termText(reaction.reactants[i])}</text>
      {tags?.[i] && show && <text x={x} y="352" textAnchor="middle" className={`rl-tag ${tags[i].kind}`}>{tags[i].text}</text>}
    </g>)}
    {columnCentres(reaction.products, RIGHT_BOX).map((x, i) => <text key={`p${i}`} x={x} y="330" textAnchor="middle" className="lab-label" opacity={show ? 1 : 0.35}>{termText(reaction.products[i])}</text>)}
  </g>;
}

function Arrow({ condition }) {
  return <g>
    <line x1="268" y1="190" x2="318" y2="190" stroke="#29343b" strokeWidth="3" />
    <path d="M318 182 L330 190 L318 198 Z" fill="#29343b" />
    {condition && <text x="296" y="174" textAnchor="middle" className="lab-label muted">{condition}</text>}
  </g>;
}

// ---- Observation panel drawings (what the NCERT activity shows) ----

function Flame({ x, y, on = true, scale = 1 }) {
  if (!on) return null;
  return <g className="rl-flicker" transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 -34 C14 -18 12 -4 0 0 C-12 -4 -14 -18 0 -34Z" fill="#f0a23a" />
    <path d="M0 -20 C7 -11 6 -3 0 0 C-6 -3 -7 -11 0 -20Z" fill="#fbe39a" />
  </g>;
}

function Thermometer({ x, y, level }) {
  return <g>
    <rect x={x - 6} y={y} width="12" height="110" rx="6" fill="#fffefa" stroke="#8b8e86" />
    <circle cx={x} cy={y + 116} r="11" fill="#c94a3c" stroke="#8b8e86" />
    <rect x={x - 3} y={y + 104 - 96 * level} width="6" height={96 * level + 8} fill="#c94a3c" />
  </g>;
}

function Observation({ reaction, p }) {
  const s = reaction.scene;
  const X = 700;
  if (s.kind === 'beaker') {
    const liquid = lerpColor('#cfe3ea', '#efefe9', p);
    return <g>
      <path d="M640 150 V320 Q640 334 654 334 H746 Q760 334 760 320 V150" fill="none" stroke="#6f7a7f" strokeWidth="3" />
      <rect x="642" y="220" width="116" height="112" rx="6" fill={liquid} />
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={660 + i * 16} cy={320 - (i % 2) * 6} r={7 * (1 - p)} fill="#fbfaf6" stroke="#b9b7ac" />)}
      <Thermometer x={790} y={150} level={0.25 + 0.65 * p} />
      {p > 0.5 && [0, 1, 2].map((i) => <path key={i} d={`M${672 + i * 26} 210 q8 -12 0 -24 q-8 -12 0 -24`} className="rl-heat" opacity={(p - 0.5) * 2} />)}
      <text x={X} y="370" textAnchor="middle" className="lab-label">{p > 0.5 ? 'Beaker feels hot' : 'Quick lime + water'}</text>
    </g>;
  }
  if (s.kind === 'ribbon') {
    const glow = Math.sin(Math.min(1, p) * Math.PI);
    return <g>
      <line x1="650" y1="150" x2="700" y2="230" stroke="#6f7a7f" strokeWidth="4" />
      <line x1="700" y1="230" x2={700 + 60 * (1 - p)} y2={230 + 40 * (1 - p)} stroke="#a7b0b5" strokeWidth="6" />
      <circle cx={700 + 60 * (1 - p)} cy={230 + 40 * (1 - p)} r={36 * glow} fill="#fffdf2" opacity={glow} className="rl-glow" />
      <path d="M660 330 Q710 350 760 330" fill="#e6e1d3" stroke="#8b8e86" />
      <ellipse cx="710" cy="331" rx={36 * p} ry={6 * p} fill="#ffffff" stroke="#c9c6bb" />
      <text x={X} y="370" textAnchor="middle" className="lab-label">{p < 0.15 ? 'Magnesium ribbon' : p < 0.9 ? 'Dazzling white flame' : 'White powder: MgO'}</text>
    </g>;
  }
  if (s.kind === 'tube') {
    const solid = lerpColor(s.solidBefore, s.solidAfter, p);
    return <g>
      <g transform="rotate(-28 700 250)">
        <rect x="680" y="120" width="40" height="190" rx="20" fill="#f8f8f4" fillOpacity=".5" stroke="#6f7a7f" strokeWidth="3" />
        <rect x="683" y="262" width="34" height="45" rx="16" fill={solid} stroke="#b9b7ac" />
      </g>
      {s.gas !== '#ffffff00' && Array.from({ length: 5 }, (_, i) => <circle key={i} cx={620 + i * 9} cy={150 - i * 14 * p} r={9 + i * 2} fill={s.gas} opacity={p * (0.55 - i * 0.08)} />)}
      {s.gas === '#ffffff00' && p > 0.3 && <text x="616" y="140" className="lab-label muted">CO₂ ↑</text>}
      <rect x="718" y="338" width="40" height="22" rx="4" fill="#8a7f6c" />
      <Flame x={738} y={338} on={p > 0 && p < 1} />
      <text x={X} y="380" textAnchor="middle" className="lab-label">{s.gas === '#ffffff00' ? 'Limestone → quick lime' : p > 0.4 ? 'Brown fumes of NO₂' : 'Lead nitrate, heated'}</text>
    </g>;
  }
  if (s.kind === 'dish') {
    return <g>
      <circle cx="770" cy="110" r="24" fill="#f2c14e" />
      {Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={770 + Math.cos(a) * 30} y1={110 + Math.sin(a) * 30} x2={770 + Math.cos(a) * 40} y2={110 + Math.sin(a) * 40} stroke="#e4a92b" strokeWidth="3" />; })}
      {[0, 1, 2].map((i) => <line key={`ray${i}`} x1={748 - i * 8} y1={135 + i * 6} x2={712 - i * 12} y2={260} stroke="#f2c14e" strokeWidth="2" strokeDasharray="6 6" opacity={0.4 + 0.5 * (p > 0 && p < 1)} />)}
      <path d="M635 270 Q700 330 765 270 Z" fill="#fffefa" stroke="#8b8e86" strokeWidth="2" />
      <ellipse cx="700" cy="276" rx="52" ry="9" fill={lerpColor(s.solidBefore, s.solidAfter, p)} stroke="#b9b7ac" />
      <text x={X} y="370" textAnchor="middle" className="lab-label">{p > 0.5 ? 'Turns grey: silver' : 'White silver chloride'}</text>
    </g>;
  }
  if (s.kind === 'electrolysis') {
    const h = 90 * p;
    return <g>
      <rect x="630" y="230" width="140" height="100" rx="6" fill="#d8eaf0" stroke="#6f7a7f" strokeWidth="2" />
      {[[665, 'Hydrogen', h], [735, 'Oxygen', h / 2]].map(([x, name, gas]) => <g key={name}>
        <rect x={x - 15} y="140" width="30" height="150" rx="4" fill="#d8eaf0" stroke="#6f7a7f" strokeWidth="2" />
        <rect x={x - 13} y="142" width="26" height={gas} fill="#fffefa" />
        <line x1={x} y1="290" x2={x} y2="330" stroke="#3c4247" strokeWidth="5" />
        {p > 0 && p < 1 && [0, 1, 2].map((i) => <circle key={i} cx={x + (i - 1) * 5} cy={285 - ((p * 400 + i * 40) % 130)} r="3" fill="#fffefa" stroke="#9fb5bd" />)}
        <text x={x} y="128" textAnchor="middle" className="lab-label">{name === 'Hydrogen' ? 'H₂' : 'O₂'}</text>
      </g>)}
      <rect x="680" y="350" width="40" height="20" rx="3" fill="#3c4247" /><text x="700" y="365" textAnchor="middle" className="rl-small-light">6 V</text>
      <path d="M665 330 V360 H680 M720 360 H735 V330" fill="none" stroke="#3c4247" strokeWidth="2" />
      <text x={X} y="395" textAnchor="middle" className="lab-label">{p > 0.3 ? 'Gas volumes 2 : 1' : 'Switch on the current'}</text>
    </g>;
  }
  if (s.kind === 'nail' || s.kind === 'granule') {
    const liquid = lerpColor(s.before, s.after, p);
    return <g>
      <path d="M670 110 V320 Q670 345 700 345 Q730 345 730 320 V110" fill="none" stroke="#6f7a7f" strokeWidth="3" />
      <path d={`M672 190 V320 Q672 343 700 343 Q728 343 728 320 V190 Z`} fill={liquid} opacity=".85" />
      {s.kind === 'nail'
        ? <g><rect x="694" y="96" width="12" height="230" rx="3" fill="#8f979d" /><rect x="686" y="92" width="28" height="8" rx="3" fill="#8f979d" /><rect x="694" y="190" width="12" height="136" rx="3" fill="#a5582c" opacity={0.85 * p} /></g>
        : <g><ellipse cx="700" cy="326" rx="20" ry="12" fill="#8c9aa6" /><ellipse cx="700" cy="326" rx="20" ry="12" fill="#a5582c" opacity={0.8 * p} /></g>}
      <text x={X} y="380" textAnchor="middle" className="lab-label">{p > 0.5 ? 'Blue colour fades' : 'Copper sulphate (blue)'}</text>
    </g>;
  }
  // precipitate
  return <g>
    <path d="M670 110 V320 Q670 345 700 345 Q730 345 730 320 V110" fill="none" stroke="#6f7a7f" strokeWidth="3" />
    <path d="M672 170 V320 Q672 343 700 343 Q728 343 728 320 V170 Z" fill={lerpColor(s.before, '#e6eaea', p)} />
    {Array.from({ length: 22 }, (_, i) => { const settle = Math.min(1, p * 1.4); const y0 = 180 + (i * 37) % 120; return <circle key={i} cx={678 + (i * 13) % 44} cy={y0 + (334 - (i % 4) * 5 - y0) * settle} r="3.4" fill={s.precipitate} stroke="#9a9b92" strokeWidth=".7" opacity={Math.min(1, p * 3)} />; })}
    <text x={X} y="380" textAnchor="middle" className="lab-label">{p > 0.3 ? (s.precipitate === '#ffffff' ? 'White precipitate' : 'Yellow precipitate') : 'Two clear solutions'}</text>
  </g>;
}

function TypesMode({ topicId, onSimulationActivity }) {
  const [reactionId, setReactionId] = useState(TYPE_START[topicId] || 'cao');
  const { t, play, scrub, playing, reduced } = useTimeline(4200);
  const reaction = TYPE_REACTIONS.find((r) => r.id === reactionId);
  const map = useMemo(() => buildParticleMap(reaction, { left: LEFT_BOX, right: RIGHT_BOX, sinkSolids: reaction.type === 'Double displacement', scale: PARTICLE_SCALE }), [reaction]);
  const { tally } = reactionCounts(reaction);
  const done = t >= 0.999;
  const travel = phaseAt(t).travel;
  const choose = (id) => { setReactionId(id); scrub(0); };
  const atomsTotal = tally.reduce((sum, row) => sum + row.lhs, 0);

  return <>
    <Heading title="Watch bonds break and form" line="Pick an NCERT reaction, run it, then name its type from what the particles did." formula="Reactants → Products" />
    <div className="circuit-parts" role="group" aria-label="Choose a reaction">
      {TYPE_REACTIONS.map((r) => <button key={r.id} type="button" className={r.id === reactionId ? 'active' : ''} aria-pressed={r.id === reactionId} onClick={() => choose(r.id)}>{r.label}</button>)}
    </div>
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={`${equationText(reaction)}. ${done ? `${describeType(reaction)} reaction. ${energyLabel(reaction)}.` : `Reaction ${Math.round(t * 100)} percent complete.`}`}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <text x="300" y="40" textAnchor="middle" className="rl-equation-text">{equationText(reaction)}</text>
        <rect x="592" y="60" width="236" height="336" rx="10" className="rl-side" />
        <text x="604" y="82" className="lab-label muted">In the test tube</text>
        <Arrow condition={reaction.condition} />
        <ParticleScene map={map} t={t} playing={playing} />
        <SideLabels reaction={reaction} t={t} />
        <text x="300" y="384" textAnchor="middle" className={`rl-type ${done ? 'shown' : ''}`}>{done ? `${describeType(reaction)} reaction` : t > 0 ? 'Watching…' : 'Run the reaction to name its type'}</text>
        <Observation reaction={reaction} p={travel} />
      </svg>
    </div>
    <div className="circuit-parts rl-run-row">
      <button type="button" className="rl-primary" onClick={() => play(t >= 1 ? 0 : t)} disabled={playing}>{done ? 'Run again' : t > 0 ? 'Continue' : 'Run reaction'}</button>
    </div>
    <div className="optics-controls">
      <label>Reaction progress<output>{Math.round(t * 100)}%</output><input type="range" min="0" max="100" value={Math.round(t * 100)} onChange={(e) => scrub(Number(e.target.value) / 100)} /></label>
    </div>
    <div className="optics-results">
      <Result label="Particles" value={`${reaction.reactants.length} reactant${reaction.reactants.length > 1 ? 's' : ''} → ${reaction.products.length} product${reaction.products.length > 1 ? 's' : ''}`} />
      <Result label="Atoms" value={`${atomsTotal} before = ${atomsTotal} after`} />
      <Result label="Type" value={done ? describeType(reaction) : '?'} />
      <Result label="Energy" value={done ? energyLabel(reaction) : '?'} />
    </div>
    <p className="optics-explanation">{done || reduced ? `${reaction.note} (${reaction.source})` : 'Atoms are not created or destroyed; old bonds break and new bonds form.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} question="Which reaction here takes its energy from sunlight?" choices={[{ value: 'agcl', label: '2AgCl → 2Ag + Cl₂' }, { value: 'cao', label: 'CaO + H₂O → Ca(OH)₂' }, { value: 'bacl2', label: 'Na₂SO₄ + BaCl₂ → BaSO₄ + 2NaCl' }]} answer="agcl" explanation="Silver chloride decomposes in sunlight into silver and chlorine. Light supplies the energy, so it is an endothermic decomposition." />
  </>;
}

// ---------------- Oxidation and reduction ----------------

function RedoxMode({ topicId, onSimulationActivity }) {
  const [reactionId, setReactionId] = useState('cuo');
  const { t, play, scrub, playing } = useTimeline(4200);
  const svgRef = useRef(null);
  const drag = useRef(null);
  const reaction = REDOX_REACTIONS.find((r) => r.id === reactionId);
  const map = useMemo(() => buildParticleMap(reaction, { left: LEFT_BOX, right: RIGHT_BOX, scale: PARTICLE_SCALE }), [reaction]);
  const moving = useMemo(() => movingOxygen(map), [map]);
  const roles = redoxRoles(reaction);
  const done = t >= 0.85;
  const tags = reaction.reactants.map(([key]) => (roles.oxidised.includes(key) ? { kind: 'oxidised', text: 'gains O · oxidised' } : roles.reduced.includes(key) ? { kind: 'reduced', text: 'loses O · reduced' } : key === 'O2' ? { kind: 'neutral', text: 'gives oxygen' } : null));
  const travel = phaseAt(t).travel;
  const nameOf = (k) => fmt(SPECIES[k].formula);

  const toSvg = (event) => {
    const pt = svgRef.current.createSVGPoint();
    pt.x = event.clientX; pt.y = event.clientY;
    return pt.matrixTransform(svgRef.current.getScreenCTM().inverse());
  };
  const onAtomPointerDown = (event, atom) => { event.preventDefault(); drag.current = atom; svgRef.current.setPointerCapture?.(event.pointerId); };
  const onPointerMove = (event) => {
    const atom = drag.current;
    if (!atom || !svgRef.current) return;
    const p = toSvg(event);
    const dx = atom.to.x - atom.from.x; const dy = atom.to.y - atom.from.y;
    const f = ((p.x - atom.from.x) * dx + (p.y - atom.from.y) * dy) / (dx * dx + dy * dy || 1);
    scrub(f >= 1 ? 1 : f <= 0 ? 0 : progressForTravel(f));
  };
  const endDrag = () => { drag.current = null; };

  return <>
    <Heading title="Follow the oxygen atom" line="Drag the ringed oxygen atom, or run the reaction, and see who gains and who loses oxygen." formula="Gain of O = oxidation · Loss of O = reduction" />
    <div className="circuit-parts" role="group" aria-label="Choose a redox reaction">
      {REDOX_REACTIONS.map((r) => <button key={r.id} type="button" className={r.id === reactionId ? 'active' : ''} aria-pressed={r.id === reactionId} onClick={() => { setReactionId(r.id); scrub(0); }}>{r.label}</button>)}
    </div>
    <div className="optics-diagram-wrap">
      <svg ref={svgRef} viewBox="0 0 840 410" role="img" onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} className="rl-touch"
        aria-label={`${equationText(reaction, false)}. ${done ? `Oxidised: ${roles.oxidised.map((k) => SPECIES[k].name).join(', ')}. ${roles.reduced.length ? `Reduced: ${roles.reduced.map((k) => SPECIES[k].name).join(', ')}.` : ''}` : `Oxygen transfer ${Math.round(travel * 100)} percent.`}`}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <text x="300" y="40" textAnchor="middle" className="rl-equation-text">{equationText(reaction, false)}</text>
        <rect x="592" y="60" width="236" height="336" rx="10" className="rl-side" />
        <text x="604" y="82" className="lab-label muted">In the china dish</text>
        <Arrow condition={reaction.condition} />
        <ParticleScene map={map} t={t} ring={moving} playing={playing} onAtomPointerDown={onAtomPointerDown} />
        <SideLabels reaction={{ ...reaction, reactants: reaction.reactants.map(([k, c]) => [k, c, '']), products: reaction.products.map(([k, c]) => [k, c, '']) }} t={t} tags={tags} />
        <path d="M640 280 Q710 330 780 280 Z" fill="#fffefa" stroke="#8b8e86" strokeWidth="2" />
        <ellipse cx="710" cy="284" rx="56" ry="9" fill={lerpColor(reaction.colour[0], reaction.colour[1], travel)} stroke="#9a9b92" />
        {reaction.condition === 'Heat' && <><rect x="690" y="330" width="40" height="22" rx="4" fill="#8a7f6c" /><Flame x={710} y={330} /></>}
        {reaction.id === 'cuo' && <text x="604" y="200" className="lab-label muted">H₂ gas →</text>}
        <text x="710" y="380" textAnchor="middle" className="lab-label">{reaction.id === 'cuo' ? (travel > 0.5 ? 'Black → brown' : 'Black CuO') : reaction.id === 'cu' ? (travel > 0.5 ? 'Brown → black' : 'Brown copper') : travel > 0.5 ? 'Metal forms' : 'Metal oxide + carbon'}</text>
      </svg>
    </div>
    <div className="circuit-parts rl-run-row">
      <button type="button" className="rl-primary" onClick={() => play(t >= 1 ? 0 : t)} disabled={playing}>{t >= 1 ? 'Run again' : 'Run reaction'}</button>
    </div>
    <div className="optics-controls">
      <label>Move the oxygen<output>{Math.round(travel * 100)}%</output><input type="range" min="0" max="100" value={Math.round(travel * 100)} onChange={(e) => { const f = Number(e.target.value) / 100; scrub(f >= 1 ? 1 : f <= 0 ? 0 : progressForTravel(f)); }} /></label>
    </div>
    <div className="optics-results">
      <Result label="Oxidised (gains oxygen)" value={done ? roles.oxidised.map(nameOf).join(', ') : '?'} />
      <Result label="Reduced (loses oxygen)" value={done ? (roles.reduced.length ? roles.reduced.map(nameOf).join(', ') : 'O₂ is the oxygen source') : '?'} />
      <Result label="Oxygen atoms moved" value={`${moving.length}`} />
    </div>
    <p className="optics-explanation">{done ? `${reaction.note} (${reaction.source})` : 'Watch where each ringed oxygen atom ends up. One substance gains it; the other loses it.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} question="In CuO + H₂ → Cu + H₂O, which substance is oxidised?" choices={[{ value: 'h2', label: 'Hydrogen (H₂)' }, { value: 'cuo', label: 'Copper(II) oxide (CuO)' }, { value: 'cu', label: 'Copper (Cu)' }]} answer="h2" explanation="The oxygen atom moves from CuO to H₂. Hydrogen gains oxygen, so it is oxidised; copper(II) oxide loses oxygen, so it is reduced." />
  </>;
}

// ---------------- Corrosion ----------------

const RUST_SPOTS = [[0, 205, 7], [2, 228, 8], [-3, 250, 6], [1, 272, 7], [-1, 292, 6], [3, 182, 5], [-2, 160, 4]];

const rand = (i, seed) => { const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };

function AirDots({ x, y, w, h, n, seed = 0 }) {
  return Array.from({ length: n }, (_, i) => <circle key={i} className="rl-drift" style={{ animationDelay: `${-((i * 0.7 + seed) % 4)}s` }} cx={x + rand(i, seed) * w} cy={y + rand(i + 50, seed) * h} r="3.5" fill={i % 5 === 0 ? '#d4473d' : '#3f6fc0'} opacity=".8" />);
}

function CorrosionMode({ topicId, onSimulationActivity }) {
  const { t, play, scrub, playing } = useTimeline(7000);
  const [painted, setPainted] = useState(false);
  const days = Math.round(t * 70) / 10;
  const results = RUST_TUBES.map((tube) => ({ ...tube, rust: rustFraction({ ...tube, painted: tube.id === 'A' && painted }, days) }));

  return <>
    <Heading title="When does iron rust?" line="Let the days pass and compare the three nails. Then paint nail A and try again." formula="Rust needs air + water" />
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={`Day ${days}. ${results.map((r) => `Tube ${r.id}: ${r.rust > 0.05 ? 'rusted' : 'no rust'}`).join('. ')}.${painted ? ' Nail A is painted.' : ''}`}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <text x="420" y="34" textAnchor="middle" className="rl-equation-text">Day {days.toFixed(1)}</text>
        {results.map((tube, i) => {
          const cx = 140 + i * 280;
          const waterTop = tube.id === 'A' ? 230 : tube.id === 'B' ? 120 : 400;
          return <g key={tube.id}>
            <path d={`M${cx - 45} 70 V318 Q${cx - 45} 350 ${cx} 350 Q${cx + 45} 350 ${cx + 45} 318 V70`} fill="#ffffff" fillOpacity=".45" stroke="#6f7a7f" strokeWidth="3" />
            <rect x={cx - 50} y="50" width="100" height="26" rx="5" fill="#a0784f" />
            {tube.water && <path d={`M${cx - 43} ${waterTop} V318 Q${cx - 43} 348 ${cx} 348 Q${cx + 43} 348 ${cx + 43} 318 V${waterTop} Z`} fill="#cfe3ea" />}
            {tube.id === 'B' && <rect x={cx - 43} y="104" width="86" height="16" fill="#e8c95a" />}
            {tube.id === 'C' && Array.from({ length: 16 }, (_, k) => <circle key={k} cx={cx - 34 + (k % 8) * 10} cy={334 - Math.floor(k / 8) * 11} r="6" fill="#fbfaf6" stroke="#b9b7ac" />)}
            {tube.air && <AirDots x={cx - 38} y={tube.id === 'A' ? 84 : 84} w={76} h={tube.id === 'A' ? 136 : 200} n={tube.id === 'A' ? 10 : 14} seed={i} />}
            {tube.id === 'A' && <AirDots x={cx - 38} y={240} w={76} h={90} n={6} seed={5} />}
            <g>
              <rect x={cx - 6} y="100" width="12" height="210" rx="3" fill={tube.id === 'A' && painted ? '#3d6a8c' : '#8f979d'} />
              <rect x={cx - 14} y="94" width="28" height="9" rx="3" fill={tube.id === 'A' && painted ? '#3d6a8c' : '#8f979d'} />
              <path d={`M${cx - 6} 310 L${cx} 326 L${cx + 6} 310Z`} fill={tube.id === 'A' && painted ? '#3d6a8c' : '#8f979d'} />
              <rect x={cx - 6} y="100" width="12" height="210" rx="3" fill="#9b4a1f" opacity={tube.rust * 0.45} />
              {tube.rust > 0.4 && Array.from({ length: 6 }, (_, k) => <circle key={`flake${k}`} cx={cx - 20 + k * 8} cy={340 - (k % 2) * 4} r="2.5" fill="#9b4a1f" opacity={(tube.rust - 0.4) * 1.6} />)}
              {RUST_SPOTS.map(([dx, y, r], k) => <ellipse key={k} cx={cx + dx} cy={y} rx={r * (0.6 + tube.rust * 0.6)} ry={r * 1.3} fill="#9b4a1f" opacity={Math.min(1, tube.rust * 1.4 - k * 0.08)} />)}
            </g>
            {tube.id === 'B' && <text x={cx + 52} y="117" className="lab-label muted">oil</text>}
            <text x={cx} y="378" textAnchor="middle" className="lab-label">{tube.title}</text>
            <text x={cx} y="398" textAnchor="middle" className={`rl-tag ${tube.rust > 0.05 ? 'reduced' : 'oxidised'}`}>{tube.rust > 0.05 ? `Reddish-brown rust (${Math.round(tube.rust * 100)}%)` : 'No rust'}</text>
          </g>;
        })}
      </svg>
    </div>
    <div className="circuit-parts rl-run-row">
      <button type="button" className="rl-primary" onClick={() => play(t >= 1 ? 0 : t)} disabled={playing}>{t >= 1 ? 'Start again' : 'Let days pass'}</button>
      <button type="button" className={painted ? 'active' : ''} aria-pressed={painted} onClick={() => setPainted((v) => !v)}>Paint nail A</button>
    </div>
    <div className="optics-controls">
      <label>Days<output>{days.toFixed(1)} days</output><input type="range" min="0" max="70" value={Math.round(t * 70)} onChange={(e) => scrub(Number(e.target.value) / 70)} /></label>
    </div>
    <div className="optics-results">
      {results.map((r) => <Result key={r.id} label={`Tube ${r.title}`} value={r.rust > 0.05 ? `Rusting · ${Math.round(r.rust * 100)}%` : 'No rust'} />)}
    </div>
    <p className="optics-explanation">{days < 1 ? 'All three nails start clean and shiny. Oil on B keeps air out of the boiled water; calcium chloride in C dries the air.'
      : painted ? 'Paint keeps air and water away from the iron, so nail A stays shiny. This is why iron railings and car bodies are painted.'
        : 'Only nail A, with both air and water, gets a reddish-brown coat of rust. Corrosion of iron is called rusting; copper turns green and silver turns black.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} question="After a few days, which nail has rusted?" choices={[{ value: 'A', label: 'Only A (air + water)' }, { value: 'B', label: 'Only B (boiled water + oil)' }, { value: 'all', label: 'All three' }]} answer="A" explanation="Iron rusts only when both air and water are present. B has no dissolved air and C has dry air (NCERT Activity 3.14)." />
  </>;
}

// ---------------- Rancidity ----------------

const CHIPS = [[-70, 0], [-30, -8], [10, 2], [50, -6], [-50, -26], [-5, -30], [35, -28], [70, -14]];

function ChipBag({ cx, label, gas, level }) {
  const chipColor = lerpColor('#e8b84a', '#9a7b3e', level);
  const oxygenShown = gas === 'air' ? 4 : 0;
  return <g>
    <path d={`M${cx - 120} 80 Q${cx - 135} 200 ${cx - 120} 320 L${cx + 120} 320 Q${cx + 135} 200 ${cx + 120} 80 Z`} fill="#fbfaf6" fillOpacity=".7" stroke="#6f7a7f" strokeWidth="3" />
    <path d={`M${cx - 122} 80 H${cx + 122} M${cx - 122} 320 H${cx + 122}`} stroke="#6f7a7f" strokeWidth="6" strokeDasharray="4 4" />
    {Array.from({ length: 18 }, (_, i) => { const isO2 = i < oxygenShown; const x = cx - 95 + rand(i, 3) * 190; const y = 105 + rand(i + 40, 3) * 120; return <g key={i} className="rl-drift" style={{ animationDelay: `${-(i % 5)}s` }}>
      <circle cx={x - 4} cy={y} r="4.5" fill={isO2 ? '#d4473d' : '#3f6fc0'} /><circle cx={x + 4} cy={y} r="4.5" fill={isO2 ? '#d4473d' : '#3f6fc0'} />
    </g>; })}
    {CHIPS.map(([dx, dy], i) => <g key={i}>
      <ellipse cx={cx + dx} cy={290 + dy} rx="30" ry="13" fill={chipColor} stroke="#a77d2c" strokeWidth="1.2" transform={`rotate(${(i * 23) % 40 - 20} ${cx + dx} ${290 + dy})`} />
      {[0, 1].map((k) => <circle key={k} cx={cx + dx - 8 + k * 14} cy={290 + dy - 2 + k * 3} r="3.2" fill="#5b4320" opacity={Math.max(0, level * 1.2 - 0.2)} />)}
    </g>)}
    {level > 0.35 && [0, 1, 2].map((i) => <path key={i} d={`M${cx - 30 + i * 30} 70 q10 -12 0 -24 q-10 -12 0 -24`} className="rl-smell" opacity={Math.min(1, (level - 0.35) * 2)} />)}
    <text x={cx} y="350" textAnchor="middle" className="lab-label">{label}</text>
    <rect x={cx - 80} y="362" width="160" height="12" rx="6" fill="#dedbd1" />
    <rect x={cx - 80} y="362" width={160 * (1 - level)} height="12" rx="6" fill={level > 0.5 ? '#bd752b' : '#56856b'} />
    <text x={cx} y="396" textAnchor="middle" className="lab-label muted">{level > 0.5 ? 'Rancid: smell and taste changed' : `Fresh ${Math.round((1 - level) * 100)}%`}</text>
  </g>;
}

function RancidityMode({ topicId, onSimulationActivity }) {
  const { t, play, scrub, playing } = useTimeline(7000);
  const [gasB, setGasB] = useState('nitrogen');
  const [antioxidant, setAntioxidant] = useState(false);
  const days = Math.round(t * 30);
  const levelA = rancidity({ gas: 'air' }, days);
  const levelB = rancidity({ gas: gasB, antioxidant }, days);
  const labelB = `Bag B · ${BAG_GASES[gasB].label.toLowerCase()}${antioxidant ? ' + antioxidant' : ''}`;

  return <>
    <Heading title="Why do chips go rancid?" line="Pass the days and compare a bag of air with a bag flushed with nitrogen." formula="Fats + oxygen → rancid (oxidation)" />
    <div className="optics-diagram-wrap">
      <svg viewBox="0 0 840 410" role="img" aria-label={`Day ${days}. Bag A with air is ${Math.round(levelA * 100)} percent rancid. ${labelB} is ${Math.round(levelB * 100)} percent rancid.`}>
        <rect width="840" height="410" rx="18" fill="#f0eee5" />
        <text x="420" y="34" textAnchor="middle" className="rl-equation-text">Day {days}</text>
        <ChipBag cx={210} label="Bag A · air" gas="air" level={levelA} />
        <ChipBag cx={630} label={labelB} gas={gasB} level={levelB} />
        <g transform="translate(372 150)">
          <circle cx="0" cy="0" r="5" fill="#d4473d" /><circle cx="9" cy="0" r="5" fill="#d4473d" /><text x="20" y="5" className="lab-label muted">O₂</text>
          <circle cx="0" cy="26" r="5" fill="#3f6fc0" /><circle cx="9" cy="26" r="5" fill="#3f6fc0" /><text x="20" y="31" className="lab-label muted">N₂</text>
        </g>
      </svg>
    </div>
    <div className="circuit-parts rl-run-row">
      <button type="button" className="rl-primary" onClick={() => play(t >= 1 ? 0 : t)} disabled={playing}>{t >= 1 ? 'Start again' : 'Let days pass'}</button>
      <button type="button" className={gasB === 'nitrogen' ? 'active' : ''} aria-pressed={gasB === 'nitrogen'} onClick={() => setGasB('nitrogen')}>Bag B: flush with nitrogen</button>
      <button type="button" className={gasB === 'air' ? 'active' : ''} aria-pressed={gasB === 'air'} onClick={() => setGasB('air')}>Bag B: fill with air</button>
      <button type="button" className={antioxidant ? 'active' : ''} aria-pressed={antioxidant} onClick={() => setAntioxidant((v) => !v)}>Add antioxidant to B</button>
    </div>
    <div className="optics-controls">
      <label>Days on the shelf<output>{days} days</output><input type="range" min="0" max="30" value={days} onChange={(e) => scrub(Number(e.target.value) / 30)} /></label>
    </div>
    <div className="optics-results">
      <Result label="Bag A · air" value={`${Math.round(levelA * 100)}% rancid`} />
      <Result label={labelB} value={`${Math.round(levelB * 100)}% rancid`} />
      <Result label="Oxygen in bag B" value={gasB === 'air' ? 'About 1 in 5 molecules' : 'Almost none'} />
    </div>
    <p className="optics-explanation">{days === 0 ? 'Both bags start with fresh chips. The red pairs are oxygen molecules.'
      : gasB === 'nitrogen' ? 'Oxygen oxidises the fats and oils in the chips in bag A, so their smell and taste change. Nitrogen in bag B keeps oxygen out.'
        : antioxidant ? 'Antioxidants slow down the oxidation of the fats, so bag B stays fresh longer even with air.' : 'Both bags hold air, so both batches of chips are oxidised and go rancid at the same rate.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} question="Why do chips makers flush bags with nitrogen?" choices={[{ value: 'oxygen', label: 'To keep oxygen away so fats are not oxidised' }, { value: 'flavour', label: 'To add flavour to the chips' }, { value: 'weight', label: 'To make the chips heavier' }]} answer="oxygen" explanation="Rancidity is the oxidation of fats and oils. Nitrogen replaces the oxygen in the bag, so oxidation slows down." />
  </>;
}

export default function ReactionLab({ topicId, onSimulationActivity }) {
  const mode = TOPIC_MODE[topicId] || 'balance';
  const props = { topicId, onSimulationActivity };
  return <section className={`optics-lab rl-lab rl-${mode}`} aria-label="Chemical reactions and equations lab">
    {mode === 'balance' && <BalanceMode {...props} />}
    {mode === 'types' && <TypesMode {...props} />}
    {mode === 'redox' && <RedoxMode {...props} />}
    {mode === 'corrosion' && <CorrosionMode {...props} />}
    {mode === 'rancidity' && <RancidityMode {...props} />}
  </section>;
}
