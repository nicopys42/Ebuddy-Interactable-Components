import React, { useState } from 'react';
import { GuidedScene as Scene, useDiscovery } from './Discovery.jsx';
import { DragControl } from '../chapter10/OpticsControls.jsx';
import { Beaker, SaltPile, useEase } from './SolutionTools.jsx';

export default function WarmingSolution() {
  const [temperature,setTemperature]=useState(20);
  const warm=useEase((temperature-20)/50,1400);
  useDiscovery('warming',warm>.995);
  return <Scene source="Activity 9.2 · pp. 137–138" title="Can warmth dissolve the rest?">
    <svg className="solution-art" viewBox="0 0 560 400" role="group" aria-label="A stirred solution contains baking soda left at the bottom. Drag the thermometer control from 20 to 70 degrees Celsius to see more baking soda dissolve. This shows the qualitative solubility trend, not a measured amount.">
      <text x="260" y="35" textAnchor="middle" className="solution-small">Baking soda in water</text>
      <Beaker x={151} y={77} width={211} height={209} fill={.69}>
        <SaltPile x={106} y={205} width={152} amount={1-warm}/>
        <g className="solution-stirred-rod"><path d="M134 -10 L75 180" stroke="#9eb6ad" strokeWidth="6" strokeLinecap="round"/><path d="M135 -10 L77 180" stroke="#e9f4eb" strokeWidth="2" strokeLinecap="round"/></g>
      </Beaker>
      <path d="M141 292 H373 M161 292 L145 350 M354 292 L370 350" fill="none" stroke="#768c82" strokeWidth="4"/>
      <g transform="translate(257 335)"><rect x="-25" y="-4" width="50" height="15" rx="4" fill="#98aaa0"/><path d="M-8 -5 Q-18 -23 -5 -35 Q-7 -21 3 -28 Q18 -9 8 -5Z" fill="#578fba" opacity={.35+.65*warm}/><path d="M-3 -5 Q-9 -16 1 -23 Q10 -11 4 -5Z" fill="#b4d8e4"/></g>
      <text x="460" y="67" textAnchor="middle" className="solution-small">Drag ↕</text>
      <path d="M460 103 V282" stroke="#d5d7c4" strokeWidth="15" strokeLinecap="round"/>
      <path d={`M460 282 V${282-(temperature-20)*3.5}`} stroke="#b57444" strokeWidth="7" strokeLinecap="round"/>
      {[20,50,70].map(t=><g key={t}><path d={`M473 ${282-(t-20)*3.5} h9`} stroke="#78948a"/><text x="489" y={286-(t-20)*3.5} className="solution-small">{t}°</text></g>)}
      <DragControl label="Solution temperature" min={20} max={70} value={temperature} valueText={`${temperature} degrees Celsius`} fromPoint={p=>20+(282-p.y)/3.5} onChange={setTemperature}>
        <circle cx="460" cy={282-(temperature-20)*3.5} r="16" fill="#386f60" stroke="white" strokeWidth="2"/>
        <path d={`M455 ${279-(temperature-20)*3.5} l5 -5 5 5 M455 ${285-(temperature-20)*3.5} l5 5 5 -5`} stroke="white" fill="none" strokeWidth="1.5"/>
      </DragControl>
      <text x="460" y="326" textAnchor="middle" className="solution-label">{temperature} °C</text>
      <text x="280" y="381" textAnchor="middle" className="solution-label" role="status">{warm>.995?'The rest has dissolved':warm<.005?'Some baking soda remains':'Part of the baking soda is still solid'}</text>
    </svg>
  </Scene>;
}
