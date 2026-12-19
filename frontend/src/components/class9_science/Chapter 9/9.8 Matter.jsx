import React, { useState } from "react";
import "./9.8 Matter.css";

/* ============================================================
   Section 9.8 – Formula Unit Mass of Ionic Compounds
   (Class 9 · Atomic Foundations of Matter)
   Steps: 0 What is a formula unit?   1 Worked examples   2 Experiment: formula unit table   3 Try your own   4 Check yourself
   All classes are prefixed s98-.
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
    <span className="s98-formula">
      {segsOf(s).map((p, i) => (p.sub ? <sub key={i}>{p.t}</sub> : <span key={i}>{p.t}</span>))}
    </span>
  );
}

/* ───────── shared pieces ───────── */
function MiniQ({ q, options, answer, why, n = 1 }) {
  const [pick, setPick] = useState(null);
  const done = pick !== null;
  return (
    <div className="s98-q">
      <div className="s98-qhead"><span className="s98-num">{n}</span><b>{q}</b></div>
      <div className="s98-opts">
        {options.map((o) => (
          <button key={o} type="button" disabled={done} className={"s98-opt" + (done ? (o === answer ? " ok" : o === pick ? " bad" : "") : "")} onClick={() => setPick(o)}>{o}</button>
        ))}
      </div>
      {done && (
        <div className="s98-box s98-pop">
          <b>{pick === answer ? "Correct!" : "Not quite."}</b> {why}
          {pick !== answer && <button type="button" className="s98-btn alt s98-retry" onClick={() => setPick(null)}>Try again</button>}
        </div>
      )}
    </div>
  );
}

/* orbiting atom picture */
function AtomPic({ el }) {
  const shells = SHELLS[el] || [2, 8];
  return (
    <svg className="s98-atom" viewBox="0 0 160 160" role="img" aria-label={`${NAMES[el]} atom`}>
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

/* ───────── STEP 0 · WHAT IS A FORMULA UNIT? ───────── */
const SUBD = "₀₁₂₃₄₅₆₇₈₉";
/* [label, number in one formula unit, charge size] */
const LAT = {
  NaCl: { c: ["Na⁺", 1, 1], a: ["Cl⁻", 1, 1], name: "Sodium chloride" },
  Na2O: { c: ["Na⁺", 2, 1], a: ["O²⁻", 1, 2], name: "Sodium oxide" },
  CaCl2: { c: ["Ca²⁺", 1, 2], a: ["Cl⁻", 2, 1], name: "Calcium chloride" },
};
const FLY = [[-150, -110], [120, -130], [-90, 130], [160, 90], [-170, 40], [60, -150]];
function LatticeStep() {
  const [k, setK] = useState("NaCl");
  const [run, setRun] = useState(0);
  const L = LAT[k];
  const nc = L.c[1], na = L.a[1];
  const seq = nc > na ? ["c", "a", "c"] : na > nc ? ["a", "c", "a"] : ["c", "a"];
  const GAP = 52;
  const w = (seq.length - 1) * GAP;
  const CX = [110, 300, 490];
  const pick = (x) => { setK(x); setRun((r) => r + 1); };
  const pos = nc * L.c[2], neg = na * L.a[2];
  return (
    <div className="s98-lab">
      <div className="s98-box">
        <b>Big idea</b> Ionic compounds do not exist as separate molecules. They form a huge repeating lattice of ions. The simplest whole-number ratio of ions is called a <b>formula unit</b>, and its mass is the <b>formula unit mass</b>.
      </div>
      <div className="s98-row">
        {Object.keys(LAT).map((x) => (
          <button key={x} type="button" className={"s98-chip" + (x === k ? " on" : "")} aria-pressed={x === k} onClick={() => pick(x)}><F s={x} /></button>
        ))}
        <button type="button" className="s98-btn alt" onClick={() => setRun((r) => r + 1)}>↻ Replay</button>
      </div>
      <svg className="s98-scene" viewBox="0 0 600 260" role="img" aria-label={`Formula units of ${L.name}`}>
        {CX.map((cx, u) =>
          seq.slice(1).map((_, j) => (
            <line key={`l${k}${run}${u}${j}`} className="s98-bondfade" x1={cx - w / 2 + j * GAP + 21} y1="95" x2={cx - w / 2 + (j + 1) * GAP - 21} y2="95" stroke="rgba(255,255,255,.4)" strokeWidth="2.5" strokeLinecap="round" />
          ))
        )}
        {CX.map((cx, u) =>
          seq.map((t, j) => {
            const [lab] = t === "c" ? L.c : L.a;
            const f = FLY[(u * 3 + j) % FLY.length];
            return (
              <g key={`${k}${run}${u}${j}`} transform={`translate(${cx - w / 2 + j * GAP} 95)`}>
                <g className="s98-assemble" style={{ "--sx": `${f[0]}px`, "--sy": `${f[1]}px`, "--d": `${(u * seq.length + j) * 0.1}s` }}>
                  <g>
                    <animateTransform attributeName="transform" type="translate" values="0 0; 1.8 -1.8; -1.8 1.8; 0 0" dur={`${1.8 + j * 0.35 + u * 0.2}s`} repeatCount="indefinite" />
                    <circle r="21" fill={t === "c" ? "#10b981" : "#ef4444"} stroke="rgba(255,255,255,.55)" strokeWidth="1.5" />
                    <text y="4.5" style={{ fontSize: 12 }}>{lab}</text>
                  </g>
                </g>
              </g>
            );
          })
        )}
        <g className="s98-bondfade">
          <path d={`M${CX[0] - w / 2 - 21} 140 v7 H${CX[0] + w / 2 + 21} v-7`} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" strokeLinejoin="round" />
          <text x={CX[0]} y="168" style={{ fontSize: 12 }}>one formula unit</text>
        </g>
        <text x="300" y="214" style={{ fontSize: 15 }}>{L.name}: {k.replace(/\d/g, (d) => SUBD[d])}</text>
        <text x="300" y="238" style={{ fontSize: 12, fill: "#cbd5e1" }}>
          {nc} × (+{L.c[2]}) + {na} × (–{L.a[2]}) = +{pos} – {neg} = 0, so the unit is neutral
        </text>
      </svg>
      <MiniQ q="Why do we say “formula unit” for NaCl and not “molecule”?" options={["NaCl has no atoms", "NaCl is a lattice of ions, not separate molecules", "NaCl is a gas"]} answer="NaCl is a lattice of ions, not separate molecules" why="In solid NaCl each ion is surrounded by ions of the opposite charge. There is no separate NaCl molecule, only the repeating 1 : 1 ratio." />
    </div>
  );
}

/* ───────── WORKED EXAMPLES (from the textbook) ───────── */
const EXAMPLES = [
  { no: "9.6", f: "Na2O", name: "Sodium oxide", kind: "Formula unit mass", atoms: "Na = 23 u; O = 16 u", expr: "(23 u × 2) + (16 u × 1)", mid: "46 u + 16 u", ans: "62 u" },
  { no: "9.7", f: "Ca(NO3)2", name: "Calcium nitrate", kind: "Formula unit mass", atoms: "Ca = 40 u; N = 14 u; O = 16 u", expr: "(40 u × 1) + {(14 u × 1) + (16 u × 3)} × 2", mid: "40 u + (14 u + 48 u) × 2 = 40 u + 124 u", ans: "164 u", tip: "The 2 outside the bracket multiplies every atom inside it, so (NO₃) is counted twice." },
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
    <div className="s98-lab">
      <div className="s98-box">
        <b>Worked examples</b> Press <b>Next step</b> to build each answer one line at a time, and try to predict the next line before it appears.
      </div>
      <div className="s98-row">
        {EXAMPLES.map((e, n) => (
          <button key={e.no} type="button" className={"s98-chip" + (n === i ? " on" : "")} aria-pressed={n === i} onClick={() => pick(n)}>Example {e.no}: <F s={e.f} /></button>
        ))}
      </div>
      <div className="s98-formulabig"><F s={ex.f} /><span className="s98-fname">{ex.name}</span></div>
      <div className="s98-lines">
        {lines.slice(0, st + 1).map(([a, b], n) => (
          <div key={i + "-" + n} className={"s98-line s98-pop" + (n === 3 ? " fin" : "")}>
            <span>{n === 1 ? <>{a} <F s={ex.f} /></> : a}</span><b>{b}</b>
          </div>
        ))}
      </div>
      {ex.tip && st >= 1 && <p className="s98-small">{ex.tip}</p>}
      <div className="s98-row">
        <button type="button" className="s98-btn alt" disabled={st === 0} onClick={() => setSt(st - 1)}>◀ Back</button>
        <button type="button" className="s98-btn" disabled={st >= 3} onClick={() => setSt(st + 1)}>Next step ▶</button>
        <button type="button" className="s98-btn alt" onClick={() => setSt(0)}>Reset</button>
      </div>
      {st === 3 && <div className="s98-badge ok s98-pop">The {ex.kind.toLowerCase()} of <F s={ex.f} /> is <b>{ex.ans}</b> ✓</div>}
    </div>
  );
}

/* ───────── STEP 2 · EXPERIMENT: FORMULA UNIT TABLE ───────── */
const IONIC = ["NaCl", "Na2O", "KCl", "Mg(OH)2", "CaCl2", "Ca(NO3)2"];

function TableStep() {
  const [f, setF] = useState("NaCl");
  const [vals, setVals] = useState({});
  const [checked, setChecked] = useState(false);
  const cnt = parse(f);
  const rows = Object.entries(cnt);
  const total = totalOf(cnt);
  const ok = (key, want) => norm(vals[key] || "") === fmt(want);
  const allOk = rows.every(([e, n]) => ok(e, n * MASS[e])) && ok("total", total);
  const pick = (x) => { setF(x); setVals({}); setChecked(false); };
  const set = (k, v) => { setVals((o) => ({ ...o, [k]: v })); setChecked(false); };
  const cls = (key, want) => (checked ? (ok(key, want) ? "ok" : "bad") : "");
  return (
    <div className="s98-lab">
      <div className="s98-box">
        <b>Experiment 2</b> Count the atoms in the formula, multiply each by its atomic mass, then add. Fill in every box and press <b>Check</b>. A subscript outside a bracket multiplies <b>every atom inside</b>.
      </div>
      <div className="s98-row">
        {IONIC.map((x) => (
          <button key={x} type="button" className={"s98-chip" + (x === f ? " on" : "")} aria-pressed={x === f} onClick={() => pick(x)}><F s={x} /></button>
        ))}
      </div>
      <div className="s98-formulabig s98-pop" key={f}><F s={f} /></div>
      {f.includes("(") && <p className="s98-small">Bracket tip: here the group in brackets is repeated, so each atom inside is counted again.</p>}
      <table className="s98-tbl">
        <thead><tr><th>Atom</th><th>Number of atoms</th><th>Atomic mass</th><th>Number × mass</th></tr></thead>
        <tbody>
          {rows.map(([e, n]) => (
            <tr key={e}>
              <td>{e}</td><td>{n}</td><td>{MASS[e]} u</td>
              <td><input className={"s98-in " + cls(e, n * MASS[e])} inputMode="decimal" aria-label={`${e} contribution`} value={vals[e] || ""} onChange={(ev) => set(e, ev.target.value)} /></td>
            </tr>
          ))}
          <tr className="diff">
            <td colSpan="3">Formula unit mass (total)</td>
            <td><input className={"s98-in " + cls("total", total)} inputMode="decimal" aria-label="total mass" value={vals.total || ""} onChange={(ev) => set("total", ev.target.value)} /></td>
          </tr>
        </tbody>
      </table>
      <div className="s98-row">
        <button type="button" className="s98-btn" onClick={() => setChecked(true)}>Check</button>
        <button type="button" className="s98-btn alt" onClick={() => { setVals(Object.fromEntries([...rows.map(([e, n]) => [e, fmt(n * MASS[e])]), ["total", fmt(total)]])); setChecked(true); }}>Show answer</button>
      </div>
      {checked && <div className={"s98-badge s98-pop " + (allOk ? "ok" : "bad")}>{allOk ? <>Correct! The formula unit mass of <F s={f} /> is <b>{fmt(total)} u</b> ✓</> : "Some boxes are red. Recheck the atom count, the multiplication and the sum."}</div>}
    </div>
  );
}

/* ───────── STEP 3 · TRY YOUR OWN ───────── */
function LabStep() {
  const [txt, setTxt] = useState("Ca(NO3)2");
  const cnt = parse(txt);
  const total = cnt ? totalOf(cnt) : 0;
  return (
    <div className="s98-lab">
      <div className="s98-box">
        <b>Experiment 3</b> Type any formula, for example <b>Ca(NO3)2</b>, <b>Mg(OH)2</b> or <b>Na2CO3</b>. Capital and small letters matter.
      </div>
      <input className="s98-in wide" value={txt} placeholder="Type a formula" aria-label="Formula" onChange={(e) => setTxt(e.target.value)} />
      {cnt ? (
        <div className="s98-pop" key={txt}>
          <div className="s98-pills">
            {Object.entries(cnt).map(([e, n]) => (
              <span key={e} className="s98-pill" style={{ borderColor: colorOf(e) }}>
                <b>{e}</b> {n} × {MASS[e]} = {fmt(n * MASS[e])}
              </span>
            ))}
          </div>
          <div className="s98-bar" aria-hidden="true">
            {Object.entries(cnt).map(([e, n]) => (
              <i key={e} style={{ width: `${((n * MASS[e]) / total) * 100}%`, background: colorOf(e) }}>{e}</i>
            ))}
          </div>
          <div className="s98-formulabig"><F s={txt} /><span className="s98-fname">{fmt(total)} u</span></div>
        </div>
      ) : (
        <div className="s98-badge bad">Not a valid formula yet. Use symbols from the atomic mass list, such as H, C, N, O, Na, Cl, Ca.</div>
      )}
    </div>
  );
}

/* ───────── STEP 4 · CHECK YOURSELF ───────── */
const QS = [
  { p: "Formula unit mass of potassium chloride, KCl", f: "KCl", note: "39 + 35.5" },
  { p: "Formula unit mass of magnesium hydroxide, Mg(OH)₂", f: "Mg(OH)2", note: "24 + 2 × (16 + 1)" },
  { p: "Formula unit mass of calcium chloride, CaCl₂", f: "CaCl2", note: "40 + 2 × 35.5" },
  { p: "Formula unit mass of sodium carbonate, Na₂CO₃", f: "Na2CO3", note: "2 × 23 + 12 + 3 × 16" },
  { p: "Formula unit mass of aluminium sulfate, Al₂(SO₄)₃", f: "Al2(SO4)3", note: "2 × 27 + 3 × (32 + 4 × 16)" },
];

function NumQ({ q, n }) {
  const [v, setV] = useState("");
  const [st, setSt] = useState(null);
  const [show, setShow] = useState(false);
  const ans = fmt(totalOf(parse(q.f)));
  const check = () => setSt(norm(v).replace(/u$/i, "") === ans ? "ok" : "bad");
  return (
    <div className="s98-q">
      <div className="s98-qhead"><span className="s98-num">{n}</span><b>{q.p}</b></div>
      <div className="s98-num-in">
        <input className="s98-in" value={v} inputMode="decimal" placeholder="Mass in u" aria-label="Answer" onChange={(e) => { setV(e.target.value); setSt(null); }} onKeyDown={(e) => e.key === "Enter" && v.trim() && check()} />
        <button type="button" className="s98-btn" disabled={!v.trim()} onClick={check}>Check</button>
        <button type="button" className="s98-btn alt" onClick={() => setShow((s) => !s)}>{show ? "Hide working" : "Show working"}</button>
      </div>
      {st === "ok" && <div className="s98-badge ok s98-pop">Correct: <b>{ans} u</b></div>}
      {st === "bad" && <div className="s98-badge bad s98-pop">Not quite. Count each atom, multiply by its mass and add.</div>}
      {show && <div className="s98-box s98-pop"><b>Working</b> {q.note} = <b>{ans} u</b></div>}
    </div>
  );
}
function PracticeStep() {
  return (
    <div className="s98-lab">
      {QS.map((q, i) => <NumQ key={q.f} q={q} n={i + 1} />)}
      <div className="s98-law">
        <b>The recipe</b>
        <ol className="s98-recipe">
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
  { name: "What is a formula unit?", C: LatticeStep },
  { name: "Worked examples", C: ExampleStep },
  { name: "Experiment: formula unit table", C: TableStep },
  { name: "Try your own", C: LabStep },
  { name: "Check yourself", C: PracticeStep },
];

export default function Section98() {
  const [step, setStep] = useState(0);
  const Step = STEPS[step].C;
  return (
    <div className="s98-page">
      <div className="s98-head">
        <span className="s98-tag">Section 9.8</span>
        <h1>Formula Unit Mass of Ionic Compounds</h1>
      </div>
      <p className="s98-stepname s98-top">{STEPS[step].name}</p>
      <div className="s98-bars" role="tablist" aria-label="Section steps">
        {STEPS.map((s, i) => (
          <button key={s.name} type="button" role="tab" aria-selected={i === step} aria-label={s.name} className={i === step ? "on" : ""} onClick={() => setStep(i)} />
        ))}
      </div>
      <Step key={step} />
      <div className="s98-foot">
        <button type="button" className="s98-btn alt" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
        <span>{step + 1} / {STEPS.length}</span>
        <button type="button" className="s98-btn" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Next →</button>
      </div>
    </div>
  );
}