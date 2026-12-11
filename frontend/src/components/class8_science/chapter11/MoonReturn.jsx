import React, { useId, useState } from 'react';
import { Scene, useTimeline } from '../chapter2/LabControls.jsx';

const dayMinutes = 24 * 60;
const extraMinutes = 50;
const orbitRadius = 202;

export default function MoonReturn() {
  const day = useTimeline(5000);
  const [extra, setExtra] = useState(0);
  const globeClip = useId();
  const nextDay = day.progress === 1;
  const elapsed = day.progress * dayMinutes + extra;
  const earthAngle = 360 * elapsed / dayMinutes;
  // In this mean-solar-day model the observer gains one turn on the Moon in 24 h 50 min.
  const moonAngle = earthAngle - 360 * elapsed / (dayMinutes + extraMinutes);
  const radians = moonAngle * Math.PI / 180;
  const moonX = orbitRadius * Math.cos(radians);
  const moonY = -orbitRadius * Math.sin(radians);
  const minutes = Math.round(elapsed);
  const clock = Math.floor(minutes / 60) + ' h ' + String(minutes % 60).padStart(2, '0') + ' min';
  const aligned = elapsed === 0 || extra === extraMinutes;
  const observation = aligned
    ? (elapsed === 0 ? 'The Moon is directly overhead.' : 'You face the Moon again, about 50 minutes later.')
    : nextDay ? 'The Moon is still ahead of you. Turn Earth until the line meets it.'
    : 'Your observing spot turns with Earth while the Moon moves along its orbit.';

  function advance() {
    if (nextDay) {
      setExtra(0);
      day.seek(0);
    } else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      day.seek(1);
    } else {
      day.toggle();
    }
  }

  return <Scene source="Fig. 11.6 · p. 177" title="When will the Moon be overhead again?"
    prompt="Start with the Moon overhead. Let one day pass, then use the slider to turn your observing spot towards the Moon again."
    note="The Moon travels around Earth in the same direction that Earth turns. A place on Earth has to turn a little farther to face the Moon again. The extra time varies from day to day.">
    <svg className="sky-art" viewBox="0 0 480 244" role="img" aria-label={clock + ' elapsed. ' + observation}>
      <defs><clipPath id={globeClip}><circle r="43"/></clipPath></defs>
      <text x="18" y="26" className="sky-small">View above the North Pole</text>
      <g transform="translate(165 135)">
        <path d="M155 -129 A202 202 0 0 1 191 66" className="sky-orbit"/>
        {nextDay && <circle cx={orbitRadius} r="8" fill="none" stroke="#acb7c2" strokeDasharray="2 3"/>}
        <g transform={`rotate(${-earthAngle})`}>
          <circle r="43" fill="#548fa6"/>
          <g clipPath={`url(#${globeClip})`}>
            <path d="M-42 -15 l18 -17 14 6 4 12 -10 6 -3 13 -13 4 -9 -8Z M4 -42 l17 6 15 16 -8 7 -10 -4 -9 11 -9 -7 5 -12Z M18 20 l9 -9 18 7 -3 18 -17 4Z" fill="#95bca1"/>
            <circle r="24" fill="none" stroke="#cee5df" opacity=".4" strokeDasharray="2 4"/>
          </g>
          <path d="M48 0 H192" fill="none" stroke="#ffd895" strokeWidth="2" strokeDasharray="5 5"/>
          <path d="M177 -4 l8 4 -8 4" className="sky-ray"/>
          <circle cx="43" r="5" fill="#ffd895" stroke="#27384c" strokeWidth="1.5"/>
        </g>
        <text textAnchor="middle" y="5">Earth</text>
        <circle cx={moonX} cy={moonY} r="10" fill="#f6e7bc" stroke="#b1b6af"/>
        <text x={moonX+17} y={moonY+5}>Moon</text>
        {nextDay && <text x={orbitRadius} y="26" textAnchor="middle" className="sky-small">Starting position</text>}
      </g>
      <circle cx="22" cy="223" r="4" fill="#ffd895"/>
      <text x="32" y="228" className="sky-small">Your observing spot</text>
      <path d="M242 223 h25" stroke="#ffd895" strokeWidth="2" strokeDasharray="5 4"/>
      <text x="274" y="228" className="sky-small">Directly overhead</text>
    </svg>
    <div className="sky-actions">
      <button type="button" onClick={advance}>{nextDay ? 'Start again' : day.playing ? 'Pause' : day.progress ? 'Resume' : 'Let one day pass'}</button>
      <output aria-live="off">Elapsed time · {clock}</output>
    </div>
    {nextDay && <label className="sky-slider">Extra time
      <input type="range" min="0" max={extraMinutes} value={extra} aria-valuetext={extra+' minutes after one day'}
        onChange={event=>setExtra(Number(event.target.value))}/>
      <output>{extra} min</output>
    </label>}
    <p className="sky-feedback" aria-live="polite">{observation}</p>
  </Scene>;
}
