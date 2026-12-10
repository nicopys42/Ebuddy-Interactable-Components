import React, { useState } from 'react';
import { Choices, Playback, Scene, useTimeline } from './LabControls.jsx';

function Leaf({ x, y, angle, scale }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <path d="M-22 3 Q-12 -22 22 -4 Q10 18 -22 3Z" fill="#a9a660" stroke="#777847" strokeWidth="2"/>
    <path d="M-24 5 L17 -3 M-7 1 l1 -7 M3 0 l6 5" fill="none" stroke="#687045" strokeWidth="1.7"/>
  </g>;
}

export function Compost() {
  const time = useTimeline(8000);
  const p = time.progress;
  const day = Math.round(p*21);
  const remains = 1 - .86*p;
  const note = day<5 ? 'Under the soil, fungi and bacteria begin breaking down the plant material.' :
    day<15 ? 'The scraps soften and break into smaller pieces. Decomposers return nutrients to the soil.' :
    'Much of the plant waste has become dark organic matter. Nutrients released into the soil can be taken up by roots.';
  return <Scene source="Activity 2.7 · pp. 18–19" title="Where did the buried peels go?"
    prompt="Look through a cutaway garden bed. Slide through three weeks and follow the plant scraps under the soil."
    note={note}>
    <svg className="living-art" viewBox="0 0 580 256" role="img" aria-label={`Illustrated garden on day ${day}. ${note}`}>
      <rect width="580" height="256" fill="#e4eee2"/>
      <path d="M0 85 Q83 76 168 87 T356 85 T580 85 V256 H0Z" fill="#79604b"/>
      <path d="M0 94 Q84 85 169 96 T356 94 T580 94 V256 H0Z" fill="#836951"/>
      <path d="M0 195 Q98 183 168 194 T400 202 T580 190 V256 H0Z" fill="#765c46"/>
      {Array.from({length:61},(_,i)=><ellipse key={i} cx={(i*91+i*i*7)%580} cy={99+(i*41)%154} rx={1+i%4} ry={1+i%2} fill={i%2?'#5d4d41':'#ad9170'} opacity=".8"/>)}
      <g transform="translate(457 85)">
        <path d="M0 0 Q2 -24 -5 -38 Q-11 -50 -4 -65" fill="none" stroke="#447950" strokeWidth="4" />
        <path d="M-2 -29 Q-38 -23 -42 -51 Q-12 -56 -2 -29Z" fill="#769758"/><path d="M-4 -43 Q1 -68 31 -67 Q30 -46 -4 -43Z" fill="#557f52"/>
        <g fill="none" stroke="#d6b791" strokeWidth="2.2" strokeLinecap="round"><path d="M0 0 q-9 29 -2 49 t-9 44 M-1 20 q-17 4 -22 25 l-16 9 M-3 38 q17 6 23 25 M-2 59 q-15 7 -21 22 M-20 41 l-9 -3"/></g>
      </g>
      <g opacity={1-.78*p}>
        <Leaf x={164} y={139+18*p} angle={-23} scale={1.1*remains}/><Leaf x={270} y={159+12*p} angle={18} scale={1.3*remains}/>
        <g transform={`translate(208 ${158+12*p}) rotate(-15) scale(${remains})`}>
          <path d="M-37 -10 Q-24 35 11 21 Q38 9 33 -16 Q22 3 0 6 Q-18 8 -37 -10Z" fill="#e69a4f" stroke="#ac6e38" strokeWidth="2"/>
          <path d="M-32 -5 Q-6 21 18 4" stroke="#f3ca88" strokeWidth="4" fill="none"/>
        </g>
      </g>
      <g opacity={Math.min(1,p*1.6)}>{Array.from({length:42},(_,i)=><ellipse key={i}
        cx={139+((i*47)%167)} cy={140+((i*19)%46)} rx={2+i%4} ry={1.5+i%3} fill={i%3?'#503e33':'#b08a56'}/>)}</g>
      {p>.38 && <g opacity={Math.min(1,(p-.38)*3)}><path d="M298 166 Q343 143 409 138" fill="none" stroke="#ecce84" strokeWidth="2" strokeDasharray="4 6"/>
        <path d="M401 134 l9 4 -7 6" fill="none" stroke="#ecce84" strokeWidth="2"/>
        <text x="354" y="186" textAnchor="middle" fill="#ffefd0">Nutrients</text></g>}
    </svg>
    <Playback timeline={time} label="Illustrated time" valueText={`Day ${day}`} playLabel="Watch changes"/>
  </Scene>;
}

// Horizontal position, depth within the dough, and relative size of each gas pocket.
const pockets = [
  [-28,.16,.63], [4,.12,.72], [36,.19,.48], [-52,.32,.54], [-8,.34,1], [25,.39,.7], [54,.43,.5],
  [-58,.55,.78], [-32,.53,.48], [4,.62,.67], [40,.65,.91], [-37,.77,.81], [-10,.83,.5], [17,.81,.59],
];

function Bowl({ x, label, yeast, progress }) {
  const rise=yeast ? progress : 0;
  const top=147-77*rise;
  const dough=`M-83 155 Q-69 ${top-14} -29 ${top-9} Q1 ${top-16} 32 ${top-9} Q72 ${top-6} 83 155 Q74 192 51 200 Q0 208 -51 200 Q-73 190 -83 155Z`;
  return <g transform={`translate(${x} 0)`}>
    <ellipse cy="209" rx="81" ry="6" fill="#c9cec0"/>
    <path d="M-97 119 Q-91 174 -65 199 Q-50 215 0 214 Q50 215 65 199 Q91 174 97 119Z" fill="#dce9e2" stroke="#8eada9" strokeWidth="3"/>
    <path d={dough} fill="#eac28a" stroke="#b48a53" strokeWidth="2.2"/>
    {pockets.map(([cx,depth,size])=><ellipse key={cx} cx={cx} cy={top+depth*(199-top)}
      rx={1.4+size*rise*9} ry={.9+size*rise*7} fill="#bd915d" opacity={.35+rise*.65}/>)}
    <path d="M-97 120 Q-83 199 -53 207 Q-20 219 41 211 Q86 207 97 120" fill="none" stroke="#779c9a" strokeWidth="4"/>
    <path d="M-98 120 h15 M83 120 h15" stroke="#779c9a" strokeWidth="5" strokeLinecap="round"/>
    <text y="243" textAnchor="middle">{label}{yeast?' · yeast':''}</text>
  </g>;
}

export function Dough() {
  const [bowl, setBowl] = useState('Bowl A');
  const time = useTimeline(7000);
  const minutes = Math.round(time.progress*300);
  const clock=`${Math.floor(minutes/60)} h ${minutes%60} min`;
  return <Scene source="Activity 2.8 · pp. 20–21" title="What lifts the dough?"
    prompt="Choose the bowl that gets yeast. Move time forward and compare the two cutaways."
    note={time.progress===0 ? 'Both bowls start with the same dough and stay equally warm. Only the selected bowl gets yeast.' :
      `In ${bowl}, yeast uses sugar and releases carbon dioxide. Gas pockets expand inside the dough and lift it.`}>
    <div className="living-choice-line"><span>Add yeast to</span>
      <Choices label="Bowl with yeast" items={['Bowl A','Bowl B']} value={bowl} onChange={value=>{if(bowl!==value){time.seek(0);setBowl(value);}}}/></div>
    <svg className="living-art" viewBox="0 0 580 260" role="img" aria-label={`${bowl} has yeast. Elapsed time ${clock}. ${time.progress>0?'The dough with yeast is rising.':'Both bowls start at the same height.'}`}>
      <rect x="0" y="203" width="580" height="57" fill="#e3e4d6"/>
      <path d="M37 134 H543" stroke="#899a83" strokeDasharray="4 5" />
      <text x="290" y="125" textAnchor="middle" className="living-small">Start level</text>
      <Bowl x={150} label="Bowl A" yeast={bowl==='Bowl A'} progress={time.progress}/>
      <Bowl x={429} label="Bowl B" yeast={bowl==='Bowl B'} progress={time.progress}/>
    </svg>
    <Playback timeline={time} label="Elapsed time" valueText={clock} playLabel="Watch dough rise"/>
  </Scene>;
}
