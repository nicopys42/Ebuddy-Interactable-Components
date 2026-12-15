import React, { useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { useDiscovery } from './Discovery.jsx';
import { clamp, Moveable, specks, Tap } from './SolutionTools.jsx';

export function PressureDensity() {
  const [push,setPush] = useState(0);
  const volume = 1-push*.005;
  const pressure = 1/volume;
  const density = 1.2/volume;
  const top = 300-volume*170;
  const needleAngle = (-120+(pressure-1)*240)*Math.PI/180;
  const halfVolume = push===100;
  useDiscovery('pressure',halfVolume);
  return <Scene source="Section 9.5.3 · p. 148" title="Can pressure make the same air denser?"
    prompt={halfVolume?'Half the volume doubles the air’s density. The same pressure change barely alters the density of water or a solid.'
      : 'Drag the handle down. Watch the pressure, particle spacing and density.'}>
    <svg className="solution-art" viewBox="0 0 560 430" role="group"
      aria-label="A sealed air chamber held at constant temperature. Push the piston down to increase pressure. The same forty particles and mass stay inside, while volume falls and density rises.">
      <text x="280" y="33" textAnchor="middle" className="solution-small">Sealed air · temperature stays at 20 °C</text>
      <g transform="translate(75 181)">
        <text y="-68" textAnchor="middle" className="solution-label">Pressure</text>
        <circle r="43" fill="#e6eee3" stroke="#90a79a" strokeWidth="2"/>
        {[-120,-60,0,60,120].map(angle=>{
          const a=angle*Math.PI/180;
          return <path key={angle} d={'M'+Math.sin(a)*33+' '+(-Math.cos(a)*33)+' L'+Math.sin(a)*38+' '+(-Math.cos(a)*38)}
            stroke="#7d9a8d" strokeWidth="1.7"/>;
        })}
        <path d={'M0 0 L'+Math.sin(needleAngle)*30+' '+(-Math.cos(needleAngle)*30)}
          stroke="#b57b36" strokeWidth="3" strokeLinecap="round"/>
        <circle r="4" fill="#6e8c7e"/>
        <text x="-30" y="61" textAnchor="middle" className="solution-small">1×</text>
        <text x="30" y="61" textAnchor="middle" className="solution-small">2×</text>
        <text y="90" textAnchor="middle" className="solution-label">{pressure.toFixed(2)}×</text>
        <text y="110" textAnchor="middle" className="solution-tiny">starting pressure</text>
      </g>
      <path d="M143 68 V300 Q143 307 152 307 H409 Q418 307 418 300 V68" fill="#edf3e9" stroke="#829f9d" strokeWidth="3"/>
      <rect x="146" y={top+9} width="269" height={291-top} fill="#d1e3df"/>
      {specks.slice(0,40).map((p,i)=><g key={i} data-pressure-particle={i}
        transform={'translate('+(160+p.x*240)+' '+(top+23+p.y*(263-top))+')'}>
        <circle r="3.8" className="solution-gas-particle" fill="#5f8b91"
          style={{animationDelay:-i*.13+'s',animationDuration:'2.6s'}}/>
      </g>)}
      {push>0&&<path d="M147 130 H414" stroke="#90a99a" strokeDasharray="4 5" fill="none"/>}
      <path d={'M147 '+top+' H414 V'+(top+10)+' H147Z'} fill="#9cad9e" stroke="#718b7d" strokeWidth="2"/>
      <path d={'M280 '+top+' V'+(top-29)+' M243 '+(top-29)+' H317'} fill="none" stroke="#748e7e" strokeWidth="7" strokeLinecap="round"/>
      <Moveable label="Compress the air" description="Drag down to compress. Arrow Down increases pressure; Arrow Up decreases it."
        position={{x:280,y:top-29}} onChange={p=>setPush(Math.round(clamp((p.y-101)/85)*50)*2)}
        bounds={{left:280,right:280,top:101,bottom:186}}>
        <rect className={push===0?'density-next':''} x="-46" y="-17" width="92" height="36" rx="9" fill="#e1e9d8" stroke="#6a967e" strokeWidth="1.7"/>
        <path d="M-15 -4 l5 5 5 -5 M5 -4 l5 5 5 -5" stroke="#477969" strokeWidth="2" fill="none"/>
      </Moveable>
      <path d={'M280 '+(top-65)+' v15 m-4 -5 4 5 4 -5'} fill="none" stroke="#a2733c" strokeWidth="2" pointerEvents="none"/>
      <path d="M428 130 H449 M428 215 H449" stroke="#8fa69b" strokeWidth="1.5"/>
      <text x="459" y="134" className="solution-small">1 L</text>
      <text x="459" y="219" className="solution-small">0.5 L</text>
      <Tap label="Reset air pressure" x={280} y={337} onClick={()=>setPush(0)}>
        <rect x="-43" y="-17" width="86" height="34" rx="17" fill="#e7eedf" stroke="#92ab9b"/>
        <text y="4" textAnchor="middle" className="solution-small">↻ Reset</text>
      </Tap>
      {[['Mass','1.20 g'],['Volume',volume.toFixed(2)+' L'],['Density',density.toFixed(2)+' g/L']].map(([label,value],i)=><g key={label}>
        <text x={100+i*180} y="383" textAnchor="middle" className="solution-small">{label}</text>
        <text x={100+i*180} y="408" textAnchor="middle" className="solution-label">{value}</text>
      </g>)}
    </svg>
  </Scene>;
}
