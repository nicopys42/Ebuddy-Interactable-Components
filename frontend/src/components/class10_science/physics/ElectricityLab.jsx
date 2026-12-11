import React, { useMemo, useState } from 'react';
import {
  calculateHeating,
  calculateOhmsLaw,
  calculateParallelMeasurements,
  calculatePower,
  calculateSeriesMeasurements,
  calculateWireResistance,
  WIRE_MATERIALS,
} from '../../../services/physics/electricityCalculations.js';
import './OpticsLabs.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';

const TOPIC_MODE = {
  'electric-current-circuit': 'circuit',
  'electric-potential-difference': 'circuit',
  'circuit-diagram': 'circuit',
  'ohms-law': 'ohms',
  'factors-resistance': 'wire',
  'resistance-system-resistors': 'series',
  'resistors-series': 'series',
  'resistors-parallel': 'parallel',
  'heating-effect-electric-current': 'heating',
  'practical-heating-effect': 'heating',
  'electric-power': 'power',
};

const MODE_TITLE = {
  circuit: 'Build a simple circuit', ohms: 'Ohm’s law', wire: 'What changes a wire’s resistance?',
  series: 'Resistors in series', parallel: 'Resistors in parallel', heating: 'Heating effect of current', power: 'Electric power',
};

export default function ElectricityLab({ topicId, onSimulationActivity }) {
  const mode = TOPIC_MODE[topicId] || 'ohms';
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(3);
  const [current, setCurrent] = useState(2);
  const [r1, setR1] = useState(4);
  const [r2, setR2] = useState(6);
  const [wireLength, setWireLength] = useState(2);
  const [areaMm2, setAreaMm2] = useState(1);
  const [material, setMaterial] = useState('copper');
  const [temperature, setTemperature] = useState(20);
  const [time, setTime] = useState(10);
  const [hasBulb, setHasBulb] = useState(true);
  const [hasResistor, setHasResistor] = useState(true);
  const [hasAmmeter, setHasAmmeter] = useState(true);
  const [hasVoltmeter, setHasVoltmeter] = useState(false);
  const [switchClosed, setSwitchClosed] = useState(true);

  const ohm = useMemo(() => calculateOhmsLaw({ voltage, resistance }), [voltage, resistance]);
  const wire = useMemo(() => calculateWireResistance({ material, length: wireLength, areaMm2, temperatureC: temperature }), [material, wireLength, areaMm2, temperature]);
  const heating = calculateHeating({ current, resistance, time });
  const circuitLoad = (hasResistor ? resistance : 0) + (hasBulb ? 6 : 0);
  const circuitCurrent = switchClosed && circuitLoad > 0 ? voltage / circuitLoad : 0;
  const series = calculateSeriesMeasurements({ resistors: [r1, r2], voltage });
  const parallel = calculateParallelMeasurements({ resistors: [r1, r2], voltage });
  const powerCurrent = voltage / resistance;
  const power = calculatePower({ voltage, current: powerCurrent, resistance });
  const title = MODE_TITLE[mode];

  return (
    <section className="optics-lab electricity-lab" aria-label={title}>
      <div className="optics-lab-heading">
        <div><span className="optics-eyebrow">CLASS 10 · ELECTRICITY</span><h2>{title}</h2><p>{mode === 'circuit' ? 'Add a few parts, close the switch, and see what changes.' : 'Change one value at a time and compare the meter readings.'}</p></div>
        <span className="optics-formula">{mode === 'wire' ? 'R = ρL/A' : mode === 'heating' ? 'H = I²Rt' : mode === 'power' ? 'P = VI' : mode === 'series' ? 'Rₛ = R₁ + R₂' : mode === 'parallel' ? '1/Rₚ = 1/R₁ + 1/R₂' : 'V = IR'}</span>
      </div>

      {mode === 'circuit' && <CircuitBuilder
        hasBulb={hasBulb} setHasBulb={setHasBulb} hasResistor={hasResistor} setHasResistor={setHasResistor}
        hasAmmeter={hasAmmeter} setHasAmmeter={setHasAmmeter} hasVoltmeter={hasVoltmeter} setHasVoltmeter={setHasVoltmeter}
        switchClosed={switchClosed} setSwitchClosed={setSwitchClosed} voltage={voltage} resistance={resistance}
        current={circuitCurrent} load={circuitLoad}
      />}

      {mode === 'ohms' && <div className="optics-diagram-wrap"><OhmGraph voltage={voltage} resistance={resistance} current={ohm.current} /></div>}
      {mode === 'wire' && <div className="optics-diagram-wrap"><WireDiagram length={wireLength} area={areaMm2} material={material} temperature={temperature} /></div>}
      {(mode === 'series' || mode === 'parallel') && <div className="optics-diagram-wrap"><ResistorPair mode={mode} r1={r1} r2={r2} /></div>}
      {mode === 'heating' && <div className="optics-diagram-wrap"><HeatDiagram heat={heating} time={time} /></div>}
      {mode === 'power' && <div className="optics-diagram-wrap"><Appliance voltage={voltage} watts={power.vi} /></div>}

      <div className="optics-controls">
        {(mode === 'circuit' || mode === 'ohms' || mode === 'series' || mode === 'parallel' || mode === 'power') && <RangeControl label="Supply voltage" value={voltage} unit="V" min={1} max={12} onChange={setVoltage} />}
        {(mode === 'ohms' || mode === 'circuit' || mode === 'heating' || mode === 'power') && <RangeControl label="Resistance" value={resistance} unit="Ω" min={1} max={12} onChange={setResistance} />}
        {(mode === 'series' || mode === 'parallel') && <>
          <RangeControl label="Resistor 1" value={r1} unit="Ω" min={1} max={20} onChange={setR1} />
          <RangeControl label="Resistor 2" value={r2} unit="Ω" min={1} max={20} onChange={setR2} />
        </>}
        {mode === 'wire' && <>
          <label>Wire material<select value={material} onChange={(event) => setMaterial(event.target.value)}>{Object.entries(WIRE_MATERIALS).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
          <RangeControl label="Length" value={wireLength} unit="m" min={1} max={10} onChange={setWireLength} />
          <RangeControl label="Cross-sectional area" value={areaMm2} unit="mm²" min={0.5} max={5} step={0.5} onChange={setAreaMm2} />
          <RangeControl label="Temperature" value={temperature} unit="°C" min={0} max={100} onChange={setTemperature} />
        </>}
        {mode === 'heating' && <>
          <RangeControl label="Current" value={current} unit="A" min={1} max={8} onChange={setCurrent} />
          <RangeControl label="Time" value={time} unit="s" min={1} max={60} onChange={setTime} />
        </>}
      </div>

      {mode === 'ohms' && <Results>
        <Result label="Voltage" value={`${voltage} V`} /><Result label="Current" value={`${ohm.current.toFixed(2)} A`} /><Result label="Resistance" value={`${resistance} Ω`} />
      </Results>}
      {mode === 'circuit' && <Results>
        <Result label="Circuit" value={circuitLoad === 0 ? 'No load connected' : switchClosed ? 'Closed' : 'Open switch'} />
        <Result label="Current" value={`${circuitCurrent.toFixed(2)} A`} /><Result label="Load resistance" value={circuitLoad ? `${circuitLoad} Ω` : '—'} />
      </Results>}
      {mode === 'wire' && <Results>
        <Result label="Resistivity at selected temperature" value={`${wire.resistivity.toExponential(2)} Ω·m`} />
        <Result label="Wire resistance" value={`${wire.resistance.toFixed(3)} Ω`} />
        <Result label="Temperature" value={`${temperature} °C`} />
      </Results>}
      {(mode === 'series' || mode === 'parallel') && <Results>
        <Result label="Equivalent resistance" value={`${(mode === 'series' ? series : parallel).equivalentResistance.toFixed(2)} Ω`} />
        <Result label="Total current" value={`${(mode === 'series' ? series : parallel).totalCurrent.toFixed(2)} A`} />
        {(mode === 'series' ? series : parallel).branches.map((branch, index) => <Result key={index} label={`R${index + 1}: V · I`} value={`${branch.voltage.toFixed(2)} V · ${branch.current.toFixed(2)} A`} />)}
      </Results>}
      {mode === 'heating' && <Results><Result label="Heat energy" value={`${heating.toFixed(0)} J`} /><Result label="Current squared" value={`${current ** 2} A²`} /><Result label="Time" value={`${time} s`} /></Results>}
      {mode === 'power' && <Results><Result label="P = VI" value={`${power.vi.toFixed(2)} W`} /><Result label="P = I²R" value={`${power.i2r.toFixed(2)} W`} /><Result label="P = V²/R" value={`${power.v2r.toFixed(2)} W`} /></Results>}

      <p className="optics-explanation">{explanationFor(mode, { wireLength, areaMm2, material, temperature, switchClosed, circuitLoad, current, voltage, resistance })}</p>
      <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...checkFor(mode)} />
    </section>
  );
}

function RangeControl({ label, value, unit, min, max, step = 1, onChange }) {
  return <label>{label}<output>{value} {unit}</output><input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}

function Results({ children }) { return <div className="optics-results">{children}</div>; }
function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }

function explanationFor(mode, values) {
  if (mode === 'circuit') return values.circuitLoad === 0 ? 'A circuit needs a source and a conducting path with a load. Add the bulb or resistor to complete this model.' : values.switchClosed ? 'The switch completes the path. In this simple model, the bulb and resistor are in series, so the same current passes through each.' : 'An open switch breaks the path, so this model calculates zero current.';
  if (mode === 'wire') return `For ${values.material}, resistance rises with length and temperature, and falls as the wire gets thicker. These values use the material resistivity at 20 °C with a linear temperature correction.`;
  if (mode === 'series') return 'A series circuit has one path. The current is the same through both resistors, and their voltage drops add to the supply voltage.';
  if (mode === 'parallel') return 'Parallel branches share the supply voltage. The branch currents add to give the total current, and adding a branch reduces equivalent resistance.';
  if (mode === 'heating') return 'Joule heating depends on the square of the current. Doubling the current makes four times as much heat over the same time.';
  if (mode === 'power') return 'The three power calculations agree because current is calculated from V/R. Power tells how quickly electrical energy is transferred.';
  return `At fixed resistance, a larger voltage gives a proportionally larger current. The slope of this current-versus-voltage graph is 1/R.`;
}

function checkFor(mode) {
  if (mode === 'circuit') return { question: 'What is needed for current to flow continuously?', choices: [{value:'closed',label:'A closed conducting loop'}, {value:'open',label:'An open wire end'}, {value:'battery-only',label:'A battery with no complete path'}], answer: 'closed', explanation: 'Current flows only when there is a complete conducting path from one terminal of the source to the other.' };
  if (mode === 'wire') return { question: 'If the wire gets thicker but material and length stay the same, what happens to resistance?', choices: [{value:'decreases',label:'It decreases'}, {value:'increases',label:'It increases'}, {value:'same',label:'It stays the same'}], answer: 'decreases', explanation: 'A larger cross-sectional area gives charge more conducting paths; R = ρL/A.' };
  if (mode === 'series') return { question: 'What is the same through each resistor in a series circuit?', choices: [{value:'current',label:'Current'}, {value:'voltage',label:'Voltage'}, {value:'resistance',label:'Resistance'}], answer: 'current', explanation: 'A series circuit has only one path, so the same current passes through each component.' };
  if (mode === 'parallel') return { question: 'What is the same across branches connected in parallel?', choices: [{value:'voltage',label:'Voltage'}, {value:'current',label:'Current'}, {value:'resistance',label:'Resistance'}], answer: 'voltage', explanation: 'Each branch is connected across the same two points, so each gets the same potential difference.' };
  if (mode === 'heating') return { question: 'If current doubles for the same resistor and time, how does Joule heating change?', choices: [{value:'four',label:'It becomes four times as large'}, {value:'two',label:'It doubles'}, {value:'same',label:'It stays the same'}], answer: 'four', explanation: 'H = I²Rt, so doubling I multiplies H by 2² = 4.' };
  if (mode === 'power') return { question: 'What is the SI unit of electric power?', choices: [{value:'watt',label:'Watt'}, {value:'coulomb',label:'Coulomb'}, {value:'ohm',label:'Ohm'}], answer: 'watt', explanation: 'Power is measured in watts (W), equivalent to joules transferred per second.' };
  return { question: 'For a fixed resistor, what happens to current when voltage doubles?', choices: [{value:'doubles',label:'It doubles'}, {value:'halves',label:'It halves'}, {value:'same',label:'It stays the same'}], answer: 'doubles', explanation: 'Ohm’s law gives I = V/R, so current is directly proportional to voltage when resistance is constant.' };
}

function CircuitBuilder({ hasBulb, setHasBulb, hasResistor, setHasResistor, hasAmmeter, setHasAmmeter, hasVoltmeter, setHasVoltmeter, switchClosed, setSwitchClosed, voltage, resistance, current, load }) {
  const parts = [
    ['Bulb', hasBulb, setHasBulb], ['Resistor', hasResistor, setHasResistor],
    ['Ammeter', hasAmmeter, setHasAmmeter], ['Voltmeter', hasVoltmeter, setHasVoltmeter],
  ];
  return <>
    <div className="circuit-parts" aria-label="Choose circuit components">{parts.map(([label, active, setter]) => <button key={label} type="button" className={active ? 'active' : ''} aria-pressed={active} onClick={() => setter(!active)}>{active ? '− Remove' : '+ Add'} {label}</button>)}<button type="button" className={`switch-button ${switchClosed ? 'active' : ''}`} aria-pressed={switchClosed} onClick={() => setSwitchClosed((value) => !value)}>Switch: {switchClosed ? 'closed' : 'open'}</button></div>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Low voltage circuit, ${switchClosed && load ? 'closed' : 'open'}, current ${current.toFixed(2)} amperes`}>
      <rect width="840" height="410" rx="18" fill="#111b37" />
      <CircuitWire path="M170 95H700V315H170V95" closed={switchClosed && load > 0} />
      <Battery x={170} y={180} volts={voltage} />
      <Switch x={425} y={95} closed={switchClosed} />
      {hasResistor && <Resistor x={335} y={95} label={`${resistance} Ω`} />}
      {hasBulb && <Bulb x={555} y={95} on={switchClosed && load > 0} />}
      {hasAmmeter && <Meter x={700} y={205} label="A" reading={current.toFixed(2)} unit="A" />}
      {hasVoltmeter && <><path d="M293 95V240H385M439 240H532V95" fill="none" stroke="#6f8490" strokeWidth="2"/><Meter x={412} y={240} label="V" reading={load ? voltage.toFixed(1) : '—'} unit="V" /></>}
      <text x="210" y="365" className="lab-label muted">Bench supply · 6–12 V DC</text>
      <text x="485" y="365" className="lab-label muted">{load ? `Total load: ${load} Ω` : 'Add a bulb or resistor to complete the circuit'}</text>
    </svg></div>
  </>;
}

function CircuitWire({ path, closed }) { return <path d={path} fill="none" stroke={closed ? '#83d8ad' : '#8190a8'} strokeWidth="5" strokeLinecap="round" strokeDasharray={closed ? undefined : '10 8'} />; }
function Battery({ x, y, volts }) { return <g><line x1={x} y1={y-28} x2={x} y2={y+28} stroke="#f4f0df" strokeWidth="7"/><line x1={x-14} y1={y-17} x2={x+14} y2={y-17} stroke="#f4f0df" strokeWidth="3"/><text x={x-67} y={y+55} className="lab-label">Cell · {volts} V</text></g>; }
function Switch({ x, y, closed }) { return <g><circle cx={x-18} cy={y} r="5" fill="#fff"/><circle cx={x+18} cy={y} r="5" fill="#fff"/><line x1={x-18} y1={y} x2={closed ? x+18 : x+10} y2={closed ? y : y-22} stroke="#f2c56d" strokeWidth="4"/><text x={x-28} y={y-20} className="lab-label muted">switch</text></g>; }
function Resistor({ x, y, label }) { return <g><rect x={x-42} y={y-16} width="84" height="32" rx="4" fill="#283754" stroke="#e6c17b" strokeWidth="3"/><text x={x-20} y={y+5} className="lab-label">{label}</text></g>; }
function Bulb({ x, y, on }) { return <g><circle cx={x} cy={y} r="23" fill={on ? '#f4d992' : '#252f43'} fillOpacity={on ? '.8' : '1'} stroke="#e6c17b" strokeWidth="3"/><path d={`M${x-10} ${y-10}l20 20m0-20l-20 20`} stroke="#ffeabd" strokeWidth="3"/><text x={x-20} y={y+47} className="lab-label muted">bulb</text></g>; }
function Meter({ x, y, label, reading, unit }) { return <g><circle cx={x} cy={y} r="25" fill="#202c43" stroke="#d7d9ce" strokeWidth="3"/><text x={x-6} y={y+6} className="lab-label">{label}</text><text x={x-43} y={y+50} className="lab-label muted">{reading} {unit}</text></g>; }

function OhmGraph({ voltage, resistance, current }) {
  const maxCurrent = 12 / resistance;
  const points = Array.from({ length: 7 }, (_, index) => `${100 + index * 95},${320 - ((index * 2 / resistance) / maxCurrent) * 250}`).join(' ');
  return <svg viewBox="0 0 840 410" role="img" aria-label={`Current ${current.toFixed(2)} amperes at ${voltage} volts and resistance ${resistance} ohms`}>
    <rect width="840" height="410" rx="18" fill="#111b37" />
    {[0, 2, 4, 6, 8, 10, 12].map((value, index) => <g key={value}><line x1={100 + index * 95} y1="70" x2={100 + index * 95} y2="320" stroke="#ffffff14"/><text x={96 + index * 95} y="347" className="lab-label muted">{value}</text></g>)}
    {[0, 1, 2, 3, 4].map((value) => <g key={value}><line x1="100" y1={320 - value * 62.5} x2="670" y2={320 - value * 62.5} stroke="#ffffff14"/><text x="72" y={325 - value * 62.5} className="lab-label muted">{(value * maxCurrent / 4).toFixed(1)}</text></g>)}
    <line x1="100" y1="320" x2="770" y2="320" stroke="#aab6d2"/><line x1="100" y1="320" x2="100" y2="55" stroke="#aab6d2"/>
    <polyline points={points} fill="none" stroke="#f0c977" strokeWidth="4" />
    <circle cx={100 + voltage * 47.5} cy={320 - (current / maxCurrent) * 250} r="7" fill="#fff" stroke="#da9b56" strokeWidth="3" />
    <text x="695" y="352" className="lab-label">V (volts)</text><text x="48" y="55" className="lab-label">I (A)</text><text x="465" y="70" className="lab-label muted">Straight line when temperature is constant</text>
  </svg>;
}

function WireDiagram({ length, area, material, temperature }) { return <svg viewBox="0 0 840 410" role="img" aria-label={`${material} wire length ${length} metres, area ${area} square millimetres at ${temperature} degrees Celsius`}>
  <rect width="840" height="410" rx="18" fill="#111b37"/><path d="M150 205H690" stroke="#c98b61" strokeWidth={Math.min(18, 5 + area * 2)} strokeLinecap="round"/><text x="160" y="155" className="lab-label">{WIRE_MATERIALS[material].label} · {temperature} °C</text><line x1="150" y1="275" x2="690" y2="275" stroke="#aab6d2"/><path d="M150 265v20M690 265v20" stroke="#aab6d2" strokeWidth="2"/><text x="395" y="310" className="lab-label muted">L = {length} m</text><text x="360" y="365" className="lab-label">R ∝ ρL/A</text><text x="95" y="235" className="lab-label muted">Area {area} mm²</text>
  </svg>; }

function ResistorPair({ mode, r1, r2 }) { return <svg viewBox="0 0 840 410" role="img" aria-label={`${mode} circuit with ${r1} ohm and ${r2} ohm resistors`}>
  <rect width="840" height="410" rx="18" fill="#111b37"/>{mode === 'series' ? <><path d="M165 110H675V300H165Z" fill="none" stroke="#75c4a4" strokeWidth="4"/><ResistorSvg x={350} y={110} label={`R₁ ${r1} Ω`}/><ResistorSvg x={525} y={110} label={`R₂ ${r2} Ω`}/><path d="M230 110h40" stroke="#f0c977" strokeWidth="3"/><text x="290" y="360" className="lab-label muted">One path · same current through both resistors</text></> : <><path d="M165 110H675V300H165Z M420 110V300" fill="none" stroke="#75c4a4" strokeWidth="4"/><ResistorSvg x={420} y={160} label={`R₁ ${r1} Ω`}/><ResistorSvg x={420} y={255} label={`R₂ ${r2} Ω`}/><text x="300" y="360" className="lab-label muted">Two paths · same voltage across each branch</text></>}</svg>; }
function ResistorSvg({ x, y, label }) { return <g><rect x={x-58} y={y-19} width="116" height="38" rx="4" fill="#263551" stroke="#e6c17b" strokeWidth="3"/><text x={x-42} y={y+6} className="lab-label">{label}</text></g>; }
function HeatDiagram({ heat, time }) { return <svg viewBox="0 0 840 410" role="img" aria-label={`${heat.toFixed(0)} joules of heat over ${time} seconds`}><rect width="840" height="410" rx="18" fill="#111b37"/><path d="M180 205H660" stroke="#a9aab4" strokeWidth="15" strokeLinecap="round"/><rect x="350" y="170" width="140" height="70" rx="8" fill="#d58a55" stroke="#efc17a" strokeWidth="3"/><path d="M375 145q-15-18 0-36m45 36q-15-18 0-36m45 36q-15-18 0-36" fill="none" stroke="#e8b870" strokeWidth="3"/><text x="340" y="295" className="lab-label">Energy transferred as heat</text><text x="385" y="335" className="lab-label muted">{heat.toFixed(0)} J in {time} s</text></svg>; }
function Appliance({ voltage, watts }) { return <svg viewBox="0 0 840 410" role="img" aria-label={`Appliance operating at ${voltage} volts and ${watts.toFixed(1)} watts`}><rect width="840" height="410" rx="18" fill="#111b37"/><rect x="300" y="75" width="240" height="250" rx="14" fill="#263551" stroke="#b7b5a8" strokeWidth="3"/><path d="M360 235l50-110 28 74 44-56" fill="none" stroke="#edc97e" strokeWidth="7"/><circle cx="420" cy="280" r="7" fill="#83d8ad"/><text x="343" y="365" className="lab-label">{voltage} V supply · {watts.toFixed(1)} W</text></svg>; }
