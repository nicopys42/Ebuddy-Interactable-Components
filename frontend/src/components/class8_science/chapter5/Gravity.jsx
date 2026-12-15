import React, { useState } from 'react';
import { Scene, useTimeline } from '../chapter2/LabControls.jsx';
import { ForceArrow } from './ForceTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

export default function Gravity() {
  const [strength,setStrength]=useState(70);
  const speed=100+strength*1.4, g=180;
  const clock=useTimeline(2000*speed/g), p=clock.progress;
  const height=speed*speed/(2*g), y=266-4*height*p*(1-p);
  const flying=p>0&&p<1;
  useObservation('gravity', p > .52,
    'Follow a throw past its highest point.',
    'Gravity still pulls down as the ball changes direction.');
  const state=!flying?'Throw the ball':Math.abs(p-.5)<.035?'At the top · still pulled down':p<.5?'Moving up · slowing down':'Moving down · speeding up';
  return <Scene source="Gravitational force · Activity 5.8 · pp. 71–72" title="Does gravity stop at the top?">
    <svg className="force-art force-interactive" viewBox="0 0 560 340" role="group" aria-label={state+'. Gravity points down throughout the flight. Press Throw inside the illustration to launch the ball.'}>
      <path d="M25 280 H535 V300 H25Z" fill="#bfcea9"/>
      <path d="M280 66 V266" stroke="#b7c6b5" strokeDasharray="4 5" fill="none"/>
      <circle cx="280" cy={y} r="14" fill="#d5a265" stroke="#a6793d" strokeWidth="2"/>
      <path d={`M269 ${y-8} q12 5 22 0 M276 ${y-13} q-4 13 0 26`} fill="none" stroke="#b48044" strokeWidth="1.5"/>
      {flying&&<>
        <ForceArrow x={315} y={y-10} vertical length={40} label="Gravity"/>
        {Math.abs(p-.5)>.035&&<ForceArrow x={239} y={y} vertical length={-60*(1-2*p)} color="#568a83"/>}
      </>}
      <g role="button" tabIndex="0" className="force-tap" aria-label="Throw the ball" transform="translate(435 248)"
        onClick={clock.restart} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();clock.restart();}}}>
        <rect x="-54" y="-23" width="108" height="46" rx="23" fill="#3f7d69" stroke="#2e6655" strokeWidth="1.5"/>
        <circle cx="-28" cy="7" r="5" fill="#e4bd81"/>
        <path d="M-28 -2 V-12 m-4 5 4 -5 4 5" stroke="#fff9e9" strokeWidth="1.8" fill="none"/>
        <text x="13" y="5" textAnchor="middle" className="force-launch-text">Throw</text>
        <rect x="-64" y="-38" width="128" height="76" fill="transparent"/>
      </g>
      <text x="280" y="325" textAnchor="middle" className="force-small">{state}</text>
    </svg>
    <div className="force-controls">
      {flying&&<button type="button" onClick={clock.toggle}>{clock.playing?'Pause':'Continue'}</button>}
      <label>Throw strength <input aria-label="Throw strength" type="range" min="30" max="100" value={strength} onChange={e=>{clock.seek(0);setStrength(Number(e.target.value));}}/></label>
    </div>
    <div className="force-controls"><label>Follow the flight <input aria-label="Follow the flight" type="range" min="0" max="100" value={Math.round(p*100)} onChange={e=>clock.seek(Number(e.target.value)/100)}/></label></div>
  </Scene>;
}
