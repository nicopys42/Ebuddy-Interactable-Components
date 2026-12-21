import React, { useState } from 'react';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Picture, Arrow, useDrag } from '../lesson/LessonKit.jsx';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import './EnvironmentLab.css';
import {
  validateChain, NCERT_CHAINS, TROPHIC_NAMES, energyAtLevels, GRASSLAND_WEB, webAfterRemoval,
  MAGNIFICATION_CHAIN, magnification, simulateEcosystem, isBiotic, isCorrectBin, WASTE_ITEMS, remainingFraction,
  wasteToDump, OZONE_REACTIONS, countAtoms, ozoneFraction, uvAtGround,
} from './environmentModel.js';
import pondImg from '../assets/environment/pond.webp';
import aquaticImg from '../assets/environment/aquatic-plants.webp';
import grasslandImg from '../assets/environment/grassland.webp';
import gardenImg from '../assets/environment/garden.webp';
import aquariumImg from '../assets/environment/aquarium.webp';
import grasshopperImg from '../assets/environment/grasshopper.webp';
import frogImg from '../assets/environment/frog.webp';
import snakeImg from '../assets/environment/snake.webp';
import eagleImg from '../assets/environment/eagle.webp';
import mouseImg from '../assets/environment/mouse.webp';
import mushroomImg from '../assets/environment/mushroom.webp';
import smallFishImg from '../assets/environment/small-fish.webp';
import bigFishImg from '../assets/environment/big-fish.webp';
import mealImg from '../assets/environment/meal.webp';
import atmosphereImg from '../assets/environment/atmosphere.webp';
import ozoneHoleImg from '../assets/environment/ozone-hole.webp';
import peelImg from '../assets/environment/peel.webp';
import paperImg from '../assets/environment/paper.webp';
import compostImg from '../assets/environment/compost.webp';
import canImg from '../assets/environment/can.webp';
import stripImg from '../assets/environment/strip.webp';
import kulhadImg from '../assets/environment/kulhad.webp';
import paperCupImg from '../assets/environment/paper-cup.webp';
import plasticCupImg from '../assets/environment/plastic-cup.webp';
import landfillImg from '../assets/environment/landfill.webp';
import credits from '../assets/environment/credits.json';

// NCERT Class 10 Science, Chapter 13: Our Environment. One realistic lesson per topic.

const IMG = {
  pond: { src: pondImg, w: 1000, h: 666 },
  grassland: { src: grasslandImg, w: 1000, h: 666 },
  garden: { src: gardenImg, w: 1000, h: 664 },
  aquarium: { src: aquariumImg, w: 1000, h: 750 },
  atmosphere: { src: atmosphereImg, w: 1000, h: 664 },
  ozoneHole: { src: ozoneHoleImg, w: 1000, h: 914 },
  compost: { src: compostImg, w: 1000, h: 750 },
  landfill: { src: landfillImg, w: 1000, h: 666 },
  kulhad: { src: kulhadImg, w: 1000, h: 750 },
  paperCup: { src: paperCupImg, w: 1000, h: 878 },
  plasticCup: { src: plasticCupImg, w: 1000, h: 710 },
};

// Photo tiles for organisms and waste (square crops of real photos). crop = region of the photo to show.
const TILE = {
  grass: { name: 'Grass', src: grasslandImg, w: 1000, h: 666, crop: { x: 300, y: 420, w: 240, h: 240 } },
  plants: { name: 'Aquatic plants', src: aquaticImg, w: 1000, h: 750, crop: { x: 520, y: 340, w: 380, h: 380 } },
  water: { name: 'Water', src: pondImg, w: 1000, h: 666, crop: { x: 120, y: 420, w: 240, h: 240 } },
  tree: { name: 'Tree', src: pondImg, w: 1000, h: 666, crop: { x: 370, y: 100, w: 280, h: 280 } },
  grasshopper: { name: 'Grasshopper', src: grasshopperImg, w: 1000, h: 680, crop: { x: 280, y: 190, w: 420, h: 420 } },
  frog: { name: 'Frog', src: frogImg, w: 1000, h: 750, crop: { x: 270, y: 150, w: 380, h: 380 } },
  snake: { name: 'Snake', src: snakeImg, w: 1000, h: 602, crop: { x: 430, y: 100, w: 380, h: 380 } },
  eagle: { name: 'Eagle', src: eagleImg, w: 1000, h: 666, crop: { x: 300, y: 40, w: 560, h: 560 } },
  mouse: { name: 'Mouse', src: mouseImg, w: 1000, h: 558, crop: { x: 100, y: 40, w: 480, h: 480 } },
  mushroom: { name: 'Mushroom', src: mushroomImg, w: 1000, h: 750, crop: { x: 260, y: 20, w: 420, h: 420 } },
  smallFish: { name: 'Small fish', src: smallFishImg, w: 1000, h: 730, crop: { x: 180, y: 180, w: 480, h: 480 } },
  bigFish: { name: 'Big fish', src: bigFishImg, w: 1000, h: 750, crop: { x: 180, y: 120, w: 620, h: 620 } },
  human: { name: 'Humans', src: mealImg, w: 1000, h: 690, crop: { x: 20, y: 70, w: 640, h: 620 } },
  peel: { name: 'Fruit peel', src: peelImg, w: 1000, h: 674, crop: { x: 40, y: 40, w: 600, h: 600 } },
  paper: { name: 'Waste paper', src: paperImg, w: 1000, h: 562, crop: { x: 250, y: 60, w: 480, h: 480 } },
  can: { name: 'Metal can', src: canImg, w: 1000, h: 1500, crop: { x: 280, y: 300, w: 560, h: 560 } },
  strip: { name: 'Medicine strip', src: stripImg, w: 1000, h: 666, crop: { x: 300, y: 10, w: 420, h: 420 } },
  cup: { name: 'Plastic cup', src: plasticCupImg, w: 1000, h: 710, crop: { x: 330, y: 160, w: 450, h: 450 } },
};

function Pic({ img, ...rest }) {
  const i = IMG[img];
  return <Picture src={i.src} w={i.w} h={i.h} {...rest} />;
}

function T({ x, y, children, size = 26, anchor = 'start', fill }) {
  return <text x={x} y={y} textAnchor={anchor} className="env-small" style={{ fontSize: size, strokeWidth: size / 4.5, fill }} pointerEvents="none">{children}</text>;
}

// A round photo of a real organism or object, drawn inside a Picture's SVG overlay.
function PhotoDisc({ id, x, y, r = 70, label = true, ring = '#fff', dim = false, children }) {
  const t = TILE[id];
  const crop = t.crop || (() => { const s = Math.min(t.w, t.h); return { x: (t.w - s) / 2, y: (t.h - s) / 2, w: s, h: s }; })();
  const clip = `env-clip-${id}-${Math.round(x)}-${Math.round(y)}`;
  return <g className={dim ? 'env-gone' : undefined}>
    <defs><clipPath id={clip}><circle cx={x} cy={y} r={r} /></clipPath></defs>
    <g clipPath={`url(#${clip})`}>
      <circle cx={x} cy={y} r={r} fill="#e9ecef" />
      <svg x={x - r} y={y - r} width={2 * r} height={2 * r} viewBox={`${crop.x} ${crop.y} ${crop.w} ${crop.h}`} preserveAspectRatio="xMidYMid slice">
        <image href={t.src} width={t.w} height={t.h} />
      </svg>
    </g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={ring} strokeWidth="6" className="env-tile-ring" />
    {label && <T x={x} y={y + r + 34} anchor="middle" size={26}>{t.name}</T>}
    {children}
  </g>;
}

// A photo disc that can be dragged (pointer) or picked with a click / Enter and then dropped on a target.
function DragTile({ id, x, y, r, selected, onSelect, onDrop, onMove }) {
  const [pos, setPos] = useState(null);
  const { dragProps } = useDrag({
    onMove: (p) => { setPos(p); onMove?.(p); },
    onEnd: (p, dist) => { setPos(null); onMove?.(null); if (dist < 8) onSelect(id); else onDrop(id, p); },
  });
  const at = pos || { x, y };
  return <g className="env-tile" role="button" tabIndex={0} aria-pressed={selected} aria-label={`${TILE[id].name}. Press Enter to pick it up, then choose a place.`}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(id); } }} {...dragProps}>
    <PhotoDisc id={id} x={at.x} y={at.y} r={r} ring={selected ? '#287fd1' : '#fff'} />
  </g>;
}

// Drop target (slot or bin) that also accepts a click / Enter for the currently picked tile.
function Target({ label, x, y, w, h, rx = 18, className, onChoose, children }) {
  return <g role="button" tabIndex={0} aria-label={label} className="env-tap" onClick={onChoose}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onChoose(); } }}>
    <rect x={x} y={y} width={w} height={h} rx={rx} className={className} />
    {children}
  </g>;
}
const inside = (p, t) => p && p.x >= t.x && p.x <= t.x + t.w && p.y >= t.y && p.y <= t.y + t.h;

const shuffle = (ids, seed) => ids.map((id, i) => ({ id, k: (i * 7 + seed * 3) % ids.length })).sort((a, b) => a.k - b.k).map((o) => o.id);

/* =============================== 13.1 Ecosystem =============================== */
const ECOS = {
  pond: { label: 'Pond', term: 'Pond: a natural ecosystem', text: 'Water plants, insects, fish and frogs live with the water, mud, sunlight and air of the pond.' },
  grassland: { label: 'Grassland', term: 'Grassland: a natural ecosystem', text: 'Grasses, insects, frogs, snakes and birds interact with the soil, rain, wind and temperature.' },
  garden: { label: 'Garden', term: 'Garden: a human-made ecosystem', text: 'People plant grasses, trees and flowering plants; frogs, insects and birds live there too.' },
  aquarium: { label: 'Aquarium', term: 'Aquarium: a human-made ecosystem', text: 'Fish need water, oxygen and food. With water plants added, it can become self-sustaining.' },
};

function EcosystemsStep() {
  const [eco, setEco] = useState('pond');
  return <>
    <Prompt kicker="Explore">An ecosystem is all the living things in an area together with the non-living surroundings. Look at four.</Prompt>
    <Segments value={eco} onChange={setEco} label="Ecosystem" options={Object.entries(ECOS).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img={eco} alt={`Photograph of a ${ECOS[eco].label.toLowerCase()} ecosystem`} />
    <Caption term={ECOS[eco].term}>{ECOS[eco].text}</Caption>
  </>;
}

const POND_PARTS = [
  { id: 'sunlight', label: 'Sunlight', x: 20, y: 10, w: 330, h: 150 },
  { id: 'air', label: 'Air', x: 690, y: 40, w: 300, h: 150 },
  { id: 'plants', label: 'Tree and grass', x: 380, y: 110, w: 270, h: 230 },
  { id: 'water', label: 'Water', x: 60, y: 430, w: 300, h: 180 },
  { id: 'soil', label: 'Soil of the bank', x: 660, y: 290, w: 320, h: 60 },
];
function BioticStep() {
  const [found, setFound] = useState([]);
  const [last, setLast] = useState(null);
  const tap = (id) => { setLast(id); if (!found.includes(id)) setFound([...found, id]); };
  const p = POND_PARTS.find((x) => x.id === last);
  return <>
    <Prompt kicker="Count">Tap five parts of this pond. Each one is either living (biotic) or non-living (abiotic).</Prompt>
    <Pic img="pond" alt="Photograph of a pond ecosystem; tap its parts" parts={POND_PARTS} onPart={tap} activePart={last}>
      {found.map((id) => { const q = POND_PARTS.find((x) => x.id === id); const bio = isBiotic(id); return <g key={id} pointerEvents="none">
        <rect x={q.x + q.w / 2 - 95} y={q.y + q.h / 2 - 26} width="190" height="52" rx="10" fill={bio ? '#2f8a5b' : '#4a6b8a'} stroke="#fff" strokeWidth="3" />
        <text x={q.x + q.w / 2} y={q.y + q.h / 2 + 9} textAnchor="middle" fill="#fff" style={{ font: '700 24px Inter, system-ui, sans-serif' }}>{bio ? 'Biotic' : 'Abiotic'}</text>
      </g>; })}
    </Pic>
    <Row><span className="lk-count">{found.length} of {POND_PARTS.length} parts</span><Button ghost onClick={() => { setFound([]); setLast(null); }}>Reset</Button></Row>
    {p ? <Caption term={`${p.label}: ${isBiotic(p.id) ? 'biotic (living)' : 'abiotic (non-living)'}`}>{isBiotic(p.id) ? 'Living organisms are the biotic components.' : 'Physical factors such as temperature, rainfall, wind, soil and minerals are abiotic components.'}</Caption>
      : <Caption term="Biotic and abiotic">An ecosystem has biotic components (living organisms) and abiotic components (physical factors).</Caption>}
  </>;
}

const ROLE_BINS = [
  { id: 'producer', label: 'Producers', x: 30, y: 430, w: 300, h: 220 },
  { id: 'consumer', label: 'Consumers', x: 350, y: 430, w: 300, h: 220 },
  { id: 'decomposer', label: 'Decomposers', x: 670, y: 430, w: 300, h: 220 },
];
const ROLE_OF = { grass: 'producer', plants: 'producer', grasshopper: 'consumer', frog: 'consumer', mushroom: 'decomposer', snake: 'consumer' };
const ROLE_TEXT = {
  producer: 'Green plants make food (sugar and starch) from simple substances using sunlight and chlorophyll.',
  consumer: 'Consumers eat the food made by producers, directly or by eating other consumers.',
  decomposer: 'Bacteria and fungi break down dead remains into simple substances that go back to the soil.',
};
function RolesStep() {
  return <DragSort bg="pond" bins={ROLE_BINS} items={Object.keys(ROLE_OF)} correct={(id, bin) => ROLE_OF[id] === bin}
    prompt="Drag each organism into its group. You can also tap an organism, then tap a group."
    done={<Caption term="All sorted">Producers make food, consumers eat it, and decomposers return the nutrients to the soil. Each group depends on the others.</Caption>}
    hint={(id, bin, ok) => ok ? <Caption term={`${TILE[id].name}: ${bin}`}>{ROLE_TEXT[bin]}</Caption> : <Caption tone="warn" term="Not this group">{TILE[id].name} {ROLE_OF[id] === 'producer' ? 'makes its own food using sunlight.' : ROLE_OF[id] === 'decomposer' ? 'grows on dead wood and breaks it down.' : 'eats other organisms for food.'}</Caption>}
    start={<Caption term="Who does what?">Organisms are grouped by how they get their food.</Caption>} />;
}

function AquariumStep() {
  const [days, setDays] = useState(30);
  const [decomposers, setDecomposers] = useState(true);
  const [cleaned, setCleaned] = useState(false);
  const r = simulateEcosystem({ ecosystem: 'aquarium', days, decomposers, cleanedOnDay: cleaned ? Math.max(0, days - 1) : null });
  const pond = simulateEcosystem({ ecosystem: 'pond', days, decomposers });
  const sludge = Math.min(150, r.dead * 6);
  return <>
    <Prompt kicker="Try">Activity 13.1. Let days pass in the aquarium. Then switch off the decomposers.</Prompt>
    <Pic img="aquarium" alt="Photograph of an aquarium with fish and water plants">
      <rect x={AQ.x} y={AQ.bottom - sludge} width={AQ.w} height={sludge} fill="#5b4a2e" opacity=".72" pointerEvents="none" />
      <rect x={AQ.x} y={AQ.top} width={AQ.w} height={AQ.bottom - AQ.top} fill="#6b6b2a" opacity={Math.min(0.45, r.dead / 60)} pointerEvents="none" />
      <T x={AQ.x + 16} y={AQ.bottom - sludge - 12} size={26} fill="#fff">{sludge > 30 ? 'dead remains and waste' : ''}</T>
    </Pic>
    <Slider label="Days since setting up" value={days} min={0} max={60} onChange={(v) => { setDays(v); setCleaned(false); }} format={(x) => `${x} days`} />
    <Row>
      <Button active={decomposers} onClick={() => setDecomposers(!decomposers)}>{decomposers ? 'Decomposers: on' : 'Decomposers: off'}</Button>
      <Button ghost onClick={() => setCleaned(true)}>Clean the aquarium</Button>
    </Row>
    <div className="env-stats"><span>Dead matter <b>{r.dead.toFixed(1)}</b></span><span>Nutrients for plants <b>{r.nutrients.toFixed(1)}</b></span><span>A pond after {days} days <b>{pond.dead.toFixed(1)}</b> dead matter</span></div>
    {!decomposers ? <Caption tone="bad" term="No decomposers">Dead remains pile up and are not broken down, so the soil and water are not replenished with nutrients.</Caption>
      : cleaned ? <Caption term="Cleaned">An aquarium collects extra waste and food, so it must be cleaned now and then. A pond is cleaned by its own decomposers.</Caption>
        : <Caption term="Decomposers at work">Bacteria and fungi break down dead remains into simple substances that plants use again.</Caption>}
  </>;
}
const AQ = { x: 0, top: 60, w: 1000, bottom: 740 };

/* Generic sorting board used for roles and for waste. */
function DragSort({ bg, bins, items, correct, prompt, hint, done, start, veil = 0.45 }) {
  const [placed, setPlaced] = useState({});
  const [picked, setPicked] = useState(null);
  const [last, setLast] = useState(null);
  const [hot, setHot] = useState(null);
  const left = items.filter((id) => !placed[id]);
  const homes = {};
  left.forEach((id, i) => { const perRow = Math.min(left.length, 4); const row = Math.floor(i / perRow); const col = i % perRow; const n = Math.min(perRow, left.length - row * perRow); homes[id] = { x: 500 + (col - (n - 1) / 2) * 235, y: 95 + row * 175 }; });
  const tryPlace = (id, bin) => {
    const ok = correct(id, bin);
    setLast({ id, bin, ok });
    setPicked(null);
    if (ok) setPlaced({ ...placed, [id]: bin });
  };
  const binsAt = (p) => bins.find((b) => inside(p, b));
  const i = IMG[bg];
  return <>
    <Prompt kicker="Try">{prompt}</Prompt>
    <Picture src={i.src} w={i.w} h={i.h} alt="Sorting board on a photograph">
      <rect x="0" y="0" width={i.w} height={i.h} fill="#fff" opacity={veil} pointerEvents="none" />
      {bins.map((b) => {
        const inBin = items.filter((id) => placed[id] === b.id);
        return <Target key={b.id} label={`${b.label}${picked ? `: place ${TILE[picked].name}` : ''}`} x={b.x} y={b.y} w={b.w} h={b.h} className={`env-bin ${b.tone || (b.id === 'non' ? 'non' : 'bio')} ${hot === b.id ? 'hot' : ''}`} onChoose={() => picked && tryPlace(picked, b.id)}>
          <T x={b.x + b.w / 2} y={b.y + 40} anchor="middle" size={28}>{b.label}</T>
          {inBin.map((id, k) => <PhotoDisc key={id} id={id} x={b.x + 60 + (k % 3) * ((b.w - 120) / 2)} y={b.y + 110 + Math.floor(k / 3) * 100} r={40} label={false} />)}
        </Target>;
      })}
      {left.map((id) => <DragTile key={id} id={id} x={homes[id].x} y={homes[id].y} r={62} selected={picked === id}
        onSelect={(tid) => setPicked(picked === tid ? null : tid)}
        onMove={(p) => setHot(binsAt(p)?.id || null)}
        onDrop={(tid, p) => { setHot(null); const b = binsAt(p); if (b) tryPlace(tid, b.id); }} />)}
    </Picture>
    <Row><span className="lk-count">{items.length - left.length} of {items.length} sorted</span>{picked && <span className="lk-count">Picked: {TILE[picked].name}. Now tap a group.</span>}<Button ghost onClick={() => { setPlaced({}); setPicked(null); setLast(null); }}>Reset</Button></Row>
    {left.length === 0 ? done : last ? hint(last.id, last.bin, last.ok) : start}
  </>;
}

/* =============================== 13.1.1 Food chains and webs =============================== */
const CHAIN = NCERT_CHAINS.grassland; // grass → grasshopper → frog → snake → eagle
const SLOT_Y = 520;
const slotX = (k) => 110 + k * 195;

function BuildChainStep() {
  const [slots, setSlots] = useState([null, null, null, null, null]);
  const [picked, setPicked] = useState(null);
  const [hot, setHot] = useState(null);
  const pool = shuffle(CHAIN, 2).filter((id) => !slots.includes(id));
  const full = slots.every(Boolean);
  const result = full ? validateChain(slots) : null;
  const put = (id, k) => { const next = slots.map((s) => (s === id ? null : s)); next[k] = id; setSlots(next); setPicked(null); };
  const slotAt = (p) => { if (!p) return -1; return slots.findIndex((_, k) => Math.hypot(p.x - slotX(k), p.y - SLOT_Y) < 95); };
  return <>
    <Prompt kicker="Try">Build the grassland food chain from NCERT Fig. 13.1. Drag each organism into a circle, starting with the producer. You can also tap an organism, then a circle.</Prompt>
    <Picture src={grasslandImg} w={1000} h={667} alt="Grassland photograph with organisms to arrange into a food chain">
      <rect x="0" y="0" width="1000" height="667" fill="#fff" opacity=".42" pointerEvents="none" />
      {CHAIN.map((_, k) => k > 0 && <Arrow key={k} x1={slotX(k - 1) + 76} y1={SLOT_Y} x2={slotX(k) - 76} y2={SLOT_Y} color={result && k < result.validLength ? '#2f8a5b' : result && k === result.validLength ? '#c2412d' : '#1f2933'} width={6} head={18} />)}
      {slots.map((id, k) => <Target key={k} label={`Place ${k + 1}${picked ? `: put ${TILE[picked].name} here` : ''}`} x={slotX(k) - 72} y={SLOT_Y - 72} w={144} h={144} rx={72} className={`env-slot ${hot === k ? 'hot' : ''}`} onChoose={() => picked && put(picked, k)}>
        {id ? <PhotoDisc id={id} x={slotX(k)} y={SLOT_Y} r={68} ring={result ? (k < result.validLength ? '#2f8a5b' : '#c2412d') : '#fff'} /> : <T x={slotX(k)} y={SLOT_Y + 10} anchor="middle" size={30} fill="#5f6b76">{k + 1}</T>}
      </Target>)}
      {pool.map((id, k) => <DragTile key={id} id={id} x={slotX(k + (5 - pool.length) / 2)} y={170} r={66} selected={picked === id}
        onSelect={(tid) => setPicked(picked === tid ? null : tid)} onMove={(p) => setHot(slotAt(p) >= 0 ? slotAt(p) : null)}
        onDrop={(tid, p) => { setHot(null); const k = slotAt(p); if (k >= 0) put(tid, k); }} />)}
    </Picture>
    <Row><span className="lk-count">{slots.filter(Boolean).length} of 5 placed</span><Button ghost onClick={() => { setSlots([null, null, null, null, null]); setPicked(null); }}>Reset</Button></Row>
    {result ? (result.valid ? <Caption term="A food chain">Grass → grasshopper → frog → snake → eagle. Each organism is eaten by the next one.</Caption>
      : <Caption tone="warn" term="Check the red link">{result.error}</Caption>)
      : <Caption term="Who eats whom?">A food chain is a series of organisms, each feeding on the one before it.</Caption>}
  </>;
}

function TrophicStep() {
  const [pick, setPick] = useState(null);
  const levels = CHAIN.map((id, k) => ({ id, level: k + 1, x: 500, y: 600 - k * 118 }));
  const sel = levels.find((l) => l.id === pick);
  return <>
    <Prompt kicker="Explore">Each step of a food chain is a trophic level. Tap an organism to see its level.</Prompt>
    <Picture src={grasslandImg} w={1000} h={667} alt="Food chain arranged by trophic level on a grassland photograph" zoom={{ x: 0, y: 0, w: 1000, h: 667 }}>
      <rect x="0" y="0" width="1000" height="667" fill="#fff" opacity=".5" pointerEvents="none" />
      {levels.map((l, k) => k > 0 && <Arrow key={l.id} x1={500} y1={levels[k - 1].y - 52} x2={500} y2={l.y + 52} color="#1f2933" width={5} head={16} />)}
      {levels.map((l) => <g key={l.id} role="button" tabIndex={0} className="env-tap" aria-label={`${TILE[l.id].name}, trophic level ${l.level}`} onClick={() => setPick(l.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPick(l.id); } }}>
        <PhotoDisc id={l.id} x={l.x} y={l.y} r={50} label={false} ring={pick === l.id ? '#287fd1' : '#fff'} />
        <T x={l.x + 72} y={l.y + 10} size={28}>{TILE[l.id].name}</T>
        <T x={l.x - 72} y={l.y + 10} size={26} anchor="end" fill={pick === l.id ? '#1f2933' : '#5f6b76'}>Level {l.level}</T>
      </g>)}
    </Picture>
    {sel ? <Caption term={`Level ${sel.level}: ${TROPHIC_NAMES[sel.level - 1]}`}>{sel.level === 1 ? 'Producers fix the Sun’s energy and make it available to consumers.' : sel.level === 2 ? 'Herbivores eat the producers.' : sel.level === 3 ? 'Small carnivores eat the herbivores.' : sel.level === 4 ? 'Larger carnivores eat the small carnivores.' : 'Very little energy is left this high up, so chains rarely go further.'}</Caption>
      : <Caption term="Trophic levels">Producers are at the first level, herbivores at the second, small carnivores at the third and larger carnivores at the fourth.</Caption>}
  </>;
}

function EnergyStep() {
  const [shown, setShown] = useState(1);
  const e = energyAtLevels({ sunlightKJ: 100000, levels: 5 });
  const fmt = (v) => (v >= 1 ? v.toLocaleString('en-IN') : v.toFixed(1));
  return <>
    <Prompt kicker="Count">Plants capture about 1% of 100,000 kJ of sunlight. Pass the energy up the chain, one level at a time.</Prompt>
    <Picture src={grasslandImg} w={1000} h={667} alt="Energy at each level of the grassland food chain">
      <rect x="0" y="0" width="1000" height="667" fill="#fff" opacity=".55" pointerEvents="none" />
      {CHAIN.map((id, k) => {
        const y = 600 - k * 125;
        const on = k < shown;
        const bar = on ? Math.max(8, 520 * Math.log10(e[k] * 10) / 4) : 0;
        return <g key={id}>
          <PhotoDisc id={id} x={90} y={y} r={48} label={false} dim={!on} />
          <rect x={160} y={y - 26} width={bar} height={52} rx={8} fill="#e0a526" opacity=".9" />
          {on && <T x={170 + bar} y={y + 10} size={28}>{fmt(e[k])} kJ</T>}
          {on && k > 0 && <T x={980} y={y + 10} size={24} anchor="end" fill="#a0402d">{fmt(e[k - 1] - e[k])} kJ used or lost as heat</T>}
        </g>;
      })}
      <T x={160} y={40} size={24} fill="#5f6b76">bar length on a log scale</T>
    </Picture>
    <Row><Button onClick={() => setShown(Math.min(5, shown + 1))} disabled={shown === 5}>Pass energy to next level</Button><Button ghost onClick={() => setShown(1)}>Reset</Button></Row>
    {shown === 5 ? <Caption term="The 10 per cent law">Only about 10% of the energy reaches the next level; the rest is lost as heat or used in life processes. So food chains usually have only three or four steps, and energy flows one way.</Caption>
      : <Caption term={`Level ${shown}: ${fmt(e[shown - 1])} kJ`}>{shown === 1 ? 'Green plants capture about 1% of the sunlight that falls on their leaves: 1,000 kJ.' : 'Each level keeps only about one tenth of the energy of the level below.'}</Caption>}
  </>;
}

const WEB_POS = {
  grass: { x: 500, y: 550 }, grasshopper: { x: 290, y: 415 }, mouse: { x: 720, y: 415 },
  frog: { x: 230, y: 250 }, snake: { x: 560, y: 240 }, eagle: { x: 770, y: 85 },
};
function WebStep() {
  const [removed, setRemoved] = useState([]);
  const toggle = (id) => setRemoved(removed.includes(id) ? removed.filter((x) => x !== id) : [...removed, id]);
  const res = webAfterRemoval(removed, GRASSLAND_WEB);
  const gone = new Set([...removed, ...res.starving]);
  const links = Object.entries(GRASSLAND_WEB).flatMap(([id, sp]) => sp.eats.map((food) => [food, id]));
  return <>
    <Prompt kicker="Predict">In a food web, arrows point from the food to the eater. Tap an organism to remove it. Who is affected?</Prompt>
    <Picture src={grasslandImg} w={1000} h={667} alt="Grassland food web; tap an organism to remove it">
      <rect x="0" y="0" width="1000" height="667" fill="#fff" opacity=".45" pointerEvents="none" />
      {links.map(([a, b]) => { const p = WEB_POS[a]; const q = WEB_POS[b]; const L = Math.hypot(q.x - p.x, q.y - p.y); const ux = (q.x - p.x) / L; const uy = (q.y - p.y) / L;
        return <Arrow key={`${a}-${b}`} x1={p.x + ux * 62} y1={p.y + uy * 62} x2={q.x - ux * 62} y2={q.y - uy * 62} color={gone.has(a) || gone.has(b) ? '#b8bec6' : '#1f2933'} width={5} head={18} dashed={gone.has(a) || gone.has(b)} />; })}
      {Object.keys(WEB_POS).map((id) => { const p = WEB_POS[id]; const isGone = gone.has(id); return <g key={id} role="button" tabIndex={0} className="env-tap" aria-pressed={removed.includes(id)} aria-label={`${TILE[id].name}${removed.includes(id) ? ', removed' : ''}`} onClick={() => toggle(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(id); } }}>
        <PhotoDisc id={id} x={p.x} y={p.y} r={56} label={false} dim={isGone} ring={removed.includes(id) ? '#c2412d' : res.mayIncrease.includes(id) ? '#2f8a5b' : '#fff'} />
        <T x={p.x} y={p.y + 88} anchor="middle" size={26}>{TILE[id].name}{removed.includes(id) ? ' (removed)' : res.starving.includes(id) ? ' (starves)' : res.mayIncrease.includes(id) ? ' ↑' : ''}</T>
      </g>; })}
    </Picture>
    <Row><Button ghost onClick={() => setRemoved([])}>Reset</Button></Row>
    {removed.length === 0 ? <Caption term="Food web">Each organism is eaten by two or more kinds of organisms, so food chains branch into a food web.</Caption>
      : res.starving.length ? <Caption tone="bad" term={`${res.starving.map((id) => GRASSLAND_WEB[id].name).join(', ')} starve`}>They have lost every food they eat. Removing a whole trophic level, such as all producers, would harm the whole ecosystem.</Caption>
        : <Caption tone="warn" term="The web holds">{res.fewerFoods.length ? `${res.fewerFoods.map((id) => GRASSLAND_WEB[id].name).join(' and ')} still ${res.fewerFoods.length > 1 ? 'have' : 'has'} other food. ` : ''}{res.mayIncrease.length ? `${res.mayIncrease.map((id) => GRASSLAND_WEB[id].name).join(', ')} may increase in number, as fewer are eaten.` : ''}</Caption>}
  </>;
}

/* =============================== 13.2 Our activities and biological magnification =============================== */
function SprayStep() {
  const [sprayed, setSprayed] = useState(0);
  const drops = Array.from({ length: sprayed * 14 }, (_, k) => ({ x: 40 + (k * 97) % 920, y: 292 + (k * 23) % 44 }));
  const inWater = Array.from({ length: Math.max(0, sprayed - 1) * 10 }, (_, k) => ({ x: 60 + (k * 89) % 880, y: 420 + (k * 41) % 220 }));
  return <>
    <Prompt kicker="Try">Farmers spray pesticides on this rice field beside a pond. Spray the field and see where the chemical goes.</Prompt>
    <Pic img="pond" alt="Photograph of a rice field beside a pond, with pesticide drops drawn on the field and in the water">
      {drops.map((d, k) => <circle key={k} cx={d.x} cy={d.y} r="7" fill="#c2412d" stroke="#fff" strokeWidth="2" pointerEvents="none" />)}
      {inWater.map((d, k) => <circle key={`w${k}`} cx={d.x} cy={d.y} r="6" fill="#c2412d" opacity=".8" pointerEvents="none" />)}
      {sprayed > 0 && <T x={40} y={270} size={26}>field</T>}
      {sprayed >= 2 && <><Arrow x1={720} y1={345} x2={720} y2={440} color="#c2412d" width={6} head={18} /><T x={740} y={420} size={26}>washed into the pond</T></>}
    </Pic>
    <Row><Button onClick={() => setSprayed(Math.min(4, sprayed + 1))} disabled={sprayed === 4}>Spray</Button><Button ghost onClick={() => setSprayed(0)}>Reset</Button></Row>
    {sprayed ? <Caption term="Into the food chain">The chemicals are washed into the soil and water bodies. Plants absorb them with water and minerals, and aquatic plants and animals take them up from the water.</Caption>
      : <Caption term="Pesticides">These chemicals protect crops from pests and diseases, but they are not degradable.</Caption>}
  </>;
}

const MAG_TILES = ['water', 'plants', 'smallFish', 'bigFish', 'human'];
function PredictMagnifyStep() {
  const [guess, setGuess] = useState(null);
  return <>
    <Prompt kicker="Predict">A pond has a little pesticide in its water. Where in this food chain will the chemical be most concentrated?</Prompt>
    <Picture src={pondImg} w={1000} h={750} alt="Pond food chain from water to humans">
      <rect x="0" y="0" width="1000" height="750" fill="#fff" opacity=".55" pointerEvents="none" />
      {MAG_TILES.map((id, k) => <g key={id}>
        {k > 0 && <Arrow x1={110 + (k - 1) * 195 + 66} y1={360} x2={110 + k * 195 - 66} y2={360} color="#1f2933" width={5} head={16} />}
        <g role="button" tabIndex={0} className="env-tap" aria-pressed={guess === id} aria-label={`Guess: ${TILE[id].name}`} onClick={() => setGuess(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setGuess(id); } }}>
          <PhotoDisc id={id} x={110 + k * 195} y={360} r={62} ring={guess === id ? '#287fd1' : '#fff'} />
        </g>
      </g>)}
    </Picture>
    {guess ? <Caption tone={guess === 'human' ? 'good' : 'warn'} term={guess === 'human' ? 'Right: humans' : 'Not quite: humans'}>The chemical is not broken down, so it builds up at every trophic level. Humans are at the top of the chain, so the most collects in our bodies.</Caption>
      : <Caption term="Tap your guess">Think about who eats whom.</Caption>}
  </>;
}

function MagnifyStep() {
  const [level, setLevel] = useState(1);
  const [degradable, setDegradable] = useState(false);
  const ppm = magnification({ waterPpm: 0.02, multiplierPerLevel: 10, degradable });
  const dots = (k) => (ppm[k] <= 0 ? 0 : Math.min(40, Math.round(3 * 2 ** k)));
  return <>
    <Prompt kicker="Count">Count the pesticide up the chain, one level at a time.</Prompt>
    <Picture src={pondImg} w={1000} h={750} alt="Pesticide dots growing at each level of a pond food chain">
      <rect x="0" y="0" width="1000" height="750" fill="#fff" opacity=".55" pointerEvents="none" />
      {MAG_TILES.map((id, k) => { const x = 110 + k * 195; const on = k < level; return <g key={id}>
        {k > 0 && <Arrow x1={x - 195 + 66} y1={300} x2={x - 66} y2={300} color="#1f2933" width={5} head={16} />}
        <PhotoDisc id={id} x={x} y={300} r={62} label dim={!on} />
        {on && Array.from({ length: dots(k) }, (_, d) => <circle key={d} cx={x - 60 + (d % 6) * 24} cy={470 + Math.floor(d / 6) * 24} r="8" fill="#c2412d" stroke="#fff" strokeWidth="2" />)}
        {on && <T x={x} y={455} anchor="middle" size={24}>{ppm[k] >= 1 ? ppm[k].toFixed(0) : ppm[k] === 0 ? '0' : ppm[k].toFixed(2)} ppm</T>}
      </g>; })}
      <T x={20} y={735} size={24} fill="#5f6b76">Illustrative: ×10 at each level</T>
    </Picture>
    <Row>
      <Button onClick={() => setLevel(Math.min(5, level + 1))} disabled={level === 5}>Count next level</Button>
      <Button ghost onClick={() => setLevel(1)}>Reset</Button>
      <Button active={degradable} onClick={() => setDegradable(!degradable)}>{degradable ? 'Chemical breaks down' : 'Chemical does not break down'}</Button>
    </Row>
    {degradable ? <Caption term="A degradable chemical">If the chemical broke down, it would not build up along the chain.</Caption>
      : level === 5 ? <Caption term="Biological magnification">The chemical accumulates progressively at each trophic level, so humans at the top get the highest concentration. Washing food cannot always remove it.</Caption>
        : <Caption term={`${MAGNIFICATION_CHAIN[level - 1]}: ${ppm[level - 1]} ppm`}>Each level eats many of the level below, and keeps their pesticide.</Caption>}
  </>;
}

/* =============================== 13.2.1 Ozone layer =============================== */
function AtmosphereStep() {
  const [part, setPart] = useState('whole');
  const P = ATMOS[part];
  return <>
    <Prompt kicker="Explore">Earth's atmosphere seen edge-on from the International Space Station. Tap a layer to zoom in.</Prompt>
    <Segments value={part} onChange={setPart} options={Object.entries(ATMOS).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img="atmosphere" alt="Photograph from the Space Station of Earth's atmosphere seen edge-on, clouds below and space above" zoom={P.zoom} ring={P.ring} maxHeight={460} />
    <Caption term={P.term}>{P.text}</Caption>
  </>;
}
const ATMOS = {
  whole: { label: 'Atmosphere', zoom: null, ring: null, term: 'A thin blanket of air', text: 'The air around the Earth has layers. Clouds and weather are in the lowest layer; above it the air gets thinner until it fades into black space.' },
  low: { label: 'Where we live', zoom: { x: 0, y: 330, w: 1000, h: 334 }, ring: { cx: 500, cy: 490, rx: 470, ry: 140 }, term: 'The lowest layer', text: 'We live and breathe here. O₂, which we call oxygen, is needed by all aerobic life. Ozone at ground level is a deadly poison.' },
  ozone: { label: 'Ozone layer', zoom: { x: 0, y: 150, w: 1000, h: 220 }, ring: { cx: 500, cy: 262, rx: 470, ry: 52 }, term: 'Ozone layer (higher up)', text: 'Higher in the atmosphere, above the clouds, ozone (O₃) shields the surface of the Earth from the Sun’s ultraviolet (UV) radiation. The ozone itself cannot be seen in the photo.' },
};

function OzoneFormStep() {
  const [phase, setPhase] = useState(0);
  const atoms = OZONE_SCENE[phase];
  const reaction = OZONE_REACTIONS[Math.max(0, phase - 1)];
  const balanced = JSON.stringify(countAtoms(reaction.reactants)) === JSON.stringify(countAtoms(reaction.products));
  return <>
    <Prompt kicker="Try">Shine UV light on oxygen high in the atmosphere and watch ozone form.</Prompt>
    <Pic img="atmosphere" alt="Oxygen atoms forming ozone high in the atmosphere, drawn on a Space Station photograph" zoom={{ x: 0, y: 20, w: 1000, h: 330 }}>
      {phase >= 1 && [200, 420, 640].map((x) => <Arrow key={x} x1={x} y1={40} x2={x + 50} y2={170} color="#c9a7ff" width={6} head={18} />)}
      {phase >= 1 && <T x={140} y={70} size={28}>UV</T>}
      {atoms.map((m, k) => <g key={k}>{m.atoms.map((a, j) => <g key={j}><circle cx={a.x} cy={a.y} r="26" fill="#d0342c" stroke="#fff" strokeWidth="4" /><text x={a.x} y={a.y + 9} textAnchor="middle" fill="#fff" style={{ font: '700 24px Inter, system-ui, sans-serif' }} pointerEvents="none">O</text></g>)}
        <T x={m.atoms[0].x} y={m.atoms[0].y + 70} size={26} anchor="start">{m.label}</T></g>)}
    </Pic>
    <Row><Button onClick={() => setPhase(Math.min(2, phase + 1))} disabled={phase === 2}>{phase === 0 ? 'Shine UV' : 'Join O to O₂'}</Button><Button ghost onClick={() => setPhase(0)}>Reset</Button></Row>
    <div className="env-stats"><span>{phase === 0 ? 'O₂ molecules' : reaction.text}</span>{phase > 0 && <span>Atoms balanced: <b>{balanced ? 'yes' : 'no'}</b></span>}</div>
    {phase === 0 ? <Caption term="Oxygen (O₂)">Two oxygen atoms joined together.</Caption>
      : phase === 1 ? <Caption term="UV splits O₂">High-energy UV radiation splits some O₂ molecules into free oxygen atoms (O).</Caption>
        : <Caption term="Ozone (O₃)">Each free oxygen atom joins an O₂ molecule to form ozone, a molecule of three oxygen atoms.</Caption>}
  </>;
}
const mol = (x, y, n, label) => ({ label, atoms: Array.from({ length: n }, (_, k) => ({ x: x + k * 46, y })) });
const OZONE_SCENE = [
  [mol(180, 210, 2, 'O₂'), mol(450, 250, 2, 'O₂'), mol(720, 210, 2, 'O₂')],
  [mol(160, 210, 1, 'O'), mol(290, 210, 1, 'O'), mol(450, 250, 2, 'O₂'), mol(720, 210, 2, 'O₂')],
  [mol(380, 250, 3, 'O₃'), mol(660, 210, 3, 'O₃')],
];

function CfcStep() {
  const [cfc, setCfc] = useState(0);
  const oz = ozoneFraction(cfc);
  const uv = uvAtGround(oz);
  const arrows = 8;
  const through = Math.round(arrows * uv / 100);
  return <>
    <Prompt kicker="Try">CFCs from old refrigerators and fire extinguishers reach the ozone layer. Add more CFCs.</Prompt>
    <Pic img="atmosphere" alt="UV rays passing through a thinning ozone layer, drawn on a Space Station photograph of the atmosphere">
      <rect x="0" y={ATM.ozoneY - 40} width="1000" height="80" fill="#5aa0d8" opacity={0.15 + 0.5 * oz} pointerEvents="none" />
      {Array.from({ length: arrows }, (_, k) => { const x = 80 + k * 118; const pass = k < through; return <Arrow key={k} x1={x} y1={20} x2={x + 40} y2={pass ? 640 : ATM.ozoneY - 20} color="#7b4fd0" width={5} head={16} />; })}
      <T x={20} y={ATM.ozoneY - 50} size={26}>ozone layer</T>
    </Pic>
    <Slider label="CFCs released" value={cfc} min={0} max={100} onChange={setCfc} left="None" right="A lot" />
    <div className="env-stats"><span>Ozone left <b>{Math.round(oz * 100)}%</b></span><span>UV reaching the ground <b>{uv}</b> (relative)</span></div>
    <Caption tone={cfc > 30 ? 'bad' : 'good'} term={cfc > 30 ? 'More UV reaches us' : 'The layer absorbs UV'}>{cfc > 30 ? 'UV radiation is highly damaging; for example, it can cause skin cancer. In 1987 UNEP got countries to freeze CFC production at 1986 levels, and refrigerators are now made CFC-free.' : 'The ozone layer absorbs most of the harmful UV radiation from the Sun.'} (Illustrative model.)</Caption>
  </>;
}
const ATM = { ozoneY: 262 };

function OzoneHoleStep() {
  const [part, setPart] = useState('whole');
  const P = OZH[part];
  return <>
    <Prompt kicker="Observe">A satellite map of ozone over Antarctica in 1998. Tap to look closer.</Prompt>
    <Segments value={part} onChange={setPart} label="Region" options={Object.entries(OZH).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img="ozoneHole" alt="NASA satellite map of the ozone hole over Antarctica, 1 October 1998" zoom={P.zoom} ring={P.ring} maxHeight={440} />
    <Caption tone={part === 'hole' ? 'bad' : 'good'} term={P.term}>{P.text}</Caption>
  </>;
}
const OZH = {
  whole: { label: 'Whole map', zoom: null, ring: null, term: 'Ozone over the South Pole', text: 'Colours show how much ozone is above each place, from purple (little) to red (a lot).' },
  hole: { label: 'Ozone hole', zoom: { x: 330, y: 300, w: 520, h: 520 }, ring: { cx: 590, cy: 560, rx: 230, ry: 240 }, term: 'The ozone hole', text: 'Over Antarctica the ozone is very thin. The amount of ozone began to drop sharply in the 1980s, linked to CFCs.' },
  scale: { label: 'Colour scale', zoom: { x: 0, y: 780, w: 300, h: 134 }, ring: null, term: 'Dobson units', text: 'The scale measures the amount of ozone. Purple, about 100–200, is the hole; green to red, 300–500, is normal or thick.' },
};

/* =============================== 13.2.2 Garbage =============================== */
const WASTE_TILES = ['peel', 'paper', 'can', 'strip', 'cup'];
const WASTE_MODEL = { peel: 'peel', paper: 'paper', can: 'can', strip: 'strip', cup: 'cup' };
const WASTE_BINS = [
  { id: 'bio', label: 'Biodegradable', x: 40, y: 430, w: 440, h: 220 },
  { id: 'non', label: 'Non-biodegradable', x: 520, y: 430, w: 440, h: 220 },
];
function SortWasteStep() {
  return <DragSort bg="landfill" bins={WASTE_BINS} items={WASTE_TILES} correct={(id, bin) => isCorrectBin(WASTE_MODEL[id], bin)} veil={0.55}
    prompt="Sort the waste. Drag each item into a bin, or tap an item and then a bin."
    done={<Caption term="Sorted">Biodegradable waste is broken down by bacteria and other saprophytes. Plastics, metal and medicine strips are not, so they persist for a long time.</Caption>}
    hint={(id, bin, ok) => ok ? <Caption term={TILE[id].name}>{bin === 'bio' ? 'Broken down by biological processes.' : 'Not broken down by bacteria; it stays for a long time.'}</Caption>
      : <Caption tone="warn" term="Other bin">{isCorrectBin(WASTE_MODEL[id], 'bio') ? `${TILE[id].name} is broken down by microorganisms.` : `Bacteria have no enzymes to break down ${TILE[id].name.toLowerCase()}.`}</Caption>}
    start={<Caption term="Activity 13.5">Collect the waste from a day at home. Which items will change over time?</Caption>} />;
}

function BuryStep() {
  const [days, setDays] = useState(0);
  const items = WASTE_TILES.map((id) => ({ id, item: WASTE_ITEMS.find((w) => w.id === WASTE_MODEL[id]) }));
  const fastest = items.filter((x) => x.item.bio).sort((a, b) => a.item.daysToBreak - b.item.daysToBreak)[0];
  return <>
    <Prompt kicker="Observe">Activity 13.5. The waste is buried in moist soil. Move time forward and observe every 15 days.</Prompt>
    <Pic img="compost" alt="Photograph of grass cuttings and kitchen waste in a compost bin">
      <rect x="0" y="0" width={IMG.compost.w} height={IMG.compost.h} fill="#3a2a17" opacity=".25" pointerEvents="none" />
      {items.map(({ id, item }, k) => { const f = remainingFraction(item, days); const x = 170 + (k % 3) * 330; const y = 170 + Math.floor(k / 3) * 330;
        return <g key={id}><g opacity={0.15 + 0.85 * f}><PhotoDisc id={id} x={x} y={y} r={30 + 62 * f} label={false} /></g>
          <T x={x} y={y + 125} anchor="middle" size={26}>{TILE[id].name}</T>
          <T x={x} y={y + 157} anchor="middle" size={24}>{item.bio ? `${Math.round(f * 100)}% left` : 'unchanged'}</T></g>; })}
    </Pic>
    <Slider label="Days buried" value={days} min={0} max={180} step={15} onChange={setDays} format={(x) => `${x} days`} left="Day 0" right="180 days" />
    {days === 0 ? <Caption term="Day 0">Keep the pit moist and look every 15 days.</Caption>
      : <Caption term={days >= 75 ? 'Biodegradable items are gone' : `Fastest: ${TILE[fastest.id].name.toLowerCase()}`}>Kitchen waste and paper change form and break down. The plastic cup, metal can and medicine strip remain unchanged. (Times are illustrative.)</Caption>}
  </>;
}

const CUPS = {
  plasticCup: { label: 'Plastic cup', term: 'Disposable plastic cups', text: 'Hailed as hygienic, but millions are thrown away every day and they are non-biodegradable.' },
  kulhad: { label: 'Kulhad', term: 'Kulhads (clay cups)', text: 'Suggested as an alternative, but making kulhads on a large scale would mean losing fertile top-soil.' },
  paperCup: { label: 'Paper cup', term: 'Disposable paper cups', text: 'Now used in trains. Paper is biodegradable, so these cups break down far more easily than plastic.' },
};
function CupsStep() {
  const [cup, setCup] = useState('plasticCup');
  return <>
    <Prompt kicker="Think">Disposable cups in trains. Compare the three choices from the NCERT box.</Prompt>
    <Segments value={cup} onChange={setCup} label="Cup" options={Object.entries(CUPS).map(([value, o]) => ({ value, label: o.label }))} />
    <Pic img={cup} maxHeight={420} alt={`Photograph of a ${CUPS[cup].label.toLowerCase()}`} />
    <Caption tone={cup === 'paperCup' ? 'good' : 'warn'} term={CUPS[cup].term}>{CUPS[cup].text}</Caption>
  </>;
}

function ReduceStep() {
  const [clothBag, setClothBag] = useState(false);
  const [compost, setCompost] = useState(false);
  const [recycle, setRecycle] = useState(false);
  const w = wasteToDump({ clothBag, compost, recycle });
  const full = wasteToDump().total;
  const h = 520 * (w.total / full);
  return <>
    <Prompt kicker="Try">This heap is one home's daily waste on its way to the dump. Make changes and watch the heap.</Prompt>
    <Pic img="landfill" alt="Photograph of a garbage dump with a meter for the waste sent there">
      <rect x="840" y="80" width="110" height="540" rx="12" fill="#fff" fillOpacity=".85" stroke="#1f2933" strokeWidth="3" />
      <rect x="850" y={610 - h} width="90" height={h} rx="8" fill="#a0402d" />
      <T x={895} y={60} anchor="middle" size={24} fill="#fff">to dump</T>
      <T x={895} y={600 - h} anchor="middle" size={28}>{w.total}</T>
    </Pic>
    <Row>
      <Button active={clothBag} onClick={() => setClothBag(!clothBag)}>Carry a cloth bag</Button>
      <Button active={compost} onClick={() => setCompost(!compost)}>Compost kitchen waste</Button>
      <Button active={recycle} onClick={() => setRecycle(!recycle)}>Send paper, bottles, cans to recycle</Button>
    </Row>
    <div className="env-stats"><span>Waste to dump <b>{w.total}</b> of {full} units</span><span>Non-biodegradable <b>{w.nonBio}</b></span></div>
    <Caption term={w.total === 0 ? 'Nothing to the dump' : 'Reduce, reuse, recycle'}>{w.total === 0 ? 'Every change helped. Local bodies can also treat biodegradable and non-biodegradable waste separately.' : 'Separate biodegradable and non-biodegradable waste, and choose things that make less waste. (Illustrative units.)'}</Caption>
  </>;
}

/* =============================== Lessons per topic =============================== */
const LESSONS = {
  'ecosystem-components': { section: '13.1 Ecosystem — what are its components?', title: 'Ecosystem', steps: [['types', 'Ecosystems around us', EcosystemsStep], ['parts', 'Living and non-living parts', BioticStep], ['roles', 'Producers, consumers and decomposers', RolesStep], ['aquarium', 'An aquarium and its decomposers', AquariumStep]] },
  'food-chains-webs': { section: '13.1.1 Food chains and webs', title: 'Food chains and webs', steps: [['build', 'Build a food chain', BuildChainStep], ['levels', 'Trophic levels', TrophicStep], ['energy', 'Energy passed up the chain', EnergyStep], ['web', 'A food web', WebStep]] },
  'human-activities-environment': { section: '13.2 How do our activities affect the environment?', title: 'Our activities and the environment', steps: [['spray', 'Pesticides on crops', SprayStep], ['predict', 'Where does it collect?', PredictMagnifyStep], ['magnify', 'Biological magnification', MagnifyStep]] },
  'ozone-layer-depletion': { section: '13.2.1 Ozone layer and how it is getting depleted', title: 'The ozone layer', steps: [['layer', 'Where is the ozone layer?', AtmosphereStep], ['form', 'How ozone forms', OzoneFormStep], ['cfc', 'CFCs thin the layer', CfcStep], ['hole', 'The ozone hole', OzoneHoleStep]] },
  'managing-garbage': { section: '13.2.2 Managing the garbage we produce', title: 'Managing garbage', steps: [['sort', 'Biodegradable or not?', SortWasteStep], ['bury', 'Bury and wait', BuryStep], ['cups', 'Disposable cups in trains', CupsStep], ['reduce', 'Less waste to the dump', ReduceStep]] },
};

const CHECKS = {
  'ecosystem-components': { question: 'What is the role of decomposers in an ecosystem?', choices: [{ value: 'break', label: 'They break down dead remains into simple substances that plants use again' }, { value: 'make', label: 'They make food from sunlight' }, { value: 'eat', label: 'They eat living herbivores' }], answer: 'break', explanation: 'Bacteria and fungi break complex organic substances into simple inorganic substances that go into the soil.' },
  'food-chains-webs': { question: 'Which of these is a food chain? (NCERT Exercise 2)', choices: [{ value: 'a', label: 'Grass, wheat and mango' }, { value: 'b', label: 'Grass, goat and human' }, { value: 'c', label: 'Goat, cow and elephant' }, { value: 'd', label: 'Grass, fish and goat' }], answer: 'b', explanation: 'Grass is eaten by the goat, and the goat is eaten by humans. Each link is an eater and its food.' },
  'human-activities-environment': { question: 'Where is the concentration of a non-degradable pesticide highest?', choices: [{ value: 'producers', label: 'In the producers' }, { value: 'top', label: 'At the top of the food chain, in humans' }, { value: 'same', label: 'It is the same at every level' }], answer: 'top', explanation: 'The chemical accumulates at each trophic level; this is biological magnification.' },
  'ozone-layer-depletion': { question: 'Why is damage to the ozone layer a cause for concern?', choices: [{ value: 'uv', label: 'More harmful UV radiation reaches the Earth' }, { value: 'oxygen', label: 'We will run out of oxygen to breathe' }, { value: 'rain', label: 'It stops rainfall' }], answer: 'uv', explanation: 'The ozone layer shields the Earth from UV radiation, which can cause skin cancer.' },
  'managing-garbage': { question: 'Which of these are environment-friendly practices? (NCERT Exercise 3)', choices: [{ value: 'a', label: 'Carrying cloth bags when shopping' }, { value: 'b', label: 'Switching off unnecessary lights and fans' }, { value: 'c', label: 'Walking to school instead of being dropped on a scooter' }, { value: 'all', label: 'All of the above' }], answer: 'all', explanation: 'Each one cuts waste or saves energy, so all three are environment-friendly.' },
};

export default function EnvironmentLab({ topicId, onSimulationActivity }) {
  const id = LESSONS[topicId] ? topicId : 'ecosystem-components';
  const lesson = LESSONS[id];
  const steps = lesson.steps.map(([sid, title]) => ({ id: sid, title }));
  const [step, setStep] = useState(steps[0].id);
  const current = lesson.steps.find(([sid]) => sid === step) || lesson.steps[0];
  const StepView = current[2];
  return <div className="env-lab">
    <Lesson section={lesson.section} title={lesson.title} steps={steps} step={step} onStep={setStep} credits={credits}>
      <StepView key={`${id}-${step}`} />
    </Lesson>
    <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...CHECKS[id]} />
  </div>;
}
