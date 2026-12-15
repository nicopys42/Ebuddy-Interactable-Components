import React, { useEffect, useId, useRef, useState } from 'react';
import { GuidedScene as Scene, useDiscovery } from './Discovery.jsx';
import './chapter9.css';

const bowl={x:104,y:280}, centre={x:370,y:236}, home={x:104,y:158};
// Qualitative spoonfuls, not a measured solubility or a prescribed spoon size.
const capacity=3.3, fullStir=4*Math.PI;
const glass='M262 88 L274 315 Q275 329 291 329 H450 Q465 329 467 315 L479 88';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const grains=Array.from({length:64},(_,i)=>({x:((i*37+i*i*13)%101)/100-.5,y:((i*19+7)%67)/67}));

function angleAt(p) {
  const x=(p.x-centre.x)/58,y=(p.y-centre.y)/44,r=Math.hypot(x,y);
  return r>.3&&r<1.45?Math.atan2(y,x):null;
}

function Experiment() {
  const clip=useId(),arrow=useId();
  const initial={phase:'scoop',spoon:home,added:0,dissolved:0,base:0,turn:0,falling:false,origin:centre,stirring:false};
  const [state,setState]=useState(initial),current=useRef(initial),drag=useRef(null);
  const reduced=useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches).current;
  const s=state, saturated=s.added>capacity&&s.phase==='ready';
  useDiscovery('saturation',saturated);
  function update(change) {
    current.current={...current.current,...change};setState(current.current);
  }
  useEffect(()=>{
    if(!state.falling) return;
    const timer=setTimeout(()=>update({falling:false}),900);
    return ()=>clearTimeout(timer);
  },[state.added,state.falling]);

  function stir(delta) {
    const v=current.current;
    if(!['mix','ready'].includes(v.phase)) return;
    const turn=Math.min(fullStir,v.turn+Math.abs(delta));
    const progress=clamp((turn-Math.PI)/(fullStir-Math.PI),0,1);
    const target=Math.min(v.added,capacity);
    update({turn,dissolved:v.base+(target-v.base)*progress,phase:turn>=fullStir?'ready':'mix',stirring:true});
  }
  function move(p,previousAngle) {
    const next={x:clamp(p.x,38,493),y:clamp(p.y,83,313)};
    update({spoon:next});
    const angle=angleAt(next);
    if(angle!==null&&previousAngle!==null) {
      const delta=Math.atan2(Math.sin(angle-previousAngle),Math.cos(angle-previousAngle));
      if(Math.abs(delta)<Math.PI/2) stir(delta);
    }
    return angle;
  }
  function land(p) {
    const v=current.current;
    if(v.phase!=='mix'&&v.phase!=='loaded'&&Math.abs(p.x-bowl.x)<61&&Math.abs(p.y-bowl.y)<38) {
      update({phase:'loaded',spoon:{x:bowl.x,y:bowl.y-10}});
    } else if(v.phase==='loaded'&&p.x>277&&p.x<465&&p.y>112&&p.y<307) {
      update({phase:'mix',added:v.added+1,base:v.dissolved,turn:0,falling:!reduced,origin:p,spoon:{x:centre.x-58,y:centre.y}});
    }
  }
  function point(e) {
    const matrix=e.currentTarget.ownerSVGElement.getScreenCTM();
    return matrix?new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()):null;
  }
  function start(e) {
    if(e.button!==0||drag.current) return;
    const p=point(e);if(!p) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current={id:e.pointerId,dx:p.x-current.current.spoon.x,dy:p.y-current.current.spoon.y,angle:angleAt(current.current.spoon)};
  }
  function pointerMove(e) {
    if(drag.current?.id!==e.pointerId) return;
    const p=point(e);if(!p) return;
    drag.current.angle=move({x:p.x-drag.current.dx,y:p.y-drag.current.dy},drag.current.angle);
  }
  function finish(e,cancelled=false) {
    if(drag.current?.id!==e.pointerId) return;
    if(!cancelled) land(current.current.spoon);
    drag.current=null;update({stirring:false});
  }
  function keyDown(e) {
    const v=current.current;
    if(e.key==='Enter'||e.key===' ') {
      e.preventDefault();
      if(v.phase==='scoop'||v.phase==='ready') land(bowl);
      else if(v.phase==='loaded') land(centre);
    } else if(['ArrowLeft','ArrowRight'].includes(e.key)&&['mix','ready'].includes(v.phase)) {
      e.preventDefault();
      const delta=e.key==='ArrowLeft'?-Math.PI/6:Math.PI/6;
      const angle=(angleAt(v.spoon)??Math.PI)+delta;
      update({spoon:{x:centre.x+58*Math.cos(angle),y:centre.y+44*Math.sin(angle)}});stir(delta);
    } else {
      const direction={ArrowLeft:[-13,0],ArrowRight:[13,0],ArrowUp:[0,-13],ArrowDown:[0,13]}[e.key];
      if(direction) {e.preventDefault();move({x:v.spoon.x+direction[0],y:v.spoon.y+direction[1]},null);}
    }
  }

  const residue=Math.max(0,s.added-s.dissolved-(s.falling?1:0));
  const width=Math.min(135,60+residue*12),height=Math.min(44,residue*15);
  const cue=s.phase==='scoop'?'Scoop salt':s.phase==='loaded'?'Add to water':s.phase==='mix'?'Stir in circles':saturated?'Try stirring again':'Add another spoonful';
  const status=saturated?'Saturated at this temperature':s.phase==='ready'?'Unsaturated solution':'';
  return <svg className="solution-art" viewBox="0 0 560 405" role="group" aria-label="Scoop salt into the water and stir with the spoon. Keep adding spoonfuls to find out whether all the salt dissolves. The amount of water and temperature stay the same.">
    <defs>
      <clipPath id={clip}><path d={glass}/></clipPath>
      <marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="#69938b"/></marker>
    </defs>
    <text x="370" y="37" textAnchor="middle" className="solution-small">Same water · same temperature</text>
    <path d="M35 335 H520" stroke="#d8ddcc" strokeWidth="2"/>
    <g transform={`translate(${bowl.x} ${bowl.y})`}>
      <ellipse cy="42" rx="69" ry="6" fill="#dcd7c5"/>
      <path d="M-65 0 Q-57 43 0 43 Q57 43 65 0" fill="#d9bc99" stroke="#9c8266" strokeWidth="2"/>
      <ellipse rx="65" ry="17" fill="#f6e8d0" stroke="#9c8266" strokeWidth="2"/>
      <path d="M-55 0 Q-34 -10 -16 -25 Q3 -40 22 -22 Q40 -10 55 0 Q6 15 -55 0Z" fill="#fff9e9" stroke="#c9bda2" strokeWidth="1.4"/>
      {grains.slice(0,17).map((g,i)=><rect key={i} x={g.x*84} y={-g.y*14} width="3" height="3" fill="#e3d8b9" transform={`rotate(${i*11} ${g.x*84} ${-g.y*14})`}/>)}
    </g>
    <text x="104" y="365" textAnchor="middle" className="solution-label">Salt</text>
    <path d={glass} fill="#eff5ec" stroke="#829f9d" strokeWidth="2.8"/>
    <g clipPath={`url(#${clip})`}>
      <path d="M261 150 H480 V334 H261Z" fill="#b3d6dc"/>
      <path d="M262 150 Q316 146 370 150 T479 150" stroke="#6f9fa6" fill="none" strokeWidth="2"/>
      {s.stirring&&<g className="solution-water-swirls" fill="none" stroke="#7eb5bc" strokeWidth="1.5">
        <path d="M290 211 Q368 191 445 212 M302 259 Q367 282 435 260"/>
      </g>}
      <g opacity={Math.min(1,residue*1.4)} data-testid="undissolved-salt">
        <path d={`M293 326 Q${centre.x-35} ${326-height*1.5} ${centre.x} ${326-height} Q${centre.x+32} ${326-height*1.3} 448 326Z`} fill="#f5efd9"/>
        {grains.map((g,i)=><rect key={i} x={centre.x+g.x*width} y={323-g.y*height*(1-Math.abs(g.x))} width="3.4" height="3.4" rx=".5" fill="#fff9e9" stroke="#b8ac8f" strokeWidth=".6"/>)}
      </g>
      {s.falling&&<g key={s.added} aria-hidden="true">{grains.slice(0,18).map((g,i)=>{
        const x=centre.x+g.x*70,y=318-g.y*12;
        return <rect key={i} x={x} y={y} width="4" height="4" rx=".5" fill="#fff9e9" stroke="#b8ac8f" strokeWidth=".6" className="solution-falling-salt"
          style={{'--drop-x':`${s.origin.x+g.x*24-x}px`,'--drop-y':`${s.origin.y-y}px`,animationDelay:`${i*.007}s`}}/>;
      })}</g>}
      <path d="M275 111 L284 305" stroke="#eefaf5" strokeWidth="4" opacity=".75" strokeLinecap="round"/>
    </g>
    <path d="M262 88 Q370 68 479 88 M262 88 Q370 105 479 88" fill="none" stroke="#829f9d" strokeWidth="1.6"/>
    {s.phase==='scoop'&&<path d="M91 186 Q70 212 92 244" className="solution-guide" markerEnd={`url(#${arrow})`}/>}
    {s.phase==='loaded'&&<path d="M158 251 Q217 127 302 126" className="solution-guide" markerEnd={`url(#${arrow})`}/>}
    {s.phase==='mix'&&<path d="M326 222 A49 33 0 1 1 346 266" className="solution-guide" markerEnd={`url(#${arrow})`}/>}
    {(s.phase==='scoop'||s.phase==='loaded')&&<text x={s.phase==='scoop'?104:194} y={s.phase==='scoop'?72:99} textAnchor="middle" className="solution-small">{cue}</text>}
    {['mix','ready'].includes(s.phase)&&<text x="370" y="119" textAnchor="middle" className="solution-small">{cue}</text>}
    <g transform={`translate(${s.spoon.x} ${s.spoon.y})`} className="solution-spoon" role="button" tabIndex="0" aria-label="Salt spoon"
      aria-description={s.phase==='scoop'||s.phase==='ready'?'Press Enter to scoop salt.':s.phase==='loaded'?'Press Enter to add the spoonful to water.':'Use the left and right arrow keys to stir. After stirring, press Enter to scoop more salt.'}
      onPointerDown={start} onPointerMove={pointerMove} onPointerUp={finish} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)}
      onKeyDown={keyDown} onKeyUp={()=>update({stirring:false})} onBlur={()=>update({stirring:false})}>
      <path d="M8 -4 L61 -74" stroke="#78918e" strokeWidth="11" strokeLinecap="round"/>
      <path d="M12 -9 L59 -71" stroke="#e6eeea" strokeWidth="3" strokeLinecap="round"/>
      <ellipse rx="23" ry="12" transform="rotate(-12)" fill="#dce8e2" stroke="#78918e" strokeWidth="2.4"/>
      {s.phase==='loaded'&&<path d="M-18 0 Q-12 -8 -3 -13 Q8 -16 18 -4 Q3 8 -18 0Z" fill="#fff9e9" stroke="#c6b99b" strokeWidth="1.2"/>}
      <path d="M-15 2 Q-10 8 -3 6" stroke="white" strokeWidth="2.3" fill="none" strokeLinecap="round"/>
      <path d="M4 -1 L61 -74" stroke="transparent" strokeWidth="34"/>
      <ellipse rx="28" ry="22" fill="transparent"/>
    </g>
    <text x="370" y="363" textAnchor="middle" className="solution-label" role="status">{status||'Water'}</text>
    {saturated&&<text x="370" y="386" textAnchor="middle" className="solution-small">More stirring still leaves salt behind.</text>}
  </svg>;
}

export default function Saturation() {
  const [trial,setTrial]=useState(0);
  return <Scene source="Activity 9.1 · pp. 136–137" title="Will every spoonful of salt dissolve?">
    <Experiment key={trial}/>
    <button type="button" className="solution-reset" onClick={()=>setTrial(value=>value+1)}>↻ Start again</button>
  </Scene>;
}
