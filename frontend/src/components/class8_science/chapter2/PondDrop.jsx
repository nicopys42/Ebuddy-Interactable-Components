import React, { useId, useState } from 'react';
import { Scene } from './LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const specimens = [
  { name:'Amoeba', x:180, y:102, clue:'Its outline changes as it extends a temporary “foot” and flows into it. One cell does all this.' },
  { name:'Paramecium', x:381, y:111, clue:'Tiny hairs called cilia beat around the slipper-shaped cell and propel it through the water.' },
  { name:'Single-celled green alga', x:292, y:193, clue:'The green pigment helps it use sunlight to make food. This example swims using two thin flagella.' },
];

function Organism({ index }) {
  if (index===0) return <g>
    <path className="living-amoeba" d="M-27 -8 Q-49 -28 -27 -27 Q-10 -24 -3 -35 Q8 -50 13 -30 Q16 -18 30 -18 Q51 -16 34 -3 Q17 4 26 16 Q37 34 16 25 Q4 18 -9 28 Q-28 42 -24 21 Q-17 9 -34 9 Q-48 6 -27 -8Z" fill="#c5c3a2" stroke="#657c64" strokeWidth="2.5"/>
    <path d="M-29 -21 Q-9 -18 0 -29 M18 -13 Q39 -20 32 -12 M-20 17 Q-26 32 -18 25" fill="none" stroke="#e4e1be" strokeWidth="3"/>
    <ellipse cx="-2" cy="-2" rx="8" ry="7" fill="#7d7d83"/><circle cx="-3" cy="-3" r="2.6" fill="#595f70"/>
    <circle cx="15" cy="8" r="5" fill="#ebdfb7" stroke="#a49672"/><circle cx="-13" cy="12" r="4" fill="#dce9d7" stroke="#91a38c"/>
    {[[-20,-13],[9,-10],[4,12],[-15,0],[20,-7],[-6,19],[6,-17]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.6" fill="#9d9c7d"/>)}
  </g>;
  if (index===1) return <g transform="rotate(-24)">
    {Array.from({length:28},(_,i)=>{
      const angle=i*Math.PI/14, x=42*Math.cos(angle), y=21*Math.sin(angle);
      return <path key={i} d={`M${x} ${y} l${6*Math.cos(angle)-2} ${6*Math.sin(angle)+1}`} stroke="#72999a" strokeWidth="1.6"/>;
    })}
    <path d="M-43 -4 Q-40 -21 -13 -21 Q13 -23 34 -12 Q51 1 33 14 Q14 27 -12 19 Q-36 15 -43 -4Z" fill="#b2d8d4" stroke="#57848b" strokeWidth="2.5"/>
    <path d="M-9 16 Q0 12 13 0 Q20 -3 21 1" fill="none" stroke="#729da1" strokeWidth="3"/><ellipse cx="-9" cy="-3" rx="10" ry="5" fill="#73929d"/><circle cx="24" cy="4" r="3" fill="#e3efe3"/>
    {[-28,26].map(x=><g key={x} transform={`translate(${x} -4)`} stroke="#729d9a">
      <path d="M-6 0 H6 M0 -6 V6 M-4 -4 L4 4 M-4 4 L4 -4"/><circle r="2.6" fill="#eaf1d8"/></g>)}
    <circle cx="1" cy="1" r="2.1" fill="#6d8297"/><circle cx="5" cy="-9" r="3" fill="#e4edd4"/>
  </g>;
  return <g transform="rotate(24)">
    <path d="M0 -17 Q-22 -30 -7 -46 M3 -17 Q17 -34 9 -44" fill="none" stroke="#709b70" strokeWidth="2"/>
    <ellipse rx="17" ry="22" fill="#b8cf88" stroke="#608459" strokeWidth="2.5"/>
    <path d="M-10 -8 Q-18 17 0 17 Q17 15 11 -7 Q6 8 0 9 Q-6 6 -10 -8Z" fill="#799b5f"/>
    <path d="M-11 0 Q-11 12 -4 14 M6 11 Q11 8 12 0" fill="none" stroke="#a6bf70" strokeWidth="2"/>
    <circle r="4.5" fill="#6f886c"/><circle cx="-1" cy="-1" r="1.6" fill="#556b5b"/><circle cx="9" cy="-10" r="2.6" fill="#b67453"/>
    <circle cx="-5" cy="-12" r="2.3" fill="#e0eabd"/>
  </g>;
}

export default function PondDrop() {
  const [paused, setPaused] = useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [picked, setPicked] = useState(null);
  const id = useId();
  function inspect(i) {setPicked(i); setPaused(true);}
  useObservation('pond', picked === 1,
    'Find the swimmer with a fringe of tiny hairs.',
    'Paramecium swims using tiny hairs called cilia.');
  return <Scene source="Activities 2.4 and 2.6 · Table 2.1 · pp. 15–16" title="Who is moving in the pond drop?"
    note={picked===null ? undefined : specimens[picked].clue}>
    <svg className="living-art living-pond" viewBox="0 0 580 300" aria-label="Illustrated pond water with three selectable organisms">
      <defs><radialGradient id={id}><stop stopColor="#f3f4d9"/><stop offset="1" stopColor="#d4e9d9"/></radialGradient>
        <marker id={id+'arrow'} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="#365e50"/></marker>
      </defs>
      <rect width="580" height="300" fill={`url(#${id})`}/>
      <g fill="#b8c8a5" opacity=".65">{Array.from({length:36},(_,i)=><circle key={i} cx={(i*79+i*i*7)%580} cy={(i*53+29)%276} r={1+i%3}/>)}</g>
      <path d="M-10 204 Q32 175 49 199 T120 201 M475 275 Q457 233 482 217 T525 174" fill="none" stroke="#a9c6ab" strokeWidth="5" opacity=".55"/>
      {specimens.map(({name,x,y},i)=><g key={name} transform={`translate(${x} ${y})`}>
        <g className={`living-swimmer swimmer-${i}`} style={{animationPlayState:paused?'paused':'running'}}>
          <g role="button" tabIndex="0" aria-pressed={picked===i} aria-label={picked===i ? name + (i<2 ? ', protozoan' : ', alga') : `Examine organism ${i+1}`} className="living-specimen"
            onClick={()=>inspect(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(i);}}}>
            <title>{`Examine organism ${i+1}`}</title>
            <ellipse rx="55" ry="48" fill="transparent" stroke={picked===i?'#709880':'none'} strokeDasharray="3 5"/>
            <Organism index={i}/>
          </g>
          {picked===i && <g className="living-pond-tag" pointerEvents="none" transform={i===2?'translate(104 30)':'translate(0 -70)'}>
            <path d={i===2?'M-58 0 L-71 -5 L-85 -19':'M0 20 L0 27 L-7 37'} fill="none" stroke="#365e50" strokeWidth="2" markerEnd={`url(#${id}arrow)`}/>
            <rect x="-59" y="-22" width="118" height="43" rx="7" fill="#fcfbef" stroke="#91aa96"/>
            <text y="-3" textAnchor="middle">{i===2?'Green alga':name}</text>
            <text className="living-small" y="14" textAnchor="middle">{i===2?'Unicellular alga':'Protozoa'}</text>
          </g>}
        </g>
      </g>)}
    </svg>
    <div className="living-zoom"><button type="button" onClick={()=>setPaused(!paused)}>{paused?'Resume motion':'Pause motion'}</button></div>
  </Scene>;
}
