import { useEffect, useReducer, useRef, useState } from "react";
import "./6.2 Force.css";

/* ---------- helpers ---------- */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// runs step(dt) every animation frame and re-renders
function useFrame(step) {
  const [, bump] = useReducer((n) => n + 1, 0);
  const cb = useRef(step);
  cb.current = step;
  useEffect(() => {
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cb.current(dt);
      bump();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
}

function Arrow({ x, y, len, ang = 0, color = "#ef4444" }) {
  if (len < 3) return null;
  const L = Math.max(len, 12);
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`}>
      <line x1="0" y1="0" x2={L - 6} y2="0" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
      <polygon points={`${L},0 ${L - 11},-6 ${L - 11},6`} fill={color} />
    </g>
  );
}

// a button the learner presses and holds
function HoldBtn({ children, onHold, ghost, cls, disabled }) {
  return (
    <button
      className={cls || `t62-btn t62-hold ${ghost ? "ghost" : ""}`}
      disabled={disabled}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); onHold(true); }}
      onPointerUp={() => onHold(false)}
      onPointerCancel={() => onHold(false)}
      onLostPointerCapture={() => onHold(false)}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); onHold(true); } }}
      onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") onHold(false); }}
      onBlur={() => onHold(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

const SK = "#e8b48a";
// a person holding on to something at hand height. lean > 0 leans backwards, lean < 0 leans forwards.
function Puller({ x, y, dir = 1, lean = 10, shirt = "#3b82f6", hair = "#1f2937", you }) {
  const th = (-lean * Math.PI) / 180;
  const S = [20 * Math.sin(th), -22 - 20 * Math.cos(th)];
  const Hd = [28 * Math.sin(th), -22 - 28 * Math.cos(th)];
  const H = [15, -27];
  const E = [(S[0] + H[0]) / 2, (S[1] + H[1]) / 2 + 3];
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`scale(${dir} 1)`}>
        <path d="M0 -22 L11 0 M0 -22 L-7 0" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" fill="none" />
        <ellipse cx="13" cy="1" rx="5" ry="2.4" fill="#0f172a" />
        <ellipse cx="-8.5" cy="1" rx="5" ry="2.4" fill="#0f172a" />
        <line x1="0" y1="-22" x2={S[0]} y2={S[1]} stroke={shirt} strokeWidth="11" strokeLinecap="round" />
        <circle cx={Hd[0]} cy={Hd[1]} r="6.5" fill={SK} />
        <path d={`M${Hd[0] - 6.5} ${Hd[1]} A6.5 6.5 0 0 1 ${Hd[0] + 6.5} ${Hd[1]} Z`} fill={hair} />
        <circle cx={Hd[0] + 3} cy={Hd[1] + 0.8} r=".9" fill="#111827" />
        <polyline points={`${S[0]},${S[1]} ${E[0]},${E[1]} ${H[0]},${H[1]}`} fill="none" stroke={SK} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        <line x1={S[0]} y1={S[1]} x2={E[0]} y2={E[1]} stroke={shirt} strokeWidth="5" strokeLinecap="round" />
        <circle cx={H[0]} cy={H[1]} r="2.8" fill={SK} />
      </g>
            {you && (
        <g>
          <polygon points={`${Hd[0] * dir - 4},${Hd[1] - 17} ${Hd[0] * dir + 4},${Hd[1] - 17} ${Hd[0] * dir},${Hd[1] - 10}`} fill="#fde047" />
          <text x={Hd[0] * dir} y={Hd[1] - 20} textAnchor="middle" style={{ fill: "#fde047" }}>You</text>
        </g>
      )}
    </g>
  );
}

function Ground({ y = 110, h = 25 }) {
  return (
    <g>
      <rect y={y} width="320" height={h} fill="#166534" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 44} y={y + 3} width="22" height={h - 3} fill="rgba(255,255,255,.05)" />)}
      <rect y={y} width="320" height="3" fill="#22c55e" />
    </g>
  );
}

/* ---------- slide 1 · push the box, friction pushes back ---------- */
const MU = 20, MAXPUSH = 60, KACC = 1.6, BOXMAX = 150;
function Push() {
  const g = useRef({ hold: false, ht: 0, x: 0, v: 0, push: 0, fr: 0, net: 0, end: false });
  useFrame((dt) => {
    const s = g.current;
    const hold = s.hold && !s.end;
    s.ht = hold ? s.ht + dt : 0;
    s.push = hold ? Math.min(MAXPUSH, s.ht * 50) : 0;
    if (s.v > 0 || s.push > MU) {
      s.net = s.push - MU;
      s.fr = MU;
      s.v = Math.max(0, s.v + s.net * KACC * dt);
    } else {
      s.net = 0;
      s.fr = s.push;
      s.v = 0;
    }
    s.x += s.v * dt;
    if (s.x >= BOXMAX) { s.x = BOXMAX; s.v = 0; s.end = true; }
  });
  const s = g.current;
  const bx = 78 + s.x;
  const moving = s.v > 0;
  let msg, ok = false;
  if (s.end) msg = "The box reached the wall. Press Back to start.";
  else if (s.push > 0 && !moving) { msg = "Balanced: friction equals your push, so the box stays at rest."; ok = true; }
  else if (s.push > 0) msg = "Unbalanced: your push is bigger than friction, so the box speeds up.";
  else if (moving) msg = "Unbalanced: only friction acts now, so the box slows down.";
  else msg = "At rest. Press and hold the button to push the box.";
  return (
    <section className="t62-section">
      <h2>Push the box</h2>
      <p>Press and hold the button to push the box along the floor. Watch the forces. Let go and watch again.</p>
      <div className="t62-lab">
        <div className="t62-tank">
          <svg className="t62-svg" viewBox="0 0 320 135" role="img" aria-label="A person pushing a box with friction pushing back">
            <Ground />
            <rect x="272" y="60" width="12" height="50" fill="#64748b" />
            <Puller x={bx - 15} y={110} lean={-4 - s.push * 0.3} shirt="#3b82f6" />
            <rect x={bx} y="78" width="40" height="32" rx="3" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
            <path d={`M${bx} 78 L${bx + 40} 110 M${bx + 40} 78 L${bx} 110`} stroke="rgba(120,53,15,.3)" strokeWidth="1.5" />
            <Arrow x={bx + 2} y="64" len={s.push * 1.1} color="#ef4444" />
            {s.push > 0 && <text x={bx + 2} y="55">Your push</text>}
            <Arrow x={bx + 40} y="118" len={s.fr * 1.1} ang={180} color="#fbbf24" />
            {s.fr > 0 && <text x={bx + 40} y="131" textAnchor="end">Friction</text>}
          </svg>
        </div>
        <div className="t62-btns">
          <HoldBtn onHold={(v) => (g.current.hold = v)}>Hold to push</HoldBtn>
          <button className="t62-btn ghost" onClick={() => Object.assign(g.current, { x: 0, v: 0, ht: 0, end: false })}>Back to start</button>
        </div>
        <div className={`t62-status ${ok ? "ok" : "no"}`} role="status">{msg}</div>
        <div className="t62-readout" role="status">
          <div>{Math.round(s.push)} N<small>your push →</small></div>
          <div>{Math.round(s.fr)} N<small>friction ←</small></div>
          <div>{Math.round(Math.abs(s.net))} N<small>net force</small></div>
        </div>
      </div>
      <div className="t62-callout">
        <b>More than one force</b>
        In real life, seldom does only one force act on an object. When you push a box on the floor, friction also acts on it, in the direction opposite to your push.
      </div>
    </section>
  );
}

/* ---------- slide 2 · the floating ball ---------- */
const BR = 12, WATER = 74;
function Float() {
  const g = useRef({ y: 24, vy: 0, free: false });
  useFrame((dt) => {
    const s = g.current;
    if (!s.free) { s.y = 24; s.vy = 0; return; }
    const d = clamp(s.y + BR - WATER, 0, 2 * BR);
    const a = 300 * (1 - d / BR) - (d > 0 ? 3.2 : 0) * s.vy;
    s.vy += a * dt;
    s.y += s.vy * dt;
  });
  const s = g.current;
  const d = clamp(s.y + BR - WATER, 0, 2 * BR);
  const f = d / (2 * BR);
  const B = 10 * f;
  const net = 5 - B;
  const calm = s.free && Math.abs(s.vy) < 6 && Math.abs(net) < 0.2;
  let msg, ok = false;
  if (!s.free) msg = "The ball is in your hand. Drop it into the water.";
  else if (calm) { msg = "Balanced: the two forces are equal and opposite, so the ball floats still."; ok = true; }
  else if (d === 0) msg = "Falling: only gravity acts, nothing pushes up yet.";
  else msg = "Unbalanced: the forces are not equal, so the ball keeps moving up and down.";
  const push = () => { const q = g.current; if (q.free && q.y + BR > WATER) q.vy += 110; };
  return (
    <section className="t62-section">
      <h2>A ball floating on water</h2>
      <p>Drop the ball. Then tap the ball to push it under the water and watch how the two forces change.</p>
      <div className="t62-lab">
        <div className="t62-tank">
          <svg className="t62-svg" viewBox="0 0 320 140" role="img" aria-label="A ball floating in water with two force arrows">
            <g onPointerDown={push} style={{ cursor: "pointer" }}>
              <circle cx="160" cy={s.y} r="22" fill="transparent" />
              <circle cx="160" cy={s.y} r={BR} fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
              <path d={`M${160 - BR} ${s.y} Q160 ${s.y - 4} ${160 + BR} ${s.y}`} stroke="#b45309" strokeWidth="1.2" fill="none" />
            </g>
            <rect x="70" y={WATER} width="180" height={128 - WATER} fill="rgba(56,130,190,.45)" style={{ pointerEvents: "none" }} />
            <line x1="70" y1={WATER} x2="250" y2={WATER} stroke="rgba(230,240,247,.7)" strokeWidth="1.5" style={{ pointerEvents: "none" }} />
            <path className="t62-glass" d="M70 44 V128 H250 V44" />
            <Arrow x="148" y={s.y} len="34" ang={90} color="#ef4444" />
            <text x="138" y={s.y + 44} textAnchor="end">Gravitational force</text>
            <Arrow x="172" y={s.y} len={B * 6.8} ang={270} color="#4ade80" />
            {B > 0.5 && <text x="184" y={s.y - 22}>Buoyant force</text>}
          </svg>
        </div>
        <div className="t62-btns">
          <button className="t62-btn" disabled={s.free} onClick={() => { g.current.free = true; }}>Drop the ball</button>
          <button className="t62-btn ghost" disabled={!s.free} onClick={() => { g.current.free = false; }}>Pick the ball up</button>
        </div>
        <div className={`t62-status ${ok ? "ok" : "no"}`} role="status">{msg}</div>
        <div className="t62-readout" role="status">
          <div>5.0 N<small>gravitational force ↓</small></div>
          <div>{B.toFixed(1)} N<small>buoyant force ↑</small></div>
          <div>{Math.abs(net).toFixed(1)} N<small>net force {Math.abs(net) < 0.2 ? "" : net > 0 ? "(down)" : "(up)"}</small></div>
        </div>
      </div>
      <div className="t62-callout">
        <b>Two forces on the ball</b>
        The Earth pulls the ball down with the gravitational force. The water pushes it up with the buoyant force. When these two forces are equal in magnitude and opposite in direction, they cancel and the ball stays at rest.
      </div>
    </section>
  );
}

/* ---------- slide 3 · tug of war ---------- */
/* ---------- slide 3 · tug of war ---------- */
const TEAM = 140, OPP = 270, MAXP = 180, STEADY = 130, DEAD = 12, WIN = 45;
function Tug() {
  const g = useRef({ down: false, pull: 0, off: 0, hold: 0, age: 0, round: 0, st: "play", t: 0, mine: TEAM, theirs: OPP, net: TEAM - OPP });
  useEffect(() => {
    const dn = (e) => {
      if (e.code !== "Space" || e.repeat) return;
      const a = document.activeElement;
      if (a && a.tagName === "BUTTON") return;
      e.preventDefault();
      g.current.down = true;
    };
    const up = (e) => { if (e.code === "Space") g.current.down = false; };
    window.addEventListener("keydown", dn);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", dn); window.removeEventListener("keyup", up); };
  }, []);
  useFrame((dt) => {
    const s = g.current;
    if (s.st !== "play") { s.down = false; return; }   // everything freezes when the round ends
    s.t += dt;
    const cap = s.round === 0 ? STEADY : MAXP;
    if (s.down) s.pull = Math.min(cap, s.pull + (s.pull < STEADY ? 260 : 40) * dt);
    else s.pull = Math.max(0, s.pull - 160 * dt);
    s.mine = TEAM + s.pull;
    s.theirs = OPP + 6 * Math.sin(s.t * 2.2);
    s.net = s.mine - s.theirs;
    s.age += dt;
    if (s.age < 1.5) return; // a moment to get ready
    if (Math.abs(s.net) > DEAD) s.off -= Math.sign(s.net) * (Math.abs(s.net) - DEAD) * 0.2 * dt;
    if (s.round === 0) {
      s.hold = Math.abs(s.net) <= DEAD ? s.hold + dt : 0;
      if (s.hold >= 3) s.st = "balanced";
    }
    if (s.off <= -WIN) { s.off = -WIN; s.st = "won"; }
    if (s.off >= WIN) { s.off = WIN; s.st = "lost"; }
  });
  const reset = (round) => Object.assign(g.current, { down: false, pull: 0, off: 0, hold: 0, age: 0, st: "play", round });
  const s = g.current;
  const bal = Math.abs(s.net) <= DEAD;
  const off = s.off;
  const leanL = 8 + (s.mine / 320) * 26;
  const leanR = 8 + (s.theirs / 320) * 26;
  const netShown = bal ? 0 : Math.round(Math.abs(s.net));
  let pill, pillOk = false;
  if (s.st === "play" && s.age < 1.5) pill = "Get ready... then press and hold PULL!";
  else if (bal) { pill = "Balanced: the rope does not move"; pillOk = true; }
  else if (s.net > 0) pill = "Unbalanced: the rope moves towards your team";
  else pill = "Unbalanced: the rope moves towards the other team";
  const goal = s.round === 0
    ? "Goal 1: press and hold PULL. You pull with a steady 130 N. Keep the rope still for 3 seconds."
    : "Goal 2: keep holding PULL. The longer you hold, the harder you pull. Drag the flag over your line.";
  return (
    <section className="t62-section">
      <h2>Tug of war: you are on the team</h2>
      <p>You are the green player at the front of the left team. Your two team mates already pull, and so does the other team. Press and hold PULL to add your own force.</p>
      <div className="t62-lab">
        <div className="t62-tank">
          <svg className="t62-svg" viewBox="0 0 320 160" role="img" aria-label="Two teams in a tug of war">
            <Ground y={135} h={25} />
            <line x1="160" y1="131" x2="160" y2="149" stroke="#f8fafc" strokeWidth="2" />
            <line x1={160 - WIN} y1="129" x2={160 - WIN} y2="149" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1={160 + WIN} y1="129" x2={160 + WIN} y2="149" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x={160 - WIN} y="157" textAnchor="middle">Your line</text>
            <text x={160 + WIN} y="157" textAnchor="middle">Their line</text>
            <Puller x={58 + off} y={135} lean={leanL} shirt="#3b82f6" hair="#1f2937" />
            <Puller x={88 + off} y={135} lean={leanL} shirt="#60a5fa" hair="#7c2d12" />
            <Puller x={118 + off} y={135} lean={leanL + s.pull / 30} shirt="#22c55e" hair="#111827" you />
            {[[262, "#ef4444", "#1f2937"], [232, "#f97316", "#451a03"], [202, "#dc2626", "#111827"]].map(([x, c, h]) => (
              <Puller key={x} x={x + off} y={135} dir={-1} lean={leanR} shirt={c} hair={h} />
            ))}
            <line x1={66 + off} y1="108" x2={254 + off} y2="108" stroke="#d6b27a" strokeWidth="3.2" strokeLinecap="round" />
            <line x1={66 + off} y1="108" x2={254 + off} y2="108" stroke="#a67c3d" strokeWidth="3.2" strokeDasharray="2 4" />
            <line x1={160 + off} y1="84" x2={160 + off} y2="108" stroke="#e2e8f0" strokeWidth="1.5" />
            <polygon points={`${160 + off},84 ${174 + off},89 ${160 + off},94`} fill="#ef4444" />
            {/* top rows: team names, arrows, net force */}
            <text x="150" y="10" textAnchor="end">Your team {Math.round(s.mine)} N</text>
            <text x="170" y="10">Other team {Math.round(s.theirs)} N</text>
            <Arrow x="150" y="20" len={s.mine * 0.19} ang={180} color="#ef4444" />
            <Arrow x="170" y="20" len={s.theirs * 0.19} ang={0} color="#ef4444" />
            {!bal && <Arrow x="160" y="31" len={Math.abs(s.net) * 0.19} ang={s.net > 0 ? 180 : 0} color="#4ade80" />}
            <text x="160" y="48" textAnchor="middle" style={{ fill: "#4ade80" }}>Net force {netShown} N</text>
          </svg>
        </div>
        <div className={`t62-status ${pillOk ? "ok" : "no"}`} role="status">{pill}</div>
        {s.round === 0 && s.st === "play" && <div className="t62-meter goal" aria-label="Seconds held still"><i style={{ width: `${Math.min(100, (s.hold / 3) * 100)}%` }} /></div>}
        {s.st === "play" && <p className="t62-hint"><b>{goal}</b> You can also hold the Space bar. Forces within about 12 N of each other count as balanced, because the players' feet grip the ground.</p>}
        <HoldBtn cls="t62-pad" disabled={s.st !== "play"} onHold={(v) => { g.current.down = v; }}>
          PULL!<small>press and hold</small>
        </HoldBtn>
        <div className="t62-pullbar"><span>Your pull</span><div className="t62-meter"><i style={{ width: `${(s.pull / MAXP) * 100}%` }} /></div><output>{Math.round(s.pull)} N</output></div>
        <div className="t62-readout" role="status">
          <div>{Math.round(s.mine)} N<small>your team ←</small></div>
          <div>{Math.round(s.theirs)} N<small>other team →</small></div>
          <div>{netShown} N<small>net force</small></div>
        </div>

        {s.st === "balanced" && (
          <div className="t62-callout" role="status">
            <b>Balanced forces!</b>
            Your team pulled left with about {Math.round(s.mine)} N and the other team pulled right with about {Math.round(s.theirs)} N. The forces were equal in magnitude and opposite in direction, so the net force was zero and the rope did not move.
            <div className="t62-btns"><button className="t62-btn" onClick={() => reset(1)}>Next: win the tug of war</button></div>
          </div>
        )}
        {s.st === "won" && (
          <div className="t62-callout" role="status">
            <b>You won!</b>
            Your team pulled with a larger force, so the forces were unbalanced. The net force was the difference of the two forces, about {Math.round(Math.abs(s.net))} N, and it acted towards your team, so the rope moved your way.
            <div className="t62-btns"><button className="t62-btn" onClick={() => reset(0)}>Play again</button></div>
          </div>
        )}
        {s.st === "lost" && (
          <div className="t62-callout" role="status">
            <b>The other team pulled you over</b>
            Their force was larger than your team's, so the forces were unbalanced and the rope moved towards them. Press and hold PULL sooner and for longer.
            <div className="t62-btns"><button className="t62-btn" onClick={() => reset(s.round)}>Try again</button></div>
          </div>
        )}
      </div>
      <div className="t62-callout">
        <b>Balanced forces</b>
        When two teams pull the rope with forces that are equal in magnitude and opposite in direction, the rope does not move. Such forces are called <span className="t62-term">balanced forces</span>. If one team pulls harder, the forces are no longer balanced and the rope moves in the direction of the larger force.
      </div>
      <div className="t62-callout">
        <b>Net force</b>
        If the forces on an object are unbalanced, a non-zero <span className="t62-term">net force</span> acts on it. When two forces are opposite in direction but unequal in magnitude, the net force is the <span className="t62-term">difference</span> of the two forces, and it acts in the direction of the larger force.
      </div>
    </section>
  );
}

/* ---------- slide 4 · push the stalled car ---------- */
const CAR_F = 40, CAR_RUN = 120, CAR_V = 0.4;
function Car() {
  const g = useRef({ me: false, friend: false, x: 0, t: 0, done: false, times: {}, mineF: 0, friendF: 0, net: 0 });
  useFrame((dt) => {
    const s = g.current;
    const on = s.me && !s.done;
    s.mineF = on ? CAR_F : 0;
    s.friendF = on && s.friend ? CAR_F : 0;
    s.net = s.mineF + s.friendF;
    if (on) { s.t += dt; s.x += s.net * CAR_V * dt; }
    if (s.x >= CAR_RUN && !s.done) { s.x = CAR_RUN; s.done = true; s.times[s.friend ? "with" : "alone"] = s.t; }
  });
  const s = g.current;
  const cx = 96 + s.x;
  const lean = s.mineF ? -18 : -3;
  const al = s.mineF * 0.55;
  return (
    <section className="t62-section">
      <h2>Push the stalled car</h2>
      <p>The car has stalled. Hold the button to push it into the garage. First do it alone, then ask a friend to help and compare.</p>
      <div className="t62-lab">
        <div className="t62-tank">
          <svg className="t62-svg" viewBox="0 0 320 135" role="img" aria-label="Pushing a stalled car towards a garage">
            <rect y="104" width="320" height="31" fill="#475569" />
            <path d={"M0 120 " + "h14 m12 0 ".repeat(12)} stroke="#e2e8f0" strokeWidth="1.5" fill="none" opacity=".6" />
            <polygon points="262,64 292,46 322,64" fill="#334155" />
            <rect x="268" y="62" width="48" height="42" fill="#475569" />
            <rect x="276" y="70" width="34" height="34" fill="#1e293b" />
            <text x="292" y="58" textAnchor="middle">Garage</text>
            {s.friend && <g transform="scale(.94) translate(0 7)"><Puller x={(cx - 19) / 0.94} y={110} lean={s.friendF ? -18 : -3} shirt="#f97316" hair="#451a03" /></g>}
            <Puller x={cx - 15} y={110} lean={lean} shirt="#3b82f6" />
            <g transform={`translate(${cx} 0)`}>
              <path d="M0 100 V90 Q0 85 6 84 L16 82 L24 69 Q27 66 32 66 H46 Q51 66 54 70 L60 82 Q66 84 66 90 V100 Z" fill="#6366f1" stroke="#3730a3" strokeWidth="1.2" />
              <path d="M26 70 L20 81 H38 V70 Z M41 70 V81 H57 L52 72 Q51 70 48 70 Z" fill="#bfdbfe" />
              <circle cx="14" cy="102" r="7" fill="#111827" stroke="#6b7280" strokeWidth="1.5" /><circle cx="14" cy="102" r="2.6" fill="#9ca3af" />
              <circle cx="52" cy="102" r="7" fill="#111827" stroke="#6b7280" strokeWidth="1.5" /><circle cx="52" cy="102" r="2.6" fill="#9ca3af" />
            </g>
            {s.mineF > 0 && (
              <g>
                <Arrow x={cx + 4} y="18" len={al} color="#ef4444" />
                <text x={cx + 8 + al} y="21">You {s.mineF} N</text>
              </g>
            )}
            {s.friendF > 0 && (
              <g>
                <Arrow x={cx + 4} y="32" len={al} color="#f97316" />
                <text x={cx + 8 + al} y="35">Friend {s.friendF} N</text>
              </g>
            )}
            {s.net > 0 && (
              <g>
                <Arrow x={cx + 4} y="48" len={s.net * 0.55} color="#4ade80" />
                <text x={cx + 8 + s.net * 0.55} y="51" style={{ fill: "#4ade80" }}>Net {s.net} N</text>
              </g>
            )}
          </svg>
        </div>
        <div className="t62-btns">
          <HoldBtn onHold={(v) => (g.current.me = v)}>Hold to push</HoldBtn>
          <button className="t62-btn ghost" onClick={() => { g.current.friend = !g.current.friend; }}>{s.friend ? "Friend goes away" : "Ask a friend to help"}</button>
          <button className="t62-btn ghost" onClick={() => Object.assign(g.current, { x: 0, t: 0, done: false })}>Back to start</button>
        </div>
        <p className="t62-hint">{s.friend ? "Your friend pushes whenever you push." : "You are pushing alone."}</p>
        <div className="t62-readout" role="status">
          <div>{s.mineF} N<small>your push →</small></div>
          <div>{s.friendF} N<small>friend's push →</small></div>
          <div>{s.net} N<small>net force</small></div>
        </div>
        <div className="t62-readout two" role="status">
          <div>{s.times.alone ? `${s.times.alone.toFixed(1)} s` : "..."}<small>time pushing alone</small></div>
          <div>{s.times.with ? `${s.times.with.toFixed(1)} s` : "..."}<small>time with a friend</small></div>
        </div>
        {s.done && (
          <div className="t62-callout" role="status">
            <b>In the garage!</b>
            {s.friend ? "With your friend the two forces acted in the same direction and added up, so the net force was twice as big and the car moved faster." : "Alone, only your force acted. Now ask a friend to help and push the car again."}
          </div>
        )}
      </div>
      <div className="t62-callout">
        <b>Forces in the same direction</b>
        When two forces act on an object in the same direction, the net force is the <span className="t62-term">sum</span> of the two forces, and it acts in the same direction as both of them.
      </div>
    </section>
  );
}

/* ---------- slide 5 · Example 6.1 ---------- */
const CASES = {
  a: { f: [10, 6], d: [1, 1], ans: "Net force = 10 N + 6 N = 16 N, acting towards the right side." },
  b: { f: [10, 6], d: [1, -1], ans: "Net force = 10 N − 6 N = 4 N, acting towards the right side." },
  c: { f: [10, 6], d: [-1, 1], ans: "Net force = 10 N − 6 N = 4 N, acting towards the left side." },
};
function Example() {
  const [k, setK] = useState("a");
  const g = useRef({ A: false, B: false, AB: false, x: 0, tried: false, net: 0, a: false, b: false });
  const c = CASES[k];
  useFrame((dt) => {
    const s = g.current;
    s.a = s.A || s.AB;
    s.b = s.B || s.AB;
    s.net = (s.a ? c.f[0] * c.d[0] : 0) + (s.b ? c.f[1] * c.d[1] : 0);
    s.x = clamp(s.x + s.net * 3 * dt, -70, 70);
    if (s.a && s.b) s.tried = true;
  });
  const pick = (key) => { Object.assign(g.current, { A: false, B: false, AB: false, x: 0, tried: false }); setK(key); };
  const s = g.current;
  const bx = 160 + s.x;
  const act = [s.a, s.b];
  const arrow = (d) => (d > 0 ? "→" : "←");
  let eq = "...";
  if (s.a && s.b) {
    const same = c.d[0] === c.d[1];
    eq = same ? `${c.f[0]} N + ${c.f[1]} N = ${Math.abs(s.net)} N` : `${c.f[0]} N − ${c.f[1]} N = ${Math.abs(s.net)} N`;
  } else if (s.a || s.b) eq = `${Math.abs(s.net)} N`;
  return (
    <section className="t62-section">
      <h2>Example 6.1: net force on a block</h2>
      <p>Two forces of 10 N and 6 N can act on a block lying on a table. Pick a case. Then hold each force on its own, and both together, and see how the block moves.</p>
      <div className="t62-lab">
        <div className="t62-btns" role="tablist">
          {Object.keys(CASES).map((key) => (
            <button key={key} role="tab" aria-selected={k === key} className={`t62-chip ${k === key ? "is-on" : ""}`} onClick={() => pick(key)}>Case ({key})</button>
          ))}
        </div>
        <div className="t62-tank">
          <svg className="t62-svg" viewBox="0 0 320 135" role="img" aria-label="A block on a table with two forces">
            <rect y="110" width="320" height="25" fill="#475569" />
            <line x1="160" y1="104" x2="160" y2="116" stroke="rgba(255,255,255,.4)" strokeWidth="1.5" strokeDasharray="2 2" />
            <rect x={bx - 22} y="78" width="44" height="32" rx="3" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
            {[0, 1].map((i) => {
              if (!act[i]) return null;
              const d = c.d[i], len = c.f[i] * 5, sx = d > 0 ? bx + 22 : bx - 22, y = 90 + i * 12;
              return (
                <g key={i}>
                  <Arrow x={sx} y={y} len={len} ang={d > 0 ? 0 : 180} color={i ? "#fbbf24" : "#ef4444"} />
                  <text x={sx + d * (len + 4)} y={y + 3} textAnchor={d > 0 ? "start" : "end"}>{c.f[i]} N</text>
                </g>
              );
            })}
            {s.net !== 0 && (
              <g>
                <Arrow x={bx} y="62" len={Math.abs(s.net) * 5} ang={s.net > 0 ? 0 : 180} color="#4ade80" />
                <text x={bx} y="52" textAnchor="middle" style={{ fill: "#4ade80" }}>Net force {Math.abs(s.net)} N</text>
              </g>
            )}
          </svg>
        </div>
        <div className="t62-btns">
          <HoldBtn onHold={(v) => (g.current.A = v)}>Hold: {c.f[0]} N {arrow(c.d[0])}</HoldBtn>
          <HoldBtn onHold={(v) => (g.current.B = v)}>Hold: {c.f[1]} N {arrow(c.d[1])}</HoldBtn>
          <HoldBtn onHold={(v) => (g.current.AB = v)}>Hold: both forces</HoldBtn>
          <button className="t62-btn ghost" onClick={() => { g.current.x = 0; }}>Back to start</button>
        </div>
        <div className="t62-readout" role="status">
          <div>{eq}<small>what the forces add up to</small></div>
          <div>{s.net === 0 ? "None" : s.net > 0 ? "Right →" : "← Left"}<small>direction of net force</small></div>
          <div>{Math.abs(s.net)} N<small>net force</small></div>
        </div>
        {s.tried && <div className="t62-callout" role="status"><b>Answer ({k})</b>{c.ans}</div>}
      </div>
      <div className="t62-callout">
        <b>The question</b>
        Two forces of 10 N and 6 N act on a block lying on a table in three different ways. Find the magnitude and direction of the net force on the block in each case.
      </div>
    </section>
  );
}

/* ---------- slide 6 · ready to go beyond ---------- */
function Beyond() {
  const g = useRef({ L: false, R: false, B: false, ang: 0, t: 0, both: false, one: false });
  useFrame((dt) => {
    const s = g.current;
    const l = s.L || s.B, r = s.R || s.B;
    s.l = l; s.r = r;
    s.both = l && r;
    s.one = (l || r) && !s.both;
    s.t += dt;
    s.ang += (s.both ? 110 : s.one ? 45 : 0) * dt;
  });
  const s = g.current;
  const shake = s.one ? Math.sin(s.t * 40) * 1.4 : 0;
  return (
    <section className="t62-section">
      <h2>Ready to go beyond</h2>
      <p>Some forces are neither along the same line nor directly opposite. Turn the tap by pushing its two ends with equal and opposite forces.</p>
      <div className="t62-lab">
        <div className="t62-tank">
          <svg className="t62-svg" viewBox="0 0 320 150" role="img" aria-label="A tap handle turned by two equal and opposite forces">
            <g transform={`translate(${shake} 0)`}>
              <circle cx="160" cy="75" r="46" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
              <line x1="160" y1="75" x2="160" y2="31" stroke="rgba(255,255,255,.35)" strokeWidth="2" />
              <g transform={`rotate(${s.ang} 160 75)`}>
                <rect x="100" y="69" width="120" height="12" rx="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
                <circle cx="104" cy="75" r="7" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
                <circle cx="216" cy="75" r="7" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
                <circle cx="160" cy="75" r="9" fill="#64748b" />
                {s.l && <Arrow x="104" y="64" len="38" ang={270} color="#ef4444" />}
                {s.r && <Arrow x="216" y="86" len="38" ang={90} color="#fbbf24" />}
              </g>
            </g>
            <text x="12" y="16">Top view of a tap</text>
          </svg>
        </div>
        <div className="t62-btns">
          <HoldBtn onHold={(v) => (g.current.L = v)}>Hold: push left end up</HoldBtn>
          <HoldBtn onHold={(v) => (g.current.R = v)}>Hold: push right end down</HoldBtn>
          <HoldBtn onHold={(v) => (g.current.B = v)}>Hold: push both ends</HoldBtn>
        </div>
        <div className="t62-readout" role="status">
          <div>{s.both ? "0 N" : s.one ? "20 N" : "0 N"}<small>net force</small></div>
          <div>{s.both || s.one ? "Turning" : "Not turning"}<small>the handle</small></div>
          <div>{Math.round(s.ang)}°<small>turned so far</small></div>
        </div>
        {s.both && <div className="t62-status ok" role="status">Equal and opposite forces: the net force is zero, yet the handle turns.</div>}
        {s.one && <div className="t62-status no" role="status">Only one force: the net force is not zero, so the whole tap is pushed sideways as well.</div>}
      </div>
      <div className="t62-callout">
        <b>Ready to go beyond</b>
        There are situations in which forces do not act parallel or opposite to each other. You will learn how to calculate the net force in such cases in higher grades. When equal and opposite forces are applied to two different ends of an extended object, such as a handlebar or a tap, the object turns. You will also learn about this in higher grades.
      </div>
    </section>
  );
}

/* ---------- shell ---------- */
const SL = [
  { tag: "6.2", title: "6.2 Balanced and Unbalanced Forces", sub: "More than one force can act at the same time", C: Push },
  { tag: "6.2", title: "Forces on a floating ball", sub: "Gravity pulls down, water pushes up", C: Float },
  { tag: "6.2", title: "Tug of war", sub: "Be a member of the team", C: Tug },
  { tag: "6.2", title: "Forces in the same direction", sub: "Push the stalled car", C: Car },
  { tag: "6.2", title: "Example 6.1", sub: "Net force on a block", C: Example },
  { tag: "6.2", title: "Ready to go beyond", sub: "Equal and opposite forces that turn things", C: Beyond },
];

export default function Topic62() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (n) => { if (n < 0 || n >= SL.length) return; setDir(n > i ? 1 : -1); setI(n); };
  const S = SL[i], C = S.C;
  return (
    <div className="t62-page">
      <header className="t62-hero">
        <span className="t62-tag">{S.tag}</span>
        <h1>{S.title}</h1>
        <p>{S.sub}</p>
      </header>
      <nav className="t62-bars" aria-label="Slides">
        {SL.map((s, k) => <button key={k} className={`t62-bar ${k === i ? "now" : ""}`} aria-label={`Slide ${k + 1}: ${s.title}`} aria-current={k === i ? "step" : undefined} onClick={() => go(k)} />)}
      </nav>
      <main className="t62-slide" key={i} style={{ "--dir": dir }}><C /></main>
      <footer className="t62-footer">
        <button className="t62-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
        <span className="t62-hint">{i + 1} / {SL.length}</span>
        <button className="t62-btn" disabled={i === SL.length - 1} onClick={() => go(i + 1)}>Next</button>
      </footer>
    </div>
  );
}