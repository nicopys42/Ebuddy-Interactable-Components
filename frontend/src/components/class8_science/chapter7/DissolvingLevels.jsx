import React, { useId, useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const bowl = { x:55, y:205 };
const glass = { x:181, y:169 };
const parked = { x:53, y:111 };
const rimY = 93;
const startingLevel = 138;
const addedLevel = 119;
const radiansToDissolve = 4 * Math.PI;
const glassShape = 'M120 93 L128 226 Q129 239 142 239 H220 Q233 239 234 226 L242 93Z';

function between(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function closeToDish(point) {
  return Math.abs(point.x-bowl.x) <= 33 && Math.abs(point.y-bowl.y) <= 19;
}

function overGlass(point) {
  return point.x >= 127 && point.x <= 235 && point.y >= rimY - 15 && point.y <= 221;
}

function stirAngle(point) {
  const x = (point.x-glass.x)/46;
  const y = (point.y-glass.y)/38;
  const radius = Math.hypot(x,y);
  if (radius < .27 || radius > 1.25) return null;
  return Math.atan2(y,x);
}

function angleDifference(previous, current) {
  const change = current - previous;
  return Math.atan2(Math.sin(change), Math.cos(change));
}

const sediment = Array.from({length:38}, (_,i)=>({
  x:140+(i*31+i*i)%82,
  y:218+(i*17)%15,
  sx:145+(i*23+i*i)%72,
  sy:151+(i*37)%62,
  radius:1.4+(i%3)*.45,
}));

function LevelMark({ level, offset = 0, children }) {
  return <g>
    <path d={`M235 ${level} h8 l7 ${offset} h3`} fill="none" stroke="#4e7371" strokeWidth="1.4"/>
    <text x="255" y={level+offset+4} className="matter-small-mark">{children}</text>
  </g>;
}

function WaterGlass({ sugar, added, stirred, stirring, reveal }) {
  const clip = useId();
  const dissolved = sugar ? stirred : 0;
  const level = added ? addedLevel + dissolved*11 : startingLevel;
  const material = sugar ? '#b57336' : '#856444';
  return <>
    <defs><clipPath id={clip}><path d={glassShape}/></clipPath></defs>
    <path d={glassShape} fill="#f1f5ee" stroke="#839da0" strokeWidth="2.6"/>
    <g clipPath={`url(#${clip})`}>
      <rect x="117" y={level} width="128" height={242-level} fill="#b6dade"/>
      <path d={`M120 ${level} H242`} fill="none" stroke="#6b9ea7" strokeWidth="1.7"/>
      <path d="M132 104 L138 213" fill="none" stroke="#e7f6f2" strokeWidth="4" opacity=".76" strokeLinecap="round"/>
      {added && <g opacity={sugar ? 1-dissolved : 1}>
        <path d="M129 240 V228 Q155 226 172 218 Q186 213 201 220 Q214 224 233 227 V240Z"
          fill={sugar ? '#f2e7c6' : '#c2aa80'} opacity={!sugar && stirring ? .4 : 1}/>
        {sediment.map(({x,y,sx,sy,radius},i)=><circle key={i} cx={x} cy={y} r={radius} fill={material}
          className={sugar ? undefined : 'matter-sand-grain'}
          style={!sugar && stirring ? {transform:`translate(${sx-x}px, ${sy-y}px)`} : undefined}/>)}
      </g>}
      {reveal && Array.from({length:21},(_,i)=><circle key={i} cx={141+(i%6)*15+(i*7)%5}
        cy={level+10+Math.floor(i/6)*23+(i*11)%8} r="2.8" fill="#659aa6" stroke="#f5faf2" strokeWidth=".5"/>)}
      {reveal && sugar && Array.from({length:Math.round(dissolved*8)},(_,i)=>
        <circle key={i} cx={149+(i*19)%72} cy={level+24+(i*29)%65} r="2.9" fill="#b57336" stroke="#fff6de" strokeWidth=".6"/>)}
    </g>
    <path d="M120 93 H242" fill="none" stroke="#839da0" strokeWidth="1.7"/>
    <LevelMark level={startingLevel} offset={6}>A</LevelMark>
    {added && <LevelMark level={addedLevel} offset={-3}>{!sugar && stirred===1 ? 'B/C' : 'B'}</LevelMark>}
    {sugar && stirred===1 && <LevelMark level={level}>C</LevelMark>}
  </>;
}

function IngredientDish({ sugar, scooped }) {
  const paint = sugar ? '#fff6de' : '#bd955f';
  return <g transform={`translate(${bowl.x} ${bowl.y})`}>
    <ellipse cy="21" rx="41" ry="5" fill="#c9c4b0"/>
    <path d="M-41 -1 Q-34 20 0 21 Q34 20 41 -1Z" fill={sugar ? '#d9bc99' : '#d3ba91'} stroke="#987d63" strokeWidth="2"/>
    <ellipse rx="41" ry="11" fill="#f6e7cb" stroke="#987d63" strokeWidth="2"/>
    <path d={scooped ? 'M-30 -1 Q-24 -7 -11 -5 T26 1Z' : 'M-34 -1 Q-21 -5 -11 -13 Q0 -22 12 -14 Q24 -8 35 -1Z'} fill={paint} stroke="#ad8e69"/>
    {[-22,-12,0,10,20].map((x,i)=><circle key={x} cx={x} cy={scooped?-3:-5-i%3*3} r="1.9" fill={sugar?'#c4a778':'#896b45'}/>)}
  </g>;
}

function MixingStation({ sugar, reveal, onFinish }) {
  const name = sugar ? 'Sugar' : 'Sand';
  const lowerName = name.toLowerCase();
  const arrow = useId();
  const [phase,setPhase] = useState('scoop');
  const [spoon,setSpoon] = useState(parked);
  const [stirred,setStirred] = useState(0);
  const [stirring,setStirring] = useState(false);
  const drag = useRef(null);
  const added = phase==='mix';
  const finished = stirred===1;
  React.useEffect(() => { if (finished) onFinish(true); }, [finished, onFinish]);
  const instruction = phase==='scoop' ? `Drag the spoon to the ${lowerName} dish.` :
    phase==='carry' ? 'Drop the spoonful into the water.' :
    finished ? (sugar ? 'Sugar has dissolved.' : 'Sand grains are still visible.') : 'Move the spoon in circles in the water.';

  function svgPoint(event) {
    const matrix = event.currentTarget.ownerSVGElement.getScreenCTM();
    return matrix ? new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse()) : null;
  }

  function moveTo(point, previousAngle) {
    const next = { x:between(point.x,21,240), y:between(point.y,80,232) };
    setSpoon(next);
    if (!added) return null;
    const currentAngle = stirAngle(next);
    if (currentAngle!==null && previousAngle!==null) {
      const distance = Math.abs(angleDifference(previousAngle,currentAngle));
      if (distance>0 && distance<Math.PI/2) {
        setStirred(value=>Math.min(1,value + distance/radiansToDissolve));
        setStirring(true);
      }
    } else {
      setStirring(false);
    }
    return currentAngle;
  }

  function land(point) {
    if (phase==='scoop' && closeToDish(point)) {
      setPhase('carry');
      setSpoon({ x:bowl.x, y:bowl.y-12 });
    } else if (phase==='carry' && overGlass(point)) {
      setPhase('mix');
      setSpoon({ x:glass.x-29, y:glass.y });
    }
  }

  function pointerDown(event) {
    if (event.button!==0 || drag.current) return;
    const point = svgPoint(event);
    if (!point) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id:event.pointerId, dx:point.x-spoon.x, dy:point.y-spoon.y, angle:added?stirAngle(spoon):null };
  }

  function pointerMove(event) {
    if (drag.current?.id!==event.pointerId) return;
    const point = svgPoint(event);
    if (!point) return;
    drag.current.angle = moveTo({ x:point.x-drag.current.dx, y:point.y-drag.current.dy },drag.current.angle);
  }

  function pointerEnd(event, cancelled=false) {
    if (drag.current?.id!==event.pointerId) return;
    const point = svgPoint(event);
    if (point && !cancelled) land({ x:point.x-drag.current.dx, y:point.y-drag.current.dy });
    drag.current = null;
    setStirring(false);
  }

  function keyDown(event) {
    const movement = { ArrowLeft:[-13,0], ArrowRight:[13,0], ArrowUp:[0,-13], ArrowDown:[0,13] }[event.key];
    if (movement) {
      event.preventDefault();
      moveTo({ x:spoon.x+movement[0], y:spoon.y+movement[1] },added?stirAngle(spoon):null);
    } else if (!added && (event.key==='Enter'||event.key===' ')) {
      event.preventDefault();
      land(phase==='scoop'?bowl:glass);
    }
  }

  return <div className="matter-mixing-station">
    <svg className="living-art" viewBox="0 0 280 266" role="group" aria-label={`${name} and water. ${instruction}`}>
      <defs><marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0 0 L8 4 L0 8Z" fill="#628e85"/>
      </marker></defs>
      <text x="140" y="26" textAnchor="middle" className="matter-strong">{name} and water</text>
      <path d="M11 244 H269" stroke="#d8ddcc" strokeWidth="2"/>
      <IngredientDish sugar={sugar} scooped={phase!=='scoop'}/>
      <WaterGlass sugar={sugar} added={added} stirred={stirred} stirring={stirring} reveal={reveal}/>
      {phase==='scoop' && <path d="M43 132 Q32 155 45 181" className="matter-stir-guide" markerEnd={`url(#${arrow})`}/>}
      {phase==='carry' && <path d="M83 185 Q106 94 152 85" className="matter-stir-guide" markerEnd={`url(#${arrow})`}/>}
      {added && !finished && <path d="M152 178 A32 23 0 1 1 168 190" className="matter-stir-guide" markerEnd={`url(#${arrow})`}/>}
      <g className="matter-mixing-spoon" transform={`translate(${spoon.x} ${spoon.y})`} tabIndex="0"
        aria-label={`${name} spoon. ${added?'Use arrow keys to move around the inside of the glass.':'Press Enter to '+(phase==='scoop'?'scoop.':'add to the water.')}`}
        onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd}
        onPointerCancel={event=>pointerEnd(event,true)} onLostPointerCapture={event=>pointerEnd(event,true)}
        onKeyDown={keyDown} onKeyUp={()=>setStirring(false)} onBlur={()=>setStirring(false)}>
        <path d="M8 -6 L45 -53" stroke="#627e7d" strokeWidth="10" strokeLinecap="round"/>
        <path d="M12 -9 L44 -50" stroke="#e1ebe5" strokeWidth="3" strokeLinecap="round"/>
        <ellipse rx="19" ry="10" transform="rotate(-13)" fill="#dce9e3" stroke="#627e7d" strokeWidth="2.2"/>
        {phase==='carry' && <path d="M-15 1 Q-5 -13 4 -10 Q12 -8 16 -3 Q3 8 -15 1Z" fill={sugar?'#fff6de':'#bd955f'} stroke="#ad8e69"/>}
        <path d="M-5 4 Q-10 3 -13 0" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/>
        <path d="M4 -2 L46 -54" fill="none" stroke="transparent" strokeWidth="31" strokeLinecap="round"/>
        <ellipse rx="25" ry="18" fill="transparent"/>
      </g>
    </svg>
    <p className="matter-mixing-status" aria-live="polite">{instruction}</p>
  </div>;
}

export default function DissolvingLevels() {
  const [round,setRound] = useState(0);
  const [reveal,setReveal] = useState(true);
  const [sugarDone, setSugarDone] = useState(false);
  const [sandDone, setSandDone] = useState(false);
  useObservation('mixing', sugarDone && sandDone, 'Try both spoons. Which grains remain when you stop stirring?',
    'Sugar dissolves in the water. Sand settles back to the bottom.');
  return <Scene source="Activity 7.7 · pp. 108–109" title="What happens when you stir sugar and sand?"
    note="A marks the starting level, B the level after adding the solid, and C the level after stirring.">
    <div className="matter-mixing-stations" key={round}>
      <MixingStation sugar reveal={reveal} onFinish={setSugarDone}/>
      <MixingStation reveal={reveal} onFinish={setSandDone}/>
    </div>
    <div className="matter-controls">
      <button type="button" aria-pressed={reveal} onClick={()=>setReveal(value=>!value)}>{reveal?'Hide particles':'Show particles'}</button>
      <button type="button" onClick={()=>{setSugarDone(false); setSandDone(false); setRound(value=>value+1);}}>Reset both glasses</button>
      {reveal && <output>Blue dots show water. Gold dots among them show dissolved sugar.</output>}
    </div>
  </Scene>;
}
