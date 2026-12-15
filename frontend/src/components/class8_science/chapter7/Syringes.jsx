import React, { useEffect, useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { DragControl, Grip } from '../chapter10/OpticsControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const restingPlunger = 447;
const pressedPlunger = 288;
const barrelStart = 113;

function Syringe({ y, water, position, setPosition, onDragStart, onDragEnd }) {
  const push = (restingPlunger-position)/(restingPlunger-pressedPlunger);
  const plunger = water ? restingPlunger - push*2 : position;
  const handle = water ? restingPlunger - 10*(1-(1-push)**2) : plunger;
  const contents = plunger - barrelStart;
  const fill = water ? '#a8d1dc' : '#e9ecde';
  const particleColor = water ? '#548c9f' : '#6c9b79';
  const title = water ? 'Water' : 'Air';

  return <g transform={`translate(0 ${y})`}>
    <text x="112" y="-44" className="matter-strong">{title}</text>
    <text x="451" y="-44" textAnchor="end" className="matter-secondary">
      {water ? (push>0 ? 'Resisting · volume barely changes' : 'Starting volume') : `${Math.round(100*contents/(restingPlunger-barrelStart))}% of starting volume`}
    </text>
    <path d="M117 -14 Q96 -11 88 -6 H74 V6 H88 Q96 11 117 14Z" fill={fill} stroke="#708888" strokeWidth="2"/>
    <rect x="64" y="-11" width="14" height="22" rx="4" fill="#ca9557" stroke="#96663c" strokeWidth="2"/>
    <rect x={barrelStart} y="-32" width="360" height="64" rx="7" fill="#e8eee7" stroke="#748d91" strokeWidth="2.5"/>
    <rect x={barrelStart+1} y="-30" width={contents} height="60" rx="5" fill={fill}/>
    {[0,1,2,3,4,5,6,7].map(i=><path key={i} d={`M${138+43*i} -31 v${i%2?8:13}`} stroke="#9cabab" strokeWidth="1.5"/>)}
    {Array.from({ length:water?108:21 },(_,i)=>{
      const columns = water?27:7;
      const cx = barrelStart+12+(i%columns+.18*((i*11)%4))*(contents-28)/columns;
      const cy = (water?-17:-15) + Math.floor(i/columns)*(water?11:15) + .5*(i%4);
      return <circle key={i} cx={cx} cy={cy} r={water?3.4:4.6} fill={particleColor}
        stroke={water?'#447786':'#4f7453'} strokeWidth=".8"/>;
    })}
    <path d="M447 -35 V36" stroke="#95a49a" strokeDasharray="3 4" strokeWidth="1.5"/>
    <path d="M473 -47 V47" stroke="#738e8c" strokeWidth="6" strokeLinecap="round"/>
    <DragControl label={`${title} syringe plunger`} value={Math.round(position)} min={pressedPlunger} max={restingPlunger}
      valueText={push===0?'Released':`Push ${Math.round(push*100)} percent`} onChange={setPosition} fromPoint={point=>point.x}
      onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <rect x={plunger} y="-8" width={handle+96-plunger} height="16" rx="4" fill="#b7c8ba" stroke="#758d84" strokeWidth="2"/>
      <rect x={plunger-4} y="-29" width="13" height="58" rx="4" fill="#79958d"/>
      <rect className="matter-grip" x={handle+91} y="-29" width="15" height="58" rx="5" fill={water && push>0 ? '#ae834e' : '#508075'} stroke="#365e57" strokeWidth="2"/>
      <Grip x={handle+98} y={0}/>
    </DragControl>
  </g>;
}

function useSyringePush() {
  const [position,setPosition] = useState(restingPlunger);
  const [tested, setTested] = useState(false);
  const positionRef = useRef(restingPlunger);
  const frame = useRef(null);
  const compressing = position < restingPlunger - .5;
  const pushPercent = Math.round(100*(restingPlunger-position)/(restingPlunger-pressedPlunger));
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);

  function move(next) {
    positionRef.current = next;
    setPosition(next);
  }

  function release() {
    cancelAnimationFrame(frame.current);
    const compression = restingPlunger-positionRef.current;
    if (compression < .5 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      move(restingPlunger);
      return;
    }
    const started = performance.now();
    function rebound(now) {
      const t = Math.min(1,(now-started)/500);
      const returnTravel = Math.max(0,1-t/.58)**3;
      const bouncePhase = Math.max(0,(t-.58)/.42);
      const springBack = .09*Math.sin(Math.PI*bouncePhase)**2;
      move(restingPlunger-compression*(returnTravel+springBack));
      if (t<1) frame.current = requestAnimationFrame(rebound);
      else move(restingPlunger);
    }
    frame.current = requestAnimationFrame(rebound);
  }

  function startDrag() {
    cancelAnimationFrame(frame.current);
  }

  function push(next) {
    if (next < restingPlunger - 25) setTested(true);
    cancelAnimationFrame(frame.current);
    move(next);
  }
  return { position, compressing, pushPercent, startDrag, push, release, tested };
}

export default function Syringes() {
  const air = useSyringePush();
  const water = useSyringePush();
  useObservation('syringes', air.tested && water.tested, 'Try a push on each sealed syringe.',
    'Air compresses much more than water under a similar push.');
  return <Scene source="Activity 7.6 · p. 107" title="Which syringe can you squeeze farther?"
    note={air.compressing || water.compressing ? 'Air particles can move closer together under a push. Water particles start close together, so the water barely compresses.' :
      'Both tips are sealed. Compare how far the handles move when you apply the same push.'}>
    <svg className="living-art matter-syringes" viewBox="0 0 580 282" aria-label="Two capped syringes filled with air and water">
      <path d="M58 133 H546" className="matter-line" strokeDasharray="3 5"/>
      <Syringe y={76} position={air.position} setPosition={air.push} onDragStart={air.startDrag} onDragEnd={air.release}/>
      <Syringe y={200} water position={water.position} setPosition={water.push} onDragStart={water.startDrag} onDragEnd={water.release}/>
      <text x="66" y="269" className="matter-secondary">Sealed tips</text>
      <text x="520" y="269" textAnchor="end" className="matter-secondary">Dashed line shows the starting position</text>
    </svg>
    <div className="matter-controls">
      {[['Air',air],['Water',water]].map(([name,control])=><span key={name} className="matter-push-meter">{name} push
        <meter min="0" max="100" value={control.pushPercent} aria-label={`Applied push on ${name.toLowerCase()}`}/>
      </span>)}
    </div>
  </Scene>;
}
