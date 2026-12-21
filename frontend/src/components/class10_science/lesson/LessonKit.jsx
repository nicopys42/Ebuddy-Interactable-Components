import React, { useCallback, useEffect, useRef, useState } from 'react';
import './LessonKit.css';

// Realistic step-by-step science lessons: a clean white page, step bars, a real image
// (licensed photo or medical illustration) with tappable parts, an SVG overlay drawn in the
// image's own pixel coordinates, one control at a time, and a caption card.

/* ---------------- Lesson shell ---------------- */

// steps: [{ id, title }]. Renders the progress bars, title and Back/Next.
export function Lesson({ section, title, steps, step, onStep, children, credits = [] }) {
  const index = Math.max(0, steps.findIndex((s) => s.id === step));
  return <section className="lk-lesson" aria-label={title}>
    <div className="lk-head">
      <div>
        {section && <span className="lk-section">{section}</span>}
        <h2>{steps[index]?.title || title}</h2>
      </div>
      <span className="lk-count">{index + 1} / {steps.length}</span>
    </div>
    <nav className="lk-bars" aria-label="Steps">
      {steps.map((s, i) => <button key={s.id} type="button" className={i < index ? 'done' : i === index ? 'active' : ''} aria-current={i === index ? 'step' : undefined} aria-label={`Step ${i + 1}: ${s.title}`} onClick={() => onStep(s.id)} />)}
    </nav>
    <div className="lk-body">{children}</div>
    <div className="lk-nav">
      <button type="button" className="lk-btn ghost" disabled={index === 0} onClick={() => onStep(steps[index - 1].id)}>Back</button>
      <button type="button" className="lk-btn" disabled={index === steps.length - 1} onClick={() => onStep(steps[index + 1].id)}>Next</button>
    </div>
    {credits.length > 0 && <Credits items={credits} />}
  </section>;
}

export function useSteps(steps, first) {
  const [step, setStep] = useState(first || steps[0].id);
  return [step, setStep];
}

// Small dark chip ("Explore", "Count", "Think", "Try") and one-line instruction.
export function Prompt({ kicker = 'Explore', children }) {
  return <div className="lk-prompt"><span className="lk-kicker">{kicker}</span><p>{children}</p></div>;
}

// Segmented buttons, like "Whole body | Skull | Vertebral column".
export function Segments({ options, value, onChange, label = 'Choose a part' }) {
  return <div className="lk-segments" role="group" aria-label={label}>
    {options.map((o) => <button key={o.value} type="button" className={o.value === value ? 'active' : ''} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
  </div>;
}

// Caption card with a green edge: the term and one sentence.
export function Caption({ term, children, tone = 'good' }) {
  return <div className={`lk-caption lk-caption-${tone}`} aria-live="polite">{term && <strong>{term}</strong>}<span>{children}</span></div>;
}

export function Slider({ label, value, min, max, step = 1, onChange, format, left, right }) {
  return <label className="lk-slider">
    <span className="lk-slider-label">{label}{format && <output>{format(value)}</output>}</span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    {(left || right) && <span className="lk-slider-ends"><i>{left}</i><i>{right}</i></span>}
  </label>;
}

export function Button({ children, onClick, ghost, disabled, active }) {
  return <button type="button" className={`lk-btn ${ghost ? 'ghost' : ''} ${active ? 'on' : ''}`} aria-pressed={active ?? undefined} disabled={disabled} onClick={onClick}>{children}</button>;
}

export function Row({ children }) { return <div className="lk-row">{children}</div>; }

// Two-column layout: picture left, side panel right (stacks on phones).
export function Split({ children, side }) {
  return <div className="lk-split"><div className="lk-split-main">{children}</div><aside className="lk-split-side">{side}</aside></div>;
}

/* ---------------- Real image with overlay ---------------- */

// src: imported image; w,h: its pixel size (the overlay uses these units).
// zoom: { x, y, w, h } region to zoom into (image units) or null for the whole image.
// ring: { cx, cy, rx, ry } dashed highlight. parts: [{ id, label, x, y, w, h }] tappable regions.
// children: extra SVG drawn over the image in image units (arrows, particles, drop targets).
export function Picture({ src, w, h, alt, zoom = null, ring = null, parts = [], onPart, activePart, children, maxHeight = 420, background = '#fff', svgRef }) {
  const view = zoom || { x: 0, y: 0, w, h };
  const pad = zoom ? 0.12 : 0;
  const vb = { x: view.x - view.w * pad, y: view.y - view.h * pad, w: view.w * (1 + 2 * pad), h: view.h * (1 + 2 * pad) };
  return <figure className="lk-picture" style={{ background }}>
    <svg ref={svgRef} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} style={{ maxHeight, aspectRatio: `${vb.w} / ${vb.h}` }} role="img" aria-label={alt} className="lk-picture-svg">
      <image href={src} x="0" y="0" width={w} height={h} preserveAspectRatio="xMidYMid meet" />
      {parts.map((p) => <rect key={p.id} x={p.x} y={p.y} width={p.w} height={p.h} rx={Math.min(p.w, p.h) * 0.2}
        className={`lk-part ${activePart === p.id ? 'active' : ''}`} role="button" tabIndex={0} aria-label={p.label}
        onClick={() => onPart?.(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPart?.(p.id); } }} />)}
      {ring && <ellipse cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} className="lk-ring" style={{ strokeWidth: Math.max(2, vb.w / 160) }} />}
      {children}
    </svg>
  </figure>;
}

// Arrow in image units.
export function Arrow({ x1, y1, x2, y2, color = '#287fd1', width = 6, head = 16, dashed = false }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - head * Math.cos(a); const hy = y2 - head * Math.sin(a);
  const l = { x: hx + head * 0.55 * Math.sin(a), y: hy - head * 0.55 * Math.cos(a) };
  const r = { x: hx - head * 0.55 * Math.sin(a), y: hy + head * 0.55 * Math.cos(a) };
  return <g pointerEvents="none">
    <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? `${width * 2} ${width * 1.6}` : undefined} />
    <polygon points={`${x2},${y2} ${l.x},${l.y} ${r.x},${r.y}`} fill={color} />
  </g>;
}

// A label with a leader line, in image units.
export function Label({ x, y, tx, ty, text, size = 26, anchor = 'start' }) {
  return <g className="lk-label" pointerEvents="none">
    <line x1={x} y1={y} x2={tx} y2={ty} strokeWidth={size / 12} />
    <circle cx={x} cy={y} r={size / 5} />
    <text x={tx + (anchor === 'start' ? size / 3 : -size / 3)} y={ty + size / 3} textAnchor={anchor} style={{ fontSize: size, strokeWidth: size / 5 }}>{text}</text>
  </g>;
}

/* ---------------- Animation and drag helpers ---------------- */

export function useTicker(active = true) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0; const start = performance.now() - t * 1000;
    const tick = (now) => { setT((now - start) / 1000); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  return t;
}

function toSvg(svg, x, y) {
  const pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
  const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
  const p = pt.matrixTransform(m.inverse()); return { x: p.x, y: p.y };
}

// Drag an SVG element; points are in the Picture's image units. Spread dragProps on the element.
export function useDrag({ onStart, onMove, onEnd } = {}) {
  const h = useRef({}); h.current = { onStart, onMove, onEnd };
  const [dragging, setDragging] = useState(false);
  const onPointerDown = useCallback((e) => {
    if (e.button > 0) return;
    e.preventDefault(); e.stopPropagation();
    const el = e.currentTarget; const svg = el.ownerSVGElement || el.closest('svg');
    el.setPointerCapture?.(e.pointerId); setDragging(true);
    const start = toSvg(svg, e.clientX, e.clientY); h.current.onStart?.(start);
    const move = (ev) => h.current.onMove?.(toSvg(svg, ev.clientX, ev.clientY));
    const up = (ev) => {
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      setDragging(false); const p = toSvg(svg, ev.clientX, ev.clientY);
      h.current.onEnd?.(p, Math.hypot(p.x - start.x, p.y - start.y));
    };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }, []);
  return { dragging, dragProps: { onPointerDown, style: { cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' } } };
}

/* ---------------- Credits ---------------- */

export function Credits({ items }) {
  return <details className="lk-credits"><summary>Image credits</summary><ul>
    {items.map((c) => <li key={c.file}><a href={c.source} target="_blank" rel="noreferrer">{c.title.replace(/^File:/, '')}</a> · {c.author} · {c.licenceUrl ? <a href={c.licenceUrl} target="_blank" rel="noreferrer">{c.licence}</a> : c.licence}</li>)}
  </ul></details>;
}
