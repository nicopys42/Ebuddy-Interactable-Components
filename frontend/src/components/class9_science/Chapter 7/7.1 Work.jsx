import { useState, useRef, useEffect } from "react";
import "./7.1 Work.css";

/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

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

function useHold(fn, ms = 80) {
  const ref = useRef(fn);
  ref.current = fn;
  const timer = useRef(null);
  const [holding, setHolding] = useState(false);
  const stop = () => { clearInterval(timer.current); timer.current = null; setHolding(false); };
  const start = () => { if (timer.current) return; setHolding(true); timer.current = setInterval(() => ref.current(), ms); };
  useEffect(() => () => clearInterval(timer.current), []);
  return [{ onPointerDown: start, onPointerUp: stop, onPointerLeave: stop, onPointerCancel: stop }, holding];
}

const Meter = ({ label, v, color }) => (
  <div className="p7-meter">
    <span>{label}</span>
    <div><i style={{ width: `${clamp(v, 0, 100)}%`, background: color }} /></div>
    <span>{Math.round(clamp(v, 0, 100))}%</span>
  </div>
);

const Arrow = ({ x1, y1, x2, y2, c = "#fbbf24", w = 3 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  const pts = [[x2, y2], [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)], [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)]].map((q) => q.join(",")).join(" ");
  return <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} /><polygon points={pts} fill={c} /></g>;
};

/* A fully grown adult, origin at the hip. Arms: [elbowX, elbowY, handX, handY] from the shoulder (0,-43).
   arms[0] is the near arm (in front), arms[1] the far arm (behind, darker). legs[0] is the near leg. */
const Person = ({ x, y, lean = 0, shirt = "#1d4ed8", pants = "#1f2937", skin = "#b9805a", hair = "#1c1917", long = false, flip = 1, arms = [], legs = [[6, 28, 8, 55], [-6, 28, -8, 55]], nearOnly = false }) => {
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
  if (nearOnly) return <g transform={`translate(${x} ${y}) scale(${flip} 1)`}><g transform={`rotate(${lean})`}>{arms.slice(0, 1).map((a, i) => arm(a, i, false))}</g></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip} 1)`}>
      {legs.slice(1).map((l, i) => leg(l, i + 1, true))}
      {leg(legs[0], 0, false)}
      <path d="M-9 -7 Q-10 3 -7 8 L7 8 Q10 3 9 -7Z" fill={pants} />
      <g transform={`rotate(${lean})`}>
        {/* ===== HEAD + NECK + BACK HAIR ===== */}
        <g transform="translate(2 -62.5) scale(.25)">
          {long && (
            <g>
              {/* ponytail */}
              <path d="M-36 -44 C-66 -52 -92 -34 -92 0 C-92 32 -82 60 -68 80 C-60 62 -58 40 -58 22 C-58 4 -52 -10 -42 -18Z" fill={hair} />
              {/* highlight strands */}
              <path d="M-72 -30 C-84 -10 -82 30 -72 62" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}
          {/* neck */}
          <path d="M-27 12 L-23 84 L25 88 L18 38 Q6 44 -4 36Z" fill={skin} />
          <path d="M-2 38 C8 48 19 49 26 51 L22 68 L-8 64Z" fill="#000" opacity=".13" />
          {/* ear */}
          <path d="M-9 -10 C-18 -11 -20 1 -16 9 C-14 15 -9 17 -6 14 C-4 8 -4 -2 -6 -8 C-7 -10 -8 -10 -9 -10Z" fill={skin} />
          {/* skull + face in profile */}
          <path d="M-8 -50 C14 -52 32 -42 35 -24 C36 -18 37.5 -12 37 -8 C36 -5 33.5 -3 33.5 0 C35 6 41 11 47 17 C48.5 19.5 46 22.5 42 23 C40 23.5 38.5 24 37.5 24 C38.5 27 40 29.5 39 31 C37.5 32 37 33 38 34 C39.5 36.5 38.5 39 36 40 C34 41 33 43 36 46 C37 49 33 51 27 50.5 C18 50 6 44 -6 36 C-14 30 -26 26 -34 14 C-44 2 -46 -20 -34 -38 C-26 -48 -16 -51 -8 -50Z" fill={skin} />
          {/* soft shading: cheek, jaw, eye socket */}
          <path d="M-6 36 C6 44 18 50 27 50.5 C20 44 8 38 -2 26Z" fill="#000" opacity=".07" />
          <ellipse cx="14" cy="18" rx="12" ry="8" fill="#e11d48" opacity=".05" />
          <ellipse cx="22" cy="-3" rx="9" ry="6" fill="#000" opacity=".06" />
          {/* ear detail */}
          <path d="M-11 -5 C-15 -4 -15 3 -12 8 C-10 11 -8 10 -8 8" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1.6" strokeLinecap="round" />
          {/* eye */}
          <path d="M16 -2 Q22 -7 29 -3 Q23 2 16 -2Z" fill="#f8fafc" />
          <circle cx="24.5" cy="-3" r="2.9" fill="#4a2c17" />
          <circle cx="25" cy="-3" r="1.4" fill="#0b0b0b" />
          <circle cx="26" cy="-4" r=".8" fill="#fff" />
          <path d="M15.5 -2 Q22 -8.5 29.5 -3.4" fill="none" stroke="#1c1917" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M18 0.5 Q23 2.6 28 -0.8" fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="1" />
          {/* brow */}
          <path d="M11 -12 Q22 -18.5 35 -11.5" fill="none" stroke={hair} strokeWidth="3.4" strokeLinecap="round" />
          {/* nose: nostril + soft side shadow */}
          <path d="M39.5 20 Q42.5 19 43.8 21.4" fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M34 4 Q38 12 44 18" fill="none" stroke="#000" strokeOpacity=".10" strokeWidth="3" strokeLinecap="round" />
          {/* lips + mouth line */}
          <path d="M37.5 24.5 C39 27 40.4 29.5 39.4 31.4 L30 32.6 C33 31 35.5 28 37.5 24.5Z" fill="#9f4f3c" opacity=".75" />
          <path d="M39 33.6 C40 36 39 39 36.6 40 L30 36.5 C33 36.4 36.6 35.6 39 33.6Z" fill="#b25a45" opacity=".85" />
          <path d="M39.4 32.8 Q34 33.4 28 32" fill="none" stroke="#5b1f12" strokeOpacity=".7" strokeWidth="1.2" strokeLinecap="round" />
          {/* chin crease */}
          <path d="M33.5 42 Q30 43 27 42" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="1.2" strokeLinecap="round" />
          {/* hair (short, with hairline, temple and sideburn) */}
          <path d="M36 -29 C38 -45 22 -57 4 -57 C-24 -59 -49 -45 -47 -14 C-46 0 -43 10 -39 17 C-33 12 -24 6 -19 -1 L-15 -11 C-9 -10 -3 -9 0 -4 L4 3 L6 -8 C8 -16 14 -20 20 -24 C27 -27.5 32 -28 36 -29Z" fill={hair} />
          <path d="M-22 -50 C-34 -34 -40 -16 -40 2 M-8 -54 C-22 -42 -28 -24 -26 -10 M10 -54 C0 -44 -4 -32 -2 -20" fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M-30 -42 C-18 -52 0 -54 14 -50" fill="none" stroke="#fff" strokeOpacity=".10" strokeWidth="3" strokeLinecap="round" />

          {long && (
            <g>
              {/* hair tie where the ponytail starts */}
              <ellipse cx="-41" cy="-30" rx="5" ry="10" fill="#f43f5e" transform="rotate(-15 -41 -30)" />
              {/* hair pulled smoothly back from the forehead */}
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

const Ground = () => <rect y="205" width="600" height="35" fill="#334155" />;

/* ---------- Slide 1: energy at work (page 116) ---------- */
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
function Slide1() {
  const [on, setOn] = useState({});
  const tog = (k) => setOn({ ...on, [k]: !on[k] });
  const clock = useClock(!!on.food);
  const ph = on.food ? clock * 5 : 0;
  const L = 140, cyc = (clock * 34) % (2 * L);
  const wx = 60 + (cyc < L ? cyc : 2 * L - cyc);
  const face = cyc < L ? 1 : -1;
  const SRC = [["food", "Food: energy to walk"], ["elec", "Electricity: energy to rotate a fan"], ["fuel", "Fuel: energy to move a car"]];
  return (
    <div className="p7-lab">
      <h2>Energy is the capacity to do work</h2>
      <p className="p7-hint">Give each source its energy and watch what it can do.</p>
      <div className="p7-btns">
        {SRC.map(([k, l]) => <button key={k} className={`p7-chip ${on[k] ? "on" : ""}`} onClick={() => tog(k)}>{l}</button>)}
      </div>
      <div className="p7-tank">
        <svg viewBox="0 0 600 220">
          <rect y="185" width="600" height="35" fill="#334155" />
          <Person x={wx} flip={face} y={130 + (on.food ? 2 * Math.abs(Math.cos(ph)) : 0)} lean={on.food ? 4 : 0}
            arms={[swingArm(ph), swingArm(ph + Math.PI)]} legs={[stride(ph), stride(ph + Math.PI)]} />
          <path d="M300 185 L300 108" stroke="#94a3b8" strokeWidth="6" />
          <ellipse cx="300" cy="187" rx="30" ry="6" fill="#64748b" />
          <g className={on.elec ? "p7-spin" : ""} style={{ transformOrigin: "300px 100px", animationDuration: ".6s" }}>
            {[0, 120, 240].map((a) => <ellipse key={a} cx="300" cy="78" rx="9" ry="22" fill="#e2e8f0" transform={`rotate(${a} 300 100)`} />)}
          </g>
          <circle cx="300" cy="100" r="7" fill="#475569" />
          <g className={on.fuel ? "p7-stroll" : ""} style={{ "--d": "80px" }}>
            <rect x="400" y="150" width="100" height="26" rx="7" fill="#2563eb" />
            <path d="M418 150 L432 128 L470 128 L486 150 Z" fill="#2563eb" />
            <path d="M424 150 L435 133 L450 133 L450 150 Z M455 150 L455 133 L468 133 L479 150 Z" fill="#bae6fd" />
            <circle cx="422" cy="177" r="11" fill="#0f172a" /><circle cx="480" cy="177" r="11" fill="#0f172a" />
          </g>
          <text x="48" y="210">Walking</text><text x="276" y="210">Fan</text><text x="430" y="210">Car</text>
        </svg>
      </div>
      <div className="p7-result">
        {Object.values(on).some(Boolean) ? "Energy was used to do work: moving, rotating and driving." : "Without energy, nothing here can do any work."}
      </div>
    </div>
  );
}

/* ---------- Slide 2: lifting bags (Fig 7.2) ---------- */
const BAGSC = [
  { t: "1 bag up 1 m", mode: "one", F: 1, s: 1, eq: "50 N × 1 m = 50 J" },
  { t: "3 bags, one after another", mode: "seq", F: 1, s: 1, eq: "(50 N × 1 m) × 3 = 150 J" },
  { t: "3 bags together, 1 m", mode: "grp", F: 3, s: 1, eq: "150 N × 1 m = 150 J" },
  { t: "1 bag up 3 m", mode: "one", F: 1, s: 3, eq: "50 N × 3 m = 150 J" },
];
const Bag = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-15" y="-30" width="30" height="30" rx="4" fill="#a16207" stroke="#451a03" />
    <text x="-12" y="-11" style={{ fontSize: 10 }}>5 kg</text>
  </g>
);
/* two-bone IK for arms and legs: returns [jointX, jointY, endX, endY]; `pref` = direction the joint bends towards */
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

/* Lifting pose: hands = [[x, y], [x, y]] in scene coordinates. The person squats and leans just enough
   for the hands to reach, with fixed-length arms and feet planted on the ground. */
const liftPose = (px, hands) => {
  const UA = 25, FA = 22, rad = Math.PI / 180;
  const at = (k) => { const d = 28 * k, th = 60 * rad * k; return { d, th, sx: px + 43 * Math.sin(th), sy: 150 + d - 43 * Math.cos(th) }; };
  let k = 0, bestD = Infinity;
  for (let i = 0; i <= 50; i++) {
    const s = at(i / 50), dist = Math.hypot(hands[0][0] - s.sx, hands[0][1] - s.sy);
    if (dist <= 0.96 * (UA + FA)) { k = i / 50; break; }
    if (dist < bestD) { bestD = dist; k = i / 50; }
  }
  const { d, th } = at(k), y = 150 + d, cs = Math.cos(th), sn = Math.sin(th);
  const arms = hands.map(([hx, hy]) => {
    const vx = hx - px, vy = hy - y;
    return ik2(0, -43, vx * cs + vy * sn, -vx * sn + vy * cs, UA, FA, [-0.5, 1]);
  });
  const legs = [ik2(0, 0, 8 - 4 * k, 55 - d, 28, 28, [1, 0]), ik2(0, 0, -8 + 6 * k, 55 - d, 28, 28, [1, 0])];
  return { y, lean: th / rad, arms, legs };
};
function Slide2() {
  const [c, setC] = useState(0);
  const [up, setUp] = useState(false);
  const sc = BAGSC[c];
  const seq = sc.mode === "seq", grp = sc.mode === "grp";
  const top = seq ? 3 : 1;
  const p = useTween(up ? top : 0, 1400 * top, c);
  const bx = grp ? 355 : 345;
  const px = grp ? 276 : 294; // where the person stands
  const mix = (a, b, t) => a + (b - a) * t;
  // "seq": each bag gets one unit of p: [0-.12] hands reach down, [.12-.7] lift, [.7-1] slide onto the shelf
  const lift = (i) => clamp((clamp(p - i) - 0.12) / 0.58);
  const q = clamp((p - 0.1) / 0.9); // lift progress for "one bag" and "together"
  const bagPos = (i) => {
    if (!seq) return [bx, 205 - q * sc.s * 40];
    const sl = clamp((clamp(p - i) - 0.7) / 0.3);
    return [345 + sl * (85 + i * 38), 205 - lift(i) * 40];
  };
  const idx = seq ? clamp(Math.floor(p), 0, 2) : 0;
  const [ax, ay] = bagPos(idx);
  const f = clamp(p - idx), sl = clamp((f - 0.7) / 0.3);
  const e = seq ? clamp(f / 0.12) * (1 - clamp(sl / 0.15)) : clamp(p / 0.1); // 0 = hands relaxed, 1 = gripping the bag
  const gx = ax - (grp ? 45 : 12); // near hand grips the left edge of the bag
  const gx2 = ax + (grp ? -30 : 6); // far hand wraps round behind the bag
  const hands = [
    [mix(px + 6, gx, e), mix(153, ay - 13, e)],
    [mix(px + 4, gx2, e), mix(154, ay - 15, e)],
  ];
  const pose = liftPose(px, hands);
  const J = seq ? 150 : sc.F * 50 * sc.s;
  const done = seq ? 50 * (lift(0) + lift(1) + lift(2)) : J * q;
  return (
    <div className="p7-lab">
      <h2>Experiment: lift the bags</h2>
      <p className="p7-hint">Choose a way to lift, then press Lift. Each bag has a mass of 5 kg (take g = 10 m/s²).</p>
      <div className="p7-btns">
        {BAGSC.map((b, i) => <button key={b.t} className={`p7-chip ${c === i ? "on" : ""}`} onClick={() => { setC(i); setUp(false); }}>{b.t}</button>)}
      </div>
      <div className="p7-tank">
        <svg viewBox="0 0 600 240">
          <Ground />
          {[0, 1, 2, 3].map((k) => <g key={k}><line x1="580" x2="594" y1={205 - k * 40} y2={205 - k * 40} stroke="#94a3b8" /><text x="556" y={209 - k * 40} style={{ fontSize: 11 }}>{k} m</text></g>)}
          {seq && <g><rect x="395" y="165" width="150" height="5" fill="#94a3b8" /><line x1="400" x2="400" y1="170" y2="205" stroke="#94a3b8" strokeWidth="3" /><line x1="540" x2="540" y1="170" y2="205" stroke="#94a3b8" strokeWidth="3" /></g>}
          <Person x={px} y={pose.y} lean={pose.lean} arms={pose.arms} legs={pose.legs} />
          {seq ? [0, 1, 2].map((i) => { const [x, y] = bagPos(i); return <Bag key={i} x={x} y={y} />; })
            : grp ? [-33, 0, 33].map((o) => <Bag key={o} x={bx + o} y={ay} />) : <Bag x={bx} y={ay} />}
          <Person nearOnly x={px} y={pose.y} lean={pose.lean} arms={pose.arms} legs={pose.legs} />
        </svg>
      </div>
      <div className="p7-btns">
        <button className="p7-btn" onClick={() => setUp(!up)}>{up ? "Put the bags down" : "Lift"}</button>
      </div>
      <div className="p7-result">
        {sc.eq}<br />Work done so far: <b>{Math.round(done)} J</b>
      </div>
      <div className="p7-note">
        <b>Where does {sc.F * 50} N come from?</b>
        {grp
          ? <>Three bags together have a mass of 3 × 5 kg = 15 kg. Weight = m × g = 15 kg × 10 m/s² = <b>150 N</b> (downwards). To lift them at a steady speed, your force must balance the weight, so F = <b>150 N</b> upwards.</>
          : <>Each bag has a mass of 5 kg. Its weight = m × g = 5 kg × 10 m/s² = 50 N (downwards). To lift it at a steady speed, your force must balance the weight, so F = 50 N upwards.</>}
      </div>
      <div className="p7-note"><b>Observe</b>A larger force over the same distance, or the same force over a larger distance, gives proportionally more work.</div>
    </div>
  );
}
/* ---------- Slide 3: W = F x s ---------- */
function Slide3() {
  const [F, setF] = useState(40);
  const [s, setS] = useState(0);
  const st = useTween(s, 700);
  const cx = 200 + st * 60;
  const pose = liftPose(cx - 74, [[cx - 40, 161], [cx - 40, 167]]); // both hands on the crate face
  return (
    <div className="p7-lab">
      <h2>Work = force × displacement</h2>
      <p className="p7-hint">Pick the force of your push, then push the crate 1 m at a time.</p>
      <div className="p7-btns">
        {[20, 40, 60].map((f) => <button key={f} className={`p7-chip ${F === f ? "on" : ""}`} onClick={() => { setF(f); setS(0); }}>{f} N</button>)}
        <button className="p7-btn" disabled={s >= 5} onClick={() => setS(s + 1)}>Push 1 m</button>
        <button className="p7-chip" onClick={() => setS(0)}>Reset</button>
      </div>
      <div className="p7-tank">
        <svg viewBox="0 0 600 240">
          <Ground />
          {[0, 1, 2, 3, 4, 5].map((m) => <g key={m}><line x1={200 + m * 60} x2={200 + m * 60} y1="205" y2="212" stroke="#cbd5e1" /><text x={192 + m * 60} y="236" style={{ fontSize: 11 }}>{m} m</text></g>)}
          <Person x={cx - 74} y={pose.y} lean={pose.lean} arms={pose.arms} legs={pose.legs} />
          <rect x={cx - 36} y="153" width="72" height="52" fill="#92400e" stroke="#451a03" strokeWidth="2" />
          <path d={`M${cx - 36} 171 H${cx + 36} M${cx - 36} 188 H${cx + 36}`} stroke="#451a03" />
          <Arrow x1={cx - 36} y1="161" x2={cx - 36 + F * 1.3} y2="161" />
          <text x={cx - 30} y="146">F = {F} N</text>
          {st > 0.05 && <g><Arrow x1="200" y1="219" x2={cx} y2="219" c="#4ade80" /><text x={cx + 10} y="223" style={{ fontSize: 12 }}></text></g>}
        </svg>
      </div>
      <div className="p7-result">W = F × s = {F} N × {s} m = <b>{F * s} J</b></div>
      <div className="p7-note"><b>The joule (J)</b>1 J = 1 N × 1 m = 1 kg m² s⁻². One joule is the work done when a force of 1 newton moves an object 1 metre in the direction of the force.</div>
    </div>
  );
}

/* ---------- Slide 4: force-displacement graph (Fig 7.4) ---------- */
const FM = [
  ["Constant 10 N", () => 10],
  ["Increasing 0 to 10 N", (x) => 10 * x],
  ["Two steps: 4 N then 10 N", (x) => (x < 0.5 ? 4 : 10)],
];
function Slide4() {
  const [m, setM] = useState(0);
  const [go, setGo] = useState(false);
  const d = useTween(go ? 1 : 0, 2600);
  const f = FM[m][1];
  const X = (x) => 60 + x * 320, Y = (n) => 200 - n * 18;
  let area = 0;
  const pts = [[X(0), Y(0)]];
  for (let i = 0; i < 100; i++) {
    const x0 = i / 100;
    if (x0 >= d) break;
    const w = Math.min(0.01, d - x0);
    area += f(x0 + w / 2) * w;
    pts.push([X(x0 + w), Y(f(x0 + w / 2))]);
  }
  const last = pts[pts.length - 1][0];
  const full = Array.from({ length: 101 }, (_, i) => `${X(i / 100)},${Y(f(Math.min(0.999, i / 100 + 0.005)))}`).join(" ");
  return (
    <div className="p7-lab">
      <h2>Work as the area under the graph</h2>
      <p className="p7-hint">Pick a force pattern and sweep through 1 m of displacement.</p>
      <div className="p7-btns">
        {FM.map((x, i) => <button key={x[0]} className={`p7-chip ${m === i ? "on" : ""}`} onClick={() => { setM(i); setGo(false); }}>{x[0]}</button>)}
        <button className="p7-btn" onClick={() => setGo(!go)}>{go ? "Reset" : "Sweep displacement"}</button>
      </div>
      <div className="p7-tank">
        <svg viewBox="0 0 600 240">
          {[0, 2, 4, 6, 8, 10].map((n) => <g key={n}><line x1="60" x2="380" y1={Y(n)} y2={Y(n)} stroke="#475569" /><text x="34" y={Y(n) + 4} style={{ fontSize: 11 }}>{n}</text></g>)}
          {[0, 0.2, 0.4, 0.6, 0.8, 1].map((x) => <g key={x}><line x1={X(x)} x2={X(x)} y1="20" y2="200" stroke="#475569" /><text x={X(x) - 8} y="218" style={{ fontSize: 11 }}>{x}</text></g>)}
          <text x="10" y="14" style={{ fontSize: 11 }}>Force (N)</text><text x="250" y="236" style={{ fontSize: 11 }}>Displacement (m)</text>
          <polygon points={`${pts.map((q) => q.join(",")).join(" ")} ${last},${Y(0)}`} fill="#38bdf8" opacity=".55" />
          <polyline points={full} fill="none" stroke="#fbbf24" strokeWidth="3" />
          <line x1={X(d)} x2={X(d)} y1="20" y2="200" stroke="#4ade80" strokeWidth="2" strokeDasharray="5 4" />
          <text x="420" y="90" style={{ fontSize: 16 }}>Shaded area</text>
          <text x="420" y="116" style={{ fontSize: 22 }}>{area.toFixed(1)} J</text>
        </svg>
      </div>
      <div className="p7-result">Work done = area under the force-displacement graph = <b>{area.toFixed(1)} J</b></div>
      <div className="p7-note"><b>Check</b>Constant 10 N over 1 m gives a rectangle of 10 N × 1 m = 10 J. When the force is not constant, find the area under the curve.</div>
    </div>
  );
}

/* ---------- Slide 5: when work is zero ---------- */
function Slide5() {
  const [mode, setMode] = useState("wall");
  const [e, setE] = useState(0);
  const [go, setGo] = useState(false);
  const [hold, holding] = useHold(() => setE((v) => Math.min(100, v + 1.2)));
  const t = useTween(go ? 1 : 0, 2800, mode);
  const wall = mode === "wall", walk = mode === "walk";
  // the box starts on the ground. phases: reach for it -> pick it up / lift it -> (walk only) walk 5 m
  const grab = clamp(t / (walk ? 0.08 : 0.1)); // 0 = hands relaxed, 1 = hands on the box
  const up = walk ? clamp((t - 0.08) / 0.12) : clamp((t - 0.1) / 0.9); // how far the box has been raised
  const wk = walk ? clamp((t - 0.2) / 0.8) : 0; // walking progress
  const px = wall ? 262 : walk ? 90 + wk * 330 : 280;
  const bcy = 187 - up * (walk ? 63 : 60);
  const bcx = px + (walk ? 52 - up * 12 : 52);
  const mix = (a, b, k) => a + (b - a) * k;
  const pose = liftPose(px, [[mix(px + 6, bcx - 14, grab), mix(153, bcy + 4, grab)], [mix(px + 4, bcx + 2, grab), mix(154, bcy + 6, grab)]]);
  const swing = Math.sin(wk * 60) * 14 * clamp(wk / 0.05) * clamp((1 - wk) / 0.05);
  const legs = wall ? [[0, 28, 0, 55], [0, 28, 0, 55]]
    : walk && wk > 0 ? [ik2(0, 0, 8 + swing, 55, 28, 28, [1, 0]), ik2(0, 0, -8 - swing, 55, 28, 28, [1, 0])] : pose.legs;
  const pick = (m) => { setMode(m); setGo(false); setE(0); };
  return (
    <div className="p7-lab">
      <h2>When is the work done equal to zero?</h2>
      <div className="p7-btns">
        {[["wall", "Push a wall"], ["walk", "Carry a box sideways"], ["lift", "Lift a box up"]].map(([k, l]) => <button key={k} className={`p7-chip ${mode === k ? "on" : ""}`} onClick={() => pick(k)}>{l}</button>)}
      </div>
      <div className="p7-tank">
        <svg viewBox="0 0 600 240">
          <Ground />
          {wall && <g>
            <rect x="300" y="70" width="80" height="135" fill="#7c2d12" />
            <path d="M300 100 H380 M300 130 H380 M300 160 H380 M300 190 H380 M330 70 V100 M350 100 V130 M330 130 V160 M350 160 V190" stroke="#451a03" />
            <text x="396" y="130">Wall does not move</text><text x="396" y="150">s = 0</text>
          </g>}

          <Person x={px} y={wall ? 150 : pose.y} lean={wall ? (holding ? 20 : 6) : pose.lean} shirt="#047857" skin="#8d5524" arms={wall ? [[14, -32, 30, -34], [12, -28, 28, -30]] : pose.arms} legs={legs} />
          {!wall && <g><rect x={bcx - 18} y={bcy - 18} width="36" height="36" fill="#92400e" stroke="#451a03" strokeWidth="2" /><text x={bcx - 14} y={bcy + 4} style={{ fontSize: 10 }}>10 kg</text></g>}
          {!wall && <Person nearOnly x={px} y={pose.y} lean={pose.lean} shirt="#047857" skin="#8d5524" arms={pose.arms} legs={legs} />}
          {wall && holding && <g><Arrow x1="236" y1="118" x2="292" y2="118" c="#f87171" /><text x="200" y="108">F = 150 N</text></g>}
          {!wall && up > 0.02 && <g><Arrow x1={bcx + 28} y1={bcy - 6} x2={bcx + 28} y2={bcy - 36} /><text x={bcx + 36} y={bcy - 18}>F = 100 N</text></g>}
          {walk && wk > 0.02 && <Arrow x1="90" y1="226" x2={px} y2="226" c="#4ade80" />}
          {mode === "lift" && up > 0.02 && <Arrow x1={bcx + 105} y1="187" x2={bcx + 105} y2={bcy} c="#4ade80" />}
        </svg>
      </div>
      {wall ? (
        <>
          <div className="p7-btns">
            <button className="p7-btn" {...hold}>Hold to push the wall</button>
            <button className="p7-chip" onClick={() => setE(0)}>Rest</button>
          </div>
          <div className="p7-meters"><Meter label="Muscle effort" v={e} color="#f59e0b" /></div>
          <div className="p7-result">Force 150 N × displacement 0 m = <b>0 J</b>. You feel tired, but no work is done on the wall.</div>
          <div className="p7-note"><b>Why tired?</b>Your muscles repeatedly expand and contract, using internal energy of your body. Scientifically, work is done only when there is displacement.</div>
        </>
      ) : (
        <>
          <div className="p7-btns"><button className="p7-btn" onClick={() => setGo(!go)}>{walk ? (go ? "Walk back" : "Walk 5 m") : (go ? "Lower the box" : "Lift 1 m")}</button></div>
          <div className="p7-result">
            {walk ? <>Force is upward, displacement (<b>{(5 * wk).toFixed(1)} m</b>) is sideways: perpendicular, so work = <b>0 J</b>.</>
              : <>Force and displacement are both upward: W = 100 N × {up.toFixed(2)} m = <b>{Math.round(100 * up)} J</b></>}
          </div>
          {walk && <div className="p7-note"><b>Ready to go beyond</b>When the force is perpendicular to the displacement, the work done by that force is zero.</div>}
        </>
      )}
    </div>
  );
}

/* ---------- Slide 6: positive and negative work (wheelchair) ---------- */
function Slide6() {
  const [brake, setBrake] = useState(false);
  const [go, setGo] = useState(false);
  const t = useTween(go ? 1 : 0, 3000);
  const cx = 170 + t * 270, F = 60, s = 3 * t;
  const sign = brake ? -1 : 1;
  const W = sign * F * s;
  const ang = ((cx - 170) / 26) * 57.3;
  return (
    <div className="p7-lab">
      <h2>Positive and negative work</h2>
      <p className="p7-hint">The chair rolls 3 m forward. Choose how the person behind it uses the handles.</p>
      <div className="p7-btns">
        <button className={`p7-chip ${!brake ? "on" : ""}`} onClick={() => { setBrake(false); setGo(false); }}>Push forward</button>
        <button className={`p7-chip ${brake ? "on" : ""}`} onClick={() => { setBrake(true); setGo(false); }}>Pull back to slow it</button>
        <button className="p7-btn" onClick={() => setGo(!go)}>{go ? "Reset" : "Go"}</button>
      </div>
      <div className="p7-tank">
        <svg viewBox="0 0 600 240">
          <Ground />
          <Person x={cx - 62} y={150} lean={brake ? -8 : 8} shirt="#0f766e" skin="#8d5524" arms={[[14, -32, 27, -26], [12, -28, 25, -23]]} />
          <Person x={cx} y={162} long shirt="#be185d" skin="#d4a373" legs={[[30, 2, 34, 40], [28, 0, 32, 38]]} arms={[[10, -28, 26, -22], [8, -26, 24, -20]]} />
          <g stroke="#e2e8f0" fill="none">
            <circle cx={cx - 6} cy="179" r="26" strokeWidth="4" />
            <g transform={`rotate(${ang} ${cx - 6} 179)`} strokeWidth="2"><path d={`M${cx - 6} 153 V205 M${cx - 32} 179 H${cx + 20}`} /></g>
            <path d={`M${cx - 20} 168 H${cx + 22} M${cx - 20} 168 L${cx - 28} 124 L${cx - 40} 124 M${cx + 24} 170 L${cx + 34} 203`} strokeWidth="5" strokeLinecap="round" />
          </g>
          <circle cx={cx + 38} cy="197" r="8" fill="#e2e8f0" />
          {go && t < 0.97 && (brake
            ? <g><Arrow x1={cx - 10} y1="56" x2={cx - 70} y2="56" c="#f87171" /><text x={cx - 70} y="44">F (back)</text></g>
            : <g><Arrow x1={cx - 70} y1="56" x2={cx - 10} y2="56" c="#4ade80" /><text x={cx - 70} y="44">F (forward)</text></g>)}
          {t > 0.02 && <g><Arrow x1="170" y1="226" x2={cx} y2="226" c="#fbbf24" /><text x={cx + 8} y="230" style={{ fontSize: 12 }}>s = {s.toFixed(1)} m</text></g>}
        </svg>
      </div>
      <div className="p7-result">
        W = F × s = {sign > 0 ? "+" : "−"}{F} N × {s.toFixed(1)} m = <b>{W > 0 ? "+" : W < 0 ? "−" : ""}{Math.abs(W).toFixed(0)} J</b><br />
        {brake ? "Force is opposite to displacement: negative work." : "Force and displacement are in the same direction: positive work."}
      </div>
    </div>
  );
}

/* ---------- Goalkeeper glove ---------- */
const Glove = ({ x, y, dim }) => (
  <g transform={`translate(${x - 4} ${y}) rotate(-90)`} style={dim ? { filter: "brightness(.65)" } : undefined}>
    {/* wrist cuff (the end the arm goes into) */}
    <rect x="-7" y="9" width="14" height="12" rx="2" fill="#111827" />
    <rect x="-7" y="13" width="14" height="3" fill="#f59e0b" />
    {/* fingers */}
    {[-8, -4, 0, 4].map((fx, i) => (
      <rect key={i} x={fx} y={-16 + (i === 0 || i === 3 ? 2.5 : 0)} width="4.2" height={16 - (i === 0 || i === 3 ? 2.5 : 0)} rx="2.1" fill="#a3e635" stroke="#3f6212" strokeWidth="1" />
    ))}
    {/* palm */}
    <rect x="-9" y="-4" width="18" height="15" rx="5" fill="#bef264" stroke="#3f6212" strokeWidth="1" />
    <path d="M-5 1 H5 M-5 5 H5" stroke="#4d7c0f" strokeWidth="1" strokeLinecap="round" opacity=".7" />
    {/* thumb on the side */}
    <ellipse cx="10.5" cy="3" rx="3.6" ry="6.5" fill="#a3e635" stroke="#3f6212" strokeWidth="1" transform="rotate(25 10.5 3)" />
  </g>
);

/* ---------- Slide 7: goalkeeper (Example 7.2) ---------- */
function Slide7() {
  const [F, setF] = useState(200);
  const [go, setGo] = useState(false);
  const t = useTween(go ? 1 : 0, 2600);
  const m = clamp((t - 0.8) / 0.2) * 24;   // how far the whole keeper is pushed back
  const bx = 60 + 350 * clamp(t / 0.8) + m; // ball travels, then is pushed back with him
  const hxl = 30;                           // hand stays at the same distance from the body
  const kx = 470 + m;                       // keeper's position
  const sq = 1 - 0.14 * Math.sin(clamp((t - 0.8) / 0.2) * Math.PI); // ball squashes on impact
  const done = t > 0.99;
  const J = F * 0.15;
  return (
    <div className="p7-lab">
      <h2>Example 7.2: the goalkeeper stops the ball</h2>
      <p className="p7-hint">Choose the force of the goalkeeper's hand, then take the shot. The hand moves back 15 cm.</p>
      <div className="p7-btns">
        {[100, 200, 300].map((f) => <button key={f} className={`p7-chip ${F === f ? "on" : ""}`} onClick={() => { setF(f); setGo(false); }}>{f} N</button>)}
        <button className="p7-btn" onClick={() => setGo(!go)}>{go ? "Reset" : "Shoot"}</button>
      </div>
      <div className="p7-tank">
        <svg viewBox="0 0 600 240">
          <defs>
            <pattern id="gk-net" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0H7M0 0V7" stroke="#e2e8f0" strokeOpacity=".75" strokeWidth="1" />
            </pattern>
            <pattern id="gk-grass" width="24" height="35" patternUnits="userSpaceOnUse">
              <rect width="12" height="35" fill="#166534" /><rect x="12" width="12" height="35" fill="#14532d" />
            </pattern>
          </defs>

          {/* pitch */}
          <rect y="205" width="600" height="35" fill="url(#gk-grass)" />

          {/* goal, side view: ONE front post, net hanging back from it */}
          <polygon points="548,60 590,70 600,205 548,205" fill="#0f172a" opacity=".5" />
          <polygon points="548,60 590,70 600,205 548,205" fill="url(#gk-net)" />
          <path d="M548 60 L590 70 L600 205 H548" stroke="#cbd5e1" strokeWidth="2" fill="none" strokeLinejoin="round" />
          <path d="M548 205 V56" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" />

          {/* goalkeeper */}
          <Person x={kx} y={150} flip={-1} shirt="#f59e0b" pants="#111827" skin="#c68642"
            arms={[[14, -46, hxl, -52], [12, -40, hxl - 2, -46]]} />
          <Glove x={kx - hxl + 2} y={104} dim />
          <Glove x={kx - hxl} y={98} />

          {/* football */}
          <g transform={`translate(${bx} 98) scale(${sq} 1) rotate(${bx * 2.5})`}>
            <circle r="10" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.2" />
            <polygon points="0,-4.5 4.3,-1.4 2.7,3.6 -2.7,3.6 -4.3,-1.4" fill="#0f172a" />
            <path d="M0 -4.5 V-10 M4.3 -1.4 L9.5 -3 M2.7 3.6 L6 8 M-2.7 3.6 L-6 8 M-4.3 -1.4 L-9.5 -3" stroke="#0f172a" strokeWidth="1.2" />
          </g>

          {t > 0.02 && <Arrow x1={bx - 30} y1="70" x2={bx + 10} y2="70" c="#4ade80" />}
          {t > 0.8 && <g><Arrow x1={bx + 12} y1="128" x2={bx - 48} y2="128" c="#f87171" /><text x={bx - 50} y="148">F = {F} N</text></g>}
        </svg>
      </div>
      <div className="p7-result">
        {done ? <>Goalkeeper on ball: W = {F} N × (−0.15 m) = <b>−{J} J</b> (force opposite to displacement).<br />Ball on goalkeeper's hand: <b>+{J} J</b>.</>
          : "Take the shot to see the work done."}
      </div>
      <div className="p7-note"><b>Note</b>The ball and the goalkeeper apply equal opposite forces on each other. The ball does positive work on the goalkeeper, while the goalkeeper does negative work on the ball.</div>
    </div>
  );
}

/* ---------- Slide 8: dumbbell (Example 7.1) ---------- */
function Slide8() {
  const [target, setTarget] = useState(0);
  const [start, setStart] = useState(0);
  const t = useTween(target, 2200);
  const a = t * 2.2;
  const ex = 6, ey = -22;
  const hx = ex + 24 * Math.sin(a), hy = ey + 24 * Math.cos(a);
  const dir = target === 1 ? 1 : -1;
  const moved = Math.abs(t - start);
  const Wh = dir * 50 * 0.4 * moved;
  const fmt = (v) => `${v > 0.05 ? "+" : v < -0.05 ? "−" : ""}${Math.abs(v).toFixed(1)} J`;
  const press = (to) => { setStart(t); setTarget(to); };
  const X = 300 + hx, Y = 150 + hy;
  return (
    <div className="p7-lab">
      <h2>Example 7.1: lifting and lowering a dumbbell</h2>
      <p className="p7-hint">A 5 kg dumbbell needs an upward force of 50 N from her hand, in both directions.</p>
      <div className="p7-btns">
        <button className="p7-btn" disabled={target === 1} onClick={() => press(1)}>Lift it up</button>
        <button className="p7-btn" disabled={target === 0} onClick={() => press(0)}>Lower it slowly</button>
      </div>
      <div className="p7-tank">
        <svg viewBox="0 0 600 240">
          <Ground />
          <Person x={300} y={150} long shirt="#7c3aed" skin="#d4a373" arms={[[ex, ey, hx, hy], [-5, -22, -8, 0]]} legs={[[3, 28, 4, 55], [-3, 28, -4, 55]]} />
          <g transform={`translate(${X} ${Y})`}>
            <rect x="-14" y="-2.5" width="28" height="5" rx="2" fill="#e2e8f0" />
            <rect x="-22" y="-11" width="8" height="22" rx="3" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.5" />
            <rect x="14" y="-11" width="8" height="22" rx="3" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.5" />
            <ellipse cx="0" cy="0" rx="5.5" ry="6" fill="#d4a373" />
          </g>
          <Arrow x1={X + 36} y1={Y + 6} x2={X + 36} y2={Y - 26} />
          <text x={X + 44} y={Y - 10}>F = 50 N</text>
          {moved > 0.02 && (dir > 0 ? <Arrow x1="400" y1="170" x2="400" y2="110" c="#4ade80" /> : <Arrow x1="400" y1="110" x2="400" y2="170" c="#fb923c" />)}
          {moved > 0.02 && <text x="412" y="145">{dir > 0 ? "displacement up" : "displacement down"}</text>}
        </svg>
      </div>
      <div className="p7-result">
        {moved > 0.02 ? <>Work by her hand (force up, displacement {dir > 0 ? "up" : "down"}): <b>{fmt(Wh)}</b><br />Work by gravity on the dumbbell: <b>{fmt(-Wh)}</b></> : "Lift the dumbbell and then lower it to compare the signs."}
      </div>
      <div className="p7-note"><b>Answer</b>She does positive work while lifting, because the force and displacement are in the same direction. While lowering, the force is opposite to the displacement, so she does negative work. (Here 50 N × 0.4 m = 20 J.)</div>
    </div>
  );
}


/* ---------- page shell ---------- */
const SLIDES = [
  ["Energy at work", Slide1, "Energy is the capacity to do work: give each source its energy and watch."],
  ["Lifting bags", Slide2, "Lift 5 kg bags in different ways and compare the work done."],
  ["W = F × s", Slide3, "Push a crate and see work = force × displacement."],
  ["Force-displacement graph", Slide4, "Work is the area under the force-displacement graph."],
  ["Zero work", Slide5, "Find out when the work done is equal to zero."],
  ["Positive and negative work", Slide6, "Compare a force along the motion with one against it."],
  ["Goalkeeper", Slide7, "Example 7.2: the goalkeeper stops the ball."],
  ["Dumbbell", Slide8, "Example 7.1: lifting and lowering a dumbbell."],
];

export default function Work() {
  const [s, setS] = useState(0);
  const Cur = SLIDES[s][1];
  return (
    <div className="p7-page">
      <span className="p7-tag">7.1</span>
      <h1>Work, Energy, and Simple Machines: Work Done by a Constant Force</h1>
      <p className="p7-sub">{SLIDES[s][0]}: {SLIDES[s][2]}</p>
      <div className="p7-bars">
        {SLIDES.map((x, i) => <button key={x[0]} title={x[0]} className={i === s ? "now" : i < s ? "done" : ""} onClick={() => setS(i)} />)}
      </div>
      <Cur key={s} />
      <div className="p7-footer">
        <button className="p7-btn" disabled={s === 0} onClick={() => setS(s - 1)}>← Back</button>
        <button className="p7-btn" disabled={s === SLIDES.length - 1} onClick={() => setS(s + 1)}>Next →</button>
      </div>
    </div>
  );
}
