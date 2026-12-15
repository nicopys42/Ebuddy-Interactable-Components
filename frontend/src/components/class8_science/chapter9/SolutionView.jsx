import React, { useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { playFeedback, useDiscovery } from './Discovery.jsx';
import { Beaker, clamp, specks, Tap } from './SolutionTools.jsx';

const bowls = { salt: { x: 82, y: 277 }, sand: { x: 478, y: 277 } };
const centre = { x: 280, y: 242 };
const home = { x: 82, y: 163 };
const fullStir = 4 * Math.PI;
function angleAt(point) {
  const x = (point.x - centre.x) / 49;
  const y = (point.y - centre.y) / 36;
  const radius = Math.hypot(x, y);
  return radius > .3 && radius < 1.4 ? Math.atan2(y, x) : null;
}

function Trial({ onFinish, onReset, previous }) {
  const [state, setState] = useState({ phase: 'choose', kind: null, spoon: home, turn: 0, stirring: false });
  const current = useRef(state);
  const drag = useRef(null);
  const v = state;
  const progress = clamp((v.turn - Math.PI) / (fullStir - Math.PI));
  const salt = v.kind === 'salt';
  const added = v.phase === 'mix' || v.phase === 'done';
  const done = v.phase === 'done';
  function update(change) {
    current.current = { ...current.current, ...change };
    setState(current.current);
  }
  function scoop(kind) {
    if (current.current.phase !== 'choose') return;
    update({ kind, phase: 'carry', spoon: { x: bowls[kind].x, y: bowls[kind].y - 12 } });
    playFeedback(true);
  }
  function stir(delta) {
    const s = current.current;
    if (!['mix', 'done'].includes(s.phase)) return;
    const turn = Math.min(fullStir, s.turn + Math.abs(delta));
    const complete = turn >= fullStir - .0001;
    update({ turn, stirring: true, phase: complete ? 'done' : 'mix' });
    if (complete && s.phase !== 'done') { onFinish(s.kind); playFeedback(true); }
  }
  function move(point, previousAngle) {
    const spoon = { x: clamp(point.x, 30, 530), y: clamp(point.y, 104, 310) };
    update({ spoon });
    const angle = angleAt(spoon);
    if (angle !== null && previousAngle !== null) {
      const delta = Math.atan2(Math.sin(angle - previousAngle), Math.cos(angle - previousAngle));
      if (Math.abs(delta) < Math.PI / 2) stir(delta);
    }
    return angle;
  }
  function land(point) {
    const s = current.current;
    if (s.phase === 'choose') {
      const kind = Object.keys(bowls).find(name => Math.abs(point.x - bowls[name].x) < 55 && Math.abs(point.y - bowls[name].y) < 35);
      if (kind) scoop(kind);
    } else if (s.phase === 'carry' && point.x > 204 && point.x < 356 && point.y > 122 && point.y < 310) {
      update({ phase: 'mix', spoon: { x: centre.x - 49, y: centre.y } });
      playFeedback(true);
    }
  }
  function point(event) {
    const matrix = event.currentTarget.ownerSVGElement.getScreenCTM();
    return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()) : null;
  }
  function start(event) {
    if (event.button !== 0 || drag.current) return;
    const p = point(event);
    if (!p) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, dx: p.x - current.current.spoon.x, dy: p.y - current.current.spoon.y, angle: angleAt(current.current.spoon) };
  }
  function pointerMove(event) {
    if (drag.current?.id !== event.pointerId) return;
    const p = point(event);
    if (p) drag.current.angle = move({ x: p.x - drag.current.dx, y: p.y - drag.current.dy }, drag.current.angle);
  }
  function end(event, cancelled = false) {
    if (drag.current?.id !== event.pointerId) return;
    if (!cancelled) land(current.current.spoon);
    drag.current = null;
    update({ stirring: false });
  }
  function keyDown(event) {
    const s = current.current;
    if (['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      if (s.phase === 'choose') scoop(s.spoon.x > 280 ? 'sand' : 'salt');
      else if (s.phase === 'carry') land(centre);
    } else if (['ArrowLeft', 'ArrowRight'].includes(event.key) && ['mix', 'done'].includes(s.phase)) {
      event.preventDefault();
      const delta = event.key === 'ArrowLeft' ? -Math.PI / 6 : Math.PI / 6;
      const angle = (angleAt(s.spoon) ?? Math.PI) + delta;
      update({ spoon: { x: centre.x + 49 * Math.cos(angle), y: centre.y + 36 * Math.sin(angle) } });
      stir(delta);
    } else {
      const direction = { ArrowLeft: [-13, 0], ArrowRight: [13, 0], ArrowUp: [0, -13], ArrowDown: [0, 13] }[event.key];
      if (direction) { event.preventDefault(); move({ x: s.spoon.x + direction[0], y: s.spoon.y + direction[1] }, null); }
    }
  }
  const prompt = v.phase === 'choose' ? previous === 'salt' ? 'Fresh water. Now scoop sand from the right.' : previous === 'sand' ? 'Fresh water. Now scoop salt from the left.' : 'Drag the spoon into either bowl to scoop.'
    : v.phase === 'carry' ? 'Drop the spoonful into the water.'
    : !done ? 'Move the spoon in circles inside the glass.'
    : salt ? 'Salt is the solute. Water is the solvent. Together they form a solution.'
    : 'Sand does not dissolve in water, so it is not a solute in this mixture.';
  return <Scene source="Section 9.1 · p. 135" title="Which solid makes a solution?" prompt={prompt}>
    <svg className="solution-art solution-mixing" viewBox="0 0 560 440" role="group"
      aria-label="One glass of water, salt on the left and sand on the right. Scoop either solid into the water and stir. Reset for fresh water before trying the other solid.">
      <text x="280" y="40" textAnchor="middle" className="solution-label">{done ? salt ? 'Salt + water → solution' : 'Sand + water → mixture' : 'What will happen when you stir?'}</text>
      {added && <Tap label="Reset with fresh water" x={280} y={76} onClick={onReset}>
        <rect x="-110" y="-17" width="220" height="34" rx="17" fill={done ? '#e2efdf' : '#f7f8ef'} stroke="#7b9c87"/>
        <text y="5" textAnchor="middle" className="solution-small">{done ? '↻ Fresh water · try ' + (salt ? 'sand' : 'salt') : '↻ Reset with fresh water'}</text>
      </Tap>}
      <path d="M24 337 H536" stroke="#cbd6c7" strokeWidth="2"/>
      {Object.entries(bowls).map(([kind, bowl]) => <g key={kind} transform={'translate(' + bowl.x + ' ' + bowl.y + ')'}>
        <path d="M-57 0 Q-48 46 0 46 Q48 46 57 0" fill="#dfc6a4" stroke="#a18668" strokeWidth="2"/>
        <ellipse rx="57" ry="15" fill="#f1e3cb" stroke="#a18668" strokeWidth="2"/>
        <path d="M-48 0 Q-17 -42 12 -24 Q34 -19 48 0 Q0 13 -48 0Z" fill={kind === 'salt' ? '#fff8e3' : '#c6a371'} stroke="#b49a76"/>
        {specks.slice(0,22).map((p,i) => <circle key={i} cx={(p.x - .5) * 74} cy={-p.y * 16} r="1.5" fill={kind === 'salt' ? '#cec2a4' : '#947344'}/>)}
        <text y="77" textAnchor="middle" className="solution-label">{kind === 'salt' ? 'Salt' : 'Sand'}</text>
        {done && salt && kind === 'salt' && <text y="99" textAnchor="middle" className="solution-small">Solute</text>}
      </g>)}
      <Beaker x={190} y={112} width={180} height={220} fill={.8}>
        {added && specks.slice(0,32).map((p,i) => {
          const sedimentX = 22 + p.x * 135;
          const sedimentY = 204 + p.y * 9;
          const moving = salt ? progress : v.stirring ? .68 : 0;
          return <rect key={i} x={sedimentX + moving * ((p.y - .5) * 19)}
            y={sedimentY - moving * (30 + p.y * 112)} width="4" height="3.6" rx=".5"
            className="solution-trial-grain" opacity={salt ? 1 - progress : 1}
            fill={salt ? '#fff9e9' : '#b58b50'} stroke={salt ? '#b4a88c' : '#8c6e41'} strokeWidth=".6"/>;
        })}
        {v.stirring && <path d="M21 99 Q90 83 159 100 M30 148 Q90 169 150 150" fill="none" stroke="#7faeb4" strokeWidth="1.7"/>}
      </Beaker>
      <text x="280" y="363" textAnchor="middle" className="solution-label">{done && salt ? 'Water · solvent' : 'Water'}</text>
      {done && <text x="280" y="400" textAnchor="middle" className="solution-small">{salt ? 'The salt has dissolved.' : v.stirring ? 'Sand moves with the stirring water.' : 'The sand settles at the bottom.'}</text>}
      {v.phase === 'choose' && <path d={v.spoon.x < 280 ? 'M78 205 Q57 224 76 249' : 'M474 205 Q453 224 472 249'} className="solution-guide"/>}
      {v.phase === 'carry' && <path d={salt ? 'M132 257 Q153 135 229 135' : 'M426 257 Q409 135 331 135'} className="solution-guide"/>}
      {v.phase === 'mix' && <g pointerEvents="none">
        <path d="M241 226 A42 29 0 1 1 244 263 m-2 -10 2 10 10 -4" className="solution-guide"/>
        <text x="280" y="175" textAnchor="middle" className="solution-small">Stir ↻</text>
      </g>}
      <g transform={'translate(' + v.spoon.x + ' ' + v.spoon.y + ')'} role="button" tabIndex="0"
        className="solution-spoon" aria-label="Mixing spoon"
        aria-description={added ? 'Left or right arrows stir. Reset with fresh water to try the other material.' : 'Move the spoon to a bowl to scoop. With keyboard, move left or right to choose a bowl, then press Enter to scoop and Enter again to add.'}
        onPointerDown={start} onPointerMove={pointerMove} onPointerUp={end} onPointerCancel={e => end(e,true)} onLostPointerCapture={e => end(e,true)}
        onKeyDown={keyDown} onKeyUp={() => update({ stirring: false })} onBlur={() => update({ stirring: false })}>
        <path d="M7 -4 L49 -66" stroke="#79918b" strokeWidth="10" strokeLinecap="round"/>
        <path d="M11 -9 L47 -63" stroke="#eaf1e9" strokeWidth="3" strokeLinecap="round"/>
        <ellipse rx="22" ry="12" transform="rotate(-12)" fill="#dbe6df" stroke="#7a8f89" strokeWidth="2"/>
        {v.phase === 'carry' && <path d="M-17 0 Q-6 -22 16 -4 Q0 9 -17 0Z" fill={salt ? '#fff7df' : '#c3a06d'} stroke="#b09a75"/>}
        <path d="M-14 2 q4 5 11 4" stroke="white" fill="none" strokeWidth="2"/>
        <path d="M5 -2 L49 -66" stroke="transparent" strokeWidth="32"/>
        <ellipse rx="29" ry="22" fill="transparent"/>
      </g>
    </svg>
  </Scene>;
}

export default function SolutionView() {
  const [trial, setTrial] = useState(0);
  const [previous, setPrevious] = useState(null);
  const [finished, setFinished] = useState([]);
  useDiscovery('solution', finished.includes('salt') && finished.includes('sand'));
  function finish(kind) {
    setPrevious(kind);
    setFinished(values => values.includes(kind) ? values : [...values, kind]);
  }
  return <Trial key={trial} previous={previous} onFinish={finish} onReset={() => setTrial(value => value + 1)}/>;
}
