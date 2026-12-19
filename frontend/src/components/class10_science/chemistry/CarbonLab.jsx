import React, { useEffect, useRef, useState } from 'react';
import '../physics/OpticsLabs.css';
import './CarbonLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import * as M from './carbonModel.js';

const TOPIC_MODE = {
  'carbon-covalent-bond': 'bond',
  'versatile-nature-carbon': 'chain',
  'saturated-unsaturated-carbon': 'chain',
  'carbon-chains-branches-rings': 'chain',
  'functional-groups-carbon': 'groups',
  'homologous-series': 'series',
  'nomenclature-carbon-compounds': 'groups',
  'chemical-properties-carbon-compounds': 'combustion',
  'combustion-carbon-compounds': 'combustion',
  'oxidation-carbon-compounds': 'oxidation',
  'addition-reaction-carbon': 'addition',
  'substitution-reaction-carbon': 'substitution',
  'important-carbon-compounds-ethanol': 'ethanol',
  'properties-ethanol': 'ethanol',
  'properties-ethanoic-acid': 'acid',
  'soaps-detergents': 'soap',
};

// Starting state for topics that share a mode, so each opens on its own idea.
const TOPIC_PRESET = {
  'versatile-nature-carbon': { kind: 'straight', n: 5 },
  'saturated-unsaturated-carbon': { kind: 'straight', n: 2 },
  'carbon-chains-branches-rings': { kind: 'branched', n: 4 },
  'functional-groups-carbon': { n: 3, group: 'OH' },
  'nomenclature-carbon-compounds': { n: 3, group: 'CO' },
};

const EYEBROW = 'CLASS 10 · CARBON COMPOUNDS';
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const EL_COLOUR = { C: '#29343b', H: '#5f6a70', O: '#b5473a', N: '#2f5f9a', Cl: '#3c7d45', Br: '#8a4b2f' };
const WARM = '#bd752b';
const TEAL = '#287f88';
const GREEN = '#56856b';

function sub(text) {
  return String(text).replace(/([A-Za-z)\]])(\d+)/g, (_, a, d) => a + [...d].map((c) => SUBS[c]).join(''));
}

function eqDisplay(equation, label = '', names = {}) {
  const side = (items) => items.map(([c, f]) => `${c === 1 ? '' : c}${sub(names[f] || f)}`).join(' + ');
  return `${side(equation.reactants)} ${label ? `—${label}→` : '→'} ${side(equation.products)}`;
}

// ---------- shared hooks ----------

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : null;
    if (!query) return undefined;
    const update = () => setReduced(query.matches);
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

/** Seconds since mount, advanced with requestAnimationFrame while active. */
function useClock(active) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    let id;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTime((t) => t + dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
  return time;
}

function useTimeout() {
  const ids = useRef([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return (fn, ms) => { ids.current.push(setTimeout(fn, ms)); };
}

// ---------- shared UI ----------

function Heading({ title, lead, formula }) {
  return <div className="optics-lab-heading">
    <div><span className="optics-eyebrow">{EYEBROW}</span><h2>{title}</h2><p>{lead}</p></div>
    <span className="optics-formula cb-formula">{formula}</span>
  </div>;
}

function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }

function Range({ label, value, display, min, max, step = 1, onChange, disabled }) {
  return <label>{label}<output>{display ?? value}</output><input type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}

function Toggle({ active, onClick, children, label }) {
  return <button type="button" className={active ? 'active' : ''} aria-pressed={active} aria-label={label} onClick={onClick}>{children}</button>;
}

function Svg({ label, children, interactive = false }) {
  return <div className="optics-diagram-wrap cb-diagram"><svg viewBox="0 0 840 410" role={interactive ? 'group' : 'img'} aria-label={label}>
    <rect width="840" height="410" rx="18" fill="#f0eee5" />
    {children}
  </svg></div>;
}

function keyActivate(fn) {
  return (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };
}

/** Scale and centre a set of atoms inside a box without enlarging them. */
function fitTransform(atoms, box, pad = 26) {
  const xs = atoms.map((a) => a.x);
  const ys = atoms.map((a) => a.y);
  const minX = Math.min(...xs) - pad; const maxX = Math.max(...xs) + pad;
  const minY = Math.min(...ys) - pad; const maxY = Math.max(...ys) + pad;
  const s = Math.min(1, box.w / (maxX - minX), box.h / (maxY - minY));
  return { s, tx: box.x + box.w / 2 - (s * (minX + maxX)) / 2, ty: box.y + box.h / 2 - (s * (minY + maxY)) / 2 };
}

function bondLines(a, b, order, shrink = 14) {
  const dx = b.x - a.x; const dy = b.y - a.y; const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len; const uy = dy / len; const px = -uy; const py = ux;
  const offsets = order === 1 ? [0] : order === 2 ? [-4.5, 4.5] : [-7, 0, 7];
  return offsets.map((o) => ({ x1: a.x + ux * shrink + px * o, y1: a.y + uy * shrink + py * o, x2: b.x - ux * shrink + px * o, y2: b.y - uy * shrink + py * o }));
}

/** Structural formula drawing with optional clickable C–C bonds. */
function MoleculeDrawing({ molecule, box, onBondClick, highlight = new Set(), bondLabel }) {
  const { s, tx, ty } = fitTransform(molecule.atoms, box);
  return <g transform={`translate(${tx} ${ty}) scale(${s})`}>
    {molecule.bonds.map((bond, i) => {
      const a = molecule.atoms[bond.a]; const b = molecule.atoms[bond.b];
      const cc = a.el === 'C' && b.el === 'C';
      const colour = bond.order > 1 ? WARM : highlight.has(bond.a) && highlight.has(bond.b) ? TEAL : '#4b565c';
      const lines = bondLines(a, b, bond.order, a.el === 'H' || b.el === 'H' ? 12 : 14);
      return <g key={i}>
        {lines.map((l, k) => <line key={k} {...l} stroke={colour} strokeWidth={bond.order > 1 ? 3 : 2.4} strokeLinecap="round" />)}
        {cc && onBondClick && <line className="cb-bond-target" x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth="24" role="button" tabIndex={0}
          aria-label={`${bondLabel ? bondLabel(i) : 'Bond'}: ${M.bondName(bond.order)}. Press to change.`}
          onClick={() => onBondClick(i)} onKeyDown={keyActivate(() => onBondClick(i))} />}
      </g>;
    })}
    {molecule.atoms.map((atom, i) => <text key={i} x={atom.x} y={atom.y} textAnchor="middle" dominantBaseline="central"
      className={`cb-atom ${atom.el === 'H' ? 'is-h' : ''}`} fill={highlight.has(i) ? TEAL : EL_COLOUR[atom.el]}>{atom.el}</text>)}
  </g>;
}

// ---------- 4.1 covalent bond builder ----------

function bondSummary(molecule, orders) {
  const counts = new Map();
  molecule.bonds.forEach(([a, b], i) => {
    const key = `${molecule.atoms[a].el}–${molecule.atoms[b].el} ${M.bondName(orders[i])}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return [...counts].map(([k, c]) => (c > 1 ? `${c} × ${k}` : k)).join(', ');
}

const DIRS = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
const DIAG = [-Math.PI / 4, Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4];
function angleGap(a, b) { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }

function Electron({ x, y, style }) {
  if (style === 'dot') return <circle cx={x} cy={y} r="4.6" fill={WARM} />;
  return <g stroke={TEAL} strokeWidth="2.4" strokeLinecap="round"><line x1={x - 4.5} y1={y - 4.5} x2={x + 4.5} y2={y + 4.5} /><line x1={x - 4.5} y1={y + 4.5} x2={x + 4.5} y2={y - 4.5} /></g>;
}

function BondMode({ topicId, onActivity }) {
  const [key, setKey] = useState('H2');
  const molecule = M.BOND_MOLECULES[key];
  const [orders, setOrders] = useState(() => molecule.bonds.map(() => 0));
  const [view, setView] = useState('dot');
  const [note, setNote] = useState('');
  const status = M.shellStatus(molecule, orders);
  const complete = status.every((s) => s.full);
  const degree = molecule.atoms.map((_, i) => molecule.bonds.filter(([a, b]) => a === i || b === i).length);
  const centre = degree.indexOf(Math.max(...degree));
  const styleOf = (i) => (i === centre ? 'dot' : 'cross');

  function choose(k) { setKey(k); setOrders(M.BOND_MOLECULES[k].bonds.map(() => 0)); setNote(''); }
  function addPair(i) {
    if (M.canAddPair(molecule, orders, i)) { setOrders((o) => o.map((v, j) => (j === i ? v + 1 : v))); setNote(''); return; }
    const [a, b] = molecule.bonds[i];
    const stuck = [a, b].map((k) => status[k]).find((s) => s.shared >= M.VALENCY[s.el]) || status[a];
    setOrders((o) => o.map((v, j) => (j === i ? 0 : v)));
    setNote(`${stuck.el} has valency ${M.VALENCY[stuck.el]}: it has no more electrons to share, so this bond was cleared. Build it again.`);
  }

  const describe = `${molecule.name} ${molecule.label}: ${molecule.bonds.map(([a, b], i) => `${molecule.atoms[a].el}–${molecule.atoms[b].el} ${M.bondName(orders[i])}`).join(', ')}. ${status.map((s) => `${s.el} ${s.count} of ${s.target}`).join(', ')}. ${complete ? 'All shells full.' : 'Not complete.'}`;

  return <>
    <Heading title={`Share electrons to make ${molecule.label}`} lead="Click between two atoms to share one pair of electrons. Fill every outer shell." formula="1 shared pair = 1 covalent bond" />
    <div className="circuit-parts" role="group" aria-label="Choose a molecule">
      {Object.entries(M.BOND_MOLECULES).map(([k, m]) => <Toggle key={k} active={k === key} onClick={() => choose(k)}>{m.label}</Toggle>)}
      <span className="cb-divider" aria-hidden="true" />
      <Toggle active={view === 'dot'} onClick={() => setView('dot')}>Electron dots</Toggle>
      <Toggle active={view === 'line'} onClick={() => setView('line')}>Bond lines</Toggle>
      <button type="button" onClick={() => choose(key)}>Clear bonds</button>
    </div>
    <Svg interactive label={describe}>
      {molecule.atoms.map((atom, i) => <circle key={`s${i}`} cx={atom.x} cy={atom.y} r="70" fill={status[i].full ? '#e3ece4' : '#f7f5ee'} fillOpacity=".55"
        stroke={status[i].full ? GREEN : '#bfb8a8'} strokeWidth={status[i].full ? 2.5 : 1.6} strokeDasharray={status[i].full ? undefined : '6 5'} />)}
      {view === 'line' && molecule.bonds.map(([a, b], i) => orders[i] > 0 && bondLines(molecule.atoms[a], molecule.atoms[b], orders[i], 22).map((l, k) => <line key={`l${i}${k}`} {...l} stroke="#29343b" strokeWidth="3.2" strokeLinecap="round" />))}
      {view === 'dot' && molecule.bonds.map(([a, b], i) => {
        const A = molecule.atoms[a]; const B = molecule.atoms[b];
        const len = Math.hypot(B.x - A.x, B.y - A.y); const ux = (B.x - A.x) / len; const uy = (B.y - A.y) / len;
        const mx = (A.x + B.x) / 2; const my = (A.y + B.y) / 2;
        return Array.from({ length: orders[i] }, (_, j) => {
          const q = (j - (orders[i] - 1) / 2) * 14;
          return <g key={`p${i}${j}`}>
            <Electron x={mx - ux * 6.5 - uy * q} y={my - uy * 6.5 + ux * q} style={styleOf(a)} />
            <Electron x={mx + ux * 6.5 - uy * q} y={my + uy * 6.5 + ux * q} style={styleOf(b)} />
          </g>;
        });
      })}
      {view === 'dot' && molecule.atoms.map((atom, i) => {
        const bondDirs = molecule.bonds.flatMap(([a, b], k) => {
          if (orders[k] === 0 || (a !== i && b !== i)) return [];
          const other = molecule.atoms[a === i ? b : a];
          return [Math.atan2(other.y - atom.y, other.x - atom.x)];
        });
        const slots = [...DIRS, ...DIAG].filter((d) => bondDirs.every((b) => angleGap(d, b) > 0.8));
        const electrons = [];
        let left = status[i].unshared;
        for (const d of slots) {
          if (left <= 0) break;
          const take = Math.min(2, left); left -= take;
          for (let e = 0; e < take; e += 1) {
            const off = take === 2 ? (e ? 6 : -6) : 0;
            electrons.push({ x: atom.x + Math.cos(d) * 38 - Math.sin(d) * off, y: atom.y + Math.sin(d) * 38 + Math.cos(d) * off });
          }
        }
        return electrons.map((e, k) => <Electron key={`u${i}${k}`} x={e.x} y={e.y} style={styleOf(i)} />);
      })}
      {molecule.atoms.map((atom, i) => <text key={`a${i}`} x={atom.x} y={atom.y} textAnchor="middle" dominantBaseline="central" className="cb-atom cb-atom-big" fill={EL_COLOUR[atom.el]}>{atom.el}</text>)}
      {molecule.bonds.map(([a, b], i) => {
        const A = molecule.atoms[a]; const B = molecule.atoms[b];
        const mx = (A.x + B.x) / 2; const my = (A.y + B.y) / 2;
        const pair = `${A.el}–${B.el}`;
        const can = M.canAddPair(molecule, orders, i);
        return <g key={`c${i}`} className="cb-pair-button" role="button" tabIndex={0} aria-label={`${pair}: ${orders[i]} shared pair${orders[i] === 1 ? '' : 's'}. Press to ${can ? 'share one more pair' : 'clear this bond'}.`} onClick={() => addPair(i)} onKeyDown={keyActivate(() => addPair(i))}>
          <circle cx={mx} cy={my} r="24" className="cb-pair-zone" />
          {orders[i] === 0 && <text x={mx} y={my + 1} textAnchor="middle" dominantBaseline="central" className="cb-button-text">+</text>}
        </g>;
      })}
      <text x="24" y="36" className="lab-label">{molecule.name} · {molecule.label}</text>
      <text x="24" y="60" className={`lab-label ${complete ? 'cb-ok' : 'muted'}`}>{complete ? '✓ Every outer shell is full' : 'Outer shells not yet full'}</text>
      {view === 'dot' && <g transform="translate(24 384)"><circle cx="6" cy="-5" r="4.6" fill={WARM} /><text x="18" y="0" className="lab-label muted">{molecule.atoms[centre].el} electron</text>
        <g transform="translate(130 0)"><Electron x={6} y={-5} style="cross" /><text x="18" y="0" className="lab-label muted">{molecule.atoms.find((_, i) => i !== centre).el} electron</text></g></g>}
      <text x="816" y="384" textAnchor="end" className="lab-label muted">Green ring = full shell (H: 2, others: 8)</text>
    </Svg>
    <div className="optics-results">
      <Result label="Atoms with a full outer shell" value={`${status.filter((s) => s.full).length} of ${status.length}`} />
      <Result label="Outer-shell electrons" value={status.map((s) => `${s.el} ${s.count}/${s.target}`).join(' · ')} />
      <Result label="Bonds" value={bondSummary(molecule, orders)} />
    </div>
    <p className="optics-explanation" role="status">{note || (complete
      ? `Each atom now has a noble gas configuration by sharing, not by losing or gaining electrons. ${key === 'O2' ? 'Two shared pairs make a double bond.' : key === 'N2' ? 'Three shared pairs make a triple bond.' : key === 'CO2' ? 'Carbon makes two double bonds with oxygen.' : ''}`
      : `${molecule.label}: an atom with ${status.find((s) => !s.full)?.el} still needs ${status.find((s) => !s.full)?.target - status.find((s) => !s.full)?.count} more electron(s). Share pairs with its neighbour.`)}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="Build N₂. How many electron pairs do the two nitrogen atoms share?" choices={[{ value: '1', label: 'One pair (single bond)' }, { value: '2', label: 'Two pairs (double bond)' }, { value: '3', label: 'Three pairs (triple bond)' }]} answer="3" explanation="Nitrogen has 5 valence electrons and needs 3 more. Each atom gives 3 electrons, so 3 pairs are shared: a triple bond." />
  </>;
}

// ---------- 4.2 chains, branches and rings ----------

const KIND_LIMITS = { straight: [1, 10], branched: [4, 8], ring: [3, 6] };

function ChainMode({ topicId, onActivity, preset }) {
  const [kind, setKind] = useState(preset?.kind || 'straight');
  const [n, setN] = useState(preset?.n || 2);
  const skeletonBonds = (k, c) => M.carbonSkeleton(k, c).bonds.length;
  const [orders, setOrders] = useState(() => Array(skeletonBonds(preset?.kind || 'straight', preset?.n || 2)).fill(1));
  const [note, setNote] = useState('');
  const info = M.describeHydrocarbon(kind, n, orders);
  const molecule = M.buildHydrocarbon(kind, n, orders);
  const skeleton = M.carbonSkeleton(kind, n);

  function reshape(nextKind, nextN) {
    const [lo, hi] = KIND_LIMITS[nextKind];
    const c = Math.max(lo, Math.min(hi, nextN));
    setKind(nextKind); setN(c); setOrders(Array(skeletonBonds(nextKind, c)).fill(1)); setNote('');
  }
  function clickBond(i) {
    const result = M.cycleBondOrder(skeleton, orders, i);
    setOrders(result.orders); setNote(result.message);
  }
  function benzene() { setKind('ring'); setN(6); setOrders([2, 1, 2, 1, 2, 1]); setNote(''); }

  const name = info.name || (kind === 'straight' ? 'more than one multiple bond' : kind === 'branched' ? 'branched, unsaturated' : 'unsaturated ring');
  const label = `${kind} carbon chain with ${n} carbon atoms, formula ${info.formula}, ${info.saturated ? 'saturated' : 'unsaturated'}${info.name ? `, ${info.name}` : ''}.`;

  return <>
    <Heading title="Build a carbon skeleton" lead="Change the number of carbons and the shape. Click a C–C bond to make it double or triple." formula="Carbon valency = 4 · fill the rest with H" />
    <div className="circuit-parts" role="group" aria-label="Chain shape">
      <Toggle active={kind === 'straight'} onClick={() => reshape('straight', n)}>Straight chain</Toggle>
      <Toggle active={kind === 'branched'} onClick={() => reshape('branched', n)}>Branched chain</Toggle>
      <Toggle active={kind === 'ring' && info.name !== 'benzene'} onClick={() => reshape('ring', n)}>Ring</Toggle>
      <Toggle active={info.name === 'benzene'} onClick={benzene}>Benzene</Toggle>
      <button type="button" onClick={() => reshape(kind, n)}>All single bonds</button>
    </div>
    <Svg interactive label={label}>
      <MoleculeDrawing molecule={molecule} box={{ x: 30, y: 55, w: 780, h: 300 }} onBondClick={clickBond} bondLabel={(i) => `C${skeleton.bonds[i].a + 1}–C${skeleton.bonds[i].b + 1} bond`} />
      <text x="24" y="36" className="lab-label">{sub(info.formula)} · {name}</text>
      <text x="816" y="36" textAnchor="end" className={`lab-label ${info.saturated ? 'cb-ok' : 'cb-warm'}`}>{info.saturated ? 'Saturated: only single C–C bonds' : 'Unsaturated: has a double or triple bond'}</text>
      <text x="420" y="392" textAnchor="middle" className="lab-label muted">{n > 1 ? 'Click any C–C bond: single → double → triple' : 'Add a second carbon to make a C–C bond'}</text>
    </Svg>
    <div className="optics-controls">
      <Range label="Carbon atoms" value={n} min={KIND_LIMITS[kind][0]} max={KIND_LIMITS[kind][1]} onChange={(v) => reshape(kind, v)} />
    </div>
    <div className="optics-results">
      <Result label="Molecular formula" value={sub(info.formula)} />
      <Result label="Name" value={name} />
      <Result label="Type" value={`${info.saturated ? 'Saturated' : 'Unsaturated'} · ${info.family}`} />
      <Result label="Covalent bonds (shared pairs)" value={info.sharedPairs} />
    </div>
    <p className="optics-explanation" role="status">{note || (kind === 'branched'
      ? `This branched chain has the same formula, ${sub(info.formula)}, as the straight chain with ${n} carbons. Same formula, different structure: structural isomers.`
      : info.name === 'benzene' ? 'Benzene, C₆H₆, is a ring of six carbons with alternate double bonds. It is unsaturated.'
        : info.saturated ? `Every carbon uses all 4 valencies with single bonds, so ${name} is saturated. Saturated compounds are not very reactive.`
          : `Each double or triple bond uses up carbon valencies, so fewer hydrogens fit. Unsaturated compounds are more reactive.`)}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="Build butane as a straight chain, then as a branched chain. What are these two compounds called?" choices={[{ value: 'isomers', label: 'Structural isomers' }, { value: 'homologues', label: 'Members of a homologous series' }, { value: 'allotropes', label: 'Allotropes' }]} answer="isomers" explanation="Both have the formula C₄H₁₀ but a different carbon skeleton, so they are structural isomers." />
  </>;
}

// ---------- 4.2.3 & 4.2.5 functional groups and nomenclature ----------

function groupHighlight(molecule, n, group) {
  const set = new Set();
  molecule.atoms.forEach((a, i) => { if (a.el !== 'C' && a.el !== 'H') set.add(i); });
  molecule.bonds.forEach((b) => {
    const A = molecule.atoms[b.a]; const B = molecule.atoms[b.b];
    if (A.el === 'O' && B.el === 'H') set.add(b.b);
    if (B.el === 'O' && A.el === 'H') set.add(b.a);
  });
  if (group === 'CHO' || group === 'COOH') {
    set.add(n - 1);
    if (group === 'CHO') molecule.bonds.forEach((b) => { if (b.a === n - 1 && molecule.atoms[b.b].el === 'H' && n > 1) set.add(b.b); });
  }
  if (group === 'CO') set.add(1);
  return set;
}

function GroupsMode({ topicId, onActivity, preset }) {
  const [n, setN] = useState(preset?.n || 3);
  const [group, setGroup] = useState(preset?.group || 'OH');
  const minN = M.FUNCTIONAL_GROUPS[group].minN;
  const molecule = M.buildFunctionalCompound(n, group);
  const named = M.nameCompound(n, group);
  const formula = M.hillFormula(M.elementCounts(molecule));
  const highlight = groupHighlight(molecule, n, group);
  function pick(g) { setGroup(g); setN((c) => Math.max(M.FUNCTIONAL_GROUPS[g].minN, c)); }

  return <>
    <Heading title="Swap a functional group onto the chain" lead="Pick a group and a chain length. The name changes by the NCERT prefix/suffix rules." formula={group === 'none' ? 'Name = chain name + prefix or suffix' : `${named.rule} = ${named.name}`} />
    <div className="circuit-parts" role="group" aria-label="Functional group">
      {Object.entries(M.FUNCTIONAL_GROUPS).map(([k, g]) => <Toggle key={k} active={k === group} onClick={() => pick(k)} label={`${g.cls} ${g.label}`}>{g.label === 'None' ? 'None (alkane)' : g.label}</Toggle>)}
    </div>
    <Svg label={`${named.name}, ${M.condensedFormula(n, group)}, class ${M.FUNCTIONAL_GROUPS[group].cls}.`}>
      <MoleculeDrawing molecule={molecule} box={{ x: 24, y: 50, w: 792, h: 260 }} highlight={highlight} />
      <text x="24" y="36" className="lab-label">{M.FUNCTIONAL_GROUPS[group].cls}{group !== 'none' && group !== 'ene' && group !== 'yne' ? ` · group ${M.FUNCTIONAL_GROUPS[group].formula}` : ''}</text>
      <text x="816" y="36" textAnchor="end" className="lab-label muted">{sub(M.condensedFormula(n, group))}</text>
      <text x="420" y="350" textAnchor="middle" className="cb-name-rule">{named.rule}</text>
      <text x="420" y="386" textAnchor="middle" className="cb-name">{named.name}</text>
    </Svg>
    <div className="optics-controls">
      <Range label="Carbon atoms (including the group's carbon)" value={n} min={minN} max={10} onChange={setN} />
    </div>
    <div className="optics-results">
      <Result label="Name" value={named.name} />
      <Result label="Class of compound" value={M.FUNCTIONAL_GROUPS[group].cls} />
      <Result label="Condensed formula" value={sub(M.condensedFormula(n, group))} />
      <Result label="Molecular formula" value={sub(formula)} />
    </div>
    <p className="optics-explanation">{group === 'none' ? `Count the carbons: ${n} carbon${n > 1 ? 's' : ''} gives ${named.name}. Now replace a hydrogen with a group.`
      : group === 'Cl' || group === 'Br' ? `The halogen replaces one hydrogen. Its name goes in front as a prefix: ${named.name}.`
        : group === 'ene' || group === 'yne' ? `An unsaturated chain changes the ending “ane” to “${group}”: ${named.name}.`
          : `The suffix begins with a vowel, so the final “e” of ${M.alkaneName(n)} is dropped: ${named.name}. The group, not the chain length, decides the properties.`}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="Put the ketone group –CO– on a chain of 3 carbons. What is its name?" choices={[{ value: 'propanone', label: 'Propanone' }, { value: 'propanal', label: 'Propanal' }, { value: 'propanol', label: 'Propanol' }]} answer="propanone" explanation="Propane − e + one = propanone. Propanal is the aldehyde (–CHO) and propanol is the alcohol (–OH)." />
  </>;
}

// ---------- 4.2.4 homologous series ----------

function SeriesMode({ topicId, onActivity }) {
  const [series, setSeries] = useState('alkane');
  const [n, setN] = useState(3);
  const info = M.SERIES[series];
  const member = M.seriesMember(series, n);
  const previous = n > info.minN ? M.seriesMember(series, n - 1) : null;
  const molecule = M.buildFunctionalCompound(n, info.group);
  const members = Array.from({ length: 10 - info.minN + 1 }, (_, i) => M.seriesMember(series, info.minN + i));
  const slot = 720 / 10;
  function pick(s) { setSeries(s); setN((c) => Math.max(M.SERIES[s].minN, c)); }

  return <>
    <Heading title="Climb a homologous series" lead="Slide n to add one carbon at a time. Watch the formula, mass and boiling point." formula={`${info.general} · next member: + CH₂`} />
    <div className="circuit-parts" role="group" aria-label="Homologous series">
      {Object.entries(M.SERIES).map(([k, s]) => <Toggle key={k} active={k === series} onClick={() => pick(k)}>{s.label}</Toggle>)}
    </div>
    <Svg interactive label={`${member.name}, ${member.formula}, molecular mass ${member.mass} u, boiling point about ${member.boilingPoint} K.`}>
      <MoleculeDrawing molecule={molecule} box={{ x: 20, y: 34, w: 800, h: 196 }} />
      <text x="24" y="30" className="lab-label">n = {n} · {member.name} · {sub(member.formula)}</text>
      <text x="816" y="30" textAnchor="end" className="lab-label muted">{member.mass} u</text>
      <line x1="60" y1="378" x2="800" y2="378" stroke="#9aa19d" />
      <text x="60" y="252" className="lab-label muted">Boiling point (K)</text>
      {members.map((m) => {
        const x = 80 + (m.n - 1) * slot;
        const h = (m.boilingPoint / 520) * 110;
        const current = m.n === n;
        return <g key={m.n} className="cb-bar" role="button" tabIndex={0} aria-label={`Show n = ${m.n}, ${m.name}`} onClick={() => setN(m.n)} onKeyDown={keyActivate(() => setN(m.n))}>
          <rect x={x} y={378 - h} width={slot - 16} height={h} rx="3" fill={current ? WARM : '#c9d6cc'} />
          <text x={x + (slot - 16) / 2} y={398} textAnchor="middle" className="lab-label muted">{m.n}</text>
          {current && <text x={x + (slot - 16) / 2} y={378 - h - 8} textAnchor="middle" className="lab-label">{m.boilingPoint} K</text>}
        </g>;
      })}
    </Svg>
    <div className="optics-controls">
      <Range label="Number of carbon atoms, n" value={n} min={info.minN} max={10} onChange={setN} />
    </div>
    <div className="optics-results">
      <Result label="Formula" value={sub(member.formula)} />
      <Result label="Molecular mass" value={`${member.mass} u`} />
      <Result label={previous ? `Difference from ${previous.name}` : 'First member'} value={previous ? `CH₂ · ${member.mass - previous.mass} u` : member.name} />
      <Result label="Boiling point (approx.)" value={`${member.boilingPoint} K`} />
    </div>
    <p className="optics-explanation">Each member differs from the next by –CH₂– (14 u). As mass increases, melting and boiling points rise, but the chemical properties stay similar because they are set by the functional group.</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="Step from one alkane to the next. By how much does the molecular mass change?" choices={[{ value: '14', label: '14 u' }, { value: '12', label: '12 u' }, { value: '16', label: '16 u' }]} answer="14" explanation="Each step adds –CH₂–: 12 u + 2 × 1 u = 14 u." />
  </>;
}

// ---------- 4.3.1 combustion ----------

const SMOKE = Array.from({ length: 16 }, (_, i) => ({ phase: (i * 0.37) % 1, dx: ((i * 53) % 27) - 13, r: 4 + (i % 4) }));

function CombustionMode({ topicId, onActivity, paused }) {
  const reduced = useReducedMotion();
  const [fuelKey, setFuelKey] = useState('methane');
  const [air, setAir] = useState(80);
  const [supply, setSupply] = useState('air');
  const [soot, setSoot] = useState(0);
  const fuel = M.FUELS[fuelKey];
  const gas = fuelKey === 'methane' || fuelKey === 'ethyne';
  const flame = M.flameFor({ saturated: fuel.saturated, airHole: gas ? air : 100, supply });
  const sooty = flame.type === 'sooty';
  const t = useClock(!reduced && !paused);
  const lastT = useRef(0);
  useEffect(() => {
    const dt = t - lastT.current; lastT.current = t;
    if (sooty && dt > 0) setSoot((s) => Math.min(1, s + dt / 10));
  }, [t, sooty]);
  const shownSoot = reduced && sooty ? Math.max(soot, 0.8) : soot;
  const equation = M.combustionEquation(fuel.formula);
  const baseY = gas ? 250 : 292;
  const flicker = reduced ? 0 : Math.sin(t * 9) * 5 + Math.sin(t * 13.7) * 3;
  const height = sooty ? 150 : 95;
  const tipY = baseY - height;

  return <>
    <Heading title={`Burning ${fuel.label.toLowerCase()}`} lead={gas ? 'Open or close the air hole of the burner. Watch the flame and the metal plate.' : 'This fuel burns on a spatula in open air. Compare its flame with the others.'} formula={eqDisplay(equation)} />
    <div className="circuit-parts" role="group" aria-label="Fuel">
      {Object.entries(M.FUELS).map(([k, f]) => <Toggle key={k} active={k === fuelKey} onClick={() => setFuelKey(k)}>{f.label} ({sub(f.formula)})</Toggle>)}
      <span className="cb-divider" aria-hidden="true" />
      <Toggle active={supply === 'oxygen'} onClick={() => setSupply((s) => (s === 'air' ? 'oxygen' : 'air'))}>Pure oxygen supply</Toggle>
      <button type="button" onClick={() => setSoot(0)}>Clean the plate</button>
    </div>
    <Svg label={`${fuel.label} burns with a ${sooty ? 'yellow, sooty flame and black smoke' : 'clean blue flame'}. Soot on plate ${Math.round(shownSoot * 100)} percent.`}>
      <defs>
        <linearGradient id="cb-yellow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#3f6fb8" /><stop offset=".18" stopColor="#f39a2a" /><stop offset=".6" stopColor="#f7c840" /><stop offset="1" stopColor="#fde58a" stopOpacity=".7" /></linearGradient>
        <linearGradient id="cb-blue" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#2a55c9" /><stop offset="1" stopColor="#7fb2f0" stopOpacity=".55" /></linearGradient>
      </defs>
      <rect x="180" y="44" width="240" height="14" rx="3" fill="#b8bec2" stroke="#7c858a" />
      <rect x="180" y="44" width="240" height="14" rx="3" fill="#1e1e1e" opacity={shownSoot * 0.9} />
      <text x="430" y="56" className="lab-label muted">Metal plate</text>
      {sooty && SMOKE.map((p, i) => {
        const f = reduced ? p.phase : (t * 0.6 + p.phase) % 1;
        const y = tipY - f * (tipY - 64);
        return <circle key={i} cx={300 + p.dx * (0.5 + f)} cy={y} r={p.r * (0.7 + f)} fill="#2f2f2f" opacity={0.55 * (1 - f * 0.6)} />;
      })}
      {sooty
        ? <path d={`M${280} ${baseY} C${262} ${baseY - 60} ${296 + flicker} ${tipY + 40} ${300 + flicker} ${tipY} C${306 + flicker} ${tipY + 40} ${338} ${baseY - 60} ${320} ${baseY} Z`} fill="url(#cb-yellow)" />
        : <g><path d={`M${282} ${baseY} C${276} ${baseY - 40} ${298} ${tipY + 20} ${300 + flicker * 0.3} ${tipY} C${302} ${tipY + 20} ${324} ${baseY - 40} ${318} ${baseY} Z`} fill="url(#cb-blue)" opacity=".75" />
          <path d={`M290 ${baseY} Q300 ${baseY - 70} 310 ${baseY} Z`} fill="#8fd0ff" opacity=".9" /></g>}
      {gas ? <g>
        <rect x="286" y={baseY} width="28" height="110" fill="#9aa4aa" stroke="#6d777c" />
        <rect x="282" y="318" width="36" height="20" fill="#7d878d" />
        <rect x={300 - (2 + air * 0.12)} y="322" width={4 + air * 0.24} height="12" fill="#29343b" />
        <rect x="230" y="360" width="140" height="16" rx="4" fill="#6d777c" />
        <path d="M230 368H150" stroke="#6d777c" strokeWidth="8" />
        <text x="150" y="350" className="lab-label muted">{fuel.label}</text>
        <text x="335" y="312" className="lab-label muted">Air hole</text>
      </g> : <g>
        <path d="M230 300 L380 300" stroke="#8c949a" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="300" cy="296" rx="26" ry="6" fill={fuelKey === 'ethanol' ? '#cfe3e6' : '#f3f1ea'} stroke="#8c949a" />
        <text x="250" y="330" className="lab-label muted">{fuel.label} on a spatula</text>
      </g>}
      <g transform="translate(500 110)">
        <text className="lab-label" y="0">{sooty ? 'Yellow, sooty flame' : 'Clean blue flame'}</text>
        <text className="lab-label muted" y="30">{flame.complete ? 'Complete combustion' : 'Incomplete combustion'}</text>
        <text className="lab-label muted" y="60">Products: {flame.complete ? 'CO₂ + H₂O' : 'CO₂, H₂O, CO and soot (C)'}</text>
        <text className="lab-label muted" y="90">{fuel.saturated ? 'Saturated fuel' : 'Unsaturated fuel'}{gas ? ` · air hole ${air}% open` : ' · open air'}</text>
        <text className="lab-label muted" y="120">{supply === 'oxygen' ? 'Burning in pure oxygen' : 'Burning in air'}</text>
      </g>
    </Svg>
    <div className="optics-controls">
      <Range label="Burner air hole" value={air} display={gas ? `${air}% open` : 'not used (spatula)'} min={0} max={100} step={5} onChange={setAir} disabled={!gas || supply === 'oxygen'} />
    </div>
    <div className="optics-results">
      <Result label="Flame" value={sooty ? 'Yellow with black smoke' : 'Blue, no smoke'} />
      <Result label="Combustion" value={flame.complete ? 'Complete' : 'Incomplete'} />
      <Result label="Soot on plate" value={`${Math.round(shownSoot * 100)}%`} />
      <Result label="Balanced equation (complete)" value={eqDisplay(equation)} />
    </div>
    <p className="optics-explanation">{supply === 'oxygen' ? 'With enough oxygen, even an unsaturated fuel burns completely. This is why ethyne is burnt with oxygen, not air, for welding.'
      : !fuel.saturated ? 'Unsaturated compounds give a yellow flame with lots of black smoke, leaving soot on the plate.'
        : sooty ? 'Limiting the air supply gives incomplete combustion, even for a saturated fuel. The yellow colour is glowing unburnt carbon (soot).'
          : 'A saturated fuel with enough air burns with a clean blue flame. A gas stove has air inlets for this reason.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="Burn methane and close the air hole. What happens?" choices={[{ value: 'sooty', label: 'Yellow, sooty flame' }, { value: 'blue', label: 'Flame stays clean and blue' }, { value: 'out', label: 'No change at all' }]} answer="sooty" explanation="With limited air, even a saturated hydrocarbon burns incompletely and gives a sooty flame, like blackened cooking vessels when the stove's air holes are blocked." />
  </>;
}

// ---------- 4.3.2 oxidation ----------

const PORTIONS = 6;

function OxidationMode({ topicId, onActivity }) {
  const [oxidiser, setOxidiser] = useState('kmno4');
  const [drops, setDrops] = useState(0);
  const ox = M.OXIDISERS[oxidiser];
  const state = M.oxidationAfterDrops(drops, PORTIONS);
  const liquid = state.colourPersists ? ox.colour : oxidiser === 'k2cr2o7' && drops > 0 ? ox.spentColour : '#eef3f2';
  const liquidOpacity = state.colourPersists ? Math.min(0.9, 0.45 + state.excess * 0.12) : oxidiser === 'k2cr2o7' && drops > 0 ? 0.35 + 0.05 * Math.min(drops, PORTIONS) : 0.9;
  function addDrop() { setDrops((d) => Math.min(d + 1, 12)); }
  function chooseOx(k) { setOxidiser(k); setDrops(0); }

  return <>
    <Heading title="Oxidise ethanol to ethanoic acid" lead="Add the oxidising agent one drop at a time to warm ethanol. Does its colour stay?" formula="CH₃CH₂OH + 2[O] → CH₃COOH + H₂O" />
    <div className="circuit-parts" role="group" aria-label="Oxidising agent">
      {Object.entries(M.OXIDISERS).map(([k, o]) => <Toggle key={k} active={k === oxidiser} onClick={() => chooseOx(k)}>{o.label}</Toggle>)}
      <span className="cb-divider" aria-hidden="true" />
      <button type="button" onClick={addDrop} disabled={drops >= 12}>Add one drop</button>
      <button type="button" onClick={() => setDrops(0)}>Fresh ethanol</button>
    </div>
    <Svg interactive label={`${drops} drops of ${ox.label} added. ${state.ethanolLeft} of ${PORTIONS} portions of ethanol left. Colour ${state.colourPersists ? 'stays' : 'disappears'}.`}>
      <g className="cb-pair-button" role="button" tabIndex={0} aria-label="Add one drop from the dropper" onClick={addDrop} onKeyDown={keyActivate(addDrop)}>
        <rect x="290" y="22" width="30" height="36" rx="12" fill="#3d4549" />
        <path d="M298 58 H312 L308 104 H302 Z" fill="#dfe8ea" stroke="#7c858a" />
        <rect x="301" y="70" width="8" height="28" fill={ox.colour} opacity=".8" />
        <text x="335" y="48" className="lab-label muted">Dropper: click</text>
      </g>
      {drops > 0 && <circle key={drops} className="cb-drop" cx="305" cy="112" r="5" fill={ox.colour} />}
      <rect x="150" y="200" width="310" height="170" rx="10" fill="#d6e7ea" stroke="#7c9aa1" strokeWidth="2" />
      <text x="160" y="392" className="lab-label muted">Warm water bath</text>
      {[200, 260, 390].map((x) => <path key={x} d={`M${x} 190 q8 -12 0 -24 q-8 -12 0 -24`} fill="none" stroke="#b8c4c8" strokeWidth="2" />)}
      <path d="M282 112 V330 a23 23 0 0 0 46 0 V112" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
      <path d="M284.5 236 V330 a20.5 20.5 0 0 0 41 0 V236 Z" fill={liquid} opacity={liquidOpacity} />
      {drops > 0 && !state.colourPersists && <circle key={`f${drops}`} className="cb-flash" cx="305" cy="242" r="16" fill={ox.colour} />}
      <text x="340" y="250" className="lab-label">3 mL ethanol</text>
      <g transform="translate(520 60)">
        <text className="lab-label" y="0">In the test tube</text>
        {Array.from({ length: PORTIONS }, (_, i) => {
          const done = i < state.acidFormed;
          return <g key={i} transform={`translate(0 ${22 + i * 44})`}>
            <rect width="250" height="34" rx="6" fill={done ? '#f6ead9' : '#e7efe8'} stroke={done ? WARM : GREEN} />
            <text x="12" y="23" className="lab-label">{done ? 'CH₃COOH · ethanoic acid' : 'CH₃CH₂OH · ethanol'}</text>
          </g>;
        })}
      </g>
    </Svg>
    <div className="optics-results">
      <Result label="Drops added" value={drops} />
      <Result label="Ethanol left" value={`${state.ethanolLeft} of ${PORTIONS} portions`} />
      <Result label="Colour of oxidising agent" value={state.colourPersists ? 'Stays (excess)' : drops ? 'Disappears' : '—'} />
    </div>
    <p className="optics-explanation" role="status">{state.colourPersists
      ? 'All the ethanol is now ethanoic acid. Nothing is left to oxidise, so the extra oxidising agent keeps its colour.'
      : drops ? 'The colour disappears because the oxidising agent gives oxygen to ethanol and is used up. Ethanol is oxidised to ethanoic acid.'
        : 'Alkaline potassium permanganate and acidified potassium dichromate add oxygen to ethanol, so they are oxidising agents.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="Keep adding drops. Why does the colour finally stay?" choices={[{ value: 'used', label: 'All the ethanol has been oxidised' }, { value: 'catalyst', label: 'KMnO₄ is only a catalyst' }, { value: 'cold', label: 'The ethanol has cooled down' }]} answer="used" explanation="Each drop is used up while ethanol remains. When all ethanol has become ethanoic acid, excess oxidising agent stays coloured." />
  </>;
}

// ---------- 4.3.3 addition ----------

const SUBSTRATES = {
  ethene: { label: 'Ethene', n: 2, orders: [2] },
  oil: { label: 'Vegetable-oil chain (part)', n: 10, orders: [1, 1, 2, 1, 1, 2, 1, 1, 1] },
};

function AdditionMode({ topicId, onActivity }) {
  const reduced = useReducedMotion();
  const later = useTimeout();
  const [substrate, setSubstrate] = useState('ethene');
  const [orders, setOrders] = useState(SUBSTRATES.ethene.orders);
  const [catalyst, setCatalyst] = useState(true);
  const [flying, setFlying] = useState(null);
  const [note, setNote] = useState('');
  const sub0 = SUBSTRATES[substrate];
  const molecule = M.buildHydrocarbon('straight', sub0.n, orders, { x: 420, y: 150 });
  const info = M.describeHydrocarbon('straight', sub0.n, orders);
  const box = { x: 30, y: 30, w: 780, h: 200 };
  const fit = fitTransform(molecule.atoms, box);
  const target = orders.findIndex((o) => o > 1);

  function choose(k) { setSubstrate(k); setOrders(SUBSTRATES[k].orders); setNote(''); setFlying(null); }
  function addH2() {
    if (flying !== null) return;
    if (target < 0) { setNote('No double bonds are left. The chain is saturated.'); return; }
    if (!catalyst) { setNote('No reaction: hydrogen adds only in the presence of a catalyst such as nickel or palladium.'); return; }
    setNote('');
    const apply = () => { setOrders((o) => M.hydrogenateOnce(o) || o); setFlying(null); };
    if (reduced) { apply(); return; }
    setFlying(target);
    later(apply, 700);
  }
  const bond = target >= 0 ? molecule.bonds[target] : null;
  const mid = bond ? { x: fit.tx + fit.s * (molecule.atoms[bond.a].x + molecule.atoms[bond.b].x) / 2, y: fit.ty + fit.s * molecule.atoms[bond.a].y } : null;
  const solid = substrate === 'oil' && info.saturated;

  return <>
    <Heading title="Add hydrogen across a double bond" lead="Switch the nickel catalyst on or off, then add hydrogen molecules one by one." formula={substrate === 'ethene' ? 'CH₂=CH₂ + H₂ —Ni→ CH₃–CH₃' : 'Unsaturated oil + H₂ —Ni→ saturated fat'} />
    <div className="circuit-parts" role="group" aria-label="Addition reaction controls">
      {Object.entries(SUBSTRATES).map(([k, s]) => <Toggle key={k} active={k === substrate} onClick={() => choose(k)}>{s.label}</Toggle>)}
      <span className="cb-divider" aria-hidden="true" />
      <Toggle active={catalyst} onClick={() => { setCatalyst((c) => !c); setNote(''); }}>Nickel catalyst {catalyst ? 'on' : 'off'}</Toggle>
      <button type="button" onClick={addH2}>Add one H₂</button>
      <button type="button" onClick={() => choose(substrate)}>Start again</button>
    </div>
    <Svg interactive label={`${sub0.label}: ${info.formula}, ${info.saturated ? 'saturated' : `${info.doubles} double bond(s) left`}. Catalyst ${catalyst ? 'on' : 'off'}.`}>
      <MoleculeDrawing molecule={molecule} box={box} onBondClick={(i) => { if (orders[i] > 1) addH2(); }} bondLabel={(i) => `C${i + 1}–C${i + 2} bond`} />
      {flying !== null && mid && <g className="cb-fly" style={{ '--fx': `${780 - mid.x}px`, '--fy': `${300 - mid.y}px` }}>
        <text x={mid.x} y={mid.y - 24} textAnchor="middle" className="lab-label cb-warm">H–H</text>
      </g>}
      <text x="24" y="30" className="lab-label">{sub(info.formula)} · {info.saturated ? 'saturated' : 'unsaturated'}</text>
      <path d="M260 255 V372 a14 14 0 0 0 14 14 H566 a14 14 0 0 0 14 -14 V255" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
      {substrate === 'oil'
        ? <rect x="262" y={solid ? 318 : 300} width="316" height={solid ? 66 : 84} rx="4" fill={solid ? '#f1e4bd' : '#e8c64a'} opacity={solid ? 1 : 0.75} stroke={solid ? '#cdb77a' : 'none'} />
        : <g>{Array.from({ length: 18 }, (_, i) => <circle key={i} cx={280 + ((i * 47) % 280)} cy={270 + ((i * 31) % 100)} r="3" fill={info.saturated ? '#8a949a' : WARM} opacity=".6" />)}</g>}
      {catalyst && Array.from({ length: 22 }, (_, i) => <circle key={`n${i}`} cx={272 + i * 13.5} cy={378 - (i % 3) * 3} r="3.4" fill="#5b6266" />)}
      <text x="600" y="300" className="lab-label muted">{substrate === 'oil' ? (solid ? 'Solid fat (vanaspati)' : 'Liquid vegetable oil') : info.saturated ? 'Ethane gas' : 'Ethene gas'}</text>
      {catalyst && <text x="600" y="380" className="lab-label muted">Nickel (catalyst)</text>}
      <text x="600" y="250" className="lab-label muted">H₂ supply →</text>
    </Svg>
    <div className="optics-results">
      <Result label="Formula" value={sub(info.formula)} />
      <Result label="Double bonds left" value={info.doubles} />
      <Result label="Catalyst" value={catalyst ? 'Nickel present' : 'None'} />
    </div>
    <p className="optics-explanation" role="status">{note || (info.saturated
      ? substrate === 'oil' ? 'All C=C bonds took up hydrogen. Hydrogenation of vegetable oils with a nickel catalyst is used to make vanaspati ghee. The nickel is unchanged.' : 'Ethene added one H₂ molecule and became ethane, a saturated hydrocarbon. The nickel is unchanged.'
      : 'Each H₂ adds across one double bond and makes it single. Click a double bond or press Add one H₂.')}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="Turn the nickel off and add hydrogen. What is the role of nickel?" choices={[{ value: 'catalyst', label: 'It is a catalyst' }, { value: 'reactant', label: 'It is used up as a reactant' }, { value: 'product', label: 'It is a product' }]} answer="catalyst" explanation="A catalyst makes the reaction happen without being changed itself. Unsaturated hydrocarbons add hydrogen in the presence of nickel or palladium." />
  </>;
}

// ---------- 4.3.4 substitution ----------

const SUB_DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function SubstitutionMode({ topicId, onActivity }) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [sunlight, setSunlight] = useState(false);
  const [waiting, setWaiting] = useState(0);
  const state = M.chlorinationStep(step);
  useEffect(() => {
    if (!sunlight || waiting <= 0 || step >= 4) return undefined;
    const id = setTimeout(() => { setStep((s) => M.addChlorine(s, true)); setWaiting((w) => Math.max(0, w - 1)); }, reduced ? 0 : 650);
    return () => clearTimeout(id);
  }, [sunlight, waiting, step, reduced]);
  const equation = state.equation || M.chlorinationStep(1).equation;

  return <>
    <Heading title="Replace hydrogen with chlorine" lead="Add chlorine to methane. Then switch on sunlight and watch hydrogen atoms being replaced one by one." formula={`${eqDisplay(equation, 'sunlight')}`} />
    <div className="circuit-parts" role="group" aria-label="Substitution controls">
      <Toggle active={sunlight} onClick={() => setSunlight((s) => !s)}>Sunlight {sunlight ? 'on' : 'off'}</Toggle>
      <button type="button" onClick={() => setWaiting((w) => w + 1)} disabled={step + waiting >= 4}>Add one Cl₂</button>
      <button type="button" onClick={() => { setStep(0); setWaiting(0); }}>Fresh methane</button>
    </div>
    <Svg label={`${state.name}, ${state.formula}. ${state.hclFormed} HCl formed. ${waiting} chlorine molecules waiting. Sunlight ${sunlight ? 'on' : 'off'}.`}>
      {!sunlight && <rect width="840" height="410" rx="18" fill="#3a4248" opacity=".12" />}
      <g transform="translate(90 80)" opacity={sunlight ? 1 : 0.3}>
        <circle r="30" fill="#f2c14e" />
        {sunlight && Array.from({ length: 8 }, (_, i) => <line key={i} x1={Math.cos(i * Math.PI / 4) * 40} y1={Math.sin(i * Math.PI / 4) * 40} x2={Math.cos(i * Math.PI / 4) * 56} y2={Math.sin(i * Math.PI / 4) * 56} stroke="#e0a630" strokeWidth="4" strokeLinecap="round" />)}
        <text y="80" textAnchor="middle" className="lab-label muted">{sunlight ? 'Sunlight' : 'Dark'}</text>
      </g>
      <rect x="230" y="50" width="380" height="320" rx="40" fill={waiting > 0 ? '#e5edb8' : '#fbfbf8'} stroke="#6d777c" strokeWidth="2.4" opacity=".95" />
      {Array.from({ length: waiting }, (_, i) => <text key={i} x={270 + i * 86} y="350" className="lab-label cb-cl">Cl–Cl</text>)}
      <text x="420" y="215" textAnchor="middle" dominantBaseline="central" className="cb-atom cb-atom-big" fill={EL_COLOUR.C}>C</text>
      {SUB_DIRS.map(([dx, dy], i) => {
        const cl = i < state.chlorines;
        const d = cl ? 92 : 78;
        return <g key={i}>
          <line x1={420 + dx * 18} y1={215 + dy * 18} x2={420 + dx * (d - 18)} y2={215 + dy * (d - 18)} stroke="#4b565c" strokeWidth="2.6" />
          <text x={420 + dx * d} y={215 + dy * d} textAnchor="middle" dominantBaseline="central" className={`cb-atom ${cl ? '' : 'is-h'}`} fill={cl ? EL_COLOUR.Cl : EL_COLOUR.H}>{cl ? 'Cl' : 'H'}</text>
        </g>;
      })}
      <text x="420" y="88" textAnchor="middle" className="lab-label">{state.name} · {sub(state.formula)}</text>
      <g transform="translate(650 70)">
        <text className="lab-label">HCl formed</text>
        {Array.from({ length: state.hclFormed }, (_, i) => <g key={i} transform={`translate(0 ${24 + i * 40})`}><rect width="120" height="30" rx="6" fill="#eef1e4" stroke="#9cae6e" /><text x="60" y="21" textAnchor="middle" className="lab-label">H–Cl</text></g>)}
      </g>
    </Svg>
    <div className="optics-results">
      <Result label="Compound" value={`${state.name} (${sub(state.formula)})`} />
      <Result label="H replaced by Cl" value={`${state.chlorines} of 4`} />
      <Result label="Last step" value={state.equation ? eqDisplay(state.equation, 'sunlight') : 'No reaction yet'} />
    </div>
    <p className="optics-explanation" role="status">{waiting > 0 && !sunlight ? 'Methane is a saturated hydrocarbon and is fairly unreactive. In the dark the chlorine just waits.'
      : step === 0 ? 'Add chlorine and give sunlight. Chlorine replaces hydrogen atoms one at a time.'
        : `One Cl atom took the place of one H atom, and the H left with the other Cl as HCl. This is a substitution reaction.${step === 4 ? ' All four hydrogens are replaced.' : ''}`}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="In sunlight, what does each Cl₂ molecule do to methane?" choices={[{ value: 'replace', label: 'Replaces one H atom and forms HCl' }, { value: 'add', label: 'Adds across a double bond' }, { value: 'burn', label: 'Burns it to CO₂' }]} answer="replace" explanation="Chlorine replaces hydrogen atoms one by one: CH₄ + Cl₂ → CH₃Cl + HCl. One type of atom takes the place of another." />
  </>;
}

// ---------- 4.4.1 ethanol ----------

const BUBBLES = Array.from({ length: 14 }, (_, i) => ({ dx: ((i * 37) % 60) - 30, phase: (i * 0.29) % 1 }));

function EthanolMode({ topicId, onActivity, paused }) {
  const reduced = useReducedMotion();
  const [experiment, setExperiment] = useState('sodium');
  const [sodiumMg, setSodiumMg] = useState(23);
  const [dropAt, setDropAt] = useState(null);
  const [tested, setTested] = useState(false);
  const [temperature, setTemperature] = useState(350);
  const t = useClock(!reduced && !paused);
  const h2 = M.hydrogenFromSodium(sodiumMg);
  const progress = dropAt === null ? 0 : reduced ? 1 : Math.min(1, (t - dropAt) / 5);
  const gasMl = h2.volumeMl * progress;
  const ethene = M.dehydrationProduct(temperature) === 'ethene';
  const fizzing = experiment === 'sodium' ? progress > 0 && progress < 1 : ethene;
  function drop() { setDropAt(t); setTested(false); }

  return <>
    <Heading title={experiment === 'sodium' ? 'Sodium in ethanol' : 'Dehydrating ethanol'} lead={experiment === 'sodium' ? 'Drop a small piece of sodium into absolute ethanol, then test the gas.' : 'Heat ethanol with excess concentrated sulphuric acid. Raise the temperature.'}
      formula={experiment === 'sodium' ? eqDisplay(M.SODIUM_EQUATION, '', { CH3CH2ONa: 'CH3CH2O⁻Na⁺' }) : eqDisplay(M.DEHYDRATION_EQUATION, 'hot conc. H₂SO₄', { C2H4: 'CH2=CH2' })} />
    <div className="circuit-parts" role="group" aria-label="Ethanol experiment">
      <Toggle active={experiment === 'sodium'} onClick={() => setExperiment('sodium')}>Reaction with sodium</Toggle>
      <Toggle active={experiment === 'dehydration'} onClick={() => setExperiment('dehydration')}>Heat with conc. H₂SO₄</Toggle>
      <span className="cb-divider" aria-hidden="true" />
      {experiment === 'sodium' && <>
        <button type="button" onClick={drop}>Drop sodium</button>
        <button type="button" onClick={() => setTested(true)} disabled={gasMl <= 0}>Test gas with a burning splinter</button>
      </>}
    </div>
    {experiment === 'sodium' ? <Svg label={`Sodium ${sodiumMg} mg in ethanol. ${gasMl.toFixed(1)} mL hydrogen collected.${tested ? ' The gas burns with a pop.' : ''}`}>
      <path d="M150 150 V350 a16 16 0 0 0 16 16 H354 a16 16 0 0 0 16 -16 V150" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
      <rect x="152" y="200" width="216" height="164" rx="12" fill="#e4eef0" />
      <text x="160" y="392" className="lab-label muted">Absolute ethanol</text>
      {dropAt === null && <g><rect x={200 - 14 * Math.sqrt(sodiumMg / 23)} y="116" width={28 * Math.sqrt(sodiumMg / 23)} height="16" rx="3" fill="#a9b0b4" stroke="#6d777c" /><text x="150" y="100" className="lab-label muted">Sodium, {sodiumMg} mg</text></g>}
      {dropAt !== null && progress < 1 && <rect x={260 - 14 * (1 - progress) * Math.sqrt(sodiumMg / 23)} y={330} width={28 * (1 - progress) * Math.sqrt(sodiumMg / 23)} height={14 * (1 - progress) + 2} rx="3" fill="#a9b0b4" stroke="#6d777c" />}
      {fizzing && BUBBLES.map((b, i) => { const f = (t * 0.9 + b.phase) % 1; return <circle key={i} cx={260 + b.dx * f} cy={330 - f * 130} r={3 + f * 3} fill="none" stroke="#5e8fa0" strokeWidth="1.6" />; })}
      <path d="M260 150 V110 H520" fill="none" stroke="#8c949a" strokeWidth="6" />
      <rect x="520" y="90" width="260" height="40" rx="6" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2" />
      <rect x="522" y="92" width={256 * Math.min(1, gasMl / 24)} height="36" fill="#d6e7ea" />
      <rect x={522 + 256 * Math.min(1, gasMl / 24)} y="84" width="8" height="52" fill="#6d777c" />
      <text x="520" y="160" className="lab-label">Gas collected: {gasMl.toFixed(1)} mL H₂</text>
      <text x="520" y="186" className="lab-label muted">Gas syringe (scale 0–24 mL)</text>
      {tested && <g transform="translate(640 270)">
        <path d="M-90 40 L-10 0" stroke="#8a5a2b" strokeWidth="6" strokeLinecap="round" />
        <path d="M-8 2 q4 -22 12 -6 q4 -14 8 2 z" fill="#f39a2a" />
        <text x="20" y="-10" className="cb-pop">pop!</text>
        <text x="-90" y="80" className="lab-label muted">Hydrogen burns with a pop</text>
      </g>}
    </Svg> : <Svg label={`Ethanol heated with excess concentrated sulphuric acid at ${temperature} K. ${ethene ? 'Ethene gas is formed.' : 'No ethene yet.'}`}>
      <circle cx="270" cy="250" r="80" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
      <path d="M195 270 a80 80 0 0 0 150 0 Z" fill="#e8e2c8" />
      <rect x="255" y="100" width="30" height="80" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
      <rect x="252" y="96" width="36" height="10" fill="#6d777c" />
      <rect x="150" y="80" width="10" height="200" rx="5" fill="#fbfbf8" stroke="#6d777c" />
      <rect x="152" y={280 - ((temperature - 300) / 180) * 190} width="6" height={((temperature - 300) / 180) * 190} fill="#c4483a" />
      <text x="120" y="70" className="lab-label">{temperature} K</text>
      <path d={`M240 345 q30 ${-20 - (temperature - 300) / 8} 60 0 Z`} fill="#3f6fb8" opacity=".75" />
      <rect x="220" y="345" width="100" height="14" fill="#6d777c" />
      {ethene && BUBBLES.slice(0, 8).map((b, i) => { const f = (t * 0.8 + b.phase) % 1; return <circle key={i} cx={270 + b.dx * 0.8} cy={300 - f * 60} r={3 + f * 2} fill="none" stroke="#7c858a" strokeWidth="1.5" />; })}
      <path d="M285 115 H640 V160" fill="none" stroke="#8c949a" strokeWidth="6" />
      <rect x="590" y="160" width="100" height="160" rx="10" fill={ethene ? '#eef4f0' : '#fbfbf8'} stroke="#6d777c" strokeWidth="2.4" />
      <rect x="560" y="300" width="160" height="70" rx="6" fill="#d6e7ea" opacity=".8" />
      <text x="580" y="140" className="lab-label">{ethene ? 'Ethene, CH₂=CH₂' : 'No ethene yet'}</text>
      <text x="570" y="395" className="lab-label muted">Gas jar over water</text>
      <text x="360" y="230" className="lab-label muted">Ethanol + excess</text>
      <text x="360" y="252" className="lab-label muted">conc. H₂SO₄</text>
    </Svg>}
    <div className="optics-controls">
      {experiment === 'sodium'
        ? <Range label="Size of sodium piece" value={sodiumMg} display={`${sodiumMg} mg`} min={10} max={46} onChange={(v) => { setSodiumMg(v); setDropAt(null); setTested(false); }} />
        : <Range label="Temperature" value={temperature} display={`${temperature} K`} min={300} max={480} step={1} onChange={setTemperature} />}
    </div>
    <div className="optics-results">
      {experiment === 'sodium' ? <>
        <Result label="Sodium" value={`${sodiumMg} mg = ${h2.mmolNa.toFixed(2)} mmol`} />
        <Result label="Hydrogen (2 Na : 1 H₂)" value={`${(h2.mmolH2 * progress).toFixed(2)} mmol · ${gasMl.toFixed(1)} mL`} />
        <Result label="Other product" value="Sodium ethoxide" />
      </> : <>
        <Result label="Temperature" value={`${temperature} K`} />
        <Result label="Product" value={ethene ? 'Ethene + water' : 'None yet'} />
        <Result label="Role of conc. H₂SO₄" value="Dehydrating agent" />
      </>}
    </div>
    <p className="optics-explanation" role="status">{experiment === 'sodium'
      ? tested ? 'The pop shows the gas is hydrogen. Alcohols react with sodium to give hydrogen; with ethanol the other product is sodium ethoxide.' : dropAt === null ? 'A bigger piece of sodium gives more hydrogen: 2 Na give 1 H₂.' : 'Bubbles of gas rise from the sodium. Collect the gas and test it.'
      : ethene ? 'At 443 K, hot concentrated sulphuric acid removes water from ethanol and gives ethene, an unsaturated hydrocarbon.' : 'Below 443 K this set-up does not give ethene. Keep heating.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="Drop sodium into ethanol and test the gas. Which gas burns with a pop?" choices={[{ value: 'h2', label: 'Hydrogen' }, { value: 'co2', label: 'Carbon dioxide' }, { value: 'o2', label: 'Oxygen' }]} answer="h2" explanation="2Na + 2CH₃CH₂OH → 2CH₃CH₂O⁻Na⁺ + H₂. Hydrogen burns with a pop sound." />
  </>;
}

// ---------- 4.4.2 ethanoic acid ----------

const CONCS = [0.01, 0.1, 1];

function AcidMode({ topicId, onActivity, paused }) {
  const reduced = useReducedMotion();
  const [experiment, setExperiment] = useState('carbonate');
  const [concIndex, setConcIndex] = useState(1);
  const [minutes, setMinutes] = useState(0);
  const [poured, setPoured] = useState(false);
  const [saponified, setSaponified] = useState(false);
  const [salt, setSalt] = useState('NaHCO3');
  const [addedAt, setAddedAt] = useState(null);
  const t = useClock(!reduced && !paused && experiment === 'carbonate');
  const conc = CONCS[concIndex];
  const pHacetic = M.acidPH('CH3COOH', conc);
  const pHhcl = M.acidPH('HCl', conc);
  const ester = M.esterFraction(minutes);
  const smells = poured && !saponified && ester >= M.ESTER_SMELL_THRESHOLD;
  const fizz = addedAt === null ? 0 : reduced ? 1 : Math.min(1, (t - addedAt) / 4);
  const formula = experiment === 'ph' ? 'Weak acid: CH₃COOH ⇌ CH₃COO⁻ + H⁺ (partly)'
    : experiment === 'ester' ? (saponified ? eqDisplay(M.SAPONIFICATION_EQUATION) : eqDisplay(M.ESTER_EQUATION, 'acid', { CH3COOCH2CH3: 'CH3COOCH2CH3 (ester)' }))
      : eqDisplay(M.CARBONATE_EQUATIONS[salt]);

  return <>
    <Heading title={experiment === 'ph' ? 'How strong is ethanoic acid?' : experiment === 'ester' ? 'Make an ester' : 'Ethanoic acid and carbonates'}
      lead={experiment === 'ph' ? 'Compare dilute ethanoic acid with dilute HCl of the same concentration.' : experiment === 'ester' ? 'Warm ethanol and glacial acetic acid with a few drops of conc. H₂SO₄, then pour into water and smell.' : 'Add ethanoic acid to the salt. Pass the gas through lime water.'}
      formula={formula} />
    <div className="circuit-parts" role="group" aria-label="Ethanoic acid experiment">
      <Toggle active={experiment === 'carbonate'} onClick={() => setExperiment('carbonate')}>Carbonate test</Toggle>
      <Toggle active={experiment === 'ester'} onClick={() => setExperiment('ester')}>Esterification</Toggle>
      <Toggle active={experiment === 'ph'} onClick={() => setExperiment('ph')}>Compare with HCl</Toggle>
      <span className="cb-divider" aria-hidden="true" />
      {experiment === 'carbonate' && <>
        <Toggle active={salt === 'NaHCO3'} onClick={() => { setSalt('NaHCO3'); setAddedAt(null); }}>NaHCO₃</Toggle>
        <Toggle active={salt === 'Na2CO3'} onClick={() => { setSalt('Na2CO3'); setAddedAt(null); }}>Na₂CO₃</Toggle>
        <button type="button" onClick={() => setAddedAt(t)}>Add 2 mL ethanoic acid</button>
      </>}
      {experiment === 'ester' && <>
        <Toggle active={poured} onClick={() => setPoured((p) => !p)}>Pour into water and smell</Toggle>
        <Toggle active={saponified} onClick={() => setSaponified((s) => !s)}>Add NaOH (saponification)</Toggle>
      </>}
    </div>
    {experiment === 'carbonate' && <Svg label={`Ethanoic acid added to ${salt}. ${fizz > 0 ? 'Brisk effervescence; carbon dioxide turns lime water milky.' : 'Nothing added yet.'}`}>
      <path d="M220 110 V330 a28 28 0 0 0 56 0 V110" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
      <path d="M223 320 V330 a25 25 0 0 0 50 0 V320 Z" fill="#f5f5f2" stroke="#c9c9c2" />
      {fizz > 0 && <path d="M223 270 V330 a25 25 0 0 0 50 0 V270 Z" fill="#eef1e4" opacity=".9" />}
      {fizz > 0 && fizz < 1 && BUBBLES.map((b, i) => { const f = (t * 1.3 + b.phase) % 1; return <circle key={i} cx={248 + b.dx * 0.6} cy={345 - f * 80} r={2.5 + f * 2} fill="none" stroke="#7c858a" strokeWidth="1.4" />; })}
      <text x="140" y="392" className="lab-label muted">{salt === 'NaHCO3' ? 'Sodium hydrogencarbonate' : 'Sodium carbonate'} + acid</text>
      <rect x="236" y="98" width="24" height="16" fill="#6d777c" />
      <path d="M248 98 V70 H560 V250" fill="none" stroke="#8c949a" strokeWidth="5" />
      <path d="M530 150 V330 a30 30 0 0 0 60 0 V150" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
      <path d="M533 220 V330 a27 27 0 0 0 54 0 V220 Z" fill="#e9f1f2" />
      <path d="M533 220 V330 a27 27 0 0 0 54 0 V220 Z" fill="#ffffff" opacity={fizz * 0.95} />
      {fizz > 0 && fizz < 1 && BUBBLES.slice(0, 6).map((b, i) => { const f = (t * 1.1 + b.phase) % 1; return <circle key={i} cx={560 + b.dx * 0.3} cy={300 - f * 70} r="3" fill="none" stroke="#9aa4aa" strokeWidth="1.4" />; })}
      <text x="610" y="270" className="lab-label">Lime water</text>
      <text x="610" y="296" className="lab-label muted">{fizz > 0.3 ? 'turns milky: CO₂' : 'clear'}</text>
    </Svg>}
    {experiment === 'ester' && <Svg label={`Warmed for ${minutes} minutes. About ${Math.round(ester * 100)} percent of the acid has formed ester. ${smells ? 'Sweet smell.' : ''}`}>
      <rect x="110" y="200" width="260" height="170" rx="10" fill="#d6e7ea" stroke="#7c9aa1" strokeWidth="2" />
      <path d="M215 100 V330 a25 25 0 0 0 50 0 V100" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
      <path d="M218 250 V330 a22 22 0 0 0 44 0 V250 Z" fill={saponified ? '#eef1ef' : '#f3ecd6'} />
      <text x="120" y="392" className="lab-label muted">Water bath · {minutes} min</text>
      <g transform="translate(430 80)">
        <text className="lab-label">Ester formed</text>
        <rect y="16" width="300" height="26" rx="5" fill="#fbfbf8" stroke="#a9a397" />
        <rect y="16" width={saponified ? 0 : 300 * ester / 0.67} height="26" rx="5" fill={WARM} opacity=".8" />
        <text y="70" className="lab-label muted">{saponified ? 'NaOH turned the ester back into ethanol + sodium ethanoate' : `${Math.round(ester * 100)}% of the acid → ethyl ethanoate`}</text>
      </g>
      <g transform="translate(470 210)">
        <path d="M0 40 V150 a10 10 0 0 0 10 10 H170 a10 10 0 0 0 10 -10 V40" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.2" />
        <rect x="2" y={poured ? 80 : 110} width="176" height={poured ? 78 : 48} fill="#e4eef0" />
        <text x="0" y="190" className="lab-label muted">Beaker of water</text>
        {smells && [20, 75, 130].map((x) => <path key={x} className="cb-waft" d={`M${x + 20} 30 q-10 -14 0 -28 q10 -14 0 -28`} fill="none" stroke={WARM} strokeWidth="3" strokeLinecap="round" />)}
        <text x="200" y="20" className={`lab-label ${smells ? 'cb-warm' : 'muted'}`}>{smells ? 'Sweet smell' : poured ? 'Smells of vinegar' : 'Not poured yet'}</text>
      </g>
    </Svg>}
    {experiment === 'ph' && <Svg label={`At ${conc} M, ethanoic acid has pH ${pHacetic.toFixed(1)} and hydrochloric acid has pH ${pHhcl.toFixed(1)}.`}>
      {[[250, 'Ethanoic acid', pHacetic], [560, 'Hydrochloric acid', pHhcl]].map(([x, name, pH]) => <g key={name}>
        <path d={`M${x - 30} 110 V320 a30 30 0 0 0 60 0 V110`} fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
        <path d={`M${x - 27} 200 V320 a27 27 0 0 0 54 0 V200 Z`} fill={M.universalIndicatorColour(pH)} />
        <text x={x} y="390" textAnchor="middle" className="lab-label">{name}</text>
        <text x={x} y="90" textAnchor="middle" className="lab-label">pH ≈ {pH.toFixed(1)}</text>
        <rect x={x + 50} y="200" width="16" height="70" rx="3" fill="#d2584c" />
        <text x={x + 74} y="240" className="lab-label muted">blue litmus → red</text>
      </g>)}
      <text x="24" y="36" className="lab-label">Same concentration: {conc} mol/L · universal indicator</text>
    </Svg>}
    {experiment !== 'carbonate' && <div className="optics-controls">
      {experiment === 'ph' && <Range label="Concentration of both acids" value={concIndex} display={`${conc} mol/L`} min={0} max={2} onChange={setConcIndex} />}
      {experiment === 'ester' && <Range label="Warming time in water bath" value={minutes} display={`${minutes} min`} min={0} max={8} onChange={(v) => { setMinutes(v); setSaponified(false); }} />}
    </div>}
    <div className="optics-results">
      {experiment === 'ph' && <><Result label="Ethanoic acid pH" value={pHacetic.toFixed(1)} /><Result label="HCl pH" value={pHhcl.toFixed(1)} /><Result label="Litmus" value="Both turn blue litmus red" /></>}
      {experiment === 'ester' && <><Result label="Ester formed" value={saponified ? 'Hydrolysed by NaOH' : `${Math.round(ester * 100)}% of acid`} /><Result label="Smell" value={smells ? 'Sweet' : '—'} /><Result label="Catalyst" value="Conc. H₂SO₄ (acid)" /></>}
      {experiment === 'carbonate' && <><Result label="Gas" value={fizz > 0 ? 'CO₂ (brisk effervescence)' : '—'} /><Result label="Acid : CO₂" value={salt === 'Na2CO3' ? '2 : 1' : '1 : 1'} /><Result label="Salt formed" value="Sodium acetate (CH₃COONa)" /></>}
    </div>
    <p className="optics-explanation" role="status">{experiment === 'ph' ? 'Both acids turn blue litmus red, but universal indicator shows ethanoic acid is weaker: it is only partly ionised, while HCl is completely ionised.'
      : experiment === 'ester' ? saponified ? 'Sodium hydroxide converts the ester back to alcohol and the sodium salt of the acid. This is saponification, used to make soap.' : 'Esters are sweet-smelling. Warm for at least five minutes so enough ester forms to smell. (Ester amounts here are illustrative.)'
        : fizz > 0 ? `Ethanoic acid reacts with ${salt === 'Na2CO3' ? 'sodium carbonate' : 'sodium hydrogencarbonate'} to give sodium acetate, water and carbon dioxide. CO₂ turns lime water milky.` : 'Add the acid and watch the test tube and the lime water.'}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="Add ethanoic acid to sodium hydrogencarbonate. Which gas turns the lime water milky?" choices={[{ value: 'co2', label: 'Carbon dioxide' }, { value: 'h2', label: 'Hydrogen' }, { value: 'o2', label: 'Oxygen' }]} answer="co2" explanation="CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂. Carbon dioxide turns lime water milky." />
  </>;
}

// ---------- 4.5 soaps and detergents ----------

function seeded(i) { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); }
const CORE = { x: 270, y: 225 };

function SoapMolecule({ head, angle, highlight }) {
  // Tail points away from the head along `angle` (angle = direction from head to tail end).
  const segments = 6; const len = 46;
  const pts = Array.from({ length: segments + 1 }, (_, k) => {
    const d = 9 + (k * (len - 9)) / segments; const w = k % 2 ? 4 : -4;
    return [head.x + Math.cos(angle) * d - Math.sin(angle) * w, head.y + Math.sin(angle) * d + Math.cos(angle) * w];
  });
  return <g>
    <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#5b6266" strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx={head.x} cy={head.y} r="7.5" fill={highlight ? WARM : TEAL} />
  </g>;
}

function SoapMode({ topicId, onActivity, paused }) {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(14);
  const [solvent, setSolvent] = useState('water');
  const [water, setWater] = useState('hard');
  const [cleanser, setCleanser] = useState('soap');
  const [shakeAt, setShakeAt] = useState(null);
  const [startAt, setStartAt] = useState(0);
  const t = useClock(!reduced && !paused);
  const p = reduced ? 1 : Math.min(1, (t - startAt) / 2.6);
  const ease = p * p * (3 - 2 * p);
  const layout = M.micelleLayout(count, solvent, solvent === 'water' ? 62 : 40);
  const oilHeld = solvent === 'water' && count >= 8;
  const oilY = solvent !== 'water' ? null : oilHeld ? CORE.y : CORE.y + (90 - CORE.y) * ease;
  const foam = M.foamTest({ water, cleanser });
  const shake = shakeAt === null ? 0 : reduced ? 1 : Math.min(1, (t - shakeAt) / 1.5);
  const jiggle = shakeAt !== null && shake < 1 ? Math.sin(t * 40) * 6 : 0;
  const foamHeight = shake * (foam.foam === 'lots' ? 70 : 14);
  function restart(fn) { fn(); setStartAt(t); }

  return <>
    <Heading title="How soap cleans: micelles" lead="Change the amount of soap and the liquid. Then test soap and detergent in hard water." formula="Soap: ionic end (water) + long hydrocarbon tail (oil)" />
    <div className="circuit-parts" role="group" aria-label="Soap controls">
      <Toggle active={solvent === 'water'} onClick={() => restart(() => setSolvent('water'))}>Oil drop in water</Toggle>
      <Toggle active={solvent === 'hydrocarbon'} onClick={() => restart(() => setSolvent('hydrocarbon'))}>Soap in a hydrocarbon</Toggle>
      <span className="cb-divider" aria-hidden="true" />
      <Toggle active={water === 'soft'} onClick={() => { setWater('soft'); setShakeAt(null); }}>Distilled water</Toggle>
      <Toggle active={water === 'hard'} onClick={() => { setWater('hard'); setShakeAt(null); }}>Hard water</Toggle>
      <Toggle active={cleanser === 'soap'} onClick={() => { setCleanser('soap'); setShakeAt(null); }}>Soap</Toggle>
      <Toggle active={cleanser === 'detergent'} onClick={() => { setCleanser('detergent'); setShakeAt(null); }}>Detergent</Toggle>
      <button type="button" onClick={() => setShakeAt(t)}>Shake test tube</button>
    </div>
    <Svg label={`${count} soap molecules in ${solvent}. ${solvent === 'water' ? (oilHeld ? 'Tails point into the oil drop; ionic ends face the water.' : 'Too little soap: the oil separates as a layer.') : 'Ionic ends point inwards; tails face the hydrocarbon.'} Test tube: ${cleanser} in ${water === 'hard' ? 'hard' : 'distilled'} water gives ${foam.foam === 'lots' ? 'lots of foam' : 'little foam'}${foam.scum ? ' and white scum' : ''}.`}>
      <path d="M40 60 V360 a20 20 0 0 0 20 20 H480 a20 20 0 0 0 20 -20 V60" fill={solvent === 'water' ? '#e2eef1' : '#f4ecd6'} stroke="#6d777c" strokeWidth="2.4" />
      <text x="48" y="400" className="lab-label muted">{solvent === 'water' ? 'Water' : 'Hydrocarbon liquid'}</text>
      {solvent === 'water' && <ellipse cx={CORE.x} cy={oilY} rx={oilHeld ? 52 : 52 + 150 * ease} ry={oilHeld ? 52 : 52 - 34 * ease} fill="#e8c64a" opacity=".85" />}
      {solvent === 'water' && <text x={CORE.x} y={(oilY ?? CORE.y) + 5} textAnchor="middle" className="lab-label">oil</text>}
      {solvent !== 'water' && <circle cx={CORE.x} cy={CORE.y} r="22" fill="#cfe3ea" opacity=".9" />}
      {layout.map((m, i) => {
        const start = { x: 80 + seeded(i) * 380, y: 90 + seeded(i + 40) * 260 };
        const startAngle = seeded(i + 80) * Math.PI * 2;
        const assembled = solvent === 'water' ? oilHeld : true;
        const target = { x: CORE.x + Math.cos(m.angle) * m.headRadius, y: CORE.y + Math.sin(m.angle) * m.headRadius };
        const tailAngle = solvent === 'water' ? m.angle + Math.PI : m.angle;
        const k = assembled ? ease : 0;
        let da = tailAngle - startAngle; da = Math.atan2(Math.sin(da), Math.cos(da));
        const surface = { x: 70 + (i * 400) / Math.max(1, count - 1), y: 66 };
        const head = assembled ? { x: start.x + (target.x - start.x) * k, y: start.y + (target.y - start.y) * k }
          : { x: start.x + (surface.x - start.x) * ease, y: start.y + (surface.y + 14 - start.y) * ease };
        const angle = assembled ? startAngle + da * k : startAngle + (Math.atan2(Math.sin(-Math.PI / 2 - startAngle), Math.cos(-Math.PI / 2 - startAngle))) * ease;
        return <SoapMolecule key={i} head={head} angle={angle} highlight={i === 0} />;
      })}
      <g transform="translate(330 30)"><circle cx="0" cy="-5" r="7" fill={TEAL} /><text x="12" y="0" className="lab-label muted">ionic end</text>
        <polyline points="70,-5 78,-9 86,-1 94,-9 102,-1" fill="none" stroke="#5b6266" strokeWidth="2.2" /><text x="108" y="0" className="lab-label muted">tail</text></g>
      <g transform={`translate(${650 + jiggle} 0)`}>
        <path d="M-35 120 V330 a35 35 0 0 0 70 0 V120" fill="#fbfbf8" stroke="#6d777c" strokeWidth="2.4" />
        <path d="M-32 250 V330 a32 32 0 0 0 64 0 V250 Z" fill={water === 'hard' ? '#dfe8e4' : '#e4eef0'} />
        {foamHeight > 0 && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-24 + (i % 4) * 16} cy={248 - Math.floor(i / 4) * (foamHeight / 3) - 6} r={foam.foam === 'lots' ? 9 : 5} fill="#ffffff" stroke="#c9d3d6" opacity={i < (foam.foam === 'lots' ? 12 : 4) ? 1 : 0} />)}
        {foam.scum && shake > 0.3 && Array.from({ length: 9 }, (_, i) => <rect key={`s${i}`} x={-24 + (i * 17) % 48} y={262 + (i * 23) % 60} width="9" height="6" rx="2" fill="#ffffff" stroke="#b7bdbf" />)}
        <text x="0" y="98" textAnchor="middle" className="lab-label">{cleanser === 'soap' ? 'Soap' : 'Detergent'}</text>
        <text x="0" y="400" textAnchor="middle" className="lab-label muted">{water === 'hard' ? 'Hard water' : 'Distilled water'}</text>
        {shake >= 1 && <text x="-130" y="200" className={`lab-label ${foam.scum ? 'cb-warm' : 'cb-ok'}`}>{foam.scum ? 'scum' : 'foam'}</text>}
      </g>
    </Svg>
    <div className="optics-controls">
      <Range label="Soap molecules" value={count} min={2} max={20} onChange={(v) => restart(() => setCount(v))} />
    </div>
    <div className="optics-results">
      <Result label="Micelle" value={solvent === 'water' ? (oilHeld ? 'Tails in oil, ionic ends in water' : 'Not enough soap: oil separates') : 'Ionic ends inside, tails outside'} />
      <Result label="Foam" value={shakeAt === null ? 'Shake to test' : foam.foam === 'lots' ? 'Lots of foam' : 'Little foam'} />
      <Result label="Scum (curdy white solid)" value={shakeAt === null ? '—' : foam.scum ? 'Formed' : 'None'} />
    </div>
    <p className="optics-explanation" role="status">{solvent === 'hydrocarbon' ? 'In a hydrocarbon the tails face the liquid, so the ionic ends cluster in the middle: the micelle is turned inside out.'
      : oilHeld ? 'The hydrocarbon tails dissolve in the oil and the ionic ends face the water. The micelle holds the oily dirt in water so it can be rinsed away.'
        : 'With too little soap, the oil cannot be held in water. It rises and separates as a layer.'} {shakeAt !== null && (foam.scum ? 'Soap reacts with calcium and magnesium salts in hard water to form scum, so little foam forms.' : cleanser === 'detergent' && water === 'hard' ? 'Detergents do not form insoluble precipitates with calcium and magnesium ions, so they work in hard water.' : '')}</p>
    <SimulationCheck topicId={topicId} onActivity={onActivity} question="In a soap micelle in water, where do the hydrocarbon tails point?" choices={[{ value: 'oil', label: 'Into the oil drop' }, { value: 'water', label: 'Out into the water' }, { value: 'random', label: 'In random directions' }]} answer="oil" explanation="The tails are hydrophobic and dissolve in oil; the ionic ends are hydrophilic and face the water." />
  </>;
}

// ---------- main ----------

const MODES = { bond: BondMode, chain: ChainMode, groups: GroupsMode, series: SeriesMode, combustion: CombustionMode, oxidation: OxidationMode, addition: AdditionMode, substitution: SubstitutionMode, ethanol: EthanolMode, acid: AcidMode, soap: SoapMode };

export default function CarbonLab({ topicId, onSimulationActivity, paused }) {
  const mode = TOPIC_MODE[topicId] || 'bond';
  const Mode = MODES[mode];
  return <section className={`optics-lab carbon-lab cb-mode-${mode}`} aria-label="Carbon and its compounds lab">
    <Mode topicId={topicId} onActivity={onSimulationActivity} preset={TOPIC_PRESET[topicId]} paused={paused} />
  </section>;
}

export { TOPIC_MODE };
