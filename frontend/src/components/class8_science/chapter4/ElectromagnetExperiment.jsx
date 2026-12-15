import React, { useRef, useState } from 'react';
import './ElectromagnetExperiment.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

/** Qualitative model of the electromagnet in Curiosity, Activity 4.2. */
export default function ElectromagnetExperiment() {
  const [currentOn, setCurrentOn] = useState(false);
  const [twoCells, setTwoCells] = useState(false);
  const [cellOffset, setCellOffset] = useState({ x: 390, y: -170 });
  const [draggingCell, setDraggingCell] = useState(false);
  useObservation('clips', twoCells && currentOn,
    currentOn ? 'Can you lift more clips? Drag the spare cell into the circuit.' : 'Close the switch. How many clips does the nail lift?',
    'In this circuit a second cell makes the electromagnet stronger.');
  const cellDrag = useRef(null);
  const home = { x: 390, y: -170 };
  const inserted = { x: 0, y: 0 };

  function svgPoint(event) {
    const svg = event.currentTarget.ownerSVGElement;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return null;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(matrix.inverse());
  }

  function startCellDrag(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const point = svgPoint(event);
    if (!point) return;
    event.preventDefault();
    cellDrag.current = { pointerId: event.pointerId, x: point.x - cellOffset.x, y: point.y - cellOffset.y };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggingCell(true);
  }

  function moveCell(event) {
    if (cellDrag.current?.pointerId !== event.pointerId) return;
    const point = svgPoint(event);
    if (point) setCellOffset({ x: point.x - cellDrag.current.x, y: point.y - cellDrag.current.y });
  }

  function finishCellDrag(event, cancelled = false) {
    if (cellDrag.current?.pointerId !== event.pointerId) return;
    const point = svgPoint(event);
    const x = point ? point.x - cellDrag.current.x : null;
    const y = point ? point.y - cellDrag.current.y : null;
    const placed = !cancelled && x !== null && y !== null && Math.abs(x) <= 35 && Math.abs(y) <= 50;
    const next = cancelled ? twoCells : placed;
    cellDrag.current = null;
    setDraggingCell(false);
    setTwoCells(next);
    setCellOffset(next ? inserted : home);
  }

  function toggleExtraCell() {
    const next = !twoCells;
    cellDrag.current = null;
    setDraggingCell(false);
    setTwoCells(next);
    setCellOffset(next ? inserted : home);
  }
  const winding = Array.from({ length: 9 }, (_, index) => {
    const y = 126 + index * 13;
    return `C 283 ${y} 283 ${y + 7} 320 ${y + 7} C 357 ${y + 7} 357 ${y + 13} 320 ${y + 13}`;
  }).join(' ');

  return (
    <section className="electromagnet-experiment" aria-labelledby="electromagnet-title">
      <div className="electromagnet-heading">
        <span className="electromagnet-eyebrow">ACTIVITY 4.2</span>
        <h2 id="electromagnet-title">Make an electromagnet</h2>
      </div>

      <svg className="electromagnet-scene" viewBox="0 0 640 450" role="img"
        aria-label={`The switch is ${currentOn ? 'closed' : 'open'}. The coil uses ${twoCells ? 'two cells' : 'one cell'}. ${currentOn ? 'The nail attracts iron clips.' : 'The clips rest on the table.'}`}>
        <defs>
          <linearGradient id="em-nail-shade" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#7b9291" />
            <stop offset=".45" stopColor="#d3dfdc" />
            <stop offset="1" stopColor="#718887" />
          </linearGradient>
        </defs>

        {/* The table provides a visible place for the clips to land. */}
        <path className="em-table" d="M 26 397 H 614 V 414 H 26 Z" />
        <path className="em-table-edge" d="M 26 397 H 614" />

        {/* A stand holds the nail in place above the table. */}
        <path className="em-stand" d="M 426 397 V 96 H 326" />
        <path className="em-stand-foot" d="M 390 397 H 461" />

        {/* A cell and a switch in series with the winding. */}
        <path className="em-wire" d="M 96 260 V 222 C 96 111 202 91 320 111 V 126" />
        <path className="em-wire" d="M 320 243 C 388 242 508 201 508 272 V 310" />
        <path className="em-wire" d={twoCells
          ? 'M 96 355 V 370 H 130 V 245 H 165 V 260 M 165 355 V 382 H 508 V 356'
          : 'M 508 356 V 382 H 96 V 355'} />
        <rect className="em-cell" x="69" y="260" width="54" height="95" rx="7" />
        <rect className="em-cell-cap" x="88" y="253" width="16" height="8" rx="2" />
        <path className="em-cell-detail" d="M 69 285 H 123" />
        <text className="em-symbol" x="96" y="279" textAnchor="middle">+</text>
        <text className="em-symbol em-symbol-negative" x="96" y="335" textAnchor="middle">−</text>
        <text className="em-label" x="96" y="381" textAnchor="middle">Cell</text>

        {draggingCell && <rect className="em-cell-target" x="136" y="252" width="58" height="109" rx="8" />}
        <g className={`em-extra-cell ${draggingCell ? 'is-dragging' : ''}`}
          style={{ transform: `translate(${cellOffset.x}px, ${cellOffset.y}px)` }}
          onPointerDown={startCellDrag} onPointerMove={moveCell}
          onPointerUp={(event) => finishCellDrag(event)} onPointerCancel={(event) => finishCellDrag(event, true)}
          onLostPointerCapture={(event) => finishCellDrag(event, true)}>
          <rect className="em-cell-hit" x="132" y="248" width="66" height="116" rx="8" />
          <rect className="em-cell" x="138" y="260" width="54" height="95" rx="7" />
          <rect className="em-cell-cap" x="157" y="253" width="16" height="8" rx="2" />
          <path className="em-cell-detail" d="M 138 285 H 192" />
          <text className="em-symbol" x="165" y="279" textAnchor="middle">+</text>
          <text className="em-symbol em-symbol-negative" x="165" y="335" textAnchor="middle">−</text>
        </g>
        {!twoCells && !draggingCell && <text className="em-label em-extra-hint" x="555" y="73" textAnchor="middle">Drag spare cell</text>}

        <circle className="em-contact" cx="508" cy="310" r="5" />
        <circle className="em-contact" cx="508" cy="356" r="5" />
        <line className="em-switch" x1="508" y1="356" x2={currentOn ? 508 : 480} y2={currentOn ? 310 : 317} />
        <text className="em-label" x="548" y="337">Switch</text>

        {/* A vertical nail, with its head below the winding. */}
        <path className="em-nail" d="M 309 105 L 320 83 L 331 105 V 260 H 309 Z" />
        <rect className="em-nail-head" x="290" y="257" width="60" height="10" rx="3" />
        <path className="em-coil" d={`M 320 126 ${winding}`} />
        <path className="em-label-line" d="M 270 185 H 215" />
        <text className="em-label" x="205" y="180" textAnchor="end">Wire coil</text>
        <text className="em-label" x="205" y="198" textAnchor="end">around nail</text>

        {/* Clips travel up and down, ending on the table when off. */}
        {[294, 311, 328, 345].map((x, index) => (
          <g key={x} transform={`translate(${x} 267)`}>
            <path className={`em-clip ${currentOn && (twoCells || index === 1 || index === 2) ? 'is-held' : 'is-fallen'}`}
              d="M -5 0 v 30 a 5 5 0 0 0 10 0 v -24 a 3 3 0 0 0 -6 0 v 20 a 1 1 0 0 0 2 0 V 9" />
          </g>
        ))}
        <text className="em-label" x="382" y="343">Iron clips</text>
      </svg>

      <div className="electromagnet-controls">
        <button type="button" className="em-extra-keyboard" onClick={toggleExtraCell} aria-pressed={twoCells}>
          {twoCells ? 'Remove extra cell' : 'Add extra cell'}
        </button>
        <button type="button" className="electromagnet-button" aria-pressed={currentOn}
          onClick={() => setCurrentOn((on) => !on)}>
          {currentOn ? 'Open switch' : 'Close switch'}
        </button>
        <p className="electromagnet-observation" aria-live="polite">
          <strong>{currentOn ? 'Current on.' : 'Current off.'}</strong>{' '}
          {currentOn ? (twoCells ? 'With two cells, the stronger magnet can hold more clips.' : 'One cell makes the nail attract clips.') : 'The clips rest on the table.'}
        </p>
      </div>
    </section>
  );
}
