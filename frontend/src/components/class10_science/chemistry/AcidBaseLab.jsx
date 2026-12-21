import React, { useId, useRef, useState } from 'react';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Split, Picture, Arrow, useTicker, useDrag } from '../lesson/LessonKit.jsx';
import {
  ACTIVITY_SALTS, CARBONATES, CONDUCTIVITY_SAMPLES, EQUATIONS, LAB_SOLUTIONS, OXIDES, PH_ITEMS, SALT_PH_SAMPLES,
  buildSalt, chlorAlkaliProducts, copperOxideState, formatEquation, hydrateState, indicatorResult, ionDots,
  isToothDecaying, limewaterState, metalReaction, mixHex, natureFromPH, oxideNature, prettyFormula, saltFamilies,
  saltPH, soilAdvice, solvePH, stomachAfterAntacid, titrationState, universalIndicatorColour, TOOTH_DECAY_PH,
} from './acidBaseModel.js';
import './AcidBaseLab.css';
import cabbageImg from '../assets/acids-bases/cabbage-flasks.webp';
import litmusImg from '../assets/acids-bases/litmus-strips.webp';
import wheelImg from '../assets/acids-bases/universal-chart.webp';
import dishImg from '../assets/acids-bases/ph-paper-dish.webp';
import flaskImg from '../assets/acids-bases/phenolphthalein-flask.webp';
import cuso4Img from '../assets/acids-bases/copper-sulphate.webp';
import washsodaImg from '../assets/acids-bases/washing-soda.webp';
import cuso4solImg from '../assets/acids-bases/copper-sulphate-solution.webp';
import redlitmusImg from '../assets/acids-bases/red-litmus.webp';
import zincImg from '../assets/acids-bases/zinc-granules.webp';
import tubesImg from '../assets/acids-bases/test-tubes.webp';
import caco3Img from '../assets/acids-bases/calcium-carbonate.webp';
import caoh2Img from '../assets/acids-bases/calcium-hydroxide.webp';
import toothImg from '../assets/acids-bases/tooth-decay.webp';
import nettleImg from '../assets/acids-bases/nettle.webp';
import soilImg from '../assets/acids-bases/soil.webp';
import bakingsodaImg from '../assets/acids-bases/baking-soda.webp';
import haliteImg from '../assets/acids-bases/halite.webp';
import gypsumImg from '../assets/acids-bases/gypsum.webp';
import plasterImg from '../assets/acids-bases/plaster-powder.webp';
import bulbImg from '../assets/acids-bases/light-bulb.webp';
import corrosiveImg from '../assets/acids-bases/corrosive-sign.webp';
import onionImg from '../assets/acids-bases/onion.webp';
import candleImg from '../assets/acids-bases/candle.webp';
import lemonImg from '../assets/acids-bases/lemon.webp';
import cuoImg from '../assets/acids-bases/copper-oxide.webp';
import credits from '../assets/acids-bases/credits.json';

const IMG = {
  cabbage: { src: cabbageImg, w: 1000, h: 296 },
  litmus: { src: litmusImg, w: 1000, h: 750 },
  wheel: { src: wheelImg, w: 1000, h: 864 },
  dish: { src: dishImg, w: 1000, h: 1334 },
  flask: { src: flaskImg, w: 693, h: 1054 },
  cuso4: { src: cuso4Img, w: 690, h: 608 },
  washsoda: { src: washsodaImg, w: 1000, h: 554 },
  cuso4sol: { src: cuso4solImg, w: 1000, h: 658 },
  redlitmus: { src: redlitmusImg, w: 330, h: 540 },
  zinc: { src: zincImg, w: 1000, h: 1000 },
  tubes: { src: tubesImg, w: 1000, h: 796 },
  caco3: { src: caco3Img, w: 401, h: 390 },
  caoh2: { src: caoh2Img, w: 558, h: 442 },
  tooth: { src: toothImg, w: 1000, h: 1000 },
  nettle: { src: nettleImg, w: 900, h: 1200 },
  soil: { src: soilImg, w: 1000, h: 750 },
  bakingsoda: { src: bakingsodaImg, w: 1000, h: 598 },
  halite: { src: haliteImg, w: 1000, h: 664 },
  gypsum: { src: gypsumImg, w: 1000, h: 664 },
  plaster: { src: plasterImg, w: 1000, h: 666 },
  bulb: { src: bulbImg, w: 768, h: 1276 },
  corrosive: { src: corrosiveImg, w: 1000, h: 1000 },
  onion: { src: onionImg, w: 1000, h: 878 },
  candle: { src: candleImg, w: 1000, h: 1292 },
  lemon: { src: lemonImg, w: 1000, h: 706 },
  cuo: { src: cuoImg, w: 500, h: 328 },
};


// Acids, Bases and Salts (NCERT Class 10 Science, Chapter 2) as realistic lessons:
// one lesson per topic, real photos, thin overlays for what changes, and one quick check.

/* ---------------- Overlay helpers (image units) ---------------- */

const cleanId = (id) => id.replace(/[^a-zA-Z0-9_-]/g, '');

// Draws a copy of the photo through a colour matrix, clipped to a shape. Used to turn the real
// blue crystals white, or the real pink flask colourless, by degrees.
function Recolour({ img, clip, matrix, opacity = 1 }) {
  const id = cleanId(useId());
  return <g pointerEvents="none">
    <defs>
      <filter id={`${id}f`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={matrix} /></filter>
      <clipPath id={`${id}c`}>{clip}</clipPath>
    </defs>
    <image href={img.src} x="0" y="0" width={img.w} height={img.h} filter={`url(#${id}f)`} clipPath={`url(#${id}c)`} opacity={opacity} style={{ transition: 'opacity .4s ease' }} />
  </g>;
}
// Grey + lift: a colour turns white or colourless.
const WHITEN = (lift) => `0.3 0.59 0.11 0 ${lift} 0.3 0.59 0.11 0 ${lift} 0.3 0.59 0.11 0 ${lift} 0 0 0 1 0`;

// Tints a clear liquid in a photo (multiply keeps the glass highlights).
function Tint({ shape, colour, opacity = 0.75 }) {
  const style = { mixBlendMode: 'multiply', transition: 'fill .6s ease, opacity .6s ease', pointerEvents: 'none' };
  if (shape.d) return <path d={shape.d} fill={colour} opacity={opacity} style={style} />;
  if (shape.rx) return <ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} fill={colour} opacity={opacity} style={style} />;
  return <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.r || 0} fill={colour} opacity={opacity} style={style} />;
}

// Milky white cloud (lime water, wet plaster).
function Milk({ shape, amount }) {
  const style = { transition: 'opacity .5s ease', pointerEvents: 'none' };
  if (shape.d) return <path d={shape.d} fill="#fbfbf8" opacity={amount * 0.95} style={style} />;
  return <ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} fill="#fbfbf8" opacity={amount * 0.95} style={style} />;
}

// Deterministic rising bubbles inside a box; rate = bubbles per second.
function Bubbles({ box, rate, t, size = 9, colour = '#ffffff' }) {
  if (!rate) return null;
  const n = Math.round(Math.min(40, rate * 3));
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const seed = ((i * 9301 + 49297) % 233280) / 233280;
    const speed = 0.35 + seed * 0.4;
    const phase = (t * speed + seed * 7 + i / n) % 1;
    const x = box.x + box.w * ((seed * 13.7 + i * 0.37) % 1) + Math.sin((t + i) * 3) * size * 0.4;
    const y = box.y + box.h * (1 - phase);
    out.push(<circle key={i} cx={x} cy={y} r={size * (0.5 + seed * 0.7)} fill={colour} fillOpacity={0.3} stroke={colour} strokeWidth={size / 4} strokeOpacity={0.95} />);
  }
  return <g pointerEvents="none">{out}</g>;
}

// Text in image units with a white halo.
function Tag({ x, y, text, size = 30, anchor = 'middle', colour = '#1f2933', weight = 700, halo = '#fff' }) {
  return <text x={x} y={y} textAnchor={anchor} pointerEvents="none" style={{ font: `${weight} ${size}px Inter, system-ui, sans-serif`, fill: colour, paintOrder: 'stroke', stroke: halo, strokeWidth: size / 5, strokeLinejoin: 'round' }}>{text}</text>;
}

// A tappable spot drawn on the photo (keyboard: Tab + Enter).
function Hot({ label, onTap, children }) {
  return <g className="acb-hot" role="button" tabIndex={0} aria-label={label} onClick={onTap}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } }}>{children}</g>;
}

// Chips that can be dragged onto targets, or placed by tapping a chip and then a target.
function ChipBoard({ items, targets, placed, onPlace, chipW = 230, chipH = 56, size = 26, showTargets = true, hitTest, targetClass = 'acb-target' }) {
  const [drag, setDrag] = useState(null);
  const [selected, setSelected] = useState(null);
  const hit = hitTest || ((p) => targets.find((tg) => p.x >= tg.x && p.x <= tg.x + tg.w && p.y >= tg.y && p.y <= tg.y + tg.h)?.id);
  const place = (itemId, where) => { setSelected(null); if (where != null) onPlace(itemId, where); };
  return <g>
    {showTargets && targets.map((tg) => <rect key={tg.id} x={tg.x} y={tg.y} width={tg.w} height={tg.h} rx={12} className={targetClass} role="button" tabIndex={0}
      aria-label={`Place ${selected ? items.find((i) => i.id === selected)?.label : 'the selected card'} on ${tg.label}`}
      onClick={() => selected && place(selected, tg.id)}
      onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && selected) { e.preventDefault(); place(selected, tg.id); } }} />)}
    {items.map((it) => {
      if (placed[it.id] != null && drag?.id !== it.id) return null;
      const at = drag?.id === it.id ? drag : it;
      return <Chip key={it.id} item={it} at={at} w={it.w || chipW} h={chipH} size={size} active={selected === it.id}
        onSelect={() => setSelected(selected === it.id ? null : it.id)}
        onDrag={(p) => setDrag({ id: it.id, x: p.x, y: p.y })}
        onDrop={(p, moved) => { setDrag(null); if (moved < 8) { setSelected(selected === it.id ? null : it.id); return; } place(it.id, hit(p)); }} />;
    })}
  </g>;
}

function Chip({ item, at, w, h, size, active, onSelect, onDrag, onDrop }) {
  const off = useRef({ x: 0, y: 0 });
  const { dragProps } = useDrag({
    onStart: (p) => { off.current = { x: p.x - at.x, y: p.y - at.y }; },
    onMove: (p) => onDrag({ x: p.x - off.current.x, y: p.y - off.current.y }),
    onEnd: (p, moved) => onDrop({ x: p.x - off.current.x, y: p.y - off.current.y }, moved),
  });
  return <g transform={`translate(${at.x - w / 2} ${at.y - h / 2})`} {...dragProps} role="button" tabIndex={0} aria-pressed={active}
    aria-label={`${item.label}${active ? ', picked up. Now tap where it goes' : ''}`} className={`acb-chip ${active ? 'on' : ''}`}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(); } }}>
    <rect width={w} height={h} rx={h / 2} />
    <text x={w / 2} y={h / 2 + size * 0.36} textAnchor="middle" style={{ fontSize: size }}>{item.label}</text>
  </g>;
}

// Predict-then-reveal choices.
function Predict({ options, picked, answer, onPick, label = 'Your prediction' }) {
  return <div className="acb-predict" role="group" aria-label={label}>
    {options.map((o) => <button key={o.value} type="button" aria-pressed={picked === o.value}
      className={picked ? (o.value === answer ? 'right' : picked === o.value ? 'wrong' : '') : ''}
      onClick={() => onPick(o.value)}>{o.label}</button>)}
  </div>;
}

function Eq({ children }) { return <p className="acb-eq">{children}</p>; }
const eq = (key, opts) => formatEquation(EQUATIONS[key], opts);

/* ---------------- Lesson frame ---------------- */

// steps: [{ id, title, View }]
function LessonFrame({ section, title, steps }) {
  const [step, setStep] = useState(steps[0].id);
  const View = (steps.find((s) => s.id === step) || steps[0]).View;
  return <Lesson section={section} title={title} steps={steps} step={step} onStep={setStep} credits={credits}><View key={step} /></Lesson>;
}

/* ================= 2.4 More about salts ================= */

// A white label band over the top of a photo, for formulae and equations.
function Band({ w, y = 0, h = 150, lines }) {
  return <g pointerEvents="none">
    <rect x={0} y={y} width={w} height={h} fill="#fff" opacity="0.9" />
    {lines.map((l, i) => <Tag key={i} x={w / 2} y={y + (h / (lines.length + 1)) * (i + 1) + 12} text={l.text} size={l.size || 34} weight={l.weight || 700} />)}
  </g>;
}

const SEEN = [
  { value: 'zn', label: 'Zn + H₂SO₄', eqKey: 'znH2so4', salt: 'zinc sulphate, ZnSO₄' },
  { value: 'na2co3', label: 'Na₂CO₃ + HCl', eqKey: 'na2co3Hcl', salt: 'sodium chloride, NaCl' },
  { value: 'naoh', label: 'NaOH + HCl', eqKey: 'naohHcl', salt: 'sodium chloride, NaCl' },
  { value: 'cuo', label: 'CuO + HCl', eqKey: 'cuoHcl', salt: 'copper(II) chloride, CuCl₂' },
];
function SaltsSeenStep() {
  const [r, setR] = useState(null);
  const s = SEEN.find((x) => x.value === r);
  return <>
    <Prompt kicker="Explore">Salts formed in many reactions in this chapter. <b>Choose a reaction</b> to find its salt.</Prompt>
    <Segments label="Reaction" value={r} onChange={setR} options={SEEN} />
    <Picture src={IMG.halite.src} w={IMG.halite.w} h={IMG.halite.h} alt="Crystals of a salt" maxHeight={340}>
      {s && <Band w={1000} lines={[{ text: `Salt formed: ${s.salt}` }]} />}
    </Picture>
    {s ? <><Caption term={s.salt}>A salt is made of the metal (or positive) part of the base and the non-metal (negative) part of the acid.</Caption><Eq>{eq(s.eqKey)}</Eq></>
      : <Caption term="Salt crystals">These are crystals of sodium chloride, common salt.</Caption>}
  </>;
}

const ACID_OPTS = ['hcl', 'h2so4', 'hno3'].map((id) => ({ value: id, label: prettyFormula({ hcl: 'HCl', h2so4: 'H2SO4', hno3: 'HNO3' }[id]) }));
const BASE_OPTS = ['naoh', 'koh', 'caoh2', 'mgoh2'].map((id) => ({ value: id, label: prettyFormula({ naoh: 'NaOH', koh: 'KOH', caoh2: 'Ca(OH)2', mgoh2: 'Mg(OH)2' }[id]) }));
function BuildSaltStep() {
  const [acid, setAcid] = useState('h2so4');
  const [base, setBase] = useState('naoh');
  const b = buildSalt(acid, base);
  return <>
    <Prompt kicker="Try">Choose an acid and a base. See the salt they make and the balanced equation.</Prompt>
    <Segments label="Acid" value={acid} onChange={setAcid} options={ACID_OPTS} />
    <Segments label="Base" value={base} onChange={setBase} options={BASE_OPTS} />
    <Picture src={IMG.halite.src} w={IMG.halite.w} h={IMG.halite.h} alt={`Salt formed: ${b.name}`} maxHeight={300}>
      <Band w={1000} h={190} lines={[{ text: `${b.display}`, size: 56 }, { text: b.name, size: 34, weight: 600 }]} />
    </Picture>
    <Caption term={`${b.base.cationName} from the base, ${b.acid.anionName} from the acid`}>The metal part of the salt comes from the base and the other part from the acid.</Caption>
    <Eq>{formatEquation(b.equation, { states: false })}</Eq>
  </>;
}

function RadicalStep() {
  const [picked, setPicked] = useState(null);
  return <>
    <Prompt kicker="Think">In sodium chloride, NaCl, which part came from the base, NaOH?</Prompt>
    <Picture src={IMG.halite.src} w={IMG.halite.w} h={IMG.halite.h} alt="Sodium chloride crystals" maxHeight={280}>
      <Band w={1000} h={170} lines={[{ text: 'NaOH + HCl → NaCl + H₂O', size: 50 }]} />
    </Picture>
    <Predict options={[{ value: 'na', label: 'Na⁺, the positive part' }, { value: 'cl', label: 'Cl⁻, the negative part' }]} picked={picked} answer="na" onPick={setPicked} />
    {picked ? <Caption tone={picked === 'na' ? 'good' : 'warn'} term="Positive and negative radicals">Na⁺ comes from the base and Cl⁻ comes from the acid. The H⁺ and OH⁻ form water.</Caption>
      : <Caption term="Hint">The acid gives H⁺ and Cl⁻. The base gives Na⁺ and OH⁻.</Caption>}
  </>;
}

/* ================= 2.4.1 Family of salts ================= */

const FAMILY_SALTS = ACTIVITY_SALTS.map((s) => ({ ...s, built: buildSalt(s.acid, s.base) }));
function FormulaeStep() {
  const [n, setN] = useState(0);
  return <>
    <Prompt kicker="Count">Activity 2.13: write the formula of each salt. <b>Reveal them one at a time</b> and check your answer.</Prompt>
    <Picture src={IMG.halite.src} w={IMG.halite.w} h={IMG.halite.h} alt="Salt crystals with a list of salt formulae" maxHeight={420}>
      <rect x={60} y={30} width={880} height={604} rx={18} fill="#fff" opacity="0.92" />
      {FAMILY_SALTS.map((s, i) => <g key={s.name} pointerEvents="none">
        <Tag x={100} y={86 + i * 64} text={s.name} size={32} anchor="start" weight={600} />
        <Tag x={900} y={86 + i * 64} text={i < n ? s.built.display : '?'} size={34} anchor="end" colour={i < n ? '#2f8a5b' : '#5f6b76'} />
      </g>)}
    </Picture>
    <Row><Button disabled={n >= FAMILY_SALTS.length} onClick={() => setN(n + 1)}>Show next formula</Button><Button ghost onClick={() => setN(0)}>Hide all</Button><span className="lk-count">{n} of {FAMILY_SALTS.length}</span></Row>
    {n ? <Caption term={`${FAMILY_SALTS[n - 1].name}: ${FAMILY_SALTS[n - 1].built.display}`}>From {FAMILY_SALTS[n - 1].built.acid.name} and {FAMILY_SALTS[n - 1].built.base.name}.</Caption>
      : <Caption term="Positive and negative radicals">Each salt has a positive part from a base and a negative part from an acid.</Caption>}
  </>;
}

const FAMILY_TARGETS = [
  { id: 'sodium', label: 'Sodium salts', x: 30, y: 400, w: 300, h: 240 },
  { id: 'sulphate', label: 'Sulphate salts', x: 350, y: 400, w: 300, h: 240 },
  { id: 'chloride', label: 'Chloride salts', x: 670, y: 400, w: 300, h: 240 },
];
const inFamily = (s, fam) => s.built.base.cationName === fam || s.built.acid.anionName === fam;
function FamilySortStep() {
  const [placed, setPlaced] = useState({});
  const [miss, setMiss] = useState(null);
  const salts = FAMILY_SALTS.filter((s) => FAMILY_TARGETS.some((f) => inFamily(s, f.id)));
  const items = salts.map((s, i) => ({ id: s.name, label: s.built.display, x: 110 + (i % 5) * 195, y: 70 + Math.floor(i / 5) * 90, w: 175 }));
  const place = (id, fam) => {
    const s = salts.find((x) => x.name === id);
    if (inFamily(s, fam)) { setPlaced({ ...placed, [id]: fam }); setMiss(null); } else setMiss({ s, fam });
  };
  const done = Object.keys(placed).length === salts.length;
  return <>
    <Prompt kicker="Try">Salts with the same positive or negative radical belong to a family. <b>Drag each salt</b> into a family.</Prompt>
    <Picture src={IMG.halite.src} w={IMG.halite.w} h={IMG.halite.h} alt="Salt crystals with three family boxes" maxHeight={440}>
      <rect x={0} y={0} width={1000} height={664} fill="#fff" opacity="0.55" />
      {FAMILY_TARGETS.map((f) => <g key={f.id} pointerEvents="none">
        <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={14} fill="#fff" opacity="0.9" />
        <Tag x={f.x + f.w / 2} y={f.y + 40} text={f.label} size={30} />
        {salts.filter((s) => placed[s.name] === f.id).map((s, k) => <Tag key={s.name} x={f.x + 75 + (k % 2) * 150} y={f.y + 95 + Math.floor(k / 2) * 46} text={s.built.display} size={30} colour="#2f8a5b" />)}
      </g>)}
      <ChipBoard items={items} targets={FAMILY_TARGETS} placed={placed} onPlace={place} chipH={64} size={30} />
    </Picture>
    {miss ? <Caption tone="warn" term={`${miss.s.built.display} is not a ${miss.fam} salt`}>It is {miss.s.built.base.cationName} {miss.s.built.acid.anionName}. Look at its two radicals.</Caption>
      : done ? <Caption term="Three families">Na₂SO₄ is both a sodium salt and a sulphate salt, and NaCl is both a sodium salt and a chloride salt.</Caption>
      : <Caption term={`${Object.keys(placed).length} of ${salts.length} placed`}>Some salts fit two families. Any right family counts.</Caption>}
  </>;
}

function FamilyCountStep() {
  const [picked, setPicked] = useState(null);
  const fams = saltFamilies();
  const n = Object.keys(fams).length;
  return <>
    <Prompt kicker="Count">How many families with two or more members can you find among the nine salts of Activity 2.13?</Prompt>
    <Picture src={IMG.halite.src} w={IMG.halite.w} h={IMG.halite.h} alt="Salt crystals" maxHeight={300}>
      {picked && <><rect x={60} y={60} width={880} height={110 + n * 70} rx={16} fill="#fff" opacity="0.92" />
        {Object.entries(fams).map(([k, v], i) => <Tag key={k} x={100} y={130 + i * 70} text={`${k}: ${v.length}`} size={36} anchor="start" />)}</>}
    </Picture>
    <Predict options={[{ value: '2', label: '2' }, { value: String(n), label: String(n) }, { value: '5', label: '5' }]} picked={picked} answer={String(n)} onPick={setPicked} />
    {picked ? <Caption tone={picked === String(n) ? 'good' : 'warn'} term={`${n} families`}>{Object.entries(fams).map(([k, v]) => `${k} (${v.length})`).join(', ')}. The other radicals appear only once.</Caption>
      : <Caption term="Look at both radicals">Count salts with the same metal part, and salts with the same acid part.</Caption>}
  </>;
}

/* ================= 2.4.3 Chemicals from common salt ================= */

function RockSaltStep() {
  const [part, setPart] = useState('all');
  const view = { all: { zoom: null, ring: null, term: 'Rock salt', text: 'Deposits of solid salt formed when seas of bygone ages dried up. Rock salt is mined like coal.' },
    crystal: { zoom: { x: 180, y: 120, w: 420, h: 320 }, ring: { cx: 390, cy: 280, rx: 170, ry: 130 }, term: 'Cubic crystals', text: 'Large crystals of sodium chloride. They are often brown or pink because of impurities.' } }[part];
  return <>
    <Prompt kicker="Explore">Common salt comes from seawater and from rock salt. Tap to zoom in.</Prompt>
    <Segments value={part} onChange={setPart} options={[{ value: 'all', label: 'Rock salt' }, { value: 'crystal', label: 'One crystal' }]} />
    <Picture src={IMG.halite.src} w={IMG.halite.w} h={IMG.halite.h} alt="Rock salt crystals" zoom={view.zoom} ring={view.ring} maxHeight={360} />
    <Caption term={view.term}>{view.text} Sodium chloride is a neutral salt of HCl and NaOH.</Caption>
  </>;
}

function ChlorAlkaliStep() {
  const [mmol, setMmol] = useState(0);
  const p = chlorAlkaliProducts(mmol);
  const t = useTicker(true);
  return <>
    <Prompt kicker="Try">Pass electricity through brine (salt solution). Move the slider to electrolyse more salt.</Prompt>
    <Picture src={IMG.tubes.src} w={IMG.tubes.w} h={IMG.tubes.h} alt="Brine electrolysis: chlorine at the anode, hydrogen at the cathode" maxHeight={380}>
      <Tint shape={TUBE_L} colour="#dbe8ef" opacity={0.6} />
      <Tint shape={TUBE_R} colour="#dbe8ef" opacity={0.6} />
      {mmol > 0 && <Tint shape={TUBE_L} colour="#d9e86a" opacity={Math.min(0.5, mmol / 40)} />}
      <Bubbles box={BOX_L} rate={mmol / 6} t={t} size={9} colour="#f4ffb0" />
      <Bubbles box={BOX_R} rate={mmol / 6} t={t + 1} size={9} />
      <Tag x={395} y={48} text="anode (+): Cl₂" size={36} />
      <Tag x={650} y={100} text="cathode (−): H₂, NaOH" size={36} />
    </Picture>
    <Slider label="Salt electrolysed" value={mmol} min={0} max={20} step={2} onChange={setMmol} format={(v) => `${v} mmol NaCl`} />
    <Caption term="Chlor-alkali process">{mmol ? `${p.naoh} mmol NaOH, ${p.cl2} mmol Cl₂ and ${p.h2} mmol H₂ form. Chlor for chlorine, alkali for sodium hydroxide.` : 'Chlorine is given off at the anode and hydrogen at the cathode. NaOH forms near the cathode.'}</Caption>
    <Eq>{eq('chlorAlkali')}</Eq>
  </>;
}

const PRODUCTS = {
  soda: { label: 'Baking soda', img: 'bakingsoda', eqKey: 'bakingSoda', term: 'Baking soda, NaHCO₃', text: 'A mild, non-corrosive basic salt. Used in baking powder, in antacids and in soda-acid fire extinguishers.' },
  washing: { label: 'Washing soda', img: 'washsoda', eqKey: 'washingSoda', term: 'Washing soda, Na₂CO₃·10H₂O', text: 'Used in glass, soap and paper industries, for cleaning and for removing permanent hardness of water.' },
  bleach: { label: 'Bleaching powder', img: 'caoh2', eqKey: 'bleachingPowder', term: 'Bleaching powder, Ca(ClO)₂', text: 'Made by passing chlorine over dry slaked lime (shown). Used for bleaching cloth and paper and to make drinking water free from germs.' },
};
function ProductsStep() {
  const [k, setK] = useState('soda');
  const p = PRODUCTS[k];
  const img = IMG[p.img];
  return <>
    <Prompt kicker="Explore">Common salt is a raw material for many chemicals. <b>Choose a product.</b></Prompt>
    <Segments value={k} onChange={setK} options={Object.entries(PRODUCTS).map(([value, o]) => ({ value, label: o.label }))} />
    <Picture src={img.src} w={img.w} h={img.h} alt={p.label} maxHeight={320} />
    <Caption term={p.term}>{p.text}</Caption>
    <Eq>{eq(p.eqKey, { states: false })}</Eq>
  </>;
}

function HeatSodaStep() {
  const [heat, setHeat] = useState(0);
  const t = useTicker(true);
  const made = heat / 100;
  return <>
    <Prompt kicker="Try">Baking soda is heated during cooking. <b>Heat it</b> and watch the gas that makes cakes rise.</Prompt>
    <Picture src={IMG.bakingsoda.src} w={IMG.bakingsoda.w} h={IMG.bakingsoda.h} alt="Baking soda being heated" maxHeight={320}>
      <Bubbles box={{ x: 260, y: 60, w: 480, h: 300 }} rate={made * 9} t={t} size={12} />
      {made > 0 && <Tag x={500} y={60} text="CO₂ + H₂O" size={40} colour="#ffffff" halo="#3d3d1f" />}
      <Tag x={500} y={560} text={made >= 1 ? 'Na₂CO₃ left behind' : 'NaHCO₃'} size={36} colour="#ffffff" halo="#3d3d1f" />
    </Picture>
    <Slider label="Heat" value={heat} min={0} max={100} step={10} onChange={setHeat} left="Cold" right="Hot" />
    <Caption term={made ? 'Carbon dioxide is released' : 'Sodium hydrogencarbonate'}>{made ? 'The CO₂ makes bread or cake soft and spongy. Baking powder is baking soda mixed with tartaric acid, a weak edible acid.' : 'Baking soda is used in the kitchen for crispy pakoras and faster cooking.'}</Caption>
    <Eq>{eq('heatBakingSoda', { states: false })}</Eq>
  </>;
}

/* ================= 2.4.4 extra: Plaster of Paris ================= */

function PlasterStep() {
  const [heat, setHeat] = useState(0);
  const [wet, setWet] = useState(false);
  const toPop = wet ? 0 : heat / 100;
  return <>
    <Prompt kicker="Try">Gypsum is CaSO₄·2H₂O. <b>Heat it to 373 K</b>. Then mix the powder with water.</Prompt>
    <div className="acb-fade">
      <Picture src={IMG.gypsum.src} w={IMG.gypsum.w} h={IMG.gypsum.h} alt={wet ? 'Set plaster, hard as gypsum' : 'Gypsum crystal'} maxHeight={320} />
      <div className="acb-fade-top" style={{ opacity: toPop }}><Picture src={IMG.plaster.src} w={IMG.plaster.w} h={IMG.plaster.h} alt="" maxHeight={320} /></div>
    </div>
    <Slider label="Heat" value={wet ? 100 : heat} min={0} max={100} step={10} onChange={(v) => { setHeat(v); setWet(false); }} format={(v) => `${Math.round(298 + v * 0.75)} K`} left="Room temperature" right="373 K" />
    <Row><Button disabled={heat < 100 || wet} onClick={() => setWet(true)}>Mix the powder with water</Button></Row>
    {wet ? <><Caption term="It sets into a hard solid mass">Plaster of Paris takes back water and becomes gypsum again. Doctors use it to support fractured bones.</Caption><Eq>{eq('plasterSetting', { states: false })}</Eq></>
      : heat >= 100 ? <><Caption term="Plaster of Paris, CaSO₄·½H₂O">A fine powder. Half a water molecule is shared by two formula units of CaSO₄.</Caption><Eq>{eq('gypsumHeat', { states: false })}</Eq></>
      : <Caption term="Gypsum">It has two water molecules as water of crystallisation.</Caption>}
  </>;
}

/* ================= 2.1 Understanding the chemical properties ================= */

// Red cabbage indicator in seven solutions (photo, left to right, most acidic to most basic).
const CABBAGE_FLASKS = [
  { id: 'c1', x: 100, label: 'Strong acid', nature: 'acid', colour: 'red' },
  { id: 'c2', x: 246, label: 'Acid', nature: 'acid', colour: 'red' },
  { id: 'c3', x: 386, label: 'Weak acid', nature: 'acid', colour: 'pinkish red' },
  { id: 'c4', x: 521, label: 'Neutral', nature: 'neutral', colour: 'purple' },
  { id: 'c5', x: 655, label: 'Weak base', nature: 'base', colour: 'blue-green' },
  { id: 'c6', x: 788, label: 'Base', nature: 'base', colour: 'green' },
  { id: 'c7', x: 918, label: 'Strong base', nature: 'base', colour: 'yellow' },
];

function CabbageStep() {
  const [tap, setTap] = useState(null);
  const f = CABBAGE_FLASKS.find((x) => x.id === tap);
  return <>
    <Prompt kicker="Explore">Red cabbage juice was added to seven solutions. <b>Tap a flask</b> to find out what it holds.</Prompt>
    <Picture src={IMG.cabbage.src} w={IMG.cabbage.w} h={IMG.cabbage.h} alt="Seven flasks of red cabbage indicator: red, red, pink, purple, blue-green, green and yellow"
      parts={CABBAGE_FLASKS.map((c) => ({ id: c.id, label: `${c.label} flask`, x: c.x - 62, y: 90, w: 124, h: 190 }))} onPart={setTap} activePart={tap}
      ring={f ? { cx: f.x, cy: 230, rx: 70, ry: 55 } : null} maxHeight={300}>
      {f && <Tag x={Math.min(860, Math.max(140, f.x))} y={70} text={f.label} size={48} />}
    </Picture>
    {f ? <Caption term={`${f.label}: ${f.colour}`}>{f.nature === 'acid' ? 'Red cabbage turns red in acids.' : f.nature === 'base' ? 'It turns green, then yellow, in bases.' : 'It stays purple when the solution is neither acidic nor basic.'}</Caption>
      : <Caption term="Natural indicators">Litmus (from lichen), turmeric and red cabbage change colour in acids and bases. They are called indicators.</Caption>}
  </>;
}

// Litmus strips photo: polygons of the red and blue strip and drop spots along each.
const STRIPS = {
  red: { label: 'red litmus', start: '#e2483f', x: (y) => 492 - (y - 160) * 0.045 },
  blue: { label: 'blue litmus', start: '#3fa7dd', x: (y) => 596 + (y - 160) * 0.01 },
};
const LITMUS_COLOUR = { red: '#d8443d', blue: '#3a6fc4' };
const HOME_SAMPLES = [
  { value: 'lemon', label: 'Lemon juice', nature: 'acid' },
  { value: 'soap', label: 'Soap solution', nature: 'base' },
  { value: 'water', label: 'Water', nature: 'neutral' },
];

function Spot({ x, y, colour, label }) {
  return <g pointerEvents="none">
    <ellipse cx={x} cy={y} rx={30} ry={36} fill={colour} stroke="#ffffff" strokeOpacity={0.5} strokeWidth={3} />
    {label && <Tag x={x + 70} y={y + 10} text={label} size={26} anchor="start" />}
  </g>;
}

function LitmusStep() {
  const [sample, setSample] = useState('lemon');
  const [drops, setDrops] = useState([]); // { strip, sample, y }
  const s = HOME_SAMPLES.find((x) => x.value === sample);
  const add = (strip) => {
    const onStrip = drops.filter((d) => d.strip === strip);
    if (onStrip.length >= 3) return;
    setDrops([...drops, { strip, sample, y: 260 + onStrip.length * 135 }]);
  };
  const last = drops[drops.length - 1];
  const lastRes = last && indicatorResult(`${last.strip}-litmus`, HOME_SAMPLES.find((x) => x.value === last.sample).nature);
  return <>
    <Prompt kicker="Try">Choose a liquid, then <b>tap a litmus strip</b> to put a drop on it.</Prompt>
    <Segments label="Liquid" value={sample} onChange={setSample} options={HOME_SAMPLES} />
    <Picture src={IMG.litmus.src} w={IMG.litmus.w} h={IMG.litmus.h} alt="A red and a blue litmus paper strip" zoom={{ x: 290, y: 140, w: 470, h: 500 }}
      parts={[{ id: 'red', label: `Put a drop of ${s.label.toLowerCase()} on red litmus`, x: 430, y: 150, w: 100, h: 485 }, { id: 'blue', label: `Put a drop of ${s.label.toLowerCase()} on blue litmus`, x: 555, y: 145, w: 85, h: 485 }]}
      onPart={add} maxHeight={380}>
      {drops.map((d, i) => {
        const r = indicatorResult(`${d.strip}-litmus`, HOME_SAMPLES.find((x) => x.value === d.sample).nature);
        return <Spot key={i} x={STRIPS[d.strip].x(d.y)} y={d.y} colour={LITMUS_COLOUR[r.colourName]} />;
      })}
      {drops.map((d, i) => d.strip === 'blue' && <Tag key={`t${i}`} x={660} y={d.y + 9} anchor="start" size={26} text={HOME_SAMPLES.find((x) => x.value === d.sample).label} />)}
      {drops.map((d, i) => d.strip === 'red' && <Tag key={`u${i}`} x={410} y={d.y + 9} anchor="end" size={26} text={HOME_SAMPLES.find((x) => x.value === d.sample).label} />)}
    </Picture>
    <Row><Button ghost onClick={() => setDrops([])}>Wipe the strips</Button></Row>
    {last ? <Caption term={`${HOME_SAMPLES.find((x) => x.value === last.sample).label} on ${STRIPS[last.strip].label}: ${lastRes.colourName}`}>
      {last.strip === 'blue' ? (lastRes.colourName === 'red' ? 'Acids turn blue litmus red.' : 'Blue litmus stays blue: this liquid is not an acid.') : (lastRes.colourName === 'blue' ? 'Bases turn red litmus blue.' : 'Red litmus stays red: this liquid is not a base.')}
    </Caption> : <Caption term="Litmus">Litmus is a purple dye made from lichen. Paper soaked in it is sold as red or blue strips.</Caption>}
  </>;
}

// The opening puzzle: three test tubes, only red litmus.
const TUBES = [{ id: 'A', nature: 'neutral' }, { id: 'B', nature: 'base' }, { id: 'C', nature: 'acid' }];
function TubesStep() {
  const [tested, setTested] = useState([]); // tube ids tested on red litmus
  const [second, setSecond] = useState([]); // tube ids tested on the blue (turned) spot
  const baseFound = tested.includes('B');
  const done = second.includes('C');
  return <>
    <Prompt kicker="Think">Tubes A, B and C hold water, an acid and a base. You have <b>only red litmus</b>. Test each tube.</Prompt>
    <Row>{TUBES.map((t) => <Button key={t.id} ghost={tested.includes(t.id)} disabled={tested.includes(t.id)} onClick={() => setTested([...tested, t.id])}>Drop from tube {t.id}</Button>)}</Row>
    <Picture src={IMG.redlitmus.src} w={IMG.redlitmus.w} h={IMG.redlitmus.h} alt="A red litmus strip with drops from three test tubes" maxHeight={400}>
      {tested.map((id, i) => {
        const y = 130 + i * 140; const t = TUBES.find((x) => x.id === id); const x = STRIPS.red.x(y + 120) - 220;
        const col = LITMUS_COLOUR[indicatorResult('red-litmus', t.nature).colourName];
        return <g key={id}><Spot x={x} y={y} colour={col} /><Tag x={200} y={y + 11} anchor="end" size={32} text={`Tube ${id}`} />
          {id === 'B' && second.map((s, k) => <ellipse key={s} cx={x - 12 + k * 24} cy={y + 4} rx={11} ry={14} fill={LITMUS_COLOUR[indicatorResult('blue-litmus', TUBES.find((x) => x.id === s).nature).colourName]} stroke="#fff" strokeWidth={3} />)}
        </g>;
      })}
    </Picture>
    {baseFound && tested.length === 3 && <Row>{['A', 'C'].map((id) => <Button key={id} ghost={second.includes(id)} disabled={second.includes(id)} onClick={() => setSecond([...second, id])}>Drop tube {id} on the blue spot</Button>)}</Row>}
    {done ? <Caption term="Solved">Tube B turned red litmus blue, so it is the base. Tube C turned that blue spot red, so it is the acid. Tube A is water.</Caption>
      : baseFound && tested.length === 3 ? <Caption term="Tube B turned the litmus blue">B is the base. The blue spot is now like blue litmus. Use it to test A and C.</Caption>
      : <Caption term="Red litmus">{tested.length ? 'Red litmus stays red with an acid and with water. Test all three tubes.' : 'A base turns red litmus blue. Start with any tube.'}</Caption>}
  </>;
}

/* ================= 2.1.1 Acids and bases in the laboratory ================= */

const LAB_PICK = ['hcl', 'h2so4', 'ch3cooh', 'naoh', 'caoh2', 'nh4oh'].map((id) => LAB_SOLUTIONS.find((s) => s.id === id));

function LabLitmusStep() {
  const [sol, setSol] = useState('hcl');
  const [rows, setRows] = useState({}); // id -> { red, blue }
  const [last, setLast] = useState(null);
  const s = LAB_SOLUTIONS.find((x) => x.id === sol);
  const test = (strip) => {
    const r = indicatorResult(`${strip}-litmus`, s.nature).colourName;
    setRows({ ...rows, [sol]: { ...(rows[sol] || {}), [strip]: r } });
    setLast({ sol, strip, r });
  };
  const row = rows[sol] || {};
  return <>
    <Prompt kicker="Try">Activity 2.1: choose a solution, then <b>tap each litmus strip</b> to add a drop.</Prompt>
    <Segments label="Solution" value={sol} onChange={setSol} options={LAB_PICK.map((x) => ({ value: x.id, label: prettyFormula(x.formula) }))} />
    <Picture src={IMG.litmus.src} w={IMG.litmus.w} h={IMG.litmus.h} alt={`Red and blue litmus strips tested with ${s.name}`} maxHeight={340} zoom={{ x: 250, y: 60, w: 500, h: 580 }}
      parts={[{ id: 'red', label: `Drop ${s.name} on red litmus`, x: 430, y: 150, w: 100, h: 485 }, { id: 'blue', label: `Drop ${s.name} on blue litmus`, x: 555, y: 145, w: 85, h: 485 }]} onPart={test}>
      {row.red && <Spot x={STRIPS.red.x(420)} y={420} colour={LITMUS_COLOUR[row.red]} />}
      {row.blue && <Spot x={STRIPS.blue.x(420)} y={420} colour={LITMUS_COLOUR[row.blue]} />}
      <Tag x={500} y={90} text={`${s.name} (${prettyFormula(s.formula)})`} size={32} />
    </Picture>
    <table className="acb-table"><thead><tr><th>Solution</th><th>Red litmus</th><th>Blue litmus</th></tr></thead><tbody>
      {LAB_PICK.filter((x) => rows[x.id]).map((x) => <tr key={x.id}><td>{prettyFormula(x.formula)}</td><td>{rows[x.id].red || '–'}</td><td>{rows[x.id].blue || '–'}</td></tr>)}
    </tbody></table>
    {last ? <Caption term={`${prettyFormula(LAB_SOLUTIONS.find((x) => x.id === last.sol).formula)} on ${last.strip} litmus: ${last.r}`}>
      {LAB_SOLUTIONS.find((x) => x.id === last.sol).nature === 'acid' ? 'Acids turn blue litmus red and leave red litmus red.' : 'Bases turn red litmus blue and leave blue litmus blue.'}</Caption>
      : <Caption term="Indicators">An indicator tells us whether a substance is acidic or basic by a change in colour.</Caption>}
  </>;
}

// Colourise a liquid in the photo to a target colour, keeping its light and shade.
function colourise(hex, lift = -0.1) {
  const [r, g, b] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255 * 1.35);
  const row = (k) => `${0.3 * k} ${0.59 * k} ${0.11 * k} 0 ${lift}`;
  return `${row(r)} ${row(g)} ${row(b)} 0 0 0 1 0`;
}
const FLASK_LIQUID = <path d="M 212 392 Q 365 365 522 392 L 640 900 Q 652 985 560 998 Q 360 1020 160 998 Q 66 985 80 900 Z" />;
const MO_HEX = { red: '#e0402f', yellow: '#f2c21c', orange: '#f08a24' };

function SyntheticStep() {
  const [ind, setInd] = useState('phenolphthalein');
  const [nature, setNature] = useState('base');
  const r = indicatorResult(ind, nature);
  // The photo shows a pink (basic) phenolphthalein flask; other results recolour the liquid.
  const matrix = ind === 'phenolphthalein' ? WHITEN(0.22) : colourise(MO_HEX[r.colourName]);
  const showCopy = !(ind === 'phenolphthalein' && nature === 'base');
  return <>
    <Prompt kicker="Predict">Choose an indicator and a solution. What colour will the flask be?</Prompt>
    <Segments label="Indicator" value={ind} onChange={setInd} options={[{ value: 'phenolphthalein', label: 'Phenolphthalein' }, { value: 'methyl-orange', label: 'Methyl orange' }]} />
    <Segments label="Solution" value={nature} onChange={setNature} options={[{ value: 'acid', label: 'Dilute HCl (acid)' }, { value: 'base', label: 'Dilute NaOH (base)' }]} />
    <Picture src={IMG.flask.src} w={IMG.flask.w} h={IMG.flask.h} alt={`Conical flask: ${r.colourName} with ${ind.replace('-', ' ')} in ${nature === 'acid' ? 'acid' : 'base'}`} maxHeight={400}>
      <Recolour img={IMG.flask} clip={FLASK_LIQUID} matrix={matrix} opacity={showCopy ? 1 : 0} />
      <Tag x={346} y={1010} text={r.colourName} size={44} />
    </Picture>
    <Caption term={`${ind === 'phenolphthalein' ? 'Phenolphthalein' : 'Methyl orange'} in ${nature === 'acid' ? 'an acid' : 'a base'}: ${r.colourName}`}>
      {ind === 'phenolphthalein' ? 'Phenolphthalein is colourless in acids and pink in bases.' : 'Methyl orange is red in acids and yellow in bases.'} These are synthetic indicators.
    </Caption>
  </>;
}

/* ================= 2.3 How strong are acid or base solutions? ================= */

// Label positions of the printed colour segments on the universal indicator box (photo units).
const WHEEL = [
  { pH: 1, x: 537, y: 236 }, { pH: 2, x: 612, y: 282 }, { pH: 3, x: 664, y: 350 }, { pH: 4, x: 667, y: 453 },
  { pH: 5, x: 624, y: 531 }, { pH: 6, x: 541, y: 580 }, { pH: 7, x: 440, y: 580 }, { pH: 8, x: 364, y: 535 },
  { pH: 9, x: 320, y: 450 }, { pH: 10, x: 318, y: 362 }, { pH: 12, x: 362, y: 282 }, { pH: 14, x: 440, y: 236 },
];
const nearestWheel = (pH) => WHEEL.reduce((best, s) => (Math.abs(s.pH - pH) < Math.abs(best.pH - pH) ? s : best), WHEEL[0]);
const ROLL_TAIL = { d: 'M 742 668 L 828 634 L 834 650 L 748 684 Z' };
const natureWord = (pH) => ({ acidic: 'acidic', neutral: 'neutral', basic: 'basic' })[natureFromPH(pH)];

function ScaleStep() {
  const [pH, setPH] = useState(3);
  const seg = nearestWheel(pH);
  const n = natureFromPH(pH);
  return <>
    <Prompt kicker="Explore">Move the slider. The universal indicator paper changes colour with pH.</Prompt>
    <Picture src={IMG.wheel.src} w={IMG.wheel.w} h={IMG.wheel.h} alt={`Universal indicator paper colour chart; pH ${pH} is highlighted`} ring={{ cx: seg.x, cy: seg.y, rx: 52, ry: 52 }} maxHeight={400} zoom={{ x: 200, y: 140, w: 660, h: 640 }}>
      <path d={ROLL_TAIL.d} fill={universalIndicatorColour(pH)} stroke="#1f2933" strokeWidth="2" />
      <Arrow x1={790} y1={720} x2={790} y2={672} color="#1f2933" width={4} head={14} />
      <Tag x={790} y={760} text={`pH ${pH}`} size={34} />
    </Picture>
    <Slider label="pH of the solution" value={pH} min={1} max={14} onChange={setPH} format={(v) => `pH ${v}`} left="1 very acidic" right="14 very alkaline" />
    <Caption term={n === 'neutral' ? 'pH 7: neutral' : n === 'acidic' ? `pH ${pH}: acidic` : `pH ${pH}: basic`}>
      {n === 'neutral' ? 'A neutral solution has pH 7.' : n === 'acidic' ? 'Below 7 is acidic. The higher the H⁺ ion concentration, the lower the pH.' : 'Above 7 is basic. From 7 to 14 the OH⁻ ion concentration increases.'}
    </Caption>
  </>;
}

// pH paper test in a dish: the strip's pad takes the colour, then the child matches it on the chart.
const DISH_PAD = { d: 'M 480 622 L 513 620 L 522 738 L 489 742 Z' };
const TABLE_22 = [
  { id: 'lemon', label: 'Lemon juice', pH: 2.2 }, { id: 'tomato', label: 'Tomato juice', pH: 4.2 }, { id: 'coffee', label: 'Coffee', pH: 5 },
  { id: 'saliva', label: 'Saliva after a meal', pH: 5.8 }, { id: 'tap', label: 'Tap water', pH: 7 }, { id: 'naoh', label: '1 M NaOH', pH: 14 },
];

function MatchStep({ samples = TABLE_22, intro = 'Activity 2.11' }) {
  const [id, setId] = useState(samples[0].id);
  const [guess, setGuess] = useState({});
  const s = samples.find((x) => x.id === id);
  const target = nearestWheel(s.pH);
  const g = guess[id];
  const right = g != null && Math.abs(g - target.pH) <= 1;
  return <>
    <Prompt kicker="Try">{intro}: dip pH paper in a sample. Then <b>tap the matching colour</b> on the chart.</Prompt>
    <Segments label="Sample" value={id} onChange={setId} options={samples.map((x) => ({ value: x.id, label: x.label }))} />
    <Split side={<Picture src={IMG.wheel.src} w={IMG.wheel.w} h={IMG.wheel.h} alt="Universal indicator colour chart: tap a colour" maxHeight={300} zoom={{ x: 260, y: 170, w: 470, h: 470 }}
      parts={WHEEL.map((w) => ({ id: w.pH, label: `pH ${w.pH}`, x: w.x - 42, y: w.y - 42, w: 84, h: 84 }))} onPart={(p) => setGuess({ ...guess, [id]: p })}
      ring={g != null ? { cx: WHEEL.find((w) => w.pH === g).x, cy: WHEEL.find((w) => w.pH === g).y, rx: 50, ry: 50 } : null} />}>
      <Picture src={IMG.dish.src} w={IMG.dish.w} h={IMG.dish.h} zoom={{ x: 250, y: 480, w: 500, h: 420 }} alt={`pH paper dipped in ${s.label.toLowerCase()}`} maxHeight={300}>
        <path d={DISH_PAD.d} fill={universalIndicatorColour(s.pH)} style={{ transition: 'fill .6s ease' }} />
        <Tag x={500} y={565} text={s.label} size={30} />
      </Picture>
    </Split>
    {g == null ? <Caption term="Compare the colours">Find the chart colour that matches the wet end of the paper.</Caption>
      : right ? <Caption term={`${s.label}: pH about ${Math.round(s.pH)}, ${natureWord(s.pH)}`}>{s.note || (s.pH < 7 ? 'Its pH is below 7, so it is acidic.' : s.pH > 7 ? 'Its pH is above 7, so it is basic.' : 'pH 7 is neutral.')}</Caption>
      : <Caption tone="warn" term="Look again">pH {g} is {g < target.pH ? 'more acidic' : 'more basic'} than this colour. Try a nearby colour.</Caption>}
  </>;
}

// Drag cards onto a pH bar drawn above the chart photo.
const BAR = { x0: 150, x1: 850, y: -250, h: 64 };
const barX = (pH) => BAR.x0 + (pH / 14) * (BAR.x1 - BAR.x0);
function PhBarStep({ items, prompt, doneTerm, doneText, tolerance = 1.5 }) {
  const [placed, setPlaced] = useState({});
  const [miss, setMiss] = useState(null);
  const homes = items.map((it, i) => ({ ...it, x: 235 + (i % 3) * 265, y: -450 + Math.floor(i / 3) * 80 }));
  const place = (id, pH) => {
    const it = items.find((x) => x.id === id);
    if (Math.abs(pH - it.pH) <= tolerance) { setPlaced({ ...placed, [id]: it.pH }); setMiss(null); } else setMiss({ it, pH });
  };
  const hitTest = (p) => (p.y > BAR.y - 90 && p.y < BAR.y + BAR.h + 60 ? Math.max(0, Math.min(14, ((p.x - BAR.x0) / (BAR.x1 - BAR.x0)) * 14)) : null);
  const done = Object.keys(placed).length === items.length;
  const last = Object.keys(placed).length ? items.find((x) => x.id === Object.keys(placed).at(-1)) : null;
  return <>
    <Prompt kicker="Try">{prompt}</Prompt>
    <Picture src={IMG.wheel.src} w={IMG.wheel.w} h={IMG.wheel.h} zoom={{ x: 100, y: -480, w: 800, h: 680 }} alt="A pH bar above the universal indicator chart; drag each card onto the bar" maxHeight={520}>
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={barX(i)} y={BAR.y} width={barX(1) - barX(0) + 1} height={BAR.h} fill={universalIndicatorColour(i + 0.5)} />)}
      {[0, 7, 14].map((v) => <Tag key={v} x={barX(v)} y={BAR.y + BAR.h + 34} text={String(v)} size={32} />)}
      <Tag x={barX(3.2)} y={BAR.y - 18} text="acidic" size={30} weight={600} />
      <Tag x={barX(10.8)} y={BAR.y - 18} text="basic" size={30} weight={600} />
      {items.filter((it) => placed[it.id] != null).map((it, i) => <g key={it.id} pointerEvents="none">
        <line x1={barX(it.pH)} y1={BAR.y + BAR.h} x2={barX(it.pH)} y2={BAR.y + BAR.h + 62 + (i % 3) * 44} stroke="#1f2933" strokeWidth="3" />
        <circle cx={barX(it.pH)} cy={BAR.y + BAR.h / 2} r="9" fill="#fff" stroke="#1f2933" strokeWidth="3" />
        <Tag x={barX(it.pH)} y={BAR.y + BAR.h + 92 + (i % 3) * 44} text={`${it.name} ${it.pH}`} size={28} anchor={it.pH < 2.5 ? 'start' : it.pH > 11.5 ? 'end' : 'middle'} />
      </g>)}
      <ChipBoard items={homes.map((h) => ({ ...h, label: h.name }))} targets={Array.from({ length: 15 }, (_, v) => ({ id: v, label: `pH ${v}`, x: barX(v) - 28, y: BAR.y - 6, w: 56, h: BAR.h + 12 }))}
        placed={placed} onPlace={place} hitTest={hitTest} chipW={250} chipH={64} size={26} targetClass="acb-target acb-target-quiet" />
    </Picture>
    <Row><span className="lk-count">{Object.keys(placed).length} of {items.length} placed</span><Button ghost onClick={() => { setPlaced({}); setMiss(null); }}>Reset</Button></Row>
    {miss ? <Caption tone="warn" term={`Not pH ${Math.round(miss.pH)}`}>{miss.it.name} is {miss.it.pH < miss.pH ? 'more acidic' : 'less acidic'} than that. Try again.</Caption>
      : done ? <Caption term={doneTerm}>{doneText}</Caption>
      : last ? <Caption term={`${last.name}: pH ${last.pH}`}>{last.note || `${natureWord(last.pH)[0].toUpperCase()}${natureWord(last.pH).slice(1)}.`}</Caption>
      : <Caption term="Drag or tap">Drag a card onto the bar. Or tap a card, then tap its place on the bar.</Caption>}
  </>;
}

function HouseholdStep() {
  const items = ['gastric', 'lemon', 'tomato', 'water', 'blood', 'magnesia'].map((id) => PH_ITEMS.find((x) => x.id === id));
  return <PhBarStep items={items} prompt={<>Fig. 2.7: <b>drag each card</b> to its pH on the bar.</>} doneTerm="pH of common substances"
    doneText="Gastric juice and lemon juice are strongly acidic, pure water is neutral and milk of magnesia is basic." />;
}

function StrongWeakStep() {
  const [acid, setAcid] = useState('hcl');
  const pH = acid === 'hcl' ? solvePH({ strongAcid: 0.1 }) : solvePH({ weakAcid: 0.1 });
  const dots = ionDots(pH).h;
  const pts = Array.from({ length: dots }, (_, i) => ({ x: 300 + ((i * 137) % 420), y: 640 + ((i * 89) % 220) }));
  return <>
    <Prompt kicker="Compare">Both acids are <b>0.1 M</b>, the same concentration. Test each with pH paper.</Prompt>
    <Segments label="Acid" value={acid} onChange={setAcid} options={[{ value: 'hcl', label: 'Hydrochloric acid' }, { value: 'acetic', label: 'Acetic acid' }]} />
    <Picture src={IMG.dish.src} w={IMG.dish.w} h={IMG.dish.h} zoom={{ x: 200, y: 500, w: 600, h: 440 }} alt={`pH paper in 0.1 M ${acid === 'hcl' ? 'hydrochloric' : 'acetic'} acid`} maxHeight={340}>
      <path d={DISH_PAD.d} fill={universalIndicatorColour(pH)} style={{ transition: 'fill .6s ease' }} />
      {pts.map((p, i) => <g key={i} pointerEvents="none"><circle cx={p.x} cy={p.y} r="14" fill="#d0342c" opacity="0.85" /><text x={p.x} y={p.y + 6} textAnchor="middle" style={{ font: '700 16px Inter,sans-serif', fill: '#fff' }}>H⁺</text></g>)}
      <Tag x={500} y={560} text={`pH ≈ ${pH.toFixed(1)}`} size={36} />
    </Picture>
    <Caption term={acid === 'hcl' ? 'Strong acid' : 'Weak acid'}>
      {acid === 'hcl' ? 'Hydrochloric acid gives many H⁺ ions, so its pH is low.' : 'Acetic acid gives fewer H⁺ ions at the same concentration, so its pH is higher.'} The red dots are a picture of H⁺ ions, not to scale.
    </Caption>
  </>;
}

/* ================= 2.4.2 pH of salts ================= */

const SALT_TESTS = ['nacl', 'kno3', 'alcl3', 'cuso4', 'ch3coona', 'na2co3'].map((id) => {
  const sample = SALT_PH_SAMPLES.find((x) => x.id === id);
  const r = saltPH(sample);
  return { id, label: prettyFormula(sample.formula), name: sample.name, pH: r.approxPH, built: r };
});

function SaltPaperStep() {
  return <MatchStep samples={SALT_TESTS.map((s) => ({ ...s, note: `${s.name} solution: pH about ${s.pH}.` }))} intro="Activity 2.14" />;
}

function SaltParentsStep() {
  const [id, setId] = useState('cuso4');
  const [picked, setPicked] = useState({});
  const s = SALT_TESTS.find((x) => x.id === id);
  const b = s.built;
  const answer = b.nature;
  const p = picked[id];
  return <>
    <Prompt kicker="Predict">Look at the acid and the base that make the salt. Is its solution acidic, neutral or basic?</Prompt>
    <Segments label="Salt" value={id} onChange={setId} options={SALT_TESTS.map((x) => ({ value: x.id, label: x.label }))} />
    <Picture src={IMG.cuso4sol.src} w={IMG.cuso4sol.w} h={IMG.cuso4sol.h} alt="Flasks of copper sulphate solution" maxHeight={300}>
      <rect x={0} y={0} width={1000} height={150} fill="#fff" opacity={0.86} />
      <Tag x={500} y={62} text={`${b.acid.name} ${b.acid.strong ? '(strong)' : '(weak)'}  +  ${b.base.name} ${b.base.strong ? '(strong)' : '(weak)'}`} size={30} />
      <Tag x={500} y={120} text={`→ ${s.name} (${s.label})`} size={34} />
    </Picture>
    <Predict options={[{ value: 'acidic', label: 'Acidic, pH below 7' }, { value: 'neutral', label: 'Neutral, pH 7' }, { value: 'basic', label: 'Basic, pH above 7' }]} picked={p} answer={answer} onPick={(v) => setPicked({ ...picked, [id]: v })} />
    {p ? <Caption tone={p === answer ? 'good' : 'warn'} term={`${s.name}: ${answer}, pH about ${s.pH}`}>
      {answer === 'neutral' ? 'A salt of a strong acid and a strong base is neutral.' : answer === 'acidic' ? 'A salt of a strong acid and a weak base is acidic.' : 'A salt of a strong base and a weak acid is basic.'}
    </Caption> : <Caption term="Strong or weak">{id === 'cuso4' ? 'The photo shows copper sulphate solution. ' : ''}Decide from the acid and the base.</Caption>}
  </>;
}

function SaltBarStep() {
  return <PhBarStep items={SALT_TESTS.map((s) => ({ id: s.id, name: s.label, pH: s.pH, note: `${s.name}: ${s.built.nature}.` }))}
    prompt={<><b>Drag each salt</b> to its pH on the bar.</>} doneTerm="Salts can be acidic, neutral or basic"
    doneText="NaCl and KNO₃ are neutral (pH 7). AlCl₃ and CuSO₄ are acidic. CH₃COONa and Na₂CO₃ are basic." tolerance={1.6} />;
}

/* ================= 2.4.4 Are the crystals of salts really dry? ================= */

const CUSO4_CLIP = <ellipse cx="345" cy="318" rx="262" ry="212" />;

function HeatCrystalsStep() {
  const [heat, setHeat] = useState(0);
  const [wet, setWet] = useState(0);
  const d = Math.max(0, heat / 100 - wet / 3);
  const st = hydrateState('cuso4', d);
  const drops = Math.round(st.waterReleased);
  return <>
    <Prompt kicker="Observe">Activity 2.15: heat the copper sulphate crystals. Then add a few drops of water.</Prompt>
    <Picture src={IMG.cuso4.src} w={IMG.cuso4.w} h={IMG.cuso4.h} alt={`Copper sulphate crystals, ${d > 0.6 ? 'white after heating' : 'blue'}`} maxHeight={380}>
      <Recolour img={IMG.cuso4} clip={CUSO4_CLIP} matrix={WHITEN(0.42)} opacity={d} />
      {Array.from({ length: drops }, (_, i) => <ellipse key={i} cx={120 + i * 110} cy={50} rx={14} ry={18} fill="#9fd3f5" stroke="#2c6ea8" strokeWidth="3" />)}
      {drops > 0 && <Tag x={345} y={110} text={`${drops} H₂O given off`} size={30} />}
      <Tag x={345} y={585} text={prettyFormula(st.formula)} size={36} />
    </Picture>
    <Slider label="Heat" value={heat} min={0} max={100} onChange={(v) => { setHeat(v); setWet(0); }} left="Cold" right="Strongly heated" />
    <Row><Button disabled={d < 0.05} onClick={() => setWet(Math.min(3, wet + 1))}>Add 2–3 drops of water</Button></Row>
    {wet > 0 ? <Caption term="The blue colour comes back">Water joins the white copper sulphate again and the crystals turn blue.</Caption>
      : d > 0.95 ? <Caption term="White anhydrous copper sulphate">All five molecules of water of crystallisation have gone. Droplets collect in the cool part of the tube.</Caption>
      : <Caption term="Blue crystals">{d > 0 ? 'The crystals lose water as they are heated and start to turn white.' : 'The crystals look dry, but they contain water of crystallisation.'}</Caption>}
  </>;
}

// Count the water molecules in one formula unit of washing soda.
const WATER_SPOTS = [[180, 300], [290, 230], [400, 300], [500, 220], [600, 290], [700, 210], [800, 300], [330, 380], [560, 380], [760, 380]];
function CountWaterStep() {
  const [n, setN] = useState(0);
  return <>
    <Prompt kicker="Count">Washing soda crystals are <b>Na₂CO₃·10H₂O</b>. Count the water molecules in one formula unit.</Prompt>
    <Picture src={IMG.washsoda.src} w={IMG.washsoda.w} h={IMG.washsoda.h} alt="Washing soda crystals" maxHeight={340}>
      {WATER_SPOTS.slice(0, n).map(([x, y], i) => <g key={i} pointerEvents="none"><circle cx={x} cy={y} r="30" fill="#2c6ea8" stroke="#fff" strokeWidth="4" /><text x={x} y={y + 9} textAnchor="middle" style={{ font: '700 26px Inter,sans-serif', fill: '#fff' }}>{i + 1}</text></g>)}
      <Tag x={500} y={80} text={n ? `Na₂CO₃ · ${n}H₂O` : 'Na₂CO₃ · ?H₂O'} size={40} colour="#ffffff" halo="#000" />
    </Picture>
    <Row><Button disabled={n >= 10} onClick={() => setN(n + 1)}>Count next water</Button><Button ghost onClick={() => setN(0)}>Reset</Button></Row>
    {n === 10 ? <Caption term="Water of crystallisation">It is the fixed number of water molecules in one formula unit of a salt. Washing soda has 10 and copper sulphate has 5, yet both crystals feel dry.</Caption>
      : <Caption term={`${n} of 10`}>These water molecules are part of the crystal. They do not make it wet.</Caption>}
  </>;
}

/* ================= 2.1.2 How do acids and bases react with metals? ================= */

const REAGENTS = [
  { value: 'h2so4', label: 'Dilute H₂SO₄' }, { value: 'hcl', label: 'Dilute HCl' },
  { value: 'ch3cooh', label: 'Dilute CH₃COOH' }, { value: 'naoh', label: 'NaOH solution' },
];
const ZINC_LIQUID = { cx: 470, cy: 510, rx: 330, ry: 255 };
const ZINC_BOX = { x: 240, y: 270, w: 470, h: 390 };

function ZincAcidStep() {
  const [reagent, setReagent] = useState('h2so4');
  const [poured, setPoured] = useState(null);
  const [warm, setWarm] = useState(false);
  const t = useTicker(true);
  const r = poured ? metalReaction(poured, 'zn', warm) : null;
  const label = REAGENTS.find((x) => x.value === reagent).label;
  const pour = () => { setPoured(reagent); setWarm(false); };
  return <>
    <Prompt kicker="Try">Activity 2.3: choose a liquid. <b>Drag the dropper</b> onto the zinc granules, or tap the granules.</Prompt>
    <Segments label="Liquid" value={reagent} onChange={(v) => { setReagent(v); setPoured(null); }} options={REAGENTS} />
    <Picture src={IMG.zinc.src} w={IMG.zinc.w} h={IMG.zinc.h} alt={`Zinc granules on a watch glass${poured ? `, covered with ${label}` : ''}`} maxHeight={400}
      parts={[{ id: 'zn', label: `Add ${label} to the zinc`, x: 220, y: 290, w: 510, h: 440 }]} onPart={pour}>
      {poured && <Tint shape={ZINC_LIQUID} colour="#cfe3ee" opacity={0.55} />}
      {r?.reacts && <Bubbles box={ZINC_BOX} rate={r.rate} t={t} size={11} colour="#ffffff" />}
      {r?.reacts && <Bubbles box={ZINC_BOX} rate={r.rate / 2} t={t + 3} size={8} colour="#5b7f95" />}
      {!poured && <ChipBoard items={[{ id: 'drop', label: `Dropper: ${label}`, x: 500, y: 110, w: 420 }]} targets={[{ id: 'zn', label: 'the zinc', x: 220, y: 290, w: 510, h: 440 }]}
        placed={{}} onPlace={pour} showTargets={false} chipH={64} size={28} />}
      {poured && <Tag x={500} y={110} text={r.reacts ? 'Bubbles of hydrogen gas' : 'No bubbles yet'} size={36} />}
    </Picture>
    {poured === 'naoh' && <Row><Button active={warm} onClick={() => setWarm(!warm)}>{warm ? 'Warming' : 'Warm the test tube'}</Button></Row>}
    {!poured ? <Caption term="Zinc granules">Small pieces of zinc metal. Add a liquid and watch the surface of the zinc.</Caption>
      : r.reacts ? <>
        <Caption term={`Zinc + ${label}: ${r.salt} + hydrogen`}>{poured === 'ch3cooh' ? 'Acetic acid fizzes slowly. It gives fewer H⁺ ions than HCl at the same concentration.' : poured === 'naoh' ? 'Zinc reacts with warm sodium hydroxide too, but such reactions are not possible with all metals.' : 'The metal displaces hydrogen from the acid as hydrogen gas and forms a salt.'}</Caption>
        <Eq>{formatEquation(r.equation)}</Eq>
      </> : <Caption tone="warn" term="Nothing yet">{r.reason}</Caption>}
  </>;
}

function MetalRuleStep() {
  const [picked, setPicked] = useState(null);
  return <>
    <Prompt kicker="Think">Every acid you tried gave the same gas with zinc. Complete the rule.</Prompt>
    <Picture src={IMG.zinc.src} w={IMG.zinc.w} h={IMG.zinc.h} alt="Zinc granules" maxHeight={300} zoom={{ x: 200, y: 260, w: 560, h: 480 }}>
      <Tag x={480} y={250} text={`Acid + Metal → Salt + ${picked === 'h2' ? 'Hydrogen gas' : '?'}`} size={38} />
    </Picture>
    <Predict options={[{ value: 'h2', label: 'Hydrogen gas' }, { value: 'co2', label: 'Carbon dioxide' }, { value: 'o2', label: 'Oxygen' }]} picked={picked} answer="h2" onPick={setPicked} />
    {picked ? <>
      <Caption tone={picked === 'h2' ? 'good' : 'warn'} term="Acid + Metal → Salt + Hydrogen gas">Hydrogen is common to all acids. The metal takes the place of hydrogen and a salt forms.</Caption>
      <Eq>{eq('znH2so4')}</Eq>
    </> : <Caption term="Choose one">Which gas came from every acid?</Caption>}
  </>;
}

/* ================= Test tubes photo (carbonates, lime water) ================= */

const TUBE_L = { d: 'M 340 480 L 455 480 L 438 796 L 321 796 Z' };
const TUBE_R = { d: 'M 522 480 L 634 480 L 610 796 L 498 796 Z' };
const BOX_L = { x: 335, y: 495, w: 105, h: 290 };
const BOX_R = { x: 515, y: 495, w: 100, h: 290 };

/* ================= 2.1.3 Metal carbonates and hydrogencarbonates ================= */

function CarbonateTubesStep() {
  const [acidIn, setAcidIn] = useState({});
  const t = useTicker(true);
  const tubes = [{ id: 'A', c: CARBONATES[0], box: BOX_L, liq: TUBE_L, x: 395 }, { id: 'B', c: CARBONATES[1], box: BOX_R, liq: TUBE_R, x: 595 }];
  const add = (id) => setAcidIn({ ...acidIn, [id]: true });
  const last = tubes.filter((tb) => acidIn[tb.id]).at(-1);
  return <>
    <Prompt kicker="Try">Activity 2.5: tube A has sodium carbonate, tube B has sodium hydrogencarbonate. <b>Drag the HCl dropper</b> into each tube.</Prompt>
    <Picture src={IMG.tubes.src} w={IMG.tubes.w} h={IMG.tubes.h} alt="Two test tubes in a rack" maxHeight={400}
      parts={tubes.map((tb) => ({ id: tb.id, label: `Add dilute HCl to tube ${tb.id}`, x: tb.x - 80, y: 80, w: 160, h: 716 }))} onPart={add}>
      {tubes.map((tb) => <g key={tb.id}>
        <Tint shape={{ d: tb.liq.d.replace(/480/g, '700') }} colour="#f4f4f4" opacity={0.9} />
        {acidIn[tb.id] && <Tint shape={tb.liq} colour="#dbe8ef" opacity={0.6} />}
        {acidIn[tb.id] && <Bubbles box={tb.box} rate={tb.id === 'A' ? 7 : 9} t={t} size={10} />}
        <Tag x={tb.x} y={50} text={tb.c.label} size={38} />
      </g>)}
      <ChipBoard items={[{ id: 'hcl', label: 'Dropper: HCl', x: 830, y: 200, w: 300 }]} targets={tubes.map((tb) => ({ id: tb.id, label: `tube ${tb.id}`, x: tb.x - 80, y: 80, w: 160, h: 716 }))}
        placed={{}} onPlace={(_, id) => add(id)} showTargets={false} chipH={76} size={38} />
    </Picture>
    {last ? <>
      <Caption term={`Tube ${last.id}: brisk effervescence`}>A colourless gas bubbles out. It is carbon dioxide.</Caption>
      <Eq>{eq(last.c.equation)}</Eq>
    </> : <Caption term="Before adding acid">Both tubes hold about 0.5 g of a white solid.</Caption>}
  </>;
}

function LimewaterView({ intro, kicker = 'Observe', showReaction = true }) {
  const [co2, setCo2] = useState(0);
  const st = limewaterState(co2);
  const t = useTicker(true);
  return <>
    <Prompt kicker={kicker}>{intro}</Prompt>
    <Picture src={IMG.tubes.src} w={IMG.tubes.w} h={IMG.tubes.h} alt={`Gas from the left tube bubbles into lime water, which is ${st.stage.replace('-', ' ')}`} maxHeight={400}>
      <Tint shape={TUBE_L} colour="#dbe8ef" opacity={0.6} />
      {showReaction && <Bubbles box={BOX_L} rate={co2 > 0 ? 7 : 3} t={t} size={10} />}
      <Tint shape={TUBE_R} colour="#e9eef0" opacity={0.6} />
      <Milk shape={TUBE_R} amount={st.turbidity} />
      {co2 > 0 && <Bubbles box={{ x: 545, y: 640, w: 40, h: 150 }} rate={4} t={t} size={8} />}
      <path d="M 420 92 L 420 28 L 572 28 L 562 760" fill="none" stroke="#7d8790" strokeWidth="9" strokeLinejoin="round" opacity="0.9" />
      <Tag x={395} y={140} text={showReaction ? 'CO₂ forms here' : 'CO₂ gas'} size={38} />
      <Tag x={760} y={720} text="lime water" size={40} anchor="start" />
      <Arrow x1={750} y1={712} x2={630} y2={712} color="#1f2933" width={4} head={14} />
    </Picture>
    <Row><Button disabled={co2 >= 4} onClick={() => setCo2(co2 + 1)}>Bubble more CO₂</Button><Button ghost onClick={() => setCo2(0)}>Fresh lime water</Button><span className="lk-count">{co2} portions of CO₂</span></Row>
    {st.stage === 'clear' && co2 === 0 ? <Caption term="Lime water">A clear solution of calcium hydroxide, Ca(OH)₂, which is a base.</Caption>
      : st.stage === 'milky' ? <><Caption term="Lime water turns milky">White calcium carbonate forms. It does not dissolve.</Caption><Eq>{eq('limewater')}</Eq></>
      : <><Caption term="Excess CO₂: it clears again">Calcium hydrogencarbonate forms, and it is soluble in water.</Caption><Eq>{eq('limewaterExcess')}</Eq></>}
  </>;
}
function LimewaterStep() { return <LimewaterView intro={<>Pass the gas through <b>lime water</b>. Press the button to bubble more gas.</>} />; }

function CarbonateRuleStep() {
  const [picked, setPicked] = useState(null);
  const t = useTicker(picked === 'co2');
  return <>
    <Prompt kicker="Think">Limestone, chalk and marble are forms of calcium carbonate. What gas forms when an acid is added?</Prompt>
    <Picture src={IMG.caco3.src} w={IMG.caco3.w} h={IMG.caco3.h} alt="Calcium carbonate powder on a watch glass" maxHeight={300}>
      {picked === 'co2' && <Bubbles box={{ x: 110, y: 80, w: 200, h: 200 }} rate={8} t={t} size={7} />}
    </Picture>
    <Predict options={[{ value: 'co2', label: 'Carbon dioxide' }, { value: 'h2', label: 'Hydrogen' }, { value: 'o2', label: 'Oxygen' }]} picked={picked} answer="co2" onPick={setPicked} />
    {picked ? <><Caption tone={picked === 'co2' ? 'good' : 'warn'} term="Metal carbonate + Acid → Salt + Carbon dioxide + Water">All metal carbonates and hydrogencarbonates react with acids this way.</Caption><Eq>{eq('caco3Hcl')}</Eq></>
      : <Caption term="Choose one">Think of the gas that turned lime water milky.</Caption>}
  </>;
}

/* ================= 2.1.4 Neutralisation ================= */

function PinkStep() {
  const [drops, setDrops] = useState(0);
  return <>
    <Prompt kicker="Try">Activity 2.6: the flask holds dilute NaOH. <b>Add two drops</b> of phenolphthalein.</Prompt>
    <Picture src={IMG.flask.src} w={IMG.flask.w} h={IMG.flask.h} alt={drops ? 'Pink solution in the flask' : 'Colourless solution in the flask'} maxHeight={380}>
      <Recolour img={IMG.flask} clip={FLASK_LIQUID} matrix={WHITEN(0.22)} opacity={drops >= 2 ? 0 : drops === 1 ? 0.55 : 1} />
      <Tag x={346} y={1010} text={drops >= 2 ? 'pink' : drops === 1 ? 'turning pink' : 'colourless'} size={44} />
    </Picture>
    <Row><Button disabled={drops >= 2} onClick={() => setDrops(drops + 1)}>Add a drop of phenolphthalein</Button><span className="lk-count">{drops} of 2 drops</span></Row>
    <Caption term={drops >= 2 ? 'Pink: the solution is basic' : 'Dilute NaOH'}>{drops >= 2 ? 'Phenolphthalein turns pink in a base.' : 'Sodium hydroxide solution is colourless.'}</Caption>
  </>;
}

function TitrateStep() {
  const [hcl, setHcl] = useState(0);
  const [extra, setExtra] = useState(0);
  const st = titrationState({ naohMl: 10, hclMl: hcl, extraNaohMl: extra });
  return <>
    <Prompt kicker="Try">Add dilute HCl to 10 mL of the pink NaOH solution. Watch the colour.</Prompt>
    <Picture src={IMG.flask.src} w={IMG.flask.w} h={IMG.flask.h} alt={`Flask is ${st.phenolphthalein.name}`} maxHeight={380}>
      <Recolour img={IMG.flask} clip={FLASK_LIQUID} matrix={WHITEN(0.22)} opacity={1 - st.phenolphthalein.strength} />
      <Tag x={346} y={1010} text={st.phenolphthalein.name} size={44} />
    </Picture>
    <Slider label="Dilute HCl added" value={hcl} min={0} max={12} step={0.5} onChange={(v) => { setHcl(v); setExtra(0); }} format={(v) => `${v} mL`} left="0 mL" right="12 mL" />
    <Row><Button disabled={st.phenolphthalein.strength > 0.5} onClick={() => setExtra(extra + 1)}>Add a few drops of NaOH</Button></Row>
    {st.excessOH > 0 ? <Caption term={extra ? 'Pink again' : 'Still pink'}>{extra ? 'The extra NaOH makes the solution basic again.' : 'There is still more base than acid.'}</Caption>
      : <><Caption term="Neutralisation">{st.neutral ? 'Exactly enough acid: the base is neutralised.' : 'The acid has used up all the base, so the pink colour has gone.'} The effect of a base is nullified by an acid.</Caption><Eq>{eq('naohHcl')}</Eq></>}
  </>;
}

const ION_PAIRS = Array.from({ length: 6 }, (_, i) => ({ h: { x: 175 + (i % 3) * 150, y: 630 + Math.floor(i / 3) * 175 }, oh: { x: 235 + (i % 3) * 150, y: 710 + Math.floor(i / 3) * 175 } }));
function IonPairStep() {
  const [n, setN] = useState(0);
  return <>
    <Prompt kicker="Count">An acid gives H⁺ ions and a base gives OH⁻ ions. <b>Pair them</b> one at a time.</Prompt>
    <Picture src={IMG.flask.src} w={IMG.flask.w} h={IMG.flask.h} alt="Ions in the flask" maxHeight={380}>
      <Recolour img={IMG.flask} clip={FLASK_LIQUID} matrix={WHITEN(0.22)} opacity={n === 6 ? 1 : n / 8} />
      {ION_PAIRS.map((p, i) => i < n
        ? <g key={i} pointerEvents="none"><circle cx={(p.h.x + p.oh.x) / 2} cy={(p.h.y + p.oh.y) / 2} r="50" fill="#2c6ea8" stroke="#fff" strokeWidth="4" /><text x={(p.h.x + p.oh.x) / 2} y={(p.h.y + p.oh.y) / 2 + 11} textAnchor="middle" style={{ font: '700 32px Inter,sans-serif', fill: '#fff' }}>H₂O</text></g>
        : <g key={i} pointerEvents="none">
          <circle cx={p.h.x} cy={p.h.y} r="36" fill="#d0342c" stroke="#fff" strokeWidth="3" /><text x={p.h.x} y={p.h.y + 11} textAnchor="middle" style={{ font: '700 30px Inter,sans-serif', fill: '#fff' }}>H⁺</text>
          <circle cx={p.oh.x} cy={p.oh.y} r="40" fill="#7b4fd0" stroke="#fff" strokeWidth="3" /><text x={p.oh.x} y={p.oh.y + 10} textAnchor="middle" style={{ font: '700 27px Inter,sans-serif', fill: '#fff' }}>OH⁻</text>
        </g>)}
    </Picture>
    <Row><Button disabled={n >= 6} onClick={() => setN(n + 1)}>Pair next H⁺ and OH⁻</Button><Button ghost onClick={() => setN(0)}>Reset</Button><span className="lk-count">{n} of 6 water molecules</span></Row>
    {n === 6 ? <><Caption term="Base + Acid → Salt + Water">Every H⁺ met an OH⁻ to make water. The Na⁺ and Cl⁻ ions stay as the salt.</Caption><Eq>{eq('ionicNeutralisation')}</Eq></>
      : <Caption term={`${n} H₂O formed`}>Each H⁺ ion joins one OH⁻ ion to form one water molecule.</Caption>}
  </>;
}

/* ================= 2.1.6 Non-metallic oxide with base ================= */

function Co2LimeStep() { return <LimewaterView kicker="Observe" showReaction={false} intro={<>Lime water is calcium hydroxide, a <b>base</b>. Bubble carbon dioxide, a non-metal oxide, into it.</>} />; }

function OxideSortStep() {
  const [placed, setPlaced] = useState({});
  const [miss, setMiss] = useState(null);
  const targets = [{ id: 'acid', label: 'the acid tube', x: 300, y: 300, w: 180, h: 496 }, { id: 'base', label: 'the base tube', x: 480, y: 300, w: 180, h: 496 }];
  const items = OXIDES.map((o, i) => ({ id: o.id, label: prettyFormula(o.formula), x: 140 + (i % 2) * 720, y: 200 + Math.floor(i / 2) * 110, w: 170 }));
  const place = (id, where) => {
    const o = OXIDES.find((x) => x.id === id);
    const ok = (where === 'acid' && o.metal) || (where === 'base' && !o.metal);
    if (ok) { setPlaced({ ...placed, [id]: where }); setMiss(null); } else setMiss(o);
  };
  const done = Object.keys(placed).length === OXIDES.length;
  return <>
    <Prompt kicker="Try">Drag each oxide into the tube it reacts with: <b>dilute HCl</b> (left) or <b>lime water</b> (right).</Prompt>
    <Picture src={IMG.tubes.src} w={IMG.tubes.w} h={IMG.tubes.h} alt="Left tube: dilute HCl. Right tube: lime water" maxHeight={420}>
      <Tint shape={TUBE_L} colour="#dbe8ef" opacity={0.6} />
      <Tint shape={TUBE_R} colour="#e9eef0" opacity={0.6} />
      <Tag x={395} y={48} text="dilute HCl (acid)" size={34} />
      <Tag x={640} y={96} text="lime water (base)" size={34} />
      {OXIDES.filter((o) => placed[o.id]).map((o, i) => {
        const left = placed[o.id] === 'acid';
        const k = OXIDES.filter((x) => placed[x.id] === placed[o.id]).indexOf(o);
        return <Tag key={o.id} x={left ? 392 - k * 6 : 570 - k * 6} y={560 + k * 70} text={prettyFormula(o.formula)} size={30} colour="#1f2a37" />;
      })}
      <ChipBoard items={items} targets={targets} placed={placed} onPlace={place} chipH={60} size={28} />
    </Picture>
    {miss ? <Caption tone="warn" term={`${prettyFormula(miss.formula)} does not react there`}>{miss.metal ? 'It is a metallic oxide. Metallic oxides react with acids.' : 'It is a non-metallic oxide. It reacts with bases.'}</Caption>
      : done ? <Caption term="Basic and acidic oxides">Metallic oxides react with acids, like bases do: they are basic. Non-metallic oxides react with bases, like acids do: they are acidic.</Caption>
      : <Caption term={`${Object.keys(placed).length} of ${OXIDES.length} sorted`}>Drag a card, or tap a card and then tap a tube.</Caption>}
  </>;
}

function Co2RuleStep() {
  const [picked, setPicked] = useState(null);
  return <>
    <Prompt kicker="Think">Ca(OH)₂ + CO₂ gave a salt and water, just like base + acid. So carbon dioxide behaves like…</Prompt>
    <Picture src={IMG.caoh2.src} w={IMG.caoh2.w} h={IMG.caoh2.h} alt="Calcium hydroxide powder" maxHeight={280} />
    <Predict options={[{ value: 'acidic', label: 'an acid: non-metallic oxides are acidic' }, { value: 'basic', label: 'a base: non-metallic oxides are basic' }]} picked={picked} answer="acidic" onPick={setPicked} />
    {picked ? <><Caption tone={picked === 'acidic' ? 'good' : 'warn'} term="Non-metallic oxides are acidic">They react with bases to give a salt and water.</Caption><Eq>{eq('limewater')}</Eq></>
      : <Caption term="Calcium hydroxide">This white powder dissolves a little in water to make lime water.</Caption>}
  </>;
}

/* ================= 2.3.1 Importance of pH in everyday life ================= */

const DECAY_CLIP = <path d="M 440 85 L 605 92 L 592 232 L 628 292 L 592 338 L 442 338 L 436 288 L 470 240 Z" />;

function ToothStep() {
  const [pH, setPH] = useState(7);
  const decaying = isToothDecaying(pH);
  // The illustration shows a decayed tooth; above pH 5.5 the cavity is painted over as enamel.
  const healthy = pH >= TOOTH_DECAY_PH ? 1 : Math.max(0, (pH - 4) / 1.5) * 0.8;
  return <>
    <Prompt kicker="Try">After a sweet meal, bacteria make acid in the mouth. <b>Lower the mouth pH</b>, then brush.</Prompt>
    <Picture src={IMG.tooth.src} w={IMG.tooth.w} h={IMG.tooth.h} zoom={{ x: 110, y: 10, w: 780, h: 470 }} alt={decaying ? 'Tooth enamel corroded by acid' : 'Healthy tooth enamel'} maxHeight={380}
      ring={decaying ? { cx: 522, cy: 210, rx: 120, ry: 150 } : null}>
      <Recolour img={IMG.tooth} clip={DECAY_CLIP} matrix={WHITEN(0.62)} opacity={healthy} />
      <rect x={250} y={18} width={190} height={56} rx={10} fill="#fff" opacity="0.92" />
      <Tag x={345} y={58} text={`pH ${pH.toFixed(1)}`} size={34} colour={decaying ? '#c2412d' : '#1f2933'} />
    </Picture>
    <Slider label="pH in the mouth" value={pH} min={4} max={8} step={0.1} onChange={setPH} format={(v) => v.toFixed(1)} left="4 (acidic)" right="8" />
    <Row><Button onClick={() => setPH(7.5)}>Brush with toothpaste</Button></Row>
    {decaying ? <Caption tone="bad" term="Below pH 5.5: enamel is corroded">Tooth enamel is calcium hydroxyapatite, the hardest substance in the body. It does not dissolve in water, but acid below pH 5.5 corrodes it.</Caption>
      : <Caption term={pH < 7 ? 'Still safe' : 'Healthy enamel'}>Toothpastes are generally basic. They neutralise excess acid and prevent tooth decay.</Caption>}
  </>;
}

function StingStep() {
  const [placed, setPlaced] = useState({});
  const [last, setLast] = useState(null);
  const items = [
    { id: 'soda', label: 'Baking soda', x: 160, y: 215, w: 270, nature: 'base' },
    { id: 'lemon', label: 'Lemon juice', x: 450, y: 215, w: 270, nature: 'acid' },
    { id: 'vinegar', label: 'Vinegar', x: 730, y: 215, w: 240, nature: 'acid' },
  ];
  const place = (id) => { const it = items.find((x) => x.id === id); setLast(it); if (it.nature === 'base') setPlaced({ [id]: 'sting' }); };
  return <>
    <Prompt kicker="Try">Nettle leaves have stinging hairs that inject <b>methanoic acid</b>. Drag a remedy onto the leaves.</Prompt>
    <Picture src={IMG.nettle.src} w={IMG.nettle.w} h={IMG.nettle.h} zoom={{ x: 0, y: 140, w: 900, h: 620 }} alt="Stinging nettle plant" maxHeight={420}>
      <ChipBoard items={items} targets={[{ id: 'sting', label: 'the nettle leaves', x: 150, y: 330, w: 600, h: 380 }]} placed={placed} onPlace={place} chipH={64} size={28} />
      {placed.soda && <Tag x={450} y={500} text="Acid neutralised" size={44} />}
    </Picture>
    {!last ? <Caption term="Chemical warfare">Nettle stings and bee stings leave an acid that causes pain and irritation.</Caption>
      : last.nature === 'base' ? <Caption term="Baking soda gives relief">A mild base on the stung area neutralises the acid. A dock leaf, a traditional remedy, works the same way.</Caption>
      : <Caption tone="warn" term={`${last.label} is an acid`}>Adding more acid will not help. Choose a mild base.</Caption>}
  </>;
}

function SoilStep() {
  const [lime, setLime] = useState(0);
  const pH = Math.min(7, 4.8 + lime * 0.7);
  const grains = Array.from({ length: lime * 18 }, (_, i) => ({ x: 280 + ((i * 197) % 460), y: 120 + ((i * 131) % 560) }));
  return <>
    <Prompt kicker="Try">Activity 2.12: shake soil with water, filter, and test the filtrate. Then <b>add slaked lime</b>.</Prompt>
    <Picture src={IMG.soil.src} w={IMG.soil.w} h={IMG.soil.h} alt={`Soil sample, pH ${pH.toFixed(1)}`} maxHeight={380}>
      {grains.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r="7" fill="#f4f2ec" stroke="#cfc9bb" strokeWidth="1.5" pointerEvents="none" />)}
      <rect x={862} y={170} width={64} height={340} rx={6} fill="#fbfbf7" stroke="#9aa3ad" strokeWidth="2" />
      <rect x={862} y={400} width={64} height={110} rx={6} fill={universalIndicatorColour(pH)} style={{ transition: 'fill .6s ease' }} />
      <Tag x={894} y={560} text={`pH ${pH.toFixed(1)}`} size={34} />
      <Tag x={894} y={150} text="pH paper" size={26} />
    </Picture>
    <Row><Button disabled={pH >= 7} onClick={() => setLime(lime + 1)}>Add slaked lime</Button><Button ghost onClick={() => setLime(0)}>New sample</Button></Row>
    <Caption term={`Soil pH ${pH.toFixed(1)}: ${soilAdvice(pH)}`}>
      {pH < 6 ? 'Plants need a specific pH range. Farmers treat acidic soil with quick lime, slaked lime or chalk, which are bases.' : 'The base has neutralised the extra acid in the soil.'}
    </Caption>
  </>;
}

function AntacidStep() {
  const [doses, setDoses] = useState(0);
  const excess = 6;
  const left = stomachAfterAntacid(excess, doses);
  return <>
    <Prompt kicker="Count">Indigestion: the stomach has made too much hydrochloric acid. <b>Add antacid</b> until the extra acid is gone.</Prompt>
    <Picture src={IMG.bakingsoda.src} w={IMG.bakingsoda.w} h={IMG.bakingsoda.h} alt="Baking soda, an ingredient of antacids" maxHeight={320}>
      <rect x={140} y={430} width={720} height={130} rx={18} fill="#fff" opacity="0.9" />
      {Array.from({ length: excess }, (_, i) => {
        const gone = i >= left; const x = 210 + i * 116;
        return <g key={i} pointerEvents="none"><circle cx={x} cy={495} r="40" fill={gone ? '#2c6ea8' : '#d0342c'} stroke="#fff" strokeWidth="4" />
          <text x={x} y={505} textAnchor="middle" style={{ font: `700 ${gone ? 24 : 26}px Inter,sans-serif`, fill: '#fff' }}>{gone ? 'H₂O' : 'HCl'}</text></g>;
      })}
    </Picture>
    <Row><Button disabled={left === 0} onClick={() => setDoses(doses + 1)}>Take one antacid dose</Button><Button ghost onClick={() => setDoses(0)}>Reset</Button><span className="lk-count">{doses} doses · {left} units of extra acid</span></Row>
    {left === 0 ? <><Caption term="Pain relieved">Antacids are mild bases, such as milk of magnesia, Mg(OH)₂. They neutralise the excess acid.</Caption><Eq>{eq('antacid')}</Eq></>
      : <Caption term="Stomach acid">The stomach makes hydrochloric acid to help digest food. Too much causes pain and irritation.</Caption>}
  </>;
}

/* ================= 2.1 extra: the acidity remedy ================= */

function RemedyStep() {
  const [picked, setPicked] = useState(null);
  const right = picked === 'soda';
  const img = right ? IMG.bakingsoda : IMG.lemon;
  return <>
    <Prompt kicker="Predict">Someone has acidity after overeating. Which would you suggest as a remedy?</Prompt>
    <Picture src={img.src} w={img.w} h={img.h} alt={right ? 'Baking soda' : 'Lemons'} maxHeight={300} />
    <Predict options={[{ value: 'lemon', label: 'Lemon juice' }, { value: 'vinegar', label: 'Vinegar' }, { value: 'soda', label: 'Baking soda solution' }]} picked={picked} answer="soda" onPick={setPicked} />
    {picked ? <Caption tone={right ? 'good' : 'warn'} term={right ? 'Baking soda: a base' : 'That is an acid'}>{right ? 'Acids and bases nullify each other’s effect. Acids taste sour and bases taste bitter.' : 'Lemon juice and vinegar are sour, so they are acids. They would add more acid.'}</Caption>
      : <Caption term="Sour and bitter">Acids are sour. Bases are bitter. Never taste laboratory chemicals.</Caption>}
  </>;
}

/* ================= 2.1.1 extra: olfactory indicator ================= */

function OnionStep() {
  const [tests, setTests] = useState({});
  const add = (sol) => setTests({ ...tests, [sol]: indicatorResult('onion', sol === 'hcl' ? 'acid' : 'base').odour });
  return <>
    <Prompt kicker="Try">Activity 2.2: cloth strips were kept overnight with chopped onion. Put a few drops on each strip.</Prompt>
    <Picture src={IMG.onion.src} w={IMG.onion.w} h={IMG.onion.h} alt="Whole and cut onions" maxHeight={340}>
      {tests.hcl && <Tag x={300} y={760} text={`HCl: smell ${tests.hcl}`} size={38} />}
      {tests.naoh && <Tag x={720} y={120} text={`NaOH: smell ${tests.naoh}`} size={38} />}
    </Picture>
    <Row><Button disabled={!!tests.hcl} onClick={() => add('hcl')}>Drops of dilute HCl</Button><Button disabled={!!tests.naoh} onClick={() => add('naoh')}>Drops of dilute NaOH</Button></Row>
    {tests.naoh ? <Caption term="Olfactory indicator">The onion smell goes in a base but stays in an acid. Vanilla essence and clove oil behave the same way.</Caption>
      : tests.hcl ? <Caption term="The smell stays">The onion smell is still there with the acid. Now try the base.</Caption>
      : <Caption term="Smell as a test">Some substances change their odour in acids or bases. They are called olfactory indicators.</Caption>}
  </>;
}

/* ================= 2.1.2 extra: the pop test ================= */

function PopStep() {
  const [popped, setPopped] = useState(0);
  const [miss, setMiss] = useState(false);
  const flame = { id: 'flame', label: 'the candle flame', x: 380, y: 160, w: 220, h: 420 };
  const pop = () => { setPopped(popped + 1); setMiss(false); };
  return <>
    <Prompt kicker="Try">Gas from zinc and acid filled a soap bubble. <b>Drag the bubble</b> to the candle flame.</Prompt>
    <Picture src={IMG.candle.src} w={IMG.candle.w} h={IMG.candle.h} zoom={{ x: 80, y: 60, w: 840, h: 900 }} alt="A burning candle" maxHeight={420}>
      {popped > 0 && <g key={`flash${popped}`} className="acb-flash" pointerEvents="none"><circle cx={490} cy={300} r={170} fill="#ffd36b" opacity="0.9" /><circle cx={490} cy={300} r={90} fill="#fff6cf" /></g>}
      {popped > 0 && <Tag x={490} y={150} text="POP!" size={64} colour="#ffffff" halo="#000" />}
      <ChipBoard key={`board${popped}`} items={[{ id: 'bubble', label: 'H₂ bubble', x: 260, y: 780, w: 340 }]} targets={[flame]} placed={{}} onPlace={pop} chipH={96} size={46} />
    </Picture>
    {popped ? <Caption term="Hydrogen burns with a pop">This is the test for hydrogen gas. Every acid with zinc gave the same result.</Caption>
      : <Caption term={miss ? 'Not yet' : 'Soap bubble'}>Bubbles form because the gas passes into the soap solution.</Caption>}
  </>;
}

/* ================= 2.1.5 Metallic oxides with acids ================= */

const BLUEGREEN = colourise('#2f9b8e', -0.05);
const CUSOL_CLIP = <rect x="0" y="0" width="1000" height="658" />;

function CopperOxideStep() {
  const [units, setUnits] = useState(0);
  const st = copperOxideState(units);
  return <>
    <Prompt kicker="Try">Activity 2.7: add dilute HCl slowly to copper oxide while stirring.</Prompt>
    <div className="acb-fade">
      <Picture src={IMG.cuo.src} w={IMG.cuo.w} h={IMG.cuo.h} alt="Black copper oxide powder" maxHeight={340} />
      <div className="acb-fade-top" style={{ opacity: st.fraction }}>
        <Picture src={IMG.cuso4sol.src} w={IMG.cuso4sol.w} h={IMG.cuso4sol.h} alt="" maxHeight={340}>
          <Recolour img={IMG.cuso4sol} clip={CUSOL_CLIP} matrix={BLUEGREEN} />
        </Picture>
      </div>
    </div>
    <Row><Button disabled={st.remaining <= 0} onClick={() => setUnits(units + 1)}>Add a little dilute HCl</Button><Button ghost onClick={() => setUnits(0)}>Start again</Button>
      <span className="lk-count">{Math.round(st.fraction * 100)}% of the copper oxide dissolved</span></Row>
    {st.fraction >= 1 ? <><Caption term="Blue-green copper(II) chloride solution">The black copper oxide has dissolved. The colour comes from the salt copper(II) chloride.</Caption><Eq>{eq('cuoHcl')}</Eq></>
      : units ? <Caption term="It starts to dissolve">The solution turns blue-green as the copper oxide reacts.</Caption>
      : <Caption term="Copper oxide">A black solid that does not dissolve in water.</Caption>}
  </>;
}

function OxideRatioStep() {
  const [hcl, setHcl] = useState(0);
  const st = copperOxideState(hcl);
  const cuo = Array.from({ length: 4 }, (_, i) => ({ x: 85 + i * 110, y: 135 }));
  return <>
    <Prompt kicker="Count">Four units of CuO are in the beaker. <b>Add HCl one unit at a time</b>. How many units dissolve them all?</Prompt>
    <Picture src={IMG.cuo.src} w={IMG.cuo.w} h={IMG.cuo.h} alt="Copper oxide with units of HCl added" maxHeight={320}>
      <g>
      <rect x={20} y={70} width={460} height={190} rx={14} fill="#fff" opacity="0.9" />
      {cuo.map((p, i) => {
        const gone = i < Math.floor(st.dissolved); const half = !gone && i < st.dissolved;
        return <g key={i} pointerEvents="none"><circle cx={p.x} cy={p.y} r="48" fill={gone ? '#2f9b8e' : '#1d1d1d'} opacity={half ? 0.6 : 1} />
          <text x={p.x} y={p.y + 9} textAnchor="middle" style={{ font: '700 25px Inter,sans-serif', fill: '#fff' }}>{gone ? 'CuCl₂' : 'CuO'}</text></g>;
      })}
      <Tag x={250} y={232} text={`HCl units added: ${hcl}`} size={30} />
      </g>
    </Picture>
    <Row><Button disabled={st.remaining <= 0} onClick={() => setHcl(hcl + 1)}>Add one unit of HCl</Button><Button ghost onClick={() => setHcl(0)}>Reset</Button></Row>
    {st.remaining <= 0 ? <><Caption term={`${hcl} units of HCl for 4 units of CuO`}>Each CuO needs 2 HCl. Metal oxide + Acid → Salt + Water.</Caption><Eq>{eq('cuoHcl')}</Eq></>
      : <Caption term={`${st.dissolved} of 4 dissolved`}>Keep adding acid.</Caption>}
  </>;
}

function BasicOxideStep() {
  const [picked, setPicked] = useState(null);
  return <>
    <Prompt kicker="Think">Copper oxide reacted with an acid to give a salt and water, just like a base. So metallic oxides are…</Prompt>
    <Picture src={IMG.cuo.src} w={IMG.cuo.w} h={IMG.cuo.h} alt="Copper oxide" maxHeight={280} />
    <Predict options={[{ value: 'basic', label: 'Basic oxides' }, { value: 'acidic', label: 'Acidic oxides' }]} picked={picked} answer="basic" onPick={setPicked} />
    {picked ? <Caption tone={picked === 'basic' ? 'good' : 'warn'} term="Metallic oxides are basic oxides">They react with acids to give salts and water, similar to a base.</Caption>
      : <Caption term="Compare">Base + Acid → Salt + Water, and Metal oxide + Acid → Salt + Water.</Caption>}
  </>;
}

/* ================= 2.2 What do all acids and bases have in common? ================= */

function BulbStep() {
  const [id, setId] = useState('hcl');
  const [seen, setSeen] = useState({ hcl: true });
  const s = CONDUCTIVITY_SAMPLES.find((x) => x.id === id);
  const pick = (v) => { setId(v); setSeen({ ...seen, [v]: true }); };
  return <>
    <Prompt kicker="Try">Activity 2.8: pour each solution into the beaker with two nails, a 6 V battery and this bulb. <b>Does the bulb glow?</b></Prompt>
    <Segments label="Solution" value={id} onChange={pick} options={CONDUCTIVITY_SAMPLES.map((x) => ({ value: x.id, label: x.name }))} />
    <Picture src={IMG.bulb.src} w={IMG.bulb.w} h={IMG.bulb.h} alt={`Bulb ${s.conducts ? 'glowing' : 'not glowing'} with ${s.name}`} maxHeight={360}>
      <defs><radialGradient id="acb-glow"><stop offset="0" stopColor="#fff6c8" stopOpacity="0.95" /><stop offset="0.45" stopColor="#ffd25e" stopOpacity="0.55" /><stop offset="1" stopColor="#ffb02e" stopOpacity="0" /></radialGradient></defs>
      {s.conducts && <><circle cx={380} cy={430} r={430} fill="url(#acb-glow)" pointerEvents="none" />
        <path d="M 252 405 Q 380 395 500 432" stroke="#fff2b0" strokeWidth="10" fill="none" pointerEvents="none" /></>}
    </Picture>
    <table className="acb-table"><thead><tr><th>Solution</th><th>Bulb</th><th>Particles in water</th></tr></thead><tbody>
      {CONDUCTIVITY_SAMPLES.filter((x) => seen[x.id]).map((x) => <tr key={x.id}><td>{x.name}</td><td>{x.conducts ? 'glows' : 'no glow'}</td><td>{x.ions ? x.ions.map((i) => prettyFormula(i)).join(' and ') + ' ions' : `${prettyFormula(x.molecule)} molecules`}</td></tr>)}
    </tbody></table>
    <Caption term={s.conducts ? 'The bulb glows' : 'No glow'}>{s.conducts ? 'Current flows through the solution. It is carried by ions.' : 'This solution has molecules but no ions, so no current flows.'}</Caption>
  </>;
}

function CommonIonStep() {
  const [acid, setAcid] = useState('hcl');
  const [picked, setPicked] = useState(null);
  const t = useTicker(true);
  const s = CONDUCTIVITY_SAMPLES.find((x) => x.id === acid);
  const ions = s.ions || [];
  const pts = Array.from({ length: 10 }, (_, i) => ({ x: 200 + (i % 4) * 100 + Math.sin(t * 1.5 + i) * 14 + (Math.floor(i / 4) % 2) * 40, y: 640 + Math.floor(i / 4) * 120 + Math.cos(t * 1.3 + i) * 12, kind: i % 2 }));
  return <>
    <Prompt kicker="Think">Look at the ions in each solution. Which ion do all acids give in water?</Prompt>
    <Segments label="Solution" value={acid} onChange={setAcid} options={[{ value: 'hcl', label: 'HCl' }, { value: 'h2so4', label: 'H₂SO₄' }, { value: 'naoh', label: 'NaOH (a base)' }]} />
    <Picture src={IMG.flask.src} w={IMG.flask.w} h={IMG.flask.h} alt={`Ions in ${s.name}`} maxHeight={360}>
      <Recolour img={IMG.flask} clip={FLASK_LIQUID} matrix={WHITEN(0.22)} />
      {pts.map((p, i) => <g key={i} pointerEvents="none"><circle cx={p.x} cy={p.y} r="38" fill={p.kind ? '#7b4fd0' : '#d0342c'} stroke="#fff" strokeWidth="3" />
        <text x={p.x} y={p.y + 10} textAnchor="middle" style={{ font: '700 28px Inter,sans-serif', fill: '#fff' }}>{prettyFormula(ions[p.kind] || '')}</text></g>)}
      <Tag x={346} y={1010} text={s.name} size={42} />
    </Picture>
    <Predict options={[{ value: 'h', label: 'H⁺ ions' }, { value: 'cl', label: 'Cl⁻ ions' }, { value: 'oh', label: 'OH⁻ ions' }]} picked={picked} answer="h" onPick={setPicked} />
    {picked ? <Caption tone={picked === 'h' ? 'good' : 'warn'} term="Acids give H⁺(aq) ions">The cation in every acid is H⁺. These ions are responsible for acidic properties. Bases give OH⁻ ions.</Caption>
      : <Caption term="Red: cation · Purple: anion">{acid === 'naoh' ? 'NaOH is a base: it gives Na⁺ and OH⁻ ions.' : 'Compare the red ions in the two acids.'}</Caption>}
  </>;
}

function GlucoseStep() {
  const [picked, setPicked] = useState(null);
  return <>
    <Prompt kicker="Predict">Glucose (C₆H₁₂O₆) and alcohol (C₂H₅OH) contain hydrogen. Why does the bulb not glow?</Prompt>
    <Picture src={IMG.bulb.src} w={IMG.bulb.w} h={IMG.bulb.h} alt="Unlit bulb" maxHeight={300} />
    <Predict options={[{ value: 'ions', label: 'They give no H⁺ ions in water' }, { value: 'thick', label: 'The solution is too thick' }, { value: 'weak', label: 'The battery is too weak' }]} picked={picked} answer="ions" onPick={setPicked} />
    {picked ? <Caption tone={picked === 'ions' ? 'good' : 'warn'} term="Not every hydrogen compound is an acid">Glucose and alcohol stay as molecules in water. Only compounds that give H⁺(aq) ions are acids.</Caption>
      : <Caption term="Think about ions">Current is carried through a solution by ions.</Caption>}
  </>;
}

/* ================= 2.2.1 Acid or base in a water solution ================= */

function DryWetStep() {
  const [kind, setKind] = useState('dry');
  const [gas, setGas] = useState({});
  const changes = gas[kind] && kind === 'wet';
  return <>
    <Prompt kicker="Try">Activity 2.9: HCl gas comes out of the delivery tube. Hold blue litmus in it.</Prompt>
    <Segments label="Litmus" value={kind} onChange={setKind} options={[{ value: 'dry', label: 'Dry blue litmus' }, { value: 'wet', label: 'Wet blue litmus' }]} />
    <Picture src={IMG.litmus.src} w={IMG.litmus.w} h={IMG.litmus.h} zoom={{ x: 480, y: 120, w: 240, h: 540 }} alt={`${kind} blue litmus ${changes ? 'turned red' : 'still blue'}`} maxHeight={360}>
      {kind === 'wet' && <rect x={566} y={160} width={64} height={460} fill="#1f5f99" opacity="0.18" style={{ mixBlendMode: 'multiply' }} />}
      {gas[kind] && <path d="M 568 160 L 628 157 L 630 330 L 569 333 Z" fill={changes ? '#d8443d' : 'none'} opacity="0.92" />}
      {gas[kind] && <Tag x={600} y={110} text={changes ? 'turns red' : 'stays blue'} size={30} />}
    </Picture>
    <Row><Button disabled={!!gas[kind]} onClick={() => setGas({ ...gas, [kind]: true })}>Hold it in the HCl gas</Button></Row>
    {gas.dry && gas.wet ? <><Caption term="H⁺ ions form only with water">Dry HCl gas does not change litmus. With water, HCl gives hydronium ions.</Caption><Eq>{eq('hclWater', { states: false })}</Eq></>
      : gas[kind] ? <Caption term={changes ? 'Wet litmus turns red' : 'Dry litmus stays blue'}>{changes ? 'The HCl dissolved in the water on the paper.' : 'No change. Now try the wet strip.'}</Caption>
      : <Caption term="Dry or wet">Predict: which strip will change colour?</Caption>}
  </>;
}

function HydroniumStep() {
  const [n, setN] = useState(0);
  const spots = [[230, 640], [430, 660], [280, 840], [480, 850]];
  return <>
    <Prompt kicker="Count">Hydrogen ions cannot exist alone. <b>Join each H⁺</b> to a water molecule.</Prompt>
    <Picture src={IMG.flask.src} w={IMG.flask.w} h={IMG.flask.h} alt="Hydrogen ions joining water molecules" maxHeight={360}>
      <Recolour img={IMG.flask} clip={FLASK_LIQUID} matrix={WHITEN(0.22)} />
      {spots.map(([x, y], i) => <g key={i} pointerEvents="none">
        <circle cx={x} cy={y} r={i < n ? 58 : 40} fill={i < n ? '#2c6ea8' : '#d0342c'} stroke="#fff" strokeWidth="4" />
        <text x={x} y={y + 11} textAnchor="middle" style={{ font: '700 32px Inter,sans-serif', fill: '#fff' }}>{i < n ? 'H₃O⁺' : 'H⁺'}</text></g>)}
    </Picture>
    <Row><Button disabled={n >= 4} onClick={() => setN(n + 1)}>Join next H⁺ to H₂O</Button><Button ghost onClick={() => setN(0)}>Reset</Button><span className="lk-count">{n} of 4 hydronium ions</span></Row>
    {n === 4 ? <><Caption term="Hydronium ion, H₃O⁺">Hydrogen ions are always shown as H⁺(aq) or H₃O⁺. Bases give OH⁻(aq) ions in water.</Caption><Eq>{eq('hydronium', { states: false })}</Eq></>
      : <Caption term="H⁺ + H₂O → H₃O⁺">Each H⁺ joins one water molecule.</Caption>}
  </>;
}

const SIGN_PARTS = [
  { id: 'metal', label: 'Surface being eaten away', x: 170, y: 410, w: 300, h: 160, ring: { cx: 315, cy: 500, rx: 170, ry: 100 }, text: 'Concentrated acids and bases corrode metals and other materials.' },
  { id: 'hand', label: 'Hand being burnt', x: 540, y: 380, w: 240, h: 210, ring: { cx: 660, cy: 500, rx: 140, ry: 110 }, text: 'They burn skin. Never touch or taste them.' },
];
function WarningStep() {
  const [part, setPart] = useState(null);
  const [picked, setPicked] = useState(null);
  const p = SIGN_PARTS.find((x) => x.id === part);
  return <>
    <Prompt kicker="Explore">Fig. 2.5: this sign is on cans of concentrated acid. <b>Tap the two pictures</b>, then choose the safe way to dilute.</Prompt>
    <Picture src={IMG.corrosive.src} w={IMG.corrosive.w} h={IMG.corrosive.h} alt="Corrosive warning sign" maxHeight={300} parts={SIGN_PARTS} onPart={setPart} activePart={part} ring={p?.ring} />
    <Predict options={[{ value: 'acid-to-water', label: 'Add acid slowly to water' }, { value: 'water-to-acid', label: 'Add water to acid' }]} picked={picked} answer="acid-to-water" onPick={setPicked} />
    {picked ? <Caption tone={picked === 'acid-to-water' ? 'good' : 'bad'} term="Always add acid to water, slowly, with stirring">Dissolving an acid in water is highly exothermic. Adding water to acid can make the mixture splash out and the glass break.</Caption>
      : p ? <Caption term={p.label}>{p.text}</Caption> : <Caption term="Corrosive">This sign warns that the contents are corrosive.</Caption>}
  </>;
}

function DilutionStep() {
  const [water, setWater] = useState(0);
  const total = 24; const volume = 10 + water;
  const shown = Math.round(total * 10 / volume);
  const win = { x: 200, y: 620, w: 300, h: 300 };
  return <>
    <Prompt kicker="Observe">The flask holds acid. Add water and count the H₃O⁺ ions in the <b>same small volume</b> of solution.</Prompt>
    <Picture src={IMG.flask.src} w={IMG.flask.w} h={IMG.flask.h} alt={`Acid diluted to ${volume} mL`} maxHeight={360}>
      <Recolour img={IMG.flask} clip={FLASK_LIQUID} matrix={WHITEN(0.22)} />
      <rect x={win.x} y={win.y} width={win.w} height={win.h} fill="none" stroke="#1f2933" strokeWidth="5" strokeDasharray="14 10" />
      {Array.from({ length: shown }, (_, i) => <circle key={i} cx={win.x + 24 + ((i * 53) % (win.w - 48))} cy={win.y + 24 + ((i * 97) % (win.h - 48))} r="15" fill="#d0342c" pointerEvents="none" />)}
      <Tag x={350} y={595} text={`${shown} H₃O⁺ in this volume`} size={34} />
    </Picture>
    <Slider label="Water added" value={water} min={0} max={30} step={5} onChange={setWater} format={(v) => `${v} mL`} left="Acid only" right="Very dilute" />
    <Caption term={water ? 'Dilution' : '10 mL of acid'}>{water ? `In ${volume} mL the same ions are spread out, so there are fewer H₃O⁺ ions per unit volume.` : 'Mixing an acid or base with water decreases the concentration of ions per unit volume.'}</Caption>
  </>;
}

/* ================= Lessons, quick checks and the lab ================= */

const c = (value, label) => ({ value, label });

const LESSONS = {
  'understanding-acid-base-properties': {
    section: '2.1 Chemical properties of acids and bases', title: 'Indicators',
    steps: [
      { id: 'remedy', title: 'Sour and bitter', View: RemedyStep },
      { id: 'cabbage', title: 'Natural indicators', View: CabbageStep },
      { id: 'litmus', title: 'Litmus turns red or blue', View: LitmusStep },
      { id: 'tubes', title: 'Three test tubes, only red litmus', View: TubesStep },
    ],
    check: { question: 'You have only red litmus. It turns blue in one test tube. That tube holds…', choices: [c('acid', 'an acid'), c('base', 'a base'), c('water', 'distilled water')], answer: 'base', explanation: 'Bases turn red litmus blue. Use that blue spot on the other two: the acid turns it red and water leaves it blue.' },
  },
  'acids-bases-laboratory': {
    section: '2.1.1 Acids and bases in the laboratory', title: 'Acids and bases in the laboratory',
    steps: [
      { id: 'litmus', title: 'Test lab solutions with litmus', View: LabLitmusStep },
      { id: 'synthetic', title: 'Phenolphthalein and methyl orange', View: SyntheticStep },
      { id: 'onion', title: 'Olfactory indicators', View: OnionStep },
    ],
    check: { question: 'A solution turns phenolphthalein pink. The solution is…', choices: [c('acid', 'acidic'), c('base', 'basic'), c('neutral', 'neutral')], answer: 'base', explanation: 'Phenolphthalein is colourless in acids and pink in bases.' },
  },
  'strength-of-acid-base-solutions': {
    section: '2.3 How strong are acid or base solutions?', title: 'The pH scale',
    steps: [
      { id: 'scale', title: 'Universal indicator and pH', View: ScaleStep },
      { id: 'test', title: 'Test samples with pH paper', View: MatchStep },
      { id: 'household', title: 'Common substances on the pH scale', View: HouseholdStep },
      { id: 'strong', title: 'Strong and weak acids', View: StrongWeakStep },
    ],
    check: { question: 'Solution A has pH 6 and solution B has pH 8. Which has more H⁺ ions?', choices: [c('a', 'A (pH 6)'), c('b', 'B (pH 8)'), c('same', 'Both the same')], answer: 'a', explanation: 'The lower the pH, the higher the H⁺ ion concentration. A is acidic and B is basic.' },
  },
  'ph-of-salts': {
    section: '2.4.2 pH of salts', title: 'pH of salts',
    steps: [
      { id: 'paper', title: 'Test salt solutions with pH paper', View: SaltPaperStep },
      { id: 'parents', title: 'Strong and weak parents', View: SaltParentsStep },
      { id: 'bar', title: 'Salts on the pH scale', View: SaltBarStep },
    ],
    check: { question: 'NH₄Cl is made from HCl and NH₄OH. Its solution is…', choices: [c('acidic', 'acidic'), c('neutral', 'neutral'), c('basic', 'basic')], answer: 'acidic', explanation: 'Strong acid (HCl) + weak base (NH₄OH) gives an acidic salt with pH below 7.' },
  },
  'crystals-of-salts': {
    section: '2.4.4 Are the crystals of salts really dry?', title: 'Water of crystallisation',
    steps: [
      { id: 'heat', title: 'Heat copper sulphate crystals', View: HeatCrystalsStep },
      { id: 'count', title: 'Count the water molecules', View: CountWaterStep },
      { id: 'plaster', title: 'Plaster of Paris', View: PlasterStep },
    ],
    check: { question: 'Blue copper sulphate crystals turn white on heating because they…', choices: [c('water', 'lose water of crystallisation'), c('burn', 'burn away'), c('melt', 'melt')], answer: 'water', explanation: 'CuSO₄·5H₂O loses its five water molecules and becomes white anhydrous CuSO₄.' },
  },
  'acids-bases-metals': {
    section: '2.1.2 Acids and bases with metals', title: 'Acids and bases with metals',
    steps: [
      { id: 'zinc', title: 'Add acid to zinc', View: ZincAcidStep },
      { id: 'pop', title: 'Test the gas', View: PopStep },
      { id: 'rule', title: 'Acid + metal', View: MetalRuleStep },
    ],
    check: { question: 'Zinc and dilute sulphuric acid give a gas that burns with a pop. The gas is…', choices: [c('h2', 'hydrogen'), c('co2', 'carbon dioxide'), c('o2', 'oxygen')], answer: 'h2', explanation: 'Acid + metal → salt + hydrogen gas. Hydrogen burns with a pop sound.' },
  },
  'metal-carbonates-acids': {
    section: '2.1.3 Metal carbonates and hydrogencarbonates', title: 'Carbonates with acids',
    steps: [
      { id: 'tubes', title: 'Add acid to the carbonates', View: CarbonateTubesStep },
      { id: 'lime', title: 'Test the gas with lime water', View: LimewaterStep },
      { id: 'rule', title: 'Carbonate + acid', View: CarbonateRuleStep },
    ],
    check: { question: 'A metal compound fizzes with dilute HCl and the gas puts out a burning candle. The gas is…', choices: [c('co2', 'carbon dioxide'), c('h2', 'hydrogen'), c('o2', 'oxygen')], answer: 'co2', explanation: 'A metal carbonate reacts with acid to give salt, water and carbon dioxide, which does not support burning.' },
  },
  'acid-base-neutralisation': {
    section: '2.1.4 Acids and bases with each other', title: 'Neutralisation',
    steps: [
      { id: 'pink', title: 'Phenolphthalein in NaOH', View: PinkStep },
      { id: 'titrate', title: 'Add acid drop by drop', View: TitrateStep },
      { id: 'ions', title: 'H⁺ meets OH⁻', View: IonPairStep },
    ],
    check: { question: '10 mL of NaOH needs 8 mL of HCl. How much of the same HCl does 20 mL of NaOH need?', choices: [c('8', '8 mL'), c('16', '16 mL'), c('4', '4 mL')], answer: '16', explanation: 'Twice the NaOH has twice the OH⁻ ions, so it needs twice the H⁺ ions: 16 mL.' },
  },
  'metallic-oxides-acids': {
    section: '2.1.5 Metallic oxides with acids', title: 'Metallic oxides with acids',
    steps: [
      { id: 'dissolve', title: 'Copper oxide in acid', View: CopperOxideStep },
      { id: 'ratio', title: 'How much acid?', View: OxideRatioStep },
      { id: 'basic', title: 'Basic oxides', View: BasicOxideStep },
    ],
    check: { question: 'Copper oxide reacts with HCl to give a salt and water. So metallic oxides are…', choices: [c('basic', 'basic oxides'), c('acidic', 'acidic oxides'), c('neutral', 'neutral oxides')], answer: 'basic', explanation: 'They react with acids like bases do, so metallic oxides are basic oxides.' },
  },
  'nonmetallic-oxides-bases': {
    section: '2.1.6 Non-metallic oxide with base', title: 'Non-metallic oxides with bases',
    steps: [
      { id: 'co2', title: 'Carbon dioxide and lime water', View: Co2LimeStep },
      { id: 'rule', title: 'Acidic oxides', View: Co2RuleStep },
      { id: 'sort', title: 'Sort the oxides', View: OxideSortStep },
    ],
    check: { question: 'CO₂ reacts with calcium hydroxide to give a salt and water. So non-metallic oxides are…', choices: [c('acidic', 'acidic'), c('basic', 'basic'), c('neutral', 'neutral')], answer: 'acidic', explanation: 'They react with bases like acids do, so non-metallic oxides are acidic in nature.' },
  },
  'common-acid-base-properties': {
    section: '2.2 What do all acids and bases have in common?', title: 'Acids give H⁺ ions',
    steps: [
      { id: 'bulb', title: 'Does the bulb glow?', View: BulbStep },
      { id: 'ions', title: 'The ion all acids share', View: CommonIonStep },
      { id: 'glucose', title: 'Hydrogen is not enough', View: GlucoseStep },
    ],
    check: { question: 'Why does an aqueous solution of an acid conduct electricity?', choices: [c('ions', 'It contains ions'), c('h', 'It contains hydrogen atoms'), c('water', 'Water conducts by itself')], answer: 'ions', explanation: 'The current is carried through the solution by ions such as H⁺(aq) and Cl⁻(aq).' },
  },
  'acids-bases-water-solution': {
    section: '2.2.1 Acid or base in a water solution', title: 'Acids and bases in water',
    steps: [
      { id: 'drywet', title: 'Dry and wet litmus in HCl gas', View: DryWetStep },
      { id: 'hydronium', title: 'Hydronium ions', View: HydroniumStep },
      { id: 'warning', title: 'Acid into water, never water into acid', View: WarningStep },
      { id: 'dilute', title: 'Dilution', View: DilutionStep },
    ],
    check: { question: 'Dry HCl gas does not change dry blue litmus because…', choices: [c('noh', 'H⁺ ions form only with water'), c('weak', 'HCl is a weak acid'), c('base', 'HCl gas is a base')], answer: 'noh', explanation: 'HCl + H₂O → H₃O⁺ + Cl⁻. Without water, no hydrogen ions form.' },
  },
  'importance-of-ph': {
    section: '2.3.1 Importance of pH in everyday life', title: 'pH in everyday life',
    steps: [
      { id: 'tooth', title: 'pH and tooth decay', View: ToothStep },
      { id: 'stomach', title: 'pH in the digestive system', View: AntacidStep },
      { id: 'sting', title: 'Stings and their remedy', View: StingStep },
      { id: 'soil', title: 'pH of soil', View: SoilStep },
    ],
    check: { question: 'Tooth decay starts when the pH of the mouth is lower than…', choices: [c('7', '7.0'), c('5.5', '5.5'), c('3', '3.0')], answer: '5.5', explanation: 'Tooth enamel is corroded when the mouth pH falls below 5.5.' },
  },
  'more-about-salts': {
    section: '2.4 More about salts', title: 'Salts',
    steps: [
      { id: 'seen', title: 'Salts we have made', View: SaltsSeenStep },
      { id: 'build', title: 'Build a salt', View: BuildSaltStep },
      { id: 'radicals', title: 'Where each part comes from', View: RadicalStep },
    ],
    check: { question: 'Which acid and base give potassium sulphate?', choices: [c('a', 'H₂SO₄ and KOH'), c('b', 'HCl and KOH'), c('c', 'H₂SO₄ and NaOH')], answer: 'a', explanation: 'Sulphate comes from sulphuric acid and potassium from potassium hydroxide.' },
  },
  'family-of-salts': {
    section: '2.4.1 Family of salts', title: 'Family of salts',
    steps: [
      { id: 'formulae', title: 'Write the formulae', View: FormulaeStep },
      { id: 'sort', title: 'Sort salts into families', View: FamilySortStep },
      { id: 'count', title: 'Count the families', View: FamilyCountStep },
    ],
    check: { question: 'NaCl and Na₂SO₄ belong to the family of…', choices: [c('sodium', 'sodium salts'), c('chloride', 'chloride salts'), c('sulphate', 'sulphate salts')], answer: 'sodium', explanation: 'Both have the same positive radical, Na⁺, so they are sodium salts.' },
  },
  'chemicals-from-common-salt': {
    section: '2.4.3 Chemicals from common salt', title: 'Chemicals from common salt',
    steps: [
      { id: 'rock', title: 'Rock salt', View: RockSaltStep },
      { id: 'chloralkali', title: 'The chlor-alkali process', View: ChlorAlkaliStep },
      { id: 'products', title: 'Products made from salt', View: ProductsStep },
      { id: 'heat', title: 'Heating baking soda', View: HeatSodaStep },
    ],
    check: { question: 'In the electrolysis of brine, which gas is given off at the anode?', choices: [c('cl2', 'Chlorine'), c('h2', 'Hydrogen'), c('o2', 'Oxygen')], answer: 'cl2', explanation: 'Chlorine gas forms at the anode, hydrogen at the cathode, and NaOH near the cathode.' },
  },
};

export default function AcidBaseLab({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['understanding-acid-base-properties'];
  return <div className="acb-lab">
    <LessonFrame section={lesson.section} title={lesson.title} steps={lesson.steps} />
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...lesson.check} />
  </div>;
}
