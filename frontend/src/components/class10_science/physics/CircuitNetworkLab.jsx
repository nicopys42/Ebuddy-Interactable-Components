import React, { useMemo, useState } from 'react';
import { calculateDcNetwork } from '../../../services/physics/dcNetworkSolver.js';
import './OpticsLabs.css';

const NODE_COUNT = 15;
const POS = 0;
const NEG = 10;

export default function CircuitNetworkLab() {
  const [edges, setEdges] = useState([]);
  const [tool, setTool] = useState('resistor');
  const [resistance, setResistance] = useState(10);
  const [voltage, setVoltage] = useState(6);
  const [first, setFirst] = useState(null);
  const [selected, setSelected] = useState(null);
  const result = useMemo(() => calculateDcNetwork({ nodeCount: NODE_COUNT, edges, positiveNode: POS, negativeNode: NEG, supplyVoltage: voltage }), [edges, voltage]);
  const nodes = Array.from({ length: NODE_COUNT }, (_, id) => ({ id, x: 65 + (id % 5) * 170, y: 50 + Math.floor(id / 5) * 115 }));

  function chooseNode(id) {
    if (first === null) { setFirst(id); return; }
    if (id === first) { setFirst(null); return; }
    setEdges((items) => [...items, { from: first, to: id, type: tool, ...(tool === 'resistor' ? { resistance } : {}) }]);
    setFirst(null);
  }

  function loadExample(kind) {
    setSelected(null); setFirst(null);
    if (kind === 'series') setEdges([{from:0,to:1,type:'resistor',resistance:10},{from:1,to:2,type:'resistor',resistance:20},{from:2,to:10,type:'wire'}]);
    else setEdges([{from:0,to:1,type:'wire'},{from:1,to:6,type:'resistor',resistance:10},{from:6,to:2,type:'wire'},{from:1,to:11,type:'resistor',resistance:20},{from:11,to:2,type:'wire'},{from:2,to:10,type:'wire'}]);
  }

  return <section className="optics-lab" aria-label="Build a circuit">
    <div className="optics-lab-heading"><div><span className="optics-eyebrow">CLASS 10 · ELECTRICITY</span><h2>Build a circuit</h2><p>Choose a component, then tap two points to connect it. Follow the voltage and current around the circuit.</p></div><span className="optics-formula">V = IR</span></div>
    <div className="optics-diagram-wrap"><svg viewBox="0 0 780 290" role="img" aria-label="Clickable circuit board with battery terminals and component connections">
      {edges.map((edge,index) => { const a=nodes[edge.from], b=nodes[edge.to]; const reading=result.componentReadings?.[index]; return <g key={index} onClick={()=>setSelected(index)} role="button" tabIndex="0" aria-label={`${edge.type} ${edge.resistance ? `${edge.resistance} ohms` : ''}; select to remove`}>
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={selected===index?'#bc7846':edge.type==='wire'?'#548c79':'#536f9e'} strokeWidth="5"/>
        {edge.type==='resistor'&&<><rect x={(a.x+b.x)/2-27} y={(a.y+b.y)/2-14} width="54" height="28" rx="7" fill="#fffefa" stroke="#536f9e" strokeWidth="2"/><text x={(a.x+b.x)/2} y={(a.y+b.y)/2+5} textAnchor="middle" className="lab-label">{edge.resistance}Ω</text></>}
        {reading?.current != null&&<text x={(a.x+b.x)/2} y={(a.y+b.y)/2+29} textAnchor="middle" className="lab-label muted">{reading.current.toFixed(2)} A</text>}
      </g>; })}
      {nodes.map((node)=><g key={node.id} onClick={()=>chooseNode(node.id)} role="button" tabIndex="0" aria-label={`Connect at point ${node.id+1}`} style={{cursor:'pointer'}}><circle cx={node.x} cy={node.y} r={first===node.id?15:11} fill={node.id===POS?'#bd7540':node.id===NEG?'#536f9e':first===node.id?'#b39a48':'#fffefa'} stroke="#455a64" strokeWidth="3"/><text x={node.x} y={node.y+35} textAnchor="middle" className="lab-label muted">{result.nodeVoltages?.[node.id] == null ? `P${node.id+1}` : `${result.nodeVoltages[node.id].toFixed(1)} V`}</text></g>)}
      <text x="65" y="23" textAnchor="middle" className="lab-label">+ cell</text><text x="65" y="265" textAnchor="middle" className="lab-label">− return</text>
    </svg></div>
    <div className="optics-controls"><label>Component<select value={tool} onChange={e=>setTool(e.target.value)}><option value="resistor">Resistor</option><option value="wire">Wire</option></select></label>{tool==='resistor'&&<RangeControl label="Resistance" value={resistance} unit="Ω" min={1} max={50} onChange={setResistance}/>}<RangeControl label="Cell voltage" value={voltage} unit="V" min={1} max={12} onChange={setVoltage}/></div>
    <div className="optics-controls"><button type="button" onClick={()=>loadExample('series')}>Load series example</button><button type="button" onClick={()=>loadExample('parallel')}>Load parallel example</button><button type="button" onClick={()=>setEdges([])}>Clear board</button><button type="button" disabled={selected===null} onClick={()=>{setEdges(items=>items.filter((_,i)=>i!==selected));setSelected(null)}}>Remove selected</button></div>
    <div className="optics-results"><Result label="Circuit" value={result.status==='closed'?'Complete':result.status==='short'?'Short circuit':result.status==='open'?'Open · no path':'Check connections'}/><Result label="Total current" value={result.status==='closed'?`${result.current.toFixed(2)} A`:'—'}/><Result label="Equivalent resistance" value={result.status==='closed'?`${result.equivalentResistance.toFixed(2)} Ω`:result.status==='open'?'∞':'—'}/></div>
    <p className="optics-explanation">{result.status==='short'?'The cell terminals are joined by wire alone. Remove a wire and add a load before measuring current.':result.status==='open'?'There is no complete path from the positive terminal back to the negative terminal.':result.status==='closed'?'The circuit is complete. Node labels show electric potential relative to the negative terminal; resistor labels show the current through that branch.':'Tap a point, then another point to add the selected component.'}</p>
  </section>;
}

function RangeControl({label,value,unit,min,max,onChange}) { return <label>{label}<output>{value} {unit}</output><input type="range" min={min} max={max} value={value} onChange={e=>onChange(Number(e.target.value))}/></label>; }
function Result({label,value}) { return <div><span>{label}</span><strong>{value}</strong></div>; }
