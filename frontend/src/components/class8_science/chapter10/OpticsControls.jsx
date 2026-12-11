import React, { useRef } from 'react';

export function Experiment({ source, title, prompt, children, observation }) {
  return <section className="optics-lab">
    <p className="optics-source">{source}</p>
    <h2>{title}</h2>
    {prompt && <p className="optics-prompt">{prompt}</p>}
    {children}
    {observation && <p className="optics-observation" aria-live="polite">{observation}</p>}
  </section>;
}

export function Choices({ label, options, selected, onChange }) {
  return <div className="optics-choices" role="group" aria-label={label}>
    {options.map(option => <button key={option} type="button"
      aria-pressed={option === selected} onClick={() => onChange(option)}>{option}</button>)}
  </div>;
}

// Map pointer movement into the SVG's own coordinate system, including after resizing.
export function DragControl({ label, min, max, value, valueText, fromPoint, onChange, onDragStart, onDragEnd, children }) {
  const drag = useRef(null);
  function at(event) {
    const matrix = event.currentTarget.ownerSVGElement.getScreenCTM();
    if (!matrix) return value;
    return fromPoint(new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()));
  }
  function update(next) {
    onChange(Math.max(min, Math.min(max, Math.round(next))));
  }
  function start(event) {
    if (event.button !== 0 || drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, offset: value - at(event) };
    onDragStart?.();
  }
  function move(event) {
    if (drag.current?.id === event.pointerId) update(at(event) + drag.current.offset);
  }
  function key(event) {
    const next = { ArrowLeft: value - 1, ArrowDown: value - 1, ArrowRight: value + 1,
      ArrowUp: value + 1, PageUp: value + 10, PageDown: value - 10, Home: min, End: max };
    if (Object.hasOwn(next, event.key)) {
      event.preventDefault();
      update(next[event.key]);
    }
  }
  return <g className="optics-drag" role="slider" tabIndex="0" aria-label={label}
    aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={valueText}
    onPointerDown={start} onPointerMove={move} onLostPointerCapture={event => {
      if (drag.current?.id !== event.pointerId) return;
      drag.current = null;
      onDragEnd?.();
    }}
    onKeyDown={key}>{children}</g>;
}

export function Grip({ x, y }) {
  return <g transform={`translate(${x} ${y})`} aria-hidden="true">
    <rect x="-23" y="-10" width="46" height="20" rx="10" fill="#205f58" />
    <path d="M-15 0 H15 M-10 -4 L-15 0 L-10 4 M10 -4 L15 0 L10 4"
      fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </g>;
}
