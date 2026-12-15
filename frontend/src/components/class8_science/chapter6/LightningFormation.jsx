import React, { useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { Cloud, WeatherStages, ramp, useWeatherLoop } from './WeatherShapes.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const stages=['Droplets and ice collide','Positive and negative charges separate','The ground below becomes positively charged','Large charge buildup makes air conduct · lightning','Heated air expands · thunder'];
const bolt='M278 153 l-19 37 22 -7 -14 39 28 -7 -17 35 26 -8 -8 38 M270 210 l-27 10 -15 24 M286 233 l28 7 16 22';

export default function LightningFormation() {
  const [stage,setStage]=useState(0);
  const loop=useWeatherLoop(stage);
  const p=loop.progress;
  const separation=stage===0?0:stage===1?ramp(p,.08,.72):1;
  const discharge=ramp(p,.28,.48);
  const flash=stage===3?ramp(p,.25,.3)*(1-ramp(p,.7,.9)):stage===4?1-ramp(p,.08,.2):0;
  useObservation('thunder', stage === 4,
    'Follow the flash to find the source of the sound.',
    'Rapid heating makes the air expand and produces thunder.');
  return <Scene source="Section 6.5 · Fig. 6.16 · pp. 90–91" title="How do lightning and thunder form?">
    <svg className="pressure-art weather-art" viewBox="0 0 560 340" role="img" aria-label={stages[stage]}
      data-weather-stage={stage} data-loop-progress={p.toFixed(3)}>
      <path d="M0 292 Q132 281 269 293 T560 291 V340 H0Z" fill="#becba9"/>
      <Cloud x={280} y={114} scale={1.13} fill="#b7c6c6"/>
      <g opacity={stage===1?ramp(p,0,.06)*(1-ramp(p,.94,1)):stage===3?1-.65*discharge:stage===4 ? .3 : 1}>
        {[0,1,2,3,4,5,6].map(i=>{
          const x=183+i*32, movement=Math.sin(p*Math.PI*4+i*.9);
          const iceY=(105+23*movement)*(1-separation)+(69+(i%2)*10)*separation;
          const dropY=(109-23*movement)*(1-separation)+(137+(i%2)*9)*separation;
          return <g key={i}>
            <g transform={`translate(${x} ${iceY})`}>
              <path d="M-5 0 H5 M0 -5 V5 M-3 -3 L3 3 M3 -3 L-3 3" fill="none" stroke="#f8fbf1" strokeWidth="2"/>
              <text x="9" y="4" className="weather-positive" opacity={separation}>+</text>
            </g>
            <g transform={`translate(${x+6} ${dropY})`}>
              <path d="M0 -5 Q-9 7 0 8 Q9 7 0 -5Z" fill="#719aa8"/>
              <text x="10" y="7" className="weather-negative" opacity={separation}>−</text>
            </g>
            {stage===0 && <circle cx={x+3} cy={(iceY+dropY)/2} r="9" fill="none" stroke="#f5edbd"
              strokeWidth="2" opacity={Math.max(0,1-Math.abs(iceY-dropY)/12)}/>}
          </g>;
        })}
      </g>
      {stage===0 && <g fill="none" stroke="#799d9b" strokeWidth="2">
        <path d="M151 139 Q129 108 150 76 m-7 5 7 -5 1 9 M409 76 Q432 109 410 139 m-1 -9 1 9 7 -4"/>
      </g>}
      {stage===1 && <text x="280" y="215" textAnchor="middle" className="pressure-small">Positive above · negative below</text>}
      {stage>=2 && <g opacity={stage===2?ramp(p,.12,.72)*(1-ramp(p,.94,1)):stage===3?1-.65*discharge:.3} className="weather-positive">
        {[185,222,259,296,333,370].map(x=><text key={x} x={x} y="285" textAnchor="middle">+</text>)}
      </g>}
      {stage===2 && <>
        <text x="280" y="218" textAnchor="middle" className="pressure-small">Air normally insulates</text>
        {[-1,1].map(side=><text key={side} x={280+side*(40+140*p)} y="317" className="weather-negative" opacity={Math.sin(Math.PI*p)}>−</text>)}
      </>}
      {stage>=3 && <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={flash}>
        <path d={bolt} stroke="#e8c968" strokeWidth="14" opacity=".28"/>
        <path d={bolt} stroke="#fff3b1" strokeWidth="4" pathLength="1" strokeDasharray="1" strokeDashoffset={stage===3?1-discharge:0}/>
      </g>}
      {stage===4 && <>
        <g fill="none" stroke="#7695a0" strokeWidth="2">
          {[0,1,2].map(i=>{
            const t=(p+i/3)%1;
            return <circle key={i} cx="281" cy="218" r={12+t*104} opacity={Math.sin(Math.PI*t)}/>;
          })}
        </g>
        {Array.from({length:8},(_,i)=>{
          const angle=i*Math.PI/4, t=(p*2)%1, distance=9+43*t;
          return <circle key={i} cx={281+Math.cos(angle)*distance} cy={218+Math.sin(angle)*distance} r="3.5" fill="#c68a4e" opacity={Math.sin(Math.PI*t)}/>;
        })}
        <text x="436" y="218" textAnchor="middle" className="pressure-small">Sound waves</text>
        <text x="281" y="328" textAnchor="middle" className="pressure-small">Rapidly heated air expands</text>
      </>}
    </svg>
    <WeatherStages labels={stages} current={stage} onChange={setStage} loop={loop}/>
  </Scene>;
}
