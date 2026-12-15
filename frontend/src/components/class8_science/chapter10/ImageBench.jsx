import React, { useId, useState } from 'react';
import { Choices, DragControl, Experiment, Grip } from './OpticsControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

function Face() {
  return <g>
    <path d="M-24 29 Q-20 15 0 17 Q19 16 24 29Z" fill="#158779" />
    <circle cy="-3" r="21" fill="#c78960" />
    <path d="M-21 -4 Q-27 -31 -4 -26 Q12 -31 19 -16 L21 -3 Q12 -4 8 -15 Q0 -6 -14 -9 L-18 -2Z" fill="#473331" />
    <path d="M-11 -2 h4 M6 -2 h4 M-5 9 Q0 14 6 8" fill="none" stroke="#543629" strokeWidth="2.3" strokeLinecap="round" />
    <path d="M-17 -16 l8 -4" stroke="#ffc750" strokeWidth="4" strokeLinecap="round" />
  </g>;
}

function Boat() {
  return <g strokeLinejoin="round">
    <path d="M-25 10 H26 L16 23 H-15Z" fill="#246477" />
    <path d="M-22 15 H22" stroke="#7ccdc0" strokeWidth="3" />
    <path d="M-3 -29 V9" stroke="#78452e" strokeWidth="3" />
    <path d="M-6 -24 L-22 6 H-6Z" fill="#eeb55f" />
    <path d="M1 -24 L20 6 H1Z" fill="#cb5d46" />
    <path d="M-2 -30 H12 L6 -26 H-2Z" fill="#337c68" />
  </g>;
}

export default function ImageBench({ lens = false }) {
  const [side, setSide] = useState(lens ? 'Convex lens' : 'Hollow side');
  const [position, setPosition] = useState(lens ? 50 : 295);
  const id = useId().replace(/:/g, '');
  const converging = side === 'Hollow side' || side === 'Convex lens';
  const rawDistance = lens ? position : 345 - position;
  // A small detent makes the exact focal distances reachable on a narrow touch screen.
  const distance = [100, 200].find(mark => Math.abs(mark - rawDistance) <= 2) ?? rawDistance;
  const objectX = lens ? 96 + .84 * distance : 345 - distance;
  const focalLength = converging ? 100 : -100;
  const atFocus = distance === focalLength;
  const magnification = focalLength / (focalLength - distance);
  const inverted = magnification < 0;
  const size = Math.abs(magnification);
  const scale = Math.min(6, size);
  const comparison = size === 1 ? 'the same size as' : size > 1 ? 'larger than' : 'smaller than';
  const ObjectDrawing = lens ? Boat : Face;
  const name = lens ? 'boat' : 'face';
  const sideLabel = lens ? side : converging ? 'Concave side' : 'Convex side';
  const observation = atFocus ? 'At this distance the rays leave parallel. Move a little either way to find the image again.'
    : `${sideLabel} · The image is ${inverted ? 'upside down' : 'upright'} and ${comparison} the ${name}.`;
  useObservation(lens ? 'boat' : 'spoon', converging && distance === 200,
    lens ? 'Bring the boat to 2F with the convex lens.' : 'Slide your face to 2F on the hollow side.',
    lens ? 'At 2F the convex lens forms an inverted image the size of the boat.'
      : 'At 2F the hollow side gives an inverted image the size of your face.');
  const profile = converging ? 'M345 93 Q324 131 345 170 Q366 131 345 93Z' :
    'M334 93 H356 Q345 131 356 170 H334 Q345 131 334 93Z';
  const spoonBowl = 'M494 37 C531 37 556 72 556 113 C556 155 532 186 494 186 C456 186 432 155 432 113 C432 72 457 37 494 37Z';
  const aperture = lens ? <circle cx="494" cy="118" r="69" /> : <path d={spoonBowl} />;
  return <Experiment source={lens ? 'Activity 10.9 · p. 163' : 'Activities 10.1–10.3 · pp. 153–156'}
    title={lens ? 'Can a lens turn a boat upside down?' : 'When does a spoon turn your face upside down?'}
    observation={observation}>
    <Choices label={lens ? 'Lens type' : 'Side of spoon'} selected={side} onChange={setSide}
      options={lens ? ['Convex lens', 'Concave lens'] : ['Hollow side', 'Back of spoon']} />
    <svg viewBox="0 0 620 254" className="optics-scene" aria-label={lens ? 'An eye on the left looks right through the lens at the boat. The circle shows what the eye sees.' : 'Movable face and a front view of its reflection in the spoon'}>
      <defs>
        <clipPath id={id + 'window'}>{aperture}</clipPath>
        <linearGradient id={id + 'silver'} x2="1" y2=".7" gradientUnits="objectBoundingBox">
          <stop stopColor={converging ? '#849ca6' : '#f3fbfd'}/><stop offset=".38" stopColor="#f3fbfd"/><stop offset=".72" stopColor="#bfced2"/><stop offset="1" stopColor="#81959f"/>
        </linearGradient>
      </defs>
      <path d="M395 18 V235" className="optics-divider" />
      <text x="32" y="39" className="optics-label">On the rail</text>
      <text x="494" y="25" textAnchor="middle" className="optics-label">{lens ? 'What you see' : 'In the spoon'}</text>
      <path d="M42 183 H352" stroke="#adbdb6" strokeWidth="5" strokeLinecap="round" />
      {[1, 2].map(multiple => {
        const x = lens ? 96 + .84 * multiple * Math.abs(focalLength) : 345 - multiple * Math.abs(focalLength);
        return <g key={multiple} className="optics-distance">
          <path d={`M${x} 151 V202`} stroke="#688c7c" strokeDasharray="3 3"/>
          <text x={x} y="218" textAnchor="middle">{multiple === 1 ? 'F' : '2F'}</text>
        </g>;
      })}
      {lens ? <>
        <g transform="translate(38 132)">
          <text y="-29" textAnchor="middle" className="optics-label">Your eye</text>
          <path d="M-18 0 Q-1 -20 13 -9 Q20 0 13 9 Q-1 17 -18 0Z" fill="#fff" stroke="#415d56" strokeWidth="2.5" />
          <ellipse cx="11" rx="5" ry="9" fill="#488b80" /><ellipse cx="13" rx="2.6" ry="5.5" fill="#25423e" />
          <path d="M22 0 h23" fill="none" stroke="#84a9a1" strokeWidth="1.8" strokeDasharray="3 4" />
        </g>
        <path d={profile} transform="translate(-249 0)" fill="#b8e5e3" stroke="#467d89" strokeWidth="2.5" />
      </> :
        <g stroke="#667c83" fill="none" strokeLinecap="round"><path d={converging ? 'M330 91 Q357 131 333 162' : 'M350 91 Q323 131 347 162'} strokeWidth="5" /><path d={converging ? 'M333 162 l-3 20' : 'M347 162 l3 20'} strokeWidth="7" /></g>}
      <text x={lens ? 96 : 345} y="216" textAnchor="middle" className="optics-label">{sideLabel}</text>
      <DragControl label={lens ? 'Boat position' : 'Face position'} value={position} min={lens ? 40 : 45} max={lens ? 300 : 305}
        valueText={`${Number((distance / Math.abs(focalLength)).toFixed(2))} focal lengths from the ${lens ? 'lens' : 'spoon'}`} onChange={setPosition} fromPoint={p => lens ? (p.x - 96) / .84 : p.x}>
        <g transform={`translate(${objectX} 132)`}><rect x="-30" y="-37" width="60" height="100" fill="transparent" />
          <ObjectDrawing /><path d="M0 32 v11" stroke="#75958d" strokeWidth="2" /></g>
        <Grip x={objectX} y={183} />
      </DragControl>
      {!lens && <path d="M487 172 Q491 197 484 221 Q480 241 494 241 Q508 241 504 221 Q497 197 501 172Z" fill={`url(#${id}silver)`} stroke="#7f9099" strokeWidth="2" />}
      <g fill={lens ? '#def2ef' : `url(#${id}silver)`} stroke={lens ? '#55898c' : '#748890'} strokeWidth={lens ? 5 : 3}>{aperture}</g>
      <g clipPath={`url(#${id}window)`}>
        {!atFocus && <g transform={`translate(494 115) rotate(${inverted ? 180 : 0}) scale(${lens ? scale : -scale} ${scale})`}><ObjectDrawing /></g>}
      </g>
      {lens && <path d="M444 99 Q452 72 474 65" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" />}
      <text x={lens ? 355 : 43} y="217" textAnchor={lens ? 'end' : 'start'} className="optics-label">Farther</text>
      <text x="32" y="245" className="optics-label">{!lens && !converging
        ? 'Distance marks · focus behind the spoon'
        : 'F = one focal length from the ' + (lens ? 'lens' : 'spoon')}</text>
    </svg>
  </Experiment>;
}
