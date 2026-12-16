import { useState, useEffect, useRef } from "react";
import "./6.6 Force.css";

/* ---------- shared helpers ---------- */
const Defs = () => (
  <defs>
    <marker id="t66r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 0L10 5L0 10z" fill="#22c55e" />
    </marker>
    <marker id="t66g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M0 0L10 5L0 10z" fill="#22c55e" />
    </marker>
  </defs>
);
// c = "r" (action, red) or "g" (reaction, green)
const Arr = ({ x1, y1, x2, y2, c = "r", t, tx, ty, a = "middle" }) => (
  <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#22c55e" strokeWidth="4" markerEnd={`url(#t66${c})`} className="t66-arr" />
    {t && <text x={tx ?? (x1 + x2) / 2} y={ty ?? y1 - 8} textAnchor={a}>{t}</text>}
  </g>
);
const Key = ({ title, children }) => (
  <div className="t66-key"><b>{title}</b><p>{children}</p></div>
);
const Note = ({ title = "Note", children }) => (
  <div className="t66-note"><b>{title}</b>{children}</div>
);
const Tabs = ({ items, value, onChange }) => (
  <div className="t66-tabs">
    {items.map(([k, l]) => (
      <button key={k} className={"t66-btn t66-ghost" + (value === k ? " on" : "")} onClick={() => onChange(k)}>{l}</button>
    ))}
  </div>
);

function Quiz({ items }) {
  const [pick, setPick] = useState({});
  return items.map((it, i) => {
    const p = pick[i];
    return (
      <div className="t66-q" key={i}>
        <h3><span className="t66-num">{i + 1}</span>{it.q}</h3>
        <div className="t66-opts">
          {it.o.map((o, j) => (
            <button key={j} className={"t66-option" + (p === j ? " on" : "")} onClick={() => setPick({ ...pick, [i]: j })}>{o}</button>
          ))}
        </div>
        {p != null && (
          <div className={"t66-status " + (p === it.a ? "ok" : "no")}>{p === it.a ? "Correct! " : "Not quite. "}{it.w}</div>
        )}
      </div>
    );
  });
}
function useTween(target, ms = 1100) {
  const [v, setV] = useState(target);
  const ref = useRef(target);
  useEffect(() => {
    let raf, t0;
    const from = ref.current;
    const step = (t) => {
      t0 = t0 ?? t;
      const k = Math.min((t - t0) / ms, 1);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ref.current = from + (target - from) * e;
      setV(ref.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

// elbow position for a two-bone arm (elbow bends downward)
function elbow(sx, sy, hx, hy, l1 = 70, l2 = 68) {
  const d = Math.min(Math.hypot(hx - sx, hy - sy), l1 + l2 - 0.01);
  const a = Math.atan2(hy - sy, hx - sx);
  const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [sx + l1 * Math.cos(a + A), sy + l1 * Math.sin(a + A)];
}

/* ---------- Slide 1: Activity 6.5 ---------- */
function S1() {
  const [m, setM] = useState(null);
  const dx = useTween(m === "push" ? -28 : m === "pull" ? 22 : 0);
  const CX = 250, K = 1.1, L1 = 60, L2 = 54;   // chair x, body scale, arm bone lengths
  const HX = 366, HY = 129;                     // contact point on the table edge

  // contact point in the person's own (scaled) coordinates
  const px = (HX - (CX + dx)) / K, py = 205 - (205 - HY) / K;

  // hand stays on the table until the arm is fully straight, then it lets go
  const reach = (sx, sy, hx, hy) => {
    const d = Math.hypot(hx - sx, hy - sy), mx = L1 + L2 - 0.5;
    if (d <= mx) return [hx, hy];
    const k = mx / d;
    return [sx + (hx - sx) * k, sy + (hy - sy) * k];
  };
  const makeArm = (sx, sy, oy) => {
    const [hx, hy] = reach(sx, sy, px, py + oy);
    const [ex, ey] = elbow(sx, sy, hx, hy, L1, L2);
    return { sx, sy, hx, hy, ex, ey };
  };
  const drawArm = (a, sleeve, skin) => (
    <g>
      <line x1={a.sx} y1={a.sy} x2={a.ex} y2={a.ey} stroke={sleeve} strokeWidth="14" strokeLinecap="round" />
      <line x1={a.ex} y1={a.ey} x2={a.hx} y2={a.hy} stroke={skin} strokeWidth="9" strokeLinecap="round" />
      <circle cx={a.ex} cy={a.ey} r="4.5" fill={skin} />
      <ellipse cx={a.hx - 1} cy={a.hy} rx="7" ry="6" fill={skin} />
    </g>
  );
  const near = makeArm(6, 98, 0), far = makeArm(0, 97, 5);
  const gx = CX + dx;

  return (
    <>
      <h2>Activity 6.5: Let us explore</h2>
      <p>Recall (Grade 8, Curiosity, Ch. 5): for a force to act, at least two objects must interact. Kick a ball and you feel the ball push back on your foot. Now sit on a wheeled chair with your legs raised and push, then pull, a heavy table.</p>
      <div className="t66-tank">
        <svg className="t66-svg" viewBox="0 0 640 240">
          <Defs />
          <defs>
            <linearGradient id="t66floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#475569" /><stop offset="1" stopColor="#1e293b" /></linearGradient>
            <linearGradient id="t66wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d97706" /><stop offset="1" stopColor="#92400e" /></linearGradient>
            <linearGradient id="t66shirt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#be185d" /><stop offset="1" stopColor="#f472b6" /></linearGradient>
            <linearGradient id="t66metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#64748b" /><stop offset=".5" stopColor="#e2e8f0" /><stop offset="1" stopColor="#64748b" /></linearGradient>
            <radialGradient id="t66skin" cx=".4" cy=".35"><stop offset="0" stopColor="#ffe2c6" /><stop offset="1" stopColor="#e3ac80" /></radialGradient>
          </defs>

          {/* floor */}
          <rect x="0" y="205" width="640" height="35" fill="url(#t66floor)" />
          <line x1="0" y1="205" x2="640" y2="205" stroke="#64748b" />
          <ellipse cx="468" cy="208" rx="115" ry="5" fill="#000" opacity=".35" />

          {/* heavy table */}
          <rect x="378" y="136" width="9" height="69" fill="#7c2d12" />
          <rect x="552" y="136" width="9" height="69" fill="#7c2d12" />
          <rect x="368" y="122" width="200" height="14" rx="3" fill="url(#t66wood)" />
          <rect x="368" y="122" width="200" height="3" rx="1.5" fill="#fbbf24" opacity=".5" />

          {/* chair + person (one group, rolls together) */}
          <g transform={`translate(${gx},205) scale(${K}) translate(0,-205)`}>
            <ellipse cx="0" cy="206" rx="56" ry="5" fill="#000" opacity=".4" />

            {/* chair: backrest, base, gas lift, casters */}
            <rect x="-46" y="72" width="14" height="62" rx="7" fill="#1e293b" />
            <path d="M-38 132 L-22 152" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
            <path d="M0 188 L-44 198 M0 188 L44 198 M0 188 L-22 201 M0 188 L22 201" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            {[[-44, 200], [44, 200], [-22, 201], [22, 201]].map(([x, y], i) => (
              <g key={i}><circle cx={x} cy={y} r="5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" /><circle cx={x} cy={y} r="1.5" fill="#94a3b8" /></g>
            ))}
            <rect x="-5" y="158" width="10" height="32" fill="url(#t66metal)" />

            {/* far arm + far leg (behind the body) */}
            {drawArm(far, "#9d174d", "#c98f66")}
            <line x1="-8" y1="140" x2="44" y2="134" stroke="#1e3a8a" strokeWidth="22" strokeLinecap="round" />
            <line x1="44" y1="134" x2="66" y2="170" stroke="#1e3a8a" strokeWidth="15" strokeLinecap="round" />
            <path d="M58 168 L76 168 Q90 170 90 180 L58 180 Z" fill="#cbd5e1" />

            {/* seat */}
            <rect x="-40" y="148" width="82" height="13" rx="7" fill="#1e293b" />
            <rect x="-36" y="149" width="72" height="3" rx="1.5" fill="#475569" />

            {/* hips (smaller, so the lap doesn't puff out) */}
            <ellipse cx="-12" cy="150" rx="13" ry="8" fill="#1e3a8a" />

            {/* torso: straight back, defined chest, flat belly, no flare at the hem */}
            <path d="M-23 152 C-24 138 -23 122 -19 108 C-16 98 -8 91 1 91 C12 91 19 97 21 107 C22 115 20 122 18 128 C17 136 18 144 19 152 Z" fill="url(#t66shirt)" />

            {/* back shading, soft side shading at the waist, chest highlight */}
            <path d="M-23 152 C-24 138 -23 122 -19 108 C-16 98 -10 92 -5 91 C-12 106 -13 130 -11 152 Z" fill="#831843" opacity=".3" />
            <path d="M18 128 C17 136 18 144 19 152 L12 152 C12 144 12 136 14 128 Z" fill="#9d174d" opacity=".25" />
            <path d="M12 99 C18 104 20 111 19 118" stroke="#fbcfe8" strokeWidth="2.5" fill="none" opacity=".4" strokeLinecap="round" />

            {/* gentle sitting creases, shirt hem, collar, shoulder joint */}
            <path d="M-4 135 Q4 138 13 135" stroke="#9d174d" strokeWidth="1.4" fill="none" opacity=".45" strokeLinecap="round" />
            <path d="M-23 151 Q-2 155 19 151" stroke="#9d174d" strokeWidth="1.6" fill="none" opacity=".5" strokeLinecap="round" />
            <path d="M-3 92 Q5 102 14 94" stroke="#fce7f3" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <circle cx="6" cy="98" r="9" fill="#db2777" />

            {/* near leg (jeans + shoe) */}
            <line x1="-10" y1="144" x2="42" y2="140" stroke="#1d4ed8" strokeWidth="24" strokeLinecap="round" />
            <line x1="42" y1="140" x2="58" y2="176" stroke="#2563eb" strokeWidth="17" strokeLinecap="round" />
            <path d="M50 174 L70 174 Q86 176 86 187 L50 187 Z" fill="#f8fafc" />
            <path d="M50 187 L86 187" stroke="#94a3b8" strokeWidth="2.5" />

            {/* neck (with soft shadow under the jaw) */}
            <path d="M-2 72 L-1 96 L13 96 L12 74 Z" fill="#d99a6c" />
            <path d="M-2 76 Q6 85 12 76 L12 74 L-2 72 Z" fill="#a8683f" opacity=".45" />

            {/* bun behind the head */}
            <circle cx="-12" cy="46" r="9" fill="#1c1917" />
            <circle cx="-14" cy="44" r="3" fill="#57534e" opacity=".6" />

            {/* head: one profile outline (forehead, brow, nose, lips, chin, jaw) */}
            <path d="M-8 56 C-8 44 0 40 8 40 C16 40 21 46 21 54 C21 56 20 57 21 59 C23 62 27 64 28 66 C28 68 25 69 23 69 C23 70 24 71 23 72 C23 73 24 74 22 75 C22 77 20 79 16 79 C6 79 -4 74 -7 66 C-8 62 -8 59 -8 56 Z" fill="url(#t66skin)" />

            {/* hair + fringe */}
            <path d="M-9 58 C-13 40 2 34 14 38 C20 40 22 45 21 50 C17 45 9 44 3 50 C1 55 1 60 -1 66 C-5 68 -8 64 -9 58 Z" fill="#1c1917" />
            <path d="M6 38 C12 38 18 41 20 46 C14 43 9 43 4 46 Z" fill="#44403c" opacity=".55" />

            {/* ear */}
            <ellipse cx="0" cy="63" rx="3.5" ry="5.5" fill="#e3ac80" stroke="#b97d52" strokeWidth="1" />

            {/* eyebrow + eye */}
            <path d="M10 50 Q15 47.5 20 49.5" stroke="#1c1917" strokeWidth="2" fill="none" strokeLinecap="round" />
            <ellipse cx="15" cy="54.5" rx="3.2" ry="2.4" fill="#fff" />
            <circle cx="16.2" cy="54.6" r="1.8" fill="#3b2314" />
            <circle cx="16.8" cy="54" r=".6" fill="#fff" />
            <path d="M11.5 53 Q15 51 18.5 53" stroke="#1c1917" strokeWidth="1.2" fill="none" />

            {/* cheek blush, nostril, lips */}
            <circle cx="10" cy="65" r="5" fill="#fb7185" opacity=".25" />
            <path d="M23.5 67.2 Q25 67.8 26 66.6" stroke="#9a6a45" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            <path d="M17 73 Q20.5 74 23 72.5" stroke="#9f1239" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M18 74 Q21 76.5 22.5 74.5 Z" fill="#e11d48" opacity=".7" />

            {/* near arm (in front of everything) */}
            {drawArm(near, "#db2777", "#e3ac80")}
          </g>

          {/* force arrows */}
          {m && (
            <>
              <Arr c="r" t="Force on table by the girl"
                x1={m === "push" ? 410 : 500} x2={m === "push" ? 500 : 410} y1="100" y2="100" tx="455" ty="86" />
              <Arr c="g" t="Force on the girl by the table"
                x1={m === "push" ? gx - 30 : gx + 40} x2={m === "push" ? gx - 110 : gx + 120} y1="30" y2="30" tx={m === "push" ? gx - 70 : gx + 80} ty="16" />
            </>
          )}
        </svg>
      </div>
      <div className="t66-row">
        <button className="t66-btn" onClick={() => setM("push")}>Push the table away</button>
        <button className="t66-btn" onClick={() => setM("pull")}>Pull the table toward you</button>
        <button className="t66-btn t66-ghost" onClick={() => setM(null)}>Reset</button>
      </div>
      <p className="t66-say">{!m ? "Try both and watch the chair." : m === "push" ? "You push the table forward, the chair rolls backward." : "You pull the table toward you, the chair rolls toward the table."}</p>
      <Key title="What can we conclude?">Each time you apply a force on the table, the table applies a force on you in the opposite direction.</Key>
    </>
  );
}

/* ---------- Slide 2: walking, cycling ---------- */
// knee bends FORWARD (for a person facing right)
function kneeFwd(sx, sy, hx, hy, l1, l2) {
  const d = Math.min(Math.hypot(hx - sx, hy - sy), l1 + l2 - 0.01);
  const a = Math.atan2(hy - sy, hx - sx);
  const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [sx + l1 * Math.cos(a - A), sy + l1 * Math.sin(a - A)];
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// smooth keyframe interpolation: kf(progress, [[time, value], ...])
const kf = (p, pts) => {
  if (p <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (p <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      let u = (p - a) / (b - a);
      u = u * u * (3 - 2 * u);
      return va + (vb - va) * u;
    }
  }
  return pts[pts.length - 1][1];
};
function S2() {
  const [s, setS] = useState("grip");
  const [go, setGo] = useState(false);
  const [p, setP] = useState(0);                       // progress 0 → 1
  const ice = s === "ice";

  useEffect(() => {
    if (!go) { setP(0); return; }
    let raf, t0;
    const dur = ice ? 4800 : 4600;
    const f = (t) => {
      t0 = t0 ?? t;
      const k = Math.min((t - t0) / dur, 1);
      setP(k);
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [go, ice]);

  const K = 1.2, S = 24, HIP = 112, B = 46, GY = 200;
  const TOTAL = 4 * Math.PI;
  const ph = p * TOTAL;
  const ramp = go && !ice ? Math.min(1, ph / 0.7, (TOTAL - ph) / 0.7) : 0;

  const foot = (phi) => {
    const q = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (q < Math.PI) return [S * (1 - (2 * q) / Math.PI), 0];
    const u = (q - Math.PI) / Math.PI;
    return [S * (-1 + 2 * u), 16 * Math.sin(Math.PI * u)];
  };

  let bx, A, Bf, aNear, aFar, hipX = 0, hipY = HIP, th = 0, shake = 0;
  const shards = [];

  if (!ice) {
    bx = 110 + ((K * 2 * S) / Math.PI) * ph;
    const a = foot(ph), b = foot(ph + Math.PI);
    A = [a[0] * ramp + 7 * (1 - ramp), a[1] * ramp];
    Bf = [b[0] * ramp - 7 * (1 - ramp), b[1] * ramp];
    aNear = 0.1 - 0.5 * Math.cos(ph) * ramp;
    aFar = 0.1 + 0.5 * Math.cos(ph) * ramp;
  } else {
    bx = 200 + kf(p, [[0, 0], [0.55, 0], [0.75, 16], [0.9, 42], [1, 54]]);       // keeps sliding after landing
    th = kf(p, [[0, 0], [0.1, 0.03], [0.22, -0.14], [0.34, -0.22], [0.46, 0.2], [0.6, 0.7], [0.72, 1.15], [0.8, 1.3], [0.9, 1.38], [1, 1.38]]);
    hipY = kf(p, [[0, HIP], [0.1, HIP], [0.22, 120], [0.34, 130], [0.46, 132], [0.6, 140], [0.72, 152], [0.8, 160], [0.9, 184], [1, 188]]);
    hipX = kf(p, [[0, 0], [0.22, 0], [0.46, 10], [0.6, 24], [0.72, 34], [0.8, 40], [0.9, 46], [1, 48]]);
    A = [kf(p, [[0, 7], [0.1, 7], [0.22, -18], [0.34, -48], [0.5, -62], [0.7, -66], [1, -66]]), 0];   // slipping foot
    Bf = [kf(p, [[0, -7], [0.12, -7], [0.22, 14], [0.34, 26], [0.5, 16], [0.62, -10], [0.75, -40], [0.9, -55], [1, -58]]),
          kf(p, [[0, 0], [0.12, 0], [0.22, 10], [0.34, 20], [0.5, 14], [0.62, 22], [0.72, 24], [0.85, 6], [1, 0]])];  // other leg kicks up
    aNear = kf(p, [[0, 0.1], [0.1, 0], [0.2, -1.2], [0.32, -2.5], [0.46, -0.6], [0.58, 2.2], [0.68, 1.5], [0.76, 0.5], [0.82, 0.2], [1, 0.2]]);
    aFar  = kf(p, [[0, 0.1], [0.1, 0.1], [0.2, -0.8], [0.32, -2.1], [0.46, -0.3], [0.58, 2.4], [0.68, 1.6], [0.76, 0.6], [0.82, 0.3], [1, 0.3]]);

    // impact: screen shake + flying ice shards (hands at 0.80, body at 0.90)
    [[0.8, 80], [0.9, 30]].forEach(([t0, off]) => {
      const u = (p - t0) / 0.14;
      if (u > 0 && u < 1) {
        shake += 4 * Math.sin(u * 22) * (1 - u);
        for (let i = 0; i < 8; i++) {
          shards.push({
            x: bx + K * (hipX + off) + (i - 3.5) * u * 20,
            y: 203 - 70 * u * (1 - u) * (0.5 + 0.25 * (i % 3)),
            r: 2.8 * (1 - u) + 0.8, o: 1 - u,
          });
        }
      }
    });
  }
  const lie = clamp(th / 1.38, 0, 1);
  const UP = `translate(${hipX},${hipY - HIP}) rotate(${(th * 180) / Math.PI} 0 ${HIP})`;

  // two-bone leg: knee picks the natural bend
  const leg = (f, c1, c2) => {
    const rx = f[0] - hipX, ay = 205 - f[1] - 6, dy = ay - hipY;
    const d = Math.hypot(rx, dy), k = d > 91.5 ? 91.5 / d : 1;
    const ax = hipX + rx * k, ayy = hipY + dy * k;
    const cand = (sg) => {
      const dd = Math.min(Math.hypot(ax - hipX, ayy - hipY), 2 * B - 0.01);
      const a = Math.atan2(ayy - hipY, ax - hipX), An = Math.acos(clamp(dd / (2 * B), -1, 1));
      return [hipX + B * Math.cos(a + sg * An), hipY + B * Math.sin(a + sg * An)];
    };
    let [kx, ky] = cand(-1);
    if (Math.abs(ax - hipX) > Math.abs(ayy - hipY)) {
      const [k2x, k2y] = cand(1);
      if (k2y < ky) { kx = k2x; ky = k2y; }
    }
    return (
      <g>
        <line x1={hipX} y1={hipY} x2={kx} y2={ky} stroke={c1} strokeWidth="17" strokeLinecap="round" />
        <line x1={kx} y1={ky} x2={ax} y2={ayy} stroke={c2} strokeWidth="13" strokeLinecap="round" />
        <path d={`M${ax - 5} ${ayy - 3} L${ax + 5} ${ayy - 3} Q${ax + 18} ${ayy} ${ax + 18} ${ayy + 6} L${ax - 6} ${ayy + 6} Z`} fill="#f8fafc" />
        <line x1={ax - 6} y1={ayy + 6} x2={ax + 18} y2={ayy + 6} stroke="#1e293b" strokeWidth="3" strokeDasharray="2 2" />
      </g>
    );
  };

  // arm in world frame: angle 0 = hanging down, +π/2 = forward, ±π = up. Hand plants on the ice.
  const arm = (a, c1, c2) => {
    const sx = hipX + 2 * Math.cos(th) + 36 * Math.sin(th);
    const sy = hipY + 2 * Math.sin(th) - 36 * Math.cos(th);
    let ex = sx + 30 * Math.sin(a), ey = sy + 30 * Math.cos(a);
    let hx = ex + 28 * Math.sin(a + 0.4), hy = ey + 28 * Math.cos(a + 0.4);
    if (hy > GY) {
      const tx = hx, ty = GY;
      const d = clamp(Math.hypot(tx - sx, ty - sy), 6, 57.5), ang = Math.atan2(ty - sy, tx - sx);
      const Ang = Math.acos(clamp((900 + d * d - 784) / (60 * d), -1, 1));
      const e1 = [sx + 30 * Math.cos(ang + Ang), sy + 30 * Math.sin(ang + Ang)];
      const e2 = [sx + 30 * Math.cos(ang - Ang), sy + 30 * Math.sin(ang - Ang)];
      [ex, ey] = e1[1] < e2[1] ? e1 : e2;                       // elbow points up
      hx = sx + Math.cos(ang) * d; hy = sy + Math.sin(ang) * d;
    }
    return (
      <g>
        <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={c1} strokeWidth="13" strokeLinecap="round" />
        <line x1={ex} y1={ey} x2={hx} y2={hy} stroke={c2} strokeWidth="9" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r="5" fill={c2} />
      </g>
    );
  };
  const steps = Math.min(4, Math.floor(ph / Math.PI));
  const footWorldX = bx + K * A[0];

  return (
    <>
      <h2>Walking, running and cycling</h2>
      <p>On a bicycle you push the ground backward with your feet; the ground pushes you and the bicycle forward. Walking works the same way: your foot pushes the ground backward, and the ground applies an opposite force on your foot. That forward force is friction, so here friction helps you move.</p>
      <Tabs value={s} onChange={(v) => { setS(v); setGo(false); }} items={[["grip", "Grooved sole, dry floor"], ["ice", "Wet floor / ice"]]} />
      <div className="t66-tank">
        <svg className="t66-svg" viewBox="0 -25 640 315">
          <Defs />
          <defs>
            <linearGradient id="t66shirt2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#be185d" /><stop offset="1" stopColor="#f472b6" /></linearGradient>
            <radialGradient id="t66skin2" cx=".4" cy=".35"><stop offset="0" stopColor="#ffe2c6" /><stop offset="1" stopColor="#e3ac80" /></radialGradient>
          </defs>

          <g transform={`translate(0,${shake})`}>
            {/* ground */}
            <rect x="0" y="205" width="640" height="85" fill={ice ? "#bae6fd" : "#78716c"} />
            <line x1="0" y1="205" x2="640" y2="205" stroke={ice ? "#e0f2fe" : "#a8a29e"} strokeWidth="2" />
            {ice
              ? <path d="M40 215 L120 211 M300 218 L420 213 M520 212 L600 216" stroke="#fff" strokeWidth="3" opacity=".7" strokeLinecap="round" />
              : <path d="M30 215 h40 M110 222 h50 M250 214 h60 M380 221 h50 M520 214 h60" stroke="#57534e" strokeWidth="3" strokeLinecap="round" />}

            {/* scratch streak left by the slipping foot */}
            {ice && go && <line x1={200 + K * 7} y1="207" x2={footWorldX} y2="207" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85" />}

            <ellipse cx={bx + K * (12 + (hipX + 10) * lie)} cy="206" rx={48 + 75 * lie} ry="5" fill="#000" opacity=".3" />

            {/* person */}
            <g transform={`translate(${bx},205) scale(${K}) translate(0,-205)`}>
              {arm(aFar, "#9d174d", "#c98f66")}
              {leg(Bf, "#1e3a8a", "#1e3a8a")}

              <g transform={UP}>
                {/* torso */}
                <path d="M-12 120 C-14 104 -13 88 -9 77 C-6 70 -1 67 4 68 C11 69 14 76 14 86 C15 96 13 106 12 120 Z" fill="url(#t66shirt2)" />
                <path d="M-12 120 C-14 104 -13 88 -9 77 C-7 72 -4 68 -1 67 C-7 86 -8 104 -6 120 Z" fill="#831843" opacity=".3" />
                <path d="M-3 69 Q5 80 12 71" stroke="#fce7f3" strokeWidth="2" fill="none" strokeLinecap="round" />
                <ellipse cx="0" cy={HIP} rx="12" ry="7" fill="#1d4ed8" />
                <circle cx="2" cy="76" r="7" fill="#db2777" />
              </g>

              {leg(A, "#1d4ed8", "#2563eb")}

              <g transform={UP}>
                {/* neck */}
                <path d="M-3 54 L-2 72 L7 72 L6 56 Z" fill="#d99a6c" />
                {/* head (profile); lifts up when she lies on the ice */}
                <g transform={`rotate(${-lie * 55} 2 70)`}>
                  <g transform="translate(-5 -2) scale(.8)">
                    <circle cx="-12" cy="46" r="9" fill="#1c1917" />
                    <path d="M-8 56 C-8 44 0 40 8 40 C16 40 21 46 21 54 C21 56 20 57 21 59 C23 62 27 64 28 66 C28 68 25 69 23 69 C23 70 24 71 23 72 C23 73 24 74 22 75 C22 77 20 79 16 79 C6 79 -4 74 -7 66 C-8 62 -8 59 -8 56 Z" fill="url(#t66skin2)" />
                    <path d="M-9 58 C-13 40 2 34 14 38 C20 40 22 45 21 50 C17 45 9 44 3 50 C1 55 1 60 -1 66 C-5 68 -8 64 -9 58 Z" fill="#1c1917" />
                    <ellipse cx="0" cy="63" rx="3.5" ry="5.5" fill="#e3ac80" stroke="#b97d52" strokeWidth="1" />
                    <path d={ice && p > 0.15 ? "M10 47 Q15 44 20 47" : "M10 50 Q15 47.5 20 49.5"} stroke="#1c1917" strokeWidth="2" fill="none" strokeLinecap="round" />
                    <ellipse cx="15" cy="54.5" rx="3.2" ry={ice && p > 0.15 ? 3.4 : 2.4} fill="#fff" />
                    <circle cx="16.2" cy="54.6" r="1.8" fill="#3b2314" />
                    <circle cx="16.8" cy="54" r=".6" fill="#fff" />
                    <circle cx="10" cy="65" r="5" fill="#fb7185" opacity=".25" />
                    <path d="M23.5 67.2 Q25 67.8 26 66.6" stroke="#9a6a45" strokeWidth="1.2" fill="none" strokeLinecap="round" />
                    {ice && p > 0.15
                      ? <ellipse cx="20.5" cy="73.5" rx="3" ry="3.6" fill="#7f1d1d" />
                      : <path d="M17 73 Q20.5 74 23 72.5" stroke="#9f1239" strokeWidth="1.6" fill="none" strokeLinecap="round" />}
                  </g>
                </g>
              </g>

              {arm(aNear, "#db2777", "#e3ac80")}
            </g>

            {/* ice shards */}
            {shards.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.r} fill="#e0f2fe" opacity={c.o} />)}
          </g>

          {/* force arrows on a dark strip so labels stay readable */}
          {go && (
            <>
              <rect x="0" y="228" width="640" height="62" fill="#0f172a" opacity=".6" />
              <Arr c="r" x1="380" y1="246" x2="300" y2="246" t="Foot pushes ground backward" tx="290" ty="250" a="end" />
              {!ice && <Arr c="g" x1="300" y1="272" x2="380" y2="272" t="Ground (friction) pushes foot forward" tx="390" ty="276" a="start" />}
            </>
          )}
        </svg>
      </div>
      {go && !ice && <div className="t66-stats"><b className="cool">Steps: {steps} / 4</b></div>}
      <div className="t66-row">
        <button className="t66-btn" onClick={() => setGo(true)} disabled={go}>{ice ? "Try to step" : "Push the ground backward"}</button>
        <button className="t66-btn t66-ghost" onClick={() => setGo(false)}>Reset</button>
      </div>
      <p className="t66-say">
        {!go ? "Press the button to take a few steps."
          : ice ? (p < 0.3 ? "You push the ice backward with your foot…" : p < 0.7 ? "…but with no friction, the ice can't push you forward!" : "You lose your balance and fall.")
          : "Each step: your foot pushes the ground back, friction pushes you forward."}
      </p>
      <Note title="Bridging Science and Society">
        Grooves on shoe soles and treads on tyres increase friction with the floor or road. That is why it is difficult to walk on wet polished floors or ice, and risky to drive on roads covered with water or snow.
      </Note>
    </>
  );
}
/* ---------- Slide 3: Activity 6.6 + the law ---------- */
function S3() {
  const [guess, setGuess] = useState(null);
  const [f, setF] = useState(4);
  const [runs, setRuns] = useState([]);
  const gauge = (x, label) => (
    <g>
      <rect x={x} y="90" width="150" height="46" rx="10" fill="#e2e8f0" />
      <rect x={x + 10} y="108" width={f * 12} height="10" rx="5" fill="#0ea5e9" />
      <text x={x + 75} y="82" textAnchor="middle">{label}: {f} N</text>
    </g>
  );
  return (
    <>
      <h2>Activity 6.6: Let us verify</h2>
      <p>Connect two identical spring balances by their hooks on a table. Fix the free end of one; pull the free end of the other. <b>Predict:</b> are the two readings the same or different?</p>
      <div className="t66-row">
        <button className={"t66-btn t66-ghost" + (guess === "same" ? " on" : "")} onClick={() => setGuess("same")}>Same</button>
        <button className={"t66-btn t66-ghost" + (guess === "diff" ? " on" : "")} onClick={() => setGuess("diff")}>Different</button>
      </div>
      {guess && (
        <>
          <div className="t66-tank">
            <svg className="t66-svg" viewBox="0 0 640 200">
              <Defs />
              <rect x="20" y="70" width="14" height="80" fill="#64748b" />
              {gauge(60, "Balance A")}
              <path d="M210 113 q10 -16 20 0 t20 0 t20 0" stroke="#e2e8f0" fill="none" strokeWidth="3" />
              {gauge(290, "Balance B")}
              <Arr c="g" x1="60" y1="170" x2="20" y2="170" t="Pull by A on wall/hand" tx="60" ty="190" />
              <Arr c="r" x1="440" y1="113" x2={460 + f * 14} y2="113" t="Your pull" tx={460 + f * 7} ty="98" />
            </svg>
          </div>
          <div className="t66-range">Pull: <input type="range" min="1" max="10" value={f} onChange={(e) => setF(+e.target.value)} /> {f} N</div>
          <div className="t66-stats"><b className="cool">A reads {f} N</b><b className="hot">B reads {f} N</b></div>
          <div className="t66-row">
            <button className="t66-btn" onClick={() => setRuns([...runs, f])}>Record this trial</button>
            <button className="t66-btn t66-ghost" onClick={() => setRuns([])}>Clear</button>
          </div>
          <div className="t66-log">{runs.map((r, i) => <span key={i}>Trial {i + 1}: {r} N = {r} N</span>)}</div>
          <p className="t66-say">{guess === "same" ? "Your prediction held." : "Surprise: the readings match every time."}</p>
          <p>The readings are the same every time, so the forces the two balances apply on each other are equal in magnitude and opposite in direction.</p>
        </>
      )}
      <Key title="Newton's third law of motion">Whenever one object is exerting a force on a second object, the second object is simultaneously exerting an equal and opposite force on the first object.</Key>
      <Note>The forces always occur in pairs, but remember that these two forces act on two different objects.</Note>
    </>
  );
}

/* ---------- Slide 4: tree and canoe ---------- */
function S4() {
  const [tab, setTab] = useState("tree");
  const [rough, setRough] = useState(true);
  const [go, setGo] = useState(false);
  const [eff, setEff] = useState(2);
  const climbY = go ? (rough ? -70 : -6) : 0;
  return (
    <>
      <h2>Everyday examples</h2>
      <Tabs value={tab} onChange={(v) => { setTab(v); setGo(false); }} items={[["tree", "Climbing a coconut tree"], ["canoe", "Rowing a canoe"]]} />
      {tab === "tree" ? (
        <>
          <p>The legs push down against the trunk. Friction between trunk and legs pushes the person upward by an equal force. It is harder to climb smooth trunks, which give less friction.</p>
          <Tabs value={rough ? "r" : "s"} onChange={(v) => { setRough(v === "r"); setGo(false); }} items={[["r", "Rough trunk"], ["s", "Smooth trunk"]]} />
          <div className="t66-tank">
            <svg className="t66-svg" viewBox="0 0 640 260">
              <Defs />
              <rect x="300" y="10" width="40" height="250" fill={rough ? "#92400e" : "#d6b98c"} />
              <g className="t66-move" style={{ transform: `translateY(${climbY}px)` }}>
                <circle cx="282" cy="170" r="14" fill="#fcd9b6" />
                <rect x="270" y="184" width="24" height="40" rx="6" fill="#f97316" />
                <line x1="290" y1="196" x2="304" y2="190" stroke="#fcd9b6" strokeWidth="6" />
                <line x1="285" y1="224" x2="302" y2="240" stroke="#1e293b" strokeWidth="7" />
                <Arr c="g" x1="250" y1="230" x2="250" y2="170" t="Friction pushes person up" tx="250" ty="250" a="end" />
                <Arr c="r" x1="370" y1="170" x2="370" y2="230" t="Person pushes trunk down" tx="380" ty="160" a="start" />
              </g>
            </svg>
          </div>
          <div className="t66-row"><button className="t66-btn" onClick={() => setGo(true)}>Climb</button><button className="t66-btn t66-ghost" onClick={() => setGo(false)}>Reset</button></div>
          <p className="t66-say">{!go ? "Choose a trunk and climb." : rough ? "Plenty of friction: the person climbs up." : "Little friction: the person barely moves."}</p>
        </>
      ) : (
        <>
          <p>When the canoeist pushes the water backward with the paddle, the water pushes the paddle forward with an equal force. These two forces act on different objects (paddle and water), so they do not cancel. The force on the paddle makes the canoe move forward. Push harder, and the forward force is larger and the canoe's velocity increases.</p>
          <div className="t66-tank">
            <svg className="t66-svg" viewBox="0 0 640 200">
              <Defs />
              <rect x="0" y="130" width="640" height="70" fill="#0e7490" opacity=".6" />
              <g className="t66-move" style={{ transform: `translateX(${go ? eff * 70 : 0}px)` }}>
                <path d="M60 110 h200 l-30 24 h-140z" fill="#ef4444" />
                <circle cx="150" cy="84" r="14" fill="#fcd9b6" />
                <rect x="138" y="96" width="24" height="16" fill="#fde047" />
                <line x1="160" y1="100" x2="120" y2="150" stroke="#e2e8f0" strokeWidth="4" />
                <Arr c="g" x1="120" y1="168" x2={120 + eff * 22} y2="168" t="Water pushes paddle forward" tx="110" ty="188" a="start" />
                <Arr c="r" x1="110" y1="150" x2={110 - eff * 22} y2="150" t="" />
              </g>
              <text x="12" y="30">Arrows: paddle pushes water back, water pushes paddle forward</text>
            </svg>
          </div>
          <div className="t66-range">Paddle effort: <input type="range" min="1" max="5" value={eff} onChange={(e) => { setEff(+e.target.value); setGo(false); }} /> {eff}</div>
          <div className="t66-row"><button className="t66-btn" onClick={() => setGo(true)}>Paddle</button><button className="t66-btn t66-ghost" onClick={() => setGo(false)}>Reset</button></div>
          <div className="t66-curio"><b>Threads of Curiosity</b>Apart from how hard one paddles, many other factors affect a canoe's speed: drag, water currents, mass of the canoe, style of rowing, and more.</div>
        </>
      )}
      <Key title="Remember">The two forces in a pair are equal and opposite, but they act on different objects.</Key>
    </>
  );
}

/* ---------- Slide 5: balloon, rocket, lander ---------- */
function S5() {
  const [tab, setTab] = useState("balloon");
  const [go, setGo] = useState(false);
  const T = (v) => { setTab(v); setGo(false); };
  return (
    <>
      <h2>Activity 6.7: Let us understand</h2>
      <Tabs value={tab} onChange={T} items={[["balloon", "Balloon on a thread"], ["rocket", "Rocket launch"], ["lander", "Chandrayaan-3 lander"]]} />
      <div className="t66-tank">
        <svg className="t66-svg" viewBox="0 0 640 300">
          <Defs />
          {tab === "balloon" && (
            <>
              <line x1="20" y1="150" x2="620" y2="150" stroke="#e2e8f0" strokeWidth="2" />
              <g className="t66-move" style={{ transform: `translateX(${go ? -230 : 0}px)` }}>
                <rect x="290" y="140" width="110" height="6" fill="#fde047" />
                <ellipse cx="350" cy="174" rx="56" ry="34" fill="#f59e0b" />
                <polygon points="406,174 424,166 424,182" fill="#f59e0b" />
                {go ? (
                  <>
                    <Arr c="r" x1="430" y1="174" x2="500" y2="174" t="Air rushes out" tx="470" ty="160" />
                    <Arr c="g" x1="340" y1="230" x2="270" y2="230" t="Air pushes balloon" tx="300" ty="250" />
                  </>
                ) : <text x="350" y="178" textAnchor="middle" style={{ fill: "#1c1917" }}>Air</text>}
              </g>
              {!go && <text x="320" y="110" textAnchor="middle">Neck tied with thread</text>}
            </>
          )}
          {tab === "rocket" && (
            <g className="t66-move" style={{ transform: `translateY(${go ? -90 : 0}px)`, transitionDuration: "2.2s" }}>
              <path d="M320 40 q22 30 22 90 v70 h-44 v-70 q0 -60 22 -90z" fill="#e2e8f0" />
              <rect x="298" y="200" width="44" height="12" fill="#64748b" />
              {go && <polygon points="306,212 334,212 320,270" fill="#f97316" />}
              {go && <Arr c="r" x1="380" y1="215" x2="380" y2="285" t="Exhaust gas pushed down" tx="390" ty="255" a="start" />}
              {go && <Arr c="g" x1="260" y1="150" x2="260" y2="80" t="Force on rocket, upward" tx="250" ty="115" a="end" />}
            </g>
          )}
          {tab === "lander" && (
            <>
              <rect x="0" y="270" width="640" height="30" fill="#64748b" />
              <g className="t66-ease" style={{ transform: `translateY(${go ? 150 : 0}px)` }}>
                <rect x="296" y="40" width="48" height="34" rx="6" fill="#cbd5e1" />
                <line x1="300" y1="74" x2="286" y2="96" stroke="#cbd5e1" strokeWidth="4" /><line x1="340" y1="74" x2="354" y2="96" stroke="#cbd5e1" strokeWidth="4" />
                {go && <polygon points="308,74 332,74 320,112" fill="#f97316" />}
                {go && <Arr c="r" x1="390" y1="80" x2="390" y2="140" t="Exhaust gas pushed down" tx="400" ty="115" a="start" />}
                {go && <Arr c="g" x1="250" y1="110" x2="250" y2="50" t="Upward force slows lander" tx="240" ty="85" a="end" />}
              </g>
            </>
          )}
        </svg>
      </div>
      <div className="t66-row">
        <button className="t66-btn" onClick={() => setGo(true)} disabled={go}>{tab === "balloon" ? "Remove the thread" : tab === "rocket" ? "Fire the engine" : "Fire the engine to land"}</button>
        <button className="t66-btn t66-ghost" onClick={() => setGo(false)}>Reset</button>
      </div>
      <p>
        {tab === "balloon" && "The stretched balloon applies a force on the air molecules to expel them. The air rushing out exerts an equal force on the balloon material in the opposite direction, so the balloon moves opposite to the direction the air is rushing out."}
        {tab === "rocket" && "A rocket's engine pushes exhaust gas downward, and the gas pushes the rocket upward with an equal and opposite force. When this force is larger than the rocket's weight, the net force is upward and the rocket lifts off."}
        {tab === "lander" && "In space, a rocket's engine fired in the direction of motion makes the exhaust gases exert a force opposite to the motion. That slows it down. The Vikram lander of Chandrayaan-3 used this to reach the speed needed for a soft landing near the Moon's south pole."}
      </p>
      <Note>The pair of equal and opposite forces (as per Newton's third law) acts on two different objects, so they do not balance each other. If two equal and opposite forces act on the same object, they balance each other.</Note>
    </>
  );
}

/* ---------- Slide 6: Examples 6.7 and 6.8 ---------- */
const fmt = (n) => (n < 0.01 ? n.toExponential(1) : n.toFixed(n < 1 ? 2 : 1));
function S6() {
  const [tab, setTab] = useState("fruit");
  const [m, setM] = useState(0.2);
  const [F, setF] = useState(2);
  const EARTH = 5.97e24;
  const Ff = m * 9.8;
  return (
    <>
      <h2>Worked examples</h2>
      <Tabs value={tab} onChange={setTab} items={[["fruit", "Example 6.7: Earth and fruit"], ["gun", "Example 6.8: Gun and bullet"]]} />
      {tab === "fruit" ? (
        <>
          <p>The Earth and the fruit apply equal and opposite gravitational forces on each other. Why does the fruit move toward the Earth while the Earth does not seem to move toward the fruit?</p>
          <div className="t66-range">Fruit mass: <input type="range" min="0.1" max="1" step="0.1" value={m} onChange={(e) => setM(+e.target.value)} /> {m.toFixed(1)} kg</div>
          <div className="t66-stats"><b className="hot">Force on fruit = {fmt(Ff)} N</b><b className="cool">Force on Earth = {fmt(Ff)} N</b></div>
          <div className="t66-meter">Acceleration of fruit = F / m = {fmt(Ff / m)} m/s²<i style={{ width: "100%" }} /></div>
          <div className="t66-meter">Acceleration of Earth = F / M = {(Ff / EARTH).toExponential(1)} m/s²<i className="g" style={{ width: "1%" }} /></div>
          <Key title="Answer">The forces are equal in magnitude, but the Earth's mass is so large compared to the fruit's that its acceleration (a = F/m) is extremely small. Its effect is too small to be noticed.</Key>
          <Note>Even though the forces acting on the two interacting objects are always equal in magnitude, they do not, in general, produce equal acceleration. This is because the masses of the objects are different.</Note>
        </>
      ) : (
        <>
          <p>A 0.1 kg bullet is fired from a 5 kg gun with a force of 2 N. What are the initial accelerations of the bullet and the gun?</p>
          <div className="t66-range">Force: <input type="range" min="1" max="10" step="1" value={F} onChange={(e) => setF(+e.target.value)} /> {F} N</div>
          <div className="t66-meter">Gun (5 kg): a = {F} N / 5 kg = {fmt(F / 5)} m/s²<i style={{ width: (F / 5) + "%" }} /></div>
          <div className="t66-meter">Bullet (0.1 kg): a = {F} N / 0.1 kg = {fmt(F / 0.1)} m/s²<i className="g" style={{ width: F + "%" }} /></div>
          <Key title="Answer (at F = 2 N)">By Newton's third law the recoil force on the gun is also 2 N. Gun: 2 N / 5 kg = 0.4 m/s². Bullet: 2 N / 0.1 kg = 20 m/s².</Key>
          <Note>The forces in the pair are equal in magnitude, but the accelerations are not equal because the masses are different.</Note>
        </>
      )}
    </>
  );
}

/* ---------- Slide 7: Pause and Ponder ---------- */
const QS = [
  { q: "Why does a fireperson sometimes struggle when holding the pipe issuing water?", o: ["The pipe is very hot", "Water rushing out pushes the pipe backward with an equal force", "Water is too heavy to lift"], a: 1, w: "By the third law, as the pipe pushes water forward, the water pushes the pipe back." },
  { q: "A spacecraft is in a region where gravity is negligible. How can it change its velocity?", o: ["Fire its engine so the exhaust gas pushes it the opposite way", "Wait for gravity to act", "Turn its steering wheel"], a: 0, w: "The exhaust gas gets pushed one way, and the spacecraft is pushed the other way." },
  { q: "Why don't the action and reaction forces cancel each other?", o: ["They are unequal", "They act on different objects", "They act at different times"], a: 1, w: "Forces cancel only when they act on the same object." },
  { q: "Why is the Earth's acceleration due to a falling fruit not noticed?", o: ["The force on Earth is smaller", "The Earth's mass is extremely large", "The Earth is not attracted"], a: 1, w: "Forces are equal, but a = F/m is tiny for a huge mass." },
];
const S7 = () => (
  <>
    <h2>Pause and Ponder</h2>
    <p>Answer Questions 9 and 10 from the textbook, plus two more.</p>
    <Quiz items={QS} />
  </>
);

/* ---------- Main ---------- */
const SLIDES = [S1, S2, S3, S4, S5, S6, S7];

export default function Newton3() {
  const [i, setI] = useState(0);
  const Slide = SLIDES[i];
  return (
    <div className="t66-page">
      <span className="t66-tag">6.6</span>
      <h1>Newton's Third Law of Motion</h1>
      <div className="t66-bars">
        {SLIDES.map((_, k) => <button key={k} className={k <= i ? "on" : ""} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} />)}
      </div>
      <Slide key={i} />
      <footer>
        <button className="t66-btn t66-ghost" onClick={() => setI(i - 1)} disabled={i === 0}>Back</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="t66-btn" onClick={() => setI(i + 1)} disabled={i === SLIDES.length - 1}>Next</button>
      </footer>
    </div>
  );
}