import React, { useRef, useState } from 'react';
import './LiftingMagnetPreview.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

const INITIAL_ITEMS = [
  { id: 'a', x: 180, carried: false },
  { id: 'b', x: 340, carried: false },
  { id: 'c', x: 500, carried: false },
];
const LIMITS = { min: 100, max: 540 };
const clampX = (value) => Math.min(LIMITS.max, Math.max(LIMITS.min, value));

// A qualitative demonstration: a nearby iron piece attaches to an energised magnet.
function moveCrane(previous, nextX) {
  const x = clampX(nextX);
  const items = previous.items.map((item) => item.carried ? { ...item, x } : item);
  const alreadyCarrying = items.some((item) => item.carried);
  if (previous.on && !alreadyCarrying) {
    const index = items.findIndex((item) => Math.abs(item.x - x) < 28);
    if (index !== -1) items[index] = { ...items[index], x, carried: true };
  }
  return { ...previous, x, items };
}

export default function LiftingMagnetPreview() {
  const [crane, setCrane] = useState({ x: 180, on: false, items: INITIAL_ITEMS });
  const [dragging, setDragging] = useState(false);
  const pointer = useRef(null);
  const carrying = crane.items.some((item) => item.carried);

  useObservation('crane', !crane.on && crane.items.some((item, i) => Math.abs(item.x - INITIAL_ITEMS[i].x) > 60),
    carrying ? 'Carry the iron to a new spot, then open the switch.' : 'Move over a piece of iron and switch the magnet on.',
    'Current lets the crane pick up iron. Opening the circuit releases it.');
  function toggleMagnet() {
    setCrane((previous) => {
      if (previous.on) {
        return { ...previous, on: false, items: previous.items.map((item) => (
          item.carried ? { ...item, x: previous.x, carried: false } : item
        )) };
      }
      return moveCrane({ ...previous, on: true }, previous.x);
    });
  }

  function pointerX(event) {
    const svg = event.currentTarget.ownerSVGElement;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return null;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(matrix.inverse()).x;
  }

  function startDrag(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const x = pointerX(event);
    if (x === null) return;
    event.preventDefault();
    pointer.current = { id: event.pointerId, offset: x - crane.x };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function drag(event) {
    if (pointer.current?.id !== event.pointerId) return;
    const x = pointerX(event);
    const offset = pointer.current.offset;
    if (x !== null) setCrane((previous) => moveCrane(previous, x - offset));
  }

  function endDrag(event) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    setDragging(false);
  }

  return (
    <section className="lifting-preview" aria-labelledby="lifting-preview-title">
      <div className="lifting-preview-heading">
        <p className="lifting-preview-kicker">REAL-WORLD EXAMPLE · 4.2.2</p>
        <h2 id="lifting-preview-title">A magnet that can let go</h2>
      </div>

      <svg className="lifting-preview-scene" viewBox="0 0 640 360" role="img"
        aria-label={`A scrap-yard crane with a cell, ${crane.on ? 'closed' : 'open'} switch, wiring and an electromagnet${carrying ? ' holding an iron piece' : ''}.`}>
        <title>A lifting electromagnet at a scrap yard</title>
        <rect className="lifting-preview-ground" x="28" y="320" width="584" height="15" rx="3" />
        <path className="lifting-preview-stand" d="M 75 320 V 64 H 565" />
        <path className="lifting-preview-stand-base" d="M 43 320 H 108" />
        <path className="lifting-preview-rail" d="M 102 89 H 548" />

        {/* A cell and switch complete the circuit through the moving magnet's coil. */}
        <g className={`lifting-preview-circuit${crane.on ? ' is-on' : ''}`}>
          <path d="M 77 31 H 155" />
          <path d={`M 199 31 V 45 H ${crane.x - 17} V 226 L ${crane.x - 30} 240`} />
          {/* The small bridge shows the return wire crossing the other lead, not connecting to it. */}
          <path d={`M 25 31 H 15 V 54 H ${crane.x - 23} q 6 -9 12 0 H ${crane.x + 17} V 226 L ${crane.x + 30} 240`} />
        </g>
        <rect className="lifting-preview-power" x="25" y="17" width="52" height="28" rx="5" />
        <text className="lifting-preview-power-mark" x="32" y="36">−</text>
        <text className="lifting-preview-power-mark" x="61" y="36">+</text>
        <text className="lifting-preview-circuit-label" x="51" y="60" textAnchor="middle">Cell</text>
        <circle className="lifting-preview-switch-contact" cx="155" cy="31" r="4" />
        <circle className="lifting-preview-switch-contact" cx="199" cy="31" r="4" />
        <line className="lifting-preview-switch" x1="155" y1="31" x2={crane.on ? 199 : 191} y2={crane.on ? 31 : 13} />
        <text className="lifting-preview-circuit-label" x="177" y="60" textAnchor="middle">Switch</text>
        <text className="lifting-preview-hint" x="320" y="135" textAnchor="middle">Drag the magnet left or right</text>

        {crane.items.map((item) => (
          <g key={item.id} className={`lifting-preview-piece${dragging && item.carried ? ' is-dragging' : ''}`}
            style={{ transform: `translate(${item.x}px, ${item.carried ? 269 : 313}px)` }}>
            <path d="M -21 -7 H 21 V 7 H -21 Z" />
            <path className="lifting-preview-piece-detail" d="M -14 0 H 14" />
          </g>
        ))}

        <g className="lifting-preview-crane" transform={`translate(${crane.x} 0)`}
          onPointerDown={startDrag} onPointerMove={drag} onPointerUp={endDrag}
          onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
          <rect className="lifting-preview-trolley" x="-24" y="72" width="48" height="22" rx="5" />
          <text className="lifting-preview-component-label" x="0" y="207" textAnchor="middle">Electromagnet</text>
          <path className={`lifting-preview-magnet${crane.on ? ' is-on' : ''}`} d="M -39 230 H 39 V 254 Q 39 262 29 262 H -29 Q -39 262 -39 254 Z" />
          <path className={`lifting-preview-magnet-leads${crane.on ? ' is-on' : ''}`} d="M -17 230 V 232 L -30 240 M 17 230 V 232 L 30 240" />
          <path className="lifting-preview-coil" d="M -30 240 q 5 -9 10 0 t 10 0 t 10 0 t 10 0 t 10 0 t 10 0" />
          <text className="lifting-preview-magnet-label" x="0" y="257" textAnchor="middle">{crane.on ? 'ON' : 'OFF'}</text>
          <rect className="lifting-preview-hit" x="-50" y="204" width="100" height="67" rx="12" />
        </g>
        <text className="lifting-preview-label" x="320" y="353" textAnchor="middle">Iron pieces</text>
      </svg>

      <div className="lifting-preview-controls">
        <button type="button" className="lifting-preview-primary" aria-pressed={crane.on} onClick={toggleMagnet}>
          {crane.on ? 'Switch magnet off' : 'Switch magnet on'}
        </button>
        <div className="lifting-preview-move" role="group" aria-label="Move the crane">
          <button type="button" onClick={() => setCrane((previous) => moveCrane(previous, previous.x - 40))} aria-label="Move crane left">←</button>
          <button type="button" onClick={() => setCrane((previous) => moveCrane(previous, previous.x + 40))} aria-label="Move crane right">→</button>
        </div>
      </div>
      <p className="lifting-preview-status" aria-live="polite">
        {carrying ? 'The electromagnet holds the iron. Switch off to release it.' : crane.on ? 'The magnet is on. Move it near an iron piece.' : 'The magnet is off. Move it over a piece and switch it on.'}
      </p>
    </section>
  );
}
