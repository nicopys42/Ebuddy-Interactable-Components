import React, { useEffect, useId, useRef, useState } from 'react';

export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const specks=Array.from({length:72},(_,i)=>({x:((i*43+i*i*7+19)%101)/100,y:((i*31+i*i*3+13)%97)/96}));

// Monotonic transitions keep liquid levels and dissolved amounts inside their bounds.
export function useEase(target,duration=800) {
  const [value,setValue]=useState(target),current=useRef(target);
  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) {current.current=target;setValue(target);return;}
    const from=current.current,start=performance.now();let frame;
    function tick(now) {
      const t=clamp((now-start)/duration),next=from+(target-from)*(1-(1-t)**3);
      current.current=next;setValue(next);
      if(t<1) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(frame);
  },[target,duration]);
  return value;
}

export function Tap({label,x=0,y=0,onClick,children,pressed}) {
  return <g transform={`translate(${x} ${y})`} role="button" tabIndex="0" aria-label={label} aria-pressed={pressed}
    className="solution-tap" onClick={onClick} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onClick();}}}>{children}</g>;
}

export function Moveable({label,description,position,onChange,onDrop,onPickUp,bounds={left:25,right:535,top:40,bottom:320},children}) {
  const drag=useRef(null),latest=useRef(position);latest.current=position;
  function at(e) {
    const matrix=e.currentTarget.ownerSVGElement.getScreenCTM();
    return matrix?new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()):null;
  }
  function move(p) {
    latest.current={x:clamp(p.x,bounds.left,bounds.right),y:clamp(p.y,bounds.top,bounds.bottom)};
    onChange(latest.current);
  }
  function end(e,cancelled=false) {
    if(drag.current?.id!==e.pointerId) return;
    drag.current=null;onDrop?.(latest.current,cancelled);
  }
  return <g transform={`translate(${position.x} ${position.y})`} role="button" tabIndex="0" aria-label={label} aria-description={description}
    className="solution-moveable" onPointerDown={e=>{
      if(e.button!==0||drag.current) return;
      const p=at(e);if(!p) return;
      e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,dx:position.x-p.x,dy:position.y-p.y};onPickUp?.();
    }} onPointerMove={e=>{if(drag.current?.id!==e.pointerId)return;const p=at(e);if(p)move({x:p.x-drag.current.dx,y:p.y-drag.current.dy});}}
    onPointerUp={e=>end(e)} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}
    onKeyDown={e=>{
      const direction={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];
      if(direction){e.preventDefault();onPickUp?.();move({x:position.x+direction[0],y:position.y+direction[1]});}
      if(e.key==='Enter'||e.key===' '){e.preventDefault();onDrop?.(latest.current,false);}
    }}>{children}</g>;
}

export function Beaker({x=0,y=0,width=180,height=220,fill=.65,children}) {
  const clip=useId(),edge=`M0 0 L10 ${height-12} Q11 ${height} 24 ${height} H${width-24} Q${width-11} ${height} ${width-10} ${height-12} L${width} 0`;
  const water=height*(1-fill);
  return <g transform={`translate(${x} ${y})`}>
    <defs><clipPath id={clip}><path d={edge}/></clipPath></defs>
    <path d={edge} fill="#edf3e9" stroke="#829f9d" strokeWidth="2.5"/>
    <g clipPath={`url(#${clip})`}>
      <rect x="0" y={water} width={width} height={height} fill="#b3d6dc"/>
      <path d={`M0 ${water} Q${width/4} ${water-3} ${width/2} ${water} T${width} ${water}`} fill="none" stroke="#6f9fa6" strokeWidth="1.5"/>
      {children}
      <path d={`M10 20 L18 ${height-23}`} stroke="#f2faf3" strokeWidth="4" strokeLinecap="round" opacity=".7"/>
    </g>
    <ellipse cx={width/2} rx={width/2} ry="8" fill="none" stroke="#829f9d" strokeWidth="1.5"/>
  </g>;
}

export function SaltPile({x=0,y=0,amount=1,width=120}) {
  const height=clamp(amount)*25;
  return <g transform={`translate(${x} ${y})`} opacity={clamp(amount*4)}>
    <path d={`M${-width/2} 0 Q-26 ${-height*1.4} 0 ${-height} Q30 ${-height*1.2} ${width/2} 0Z`} fill="#f8f2dc"/>
    {specks.slice(0,34).map((p,i)=><rect key={i} x={(p.x-.5)*width*.8} y={-p.y*height*(1-Math.abs(p.x-.5))} width="3.5" height="3.5" rx=".5" fill="#fff9e9" stroke="#b8ac8f" strokeWidth=".6"/>)}
  </g>;
}

export function DotField({count=20,radius=60,water=true}) {
  return <>
    {water&&specks.slice(0,32).map((p,i)=>{
      const a=p.x*Math.PI*2,r=Math.sqrt(p.y)*radius;
      return <circle key={`w${i}`} cx={Math.cos(a)*r} cy={Math.sin(a)*r} r="3.6" fill="#73a9b8" opacity=".65"/>;
    })}
    {Array.from({length:Math.ceil(count)},(_,i)=>{
      const p=specks[(i*7)%specks.length],a=p.x*Math.PI*2,r=Math.sqrt(p.y)*radius;
      return <circle key={i} cx={Math.cos(a)*r} cy={Math.sin(a)*r} r="3.4" fill="#c28a42" stroke="#fff5d4" strokeWidth=".7" opacity={clamp(count-i)}/>;
    })}
  </>;
}
