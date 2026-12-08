import { useState, useEffect, useRef } from "react";
import LottieModule from "lottie-react"
import "./2.4 Cell.css";
import cellDivisionAnim from "../asset/Cell_Division_Cycle_Textbook_Diagram_v1.json";
import mitosisAnim from "../asset/Mitosis.json";
import meiosisAnim from "../asset/Meiosis.json";
import onionAnim from "../asset/Onion_Root_Tip_Science_Lab_v1.json";

const Lottie = LottieModule.default || LottieModule;
/* ---------- Lottie box (hides itself if the JSON is missing) ---------- */
function LottieBox({ data, label }) {
  const ref = useRef(null);
  const replay = () => ref.current && ref.current.goToAndPlay(0, true);
  return (
    <>
      <div className="cd-lottie" role="img" aria-label={label}>
        <div className="cd-layer">
          <Lottie lottieRef={ref} animationData={data} loop={false} />
        </div>
      </div>
      <div className="cd-row" style={{ justifyContent: "center" }}>
        <button className="cd-btn cd-ghost" onClick={replay}>Replay</button>
      </div>
    </>
  );
}
function StepAnim({ data, steps, max }) {
  const [i, setI] = useState(0);
  const ref = useRef(null);

  // 1. play: runs the frames for the current step
  const play = () => {
    if (!ref.current) return;
    const [s, e] = steps[i];
    ref.current.playSegments([s, e - 1], true);
  };

  // 2. hold: keeps the last frame on screen when the step finishes
  const hold = () => {
    if (!ref.current) return;
    ref.current.goToAndStop(steps[i][1] - 1, true);
  };

  // 3. play again whenever the step changes
  useEffect(() => { play(); }, [i]);

  return (
    <>
      <div className="cd-anim" role="img" aria-label={steps[i][2]} style={max ? { maxWidth: max, margin: "8px auto" } : undefined}>
        <Lottie
          lottieRef={ref}
          animationData={data}
          loop={false}
          autoplay={false}
          onDOMLoaded={play}
          onComplete={hold}
        />
      </div>
      <div className="cd-callout"><b>Step {i + 1}.</b> {steps[i][2]}</div>
      <div className="cd-row">
        <button className="cd-btn cd-ghost" disabled={!i} onClick={() => setI(i - 1)}>Back</button>
        <button className="cd-btn" disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>Next step</button>
        <button className="cd-btn cd-ghost" onClick={play}>Replay</button>
      </div>
    </>
  );
}
function FullAnim({ data, label }) {
  const ref = useRef(null);
  const last = (data.op || 1) - 1;

  const replay = () => ref.current && ref.current.goToAndPlay(0, true);
  const hold = () => ref.current && ref.current.goToAndStop(last, true);

  return (
    <>
      <div className="cd-anim" role="img" aria-label={label}>
        <Lottie
          lottieRef={ref}
          animationData={data}
          loop={false}
          autoplay={true}
          onComplete={hold}
        />
      </div>
      <div className="cd-row" style={{ justifyContent: "center" }}>
        <button className="cd-btn cd-ghost" onClick={replay}>Replay</button>
      </div>
    </>
  );
}
/* ---------- small SVG helpers ---------- */
const CA = "var(--cd-chr-a)", CB = "var(--cd-chr-b)";
function Chromo({ x, y, c, dbl }) {
  return (
    <g>
      <rect x={x} y={y} width="8" height="26" rx="4" fill={c} />
      {dbl && <rect x={x + 10} y={y} width="8" height="26" rx="4" fill={c} />}
    </g>
  );
}
function CellSet({ cells }) {
  return (
    <>
      {cells.map((c, i) => {
        const n = c.chr.length, w = c.dbl ? 28 : 18, x0 = c.cx - (n * w) / 2 + (c.dbl ? 4 : 0);
        return (
          <g key={i} className="cd-pop">
            <circle cx={c.cx} cy={c.cy} r={c.r} fill="var(--cd-cell)" className="cd-shape" />
            {c.chr.map((col, j) => (
              <Chromo key={j} x={x0 + j * w} y={c.cy - 13} c={col} dbl={c.dbl} />
            ))}
          </g>
        );
      })}
    </>
  );
}

/* ---------- 1. Why cells divide ---------- */
const WHY = [
  { id: "grow", t: "Grow", d: "A cell can only grow to a certain size. The body grows bigger because cells divide to make more cells." },
  { id: "replace", t: "Replace", d: "Every day, hundreds of billions of cells are replaced, almost 1 per cent of all cells. Skin cells divide all the time." },
  { id: "repair", t: "Repair", d: "A small cut heals and hair grows back because cells divide to replace the old, dead or damaged ones." },
];
const MITO = [
  [0, 45, "One parent cell with its nucleus and 2 chromosomes."],
  [45, 90, "The chromosomes copy themselves and line up."],
  [90, 135, "The cell divides into two daughter cells."],
  [135, 179, "Two identical daughter cells, each with the same chromosomes as the parent."],
];
const MEIO = [
  [0, 54, "One parent cell with 4 chromosomes."],
  [54, 108, "The chromosomes copy themselves and pair up."],
  [108, 162, "First division: two cells, each with half the chromosomes."],
  [162, 216, "Second division: the chromosomes pull apart."],
  [216, 269, "Four cells (gametes), each with half the parent's chromosomes."],
];
function Why() {
  const [k, setK] = useState("grow");
  
  const cur = WHY.find((w) => w.id === k);
  return (
    <>
      <p className="cd-lead">When you get a small cut, it heals after a few days. When hair falls out, new hair grows back. How does this happen?</p>
    <LottieBox data={cellDivisionAnim} label="A cell dividing into two new cells" />
      
      <p className="cd-note">Cells divide to…</p>
      <div className="cd-row" role="group" aria-label="Reasons cells divide">
        {WHY.map((w) => (
          <button key={w.id} className={"cd-chip" + (k === w.id ? " on" : "")} aria-pressed={k === w.id} onClick={() => setK(w.id)}>{w.t}</button>
        ))}
      </div>
      <div className="cd-callout" aria-live="polite">{cur.d}</div>
    </>
  );
}

/* ---------- 2. Activity 2.5 ---------- */
const ACT = [
  "Take a jar and fill it up with plain water.",
  "Place an onion bulb over the jar so its base is immersed in the water.",
  "Leave it for 5–6 days and watch the roots grow. Cut 2–3 cm of the fresh roots and put them in aceto-alcohol (glacial acetic acid : ethanol = 1 : 3). Keep them there for 24 hours, then move them to 70% ethanol to preserve them.",
  "Take one or two preserved roots, wash them in water and place them on a clean slide.",
  "Add one drop of dilute hydrochloric acid (HCl) to soften the tissue. After 10–15 minutes, rinse the roots and add 2–3 drops of acetocarmine stain.",
  "Leave the slide for 5–10 minutes, then warm it gently over a spirit lamp (with caution).",
  "Cut the tip of the root, put it on the slide with a coverslip and gently squash it with your thumb to spread the cells.",
  "Observe the slide under a microscope.",
];
const ONION = ACT.map((t, i) => [i * 75, (i + 1) * 75, t]);
function Activity() {
  return (
    <>
      <p className="cd-lead">Activity 2.5: let us enhance our skills. Follow the setup step by step. Do this with your teacher, since it uses acid and a flame.</p>
      <StepAnim data={onionAnim} steps={ONION} max={340} />
    </>
  );
}

/* ---------- 3. Root tip cells ---------- */
const PHASES = [
  "This cell is not dividing right now. Its nucleus is clear.",
  "The chromosomes are getting ready as thread-like strands.",
  "The chromosomes line up across the middle of the cell.",
  "The chromosomes are pulled apart to the two ends.",
  "The cell is splitting into two new cells.",
];
const GRID = [0, 1, 2, 0, 3, 4, 0, 2, 1, 0];
function PhaseArt({ p, cx, cy }) {
  const d = (x, y, k) => <rect key={k} x={cx + x - 3} y={cy + y - 12} width="6" height="24" rx="3" fill={k % 2 ? CB : CA} />;
  if (p === 0) return <circle cx={cx} cy={cy} r="18" fill="var(--cd-nuc)" />;
  if (p === 1) return <>{[-18, -6, 6, 18].map((x, k) => <path key={k} d={`M${cx + x} ${cy - 14} q8 14 0 28`} stroke={k % 2 ? CB : CA} strokeWidth="5" fill="none" strokeLinecap="round" />)}</>;
  if (p === 2) return <>{[-21, -7, 7, 21].map((x, k) => d(x, 0, k))}</>;
  if (p === 3) return <>
    {[-26, 26].map((y) => [-14, 0, 14].map((x, k) => <rect key={x + "" + y} x={cx + x - 3} y={cy + y - 6} width="6" height="12" rx="3" fill={k % 2 ? CB : CA} />))}</>;
  return <>
    {[-20, 20].map((y) => <circle key={y} cx={cx} cy={cy + y} r="11" fill="var(--cd-nuc)" />)}
    <line x1={cx - 40} x2={cx + 40} y1={cy} y2={cy} stroke="var(--cd-ink)" strokeOpacity="0.5" strokeDasharray="4 4" /></>;
}
function RootTip() {
  const [sel, setSel] = useState(null);
  const [seen, setSeen] = useState({});
  const pick = (i) => { setSel(i); setSeen((s) => ({ ...s, [GRID[i]]: true })); };
  const found = Object.keys(seen).length;
  return (
    <>
      <p className="cd-lead">This is what you see through the microscope in a growing onion root tip. Tap different cells to find out what each one is doing.</p>
      <svg className="cd-svg" viewBox="0 0 600 260" role="group" aria-label="Cells from an onion root tip">
        {GRID.map((p, i) => {
          const col = i % 5, row = Math.floor(i / 5), cx = 62 + col * 119, cy = 70 + row * 120;
          return (
            <g key={i} className={"cd-tap" + (sel === i ? " cd-hot" : "")} tabIndex={0} role="button"
              aria-label={`Cell ${i + 1}: ${PHASES[p]}`}
              onClick={() => pick(i)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick(i))}>
              <rect x={cx - 52} y={cy - 52} width="104" height="104" rx="14" fill="var(--cd-cell)" className="cd-shape" />
              <PhaseArt p={p} cx={cx} cy={cy} />
            </g>
          );
        })}
      </svg>
      <div className="cd-callout" aria-live="polite">{sel === null ? "Tap a cell to begin." : PHASES[GRID[sel]]}</div>
      <p className="cd-note">Stages found: {found} of 5. These cells look different because they are at different stages of cell division.</p>
    </>
  );
}

/* ---------- 4. Two types of division ---------- */
const SORT = [
  { t: "Heals a cut on your skin", a: "mitosis" },
  { t: "Makes sperm and egg cells", a: "meiosis" },
  { t: "Helps a seedling grow taller", a: "mitosis" },
  { t: "Creates variation among children", a: "meiosis" },
];
function TwoTypes() {
  const [ans, setAns] = useState({});
  const right = SORT.filter((s, i) => ans[i] === s.a).length;
  return (
    <>
      <p className="cd-lead">Cell division is how new cells form from pre-existing cells. It lets living things grow, repair damaged tissue and reproduce. There are two major types: <strong>mitosis</strong> and <strong>meiosis</strong>.</p>
      <p className="cd-note">Sort each job by choosing the type of division behind it.</p>
      {SORT.map((s, i) => (
        <div key={i} className={"cd-sort " + (ans[i] ? (ans[i] === s.a ? "cd-ok" : "cd-no") : "")}>
          <span>{s.t}</span>
          {["mitosis", "meiosis"].map((m) => (
            <button key={m} className={"cd-chip" + (ans[i] === m ? " on" : "")} onClick={() => setAns({ ...ans, [i]: m })}>{m[0].toUpperCase() + m.slice(1)}</button>
          ))}
        </div>
      ))}
      <div className="cd-callout" aria-live="polite">
        {Object.keys(ans).length < SORT.length ? "Mitosis: normal growth, repair, maintenance and asexual reproduction. Meiosis: sexual reproduction, which gives genetic diversity." : `You matched ${right} of ${SORT.length}.`}
      </div>
    </>
  );
}

/* ---------- 5. Mitosis ---------- */
function Mitosis() {
  return (
    <>
      <p className="cd-lead">Every human begins as a single fertilised egg. This one cell divides again and again to form trillions of cells. Mitosis is the most common type of cell division.</p>
      <p className="cd-lead">
        In mitosis, one parent cell with its nucleus and 2 chromosomes copies its chromosomes, and they line up in the middle of the cell. The cell then divides into two daughter cells. The result is two identical cells, each with the same chromosomes as the parent.
      </p>
      <FullAnim data={mitosisAnim} label="Mitosis: one cell dividing into two identical cells" />
      <div className="cd-callout">Mitosis makes two genetically identical daughter cells. Each has the same DNA and the same number of chromosomes as the parent, so genetic information stays the same across body cells.</div>
    </>
  );
}

/* ---------- 6. Meiosis ---------- */
function Meiosis() {
  return (
    <>
      <p className="cd-lead">Meiosis happens only in the cells of reproductive organs. It makes gametes: sperm in the testes, eggs in the ovaries; pollen in the anthers, eggs in the ovaries of a plant.</p>
      <p className="cd-lead">
        A parent cell with 4 chromosomes copies its chromosomes, and they pair up. In the first division, it splits into two cells, each with half the chromosomes. In the second division, the chromosomes pull apart. The result is four cells (gametes), each with half the parent's chromosomes.
      </p>
      <FullAnim data={meiosisAnim} label="Meiosis: one cell dividing into four gametes" />
      <div className="cd-callout">Each gamete has half the DNA of the parent cell. At fertilisation, two gametes join and the full chromosome number is restored. This is why children resemble their parents but are not exactly the same.</div>
      <details className="cd-beyond">
        <summary>Meet a scientist: Arun Kumar Sharma</summary>
        <p>A famous Indian botanist known for his work on chromosomes, plant taxonomy, evolution and cytology. He invented useful lab methods to study chromosomes in plants and received the Shanti Swarup Bhatnagar award and the Padma Bhushan.</p>
      </details>
    </>
  );
}

/* ---------- 7. Compare ---------- */
const ROWS = [
  ["Where it happens", "Body cells", "Cells of reproductive organs"],
  ["Divisions", "1", "2"],
  ["Cells produced", "2", "4"],
  ["Chromosomes in new cells", "Same as parent", "Half of parent"],
  ["Daughter cells", "Genetically identical", "Show variation"],
  ["Purpose", "Growth, repair, maintenance", "Sexual reproduction"],
];
function Compare() {
  const [lit, setLit] = useState(null);
  return (
    <>
      <p className="cd-lead">Tap any cell of the table to highlight it.</p>
      <div style={{ overflowX: "auto" }}>
        <table className="cd-table">
          <thead><tr><th scope="col"> </th><th scope="col">Mitosis</th><th scope="col">Meiosis</th></tr></thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={i}>
                <th scope="row">{r[0]}</th>
                {[1, 2].map((c) => (
                  <td key={c} className={lit === i + "-" + c ? "lit" : ""}>
                    <button className="cd-cellbtn" onClick={() => setLit(i + "-" + c)}>{r[c]}</button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cd-callout"><strong>When division goes wrong.</strong> An error in mitosis can cause uncontrolled cell divisions, which can lead to tumours and an abnormal number of chromosomes in body cells. An error in meiosis can cause genetic disorders, and may also cause pregnancy loss or reduced fertility.</div>
      <details className="cd-beyond">
        <summary>Bridging science and society: cell culture</summary>
        <p>Scientists grow plant and animal cells outside the body in a nutrient-rich medium. To keep cells healthy, the right temperature, acidic or alkaline conditions and moisture are controlled in sterile conditions. Cell culture is vital for studying how cells work and for making biochemicals, food, medicines and vaccines.</p>
      </details>
    </>
  );
}

/* ---------- 8. Pause, ponder and quiz ---------- */
const QS = [
  { q: "Why do the cells in an onion root tip look different from one another under the microscope?", o: ["They come from different onions", "They are at different stages of cell division", "The stain colours them randomly"], a: 1 },
  { q: "A cell divides by mitosis. How do its two daughter cells compare with it?", o: ["Same DNA, same number of chromosomes", "Half the chromosomes", "Different DNA"], a: 0 },
  { q: "Which cells are made by meiosis?", o: ["Skin cells", "Sperm and egg cells", "Root hair cells"], a: 1 },
  { q: "Pause and ponder: skin cells started dividing by meiosis instead of mitosis. What would happen to a cut?", o: ["It would heal faster", "It would not heal properly, since new cells would have half the chromosomes", "Nothing would change"], a: 1 },
];
function Quiz() {
  const [pick, setPick] = useState({});
  const [show, setShow] = useState(false);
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
      <details className="cd-beyond" open={show} onToggle={(e) => setShow(e.target.open)}>
        <summary>Pause and ponder: why many small mitochondria, not one giant one?</summary>
        <p>Many small organelles give more total surface area for the volume. A cell also cannot grow beyond a certain size, because its surface can only exchange so much with its surroundings. Many small units can sit near where energy is needed and work in parallel.</p>
      </details>
    </>
  );
}

/* ---------- shell ---------- */
const SLIDES = [
  { t: "Why do cells divide?", C: Why },
  { t: "Activity 2.5: onion root tip", C: Activity },
  { t: "Cells at different stages", C: RootTip },
  { t: "Two kinds of cell division", C: TwoTypes },
  { t: "Mitosis", C: Mitosis },
  { t: "Meiosis", C: Meiosis },
  { t: "Mitosis and meiosis compared", C: Compare },
  { t: "Check your understanding", C: Quiz },
];

export default function CellDivision24() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [seen, setSeen] = useState({ 0: true });
  const go = (n) => {
    if (n < 0 || n >= SLIDES.length) return;
    setDir(n > i ? 1 : -1); setI(n); setSeen((s) => ({ ...s, [n]: true }));
  };
  const { t, C } = SLIDES[i];
  return (
    <section className="cd24" aria-label="2.4 How do normal cells grow and divide?">
      <header className="cd-hero">
        <div className="cd-steps" role="tablist" aria-label="Slides">
          {SLIDES.map((s, n) => (
            <button key={n} role="tab" aria-selected={n === i} aria-label={`Slide ${n + 1}: ${s.t}`}
              className={"cd-step" + (n === i ? " now" : seen[n] ? " done" : "")} onClick={() => go(n)} />
          ))}
        </div>
        <h1>2.4 How do Normal Cells Grow and Divide?</h1>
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