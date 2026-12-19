import { useState } from "react";
import "./8.6 Atoms.css";

const RED = "#ef4444";
const BLUE = "#38bdf8";
const GREY = "#94a3b8";
const AMBER = "#f59e0b";
const GREEN = "#34d399";
// [symbol, name, usual number of neutrons]
const EL = [null, ["H", "Hydrogen", 0], ["He", "Helium", 2], ["Li", "Lithium", 4], ["Be", "Beryllium", 5], ["B", "Boron", 6], ["C", "Carbon", 6], ["N", "Nitrogen", 7], ["O", "Oxygen", 8], ["F", "Fluorine", 10], ["Ne", "Neon", 10]];

function Head({ title }) {
  return <h2>{title}</h2>;
}

// hexagonal packing: particles touch but never overlap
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

// nums: "p" numbers the protons, "all" numbers every nucleon
// marks + onTap make particles tappable, hi ("p", "n" or "all") dims the rest
function Nucleus({ cx, cy, p, n, s = 6, label = true, nums, marks, onTap, hi }) {
  const list = [];
  let ip = 0;
  let inn = 0;
  while (ip < p || inn < n) {
    if (ip < p) list.push(["p", ip++]);
    if (inn < n) list.push(["n", inn++]);
  }
  const pos = spots(list.length, s * 2 + 1);
  return list.map(([t, i], k) => {
    const id = t + i;
    const on = !hi || hi === "all" || hi === t;
    const marked = marks && marks[id];
    const num = nums === "p" ? (t === "p" ? i + 1 : 0) : nums === "all" ? k + 1 : 0;
    const tap = onTap
      ? {
          role: "button",
          tabIndex: 0,
          "aria-label": (t === "p" ? "Proton " : "Neutron ") + (i + 1),
          onClick: () => onTap(id),
          onKeyDown: (ev) => {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              onTap(id);
            }
          },
        }
      : {};
    return (
      <g key={id} className="p86-spot" style={{ transform: `translate(${cx + pos[k][0]}px, ${cy + pos[k][1]}px)`, opacity: on ? 1 : 0.25 }}>
        <g className="p86-pop" style={{ cursor: onTap ? "pointer" : "default" }} {...tap}>
          <circle r={s} fill={t === "p" ? RED : GREY} stroke={marked ? GREEN : "#0f1f30"} strokeWidth={marked ? 3 : 1} />
          {num ? (
            <text y={s * 0.38} className="p86-pop" style={{ fontSize: s * 1.1, animationDelay: `${k * 0.15}s` }}>{num}</text>
          ) : (
            t === "p" && label && <text y={s * 0.45} className="p86-sm">+</text>
          )}
        </g>
      </g>
    );
  });
}

// every electron of a ring sits inside ONE rotating group, so spacing stays even
function Electrons({ cx, cy, r, count, t = 6, nums = false, base = 0 }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeOpacity=".2" strokeDasharray="3 4" />
      <g className={nums ? "" : "p86-orbit"} style={{ transformOrigin: `${cx}px ${cy}px`, "--t": `${t}s` }}>
        {Array.from({ length: count }, (_, i) => {
          const a = (i / count) * 2 * Math.PI - Math.PI / 2;
          const x = cx + r * Math.cos(a);
          const y = cy + r * Math.sin(a);
          return nums ? (
            <g key={i} className="p86-pop" style={{ animationDelay: `${(base + i) * 0.15}s` }}>
              <circle cx={x} cy={y} r="8" fill={BLUE} stroke="#0f1f30" />
              <text x={x} y={y + 3.5} style={{ fontSize: 10 }}>{base + i + 1}</text>
            </g>
          ) : (
            <circle key={i} className="p86-pop" cx={x} cy={y} r="4.5" fill={BLUE} stroke="#0f1f30" />
          );
        })}
      </g>
    </>
  );
}

// dots laid out in up to two rows on a pan
function dots(count, cx, y0) {
  return Array.from({ length: count }, (_, i) => {
    const row = i < 6 ? 0 : 1;
    const m = row === 0 ? Math.min(count, 6) : count - 6;
    const j = row === 0 ? i : i - 6;
    return [cx + (j - (m - 1) / 2) * 11, y0 - row * 10];
  });
}

function Quiz({ QS, done }) {
  const [pick, setPick] = useState(Array(QS.length).fill(null));
  const score = pick.filter((p, i) => p === QS[i].a).length;
  const answered = pick.filter((p) => p !== null).length;
  return (
    <>
      <Head tag="Quiz" title="Check what you learned" />
      <div className="p86-lab">
        <div className="p86-score">Score: {score} / {QS.length}</div>
        {QS.map((x, i) => (
          <div className="p86-q" key={i}>
            <div className="p86-qt">
              <span className="p86-num">{i + 1}</span>
              <b>{x.q}</b>
            </div>
            <div className="p86-opts">
              {x.o.map((t, j) => {
                const chosen = pick[i] !== null;
                const cls = chosen ? (j === x.a ? " ok" : pick[i] === j ? " bad" : "") : "";
                return (
                  <button
                    key={j}
                    className={"p86-opt" + cls}
                    disabled={chosen}
                    onClick={() => setPick((o) => o.map((v, n) => (n === i ? j : v)))}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            {pick[i] !== null && <p className="p86-why">{x.why}</p>}
          </div>
        ))}
        {answered === QS.length && (
          <div className="p86-def">{score === QS.length ? done : "Good effort. Revisit the slides you missed and try again."}</div>
        )}
        <div className="p86-row">
          <button className="p86-btn" onClick={() => setPick(Array(QS.length).fill(null))}>Try again</button>
        </div>
      </div>
    </>
  );
}


function Deck({ slides }) {
  const [i, setI] = useState(0);
  const Cur = slides[i];
  return (
    <div className="p86-page">
      <div className="p86-hero">
        <h1>8.6 Mass Number</h1>
        <p>Count the nucleons</p>
      </div>
      <div className="p86-bars">
        {slides.map((_, j) => (
          <button key={j} className={j === i ? "on" : ""} onClick={() => setI(j)} aria-label={`Go to slide ${j + 1}`} />
        ))}
      </div>
      <Cur key={i} />
      <div className="p86-foot">
        <button className="p86-btn" onClick={() => setI(i - 1)} disabled={i === 0}>Back</button>
        <span>{i + 1} / {slides.length}</span>
        <button className="p86-btn" onClick={() => setI(i + 1)} disabled={i === slides.length - 1}>Next</button>
      </div>
    </div>
  );
}

/* ---------- slide 1: count the nucleons (Table 8.3) ---------- */

const TAB = { H: [1, 0], He: [2, 2], Li: [3, 4] };

function Count() {
  const [k, setK] = useState("He");
  const [done, setDone] = useState(false);
  const [p, n] = TAB[k];
  const A = p + n;
  const name = EL[p][1];

  const pick = (key) => { setK(key); setDone(false); };

  return (
    <>
      <Head tag="8.6" title="Mass number" />
      <p>
        The protons and neutrons in the nucleus are called nucleons. Their total number is the mass number, A.
      </p>
      <div className="p86-lab">
        <div className="p86-row">
          {Object.keys(TAB).map((key) => (
            <button key={key} className={"p86-chip" + (k === key ? " on" : "")} onClick={() => pick(key)}>{EL[TAB[key][0]][1]}</button>
          ))}
        </div>

        <svg className="p86-scene" viewBox="0 0 400 210" role="img" aria-label={`Nucleus of ${name}`}>
          <Nucleus cx={110} cy={105} p={p} n={n} s={12} nums={done ? "all" : undefined} />
          <text x="110" y="195" className="p86-sm">Nucleus of {name.toLowerCase()}</text>

          <text x="305" y="55" style={{ fill: "#fca5a5" }}>protons = {p}</text>
          <text x="305" y="80" style={{ fill: "#cbd5e1" }}>+ neutrons = {n}</text>
          <line x1="235" y1="94" x2="375" y2="94" stroke="#fff" strokeOpacity=".5" />
          <text x="305" y="120" className="p86-sm">A = p + n</text>
          {done ? (
            <text x="305" y="160" className="p86-pop" style={{ fontSize: 34, fill: GREEN }}>A = {A}</text>
          ) : (
            <text x="305" y="160" style={{ fontSize: 34 }}>A = ?</text>
          )}
        </svg>

        <div className="p86-row">
          <button className="p86-btn" onClick={() => setDone(true)} disabled={done}>Count the nucleons</button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Element</th>
              <th>Protons (p⁺)</th>
              <th>Neutrons (n⁰)</th>
              <th>Mass number (A)</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(TAB).map((key) => {
              const [tp, tn] = TAB[key];
              const on = key === k;
              return (
                <tr key={key} className={on ? "hi" : ""}>
                  <td><button onClick={() => pick(key)}>{EL[tp][1]}</button></td>
                  <td>{tp}</td>
                  <td>{tn}</td>
                  <td>{on && !done ? "?" : tp + tn}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="p86-box">
          {done
            ? `${name}: ${p} proton${p > 1 ? "s" : ""} + ${n} neutron${n === 1 ? "" : "s"} = ${A} nucleon${A > 1 ? "s" : ""}, so its mass number is ${A}.`
            : "Tap Count the nucleons and watch each proton and neutron get a number."}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 2: why electrons are ignored ---------- */

function LightE() {
  const [n, setN] = useState(0);
  const add = (v) => setN((x) => Math.min(3672, x + v));
  const deg = -Math.max(-14, Math.min(14, 14 * (1 - n / 1836)));
  const dy = Math.sin((deg * Math.PI) / 180) * 110;
  const shown = Math.min(n, 24);

  return (
    <>
      <Head tag="8.6" title="Why electrons are ignored" />
      <p>One proton sits on the left pan. Add electrons to the right pan and see how many it takes to balance it.</p>
      <div className="p86-lab">
        <svg className="p86-scene" viewBox="0 0 400 210" role="img" aria-label="One proton balanced against electrons">
          <line x1="200" y1="65" x2="200" y2="190" stroke="#cbd5e1" strokeWidth="5" />
          <rect x="150" y="190" width="100" height="8" rx="3" fill="#cbd5e1" />
          <g className="p86-tilt" style={{ transform: `rotate(${deg}deg)`, transformOrigin: "200px 60px" }}>
            <line x1="90" y1="60" x2="310" y2="60" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
          </g>
          <circle cx="200" cy="60" r="6" fill="#e2e8f0" />
          {n >= 1836 && <text x="200" y="30" className="p86-pop" style={{ fill: GREEN }}>Balanced!</text>}

          <g className="p86-pan" style={{ transform: `translateY(${-dy}px)` }}>
            <line x1="90" y1="60" x2="55" y2="115" stroke="#cbd5e1" />
            <line x1="90" y1="60" x2="125" y2="115" stroke="#cbd5e1" />
            <rect x="50" y="115" width="80" height="6" rx="3" fill="#cbd5e1" />
            <circle cx="90" cy="104" r="10" fill={RED} stroke="#0f1f30" />
            <text x="90" y="108" className="p86-sm">+</text>
            <text x="90" y="142" className="p86-sm">1 proton</text>
          </g>

          <g className="p86-pan" style={{ transform: `translateY(${dy}px)` }}>
            <line x1="310" y1="60" x2="275" y2="115" stroke="#cbd5e1" />
            <line x1="310" y1="60" x2="345" y2="115" stroke="#cbd5e1" />
            <rect x="270" y="115" width="80" height="6" rx="3" fill="#cbd5e1" />
            {Array.from({ length: shown }, (_, i) => {
              const row = i < 12 ? 0 : 1;
              const m = row === 0 ? Math.min(shown, 12) : shown - 12;
              const j = row === 0 ? i : i - 12;
              return <circle key={i} className="p86-pop" cx={310 + (j - (m - 1) / 2) * 6} cy={111 - row * 7} r="2.4" fill={BLUE} />;
            })}
            <text x="310" y="142" className="p86-sm">{n} electron{n === 1 ? "" : "s"}</text>
          </g>
        </svg>

        <div className="p86-row">
          {[1, 100, 500].map((v) => (
            <button key={v} className="p86-btn" onClick={() => add(v)} disabled={n >= 3672}>+{v}</button>
          ))}
          <button className="p86-chip" onClick={() => setN(0)}>Reset</button>
        </div>

        <div className={"p86-box"}>
          {n === 0 && "Add electrons to the right pan. The proton side is much heavier."}
          {n > 0 && n < 1836 && `${n} electron${n === 1 ? "" : "s"} are still far too light. About ${1836 - n} more are needed to balance one proton.`}
          {n >= 1836 && "It takes about 1836 electrons to match one proton. So the electrons in an atom add almost nothing, and we ignore them when finding the mass number."}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 3: notation decoder ---------- */

// [Z, A, name]
const NOT = { H: [1, 1, "Hydrogen"], He: [2, 4, "Helium"], Li: [3, 7, "Lithium"], C: [6, 12, "Carbon"], N: [7, 14, "Nitrogen"], O: [8, 16, "Oxygen"] };

function Notation() {
  const [k, setK] = useState("C");
  const [part, setPart] = useState(null);
  const [Z, A, name] = NOT[k];
  const nn = A - Z;
  const hi = part === "A" ? "all" : part === "Z" ? "p" : part === "N" ? "n" : undefined;

  const text = {
    A: `A = ${A} is the mass number: ${Z} proton${Z > 1 ? "s" : ""} + ${nn} neutron${nn === 1 ? "" : "s"}.`,
    Z: `Z = ${Z} is the atomic number, the number of protons. A neutral atom also has ${Z} electron${Z > 1 ? "s" : ""}.`,
    S: `${k} is the symbol of ${name.toLowerCase()}.`,
    N: `Neutrons = A \u2212 Z = ${A} \u2212 ${Z} = ${nn}.`,
  }[part] || "Tap a part of the notation to see what it means.";

  const pick = (key) => { setK(key); setPart(null); };
  const btn = (id, label, extra = "") => (
    <button className={"p86-nt" + extra + (part === id ? " on" : "")} onClick={() => setPart(id)} aria-label={id === "S" ? "Symbol" : id === "A" ? "Mass number" : "Atomic number"}>
      {label}
    </button>
  );

  return (
    <>
      <Head tag="8.6" title="Writing an atom: standard notation" />
      <p>The symbol, atomic number (Z) and mass number (A) are written together. Tap each part to decode it.</p>
      <div className="p86-lab">
        <div className="p86-row">
          {Object.keys(NOT).map((key) => (
            <button key={key} className={"p86-chip" + (k === key ? " on" : "")} onClick={() => pick(key)}>{key}</button>
          ))}
        </div>

        <div className="p86-nt-wrap">
          <div className="p86-nt-az">
            {btn("A", A)}
            {btn("Z", Z)}
          </div>
          {btn("S", k, " big")}
        </div>

        <svg className="p86-scene" viewBox="0 0 400 210" role="img" aria-label={`Nucleus of ${name}`}>
          <Nucleus cx={200} cy={95} p={Z} n={nn} s={10} label={false} hi={hi} />
          <circle cx="140" cy="192" r="6" fill={RED} />
          <text x="180" y="196" className="p86-sm">protons</text>
          <circle cx="240" cy="192" r="6" fill={GREY} />
          <text x="285" y="196" className="p86-sm">neutrons</text>
        </svg>

        <div className="p86-row">
          <button className="p86-btn" onClick={() => setPart("N")}>Find the neutrons</button>
        </div>
        <div className="p86-box">{text}</div>
      </div>
    </>
  );
}

/* ---------- slide 4: mass number bar ---------- */

const PROBS = [
  { q: "A nucleus has 20 protons and a mass number of 40. How many neutrons does it have?", p: 20, n: 20, hide: "n", o: [40, 20, 60] },
  { q: "An atom has atomic number 17 and 18 neutrons. What is its mass number?", p: 17, n: 18, hide: "A", o: [17, 35, 53] },
  { q: "Lithium has 3 protons and 4 neutrons. What is its mass number?", p: 3, n: 4, hide: "A", o: [4, 7, 3] },
  { q: "An atom has mass number 14 and atomic number 7. How many neutrons does it have?", p: 7, n: 7, hide: "n", o: [7, 14, 21] },
  { q: "An atom has mass number 23 and 11 neutrons. How many protons does it have?", p: 12, n: 11, hide: "p", o: [11, 12, 23] },
];

function Solver() {
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState([]);
  const [total, setTotal] = useState(0);
  const pr = PROBS[i];
  const A = pr.p + pr.n;
  const ans = pr.hide === "A" ? A : pr[pr.hide];
  const wp = (pr.p / A) * 360;
  const wn = (pr.n / A) * 360;
  const hid = (key) => pr.hide === key && !solved;
  const last = i === PROBS.length - 1;

  const choose = (v) => {
    if (v === ans) {
      setSolved(true);
      setTotal((t) => t + (wrong.length === 0 ? 1 : 0));
    } else setWrong((w) => [...w, v]);
  };
  const next = () => {
    if (last) { setI(0); setTotal(0); } else setI(i + 1);
    setSolved(false);
    setWrong([]);
  };
  const seg = (key, x, w, col) => (
    <rect x={x} y="96" width={w} height="34" rx="4" fill={hid(key) ? "none" : col} stroke={hid(key) ? AMBER : "none"} strokeWidth="2" strokeDasharray="6 4" className="p86-bar" />
  );

  return (
    <>
      <Head tag="Pause and ponder" title="Fill the mass number bar" />
      <p>The bar shows A = p + n. One part is hidden. Pick the number that completes it.</p>
      <div className="p86-lab">
        <div className="p86-score">Problem {i + 1} / {PROBS.length}</div>
        <div className="p86-box">{pr.q}</div>

        <svg className="p86-scene" viewBox="0 0 400 210" role="img" aria-label="Bar made of protons and neutrons">
          <text x="200" y="68" style={{ fill: hid("A") ? AMBER : "#fff" }}>Mass number A = {hid("A") ? "?" : A}</text>
          <path d="M20 90v-7H380v7" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="2" />
          {seg("p", 20, wp, RED)}
          {seg("n", 20 + wp, wn, GREY)}
          <text x={20 + wp / 2} y="118" style={{ fill: hid("p") ? AMBER : "#fff" }}>p = {hid("p") ? "?" : pr.p}</text>
          <text x={20 + wp + wn / 2} y="118" style={{ fill: hid("n") ? AMBER : "#fff" }}>n = {hid("n") ? "?" : pr.n}</text>
          <text x={20 + wp / 2} y="152" className="p86-sm">protons</text>
          <text x={20 + wp + wn / 2} y="152" className="p86-sm">neutrons</text>
        </svg>

        <div className="p86-row">
          {pr.o.map((v) => (
            <button
              key={v}
              className={"p86-chip" + (solved && v === ans ? " on" : "")}
              disabled={solved || wrong.includes(v)}
              onClick={() => choose(v)}
            >
              {v}
            </button>
          ))}
        </div>

        {wrong.length > 0 && !solved && (
          <div key={wrong.length} className="p86-res bad">Not quite. Use A = p + n and rearrange it.</div>
        )}
        {solved && (
          <div className="p86-res good">
            Correct! {pr.p} + {pr.n} = {A}.
            {last && ` You solved ${total} of ${PROBS.length} on the first try.`}
          </div>
        )}
        {solved && (
          <div className="p86-row">
            <button className="p86-btn" onClick={next}>{last ? "Start again" : "Next problem"}</button>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 5: quiz ---------- */

const QS = [
  { q: "What is the mass number of an atom?", o: ["Protons + neutrons", "Protons + electrons", "Neutrons + electrons"], a: 0, why: "Mass number A is the total number of protons and neutrons in the nucleus." },
  { q: "What are protons and neutrons together called?", o: ["Nucleons", "Electrons", "Ions"], a: 0, why: "Particles in the nucleus are called nucleons." },
  { q: "An atom has 11 protons and 12 neutrons. What is its mass number?", o: ["11", "23", "12"], a: 1, why: "A = 11 + 12 = 23." },
  { q: "In the notation for carbon with A = 12 and Z = 6, how many neutrons are there?", o: ["6", "12", "18"], a: 0, why: "Neutrons = A \u2212 Z = 12 \u2212 6 = 6." },
  { q: "Why are electrons ignored when finding the mass number?", o: ["They have no charge", "Their mass is very small", "They are outside the atom"], a: 1, why: "One proton is as heavy as about 1836 electrons, so electrons add almost nothing." },
];
const QuizSlide = () => <Quiz QS={QS} done="Perfect! You know how to find and write the mass number." />;

export default function Atoms86() {
  return <Deck slides={[Count, LightE, Notation, Solver, QuizSlide]} />;
}