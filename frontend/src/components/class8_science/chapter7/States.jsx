import React, { useId, useState } from 'react';
import { Playback, Scene, useTimeline } from '../chapter2/LabControls.jsx';
import GasParticles from './GasParticles.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const stateNotes = {
  Solid: 'The particles stay in place and vibrate. The solid keeps its own shape and volume.',
  Liquid: 'The particles stay close and can move past one another. The liquid takes the shape of the vessel but keeps about the same volume.',
  Gas: 'The particles are far apart and move in all directions. The gas spreads to fill the available space.',
};

const sampleParticles = Array.from({ length:24 }, (_,i)=>({
  solid:[399+(i%6)*15, 130+Math.floor(i/6)*15],
  liquid:[371+(i%8)*17+((i*7)%6), 157+Math.floor(i/8)*17+((i*13)%7)],
  driftX: (i%2 ? 1 : -1)*(7+i%5),
  driftY: (i%3 ? 1 : -1)*(5+i%7),
}));

export function States() {
  const [energy, setEnergy] = useState(22);
  const [paused, setPaused] = useState(false);
  const state = energy < 34 ? 'Solid' : energy < 67 ? 'Liquid' : 'Gas';
  const phase = state.toLowerCase();
  const clip = useId();
  useObservation('gas', state === 'Gas',
    'Give the sample enough energy to fill its container.',
    'A gas spreads throughout the available space.');
  const slow = 1 + (100-energy)/100;
  return <Scene source="Section 7.2 · pp. 101–106" title="What changes when you heat matter?"
    prompt="Add or remove energy. Watch the same sample on the left and its particles on the right."
    note={stateNotes[state]}>
    <svg className="living-art" viewBox="0 0 580 265" role="img" aria-label={`State of the sample: ${state}. ${stateNotes[state]}`}>
      <defs><clipPath id={clip}><rect x="322" y="48" width="231" height="172" rx="12"/></clipPath></defs>
      <text x="146" y="30" textAnchor="middle" className="matter-strong">Sample</text>
      <text x="437" y="30" textAnchor="middle" className="matter-strong">Particle model</text>
      <rect x="30" y="48" width="232" height="172" rx="12" fill="#edf0e4" stroke="#91a6a1" strokeWidth="2"/>
      <rect x="322" y="48" width="231" height="172" rx="12" fill="#e4eeea" stroke="#91a6a1" strokeWidth="2"/>
      <path d="M263 68 L319 57 M263 203 L319 209" className="matter-line" strokeDasharray="4 5"/>
      {state === 'Solid' && <g>
        <path d="M102 129 l29 -19 62 3 7 49 -25 22 -68 -5Z" fill="#b7c7b2" stroke="#5f857b" strokeWidth="2.3"/>
        <path d="M102 129 l66 7 25 -23 M168 136 l7 48" fill="none" stroke="#719886" strokeWidth="2"/>
        <path d="M113 141 l22 3" stroke="#e0e8d8" strokeWidth="3" strokeLinecap="round"/>
      </g>}
      {state === 'Liquid' && <path d="M32 176 Q90 173 148 176 T260 176 V206 Q260 218 248 218 H44 Q32 218 32 206Z" fill="#a8cfd1" stroke="#629eaa" strokeWidth="2"/>}
      {state === 'Gas' && <text x="146" y="135" textAnchor="middle" className="matter-secondary">Invisible gas fills the chamber</text>}
      <g clipPath={`url(#${clip})`}>
        {state === 'Gas' ? <GasParticles count={sampleParticles.length} left={331} right={544} top={57} bottom={211}
          radius={5.3} fill="#659a86" stroke="#426f63" paused={paused} durationScale={slow}/> :
          sampleParticles.map(({[phase]:[x,y],driftX,driftY},i)=><g key={i} transform={`translate(${x} ${y})`}>
          <circle r="5.3" fill="#659a86" stroke="#426f63" strokeWidth="1.3" className={state === 'Solid' ? 'matter-vibrate' : 'matter-drift'}
            style={{
              '--drift-x': `${driftX}px`, '--drift-y': `${driftY}px`,
              animationDuration: `${(state==='Solid' ? .17+(i%4)*.03 : .42+(i%7)*.09)*slow}s`,
              animationDelay: `${-(i%9)*.11}s`, animationPlayState: paused ? 'paused' : 'running',
            }}/>
        </g>)}
      </g>
      <text x="146" y="245" textAnchor="middle" className="matter-strong">{state}</text>
      <text x="437" y="245" textAnchor="middle" className="matter-secondary">{sampleParticles.length} particles shown in each state</text>
    </svg>
    <label className="living-range">Heat level
      <input type="range" min="0" max="100" value={energy} aria-valuetext={state} onChange={event=>setEnergy(Number(event.target.value))}/>
      <span aria-hidden="true">{state}</span>
    </label>
    <button type="button" onClick={()=>setPaused(value=>!value)}>{paused ? 'Resume particles' : 'Pause particles'}</button>
  </Scene>;
}

const vessels = [
  { caption:'Tall glass', x:91, left:46, right:136, fullY:89,
    outline:'M46 63 L54 194 Q55 202 64 202 H118 Q127 202 128 194 L136 63' },
  { caption:'Wide bowl', x:282, left:200, right:364, fullY:158,
    outline:'M200 134 Q206 174 234 193 Q248 202 282 202 Q315 202 330 193 Q358 174 364 134' },
  { caption:'Jug', x:467, left:411, right:521, fullY:117,
    outline:'M421 75 H494 Q505 77 509 92 L521 173 Q525 200 502 202 H433 Q414 202 414 184 L420 118 Q423 98 411 84 L404 74',
    handle:'M508 118 Q556 103 554 139 Q553 167 519 175' },
];

function Vessel({ vessel, amount }) {
  const clip = useId();
  const { caption, x, left, right, fullY, outline, handle } = vessel;
  const surface = 202 - (202-fullY)*amount/200;
  return <g>
    <defs><clipPath id={clip}><path d={outline+'Z'}/></clipPath></defs>
    {handle && <path d={handle} fill="none" stroke="#617b7d" strokeWidth="8" strokeLinecap="round"/>}
    <path d={outline+'Z'} fill="#e9eee6"/>
    {amount > 0 && <g clipPath={`url(#${clip})`}>
      <rect x={left-8} y={surface} width={right-left+18} height={202-surface} fill="#9bcbd1"/>
      <path d={`M${left-8} ${surface} H${right+10}`} stroke="#4b9da8" strokeWidth="2"/>
    </g>}
    <path d={outline} stroke="#617b7d" strokeWidth="3" fill="none" strokeLinecap="round"/>
    <path d={`M${x+16} ${fullY} h14`} stroke="#617b7d" strokeWidth="1.6" strokeDasharray="3 2"/>
    <text x={x} y="225" textAnchor="middle">{caption}</text>
    <text x={x} y="245" textAnchor="middle" className="matter-strong">{amount} mL</text>
  </g>;
}

export function Pour() {
  const timeline = useTimeline(7200);
  const toBowl = Math.min(200,Math.round(timeline.progress/.45*200));
  const toJug = Math.max(0,Math.round((timeline.progress-.55)/.45*200));
  const amounts = [200-toBowl, toBowl-toJug, toJug];
  const target = toJug>0 ? 'jug' : 'bowl';
  const inMotion = amounts.filter(amount=>amount>0).length>1;
  useObservation('jug', toJug === 200,
    'Follow all 200 mL into the jug.',
    'Changing vessels changes the water’s shape while its volume stays the same.');
  const snapshot = vessels.map(({caption},i)=>`${caption}: ${amounts[i]} mL`).join('. ');
  const status = inMotion ? `To the ${target}` : `In the ${vessels[amounts.indexOf(200)].caption.toLowerCase()}`;
  return <Scene source="Activity 7.4 · p. 104" title="Why does the same water reach a different height?"
    prompt="Follow the same 200 mL from the tall glass to the wide bowl and then to the jug. Compare the water levels."
    note="Water takes the shape of each container. Its height changes with the shape and width of the container, while the volume stays at 200 mL.">
    <svg className="living-art" viewBox="0 0 580 261" role="img" aria-label={`${snapshot}. Total: 200 mL.`}>
      <path d="M0 204 H580 V261 H0Z" fill="#e5e5d8"/>
      {vessels.map((vessel,i)=><Vessel key={vessel.caption} vessel={vessel} amount={amounts[i]}/>)}
      {inMotion && <g fill="none" stroke="#4e9ca4" strokeWidth="2.5" strokeLinecap="round">
        <path d={target==='bowl'?'M144 95 Q168 64 215 113':'M364 105 Q381 84 407 112'} strokeDasharray="4 6"/>
        <path d={target==='bowl'?'M205 111 L215 113 L214 103':'M397 110 L407 112 L405 102'}/>
      </g>}
      <text x="290" y="38" textAnchor="middle" className="matter-strong">Total water · 200 mL</text>
    </svg>
    <Playback timeline={timeline} label="Transfer" valueText={status} playLabel="Transfer water"/>
  </Scene>;
}
