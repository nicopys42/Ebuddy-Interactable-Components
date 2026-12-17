import { useState, useRef, useEffect } from "react";
import "./7.2 Work.css";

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

const Meter = ({ label, v, max = 100, color, unit = "%" }) => (
  <div className="p72-meter">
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

/* ---------- Slide 1: work gives energy, energy can do work (Fig 7.8) ---------- */
function Slide1() {
  const [mode, setMode] = useState("ball");
  const [go, setGo] = useState(false);
  const t = useTween(go ? 1 : 0, 3400, mode);
  const ball = mode === "ball";
  const pick = (m) => { setMode(m); setGo(false); };

  /* cricket ball: throw (0 to .3), flight (.3 to .72), hit (.72 to 1) */
  const u1 = seg(t, 0, 0.3), u2 = seg(t, 0.3, 0.72), u3 = seg(t, 0.72, 1);
  const ang = mix(-2.4, -4.6, u1);
  const sn = Math.sin(ang), cs = Math.cos(ang);
  const throwArm = [22 * sn, -43 + 22 * cs, 42 * sn, -43 + 42 * cs];
  const H = (a) => [90 + 42 * Math.sin(a), 107 + 42 * Math.cos(a)]; // hand position in the scene
  const rel = H(-4.6);
  let bxp, byp;
  if (t < 0.3) { [bxp, byp] = H(ang); }
  else if (u3 === 0) { bxp = mix(rel[0], 462, u2); byp = mix(rel[1], 165, u2) - 30 * Math.sin(Math.PI * u2); }
  else { bxp = 462 - 26 * u3; byp = 165 + 34 * u3 * u3; }

  /* flowerpot: slides to the edge (.05 to .25), falls (.25 to .65), lands (.65 to 1) */
  const p1 = seg(t, 0.05, 0.25), p2 = seg(t, 0.25, 0.65), p3 = seg(t, 0.65, 1);
  const potX = p3 > 0 ? 372 + 8 * p3 : p2 > 0 ? mix(332, 372, p2) : mix(290, 332, p1);
  const potY = p3 > 0 ? 171 + 10 * p3 : p2 > 0 ? mix(95, 171, p2 * p2) : 95;

  const objE = ball ? u1 * 100 - 65 * u3 : 100 - 70 * p3;
  const tgtE = ball ? 65 * u3 : 70 * p3;

  const msg = t < 0.02
    ? (ball ? "Press Play: the fielder will throw the ball at the wicket." : "The pot was raised to this ledge earlier, so work was done on it. Press Play to let it fall.")
    : ball
      ? (t < 0.3 ? "The fielder applies a force on the ball over a distance. Work is done on the ball, so the ball gains energy."
        : t < 0.72 ? "The moving ball carries this energy towards the wicket."
          : "The ball does work on the wicket and transfers its energy to it. The wicket is knocked over.")
      : (t < 0.65 ? "The pot falls. It carries the energy it was given when it was raised."
        : "The pot does work on the box and transfers its energy to it. The box is dented.");

  return (
    <div className="p72-lab">
      <h2>Work gives an object energy</h2>
      <p className="p72-hint">An object with energy can do work on something else. Pick a scene and press Play.</p>
      <div className="p72-btns">
        <button className={`p72-chip ${ball ? "on" : ""}`} onClick={() => pick("ball")}>Fielder and wicket</button>
        <button className={`p72-chip ${!ball ? "on" : ""}`} onClick={() => pick("pot")}>Falling flowerpot</button>
        <button className="p72-btn" onClick={() => setGo(!go)}>{go ? "Reset" : "Play"}</button>
      </div>
      <div className="p72-tank">
        <svg viewBox="0 0 600 240">
          <Ground />
          {ball ? (
            <g>
              <Person x={90} y={150} arms={[throwArm, [-4, -22, -6, 0]]} />
              {[470, 482, 494].map((sx, i) => (
                <g key={sx}>
                  <g transform={`rotate(${u3 * (22 + i * 10)} ${sx} 205)`}>
                    <rect x={sx - 2.5} y="125" width="5" height="80" fill="#fde68a" stroke="#92400e" />
                  </g>
                </g>
              ))}
              {[0, 1].map((i) => (
                <rect key={i} x={472 + i * 12} y="121" width="10" height="3.5" fill="#fbbf24" stroke="#92400e" strokeWidth=".8"
                  transform={`translate(${u3 * (30 + i * 22)} ${-u3 * 60 + 90 * u3 * u3})`} />
              ))}
              <circle cx={bxp} cy={byp} r="6" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.2" />
              <path d={`M${bxp - 4} ${byp - 2} Q${bxp} ${byp + 2} ${bxp + 4} ${byp - 2}`} fill="none" stroke="#fecaca" strokeWidth="1" />
              <text x="470" y="228" style={{ fontSize: 12 }}>Wicket</text>
            </g>
          ) : (
            <g>
              <rect x="200" y="60" width="20" height="145" fill="#475569" />
              <rect x="200" y="95" width="138" height="10" fill="#94a3b8" />
              <rect x="345" y={171 + 10 * p3} width="54" height={34 - 10 * p3} fill="#a16207" stroke="#451a03" strokeWidth="2" />
              {p3 > 0.3 && <path d={`M358 ${176 + 10 * p3} l9 9 l-6 8 M384 ${176 + 10 * p3} l-7 9`} fill="none" stroke="#451a03" strokeWidth="2" strokeLinecap="round" />}
              <g transform={`translate(${potX} ${potY}) rotate(${p3 * 28})`}>
                <path d="M-16 -30 L16 -30 L11 0 L-11 0Z" fill="#c2410c" stroke="#7c2d12" strokeWidth="1.5" />
                <rect x="-18" y="-36" width="36" height="8" rx="2" fill="#ea580c" stroke="#7c2d12" />
                <path d="M0 -36 C-10 -52 -20 -46 -16 -58 M0 -36 C8 -54 20 -48 16 -60 M0 -36 V-56" stroke="#22c55e" strokeWidth="3" fill="none" strokeLinecap="round" />
              </g>
              <text x="352" y="228" style={{ fontSize: 12 }}>Box</text>
              {t < 0.25 && (
                <g>
                  <Arrow x1="185" y1="200" x2="185" y2="100" c="#4ade80" />
                  <text x="24" y="140">Raised to a height:</text>
                  <text x="24" y="158">work was done</text>
                </g>
              )}
            </g>
          )}
        </svg>
      </div>
      <div className="p72-meters">
        <Meter label={ball ? "Energy of the ball" : "Energy of the flowerpot"} v={objE} color="#fbbf24" />
        <Meter label={ball ? "Energy of the wicket" : "Energy of the box"} v={tgtE} color="#4ade80" />
      </div>
      <div className="p72-result">{msg}</div>
      <div className="p72-note"><b>Work and energy go together</b>When work is done on an object, the object gains energy. An object that has energy can then do work on another object and transfer that energy to it.</div>
    </div>
  );
}

/* ---------- Slide 2: work done = change in energy (Eq 7.3) ---------- */
function Slide2() {
  const [F, setF] = useState(40);
  const [s, setS] = useState(0);
  const st = useTween(s, 800);
  const cx = 150 + st * 70;
  const E = F * st;
  return (
    <div className="p72-lab">
      <h2>Work done = change in energy</h2>
      <p className="p72-hint">Pick the force of your push, then push the crate 1 m at a time. The crate starts at rest on a smooth floor.</p>
      <div className="p72-btns">
        {[20, 40, 60].map((f) => <button key={f} className={`p72-chip ${F === f ? "on" : ""}`} onClick={() => { setF(f); setS(0); }}>{f} N</button>)}
        <button className="p72-btn" disabled={s >= 5} onClick={() => setS(s + 1)}>Push 1 m</button>
        <button className="p72-chip" onClick={() => setS(0)}>Reset</button>
      </div>
      <div className="p72-tank">
        <svg viewBox="0 0 600 240">
          <Ground />
          {[0, 1, 2, 3, 4, 5].map((m) => (
            <g key={m}>
              <line x1={150 + m * 70} x2={150 + m * 70} y1="205" y2="212" stroke="#cbd5e1" />
              <text x={143 + m * 70} y="228" style={{ fontSize: 11 }}>{m} m</text>
            </g>
          ))}
          <Person x={cx - 60} y={150} arms={[[10, -22, 28, -10], [8, -24, 26, -12]]} />
          <rect x={cx - 32} y="135" width="64" height="70" fill="#92400e" stroke="#451a03" strokeWidth="2" />
          <path d={`M${cx - 32} 158 H${cx + 32} M${cx - 32} 182 H${cx + 32}`} stroke="#451a03" />
          <Arrow x1={cx - 32} y1="122" x2={cx - 32 + F * 1.3} y2="122" />
          <text x={cx - 32} y="114">F = {F} N</text>
          {st > 0.05 && <g><Arrow x1="150" y1="238" x2={cx} y2="238" c="#4ade80" /></g>}
        </svg>
      </div>
      <div className="p72-meters">
        <Meter label="Energy of the crate" v={E} max={300} unit=" J" color="#fbbf24" />
      </div>
      <div className="p72-result">
        Work done on the crate: W = F × s = {F} N × {s} m = <b>{F * s} J</b><br />
        Change in energy = {F * s} J − 0 J = <b>{F * s} J</b>. So work done = change in energy.
      </div>
      <div className="p72-note"><b>The work-energy theorem</b>The work done on an object is equal to the change in its energy. This also holds for a system of objects, and when the forces are not constant, which helps us solve problems that are hard to do directly.</div>
      <div className="p72-note"><b>The joule (J)</b>The SI unit of energy is the same as the SI unit of work: the joule. It is named after the scientist James Prescott Joule, who studied how mechanical energy and thermal energy are related and helped us understand how energy can change from one form to another.</div>
    </div>
  );
}

/* ---------- Slide 3: carrom (Example 7.3) ---------- */
function Slide3() {
  const [go, setGo] = useState(false);
  const t = useTween(go ? 1 : 0, 4200);
  const stx = t < 0.3 ? mix(140, 277, t / 0.3) : 277 + 28 * seg(t, 0.3, 1);
  const wx = t < 0.3 ? 300 : t < 0.6 ? mix(300, 380, seg(t, 0.3, 0.6)) : 380 + 15 * seg(t, 0.6, 1);
  const bk = t < 0.6 ? 400 : mix(400, 490, seg(t, 0.6, 1));
  const ek = seg(t, 0.3, 0.4), ew = seg(t, 0.6, 0.7);
  const eS = 100 - 60 * ek, eW = 60 * ek - 35 * ew, eB = 35 * ew;
  const c1 = t > 0.3 && t < 0.5, c2 = t > 0.6 && t < 0.8;
  const msg = t < 0.02 ? "Press Strike: the striker hits the white coin, which then hits the black coin."
    : t < 0.3 ? "The striker moves towards the white coin. It has energy."
      : t < 0.6 ? "Collision 1: the striker pushes the white coin forward, doing positive work on it. The white coin pushes back on the striker with an equal and opposite force, doing negative work on it."
        : "Collision 2: the white coin does positive work on the black coin, increasing its energy. The black coin does negative work on the white coin, decreasing its energy.";
  return (
    <div className="p72-lab">
      <h2>Example 7.3: a carrom shot</h2>
      <p className="p72-hint">Strike and follow the energy as it passes from coin to coin.</p>
      <div className="p72-btns">
        <button className="p72-btn" onClick={() => setGo(!go)}>{go ? "Reset" : "Strike"}</button>
      </div>
      <div className="p72-tank">
        <svg viewBox="0 0 600 240">
          <rect x="60" y="15" width="480" height="210" rx="10" fill="#92400e" />
          <rect x="76" y="31" width="448" height="178" fill="#fde68a" stroke="#451a03" strokeWidth="2" />
          {[[84, 39], [516, 39], [84, 201], [516, 201]].map(([px, py]) => <circle key={px + "-" + py} cx={px} cy={py} r="11" fill="#0f172a" />)}
          <circle cx="300" cy="120" r="34" fill="none" stroke="#b45309" strokeWidth="2" />
          <line x1="110" y1="120" x2="490" y2="120" stroke="#b45309" strokeWidth="1" strokeDasharray="4 5" />
          <circle cx={wx} cy="120" r="10" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" />
          <circle cx={wx} cy="120" r="5" fill="none" stroke="#94a3b8" />
          <circle cx={bk} cy="120" r="10" fill="#111827" stroke="#475569" strokeWidth="1.5" />
          <circle cx={bk} cy="120" r="5" fill="none" stroke="#475569" />
          <circle cx={stx} cy="120" r="13" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
          <circle cx={stx} cy="120" r="7" fill="none" stroke="#334155" />
          {c1 && (
            <g>
              <Arrow x1="295" y1="92" x2="335" y2="92" c="#4ade80" />
              <text x="262" y="82" style={{ fontSize: 12, fill: "#14532d" }}>+ work on white coin</text>
              <Arrow x1="272" y1="150" x2="232" y2="150" c="#f87171" />
              <text x="182" y="170" style={{ fontSize: 12, fill: "#7f1d1d" }}>− work on striker</text>
            </g>
          )}
          {c2 && (
            <g>
              <Arrow x1="395" y1="92" x2="435" y2="92" c="#4ade80" />
              <text x="360" y="82" style={{ fontSize: 12, fill: "#14532d" }}>+ work on black coin</text>
              <Arrow x1="370" y1="150" x2="330" y2="150" c="#f87171" />
              <text x="280" y="170" style={{ fontSize: 12, fill: "#7f1d1d" }}>− work on white coin</text>
            </g>
          )}
        </svg>
      </div>
      <div className="p72-meters">
        <Meter label="Energy of the striker" v={eS} color="#94a3b8" />
        <Meter label="Energy of the white coin" v={eW} color="#e2e8f0" />
        <Meter label="Energy of the black coin" v={eB} color="#475569" />
      </div>
      <div className="p72-result">{msg}</div>
      <div className="p72-signs">
        <div className={`p72-sign ${t > 0.3 ? "on" : ""}`}>
          <b>Collision 1</b>
          <span>Striker on white coin: <em className="pos">positive work</em>, its energy increases</span>
          <span>White coin on striker: <em className="neg">negative work</em>, its energy decreases</span>
        </div>
        <div className={`p72-sign ${t > 0.6 ? "on" : ""}`}>
          <b>Collision 2</b>
          <span>White coin on black coin: <em className="pos">positive work</em>, its energy increases</span>
          <span>Black coin on white coin: <em className="neg">negative work</em>, its energy decreases</span>
        </div>
      </div>
      <div className="p72-note"><b>Why the signs are opposite</b>By Newton's third law, two colliding coins push on each other with equal and opposite forces. The one that is pushed forward gains energy (positive work), and the one that pushes back loses energy (negative work).</div>
    </div>
  );
}

/* ---------- Slide 4: other ways to transfer energy (Ready to Go Beyond) ---------- */
const rectPt = (d) => {
  const W = 300, H = 80, P = 2 * (W + H);
  d = ((d % P) + P) % P;
  if (d < W) return [150 + d, 90];
  d -= W; if (d < H) return [450, 90 + d];
  d -= H; if (d < W) return [450 - d, 170];
  d -= W; return [150, 170 - d];
};
function Slide4() {
  const [kind, setKind] = useState("heat");
  const [go, setGo] = useState(false);
  const t = useTween(go ? 1 : 0, 3200, kind);
  const pick = (k) => { setKind(k); setGo(false); };
  const KINDS = [["heat", "Heat"], ["sun", "Radiation from the Sun"], ["elec", "Electric circuit"], ["sound", "Sound"]];
  const MSG = {
    heat: "Heat: when two objects at different temperatures touch, energy flows from the hotter one to the colder one.",
    sun: "Radiation: the Sun's energy reaches the Earth through space and warms it.",
    elec: "Electric circuit: the battery sends energy along the wires to the bulb, which lights up.",
    sound: "Sound: the vibrating speaker passes energy through the air, and the paper strip starts to vibrate.",
  };
  const wob = Math.sin(t * 60) * 16 * seg(t, 0.25, 0.5);
  return (
    <div className="p72-lab">
      <h2>Energy can be transferred in other ways</h2>
      <p className="p72-hint">Work is only one way to move energy from one object to another. Pick a way and press Play.</p>
      <div className="p72-btns">
        {KINDS.map(([k, l]) => <button key={k} className={`p72-chip ${kind === k ? "on" : ""}`} onClick={() => pick(k)}>{l}</button>)}
        <button className="p72-btn" onClick={() => setGo(!go)}>{go ? "Reset" : "Play"}</button>
      </div>
      <div className="p72-tank">
        <svg viewBox="0 0 600 240">
          {kind === "heat" && (
            <g>
              <rect x="170" y="100" width="130" height="90" rx="6" fill={lerpC("#ef4444", "#f59e0b", t)} />
              <rect x="300" y="100" width="130" height="90" rx="6" fill={lerpC("#3b82f6", "#f59e0b", t)} />
              <text x="205" y="150" style={{ fill: "#fff", fontSize: 18 }}>{Math.round(mix(80, 50, t))} °C</text>
              <text x="335" y="150" style={{ fill: "#fff", fontSize: 18 }}>{Math.round(mix(20, 50, t))} °C</text>
              <text x="212" y="86">Hotter object</text>
              <text x="336" y="86">Colder object</text>
              {go && t < 0.95 && <g opacity={1 - t}><Arrow x1="215" y1="215" x2="385" y2="215" c="#fbbf24" /><text x="262" y="208" style={{ fontSize: 12 }}>energy flows</text></g>}
            </g>
          )}
          {kind === "sun" && (
            <g>
              <circle cx="80" cy="120" r="40" fill="#fbbf24" />
              <circle cx="80" cy="120" r="52" fill="#fbbf24" opacity=".25" />
              {[[100, 120], [108, 110], [106, 140]].map(([sx, sy], i) => (
                <line key={i} x1={sx + 22} y1={sy} x2={478} y2={[104, 112, 130][i]} stroke="#fde047" strokeWidth="3" strokeDasharray="10 10" strokeDashoffset={-t * 400} opacity={go ? 1 : 0.35} />
              ))}
              <circle cx="505" cy="120" r={22 + 8 * t} fill="#fde047" opacity={0.3 * t} />
              <circle cx="505" cy="120" r="22" fill={lerpC("#1d4ed8", "#16a34a", t)} stroke="#e2e8f0" />
              <text x="56" y="196">Sun</text>
              <text x="482" y="196">Earth</text>
              <text x="190" y="200">Radiation crosses empty space</text>
            </g>
          )}
          {kind === "elec" && (
            <g>
              <path d="M150 90 H450 V170 H150 Z" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinejoin="round" />
              <rect x="134" y="112" width="32" height="38" fill="#1e293b" />
              <line x1="138" x2="162" y1="122" y2="122" stroke="#e2e8f0" strokeWidth="4" />
              <line x1="145" x2="155" y1="138" y2="138" stroke="#e2e8f0" strokeWidth="4" />
              <text x="100" y="100">Battery</text>
              <circle cx="450" cy="130" r={17 + 14 * t} fill="#fde047" opacity={0.35 * t} />
              <circle cx="450" cy="130" r="17" fill={lerpC("#475569", "#fde047", t)} stroke="#e2e8f0" strokeWidth="2" />
              <text x="425" y="168">Bulb</text>
              {t > 0.02 && [0, 1, 2, 3, 4, 5].map((i) => {
                const [dx, dy] = rectPt(((t * 2 + i / 6) % 1) * 760);
                return <circle key={i} cx={dx} cy={dy} r="4" fill="#38bdf8" />;
              })}
              <text x="190" y="212">Moving charges carry energy round the circuit</text>
            </g>
          )}
          {kind === "sound" && (
            <g>
              <rect x="70" y="100" width="22" height="40" rx="3" fill="#64748b" />
              <path d="M92 100 L122 78 L122 162 L92 140Z" fill="#94a3b8" />
              {t > 0.02 && [0, 1, 2, 3].map((i) => {
                const r = (((t * 1.6 + i / 4) % 1) * 330) + 14;
                return <path key={i} d={`M${122 + r * Math.cos(-0.8)} ${120 + r * Math.sin(-0.8)} A${r} ${r} 0 0 1 ${122 + r * Math.cos(0.8)} ${120 + r * Math.sin(0.8)}`} fill="none" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" opacity={1 - (r - 14) / 340} />;
              })}
              <rect x="486" y="60" width="8" height="90" fill="#f8fafc" transform={`rotate(${wob} 490 60)`} />
              <line x1="470" x2="510" y1="60" y2="60" stroke="#94a3b8" strokeWidth="4" />
              <text x="64" y="190">Speaker</text>
              <text x="450" y="190">Paper strip</text>
            </g>
          )}
        </svg>
      </div>
      <div className="p72-result">{go ? MSG[kind] : "Press Play to see how energy is transferred."}</div>
      <div className="p72-note"><b>Ready to go beyond</b>Mechanical work is one way to transfer energy, but it is not the only way. Energy also moves as heat, as radiation, through electric circuits and as sound waves, and in nuclear reactions, which power the Sun.</div>
    </div>
  );
}

/* ---------- page shell ---------- */
const SLIDES = [
  ["Work gives energy", Slide1, "Work done on an object gives it energy, which it can pass on."],
  ["Work = change in energy", Slide2, "The work done on an object equals the change in its energy."],
  ["Carrom: signs of work", Slide3, "Follow the energy through a carrom shot."],
  ["Other ways to transfer energy", Slide4, "Energy also moves by heat, radiation, electricity and sound."],
];

export default function WorkEnergyTheorem() {
  const [s, setS] = useState(0);
  const Cur = SLIDES[s][1];
  return (
    <div className="p72-page">
      <span className="p72-tag">7.2</span>
      <h1>7.2 The Work-Energy Theorem</h1>
      <p className="p72-sub">{SLIDES[s][0]}: {SLIDES[s][2]}</p>
      <div className="p72-bars">
        {SLIDES.map((x, i) => <button key={x[0]} title={x[0]} aria-label={x[0]} className={i === s ? "now" : i < s ? "done" : ""} onClick={() => setS(i)} />)}
      </div>
      <Cur key={s} />
      <div className="p72-footer">
        <button className="p72-btn" disabled={s === 0} onClick={() => setS(s - 1)}>← Back</button>
        <button className="p72-btn" disabled={s === SLIDES.length - 1} onClick={() => setS(s + 1)}>Next →</button>
      </div>
    </div>
  );
}