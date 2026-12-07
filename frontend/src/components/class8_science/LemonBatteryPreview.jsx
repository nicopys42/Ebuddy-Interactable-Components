import React, { useRef, useState } from 'react';
import './LemonBatteryPreview.css';

const LEMONS = [245, 335, 425, 515, 605];
const ITEMS = {
  copper: { home: [82, 104], target: [261, 240] },
  iron: { home: [82, 194], target: [229, 240] },
  led: { home: [82, 284], target: [425, 77] },
};

/** A simplified version of the five-lemon circuit in Activity 4.6. */
export default function LemonBatteryPreview() {
  const [placed, setPlaced] = useState({ copper: false, iron: false, led: false });
  const [repeated, setRepeated] = useState(false);
  const [wired, setWired] = useState(false);
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  const readyToRepeat = placed.copper && placed.iron;
  const complete = wired && placed.led;

  function point(event) {
    const svg = event.currentTarget.ownerSVGElement;
    const matrix = svg?.getScreenCTM();
    if (!matrix) return null;
    const p = svg.createSVGPoint();
    p.x = event.clientX;
    p.y = event.clientY;
    return p.matrixTransform(matrix.inverse());
  }
  function start(event, name) {
    if ((event.pointerType === 'mouse' && event.button !== 0) || (name === 'led' && !wired)) return;
    const p = point(event);
    if (!p) return;
    event.preventDefault();
    const [x, y] = ITEMS[name].home;
    dragRef.current = { name, pointerId: event.pointerId, dx: p.x - x, dy: p.y - y };
    setDrag({ name, x, y });
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    const p = point(event);
    if (p) setDrag({ name: dragRef.current.name, x: p.x - dragRef.current.dx, y: p.y - dragRef.current.dy });
  }
  function finish(event, cancelled = false) {
    const active = dragRef.current;
    if (!active || active.pointerId !== event.pointerId) return;
    const p = point(event);
    const [tx, ty] = ITEMS[active.name].target;
    if (!cancelled && p && Math.hypot(p.x - active.dx - tx, p.y - active.dy - ty) < 45) {
      setPlaced((old) => ({ ...old, [active.name]: true }));
    }
    dragRef.current = null;
    setDrag(null);
  }

  function part(name) {
    if (placed[name]) return null;
    const [homeX, homeY] = ITEMS[name].home;
    const x = drag?.name === name ? drag.x : homeX;
    const y = drag?.name === name ? drag.y : homeY;
    return (
      <g key={name} className={`lb-part ${name === 'led' && !wired ? 'lb-disabled' : ''}`}
        transform={`translate(${x} ${y})`} onPointerDown={(event) => start(event, name)}
        onPointerMove={move} onPointerUp={finish} onPointerCancel={(event) => finish(event, true)}
        onLostPointerCapture={(event) => finish(event, true)}>
        <rect x="-39" y="-36" width="78" height="75" rx="9" className="lb-hit" />
        {name === 'copper' && <><path className="lb-copper" d="M 0 -25 V 25" /><circle cx="0" cy="-25" r="4" className="lb-copper-fill" /></>}
        {name === 'iron' && <><path className="lb-iron" d="M 0 -25 V 25" /><path className="lb-iron-head" d="M -7 -25 H 7" /></>}
        {name === 'led' && <Led />}
        <text className="lb-label" x="0" y="55" textAnchor="middle">{name === 'copper' ? 'Copper wire' : name === 'iron' ? 'Iron nail' : 'LED'}</text>
      </g>
    );
  }

  const message = !readyToRepeat ? 'Drag the copper wire and iron nail into the first lemon.'
    : !repeated ? 'Good! Add the same two metals to the other lemons.'
      : !wired ? 'Join the lemons in a chain.'
        : !placed.led ? 'Drag the LED to the dotted space to complete the circuit.'
          : 'The lemons work together as a battery and the LED glows.';

  return (
    <section className="lemon-battery" aria-labelledby="lemon-title">
      <div className="lb-heading">
        <span>ACTIVITY 4.6</span>
        <h2 id="lemon-title">Make a lemon battery</h2>
        <p>{message}</p>
      </div>
      <svg className="lb-scene" viewBox="0 0 760 420" role="img" aria-label={`Five lemons for a battery. ${message}`}>
        <defs>
          <radialGradient id="lb-lemon-fill"><stop offset="0" stopColor="#fff1a3" /><stop offset="1" stopColor="#e7bd38" /></radialGradient>
          <radialGradient id="lb-glow"><stop offset="0" stopColor="#fff29d" stopOpacity=".9" /><stop offset="1" stopColor="#fff29d" stopOpacity="0" /></radialGradient>
        </defs>
        <rect x="23" y="30" width="117" height="339" rx="12" className="lb-tray" />
        <text x="81" y="54" textAnchor="middle" className="lb-tray-title">PARTS</text>
        <text x="415" y="385" textAnchor="middle" className="lb-label">Lemon juice is the electrolyte</text>
        {readyToRepeat && <g>
          <path d="M 280 362 H 298" className="lb-iron" /><text x="305" y="367" className="lb-label">Iron nail</text>
          <path d="M 410 362 H 428" className="lb-copper" /><text x="435" y="367" className="lb-label">Copper wire</text>
        </g>}
        <path d="M 175 343 H 692" className="lb-table" />
        {LEMONS.map((x, i) => <g key={x}>
          <path d={`M ${x - 37} 299 C ${x - 34} 265 ${x - 18} 250 ${x} 252 C ${x + 18} 250 ${x + 34} 265 ${x + 37} 299 C ${x + 32} 329 ${x + 14} 334 ${x} 332 C ${x - 14} 334 ${x - 32} 329 ${x - 37} 299 Z`} className="lb-lemon" />
          {(i === 0 ? placed.iron : repeated) && <><path className="lb-iron" d={`M ${x - 16} 240 V 285`} /><path className="lb-iron-head" d={`M ${x - 22} 240 H ${x - 10}`} /></>}
          {(i === 0 ? placed.copper : repeated) && <path className="lb-copper" d={`M ${x + 16} 240 V 285`} />}
        </g>)}
        {!placed.iron && <path className="lb-slot" d="M 229 237 V 268" />}
        {!placed.copper && <path className="lb-slot" d="M 261 237 V 268" />}
        {wired && LEMONS.slice(0, -1).map((x) => <path key={x} className="lb-wire" d={`M ${x + 16} 240 V 215 H ${x + 74} V 240`} />)}
        {wired && <>
          <path className="lb-wire" d="M 229 240 V 131 H 407 V 96" />
          <path className="lb-wire" d="M 621 240 V 131 H 443 V 96" />
          {!placed.led && <rect x="400" y="48" width="50" height="53" rx="9" className="lb-slot-box" />}
          <text x="391" y="115" className="lb-small">−</text><text x="448" y="115" className="lb-small">+</text>
        </>}
        {placed.led && <g transform="translate(425 77)">{complete && <circle r="48" className="lb-glow" />}<Led lit={complete} /></g>}
        {part('copper')}{part('iron')}{part('led')}
      </svg>
      <div className="lb-controls">
        {readyToRepeat && !repeated && <button type="button" onClick={() => setRepeated(true)}>Add metals to the other lemons</button>}
        {repeated && !wired && <button type="button" onClick={() => setWired(true)}>Connect the lemons</button>}
        <button type="button" className="lb-reset" onClick={() => { setPlaced({ copper: false, iron: false, led: false }); setRepeated(false); setWired(false); }}>Start again</button>
        {!placed.copper && <button className="lb-keyboard" type="button" onClick={() => setPlaced((old) => ({ ...old, copper: true }))}>Place copper wire</button>}
        {!placed.iron && <button className="lb-keyboard" type="button" onClick={() => setPlaced((old) => ({ ...old, iron: true }))}>Place iron nail</button>}
        {wired && !placed.led && <button className="lb-keyboard" type="button" onClick={() => setPlaced((old) => ({ ...old, led: true }))}>Attach LED</button>}
      </div>
      <p className="lb-note" aria-live="polite">{complete ? 'The lemon juice conducts inside each cell. Connecting several cells can provide enough voltage for an LED.' : 'Keep the two metals apart in each lemon. Use several lemons in a chain to light an LED.'}</p>
    </section>
  );
}

function Led({ lit = false }) {
  return <g><path className="lb-led-leg" d="M -18 19 V 0 M 18 19 V 0" /><path className={lit ? 'lb-led is-lit' : 'lb-led'} d="M -18 1 V -5 C -18 -28 18 -28 18 -5 V 1 Z" /><path className="lb-led-shine" d="M -10 -12 Q -5 -20 0 -20" /></g>;
}
