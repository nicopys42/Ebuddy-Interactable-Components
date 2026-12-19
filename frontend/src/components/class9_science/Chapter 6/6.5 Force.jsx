import { useEffect, useReducer, useRef, useState } from "react";
import "./6.5 Force.css";

/* ---------- shared helpers ---------- */
function useFrame(step) {
  const [, bump] = useReducer((n) => n + 1, 0);
  const cb = useRef(step);
  cb.current = step;
  useEffect(() => {
    let raf, last = performance.now();
    const tick = (now) => {
      cb.current(Math.min(0.05, (now - last) / 1000));
      last = now;
      bump();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
}

/* turns a pointer event into scene (SVG) coordinates */
function usePointer() {
  const svg = useRef(null);
  const pt = (e) => {
    const s = svg.current, p = s.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(s.getScreenCTM().inverse());
    return { x: q.x, y: q.y };
  };
  return [svg, pt];
}
const grab = (e) => e.currentTarget.setPointerCapture(e.pointerId);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const Scene = ({ h = 120, label, svg, children, ...ev }) => (
  <div className="t65-tank">
    <svg ref={svg} className="t65-svg" viewBox={`0 0 320 ${h}`} role="img" aria-label={label} {...ev}>{children}</svg>
  </div>
);

function Arrow({ x, y, len, color }) {
  if (Math.abs(len) < 4) return null;
  const d = Math.sign(len);
  return (
    <g stroke={color} fill={color}>
      <line x1={x} y1={y} x2={x + len - d * 7} y2={y} strokeWidth="3.5" />
      <polygon stroke="none" points={`${x + len},${y} ${x + len - d * 9},${y - 6} ${x + len - d * 9},${y + 6}`} />
    </g>
  );
}

const Wheel = ({ cx, cy }) => <circle cx={cx} cy={cy} r="4" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1" />;

const Legend = ({ items }) => items.map(([c, t], i) => (
  <g key={t}><circle cx={14 + i * 78} cy="12" r="4" fill={c} /><text x={22 + i * 78} y="15" fontSize="9" fill="#fff">{t}</text></g>
));

/* ---------- 1. Pull the cart ---------- */
function Pull() {
  const [svg, pt] = usePointer();

  const g = useRef({ x: 30, v: 0, hand: null });
  const pull = () => {
    const s = g.current;
    return s.hand === null ? 0 : clamp(s.hand - (s.x + 64), 0, 100);
  };
  useFrame((dt) => {
    const s = g.current;
    s.v += ((pull() * 0.3) / 2) * dt;
    s.x += s.v * 6 * dt;
    if (s.x > 330) s.x = -60;
  });
  const s = g.current, st = pull(), F = st * 0.3, a = F / 2;
  return (
    <>
      <p>A 2 kg cart sits on a smooth track. Press and drag ahead of the cart to pull it with a rope. The farther you hold your hand, the harder you pull.</p>
      <Scene svg={svg} h={130} label="Cart pulled by a rope"
        onPointerDown={(e) => { grab(e); g.current.hand = pt(e).x; }}
        onPointerMove={(e) => { if (g.current.hand !== null) g.current.hand = pt(e).x; }}
        onPointerUp={() => (g.current.hand = null)}
        onPointerCancel={() => (g.current.hand = null)}>
        <rect y="100" width="320" height="30" fill="#94a3b8" />
        <g transform={`translate(${s.x} 0)`}>
          <rect y="68" width="50" height="26" rx="5" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
          <rect x="30" y="72" width="14" height="10" rx="2" fill="#e0f2fe" />
          <Wheel cx={12} cy={97} /><Wheel cx={38} cy={97} />
        </g>
        {s.hand !== null && (
          <>
            <line x1={s.x + 50} y1="80" x2={s.x + 64 + st} y2="80" stroke="#fde68a" strokeWidth="2.5" />
            <circle cx={s.x + 64 + st} cy="80" r="8" fill="#fed7aa" stroke="#7c4a1c" strokeWidth="2" />
          </>
        )}
        <Arrow x={s.x + 25} y={58} len={F * 3} color="#f87171" />
        <Arrow x={s.x + 25} y={46} len={a * 6} color="#4ade80" />
        <Legend items={[["#f87171", "Net force"], ["#4ade80", "Acceleration"]]} />
      </Scene>
      <div className="t65-stats">
        <b className={F > 0 ? "hot" : ""}>Force {F.toFixed(1)} N</b>
        <b>Mass 2 kg</b>
        <b className={a > 0 ? "hot" : ""}>Acceleration {a.toFixed(1)} m/s²</b>
        <b>Velocity {s.v.toFixed(1)} m/s</b>
      </div>
      <p className="t65-say">
        {F > 0 ? `a = F ÷ m = ${F.toFixed(1)} ÷ 2 = ${a.toFixed(1)} m/s²` : s.v > 0.2 ? "No pull, so no acceleration. The cart keeps its velocity." : "Press and drag ahead of the cart."}
      </p>
      <div className="t65-row">
  <button className="t65-btn t65-ghost" onClick={() => (g.current.v = 0)}>Stop the cart</button>
  <button className="t65-btn" onClick={() => Object.assign(g.current, { x: 30, v: 0, hand: null })}>Start again</button>
</div>
      <div className="t65-key">
        <b>Newton’s second law of motion can be stated as:</b>
        <p>When a net force acts on an object, the object accelerates in the direction of the net force. The magnitude of the acceleration is proportional to the magnitude of the net force and is inversely proportional to the mass of the object.</p>
        <p>a = F ÷ m, or F = ma. One newton (1 N) is the force that produces an acceleration of 1 m/s² in an object of mass 1 kg.</p>
      </div>
    </>
  );
}

/* ---------- 2. Activity 6.3: coins in the cup ---------- */
const CUP_X = 276;
function Force() {
  const [svg, pt] = usePointer();
  const [log, setLog] = useState([]);
  const g = useRef({ x: 14, v: 0, t: 0, run: false, done: false, held: -1, p: { x: 0, y: 0 }, zone: ["pile", "pile", "pile", "pile"] });
  const cupY = () => 92 + (g.current.x - 14) * 0.5;
  const layout = () => {
    const s = g.current, cy = cupY();
    let j = 0;
    return s.zone.map((z, k) => k === s.held ? s.p : z === "cup" ? { x: CUP_X + (j % 2 ? 4 : -4), y: cy + 10 - 7 * j++ } : { x: 24 + k * 26, y: 168 });
  };
  const count = () => g.current.zone.filter((z, k) => z === "cup" && k !== g.current.held).length;
  useFrame((dt) => {
    const s = g.current;
    if (!s.run) return;
    const n = count();
    s.t += dt; s.v += n * 25 * dt; s.x += s.v * dt;
    if (s.x >= 150) {
      s.x = 150; s.run = false; s.done = true;
      const entry = { n, t: s.t };
      setLog((l) => [...l.slice(-3), entry]);
    }
  });
  const s = g.current, n = count(), pos = layout(), cy = cupY();
  const reset = () => Object.assign(g.current, { x: 14, v: 0, t: 0, run: false, done: false });
  return (
    <>
      <p>Activity 6.3: the hanging cup pulls the cart through a pulley. Drag coins from the pile into the cup. Each coin adds 2 N of pull. Then release the cart.</p>
      <Scene svg={svg} h={190} label="Cart pulled by coins in a cup"
        onPointerDown={(e) => {
          const q = g.current;
          if (q.run) return;
          const p = pt(e);
          const k = layout().findIndex((c) => Math.hypot(c.x - p.x, c.y - p.y) < 14);
          if (k >= 0) { grab(e); q.held = k; q.p = p; }
        }}
        onPointerMove={(e) => { if (g.current.held >= 0) g.current.p = pt(e); }}
        onPointerUp={() => {
          const q = g.current;
          if (q.held < 0) return;
          q.zone[q.held] = Math.hypot(q.p.x - CUP_X, q.p.y - (cupY() + 8)) < 36 ? "cup" : "pile";
          q.held = -1;
        }}>
        <rect x="0" y="70" width="262" height="7" fill="#d08c45" />
        <rect x="236" y="77" width="8" height="75" fill="#a16207" opacity=".8" />
        <line x1={s.x + 44} y1="55" x2="268" y2="55" stroke="#fde68a" strokeWidth="1.5" />
        <line x1="276" y1="63" x2="276" y2={cy} stroke="#fde68a" strokeWidth="1.5" />
        <circle cx="268" cy="63" r="8" fill="#cbd5e1" stroke="#fff" />
        <g transform={`translate(${s.x} 0)`}>
          <rect y="46" width="44" height="18" rx="4" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
          <Wheel cx={10} cy={66} /><Wheel cx={34} cy={66} />
        </g>
        <polygon points={`${CUP_X - 15},${cy} ${CUP_X + 15},${cy} ${CUP_X + 11},${cy + 18} ${CUP_X - 11},${cy + 18}`} fill="#e2e8f0" stroke="#fff" />
        {s.held >= 0 && <circle cx={CUP_X} cy={cy + 8} r="30" fill="none" stroke="#4ade80" strokeDasharray="4 4" />}
        <text x="22" y="150" fontSize="9" fill="#fff">Coin pile</text>
        {pos.map((c, k) => (
          <g key={k}>
            <circle cx={c.x} cy={c.y} r="9" fill="#fbbf24" stroke="#92400e" strokeWidth="1.5" />
            <text x={c.x} y={c.y + 2.5} textAnchor="middle" fontSize="7" fill="#78350f">2 N</text>
          </g>
        ))}
      </Scene>
      <div className="t65-stats">
        <b className={n ? "hot" : ""}>Force {2 * n} N</b>
        <b>Mass 2 kg</b>
        <b className={n ? "hot" : ""}>a = {n} m/s²</b>
      </div>
      <div className="t65-row">
        <button className="t65-btn" disabled={s.run || s.done || n === 0} onClick={() => { s.run = true; s.t = 0; s.v = 0; }}>Release the cart</button>
        <button className="t65-btn t65-ghost" disabled={s.x === 14 && !s.run} onClick={reset}>Reset cart</button>
      </div>
      <div className="t65-log">{log.map((r, i) => <span key={i}>{2 * r.n} N → a = {r.n} m/s², {r.t.toFixed(1)} s</span>)}</div>
      <p className="t65-say">{s.run ? "The cart is accelerating…" : s.done ? "Try a different number of coins and compare." : n === 0 ? "Drag at least one coin into the cup." : "Ready. Release the cart."}</p>
      <div className="t65-key"><b>More force, more acceleration</b>For the same mass, the acceleration is directly proportional to the net force. Double the force and the acceleration doubles, so the cart covers the same distance in less time.</div>
    </>
  );
}

/* ---------- 3. Activity 6.4: load the cart, hold to push ---------- */
const START = 14, END = 254;
function Mass() {
  const [svg, pt] = usePointer();
  const g = useRef({ xa: START, va: 0, xb: START, vb: 0, push: false, load: [false, false, false] });
  useFrame((dt) => {
    const s = g.current, n = s.load.filter(Boolean).length;
    s.va += (s.push ? 10 : 0) * dt;
    s.vb += (s.push ? 10 / (1 + n) : 0) * dt;
    s.xa += s.va * 6 * dt; s.xb += s.vb * 6 * dt;
    if (s.xa >= END) { s.xa = END; s.va = 0; }
    if (s.xb >= END) { s.xb = END; s.vb = 0; }
  });
  const s = g.current, n = s.load.filter(Boolean).length;
  const levels = () => { let L = 0; return s.load.map((on) => (on ? L++ : -1)); };
  const atStart = s.xa <= START + 0.5 && s.xb <= START + 0.5;
  const aB = 10 / (1 + n);
  return (
    <>
     <p><b>Both carts weigh 1 kg.</b> Add blocks to your cart, then hold any cart to push both with 10 N.</p>
      <Scene svg={svg} h={200} label="Two carts pushed with the same force"
        onPointerDown={(e) => {
          grab(e);
          const q = g.current, p = pt(e), lv = levels();
          if (atStart) {
            for (let k = 0; k < 3; k++) {
              if (q.load[k] && p.x > q.xb + 14 && p.x < q.xb + 32 && p.y > 116 - 18 * (lv[k] + 1) && p.y < 116 - 18 * lv[k]) { q.load[k] = false; return; }
              if (!q.load[k] && p.x > 30 + k * 34 && p.x < 52 + k * 34 && p.y > 168 && p.y < 194) { q.load[k] = true; return; }
            }
          }
          if (p.y > 32 && p.y < 60 && p.x > q.xa && p.x < q.xa + 46) q.push = true;
          if (p.y > 116 && p.y < 140 && p.x > q.xb && p.x < q.xb + 46) q.push = true;
        }}
        onPointerUp={() => (g.current.push = false)}
        onPointerCancel={() => (g.current.push = false)}>
        <line x1="300" y1="20" x2="300" y2="150" stroke="#fde047" strokeDasharray="4 4" />
        <rect y="60" width="320" height="4" fill="#94a3b8" />
        <rect y="140" width="320" height="4" fill="#94a3b8" />
        <text x="8" y="26" fontSize="10" fill="#fff">Cart A: 1 kg</text>
        <text x="8" y="156" fontSize="10" fill="#fff">Your cart: {1 + n} kg</text>
        <g transform={`translate(${s.xa} 0)`}>
          <rect y="36" width="46" height="18" rx="4" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
          <Wheel cx={11} cy={56} /><Wheel cx={35} cy={56} />
        </g>
        <g transform={`translate(${s.xb} 0)`}>
          <rect y="116" width="46" height="18" rx="4" fill="#a78bfa" stroke="#fff" strokeWidth="1.5" />
          <Wheel cx={11} cy={136} /><Wheel cx={35} cy={136} />
        </g>
        {s.load.map((on, k) => {
          const L = levels()[k];
          const x = on ? s.xb + 14 : 30 + k * 34, y = on ? 116 - 18 * (L + 1) : 172;
          return (
            <g key={k}>
              <rect x={x} y={y} width={on ? 18 : 22} height={on ? 18 : 22} rx="3" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
              <text x={x + (on ? 9 : 11)} y={y + (on ? 12 : 14)} textAnchor="middle" fontSize="7" fill="#451a03">1 kg</text>
            </g>
          );
        })}
        {s.push && (<><Arrow x={s.xa - 34} y={45} len={26} color="#f87171" /><Arrow x={s.xb - 34} y={125} len={26} color="#f87171" /></>)}
       <text x="160" y="186" textAnchor="middle" fontSize="9" fill="#fff">{atStart ? "Tap a block to add or remove" : ""}</text>
      </Scene>
      <div className="t65-stats">
        
        <b>Cart A: a = 10.0 m/s²</b>
        <b className={n ? "hot" : ""}>Your cart: a = {aB.toFixed(1)} m/s²</b>
      </div>
      <div className="t65-row">
        <button className="t65-btn t65-ghost" onClick={() => Object.assign(g.current, { xa: START, va: 0, xb: START, vb: 0, push: false })}>Back to start</button>
      </div>
      
      <div className="t65-key"><b>More mass, less acceleration</b>Same force: double the mass, half the acceleration.</div>
    </>
  );
}

/* ---------- 4. Direction of acceleration: air hockey puck ---------- */
const WORDS = ["right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right"];
const dirWord = (ux, uy) => WORDS[((Math.round((Math.atan2(uy, ux) * 4) / Math.PI) % 8) + 8) % 8];
function Puck() {
  const [svg, pt] = usePointer();
  const g = useRef({ x: 160, y: 90, vx: 0, vy: 0, push: null, last: null });
  useFrame((dt) => {
    const s = g.current;
    if (s.push) {
      s.vx += s.push.ux * 90 * dt; s.vy += s.push.uy * 90 * dt;
      s.push.t -= dt;
      if (s.push.t <= 0) s.push = null;
    }
    const sp = Math.hypot(s.vx, s.vy);
    if (sp > 260) { s.vx *= 260 / sp; s.vy *= 260 / sp; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x < 22) { s.x = 22; s.vx = Math.abs(s.vx); }
    if (s.x > 298) { s.x = 298; s.vx = -Math.abs(s.vx); }
    if (s.y < 22) { s.y = 22; s.vy = Math.abs(s.vy); }
    if (s.y > 158) { s.y = 158; s.vy = -Math.abs(s.vy); }
  });
  const s = g.current, sp = Math.hypot(s.vx, s.vy);
  const angle = (ux, uy) => (Math.atan2(uy, ux) * 180) / Math.PI;
  return (
    <>
      <p><b>Tap the edge of the puck.</b> Which way does it speed up?</p>
      <Scene svg={svg} h={200} label="Air hockey puck pushed from different sides"
        onPointerDown={(e) => {
          const q = g.current, p = pt(e), d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d < 34 && d > 3) {
            const ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
            q.push = { ux, uy, t: 0.3, at: p };
            q.last = { from: dirWord(-ux, -uy), to: dirWord(ux, uy) };
          }
        }}>
        <rect x="6" y="6" width="308" height="168" rx="14" fill="#0b4f6c" stroke="#38bdf8" strokeWidth="3" />
        <line x1="160" y1="6" x2="160" y2="174" stroke="#38bdf8" opacity=".4" />
        <circle cx="160" cy="90" r="26" fill="none" stroke="#38bdf8" opacity=".4" />
        <circle cx={s.x} cy={s.y} r="16" fill="#fb923c" stroke="#fff" strokeWidth="2" />
        <circle cx={s.x} cy={s.y} r="7" fill="#fed7aa" />
        {sp > 10 && (
          <g transform={`translate(${s.x} ${s.y}) rotate(${angle(s.vx, s.vy)})`}>
            <Arrow x={20} y={0} len={Math.min(70, sp / 3)} color="#fde047" />
          </g>
        )}
        {s.push && (
          <>
            <g transform={`translate(${s.x} ${s.y}) rotate(${angle(s.push.ux, s.push.uy)})`}>
              <Arrow x={20} y={-9} len={38} color="#f87171" />
              <Arrow x={20} y={9} len={38} color="#4ade80" />
            </g>
            <circle cx={s.push.at.x} cy={s.push.at.y} r="7" fill="none" stroke="#fff" strokeWidth="2" />
          </>
        )}
        <g transform="translate(55 178)"><Legend items={[["#f87171", "Net force"], ["#4ade80", "Acceleration"], ["#fde047", "Velocity"]]} /></g>
      </Scene>
      <p className="t65-say">
  {s.last ? `Force points ${s.last.to} → acceleration points ${s.last.to}.` : "Tap near the edge of the puck."}
</p>
      <div className="t65-row">
        <button className="t65-btn t65-ghost" onClick={() => Object.assign(g.current, { x: 160, y: 90, vx: 0, vy: 0, push: null })}>Stop the puck</button>
      </div>
      <div className="t65-key"><b>Direction matters</b>Acceleration is always in the direction of the net force.</div>
    </>
  );
}

/* ---------- 5. Weight is a force: drop the balls ---------- */
const BM = [1, 5, 20], BR = [9, 14, 20], BX = [70, 160, 250], BC = ["#fde047", "#fb923c", "#f87171"], GR = 172;
function Gravity() {
  const [svg, pt] = usePointer();
  const g = useRef(BM.map((m, i) => ({ y: GR - BR[i], vy: 0, held: false, air: false, t: 0, fall: null })));
  useFrame((dt) => {
    g.current.forEach((b, k) => {
      if (b.held || b.y >= GR - BR[k]) return;
      b.vy += 137 * dt; b.y += b.vy * dt; b.t += dt;
      if (b.y >= GR - BR[k]) { b.y = GR - BR[k]; b.vy = 0; if (b.air) b.fall = b.t; b.air = false; }
    });
  });
  const balls = g.current, heldBall = balls.find((b) => b.held), anyFall = balls.some((b) => b.fall !== null);
  return (
    <>
      <p>Weight is the pull of gravity on a mass. Drag a ball up and let go. Try dropping two balls from the same height.</p>
      <Scene svg={svg} h={190} label="Three balls of different mass falling"
        onPointerDown={(e) => {
          const p = pt(e);
          const k = balls.findIndex((b, i) => Math.hypot(BX[i] - p.x, b.y - p.y) < BR[i] + 14);
          if (k >= 0) { grab(e); Object.assign(balls[k], { held: true, air: false, fall: null }); }
        }}
        onPointerMove={(e) => {
          const k = balls.findIndex((b) => b.held);
          if (k >= 0) balls[k].y = clamp(pt(e).y, 70, GR - BR[k]);
        }}
        onPointerUp={() => balls.forEach((b, k) => { if (b.held) Object.assign(b, { held: false, vy: 0, t: 0, air: b.y < GR - BR[k] - 1 }); })}>
        {heldBall && <line x1="0" y1={heldBall.y} x2="320" y2={heldBall.y} stroke="#fff" strokeDasharray="5 5" opacity=".35" />}
        <rect y={GR} width="320" height="18" fill="#94a3b8" />
        {balls.map((b, k) => {
          const L = 10 + 6 * Math.sqrt(BM[k]), top = b.y - BR[k] - L - 4;
          return (
            <g key={k}>
              <g transform={`translate(${BX[k]} ${top}) rotate(90)`}><Arrow x={0} y={0} len={L} color="#f87171" /></g>
              <text x={BX[k]} y={top - 4} textAnchor="middle" fontSize="8" fill="#fff">{+(BM[k] * 9.8).toFixed(1)} N</text>
              <circle cx={BX[k]} cy={b.y} r={BR[k]} fill={BC[k]} stroke="#fff" strokeWidth="1.5" />
              <text x={BX[k]} y={b.y + 3} textAnchor="middle" fontSize="7" fill="#0f172a">{BM[k]} kg</text>
              {b.fall !== null && <text x={BX[k]} y="185" textAnchor="middle" fontSize="9" fill="#0f172a">fell in {b.fall.toFixed(2)} s</text>}
            </g>
          );
        })}
      </Scene>
      <div className="t65-stats">
        {BM.map((m) => <b key={m}>{m} kg: W = {+(m * 9.8).toFixed(1)} N</b>)}
        <b className="cool">a = 9.8 m/s² for all</b>
      </div>
      <p className="t65-say">{anyFall ? "Heavier balls feel more force, but they also have more mass. a = F ÷ m gives the same acceleration." : "Drag a ball up, then let go."}</p>
      <div className="t65-key">
        <b>Weight: F = mg</b>
        <p>Near the Earth’s surface, g = 9.8 m/s² (about 10 m/s²). Weight is the gravitational force on a mass. Putting F = mg into a = F ÷ m gives a = g, whatever the mass.</p>
      </div>
    </>
  );
}

/* ---------- 6. Catch the cricket ball ---------- */
function Catch() {
  const [svg, pt] = usePointer();
  const [log, setLog] = useState([]);
  const g = useRef({ ph: "idle", bx: 20, gx: 200, hold: false, t: 0, t0: 0, last: 0, res: null });
  const finish = () => {
    const s = g.current;
    if (s.ph !== "caught") return;
    const dtc = clamp(s.last - s.t0, 0.04, 1);
    s.res = { dt: dtc, F: 4.8 / dtc };
    s.ph = "done";
    const entry = s.res;
    setLog((l) => [...l.slice(-2), entry]);
  };
  useFrame((dt) => {
    const s = g.current;
    s.t += dt;
    if (s.ph === "fly") {
      s.bx += 170 * dt;
      if (s.bx >= 186 && s.bx < 204 && s.hold) { s.ph = "caught"; s.t0 = s.t; s.last = s.t; s.gx = 200; }
      else if (s.bx > 340) s.ph = "miss";
    } else if (s.ph === "caught" && s.t - s.last > 0.6) finish();
  });
  const s = g.current, r = s.res;
  const bx = s.ph === "caught" || s.ph === "done" ? s.gx - 6 : s.bx;
  const say = {
    idle: "Tap Bowl the ball.",
    fly: "Press and hold the glove!",
    caught: "Caught! Now drag to the right with the ball and slow it down gently.",
    miss: "Missed. Try again and hold the glove sooner.",
    done: r && r.F > 15 ? "Ouch! The ball stopped too quickly, so the force on your hand was large." : "Soft catch! A longer stopping time means a smaller force.",
  }[s.ph];
  return (
    <>
      <p><b>Tap Bowl, then hold the glove.</b> When you catch the ball, drag your hand back to the right.</p>
      <Scene svg={svg} h={130} label="Catching a cricket ball"
        onPointerDown={(e) => { const p = pt(e); if (Math.hypot(p.x - 200, p.y - 70) < 36) { grab(e); g.current.hold = true; } }}
        onPointerMove={(e) => {
          const q = g.current;
          if (!q.hold || q.ph !== "caught") return;
          const nx = clamp(pt(e).x, 200, 290);
          if (Math.abs(nx - q.gx) > 0.5) q.last = q.t;
          q.gx = nx;
          if (nx >= 290) finish();
        }}
        onPointerUp={() => { g.current.hold = false; finish(); }}
        onPointerCancel={() => { g.current.hold = false; finish(); }}>
        <rect y="96" width="320" height="34" fill="#4d7c0f" />
        <rect y="96" width="320" height="3" fill="#a3e635" />
        <g transform={`translate(${s.gx} 70)`}>
  <g fill="#d97706" stroke={s.hold ? "#4ade80" : "#fff"} strokeWidth="2">
    <rect x="-12" y="-27" width="8" height="24" rx="4" />
    <rect x="-3" y="-30" width="8" height="27" rx="4" />
    <rect x="6" y="-27" width="8" height="24" rx="4" />
    <rect x="-24" y="-8" width="20" height="10" rx="5" transform="rotate(30 -14 -3)" />
    <rect x="-15" y="-10" width="31" height="28" rx="11" />
    <rect x="-10" y="17" width="21" height="11" rx="3" fill="#92400e" />
  </g>
  <circle cx="-3" cy="3" r="9" fill="#92400e" />
</g>
        <g>
          <circle cx={bx} cy="70" r="8" fill="#dc2626" stroke="#fff" strokeWidth="1.5" />
          <path d={`M${bx - 6} 66 Q${bx} 70 ${bx - 6} 74`} stroke="#fff" fill="none" />
        </g>
        {s.ph === "idle" && <text x="20" y="50" fontSize="9" fill="#fff">Ball</text>}
        {s.ph === "caught" && (
  <>
    <Arrow x={s.gx + 24} y={70} len={Math.max(0, 292 - s.gx)} color="#4ade80" />
    <text x="260" y="34" textAnchor="middle" fontSize="11" fill="#4ade80">Pull back →</text>
  </>
)}
{r && (
  <g>
    <text x="16" y="20" fontSize="9" fill="#fff">Force on hand: {Math.round(r.F)} N</text>
    <rect x="16" y="26" width="120" height="9" rx="4" fill="#334155" />
    <rect x="16" y="26" width={Math.min(120, r.F * 2)} height="9" rx="4" fill={r.F > 15 ? "#f87171" : "#4ade80"} />
  </g>
)}
      </Scene>
      <div className="t65-log">
  {log.map((c, i) => <span key={i}>{c.dt.toFixed(2)} s → {Math.round(c.F)} N</span>)}
</div>
      <p className={`t65-status ${s.ph === "done" ? (r.F > 15 ? "no" : "ok") : ""}`} style={s.ph === "done" ? undefined : { background: "transparent" }}>{say}</p>
      <div className="t65-row">
        <button className="t65-btn" disabled={s.ph === "fly" || s.ph === "caught"} onClick={() => Object.assign(g.current, { ph: "fly", bx: 20, gx: 200, res: null })}>Bowl the ball</button>
      </div>
      <div className="t65-key"><b>Pull back to catch softly</b>More stopping time means less force on your hand.</div>
    </>
  );
}

/* ---------- 7. Pause and ponder ---------- */
const QUIZ = [
  { q: "A toy car of mass 100 g moves with a constant velocity of 0.5 m/s. What is the net force on it?", a: ["0 N", "0.05 N", "0.5 N"], c: [0], why: "Constant velocity means a = 0, so F = ma = 0.", hint: "What is the acceleration when velocity is constant?" },
  { q: "Two children of different masses sit on identical swings. To give both the same initial acceleration, who needs the larger force?", a: ["The heavier child", "The lighter child", "Both need the same force"], c: [0], why: "F = ma, so for the same a, a larger mass needs a larger force.", hint: "Use F = ma with the same a." },
  { q: "Why does bubble wrap protect glass items during transport?", a: ["It increases the time of impact, so the force is smaller", "It increases the speed of the glass", "It removes gravity from the glass"], c: [0], why: "A longer stopping time gives a smaller acceleration, so a smaller force.", hint: "Think about the catch you just made." },
  { q: "A 1500 kg car accelerates at 2 m/s². What is the net force on it?", a: ["750 N", "3000 N", "1500 N"], c: [1], why: "F = ma = 1500 × 2 = 3000 N.", hint: "Multiply mass by acceleration." },
  { q: "A net force acts on an object. Choose all the true statements.", a: ["It accelerates in the direction of the net force", "Doubling the mass, with the same force, halves the acceleration", "The acceleration does not depend on the force"], c: [0, 1], why: "a = F ÷ m, and a points along F.", hint: "Two of these follow directly from a = F ÷ m." },
];
function Ponder() {
  const [sel, setSel] = useState(QUIZ.map(() => []));
  const [checked, setChecked] = useState(false);
  const isRight = (k) => {
    const { c } = QUIZ[k];
    return sel[k].length === c.length && c.every((i) => sel[k].includes(i));
  };
  const toggle = (k, i) => {
    setChecked(false);
    setSel(sel.map((s, n) => n !== k ? s : QUIZ[k].c.length === 1 ? [i] : s.includes(i) ? s.filter((j) => j !== i) : [...s, i]));
  };
  const score = QUIZ.filter((_, k) => isRight(k)).length;
  return (
    <>
      <p>Choose the correct answer for each question.</p>
      {QUIZ.map(({ q, a, why, hint }, k) => (
        <div className="t65-q" key={q}>
          <h3><span className="t65-num">{k + 1}</span>{q}</h3>
          <div className="t65-opts">
            {a.map((t, i) => (
              <button key={t} className={`t65-option ${sel[k].includes(i) ? "on" : ""}`} aria-pressed={sel[k].includes(i)} onClick={() => toggle(k, i)}>{t}</button>
            ))}
          </div>
          {checked && <p className={`t65-status ${isRight(k) ? "ok" : "no"}`}>{isRight(k) ? `Correct. ${why}` : `Not yet. ${hint}`}</p>}
        </div>
      ))}
      <div className="t65-row">
        <button className="t65-btn" disabled={sel.some((s) => !s.length)} onClick={() => setChecked(true)}>Check answers</button>
        <button className="t65-btn t65-ghost" onClick={() => { setSel(QUIZ.map(() => [])); setChecked(false); }}>Try again</button>
      </div>
      {checked && <p className="t65-say">You got {score} of {QUIZ.length} correct.</p>}
    </>
  );
}

const SLIDES = [
  ["Pull the cart", Pull],
  ["More force, more acceleration", Force],
  ["More mass, less acceleration", Mass],
  ["Which way does it accelerate?", Puck],
  ["Weight is a force", Gravity],
  ["Catch like a fielder", Catch],
  ["Pause and ponder", Ponder],
];
export default function Topic65() {
  const [i, setI] = useState(0);
  const [title, C] = SLIDES[i];
  return (
    <div className="t65-page">
      <header className="t65-hero">
        <h1>6.5 Newton’s Second Law of Motion</h1>
        <p>{title} </p>
      </header>
      <nav className="t65-bars">{SLIDES.map(([t], k) => <button key={t} aria-label={t} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</nav>
      <main key={i}><C /></main>
      <footer>
        <button className="t65-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="t65-btn" disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next</button>
      </footer>
    </div>
  );
}