import { useState } from "react";
import "./2.5 Cell.css";

/* ---------- 1. Cell theory ---------- */
const SCI = [
  { id: "s1", t: "1838 Schleiden", d: "The German botanist Matthias Schleiden reported that all plants are made up of cells." },
  { id: "s2", t: "1839 Schwann", d: "The German zoologist Theodor Schwann found that all animals are made up of cells too." },
  { id: "s3", t: "1855 Virchow", d: "The German scientist Rudolf Virchow stated that new cells are formed only from pre-existing cells." },
];
const THEORY = [
  { id: "a", t: "All living things", d: "All living organisms are made up of one or more cells." },
  { id: "b", t: "Basic unit", d: "The cell is the basic unit of structure and function in living beings." },
  { id: "c", t: "From existing cells", d: "All cells arise from pre-existing cells." },
];
function CellTheory() {
  const [s, setS] = useState("s1");
  const [k, setK] = useState("a");
  const curS = SCI.find((x) => x.id === s);
  const curT = THEORY.find((x) => x.id === k);
  return (
    <>
      <p className="cd-lead">An important observation about living organisms is that all organisms are made up of cells. Tap each scientist to see what they found.</p>
      <div className="cd-row" role="group" aria-label="Scientists">
        {SCI.map((x) => (
          <button key={x.id} className={"cd-chip" + (s === x.id ? " on" : "")} aria-pressed={s === x.id} onClick={() => setS(x.id)}>{x.t}</button>
        ))}
      </div>
      <div className="cd-callout" aria-live="polite">{curS.d}</div>
      <p className="cd-note">Together, their work led to the Cell Theory. According to the classical Cell Theory…</p>
      <div className="cd-row" role="group" aria-label="Cell theory statements">
        {THEORY.map((x) => (
          <button key={x.id} className={"cd-chip" + (k === x.id ? " on" : "")} aria-pressed={k === x.id} onClick={() => setK(x.id)}>{x.t}</button>
        ))}
      </div>
      <div className="cd-callout" aria-live="polite">{curT.d}</div>
      <p className="cd-note">This unifies all biology, from bacteria to humans, and explains life's continuity through cell division.</p>
    </>
  );
}

/* ---------- 2. Do cells grow forever? ---------- */
const LIFE = [
  { id: "grow", t: "Grow", d: "Cells grow and divide in a controlled way and stay in the right place." },
  { id: "work", t: "Work", d: "Cells carry out their functions. They produce energy, make and secrete substances, and divide to form new cells." },
  { id: "die", t: "Die", d: "Every cell has a definite life span. It dies when it is no longer needed." },
  { id: "replace", t: "Replaced", d: "Dead cells are replaced by new cells that do the same job. Every living being, from a tiny bacterium to a giant tree, is made up of cells." },
];
function Forever() {
  const [k, setK] = useState("grow");
  const cur = LIFE.find((x) => x.id === k);
  return (
    <>
      <p className="cd-lead">Do cells grow and reproduce forever? Tap each stage in the life of a cell.</p>
      <div className="cd-row" role="group" aria-label="Life of a cell">
        {LIFE.map((x) => (
          <button key={x.id} className={"cd-chip" + (k === x.id ? " on" : "")} aria-pressed={k === x.id} onClick={() => setK(x.id)}>{x.t}</button>
        ))}
      </div>
      <div className="cd-callout" aria-live="polite">{cur.d}</div>
      <div className="cd-callout">If cells do not die when they should, or if they divide too early, problems can arise in the body.</div>
    </>
  );
}

/* ---------- 3. Contact inhibition (interactive drawing) ---------- */
const MAXN = 20, ROW = 7;
function pilePos(k) {           // position of the k-th cell in a growing heap
  let r = 0, left = k, size = ROW;
  while (left >= size) { left -= size; r++; size = Math.max(ROW - r, 1); }
  return { x: 330 + r * 19 + left * 38, y: 250 - r * 33 };
}
function Contact() {
  const [n, setN] = useState(1);
  const normal = Math.min(n, ROW);
  const stopped = n > ROW;
  return (
    <>
      <p className="cd-lead">
        In many animal cells, division stops when cells touch their neighbours. This is called <strong>contact inhibition</strong>. Press <b>Divide</b> and watch both sides.
      </p>
      <svg className="cd-svg" viewBox="0 0 600 290" role="img" aria-label="Normal cells stop dividing when they touch, cancer cells keep piling up">
        <line x1="300" x2="300" y1="10" y2="280" stroke="var(--cd-ink)" strokeOpacity="0.3" strokeDasharray="4 4" />
        <text x="150" y="28" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--cd-ink)">Normal cells</text>
        <text x="450" y="28" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--cd-ink)">Cancer cells</text>
        {Array.from({ length: normal }, (_, k) => (
          <g key={"n" + k}>
            <circle cx={30 + k * 38} cy={250} r="18" fill="#a7f3d0" stroke="#059669" strokeWidth="2" />
            <circle cx={30 + k * 38} cy={250} r="7" fill="#a78bfa" />
          </g>
        ))}
        {Array.from({ length: n }, (_, k) => {
          const p = pilePos(k);
          return (
            <g key={"c" + k}>
              <circle cx={p.x} cy={p.y} r="18" fill="#fdba74" stroke="#ea580c" strokeWidth="2" />
              <circle cx={p.x} cy={p.y} r="7" fill="#7c3aed" />
            </g>
          );
        })}
      </svg>
      <div className="cd-row" style={{ justifyContent: "center" }}>
        <button className="cd-btn" disabled={n >= MAXN} onClick={() => setN(n + 1)}>Divide</button>
        <button className="cd-btn cd-ghost" onClick={() => setN(1)}>Reset</button>
      </div>
      <div className="cd-callout" aria-live="polite">
        {!stopped
          ? "Cells are dividing and spreading out."
          : "Normal cells now touch their neighbours, so they stop dividing and stay in one flat layer. Cancer cells lose this control and keep dividing, piling up into a lump called a tumour."}
      </div>
      <div className="cd-callout">Plant cells grow differently. Because of their rigid cell walls, plant cells do not show contact inhibition and follow a different pattern of growth.</div>
    </>
  );
}

/* ---------- 4. Go beyond: programmed cell death ---------- */
function Beyond() {
  const [gone, setGone] = useState(false);
  const fx = [60, 130, 200, 270, 340];
  return (
    <>
      <p className="cd-lead">
        Cells also have natural ways of dying to maintain a balance. <strong>Programmed Cell Death (PCD)</strong> is a genetically regulated and organised process of selective cell destruction. It is essential for normal development, cellular quality control and immune function.
      </p>
      <p className="cd-note">An embryo's hand starts like a paddle. Press the button to let PCD act.</p>
      <svg className="cd-svg" viewBox="0 0 440 270" role="img"
        aria-label={gone ? "Cells between the fingers have died, so the fingers are separate" : "Embryo hand with cells filling the gaps between the fingers"}>
        <rect x="50" y="170" width="340" height="80" rx="30" fill="#fde7d4" stroke="#c2845a" strokeWidth="2" />
        {fx.slice(0, 4).map((x, k) => (
          <g key={k} style={{ transition: "opacity 1.2s", opacity: gone ? 0 : 1 }}>
            <rect x={x + 40} y="70" width="30" height="110" fill="#fdba74" stroke="#ea580c" strokeDasharray="3 3" />
            <circle cx={x + 55} cy="95" r="6" fill="#ea580c" />
            <circle cx={x + 55} cy="125" r="6" fill="#ea580c" />
            <circle cx={x + 55} cy="155" r="6" fill="#ea580c" />
          </g>
        ))}
        {fx.map((x, k) => (
          <rect key={k} x={x} y="40" width="40" height="150" rx="20" fill="#fde7d4" stroke="#c2845a" strokeWidth="2" />
        ))}
      </svg>
      <div className="cd-row" style={{ justifyContent: "center" }}>
        <button className="cd-btn" onClick={() => setGone(!gone)}>{gone ? "Reset" : "Let PCD act"}</button>
      </div>
      <div className="cd-callout" aria-live="polite">
        {gone
          ? "The cells between the digits have died by PCD, so the fingers separate. Without PCD we would have webbed hands."
          : "The orange cells between the fingers are about to be eliminated."}
      </div>
      <details className="cd-beyond">
        <summary>Meet a scientist: Gottlieb Haberlandt</summary>
        <p>In 1902, the Austrian botanist Gottlieb Haberlandt proposed that any living plant cell, even a fully mature cell from a permanent tissue, can develop into a complete plant if it is given suitable nutrients and favourable conditions. This special ability is called totipotency. His idea laid the foundation for Plant Tissue Culture Technology.</p>
      </details>
      <details className="cd-beyond">
        <summary>Threads of curiosity: how do cancer cells grow and spread?</summary>
        <p>Normal cells grow, age and die in a controlled manner. Sometimes this system breaks down, and abnormal cells grow and divide uncontrollably. This forms tumours, which may be benign or malignant. Cancerous tumours can invade nearby tissues and even spread to other parts of the body to form new tumours.</p>
      </details>
    </>
  );
}

/* ---------- 5. Quiz ---------- */
const QS = [
  { q: "Who stated that new cells are formed only from pre-existing cells?", o: ["Schleiden", "Schwann", "Rudolf Virchow"], a: 2 },
  { q: "What is contact inhibition?", o: ["Cells stop dividing when they touch neighbours", "Cells divide faster when they touch", "Cells die when they touch"], a: 0 },
  { q: "Why do cancer cells form tumours?", o: ["They lose contact inhibition and keep dividing", "They stop dividing", "They have no nucleus"], a: 0 },
  { q: "What does Programmed Cell Death help form in a developing embryo?", o: ["Blood", "Separate fingers", "Hair"], a: 1 },
];
function Quiz() {
  const [pick, setPick] = useState({});
  const done = Object.keys(pick).length === QS.length;
  const score = QS.filter((q, i) => pick[i] === q.a).length;
  return (
    <>
      {QS.map((q, i) => (
        <div key={i} style={{ marginBottom: 12 }}>
          <p className="cd-lead"><strong>{i + 1}.</strong> {q.q}</p>
          <div className="cd-opts">
            {q.o.map((t, j) => {
              const cls = pick[i] === undefined ? "" : j === q.a ? " right" : pick[i] === j ? " wrong" : "";
              return <button key={j} className={"cd-opt" + cls} disabled={pick[i] !== undefined} onClick={() => setPick({ ...pick, [i]: j })}>{t}</button>;
            })}
          </div>
        </div>
      ))}
      {done && <div className="cd-score" aria-live="polite">{score} / {QS.length}</div>}
    </>
  );
}

/* ---------- shell ---------- */
const SLIDES = [
  { t: "Cell theory: the unifying principle", C: CellTheory },
  { t: "Do cells grow and reproduce forever?", C: Forever },
  { t: "Contact inhibition and tumours", C: Contact },
  { t: "Ready to go beyond", C: Beyond },
  { t: "Check your understanding", C: Quiz },
];

export default function CellTheory25() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [seen, setSeen] = useState({ 0: true });
  const go = (n) => {
    if (n < 0 || n >= SLIDES.length) return;
    setDir(n > i ? 1 : -1); setI(n); setSeen((s) => ({ ...s, [n]: true }));
  };
  const { t, C } = SLIDES[i];
  return (
    <section className="cd24" aria-label="2.5 Cell Theory">
      <header className="cd-hero">
        <div className="cd-steps" role="tablist" aria-label="Slides">
          {SLIDES.map((s, n) => (
            <button key={n} role="tab" aria-selected={n === i} aria-label={`Slide ${n + 1}: ${s.t}`}
              className={"cd-step" + (n === i ? " now" : seen[n] ? " done" : "")} onClick={() => go(n)} />
          ))}
        </div>
        <h1>2.5 Cell Theory: The Unifying Principle of Biology</h1>
      </header>
      <article className="cd-card" key={i} style={{ "--dir": dir }}>
        <h2>{t}</h2>
        <C />
      </article>
      <nav className="cd-nav">
        <button className="cd-btn cd-ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
        <span className="cd-nav-mid">{i + 1} of {SLIDES.length}</span>
        <button className="cd-btn" disabled={i === SLIDES.length - 1} onClick={() => go(i + 1)}>Next</button>
      </nav>
    </section>
  );
}