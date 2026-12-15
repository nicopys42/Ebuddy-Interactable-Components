import React, { useId } from 'react';
import { Scene, useTimeline } from '../chapter2/LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const dayMinutes = 24 * 60;
// Both rates are measured relative to the stars (JPL mean sidereal day and NASA Moon Fact Sheet).
const earthPeriod = 86164.09054 / 60;
const moonPeriod = 27.3217 * dayMinutes;
const returnMinutes = 1 / (1 / earthPeriod - 1 / moonPeriod);
const orbitRadius = 202;

export default function MoonReturn() {
  const day = useTimeline(5000);
  const catchUp = useTimeline(2100);
  const globeClip = useId();
  const nextDay = day.progress === 1;
  const elapsed = day.progress * dayMinutes + catchUp.progress * (returnMinutes - dayMinutes);
  const earthAngle = 360 * elapsed / earthPeriod;
  const moonAngle = 360 * elapsed / moonPeriod;
  const radians = moonAngle * Math.PI / 180;
  const moonX = orbitRadius * Math.cos(radians);
  const moonY = -orbitRadius * Math.sin(radians);
  const minutes = Math.round(elapsed);
  const clock = Math.floor(minutes / 60) + ' h ' + String(minutes % 60).padStart(2, '0') + ' min';
  const aligned = elapsed === 0 || catchUp.progress === 1;
  useObservation('return', catchUp.progress === 1,
    'After one day, turn Earth until your spot faces the Moon again.',
    'The Moon moves ahead, so the next crossing comes about 50 minutes later.');
  const observation = aligned
    ? (elapsed === 0 ? 'Your observing spot faces the Moon.' : 'Your spot faces the Moon again, about 50 minutes later.')
    : nextDay ? 'After 24 hours the Moon is still ahead of your spot.'
    : 'Earth turns while the Moon moves along its orbit.';

  function advance() {
    if (nextDay) {
      if (catchUp.progress === 1) { catchUp.seek(0); day.seek(0); }
      else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) catchUp.seek(1);
      else catchUp.toggle();
    } else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      day.seek(1);
    } else {
      day.toggle();
    }
  }

  return <Scene source="Fig. 11.6 · p. 177" title="When will our spot face the Moon again?"
    note="In one day Earth turns about 361° and the Moon advances about 13°. The return time varies around this average.">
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
        <g transform={`translate(${moonX} ${moonY}) rotate(${-moonAngle})`}>
          <circle r="10" fill="#f6e7bc" stroke="#b1b6af"/>
          <circle cx="-6" r="2.6" fill="#977c58"/>
        </g>
        <text x={moonX+17} y={moonY+5}>Moon</text>
        {nextDay && <text x={orbitRadius} y="26" textAnchor="middle" className="sky-small">Starting position</text>}
      </g>
      <circle cx="22" cy="223" r="4" fill="#ffd895"/>
      <text x="32" y="228" className="sky-small">Your observing spot</text>
      <path d="M242 223 h25" stroke="#ffd895" strokeWidth="2" strokeDasharray="5 4"/>
      <text x="274" y="228" className="sky-small">Direction your spot faces</text>
    </svg>
    <div className="sky-actions">
      <button type="button" onClick={advance}>{catchUp.progress === 1 ? 'Start again' : nextDay ? (catchUp.playing ? 'Pause' : 'Turn until the Moon returns') : day.playing ? 'Pause' : day.progress ? 'Resume' : 'Let one day pass'}</button>
      <output aria-live="off">Elapsed time · {clock}{catchUp.playing && ' · slow motion'}</output>
    </div>
    <p className="sky-feedback" aria-live="polite">{observation}</p>
    <details className="sky-turns">
      <summary>Compare the three turns</summary>
      <table><thead><tr><th>Motion</th><th>One turn</th><th>Angle so far</th></tr></thead>
        <tbody>
          <tr><th scope="row">Earth spins</th><td>23 h 56 min</td><td>{earthAngle.toFixed(1)}°</td></tr>
          <tr><th scope="row">Moon orbits Earth</th><td>27.32 days</td><td>{moonAngle.toFixed(1)}°</td></tr>
          <tr><th scope="row">Moon spins</th><td>27.32 days</td><td>{moonAngle.toFixed(1)}°</td></tr>
        </tbody>
      </table>
      <p>These turns are measured against the stars. The Moon’s spin keeps its marked face toward Earth.</p>
    </details>
  </Scene>;
}
