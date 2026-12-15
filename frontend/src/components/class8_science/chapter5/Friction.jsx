import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { ForceArrow, Hand, InteractionPair } from './ForceTools.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

// Accelerate at 90 units/s² for 1 s, then decelerate at 36 units/s² for 2.5 s.
const pushDistance = 45;
const stopDistance = pushDistance + 90 * 2.5 / 2;

export default function Friction() {
  const [run, setRun] = useState({ number: 0, from: 280, sign: 1 });
  const [phase, setPhase] = useState('ready');
  const [paused, setPaused] = useState(false);
  const [marks, setMarks] = useState([]);
  const world = useRef(null);
  const focusSide = useRef(null);
  const grain = useId();
  const pushing = phase === 'push';
  const inMotion = pushing || phase === 'coast';
  useObservation('friction', marks.some(m => m.sign === 1) && marks.some(m => m.sign === -1),
    'Try an equal push from each side. Where does the box stop?', 'Friction opposes both trips. Equal pushes from rest give equal stopping distances.');

  function push(sign, keyboard) {
    const offset = parseFloat(getComputedStyle(world.current).getPropertyValue('--friction-offset')) || 0;
    focusSide.current = keyboard ? sign : null;
    setRun({ number: run.number + 1, from: run.from + offset, sign });
    setPhase('push');
    setPaused(false);
  }
  useLayoutEffect(() => {
    if (focusSide.current !== null) world.current.querySelector('[data-side="' + focusSide.current + '"]')?.focus();
  }, [run.number]);
  function finish(event) {
    if (event.animationName === 'friction-contact') setPhase('coast');
    if (event.animationName === 'friction-slide') {
      setPhase('stopped');
      setMarks(previous => [...previous.slice(-1), run]);
    }
  }
  const style = {
    '--friction-origin': run.from + 'px', '--friction-push': run.sign * pushDistance + 'px',
    '--friction-stop': run.sign * stopDistance + 'px', '--friction-play': paused ? 'paused' : 'running',
  };
  return <Scene source="Activity 5.3 · pp. 67–68" title="Friction acts against motion">
    <svg className="force-art force-interactive" viewBox="0 0 560 350" role="group" aria-label="Push either side of the box. Compare the push arrow with the friction arrow.">
      <defs><pattern id={grain} width="110" height="20" patternUnits="userSpaceOnUse"><path d="M4 4 h78" stroke="#bba57d"/></pattern></defs>
      <InteractionPair first="Box" second="Surface"/>
      <rect y="215" width="560" height="21" fill="#d7c298"/>
      <g key={run.number} ref={world} style={style} className={run.number ? 'friction-run' : ''} onAnimationEnd={finish}>
        <g className="friction-camera">
          <rect x={run.from - 700} y="215" width="1400" height="20" fill={`url(#${grain})`}/>
          <path d={`M${run.from} 269 v27`} stroke="#91a28a" strokeDasharray="3 3"/>
          <text x={run.from} y="315" textAnchor="middle" className="force-small">Start</text>
          {marks.map(mark => <path key={mark.number} d={`M${mark.from} 291 h${mark.sign * stopDistance} m0 -6 v12`}
            fill="none" stroke="#81997e" strokeDasharray="4 4"/>)}
          {phase === 'stopped' && <text x={run.from + run.sign * stopDistance} y="315" textAnchor="middle" className="force-small">Stopped here</text>}
          <g className="friction-box" data-friction-box="true">
            <rect x="-31" y="-40" width="62" height="39" rx="7" fill="#8bb7b0" stroke="#4f8177" strokeWidth="2"/>
            <path d="M-32 -28 H32 M-6 -39 v-7 h13 v7" stroke="#4f8177" strokeWidth="2" fill="none"/>
            {[1, -1].map(sign => <g key={sign} role="button" tabIndex="0" data-side={sign} className="force-tap"
              aria-label={sign === 1 ? 'Push box from left' : 'Push box from right'}
              onClick={() => push(sign, false)}
              onKeyDown={event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); push(sign, true); } }}>
              <path d={sign === 1 ? 'M-47 -25 l7 5 -7 5' : 'M47 -25 l-7 5 7 5'} fill="none" stroke="#4b7e70" strokeWidth="2.5"/>
              <rect x={sign === 1 ? -60 : 0} y="-57" width="60" height="80" fill="transparent"/>
            </g>)}
            {pushing && <g className="friction-contact" pointerEvents="none">
              <Hand x={-run.sign * 45} y={-20} flip={run.sign === 1}/>
              <ForceArrow x={0} y={-75} length={run.sign * 53} color="#4d8a75" label="Push"/>
            </g>}
            {inMotion && <ForceArrow x={0} y={46} length={-run.sign * 36} color="#b17b47" label="Friction"/>}
          </g>
        </g>
      </g>
      <text x="280" y="338" textAnchor="middle" className="force-small">{phase === 'ready' ? 'Tap either side of the box' : pushing ? 'A push starts the box moving' : phase === 'coast' ? 'The push has ended · friction slows the box' : 'The box has stopped'}</text>
    </svg>
    {inMotion && <button type="button" onClick={() => setPaused(!paused)}>{paused ? 'Continue' : 'Pause'}</button>}
  </Scene>;
}
