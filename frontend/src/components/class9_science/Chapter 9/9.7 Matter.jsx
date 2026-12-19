import React, { useState } from "react";
import "./9.7 Matter.css";

/* ============================================================
   Section 9.7 – Molecular Mass of Covalent Compounds
   (Class 9 · Atomic Foundations of Matter)
   Steps: 0 Atomic masses   1 Worked examples   2 Experiment: weigh a molecule   3 Try your own   4 Check yourself
   All classes are prefixed s97-.
   ============================================================ */

/* relative atomic masses (u) as used in Class 9 */
const MASS = { H: 1, Li: 7, C: 12, N: 14, O: 16, F: 19, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 63.5, Zn: 65, Br: 80, Ag: 108, Ba: 137 };
const NAMES = { H: "Hydrogen", Li: "Lithium", C: "Carbon", N: "Nitrogen", O: "Oxygen", F: "Fluorine", Na: "Sodium", Mg: "Magnesium", Al: "Aluminium", S: "Sulfur", Cl: "Chlorine", K: "Potassium", Ca: "Calcium", Fe: "Iron", Cu: "Copper", Zn: "Zinc", Br: "Bromine", Ag: "Silver", Ba: "Barium" };
const SHELLS = { H: [1], Li: [2, 1], C: [2, 4], N: [2, 5], O: [2, 6], F: [2, 7], Na: [2, 8, 1], Mg: [2, 8, 2], Al: [2, 8, 3], S: [2, 8, 6], Cl: [2, 8, 7], K: [2, 8, 8, 1], Ca: [2, 8, 8, 2], Fe: [2, 8, 14, 2], Cu: [2, 8, 18, 1], Zn: [2, 8, 18, 2], Br: [2, 8, 18, 7], Ag: [2, 8, 18, 18, 1], Ba: [2, 8, 18, 18, 8, 2] };
const COLOR = { H: "#7dd3fc", C: "#a8a29e", N: "#818cf8", O: "#f87171", S: "#fde047", Cl: "#4ade80" };
const colorOf = (e) => COLOR[e] || "#c4b5fd";

/* ───────── helpers ───────── */
const fmt = (n) => String(+n.toFixed(2));
const segsOf = (s) => s.split(/(\d+)/).filter(Boolean).map((t) => (/^\d+$/.test(t) ? { t, sub: true } : { t }));
const norm = (s) => s.replace(/\s+/g, "").replace(/[\u2080-\u2089]/g, (c) => String(c.charCodeAt(0) - 8320));

/* "Al2(SO4)3" -> { Al: 2, S: 3, O: 12 }; returns null if the text is not a valid formula */
function parse(str) {
  const s = norm(str);
  let i = 0;
  const num = () => {
    let d = "";
    while (/\d/.test(s[i] || "")) d += s[i++];
    return d ? +d : 1;
  };
  const group = () => {
    const m = {};
    while (i < s.length) {
      const c = s[i];
      if (c === "(") {
        i++;
        const inner = group();
        const n = num();
        Object.keys(inner).forEach((k) => (m[k] = (m[k] || 0) + inner[k] * n));
      } else if (c === ")") {
        i++;
        return m;
      } else if (/[A-Z]/.test(c)) {
        let e = c;
        i++;
        if (/[a-z]/.test(s[i] || "")) e += s[i++];
        m[e] = (m[e] || 0) + num();
      } else throw new Error("bad");
    }
    return m;
  };
  try {
    const m = group();
    const keys = Object.keys(m);
    if (!keys.length || keys.some((k) => MASS[k] === undefined)) return null;
    return m;
  } catch (e) {
    return null;
  }
}
const totalOf = (counts) => Object.entries(counts).reduce((a, [e, n]) => a + n * MASS[e], 0);

function F({ s }) {
  return (
    <span className="s97-formula">
      {segsOf(s).map((p, i) => (p.sub ? <sub key={i}>{p.t}</sub> : <span key={i}>{p.t}</span>))}
    </span>
  );
}

/* ───────── shared pieces ───────── */
function MiniQ({ q, options, answer, why, n = 1 }) {
  const [pick, setPick] = useState(null);
  const done = pick !== null;
  return (
    <div className="s97-q">
      <div className="s97-qhead"><span className="s97-num">{n}</span><b>{q}</b></div>
      <div className="s97-opts">
        {options.map((o) => (
          <button key={o} type="button" disabled={done} className={"s97-opt" + (done ? (o === answer ? " ok" : o === pick ? " bad" : "") : "")} onClick={() => setPick(o)}>{o}</button>
        ))}
      </div>
      {done && (
        <div className="s97-box s97-pop">
          <b>{pick === answer ? "Correct!" : "Not quite."}</b> {why}
          {pick !== answer && <button type="button" className="s97-btn alt s97-retry" onClick={() => setPick(null)}>Try again</button>}
        </div>
      )}
    </div>
  );
}

/* orbiting atom picture */
function AtomPic({ el }) {
  const shells = SHELLS[el] || [2, 8];
  return (
    <svg className="s97-atom" viewBox="0 0 160 160" role="img" aria-label={`${NAMES[el]} atom`}>
      {shells.map((n, i) => {
        const r = 24 + i * 11;
        return (
          <g key={i}>
            <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,.2)" />
            <g>
              <animateTransform attributeName="transform" type="rotate" from="0 80 80" to={`${i % 2 ? -360 : 360} 80 80`} dur={`${6 + i * 3}s`} repeatCount="indefinite" />
              {Array.from({ length: n }, (_, k) => {
                const a = -Math.PI / 2 + (k * 2 * Math.PI) / n;
                return <circle key={k} cx={80 + r * Math.cos(a)} cy={80 + r * Math.sin(a)} r="2.8" fill="#4ade80" />;
              })}
            </g>
          </g>
        );
      })}
      <circle cx="80" cy="80" r="18" fill={colorOf(el)} />
      <text x="80" y="85" style={{ fontSize: 14, fill: "#0f172a", fontWeight: 700 }}>{el}</text>
    </svg>
  );
}

/* ───────── STEP 0 · ATOMIC MASSES ───────── */
function MassStep() {
  const [sel, setSel] = useState("O");
  return (
    <div className="s97-lab">
      <div className="s97-box">
        <b>Big idea</b> An atom is far too light to weigh in grams, so we compare it with a standard. The <b>relative atomic mass</b> is measured in <b>atomic mass units (u)</b>. Add up the masses of all atoms in a formula to get the <b>molecular mass</b> (covalent) or <b>formula unit mass</b> (ionic).
      </div>
      <p className="s97-stepname">Tap an element to see its mass</p>
      <div className="s97-row">
        {Object.keys(MASS).map((e) => (
          <button key={e} type="button" className={"s97-chip" + (sel === e ? " on" : "")} aria-pressed={sel === e} onClick={() => setSel(e)}>{e}</button>
        ))}
      </div>
      <div className="s97-card s97-pop" key={sel}>
        <AtomPic el={sel} />
        <div className="s97-cardtext">
          <b className="s97-big">{NAMES[sel]}</b>
          <span className="s97-mass">{MASS[sel]} u</span>
          <span className="s97-small">Electrons in shells: {(SHELLS[sel] || []).join(", ")}</span>
        </div>
      </div>
      <MiniQ q="What is the relative atomic mass of chlorine in Class 9?" options={["17 u", "35.5 u", "71 u"]} answer="35.5 u" why="Chlorine is 35.5 u. 17 is its atomic number, and 71 is the mass of a Cl₂ molecule." />
    </div>
  );
}

/* ───────── WORKED EXAMPLES (from the textbook) ───────── */
const EXAMPLES = [
  { no: "9.4", f: "H2O", name: "Water", kind: "Molecular mass", atoms: "H = 1 u; O = 16 u", expr: "(1 u × 2) + (16 u × 1)", mid: "2 u + 16 u", ans: "18 u" },
  { no: "9.5", f: "CO2", name: "Carbon dioxide", kind: "Molecular mass", atoms: "C = 12 u; O = 16 u", expr: "(12 u × 1) + (16 u × 2)", mid: "12 u + 32 u", ans: "44 u" },
];
function ExampleStep() {
  const [i, setI] = useState(0);
  const [st, setSt] = useState(0);
  const ex = EXAMPLES[i];
  const lines = [
    ["Atomic mass", ex.atoms],
    [ex.kind + " of", "= " + ex.expr],
    ["Add up", "= " + ex.mid],
    ["Answer", "= " + ex.ans],
  ];
  const pick = (n) => { setI(n); setSt(0); };
  return (
    <div className="s97-lab">
      <div className="s97-box">
        <b>Worked examples</b> Press <b>Next step</b> to build each answer one line at a time, and try to predict the next line before it appears.
      </div>
      <div className="s97-row">
        {EXAMPLES.map((e, n) => (
          <button key={e.no} type="button" className={"s97-chip" + (n === i ? " on" : "")} aria-pressed={n === i} onClick={() => pick(n)}>Example {e.no}: <F s={e.f} /></button>
        ))}
      </div>
      <div className="s97-formulabig"><F s={ex.f} /><span className="s97-fname">{ex.name}</span></div>
      <div className="s97-lines">
        {lines.slice(0, st + 1).map(([a, b], n) => (
          <div key={i + "-" + n} className={"s97-line s97-pop" + (n === 3 ? " fin" : "")}>
            <span>{n === 1 ? <>{a} <F s={ex.f} /></> : a}</span><b>{b}</b>
          </div>
        ))}
      </div>
      {ex.tip && st >= 1 && <p className="s97-small">{ex.tip}</p>}
      <div className="s97-row">
        <button type="button" className="s97-btn alt" disabled={st === 0} onClick={() => setSt(st - 1)}>◀ Back</button>
        <button type="button" className="s97-btn" disabled={st >= 3} onClick={() => setSt(st + 1)}>Next step ▶</button>
        <button type="button" className="s97-btn alt" onClick={() => setSt(0)}>Reset</button>
      </div>
      {st === 3 && <div className="s97-badge ok s97-pop">The {ex.kind.toLowerCase()} of <F s={ex.f} /> is <b>{ex.ans}</b> ✓</div>}
    </div>
  );
}

/* ───────── STEP 1 · EXPERIMENT: WEIGH A MOLECULE ───────── */
const TARGETS = ["H2O", "CO2", "CH4", "NH3", "HCl", "HNO3"];
const TRAY = ["H", "C", "N", "O", "S", "Cl"];

function Balance({ left, target, atoms }) {
  const diff = left - target;
  const ang = Math.max(-14, Math.min(14, diff * 0.5));
  const rad = (ang * Math.PI) / 180;
  const cx = 300, cy = 70, arm = 190;
  const lx = cx - arm * Math.cos(rad), ly = cy - arm * Math.sin(rad);
  const rx = cx + arm * Math.cos(rad), ry = cy + arm * Math.sin(rad);
  const slide = { transition: "transform .9s cubic-bezier(.3,1.5,.5,1)" };
  const bubbles = atoms.slice(0, 18);
  return (
    <svg className="s97-scene" viewBox="0 0 600 290" role="img" aria-label="Balance comparing your atoms with the target mass">
      <path d="M300 70 L300 250 M250 252 H350" stroke="rgba(255,255,255,.4)" strokeWidth="4" strokeLinecap="round" />
      <g style={{ ...slide, transform: `rotate(${ang}deg)`, transformOrigin: `${cx}px ${cy}px` }}>
        <line x1={cx - arm} y1={cy} x2={cx + arm} y2={cy} stroke="#93c5fd" strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx={cx} cy={cy} r="7" fill="#fde047" />
      {[[lx, ly, 0], [rx, ry, 1]].map(([x, y, side]) => (
        <g key={side} style={{ ...slide, transform: `translate(${x}px, ${y}px)` }}>
          <path d="M0 0 L-62 70 M0 0 L62 70" stroke="rgba(255,255,255,.35)" />
          <path d="M-70 70 H70 Q70 92 0 92 Q-70 92 -70 70 Z" fill="rgba(147,197,253,.25)" stroke="#93c5fd" />
          {side === 0 ? (
            bubbles.map((e, i) => (
              <g key={i} className="s97-pop" transform={`translate(${-56 + (i % 6) * 22} ${58 - Math.floor(i / 6) * 20})`}>
                <circle r="9" fill={colorOf(e)} />
                <text y="3.5" style={{ fontSize: 9, fill: "#0f172a", fontWeight: 700 }}>{e}</text>
              </g>
            ))
          ) : (
            <g>
              <rect x="-42" y="30" width="84" height="38" rx="6" fill="#4f46e5" />
              <text y="55" style={{ fontSize: 18 }}>{fmt(target)} u</text>
            </g>
          )}
        </g>
      ))}
      <text x="300" y="282" style={{ fontSize: 13, fill: "#cbd5e1" }}>Your atoms: {fmt(left)} u · Target: {fmt(target)} u</text>
    </svg>
  );
}

function WeighStep() {
  const [target, setTarget] = useState("H2O");
  const [cnt, setCnt] = useState({});
  const want = parse(target);
  const tMass = totalOf(want);
  const mine = totalOf(cnt);
  const atoms = Object.entries(cnt).flatMap(([e, n]) => Array(n).fill(e));
  const done = Object.keys(want).length === Object.keys(cnt).filter((k) => cnt[k] > 0).length && Object.keys(want).every((k) => cnt[k] === want[k]);
  const pickTarget = (t) => { setTarget(t); setCnt({}); };
  const bump = (e, d) => setCnt((c) => ({ ...c, [e]: Math.max(0, Math.min(6, (c[e] || 0) + d)) }));
  const parts = Object.entries(want).map(([e, n]) => `${n} × ${MASS[e]}`).join(" + ");
  return (
    <div className="s97-lab">
      <div className="s97-box">
        <b>Experiment 1</b> Pick a molecule. Add atoms to the left pan until the balance levels with the target mass. Which atoms, and how many, make it level?
      </div>
      <div className="s97-row">
        <span className="s97-stepname s97-inline">Build:</span>
        {TARGETS.map((t) => (
          <button key={t} type="button" className={"s97-chip" + (t === target ? " on" : "")} aria-pressed={t === target} onClick={() => pickTarget(t)}><F s={t} /></button>
        ))}
      </div>
      <Balance left={mine} target={tMass} atoms={atoms} />
      <div className="s97-tray">
        {TRAY.map((e) => (
          <div key={e} className="s97-trayitem">
            <span className="s97-dot" style={{ background: colorOf(e) }}>{e}</span>
            <small>{MASS[e]} u</small>
            <div>
              <button type="button" className="s97-chip" aria-label={`remove ${NAMES[e]}`} disabled={!cnt[e]} onClick={() => bump(e, -1)}>–</button>
              <b>{cnt[e] || 0}</b>
              <button type="button" className="s97-chip" aria-label={`add ${NAMES[e]}`} onClick={() => bump(e, 1)}>+</button>
            </div>
          </div>
        ))}
      </div>
      <div className={"s97-badge " + (done ? "ok" : mine === tMass ? "bad" : "")}>
        {done ? <>Level! Molecular mass of <F s={target} /> = {parts} = <b>{fmt(tMass)} u</b> ✓</>
          : mine === tMass ? <>The mass matches, but the atoms are not the ones in <F s={target} />. Read the formula again.</>
          : mine < tMass ? <>The left pan is too light. Add more atoms.</> : <>The left pan is too heavy. Remove some atoms.</>}
      </div>
      <button type="button" className="s97-btn alt" onClick={() => setCnt({})}>Empty the pan</button>
    </div>
  );
}

/* ───────── STEP 3 · TRY YOUR OWN ───────── */
function LabStep() {
  const [txt, setTxt] = useState("HNO3");
  const cnt = parse(txt);
  const total = cnt ? totalOf(cnt) : 0;
  return (
    <div className="s97-lab">
      <div className="s97-box">
        <b>Experiment 3</b> Type any formula, for example <b>HNO3</b>, <b>CH4</b> or <b>C6H12O6</b>. Capital and small letters matter.
      </div>
      <input className="s97-in wide" value={txt} placeholder="Type a formula" aria-label="Formula" onChange={(e) => setTxt(e.target.value)} />
      {cnt ? (
        <div className="s97-pop" key={txt}>
          <div className="s97-pills">
            {Object.entries(cnt).map(([e, n]) => (
              <span key={e} className="s97-pill" style={{ borderColor: colorOf(e) }}>
                <b>{e}</b> {n} × {MASS[e]} = {fmt(n * MASS[e])}
              </span>
            ))}
          </div>
          <div className="s97-bar" aria-hidden="true">
            {Object.entries(cnt).map(([e, n]) => (
              <i key={e} style={{ width: `${((n * MASS[e]) / total) * 100}%`, background: colorOf(e) }}>{e}</i>
            ))}
          </div>
          <div className="s97-formulabig"><F s={txt} /><span className="s97-fname">{fmt(total)} u</span></div>
        </div>
      ) : (
        <div className="s97-badge bad">Not a valid formula yet. Use symbols from the atomic mass list, such as H, C, N, O, Na, Cl, Ca.</div>
      )}
    </div>
  );
}

/* ───────── STEP 4 · CHECK YOURSELF ───────── */
const QS = [
  { p: "Molecular mass of methane, CH₄", f: "CH4", note: "12 + 4 × 1" },
  { p: "Molecular mass of nitric acid, HNO₃", f: "HNO3", note: "1 + 14 + 3 × 16" },
  { p: "Molecular mass of ammonia, NH₃", f: "NH3", note: "14 + 3 × 1" },
  { p: "Molecular mass of hydrogen chloride, HCl", f: "HCl", note: "1 + 35.5" },
  { p: "Molecular mass of carbon dioxide, CO₂", f: "CO2", note: "12 + 2 × 16" },
];

function NumQ({ q, n }) {
  const [v, setV] = useState("");
  const [st, setSt] = useState(null);
  const [show, setShow] = useState(false);
  const ans = fmt(totalOf(parse(q.f)));
  const check = () => setSt(norm(v).replace(/u$/i, "") === ans ? "ok" : "bad");
  return (
    <div className="s97-q">
      <div className="s97-qhead"><span className="s97-num">{n}</span><b>{q.p}</b></div>
      <div className="s97-num-in">
        <input className="s97-in" value={v} inputMode="decimal" placeholder="Mass in u" aria-label="Answer" onChange={(e) => { setV(e.target.value); setSt(null); }} onKeyDown={(e) => e.key === "Enter" && v.trim() && check()} />
        <button type="button" className="s97-btn" disabled={!v.trim()} onClick={check}>Check</button>
        <button type="button" className="s97-btn alt" onClick={() => setShow((s) => !s)}>{show ? "Hide working" : "Show working"}</button>
      </div>
      {st === "ok" && <div className="s97-badge ok s97-pop">Correct: <b>{ans} u</b></div>}
      {st === "bad" && <div className="s97-badge bad s97-pop">Not quite. Count each atom, multiply by its mass and add.</div>}
      {show && <div className="s97-box s97-pop"><b>Working</b> {q.note} = <b>{ans} u</b></div>}
    </div>
  );
}
function PracticeStep() {
  return (
    <div className="s97-lab">
      {QS.map((q, i) => <NumQ key={q.f} q={q} n={i + 1} />)}
      <div className="s97-law">
        <b>The recipe</b>
        <ol className="s97-recipe">
          <li>Write the formula and count every atom (multiply through brackets).</li>
          <li>Multiply each count by the atomic mass.</li>
          <li>Add the results. The unit is u.</li>
        </ol>
      </div>
    </div>
  );
}

/* ───────── PAGE ───────── */
const STEPS = [
  { name: "Atomic masses", C: MassStep },
  { name: "Worked examples", C: ExampleStep },
  { name: "Experiment: weigh a molecule", C: WeighStep },
  { name: "Try your own", C: LabStep },
  { name: "Check yourself", C: PracticeStep },
];

export default function Section97() {
  const [step, setStep] = useState(0);
  const Step = STEPS[step].C;
  return (
    <div className="s97-page">
      <div className="s97-head">
        <span className="s97-tag">Section 9.7</span>
        <h1>Molecular Mass of Covalent Compounds</h1>
      </div>
      <p className="s97-stepname s97-top">{STEPS[step].name}</p>
      <div className="s97-bars" role="tablist" aria-label="Section steps">
        {STEPS.map((s, i) => (
          <button key={s.name} type="button" role="tab" aria-selected={i === step} aria-label={s.name} className={i === step ? "on" : ""} onClick={() => setStep(i)} />
        ))}
      </div>
      <Step key={step} />
      <div className="s97-foot">
        <button type="button" className="s97-btn alt" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
        <span>{step + 1} / {STEPS.length}</span>
        <button type="button" className="s97-btn" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Next →</button>
      </div>
    </div>
  );
}