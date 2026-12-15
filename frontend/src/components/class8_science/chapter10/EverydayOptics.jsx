import React, { useId, useState } from 'react';
import { Choices, DragControl, Experiment, Grip } from './OpticsControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

function Traffic() {
  return <g>
    <rect x="-220" y="-60" width="1060" height="365" fill="#dbeeea" />
    <circle cx="462" cy="44" r="16" fill="#f8d699" />
    <path d="M-90 104 Q-20 88 55 99 Q107 57 176 86 Q230 49 281 84 Q350 60 414 93 Q504 55 582 86 L710 97 V145 H-90Z" fill="#8aaea2"/>
    <path d="M-130 114 Q15 99 114 118 Q211 70 315 105 Q403 82 523 106 L750 101 V320 H-130Z" fill="#aec796" />
    <path d="M267 105 H328 L710 303 H-128Z" fill="#687980" />
    <path d="M270 105 L-115 301 M327 105 L708 301" fill="none" stroke="#f8eccc" strokeWidth="3" />
    <path d="M298 109 L289 276" stroke="#f2e5bc" strokeWidth="4" strokeDasharray="6 10 12 18 20 30" />
    <g transform="translate(322 145)">
      <path d="M-28 0 L-21 -23 Q-18 -30 -8 -30 H11 Q20 -30 23 -23 L29 -2 Q34 0 34 7 V19 H-34 V6Q-34 1 -28 0Z" fill="#bd6248"/>
      <path d="M-21 -6 L-15 -22 H15 L21 -6Z" fill="#d2e6e4"/>
      <rect x="-31" y="15" width="9" height="11" rx="3" fill="#354552"/><rect x="22" y="15" width="9" height="11" rx="3" fill="#354552"/>
      <path d="M-27 6 h8 M19 6 h8" stroke="#fceab3" strokeWidth="4" /><path d="M-9 14 H9" stroke="#503f39" strokeWidth="3"/>
    </g>
    <g transform="translate(142 157)" stroke="#314e54" strokeWidth="3" fill="none" strokeLinejoin="round">
      <circle cx="-17" cy="10" r="10"/><circle cx="15" cy="10" r="10"/>
      <path d="M-17 10 l10 -15 10 15 h-20 M3 10 l10 -18 2 18" stroke="#c67937"/>
      <path d="M-6 -10 l10 7 -6 13 M-7 -22 l-6 12 10 4 M-6 -22 l10 11 10 -1"/>
      <path d="M-10 -21 l-6 11 8 2 6 -11Z" fill="#d6a144" stroke="#d6a144"/><circle cx="-4" cy="-30" r="6" fill="#9b6248" stroke="none"/>
      <path d="M-11 -31 q2 -11 14 -2Z" fill="#245d64" stroke="none"/>
    </g>
  </g>;
}

export function RoadMirror() {
  const [mirror, setMirror] = useState('Flat mirror');
  const convex = mirror === 'Convex mirror';
  const concave = mirror === 'Concave mirror';
  // A model rear-view scene with traffic beyond twice the concave mirror's focal length.
  const view = convex ? 'translate(0px, 0px) scale(1)' : concave
    ? 'translate(720px, 316px) scale(-1.27)' : 'translate(-275px, -122px) scale(1.89)';
  useObservation('rear', concave,
    'Would the same road look upright in every mirror?',
    'The concave test mirror inverts the distant traffic.');
  const description = concave ? 'A distant car appears upside down in the concave test mirror.'
    : convex ? 'Car and cyclist visible together in the convex mirror' : 'Car visible in the narrower view of the flat mirror';
  const id = useId().replace(/:/g, '');
  const shape = 'M102 65 Q104 41 134 39 Q292 24 478 48 Q511 53 516 79 L525 154 Q527 180 496 188 Q316 215 128 197 Q100 194 96 169Z';
  return <Experiment title="Who can you see behind you?" source="Side-view mirrors · pp. 156–157"
    prompt="A car and a cyclist are behind you. Change the mirror and look for the cyclist."
    observation={concave ? 'Test mirror · Distant traffic appears upside down. A convex side-view mirror keeps it upright and shows a wider area.' : convex ? 'Convex mirror → wider view, smaller images' : 'Flat mirror → narrower view'}>
    <Choices label="Vehicle mirror" options={['Flat mirror', 'Convex mirror', 'Concave mirror']} selected={mirror} onChange={setMirror} />
    <svg className="optics-scene" viewBox="0 0 620 255" role="img" aria-label={description}>
      <defs><clipPath id={id}><path d={shape} /></clipPath></defs>
      <path d="M506 141 Q532 187 601 203 L599 235 Q520 225 483 184Z" fill="#405e64" />
      <path d={shape} fill="#dcebec" stroke="#324c55" strokeWidth="18" />
      <g clipPath={`url(#${id})`}><g key={concave} style={{transform: view}} className="optics-traffic"><Traffic /></g></g>
      <path d={shape} fill="none" stroke="#627a80" strokeWidth="3" />
    </svg>
  </Experiment>;
}

function PrintSample() {
  return <g fontFamily="Georgia, serif" fill="#394d45" fontSize="29">
    <text x="70" y="95">Look closely at a leaf.</text>
    <text x="70" y="140">Tiny veins carry water.</text>
    <text x="70" y="185">Follow one to the edge.</text>
  </g>;
}

export function WaterLens() {
  const [x, setX] = useState(166);
  const id = useId().replace(/:/g, '');
  useObservation('drop', x >= 370,
    'Slide the drop to magnify the end of a line.',
    'A curved water drop magnifies the print beneath it.');
  const y = 132;
  return <Experiment source="Activity 10.8 · p. 162" title="Can one drop magnify a word?"
    observation="The curved drop acts as a convex lens.">
    <svg className="optics-scene" viewBox="0 0 620 252" aria-label="A draggable drop magnifies the print underneath">
      <defs><clipPath id={id}><circle cx={x} cy={y} r="46" /></clipPath></defs>
      <rect x="41" y="34" width="535" height="191" rx="4" fill="#e2dcc8" transform="rotate(1 310 126)"/>
      <rect x="38" y="27" width="536" height="193" rx="4" fill="#fffaf0" stroke="#d5cbb3" />
      <PrintSample />
      <rect x="28" y="101" width="563" height="64" rx="5" fill="#a3cfc8" fillOpacity=".15" stroke="#b0ceca" />
      <DragControl label="Water drop position" value={x} min={83} max={475} fromPoint={p => p.x} onChange={setX}>
        <circle cx={x + 2} cy={y + 4} r="48" fill="#668f88" opacity=".25" />
        <circle className="optics-focus-rim" cx={x} cy={y} r="46" fill="#edf5e7" stroke="#75aaa9" strokeWidth="3" />
        <g clipPath={`url(#${id})`}><g transform={`translate(${x} ${y}) scale(1.75) translate(${-x} ${-y})`}><PrintSample /></g></g>
        <path d={`M${x-34} 117 q5 -13 18 -19`} stroke="white" strokeWidth="5" strokeLinecap="round" fill="none" />
        <Grip x={x} y={181} />
      </DragControl>
    </svg>
  </Experiment>;
}
