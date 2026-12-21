import React, { useState } from 'react';
import { Prompt, Segments, Caption, Slider, Button, Row, Arrow, useTicker, useDrag } from '../lesson/LessonKit.jsx';
import { Board, T, Photo, BulbPhoto, Tap, Wire, CellSym, BulbSym, KeySym, MeterSym, ResistorSym, Electrons, GlowDef, useGid, Dial, nearest, fmt, LessonRunner, BLUE, RED, GREEN } from './ElectricityLab.jsx';
import cellImg from '../assets/electricity/cell.webp';
import bulbImg from '../assets/electricity/bulb.webp';
import keyImg from '../assets/electricity/key.webp';
import ammeterImg from '../assets/electricity/ammeter.webp';
import voltmeterImg from '../assets/electricity/voltmeter.webp';
import resistorImg from '../assets/electricity/resistors.webp';
import credits from '../assets/electricity/credits.json';
import './el-lab.css';

// NCERT Class 10 Science, Chapter 11 (11.1 to 11.3): current, potential difference, circuit diagrams.

/* ---------- One simple circuit: cell (left), plug key (bottom), bulb (right) ---------- */
const L = 170; const R = 830; const TOP = 150; const BOT = 420; const MID = 285;
// Conventional current path: from the + plate (top of the cell) round the circuit to the − plate.
const LOOP = [[L, MID - 30], [L, TOP], [R, TOP], [R, BOT], [L, BOT], [L, MID + 30]];

function SimpleCircuit({ closed, cells = 1, t = 0, glow, photos = true, ammeter = false, children, onKey, bulbLabel = true }) {
  const gid = useGid('bulb');
  const level = closed ? (glow ?? 1) : 0;
  return <>
    <GlowDef id={gid} />
    <Wire pts={[[L, MID - 30], [L, TOP], [R, TOP], [R, BOT], [L, BOT], [L, MID + 30]]} />
    <CellSym x={L} y={MID} n={cells} vertical />
    <BulbSym x={R} y={MID} vertical glow={level} gid={gid} />
    {ammeter && <MeterSym x={500} y={TOP} letter="A" />}
    {onKey ? <Tap x={440} y={BOT - 50} w={120} h={100} label={closed ? 'Open the plug key' : 'Close the plug key'} onTap={onKey} on={closed}><KeySym x={500} y={BOT} closed={closed} /></Tap> : <KeySym x={500} y={BOT} closed={closed} />}
    {closed && <Electrons pts={LOOP} t={t} speed={40 + 25 * cells} />}
    <T x={L - 50} y={MID + 10} anchor="end" size={26}>{cells > 1 ? `${cells} cells` : 'Cell'}</T>
    {bulbLabel && <T x={R + 50} y={MID + 10} anchor="start" size={26}>Bulb</T>}
    <T x={500} y={BOT + 80} size={26}>Plug key</T>
    {photos && <>
      <Photo src={cellImg} x={200} y={195} w={170} h={180} />
      <Photo src={keyImg} x={415} y={195} w={170} h={180} />
      <BulbPhoto src={bulbImg} x={630} y={195} w={170} h={180} level={level} />
    </>}
    {children}
  </>;
}

/* ---------- 11.1 Electric current and circuit ---------- */
const PARTS = {
  cell: { label: 'Cell', ring: { cx: 230, cy: 285, rx: 110, ry: 120 }, term: 'Cell', text: 'The cell is the source. Its long plate is the positive (+) terminal and its short plate is the negative (−) terminal.' },
  key: { label: 'Plug key', ring: { cx: 500, cy: 340, rx: 120, ry: 140 }, term: 'Plug key (switch)', text: 'The key makes or breaks the conducting path. Current flows only when the key is closed.' },
  bulb: { label: 'Bulb', ring: { cx: 770, cy: 285, rx: 110, ry: 120 }, term: 'Bulb', text: 'The bulb glows when current flows through its filament.' },
  wires: { label: 'Wires', ring: { cx: 500, cy: 150, rx: 360, ry: 40 }, term: 'Connecting wires', text: 'Copper wires join the parts into one continuous loop, called a closed circuit.' },
};

function CircuitPartsStep() {
  const [part, setPart] = useState('cell'); const p = PARTS[part];
  return <>
    <Prompt kicker="Explore">An electric circuit is a continuous path for current. Tap a part to find it.</Prompt>
    <Segments value={part} onChange={setPart} options={Object.entries(PARTS).map(([value, o]) => ({ value, label: o.label }))} />
    <Board alt="A cell, a plug key and a bulb joined by wires, with photos of each part">
      <SimpleCircuit closed={false} />
      <ellipse cx={p.ring.cx} cy={p.ring.cy} rx={p.ring.rx} ry={p.ring.ry} className="lk-ring" style={{ strokeWidth: 4 }} />
    </Board>
    <Caption term={p.term}>{p.text}</Caption>
  </>;
}

function CloseKeyStep() {
  const [closed, setClosed] = useState(false); const t = useTicker(closed);
  return <>
    <Prompt kicker="Try">Tap the plug key to close it. Watch the bulb and the electrons.</Prompt>
    <Board alt={closed ? 'Closed circuit: the bulb glows and electrons move along the wires' : 'Open circuit: the bulb is off'}>
      <SimpleCircuit closed={closed} t={t} onKey={() => setClosed(!closed)} />
      {closed && <><Arrow x1={330} y1={TOP - 40} x2={470} y2={TOP - 40} color={RED} width={5} head={18} /><T x={250} y={TOP - 30} size={24} fill={RED}>Current</T>
        <Arrow x1={670} y1={TOP - 40} x2={530} y2={TOP - 40} color={BLUE} width={5} head={18} /><T x={760} y={TOP - 30} size={24} fill={BLUE}>Electrons</T></>}
    </Board>
    <Row><Button active={closed} onClick={() => setClosed(!closed)}>{closed ? 'Open the key' : 'Close the key'}</Button></Row>
    {closed ? <Caption term="Closed circuit">Electrons flow from the − terminal round to the + terminal. The direction of electric current is taken as the opposite way, from + to −.</Caption>
      : <Caption tone="warn" term="Open circuit">The key breaks the path, so no current flows and the bulb stays off.</Caption>}
  </>;
}

function ChargeStep() {
  const [current, setCurrent] = useState(0.5); const [minutes, setMinutes] = useState(0);
  const t = useTicker(true); const q = current * minutes * 60;
  return <>
    <Prompt kicker="Count">Electric current is the charge passing a point each second, I = Q / t. Set the current, then run the circuit one minute at a time.</Prompt>
    <Board alt="Closed circuit with an ammeter reading the current">
      <SimpleCircuit closed t={t} glow={0.4 + current} ammeter photos={false}>
        <Photo src={ammeterImg} x={220} y={190} w={200} h={190} />
        <Dial x={640} y={320} r={95} value={current} max={1} unit={`${fmt(current)} A`} label="A" />
      </SimpleCircuit>
    </Board>
    <Slider label="Current" value={current} min={0.1} max={1} step={0.1} onChange={(v) => { setCurrent(v); setMinutes(0); }} format={(v) => `${fmt(v)} A`} left="0.1 A" right="1 A" />
    <Row><Button onClick={() => setMinutes(Math.min(10, minutes + 1))} disabled={minutes >= 10}>Run 1 minute</Button><Button ghost onClick={() => setMinutes(0)}>Reset</Button><span className="lk-count">{minutes} min</span></Row>
    <Caption term={`Q = I × t = ${fmt(current)} A × ${minutes * 60} s = ${fmt(q, 0)} C`}>
      {minutes === 10 && current === 0.5 ? 'This is Example 11.1: a bulb drawing 0.5 A for 10 minutes passes 300 C of charge.' : 'The SI unit of charge is the coulomb (C). One coulomb is the charge of about 6 × 10¹⁸ electrons.'}
    </Caption>
  </>;
}

/* ---------- 11.2 Electric potential and potential difference ---------- */
function CellsStep() {
  const [cells, setCells] = useState(1); const t = useTicker(true);
  return <>
    <Prompt kicker="Try">A cell pushes charges round the circuit. Add cells and compare the bulb.</Prompt>
    <Segments value={cells} onChange={setCells} options={[1, 2, 3].map((n) => ({ value: n, label: `${n} cell${n > 1 ? 's' : ''} · ${fmt(1.5 * n, 1)} V` }))} label="Number of cells" />
    <Board alt={`${cells} cells in series make ${1.5 * cells} volts`}>
      <SimpleCircuit closed cells={cells} t={t} glow={0.25 * cells * cells} />
    </Board>
    <Caption term={`Potential difference ${fmt(1.5 * cells, 1)} V`}>The chemical action in each cell makes a potential difference of 1.5 V across its terminals. Cells joined in series make a battery with a larger push, so more current flows.</Caption>
  </>;
}

const VM_TARGETS = [
  { id: 'across', x: 830, y: 285, r: 90, label: 'Across the bulb' },
  { id: 'series', x: 500, y: 150, r: 90, label: 'In the top wire' },
];

function VoltmeterStep() {
  const start = { x: 500, y: 300 };
  const [pos, setPos] = useState(start); const [placed, setPlaced] = useState(null);
  const t = useTicker(true); const [off, setOff] = useState({ x: 0, y: 0 });
  const { dragging, dragProps } = useDrag({
    onStart: (p) => { setOff({ x: p.x - pos.x, y: p.y - pos.y }); setPlaced(null); },
    onMove: (p) => setPos({ x: p.x - off.x, y: p.y - off.y }),
    onEnd: (p) => { const tg = nearest(VM_TARGETS, { x: p.x - off.x, y: p.y - off.y }, 130); if (tg) place(tg.id); else setPos(start); },
  });
  function place(id) { const tg = VM_TARGETS.find((x) => x.id === id); setPlaced(id); setPos(id === 'across' ? { x: 940, y: 285 } : { x: tg.x, y: tg.y }); }
  const near = dragging ? nearest(VM_TARGETS, pos, 130)?.id : null;
  const series = placed === 'series';
  return <>
    <Prompt kicker="Try">Potential difference is measured with a voltmeter. Drag the voltmeter onto the circuit.</Prompt>
    <Board alt="Circuit with a voltmeter to place" h={560}>
      <SimpleCircuit closed={!series} t={t} photos={false} bulbLabel={placed !== 'across'} />
      {!placed && VM_TARGETS.map((tg) => <circle key={tg.id} cx={tg.x} cy={tg.y} r={tg.r * 0.7} className={`el-drop ${near === tg.id ? 'el-near' : ''}`} />)}
      {placed === 'across' && <><Wire pts={[[R, TOP], [940, TOP], [940, 255]]} color={GREEN} width={4} /><Wire pts={[[R, BOT], [940, BOT], [940, 315]]} color={GREEN} width={4} /><Dial x={500} y={330} r={90} value={1.5} max={3} unit="1.5 V" label="V" /></>}
      {series && <T x={500} y={330} size={28} fill={RED}>No current: bulb off</T>}
      <g transform={`translate(${pos.x} ${pos.y})`} {...dragProps} role="button" tabIndex={-1} aria-label="Voltmeter">
        {placed ? <MeterSym x={0} y={0} letter="V" /> : <><Photo src={voltmeterImg} x={-80} y={-80} w={160} h={160} /><T x={0} y={105} size={24}>Voltmeter</T></>}
      </g>
    </Board>
    <Row>{VM_TARGETS.map((tg) => <Button key={tg.id} ghost={placed !== tg.id} onClick={() => place(tg.id)}>{tg.label}</Button>)}<Button ghost onClick={() => { setPlaced(null); setPos(start); }}>Reset</Button></Row>
    {placed === 'across' ? <Caption term="Voltmeter in parallel">The voltmeter is joined across the two ends of the bulb. It reads the potential difference across the bulb.</Caption>
      : series ? <Caption tone="warn" term="Not in series">A voltmeter has a very high resistance. In series it almost stops the current. Join it across the part you are measuring.</Caption>
      : <Caption term="Volt (V)">The SI unit of potential difference is the volt. 1 V = 1 J / 1 C.</Caption>}
  </>;
}

function WorkStep() {
  const [pick, setPick] = useState(null); const [q, setQ] = useState(2);
  const choices = [{ v: 6, l: '6 J' }, { v: 24, l: '24 J' }, { v: 14, l: '14 J' }];
  return <>
    <Prompt kicker="Predict">How much work is done in moving a charge of 2 C across two points with a potential difference of 12 V?</Prompt>
    <div className="el-choices">{choices.map((c) => <Button key={c.v} ghost={pick !== c.v} onClick={() => setPick(c.v)}>{c.l}</Button>)}</div>
    <Board alt={`Moving ${q} coulombs across 12 volts`} h={420}>
      {Array.from({ length: 8 }, (_, i) => <Photo key={i} src={cellImg} x={30 + (i % 2) * 140} y={20 + Math.floor(i / 2) * 82} w={136} h={78} />)}
      <T x={168} y={370} size={24}>8 cells × 1.5 V = 12 V</T>
      {Array.from({ length: q }, (_, i) => <g key={i}><circle cx={380 + i * 110} cy={160} r={40} fill="#eaf2fb" stroke={BLUE} strokeWidth="4" /><T x={380 + i * 110} y={170} size={28} fill={BLUE}>1 C</T></g>)}
      <Arrow x1={350} y1={250} x2={880} y2={250} color={INK_ARROW} width={5} head={20} />
      <T x={615} y={310} size={30}>{pick ? `W = V × Q = 12 V × ${q} C = ${12 * q} J` : 'W = V × Q'}</T>
    </Board>
    {pick && <Slider label="Charge moved" value={q} min={1} max={5} onChange={setQ} format={(v) => `${v} C`} left="1 C" right="5 C" />}
    {!pick ? <Caption term="Potential difference">V = W / Q: the work done to move a unit charge from one point to the other.</Caption>
      : pick === 24 ? <Caption term={q === 2 ? '24 J' : `${12 * q} J`}>{q === 2 ? 'W = V × Q = 12 V × 2 C = 24 J (NCERT example). Move the slider to change the charge.' : `W = 12 V × ${q} C = ${12 * q} J. The work done is proportional to the charge moved.`}</Caption>
      : <Caption tone="warn" term="Not quite">Multiply, do not divide or add: W = V × Q = 12 V × 2 C = 24 J.</Caption>}
  </>;
}
const INK_ARROW = '#5f6b76';

/* ---------- 11.3 Circuit diagram ---------- */
const SYMBOLS = [
  { id: 'cell', name: 'Electric cell', img: cellImg, Sym: (p) => <CellSym {...p} /> },
  { id: 'key', name: 'Plug key (closed)', img: keyImg, Sym: (p) => <KeySym {...p} closed /> },
  { id: 'bulb', name: 'Electric bulb', img: bulbImg, Sym: (p) => <BulbSym {...p} /> },
  { id: 'resistor', name: 'Resistor', img: resistorImg, Sym: (p) => <ResistorSym {...p} width={90} /> },
  { id: 'ammeter', name: 'Ammeter', img: ammeterImg, Sym: (p) => <MeterSym {...p} letter="A" /> },
  { id: 'voltmeter', name: 'Voltmeter', img: voltmeterImg, Sym: (p) => <MeterSym {...p} letter="V" /> },
];
const SYMBOL_ORDER = ['ammeter', 'resistor', 'cell', 'voltmeter', 'bulb', 'key'];

function MatchStep() {
  const [sel, setSel] = useState(null); const [done, setDone] = useState([]); const [miss, setMiss] = useState(null);
  const px = (i) => 90 + i * 164; const sx = (id) => 90 + SYMBOL_ORDER.indexOf(id) * 164;
  function tapSymbol(id) {
    if (!sel) { setMiss('Tap a photo first.'); return; }
    if (id === sel) { setDone([...done, id]); setSel(null); setMiss(null); } else setMiss(`That is the symbol for the ${SYMBOLS.find((s) => s.id === id).name.toLowerCase()}.`);
  }
  const last = SYMBOLS.find((s) => s.id === done[done.length - 1]);
  return <>
    <Prompt kicker="Try">Tap a photo, then tap its circuit symbol (Table 11.1).</Prompt>
    <Board alt="Photos of six components above six circuit symbols" h={520}>
      {done.map((id) => <line key={id} x1={px(SYMBOLS.findIndex((s) => s.id === id))} y1={200} x2={sx(id)} y2={370} stroke={GREEN} strokeWidth="4" />)}
      {SYMBOLS.map((s, i) => <Tap key={s.id} x={px(i) - 75} y={30} w={150} h={170} label={`Photo: ${done.includes(s.id) ? s.name : `component ${i + 1}`}`} on={sel === s.id || done.includes(s.id)} onTap={() => { if (!done.includes(s.id)) { setSel(s.id); setMiss(null); } }}>
        <Photo src={s.img} x={px(i) - 70} y={35} w={140} h={160} />
      </Tap>)}
      {SYMBOL_ORDER.map((id) => { const s = SYMBOLS.find((x) => x.id === id); const x = sx(id); return <Tap key={id} x={x - 75} y={370} w={150} h={120} label={`Symbol ${SYMBOL_ORDER.indexOf(id) + 1}`} on={done.includes(id)} onTap={() => { if (!done.includes(id)) tapSymbol(id); }}>
        <line x1={x - 70} y1={430} x2={x + 70} y2={430} stroke="#1f2933" strokeWidth="4" />{s.Sym({ x, y: 430 })}
        {done.includes(id) && <T x={x} y={490} size={22}>{s.name.replace(' (closed)', '')}</T>}
      </Tap>; })}
    </Board>
    <Row><span className="lk-count">{done.length} of {SYMBOLS.length} matched</span><Button ghost onClick={() => { setDone([]); setSel(null); setMiss(null); }}>Reset</Button></Row>
    {miss ? <Caption tone="warn" term="Not yet">{miss}</Caption>
      : done.length === SYMBOLS.length ? <Caption term="All matched">A circuit diagram uses these symbols so that anyone can read the circuit quickly.</Caption>
      : last ? <Caption term={last.name}>{last.id === 'cell' ? 'The longer line is the + terminal.' : last.id === 'ammeter' ? 'Measures current. It is joined in series.' : last.id === 'voltmeter' ? 'Measures potential difference. It is joined in parallel.' : last.id === 'resistor' ? 'A zigzag line shows a resistance.' : last.id === 'key' ? 'A dot inside the brackets shows the plug is in.' : 'A circle with a cross shows a bulb.'}</Caption>
      : <Caption term={sel ? 'Now tap its symbol' : 'Symbols'}>{sel ? 'Find the matching symbol in the bottom row.' : 'Each component has a standard symbol.'}</Caption>}
  </>;
}

const GAPS = [
  { id: 'g1', x: L, y: MID, vertical: true },
  { id: 'g2', x: 500, y: BOT, vertical: false },
  { id: 'g3', x: R, y: MID, vertical: true },
];
const TRAY = [{ id: 'cell', name: 'Cell' }, { id: 'key', name: 'Plug key' }, { id: 'bulb', name: 'Bulb' }];

function BuildStep() {
  const [fill, setFill] = useState({}); const [sel, setSel] = useState(null);
  const placedIds = Object.values(fill);
  const complete = TRAY.every((c) => placedIds.includes(c.id));
  const [closed, setClosed] = useState(false); const t = useTicker(complete && closed);
  const gid = useGid('b');
  function put(gap) { if (!sel) return; const next = { ...fill }; for (const k of Object.keys(next)) if (next[k] === sel) delete next[k]; next[gap] = sel; setFill(next); setSel(null); }
  const cellGap = GAPS.find((g) => fill[g.id] === 'cell');
  const sym = (id, g, inTray) => id === 'cell' ? <CellSym x={g.x} y={g.y} vertical={g.vertical} /> : id === 'key' ? <KeySym x={g.x} y={g.y} vertical={g.vertical} closed={inTray ? false : closed} /> : <BulbSym x={g.x} y={g.y} vertical={g.vertical} glow={complete && closed && !inTray ? 1 : 0} gid={gid} />;
  return <>
    <Prompt kicker="Try">Draw the circuit of Fig. 11.1. Tap a symbol in the tray, then tap a gap.</Prompt>
    <Board alt="A circuit loop with three gaps and a tray of symbols" h={600}>
      <GlowDef id={gid} />
      <Wire pts={[[L, MID - 40], [L, TOP], [R, TOP], [R, MID - 40]]} /><Wire pts={[[R, MID + 40], [R, BOT], [L, BOT], [L, MID + 40]]} />
      <Wire pts={[[L, BOT], [440, BOT]]} /><Wire pts={[[560, BOT], [R, BOT]]} />
      <rect x={440} y={BOT - 8} width={120} height={16} fill="#fff" /><rect x={L - 8} y={MID - 40} width={16} height={80} fill="#fff" /><rect x={R - 8} y={MID - 40} width={16} height={80} fill="#fff" />
      {GAPS.map((g) => <Tap key={g.id} x={g.x - 60} y={g.y - 60} w={120} h={120} label={fill[g.id] ? `Gap holds ${fill[g.id]}` : 'Empty gap'} onTap={() => (fill[g.id] === 'key' && complete && !sel ? setClosed(!closed) : put(g.id))}>
        {fill[g.id] ? sym(fill[g.id], g) : <circle cx={g.x} cy={g.y} r="40" className="el-drop" />}
      </Tap>)}
      {complete && closed && cellGap && <Electrons pts={cellGap.id === 'g3' ? [...LOOP].reverse() : LOOP} t={t} />}
      {TRAY.map((c, i) => { const x = 280 + i * 220; const used = placedIds.includes(c.id); return <Tap key={c.id} x={x - 90} y={470} w={180} h={110} label={`Tray: ${c.name}`} on={sel === c.id} onTap={() => setSel(c.id)}>
        <g opacity={used ? 0.35 : 1}><line x1={x - 60} y1={510} x2={x + 60} y2={510} stroke="#1f2933" strokeWidth="4" />{sym(c.id, { x, y: 510, vertical: false }, true)}<T x={x} y={568} size={24}>{c.name}</T></g>
      </Tap>; })}
    </Board>
    <Row>{complete && <Button active={closed} onClick={() => setClosed(!closed)}>{closed ? 'Open the key' : 'Close the key'}</Button>}<Button ghost onClick={() => { setFill({}); setSel(null); setClosed(false); }}>Clear</Button></Row>
    {complete ? (closed ? <Caption term="Working circuit">The bulb glows. In a series loop the parts can be in any order: the same current passes through each.</Caption>
      : <Caption term="Circuit drawn">Now tap the plug key or the button to close it.</Caption>)
      : <Caption term={sel ? `${TRAY.find((c) => c.id === sel).name} selected` : 'Fill the gaps'}>{sel ? 'Tap an empty gap in the loop.' : 'Place a cell, a plug key and a bulb.'}</Caption>}
  </>;
}

function DirectionStep() {
  const [pick, setPick] = useState(null); const t = useTicker(pick != null);
  return <>
    <Prompt kicker="Predict">The key is closed. Which way is the electric current in the wires outside the cell?</Prompt>
    <Board alt="Closed circuit; choose the direction of current">
      <SimpleCircuit closed t={pick ? t : 0} photos={false}>
        <Tap x={250} y={TOP - 95} w={220} h={70} label="Clockwise: from + round to −" on={pick === 'cw'} onTap={() => setPick('cw')}><Arrow x1={270} y1={TOP - 60} x2={450} y2={TOP - 60} color={RED} width={6} head={22} /></Tap>
        <Tap x={530} y={TOP - 95} w={220} h={70} label="Anticlockwise: from − round to +" bad={pick === 'acw'} onTap={() => setPick('acw')}><Arrow x1={730} y1={TOP - 60} x2={550} y2={TOP - 60} color={BLUE} width={6} head={22} /></Tap>
        <T x={500} y={300} size={26} muted>+ is the long plate (top)</T>
      </SimpleCircuit>
    </Board>
    <Row><Button ghost={pick !== 'cw'} onClick={() => setPick('cw')}>From + to −</Button><Button ghost={pick !== 'acw'} onClick={() => setPick('acw')}>From − to +</Button></Row>
    {pick === 'cw' ? <Caption term="Right: from + to −">By convention, current flows from the positive terminal through the circuit to the negative terminal. The blue electrons drift the opposite way.</Caption>
      : pick === 'acw' ? <Caption tone="warn" term="That is the electrons' way">Electrons move from − to +. Electric current is taken in the opposite direction, from + to −.</Caption>
      : <Caption term="Two directions">Electrons and conventional current move in opposite directions.</Caption>}
  </>;
}

/* ---------- Lessons ---------- */
const LESSONS = {
  'electric-current-circuit': {
    section: '11.1 Electric current and circuit', title: 'Electric current and circuit',
    steps: [{ id: 'parts', title: 'Parts of a circuit', C: CircuitPartsStep }, { id: 'close', title: 'Close the circuit', C: CloseKeyStep }, { id: 'charge', title: 'Current is charge per second', C: ChargeStep }],
    check: { question: 'What is needed for current to flow continuously?', choices: [{ value: 'closed', label: 'A closed conducting loop' }, { value: 'open', label: 'An open wire end' }, { value: 'battery-only', label: 'A battery with no complete path' }], answer: 'closed', explanation: 'Current flows only when there is a complete conducting path from one terminal of the source to the other.' },
  },
  'electric-potential-difference': {
    section: '11.2 Electric potential and potential difference', title: 'Potential difference',
    steps: [{ id: 'cells', title: 'Cells push the charge', C: CellsStep }, { id: 'voltmeter', title: 'Measure with a voltmeter', C: VoltmeterStep }, { id: 'work', title: 'Work done on a charge', C: WorkStep }],
    check: { question: 'How is a voltmeter connected to measure the potential difference across a bulb?', choices: [{ value: 'parallel', label: 'In parallel, across the bulb' }, { value: 'series', label: 'In series with the bulb' }, { value: 'either', label: 'Either way gives the same reading' }], answer: 'parallel', explanation: 'A voltmeter is always connected in parallel across the points between which the potential difference is measured.' },
  },
  'circuit-diagram': {
    section: '11.3 Circuit diagram', title: 'Circuit diagram',
    steps: [{ id: 'match', title: 'Photos and symbols', C: MatchStep }, { id: 'build', title: 'Draw the circuit', C: BuildStep }, { id: 'direction', title: 'Direction of current', C: DirectionStep }],
    check: { question: 'In the symbol for a cell, which plate is the positive terminal?', choices: [{ value: 'long', label: 'The longer, thinner line' }, { value: 'short', label: 'The shorter, thicker line' }, { value: 'none', label: 'Either line' }], answer: 'long', explanation: 'In Table 11.1 the longer line of a cell is the positive (+) terminal and the shorter line is the negative (−) terminal.' },
  },
};

export default function CircuitNetworkLab({ topicId, onSimulationActivity }) {
  const lesson = LESSONS[topicId] || LESSONS['electric-current-circuit'];
  return <LessonRunner lesson={lesson} topicId={topicId || 'electric-current-circuit'} onSimulationActivity={onSimulationActivity} credits={credits} />;
}
