import React, { useId, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const steps = [
  ['Stick', 'One stick of chalk', 'A stick looks like one continuous piece. What would you see if you could keep breaking it into smaller pieces?'],
  ['Fragments', 'Smaller pieces, same material', 'Breaking the stick changes the size of the pieces. Every fragment is still chalk.'],
  ['Powder', 'Many grains of chalk', 'Even after grinding, each visible grain is still a piece of chalk. Take one grain and look much closer.'],
  ['Particle model', 'A model of one grain', 'Each grain contains many constituent particles. The particles shown in the model are far too small to see with an ordinary microscope.'],
];

const chunks = [
  [176,126,-8,1.1], [286,115,16,.85], [430,140,17,1], [354,173,-20,.72], [243,162,10,.7],
];

function ChalkPiece({ x, y, angle, scale, paint, whole = false }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <ellipse cy="22" rx={whole ? 116 : 51} ry="10" fill="#b9b5a1" opacity=".24"/>
    <path d={whole ? 'M-108 -19 H108 Q123 -2 108 21 H-108 Q-121 19 -121 2 Q-120 -16 -108 -19Z' :
      'M-46 -24 L32 -19 L49 -6 L37 3 L45 17 L-46 21 Q-55 14 -55 0 Q-55 -16 -46 -24Z'}
      fill={paint} stroke="#b5af98" strokeWidth="1.8"/>
    <path d={whole ? 'M-98 -11 H108' : 'M-39 -15 L29 -11'} fill="none" stroke="#fffdf2" opacity=".9" strokeWidth="3.5" strokeLinecap="round"/>
    {whole && <ellipse cx="109" cy="1" rx="10" ry="20" fill="#e7e1ce" stroke="#c4bca5"/>}
    <path d={whole ? 'M-94 13 L83 13' : 'M-46 13 L25 11'} fill="none" stroke="#b7b098" strokeWidth="1.6" opacity=".55"/>
  </g>;
}

function Powder() {
  return <g transform="translate(273 140)">
    <ellipse rx="185" ry="85" fill="#e9e8da" stroke="#b6bdab" strokeWidth="2"/>
    <ellipse rx="165" ry="69" fill="#d9dccd" stroke="#f0f1e7" strokeWidth="2"/>
    {Array.from({length:105}, (_,index)=>{
      const angle = index * 2.39996;
      const spread = Math.sqrt(index/104);
      const x = 145*spread*Math.cos(angle), y = 54*spread*Math.sin(angle);
      return <path key={index} transform={`translate(${x} ${y}) rotate(${index*37})`} d="M-4 1 L-2 -4 L3 -2 L5 2 L0 4Z"
        fill={index%3 ? '#fbf7e9' : '#f2e9d3'} stroke="#b8b39f" strokeWidth=".6"/>;
    })}
  </g>;
}

export default function Chalk() {
  const [zoom, setZoom] = useState(0);
  const gradient = useId();
  const step = Math.round(zoom);
  useObservation('chalk', step === steps.length - 1,
    'Look inside a single chalk grain.',
    'Even a speck of chalk contains many particles.');
  const [stage, caption, note] = steps[step];
  return <Scene source="Activity 7.1 · pp. 99–100" title="How small can a piece of chalk get?"
    prompt="Slide to zoom from a whole stick of chalk to fragments, powder and the particles inside one grain."
    note={note}>
    <svg viewBox="0 0 580 268" className="living-art" role="img" aria-label={caption + '. ' + note}>
      <defs><linearGradient id={gradient} x2="0" y2="1"><stop stopColor="#fffef4"/><stop offset="1" stopColor="#e8dfc7"/></linearGradient></defs>
      <path d="M0 206 H580 V268 H0Z" fill="#e7e4d5"/>
      {steps.map(([name], index) => {
        const distance = zoom - index;
        const opacity = 1 - Math.abs(distance);
        if (opacity <= 0) return null;
        const enlargement = 1.48 ** distance;
        return <g key={name} opacity={opacity} data-chalk-view={name}
          transform={`translate(290 131) scale(${enlargement}) translate(-290 -131)`}>
          {index === 0 && <ChalkPiece x={290} y={131} angle={-11} scale={1.37} paint={`url(#${gradient})`} whole/>}
          {index === 1 && chunks.map(([x,y,angle,scale])=><ChalkPiece key={x} x={x} y={y} angle={angle} scale={scale} paint={`url(#${gradient})`}/>)}
          {index === 2 && <Powder/>}
          {index === 3 && <>
            <path d="M85 127 L99 102 L131 109 L149 129 L129 152 L101 146Z" fill="#fff9e6" stroke="#b4ab8e" strokeWidth="2"/>
            <path d="M147 112 L232 65 M147 143 L231 195" stroke="#7f9b90" strokeDasharray="4 5" fill="none"/>
            <circle cx="339" cy="129" r="105" fill="#e1eadc" stroke="#6b9183" strokeWidth="3"/>
            {Array.from({length:41},(_,i)=>{
              const row=Math.floor(i/7), col=i%7, x=275+col*20+(row%2)*8, y=83+row*18;
              return <circle key={i} cx={x} cy={y} r="6.5" fill="#f6e8bd" stroke="#a99466" strokeWidth="1.1"/>;
            })}
            <text x="118" y="179" textAnchor="middle">One grain</text>
            <text x="339" y="52" textAnchor="middle" className="matter-secondary">Particle model</text>
          </>}
        </g>;
      })}
      <text x="290" y="254" textAnchor="middle" className="matter-strong">{caption}</text>
    </svg>
    <label className="living-range">Zoom
      <input type="range" min="0" max="3" step=".02" value={zoom} aria-valuetext={stage}
        onChange={event=>setZoom(Number(event.target.value))}/>
      <span aria-hidden="true">{stage}</span>
    </label>
  </Scene>;
}
