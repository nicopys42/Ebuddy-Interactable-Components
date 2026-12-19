import { useEffect, useReducer, useRef, useState } from "react";
import "./6.3 Force.css";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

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

// drag with finger or mouse; arrow keys + Enter also work. dx, dy are in SVG units.
function useDrag(onMove, onEnd) {
  const s = useRef(null);
  const key = useRef(0);
  const end = () => { if (s.current) { s.current = null; onEnd(); } };
  return {
    className: "t63-grab",
    tabIndex: 0,
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      const k = 320 / e.currentTarget.ownerSVGElement.getBoundingClientRect().width;
      s.current = { x: e.clientX, y: e.clientY, k };
    },
    onPointerMove: (e) => {
      const p = s.current;
      if (p) onMove((e.clientX - p.x) * p.k, (e.clientY - p.y) * p.k);
    },
    onPointerUp: end,
    onPointerCancel: end,
    onKeyDown: (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        key.current += e.key === "ArrowRight" ? 8 : -8;
        onMove(key.current, 0);
      }
      if (e.key === "Enter") { key.current = 0; onEnd(); }
    },
    onBlur: () => { key.current = 0; onEnd(); },
  };
}

function Arrow({ x, y, len, ang = 0, color }) {
  if (len < 4) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`}>
      <line x2={len - 6} stroke={color} strokeWidth="3.5" />
      <polygon points={`${len},0 ${len - 9},-6 ${len - 9},6`} fill={color} />
    </g>
  );
}

const Scene = ({ h = 140, label, children }) => (
  <div className="t63-tank"><svg className="t63-svg" viewBox={`0 0 320 ${h}`} aria-label={label}>{children}</svg></div>
);

const SURF = [
  { n: "Cemented floor", c: "#8b8f97", f: 6, cm: 12 },
  { n: "Wooden table", c: "#a86f3d", f: 4, cm: 20 },
  { n: "Laminated table", c: "#d9b382", f: 3, cm: 32 },
  { n: "Marble floor", c: "#dfe7ee", f: 2, cm: 50 },
];
// [base colour, grain size, grain colour (r g b), strength, offset, noise type]
const TEX = [
  ["#9a9ea3", "0.55", "0.15 0.16 0.18", 2.4, -0.9, "fractalNoise"],       // cement
  ["#b57a45", "0.006 0.16", "0.32 0.16 0.05", 3.2, -1.1, "fractalNoise"], // wood
  ["#dcb98a", "0.004 0.3", "0.55 0.37 0.18", 1.8, -0.6, "fractalNoise"],  // laminate
  ["#eef1f4", "0.012 0.025", "0.45 0.52 0.6", -7, 0.9, "turbulence"],     // marble
];

function Floor({ i, y = 0, h = 140 }) {
  const [base, freq, rgb, a, b, type] = TEX[i];
  const [r, gr, bl] = rgb.split(" ");
  const box = { y, width: 320, height: h };
  return (
    <g pointerEvents="none">
      <defs>
        <filter id={`t63-tex${i}`} x="0" y="0" width="1" height="1">
          <feTurbulence type={type} baseFrequency={freq} numOctaves="4" seed="7" />
          <feColorMatrix values={`0 0 0 0 ${r}  0 0 0 0 ${gr}  0 0 0 0 ${bl}  ${a} 0 0 0 ${b}`} />
        </filter>
        <linearGradient id="t63-light" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".25" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".25" />
        </linearGradient>
      </defs>
      <rect {...box} fill={base} />
      <rect {...box} filter={`url(#t63-tex${i})`} />
      {/* plank joints for wood and laminate, tile joints for marble */}
      {(i === 1 || i === 2) && [1, 2, 3].map((k) => (
        <line key={k} y1={y + (h * k) / 4} x2="320" y2={y + (h * k) / 4} stroke="#5b3716" strokeOpacity=".55" />
      ))}
      {i === 3 && [107, 214].map((x) => (
        <line key={x} x1={x} y1={y} x2={x} y2={y + h} stroke="#94a3b8" strokeWidth=".8" />
      ))}
      <rect {...box} fill="url(#t63-light)" />
      {i > 1 && <path d={`M200 ${y} h30 l-35 ${h} h-30 Z`} fill="#fff" opacity={i === 3 ? 0.45 : 0.2} />}
    </g>
  );
}
const Chips = ({ value, onPick }) => (
  <div className="t63-row">
    {SURF.map((s, i) => <button key={s.n} className={`t63-chip ${value === i ? "on" : ""}`} onClick={() => onPick(i)}>{s.n}</button>)}
  </div>
);
const Log = ({ data, unit, title }) => (
  <table className="t63-log">
    <caption>{title}</caption>
    <tbody>{SURF.map((s, i) => <tr key={s.n}><th>{s.n}</th><td>{data[i] ? `${data[i]} ${unit}` : "not tested"}</td></tr>)}</tbody>
  </table>
);
const SK = "#e8b48a";

function Puller({ x, y, lean = 10, shirt = "#3b82f6", you }) {
  const th = (-lean * Math.PI) / 180;
  const S = [20 * Math.sin(th), -22 - 20 * Math.cos(th)];
  const Hd = [28 * Math.sin(th), -22 - 28 * Math.cos(th)];
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -22 L11 0 M0 -22 L-7 0" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" fill="none" />
      <line x1="0" y1="-22" x2={S[0]} y2={S[1]} stroke={shirt} strokeWidth="11" strokeLinecap="round" />
      <circle cx={Hd[0]} cy={Hd[1]} r="6.5" fill={SK} />
      <path d={`M${Hd[0] - 6.5} ${Hd[1]} A6.5 6.5 0 0 1 ${Hd[0] + 6.5} ${Hd[1]} Z`} fill="#1f2937" />
      <line x1={S[0]} y1={S[1]} x2="15" y2="-27" stroke={SK} strokeWidth="3.6" strokeLinecap="round" />
      {you && <text x={Hd[0]} y={Hd[1] - 12} textAnchor="middle" style={{ fill: "#fde047" }}>You</text>}
    </g>
  );
}

function Ground() {
  return (
    <g>
      <rect y="110" width="320" height="25" fill="#166534" />
      <rect y="110" width="320" height="3" fill="#22c55e" />
    </g>
  );
}

/* 1. You push the crate */
function Push() {
  const g = useRef({ F: 0, x: 0, v: 0, hold: false });
  useFrame((dt) => {
    const s = g.current;
    s.F = s.hold && s.x < 150 ? Math.min(60, s.F + 40 * dt) : 0;
    if (s.v > 0 || s.F > 30) s.v = Math.max(0, s.v + (s.F - 30) * 2 * dt);
    s.x = Math.min(150, s.x + s.v * dt);
    if (s.x === 150) s.v = 0;
  });
  const { F, x, v } = g.current;
  const fr = v > 0 ? 30 : Math.min(F, 30);
  const bx = 78 + x;
  const set = (on) => () => (g.current.hold = on);
  const msg = x === 150 ? "The box reached the wall." : v > 0 ? (F > 30 ? "Your push beats friction, so the box speeds up." : "Friction is slowing the box down.") : F > 0 ? "Friction matches your push, so the box stays at rest." : "At rest. Press and hold the button to push the box.";
  return (
    <>
      <p>You are the person. The longer you hold, the harder you push.</p>
      <Scene h={135} label="You pushing a box">
        <Ground />
        <rect x="272" y="60" width="12" height="50" fill="#64748b" />
        <Puller x={bx - 15} y={110} lean={-4 - F * 0.3} you />
        <rect x={bx} y="78" width="40" height="32" rx="3" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
        <path d={`M${bx} 78 l40 32 M${bx + 40} 78 l-40 32`} stroke="#b45309" strokeWidth="1.5" />
        {/* applied force: above the box */}
        <Arrow x={bx + 2} y={64} len={F} color="#ef4444" />
        {F > 0 && <text x={bx + 14} y="56">Applied force</text>}

        {/* friction: below the ground line */}
        <Arrow x={bx + 40} y={120} len={fr} ang={180} color="#fbbf24" />
        {fr > 0 && <text x={bx + 40} y="132" textAnchor="end">Friction</text>}

       {/* net force: at the top */}
       <Arrow x={bx + 20} y={34} len={Math.abs(F - fr)} ang={F >= fr ? 0 : 180} color="#4ade80" />
      <text x={bx + 20} y="24" textAnchor="middle" style={{ fill: "#4ade80" }}>
       Net force {Math.round(Math.abs(F - fr))} N
      </text>
      </Scene>
      <div className="t63-row">
        <button
          className="t63-btn"
          style={{ touchAction: "none", userSelect: "none" }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); g.current.hold = true; }}
          onPointerUp={set(false)}
          onPointerCancel={set(false)}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (g.current.hold = true)}
          onKeyUp={set(false)}
          onBlur={set(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          Hold to push
        </button>
        <button className="t63-btn t63-ghost" onClick={() => Object.assign(g.current, { x: 0, v: 0, F: 0 })}>Back to start</button>
      </div>
      <p className={`t63-status ${F > 30 || v > 0 ? "no" : F > 0 ? "ok" : "no"}`}>{msg}</p>
      <div className="t63-stats">
        <b>Your push {Math.round(F)} N</b>
        <b>Friction {Math.round(fr)} N</b>
        <b>Net force {Math.round(Math.abs(F - fr))} N</b>
      </div>
    </>
  );
}
/* 2. Activity 6.1: coins and rubber band (top view) */
function Coins() {
  const [n, setN] = useState(0);
  const [tape, setTape] = useState(false);
  const [surf, setSurf] = useState(1);
  const [data, setData] = useState({});
  const g = useRef({ x: 60, run: null, msg: "" });
  useFrame((dt) => {
    const s = g.current, r = s.run;
    if (!r) return;
    const stop = 25 + r.cm * 5;
    const v = s.x < 60 ? 200 : 200 * Math.sqrt(Math.max(0.01, (stop - s.x) / (stop - 60)));
    s.x = Math.min(stop, s.x + v * dt);
    if (stop - s.x < 0.5) { s.run = null; setData((d) => ({ ...d, [r.i]: r.cm })); s.msg = `Stopped ${r.cm} cm from C.`; }
  });
  const drag = useDrag(
    (dx) => { const s = g.current; if (tape && !s.run) s.x = clamp(60 + dx, 25, 60); },
    () => {
      const s = g.current;
      if (s.run || !tape) return;
      if (s.x <= 28) { s.x = 25; s.run = { i: surf, cm: SURF[surf].cm }; s.msg = "Released!"; }
      else if (s.x < 60) { s.x = 60; s.msg = "Pull all the way to C, so every trial is fair."; }
    }
  );
  const { x, msg } = g.current;
  const pick = (i) => { Object.assign(g.current, { x: 60, run: null, msg: "" }); setSurf(i); };
  return (
    <>
      <p>Stack four ₹10 coins, tape them, then pull them back to C and let go. Test every surface.</p>
      {!tape ? (
        <div className="t63-bench">
          <div className="t63-stack">{Array.from({ length: n }, (_, i) => <i key={i}>₹10</i>)}</div>
          {n < 4 ? <button className="t63-btn" onClick={() => setN(n + 1)}>Place coin {n + 1}</button>
            : <button className="t63-btn" onClick={() => setTape(true)}>Wrap with tape</button>}
        </div>
      ) : (
        <>
          <Chips value={surf} onPick={pick} />
          <Scene label="Coin stack on a rubber band">
            <Floor i={surf} />
            <polyline points={`60,25 ${x < 60 ? x : 60},70 60,115`} fill="none" stroke="#b91c1c" strokeWidth="3" />
            {[[60, 20, "A"], [60, 130, "B"], [25, 92, "C"]].map(([a, b, t]) => <text key={t} x={a} y={b} className="t63-ink">{t}</text>)}
            <line x1="25" y1="60" x2="25" y2="80" stroke="#111" strokeWidth="2" />
            <g {...drag}>
  <circle cx={x + 11} cy="70" r="20" fill="transparent" />
  <ellipse cx={x + 15} cy="76" rx="15" ry="13" fill="#000" opacity=".3" />
  {[3, 2, 1, 0].map((k) => (
    <circle key={k} cx={x + 11 + k * 0.7} cy={70 + k * 1.3} r="14" fill="#d4a437" stroke="#7c5a10" strokeWidth=".8" />
  ))}
  <circle cx={x + 11} cy="70" r="9" fill="#d9dee3" stroke="#8a939c" />
  <text x={x + 11} y="73" className="t63-ink">10</text>
  <circle className="t63-ring" cx={x + 11} cy="70" r="17" fill="none" strokeWidth="2" />
</g>
          </Scene>
          <p className="t63-say">{msg || "Drag the coins left to C."}</p>
          <Log data={data} unit="cm" title="Distance travelled from C" />
          {Object.keys(data).length === 4 && <p className="t63-win">The smoother the surface, the less the friction and the farther the coins go.</p>}
        </>
      )}
    </>
  );
}

/* 3. Activity 6.2: spring balance */
function Balance({ hook, end, read, drag }) {
  const zero = end + 88;
  const p = zero - read * 10;          // pointer position
  const fix = end + 108;               // fixed end of the spring
  const step = (fix - p) / 24;
  const coil = `M${p} 61 ` + Array.from({ length: 23 }, (_, k) =>
    `L${p + step * (k + 1)} ${k % 2 ? 65 : 57}`).join(" ") + ` L${fix} 61`;
  return (
    <g>
      <defs>
        <linearGradient id="t63-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8fafc" />
          <stop offset=".35" stopColor="#cbd5e1" />
          <stop offset="1" stopColor="#64748b" />
        </linearGradient>
      </defs>
      {/* hook and rod */}
      <path d={`M${hook + 5} 61 C${hook - 3} 58 ${hook - 3} 72 ${hook + 5} 69`} fill="none" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
      <line x1={hook + 4} y1="65" x2={end} y2="65" stroke="#cbd5e1" strokeWidth="2.5" />
      {/* shadow, body, window */}
      <ellipse cx={end + 56} cy="80" rx="58" ry="2.5" fill="#000" opacity=".3" />
      <rect x={end} y="51" width="112" height="28" rx="8" fill="url(#t63-metal)" stroke="#475569" />
      <rect x={end + 4} y="55" width="104" height="20" rx="3" fill="#fffdf5" stroke="#94a3b8" />
      {/* spring */}
      <path d={coil} fill="none" stroke="#475569" strokeWidth="1.1" strokeLinejoin="round" />
      {/* scale: 0 near the handle, increasing toward the hook */}
      {Array.from({ length: 17 }, (_, k) => (
        <line key={k} x1={zero - k * 5} y1="66" x2={zero - k * 5} y2={k % 4 ? 68 : 69.5} stroke="#111" strokeWidth=".6" />
      ))}
      {[0, 2, 4, 6, 8].map((v) => (
        <text key={v} x={zero - v * 10} y="74.5" className="t63-ink" style={{ fontSize: 6 }}>{v}</text>
      ))}
      <line x1={p} y1="56" x2={p} y2="69" stroke="#dc2626" strokeWidth="1.8" />
      {/* ring handle */}
      <g {...drag}>
        <circle cx={end + 123} cy="65" r="15" fill="transparent" />
        <line x1={end + 112} y1="65" x2={end + 116} y2="65" stroke="#cbd5e1" strokeWidth="4" />
        <circle cx={end + 125} cy="65" r="9" fill="none" stroke="#38bdf8" strokeWidth="4" />
        <circle className="t63-ring" cx={end + 125} cy="65" r="14" fill="none" strokeWidth="2" />
      </g>
    </g>
  );
}
function Spring() {
  const [stage, setStage] = useState(0);
  const [surf, setSurf] = useState(0);
  const [data, setData] = useState({});
  const g = useRef({ pull: 0, x: 0 });
  const mu = SURF[surf].f;
  useFrame((dt) => {
    const s = g.current;
    if (s.pull >= mu && s.x < 60) {
      s.x = Math.min(60, s.x + 20 * dt);
      if (data[surf] !== mu) setData((d) => ({ ...d, [surf]: mu }));
    }
  });
  const drag = useDrag((dx) => { if (stage === 2) g.current.pull = clamp(dx / 10, 0, mu); }, () => (g.current.pull = 0));
  const { pull, x } = g.current;
  const read = stage === 0 ? 0.4 : pull;
  const end = 100 + x + pull * 10;
  const pick = (i) => { Object.assign(g.current, { pull: 0, x: 0 }); setSurf(i); };
  return (
    <>
      <p>{["Check the zero. The pointer is off, so correct it first.", "Now attach the wooden block to the hook.", "Drag the handle slowly to the right. Watch the reading when the block just starts moving."][stage]}</p>
      <Chips value={surf} onPick={pick} />
      <Scene h={110} label="Wooden block pulled by a spring balance">
  <Floor i={surf} y={80} h={30} />
  <rect x={20 + x} y="50" width="55" height="30" fill="#b7793f" stroke="#6b4018" strokeWidth="2" />
  <Balance hook={stage === 2 ? 75 + x : 92} end={end} read={read} drag={drag} />
</Scene>
      <div className="t63-stats"><b>Reading {read.toFixed(1)} N</b></div>
      {stage < 2 && <button className="t63-btn" onClick={() => setStage(stage + 1)}>{stage === 0 ? "Set pointer to zero" : "Attach block to hook"}</button>}
      {stage === 2 && <button className="t63-btn" onClick={() => pick(surf)}>Put block back</button>}
      <Log data={data} unit="N" title="Force of friction measured" />
      {Object.keys(data).length === 4 && <p className="t63-win">A smaller reading means less friction. Marble gave the smallest, just where the coins went farthest.</p>}
    </>
  );
}

/* 4. Thought experiment: flick a puck */
function Flick() {
  const [mu, setMu] = useState(50);
  const g = useRef({ x: 40, v: 0, aim: 0, laps: 0 });
  useFrame((dt) => {
    const s = g.current;
    s.v = Math.max(0, s.v - mu * 3 * dt);
    s.x += s.v * dt;
    if (s.x > 330) { s.x = -10; s.laps++; }
  });
  const drag = useDrag((dx) => (g.current.aim = clamp(dx, 0, 100)), () => {
    const s = g.current;
    if (s.aim) { s.v = s.aim * 3; s.aim = 0; s.laps = 0; }
  });
  const { x, v, aim, laps } = g.current;
  return (
    <>
      <p>What if friction disappears? Lower it, then drag the puck to the right and let go.</p>
      <label className="t63-slider">Friction {mu}%<input type="range" min="0" max="100" step="10" value={mu} onChange={(e) => setMu(+e.target.value)} /></label>
      <Scene h={90} label="Puck on a surface with adjustable friction">
  <defs>
    <linearGradient id="t63-ice" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#e0f7ff" />
      <stop offset="1" stopColor="#7cc4dc" />
    </linearGradient>
    <linearGradient id="t63-puck" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#881337" />
      <stop offset=".35" stopColor="#f43f5e" />
      <stop offset="1" stopColor="#9f1239" />
    </linearGradient>
  </defs>

  {/* surface: icy underneath, rougher as friction rises */}
  <rect y="52" width="320" height="38" fill="url(#t63-ice)" />
  <rect y="52" width="320" height="38" fill="#57534e" opacity={mu / 100} />
  {Array.from({ length: mu * 2 }, (_, k) => (
    <circle key={k} cx={(k * 47) % 320} cy={54 + ((k * 13) % 34)} r={0.5 + (k % 3) * 0.4} fill={k % 2 ? "#292524" : "#d6d3d1"} />
  ))}
  <path d="M40 90 L70 52 h25 L65 90 Z M200 90 L230 52 h10 L210 90 Z" fill="#fff" opacity={0.35 * (1 - mu / 100)} />
  <line y1="52" x2="320" y2="52" stroke="#fff" opacity=".6" />

  {/* speed lines */}
  {v > 5 && [44, 50, 56].map((y, k) => (
    <line key={y} x1={x - 26} y1={y} x2={x - 26 - v * (k === 1 ? 0.18 : 0.1)} y2={y} stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".6" />
  ))}

  {/* puck */}
  <g {...drag}>
    <ellipse cx={x + 3} cy="64" rx="24" ry="7" fill="#000" opacity=".3" />
    <path d={`M${x - 22} 49 v9 a22 8 0 0 0 44 0 v-9 Z`} fill="url(#t63-puck)" />
    <ellipse cx={x} cy="49" rx="22" ry="8" fill="#fb7185" stroke="#fecdd3" />
    <ellipse className="t63-ring" cx={x} cy="49" rx="13" ry="4.5" fill="none" stroke="#be123c" strokeWidth="1.5" />
  </g>
  <Arrow x={x} y={28} len={aim} color="#fde047" />
</Scene>
      <div className="t63-stats"><b>Speed {Math.round(v)}</b><b>Laps {laps}</b></div>
      <p className="t63-say">{mu === 0 && v > 0 ? "No friction: the puck keeps the same velocity and never stops." : v > 0 ? "Friction is taking away its speed." : "Try 50%, then 0%, and compare."}</p>
      <div className="t63-row">
  <button className="t63-btn" onClick={() => Object.assign(g.current, { x: 40, v: 0, laps: 0 })}>Catch the puck</button>
</div>
    </>
  );
}

/* 5. Ready to go beyond: label the forces */
// name, arrow x, arrow y, angle, label x, label y, colour
const SPOTS = [
  ["Normal force", 160, 60, 270, 160, 14, "#38bdf8"],
  ["Gravitational force", 160, 112, 90, 160, 161, "#c084fc"],
  ["Applied force", 88, 85, 0, 82, 68, "#f87171"],
  ["Force of friction", 236, 107, 180, 236, 91, "#fbbf24"],
];
const ORDER = ["Force of friction", "Normal force", "Applied force", "Gravitational force"];

function Labels() {
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState([]);
  const [msg, setMsg] = useState("Pick a name, then tap its arrow.");
  const place = (name) => {
    if (done.includes(name)) return;
    if (!sel) return setMsg("Pick a name first.");
    if (sel !== name) return setMsg(`Not that arrow. Think about which way the ${sel.toLowerCase()} acts.`);
    setDone([...done, name]); setSel(null); setMsg("Correct.");
  };
  const reset = () => { setSel(null); setDone([]); setMsg("Pick a name, then tap its arrow."); };
  return (
    <>
      <p>A box is pushed to the right. Name all four forces acting on it.</p>
      <Scene h={174} label="Crate on a floor with four force arrows">
        {/* floor */}
        <rect y="110" width="320" height="10" fill="#94a3b8" />
        <line y1="110" x2="320" y2="110" stroke="#e2e8f0" strokeWidth="1.5" />
        {/* crate */}
        <rect x="135" y="60" width="50" height="50" rx="3" fill="#d08c45" stroke="#7c4a1c" strokeWidth="3" />
        <path d="M139 64 L181 106 M181 64 L139 106" stroke="#7c4a1c" strokeWidth="4" />

        {SPOTS.map(([name, x, y, ang, tx, ty, color]) => {
          const ok = done.includes(name);
          const w = ok ? 92 : 34;
          return (
            <g key={name} className="t63-tap" role="button" tabIndex="0" aria-label={ok ? name : "Unnamed force"}
              onClick={() => place(name)} onKeyDown={(e) => e.key === "Enter" && place(name)}>
              <line x1={x} y1={y} x2={x + 38 * Math.cos((ang * Math.PI) / 180)} y2={y + 38 * Math.sin((ang * Math.PI) / 180)} stroke="transparent" strokeWidth="18" />
              <Arrow x={x} y={y} len={38} ang={ang} color={color} />
              <rect x={tx - w / 2} y={ty - 10} width={w} height="15" rx="7.5" fill={ok ? color : "#0f172a"} stroke={color} />
              <text x={tx} y={ty + 1} textAnchor="middle" style={{ fill: ok ? "#0f172a" : "#fff" }}>{ok ? name : "?"}</text>
              
            </g>
          );
        })}
      </Scene>
      <div className="t63-row">
        {ORDER.filter((n) => !done.includes(n)).map((n) => (
          <button key={n} className={`t63-chip ${sel === n ? "on" : ""}`} onClick={() => setSel(n)}>{n}</button>
        ))}
        {done.length === 4 && <button className="t63-btn" onClick={reset}>Try again</button>}
      </div>
      <p className={done.length === 4 ? "t63-win" : "t63-say"}>
        {done.length === 4 ? "All four named. Gravity and the normal force balance each other. Friction opposes the push." : msg}
      </p>
    </>
  );
}
const SLIDES = [["You push the crate", Push], ["Activity 6.1: coin launch", Coins], ["Activity 6.2: measure friction", Spring], ["What if there were no friction?", Flick], ["Ready to go beyond", Labels]];

export default function Topic63() {
  const [i, setI] = useState(0);
  const [title, C] = SLIDES[i];
  return (
    <div className="t63-page">
      <header className="t63-hero">
        <h1>6.3 Friction</h1>
        <p>{title} </p>
      </header>
      <nav className="t63-bars">{SLIDES.map(([t], k) => <button key={t} aria-label={t} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</nav>
      <main key={i} className="t63-slide"><C /></main>
      <footer>
        <button className="t63-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="t63-btn" disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next</button>
      </footer>
    </div>
  );
}