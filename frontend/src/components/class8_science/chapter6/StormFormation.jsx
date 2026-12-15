import React, { useId, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { AirFlow, Cloud, WeatherStages, ramp, useWeatherLoop } from './WeatherShapes.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const stages=['A patch of ground warms','Warm, moist air rises','Cooler air moves in below','Cooling water vapour condenses into tiny cloud droplets','Droplets join; heavier drops fall as rain · storm'];

function JoiningDrops({ progress }) {
  return <g fill="#568fa4">
    {[238,285,332].map((x,i)=>{
      const t=(progress+i/3)%1, y=76+(i%2)*15;
      const joined=ramp(t,.08,.35), falling=ramp(t,.46,.92);
      const visible=ramp(t,0,.04)*(1-ramp(t,.94,1));
      return <g key={x} opacity={visible}>
        <g opacity={1-ramp(t,.3,.4)}>
          {[[-12,-5],[12,-5],[0,11]].map(([dx,dy],j)=><circle key={j}
            cx={x+dx*(1-joined)} cy={y+dy*(1-joined)} r="3.1"/>)}
        </g>
        <path d="M0 -6 C-2 -2 -5 1 -5 4 A5 5 0 0 0 5 4 C5 1 2 -2 0 -6Z"
          transform={`translate(${x} ${y+(267-y)*falling*falling})`}
          opacity={ramp(t,.3,.4)}/>
      </g>;
    })}
  </g>;
}

export default function StormFormation() {
  const [stage,setStage]=useState(0);
  const loop=useWeatherLoop(stage);
  const p=loop.progress;
  const groundHeat=useId();
  useObservation('storm', stage === 4,
    'Follow the rising air until a raindrop falls.',
    'Cloud droplets can merge into heavier drops and fall as rain.');
  return <Scene source="Section 6.5 · p. 90" title="How does a storm begin?">
    <svg className="pressure-art weather-art" viewBox="0 0 560 344" role="img" aria-label={stages[stage]}
      data-weather-stage={stage} data-loop-progress={p.toFixed(3)}>
      <defs><linearGradient id={groundHeat} x2="0" y2="1">
        <stop stopColor="#e59c54"/><stop offset="1" stopColor="#c7c395"/>
      </linearGradient></defs>
      <circle cx="60" cy="44" r="21" fill="#f4c96e" stroke="#c08e3e" strokeWidth="2"/>
      <path d="M0 276 Q92 258 176 274 T352 274 T560 272 V344 H0Z" fill="#b9c69f"/>
      <path d="M164 276 Q280 258 396 276 V313 H164Z" fill={`url(#${groundHeat})`} opacity={stage===0?.6+.35*Math.sin(Math.PI*p):1}/>
      {stage===0 && <>
        {[0,1,2].map(i=>{
          const t=(p+i/3)%1, x=81+190*t, y=69+185*t;
          return <path key={i} d={`M${x} ${y} l12 13`} stroke="#dfaa50" strokeWidth="4" strokeLinecap="round" opacity={Math.sin(Math.PI*t)}/>;
        })}
        <text x="280" y="302" textAnchor="middle" className="pressure-small">Warm ground</text>
      </>}
      {stage>=1 && <>
        <AirFlow points={[[280,239],[314,203],[258,163],[280,109]]} progress={p*2} color="#c37b4a"/>
        {[0,1,2].map(i=>{
          const t=(p*2+i/3)%1;
          return <circle key={i} cx={285+12*Math.sin(t*Math.PI*2)} cy={250-145*t} r="3" fill="#659fae" opacity={Math.sin(Math.PI*t)}/>;
        })}
      </>}
      {stage===1 && <text x="352" y="187" className="pressure-small">Warm, moist air</text>}
      {stage>=2 && <>
        <ellipse cx="281" cy="256" rx="47" ry="15" fill="#f0d5aa" stroke="#c99f64" strokeDasharray="4 4"/>
        <text x="281" y="261" textAnchor="middle" className="pressure-small">Low pressure</text>
        <AirFlow points={[[95,150],[62,239],[137,257],[221,253]]} progress={p*2}/>
        <AirFlow points={[[465,150],[498,239],[423,257],[342,253]]} progress={p*2}/>
        <text x="97" y="132" textAnchor="middle" className="pressure-small">Cooler air</text>
        <text x="462" y="132" textAnchor="middle" className="pressure-small">Cooler air</text>
      </>}
      {stage>=3 && <>
        <Cloud x={285} y={97} scale={stage===3?.7+.1*Math.sin(Math.PI*p):.85} fill="#adbfbe"/>
        {stage===3 && <>
          {[0,1,2,3,4].map(i=>{
            const t=(p+i/5)%1;
            return <circle key={i} cx={215+i*32} cy={82+(i%2)*19} r={.7+3.3*ramp(t,.08,.65)}
              fill="#568fa4" opacity={ramp(t,0,.15)*(1-ramp(t,.85,1))}/>;
          })}
          <text x="445" y="53" textAnchor="middle" className="pressure-small">Tiny water droplets</text>
          <path d="M418 60 L356 83" fill="none" stroke="#709aa4" strokeWidth="1.2"/>
        </>}
      </>}
      {stage===4 && <>
        <JoiningDrops progress={p}/>
        <text x="445" y="53" textAnchor="middle" className="pressure-small">Droplets join</text>
        <path d="M418 60 L350 83" fill="none" stroke="#709aa4" strokeWidth="1.2"/>
        <text x="409" y="203" textAnchor="middle" className="pressure-small">Rain</text>
        <path d="M386 199 L344 185" fill="none" stroke="#709aa4" strokeWidth="1.2"/>
      </>}
    </svg>
    <WeatherStages labels={stages} current={stage} onChange={setStage} loop={loop}/>
  </Scene>;
}
