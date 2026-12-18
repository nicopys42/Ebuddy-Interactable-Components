import { useCallback, useEffect, useRef, useState } from "react";
import "./10.4 Sound.css";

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
function noise({ t = 0.12, g = 0.3, lp = 1500, hp = 0, delay = 0 }) {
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
  if (hp) {
    const h = c.createBiquadFilter();
    h.type = "highpass";
    h.frequency.value = hp;
    s.connect(h);
    h.connect(f);
  } else s.connect(f);
  f.connect(v);
  v.connect(c.destination);
  s.start(c.currentTime + delay);
}
/* steady tone while the speaker is on; returns a stop function */
function startHum(f = 220, g = 0.08) {
  const c = ac();
  if (!c) return () => {};
  const o = c.createOscillator();
  const o2 = c.createOscillator();
  const v = c.createGain();
  const v2 = c.createGain();
  o.type = "sine";
  o.frequency.value = f;
  o2.type = "sine";
  o2.frequency.value = f * 2;
  v2.gain.value = 0.3;
  v.gain.setValueAtTime(0.0001, c.currentTime);
  v.gain.exponentialRampToValueAtTime(g, c.currentTime + 0.15);
  o.connect(v);
  o2.connect(v2);
  v2.connect(v);
  v.connect(c.destination);
  o.start();
  o2.start();
  return () => {
    const e = c.currentTime;
    v.gain.cancelScheduledValues(e);
    v.gain.setValueAtTime(Math.max(v.gain.value, 0.0002), e);
    v.gain.exponentialRampToValueAtTime(0.0001, e + 0.2);
    o.stop(e + 0.25);
    o2.stop(e + 0.25);
  };
}
const SFX = {
  prime: () => { ac(); },
  snap: () => {
    tone({ f: 900, f2: 180, t: 0.09, g: 0.12, type: "triangle" });
    noise({ t: 0.05, g: 0.1, lp: 3000 });
  },
  pour: () => {
    for (let k = 0; k < 16; k++) noise({ t: 0.035, g: 0.05, lp: 7000, hp: 2500, delay: k * 0.04 + Math.random() * 0.03 });
  },
  clang: (v = 1) => {
    [[520, 0.16, 1.6], [1190, 0.1, 1.2], [1870, 0.07, 0.9], [2540, 0.05, 0.7], [3320, 0.035, 0.5]]
      .forEach(([f, g, t]) => tone({ f, t, g: g * v }));
    noise({ t: 0.04, g: 0.22 * v, lp: 6000 });
  },
  thump: (v = 1) => {
    tone({ f: 170, f2: 60, t: 0.45, g: 0.38 * v, lp: 700 });
    noise({ t: 0.06, g: 0.2 * v, lp: 900 });
  },
  clap: (v = 1) => {
    noise({ t: 0.07, g: 0.7 * v, lp: 5000 });
    noise({ t: 0.09, g: 0.5 * v, lp: 3500, delay: 0.015 });
  },
  hum: (v = 0.6) => startHum(220, 0.03 + 0.1 * v),
  good: () => {
    tone({ f: 660, t: 0.14, g: 0.08 });
    tone({ f: 880, t: 0.22, g: 0.08, delay: 0.1 });
  },
  bad: () => tone({ f: 220, f2: 160, t: 0.25, g: 0.08, type: "triangle" }),
};

/* ================= constants ================= */
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
};

const GY = 150;                  // rest line of the stretched sheet
const GROUND = 222;              // table top
const BX = 455;                  // bowl centre x
const BR = 90;                   // radius of the sheet
const V = 300;                   // speed of sound in the picture (px/s)
const OMEGA = 2 * Math.PI * 6;   // vibration, slowed down so we can see it
const GRAV = 1500;               // gravity for the grains (px/s^2)
const AMPS = [1.6, 2.6, 4, 6, 8]; // sheet amplitude for volume 1..5 (px)
const NG = 80;                   // number of grains
const CD = 0.36;                 // length of the air pulse (s)
const CT = 0.24;                 // period inside the air pulse (s)

const DIST = {
  near: { sx: 225, f: 1 },
  far: { sx: 120, f: 0.5 },
  chain: { sx: 120, f: 1 },
};
const SRC = {
  plate: { name: "Metal plate", tau: 1.0, k: 1, delay: 0.16, fronts: [[0, 1], [0.13, 0.65], [0.26, 0.4]], audio: "clang" },
  drum: { name: "Drum", tau: 0.55, k: 0.9, delay: 0.16, fronts: [[0, 1], [0.1, 0.5]], audio: "thump" },
  clap: { name: "Clap", tau: 0.2, k: 0.85, delay: 0.14, fronts: [[0, 1]], audio: "clap" },
  speaker: { name: "Speaker", k: 1, delay: 0 },
};
const GRAINS = {
  rice: { name: "Rice", r: 2.6, e: 0.5, fill: "#fef9c3", stroke: "#a8a29e", long: true },
  salt: { name: "Salt", r: 2.1, e: 0.58, fill: "#ffffff", stroke: "#64748b" },
  semolina: { name: "Semolina", r: 1.7, e: 0.42, fill: "#facc15", stroke: "#b45309" },
};
const SW = {
  plate: { px: -98, py: 96, cx: -19, cy: 150 },
  drum: { px: -98, py: 104, cx: -21, cy: 160 },
};
const VOLNAME = ["very soft", "soft", "medium", "loud", "very loud"];

/* ================= the bench simulation ================= */
/*
  The sound front leaves the source at speed V. When it reaches the sheet
  it starts the sheet vibrating (a smooth, decaying sine, slowed down).
  Every grain is a small ball under gravity that bounces off the moving sheet,
  so the jumps come from real collisions, not from a canned animation.
*/
function envOf(d, t) {
  const tau = t - d.ta;
  if (tau < 0) return 0;
  if (d.kind === "burst") return d.amp * ss(tau / 0.04) * Math.exp(-tau / d.tau);
  const on = (u) => d.amp * ss(u / 0.3);
  if (d.te == null || t <= d.te) return on(tau);
  return on(d.te - d.ta) * Math.exp(-(t - d.te) / 0.3);
}
const zOf = (d, t) => envOf(d, t) * Math.sin(OMEGA * (t - d.ta));

function makeGrains(kind, falling) {
  const G = GRAINS[kind];
  const span = BR - 10;
  const out = [];
  for (let i = 0; i < NG; i++) {
    out.push({
      x: -span + ((i + Math.random() * 0.8) / NG) * 2 * span,
      h: falling ? 25 + Math.random() * 120 : 0,
      vy: 0, vx: 0, e: G.e, r: G.r, a: Math.random() * 180, kind,
    });
  }
  return out;
}

function newState() {
  return {
    clock: 0, last: 0, raf: 0, running: false, idleT: 0, busy: false,
    stretchT0: null, stretch: 0,
    drives: [], fronts: [], grains: [],
    z0: 0, zv: 0, env: 0, cur: 0, peak: 0, disp: 0,
    hit: { src: "plate", kind: "burst", tb: -99, on: false, te: 0, k: 1, vol: 3, reach: 0 },
    nextFront: 0, toneD: null,
  };
}

function step(s, dt) {
  s.clock += dt;
  const t = s.clock;
  if (s.stretchT0 !== null) s.stretch = clamp((t - s.stretchT0) / 0.9, 0, 1);
  const tight = s.stretch >= 1;
  const hi = s.hit;

  /* a speaker keeps sending fronts while it is on */
  if (hi.kind === "tone" && hi.on && t >= s.nextFront) {
    s.fronts.push({ tb: t, amp: (hi.vol / 5) * 0.8 + 0.2, reach: hi.reach });
    s.nextFront = t + 0.22;
  }

  /* sheet motion */
  let z = 0, env = 0;
  if (tight) for (const d of s.drives) { z += zOf(d, t); env += envOf(d, t); }
  const zPrev = s.z0;
  const zv = dt > 0 ? (z - zPrev) / dt : 0;
  s.z0 = z; s.zv = zv; s.env = env;

  /* grains */
  const n = 2;
  const h = dt / n;
  for (let j = 1; j <= n; j++) {
    const zz = zPrev + (z - zPrev) * (j / n);
    for (const g of s.grains) {
      const shape = 1 - (g.x / BR) * (g.x / BR);
      const surf = zz * shape;
      const sv = zv * shape;
      g.vy -= GRAV * h;
      g.h += g.vy * h;
      let onSheet = false;
      if (g.h <= surf) {
        const rel = g.vy - sv;
        g.h = surf;
        if (rel < 0) {
          if (-rel < 20) { g.vy = sv; onSheet = true; }
          else {
            g.vy = sv - rel * g.e;
            g.vx += (Math.random() - 0.5) * -rel * 0.12;
          }
        } else onSheet = true;
      }
      g.vx *= Math.exp(-(onSheet ? 7 : 0.3) * h);
      g.x += g.vx * h;
      if (g.x > BR - 6) { g.x = BR - 6; g.vx *= -0.4; }
      if (g.x < -BR + 6) { g.x = -BR + 6; g.vx *= -0.4; }
    }
  }
  let cur = 0, moving = false;
  for (const g of s.grains) {
    const shape = 1 - (g.x / BR) * (g.x / BR);
    const above = g.h - z * shape;
    if (above > cur) cur = above;
    if (above > 0.8 || Math.abs(g.vx) > 1.5) moving = true;
  }
  s.cur = cur;
  s.peak = Math.max(s.peak, cur);
  s.disp = Math.max(cur, s.disp - 120 * dt);

  s.drives = s.drives.filter((d) => (d.kind === "burst" ? t - d.ta < d.tau * 3.5 : d.te == null || t - d.te < 2));
  s.fronts = s.fronts.filter((f) => V * (t - f.tb) < f.reach + 200);

  const srcBusy = hi.kind === "tone"
    ? hi.on || t - hi.te < 0.6
    : t - hi.tb < (SRC[hi.src].tau || 0.2) * 3 + 0.3;
  s.busy = srcBusy || s.fronts.length > 0 || s.drives.length > 0 || moving || (s.stretchT0 !== null && s.stretch < 1);
}

function useBench() {
  const [, setTick] = useState(0);
  const [live, setLive] = useState(false);
  const R = useRef(null);
  if (!R.current) R.current = newState();
  const loopRef = useRef(null);

  loopRef.current = (p) => {
    const s = R.current;
    const dt = s.last ? Math.min((p - s.last) / 1000, 0.033) : 0.016;
    s.last = p;
    step(s, dt);
    setTick((x) => x + 1);
    if (s.busy) s.idleT = 0; else s.idleT += dt;
    if (s.idleT > 0.3) { s.running = false; s.last = 0; setLive(false); return; }
    s.raf = requestAnimationFrame(loopRef.current);
  };
  const kick = useCallback(() => {
    const s = R.current;
    s.idleT = 0;
    if (s.running) return;
    s.running = true;
    s.last = 0;
    setLive(true);
    s.raf = requestAnimationFrame(loopRef.current);
  }, []);
  useEffect(() => () => cancelAnimationFrame(R.current.raf), []);

  const stretch = useCallback(() => {
    const s = R.current;
    if (s.stretchT0 !== null) return;
    s.stretchT0 = s.clock;
    kick();
  }, [kick]);
  const init = useCallback((kind) => {
    const s = R.current;
    s.stretch = 1; s.stretchT0 = null;
    s.grains = makeGrains(kind, false);
    setTick((x) => x + 1);
  }, []);
  const sprinkle = useCallback((kind) => {
    const s = R.current;
    s.grains = makeGrains(kind, true);
    kick();
  }, [kick]);
  const strike = useCallback(({ src, vol, dist, single, tauMul }) => {
    const s = R.current;
    const d = DIST[dist], def = SRC[src];
    const tb = s.clock + def.delay;
    const reach = BX - BR - (d.sx + 14);
    s.hit = { src, kind: "burst", tb, on: false, te: 0, k: vol / 5, vol, reach };
    const list = single ? def.fronts.slice(0, 1) : def.fronts;
    list.forEach(([dt, a]) => s.fronts.push({ tb: tb + dt, amp: ((vol / 5) * 0.8 + 0.2) * a, reach }));
    s.drives.push({ kind: "burst", ta: tb + reach / V, amp: AMPS[vol - 1] * def.k * d.f, tau: def.tau * (tauMul || 1) });
    s.peak = 0;
    kick();
    return def.delay;
  }, [kick]);
  const startTone = useCallback(({ vol, dist }) => {
    const s = R.current;
    const d = DIST[dist];
    const reach = BX - BR - (d.sx + 14);
    const tb = s.clock;
    s.hit = { src: "speaker", kind: "tone", tb, on: true, te: 0, k: vol / 5, vol, reach };
    s.nextFront = tb;
    const dr = { kind: "tone", ta: tb + reach / V, amp: AMPS[vol - 1] * d.f, te: null };
    s.drives.push(dr);
    s.toneD = dr;
    s.peak = 0;
    kick();
  }, [kick]);
  const stopTone = useCallback(() => {
    const s = R.current;
    if (!s.hit.on) return;
    s.hit.on = false;
    s.hit.te = s.clock;
    if (s.toneD) s.toneD.te = s.clock + s.hit.reach / V;
    s.toneD = null;
    kick();
  }, [kick]);

  return { s: R.current, live, stretch, init, sprinkle, strike, startTone, stopTone };
}

/* ================= drawing ================= */
function Beater({ kind, p }) {
  const w = SW[kind];
  const L = Math.hypot(w.cx - w.px, w.cy - w.py);
  const a = Math.atan2(w.cy - w.py, w.cx - w.px) - (55 * (1 - p) * Math.PI) / 180;
  const ex = w.px + L * Math.cos(a);
  const ey = w.py + L * Math.sin(a);
  return (
    <g>
      <line x1={w.px} y1={w.py} x2={ex} y2={ey} stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
      <circle cx={ex} cy={ey} r="7" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
      <circle cx={w.px} cy={w.py} r="9" fill="#fcd34d" stroke="#b45309" strokeWidth="2" />
    </g>
  );
}

function Src({ kind, sx, s }) {
  const t = s.clock, h = s.hit, def = SRC[kind];
  const mine = h.src === kind;
  let env = 0, vs = 0, p = 0;
  if (mine) {
    const u = t - h.tb;
    if (h.kind === "tone") {
      if (u > 0) {
        const on = ss(u / 0.3);
        env = h.on ? on : on * Math.exp(-(t - h.te) / 0.3);
        vs = env * Math.sin(OMEGA * u);
      }
    } else {
      if (u > 0) {
        env = (0.35 + 0.65 * h.k) * Math.exp(-u / def.tau);
        vs = env * Math.sin(OMEGA * u);
      }
      const uu = t - (h.tb - def.delay);
      if (uu >= 0) {
        if (uu < def.delay) p = (uu / def.delay) ** 2;
        else {
          const k = uu - def.delay;
          p = k < 0.12 ? 1 - 0.55 * ss(k / 0.12) : 0.45 * (1 - ss((k - 0.12) / 0.5));
        }
      }
    }
  }
  const arcs = env > 0.04
    ? [0, 1].map((i) => (
        <path key={i} d={`M${32 + i * 10} ${GY - (26 + i * 8)} q ${8 + i * 3} ${26 + i * 8} 0 ${2 * (26 + i * 8)}`}
          fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" opacity={env * 0.7} />
      ))
    : null;

  let body = null;
  if (kind === "plate") {
    body = (
      <>
        <rect x="-24" y={GROUND - 6} width="48" height="6" rx="3" fill="#64748b" />
        <line x1="0" y1="196" x2="0" y2={GROUND - 6} stroke="#64748b" strokeWidth="6" />
        <g transform={`rotate(${vs * 3.2} 0 150)`}>
          <ellipse cx="0" cy="150" rx="12" ry="48" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
          <ellipse cx="3" cy="150" rx="5" ry="36" fill="#e2e8f0" />
        </g>
        <Beater kind="plate" p={p} />
      </>
    );
  } else if (kind === "drum") {
    body = (
      <>
        <rect x="-38" y="168" width="76" height={GROUND - 168} rx="6" fill="#fb923c" stroke="#9a3412" strokeWidth="3" />
        <line x1="-38" y1="182" x2="38" y2="182" stroke="#9a3412" strokeWidth="2" />
        <ellipse cx="0" cy={168 - vs * 2.2} rx="38" ry="9" fill="#fef3c7" stroke="#9a3412" strokeWidth="3" />
        <Beater kind="drum" p={p} />
      </>
    );
  } else if (kind === "clap") {
    const xl = -38 + 34 * p, xr = 38 - 34 * p;
    body = (
      <>
        <line x1={xl - 4} y1="176" x2="-74" y2="214" stroke="#fdba74" strokeWidth="9" strokeLinecap="round" />
        <line x1={xr + 4} y1="176" x2="74" y2="214" stroke="#fdba74" strokeWidth="9" strokeLinecap="round" />
        <rect x={xl - 6} y="128" width="12" height="48" rx="6" fill="#fcd5b0" stroke="#b45309" strokeWidth="2" />
        <rect x={xr - 6} y="128" width="12" height="48" rx="6" fill="#fcd5b0" stroke="#b45309" strokeWidth="2" />
      </>
    );
  } else {
    const cone = 28 + vs * 5;
    body = (
      <>
        <rect x="-34" y="128" width="42" height={GROUND - 128} rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
        <circle cx="-13" cy="206" r="6" fill="#334155" />
        <path d={`M8 138 L${cone} 124 L${cone} 202 L8 188 Z`} fill="#94a3b8" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" />
      </>
    );
  }
  return (
    <g transform={`translate(${sx} 0)`}>
      {body}
      {arcs}
      <text x="0" y="240" textAnchor="middle" className="s104-lbl">{def.name}</text>
    </g>
  );
}

/* air particles between the source and the sheet (slide 3) */
function chainU(s, x, cx0) {
  let u = 0, e = 0;
  for (const f of s.fronts) {
    const tau = s.clock - f.tb - (x - cx0) / V;
    if (tau > 0 && tau < CD) {
      const w = Math.sin((Math.PI * tau) / CD) ** 2;
      u += 7 * f.amp * w * Math.sin((2 * Math.PI * tau) / CT);
      e = Math.max(e, w * f.amp);
    }
  }
  return [u, e];
}

function Bench({ b, src = "plate", dist = "near", chain = false }) {
  const s = b.s;
  const t = s.clock;
  const sx = DIST[dist].sx;
  const cx0 = sx + 14;
  const started = s.stretchT0 !== null || s.stretch >= 1;
  const q = ss(s.stretch);
  const bandA = ss((s.stretch - 0.85) / 0.15);

  const pts = [];
  for (let k = 0; k <= 24; k++) {
    const x = -BR + (k * 2 * BR) / 24;
    const sh = 1 - (x / BR) * (x / BR);
    const y = GY - (1 - q) * 52 + (1 - q) * 16 * sh - s.z0 * sh - 1.5;
    pts.push(`${(BX + x).toFixed(1)},${y.toFixed(1)}`);
  }

  const cols = 28;
  const x0c = sx + 26, x1c = BX - BR - 12;
  const dxc = (x1c - x0c) / (cols - 1);
  const rowsY = [GY - 24, GY, GY + 24];
  const parts = [];
  const TR = 13;
  if (chain) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < cols; c++) {
        const xr = x0c + c * dxc;
        const [u, e] = chainU(s, xr, cx0);
        const tr = r === 1 && c === TR;
        parts.push(
          <circle key={`${r}-${c}`} cx={xr + u} cy={rowsY[r] + ((c * 5 + r * 3) % 3) - 1}
            r={tr ? 4.6 : 2.6}
            fill={tr ? "#ef4444" : mix("#0369a1", "#f59e0b", clamp(e * 1.4, 0, 1))}
            stroke={tr ? "#fff" : "none"} strokeWidth="1.2" />
        );
      }
    }
  }

  return (
    <svg className="s104-svg" viewBox="0 0 640 250" role="img"
      aria-label="A sound source on the left, a bowl with a stretched sheet and grains on the right. Sound travels through the air and makes the sheet vibrate so that the grains jump.">
      <defs>
        <radialGradient id="g104">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <line x1="10" x2="630" y1={GROUND} y2={GROUND} stroke="#cbd5e1" strokeWidth="2" />

      {/* energy glow and air particles (slide 3) */}
      {chain && s.fronts.map((f, i) => {
        const gx = cx0 + V * (t - f.tb - CD / 2);
        const a = f.amp * ss((gx - x0c) / 25) * ss((x1c - gx) / 25);
        return a > 0.02 ? <ellipse key={i} cx={gx} cy={GY} rx="46" ry="42" fill="url(#g104)" opacity={a} /> : null;
      })}
      {chain && parts}
      {chain && (
        <g>
          <line x1={x0c + TR * dxc} x2={x0c + TR * dxc} y1={GY - 40} y2={GY + 40} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x={x0c + TR * dxc} y={GY + 58} textAnchor="middle" className="s104-lbl" fill="#ef4444">one air particle</text>
          <text x={(x0c + x1c) / 2} y={GY - 40} textAnchor="middle" className="s104-lbl">Air particles (they only vibrate)</text>
        </g>
      )}

      {/* spreading sound waves (slides 1 and 2) */}
      {!chain && s.fronts.map((f, i) => {
        const r = V * (t - f.tb);
        if (r < 8) return null;
        const a = f.amp * clamp(1 - r / (f.reach + 70), 0, 1) * ss(r / 24);
        if (a < 0.03) return null;
        const ang = 0.5;
        const x1 = cx0 + r * Math.cos(-ang), y1 = GY + r * Math.sin(-ang);
        const x2 = cx0 + r * Math.cos(ang), y2 = GY + r * Math.sin(ang);
        return (
          <path key={i} d={`M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`} fill="none" stroke="#0ea5e9"
            strokeWidth={1.6 + 2.2 * f.amp} strokeLinecap="round" opacity={a} />
        );
      })}

      <Src kind={src} sx={sx} s={s} />

      {/* bowl */}
      <path d={`M${BX - BR} ${GY} L${BX - BR} ${GY + 10} Q${BX - BR} ${GROUND} ${BX} ${GROUND} Q${BX + BR} ${GROUND} ${BX + BR} ${GY + 10} L${BX + BR} ${GY}`}
        fill="#e0f2fe" stroke="#0369a1" strokeWidth="3" strokeLinejoin="round" />
      {!started && <line x1={BX - BR} x2={BX + BR} y1={GY} y2={GY} stroke="#0369a1" strokeWidth="2" strokeDasharray="6 5" />}
      {started && (
        <g>
          <line x1={BX - BR} y1={GY} x2={BX - BR - 7} y2={GY + 20} stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" opacity={q} />
          <line x1={BX + BR} y1={GY} x2={BX + BR + 7} y2={GY + 20} stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" opacity={q} />
          <polyline points={pts.join(" ")} fill="none" stroke="#64748b" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
          <line x1={BX - BR - 2} x2={BX + BR + 2} y1={GY + 8} y2={GY + 8} stroke="#ef4444" strokeWidth="5" strokeLinecap="round" opacity={bandA} />
        </g>
      )}

      {/* grains */}
      {s.grains.map((g, i) => {
        const G = GRAINS[g.kind];
        const cx = BX + g.x;
        const cy = GY - g.h - g.r - 1.5;
        return G.long
          ? <ellipse key={i} cx={cx} cy={cy} rx={g.r * 1.7} ry={g.r * 0.85} transform={`rotate(${g.a} ${cx} ${cy})`} fill={G.fill} stroke={G.stroke} strokeWidth="0.8" />
          : <circle key={i} cx={cx} cy={cy} r={g.r} fill={G.fill} stroke={G.stroke} strokeWidth="0.8" />;
      })}

      <text x={BX} y="240" textAnchor="middle" className="s104-lbl">Bowl with stretched sheet</text>
      {started && bandA > 0.5 && <text x={BX + BR + 14} y={GY + 14} className="s104-lbl" fill="#ef4444">rubber band</text>}
      {s.grains.length > 0 && <text x={BX + BR + 14} y={GY - 22} className="s104-lbl">grains</text>}
    </svg>
  );
}

const Meter = ({ label, pct }) => (
  <div className="s104-meter">
    <label>{label}</label>
    <div><span style={{ width: `${clamp(pct, 0, 100)}%`, background: "#22c55e" }} /></div>
  </div>
);

const TITLES = [
  "Activity 10.6: Let us experiment",
  "Different sounds, different grains",
  "How the energy travels",
  "Technical terms",
];

/* ================= slide 1: Activity 10.6 ================= */
function Experiment({ play, finish }) {
  const b = useBench();
  const { s } = b;
  const [ask, setAsk] = useState(false);
  const [wait, setWait] = useState(false);
  const [step, setStep] = useState(0);
  const [struck, setStruck] = useState(false);
  const [pick, setPick] = useState(null);
  const [ok, setOk] = useState(false);
  useEffect(() => { if (ok) finish(0); }, [ok, finish]);

  const doStretch = () => { play("prime"); b.stretch(); setStep(1); setTimeout(() => play("snap"), 750); };
  const doSprinkle = () => { play("pour"); b.sprinkle("rice"); setStep(2); };
  const doStrike = () => {
    play("prime");
    const d = b.strike({ src: "plate", vol: 5, dist: "near" });
    setTimeout(() => play("clang", 1), d * 1000);
    setStruck(true);
    setWait(true);
    setTimeout(() => setWait(false), (d + 1.6) * 1000);
    setTimeout(() => setAsk(true), (d + 2) * 1000);
  };
  const opts = [
    ["No. The grains stay exactly where they were.", false],
    ["Yes. The grains jump about on the sheet.", true],
    ["The sheet moves, but the grains do not.", false],
  ];
  const choose = (n) => {
    setPick(n);
    if (opts[n][1]) { play("good"); setOk(true); } else play("bad");
  };

  return (
    <>
      <p>Sound is produced by a vibrating source. But does sound carry energy? Set up the activity step by step and find out.</p>
      <div className="s104-lab">
        <ol className="s104-steps">
          <li className={step >= 1 ? "ok" : ""}>Stretch a thin sheet tightly over the mouth of a wide bowl and fix it with a rubber band.</li>
          <li className={step >= 2 ? "ok" : ""}>Sprinkle grains (rice, semolina or salt) evenly over the sheet.</li>
          <li className={struck ? "ok" : ""}>Strike a loud source, such as a metal plate, near the bowl without touching it. Watch the grains.</li>
        </ol>
        <div className="s104-bench">
          <div className="s104-scene wide">
            <Bench b={b} src="plate" dist="near" />
          </div>
          <div className="s104-side">
            <button className="s104-btn" onClick={doStretch} disabled={step >= 1}>1 · Stretch and tie the sheet</button>
            <button className="s104-btn" onClick={doSprinkle} disabled={step < 1 || s.stretch < 1}>{step >= 2 ? "↻ Sprinkle again" : "2 · Sprinkle the grains"}</button>
            <button className="s104-btn" onClick={doStrike} disabled={step < 2 || wait}>3 · Strike the plate</button>
            <Meter label="Sheet vibration" pct={(s.env / 8) * 100} />
            <Meter label="Jump height of the grains" pct={(s.disp / 80) * 100} />
          </div>
        </div>
        <p className="s104-hint">Shown in slow motion. A real sound makes the sheet vibrate hundreds of times every second, far too fast to see.</p>
        {ask && (
          <>
            <div className="s104-box"><b>Think:</b> the plate never touched the sheet. Does the sound have any effect on the grains?</div>
            <div className="s104-opts">
              {opts.map(([t, good], n) => (
                <button key={n} className={`s104-opt ${pick === n ? (good ? "right" : "wrongpick") : ""}`} onClick={() => choose(n)} disabled={ok && !good}>{t}</button>
              ))}
            </div>
            {pick !== null && !opts[pick][1] && <div className="s104-box bad">Not quite. Strike the plate again and watch the grains closely.</div>}
          </>
        )}
        {ok && (
          <div className="s104-key">
            <b>This shows:</b> the sound travelled through the air and made the sheet vibrate. The vibrating sheet then made the grains move. Sound can make things move, so it carries energy.
          </div>
        )}
      </div>
    </>
  );
}

/* ================= slide 2: step 5, different sources, volumes, grains ================= */
function TryLab({ play, finish }) {
  const b = useBench();
  const { s, init } = b;
  const [src, setSrc] = useState("plate");
  const [grain, setGrain] = useState("rice");
  const [vol, setVol] = useState(3);
  const [dist, setDist] = useState("near");
  const [log, setLog] = useState([]);
  const [seen, setSeen] = useState({ vol: [], src: [], grain: [] });
  const [pick, setPick] = useState(null);
  const [ok, setOk] = useState(false);
  const stopHum = useRef(null);
  const isTone = src === "speaker";
  const toneOn = s.hit.on && s.hit.kind === "tone";

  useEffect(() => { init("rice"); }, [init]);
  useEffect(() => () => { if (stopHum.current) stopHum.current(); }, []);

  const add = (arr, v) => (arr.includes(v) ? arr : [...arr, v]);
  const record = (tr) => setLog((l) => [...l, { ...tr, h: Math.round(s.peak / 3) }].slice(-5));
  const go = () => {
    play("prime");
    if (isTone && toneOn) {
      b.stopTone();
      if (stopHum.current) { stopHum.current(); stopHum.current = null; }
      return;
    }
    setSeen((o) => ({ vol: add(o.vol, vol), src: add(o.src, src), grain: add(o.grain, grain) }));
    const tr = { src, grain, vol, dist };
    const wait = (SRC[src].delay + (BX - BR - (DIST[dist].sx + 14)) / V + 1) * 1000;
    setTimeout(() => record(tr), wait);
    if (isTone) {
      b.startTone({ vol, dist });
      stopHum.current = play("hum", vol / 5);
      return;
    }
    const d = b.strike({ src, vol, dist });
    setTimeout(() => play(SRC[src].audio, 0.3 + (0.7 * vol) / 5), d * 1000);
  };
  const pickGrain = (k) => { setGrain(k); b.sprinkle(k); play("pour"); };

  const checks = [seen.vol.length >= 2, seen.src.length >= 2, seen.grain.length >= 2];
  const all = checks.every(Boolean);
  const opts = [
    ["The grains jump higher.", true],
    ["The grains jump less.", false],
    ["Nothing changes. Volume has no effect on the grains.", false],
  ];
  const choose = (n) => {
    setPick(n);
    if (opts[n][1]) { play("good"); setOk(true); } else play("bad");
  };
  useEffect(() => { if (ok) finish(1); }, [ok, finish]);

  return (
    <>
      <p>Now repeat the activity with different sources of sound. Change the volume, the grains and the distance, and watch the grains each time.</p>
      <div className="s104-lab">
        <div className="s104-row-c">
          <span className="s104-chiplabel">Source:</span>
          {Object.keys(SRC).map((k) => (
            <button key={k} className={`s104-chip ${src === k ? "on" : ""}`} onClick={() => setSrc(k)} disabled={toneOn}>{SRC[k].name}</button>
          ))}
        </div>
        <div className="s104-bench">
          <div className="s104-scene wide">
            <Bench b={b} src={src} dist={dist} />
          </div>
          <div className="s104-side">
            <div className="s104-field">
              <label>Volume: {VOLNAME[vol - 1]}</label>
              <input className="s104-range" type="range" min="1" max="5" step="1" value={vol} onChange={(e) => setVol(+e.target.value)} aria-label="Volume" />
            </div>
            <button className={`s104-btn ${toneOn ? "stop" : ""}`} onClick={go}>
              {isTone ? (toneOn ? "⏹ Stop the tone" : "🔊 Play a tone") : "🔊 Make the sound"}
            </button>
            <Meter label="Sheet vibration" pct={(s.env / 8) * 100} />
            <Meter label={`Jump height: ${Math.round(s.disp / 3)} mm`} pct={(s.disp / 80) * 100} />
          </div>
        </div>
        <div className="s104-row-c">
          <span className="s104-chiplabel">Grains:</span>
          {Object.keys(GRAINS).map((k) => (
            <button key={k} className={`s104-chip ${grain === k ? "on" : ""}`} onClick={() => pickGrain(k)}>{GRAINS[k].name}</button>
          ))}
          <span className="s104-chiplabel" style={{ marginLeft: 10 }}>Distance:</span>
          {["near", "far"].map((k) => (
            <button key={k} className={`s104-chip ${dist === k ? "on" : ""}`} onClick={() => setDist(k)} disabled={toneOn}>{k === "near" ? "Near" : "Far"}</button>
          ))}
        </div>
        {log.length > 0 && (
          <div className="s104-tablewrap">
            <table className="s104-table">
              <thead><tr><th>Source</th><th>Grains</th><th>Volume</th><th>Distance</th><th>Jump height</th></tr></thead>
              <tbody>
                {log.map((r, i) => (
                  <tr key={i}><td>{SRC[r.src].name}</td><td>{GRAINS[r.grain].name}</td><td>{VOLNAME[r.vol - 1]}</td><td>{r.dist === "near" ? "Near" : "Far"}</td><td>{r.h} mm</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <ol className="s104-steps">
          <li className={checks[0] ? "ok" : ""}>Make a sound at two different volumes.</li>
          <li className={checks[1] ? "ok" : ""}>Try two different sound sources.</li>
          <li className={checks[2] ? "ok" : ""}>Try two different kinds of grains.</li>
        </ol>
        {all && (
          <>
            <div className="s104-box"><b>Think:</b> what happens to the grains when the volume is increased?</div>
            <div className="s104-opts">
              {opts.map(([t, good], n) => (
                <button key={n} className={`s104-opt ${pick === n ? (good ? "right" : "wrongpick") : ""}`} onClick={() => choose(n)} disabled={ok && !good}>{t}</button>
              ))}
            </div>
            {pick !== null && !opts[pick][1] && <div className="s104-box bad">Not quite. Compare a soft sound with a loud one in the table.</div>}
          </>
        )}
        {ok && (
          <div className="s104-key">
            <b>This shows:</b> a louder sound makes the sheet vibrate more strongly, so the grains jump higher. A louder sound carries more energy. Far from the source less energy reaches the sheet, so the grains jump less.
          </div>
        )}
      </div>
    </>
  );
}

/* ================= slide 3: how the energy travels ================= */
function EnergyLab({ play, finish }) {
  const b = useBench();
  const { s, init } = b;
  const [hit, setHit] = useState(false);
  const [ask, setAsk] = useState(false);
  const [wait, setWait] = useState(false);
  const [pick, setPick] = useState(null);
  const [ok, setOk] = useState(false);
  useEffect(() => { init("rice"); }, [init]);
  useEffect(() => { if (ok) finish(2); }, [ok, finish]);

  const strike = () => {
    play("prime");
    const d = b.strike({ src: "plate", vol: 5, dist: "chain", single: true, tauMul: 0.5 });
    setTimeout(() => play("clang", 1), d * 1000);
    setHit(true);
    setWait(true);
    setTimeout(() => setWait(false), (d + 1.8) * 1000);
    setTimeout(() => setAsk(true), (d + 2.6) * 1000);
  };
  const t = s.clock;
  const sx = DIST.chain.sx;
  const x0c = sx + 26, x1c = BX - BR - 12;
  let inAir = false;
  for (const f of s.fronts) {
    const gx = sx + 14 + V * (t - f.tb - CD / 2);
    if (gx > x0c && gx < x1c) inAir = true;
  }
  const lights = [
    ["Plate vibrates", s.hit.tb > -50 && t > s.hit.tb && t - s.hit.tb < 1],
    ["Air passes the energy on", inAir],
    ["Sheet vibrates", s.env > 2],
    ["Grains jump", s.cur > 3],
  ];
  const opts = [
    ["Yes. The same air particles are carried all the way from the plate to the sheet.", false],
    ["No. Each air particle only vibrates about its position and passes the energy on by collisions.", true],
    ["No. The sheet vibrates by itself and the sound has nothing to do with it.", false],
  ];
  const choose = (n) => {
    setPick(n);
    if (opts[n][1]) { play("good"); setOk(true); } else play("bad");
  };

  return (
    <>
      <p>The plate never touched the sheet, yet the sheet moved. Strike the plate again and follow the energy through the air. The red particle is one particle of air.</p>
      <div className="s104-lab">
        <div className="s104-bench">
          <div className="s104-scene wide">
            <Bench b={b} src="plate" dist="chain" chain />
          </div>
          <div className="s104-side">
            <button className="s104-btn" onClick={strike} disabled={wait}>🔨 Strike the plate</button>
            <div className="s104-lights" style={{ flexDirection: "column", alignItems: "stretch" }}>
              {lights.map(([label, on]) => <span key={label} className={on ? "on" : ""}>{label}</span>)}
            </div>
          </div>
        </div>
        <div className="s104-legend">
          <span><i style={{ background: "#f59e0b" }} />Orange glow: where the energy is now</span>
          <span><i style={{ background: "#ef4444" }} />One air particle: stays near its mean position</span>
        </div>
        <div className="s104-note"><b>Note:</b> in the propagation of a sound wave, it is the energy that is transferred, not the particles of the medium.</div>
        {!hit && <p className="s104-hint">Strike the plate and watch the glow move through the air.</p>}
        {ask && (
          <>
            <div className="s104-box"><b>Think:</b> do the air particles themselves travel from the plate to the sheet?</div>
            <div className="s104-opts">
              {opts.map(([tx, good], n) => (
                <button key={n} className={`s104-opt ${pick === n ? (good ? "right" : "wrongpick") : ""}`} onClick={() => choose(n)} disabled={ok && !good}>{tx}</button>
              ))}
            </div>
            {pick !== null && !opts[pick][1] && <div className="s104-box bad">Not quite. Watch the red particle again. Does it leave its place?</div>}
          </>
        )}
        {ok && (
          <div className="s104-key">
            <b>Sound is a form of energy.</b> When a source of sound vibrates, it transfers energy to the surrounding medium. As the wave propagates, the vibration of the particles of the medium and their collisions with neighbouring particles pass the energy on, until it reaches something like the sheet and makes it vibrate.
          </div>
        )}
      </div>
    </>
  );
}

/* ================= slide 4: technical terms ================= */
const TERMS = [
  { t: "Vibration", d: "The to-and-fro motion of a source, or of the particles of a medium, about their mean positions.", why: "The plate, the air particles and the sheet all vibrate. That is what made the grains move." },
  { t: "Sound source", d: "An object that vibrates and so produces sound, for example a struck metal plate.", why: "Its vibration is where the energy of the sound wave comes from." },
  { t: "Medium", d: "The material, such as air, through which a sound wave propagates by the vibration of its particles.", why: "Here the air between the plate and the sheet carried the sound." },
  { t: "Energy transfer", d: "The passing of energy from one place to another, here from the vibrating source through the medium to the sheet.", why: "It happens through collisions between neighbouring particles. The particles themselves stay near their mean positions." },
  { t: "Sound energy", d: "The form of energy carried by a sound wave, which can make other objects vibrate.", why: "The sound made the sheet vibrate, and the sheet made the grains jump." },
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
      <div className="s104-def">Match each definition to the correct technical term.</div>
      <div className="s104-lab">
        <div className="s104-dots">
          {TERMS.map((_, j) => <span key={j} className={j < idx ? "done" : j === idx ? "now" : ""} />)}
        </div>
        <div className="s104-box s104-termcard"><b>Definition:</b> {it.d}</div>
        <div className="s104-row-c">
          {TERMS.map((x) => (
            <button key={x.t} className={`s104-chip ${ok && x.t === it.t ? "on" : ""} ${wrong === x.t ? "wrongpick" : ""}`} onClick={() => pick(x.t)} disabled={ok && x.t !== it.t}>{x.t}</button>
          ))}
        </div>
        {wrong && <div className="s104-box bad">Not quite. Read the definition again and try another term.</div>}
        {ok && <div className="s104-box heard"><b>{it.t}.</b> {it.why}</div>}
        {ok && <button className="s104-btn" style={{ alignSelf: "center" }} onClick={next}>{last ? "Finish" : "Next term"}</button>}
      </div>
    </>
  );
}

/* ================= main ================= */
export default function Sound104() {
  const [i, setI] = useState(0);
  const [done, setDone] = useState({});
  const play = useCallback((name, ...a) => SFX[name](...a), []);
  const finish = useCallback((k) => setDone((d) => (d[k] ? d : { ...d, [k]: true })), []);
  const unlocked = (n) => { for (let k = 0; k < n; k++) if (!done[k]) return false; return true; };
  const last = TITLES.length - 1;

  const body = [
    <Experiment key="0" play={play} finish={finish} />,
    <TryLab key="1" play={play} finish={finish} />,
    <EnergyLab key="2" play={play} finish={finish} />,
    <Terms key="3" play={play} finish={finish} />,
  ][i];

  return (
    <div className="s104-page">
      <div className="s104-head">
        <span className="s104-tag">10.4 Energy of Sound Waves</span>
      </div>
      <div className="s104-bars">
        {TITLES.map((t, n) => (
          <button key={t} className={n === i ? "on" : ""} disabled={!unlocked(n)} onClick={() => setI(n)} aria-label={`Go to slide ${n + 1}: ${t}`} />
        ))}
      </div>
      <h1>{TITLES[i]}</h1>
      {body}
      <div className="s104-foot">
        <button className="s104-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{i + 1} / {TITLES.length}</span>
        <button className="s104-btn" disabled={i === last || !done[i]} onClick={() => setI(i + 1)}>Next</button>
      </div>
    </div>
  );
}