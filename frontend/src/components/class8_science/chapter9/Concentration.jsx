import React, { useEffect, useState } from 'react';
import { GuidedScene as Scene, playFeedback, useDiscovery } from './Discovery.jsx';
import { Beaker, DotField, Moveable, Tap, useEase } from './SolutionTools.jsx';

const homes={salt:{x:278,y:125},water:{x:278,y:251}};
function Tool({kind}){
  return kind==='salt'?<g><path d="M-20 -28 H20 L24 27 Q0 33 -24 27Z" fill="#e8d6af" stroke="#9e8962" strokeWidth="1.7"/><text y="3" textAnchor="middle" className="solution-small">Salt</text><text y="47" textAnchor="middle" className="solution-small">1 g</text></g>:<g><path d="M-24 -29 H19 L27 -20 V28 H-24Z" fill="#d0e5e2" stroke="#7b9f98" strokeWidth="2"/><path d="M27 -18 Q55 -20 47 11 Q40 26 27 18" fill="none" stroke="#7b9f98" strokeWidth="5"/><path d="M-21 -3 H24 V25 H-21Z" fill="#95c3cf"/><text y="48" textAnchor="middle" className="solution-small">25 mL</text></g>;
}
export default function Concentration(){
  const [stage,setStage]=useState(0),[b,setB]=useState({salt:2,water:50}),[positions,setPositions]=useState(homes),[pour,setPour]=useState(null),[held,setHeld]=useState(false);
  const a={salt:stage?4:2,water:100},equal=a.salt*b.water===b.salt*a.water,won=equal&&!pour;
  const fill=useEase(b.water/200*.86,650);
  useDiscovery('concentration',stage===1&&won);
  useEffect(()=>{if(!pour)return;const timer=setTimeout(()=>{setPour(null);setPositions(homes);},750);return()=>clearTimeout(timer);},[pour]);
  function reset(next=stage){setStage(next);setB({salt:next?1:2,water:next?100:50});setPositions(homes);setPour(null);setHeld(false);}
  function drop(kind,p,cancelled){
    setHeld(false);
    const home=homes[kind],atHome=Math.hypot(p.x-home.x,p.y-home.y)<8;
    if(!cancelled&&!pour&&!won&&(atHome||(p.x>344&&p.x<534&&p.y>84&&p.y<317))){
      setB(v=>({...v,[kind]:Math.min(kind==='salt'?8:200,v[kind]+(kind==='salt'?1:25))}));
      setPour(kind);playFeedback(true);
    }
    setPositions(homes);
  }
  return <Scene source="Section 9.2 · p. 137" title="Make B as concentrated as A" prompt={won?(stage?'Both challenges solved. Different amounts can have the same concentration.':'Matched! Try the next mixture.'):stage?'Challenge 2: adjust B with salt or water to match A.':'Challenge 1: drag salt or water into B. Watch the close-ups.'}>
    <svg className="solution-art" viewBox="0 0 560 450" role="group" aria-label={`Challenge ${stage+1} of 2. A has ${a.salt} grams of salt in 100 millilitres of water. B has ${b.salt} grams in ${b.water} millilitres. Drag salt or the water jug into B. Enter on a tool adds one portion. Equal-size close-ups compare concentration.`}>
      <text x="280" y="31" textAnchor="middle" className="solution-small">Challenge {stage+1}/2 · equal-size close-ups</text>
      {[a,b].map((v,i)=>{const x=i?353:34,waterFill=i?fill:v.water/200*.86,sampleY=88+230*(1-waterFill)+Math.min(28,230*waterFill/2);
        return <g key={i}>
          <Beaker x={x} y={88} width={174} height={230} fill={waterFill}/>
          <path d={`M${x+73} ${sampleY} L${x+123} 149`} stroke="#88a59a" fill="none" strokeDasharray="4 3"/>
          <circle cx={x+73} cy={sampleY} r="7" fill="none" stroke="#88a59a"/>
          <g transform={`translate(${x+124} 141)`}><circle r="43" fill="#d5e9e8" stroke="#83a09b" strokeWidth="2"/><DotField count={v.salt/v.water*160} radius={33}/></g>
          <text x={x+87} y="350" textAnchor="middle" className="solution-label">{i?'B':'A'} · {v.salt} g / {v.water} mL</text>
        </g>;
      })}
      {held&&<rect x="365" y="99" width="150" height="211" rx="15" fill="none" stroke="#659780" strokeWidth="2" strokeDasharray="5 4" pointerEvents="none"/>}
      {Object.keys(homes).map(kind=>pour?<g key={kind} transform={`translate(${homes[kind].x} ${homes[kind].y})`} opacity=".5"><Tool kind={kind}/></g>:<Moveable key={kind} label={kind==='salt'?'Add 1 gram of salt to B':'Pour 25 millilitres of water into B'} position={positions[kind]} onChange={p=>setPositions(v=>({...v,[kind]:p}))} onPickUp={()=>setHeld(true)} onDrop={(p,c)=>drop(kind,p,c)} bounds={{left:30,right:510,top:80,bottom:300}}><Tool kind={kind}/><rect x="-30" y="-37" width="68" height="78" fill="transparent"/></Moveable>)}
      {pour&&<path key={`${pour}-${b.water}-${b.salt}`} d="M439 190 V268" className="solution-salt-stream" stroke={pour==='water'?'#69aabb':'#fff9e4'} strokeWidth={pour==='water'?5:3} strokeDasharray={pour==='water'?'7 4':'2 8'}/>}
      <text x="280" y="388" textAnchor="middle" className="solution-label" role="status">{won?'✓ Same concentration':b.water===200?'Jug full? Reset to try another route.':'Compare the gold dots in the same-size samples.'}</text>
      <Tap label="Reset concentration challenge" x={81} y={423} onClick={()=>reset()}><rect x="-49" y="-17" width="98" height="34" rx="17" fill="#e9eddb" stroke="#91ab97"/><text y="4" textAnchor="middle" className="solution-small">↻ Try again</text></Tap>
      {won&&stage===0&&<Tap label="Next concentration challenge" x={424} y={423} onClick={()=>reset(1)}><rect x="-82" y="-17" width="164" height="34" rx="17" fill="#467b68"/><text y="4" textAnchor="middle" className="solution-on-dark">Next challenge →</text></Tap>}
    </svg>
  </Scene>;
}
