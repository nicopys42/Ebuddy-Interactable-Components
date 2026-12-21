import React, { useState } from 'react';
import { fieldAroundStraightWire, fieldAtLoopCenter, fieldInsideSolenoid, forceOnConductor } from '../../../services/physics/magnetismCalculations.js';
import { Prompt, Segments, Caption, Slider, Button, Row, Picture, Arrow, useTicker, useDrag } from '../lesson/LessonKit.jsx';
import { Board, T, Photo, Tap, Wire, CellSym, KeySym, RheostatSym, Electrons, fmt, LessonRunner, useGid, tapProps, BLUE, RED, GREEN } from './ElectricityLab.jsx';
import filingsBarImg from '../assets/electricity/filings-bar.webp';
import filingsWireImg from '../assets/electricity/filings-wire.webp';
import filingsCoilImg from '../assets/electricity/filings-solenoid.webp';
import loopImg from '../assets/electricity/loop-field.webp';
import compassImg from '../assets/electricity/compass.webp';
import horseshoeImg from '../assets/electricity/horseshoe.webp';
import rhtrImg from '../assets/electricity/rhtr.webp';
import flhrImg from '../assets/electricity/flhr.webp';
import coilImg from '../assets/electricity/coil.webp';
import electromagnetImg from '../assets/electricity/electromagnet.webp';
import oerstedOffImg from '../assets/electricity/oersted-off.webp';
import oerstedOnImg from '../assets/electricity/oersted-on.webp';
import rheostatImg from '../assets/electricity/rheostat.webp';
import meterImg from '../assets/electricity/meter.webp';
import mcbImg from '../assets/electricity/mcb.webp';
import ironImg from '../assets/electricity/iron.webp';
import fuseImg from '../assets/electricity/fuse.webp';
import credits from '../assets/electricity/credits.json';
import IMG from '../assets/electricity/sizes.json';
import './el-lab.css';

// NCERT Class 10 Science, Chapter 12 Magnetic Effects of Electric Current, as realistic step lessons.

const EARTH_UT = 35; // horizontal component of the Earth's field in India, about 35 µT

/* ---------- A compass: real photo of the case, drawn needle (red end = north pole) ---------- */
// angle: direction the north end points, in degrees, measured clockwise from "up" on the board.
function Compass({ x, y, r = 70, angle = 0, photo = true }) {
  const clip = useGid('compass');
  return <g pointerEvents="none">
    <defs><clipPath id={clip}><circle cx={x} cy={y} r={r * 0.97} /></clipPath></defs>
    {photo ? <image href={compassImg} x={x - r * 1.08} y={y - r * 1.08} width={r * 2.16} height={r * 2.16} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clip})`} />
      : <circle cx={x} cy={y} r={r} fill="#fff" stroke="#8b95a3" strokeWidth="4" />}
    <circle cx={x} cy={y} r={r * 0.72} fill="#f7f4ec" stroke="#5f6b76" strokeWidth="3" />
    <g transform={`rotate(${angle} ${x} ${y})`} style={{ transition: 'transform .35s ease' }}>
      <polygon points={`${x},${y - r * 0.64} ${x + r * 0.12},${y} ${x - r * 0.12},${y}`} fill={RED} />
      <polygon points={`${x},${y + r * 0.64} ${x + r * 0.12},${y} ${x - r * 0.12},${y}`} fill="#3d4a57" />
    </g>
    <circle cx={x} cy={y} r={r * 0.08} fill="#1f2933" />
  </g>;
}
const deg = (vx, vy) => (Math.atan2(vx, -vy) * 180) / Math.PI;

/* ---------- A bar magnet field model in board units ---------- */
function dipole(p, n, s) {
  const dn = [p.x - n.x, p.y - n.y]; const ds = [p.x - s.x, p.y - s.y];
  const rn = Math.max(20, Math.hypot(...dn)) ** 3; const rs = Math.max(20, Math.hypot(...ds)) ** 3;
  return [dn[0] / rn - ds[0] / rs, dn[1] / rn - ds[1] / rs];
}
function traceLines(n, s, count, w, h) {
  const lines = [];
  for (let k = 0; k < count; k += 1) {
    // start round the N pole on the side facing away from the S pole, so no line runs through the magnet
    const away = Math.atan2(n.y - s.y, n.x - s.x);
    const a = away + (-0.8 + (1.6 * k) / (count - 1)) * Math.PI * 0.95;
    let p = { x: n.x + 30 * Math.cos(a), y: n.y + 30 * Math.sin(a) };
    const pts = [[p.x, p.y]];
    for (let i = 0; i < 900; i += 1) {
      const [bx, by] = dipole(p, n, s); const m = Math.hypot(bx, by); if (!m) break;
      p = { x: p.x + (bx / m) * 6, y: p.y + (by / m) * 6 }; pts.push([p.x, p.y]);
      if (Math.hypot(p.x - s.x, p.y - s.y) < 24 || p.x < -200 || p.x > w + 200 || p.y < -200 || p.y > h + 200) break;
    }
    lines.push(pts);
  }
  return lines;
}
function FieldLine({ pts, color = BLUE, width = 3.5 }) {
  const mid = pts[Math.floor(pts.length / 2)]; const nxt = pts[Math.min(pts.length - 1, Math.floor(pts.length / 2) + 3)];
  return <g pointerEvents="none"><polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width} opacity=".9" />
    {mid && nxt && <Arrow x1={mid[0]} y1={mid[1]} x2={nxt[0]} y2={nxt[1]} color={color} width={width} head={18} />}</g>;
}

/* ===================== 12.1 Magnetic field and field lines ===================== */
// The bar magnet is the one in the iron-filings photo (S on the left, N on the right).
const FB = () => IMG['filings-bar'];
const POLE_N = { x: 690, y: 273 }; const POLE_S = { x: 310, y: 273 };
const COMPASS_SPOTS = [{ x: 880, y: 275 }, { x: 800, y: 110 }, { x: 500, y: 90 }, { x: 200, y: 110 }, { x: 110, y: 275 }, { x: 200, y: 440 }, { x: 500, y: 460 }, { x: 800, y: 440 }];

function MagnetBoard({ children, fade = 0.35 }) {
  return <>
    <image href={filingsBarImg} x={0} y={0} width={FB().w} height={FB().h} preserveAspectRatio="xMidYMid meet" />
    <rect x={0} y={0} width={FB().w} height={FB().h} fill="#fff" opacity={fade} />
    {children}
  </>;
}

function CompassMagnetStep() {
  const [pos, setPos] = useState(COMPASS_SPOTS[1]); const [moves, setMoves] = useState(0); const [spot, setSpot] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [bx, by] = dipole(pos, POLE_N, POLE_S);
  const { dragProps } = useDrag({ onStart: (p) => setOff({ x: p.x - pos.x, y: p.y - pos.y }), onMove: (p) => setPos({ x: Math.max(60, Math.min(FB().w - 60, p.x - off.x)), y: Math.max(60, Math.min(FB().h - 60, p.y - off.y)) }), onEnd: () => setMoves((m) => m + 1) });
  const step = () => { const k = (spot + 1) % COMPASS_SPOTS.length; setSpot(k); setPos(COMPASS_SPOTS[k]); setMoves(moves + 1); };
  return <>
    <Prompt kicker="Try">Activity 12.2: drag the compass around the bar magnet. Watch where its north (red) end points.</Prompt>
    <Board alt="Bar magnet with a compass that can be dragged around it" w={FB().w} h={FB().h}>
      <MagnetBoard>
        <g transform={`translate(${pos.x} ${pos.y})`} {...dragProps} role="button" tabIndex={-1} aria-label="Compass">
          <Compass x={0} y={0} r={62} angle={deg(bx, by)} />
          <circle r="66" fill="transparent" />
        </g>
      </MagnetBoard>
    </Board>
    <Row><Button onClick={step}>Move compass to the next place</Button><span className="lk-count">{moves} moves</span></Row>
    <Caption term={moves >= 3 ? 'The needle follows the field' : 'Magnetic field'}>{moves >= 3 ? 'Near the N pole the red end points away from it; near the S pole it points towards it. The region where this force acts is the magnetic field.' : 'A compass needle is a small bar magnet. Its north end points along the magnetic field.'}</Caption>
  </>;
}

function FilingsStep() {
  const views = IMG['filings-bar'].views;
  const [v, setV] = useState('whole'); const view = views[v];
  return <>
    <Prompt kicker="Observe">Iron filings sprinkled round a bar magnet line up along the field. Tap a region to zoom in.</Prompt>
    <Segments value={v} onChange={setV} options={Object.entries(views).map(([value, o]) => ({ value, label: o.label }))} />
    <Picture src={filingsBarImg} w={IMG['filings-bar'].w} h={IMG['filings-bar'].h} alt="Iron filings around a bar magnet" zoom={view.zoom} ring={view.ring} />
    <Caption term={view.label}>{view.text}</Caption>
  </>;
}

function FieldLinesStep() {
  const lines = React.useMemo(() => traceLines(POLE_N, POLE_S, 14, FB().w, FB().h), []);
  const [tap, setTap] = useState(null);
  const regions = [{ id: 'pole', label: 'Near a pole', x: POLE_N.x - 40, y: POLE_N.y - 110, w: 200, h: 220 }, { id: 'side', label: 'Far above the middle', x: 400, y: 10, w: 200, h: 110 }];
  return <>
    <Prompt kicker="Think">Field lines are drawn along the filings. Where is the field strongest? Tap a region.</Prompt>
    <Board alt="Field lines of a bar magnet from N to S" w={FB().w} h={FB().h}>
      <MagnetBoard fade={0.5}>{lines.map((l, k) => <FieldLine key={k} pts={l} />)}</MagnetBoard>
      {regions.map((r) => <Tap key={r.id} x={r.x} y={r.y} w={r.w} h={r.h} label={r.label} on={tap === r.id && r.id === 'pole'} bad={tap === r.id && r.id !== 'pole'} onTap={() => setTap(r.id)} />)}
    </Board>
    <Row>{regions.map((r) => <Button key={r.id} ghost={tap !== r.id} onClick={() => setTap(r.id)}>{r.label}</Button>)}</Row>
    {tap === 'pole' ? <Caption term="Crowded lines, strong field">The field lines are closest near the poles, so the field is strongest there.</Caption>
      : tap === 'side' ? <Caption tone="warn" term="Lines are far apart here">Where field lines spread out, the field is weak. Look where they crowd together.</Caption>
      : <Caption term="Field lines">Outside the magnet they go from N to S; inside, from S to N, making closed curves. Two field lines never cross.</Caption>}
  </>;
}

/* ===================== 12.2 Magnetic field due to a current (Activity 12.1, 12.4) ===================== */
// Top view: a straight copper wire placed north–south over a compass. Current along −y (towards south)
// makes the field below the wire point east, so the red end swings east (Fig. 12.5).
function deflection(current, rCm = 2) { return current > 0 ? (Math.atan(fieldAroundStraightWire({ current, radiusCm: rCm }) / EARTH_UT) * 180) / Math.PI : 0; }

function WireOverCompass({ current, dir = 'south', t }) {
  const sign = dir === 'south' ? 1 : -1; const angle = sign * deflection(current);
  const pts = dir === 'south' ? [[500, 40], [500, 520]] : [[500, 520], [500, 40]];
  return <>
    <Compass x={500} y={280} r={150} angle={angle} />
    <rect x={494} y={30} width={12} height={500} rx="6" fill="#c46a2b" />
    {current > 0 && <Electrons pts={pts} t={t} speed={40 + 20 * current} gap={60} color="#fff" r={5} electrons={false} />}
    {current > 0 && <Arrow x1={560} y1={dir === 'south' ? 70 : 490} x2={560} y2={dir === 'south' ? 170 : 390} color={RED} width={5} head={18} />}
    {current > 0 && <T x={580} y={dir === 'south' ? 130 : 450} anchor="start" size={24} fill={RED}>I</T>}
    <T x={500} y={25} size={24} muted>N</T><T x={500} y={552} size={24} muted>S</T><T x={980} y={290} size={24} muted anchor="end">E</T><T x={20} y={290} size={24} muted anchor="start">W</T>
    <Photo src={rheostatImg} x={760} y={380} w={200} h={150} />
  </>;
}

function OerstedStep() {
  const [on, setOn] = useState(false); const o = IMG['oersted-off'];
  return <>
    <Prompt kicker="Try">Activity 12.1: a straight wire passes just above a magnetic needle. Another needle stands farther away. Switch on the current.</Prompt>
    <div style={{ position: 'relative' }}>
      <Picture src={oerstedOffImg} w={o.w} h={o.h} alt={on ? 'Current on: the compass needles turn' : 'Current off: the compass needles point north'} ring={on ? o.ring : null} />
      <div style={{ position: 'absolute', inset: 0, opacity: on ? 1 : 0, transition: 'opacity .4s ease', pointerEvents: 'none' }}><Picture src={oerstedOnImg} w={o.w} h={o.h} alt="" ring={o.ring} /></div>
    </div>
    <Row><Button active={on} onClick={() => setOn(!on)}>{on ? 'Switch off the current' : 'Switch on the current'}</Button></Row>
    {on ? <Caption term="The needles turn">The needle under the wire turns; the needle far away hardly moves. An electric current through a metallic wire produces a magnetic field around it.</Caption>
      : <Caption term="No current">Both needles point north–south, along the Earth's magnetic field.</Caption>}
  </>;
}

function ReverseStep() {
  const [dir, setDir] = useState('south'); const t = useTicker(true);
  return <>
    <Prompt kicker="Observe">Activity 12.4: reverse the current in the wire.</Prompt>
    <Segments value={dir} onChange={setDir} options={[{ value: 'south', label: 'Current north → south' }, { value: 'north', label: 'Current south → north' }]} label="Current direction" />
    <Board alt={`Current flows ${dir === 'south' ? 'north to south' : 'south to north'}; needle swings ${dir === 'south' ? 'east' : 'west'}`}>
      <WireOverCompass current={3} dir={dir} t={t} />
    </Board>
    <Caption term={dir === 'south' ? 'North pole moves east' : 'North pole moves west'}>Reversing the current reverses the direction of the magnetic field, so the needle swings the other way.</Caption>
  </>;
}

function StrengthStep() {
  const [current, setCurrent] = useState(1); const t = useTicker(current > 0);
  const b = current > 0 ? fieldAroundStraightWire({ current, radiusCm: 2 }) : 0;
  return <>
    <Prompt kicker="Try">Change the current with the rheostat. Watch how far the needle turns.</Prompt>
    <Board alt={`Current ${current} amperes; deflection ${fmt(deflection(current), 0)} degrees`}>
      <WireOverCompass current={current} t={t} />
      <T x={170} y={120} size={28}>{`Deflection ${fmt(deflection(current), 0)}°`}</T>
      <T x={170} y={165} size={24} muted>{`Field from wire ≈ ${fmt(b, 0)} µT`}</T>
    </Board>
    <Slider label="Current" value={current} min={0} max={5} step={0.5} onChange={setCurrent} format={(v) => `${fmt(v, 1)} A`} left="0 A" right="5 A" />
    <Caption term="Larger current, stronger field">The needle turns further when the current is larger. It settles between north and the wire's field.</Caption>
  </>;
}

/* ===================== 12.2.1 Straight conductor (Activity 12.5, Fig. 12.6) ===================== */
function WireFilingsStep() {
  const info = IMG['filings-wire'];
  const [show, setShow] = useState(false);
  return <>
    <Prompt kicker="Observe">Iron filings on a card around a vertical wire carrying current. Show the field lines.</Prompt>
    <Picture src={filingsWireImg} w={info.w} h={info.h} alt="Iron filings form circles around a current-carrying wire">
      {show && [0.12, 0.2, 0.28, 0.36].map((f, k) => <circle key={k} cx={info.cx} cy={info.cy} r={info.w * f} fill="none" stroke={BLUE} strokeWidth={info.w / 220} strokeDasharray={`${info.w / 60} ${info.w / 90}`} />)}
    </Picture>
    <Row><Button active={show} onClick={() => setShow(!show)}>{show ? 'Hide field lines' : 'Show field lines'}</Button></Row>
    <Caption term="Concentric circles">The filings form circles centred on the wire. The magnetic field lines around a straight wire are concentric circles.</Caption>
  </>;
}

function TopView({ cur = 'out', children, rings = [90, 160, 230], cx = 500, w = 700 }) {
  return <>
    <rect x={cx - w / 2} y={20} width={w} height={520} rx="8" fill="#f6f3ea" stroke="#d6dbe1" strokeWidth="3" />
    {rings.map((r) => <circle key={r} cx={cx} cy={280} r={r} fill="none" stroke={BLUE} strokeWidth="3" strokeDasharray="10 8" opacity=".55" />)}
    <circle cx={cx} cy={280} r="26" fill="#c46a2b" stroke="#1f2933" strokeWidth="4" />
    {cur === 'out' ? <circle cx={cx} cy={280} r="7" fill="#1f2933" /> : <g stroke="#1f2933" strokeWidth="5"><line x1={cx - 14} y1={266} x2={cx + 14} y2={294} /><line x1={cx - 14} y1={294} x2={cx + 14} y2={266} /></g>}
    {children}
  </>;
}

function DistanceStep() {
  const [r, setR] = useState(4); const current = 4;
  const b = fieldAroundStraightWire({ current, radiusCm: r });
  const px = 500 + r * 45;
  return <>
    <Prompt kicker="Try">Move the compass away from the wire. The current stays 4 A.</Prompt>
    <Board alt={`Compass ${r} cm from the wire; field ${fmt(b, 0)} microtesla`}>
      <TopView rings={[r * 45]}>
        <Compass x={Math.min(px, 790)} y={280} r={55} angle={0} photo />
        <g transform={`rotate(0)`} />
        <Arrow x1={Math.min(px, 790)} y1={340} x2={Math.min(px, 790)} y2={340 - Math.min(160, b * 3)} color={RED} width={6} head={20} />
        <T x={330} y={80} size={26}>{`r = ${r} cm`}</T>
        <T x={330} y={120} size={26}>{`B ≈ ${fmt(b, 0)} µT`}</T>
      </TopView>
    </Board>
    <Slider label="Distance from the wire" value={r} min={2} max={6} step={1} onChange={setR} format={(v) => `${v} cm`} left="Near" right="Far" />
    <Caption term="B gets weaker with distance">The red arrow shows the field strength at the compass. The circles get bigger and the field gets weaker as you move away. Doubling the distance halves the field.</Caption>
  </>;
}

/* ===================== 12.2.2 Right-hand thumb rule ===================== */
function RuleStep() {
  const [cur, setCur] = useState('up');
  const info = IMG.rhtr;
  return <>
    <Prompt kicker="Explore">Hold the wire in your right hand with the thumb along the current. Your curled fingers show the field.</Prompt>
    <Segments value={cur} onChange={setCur} options={[{ value: 'up', label: 'Current upwards' }, { value: 'down', label: 'Current downwards' }]} label="Current direction" />
    <Board alt={`Right-hand thumb rule; seen from above the field is ${cur === 'up' ? 'anticlockwise' : 'clockwise'}`}>
      <image href={rhtrImg} x={20} y={20} width={460} height={520} preserveAspectRatio="xMidYMid meet" style={{ transform: cur === 'down' ? 'rotate(180deg)' : undefined, transformOrigin: '250px 280px', transformBox: 'view-box' }} />
      <T x={250} y={548} size={22} muted>{info.caption}</T>
      <TopView cur={cur === 'up' ? 'out' : 'in'} rings={[150]} cx={745} w={450} />
      <T x={745} y={515} size={22} muted>Seen from above</T>
      {[0, 90, 180, 270].map((a) => { const r = 150; const s = cur === 'up' ? -1 : 1; const ra = (a * Math.PI) / 180; const x = 745 + r * Math.cos(ra); const y = 280 + r * Math.sin(ra); const tx = -Math.sin(ra) * s; const ty = Math.cos(ra) * s; return <Arrow key={a} x1={x - tx * 30} y1={y - ty * 30} x2={x + tx * 30} y2={y + ty * 30} color={BLUE} width={6} head={22} />; })}
    </Board>
    <Caption term={cur === 'up' ? 'Anticlockwise from above' : 'Clockwise from above'}>Current coming out of the page (dot) gives anticlockwise field lines. Current going into the page (cross) gives clockwise lines.</Caption>
  </>;
}

const RING_SPOTS = Array.from({ length: 8 }, (_, k) => ({ x: 500 + 170 * Math.cos((k * Math.PI) / 4), y: 280 + 170 * Math.sin((k * Math.PI) / 4) }));
function DragCompassStep() {
  const [pos, setPos] = useState(RING_SPOTS[0]); const [k, setK] = useState(0); const [moved, setMoved] = useState(0);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const dx = pos.x - 500; const dy = pos.y - 280; const d = Math.max(30, Math.hypot(dx, dy));
  // current out of the page: field anticlockwise on the board (y down) → direction (dy, −dx)
  const angle = deg(dy / d, -dx / d);
  const { dragProps } = useDrag({ onStart: (p) => setOff({ x: p.x - pos.x, y: p.y - pos.y }), onMove: (p) => setPos({ x: Math.max(200, Math.min(800, p.x - off.x)), y: Math.max(70, Math.min(490, p.y - off.y)) }), onEnd: () => setMoved((m) => m + 1) });
  const next = () => { const n = (k + 1) % 8; setK(n); setPos(RING_SPOTS[n]); setMoved(moved + 1); };
  return <>
    <Prompt kicker="Try">The current comes up out of the card (dot). Drag the compass round the wire.</Prompt>
    <Board alt="Top view of a card with a wire; drag the compass round it">
      <TopView cur="out" rings={[170]}>
        <g transform={`translate(${pos.x} ${pos.y})`} {...dragProps} role="button" tabIndex={-1} aria-label="Compass"><Compass x={0} y={0} r={58} angle={angle} /><circle r="60" fill="transparent" /></g>
      </TopView>
    </Board>
    <Row><Button onClick={next}>Move compass round</Button><span className="lk-count">{moved} moves</span></Row>
    <Caption term={moved >= 3 ? 'Needle along the circle' : 'Thumb out of the card'}>{moved >= 3 ? 'Everywhere the needle lies along a circle round the wire, pointing anticlockwise, just as the right-hand thumb rule says.' : 'Point your right thumb up out of the card. Which way do your fingers curl?'}</Caption>
  </>;
}

function PowerLineStep() {
  const [pick, setPick] = useState(null);
  return <>
    <Prompt kicker="Predict">A horizontal power line carries current from east to west. Which way is the magnetic field at a point directly below it?</Prompt>
    <div className="el-choices">{['North', 'South', 'East', 'West'].map((c) => <Button key={c} ghost={pick !== c} onClick={() => setPick(c)}>{c}</Button>)}</div>
    <Board alt="Power line running east to west, viewed from the east end" h={480}>
      <image href={rhtrImg} x={20} y={40} width={340} height={400} preserveAspectRatio="xMidYMid meet" />
      <line x1={420} y1={160} x2={960} y2={160} stroke="#c46a2b" strokeWidth="12" strokeLinecap="round" />
      <Arrow x1={900} y1={110} x2={520} y2={110} color={RED} width={6} head={22} /><T x={710} y={90} size={24} fill={RED}>Current: east → west</T>
      <T x={950} y={210} size={22} muted anchor="end">East</T><T x={430} y={210} size={22} muted anchor="start">West</T>
      {!pick && <circle cx={690} cy={330} r="10" fill="#1f2933" />}<T x={690} y={395} size={24}>Point below the line</T>
      {pick && <><circle cx={690} cy={330} r="26" fill="#fff" stroke={BLUE} strokeWidth="5" /><circle cx={690} cy={330} r="8" fill={BLUE} /><T x={730} y={325} size={24} anchor="start" fill={BLUE}>Field: south</T><T x={730} y={355} size={24} anchor="start" fill={BLUE}>(towards you)</T></>}
      <T x={690} y={455} size={22} muted>You face north: west is on your left</T>
    </Board>
    {!pick ? <Caption term="Use the rule">Point your right thumb west along the current and curl your fingers round the line.</Caption>
      : pick === 'South' ? <Caption term="South">Below the wire the field points from north to south. Above the wire it points from south to north.</Caption>
      : <Caption tone="warn" term="Not quite">With the thumb pointing west, the fingers go round under the wire towards the south.</Caption>}
  </>;
}

/* ===================== 12.2.3 Circular loop ===================== */
function LoopViewStep() {
  const info = IMG['loop-field']; const [v, setV] = useState('whole'); const view = info.views[v];
  return <>
    <Prompt kicker="Observe">Bend a straight wire into a loop. Tap a region to zoom in on its field.</Prompt>
    <Segments value={v} onChange={setV} options={Object.entries(info.views).map(([value, o]) => ({ value, label: o.label }))} />
    <Picture src={loopImg} w={info.w} h={info.h} alt="Magnetic field of a current loop" zoom={view.zoom} ring={view.ring} />
    <Caption term={view.label}>{view.text}</Caption>
  </>;
}

function TurnsStep() {
  const [turns, setTurns] = useState(1); const [current, setCurrent] = useState(2);
  const b = fieldAtLoopCenter({ current, turns, radiusCm: 5 });
  const lines = Math.min(15, 1 + Math.round(Math.log2(1 + b * 10) * 2));
  return <>
    <Prompt kicker="Try">Activity 12.6: wind more turns on the coil and change the current.</Prompt>
    <Board alt={`Coil of ${turns} turns with ${current} amperes: field at centre ${fmt(b, 3)} millitesla`}>
      <Photo src={coilImg} x={30} y={60} w={330} h={330} />
      <T x={195} y={430} size={24} muted>A coil of many turns</T>
      <ellipse cx={680} cy={280} rx={60} ry={190} fill="none" stroke="#c46a2b" strokeWidth={4 + Math.min(16, turns / 3)} />
      {Array.from({ length: lines }, (_, k) => { const y = 280 + (k - (lines - 1) / 2) * (300 / Math.max(lines, 6)); return <line key={k} x1={480} y1={y} x2={900} y2={y} stroke={BLUE} strokeWidth="3" opacity=".75" />; })}
      <Arrow x1={820} y1={280} x2={930} y2={280} color={BLUE} width={6} head={22} />
      <T x={680} y={520} size={28}>{`B at centre = ${fmt(b, 3)} mT`}</T>
    </Board>
    <Slider label="Number of turns n" value={turns} min={1} max={50} onChange={setTurns} format={(v) => `${v}`} left="1" right="50" />
    <Slider label="Current" value={current} min={0.5} max={5} step={0.5} onChange={setCurrent} format={(v) => `${fmt(v, 1)} A`} left="0.5 A" right="5 A" />
    <Caption term="Fields of the turns add up">The field at the centre is n times as large for n turns. It also grows with the current.</Caption>
  </>;
}

function LoopFaceStep() {
  const [cur, setCur] = useState('acw');
  return <>
    <Prompt kicker="Think">Look at the face of the loop. Change the direction of the current.</Prompt>
    <Segments value={cur} onChange={setCur} options={[{ value: 'acw', label: 'Anticlockwise' }, { value: 'cw', label: 'Clockwise' }]} label="Current as seen from the front" />
    <Board alt={`Loop face; current ${cur === 'acw' ? 'anticlockwise, field out of the page' : 'clockwise, field into the page'}`}>
      <Photo src={coilImg} x={680} y={60} w={290} h={290} />
      <circle cx={360} cy={280} r={200} fill="none" stroke="#c46a2b" strokeWidth="14" />
      {[45, 135, 225, 315].map((a) => { const ra = (a * Math.PI) / 180; const s = cur === 'acw' ? -1 : 1; const x = 360 + 200 * Math.cos(ra); const y = 280 + 200 * Math.sin(ra); return <Arrow key={a} x1={x + Math.sin(ra) * 60 * s} y1={y - Math.cos(ra) * 60 * s} x2={x - Math.sin(ra) * 60 * s} y2={y + Math.cos(ra) * 60 * s} color="#1f2933" width={7} head={30} />; })}
      <T x={360} y={540} size={24}>{cur === 'acw' ? 'Current anticlockwise' : 'Current clockwise'}</T>
      {[[-80, -60], [80, -60], [0, 0], [-80, 60], [80, 60]].map(([dx, dy], k) => cur === 'acw' ? <g key={k}><circle cx={360 + dx} cy={280 + dy} r="18" fill="none" stroke={BLUE} strokeWidth="4" /><circle cx={360 + dx} cy={280 + dy} r="6" fill={BLUE} /></g> : <g key={k} stroke={BLUE} strokeWidth="5"><line x1={348 + dx} y1={268 + dy} x2={372 + dx} y2={292 + dy} /><line x1={348 + dx} y1={292 + dy} x2={372 + dx} y2={268 + dy} /></g>)}
      <T x={825} y={420} size={28} fill={BLUE}>{cur === 'acw' ? 'Field out of the page' : 'Field into the page'}</T>
      <T x={825} y={460} size={26}>{cur === 'acw' ? 'This face acts as N' : 'This face acts as S'}</T>
    </Board>
    <Caption term="Straight at the centre">Every part of the loop makes field lines that point the same way inside the loop, so near the centre they are straight lines through the loop.</Caption>
  </>;
}

/* ===================== 12.2.4 Solenoid ===================== */
function SolenoidCompareStep() {
  const [mix, setMix] = useState(0);
  return <>
    <Prompt kicker="Observe">Compare the filings round a solenoid with those round a bar magnet.</Prompt>
    <Board alt="Iron filings round a solenoid fading into iron filings round a bar magnet" h={560}>
      <Photo src={filingsCoilImg} x={20} y={20} w={960} h={520} frame={false} opacity={1 - mix} />
      <Photo src={filingsBarImg} x={20} y={20} w={960} h={520} frame={false} opacity={mix} />
    </Board>
    <Slider label="Picture" value={Math.round(mix * 100)} min={0} max={100} onChange={(v) => setMix(v / 100)} left="Solenoid" right="Bar magnet" />
    <Caption term="A solenoid acts like a bar magnet">The patterns are alike: one end of the solenoid is a north pole, the other a south pole. Inside, the field lines are parallel straight lines: the field is uniform.</Caption>
  </>;
}

function SolenoidPolesStep() {
  const [dir, setDir] = useState('a'); const [pick, setPick] = useState(null); const t = useTicker(true);
  const leftN = dir === 'a';
  const coils = Array.from({ length: 9 }, (_, k) => 300 + k * 50);
  return <>
    <Prompt kicker="Predict">Which end of the solenoid is the north pole? Tap an end. Then reverse the current.</Prompt>
    <Segments value={dir} onChange={(v) => { setDir(v); setPick(null); }} options={[{ value: 'a', label: 'Current one way' }, { value: 'b', label: 'Reversed' }]} label="Current direction" />
    <Board alt="Solenoid with current; choose the north end">
      {coils.map((x) => <ellipse key={x} cx={x} cy={260} rx={22} ry={110} fill="none" stroke="#c46a2b" strokeWidth="9" />)}
      <Wire pts={[[300, 370], [300, 470], [470, 470]]} /><Wire pts={[[700, 370], [700, 470], [530, 470]]} />
      <CellSym x={500} y={470} flip={!leftN} />
      {/* current on the front of each turn: upwards makes the left end N (anticlockwise seen from the left) */}
      {coils.filter((_, k) => k % 2 === 0).map((x) => <Arrow key={x} x1={x + 22} y1={leftN ? 300 : 220} x2={x + 22} y2={leftN ? 220 : 300} color={RED} width={5} head={16} />)}
      <T x={500} y={110} size={22} fill={RED}>current on the front of the turns</T>
      {[{ id: 'left', x: 150 }, { id: 'right', x: 850 }].map((e) => <Tap key={e.id} x={e.x - 100} y={160} w={200} h={200} label={`${e.id} end is north`} on={pick === e.id && (e.id === 'left') === leftN} bad={pick === e.id && (e.id === 'left') !== leftN} onTap={() => setPick(e.id)}>
        {pick && <T x={e.x} y={275} size={44} fill={(e.id === 'left') === leftN ? RED : BLUE}>{(e.id === 'left') === leftN ? 'N' : 'S'}</T>}
      </Tap>)}
      <Photo src={compassImg} x={60} y={420} w={110} h={110} frame={false} />
    </Board>
    <Row><Button ghost={pick !== 'left'} onClick={() => setPick('left')}>Left end</Button><Button ghost={pick !== 'right'} onClick={() => setPick('right')}>Right end</Button></Row>
    {!pick ? <Caption term="Clue">Look at an end. If the current flows anticlockwise as you look at it, that end is a north pole.</Caption>
      : (pick === 'left') === leftN ? <Caption term={`Yes: the ${pick} end is N`}>The current is anticlockwise seen from this end, so it is the N pole. Reversing the current swaps the poles.</Caption>
      : <Caption tone="warn" term="That end is S">Seen from that end the current goes clockwise, so it is a south pole.</Caption>}
  </>;
}

function ElectromagnetStep() {
  const [core, setCore] = useState('air'); const [current, setCurrent] = useState(2);
  const b = fieldInsideSolenoid({ current, turns: 200, lengthCm: 10, relativePermeability: core === 'iron' ? 500 : 1 });
  const clips = Math.min(12, Math.floor(b / 60));
  return <>
    <Prompt kicker="Try">Put a soft iron core (a nail) inside the coil and raise the current. Count the paper clips it holds.</Prompt>
    <Segments value={core} onChange={setCore} options={[{ value: 'air', label: 'No core' }, { value: 'iron', label: 'Soft iron core' }]} label="Core" />
    <Board alt={`Electromagnet holding ${clips} paper clips`}>
      <Photo src={core === 'iron' ? electromagnetImg : coilImg} x={260} y={20} w={480} h={270} />
      {Array.from({ length: clips }, (_, k) => <g key={k} transform={`translate(${380 + (k % 6) * 46} ${300 + Math.floor(k / 6) * 90})`}><rect x={0} y={0} width={22} height={70} rx="11" fill="none" stroke="#7c8792" strokeWidth="5" /><rect x={5} y={10} width={12} height={46} rx="6" fill="none" stroke="#7c8792" strokeWidth="4" /></g>)}
      <T x={500} y={540} size={28}>{`B inside ≈ ${b >= 1000 ? `${fmt(b / 1000, 2)} T` : `${fmt(b, 0)} mT`} · ${clips} clips`}</T>
    </Board>
    <Slider label="Current" value={current} min={0.5} max={5} step={0.5} onChange={setCurrent} format={(v) => `${fmt(v, 1)} A`} left="0.5 A" right="5 A" />
    <Caption term="Electromagnet">A strong field inside a solenoid magnetises a soft iron core. The coil and core together form an electromagnet, which stops being a magnet when the current is switched off.</Caption>
  </>;
}

/* ===================== 12.3 Force on a current-carrying conductor (Activity 12.7) ===================== */
function RodStep() {
  const [on, setOn] = useState(false); const [dir, setDir] = useState('in');
  // Field from N (left) to S (right). Current into the page gives a force down the page; out of the page, up (F = I l × B).
  const push = on ? (dir === 'in' ? 1 : -1) : 0;
  return <>
    <Prompt kicker="Try">Activity 12.7: an aluminium rod hangs between the poles of a horseshoe magnet. Close the key, then reverse the current.</Prompt>
    <Segments value={dir} onChange={setDir} options={[{ value: 'in', label: 'Current into the page' }, { value: 'out', label: 'Current out of the page' }]} label="Current direction" />
    <Board alt={on ? `The rod is pushed ${push > 0 ? 'down' : 'up'}` : 'Rod at rest between the poles'} h={560}>
      <Photo src={horseshoeImg} x={10} y={20} w={330} h={240} />
      <T x={175} y={300} size={24} muted>The horseshoe magnet</T>
      <Tap x={40} y={360} w={260} h={130} label={on ? 'Open the key' : 'Close the key'} on={on} onTap={() => setOn(!on)}><line x1={60} y1={425} x2={280} y2={425} stroke="#1f2933" strokeWidth="5" /><KeySym x={170} y={425} closed={on} /><T x={170} y={480} size={22}>Plug key</T></Tap>
      <rect x={400} y={100} width={90} height={360} rx="8" fill={RED} opacity=".85" /><T x={445} y={292} size={40} fill="#fff">N</T>
      <rect x={890} y={100} width={90} height={360} rx="8" fill={BLUE} opacity=".85" /><T x={935} y={292} size={40} fill="#fff">S</T>
      {[160, 230, 330, 400].map((y) => <Arrow key={y} x1={510} y1={y} x2={870} y2={y} color={BLUE} width={3} head={14} />)}
      <T x={690} y={80} size={24} fill={BLUE}>Field: N → S</T>
      <line x1={690} y1={20} x2={690} y2={280 + push * 110 - 36} stroke="#5f6b76" strokeWidth="3" style={{ transition: 'all .5s ease' }} />
      <g style={{ transform: `translate(0px, ${push * 110}px)`, transition: 'transform .5s ease' }}>
        <circle cx={690} cy={280} r="36" fill="#d5dbe0" stroke="#5f6b76" strokeWidth="5" />
        {on && (dir === 'out' ? <circle cx={690} cy={280} r="10" fill="#1f2933" /> : <g stroke="#1f2933" strokeWidth="6"><line x1={672} y1={262} x2={708} y2={298} /><line x1={672} y1={298} x2={708} y2={262} /></g>)}
      </g>
      {on && <Arrow x1={760} y1={280 + push * 40} x2={760} y2={280 + push * 170} color={GREEN} width={7} head={24} />}
      {on && <T x={790} y={280 + push * 130} anchor="start" size={26} fill={GREEN}>Force</T>}
      <T x={690} y={540} size={22} muted>Rod seen end-on</T>
    </Board>
    <Row><Button active={on} onClick={() => setOn(!on)}>{on ? 'Open the key' : 'Close the key'}</Button></Row>
    {on ? <Caption term="The rod is displaced">A force acts on a current-carrying rod in a magnetic field. Reversing the current reverses the force, so the rod moves the other way.</Caption>
      : <Caption term="No current, no force">The rod hangs straight down between the poles.</Caption>}
  </>;
}

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0], in: null, out: null };
function FlemingStep() {
  const [field, setField] = useState('right'); const [cur, setCur] = useState('in');
  // Right-handed axes: x to the right, y up the page, z out of the page. F = I l × B.
  const v = { up: [0, 1, 0], down: [0, -1, 0], left: [-1, 0, 0], right: [1, 0, 0], in: [0, 0, -1], out: [0, 0, 1] };
  const I = v[cur]; const B = v[field];
  const F = [I[1] * B[2] - I[2] * B[1], I[2] * B[0] - I[0] * B[2], I[0] * B[1] - I[1] * B[0]];
  const fName = Object.entries(v).find(([, d]) => d.every((c, k) => c === F[k]))?.[0] || 'zero';
  const words = { up: 'up', down: 'down', left: 'to the left', right: 'to the right', in: 'into the page', out: 'out of the page', zero: 'zero' };
  return <>
    <Prompt kicker="Explore">Fleming's left-hand rule: first finger = field, second finger = current, thumb = force. Set the field and the current.</Prompt>
    <Segments value={field} onChange={setField} options={[{ value: 'right', label: 'Field →' }, { value: 'left', label: 'Field ←' }]} label="Field direction" />
    <Segments value={cur} onChange={setCur} options={[{ value: 'in', label: 'Current into page' }, { value: 'out', label: 'Current out of page' }]} label="Current direction" />
    <Board alt={`Force on the wire is ${words[fName]}`}>
      <image href={flhrImg} x={20} y={20} width={400} height={520} preserveAspectRatio="xMidYMid meet" />
      <rect x={470} y={120} width={70} height={320} rx="8" fill={field === 'right' ? RED : BLUE} opacity=".85" /><T x={505} y={292} size={34} fill="#fff">{field === 'right' ? 'N' : 'S'}</T>
      <rect x={890} y={120} width={70} height={320} rx="8" fill={field === 'right' ? BLUE : RED} opacity=".85" /><T x={925} y={292} size={34} fill="#fff">{field === 'right' ? 'S' : 'N'}</T>
      {[180, 280, 380].map((y) => <Arrow key={y} x1={field === 'right' ? 560 : 870} y1={y} x2={field === 'right' ? 870 : 560} y2={y} color={BLUE} width={3} head={14} />)}
      <circle cx={715} cy={280} r="34" fill="#fff" stroke="#c46a2b" strokeWidth="8" />
      {cur === 'out' ? <circle cx={715} cy={280} r="9" fill="#1f2933" /> : <g stroke="#1f2933" strokeWidth="6"><line x1={698} y1={263} x2={732} y2={297} /><line x1={698} y1={297} x2={732} y2={263} /></g>}
      {DIRS[fName] && <Arrow x1={715} y1={280 + DIRS[fName][1] * 40} x2={715} y2={280 + DIRS[fName][1] * 200} color={GREEN} width={8} head={28} />}
      {DIRS[fName] && <T x={760} y={280 + DIRS[fName][1] * 170} anchor="start" size={28} fill={GREEN}>Force</T>}
    </Board>
    <Caption term={`Force ${words[fName]}`}>The force is perpendicular to both the field and the current. Reversing either one reverses the force.</Caption>
  </>;
}

function AngleStep() {
  const [angle, setAngle] = useState(90);
  const f = forceOnConductor({ magneticFieldT: 0.2, current: 5, lengthM: 0.1, angleDegrees: angle });
  const ra = (angle * Math.PI) / 180;
  return <>
    <Prompt kicker="Try">Turn the rod so the current makes a different angle with the field.</Prompt>
    <Board alt={`Angle ${angle} degrees; force ${fmt(f, 3)} newton`}>
      <Photo src={horseshoeImg} x={20} y={300} w={240} h={240} frame={false} />
      {[140, 220, 300, 380].map((y) => <Arrow key={y} x1={330} y1={y} x2={950} y2={y} color={BLUE} width={3} head={14} />)}
      <T x={640} y={110} size={24} fill={BLUE}>Magnetic field B</T>
      <line x1={640 - 220 * Math.cos(ra)} y1={260 + 220 * Math.sin(ra)} x2={640 + 220 * Math.cos(ra)} y2={260 - 220 * Math.sin(ra)} stroke="#b8c0c8" strokeWidth="18" strokeLinecap="round" />
      <Arrow x1={640 - 120 * Math.cos(ra)} y1={260 + 120 * Math.sin(ra)} x2={640 + 120 * Math.cos(ra)} y2={260 - 120 * Math.sin(ra)} color={RED} width={5} head={18} />
      <circle cx={640} cy={260} r={20 + f * 400} fill={GREEN} opacity=".18" />
      <T x={640} y={500} size={28}>{`F = B I l sin θ = ${fmt(f, 3)} N`}</T>
    </Board>
    <Slider label="Angle between current and field" value={angle} min={0} max={180} step={15} onChange={setAngle} format={(v) => `${v}°`} left="0° (along B)" right="180°" />
    <Caption term={angle === 90 ? 'Largest force' : angle === 0 || angle === 180 ? 'No force' : 'Smaller force'}>The displacement of the rod is largest when the current is at right angles to the field. Along the field there is no force.</Caption>
  </>;
}

/* ===================== 12.4 Domestic electric circuits (Fig. 12.15) ===================== */
const WIRES = {
  live: { label: 'Live (red)', color: '#d0342c', text: 'The live wire, with red insulation, is at 220 V. The fuse and switches go in this wire.' },
  neutral: { label: 'Neutral (black)', color: '#1f2933', text: 'The neutral wire, with black insulation, completes the circuit back to the supply.' },
  earth: { label: 'Earth (green)', color: '#2f8a5b', text: 'The earth wire, with green insulation, goes to a metal plate deep in the ground near the house.' },
};
function MainsWires({ hi, appliances = [], blown }) {
  const ys = { live: 90, neutral: 150, earth: 210 };
  return <>
    {Object.entries(ys).map(([k, y]) => <g key={k}><line x1={40} y1={y} x2={960} y2={y} stroke={WIRES[k].color} strokeWidth={hi === k ? 12 : 6} opacity={hi && hi !== k ? 0.3 : 1} /><T x={50} y={y - 14} anchor="start" size={22} fill={WIRES[k].color}>{WIRES[k].label}</T></g>)}
    <rect x={200} y={72} width={90} height={36} rx="8" fill="#fff" stroke="#1f2933" strokeWidth="4" />
    {blown ? <><line x1={204} y1={90} x2={235} y2={90} stroke={RED} strokeWidth="4" /><line x1={256} y1={90} x2={286} y2={90} stroke={RED} strokeWidth="4" /></> : <line x1={204} y1={90} x2={286} y2={90} stroke="#1f2933" strokeWidth="3" />}
    <T x={245} y={60} size={22}>Fuse</T>
    {appliances.map((a, k) => { const x = 400 + k * 150; return <g key={a.id} opacity={a.on ? 1 : 0.45}><line x1={x - 30} y1={90} x2={x - 30} y2={300} stroke={WIRES.live.color} strokeWidth="4" /><line x1={x + 30} y1={150} x2={x + 30} y2={300} stroke="#1f2933" strokeWidth="4" /></g>; })}
  </>;
}

function WiresStep() {
  const [w, setW] = useState('live');
  return <>
    <Prompt kicker="Explore">Electricity comes into a house through the mains, past the electricity meter, to the fuse or MCB. Tap each wire.</Prompt>
    <Segments value={w} onChange={setW} options={Object.entries(WIRES).map(([value, o]) => ({ value, label: o.label }))} label="Wire" />
    <Board alt={`Mains wires; ${WIRES[w].label} highlighted`}>
      <MainsWires hi={w} />
      <Photo src={meterImg} x={120} y={260} w={360} h={280} />
      <Photo src={mcbImg} x={540} y={260} w={360} h={280} />
    </Board>
    <Caption term={WIRES[w].label}>{WIRES[w].text} The potential difference between live and neutral in India is 220 V.</Caption>
  </>;
}

const APPLIANCES = [{ id: 'bulb', label: 'Bulb 100 W', p: 100 }, { id: 'fan', label: 'Fan 75 W', p: 75 }, { id: 'iron', label: 'Iron 1000 W', p: 1000 }, { id: 'heater', label: 'Heater 1000 W', p: 1000 }];
function OverloadStep() {
  const [on, setOn] = useState([]); const rating = 5;
  const total = APPLIANCES.filter((a) => on.includes(a.id)).reduce((s, a) => s + a.p / 220, 0);
  const blown = total > rating;
  const toggle = (id) => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);
  return <>
    <Prompt kicker="Try">The appliances are joined in parallel on a 5 A circuit. Switch them on one by one.</Prompt>
    <Board alt={`Total current ${fmt(total)} amperes${blown ? '; the fuse has melted' : ''}`}>
      <MainsWires appliances={APPLIANCES.map((a) => ({ ...a, on: on.includes(a.id) && !blown }))} blown={blown} />
      {APPLIANCES.map((a, k) => { const x = 400 + k * 150; const lit = on.includes(a.id) && !blown; return <Tap key={a.id} x={x - 70} y={300} w={140} h={170} label={`${lit ? 'Switch off' : 'Switch on'} ${a.label}`} on={on.includes(a.id)} onTap={() => toggle(a.id)}>
        <rect x={x - 60} y={310} width={120} height={110} rx="10" fill={lit ? '#fff7cc' : '#f6f8f7'} stroke="#8b95a3" strokeWidth="3" />
        <T x={x} y={375} size={22}>{a.label.split(' ')[0]}</T>
        <T x={x} y={455} size={22} muted>{a.label.split(' ')[1]}</T>
      </Tap>; })}
      <Photo src={fuseImg} x={40} y={260} w={260} h={190} />
      <T x={170} y={500} size={26} fill={blown ? RED : undefined}>{`I = ${fmt(total)} A`}</T>
    </Board>
    <Row>{APPLIANCES.map((a) => <Button key={a.id} ghost={!on.includes(a.id)} onClick={() => toggle(a.id)}>{a.label}</Button>)}<Button ghost onClick={() => setOn([])}>Reset fuse</Button></Row>
    {blown ? <Caption tone="bad" term="Overloading: the fuse melts">{`${fmt(total)} A is more than 5 A. Joule heating melts the fuse wire and cuts off the current. Heavy appliances use a separate 15 A circuit.`}</Caption>
      : <Caption term="Each appliance has its own switch">In parallel each appliance gets the same 220 V. The currents add up in the main wire: I = P / V for each one.</Caption>}
  </>;
}

function EarthStep() {
  const [fault, setFault] = useState(false); const [earth, setEarth] = useState(true);
  const shock = fault && !earth;
  return <>
    <Prompt kicker="Try">The live wire touches the metal body of an iron. Compare it with and without the earth wire.</Prompt>
    <Segments value={earth ? 'yes' : 'no'} onChange={(v) => setEarth(v === 'yes')} options={[{ value: 'yes', label: 'Earth wire connected' }, { value: 'no', label: 'No earth wire' }]} label="Earth wire" />
    <Board alt={shock ? 'Unsafe: the metal body is live' : fault ? 'Fault current flows to earth and the fuse melts' : 'Normal working'} h={560}>
      <Photo src={ironImg} x={300} y={40} w={420} h={380} frame={false} />
      <line x1={40} y1={470} x2={960} y2={470} stroke={WIRES.live.color} strokeWidth="6" /><T x={50} y={455} anchor="start" size={22} fill={WIRES.live.color}>Live</T>
      {earth && <><line x1={620} y1={300} x2={620} y2={540} stroke={WIRES.earth.color} strokeWidth="6" /><T x={640} y={530} anchor="start" size={22} fill={WIRES.earth.color}>Earth</T></>}
      {fault && <path d="M 420 470 L 440 400 L 460 430 L 480 340" fill="none" stroke={RED} strokeWidth="6" />}
      {fault && earth && <Arrow x1={620} y1={330} x2={620} y2={520} color={RED} width={6} head={22} />}
      {shock && <T x={510} y={60} size={30} fill={RED}>Metal body at 220 V: danger</T>}
    </Board>
    <Row><Button active={fault} onClick={() => setFault(!fault)}>{fault ? 'Remove the fault' : 'Make a fault'}</Button></Row>
    {!fault ? <Caption term="Metal body earthed">The metal body of the iron is joined to the earth wire.</Caption>
      : earth ? <Caption term="Safe">The earth wire gives a low-resistance path. The leakage current flows to earth, keeping the body at the earth's potential, and the large current melts the fuse.</Caption>
      : <Caption tone="bad" term="Severe shock risk">Without the earth wire the metal body stays at 220 V. Anyone touching it gets a severe electric shock.</Caption>}
  </>;
}

/* ===================== Lessons ===================== */
const CHECK_THUMB = { question: 'How do you find the magnetic field direction around a straight current-carrying wire?', choices: [{ value: 'thumb', label: 'Use the right-hand thumb rule' }, { value: 'fleming', label: 'Use Fleming’s left-hand rule' }, { value: 'snell', label: 'Use Snell’s law' }], answer: 'thumb', explanation: 'Point your right thumb in the direction of current; your curled fingers show the direction of the magnetic field.' };
const LESSONS = {
  'magnetic-field-field-lines': {
    section: '12.1 Magnetic field and field lines', title: 'Magnetic field and field lines',
    steps: [{ id: 'compass', title: 'A compass near a magnet', C: CompassMagnetStep }, { id: 'filings', title: 'Iron filings', C: FilingsStep }, { id: 'lines', title: 'Field lines', C: FieldLinesStep }],
    check: { question: 'Why do two magnetic field lines never cross?', choices: [{ value: 'two', label: 'A compass would point two ways at once' }, { value: 'weak', label: 'The field is too weak there' }, { value: 'insulator', label: 'Air is an insulator' }], answer: 'two', explanation: 'At a crossing point the compass needle would have two directions, which is impossible.' },
  },
  'magnetic-field-current': {
    section: '12.2 Magnetic field due to a current', title: 'Magnetic field due to a current',
    steps: [{ id: 'oersted', title: 'Current moves a compass', C: OerstedStep }, { id: 'reverse', title: 'Reverse the current', C: ReverseStep }, { id: 'strength', title: 'More current', C: StrengthStep }],
    check: { question: 'What happens to the compass deflection when the current in the wire is reversed?', choices: [{ value: 'opposite', label: 'The needle deflects the opposite way' }, { value: 'same', label: 'It deflects the same way' }, { value: 'none', label: 'It does not deflect' }], answer: 'opposite', explanation: 'Reversing the current reverses the direction of the magnetic field it produces.' },
  },
  'magnetic-field-straight-conductor': {
    section: '12.2.1 Field of a straight conductor', title: 'Field round a straight wire',
    steps: [{ id: 'filings', title: 'Circles of filings', C: WireFilingsStep }, { id: 'current', title: 'Change the current', C: StrengthStep }, { id: 'distance', title: 'Move away from the wire', C: DistanceStep }],
    check: { question: 'What happens to the magnetic field of a straight wire as you move away from it?', choices: [{ value: 'decreases', label: 'It decreases' }, { value: 'increases', label: 'It increases' }, { value: 'same', label: 'It stays the same' }], answer: 'decreases', explanation: 'The field is inversely proportional to the distance from the wire.' },
  },
  'right-hand-thumb-rule': {
    section: '12.2.2 Right-hand thumb rule', title: 'Right-hand thumb rule',
    steps: [{ id: 'rule', title: 'Thumb and fingers', C: RuleStep }, { id: 'drag', title: 'Compass round the wire', C: DragCompassStep }, { id: 'line', title: 'A power line', C: PowerLineStep }],
    check: CHECK_THUMB,
  },
  'magnetic-field-circular-loop': {
    section: '12.2.3 Field of a circular loop', title: 'Field of a circular loop',
    steps: [{ id: 'view', title: 'Field of a loop', C: LoopViewStep }, { id: 'turns', title: 'More turns', C: TurnsStep }, { id: 'face', title: 'Which face is N?', C: LoopFaceStep }],
    check: { question: 'What happens to the field at the centre of a coil when it has more turns, with current unchanged?', choices: [{ value: 'stronger', label: 'It becomes stronger' }, { value: 'weaker', label: 'It becomes weaker' }, { value: 'same', label: 'It stays the same' }], answer: 'stronger', explanation: 'The fields of all the turns add up, so a coil of n turns gives n times the field of one turn.' },
  },
  'magnetic-field-solenoid': {
    section: '12.2.4 Field of a solenoid', title: 'Field of a solenoid',
    steps: [{ id: 'compare', title: 'Like a bar magnet', C: SolenoidCompareStep }, { id: 'poles', title: 'Find the poles', C: SolenoidPolesStep }, { id: 'electromagnet', title: 'Make an electromagnet', C: ElectromagnetStep }],
    check: { question: 'What is the magnetic field like inside a long solenoid?', choices: [{ value: 'uniform', label: 'Uniform: parallel straight lines' }, { value: 'zero', label: 'Zero' }, { value: 'circles', label: 'Circles round the axis' }], answer: 'uniform', explanation: 'The field lines inside a solenoid are parallel straight lines, so the field is the same at all points inside.' },
  },
  'force-on-current-carrying-conductor': {
    section: '12.3 Force on a current-carrying conductor', title: 'Force on a conductor in a field',
    steps: [{ id: 'rod', title: 'The rod moves', C: RodStep }, { id: 'fleming', title: 'Fleming’s left-hand rule', C: FlemingStep }, { id: 'angle', title: 'When is the force largest?', C: AngleStep }],
    check: { question: 'What happens to the force if the current direction is reversed but the field stays the same?', choices: [{ value: 'reverse', label: 'The force reverses' }, { value: 'same', label: 'The force stays the same' }, { value: 'zero', label: 'The force becomes zero' }], answer: 'reverse', explanation: 'Reversing the current reverses the force. Fleming’s left-hand rule shows the relationship.' },
  },
  'domestic-electric-circuits': {
    section: '12.4 Domestic electric circuits', title: 'Domestic electric circuits',
    steps: [{ id: 'wires', title: 'Live, neutral and earth', C: WiresStep }, { id: 'overload', title: 'Overloading and the fuse', C: OverloadStep }, { id: 'earth', title: 'Why we earth appliances', C: EarthStep }],
    check: { question: 'What is the earth wire for in a household appliance?', choices: [{ value: 'fault-path', label: 'It gives a low-resistance path for leakage current' }, { value: 'normal-current', label: 'It carries the normal working current' }, { value: 'voltage-increase', label: 'It raises the supply voltage' }], answer: 'fault-path', explanation: 'The metal body is joined to the earth wire, so leakage current flows to earth and the body stays at the earth’s potential.' },
  },
};

export default function MagnetismLab({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['magnetic-field-field-lines'];
  return <LessonRunner lesson={lesson} topicId={topicId || 'magnetic-field-field-lines'} onSimulationActivity={onSimulationActivity} credits={credits} />;
}
