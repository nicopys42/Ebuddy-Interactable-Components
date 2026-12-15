import React, { useId, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { AirFlow, Cloud, WeatherStages, ramp, useWeatherLoop } from './WeatherShapes.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const stages=['Warm ocean supplies heat','Warm, moist air rises · pressure falls','Condensation releases heat · more air rises','Earth’s rotation curves the incoming wind','Calm eye, lowest pressure · strong winds around it','Over land · warm, moist air supply decreases'];

function OceanCutaway({ stage, p }) {
  return <>
    <path d="M0 263 H560 V344 H0Z" fill="#8fbdc9"/>
    <path d={'M'+Array.from({length:57},(_,i)=>`${i*10} ${263+3*Math.sin(i*.5+p*Math.PI*2)}`).join(' L')}
      stroke="#689fac" strokeWidth="2" fill="none"/>
    <path d="M0 273 H560" stroke="#ddc48a" strokeWidth="5" opacity=".75"/>
    {Array.from({length:16},(_,i)=><circle key={i} cx={24+i*34+4*Math.sin(p*Math.PI*4+i)} cy={299+(i%2)*17+3*Math.cos(p*Math.PI*4+i)} r="3" fill="#b5d6d7"/>)}
    <text x="280" y="332" textAnchor="middle" className="pressure-small">Warm ocean</text>
    {stage===0 && <>
      <circle cx="65" cy="55" r="22" fill="#efc66b" stroke="#be8c39" strokeWidth="2"/>
      {[0,1,2].map(i=>{
        const t=(p+i/3)%1;
        return <path key={i} d={`M${88+179*t} ${81+165*t} l10 12`} fill="none" stroke="#dfaa50" strokeWidth="4" strokeLinecap="round" opacity={Math.sin(Math.PI*t)}/>;
      })}
    </>}
    {stage>=1 && <>
      <AirFlow points={[[258,239],[226,196],[278,155],[260,104]]} progress={p*(stage===2?3:2)} color="#bd7950"/>
      <AirFlow points={[[299,239],[330,195],[285,156],[306,110]]} progress={p*(stage===2?3:2)} color="#bd7950" count={3}/>
      {[0,1,2,3,4].map(i=>{
        const t=(p*2+i/5)%1;
        return <circle key={i} cx={275+14*Math.sin(t*5+i)} cy={250-133*t} r="3" fill="#619aad" opacity={Math.sin(Math.PI*t)}/>;
      })}
      <ellipse cx="280" cy="248" rx="49" ry="14" fill="#d4daca" stroke="#7d9d94" strokeDasharray="4 4"/>
      <text x="280" y="253" textAnchor="middle" className="pressure-small">Low pressure</text>
    </>}
    {stage===1 && <text x="372" y="169" className="pressure-small">Moist air</text>}
    {stage===2 && <>
      <Cloud x={280} y={132} scale={.76+.04*Math.sin(p*Math.PI*2)}/>
      {[0,1,2,3,4].map(i=>{
        const t=(p+i/5)%1;
        return <g key={i}>
          <circle cx={217+i*31} cy={115+(i%2)*22} r={1+3*t} fill="#6d9caa" opacity={Math.sin(Math.PI*t)}/>
          <circle cx={217+i*31} cy={115+(i%2)*22} r={5+13*t} fill="none" stroke="#d5a04c" opacity={.7*Math.sin(Math.PI*t)}/>
        </g>;
      })}
      <AirFlow points={[[325,132],[347,115],[339,91],[327,67]]} progress={p*2} color="#bf8a42" count={2}/>
      <text x="410" y="122" className="pressure-small">Heat released</text>
      <path d="M400 126 L362 126" stroke="#b38f53" strokeWidth="1.2"/>
    </>}
  </>;
}

function Spiral({ x, strength=1, turn, opacity=1, marker }) {
  const arms=Array.from({length:3},(_,arm)=>Array.from({length:50},(_,i)=>{
    const t=i/49, r=103-77*t, a=arm*2*Math.PI/3+t*3.8;
    return [r*Math.cos(a),-r*Math.sin(a)];
  }));
  return <g transform={`translate(${x} 165) scale(${.72+.28*strength})`} opacity={opacity*(.4+.6*strength)}>
    <g transform={`rotate(${-turn*360})`}>
      {arms.map((points,i)=><g key={i}>
        <path d={'M'+points.map(point=>point.join(' ')).join(' L')} fill="none" stroke="#f1f3e9" strokeWidth={15+9*strength} strokeLinecap="round"/>
        <path d={'M'+points.map(point=>point.join(' ')).join(' L')} fill="none" stroke="#4c7d86" strokeWidth="2" markerEnd={`url(#${marker})`}/>
      </g>)}
    </g>
    <circle r="21" fill="#c7ded7" stroke="#7eaaa4" strokeWidth="1.5"/>
    <text x="0" y="5" textAnchor="middle" className="pressure-small">Eye</text>
  </g>;
}

function OceanOverhead({ stage, p, marker }) {
  const travel=ramp(p,.1,.72), eased=travel*travel*(3-2*travel);
  const x=stage===5?140+300*eased:280;
  const weakening=ramp(p,.48,.85), strength=stage===5?1-.8*weakening:1;
  // A replay fades before returning to sea, so it never looks like the storm reverses direction.
  const replay=stage===5?ramp(p,0,.06)*(1-ramp(p,.92,1)):1;
  const turn=stage===5?p-.75*Math.max(0,p-.45)**2/(2*.55):p;
  return <>
    <rect width="560" height="344" fill="#a6cbd1"/>
    {[75,115,155,195,235,275].map(y=><path key={y} d={`M0 ${y} Q40 ${y-8} 80 ${y} T160 ${y} T240 ${y} T320 ${y} T400 ${y} T560 ${y}`} stroke="#c1dcd9" fill="none"/>)}
    {stage===5 && <>
      <path d="M360 0 Q332 65 356 130 T352 250 Q337 300 355 344 H560 V0Z" fill="#bdc995" stroke="#8eaa82" strokeWidth="2"/>
      <text x="130" y="30" textAnchor="middle" className="pressure-strong">Warm ocean</text>
      <text x="460" y="30" textAnchor="middle" className="pressure-strong">Land</text>
    </>}
    {stage===3?<>
      <g opacity={1-ramp(p,.94,1)}>
        {[0,1,2,3].map(arm=>{
          const curve=ramp(p,.12,.7), angle=arm*Math.PI/2;
          function at(t) {
            const r=132-103*t, a=angle+curve*t*2.5;
            return [280+r*Math.cos(a),165-r*Math.sin(a)];
          }
          const points=Array.from({length:40},(_,i)=>at(i/39));
          return <g key={arm}>
            <path d={'M'+points.map(point=>point.join(' ')).join(' L')} stroke="#4c7d86" strokeWidth="2.5" fill="none" markerEnd={`url(#${marker})`}/>
            {[0,1,2].map(i=>{
              const t=(p*2+i/3)%1, point=at(t);
              return <circle key={i} cx={point[0]} cy={point[1]} r="4" fill="#4c7d86" opacity={Math.sin(Math.PI*t)}/>;
            })}
          </g>;
        })}
      </g>
      <circle cx="280" cy="165" r="23" fill="#e1e8d5" stroke="#81a29a"/>
      <text x="280" y="171" textAnchor="middle" className="pressure-strong">L</text>
    </>:<Spiral x={x} strength={strength} turn={turn} opacity={replay} marker={marker}/>}
    {stage===4 && <>
      <path d="M305 165 H399 M211 229 L177 263 H121" fill="none" stroke="#678e86" strokeWidth="1.5"/>
      <text x="411" y="170" className="pressure-small">Calm eye</text>
      <text x="72" y="285" className="pressure-small">Strong winds</text>
    </>}
    {stage===5 && <text x="280" y="308" textAnchor="middle" className="pressure-strong">
      {x>353?'Less warm, moist air · winds weaken':'Warm, moist air feeds the cyclone'}
    </text>}
    <text x="280" y="335" textAnchor="middle" className="weather-tiny">Northern Hemisphere · view from above</text>
  </>;
}

export default function CycloneFormation() {
  const [stage,setStage]=useState(0);
  const loop=useWeatherLoop(stage,7000);
  const marker=useId();
  useObservation('cyclone', stage === 4,
    'Find the centre as the winds spiral inward.',
    'Winds spiral around the cyclone’s low-pressure centre.');
  return <Scene source="Section 6.6 · pp. 92–93" title="How does a cyclone build?">
    <svg className="pressure-art weather-art" viewBox="0 0 560 344" role="img" aria-label={stages[stage]}
      data-weather-stage={stage} data-loop-progress={loop.progress.toFixed(3)}>
      <defs><marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0 0 L8 4 L0 8Z" fill="#4c7d86"/>
      </marker></defs>
      {stage<3?<OceanCutaway stage={stage} p={loop.progress}/>:<OceanOverhead stage={stage} p={loop.progress} marker={marker}/>}
    </svg>
    <WeatherStages labels={stages} current={stage} onChange={setStage} loop={loop}/>
  </Scene>;
}
