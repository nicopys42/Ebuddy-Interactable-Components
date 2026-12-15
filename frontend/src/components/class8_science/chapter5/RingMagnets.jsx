import React, { useEffect, useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { DragControl, Grip } from '../chapter10/OpticsControls.jsx';
import { ForceArrow, Hand } from './ForceTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const contact=220;
function Ring({ y, flipped=false, showTop=true, upper=false }) {
  return <g transform={`translate(280 ${y})`} data-ring={upper?'upper':'lower'}>
    <path d="M-58 0 H58 V24 C58 34 32 42 0 42 C-32 42 -58 34 -58 24Z"
      fill={flipped?'#d49a83':'#8fb7bd'} stroke="#647e7a" strokeWidth="2"/>
    {showTop&&<g data-ring-top="true">
      <ellipse rx="58" ry="18" fill={flipped?'#8fb7bd':'#d49a83'} stroke="#647e7a" strokeWidth="2"/>
      <ellipse rx="13" ry="6" fill="#c9ae7c" stroke="#a38d65" strokeWidth="1.4"/>
      <text x="-34" y="4" textAnchor="middle" className="force-small">{flipped?'S':'N'}</text>
    </g>}
    <text x="32" y="32" textAnchor="middle" className="force-small">{flipped?'N':'S'}</text>
  </g>;
}

export default function RingMagnets() {
  const [like,setLike]=useState(true),[position,setPosition]=useState(106),[target,setTarget]=useState(null),[held,setHeld]=useState(false);
  const current=useRef(106),dragging=useRef(false);
  function move(next) {current.current=next;setPosition(next);}
  useEffect(()=>{
    if(target===null) return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) {move(target);return;}
    let frame,start;
    const from=current.current,falling=target>from;
    function tick(now) {
      start??=now;
      const p=Math.min(1,(now-start)/550),ease=falling?p*p:1-(1-p)**3;
      move(from+(target-from)*ease);
      if(p<1) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[target]);
  function release(force=false) {
    if(!dragging.current&&!force) return;
    dragging.current=false;
    if(like) {setHeld(false);setTarget(106);}
    else if(current.current>=contact-35) {setHeld(false);setTarget(contact);}
    else {setHeld(true);setTarget(null);}
  }
  function flip() {
    setTarget(null);setLike(old=>!old);setHeld(true);
  }
  const joined=position>=contact-.05;
  useObservation('rings', joined && !like && !held,
    'Flip the upper magnet, then bring the rings together.',
    'Unlike poles attract and the rings meet.');
  const status=held?(like?'Move the ring, then let go':'Lower the ring, then let go'):like?'Like poles repel · a gap remains':joined?'Unlike poles attract · the rings meet':'Unlike poles attract';
  return <Scene source="Magnetic force · Activity 5.5 · p. 69" title="Can a magnet float without touching?">
    <svg className="force-art force-interactive ring-magnets" viewBox="0 0 560 350" role="group"
      aria-label={like?'Like poles face each other. Move the upper ring and release it to see repulsion.':held?'Unlike poles face each other. The hand holds the upper ring. Lower it towards the other ring and release it.':joined?'Unlike poles face each other and the rings are stacked together.':'Unlike poles attract and the upper ring moves down.'}
      onPointerUp={()=>release()} onPointerCancel={()=>release()} onKeyDown={event=>{
        if(event.target.getAttribute('role')==='slider'&&(event.key==='Enter'||event.key===' ')){event.preventDefault();release(true);}
      }}>
      <ellipse cx="280" cy="307" rx="112" ry="13" fill="#d7c49a" stroke="#a38d65" strokeWidth="2"/>
      <path d="M274 307 V48 Q280 38 286 48 V307" fill="#c9ae7c" stroke="#a38d65" strokeWidth="2"/>
      <Ring y={244} showTop={!joined}/><Ring y={position} flipped={like} upper/>
      <path d={`M276 ${position-9} V48 Q280 44 284 48 V${position-9}`} fill="#c9ae7c" stroke="#a38d65" strokeWidth="1"/>
      <ForceArrow x={190} y={position+12} vertical length={like?-36:30} color="#5f8f82"/>
      <text x="177" y={position+(like?-2:31)} textAnchor="end" className="force-small">{like?'Repel':'Attract'}</text>
      {held&&<g pointerEvents="none"><Hand x={358} y={position+17}/></g>}
      <DragControl label="Move upper ring magnet" min={82} max={contact} value={Math.round(position)}
        valueText={`${like?'Like':'Unlike'} poles facing. Press Enter to release.`} fromPoint={p=>p.y}
        onChange={next=>{setTarget(null);move(next);setHeld(true);}}
        onDragStart={()=>{dragging.current=true;setTarget(null);setHeld(true);}} onDragEnd={()=>release()}>
        <rect x="214" y={position-52} width="132" height="99" rx="12" fill="transparent"/>
        <g transform={`translate(280 ${position-32}) rotate(90)`}><Grip x={0} y={0}/></g>
      </DragControl>
      <g role="button" tabIndex="0" className="force-tap" aria-label="Flip upper ring magnet" aria-pressed={!like}
        transform={`translate(448 ${position+2})`} onClick={flip} onKeyDown={event=>{
          if(event.key==='Enter'||event.key===' '){event.preventDefault();flip();}
        }}>
        <rect x="-23" y="-19" width="46" height="40" rx="10" fill="#eef0df" stroke="#7d9b8a"/>
        <path d="M-14 -3 C-9 -14 9 -14 14 -3 m-5 -3 5 3 0 -6 M14 3 C9 14 -9 14 -14 3 m5 3 -5 -3 0 6"
          fill="none" stroke="#467f6f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <text x="0" y="37" textAnchor="middle" className="force-small">Flip</text>
      </g>
      <text x="280" y="338" textAnchor="middle" className="force-small">{status}</text>
    </svg>
  </Scene>;
}
