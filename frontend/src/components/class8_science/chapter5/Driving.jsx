import React, { useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { useForceMotion } from './MotionTools.jsx';
import { InteractionPair } from './ForceTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const initial={speed:30,distance:0};
function Wheel({ x,turn }) {
  return <g transform={`translate(${x} 215)`}>
    <circle r="27" fill="#5d6965" stroke="#475b53" strokeWidth="2"/>
    <g transform={`rotate(${turn})`}>
      <circle r="17" fill="#c9d0c1"/>
      <path d="M-15 0 H15 M0 -15 V15 M-11 -11 L11 11 M-11 11 L11 -11" stroke="#879a90" strokeWidth="3"/>
    </g>
    <circle r="5" fill="#758f83"/>
  </g>;
}

export default function Driving() {
  const held=useRef({brake:false,accelerator:false});
  const [pedals,setPedals]=useState(held.current);
  const reduced=useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches).current;
  const motion=useForceMotion(initial,(s,dt)=>{
    const a=held.current.brake?-4.5:held.current.accelerator?2.8:-.15;
    const speed=Math.max(0,Math.min(90,s.speed+a*dt));
    if(!speed&&!s.speed) return s;
    return {speed,distance:s.distance+(speed+s.speed)/2/3.6*16*dt};
  },true);
  const s=motion.state, distance=reduced?0:s.distance;
  useObservation('brake', pedals.brake && s.speed < 15,
    'Bring the speed below 15 km/h using the brake.',
    'Braking slows the car and its turning wheels.');
  function setPedal(name,pressed) {
    held.current={...held.current,[name]:pressed};setPedals(held.current);
    if(pressed) motion.setRunning(true);
  }
  function controls(name) {
    return {role:'button',tabIndex:0,'aria-label':name==='brake'?'Hold brake pedal':'Hold accelerator pedal','aria-pressed':pedals[name],
      onPointerDown:event=>{if(event.button!==0)return;event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);setPedal(name,true);},
      onPointerUp:()=>setPedal(name,false),onPointerCancel:()=>setPedal(name,false),onLostPointerCapture:()=>setPedal(name,false),onBlur:()=>setPedal(name,false),
      onKeyDown:event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();setPedal(name,true);}},
      onKeyUp:event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();setPedal(name,false);}}};
  }
  function clearPedals() {held.current={brake:false,accelerator:false};setPedals(held.current);}
  return <Scene source="Section 5.2 · pp. 64–65" title="A force can change speed">
    <svg className="force-art force-interactive driving-art" viewBox="0 0 560 430" role="group" aria-label="A car seen from the side. The tyres and road exert forces on each other. Hold the accelerator to speed up or the brake to slow down. The speed, wheels and moving road respond together.">
      <InteractionPair first="Tyres" second="Road" x={220} y={43}/>
      <text x="473" y="32" textAnchor="middle" className="force-small">Speed</text>
      <text x="473" y="61" textAnchor="middle" className="force-speed" data-speed={s.speed.toFixed(1)}>{Math.round(s.speed)} km/h</text>
      <path d="M0 171 Q86 135 160 167 T328 164 T560 171 V232 H0Z" fill="#dce5cd"/>
      {Array.from({length:4},(_,i)=>{
        const x=-160+i*250-(distance*.2)%250;
        return <g key={i} transform={`translate(${x} 159)`}>
          <path d="M0 40 V0" stroke="#a48c67" strokeWidth="5"/>
          <path d="M-22 10 Q-32 -10 -12 -20 Q0 -36 15 -18 Q38 -8 22 10Z" fill="#a1b69a"/>
        </g>;
      })}
      <path d="M0 233 H560 V270 H0Z" fill="#a6ada4"/>
      {Array.from({length:10},(_,i)=><rect key={i} x={i*80-80-distance%80} y="253" width="39" height="4" rx="2" fill="#efedda"/>)}
      <path d="M137 202 L143 178 Q147 166 184 165 L229 124 Q235 118 253 118 H312 Q326 118 335 130 L365 165 L413 171 Q432 174 435 192 V211 H137Z"
        fill="#81aaa0" stroke="#507e73" strokeWidth="2.5"/>
      <path d="M239 130 H276 V163 H205Z M286 130 H312 Q317 130 321 135 L345 163 H286Z" fill="#dce9df" stroke="#638b7f" strokeWidth="2"/>
      <g>
        <path d="M296 161 v-12 q10 -8 21 0 l7 14" fill="#bf9768"/>
        <circle cx="307" cy="143" r="9" fill="#dfb38e"/>
        <path d="M298 143 Q297 131 310 134 Q318 135 316 141Z" fill="#73614c"/>
        <path d="M316 154 L330 160" stroke="#d4a77d" strokeWidth="4" strokeLinecap="round"/>
        <path d="M329 155 l5 8" stroke="#5b7168" strokeWidth="3"/>
      </g>
      <path d="M279 169 V207 M288 179 h13 M152 185 h15 M421 184 h12" fill="none" stroke="#507e73" strokeWidth="2"/>
      <path d="M139 208 H434" stroke="#507e73" strokeWidth="5"/>
      <Wheel x={190} turn={distance/27*180/Math.PI}/><Wheel x={381} turn={distance/27*180/Math.PI}/>
      {(pedals.brake||pedals.accelerator)&&<g fill="#bd965d" opacity=".55" pointerEvents="none">
        <ellipse cx="190" cy="242" rx="18" ry="4"/><ellipse cx="381" cy="242" rx="18" ry="4"/>
      </g>}
      <path d="M36 288 H524" stroke="#d8ddcc"/>
      <g {...controls('brake')} className="force-pedal" transform={`translate(183 ${pedals.brake?342:335})`}>
        <path d="M6 21 L24 66" stroke="#8b9487" strokeWidth="10"/>
        <rect x="-44" y="-32" width="88" height="63" rx="9" fill={pedals.brake?'#bc7b62':'#7d8e85'} stroke="#586f63" strokeWidth="2"/>
        {[-21,-7,7,21].map(y=><path key={y} d={`M-31 ${y} H31`} stroke="#c4cbbb" strokeWidth="3" strokeLinecap="round"/>)}
        <text x="0" y={pedals.brake?69:76} textAnchor="middle" className="force-strong">Brake</text>
        <rect x="-54" y="-45" width="108" height="106" fill="transparent"/>
      </g>
      <g {...controls('accelerator')} className="force-pedal" transform={`translate(372 ${pedals.accelerator?342:335})`}>
        <path d="M0 27 L13 66" stroke="#8b9487" strokeWidth="9"/>
        <rect x="-26" y="-43" width="52" height="81" rx="9" fill={pedals.accelerator?'#55947a':'#84a790'} stroke="#586f63" strokeWidth="2"/>
        {[-13,0,13].map(x=><path key={x} d={`M${x} -28 V24`} stroke="#d7e2ca" strokeWidth="3" strokeLinecap="round"/>)}
        <text x="0" y={pedals.accelerator?69:76} textAnchor="middle" className="force-strong">Accelerator</text>
        <rect x="-48" y="-48" width="96" height="109" fill="transparent"/>
      </g>
    </svg>
    <div className="force-controls">
      <button type="button" aria-label={motion.running?'Pause car animation':'Continue car animation'} onClick={()=>{clearPedals();motion.setRunning(v=>!v);}}>{motion.running?'Pause':'Continue'}</button>
      <button type="button" onClick={()=>{clearPedals();motion.update(initial);motion.setRunning(!reduced);}}>Start again</button>
    </div>
  </Scene>;
}
