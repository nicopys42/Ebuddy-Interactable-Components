import { useCallback, useEffect, useRef, useState } from "react";
import "./10.3 Sound.css";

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
function tone({ f = 440, f2, t = 0.3, g = 0.2, type = "sine", delay = 0, lp }) {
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
  if (lp) {
    const b = c.createBiquadFilter();
    b.type = "lowpass";
    b.frequency.value = lp;
    o.connect(b);
    b.connect(v);
  } else o.connect(v);
  v.connect(c.destination);
  o.start(s);
  o.stop(s + t + 0.05);
}
function noise({ t = 0.12, g = 0.3, lp = 1500, delay = 0 }) {
  const c = ac();
  if (!c) return;
  const n = Math.floor(c.sampleRate * t);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / n);
  const s = c.createBufferSource();
  s.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = lp;
  const v = c.createGain();
  v.gain.value = g;
  s.connect(f);
  f.connect(v);
  v.connect(c.destination);
  s.start(c.currentTime + delay);
}
/* steady tone while the source keeps oscillating; returns a stop function */
function startHum(f = 190) {
  const c = ac();
  if (!c) return () => {};
  const o = c.createOscillator();
  const v = c.createGain();
  o.type = "sine";
  o.frequency.value = f;
  v.gain.setValueAtTime(0.0001, c.currentTime);
  v.gain.exponentialRampToValueAtTime(0.06, c.currentTime + 0.12);
  o.connect(v);
  v.connect(c.destination);
  o.start();
  return () => {
    const e = c.currentTime;
    v.gain.cancelScheduledValues(e);
    v.gain.setValueAtTime(Math.max(v.gain.value, 0.0002), e);
    v.gain.exponentialRampToValueAtTime(0.0001, e + 0.15);
    o.stop(e + 0.2);
  };
}
const SFX = {
  prime: () => { ac(); },
  twang: () => {
    tone({ f: 420, f2: 300, t: 0.55, g: 0.12, type: "triangle" });
    tone({ f: 840, f2: 610, t: 0.4, g: 0.05, type: "triangle" });
  },
  puff: () => noise({ t: 0.22, g: 0.22, lp: 1100 }),
  suck: () => noise({ t: 0.22, g: 0.14, lp: 450 }),
  thump: () => tone({ f: 130, f2: 70, t: 0.35, g: 0.3, lp: 500 }),
  hum: (f) => startHum(f),
  silence: () => {},
};

/* ================= wave model ================= */
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
const R_RISE = 0.25; // quick push or pull
const R_FALL = 1.6;  // slow return of the piston

/*
  One source (hand or piston) moves at the left end.
  A particle at distance x copies the source motion delayed by x / v.
  So the disturbance travels, while each particle only shuffles about its rest position.
*/
function useSource(T, settle) {
  const [now, setNow] = useState(0);
  const [mode, setMode] = useState("idle"); // idle | cont
  const [live, setLive] = useState(false);
  const clock = useRef(0);
  const last = useRef(0);
  const raf = useRef(0);
  const running = useRef(false);
  const endAt = useRef(0);
  const src = useRef({ type: "none", t0: 0, t1: 0 });

  const loop = useCallback((p) => {
    const dt = last.current ? Math.min((p - last.current) / 1000, 0.05) : 0;
    last.current = p;
    clock.current += dt;
    setNow(clock.current);
    if (clock.current >= endAt.current) {
      running.current = false;
      last.current = 0;
      setLive(false);
      return;
    }
    raf.current = requestAnimationFrame(loop);
  }, []);

  const start = useCallback((type) => {
    const t0 = clock.current;
    const dur = type === "cont" ? Infinity : type === "pulse" ? T : R_RISE + R_FALL;
    src.current = { type, t0, t1: t0 + dur };
    endAt.current = t0 + dur + settle;
    setMode(type === "cont" ? "cont" : "idle");
    setLive(true);
    if (!running.current) {
      running.current = true;
      last.current = 0;
      raf.current = requestAnimationFrame(loop);
    }
  }, [T, settle, loop]);

  const stop = useCallback(() => {
    const s = src.current;
    if (s.type !== "cont" || s.t1 !== Infinity) return;
    const n = Math.max(1, Math.ceil((clock.current - s.t0) / T));
    s.t1 = s.t0 + n * T; // finish the current cycle smoothly
    endAt.current = s.t1 + settle;
    setMode("idle");
  }, [T, settle]);

  const disp = useCallback((time) => {
    const s = src.current;
    const tau = time - s.t0;
    if (s.type === "none" || tau < 0 || time >= s.t1) return 0;
    if (s.type === "cont" || s.type === "pulse") return Math.sin((2 * Math.PI * tau) / T);
    const p = tau < R_RISE ? ss(tau / R_RISE) : 1 - ss((tau - R_RISE) / R_FALL);
    return s.type === "push" ? p : -p;
  }, [T]);
    const events = useCallback((time) => {
    const s = src.current;
    if (s.type === "none") return [];
    const ev = [];
    if (s.type === "push" || s.type === "pull") {
      const first = s.type === "push" ? "C" : "R";
      const second = s.type === "push" ? "R" : "C";
      ev.push({ id: "a", kind: first, tb: s.t0 + R_RISE / 2, a: 1 });
      ev.push({ id: "b", kind: second, tb: s.t0 + R_RISE + R_FALL / 2, a: 0.55 });
    } else {
      const k0 = Math.max(0, Math.floor(((time - s.t0 - 8) * 2) / T));
      for (let k = k0; ; k++) {
        const tb = s.t0 + (k * T) / 2;
        if (tb > time || tb >= s.t1) break;
        ev.push({ id: k, kind: k % 2 === 0 ? "C" : "R", tb, a: 1 });
      }
    }
    return ev.filter((e) => e.tb <= time);
  }, [T]);
  const t0 = useCallback(() => src.current.t0, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return { now, mode, live, start, stop, disp, t0, events };
}

/* C and R markers: born at the source, then travel at the wave speed.
   No per-frame detection, so nothing can flicker. */
function Markers({ api, x0, v, end, y }) {
  const half = 20;
  return api.events(api.now).map((e) => {
    const d = v * (api.now - e.tb);
    const x = x0 + d;
    const a = e.a * ss(d / 30) * ss((end - x) / 40);
    if (a < 0.02) return null;
    const col = e.kind === "C" ? "#0369a1" : "#7c3aed";
    return (
      <g key={e.id} opacity={a}>
        <line x1={x - half} x2={x + half} y1={y + 7} y2={y + 7} stroke={col} strokeWidth="3" strokeLinecap="round" />
        <text x={x} y={y} textAnchor="middle" fontSize="15" fontWeight="800" fill={col}>{e.kind}</text>
      </g>
    );
  });
}

const Meter = ({ label, pct }) => (
  <div className="s103-meter">
    <label>{label}</label>
    <div><span style={{ width: `${clamp(pct, 0, 100)}%`, background: "#22c55e" }} /></div>
  </div>
);

const TITLES = [
  "Activity 10.5: Let us observe",
  "Sound waves in an air tube",
  "Longitudinal waves",
  "Mechanical waves",
  "Technical terms",
];

/* ================= slide 1: slinky (Activity 10.5, Fig 10.8) ================= */
const SN = 56;   // coils
const SD = 9;    // spacing between coils
const SX = 70;   // first coil x
const SV = 110;  // wave speed (px/s)
const SA = 11;   // source amplitude (px)
const MARK = 22; // coil with the marker

function Slinky({ play, finish }) {
  const api = useSource(1.1, 4.8);
  const { now, disp, mode, live } = api;
  const [sent, setSent] = useState(false);
  const [contOk, setContOk] = useState(false);
  const [pick, setPick] = useState(null);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (mode !== "cont") return undefined;
    const id = setInterval(() => play("twang"), 550);
    const t = setTimeout(() => setContOk(true), 3000);
    return () => { clearInterval(id); clearTimeout(t); };
  }, [mode, play]);
  useEffect(() => { if (solved) finish(0); }, [solved, finish]);

  const pulse = () => { play("twang"); setSent(true); api.start("pulse"); };
  const toggle = () => {
    if (mode === "cont") api.stop();
    else { play("twang"); api.start("cont"); }
  };

  const endX = SX + (SN - 1) * SD;
  const xs = Array.from({ length: SN }, (_, i) => {
    const x0 = SX + i * SD;
    return x0 + SA * disp(now - (i * SD) / SV) * clamp((endX - x0) / 40, 0, 1);
  });
  const u0 = SA * disp(now);
  const markRest = SX + MARK * SD;
  const markOff = xs[MARK] - markRest;
  const opts = [
    ["The mark travels along the slinky with the disturbance.", false],
    ["The mark moves back and forth about its rest position, parallel to the direction of the disturbance.", true],
    ["The mark moves up and down across the slinky.", false],
  ];
  const choose = (n) => { setPick(n); if (opts[n][1]) setSolved(true); };

  return (
    <>
      <p>Sound needs a medium to propagate. In general, sound spreads in many directions from a source, but for simplicity we will treat it as moving in one direction. A slinky is a good analogy for the medium through which sound travels.</p>
      <div className="s103-lab">
        <ol className="s103-steps">
          <li>The slinky is laid out and held fixed at the friend's end. A red mark is made on one turn.</li>
          <li>Give the slinky one sharp push and pull. Watch the disturbance.</li>
          <li>Keep pushing and pulling in quick succession. Watch the red mark.</li>
        </ol>
        <div className="s103-bench">
          <div className="s103-scene">
            <svg className="s103-svg" viewBox="0 0 640 200" role="img" aria-label="A slinky held fixed at the right end. A hand at the left pushes and pulls it so that regions of closer and more spread out turns travel along it.">
              <defs>
                <marker id="s103-ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0 0 L8 4 L0 8 z" fill="#475569" />
                </marker>
              </defs>
              <Markers api={api} x0={SX} v={SV} end={endX} y={40} />
              <line x1={markRest} x2={markRest} y1="56" y2="150" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4 3" />
              {xs.map((x, i) => (
                <ellipse key={i} cx={x} cy="103" rx="3.4" ry="30" fill="none"
                  stroke={i === MARK ? "#ef4444" : "#64748b"} strokeWidth={i === MARK ? 4 : 2.2} />
              ))}
              <g transform={`translate(${u0} 0)`}>
                <rect x="30" y="80" width="30" height="46" rx="12" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
                <text x="45" y="148" textAnchor="middle" className="s103-lbl">Your hand</text>
              </g>
              <rect x={endX + 14} y="80" width="30" height="46" rx="12" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" />
              <text x={endX + 29} y="148" textAnchor="middle" className="s103-lbl">Friend (fixed)</text>
              <text x={markRest} y="168" textAnchor="middle" className="s103-lbl" fill="#ef4444">mark: rest position</text>
              <line x1="250" x2="350" y1="186" y2="186" stroke="#475569" strokeWidth="2.5" markerEnd="url(#s103-ar)" />
              <text x="360" y="190" className="s103-lbl">Direction of disturbance</text>
            </svg>
          </div>
          <div className="s103-side">
            <button className="s103-btn" onClick={pulse} disabled={live}>👋 Push and pull once</button>
            <button className={`s103-btn ${mode === "cont" ? "stop" : ""}`} onClick={toggle} disabled={live && mode !== "cont"}>
              {mode === "cont" ? "⏹ Stop" : "〰️ Keep pushing and pulling"}
            </button>
            <Meter label="Red mark's distance from rest" pct={(Math.abs(markOff) / SA) * 100} />
            <p className="s103-hint">{Math.abs(markOff) < 0.6 ? "At rest" : markOff > 0 ? "Mark is displaced →" : "Mark is displaced ←"}</p>
          </div>
        </div>
        <div className="s103-legend">
          <span><i style={{ background: "#0369a1" }} />C: turns closer together</span>
          <span><i style={{ background: "#7c3aed" }} />R: turns more spread out</span>
          <span><i style={{ background: "#ef4444" }} />Marked turn</span>
        </div>
        {!(sent && contOk) && <p className="s103-hint">Send one push and pull, then keep pushing and pulling for a few seconds to continue.</p>}
        {sent && contOk && (
          <>
            <div className="s103-box"><b>Think:</b> a series of disturbances moves along the slinky. What does the red mark do?</div>
            <div className="s103-opts">
              {opts.map(([t, ok], n) => (
                <button key={n} className={`s103-opt ${pick === n ? (ok ? "right" : "wrongpick") : ""}`} onClick={() => choose(n)} disabled={solved && !ok}>{t}</button>
              ))}
            </div>
            {pick !== null && !opts[pick][1] && <div className="s103-box bad">Not quite. Watch the red mark again while the wave passes.</div>}
            {solved && (
              <div className="s103-key">
                <b>This shows:</b> the disturbance travels along the slinky, but each turn only oscillates about its own rest position, parallel to the direction of the disturbance. The same happens to the particles of a medium when sound passes through it.
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

/* ================= particle tube (used in slides 2, 3 and 4) ================= */
const TX = 70;
const TS = 11;
const COLS = 48;
const TV = 120;
const TA = 10;

function Tube({ api, rows = 5, empty = false, graph = false, tracer = false, front = false, tint = "#f0f9ff" }) {
  const { now, disp } = api;
  const RS = 16;
  const top = 54;
  const h = (rows - 1) * RS;
  const cy = top + h / 2;
  const endX = TX + (COLS - 1) * TS;
  const x0s = Array.from({ length: COLS }, (_, c) => TX + c * TS);
  const xs = x0s.map((x0, c) => x0 + TA * disp(now - (c * TS) / TV) * clamp((endX - x0) / 40, 0, 1));
  const dx = TA * disp(now);
  const gh = 56;
  const gTop = top + h + 76;
  const H = graph ? gTop + gh + 22 : top + h + 64;
  const tc = 24;
  const fx = TX + TV * (now - api.t0());

  let dens = "";
  if (graph && !empty) {
    const pts = [];
    for (let i = 0; i < COLS - 1; i++) {
      const d = clamp(TS / Math.max(0.5, xs[i + 1] - xs[i]), 0, 2.6);
      pts.push(`${(xs[i] + xs[i + 1]) / 2},${gTop + gh - (d / 2.6) * gh}`);
    }
    dens = pts.join(" ");
  }

  return (
    <svg className="s103-svg" viewBox={`0 0 640 ${H}`} role="img" aria-label="Air particles in a tube with a piston at the left end">
      <defs>
        <marker id="s103-ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill="#475569" />
        </marker>
      </defs>
      <rect x={TX - 6} y={top - 12} width={(COLS - 1) * TS + 12} height={h + 24} rx="6" fill={tint} stroke="#94a3b8" strokeWidth="2" />
      {empty && <text x={(TX + endX) / 2} y={cy + 4} textAnchor="middle" fontSize="14" fontWeight="700" fill="#94a3b8">vacuum: no particles</text>}
      {!empty && <Markers api={api} x0={TX} v={TV} end={endX} y={top - 24} />}
      {!empty && Array.from({ length: rows }, (_, r) =>
        xs.map((x, c) => (
          <circle key={`${r}-${c}`} cx={x} cy={top + r * RS + (((c * 7 + r * 3) % 3) - 1)} r="2.6" fill="#0369a1" opacity=".85" />
        ))
      )}
      {tracer && !empty && (
        <g>
          <line x1={x0s[tc]} x2={x0s[tc]} y1={top - 12} y2={top + h + 12} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4 3" />
          <rect x={x0s[tc] - TA} y={cy - 1.5} width={TA * 2} height="3" fill="#ef4444" opacity=".35" />
          <circle cx={xs[tc]} cy={cy} r="5" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
          <text x={x0s[tc]} y={top + h + 30} textAnchor="middle" className="s103-lbl" fill="#ef4444">mean position</text>
        </g>
      )}
      {front && !empty && api.mode === "cont" && fx > TX && fx < endX && (
        <rect x={fx - 6} y={top - 12} width="12" height={h + 24} fill="#38bdf8" opacity=".28" />
      )}
      <g transform={`translate(${dx} 0)`}>
        <line x1={TX - 56} x2={TX - 14} y1={cy} y2={cy} stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
        <rect x={TX - 66} y={cy - 16} width="10" height="32" rx="4" fill="#0f172a" />
        <rect x={TX - 16} y={top - 12} width="10" height={h + 24} rx="3" fill="#475569" />
      </g>
      <text x={TX - 30} y={top + h + 30} textAnchor="middle" className="s103-lbl">Piston</text>
      <line x1={TX + 200} x2={TX + 310} y1={top + h + 50} y2={top + h + 50} stroke="#475569" strokeWidth="2.5" markerEnd="url(#s103-ar)" />
      <text x={TX + 320} y={top + h + 54} className="s103-lbl">Direction of wave propagation</text>
      {graph && !empty && (
        <g>
          <rect x={TX - 6} y={gTop} width={(COLS - 1) * TS + 12} height={gh} fill="#f8fafc" stroke="#cbd5e1" />
          <line x1={TX - 6} x2={endX + 6} y1={gTop + gh - (1 / 2.6) * gh} y2={gTop + gh - (1 / 2.6) * gh} stroke="#16a34a" strokeWidth="1.5" strokeDasharray="5 4" />
          <polyline points={dens} fill="none" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
          <text x={TX - 12} y={gTop + 14} textAnchor="end" className="s103-lbl">Density</text>
          <text x={TX - 12} y={gTop + gh - (1 / 2.6) * gh + 4} textAnchor="end" className="s103-lbl" fill="#16a34a">average</text>
        </g>
      )}
    </svg>
  );
}

/* ================= slide 2: piston and tube (Fig 10.9) ================= */
const STAGE = {
  a: ["(a) Piston not oscillating: the average density is the same along the whole tube.",
      "The piston is not moving, so the air in the tube has a uniform density. This is the average density."],
  b: ["(b) Forward motion of the piston produces a compression, a region with higher density.",
      "The piston moves forward and pushes the nearby air particles forward. They are squeezed into a small region, so the density there is higher than the average density. This region is a compression (C)."],
  c: ["(c) Backward motion of the piston produces a rarefaction, a region with lower density.",
      "The piston moves backward. The nearby air particles spread out into the space it leaves, so the density there is lower than the average density. This region is a rarefaction (R)."],
  d: ["(d) An oscillating piston produces alternate compressions and rarefactions.",
      "As the piston oscillates forward and backward, compressions and rarefactions are produced alternately. They travel away from the source as a sound wave."],
};

function PistonLab({ play, finish }) {
  const api = useSource(1.1, 4.6);
  const { mode, live } = api;
  const [stage, setStage] = useState("a");
  const [seen, setSeen] = useState({ push: false, pull: false, osc: false });

  useEffect(() => {
    if (mode !== "cont") return undefined;
    const stopHum = play("hum", 190);
    const t = setTimeout(() => setSeen((s) => ({ ...s, osc: true })), 3000);
    return () => { clearTimeout(t); if (stopHum) stopHum(); };
  }, [mode, play]);
  useEffect(() => { if (seen.push && seen.pull && seen.osc) finish(1); }, [seen, finish]);

  const push = () => { play("puff"); setSeen((s) => ({ ...s, push: true })); setStage("b"); api.start("push"); };
  const pull = () => { play("suck"); setSeen((s) => ({ ...s, pull: true })); setStage("c"); api.start("pull"); };
  const osc = () => {
    if (mode === "cont") api.stop();
    else { play("prime"); setStage("d"); api.start("cont"); }
  };
  const all = seen.push && seen.pull && seen.osc;

  return (
    <>
      <p>Let us use an oscillating piston as a simple, idealised source of sound, with a tube of air in front of it. Use the piston and watch how the air density changes.</p>
      <div className="s103-lab">
        <div className="s103-bench">
          <div className="s103-scene wide">
            <Tube api={api} rows={5} graph tracer />
          </div>
          <div className="s103-side">
            <button className="s103-btn" onClick={push} disabled={live}>➡️ Push piston forward</button>
            <button className="s103-btn" onClick={pull} disabled={live}>⬅️ Pull piston back</button>
            <button className={`s103-btn ${mode === "cont" ? "stop" : ""}`} onClick={osc} disabled={live && mode !== "cont"}>
              {mode === "cont" ? "⏹ Stop" : "↔️ Oscillate piston"}
            </button>
          </div>
        </div>
        <p className="s103-caption">{STAGE[stage][0]}</p>
        <div className="s103-legend">
          <span><i style={{ background: "#0369a1" }} />C: compression</span>
          <span><i style={{ background: "#7c3aed" }} />R: rarefaction</span>
          <span><i style={{ background: "#ef4444" }} />One particle, always near its mean position</span>
        </div>
        <div className="s103-box heard" key={stage}>{STAGE[stage][1]}</div>
        <div className="s103-note"><b>Note:</b> the particles of the medium do not travel with the wave. They vibrate about their mean positions.</div>
        {!all && <p className="s103-hint">Try a push, a pull, and oscillate the piston for a few seconds to continue.</p>}
        {all && (
          <div className="s103-key">
            <b>Sound wave:</b> a series of compressions and rarefactions propagating through a medium, without the actual flow of the particles of the medium. The direction in which the wave travels is the <b>direction of propagation</b>.
          </div>
        )}
      </div>
    </>
  );
}

/* ================= slide 3: longitudinal waves (Fig 10.12) ================= */
function LongLab({ play, finish }) {
  const api = useSource(1.1, 4.6);
  const { mode, live } = api;
  const [ran, setRan] = useState(false);
  const [pick, setPick] = useState(null);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (mode !== "cont") return undefined;
    const stopHum = play("hum", 190);
    const t = setTimeout(() => setRan(true), 3000);
    return () => { clearTimeout(t); if (stopHum) stopHum(); };
  }, [mode, play]);
  useEffect(() => { if (ran && ok) finish(2); }, [ran, ok, finish]);

  const toggle = () => {
    if (mode === "cont") api.stop();
    else { play("prime"); api.start("cont"); }
  };
  const opts = [["parallel to", true], ["perpendicular to", false], ["at no fixed angle to", false]];
  const choose = (n) => { setPick(n); if (opts[n][1]) setOk(true); };

  return (
    <>
      <p>Look again at the red particle and the blue band. The disturbance moves along the tube, but does the particle move with it?</p>
      <div className="s103-lab">
        <div className="s103-bench">
          <div className="s103-scene wide">
            <Tube api={api} rows={6} graph tracer front />
          </div>
          <div className="s103-side">
            <button className={`s103-btn ${mode === "cont" ? "stop" : ""}`} onClick={toggle} disabled={live && mode !== "cont"}>
              {mode === "cont" ? "⏹ Stop the wave" : "▶️ Start the wave"}
            </button>
            <p className="s103-hint">Fig 10.12: a longitudinal wave</p>
          </div>
        </div>
        <div className="s103-legend">
          <span><i style={{ background: "#ef4444" }} />Particle: vibrates back and forth about its mean position</span>
          <span><i style={{ background: "#38bdf8" }} />Blue band: one compression, which travels with the wave</span>
        </div>
        {!ran && <p className="s103-hint">Start the wave and watch for a few seconds to continue.</p>}
        {ran && (
          <>
            <div className="s103-box">
              <b>Complete the sentence:</b> the particles of the medium vibrate ______ the direction of propagation of the wave.
            </div>
            <div className="s103-row-c">
              {opts.map(([t, good], n) => (
                <button key={t} className={`s103-chip ${pick === n && good ? "on" : ""} ${pick === n && !good ? "wrongpick" : ""}`} onClick={() => choose(n)} disabled={ok && !good}>{t}</button>
              ))}
            </div>
            {pick !== null && !opts[pick][1] && <div className="s103-box bad">Not quite. The red particle moves along the same line that the wave travels on.</div>}
          </>
        )}
        {ok && (
          <div className="s103-key">
            <b>Longitudinal waves:</b> waves in which the particles of the medium vibrate parallel to the direction of propagation of the disturbance. Sound waves are longitudinal waves.
          </div>
        )}
      </div>
    </>
  );
}

/* ================= slide 4: mechanical waves ================= */
const MEDIA = [
  { n: "Air", e: "💨", kind: "a gas", rows: 3, tint: "#f0f9ff" },
  { n: "Water", e: "💧", kind: "a liquid", rows: 5, tint: "#dbeafe" },
  { n: "Steel", e: "🔩", kind: "a solid", rows: 5, tint: "#e2e8f0" },
  { n: "Vacuum", e: "🌌", kind: "no medium", rows: 3, tint: "#1e293b" },
];

function MechLab({ play, finish }) {
  const api = useSource(0.9, 4.6);
  const { live } = api;
  const [mi, setMi] = useState(0);
  const [shown, setShown] = useState(null);
  const [tried, setTried] = useState({ matter: false, vac: false });
  const m = MEDIA[mi];
  const vac = m.n === "Vacuum";

  useEffect(() => { if (tried.matter && tried.vac) finish(3); }, [tried, finish]);

  const send = () => {
    play(vac ? "silence" : "thump");
    setShown(mi);
    setTried((t) => (vac ? { ...t, vac: true } : { ...t, matter: true }));
    api.start("pulse");
  };
  const s = shown === null ? null : MEDIA[shown];
  const both = tried.matter && tried.vac;

  return (
    <>
      <p>If there is no medium (no particles), is the propagation of sound possible? Choose a medium, move the piston and find out.</p>
      <div className="s103-lab">
        <div className="s103-row-c">
          {MEDIA.map((x, n) => (
            <button key={x.n} className={`s103-chip ${n === mi ? "on" : ""}`} onClick={() => setMi(n)} disabled={live}>{x.e} {x.n}</button>
          ))}
        </div>
        <div className="s103-bench">
          <div className="s103-scene wide">
            <Tube api={api} rows={m.rows} empty={vac} tint={m.tint} />
          </div>
          <div className="s103-side">
            <button className="s103-btn" onClick={send} disabled={live}>🔊 Move the piston</button>
          </div>
        </div>
        <div className="s103-lights">
          <span className={`snd ${tried.matter ? "on" : ""}`}>With a medium: wave propagates</span>
          <span className={`no ${tried.vac ? "on" : ""}`}>Vacuum: no wave</span>
        </div>
        {s && !live && s.n === "Vacuum" && <div className="s103-box bad" key={`v${shown}`}>The piston moves, but there are no particles to compress or spread out. Nothing carries the disturbance, so sound cannot propagate in a vacuum.</div>}
        {s && !live && s.n !== "Vacuum" && <div className="s103-box heard" key={`m${shown}`}>A wave of compressions and rarefactions travelled through the {s.n.toLowerCase()}, which is {s.kind}.</div>}
        {!both && <p className="s103-hint">Try a medium and the vacuum to continue.</p>}
        {both && (
          <div className="s103-key">
            <b>Mechanical waves:</b> waves that need a material medium to propagate. Sound waves are a type of mechanical wave, so they cannot propagate through a vacuum.
          </div>
        )}
      </div>
    </>
  );
}

/* ================= slide 5: technical terms ================= */
const TERMS = [
  { t: "Average density", d: "The uniform density of the medium when nothing is disturbing it, for example air in a tube with the piston at rest.", why: "Compressions are above this value and rarefactions are below it." },
  { t: "Compression", d: "A region of the medium where the particles are crowded close together, so the density is higher than the average density.", why: "The piston moving forward squeezes the particles into a small region. It is marked C." },
  { t: "Rarefaction", d: "A region of the medium where the particles are spread farther apart, so the density is lower than the average density.", why: "The piston moving backward leaves a space that the particles spread into. It is marked R." },
  { t: "Sound wave", d: "A disturbance made of a series of compressions and rarefactions that propagates through a medium without the particles flowing along with it.", why: "The disturbance travels, but each particle only vibrates about its mean position." },
  { t: "Direction of propagation", d: "The direction in which the wave travels away from the source.", why: "In a sound wave the particles vibrate along this same line." },
  { t: "Longitudinal wave", d: "A wave in which the particles of the medium vibrate parallel to the direction of propagation.", why: "Sound waves in air are longitudinal waves." },
  { t: "Mechanical wave", d: "A wave that requires a material medium for its propagation.", why: "Sound is a mechanical wave, so it cannot travel through a vacuum." },
];

function Terms({ finish }) {
  const [idx, setIdx] = useState(0);
  const [ok, setOk] = useState(false);
  const [wrong, setWrong] = useState(null);
  const it = TERMS[idx];
  const pick = (t) => {
    if (ok) return;
    if (t === it.t) { setOk(true); setWrong(null); } else setWrong(t);
  };
  const next = () => {
    if (idx === TERMS.length - 1) finish(4);
    else { setIdx(idx + 1); setOk(false); setWrong(null); }
  };
  const last = idx === TERMS.length - 1 && ok;
  return (
    <>
      <div className="s103-def">Match each definition to the correct technical term.</div>
      <div className="s103-lab">
        <div className="s103-dots">
          {TERMS.map((_, j) => <span key={j} className={j < idx ? "done" : j === idx ? "now" : ""} />)}
        </div>
        <div className="s103-box s103-termcard"><b>Definition:</b> {it.d}</div>
        <div className="s103-row-c">
          {TERMS.map((x) => (
            <button key={x.t} className={`s103-chip ${ok && x.t === it.t ? "on" : ""} ${wrong === x.t ? "wrongpick" : ""}`} onClick={() => pick(x.t)} disabled={ok && x.t !== it.t}>{x.t}</button>
          ))}
        </div>
        {wrong && <div className="s103-box bad">Not quite. Read the definition again and try another term.</div>}
        {ok && <div className="s103-box heard"><b>{it.t}.</b> {it.why}</div>}
        {ok && <button className="s103-btn" style={{ alignSelf: "center" }} onClick={next}>{last ? "Finish" : "Next term"}</button>}
      </div>
    </>
  );
}

/* ================= main ================= */
export default function Sound103() {
  const [i, setI] = useState(0);
  const [done, setDone] = useState({});
  const play = useCallback((name, ...a) => SFX[name](...a), []);
  const finish = useCallback((k) => setDone((d) => (d[k] ? d : { ...d, [k]: true })), []);
  const unlocked = (n) => { for (let k = 0; k < n; k++) if (!done[k]) return false; return true; };
  const last = TITLES.length - 1;

  const body = [
    <Slinky key="0" play={play} finish={finish} />,
    <PistonLab key="1" play={play} finish={finish} />,
    <LongLab key="2" play={play} finish={finish} />,
    <MechLab key="3" play={play} finish={finish} />,
    <Terms key="4" finish={finish} />,
  ][i];

  return (
    <div className="s103-page">
      <div className="s103-head">
        <span className="s103-tag">10.3 Sound Waves</span>
      </div>
      <div className="s103-bars">
        {TITLES.map((t, n) => (
          <button key={t} className={n === i ? "on" : ""} disabled={!unlocked(n)} onClick={() => setI(n)} aria-label={`Go to slide ${n + 1}: ${t}`} />
        ))}
      </div>
      <h1>{TITLES[i]}</h1>
      {body}
      <div className="s103-foot">
        <button className="s103-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{i + 1} / {TITLES.length}</span>
        <button className="s103-btn" disabled={i === last || !done[i]} onClick={() => setI(i + 1)}>Next</button>
      </div>
    </div>
  );
}