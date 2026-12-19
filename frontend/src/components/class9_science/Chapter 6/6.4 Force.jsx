import { useEffect, useReducer, useRef, useState } from "react";
import "./6.4 Force.css";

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

const Scene = ({ h = 120, label, children }) => (
  <div className="t64-tank"><svg className="t64-svg" viewBox={`0 0 320 ${h}`} role="img" aria-label={label}>{children}</svg></div>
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

const Choice = ({ items, value, onPick }) => (
  <div className="t64-row">
    {items.map((t, i) => <button key={t} className={`t64-chip ${value === i ? "on" : ""}`} onClick={() => onPick(i)}>{t}</button>)}
  </div>
);

/* 1. Rest stays rest, motion stays motion (space) */
function Law() {
  const g = useRef({ x: 60, v: 0 });
  useFrame((dt) => {
    const s = g.current;
    s.x += s.v * dt;
    if (s.x > 335) s.x = -15;
  });
  const { x, v } = g.current;
  return (
    <>
      <p>A ball floats in deep space, where nothing pushes or drags it. Tap it once and watch.</p>
      <Scene label="Ball floating in space">
        {Array.from({ length: 40 }, (_, k) => <circle key={k} cx={(k * 83) % 320} cy={(k * 37) % 120} r={k % 3 ? 0.6 : 1.1} fill="#fff" opacity=".6" />)}
        {v > 0 && [1, 2, 3].map((k) => <circle key={k} cx={x - k * 22} cy="60" r={12 - k * 2} fill="#fb923c" opacity={0.4 - k * 0.1} />)}
        <circle cx={x} cy="60" r="14" fill="#fb923c" />
        <circle cx={x - 4} cy="55" r="4" fill="#fed7aa" />
      </Scene>
      <div className="t64-row">
        <button className="t64-btn" disabled={v > 0} onClick={() => (g.current.v = 70)}>Tap the ball</button>
        <button className="t64-btn t64-ghost" disabled={v === 0} onClick={() => (g.current.v = 0)}>Catch it</button>
      </div>
      <p className="t64-say">{v > 0 ? "The tap is over, yet the ball keeps moving at the same velocity." : "No net force, so the ball stays at rest."}</p>
      <div className="t64-key">
  <b>Newton’s first law of motion can be stated as:</b>
  <p>An object at rest remains at rest, and an object in motion continues to move with a constant velocity, unless a net force acts upon the object.</p>
  <p>In other words, if the net force acting on an object is zero, the body cannot begin to move or change its velocity. In such a case, its acceleration is zero also.</p>
</div>
    </>
  );
}

/* 2. What constant velocity means */
/* 2. What constant velocity means */
const MOVES = [
  { path: "M20 60 H300", ok: true, speed: "Constant", dir: "Constant", force: "Zero", say: "Same speed, same direction: velocity is constant, so the net force is zero." },
  { path: "M20 60 H300", ok: false, speed: "Increasing", dir: "Constant", force: "Forward", say: "The speed is increasing, so velocity changes. A net force is acting." },
  { path: "M20 100 A183.3 183.3 0 0 1 300 100", ok: false, speed: "Constant", dir: "Changing", force: "Sideways", say: "The speed is steady, but the direction keeps changing, so velocity changes. A net force is acting." },
];
const R = 183.3, CY = 218.3, HALF = Math.asin(140 / R);

function Velocity() {
  const [m, setM] = useState(0);
  const g = useRef(0);
  useFrame((dt) => (g.current = (g.current + dt / 3) % 1));
  const at = (t) => {
    if (m === 2) {
      const p = (2 * t - 1) * HALF;
      return { x: 160 + R * Math.sin(p), y: CY - R * Math.cos(p), a: p, s: 1 };
    }
    return { x: 20 + 280 * (m === 1 ? t * t : t), y: 60, a: 0, s: m === 1 ? 2 * t : 1 };
  };
  const t = g.current;
  const { x, y, a, s } = at(t);
  const deg = (a * 180) / Math.PI;
  const info = MOVES[m];
  return (
    <>
      <p>Dots are dropped at equal time gaps. Pick a car and watch the arrows: which one needs a net force?</p>
      <Choice items={["Steady", "Speeding up", "Turning"]} value={m} onPick={(i) => { g.current = 0; setM(i); }} />
      <Scene label="Car with velocity and force arrows">
        <path d={info.path} fill="none" stroke="#64748b" strokeWidth="26" strokeLinecap="round" opacity=".55" />
        <path d={info.path} fill="none" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="10 10" />
        {Array.from({ length: 9 }, (_, k) => {
          const p = at(k / 8);
          return <circle key={k} cx={p.x} cy={p.y} r="3.5" fill="#fde047" opacity={k / 8 <= t ? 1 : 0.25} />;
        })}
        <g transform={`translate(${x} ${y}) rotate(${deg})`}>
          <rect x="-14" y="-8" width="28" height="16" rx="5" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
          <rect x="3" y="-5.5" width="7" height="11" rx="2" fill="#e0f2fe" />
          <rect x="-11" y="-11" width="7" height="3" rx="1" fill="#0f172a" />
          <rect x="4" y="-11" width="7" height="3" rx="1" fill="#0f172a" />
          <rect x="-11" y="8" width="7" height="3" rx="1" fill="#0f172a" />
          <rect x="4" y="8" width="7" height="3" rx="1" fill="#0f172a" />
          <Arrow x={16} y={0} len={s * 40} color="#4ade80" />
        </g>
        {m > 0 && (
          <g transform={`translate(${x} ${y}) rotate(${deg + (m === 2 ? 90 : 0)})`}>
            <Arrow x={0} y={m === 2 ? 0 : 20} len={m === 2 ? 30 : 34} color="#f87171" />
          </g>
        )}
        <circle cx="14" cy="10" r="4" fill="#4ade80" /><text x="22" y="13" fontSize="9" fill="#fff">Velocity</text>
        <circle cx="70" cy="10" r="4" fill="#f87171" /><text x="78" y="13" fontSize="9" fill="#fff">Net force</text>
      </Scene>
      <div className="t64-stats">
        <b className={m === 1 ? "hot" : ""}>Speed: {info.speed}</b>
        <b className={m === 2 ? "hot" : ""}>Direction: {info.dir}</b>
        <b className={m > 0 ? "hot" : ""}>Net force: {info.force}</b>
      </div>
      <p className={`t64-status ${info.ok ? "ok" : "no"}`}>{info.say}</p>
      <div className="t64-key"><b>Constant velocity</b>Constant speed and constant direction. Change either one and a net force is acting.</div>
    </>
  );
}

/* 3. Example 6.2: push equals friction */
function Balance() {
  const [push, setPush] = useState(20);
  const g = useRef({ x: 40, v: 35 });
  useFrame((dt) => {
    const s = g.current;
    if (s.v > 0 || push > 20) s.v = Math.max(0, Math.min(150, s.v + (push - 20) * 2 * dt));
    s.x += s.v * dt;
    if (s.x > 325) s.x = -45;
  });
  const { x, v } = g.current;
  const net = v > 0 || push > 20 ? push - 20 : 0;
  return (
    <>
      <p>The box is already moving and friction is 20 N. Set your push equal to it. Will the box stop?</p>
      <label className="t64-slider">Push {push} N<input type="range" min="0" max="40" step="5" value={push} onChange={(e) => setPush(+e.target.value)} /></label>
      <Scene label="Box with push and friction arrows">
        <rect y="90" width="320" height="30" fill="#94a3b8" />
        <rect x={x} y="55" width="38" height="35" rx="3" fill="#d08c45" stroke="#7c4a1c" strokeWidth="2.5" />
        <Arrow x={x} y={45} len={push} color="#f87171" />
        <Arrow x={x + 38} y={100} len={v > 0 ? -20 : -Math.min(push, 20)} color="#fbbf24" />
      </Scene>
      <div className="t64-stats"><b>Net force {net} N</b><b>Speed {Math.round(v)}</b></div>
      <p className={`t64-status ${net === 0 ? "ok" : "no"}`}>
        {net > 0 ? "Push is larger: the box speeds up." : net < 0 ? "Friction is larger: the box slows down." : v > 0 ? "Forces balance: the box keeps moving at constant velocity." : "The box is at rest and stays at rest."}
      </p>
      <button className="t64-btn t64-ghost" onClick={() => { g.current = { x: 40, v: 35 }; setPush(20); }}>Start again</button>
    </>
  );
}

/* 4. Example 6.3: live graphs */
function Graph({ name, from, to, t }) {
  const py = (v) => 90 - v * 70;
  const now = from + (to - from) * t;
  return (
    <svg viewBox="0 0 150 112" className="t64-graph" role="img" aria-label={`${name}-time graph`}>
      <path d="M22 8 V90 H142" fill="none" stroke="#334155" strokeWidth="1.5" />
      <line x1="22" y1={py(from)} x2={22 + 110 * t} y2={py(now)} stroke="#2563eb" strokeWidth="3" />
      <circle cx={22 + 110 * t} cy={py(now)} r="4" fill="#2563eb" />
      <text x="82" y="106">Time</text>
      <text x="11" y="50" transform="rotate(-90 11 50)">{name}</text>
    </svg>
  );
}
function Graphs() {
  const [m, setM] = useState(0);
  const g = useRef(0);
  useFrame((dt) => (g.current = (g.current + dt / 4) % 1.25));
  const t = Math.min(1, g.current);
  return (
    <>
      <p>No net force acts. Pick a case and watch both graphs draw themselves.</p>
      <Choice items={["At rest", "Constant velocity"]} value={m} onPick={(i) => { g.current = 0; setM(i); }} />
      <Scene h={50} label="Object on a track">
        <line y1="40" x2="320" y2="40" stroke="#94a3b8" strokeWidth="3" />
        <circle cx={m ? 30 + 260 * t : 110} cy="28" r="11" fill="#fb923c" />
      </Scene>
      <div className="t64-graphs">
        <Graph name="Position" from={m ? 0 : 0.5} to={m ? 1 : 0.5} t={t} />
        <Graph name="Velocity" from={m ? 0.6 : 0} to={m ? 0.6 : 0} t={t} />
      </div>
      <p className="t64-say">{m ? "Position rises steadily; velocity stays the same." : "Position stays the same; velocity stays zero."}</p>
    </>
  );
}

/* 5. Pause and ponder */
const QUIZ = [
  { q: "An object moves with constant velocity. Is a net force acting on it?", a: ["Yes", "No"], c: [1], why: "Its velocity is not changing, so the net force is zero." },
  { q: "No net force acts on an object. Choose all that are possible.", a: ["It stays at rest", "It keeps a constant velocity", "It has constant acceleration"], c: [0, 1], why: "Acceleration needs a net force." },
  { q: "How can the net force be zero in real life?", a: ["Add a force that cancels the others", "Remove gravity from the room"], c: [0], why: "A book on a table: the normal force cancels gravity." },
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
      {QUIZ.map(({ q, a, why }, k) => (
        <div className="t64-q" key={q}>
          <h3><span className="t64-num">{k + 1}</span>{q}</h3>
          <div className="t64-opts">
            {a.map((t, i) => (
              <button key={t} className={`t64-option ${sel[k].includes(i) ? "on" : ""}`} aria-pressed={sel[k].includes(i)} onClick={() => toggle(k, i)}>{t}</button>
            ))}
          </div>
          {checked && <p className={`t64-status ${isRight(k) ? "ok" : "no"}`}>{isRight(k) ? `Correct. ${why}` : "Not yet. Think about whether the velocity changes."}</p>}
        </div>
      ))}
      <div className="t64-row">
        <button className="t64-btn" disabled={sel.some((s) => !s.length)} onClick={() => setChecked(true)}>Check answers</button>
        <button className="t64-btn t64-ghost" onClick={() => { setSel(QUIZ.map(() => [])); setChecked(false); }}>Try again</button>
      </div>
      {checked && <p className="t64-say">You got {score} of {QUIZ.length} correct.</p>}
    </>
  );
}

const SLIDES = [["Rest and motion", Law], ["What is constant velocity?", Velocity], ["Push equals friction", Balance], ["Graphs with no net force", Graphs], ["Pause and ponder", Ponder]];

export default function Topic64() {
  const [i, setI] = useState(0);
  const [title, C] = SLIDES[i];
  return (
    <div className="t64-page">
      <header className="t64-hero">
        <h1>6.4 Newton’s First Law of Motion</h1>
        <p>{title}</p>
      </header>
      <nav className="t64-bars">{SLIDES.map(([t], k) => <button key={t} aria-label={t} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</nav>
      <main key={i}><C /></main>
      <footer>
        <button className="t64-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="t64-btn" disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next</button>
      </footer>
    </div>
  );
}