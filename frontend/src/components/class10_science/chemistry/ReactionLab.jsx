import React, { useState } from 'react';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Split, Picture, Arrow, Label, useTicker, useDrag } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import './ReactionLab.css';
import {
  ACTIVITY_SIGNS, BAG_GASES, BALANCE_EQUATIONS, PRECIPITATES, REACTION_SIGNS, REACTION_TYPES, REDOX_REACTIONS, RUST_TUBES, SPECIES,
  STATE_SYMBOLS, TYPE_REACTIONS, atomTally, balanceStatus, classifyReaction, displaces, electrolysisVolumes, energyKind,
  equationText, exchangeIons, isBalanced, rancidity, redoxRoles, rustFraction, saltFormula,
} from './reactionModel.js';
import credits from '../assets/reactions/credits.json';
import mgBurnSrc from '../assets/reactions/mg-burning.webp';
import mgoSrc from '../assets/reactions/mgo.webp';
import pbi2Src from '../assets/reactions/pbi2.webp';
import znAcidSrc from '../assets/reactions/zn-acid.webp';
import caoSrc from '../assets/reactions/cao.webp';
import lime1Src from '../assets/reactions/lime1.webp';
import lime2Src from '../assets/reactions/lime2.webp';
import lime3Src from '../assets/reactions/lime3.webp';
import feso4Src from '../assets/reactions/feso4.webp';
import fe2o3Src from '../assets/reactions/fe2o3.webp';
import no2Src from '../assets/reactions/no2.webp';
import electrolysisSrc from '../assets/reactions/electrolysis.webp';
import agclSrc from '../assets/reactions/agcl.webp';
import znPlateSrc from '../assets/reactions/zn-plate.webp';
import znAfterSrc from '../assets/reactions/zn-after.webp';
import cuso4Src from '../assets/reactions/cuso4.webp';
import baso4Src from '../assets/reactions/baso4.webp';
import copperSrc from '../assets/reactions/copper.webp';
import cuoSrc from '../assets/reactions/cuo.webp';
import rustNailSrc from '../assets/reactions/rust-nail.webp';
import rustShipSrc from '../assets/reactions/rust-ship.webp';
import patinaSrc from '../assets/reactions/patina.webp';
import silverSrc from '../assets/reactions/silver.webp';
import chipsSrc from '../assets/reactions/chips.webp';
import nailsSrc from '../assets/reactions/nails.webp';
import coalSrc from '../assets/reactions/coal.webp';

// NCERT Class 10 Science, Chapter 1 "Chemical Reactions and Equations", rebuilt as realistic
// step-by-step lessons on real photos (Activities 1.1-1.11). Overlays are in each photo's pixel units.

const IMG = {
  mgBurn: { src: mgBurnSrc, w: 1000, h: 666, spots: [
    { id: 'mg', label: 'the ribbon', x: 150, y: 300, w: 230, h: 110 },
    { id: 'o2', label: 'the air', x: 620, y: 60, w: 330, h: 110 },
    { id: 'mgo', label: 'the white powder', x: 390, y: 505, w: 300, h: 90 },
  ] },
  mgo: { src: mgoSrc, w: 637, h: 616 },
  pbi2: { src: pbi2Src, w: 1000, h: 1234 },
  znAcid: { src: znAcidSrc, w: 560, h: 740, bubbles: { x: 430, y: 650, spread: 50, rise: 330, n: 14, r: 7, speed: 0.4, tilt: -0.42 } },
  cao: { src: caoSrc, w: 960, h: 926 },
  lime1: { src: lime1Src, w: 800, h: 474 },
  lime2: { src: lime2Src, w: 800, h: 474 },
  lime3: { src: lime3Src, w: 800, h: 474 },
  feso4: { src: feso4Src, w: 1000, h: 750 },
  fe2o3: { src: fe2o3Src, w: 1000, h: 750 },
  no2: { src: no2Src, w: 960, h: 1308, mouth: { x: 478, y: 660 } },
  electrolysis: { src: electrolysisSrc, w: 400, h: 510, tubes: [
    { id: 'h2', side: 'Left', x: 122, w: 40, top: 232, bottom: 505 },
    { id: 'o2', side: 'Right', x: 284, w: 40, top: 232, bottom: 505 },
  ] },
  agcl: { src: agclSrc, w: 612, h: 612, panels: [{ x: 5, w: 147 }, { x: 158, w: 145 }, { x: 309, w: 145 }, { x: 460, w: 147 }] },
  znPlate: { src: znPlateSrc, w: 1000, h: 750, parts: [
    { id: 'plate', label: 'Zinc plate', x: 300, y: 90, w: 460, h: 540, ring: { cx: 540, cy: 360, rx: 270, ry: 300 }, text: 'The zinc plate is covered with a dark brown-black coat of copper metal. Zinc has pushed copper out of the solution.' },
    { id: 'solution', label: 'Copper sulphate solution', x: 790, y: 190, w: 200, h: 440, ring: { cx: 890, cy: 410, rx: 110, ry: 240 }, text: 'Blue copper sulphate solution. As zinc displaces copper, colourless zinc sulphate forms and the blue colour fades.' },
  ] },
  znAfter: { src: znAfterSrc, w: 1000, h: 750, beaker: { cx: 470, cy: 375, r: 178 } },
  cuso4: { src: cuso4Src, w: 1000, h: 1500 },
  baso4: { src: baso4Src, w: 1000, h: 750, tubes: [{ x: 175, cy: 420, rx: 140, ry: 240 }, { x: 497, cy: 420, rx: 140, ry: 240 }, { x: 820, cy: 420, rx: 140, ry: 240 }] },
  copper: { src: copperSrc, w: 500, h: 668 },
  cuo: { src: cuoSrc, w: 500, h: 668 },
  rustNail: { src: rustNailSrc, w: 960, h: 694 },
  rustShip: { src: rustShipSrc, w: 960, h: 628, spots: [
    { id: 'bow', x: 60, y: 255, w: 190, h: 100 },
    { id: 'hull', x: 300, y: 285, w: 250, h: 75 },
    { id: 'frame', x: 60, y: 135, w: 340, h: 110 },
    { id: 'wreck', x: 640, y: 165, w: 200, h: 175 },
    { id: 'tank', x: 690, y: 535, w: 150, h: 60 },
  ] },
  patina: { src: patinaSrc, w: 520, h: 640 },
  silver: { src: silverSrc, w: 960, h: 614 },
  chips: { src: chipsSrc, w: 960, h: 720 },
  nails: { src: nailsSrc, w: 480, h: 300 },
  coal: { src: coalSrc, w: 960, h: 840 },
};
// Aliases used by the lessons.
IMG.quicklime = IMG.cao; IMG.slaked = IMG.lime3; IMG.feso4 = IMG.feso4;

/* ---------------- Shared pieces for these lessons ---------------- */

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const fm = (f) => f.replace(/\d/g, (d) => SUB[d]);

// A real photo; `fade` is a second photo cross-faded on top with opacity `t` (cropped to fill).
function Photo({ img, fade, t = 0, fades = [], children, ...rest }) {
  const layers = fade ? [{ img: fade, t }, ...fades] : fades;
  return <Picture src={img.src} w={img.w} h={img.h} {...rest}>
    {layers.map((f, i) => f.t > 0 && <image key={i} href={f.img.src} x="0" y="0" width={img.w} height={img.h} preserveAspectRatio="xMidYMid slice" opacity={Math.min(1, f.t)} pointerEvents="none" />)}
    {children}
  </Picture>;
}

// Text drawn on a photo, in image units, with a white halo.
function T({ x, y, children, size = 30, anchor = 'middle', tone = 'dark', fill }) {
  return <text x={x} y={y} textAnchor={anchor} className={`rl-svgtext ${tone}`} style={{ fontSize: size, strokeWidth: size / 5, fill }} pointerEvents="none">{children}</text>;
}

// Pill label on a photo.
function Tag({ x, y, children, size = 28, fill = '#1f2a37', color = '#fff' }) {
  const w = String(children).length * size * 0.56 + size;
  return <g pointerEvents="none">
    <rect x={x - w / 2} y={y - size * 0.85} width={w} height={size * 1.5} rx={size * 0.35} fill={fill} opacity="0.92" />
    <text x={x} y={y + size * 0.12} textAnchor="middle" style={{ font: `700 ${size}px Inter, system-ui, sans-serif`, fill: color }}>{children}</text>
  </g>;
}

// Bubbles rising from a source, driven by a ticker time t (seconds).
function Bubbles({ t, x, y, spread = 40, rise = 200, n = 12, r = 7, speed = 0.35, tilt = 0, color = '#ffffff', stroke = '#5b7d99' }) {
  return <g pointerEvents="none">{Array.from({ length: n }, (_, i) => {
    const p = (t * speed + i / n) % 1;
    const dx = Math.sin(i * 2.3 + p * 6) * spread * 0.5 + ((i * 37) % spread) - spread / 2;
    return <circle key={i} cx={x + dx + tilt * p * rise} cy={y - p * rise} r={r * (0.7 + 0.5 * ((i * 13) % 5) / 5)} fill={color} fillOpacity={0.55} stroke={stroke} strokeWidth={r / 3} opacity={p < 0.9 ? 1 : (1 - p) * 10} />;
  })}</g>;
}

// Drifting fumes (brown NO2, white smoke) from a point.
function Fumes({ t, x, y, color = '#9b4a1d', n = 10, rise = 260, spread = 120, size = 40, amount = 1 }) {
  if (amount <= 0) return null;
  return <g pointerEvents="none">{Array.from({ length: n }, (_, i) => {
    const p = (t * 0.18 + i / n) % 1;
    return <circle key={i} cx={x + Math.sin(i * 1.7 + p * 3) * spread * p} cy={y - p * rise} r={size * (0.5 + p)} fill={color} opacity={amount * 0.45 * (1 - p)} />;
  })}</g>;
}

// Vertical meter (thermometer, gas level) on a photo.
function Meter({ x, y, h, w = 26, value, color = '#d0342c', label }) {
  return <g pointerEvents="none">
    <rect x={x} y={y} width={w} height={h} rx={w / 2} className="rl-meter-track" />
    <rect x={x + 5} y={y + 5 + (h - 10) * (1 - value)} width={w - 10} height={(h - 10) * value} rx={(w - 10) / 2} fill={color} />
    {label && <T x={x + w / 2} y={y + h + 34} size={26}>{label}</T>}
  </g>;
}

// Predict-then-reveal or "which one?" buttons. `answer` may be one value or a list.
function Choice({ options, answer, picked, onPick, label = 'Choose an answer', lockOnRight = true }) {
  const ok = (v) => (Array.isArray(answer) ? answer.includes(v) : v === answer);
  const done = lockOnRight && picked != null && ok(picked);
  return <div className="rl-choices" role="group" aria-label={label}>
    {options.map((o) => <button key={o.value} type="button" disabled={done && o.value !== picked}
      className={`rl-choice ${picked === o.value ? (ok(o.value) ? 'right' : 'wrong') : ''}`} aria-pressed={picked === o.value} onClick={() => onPick(o.value)}>{o.label}</button>)}
  </div>;
}

// Drag labels onto spots on a photo. Click a label, then click a spot, also works (keyboard too).
// items: [{ id, text }]; spots: [{ id, x, y, w, h, accepts? }]; placed: { spotId: itemId }.
function DropLabels({ img, items, spots, placed, onPlace, onMiss, children, maxHeight, homeY, size = 30 }) {
  const [held, setHeld] = useState(null);
  const [picked, setPicked] = useState(null);
  const used = Object.values(placed);
  const free = items.filter((it) => !used.includes(it.id));
  const gap = img.w / (free.length + 1);
  const home = (id) => items.find((i) => i.id === id).home || ({ x: gap * (free.findIndex((f) => f.id === id) + 1), y: homeY ?? img.h - size * 1.4 });
  const fits = (spot, id) => (spot.accepts || [spot.id]).includes(id);
  const dropOn = (spot, id) => { if (!spot || placed[spot.id]) return; if (fits(spot, id)) onPlace(spot.id, id); else onMiss?.(id, spot.id); };
  const at = (p) => spots.find((s) => p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h);
  const tapSpot = (spotId) => { if (!picked) return; dropOn(spots.find((x) => x.id === spotId), picked); setPicked(null); };
  return <Photo img={img} maxHeight={maxHeight} parts={picked ? spots.filter((s) => !placed[s.id]).map((s) => ({ ...s, label: `Put ${items.find((i) => i.id === picked)?.text} on ${s.label || 'this spot'}` })) : []} onPart={tapSpot}>
    {children}
    {spots.map((s) => <rect key={s.id} x={s.x} y={s.y} width={s.w} height={s.h} rx="14" className={`rl-drop ${placed[s.id] ? 'ok' : ''}`} pointerEvents="none" fillOpacity={placed[s.id] ? 0.92 : picked ? 0.35 : 0.1} />)}
    {spots.filter((s) => placed[s.id]).map((s) => <T key={s.id} x={s.x + s.w / 2} y={s.y + s.h / 2 + size * 0.35} size={size}>{items.find((i) => i.id === placed[s.id])?.text}</T>)}
    {free.map((it) => <DragChip key={it.id} item={it} size={size} pos={held?.id === it.id ? held : home(it.id)} picked={picked === it.id}
      onPick={() => setPicked(picked === it.id ? null : it.id)}
      onMove={(p) => setHeld({ id: it.id, ...p })}
      onDrop={(p, dist) => { setHeld(null); if (dist < 8) setPicked(picked === it.id ? null : it.id); else { dropOn(at(p), it.id); setPicked(null); } }} />)}
  </Photo>;
}

function DragChip({ item, pos, size, picked, onPick, onMove, onDrop }) {
  const { dragProps } = useDrag({ onMove, onEnd: onDrop });
  const w = item.text.length * size * 0.58 + size * 1.2;
  return <g className="rl-drag" transform={`translate(${pos.x} ${pos.y})`} role="button" tabIndex={0} aria-label={`Label ${item.text}`} aria-pressed={picked}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(); } }} {...dragProps}>
    <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.7} rx={size * 0.4} fill={picked ? '#287fd1' : '#1f2a37'} stroke="#fff" strokeWidth="3" />
    <text y={size * 0.2} textAnchor="middle" style={{ font: `700 ${size}px Inter, system-ui, sans-serif`, fill: '#fff' }}>{item.text}</text>
  </g>;
}

// HTML drag for coefficient tiles: drag a tile onto a slot, or tap a tile then tap a slot.
function useTileDrag(onDrop) {
  const [ghost, setGhost] = useState(null);
  const start = (value) => (e) => {
    if (e.button > 0) return;
    const sx = e.clientX; const sy = e.clientY; let moved = false;
    const move = (ev) => { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) moved = true; if (moved) setGhost({ value, x: ev.clientX, y: ev.clientY }); };
    const up = (ev) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      setGhost(null);
      if (!moved) return;
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-slot]');
      if (el) onDrop(Number(el.dataset.slot), value);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  return { ghost, start };
}

// Equation with coefficient slots and a tray of number tiles.
function Balancer({ eq, coeffs, setCoeffs, showStates = false, locked = [], max = 4 }) {
  const [picked, setPicked] = useState(null);
  const set = (i, v) => { if (locked.includes(i)) return; const c = [...coeffs]; c[i] = v; setCoeffs(c); };
  const { ghost, start } = useTileDrag(set);
  const species = [...eq.reactants, ...eq.products];
  const tapSlot = (i) => { if (picked != null) { set(i, picked); setPicked(null); } else set(i, coeffs[i] >= max ? 1 : coeffs[i] + 1); };
  return <>
    <div className="rl-eq" aria-label="Equation">
      {species.map((key, i) => <React.Fragment key={i}>
        {i > 0 && <span className="rl-op">{i === eq.reactants.length ? '→' : '+'}</span>}
        <span className="rl-term">
          <button type="button" data-slot={i} className={`rl-slot-box ${coeffs[i] > 1 ? 'filled' : ''} ${picked != null ? 'hot' : ''}`} disabled={locked.includes(i)}
            aria-label={`Number in front of ${SPECIES[key].formula}: ${coeffs[i]}. Tap to change.`} onClick={() => tapSlot(i)}>{coeffs[i] > 1 ? coeffs[i] : ''}</button>
          <span className="rl-formula">{fm(SPECIES[key].formula)}</span>
          {showStates && <span className="rl-state">({eq.states[i]})</span>}
        </span>
      </React.Fragment>)}
    </div>
    <div className="rl-tray" aria-label="Number tiles">
      <span className="rl-tray-label">Drag a number in front of a formula:</span>
      {Array.from({ length: max }, (_, k) => k + 1).map((v) => <button key={v} type="button" className={`rl-tile ${picked === v ? 'picked' : ''}`} aria-pressed={picked === v}
        onPointerDown={start(v)} onClick={() => setPicked(picked === v ? null : v)}>{v}</button>)}
    </div>
    {ghost && <span className="rl-tile ghost" style={{ left: ghost.x, top: ghost.y }}>{ghost.value}</span>}
  </>;
}

// Atom counter: one row per element with dots for each side.
function AtomCounter({ tally }) {
  return <div className="rl-atoms" aria-label="Atom counter">
    <span className="rl-atoms-head">Atom</span><span className="rl-atoms-head" style={{ textAlign: 'right' }}>Reactants</span><span />
    <span /><span /><span className="rl-atoms-head">Products</span>
    {tally.map((r) => <React.Fragment key={r.element}>
      <span className="rl-atoms-el">{r.element}</span>
      <span className="rl-dots left">{Array.from({ length: r.lhs }, (_, i) => <i key={i} className="rl-dot" style={{ background: atomColor(r.element) }} />)}</span>
      <span className="rl-num">{r.lhs}</span>
      <span className={`rl-eqmark ${r.lhs === r.rhs ? 'ok' : 'no'}`}>{r.lhs === r.rhs ? '=' : '≠'}</span>
      <span className="rl-num">{r.rhs}</span>
      <span className="rl-dots right">{Array.from({ length: r.rhs }, (_, i) => <i key={i} className="rl-dot" style={{ background: atomColor(r.element) }} />)}</span>
    </React.Fragment>)}
  </div>;
}

const ATOM_COLOURS = { H: '#9aa5b1', O: '#d0342c', Mg: '#4f8a3a', Fe: '#a0602a', Zn: '#5f7487', S: '#d1a514', C: '#333', Cl: '#3d9a4c', Na: '#7a52b3', N: '#2f5fd0' };
const atomColor = (el) => ATOM_COLOURS[el] || '#8b95a3';

/* ---------------- Lessons ---------------- */

// Fraction helpers: overlay coordinates are written as fractions of the image size.
const X = (img, f) => img.w * f;
const Y = (img, f) => img.h * f;
const R = (img, fx, fy, fw, fh) => ({ x: img.w * fx, y: img.h * fy, w: img.w * fw, h: img.h * fh });

/* ===== 1.1 Chemical Equations ===== */

function BurnStep() {
  const [v, setV] = useState(0);
  const img = IMG.mgBurn; const t = Math.max(0, (v - 55) / 45);
  return <>
    <Prompt kicker="Observe">Activity 1.1: move the slider to burn a clean magnesium ribbon in air.</Prompt>
    <Photo img={img} fade={IMG.mgo} t={t} alt="A magnesium ribbon burns with a dazzling white flame and leaves white powder">
      {v > 5 && v < 70 && <circle cx={X(img, 0.44)} cy={Y(img, 0.68)} r={X(img, 0.05 + v / 900)} fill="#fff" opacity={0.25 * Math.min(1, v / 30) * (1 - t)} pointerEvents="none" />}
      {t > 0.6 && <Tag x={X(img, 0.5)} y={Y(img, 0.12)} size={34}>White powder: magnesium oxide</Tag>}
    </Photo>
    <Slider label="Burning" value={v} min={0} max={100} onChange={setV} left="Ribbon lit" right="Ash collected" />
    <Caption term={t > 0.6 ? 'A new substance' : 'Dazzling white flame'}>{t > 0.6 ? 'The shiny ribbon has changed into a white powder, magnesium oxide. It formed from magnesium and the oxygen in air.' : 'Magnesium burns with a dazzling white flame. Do not look straight at it.'}</Caption>
  </>;
}

const SIGN_ACTS = {
  'act-1.1': { label: 'Activity 1.1', img: 'mgBurn', text: 'Burning magnesium ribbon' },
  'act-1.2': { label: 'Activity 1.2', img: 'pbi2', text: 'Lead nitrate + potassium iodide' },
  'act-1.3': { label: 'Activity 1.3', img: 'znAcid', text: 'Zinc + dilute sulphuric acid' },
};
const SIGN_TEXT = {
  colour: 'The colour changes.', state: 'A solid forms from liquids, or a solid ribbon becomes powder.',
  gas: 'Bubbles of hydrogen gas rise from the zinc.', temperature: 'Heat is given out, so the temperature rises.',
};

function SignsStep() {
  const [act, setAct] = useState('act-1.1');
  const [picked, setPicked] = useState({});
  const a = SIGN_ACTS[act]; const img = IMG[a.img]; const p = picked[act];
  const right = p && ACTIVITY_SIGNS[act].includes(p);
  const tick = useTicker(act === 'act-1.3');
  return <>
    <Prompt kicker="Think">Pick an activity. Which sign tells you that a chemical reaction happened?</Prompt>
    <Segments value={act} onChange={setAct} options={Object.entries(SIGN_ACTS).map(([value, o]) => ({ value, label: o.label }))} label="Activity" />
    <Photo img={img} alt={a.text}>
      {act === 'act-1.3' && <Bubbles t={tick} {...IMG.znAcid.bubbles} />}
    </Photo>
    <Choice options={Object.entries(REACTION_SIGNS).map(([value, label]) => ({ value, label }))} answer={ACTIVITY_SIGNS[act]} picked={p} onPick={(v) => setPicked({ ...picked, [act]: v })} label="Sign of a reaction" />
    {!p ? <Caption term={a.text}>Look for a change in state, colour, temperature, or a gas.</Caption>
      : right ? <Caption term={REACTION_SIGNS[p]}>{SIGN_TEXT[p]} Other signs here: {ACTIVITY_SIGNS[act].filter((s) => s !== p).map((s) => REACTION_SIGNS[s].toLowerCase()).join(', ') || 'none'}.</Caption>
      : <Caption tone="warn" term="Look again">This activity does not show a {REACTION_SIGNS[p].toLowerCase()}. Try another sign.</Caption>}
  </>;
}

function ReactantStep() {
  const img = IMG.mgBurn;
  const [placed, setPlaced] = useState({});
  const [miss, setMiss] = useState(null);
  const items = [{ id: 'mg', text: 'Magnesium' }, { id: 'o2', text: 'Oxygen' }, { id: 'mgo', text: 'Magnesium oxide' }];
  const spots = img.spots;
  const done = Object.keys(placed).length === 3;
  return <>
    <Prompt kicker="Try">Drag each name onto the photo. Which are the <b>reactants</b> and which is the <b>product</b>?</Prompt>
    <DropLabels img={img} items={items} spots={spots} placed={placed} size={28}
      onPlace={(spot, id) => { setPlaced({ ...placed, [spot]: id }); setMiss(null); }} onMiss={(id) => setMiss(id)} />
    {done ? <Caption term="Magnesium + Oxygen → Magnesium oxide">Magnesium and oxygen are the reactants. Magnesium oxide is the product. This is a word-equation.</Caption>
      : miss ? <Caption tone="warn" term="Not there">{items.find((i) => i.id === miss).text} belongs somewhere else on the photo.</Caption>
      : <Caption term="Reactants and products">Reactants are the substances that change. The new substance formed is the product. Tap a name, then tap a box, if you prefer.</Caption>}
  </>;
}

function WordEquationStep() {
  const img = IMG.mgo;
  const [placed, setPlaced] = useState({});
  const [miss, setMiss] = useState(false);
  const items = [
    { id: 'mg', text: 'Magnesium', home: { x: 130, y: 470 } },
    { id: 'o2', text: 'Oxygen', home: { x: 400, y: 470 } },
    { id: 'mgo', text: 'Magnesium oxide', home: { x: 318, y: 560 } },
  ];
  const W = img.w;
  const spots = [
    { id: 'r1', accepts: ['mg', 'o2'], label: 'first reactant', x: 10, y: 22, w: 170, h: 60 },
    { id: 'r2', accepts: ['mg', 'o2'], label: 'second reactant', x: 214, y: 22, w: 150, h: 60 },
    { id: 'p', accepts: ['mgo'], label: 'product', x: 404, y: 22, w: 226, h: 60 },
  ];
  const done = Object.keys(placed).length === 3;
  return <>
    <Prompt kicker="Try">Build the word-equation. Reactants go on the left of the arrow, the product on the right.</Prompt>
    <DropLabels img={img} items={items} spots={spots} placed={placed} size={22}
      onPlace={(spot, id) => { setPlaced({ ...placed, [spot]: id }); setMiss(false); }} onMiss={() => setMiss(true)}>
      <rect x="0" y="0" width={W} height="104" fill="#fff" opacity="0.92" pointerEvents="none" />
      <T x={197} y={62} size={30}>+</T>
      <T x={384} y={62} size={30}>→</T>
      <T x={180} y={100} size={18} fill="#5f6b76">Reactants (LHS)</T>
      <T x={517} y={100} size={18} fill="#5f6b76">Product (RHS)</T>
    </DropLabels>
    {done ? <Caption term="Magnesium + Oxygen → Magnesium oxide">The arrow points from the reactants to the product. This is a word-equation (NCERT Eq. 1.1).</Caption>
      : miss ? <Caption tone="warn" term="Check the side">The product is the new substance. It goes after the arrow.</Caption>
      : <Caption term="Left-hand side and right-hand side">Reactants are written on the left-hand side (LHS) with a plus sign. The product is on the right-hand side (RHS).</Caption>}
  </>;
}

/* ===== 1.1.1 Writing a Chemical Equation ===== */

const WORD_TO_FORMULA = [
  { id: 'mg', word: 'Magnesium', formula: 'Mg', note: 'Magnesium is an element. Its symbol is Mg.' },
  { id: 'o2', word: 'Oxygen', formula: 'O2', note: 'Oxygen in air exists as molecules of two atoms: O₂.' },
  { id: 'mgo', word: 'Magnesium oxide', formula: 'MgO', note: 'Magnesium oxide has one Mg and one O: MgO.' },
];

function FormulaStep() {
  const img = IMG.mgBurn;
  const [flipped, setFlipped] = useState([]);
  const [last, setLast] = useState(null);
  const parts = img.spots.map((s) => ({ ...s, label: `${WORD_TO_FORMULA.find((w) => w.id === s.id).word}: show formula` }));
  const tap = (id) => { setLast(id); if (!flipped.includes(id)) setFlipped([...flipped, id]); };
  const all = flipped.length === 3; const l = WORD_TO_FORMULA.find((w) => w.id === last);
  return <>
    <Prompt kicker="Try">Tap each name on the photo to change the word into a chemical formula.</Prompt>
    <Photo img={img} parts={parts} onPart={tap} activePart={last} alt="Burning magnesium; tap the names to show formulae">
      {img.spots.map((s) => { const w = WORD_TO_FORMULA.find((x) => x.id === s.id); const on = flipped.includes(s.id);
        return <Tag key={s.id} x={s.x + s.w / 2} y={s.y + s.h / 2 + 8} size={on ? 40 : 28} fill={on ? '#2f8a5b' : '#1f2a37'}>{on ? fm(w.formula) : w.word}</Tag>; })}
    </Photo>
    {all ? <Caption term="Mg + O₂ → MgO">Formulae make the equation short and show the atoms in each substance. This is a chemical equation.</Caption>
      : l ? <Caption term={`${l.word} = ${fm(l.formula)}`}>{l.note}</Caption>
      : <Caption term="Words → formulae">A chemical equation uses formulae instead of words.</Caption>}
  </>;
}

// Atoms drawn on the burning-magnesium photo as they are counted (image units).
const MG_COUNT = [
  { side: 'LHS', el: 'Mg', n: 1, from: 'Mg', at: [[265, 270]] },
  { side: 'LHS', el: 'O', n: 2, from: 'O₂', at: [[752, 115], [818, 115]] },
  { side: 'RHS', el: 'Mg', n: 1, from: 'MgO', at: [[508, 462]] },
  { side: 'RHS', el: 'O', n: 1, from: 'MgO', at: [[574, 462]] },
];

function CountAtomsStep() {
  const img = IMG.mgBurn;
  const [k, setK] = useState(0);
  const shown = MG_COUNT.slice(0, k);
  const spot = (id) => img.spots.find((s) => s.id === id);
  const pos = [spot('mg'), spot('o2'), spot('mgo'), spot('mgo')];
  return <>
    <Prompt kicker="Count">Count the atoms of each element on both sides of Mg + O₂ → MgO.</Prompt>
    <Photo img={img} alt="Burning magnesium with atoms counted on each side">
      {k >= 2 && <line x1={752} y1={115} x2={818} y2={115} stroke="#fff" strokeWidth="10" pointerEvents="none" />}
      {k >= 4 && <line x1={508} y1={462} x2={574} y2={462} stroke="#fff" strokeWidth="10" pointerEvents="none" />}
      {shown.flatMap((c, i) => c.at.map(([x, y], j) => <g key={`${i}-${j}`} pointerEvents="none">
        <circle cx={x} cy={y} r="31" fill={atomColor(c.el)} stroke="#fff" strokeWidth="5" />
        <text x={x} y={y + 10} textAnchor="middle" style={{ font: '700 28px Inter, system-ui, sans-serif', fill: '#fff' }}>{c.el}</text>
      </g>))}
      {k > 0 && <Tag x={250} y={600} size={26}>{`LHS: Mg + O₂`}</Tag>}
      {k > 2 && <Tag x={760} y={600} size={26}>{`RHS: MgO`}</Tag>}
    </Photo>
    <Row><Button onClick={() => setK(Math.min(MG_COUNT.length, k + 1))} disabled={k === MG_COUNT.length}>Count next</Button><Button ghost onClick={() => setK(0)}>Reset</Button><span className="rl-count">{k} of {MG_COUNT.length}</span></Row>
    <table className="rl-table"><thead><tr><th>Element</th><th>Atoms in reactants (LHS)</th><th>Atoms in products (RHS)</th></tr></thead><tbody>
      {['Mg', 'O'].map((el) => <tr key={el}><td>{el}</td><td>{shown.find((c) => c.side === 'LHS' && c.el === el)?.n ?? '–'}</td><td>{shown.find((c) => c.side === 'RHS' && c.el === el)?.n ?? '–'}</td></tr>)}
    </tbody></table>
    {k < MG_COUNT.length ? <Caption term={k ? `${shown[k - 1].el} in ${shown[k - 1].from}` : 'Count and compare'}>{k ? `${shown[k - 1].n} atom${shown[k - 1].n > 1 ? 's' : ''} of ${shown[k - 1].el} on the ${shown[k - 1].side}.` : 'Press Count next to count one formula at a time.'}</Caption>
      : <Caption tone="warn" term="Skeletal chemical equation">Oxygen: 2 atoms on the left, 1 on the right. The equation is not balanced, so it is a skeletal equation.</Caption>}
  </>;
}

const SKELETAL = {
  mg: { label: 'Mg + O₂ → MgO', img: 'mgBurn', eq: 'mg', coeffs: [1, 1, 1] },
  zn: { label: 'Zn + H₂SO₄ → ZnSO₄ + H₂', img: 'znAcid', eq: 'zn', coeffs: [1, 1, 1, 1] },
};

function SkeletalStep() {
  const [which, setWhich] = useState('zn');
  const [picked, setPicked] = useState({});
  const s = SKELETAL[which]; const eq = BALANCE_EQUATIONS.find((e) => e.id === s.eq);
  const balanced = isBalanced(eq, s.coeffs); const p = picked[which];
  const t = useTicker(which === 'zn');
  return <>
    <Prompt kicker="Predict">Is this equation balanced or skeletal? Decide, then check the atom counter.</Prompt>
    <Segments value={which} onChange={setWhich} options={Object.entries(SKELETAL).map(([value, o]) => ({ value, label: o.label }))} label="Equation" />
    <Photo img={IMG[s.img]} alt={s.label}>{which === 'zn' && <Bubbles t={t} {...IMG.znAcid.bubbles} />}</Photo>
    <Choice options={[{ value: 'yes', label: 'Balanced' }, { value: 'no', label: 'Skeletal (not balanced)' }]} answer={balanced ? 'yes' : 'no'} picked={p} onPick={(v) => setPicked({ ...picked, [which]: v })} />
    {p && <AtomCounter tally={atomTally(eq, s.coeffs)} />}
    {!p ? <Caption term={s.label}>Count each element on both sides before you decide.</Caption>
      : (p === 'yes') === balanced ? <Caption term={balanced ? 'Balanced' : 'Skeletal'}>{balanced ? 'Every element has the same number of atoms on both sides (NCERT Eq. 1.3).' : 'Oxygen does not match, so Mg + O₂ → MgO is a skeletal chemical equation.'}</Caption>
      : <Caption tone="warn" term="Check the counter">{balanced ? 'Look: Zn, H, S and O are all equal on both sides.' : 'Look at oxygen: 2 on the left but 1 on the right.'}</Caption>}
  </>;
}

/* ===== 1.1.2 Balanced Chemical Equations ===== */

const ZN_ROWS = ['Zn', 'H', 'S', 'O'];
function ConserveStep() {
  const img = IMG.znAcid; const eq = BALANCE_EQUATIONS.find((e) => e.id === 'zn');
  const [k, setK] = useState(0); const t = useTicker(true);
  const rows = atomTally(eq, [1, 1, 1, 1]);
  return <>
    <Prompt kicker="Count">Mass is neither created nor destroyed. Count each element in Zn + H₂SO₄ → ZnSO₄ + H₂.</Prompt>
    <Photo img={img} alt="Zinc granules in dilute sulphuric acid giving hydrogen bubbles"><Bubbles t={t} {...img.bubbles} /></Photo>
    <Row><Button onClick={() => setK(Math.min(4, k + 1))} disabled={k === 4}>Count next element</Button><Button ghost onClick={() => setK(0)}>Reset</Button></Row>
    <table className="rl-table"><thead><tr><th>Element</th><th>Atoms in reactants (LHS)</th><th>Atoms in products (RHS)</th></tr></thead><tbody>
      {ZN_ROWS.slice(0, k).map((el, i) => { const r = rows.find((x) => x.element === el); return <tr key={el} className={i === k - 1 ? 'rl-new' : ''}><td>{el}</td><td>{r.lhs}</td><td>{r.rhs}</td></tr>; })}
    </tbody></table>
    {k === 4 ? <Caption term="Balanced chemical equation">Every element has the same number of atoms on both sides. The total mass of reactants equals the total mass of products.</Caption>
      : <Caption term="Law of conservation of mass">The number of atoms of each element stays the same before and after a reaction.</Caption>}
  </>;
}

function feHint(c) {
  const tally = atomTally(BALANCE_EQUATIONS.find((e) => e.id === 'fe'), c);
  const row = (el) => tally.find((r) => r.element === el);
  if (row('O').lhs !== row('O').rhs) return ['Step III: oxygen', 'Fe₃O₄ has the most atoms. It has 4 O; H₂O has 1. Put 4 in front of H₂O. Do not change H₂O into H₂O₄.'];
  if (row('H').lhs !== row('H').rhs) return ['Step IV: hydrogen', `There are ${row('H').lhs} H atoms on the left. How many H₂ molecules give the same number?`];
  if (row('Fe').lhs !== row('Fe').rhs) return ['Step V: iron', 'Fe₃O₄ has 3 Fe atoms. Put a number in front of Fe.'];
  return null;
}

function BalanceFeStep() {
  const eq = BALANCE_EQUATIONS.find((e) => e.id === 'fe');
  const [c, setC] = useState([1, 1, 1, 1]);
  const status = balanceStatus(eq, c); const hint = feHint(c);
  return <>
    <Prompt kicker="Try">Balance Fe + H₂O → Fe₃O₄ + H₂ by the hit-and-trial method. Change only the numbers in front.</Prompt>
    <Photo img={IMG.nails} alt="Iron nails" maxHeight={300}>
      <Tag x={X(IMG.nails, 0.5)} y={Y(IMG.nails, 0.9)} size={32}>Iron (Fe)</Tag>
    </Photo>
    <Balancer eq={eq} coeffs={c} setCoeffs={setC} max={4} />
    <AtomCounter tally={atomTally(eq, c)} />
    {status === 'balanced' ? <Caption term="3Fe + 4H₂O → Fe₃O₄ + 4H₂">Each element now has equal atoms on both sides: Fe 3, H 8, O 4.</Caption>
      : status === 'not-simplest' ? <Caption tone="warn" term="Balanced, but not simplest">Use the smallest whole numbers.</Caption>
      : <Caption tone="warn" term={hint[0]}>{hint[1]}</Caption>}
  </>;
}

function BalanceMgStep() {
  const eq = BALANCE_EQUATIONS.find((e) => e.id === 'mg');
  const [c, setC] = useState([1, 1, 1]);
  const status = balanceStatus(eq, c); const tally = atomTally(eq, c);
  const o = tally.find((r) => r.element === 'O'); const mg = tally.find((r) => r.element === 'Mg');
  return <>
    <Prompt kicker="Try">Now balance the burning of magnesium, Eq. 1.2.</Prompt>
    <Photo img={IMG.mgBurn} alt="Magnesium ribbon burning" maxHeight={300} />
    <Balancer eq={eq} coeffs={c} setCoeffs={setC} max={4} />
    <AtomCounter tally={tally} />
    {status === 'balanced' ? <Caption term="2Mg + O₂ → 2MgO">Two Mg and two O atoms on each side. Mass is conserved.</Caption>
      : status === 'not-simplest' ? <Caption tone="warn" term="Balanced, but not simplest">Divide all the numbers by the same factor to get the smallest set.</Caption>
      : <Caption tone="warn" term={o.lhs !== o.rhs ? 'Balance oxygen' : 'Balance magnesium'}>{o.lhs !== o.rhs ? `Oxygen: ${o.lhs} on the left, ${o.rhs} on the right. Put a number in front of MgO.` : `Magnesium: ${mg.lhs} on the left, ${mg.rhs} on the right.`}</Caption>}
  </>;
}

const FE_STATES = [
  { i: 0, formula: 'Fe', answer: 's', why: 'Iron is a solid.' },
  { i: 1, formula: 'H₂O', answer: 'g', why: 'Water is used as steam, so it is a gas: H₂O(g).' },
  { i: 2, formula: 'Fe₃O₄', answer: 's', why: 'Iron oxide is a solid.' },
  { i: 3, formula: 'H₂', answer: 'g', why: 'Hydrogen is a gas.' },
];
const COEF = [3, 4, 1, 4];

function StatesStep() {
  const [sel, setSel] = useState(0);
  const [got, setGot] = useState({});
  const [miss, setMiss] = useState(null);
  const s = FE_STATES[sel];
  const pick = (v) => { if (v === s.answer) { setGot({ ...got, [sel]: v }); setMiss(null); if (sel < 3) setSel(sel + 1); } else setMiss(v); };
  const done = Object.keys(got).length === 4;
  return <>
    <Prompt kicker="Try">Step VII: add the physical state to each formula. Pick a formula, then its state.</Prompt>
    <Photo img={IMG.nails} alt="Iron nails" maxHeight={260} />
    <div className="rl-eq" aria-label="Equation with state symbols">
      {FE_STATES.map((f, k) => <React.Fragment key={k}>
        {k > 0 && <span className="rl-op">{k === 2 ? '→' : '+'}</span>}
        <button type="button" className={`rl-slot-box ${got[k] ? 'filled' : ''} ${sel === k ? 'hot' : ''}`} style={{ padding: '0 8px', width: 'auto' }} onClick={() => { setSel(k); setMiss(null); }} aria-pressed={sel === k}>
          {COEF[k] > 1 ? COEF[k] : ''}{f.formula}{got[k] && <span className="rl-state">({got[k]})</span>}
        </button>
      </React.Fragment>)}
    </div>
    <Choice options={Object.entries(STATE_SYMBOLS).map(([value, name]) => ({ value, label: `(${value}) ${name}` }))} answer={s.answer} picked={got[sel] || miss} onPick={pick} lockOnRight={false} label={`State of ${s.formula}`} />
    {done ? <Caption term="3Fe(s) + 4H₂O(g) → Fe₃O₄(s) + 4H₂(g)">State symbols make the equation more informative (NCERT Eq. 1.10).</Caption>
      : miss ? <Caption tone="warn" term="Not quite">{s.formula} is not ({miss}) here. Think about how it is used in the reaction.</Caption>
      : got[sel - 1] ? <Caption term={`${FE_STATES[sel - 1].formula}(${FE_STATES[sel - 1].answer})`}>{FE_STATES[sel - 1].why}</Caption>
      : <Caption term="(s) (l) (g) (aq)">Solid, liquid, gas and aqueous. Aqueous means dissolved in water.</Caption>}
  </>;
}

/* ===== 1.2 Types of Chemical Reactions ===== */

const TYPE_INFO = {
  Combination: { img: 'lime2', pattern: 'A + B → AB', reaction: 'cao', text: 'Two or more substances combine to form a single product.' },
  Decomposition: { img: 'feso4', pattern: 'AB → A + B', reaction: 'feso4', text: 'A single reactant breaks down into simpler products.' },
  Displacement: { img: 'znPlate', pattern: 'A + BC → AC + B', reaction: 'zncuso4', text: 'A more reactive element pushes out a less reactive one from its compound.' },
  'Double displacement': { img: 'baso4', pattern: 'AB + CD → AD + CB', reaction: 'bacl2', text: 'Two compounds exchange their ions.' },
};

function TypesExploreStep() {
  const [type, setType] = useState('Combination');
  const info = TYPE_INFO[type]; const img = IMG[info.img];
  const r = TYPE_REACTIONS.find((x) => x.id === info.reaction);
  return <>
    <Prompt kicker="Explore">In every reaction, bonds break and new bonds form. Tap a type of reaction.</Prompt>
    <Segments value={type} onChange={setType} options={REACTION_TYPES.map((value) => ({ value, label: value }))} label="Type of reaction" />
    <Photo img={img} alt={`${type} reaction`}>
      <Tag x={X(img, 0.5)} y={Y(img, 0.1)} size={Math.max(30, img.w / 26)}>{info.pattern}</Tag>
    </Photo>
    <Caption term={`${type}: ${equationText(r)}`}>{info.text}</Caption>
  </>;
}

const SORT_ITEMS = [
  { reaction: 'mg', img: 'mgBurn', text: 'Magnesium burns in air' },
  { reaction: 'agcl', img: 'agcl', text: 'Silver chloride in sunlight' },
  { reaction: 'pbi2', img: 'pbi2', text: 'Lead nitrate + potassium iodide' },
  { reaction: 'zncuso4', img: 'znPlate', text: 'Zinc in copper sulphate solution' },
  { reaction: 'water', img: 'electrolysis', text: 'Electrolysis of water' },
];

function TypesSortStep() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState({});
  const item = SORT_ITEMS[i]; const r = TYPE_REACTIONS.find((x) => x.id === item.reaction);
  const answer = classifyReaction(r); const p = picked[i];
  const score = Object.entries(picked).filter(([k, v]) => v === classifyReaction(TYPE_REACTIONS.find((x) => x.id === SORT_ITEMS[k].reaction))).length;
  return <>
    <Prompt kicker="Try">Read the equation under the photo. Which type of reaction is it?</Prompt>
    <Photo img={IMG[item.img]} alt={item.text}>
      <rect x="0" y={Y(IMG[item.img], 0.84)} width={IMG[item.img].w} height={Y(IMG[item.img], 0.16)} fill="#fff" opacity="0.9" pointerEvents="none" />
      <T x={X(IMG[item.img], 0.5)} y={Y(IMG[item.img], 0.94)} size={Math.max(26, IMG[item.img].w / 26)}>{equationText(r)}</T>
    </Photo>
    <Choice options={REACTION_TYPES.map((value) => ({ value, label: value }))} answer={answer} picked={p} onPick={(v) => setPicked({ ...picked, [i]: v })} label="Type of reaction" />
    <Row><Button ghost disabled={i === 0} onClick={() => setI(i - 1)}>Previous</Button><Button disabled={i === SORT_ITEMS.length - 1 || p !== answer} onClick={() => setI(i + 1)}>Next reaction</Button><span className="rl-count">Reaction {i + 1} of {SORT_ITEMS.length} · {score} correct</span></Row>
    {!p ? <Caption term={item.text}>Count the reactants and products. Is any element on its own?</Caption>
      : p === answer ? <Caption term={answer}>{TYPE_INFO[answer].text}</Caption>
      : <Caption tone="warn" term="Look at the equation">{r.reactants.length} reactant{r.reactants.length > 1 ? 's' : ''} and {r.products.length} product{r.products.length > 1 ? 's' : ''}. Try again.</Caption>}
  </>;
}

const ENERGY_ITEMS = {
  cao: { label: 'Quick lime + water', img: 'lime2' },
  agcl: { label: 'AgCl in sunlight', img: 'agcl' },
  water: { label: 'Electrolysis', img: 'electrolysis' },
  coal: { label: 'Burning coal', img: 'coal' },
};

function EnergyStep() {
  const [id, setId] = useState('cao');
  const [picked, setPicked] = useState({});
  const r = TYPE_REACTIONS.find((x) => x.id === id); const kind = energyKind(r); const img = IMG[ENERGY_ITEMS[id].img]; const p = picked[id];
  return <>
    <Prompt kicker="Predict">Is heat given out or is energy taken in? Decide for each reaction.</Prompt>
    <Segments value={id} onChange={setId} options={Object.entries(ENERGY_ITEMS).map(([value, o]) => ({ value, label: o.label }))} label="Reaction" />
    <Photo img={img} alt={ENERGY_ITEMS[id].label}>
      {p === kind && <Meter x={img.w - 70} y={img.h * 0.15} h={img.h * 0.6} w={34} value={kind === 'exothermic' ? 0.85 : 0.25} color={kind === 'exothermic' ? '#d0342c' : '#287fd1'} />}
    </Photo>
    <Choice options={[{ value: 'exothermic', label: 'Heat given out (exothermic)' }, { value: 'endothermic', label: 'Energy taken in (endothermic)' }]} answer={kind} picked={p} onPick={(v) => setPicked({ ...picked, [id]: v })} />
    {!p ? <Caption term={equationText(r)}>Combination reactions often give out heat. Decomposition needs heat, light or electricity.</Caption>
      : p === kind ? <Caption term={kind === 'exothermic' ? 'Exothermic' : `Endothermic: ${r.energy} absorbed`}>{kind === 'exothermic' ? 'Heat is released as the products form.' : `The reactant breaks down only while ${r.energy} is supplied.`}</Caption>
      : <Caption tone="warn" term="Think again">{r.type === 'Combination' ? 'This is a combination reaction. Does the mixture get warm?' : 'This reaction needs a supply of energy to keep going.'}</Caption>}
  </>;
}

/* ===== 1.2.1 Combination Reaction ===== */

function QuicklimeStep() {
  const [v, setV] = useState(0);
  const img = IMG.lime1; const tick = useTicker(v > 10);
  const temp = 28 + 52 * Math.min(1, v / 60);
  return <>
    <Prompt kicker="Try">Activity 1.4: pour water slowly onto a lump of quick lime. Watch the lump and the thermometer.</Prompt>
    <Photo img={img} fades={[{ img: IMG.lime2, t: Math.min(1, v / 50) }, { img: IMG.lime3, t: Math.max(0, (v - 50) / 50) }]} alt="Water poured on a lump of quick lime: it steams, cracks and crumbles into slaked lime">
      <Fumes t={tick} x={X(img, 0.5)} y={Y(img, 0.5)} color="#ffffff" amount={v > 10 ? Math.min(0.9, v / 60) : 0} rise={Y(img, 0.45)} spread={X(img, 0.08)} size={X(img, 0.035)} />
      <Meter x={img.w - 62} y={img.h * 0.1} h={img.h * 0.62} w={30} value={(temp - 20) / 70} />
      <T x={img.w - 47} y={img.h * 0.84} size={26} tone="light">{Math.round(temp)} °C</T>
    </Photo>
    <Slider label="Water added" value={v} min={0} max={100} onChange={setV} left="Hard lump" right="Soft powder" />
    <Caption term={v > 70 ? 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat' : v > 20 ? 'Steam rises' : 'Calcium oxide (quick lime)'}>{v > 70 ? 'Quick lime reacts vigorously with water to form slaked lime. A large amount of heat is released.' : v > 20 ? 'The lump gets hot enough to boil some of the water. It swells and cracks.' : 'Quick lime is a hard white solid.'}</Caption>
  </>;
}

function OneProductStep() {
  const img = IMG.cao;
  const [placed, setPlaced] = useState({});
  const items = [{ id: 'cao', text: 'CaO' }, { id: 'h2o', text: 'H₂O' }, { id: 'caoh', text: 'Ca(OH)₂' }];
  const spots = [
    { id: 'r1', accepts: ['cao', 'h2o'], label: 'reactant', ...R(img, 0.03, 0.04, 0.24, 0.13) },
    { id: 'r2', accepts: ['cao', 'h2o'], label: 'reactant', ...R(img, 0.35, 0.04, 0.22, 0.13) },
    { id: 'p', accepts: ['caoh'], label: 'product', ...R(img, 0.66, 0.04, 0.31, 0.13) },
  ];
  const [miss, setMiss] = useState(false);
  const done = Object.keys(placed).length === 3;
  return <>
    <Prompt kicker="Try">Drag the formulae into the equation. How many products form?</Prompt>
    <DropLabels img={img} items={items} spots={spots} placed={placed} size={30} homeY={img.h * 0.9}
      onPlace={(s, id) => { setPlaced({ ...placed, [s]: id }); setMiss(false); }} onMiss={() => setMiss(true)}>
      <rect x="0" y="0" width={img.w} height={img.h * 0.21} fill="#fff" opacity="0.85" pointerEvents="none" />
      <T x={X(img, 0.31)} y={Y(img, 0.13)} size={36}>+</T><T x={X(img, 0.615)} y={Y(img, 0.13)} size={36}>→</T>
    </DropLabels>
    {done ? <Caption term="Combination reaction">Calcium oxide and water combine to form a single product, calcium hydroxide (slaked lime). Its solution is used to whitewash walls.</Caption>
      : miss ? <Caption tone="warn" term="Check the side">Calcium hydroxide is the new substance, so it goes after the arrow.</Caption>
      : <Caption term="Reactants → product">Drag a formula or tap it and then tap a box.</Caption>}
  </>;
}

const MORE_COMB = {
  coal: { label: 'Burning of coal', img: 'coal', reaction: 'coal' },
  mg: { label: 'Burning magnesium', img: 'mgBurn', reaction: 'mg' },
};

function MoreCombinationStep() {
  const [id, setId] = useState('coal');
  const [picked, setPicked] = useState({});
  const r = TYPE_REACTIONS.find((x) => x.id === r0(id)); const p = picked[id];
  function r0(k) { return MORE_COMB[k].reaction; }
  return <>
    <Prompt kicker="Think">Count the products. Is this a combination reaction?</Prompt>
    <Segments value={id} onChange={setId} options={Object.entries(MORE_COMB).map(([value, o]) => ({ value, label: o.label }))} label="Reaction" />
    <Photo img={IMG[MORE_COMB[id].img]} alt={MORE_COMB[id].label}>
      <rect x="0" y={Y(IMG[MORE_COMB[id].img], 0.84)} width={IMG[MORE_COMB[id].img].w} height={Y(IMG[MORE_COMB[id].img], 0.16)} fill="#fff" opacity="0.9" />
      <T x={X(IMG[MORE_COMB[id].img], 0.5)} y={Y(IMG[MORE_COMB[id].img], 0.94)} size={Math.max(28, IMG[MORE_COMB[id].img].w / 24)}>{equationText(r, true)}</T>
    </Photo>
    <Choice options={[{ value: 'yes', label: 'Yes, one product' }, { value: 'no', label: 'No, more than one product' }]} answer="yes" picked={p} onPick={(v) => setPicked({ ...picked, [id]: v })} />
    {p === 'yes' ? <Caption term="Combination and exothermic">{id === 'coal' ? 'Carbon and oxygen form only carbon dioxide. Burning gives out heat, so it is exothermic.' : 'Magnesium and oxygen form only magnesium oxide, with heat and light.'}</Caption>
      : p ? <Caption tone="warn" term="Count again">Look at the right side of the arrow: there is one product.</Caption>
      : <Caption term={MORE_COMB[id].label}>Two substances, elements or compounds, combine into one.</Caption>}
  </>;
}

/* ===== 1.2.2 Decomposition Reaction ===== */

function FeSO4Step() {
  const [v, setV] = useState(0);
  const img = IMG.feso4; const t = useTicker(v > 30);
  return <>
    <Prompt kicker="Try">Activity 1.5: heat green ferrous sulphate crystals in a dry boiling tube.</Prompt>
    <Photo img={img} fade={IMG.fe2o3} t={Math.max(0, (v - 40) / 60)} alt="Green ferrous sulphate crystals change to brown ferric oxide on heating">
      <Fumes t={t} x={X(img, 0.5)} y={Y(img, 0.4)} color="#e8e4d8" amount={v > 30 ? Math.min(1, (v - 30) / 40) : 0} rise={Y(img, 0.35)} spread={X(img, 0.1)} size={X(img, 0.04)} />
    </Photo>
    <Slider label="Heat" value={v} min={0} max={100} onChange={setV} left="Green crystals" right="Brown solid" />
    <Caption term={v > 70 ? '2FeSO₄(s) → Fe₂O₃(s) + SO₂(g) + SO₃(g)' : 'Ferrous sulphate crystals'}>{v > 70 ? 'One reactant breaks down into three simpler products. The solid left is brown ferric oxide; there is a smell of burning sulphur.' : v > 30 ? 'The crystals lose water and their green colour starts to change.' : 'Note the green colour of the crystals before heating.'}</Caption>
  </>;
}

function LeadNitrateStep() {
  const [v, setV] = useState(0);
  const img = IMG.no2; const t = useTicker(v > 20); const brown = Math.max(0, (v - 15) / 85);
  return <>
    <Prompt kicker="Observe">Activity 1.6: heat lead nitrate powder in a boiling tube held with tongs. What comes out?</Prompt>
    <Photo img={img} alt="Brown nitrogen dioxide gas coming out of a heated test tube">
      <image href={img.src} x="0" y="0" width={img.w} height={img.h} style={{ filter: 'grayscale(1) brightness(1.12)' }} opacity={1 - brown} pointerEvents="none" />
      <Fumes t={t} x={img.mouth.x} y={img.mouth.y} color="#a0522d" amount={brown * 0.8} rise={img.h * 0.4} spread={img.w * 0.12} size={img.w * 0.05} />
      {v > 70 && <Tag x={img.w / 2} y={img.h * 0.1} size={40}>Brown fumes: NO₂</Tag>}
    </Photo>
    <Slider label="Heat" value={v} min={0} max={100} onChange={setV} left="Not heated" right="Strong heating" />
    <Caption term={v > 70 ? '2Pb(NO₃)₂(s) → 2PbO(s) + 4NO₂(g) + O₂(g)' : 'Thermal decomposition'}>{v > 70 ? 'Brown fumes of nitrogen dioxide are given off. A decomposition carried out by heating is called thermal decomposition.' : 'The tube holds white lead nitrate powder. Heat it.'}</Caption>
  </>;
}

function ElectrolysisStep() {
  const [m, setM] = useState(0);
  const [tube, setTube] = useState(null);
  const img = IMG.electrolysis; const t = useTicker(m > 0);
  const vol = electrolysisVolumes(m); const full = electrolysisVolumes(10).h2;
  const tubes = img.tubes; // [{ id:'h2'|'o2', x, top, bottom, w, electrode }]
  return <>
    <Prompt kicker="Count">Activity 1.7: pass current through water. Then tap the tube that holds hydrogen.</Prompt>
    <Photo img={img} parts={m >= 6 ? tubes.map((tb) => ({ id: tb.id, label: `${tb.side} tube`, x: tb.x - tb.w / 2, y: tb.top, w: tb.w, h: tb.bottom - tb.top })) : []} onPart={setTube} activePart={tube} alt="Electrolysis of water in two tubes">
      {tubes.map((tb) => { const level = (tb.id === 'h2' ? vol.h2 : vol.o2) / full; const gy = tb.top + (tb.bottom - tb.top) * level;
        return <g key={tb.id} pointerEvents="none">
          <rect x={tb.x - tb.w / 2} y={tb.top} width={tb.w} height={gy - tb.top} fill="#fff" opacity="0.55" />
          <line x1={tb.x - tb.w / 2 - 6} x2={tb.x + tb.w / 2 + 6} y1={gy} y2={gy} stroke="#287fd1" strokeWidth="4" />
          {m > 0 && <Bubbles t={t} x={tb.x} y={tb.bottom} spread={tb.w * 0.6} rise={tb.bottom - gy} n={tb.id === 'h2' ? 12 : 6} r={5} speed={0.6} />}
          {(tube === tb.id || (tube && m >= 6)) && <Tag x={tb.x} y={tb.top - 30} size={28} fill={tube === tb.id ? (tb.id === 'h2' ? '#2f8a5b' : '#c9732c') : '#1f2a37'}>{tb.id === 'h2' ? `H₂ ${vol.h2.toFixed(0)} mL` : `O₂ ${vol.o2.toFixed(0)} mL`}</Tag>}
        </g>; })}
    </Photo>
    <Slider label="Time with current on" value={m} min={0} max={10} step={0.5} onChange={setM} format={(x) => `${x} min`} left="Switch on" right="10 min" />
    {tube === 'h2' ? <Caption term="Hydrogen: twice the volume">Water (H₂O) has two H atoms for each O atom, so 2H₂O → 2H₂ + O₂ gives twice as much hydrogen. It burns with a pop.</Caption>
      : tube === 'o2' ? <Caption tone="warn" term="That is oxygen">This tube has half as much gas. Oxygen makes a burning candle burn brighter.</Caption>
      : <Caption term="Electricity splits water">{m >= 6 ? 'One tube has collected twice as much gas. Which gas is it?' : 'Bubbles form at both electrodes and push water out of the tubes.'}</Caption>}
  </>;
}

function SilverChlorideStep() {
  const [k, setK] = useState(0);
  const img = IMG.agcl; const p = img.panels[k];
  const labels = ['Start: white', 'A short time', 'Longer', 'Much longer'];
  return <>
    <Prompt kicker="Try">Activity 1.8: silver chloride is left in light. Move the slider through the four photos.</Prompt>
    <Photo img={img} ring={{ cx: p.x + p.w / 2, cy: img.h / 2, rx: p.w / 2 + 6, ry: img.h / 2 - 6 }} alt="Four photos of silver chloride darkening in light">
      {img.panels.map((q, i) => i !== k && <rect key={i} x={q.x} y="0" width={q.w} height={img.h} fill="#fff" opacity="0.45" pointerEvents="none" />)}
      <Tag x={p.x + p.w / 2} y={img.h * 0.08} size={22}>{labels[k]}</Tag>
    </Photo>
    <Slider label="Time in light" value={k} min={0} max={3} onChange={setK} format={(x) => labels[x]} left="White" right="Dark grey" />
    <Caption term={k >= 2 ? '2AgCl(s) → 2Ag(s) + Cl₂(g)' : 'Silver chloride'}>{k >= 2 ? 'Light decomposes silver chloride into silver and chlorine, so the white solid turns grey. This is used in black and white photography.' : 'Silver chloride is white at the start.'}</Caption>
  </>;
}

const DEC_ENERGY = {
  feso4: { label: 'Ferrous sulphate', img: 'feso4' },
  water: { label: 'Water', img: 'electrolysis' },
  agcl: { label: 'Silver chloride', img: 'agcl' },
};

function DecEnergyStep() {
  const [id, setId] = useState('feso4');
  const [picked, setPicked] = useState({});
  const r = TYPE_REACTIONS.find((x) => x.id === id); const p = picked[id];
  return <>
    <Prompt kicker="Think">What form of energy breaks down each reactant?</Prompt>
    <Segments value={id} onChange={setId} options={Object.entries(DEC_ENERGY).map(([value, o]) => ({ value, label: o.label }))} label="Reactant" />
    <Photo img={IMG[DEC_ENERGY[id].img]} alt={DEC_ENERGY[id].label} maxHeight={320} />
    <Choice options={[{ value: 'heat', label: 'Heat' }, { value: 'light', label: 'Light' }, { value: 'electricity', label: 'Electricity' }]} answer={r.energy} picked={p} onPick={(v) => setPicked({ ...picked, [id]: v })} />
    {p === r.energy ? <Caption term={`${equationText(r)} · endothermic`}>Decomposition reactions absorb energy as heat, light or electricity. Reactions that absorb energy are endothermic.</Caption>
      : p ? <Caption tone="warn" term="Not this one">Recall the activity: what did we supply to the reactant?</Caption>
      : <Caption term="Energy is absorbed">Every decomposition here needs a supply of energy.</Caption>}
  </>;
}

/* ===== 1.2.3 Displacement Reaction ===== */

function ZincStep() {
  const [m, setM] = useState(0);
  const [pred, setPred] = useState(null);
  const img = IMG.znAfter; const c = img.beaker; const t = m / 20;
  return <>
    <Prompt kicker="Predict">Zinc is put in blue copper sulphate solution (Eq. 1.25). What happens to the blue colour?</Prompt>
    <Choice options={[{ value: 'fades', label: 'It fades' }, { value: 'darker', label: 'It gets darker' }, { value: 'same', label: 'No change' }]} answer="fades" picked={pred} onPick={setPred} />
    <Photo img={img} alt="Beaker of copper sulphate solution with zinc; the blue fades and copper forms">
      <circle cx={c.cx} cy={c.cy} r={c.r} fill="#2f7fd6" opacity={0.75 * (1 - t)} style={{ mixBlendMode: 'multiply' }} pointerEvents="none" />
      {m >= 15 && <Label x={c.cx + 20} y={c.cy - 10} tx={c.cx + c.r + 40} ty={c.cy - c.r - 20} text="Copper" size={30} />}
    </Photo>
    {pred === 'fades' && <Slider label="Time" value={m} min={0} max={20} onChange={setM} format={(x) => `${x} min`} left="Zinc added" right="20 min" />}
    {pred === 'fades' ? <Caption term={m >= 15 ? 'Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)' : 'Move the time slider'}>{m >= 15 ? 'Zinc displaces copper. Blue copper sulphate becomes colourless zinc sulphate, and copper metal forms. Iron nails do the same in Activity 1.9: Fe + CuSO₄ → FeSO₄ + Cu.' : 'Watch the colour of the solution.'}</Caption>
      : pred ? <Caption tone="warn" term="Think again">The blue colour comes from copper sulphate. What if the copper leaves the solution?</Caption>
      : <Caption term="Copper sulphate solution is blue">Predict first, then watch.</Caption>}
  </>;
}

function CompareStep() {
  const img = IMG.znPlate;
  const [part, setPart] = useState(null);
  const p = img.parts.find((x) => x.id === part);
  return <>
    <Prompt kicker="Observe">A zinc plate lies in copper sulphate solution. Tap each part of the photo.</Prompt>
    <Photo img={img} parts={img.parts} onPart={setPart} activePart={part} ring={p?.ring} alt="Zinc plate coated with copper in a tray of copper sulphate solution" />
    {p ? <Caption term={p.label}>{p.text}</Caption> : <Caption term="Where does the copper go?">Look at the plate and at the solution around it.</Caption>}
  </>;
}

const METALS = [
  { id: 'Zn', name: 'Zinc' }, { id: 'Pb', name: 'Lead' }, { id: 'Fe', name: 'Iron' }, { id: 'Ag', name: 'Silver' },
];

function WhoDisplacesStep() {
  const img = IMG.cuso4;
  const [metal, setMetal] = useState('Zn');
  const [picked, setPicked] = useState({});
  const yes = displaces(metal, 'Cu'); const p = picked[metal]; const shown = p === (yes ? 'yes' : 'no');
  const name = METALS.find((x) => x.id === metal).name;
  return <>
    <Prompt kicker="Predict">Drop a metal into blue copper sulphate solution. Will it displace copper?</Prompt>
    <Segments value={metal} onChange={setMetal} options={METALS.map((x) => ({ value: x.id, label: x.name }))} label="Metal" />
    <Photo img={img} alt="Blue copper sulphate solution">
      {shown && yes && <rect x="0" y="0" width={img.w} height={img.h} fill="#e6efe9" opacity="0.45" pointerEvents="none" />}
      {shown && <Tag x={X(img, 0.5)} y={Y(img, 0.12)} size={30} fill={yes ? '#2f8a5b' : '#1f2a37'}>{yes ? 'Brown copper forms, blue fades' : 'No change'}</Tag>}
    </Photo>
    <Choice options={[{ value: 'yes', label: 'Yes, copper is displaced' }, { value: 'no', label: 'No reaction' }]} answer={yes ? 'yes' : 'no'} picked={p} onPick={(v) => setPicked({ ...picked, [metal]: v })} />
    {!p ? <Caption term={`${name} + copper sulphate`}>A more reactive metal displaces a less reactive metal from its compound.</Caption>
      : shown ? <Caption term={yes ? `${name} is more reactive than copper` : `${name} is less reactive than copper`}>{yes ? (metal === 'Pb' ? 'Pb(s) + CuCl₂(aq) → PbCl₂(aq) + Cu(s) shows the same for lead.' : `${metal}(s) + CuSO₄(aq) → ${metal}SO₄(aq) + Cu(s)`) : 'Silver cannot push copper out, so nothing happens.'}</Caption>
      : <Caption tone="warn" term="Think again">Zinc, iron and lead are more reactive than copper. Silver is less reactive.</Caption>}
  </>;
}

/* ===== 1.2.4 Double Displacement Reaction ===== */

function MixStep() {
  const [k, setK] = useState(0);
  const img = IMG.baso4; const tb = img.tubes[k];
  const labels = ['Very little BaCl₂ added', 'More BaCl₂ added', 'Most BaCl₂ added'];
  return <>
    <Prompt kicker="Observe">Activity 1.10: barium chloride solution is added to sodium sulphate solution. Move the slider to add more.</Prompt>
    <Photo img={img} ring={{ cx: tb.x, cy: tb.cy, rx: tb.rx, ry: tb.ry }} alt="Three tubes with more and more white barium sulphate">
      <Tag x={tb.x} y={img.h * 0.93} size={26}>{labels[k]}</Tag>
    </Photo>
    <Slider label="Barium chloride added" value={k} min={0} max={2} onChange={setK} format={(x) => ['A little', 'More', 'Most'][x]} left="Clear" right="Cloudy white" />
    <Caption term={k === 2 ? 'Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s) + 2NaCl(aq)' : 'A white substance appears'}>{k === 2 ? 'A white solid that does not dissolve in water forms. It is a precipitate of barium sulphate. A reaction that gives a precipitate is a precipitation reaction.' : 'The more barium chloride is added, the more white barium sulphate forms and the cloudier the tube becomes.'}</Caption>
  </>;
}

function SwapStep() {
  const img = IMG.baso4;
  const [placed, setPlaced] = useState({});
  const [miss, setMiss] = useState(false);
  const [[c1, a1], [c2, a2]] = exchangeIons([['Na', 'SO4'], ['Ba', 'Cl']]);
  const items = [{ id: 'Ba', text: 'Ba²⁺' }, { id: 'Na', text: 'Na⁺' }];
  const partnerOf = (anion) => (a1 === anion ? c1 : c2);
  const spots = [
    { id: 'so4', accepts: [partnerOf('SO4')], label: 'partner of sulphate', x: 30, y: 25, w: 150, h: 70 },
    { id: 'cl', accepts: [partnerOf('Cl')], label: 'partner of chloride', x: 530, y: 25, w: 150, h: 70 },
  ];
  const done = Object.keys(placed).length === 2;
  return <>
    <Prompt kicker="Try">The reactants exchange ions. Drag each metal ion to its new partner.</Prompt>
    <DropLabels img={img} items={items} spots={spots} placed={placed} size={30} homeY={img.h * 0.88}
      onPlace={(s, id) => { setPlaced({ ...placed, [s]: id }); setMiss(false); }} onMiss={() => setMiss(true)}>
      <rect x="0" y="0" width={img.w} height="150" fill="#fff" opacity="0.93" pointerEvents="none" />
      <T x={190} y={72} size={30} anchor="start" tone="dark">+ SO₄²⁻</T>
      <T x={105} y={132} size={24} tone="dark">white solid</T>
      <T x={690} y={72} size={30} anchor="start" tone="dark">+ Cl⁻</T>
      <T x={605} y={132} size={24} tone="dark">stays dissolved</T>
    </DropLabels>
    {done ? <Caption term={`${saltFormula('Ba', 'SO4')} and ${saltFormula('Na', 'Cl')}`}>Ba²⁺ and SO₄²⁻ form the white precipitate, BaSO₄. Sodium chloride stays in solution. This is a double displacement reaction.</Caption>
      : miss ? <Caption tone="warn" term="Swap partners">Each metal ion leaves its old partner. Sodium was with sulphate, so it goes to chloride.</Caption>
      : <Caption term="Na₂SO₄ + BaCl₂">Sodium was with sulphate and barium was with chloride.</Caption>}
  </>;
}

function RecallPbI2Step() {
  const [picked, setPicked] = useState(null);
  const img = IMG.pbi2; const colour = PRECIPITATES[saltFormula(...exchangeIons([['Pb', 'NO3'], ['K', 'I']])[0])];
  const shown = picked === colour;
  return <>
    <Prompt kicker="Predict">Recall Activity 1.2: lead nitrate and potassium iodide solutions are mixed. What colour is the precipitate?</Prompt>
    <Photo img={img} alt="Precipitate formed by lead nitrate and potassium iodide">
      {!shown && <rect x="0" y="0" width={img.w} height={img.h} fill="#eef1f4" opacity="0.94" pointerEvents="none" />}
      {!shown && <T x={X(img, 0.5)} y={Y(img, 0.52)} size={Math.max(30, img.w / 22)}>Predict first</T>}
    </Photo>
    <Choice options={[{ value: 'white', label: 'White' }, { value: 'yellow', label: 'Yellow' }, { value: 'blue', label: 'Blue' }]} answer={colour} picked={picked} onPick={setPicked} />
    {shown ? <Caption term="Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s) + 2KNO₃(aq)">Yellow lead iodide precipitates. The ions are exchanged, so this is also a double displacement reaction.</Caption>
      : picked ? <Caption tone="warn" term="Not that colour">Lead and iodide form a bright precipitate. Try again.</Caption>
      : <Caption term="Exchange of ions">Pb²⁺ pairs with I⁻, and K⁺ pairs with NO₃⁻.</Caption>}
  </>;
}

/* ===== 1.2.5 Oxidation and Reduction ===== */

function HeatCopperStep() {
  const [v, setV] = useState(0);
  return <>
    <Prompt kicker="Try">Activity 1.11: heat copper powder in a china dish.</Prompt>
    <Photo img={IMG.copper} fade={IMG.cuo} t={v / 100} alt="Brown copper powder turns into black copper(II) oxide" />
    <Slider label="Heat in air" value={v} min={0} max={100} onChange={setV} left="Brown copper" right="Black coating" />
    <Caption term={v > 60 ? '2Cu + O₂ → 2CuO' : 'Copper powder'}>{v > 60 ? 'The surface is coated with black copper(II) oxide. Oxygen has been added to copper: copper is oxidised.' : 'Copper is a reddish-brown metal.'}</Caption>
  </>;
}

function HydrogenStep() {
  const [v, setV] = useState(0);
  const t = useTicker(v > 0 && v < 100);
  const img = IMG.cuo;
  return <>
    <Prompt kicker="Try">Now pass hydrogen gas over the heated black copper(II) oxide.</Prompt>
    <Photo img={img} fade={IMG.copper} t={v / 100} alt="Black copper(II) oxide turns brown again as copper forms">
      {v > 0 && <Fumes t={t} x={X(img, 0.15)} y={Y(img, 0.5)} color="#cfe3f5" amount={0.6} rise={-X(img, 0.0)} spread={X(img, 0.6)} size={X(img, 0.03)} />}
    </Photo>
    <Slider label="Hydrogen passed" value={v} min={0} max={100} onChange={setV} left="Black CuO" right="Brown copper" />
    <Caption term={v > 60 ? 'CuO + H₂ → Cu + H₂O' : 'The reverse reaction'}>{v > 60 ? 'The black coating turns brown. Copper(II) oxide loses oxygen and copper is obtained.' : 'Hydrogen takes away the oxygen.'}</Caption>
  </>;
}

const REDOX_TERMS = [
  { id: 'CuO', text: 'CuO' }, { id: 'H2', text: 'H₂' }, { id: 'Cu', text: 'Cu' }, { id: 'H2O', text: 'H₂O' },
];

function FollowOxygenStep() {
  const img = IMG.cuo;
  const roles = redoxRoles(REDOX_REACTIONS.find((r) => r.id === 'cuo'));
  const [stage, setStage] = useState(0); // 0: tap oxidised, 1: tap reduced, 2: done
  const [miss, setMiss] = useState(null);
  const W = img.w; const H = img.h; const size = Math.max(40, W / 16);
  const xs = [0.13, 0.38, 0.64, 0.88].map((f) => W * f); const y = H * 0.2;
  const parts = REDOX_TERMS.slice(0, 2).map((term, i) => ({ id: term.id, label: term.text, x: xs[i] - size * 1.4, y: y - size * 1.1, w: size * 2.8, h: size * 1.8 }));
  const tap = (id) => {
    const want = stage === 0 ? roles.oxidised : roles.reduced;
    if (stage > 1) return;
    if (want.includes(id)) { setStage(stage + 1); setMiss(null); } else setMiss(id);
  };
  return <>
    <Prompt kicker="Try">{stage === 0 ? <>Tap the reactant that <b>gains oxygen</b>.</> : stage === 1 ? <>Now tap the reactant that <b>loses oxygen</b>.</> : 'Both found.'}</Prompt>
    <Photo img={img} parts={stage < 2 ? parts : []} onPart={tap} alt="CuO + H2 → Cu + H2O with the oxygen atom moving">
      <rect x="0" y="0" width={W} height={H * 0.42} fill="#fff" opacity="0.9" pointerEvents="none" />
      {REDOX_TERMS.map((term, i) => <T key={term.id} x={xs[i]} y={y + size * 0.35} size={size}>{term.text}</T>)}
      <T x={(xs[0] + xs[1]) / 2} y={y + size * 0.35} size={size}>+</T><T x={(xs[1] + xs[2]) / 2} y={y + size * 0.35} size={size}>→</T><T x={(xs[2] + xs[3]) / 2} y={y + size * 0.35} size={size}>+</T>
      {stage >= 1 && <Tag x={xs[1]} y={H * 0.33} size={22} fill="#2f8a5b">oxidised</Tag>}
      {stage >= 2 && <Tag x={xs[0]} y={H * 0.33} size={22} fill="#c9732c">reduced</Tag>}
      {stage >= 2 && <Arrow x1={xs[0]} y1={y - size * 0.8} x2={xs[1]} y2={y - size * 0.8} color="#d0342c" width={5} head={18} />}
      {stage >= 2 && <T x={(xs[0] + xs[1]) / 2} y={y - size * 1.05} size={24} fill="#d0342c">gives O</T>}
    </Photo>
    {stage >= 2 ? <Caption term="Redox reaction">Copper(II) oxide loses oxygen and is reduced. Hydrogen gains oxygen and is oxidised. One reactant is oxidised while the other is reduced.</Caption>
      : miss ? <Caption tone="warn" term="Look at the oxygen">{miss === 'CuO' ? 'CuO has oxygen before the reaction and none in Cu after.' : 'H₂ has no oxygen before but becomes H₂O.'}</Caption>
      : <Caption term="Oxidation and reduction">Gain of oxygen is oxidation. Loss of oxygen is reduction.</Caption>}
  </>;
}

const REDOX_QUIZ = {
  mg: { label: '2Mg + O₂ → 2MgO', img: 'mgBurn', key: 'Mg', name: 'magnesium' },
  zno: { label: 'ZnO + C → Zn + CO', img: 'coal', key: 'C', name: 'carbon' },
};

function RedoxQuizStep() {
  const [id, setId] = useState('mg');
  const [picked, setPicked] = useState({});
  const q = REDOX_QUIZ[id]; const roles = redoxRoles(REDOX_REACTIONS.find((r) => r.id === id));
  const answer = roles.oxidised.includes(q.key) ? 'oxidised' : 'reduced'; const p = picked[id];
  return <>
    <Prompt kicker="Predict">Is {q.name} oxidised or reduced in this reaction?</Prompt>
    <Segments value={id} onChange={setId} options={Object.entries(REDOX_QUIZ).map(([value, o]) => ({ value, label: o.label }))} label="Reaction" />
    <Photo img={IMG[q.img]} alt={q.label} maxHeight={320} />
    <Choice options={[{ value: 'oxidised', label: 'Oxidised' }, { value: 'reduced', label: 'Reduced' }]} answer={answer} picked={p} onPick={(v) => setPicked({ ...picked, [id]: v })} />
    {p === answer ? <Caption term={`${q.name[0].toUpperCase()}${q.name.slice(1)} is oxidised`}>{id === 'mg' ? 'Magnesium gains oxygen and becomes magnesium oxide.' : 'Carbon gains oxygen to form CO, while zinc oxide loses oxygen and is reduced to zinc.'}</Caption>
      : p ? <Caption tone="warn" term="Follow the oxygen">Does {q.name} have more oxygen after the reaction?</Caption>
      : <Caption term={q.label}>A substance that gains oxygen is oxidised.</Caption>}
  </>;
}

/* ===== 1.3 Oxidation in everyday life ===== */

const EVERYDAY = {
  rust: { label: 'Iron', img: 'rustNail', term: 'Rust', text: 'Iron gets a reddish-brown coating when left in moist air.', kind: 'corrosion' },
  copper: { label: 'Copper', img: 'patina', term: 'Green coating', text: 'Copper slowly gets a green coating in air.', kind: 'corrosion' },
  silver: { label: 'Silver', img: 'silver', term: 'Black coating', text: 'Silver turns black when it is attacked by substances in air.', kind: 'corrosion' },
  chips: { label: 'Chips', img: 'chips', term: 'Rancid fats', text: 'Fats and oils in food left in air are oxidised. Their smell and taste change.', kind: 'rancidity' },
};

function EverydayStep() {
  const [id, setId] = useState('rust');
  const e = EVERYDAY[id];
  return <>
    <Prompt kicker="Explore">Oxidation happens around us. Tap each example.</Prompt>
    <Segments value={id} onChange={setId} options={Object.entries(EVERYDAY).map(([value, o]) => ({ value, label: o.label }))} label="Example" />
    <Photo img={IMG[e.img]} alt={e.term} />
    <Caption term={e.term}>{e.text}</Caption>
  </>;
}

function EverydaySortStep() {
  const ids = Object.keys(EVERYDAY);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState({});
  const e = EVERYDAY[ids[i]]; const p = picked[i];
  return <>
    <Prompt kicker="Try">Is this corrosion of a metal or rancidity of food?</Prompt>
    <Photo img={IMG[e.img]} alt={e.term} />
    <Choice options={[{ value: 'corrosion', label: 'Corrosion' }, { value: 'rancidity', label: 'Rancidity' }]} answer={e.kind} picked={p} onPick={(v) => setPicked({ ...picked, [i]: v })} />
    <Row><Button ghost disabled={i === 0} onClick={() => setI(i - 1)}>Previous</Button><Button disabled={i === ids.length - 1 || p !== e.kind} onClick={() => setI(i + 1)}>Next photo</Button><span className="rl-count">{i + 1} of {ids.length}</span></Row>
    {p === e.kind ? <Caption term={e.kind === 'corrosion' ? 'Corrosion' : 'Rancidity'}>{e.kind === 'corrosion' ? 'A metal is attacked by moisture, air or acids around it.' : 'Fats and oils are oxidised and the food tastes and smells bad.'}</Caption>
      : p ? <Caption tone="warn" term="Look again">Is this a metal object or a food?</Caption>
      : <Caption term={e.term}>Both are effects of oxidation.</Caption>}
  </>;
}

function EverydayWhyStep() {
  const [picked, setPicked] = useState(null);
  return <>
    <Prompt kicker="Think">What do rust on iron and rancid chips have in common?</Prompt>
    <Split side={<Photo img={IMG.chips} alt="Bag of chips" maxHeight={240} />}><Photo img={IMG.rustNail} alt="Rusty iron" maxHeight={240} /></Split>
    <Choice options={[{ value: 'ox', label: 'Both react with oxygen in air' }, { value: 'heat', label: 'Both need to be heated' }, { value: 'light', label: 'Both need sunlight' }]} answer="ox" picked={picked} onPick={setPicked} />
    {picked === 'ox' ? <Caption term="Oxidation">Both are slow oxidation reactions with oxygen in the air. Keeping air away slows them down.</Caption>
      : picked ? <Caption tone="warn" term="Not that">They happen even in the dark, at room temperature.</Caption>
      : <Caption term="Effects of oxidation">Think about what is always around both objects.</Caption>}
  </>;
}

/* ===== 1.3.1 Corrosion ===== */

function RustSliderStep() {
  const [v, setV] = useState(0);
  return <>
    <Prompt kicker="Try">New iron is shiny. Move the slider to leave it in moist air.</Prompt>
    <Photo img={IMG.nails} fade={IMG.rustNail} t={v / 100} alt="Shiny iron changes to rusty iron" />
    <Slider label="Time in moist air" value={v} min={0} max={100} onChange={setV} left="New" right="Months later" />
    <Caption term={v > 60 ? 'Rusting of iron' : 'Shiny iron'}>{v > 60 ? 'Iron gets coated with a reddish-brown powder, rust. The metal is attacked by moisture and air: it corrodes.' : 'Iron articles are shiny when new.'}</Caption>
  </>;
}

function OtherMetalsStep() {
  const [id, setId] = useState('copper');
  const e = EVERYDAY[id];
  return <>
    <Prompt kicker="Explore">Other metals corrode too. Tap a metal to see its coating.</Prompt>
    <Segments value={id} onChange={setId} options={['rust', 'copper', 'silver'].map((value) => ({ value, label: EVERYDAY[value].label }))} label="Metal" />
    <Photo img={IMG[e.img]} alt={e.term} />
    <Caption term={e.label}>{id === 'rust' ? 'Iron: reddish-brown rust.' : id === 'copper' ? 'Copper: a green coating.' : 'Silver: a black coating.'} This is corrosion.</Caption>
  </>;
}

function DamageStep() {
  const img = IMG.rustShip;
  const [found, setFound] = useState([]);
  const spots = img.spots;
  return <>
    <Prompt kicker="Count">Corrosion damages ships, bridges and car bodies. Tap every rusted patch.</Prompt>
    <Photo img={img} parts={spots.filter((s) => !found.includes(s.id)).map((s) => ({ ...s, label: 'Rust patch' }))} onPart={(id) => setFound([...found, id])} alt="A ship with rusted hull">
      {spots.filter((s) => found.includes(s.id)).map((s, i) => <g key={s.id} pointerEvents="none"><ellipse cx={s.x + s.w / 2} cy={s.y + s.h / 2} rx={s.w / 2} ry={s.h / 2} fill="none" stroke="#c9732c" strokeWidth="6" strokeDasharray="12 8" />
        <circle cx={s.x + s.w / 2} cy={s.y} r="22" fill="#c9732c" stroke="#fff" strokeWidth="4" /><text x={s.x + s.w / 2} y={s.y + 9} textAnchor="middle" style={{ font: '700 24px Inter, system-ui, sans-serif', fill: '#fff' }}>{i + 1}</text></g>)}
    </Photo>
    <Row><span className="rl-count">{found.length} of {spots.length} patches</span><Button ghost onClick={() => setFound([])}>Reset</Button></Row>
    {found.length === spots.length ? <Caption term="A serious problem">Every year an enormous amount of money is spent to replace damaged iron.</Caption>
      : <Caption term="Corrosion of iron">Look for reddish-brown patches on the metal.</Caption>}
  </>;
}

function RustNeedsStep() {
  const [tube, setTube] = useState('A');
  const [d, setD] = useState(0);
  const [pred, setPred] = useState(null);
  const tb = RUST_TUBES.find((x) => x.id === tube); const f = rustFraction(tb, d);
  const answer = RUST_TUBES.filter((x) => rustFraction(x, 7) > 0).map((x) => x.id)[0];
  return <>
    <Prompt kicker="Predict">Three iron nails: A in air and water, B in boiled water under oil, C in dry air. Which one rusts?</Prompt>
    <Choice options={RUST_TUBES.map((x) => ({ value: x.id, label: x.title }))} answer={answer} picked={pred} onPick={(v) => { setPred(v); setTube(v); }} />
    {pred === answer && <Segments value={tube} onChange={setTube} options={RUST_TUBES.map((x) => ({ value: x.id, label: `Nail ${x.id}` }))} label="Nail" />}
    <Photo img={IMG.nails} fade={IMG.rustNail} t={pred === answer ? f : 0} alt={`Nail ${tube} after ${d} days`} maxHeight={300}>
      <Tag x={240} y={34} size={22}>{pred === answer ? `Nail ${tube} · ${d} days` : 'New iron nails'}</Tag>
    </Photo>
    {pred === answer && <Slider label="Days" value={d} min={0} max={7} onChange={setD} format={(x) => `${x} days`} />}
    {pred === answer ? <Caption term={f > 0 ? `Nail ${tube} rusts` : `Nail ${tube} stays shiny`}>{tube === 'A' ? 'Air and water are both present.' : tube === 'B' ? 'Boiling removes air from the water and oil keeps air out.' : 'Calcium chloride keeps the air dry.'} Iron rusts only when both air and water are present.</Caption>
      : pred ? <Caption tone="warn" term="Think again">Rusting needs two things from the surroundings.</Caption>
      : <Caption term="Activity 3.14">Each nail is in a closed test tube. Predict first, then watch the days pass.</Caption>}
  </>;
}

/* ===== 1.3.2 Rancidity ===== */

function RancidStep() {
  const [d, setD] = useState(0);
  const [gas, setGas] = useState('air');
  const f = rancidity({ gas }, d); const img = IMG.chips;
  return <>
    <Prompt kicker="Try">Leave an opened bag of chips for some days. Then flush a bag with nitrogen and compare.</Prompt>
    <Segments value={gas} onChange={setGas} options={Object.entries(BAG_GASES).map(([value, g]) => ({ value, label: `Bag filled with ${g.label.toLowerCase()}` }))} label="Gas in bag" />
    <Photo img={img} alt="Potato chips">
      <rect x="0" y="0" width={img.w} height={img.h} fill="#8a6a1c" opacity={f * 0.35} style={{ mixBlendMode: 'multiply' }} pointerEvents="none" />
      <Meter x={img.w - 70} y={img.h * 0.12} h={img.h * 0.62} w={34} value={f} color="#a3701a" />
      <T x={img.w - 53} y={img.h * 0.86} size={26}>Rancid</T>
    </Photo>
    <Slider label="Days" value={d} min={0} max={30} onChange={setD} format={(x) => `${x} days`} />
    <Caption term={f > 0.5 ? 'Rancid' : 'Still fresh'}>{gas === 'air' ? 'Oxygen in the air oxidises the fats and oils. The smell and taste change.' : 'Nitrogen replaces the oxygen, so the chips are not oxidised quickly.'}</Caption>
  </>;
}

const KEEP_FRESH = [
  { value: 'open', label: 'Leave the bag open', ok: false, why: 'Air keeps reaching the food, so fats are oxidised.' },
  { value: 'airtight', label: 'Keep in an airtight container', ok: true, why: 'Keeping food in airtight containers helps slow down oxidation.' },
  { value: 'antioxidant', label: 'Add antioxidants', ok: true, why: 'Antioxidants are substances that prevent oxidation.' },
  { value: 'nitrogen', label: 'Flush the bag with nitrogen', ok: true, why: 'Nitrogen pushes out the oxygen.' },
  { value: 'sun', label: 'Keep it in warm sunlight', ok: false, why: 'Warmth and light make oxidation faster, not slower.' },
];

function KeepFreshStep() {
  const [got, setGot] = useState([]);
  const [last, setLast] = useState(null);
  const pick = (v) => { setLast(v); if (KEEP_FRESH.find((k) => k.value === v).ok && !got.includes(v)) setGot([...got, v]); };
  const l = KEEP_FRESH.find((k) => k.value === last); const total = KEEP_FRESH.filter((k) => k.ok).length;
  return <>
    <Prompt kicker="Think">Find all the ways to slow down rancidity.</Prompt>
    <Photo img={IMG.chips} alt="Potato chips" maxHeight={300}>
      <Tag x={X(IMG.chips, 0.5)} y={Y(IMG.chips, 0.12)} size={30}>{got.length} of {total} found</Tag>
    </Photo>
    <div className="rl-choices" role="group" aria-label="Ways to keep food fresh">
      {KEEP_FRESH.map((k) => <button key={k.value} type="button" className={`rl-choice ${got.includes(k.value) ? 'right' : last === k.value && !k.ok ? 'wrong' : ''}`} aria-pressed={got.includes(k.value)} onClick={() => pick(k.value)}>{k.label}</button>)}
    </div>
    {got.length === total ? <Caption term="Slow down oxidation">Airtight containers, antioxidants and nitrogen all keep oxygen from oxidising fats and oils.</Caption>
      : l ? <Caption tone={l.ok ? 'good' : 'warn'} term={l.ok ? 'Yes' : 'No'}>{l.why}</Caption>
      : <Caption term="Rancidity">Fats and oils become rancid when they are oxidised.</Caption>}
  </>;
}


function RancidPredictStep() {
  const [pred, setPred] = useState(null);
  const [d, setD] = useState(20);
  const img = IMG.chips; const a = rancidity({ gas: 'air' }, d); const n = rancidity({ gas: 'nitrogen' }, d);
  const shown = pred === 'nitrogen';
  return <>
    <Prompt kicker="Predict">Two sealed bags of chips: one holds air, one is flushed with nitrogen. Which stays fresh longer?</Prompt>
    <Choice options={[{ value: 'air', label: 'The bag with air' }, { value: 'nitrogen', label: 'The bag with nitrogen' }, { value: 'same', label: 'Both the same' }]} answer="nitrogen" picked={pred} onPick={setPred} />
    <Photo img={img} alt="Potato chips with freshness meters for the two bags">
      {shown && <>
        <Meter x={X(img, 0.08)} y={Y(img, 0.15)} h={Y(img, 0.6)} w={40} value={a} color="#a3701a" />
        <T x={X(img, 0.08) + 20} y={Y(img, 0.86)} size={28}>Air</T>
        <Meter x={X(img, 0.92) - 40} y={Y(img, 0.15)} h={Y(img, 0.6)} w={40} value={n} color="#a3701a" />
        <T x={X(img, 0.92) - 20} y={Y(img, 0.86)} size={28}>Nitrogen</T>
      </>}
    </Photo>
    {shown && <Slider label="Days" value={d} min={0} max={30} onChange={setD} format={(x) => `${x} days`} />}
    {shown ? <Caption term="Nitrogen prevents oxidation">After {d} days the air bag is {Math.round(a * 100)}% rancid and the nitrogen bag only {Math.round(n * 100)}%. Nitrogen does not oxidise the fats.</Caption>
      : pred ? <Caption tone="warn" term="Think about oxygen">Rancidity is oxidation. Which bag has almost no oxygen?</Caption>
      : <Caption term="Meters are hidden">Predict first; the meters show how rancid each bag gets.</Caption>}
  </>;
}

/* ---------------- Topics ---------------- */

const LESSONS = {
  'chemical-equations': { section: '1.1 Chemical Equations', title: 'Chemical equations', steps: [
    ['burn', 'Burn a magnesium ribbon', BurnStep], ['signs', 'Signs of a chemical reaction', SignsStep],
    ['parts', 'Reactants and product', ReactantStep], ['word', 'Write a word-equation', WordEquationStep]],
    check: { question: 'In Magnesium + Oxygen → Magnesium oxide, what is magnesium oxide?', choices: [{ value: 'p', label: 'The product' }, { value: 'r', label: 'A reactant' }, { value: 'c', label: 'A condition' }], answer: 'p', explanation: 'Magnesium oxide is the new substance formed, so it is the product. It is written on the right of the arrow.' } },
  'writing-a-chemical-equation': { section: '1.1.1 Writing a Chemical Equation', title: 'Writing a chemical equation', steps: [
    ['formula', 'Words to formulae', FormulaStep], ['count', 'Count the atoms', CountAtomsStep], ['skeletal', 'Balanced or skeletal?', SkeletalStep]],
    check: { question: 'Why is Mg + O₂ → MgO called a skeletal equation?', choices: [{ value: 'o', label: 'Oxygen atoms are not equal on both sides' }, { value: 'w', label: 'It uses words' }, { value: 's', label: 'It has state symbols' }], answer: 'o', explanation: 'There are 2 oxygen atoms on the left and 1 on the right, so the equation is not balanced.' } },
  'balanced-chemical-equations': { section: '1.1.2 Balanced Chemical Equations', title: 'Balanced chemical equations', steps: [
    ['conserve', 'Atoms are conserved', ConserveStep], ['fe', 'Balance iron and steam', BalanceFeStep], ['mg', 'Balance burning magnesium', BalanceMgStep], ['states', 'Add state symbols', StatesStep]],
    check: { question: 'In 3Fe + 4H₂O → Fe₃O₄ + 4H₂, how many hydrogen atoms are on each side?', choices: [{ value: '2', label: '2' }, { value: '4', label: '4' }, { value: '8', label: '8' }], answer: '8', explanation: 'Four H₂O molecules give 8 H atoms on the left, and four H₂ molecules give 8 on the right.' } },
  'types-of-chemical-reactions': { section: '1.2 Types of Chemical Reactions', title: 'Types of chemical reactions', steps: [
    ['types', 'Four types of reaction', TypesExploreStep], ['sort', 'Sort the reactions', TypesSortStep], ['energy', 'Heat out or energy in?', EnergyStep]],
    check: { question: 'Which type of reaction is 2AgCl → 2Ag + Cl₂?', choices: [{ value: 'd', label: 'Decomposition' }, { value: 'c', label: 'Combination' }, { value: 'dd', label: 'Double displacement' }], answer: 'd', explanation: 'A single reactant, silver chloride, breaks down into two simpler products.' } },
  'combination-reaction': { section: '1.2.1 Combination Reaction', title: 'Combination reaction', steps: [
    ['lime', 'Quick lime and water', QuicklimeStep], ['one', 'A single product', OneProductStep], ['more', 'More combination reactions', MoreCombinationStep]],
    check: { question: 'Why does the beaker get hot when water is added to quick lime?', choices: [{ value: 'exo', label: 'The reaction releases heat (exothermic)' }, { value: 'endo', label: 'The reaction absorbs heat' }, { value: 'none', label: 'Water is always warm' }], answer: 'exo', explanation: 'CaO + H₂O → Ca(OH)₂ releases a large amount of heat, so it is an exothermic combination reaction.' } },
  'decomposition-reaction': { section: '1.2.2 Decomposition Reaction', title: 'Decomposition reaction', steps: [
    ['feso4', 'Heat ferrous sulphate', FeSO4Step], ['pbno3', 'Heat lead nitrate', LeadNitrateStep], ['water', 'Electrolysis of water', ElectrolysisStep], ['agcl', 'Silver chloride in sunlight', SilverChlorideStep], ['energy', 'Which energy?', DecEnergyStep]],
    check: { question: 'In the electrolysis of water, why is the volume of one gas double the other?', choices: [{ value: 'h', label: 'Water has two hydrogen atoms for each oxygen atom' }, { value: 'b', label: 'Hydrogen bubbles are bigger' }, { value: 'o', label: 'Oxygen dissolves in the tube' }], answer: 'h', explanation: '2H₂O → 2H₂ + O₂: two molecules of hydrogen form for every molecule of oxygen.' } },
  'displacement-reaction': { section: '1.2.3 Displacement Reaction', title: 'Displacement reaction', steps: [
    ['zinc', 'Zinc in copper sulphate', ZincStep], ['compare', 'A zinc plate in copper sulphate', CompareStep], ['who', 'Who displaces copper?', WhoDisplacesStep]],
    check: { question: 'Why does the blue colour of copper sulphate fade when an iron nail is dipped in it?', choices: [{ value: 'fe', label: 'Iron displaces copper, forming iron sulphate' }, { value: 'w', label: 'The nail absorbs water' }, { value: 'cu', label: 'Copper displaces iron' }], answer: 'fe', explanation: 'Iron is more reactive than copper: Fe + CuSO₄ → FeSO₄ + Cu. Iron sulphate solution is pale green.' } },
  'double-displacement-reaction': { section: '1.2.4 Double Displacement Reaction', title: 'Double displacement reaction', steps: [
    ['mix', 'Mix the two solutions', MixStep], ['swap', 'Exchange of ions', SwapStep], ['pbi2', 'Recall Activity 1.2', RecallPbI2Step]],
    check: { question: 'What is the white precipitate formed in Na₂SO₄ + BaCl₂?', choices: [{ value: 'ba', label: 'Barium sulphate, BaSO₄' }, { value: 'na', label: 'Sodium chloride, NaCl' }, { value: 'bc', label: 'Barium chloride, BaCl₂' }], answer: 'ba', explanation: 'Ba²⁺ and SO₄²⁻ form insoluble BaSO₄. Sodium chloride stays dissolved.' } },
  'oxidation-and-reduction': { section: '1.2.5 Oxidation and Reduction', title: 'Oxidation and reduction', steps: [
    ['heat', 'Heat copper in air', HeatCopperStep], ['h2', 'Pass hydrogen over it', HydrogenStep], ['follow', 'Follow the oxygen', FollowOxygenStep], ['quiz', 'Oxidised or reduced?', RedoxQuizStep]],
    check: { question: 'In CuO + H₂ → Cu + H₂O, which substance is oxidised?', choices: [{ value: 'h2', label: 'Hydrogen (H₂)' }, { value: 'cuo', label: 'Copper(II) oxide (CuO)' }, { value: 'cu', label: 'Copper (Cu)' }], answer: 'h2', explanation: 'Hydrogen gains oxygen to form water, so it is oxidised. Copper(II) oxide loses oxygen and is reduced.' } },
  'oxidation-in-everyday-life': { section: '1.3 Oxidation in Everyday Life', title: 'Effects of oxidation in everyday life', steps: [
    ['spot', 'Spot the oxidation', EverydayStep], ['sort', 'Corrosion or rancidity?', EverydaySortStep], ['why', 'What do they share?', EverydayWhyStep]],
    check: { question: 'Which of these is an effect of oxidation?', choices: [{ value: 'r', label: 'Rusting of iron' }, { value: 'm', label: 'Melting of ice' }, { value: 'd', label: 'Dissolving sugar' }], answer: 'r', explanation: 'Rusting is the slow oxidation of iron in moist air. Melting and dissolving are physical changes.' } },
  corrosion: { section: '1.3.1 Corrosion', title: 'Corrosion', steps: [
    ['rust', 'Shiny iron becomes rusty', RustSliderStep], ['metals', 'Other metals corrode', OtherMetalsStep], ['damage', 'Damage by corrosion', DamageStep], ['needs', 'What makes iron rust?', RustNeedsStep]],
    check: { question: 'What colour is the coating on corroded copper?', choices: [{ value: 'g', label: 'Green' }, { value: 'b', label: 'Black' }, { value: 'r', label: 'Reddish brown' }], answer: 'g', explanation: 'Copper gets a green coating. Silver gets a black coating and iron gets reddish-brown rust.' } },
  rancidity: { section: '1.3.2 Rancidity', title: 'Rancidity', steps: [
    ['rancid', 'Chips left in air', RancidStep], ['predict', 'Air or nitrogen?', RancidPredictStep], ['fresh', 'Keep food fresh', KeepFreshStep]],
    check: { question: 'Why do chips makers flush bags with nitrogen?', choices: [{ value: 'oxygen', label: 'To keep oxygen away so fats are not oxidised' }, { value: 'flavour', label: 'To add flavour to the chips' }, { value: 'weight', label: 'To make the chips heavier' }], answer: 'oxygen', explanation: 'Rancidity is the oxidation of fats and oils. Nitrogen replaces the oxygen in the bag, so oxidation slows down.' } },
};

export default function ReactionLab({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['chemical-equations'];
  const steps = lesson.steps.map(([id, title]) => ({ id, title }));
  const [step, setStep] = useState(steps[0].id);
  const Current = lesson.steps.find(([id]) => id === step)?.[2] || lesson.steps[0][2];
  return <div className="rl-lab">
    <Lesson section={lesson.section} title={lesson.title} steps={steps} step={step} onStep={setStep} credits={credits}>
      <Current key={step} />
    </Lesson>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...lesson.check} />
  </div>;
}
