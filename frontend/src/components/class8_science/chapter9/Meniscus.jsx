import React, { useState } from 'react';
import { GuidedScene as Scene, useDiscovery } from './Discovery.jsx';
import { Moveable } from './SolutionTools.jsx';

export default function Meniscus() {
  const [eye,setEye]=useState(106);
  const level=190,aligned=Math.abs(eye-level)<5,apparent=level+(eye-level)*(1-175/255);
  useDiscovery('meniscus',aligned);
  return <Scene source="Activities 9.4 and 9.5 · pp. 144–145" title="Where should your eye be?">
    <svg className="solution-art" viewBox="0 0 560 380" role="group" aria-label="A close-up of water at the 50 millilitre mark. Drag the eye up or down. Looking from above or below changes where the line of sight crosses the scale; the actual water level stays the same. Read the bottom of the meniscus at eye level.">
      <text x="380" y="32" textAnchor="middle" className="solution-small">Close-up · 1 small division = 1 mL</text>
      <path d="M300 66 V304 Q380 326 460 304 V66" fill="#edf3e9" stroke="#829f9d" strokeWidth="2.6"/>
      <path d="M300 183 Q380 197 460 183 V304 Q380 326 300 304Z" fill="#b3d6dc"/>
      <path d="M300 183 Q380 197 460 183" fill="none" stroke="#518f98" strokeWidth="2.4"/>
      {Array.from({length:31},(_,i)=>35+i).map(v=><g key={v}>
        <path d={`M300 ${190-(v-50)*6} H${v%10===0?326:v%5===0?319:312}`} stroke="#6f8980" strokeWidth={v%10===0?1.5:1}/>
        {v%10===0&&<text x="288" y={194-(v-50)*6} textAnchor="end" className="solution-small">{v}</text>}
      </g>)}
      <path d="M78 190 H381" stroke="#acc1ae" strokeDasharray="4 4" strokeWidth="1.3"/>
      <path d={`M125 ${eye} L380 190`} stroke={aligned?'#397b68':'#b17d4e'} strokeDasharray="5 4" strokeWidth="2"/>
      <circle cx="300" cy={apparent} r="4" fill={aligned?'#397b68':'#b17d4e'}/>
      <path d="M383 195 L425 224 H494" stroke="#719a92" fill="none" strokeWidth="1.3"/>
      <text x="425" y="245" className="solution-small">Bottom of</text><text x="425" y="263" className="solution-small">meniscus</text>
      <Moveable label="Move eye up or down" position={{x:105,y:eye}} onChange={p=>setEye(p.y)} bounds={{left:105,right:105,top:95,bottom:285}}>
        <path d="M-30 0 Q-3 -27 27 0 Q-3 27 -30 0Z" fill="#fff9e9" stroke="#7a8f7e" strokeWidth="2"/>
        <ellipse cx="15" rx="7" ry="12" fill="#799e94"/><ellipse cx="17" rx="3" ry="7" fill="#37554b"/><circle cx="19" cy="-4" r="1.7" fill="white"/>
        <path d="M-4 -35 V-24 m-4 -7 4 -4 4 4 M-4 35 V24 m-4 7 4 4 4 -4" stroke="#73958b" strokeWidth="1.6" fill="none"/>
        <rect x="-38" y="-38" width="76" height="76" fill="transparent"/>
      </Moveable>
      <text x="105" y="64" textAnchor="middle" className="solution-small">Drag the eye ↕</text>
      <text x="280" y="351" textAnchor="middle" className="solution-label" role="status">{aligned?'50 mL · read at eye level':eye<level?'Eye too high · reading appears too high':'Eye too low · reading appears too low'}</text>
    </svg>
  </Scene>;
}
