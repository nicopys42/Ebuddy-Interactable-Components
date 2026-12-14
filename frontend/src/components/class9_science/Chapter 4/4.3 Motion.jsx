import { useEffect, useRef, useState } from "react";
import "./4.3 Motion.css";

/* ---------- helpers ---------- */
const MINUS = "\u2212";
const rd = (n, d = 1) => { const k = 10 ** d; const x = Math.round(n * k) / k; return x === 0 ? 0 : x; };
const f = (n, d = 1) => String(rd(n, d)).replace("-", MINUS);
const paren = (n, d = 1) => (n < 0 ? `(${f(n, d)})` : f(n, d));
const V = ({ children }) => <i className="t43-v">{children}</i>;

const EQ = {
  a: <><V>v</V> = <V>u</V> + <V>at</V></>,
  b: <><V>s</V> = <V>ut</V> + ½<V>at</V><sup>2</sup></>,
  c: <><V>v</V><sup>2</sup> = <V>u</V><sup>2</sup> + 2<V>as</V></>,
};

/* plays a 0 → total clock; resets whenever total changes */
function useRun(total, rate = 1) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const ref = useRef(0);
  useEffect(() => { ref.current = 0; setT(0); setPlaying(false); }, [total]);
  useEffect(() => {
    if (!playing) return undefined;
    let raf; let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      ref.current = Math.min(total, ref.current + dt * rate);
      setT(ref.current);
      if (ref.current >= total) { setPlaying(false); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, total, rate]);
  const play = () => { if (ref.current >= total) { ref.current = 0; setT(0); } setPlaying(true); };
  const pause = () => setPlaying(false);
  const reset = () => { setPlaying(false); ref.current = 0; setT(0); };
  const seek = (x) => { setPlaying(false); ref.current = x; setT(x); };
  return { t, playing, play, pause, reset, seek };
}

/* − / + stepper: replaces range sliders; snaps to the step grid and clamps to min/max */
function Slider({ label, unit, value, min, max, step = 1, digits = 1, onChange }) {
  const move = (dir) => {
    const snapped = Math.round(value / step) * step;
    onChange(Math.min(max, Math.max(min, rd(snapped + dir * step, 4))));
  };
  return (
    <div className="t43-field t43-grow" role="group" aria-label={label}>
      <span>{label}</span>
      <span className="t43-stepper">
        <button type="button" className="t43-step-btn" aria-label={`Decrease ${label}`} onClick={() => move(-1)} disabled={value <= min}>{MINUS}</button>
        <output aria-live="polite">{f(value, digits)} <small>{unit}</small></output>
        <button type="button" className="t43-step-btn" aria-label={`Increase ${label}`} onClick={() => move(1)} disabled={value >= max}>+</button>
      </span>
    </div>
  );
}

function CarShape({ brake }) {
  return (
    <g>
      {brake !== undefined && <rect className={`t43-brake${brake ? " on" : ""}`} x="0" y="14" width="5" height="8" rx="1.5" />}
      <path className="t43-car-body" d="M4 24 V16 Q4 13 7 13 H16 L23 5 H41 L49 13 H57 Q60 13 60 16 V24 Z" />
      <path className="t43-car-glass" d="M20 13 L25 7.5 H32 V13 Z M35 13 V7.5 H40 L45 13 Z" />
      <circle className="t43-car-wheel" cx="17" cy="25" r="5" />
      <circle className="t43-car-wheel" cx="47" cy="25" r="5" />
    </g>
  );
}

/* velocity–time graph: "slope" shows rise/run, "area" shades rectangle + triangle */
function VtGraph({ u, a, t, mode, show = "both", tag = false }) {
  const W = 480, H = 290, ml = 60, mr = 18, mt = 18, mb = 42, T = 10;
  const vEnd = u + a * T;
  const ymax = Math.max(10, Math.ceil(Math.max(u, vEnd) / 10) * 10);
  const ymin = Math.min(0, Math.floor(Math.min(u, vEnd) / 10) * 10);
  const X = (x) => ml + (x / T) * (W - ml - mr);
  const Y = (y) => mt + ((ymax - y) / (ymax - ymin)) * (H - mt - mb);
  const v = u + a * t;
  const step = ymax - ymin <= 20 ? 5 : ymax - ymin <= 60 ? 10 : 20;
  const yt = [];
  for (let y = Math.ceil(ymin / step) * step; y <= ymax; y += step) yt.push(y);
  const xt = Array.from({ length: T + 1 }, (_, i) => i);
  const rightSide = X(t) < W - 110;
  const triBig = Math.abs(Y(v) - Y(u)) > 28 && X(t) - X(0) > 80;
  const rectBig = Math.abs(Y(u) - Y(0)) > 22 && X(t) - X(0) > 60;
  return (
    <svg className="t43-plot" viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label={`Velocity–time graph. Velocity starts at ${f(u)} metres per second and reaches ${f(v)} at ${f(t)} seconds.`}>
      {yt.map((y) => (
        <g key={`y${y}`}>
          <line className="t43-gl" x1={ml} x2={W - mr} y1={Y(y)} y2={Y(y)} />
          {Math.abs(Y(y) - Y(u)) > 14 && <text x={ml - 8} y={Y(y) + 4} textAnchor="end">{y}</text>}
        </g>
      ))}
      {xt.map((x) => (
        <g key={`x${x}`}>
          <line className="t43-gl" x1={X(x)} x2={X(x)} y1={mt} y2={H - mb} />
          {x % 2 === 0 && <text x={X(x)} y={H - mb + 16} textAnchor="middle">{x}</text>}
        </g>
      ))}
      <line className="t43-ax" x1={ml} x2={W - mr} y1={Y(0)} y2={Y(0)} />
      <line className="t43-ax" x1={ml} x2={ml} y1={mt} y2={H - mb} />
      <text x={(ml + W - mr) / 2} y={H - 6} textAnchor="middle">time t (s)</text>
      <text transform={`translate(13 ${(mt + H - mb) / 2}) rotate(-90)`} textAnchor="middle">velocity v (m/s)</text>

      {mode === "area" && (
        <>
          <polygon className={`t43-rectfill${show === "tri" ? " t43-dim" : ""}`}
            points={`${X(0)},${Y(0)} ${X(t)},${Y(0)} ${X(t)},${Y(u)} ${X(0)},${Y(u)}`} />
          <polygon className={`t43-trifill${show === "rect" ? " t43-dim" : ""}`}
            points={`${X(0)},${Y(u)} ${X(t)},${Y(u)} ${X(t)},${Y(v)}`} />
          {rectBig && show !== "tri" && (
            <text className="strong halo" x={(X(0) + X(t)) / 2} y={(Y(0) + Y(u)) / 2 + 4} textAnchor="middle">u × t</text>
          )}
          {triBig && show !== "rect" && (
            <text className="strong halo" x={(X(0) + 2 * X(t)) / 3} y={(2 * Y(u) + Y(v)) / 3 + 4} textAnchor="middle">½ × t × at</text>
          )}
        </>
      )}

      <line className="t43-vghost" x1={X(0)} y1={Y(u)} x2={X(T)} y2={Y(vEnd)} />
      <line className="t43-drop" x1={X(t)} y1={Y(v)} x2={X(t)} y2={H - mb} />
      {mode === "slope" && t > 0 && (
        <>
          <line className="t43-run" x1={X(0)} y1={Y(u)} x2={X(t)} y2={Y(u)} />
          <line className="t43-rise" x1={X(t)} y1={Y(u)} x2={X(t)} y2={Y(v)} />
          <text className="halo" x={(X(0) + X(t)) / 2} y={Y(u) + (a >= 0 ? 16 : -8)} textAnchor="middle">run = t</text>
          {Math.abs(Y(v) - Y(u)) > 14 && (
            <text className="halo strong" x={X(t) + (rightSide ? 8 : -8)} y={(Y(u) + Y(v)) / 2 + 4} textAnchor={rightSide ? "start" : "end"}>rise = at</text>
          )}
        </>
      )}
      <line className="t43-vline" x1={X(0)} y1={Y(u)} x2={X(t)} y2={Y(v)} />
      <circle className="t43-pt" cx={X(0)} cy={Y(u)} r="5" />
      <circle className="t43-pt" cx={X(t)} cy={Y(v)} r="5" />
      {tag && (
        <>
          <text className="strong halo" x={X(0) + 10} y={Y(u) + (a >= 0 ? 20 : -10)} textAnchor="start">O</text>
          <text className="strong halo" x={X(t) + (rightSide ? 10 : -10)} y={Y(v) + 4} textAnchor={rightSide ? "start" : "end"}>A</text>
        </>
      )}
      <text className="strong" x={ml - 8} y={Y(u) + 4} textAnchor="end">u={f(u)}</text>
      <text className="strong halo" x={X(t)} y={Y(v) + (a >= 0 ? -10 : 18)} textAnchor="middle">v = {f(v)}</text>
      <text x={X(t)} y={H - mb + 30} textAnchor="middle" className="strong">t = {f(t)}</text>
    </svg>
  );
}

/* ---------- 1 · the idea ---------- */
const G = 9.8;

/* piecewise-linear velocity profile → v(t) and distance s(t) */
function makeProfile(pts) {
  const vf = (t) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [t0, v0] = pts[i]; const [t1, v1] = pts[i + 1];
      if (t <= t1) return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
    return pts[pts.length - 1][1];
  };
  const sf = (t) => {
    let s = 0;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [t0, v0] = pts[i]; const [t1, v1] = pts[i + 1];
      if (t >= t1) s += 0.5 * (v0 + v1) * (t1 - t0);
      else if (t > t0) { s += 0.5 * (v0 + vf(t)) * (t - t0); break; } else break;
    }
    return s;
  };
  return { vf, sf, total: pts[pts.length - 1][0] };
}

const FALL_T = Math.sqrt((2 * 45) / G);
const EXAMPLES = [
  {
    id: "stone", label: "Falling stone", kind: "fall", constant: true, rate: 0.6,
    title: "A stone dropped from a 45 m cliff",
    prof: makeProfile([[0, 0], [FALL_T, G * FALL_T]]), vMax: 30, tick: 1,
    why: "The speed grows by the same 9.8 m/s every second, so the graph is a straight line. That is constant acceleration, g.",
  },
  {
    id: "bus", label: "Bus in traffic", kind: "bus", constant: false, rate: 2,
    title: "A bus in stop-and-go traffic",
    prof: makeProfile([[0, 0], [3, 6], [5, 6], [7, 1], [8, 1], [11, 9], [12, 9], [15, 0]]), vMax: 10, tick: 3,
    why: "It speeds up, cruises, slows, then speeds up again. The graph bends and flattens, so the velocity change per second keeps changing.",
  },
  {
    id: "brake", label: "Braking car", kind: "car", constant: true, rate: 1,
    title: "A car braking steadily to a stop",
    prof: makeProfile([[0, 20], [5, 0]]), vMax: 20, tick: 1,
    why: "The speed drops by the same 4 m/s every second: a straight, falling line. The acceleration is constant at −4 m/s².",
  },
];

/* generic velocity–time plot driven by a function v(t); draws up to tNow */
function VtPlot({ vf, tMax, tNow = tMax, vMin = 0, vMax, tick = 1, deltaText = null, label }) {
  const W = 480, H = 250, ml = 50, mr = 18, mt = 14, mb = 40;
  const X = (t) => ml + (t / tMax) * (W - ml - mr);
  const Y = (v) => mt + ((vMax - v) / (vMax - vMin)) * (H - mt - mb);
  const range = vMax - vMin;
  const vStep = range <= 12 ? 2 : range <= 30 ? 5 : 10;
  const path = (upto) => {
    const n = Math.max(1, Math.ceil((160 * upto) / tMax));
    const out = [];
    for (let i = 0; i <= n; i += 1) { const t = (upto * i) / n; out.push(`${X(t)},${Y(vf(t))}`); }
    return out.join(" ");
  };
  const yt = []; for (let v = Math.ceil(vMin / vStep) * vStep; v <= vMax + 1e-9; v += vStep) yt.push(v);
  const xt = []; for (let t = 0; t <= tMax + 1e-9; t += tick) xt.push(t);
  const secs = []; for (let k = 0; k <= Math.floor(tMax + 1e-9); k += 1) if (k <= tNow + 1e-9) secs.push(k);
  const vNow = vf(tNow);
  return (
    <svg className="t43-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {yt.map((v) => (
        <g key={`y${v}`}>
          <line className="t43-gl" x1={ml} x2={W - mr} y1={Y(v)} y2={Y(v)} />
          <text x={ml - 8} y={Y(v) + 4} textAnchor="end">{v}</text>
        </g>
      ))}
      {xt.map((t) => (
        <g key={`x${t}`}>
          <line className="t43-gl" x1={X(t)} x2={X(t)} y1={mt} y2={H - mb} />
          <text x={X(t)} y={H - mb + 16} textAnchor="middle">{rd(t, 1)}</text>
        </g>
      ))}
      <line className="t43-ax" x1={ml} x2={W - mr} y1={Y(0)} y2={Y(0)} />
      <line className="t43-ax" x1={ml} x2={ml} y1={mt} y2={H - mb} />
      <text x={(ml + W - mr) / 2} y={H - 6} textAnchor="middle">time t (s)</text>
      <text transform={`translate(13 ${(mt + H - mb) / 2}) rotate(-90)`} textAnchor="middle">velocity v (m/s)</text>
      <polyline className="t43-vghost" fill="none" points={path(tMax)} />
      <polyline className="t43-vline" fill="none" strokeLinejoin="round" points={path(Math.max(tNow, 0.001))} />
      {deltaText && secs.slice(1).map((k) => (
        <text key={`d${k}`} className="halo strong" x={(X(k) + X(k - 1)) / 2} y={Y((vf(k) + vf(k - 1)) / 2) + (vf(k) >= vf(k - 1) ? 20 : -12)} textAnchor="middle">{deltaText}</text>
      ))}
      {secs.map((k) => <circle key={`s${k}`} className="t43-sec" cx={X(k)} cy={Y(vf(k))} r="5" />)}
      <circle className="t43-pt" cx={X(tNow)} cy={Y(vNow)} r="6" />
    </svg>
  );
}

function FallScene({ ex, tt }) {
  const { vf, sf } = ex.prof;
  const H = 45, top = 34, ppm = 6, bx = 150;
  const cy = (d) => top + d * ppm;
  const d = sf(tt); const v = vf(tt);
  const ghosts = []; for (let t = 0; t <= tt + 1e-9; t += 0.5) ghosts.push(t);
  const len = Math.min(70, v * 2.3);
  const rulers = []; for (let m = 0; m <= H; m += 5) rulers.push(m);
  return (
    <svg className="t43-scene" viewBox="0 0 250 330" role="img" aria-label={`Stone falling: ${f(d)} metres fallen, speed ${f(v)} metres per second.`}>
      <rect className="t43-sky" x="0" y="0" width="250" height="314" />
      <rect className="t43-cliff" x="0" y={top - 14} width="72" height="14" />
      <rect className="t43-ground" x="0" y="314" width="250" height="16" />
      <line className="t43-ax" x1="50" x2="50" y1={top} y2={cy(H)} />
      {rulers.map((m) => (
        <g key={m}>
          <line className="t43-ax" x1="44" x2={m % 10 === 0 ? 56 : 50} y1={cy(m)} y2={cy(m)} />
          {m % 10 === 0 && <text x="38" y={cy(m) + 4} textAnchor="end">{m}</text>}
        </g>
      ))}
      <text x="26" y="326" textAnchor="middle" style={{ fontSize: 10 }}>m fallen</text>
      {ghosts.map((t) => <circle key={t} className="t43-ghost" cx={bx} cy={cy(sf(t))} r="10" />)}
      <ellipse className="t43-shadow" cx={bx} cy="312" rx={6 + 14 * (d / H)} ry="3" />
      {len > 4 && (
        <g>
          <line className="t43-rise" x1={bx} x2={bx} y1={cy(d) + 13} y2={cy(d) + 13 + len} />
          <polygon className="t43-arrow" points={`${bx - 6},${cy(d) + 13 + len} ${bx + 6},${cy(d) + 13 + len} ${bx},${cy(d) + 21 + len}`} />
        </g>
      )}
      <circle className="t43-ball" cx={bx} cy={cy(d)} r="11" />
      <text className="halo strong" x={bx + 22} y={cy(d) + 4} textAnchor="start">{f(v)} m/s</text>
    </svg>
  );
}

function BusShape({ brake }) {
  return (
    <g>
      <rect className="t43-bus-body" x="2" y="4" width="108" height="32" rx="7" />
      {[10, 32, 54, 76].map((x) => <rect key={x} className="t43-car-glass" x={x} y="10" width="18" height="12" rx="2" />)}
      <rect className="t43-car-glass" x="97" y="10" width="10" height="22" rx="2" />
      <circle className="t43-car-wheel" cx="24" cy="38" r="6" />
      <circle className="t43-car-wheel" cx="88" cy="38" r="6" />
      <rect className={`t43-brake${brake ? " on" : ""}`} x="0" y="14" width="5" height="10" rx="1.5" />
    </g>
  );
}

function RoadScene({ ex, tt }) {
  const { vf, sf, total } = ex.prof;
  const W = 600, H = 170, isBus = ex.kind === "bus";
  const vw = isBus ? 112 : 70, vh = isBus ? 44 : 35, base = 132;
  const sEnd = sf(total);
  const left = (s) => 20 + (s / sEnd) * (W - 40 - vw);
  const s = sf(tt); const v = vf(tt);
  const acc = (vf(Math.min(total, tt + 0.05)) - vf(Math.max(0, tt - 0.05))) / 0.1;
  const braking = acc < -0.3;
  const marks = []; for (let k = 0; k <= Math.floor(total + 1e-9); k += 1) if (k <= tt + 1e-9) marks.push(k);
  const arrow = Math.min(90, v * 5);
  return (
    <svg className="t43-road" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${ex.title}: ${f(v)} metres per second after ${f(tt)} seconds.`}>
      <rect className="t43-sky" x="0" y="0" width={W} height="96" />
      <rect className="t43-road-strip" x="0" y="96" width={W} height="42" />
      <line className="t43-road-dash" x1="0" x2={W} y1="117" y2="117" />
      <line className="t43-stop" x1={left(sEnd) + vw} x2={left(sEnd) + vw} y1="70" y2="142" />
      <text x={left(sEnd) + vw} y="64" textAnchor="end">{f(sEnd, 0)} m</text>
      {marks.map((k) => (
        <g key={k}>
          <circle className="t43-sec" cx={left(sf(k)) + vw} cy="148" r="4.5" />
          <text x={left(sf(k)) + vw} y="165" textAnchor="middle" style={{ fontSize: 10 }}>{k}s</text>
        </g>
      ))}
      <g transform={`translate(${left(s)} ${base - vh}) ${isBus ? "" : `scale(${70 / 64})`}`}>
        {isBus ? <BusShape brake={braking} /> : <CarShape brake={braking} />}
      </g>
      {arrow > 4 && (
        <g>
          <line className="t43-rise" x1={left(s) + vw} x2={left(s) + vw + arrow} y1={base - vh - 10} y2={base - vh - 10} />
          <polygon className="t43-arrow" points={`${left(s) + vw + arrow},${base - vh - 16} ${left(s) + vw + arrow},${base - vh - 4} ${left(s) + vw + arrow + 9},${base - vh - 10}`} />
        </g>
      )}
      <text className="halo strong" x={left(s)} y={base - vh - 8} textAnchor="start">{f(v)} m/s</text>
    </svg>
  );
}

function SlideIdea({ s }) {
  const { u, a, setU, setA } = s;
  const [cur, setCur] = useState(0);
  const [ans, setAns] = useState({});
  const ex = EXAMPLES[cur];
  const { vf, total } = ex.prof;
  const run = useRun(total, ex.rate);
  const tt = run.t;
  const got = ans[ex.id];
  const dvs = [];
  for (let k = 1; k <= Math.floor(total + 1e-9); k += 1) dvs.push({ k, dv: vf(k) - vf(k - 1) });
  const shown = dvs.filter((x) => x.k <= tt + 1e-9);
  const sign = (n) => (rd(n, 1) > 0 ? `+${f(n)}` : f(n));

  const vEnd = u + 6 * a;
  const pMin = Math.floor(Math.min(0, u, vEnd) / 5) * 5;
  const pMax = Math.max(5, Math.ceil(Math.max(u, vEnd) / 5) * 5);
  return (
    <section className="t43-section">
      <h2>Constant acceleration: the same change every second</h2>
      <p>
        If the velocity changes by equal amounts in equal intervals of time, the acceleration is constant.
        On a velocity–time graph that always draws a straight line.
      </p>
      <div className="t43-ctrls">
        <Slider label="Initial velocity u" unit="m/s" value={u} min={0} max={20} onChange={setU} />
        <Slider label="Acceleration a" unit="m/s²" value={a} min={-4} max={6} step={0.5} onChange={setA} />
      </div>
      <VtPlot vf={(t) => u + a * t} tMax={6} vMin={pMin} vMax={pMax}
        label={`Straight-line velocity–time graph from ${f(u)} to ${f(vEnd)} metres per second over 6 seconds.`} />
      <div className="t43-callout good">
        <b><V>a</V> = (<V>v</V> − <V>u</V>) / <V>t</V> = {f(a)} m/s²</b>
        Each yellow dot is one second apart, and the velocity changes by {f(a)} m/s between every pair. Equal steps make a straight line.
      </div>
      {vEnd < 0 && (
        <div className="t43-callout t43-red">
          Below zero on the graph means the object has turned around. The sign carries the direction, so choose a positive direction first and stick with it.
        </div>
      )}

      <h3>Three real cases: is the acceleration constant?</h3>
      <p className="t43-small">Press play, watch the motion and the graph being drawn, then decide.</p>
      <div className="t43-btns">
        {EXAMPLES.map((e, i) => (
          <button key={e.id} type="button" className={`t43-chip${cur === i ? " is-on" : ""}`} onClick={() => setCur(i)}>
            {e.label}{ans[e.id] !== undefined ? (ans[e.id] === e.constant ? " ✓" : " ✗") : ""}
          </button>
        ))}
      </div>
      <div className="t43-card">
        <b>{ex.title}</b>
        <div className={ex.kind === "fall" ? "t43-duo" : "t43-stack"}>
          {ex.kind === "fall" ? <FallScene ex={ex} tt={tt} /> : <RoadScene ex={ex} tt={tt} />}
          <VtPlot vf={vf} tMax={total} tNow={tt} vMax={ex.vMax} tick={ex.tick}
            label={`Velocity–time graph being drawn for: ${ex.title}.`} />
        </div>
        <div className="t43-btns">
          {run.playing
            ? <button type="button" className="t43-btn" onClick={run.pause}>Pause</button>
            : <button type="button" className="t43-btn" onClick={run.play}>{tt > 0 && tt < total ? "Resume" : tt >= total ? "Replay" : "Play"}</button>}
          <button type="button" className="t43-btn ghost" onClick={run.reset}>Reset</button>
          <span className="t43-small">t = {f(tt, 1)} s · v = {f(vf(tt))} m/s</span>
        </div>
        <div className="t43-small">Change in velocity each second:</div>
        <div className="t43-deltas" aria-live="polite">
          {shown.length === 0 && <span className="t43-small">play to reveal</span>}
          {shown.map((x) => <span key={x.k} className="t43-delta">{sign(x.dv)}</span>)}
        </div>
      </div>
      <div className="t43-btns">
        <b>Is the acceleration constant?</b>
        <button type="button" className={`t43-chip${got === true ? " is-on" : ""}`} onClick={() => setAns({ ...ans, [ex.id]: true })}>Constant</button>
        <button type="button" className={`t43-chip${got === false ? " is-on" : ""}`} onClick={() => setAns({ ...ans, [ex.id]: false })}>Not constant</button>
      </div>
      {got !== undefined && (
        <div className={`t43-callout ${got === ex.constant ? "good" : "t43-red"}`}>
          <b>{got === ex.constant ? "Right." : "Look at the graph again."}</b>
          {ex.why}
        </div>
      )}
    </section>
  );
}

/* ---------- 2 · derivation of v = u + at and s = ut + ½at² (from the graph) ---------- */
const STEPS_GRAPH = [
  {
    why: "The velocity–time graph of constant acceleration is the straight line OA. O is the start (velocity u at t = 0) and A is the end (velocity v at time t)",
    math: <>O = (0, <V>u</V>) &nbsp;and&nbsp; A = (<V>t</V>, <V>v</V>)</>,
  },
  {
    why: "The slope of OA is the acceleration: rise ÷ run",
    math: <><V>a</V> = (<V>v</V> − <V>u</V>) / <V>t</V></>,
  },
  {
    why: "Multiply both sides by t and rearrange for v",
    math: <><V>at</V> = <V>v</V> − <V>u</V> &nbsp;⇒&nbsp; <V>v</V> = <V>u</V> + <V>at</V></>,
    key: true,
  },
  {
    why: "The displacement s is the area under OA between 0 and t. Split that area into a rectangle and a triangle",
    math: <><V>s</V> = area of rectangle + area of triangle</>,
  },
  {
    why: "Rectangle: height u, width t. Triangle: base t, height (v − u) = at",
    math: <><V>s</V> = <V>u</V> × <V>t</V> + ½ × <V>t</V> × <V>at</V></>,
  },
  {
    why: "Simplify",
    math: <><V>s</V> = <V>ut</V> + ½<V>at</V><sup>2</sup></>,
    key: true,
  },
];

function SlideVelocity({ s }) {
  const { u, a, setU, setA } = s;
  const [t, setT] = useState(4);
  const [n, setN] = useState(1);
  const v = u + a * t;
  return (
    <section className="t43-section t43-nogold">
      <h2>Deriving v = u + at and s = ut + ½at² from the graph</h2>
      <p>
        Use the graph OA to derive the first two equations. Step through the derivation and watch the graph change.
      </p>
      <VtGraph u={u} a={a} t={t} mode={n <= 3 ? "slope" : "area"} tag />
      <div className="t43-ctrls">
        <Slider label="Initial velocity u" unit="m/s" value={u} min={0} max={20} onChange={setU} />
        <Slider label="Acceleration a" unit="m/s²" value={a} min={-4} max={6} step={0.5} onChange={setA} />
        <Slider label="Time t" unit="s" value={t} min={0} max={10} step={0.5} onChange={setT} />
      </div>
      {STEPS_GRAPH.slice(0, n).map((st, i) => (
        <div key={i} className={`t43-step${st.key ? " last" : ""}`}>
          <small>{st.why}</small>
          <span className="t43-math">{st.math}</span>
        </div>
      ))}
      <div className="t43-btns">
        <button type="button" className="t43-btn" disabled={n >= STEPS_GRAPH.length} onClick={() => setN(n + 1)}>Show next step</button>
        <button type="button" className="t43-btn ghost" disabled={n >= STEPS_GRAPH.length} onClick={() => setN(STEPS_GRAPH.length)}>Show all</button>
        <button type="button" className="t43-btn ghost" disabled={n === 1} onClick={() => setN(1)}>Start over</button>
      </div>
      {n >= 3 && <div className="t43-eq"><span>{EQ.a}</span><span className="t43-ref">Eq. (4.4a)</span></div>}
      {n >= STEPS_GRAPH.length && <div className="t43-eq"><span>{EQ.b}</span><span className="t43-ref">Eq. (4.4b)</span></div>}
      {n >= STEPS_GRAPH.length && (
        <div className="t43-callout good">
          <span className="t43-sub">
            <V>v</V> = {f(u)} + {paren(a)} × {f(t)} = <b>{f(v)} m/s</b>
            <br />
            <V>s</V> = {f(u)} × {f(t)} + ½ × {paren(a)} × {f(t)}² = <b>{f(u * t + 0.5 * a * t * t)} m</b>
          </span>
        </div>
      )}
    </section>
  );
}

/* ---------- 3 · derivation of v² − u² = 2as ---------- */
const STEPS_V2 = [
  { why: "From Eq. (4.4a), write t in terms of v, u and a", math: <><V>t</V> = (<V>v</V> − <V>u</V>) / <V>a</V></> },
  { why: "Substitute this t in Eq. (4.4b)", math: <><V>s</V> = <V>u</V>(<V>v</V> − <V>u</V>)/<V>a</V> + ½<V>a</V>(<V>v</V> − <V>u</V>)<sup>2</sup>/<V>a</V><sup>2</sup></> },
  { why: "Cancel one a in the second term and take the common denominator 2a", math: <><V>s</V> = [2<V>u</V>(<V>v</V> − <V>u</V>) + (<V>v</V> − <V>u</V>)<sup>2</sup>] / 2<V>a</V></> },
  { why: "Expand the brackets", math: <><V>s</V> = (2<V>uv</V> − 2<V>u</V><sup>2</sup> + <V>v</V><sup>2</sup> − 2<V>uv</V> + <V>u</V><sup>2</sup>) / 2<V>a</V> = (<V>v</V><sup>2</sup> − <V>u</V><sup>2</sup>) / 2<V>a</V></> },
  { why: "Multiply both sides by 2a", math: <>2<V>as</V> = <V>v</V><sup>2</sup> − <V>u</V><sup>2</sup> &nbsp;⇒&nbsp; <V>v</V><sup>2</sup> = <V>u</V><sup>2</sup> + 2<V>as</V></> },
];

function SlideArea({ s }) {
  const { u, a, setU, setA } = s;
  const [t, setT] = useState(4);
  const [n, setN] = useState(1);
  const v = u + a * t;
  const sd = u * t + 0.5 * a * t * t;
  return (
    <section className="t43-section t43-nogold">
      <h2>Deriving v² − u² = 2as</h2>
      <p>
        The third equation does not contain time. Remove <V>t</V> from Eq. (4.4a) and Eq. (4.4b) step by step.
      </p>
      <div className="t43-eq"><span>{EQ.a}</span><span className="t43-ref">Eq. (4.4a)</span></div>
      <div className="t43-eq"><span>{EQ.b}</span><span className="t43-ref">Eq. (4.4b)</span></div>
      {STEPS_V2.slice(0, n).map((st, i) => (
        <div key={i} className={`t43-step${i === STEPS_V2.length - 1 ? " last" : ""}`}>
          <small>{st.why}</small>
          <span className="t43-math">{st.math}</span>
        </div>
      ))}
      <div className="t43-btns">
        <button type="button" className="t43-btn" disabled={n >= STEPS_V2.length} onClick={() => setN(n + 1)}>Show next step</button>
        <button type="button" className="t43-btn ghost" disabled={n >= STEPS_V2.length} onClick={() => setN(STEPS_V2.length)}>Show all</button>
        <button type="button" className="t43-btn ghost" disabled={n === 1} onClick={() => setN(1)}>Start over</button>
      </div>
      {n >= STEPS_V2.length && (
        <>
          <div className="t43-eq"><span>{EQ.c}</span><span className="t43-ref">Eq. (4.4c)</span></div>
          <h3>Check it with numbers</h3>
          <div className="t43-ctrls">
            <Slider label="Initial velocity u" unit="m/s" value={u} min={0} max={20} onChange={setU} />
            <Slider label="Acceleration a" unit="m/s²" value={a} min={-4} max={6} step={0.5} onChange={setA} />
            <Slider label="Time t" unit="s" value={t} min={0} max={10} step={0.5} onChange={setT} />
          </div>
          <div className="t43-stats">
            <div className="t43-stat"><small>v = u + at</small><b>{f(v)} m/s</b></div>
            <div className="t43-stat tri"><small>s = ut + ½at²</small><b>{f(sd)} m</b></div>
            <div className="t43-stat rect"><small>v² − u²</small><b>{f(v * v - u * u)}</b></div>
            <div className="t43-stat"><small>2as</small><b>{f(2 * a * sd)}</b></div>
          </div>
          <div className="t43-callout good">
            <b>v² − u² = 2as</b>
            <span className="t43-sub">{f(v * v - u * u)} = {f(2 * a * sd)}. Both sides match for any u, a and t.</span>
          </div>
        </>
      )}
    </section>
  );
}

/* ---------- 4 · direction decides the sign ---------- */
const SIGN_CASES = [
  { id: "rs", title: "Moving right, speeding up", u: 2, a: 2, x0: 2, flip: false },
  { id: "rb", title: "Moving right, braking", u: 8, a: -2, x0: 2, flip: false },
  { id: "ls", title: "Moving left, speeding up", u: -2, a: -2, x0: 38, flip: true },
  { id: "lb", title: "Moving left, braking", u: -8, a: 2, x0: 38, flip: true },
];
const SIGN_T = 4;
const sgn = (n) => (n > 0 ? "+" : MINUS);

function SignRoad({ c }) {
  const run = useRun(SIGN_T, 1);
  useEffect(() => { run.play(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const t = run.t;
  const W = 600, vw = 64, ROAD = 40;
  const x = c.x0 + c.u * t + 0.5 * c.a * t * t;
  const v = c.u + c.a * t;
  const left = 20 + (x / ROAD) * (W - 40 - vw);
  const cx = left + vw / 2;
  const vLen = v * 7;
  const aLen = Math.sign(c.a) * 42;
  const braking = Math.sign(v) !== 0 && Math.sign(c.a) !== Math.sign(v);
  const Arrow = ({ x1, len, y, color }) => (
    Math.abs(len) < 3 ? null : (
      <g>
        <line x1={x1} x2={x1 + len} y1={y} y2={y} stroke={color} strokeWidth="3" />
        <polygon fill={color}
          points={`${x1 + len},${y - 6} ${x1 + len},${y + 6} ${x1 + len + Math.sign(len) * 9},${y}`} />
      </g>
    )
  );
  return (
    <div className="t43-card">
      <b>{c.title}</b>
      <svg className="t43-road" viewBox={`0 0 ${W} 150`} role="img"
        aria-label={`${c.title}: velocity ${f(v)} metres per second after ${f(t)} seconds.`}>
        <rect className="t43-sky" x="0" y="0" width={W} height="88" />
        <rect className="t43-road-strip" x="0" y="88" width={W} height="46" />
        <line className="t43-road-dash" x1="0" x2={W} y1="111" y2="111" />
        <g transform={`translate(${left} 74)`}>
          <g transform={c.flip ? `translate(${vw} 0) scale(-1 1)` : undefined}>
            <CarShape brake={braking} />
          </g>
        </g>
        <Arrow x1={cx} len={vLen} y={52} color="var(--t43-accent, #2563eb)" />
        <Arrow x1={cx} len={aLen} y={28} color="var(--t43-bad, #dc2626)" />
        <text className="halo strong" x={cx} y="14" textAnchor="middle">
          green = velocity · red = acceleration
        </text>
        <text x="20" y="146" style={{ fontSize: 11 }}>← negative direction</text>
        <text x={W - 20} y="146" textAnchor="end" style={{ fontSize: 11 }}>positive direction →</text>
      </svg>
      <div className="t43-btns">
        <button type="button" className="t43-btn ghost" onClick={run.reset}>Reset</button>
        <button type="button" className="t43-btn" onClick={run.play}>Replay</button>
        <span className="t43-small">t = {f(t)} s · v = {f(v)} m/s</span>
      </div>
    </div>
  );
}

function SlideSign() {
  const [sel, setSel] = useState(null);
  const [seen, setSeen] = useState([]);
  const pick = (i) => { setSel(i); setSeen((s) => (s.includes(i) ? s : [...s, i])); };
  return (
    <section className="t43-section">
      <h2>Direction decides the sign</h2>
      <p>Take <b>right as positive</b>. Tap each situation to watch it and see the signs of <V>u</V> and <V>a</V>.</p>
      <div className="t43-signgrid">
        {SIGN_CASES.map((c, i) => (
          <button key={c.id} type="button"
            className={`t43-signcard${sel === i ? " is-on" : ""}`} onClick={() => pick(i)}>
            <svg viewBox="0 0 64 32" width="52" height="26" aria-hidden="true">
              <g transform={c.flip ? "translate(64 0) scale(-1 1)" : undefined}><CarShape /></g>
            </svg>
            <b>{c.title}</b>
            {seen.includes(i) ? (
              <span className="t43-signvals">
                <span><V>u</V> = <b>{sgn(c.u)}</b></span>
                <span><V>a</V> = <b>{sgn(c.a)}</b></span>
              </span>
            ) : <small>tap to reveal</small>}
          </button>
        ))}
      </div>
      {sel !== null && <SignRoad key={`${sel}-${seen.length}`} c={SIGN_CASES[sel]} />}
      {sel !== null && (
        <div className="t43-callout good">
          <b>
            <V>u</V> is {sgn(SIGN_CASES[sel].u)}, <V>a</V> is {sgn(SIGN_CASES[sel].a)}
          </b>
          {Math.sign(SIGN_CASES[sel].u) === Math.sign(SIGN_CASES[sel].a)
            ? "u and a have the same sign, so the car speeds up."
            : "u and a have opposite signs, so the car slows down (braking)."}
        </div>
      )}
      <div className="t43-callout">
        Remember These equations hold only when the acceleration is constant. If the object never turns back, distance travelled equals the size of the displacement.
      </div>
    </section>
  );
}

/* ---------- 5 · Example 4.8 (fixed question) ---------- */
const EX_A = -4;
const EX_CASES = [
  { id: "i", label: "(i) 54 km/h", kmh: 54 },
  { id: "ii", label: "(ii) 108 km/h", kmh: 108 },
];

function SlideExample() {
  const [ci, setCi] = useState(0);
  const [n, setN] = useState(1);
  const c = EX_CASES[ci];
  const u = c.kmh / 3.6;
  const sTot = (u * u) / (2 * -EX_A);
  const tStop = u / -EX_A;
  const run = useRun(tStop, 1);
  const t = run.t;
  const pos = u * t + 0.5 * EX_A * t * t;
  const v = Math.max(0, u + EX_A * t);
  const braking = run.playing || (t > 0 && t < tStop);

  const pick = (i) => { setCi(i); setN(1); };

  const ROAD = 120, W = 600, ml = 75, mr = 20;
  const X = (m) => ml + (m / ROAD) * (W - ml - mr);
  const ticks = []; for (let m = 0; m <= ROAD; m += 20) ticks.push(m);

  const steps = [
    { why: "Write down what is given", math: <><V>a</V> = {MINUS}4 m/s², &nbsp;<V>v</V> = 0, &nbsp;<V>u</V> = {c.kmh} km/h = {f(u, 0)} m/s. &nbsp;Find <V>s</V>.</> },
    { why: "No time is given, so use the equation without t", math: <><V>v</V><sup>2</sup> = <V>u</V><sup>2</sup> + 2<V>as</V></> },
    { why: "Substitute the values", math: <>0 = {f(u, 0)}<sup>2</sup> + 2 × ({MINUS}4) × <V>s</V> &nbsp;⇒&nbsp; 0 = {f(u * u, 0)} {MINUS} 8<V>s</V></> },
    { why: "Solve for s", math: <><V>s</V> = {f(u * u, 0)} / 8 = <b>{f(sTot, 1)} m</b></>, key: true },
  ];

  return (
    <section className="t43-section t43-nogold">
      <h2>Example 4.8</h2>
      <div className="t43-callout">
        A car moving on a highway brakes with an acceleration of {MINUS}4 m/s². How far does it travel before
        stopping if its velocity when the brakes are applied is (i) 54 km/h, (ii) 108 km/h?
      </div>
      <div className="t43-btns">
        {EX_CASES.map((x, i) => (
          <button key={x.id} type="button" className={`t43-chip${ci === i ? " is-on" : ""}`} onClick={() => pick(i)}>{x.label}</button>
        ))}
      </div>

      <svg className="t43-road" viewBox={`0 0 ${W} 150`} role="img"
        aria-label={`Car braking from ${c.kmh} km/h, stopping after ${f(sTot)} metres.`}>
        <rect className="t43-sky" x="0" y="0" width={W} height="46" />
        <rect className="t43-road-strip" x="0" y="46" width={W} height="52" />
        <line className="t43-road-dash" x1="0" x2={W} y1="72" y2="72" />
        <line className="t43-stop" x1={X(sTot)} x2={X(sTot)} y1="40" y2="104" />
        <text x={X(sTot)} y="32" textAnchor={X(sTot) > W - 70 ? "end" : "middle"} style={{ fontWeight: 700, fontSize: 13 }}>
          stops at {f(sTot)} m
        </text>
        {ticks.map((m) => (
          <g key={m}>
            <line x1={X(m)} x2={X(m)} y1="104" y2="110" stroke="currentColor" strokeWidth="1" />
            <text x={X(m)} y="124" textAnchor="middle">{m}</text>
          </g>
        ))}
        <text x={W - mr} y="144" textAnchor="end">distance from where brakes are applied (m)</text>
        <g transform={`translate(${X(pos) - 62} 56)`}><CarShape brake={braking} /></g>
        <text className="halo strong" x={X(pos) - 62} y="50" textAnchor="start">{f(v * 3.6, 0)} km/h</text>
      </svg>

      <div className="t43-btns">
        {run.playing
          ? <button type="button" className="t43-btn" onClick={run.pause}>Pause</button>
          : <button type="button" className="t43-btn" onClick={run.play}>{t >= tStop ? "Replay" : t > 0 ? "Resume" : "Brake"}</button>}
        <button type="button" className="t43-btn ghost" onClick={run.reset}>Reset</button>
        <span className="t43-small">t = {f(t, 1)} s · distance so far = {f(pos, 1)} m</span>
      </div>

      <h3>Solve it</h3>
      {steps.slice(0, n).map((st, i) => (
        <div key={`${ci}-${i}`} className={`t43-step${st.key ? " last" : ""}`}>
          <small>{st.why}</small>
          <span className="t43-math">{st.math}</span>
        </div>
      ))}
      <div className="t43-btns">
        <button type="button" className="t43-btn" disabled={n >= steps.length} onClick={() => setN(n + 1)}>Show next step</button>
        <button type="button" className="t43-btn ghost" disabled={n >= steps.length} onClick={() => setN(steps.length)}>Show all</button>
        <button type="button" className="t43-btn ghost" disabled={n === 1} onClick={() => setN(1)}>Start over</button>
      </div>
    </section>
  );
}

/* ---------- 6 · stopping distance on dry, wet and icy roads ---------- */
const SURFACES = [
  { a: 4, label: "Dry road, 4 m/s²" },
  { a: 2, label: "Wet road, 2 m/s²" },
  { a: 1, label: "Icy road, 1 m/s²" },
];
const SPEEDS = [18, 36, 54, 72, 90, 108, 126, 144];

const SURF_LOOK = {
  4: { name: "Dry", sky: "#bfdbfe", road: "#4b5563", tip: "The tyres grip, so the car stops quickly." },
  2: { name: "Wet", sky: "#94a3b8", road: "#334155", tip: "Water under the tyres cuts the grip, so the car slides further." },
  1: { name: "Icy", sky: "#e0f2fe", road: "#a5d8f3", tip: "Almost no grip. The car slides a very long way." },
};

/* rain / snow / puddles / ice patches / skid marks / spray, drawn behind the car */
function RoadFx({ A, skidFrom, skidTo, moving, carX }) {
  const wet = A === 2, icy = A === 1;
  return (
    <g>
      {wet && Array.from({ length: 24 }, (_, i) => (
        <line key={`r${i}`} x1={i * 26 + 6} y1={4 + (i % 3) * 10} x2={i * 26} y2={18 + (i % 3) * 10} stroke="#e2e8f0" strokeWidth="1.5" opacity=".7" />
      ))}
      {icy && Array.from({ length: 20 }, (_, i) => (
        <circle key={`s${i}`} cx={i * 31 + 10} cy={6 + (i % 4) * 10} r="2.2" fill="#fff" />
      ))}
      {wet && [60, 170, 300, 420, 520].map((x, i) => (
        <ellipse key={`p${i}`} cx={x} cy={i % 2 ? 90 : 58} rx="22" ry="4" fill="#bae6fd" opacity=".45" />
      ))}
      {icy && [40, 150, 270, 390, 500].map((x, i) => (
        <polygon key={`i${i}`} points={`${x},50 ${x + 50},50 ${x + 34},58 ${x - 16},58`} fill="#fff" opacity=".55" />
      ))}
      {skidTo > skidFrom && [84, 89].map((y) => (
        <line key={y} x1={skidFrom} x2={skidTo} y1={y} y2={y} strokeWidth="3"
          stroke={icy ? "#fff" : "#111827"} opacity={icy ? 0.85 : 0.5} strokeDasharray={wet ? "10 5" : undefined} />
      ))}
      {wet && moving && [0, 1, 2, 3].map((i) => (
        <circle key={`w${i}`} cx={carX - 6 - i * 9} cy={82 - (i % 2) * 7} r={3 + i} fill="#e0f2fe" opacity={0.7 - i * 0.15} />
      ))}
      {icy && moving && [0, 1, 2].map((i) => (
        <circle key={`c${i}`} cx={carX - 6 - i * 10} cy={84 - i * 3} r={2 + i} fill="#fff" opacity={0.8 - i * 0.2} />
      ))}
    </g>
  );
}

/* three lanes, same speed, all brake together */
function RaceAll({ kmh, tr }) {
  const u = kmh / 3.6;
  const sr = u * tr;
  const lanes = [4, 2, 1];
  const dists = lanes.map((A) => sr + (u * u) / (2 * A));
  const tAll = tr + u / 1;
  const run = useRun(tAll, Math.max(1, tAll / 6));
  const t = run.t;
  const roadLen = Math.ceil((dists[2] * 1.1) / 10) * 10;
  const W = 600, ml = 20, mr = 20, LH = 66;
  const X = (m) => ml + (m / roadLen) * (W - ml - mr);
  const posOf = (A) => {
    if (t <= tr) return u * t;
    const tb = Math.min(t - tr, u / A);
    return sr + u * tb - 0.5 * A * tb * tb;
  };
  return (
    <>
      <h3>Same speed, three roads</h3>
      <p className="t43-small">All three cars start braking together at {kmh} km/h. Press Brake and watch where each one stops.</p>
      <svg className="t43-road" viewBox={`0 0 ${W} ${LH * 3 + 8}`} role="img"
        aria-label={`Stopping distances at ${kmh} km/h: dry ${f(dists[0], 0)} m, wet ${f(dists[1], 0)} m, icy ${f(dists[2], 0)} m.`}>
        {lanes.map((A, i) => {
          const look = SURF_LOOK[A];
          const p = posOf(A);
          const moving = run.playing && t >= tr && t < tr + u / A;
          const y0 = i * LH + 4;
          const stopX = X(dists[i]);
          return (
            <g key={A}>
              <rect x={ml} y={y0} width={W - ml - mr} height={LH - 6} rx="6" style={{ fill: look.road }} />
              <line x1={ml} x2={W - mr} y1={y0 + (LH - 6) / 2} y2={y0 + (LH - 6) / 2} stroke="#fff" strokeWidth="1.5" strokeDasharray="10 8" opacity=".5" />
              {A === 2 && [90, 230, 370, 500].map((x) => <ellipse key={x} cx={x} cy={y0 + 44} rx="20" ry="3.5" fill="#bae6fd" opacity=".45" />)}
              {A === 1 && [70, 210, 350, 480].map((x) => <polygon key={x} points={`${x},${y0 + 46} ${x + 44},${y0 + 46} ${x + 30},${y0 + 54} ${x - 14},${y0 + 54}`} fill="#fff" opacity=".6" />)}
              {p > sr && (
                <line x1={X(sr) - 45} x2={X(p) - 15} y1={y0 + 42} y2={y0 + 42} strokeWidth="3"
                  stroke={A === 1 ? "#fff" : "#111827"} opacity={A === 1 ? 0.85 : 0.5} strokeDasharray={A === 2 ? "10 5" : undefined} />
              )}
              <line className="t43-stop" x1={stopX} x2={stopX} y1={y0} y2={y0 + LH - 6} />
              <text className="halo strong" x={stopX > W - 120 ? stopX - 6 : stopX + 6} y={y0 + 14}
                textAnchor={stopX > W - 120 ? "end" : "start"}>{look.name}: {f(dists[i], 0)} m</text>
              <g transform={`translate(${X(p) - 62} ${y0 + 12})`}><CarShape brake={moving} /></g>
              {A === 2 && moving && [0, 1, 2].map((k) => <circle key={k} cx={X(p) - 66 - k * 8} cy={y0 + 36 - (k % 2) * 6} r={2 + k} fill="#e0f2fe" opacity={0.7 - k * 0.15} />)}
              {A === 1 && moving && [0, 1, 2].map((k) => <circle key={k} cx={X(p) - 66 - k * 8} cy={y0 + 38 - k * 3} r={2 + k} fill="#fff" opacity={0.8 - k * 0.2} />)}
            </g>
          );
        })}
      </svg>
      <div className="t43-btns">
        {run.playing
          ? <button type="button" className="t43-btn" onClick={run.pause}>Pause</button>
          : <button type="button" className="t43-btn" onClick={run.play}>{t >= tAll ? "Replay" : "Brake"}</button>}
        <button type="button" className="t43-btn ghost" onClick={run.reset}>Reset</button>
      </div>
    </>
  );
}

function SlideBrake() {
  const [kmh, setKmh] = useState(54);
  const [A, setA] = useState(4);
  const [tr, setTr] = useState(0);
  const u = kmh / 3.6;
  const sb = (u * u) / (2 * A);
  const sr = u * tr;
  const total = sb + sr;
  const tBrake = u / A;
  const tTot = tr + tBrake;
  const run = useRun(tTot, Math.max(1, tTot / 4));
  const tt = run.t;
  const look = SURF_LOOK[A];
  const tb = Math.min(Math.max(tt - tr, 0), tBrake);
  const pos = tt <= tr ? u * tt : sr + u * tb - 0.5 * A * tb * tb;
  const vNow = tt <= tr ? u : Math.max(0, u - A * (tt - tr));
  const moving = run.playing && tt >= tr && vNow > 0;

  const roadLen = Math.max(50, Math.ceil((total * 1.15) / 10) * 10);
  const tickStep = roadLen <= 100 ? 10 : roadLen <= 250 ? 25 : roadLen <= 500 ? 50 : 100;
  const W = 600, ml = 20, mr = 20;
  const X = (m) => ml + (m / roadLen) * (W - ml - mr);
  const ticks = [];
  for (let m = 0; m <= roadLen; m += tickStep) ticks.push(m);

  const dist = (k) => { const uu = k / 3.6; return { r: uu * tr, b: (uu * uu) / (2 * A) }; };
  const maxTot = dist(144).r + dist(144).b;
  const s54 = (15 * 15) / (2 * A);
  const s108 = (30 * 30) / (2 * A);

  return (
    <section className="t43-section t43-greensides">
      <h2>Stopping distance (Example 4.8)</h2>
      <p>
        A car brakes with <V>a</V> = −4 m/s² and must stop. No time is given, so use <V>v</V>² = <V>u</V>² + 2<V>as</V> with <V>v</V> = 0.
        Press <b>Brake</b> to see it happen.
      </p>
      <div className="t43-btns">
        <button type="button" className={`t43-chip${kmh === 54 ? " is-on" : ""}`} onClick={() => setKmh(54)}>54 km/h</button>
        <button type="button" className={`t43-chip${kmh === 108 ? " is-on" : ""}`} onClick={() => setKmh(108)}>108 km/h</button>
        <span className="t43-small">or step the speed below</span>
      </div>
      <div className="t43-ctrls">
        <Slider label="Speed when brakes are applied" unit="km/h" value={kmh} min={18} max={144} step={9} onChange={setKmh} />
        <Slider label="Driver reaction time" unit="s" value={tr} min={0} max={1.5} step={0.1} onChange={setTr} />
      </div>
      <div className="t43-btns">
        {SURFACES.map((x) => (
          <button key={x.a} type="button" className={`t43-chip${A === x.a ? " is-on" : ""}`} onClick={() => setA(x.a)}>{x.label}</button>
        ))}
      </div>
      <p className="t43-small">{look.tip}</p>
      <svg className="t43-road" viewBox={`0 0 ${W} 150`} role="img"
        aria-label={`${look.name} road: total stopping distance ${f(total)} metres at ${kmh} kilometres per hour.`}>
        <rect x="0" y="0" width={W} height="46" style={{ fill: look.sky }} />
        <rect className="t43-road-strip" x={ml} y="46" width={W - ml - mr} height="52" rx="6" style={{ fill: look.road }} />
        <line className="t43-road-dash" x1={ml} x2={W - mr} y1="72" y2="72" />
        <RoadFx A={A} skidFrom={X(sr) - 45} skidTo={pos > sr ? X(pos) - 15 : 0}
          moving={moving} carX={X(pos) - 62} />
        {sr > 0 && <rect className="t43-band-r" x={X(0)} y="104" width={Math.max(0, X(sr) - X(0))} height="9" />}
        <rect className="t43-band-b" x={X(sr)} y="104" width={Math.max(0, X(total) - X(sr))} height="9" />
        <line className="t43-stop" x1={X(total)} x2={X(total)} y1="40" y2="116" />
        <text x={X(total)} y="32" textAnchor={X(total) > W - 70 ? "end" : "middle"} style={{ fontWeight: 700, fontSize: 13 }}>stops at {f(total)} m</text>
        {ticks.map((m) => (
          <g key={m}>
            <line x1={X(m)} x2={X(m)} y1="116" y2="122" stroke="currentColor" strokeWidth="1" />
            <text x={X(m)} y="136" textAnchor="middle">{m}</text>
          </g>
        ))}
        <text x={W - mr} y="148" textAnchor="end">distance (m)</text>
        <g transform={`translate(${X(pos) - 62} 56)`}><CarShape brake={moving} /></g>
      </svg>
      <div className="t43-btns">
        {run.playing
          ? <button type="button" className="t43-btn" onClick={run.pause}>Pause</button>
          : <button type="button" className="t43-btn" onClick={run.play}>Brake</button>}
        <button type="button" className="t43-btn ghost" onClick={run.reset}>Reset</button>
       
      </div>
      <div className="t43-stats">
        <div className="t43-stat"><small>Speed now</small><b>{f(vNow * 3.6)} km/h</b></div>
        <div className="t43-stat bad"><small>Braking distance</small><b>{f(sb)} m</b></div>
        <div className="t43-stat tri"><small>Reaction distance</small><b>{f(sr)} m</b></div>
        <div className="t43-stat"><small>Total to stop</small><b>{f(total)} m</b></div>
      </div>
      <div className="t43-callout good">
        <b>Worked solution</b>
        <span className="t43-sub">
          <V>u</V> = {kmh} km/h = {f(u)} m/s, <V>a</V> = {MINUS}{f(A)} m/s², <V>v</V> = 0
          <br />0 = {f(u)}² + 2 × ({MINUS}{f(A)}) × <V>s</V> &nbsp;⇒&nbsp; <V>s</V> = {f(u)}² / {f(2 * A)} = <b>{f(sb)} m</b>
          {tr > 0 && <><br />During the {f(tr)} s reaction time the car keeps going: {f(u)} × {f(tr)} = {f(sr)} m, so the total is <b>{f(total)} m</b>.</>}
        </span>
      </div>

      <RaceAll kmh={kmh} tr={tr} />

      <h3>Speed matters more than you think</h3>
      <div className="t43-sbars">
        {SPEEDS.map((k) => {
          const d = dist(k);
          return (
            <button key={k} type="button" className={`t43-sbar${k === kmh ? " is-on" : ""}`} onClick={() => setKmh(k)} aria-label={`${k} km/h: ${f(d.r + d.b)} metres to stop`}>
              <span>{f(d.r + d.b, 0)}</span>
              <span className="t43-sstack-wrap">
                <span className="t43-sstack">
                  <i className="b" style={{ height: `${(d.b / maxTot) * 120}px` }} />
                  <i className="r" style={{ height: `${(d.r / maxTot) * 120}px` }} />
                </span>
              </span>
              <span>{k}</span>
            </button>
          );
        })}
      </div>
      <p className="t43-small">Total stopping distance in metres against speed in km/h. Tap a bar to try that speed.</p>
      <div className="t43-callout t43-gold">
        <b>Double the speed, four times the braking distance</b>
        On this road, 54 km/h needs {f(s54)} m and 108 km/h needs {f(s108)} m. Since <V>s</V> = <V>u</V>²/(2|<V>a</V>|), the initial velocity is squared.
      </div>
    </section>
  );
}

/* ---------- 7 · wrap-up ---------- */
function Flip({ q, a }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className={`t43-flip${on ? " is-flip" : ""}`} onClick={() => setOn(!on)} aria-pressed={on}>
      <span className="t43-flip-in">
        <span className="t43-face front"><small>Pause and ponder</small><b>{q}</b><em>Tap to reveal</em></span>
        <span className="t43-face back"><small>Answer</small><span>{a}</span></span>
      </span>
    </button>
  );
}

function SlideWrap() {
  return (
    <section className="t43-section">
      <h2>The three equations</h2>
      <div className="t43-eqcards">
        <div className="t43-eqcard"><small>Eq. (4.4a) · no s</small><b>{EQ.a}</b><small>Know u, a, t and want v.</small></div>
        <div className="t43-eqcard"><small>Eq. (4.4b) · no v</small><b>{EQ.b}</b><small>Know u, a, t and want s.</small></div>
        <div className="t43-eqcard"><small>Eq. (4.4c) · no t</small><b>{EQ.c}</b><small>Know u, a, s and want v (or the reverse).</small></div>
      </div>
      <div className="t43-callout">
        <b>Remember</b>
        They hold only for constant acceleration. In straight-line motion, u, v, a and s take a + or − sign depending on direction. Distance and displacement are equal if the motion never reverses.
      </div>
      <h3>Pause and ponder</h3>
      <div className="t43-ponder">
        <Flip q="A ball is thrown straight up. At the top its velocity is zero. Is its acceleration zero too?"
          a={<>No. The acceleration is still −<V>g</V>, constant for the whole flight, so the equations work from launch to landing.</>} />
        <Flip q="Why does braking distance grow four times when speed doubles?"
          a={<>From <V>v</V>² = <V>u</V>² + 2<V>as</V> with <V>v</V> = 0, <V>s</V> = <V>u</V>²/(2|<V>a</V>|). Doubling <V>u</V> multiplies <V>u</V>² by 4.</>} />
        <Flip q="You know u, a and s but not t. Which equation do you reach for?"
          a={<>Eq. (4.4c), <V>v</V>² = <V>u</V>² + 2<V>as</V>. It is the only one without <V>t</V>.</>} />
      </div>
    </section>
  );
}

/* ---------- page ---------- */
const SLIDES = [
  { C: SlideIdea, title: "Constant acceleration", lead: "Velocity changes by equal amounts in equal times." },
  { C: SlideVelocity, title: "v = u + at and s = ut + ½at²", lead: "Derive the first two equations from the velocity–time graph." },
  { C: SlideArea, title: "v² − u² = 2as", lead: "Derive the third equation by eliminating time." },
  { C: SlideSign, title: "Direction decides the sign", lead: "Right is positive. Check the signs of u and a." },
  { C: SlideExample, title: "Example 4.8", lead: "A braking car: find the distance before it stops." },
  { C: SlideBrake, title: "Stopping distance", lead: "Dry, wet and icy roads, and why speed matters." },
  { C: SlideWrap, title: "Wrap up", lead: "Three equations, one condition." },
];

export default function Motion43() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [seen, setSeen] = useState([0]);
  const [u, setU] = useState(5);
  const [a, setA] = useState(2);
  const shared = { u, a, setU, setA };
  const go = (n) => {
    if (n < 0 || n >= SLIDES.length) return;
    setDir(n > i ? 1 : -1);
    setI(n);
    setSeen((x) => (x.includes(n) ? x : [...x, n]));
  };
  const Cur = SLIDES[i].C;
  return (
    <div className="t43-page">
      <header className="t43-hero">
        <span className="t43-tag">4.3</span>
        <h1>Kinematic equations for motion in a straight line with constant acceleration</h1>
        <p>{SLIDES[i].lead}</p>
      </header>
      <nav className="t43-bars" aria-label="Lesson sections">
        {SLIDES.map((sl, n) => (
          <button key={sl.title} type="button" aria-label={`${n + 1}. ${sl.title}`} aria-current={n === i ? "step" : undefined}
            title={sl.title} className={`t43-bar${n === i ? " now" : seen.includes(n) ? " seen" : ""}`} onClick={() => go(n)} />
        ))}
      </nav>
      <div className="t43-slide" key={i} style={{ "--dir": dir }}>
        <Cur s={shared} />
      </div>
      <footer className="t43-footer">
        <button type="button" className="t43-btn ghost" onClick={() => go(i - 1)} disabled={i === 0}>Back</button>
        <span>{i + 1} of {SLIDES.length} · {SLIDES[i].title}</span>
        <button type="button" className="t43-btn" onClick={() => go(i + 1)} disabled={i === SLIDES.length - 1}>Next</button>
      </footer>
    </div>
  );
}