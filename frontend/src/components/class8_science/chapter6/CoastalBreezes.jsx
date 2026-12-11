import React from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { AirFlow, useWeatherLoop } from './WeatherShapes.jsx';

function Palm({ x, scale=1 }) {
  return <g transform={`translate(${x} 239) scale(${scale})`} aria-hidden="true">
    <path d="M-4 0 Q-11 -27 -5 -54 H0 Q-4 -25 3 0Z" fill="#9c774f"/>
    <g fill="#548664" stroke="#477457" strokeWidth=".7">
      <path d="M-2 -54 Q-24 -70 -33 -48 Q-16 -59 -2 -54Z"/>
      <path d="M-2 -54 Q-16 -82 -24 -76 Q-9 -66 -2 -54Z"/>
      <path d="M-2 -54 Q9 -80 18 -73 Q5 -63 -2 -54Z"/>
      <path d="M-2 -54 Q25 -68 29 -47 Q15 -58 -2 -54Z"/>
      <path d="M-2 -54 Q20 -51 20 -32 Q12 -48 -2 -54Z"/>
      <path d="M-2 -54 Q-18 -48 -20 -33 Q-24 -53 -2 -54Z"/>
    </g>
    <circle cx="-4" cy="-50" r="3" fill="#806641"/>
    <circle cx="2" cy="-49" r="3" fill="#927549"/>
  </g>;
}

function Coast({ night, progress }) {
  const points=coordinates=>coordinates.map(([x,y])=>[night?280-x:x,y]);
  const title=night?'Night · land breeze':'Day · sea breeze';
  return <svg className="pressure-art coastal-breeze" viewBox="0 0 280 300" role="img"
    aria-label={title+'. '+(night?'Land cools faster. Warmer air over the sea rises, and cooler air flows from land to sea.':'Land heats faster. Warmer air over land rises, and cooler air flows from sea to land.')}>
    <rect width="280" height="300" rx="12" fill={night?'#e8edf0':'#f6f3e8'}/>
    <text x="140" y="27" textAnchor="middle" className="pressure-strong">{title}</text>
    {night?<path d="M41 55 A15 15 0 1 0 52 78 A16 16 0 0 1 41 55Z" fill="#e8dca6" stroke="#b6a877" strokeWidth="1.3"/>:
      <g stroke="#c79640" fill="#f1cd73" strokeWidth="1.5">
        <circle cx="37" cy="69" r="12"/>
        <path d="M37 49 v-5 M37 89 v5 M17 69 h-5 M57 69 h5 M23 55 l-4 -4 M51 83 l4 4 M23 83 l-4 4 M51 55 l4 -4"/>
      </g>}
    <path d="M0 245 H154 V300 H0Z" fill="#96c4cf"/>
    <path d="M0 246 Q15 240 30 246 T60 246 T90 246 T120 246 T150 246" fill="none" stroke="#669cae" strokeWidth="1.5"/>
    <path d="M13 258 q12 -5 24 0 t24 0 M81 287 q12 -5 24 0 t24 0" fill="none" stroke="#c4e0e4" strokeWidth="2"/>
    <path d="M138 300 V250 Q151 246 162 237 H280 V300Z" fill={night?'#b8c6a4':'#d6b17d'}/>
    <path d="M151 250 Q164 244 173 241 H280" stroke={night?'#92ac91':'#be8a50'} fill="none" strokeWidth="3"/>
    <Palm x={222} scale={.6}/><Palm x={247}/>
    <AirFlow points={points([[85,213],[112,207],[160,207],[195,213]])} progress={progress*2} width={3}/>
    <AirFlow points={points([[194,181],[204,162],[185,147],[194,127]])} progress={progress*2} color="#bf7950" count={2}/>
    <text x="140" y="113" textAnchor="middle" className="pressure-small">Warm air rises</text>
    <text x="68" y="272" textAnchor="middle" className="pressure-small">Sea · {night?'warmer':'cooler'}</text>
    <text x="215" y="272" textAnchor="middle" className="pressure-small">Land · {night?'cooler':'warmer'}</text>
  </svg>;
}

export default function CoastalBreezes() {
  const loop=useWeatherLoop(0);
  return <Scene source="Section 6.3 · pp. 88–89" title="Sea breeze and land breeze">
    <div className="pressure-columns">
      <Coast progress={loop.progress}/>
      <Coast night progress={loop.progress}/>
    </div>
    <button type="button" onClick={loop.toggle} aria-label={loop.playing?'Pause breeze animations':'Play breeze animations'}>
      {loop.playing?'Pause':'Play'}
    </button>
  </Scene>;
}
