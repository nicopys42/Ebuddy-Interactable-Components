import { useCallback, useEffect, useRef, useState } from "react";
import "./10.5 Sound.css";

/* ================= sound effects (Web Audio, no files needed) ================= */
let ctx;
function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone({ f = 440, f2, t = 0.3, g = 0.2, type = "sine", delay = 0 }) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const v = c.createGain();
  const s = c.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(f, s);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + t);
  v.gain.setValueAtTime(Math.max(g, 0.0002), s);
  v.gain.exponentialRampToValueAtTime(0.0001, s + t);
  o.connect(v);
  v.connect(c.destination);
  o.start(s);
  o.stop(s + t + 0.05);
}
const SFX = {
  prime: () => { ac(); },
  /* pitch follows density: crowded = high note, spread out = low note */
  tick: (r) => tone({ f: 200 + 380 * r, t: 0.09, g: 0.04 }),
  plink: (r) => tone({ f: 250 + 330 * r, t: 0.2, g: 0.08, type: "triangle" }),
  join: () => [392, 494, 587, 784].forEach((f, i) => tone({ f, t: 0.25, g: 0.06, delay: i * 0.07 })),
  good: () => {
    tone({ f: 660, t: 0.14, g: 0.08 });
    tone({ f: 880, t: 0.22, g: 0.08, delay: 0.1 });
  },
  bad: () => tone({ f: 220, f2: 160, t: 0.25, g: 0.08, type: "triangle" }),
};

/* ================= wave model =================
   Particle with rest position x0 moves to  x0 + U sin(K x0 - w t + PH).
   Density there is  1 / (1 + UK cos(...)).
   Everything (particles, graph, C/R labels, crest/trough marks) comes from
   these formulas, so it all moves smoothly and always lines up. */
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

const LEN = 560;           // length of the medium shown (px)
const PX0 = 60;            // left edge of the plot in the picture
const ROWS = 7;
const NC = 78;             // particles per row
const SP = (LEN + 40) / (NC - 1);
const WL = LEN / 3;        // three wavelengths, like Fig 10.16
const K = (2 * Math.PI) / WL;
const UK = 0.35;           // strength of the wave
const U = UK / K;          // particle swing (px)
const SPEED = 60;          // wave speed (px/s)
const WW = K * SPEED;
const PH = Math.PI / 2;    // starts with a compression on the left, like the book
const WIN = 28;            // width of the counting window
const AVGN = (ROWS * WIN) / SP;
const RMAX = 1 / (1 - UK);
const RMIN = 1 / (1 + UK);
const gY = (r) => 300 - ((clamp(r, 0.4, 1.8) - 0.4) / 1.4) * 140;

const PARTS = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < NC; c++) {
    PARTS.push({ x0: -20 + c * SP + (Math.random() - 0.5) * 4.4, y: 44 + r * 13 + (Math.random() - 0.5) * 7, r, c });
  }
}
const TI = 3 * NC + 38; // the red tracer particle

const disp = (x0, t) => U * Math.sin(K * x0 - WW * t + PH);
const rhoOf = (x0, t) => 1 / (1 + UK * Math.cos(K * x0 - WW * t + PH));
function rhoAt(x, t) {
  let x0 = x;
  for (let i = 0; i < 8; i++) x0 = x - disp(x0, t);
  return rhoOf(x0, t);
}
function countIn(xp, t) {
  let n = 0;
  for (const p of PARTS) if (Math.abs(p.x0 + disp(p.x0, t) - xp) < WIN / 2) n++;
  return n;
}
/* centres of compressions (C) and rarefactions (R) at time t */
function marks(t) {
  const off = (((WL / 4 + SPEED * t) % WL) + WL) % WL;
  const out = [];
  for (let n = -1; n <= 3; n++) {
    out.push({ kind: "C", n, x: off + n * WL });
    out.push({ kind: "R", n, x: off + WL / 2 + n * WL });
  }
  return out.filter((m) => m.x > -30 && m.x < LEN + 30);
}
function smooth(pts) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/* clock that runs only while the wave is playing */
function useClock(playing, speed) {
  const [t, setT] = useState(0);
  const ref = useRef({ t: 0, last: 0, raf: 0 });
  useEffect(() => {
    if (!playing) return undefined;
    const r = ref.current;
    r.last = 0;
    const loop = (p) => {
      const dt = r.last ? Math.min((p - r.last) / 1000, 0.05) : 0;
      r.last = p;
      r.t += dt * speed;
      setT(r.t);
      r.raf = requestAnimationFrame(loop);
    };
    r.raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(r.raf);
  }, [playing, speed]);
  return t;
}

/* ================= the figure: (a) particles, (b) graph ================= */
function YLabel({ y, lines }) {
  return (
    <text x={PX0 - 8} y={y} textAnchor="end" className="s105-lbl">
      {lines.map((l, i) => <tspan key={l} x={PX0 - 8} dy={i === 0 ? 0 : 11}>{l}</tspan>)}
    </text>
  );
}

function WaveFig({ t, probe = null, dot = true, tracer = false, curve = "live", pts = [], joined = false, labels = true, glide = false, dragProps, svgRef }) {
  const mk = labels ? marks(t) : [];
  const tr = PARTS[TI];
  let live = "";
  if (curve === "live") {
    const a = [];
    for (let x0 = -20; x0 <= LEN + 20; x0 += 4) a.push(`${(PX0 + x0 + disp(x0, t)).toFixed(1)},${gY(rhoOf(x0, t)).toFixed(1)}`);
    live = "M" + a.join(" L");
  }
  const rho = probe !== null ? rhoAt(probe, t) : 1;
  const gl = glide ? "s105-glide" : "";
  const grid = [];
  for (let x = 0; x <= LEN; x += 28) grid.push(<line key={`v${x}`} x1={PX0 + x} x2={PX0 + x} y1="160" y2="300" stroke="#e2e8f0" strokeWidth="1" />);
  for (let y = 160; y <= 300; y += 20) grid.push(<line key={`h${y}`} x1={PX0} x2={PX0 + LEN} y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />);

  return (
    <svg ref={svgRef} className="s105-svg" viewBox="0 0 640 332" role="img"
      aria-label="Top: air particles in a sound wave, crowded in compressions and spread out in rarefactions. Bottom: a graph of density against distance with crests at the compressions and troughs at the rarefactions.">
      <defs>
        <clipPath id="c105"><rect x={PX0} y="28" width={LEN} height="108" /></clipPath>
        <clipPath id="g105"><rect x={PX0} y="150" width={LEN} height="152" /></clipPath>
        <marker id="a105" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill="#475569" />
        </marker>
      </defs>

      {/* C and R labels */}
      {mk.map((m) => {
        const a = ss(m.x / 30) * ss((LEN - m.x) / 30);
        return a > 0.02 ? (
          <text key={m.kind + m.n} x={PX0 + m.x} y="20" textAnchor="middle" fontSize="14" fontWeight="800"
            fill={m.kind === "C" ? "#0369a1" : "#7c3aed"} opacity={a}>{m.kind}</text>
        ) : null;
      })}

      {/* (a) particles */}
      <rect x={PX0} y="28" width={LEN} height="108" rx="6" fill="#f0f9ff" stroke="#94a3b8" strokeWidth="2" />
      <g clipPath="url(#c105)">
        {PARTS.map((p, i) => {
          const x = p.x0 + disp(p.x0, t);
          const inWin = probe !== null && Math.abs(x - probe) < WIN / 2;
          const isTr = tracer && i === TI;
          return <circle key={i} cx={PX0 + x} cy={p.y} r={isTr ? 4.4 : 1.9} fill={isTr ? "#ef4444" : inWin ? "#f59e0b" : "#0369a1"} opacity={isTr ? 1 : 0.85} />;
        })}
      </g>
      {tracer && (
        <g>
          <line x1={PX0 + tr.x0} x2={PX0 + tr.x0} y1="28" y2="140" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x={PX0 + tr.x0} y="150" textAnchor="middle" className="s105-lbl" fill="#ef4444">mean position of one particle</text>
        </g>
      )}
      <text x={PX0 + LEN + 8} y="86" className="s105-lbl">(a)</text>

      {/* (b) graph */}
      {grid}
      <line x1={PX0} y1="300" x2={PX0} y2="154" stroke="#475569" strokeWidth="2" markerEnd="url(#a105)" />
      <line x1={PX0} y1="300" x2={PX0 + LEN + 14} y2="300" stroke="#475569" strokeWidth="2" markerEnd="url(#a105)" />
      <text x={PX0 - 8} y="160" textAnchor="end" className="s105-lbl" fontWeight="800">Density</text>
      <YLabel y={196} lines={["Above average", "density"]} />
      <YLabel y={236} lines={["Average", "density"]} />
      <YLabel y={272} lines={["Below average", "density"]} />
      <text x={PX0 + LEN} y="320" textAnchor="end" className="s105-lbl">Distance</text>
      <text x={PX0 + LEN + 8} y="236" className="s105-lbl">(b)</text>
      <line x1={PX0} x2={PX0 + LEN} y1={gY(1)} y2={gY(1)} stroke="#16a34a" strokeWidth="2" strokeDasharray="6 4" />

      {curve === "live" && <path d={live} clipPath="url(#g105)" fill="none" stroke="#0369a1" strokeWidth="3" strokeLinejoin="round" />}
      {joined && pts.length > 1 && <path d={smooth(pts.map((p) => [PX0 + p.x, gY(p.r)]))} fill="none" stroke="#0369a1" strokeWidth="3" strokeLinecap="round" />}
      {pts.map((p, i) => <circle key={i} cx={PX0 + p.x} cy={gY(p.r)} r="4.5" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />)}

      {/* crest and trough marks, travelling with the wave */}
      {mk.map((m) => {
        const a = ss(m.x / 30) * ss((LEN - m.x) / 30);
        if (a < 0.02) return null;
        const c = m.kind === "C";
        const y = gY(c ? RMAX : RMIN);
        return (
          <g key={`m${m.kind}${m.n}`} opacity={a}>
            <circle cx={PX0 + m.x} cy={y} r="4" fill={c ? "#0369a1" : "#7c3aed"} stroke="#fff" strokeWidth="1.5" />
            <text x={PX0 + m.x} y={c ? y - 9 : y + 18} textAnchor="middle" fontSize="11" fontWeight="800" fill={c ? "#0369a1" : "#7c3aed"}>{c ? "Crest" : "Trough"}</text>
          </g>
        );
      })}

      {/* probe */}
      {probe !== null && (
        <g className={gl} style={{ transform: `translateX(${PX0 + probe}px)` }}>
          <rect x={-WIN / 2} y="28" width={WIN} height="108" fill="#f59e0b" opacity=".16" stroke="#f59e0b" strokeWidth="1.5" />
          <line x1="0" x2="0" y1="28" y2="300" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 4" />
          {dot && <circle cx="0" cy="0" r="6" fill="#f59e0b" stroke="#fff" strokeWidth="2" style={{ transform: `translateY(${gY(rho)}px)` }} />}
        </g>
      )}

      {dragProps && <rect x={PX0 - 10} y="28" width={LEN + 20} height="276" fill="transparent" style={{ cursor: "ew-resize", touchAction: "none" }} {...dragProps} />}
    </svg>
  );
}

const Meter = ({ label, pct }) => (
  <div className="s105-meter">
    <label>{label}</label>
    <div><span style={{ width: `${clamp(pct, 0, 100)}%`, background: "#22c55e" }} /></div>
  </div>
);

const TITLES = [
  "Density varies with distance",
  "Plot the graph point by point",
  "The wave on the move",
  "Technical terms",
];

/* ================= slide 1: probe the wave ================= */
function ProbeLab({ play, finish }) {
  const [playing, setPlaying] = useState(false);
  const t = useClock(playing, 1);
  const [xp, setXp] = useState(120);
  const [found, setFound] = useState({ hi: false, lo: false });
  const [snd, setSnd] = useState(true);
  const [pick, setPick] = useState(null);
  const [ok, setOk] = useState(false);
  const svgRef = useRef(null);
  const lastTick = useRef(0);
  const rho = rhoAt(xp, t);
  const n = countIn(xp, t);

  useEffect(() => {
    if (rho >= RMAX - 0.03) setFound((f) => (f.hi ? f : { ...f, hi: true }));
    if (rho <= RMIN + 0.02) setFound((f) => (f.lo ? f : { ...f, lo: true }));
  }, [rho]);
  useEffect(() => { if (found.hi) play("good"); }, [found.hi, play]);
  useEffect(() => { if (found.lo) play("good"); }, [found.lo, play]);
  useEffect(() => { if (ok) finish(0); }, [ok, finish]);

  const move = (x) => {
    setXp(x);
    const now = performance.now();
    if (snd && now - lastTick.current > 60) { lastTick.current = now; play("tick", rhoAt(x, t)); }
  };
  const fromEvent = (e) => {
    const r = svgRef.current.getBoundingClientRect();
    return clamp(((e.clientX - r.left) / r.width) * 640 - PX0, 0, LEN);
  };
  const dragProps = {
    onPointerDown: (e) => { play("prime"); e.currentTarget.setPointerCapture(e.pointerId); move(fromEvent(e)); },
    onPointerMove: (e) => { if (e.buttons) move(fromEvent(e)); },
  };
  const both = found.hi && found.lo;
  const opts = [
    ["The crest", true],
    ["The trough", false],
    ["The dashed line (average density)", false],
  ];
  const choose = (i) => {
    setPick(i);
    if (opts[i][1]) { play("good"); setOk(true); } else play("bad");
  };

  return (
    <>
      <p>As a sound wave travels, the density of the medium at any instant varies regularly with distance from the source. The picture on top shows the particles. The graph below shows the density at each place. Drag the yellow probe along the wave.</p>
      <div className="s105-lab">
        <div className="s105-bench">
          <div className="s105-scene wide">
            <WaveFig t={t} probe={xp} svgRef={svgRef} dragProps={dragProps} />
          </div>
          <div className="s105-side">
            <button className={`s105-btn ${playing ? "stop" : ""}`} onClick={() => { play("prime"); setPlaying((p) => !p); }}>
              {playing ? "⏸ Pause the wave" : "▶️ Play the wave"}
            </button>
            <div className="s105-field">
              <label>Probe position</label>
              <input className="s105-range" type="range" min="0" max={LEN} step="1" value={Math.round(xp)} onChange={(e) => move(+e.target.value)} aria-label="Probe position" />
            </div>
            <div className="s105-lights">
              <span className={rho > 1.12 ? "on" : ""}>Above average</span>
              <span className={Math.abs(rho - 1) <= 0.06 ? "on" : ""}>Average</span>
              <span className={rho < 0.9 ? "on" : ""}>Below average</span>
            </div>
            <Meter label="Density at the probe" pct={((rho - 0.4) / 1.4) * 100} />
            <p className="s105-hint">{n} particles in the window (average {Math.round(AVGN)})</p>
            <button className={`s105-chip ${snd ? "on" : ""}`} onClick={() => setSnd((v) => !v)}>🔊 Pitch follows density</button>
          </div>
        </div>
        <ol className="s105-steps">
          <li className={found.hi ? "ok" : ""}>Move the probe to a place where the density is highest.</li>
          <li className={found.lo ? "ok" : ""}>Move the probe to a place where the density is lowest.</li>
        </ol>
        {both && (
          <>
            <div className="s105-def">
              <b>Crest:</b> the highest point of the graph. The density is a maximum there, at the middle of a compression.<br />
              <b>Trough:</b> the lowest point of the graph. The density is a minimum there, at the middle of a rarefaction.
            </div>
            <div className="s105-box"><b>Think:</b> which part of the graph matches the middle of a compression?</div>
            <div className="s105-opts">
              {opts.map(([tx, good], i) => (
                <button key={i} className={`s105-opt ${pick === i ? (good ? "right" : "wrongpick") : ""}`} onClick={() => choose(i)} disabled={ok && !good}>{tx}</button>
              ))}
            </div>
            {pick !== null && !opts[pick][1] && <div className="s105-box bad">Not quite. Put the probe in a crowded region and see where its dot is on the graph.</div>}
          </>
        )}
        {ok && (
          <div className="s105-key">
            <b>This shows:</b> the graph is above the average density in a compression, with a crest in the middle, and below it in a rarefaction, with a trough in the middle.
          </div>
        )}
      </div>
    </>
  );
}

/* ================= slide 2: build the graph yourself ================= */
const NPT = 24;
const PXS = Array.from({ length: NPT }, (_, i) => 14 + (i * (LEN - 28)) / (NPT - 1));

function PlotLab({ play, finish }) {
  const [pts, setPts] = useState([]);
  const [probe, setProbe] = useState(null);
  const [m, setM] = useState(null);
  const [busy, setBusy] = useState(false);
  const [joined, setJoined] = useState(false);
  const [pick, setPick] = useState(null);
  const [ok, setOk] = useState(false);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (ok) finish(1); }, [ok, finish]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const measure = (i, delay) => {
    const x = PXS[i];
    later(() => setProbe(x), delay);
    later(() => {
      const c = countIn(x, 0);
      const r = c / AVGN;
      setM({ c, r });
      setPts((p) => [...p, { x, r }]);
      play("plink", clamp(r, 0.4, 1.8));
    }, delay + 380);
  };
  const next = () => {
    if (busy || pts.length >= NPT) return;
    play("prime");
    setBusy(true);
    measure(pts.length, 0);
    later(() => setBusy(false), 480);
  };
  const rest = () => {
    if (busy || pts.length >= NPT) return;
    play("prime");
    const from = pts.length;
    setBusy(true);
    for (let i = from; i < NPT; i++) measure(i, (i - from) * 200);
    later(() => setBusy(false), (NPT - from) * 200 + 500);
  };
  const join = () => { play("join"); setJoined(true); };
  const again = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPts([]); setProbe(null); setM(null); setBusy(false); setJoined(false);
  };
  const complete = pts.length >= NPT && !busy;
  const opts = [
    ["equal to the average density", true],
    ["the maximum density", false],
    ["the minimum density", false],
  ];
  const choose = (i) => {
    setPick(i);
    if (opts[i][1]) { play("good"); setOk(true); } else play("bad");
  };

  return (
    <>
      <p>Freeze the wave at one instant. Count the particles inside the yellow window at many places along the medium. The more particles in the window, the higher the density. Plot each result on the graph.</p>
      <div className="s105-lab">
        <div className="s105-bench">
          <div className="s105-scene wide">
            <WaveFig t={0} probe={probe} dot={false} glide curve="none" pts={pts} joined={joined} labels={joined} />
          </div>
          <div className="s105-side">
            <button className="s105-btn" onClick={next} disabled={busy || pts.length >= NPT}>📍 Plot next point</button>
            <button className="s105-btn" onClick={rest} disabled={busy || pts.length >= NPT}>⏩ Plot the rest</button>
            <button className="s105-btn stop" onClick={join} disabled={!complete || joined}>〰️ Join the points</button>
            <button className="s105-chip" onClick={again} disabled={busy || pts.length === 0}>↻ Start again</button>
            <p className="s105-hint">{pts.length} / {NPT} points plotted</p>
          </div>
        </div>
        {m && (
          <div className="s105-box heard">
            The window holds <b>{m.c}</b> particles. The average is about <b>{Math.round(AVGN)}</b>, so the density here is <b>{m.r.toFixed(2)}</b> times the average density.
          </div>
        )}
        {!joined && <p className="s105-hint">{complete ? "All points are plotted. Join them to see the shape." : "Plot the points. The window moves along the medium."}</p>}
        {joined && (
          <>
            <div className="s105-key">
              <b>The graph:</b> density is on the y-axis and distance on the x-axis. The average density is the dashed line. The curve rises above it at each compression (a crest) and falls below it at each rarefaction (a trough).
            </div>
            <div className="s105-box"><b>Think:</b> at the places where the curve crosses the dashed line, the density of the medium is…</div>
            <div className="s105-opts">
              {opts.map(([tx, good], i) => (
                <button key={i} className={`s105-opt ${pick === i ? (good ? "right" : "wrongpick") : ""}`} onClick={() => choose(i)} disabled={ok && !good}>{tx}</button>
              ))}
            </div>
            {pick !== null && !opts[pick][1] && <div className="s105-box bad">Not quite. The dashed line is the average density. What is the density where the curve touches it?</div>}
          </>
        )}
      </div>
    </>
  );
}

/* ================= slide 3: the wave on the move ================= */
function MoveLab({ play, finish }) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const t = useClock(playing, speed);
  const [watched, setWatched] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pick, setPick] = useState(null);
  const [ok, setOk] = useState(false);
  useEffect(() => { if (t > 3) setWatched(true); }, [t]);
  useEffect(() => { if (ok) finish(2); }, [ok, finish]);

  const toggle = () => {
    play("prime");
    if (playing) setPaused(true);
    setPlaying((p) => !p);
  };
  const opts = [
    ["the middle of a compression", true],
    ["the middle of a rarefaction", false],
    ["one particular air particle", false],
  ];
  const choose = (i) => {
    setPick(i);
    if (opts[i][1]) { play("good"); setOk(true); } else play("bad");
  };
  const ready = watched && paused;

  return (
    <>
      <p>A sound wave keeps moving, so the picture changes with time. Play the wave and watch the graph. Then pause it: the graph you see is the density at that one instant.</p>
      <div className="s105-lab">
        <div className="s105-bench">
          <div className="s105-scene wide">
            <WaveFig t={t} tracer />
          </div>
          <div className="s105-side">
            <button className={`s105-btn ${playing ? "stop" : ""}`} onClick={toggle}>{playing ? "⏸ Pause the wave" : "▶️ Play the wave"}</button>
            <div className="s105-row-c">
              <button className={`s105-chip ${speed === 0.4 ? "on" : ""}`} onClick={() => setSpeed(0.4)}>Slow</button>
              <button className={`s105-chip ${speed === 1 ? "on" : ""}`} onClick={() => setSpeed(1)}>Normal</button>
            </div>
            <p className="s105-hint">Watch the red particle: it only vibrates about its mean position.</p>
          </div>
        </div>
        <div className="s105-legend">
          <span><i style={{ background: "#0369a1" }} />C and crest: compression, density above average</span>
          <span><i style={{ background: "#7c3aed" }} />R and trough: rarefaction, density below average</span>
          <span><i style={{ background: "#ef4444" }} />One particle</span>
        </div>
        <ol className="s105-steps">
          <li className={watched ? "ok" : ""}>Play the wave and watch it for a few seconds.</li>
          <li className={paused ? "ok" : ""}>Pause it at any instant.</li>
        </ol>
        {ready && (
          <>
            <div className="s105-box"><b>Think:</b> as the wave moves, each crest of the graph stays at…</div>
            <div className="s105-opts">
              {opts.map(([tx, good], i) => (
                <button key={i} className={`s105-opt ${pick === i ? (good ? "right" : "wrongpick") : ""}`} onClick={() => choose(i)} disabled={ok && !good}>{tx}</button>
              ))}
            </div>
            {pick !== null && !opts[pick][1] && <div className="s105-box bad">Not quite. Watch the red particle and the crest labels again.</div>}
          </>
        )}
        {ok && (
          <div className="s105-key">
            <b>This shows:</b> the compressions and rarefactions, and so the crests and troughs of the graph, travel along with the wave. The particles themselves only vibrate about their mean positions. A graph of density against distance is a picture of the wave at one instant.
          </div>
        )}
      </div>
    </>
  );
}

/* ================= slide 4: technical terms ================= */
const TERMS = [
  { t: "Average density", d: "The density of the medium when no wave is passing. It is drawn as a horizontal dashed line on the graph.", why: "Compressions lie above this line and rarefactions lie below it." },
  { t: "Crest", d: "The highest point on the density–distance graph, where the density of the medium is a maximum.", why: "It sits at the middle of a compression." },
  { t: "Trough", d: "The lowest point on the density–distance graph, where the density of the medium is a minimum.", why: "It sits at the middle of a rarefaction." },
  { t: "Compression", d: "A region of the medium where the density is higher than the average density.", why: "On the graph it is the stretch of curve above the dashed line, with a crest in the middle." },
  { t: "Rarefaction", d: "A region of the medium where the density is lower than the average density.", why: "On the graph it is the stretch below the dashed line, with a trough in the middle." },
  { t: "Density–distance graph", d: "A graph showing how the density of the medium varies with distance from the source at a given instant.", why: "Distance is on the x-axis and density on the y-axis." },
];

function Terms({ play, finish }) {
  const [idx, setIdx] = useState(0);
  const [ok, setOk] = useState(false);
  const [wrong, setWrong] = useState(null);
  const it = TERMS[idx];
  const pick = (t) => {
    if (ok) return;
    if (t === it.t) { play("good"); setOk(true); setWrong(null); } else { play("bad"); setWrong(t); }
  };
  const next = () => {
    if (idx === TERMS.length - 1) finish(3);
    else { setIdx(idx + 1); setOk(false); setWrong(null); }
  };
  const last = idx === TERMS.length - 1 && ok;
  return (
    <>
      <div className="s105-def">Match each definition to the correct technical term.</div>
      <div className="s105-lab">
        <div className="s105-dots">
          {TERMS.map((_, j) => <span key={j} className={j < idx ? "done" : j === idx ? "now" : ""} />)}
        </div>
        <div className="s105-box s105-termcard"><b>Definition:</b> {it.d}</div>
        <div className="s105-row-c">
          {TERMS.map((x) => (
            <button key={x.t} className={`s105-chip ${ok && x.t === it.t ? "on" : ""} ${wrong === x.t ? "wrongpick" : ""}`} onClick={() => pick(x.t)} disabled={ok && x.t !== it.t}>{x.t}</button>
          ))}
        </div>
        {wrong && <div className="s105-box bad">Not quite. Read the definition again and try another term.</div>}
        {ok && <div className="s105-box heard"><b>{it.t}.</b> {it.why}</div>}
        {ok && <button className="s105-btn" style={{ alignSelf: "center" }} onClick={next}>{last ? "Finish" : "Next term"}</button>}
      </div>
    </>
  );
}

/* ================= main ================= */
export default function Sound105() {
  const [i, setI] = useState(0);
  const [done, setDone] = useState({});
  const play = useCallback((name, ...a) => SFX[name](...a), []);
  const finish = useCallback((k) => setDone((d) => (d[k] ? d : { ...d, [k]: true })), []);
  const unlocked = (n) => { for (let k = 0; k < n; k++) if (!done[k]) return false; return true; };
  const last = TITLES.length - 1;

  const body = [
    <ProbeLab key="0" play={play} finish={finish} />,
    <PlotLab key="1" play={play} finish={finish} />,
    <MoveLab key="2" play={play} finish={finish} />,
    <Terms key="3" play={play} finish={finish} />,
  ][i];

  return (
    <div className="s105-page">
      <div className="s105-head">
        <span className="s105-tag">10.5 Graphical Representation of a Sound Wave</span>
      </div>
      <div className="s105-bars">
        {TITLES.map((t, n) => (
          <button key={t} className={n === i ? "on" : ""} disabled={!unlocked(n)} onClick={() => setI(n)} aria-label={`Go to slide ${n + 1}: ${t}`} />
        ))}
      </div>
      <h1>{TITLES[i]}</h1>
      {body}
      <div className="s105-foot">
        <button className="s105-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{i + 1} / {TITLES.length}</span>
        <button className="s105-btn" disabled={i === last || !done[i]} onClick={() => setI(i + 1)}>Next</button>
      </div>
    </div>
  );
}