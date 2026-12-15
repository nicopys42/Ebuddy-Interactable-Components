import React, { useId, useState } from 'react';
import { GuidedScene as Scene, useDiscovery } from './Discovery.jsx';
import { clamp, specks, Tap, useEase } from './SolutionTools.jsx';

export default function DissolvedOxygen() {
  const [temperature,setTemperature]=useState(10),clip=useId(),heat=useEase((temperature-10)/30,1400);
  useDiscovery('oxygen',heat>.95);
  return <Scene source="Section 9.3 · p. 139" title="Does warmer water hold more oxygen?">
    <svg className="solution-art" viewBox="0 0 560 355" role="group" aria-label="A pond and an enlarged view of dissolved oxygen molecules. Warm or cool the pond to compare how much oxygen stays dissolved.">
      <defs><clipPath id={clip}><circle cx="398" cy="180" r="83"/></clipPath></defs>
      <text x="398" y="43" textAnchor="middle" className="solution-small">Close-up · dissolved oxygen</text>
      {[['Cool',-10,79],['Warm',10,164]].map(([label,change,x])=><Tap key={label} label={`${label} the pond water`} x={x} y={43} onClick={()=>setTemperature(t=>clamp(t+change,10,40))}><rect x="-34" y="-17" width="68" height="34" rx="17" fill="#e6eddb" stroke="#92ab9b"/><text y="4" textAnchor="middle" className="solution-small">{label}</text></Tap>)}
      <text x="121" y="84" textAnchor="middle" className="solution-small">{temperature} °C</text>
      <path d="M35 110 Q110 99 175 111 T316 110 T525 110 V290 H35Z" fill="#b4d7db"/>
      <path d="M35 110 Q110 99 175 111 T316 110 T525 110" fill="none" stroke="#76a5a7" strokeWidth="2"/>
      <path d="M35 286 Q150 275 246 286 T525 282 V296 H35Z" fill="#cbbd8c"/>
      {[70,91,260].map((x,i)=><g key={x} transform={`translate(${x} 285)`} fill="none" stroke="#7a9c77" strokeWidth="4" strokeLinecap="round"><path d={`M0 0 Q${-12+i*3} -25 -3 -66 M0 0 Q24 -30 17 -52 M0 -14 Q-17 -35 -17 -42`}/></g>)}
      <g transform="translate(166 203)">
        <path d="M-45 0 L-72 -25 Q-65 0 -72 24Z" fill="#b7855d" stroke="#9b704e" strokeWidth="1.4"/>
        <path d="M-48 0 Q-11 -39 31 -18 Q57 -8 59 1 Q35 31 -2 25 Q-29 22 -48 0Z" fill="#d0a177" stroke="#9b704e" strokeWidth="1.5"/>
        <path d="M-11 -26 L4 -42 18 -22 M-3 22 L12 35 24 20" fill="#b98b64" stroke="#9b704e" strokeWidth="1.3"/>
        <path d="M30 -14 Q19 2 29 17" stroke="#a57b57" fill="none"/>
        <circle cx="39" cy="-6" r="4" fill="#fff6e4"/><circle cx="40" cy="-6" r="2" fill="#374c45"/>
      </g>
      <path d="M221 191 L319 147 M221 223 L319 227" stroke="#86aba5" strokeDasharray="4 4"/>
      <circle cx="398" cy="180" r="84" fill="#d7e9e7" stroke="#83a09b" strokeWidth="3"/>
      <g clipPath={`url(#${clip})`}>
        {specks.slice(0,24).map((p,i)=>{
          const a=p.x*Math.PI*2,r=Math.sqrt(p.y)*66,escape=i<12?clamp((heat-i/24)*2):0;
          return <g key={i} transform={`translate(${398+Math.cos(a)*r} ${180+Math.sin(a)*r-escape*190})`}>
            <g className="solution-oxygen-drift" style={{animationDelay:`${-i*.27}s`}}><path d="M-3 0 H3" stroke="#b78449" strokeWidth="2"/><circle cx="-3" r="3.1" fill="#d1a564"/><circle cx="3" r="3.1" fill="#d1a564"/></g>
          </g>;
        })}
      </g>
      {heat>.12&&<g><path d="M398 84 V58 m-5 6 5 -6 5 6" fill="none" stroke="#b78449" strokeWidth="2"/></g>}
      <text x="280" y="329" textAnchor="middle" className="solution-label" role="status">{temperature<20?'Cooler water · more dissolved oxygen':temperature>30?'Warmer water · less dissolved oxygen':'Cooler water can hold more dissolved oxygen'}</text>
    </svg>
  </Scene>;
}
