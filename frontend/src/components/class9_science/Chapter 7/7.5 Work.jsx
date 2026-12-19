import { useState, useEffect } from "react";
import "./7.5 Work.css";

/* seconds since start(), stops at `end` */
function useTimer(end) {
  const [t, setT] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    let raf;
    const t0 = performance.now();
    const step = (n) => {
      const s = Math.min(end, Math.max(0, (n - t0) / 1000));
      setT(s);
      if (s < end) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, end]);
  return [t, () => { setT(0); setOn(true); }, () => { setOn(false); setT(0); }, on];
}

const Block = ({ title, children }) => <div className="p75-block"><b>{title}</b>{children}</div>;
const Scene = ({ children, top = 0 }) => <div className="p75-tank"><svg viewBox={`0 ${top} 600 ${230 - top}`}>{children}</svg></div>;

/* adult figure, origin at the hip. arms: [elbowX, elbowY, handX, handY] */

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
              <ellipse cx="-41" cy="-30" rx="5" ry="10" fill="#7dd3fc" transform="rotate(-15 -41 -30)" />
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

const Man = ({ x, y, up }) => (
  <g transform={`translate(${x} ${y - 41}) scale(.7)`}>
    <Person x={0} y={0} arms={up ? [[14, -52, 18, -72], [-14, -52, -18, -72]] : [[3, -22, 6, -2], [-3, -22, -6, -2]]} />
  </g>
);

function Stairs() {
  const [mass, setMass] = useState(50);
  const [n, setN] = useState(0);
  const [t0, setT0] = useState(0);
  const [time, setTime] = useState(0);
  const [log, setLog] = useState([]);
  const work = mass * 10 * 3;
  const done = n === 10;
  const climb = () => {
    if (done) return;
    const now = performance.now();
    if (n === 0) setT0(now);
    if (n === 9) {
      const s = Math.max(0.1, (now - t0) / 1000);
      setTime(s);
      setLog([...log, { id: log.length + 1, mass, s, p: work / s }].slice(-4));
    }
    setN(n + 1);
  };
  return (
    <section>
      <h2>1. Climb the stairs yourself</h2>
      <p>Tap <b>Step up</b> 10 times to climb 3 m. Try it slowly, then fast. Which needs more power?</p>
      <div className="p75-row">Your mass:
        {[40, 50, 60, 70].map((m) => <button key={m} className={`p75-chip ${m === mass ? "on" : ""}`} onClick={() => { setMass(m); setN(0); }}>{m} kg</button>)}
      </div>
      <Scene top ={-50}>
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={100 + i * 40} y={204 - i * 15} width="40" height={26 + i * 15} fill={i < n ? "#f59e0b" : "#475569"} stroke="#1e293b" />)}
        <Man x={n ? 80 + n * 40 : 70} y={n ? 219 - n * 15 : 226} up={false} />
        <text x="20" y="28">Height: {(n * 0.3).toFixed(1)} m</text>
        {done && <text x="20" y="52">Time: {time.toFixed(2)} s</text>}
      </Scene>
      <button className="p75-big" onClick={done ? () => setN(0) : climb}>{done ? "Climb again" : "Step up"}</button>
      {done && <Block title="Your power">
        <p>W = m × g × h = {mass} × 10 × 3 = {work} J</p>
        <p>P = W / t = {work} / {time.toFixed(2)}</p>
        <p><b>P = {Math.round(work / time)} W</b></p>
      </Block>}
      {log.length > 0 && <table><thead><tr><th>Try</th><th>Mass</th><th>Time</th><th>Power</th></tr></thead>
        <tbody>{log.map((r) => <tr key={r.id}><td>{r.id}</td><td>{r.mass} kg</td><td>{r.s.toFixed(2)} s</td><td>{Math.round(r.p)} W</td></tr>)}</tbody></table>}
      <Block title="What is power?">
        <p>Power is how fast work is done. Running or walking up the same stairs takes the same work, but running takes less time, so it needs more power.</p>
        <p className="p75-formula">P = W / t</p>
        <p>The SI unit is the watt (W). 1 W = 1 J/s, which means one joule of work each second.</p>
      </Block>
    </section>
  );
}
function FrontLifter({ y }) {
  const arm = (s) => {
    const sx = 300 + s * 19, hx = 300 + s * 38;
    const d = Math.hypot(hx - sx, y - 105);
    const bend = Math.min(22, Math.sqrt(Math.max(0, 36 * 36 - (d / 2) ** 2)));
    const ex = (sx + hx) / 2 + s * bend, ey = (105 + y) / 2;
    return (
      <g fill="none" strokeLinecap="round">
        <path d={`M${ex} ${ey} L${hx} ${y}`} stroke="#b9805a" strokeWidth="9" />
        <path d={`M${sx} 105 L${ex} ${ey}`} stroke="#1d4ed8" strokeWidth="13" />
      </g>
    );
  };
  return (
    <g>
      <path d="M289 148 L278 176 L275 201 M311 148 L322 176 L325 201" fill="none" stroke="#1f2937" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M263 207 Q265 197 281 199 L282 207Z M337 207 Q335 197 319 199 L318 207Z" fill="#0f172a" />
      <path d="M279 103 Q300 95 321 103 L314 150 H286Z" fill="#1d4ed8" />
      <rect x="295" y="90" width="10" height="11" fill="#a66f4b" />
      <circle cx="287" cy="80" r="3.5" fill="#b9805a" />
      <circle cx="313" cy="80" r="3.5" fill="#b9805a" />
      <ellipse cx="300" cy="79" rx="13" ry="15" fill="#b9805a" />
      <path d="M287 77 C283 56 317 56 313 77 Q309 68 300 69 Q291 68 287 77Z" fill="#1c1917" />
      <path d="M291 75 h6 M303 75 h6" stroke="#1c1917" strokeWidth="1.5" />
      <circle cx="294" cy="79" r="1.7" fill="#1c1917" />
      <circle cx="306" cy="79" r="1.7" fill="#1c1917" />
      <path d="M300 80 v5 h-2" fill="none" stroke="#7c4a2d" strokeWidth="1.2" />
      <path d="M295 89 q5 3 10 0" fill="none" stroke="#7c2d12" strokeWidth="1.5" />
      {arm(-1)}
      {arm(1)}
      {/* barbell */}
      <rect x="180" y={y - 3} width="240" height="6" rx="2" fill="#cbd5e1" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${300 + s * 98} ${y})`} stroke="#64748b">
          <rect x="-7" y="-30" width="14" height="60" rx="4" fill="#111827" />
          <rect x={s * 14 - 5} y="-23" width="10" height="46" rx="3" fill="#1f2937" />
          <rect x={s * 23 - 3} y="-7" width="6" height="14" rx="2" fill="#94a3b8" />
        </g>
      ))}
      {[-38, 38].map((x) => <circle key={x} cx={300 + x} cy={y} r="6" fill="#b9805a" />)}
    </g>
  );
}

function Lifter() {
  const [t, start, reset, on] = useTimer(5);
  const h = (t / 5) * 2;
  const y = 130 - h * 45;
  const hy = (y - 130) / 1.3;
  return (
    <section>
      <h2>2. Weightlifter (Example 7.10)</h2>
      <p>A weightlifter raises 75 kg by 2 m in 5 s. Guess the power, then lift.</p>
      <Scene>
        <rect y="205" width="600" height="25" fill="#334155" />
        <g transform="translate(300 130) scale(1.3)">
          <Person x={0} y={0} legs={[[10, 28, 16, 55], [-10, 28, -16, 55]]}
            arms={[[18, (hy - 43) / 2, 24, hy], [-18, (hy - 43) / 2, -24, hy]]} />
        </g>
        <path d={`M210 ${y} H390`} stroke="#e2e8f0" strokeWidth="6" />
       {[-1, 1].map((s) => (
  <g key={s} transform={`translate(${300 + s * 85} ${y})`} stroke="#94a3b8">
    <rect x="-7" y="-30" width="14" height="60" rx="4" fill="#111827" />
    <rect x={s * 13 - 5} y="-23" width="10" height="46" rx="3" fill="#1f2937" />
    <rect x={s * 22 - 3} y="-8" width="6" height="16" rx="2" fill="#cbd5e1" />
  </g>
))}
        <text x="20" y="28">Time: {t.toFixed(1)} s</text>
        <text x="20" y="52">Height: {h.toFixed(2)} m</text>
        <text x="20" y="76">Work: {Math.round(750 * h)} J</text>
      </Scene>
      <button className="p75-big" onClick={on ? reset : start}>{on ? "Put it down" : "Lift!"}</button>
      {t === 5 && <>
        <Block title="Work done"><p>W = mgh = 75 × 10 × 2 = <b>1500 J</b></p></Block>
        <Block title="Power needed"><p>P = W / t = 1500 / 5 = <b>300 W</b></p></Block>
      </>}
    </section>
  );
}

function Car() {
  const [t, start, reset, on] = useTimer(10);
  const v = 2 * t, x = t * t, a = Math.PI * (1 - v / 20);
  return (
    <section>
      <h2>3. Power of a car engine (Example 7.11)</h2>
      <p>A 1000 kg car starts from rest and reaches 72 km/h in 10 s. Press the accelerator.</p>
      <Scene>
        <rect y="190" width="600" height="40" fill="#334155" />
        <g transform={`translate(${20 + x * 4.5} 145)`}>
          <path d="M0 36 V20 L20 16 L34 0 H66 L82 16 L98 22 V36Z" style={{ fill: "#7dd3fc" }} />
          {[22, 76].map((w) => <circle key={w} cx={w} cy="38" r="10" fill="#0f172a" stroke="#e2e8f0" strokeWidth="3" />)}
        </g>
        <path d="M240 95 A60 60 0 0 1 360 95" fill="none" stroke="#94a3b8" strokeWidth="8" />
        <path d={`M300 95 L${300 + 50 * Math.cos(a)} ${95 - 50 * Math.sin(a)}`} stroke="#fde047" strokeWidth="4" />
        <text x="270" y="118">{Math.round(v * 3.6)} km/h</text>
        <text x="20" y="28">Time: {t.toFixed(1)} s</text>
        <text x="20" y="52">Kinetic energy: {Math.round(500 * v * v)} J</text>
      </Scene>
      <button className="p75-big" onClick={on ? reset : start}>{on ? "Reset" : "Accelerate"}</button>
      {t === 10 && <>
        <Block title="Change the speed to m/s"><p>v = 72000 m / 3600 s = <b>20 m/s</b>, and u = 0</p></Block>
        <Block title="Work done by the engine"><p>W = ½mv² − ½mu² = ½ × 1000 × 20² − 0 = <b>200000 J</b></p></Block>
        <Block title="Power"><p>P = W / t = 200000 / 10 = <b>20000 W</b></p></Block>
      </>}
    </section>
  );
}
const Horse = () => (
  <svg viewBox="0 0 120 90" width="64" height="48">
    <path d="M38 55 L34 70 L38 84 M75 55 L78 71 L73 84" fill="none" stroke="#5c2e0e" strokeWidth="6" />
    <path d="M28 38 C10 38 8 58 10 74 C16 62 18 50 30 46Z" fill="#1c1008" />
    <path d="M26 40 C30 28 48 33 62 34 C72 33 78 20 90 10 L94 3 L97 11 C104 16 110 27 115 34 Q114 41 107 39 L95 28 C90 34 90 46 82 54 C70 64 52 56 40 60 C26 62 22 50 26 40Z" fill="#8b4513" />
    <path d="M32 52 L25 69 L27 84 M82 50 L91 66 L89 84" fill="none" stroke="#8b4513" strokeWidth="7" strokeLinejoin="round" />
    <path d="M93 7 C82 12 72 26 62 34 C74 34 82 22 94 14Z" fill="#1c1008" />
    <path d="M23 84 h9 M34 84 h9 M69 84 h9 M85 84 h9" stroke="#111" strokeWidth="5" />
    <circle cx="99" cy="21" r="1.8" fill="#111" />
  </svg>
);
function Horses() {
  const [hp, setHp] = useState(1);
  return (
    <section>
      <h2>4. Horsepower and James Watt</h2>
      <p>Tap an engine to see how many horses match it.</p>
      <div className="p75-row">
        {[["Small pump", 1], ["Scooter", 8], ["Car in Example 7.11", 27]].map(([name, k]) => <button key={name} className={`p75-chip ${hp === k ? "on" : ""}`} onClick={() => setHp(k)}>{name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 4 }}>{Array.from({ length: hp }, (_, i) => <Horse key={i} />)}</div>
      <Block title="Calculation"><p>{hp} hp × 746 W = <b>{hp * 746} W</b></p></Block>
      <Block title="Threads of curiosity"><p>Horsepower (hp) is another unit of power, used for engines and water pumps. 1 hp = 746 W. Early engines were compared with the horses that pulled carriages.</p></Block>
      <Block title="Meet a scientist"><p>The watt is named after James Watt, who made the steam engine much more efficient and able to turn wheels.</p></Block>
    </section>
  );
}

const QUIZ = [
  ["Two students climb the same stairs. A takes 10 s, B takes 20 s. Masses are equal. Who has more power?", ["A", "B", "Both equal"], 0],
  ["1 watt is equal to", ["1 J × 1 s", "1 J / s", "1 N / s"], 1],
  ["600 J of work is done in 3 s. The power is", ["1800 W", "603 W", "200 W"], 2],
  ["The same work is done in half the time. The power", ["doubles", "halves", "stays the same"], 0],
];
function Quiz() {
  const [picks, setPicks] = useState({});
  const look = (i, j, ans) => {
    let border = "#e2e8f0", background = "#f8fafc";
    if (picks[i] !== undefined && j === ans) { border = "#059669"; background = "#d1fae5"; }
    else if (picks[i] === j) { border = "#dc2626"; background = "#fee2e2"; }
    return { padding: "14px 12px", textAlign: "left", font: "inherit", color: "#0f172a", cursor: "pointer",
      borderRadius: 10, border: `2px solid ${border}`, background };
  };
  return (
    <section>
      <h2>5. Check yourself</h2>
      <p>Choose the correct answer for each question.</p>
      {QUIZ.map(([q, opts, ans], i) => (
        <div key={q} style={{ background: "#f1f5f9", borderRadius: 12, padding: 12, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, color: "#0f172a" }}>
            <span style={{ flex: "0 0 24px", height: 24, borderRadius: "50%", background: "#10b981", color: "#fff",
              display: "grid", placeItems: "center", fontSize: 13, fontWeight: 700 }}>{i + 1}</span>
            <b>{q}</b>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
            {opts.map((o, j) => (
              <button key={o} style={look(i, j, ans)}
                onClick={() => picks[i] === undefined && setPicks({ ...picks, [i]: j })}>{o}</button>
            ))}
          </div>
        </div>
      ))}
      <button className="p75-big" onClick={() => setPicks({})}>Try again</button>
    </section>
  );
}
const SLIDES = [
  ["What is power?", <Stairs />],
  ["Solved examples", <><Lifter /><Car /></>],
  ["Horsepower and quiz", <><Horses /></>],
  ["Check yourself", <Quiz />],
];

export default function Power() {
  const [i, setI] = useState(0);
  const go = (n) => { setI(n); window.scrollTo(0, 0); };
  return (
    <div className="p75-page">
      <header className="p75-hero">
        <h1>7.5 Power</h1>
        <p>{SLIDES[i][0]} </p>
      </header>
      <div style={{ display: "flex", gap: 6, margin: "2px 0 10px" }}>
        {SLIDES.map(([name], n) => (
          <button key={name} aria-label={name} title={name} onClick={() => go(n)}
            style={{ flex: 1, height: 8, padding: 0, border: 0, borderRadius: 8, cursor: "pointer",
              background: n === i ? "#000" : "#cbd5e1" }} />
        ))}
      </div>
      {/* all slides stay mounted, so results and quiz answers are kept */}
      {SLIDES.map(([name, content], n) => (
        <div key={name} hidden={n !== i}>{content}</div>
      ))}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
        {[[-1, "Back"], [1, "Next "]].map(([d, label]) => {
          const off = i + d < 0 || i + d >= SLIDES.length;
          return (
            <button key={label} disabled={off} onClick={() => go(i + d)}
              style={{ order: d < 0 ? 1 : 3, padding: "10px 16px", borderRadius: 10, border: 0, font: "inherit",
                background: off ? "#cbd5e1" : "#000", color: off ? "#64748b" : "#fff",
                cursor: off ? "default" : "pointer" }}>{label}</button>
          );
        })}
        <span style={{ order: 2 }}>{i + 1} / {SLIDES.length}</span>
      </div>
    </div>
  );
}
