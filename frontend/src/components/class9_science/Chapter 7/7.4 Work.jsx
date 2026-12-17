import { useState, useEffect } from "react";
import "./7.4 Work.css";

/* runs 0 → 1 after start() */
function useRun(ms) {
  const [p, setP] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    let raf, t0;
    const step = (n) => {
      t0 = t0 || n;
      const k = Math.min(1, (n - t0) / ms);
      setP(k);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, ms]);
  return [p, () => { setP(0); setOn(true); }, () => { setOn(false); setP(0); }, on];
}

const Choice = ({ label, v, set, opts, unit }) => (
  <div className="p74-choice"><span>{label}:</span>
    {opts.map((o) => <button key={o} className={`p74-chip ${v === o ? "on" : ""}`} onClick={() => set(o)}>{o} {unit}</button>)}
  </div>
);
const Bar = ({ label, v, max }) => (
  <div className="p74-meter"><span>{label}</span><div><i style={{ width: `${Math.min(100, (v / max) * 100)}%` }} /></div><span>{Math.round(v)} J</span></div>
);
const Scene = ({ children }) => <div className="p74-tank"><svg viewBox="0 0 600 220">{children}</svg></div>;
const Note = ({ title, children }) => <div className="p74-note"><b>{title}</b>{children}</div>;

function Quiz({ items }) {
  const [picks, setPicks] = useState({});
  return items.map(([q, opts, ans, why], i) => (
    <div className="p74-q" key={q}>
      <div className="p74-qhead"><span>{i + 1}</span><b>{q}</b></div>
      <div className="p74-opts">
        {opts.map((o, j) => (
          <button key={o} className={picks[i] === undefined ? "" : j === ans ? "ok" : picks[i] === j ? "bad" : ""}
            onClick={() => picks[i] === undefined && setPicks({ ...picks, [i]: j })}>{o}</button>
        ))}
      </div>
      {picks[i] !== undefined && <p>{why}</p>}
    </div>
  ));
}

/* worked example: try first, then reveal one step at a time */
function Example({ title, q, steps }) {
  const [n, setN] = useState(0);
  return (
    <div className="p74-q">
      <b>{title}</b><p>{q}</p>
      {steps.slice(0, n).map((s) => <div className="p74-step" key={s}>{s}</div>)}
      <button className="p74-btn" onClick={() => setN(n < steps.length ? n + 1 : 0)}>{n === 0 ? "I tried it. Show step 1" : n < steps.length ? "Next step" : "Hide"}</button>
    </div>
  );
}

function Kinetic() {
  const [m, setM] = useState(1000), [F, setF] = useState(2000), [s, setS] = useState(50);
  const [p, start, reset] = useRun(2500);
  const d = s * p * p, v = Math.sqrt((2 * F * d) / m);
  const change = (fn) => (x) => { fn(x); reset(); };
  return (<>
    <Note title="Mechanical and kinetic energy">Mechanical energy is the energy an object has due to its motion or position. Energy due to motion is called kinetic energy, as in a rolling ball or a moving bicycle. An object at rest has zero kinetic energy.</Note>
    <p>Activity: push the car from rest. The work done by the force becomes its kinetic energy.</p>
    <Choice label="Mass" v={m} set={change(setM)} opts={[500, 1000, 1500, 2000]} unit="kg" />
    <Choice label="Force" v={F} set={change(setF)} opts={[1000, 2000, 3000, 5000]} unit="N" />
    <Choice label="Distance" v={s} set={change(setS)} opts={[25, 50, 75, 100]} unit="m" />
    <Scene>
      <rect y="170" width="600" height="50" fill="#334155" />
      <g transform={`translate(${20 + d * 4.6} 120)`}>
        <path d="M0 40 V22 L20 18 L34 0 H68 L84 18 L100 24 V40Z" fill="#38bdf8" />
        <circle cx="22" cy="42" r="11" fill="#e2e8f0" /><circle cx="78" cy="42" r="11" fill="#e2e8f0" />
      </g>
      <text x="20" y="40">v = {v.toFixed(1)} m/s</text>
      <text x="20" y="62">W = F × s = {Math.round(F * d)} J</text>
    </Scene>
    <button className="p74-btn" onClick={start}>Push the car</button>
    <Bar label="Kinetic energy" v={F * d} max={500000} />
        <div className="p74-step">
      <b>Finding v</b>
      <p>a = F / m = {F} / {m} = {(F / m).toFixed(2)} m/s²</p>
      <p>v² = 2 × a × distance = 2 × {(F / m).toFixed(2)} × {d.toFixed(1)}</p>
      <p><b>v = {v.toFixed(1)} m/s</b></p>
    </div>
    <div className="p74-step">
      <b>K = ½ × m × v²</b>
      <p>K = ½ × {m} kg × ({v.toFixed(1)} m/s)²</p>
      <p><b>K = {Math.round(0.5 * m * v * v)} J</b></p>
    </div>
    <Note title="Where K = ½mv² comes from">Start with v² = u² + 2as, so s = (v² − u²) / 2a. Then W = F × s = ma × s = ½mv² − ½mu². Starting from rest (u = 0), K = ½mv². Its SI unit is the joule (J) and it has no direction. Positive work increases it, negative work decreases it, and zero work leaves it unchanged.</Note>
  </>);
}

const Examples = () => (<>
  <Example title="Example 7.4" q="A vehicle doubles its speed. How does its kinetic energy change?" steps={["Before: K = ½mv²", "After: ½m(2v)² = 4 × ½mv²", "The kinetic energy becomes 4 times as large."]} />
  <Example title="Example 7.5" q="A 0.2 kg cricket ball is bowled at 154.8 km/h. Find its kinetic energy." steps={["154.8 km/h = 43 m/s", "K = ½ × 0.2 × 43²", "K = 184.9 J"]} />
  <Example title="Example 7.6" q="A 15000 kg jet is stopped on a carrier in 100 m by a wire pulling back with 367500 N. How fast was it landing?" steps={["Work by the wire = −367500 × 100 J (force opposes motion)", "Change in K = 0 − ½ × 15000 × v²", "Work = change in K, so v² = 4900", "v = 70 m/s = 252 km/h"]} />
</>);

const STORE = {
  Slingshot: "A stretched band stores energy. On release it gives the stone kinetic energy.",
  Bow: "A bent bow and pulled string store energy that launches the arrow.",
  Spring: "A compressed or stretched spring stores energy because its shape has changed.",
  Magnets: "Pulling unlike poles apart takes work. The system stores it, and the magnets rush together when released.",
  Charges: "Separating opposite charges stores energy in the system.",
  "Earth and ball": "Lifting a ball away from Earth stores energy. On release it is pulled back and speeds up.",
};

function Stored() {
  const [k, setK] = useState("Slingshot"), [x, setX] = useState(0);
  const [p, start, reset, on] = useRun(1300);
  const e = x / 100, pull = on ? 0 : x;
  const wob = on ? Math.sin(p * 35) * 14 * (1 - p) * e : 0;
  const pick = (v) => { setX(v); reset(); };
  const pair = k === "Magnets" || k === "Charges";
  const nock = 220 - pull * 1.5 + wob;
  // stone and arrow flight
  const sx = on ? 220 - x * 1.5 + (320 * e + x * 1.5) * p : nock;
  const sy = 90 + (on ? (1 - e) * 110 * p * p - 45 * e * Math.sin(Math.PI * p) : 0);
  const tip = on ? (350 - x * 1.5) * (1 - p) + (350 + 190 * e) * p : nock + 130;
  // spring ball, magnets and falling ball
  const plate = 250 - pull * 1.3 + wob;
  const ballX = on ? 268 - x * 1.3 + 300 * e * (1 - (1 - p) ** 2) : plate + 18;
  const gap = 32 + x * 1.5 * (on ? Math.max(0, 1 - p * p * 2.2) : 1);
  const fall = on ? Math.min(1, p * 1.5) ** 2 : 0;
  const hit = on && p > 0.95 && x === 100;

  return (<>
    <p>1. Pick a system. 2. Choose how much energy to store. 3. Press Release.</p>
    <div className="p74-btns">{Object.keys(STORE).map((n) => <button key={n} className={`p74-chip ${k === n ? "on" : ""}`} onClick={() => { setK(n); pick(0); }}>{n}</button>)}</div>
    <Scene>
      <defs>
        <radialGradient id="p74ball" cx="35%" cy="30%"><stop offset="0" stopColor="#fecaca" /><stop offset="1" stopColor="#b91c1c" /></radialGradient>
        <radialGradient id="p74stone" cx="35%" cy="30%"><stop offset="0" stopColor="#e2e8f0" /><stop offset="1" stopColor="#475569" /></radialGradient>
      </defs>

      {(k === "Slingshot" || k === "Bow") && <g>
        <circle cx="550" cy="100" r="34" fill="#f8fafc" /><circle cx="550" cy="100" r="23" fill="#ef4444" /><circle cx="550" cy="100" r="11" fill="#fde047" />
      </g>}
      {k === "Slingshot" && <g>
        <path d="M220 210 V145 L195 75 M220 145 L245 75" fill="none" stroke="#b45309" strokeWidth="11" strokeLinecap="round" />
        <path d={`M195 75 L${nock} 90 L245 75`} fill="none" stroke="#fca5a5" strokeWidth="4" />
        <circle cx={sx} cy={sy} r="11" fill="url(#p74stone)" />
      </g>}
      {k === "Bow" && <g>
        <path d={`M220 25 Q${300 + pull * 0.5} 110 220 195`} fill="none" stroke="#b45309" strokeWidth="9" strokeLinecap="round" />
        <path d={`M220 25 L${nock} 110 L220 195`} fill="none" stroke="#e2e8f0" strokeWidth="2" />
        <path d={`M${tip - 130} 110 H${tip}`} stroke="#d6a75c" strokeWidth="5" />
        <path d={`M${tip + 16} 110 l-18 -9 v18z`} fill="#cbd5e1" />
        <path d={`M${tip - 130} 110 l-14 -11 h18 l12 11 l-12 11 h-18z`} fill="#38bdf8" />
      </g>}
      {k === "Spring" && <g>
        <rect x="55" y="60" width="20" height="110" fill="#64748b" /><rect y="135" width="600" height="8" fill="#334155" />
        <path d={`M75 115 ${Array.from({ length: 12 }, (_, i) => `L${75 + ((i + 1) * (plate - 75)) / 13} ${i % 2 ? 133 : 97}`).join(" ")} L${plate} 115`} fill="none" stroke="#e2e8f0" strokeWidth="4" />
        <rect x={plate - 3} y="95" width="6" height="40" fill="#fbbf24" />
        <circle cx={ballX} cy="117" r="17" fill="url(#p74ball)" />
      </g>}
      {pair && <g>
        {[[-1, "#ef4444", k === "Magnets" ? "N" : "+"], [1, "#3b82f6", k === "Magnets" ? "S" : "−"]].map(([side, c, t]) => (
          <g key={t} transform={`translate(${300 + side * gap} 0)`}><rect x="-30" y="85" width="60" height="50" rx="8" fill={c} /><text x="-6" y="116">{t}</text></g>
        ))}
        {on && p > 0.68 && x > 0 && <circle cx="300" cy="110" r={20 + 180 * (p - 0.68)} fill="none" stroke="#fde047" strokeWidth="5" opacity={(1 - p) * 3} />}
      </g>}
      {k === "Earth and ball" && <g>
        <rect y="190" width="600" height="30" fill="#16a34a" />
        <circle cx="300" cy={175 - x * 1.4 * (1 - fall)} r="15" fill="url(#p74ball)" />
        {fall === 1 && x > 0 && [-1, 1].map((s) => <ellipse key={s} cx={300 + s * (20 + 40 * p)} cy="188" rx={12 * e} ry={6 * e} fill="#d6a75c" opacity={1.2 - p} />)}
      </g>}

      <text x="20" y="28">{on ? "Released! Stored energy becomes motion" : `Stored energy: ${x}%`}</text>
      {hit && (k === "Slingshot" || k === "Bow") && <text x="480" y="48">Bullseye!</text>}
    </Scene>
    <Choice label="Store energy" v={x} set={pick} opts={[25, 50, 75, 100]} unit="%" />
    <button className="p74-btn" disabled={!x} onClick={on ? () => pick(0) : start}>{on ? "Try again" : "Release"}</button>
    <Note title={k}>{STORE[k]}</Note>
    <Note title="Potential energy">Energy stored because an object is deformed, or because of the positions of objects that pull or push each other, is potential energy.</Note>
  </>);
}
function Sand() {
  const [h, setH] = useState(1), [drops, setDrops] = useState([]);
  const [p, start, reset, on] = useRun(900);
  const x = 90 + drops.length * 120;
  const busy = on && p < 1;
  useEffect(() => {
    if (on && p === 1) {
      setDrops((list) => [...list, h]);
      reset();
    }
  }, [p, on]);
  return (<>
    <p>Activity 7.1: drop a heavy ball into loose sand from different heights. Predict first: which hole will be deepest?</p>
    <Choice label="Height" v={h} set={(v) => !busy && setH(v)} opts={[0.5, 1, 1.5, 2]} unit="m" />
    <Scene>
      <rect x="20" y="170" width="560" height="50" fill="#d6a75c" />
      {drops.map((d, i) => <g key={i}><ellipse cx={90 + i * 120} cy="171" rx={16 + d * 8} ry={d * 14} fill="#8b5e2b" /><text x={70 + i * 120} y="212">{d} m</text></g>)}
      {drops.length < 4 && <circle cx={x} cy={155 - h * 65 * (1 - p * p)} r="15" fill="#ef4444" />}
    </Scene>
    <div className="p74-btns">
      <button className="p74-btn" disabled={busy || drops.length > 3} onClick={start}>Drop</button>
      <button className="p74-chip" onClick={() => { setDrops([]); reset(); }}>Smooth the sand</button>
    </div>
    <Quiz items={[["From which height is the depression deepest?", ["The lowest", "The greatest", "All are equal"], 1, "A higher ball has more potential energy, so it does more work on the sand."]]} />
  </>);
}
function Gravity() {
  const [m, setM] = useState(2), [h, setH] = useState(5);
  return (<>
    <p>Activity: raise the block. The ground is taken as zero potential energy.</p>
    <Choice label="Mass" v={m} set={setM} opts={[1, 2, 5, 10]} unit="kg" />
    <Choice label="Height" v={h} set={setH} opts={[0, 2.5, 5, 10]} unit="m" />
    <Scene>
      <rect y="195" width="600" height="25" fill="#334155" />
      <rect x="270" y={155 - h * 14} width="50" height="40" fill="#38bdf8" />
      <path d={`M295 ${155 - h * 14} v-30 m-7 10 l7 -10 l7 10`} fill="none" stroke="#fbbf24" strokeWidth="4" />
      <text x="335" y={180 - h * 14}>F = mg = {m * 10} N</text>
    </Scene>
    <Bar label="Potential energy" v={m * 10 * h} max={1000} />
        <div className="p74-step">
      <b>Finding the force</b>
      <p>F = m × g = {m} × 10</p>
      <p><b>F = {m * 10} N</b></p>
    </div>
    <div className="p74-step">
      <b>U = m × g × h</b>
      <p>U = {m} kg × 10 m/s² × {h} m</p>
      <p><b>U = {m * 10 * h} J</b></p>
    </div>
    <Note title="U = mgh">The force needed is mg, so work W = mg × h. This work is stored as gravitational potential energy, U = mgh, measured in joules. We take g = 10 m/s² here. Going beyond: this formula holds near Earth's surface. Far away, g becomes smaller.</Note>
    <Example title="Example 7.7" q="A 200 g ball is thrown 10 m high. Find its potential energy at the top." steps={["200 g = 0.2 kg", "U = 0.2 × 10 × 10", "U = 20 J"]} />
    <Note title="Ready to go beyond">Work done against gravitational, electric or magnetic forces can be stored as potential energy. Work done against friction is not stored this way.</Note>
  </>);
}
function Pendulum() {
  const [h, setH] = useState(0.2), [real, setReal] = useState(false);
  const [p, start, reset, on] = useRun(8000);
  const t = p * 8;
  const max = Math.acos(1 - h);
  const amp = max * (real ? Math.exp(-0.25 * t) : 1);
  const angle = amp * Math.cos(Math.PI * t);
  const total = 50 * (1 - Math.cos(amp));
  const U = 50 * (1 - Math.cos(angle));
  const x = 300 + 170 * Math.sin(angle), y = 20 + 170 * Math.cos(angle);
  const line = 20 + 170 * Math.cos(max);
  return (<>
    <p><b>Activity 7.2:</b> pull the bob to P, level with the line, and let go. Does it reach the line on the other side?</p>
    <Choice label="Release height" v={h} set={(v) => { setH(v); reset(); }} opts={[0.1, 0.2, 0.3]} unit="m" />
    <div className="p74-btns">
      <button className={`p74-chip ${!real ? "on" : ""}`} onClick={() => { setReal(false); reset(); }}>No friction</button>
      <button className={`p74-chip ${real ? "on" : ""}`} onClick={() => { setReal(true); reset(); }}>Real life</button>
    </div>
    <Scene>
      <path d={`M150 ${line} H450`} stroke="#fde047" strokeWidth="2" strokeDasharray="7 6" />
      <path d={`M300 20 L${x} ${y}`} stroke="#e2e8f0" strokeWidth="3" />
      <circle cx="300" cy="20" r="5" fill="#e2e8f0" />
      <circle cx={x} cy={y} r="14" fill="#ef4444" />
      <text x={300 + 170 * Math.sin(max) + 24} y={line + 5}>P</text>
      <text x="295" y="212">Q</text>
      <text x={300 - 170 * Math.sin(max) - 36} y={line + 5}>R</text>
    </Scene>
    <button className="p74-btn" onClick={on ? reset : start}>{on ? "Hold at P again" : "Let go"}</button>
    <div className="p74-opts">
      {[["R (end)", 50 * h, 0, angle < -0.85 * amp], ["Q (bottom)", 0, 50 * h, Math.abs(angle) < 0.3 * amp], ["P (start)", 50 * h, 0, angle > 0.85 * amp]].map(([name, pe, ke, here]) => (
                <div key={name} className="p74-step" style={{ textAlign: "center", border: "2px solid #10b981", background: !real && here ? "#d1fae5" : "#fff" }}>
          <b>{name}</b>
          <p>Potential: {pe.toFixed(1)} J</p>
          <p>Kinetic: {ke.toFixed(1)} J</p>
          <p><b>Total: {(50 * h).toFixed(1)} J</b></p>
        </div>
      ))}
    </div>
    {real && <div className="p74-step">
      <b>Energy left after each swing (friction)</b>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].filter((n) => n === 0 || t >= n).map((n) => (
        <p key={n}>{n === 0 ? "Start" : `Swing ${n}`}: {(50 * (1 - Math.cos(max * Math.exp(-0.25 * n)))).toFixed(1)} J</p>
      ))}
    </div>}
    <Note title="What you observe">At P and R the bob stops for a moment, so it has only potential energy (mgh). At Q, the lowest point, it has only kinetic energy. With no friction it reaches the same height each time. In real life, air resistance and friction at the support slowly take energy away, so the swing dies down.</Note>
    <Note title="Ready to go beyond">Energy has many forms. The total energy of an object or system stays constant when no external force acts on it.</Note>
  </>);
}
function Conserve() {
  const [pos, setPos] = useState(0);
  const [p, start, reset] = useRun(2000);
  const f = p ? p * p : pos / 100, U = 200 * (1 - f);
  return (<>
    <p>Activity: a 2 kg ball falls from 10 m. Tap how far it has fallen, or let it fall, and watch both energies.</p>
    <Choice label="Distance fallen" v={Math.round(f * 100)} set={(v) => { reset(); setPos(v); }} opts={[0, 25, 50, 75, 100]} unit="%" />
    <Scene><rect y="195" width="600" height="25" fill="#334155" /><circle cx="300" cy={25 + f * 155} r="15" fill="#ef4444" /></Scene>
    <button className="p74-btn" onClick={start}>Let it fall</button>
        <div className="p74-opts">
      {[0, 25, 50, 75, 100].map((n) => {
        const here = Math.abs(f * 100 - n) <= 12.5;
        return (
          <div key={n} className="p74-step" style={{ textAlign: "center", border: "2px solid #10b981", background: here ? "#d1fae5" : "#fff" }}>
            <b>{n}% fallen</b>
            <p>Potential: {200 - 2 * n} J</p>
            <p>Kinetic: {2 * n} J</p>
            <p><b>Total: 200 J</b></p>
          </div>
        );
      })}
    </div>
    <Note title="Conservation of mechanical energy">Mechanical energy is kinetic plus potential energy. In free fall without air resistance, potential changes into kinetic while the total stays the same.</Note>
        <Example title="Derivation" q="A ball of mass m falls freely from height h. Show that K + U is the same everywhere."
      steps={[
        "At the top (A): v = 0, so K = 0 and U = mgh. Total = mgh",
        "After falling a distance x (B): v² = 2gx",
        "At B: K = ½m(2gx) = mgx and U = mg(h − x)",
        "Total at B = mgx + mg(h − x) = mgh",
        "Just above the ground (C): v² = 2gh, so K = mgh and U = 0. Total = mgh",
        "The total is mgh at A, B and C, so mechanical energy is conserved.",
         ]} />
    <Pendulum />
  </>);
}

function Ramps() {
  const [h, setH] = useState(5), [d, setD] = useState(10);
  const [p, start, reset] = useRun(1800);
  const s = p * p, v = Math.sqrt(20 * h);
  const [q, go, back, on] = useRun(3500);
  const k = Math.max(0, (q - 0.35) / 0.65);
  const dist = 20 * (1 - (1 - k) ** 2);
  const extra = Math.max(0, dist - d), up = Math.min(dist, d);
  const tx = q < 0.35 ? 60 + (q / 0.35) * 160 : 220 + (up + extra) * 10.4;
  const ty = 190 - up * 6 - extra * 6 + extra * extra * 1.6;
  const angle = q < 0.35 ? 0 : extra ? -30 + extra * 5 : -30;
  const speed = 72 * Math.sqrt(Math.max(0, 1 - dist / 20));
  return (<>
    <p><b>Activity 1:</b> choose the slide height, then press Slide.</p>
    <Choice label="Slide height" v={h} set={(x) => { setH(x); reset(); }} opts={[2, 5, 8, 10]} unit="m" />
    <Scene>
      <rect y="200" width="600" height="20" fill="#16a34a" />
      <path d={`M100 200 V${200 - h * 17} M70 200 L100 ${200 - h * 17}`} stroke="#94a3b8" strokeWidth="5" />
      <path d={`M100 ${200 - h * 17} L480 196 H540`} fill="none" stroke="#fbbf24" strokeWidth="9" strokeLinecap="round" />
      <g transform={`translate(${100 + 380 * s} ${193 - h * 17 * (1 - s)})`}>
        <path d="M0 -6 L-4 -26 M-3 -20 L12 -30 M0 -6 L18 -3" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="-5" cy="-36" r="9" fill="#d69a6b" />
      </g>
      <text x="330" y="40">Speed: {(v * p).toFixed(1)} m/s</text>
    </Scene>
    <button className="p74-btn" onClick={() => { reset(); setTimeout(start, 30); }}>Slide</button>
    <Note title="Example 7.8">mgh = ½mv², so v = √(2gh). Without friction, speed does not depend on mass or slide shape.</Note>

    <p><b>Activity 2:</b> a 10000 kg truck at 72 km/h has no brakes. Which ramp can stop it?</p>
    <Choice label="Step 1, pick a ramp length" v={d} set={(x) => { setD(x); back(); }} opts={[10, 15, 20, 25]} unit="m" />
    <Scene>
      <rect y="197" width="220" height="23" fill="#475569" />
      <path d={`M220 197 L${220 + d * 10.4} ${197 - d * 6} V197 Z`} fill="#d6a75c" />
      <g transform={`translate(${tx} ${ty}) rotate(${angle})`}>
        <rect x="-62" y="-32" width="40" height="26" rx="3" fill="#ef4444" />
        <path d="M-20 -6 V-24 H-8 L2 -14 V-6 Z" fill="#38bdf8" />
        {[-52, -34, -8].map((w) => <circle key={w} cx={w} r="7" fill="#0f172a" stroke="#e2e8f0" strokeWidth="3" />)}
      </g>
      {k > 0 && k < 1 && !extra && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={tx - 62 - i * 9} cy={ty + 2 + i * 5 - (i % 2) * 8} r={6 - i} fill="#fde68a" opacity=".8" />)}
      <text x="20" y="28">Speed: {Math.round(on ? speed : 72)} km/h</text>
      {q === 1 && <text x="20" y="52">{d < 20 ? "Too short! The truck flew off." : "Safe! The truck stopped after 20 m."}</text>}
    </Scene>
    <button className="p74-btn" onClick={on ? back : go}>{on ? "Try again" : "Step 2, start the truck"}</button>
    <Example title="Solve it" q="Show that the minimum length is 20 m." steps={["Kinetic energy at start = ½ × 10000 × 20² = 2000000 J", "Height gained = d/2, so final U = 50000d", "Work by sand = −50000d", "−50000d = 50000d − 2000000", "d = 20 m"]} />
  </>);
}

const PONDER = [
  ["Masses m and 4m have equal kinetic energy. Ratio of their speeds?", ["4 : 1", "2 : 1", "1 : 2"], 1, "½mv₁² = ½(4m)v₂², so v₁ = 2v₂."],
  ["An object moves at constant velocity. Does its kinetic energy change with position?", ["Yes", "No"], 1, "Mass and speed stay the same."],
  ["An object near Earth moves horizontally at constant velocity. Its potential energy…", ["increases", "decreases", "stays the same"], 2, "Its height does not change."],
  ["The same object is slowly raised. Its potential energy…", ["increases", "decreases", "stays the same"], 0, "U = mgh grows with height."],
  ["Just before a ball dropped from height h hits the ground, its mechanical energy is (no air resistance)", ["0", "mgh", "2mgh"], 1, "U is now zero and K = mgh, so the total is still mgh."],
  ["In a ball roller coaster, why are later peaks usually lower than the start?", ["Friction turns some energy into heat and sound", "Gravity gets stronger", "The ball gains mass"], 0, "Less mechanical energy is left to climb. K is greatest at low points and U at high points."],
];
const Ponder = () => (<>
  <Example title="Example 7.9"
    q="A 10000 kg truck moving at 72 km/h loses its brakes. It drives up a 30° sand ramp, where the sand pushes against it with 50000 N. What is the shortest ramp that stops it? (g = 10 m/s²; it rises 1 m for every 2 m along the ramp.)"
    steps={[
      "Speed: 72 km/h = 20 m/s",
      "At the bottom: K = ½ × 10000 × 20² = 2000000 J and U = 0",
      "At the stop, after distance d: K = 0 and height = d/2",
      "U = 10000 × 10 × d/2 = 50000d",
      "Work done by the sand = −50000d",
      "Work by sand = change in total energy: −50000d = 50000d − 2000000",
      "100000d = 2000000, so d = 20 m",
    ]} />
  <Quiz items={PONDER} />
</>);

const SLIDES = [["Kinetic energy", Kinetic], ["Solve it", Examples], ["Stored energy", Stored], ["Sand activity", Sand], ["Height energy", Gravity], ["Conservation", Conserve], ["Slides and ramps", Ramps], ["Pause and ponder", Ponder]];

export default function MechanicalEnergy() {
  const [s, setS] = useState(0);
  const [name, Cur] = SLIDES[s];
  return (
    <div className="p74-page">
      <span className="p74-tag">7.4</span>
      <h1>7.4 Mechanical Energy</h1>
      <div className="p74-bars">{SLIDES.map(([n], i) => <button key={n} aria-label={n} className={i === s ? "now" : i < s ? "done" : ""} onClick={() => setS(i)} />)}</div>
      <div className="p74-lab" key={s}><h2>{name}</h2><Cur /></div>
      <div className="p74-footer">
        <button className="p74-btn" disabled={s === 0} onClick={() => setS(s - 1)}>← Back</button>
        <span>{s + 1} / {SLIDES.length}</span>
        <button className="p74-btn" disabled={s === SLIDES.length - 1} onClick={() => setS(s + 1)}>Next →</button>
      </div>
    </div>
  );
}