import React, { useId, useState } from 'react';
import { DragControl, Experiment, Grip } from './OpticsControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const teeth = [
  { x: 116, angle: -9, groove: 'M-12 -5 Q-4 -2 0 2 T12 7' },
  { x: 212, angle: 4, groove: 'M-11 9 Q-6 1 -1 0 T11 -8' },
  { x: 308, angle: -3, groove: 'M-12 -5 Q-7 2 0 0 T12 4' },
  { x: 404, angle: 7, groove: 'M-11 -9 L0 0 L11 -10 M0 0 Q-2 5 1 13' },
  { x: 500, angle: -5, groove: 'M-10 5 Q-5 -3 0 0 T11 -7' },
];

function ToothRow() {
  return <g>
    <rect x="55" y="-36" width="506" height="72" rx="36" fill="#e9a99c" stroke="#d29285" strokeWidth="2" />
    {teeth.map(({ x, angle, groove }) => <g key={x} transform={`translate(${x} 0) rotate(${angle})`}>
      <path d="M-30 -10 Q-30 -28 -13 -27 Q-6 -26 0 -23 Q14 -30 24 -23 Q34 -16 29 -3 Q34 14 23 23 Q16 29 3 24 Q-11 31 -22 22 Q-31 16 -28 6Z"
        fill="#fff9e8" stroke="#c1a98d" strokeWidth="2" />
      <path d="M-23 -11 Q-22 -22 -13 -21 M10 20 Q22 21 24 9" fill="none" stroke="#eddfc7" strokeWidth="3" strokeLinecap="round" />
      <path d={groove} fill="none" stroke="#9b795b" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </g>)}
  </g>;
}

export default function DentalMirror() {
  const [x, setX] = useState(teeth[1].x);
  const aperture = useId();
  const nearest = teeth.reduce((a, b) => Math.abs(a.x - x) <= Math.abs(b.x - x) ? a : b);
  const tooth = teeth.indexOf(nearest) + 1;
  const found = Math.abs(x - teeth[3].x) < 16;
  useObservation('tooth', found,
    'Slide the mirror until a Y-shaped groove appears.',
    'A concave mirror can enlarge the upright image of a nearby tooth.');
  return <Experiment title="What can a dentist see in a concave mirror?" source="Dental mirrors · p. 156"
    prompt="Find the Y-shaped groove."
    observation={found ? 'Found it! An upright, enlarged image.' :
      'A concave mirror magnifies a nearby tooth.'}>
    <svg className="optics-scene" viewBox="0 0 620 284" aria-label="A movable dental mirror shows the tooth beneath it in greater detail">
      <defs><clipPath id={aperture}><circle cy="95" r="57" /></clipPath></defs>
      <g transform="translate(0 213)"><ToothRow /></g>
      <g transform={`translate(${x} 0)`}>
        <path d="M0 155 V179" stroke="#628c80" strokeWidth="2" strokeDasharray="3 4" />
        <path d="M-7 174 L0 181 L7 174" fill="none" stroke="#628c80" strokeWidth="2" />
      </g>
      <DragControl label="Dental mirror position" value={x} min={teeth[0].x} max={teeth[4].x}
        valueText={`Over tooth ${tooth} of five`} fromPoint={p => p.x} onChange={setX}>
        <g transform={`translate(${x} 0)`}>
          <path d="M46 58 L67 42 L106 19" fill="none" stroke="#6b8285" strokeWidth="7" strokeLinecap="round" />
          <path d="M69 40 L105 19" stroke="#477471" strokeWidth="14" strokeLinecap="round" />
          <path d="M74 35 l4 6 m4 -11 4 6 m4 -11 4 6" stroke="#a1c0b8" strokeWidth="2" />
          <circle className="optics-focus-rim" cy="95" r="62" fill="#70898c" stroke="#4d656a" strokeWidth="2" />
          <circle cy="95" r="58.5" fill="#f7f5e8" stroke="#d4e8e6" strokeWidth="3" />
          <g clipPath={`url(#${aperture})`}>
            <g transform={`translate(0 95) scale(-1.9 1.9) translate(${-x} 0)`}><ToothRow /></g>
          </g>
          <Grip x={0} y={152} />
        </g>
      </DragControl>
    </svg>
  </Experiment>;
}
