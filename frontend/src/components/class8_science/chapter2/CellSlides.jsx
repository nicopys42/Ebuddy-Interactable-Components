import React, { useId, useState } from 'react';
import { Choices, Scene } from './LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';
import { DragControl } from '../chapter10/OpticsControls.jsx';

function OnionField() {
  return [-3, -2, -1, 0, 1, 2, 3].map(row => [-2, -1, 0, 1, 2].map(col =>
    <g key={row + '/' + col} transform={`translate(${col * 100 + (Math.abs(row) % 2) * 49} ${row * 41})`}>
      <path d="M-50 -20.5 Q-18 -23 6 -21 T50 -20.5 V20.5 Q23 23 6 20 T-50 20.5Z" fill="#f5cbca" stroke="#97636e" strokeWidth="2.4"/>
      <path d="M-46 -16 Q-23 -19 3 -17 T46 -16 V16 Q25 19 4 16 T-46 17Z" fill="#f5d8ce" stroke="#cb9296" strokeWidth="1.5"/>
      <ellipse cx="9" cy="0" rx="29" ry="12" fill="#f9e6d8" />
      <ellipse cx="-29" cy="2" rx="6.4" ry="4.8" fill="#99566d"/><circle cx="-30" cy="1" r="1.8" fill="#733d58"/>
    </g>));
}

function CheekField() {
  const positions = [[0,0,0],[-72,-70,-28],[76,-88,12],[-84,45,43],[65,77,60],[110,-5,16],[-15,125,25]];
  return positions.map(([x,y,angle]) => <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d="M-44 -12 Q-44 -24 -22 -31 L7 -39 Q22 -38 35 -22 L47 6 Q45 23 28 34 L-2 40 Q-18 38 -29 25 L-46 9Z" fill="#c3dfe3" stroke="#61949f" strokeWidth="2.5" />
    <path d="M-32 7 Q-25 24 -10 27 M21 -27 Q35 -20 37 -9" stroke="#afd1d6" strokeWidth="3" fill="none"/>
    <ellipse cx="-6" cy="1" rx="9" ry="7.5" fill="#69769d" /><circle cx="-8" r="2.6" fill="#445888"/>
  </g>);
}

function Microscope({ focus }) {
  return <g>
    <ellipse cx="137" cy="240" rx="96" ry="8" fill="#d1d9cb"/>
    <path d="M130 225 Q202 211 193 157 Q188 133 167 124" stroke="#3e6767" strokeWidth="20" fill="none"/>
    <path d="M129 223 Q188 208 184 172" stroke="#749d94" strokeWidth="4" fill="none"/>
    <path d="M65 238 Q74 221 93 218 H150 Q172 219 183 238Z" fill="#365757"/>
    <path d="M98 173 h67" stroke="#314d54" strokeWidth="9" strokeLinecap="round"/>
    <path d="M98 166 h49" stroke="#88b5ba" strokeWidth="4"/>
    <g transform="rotate(31 143 113)">
      <rect x="131" y="65" width="23" height="73" rx="3" fill="#507b79"/>
      <rect x="129" y="59" width="27" height="12" rx="3" fill="#30494e"/>
      <path d="M133 138 h19 l-4 18 h-12Z" fill="#809894"/><path d="M136 153 h12 v7 h-12Z" fill="#334c52"/>
    </g>
    <circle cx="167" cy="127" r="15" fill="#335356" stroke="#a8c2b8" strokeWidth="3"/>
    <path d="M167 118 v7" transform={`rotate(${focus * 2.5} 167 127)`} stroke="#f5d393" strokeWidth="3" strokeLinecap="round"/>
    <path d="M110 210 l19 -18" stroke="#7ca7a4" strokeWidth="7" strokeLinecap="round"/>
  </g>;
}

export default function CellSlides() {
  const [slide, setSlide] = useState('Onion peel');
  const [focus, setFocus] = useState(22);
  const id = useId();
  const onion = slide === 'Onion peel';
  const blur = Math.abs(focus - 58) / 10;
  const sharp = blur <= .8;
  useObservation('focus', sharp,
    'Bring the slide into focus until you can pick out the nucleus.',
    'In focus, you can distinguish the nucleus, cytoplasm and cell membrane.');
  const parts = [
    {name:'Nucleus', x:onion ? -29 : -6, y:onion ? 2 : 1, labelY:-68},
    {name:'Cell membrane', x:onion ? 46 : 47, y:6, labelY:0},
    {name:'Cytoplasm', x:onion ? -13 : 12, y:onion ? 13 : 20, labelY:68},
  ];
  return <Scene source="Activities 2.2 and 2.3 · pp. 11–13" title="What changes when you swap the slide?"
    note={sharp ? (onion ? 'The cell wall lies outside the membrane.' : 'The nucleus lies within the cytoplasm.') : undefined}>
    <Choices label="Microscope slide" items={['Onion peel','Cheek cells']} value={slide} onChange={setSlide}/>
    <svg className="living-art" viewBox="0 0 600 274" role="group" aria-label={`${slide}, ${sharp ? 'nucleus, cytoplasm and cell membrane in focus' : 'out of focus'}`}>
      <defs><clipPath id={id}><circle r="103"/></clipPath></defs>
      <g transform="translate(-8 25) scale(.86)"><Microscope focus={focus}/></g>
      <DragControl label="Microscope focus wheel" min={0} max={100} value={focus} valueText={sharp ? 'Clear' : 'Blurred'}
        fromPoint={point => -point.y} onChange={setFocus}>
        <circle cx="136" cy="134" r="23" fill="transparent"/>
        <path d="M112 140 q-4 -10 2 -18 m-5 2 6 -4 1 6" fill="none" stroke="#3b7867" strokeWidth="2"/>
      </DragControl>
      <path d="M169 111 L218 65 M169 174 L214 204" fill="none" stroke="#a6bbb2" strokeDasharray="4 6"/>
      <g transform="translate(310 135)">
        <circle r="114" fill="#385559"/><circle r="107" fill="#c8d5c9"/>
        <g clipPath={`url(#${id})`}><rect x="-110" y="-110" width="220" height="220" fill={onion ? '#f7ddce' : '#edf4ea'}/>
          <g style={{filter:`blur(${blur}px)`}}>{onion ? <OnionField/> : <CheekField/>}</g>
        </g>
        {sharp && parts.map(({name,x,y,labelY})=><g key={name}>
          <path d={`M${x} ${y} L88 ${labelY} H129`} fill="none" stroke="#38594e" strokeWidth="1.6"/>
          <circle cx={x} cy={y} r="3" fill="#254e43" stroke="#fffaf0"/>
          <text x="137" y={labelY+5}>{name}</text>
        </g>)}
      </g>
    </svg>
    <label className="living-range">Focus<input type="range" min="0" max="100" value={focus} onChange={e=>setFocus(+e.target.value)}/><span>{sharp ? 'Clear' : 'Blurred'}</span></label>
  </Scene>;
}
