import React, { useCallback, useRef, useState } from 'react';
import './HumanBodyLevel.css';
import { GameStage, ToolTile, PartLabel, SceneFeedback, useGameLoop, useGoals, useFeedback, useSvgDrag, prefersReducedMotion } from '../game/GameKit.jsx';
import { BODY_ORGANS, BODY_SYSTEMS, dropOrgan, systemMissing } from './lifeProcessesModel.js';

// Level: build a human body. Drag each organ from the shelf to its place, then switch the
// body systems on and watch the organs work together.

const GOALS = [
  { id: 'five', label: 'Put 5 organs in their places' },
  { id: 'all', label: 'Put all 9 organs in the body' },
  { id: 'systems', label: 'Switch on breathing, blood flow, digestion and urine making' },
  { id: 'learn', label: 'Tap 4 organs in the body to learn their job' },
];

const ORGAN = Object.fromEntries(BODY_ORGANS.map((o) => [o.id, o]));

// The body is drawn 1.2× larger than its own units, anchored at the top of the head.
const BODY_K = 1.2;
const BODY_T = `translate(300 14) scale(${BODY_K}) translate(-300 -14)`;
const toBody = (p) => ({ x: 300 + (p.x - 300) / BODY_K, y: 14 + (p.y - 14) / BODY_K });
const toScene = (p) => ({ x: 300 + (p.x - 300) * BODY_K, y: 14 + (p.y - 14) * BODY_K });

// Each organ's size relative to its art, so organs keep life-like proportions.
const ORGAN_SCALE = { lungs: 'scale(1.7 1.2)', heart: 'scale(0.8)', liver: 'scale(1.45 1.35)', stomach: 'scale(1.1)', kidneys: 'scale(1.1)', 'large-intestine': 'scale(1.3 1.1)', 'small-intestine': 'scale(1.3)', bladder: 'scale(1.05)' };

// Shelf cells (3 × 3) and the scale each organ is shown at on the shelf.
const SHELF = [
  ['brain', 592, 96], ['lungs', 690, 100], ['heart', 784, 96],
  ['liver', 592, 236], ['stomach', 690, 232], ['kidneys', 778, 236],
  ['small-intestine', 592, 372], ['large-intestine', 690, 366], ['bladder', 784, 376],
];
const SHELF_POS = Object.fromEntries(SHELF.map(([id, x, y]) => [id, { x, y }]));
const SHELF_SCALE = { brain: 0.95, lungs: 0.52, heart: 1.05, liver: 0.62, stomach: 0.9, kidneys: 0.46, 'small-intestine': 0.7, 'large-intestine': 0.62, bladder: 1.3 };

// Paint order inside the body: organs behind first.
const BODY_ORDER = ['large-intestine', 'kidneys', 'small-intestine', 'liver', 'stomach', 'bladder', 'lungs', 'heart', 'brain'];

/* ---------------- Organ art (centred on 0,0) ---------------- */

const LUNG = 'M-4-40C-18-40-30-12-31 18C-32 36-22 44-8 40C-1 38 2 31 2 21L2-33C2-38-0-40-4-40Z';
const HEART = 'M0 26C-20 13-28 0-27-11C-26-23-12-27-4-20C-1-17 1-15 3-18C11-27 27-22 27-8C27 6 16 16 0 26Z';
const BEAN = 'M1-18C11-20 16-10 14 0C12 12 6 20-2 18C-9 16-7 8-4 4C-2 0-7-4-7-9C-7-14-4-17 1-18Z';

function OrganArt(props) {
  return <g transform={ORGAN_SCALE[props.id] || undefined}><OrganShape {...props} /></g>;
}

function OrganShape({ id, working = false, fill = 0 }) {
  switch (id) {
    case 'brain': return <g className={working ? 'hb-think' : ''}>
      <path d="M-34 6C-38-14-24-28-6-28C4-34 22-32 30-20C40-10 38 8 28 16C20 26 4 26-4 22C-16 28-32 22-34 6Z" fill="url(#gk-brain)" stroke="#9c5f5b" strokeWidth="1.6" />
      <path d="M-24-6C-18-14-10-8-4-14S8-20 14-12M-26 8C-18 2-12 10-4 4S10 0 16 8M20-16C26-10 22-2 28 2M-10 18C-4 12 4 18 10 14M0-24C2-18-4-14 0-8" fill="none" stroke="#b07470" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 18C14 24 22 24 26 18" fill="#d99a95" stroke="#9c5f5b" strokeWidth="1.2" />
      <ellipse cx="-14" cy="-16" rx="12" ry="6" fill="#fff" opacity=".28" />
    </g>;
    case 'lungs': return <g>
      <path d="M0-64V-42M0-42L-14-26M0-42L14-26" stroke="#d9c6b8" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M0-64V-42M0-42L-14-26M0-42L14-26" stroke="#b9a596" strokeWidth="1.2" strokeDasharray="2 3" fill="none" />
      <g transform="translate(-6 0)"><g className={working ? 'hb-breathe' : ''}><path d={LUNG} fill="url(#gk-organ-pink)" stroke="#a5605a" strokeWidth="1.6" /><path d="M-2-28L-14-10M-6-14L-22 8M-10 4L-18 26" stroke="#c07d75" strokeWidth="1.4" fill="none" strokeLinecap="round" /><ellipse cx="-16" cy="-18" rx="6" ry="12" fill="#fff" opacity=".3" /></g></g>
      <g transform="translate(6 0) scale(-1 1)"><g className={working ? 'hb-breathe' : ''}><path d={LUNG} fill="url(#gk-organ-pink)" stroke="#a5605a" strokeWidth="1.6" /><path d="M-2-28L-14-10M-6-14L-22 8M-10 4L-18 26" stroke="#c07d75" strokeWidth="1.4" fill="none" strokeLinecap="round" /></g></g>
    </g>;
    case 'heart': return <g className={working ? 'hb-beat' : ''}>
      <path d="M-6-20C-8-30-4-36 4-36C12-36 14-30 12-22" fill="none" stroke="#b8362f" strokeWidth="6" strokeLinecap="round" />
      <path d="M-14-16L-16-30" stroke="#4a64a3" strokeWidth="5" strokeLinecap="round" />
      <g transform="rotate(-18)"><path d={HEART} fill="url(#gk-heart-o2)" stroke="#7d2524" strokeWidth="1.6" /><path d="M-2-14C-4 0 2 10 0 22" stroke="#7d2524" strokeOpacity=".45" strokeWidth="1.4" fill="none" /><ellipse cx="-12" cy="-10" rx="6" ry="8" fill="#fff" opacity=".3" /></g>
    </g>;
    case 'liver': return <g>
      <path d="M-42-8C-30-22 20-24 40-12C46-8 44 0 36 6C20 18-20 22-38 12C-46 8-48-2-42-8Z" fill="url(#gk-liver)" stroke="#4a1813" strokeWidth="1.6" />
      <path d="M2-18C0-6 4 4 0 14" stroke="#4a1813" strokeOpacity=".5" strokeWidth="1.4" fill="none" />
      <ellipse cx="14" cy="12" rx="7" ry="5" fill="#6aa84f" stroke="#3d6d2c" strokeWidth="1.2" />
      <ellipse cx="-22" cy="-8" rx="12" ry="4" fill="#fff" opacity=".2" />
    </g>;
    case 'stomach': return <g className={working ? 'hb-churn' : ''}>
      <path d="M-8-36C-8-40-2-42 0-36L2-28" fill="none" stroke="#d29a8e" strokeWidth="8" strokeLinecap="round" />
      <path d="M-6-30C2-34 10-30 10-22C10-14 4-10 8-2C14 8 26 6 30 16C34 30 18 40 0 36C-18 32-24 18-18 8C-14 0-14-10-12-20C-12-26-10-29-6-30Z" fill="url(#gk-organ-pink)" stroke="#a5605a" strokeWidth="1.6" />
      <path d="M-10 12C-2 20 12 24 22 20M-8 0C0 8 10 10 18 10" stroke="#c07d75" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <ellipse cx="-8" cy="-14" rx="4" ry="9" fill="#fff" opacity=".35" />
    </g>;
    case 'small-intestine': return <g>
      <path d="M-28-22C-10-32 10-12 28-22C40-10 12-6-10-8C-34-6-34 8-10 6C14 4 34 10 26 22C10 32-20 26-28 16" fill="none" stroke="#a5605a" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-28-22C-10-32 10-12 28-22C40-10 12-6-10-8C-34-6-34 8-10 6C14 4 34 10 26 22C10 32-20 26-28 16" fill="none" stroke="#f2b3a6" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-28-22C-10-32 10-12 28-22" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="2" />
    </g>;
    case 'large-intestine': return <g>
      <path d="M-36 34V-24C-36-34-28-38-18-38H18C28-38 36-34 36-24V30C36 40 28 44 12 44L0 52V58" fill="none" stroke="#8a4b40" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-36 34V-24C-36-34-28-38-18-38H18C28-38 36-34 36-24V30C36 40 28 44 12 44L0 52V58" fill="none" stroke="#d99582" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-36 34V-24C-36-34-28-38-18-38H18C28-38 36-34 36-24V30C36 40 28 44 12 44" fill="none" stroke="#a9604f" strokeWidth="12" strokeDasharray="1.5 9" />
      <path d="M-36 40C-40 46-40 52-34 54" fill="none" stroke="#d99582" strokeWidth="6" strokeLinecap="round" />
    </g>;
    case 'kidneys': return <g>
      {[-50, 50].map((x) => <g key={x} transform={`translate(${x} 0) scale(${x < 0 ? -1 : 1} 1)`}>
        <path d={BEAN} fill="url(#gk-muscle)" stroke="#5e1b1a" strokeWidth="1.5" />
        <path d="M-5 -2C-2 0-2 4-5 6" stroke="#f3d1a1" strokeWidth="2.2" fill="none" />
        <ellipse cx="6" cy="-8" rx="3" ry="6" fill="#fff" opacity=".3" />
      </g>)}
    </g>;
    case 'bladder': return <g>
      <clipPath id="hb-bladder-clip"><path d="M-17-10C-17-19 17-19 17-10C19 4 10 15 0 15C-10 15-19 4-17-10Z" /></clipPath>
      <path d="M-17-10C-17-19 17-19 17-10C19 4 10 15 0 15C-10 15-19 4-17-10Z" fill="#f4d3c8" stroke="#a5605a" strokeWidth="1.6" />
      <rect x="-20" y={15 - 32 * fill} width="40" height="32" fill="#efcf55" opacity=".85" clipPath="url(#hb-bladder-clip)" />
      <path d="M0 15V22" stroke="#a5605a" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="-7" cy="-8" rx="4" ry="5" fill="#fff" opacity=".4" />
    </g>;
    default: return null;
  }
}

// Faint outline of where an organ goes.
const GHOST = {
  brain: <ellipse rx="34" ry="26" />,
  lungs: <path d="M-36-40C-50-30-56 10-52 34C-48 46-30 46-14 38V-30C-18-40-28-44-36-40ZM36-40C50-30 56 10 52 34C48 46 30 46 14 38V-30C18-40 28-44 36-40Z" />,
  heart: <path d={HEART} transform="rotate(-18)" />,
  liver: <path d="M-42-8C-30-22 20-24 40-12C46-8 44 0 36 6C20 18-20 22-38 12C-46 8-48-2-42-8Z" />,
  stomach: <path d="M-6-30C2-34 10-30 10-22C10-14 4-10 8-2C14 8 26 6 30 16C34 30 18 40 0 36C-18 32-24 18-18 8C-14 0-14-10-12-20Z" />,
  kidneys: <g><ellipse cx="-50" rx="12" ry="19" /><ellipse cx="50" rx="12" ry="19" /></g>,
  'large-intestine': <path d="M-36 34V-24C-36-34-28-38-18-38H18C28-38 36-34 36-24V30C36 40 28 44 12 44" />,
  'small-intestine': <ellipse rx="26" ry="22" />,
  bladder: <path d="M-17-10C-17-19 17-19 17-10C19 4 10 15 0 15C-10 15-19 4-17-10Z" />,
};

/* ---------------- Body and system overlays ---------------- */

function BodyOutline() {
  return <g>
    <path d="M300 14C326 14 344 34 344 60C344 82 330 98 314 102V114C350 118 380 124 392 146C402 168 404 220 406 260C408 296 412 330 414 352C416 362 404 366 398 356C392 330 388 292 384 262C382 236 378 206 372 190C370 230 368 268 370 300C374 324 378 344 378 370C378 420 372 450 366 470H234C228 450 222 420 222 370C222 344 226 324 230 300C232 268 230 230 228 190C222 206 218 236 216 262C212 292 208 330 202 356C196 366 184 362 186 352C188 330 192 296 194 260C196 220 198 168 208 146C220 124 250 118 286 114V102C270 98 256 82 256 60C256 34 274 14 300 14Z" fill="url(#gk-flesh)" stroke="#a9614f" strokeWidth="2" filter="url(#gk-shadow)" />
    <path d="M300 118C340 124 360 134 366 160C372 200 366 240 362 300C358 340 352 360 340 372H260C248 360 242 340 238 300C234 240 228 200 234 160C240 134 260 124 300 118Z" fill="#f8ddd2" opacity=".55" />
    <ellipse cx="300" cy="58" rx="36" ry="38" fill="#f8ddd2" opacity=".45" />
    <path d="M286 78Q300 86 314 78" stroke="#a9614f" strokeWidth="2" fill="none" strokeLinecap="round" />
  </g>;
}

const FOOD_PATH = [
  [300, 84], [302, 120], [310, 168], [318, 200], [326, 220], [336, 246], [330, 272], [310, 284],
  [280, 292], [322, 298], [300, 308], [276, 316], [320, 324], [290, 334], [253, 342], [253, 300],
  [256, 266], [300, 263], [344, 266], [347, 330], [330, 352], [300, 362], [300, 372],
];const pts = FOOD_PATH.map(([x, y]) => ({ x, y }));
const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
const total = segs.reduce((a, b) => a + b, 0);
function along(s) {
  let d = s * total;
  for (let i = 0; i < segs.length; i += 1) {
    if (d <= segs[i]) { const t = d / segs[i]; return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t }; }
    d -= segs[i];
  }
  return pts[pts.length - 1];
}

const ARTERIES = 'M314 186C330 150 330 120 300 104V40M312 180C350 150 380 170 392 230L404 340M300 200C270 150 230 170 212 230L198 340M310 214C320 260 340 300 350 360L356 470M304 214C290 260 260 300 250 360L244 470';
const VEINS = 'M296 104C276 120 278 150 296 178M388 232C376 176 350 160 320 188M216 232C226 176 250 160 290 188M342 362C330 300 318 260 316 214M258 362C270 300 290 260 300 214';

/* ---------------- Level ---------------- */

export default function HumanBodyLevel({ stageProps }) {
  const goals = useGoals(GOALS, { onAllDone: () => { setCelebrate(true); setTimeout(() => setCelebrate(false), 2800); } });
  const fb = useFeedback();
  const [celebrate, setCelebrate] = useState(false);
  const [placed, setPlaced] = useState(() => new Set());
  const [drag, setDrag] = useState(null); // { id, x, y, sx, sy }
  const [selected, setSelected] = useState(null);
  const [on, setOn] = useState(() => new Set());
  const [learned, setLearned] = useState(() => new Set());
  const [shown, setShown] = useState(null);
  const [wrongSlot, setWrongSlot] = useState(null);
  const [t, setT] = useState(0);
  const reduced = useRef(prefersReducedMotion()).current;

  useGameLoop((dt) => setT((v) => v + dt), on.size > 0 && !reduced);

  const place = useCallback((id, point) => {
    const { result, other } = dropOrgan(id, point, placed);
    if (result === 'placed') {
      const next = new Set(placed).add(id);
      setPlaced(next); setSelected(null);
      const o = ORGAN[id];
      { const q = toScene(o.slot); fb.show(`${o.name}: ${o.system}`, { x: q.x, y: q.y - 50, tone: 'good' }); }
      if (next.size >= 5) goals.complete('five');
      if (next.size === BODY_ORGANS.length) goals.complete('all');
    } else if (result === 'wrong') {
      const o = ORGAN[other];
      setWrongSlot(other); setTimeout(() => setWrongSlot(null), 1100);
      { const q = toScene(o.slot); fb.show(`Not here: this is where the ${o.name.toLowerCase()} goes`, { x: q.x, y: q.y - 40, tone: 'bad' }); }
    } else if (point.x < 420) {
      const q = toScene(point); fb.show('Drop it at its place inside the body', { x: q.x, y: q.y - 40, tone: 'bad' });
    }
  }, [placed, fb, goals]);

  const toggleSystem = (sys) => {
    const missing = systemMissing(sys, placed);
    if (missing.length) { fb.show(`${BODY_SYSTEMS[sys].name} needs: ${missing.map((m) => ORGAN[m].name.toLowerCase()).join(', ')}`, { x: 300, y: 450, tone: 'bad' }); return; }
    const next = new Set(on); if (next.has(sys)) next.delete(sys); else next.add(sys);
    setOn(next);
    if (['breathe', 'blood', 'digest', 'urine'].every((s) => next.has(s))) goals.complete('systems');
  };

  const learn = (id) => {
    const o = ORGAN[id];
    setShown(id);
    
    const next = new Set(learned).add(id); setLearned(next);
    if (next.size >= 4) goals.complete('learn');
  };

  const shelfIds = SHELF.map(([id]) => id).filter((id) => !placed.has(id));
  const breathing = on.has('breathe');
  const bladderFill = on.has('urine') ? 0.2 + 0.7 * ((t / 10) % 1) : 0.15;

  const tray = <>
    <ToolTile label="Breathe" active={breathing} onUse={() => toggleSystem('breathe')} icon={<svg viewBox="0 0 32 32"><path d="M16 4v10M16 14l-6 5M16 14l6 5" stroke="#b9a596" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M9 12C4 14 3 24 5 27c2 2 6 1 7-2V16zM23 12c5 2 6 12 4 15-2 2-6 1-7-2V16z" fill="#e39b93" /></svg>} />
    <ToolTile label="Pump blood" active={on.has('blood')} onUse={() => toggleSystem('blood')} icon={<svg viewBox="0 0 32 32"><path d="M16 27C6 20 3 14 4 9c1-5 7-6 10-2l2 2 2-2c3-4 9-3 10 2 1 5-2 11-12 18z" fill="#c8443d" /></svg>} />
    <ToolTile label="Digest food" active={on.has('digest')} onUse={() => toggleSystem('digest')} icon={<svg viewBox="0 0 32 32"><path d="M12 5c6-2 10 2 9 7-1 4-6 4-6 9 0 4 5 5 9 3" stroke="#d99582" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="12" cy="6" r="3" fill="#c98a2e" /></svg>} />
    <ToolTile label="Make urine" active={on.has('urine')} onUse={() => toggleSystem('urine')} icon={<svg viewBox="0 0 32 32"><path d="M8 6c4-1 6 3 5 6-1 4-6 3-5-1zM24 6c-4-1-6 3-5 6 1 4 6 3 5-1z" fill="#b8413b" /><path d="M10 12l5 10M22 12l-5 10" stroke="#e6c34a" strokeWidth="2" /><path d="M11 22h10c0 5-2 7-5 7s-5-2-5-7z" fill="#efcf55" /></svg>} />
  </>;

  const dropPoint = (scenePoint) => toBody(scenePoint);
  const emptySlots = BODY_ORDER.filter((id) => !placed.has(id) && id !== 'small-intestine');

  return <GameStage {...stageProps} goals={GOALS} done={goals.done} stars={goals.stars} celebrate={celebrate}
    theme="body" title="Build a human body"
    instruction={placed.size < BODY_ORGANS.length ? 'Drag each organ from the shelf to its place in the body.' : 'Switch on the body systems below. Tap an organ to learn its job.'}
    rule="Organs work together in systems: respiratory, circulatory, digestive and excretory"
    sceneLabel="A human body and a shelf of organs to place in it"
    tray={tray}>
    <rect width="840" height="470" fill="url(#gk-tissue)" opacity=".5" />
    <rect width="840" height="470" fill="#fbefe6" opacity=".6" />

    <g transform={BODY_T}>
      <BodyOutline />
      <path d="M300 84L302 120L310 170L318 212" stroke="#d29a8e" strokeWidth="5" fill="none" opacity={placed.has('stomach') ? 0.9 : 0.3} strokeLinecap="round" />

      {on.has('blood') && <g pointerEvents="none">
        <path d={ARTERIES} stroke="#c8362f" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity=".85" />
        <path d={VEINS} stroke="#4a64a3" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity=".85" />
        <path d={ARTERIES} stroke="#ffd0c8" strokeWidth="1.8" fill="none" strokeDasharray="3 16" className="hb-flow" />
        <path d={VEINS} stroke="#d6def5" strokeWidth="1.8" fill="none" strokeDasharray="3 16" className="hb-flow hb-flow-back" />
      </g>}

      {BODY_ORDER.filter((id) => placed.has(id)).map((id) => {
        const o = ORGAN[id];
        const working = (id === 'lungs' && breathing) || (id === 'heart' && on.has('blood')) || (id === 'stomach' && on.has('digest')) || (id === 'brain' && on.size > 0);
        return <g key={id} className={`gk-hotspot hb-placed ${shown === id ? 'hb-shown' : ''}`} transform={`translate(${o.slot.x} ${o.slot.y})`} role="button" tabIndex={0} aria-label={`${o.name}: learn its job`}
          onClick={() => learn(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); learn(id); } }}>
          <OrganArt id={id} working={working} fill={bladderFill} />
        </g>;
      })}

      {breathing && <g pointerEvents="none">
        {[0, 1, 2].map((i) => { const k = ((t * 0.6 + i / 3) % 1); const inhale = Math.sin(t * 2.1) > 0; const y = inhale ? 92 + k * 34 : 126 - k * 34; return <circle key={i} cx={300} cy={y} r="3" fill={inhale ? '#5fb3e0' : '#9a9a9a'} />; })}
        <text x="342" y="104" className="gk-scene-text hb-small">{Math.sin(t * 2.1) > 0 ? 'O₂ in' : 'CO₂ out'}</text>
      </g>}
      {on.has('digest') && <g pointerEvents="none">
        {[0, 0.33, 0.66].map((off) => { const s = (t * 0.06 + off) % 1; const p = along(s); return <circle key={off} cx={p.x} cy={p.y} r={s < 0.3 ? 5.5 : s < 0.75 ? 4.2 : 3.4} fill={s < 0.3 ? '#c98a2e' : s < 0.75 ? '#e0b45c' : '#8a5a3a'} stroke="#6b4423" strokeWidth="1" />; })}
      </g>}
      {on.has('urine') && <g pointerEvents="none">
        <path d="M250 300C258 330 280 350 294 362M350 300C342 330 320 350 306 362" stroke="#e6c34a" strokeWidth="2.2" fill="none" />
        {[0, 0.5].map((off) => [[250, 300, 294, 362], [350, 300, 306, 362]].map(([x1, y1, x2, y2], j) => { const k = (t * 0.4 + off) % 1; return <circle key={`${off}-${j}`} cx={x1 + (x2 - x1) * k} cy={y1 + (y2 - y1) * k} r="2.6" fill="#efcf55" stroke="#b8961c" strokeWidth=".8" />; }))}
      </g>}

      {/* Drop points appear only while an organ is held */}
      {(drag || selected) && emptySlots.map((id) => {
        const o = ORGAN[id]; const target = selected || drag?.id;
        return <g key={id} className={`hb-drop ${wrongSlot === id ? 'wrong' : ''}`} transform={`translate(${o.slot.x} ${o.slot.y})`}
          role={selected ? 'button' : undefined} tabIndex={selected ? 0 : undefined} aria-label={selected ? `Place ${ORGAN[target].name} here` : undefined}
          onClick={() => selected && place(selected, o.slot)} onKeyDown={(e) => { if (selected && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); place(selected, o.slot); } }}>
          <circle r="14" /><circle r="4.5" className="hb-drop-core" />
        </g>;
      })}
      {wrongSlot && placed.size >= 0 && !drag && !selected && <g className="hb-drop wrong" transform={`translate(${ORGAN[wrongSlot].slot.x} ${ORGAN[wrongSlot].slot.y})`}><circle r="14" /></g>}

      {shown && placed.has(shown) && <PartLabel x={ORGAN[shown].slot.x} y={ORGAN[shown].slot.y} tx={ORGAN[shown].slot.x <= 300 ? 178 : 420} ty={ORGAN[shown].slot.y} anchor={ORGAN[shown].slot.x <= 300 ? 'end' : 'start'} text={ORGAN[shown].name} />}
    </g>

    {/* Right panel: the organ shelf, then the body systems once the body is complete */}
    <rect x="532" y="14" width="296" height="442" rx="14" fill="#7a4f2e" filter="url(#gk-shadow)" />
    <rect x="542" y="24" width="276" height="422" rx="9" fill="#f6e8cf" />
    {shelfIds.length > 0 ? <g>
      {[164, 302].map((y) => <rect key={y} x="542" y={y} width="276" height="7" fill="#b07d52" />)}
      <text x="680" y="44" textAnchor="middle" className="hb-panel-title">Organ shelf · {shelfIds.length} left</text>
      {shelfIds.map((id) => <ShelfOrgan key={id} id={id} selected={selected === id} dragging={drag?.id === id}
        onSelect={() => setSelected((v) => (v === id ? null : id))}
        onMove={(p) => setDrag({ id, ...p })} onEnd={(p, moved) => { setDrag(null); if (moved) place(id, dropPoint(p)); else setSelected((v) => (v === id ? null : id)); }} />)}
    </g> : <SystemsPanel on={on} shown={shown} />}

    {drag && <g transform={`translate(${drag.x} ${drag.y}) scale(${BODY_K})`} pointerEvents="none" filter="url(#gk-shadow)"><OrganArt id={drag.id} /></g>}
    <SceneFeedback items={fb.feedback} />
  </GameStage>;
}

function ShelfOrgan({ id, selected, dragging, onSelect, onMove, onEnd }) {
  const home = SHELF_POS[id];
  const start = useRef(null);
  const { dragProps } = useSvgDrag({
    onStart: (p) => { start.current = p; },
    onDrag: (p) => onMove(p),
    onDrop: (p) => { const s = start.current || p; onEnd(p, Math.hypot(p.x - s.x, p.y - s.y) > 8); },
  });
  const scale = SHELF_SCALE[id] || 1;
  return <g className={`hb-shelf-item ${selected ? 'selected' : ''}`} opacity={dragging ? 0.25 : 1} {...dragProps}
    role="button" tabIndex={0} aria-pressed={selected} aria-label={`${ORGAN[id].name}: pick up`}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(); } }}>
    <rect x={home.x - 44} y={home.y - 62} width="88" height="122" rx="10" fill={selected ? '#fff4d1' : '#000'} fillOpacity={selected ? 1 : 0} stroke={selected ? '#f2b632' : 'none'} strokeWidth="3" />
    <g transform={`translate(${home.x} ${home.y - 6}) scale(${scale})`}><OrganArt id={id} /></g>
    <text x={home.x} y={home.y + 54} textAnchor="middle" className="hb-shelf-label">{ORGAN[id].name}</text>
  </g>;
}


const SYSTEM_ROWS = [
  ['breathe', 'Respiratory system', 'Lungs', '#5fb3e0'],
  ['blood', 'Circulatory system', 'Heart, blood vessels', '#c8443d'],
  ['digest', 'Digestive system', 'Stomach, liver, intestines', '#d99a3a'],
  ['urine', 'Excretory system', 'Kidneys, urinary bladder', '#d9b52c'],
];

function wrap(text, max = 30) {
  const lines = []; let line = '';
  for (const word of text.split(' ')) { if ((line + ' ' + word).trim().length > max) { lines.push(line); line = word; } else line = (line + ' ' + word).trim(); }
  if (line) lines.push(line);
  return lines;
}

function SystemsPanel({ on, shown }) {
  const o = shown ? ORGAN[shown] : null;
  return <g>
    <rect x="556" y="38" width="248" height="118" rx="12" fill="#fffaf0" stroke="#e1cfae" strokeWidth="2" />
    {o ? <g>
      <text x="572" y="66" className="hb-card-title">{o.name}</text>
      <text x="572" y="86" className="hb-card-system">{o.system}</text>
      {wrap(o.job.charAt(0).toUpperCase() + o.job.slice(1), 31).map((line, i) => <text key={i} x="572" y={110 + i * 19} className="hb-card-job">{line}</text>)}
    </g> : <g>
      <text x="680" y="88" textAnchor="middle" className="hb-card-title">Body complete!</text>
      <text x="680" y="112" textAnchor="middle" className="hb-card-job">Tap an organ to learn its job</text>
    </g>}
    <text x="572" y="186" className="hb-panel-title" textAnchor="start">Body systems</text>
    {SYSTEM_ROWS.map(([id, name, organs, color], i) => {
      const y = 202 + i * 60; const active = on.has(id);
      return <g key={id}>
        <rect x="556" y={y} width="248" height="50" rx="10" fill={active ? '#fff' : '#f1e3c8'} stroke={active ? color : '#e1cfae'} strokeWidth="2" />
        <circle cx="580" cy={y + 25} r="9" fill={active ? color : '#cbbfa6'} className={active ? 'gk-pulse' : ''} />
        <text x="598" y={y + 22} className="hb-sys-name">{name}</text>
        <text x="598" y={y + 39} className="hb-sys-organs">{organs}</text>
        <text x="792" y={y + 30} textAnchor="end" className="hb-sys-state" fill={active ? color : '#8f8572'}>{active ? 'ON' : 'OFF'}</text>
      </g>;
    })}
  </g>;
}
