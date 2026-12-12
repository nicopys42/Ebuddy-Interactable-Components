import React, { useEffect, useRef, useState } from 'react';

export function InteractionPair({ first, second, x=280, y=35 }) {
  return <text x={x} y={y} textAnchor="middle" className="force-pair" aria-label={`Interacting objects: ${first} and ${second}`}>
    <tspan fill="#996b42">{first}</tspan><tspan> ↔ </tspan><tspan fill="#397b69">{second}</tspan>
  </text>;
}

export function useReturn(target, direct=false) {
  const [value,setValue]=useState(target);
  const state=useRef({value:target,speed:0});
  useEffect(()=>{
    if(direct || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state.current={value:target,speed:0};setValue(target);return;
    }
    let frame, previous;
    function tick(now) {
      const dt=previous===undefined?.016:Math.min(.032,(now-previous)/1000);
      previous=now;
      const s=state.current;
      s.speed+=((target-s.value)*75-s.speed*12)*dt;
      s.value+=s.speed*dt;
      if(Math.abs(target-s.value)<.05 && Math.abs(s.speed)<.1) {
        s.value=target;s.speed=0;setValue(target);return;
      }
      setValue(s.value);frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[target,direct]);
  return value;
}

export function Draggable({ label, position, onChange, onDrop, children }) {
  const drag=useRef(null), latest=useRef(position);
  latest.current=position;
  function point(event) {
    const matrix=event.currentTarget.ownerSVGElement.getScreenCTM();
    return matrix?new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse()):null;
  }
  function update(next) {
    const bounded={x:Math.max(35,Math.min(525,next.x)),y:Math.max(40,Math.min(290,next.y))};
    latest.current=bounded;onChange(bounded);
  }
  function finish(event,cancelled=false) {
    if(drag.current?.id!==event.pointerId) return;
    drag.current=null;onDrop?.(latest.current,cancelled);
  }
  return <g transform={`translate(${position.x} ${position.y})`} role="button" tabIndex="0" className="force-draggable"
    aria-label={label} onPointerDown={event=>{
      if(event.button!==0) return;
      const p=point(event);if(!p) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current={id:event.pointerId,dx:position.x-p.x,dy:position.y-p.y};
    }} onPointerMove={event=>{
      if(drag.current?.id!==event.pointerId) return;
      const p=point(event);if(p) update({x:p.x+drag.current.dx,y:p.y+drag.current.dy});
    }} onPointerUp={event=>finish(event)} onPointerCancel={event=>finish(event,true)} onLostPointerCapture={event=>finish(event,true)}
    onKeyDown={event=>{
      const directions={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};
      if(directions[event.key]) {
        event.preventDefault();const [dx,dy]=directions[event.key];update({x:position.x+dx,y:position.y+dy});
      } else if(event.key==='Enter'||event.key===' ') {event.preventDefault();onDrop?.(position,false);}
    }}>{children}</g>;
}

export function ForceArrow({ x,y,length,vertical=false,color='#b27142',label }) {
  if(Math.abs(length)<1) return null;
  const sign=Math.sign(length);
  return <g transform={`translate(${x} ${y})`}>
    <g transform={vertical?'rotate(90)':undefined} stroke={color} strokeWidth="3" fill="none">
      <path d={`M0 0 H${length} m${-sign*6} -5 ${sign*6} 5 ${-sign*6} 5`}/>
    </g>
    {label && <text x={vertical?12:length/2} y={vertical?length/2:-11} textAnchor={vertical?'start':'middle'} className="force-small">{label}</text>}
  </g>;
}

export function Hand({ x,y,flip=false }) {
  return <g transform={`translate(${x} ${y}) scale(${flip?-1:1} 1)`} aria-hidden="true">
    <path d="M46 -14 H20 L9 -22 Q2 -26 0 -20 L8 -7 H-9 Q-20 -8 -19 0 Q-20 7 -10 8 H0 L8 19 Q11 24 22 19 H46Z" fill="#e2b68e" stroke="#99745c" strokeWidth="1.5"/>
    <path d="M10 -5 H25 M10 3 H26 M13 11 H26" stroke="#ba8d6d" strokeWidth="1.2"/>
  </g>;
}
