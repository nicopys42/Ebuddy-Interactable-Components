import { useEffect, useState } from "react";
import "./4.1 Motion.css";

const TABS = ["Motion around us", "Position", "Distance and displacement", "Practice", "Average speed and motion",
  "Average speed","What is Average Velocity?", "Average velocity", "What is Average Acceleration","Average acceleration", "Car activity", "Bus example"];

const MOTIONS = [
  ["Butterfly flitting", "🦋", false], ["Swimmer in a lane", "🏊", true], ["Snake slithering", "🐍", false],
  ["Car on a straight highway", "🚗", true], ["Ball falling vertically", "🏀", true],
  ["Train on a straight track", "🚆", true], ["Tide rising and falling", "🌊", false], ["Smoke particles in air", "💨", false],
];

function Intro() {
  const [picked, setPicked] = useState({});
  return (
    <>
      <h2>Which of these move in a straight line?</h2>
      <p>Scientists start with simple forms: linear, circular and oscillatory motion. Tap each card to check it.</p>
      <div className="t41-cards">
        {MOTIONS.map(([name, icon, straight]) => (
          <button key={name} className={`t41-m-item t41-pick ${picked[name] ? (straight ? "ok" : "bad") : ""}`}
            onClick={() => setPicked({ ...picked, [name]: true })}>
            <span aria-hidden="true">{icon}</span>
            {name}
            <small>{picked[name] ? (straight ? "Straight line" : "Not a straight line") : "Tap to check"}</small>
          </button>
        ))}
      </div>
    </>
  );
}

/* Glides t towards a goal at `rate` units per second. */
function useGlide(rate) {
  const [t, setT] = useState(0);
  const [goal, setGoal] = useState(0);
  useEffect(() => {
    if (t === goal) return;
    const id = setTimeout(() => {
      const d = rate * 0.03;
      setT(t < goal ? Math.min(goal, t + d) : Math.max(goal, t - d));
    }, 30);
    return () => clearTimeout(id);
  }, [t, goal, rate]);
  return {
    t, moving: t !== goal, go: setGoal,
    pause: () => setGoal(t),
    reset: (next = 0) => { setT(0); setGoal(next); },
  };
}

const Btn = ({ ghost, ...p }) => <button className={`t41-btn ${ghost ? "ghost" : ""}`} {...p} />;

const Chips = ({ items, value, onPick }) => (
  <div className="t41-btns">
    {items.map((i) => (
      <button key={i} className={`t41-chip ${value === i ? "is-on" : ""}`}
        aria-pressed={value === i} onClick={() => onPick(i)}>{i}</button>
    ))}
  </div>
);

const Controls = ({ g, end }) => (
  <div className="t41-btns">
    <Btn onClick={() => (g.moving ? g.pause() : g.t === end ? g.reset(end) : g.go(end))}>
      {g.moving ? "Pause" : g.t === end ? "Replay" : "Play"}
    </Btn>
    <Btn ghost onClick={() => g.reset()}>Reset</Btn>
  </div>
);

const Scene = ({ h = 150, label, children }) => (
  <svg viewBox={`0 0 600 ${h}`} role="img" aria-label={label}
    style={{ width: "100%", background: "#eef6ff", color: "#1e293b", borderRadius: 16 }}
    fill="currentColor" textAnchor="middle" fontSize="13">{children}</svg>
);

const Road = ({ y }) => <path d={`M30 ${y}H570`} stroke="#64748b" strokeWidth="4" strokeLinecap="round" />;

/* Figures: feet or wheels sit on (x, y). */
function Person({ x, y, phase = 0, left, color = "#2563eb" }) {
  const s = Math.sin(phase) * 9;
  return (
    <g transform={`translate(${x} ${y}) scale(${left ? -1 : 1} 1)`} stroke={color}
      strokeWidth="5" strokeLinecap="round" fill="none">
      <path d={`M0 -18L${s} 0M0 -18L${-s} 0M0 -18L3 -36M2 -32L${-s} -22M2 -32L${s + 4} -24`} />
      <circle cx="5" cy="-45" r="7" fill={color} stroke="none" />
    </g>
  );
}

function Wheel({ x, roll }) {
  return (
    <g transform={`translate(${x} -8) rotate(${roll})`}>
      <circle r="9" fill="#111827" />
      <circle r="5" fill="#cbd5e1" />
      <path d="M-5 0H5M0 -5V5" stroke="#475569" strokeWidth="1.5" />
      <circle r="1.8" fill="#475569" />
    </g>
  );
}

function Vehicle({ x, y, roll = 0, bus, color = "#ef4444" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="1" rx="38" ry="3" fill="#000" opacity="0.18" />
      {bus ? (
        <>
          <rect x="-34" y="-42" width="68" height="34" rx="7" fill="#f59e0b" />
          {[-28, -8, 12].map((w) => (
            <rect key={w} x={w} y="-36" width="15" height="12" rx="2" fill="#e0f2fe" />
          ))}
        </>
      ) : (
        <>
          {/* body */}
          <path
            d="M-36 -9V-19Q-35 -23 -29 -24L-22 -25Q-14 -38 -2 -38H6Q15 -37 22 -25L31 -22Q37 -20 37 -14V-9Q37 -7 34 -7H-33Q-36 -7 -36 -9Z"
            fill={color}
          />
          {/* windows */}
          <path d="M-17 -26Q-11 -34 -3 -34H0V-26Z M4 -34H6Q12 -33 17 -26H4Z" fill="#bae6fd" />
          {/* door line and handle */}
          <path d="M2 -25V-10M-9 -21H-3" stroke="#000" opacity="0.35" strokeWidth="1.5" />
          {/* headlight and tail light */}
          <rect x="32" y="-19" width="5" height="5" rx="2" fill="#fde047" />
          <rect x="-36" y="-20" width="4" height="6" rx="1.5" fill="#7f1d1d" />
        </>
      )}
      <Wheel x={-20} roll={roll} />
      <Wheel x={21} roll={roll} />
    </g>
  );
}

/* Athlete's track, 0 to 100 m (or from `min`). */
const mx = (m, min = 0) => 40 + ((m - min) / (100 - min)) * 520;
const Ticks = ({ min = 0 }) => (
  <>
    <Road y={95} />
    {Array.from({ length: (100 - min) / 20 + 1 }, (_, i) => min + i * 20).map((m) => (
      <text key={m} x={mx(m, min)} y="115">{m}</text>
    ))}
  </>
);

function Position() {
  const g = useGlide(40);
  const [ref, setRef] = useState("0 m");
  const [target, setTarget] = useState(0);
  const [facingLeft, setFacingLeft] = useState(false);
  const r = parseInt(ref, 10);
  const move = (d) => {
    const next = Math.max(-20, Math.min(100, target + d));
    setTarget(next);
    setFacingLeft(d < 0);
    g.go(next);
  };
  const rel = Math.round(g.t - r);
  return (
    <>
      <h2>Where is the athlete?</h2>
      <p>Position is distance and direction from a reference point.</p>
      <Scene label={`Athlete at ${rel} metres from the reference`}>
        <Ticks min={-20} />
        <path d={`M${mx(r, -20)} 95V30l26 8-26 8`} stroke="#dc2626" strokeWidth="3" fill="#dc2626" />
        <Person x={mx(g.t, -20)} y={93} phase={g.t / 2} left={facingLeft} />
      </Scene>
      <div className="t41-btns">
        <Btn onClick={() => move(-20)} disabled={target === -20}>◀ Back 20 m</Btn>
        <Btn onClick={() => move(20)} disabled={target === 100}>Forward 20 m ▶</Btn>
      </div>
      Reference point:
      <Chips items={["0 m", "40 m", "100 m"]} value={ref} onPick={setRef} />
      <output className="t41-msg">Position: <b>{rel > 0 ? "+" : ""}{rel} m</b></output>
    </>
  );
}

function Displacement() {
  const [mode, setMode] = useState("Distance");
  const direct = mode === "Displacement";
  const end = direct ? 4 : 16;
  const g = useGlide(4);
  const pos = g.t <= 10 ? g.t * 10 : 200 - g.t * 10;
  return (
    <>
      <h2>Run the track</h2>
      <p>O → A → B covers the whole path. Displacement compares only start and finish.</p>
      <Chips items={["Distance", "Displacement"]} value={mode}
        onPick={(m) => { setMode(m); g.reset(m === "Distance" ? 16 : 4); }} />
      <Scene label={`Athlete at ${Math.round(pos)} metres`}>
        <Ticks />
        <path d={direct || g.t <= 10 ? `M40 30H${mx(pos)}` : `M40 22H560V36H${mx(pos)}`}
          stroke={direct ? "#dc2626" : "#16a34a"} strokeWidth="4" fill="none" />
        {[["O", 0], ["B", 40], ["A", 100]].map(([n, m]) => <text key={n} x={mx(m)} y="135">{n}</text>)}
        <Person x={mx(pos)} y={93} phase={g.t * 7} left={g.t > 10} />
      </Scene>
      <Controls g={g} end={end} />
      <output className="t41-msg">
        {mode}: <b>{Math.round(direct || g.t <= 10 ? pos : g.t * 10)} m{direct ? " towards A" : ""}</b>
      </output>
    </>
  );
}

const MOTION = { Uniform: [10, 10, 10], Increasing: [5, 10, 15], Decreasing: [15, 10, 5] };

function AverageSpeedIntro() {
  const [kind, setKind] = useState("Uniform");
  const g = useGlide(1);
  const d = MOTION[kind];
  const done = d.reduce((s, v, i) => s + v * Math.max(0, Math.min(1, g.t - i)), 0);
  const px = (m) => 50 + m * 16;
  return (
    <>
      <h2>Average speed</h2>
      <p>Average speed = total distance ÷ time taken. It has no direction.</p>
      <Chips items={Object.keys(MOTION)} value={kind} onPick={(k) => { setKind(k); g.reset(); }} />
      <Scene label={`Car has travelled ${Math.round(done)} metres`}>
        <Road y={95} />
        {[0, 1, 2, 3].filter((s) => s <= g.t).map((s) => {
          const m = d.slice(0, s).reduce((a, b) => a + b, 0);
          return (
            <g key={s}>
              <circle cx={px(m)} cy="95" r="6" fill="#2563eb" />
              <text x={px(m)} y="118">{s} s</text>
              <text x={px(m)} y="135">{m} m</text>
            </g>
          );
        })}
        <Vehicle x={px(done)} y={93} roll={done * 60} />
      </Scene>
      <Controls g={g} end={3} />
           <div className="t41-callout good">
        <p>
          {kind === "Uniform" ? "Uniform motion: the speed stays the same."
            : `Non-uniform motion: the speed keeps ${kind.toLowerCase()}.`}
        </p>
        <p>Distance in each second: {d.slice(0, Math.floor(g.t)).map((m) => `${m} m`).join(", ") || "press Play"}</p>
        {g.t === 3 && <p>Average speed = 30 m ÷ 3 s = 10 m/s.</p>}
        <p>
          <strong>
            The average speed can be the same whether an object is increasing its speed or decreasing
            its speed, provided the total distance travelled and total time taken are the same.
          </strong>
        </p>
      </div>
    </>
  );
}

function AverageSpeed() {
  const g = useGlide(2);
  const day = Math.floor(g.t);
  const lx = 50 + ((g.t * 9) / 210) * 500;
  const rx = 550 - ((g.t * 5) / 210) * 500;
  return (
    <>
      <h2>Two postmen meet</h2>
      <p>
        Two postmen start 210 yojanas apart and walk towards each other.
        <strong> Postman A (blue)</strong> walks 9 yojanas a day.
        <strong> Postman B (Red)</strong> walks 5 yojanas a day.
      </p>
      <Scene label={`Day ${day}`}>
        <Road y={90} />
        <path d={`M${lx} 22H${rx}`} stroke="#f59e0b" strokeWidth="4" />
        <text x={(lx + rx) / 2} y="15">{Math.round(210 - g.t * 14)} yojanas apart</text>
        <Person x={lx} y={88} phase={g.t * 8} />
        <Person x={rx} y={88} phase={g.t * 8} left color="#db2777" />
        <text x={lx} y="110" fill="#2563eb" fontWeight="700">A: 9 a day</text>
        <text x={rx} y="128" fill="#db2777" fontWeight="700">B: 5 a day</text>
        <text x="300" y="145">Day {day}</text>
      </Scene>
      <Controls g={g} end={15} />
      <p>
        A has walked <strong>{day * 9} yojanas</strong>, B has walked <strong>{day * 5} yojanas</strong>,
        together <strong>{day * 14} yojanas</strong>.
      </p>
      <div className="t41-callout good">
        <p>Distance covered by both in one day = 9 + 5 = 14 yojanas.</p>
        <p>To meet, the two postmen must cover 210 yojanas together.</p>
        <p>Time taken = 210 ÷ 14 = <strong>15 days</strong>.</p>
        {g.t === 15 && (
          <p>
            <strong>They meet after 15 days.</strong> A covered 9 × 15 = 135 yojanas and
            B covered 5 × 15 = 75 yojanas. 135 + 75 = 210 yojanas.
          </p>
        )}
      </div>
    </>
  );
}
function AverageVelocityIntro() {
  const [way, setWay] = useState("East (+)");
  const g = useGlide(2);
  const sign = way === "East (+)" ? 1 : -1;
  const s = sign * g.t * 5;
  const x = 300 + s * 6;
  const signed = (n) => `${n > 0 ? "+" : ""}${Math.round(n)}`;

  return (
    <>
      <h2>What is average velocity?</h2>
      <p>
        Average velocity tells us <strong>how fast</strong> an object’s position changes and in
        <strong> which direction</strong>.
      </p>
      <div className="t41-callout">
        <p>Average velocity = change in position (displacement) ÷ time interval</p>
        <p><strong>v<sub>av</sub> = s ÷ t</strong></p>
      </div>

      <p>A girl walks 40 m in 8 s. Choose her direction and press Play.</p>
      <Chips items={["East (+)", "West (−)"]} value={way} onPick={(w) => { setWay(w); g.reset(); }} />
      <Scene label={`Displacement ${Math.round(s)} metres`}>
        <Road y={95} />
        <circle cx="300" cy="95" r="5" />
        <text x="300" y="118">Start</text>
        <text x="60" y="118">West (−)</text>
        <text x="540" y="118">East (+)</text>
        <path d={`M300 30H${x}`} stroke="#dc2626" strokeWidth="4" />
        <circle cx={x} cy="30" r="5" fill="#dc2626" />
        <text x={(300 + x) / 2} y="20">s = {signed(s)} m</text>
        <Person x={x} y={93} phase={g.t * 7} left={sign < 0} />
        <text x="300" y="140">Time: {g.t.toFixed(1)} s</text>
      </Scene>
      <Controls g={g} end={8} />

      {g.t === 8 && (
        <p className="t41-callout good">
          v<sub>av</sub> = {signed(s)} m ÷ 8 s = <strong>{signed(sign * 5)} m/s</strong>.
          The sign shows the direction.
        </p>
      )}

      <div className="t41-callout">
        <p><strong>Direction:</strong> it is the same as the direction of displacement, shown by + or −.</p>
        <p><strong>SI unit:</strong> m/s (m s⁻¹), the same as average speed. km/h is also common.</p>
        <p>
          <strong>Rate of change:</strong> how much a quantity changes in a given time. So average
          velocity is the average rate of change of position with time.
        </p>
      </div>
    </>
  );
}

function AverageVelocity() {
  const g = useGlide(8);
  const back = g.t > 25;
  const pos = back ? 100 - g.t * 2 : g.t * 2;
  const x = 70 + pos * 9.2;
  const arm = g.t * 3;
  return (
    <>
      <h2>Average velocity</h2>
      <p>A swimmer goes 50 m and returns in 50 s.</p>
      <Scene label={`Swimmer ${Math.round(pos)} metres from the start`}>
        <rect x="50" y="35" width="500" height="80" rx="12" fill="#7dd3fc" />
        <path d={`M70 75H${x}`} stroke="#fff" strokeWidth="4" strokeDasharray="8 6" />
               <g transform={`translate(${x} 75) scale(${back ? -1 : 1} 1)`} strokeLinecap="round" fill="none">
          {/* splashes behind the feet */}
          <g fill="#fff" opacity={g.moving ? 0.9 : 0}>
            <circle cx={-36} cy={Math.sin(arm * 2) * 6} r="3" />
            <circle cx={-43} cy={-Math.sin(arm * 2) * 8} r="2" />
          </g>
          {/* kicking legs */}
          <path
            d={`M-10 1L-32 ${Math.sin(arm * 2) * 7}M-10 3L-32 ${-Math.sin(arm * 2) * 7}`}
            stroke="#f2b28c" strokeWidth="5"
          />
          {/* body and swimsuit */}
          <path d="M-10 2H14" stroke="#f2b28c" strokeWidth="11" />
          <path d="M-10 2H4" stroke="#dc2626" strokeWidth="11" />
          {/* head, cap and goggles */}
          <circle cx="23" cy="-2" r="8" fill="#f2b28c" />
          <path d="M15 -3Q17 -12 25 -10Q30 -9 31 -4Z" fill="#1d4ed8" />
          <circle cx="28" cy="-2" r="2.5" fill="#111827" />
          {/* rotating arm */}
          <path
            d={`M9 0Q${9 + Math.cos(arm) * 12} ${Math.sin(arm) * 18 - 6} ${9 + Math.cos(arm) * 24} ${Math.sin(arm) * 16}`}
            stroke="#d9906a" strokeWidth="5"
          />
          {/* water line */}
          <path d="M-30 11q8 -5 16 0t16 0t16 0t16 0" stroke="#fff" strokeWidth="2" />
        </g>
        <text x="70" y="135">Start</text>
        <text x="530" y="135">50 m</text>
      </Scene>
      <Controls g={g} end={50} />
      <p>Time {g.t.toFixed(0)} s, distance <b>{(g.t * 2).toFixed(0)} m</b>, displacement <b>{pos.toFixed(0)} m</b></p>
      {g.t === 50 && <p className="t41-callout good">Average speed = 100 ÷ 50 = 2 m/s. Average velocity = 0 ÷ 50 = 0 m/s.</p>}
    </>
  );
}
function AccelerationIntro() {
  const [kind, setKind] = useState("Speeding up");
  const g = useGlide(1.5);
  const up = kind === "Speeding up";
  const u = up ? 5 : 15;
  const v = up ? 15 : 5;
  const a = (v - u) / 4;
  const now = u + a * g.t;
  const x = 90 + (u * g.t + 0.5 * a * g.t * g.t) * 9;

  const Arrow = ({ y, len, color, label }) => {
    const dir = Math.sign(len);
    return (
      <g stroke={color} strokeWidth="4" fill="none">
        <path d={`M${x - len / 2} ${y}h${len}m${-9 * dir} -6l${9 * dir} 6l${-9 * dir} 6`} />
        <text x={x} y={y + 20} fill={color} stroke="none">{label}</text>
      </g>
    );
  };

  return (
    <>
      <h2>What is average acceleration?</h2>
      <p>
        You feel a jolt when a vehicle suddenly starts or stops, because its velocity changes.
        <strong> Average acceleration</strong> is the change in velocity divided by the time interval.
      </p>
      <div className="t41-callout">
        <p>Average acceleration = (final velocity − initial velocity) ÷ time interval</p>
        <p><strong>a = (v − u) ÷ (t₂ − t₁)</strong></p>
        <p>SI unit: m/s² (m s⁻²). It has both magnitude and direction.</p>
      </div>

      <Chips items={["Speeding up", "Slowing down"]} value={kind} onPick={(k) => { setKind(k); g.reset(); }} />
      <Scene h={190} label={`Car is ${kind.toLowerCase()}`}>
        <text x="300" y="22" fontWeight="700">Car is {kind.toLowerCase()}</text>
        <Road y={80} />
        <Vehicle x={x} y={78} roll={(x - 90) * 6} color="#0ea5e9" />
        <Arrow y={100} len={now * 6} color="#16a34a" label={`Velocity ${now.toFixed(1)} m/s`} />
        <Arrow y={145} len={up ? 60 : -60} color="#dc2626" label="Acceleration" />
      </Scene>
      <Controls g={g} end={4} />

      {g.t === 4 && (
        <p className="t41-callout good">
          a = ({v} − {u}) ÷ 4 = <strong>{a > 0 ? "+" : ""}{a} m/s²</strong>
        </p>
      )}

      <p className="t41-callout">
        {up
          ? "Speed is increasing, so acceleration is in the same direction as velocity."
          : "Speed is decreasing, so acceleration is opposite to the direction of velocity."}
      </p>
    </>
  );
}


function Steps({ items }) {
  const [n, setN] = useState(0);
  return (
    <div className="t41-card">
      {items.slice(0, n).map((text, i) => (
        <p className="t41-callout good" key={i}><strong>Step {i + 1}: </strong>{text}</p>
      ))}
      <div className="t41-btns">
        <Btn disabled={n === items.length} onClick={() => setN(n + 1)}>
          {n === items.length ? "Calculation complete" : "Show next step"}
        </Btn>
        <Btn ghost onClick={() => setN(0)}>Start again</Btn>
      </div>
    </div>
  );
}

function AverageAcceleration() {
  const g = useGlide(1);
  const y = (s) => 25 + 4.9 * s * s * 2.3;
  return (
    <>
      <h2>Average acceleration of a falling ball</h2>
      <p>A ball falls from rest. Press Play, then work out its acceleration.</p>
      <Scene h={230} label={`Ball after ${g.t.toFixed(1)} seconds`}>
        {[0, 1, 2, 3, 4].filter((s) => s <= g.t).map((s) => (
          <g key={s}>
            <circle cx="180" cy={y(s)} r="9" opacity="0.3" />
            <text x="320" y={y(s) + 4}>{s} s: {(9.8 * s).toFixed(1)} m/s</text>
          </g>
        ))}
        <circle cx="180" cy={y(g.t)} r="12" fill="#f59e0b" />
      </Scene>
      <Controls g={g} end={4} />
      <Steps items={[
        "At t₁ = 1 s, u = 9.8 m/s. At t₂ = 2 s, v = 19.6 m/s.",
        "Change in velocity = v − u = 19.6 − 9.8 = 9.8 m/s.",
        "Time interval = t₂ − t₁ = 2 − 1 = 1 s.",
        "a = (v − u) ÷ (t₂ − t₁) = 9.8 ÷ 1 = 9.8 m/s².",
        "Check from 0 s to 4 s: (39.2 − 0) ÷ 4 = 9.8 m/s². The acceleration is the same.",
      ]} />
    </>
  );
}

const CARS = [["A", 10, "#ef4444"], ["B", 12, "#2563eb"], ["C", 8, "#16a34a"]];

function AccelerationActivity() {
  const g = useGlide(2);
  return (
    <>
      <h2>Race to 100 km/h</h2>
      <p>Each car’s place on its line shows its speed. These are sample times.</p>
      <Scene h={180} label="Three cars speeding up to 100 kilometres per hour">
        {CARS.map(([n, T, color], i) => {
          const f = Math.min(1, g.t / T);
          const y = 50 + i * 55;
          return (
            <g key={n}>
              <Road y={y + 2} />
              <Vehicle x={60 + f * 450} y={y} roll={g.t * g.t * 40} color={color} />
              <text x="300" y={y + 18}>Car {n}: {Math.round(f * 100)} km/h in {Math.min(g.t, T).toFixed(1)} s</text>
            </g>
          );
        })}
      </Scene>
      <Controls g={g} end={12} />
      <Steps items={[
        "Every car starts from rest, so u = 0 m/s.",
        "Final velocity v = 100 km/h = 100 × 1000 ÷ 3600 = 27.78 m/s.",
        "Car A: a = (27.78 − 0) ÷ 10 = 2.78 m/s².",
        "Car B: a = (27.78 − 0) ÷ 12 = 2.31 m/s².",
        "Car C: a = (27.78 − 0) ÷ 8 = 3.47 m/s².",
        "Car C takes the least time, so it has the greatest average acceleration.",
      ]} />
    </>
  );
}

function Bus({ x, roll, braking }) {
  return (
    <g transform={`translate(${x} 100)`}>
      <ellipse cy="1" rx="46" ry="3" fill="#000" opacity="0.18" />
      <rect x="-42" y="-50" width="84" height="42" rx="8" fill="#f59e0b" />
      <rect x="-42" y="-24" width="84" height="6" fill="#b45309" />
      {[-35, -18, -1].map((w) => (
        <g key={w}>
          <rect x={w} y="-44" width="14" height="16" rx="2" fill="#e0f2fe" />
          <circle cx={w + 7} cy="-35" r="3.5" fill="#78350f" />
          <path d={`M${w + 2} -28q5 -8 10 0`} fill="#1d4ed8" />
        </g>
      ))}
      <rect x="18" y="-44" width="11" height="34" rx="1" fill="#bae6fd" stroke="#92400e" />
      <path d="M32 -44H37Q40 -43 40 -38V-28H32Z" fill="#bae6fd" />
      <rect x="38" y="-18" width="5" height="6" rx="1.5" fill="#fde047" />
      <rect x="-44" y="-20" width="5" height="9" rx="1.5" fill={braking ? "#ff0000" : "#7f1d1d"} />
      {braking && <circle cx="-44" cy="-15" r="9" fill="#ff0000" opacity="0.35" />}
      <Wheel x={-25} roll={roll} />
      <Wheel x={25} roll={roll} />
    </g>
  );
}

const BUS = { "Speeding up": [10, 15, 10, 0], Braking: [15, 0, 5, 125] };

function BusExample() {
  const start = { phase: "cruise", v: 10, t: 0, x: 0 };
  const [bus, setBus] = useState(start);
  const { phase, v, t, x } = bus;

  useEffect(() => {
    if (phase === "stopped") return;
    const began = performance.now();
    let last = began;
    const id = setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      const sec = (now - began) / 1000; // real seconds in this phase
      last = now;
      setBus((b) => {
        const next = { ...b };
        if (b.phase === "accel") {
          next.t = Math.min(10, sec);
          next.v = 10 + 0.5 * next.t;
          if (next.t === 10) next.phase = "top";
        }
        if (b.phase === "brake") {
          next.t = Math.min(5, sec);
          next.v = 15 - 3 * next.t;
          if (next.t === 5) next.phase = "stopped";
        }
        // screen speed is exaggerated so the change is easy to see
        const screenSpeed = next.v <= 10 ? next.v * 4 : 40 + (next.v - 10) * 48;
        next.x = b.x + screenSpeed * dt;
        return next;
      });
    }, 30);
    return () => clearInterval(id);
  }, [phase]);

  const tap = (next) => setBus({ ...bus, phase: next, t: 0 });
  const done1 = phase === "top" || phase === "brake" || phase === "stopped";
  const message = {
    cruise: "Steady at 36 km/h. Tap Accelerate.",
    accel: `Accelerating: ${t.toFixed(1)} s of 10 s`,
    top: "Constant 54 km/h. Obstacle ahead: tap Brake!",
    brake: `Braking: ${t.toFixed(1)} s of 5 s`,
    stopped: "Stopped after 5 s of braking.",
  }[phase];

  return (
    <>
      <h2>Example 4.3: drive the bus</h2>
      <p>
        A bus moving at 36 km/h speeds up to 54 km/h in 10 s. It then moves at constant velocity,
        brakes and stops in 5 s. Find both average accelerations.
      </p>
      <Scene label={message}>
        {[0, 1, 2, 3, 4].map((i) => {
          const tx = ((((i * 150 - x) % 750) + 750) % 750) - 60;
          return (
            <g key={i} transform={`translate(${tx} 100)`}>
              <rect x="-3" y="-30" width="6" height="30" fill="#92400e" />
              <circle cy="-42" r="18" fill="#4ade80" />
            </g>
          );
        })}
        <Road y={102} />
        {/* road markings */}
        <path d="M30 114H570" stroke="#94a3b8" strokeWidth="4" strokeDasharray="30 30"
          strokeDashoffset={x % 60} />
        {/* speed lines grow as the bus goes faster */}
        {v > 10 && phase !== "brake" && (
          <path
            d={`M165 62h${-(v - 10) * 12}M160 74h${-(v - 10) * 16}M165 86h${-(v - 10) * 12}`}
            stroke="#64748b" strokeWidth="3" strokeLinecap="round"
          />
        )}
        <Bus x={220} roll={x * 3} braking={phase === "brake"} />
        <text x="220" y="35" fontWeight="700">{v.toFixed(1)} m/s = {(v * 3.6).toFixed(0)} km/h</text>
        {/* speed bar */}
        <rect x="380" y="24" width="180" height="12" rx="6" fill="#cbd5e1" />
        <rect x="380" y="24" width={v * 12} height="12" rx="6" fill={phase === "brake" ? "#dc2626" : "#16a34a"} />
        <text x="470" y="52">Speed</text>
        <text x="300" y="138">{message}</text>
      </Scene>

      <div className="t41-btns">
        <Btn disabled={phase !== "cruise"} onClick={() => tap("accel")}>Accelerate</Btn>
        <Btn disabled={phase !== "top"} onClick={() => tap("brake")}>Brake</Btn>
        <Btn ghost onClick={() => setBus(start)}>Reset</Btn>
      </div>

      {done1 && (
        <div className="t41-callout good">
          <p><strong>(i) When the accelerator is pressed</strong></p>
          <p>u = 36 km/h = 36 × 1000 ÷ 3600 = 10 m/s</p>
          <p>v = 54 km/h = 54 × 1000 ÷ 3600 = 15 m/s, t = 10 s</p>
          <p>a = (v − u) ÷ t = (15 − 10) ÷ 10 = <strong>0.5 m/s²</strong></p>
          <p>Velocity is increasing, so acceleration is in the direction of velocity.</p>
        </div>
      )}
      {phase === "stopped" && (
        <div className="t41-callout t41-red">
          <p><strong>(ii) When the brake is pressed</strong></p>
          <p>u = 15 m/s, v = 0 m/s, t = 5 s</p>
          <p>a = (v − u) ÷ t = (0 − 15) ÷ 5 = <strong>−3 m/s²</strong></p>
          <p>The minus sign means acceleration is opposite to velocity, so the bus slows down.</p>
        </div>
      )}
    </>
  );
}

/* Ball thrown up: point, height (cm), distance (cm). */
const BALL = [["O", 0, 0], ["A", 40, 40], ["B", 140, 140], ["C", 80, 200], ["O", 0, 280]];

function Practice() {
  const [step, setStep] = useState(0);
  const [point, height] = BALL[step];
  return (
    <>
      <h2>Ball thrown straight up</h2>
      <p>Step through the flight and watch the table. Up is positive.</p>
      <div className="t41-card t41-ball">
        <div className="t41-shaft">
          {[0, 40, 80, 140].map((h) => <span key={h} style={{ bottom: `${(h / 140) * 100}%` }}>{h} cm</span>)}
          <i style={{ bottom: `${(height / 140) * 100}%` }} />
        </div>
        <div>
          <output className="t41-msg">Ball is at {point}, {height} cm high</output>
          <Btn onClick={() => setStep((step + 1) % BALL.length)}>
            {step === BALL.length - 1 ? "Throw again" : "Next point"}
          </Btn>
        </div>
      </div>
      <table className="t41-grid">
        <thead><tr><th>Position</th><th>Distance</th><th>Displacement</th></tr></thead>
        <tbody>
          {BALL.map(([p, h, d], i) => (
            <tr key={i}>
              <th>{p}{i === 4 ? " (return)" : ""}</th>
              <td>{i <= step ? `${d} cm` : "–"}</td>
              <td>{i <= step ? `${h} cm` : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

const PAGES = [Intro, Position, Displacement, Practice, AverageSpeedIntro, AverageSpeed,
 AverageVelocityIntro, AverageVelocity,AccelerationIntro,AverageAcceleration, AccelerationActivity, BusExample];

export default function Motion() {
  const [[tab, dir], setView] = useState([0, 1]);
  const Page = PAGES[tab];
  const go = (i) => setView([i, i < tab ? -1 : 1]);
  return (
    <main className="t41-page">
      <header className="t41-hero">
        <h1>4.1 Motion in a Straight Line</h1>
        <p>{TABS[tab]}</p>
      </header>
      <nav className="t41-bars" aria-label="Lesson sections">
        {TABS.map((name, i) => (
          <button key={name} className={`t41-bar ${tab === i ? "now" : ""}`} aria-label={name}
            aria-current={tab === i ? "page" : undefined} onClick={() => go(i)} />
        ))}
      </nav>
      <section key={tab} className="t41-section t41-slide" style={{ "--dir": dir }}>
        <Page />
      </section>
      <footer className="t41-footer">
        <Btn ghost disabled={tab === 0} onClick={() => go(tab - 1)}>Back</Btn>
        <span>{tab + 1} of {TABS.length}</span>
        <Btn disabled={tab === TABS.length - 1} onClick={() => go(tab + 1)}>Next</Btn>
      </footer>
    </main>
  );
}