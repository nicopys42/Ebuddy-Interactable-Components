import React from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { ForceArrow, Hand, InteractionPair } from './ForceTools.jsx';
import { useForceMotion } from './MotionTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const initial={x:280,v:0,turn:0,contact:0,direction:1};
export default function StartMotion() {
  const motion=useForceMotion(initial,(s,dt)=>{
    if(!s.v&&!s.contact) return s;
    const speed=Math.max(0,Math.abs(s.v)-45*dt),v=Math.sign(s.v)*speed;
    const x=Math.max(52,Math.min(508,s.x+v*dt));
    return {...s,x,v:x===52||x===508?0:v,turn:s.turn+(x-s.x)/27*180/Math.PI,contact:Math.max(0,s.contact-dt)};
  });
  const s=motion.state;
  useObservation('push', s.x > 300 || s.x < 260,
    'Send the ball away from your hand.',
    'A push can set a resting ball in motion.');
  function push(direction) {motion.update(old=>({...old,v:direction*110,direction,contact:.3}));motion.setRunning(true);}
  const button=(direction)=>({role:'button',tabIndex:0,'aria-label':direction===1?'Push ball from left':'Push ball from right',
    onPointerDown:event=>{if(event.button===0){event.preventDefault();push(direction);}},
    onKeyDown:event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();push(direction);}}});
  return <Scene source="Section 5.2 · pp. 64–65" title="A push can start motion">
    <svg className="force-art force-interactive" viewBox="0 0 560 320" role="group" aria-label="The hand and ball are two interacting objects during a push. Tap either side of the ball to push it away from your finger. The ball begins at rest.">
      <InteractionPair first="Hand" second="Ball"/>
      <path d="M24 238 H536 V258 H24Z" fill="#c4cba9"/>
      <path d="M24 207 V238 H40 M536 207 V238 H520" stroke="#a3b196" strokeWidth="5" fill="none"/>
      <ellipse cx={s.x} cy="239" rx="28" ry="4" fill="#a6b397"/>
      <g transform={`translate(${s.x} 210)`}>
        <circle r="27" fill="#d6a76a" stroke="#a97d44" strokeWidth="2"/>
        <g transform={`rotate(${s.turn})`} fill="none" stroke="#b5834c" strokeWidth="1.5">
          <path d="M-26 0 H26 M0 -26 Q-18 0 0 26 M0 -26 Q18 0 0 26"/>
        </g>
        <g {...button(1)} className="force-tap">
          <path d="M-43 -5 l7 5 -7 5" fill="none" stroke="#4b7e70" strokeWidth="2.5"/>
          <rect x="-56" y="-38" width="56" height="76" rx="12" fill="transparent"/>
          {!s.contact&&!s.v&&s.direction===1&&<g opacity=".55"><Hand x={-48} y={0} flip/></g>}
        </g>
        <g {...button(-1)} className="force-tap">
          <path d="M43 -5 l-7 5 7 5" fill="none" stroke="#4b7e70" strokeWidth="2.5"/>
          <rect x="0" y="-38" width="56" height="76" rx="12" fill="transparent"/>
          {!s.contact&&!s.v&&s.direction===-1&&<g opacity=".55"><Hand x={48} y={0}/></g>}
        </g>
        {s.contact>0&&<g pointerEvents="none">
          <Hand x={s.direction===1?-34:34} y={0} flip={s.direction===1}/>
          <ForceArrow x={0} y={-49} length={s.direction*40} label="Push"/>
        </g>}
      </g>
      <text x="280" y="77" textAnchor="middle" className="force-strong">{Math.abs(s.v)>1?'Moving':'At rest'}</text>
      <text x="280" y="295" textAnchor="middle" className="force-small">Tap the left or right side of the ball</text>
    </svg>
    <button type="button" onClick={()=>{motion.update(initial);motion.setRunning(false);}}>Start again</button>
  </Scene>;
}
