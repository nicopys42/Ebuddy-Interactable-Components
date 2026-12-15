import React, { useRef, useState } from 'react';
import { Scene, useTimeline } from '../chapter2/LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const parked = {x:280,y:271};
const target = {x:280,y:139};

function Balloon({ right, progress }) {
  const amount = right?.1+.45*progress:1-.45*progress;
  const radius = 66*Math.cbrt(amount);
  const flip = right?-1:1;
  return <g transform={`translate(${right?410:150} 139) scale(${flip} 1)`}>
    <path d={`M83 -6 H${radius-2} C${radius-8} ${-radius*.65} ${radius*.45} ${-radius} 0 ${-radius}
      C${-radius*1.35} ${-radius} ${-radius*1.35} ${radius} 0 ${radius}
      C${radius*.45} ${radius} ${radius-8} ${radius*.65} ${radius-2} 6 H83Z`}
      fill={right?'#e9bb75':'#82b7b9'} stroke={right?'#ac7c3e':'#4f898b'} strokeWidth="2"/>
    <path d={`M${-radius*.6} ${-radius*.2} Q${-radius*.65} ${-radius*.65} ${-radius*.1} ${-radius*.72}`}
      fill="none" stroke="#fff5d5" strokeWidth="3" strokeLinecap="round" opacity=".6"/>
  </g>;
}

export default function BalloonTransfer() {
  const [connected,setConnected] = useState(false);
  const [pipe,setPipe] = useState(parked);
  const dragging = useRef(null);
  const clock = useTimeline(9000);
  const t = clock.progress;
  const end = t===1;
  useObservation('pipe', connected && end,
    'Join the balloons. Watch for the moment the flow stops.',
    'Air flows from higher to lower pressure until the pressures match.');
  function connect() {
    if (connected) return;
    setPipe(target);
    setConnected(true);
    clock.toggle();
  }
  function point(event) {
    const matrix=event.currentTarget.ownerSVGElement.getScreenCTM();
    return matrix?new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse()):null;
  }
  function start(event) {
    if(connected || event.button!==0) return;
    const p=point(event);
    if(!p) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current={id:event.pointerId,dx:p.x-pipe.x,dy:p.y-pipe.y};
  }
  function move(event) {
    if(dragging.current?.id!==event.pointerId) return;
    const p=point(event);
    if(!p) return;
    setPipe({x:Math.max(50,Math.min(510,p.x-dragging.current.dx)),y:Math.max(40,Math.min(277,p.y-dragging.current.dy))});
  }
  function finish(event,cancelled=false) {
    if(dragging.current?.id!==event.pointerId) return;
    const p=point(event);
    const near=p && Math.hypot(p.x-dragging.current.dx-target.x,p.y-dragging.current.dy-target.y)<38;
    dragging.current=null;
    if(!cancelled && near) connect();
    else setPipe(parked);
  }
  function reset() {
    clock.seek(0);setConnected(false);setPipe(parked);
  }
  return <Scene source="Activity 6.5 · p. 88" title="Air moves from higher pressure to lower pressure">
    <svg className="pressure-art pressure-drag-art" viewBox="0 0 560 314" role="group" aria-label={connected?end?'The pressures are equal and air flow stops.':'Air flows from the left balloon into the right balloon.':'Pipe below two balloons. Drag it into the gap between the balloon necks.'}>
      <Balloon progress={t}/><Balloon right progress={t}/>
      <text x="150" y="35" textAnchor="middle" className="pressure-strong">{end?'Equal pressure':'Higher pressure'}</text>
      <text x="410" y="35" textAnchor="middle" className="pressure-strong">{end?'Equal pressure':'Lower pressure'}</text>
      {!connected && <rect x="230" y="129" width="100" height="20" rx="7" fill="none" stroke="#71968b" strokeWidth="2" strokeDasharray="5 4"/>}
      <g transform={`translate(${pipe.x} ${pipe.y})`} role={connected?undefined:'button'} tabIndex={connected?undefined:0}
        aria-label="Connect the balloons with the pipe" className={connected?'':'pressure-pipe'}
        onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={e=>finish(e,true)}
        onLostPointerCapture={e=>finish(e,true)}
        onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();connect()}}}>
        <rect x="-50" y="-8" width="100" height="16" rx="5" fill="#d6e3d1" stroke="#6d9282" strokeWidth="2"/>
        <path d="M-46 -3 H46" stroke="#f4f7e7" strokeWidth="2"/>
        <rect x="-55" y="-20" width="110" height="40" rx="9" fill="transparent"/>
      </g>
      {connected && !end && <g stroke="#487969" fill="none" strokeWidth="2">
        <path d="M246 112 H314 m-7 -4 7 4 -7 4"/>
        {[0,1,2,3].map(i=><circle key={i} cx={233+94*((t*10+i/4)%1)} cy="140" r="2.5" fill="#477c87" stroke="none"/>)}
      </g>}
      {(!connected || end) && <text x="280" y={connected?284:306} textAnchor="middle" className="pressure-small">{end?'Equal pressure · flow stops':'Drag pipe ↑'}</text>}
    </svg>
    {connected && <div className="pressure-actions">
      {!end && <button type="button" onClick={clock.toggle}>{clock.playing?'Pause':'Continue'}</button>}
      <button type="button" onClick={reset}>Start again</button>
    </div>}
  </Scene>;
}
