import React, { useState } from 'react';
import { Choices, Playback, Scene, useTimeline } from './LabControls.jsx';

export function Muscle({ contraction = 0 }) {
  return <g transform={`scale(${1 - .32 * contraction} ${1 + .35 * contraction})`}>
    <path d="M-105 0 C-68 -4 -38 -23 -1 -23 S65 -5 105 0 C63 4 29 22 -1 22 S-71 5 -105 0Z" fill="#dd9d85" stroke="#a5695a" strokeWidth="2"/>
    <path d="M-81 0 Q-9 -30 77 -1 M-65 3 Q1 26 60 4" fill="none" stroke="#c98270" strokeWidth="2"/>
    <ellipse rx="16" ry="6" fill="#98586f"/>
  </g>;
}

function Neuron({ progress }) {
  const trunk = 'M61 91 Q94 100 118 129 Q138 141 155 139 C235 119 265 174 335 145 S424 125 462 143 L515 122';
  const incoming = 'M-6 53 Q23 59 32 72 L51 85';
  const outgoing = 'M526 119 Q542 110 555 92 L588 71';
  const stages = [[incoming,0,.12], [trunk,.18,.81], [outgoing,.87,1]];
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g stroke="#a07766" strokeWidth="5">
      <path d={incoming}/><path d="M28 66 Q43 61 56 64 M23 63 Q29 82 39 93"/>
      <path d={outgoing}/><path d="M543 106 L538 85 M556 92 L571 99 L585 97"/>
    </g>
    <circle cx="51" cy="85" r="4" fill="#a07766"/>
    <g stroke="#538b90" strokeWidth="5"><path d={trunk}/>
      <path d="M123 132 L90 143 57 130 M93 142 L68 161 42 162 M114 120 L102 78 78 63 M102 80 L108 56 M113 154 L92 186 70 192 M94 183 L96 203 M465 144 L497 160 524 157 M495 160 L514 179 M488 133 L509 106"/>
    </g>
    <path d="M106 108 Q127 131 148 124 Q156 131 174 137 Q153 140 147 150 Q135 147 124 169 Q126 152 105 155 Q114 141 93 140 Q116 134 106 108Z" fill="#8bb5ae" stroke="#538b90" strokeWidth="3"/>
    <ellipse cx="131" cy="140" rx="8" ry="7" fill="#586e88"/>
    {[112,149,186,223,260].map(offset=><path key={offset} d={trunk} pathLength="400" stroke="#9ac3ba" strokeWidth="12" strokeDasharray="18 500" strokeDashoffset={-offset} />)}
    <g fill="#56786d"><circle cx="515" cy="122" r="4"/><circle cx="524" cy="157" r="4"/><circle cx="514" cy="179" r="4"/></g>
    {stages.map(([path,start,end])=>progress>start && progress<=end &&
      <path key={start} d={path} pathLength="100" stroke="#cb7721" strokeWidth="7" strokeDasharray="7 110" strokeDashoffset={7-(progress-start)/(end-start)*107}/>)}
    {[[.12,.18,51,85,61,91],[.81,.87,515,122,526,119]].map(([start,end,x,y,toX,toY])=>{
      const t=(progress-start)/(end-start);
      return t>=0 && t<1 && <circle key={start} cx={x+(toX-x)*t} cy={y+(toY-y)*t} r="3" fill="#cb7721"/>;
    })}
  </g>;
}

export function CellJobs() {
  const [type, setType] = useState('Nerve cell');
  const time = useTimeline(3200);
  const nerve = type === 'Nerve cell';
  const contraction = Math.sin(Math.PI * time.progress) ** 2;
  function change(next) { time.seek(0); setType(next); }
  return <Scene source="Section 2.1.1 · pp. 13–14" title="How does a cell’s shape help it do its job?"
    prompt={nerve ? 'Follow the signal from the previous cell, through the green nerve cell and into the next one.' : 'Watch the muscle cell shorten and relax. Compare its length with the dotted outline.'}
    note={nerve ? 'At each small gap, chemical messengers pass the signal to the next nerve cell. The long fibre carries the signal within a cell.' : 'Smooth muscle cells shorten and relax. Groups of them squeeze in waves to move food along the food pipe.'}>
    <Choices label="Cell to explore" items={['Nerve cell','Muscle cell']} value={type} onChange={change}/>
    <svg className="living-art" viewBox="0 0 580 248" role="img" aria-label={nerve ? 'Branched nerve cell with a long fibre' : 'Spindle-shaped smooth muscle cell compared with its resting length'}>
      {nerve ? <><Neuron progress={time.progress}/><text x="12" y="33">Previous cell</text><text x="568" y="46" textAnchor="end">Next cell</text><text x="110" y="230" textAnchor="middle">Receiving branches</text><text x="480" y="216">Branch tips</text></> :
        <g transform="translate(290 124) scale(1.85)">
          <path d="M-105 0 Q0 -47 105 0 Q0 44 -105 0Z" stroke="#9a8a77" strokeDasharray="3 3" fill="none"/>
          <Muscle contraction={contraction}/></g>}
    </svg>
    <Playback timeline={time} label="Motion" valueText={nerve ? (time.progress===1 ? 'Arrived' : time.progress===0 ? 'Ready' : 'Travelling') : time.progress===0 || time.progress===1 ? 'Relaxed' : time.progress<=.5 ? 'Shortening' : 'Relaxing'} playLabel={nerve ? 'Send signal' : 'Contract muscle'}/>
  </Scene>;
}

