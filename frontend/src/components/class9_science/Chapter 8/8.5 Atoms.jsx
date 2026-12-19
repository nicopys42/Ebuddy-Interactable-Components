import { useState } from "react";
import "./8.5 Atoms.css";

const RED = "#ef4444";
const BLUE = "#38bdf8";
const GREY = "#94a3b8";
const AMBER = "#f59e0b";
const GREEN = "#34d399";
// [symbol, name, usual number of neutrons]
const EL = [null, ["H", "Hydrogen", 0], ["He", "Helium", 2], ["Li", "Lithium", 4], ["Be", "Beryllium", 5], ["B", "Boron", 6], ["C", "Carbon", 6], ["N", "Nitrogen", 7], ["O", "Oxygen", 8], ["F", "Fluorine", 10], ["Ne", "Neon", 10]];

function Head({ tag, title }) {
  if (title === "Atomic number") return null;
  if (tag === "Quiz") return <h2>{title}</h2>;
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
      <g key={id} className="p85-spot" style={{ transform: `translate(${cx + pos[k][0]}px, ${cy + pos[k][1]}px)`, opacity: on ? 1 : 0.25 }}>
        <g className="p85-pop" style={{ cursor: onTap ? "pointer" : "default" }} {...tap}>
          <circle r={s} fill={t === "p" ? RED : GREY} stroke={marked ? GREEN : "#0f1f30"} strokeWidth={marked ? 3 : 1} />
          {num ? (
            <text y={s * 0.38} className="p85-pop" style={{ fontSize: s * 1.1, animationDelay: `${k * 0.15}s` }}>{num}</text>
          ) : (
            t === "p" && label && <text y={s * 0.45} className="p85-sm">+</text>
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
      <g className={nums ? "" : "p85-orbit"} style={{ transformOrigin: `${cx}px ${cy}px`, "--t": `${t}s` }}>
        {Array.from({ length: count }, (_, i) => {
          const a = (i / count) * 2 * Math.PI - Math.PI / 2;
          const x = cx + r * Math.cos(a);
          const y = cy + r * Math.sin(a);
          return nums ? (
            <g key={i} className="p85-pop" style={{ animationDelay: `${(base + i) * 0.15}s` }}>
              <circle cx={x} cy={y} r="8" fill={BLUE} stroke="#0f1f30" />
              <text x={x} y={y + 3.5} style={{ fontSize: 10 }}>{base + i + 1}</text>
            </g>
          ) : (
            <circle key={i} className="p85-pop" cx={x} cy={y} r="4.5" fill={BLUE} stroke="#0f1f30" />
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
      <div className="p85-lab">
        <div className="p85-score">Score: {score} / {QS.length}</div>
        {QS.map((x, i) => (
          <div className="p85-q" key={i}>
            <div className="p85-qt">
              <span className="p85-num">{i + 1}</span>
              <b>{x.q}</b>
            </div>
            <div className="p85-opts">
              {x.o.map((t, j) => {
                const chosen = pick[i] !== null;
                const cls = chosen ? (j === x.a ? " ok" : pick[i] === j ? " bad" : "") : "";
                return (
                  <button
                    key={j}
                    className={"p85-opt" + cls}
                    disabled={chosen}
                    onClick={() => setPick((o) => o.map((v, n) => (n === i ? j : v)))}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            {pick[i] !== null && <p className="p85-why">{x.why}</p>}
          </div>
        ))}
        {answered === QS.length && (
          <div className="p85-def">{score === QS.length ? done : "Good effort. Revisit the slides you missed and try again."}</div>
        )}
        <div className="p85-row">
          <button className="p85-btn" onClick={() => setPick(Array(QS.length).fill(null))}>Try again</button>
        </div>
      </div>
    </>
  );
}

function Deck({ slides }) {
  const [i, setI] = useState(0);
  const [title, Cur] = slides[i];
  return (
    <div className="p85-page">
      <header className="p85-hero">
        <h1>8.5 Atomic Number</h1>
        <p>{title}</p>
      </header>
      <div className="p85-bars">
        {slides.map(([t], j) => (
          <button key={t} className={j === i ? "on" : ""} onClick={() => setI(j)} aria-label={t} />
        ))}
      </div>
      <Cur key={i} />
      <div className="p85-foot">
        <button className="p85-btn" onClick={() => setI(i - 1)} disabled={i === 0}>Back</button>
        <span>{i + 1} / {slides.length}</span>
        <button className="p85-btn" onClick={() => setI(i + 1)} disabled={i === slides.length - 1}>Next</button>
      </div>
    </div>
  );
}

/* ---------- slide 1: count the particles ---------- */

function Identity() {
  const [z, setZ] = useState(3);
  const [step, setStep] = useState(0);
  const [sym, name, nn] = EL[z];
  const inner = Math.min(z, 2);
  const outer = z - inner;
  const s = z === 1 ? "" : "s";

  const labels = ["Count the protons", "Count the electrons", "Start again"];
  const pick = (v) => { setZ(v); setStep(0); };

  return (
    <>
      <Head tag="8.5" title="Atomic number" />
      <p>
        Atoms of one element are all alike, but they differ from the atoms of other elements. The number of protons in
        the nucleus is the atomic number, Z.
      </p>
      <div className="p85-lab">
        <div className="p85-row">
          {[1, 2, 3, 4, 5, 6].map((v) => (
            <button key={v} className={"p85-chip" + (z === v ? " on" : "")} onClick={() => pick(v)}>{EL[v][0]}</button>
          ))}
        </div>

        <svg className="p85-scene" viewBox="0 0 400 210" role="img" aria-label="Atom with an identity card">
          <Electrons cx={150} cy={105} r={50} count={inner} t={4} nums={step >= 2} />
          {outer > 0 && <Electrons cx={150} cy={105} r={82} count={outer} t={8} nums={step >= 2} base={inner} />}
          <Nucleus cx={150} cy={105} p={z} n={nn} s={6} nums={step >= 1 ? "p" : undefined} />

          <rect x="268" y="40" width="120" height="130" rx="10" fill="#fff" fillOpacity=".08" stroke="#fff" strokeOpacity=".4" />
          <text x="328" y="62" className="p85-sm">{name}</text>
          <text x="328" y="105" style={{ fontSize: 40 }}>{sym}</text>
          <text x="328" y="130" style={{ fill: step >= 1 ? GREEN : "#fff" }}>{step >= 1 ? `Z = ${z}` : "Z = ?"}</text>
          <text x="328" y="148" className="p85-sm">{step >= 1 ? `protons: ${z}` : " "}</text>
          <text x="328" y="162" className="p85-sm">{step >= 2 ? `electrons: ${z}` : " "}</text>
        </svg>

        <div className="p85-row">
          <button className="p85-btn" onClick={() => setStep((step + 1) % 3)}>{labels[step]}</button>
        </div>
        <div className="p85-box">
          {step === 0 && "Pick an element, then count the particles inside its atom."}
          {step === 1 && `${name} has ${z} proton${s} in its nucleus, so its atomic number is Z = ${z}.`}
          {step === 2 && `An atom is neutral as a whole, so ${name.toLowerCase()} has ${z} electron${s} to balance its ${z} proton${s}.`}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 2: what changes the element? ---------- */

const PARTS = [
  ["p", "Protons", RED],
  ["n", "Neutrons", GREY],
  ["e", "Electrons", BLUE],
];

function Change() {
  const [c, setC] = useState({ p: 1, n: 0, e: 1 });
  const [msg, setMsg] = useState("Add or remove particles and watch the name on the card.");
  const [changes, setChanges] = useState(0);
  const [sym, name] = EL[c.p];
  const charge = c.p - c.e;
  const inner = Math.min(c.e, 2);
  const outer = Math.max(0, c.e - 2);

  const bump = (k, dv) => {
    const next = Math.max(k === "p" ? 1 : 0, Math.min(10, c[k] + dv));
    if (next === c[k]) return;
    const o = { ...c, [k]: next };
    setC(o);
    if (k === "p") {
      setChanges((x) => x + 1);
      setMsg(`The number of protons changed, so the element changed: ${name} became ${EL[next][1]}.`);
    } else if (k === "n") {
      setMsg(`Still ${name}. Neutrons do not decide which element it is.`);
    } else {
      const ch = o.p - o.e;
      setMsg(ch === 0 ? `${name} is neutral again.` : `Still ${name}. It is now an ion with a charge of ${ch > 0 ? "+" : "\u2212"}${Math.abs(ch)}.`);
    }
  };

  return (
    <>
      <Head tag="8.5" title="What decides the element?" />
      <p>Change each kind of particle and watch the card. Only one of them changes the name.</p>
      <div className="p85-lab">
        <svg className="p85-scene" viewBox="0 0 400 210" role="img" aria-label="Atom you are changing">
          <Electrons cx={150} cy={105} r={50} count={inner} t={4} />
          {outer > 0 && <Electrons cx={150} cy={105} r={82} count={outer} t={8} />}
          <Nucleus cx={150} cy={105} p={c.p} n={c.n} s={5} label={false} />

          <rect x="268" y="40" width="120" height="130" rx="10" fill="#fff" fillOpacity=".08" stroke="#fff" strokeOpacity=".4" />
          <text x="328" y="62" className="p85-sm">{name}</text>
          <text x="328" y="108" key={sym} className="p85-pop" style={{ fontSize: 40 }}>{sym}</text>
          <text x="328" y="134" style={{ fill: GREEN }}>Z = {c.p}</text>
          <text x="328" y="156" className="p85-sm" style={{ fill: charge === 0 ? "#fff" : AMBER }}>
            {charge === 0 ? "neutral atom" : `ion: ${charge > 0 ? "+" : "\u2212"}${Math.abs(charge)}`}
          </text>
        </svg>

        <div className="p85-ctl">
          {PARTS.map(([k, label, col]) => (
            <div className="p85-cr" key={k}>
              <span><i className="p85-dot" style={{ background: col }} />{label}</span>
              <button className="p85-step" onClick={() => bump(k, -1)} disabled={c[k] <= (k === "p" ? 1 : 0)} aria-label={`Remove a ${label.toLowerCase()}`}>{"\u2212"}</button>
              <output>{c[k]}</output>
              <button className="p85-step" onClick={() => bump(k, 1)} disabled={c[k] >= 10} aria-label={`Add a ${label.toLowerCase()}`}>+</button>
            </div>
          ))}
        </div>

        <div className="p85-box">
          {msg}
          <br />
          Times the element changed: {changes}
        </div>
        <div className="p85-row">
          <button className="p85-btn" onClick={() => { setC({ p: 1, n: 0, e: 1 }); setChanges(0); setMsg("Back to hydrogen."); }}>Reset</button>
        </div>
      </div>
    </>
  );
}

/* ---------- slide 3: detective, tap to count ---------- */

const DET = { Li: [3, 4], Be: [4, 5], B: [5, 6], C: [6, 6] };

function Detective() {
  const [k, setK] = useState("Li");
  const [marks, setMarks] = useState({});
  const [ans, setAns] = useState(null);
  const [p, n] = DET[k];
  const name = EL[p][1];
  const count = (t) => Object.keys(marks).filter((id) => marks[id] && id[0] === t).length;
  const pc = count("p");
  const nc = count("n");
  const ready = pc === p && nc === n;

  const pick = (key) => { setK(key); setMarks({}); setAns(null); };
  const tap = (id) => setMarks((m) => ({ ...m, [id]: !m[id] }));

  return (
    <>
      <Head tag="Fig. 8.10" title={`Atomic number detective`} />
      <p>Tap every proton (red) and every neutron (grey) in the nucleus. Then work out the atomic number.</p>
      <div className="p85-lab">
        <div className="p85-row">
          {Object.keys(DET).map((key) => (
            <button key={key} className={"p85-chip" + (k === key ? " on" : "")} onClick={() => pick(key)}>{EL[DET[key][0]][1]}</button>
          ))}
        </div>

        <svg className="p85-scene" viewBox="0 0 400 210" role="img" aria-label={`Nucleus of ${name}`}>
          <Nucleus cx={200} cy={105} p={p} n={n} s={14} marks={marks} onTap={tap} />
        </svg>

        <div className="p85-score">
          Protons tapped: {pc} / {p} &nbsp;&nbsp; Neutrons tapped: {nc} / {n}
        </div>

        {ready ? (
          <>
            <div className="p85-box">What is the atomic number of {name.toLowerCase()}?</div>
            <div className="p85-row">
              {[p + n, p, n].map((v) => (
                <button key={v} className={"p85-chip" + (ans === v && v === p ? " on" : "")} onClick={() => setAns(v)}>{v}</button>
              ))}
            </div>
            {ans !== null && (
              <div key={ans} className={"p85-res " + (ans === p ? "good" : "bad")}>
                {ans === p
                  ? `Yes! Z = ${p}. The atomic number is the number of protons.`
                  : ans === n
                  ? "That is the number of neutrons. The atomic number counts protons only."
                  : "That adds the neutrons too. The atomic number counts protons only."}
              </div>
            )}
          </>
        ) : (
          <div className="p85-box">Keep tapping. Tap a particle again to un-mark it.</div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 4: balance the charges ---------- */

const BAL = { He: 2, Li: 3, Be: 4, C: 6, O: 8 };

function Balance() {
  const [k, setK] = useState("Li");
  const [e, setE] = useState(0);
  const p = BAL[k];
  const name = EL[p][1];
  const net = p - e;
  const deg = -Math.max(-18, Math.min(18, net * 6));
  const dy = Math.sin((deg * Math.PI) / 180) * 110;

  return (
    <>
      <Head tag="8.5" title="Why atoms are neutral" />
      <p>Protons carry +1 and electrons carry {"\u2212"}1. Add electrons until the scale balances.</p>
      <div className="p85-lab">
        <div className="p85-row">
          {Object.keys(BAL).map((key) => (
            <button key={key} className={"p85-chip" + (k === key ? " on" : "")} onClick={() => { setK(key); setE(0); }}>{EL[BAL[key]][1]}</button>
          ))}
        </div>

        <svg className="p85-scene" viewBox="0 0 400 210" role="img" aria-label="Scale balancing protons and electrons">
          <line x1="200" y1="65" x2="200" y2="190" stroke="#cbd5e1" strokeWidth="5" />
          <rect x="150" y="190" width="100" height="8" rx="3" fill="#cbd5e1" />
          <g className="p85-tilt" style={{ transform: `rotate(${deg}deg)`, transformOrigin: "200px 60px" }}>
            <line x1="90" y1="60" x2="310" y2="60" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
          </g>
          <circle cx="200" cy="60" r="6" fill="#e2e8f0" />
          {net === 0 && <text x="200" y="30" className="p85-pop" style={{ fill: GREEN }}>Neutral atom!</text>}

          <g className="p85-pan" style={{ transform: `translateY(${-dy}px)` }}>
            <line x1="90" y1="60" x2="55" y2="115" stroke="#cbd5e1" />
            <line x1="90" y1="60" x2="125" y2="115" stroke="#cbd5e1" />
            <rect x="50" y="115" width="80" height="6" rx="3" fill="#cbd5e1" />
            {dots(p, 90, 109).map(([x, y], i) => (
              <g key={i} className="p85-pop"><circle cx={x} cy={y} r="4.5" fill={RED} /><text x={x} y={y + 3} className="p85-sm">+</text></g>
            ))}
            <text x="90" y="142" className="p85-sm">Protons (+)</text>
            <text x="90" y="156" className="p85-sm">{p}</text>
          </g>

          <g className="p85-pan" style={{ transform: `translateY(${dy}px)` }}>
            <line x1="310" y1="60" x2="275" y2="115" stroke="#cbd5e1" />
            <line x1="310" y1="60" x2="345" y2="115" stroke="#cbd5e1" />
            <rect x="270" y="115" width="80" height="6" rx="3" fill="#cbd5e1" />
            {dots(e, 310, 109).map(([x, y], i) => (
              <circle key={i} className="p85-pop" cx={x} cy={y} r="4.5" fill={BLUE} />
            ))}
            <text x="310" y="142" className="p85-sm">Electrons ({"\u2212"})</text>
            <text x="310" y="156" className="p85-sm">{e}</text>
          </g>
        </svg>

        <div className="p85-row">
          <button className="p85-btn" onClick={() => setE((v) => Math.max(0, v - 1))} disabled={e === 0}>{"\u2212"} electron</button>
          <button className="p85-btn" onClick={() => setE((v) => Math.min(10, v + 1))} disabled={e === 10}>+ electron</button>
        </div>

        <div key={net} className={"p85-res " + (net === 0 ? "good" : "bad")}>
          {net === 0
            ? `Balanced! ${p} protons and ${e} electrons make a neutral atom of ${name.toLowerCase()}, so electrons = Z.`
            : net > 0
            ? `${name} has ${net} more proton${net > 1 ? "s" : ""} than electrons, so the charge is +${net}.`
            : `${name} has ${-net} more electron${net < -1 ? "s" : ""} than protons, so the charge is \u2212${-net}.`}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 5: quiz ---------- */

const QS = [
  { q: "What is the atomic number of an element?", o: ["Number of neutrons", "Number of protons", "Protons plus neutrons"], a: 1, why: "Z is the number of protons in the nucleus." },
  { q: "A neutral atom has 5 protons. How many electrons does it have?", o: ["3", "5", "6"], a: 1, why: "A neutral atom has as many electrons as protons." },
  { q: "Which count decides which element an atom is?", o: ["Electrons", "Neutrons", "Protons"], a: 2, why: "The number of protons is the atomic number, and it identifies the element." },
  { q: "Helium has atomic number 2. How many protons and electrons does a neutral helium atom have?", o: ["2 and 2", "2 and 4", "4 and 2"], a: 0, why: "Z = 2 means 2 protons, and a neutral atom has 2 electrons too." },
  { q: "Lithium has 3 protons and 4 neutrons. What is its atomic number?", o: ["3", "4", "7"], a: 0, why: "Only protons count, so Z = 3." },
];
const QuizSlide = () => <Quiz QS={QS} done="Perfect! You know what the atomic number tells us." />;

export default function Atoms85() {
  return (
    <Deck
      slides={[
        ["Count the particles", Identity],
        ["What decides the element?", Change],
        ["Atomic number detective", Detective],
        ["Balance the charges", Balance],
        ["Quiz", QuizSlide],
      ]}
    />
  );
}