import React from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { useWeatherLoop } from '../chapter6/WeatherShapes.jsx';
import { ForceArrow, InteractionPair } from './ForceTools.jsx';

function Cyclist({ turn, pedalling }) {
  const crank=pedalling?turn*Math.PI/180:Math.PI*.15;
  const foot=[-6+13*Math.cos(crank),-4+13*Math.sin(crank)];
  const other=[-6-13*Math.cos(crank),-4-13*Math.sin(crank)];
  return <g>
    {[-43,43].map(x=><g key={x} transform={`translate(${x} 0)`}>
      <circle r="24" fill="#f3f0e4" stroke="#526b65" strokeWidth="3"/>
      <g transform={`rotate(${turn})`} stroke="#8fa49a" strokeWidth="1.2">
        <path d="M-22 0 H22 M0 -22 V22 M-16 -16 L16 16 M-16 16 L16 -16"/>
      </g>
      <circle r="3.5" fill="#526b65"/>
    </g>)}
    <path d={`M-12 -45 L${other[0]+10} -26 L${other[0]} ${other[1]}`} fill="none" stroke="#738c84" strokeWidth="7" strokeLinecap="round"/>
    <path d="M-43 0 L-13 -40 -6 -2 -43 0 M-13 -40 H22 L-6 -2 H43 L22 -40 L28 -53 H40" fill="none" stroke="#ba7950" strokeWidth="3.5" strokeLinejoin="round"/>
    <path d="M-24 -44 H-4" stroke="#526b65" strokeWidth="5" strokeLinecap="round"/>
    <circle cx="-6" cy="-2" r="7" fill="#b1b9a3" stroke="#526b65"/>
    <path d={`M${foot[0]} ${foot[1]} L${other[0]} ${other[1]}`} stroke="#526b65" strokeWidth="2"/>
    <path d="M-15 -48 L-18 -65 -7 -82 Q2 -84 9 -75 L2 -54 -15 -48Z" fill="#6b9b91" stroke="#527c72" strokeWidth="1.5"/>
    <path d={`M-12 -47 L${foot[0]+13} -27 L${foot[0]} ${foot[1]}`} fill="none" stroke="#4f6e6a" strokeWidth="7" strokeLinecap="round"/>
    <path d={`M${foot[0]-5} ${foot[1]+2} h13`} stroke="#576457" strokeWidth="4" strokeLinecap="round"/>
    <path d="M6 -76 L18 -62 30 -54" fill="none" stroke="#d6a67f" strokeWidth="6" strokeLinecap="round"/>
    <path d="M-2 -85 L1 -91" stroke="#d6a67f" strokeWidth="6"/>
    <circle cx="2" cy="-103" r="12" fill="#e2b68e" stroke="#a07e65" strokeWidth="1"/>
    <path d="M-10 -105 Q-6 -122 10 -114 Q17 -112 16 -104Z" fill="#be9759" stroke="#987846" strokeWidth="1"/>
    <path d="M-6 -101 L2 -89 10 -99" fill="none" stroke="#947c5d" strokeWidth="1"/>
    <circle cx="12" cy="-102" r="1.3" fill="#4c5b52"/>
  </g>;
}

function Ride({ downhill, progress }) {
  const roadPeriod=12*Math.PI;
  const distance=downhill?12*roadPeriod*progress*progress:8*roadPeriod*progress;
  const turn=distance/24*180/Math.PI;
  return <svg className="force-art cycling-art" viewBox="0 0 280 323" role="img"
    aria-label={downhill?'The Earth and bicycle interact through gravity. An arrow behind the cyclist shows the downhill part of the pull. The bicycle rolls downhill without pedalling and speeds up.':'The rider pushes the pedals and the pedals push the rider’s feet. A cyclist pedals along a flat road at a steady speed.'}>
    <text x="140" y="25" textAnchor="middle" className="force-strong">{downhill?'Downhill':'Flat road'}</text>
    <path d="M0 160 Q60 122 130 166 T280 156 V300 H0Z" fill="#e3e8d4"/>
    <g transform={`translate(140 185) rotate(${downhill?18:0}) scale(.82)`}>
      <path d="M-220 24 H220 V220 H-220Z" fill="#becda9"/>
      <path d="M-220 24 H220 V43 H-220Z" fill="#a4aaa0"/>
      {Array.from({length:15},(_,i)=><path key={i} d={`M${-245+i*roadPeriod-distance%roadPeriod} 33 h17`} stroke="#e9e7cf" strokeWidth="2"/>)}
      {downhill&&<ForceArrow x={-112} y={-77} length={64} color="#b27a45"/>}
      <Cyclist turn={turn} pedalling={!downhill}/>
    </g>
    {downhill&&<text x="45" y="76" className="force-small">Downhill pull</text>}
    <rect x="0" y="268" width="280" height="55" fill="#f6f3e8"/>
    <text x="140" y="286" textAnchor="middle" className="force-small">{downhill?'No pedalling · still speeds up':'Pedalling'}</text>
    <InteractionPair first={downhill?'Earth':'Rider'} second="Bicycle" x={140} y={310}/>
  </svg>;
}

export default function Cycling() {
  const loop=useWeatherLoop(0,6500);
  return <Scene source="Chapter opening · p. 63" title="What pulls the bicycle downhill?">
    <div className="force-comparison"><Ride progress={loop.progress}/><Ride downhill progress={loop.progress}/></div>
    <button type="button" aria-label={loop.playing?'Pause cycling animations':'Play cycling animations'} onClick={loop.toggle}>{loop.playing?'Pause':'Play'}</button>
  </Scene>;
}
