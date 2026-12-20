import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import './GameKit.css';

// Shared building blocks for game-style science levels.
// A level is an illustrated SVG scene with a HUD (title, goals, stars), a tool tray of draggable
// tools, feedback that appears where the action happened, and a celebration when goals are done.

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Game loop ---------------- */

// Calls onFrame(dtSeconds, elapsedSeconds) every animation frame while active.
export function useGameLoop(onFrame, active = true) {
  const callback = useRef(onFrame);
  callback.current = onFrame;
  useEffect(() => {
    if (!active) return undefined;
    let raf = 0; let last = performance.now(); const start = last;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      callback.current(dt, (now - start) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

/* ---------------- Pointer dragging in SVG coordinates ---------------- */

export function svgPoint(svg, clientX, clientY) {
  if (!svg) return { x: 0, y: 0 };
  const pt = svg.createSVGPoint(); pt.x = clientX; pt.y = clientY;
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = pt.matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

const SceneContext = createContext({ svgRef: { current: null }, drag: null, setDrag: () => {} });
export const useScene = () => useContext(SceneContext);

// Makes an SVG element draggable. Returns props to spread on the element.
// onDrag(point) while moving, onDrop(point) on release. Works with mouse, pen and touch.
export function useSvgDrag({ onStart, onDrag, onDrop, disabled = false } = {}) {
  const { svgRef } = useScene();
  const handlers = useRef({ onStart, onDrag, onDrop });
  handlers.current = { onStart, onDrag, onDrop };
  const [dragging, setDragging] = useState(false);
  const onPointerDown = useCallback((event) => {
    if (disabled) return;
    event.preventDefault(); event.stopPropagation();
    const target = event.currentTarget;
    // Works inside GameStage (scene context) and anywhere else (the element's own SVG).
    const svg = svgRef.current || target.ownerSVGElement || target.closest?.('svg');
    target.setPointerCapture?.(event.pointerId);
    setDragging(true);
    handlers.current.onStart?.(svgPoint(svg, event.clientX, event.clientY));
    const move = (e) => handlers.current.onDrag?.(svgPoint(svg, e.clientX, e.clientY));
    const up = (e) => {
      target.removeEventListener('pointermove', move); target.removeEventListener('pointerup', up); target.removeEventListener('pointercancel', up);
      setDragging(false);
      handlers.current.onDrop?.(svgPoint(svg, e.clientX, e.clientY));
    };
    target.addEventListener('pointermove', move); target.addEventListener('pointerup', up); target.addEventListener('pointercancel', up);
  }, [disabled, svgRef]);
  return { dragging, dragProps: { onPointerDown, style: { cursor: disabled ? 'default' : dragging ? 'grabbing' : 'grab', touchAction: 'none' } } };
}

export const inCircle = (p, c, r) => (p.x - c.x) ** 2 + (p.y - c.y) ** 2 <= r * r;
export const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/* ---------------- Feedback toasts near the action ---------------- */

export function useFeedback() {
  const [items, setItems] = useState([]);
  const show = useCallback((text, { x = 420, y = 60, tone = 'info', ms = 2600 } = {}) => {
    const id = Math.random().toString(36).slice(2);
    setItems((list) => [...list.slice(-2), { id, text, x, y, tone }]);
    setTimeout(() => setItems((list) => list.filter((item) => item.id !== id)), ms);
  }, []);
  return { feedback: items, show };
}

// Rendered inside the scene SVG.
export function SceneFeedback({ items }) {
  return <g className="gk-feedback" aria-live="polite">{items.map((item) => {
    const width = Math.min(360, 22 + item.text.length * 7.4);
    const x = Math.max(8, Math.min(item.x - width / 2, 840 - width - 8));
    return <g key={item.id} className={`gk-toast gk-toast-${item.tone}`} transform={`translate(${x} ${Math.max(8, item.y - 20)})`}>
      <rect width={width} height="34" rx="17" />
      <text x={width / 2} y="22" textAnchor="middle">{item.text}</text>
    </g>;
  })}</g>;
}

/* ---------------- Goals and stars ---------------- */

// goals: [{ id, label }]. Returns done set helpers and star count (1 star per third of goals).
export function useGoals(goals, { onAllDone } = {}) {
  const [done, setDone] = useState(() => new Set());
  const complete = useCallback((id) => setDone((set) => (set.has(id) ? set : new Set(set).add(id))), []);
  const reset = useCallback(() => setDone(new Set()), []);
  const allDone = goals.length > 0 && goals.every((goal) => done.has(goal.id));
  const fired = useRef(false);
  useEffect(() => { if (allDone && !fired.current) { fired.current = true; onAllDone?.(); } if (!allDone) fired.current = false; }, [allDone, onAllDone]);
  const stars = goals.length ? Math.round((3 * goals.filter((g) => done.has(g.id)).length) / goals.length) : 0;
  return { done, complete, reset, allDone, stars };
}

/* ---------------- Stage, HUD and tool tray ---------------- */

// Props: chapter, title, instruction, goals, done, stars, rule (key formula/rule), levels [{id,label}],
// level, onLevel, tray (ReactNode, tool tiles), footer (ReactNode, controls), sceneLabel (aria), scene (SVG children), theme.
export function GameStage({ chapter, title, instruction, goals = [], done = new Set(), stars = 0, rule, levels, level, onLevel, tray, footer, sceneLabel, children, theme = 'body', celebrate = false, viewBox = '0 0 840 470', svgProps = {} }) {
  const svgRef = useRef(null);
  const ctx = useMemo(() => ({ svgRef }), []);
  return <section className={`gk-stage gk-theme-${theme}`} aria-label={title}>
    <header className="gk-hud">
      <div className="gk-title">
        <span className="gk-chapter">{chapter}</span>
        <h2>{title}</h2>
        {instruction && <p>{instruction}</p>}
      </div>
      <div className="gk-score" aria-label={`${stars} of 3 stars`}>
        {[0, 1, 2].map((i) => <svg key={i} viewBox="0 0 24 24" className={i < stars ? 'on' : ''} aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" /></svg>)}
      </div>
    </header>
    {levels && levels.length > 1 && <nav className="gk-levels" aria-label="Levels">
      {levels.map((item, index) => <button key={item.id} type="button" className={item.id === level ? 'active' : ''} aria-pressed={item.id === level} onClick={() => onLevel?.(item.id)}><b>{index + 1}</b>{item.label}</button>)}
    </nav>}
    <div className="gk-play">
      <SceneContext.Provider value={ctx}>
        <div className="gk-scene-col">
        <div className="gk-scene">
          <svg ref={svgRef} viewBox={viewBox} role="img" aria-label={sceneLabel || title} {...svgProps}>
            <GameArtDefs />
            {children}
          </svg>
          {celebrate && <Celebration />}
        </div>
        {rule && <div className="gk-rule">{rule}</div>}
        </div>
      </SceneContext.Provider>
      {goals.length > 0 && <aside className="gk-goals" aria-label="Goals">
        <span className="gk-goals-title">Goals</span>
        <ol>{goals.map((goal) => <li key={goal.id} className={done.has(goal.id) ? 'done' : ''}><i aria-hidden="true" />{goal.label}</li>)}</ol>
      </aside>}
    </div>
    {tray && <div className="gk-tray" aria-label="Tools">{tray}</div>}
    {footer && <div className="gk-footer">{footer}</div>}
  </section>;
}

// A tool tile in the tray. Click (or Enter) calls onUse; tools can also be dragged in the scene itself.
export function ToolTile({ icon, label, active, onUse, disabled, hint }) {
  return <button type="button" className={`gk-tool ${active ? 'active' : ''}`} aria-pressed={active ?? undefined} disabled={disabled} onClick={onUse} title={hint || label}>
    <span className="gk-tool-icon" aria-hidden="true">{icon}</span><span>{label}</span>
  </button>;
}

// A labelled game slider with a big thumb.
export function GameSlider({ label, value, min, max, step = 1, unit = '', onChange, format }) {
  return <label className="gk-slider"><span>{label}<output>{format ? format(value) : `${value}${unit ? ` ${unit}` : ''}`}</output></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}

function Celebration() {
  const bits = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ left: (i * 37) % 100, delay: (i % 7) * 0.08, hue: ['#e9b949', '#5fa37a', '#e07a5f', '#4f8fbf', '#c77dba'][i % 5] })), []);
  return <div className="gk-celebrate" aria-hidden="true">{bits.map((b, i) => <span key={i} style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, background: b.hue }} />)}<strong>Level complete!</strong></div>;
}

/* ---------------- Shared SVG art ---------------- */

// Gradients, patterns and filters for a painted, textured look. Reference with url(#gk-...).
export function GameArtDefs() {
  return <defs>
    <filter id="gk-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#2a1f14" floodOpacity="0.22" /></filter>
    <filter id="gk-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.2" /></filter>
    <filter id="gk-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="gk-paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" /><feColorMatrix in="n" type="saturate" values="0" /><feComponentTransfer><feFuncA type="table" tableValues="0 0.06" /></feComponentTransfer><feComposite in2="SourceGraphic" operator="in" /><feBlend in="SourceGraphic" mode="multiply" /></filter>
    <filter id="gk-organic"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" /><feDisplacementMap in="SourceGraphic" scale="6" /></filter>
    {/* Tissue and body */}
    <radialGradient id="gk-flesh" cx="40%" cy="35%" r="75%"><stop offset="0" stopColor="#f6c1b0" /><stop offset=".6" stopColor="#e3907e" /><stop offset="1" stopColor="#b95d50" /></radialGradient>
    <radialGradient id="gk-muscle" cx="40%" cy="30%" r="80%"><stop offset="0" stopColor="#e2766b" /><stop offset=".7" stopColor="#b8413b" /><stop offset="1" stopColor="#7d2524" /></radialGradient>
    <radialGradient id="gk-heart-o2" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#f08c80" /><stop offset=".65" stopColor="#c8443d" /><stop offset="1" stopColor="#8a2522" /></radialGradient>
    <radialGradient id="gk-heart-co2" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#8fa8d6" /><stop offset=".65" stopColor="#52699f" /><stop offset="1" stopColor="#2f3f6b" /></radialGradient>
    <linearGradient id="gk-vessel-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8645a" /><stop offset=".5" stopColor="#c8362f" /><stop offset="1" stopColor="#8f201d" /></linearGradient>
    <linearGradient id="gk-vessel-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7d97cf" /><stop offset=".5" stopColor="#4a64a3" /><stop offset="1" stopColor="#2d3f70" /></linearGradient>
    <radialGradient id="gk-organ-pink" cx="40%" cy="35%" r="75%"><stop offset="0" stopColor="#f7cdc6" /><stop offset=".7" stopColor="#e39b93" /><stop offset="1" stopColor="#b8675f" /></radialGradient>
    <radialGradient id="gk-liver" cx="40%" cy="35%" r="80%"><stop offset="0" stopColor="#b5564a" /><stop offset=".7" stopColor="#843127" /><stop offset="1" stopColor="#5a1d17" /></radialGradient>
    <radialGradient id="gk-nerve" cx="40%" cy="35%" r="80%"><stop offset="0" stopColor="#fff1d6" /><stop offset=".7" stopColor="#f0cf94" /><stop offset="1" stopColor="#c99a4e" /></radialGradient>
    <radialGradient id="gk-brain" cx="40%" cy="35%" r="80%"><stop offset="0" stopColor="#f8d6d2" /><stop offset=".7" stopColor="#e6aaa6" /><stop offset="1" stopColor="#b97a76" /></radialGradient>
    <pattern id="gk-tissue" width="38" height="38" patternUnits="userSpaceOnUse"><rect width="38" height="38" fill="#f3d4c6" /><path d="M0 19c6-6 13-6 19 0s13 6 19 0M19 0c-6 6-6 13 0 19s6 13 0 19" fill="none" stroke="#e8b9a6" strokeWidth="1.2" /><circle cx="10" cy="10" r="2" fill="#e2a995" /><circle cx="29" cy="28" r="2" fill="#e2a995" /></pattern>
    <pattern id="gk-muscle-fibres" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><rect width="12" height="12" fill="none" /><path d="M0 3h12M0 9h12" stroke="#7d2524" strokeOpacity=".25" strokeWidth="1.4" /></pattern>
    {/* Plants and outdoors */}
    <linearGradient id="gk-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8fcf6a" /><stop offset=".55" stopColor="#4f9a3f" /><stop offset="1" stopColor="#2f6b2a" /></linearGradient>
    <linearGradient id="gk-leaf-pale" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f2cf" /><stop offset="1" stopColor="#d8d49a" /></linearGradient>
    <linearGradient id="gk-stem" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3f7d34" /><stop offset=".5" stopColor="#6fb052" /><stop offset="1" stopColor="#3a7230" /></linearGradient>
    <linearGradient id="gk-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a3a" /><stop offset="1" stopColor="#4f3220" /></linearGradient>
    <linearGradient id="gk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe3f5" /><stop offset="1" stopColor="#eef8fb" /></linearGradient>
    <radialGradient id="gk-sun" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff6c4" /><stop offset=".55" stopColor="#ffd34d" /><stop offset="1" stopColor="#f5a623" stopOpacity="0" /></radialGradient>
    <linearGradient id="gk-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9dcef" stopOpacity=".85" /><stop offset="1" stopColor="#4c9cc4" stopOpacity=".9" /></linearGradient>
    <radialGradient id="gk-petal" cx="30%" cy="70%" r="90%"><stop offset="0" stopColor="#ffe2ea" /><stop offset=".6" stopColor="#f49ab4" /><stop offset="1" stopColor="#d4587f" /></radialGradient>
    <radialGradient id="gk-pollen" cx="35%" cy="35%" r="70%"><stop offset="0" stopColor="#fff3a8" /><stop offset="1" stopColor="#e0a915" /></radialGradient>
    {/* Microscope and cells */}
    <radialGradient id="gk-micro" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#f6fbef" /><stop offset=".8" stopColor="#e3efd6" /><stop offset="1" stopColor="#c9dcb8" /></radialGradient>
    <radialGradient id="gk-vignette" cx="50%" cy="50%" r="50%"><stop offset=".72" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1d1a14" stopOpacity=".85" /></radialGradient>
    <radialGradient id="gk-cell" cx="38%" cy="35%" r="70%"><stop offset="0" stopColor="#f1f7e6" stopOpacity=".95" /><stop offset=".75" stopColor="#cfe3b9" stopOpacity=".9" /><stop offset="1" stopColor="#97b97c" stopOpacity=".95" /></radialGradient>
    <radialGradient id="gk-nucleus" cx="38%" cy="35%" r="70%"><stop offset="0" stopColor="#b9a6d8" /><stop offset="1" stopColor="#6a4f9a" /></radialGradient>
    <radialGradient id="gk-glass" cx="30%" cy="25%" r="80%"><stop offset="0" stopColor="#ffffff" stopOpacity=".7" /><stop offset=".5" stopColor="#e7f2f6" stopOpacity=".35" /><stop offset="1" stopColor="#b9d2dc" stopOpacity=".45" /></radialGradient>
    <linearGradient id="gk-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f1f3f5" /><stop offset=".5" stopColor="#a9b1b8" /><stop offset="1" stopColor="#6c757d" /></linearGradient>
    <radialGradient id="gk-highlight" cx="35%" cy="25%" r="40%"><stop offset="0" stopColor="#fff" stopOpacity=".65" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
  </defs>;
}

// A glossy highlight to lay over a shape (same path), giving volume.
export function Gloss({ d, opacity = 0.9 }) {
  return <path d={d} fill="url(#gk-highlight)" opacity={opacity} pointerEvents="none" />;
}

// Microscope eyepiece frame: children are drawn inside a circular field of view.
export function MicroscopeView({ cx = 420, cy = 235, r = 205, label = '× 400', children }) {
  const id = `gk-clip-${cx}-${cy}-${r}`;
  return <g>
    <rect x="0" y="0" width="840" height="470" fill="#1f1c17" />
    <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <circle cx={cx} cy={cy} r={r} fill="url(#gk-micro)" />
      {children}
      <circle cx={cx} cy={cy} r={r} fill="url(#gk-vignette)" pointerEvents="none" />
    </g>
    <circle cx={cx} cy={cy} r={r + 6} fill="none" stroke="#4a443a" strokeWidth="12" />
    <circle cx={cx} cy={cy} r={r + 13} fill="none" stroke="#2b2721" strokeWidth="4" />
    <text x={cx + r * 0.72} y={cy + r * 0.92} className="gk-scope-label">{label}</text>
  </g>;
}

// A hover/focus label with leader line, so diagrams are not cluttered with text.
export function PartLabel({ x, y, tx, ty, text, show = true, anchor = 'start' }) {
  if (!show) return null;
  return <g className="gk-part-label" pointerEvents="none">
    <line x1={x} y1={y} x2={tx} y2={ty} />
    <circle cx={x} cy={y} r="3" />
    <text x={tx + (anchor === 'start' ? 6 : -6)} y={ty + 5} textAnchor={anchor}>{text}</text>
  </g>;
}
