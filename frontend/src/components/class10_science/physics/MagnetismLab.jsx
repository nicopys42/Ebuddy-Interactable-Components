import React, { useMemo, useState } from 'react';
import { fieldAtLoopCenter, fieldAroundStraightWire, fieldInsideSolenoid, forceOnConductor } from '../../../services/physics/magnetismCalculations.js';
import './OpticsLabs.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';

const TOPIC_MODE = {
  'magnetic-field-field-lines': 'straight',
  'magnetic-field-current': 'straight',
  'magnetic-field-straight-conductor': 'straight',
  'right-hand-thumb-rule': 'straight',
  'magnetic-field-circular-loop': 'loop',
  'magnetic-field-solenoid': 'solenoid',
  'force-on-current-carrying-conductor': 'force',
  'domestic-electric-circuits': 'domestic',
};

export default function MagnetismLab({ topicId, onSimulationActivity }) {
  const mode = TOPIC_MODE[topicId] || 'straight';
  const [current, setCurrent] = useState(3);
  const [turns, setTurns] = useState(8);
  const [direction, setDirection] = useState('out');
  const [core, setCore] = useState('air');
  const [wireRadius, setWireRadius] = useState(4);
  const [coilRadius, setCoilRadius] = useState(5);
  const [coilLength, setCoilLength] = useState(20);
  const [fieldMilliTesla, setFieldMilliTesla] = useState(5);
  const [conductorLengthCm, setConductorLengthCm] = useState(20);
  const [angle, setAngle] = useState(90);
  const [fieldDirection, setFieldDirection] = useState('right');
  const [fault, setFault] = useState(false);
  const [fuseIntact, setFuseIntact] = useState(true);

  const isStraight = mode === 'straight';
  const isLoop = mode === 'loop';
  const isSolenoid = mode === 'solenoid';
  const isForce = mode === 'force';
  const isDomestic = mode === 'domestic';
  const relativePermeability = core === 'iron' ? 1000 : 1;
  const fieldMicroTesla = useMemo(() => fieldAroundStraightWire({ current, radiusCm: wireRadius }), [current, wireRadius]);
  const loopMilliTesla = useMemo(() => fieldAtLoopCenter({ current, turns, radiusCm: coilRadius }), [current, turns, coilRadius]);
  const solenoidMilliTesla = useMemo(() => fieldInsideSolenoid({ current, turns, lengthCm: coilLength, relativePermeability }), [current, turns, coilLength, relativePermeability]);
  const forceMilliNewton = forceOnConductor({ magneticFieldT: fieldMilliTesla / 1000, current, lengthM: conductorLengthCm / 100, angleDegrees: angle }) * 1000;
  const forceUp = (direction === 'out') === (fieldDirection === 'right');
  const title = isDomestic ? 'A safer way to picture house wiring' : isForce ? 'Force on a wire in a magnetic field' : isLoop ? 'Field at the centre of a coil' : isSolenoid ? 'Inside a solenoid' : 'Field around a straight wire';
  const fieldValue = isStraight ? `${fieldMicroTesla.toFixed(1)} μT` : isLoop ? `${loopMilliTesla.toFixed(3)} mT` : `${solenoidMilliTesla.toFixed(3)} mT`;

  return (
    <section className="optics-lab magnetism-lab" aria-label={title}>
      <div className="optics-lab-heading">
        <div><span className="optics-eyebrow">CLASS 10 · MAGNETIC EFFECTS</span><h2>{title}</h2><p>{isDomestic ? 'Follow the live, neutral and earth paths in a household circuit.' : 'Change the current or geometry and see how the field or force responds.'}</p></div>
        <span className="optics-formula">{isForce ? 'F = BIL sin θ' : isStraight ? 'B = μ₀I / 2πr' : isLoop ? 'B = μ₀NI / 2R' : isSolenoid ? 'B ≈ μ₀μᵣNI / L' : 'Live · Neutral · Earth'}</span>
      </div>

      {isDomestic ? <DomesticDiagram fault={fault} fuseIntact={fuseIntact} /> : <div className="optics-diagram-wrap">
        <svg viewBox="0 0 840 410" role="img" aria-label={isForce ? `A wire in a ${fieldMilliTesla} millitesla magnetic field experiences ${forceMilliNewton.toFixed(2)} millinewtons of force` : `Magnetic field illustration; calculated field ${fieldValue}`}>
          <rect width="840" height="410" rx="18" fill="#f0eee5" />
          {isStraight && <StraightField direction={direction} fieldMicroTesla={fieldMicroTesla} />}
          {isLoop && <LoopField direction={direction} turns={turns} fieldMilliTesla={loopMilliTesla} />}
          {isSolenoid && <SolenoidField direction={direction} turns={turns} core={core} />}
          {isForce && <ForceDiagram direction={direction} fieldDirection={fieldDirection} forceUp={forceUp} />}
        </svg>
      </div>}

      {isDomestic ? <div className="circuit-parts domestic-controls">
        <button type="button" className={fault ? 'active' : ''} aria-pressed={fault} onClick={() => setFault((value) => !value)}>Simulate an insulation fault</button>
        <button type="button" className={fuseIntact ? 'active' : ''} aria-pressed={fuseIntact} onClick={() => setFuseIntact((value) => !value)}>{fuseIntact ? 'Fuse intact' : 'Fuse blown'}</button>
      </div> : <div className="optics-controls">
        <RangeControl label="Current" value={current} unit="A" min={1} max={8} onChange={setCurrent} />
        {isStraight && <RangeControl label="Distance from wire" value={wireRadius} unit="cm" min={1} max={10} onChange={setWireRadius} />}
        {(isLoop || isSolenoid) && <RangeControl label="Coil turns" value={turns} unit="turns" min={1} max={30} onChange={setTurns} />}
        {isLoop && <RangeControl label="Loop radius" value={coilRadius} unit="cm" min={2} max={12} onChange={setCoilRadius} />}
        {isSolenoid && <>
          <RangeControl label="Solenoid length" value={coilLength} unit="cm" min={10} max={50} onChange={setCoilLength} />
          <label>Core material<select value={core} onChange={(event) => setCore(event.target.value)}><option value="air">Air core</option><option value="iron">Soft iron · simplified saturation</option></select></label>
        </>}
        {isForce && <>
          <RangeControl label="Magnetic field" value={fieldMilliTesla} unit="mT" min={1} max={10} onChange={setFieldMilliTesla} />
          <RangeControl label="Wire length in field" value={conductorLengthCm} unit="cm" min={5} max={50} onChange={setConductorLengthCm} />
          <RangeControl label="Angle between wire and field" value={angle} unit="°" min={0} max={90} onChange={setAngle} />
          <label>Field direction<select value={fieldDirection} onChange={(event) => setFieldDirection(event.target.value)}><option value="right">North to South · →</option><option value="left">Reverse field · ←</option></select></label>
        </>}
        <label>{isStraight || isForce ? 'Current direction' : 'Current around the coil'}<select value={direction} onChange={(event) => setDirection(event.target.value)}>{isStraight || isForce ? <><option value="out">Out of page · ⊙</option><option value="in">Into page · ⊗</option></> : <><option value="out">Counterclockwise · viewed from right end</option><option value="in">Clockwise · viewed from right end</option></>}</select></label>
      </div>}

      <div className="optics-results">
        {isDomestic ? <>
          <Result label="Live" value="Supply enters through the fuse and switch" />
          <Result label="Neutral" value="Completes the normal operating path" />
          <Result label="Earth" value={fault ? fuseIntact ? 'Fault path active; fuse should disconnect' : 'Safety path remains after fuse disconnects' : 'Connects exposed metal to earth'}/>
        </> : isForce ? <>
          <Result label="Force magnitude" value={`${forceMilliNewton.toFixed(2)} mN`} />
          <Result label="Force direction" value={`${forceUp ? 'Up' : 'Down'} (Fleming’s left-hand rule)`} />
          <Result label="At 0° or 180°" value="No force · wire is parallel to the field" />
        </> : <>
          <Result label="Calculated field" value={fieldValue} />
          <Result label="Current" value={`${current} A · ${direction === 'out' ? 'out of page' : 'into page'}`} />
          {isLoop && <Result label="Turns" value={`${turns}`} />}
          {isSolenoid && <Result label="Core model" value={core === 'iron' ? 'Iron increases the idealised field' : 'Air core'} />}
        </>}
      </div>

      <p className="optics-explanation">{isDomestic
        ? fault ? fuseIntact ? 'With an insulation fault, current can flow from the live conductor to the metal case and then through the earth wire. A fuse or circuit breaker should disconnect the supply. This diagram is for learning only; do not use it to wire a real circuit.' : 'The fuse is shown open. The earth wire still connects the case to ground; the diagram does not represent a live experiment.' : 'During normal operation, current travels through live and neutral. The earth wire connects exposed conductive parts to ground so a fault can trip protection. This is a schematic, not wiring guidance.'
        : isForce ? 'Force grows with field strength, current and the length of wire in the field. It is zero when the wire runs parallel to the field. Reverse either the field or current to reverse the force.'
          : isStraight ? `At ${wireRadius} cm from the wire, the ideal long-wire equation gives ${fieldMicroTesla.toFixed(1)} μT. Magnetic field direction wraps around the current; the right-hand thumb rule relates the two.`
            : isLoop ? 'At the centre of a circular coil, the field is perpendicular to the plane of the loop. More turns and more current produce a stronger field.'
              : `For this long-solenoid model, the field is ${solenoidMilliTesla.toFixed(1)} mT. Iron raises the field at first, then the model levels off near 1.6 T to show magnetic saturation. Real iron has a more complex material-specific curve.`}</p>
      <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...checkFor(mode)} />
    </section>
  );
}

function RangeControl({ label, value, unit, min, max, onChange }) { return <label>{label}<output>{value} {unit}</output><input type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>; }
function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }

function StraightField({ direction, fieldMicroTesla }) {
  const sweep = direction === 'out' ? 0 : 1;
  return <>
    {[68, 105, 145].map((radius, index) => <circle key={radius} cx="420" cy="202" r={radius} fill="none" stroke="#458390" strokeWidth="2" strokeOpacity={0.75 - index * 0.16} />)}
    {[0, 90, 180, 270].map((rotation) => <g key={rotation} transform={`rotate(${rotation} 420 202)`}><path d={`M420 134 A68 68 0 0 ${sweep} 468 154`} fill="none" stroke="#458390" strokeWidth="2" markerEnd="url(#field-arrow)"/></g>)}
    <circle cx="420" cy="202" r="23" fill="#fffefa" stroke="#9b6843" strokeWidth="3"/><text x="411" y="209" className="lab-label">{direction === 'out' ? '⊙' : '⊗'}</text>
    <text x="420" y="385" textAnchor="middle" className="lab-label muted">B = {fieldMicroTesla.toFixed(1)} μT at the marked radius</text>
    <defs><marker id="field-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#458390"/></marker></defs>
  </>;
}

function LoopField({ direction, turns, fieldMilliTesla }) {
  return <>
    <defs><marker id="loop-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#458390"/></marker></defs>
    <ellipse cx="420" cy="210" rx="210" ry="90" fill="none" stroke="#aa7449" strokeWidth="7"/>
    <ellipse cx="420" cy="210" rx="142" ry="61" fill="none" stroke="#458390" strokeWidth="2" markerEnd="url(#loop-arrow)"/>
    <path d={direction === 'out' ? 'M220 180 C230 45 610 45 620 180' : 'M620 180 C610 45 230 45 220 180'} fill="none" stroke="#458390" strokeWidth="3" markerEnd="url(#loop-arrow)"/>
    <line x1="420" y1="300" x2="420" y2="112" stroke="#826c56" strokeDasharray="6 5"/>
    <circle cx="420" cy="210" r="5" fill="#b76842"/><text x="420" y="370" textAnchor="middle" className="lab-label muted">{turns} turns · {fieldMilliTesla.toFixed(3)} mT at centre</text>
  </>;
}

function SolenoidField({ direction, turns, core }) {
  const coilXs = Array.from({ length: 11 }, (_, i) => 270 + i * 30);
  const arrow = direction === 'out' ? 'M300 205H555' : 'M555 205H300';
  return <>
    <defs><marker id="solenoid-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9z" fill="#458390"/></marker></defs>
    <rect x="260" y="155" width="330" height="100" rx="12" fill={core === 'iron' ? '#b9aa8e' : '#dbe4de'} fillOpacity=".58" stroke="#8b7760" strokeWidth="2"/>
    {coilXs.map((x) => <path key={x} d={`M${x} 142 Q${x+20} 205 ${x} 268`} fill="none" stroke="#aa7449" strokeWidth="5"/>)}
    <path d={arrow} fill="none" stroke="#458390" strokeWidth="4" markerEnd="url(#solenoid-arrow)"/>
    <path d="M275 155 C220 68 625 68 575 155 M275 255 C220 342 625 342 575 255" fill="none" stroke="#458390" strokeWidth="2" strokeDasharray="7 5"/>
    <text x="245" y="135" className="lab-label">{direction === 'out' ? 'S' : 'N'}</text><text x="590" y="135" className="lab-label">{direction === 'out' ? 'N' : 'S'}</text>
    <text x="420" y="220" textAnchor="middle" className="lab-label">{turns} turns · field inside</text>
  </>;
}

function ForceDiagram({ direction, fieldDirection, forceUp }) {
  const fieldStart = fieldDirection === 'right' ? 165 : 675;
  const fieldEnd = fieldDirection === 'right' ? 675 : 165;
  const forcePath = forceUp ? 'M455 245V145' : 'M455 145V245';
  return <>
    <defs><marker id="force-field-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#458390"/></marker><marker id="force-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#bd752b"/></marker></defs>
    {[150, 205, 260].map((y) => <line key={y} x1={fieldStart} y1={y} x2={fieldEnd} y2={y} stroke="#458390" strokeWidth="2" markerEnd="url(#force-field-arrow)"/>)}
    <line x1="420" y1="125" x2="420" y2="285" stroke="#aa7449" strokeWidth="8"/>
    <circle cx="420" cy="200" r="18" fill="#fffefa" stroke="#aa7449" strokeWidth="2"/><text x="414" y="207" className="lab-label">{direction === 'out' ? '⊙' : '⊗'}</text>
    <path d={forcePath} stroke="#bd752b" strokeWidth="6" markerEnd="url(#force-arrow)"/><text x="475" y="194" className="lab-label">Force</text>
    <text x="145" y="105" className="lab-label muted">N</text><text x="668" y="105" className="lab-label muted">S</text>
  </>;
}

function DomesticDiagram({ fault, fuseIntact }) {
  const currentOn = !fault && fuseIntact;
  return <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label="House wiring schematic showing live, neutral, earth, a fuse, switch, appliance and an optional fault">
    <rect width="840" height="410" rx="18" fill="#f0eee5"/>
    <path d="M125 105H250M310 105H700V190" fill="none" stroke={currentOn ? '#a85850' : '#869099'} strokeWidth="6"/>
    <path d="M700 245V290H125" fill="none" stroke="#43839b" strokeWidth="6"/>
    <path d="M125 335H700V265" fill="none" stroke="#56856b" strokeWidth="6"/>
    <rect x="250" y="89" width="60" height="32" rx="4" fill="#fffefa" stroke="#9b6843" strokeWidth="2"/><text x="263" y="110" className="lab-label">Fuse</text>
    <circle cx="490" cy="105" r="6" fill="#29343b"/><circle cx="525" cy="105" r="6" fill="#29343b"/><line x1="490" y1="105" x2={currentOn ? 525 : 508} y2={currentOn ? 105 : 86} stroke="#9b6843" strokeWidth="3"/><text x="470" y="75" className="lab-label muted">Switch</text>
    <rect x="660" y="190" width="80" height="55" rx="5" fill="#e7e2d5" stroke="#59666c" strokeWidth="2"/><path d="M681 220h38m-19-19v38" stroke="#59666c" strokeWidth="2"/><text x="642" y="180" className="lab-label">Appliance case</text>
    <path d="M700 245V335" stroke={fault && fuseIntact ? '#b65d53' : '#56856b'} strokeWidth={fault ? 6 : 3} strokeDasharray={fault ? undefined : '6 5'}/>
    <text x="55" y="111" className="lab-label">Live</text><text x="55" y="296" className="lab-label">Neutral</text><text x="55" y="341" className="lab-label">Earth</text>
    <text x="280" y="385" className="lab-label muted">Schematic only · household mains are dangerous</text>
    {fault && fuseIntact && <text x="545" y="310" className="lab-label">Fault current → earth</text>}
    {fault && !fuseIntact && <text x="540" y="310" className="lab-label">Fuse open · supply disconnected</text>}
  </svg></div>;
}

function checkFor(mode) {
  if (mode === 'domestic') return { question: 'What is the earth wire for in a household appliance?', choices: [{value:'fault-path',label:'It provides a path for fault current'}, {value:'normal-current',label:'It carries normal operating current'}, {value:'voltage-increase',label:'It raises the supply voltage'}], answer: 'fault-path', explanation: 'The earth wire connects the exposed metal case to ground so a fault can trigger protective disconnection.' };
  if (mode === 'force') return { question: 'What happens to the force if the current direction is reversed but the field stays the same?', choices: [{value:'reverse',label:'The force reverses'}, {value:'same',label:'The force stays the same'}, {value:'zero',label:'The force always becomes zero'}], answer: 'reverse', explanation: 'Reversing current reverses the magnetic force direction. Fleming’s left-hand rule shows the relationship.' };
  if (mode === 'loop' || mode === 'solenoid') return { question: 'What happens to the field when a coil has more turns, with current unchanged?', choices: [{value:'stronger',label:'It becomes stronger'}, {value:'weaker',label:'It becomes weaker'}, {value:'same',label:'It stays the same'}], answer: 'stronger', explanation: 'The magnetic fields from the turns add together, strengthening the field in and around the coil.' };
  return { question: 'How do you find the magnetic field direction around a straight current-carrying wire?', choices: [{value:'thumb',label:'Use the right-hand thumb rule'}, {value:'fleming',label:'Use Fleming’s left-hand rule'}, {value:'snell',label:'Use Snell’s law'}], answer: 'thumb', explanation: 'Point your right thumb in the conventional current direction; your curled fingers show the magnetic field direction.' };
}
