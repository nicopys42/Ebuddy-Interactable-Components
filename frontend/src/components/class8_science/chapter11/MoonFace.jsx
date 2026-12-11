import React, { useState } from 'react';
import { Choices, Playback, Scene, useTimeline } from '../chapter2/LabControls.jsx';

const markings = [
  { longitude:0, latitude:12, size:9, gold:true },
  { longitude:47, latitude:-22, size:11 },
  { longitude:-53, latitude:-35, size:7 },
  { longitude:123, latitude:37, size:10 },
  { longitude:175, latitude:-11, size:14 },
  { longitude:246, latitude:18, size:8 },
];
const radians = degrees => degrees * Math.PI / 180;

function SurfaceMap({ facing }) {
  const radius = 56;
  return <g transform="translate(423 135)">
    <circle r={radius} fill="#c0bab0" stroke="#eee4cd" strokeWidth="2"/>
    {markings.map(({longitude,latitude,size,gold}) => {
      const angle = radians(longitude-facing);
      const depth = Math.cos(radians(latitude)) * Math.cos(angle);
      if (depth <= .025) return null;
      const x = radius * Math.cos(radians(latitude)) * Math.sin(angle);
      const y = -radius * Math.sin(radians(latitude));
      const tilt = Math.atan2(y,x) * 180 / Math.PI;
      return <ellipse key={longitude} transform={`translate(${x} ${y}) rotate(${tilt})`}
        rx={size*depth} ry={size} fill={gold?'#f9c659':'#99968f'} stroke={gold?'#805521':'#aaa69d'} strokeWidth="1.4"/>;
    })}
  </g>;
}

export default function MoonFace() {
  const [mode,setMode] = useState('Real Moon');
  const timeline = useTimeline(8000);
  const orbit = timeline.progress * 360;
  const spin = mode==='Real Moon' ? orbit : 0;
  const x = 152 + 86*Math.cos(radians(orbit));
  const y = 137 - 86*Math.sin(radians(orbit));
  const facing = orbit-spin;
  const craterVisible = Math.cos(radians(facing)) > .025;
  return <Scene source="Section 11.1.3 · pp. 174–176" title="Why do we keep seeing the same side of the Moon?"
    prompt="Follow the gold crater through one orbit. Then try the same orbit with the Moon’s spin switched off."
    note={mode==='Real Moon'
      ? 'The Moon spins once in the time it takes to orbit Earth once. This keeps the same side turned towards us, even as sunlight falls on different parts of it.'
      : 'In this imagined orbit the Moon keeps a fixed orientation in space. The crater moves out of our view and returns as the Moon goes around Earth.'}>
    <Choices label="Moon rotation" items={['Real Moon','Imagine no spin']} value={mode} onChange={setMode}/>
    <svg className="sky-art" viewBox="0 0 560 265" role="img" aria-label={`${mode}. ${Math.round(orbit)} degrees around Earth. Gold crater ${craterVisible?'visible':'on the far side'}.`}>
      <text x="152" y="26" textAnchor="middle">Orbit from above</text>
      <circle cx="152" cy="137" r="86" className="sky-orbit"/>
      <path d={`M152 137 L${x} ${y}`} className="sky-sight"/>
      <circle cx="152" cy="137" r="22" fill="#5794ad"/>
      <path d="M135 127 q10 -13 19 -8 l5 9 -9 3 -2 11 -8 -5Z" fill="#a8ceaa"/>
      <text x="152" y="175" textAnchor="middle" className="sky-small">Earth</text>
      <g transform={`translate(${x} ${y}) rotate(${-spin})`}>
        <circle r="18" fill="#c0bab0" stroke="#eadfc9"/>
        <circle cx="7" cy="-6" r="4.5" fill="#99968f"/>
        <circle cx="-12" r="4.6" fill="#f9c659" stroke="#805521"/>
      </g>
      <path d="M297 22 V239" stroke="#506578"/>
      <text x="423" y="26" textAnchor="middle">Surface facing Earth</text>
      <SurfaceMap facing={facing}/>
      <text x="423" y="216" textAnchor="middle" className="sky-small">{craterVisible?'Gold crater in view':'Gold crater on far side'}</text>
      <text x="152" y="253" textAnchor="middle" className="sky-small">One lap around Earth</text>
    </svg>
    <Playback timeline={timeline} label="Orbit" valueText={Math.round(timeline.progress*100)+'%'} playLabel="Follow one orbit"/>
  </Scene>;
}
