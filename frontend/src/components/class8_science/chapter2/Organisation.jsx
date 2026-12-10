import React, { useEffect, useRef, useState } from 'react';
import { Muscle } from './BodyCells.jsx';
import { Scene } from './LabControls.jsx';

function Stomach() {
  return <g strokeLinejoin="round">
    <path d="M-9 -64 L-8 -37 Q-7 -25 4 -29 C21 -57 52 -49 59 -25 C73 19 46 54 10 54 C-12 53 -21 41 -28 33 Q-33 28 -48 31 L-49 16 Q-24 8 -13 22 C2 33 18 18 15 4 Q12 -7 -1 -13 Q-21 -22 -22 -38 L-23 -64Z" fill="#d88977" stroke="#965e54" strokeWidth="2.4"/>
    <path d="M5 -22 C24 -49 47 -41 51 -23 C64 12 42 43 12 46 Q-8 47 -19 32 C-2 45 25 27 23 6 Q21 -11 5 -22Z" fill="#efbaa1" stroke="#bc7e6d" strokeWidth="2"/>
    <path d="M17 -22 q18 0 14 20 t-6 25 M30 -30 q15 9 10 23 t-6 19 q-2 17 -19 22 M44 -24 q11 13 3 31 t-13 24 M7 37 q10 -4 13 -10" fill="none" stroke="#bc7968" strokeWidth="3" strokeLinecap="round"/>
    <path d="M-19 -62 l2 25 q1 11 11 15 M-47 21 q14 -4 22 2" fill="none" stroke="#f4ccb5" strokeWidth="3"/>
  </g>;
}

function DigestiveTract() {
  const colon='M-36 61 Q-45 50 -41 21 Q-41 12 -30 12 Q-10 16 9 12 T35 12 Q45 12 43 25 L39 58 Q38 72 24 72 Q8 72 7 84 V92';
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M-12 -103 Q-3 -111 10 -102 Q3 -96 -11 -98Z" fill="#d98578" stroke="#965e54" strokeWidth="1.6"/>
    <path d="M4 -101 Q-7 -94 -3 -81 L-2 -40" fill="none" stroke="#b36c60" strokeWidth="8"/>
    <path d="M3 -99 Q-4 -92 -1 -81 L0 -42" fill="none" stroke="#e6b2a0" strokeWidth="3"/>
    <g transform="translate(9 -21) scale(.53)"><Stomach/></g>
    <path d="M-11 -42 Q-36 -51 -48 -24 Q-53 -12 -48 -6 Q-32 -17 -14 -15 Q-3 -15 4 -28 Q4 -41 -11 -42Z" fill="#a46752" stroke="#814f43" strokeWidth="2"/>
    <path d="M-18 -13 Q-16 1 -10 0 Q-6 -3 -9 -14Z" fill="#819061"/>
    <path d="M-17 -5 Q-30 2 -17 9 Q-5 13 11 10" fill="none" stroke="#c78063" strokeWidth="5"/>
    <path d="M11 10 Q26 17 7 22 C-3 25 -28 18 -28 29 S30 28 29 38 S-29 38 -28 46 S30 46 27 55 S-19 52 -20 60 Q-21 65 -35 61" fill="none" stroke="#b47769" strokeWidth="7"/>
    <path d={colon} fill="none" stroke="#9f6d65" strokeWidth="12"/>
    <path d={colon} fill="none" stroke="#d19b8a" strokeWidth="9" strokeDasharray="6 3"/>
    <path d="M-36 60 q-2 9 -7 11" fill="none" stroke="#b78174" strokeWidth="3"/>
  </g>;
}

function Person() {
  return <g fill="#cde1d6" stroke="#658a80" strokeWidth="2.1">
    <circle cy="-82" r="18"/><path d="M-10 -64 V-56 Q-32 -55 -37 -38 L-52 7 Q-54 17 -45 16 L-25 -22 L-20 21 L-19 90 Q-16 97 -9 92 L0 36 L9 92 Q16 97 19 90 L20 21 L25 -22 L45 16 Q54 17 52 7 L37 -38 Q32 -55 10 -56 V-64Z"/>
  </g>;
}

function Label({ x, y, end, lineY, children }) {
  return <g><path d={`M${x} ${y} L${end*.78} ${lineY} H${end}`} fill="none" stroke="#718e7e" strokeWidth="1.5"/>
    <text x={end+(end>0?5:-5)} y={lineY+5} textAnchor={end>0?'start':'end'}>{children}</text></g>;
}

const levels = [
  ['Cell','Stomach muscle cell','One smooth muscle cell can shorten.'],
  ['Tissue','Muscle tissue','Many smooth muscle cells form muscle tissue. Their combined contractions produce a squeeze.'],
  ['Organ','Stomach','Layers of muscle in the stomach wall churn food. The folded inner lining allows the stomach to expand.'],
  ['Organ system','Digestive system','Trace the route from mouth to food pipe, stomach, small intestine and large intestine. The liver also helps digestion.'],
  ['Organism','Human being','The digestive system works with other organ systems to keep a whole person alive.'],
];

function LevelDrawing({ index }) {
  switch (index) {
    case 0: return <g transform="scale(1.6)"><Muscle/></g>;
    case 1: return [-2,-1,0,1,2].map(i=><g key={i} transform={`translate(${(Math.abs(i)%2)*24-12} ${i*23}) rotate(-9) scale(1.1 .58)`}><Muscle/></g>);
    case 2: return <><g transform="scale(1.55)"><Stomach/></g>
      <Label x={-25} y={-78} end={-117} lineY={-80}>Food pipe</Label><Label x={47} y={11} end={108} lineY={-14}>Inner folds</Label>
      <Label x={46} y={75} end={108} lineY={69}>Muscle wall</Label></>;
    case 3: return <><DigestiveTract/>
      <Label x={9} y={-102} end={82} lineY={-93}>Mouth</Label>
      <Label x={-3} y={-69} end={-97} lineY={-71}>Food pipe</Label>
      <Label x={-29} y={-29} end={-97} lineY={-23}>Liver</Label><Label x={35} y={-26} end={82} lineY={-33}>Stomach</Label>
      <Label x={17} y={36} end={82} lineY={34}>Small intestine</Label><Label x={-40} y={38} end={-97} lineY={59}>Large intestine</Label></>;
    default: return <><Person/><g transform="translate(0 -6) scale(.39 .65)" opacity=".75"><DigestiveTract/></g></>;
  }
}

const limit = value => Math.max(0,Math.min(4,value));

export default function Organisation() {
  const [zoom,setZoom] = useState(0);
  const diagram = useRef(null);
  const pointers = useRef(new Map());
  const distance = useRef(null);
  function span() {
    const [a,b] = pointers.current.values();
    return pointers.current.size===2 ? Math.hypot(a.x-b.x,a.y-b.y) : null;
  }
  function start(e) {
    if(e.pointerType==='mouse' || pointers.current.size>=2) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    distance.current=span();
  }
  function move(e) {
    if(!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const next=span(), last=distance.current;
    if(next>2 && last>2) {
      const change=2*Math.log2(last/next);
      setZoom(v=>limit(v+change));
    }
    distance.current=next;
  }
  function end(e) {
    pointers.current.delete(e.pointerId);
    distance.current=span();
  }
  useEffect(()=>{
    const svg=diagram.current;
    function wheel(e) {
      if(!e.ctrlKey) return;
      e.preventDefault();
      setZoom(v=>limit(v+e.deltaY*.02));
    }
    svg.addEventListener('wheel',wheel,{passive:false});
    return ()=>svg.removeEventListener('wheel',wheel);
  },[]);
  const current=Math.round(zoom);
  return <Scene source="Section 2.2 · Fig. 2.7 · p. 14" title="Where does this one cell belong?"
    prompt="Pinch two fingers together on the picture to pull back. Spread them to look closer, or use the scale below."
    note={levels[current][2]}>
    <svg ref={diagram} className="living-art living-pinch" viewBox="0 0 580 278" role="img" aria-label={levels[current][2]}
      onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      {levels.map((entry,i)=>{
        const delta=i-zoom, opacity=1-Math.abs(delta);
        if(opacity<=0) return null;
        return <g key={entry[0]} opacity={opacity} transform={`translate(290 133) scale(${2**(.6*delta)})`}><LevelDrawing index={i}/></g>;
      })}
      <text x="290" y="262" textAnchor="middle">{levels[current][1]}</text>
    </svg>
    <label className="living-range">Scale<input type="range" min="0" max="4" step=".02" value={zoom} aria-valuetext={levels[current][0]}
      onChange={e=>setZoom(Number(e.target.value))}/><span>{levels[current][0]}</span></label>
  </Scene>;
}
