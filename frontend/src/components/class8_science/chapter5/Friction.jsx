import React, { useEffect, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { ForceArrow, Hand, InteractionPair } from './ForceTools.jsx';
import { useForceMotion } from './MotionTools.jsx';

const pushTime=1, acceleration=90, friction=36;
const releaseSpeed=acceleration*pushTime;
const stopTime=pushTime+releaseSpeed/friction;
const stopDistance=.5*acceleration*pushTime**2+releaseSpeed**2/(2*friction);

export default function Friction() {
  const motion=useForceMotion({t:0,launched:false},(s,dt)=>!s.launched||s.t===stopTime?s:{...s,t:Math.min(stopTime,s.t+dt)});
  const [right,setRight]=useState(true),[origin,setOrigin]=useState(280),[stops,setStops]=useState([]);
  const {t,launched}=motion.state, direction=right?1:-1;
  const pushing=launched&&t<pushTime;
  const sliding=launched&&t<stopTime;
  const coast=Math.min(Math.max(0,t-pushTime),releaseSpeed/friction);
  const distance=t<=pushTime?.5*acceleration*t*t:.5*acceleration*pushTime**2+releaseSpeed*coast-.5*friction*coast*coast;
  const x=origin+direction*distance;
  // Follow the box near the edges, so repeated pushes never send it off screen.
  const camera=Math.min(0,x-140)+Math.max(0,x-420);
  const stopped=launched&&t===stopTime;
  useEffect(()=>{
    if(stopped) setStops(old=>old.some(mark=>mark.from===origin&&mark.direction===direction)?old:
      [...old,{from:origin,to:origin+direction*stopDistance,direction}].slice(-2));
  },[stopped,direction,origin]);
  function launch(next) {setOrigin(x);setRight(next);motion.update({t:0,launched:true});motion.setRunning(true);}
  const pushButton=next=>({role:'button',tabIndex:0,'aria-label':next?'Push box from left':'Push box from right',className:'force-tap',
    onPointerDown:event=>{if(event.button===0){event.preventDefault();launch(next);}},
    onKeyDown:event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();launch(next);}}});
  return <Scene source="Activity 5.3 · pp. 67–68" title="Friction acts against motion">
    <svg className="force-art force-interactive" viewBox="0 0 560 350" role="group"
      aria-label="Tap either side of the box to push it across one level surface. A left-side tap pushes right; a right-side tap pushes left. The applied push and opposing friction arrows show the forces.">
      <InteractionPair first="Box" second="Surface"/>
      <rect x="0" y="215" width="560" height="21" fill="#d7c298"/>
      {Array.from({length:7},(_,i)=><path key={i} d={`M${i*110-110-camera%110} 224 h78`} stroke="#bba57d" fill="none" strokeWidth="1"/>)}
      <g transform={`translate(${-camera} 0)`}>
        <path d={`M${origin} 269 V296`} stroke="#91a28a" strokeDasharray="3 3"/>
        {origin-camera>30&&origin-camera<530&&<text x={origin} y="315" textAnchor="middle" className="force-small">Start</text>}
        {stops.map((mark,i)=><g key={i}>
          <path d={`M${mark.from} 291 H${mark.to} m0 -6 v12`} fill="none" stroke="#bdc9ae" strokeDasharray="4 4"/>
          {mark.to-camera>60&&mark.to-camera<500&&Math.abs(mark.to-origin)>50&&!stops.slice(0,i).some(other=>Math.abs(other.to-mark.to)<50)&&
            <text x={mark.to} y="315" textAnchor="middle" className="force-small">Stopped here</text>}
        </g>)}
        {launched&&<path d={`M${origin} 291 H${x}`} stroke="#648e7b" strokeWidth="2" strokeDasharray="4 4"/>}
        <g transform={`translate(${x} 215)`} data-friction-box="true">
          <rect x="-31" y="-40" width="62" height="39" rx="7" fill="#8bb7b0" stroke="#4f8177" strokeWidth="2"/>
          <path d="M-32 -28 H32 M-6 -39 v-7 h13 v7" stroke="#4f8177" strokeWidth="2" fill="none"/>
          <g {...pushButton(true)}>
            <path d="M-47 -25 l7 5 -7 5" fill="none" stroke="#4b7e70" strokeWidth="2.5"/>
            <rect x="-60" y="-57" width="60" height="80" rx="10" fill="transparent"/>
            {pushing&&right&&<Hand x={-45} y={-20} flip/>}
          </g>
          <g {...pushButton(false)}>
            <path d="M47 -25 l-7 5 7 5" fill="none" stroke="#4b7e70" strokeWidth="2.5"/>
            <rect x="0" y="-57" width="60" height="80" rx="10" fill="transparent"/>
            {pushing&&!right&&<Hand x={45} y={-20}/>}
          </g>
          <g pointerEvents="none">
            {pushing&&<ForceArrow x={0} y={-75} length={direction*53} color="#4d8a75" label="Push"/>}
            {sliding&&<ForceArrow x={0} y={46} length={-direction*36} color="#b17b47" label="Friction"/>}
          </g>
        </g>
      </g>
      <text x="280" y="338" textAnchor="middle" className="force-small">{stopped?'Same push · same stopping distance either way':launched?pushing?'A push starts the box moving':'The push has ended · friction slows the box':'Tap the left or right side of the box'}</text>
    </svg>
    {launched&&!stopped&&<button type="button" onClick={()=>motion.setRunning(value=>!value)}>{motion.running?'Pause':'Continue'}</button>}
  </Scene>;
}
