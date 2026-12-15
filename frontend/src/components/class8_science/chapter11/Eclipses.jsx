import React, { useId, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { DragControl } from '../chapter10/OpticsControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

function Sun() {
  return <g transform="translate(42 61)">
    <circle r="37" fill="#ffe1a2" opacity=".5"/>
    <circle r="30" fill="#ffc35c" stroke="#cb832e" strokeWidth="1.6"/>
    <path d="M-18 -12 Q-10 -22 2 -21 M5 18 Q13 16 18 8" fill="none"
      stroke="#ffdd8c" strokeWidth="3" strokeLinecap="round"/>
  </g>;
}

function Earth({ x }) {
  return <g transform={`translate(${x} 61)`}>
    <circle r="26" fill="#78bace"/>
    <path d="M-20 -14 q6 -8 15 -9 l9 4 -3 7 -9 4 -3 8 -7 -3Z M-9 5 l11 2 3 6 -7 10 -4 -7Z"
      fill="#79a879"/>
    <path d="M0 -26 A26 26 0 0 1 0 26 Q10 0 0 -26Z" fill="#385770"/>
    <circle r="26" fill="none" stroke="#426779" strokeWidth="1.4"/>
  </g>;
}

function Moon({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r="12" fill="#d6cfc0" stroke="#625959" strokeWidth="1.3"/>
    <path d="M0 -12 A12 12 0 0 1 0 12 Q4 0 0 -12Z" fill="#78757a"/>
    <circle cx="-5" cy="-2" r="2.4" fill="#aca697"/>
  </g>;
}

function EclipsePicture({ solar = false, onAlign }) {
  const light = useId();
  const shadowClip = useId();
  const [offset, setOffset] = useState(-40);
  const moonX = solar ? 258 : 353;
  const moonY = 61 + offset;
  const casterX = solar ? moonX : 184;
  const casterY = solar ? moonY : 61;
  const radius = solar ? 12 : 26;
  const receiverY = solar ? 61 : moonY;
  const receiverRadius = solar ? 26 : 12;
  function shadowAt(x) {
    const ratio = (x - casterX) / (casterX - 42);
    return { y: casterY + ratio * (casterY - 61), half: radius - ratio * (30 - radius) };
  }
  const endX = solar ? 353 : 428;
  const end = shadowAt(endX);
  const shadow = `M${casterX} ${casterY-radius} L${endX} ${end.y-end.half} V${end.y+end.half} L${casterX} ${casterY+radius}Z`;
  const atReceiver = shadowAt(353);
  const gap = Math.abs(receiverY - atReceiver.y);
  const aligned = gap <= Math.abs(atReceiver.half - receiverRadius);
  // The solar shadow lands on the sunlit surface. Project its footprint onto the visible limb.
  const surfaceHeight = Math.max(-1, Math.min(1, (atReceiver.y - 61) / receiverRadius));
  const footprintX = 353 - (receiverRadius - 2) * Math.sqrt(1 - surfaceHeight ** 2);
  function move(value) {
    setOffset(value);
    const separation = solar ? Math.abs(value) * (353 - 42) / (casterX - 42) : Math.abs(value);
    if (separation <= Math.abs(atReceiver.half - receiverRadius)) onAlign();
  }
  const caster = solar ? 'Moon' : 'Earth';
  const receiver = solar ? 'Earth' : 'Moon';
  const caption = gap >= receiverRadius + atReceiver.half ? 'Move the Moon up or down to bring the shadow onto ' + receiver + '.'
    : !aligned ? 'The edge of the shadow reaches ' + receiver + '. Keep moving the Moon.' : solar
    ? 'New Moon · The Moon’s shadow falls on part of Earth.'
    : 'Full Moon · Earth’s shadow falls on the Moon.';
  return <figure className="eclipse-picture">
    <h3>{solar?'Solar eclipse':'Lunar eclipse'}</h3>
    <svg viewBox="0 0 428 144" role="group" aria-label={`${solar ? 'Solar' : 'Lunar'} eclipse alignment`}>
      <defs>
        <clipPath id={shadowClip}><circle cx="353" cy={receiverY} r={receiverRadius}/></clipPath>
        <linearGradient id={light} x2="0" y2="1">
          <stop stopColor="#ffe9bb" stopOpacity=".1"/><stop offset=".5" stopColor="#ffdf98" stopOpacity=".85"/>
          <stop offset="1" stopColor="#ffe9bb" stopOpacity=".1"/>
        </linearGradient>
      </defs>
      <path d="M42 38 L420 20 V102 L42 84Z" fill={`url(#${light})`}/>
      <Sun/>
      {[48,74].map(y=><path key={y} d={`M88 ${y} H140 m-6 -3 6 3 -6 3`} fill="none"
        stroke="#ad772d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>)}
      <path d={shadow} fill="#66596e" opacity=".38"/>
      <Earth x={solar ? 353 : 184}/>
      <path d={`M${moonX} 19 V101`} stroke="#7e8b86" strokeDasharray="2 5"/>
      <Moon x={moonX} y={moonY}/>
      <g clipPath={`url(#${shadowClip})`}>
        {solar ? gap < receiverRadius + atReceiver.half && <ellipse cx={footprintX} cy={atReceiver.y}
          rx="3.5" ry={atReceiver.half} fill="#3d3548"/> : <path d={shadow} fill="#9b6552" opacity=".86"/>}
      </g>
      <DragControl label={`Move Moon for ${solar ? 'solar' : 'lunar'} eclipse`} min={-40} max={40}
        value={offset} valueText={caption} fromPoint={point => point.y - 61} onChange={move}>
        <circle cx={moonX} cy={moonY} r="24" fill="transparent"/>
        <path d={`M${moonX+16} ${moonY-4} l3 -4 3 4 m-6 8 3 4 3 -4`} fill="none" stroke="#51766c" strokeWidth="1.8"/>
      </DragControl>
      <g textAnchor="middle">
        <text x="42" y="134">Sun</text><text x={casterX} y="134">{caster}</text><text x="353" y="134">{receiver}</text>
      </g>
    </svg>
    <figcaption aria-live="polite">{caption}</figcaption>
  </figure>;
}

export default function Eclipses() {
  const [solar, setSolar] = useState(false);
  const [lunar, setLunar] = useState(false);
  useObservation('eclipses', solar && lunar,
    'Guide the Moon through the shadow line in each picture.',
    'In a solar eclipse the Moon casts the shadow. In a lunar eclipse Earth does.');
  return <Scene source="A step further · p. 177" title="Whose shadow makes the eclipse?"
    note="The Moon’s tilted orbit makes most new and full Moons pass without an eclipse.">
    <div className="eclipse-comparison">
      <EclipsePicture solar onAlign={() => setSolar(true)}/>
      <EclipsePicture onAlign={() => setLunar(true)}/>
    </div>
  </Scene>;
}
