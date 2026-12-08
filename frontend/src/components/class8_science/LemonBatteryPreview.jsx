import React, { useRef, useState } from 'react';
import './LemonBatteryPreview.css';

const LEMONS = [245, 425, 605];
const ITEMS = {
  copper: { home: [82, 104] },
  iron: { home: [82, 194] },
  led: { home: [82, 284], target: [425, 77] },
};

/** A simplified version of the lemon circuit in Activity 4.6. */
export default function LemonBatteryPreview() {
  const [placed, setPlaced] = useState({ copper: [], iron: [], led: false });
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  const electrodesReady = placed.copper.length === LEMONS.length && placed.iron.length === LEMONS.length;
  const complete = electrodesReady && placed.led;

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
    if (event.pointerType === 'mouse' && event.button !== 0) return;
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
    if (!cancelled && p) {
      const x = p.x - active.dx;
      const y = p.y - active.dy;
      if (active.name === 'led') {
        if (Math.hypot(x - 425, y - 77) < 45) setPlaced((old) => ({ ...old, led: true }));
      } else {
        const offset = active.name === 'iron' ? -16 : 16;
        const index = LEMONS.findIndex((lemon, i) => !placed[active.name].includes(i) && Math.abs(x - (lemon + offset)) < 24 && Math.abs(y - 240) < 38);
        if (index !== -1) setPlaced((old) => ({ ...old, [active.name]: [...old[active.name], index] }));
      }
    }
    dragRef.current = null;
    setDrag(null);
  }

  function part(name) {
    if (name === 'led' ? placed.led : placed[name].length === LEMONS.length) return null;
    const [homeX, homeY] = ITEMS[name].home;
    const x = drag?.name === name ? drag.x : homeX;
    const y = drag?.name === name ? drag.y : homeY;
    return (
      <g key={name} className="lb-part"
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

  const message = !electrodesReady ? 'Drag an iron nail and a copper wire into each lemon. Then attach the LED.'
    : !placed.led ? 'Drag the LED to the dotted space to complete the circuit.'
      : 'The circuit is complete!';

  return (
    <section className="lemon-battery" aria-labelledby="lemon-title">
      <div className="lb-heading">
        <span>ACTIVITY 4.6</span>
        <h2 id="lemon-title">Make a lemon battery</h2>
        <p>{message}</p>
      </div>
      <svg className="lb-scene" viewBox="0 0 760 420" role="img" aria-label={`Three lemons for a battery. ${message}${complete ? ' Chemical reactions in the lemons produce electricity, even without an ordinary battery.' : ''}`}>
        <defs>
          <radialGradient id="lb-lemon-fill"><stop offset="0" stopColor="#fff1a3" /><stop offset="1" stopColor="#e7bd38" /></radialGradient>
          <radialGradient id="lb-glow"><stop offset="0" stopColor="#fff29d" stopOpacity=".9" /><stop offset="1" stopColor="#fff29d" stopOpacity="0" /></radialGradient>
        </defs>
        <rect x="23" y="30" width="117" height="339" rx="12" className="lb-tray" />
        <text x="81" y="54" textAnchor="middle" className="lb-tray-title">PARTS</text>
        <text x="415" y="385" textAnchor="middle" className="lb-label">Lemon juice is the electrolyte</text>
        <g>
          <path d="M 280 362 H 298" className="lb-iron" /><text x="305" y="367" className="lb-label">Iron nail</text>
          <path d="M 410 362 H 428" className="lb-copper" /><text x="435" y="367" className="lb-label">Copper wire</text>
        </g>
        <path d="M 175 343 H 692" className="lb-table" />
        {LEMONS.map((x, i) => <g key={x}>
          <path d={`M ${x - 37} 299 C ${x - 34} 265 ${x - 18} 250 ${x} 252 C ${x + 18} 250 ${x + 34} 265 ${x + 37} 299 C ${x + 32} 329 ${x + 14} 334 ${x} 332 C ${x - 14} 334 ${x - 32} 329 ${x - 37} 299 Z`} className="lb-lemon" />
          {placed.iron.includes(i) && <><path className="lb-iron" d={`M ${x - 16} 240 V 285`} /><path className="lb-iron-head" d={`M ${x - 22} 240 H ${x - 10}`} /></>}
          {placed.copper.includes(i) && <path className="lb-copper" d={`M ${x + 16} 240 V 285`} />}
        </g>)}
        {LEMONS.map((x, i) => <g key={`slots-${x}`}>
          {!placed.iron.includes(i) && <path className="lb-slot" d={`M ${x - 23} 237 H ${x - 9} M ${x - 16} 237 V 268`} />}
          {!placed.copper.includes(i) && <path className="lb-slot" d={`M ${x + 16} 237 V 268`} />}
        </g>)}
        {LEMONS.slice(0, -1).map((x, i) => <path key={x} className="lb-wire" d={`M ${x + 16} 240 V 215 H ${LEMONS[i + 1] - 16} V 240`} />)}
        <path className="lb-wire" d="M 229 240 V 131 H 407 V 96" />
        <path className="lb-wire" d="M 621 240 V 131 H 443 V 96" />
        {!placed.led && <rect x="400" y="48" width="50" height="53" rx="9" className="lb-slot-box" />}
        <text x="391" y="115" className="lb-small">-</text><text x="448" y="115" className="lb-small">+</text>
        {complete && <text x="425" y="19" textAnchor="middle" className="lb-success"><tspan x="425">Chemical reactions in the lemons produce electricity,</tspan><tspan x="425" dy="17">even without an ordinary battery!</tspan></text>}
        {placed.led && <g transform="translate(425 77)">{complete && <circle r="48" className="lb-glow" />}<Led lit={complete} /></g>}
        {part('copper')}{part('iron')}{part('led')}
      </svg>
      <div className="lb-controls">
        <button type="button" className="lb-reset" onClick={() => setPlaced({ copper: [], iron: [], led: false })}>Start again</button>
        {['copper', 'iron'].map((name) => placed[name].length < LEMONS.length && <button key={name} className="lb-keyboard" type="button" onClick={() => setPlaced((old) => ({ ...old, [name]: [...old[name], LEMONS.findIndex((_, i) => !old[name].includes(i))] }))}>Place {name === 'iron' ? 'iron nail' : 'copper wire'} in next lemon</button>)}
        {!placed.led && <button className="lb-keyboard" type="button" onClick={() => setPlaced((old) => ({ ...old, led: true }))}>Attach LED</button>}
      </div>
      <p className="lb-note" aria-live="polite">{complete ? 'The lemon juice conducts inside each cell. Connecting several cells can provide enough voltage for an LED.' : 'Keep the two metals apart in each lemon. Use several lemons in a chain to light an LED.'}</p>
    </section>
  );
}

function Led({ lit = false }) {
  return <g><path className="lb-led-leg" d="M -18 19 V 0 M 18 19 V 0" /><path className={lit ? 'lb-led is-lit' : 'lb-led'} d="M -18 1 V -5 C -18 -28 18 -28 18 -5 V 1 Z" /><path className="lb-led-shine" d="M -10 -12 Q -5 -20 0 -20" /></g>;
}
