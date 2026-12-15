import React, { useRef, useState } from 'react';
import './CoilCompassExperiment.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

// A qualitative outside-field model: the two ends act as opposite poles.
// Earth provides a constant northward background; the nail strengthens the coil.
export function getFieldAt(position, currentOn, hasNail) {
  const earth = { x: 0, y: -0.12 };
  if (!currentOn) return { ...earth, coilStrength: 0 };

  const influence = (poleX, sign) => {
    const dx = position.x - poleX;
    const dy = position.y - 185;
    const distance = Math.pow(dx * dx + dy * dy + 36 * 36, 1.5);
    const scale = sign * (hasNail ? 6000 : 2000) / distance;
    return { x: dx * scale, y: dy * scale };
  };
  const north = influence(405, 1);
  const south = influence(235, -1);
  const coilX = north.x + south.x;
  const coilY = north.y + south.y;
  return { x: earth.x + coilX, y: earth.y + coilY, coilStrength: Math.hypot(coilX, coilY) };
}

const INITIAL_POSITION = { x: 130, y: 185 };
const NAIL_HOME = { x: 130, y: -112 };
const NAIL_IN_COIL = { x: 0, y: 0 };
const NAIL_TARGET = { left: 218, right: 422, top: 163, bottom: 207 };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function getSvgPoint(event) {
  const svg = event.currentTarget.ownerSVGElement;
  const matrix = svg?.getScreenCTM();
  if (!svg || !matrix) return null;
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(matrix.inverse());
}

// Keep the compass outside the solid coil and within the diagram.
function constrainPosition(position) {
  const p = { x: clamp(position.x, 28, 612), y: clamp(position.y, 28, 330) };
  const bounds = { left: 200, right: 440, top: 120, bottom: 250 };
  if (p.x > bounds.left && p.x < bounds.right && p.y > bounds.top && p.y < bounds.bottom) {
    const sides = [
      { distance: p.x - bounds.left, x: bounds.left, y: p.y },
      { distance: bounds.right - p.x, x: bounds.right, y: p.y },
      { distance: p.y - bounds.top, x: p.x, y: bounds.top },
      { distance: bounds.bottom - p.y, x: p.x, y: bounds.bottom },
    ];
    const nearest = sides.reduce((a, b) => a.distance <= b.distance ? a : b);
    return { x: nearest.x, y: nearest.y };
  }
  return p;
}

export default function CoilCompassExperiment() {
  const [currentOn, setCurrentOn] = useState(false);
  const [hasNail, setHasNail] = useState(false);
  const [position, setPosition] = useState(INITIAL_POSITION);
  const [nailOffset, setNailOffset] = useState(NAIL_HOME);
  const [draggingNail, setDraggingNail] = useState(false);
  useObservation('core', currentOn && hasNail,
    'Put the nail inside the working coil.',
    'An iron core strengthens the field of a current-carrying coil.');
  const nailDrag = useRef(null);
  const field = getFieldAt(position, currentOn, hasNail);
  const needleAngle = Math.hypot(field.x, field.y) < 0.0001 ? 0 : Math.atan2(field.y, field.x) * 180 / Math.PI + 90;
  const effect = field.coilStrength < 0.04 ? 'very weak' : field.coilStrength < 0.15 ? 'weak' : field.coilStrength < 0.4 ? 'moderate' : 'strong';
  const winding = Array.from({ length: 9 }, (_, i) => {
    const x = 225 + i * 20;
    return `C ${x - 8} 148 ${x + 8} 148 ${x + 8} 185 C ${x + 8} 222 ${x - 8} 222 ${x + 20} 185`;
  }).join(' ');

  function moveCompass(event) {
    const point = getSvgPoint(event);
    if (point) setPosition(constrainPosition(point));
  }

  function startDrag(event) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    moveCompass(event);
  }

  function nudge(dx, dy) {
    setPosition((previous) => constrainPosition({ x: previous.x + dx, y: previous.y + dy }));
  }

  function beginNailDrag(event) {
    if (hasNail || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const point = getSvgPoint(event);
    if (!point) return;
    event.preventDefault();
    nailDrag.current = { pointerId: event.pointerId, x: point.x - nailOffset.x, y: point.y - nailOffset.y };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggingNail(true);
  }

  function updateNailDrag(event) {
    if (nailDrag.current?.pointerId !== event.pointerId) return;
    const point = getSvgPoint(event);
    if (point) setNailOffset({ x: point.x - nailDrag.current.x, y: point.y - nailDrag.current.y });
  }

  function finishNailDrag(event, cancelled = false) {
    if (nailDrag.current?.pointerId !== event.pointerId) return;
    const point = getSvgPoint(event);
    const x = point ? 320 + point.x - nailDrag.current.x : null;
    const y = point ? 185 + point.y - nailDrag.current.y : null;
    const inTarget = !cancelled && x !== null && y !== null &&
      x >= NAIL_TARGET.left && x <= NAIL_TARGET.right &&
      y >= NAIL_TARGET.top && y <= NAIL_TARGET.bottom;
    nailDrag.current = null;
    setDraggingNail(false);
    setHasNail(inTarget);
    setNailOffset(inTarget ? NAIL_IN_COIL : NAIL_HOME);
  }

  function toggleNail() {
    const next = !hasNail;
    nailDrag.current = null;
    setDraggingNail(false);
    setHasNail(next);
    setNailOffset(next ? NAIL_IN_COIL : NAIL_HOME);
  }

  return (
    <section className="coil-compass" aria-labelledby="coil-compass-title">
      <div className="coil-compass-heading">
        <p className="coil-compass-kicker">ACTIVITIES 4.3 &amp; 4.4</p>
        <h2 id="coil-compass-title">Explore the coil with a compass</h2>
        <p>Drag the compass around the coil. Drag the nail into the coil to compare its effect.</p>
      </div>

      <svg className="coil-compass-scene" viewBox="0 0 640 395" role="img" aria-label={`A compass near a coil. The current is ${currentOn ? 'on' : 'off'} and the iron nail is ${hasNail ? 'inside' : 'outside'} the coil.`}>
        <title>Move the compass around a coil</title>
        <rect className="coil-compass-workspace" x="8" y="8" width="624" height="336" rx="12" />

        {/* A connected cell, switch and coil. */}
        <path className="coil-compass-lead" d="M225 185 H176 V245 H72 V282 H92 M148 282 H320 M370 282 H474 V185 H415" />
        <rect className="coil-compass-cell" x="92" y="266" width="56" height="32" rx="6" />
        <text className="coil-compass-cell-mark" x="101" y="286">+</text>
        <text className="coil-compass-cell-mark" x="134" y="286">−</text>
        <text className="coil-compass-label" x="120" y="320" textAnchor="middle">Cell</text>
        <circle className="coil-compass-contact" cx="320" cy="282" r="4" />
        <circle className="coil-compass-contact" cx="370" cy="282" r="4" />
        <line className="coil-compass-cell-wire" x1="320" y1="282" x2={currentOn ? 370 : 365} y2={currentOn ? 282 : 260} />
        <text className="coil-compass-label" x="345" y="316" textAnchor="middle">Switch</text>

        {/* Coil shown around an empty tube or an inserted iron nail. */}
        <rect className="coil-compass-tube" x="225" y="154" width="190" height="62" rx="14" />
        {draggingNail && <rect className="coil-compass-nail-target" x={NAIL_TARGET.left} y={NAIL_TARGET.top}
          width={NAIL_TARGET.right - NAIL_TARGET.left} height={NAIL_TARGET.bottom - NAIL_TARGET.top} rx="8" />}
        <g className={`coil-compass-nail ${draggingNail ? 'is-dragging' : ''} ${hasNail ? 'is-inserted' : 'is-ready'}`}
          style={{ transform: `translate(${nailOffset.x}px, ${nailOffset.y}px)` }}
          onPointerDown={beginNailDrag} onPointerMove={updateNailDrag}
          onPointerUp={(event) => finishNailDrag(event)} onPointerCancel={(event) => finishNailDrag(event, true)}
          onLostPointerCapture={(event) => finishNailDrag(event, true)}>
          {!hasNail && <rect className="coil-compass-nail-hit" x="211" y="163" width="216" height="44" rx="8" />}
          <path d="M226 177 H402 L419 185 L402 193 H226 Z" />
          <rect x="219" y="171" width="8" height="28" rx="2" />
        </g>
        <path className="coil-compass-winding" d={`M225 185 ${winding} H415`} />
        <text className="coil-compass-coil-label" x="320" y="145" textAnchor="middle">{hasNail ? 'Coil with iron nail' : 'Coil without iron nail'}</text>
        {!hasNail && !draggingNail && <text className="coil-compass-nail-hint" x="450" y="44" textAnchor="middle">Drag the iron nail</text>}
        {currentOn && <g className="coil-compass-poles" aria-label="Left end south, right end north">
          <text x="215" y="192" textAnchor="end">S</text>
          <text x="425" y="192">N</text>
        </g>}

        {/* Rendered on top so the compass can be dragged around the coil. */}
        <g className="coil-compass-drag" transform={`translate(${position.x} ${position.y})`}
          onPointerDown={startDrag} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) moveCompass(event); }}>
          <circle className="coil-compass-drag-halo" r="31" />
          <circle className="coil-compass-shadow" cy="3" r="25" />
          <circle className="coil-compass-rim" r="25" />
          <circle className="coil-compass-face" r="20" />
          <g transform={`rotate(${needleAngle})`}>
            <path className="coil-compass-needle-north" d="M0 -18 L5 0 L0 3 L-5 0 Z" />
            <path className="coil-compass-needle-south" d="M0 18 L-5 0 L0 -3 L5 0 Z" />
            <circle className="coil-compass-pivot" r="2.5" />
          </g>
        </g>
        <text className="coil-compass-label" x="320" y="378" textAnchor="middle">Red tip = north-seeking end of the compass</text>
      </svg>

      <div className="coil-compass-actions">
        <button className="coil-compass-primary" type="button" aria-pressed={currentOn} onClick={() => setCurrentOn((value) => !value)}>
          {currentOn ? 'Switch current off' : 'Switch current on'}
        </button>
        <button type="button" aria-pressed={hasNail} onClick={toggleNail}>
          {hasNail ? 'Remove iron nail' : 'Insert iron nail'}
        </button>
      </div>

      <div className="coil-compass-observation" aria-live="polite">
        <strong>{currentOn ? `Coil's effect here: ${effect}.` : 'Current off.'}</strong>{' '}
        {currentOn ? 'Move the compass to compare the two ends.' : 'The compass points along Earth’s field.'}
      </div>

      <div className="coil-compass-move" role="group" aria-label="Move compass in small steps">
        <span>Move compass:</span>
        <button type="button" aria-label="Move compass left" onClick={() => nudge(-15, 0)}>←</button>
        <button type="button" aria-label="Move compass up" onClick={() => nudge(0, -15)}>↑</button>
        <button type="button" aria-label="Move compass down" onClick={() => nudge(0, 15)}>↓</button>
        <button type="button" aria-label="Move compass right" onClick={() => nudge(15, 0)}>→</button>
        <button type="button" className="coil-compass-reset" onClick={() => setPosition(INITIAL_POSITION)}>Reset position</button>
      </div>
    </section>
  );
}
