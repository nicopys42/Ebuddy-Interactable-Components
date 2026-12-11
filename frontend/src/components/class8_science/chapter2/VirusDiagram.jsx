import React, { useId } from 'react';
import { Scene } from './LabControls.jsx';

const tailFibres = [
  'M202 178 Q184 152 175 172 Q158 204 105 217',
  'M205 180 Q186 168 179 187 Q163 222 129 227',
  'M208 181 Q194 178 194 199 Q187 219 165 233',
  'M217 182 Q231 171 237 196 Q246 223 263 229',
  'M220 179 Q239 155 252 180 Q263 212 290 220',
  'M222 178 Q248 151 255 170 Q275 205 318 215',
];

export default function VirusDiagram() {
  const id = useId();
  return <Scene source="Ever heard of … · p. 17" title="What does a bacteriophage look like?"
    prompt="Find the rounded head, narrow tail and leg-like fibres in the textbook’s virus example."
    note="A bacteriophage is a virus that infects bacteria. Viruses are acellular and can make copies of themselves only inside a living host cell.">
    <svg className="living-art" viewBox="0 0 580 252" role="img" aria-label="A bacteriophage with a rounded head, a narrow tail and six leg-like tail fibres">
      <defs>
        <radialGradient id={id+'head'} cx=".32" cy=".29" r=".74"><stop stopColor="#efac86"/><stop offset=".66" stopColor="#cb795e"/><stop offset="1" stopColor="#9f5147"/></radialGradient>
        <linearGradient id={id+'tail'}><stop stopColor="#a85d50"/><stop offset=".45" stopColor="#e9a486"/><stop offset="1" stopColor="#a56052"/></linearGradient>
      </defs>
      <ellipse cx="212" cy="229" rx="115" ry="8" fill="#d8ddd0"/>
      <g strokeLinecap="round" fill="none">
        {tailFibres.map(d=><path key={d} d={d} stroke="#965448" strokeWidth="5"/>)}
        {tailFibres.map(d=><path key={d} d={d} stroke="#df9278" strokeWidth="2"/>)}
      </g>
      <path d="M203 95 H223 V176 Q217 183 203 177Z" fill={`url(#${id}tail)`} stroke="#965448" strokeWidth="2"/>
      {[108,118,128,138,148,158,168].map(y=><path key={y} d={`M203 ${y} q10 5 19 0`} fill="none" stroke="#965448" opacity=".55"/>)}
      <ellipse cx="213" cy="98" rx="14" ry="5" fill="#c57c66" stroke="#965448" strokeWidth="1.6"/>
      <path d="M211 23 C233 23 249 39 249 60 C249 79 235 94 215 96 C195 97 179 84 177 63 C175 43 189 25 211 23Z"
        fill={`url(#${id}head)`} stroke="#965448" strokeWidth="2.4"/>
      <path d="M194 46 Q198 34 212 31" fill="none" stroke="#f4be9a" strokeWidth="3" strokeLinecap="round"/>
      <path d="M177 63 L195 71 L215 96 L232 77 L249 60 M195 71 L201 49 L224 40 L238 54 L232 77" fill="none" stroke="#a65f53" opacity=".6" strokeWidth="1.6"/>
      <g stroke="#50695c" strokeWidth="1.6" fill="#496759">
        <path d="M242 55 L326 49 H347 M222 130 H347 M269 190 L326 201 H347" fill="none"/>
        <circle cx="242" cy="55" r="2.7"/><circle cx="222" cy="130" r="2.7"/><circle cx="269" cy="190" r="2.7"/>
      </g>
      <text x="356" y="54">Head</text><text x="356" y="73" className="living-small">Holds genetic material</text>
      <text x="356" y="135">Tail</text>
      <text x="356" y="206">Tail fibres</text>
    </svg>
  </Scene>;
}
