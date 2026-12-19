import { useState } from "react";
import "./8.3 Atoms.css";

const RED = "#ef4444";
const BLUE = "#38bdf8";
const GREY = "#94a3b8";
const AMBER = "#f59e0b";
const NAMES = ["", "Hydrogen", "Helium", "Lithium", "Beryllium", "Boron", "Carbon", "Nitrogen", "Oxygen"];

/* ---------- shared drawing pieces ---------- */

function Head({ tag, title }) {
  if (tag === "8.3") return null;   
  return <h2>{title}</h2>;
}
// hexagonal packing so protons and neutrons touch but never overlap
function spots(count, d) {
  const pts = [];
  for (let q = -4; q <= 4; q++)
    for (let r = -4; r <= 4; r++) pts.push([d * (q + r / 2), d * r * 0.866]);
  pts.sort((a, b) => {
    const da = Math.round((a[0] ** 2 + a[1] ** 2) * 10);
    const db = Math.round((b[0] ** 2 + b[1] ** 2) * 10);
    return da - db || Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]);
  });
  const use = pts.slice(0, count);
  const mx = use.reduce((t, q) => t + q[0], 0) / (count || 1);
  const my = use.reduce((t, q) => t + q[1], 0) / (count || 1);
  return use.map(([x, y]) => [x - mx, y - my]);
}

function Nucleus({ cx, cy, p, n, s = 6, label = true, enter = "pop" }) {
  const list = [];
  let ip = 0;
  let inn = 0;
  while (ip < p || inn < n) {
    if (ip < p) list.push(["p", ip++]);
    if (inn < n) list.push(["n", inn++]);
  }
  const pos = spots(list.length, s * 2 + 1);
  return list.map(([t, i], k) => (
    <g key={t + i} className="p83-spot" style={{ transform: `translate(${cx + pos[k][0]}px, ${cy + pos[k][1]}px)` }}>
      <g className={t === "n" && enter === "fly" ? "p83-fly" : "p83-pop"}>
        <circle r={s} fill={t === "p" ? RED : GREY} stroke="#0f1f30" strokeWidth="1" />
        {t === "p" && label && <text y={s * 0.45} className="p83-sm">+</text>}
      </g>
    </g>
  ));
}

// all electrons of one ring sit inside ONE rotating group, so they stay evenly spaced
function Electrons({ cx, cy, r, count, t = 6 }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeOpacity=".2" strokeDasharray="3 4" />
      <g className="p83-orbit" style={{ transformOrigin: `${cx}px ${cy}px`, "--t": `${t}s` }}>
        {Array.from({ length: count }, (_, i) => {
          const a = (i / count) * 2 * Math.PI;
          return (
            <circle
              key={i}
              className="p83-pop"
              cx={cx + r * Math.cos(a)}
              cy={cy + r * Math.sin(a)}
              r="4.5"
              fill={BLUE}
              stroke="#0f1f30"
            />
          );
        })}
      </g>
    </>
  );
}

/* ---------- slide 1: the mass puzzle ---------- */

const GAS = {
  H: { name: "Hydrogen", p: 1, n: 0 },
  He: { name: "Helium", p: 2, n: 2 },
};

function Puzzle() {
  const [k, setK] = useState("H");
  const [step, setStep] = useState(0);
  const d = GAS[k];
  const A = d.p + d.n;
  const miss = A - d.p;
  const BH = 15;
  const top = (i) => 175 - (i + 1) * (BH + 3);

  const pick = (key) => {
    setK(key);
    setStep(0);
  };
  const labels = ["Weigh the atom", "Compare with the protons", miss > 0 ? "Look inside the nucleus" : "Try helium", "Start again"];
  const next = () => {
    if (step === 2 && miss === 0) pick("He");
    else if (step === 3) setStep(0);
    else setStep(step + 1);
  };

  return (
    <>
      <Head tag="8.3" title="What components contribute to the mass of an atom?" />
      <p>
        Rutherford showed that almost all of an atom's mass sits in its tiny nucleus, so the electrons outside barely
        count. Let's test that idea on two atoms.
      </p>
      <div className="p83-lab">
        <div className="p83-row">
          {Object.keys(GAS).map((key) => (
            <button key={key} className={"p83-chip" + (k === key ? " on" : "")} onClick={() => pick(key)}>
              {GAS[key].name}
            </button>
          ))}
        </div>

        <svg className="p83-scene" viewBox="0 0 400 210" role="img" aria-label="Atom beside two stacks of mass blocks">
          <Electrons cx={90} cy={100} r={56} count={d.p} t={5} />
          <Nucleus cx={90} cy={100} p={d.p} n={step >= 3 ? d.n : 0} s={9} enter="fly" />
          <text x="90" y="192">{d.name}</text>

          <text x="285" y="30" className="p83-sm">Nucleus charge: +{d.p}</text>
          {step === 2 && miss > 0 && (
            <>
              <text x="285" y="56" className="p83-sm" style={{ fill: AMBER }}>Mass jumps by {miss} u,</text>
              <text x="285" y="69" className="p83-sm" style={{ fill: AMBER }}>but the charge stays +{d.p}</text>
            </>
          )}
          {step >= 3 && miss > 0 && (
            <>
              <text x="285" y="56" className="p83-sm p83-pop" style={{ fill: "#34d399" }}>{miss} neutral neutrons</text>
              <text x="285" y="69" className="p83-sm p83-pop" style={{ fill: "#34d399" }}>fill the gap</text>
            </>
          )}
          {step === 2 && miss === 0 && (
            <text x="285" y="60" className="p83-sm" style={{ fill: "#34d399" }}>Protons explain all the mass</text>
          )}

          {step >= 1 && (
            <>
              {Array.from({ length: d.p }, (_, i) => (
                <g key={"a" + i} className="p83-drop" style={{ animationDelay: `${i * 0.2}s` }}>
                  <rect x="225" y={top(i)} width="36" height={BH} rx="3" fill={RED} />
                </g>
              ))}
              {Array.from({ length: A }, (_, i) => {
                const extra = i >= d.p;
                const flagged = extra && step === 2;
                const solved = extra && step >= 3;
                return (
                  <g key={"b" + i} className="p83-drop" style={{ animationDelay: `${0.3 + i * 0.2}s` }}>
                    <rect
                      className={flagged ? "p83-blink" : ""}
                      x="300"
                      y={top(i)}
                      width="36"
                      height={BH}
                      rx="3"
                      fill={flagged ? "none" : solved ? "#64748b" : GREY}
                      stroke={flagged ? AMBER : "none"}
                      strokeWidth="2"
                      strokeDasharray="5 3"
                    />
                    {flagged && <text x="318" y={top(i) + 12} className="p83-sm" style={{ fill: AMBER }}>?</text>}
                    {solved && <text x="318" y={top(i) + 12} className="p83-sm">n</text>}
                  </g>
                );
              })}
              <text x="243" y="190" className="p83-sm">Protons only</text>
              <text x="243" y="202" className="p83-sm">{d.p} u</text>
              <text x="318" y="190" className="p83-sm">Real atom</text>
              <text x="318" y="202" className="p83-sm">{A} u</text>
            </>
          )}
        </svg>

        <div className="p83-row">
          <button className="p83-btn" onClick={next}>{labels[step]}</button>
        </div>

        <div className="p83-box">
          {step === 0 && "Pick an atom, then tap Weigh the atom."}
          {step === 1 && "Red blocks show the mass the protons can explain. Grey blocks show the real mass of the atom. Compare their heights."}
          {step === 2 && miss === 0 && "One proton explains all of hydrogen's 1 u, so there is no puzzle here. Try helium."}
          {step === 2 && miss > 0 && `${d.name} weighs ${A} u, but its ${d.p} protons explain only ${d.p} u. The extra ${miss} u carries no charge, so the nucleus must hold something neutral.`}
          {step === 3 && "Neutral particles were hiding in the nucleus. They add mass but no charge. We call them neutrons."}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 2: Chadwick's discovery ---------- */

const RAYS = {
  p: { label: "Proton beam", col: RED, end: 175 },
  e: { label: "Electron beam", col: BLUE, end: 35 },
  n: { label: "Mystery ray", col: AMBER, end: 105 },
};

function Chadwick() {
  const [ray, setRay] = useState("n");
  const [field, setField] = useState(false);
  const [last, setLast] = useState(null);
  const [shot, setShot] = useState(0);
  const [done, setDone] = useState({});

  const r = RAYS[ray];
  const count = Object.keys(done).length;
  const dd = last && last.field ? RAYS[last.ray].end - 105 : 0;
  const endY = 105 + dd;
  const path = `M72 105 L125 105 Q200 105 275 ${105 + dd * 0.528} L342 ${endY}`;
  const col = last ? RAYS[last.ray].col : r.col;

  const fire = () => {
    setLast({ ray, field });
    setShot((s) => s + 1);
    if (field) setDone((o) => ({ ...o, [ray]: true }));
  };

  let msg = "Choose a beam, switch the electric field on, then fire.";
  if (last) {
    if (!last.field) msg = "With the field off every beam goes straight. Switch the field on and fire again.";
    else if (last.ray === "p") msg = "The proton beam bent toward the negative plate, so protons carry a positive charge.";
    else if (last.ray === "e") msg = "The electron beam bent toward the positive plate, so electrons carry a negative charge.";
    else msg = "The mystery ray went straight even with the field on, so it has no charge.";
  }

  return (
    <>
      <Head tag="8.3.1" title="Discovery of the neutron" />
      <p>
        In 1932 James Chadwick, a student of Rutherford, found the missing particle. Send beams between two charged
        plates and watch which way they bend.
      </p>
      <div className="p83-lab">
        <div className="p83-row">
          {Object.keys(RAYS).map((key) => (
            <button
              key={key}
              className={"p83-chip" + (ray === key ? " on" : "")}
              onClick={() => { setRay(key); setLast(null); }}
            >
              {RAYS[key].label}
            </button>
          ))}
        </div>

        <svg className="p83-scene" viewBox="0 0 400 210" role="img" aria-label="Beam passing between two charged plates">
          <line x1="72" y1="105" x2="342" y2="105" stroke="#fff" strokeOpacity=".12" strokeDasharray="2 5" />

          <rect x="28" y="85" width="44" height="40" rx="6" fill="#475569" />
          <text x="50" y="109" className="p83-sm">Source</text>

          <g className="p83-plate" opacity={field ? 1 : 0.25}>
            <rect x="125" y="58" width="150" height="9" rx="3" fill={RED} />
            <rect x="125" y="143" width="150" height="9" rx="3" fill={BLUE} />
            <text x="108" y="68" style={{ fontSize: 18 }}>+</text>
            <text x="108" y="158" style={{ fontSize: 18 }}>{"\u2212"}</text>
          </g>
          {field &&
            [150, 175, 200, 225, 250].map((x) => (
              <line key={x} x1={x} y1="70" x2={x} y2="140" className="p83-fieldline" />
            ))}

          <rect x="342" y="15" width="6" height="180" rx="3" fill="#fff" fillOpacity=".6" />
          <text x="372" y="109" className="p83-sm">Screen</text>

          {last && (
            <g key={shot}>
              <path d={path} fill="none" stroke={col} strokeOpacity=".3" strokeWidth="2" strokeDasharray="2 4" />
              {[0, 1, 2, 3, 4].map((i) => (
                <circle
                  key={"s" + i}
                  r="5"
                  fill={col}
                  className="p83-shoot"
                  style={{ offsetPath: `path("${path}")`, animationDelay: `${i * 0.3}s` }}
                />
              ))}
              {[0, 1, 2, 3, 4].map((i) => (
                <circle
                  key={"h" + i}
                  cx="342"
                  cy={endY + (i - 2) * 6}
                  r="4"
                  fill={col}
                  className="p83-pop"
                  style={{ animationDelay: `${1.5 + i * 0.3}s` }}
                />
              ))}
            </g>
          )}
        </svg>

        <div className="p83-row">
          <button className={"p83-chip" + (field ? " on" : "")} onClick={() => { setField((f) => !f); setLast(null); }}>
            Electric field: {field ? "ON" : "OFF"}
          </button>
          <button className="p83-btn" onClick={fire}>Fire the {r.label.toLowerCase()}</button>
        </div>

        <div className="p83-box">
          {msg}
          <br />
          Beams tested with the field on: {count} / 3
        </div>

        {count === 3 && (
          <div className="p83-def">
            Protons bent one way, electrons bent the other, and the mystery ray did not bend at all. It is made of
            neutral particles, which Chadwick named <b>neutrons</b>, written n.
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 3: build an atom (Table 8.1) ---------- */

const PARTS = [
  { k: "e", name: "Electron", sym: "e\u207b", chg: "\u22121", col: BLUE },
  { k: "p", name: "Proton", sym: "p\u207a", chg: "+1", col: RED },
  { k: "n", name: "Neutron", sym: "n\u2070", chg: "0", col: GREY },
];
const SYMS = ["?", "H", "He", "Li", "Be", "B", "C", "N", "O"];
const PRESETS = { H: [1, 0], He: [2, 2], Li: [3, 4], C: [6, 6], O: [8, 8] };

function Builder() {
  const [c, setC] = useState({ e: 1, p: 1, n: 0 });
  const change = (k, dv) => setC((o) => ({ ...o, [k]: Math.max(0, Math.min(8, o[k] + dv)) }));
  const load = (key) => {
    const [z, nn] = PRESETS[key];
    setC({ e: z, p: z, n: nn });
  };

  const inner = Math.min(c.e, 2);
  const outer = Math.max(0, c.e - 2);
  const charge = c.p - c.e;
  const A = c.p + c.n;
  let status = "Add protons to make an element.";
  if (c.p > 0) {
    if (charge === 0) status = `A neutral atom of ${NAMES[c.p]}`;
    else if (charge > 0) status = `A positive ion of ${NAMES[c.p]} (+${charge})`;
    else status = `A negative ion of ${NAMES[c.p]} (${"\u2212"}${-charge})`;
  }

  return (
    <>
      <Head tag="Table 8.1" title="Symbols and relative charges of subatomic particles" />
      <p>Load an atom or use the plus and minus buttons in the table to build your own, then watch its charge and mass.</p>
      <div className="p83-lab">
        <div className="p83-row">
          {Object.keys(PRESETS).map((key) => {
            const [z, nn] = PRESETS[key];
            const on = c.p === z && c.e === z && c.n === nn;
            return (
              <button key={key} className={"p83-chip" + (on ? " on" : "")} onClick={() => load(key)}>{key}</button>
            );
          })}
        </div>

        <svg className="p83-scene" viewBox="0 0 400 210" role="img" aria-label="Atom you are building">
          <rect x="18" y="45" width="100" height="120" rx="10" fill="#fff" fillOpacity=".08" stroke="#fff" strokeOpacity=".4" />
          <text x="30" y="66" className="p83-sm p83-l">A = {A}</text>
          <text x="30" y="156" className="p83-sm p83-l">Z = {c.p}</text>
          {charge !== 0 && (
            <text x="106" y="66" className="p83-sm" style={{ textAnchor: "end", fill: charge > 0 ? "#fca5a5" : BLUE }}>
              {Math.abs(charge)}{charge > 0 ? "+" : "\u2212"}
            </text>
          )}
          <text x="68" y="118" style={{ fontSize: 34 }}>{SYMS[c.p]}</text>

          <Electrons cx={245} cy={105} r={52} count={inner} t={4} />
          {outer > 0 && <Electrons cx={245} cy={105} r={86} count={outer} t={8} />}
          <Nucleus cx={245} cy={105} p={c.p} n={c.n} s={6} label={false} />
        </svg>

        <table>
          <thead>
            <tr>
              <th>S.No.</th>
              <th>Subatomic particle</th>
              <th>Symbol</th>
              <th>Relative charge</th>
              <th>How many?</th>
            </tr>
          </thead>
          <tbody>
            {PARTS.map((p, i) => (
              <tr key={p.k}>
                <td>{i + 1}</td>
                <td><span className="p83-dot" style={{ background: p.col }} />{p.name}</td>
                <td>{p.sym}</td>
                <td>{p.chg}</td>
                <td>
                  <span className="p83-count">
                    <button className="p83-step" onClick={() => change(p.k, -1)} disabled={c[p.k] === 0} aria-label={`Remove ${p.name}`}>{"\u2212"}</button>
                    <output>{c[p.k]}</output>
                    <button className="p83-step" onClick={() => change(p.k, 1)} disabled={c[p.k] === 8} aria-label={`Add ${p.name}`}>+</button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="p83-box">
          <b>{status}</b>
          Net charge = {c.p} {"\u2212"} {c.e} = {charge > 0 ? "+" : charge < 0 ? "\u2212" : ""}{Math.abs(charge)}
          <br />
          Mass number A = {c.p} + {c.n} = {A} (electrons add almost nothing)
        </div>
        <div className="p83-row">
          <button className="p83-btn" onClick={() => setC({ e: 1, p: 1, n: 0 })}>Reset to hydrogen</button>
        </div>
      </div>
    </>
  );
}

/* ---------- slide 4: weigh nucleus against electrons ---------- */

const WEIGH = {
  H: { name: "Hydrogen", p: 1, n: 0, z: 1 },
  He: { name: "Helium", p: 2, n: 2, z: 2 },
  C: { name: "Carbon", p: 6, n: 6, z: 6 },
};

function Weigh() {
  const [k, setK] = useState("C");
  const [left, setLeft] = useState(false);
  const [right, setRight] = useState(false);
  const d = WEIGH[k];
  const A = d.p + d.n;
  const emass = d.z / 1836;
  const share = ((A / (A + emass)) * 100).toFixed(2);

  const deg = left ? -14 : right ? 2 : 0;
  const dy = Math.sin((deg * Math.PI) / 180) * 110;

  const pick = (key) => {
    setK(key);
    setLeft(false);
    setRight(false);
  };

  return (
    <>
      <Head tag="Mass check" title="Nucleus versus electrons" />
      <p>An electron is about 1836 times lighter than a proton. Put both parts of an atom on the scale and see which one wins.</p>
      <div className="p83-lab">
        <div className="p83-row">
          {Object.keys(WEIGH).map((key) => (
            <button key={key} className={"p83-chip" + (k === key ? " on" : "")} onClick={() => pick(key)}>
              {WEIGH[key].name}
            </button>
          ))}
        </div>

        <svg className="p83-scene" viewBox="0 0 400 210" role="img" aria-label="Balance with nucleus and electrons">
          <line x1="200" y1="65" x2="200" y2="190" stroke="#cbd5e1" strokeWidth="5" />
          <rect x="150" y="190" width="100" height="8" rx="3" fill="#cbd5e1" />

          <g className="p83-tilt" style={{ transform: `rotate(${deg}deg)`, transformOrigin: "200px 60px" }}>
            <line x1="90" y1="60" x2="310" y2="60" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
          </g>
          <circle cx="200" cy="60" r="6" fill="#e2e8f0" />

          <g className="p83-pan" style={{ transform: `translateY(${-dy}px)` }}>
            <line x1="90" y1="60" x2="55" y2="115" stroke="#cbd5e1" />
            <line x1="90" y1="60" x2="125" y2="115" stroke="#cbd5e1" />
            <rect x="50" y="115" width="80" height="6" rx="3" fill="#cbd5e1" />
            {left && <Nucleus cx={90} cy={94} p={d.p} n={d.n} s={3} label={false} />}
            <text x="90" y="142" className="p83-sm">Nucleus</text>
            <text x="90" y="156" className="p83-sm">{left ? `${A} u` : "empty"}</text>
          </g>

          <g className="p83-pan" style={{ transform: `translateY(${dy}px)` }}>
            <line x1="310" y1="60" x2="275" y2="115" stroke="#cbd5e1" />
            <line x1="310" y1="60" x2="345" y2="115" stroke="#cbd5e1" />
            <rect x="270" y="115" width="80" height="6" rx="3" fill="#cbd5e1" />
            {right &&
              Array.from({ length: d.z }, (_, i) => (
                <circle key={i} className="p83-pop" cx={310 + (i - (d.z - 1) / 2) * 9} cy="110" r="3" fill={BLUE} />
              ))}
            <text x="310" y="142" className="p83-sm">Electrons</text>
            <text x="310" y="156" className="p83-sm">{right ? `${emass.toFixed(4)} u` : "empty"}</text>
          </g>
        </svg>

        <div className="p83-row">
          <button className="p83-btn" onClick={() => setLeft((v) => !v)}>
            {left ? "Take the nucleus off" : "Put the nucleus on the left pan"}
          </button>
          <button className="p83-btn" onClick={() => setRight((v) => !v)}>
            {right ? "Take the electrons off" : "Put the electrons on the right pan"}
          </button>
        </div>

        <div className="p83-box">
          {left && right
            ? `The nucleus of ${d.name.toLowerCase()} (${A} u) outweighs its ${d.z} electron${d.z > 1 ? "s" : ""} (about ${emass.toFixed(4)} u) so completely that the scale barely notices the electrons. The nucleus holds ${share}% of the atom's mass.`
            : "Load both pans to compare. The scale shows the heavier side sinking."}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 5: quiz ---------- */

const QS = [
  {
    q: "Helium has 2 protons but is about 4 times heavier than hydrogen. What explains the extra mass?",
    o: ["Extra electrons", "Neutral neutrons in the nucleus", "Heavier protons"],
    a: 1,
    why: "Neutrons add mass without adding charge, which fits helium's mass and charge.",
  },
  {
    q: "Who discovered the neutron, and when?",
    o: ["Rutherford, 1911", "Thomson, 1897", "Chadwick, 1932"],
    a: 2,
    why: "James Chadwick, a student of Rutherford, found the neutron in 1932.",
  },
  {
    q: "Which particle has no charge and a mass about equal to a proton?",
    o: ["Neutron", "Electron", "Alpha particle"],
    a: 0,
    why: "The neutron carries no charge and weighs nearly the same as a proton.",
  },
  {
    q: "Where is almost all the mass of an atom?",
    o: ["In the electron shells", "In the nucleus", "Spread evenly through the atom"],
    a: 1,
    why: "Protons and neutrons are packed in the nucleus, and electrons are far lighter.",
  },
];

function Quiz() {
  const [pick, setPick] = useState(Array(QS.length).fill(null));
  const score = pick.filter((p, i) => p === QS[i].a).length;
  const answered = pick.filter((p) => p !== null).length;

  return (
    <>
      <Head tag="Quiz" title="Check what you learned" />
      <div className="p83-lab">
        <div className="p83-score">Score: {score} / {QS.length}</div>
        {QS.map((x, i) => (
          <div className="p83-q" key={i}>
            <div className="p83-qt">
              <span className="p83-num">{i + 1}</span>
              <b>{x.q}</b>
            </div>
            <div className="p83-opts">
              {x.o.map((t, j) => {
                const chosen = pick[i] !== null;
                const cls = chosen ? (j === x.a ? " ok" : pick[i] === j ? " bad" : "") : "";
                return (
                  <button
                    key={j}
                    className={"p83-opt" + cls}
                    disabled={chosen}
                    onClick={() => setPick((o) => o.map((v, n) => (n === i ? j : v)))}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            {pick[i] !== null && <p className="p83-why">{x.why}</p>}
          </div>
        ))}
        {answered === QS.length && (
          <div className="p83-def">
            {score === QS.length
              ? "Perfect! The nucleus holds the mass, and neutrons are the neutral part of it."
              : "Good effort. Revisit the slides you missed and try again."}
          </div>
        )}
        <div className="p83-row">
          <button className="p83-btn" onClick={() => setPick(Array(QS.length).fill(null))}>Try again</button>
        </div>
      </div>
    </>
  );
}

/* ---------- main ---------- */

const SLIDES = [
  ["The mass puzzle", Puzzle],
  ["Chadwick and the neutron", Chadwick],
  ["Table 8.1", Builder],
  ["Mass check", Weigh],
  ["Quiz", Quiz],
];

export default function Atoms83() {
  const [i, setI] = useState(0);
  const [title, Cur] = SLIDES[i];

  return (
    <div className="p83-page">
      <header className="p83-hero">
        <h1>8.3 What Components Contribute to the Mass of an Atom?</h1>
        <p>{title}</p>
      </header>
      <div className="p83-bars">
        {SLIDES.map(([t], j) => (
          <button key={t} className={j === i ? "on" : ""} onClick={() => setI(j)} aria-label={t} />
        ))}
      </div>

      <Cur key={i} />

      <div className="p83-foot">
        <button className="p83-btn" onClick={() => setI(i - 1)} disabled={i === 0}>Previous</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="p83-btn" onClick={() => setI(i + 1)} disabled={i === SLIDES.length - 1}>Next</button>
      </div>
    </div>
  );
}