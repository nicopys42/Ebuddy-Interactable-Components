import React, { useState } from "react";
import "./9.6 Matter.css";

/* ============================================================
   Section 9.6 – Properties of Ionic and Covalent Compounds
   (Class 9 · Atomic Foundations of Matter)
   Steps: 0 Compare   1 Activity 1: solubility   2 Activity 2: conductivity
          3 Melting points   4 Check yourself
   All classes are prefixed s96-.
   ============================================================ */

const segsOf = (s) => s.split(/(\d+)/).filter(Boolean).map((t) => (/^\d+$/.test(t) ? { t, sub: true } : { t }));
function F({ s }) {
  return (
    <span>
      {segsOf(s).map((p, i) => (p.sub ? <sub key={i}>{p.t}</sub> : <span key={i}>{p.t}</span>))}
    </span>
  );
}

function MiniQ({ q, options, answer, why, n = 1 }) {
  const [pick, setPick] = useState(null);
  const done = pick !== null;
  return (
    <div className="s96-q">
      <div className="s96-qhead"><span className="s96-num">{n}</span><b>{q}</b></div>
      <div className="s96-opts">
        {options.map((o) => (
          <button key={o} type="button" disabled={done} className={"s96-opt" + (done ? (o === answer ? " ok" : o === pick ? " bad" : "") : "")} onClick={() => setPick(o)}>{o}</button>
        ))}
      </div>
      {done && (
        <div className="s96-box s96-pop">
          <b>{pick === answer ? "Correct!" : "Not quite."}</b> {why}
          {pick !== answer && <button type="button" className="s96-btn alt s96-retry" onClick={() => setPick(null)}>Try again</button>}
        </div>
      )}
    </div>
  );
}

/* ───────── STEP 0 · COMPARE ───────── */
const ROWS = [
  ["Made of", "Ions held by electrostatic attraction", "Molecules with shared electrons"],
  ["Solubility in water", "Generally soluble", "Generally insoluble (sugar is an exception)"],
  ["Solubility in kerosene or petrol", "Generally insoluble", "Generally soluble"],
  ["Conduction when solid", "No (ions are fixed)", "No"],
  ["Conduction in water or when molten", "Yes (ions are free to move)", "No (no ions)"],
  ["Melting and boiling points", "High", "Low"],
];
function CompareStep() {
  return (
    <div className="s96-lab">
      <div className="s96-box">
        <b>Big idea</b> The way atoms join decides how a compound behaves. Ionic compounds are lattices of charged ions. Covalent compounds are separate molecules. In the next two steps you will test this yourself.
      </div>
      <table className="s96-tbl">
        <thead><tr><th>Property</th><th>Ionic</th><th>Covalent</th></tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
      </table>
      <MiniQ q="Which kind of particle makes an ionic compound conduct electricity?" options={["Free electrons", "Free-moving ions", "Neutral molecules"]} answer="Free-moving ions" why="Conduction needs free charged particles. In a dissolved or molten ionic compound the ions can move." />
    </div>
  );
}

/* ───────── STEP 1 · ACTIVITY 1: SOLUBILITY ───────── */
const SUBS = [
  { id: "nacl", f: "NaCl", name: "Sodium chloride", type: "Ionic", col: "#f1f5f9", water: true, kero: false },
  { id: "cuso4", f: "CuSO4", name: "Copper sulfate", type: "Ionic", col: "#38bdf8", water: true, kero: false },
  { id: "camphor", f: "Camphor", name: "Camphor", type: "Covalent", col: "#e2e8f0", water: false, kero: true },
  { id: "naph", f: "Naphthalene", name: "Naphthalene", type: "Covalent", col: "#fef9c3", water: false, kero: true },
];
const SOLV = { water: { name: "Water", col: "#60a5fa" }, kero: { name: "Kerosene", col: "#f59e0b" } };

function SolubilityStep() {
  const [sid, setSid] = useState("nacl");
  const [solv, setSolv] = useState("water");
  const [run, setRun] = useState(0);
  const [shown, setShown] = useState(null);
  const [res, setRes] = useState({});
  const sub = SUBS.find((s) => s.id === sid);
  const cur = shown && SUBS.find((s) => s.id === shown.sid);
  const dis = cur ? cur[shown.solv] : false;
  const tint = cur && dis && cur.id === "cuso4" && shown.solv === "water" ? "#0ea5e9" : SOLV[solv].col;
  const test = () => {
    setShown({ sid, solv });
    setRun((r) => r + 1);
    setRes((o) => ({ ...o, [sid + "|" + solv]: sub[solv] }));
  };
  const tested = Object.keys(res).length;
  const cell = (s, k) => {
    const v = res[s.id + "|" + k];
    return v === undefined ? <span className="s96-mute">Not tested</span> : v ? <span className="s96-yes">Dissolves</span> : <span className="s96-no">Does not dissolve</span>;
  };
  return (
    <div className="s96-lab">
      <div className="s96-box">
        <b>Activity 1</b> Choose a substance and a liquid, then press <b>Add to beaker</b>. Watch what happens and fill the table by testing all 8 combinations.
      </div>
      <div className="s96-row">
        {SUBS.map((s) => <button key={s.id} type="button" className={"s96-chip" + (s.id === sid ? " on" : "")} aria-pressed={s.id === sid} onClick={() => setSid(s.id)}><F s={s.f} /></button>)}
      </div>
      <div className="s96-row">
        {Object.entries(SOLV).map(([k, v]) => <button key={k} type="button" className={"s96-chip" + (k === solv ? " on" : "")} aria-pressed={k === solv} onClick={() => setSolv(k)}>{v.name}</button>)}
        <button type="button" className="s96-btn" onClick={test}>Add to beaker</button>
      </div>
      <svg className="s96-scene" viewBox="0 0 600 300" role="img" aria-label="Beaker for the solubility test">
        <rect x="218" y="140" width="164" height="120" fill={SOLV[solv].col} opacity=".5" />
        <rect x="218" y="140" width="164" height="120" fill={tint} opacity={tint !== SOLV[solv].col ? 0.55 : 0} style={{ transition: "opacity 2s ease 1.6s" }} />
        <path d="M215 70 V250 Q215 262 227 262 H373 Q385 262 385 250 V70" fill="none" stroke="#cbd5e1" strokeWidth="3" />
        <text x="300" y="288">{SOLV[solv].name}</text>
        {cur && Array.from({ length: 10 }, (_, i) => (
          <circle key={run + "-" + i} className={"s96-grain " + (dis ? "sol" : "insol")} style={{ "--d": `${i * 0.15}s` }} cx={246 + (i % 5) * 27} cy={250 - Math.floor(i / 5) * 11} r="5.5" fill={cur.col} />
        ))}
        {cur && <text x="300" y="34">{cur.name} {dis ? "dissolves" : "does not dissolve"} in {SOLV[shown.solv].name.toLowerCase()}</text>}
        {!cur && <text x="300" y="34" style={{ opacity: 0.7 }}>Press “Add to beaker”</text>}
      </svg>
      <table className="s96-tbl">
        <thead><tr><th>Substance</th><th>Type</th><th>In water</th><th>In kerosene</th></tr></thead>
        <tbody>{SUBS.map((s) => <tr key={s.id}><td><F s={s.f} /></td><td>{s.type}</td><td>{cell(s, "water")}</td><td>{cell(s, "kero")}</td></tr>)}</tbody>
      </table>
      {tested >= 8 ? (
        <div className="s96-badge ok s96-pop">Conclusion: ionic compounds (NaCl, CuSO₄) dissolve in water but not in kerosene. Covalent compounds (camphor, naphthalene) dissolve in kerosene but not in water ✓</div>
      ) : <p className="s96-small">{tested} of 8 tests done.</p>}
    </div>
  );
}

/* ───────── STEP 2 · ACTIVITY 2: CONDUCTIVITY ───────── */
const SAMPLES = [
  { id: "nacl-s", label: "NaCl (solid)", ionic: true, free: false, liquid: null, why: "In solid sodium chloride the ions are locked in fixed positions, so no charge can move. The bulb stays off." },
  { id: "nacl-aq", label: "NaCl solution", ionic: true, free: true, liquid: "#60a5fa", why: "When NaCl dissolves, Na⁺ and Cl⁻ ions are free to move and carry charge. The bulb glows." },
  { id: "nacl-m", label: "NaCl (molten)", ionic: true, free: true, liquid: "#fb923c", why: "Melting also frees the ions, so molten NaCl conducts. The bulb glows." },
  { id: "sugar-s", label: "Sugar (solid)", ionic: false, free: false, liquid: null, why: "Sugar is made of neutral molecules with no free charged particles. The bulb stays off." },
  { id: "sugar-aq", label: "Sugar solution", ionic: false, free: true, liquid: "#60a5fa", why: "Sugar dissolves but does not break into ions. Moving neutral molecules carry no charge, so the bulb stays off." },
];
const DRIFT = [[9, -7], [-8, 8], [7, 9], [-9, -6], [10, 4], [-6, 10], [8, -9], [-10, 5], [6, -8], [-7, -9]];
const LOOP = "M85 140 V60 H460 V200 H370 V100 H300 V285 H85 V200 Z";

function ConductStep() {
  const [id, setId] = useState("nacl-s");
  const [closed, setClosed] = useState(false);
  const [res, setRes] = useState({});
  const s = SAMPLES.find((x) => x.id === id);
  const conducts = s.ionic && s.free;
  const lit = closed && conducts;
  const pick = (v) => { setId(v); setClosed(false); };
  const toggle = () => { const next = !closed; setClosed(next); if (next) setRes((o) => ({ ...o, [id]: conducts })); };
  const parts = Array.from({ length: 10 }, (_, i) => ({ x: 372 + (i % 5) * 24, y: 205 + Math.floor(i / 5) * 28, pos: (i % 5 + Math.floor(i / 5)) % 2 === 0, i }));
  return (
    <div className="s96-lab">
      <div className="s96-box">
        <b>Activity 2</b> Pick a sample, then <b>close the switch</b> to see if the bulb glows. Test all five samples and compare.
      </div>
      <div className="s96-row">
        {SAMPLES.map((x) => <button key={x.id} type="button" className={"s96-chip" + (x.id === id ? " on" : "")} aria-pressed={x.id === id} onClick={() => pick(x.id)}>{x.label}</button>)}
        <button type="button" className="s96-btn" onClick={toggle}>{closed ? "Open the switch" : "Close the switch"}</button>
      </div>
      <svg className="s96-scene" viewBox="0 0 600 300" role="img" aria-label="Circuit with a bulb and a beaker holding the sample">
        <path d={LOOP} fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinejoin="round" />
        <rect x="60" y="140" width="50" height="60" rx="6" fill="#334155" stroke="#94a3b8" />
        <text x="85" y="176">Cell</text>
        {/* switch */}
        <line x1="190" y1="285" x2={closed ? 230 : 226} y2={closed ? 285 : 262} stroke="#fde047" strokeWidth="4" strokeLinecap="round" style={{ transition: "all .4s" }} />
        <circle cx="190" cy="285" r="4" fill="#fde047" /><circle cx="230" cy="285" r="4" fill="#fde047" />
        {/* bulb */}
        <circle cx="300" cy="60" r="26" className={lit ? "s96-glow" : ""} fill={lit ? "#fde047" : "#475569"} stroke="#e2e8f0" strokeWidth="2" style={lit ? { filter: "drop-shadow(0 0 14px #fde047)" } : undefined} />
        <text x="300" y="30" style={{ fontSize: 12 }}>{lit ? "Bulb glows" : "Bulb off"}</text>
        {/* beaker */}
        {s.liquid && <rect x="337" y="170" width="158" height="85" fill={s.liquid} opacity=".45" />}
        <path d="M333 130 V250 Q333 260 343 260 H487 Q497 260 497 250 V130" fill="none" stroke="#cbd5e1" strokeWidth="3" />
        <line x1="370" y1="100" x2="370" y2="240" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
        <line x1="460" y1="150" x2="460" y2="240" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
        {parts.map((p) => (
          <g key={id + p.i}>
            {s.free && <animateTransform attributeName="transform" type="translate" values={`0 0; ${DRIFT[p.i][0]} ${DRIFT[p.i][1]}; ${-DRIFT[p.i][1]} ${DRIFT[p.i][0]}; 0 0`} dur={`${3 + (p.i % 3)}s`} repeatCount="indefinite" />}
            <circle cx={p.x + 12} cy={p.y} r={s.ionic ? 9 : 7} fill={s.ionic ? (p.pos ? "#10b981" : "#ef4444") : "#cbd5e1"} />
            {s.ionic && <text x={p.x + 12} y={p.y + 4} style={{ fontSize: 11 }}>{p.pos ? "+" : "–"}</text>}
          </g>
        ))}
        {lit && [0, 1, 2, 3, 4, 5].map((k) => (
          <circle key={k} r="4" fill="#fde047"><animateMotion dur="5s" begin={`-${k * 0.83}s`} repeatCount="indefinite" path={LOOP} /></circle>
        ))}
        <text x="415" y="288" style={{ fontSize: 12 }}>{s.label}</text>
      </svg>
      <div className={"s96-badge s96-pop " + (closed ? (conducts ? "ok" : "bad") : "")} key={id + closed}>
        {closed ? s.why : "The switch is open. Close it to test this sample."}
      </div>
      <table className="s96-tbl">
        <thead><tr><th>Sample</th><th>Does the bulb glow?</th></tr></thead>
        <tbody>{SAMPLES.map((x) => <tr key={x.id}><td>{x.label}</td><td>{res[x.id] === undefined ? <span className="s96-mute">Not tested</span> : res[x.id] ? <span className="s96-yes">Yes</span> : <span className="s96-no">No</span>}</td></tr>)}</tbody>
      </table>
      {Object.keys(res).length === SAMPLES.length && <div className="s96-badge ok s96-pop">Only samples with free-moving ions conduct. Sugar never does, even in solution ✓</div>}
    </div>
  );
}

/* ───────── STEP 3 · MELTING POINTS ───────── */
const state = (t, mp, bp) => (t < mp ? "solid" : t < bp ? "liquid" : "gas");
function Tube({ x, t, mp, bp, liq, label }) {
  const st = state(t, mp, bp);
  return (
    <g>
      <path d={`M${x - 36} 70 V215 Q${x - 36} 236 ${x} 236 Q${x + 36} 236 ${x + 36} 215 V70`} fill="none" stroke="#cbd5e1" strokeWidth="3" />
      {st === "solid" && <rect x={x - 30} y="190" width="60" height="38" rx="6" fill="#e2e8f0" />}
      {st !== "solid" && <rect x={x - 33} y={st === "liquid" ? 165 : 205} width="66" height={st === "liquid" ? 62 : 22} fill={liq} opacity=".75" />}
      {st === "gas" && [0, 1, 2, 3].map((k) => <circle key={k} className="s96-vap" style={{ animationDelay: `${k * 0.5}s` }} cx={x - 18 + k * 12} cy="190" r="5" />)}
      <text x={x} y="262">{label}</text>
      <text x={x} y="285" style={{ fill: "#fde047" }}>{st}</text>
    </g>
  );
}
function MeltStep() {
  const [t, setT] = useState(25);
  return (
    <div className="s96-lab">
      <div className="s96-box">
        <b>Explore</b> Heat both test tubes with the slider. Which compound melts first?
      </div>
      <div className="s96-slider">
        <label htmlFor="s96-temp">Temperature: <b>{t} °C</b></label>
        <input id="s96-temp" type="range" min="25" max="900" step="5" value={t} onChange={(e) => setT(+e.target.value)} />
      </div>
      <div className="s96-row">
        {[25, 100, 250, 850].map((v) => <button key={v} type="button" className={"s96-chip" + (t === v ? " on" : "")} onClick={() => setT(v)}>{v} °C</button>)}
      </div>
      <svg className="s96-scene" viewBox="0 0 600 300" role="img" aria-label="Two test tubes being heated">
        <text x="150" y="30">Naphthalene (covalent)</text>
        <text x="450" y="30">Sodium chloride (ionic)</text>
        <text x="150" y="50" style={{ fontSize: 11, opacity: 0.75 }}>melts 80 °C · boils 218 °C</text>
        <text x="450" y="50" style={{ fontSize: 11, opacity: 0.75 }}>melts 801 °C · boils 1413 °C</text>
        <Tube x={150} t={t} mp={80} bp={218} liq="#fcd34d" label="Naphthalene" />
        <Tube x={450} t={t} mp={801} bp={1413} liq="#fb923c" label="NaCl" />
      </svg>
      <div className="s96-badge">
        Ionic bonds are strong attractions between oppositely charged ions, so a lot of heat is needed to loosen them. The forces between covalent molecules are weak, so they melt and boil at low temperatures.
      </div>
    </div>
  );
}

/* ───────── STEP 4 · CHECK YOURSELF ───────── */
function PracticeStep() {
  return (
    <div className="s96-lab">
      <MiniQ n={1} q="Sugar dissolves in water. Does the solution conduct electricity?" options={["Yes", "No", "Only when heated"]} answer="No" why="Sugar is covalent. It dissolves as neutral molecules, so there are no free ions to carry charge." />
      <MiniQ n={2} q="Which substance dissolves in kerosene?" options={["Sodium chloride", "Camphor", "Copper sulfate"]} answer="Camphor" why="Camphor is covalent. Ionic compounds such as NaCl and CuSO₄ do not dissolve in kerosene." />
      <MiniQ n={3} q="Why does solid NaCl not conduct electricity?" options={["It has no charged particles", "Its ions cannot move", "It is a covalent compound"]} answer="Its ions cannot move" why="Solid NaCl is full of ions, but they are fixed in the lattice. They move only when dissolved or molten." />
      <MiniQ n={4} q="Why do ionic compounds have high melting points?" options={["Strong attraction between ions", "Weak forces between molecules", "They are made of metals"]} answer="Strong attraction between ions" why="Oppositely charged ions attract strongly, so a lot of heat is needed to separate them." />
      <div className="s96-law">
        <b>Remember</b> Ionic: soluble in water, conduct when dissolved or molten, high melting point. Covalent: soluble in kerosene or petrol, do not conduct, low melting point.
      </div>
    </div>
  );
}

/* ───────── PAGE ───────── */
const STEPS = [
  { name: "Compare", C: CompareStep },
  { name: "Activity 1 · Solubility", C: SolubilityStep },
  { name: "Activity 2 · Conductivity", C: ConductStep },
  { name: "Melting points", C: MeltStep },
  { name: "Check yourself", C: PracticeStep },
];

export default function Section96() {
  const [step, setStep] = useState(0);
  const Step = STEPS[step].C;
  return (
    <div className="s96-page">
      <div className="s96-head">
        <span className="s96-tag">Section 9.6</span>
        <h1>Properties of Ionic and Covalent Compounds</h1>
      </div>
      <p className="s96-stepname s96-top">{STEPS[step].name}</p>
      <div className="s96-bars" role="tablist" aria-label="Section steps">
        {STEPS.map((s, i) => (
          <button key={s.name} type="button" role="tab" aria-selected={i === step} aria-label={s.name} className={i === step ? "on" : ""} onClick={() => setStep(i)} />
        ))}
      </div>
      <Step key={step} />
      <div className="s96-foot">
        <button type="button" className="s96-btn alt" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
        <span>{step + 1} / {STEPS.length}</span>
        <button type="button" className="s96-btn" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Next →</button>
      </div>
    </div>
  );
}