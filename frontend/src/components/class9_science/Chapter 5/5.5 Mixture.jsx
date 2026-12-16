import { useMemo, useState } from "react";
import "./5.5 Mixture.css";

/* ---------- helpers ---------- */
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const bk = (x, y, w, h) => `M${x} ${y} V${y + h} H${x + w} V${y}`;

function Step({ l, v, set, min, max, fmt }) {
  return (
    <div className="t55-step">
      <span>{l}</span>
      <button className="t55-btn" aria-label={`Decrease ${l}`} disabled={v <= min} onClick={() => set(v - 1)}>−</button>
      <output aria-live="polite">{fmt(v)}</output>
      <button className="t55-btn" aria-label={`Increase ${l}`} disabled={v >= max} onClick={() => set(v + 1)}>+</button>
    </div>
  );
}

/* ---------- beaker with a light beam ---------- */
const LOOK = {
  Solution:   { fill: "rgba(91,178,234,.22)", dot: "#cfe8fa", n: 0,  r: 1,   inBeam: 0,    out: 0.95 },
  Colloid:    { fill: "rgba(240,240,245,.35)", dot: "#ffffff", n: 34, r: 2,   inBeam: 0.5,  out: 0.4 },
  Suspension: { fill: "rgba(160,125,85,.35)", dot: "#8b6b3f", n: 16, r: 4.2, inBeam: 0.6,  out: 0.12 },
};

function Beaker({ type, on, k = 0 }) {
  const L = LOOK[type];
  const dots = useMemo(() => Array.from({ length: L.n }, (_, i) => ({
    x: 58 + rnd(i + 3 + k * 40) * 84, y: 40 + rnd(i + 90 + k * 40) * 92, d: rnd(i + 7) * 2,
  })), [L.n, k]);
  return (
    <svg className="t55-svg" viewBox="0 0 200 160" role="img" aria-label={`${type} with a torch beam`}>
      <rect x="51" y="30" width="98" height="108" fill={L.fill} />
      {/* beam */}
      {on && (
        <g className="t55-beam">
          <rect x="22" y="80" width="28" height="10" fill="rgba(253,230,138,.55)" />
          <rect x="50" y="80" width="100" height="10" fill={`rgba(253,230,138,${L.inBeam})`} />
          <rect x="150" y="81" width="50" height={type === "Solution" ? 8 : 10} fill={`rgba(253,230,138,${L.out})`} />
          {type !== "Solution" && <ellipse cx="100" cy="85" rx="50" ry="14" fill="rgba(253,230,138,.18)" className="t55-glow" />}
        </g>
      )}
      {/* particles */}
      {dots.map((d, i) => {
        const lit = on && Math.abs(d.y - 85) < 10;
        return (
          <circle key={i} cx={d.x} cy={d.y} r={L.r} fill={lit ? "#fff7c2" : L.dot}
            className={lit ? "t55-lit" : ""} style={{ animationDelay: `${d.d}s` }} />
        );
      })}
      <path className="t55-glass" d={bk(50, 28, 100, 110)} />
      {/* torch */}
      <g>
        <rect x="2" y="76" width="22" height="18" rx="3" fill="#475569" />
        <rect x="20" y="78" width="6" height="14" fill={on ? "#fde68a" : "#94a3b8"} />
      </g>
    </svg>
  );
}

/* ---------- slide 1 · torch test ---------- */
const TESTS = [
  { t: "Solution", e: "Salt in water", c: "good", r: "The beam passes straight through. You cannot see its path." },
  { t: "Colloid", e: "Milk in water", c: "warn", r: "The tiny particles scatter light, so the beam is visible." },
  { t: "Suspension", e: "Mud in water", c: "warn", r: "The large particles scatter light, so the beam is visible." },
];
function Torch() {
  const [on, setOn] = useState(false);
  return (
    <section className="t55-section">
      <h2>Does the light beam show up?</h2>
      <p>Pass a thin beam of light through each beaker. Switch on the torch and compare.</p>
      <div className="t55-lab">
        <div className="t55-btns">
          <button className="t55-btn" onClick={() => setOn(!on)} aria-pressed={on}>{on ? "Switch off torch" : "Switch on torch"}</button>
        </div>
        <div className="t55-trio">
          {TESTS.map((x, k) => (
            <figure key={x.t} className="t55-card" style={{ "--i": k }}>
              <div className="t55-tank"><Beaker type={x.t} on={on} k={k} /></div>
              <figcaption>
                <b>{x.t}</b>
                <small>{x.e}</small>
                <span className={`t55-result ${on ? "show" : ""} ${x.t === "Solution" ? "no" : "yes"}`}>
                  {on ? x.r : "Waiting for light…"}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        {!on && <p className="t55-hint">Tap the button to switch on the torch.</p>}
        {on && (
          <div className="t55-callout">
            <b>Tyndall effect</b>
            The scattering of light by particles in a mixture is called the <span className="t55-term">Tyndall effect</span>. It is named after the scientist John Tyndall, who studied the scattering of light by particles.
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- slide 2 · particle size ---------- */
const SZ = [["0.5 nm", "Solution"], ["10 nm", "Colloid"], ["100 nm", "Colloid"], ["1000 nm", "Colloid"], ["5000 nm", "Suspension"]];
function Size() {
  const [k, setK] = useState(0);
  const [nm, type] = SZ[k];
  const strong = k >= 1;
  const R = [0.8, 1.6, 2.4, 3.2, 4.6][k];
  const dots = useMemo(() => Array.from({ length: 34 }, (_, i) => ({ x: 58 + rnd(i + 5) * 84, y: 40 + rnd(i + 70) * 92, d: rnd(i + 9) * 2 })), []);
  const power = [0, 0.3, 0.5, 0.6, 0.7][k];
  return (
    <section className="t55-section">
      <h2>Why does the beam become visible?</h2>
      <p>Change the size of the particles. Large enough particles scatter the light sideways, and that is why we can see the beam.</p>
      <div className="t55-lab">
        <Step l="Particle size" v={k} set={setK} min={0} max={4} fmt={(v) => SZ[v][0]} />
        <div className="t55-tank">
          <svg className="t55-svg" viewBox="0 0 200 160" role="img" aria-label={`Light through a ${type.toLowerCase()}`}>
            <rect x="51" y="30" width="98" height="108" fill={type === "Solution" ? "rgba(91,178,234,.22)" : type === "Colloid" ? "rgba(240,240,245,.35)" : "rgba(160,125,85,.35)"} />
            <rect x="22" y="80" width="28" height="10" fill="rgba(253,230,138,.55)" />
            <rect x="50" y="80" width="100" height="10" fill={`rgba(253,230,138,${power})`} />
            <rect x="150" y="81" width="50" height="8" fill={`rgba(253,230,138,${Math.max(0.1, 0.95 - k * 0.25)})`} />
            {dots.map((d, i) => {
              const lit = strong && Math.abs(d.y - 85) < 10;
              return <circle key={i} cx={d.x} cy={d.y} r={R} fill={lit ? "#fff7c2" : type === "Suspension" ? "#8b6b3f" : "#ffffff"} className={lit ? "t55-lit" : ""} style={{ animationDelay: `${d.d}s` }} />;
            })}
            <path className="t55-glass" d={bk(50, 28, 100, 110)} />
            <rect x="2" y="76" width="22" height="18" rx="3" fill="#475569" />
            <rect x="20" y="78" width="6" height="14" fill="#fde68a" />
          </svg>
        </div>
        <div className="t55-readout" role="status">
          <div>{type}<small>type of mixture</small></div>
          <div>{strong ? "Beam visible" : "Beam not visible"}<small>Tyndall effect {strong ? "shown" : "not shown"}</small></div>
          <div>{k === 4 ? "Settles" : "Stays spread"}<small>on standing</small></div>
        </div>
        <div className={`t55-callout ${strong ? "good" : ""}`} role="status">
          {strong
            ? <><b>Light is scattered</b>The particles are big enough to scatter the light, so its path becomes visible.</>
            : <><b>Light passes through</b>The particles in a true solution are too small to scatter light. The solution is transparent.</>}
        </div>
      </div>
    </section>
  );
}

/* ---------- slide 3 · everyday examples ---------- */
/*--------- animated scenes for slide 3 ---------- */
function Specks({ id, n, box, r, base, inBeam }) {
  const [x0, x1, y0, y1] = box;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + rnd(i + id * 13 + 1) * (x1 - x0);
        const y = y0 + rnd(i + id * 13 + 60) * (y1 - y0);
        const lit = inBeam(x, y);
        return (
          <g key={i} className="t55-drift" style={{ animationDuration: `${3 + rnd(i + id + 9) * 3}s`, animationDelay: `-${rnd(i + id + 4) * 4}s` }}>
            <circle cx={x} cy={y} r={r} fill={lit ? "#fff7c2" : base} opacity={lit ? 1 : 0.5}
              className={lit ? "t55-lit" : ""} style={{ animationDelay: `${rnd(i + 5) * 2}s` }} />
          </g>
        );
      })}
    </>
  );
}

function SceneHeadlights() {
  const inBeam = (x, y) => x > 64 && y > 68 - (x - 62) * 0.21 && y < 68 + (x - 62) * 0.27;
  return (
    <svg className="t55-svg" viewBox="0 0 200 120" role="img" aria-label="Car headlights shining through fog">
      <defs>
        <linearGradient id="t55-gh" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fde68a" stopOpacity=".8" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="200" height="120" fill="rgba(200,215,230,.12)" />
      <ellipse className="t55-mist" cx="110" cy="86" rx="70" ry="9" fill="rgba(230,240,247,.14)" />
      <rect y="100" width="200" height="20" fill="#1e293b" />
      <polygon className="t55-pulse" points="62,68 197,40 197,104" fill="url(#t55-gh)" />
      <g className="t55-car">
        <path d="M18 70 L26 56 H48 L56 70 Z" fill="#ef4444" />
        <rect x="8" y="70" width="56" height="18" rx="5" fill="#ef4444" />
        <path d="M29 59 H46 L50 69 H25 Z" fill="#bae6fd" opacity=".75" />
        <circle cx="22" cy="90" r="6" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
        <circle cx="50" cy="90" r="6" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
        <circle className="t55-pulse" cx="63" cy="76" r="3.6" fill="#fff7c2" />
      </g>
      <Specks id={1} n={42} box={[4, 195, 10, 98]} r={1.8} base="#e6f0f7" inBeam={inBeam} />
    </svg>
  );
}

function SceneFloodlights() {
  const inBeam = (x, y) =>
    y > 28 && y < 94 && (
      (x > 45 + (y - 26) * 0.714 && x < 45 + (y - 26) * 1.714) ||
      (x > 175 - (y - 26) * 2 && x < 175 - (y - 26))
    );
  return (
    <svg className="t55-svg" viewBox="0 0 200 120" role="img" aria-label="Stadium floodlights shining through dusty air">
      <defs>
        <linearGradient id="t55-gf" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fde68a" stopOpacity=".7" />
          <stop offset="1" stopColor="#fde68a" stopOpacity=".05" />
        </linearGradient>
      </defs>
      <rect width="200" height="120" fill="rgba(15,23,42,.45)" />
      <polygon className="t55-pulse" points="45,26 95,96 165,96" fill="url(#t55-gf)" />
      <polygon className="t55-pulse" points="175,26 35,96 105,96" fill="url(#t55-gf)" style={{ animationDelay: "-1.2s" }} />
      <rect y="92" width="200" height="28" fill="#14532d" />
      <rect x="0" y="92" width="200" height="3" fill="#166534" />
      {[45, 175].map((x) => (
        <g key={x}>
          <line x1={x} y1="26" x2={x} y2="92" stroke="#94a3b8" strokeWidth="3" />
          <rect x={x - 14} y="14" width="28" height="12" rx="2" fill="#cbd5e1" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} className="t55-pulse" cx={x - 10 + i * 5} cy="20" r="1.8" fill="#fff7c2" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </g>
      ))}
      <Specks id={2} n={44} box={[5, 195, 15, 92]} r={1.7} base="#cbd5e1" inBeam={inBeam} />
    </svg>
  );
}

function SceneRoom() {
  const inBeam = (x, y) => x > 20 && y < 103 && y > 14 + (x - 18) * 0.7 && y < 26 + (x - 18) * 0.7;
  return (
    <svg className="t55-svg" viewBox="0 0 200 120" role="img" aria-label="Sunbeam entering a dark room through a small hole">
      <defs>
        <linearGradient id="t55-gr" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fde68a" stopOpacity=".5" />
          <stop offset="1" stopColor="#fde68a" stopOpacity=".2" />
        </linearGradient>
      </defs>
      <rect width="200" height="120" fill="#0b1220" />
      <circle className="t55-pulse" cx="4" cy="12" r="12" fill="#fde68a" opacity=".85" />
      <polygon className="t55-pulse" points="18,14 18,26 129,104 147,104" fill="url(#t55-gr)" />
      <rect x="104" y="104" width="68" height="16" fill="#1e293b" />
      <rect y="104" width="104" height="16" fill="#1e293b" />
      <ellipse className="t55-pulse" cx="138" cy="105" rx="13" ry="3" fill="rgba(253,230,138,.75)" />
      <rect x="10" y="0" width="8" height="14" fill="#475569" />
      <rect x="10" y="26" width="8" height="94" fill="#475569" />
      <Specks id={3} n={44} box={[22, 192, 8, 102]} r={1.5} base="#94a3b8" inBeam={inBeam} />
    </svg>
  );
}

function SceneMist() {
  const inBeam = (x, y) =>
    y > 24 && y < 104 && (
      (x > 160 - (y - 22) * 1.4286 && x < 170 - (y - 22) * 1.1905) ||
      (x > 168 - (y - 24) * 0.829 && x < 178 - (y - 24) * 0.585)
    );
  return (
    <svg className="t55-svg" viewBox="0 0 200 120" role="img" aria-label="Sunlight shining through mist between trees">
      <defs>
        <linearGradient id="t55-gm" x1="1" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fde68a" stopOpacity=".75" />
          <stop offset="1" stopColor="#fde68a" stopOpacity=".1" />
        </linearGradient>
      </defs>
      <rect width="200" height="120" fill="rgba(186,215,235,.16)" />
      <circle className="t55-pulse" cx="168" cy="16" r="15" fill="#fde68a" opacity=".3" />
      <circle cx="168" cy="16" r="9" fill="#fde68a" />
      <polygon className="t55-pulse" points="160,22 170,22 70,106 40,106" fill="url(#t55-gm)" />
      <polygon className="t55-pulse" points="168,24 178,24 130,106 100,106" fill="url(#t55-gm)" style={{ animationDelay: "-1.4s" }} />
      <ellipse className="t55-mist" cx="70" cy="90" rx="60" ry="8" fill="rgba(230,240,247,.16)" />
      <ellipse className="t55-mist" cx="140" cy="80" rx="50" ry="7" fill="rgba(230,240,247,.12)" style={{ animationDelay: "-3s" }} />
      <rect y="104" width="200" height="16" fill="#14532d" />
      {[[32, 70], [64, 60], [162, 72], [188, 78]].map(([x, top], i) => (
        <polygon key={i} points={`${x - 13},106 ${x},${top} ${x + 13},106`} fill="#166534" />
      ))}
      <Specks id={4} n={44} box={[4, 195, 10, 102]} r={1.7} base="#e6f0f7" inBeam={inBeam} />
    </svg>
  );
}
const EX = [
  { S: SceneHeadlights, t: "Headlights in fog", d: "Tiny water droplets in the air scatter the light, so the beams can be seen." },
  { S: SceneFloodlights, t: "Stadium floodlights", d: "Dust and smoke particles in the air scatter the light of the floodlights." },
  { S: SceneRoom, t: "Sunbeam in a dark room", d: "A thin beam entering through a small hole shows up because dust in the air scatters it." },
  { S: SceneMist, t: "Sunlight through mist", d: "Water droplets in the mist scatter the sunlight, so the rays look like beams." },
];
function Examples() {
  return (
    <section className="t55-section">
      <h2>Tyndall effect around us</h2>
      <p>Scattering of light happens when light passes through a colloid or a suspension, but not through a true solution.</p>
      <div className="t55-trio four">
        {EX.map((x, k) => (
          <figure key={x.t} className="t55-card" style={{ "--i": k }}>
            <div className="t55-tank"><x.S /></div>
            <figcaption><b>{x.t}</b><small>{x.d}</small></figcaption>
          </figure>
        ))}
      </div>
      <div className="t55-callout">
        <b>Parts of a colloid</b>
        A colloid has two parts. The <span className="t55-term">dispersed phase</span> is the tiny particles that are spread out. The <span className="t55-term">dispersion medium</span> is the substance they are spread in. In milk, tiny fat droplets (dispersed phase) are spread in water (dispersion medium).
      </div>
    </section>
  );
}

/* ---------- slide 4 · Table 5.1 ---------- */
const COLS = ["Solution", "Suspension", "Colloid"];
const ROWS = [
  ["Nature", ["Homogeneous", "Heterogeneous", "Heterogeneous (looks uniform)"]],
  ["Particle size", ["Smaller than 1 nm", "Larger than 1000 nm", "1 to 1000 nm"]],
  ["Visibility", ["Particles cannot be seen", "Particles can be seen", "Particles cannot be seen with the naked eye"]],
  ["Separation by filtration", ["Cannot be separated", "Can be separated", "Cannot be separated"]],
  ["Settling", ["Do not settle", "Settle on standing", "Do not settle"]],
  ["Tyndall effect", ["Not shown", "Shown", "Shown"]],
];
function Table() {
  const [sel, setSel] = useState(null);
  return (
    <section className="t55-section">
      <h2>Table 5.1: Solution, suspension and colloid</h2>
      <p>Tap a column name to highlight one type of mixture.</p>
      <div className="t55-tablewrap">
        <table className="t55-table">
          <thead>
            <tr>
              <th>Property</th>
              {COLS.map((c, k) => (
                <th key={c}><button className={`t55-chip ${sel === k ? "is-on" : ""}`} aria-pressed={sel === k} onClick={() => setSel(sel === k ? null : k)}>{c}</button></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([p, v], r) => (
              <tr key={p} style={{ "--i": r }}>
                <th scope="row">{p}</th>
                {v.map((x, c) => <td key={c} className={sel === c ? "hl" : sel !== null ? "dim" : ""}>{x}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="t55-callout good">
        <b>Clouds</b>
        Clouds are tiny water droplets or ice crystals floating in air. The particles are small enough to stay spread out and large enough to scatter light, so clouds behave like a colloid.
      </div>
    </section>
  );
}

/* ---------- shell ---------- */
const SL = [
  { tag: "5.5", title: "5.5 Tyndall Effect", sub: "Does a beam of light show up inside a mixture?", C: Torch },
  { tag: "5.5", title: "Why light scatters", sub: "Particle size decides what we see", C: Size },
  { tag: "5.5", title: "Tyndall effect in daily life", sub: "Fog, floodlights and sunbeams", C: Examples },
  { tag: "5.5", title: "Comparing the three mixtures", sub: "Activity 5.9: Table 5.1", C: Table },
];

export default function Topic55() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (n) => { if (n < 0 || n >= SL.length) return; setDir(n > i ? 1 : -1); setI(n); };
  const S = SL[i], C = S.C;
  return (
    <div className="t55-page">
      <header className="t55-hero">
        <span className="t55-tag">{S.tag}</span>
        <h1>{S.title}</h1>
        <p>{S.sub}</p>
      </header>
      <nav className="t55-bars" aria-label="Slides">
        {SL.map((s, k) => <button key={k} className={`t55-bar ${k === i ? "now" : ""}`} aria-label={`Slide ${k + 1}: ${s.title}`} aria-current={k === i ? "step" : undefined} onClick={() => go(k)} />)}
      </nav>
      <main className="t55-slide" key={i} style={{ "--dir": dir }}><C /></main>
      <footer className="t55-footer">
        <button className="t55-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
        <span className="t55-hint">{i + 1} / {SL.length}</span>
        <button className="t55-btn" disabled={i === SL.length - 1} onClick={() => go(i + 1)}>Next</button>
      </footer>
    </div>
  );
}