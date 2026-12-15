import React, { useRef, useState } from 'react';
import './MoreCuriosities.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

function CuriosityFrame({ title, intro, children, question, note }) {
  return <section className="more-curiosity"><p className="more-curiosity-kicker">CHAPTER 1 · A QUESTION TO EXPLORE</p><h2>{title}</h2><p>{intro}</p>{children}<p className="more-curiosity-question">{question}</p>{note && <p className="more-curiosity-note">{note}</p>}</section>;
}

export function WaterDropCuriosity() {
  const [zoom, setZoom] = useState(false);
  useObservation('drop', zoom,
    'Look inside the clear drop. Does it still look empty?',
    'A clear-looking drop can hold a world of living things.');
  return <CuriosityFrame title="What could be hiding in a drop?" intro="Look at a drop of water, then look closer." question={zoom ? 'What else could be living where we cannot see it?' : 'Does a clear drop look empty to you?'} note="An imagined view: water samples vary, and not every drop contains microorganisms.">
    <button type="button" className="water-drop-button" onClick={() => setZoom((value) => !value)} aria-label={zoom ? 'Return to the water drop' : 'Look inside the water drop'} aria-pressed={zoom}>
    <svg className={`more-curiosity-scene water-drop-scene ${zoom ? 'is-zoomed' : ''}`} viewBox="0 0 640 330" role="img" aria-label={zoom ? 'An imagined magnified view of microorganisms that may be in a water sample.' : 'A clear drop of water.'}>
      <defs><clipPath id="drop-zoom"><circle cx="416" cy="164" r="125" /></clipPath></defs>
      <g className="water-drop-original"><path d="M320 36 C295 85 225 155 225 210 A95 95 0 0 0 415 210 C415 155 345 85 320 36 Z" fill="#b8e4eb" stroke="#73b8c7" strokeWidth="5" /><path d="M270 207 Q272 249 303 262" fill="none" stroke="#f6ffff" strokeWidth="9" strokeLinecap="round" /><circle cx="320" cy="195" r="26" fill="#fff" fillOpacity=".8" /><path d="M320 181 V209 M306 195 H334" stroke="#478f9a" strokeWidth="4" strokeLinecap="round" /><text x="320" y="250" textAnchor="middle" className="water-drop-hint">Tap the drop</text></g>
      <g className="water-drop-zoom">
        <path d="M132 104 C120 128 97 150 97 170 A35 35 0 0 0 167 170 C167 150 145 128 132 104 Z" fill="#b8e4eb" stroke="#73b8c7" strokeWidth="3" />
        <path d="M164 150 L285 71 M164 190 L285 257" stroke="#99c4bf" strokeDasharray="5 5" strokeWidth="3" />
        <circle cx="416" cy="164" r="125" fill="#e1f5f2" stroke="#72a99e" strokeWidth="5" />
        <g clipPath="url(#drop-zoom)" className="more-microbes">
          <g transform="translate(375 126) rotate(-20)"><ellipse rx="35" ry="20" fill="#84c7ac" stroke="#469c80" strokeWidth="3" /><circle r="6" fill="#4b9c80" /><path d="M-34 0 q-20 -15 -25 2" fill="none" stroke="#469c80" strokeWidth="3" /></g>
          <g transform="translate(465 195) rotate(25)"><ellipse rx="23" ry="36" fill="#e7a987" stroke="#c7785c" strokeWidth="3" /><circle r="7" fill="#c7785c" /></g>
          <path d="M396 220 q18 -24 32 0 t32 0" fill="none" stroke="#9b8ec3" strokeWidth="7" strokeLinecap="round" />
          <circle cx="467" cy="105" r="10" fill="#b0a3d0" /><circle cx="345" cy="190" r="7" fill="#e8bc75" />
        </g><text x="416" y="312" textAnchor="middle" className="water-drop-hint">Tap to return</text></g>
    </svg></button>
  </CuriosityFrame>;
}

function Face({ x, y, scale = 1, inverted = false }) {
  return <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${inverted ? 180 : 0})`}><ellipse rx="38" ry="46" fill="#e8b58c" stroke="#a77358" strokeWidth="3" /><path d="M-36 -13 Q-35 -51 0 -47 Q34 -49 37 -12 Q18 -28 0 -28 Q-20 -28 -36 -13 Z" fill="#54453d" /><circle cx="-13" cy="-2" r="3" fill="#3d3935" /><circle cx="13" cy="-2" r="3" fill="#3d3935" /><path d="M-11 19 Q0 27 11 19" fill="none" stroke="#8a5145" strokeWidth="3" strokeLinecap="round" /></g>;
}

export function SpoonCuriosity() {
  const [inside, setInside] = useState(true);
  useObservation('spoon', !inside,
    'Turn the spoon. Does your face turn too?',
    'The two sides of the same spoon give different views.');
  return <CuriosityFrame title="What happens to your reflection in a spoon?" intro="Look at your face in the two sides of a shiny spoon." question="Why might the two sides show different images?" note="Illustration for a face held some distance away. Very close to the inner side, the reflection can appear upright.">
    <svg className="more-curiosity-scene" viewBox="0 0 640 330" role="img" aria-label={`A face reflected in the ${inside ? 'inner side of a spoon, upside down at a suitable distance' : 'outer side of a spoon, upright and smaller'}.`}>
      <defs><linearGradient id="spoon-silver" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f9ffff" /><stop offset=".55" stopColor="#a9c0c2" /><stop offset="1" stopColor="#edf6f3" /></linearGradient></defs>
      <Face x={142} y={146} /> <text x="142" y="235" textAnchor="middle" className="more-scene-label">Your face</text>
      <path d="M212 145 H306" stroke="#8eaaa0" strokeWidth="3" strokeDasharray="5 5" />
      <path d="M387 165 Q387 184 384 197 L380 295 Q380 313 397 313 Q414 313 414 295 L410 197 Q407 184 407 165 Z" fill="url(#spoon-silver)" stroke="#81999a" strokeWidth="4" />
      <ellipse cx="397" cy="102" rx="62" ry="80" fill="url(#spoon-silver)" stroke="#81999a" strokeWidth="5" />
      <ellipse cx="397" cy="102" rx="51" ry="68" fill={inside ? '#c6dcda' : '#eaf5f2'} stroke={inside ? '#92b0ab' : '#fff'} strokeWidth="3" />
      <Face x={397} y={102} scale={inside ? .68 : .46} inverted={inside} />
      <text x="510" y="100" className="more-scene-label">{inside ? 'Inner side' : 'Outer side'}</text><text x="510" y="121" className="more-scene-label">{inside ? 'Inverted' : 'Upright'}</text>
    </svg><button type="button" onClick={() => setInside((value) => !value)}>{inside ? 'Turn to the outer side' : 'Turn to the inner side'}</button>
  </CuriosityFrame>;
}

export function SugarCuriosity() {
  const [phase, setPhase] = useState('scoop');
  const [spoon, setSpoon] = useState({ x: 145, y: 123 });
  const [stirProgress, setStirProgress] = useState(0);
  const drag = useRef(null);
  const stirring = useRef(0);
  const particles = [[330,177],[350,215],[375,160],[397,234],[420,172],[447,209],[315,246],[368,250],[427,237],[392,193],[456,250],[343,190]];
  const instruction = phase === 'scoop' ? 'First, drag the spoon down into the sugar bowl and release it.' : phase === 'loaded' ? 'Now drag the spoonful into the water and release it.' : phase === 'stir' ? 'Drag the spoon in circles in the water and watch the sugar.' : 'The sugar seems to have disappeared!';

  function updateStir(angle) {
    stirring.current = angle;
    const progress = Math.min(1, Math.abs(angle) / (Math.PI * 4));
    setStirProgress(progress);
    if (progress >= 1) setPhase('done');
  }

  function point(event) {
    const svg = event.currentTarget.ownerSVGElement;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return null;
    const p = svg.createSVGPoint(); p.x = event.clientX; p.y = event.clientY;
    return p.matrixTransform(matrix.inverse());
  }
  function start(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const p = point(event); if (!p) return;
    event.preventDefault();
    const offsetX = spoon.x - 393, offsetY = spoon.y - 205;
    const lastAngle = phase === 'stir' && Math.hypot(offsetX, offsetY) >= 20 ? Math.atan2(offsetY, offsetX) : null;
    drag.current = { id: event.pointerId, dx: p.x - spoon.x, dy: p.y - spoon.y, lastAngle };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (drag.current?.id !== event.pointerId) return;
    const p = point(event); if (!p) return;
    const x = Math.min(540, Math.max(60, p.x - drag.current.dx));
    const y = Math.min(270, Math.max(65, p.y - drag.current.dy));
    setSpoon({ x, y });
    if (phase === 'stir' && x >= 300 && x <= 480 && y >= 145 && y <= 270) {
      const dx = x - 393, dy = y - 205;
      if (Math.hypot(dx, dy) >= 20) {
        const angle = Math.atan2(dy, dx);
        if (drag.current.lastAngle !== null) {
          let delta = angle - drag.current.lastAngle;
          if (delta > Math.PI) delta -= Math.PI * 2;
          if (delta < -Math.PI) delta += Math.PI * 2;
          updateStir(stirring.current + delta);
        }
        drag.current.lastAngle = angle;
      } else drag.current.lastAngle = null;
    } else drag.current.lastAngle = null;
  }
  function finish(event, cancel = false) {
    if (drag.current?.id !== event.pointerId) return;
    const p = point(event);
    if (!cancel && p) {
      const x = p.x - drag.current.dx, y = p.y - drag.current.dy;
      if (phase === 'scoop' && x >= 65 && x <= 190 && y >= 190 && y <= 270) { setPhase('loaded'); setSpoon({ x: 145, y: 190 }); }
      if (phase === 'loaded' && x >= 300 && x <= 480 && y >= 135 && y <= 270) { setPhase('stir'); setSpoon({ x: 390, y: 195 }); }
    }
    drag.current = null;
  }
  function reset() { setPhase('scoop'); setSpoon({ x: 145, y: 123 }); setStirProgress(0); stirring.current = 0; drag.current = null; }
  function assist() {
    if (phase === 'scoop') { setPhase('loaded'); setSpoon({ x: 145, y: 190 }); }
    else if (phase === 'loaded') { setPhase('stir'); setSpoon({ x: 390, y: 195 }); }
    else if (phase === 'stir') updateStir(stirring.current + (stirring.current < 0 ? -1 : 1) * Math.PI * 2);
    else reset();
  }
  useObservation('sugar', phase === 'done',
    'Can you make the grains disappear using the spoon?',
    'The sugar grains disappeared into the water. Where might the sugar be now?');
  return <CuriosityFrame title="Where did the sugar go?" intro="Drag the spoon to scoop sugar, put it in the water, then stir in circles." question={phase === 'done' ? 'You cannot see the grains now. Is the sugar still there?' : 'What do you think will happen to the sugar?'}>
    <svg className="more-curiosity-scene" viewBox="0 0 640 330" role="group" aria-label={`Sugar and water activity. ${instruction}`}>
      <path d="M75 236 Q82 283 130 283 Q178 283 185 236 Z" fill="#dfc0a1" stroke="#9a7658" strokeWidth="4" />
      <ellipse cx="130" cy="236" rx="55" ry="13" fill="#fffefa" stroke="#cabdae" strokeWidth="3" />
      <text x="130" y="312" textAnchor="middle" className="more-scene-label">Sugar</text>
      <path d="M290 85 L305 275 Q307 288 321 288 H465 Q479 288 481 275 L496 85" fill="#eff9f7" stroke="#86a9a2" strokeWidth="5" />
      <path d="M295 135 H491 L478 274 Q477 282 465 282 H321 Q309 282 308 274 Z" fill="#b9e3e9" />
      <path d="M295 135 Q340 130 390 135 T491 135" fill="none" stroke="#78bdc9" strokeWidth="3" />
      {(phase === 'stir' || phase === 'done') && <><path d="M340 277 Q392 253 445 277 Z" fill="#fffefa" stroke="#e5d7b6" strokeWidth="2" opacity={1 - stirProgress} /><g opacity={stirProgress}>{particles.map(([x,y], i) => <circle key={i} cx={x} cy={y} r="4" fill="#fffefa" stroke="#f2cf83" strokeWidth="1.5" />)}</g></>}
      <text x="393" y="314" textAnchor="middle" className="more-scene-label">Water</text>
      {phase === 'scoop' && <g aria-hidden="true"><path d="M207 158 Q222 208 185 226" className="sugar-drag-guide" /><path d="M187 215 L182 228 L195 225" className="sugar-drag-guide" /><text x="78" y="63" className="sugar-drag-label">Drag the spoon</text></g>}
      {phase === 'stir' && <g aria-hidden="true"><path d="M353 203 A40 33 0 1 1 379 236 M369 237 L380 236 L378 225" className="sugar-stir-guide" /></g>}
      <g className="sugar-draggable-spoon" transform={`translate(${spoon.x} ${spoon.y})`} onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={(event) => finish(event, true)} onLostPointerCapture={(event) => finish(event, true)}>
        <path d="M12 -2 L76 -73" stroke="#879f9c" strokeWidth="11" strokeLinecap="round" /><ellipse cx="0" cy="0" rx="25" ry="10" fill="#d5e3df" stroke="#879f9c" strokeWidth="3" />
        {phase === 'loaded' && <path d="M-18 -3 Q0 -20 18 -3 Z" fill="#fffefa" stroke="#deded4" strokeWidth="2" />}
        <rect x="-32" y="-80" width="115" height="96" fill="transparent" />
      </g>
    </svg>
    <p className="sugar-instruction" aria-live="polite">{instruction}</p>
    <div className="sugar-actions"><button type="button" className={phase === 'stir' ? 'sugar-keyboard-stir' : undefined} onClick={assist}>{phase === 'scoop' ? 'Scoop sugar' : phase === 'loaded' ? 'Add sugar to water' : phase === 'stir' ? 'Stir once' : 'Start again'}</button>{phase !== 'scoop' && phase !== 'done' && <button type="button" className="sugar-reset" onClick={reset}>Start again</button>}</div>
  </CuriosityFrame>;
}
