import React, { useEffect, useState } from 'react';
import { GuidedScene as Scene, useDiscovery, playFeedback } from './Discovery.jsx';
import { Beaker, Moveable, Tap, useEase } from './SolutionTools.jsx';

const home={x:91,y:155};
function eggHeight(density) {
  if(density<1.06) return 275;
  // Volume below a horizontal plane through an ellipsoid; keep the same egg mass.
  const fraction=1.06/density;let low=-1,high=1;
  for(let i=0;i<28;i++){const k=(low+high)/2;if((2+3*k-k**3)/4<fraction)low=k;else high=k;}
  return 80+235*.25+37*(low+high)/2;
}
function SaltBag({tilt=0}) {
  return <g transform={`rotate(${tilt})`}>
    <path d="M-25 -34 L-21 -42 H23 L27 -33 29 35 Q0 43 -29 35Z" fill="#e6d4ac" stroke="#9c8a65" strokeWidth="1.8"/>
    <path d="M-25 -34 H27 M-23 28 Q0 33 26 28" stroke="#b09b72" fill="none"/>
    <rect x="-23" y="-20" width="47" height="37" rx="3" fill="#faf4df"/>
    <text y="4" textAnchor="middle" className="solution-small">SALT</text>
  </g>;
}

function EggExperiment() {
  const [doses,setDoses]=useState(0),[bag,setBag]=useState(home),[pouring,setPouring]=useState(false),[held,setHeld]=useState(false);
  const y=useEase(eggHeight(1+doses*.04),1900),floating=doses>=2&&y<190;
  useDiscovery('egg',floating);
  useEffect(()=>{
    if(!pouring)return;const timer=setTimeout(()=>{setPouring(false);setBag(home);},950);return ()=>clearTimeout(timer);
  },[pouring]);
  function drop(p,cancelled) {
    setHeld(false);
    if(!cancelled&&doses<4&&p.x>220&&p.x<449&&p.y>66&&p.y<197) {
      setBag({x:315,y:112});setPouring(true);setDoses(v=>v+1);
      playFeedback(true);
    } else setBag(home);
  }
  return <svg className="solution-art" viewBox="0 0 560 390" role="group" aria-label="The same raw egg sinks in fresh water. Drag the salt packet over the glass to add and dissolve salt. As the surrounding solution becomes denser, the unchanged egg floats. The salt portions are qualitative.">
    <text x="280" y="35" textAnchor="middle" className="solution-small">The egg stays the same.</text>
    <Beaker x={200} y={80} width={250} height={235} fill={.75}>
      <g transform={`translate(125 ${y-80})`}>
        <path d="M0 -37 C-17 -37 -25 -7 -25 7 C-25 27 -14 40 0 40 C14 40 25 27 25 7 C25 -7 17 -37 0 -37Z" fill="#f2e6c8" stroke="#b4a37f" strokeWidth="1.7"/>
        <path d="M-9 -20 Q-18 -5 -17 9" fill="none" stroke="#fff8e6" strokeWidth="4" strokeLinecap="round"/>
      </g>
      <path d="M0 59 H250 V235 H0Z" fill="#70b3c5" opacity=".1"/>
    </Beaker>
    {held&&<rect x="270" y="83" width="114" height="74" rx="18" stroke="#91ac9a" strokeDasharray="5 4" fill="none"/>}
    {pouring?<g transform={`translate(${bag.x} ${bag.y})`}><SaltBag tilt={55}/></g>:<Moveable label="Add salt to the egg water" description="Drag the packet over the water and release. Arrow keys move it; Enter pours." position={bag} onChange={setBag} onPickUp={()=>setHeld(true)} onDrop={drop}
      bounds={{left:46,right:489,top:68,bottom:250}}><SaltBag/><rect x="-34" y="-45" width="68" height="92" fill="transparent"/></Moveable>}
    {pouring&&<g className="solution-salt-stream"><path d="M354 122 Q350 144 350 178" fill="none" stroke="#fff9e9" strokeWidth="4" strokeDasharray="2 8"/><path d="M348 134 Q341 156 344 186" fill="none" stroke="#e5d9b7" strokeWidth="2" strokeDasharray="2 9"/></g>}
    <text x="91" y="237" textAnchor="middle" className="solution-small">{doses<4?'Drag salt over':'Enough salt'}</text><text x="91" y="255" textAnchor="middle" className="solution-small">{doses<4?'the water ↗':'added'}</text>
    <Tap label="Reset egg experiment" x={91} y={322} onClick={()=>{setDoses(0);setPouring(false);setBag(home);}}>
      <rect x="-45" y="-20" width="90" height="40" rx="20" fill="#e9eddb" stroke="#91ab97"/><text y="5" textAnchor="middle" className="solution-small">↻ Reset</text>
    </Tap>
    <text x="325" y="350" textAnchor="middle" className="solution-label" role="status">{floating?'Denser salt water · egg floats':doses===0?'Fresh water · egg sinks':doses===1?'Some salt dissolved · egg still sinks':'Salt water becomes denser'}</text>
    <g transform="translate(63 281)">{[0,1,2,3].map(i=><circle key={i} cx={i*18} r="4" fill={i<doses?'#b89055':'#d7dac6'}/>)}</g>
  </svg>;
}

export default function FloatingEgg() {
  return <Scene source="Sections 9.4–9.5 · pp. 140–141; investigate on p. 148" title="Can the same egg float?"><EggExperiment/></Scene>;
}
