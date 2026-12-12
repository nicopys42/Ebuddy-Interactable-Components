import React, { useEffect, useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { Draggable, ForceArrow } from './ForceTools.jsx';
import { useForceMotion } from './MotionTools.jsx';

const surface=155, floor=327;
const materials={
  wood:{name:'Wood',x:278,half:26,density:.6,home:{x:78,y:112}},
  coin:{name:'Coin',x:430,half:14,density:7.8,home:{x:78,y:253}},
};

function submerged(kind,y) {
  const {half}=materials[kind],depth=Math.max(0,Math.min(2*half,y+half-surface));
  if(kind==='wood') return depth/(2*half);
  // The submerged area of the coin's circular face, rather than just its depth.
  const offset=half-depth;
  return (half*half*Math.acos(offset/half)-offset*Math.sqrt(Math.max(0,half*half-offset*offset)))/(Math.PI*half*half);
}

function ObjectShape({ kind }) {
  return kind==='wood'?<g>
    <path d="M-36 -15 L-24 -26 H36 L24 -15Z" fill="#d6b47e" stroke="#a38251" strokeWidth="1.3"/>
    <path d="M24 -15 L36 -26 V15 L24 26Z" fill="#ac8958" stroke="#947348" strokeWidth="1.3"/>
    <path d="M-36 -15 H24 V26 H-36Z" fill="#c19c65" stroke="#947348" strokeWidth="1.3"/>
    <path d="M-31 -4 Q-10 -10 18 -3 M-31 8 Q-4 2 18 9 M-31 20 Q-2 13 18 20" fill="none" stroke="#a58251" strokeWidth="1.1"/>
    <ellipse cx="-5" cy="7" rx="6" ry="3" fill="none" stroke="#a58251" strokeWidth="1"/>
  </g>:<g>
    <circle r="14" fill="#c4ab73" stroke="#92784d" strokeWidth="1.8"/>
    <circle r="10.5" fill="none" stroke="#e5d4a4" strokeWidth="1.3"/>
    <text x="0" y="5" textAnchor="middle" className="force-small">₹</text>
  </g>;
}

function Material({ kind }) {
  const item=materials[kind],equilibrium=surface-item.half+item.density*item.half*2;
  const reduced=useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches).current;
  const [parked,setParked]=useState(item.home);
  const motion=useForceMotion({active:false,y:110,v:0,settled:false},(s,dt)=>{
    if(!s.active||s.settled) return s;
    const fraction=submerged(kind,s.y);
    const drag=.12+fraction*(kind==='wood'?3.6:2.6);
    const acceleration=220*(1-fraction/item.density)-drag*s.v;
    const v=s.v+acceleration*dt, y=s.y+v*dt;
    if(kind==='coin'&&y>=floor-item.half) return {...s,y:floor-item.half,v:0,settled:true};
    if(kind==='wood'&&Math.abs(y-equilibrium)<.25&&Math.abs(v)<.4) return {...s,y:equilibrium,v:0,settled:true};
    return {...s,y,v};
  });
  const s=motion.state,fraction=submerged(kind,s.y);
  useEffect(()=>{if(s.settled) motion.setRunning(false);},[s.settled]);
  const up=32*fraction/item.density;
  function release(p,cancelled) {
    const tapAtHome=Math.hypot(p.x-item.home.x,p.y-item.home.y)<14;
    const inWater=Math.abs(p.x-item.x)<77&&p.y>62&&p.y<325;
    if(cancelled||(!tapAtHome&&!inWater)) {setParked(item.home);return;}
    const y=reduced?(kind==='wood'?equilibrium:floor-item.half):tapAtHome?110:Math.max(85,Math.min(floor-item.half,p.y));
    motion.update({active:true,y,v:0,settled:reduced});motion.setRunning(!reduced);
  }
  return <>
    {!s.active?<>
      {kind==='wood'?<rect x={item.x-36} y="84" width="72" height="52" rx="3" fill="none" stroke="#a1b9a8" strokeDasharray="5 4"/>:
        <circle cx={item.x} cy="110" r="16" fill="none" stroke="#a1b9a8" strokeDasharray="4 4"/>}
      <Draggable label={`Place ${item.name.toLowerCase()} in water`} position={parked} onChange={setParked} onDrop={release}>
        <ObjectShape kind={kind}/>
        <rect x={kind==='wood'?-43:-25} y={kind==='wood'?-33:-25} width={kind==='wood'?86:50} height={kind==='wood'?67:50} fill="transparent"/>
      </Draggable>
    </>:<g data-material={kind} transform={`translate(${item.x} ${s.y})`}>
      <ObjectShape kind={kind}/>
      {(kind==='wood'||!s.settled)&&<g pointerEvents="none">
        {up>.1&&<ForceArrow x={-48} y={10} vertical length={-Math.max(5,Math.min(60,up))} color="#508a81"/>}
        <ForceArrow x={48} y={-22} vertical length={32} color="#b27142"/>
      </g>}
    </g>}
    {s.active&&<>
      <text x={item.x} y="354" textAnchor="middle" className="force-strong" role="status">
        {item.name}{s.settled?(kind==='wood'?' · floats':' · sank'):''}
      </text>
      {(s.settled||fraction>.1)&&<text x={item.x} y="378" textAnchor="middle" className="force-small">
        {kind==='wood'?(s.settled?'Upthrust = weight':''):'Weight > upthrust'}
      </text>}
    </>}
  </>;
}

export default function FloatAndSink() {
  const [trial,setTrial]=useState(0);
  function reset(){setTrial(value=>value+1);}
  return <Scene source="Section 5.6 · pp. 76, 78" title="Will the wood and coin both float?">
    <svg className="force-art force-interactive" viewBox="0 0 560 400" role="group"
      aria-label="Drag each object to its outline over the water, or tap it to place it there. A large wooden block floats and a small coin sinks. Both experience upthrust. The arrows compare upthrust and weight.">
      <text x="78" y="36" textAnchor="middle" className="force-small">Drag or tap</text>
      <text x="355" y="36" textAnchor="middle" className="force-small">
        <tspan fill="#508a81">↑ Upthrust</tspan><tspan>　</tspan><tspan fill="#b27142">↓ Weight</tspan>
      </text>
      <path d="M185 73 V314 Q185 330 201 330 H514 Q530 330 530 314 V73" fill="#edf2e7" stroke="#809c91" strokeWidth="3"/>
      <path d="M188 155 H527 V314 Q527 327 514 327 H201 Q188 327 188 314Z" fill="#acd3db"/>
      <path d="M193 183 V304" stroke="#d2e7e4" strokeWidth="4" opacity=".7" strokeLinecap="round"/>
      <text x="78" y="72" textAnchor="middle" className="force-small">Wooden block</text>
      <text x="78" y="216" textAnchor="middle" className="force-small">Coin</text>
      <Material key={`wood-${trial}`} kind="wood"/><Material key={`coin-${trial}`} kind="coin"/>
      <path d="M188 155 H527 V314 Q527 327 514 327 H201 Q188 327 188 314Z" fill="#70b3c5" opacity=".13" pointerEvents="none"/>
      <path d="M188 155 H527" stroke="#639aa9" strokeWidth="2" pointerEvents="none"/>
      <g role="button" tabIndex="0" className="force-tap" aria-label="Reset float and sink comparison" transform="translate(78 352)"
        onClick={reset} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();reset();}}}>
        <rect x="-42" y="-21" width="84" height="42" rx="21" fill="#edf0df" stroke="#8eaa98"/>
        <text x="0" y="5" textAnchor="middle" className="force-small">↻ Reset</text>
      </g>
    </svg>
  </Scene>;
}
