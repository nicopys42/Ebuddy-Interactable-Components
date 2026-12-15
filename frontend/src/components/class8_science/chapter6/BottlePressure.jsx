import React, { useEffect, useId, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const startingSurface = 106;
const ground = 300;
const outline = 'M258 40 H302 V64 Q302 78 321 87 Q342 96 342 112 V232 Q342 245 328 245 H232 Q218 245 218 232 V112 Q218 96 239 87 Q258 78 258 64Z';
const equalHoles = [{x:218,y:196,direction:-1},{x:342,y:196,direction:1}];
const variedHoles = [{x:342,y:122,direction:1},{x:342,y:162,direction:1},{x:342,y:202,direction:1}];

export default function BottlePressure() {
  const clip = useId();
  const [different,setDifferent] = useState(false);
  const [surface,setSurface] = useState(startingSurface);
  const [opened,setOpened] = useState([]);
  const holes = different?variedHoles:equalHoles;
  const deepestOpen = Math.max(startingSurface,...opened.map(i=>holes[i].y));
  const flow = opened.some(i=>holes[i].y>surface+.05);
  useObservation('holes', !different && opened.length >= 2 && flow,
    'Open two holes at the same height and compare their jets.',
    'Water pushes sideways at both openings.');
  useEffect(()=>{
    if (!flow) return;
    let frame, previous;
    function drain(now) {
      if (previous!==undefined) {
        const seconds=Math.min((now-previous)/1000,.1);
        setSurface(value=>Math.min(deepestOpen,value+seconds*2.8*Math.sqrt(Math.max(0,(deepestOpen-value)/90))));
      }
      previous=now;
      frame=requestAnimationFrame(drain);
    }
    frame=requestAnimationFrame(drain);
    return ()=>cancelAnimationFrame(frame);
  },[deepestOpen,flow]);

  function changeView() {
    setOpened([]);
    setSurface(startingSurface);
    setDifferent(value=>!value);
  }
  return <Scene source={different?'Explore further · based on Activity 6.2':'Activity 6.2 · pp. 84–85'}
    title="Water exerts pressure sideways too">
    <svg className="pressure-art bottle-art" viewBox="0 0 560 326" role="group"
      aria-label={(different?'Three holes at different heights.':'Two visible holes at the same height.')+(flow?' Water is flowing from the open submerged holes.':' Tap the tape to open a hole.')}>
      <defs><clipPath id={clip}><path d={outline}/></clipPath></defs>
      <rect x="211" y="247" width="138" height="13" rx="3" fill="#a9b5a7"/>
      <path d="M225 260 V300 M335 260 V300 M225 280 H335" fill="none" stroke="#9baa9e" strokeWidth="7"/>
      <path d="M0 300 H560 V326 H0Z" fill="#d1d8c3"/>
      <path d={outline} fill="#eef4ed" stroke="#769696" strokeWidth="2.5"/>
      <g clipPath={`url(#${clip})`}>
        <rect x="216" y={surface} width="128" height={246-surface} fill="#a2ced8"/>
        <path d={`M218 ${surface} H342`} stroke="#408a9f" strokeWidth="2"/>
        <path d="M231 115 V218" stroke="#d6eef0" strokeWidth="4" strokeLinecap="round"/>
        <path d="M263 221 v13 m-4 -5 4 5 4 -5 M287 221 v13 m-4 -5 4 5 4 -5 M310 221 v13 m-4 -5 4 5 4 -5" fill="none" stroke="#568d98" strokeWidth="1.8"/>
      </g>
      <path d="M258 40 H302" stroke="#769696" strokeWidth="2"/>
      <text x="280" y="25" textAnchor="middle" className="pressure-small">Open at the top</text>
      {holes.map(({x,y,direction},i)=>{
        const open=opened.includes(i);
        const depth=Math.max(0,y-surface);
        const range=2*Math.sqrt(depth*(ground-y));
        const curve=Array.from({length:37},(_,n)=>{
          const t=n/36;
          return [x+direction*range*t,y+(ground-y)*t*t].join(' ');
        }).join(' L');
        return <g key={i}>
          {open && depth>.05 && <path className="bottle-stream" d={'M'+curve} fill="none" stroke="#418ba5" strokeWidth="2.7" strokeLinecap="round"/>}
          <circle cx={x} cy={y} r="3.8" fill={open?'#3a6b79':'#a9a58b'}/>
          {!open && <g role="button" tabIndex="0" aria-label={different?['Open upper hole','Open middle hole','Open lower hole'][i]:i===0?'Open left hole':'Open right hole'}
            onClick={()=>setOpened(previous=>previous.includes(i)?previous:[...previous,i])}
            onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();setOpened(previous=>previous.includes(i)?previous:[...previous,i])}}}>
            <rect x={x-14} y={y-15} width="28" height="30" rx="2" fill="#d9bb82" stroke="#987d48" strokeDasharray="3 2"/>
            <path d={`M${x-8} ${y+9} l6 -7 6 7`} stroke="#987d48" fill="none" strokeWidth="1.5"/>
            <rect x={x-22} y={y-22} width="44" height="44" fill="transparent"/>
          </g>}
        </g>;
      })}
      {!different && <path d="M231 196 H329" stroke="#729299" strokeDasharray="4 4" strokeWidth="1.2"/>}
      <text x="280" y="318" textAnchor="middle" className="pressure-small">Water also presses down on the bottom</text>
    </svg>
    {opened.length>0 && <p className="pressure-result" aria-live="polite">{!flow?'Refill to continue'
      : different?'Greater depth → greater pressure':'Same depth → same pressure'}</p>}
    <div className="pressure-actions">
      <button type="button" onClick={()=>setSurface(startingSurface)}>Refill bottle</button>
      <button type="button" aria-pressed={different} onClick={changeView}>{different?'Back to equal-height holes':'Explore holes at different heights'}</button>
    </div>
  </Scene>;
}
