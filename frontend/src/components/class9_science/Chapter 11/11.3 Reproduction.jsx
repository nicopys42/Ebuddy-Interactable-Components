import { useState } from "react";
import "./11.3 Reproduction.css";

/* ================= helpers ================= */
function Chips({ items, value, onPick }) {
  return (
    <div className="t113-btns">
      {items.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={value === id}
          className={`t113-chip${value === id ? " is-on" : ""}`} onClick={() => onPick(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function Flip({ q, a }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className={`t113-flip${on ? " is-flip" : ""}`} onClick={() => setOn(!on)}>
      <span className="t113-flip-in">
        <span className="t113-face front" aria-hidden={on}><small>Think it over</small><b>{q}</b><em>Think first, then tap</em></span>
        <span className="t113-face back" aria-hidden={!on}>{a}</span>
      </span>
    </button>
  );
}

function Fish({ x, y, body, fin, flip }) {
  return (
    <g transform={`translate(${x} ${y})${flip ? " scale(-1 1)" : ""}`}>
      <path d="M-22 0L-40 -11L-40 11Z" fill={fin} stroke="#1e293b" strokeWidth="1.2">
        <animateTransform attributeName="transform" type="rotate" values="-8 -22 0;8 -22 0;-8 -22 0" dur="0.8s" repeatCount="indefinite" />
      </path>
      <ellipse rx="24" ry="13" fill={body} stroke="#1e293b" strokeWidth="1.3" />
      <path d="M-6 -12Q2 -22 10 -11" fill={fin} stroke="#1e293b" strokeWidth="1" />
      <circle cx="14" cy="-3" r="3" fill="#fff" stroke="#1e293b" /><circle cx="15" cy="-3" r="1.3" fill="#000" />
    </g>
  );
}

/* ================= SLIDE 1 : external vs internal ================= */
const EGGS = [[140, 80, 1], [165, 96, 0], [190, 78, 1], [215, 100, 0], [240, 84, 1], [262, 104, 0], [150, 112, 1], [205, 120, 0]];

function ExternalScene() {
  return (
    <svg key="ext" className="t113-svg" viewBox="0 0 360 200" role="img" aria-label="External fertilisation in water">
      <defs>
        <linearGradient id="t113-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#0ea5e9" /></linearGradient>
      </defs>
      <rect width="360" height="200" fill="url(#t113-water)" />
      <rect y="184" width="360" height="16" fill="#a8a29e" />
      {[30, 320, 340].map((x) => <path key={x} d={`M${x} 184C${x - 8} 160 ${x + 8} 150 ${x} 128`} fill="none" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" />)}
      <Fish x={70} y={80} body="#fb923c" fin="#fdba74" />
      <Fish x={70} y={130} body="#60a5fa" fin="#93c5fd" />
      {EGGS.map(([x, y, kept], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="6" fill="#fde68a" stroke="#a16207" strokeWidth="1.3" opacity="0">
            <animate attributeName="opacity" values="0;1;1" keyTimes="0;0.1;1" dur="1s" begin={`${i * 0.25}s`} fill="freeze" />
            {!kept && <animate attributeName="opacity" values="1;1;0.15" keyTimes="0;0.5;1" dur="6s" begin={`${2 + i * 0.25}s`} fill="freeze" />}
            <animate attributeName="cy" values={`${y};${y + 8};${y}`} dur="3s" repeatCount="indefinite" />
          </circle>
          {!!kept && <circle cx={x} cy={y} r="2.4" fill="#7c3aed" opacity="0">
            <animate attributeName="opacity" from="0" to="1" dur="0.5s" begin={`${3 + i * 0.3}s`} fill="freeze" />
            <animate attributeName="cy" values={`${y};${y + 8};${y}`} dur="3s" repeatCount="indefinite" />
          </circle>}
          <circle r="2" fill="#0f172a" opacity="0">
            <animateMotion dur="2.2s" begin={`${i * 0.25}s`} repeatCount="indefinite" path={`M95 130C130 ${130 - i * 4} ${x - 20} ${y + 24} ${x} ${y}`} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="2.2s" begin={`${i * 0.25}s`} repeatCount="indefinite" />
          </circle>
        </g>
      ))}
      <text x="70" y="40">Female</text>
      <text x="70" y="172">Male</text>
      <text x="230" y="30" fontSize="11">Eggs and sperm meet in the water</text>
    </svg>
  );
}

function InternalScene() {
  const tube = "M24 112C80 100 120 138 180 120S236 108 250 116";
  return (
    <svg className="t113-svg" viewBox="0 0 360 200" role="img" aria-label="Internal fertilisation inside the female body">
      <defs>
        <radialGradient id="t113-body" cx="50%" cy="40%" r="75%"><stop offset="0" stopColor="#ffe8d1" /><stop offset="1" stopColor="#f7b98a" /></radialGradient>
        <radialGradient id="t113-egg" cx="38%" cy="32%" r="80%"><stop offset="0" stopColor="#fffbeb" /><stop offset="1" stopColor="#fbbf24" /></radialGradient>
      </defs>
      <rect width="360" height="200" fill="#ecfccb" />
      <path d="M24 112C24 56 90 30 180 30C270 30 336 58 336 112C336 166 270 192 180 192C90 192 24 168 24 112Z"
        fill="url(#t113-body)" stroke="#9a3412" strokeWidth="2.5" />

      {/* tube the sperm travel through */}
      <path d={tube} fill="none" stroke="#e11d48" strokeWidth="26" strokeLinecap="round" opacity="0.35" />
      <path d={tube} fill="none" stroke="#ffe4e6" strokeWidth="18" strokeLinecap="round" />

      {/* egg and protective ring */}
      <circle cx="272" cy="116" r="30" fill="none" stroke="#16a34a" strokeWidth="2" strokeDasharray="5 4">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx="272" cy="116" r="14" fill="url(#t113-egg)" stroke="#a16207" strokeWidth="2" />
      <circle cx="272" cy="116" r="5" fill="#7c3aed" opacity="0">
        <animate attributeName="opacity" from="0" to="1" dur="0.5s" begin="3.5s" fill="freeze" />
      </circle>
      <circle cx="272" cy="116" r="14" fill="none" stroke="#38bdf8" strokeWidth="3" opacity="0">
        <animate attributeName="r" from="14" to="34" dur="0.9s" begin="3.5s" fill="freeze" />
        <animate attributeName="opacity" values="0;0.9;0" dur="0.9s" begin="3.5s" fill="freeze" />
      </circle>

      {/* sperm with tails */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} opacity="0">
          <ellipse rx="4" ry="2.8" fill="#0f172a" />
          <path d="M-4 0Q-9 -4 -13 0T-22 0" fill="none" stroke="#0f172a" strokeWidth="1.3" strokeLinecap="round" />
          <animateMotion dur="3.4s" begin={`${i * 0.45}s`} fill="freeze" rotate="auto"
            path={`M24 ${112 + (i - 2.5) * 2}C80 ${100 + i * 3} 120 ${136 - i * 2} 180 ${120 + (i - 2.5) * 2}S236 ${108 + i * 2} ${252} ${116 + (i - 2.5) * 3}`} />
          <animate attributeName="opacity" from="0" to="1" dur="0.2s" begin={`${i * 0.45}s`} fill="freeze" />
        </g>
      ))}

      {/* labels */}
      <text x="180" y="58" style={{ fontSize: 12 }}>Inside the female's body</text>
      <path d="M62 152L34 122" stroke="#64748b" strokeWidth="1" fill="none" />
      <text x="66" y="165" style={{ textAnchor: "start", fontSize: 11 }}>Sperm enter here</text>
      <text x="272" y="172" style={{ fontSize: 11 }}>
        Egg, protected inside
        <set attributeName="opacity" to="0" begin="3.5s" fill="freeze" />
      </text>
      <text x="272" y="172" opacity="0" style={{ fontSize: 11 }}>
        Zygote (fertilised egg)
        <set attributeName="opacity" to="1" begin="3.5s" fill="freeze" />
      </text>
    </svg>
  );
}

const WAYS = {
  ext: ["External fertilisation", "The female releases eggs into the water and the male releases sperm over them. Fertilisation happens outside the body. Frogs and most fish do this."],
  int: ["Internal fertilisation", "Fertilisation happens inside the female's body. Reptiles, birds and mammals do this. The fertilised egg or embryo is protected, so the young are more likely to survive."],
};

function FertLab() {
  const [m, setM] = useState("ext");
  const [run, setRun] = useState(0);
  return (
    <div className="t113-lab">
      <b>Where do the gametes meet?</b>
      <Chips items={[["ext", "External"], ["int", "Internal"]]} value={m} onPick={(v) => { setM(v); setRun(run + 1); }} />
      <div key={`${m}${run}`}>{m === "ext" ? <ExternalScene /> : <InternalScene />}</div>
      <div className="t113-feedback correct" aria-live="polite"><b>{WAYS[m][0]}.</b> {WAYS[m][1]}</div>
      <div className="t113-btns">
        <button type="button" className="t113-btn ghost" onClick={() => setRun(run + 1)}>Replay ↻</button>
      </div>
    </div>
  );
}

function SlideTypes() {
  return (
    <div className="t113-section">
      <h2>11.3 Sexual reproduction in animals</h2>
      <p>Animals reproduce by asexual and/or sexual methods. In sexual reproduction in animals, a male gamete (sperm) fuses with a female gamete (egg). Where this happens depends on the animal.</p>
      <FertLab />
      <div className="t113-callout good">
        <b>Two types of fertilisation</b>
        In <span className="t113-term">external fertilisation</span> the gametes meet outside the body, in water. In <span className="t113-term">internal fertilisation</span> they meet inside the female's body.
      </div>
      <div className="t113-ponder">
        <Flip q="Why do animals with external fertilisation usually live in or near water?"
          a="Eggs and sperm need water to move and to stay moist. Without it they would dry out and the sperm could not reach the eggs." />
      </div>
    </div>
  );
}

/* ================= SLIDE 2 : survival lab ================= */
const MODES = {
  ext: { n: 100, p: 0.04, name: "External", note: "Currents wash eggs away and other animals eat them. A huge number of eggs is needed so that a few survive." },
  int: { n: 6, p: 0.85, name: "Internal", note: "The embryo is protected inside the body, so far fewer eggs are needed and most of the young survive." },
};

function SurvivalLab() {
  const [m, setM] = useState("ext");
  const [res, setRes] = useState(null);
  const c = MODES[m];
  const release = (k) => setRes(Array.from({ length: MODES[k].n }, () => Math.random() < MODES[k].p));
  const pick = (k) => { setM(k); setRes(null); };
  const alive = res ? res.filter(Boolean).length : 0;

  return (
    <div className="t113-lab">
      <b>Egg survival: try both methods</b>
      <Chips items={[["ext", "🐸 External (frog)"], ["int", "🐔 Internal (hen, human)"]]} value={m} onPick={pick} />
      <div className={`t113-eggs ${m}`} aria-label={`${c.n} eggs`}>
  {Array.from({ length: c.n }, (_, i) => (
    <span key={`${m}${i}`} className={`t113-egg${res ? (res[i] ? " safe" : " lost") : ""}`}
      style={{ transitionDelay: res ? `${i * (m === "ext" ? 12 : 120)}ms` : "0ms" }}>
      {res && res[i] ? (m === "ext" ? "🐸" : "🐥") : ""}
    </span>
  ))}
</div>
      <div className="t113-btns">
        <button type="button" className="t113-btn" onClick={() => release(m)}>{res ? "Try again ↻" : "Release eggs"}</button>
      </div>
      <div className="t113-tally" aria-live="polite">
        <span>Eggs laid: {c.n}</span>
        {res && <><span>Survived: {alive}</span><span>Lost: {c.n - alive}</span></>}
      </div>
      <div className="t113-feedback correct">{c.note}</div>
      <small>The numbers are illustrative, not real counts. Each press gives a new random result.</small>
    </div>
  );
}

function SlideSurvival() {
  return (
    <div className="t113-section">
      <h2>Why the number of eggs differs</h2>
      <p>A large number of eggs is laid in external fertilisation, but many are destroyed by water currents or eaten by other animals. In internal fertilisation the chances of survival of the young are much higher.</p>
      <SurvivalLab />
      <div className="t113-callout good">
        <b>Protection means survival</b>
        Internal fertilisation protects the fertilised egg or embryo, so the chances of survival of the young ones are higher.
      </div>
      <div className="t113-ponder">
        <Flip q="A frog lays thousands of eggs, but a hen lays only a few. Why can the hen manage with so few?"
          a="The hen's eggs are fertilised inside her body and then protected by a shell and by her care, so most chicks survive. Frog eggs are left in water, where most are lost." />
      </div>
    </div>
  );
}

/* ================= SLIDE 3 : sort the animals (Table 11.4) ================= */
const ANIMALS = [
  ["🐸", "Frog", 0, "Eggs are laid in water and fertilised there."],
  ["🐟", "Fish (most)", 0, "Eggs and sperm are released into the water."],
  ["🐍", "Snake (reptile)", 1, "Reptiles fertilise eggs inside the female."],
  ["🐔", "Hen (bird)", 1, "Birds fertilise eggs inside the female, before the shell forms."],
  ["🐄", "Cow (mammal)", 1, "Mammals fertilise eggs inside the female."],
  ["🧑", "Human (mammal)", 1, "Fertilisation is inside the female's body."],
];
const KIND = ["External", "Internal"];

function SortLab() {
  const [ans, setAns] = useState(Array(ANIMALS.length).fill(null));
  const done = ans.filter((a) => a !== null).length;
  const score = ans.filter((a, i) => a === ANIMALS[i][2]).length;
  const pick = (i, k) => setAns((a) => (a[i] === null ? a.map((v, j) => (j === i ? k : v)) : a));

  return (
    <div className="t113-lab">
      <b>Table 11.4 · Sort each animal</b>
      {ANIMALS.map(([e, n, right, why], i) => (
        <div key={n} className={`t113-sortrow${ans[i] === null ? "" : ans[i] === right ? " ok" : " bad"}`}>
          <span><span aria-hidden="true">{e}</span> <b>{n}</b></span>
          <div className="t113-btns">
            {KIND.map((label, k) => (
              <button key={label} type="button" aria-disabled={ans[i] !== null}
                className={`t113-chip${ans[i] === k ? (k === right ? " ok" : " bad") : ""}${ans[i] !== null && k === right ? " ok" : ""}`}
                onClick={() => pick(i, k)}>{label}</button>
            ))}
          </div>
          {ans[i] !== null && <small aria-live="polite">{ans[i] === right ? "✅ Correct. " : `❌ It is ${KIND[right].toLowerCase()}. `}{why}</small>}
        </div>
      ))}
      <div className="t113-feedback correct">{done === ANIMALS.length ? `You got ${score} / ${ANIMALS.length} 🎉` : `Sorted ${done} / ${ANIMALS.length}`}</div>
      {done === ANIMALS.length && (
        <div className="t113-two t113-pop">
          <div><b>External</b>{ANIMALS.filter((a) => a[2] === 0).map((a) => <div key={a[1]} style={{ border: 0, padding: 0 }}>{a[0]} {a[1]}</div>)}</div>
          <div><b>Internal</b>{ANIMALS.filter((a) => a[2] === 1).map((a) => <div key={a[1]} style={{ border: 0, padding: 0 }}>{a[0]} {a[1]}</div>)}</div>
        </div>
      )}
      <div className="t113-btns">
        <button type="button" className="t113-btn ghost" onClick={() => setAns(Array(ANIMALS.length).fill(null))}>Start again</button>
      </div>
    </div>
  );
}

function SlideSort() {
  return (
    <div className="t113-section">
      <h2>Sort the animals</h2>
      <p>Frogs and most fish show external fertilisation. Reptiles, birds and mammals show internal fertilisation. Decide for each animal.</p>
      <SortLab />
    </div>
  );
}

/* ================= SLIDE 4 : quick check ================= */
const QUIZ = [
  ["Where does fertilisation take place in a frog?", ["Inside the female", "Outside the body, in water", "Inside the male"], 1],
  ["Which of these shows internal fertilisation?", ["Most fish", "Frog", "Hen"], 2],
  ["Why are many eggs laid in external fertilisation?", ["Many are destroyed or eaten", "Eggs are very small", "Males need more eggs"], 0],
  ["Why do the young of internal fertilisers survive better?", ["They lay more eggs", "The embryo is protected inside the body", "Water carries them away"], 1],
  ["Fusion of a sperm and an egg is called", ["Pollination", "Fertilisation", "Budding"], 1],
  ["Which group shows internal fertilisation?", ["Reptiles, birds and mammals", "Frogs and most fish", "Only mammals"], 0],
];

function QuizAll() {
  const [picks, setPicks] = useState(Array(QUIZ.length).fill(null));
  const answered = picks.filter((p) => p !== null).length;
  const score = picks.filter((p, i) => p === QUIZ[i][2]).length;
  const choose = (i, k) => setPicks((p) => (p[i] === null ? p.map((v, j) => (j === i ? k : v)) : p));

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {QUIZ.map(([q, opts, right], i) => (
        <div key={q} className="t113-challenge">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 28, height: 28, flex: "none", borderRadius: "50%", background: "#10b981", color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14 }}>{i + 1}</span>
            <b>{q}</b>
          </div>
          <div className="t113-cards">
            {opts.map((o, k) => (
              <button key={o} type="button" aria-disabled={picks[i] !== null}
                className={`t113-m-item${picks[i] !== null && k === right ? " ok" : ""}${picks[i] === k && k !== right ? " bad" : ""}`}
                onClick={() => choose(i, k)}>{o}</button>
            ))}
          </div>
          {picks[i] !== null && (
            <div className={`t113-feedback ${picks[i] === right ? "correct" : "try-again"}`} aria-live="polite">
              {picks[i] === right ? "✅ Correct!" : `❌ Answer: ${opts[right]}`}
            </div>
          )}
        </div>
      ))}
      <div className="t113-challenge">
        <b>{answered === QUIZ.length ? `You scored ${score} / ${QUIZ.length} 🎉` : `Answered ${answered} / ${QUIZ.length}`}</b>
        <div className="t113-btns">
          <button type="button" className="t113-btn ghost" onClick={() => setPicks(Array(QUIZ.length).fill(null))}>Try again</button>
        </div>
      </div>
    </div>
  );
}

function SlideQuiz() {
  return (
    <div className="t113-section">
      <h2>Quick check</h2>
      <p>Answer all {QUIZ.length} questions. Tap an answer to see if you are right.</p>
      <QuizAll />
    </div>
  );
}

/* ================= main ================= */
const SLIDES = [
  ["External and internal fertilisation", SlideTypes],
  ["Why the number of eggs differs", SlideSurvival],
  ["Sort the animals", SlideSort],
  ["Quick check", SlideQuiz],
];

export default function AnimalReproduction() {
  const [[page, dir], setNav] = useState([0, 1]);
  const go = (n) => setNav([n, n > page ? 1 : -1]);
  const [title, Slide] = SLIDES[page];

  return (
    <div className="t113-page">
      <header className="t113-hero">
        
        <h1>11.3 Sexual Reproduction in Animals</h1>
        <p>{title}</p>
      </header>
      <nav className="t113-bars" aria-label="Slides">
        {SLIDES.map(([t], i) => (
          <button key={t} type="button" className={`t113-bar${i === page ? " now" : ""}`}
            aria-label={`Slide ${i + 1}: ${t}`} aria-current={i === page} onClick={() => go(i)} />
        ))}
      </nav>
      <main key={page} className="t113-slide" style={{ "--dir": dir }}>
        <Slide />
      </main>
      <footer className="t113-footer">
        <button type="button" className="t113-btn ghost" disabled={page === 0} onClick={() => go(page - 1)}>← Back</button>
        <span>{page + 1} / {SLIDES.length}</span>
        <button type="button" className="t113-btn" disabled={page === SLIDES.length - 1} onClick={() => go(page + 1)}>Next →</button>
      </footer>
    </div>
  );
}