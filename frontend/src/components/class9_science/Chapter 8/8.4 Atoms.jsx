import { useState } from "react";
import "./8.4 Atoms.css";

const AMBER = "#f59e0b";
const GREEN = "#34d399";

function Head({ tag, title }) {
  if (tag === "8.4" && title === "Symbols of elements") return null;
  return <h2>{title}</h2>;
}
/* ---------- Dalton's pictorial symbols (simplified from Fig. 8.9) ---------- */

const DAL = [
  ["H", "Hydrogen"], ["C", "Carbon"], ["O", "Oxygen"], ["P", "Phosphorus"],
  ["S", "Sulphur"], ["Fe", "Iron"], ["Cu", "Copper"], ["Pb", "Lead"],
  ["Ag", "Silver"], ["Au", "Gold"], ["Pt", "Platina"], ["Hg", "Mercury"],
];
const INSIDE = { Fe: "I", Cu: "C", Pb: "L", Ag: "S", Pt: "P" };

// drawn on a 60 x 60 grid
function Dalton({ t }) {
  const w = { fill: "none", stroke: "#fff", strokeWidth: 3, strokeLinecap: "round" };
  return (
    <>
      <circle {...w} cx="30" cy="30" r="24" fill={t === "C" ? "#fff" : "none"} />
      {t === "H" && <circle cx="30" cy="30" r="4" fill="#fff" />}
      {t === "P" && <path {...w} d="M30 16v28M16 30h28" />}
      {t === "S" && <path {...w} d="M20 20l20 20M40 20L20 40" />}
      {t === "Au" && (
        <>
          <circle {...w} cx="30" cy="30" r="11" />
          <circle cx="30" cy="30" r="3" fill="#fff" />
        </>
      )}
      {t === "Hg" && <path {...w} d="M16 34q7-10 14 0t14 0" />}
      {INSIDE[t] && <text x="30" y="40" style={{ fontSize: 28 }}>{INSIDE[t]}</text>}
    </>
  );
}

/* ---------- slide 1: meet Dalton's symbols, then guess them ---------- */

const ORDER = [5, 0, 9, 7, 11, 3];

function Gallery() {
  const [sel, setSel] = useState(0);
  const [mode, setMode] = useState("learn");
  const [q, setQ] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);

  const guess = mode === "guess";
  const done = guess && q >= ORDER.length;
  const qi = ORDER[Math.min(q, ORDER.length - 1)];
  const idx = guess ? qi : sel;
  const base = [qi, (qi + 4) % 12, (qi + 8) % 12];
  const opts = base.map((_, i) => base[(i + q) % 3]);

  const go = (m) => {
    setMode(m);
    setQ(0);
    setPick(null);
    setScore(0);
  };
  const answer = (j) => {
    setPick(j);
    if (j === qi) setScore((s) => s + 1);
  };

  return (
    <>
      <Head tag="8.4" title="Symbols of elements" />
      <p>
        John Dalton wanted a standard way to write elements. In 1803 he introduced the first pictorial symbols. Meet
        them, then test yourself.
      </p>
      <div className="p84-lab">
        <div className="p84-row">
          <button className={"p84-chip" + (!guess ? " on" : "")} onClick={() => go("learn")}>Learn</button>
          <button className={"p84-chip" + (guess ? " on" : "")} onClick={() => go("guess")}>Guess</button>
        </div>

        <svg className="p84-scene" viewBox="0 0 400 210" role="img" aria-label="Dalton symbol">
          {!done && (
            <g key={mode + idx + q} className="p84-pop">
              <g transform="translate(125 18) scale(2.5)"><Dalton t={DAL[idx][0]} /></g>
            </g>
          )}
          <text x="200" y="200" style={{ fontSize: 16 }}>
            {done ? `You scored ${score} / ${ORDER.length}` : guess ? "Which element is this?" : `${DAL[idx][1]} (${DAL[idx][0]})`}
          </text>
        </svg>

        {!guess && (
          <div className="p84-grid">
            {DAL.map(([s, n], i) => (
              <button key={s} className={"p84-tile" + (sel === i ? " on" : "")} onClick={() => setSel(i)} aria-label={n}>
                <svg viewBox="0 0 60 60"><Dalton t={s} /></svg>
              </button>
            ))}
          </div>
        )}

        {guess && !done && (
          <>
            <div className="p84-row">
              {opts.map((o) => (
                <button
                  key={o}
                  className={"p84-chip" + (pick !== null && o === qi ? " on" : "")}
                  disabled={pick !== null}
                  onClick={() => answer(o)}
                >
                  {DAL[o][1]}
                </button>
              ))}
            </div>
            {pick !== null && (
              <div className="p84-row">
                <span>{pick === qi ? "Correct!" : `Not quite. It is ${DAL[qi][1]}.`}</span>
                <button className="p84-btn" onClick={() => { setQ(q + 1); setPick(null); }}>Next</button>
              </div>
            )}
          </>
        )}
        {done && (
          <div className="p84-row">
            <button className="p84-btn" onClick={() => go("guess")}>Play again</button>
          </div>
        )}

        <div className="p84-box">
          {guess
            ? "Look at the shape inside the circle. Letters inside a circle are the first letter of the English name."
            : "Tap any symbol. Pictures were slow to draw and hard to print, so scientists needed something simpler."}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 2: from pictures to letters ---------- */

const EVO = [
  { name: "Iron", sym: "Fe", latin: "Ferrum", keys: [0, 1] },
  { name: "Copper", sym: "Cu", latin: "Cuprum", keys: [0, 1] },
  { name: "Lead", sym: "Pb", latin: "Plumbum", keys: [0, 4] },
  { name: "Silver", sym: "Ag", latin: "Argentum", keys: [0, 1] },
];
const BTN = ["Show Berzelius's idea", "Pick the key letters", "Write the symbol", "Start again"];

function Evolve() {
  const [i, setI] = useState(0);
  const [stage, setStage] = useState(0);
  const e = EVO[i];

  const msg = [
    `Dalton drew ${e.name.toLowerCase()} as a picture, a circle with ${e.name[0]} inside.`,
    "In 1813 Berzelius suggested using letters taken from the Latin name of the element.",
    "Keep the first letter and add one more letter to make the symbol. The first is a capital, the second is small.",
    `${e.sym} is the symbol of ${e.name.toLowerCase()}. Today the IUPAC approves element names and symbols, so scientists everywhere write it the same way.`,
  ][stage];

  return (
    <>
      <Head tag="8.4" title="From pictures to letters" />
      <p>In 1813 Berzelius replaced Dalton's drawings with letters from Latin names. Follow one element through the change.</p>
      <div className="p84-lab">
        <div className="p84-row">
          {EVO.map((x, j) => (
            <button key={x.name} className={"p84-chip" + (i === j ? " on" : "")} onClick={() => { setI(j); setStage(0); }}>
              {x.name}
            </button>
          ))}
        </div>

        <svg className="p84-scene" viewBox="0 0 400 210" role="img" aria-label="Symbol evolving from picture to letters">
          <g
            className="p84-spot"
            style={{ transform: `translate(${stage === 0 ? 170 : 24}px, ${stage === 0 ? 50 : 60}px)` }}
          >
            <Dalton t={e.sym} />
            <text x="30" y="82" className="p84-sm">{stage === 0 ? "Dalton, 1803" : e.name}</text>
          </g>

          {stage >= 1 && (
            <g key={i}>
              <text x="262" y="68" className="p84-sm">Latin name: {e.latin}</text>
              {e.latin.split("").map((ch, k) => {
                const hi = stage >= 2 && e.keys.includes(k);
                return (
                  <text
                    key={k}
                    x={150 + k * 28 + 14}
                    y="108"
                    className="p84-let p84-pop"
                    style={{
                      animationDelay: `${k * 0.07}s`,
                      fontSize: hi ? 32 : 22,
                      opacity: stage >= 2 && !hi ? 0.3 : 1,
                      fill: hi ? AMBER : "#fff",
                    }}
                  >
                    {ch}
                  </text>
                );
              })}
            </g>
          )}

          {stage >= 3 && (
            <g className="p84-pop">
              <text x="262" y="165" style={{ fontSize: 46, fill: GREEN }}>{e.sym}</text>
              <text x="262" y="195" className="p84-sm">Approved by IUPAC</text>
            </g>
          )}
        </svg>

        <div className="p84-row">
          <button className="p84-btn" onClick={() => setStage((stage + 1) % 4)}>{BTN[stage]}</button>
        </div>
        <div className="p84-box">{msg}</div>
      </div>
    </>
  );
}

/* ---------- slide 3: capital first, small second ---------- */

const CASES = [
  { name: "Cobalt", sym: "Co", clash: "CO is not cobalt. It means carbon (C) joined with oxygen (O)." },
  { name: "Aluminium", sym: "Al", clash: "AL is not a symbol. The second letter must be small." },
  { name: "Calcium", sym: "Ca", clash: "CA is not a symbol. The second letter must be small." },
  { name: "Silicon", sym: "Si", clash: "SI is not a symbol. The second letter must be small." },
];

function CaseRule() {
  const [i, setI] = useState(0);
  const [up, setUp] = useState([true, true]);
  const [fixed, setFixed] = useState({});
  const c = CASES[i];
  const shown = c.sym.split("").map((ch, j) => (up[j] ? ch.toUpperCase() : ch.toLowerCase()));
  const ok = up[0] && !up[1];

  const flip = (j) => {
    const n = [...up];
    n[j] = !n[j];
    setUp(n);
    if (n[0] && !n[1]) setFixed((f) => ({ ...f, [i]: true }));
  };

  let msg = `${shown.join("")} is the correct symbol for ${c.name.toLowerCase()}.`;
  if (!up[0]) msg = "The first letter of a symbol is always a capital letter.";
  else if (up[1]) msg = c.clash;

  return (
    <>
      <Head tag="8.4" title="Capital first, small second" />
      <p>The first letter of a symbol is a capital and the second letter, if there is one, is small. Tap each letter to flip its case.</p>
      <div className="p84-lab">
        <div className="p84-row">
          {CASES.map((x, j) => (
            <button key={x.name} className={"p84-chip" + (i === j ? " on" : "")} onClick={() => { setI(j); setUp([true, true]); }}>
              {x.name}
            </button>
          ))}
        </div>
        <p className="p84-score">Write the symbol for {c.name.toLowerCase()}</p>
        <div className="p84-keys">
          {shown.map((ch, j) => (
            <button key={j} className={"p84-key" + (ok ? " ok" : "")} onClick={() => flip(j)} aria-label={`Flip case of ${ch}`}>
              {ch}
            </button>
          ))}
        </div>
        <div key={shown.join("")} className={"p84-res " + (ok ? "good" : "bad")}>{msg}</div>
        <div className="p84-score">Fixed {Object.keys(fixed).length} / {CASES.length}</div>
      </div>
    </>
  );
}

/* ---------- slide 4: Table 8.2 explorer ---------- */

const EL = [
  ["Aluminium", "Al", "f"], ["Argon", "Ar", "f"], ["Barium", "Ba", "f"], ["Boron", "B", "f"], ["Bromine", "Br", "f"],
  ["Calcium", "Ca", "f"], ["Carbon", "C", "f"], ["Chlorine", "Cl", "l"], ["Cobalt", "Co", "f"],
  ["Copper", "Cu", "x", "Cuprum"], ["Fluorine", "F", "f"], ["Gold", "Au", "x", "Aurum"], ["Hydrogen", "H", "f"],
  ["Iodine", "I", "f"], ["Iron", "Fe", "x", "Ferrum"], ["Lead", "Pb", "x", "Plumbum"], ["Magnesium", "Mg", "l"],
  ["Neon", "Ne", "f"], ["Nitrogen", "N", "f"], ["Oxygen", "O", "f"], ["Potassium", "K", "x", "Kalium"],
  ["Silicon", "Si", "f"], ["Silver", "Ag", "x", "Argentum"], ["Sodium", "Na", "x", "Natrium"],
  ["Sulfur", "S", "f"], ["Uranium", "U", "f"], ["Zinc", "Zn", "l"],
];
const FILTERS = [
  ["all", "All"],
  ["f", "First letter(s)"],
  ["l", "Later letter"],
  ["x", "Latin name"],
];

function Explorer() {
  const [flt, setFlt] = useState("all");
  const [sel, setSel] = useState(null);
  const shown = EL.filter((e) => flt === "all" || e[2] === flt).length;
  const e = sel === null ? null : EL[sel];

  const why = (x) =>
    x[2] === "f"
      ? `${x[1]} comes from the first letter or first two letters of ${x[0]}.`
      : x[2] === "l"
      ? `${x[1]} uses the first letter of ${x[0]} plus a later letter that is not the second.`
      : `${x[1]} comes from the Latin name ${x[3]}, not from the English name ${x[0]}.`;

  return (
    <>
      <Head tag="Table 8.2" title="Names and symbols of common elements" />
      <p>Filter the table by how each symbol is formed, then tap an element to see why it is written that way.</p>
      <div className="p84-lab">
        <div className="p84-row">
          {FILTERS.map(([k, label]) => (
            <button key={k} className={"p84-chip" + (flt === k ? " on" : "")} onClick={() => setFlt(k)}>{label}</button>
          ))}
        </div>
        <div className="p84-score">Showing {shown} of {EL.length}</div>
        <div className="p84-grid">
          {EL.map((x, i) => (
            <button
              key={x[1]}
              className={"p84-el " + x[2] + (flt !== "all" && flt !== x[2] ? " dim" : "") + (sel === i ? " sel" : "")}
              onClick={() => setSel(i)}
            >
              <b>{x[1]}</b>
              <span>{x[0]}</span>
            </button>
          ))}
        </div>
        <div className="p84-box">
          {e ? (
            <>
              <b>{e[0]} ({e[1]})</b>
              {why(e)}
            </>
          ) : (
            "Tap an element tile."
          )}
        </div>
        <div className="p84-meet">
          Some symbols come from other languages too. Hg for mercury is from the Greek hydrargyros, and W for tungsten is from the German wolfram.
        </div>
      </div>
    </>
  );
}

/* ---------- slide 5: quiz ---------- */

const QS = [
  { q: "Who introduced the first pictorial symbols for elements in 1803?", o: ["Dalton", "Berzelius", "IUPAC"], a: 0, why: "John Dalton drew the first pictorial symbols." },
  { q: "Which is the correct symbol for cobalt?", o: ["CO", "Co", "co"], a: 1, why: "The first letter is a capital and the second is small. CO would mean carbon and oxygen." },
  { q: "The symbol Fe for iron comes from which name?", o: ["Ferrum (Latin)", "Iron (English)", "Wolfram (German)"], a: 0, why: "Fe comes from the Latin name ferrum." },
  { q: "Which symbol uses the first letter plus a later letter that is not the second?", o: ["Ca", "Cl", "Ne"], a: 1, why: "Chlorine is Cl: the C and then the l from later in the name." },
  { q: "Who approves the names and symbols of elements today?", o: ["Dalton", "Berzelius", "IUPAC"], a: 2, why: "IUPAC approves them so scientists everywhere use the same ones." },
];

function Quiz() {
  const [pick, setPick] = useState(Array(QS.length).fill(null));
  const score = pick.filter((p, i) => p === QS[i].a).length;
  const answered = pick.filter((p) => p !== null).length;

  return (
    <>
      <Head tag="Quiz" title="Check what you learned" />
      <div className="p84-lab">
        <div className="p84-score">Score: {score} / {QS.length}</div>
        {QS.map((x, i) => (
          <div className="p84-q" key={i}>
            <div className="p84-qt">
              <span className="p84-num">{i + 1}</span>
              <b>{x.q}</b>
            </div>
            <div className="p84-opts">
              {x.o.map((t, j) => {
                const chosen = pick[i] !== null;
                const cls = chosen ? (j === x.a ? " ok" : pick[i] === j ? " bad" : "") : "";
                return (
                  <button
                    key={j}
                    className={"p84-opt" + cls}
                    disabled={chosen}
                    onClick={() => setPick((o) => o.map((v, n) => (n === i ? j : v)))}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            {pick[i] !== null && <p className="p84-why">{x.why}</p>}
          </div>
        ))}
        {answered === QS.length && (
          <div className="p84-def">
            {score === QS.length ? "Perfect! You know how element symbols are written." : "Good effort. Revisit the slides you missed and try again."}
          </div>
        )}
        <div className="p84-row">
          <button className="p84-btn" onClick={() => setPick(Array(QS.length).fill(null))}>Try again</button>
        </div>
      </div>
    </>
  );
}

/* ---------- main ---------- */

const SLIDES = [
  ["Dalton's symbols", Gallery],
  ["Pictures to letters", Evolve],
  ["Capital and small letters", CaseRule],
  ["Table 8.2", Explorer],
  ["Quiz", Quiz],
];

export default function Atoms84() {
  const [i, setI] = useState(0);
  const [title, Cur] = SLIDES[i];

  return (
    <div className="p84-page">
      <header className="p84-hero">
        <h1>8.4 Symbols of Elements</h1>
        <p>{title} </p>
      </header>
      <div className="p84-bars">
        {SLIDES.map(([t], j) => (
          <button key={t} className={j === i ? "on" : ""} onClick={() => setI(j)} aria-label={t} />
        ))}
      </div>

      <Cur key={i} />

      <div className="p84-foot">
        <button className="p84-btn" onClick={() => setI(i - 1)} disabled={i === 0}>Back</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="p84-btn" onClick={() => setI(i + 1)} disabled={i === SLIDES.length - 1}>Next</button>
      </div>
    </div>
  );
}