import { useState, useEffect, useRef } from "react";
import "./7.6 Work.css";

/* ---------- helpers ---------- */

// Smoothly eases a number toward its target, so every figure animates in sync.
function useTween(target, ms = 600) {
  const [v, setV] = useState(target);
  const ref = useRef(target);
  useEffect(() => {
    const from = ref.current;
    const t0 = performance.now();
    let id;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ref.current = from + (target - from) * e;
      setV(ref.current);
      if (k < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [target, ms]);
  return v;
}

const Box = ({ t, children }) => <div className="p76-box"><b>{t}</b><div>{children}</div></div>;
const Chips = ({ list, value, set }) => (
  <div className="p76-row">{list.map((o, i) => <button key={o} className={`p76-chip ${value === i ? "on" : ""}`} onClick={() => set(i)}>{o}</button>)}</div>
);
const Btn = ({ children, ...p }) => <div className="p76-row"><button className="p76-btn" {...p}>{children}</button></div>;
const Scene = ({ children }) => <svg className="p76-scene" viewBox="0 0 600 240">{children}</svg>;

const line = { stroke: "#e2e8f0", strokeWidth: 4, fill: "none", strokeLinecap: "round" };
const thin = { stroke: "#e2e8f0", strokeWidth: 2, fill: "none", strokeLinecap: "round" };

const Kid = ({ x, y, c = "#38bdf8" }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-8 0 L-5 -15 L5 -15 L8 0" stroke="#94a3b8" strokeWidth="5" fill="none" />
    <rect x="-8" y="-38" width="16" height="25" rx="6" fill={c} />
    <circle cy="-48" r="9" fill="#c68a62" />
    <path d="M-9 -50 Q0 -64 9 -50Z" fill="#1c1917" />
  </g>
);

const Wheel = ({ cx, cy, r, rot = 0 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#334155" stroke="#e2e8f0" strokeWidth="4" />
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      <line x1={cx} y1={cy - r + 6} x2={cx} y2={cy + r - 6} stroke="#94a3b8" strokeWidth="3" />
      <line x1={cx - r + 6} y1={cy} x2={cx + r - 6} y2={cy} stroke="#94a3b8" strokeWidth="3" />
    </g>
    <circle cx={cx} cy={cy} r="4" fill="#e2e8f0" />
  </g>
);

const Bucket = ({ x, y }) => (
  <g>
    <path d={`M${x - 16} ${y} Q${x} ${y - 20} ${x + 16} ${y}`} style={thin} />
    <path d={`M${x - 22} ${y} h44 l-6 34 h-32z`} fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
  </g>
);

const Hand = ({ x, y }) => <circle cx={x} cy={y} r="9" fill="#c68a62" stroke="#7c4a2d" strokeWidth="2" />;

/* ---------- 1. Intro with animated machines ---------- */

function Fig({ m }) {
  const loop = { dur: "4s", repeatCount: "indefinite" };

  if (m === 0) {
    return (
      <Scene>
        <rect x="200" y="8" width="200" height="14" rx="4" fill="#64748b" />
        <path d="M300 22 V32" style={line} />
        <line x1="272" x2="272" y1="60" y2="175" style={line}>
          <animate attributeName="y2" values="175;105;175" {...loop} />
        </line>
        <line x1="328" x2="328" y1="60" y2="105" style={line}>
          <animate attributeName="y2" values="105;175;105" {...loop} />
        </line>
        <path d="M272 60 A28 28 0 0 1 328 60" style={line} />
        <circle cx="300" cy="60" r="28" fill="#334155" stroke="#e2e8f0" strokeWidth="4" />
        <g>
          <line x1="300" y1="40" x2="300" y2="80" stroke="#94a3b8" strokeWidth="3" />
          <line x1="280" y1="60" x2="320" y2="60" stroke="#94a3b8" strokeWidth="3" />
          <animateTransform attributeName="transform" type="rotate" values="0 300 60;180 300 60;0 300 60" {...loop} />
        </g>
        <circle cx="300" cy="60" r="4" fill="#e2e8f0" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -70;0 0" {...loop} />
          <path d="M256 175 Q272 155 288 175" style={thin} />
          <path d="M250 175 h44 l-6 34 h-32z" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
        </g>
        <circle cx="328" r="9" fill="#c68a62" stroke="#7c4a2d" strokeWidth="2">
          <animate attributeName="cy" values="105;175;105" {...loop} />
        </circle>
        <text x="150" y="150">Load goes up</text>
        <text x="350" y="150">Effort: pull down</text>
        <text x="300" y="232" className="p76-mid">Pulley</text>
      </Scene>
    );
  }

  if (m === 1) {
    // ramp: 380 px long base, 120 px high -> angle 17.5 degrees
    return (
      <Scene>
        <rect y="210" width="600" height="30" fill="#334155" />
        <polygon points="80,210 460,210 460,90" fill="#92400e" stroke="#d97706" strokeWidth="2" />
        <rect x="460" y="90" width="90" height="120" fill="#78716c" />
        <g transform="translate(80 210) rotate(-17.5)">
          <g>
            <animateTransform attributeName="transform" type="translate" values="10 0;350 0;10 0" {...loop} />
            <rect x="0" y="-30" width="48" height="24" rx="4" fill="#38bdf8" />
            <text x="24" y="-13" className="p76-small p76-mid">Load</text>
            <circle cx="10" cy="-5" r="5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="38" cy="-5" r="5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <path d="M52 -18 H86" stroke="#fbbf24" strokeWidth="3" />
            <path d="M92 -18 l-8 -6 v12z" fill="#fbbf24" />
          </g>
        </g>
        <text x="20" y="40">Longer path, smaller push</text>
        <text x="300" y="232" className="p76-mid">Inclined plane</text>
      </Scene>
    );
  }

  return (
    <Scene>
      <path d="M300 168 l-26 42 h52z" fill="#fbbf24" />
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-9 300 168;9 300 168;-9 300 168" {...loop} />
        <rect x="100" y="158" width="400" height="10" rx="4" fill="#d6a756" />
        <rect x="125" y="114" width="64" height="44" rx="6" fill="#ef4444" />
        <text x="157" y="141" className="p76-small p76-mid">Load</text>
        <path d="M455 100 V140" stroke="#fbbf24" strokeWidth="4" />
        <path d="M455 150 l-8 -12 h16z" fill="#fbbf24" />
        <text x="455" y="92" className="p76-small p76-mid">Effort</text>
      </g>
      <text x="300" y="232" className="p76-mid">Lever (fulcrum in the middle)</text>
    </Scene>
  );
}

function Intro() {
  const [m, setM] = useState(0);
  const info = [
    "A pulley changes the direction of your force: pull down, and the load goes up.",
    "An inclined plane lets you push with less force over a longer distance.",
    "A lever turns about a fixed point, so a small effort can move a big load.",
  ];
  return (<>
    <h2>Simple machines</h2>
    <p>Simple machines make a task easier by changing the size or direction of the force we apply. The total work needed does not become less. Tap a machine.</p>
    <Chips list={["Pulley", "Inclined plane", "Lever"]} value={m} set={setM} />
    <Fig m={m} key={m} />
    <Box t="What it does">{info[m]}</Box>
    <Box t="Words to know">The force we apply is the <b>effort</b>. The force we overcome is the <b>load</b>.<br /><b>Mechanical advantage = load / effort</b></Box>
  </>);
}

/* ---------- 2. Pulley ---------- */

function Pulley() {
  const [type, setType] = useState(0);
  const [n, setN] = useState(0);
  const t = useTween(n);
  const mov = type === 1;

  // fixed pulley geometry
  const by = 190 - t * 25;   // top of bucket
  const hy = 100 + t * 25;   // hand
  // movable pulley geometry
  const wy = 140 - t * 15;   // centre of the movable wheel
  const my = 80 + t * 30;    // hand

  return (<>
    <h2>Pulley: lift the bucket</h2>
    <p>A pulley is a grooved wheel with a rope over it. Choose a pulley, then pull the rope.</p>
    <Chips list={["Fixed pulley", "Movable pulley"]} value={type} set={(i) => { setType(i); setN(0); }} />
    <Scene>
      <rect x="200" y="8" width="220" height="14" rx="4" fill="#64748b" />
      {mov ? <>
        <path d="M338 22 V38" style={line} />
        <circle cx="264" cy="22" r="4" fill="#e2e8f0" />
        <path d={`M264 22 V${wy} A26 26 0 0 0 316 ${wy} V60 A22 22 0 0 1 360 60 V${my}`} style={line} />
        <Wheel cx={338} cy={60} r={22} rot={t * 60} />
        <Wheel cx={290} cy={wy} r={26} rot={t * 60} />
        <path d={`M290 ${wy} V${wy + 50}`} style={line} />
        <Bucket x={290} y={wy + 50} />
        <Hand x={360} y={my} />
        <text x="376" y={my + 5}>Pull</text>
      </> : <>
        <path d="M300 22 V32" style={line} />
        <path d={`M272 ${by} V60 A28 28 0 0 1 328 60 V${hy}`} style={line} />
        <Wheel cx={300} cy={60} r={28} rot={t * 51} />
        <Bucket x={272} y={by} />
        <Hand x={328} y={hy} />
        <text x="344" y={hy + 5}>Pull</text>
      </>}
      <text x="20" y="40">Load: 100 N</text>
      <text x="20" y="64">Effort: {mov ? 50 : 100} N</text>
      <text x="20" y="88">Load rises: {n * 0.5} m</text>
      <text x="20" y="112">Rope pulled: {n * (mov ? 1 : 0.5)} m</text>
    </Scene>
    <Btn onClick={() => setN(n === 4 ? 0 : n + 1)}>{n === 4 ? "Start again" : "Pull the rope"}</Btn>
    <Box t="Mechanical advantage">{mov
      ? "100 / 50 = 2. A movable pulley needs half the effort, but you pull twice as much rope."
      : "100 / 100 = 1. A fixed pulley does not reduce the effort. It only lets you pull downwards, which is easier."}</Box>
  </>);
}

/* ---------- 3. Inclined plane (Activity 7.3) ---------- */

const RAMPS = [["Lift straight up", 30], ["Short plank", 50], ["Long plank", 100]];

function Ramp() {
  const [r, setR] = useState(0);
  const [p, setP] = useState(0);
  const [log, setLog] = useState({});
  const tp = useTween(p);
  const L = RAMPS[r][1];
  const effort = 300 / L;
  const base = r === 0 ? 0 : Math.sqrt(L * L - 900) * 4;   // 4 px per cm
  const x0 = 420 - base;
  const ang = r === 0 ? 0 : (Math.asin(30 / L) * 180) / Math.PI;
  const cx = r === 0 ? 390 : x0 + ((420 - x0) * tp) / 4;
  const cy = 210 - 30 * tp;
  const aLen = effort * 6;

  const push = () => {
    const next = p === 4 ? 0 : p + 1;
    setP(next);
    if (next === 4) setLog({ ...log, [r]: true });
  };

  return (<>
    <h2>Activity 7.3: inclined plane</h2>
    <p>Raise a 10 N toy cart to a height of 30 cm in three ways. Read the spring balance each time and complete the table.</p>
    <Chips list={RAMPS.map((x) => x[0])} value={r} set={(i) => { setR(i); setP(0); }} />
    <Scene>
      <rect y="210" width="600" height="30" fill="#334155" />
      <rect x="420" y="90" width="100" height="120" fill="#78716c" />
      {r > 0 && <polygon points={`${x0},210 420,210 420,90`} fill="#92400e" stroke="#d97706" strokeWidth="2" />}
      {r === 0 && <path d={`M390 40 V${cy - 28}`} style={thin} />}
      <path d="M538 90 V210 M532 90 H544 M532 210 H544" style={{ ...thin, strokeDasharray: "4 3" }} />
      <text x="548" y="155">30 cm</text>
      <g transform={`translate(${cx} ${cy}) rotate(${-ang})`}>
        <rect x="-22" y="-30" width="44" height="22" rx="4" fill="#38bdf8" />
        {[-12, 12].map((wx) => (
          <g key={wx} transform={`translate(${wx} -6) rotate(${tp * 180})`}>
            <circle r="6" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
            <line x1="-6" x2="6" stroke="#e2e8f0" strokeWidth="2" />
          </g>
        ))}
        <g transform={`rotate(${r === 0 ? -90 : 0})`}>
          <path d={`M26 -19 H${26 + aLen}`} stroke="#fbbf24" strokeWidth="3" />
          <path d={`M${32 + aLen} -19 l-8 -6 v12z`} fill="#fbbf24" />
        </g>
      </g>
      <text x="20" y="30">Spring balance: {p ? effort : 0} N</text>
      <text x="20" y="54">Distance moved: {(L * p) / 4} cm</text>
    </Scene>
    <Btn onClick={push}>{p === 4 ? "Start again" : "Pull the cart"}</Btn>
    <table><thead><tr><th>Method</th><th>Effort</th><th>Distance</th><th>Work</th></tr></thead>
      <tbody>{RAMPS.map(([name, d], i) => <tr key={name}><td>{name}</td>{log[i] ? <><td>{300 / d} N</td><td>{d} cm</td><td>3 J</td></> : <td colSpan="3">Try it</td>}</tr>)}</tbody></table>
    <Box t="Conclude">The longer the plank, the smaller the effort. The work stays the same because the distance grows as the force falls. Real planks have friction, so the reading is a little higher.</Box>
    <Box t="Mechanical advantage of an inclined plane">
  From the work-energy theorem (Eq. 7.3), ignoring friction:<br />
  <b>F′ × L = mgh</b>, or <b>F′ = mg × h / L</b><br />
  Now mg is the load and F′ is the effort, so using Eq. (7.12):<br />
  <b>MA = load / effort = mg / F′ = L / h</b>
</Box>
  </>);
}

/* ---------- 4. Example 7.12 ---------- */

function Example712() {
  const [s, setS] = useState(0);
  const steps = [
    "Given: height h = 30 cm, base of the ramp = 40 cm.",
    "Length of the ramp: L = √(30² + 40²) = 50 cm.",
    "MA = L / h = 50 / 30 ≈ 1.67.",
  ];
  const ts = useTween(s, 800);
  return (<>
    <h2>Example 7.12: the ramp</h2>
    <p>A ramp helps raise an object onto a step 30 cm high. Its base is 40 cm wide. Find the mechanical advantage. Solve it one step at a time.</p>
    <Scene>
      <polygon points="150,200 350,200 350,50" fill="#a16207" fillOpacity={0.55} stroke="#d97706" strokeWidth="2" />
      <path d="M335 200 V185 H350" style={thin} />
      <line x1="150" y1="200" x2="350" y2="50" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" strokeDasharray="250" strokeDashoffset={250 * (1 - Math.min(1, ts / 2))} />
      <path d="M150 215 H350 M150 210 V220 M350 210 V220" style={{ ...thin, opacity: Math.min(1, ts) }} />
      <path d="M368 50 V200 M362 50 H374 M362 200 H374" style={{ ...thin, opacity: Math.min(1, ts) }} />
      <text x="250" y="234" className="p76-mid">40 cm</text>
      <text x="380" y="130">30 cm</text>
      <text x="215" y="105" textAnchor="end">{s > 1 ? "L = 50 cm" : "L = ?"}</text>
      {s > 2 && <text x="450" y="60">MA ≈ 1.67</text>}
    </Scene>
    <Btn onClick={() => setS(s === 3 ? 0 : s + 1)}>{s === 3 ? "Start again" : "Show next step"}</Btn>
    {steps.slice(0, s).map((t, i) => <Box key={t} t={`Step ${i + 1}`}>{t}</Box>)}
  </>);
}

/* ---------- 5. Lever (Activity 7.4) ---------- */

function Lever() {
  const [pos, setPos] = useState(0);
  const [n, setN] = useState(0);
  const px = [220, 300, 380][pos];
  const need = [1, 2, 5][pos];
  const up = n >= need;
  const tpx = useTween(px, 700);
  const tilt = useTween(up ? 8 : -8, 700);
  return (<>
    <h2>Activity 7.4: let us investigate</h2>
    <p>A scale rests on a pencil, with a stapler on one end. Move the pencil, then add erasers to the other end until the stapler lifts.</p>
    <Chips list={["Pencil near stapler", "Pencil in middle", "Pencil near erasers"]} value={pos} set={(i) => { setPos(i); setN(0); }} />
    <Scene>
      <g transform={`translate(${tpx} 0)`}>
        <path d="M0 150 l-22 40 h44z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
      </g>
      <g transform={`rotate(${tilt} ${tpx} 150)`}>
        <rect x="150" y="142" width="300" height="8" rx="3" fill="#d6a756" />
        {Array.from({ length: 13 }, (_, k) => <line key={k} x1={150 + k * 25} y1="142" x2={150 + k * 25} y2="146" stroke="#7c4a12" strokeWidth="1.5" />)}
        <rect x="156" y="130" width="52" height="12" rx="3" fill="#ef4444" />
        <path d="M156 130 L198 114 L208 130z" fill="#dc2626" />
        {Array.from({ length: n }, (_, i) => <rect key={i} x="415" y={128 - i * 15} width="32" height="14" rx="3" fill="#f9a8d4" stroke="#9d174d" />)}
      </g>
      <text x="180" y="225" className="p76-mid">Load (stapler)</text>
      <text x={tpx} y="212" className="p76-mid p76-small">Fulcrum (Pencil)</text>
      <text x="430" y="225" className="p76-mid">Effort (erasers)</text>
    </Scene>
    <Btn onClick={() => setN(up ? 0 : n + 1)}>{up ? "Remove erasers" : `Add an eraser (${n})`}</Btn>
    <Box t="Observe">{up ? `The stapler lifted with ${need} eraser(s). ` : ""}The closer the pencil is to the stapler, the fewer erasers you need.</Box>
    <Box t="Parts of a lever">The fixed point is the <b>fulcrum</b>. Fulcrum to effort is the <b>effort arm</b>; fulcrum to load is the <b>load arm</b>.</Box>
  </>);
}

/* ---------- 6. Balance (Activity 7.5) ---------- */

const Cup = ({ x, y, c }) => (
  <g>
    <path d={`M${x} ${y} V${y + 50}`} style={thin} />
    <path d={`M${x - 20} ${y + 50} h40 l-6 30 h-28z`} fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
    {Array.from({ length: c }, (_, i) => <ellipse key={i} cx={x} cy={y + 74 - i * 5} rx="10" ry="3" fill="#fbbf24" stroke="#92400e" />)}
    <text x={x} y={y + 100} className="p76-mid">{c}</text>
  </g>
);

function Balance() {
  const [right, setRight] = useState(1);
  const [d, setD] = useState(5);
  const [rows, setRows] = useState([]);
  const diff = right * d - 4; // one coin sits 4 units to the left
  const save = () => !rows.includes(right) && setRows([...rows, right].sort((a, b) => a - b));
  const ang = useTween(Math.max(-12, Math.min(12, diff * 2)), 700);
  const td = useTween(d, 400);
  const rad = (ang * Math.PI) / 180;
  const at = (off) => [300 + off * Math.cos(rad), 100 + off * Math.sin(rad)];
  const [lx, ly] = at(-160);
  const [rx, ry] = at(40 * td);
  return (<>
    <h2>Activity 7.5: let us experiment</h2>
    <p>One coin hangs 12 cm from the centre on the left. Choose the coins on the right, then move their cup until the beam is level. Record it, and repeat.</p>
    <Chips list={["1 coin", "2 coins", "4 coins"]} value={[1, 2, 4].indexOf(right)} set={(i) => { setRight([1, 2, 4][i]); setD(5); }} />
    <Scene>
      <path d="M300 10 V100" style={line} />
      <path d="M300 100 l-16 36 h32z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
      <g transform={`rotate(${ang} 300 100)`}>
        <rect x="90" y="96" width="420" height="8" rx="3" fill="#d6a756" />
        {Array.from({ length: 11 }, (_, k) => <line key={k} x1={100 + k * 40} y1="96" x2={100 + k * 40} y2="101" stroke="#7c4a12" strokeWidth="1.5" />)}
      </g>
      <Cup x={lx} y={ly} c={1} />
      <Cup x={rx} y={ry} c={right} />
      <text x="20" y="30">Right cup: {d * 3} cm</text>
      <text x="20" y="54">{diff === 0 ? "Balanced" : diff > 0 ? "Right side is down" : "Left side is down"}</text>
    </Scene>
    <div className="p76-row">
      <button className="p76-chip" disabled={d === 1} onClick={() => setD(d - 1)}>Move in</button>
      <button className="p76-chip" disabled={d === 5} onClick={() => setD(d + 1)}>Move out</button>
      <button className="p76-btn" disabled={diff !== 0} onClick={save}>Record</button>
    </div>
    <table><thead><tr><th>Left coins (n₁)</th><th>l₁ (cm)</th><th>Right coins (n₂)</th><th>l₂ (cm)</th></tr></thead>
      <tbody>{rows.map((c) => <tr key={c}><td>1</td><td>12</td><td>{c}</td><td>{12 / c}</td></tr>)}</tbody></table>
    <Box t="Conclude">Analysing Table 7.1, the beam balances when <b>n₁ × L₁ = n₂ × L₂</b>, or <b>effort × effort arm = load × load arm</b> (Eq. 7.15). If the effort arm is increased, the effort required to move the same load is reduced.</Box>
    <Box t="Mechanical advantage of a lever">Using Eq. (7.12): <b>MA = load / effort = effort arm / load arm</b> (Eq. 7.16). By increasing the effort arm, the lever applies a larger force F₂ to the load than the effort F₁. So we gain a mechanical advantage equal to the ratio of the distances.</Box>
  </>);
}

/* ---------- 7. Seesaw (Example 7.13) ---------- */

function Seesaw() {
  const [seat, setSeat] = useState(null);
  const X = [100, 200, 300, 400, 500];
  const torque = seat === null ? -30 : -30 + 30 * (seat - 2);
  const ang = useTween(torque / 5, 700);
  const rad = (ang * Math.PI) / 180;
  // a point on the plank (offset from C, 5 px above the plank) after tilting
  const at = (off) => [300 + off * Math.cos(rad) + 5 * Math.sin(rad), 150 + off * Math.sin(rad) - 5 * Math.cos(rad)];
  const [ax, ay] = at(-200);
  const [kx, ky] = seat === null ? [0, 0] : at(X[seat] - 300);
  return (<>
    <h2>Example 7.13: balance the seesaw</h2>
    <p>Seats A, B, D and E are on a seesaw with its fulcrum at C. AC = CE = 2 m and BC = CD = 1 m. A 15 kg child sits on A. Where should a 30 kg child sit?</p>
    <Scene>
      <path d="M300 152 l-30 58 h60z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
      <g transform={`rotate(${ang} 300 150)`}>
        <rect x="80" y="146" width="440" height="9" rx="3" fill="#e2e8f0" />
        {X.map((x, i) => <g key={x}><line x1={x} y1="146" x2={x} y2="155" stroke="#64748b" strokeWidth="2" /><text x={x} y="176" className="p76-mid">{"ABCDE"[i]}</text></g>)}
      </g>
      <Kid x={ax} y={ay} />
      <text x={ax} y={ay - 72} className="p76-mid p76-small">15 kg</text>
      {seat !== null && <>
        <Kid x={kx} y={ky} c="#f472b6" />
        <text x={kx} y={ky - 72} className="p76-mid p76-small">30 kg</text>
      </>}
    </Scene>
    <div className="p76-row">{[1, 3, 4].map((i) => <button key={i} className={`p76-chip ${seat === i ? "on" : ""}`} onClick={() => setSeat(i)}>Seat {"ABCDE"[i]}</button>)}</div>
    {seat !== null && <Box t={torque === 0 ? "Balanced" : "Not balanced, try again"}>{torque === 0 ? "15 kg × 2 m = 30 kg × L, so L = 1 m. The child sits on seat D." : "Compare mass × distance on both sides."}</Box>}
  </>);
}

/* ---------- 8. Quiz ---------- */

const QUIZ = [
  ["Pause and ponder: why do hill roads wind around instead of going straight up?", ["To make the road shorter", "A gentler slope needs less force", "To reduce the total work"], 1],
  ["To reach a higher floor, which ladder is easier to climb?", ["A vertical ladder", "An inclined ladder", "Both need the same force"], 1],
  ["A single fixed pulley mainly changes the", ["direction of force", "work done", "weight of the load"], 0],
  ["An inclined plane is 2 m long and 0.5 m high. Its mechanical advantage is", ["1", "2.5", "4"], 2],
  ["In a lever, the effort needed is smaller when the", ["effort arm is longer", "load arm is longer", "fulcrum is at the effort"], 0],
];

function Quiz() {
  const [picks, setPicks] = useState({});
  const score = QUIZ.filter(([, , ans], i) => picks[i] === ans).length;
  const done = Object.keys(picks).length;
  return (<>
    <h2>Check yourself</h2>
    <p>Choose the correct answer for each question.</p>
{QUIZ.map(([q, opts, ans], i) => (
  <div className="p76-q" key={q}>
    <div className="p76-qt"><span className="p76-num">{i + 1}</span><b>{q}</b></div>
    <div className="p76-opts">
      {opts.map((o, j) => (
        <button key={o}
          className={`p76-opt ${picks[i] === undefined ? "" : j === ans ? "ok" : picks[i] === j ? "bad" : ""}`}
          onClick={() => picks[i] === undefined && setPicks({ ...picks, [i]: j })}>{o}</button>
      ))}
    </div>
  </div>
))}
    {done > 0 && <div className="p76-score">Score: {score} / {QUIZ.length}</div>}
    <Btn onClick={() => setPicks({})}>Try again</Btn>
  </>);
}

/* ---------- page ---------- */

const SLIDES = [
  ["Simple machines", Intro],
  ["Pulley", Pulley],
  ["Inclined plane", Ramp],
  ["Example 7.12", Example712],
  ["Lever", Lever],
  ["Balance", Balance],
  ["Seesaw", Seesaw],
  ["Check yourself", Quiz],
];

export default function SimpleMachines() {
  const [s, setS] = useState(0);
  return (
    <div className="p76-page">
      <header className="p76-hero">
        <h1>7.6 Simple Machines</h1>
        <p>{SLIDES[s][0]} </p>
      </header>
      <div className="p76-bars">{SLIDES.map(([name], i) => <button key={name} aria-label={name} className={i === s ? "on" : ""} onClick={() => setS(i)} />)}</div>
      {SLIDES.map(([name, Slide], i) => <div key={name} className="p76-lab" hidden={i !== s}><Slide /></div>)}
      <div className="p76-foot">
        <button className="p76-btn" disabled={s === 0} onClick={() => setS(s - 1)}>Back</button>
        <span>{s + 1} / {SLIDES.length}</span>
        <button className="p76-btn" disabled={s === SLIDES.length - 1} onClick={() => setS(s + 1)}>Next </button>
      </div>
    </div>
  );
}