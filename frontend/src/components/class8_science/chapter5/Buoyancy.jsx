import React, { useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { DragControl, Grip } from '../chapter10/OpticsControls.jsx';
import { ForceArrow, useReturn } from './ForceTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

export default function Buoyancy() {
  const [push,setPush]=useState(0),[dragging,setDragging]=useState(false);
  const depth=useReturn(push,dragging), top=95+depth;
  const release=()=>{setDragging(false);setPush(0);};
  const up=Math.min(1,Math.max(0,(top+64-130)/64))*53;
  useObservation('bottle', depth > 30,
    'Push the floating bottle farther under. Watch the upward arrow.',
    'Displacing more water increases the upthrust on the bottle.');
  return <Scene source="Activity 5.13 · p. 76" title="Push the sealed bottle down, then let go">
    <svg className="force-art force-interactive" viewBox="0 0 560 345" role="group" onPointerUp={release} onPointerCancel={release}
      onKeyDown={event=>{if(event.target.getAttribute('role')==='slider'&&['Enter',' ','Escape'].includes(event.key)){event.preventDefault();release();}}}
      aria-label="A sealed, air-filled bottle floats in water. Push it down and release it. Water pushes it back up. At rest afloat, upward buoyant force balances downward weight.">
      <path d="M126 70 V282 Q126 299 146 299 H414 Q434 299 434 282 V70" fill="#edf1e4" stroke="#809c91" strokeWidth="4"/>
      <path d="M129 130 H431 V282 Q431 296 414 296 H146 Q129 296 129 282Z" fill="#acd3db"/>
      <path d="M129 130 H431" stroke="#639aa9" strokeWidth="2"/>
      <g transform={`translate(280 ${top})`}>
        <path d="M-12 3 H12 V13 Q22 18 22 27 V58 Q22 64 15 64 H-15 Q-22 64 -22 58 V27 Q-22 18 -12 13Z" fill="#e8eee0" fillOpacity=".7" stroke="#6f9994" strokeWidth="2"/>
        <rect x="-14" y="-2" width="28" height="9" rx="2" fill="#ab9271" stroke="#8e795a"/>
        <path d="M-14 34 H14 M-14 44 H14 M-14 54 H14" stroke="#b0c4b9" fill="none"/>
        <ForceArrow x={-70} y={31} vertical length={-up} color="#508a81"/>
        <text x="-78" y={35-up/2} textAnchor="end" className="force-small">Upthrust</text>
        <ForceArrow x={64} y={13} vertical length={24} label="Weight"/>
      </g>
      <DragControl label="Push bottle into water" min={0} max={115} value={push} valueText="Press Enter to release the bottle." fromPoint={p=>p.y-112} onChange={setPush}
        onDragStart={()=>setDragging(true)} onDragEnd={release}>
        <rect x="250" y={top-12} width="60" height="85" rx="15" fill="transparent"/>
        <g transform={`translate(280 ${top+34}) rotate(90)`}><Grip x={0} y={0}/></g>
      </DragControl>
      <text x="280" y="328" textAnchor="middle" className="force-small">{push>.3||dragging?'Water pushes upwards':Math.abs(depth)<.3?'Floating · upthrust balances weight':'The bottle rises back to the surface'}</text>
    </svg>
    <p className="force-result"><strong>Archimedes’ principle:</strong> Upthrust equals the weight of the liquid displaced by the object.</p>
  </Scene>;
}
