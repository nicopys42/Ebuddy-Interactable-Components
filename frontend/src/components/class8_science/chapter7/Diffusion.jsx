import React, { useId } from 'react';
import { Playback, Scene, useTimeline } from '../chapter2/LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const waterParticles = Array.from({ length:24 }, (_,i)=>({
  x: -51+(i%6)*20+(i*13)%9,
  y: 106+Math.floor(i/6)*26+(i*7)%8,
  phase: i*2.39996,
}));
const colourDestinations = [[-49,111],[35,118],[-15,135],[49,157],[-28,178],[18,108],[5,186],
  [-53,152],[40,191],[-10,114],[15,153],[52,136],[-38,125],[-40,199]];

function WaterMotion({ progress, spread, warm }) {
  const pace = progress * (warm ? 61 : 27);
  return <>
    <g className="matter-water-molecules" fill="#427d88" stroke="#edf8ed" strokeWidth=".9">
      {waterParticles.map(({x,y,phase},i)=>{
        const driftX = 6*(Math.sin(phase+pace)-Math.sin(phase)) + 3*Math.sin(pace*(.48+i%3*.13));
        const driftY = 6*(Math.cos(phase+pace*(1+i%4*.12))-Math.cos(phase));
        return <circle key={i} cx={x+driftX} cy={Math.max(97,Math.min(202,y+driftY))} r="3.4"/>;
      })}
    </g>
    {spread>0 && <g fill="#8b417c" stroke="#f8e7f2" strokeWidth="1.1">
      {colourDestinations.map(([targetX,targetY],i)=>{
        const drift = Math.sin(pace*.45+i*2.4)*5*spread;
        const x = -14+(i%4-1.5)*1.7 + spread*(targetX+14)+drift;
        const y = 193 + spread*(targetY-193) + drift*.55;
        return <circle key={i} cx={x} cy={y} r="3.7"/>;
      })}
    </g>}
  </>;
}

function ColourGlass({ x, warm, spread, progress }) {
  const clip = useId(), ink = useId();
  const vessel = 'M-78 66 L-64 198 Q-62 208 -51 208 H51 Q62 208 64 198 L78 66';
  const uniform = Math.max(0,(spread-.68)/.32);
  return <g transform={`translate(${x} 0)`}>
    <defs>
      <clipPath id={clip}><path d={vessel+'Z'}/></clipPath>
      <radialGradient id={ink}>
        <stop stopColor="#9f4b89" stopOpacity=".81"/><stop offset=".48" stopColor="#b66aab" stopOpacity=".45"/><stop offset="1" stopColor="#b66aab" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <rect x="-100" y="12" width="200" height="210" rx="13" fill={warm?'#f1e4ca':'#deebea'}/>
    <text y="40" className="matter-strong" textAnchor="middle">{warm?'Warm water':'Cool water'}</text>
    <path d={vessel+'Z'} fill="#f7f9ec"/>
    <g clipPath={`url(#${clip})`}>
      <rect x="-80" y="93" width="160" height="117" fill="#d0e6e4"/>
      <rect x="-80" y="93" width="160" height="117" fill="#b66aab" opacity={.56*uniform}/>
      <ellipse cx="-12" cy={196-58*spread} rx={13+84*spread} ry={8+84*spread} fill={`url(#${ink})`} opacity={1-uniform}/>
      <ellipse cx={-15+39*spread} cy={201-87*spread} rx={8+30*spread} ry={5+74*spread} fill={`url(#${ink})`} opacity={.69*(1-uniform)}/>
      <ellipse cx={-15-28*spread} cy={200-54*spread} rx={7+19*spread} ry={5+45*spread} fill={`url(#${ink})`} opacity={.55*(1-uniform)}/>
      <path d="M-80 93 H80" stroke="#779da1" strokeWidth="2"/>
      <path d="M-20 196 l8 -3 5 5 -4 5 -8 -1Z" fill="#793f72" opacity={1-spread}/>
      <WaterMotion progress={progress} spread={spread} warm={warm}/>
    </g>
    <path d={vessel} stroke={warm?'#997e5f':'#658b91'} strokeWidth="2.5" fill="none"/>
    <path d="M-79 66 H79" stroke={warm?'#997e5f':'#658b91'} strokeWidth="1.5"/>
    <text y="243" textAnchor="middle" className="matter-secondary">{spread>=.94?'Colour spread throughout':spread>.35?'Colour still spreading':'Colour near the grain'}</text>
  </g>;
}

export function ColourSpreads() {
  const timeline = useTimeline(6500);
  const {progress} = timeline;
  const [prediction, setPrediction] = React.useState('');
  useObservation('colour', Boolean(prediction) && progress >= .85,
    'Tap the glass where you think the colour will spread faster.',
    'With the same starting grain, the colour spreads faster in warm water.');
  function compare(guess) {
    setPrediction(guess);
    timeline.restart();
  }
  return <Scene source="Activity 7.8 · pp. 109–110" title="Where will the colour spread faster?"
    note={progress>.7 && prediction ? (prediction === 'warm' ? 'Your prediction matches the glasses. The warmer water particles move faster.' : 'Look at the warm glass. In the same time the colour travelled farther there.') :
      'The glasses start with the same amount of water and colour. Temperature is the difference.'}>
    <svg className="living-art" viewBox="0 0 580 285" role="group" aria-label="Choose a glass, then compare both at the same elapsed time.">
      {['warm', 'cool'].map((kind, i) => <g key={kind} role="button" tabIndex="0" style={{cursor:'pointer'}}
        aria-label={'Predict ' + kind + ' water'} aria-pressed={prediction === kind} onClick={() => compare(kind)}
        onKeyDown={event => { if (['Enter',' '].includes(event.key)) { event.preventDefault(); compare(kind); } }}>
        <ColourGlass x={i ? 429 : 151} warm={!i} progress={progress} spread={i ? .62 * progress : Math.min(1,1.18 * progress)}/>
        {prediction === kind && <rect x={i ? 329 : 51} y="12" width="200" height="210" rx="13" fill="none" stroke="#427762" strokeWidth="3"/>}
      </g>)}
      <circle cx="135" cy="268" r="4" fill="#427d88"/>
      <text x="146" y="273" className="matter-secondary">Water particles</text>
      <circle cx="322" cy="268" r="4" fill="#8b417c"/>
      <text x="333" y="273" className="matter-secondary">Dissolved colour particles</text>
    </svg>
    <Playback timeline={timeline} label="Elapsed time" valueText={progress===0?'Start':progress===1?'Later':'Spreading'} playLabel="Watch the colour spread"/>
  </Scene>;
}

const scentParticles = Array.from({ length:54 }, (_,i)=>({
  endX: 53+(i*197+i*i)%471,
  endY: 48+(i*59+i*i*3)%159,
  delay: (i%11)*.018,
  wobble: 7+(i*7)%13,
}));

function Observer({ x, y, active }) {
  return <g transform={`translate(${x} ${y})`}>
    {active && <circle r="24" fill="#f5e0a5" stroke="#c79352" strokeDasharray="3 4"/>}
    <path d="M-14 12 Q-13 2 -6 1 H6 Q13 2 14 12" fill="#84a9a2" stroke="#587d76" strokeWidth="2"/>
    <circle cy="-6" r="8" fill="#d5a781" stroke="#8a6e62" strokeWidth="1.8"/>
    <path d="M-7 -8 q3 -10 13 -4 l2 5 q-6 -2 -8 -4 q-2 4 -7 3Z" fill="#665245"/>
  </g>;
}

export function ScentSpreads() {
  const timeline = useTimeline(7700);
  const {progress} = timeline;
  const near = progress >= .24, far = progress >= .73;
  useObservation('scent', far,
    'Watch for the first and last people to notice the scent.',
    'Scent particles spread through the air and reach distant observers.');
  return <Scene source="Activity 7.9 · pp. 110–111" title="How does a scent reach across a room?"
    prompt="Play the model and watch when each person first notices the scent."
    note={far ? 'By now some scent molecules have reached the far side of the room. Their random movement and collisions with air particles spread them through the available space.' :
      near ? 'The person near the source notices it first. As the scent molecules move, they spread into more of the room.' :
      'At the start, the scent molecules are gathered near the source.'}>
    <svg className="living-art" viewBox="0 0 580 260" role="img" aria-label={far?'Both people notice the scent.':near?'One person near the source notices the scent.':'Scent molecules start near the source.'}>
      <rect x="28" y="18" width="524" height="209" rx="12" fill="#ebe5d2" stroke="#89968a" strokeWidth="2.5"/>
      <path d="M29 55 H551 M29 95 H551 M29 134 H551 M29 173 H551 M29 211 H551" stroke="#d3ccb7" strokeWidth="1"/>
      <rect x="211" y="89" width="156" height="88" rx="15" fill="#c8d7c9" stroke="#b3c5b6" strokeWidth="2"/>
      <path d="M223 113 H354 M223 152 H354" stroke="#b7c7b9" strokeWidth="2"/>
      <rect x="53" y="96" width="69" height="56" rx="10" fill="#c4a488" stroke="#9b826b" strokeWidth="2"/>
      <path d="M74 124 h19 l2 15 H72Z" fill="#e9c9a0" stroke="#9c7e5e" strokeWidth="2"/>
      <path d="M77 123 l-4 -17 M84 123 v-22 M89 123 l8 -18" stroke="#8e685c" strokeWidth="1.8"/>
      {scentParticles.map(({endX,endY,delay,wobble},i)=>{
        const fraction = Math.max(0,Math.min(1,(progress-delay)/(1-delay)));
        const t = Math.sqrt(fraction);
        const x = 101+(endX-101)*t + Math.sin(t*Math.PI*4)*wobble*t*(1-t);
        const y = 120+(endY-120)*t + Math.sin(t*Math.PI*3+i)*wobble*t*(1-t);
        return <circle key={i} cx={x+(i%5)*2*(1-t)} cy={y+(i%3)*6*(1-t)} r={i%4===0?3.4:2.45}
          fill="#975989" opacity={.35+(i%5)*.085}/>;
      })}
      <Observer x={185} y={113} active={near}/>
      <Observer x={473} y={113} active={far}/>
      <text x="89" y="177" textAnchor="middle" className="matter-secondary">Scent source</text>
      <text x="185" y="57" textAnchor="middle" className="matter-strong">Near</text>
      <text x="473" y="57" textAnchor="middle" className="matter-strong">Far</text>
      <text x="185" y="199" textAnchor="middle" className="matter-secondary">{near?'Notices scent':'Still waiting'}</text>
      <text x="473" y="199" textAnchor="middle" className="matter-secondary">{far?'Notices scent':'Still waiting'}</text>
      <circle cx="194" cy="246" r="3.7" fill="#975989"/><text x="206" y="251" className="matter-secondary">Scent molecules shown in the model</text>
    </svg>
    <Playback timeline={timeline} label="Elapsed time" valueText={far?'Across the room':near?'Near the source':'Start'} playLabel="Send the scent"/>
  </Scene>;
}
