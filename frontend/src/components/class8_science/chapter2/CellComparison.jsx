import React, { useState } from 'react';
import { Choices, Scene } from './LabControls.jsx';

const parts = [
  { name:'Cell wall', y:52, plant:[377,52] },
  { name:'Cell membrane', y:83, animal:[190,83], plant:[385,80] },
  { name:'Nucleus', y:113, animal:[135,113], plant:[407,102] },
  { name:'Chloroplast', y:143, plant:[401,143] },
  { name:'Cytoplasm', y:173, animal:[170,169], plant:[393,175] },
  { name:'Vacuole', y:203, animal:[142,200], plant:[433,194] },
  { name:'Mitochondrion', y:234, animal:[168,219], plant:[409,227] },
];

function Nucleus({x,y}) {
  return <g transform={`translate(${x} ${y}) rotate(-16)`}><ellipse rx="18" ry="22" fill="#ac859c" stroke="#77576f" strokeWidth="2"/><circle cx="-4" cy="-4" r="5.5" fill="#805c79"/></g>;
}

function Mitochondrion({x,y,angle}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d="M-10 -3 Q-5 -10 2 -5 Q6 -2 10 -3 Q14 0 9 4 Q1 10 -7 5 Q-12 3 -10 -3Z" fill="#dc967c" stroke="#975e50" strokeWidth="1.5"/>
    <path d="M-7 0 q3 -4 5 1 t5 0 l4 0" fill="none" stroke="#ab6755" strokeWidth="1.4"/>
  </g>;
}

function Chloroplast({x,y,angle}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <ellipse rx="11" ry="6.4" fill="#a3c985" stroke="#587d55" strokeWidth="1.5"/>
    <path d="M-6 -2 v4 M-2 -3 v6 M2 -3 v6 M6 -2 v4" stroke="#618758" strokeWidth="1.4"/>
  </g>;
}

export default function CellComparison() {
  const [view,setView]=useState('All parts');
  const visible=parts.filter(part=>view==='All parts' || (view==='Shared parts' ? part.animal : !part.animal));
  const notes = {
    'All parts': 'Compare the labelled parts in both cells. The leaf cell has a firm wall, chloroplasts and a large central vacuole.',
    'Shared parts': 'Both cells have a membrane, cytoplasm, a nucleus and mitochondria. Compare the small vacuole in the animal cell shown here with the large central vacuole in the leaf cell.',
    'Plant features': 'The cell wall supports the leaf cell. Chloroplasts help it make food using light.',
  };
  return <Scene source="Section 2.1 · Fig. 2.5 · p. 13" title="What do animal and plant cells share?"
    prompt="Follow each label to the two cells. Compare the shared parts, then look at what gives a leaf cell its shape and colour."
    note={notes[view]}>
    <Choices label="Comparison" items={['All parts','Shared parts','Plant features']} value={view} onChange={setView}/>
    <svg className="living-art" viewBox="0 0 600 271" role="img" aria-label={`Animal cell and leaf cell diagrams. Labels shown: ${visible.map(p=>p.name).join(', ')}.`}>
      <text x="134" y="25" textAnchor="middle" fontWeight="650">Animal cell</text>
      <text x="459" y="25" textAnchor="middle" fontWeight="650">Plant cell (leaf)</text>
      <path d="M123 44 C151 42 181 58 191 86 C207 115 231 144 214 181 C207 201 187 234 153 241 C116 251 77 236 63 215 C43 180 64 155 63 126 C64 93 81 55 108 48Z" fill="#c3dcd9" stroke="#537d80" strokeWidth="3"/>
      <Nucleus x={131} y={112}/><ellipse cx="142" cy="200" rx="10" ry="8" fill="#e9f3ed" stroke="#85a7a6" strokeWidth="2"/>
      <Mitochondrion x={168} y={219} angle={-24}/><Mitochondrion x={96} y={165} angle={38}/><Mitochondrion x={158} y={75} angle={14}/>
      <path d="M375 53 Q374 42 389 43 Q439 48 463 42 Q485 39 502 43 L536 44 Q546 44 546 56 L546 228 Q546 242 532 243 H390 Q374 243 375 228Z" fill="#dfc39c" stroke="#996f48" strokeWidth="3.5"/>
      <path d="M384 56 Q385 51 393 52 Q441 56 465 51 Q484 47 504 52 L531 53 Q536 53 537 60 V226 Q537 233 529 234 H393 Q384 234 384 226Z" fill="#c3dcd9" stroke="#537d80" strokeWidth="2.5"/>
      <path d="M430 93 Q436 78 452 79 H493 Q510 80 511 97 L508 201 Q507 216 490 215 H432 Q416 215 418 201 L416 129 Q416 114 430 93Z" fill="#ecedb9" stroke="#b0b780" strokeWidth="2"/>
      <Nucleus x={409} y={94}/>
      {[[399,143,73],[523,123,84],[518,191,66],[461,63,-10],[477,225,4]].map(([x,y,a])=><Chloroplast key={x} x={x} y={y} angle={a}/>)}
      <Mitochondrion x={409} y={227} angle={17}/><Mitochondrion x={511} y={66} angle={32}/>
      {visible.map(({name,y,animal,plant})=><g key={name}>
        {[animal,plant].map((point,i)=>point && <g key={i}>
          <path d={`M${point[0]} ${point[1]} L${i===0?221:376} ${y} H${i===0?241:359}`} fill="none" stroke="#50675b" strokeWidth="1.3"/>
          <circle cx={point[0]} cy={point[1]} r="2.4" fill="#39594a"/>
        </g>)}
        <text x="300" y={y+5} textAnchor="middle">{name}</text>
      </g>)}
    </svg>
  </Scene>;
}
