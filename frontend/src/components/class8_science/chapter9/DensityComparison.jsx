import React, { useState } from 'react';
import { GuidedScene as Scene, useDiscovery } from './Discovery.jsx';
import { DragControl } from '../chapter10/OpticsControls.jsx';

function Block({x,size,wood}) {
  const d=size*.28;
  return <g transform={`translate(${x} 255)`}>
    <path d={`M${-size/2} ${-size} l${d} ${-d} h${size} l${-d} ${d}Z`} fill={wood?'#d9bc88':'#e1e9e3'} stroke={wood?'#9d8057':'#8da297'} strokeWidth="1.5"/>
    <path d={`M${size/2} ${-size} l${d} ${-d} v${size} l${-d} ${d}Z`} fill={wood?'#b38e5d':'#abbeb4'} stroke={wood?'#9d8057':'#8da297'} strokeWidth="1.5"/>
    <rect x={-size/2} y={-size} width={size} height={size} fill={wood?'#c7a36f':'#ccd9cf'} stroke={wood?'#9d8057':'#8da297'} strokeWidth="1.5"/>
    {wood&&[.2,.43,.66,.85].map((p,i)=><path key={p} d={`M${-size*.44} ${-size*p} Q${-size*.1} ${-size*p-5} ${size*.44} ${-size*p+2}`} fill="none" stroke="#aa8756" strokeWidth="1.3"/>)}
  </g>;
}

export default function DensityComparison() {
  const [volume,setVolume]=useState(10),size=80*Math.cbrt(volume/10),mass=volume*.6;
  useDiscovery('density',volume===45);
  return <Scene source="Section 9.5 · pp. 140–141" title="Does a bigger piece have a greater density?">
    <svg className="solution-art" viewBox="0 0 560 460" role="group" aria-label="Compare a wood sample of density 0.60 grams per cubic centimetre with an aluminium sample of density 2.70. Change the piece of wood: its mass and volume grow in the same proportion, so its density stays constant. At 10 cubic centimetres the pieces have the same volume; at 45 cubic centimetres they have the same mass.">
      <text x="140" y="35" textAnchor="middle" className="solution-label">Wood sample</text>
      <text x="420" y="35" textAnchor="middle" className="solution-label">Aluminium sample</text>
      {[140,420].map((x,i)=><g key={x}>
        <rect x={x-104} y="263" width="208" height="40" rx="7" fill="#bac8bc" stroke="#82998a" strokeWidth="1.7"/>
        <ellipse cx={x} cy="261" rx="104" ry="8" fill="#dce4d7" stroke="#82998a" strokeWidth="1.5"/>
        <rect x={x-48} y="274" width="96" height="23" rx="3" fill="#3c5449"/>
        <text x={x} y="291" textAnchor="middle" className="solution-display">{i?'27.0':mass.toFixed(1)} g</text>
      </g>)}
      <Block x={140} size={size} wood/><Block x={420} size={80}/>
      <text x="140" y="329" textAnchor="middle" className="solution-small">Volume: {volume} cm³</text>
      <text x="420" y="329" textAnchor="middle" className="solution-small">Volume: 10 cm³</text>
      <text x="140" y="353" textAnchor="middle" className="solution-label">Density: 0.60 g/cm³</text>
      <text x="420" y="353" textAnchor="middle" className="solution-label">Density: 2.70 g/cm³</text>
      <path d="M65 389 H215" stroke="#c9d4bf" strokeWidth="8" strokeLinecap="round"/>
      <DragControl label="Volume of the wood sample" min={5} max={60} value={volume} valueText={`${volume} cubic centimetres, mass ${mass.toFixed(1)} grams`} fromPoint={p=>5+(p.x-65)/150*55} onChange={setVolume}>
        <rect x={65+(volume-5)/55*150-21} y="377" width="42" height="24" rx="12" fill="#467b68"/>
        <path d={`M${65+(volume-5)/55*150-11} 389 h22 m-17 -4 -5 4 5 4 m12 -8 5 4 -5 4`} fill="none" stroke="white" strokeWidth="1.5"/>
      </DragControl>
      <text x="140" y="422" textAnchor="middle" className="solution-small">Change the piece of wood ↔</text>
      <text x="280" y="451" textAnchor="middle" className="solution-label" role="status">{volume===10?'Same volume · different masses':volume===45?'Same mass · different volumes':'Mass ÷ volume stays the same for each material'}</text>
    </svg>
  </Scene>;
}
