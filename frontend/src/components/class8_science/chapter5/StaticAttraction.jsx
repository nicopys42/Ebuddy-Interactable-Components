import React, { useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { Draggable } from './ForceTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const start={x:385,y:85};
const papers=Array.from({length:9},(_,i)=>({x:309+(i%5)*31,y:264+Math.floor(i/5)*15}));

export default function StaticAttraction() {
  const [ruler,setRuler]=useState(start),[charge,setCharge]=useState(0);
  const rubbed=useRef(0),last=useRef(start);
  function move(next) {
    next={x:Math.max(80,Math.min(480,next.x)),y:Math.max(45,Math.min(254,next.y))};
    if(next.x>60&&next.x<226&&next.y>110&&next.y<168) {
      rubbed.current+=Math.min(20,Math.hypot(next.x-last.current.x,next.y-last.current.y));
      setCharge(Math.min(1,rubbed.current/170));
    }
    last.current=next;setRuler(next);
  }
  const charged=charge>=1;
  useObservation('ruler', charged && ruler.y > 175 && papers.some(paper => Math.abs(ruler.x - paper.x) < 88),
    'Can the ruler lift paper without touching it?',
    'A charged ruler attracts nearby paper pieces.');
  return <Scene source="Electrostatic force · Activity 5.6 · p. 70" title="Rub the ruler, then bring it near the paper">
    <svg className="force-art force-interactive" viewBox="0 0 560 340" role="group" aria-label="Drag the plastic ruler back and forth on the polythene. Once charged, bring it close above the paper pieces to attract them without touching.">
      <path d="M25 291 H535 V307 H25Z" fill="#d7bd99" stroke="#aa906c" strokeWidth="1.5"/>
      <path d="M53 122 L182 111 L219 157 L70 167Z" fill="#bdcfd5" stroke="#78949e" strokeWidth="1.5"/>
      <path d="M67 129 l54 17 70 -21 M88 159 l35 -13 54 7 M127 116 l-6 30" fill="none" stroke="#e5eef0" strokeWidth="2"/>
      <text x="133" y="194" textAnchor="middle" className="force-small">Polythene · rub here ↔</text>
      <rect x="81" y="204" width="104" height="5" rx="2.5" fill="#dde1d3"/>
      <rect x="81" y="204" width={104*charge} height="5" rx="2.5" fill="#5f8c7c"/>
      {papers.map((paper,i)=>{
        const close=charged&&ruler.y>175&&ruler.y<266&&Math.abs(ruler.x-paper.x)<88;
        const x=close?Math.max(ruler.x-61,Math.min(ruler.x+61,paper.x)):paper.x;
        const y=close?ruler.y+12+(i%2)*3:paper.y;
        return <g key={i} className="force-paper" transform={`translate(${x} ${y})`}>
          <path d="M-6 -4 L5 -6 7 4 -4 5Z" fill="#fffdf0" stroke="#9aab99" strokeWidth="1.2"/>
        </g>;
      })}
      <Draggable label="Drag plastic ruler" position={ruler} onChange={move}>
        <rect x="-75" y="-10" width="150" height="20" rx="3" fill={charged?'#e8c280':'#dfd4b2'} stroke="#9d895e" strokeWidth="1.7"/>
        {Array.from({length:29},(_,i)=><path key={i} d={`M${-69+i*4.8} -9 v${i%5?5:10}`} stroke="#9d895e" strokeWidth="1"/>)}
        <text x="0" y="-23" textAnchor="middle" className="force-small">{charged?'Charged ruler':'Drag me ↔'}</text>
        <rect x="-80" y="-16" width="160" height="35" fill="transparent"/>
      </Draggable>
    </svg>
    <button type="button" onClick={()=>{setRuler(start);setCharge(0);rubbed.current=0;last.current=start;}}>Start again</button>
  </Scene>;
}
