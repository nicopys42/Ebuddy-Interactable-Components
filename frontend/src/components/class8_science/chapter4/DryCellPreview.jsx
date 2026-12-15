import React, { useRef, useState } from 'react';
import './DryCellPreview.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

// A simplified cross-section of one kind of dry cell, the zinc-carbon cell.
const PARTS = [
  { id: 'rod', name: 'Carbon rod', y: 136 },
  { id: 'mix', name: 'Manganese dioxide mix', y: 205 },
  { id: 'paste', name: 'Electrolyte paste', y: 274 },
  { id: 'cup', name: 'Zinc container', y: 343 },
  { id: 'cap', name: 'Metal cap (+)', y: 412 },
];

function svgPoint(event) {
  const svg = event.currentTarget.ownerSVGElement;
  const matrix = svg?.getScreenCTM();
  if (!matrix) return null;
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(matrix.inverse());
}

function PieceIcon({ id, x, y }) {
  if (id === 'cup') return <path className="dry-cell-icon-zinc" d={`M${x - 16} ${y - 18} V${y + 17} Q${x - 16} ${y + 21} ${x - 12} ${y + 21} H${x + 12} Q${x + 16} ${y + 21} ${x + 16} ${y + 17} V${y - 18}`} />;
  if (id === 'rod') return <rect className="dry-cell-icon-rod" x={x - 4} y={y - 20} width="8" height="40" rx="3" />;
  if (id === 'cap') return <path className="dry-cell-icon-cap" d={`M${x - 17} ${y + 9} V${y - 4} H${x - 7} V${y - 11} H${x + 7} V${y - 4} H${x + 17} V${y + 9} Z`} />;
  if (id === 'paste') return <rect className="dry-cell-icon-paste" x={x - 16} y={y - 17} width="32" height="34" rx="5" />;
  return <rect className="dry-cell-icon-mix" x={x - 16} y={y - 17} width="32" height="34" rx="5" />;
}

export default function DryCellPreview() {
  const [placed, setPlaced] = useState([]);
  const [dragging, setDragging] = useState(null);
  const [circuit, setCircuit] = useState(false);
  const [closed, setClosed] = useState(false);
  const dragRef = useRef(null);
  const complete = placed.length === PARTS.length;
  useObservation('dry', complete && circuit && closed,
    !complete ? 'Drag the named parts into the dry cell.' : circuit ? 'Close the switch to light the bulb.' : 'Connect the cell to the bulb.',
    'Connecting both terminals in a closed loop lets the dry cell light the bulb.');
  const has = (id) => placed.includes(id);

  function place(id) {
    setPlaced((previous) => previous.includes(id) ? previous : [...previous, id]);
  }
  function start(event, id) {
    if (has(id) || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const point = svgPoint(event);
    if (!point) return;
    event.preventDefault();
    dragRef.current = { id, pointerId: event.pointerId, x: point.x, y: point.y };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging({ id, dx: 0, dy: 0 });
  }
  function move(event) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    const point = svgPoint(event);
    if (point) setDragging({ id: dragRef.current.id, dx: point.x - dragRef.current.x, dy: point.y - dragRef.current.y });
  }
  function finish(event, cancelled = false) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    const point = svgPoint(event);
    if (!cancelled && point && point.x >= 305 && point.x <= 750 && point.y >= 65 && point.y <= 475) place(dragRef.current.id);
    dragRef.current = null;
    setDragging(null);
  }
  function reset() {
    setPlaced([]);
    setDragging(null);
    setCircuit(false);
    setClosed(false);
  }

  return (
    <section className="dry-cell" aria-labelledby="dry-cell-title">
      <header className="dry-cell-heading">
        <p className="dry-cell-kicker">INSIDE A DRY CELL</p>
        <h2 id="dry-cell-title">Build a dry cell</h2>
      </header>

      <svg className="dry-cell-scene" viewBox="0 0 760 500" role="group" aria-label="A dry cell assembly activity with draggable parts on the left and an assembly area on the right">
        <rect x="8" y="8" width="744" height="484" rx="12" className="dry-cell-background" />
        <text x="128" y="43" textAnchor="middle" className="dry-cell-zone-title">Parts</text>
        <text x="525" y="43" textAnchor="middle" className="dry-cell-zone-title">Assemble here</text>
        <line x1="287" y1="62" x2="287" y2="473" className="dry-cell-divider" />
        {dragging && <rect x="305" y="65" width="435" height="405" rx="12" className="dry-cell-drop" />}

        {/* Fixed outlines make the destination easy to recognise even before assembly. */}
        <path d="M425 168 V398 Q425 411 438 411 H522 Q535 411 535 398 V168" className="dry-cell-outline" />
        <rect x="459" y="170" width="42" height="218" rx="4" className="dry-cell-outline" />
        {!placed.length && <text x="480" y="295" textAnchor="middle" className="dry-cell-ghost-text">Drop parts here</text>}

        {has('cup') && <path d="M425 168 V398 Q425 411 438 411 H522 Q535 411 535 398 V168" className="dry-cell-zinc" />}
        {has('paste') && <rect x="433" y="184" width="94" height="216" rx="6" className="dry-cell-paste" />}
        {has('mix') && <rect x="452" y="190" width="56" height="203" rx="5" className="dry-cell-mix" />}
        {has('rod') && <rect x="473" y="152" width="14" height="228" rx="3" className="dry-cell-rod" />}
        {has('cap') && <g><path d="M465 155 V140 H473 V130 H487 V140 H495 V155 Z" className="dry-cell-cap" /><text x="480" y="150" textAnchor="middle" className="dry-cell-plus">+</text></g>}
        {has('cup') && <text x="438" y="406" className="dry-cell-minus">−</text>}

        {/* Always-visible labels remain as parts are placed. */}
        {has('cap') && <g><path d="M495 145 H548" className="dry-cell-leader" /><text x="554" y="149" className="dry-cell-label">Metal cap (+)</text></g>}
        {has('rod') && <g><path d="M487 174 H548" className="dry-cell-leader" /><text x="554" y="178" className="dry-cell-label">Carbon rod</text></g>}
        {has('mix') && <g><path d="M506 225 H548" className="dry-cell-leader" /><text x="554" y="225" className="dry-cell-label"><tspan x="554">Manganese dioxide</tspan><tspan x="554" dy="16">and carbon mix</tspan></text></g>}
        {has('paste') && <g><path d="M527 290 H548" className="dry-cell-leader" /><text x="554" y="286" className="dry-cell-label"><tspan x="554">Electrolyte</tspan><tspan x="554" dy="16">paste</tspan></text></g>}
        {has('cup') && <g><path d="M535 372 H548" className="dry-cell-leader" /><text x="554" y="368" className="dry-cell-label"><tspan x="554">Zinc container</tspan><tspan x="554" dy="16">(−)</tspan></text></g>}

        {circuit && <g>
          <path d="M480 130 V100 H365 Q340 100 340 125 V142 M340 178 V250 M340 282 V365 Q340 390 365 390 H425" className="dry-cell-wire" />
          <path d="M340 142 C330 142 324 149 324 157 C324 164 329 168 333 171 L347 171 C351 168 356 164 356 157 C356 149 350 142 340 142 Z" className={`dry-cell-bulb ${closed ? 'is-on' : ''}`} />
          <path d="M333 171 H347 V178 H333 Z M333 175 H347" className="dry-cell-bulb-base" />
          <path d="M334 162 L336 155 L340 160 L344 155 L346 162" className="dry-cell-filament" />
          <circle cx="340" cy="250" r="4" className="dry-cell-contact" />
          <circle cx="340" cy="282" r="4" className="dry-cell-contact" />
          <line x1="340" y1="250" x2={closed ? '340' : '355'} y2={closed ? '282' : '278'} className="dry-cell-wire" />
          <text x="353" y="270" className="dry-cell-label">Switch</text>
          {closed && <g className="dry-cell-reaction" aria-hidden="true"><circle cx="445" cy="252" r="4" /><circle cx="514" cy="322" r="4" /><circle cx="445" cy="349" r="3" /></g>}
        </g>}

        {PARTS.map((part) => {
          const offset = dragging?.id === part.id ? dragging : { dx: 0, dy: 0 };
          return <g key={part.id} transform={`translate(${offset.dx} ${offset.dy})`} className={`dry-cell-part ${has(part.id) ? 'is-placed' : ''}`} role="button" tabIndex={has(part.id) ? -1 : 0} aria-label={`${has(part.id) ? 'Placed' : 'Place'} ${part.name}`} aria-disabled={has(part.id)}
            onPointerDown={(event) => start(event, part.id)} onPointerMove={move} onPointerUp={finish}
            onPointerCancel={(event) => finish(event, true)} onLostPointerCapture={(event) => finish(event, true)}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); place(part.id); } }}>
            <rect x="24" y={part.y - 28} width="244" height="56" rx="9" className="dry-cell-part-card" />
            <PieceIcon id={part.id} x={53} y={part.y} />
            <text x="83" y={part.y + 4} className="dry-cell-part-name">{part.name}</text>
            {has(part.id) && <text x="248" y={part.y + 4} className="dry-cell-check">✓</text>}
          </g>;
        })}
      </svg>

      <div className="dry-cell-actions">
        {complete && !circuit && <button className="dry-cell-primary" type="button" onClick={() => setCircuit(true)}>Connect the circuit</button>}
        {circuit && <button className="dry-cell-primary" type="button" aria-pressed={closed} onClick={() => setClosed((value) => !value)}>{closed ? 'Open switch' : 'Close switch'}</button>}
        <button type="button" onClick={reset}>Start again</button>
      </div>
      <p className="dry-cell-observation" aria-live="polite">
        {closed ? 'Chemical changes inside the cell provide energy to light the bulb.' : complete ? (circuit ? 'The circuit is connected. Close the switch to light the bulb.' : 'Your dry cell is assembled! Connect a bulb and switch to its terminals.') : `${placed.length} of ${PARTS.length} parts placed. Drag a part into the cell, or focus it and press Enter.`}
      </p>
    </section>
  );
}
