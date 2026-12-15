import React, { useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { DragControl } from '../chapter10/OpticsControls.jsx';
import { useForceMotion } from './MotionTools.jsx';
import { InteractionPair } from './ForceTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const initial={x:68,y:178,vx:0,vy:0,hit:false,ended:false,target:null,trail:[]};
const targets=[{x:93,y:74},{x:64,y:178},{x:93,y:282}];
export default function Deflection() {
  const [angle,setAngle]=useState(15);
  const motion=useForceMotion(initial,(s,dt)=>{
    if(s.ended||(!s.vx&&!s.vy)) return s;
    let {x,y,vx,vy,hit}=s;
    x+=vx*dt;y+=vy*dt;
    const a=angle*Math.PI/180, contactX=330-17/Math.cos(a);
    if(!hit&&x>=contactX) {
      x=contactX;y=178;vx=-150*Math.cos(2*a);vy=-150*Math.sin(2*a);hit=true;
    }
    const target=hit?targets.findIndex(t=>Math.hypot(t.x-x,t.y-y)<20):-1;
    const ended=target>=0||x<21||x>539||y<37||y>317;
    return {x:Math.max(21,Math.min(539,x)),y:Math.max(37,Math.min(317,y)),vx:ended?0:vx,vy:ended?0:vy,hit,ended,
      target:target<0?null:target,trail:[...s.trail,{x,y}].slice(-90)};
  });
  const s=motion.state;
  useObservation('deflect', s.target !== null,
    'Can a single bounce send the ball into a ring?',
    'The force from the bat changes the ball’s direction.');
  function shoot() {motion.update({...initial,vx:150,trail:[]});motion.setRunning(true);}
  return <Scene source="Section 5.2 · pp. 64–65" title="Can you turn the ball towards a target?">
    <svg className="force-art force-interactive" viewBox="0 0 560 355" role="group" aria-label="View from above. The bat and ball interact when they touch. Each exerts a force on the other. Turn the bat with its green handle, then press the launcher inside the field to shoot the ball.">
      <InteractionPair first="Bat" second="Ball" y={24}/>
      <rect x="20" y="37" width="520" height="280" rx="24" fill="#e2e9d3" stroke="#bbc9aa"/>
      {targets.map((t,i)=><g key={i}>
        <circle cx={t.x} cy={t.y} r="23" fill={s.target===i?'#a7ceb0':'#f1eedb'} stroke={s.target===i?'#458067':'#aebd9a'} strokeWidth="2"/>
        <circle cx={t.x} cy={t.y} r="12" fill="none" stroke="#bfbd8d"/>
      </g>)}
      <path d="M102 178 H300 m-9 -5 9 5 -9 5" stroke="#b8c6b2" strokeDasharray="5 5" fill="none" strokeWidth="2"/>
      {s.trail.length>1&&<path d={'M'+s.trail.map(p=>`${p.x} ${p.y}`).join(' L')} fill="none" stroke="#9bb6a1" strokeWidth="2" strokeDasharray="3 4"/>}
      <DragControl label="Turn the bat" min={-55} max={55} value={angle} valueText={`${angle} degrees`}
        fromPoint={p=>Math.atan2(p.x-330,178-p.y)*180/Math.PI} onChange={setAngle}>
        <g transform={`translate(330 178) rotate(${angle})`}>
          <rect x="-8" y="-43" width="16" height="106" rx="6" fill="#d5b582" stroke="#a38557" strokeWidth="2"/>
          <path d="M0 -43 V-72" stroke="#8b795c" strokeWidth="7" strokeLinecap="round"/>
          <circle cy="-76" r="15" fill="#347668" stroke="#f7f4e5" strokeWidth="2"/>
          <path d="M-7 -76 H7 M-4 -80 L-8 -76 L-4 -72 M4 -80 L8 -76 L4 -72" stroke="white" strokeWidth="1.5" fill="none"/>
          <rect x="-23" y="-98" width="46" height="178" rx="18" fill="transparent"/>
        </g>
      </DragControl>
      <text x="431" y="109" textAnchor="middle" className="force-small">Turn the bat ↻</text>
      <circle cx={s.x} cy={s.y} r="9" fill="#d8a368" stroke="#a37943" strokeWidth="1.5"/>
      <g role="button" tabIndex="0" aria-label="Shoot the ball" className="force-tap" transform="translate(449 272)"
        onClick={shoot} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();shoot();}}}>
        <rect x="-59" y="-23" width="118" height="46" rx="23" fill="#3f7d69" stroke="#2e6655" strokeWidth="1.5"/>
        <circle cx="-31" r="7" fill="#e4bd81"/>
        <path d="M-18 0 H1 m-5 -4 5 4 -5 4" fill="none" stroke="#f5f1df" strokeWidth="2"/>
        <text x="24" y="5" textAnchor="middle" className="force-launch-text">Shoot</text>
        <rect x="-70" y="-45" width="140" height="90" fill="transparent"/>
      </g>
      <text x="280" y="342" textAnchor="middle" className="force-small">{s.target!==null?'A new direction · into the target!':s.hit?'The bat applies a force · direction changes':'Turn the bat, then press Shoot'}</text>
    </svg>
  </Scene>;
}
