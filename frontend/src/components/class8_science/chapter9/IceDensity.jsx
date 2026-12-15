import React, { useState } from 'react';
import { GuidedScene as Scene, useDiscovery } from './Discovery.jsx';
import { Beaker, Tap } from './SolutionTools.jsx';

const iceParticles = [[-27,-28],[27,-28],[-27,28],[27,28]].flatMap(([x,y]) =>
  Array.from({length:6},(_,i) => ({x:x+23*Math.cos(i*Math.PI/3),y:y+23*Math.sin(i*Math.PI/3)})));
const waterParticles = Array.from({length:26},(_,i) => ({
  x:-46+(i%5)*21+(i*7%9)-4,
  y:-45+Math.floor(i/5)*17+(i*11%9),
}));

export default function IceDensity() {
  const [inside,setInside] = useState(false);
  useDiscovery('ice',inside);
  return <Scene source="Why does ice float? · p. 148" title="Why does ice float on water?">
    <svg className="solution-art" viewBox="0 0 560 385" role="group"
      aria-label="Ice floats at the surface of liquid water because ice is less dense. Tap the ice to compare equal-sized particle views. Ice has a more open particle arrangement.">
      <text x="280" y="34" textAnchor="middle" className="solution-label">Ice is less dense than liquid water.</text>
      <Beaker x={45} y={83} width={470} height={246} fill={.757}>
        <g transform="translate(130 108)">
          <path d="M-60 -60 L-45 -73 H75 L60 -60Z" fill="#f4f9ef" stroke="#7ca5a4" strokeWidth="1.5"/>
          <path d="M60 -60 L75 -73 V47 L60 60Z" fill="#c4dddb" stroke="#7ca5a4" strokeWidth="1.5"/>
          <rect x="-60" y="-60" width="120" height="120" rx="2" fill="#e8f2ee" stroke="#7ca5a4" strokeWidth="2"/>
          {inside&&<>
            {[[-27,-28],[27,-28],[-27,28],[27,28]].map(([x,y]) => <path key={x+'/'+y}
              d={'M'+Array.from({length:6},(_,i)=>(x+23*Math.cos(i*Math.PI/3))+','+(y+23*Math.sin(i*Math.PI/3))).join(' L')+' Z'}
              stroke="#bfd6d3" strokeWidth="1.2" fill="none"/>)}
            {iceParticles.map((p,i) => <g key={i} transform={'translate('+p.x+' '+p.y+')'}>
              <circle r="4" fill="#5c94a5" className="solution-ice-particle" style={{animationDelay:-i*.17+'s'}}/>
            </g>)}
          </>}
          <Tap label="Look inside the floating ice" pressed={inside} onClick={()=>setInside(value=>!value)}>
            <rect x="-60" y="-60" width="120" height="120" fill="transparent"/>
            {!inside&&<>
              <path d="M-34 -38 L-24 -46 M28 29 L38 19" stroke="#fff" strokeWidth="5" strokeLinecap="round"/>
              <text y="4" textAnchor="middle" className="solution-small">Tap to look inside</text>
            </>}
          </Tap>
        </g>
        {inside&&<g transform="translate(332 108)">
          <rect x="-60" y="-60" width="120" height="120" rx="2" fill="#b4d6db" stroke="#799f9c" strokeDasharray="4 4"/>
          {waterParticles.map((p,i) => <g key={i} transform={'translate('+p.x+' '+p.y+')'}>
            <circle r="4" fill="#5c94a5" className="solution-liquid-particle" style={{animationDelay:-i*.3+'s'}}/>
          </g>)}
        </g>}
        <path d="M0 60 H470 V246 H0Z" fill="#70b3c5" opacity=".1" pointerEvents="none"/>
      </Beaker>
      <text x="175" y="65" textAnchor="middle" className="solution-label">Ice · less dense</text>
      <path d="M175 74 v37 m-4 -5 4 5 4 -5" fill="none" stroke="#6c9692" strokeWidth="1.6"/>
      <text x="377" y="285" textAnchor="middle" className="solution-label">Water · more dense</text>
      {inside&&<>
        <text x="175" y="285" textAnchor="middle" className="solution-small">More gaps between particles</text>
        <text x="377" y="307" textAnchor="middle" className="solution-small">Particles closer together</text>
      </>}
      {inside&&<text x="280" y="359" textAnchor="middle" className="solution-label">Same-sized views · ice contains less mass</text>}
    </svg>
  </Scene>;
}
