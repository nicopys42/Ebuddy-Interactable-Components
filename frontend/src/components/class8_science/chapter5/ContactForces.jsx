import React, { useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { DragControl, Grip } from '../chapter10/OpticsControls.jsx';
import { ForceArrow, Hand, InteractionPair, useReturn } from './ForceTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

export function ShapeChange() {
  const [stretch,setStretch]=useState(0),[dragging,setDragging]=useState(false);
  const amount=useReturn(stretch,dragging);
  const release=()=>{setDragging(false);setStretch(0);};
  const rx=70+amount*.4, ry=4900/rx;
  const action=amount>10?'Pull · stretched':amount< -10?'Push · squeezed':'Push inwards or pull outwards';
  useObservation('shape', amount < -15,
    'Push the sides together. Watch the other dimension.',
    'Squeezing the ball changes its shape.');
  return <Scene source="Section 5.2 · pp. 64–65" title="Push or pull to change the shape">
    <svg className="force-art force-interactive" viewBox="0 0 560 340" role="group" onPointerUp={release} onPointerCancel={release}
      onKeyDown={event=>{if(event.target.getAttribute('role')==='slider'&&['Enter',' ','Escape'].includes(event.key)){event.preventDefault();release();}}}
      aria-label="The hand and ball interact: each exerts a force on the other. Drag either hand inward to squeeze the squishy ball, or outward to stretch it. Release to let it regain its shape.">
      <InteractionPair first="Hand" second="Squishy ball" y={30}/>
      <ellipse cx="280" cy="293" rx={92+Math.abs(amount)*.2} ry="7" fill="#dfdfcc"/>
      <ellipse cx="280" cy="166" rx={rx} ry={ry} fill="#96c3c4" stroke="#568c8d" strokeWidth="2.5"/>
      <path d={`M${280-rx*.57} ${166-ry*.16} Q${280-rx*.5} ${166-ry*.72} 267 ${166-ry*.76}`} fill="none" stroke="#e7eee0" strokeWidth="5" strokeLinecap="round"/>
      <Hand x={280-rx-4} y={166} flip/>
      <Hand x={280+rx+4} y={166}/>
      {Math.abs(amount)>10&&<>
        <ForceArrow x={168} y={103} length={amount>0?-33:33}/>
        <ForceArrow x={392} y={103} length={amount>0?33:-33}/>
      </>}
      {[false,true].map(left=><DragControl key={String(left)} label={left?'Shape with left hand':'Shape with right hand'}
        min={-65} max={95} value={stretch} valueText={`${action}. Press Enter to release.`} fromPoint={p=>left?(210-p.x)/.4:(p.x-350)/.4}
        onChange={setStretch} onDragStart={()=>setDragging(true)} onDragEnd={release}>
        <rect x={left?280-rx-63:280+rx} y="138" width="67" height="96" rx="9" fill="transparent"/>
        <Grip x={left?280-rx-27:280+rx+27} y={215}/>
      </DragControl>)}
      <text x="280" y="325" textAnchor="middle" className="force-small">{action}</text>
    </svg>
  </Scene>;
}
