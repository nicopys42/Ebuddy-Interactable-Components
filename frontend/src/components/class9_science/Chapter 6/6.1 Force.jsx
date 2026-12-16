import { useEffect, useRef, useState } from "react";
import "./6.1 Force.css";

/* ---------- helpers ---------- */
function Step({ l, v, set, min, max, fmt, off }) {
  return (
    <div className="t61-step">
      <span>{l}</span>
      <button className="t61-btn" aria-label={`Decrease ${l}`} disabled={off || v <= min} onClick={() => set(v - 1)}>−</button>
      <output aria-live="polite">{fmt(v)}</output>
      <button className="t61-btn" aria-label={`Increase ${l}`} disabled={off || v >= max} onClick={() => set(v + 1)}>+</button>
    </div>
  );
}

function Arrow({ x, y, len, ang = 0, color = "#ef4444" }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`}>
      <line x1="0" y1="0" x2={len - 6} y2="0" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
      <polygon points={`${len},0 ${len - 11},-6 ${len - 11},6`} fill={color} />
    </g>
  );
}
/* ---------- shared people (used by slides 1 and 2) ---------- */

const SKIN_D = "#cf9468";

function Head({ hair = "#1f2937", style = "short", cap }) {
  return (
    <g>
      {style === "pony" && (
        <path d="M54 37.5 Q43.5 37 45 49.5 Q45.8 55.5 50.8 57.5 Q48.6 51.5 51 45.5 Q52.6 41.5 55.5 41 Z" fill={hair} />
      )}
      {/* face: forehead, cheek, lips and chin in one smooth outline */}
      <path d="M54 40 Q54 33.5 61 33.5 Q68.8 33.5 69.6 40.6 Q69.9 42.4 69.2 43.8 Q69.9 46.4 69.4 47.4 Q70.2 48.6 69.3 49.6 Q70 50.8 68.8 51.6 Q69.2 53.4 66.6 54.6 Q64 56.2 60.4 55 Q55 53 54.2 47.5 Z" fill={SKIN} />
      <path d="M54.2 47.5 Q55 53 60.4 55 Q64 56.2 66.6 54.6 Q62 54.4 59.4 51.6 Q57 49.6 56.6 46 Z" fill={SKIN_D} opacity=".35" />
      {/* ear */}
      <ellipse cx="58" cy="46.6" rx="2.1" ry="2.9" fill="#dca078" />
      <path d="M57.3 45.2 Q59 45.6 58.6 47.6 Q58.4 48.4 57.6 48.4" stroke="#b9805a" strokeWidth=".6" fill="none" strokeLinecap="round" />
      {/* hair */}
      <path d="M52.4 50 Q47.6 33 60.6 32.4 Q72.4 32.2 70 42.6 Q68.2 37.8 62 37.4 Q57 37.4 56.6 41.6 Q56.4 44.2 55.8 46.4 Q54.8 49 52.4 50 Z" fill={hair} />
      <path d="M55 36 Q60 33.8 66 35.6" stroke="rgba(255,255,255,.22)" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      {style === "pony" && <circle cx="52.8" cy="39.4" r="1.4" fill="#ef4444" />}
      {/* eyebrow, eye, cheek, mouth */}
      <path d="M63.2 40 Q65.6 38.6 68.2 40" stroke={hair} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M63.6 43.3 Q65.8 41.3 68.2 43.1 Q65.9 45 63.6 43.3 Z" fill="#fff" />
      <circle cx="66.4" cy="43.1" r="1.25" fill="#3b2a1d" />
      <circle cx="66.4" cy="43.1" r=".6" fill="#000" />
      <circle cx="66.8" cy="42.6" r=".4" fill="#fff" />
      <path d="M63.4 43.2 Q65.8 41 68.4 43" stroke="#2b1b12" strokeWidth=".7" fill="none" strokeLinecap="round" />
      <circle cx="64.6" cy="48.4" r="2" fill="#f4a58a" opacity=".45" />
      <path d="M64 51.4 Q66.4 52.8 68.7 50.9" stroke="#9a3412" strokeWidth=".8" fill="none" strokeLinecap="round" />
      <ellipse cx="67.6" cy="52.4" rx="1.2" ry=".55" fill="#d9776b" opacity=".8" />
      {cap && (
        <g>
          <path d="M52.6 39 Q52.6 30.4 61.6 30.4 Q70.4 30.6 70.4 39 Q61.6 36.6 52.6 39 Z" fill={cap} />
          <path d="M68.4 37.4 Q76 37.4 76.4 40 Q72 40.4 68.2 39.6 Z" fill="rgba(0,0,0,.28)" />
          <path d="M68.4 37.4 Q76 37.4 76.4 40 Q72 40.4 68.2 39.6 Z" fill={cap} opacity=".75" />
          <circle cx="61.6" cy="30.5" r="1" fill="rgba(0,0,0,.3)" />
        </g>
      )}
    </g>
  );
}

function Neck() {
  return (
    <g>
      <rect x="57.5" y="50" width="6.5" height="11" rx="2.5" fill={SKIN} />
      <path d="M57.5 53 Q61 57 64 54 V60 H57.5 Z" fill={SKIN_D} opacity=".45" />
    </g>
  );
}

function Hand({ x, y, a = 0, r = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${r})`}>
      <ellipse cx="0" cy="1.4" rx="2.6" ry="3.1" fill={SKIN} />
      <ellipse cx="1.8" cy="0" rx="1.1" ry="1.9" fill={SKIN} transform="rotate(-25 1.8 0)" />
      <path d="M-1.4 3 Q0 4 1.6 3" stroke={SKIN_D} strokeWidth=".5" fill="none" />
    </g>
  );
}

/* ---------- slide 1 · canoe (Think It Over) ---------- */
const PUSH = ["Gentle", "Medium", "Strong", "Very strong"];
const DUR = [12, 10, 8.5, 7];     // total seconds for each push strength (stronger = quicker)
const PUSH_FRAC = 0.55;           // first 55% = paddling, the rest = gliding to a full stop
const STROKES = 5;                // number of paddle strokes
const TAU = 0.1;                  // soft start
const END = 80;                   // where the one-person canoe finishes
const MASS_RATIO = 1.8;           // canoe with two people is 1.8x harder to speed up

const raw = (u) => {
  const T = Math.min(u, PUSH_FRAC);
  let d = T * T / 2 - TAU * T + TAU * TAU * (1 - Math.exp(-T / TAU));
  if (u > PUSH_FRAC) {
    const G = 1 - PUSH_FRAC;                       // glide length
    const v1 = PUSH_FRAC - TAU * (1 - Math.exp(-PUSH_FRAC / TAU));
    const s = (u - PUSH_FRAC) / G;                 // 0 -> 1 while gliding
    d += (v1 * G * (1 - Math.pow(1 - s, 3))) / 3;  // slows smoothly to exactly zero at the end
  }
  return d;
};
const RAW_END = raw(1);
const progress = (u) => raw(Math.min(1, u)) / RAW_END;

const SKIN = "#e8b48a";
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => u * u * (3 - 2 * u);

// paddle pose during one stroke (ph = 0..1): shaft angle and how high the hands lift
function pose(ph) {
  if (ph < 0.5) return { a: lerp(35, -15, ease(ph / 0.5)), lift: 0 };          // pull back
  if (ph < 0.6) return { a: -15, lift: lerp(0, 12, ease((ph - 0.5) / 0.1)) };   // lift out
  if (ph < 0.9) return { a: lerp(-15, 35, ease((ph - 0.6) / 0.3)), lift: 12 };  // swing forward
  return { a: 35, lift: lerp(12, 0, ease((ph - 0.9) / 0.1)) };                  // dip in
}

// two-bone arm: returns the elbow so that the hand reaches the target
function elbow(S, T, l1, l2) {
  const dx = T[0] - S[0], dy = T[1] - S[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.1), l1 + l2 - 0.1);
  const A = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const b = Math.atan2(dy, dx) + A;
  return [S[0] + l1 * Math.cos(b), S[1] + l1 * Math.sin(b)];
}

function Person({ x, shirt, vest, hair, style, cap, rest }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {/* same Head as the kicker, scaled down */}
      <g transform="translate(3.5 13) scale(.75) translate(-61 -44)">
        <Neck />
        <Head hair={hair} style={style} cap={cap} />
      </g>
      {/* shirt + life jacket */}
      <path d="M-7 51 Q-9 35 -4 25 Q2 21 8 25 Q11 37 9 51 Z" fill={shirt} />
      <path d="M-5.6 51 Q-7.4 36 -3 26.4 Q0 24.6 2.4 25.2 Q3.4 33 3 51 Z" fill={vest} />
      <path d="M2.4 25.2 Q5.6 24.4 8 25.4 Q10.4 37 8.6 51 H3 Q3.4 33 2.4 25.2 Z" fill={vest} opacity=".85" />
      <path d="M2.8 27 V51" stroke="rgba(0,0,0,.28)" strokeWidth="1" />
      <path d="M-6.4 40 H8.8" stroke="rgba(255,255,255,.75)" strokeWidth="1.6" />
      <rect x="1.6" y="33" width="2.6" height="2.6" rx=".5" fill="#1e293b" />
      <path d="M-4 25.6 Q2 29 8 25.6" stroke="rgba(0,0,0,.25)" strokeWidth="1.2" fill="none" />
      {rest && (
        <g fill="none" strokeLinecap="round">
          <path d="M3 27 L8 40" stroke={shirt} strokeWidth="5.5" />
          <path d="M8 40 L19.5 42.6" stroke={SKIN} strokeWidth="4" />
          <g transform="translate(21 43) rotate(80)"><ellipse cx="0" cy="0" rx="2.6" ry="3" fill={SKIN} stroke="none" /></g>
        </g>
      )}
    </g>
  );
}

function PaddleArms({ x, phase }) {
  const { a, lift } = pose(phase);
  const r = (a * Math.PI) / 180, dir = [Math.sin(r), Math.cos(r)];
  const S = [3, 27];                                   // shoulder
  const G = [19, 24 - lift];                           // top hand
  const H = [G[0] + 14 * dir[0], G[1] + 14 * dir[1]];  // lower hand
  const B = [G[0] + 50 * dir[0], G[1] + 50 * dir[1]];  // where the blade starts
  const top = [G[0] - 5 * dir[0], G[1] - 5 * dir[1]];  // top end of the shaft
  const eN = elbow(S, H, 15, 14), eF = elbow(S, G, 15, 14);
  const L = (p, q, c, w) => <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  return (
    <g transform={`translate(${x} 0)`}>
      {L(S, eF, "#1d4ed8", 5)}{L(eF, G, "#c9976d", 3.6)}
      {L(top, B, "#8b5a2b", 3)}
      <rect x="-4.5" y="0" width="9" height="24" rx="4" fill="#a16207" stroke="#78350f" strokeWidth="1"
        transform={`translate(${B[0]} ${B[1]}) rotate(${-a})`} />
      {L(S, eN, "#3b82f6", 5.5)}{L(eN, H, SKIN, 4)}
      <circle cx={H[0]} cy={H[1]} r="2.8" fill={SKIN} />
      <circle cx={G[0]} cy={G[1]} r="2.6" fill="#c9976d" />
    </g>
  );
}

function Lane({ passenger, x, phase, bob }) {
  const wave = "M-60 60 q10 -4 20 0" + " t20 0".repeat(60);
  return (
    <svg className="t61-svg" viewBox="0 0 320 100" style={{ overflow: "visible" }} role="img"
      aria-label={passenger ? "Canoe with two people" : "Canoe with one person"}>
      <g transform={`translate(${12 + x * 2.1} ${bob + (passenger ? 2.5 : 0)})`}>
        
        {passenger && <Person x={86} shirt="#ef4444" hair="#7c2d12" rest />}
        <Person x={34} shirt="#3b82f6" hair="#1f2937" />
        <path d="M-8 44 Q0 66 60 66 Q120 66 128 44 Q60 52 -8 44 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
        <path d="M-8 44 Q60 52 128 44" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" />
        <PaddleArms x={34} phase={phase} />
      </g>
      <rect x="-400" y="60" width="1120" height="80" fill="rgba(56,130,190,.5)" />
      <path className="t61-wave" d={wave} fill="none" stroke="rgba(230,240,247,.6)" strokeWidth="1.5" />
    </svg>
  );
}

function Canoe() {
  const [F, setF] = useState(2);
  const [t, setT] = useState(0);
  const [go, setGo] = useState(false);
  const [done, setDone] = useState(false);
  const D = DUR[F - 1];
  const pushT = PUSH_FRAC * D;
  useEffect(() => {
    if (!go) return;
    let raf; const t0 = performance.now();
    const tick = (now) => {
      const s = Math.min(D, (now - t0) / 1000);
      setT(s);
      if (s < D) raf = requestAnimationFrame(tick); else { setGo(false); setDone(true); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go]); // eslint-disable-line
  const p = progress(t / D);
  const xOne = END * p;
  const xTwo = (END * p) / MASS_RATIO;
  const period = pushT / STROKES;
  const phase = go && t < pushT ? (t % period) / period : 0;
  const bob = go ? Math.sin(t * 6) * 1.2 * Math.exp(-Math.max(0, t - pushT) * 0.6) : 0;
  const start = () => { setT(0); setDone(false); setGo(true); };
  const reset = () => { setT(0); setDone(false); };
  return (
    <section className="t61-section">
      <h2>What makes a canoe move?</h2>
      <p>In Chapter 4 you described motion using position, velocity and acceleration. Now we ask what <em>causes</em> a change in motion. Paddle both canoes with the same push and compare.</p>
      <div className="t61-lab">
        <Step l="Paddle push" v={F} set={(v) => { setF(v); reset(); }} min={1} max={4} fmt={(v) => PUSH[v - 1]} off={go} />
        <div className="t61-lane">
          <b>Canoe with one person</b>
          <div className="t61-tank" style={{ overflow: "hidden" }}><Lane passenger={false} x={xOne} phase={phase} bob={bob} /></div>
        </div>
        <div className="t61-lane">
          <b>Canoe with two people</b>
          <div className="t61-tank" style={{ overflow: "hidden" }}><Lane passenger x={xTwo} phase={phase} bob={bob} /></div>
        </div>
        <div className="t61-btns">
          <button className="t61-btn" disabled={go} onClick={start}>Paddle!</button>
          <button className="t61-btn ghost" disabled={go} onClick={reset}>Back to start</button>
        </div>
        {!done && !go && <p className="t61-hint">Choose a push, then press Paddle and watch both canoes.</p>}
        {done && (
          <div className="t61-callout" role="status">
            <b>What you saw</b>
            The paddle pushes the water backwards and the canoe moves forward. A bigger push gave a bigger change in speed. With the same push, the canoe with one person sped up more and went farther than the canoe carrying two people.
          </div>
        )}
      </div>
      <div className="t61-callout">
        <b>The concept of force</b>
        A <span className="t61-term">force</span> can make an object move from rest, change the speed and direction of a moving object, and even change the shape of an object.
      </div>
    </section>
  );
}

/* ---------- slide 2 · kick the ball ---------- */
const BX0 = 98;
const KL = ["Light", "Gentle", "Medium", "Strong", "Very strong"];


function Kicker({ ph }) {
  const k = ph !== 0; // false = ready, true = kicked / follow through
  const rot = (deg, ox, oy) => ({
    transform: `rotate(${deg}deg)`, transformOrigin: `${ox}px ${oy}px`,
    transition: k ? "transform .16s ease-out" : "transform .5s",
  });
  const boot = (
    <g>
      <path d="M53 119.5 H63 Q69.8 120.6 69.8 125.4 H53 Z" fill="#111827" />
      <path d="M53 125.4 H69.8" stroke="#e2e8f0" strokeWidth="1.2" />
      <path d="M57.6 122.4 Q61 121.4 64.6 122.6" stroke="#f8fafc" strokeWidth=".9" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform="translate(14 0)">
      {/* far arm */}
      <g style={rot(k ? 38 : -28, 58, 62)}>
        <path d="M58 62 L54 74" stroke="#1d4ed8" strokeWidth="5.4" strokeLinecap="round" fill="none" />
        <path d="M54 74 L57 85" stroke="#c9976d" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        <Hand x={57.4} y={85} a={8} r={.9} />
      </g>
      {/* planted leg */}
      <path d="M58 92 L61 108 L60 122" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M60.5 112 L60 122" stroke="#f8fafc" strokeWidth="7.2" strokeLinecap="round" />
      <path d="M60.4 113 L60.2 116" stroke="#3b82f6" strokeWidth="7.2" />
      <g transform="translate(1.5 0)">{boot}</g>
      {/* kicking leg */}
      <g style={rot(k ? -35 : 25, 58, 92)}>
        <line x1="58" y1="92" x2="58" y2="108" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
        <circle cx="58" cy="108" r="3.6" fill={SKIN} />
        <g style={rot(k ? -25 : 60, 58, 108)}>
          <line x1="58" y1="108" x2="58" y2="122" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
          <line x1="58" y1="112" x2="58" y2="122" stroke="#f8fafc" strokeWidth="7.2" strokeLinecap="round" />
          <line x1="58" y1="113" x2="58" y2="116" stroke="#3b82f6" strokeWidth="7.2" />
          {boot}
        </g>
      </g>
      {/* shorts */}
      <path d="M49 88 H67 L69 103 Q64 106 59 103 Q54 106 48 103 Z" fill="#1e293b" />
      <path d="M49 88 H67" stroke="#f8fafc" strokeWidth="1.6" />
      <path d="M58.6 90 Q59.4 98 59 103" stroke="rgba(255,255,255,.18)" strokeWidth="1" fill="none" />
      {/* upper body leans back a little when kicking */}
      <g style={rot(k ? -8 : 3, 58, 92)}>
        <Neck />
        <path d="M49 92 Q46 72 51 60 Q58 55 66 60 Q70 74 67 92 Z" fill="#3b82f6" />
        <path d="M49 92 Q46 72 51 60 Q54 58.6 56.6 58.4 Q52.6 74 54 92 Z" fill="#2563eb" />
        <path d="M60 64 Q63 76 62 91" stroke="rgba(255,255,255,.14)" strokeWidth="1.4" fill="none" />
        <path d="M49.4 89 H67.4" stroke="#f8fafc" strokeWidth="1.6" />
        <path d="M52.4 59.6 Q58.6 65.6 65 59.6" stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <Head hair="#1f2937" />
        {/* near arm */}
        <g style={rot(k ? -42 : 28, 58, 62)}>
          <path d="M58 62 L54 74" stroke="#3b82f6" strokeWidth="5.8" strokeLinecap="round" fill="none" />
          <path d="M55.4 70.4 L52.6 69.2" stroke="#f8fafc" strokeWidth="1.4" />
          <path d="M54 74 L57 85" stroke={SKIN} strokeWidth="4" strokeLinecap="round" fill="none" />
          <Hand x={57.4} y={85} a={8} />
        </g>
      </g>
    </g>
  );
}
function Ball({ moving }) {
  return (
    <g>
      <ellipse cx={BX0} cy="126" rx="9" ry="2" fill="rgba(0,0,0,.3)" />
      <circle cx={BX0} cy="117" r="9" fill="#f8fafc" stroke="#94a3b8" />
      <g className={moving ? "t61-spin" : ""} style={{ transformOrigin: `${BX0}px 117px` }}>
        <polygon points={`${BX0},113.4 ${BX0 + 3.4},115.9 ${BX0 + 2.1},119.9 ${BX0 - 2.1},119.9 ${BX0 - 3.4},115.9`} fill="#1e293b" />
        <path d={`M${BX0} 113.4 V109 M${BX0 + 3.4} 115.9 L${BX0 + 7.4} 114.4 M${BX0 + 2.1} 119.9 L${BX0 + 4.6} 123.4 M${BX0 - 2.1} 119.9 L${BX0 - 4.6} 123.4 M${BX0 - 3.4} 115.9 L${BX0 - 7.4} 114.4`} stroke="#64748b" strokeWidth="1" fill="none" />
      </g>
    </g>
  );
}

function Kick() {
  const [p, setP] = useState(3);
  const [ph, setPh] = useState(0);
  const [marks, setMarks] = useState([]);
  const tm = useRef(null);
  useEffect(() => () => clearTimeout(tm.current), []);
  const dur = 700 + p * 260;
  const kick = () => {
    setPh(1);
    tm.current = setTimeout(() => { setPh(2); setMarks((m) => [...m, { p, n: m.length + 1 }]); }, dur + 160);
  };
  return (
    <section className="t61-section">
      <h2>Kick the ball</h2>
      <p>The ball is at rest. Choose how hard to kick it, then press Kick. A force can make an object at rest start moving.</p>
      <div className="t61-lab">
        <Step l="Kick strength" v={p} set={setP} min={1} max={5} fmt={(v) => KL[v - 1]} off={ph === 1} />
        <div className="t61-tank">
          <svg className="t61-svg" viewBox="0 0 340 150" role="img" aria-label="A player kicking a ball">
            {/* pitch */}
            <rect y="126" width="340" height="24" fill="#166534" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect key={i} x={i * 44} y="129" width="22" height="21" fill="rgba(255,255,255,.05)" />
            ))}
            <rect y="126" width="340" height="3" fill="#22c55e" />
            {[1, 2, 3, 4, 5].map((i) => (
              <g key={i}>
                <line x1={BX0 + i * 42} y1="130" x2={BX0 + i * 42} y2="136" stroke="#bbf7d0" />
                <text x={BX0 + i * 42} y="146" textAnchor="middle">{i}</text>
              </g>
            ))}
            {/* flags where earlier kicks stopped */}
            {marks.map((m) => (
              <g key={m.n}>
                <line x1={BX0 + m.p * 42} y1="104" x2={BX0 + m.p * 42} y2="126" stroke="#e2e8f0" strokeWidth="1.5" strokeLinecap="round" />
                <polygon points={`${BX0 + m.p * 42},104 ${BX0 + m.p * 42 + 14},108.5 ${BX0 + m.p * 42},113`} fill="#fde68a" />
                <text x={BX0 + m.p * 42 + 4} y="98">Kick {m.n}</text>
              </g>
            ))}
            <Kicker ph={ph} />
            {/* force arrow, in front of the ball */}
            {ph === 1 && <g key={marks.length} className="t61-fade"><Arrow x={BX0 + 14} y="117" len={14 + p * 9} /></g>}
            {/* ball */}
            <g style={{ transform: `translateX(${ph === 0 ? 0 : p * 42}px)`, transition: ph === 1 ? `transform ${dur}ms cubic-bezier(.12,.75,.3,1) .12s` : "none" }}>
              <Ball moving={ph === 1} />
            </g>
          </svg>
        </div>
        <div className="t61-btns">
          <button className="t61-btn" disabled={ph !== 0} onClick={kick}>Kick!</button>
          <button className="t61-btn ghost" disabled={ph === 1 || ph === 0} onClick={() => setPh(0)}>Place the ball again</button>
          <button className="t61-btn ghost" disabled={ph === 1} onClick={() => { setPh(0); setMarks([]); }}>Clear marks</button>
        </div>
        <div className="t61-readout" role="status">
          <div>{ph === 0 ? "At rest" : ph === 1 ? "Moving" : "Stopped"}<small>the ball</small></div>
          <div>{KL[p - 1]}<small>kick strength</small></div>
          <div>{ph === 2 ? `${p} steps` : "..."}<small>distance travelled</small></div>
        </div>
        {ph === 2 && <p className="t61-hint">Try a different strength and kick again. Your earlier kicks stay marked on the grass.</p>}
      </div>
      <div className="t61-callout">
        <b>Starting motion</b>
        Before the kick the ball was at rest. The force applied by your foot made it start moving. A stronger force sent it faster and farther.
      </div>
    </section>
  );
}

/* ---------- slide 3 · strike the ball ---------- */
const AIM = { up: -1.7, straight: 0, down: 1.3 };
const AIMTXT = { up: "upwards", straight: "straight ahead", down: "downwards" };
const HIT = ["Light", "Medium", "Hard"];
const SPEEDTXT = ["Slow", "Quick", "Fast"];
const BAT0 = () => ({ x: 322, y: 78, vx: -2.2, vy: 0, hit: false });
function Batter() {
  // shoulder after the small forward lean, and where the hands hold the bat
  const S = [61.1, 62.2], H1 = [68, 87], H2 = [69.5, 83];
  const elb = (T) => {
    const dx = T[0] - S[0], dy = T[1] - S[1];
    const d = Math.min(Math.hypot(dx, dy), 28.8);
    const A = Math.acos((15 * 15 + d * d - 14 * 14) / (2 * 15 * d));
    const b = Math.atan2(dy, dx) - A; // elbow points towards the bowler
    return [S[0] + 15 * Math.cos(b), S[1] + 15 * Math.sin(b)];
  };
  const eN = elb(H1), eF = elb(H2);
  const seg = (p, q, c, w) => <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  const pad = (a, b) => (
    <g>
      <path d={`M${a} L${b}`} stroke="#cbd5e1" strokeWidth="9.6" strokeLinecap="round" />
      <path d={`M${a} L${b}`} stroke="#f8fafc" strokeWidth="8" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform="translate(2 13)">
      {/* far arm */}
      {seg(S, eF, "#b91c1c", 5.2)}{seg(eF, H2, "#c9976d", 3.6)}
      {/* back leg */}
      <path d="M58 92 L50 108" stroke="#f1f5f9" strokeWidth="8.4" strokeLinecap="round" />
      {pad("50 108", "46 120")}
      <path d="M43 113 H50 M42.4 117 H49.4" stroke="#94a3b8" strokeWidth="1" />
      <path d="M41.6 120.6 H50 Q57 121 57.6 125.4 H41.6 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth=".8" />
      {/* front leg */}
      <path d="M58 92 L66 108" stroke="#f1f5f9" strokeWidth="8.4" strokeLinecap="round" />
      {pad("66 108", "68 120")}
      <path d="M63.4 113 H70.6 M63.6 117 H70.8" stroke="#94a3b8" strokeWidth="1" />
      <path d="M63.6 120.6 H72 Q79 121 79.6 125.4 H63.6 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth=".8" />
      {/* trousers */}
      <path d="M49 88 H67 L69 101 Q58 105 47 101 Z" fill="#f1f5f9" />
      <path d="M49 88 H67" stroke="#94a3b8" strokeWidth="1.2" />
      {/* body leans slightly forward */}
      <g transform="rotate(6 58 92)">
        <Neck />
        <path d="M49 92 Q46 72 51 60 Q58 55 66 60 Q70 74 67 92 Z" fill="#ef4444" />
        <path d="M49 92 Q46 72 51 60 Q54 58.6 56.6 58.4 Q52.6 74 54 92 Z" fill="#dc2626" />
        <path d="M60 64 Q63 76 62 91" stroke="rgba(255,255,255,.16)" strokeWidth="1.4" fill="none" />
        <path d="M52.4 59.6 Q58.6 65.6 65 59.6" stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <Head hair="#1f2937" />
        {/* helmet with face guard */}
        <path d="M52.4 49 Q48 31 61 30.2 Q73.4 30 71.2 40.6 Q66 37.6 60 38.4 Q55 39.4 55.4 46 Q54 48.4 52.4 49 Z" fill="#1e3a8a" />
        <path d="M55 35.4 Q61 32.2 68 34.4" stroke="rgba(255,255,255,.3)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M69 38.4 Q76.4 38.4 77 41.2 Q72.8 41.6 68.6 40.4 Z" fill="#1e3a8a" />
        <g stroke="#cbd5e1" strokeWidth=".7" fill="none" strokeLinecap="round">
          <path d="M76.2 41.4 Q78 49 70.4 56" />
          <path d="M72 41 Q73.6 48 68.6 55" />
          <path d="M76.6 45 H70.8 M76.6 48.6 H69.8 M75 52 H69" />
        </g>
      </g>
      {/* near arm */}
      {seg(S, eN, "#ef4444", 5.8)}{seg(eN, H1, "#e8b48a", 4)}
    </g>
  );
}

function BatGear({ swing }) {
  return (
    <g>
      <g transform="translate(70 100)">
        <g style={{ transform: `rotate(${swing ? 38 : -55}deg)`, transformOrigin: "0 0", transition: swing ? "transform .18s ease-out" : "transform .5s" }}>
          <rect x="-2.2" y="-18" width="4.4" height="20" rx="2" fill="#3f2a1a" />
          <path d="M-2.2 -6 H2.2 M-2.2 -10 H2.2 M-2.2 -14 H2.2" stroke="rgba(255,255,255,.25)" strokeWidth=".8" />
          <path d="M-2.4 -17 L2.4 -17 L6.6 -24 Q7.8 -49 6.2 -60 Q0 -62 -6.2 -60 Q-7.8 -49 -6.6 -24 Z" fill="#e3c286" stroke="#a07a3c" strokeWidth=".8" />
          <path d="M-1.6 -28 Q-2 -48 -1.4 -58 M2 -28 Q2.4 -48 2 -57" stroke="rgba(120,80,30,.35)" strokeWidth=".8" fill="none" />
          <path d="M-6.4 -57 Q0 -59 6.4 -57" stroke="#a07a3c" strokeWidth=".8" fill="none" />
        </g>
      </g>
      {/* gloves, drawn over the bat handle */}
      <ellipse cx="71.4" cy="96" rx="3" ry="3.4" fill="#f8fafc" stroke="#94a3b8" strokeWidth=".7" />
      <ellipse cx="70" cy="100.4" rx="3.2" ry="3.6" fill="#f8fafc" stroke="#94a3b8" strokeWidth=".7" />
    </g>
  );
}

function Stumps() {
  return (
    <g>
      {[14, 20, 26].map((x) => <rect key={x} x={x - 1.3} y="104" width="2.6" height="34" rx="1.2" fill="#f1d9a6" stroke="#b08947" strokeWidth=".6" />)}
      <rect x="14" y="102.4" width="6.4" height="2" rx="1" fill="#e2c07c" />
      <rect x="20" y="102.4" width="6.4" height="2" rx="1" fill="#e2c07c" />
    </g>
  );
}
function Bat() {
  const [aim, setAim] = useState("straight");
  const [pw, setPw] = useState(2);
  const [pos, setPos] = useState({ x: 322, y: 78 });
  const [run, setRun] = useState(false);
  const [swing, setSwing] = useState(false);
  const [hit, setHit] = useState(null);
  const sim = useRef(BAT0());
  useEffect(() => {
    if (!run) return;
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = Math.min(2, (now - last) / 16.7); last = now;
      const s = sim.current;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (!s.hit && s.x <= 102) { s.hit = true; s.vx = 2 + pw * 1.4; s.vy = AIM[aim]; setSwing(true); setHit({ pw, aim }); }
      if (s.y > 131 && s.vy > 0) { s.y = 131; s.vy *= -0.6; }
      setPos({ x: s.x, y: s.y });
      if (s.x > 352 || s.y < -15) { setRun(false); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]); // eslint-disable-line
  const bowl = () => { sim.current = BAT0(); setPos({ x: 322, y: 78 }); setSwing(false); setHit(null); setRun(true); };
  return (
    <section className="t61-section">
      <h2>Strike the ball</h2>
      <p>The ball is already moving towards you. Choose where to hit it and how hard, then bowl.</p>
      <div className="t61-lab">
        <Step l="Swing strength" v={pw} set={setPw} min={1} max={3} fmt={(v) => HIT[v - 1]} off={run} />
        <div className="t61-btns">
          {Object.keys(AIM).map((k) => (
            <button key={k} className={`t61-chip ${aim === k ? "is-on" : ""}`} aria-pressed={aim === k} disabled={run} onClick={() => setAim(k)}>Hit {AIMTXT[k]}</button>
          ))}
        </div>
        <div className="t61-tank">
        <svg className="t61-svg" viewBox="0 0 340 160" role="img" aria-label="A batter hitting an incoming ball">
  <rect y="138" width="340" height="22" fill="#166534" />
  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
    <rect key={i} x={i * 44} y="141" width="22" height="19" fill="rgba(255,255,255,.05)" />
  ))}
  <rect y="138" width="340" height="3" fill="#22c55e" />
  <line x1="6" y1="140.5" x2="96" y2="140.5" stroke="#f8fafc" strokeWidth="1.2" opacity=".8" />
  <Stumps />
  <Batter />
  <BatGear swing={swing} />
  {hit && pos.x < 200 && <g className="t61-fade"><Arrow x="108" y="78" len={14 + hit.pw * 9} /></g>}
  {pos.x < 345 && (
    <g>
      <ellipse cx={pos.x} cy="138" rx="6" ry="1.6" fill="rgba(0,0,0,.28)" opacity={pos.y < 130 ? 0.7 : 0.3} />
      <circle cx={pos.x} cy={pos.y} r="7" fill="#dc2626" stroke="#fecaca" />
      <path d={`M${pos.x - 5} ${pos.y - 2} Q${pos.x} ${pos.y + 1} ${pos.x + 5} ${pos.y - 2}`} stroke="#fff" strokeWidth=".9" fill="none" opacity=".85" />
      <path d={`M${pos.x - 5} ${pos.y + 2} Q${pos.x} ${pos.y + 5} ${pos.x + 5} ${pos.y + 2}`} stroke="#fff" strokeWidth=".9" fill="none" opacity=".85" />
    </g>
  )}
</svg>
        </div>
        <div className="t61-btns">
          <button className="t61-btn" disabled={run} onClick={bowl}>{hit ? "Bowl again" : "Bowl the ball"}</button>
        </div>
        <div className="t61-readout two" role="status">
          <div>Slow, moving towards the bat<small>before the hit</small></div>
          <div>{hit ? `${SPEEDTXT[hit.pw - 1]}, moving away, ${AIMTXT[hit.aim]}` : "..."}<small>after the hit</small></div>
        </div>
      </div>
      <div className="t61-callout">
        <b>Changing motion</b>
        When the bat struck the moving ball, the force of the bat changed both its <span className="t61-term">speed</span> and its <span className="t61-term">direction</span>. Hit it at a different angle or with a different strength and the ball moves differently.
      </div>
    </section>
  );
}


/* ---------- slide 4 · squeeze the lemon ---------- */


/* ---------- slide 4 · squeeze the lemon ---------- */
function SqueezeHand({ x, y, flip, rx, ry }) {
  // how far the lemon's side is from its widest point at height dy
  const edge = (dy) => rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) - rx;
  const rows = [
    { y: -20, h: 5.5, wrap: 13 },   // index
    { y: -9, h: 5.5, wrap: 17 },    // middle
    { y: 2, h: 5.3, wrap: 15 },     // ring
    { y: 13, h: 4.7, wrap: 10 },    // little
  ];
  const finger = (y, t, h) =>
    `M-50 ${y - h} L${t - 5} ${y - h + 1} Q${t + 1.5} ${y - h + 2} ${t + 1.5} ${y} Q${t + 1.5} ${y + h - 2} ${t - 5} ${y + h - 1} L-50 ${y + h} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      {/* sleeve and forearm */}
      <rect x="-220" y="-28" width="84" height="58" rx="10" fill="#3b82f6" />
      <rect x="-142" y="-28" width="10" height="58" rx="4" fill="#2563eb" />
      <path d="M-140 -21 L-104 -17 V19 L-140 24 Z" fill="url(#t61-skin)" />
      <path d="M-136 -14 L-106 -11" stroke="rgba(255,255,255,.3)" strokeWidth="1.4" strokeLinecap="round" />
      {/* base of the thumb (the thumb itself is behind the lemon) */}
      <path d="M-98 17 Q-72 38 -46 25 L-46 18 Z" fill="#d9a07a" stroke="#b9805a" strokeWidth=".7" />
      {/* back of the hand */}
      <path d="M-104 -17 Q-76 -31 -48 -27 L-46 24 Q-76 33 -104 19 Z" fill="url(#t61-skin)" stroke="#b9805a" strokeWidth=".7" />
      <path d="M-96 -10 L-50 -20 M-96 -1 L-50 -9 M-96 6 L-50 2 M-96 13 L-50 13" stroke="#b9805a" strokeWidth=".8" opacity=".35" strokeLinecap="round" fill="none" />
      {/* knuckles */}
      {rows.map((r) => (
        <circle key={r.y} cx="-49" cy={r.y} r={r.h + 0.4} fill="#efbd96" stroke="#b9805a" strokeWidth=".5" />
      ))}
      {/* fingers wrapped over the front of the lemon */}
      {rows.map((r) => {
        const t = edge(r.y) + r.wrap;
        return (
          <g key={r.y}>
            <path d={finger(r.y, t, r.h)} transform="translate(1.5 2.2)" fill="rgba(120,70,0,.3)" />
            <path d={finger(r.y, t, r.h)} fill="url(#t61-skin)" stroke="#b9805a" strokeWidth=".7" strokeLinejoin="round" />
            <path d={`M-28 ${r.y - r.h + 1.2} q2.2 ${r.h - 1.2} 0 ${2 * r.h - 2.4} M-14 ${r.y - r.h + 1.2} q2.2 ${r.h - 1.2} 0 ${2 * r.h - 2.4}`} stroke="#b9805a" strokeWidth=".7" fill="none" strokeLinecap="round" opacity=".7" />
            <ellipse cx={t - 6.5} cy={r.y} rx="4" ry={r.h - 2.4} fill="#f8ddca" stroke="#d9a98a" strokeWidth=".5" />
            <ellipse cx={t - 7.6} cy={r.y - 0.9} rx="1.5" ry=".8" fill="#fff" opacity=".7" />
          </g>
        );
      })}
    </g>
  );
}

function Lemon() {
  const [sq, setSq] = useState(0);
 const rx = 38 - sq * 0.11;
  const ry = 44 + sq * 0.12;
  const cy = 133 - ry;
  const squirt = sq > 55;
  const pressed = sq > 6;
  const alen = 10 + sq * 0.28;
  const state = sq < 8 ? "Original shape" : squirt ? "Out of shape, juice comes out" : "Shape is changing";
  
  return (
    <section className="t61-section">
      <h2>Squeeze the lemon</h2>
      <p>Drag the slider to squeeze the lemon between your hands. Watch what happens to its shape.</p>
      <div className="t61-lab">
        <div className="t61-tank" style={{ overflow: "hidden" }}>
          <svg className="t61-svg" viewBox="0 0 300 170" role="img" aria-label="A lemon being squeezed between two hands">
            <defs>
              <linearGradient id="t61-skin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f6d0ad" />
                <stop offset=".5" stopColor="#e6ae84" />
                <stop offset="1" stopColor="#c98b62" />
              </linearGradient>
              <radialGradient id="t61-lem" cx=".38" cy=".3" r=".85">
                <stop offset="0" stopColor="#fff39a" />
                <stop offset=".55" stopColor="#fde047" />
                <stop offset="1" stopColor="#e0a800" />
              </radialGradient>
            </defs>
            {/* table */}
            <rect x="40" y="140" width="220" height="8" rx="4" fill="#e2e8f0" />
            <rect x="60" y="148" width="180" height="4" fill="rgba(226,232,240,.3)" />
            <ellipse cx="150" cy="140" rx={rx + 12} ry="3" fill="rgba(0,0,0,.3)" />
            {/* lemon */}
            <circle cx="150" cy={cy - ry - 3} r="5" fill="url(#t61-lem)" stroke="#eab308" strokeWidth="2" />
            <circle cx="150" cy={cy + ry + 3} r="5" fill="url(#t61-lem)" stroke="#eab308" strokeWidth="2" />
            <ellipse cx="150" cy={cy} rx={rx} ry={ry} fill="url(#t61-lem)" stroke="#eab308" strokeWidth="2" />
            <ellipse cx={150 - rx * 0.35} cy={cy - ry * 0.45} rx={rx * 0.16} ry={ry * 0.22} fill="rgba(255,255,255,.5)" />
            {[[-0.3, 0.25], [0.25, -0.1], [0.12, 0.55], [-0.2, -0.3], [0.3, 0.4], [-0.1, 0.7]].map(([a, b], i) => (
              <circle key={i} cx={150 + rx * a} cy={cy + ry * b} r=".9" fill="rgba(161,98,7,.45)" />
            ))}
            {/* juice */}
            {squirt && [0, 1, 2, 3].map((i) => (
              <circle key={i} className="t61-drip" cx={150 + (i % 2 ? 1 : -1) * (rx * 0.5 + i * 3)} cy={cy + ry * 0.8} r="3" fill="#fef08a" style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
            {/* hands */}
            <SqueezeHand x={150 - rx} y={cy} rx={rx} ry={ry} />
            <SqueezeHand x={150 + rx} y={cy} rx={rx} ry={ry} flip />
            {/* force arrows */}
            {pressed && (
              <g>
                <Arrow x={150 - rx - alen - 22} y={cy - 44} len={alen} ang={0} />
                <Arrow x={150 + rx + alen + 22} y={cy - 44} len={alen} ang={180} />
              </g>
            )}
          </svg>
        </div>
        <label className="t61-slider">
          <span>Squeeze with your hands</span>
          <input type="range" min="0" max="100" value={sq} onChange={(e) => setSq(+e.target.value)} aria-label="Squeeze" />
        </label>
        <div className="t61-btns"><button className="t61-btn ghost" disabled={sq === 0} onClick={() => setSq(0)}>Let's go</button></div>
        <div className="t61-readout two" role="status">
          <div>{state}<small>the lemon</small></div>
          <div>{sq < 8 ? "No push" : sq < 40 ? "Small" : sq < 70 ? "Medium" : "Large"}<small>force on the lemon</small></div>
        </div>
        <div className="t61-meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={sq}><i style={{ width: `${sq}%` }} /></div>
        <p className="t61-hint">The bar shows how much the shape has changed.</p>
      </div>
      <div className="t61-callout">
        <b>Changing shape</b>
        A force can change the shape of an object. A lemon is squeezed out of its round shape by the forces applied by your hands.
      </div>
    </section>
  );
}
/* ---------- slide 5 · direction of forces ---------- */
function Pair({ mag }) {
  const A = mag ? ["N", "S"] : ["+", "−"];
  const [flip, setFlip] = useState(false);
  const right = flip ? A[0] : A[1];
  const other = right === A[0] ? A[1] : A[0];
  const same = right === A[0];
  const col = (l) => (l === A[0] ? "#ef4444" : "#3b82f6");
  const gap = same ? 90 : 8;
  const sl = { transform: `translateX(${-gap / 2}px)`, transition: "transform .6s" };
  const sr = { transform: `translateX(${gap / 2}px)`, transition: "transform .6s" };
  return (
    <div className="t61-lab inner">
      <div className="t61-tank">
        <svg className="t61-svg" viewBox="0 0 320 110" role="img" aria-label={mag ? "Two magnets" : "Two charged balls"}>
          {mag ? (
            <>
              <g style={sl}>
                <rect x="90" y="40" width="35" height="38" fill={col(A[1])} />
                <rect x="125" y="40" width="35" height="38" fill={col(A[0])} />
                <text x="107" y="64" textAnchor="middle" className="t61-big">{A[1]}</text>
                <text x="142" y="64" textAnchor="middle" className="t61-big">{A[0]}</text>
              </g>
              <g style={sr}>
                <rect x="160" y="40" width="35" height="38" fill={col(right)} />
                <rect x="195" y="40" width="35" height="38" fill={col(other)} />
                <text x="177" y="64" textAnchor="middle" className="t61-big">{right}</text>
                <text x="212" y="64" textAnchor="middle" className="t61-big">{other}</text>
              </g>
            </>
          ) : (
            <>
              <g style={sl}><circle cx="125" cy="59" r="24" fill={col(A[0])} /><text x="125" y="65" textAnchor="middle" className="t61-big">{A[0]}</text></g>
              <g style={sr}><circle cx="195" cy="59" r="24" fill={col(right)} /><text x="195" y="65" textAnchor="middle" className="t61-big">{right}</text></g>
            </>
          )}
          <g style={sl}><Arrow x={mag ? 125 : 125} y="22" len="30" ang={same ? 180 : 0} color="#fde68a" /></g>
          <g style={sr}><Arrow x={mag ? 195 : 195} y="22" len="30" ang={same ? 0 : 180} color="#fde68a" /></g>
        </svg>
      </div>
      <div className="t61-btns">
        <button className="t61-btn" onClick={() => setFlip(!flip)}>{mag ? "Flip the right-hand magnet" : "Change the right-hand charge"}</button>
      </div>
      <div className="t61-callout" role="status">
        <b>{same ? (mag ? "Like poles repel" : "Like charges repel") : (mag ? "Unlike poles attract" : "Unlike charges attract")}</b>
        {mag ? "This is the magnetic force. " : "This is the electrostatic force. "}The yellow arrows show the direction of the force on each one.
      </div>
    </div>
  );
}

function Friction() {
  return (
    <div className="t61-lab inner">
      <div className="t61-tank">
        <svg className="t61-svg" viewBox="0 0 320 110" role="img" aria-label="A sliding block with the friction arrow pointing backwards">
          <rect y="80" width="320" height="30" fill="#475569" />
          <path d={"M0 80 " + "l8 4 l8 -4 ".repeat(20)} fill="none" stroke="#64748b" strokeWidth="2" />
          <g className="t61-fric">
            <rect x="30" y="50" width="46" height="30" rx="3" fill="#f59e0b" />
            <Arrow x="53" y="38" len="38" color="#4ade80" />
            <text x="72" y="28" textAnchor="middle">Motion</text>
            <Arrow x="76" y="94" len="38" ang="180" />
            <text x="48" y="108" textAnchor="middle">Friction</text>
          </g>
        </svg>
      </div>
      <div className="t61-callout"><b>Friction</b>The force of friction acts on an object in a direction opposite to the direction of its motion.</div>
    </div>
  );
}

function Gravity() {
  return (
    <div className="t61-lab inner">
      <div className="t61-tank">
        <svg className="t61-svg" viewBox="0 0 320 130" role="img" aria-label="An apple falling towards the ground">
          <rect y="110" width="320" height="20" fill="#166534" />
          <text x="160" y="125" textAnchor="middle">Earth</text>
          <g className="t61-fall">
            <circle cx="160" cy="20" r="10" fill="#ef4444" />
            <rect x="159" y="6" width="2" height="5" fill="#92400e" />
            <Arrow x="160" y="34" len="32" ang="90" />
            <text x="206" y="52">Gravitational force</text>
          </g>
        </svg>
      </div>
      <div className="t61-callout"><b>Gravitational force</b>The Earth attracts objects towards itself. This force pulls the apple downwards.</div>
    </div>
  );
}

function Buoyancy() {
  return (
    <div className="t61-lab inner">
      <div className="t61-tank">
        <svg className="t61-svg" viewBox="0 0 320 140" role="img" aria-label="A ball rising in water">
          <rect x="90" y="30" width="140" height="100" fill="rgba(56,130,190,.4)" />
          <path className="t61-glass" d="M90 14 V130 H230 V14" />
          <g className="t61-rise">
            <circle cx="160" cy="108" r="11" fill="#fbbf24" />
            <Arrow x="160" y="92" len="32" ang="270" />
            <text x="178" y="74">Buoyant force</text>
          </g>
        </svg>
      </div>
      <div className="t61-callout"><b>Buoyant force</b>A liquid exerts an upward force on an object placed in it. Here it pushes the ball up.</div>
    </div>
  );
}

const TABS = [["Magnets", () => <Pair mag />], ["Charges", () => <Pair />], ["Friction", Friction], ["Gravity", Gravity], ["Buoyancy", Buoyancy]];
function Directions() {
  const [k, setK] = useState(0);
  const V = TABS[k][1];
  return (
    <section className="t61-section">
      <h2>Forces have a direction</h2>
      <p>Pick a situation and watch which way the force acts.</p>
      <div className="t61-callout">
        <b>Magnitude, direction and unit</b>
        Force is a physical quantity for which we must give its <span className="t61-term">direction</span> along with its <span className="t61-term">magnitude</span> and unit, just like position, displacement, velocity and acceleration.
      </div>
      <div className="t61-btns tabs" role="tablist">
        {TABS.map(([n], i) => (
          <button key={n} role="tab" aria-selected={k === i} className={`t61-chip ${k === i ? "is-on" : ""}`} onClick={() => setK(i)}>{n}</button>
        ))}
      </div>
      <V key={k} />
    </section>
  );
}

/* ---------- slide 6 · magnitude, direction, newton ---------- */
const DIRS = { left: [180, -1, 0, "←"], up: [270, 0, -1, "↑"], right: [0, 1, 0, "→"], down: [90, 0, 1, "↓"] };
function Builder() {
  const [d, setD] = useState("right");
  const [m, setM] = useState(3);
  const [moved, setMoved] = useState(null);
  const [ang, dx, dy] = DIRS[d];
  const len = 10 + m * 12;
  const md = moved ? DIRS[moved.d] : null;
  const tx = md ? md[1] * moved.m * 14 : 0, ty = md ? md[2] * moved.m * 14 : 0;
  return (
    <section className="t61-section">
      <h2>Build a force arrow</h2>
      <p>The arrow shows the direction of the force, and its length shows the magnitude. Choose both, then push the puck.</p>
      <div className="t61-lab">
        <div className="t61-btns">
          {Object.entries(DIRS).map(([k, v]) => (
            <button key={k} className={`t61-chip ${d === k ? "is-on" : ""}`} aria-label={`Direction ${k}`} aria-pressed={d === k} onClick={() => { setD(k); setMoved(null); }}>{v[3]}</button>
          ))}
        </div>
        <Step l="Magnitude" v={m} set={(v) => { setM(v); setMoved(null); }} min={1} max={5} fmt={(v) => `${v} N`} />
        <div className="t61-tank">
          <svg className="t61-svg" viewBox="0 0 340 180" role="img" aria-label="A puck on a table with a force arrow">
            <rect x="8" y="8" width="324" height="164" rx="10" fill="rgba(255,255,255,.06)" stroke="#e6f0f7" strokeWidth="2" />
            {moved && <line x1="170" y1="90" x2={170 + tx} y2={90 + ty} stroke="#fde68a" strokeWidth="2" strokeDasharray="5 5" />}
            <circle cx="170" cy="90" r="12" fill="none" stroke="rgba(230,240,247,.35)" strokeDasharray="3 3" />
            <circle cx="170" cy="90" r="12" fill="#f59e0b" stroke="#b45309" strokeWidth="2" style={{ transform: `translate(${tx}px, ${ty}px)`, transition: "transform .9s cubic-bezier(.15,.7,.3,1)" }} />
            {!moved && (
              <g>
                <Arrow x={170 + dx * 14} y={90 + dy * 14} len={len} ang={ang} />
                <text x={170 + dx * (14 + len / 2) + (dy !== 0 ? 22 : 0)} y={90 + dy * (14 + len / 2) + (dx !== 0 ? -12 : 4)} textAnchor="middle" className="t61-big">{m} N</text>
              </g>
            )}
          </svg>
        </div>
        <div className="t61-btns">
          <button className="t61-btn" disabled={!!moved} onClick={() => setMoved({ d, m })}>Apply force</button>
          <button className="t61-btn ghost" disabled={!moved} onClick={() => setMoved(null)}>Reset puck</button>
        </div>
        <div className="t61-readout" role="status">
          <div>{DIRS[d][3]} {d}<small>direction</small></div>
          <div>{m} N<small>magnitude</small></div>
          <div>{moved ? `${m} steps ${d}` : "..."}<small>effect on the puck</small></div>
        </div>
        <p className="t61-hint">Try the same push in a new direction. Then try a new strength in the same direction. The effect changes.</p>
      </div>
      <div className="t61-callout">
        <b>The newton</b>
        The SI unit of force is the <span className="t61-term">newton</span> (written with a small n) and its symbol is <span className="t61-term">N</span>. The magnitude of a force expresses its strength.
      </div>
      <div className="t61-callout">
        <b>Note</b>
        If either the magnitude or the direction, or both, of a force applied on an object changes, the effect of the force also changes.
      </div>
    </section>
  );
}

/* ---------- slide 7 · spring balance ---------- */
const MASSES = [0, 100, 200, 500, 1000];
function Spring() {
  const [mode, setMode] = useState("hang");
  const [mass, setMass] = useState(0);
  const [pull, setPull] = useState(0);
  const F = mode === "hang" ? +((mass * 9.8) / 1000).toFixed(1) : pull;
  const py = 28 + F * 14;
  const coils = 12;
  const pts = Array.from({ length: coils }, (_, i) => `${i % 2 ? 144 : 116} ${14 + ((py - 18) * (i + 1)) / coils}`);
  const spring = `M130 14 L${pts.join(" L")} L130 ${py}`;
  const bw = 22 + mass / 50, bh = 18 + mass / 70;
  return (
    <section className="t61-section">
      <h2>6.1.1 Measuring the magnitude of a force</h2>
      <p>Weight is the gravitational force with which the Earth pulls an object. A spring balance can measure weight, and it can measure the magnitude of any force you apply to its hook.</p>
      <div className="t61-lab">
        <div className="t61-btns">
          <button className={`t61-chip ${mode === "hang" ? "is-on" : ""}`} aria-pressed={mode === "hang"} onClick={() => setMode("hang")}>Hang a weight</button>
          <button className={`t61-chip ${mode === "pull" ? "is-on" : ""}`} aria-pressed={mode === "pull"} onClick={() => setMode("pull")}>Pull the hook</button>
        </div>
        <div className="t61-tank">
          <svg className="t61-svg tall" viewBox="0 0 260 290" role="img" aria-label="A spring balance">
            <line x1="130" y1={py} x2="130" y2={py + 44} stroke="#94a3b8" strokeWidth="4" />
            <circle cx="130" cy={py + 52} r="7" fill="none" stroke="#e6f0f7" strokeWidth="2.5" />
            <path d={spring} fill="none" stroke="#cbd5e1" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="96" y="8" width="68" height="176" rx="8" fill="rgba(255,255,255,.07)" stroke="#e6f0f7" strokeWidth="2.5" />
            {Array.from({ length: 11 }, (_, n) => (
              <g key={n}>
                <line x1="96" y1={28 + n * 14} x2={n % 2 ? 103 : 108} y2={28 + n * 14} stroke="#e6f0f7" strokeWidth="1.5" />
                {n % 2 === 0 && <text x="90" y={31 + n * 14} textAnchor="end">{n}</text>}
              </g>
            ))}
            <text x="60" y="14" textAnchor="middle">N</text>
            <line x1="100" y1={py} x2="160" y2={py} stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
            {mode === "hang" && mass > 0 && (
              <g>
                <line x1="130" y1={py + 59} x2="130" y2={py + 75} stroke="#94a3b8" strokeWidth="2" />
                <rect x={130 - bw / 2} y={py + 75} width={bw} height={bh} rx="3" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
                <text x="130" y={py + 75 + bh / 2 + 3} textAnchor="middle" style={{ fill: "#451a03" }}>{mass >= 1000 ? "1 kg" : `${mass} g`}</text>
              </g>
            )}
            {mode === "pull" && pull > 0 && (
              <g>
                <Arrow x="130" y={py + 62} len={10 + pull * 6} ang="90" />
                <text x="146" y={py + 78 + pull * 3}>Your pull</text>
              </g>
            )}
          </svg>
        </div>
        {mode === "hang" ? (
          <div className="t61-btns">
            {MASSES.map((g) => (
              <button key={g} className={`t61-chip ${mass === g ? "is-on" : ""}`} aria-pressed={mass === g} onClick={() => setMass(g)}>{g === 0 ? "No weight" : g === 1000 ? "1 kg" : `${g} g`}</button>
            ))}
          </div>
        ) : (
          <Step l="Pull" v={pull} set={setPull} min={0} max={10} fmt={(v) => `${v} N`} />
        )}
        <div className="t61-readout two" role="status">
          <div>{F.toFixed(1)} N<small>reading on the balance</small></div>
          <div>{mode === "hang" ? "Weight of the object" : "Force of your pull"}<small>what it measures</small></div>
        </div>
      </div>
      <div className="t61-callout">
        <b>Measuring a force</b>
        If you pull on the free end of a spring balance, it measures the <span className="t61-term">force</span> with which you pull on the spring inside it. So it measures the magnitude of a force in newtons, not just the weight of an object.
      </div>
    </section>
  );
}

/* ---------- shell ---------- */
const SL = [
  { tag: "6.1", title: "6.1 The Concept of Force", sub: "What makes things start, stop or change their motion?", C: Canoe },
  { tag: "6.1", title: "A force can start motion", sub: "Kick the ball", C: Kick },
  { tag: "6.1", title: "A force can change motion", sub: "Strike the ball", C: Bat },
  { tag: "6.1", title: "A force can change shape", sub: "Squeeze the lemon", C: Lemon },
  { tag: "6.1", title: "How forces act", sub: "Every force has a direction", C: Directions },
  { tag: "6.1", title: "Magnitude and the newton", sub: "Build a force arrow", C: Builder },
  { tag: "6.1.1", title: "Measuring the magnitude of a force", sub: "The spring balance", C: Spring },
];

export default function Topic61() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (n) => { if (n < 0 || n >= SL.length) return; setDir(n > i ? 1 : -1); setI(n); };
  const S = SL[i], C = S.C;
  return (
    <div className="t61-page">
      <header className="t61-hero">
        <span className="t61-tag">{S.tag}</span>
        <h1>{S.title}</h1>
        <p>{S.sub}</p>
      </header>
      <nav className="t61-bars" aria-label="Slides">
        {SL.map((s, k) => <button key={k} className={`t61-bar ${k === i ? "now" : ""}`} aria-label={`Slide ${k + 1}: ${s.title}`} aria-current={k === i ? "step" : undefined} onClick={() => go(k)} />)}
      </nav>
      <main className="t61-slide" key={i} style={{ "--dir": dir }}><C /></main>
      <footer className="t61-footer">
        <button className="t61-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
        <span className="t61-hint">{i + 1} / {SL.length}</span>
        <button className="t61-btn" disabled={i === SL.length - 1} onClick={() => go(i + 1)}>Next</button>
      </footer>
    </div>
  );
}