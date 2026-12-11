import React, { useEffect, useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';

export default function BlowingBalloons() {
  const [blowing,setBlowing] = useState(false);
  const [strength,setStrength] = useState(65);
  const [shift,setShift] = useState(0);
  const position = useRef(0);
  useEffect(()=>{
    const target=blowing?strength*.26:0;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      position.current=target;
      setShift(target);
      return;
    }
    let frame, previous;
    function move(now) {
      const dt=previous===undefined?16:Math.min(60,now-previous);
      previous=now;
      const next=position.current+(target-position.current)*(1-Math.exp(-dt/220));
      position.current=Math.abs(next-target)<.05?target:next;
      setShift(position.current);
      if(position.current!==target) frame=requestAnimationFrame(move);
    }
    frame=requestAnimationFrame(move);
    return ()=>cancelAnimationFrame(frame);
  },[blowing,strength]);

  function hold(event) {
    if(event.button!==0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setBlowing(true);
  }
  const blowEvents = {
    onPointerDown:hold,
    onPointerUp:()=>setBlowing(false),
    onPointerCancel:()=>setBlowing(false),
    onLostPointerCapture:()=>setBlowing(false),
    onKeyDown:event=>{
      if(event.key===' '||event.key==='Enter'){event.preventDefault();setBlowing(true)}
    },
    onKeyUp:event=>{
      if(event.key===' '||event.key==='Enter'){event.preventDefault();setBlowing(false)}
    },
    onBlur:()=>setBlowing(false),
  };
  const far={x:408-shift*.2,y:110+shift};
  const near={x:320+shift*.2,y:266-shift};
  return <Scene source="Activity 6.6 · p. 89" title="Fast air lowers the pressure between the balloons">
    <svg className="pressure-art pressure-drag-art" viewBox="0 0 560 352" role="group" aria-label={blowing
      ?'A child blows horizontally between two diagonally arranged balloons. Higher pressure outside pushes them closer together.'
      :'A child faces two balloons, seen at an angle. Hold the child or the blow button to blow between them.'}>
      <ellipse cx="92" cy="335" rx="64" ry="6" fill="#dce0cc"/>
      <path d="M296 72 L450 32" stroke="#927044" strokeWidth="7" strokeLinecap="round"/>
      <path d={`M417 41 L${far.x} ${far.y-52} M325 64 L${near.x} ${near.y-56}`}
        fill="none" stroke="#7f8e7d" strokeWidth="1.8"/>
      <g className="pressure-person" role="button" tabIndex="0" aria-label="Hold the child to blow" {...blowEvents}>
        <path d="M68 204 L65 236 H100 L97 202" fill="#d8a67d" stroke="#98745c" strokeWidth="1.6"/>
        <path d="M65 230 Q35 237 29 264 L25 331 H140 L131 270 Q126 239 99 230 L83 242Z"
          fill="#83aaa1" stroke="#527b72" strokeWidth="2"/>
        <path d="M55 259 L48 318 M113 264 L121 320" stroke="#699086" strokeWidth="3" strokeLinecap="round"/>
        <path d="M66 112 Q102 107 114 135 L119 153 L130 167 Q132 172 124 174 L123 181
          Q137 184 127 189 L122 193 L121 202 Q113 216 90 211 Q65 209 56 186 Q43 165 48 140Z"
          fill="#e3b68f" stroke="#98745c" strokeWidth="1.8"/>
        <path d="M46 157 Q37 124 59 111 Q88 95 110 117 L112 135 Q100 120 88 127 L74 145 L62 143 L56 164Z"
          fill="#5d5148" stroke="#4e463f" strokeWidth="1.5"/>
        <path d="M101 151 l9 -1" stroke="#725747" strokeWidth="2" strokeLinecap="round"/>
        <circle cx="108" cy="158" r="2" fill="#4b504a"/>
        <path d="M119 182 Q129 183 128 186 L120 187" fill="none" stroke="#96694f" strokeWidth="1.6"/>
        <path d={blowing?'M105 176 Q115 174 116 181':'M106 177 Q111 178 112 182'}
          fill="none" stroke="#c18e6d" strokeWidth="1.6"/>
        <path d="M65 167 q-13 -8 -13 5 q0 12 12 11 M59 172 q-4 -3 -3 5" fill="#dfab82" stroke="#98745c" strokeWidth="1.4"/>
        <rect x="22" y="100" width="119" height="232" rx="18" fill="transparent"/>
      </g>
      <g transform={`translate(${far.x} ${far.y})`} className="pressure-far-balloon">
        <ellipse rx="38" ry="44" fill="#e1b77b" stroke="#aa793f" strokeWidth="2"/>
        <path d="M-21 -9 Q-19 -27 -4 -32" fill="none" stroke="#fff0cd" strokeWidth="3" strokeLinecap="round"/>
        <path d="M-4 -44 l4 -8 4 8Z" fill="#aa793f"/>
      </g>
      {blowing && <g className="pressure-wind pressure-breath" style={{'--wind-time':(1.1-strength*.007)+'s'}}
        stroke="#558f9c" strokeWidth="2" fill="none">
        <path d="M137 183 Q213 177 276 182 H500 m-7 -4 7 4 -7 4"/>
        <path d="M137 186 H509 m-7 -4 7 4 -7 4"/>
        <path d="M137 189 Q213 195 276 190 H500 m-7 -4 7 4 -7 4"/>
      </g>}
      <g transform={`translate(${near.x} ${near.y})`} className="pressure-near-balloon">
        <ellipse rx="42" ry="48" fill="#8bbdbd" stroke="#568c8c" strokeWidth="2"/>
        <path d="M-24 -10 Q-22 -31 -4 -35" fill="none" stroke="#f5f7d9" strokeWidth="3" strokeLinecap="round"/>
        <path d="M-4 -48 l4 -8 4 8Z" fill="#568c8c"/>
      </g>
      {blowing && <>
        <path d={`M464 58 L${far.x+27} ${far.y-25} m1 -8 -1 8 8 -2 M251 315 L${near.x-29} ${near.y+27} m-8 1 8 -1 -1 8`}
          stroke="#ad7933" strokeWidth="3" fill="none"/>
        <path d="M461 224 L376 188" stroke="#6f8d83" strokeWidth="1.2"/>
        <text x="465" y="242" textAnchor="middle" className="pressure-small">Lower pressure</text>
      </>}
    </svg>
    <button type="button" className="pressure-blow" {...blowEvents}>{blowing?'Blowing…':'Hold to blow'}</button>
    <label className="pressure-range">Blowing strength
      <input type="range" min="20" max="100" value={strength} onChange={event=>setStrength(Number(event.target.value))}/>
      <output>{strength<45?'Gentle':strength<80?'Medium':'Strong'}</output>
    </label>
  </Scene>;
}
