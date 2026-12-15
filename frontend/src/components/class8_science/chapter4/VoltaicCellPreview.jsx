import React, { useRef, useState } from 'react';
import './VoltaicCellPreview.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

// A simplified single-liquid cell based on the textbook illustration, not a lab recipe.
const PARTS = [
  { id: 'copper', name: 'Copper electrode (+)', symbol: '▰', box: [270, 112, 62, 190] },
  { id: 'liquid', name: 'Electrolyte (liquid)', symbol: '≈', box: [108, 188, 240, 145] },
  { id: 'lamp', name: 'Electric lamp', symbol: '◉', box: [215, 20, 60, 80] },
  { id: 'container', name: 'Glass container', symbol: '▢', box: [91, 120, 275, 230] },
  { id: 'zinc', name: 'Zinc electrode (−)', symbol: '▰', box: [138, 112, 60, 190] },
  { id: 'wire', name: 'Wires and switch', symbol: '⌁', box: [130, 0, 245, 122] },
];

function PartIcon({ id }) {
  return (
    <svg className="voltaic-mini" viewBox="0 0 36 30" aria-hidden="true" focusable="false">
      {id === 'container' && <path d="M 6 5 V 23 Q 6 26 10 26 H 26 Q 30 26 30 23 V 5" fill="none" stroke="#718e87" strokeWidth="3" />}
      {id === 'liquid' && <path d="M 4 12 Q 8 9 12 12 T 20 12 T 28 12 T 34 12 V 24 H 4 Z" fill="#9cd5d8" />}
      {id === 'zinc' && <rect x="13" y="2" width="10" height="26" rx="2" fill="#8e9ba0" stroke="#596c70" />}
      {id === 'copper' && <rect x="13" y="2" width="10" height="26" rx="2" fill="#c57c53" stroke="#995737" />}
      {id === 'lamp' && <><circle cx="18" cy="13" r="10" fill="#fff3bf" stroke="#a89568" strokeWidth="2" /><path d="M 14 14 l 3 -4 3 6 3 -4 M 14 25 h 8" fill="none" stroke="#a89568" strokeWidth="2" /></>}
      {id === 'wire' && <><path d="M 3 24 V 8 H 13 M 23 8 H 32 V 24 M 13 8 L 21 4" fill="none" stroke="#52655e" strokeWidth="2.5" /><circle cx="13" cy="8" r="2" fill="#52655e" /><circle cx="23" cy="8" r="2" fill="#52655e" /></>}
    </svg>
  );
}

export default function VoltaicCellPreview() {
  const [placed, setPlaced] = useState([]);
  const [dragging, setDragging] = useState(null);
  const [closed, setClosed] = useState(false);
  const svgRef = useRef(null);
  const pointer = useRef(null);
  const allPlaced = placed.length === PARTS.length;
  useObservation('voltaic', allPlaced && closed,
    'Assemble the cell and give the current a complete path.',
    'The cell’s chemical reaction supplies electrical energy to the circuit.');
  const has = (id) => placed.includes(id);

  function place(id) {
    setPlaced((items) => items.includes(id) ? items : [...items, id]);
  }
  function onStart(event, part) {
    if (has(part.id)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { id: part.id, x: event.clientX, y: event.clientY, moved: false };
    setDragging({ ...pointer.current, x: event.clientX, y: event.clientY });
  }
  function onMove(event) {
    if (!pointer.current) return;
    if (Math.hypot(event.clientX - pointer.current.x, event.clientY - pointer.current.y) > 8) pointer.current.moved = true;
    setDragging({ id: pointer.current.id, x: event.clientX, y: event.clientY, moved: pointer.current.moved });
  }
  function onEnd(event) {
    const active = pointer.current;
    if (!active) return;
    if (!active.moved) {
      place(active.id); // Tap or keyboard activation is an alternative to dragging.
    } else if (svgRef.current) {
      const bounds = svgRef.current.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width * 460;
      const y = (event.clientY - bounds.top) / bounds.height * 375;
      const [bx, by, bw, bh] = PARTS.find((part) => part.id === active.id).box;
      if (x >= bx - 18 && x <= bx + bw + 18 && y >= by - 18 && y <= by + bh + 18) place(active.id);
    }
    pointer.current = null;
    setDragging(null);
  }

  return (
    <section className="voltaic" aria-labelledby="voltaic-title">
      <div className="voltaic-heading">
        <p className="voltaic-kicker">INSIDE A CELL</p>
        <h2 id="voltaic-title">Build a Voltaic cell</h2>
        <p>Drag each part to its dotted place. You can also tap a part to place it.</p>
      </div>
      <div className="voltaic-workspace">
        <div className="voltaic-parts" aria-label="Cell and circuit parts">
          <strong>Parts</strong>
          {PARTS.map((part) => (
            <button key={part.id} type="button" className={`voltaic-part ${has(part.id) ? 'voltaic-part-placed' : ''}`}
              disabled={has(part.id)} onPointerDown={(event) => onStart(event, part)} onPointerMove={onMove} onPointerUp={onEnd}
              onPointerCancel={() => { pointer.current = null; setDragging(null); }}
              onClick={(event) => { if (event.detail === 0) place(part.id); }}>
              <span className="voltaic-part-symbol"><PartIcon id={part.id} /></span>
              <span>{part.name}</span><span className="voltaic-part-check" aria-hidden="true">{has(part.id) ? '✓' : '↗'}</span>
            </button>
          ))}
        </div>
        <div className="voltaic-build">
          <div className="voltaic-build-title">Your cell <span>{placed.length} / {PARTS.length} parts</span></div>
          <svg ref={svgRef} viewBox="0 0 460 375" role="img" aria-label={`Cell assembly: ${placed.length} of ${PARTS.length} parts placed. ${closed ? 'The switch is closed and the lamp glows. Positive ions move toward the copper electrode and negative ions toward the zinc electrode.' : 'The switch is open.'}`}>
            <rect x="1" y="1" width="458" height="373" rx="12" fill="#f6faf8" />
            {PARTS.filter((p) => !has(p.id) && (!dragging || dragging.id === p.id)).map((p) => <rect key={p.id} x={p.box[0]} y={p.box[1]} width={p.box[2]} height={p.box[3]} rx="7" className="voltaic-guide" />)}
            {has('liquid') && <><path d="M 116 203 Q 145 196 175 203 T 235 203 T 295 203 T 340 203 L 340 318 Q 340 333 325 333 H 131 Q 116 333 116 318 Z" fill="#bde4e5" /><text x="228" y="272" textAnchor="middle" className="voltaic-label">Electrolyte</text></>}
            {has('container') && <><path d="M 101 142 V 317 Q 101 345 129 345 H 327 Q 355 345 355 317 V 142" className="voltaic-glass" /><text x="228" y="367" textAnchor="middle" className="voltaic-label">Glass container</text></>}
            {has('zinc') && <><rect x="155" y="111" width="24" height="181" rx="3" fill="#8e9ba0" stroke="#596c70" strokeWidth="2" /><text x="167" y="105" textAnchor="middle" className="voltaic-label">Zinc (−)</text></>}
            {has('copper') && <><rect x="289" y="111" width="24" height="181" rx="3" fill="#c57c53" stroke="#995737" strokeWidth="2" /><text x="301" y="105" textAnchor="middle" className="voltaic-label">Copper (+)</text></>}
            {has('wire') && <><path className="voltaic-wire" d="M 167 111 V 63 H 217 M 263 63 H 313 M 347 63 H 374 V 112 H 301" /><circle cx="313" cy="63" r="4" fill="#52655e" /><circle cx="347" cy="63" r="4" fill="#52655e" /><line x1="313" y1="63" x2={closed ? '347' : '341'} y2={closed ? '63' : '47'} className="voltaic-switch" /><text x="331" y="90" textAnchor="middle" className="voltaic-label">Switch</text></>}
            {has('lamp') && <><circle cx="240" cy="63" r="22" fill={closed ? '#ffe99a' : '#fffdf4'} stroke="#71877b" strokeWidth="3" /><path d="M 228 64 L 236 56 L 244 70 L 252 62" fill="none" stroke="#887b56" strokeWidth="2" /><text x="240" y="35" textAnchor="middle" className="voltaic-label">Lamp</text></>}
            {closed && <g className="voltaic-reaction" aria-hidden="true"><path d="M 185 220 l 4 4 -4 4 -4 -4 Z M 185 260 l 4 4 -4 4 -4 -4 Z M 283 238 l 4 4 -4 4 -4 -4 Z M 283 275 l 4 4 -4 4 -4 -4 Z" /></g>}
            {closed && <g aria-hidden="true" className="voltaic-ions">
              <g transform="translate(194 229)"><g className="voltaic-ion-positive"><circle r="9" /><text y="4" textAnchor="middle">+</text></g></g>
              <g transform="translate(274 249)"><g className="voltaic-ion-negative"><circle r="9" /><text y="4" textAnchor="middle">−</text></g></g>
              <g transform="translate(194 296)"><g className="voltaic-ion-positive voltaic-ion-delayed"><circle r="9" /><text y="4" textAnchor="middle">+</text></g></g>
              <g transform="translate(274 316)"><g className="voltaic-ion-negative voltaic-ion-delayed"><circle r="9" /><text y="4" textAnchor="middle">−</text></g></g>
            </g>}
          </svg>
        </div>
      </div>
      {dragging?.moved && <div className="voltaic-ghost" style={{ left: dragging.x, top: dragging.y }} aria-hidden="true">{PARTS.find((p) => p.id === dragging.id)?.name}</div>}
      <div className="voltaic-controls">
        <button type="button" disabled={!allPlaced} aria-pressed={closed} onClick={() => setClosed((v) => !v)}>{closed ? 'Open switch' : 'Close switch'}</button>
        <button type="button" className="voltaic-reset" onClick={() => { setPlaced([]); setClosed(false); }}>Start again</button>
      </div>
      <p className="voltaic-observation" aria-live="polite">{closed ? 'The lamp glows! Chemical reactions at the electrodes help current flow around the closed circuit.' : allPlaced ? 'The cell and circuit are ready. Close the switch to see what happens.' : 'Put the parts in place, then complete the circuit.'}</p>
      {closed && <p className="voltaic-ion-note">In the electrolyte: positive (+) ions move towards copper; negative (−) ions move towards zinc.</p>}
    </section>
  );
}

