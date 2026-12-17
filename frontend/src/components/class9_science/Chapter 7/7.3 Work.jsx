import { useState, useRef, useEffect } from "react";
import "./7.3 Work.css";

/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a)); // 0 before a, 1 after b
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const lerpC = (a, b, k) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
};

function useTween(target, ms = 1200, rk) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  const lastRk = useRef(rk);
  const fresh = lastRk.current !== rk; // reset key changed: jump straight to the target, no animation
  useEffect(() => {
    if (lastRk.current !== rk) { lastRk.current = rk; from.current = target; setV(target); return; }
    const a = from.current, t0 = performance.now();
    let raf;
    const step = (now) => {
      const p = clamp((now - t0) / ms);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      from.current = a + (target - a) * e;
      setV(from.current);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, rk]);
  return fresh ? target : v;
}

const Meter = ({ label, v, max = 100, unit = "%" }) => (
  <div className="p73-meter">
    <span>{label}</span>
    <div><i style={{ width: `${clamp(v / max) * 100}%` }} /></div>
    <span>{Math.round(v)}{unit}</span>
  </div>
);

const Arrow = ({ x1, y1, x2, y2, c = "#fbbf24", w = 3 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  const pts = [[x2, y2], [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)], [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)]].map((q) => q.join(",")).join(" ");
  return <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} /><polygon points={pts} fill={c} /></g>;
};

const Ground = () => <rect y="205" width="600" height="35" fill="#334155" />;

/* A fully grown adult, origin at the hip (same figure as 7.1). Arms: [elbowX, elbowY, handX, handY] from the shoulder (0,-43).
   arms[0] is the near arm (in front), arms[1] the far arm (behind, darker). legs[0] is the near leg. */
const Person = ({ x, y, lean = 0, shirt = "#1d4ed8", pants = "#1f2937", skin = "#b9805a", hair = "#1c1917", long = false, flip = 1, arms = [], legs = [[6, 28, 8, 55], [-6, 28, -8, 55]] }) => {
  const dim = { filter: "brightness(.7)" };
  const arm = ([ex, ey, hx, hy], i, far) => {
    const ang = (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI - 90;
    return (
      <g key={"a" + i} style={far ? dim : undefined}>
        <path d={`M0 -43 L${ex} ${ey}`} stroke={shirt} strokeWidth="8" strokeLinecap="round" />
        <path d={`M${ex} ${ey} L${hx} ${hy}`} stroke={skin} strokeWidth="5.5" strokeLinecap="round" />
        <g transform={`translate(${hx} ${hy}) rotate(${ang})`}>
          <ellipse cx="0" cy="4" rx="3.4" ry="4.8" fill={skin} />
          <ellipse cx="2.8" cy="2" rx="1.5" ry="3" fill={skin} transform="rotate(-18 2.8 2)" />
        </g>
      </g>
    );
  };
  const leg = ([kx, ky, fx, fy], i, far) => (
    <g key={"l" + i} style={far ? dim : undefined}>
      <path d={`M0 0 L${kx} ${ky}`} stroke={pants} strokeWidth="13" strokeLinecap="round" />
      <path d={`M${kx} ${ky} L${fx} ${fy}`} stroke={pants} strokeWidth="9.5" strokeLinecap="round" />
      <path d={`M${fx - 6} ${fy - 2} L${fx + 3} ${fy - 4} Q${fx + 13} ${fy - 2} ${fx + 14} ${fy + 3} L${fx - 6} ${fy + 3}Z`} fill="#0f172a" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip} 1)`}>
      {legs.slice(1).map((l, i) => leg(l, i + 1, true))}
      {leg(legs[0], 0, false)}
      <path d="M-9 -7 Q-10 3 -7 8 L7 8 Q10 3 9 -7Z" fill={pants} />
      <g transform={`rotate(${lean})`}>
        {/* ===== HEAD + NECK + HAIR ===== */}
        <g transform="translate(2 -62.5) scale(.25)">
          {long && (
            <g>
              <path d="M-36 -44 C-66 -52 -92 -34 -92 0 C-92 32 -82 60 -68 80 C-60 62 -58 40 -58 22 C-58 4 -52 -10 -42 -18Z" fill={hair} />
              <path d="M-72 -30 C-84 -10 -82 30 -72 62" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}
          <path d="M-27 12 L-23 84 L25 88 L18 38 Q6 44 -4 36Z" fill={skin} />
          <path d="M-2 38 C8 48 19 49 26 51 L22 68 L-8 64Z" fill="#000" opacity=".13" />
          <path d="M-9 -10 C-18 -11 -20 1 -16 9 C-14 15 -9 17 -6 14 C-4 8 -4 -2 -6 -8 C-7 -10 -8 -10 -9 -10Z" fill={skin} />
          <path d="M-8 -50 C14 -52 32 -42 35 -24 C36 -18 37.5 -12 37 -8 C36 -5 33.5 -3 33.5 0 C35 6 41 11 47 17 C48.5 19.5 46 22.5 42 23 C40 23.5 38.5 24 37.5 24 C38.5 27 40 29.5 39 31 C37.5 32 37 33 38 34 C39.5 36.5 38.5 39 36 40 C34 41 33 43 36 46 C37 49 33 51 27 50.5 C18 50 6 44 -6 36 C-14 30 -26 26 -34 14 C-44 2 -46 -20 -34 -38 C-26 -48 -16 -51 -8 -50Z" fill={skin} />
          <path d="M-6 36 C6 44 18 50 27 50.5 C20 44 8 38 -2 26Z" fill="#000" opacity=".07" />
          <ellipse cx="14" cy="18" rx="12" ry="8" fill="#e11d48" opacity=".05" />
          <ellipse cx="22" cy="-3" rx="9" ry="6" fill="#000" opacity=".06" />
          <path d="M-11 -5 C-15 -4 -15 3 -12 8 C-10 11 -8 10 -8 8" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M16 -2 Q22 -7 29 -3 Q23 2 16 -2Z" fill="#f8fafc" />
          <circle cx="24.5" cy="-3" r="2.9" fill="#4a2c17" />
          <circle cx="25" cy="-3" r="1.4" fill="#0b0b0b" />
          <circle cx="26" cy="-4" r=".8" fill="#fff" />
          <path d="M15.5 -2 Q22 -8.5 29.5 -3.4" fill="none" stroke="#1c1917" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M18 0.5 Q23 2.6 28 -0.8" fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="1" />
          <path d="M11 -12 Q22 -18.5 35 -11.5" fill="none" stroke={hair} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M39.5 20 Q42.5 19 43.8 21.4" fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M34 4 Q38 12 44 18" fill="none" stroke="#000" strokeOpacity=".10" strokeWidth="3" strokeLinecap="round" />
          <path d="M37.5 24.5 C39 27 40.4 29.5 39.4 31.4 L30 32.6 C33 31 35.5 28 37.5 24.5Z" fill="#9f4f3c" opacity=".75" />
          <path d="M39 33.6 C40 36 39 39 36.6 40 L30 36.5 C33 36.4 36.6 35.6 39 33.6Z" fill="#b25a45" opacity=".85" />
          <path d="M39.4 32.8 Q34 33.4 28 32" fill="none" stroke="#5b1f12" strokeOpacity=".7" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M33.5 42 Q30 43 27 42" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M36 -29 C38 -45 22 -57 4 -57 C-24 -59 -49 -45 -47 -14 C-46 0 -43 10 -39 17 C-33 12 -24 6 -19 -1 L-15 -11 C-9 -10 -3 -9 0 -4 L4 3 L6 -8 C8 -16 14 -20 20 -24 C27 -27.5 32 -28 36 -29Z" fill={hair} />
          <path d="M-22 -50 C-34 -34 -40 -16 -40 2 M-8 -54 C-22 -42 -28 -24 -26 -10 M10 -54 C0 -44 -4 -32 -2 -20" fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M-30 -42 C-18 -52 0 -54 14 -50" fill="none" stroke="#fff" strokeOpacity=".10" strokeWidth="3" strokeLinecap="round" />
          {long && (
            <g>
              <ellipse cx="-41" cy="-30" rx="5" ry="10" fill="#f43f5e" transform="rotate(-15 -41 -30)" />
              <path d="M36 -29 C20 -36 2 -34 -20 -28 C-32 -25 -40 -22 -44 -16" fill="none" stroke="#fff" strokeOpacity=".08" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}
        </g>
        {arms.slice(1).map((a, i) => arm(a, i + 1, true))}
        <path d="M-6 -50 Q-10 -48 -10 -40 Q-11.5 -26 -9 -8 Q-9.5 -3 -8.5 -1 L9 -1 Q10 -5 9.5 -12 Q11.5 -26 10.5 -34 Q10 -44 6 -50Z" fill={shirt} />
        <circle cx="0" cy="-43" r="4.8" fill={shirt} />
        {arms.slice(0, 1).map((a, i) => arm(a, i, false))}
      </g>
    </g>
  );
};

/* ---------- extra helpers ---------- */
function useClock(run) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf, last = performance.now();
    const step = (n) => { setT((v) => v + (n - last) / 1000); last = n; raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  return t;
}
const stride = (p) => {
  const a = 0.5 * Math.sin(p), b = a - 0.6 * Math.max(0, Math.cos(p));
  const kx = 28 * Math.sin(a), ky = 28 * Math.cos(a);
  return [kx, ky, kx + 27 * Math.sin(b), ky + 27 * Math.cos(b)];
};
const swingArm = (p) => {
  const c = -0.45 * Math.sin(p), ex = 22 * Math.sin(c), ey = -43 + 22 * Math.cos(c), d = c + 0.55;
  return [ex, ey, ex + 20 * Math.sin(d), ey + 20 * Math.cos(d)];
};
/* two-bone IK: returns [jointX, jointY, endX, endY]; `pref` = direction the joint bends towards */
const ik2 = (sx, sy, tx, ty, L1, L2, pref) => {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1e-6;
  const far = L1 + L2 - 0.01;
  if (d > far) { dx *= far / d; dy *= far / d; d = far; tx = sx + dx; ty = sy + dy; }
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const ux = dx / d, uy = dy / d;
  let px = -uy, py = ux;
  if (px * pref[0] + py * pref[1] < 0) { px = -px; py = -py; }
  return [sx + ux * a + px * h, sy + uy * a + py * h, tx, ty];
};
/* point on the rectangular wire loop used by the circuit pictures */
const rectPt = (d) => {
  const W = 300, H = 80, P = 2 * (W + H);
  d = ((d % P) + P) % P;
  if (d < W) return [150 + d, 90];
  d -= W; if (d < H) return [450, 90 + d];
  d -= H; if (d < W) return [450 - d, 170];
  d -= W; return [150, 170 - d];
};
const Bulb = ({ cx, cy, k }) => (
  <g>
    <circle cx={cx} cy={cy} r={17 + 14 * k} fill="#fde047" opacity={0.35 * k} />
    <circle cx={cx} cy={cy} r="17" fill={lerpC("#475569", "#fde047", k)} stroke="#e2e8f0" strokeWidth="2" />
    <rect x={cx - 7} y={cy + 15} width="14" height="12" rx="2" fill="#94a3b8" />
  </g>
);
const Arcs = ({ cx, cy, c, n = 4, max = 330, spread = 0.8 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const r = ((c * 1.4 + i / n) % 1) * max + 14;
      return <path key={i} d={`M${cx + r * Math.cos(-spread)} ${cy + r * Math.sin(-spread)} A${r} ${r} 0 0 1 ${cx + r * Math.cos(spread)} ${cy + r * Math.sin(spread)}`} fill="none" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" opacity={Math.max(0, 1 - (r - 14) / (max + 10))} />;
    })}
  </g>
);

/* ---------- Slide 1: the seven forms of energy (Fig 7.10) ---------- */
const FORMS = [
  ["mech", "Mechanical", "Energy due to the motion or position of objects."],
  ["therm", "Thermal", "Energy that makes things warm or hot."],
  ["light", "Light", "Energy that allows us to see."],
  ["sound", "Sound", "Energy of vibrations of air or other particles."],
  ["elec", "Electrical", "Energy linked to the position or motion of charges."],
  ["nuc", "Nuclear", "Energy stored in the nuclei of atoms."],
  ["chem", "Chemical", "Energy stored in fuels and food, in the bonds between atoms."],
];
const EX = {
  mech: "A moving ball has energy because of its motion. A ball on a high ledge has energy because of its position.",
  therm: "Heating the water makes its particles move faster. The faster they move, the hotter the water.",
  light: "Light travels from the Sun to the tree. Without light we could not see it.",
  sound: "A speaker makes the air vibrate. The vibrations carry energy, and the paper strip starts to shake.",
  elec: "Moving charges in the circuit carry energy from the battery to the bulb.",
  nuc: "When a heavy nucleus splits, some of the energy stored inside it is released.",
  chem: "Fuel and food store energy in their chemical bonds. When the atoms rearrange, that energy is released.",
};

function FormScene({ form, t, c }) {
  if (form === "mech") {
    const a = seg(t, 0, 0.15), b = seg(t, 0.15, 0.5), d = seg(t, 0.5, 1);
    let bx, by;
    if (d > 0) { bx = 230 + 300 * (1 - (1 - d) * (1 - d)); by = 193; }
    else if (b > 0) { bx = 190 + 40 * b; by = 88 + 105 * b * b; }
    else { bx = 150 + 40 * a; by = 88; }
    return (
      <g>
        <Ground />
        <rect x="60" y="100" width="140" height="12" fill="#94a3b8" />
        <rect x="60" y="112" width="14" height="93" fill="#64748b" />
        <g transform={`translate(${bx} ${by}) rotate(${(bx - 150) * 4})`}>
          <circle r="12" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" />
          <path d="M-12 0 H12" stroke="#fecaca" strokeWidth="2" />
        </g>
        {t < 0.15 && <text x="64" y="74">Stored by its position</text>}
        {d > 0 && <text x="300" y="160">Energy of motion</text>}
      </g>
    );
  }
  if (form === "therm") {
    const amp = 1.5 + 9 * t;
    return (
      <g>
        <rect x="240" y="205" width="120" height="10" fill="#64748b" />
        {t > 0.02 && [260, 300, 340].map((fx, i) => {
          const h = 195 - Math.sin(c * 14 + i) * 3;
          return <path key={fx} d={`M${fx} 205 Q${fx - 9} ${h} ${fx} 184 Q${fx + 9} ${h} ${fx} 205Z`} fill="#fb923c" />;
        })}
        <rect x="222" y="100" width="156" height="88" fill="#60a5fa" opacity=".6" />
        <path d="M220 80 V190 H380 V80" fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinejoin="round" />
        {Array.from({ length: 15 }, (_, i) => {
          const x = 245 + (i % 5) * 28 + amp * Math.sin(c * (7 + (i % 3) * 2) + i);
          const y = 120 + Math.floor(i / 5) * 26 + amp * Math.cos(c * (6 + (i % 2) * 3) + 2 * i);
          return <circle key={i} cx={x} cy={y} r="5" fill="#fef3c7" />;
        })}
        <text x="250" y="62" style={{ fontSize: 18 }}>{Math.round(mix(20, 90, t))} °C</text>
      </g>
    );
  }
   if (form === "light") {
    return (
      <g>
        <Ground />

        {/* Sun */}
        <circle cx="130" cy="85" r={38 + 16 * t} fill="#fde047" opacity={0.12 + 0.13 * t} />
        {Array.from({ length: 12 }, (_, i) => {
          const an = (i * 30 * Math.PI) / 180, r1 = 40, r2 = 46 + 16 * t;
          return <line key={i} x1={130 + r1 * Math.cos(an)} y1={85 + r1 * Math.sin(an)} x2={130 + r2 * Math.cos(an)} y2={85 + r2 * Math.sin(an)} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />;
        })}
        <circle cx="130" cy="85" r="32" fill="#fbbf24" />
        <circle cx="130" cy="85" r="25" fill="#fde047" />

        {/* Tree: dim at first, bright when light reaches it */}
        <g opacity={0.35 + 0.65 * t}>
          <path d="M434 206 Q443 196 441 170 L440 140 H452 L450 170 Q449 196 460 206 Z" fill="#92400e" />
          <path d="M445 165 L422 138 M447 156 L470 132" stroke="#92400e" strokeWidth="6" strokeLinecap="round" />
          <g fill="#15803d">
            <circle cx="412" cy="128" r="28" />
            <circle cx="480" cy="126" r="28" />
            <circle cx="446" cy="138" r="30" />
          </g>
          <g fill="#16a34a">
            <circle cx="424" cy="100" r="30" />
            <circle cx="468" cy="98" r="30" />
            <circle cx="446" cy="78" r="28" />
            <circle cx="446" cy="116" r="30" />
          </g>
          <g fill="#4ade80" opacity="0.55">
            <circle cx="418" cy="92" r="11" />
            <circle cx="440" cy="70" r="12" />
            <circle cx="458" cy="92" r="9" />
          </g>
        </g>

        <text x="40" y="228">Sun</text>
        <text x="430" y="228">Tree</text>
      </g>
    );
  }
  if (form === "sound") {
    const wob = Math.sin(c * 60) * 14 * seg(t, 0.15, 0.4);
    return (
      <g>
        <rect x="70" y="100" width="22" height="40" rx="3" fill="#64748b" />
        <path d="M92 100 L122 78 L122 162 L92 140Z" fill="#94a3b8" />
        {t > 0.02 && <Arcs cx={122} cy={120} c={c} />}
        <line x1="470" x2="510" y1="60" y2="60" stroke="#94a3b8" strokeWidth="4" />
        <rect x="486" y="60" width="8" height="90" fill="#f8fafc" transform={`rotate(${wob} 490 60)`} />
        <text x="64" y="190">Speaker</text>
        <text x="450" y="190">Paper strip</text>
      </g>
    );
  }
  if (form === "elec") {
    return (
      <g>
        <path d="M150 90 H450 V170 H150 Z" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinejoin="round" />
        <rect x="134" y="112" width="32" height="38" fill="#1e293b" />
        <line x1="138" x2="162" y1="122" y2="122" stroke="#e2e8f0" strokeWidth="4" />
        <line x1="145" x2="155" y1="138" y2="138" stroke="#e2e8f0" strokeWidth="4" />
        <text x="100" y="100">Battery</text>
        <Bulb cx={450} cy={130} k={t} />
        {t > 0.02 && [0, 1, 2, 3, 4, 5].map((i) => {
          const [dx, dy] = rectPt(((c * 0.5 + i / 6) % 1) * 760);
          return <circle key={i} cx={dx} cy={dy} r="4" fill="#38bdf8" />;
        })}
        <text x="190" y="212">Moving charges carry the energy</text>
      </g>
    );
  }
  if (form === "nuc") {
    const inc = seg(t, 0, 0.35), sp = seg(t, 0.4, 1), fl = seg(t, 0.4, 0.7);
    const A = [[-9, -9, 1], [6, -10, 0], [-6, 5, 0], [8, 4, 1]];
    const B = [[-8, -7, 0], [8, -6, 1], [-8, 8, 1], [7, 8, 0]];
    const dot = ([dx, dy, p], cx, cy, k) => <circle key={k} cx={cx + dx} cy={cy + dy} r="8" fill={p ? "#ef4444" : "#60a5fa"} stroke="#0f172a" />;
    return (
      <g>
        {t > 0.4 && <circle cx="300" cy="120" r={8 + 90 * fl} fill="#fde047" opacity={0.6 * (1 - fl)} />}
        {A.map((q, i) => dot(q, 292 - 90 * sp, 120 - 18 * sp, "a" + i))}
        {B.map((q, i) => dot(q, 308 + 90 * sp, 120 + 18 * sp, "b" + i))}
        {t < 0.4 && <circle cx={mix(40, 282, inc)} cy="120" r="5" fill="#e2e8f0" />}
        {sp > 0 && [[1, -1], [-1, -1]].map(([sx, sy], i) => <circle key={i} cx={300 + sx * 180 * sp} cy={120 + sy * 80 * sp} r="4" fill="#e2e8f0" />)}
        <text x="300" y="48" textAnchor="middle">{t < 0.4 ? "A neutron is about to hit the nucleus" : "The nucleus splits and energy is released"}</text>
        <text x="40" y="222" style={{ fontSize: 12 }}>Red: protons. Blue: neutrons.</text>
      </g>
    );
  }
  /* chemical: bonds break and new bonds form */
  const P0 = [[230, 100], [230, 150], [300, 100], [300, 150]];
  const P1 = [[400, 100], [400, 150], [440, 100], [440, 150]];
  const e = seg(t, 0.1, 0.8);
  const pos = P0.map((p, i) => [mix(p[0], P1[i][0], e), mix(p[1], P1[i][1], e) + (i % 2 === 0 ? -1 : 1) * 22 * Math.sin(Math.PI * e)]);
  const oldB = [[0, 1], [2, 3]], newB = [[0, 2], [1, 3]];
  return (
    <g>
      {t > 0.7 && <circle cx="420" cy="125" r={20 + 50 * seg(t, 0.7, 1)} fill="#fb923c" opacity={0.35 * seg(t, 0.7, 1)} />}
      {oldB.map(([a, b]) => <line key={"o" + a} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} stroke="#e2e8f0" strokeWidth="5" opacity={1 - seg(t, 0, 0.35)} />)}
      {newB.map(([a, b]) => <line key={"n" + a} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} stroke="#e2e8f0" strokeWidth="5" opacity={seg(t, 0.7, 1)} />)}
      {pos.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="14" fill={i % 2 === 0 ? "#f87171" : "#60a5fa"} stroke="#0f172a" strokeWidth="1.5" />)}
      <text x="240" y="62" textAnchor="middle">Energy stored in bonds</text>
      <text x="440" y="62" textAnchor="middle">New bonds form</text>
      {t > 0.75 && <text x="300" y="215" textAnchor="middle">Energy is released as heat and light</text>}
    </g>
  );
}

function Slide1() {
  const [form, setForm] = useState("mech");
  const [go, setGo] = useState(false);
  const t = useTween(go ? 1 : 0, 3000, form);
  const c = useClock(go);
  const pick = (k) => { setForm(k); setGo(false); };
  const f = FORMS.find((x) => x[0] === form);
  return (
    <div className="p73-lab">
      <h2>Seven forms of energy</h2>
      <p className="p73-hint">Energy can exist in many forms. Pick a form, then press Play.</p>
      <div className="p73-btns">
        {FORMS.map(([k, name]) => <button key={k} className={`p73-chip ${form === k ? "on" : ""}`} onClick={() => pick(k)}>{name}</button>)}
      </div>
      <div className="p73-btns"><button className="p73-btn" onClick={() => setGo(!go)}>{go ? "Reset" : "Play"}</button></div>
      <div className="p73-tank">
        <svg viewBox="0 0 600 240"><FormScene form={form} t={t} c={c} /></svg>
      </div>
      <div className="p73-result">{EX[form]}</div>
      <div className="p73-note"><b>{f[1]} energy</b>{f[2]}</div>
    </div>
  );
}

/* ---------- Slide 2: energy changes from one form to another ---------- */
const DEV = {
  bulb: { name: "Light bulb", from: "Electrical", outs: [["Light energy", 10], ["Thermal energy", 90]], msg: "A bulb converts electrical energy into light energy. Some of it also warms the bulb (thermal energy)." },
  heater: { name: "Water heater", from: "Electrical", outs: [["Thermal energy of the water", 100]], msg: "An electric water heater converts electrical energy into thermal energy, which warms the water." },
  food: { name: "Food and muscles", from: "Chemical", outs: [["Mechanical energy (movement)", 25], ["Thermal energy (body heat)", 75]], msg: "The chemical energy in food powers our muscles. It is converted into mechanical energy, and some warms the body." },
  bell: { name: "Ringing bell", from: "Mechanical", outs: [["Sound energy", 20], ["Thermal energy", 80]], msg: "A ringing bell converts mechanical energy into sound energy. A little warms the bell as well." },
};
function DevScene({ dev, t, c }) {
  if (dev === "bulb") {
    return (
      <g>
        <line x1="300" y1="0" x2="300" y2="92" stroke="#94a3b8" strokeWidth="4" />
        <Bulb cx={300} cy={110} k={t} />
        {[345, 365, 385].map((x) => <path key={x} d={`M${x} 150 q6 -8 0 -16 q-6 -8 0 -16 q6 -8 0 -16`} fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" opacity={t} />)}
        <text x="330" y="180" style={{ opacity: t }}>Heat</text>
        <text x="240" y="88" style={{ opacity: t }}>Light</text>
      </g>
    );
  }
    if (dev === "heater") {
    const on = t > 0.02;
    const hot = lerpC("#94a3b8", "#ef4444", t);
    return (
      <g>
        {/* socket and wire */}
        <rect x="70" y="42" width="32" height="38" rx="5" fill="#e2e8f0" />
        <circle cx="80" cy="56" r="3" fill="#0f172a" />
        <circle cx="92" cy="56" r="3" fill="#0f172a" />
        <text x="62" y="102">Socket</text>
        <path d="M102 60 H260 V180" fill="none" stroke="#64748b" strokeWidth="6" strokeLinejoin="round" />

        {/* water */}
        <rect x="222" y="85" width="176" height="117" fill="#7dd3fc" opacity=".45" />

        {/* heating coil */}
        {on && <ellipse cx="310" cy="180" rx="70" ry="22" fill="#fb923c" opacity={0.35 * t} />}
        

        {/* moving charges */}
        {on && [0, 1, 2, 3, 4].map((i) => {
          const d = ((c * 0.6 + i / 5) % 1) * 278;
          return <circle key={i} cx={d < 158 ? 102 + d : 260} cy={d < 158 ? 60 : d - 98} r="4" fill="#38bdf8" />;
        })}

        {/* rising bubbles */}
        {Array.from({ length: 12 }, (_, i) => {
          const p = (c * 0.5 + i * 0.37) % 1;
          return <circle key={i} cx={272 + ((i * 29) % 110) + 3 * Math.sin(c * 5 + i)} cy={170 - 80 * p} r={2 + 3 * p} fill="none" stroke="#e0f2fe" strokeWidth="1.5" opacity={t * (1 - p)} />;
        })}

        {/* tank */}
        <path d="M220 55 V204 H400 V55" fill="none" stroke="#e2e8f0" strokeWidth="5" strokeLinejoin="round" />

        {/* steam */}
        {[290, 325, 360].map((x, i) => {
          const p = (c * 0.45 + i / 3) % 1;
          return <path key={x} d={`M${x} ${75 - 30 * p} q8 -8 0 -16 q-8 -8 0 -16`} fill="none" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" opacity={seg(t, 0.5, 1) * (1 - p)} />;
        })}

        {/* thermometer */}
        <rect x="450" y="65" width="14" height="120" rx="7" fill="#f8fafc" />
        <rect x="454" y={160 - 75 * t} width="6" height={25 + 75 * t} fill="#ef4444" />
        <circle cx="457" cy="190" r="14" fill="#ef4444" stroke="#f8fafc" strokeWidth="3" />
        <text x="457" y="52" textAnchor="middle" style={{ fontSize: 18 }}>{Math.round(mix(20, 80, t))} °C</text>

        <text x="310" y="228" textAnchor="middle">Heating coil warms the water</text>
      </g>
    );
  }
  if (dev === "food") {
    const w = seg(t, 0.35, 1), ph = w * 22;
    const lift = seg(t, 0.02, 0.14) - seg(t, 0.24, 0.35);
    const moving = w > 0 && w < 1;
    const wx = 130 + 330 * w;
    const hand = ik2(0, -43, mix(12, 15, lift), mix(-6, -53, lift), 22, 20, [0, 1]);
    return (
      <g>
        <Ground />
        {/* finish flag */}
        <line x1="530" y1="205" x2="530" y2="135" stroke="#e2e8f0" strokeWidth="4" />
        <path d="M530 135 L565 147 L530 159Z" fill="#22c55e" />

        {/* motion lines */}
        {moving && [105, 130, 160].map((y, i) => <line key={y} x1={wx - 65 - i * 6} y1={y} x2={wx - 30} y2={y} stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" opacity=".5" />)}

        <Person x={wx} y={150} shirt="#047857" skin="#8d5524"
          arms={w > 0 ? [swingArm(ph), swingArm(ph + Math.PI)] : [hand, [3, -22, 6, -2]]}
          legs={moving ? [stride(ph), stride(ph + Math.PI)] : undefined} />

        {/* apple in hand */}
        {w === 0 && <circle cx={wx + hand[2] + 3} cy={150 + hand[3]} r={8 - 3 * seg(t, 0.14, 0.3)} fill="#ef4444" />}

        {/* body heat */}
        {[-14, 4, 22].map((dx, i) => {
          const p = (c * 0.6 + i / 3) % 1;
          return <path key={dx} d={`M${wx + dx} ${66 - 26 * p} q7 -7 0 -14 q-7 -7 0 -14`} fill="none" stroke="#fb923c" strokeWidth="3" strokeLinecap="round" opacity={seg(t, 0.5, 0.8) * (1 - p)} />;
        })}

        <text x="300" y="228" textAnchor="middle">{w === 0 ? "Eating food: chemical energy" : "Muscles move the body and it warms up"}</text>
      </g>
    );
  }
  /* ringing bell */
  const on = t > 0.02;
  const swing = on ? Math.sin(c * 9) * 20 : 0;
  const clap = on ? Math.sin(c * 9 - 1.2) * 24 : 0;
  return (
    <g>
      <Ground />
      {/* stand */}
      <path d="M215 205 V35 H385 V205" fill="none" stroke="#92400e" strokeWidth="10" strokeLinejoin="round" />

      {/* sound waves on both sides */}
      {on && <Arcs cx={350} cy={115} c={c} max={180} spread={0.6} />}
      {on && <g transform="translate(600 0) scale(-1 1)"><Arcs cx={350} cy={115} c={c} max={180} spread={0.6} /></g>}

      {/* bell */}
      <g transform={`rotate(${swing} 300 40)`}>
        <line x1="300" y1="40" x2="300" y2="58" stroke="#cbd5e1" strokeWidth="6" />
        <g transform={`rotate(${clap} 300 80)`}>
          <line x1="300" y1="80" x2="300" y2="154" stroke="#94a3b8" strokeWidth="4" />
          <circle cx="300" cy="158" r="9" fill="#64748b" />
        </g>
        <path d="M255 140 C272 126 266 58 300 56 C334 58 328 126 345 140 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
        <path d="M279 122 C281 96 283 76 294 68" fill="none" stroke="#fef3c7" strokeWidth="5" strokeLinecap="round" />
        <rect x="250" y="136" width="100" height="10" rx="5" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
      </g>

      {/* music notes */}
      {on && [150, 450, 110, 490].map((x, i) => {
        const p = (c * 0.5 + i / 4) % 1;
        return (
          <g key={x} transform={`translate(${x} ${150 - 100 * p})`} opacity={1 - p}>
            <ellipse cx="0" cy="0" rx="7" ry="5" fill="#fde047" />
            <path d="M6 0 V-24 Q16 -20 14 -10" fill="none" stroke="#fde047" strokeWidth="2.5" />
          </g>
        );
      })}

      <text x="300" y="228" textAnchor="middle">The swinging bell makes sound</text>
    </g>
  );
}
const go1 = (t) => (t > 0 ? 1 : 1);

function Slide2() {
  const [dev, setDev] = useState("bulb");
  const [go, setGo] = useState(false);
  const t = useTween(go ? 1 : 0, 3000, dev);
  const c = useClock(go);
  const pick = (k) => { setDev(k); setGo(false); };
  const D = DEV[dev];
  return (
    <div className="p73-lab">
      <h2>Energy changes from one form to another</h2>
      <p className="p73-hint">Pick a device, press Play, and watch where the energy goes.</p>
      <div className="p73-btns">
        {Object.entries(DEV).map(([k, v]) => <button key={k} className={`p73-chip ${dev === k ? "on" : ""}`} onClick={() => pick(k)}>{v.name}</button>)}
        <button className="p73-btn" onClick={() => setGo(!go)}>{go ? "Reset" : "Play"}</button>
      </div>
      <div className="p73-tank">
        <svg viewBox="0 0 600 240"><DevScene dev={dev} t={t} c={c} /></svg>
      </div>
      <div className="p73-meters">
        <Meter label={`${D.from} energy used`} v={100 * t} />
        {D.outs.map(([name, share]) => <Meter key={name} label={name} v={share * t} />)}
      </div>
      <div className="p73-result">{D.msg}</div>
      <div className="p73-note"><b>Energy is not lost</b>The energy that goes in equals the energy that comes out. It only changes form. The split shown here is typical, and the exact amounts depend on the device.</div>
    </div>
  );
}

/* ---------- Slide 3: Pause and Ponder, riding a bicycle ---------- */
const Wheel = ({ cx, cy, ang }) => (
  <g>
    <circle cx={cx} cy={cy} r="34" fill="none" stroke="#0f172a" strokeWidth="5" />
    <circle cx={cx} cy={cy} r="34" fill="none" stroke="#e2e8f0" strokeWidth="2" />
    <g transform={`rotate(${ang} ${cx} ${cy})`} stroke="#cbd5e1" strokeWidth="1">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={cx} y1={cy} x2={cx + 32 * Math.cos((i * Math.PI) / 4)} y2={cy + 32 * Math.sin((i * Math.PI) / 4)} />)}
    </g>
    <circle cx={cx} cy={cy} r="4" fill="#94a3b8" />
  </g>
);
const Bike = ({ a, wheel }) => {
  const rx = 200, ry = 171, L = 32, rad = Math.PI / 180;
  const hip = [rx + 33, 128], BB = [rx + 46, 172];
  const ped = (ang) => [BB[0] + 12 * Math.cos(ang), BB[1] + 12 * Math.sin(ang)];
  const foot = (ang) => { const [px, py] = ped(ang); return [px - hip[0], py - 4 - hip[1]]; };
  const legs = [foot(a), foot(a + Math.PI)].map(([fx, fy]) => ik2(0, 0, fx, fy, 28, 28, [1, 0]));
  const hand = [rx + 92, 116];
  const hv = [hand[0] - hip[0], hand[1] - hip[1]];
  const cl = Math.cos(L * rad), sl = Math.sin(L * rad);
  const lh = [hv[0] * cl + hv[1] * sl, -hv[0] * sl + hv[1] * cl];
  const arms = [ik2(0, -43, lh[0], lh[1], 25, 22, [0, 1]), ik2(0, -43, lh[0] - 2, lh[1] + 2, 25, 22, [0, 1])];
  const p1 = ped(a), p2 = ped(a + Math.PI);
  const tube = (x1, y1, x2, y2) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f87171" strokeWidth="4" strokeLinecap="round" />;
  return (
    <g>
      <Wheel cx={rx} cy={ry} ang={wheel} />
      <Wheel cx={rx + 98} cy={ry} ang={wheel} />
      {tube(BB[0], BB[1], rx + 33, 136)}
      {tube(rx + 34, 141, rx + 86, 134)}
      {tube(BB[0], BB[1], rx + 86, 138)}
      {tube(rx + 86, 128, rx + 87, 140)}
      {tube(rx + 87, 138, rx + 98, ry)}
      {tube(BB[0], BB[1], rx, ry)}
      {tube(rx + 34, 141, rx, ry)}
      <line x1={rx + 88} y1="128" x2={rx + 90} y2="116" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      <line x1={rx + 90} y1="116" x2={rx + 97} y2="116" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      <rect x={rx + 24} y="134" width="20" height="5" rx="2.5" fill="#0f172a" />
      <circle cx={BB[0]} cy={BB[1]} r="9" fill="none" stroke="#94a3b8" strokeWidth="2" />
      <line x1={BB[0]} y1={BB[1]} x2={p2[0]} y2={p2[1]} stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
      <rect x={p2[0] - 6} y={p2[1] - 2} width="12" height="4" fill="#0f172a" />
      <Person x={hip[0]} y={hip[1]} lean={L} arms={arms} legs={legs} />
      <line x1={BB[0]} y1={BB[1]} x2={p1[0]} y2={p1[1]} stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
      <rect x={p1[0] - 6} y={p1[1] - 2} width="12" height="4" fill="#0f172a" />
    </g>
  );
};
function Slide3() {
  const [go, setGo] = useState(false);
  const t = useTween(go ? 1 : 0, 5000);
  const riding = go && t < 0.999;
  const c = useClock(riding);
  const a = c * 6, wheel = a * 1.6 * 57.3;
  const x = -130 + 340 * t; // rider's position on the road
  return (
    <div className="p73-lab">
      <h2>Pause and ponder: riding a bicycle</h2>
      <p className="p73-hint">When you pedal a bicycle on a flat road, your muscles supply energy. In what forms does this energy appear as you ride?</p>
      <div className="p73-btns"><button className="p73-btn" onClick={() => setGo(!go)}>{go ? "Reset" : "Start pedalling"}</button></div>
      <div className="p73-tank">
        <svg viewBox="0 0 600 240">
          <Ground />
          {Array.from({ length: 10 }, (_, i) => <line key={i} x1={20 + i * 62} x2={50 + i * 62} y1="222" y2="222" stroke="#94a3b8" strokeWidth="3" />)}
          <g transform={`translate(${x} 0)`}>
            {riding && [110, 135, 160].map((y, i) => <line key={y} x1={120 - i * 8} y1={y} x2={160} y2={y} stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" opacity=".5" />)}
            <Bike a={a} wheel={wheel} />
          </g>
        </svg>
      </div>
      <div className="p73-meters">
        <Meter label="Muscle energy used" v={100 * t} />
        <Meter label="Kinetic energy (you and the bike)" v={30 * t} />
        <Meter label="Thermal energy (body, chain, tyres, air)" v={60 * t} />
        <Meter label="Sound energy (chain and tyres)" v={10 * t} />
      </div>
      <div className="p73-result">
        {t < 0.3 ? "Start pedalling and watch where the muscle energy goes."
          : "The chemical energy from food, released by your muscles, appears as kinetic energy of you and the bicycle, as thermal energy, and as a little sound."}
      </div>
      <div className="p73-note"><b>Think about it</b>Your body warms up as you pedal, and friction in the chain, the tyres and the air also produce thermal energy. The split shown is typical, not exact.</div>
    </div>
  );
}

/* ---------- Slide 4: name the form ---------- */
/* ---------- Slide 4: name the form ---------- */
const ITEMS = [
  ["Petrol in a car's tank mainly stores", ["Light energy", "Chemical energy", "Sound energy"], 1],
  ["A cricket ball flying through the air has", ["Mechanical energy", "Nuclear energy", "Chemical energy"], 0],
  ["A cup of hot tea has a lot of", ["Electrical energy", "Sound energy", "Thermal energy"], 2],
  ["The glow of a torch is", ["Thermal energy", "Light energy", "Mechanical energy"], 1],
  ["A loud thunderclap carries", ["Sound energy", "Chemical energy", "Nuclear energy"], 0],
  ["Current flowing in a wire carries", ["Light energy", "Nuclear energy", "Electrical energy"], 2],
  ["Uranium in a power plant stores", ["Sound energy", "Nuclear energy", "Electrical energy"], 1],
];

function Slide4() {
  const [picks, setPicks] = useState({});
  const score = ITEMS.filter(([, , ans], i) => picks[i] === ans).length;
  const done = Object.keys(picks).length === ITEMS.length;

  const cls = (i, j, ans) => {
    if (picks[i] === undefined) return "";
    if (j === ans) return "ok";
    return picks[i] === j ? "bad" : "";
  };

  return (
    <div className="p73-lab">
      <h2>Name the form of energy</h2>
      <p>Choose the correct answer for each question.</p>

      {ITEMS.map(([q, options, ans], i) => (
        <div className="p73-q" key={q}>
          <div className="p73-qhead"><span>{i + 1}</span><b>{q}</b></div>
          <div className="p73-opts">
            {options.map((o, j) => (
              <button key={o} className={cls(i, j, ans)} disabled={picks[i] !== undefined}
                onClick={() => setPicks({ ...picks, [i]: j })}>{o}</button>
            ))}
          </div>
        </div>
      ))}

      {done && <div className="p73-result">You got <b>{score} out of {ITEMS.length}</b> right.</div>}
      <div className="p73-btns"><button className="p73-btn" onClick={() => setPicks({})}>Try again</button></div>
    </div>
  );
}

/* ---------- page shell ---------- */
const SLIDES = [
  ["Forms of energy", Slide1, "Seven forms of energy, from motion to nuclear."],
  ["Energy changes form", Slide2, "Follow the energy as it changes from one form to another."],
  ["Pause and ponder", Slide3, "Where does the energy go when you ride a bicycle?"],
  ["Name the form", Slide4, "Test yourself on the seven forms."],
];

export default function FormsOfEnergy() {
  const [s, setS] = useState(0);
  const Cur = SLIDES[s][1];
  return (
    <div className="p73-page">
      <span className="p73-tag">7.3</span>
      <h1>7.3 Forms of Energy</h1>
      <p className="p73-sub">{SLIDES[s][0]}: {SLIDES[s][2]}</p>
      <div className="p73-bars">
        {SLIDES.map((x, i) => <button key={x[0]} title={x[0]} aria-label={x[0]} className={i === s ? "now" : i < s ? "done" : ""} onClick={() => setS(i)} />)}
      </div>
      <Cur key={s} />
      <div className="p73-footer">
        <button className="p73-btn" disabled={s === 0} onClick={() => setS(s - 1)}>← Back</button>
        <button className="p73-btn" disabled={s === SLIDES.length - 1} onClick={() => setS(s + 1)}>Next →</button>
      </div>
    </div>
  );
}