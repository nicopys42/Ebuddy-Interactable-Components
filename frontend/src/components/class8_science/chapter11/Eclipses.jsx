import React, { useId } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';

function Sun() {
  return <g transform="translate(42 61)">
    <circle r="37" fill="#ffe1a2" opacity=".5"/>
    <circle r="30" fill="#ffc35c" stroke="#cb832e" strokeWidth="1.6"/>
    <path d="M-18 -12 Q-10 -22 2 -21 M5 18 Q13 16 18 8" fill="none"
      stroke="#ffdd8c" strokeWidth="3" strokeLinecap="round"/>
  </g>;
}

function Earth({ x, inMoonShadow }) {
  return <g transform={`translate(${x} 61)`}>
    <circle r="26" fill="#78bace"/>
    <path d="M-20 -14 q6 -8 15 -9 l9 4 -3 7 -9 4 -3 8 -7 -3Z M-9 5 l11 2 3 6 -7 10 -4 -7Z"
      fill="#79a879"/>
    <path d="M0 -26 A26 26 0 0 1 0 26 Q10 0 0 -26Z" fill="#385770"/>
    <circle r="26" fill="none" stroke="#426779" strokeWidth="1.4"/>
    {inMoonShadow && <ellipse cx="-22" rx="3.2" ry="6.1" fill="#463b51"/>}
  </g>;
}

function Moon({ x, eclipsed }) {
  return <g transform={`translate(${x} 61)`}>
    <circle r="12" fill={eclipsed?'#aa796d':'#d6cfc0'} stroke={eclipsed?'#d8b69e':'#625959'} strokeWidth="1.3"/>
    <path d="M0 -12 A12 12 0 0 1 0 12 Q4 0 0 -12Z" fill={eclipsed?'#7f5c59':'#78757a'}/>
    <circle cx="-5" cy="-2" r="2.4" fill={eclipsed?'#8a655e':'#aca697'}/>
  </g>;
}

function EclipsePicture({ solar = false }) {
  const light = useId();
  const caster = solar ? 'Moon' : 'Earth';
  const receiver = solar ? 'Earth' : 'Moon';
  const caption = solar
    ? 'At new Moon, the Moon can cast its shadow on part of Earth. People there see the Sun partly or fully covered.'
    : 'At full Moon, the Moon can pass through Earth’s shadow. It darkens as Earth blocks the sunlight reaching it.';
  return <figure className="eclipse-picture">
    <h3>{solar?'Solar eclipse':'Lunar eclipse'}</h3>
    <svg viewBox="0 0 428 126" role="img"
      aria-label={`Sun, ${caster}, ${receiver}, from left to right. The ${caster} casts a shadow on the ${receiver}.`}>
      <defs>
        <linearGradient id={light} x2="0" y2="1">
          <stop stopColor="#ffe9bb" stopOpacity=".1"/><stop offset=".5" stopColor="#ffdf98" stopOpacity=".85"/>
          <stop offset="1" stopColor="#ffe9bb" stopOpacity=".1"/>
        </linearGradient>
      </defs>
      <path d="M42 38 L420 20 V102 L42 84Z" fill={`url(#${light})`}/>
      <Sun/>
      {[48,74].map(y=><path key={y} d={`M88 ${y} H140 m-6 -3 6 3 -6 3`} fill="none"
        stroke="#ad772d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>)}
      <path d={solar?'M184 49 L353 56 V66 L184 73Z':'M184 35 L416 43 V79 L184 87Z'}
        fill="#66596e"/>
      {solar ? <><Moon x={184}/><Earth x={353} inMoonShadow/></> : <><Earth x={184}/><Moon x={353} eclipsed/></>}
      <path d="M269 34 V52" stroke="#63546a" strokeWidth="1.4" fill="none"/>
      <text x="269" y="29" textAnchor="middle" className="eclipse-shadow-label">{caster}’s shadow</text>
      <g textAnchor="middle">
        <text x="42" y="111">Sun</text><text x="184" y="111">{caster}</text><text x="353" y="111">{receiver}</text>
      </g>
    </svg>
    <figcaption>{caption}</figcaption>
  </figure>;
}

export default function Eclipses() {
  return <Scene source="A step further · p. 177" title="Whose shadow makes the eclipse?"
    prompt="Start at the Sun in each picture. Follow the light to the middle object, then trace its shadow."
    note="Why only sometimes? The Moon’s orbit is tilted. Most months the Moon’s shadow misses Earth at new Moon, and the full Moon passes above or below Earth’s shadow.">
    <div className="eclipse-comparison">
      <EclipsePicture solar/>
      <EclipsePicture/>
    </div>
  </Scene>;
}
