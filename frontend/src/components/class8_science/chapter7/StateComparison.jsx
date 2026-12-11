import React, { useId } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import GasParticles from './GasParticles.jsx';

const states = [
  {
    name: 'Solid', color: '#7d9c82', background: '#e8ecdf',
    spacing: 'Very little space', packing: 'Closely packed in fixed positions',
    attraction: 'Strong', motion: 'Vibrate about fixed positions',
  },
  {
    name: 'Liquid', color: '#6399a5', background: '#deedf0',
    spacing: 'Small gaps', packing: 'Close together and able to change neighbours',
    attraction: 'Weaker than in a solid', motion: 'Slide past one another',
  },
  {
    name: 'Gas', color: '#a184a2', background: '#eee6ef',
    spacing: 'Much farther apart', packing: 'Spread through the container',
    attraction: 'Very weak', motion: 'Move freely in all directions',
  },
];

const liquidPositions = [[30,65],[49,62],[69,67],[87,60],[106,68],[124,63],[39,82],[58,86],[77,79],[98,86],[117,82],[132,87],
  [28,100],[50,104],[69,100],[88,102],[107,99],[127,104]];

function ParticlePicture({ state, color, background }) {
  const bounds = useId();
  const solid = state === 'Solid';
  const gas = state === 'Gas';
  return <svg className="living-art matter-state-picture" viewBox="0 0 160 122" aria-hidden="true">
    <defs><clipPath id={bounds}><rect x="5" y="5" width="150" height="112" rx="8"/></clipPath></defs>
    <rect x="5" y="5" width="150" height="112" rx="8" fill={background} stroke="#9aaea7" strokeWidth="1.5"/>
    {!solid && !gas && <path d="M7 51 Q29 54 49 51 T90 51 T153 51 V109 Q153 115 147 115 H13 Q7 115 7 109Z" fill="#c5dee4"/>}
    <g clipPath={`url(#${bounds})`}>
      {gas ? <GasParticles count={18} left={13} right={147} top={13} bottom={109}
        radius={5.5} fill={color} stroke="#426c64"/> : Array.from({length:18},(_,i)=>{
        const [x,y] = solid ? [48+(i%6)*12, 49+Math.floor(i/6)*12] : liquidPositions[i];
        return <g key={i} transform={`translate(${x} ${y})`}>
          <circle r="5.5" fill={color} stroke="#426c64" strokeWidth="1.1" className={solid?'matter-vibrate':'matter-drift'}
            style={{
              '--drift-x': `${(i%2?1:-1)*(5+i%4)}px`,
              '--drift-y': `${(i%3?1:-1)*(2.5+i%5)}px`,
              animationDuration: `${solid ? .29+(i%3)*.06 : .85+(i%7)*.13}s`,
              animationDelay: `${-(i%6)*.17}s`,
            }}/>
        </g>;
      })}
    </g>
  </svg>;
}

export default function StateComparison() {
  return <Scene source="Let us wrap up · p. 112" title="How do particles behave in solids, liquids and gases?"
    prompt="Watch how far the particles move in each picture. Then compare how close together they are and how strongly they attract."
    note="Each model shows the same number of particles so you can compare their spacing and movement.">
    <div className="matter-state-columns">
      {states.map(({name,color,background,spacing,packing,attraction,motion})=><article key={name}>
        <h3>{name}</h3>
        <ParticlePicture state={name} color={color} background={background}/>
        <dl>
          <dt>Spacing</dt><dd>{spacing}</dd>
          <dt>Packing</dt><dd>{packing}</dd>
          <dt>Attraction</dt><dd>{attraction}</dd>
          <dt>Movement</dt><dd>{motion}</dd>
        </dl>
      </article>)}
    </div>
  </Scene>;
}
