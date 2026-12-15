import React, { useId, useState } from 'react';
import { Scene } from './LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const specimens = [
  {name:'Bread mould',group:'Fungi',x:147,y:77,clue:'Round spore cases sit at the tips of upright threads. Look below them for branching fungal filaments.'},
  {name:'Brush-like mould',group:'Fungi',x:427,y:80,clue:'Follow a stalk upwards. Its branches end in tiny chains of spores that look like a brush.'},
  {name:'Green algae',group:'Algae',x:141,y:243,clue:'These round cells look green because they contain chlorophyll, which helps them use light to make food.'},
  {name:'Bacterial shapes',group:'Bacteria',x:425,y:245,clue:'Different bacteria have different shapes. Look for spheres, rods, commas and spirals in this enlarged group.'},
];

function BreadMould() {
  return <g stroke="#8a7858" fill="none" strokeLinecap="round">
    <path d="M-54 29 Q-16 15 12 27 T60 24 M-19 21 l-12 17 m7 -11 -18 4 M6 25 l2 14 m2 -10 16 6 M-1 21 l-7 -8" strokeWidth="2"/>
    {[[-27,-15],[-5,-39],[22,-24]].map(([x,y])=><g key={x}>
      <path d={`M-3 24 Q${x+8} 4 ${x} ${y}`} strokeWidth="2.6"/>
      <circle cx={x} cy={y} r="9.5" fill="#b19461" stroke="#7b6948"/>
      {[[-4,-3],[1,-5],[4,-1],[-1,3],[3,4]].map(([a,b])=><circle key={a} cx={x+a} cy={y+b} r="1.3" fill="#66583e" stroke="none"/>)}
    </g>)}
  </g>;
}

function BrushMould() {
  return <g fill="none" stroke="#638a79" strokeLinecap="round">
    <path d="M-46 31 Q-15 20 17 27 L44 30 M-8 24 q-7 7 -25 10 M4 25 l19 10" strokeWidth="2"/>
    {[-21,14].map((x,i)=><g key={x} transform={`translate(${x} ${i*5}) rotate(${i?12:-10})`}>
      <path d="M-4 22 Q5 7 0 -10 M0 -9 L-10 -24 M0 -10 L0 -28 M0 -10 L10 -23" strokeWidth="2.8"/>
      {[-10,0,10].map(t=>[-1,1].map(k=><g key={t+'/'+k}>
        <path d={`M${t} ${t===0?-28:-24} l${k*5} -7`} strokeWidth="2"/>
        {[0,1,2].map(n=><circle key={n} cx={t+k*(5+n*.7)} cy={(t===0?-36:-32)-n*3.4} r="2" fill="#88ab90"/>)}
      </g>))}
    </g>)}
  </g>;
}

function Algae() {
  const cells=[[-33,-14,10],[-10,-26,9],[11,-15,12],[36,-13,8],[-46,7,8],[-22,9,12],[1,5,8],[25,11,12],[-6,27,9],[45,6,7]];
  return <g>{cells.map(([x,y,r])=><g key={x} transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#dce8a8" stroke="#73975e" strokeWidth="1.5"/>
    <path d={`M${-.65*r} 0 q0 ${r} ${1.28*r} 0`} stroke="#97b565" strokeWidth="3.7" fill="none"/>
    <circle cx="1" cy="-2" r="2.5" fill="#789960"/>
  </g>)}</g>;
}

function Bacteria() {
  return <g stroke="#895d78" fill="#d8a2b7" strokeWidth="1.6">
    {[[-43,-13],[-36,-18],[-33,-9],[-41,-6]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4.4"/>)}
    {[-20,1,18].map((x,i)=><rect key={x} x={x} y={-22+i*5} width="7" height="17" rx="3.5" transform={`rotate(${i*19-26} ${x} -12)`}/>)}
    <g strokeLinecap="round" fill="none"><path d="M-34 14 q-13 7 -3 13 M-17 9 q13 7 2 14" strokeWidth="4.5"/>
      <path d="M10 16 q4 -9 8 0 t8 0 t8 0 M23 28 q4 -8 8 0 t8 0" strokeWidth="3"/>
    </g>
  </g>;
}

const drawings=[BreadMould,BrushMould,Algae,Bacteria];

export default function SoilSuspension() {
  const [picked,setPicked]=useState(null);
  const arrow=useId();
  useObservation('soil', picked === 1,
    'Find the soil specimen shaped like a brush.',
    'The brush-shaped branching structure belongs to a mould.');
  return <Scene source="Activities 2.5 and 2.6 · Table 2.2 · pp. 15–17" title="What can you spot in soil suspension?"
    note={picked===null?undefined:specimens[picked].clue}>
    <svg className="living-art" viewBox="0 0 580 350" aria-label="Four selectable soil-suspension examples, enlarged at different scales">
      <defs><marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="#526c58"/></marker></defs>
      <rect width="580" height="350" fill="#f2eddf"/>
      {Array.from({length:64},(_,i)=><ellipse key={i} cx={(i*i+79*i+24)%580} cy={(i*67+21)%350} rx={1+i%3} ry={1+i%2} fill="#c1ad88" opacity=".46"/>)}
      {specimens.map(({name,group,x,y},i)=>{
        const Drawing=drawings[i];
        return <g key={name} transform={`translate(${x} ${y})`}>
          <g role="button" tabIndex="0" className="living-specimen" aria-pressed={picked===i}
            aria-label={picked===i?`${name}, ${group}`:`Inspect soil specimen ${i+1}`} onClick={()=>setPicked(i)}
            onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setPicked(i);}}}>
            <ellipse rx="72" ry="53" fill="transparent" stroke={picked===i?'#7e997f':'none'} strokeDasharray="3 5"/>
            <Drawing/>
          </g>
          {picked===i && <g className="living-pond-tag" pointerEvents="none">
            <path d="M30 55 L24 46 L14 35" stroke="#526c58" fill="none" strokeWidth="1.8" markerEnd={`url(#${arrow})`}/>
            <rect x="-72" y="55" width="144" height="44" rx="7" fill="#fffdf2" stroke="#a2b39a"/>
            <text y="73" textAnchor="middle">{name}</text><text y="91" className="living-small" textAnchor="middle">{group}</text>
          </g>}
        </g>;
      })}
    </svg>
  </Scene>;
}
