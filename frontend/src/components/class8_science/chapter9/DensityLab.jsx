import React, { useEffect, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { playFeedback, useDiscovery } from './Discovery.jsx';
import { clamp, Moveable, Tap, useEase } from './SolutionTools.jsx';

const home={x:271,y:111};
function Stone() {
  return <g><path d="M-22 -10 L-9 -22 11 -20 25 -6 20 15 2 24 -18 14Z" fill="#939b8a" stroke="#697c6f" strokeWidth="1.7"/><path d="M-9 -18 L-2 -3 18 -6 M-2 -3 L-12 12 M-2 -3 L14 16" fill="none" stroke="#b8beab" strokeWidth="1.5"/></g>;
}

function Lab({onReset}) {
  const [position,setPosition]=useState(home),[dock,setDock]=useState('shelf'),[tare,setTare]=useState(0);
  const [mass,setMass]=useState(null),[volume,setVolume]=useState(null);
  const [baseline,setBaseline]=useState(false),[calculated,setCalculated]=useState(false);
  const [hint,setHint]=useState('');
  const load=2+(dock==='scale'?16.4:0),reading=load-tare;
  const immersed=dock==='water'?1:dock==='held'&&Math.abs(position.x-417)<29?clamp((position.y-173)/22.5):0;
  const level=useEase(50+immersed*5,300),surface=305-level*2.3;
  useEffect(()=>{if(dock==='scale'&&Math.abs(tare-2)<.001)setMass(16.4);},[dock,tare]);
  useEffect(()=>{if(baseline&&dock==='water'&&Math.abs(level-55)<.02)setVolume(5);},[baseline,dock,level]);
  const step = tare!==2 ? 0 : mass===null ? 1 : !baseline ? 2 : volume===null ? 3 : !calculated ? 4 : 5;
  const prompts = [
    'The empty dish has a mass too. Tap Tare to make the balance read zero.',
    'Drag the stone into the glowing outline on the balance.',
    'Before adding the stone, tap the water-level marker to save the starting volume.',
    'Now drag the same stone from the balance into the cylinder.',
    'You have its mass and volume. Divide mass by volume to find density.',
    'You found the stone’s density! Move it between the instruments to explore again.',
  ];
  useEffect(()=>{setHint('');if(step>0)playFeedback(true);},[step]);
  function drop(p,cancelled) {
    if(!cancelled&&p.x>57&&p.x<233&&p.y>163&&p.y<276) {setDock('scale');setPosition({x:144,y:214});setHint('');}
    else if(!cancelled&&p.x>373&&p.x<459&&p.y>66&&p.y<306) {
      if(baseline) {setDock('water');setPosition({x:417,y:245});setHint('');}
      else {
        setDock(mass===null?'shelf':'scale');setPosition(mass===null?home:{x:144,y:214});
        setHint(mass===null?'Start with the balance to measure mass.':'First tap the water-level marker to save 50 mL.');
      }
    } else {
      setDock(mass===null?'shelf':'scale');setPosition(mass===null?home:{x:144,y:214});
      if(!cancelled)setHint(step===1?'Drop the stone inside the outline on the balance.':step===3?'Lower the stone into the outlined cylinder.':'Try dropping the stone onto an instrument.');
    }
  }
  const measured=mass!==null&&volume!==null;
  useDiscovery('lab',calculated&&measured);
  const tareBalance=()=>{if(dock==='shelf'){setTare(2);setHint('');}else setHint('Move the stone off the balance before zeroing the empty dish.');};
  return <Scene source="Activities 9.3 and 9.7 · pp. 142, 146" title="Find the density of a mystery stone" prompt={hint||prompts[step]}>
    <div className="density-steps" aria-label={step===5?'All five steps completed':'Step '+(step+1)+' of 5'}>
      {['Zero','Weigh','Read water','Immerse','Find density'].map((name,i)=><span key={name}
        className={i<step?'is-complete':i===step?'is-current':''} aria-current={i===step?'step':undefined}>
        <i aria-hidden="true">{i<step?'✓':i+1}</i>{i===step||step===5?name:null}
      </span>)}
    </div>
    <svg className="solution-art" viewBox="0 0 560 385" role="group" aria-label="Zero the balance with its empty watch glass, then drag the stone onto it to measure mass. Lower the same stone into the measuring cylinder to find its volume from the rise in water level. Measurements stay in the record below.">
      <text x="280" y="32" textAnchor="middle" className="solution-small">{step===0?'An empty dish still reads 2.000 g':step===1?'The empty dish now reads 0.000 g':step===2?'✓ Mass saved · 16.400 g':step===3?'✓ Starting volume saved · 50 mL':measured?'✓ The stone raised the water by 5 mL':'One stone · two measurements'}</text>
      <path d="M29 324 H531" stroke="#d8ddcc" strokeWidth="2"/>
      <path d="M48 250 L72 233 H216 L239 250 V311 Q239 320 228 320 H59 Q48 320 48 309Z" fill="#bac8bc" stroke="#7c9286" strokeWidth="2"/>
      <ellipse cx="144" cy="237" rx="76" ry="12" fill="#dce4d7" stroke="#82978b" strokeWidth="2"/>
      <path d="M91 230 Q144 246 198 230 Q144 251 91 230Z" fill="#dcece3" stroke="#91aaa0" strokeWidth="1.5"/>
      <rect x="64" y="266" width="123" height="35" rx="4" fill="#3c5449"/>
      <text x="176" y="290" textAnchor="end" className="solution-display">{reading.toFixed(3)} g</text>
      {step===0&&<g pointerEvents="none">
        <rect className="density-next" x="186" y="259" width="52" height="48" rx="9" fill="#f6e4ba" stroke="#b6823d" strokeWidth="2"/>
        <path d="M212 244 v10 m-4 -5 4 5 4 -5" fill="none" stroke="#93632e" strokeWidth="2"/>
        <text x="212" y="234" textAnchor="middle" className="solution-small">Tap Tare</text>
      </g>}
      <Tap label="Tare balance" x={212} y={283} onClick={tareBalance}>
        <rect x="-19" y="-17" width="38" height="34" rx="5" fill="#e7eddd" stroke="#8fa497"/><text y="4" textAnchor="middle" className="solution-tiny">Tare</text>
      </Tap>
      {dock==='scale'&&tare!==2&&<text x="144" y="191" textAnchor="middle" className="solution-small">Zero the empty dish first</text>}
      <text x="144" y="350" textAnchor="middle" className="solution-small">Digital balance</text>
      <g opacity={step<2?.38:1}>
      <path d="M385 64 V299 Q385 308 396 308 H438 Q449 308 449 299 V64" fill="#edf3e9" stroke="#829f9d" strokeWidth="2.5"/>
      <path d={`M388 ${surface-3} Q417 ${surface+3} 446 ${surface-3} V299 Q446 305 438 305 H396 Q388 305 388 299Z`} fill="#b3d6dc"/>
      <path d={`M388 ${surface-3} Q417 ${surface+3} 446 ${surface-3}`} stroke="#6f9fa6" fill="none" strokeWidth="1.6"/>
      {Array.from({length:101},(_,v)=><path key={v} d={`M${v%10===0?430:438} ${305-v*2.3} H447`} stroke="#78948a" strokeWidth={v%10===0?1.1:.65}/>)}
      {[20,40,60,80,100].map(v=><text key={v} x="457" y={309-v*2.3} className="solution-tiny">{v}</text>)}
      <path d="M388 190 H446" stroke="#a68755" strokeDasharray="3 3" strokeWidth="1.3"/>
      <text x="372" y="194" textAnchor="end" className="solution-small">50</text>
      <path d={`M449 ${surface} H488`} stroke="#467c70" strokeWidth="1.3"/>
      <text x="492" y={surface+4} className="solution-small">{Math.abs(level-Math.round(level))<.02?Math.round(level):level.toFixed(1)} mL</text>
      <ellipse cx="417" cy="64" rx="32" ry="6" fill="none" stroke="#829f9d" strokeWidth="1.5"/>
      <ellipse cx="417" cy="313" rx="48" ry="8" fill="#d1ded3" stroke="#829f9d" strokeWidth="1.5"/>
      <text x="417" y="350" textAnchor="middle" className="solution-small">Measuring cylinder</text>
      </g>
      {step===2&&<Tap label="Save starting water volume" x={417} y={190} onClick={()=>{setBaseline(true);setHint('');}}>
        <rect className="density-next" x="-65" y="-25" width="147" height="50" rx="10" fill="#ecf4e7" fillOpacity=".8" stroke="#568b75" strokeWidth="2"/>
        <path d="M-28 0 Q0 6 29 0" fill="none" stroke="#3b897e" strokeWidth="2"/>
        <text y="-34" textAnchor="middle" className="solution-small">Tap to save 50 mL ↓</text>
        <rect x="-80" y="-54" width="164" height="82" rx="10" fill="transparent"/>
      </Tap>}
      {step===1&&<g pointerEvents="none">
        <ellipse className="density-next" cx="144" cy="214" rx="34" ry="26" fill="#dfeee0" fillOpacity=".5" stroke="#568b75" strokeWidth="2" strokeDasharray="5 4"/>
        <path d="M251 139 Q210 155 174 188 m0 -8 0 8 8 -2" className="solution-guide"/>
        <text x="271" y="76" textAnchor="middle" className="solution-small">Drag the stone ↓</text>
      </g>}
      {step===3&&<g pointerEvents="none">
        <rect className="density-next" x="375" y="62" width="84" height="248" rx="15" fill="none" stroke="#568b75" strokeWidth="2" strokeDasharray="5 4"/>
        <path d="M171 193 Q271 92 374 135 m-9 -5 9 5 -9 4" className="solution-guide"/>
        <text x="271" y="76" textAnchor="middle" className="solution-small">Same stone → water</text>
      </g>}
      {dock==='water'&&<path d={`M417 49 V${position.y-22}`} stroke="#758a7d" strokeWidth="1.3"/>}
      {step===0?<g transform={`translate(${position.x} ${position.y})`}><Stone/></g>:<Moveable label="Move the stone" description="Use arrow keys to move; Enter drops the stone onto an instrument." position={position} onChange={setPosition}
        onPickUp={()=>setDock('held')} onDrop={drop} bounds={{left:39,right:494,top:59,bottom:291}}>
        <Stone/><circle r="31" fill="transparent"/>
      </Moveable>}
      {dock==='water'&&<path d="M388 190 H446 V299 Q446 305 438 305 H396 Q388 305 388 299Z" fill="#70b3c5" opacity=".12" pointerEvents="none"/>}
    </svg>
    <div className="solution-record" aria-live="polite">
      {mass!==null&&<p>✓ Mass<strong>{mass.toFixed(3)} g</strong></p>}
      {baseline&&<p>{volume===null?'✓ Starting volume':'✓ Stone’s volume'}<strong>{volume===null?'50 mL':'55 − 50 = 5 cm³'}</strong>{volume!==null&&<span>1 mL of displaced water = 1 cm³</span>}</p>}
      {measured&&<p className="solution-equation">Density = mass ÷ volume<br/>16.400 g ÷ 5 cm³{calculated&&<> = <strong>3.28 g/cm³</strong><span>3.28 times the density of water.</span></>}</p>}
    </div>
    {measured&&!calculated&&<button type="button" className="density-calculate" onClick={()=>setCalculated(true)}>Find the density →</button>}
    <button type="button" className="solution-reset" onClick={onReset}>↻ {calculated?'Try again':'Reset the lab'}</button>
  </Scene>;
}

export default function DensityLab() {
  const [trial,setTrial]=useState(0);
  return <Lab key={trial} onReset={()=>setTrial(t=>t+1)}/>;
}
