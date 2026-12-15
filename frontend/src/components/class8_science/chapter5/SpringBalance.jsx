import React, { useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { Draggable, useReturn } from './ForceTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const items=[{name:'School bag',mass:1,x:83,y:132},{name:'Pencil box',mass:.5,x:85,y:261}];
function Item({ index }) {
  return index===0?<g>
    <rect x="-26" y="-24" width="52" height="54" rx="11" fill="#91b5a2" stroke="#557c69" strokeWidth="2"/>
    <path d="M-11 -24 v-8 q11 -12 22 0 v8 M-23 3 h46 v20 h-46Z" fill="none" stroke="#557c69" strokeWidth="2"/>
    <text x="0" y="13" textAnchor="middle" className="force-small">1 kg</text>
  </g>:<g>
    <rect x="-35" y="-12" width="70" height="32" rx="7" fill="#d3b187" stroke="#9c7a51" strokeWidth="2"/>
    <path d="M-32 -2 H32" stroke="#9c7a51"/>
    <text x="0" y="13" textAnchor="middle" className="force-small">500 g</text>
  </g>;
}

export default function SpringBalance() {
  const [moon,setMoon]=useState(false),[chosen,setChosen]=useState(null),[positions,setPositions]=useState(items.map(({x,y})=>({x,y})));
  const weight=chosen===null?0:items[chosen].mass*(moon?1.6:10);
  const reading=Math.max(0,Math.min(10,useReturn(weight))), needle=85+reading*14;
  useObservation('weight', moon && chosen !== null,
    'Hang an object and take its reading on the Moon.',
    'The same object weighs less on the Moon.');
  const spring=Array.from({length:25},(_,i)=>`${i%2?292:268},${72+(needle-72)*i/24}`).join(' ');
  function resetItem(index) {setPositions(old=>old.map((p,i)=>i===index?{x:items[i].x,y:items[i].y}:p));}
  return <Scene source="Activities 5.9–5.12 · pp. 73–75" title="Hang an object on the spring balance">
    <svg className="force-art force-interactive" viewBox="0 0 560 365" role="group" aria-label={'A spring balance marked in newtons. Drag a bag or pencil box onto the hook. '+(moon?'On the Moon, mass stays the same but weight is less.':'On Earth.')}>
      <text x="100" y="35" textAnchor="middle" className="force-small">Drag to the hook →</text>
      <path d="M240 47 H322 M280 47 V66" stroke="#8e907e" strokeWidth="7" strokeLinecap="round"/>
      <rect x="318" y="64" width="43" height="176" rx="5" fill="#e4e9db" stroke="#7e9b8b" strokeWidth="2"/>
      <polyline points={spring} stroke="#6f8c82" fill="none" strokeWidth="2"/>
      {Array.from({length:51},(_,i)=>{
        const y=85+i*2.8;
        return <g key={i}><path d={`M${i%5?330:325} ${y} H338`} stroke="#719187"/>
          {i%5===0&&<text x="344" y={y+4} className="force-small">{i/5}</text>}</g>;
      })}
      <text x="344" y="77" className="force-small">N</text>
      <path d={`M280 ${needle} H322 l-7 -4 m7 4 -7 4 M280 ${needle} v23 q18 0 9 12 q-9 7 -15 -1`} fill="none" stroke="#47776c" strokeWidth="2.5"/>
      {chosen===null?<g fill="none" stroke="#7e9b8b" strokeDasharray="4 4"><circle cx="280" cy="122" r="25"/></g>:
        <g transform={`translate(280 ${needle+56})`}><Item index={chosen}/></g>}
      {items.map((item,index)=>chosen!==index&&<Draggable key={item.name} label={'Drag '+item.name} position={positions[index]}
        onChange={next=>setPositions(old=>old.map((p,i)=>i===index?next:p))}
        onDrop={(p,cancelled)=>{
          if(!cancelled&&Math.hypot(p.x-280,p.y-(needle+30))<67) {setChosen(index);if(chosen!==null)resetItem(chosen);}
          resetItem(index);
        }}><Item index={index}/></Draggable>)}
      <text x="446" y="132" textAnchor="middle" className="force-strong">{weight.toFixed(1)} N</text>
      <text x="446" y="157" textAnchor="middle" className="force-small">{chosen===null?'No load':`Mass · ${items[chosen].mass} kg`}</text>
      <text x="446" y="199" textAnchor="middle" className="force-small">Small division</text>
      <text x="446" y="220" textAnchor="middle" className="force-small">0.2 N</text>
      {moon&&chosen!==null&&<text x="280" y="346" textAnchor="middle" className="force-small">Same mass · less weight on the Moon</text>}
    </svg>
    <div className="force-controls" role="group" aria-label="Location">
      <button type="button" aria-pressed={!moon} onClick={()=>setMoon(false)}>Earth</button>
      <button type="button" aria-pressed={moon} onClick={()=>setMoon(true)}>Moon</button>
      <button type="button" onClick={()=>{if(chosen!==null)resetItem(chosen);setChosen(null);}}>Remove object</button>
    </div>
  </Scene>;
}
