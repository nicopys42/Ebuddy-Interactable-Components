import { useState } from "react";
import "./11.4 Reproduction.css";
import FertBird from "../asset/Fertilised_Bird.png";
import FertRep from "../asset/Fertilised_Reptile.png";
import FertMam from "../asset/Fertilised_Mammal.png";
import GrowBird from "../asset/Growing_Bird.png";
import GrowRep from "../asset/Growing_Reptile.png";
import GrowMam from "../asset/Growing_Mammal.png";
import AlmostBird from "../asset/Almost_Bird.png";
import AlmostRep from "../asset/Almost_Reptile.png";
import AlmostMam from "../asset/Almost_Mammal.png";
import HatchBird from "../asset/Hatching_Bird.png";
import HatchRep from "../asset/Hatching_Reptile.png";
import HatchMam from "../asset/Hatching_Mammal.png";

/* ================= helpers ================= */
function Chips({ items, value, onPick }) {
  return (
    <div className="t114-btns">
      {items.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={value === id}
          className={`t114-chip${value === id ? " is-on" : ""}`} onClick={() => onPick(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function Flip({ q, a }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className={`t114-flip${on ? " is-flip" : ""}`} onClick={() => setOn(!on)}>
      <span className="t114-flip-in">
        <span className="t114-face front" aria-hidden={on}><small>Think it over</small><b>{q}</b><em>Think first, then tap</em></span>
        <span className="t114-face back" aria-hidden={!on}>{a}</span>
      </span>
    </button>
  );
}

/* ================= SLIDE 1 : Table 11.4 ================= */
/* name, habitat, mode, eggs text, min, max (max for "1000s" is drawn as about 3,000), survival level, survival text */
const ROWS = [
  ["🐟", "Fish", "Water", "External", "100s – 1000s at a time", 100, 3000, 1, "Low"],
  ["🐸", "Frog", "Water/land", "External", "5,000 – 50,000 at a time", 5000, 50000, 1, "Low"],
  ["🦎", "Lizard", "Land", "Internal", "2 – 20 at a time", 2, 20, 2, "Moderate"],
  ["🐔", "Bird", "Water/land", "Internal", "1 – 15 at a time", 1, 15, 3, "Moderate to high"],
];
const COLS = ["#38bdf8", "#22c55e", "#f59e0b", "#a855f7"];
const TICKS = [[1, "1"], [10, "10"], [100, "100"], [1000, "1,000"], [10000, "10,000"], [100000, "1,00,000"]];
const pos = (v) => (Math.log10(v) / 5) * 100;

function TableLab() {
  const [sel, setSel] = useState(0);
  const [, , , mode, eggs, , , lvl, surv] = ROWS[sel];

  return (
    <div className="t114-lab">
      <b>Table 11.4 · Variation in reproductive strategies</b>
      <div className="t114-tablewrap">
        <table className="t114-tbl">
          <thead>
            <tr><th>Animal</th><th>Habitat</th><th>Mode of fertilisation</th><th>Number of eggs produced</th><th>Estimated survival of young ones</th></tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={r[1]} className={i === sel ? "is-on" : ""} tabIndex={0} onClick={() => setSel(i)}
                onKeyDown={(e) => e.key === "Enter" && setSel(i)}>
                <td>{r[0]} {r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td><td>{r[8]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <b>Eggs at a time (each step on the line is 10 times more)</b>
      <div className="t114-metric">
        {ROWS.map((r, i) => (
          <div key={r[1]} style={{ opacity: i === sel ? 1 : 0.55 }}>
            <small>{r[1]}</small>
            <div className="t114-track">
              <div className="t114-range" style={{ left: `${pos(r[5])}%`, width: `${Math.max(2.5, pos(r[6]) - pos(r[5]))}%`, background: COLS[i] }} />
            </div>
          </div>
        ))}
        <div style={{ position: "relative", height: 16 }}>
          {TICKS.map(([v, l]) => (
            <small key={v} style={{ position: "absolute", left: `${pos(v)}%`, transform: `translateX(${v === 1 ? "0" : v === 100000 ? "-100%" : "-50%"})` }}>{l}</small>
          ))}
        </div>
      </div>

      <b>Survival of the young ones: {ROWS[sel][1]}</b>
      <div className="t114-gauge" role="img" aria-label={`Survival: ${surv}`}>
        {[1, 2, 3, 4].map((n) => <i key={n} className={n <= lvl ? (lvl === 1 ? "low" : "on") : ""} />)}
      </div>
      <div className="t114-feedback correct" aria-live="polite">
        {ROWS[sel][1]}: {mode.toLowerCase()} fertilisation, {eggs}, survival of young ones: {surv.toLowerCase()}.
      </div>
      <small>Tap a row to compare. The fish upper end is drawn as about 3,000, since the table says "1000s".</small>
    </div>
  );
}

function SlideTable() {
  return (
    <div className="t114-section">
      <h2>11.4 Variations in reproduction in animals</h2>
      <p>All animals face the same basic challenge: the male and female gametes must meet, and the young ones must survive long enough to grow and reproduce. Different animals solve it in four very different ways.</p>
      <TableLab />
      <div className="t114-callout good">
        <b>The pattern</b>
        Animals that lay thousands of eggs have low survival of young ones. Animals that lay only a few eggs, with internal fertilisation, have moderate to high survival.
      </div>
      <div className="t114-ponder">
        <Flip q="Which would you call a 'numbers game' strategy, fish or bird? Why?"
          a="Fish. They produce hundreds to thousands of eggs because few young ones survive. Birds lay only a few eggs, but each one has a good chance." />
      </div>
    </div>
  );
}

/* ================= SLIDE 2 : the yolk budget (no slider: tap a number) ================= */
const COUNTS = [1, 5, 15, 100, 1000, 10000];

function YolkLab() {
  const [k, setK] = useState(5);
  const n = COUNTS[k];
  const r = Math.max(5, 36 * Math.pow(n, -0.18));
  const full = n <= 20;
  const pct = 100 / n;

  return (
    <div className="t114-lab">
      <b style={{ display: "block" }}>The yolk budget · one mother, a fixed amount of yolk</b>
      <small style={{ display: "block", margin: "6px 0 4px" }}>
        Tap the number of eggs laid at a time: <b>{n.toLocaleString("en-IN")}</b>
      </small>
      <Chips items={COUNTS.map((c, i) => [i, c.toLocaleString("en-IN")])} value={k} onPick={setK} />

      <svg className="t114-svg" viewBox="0 0 360 190" role="img" aria-label="An egg with its yolk">
        <defs>
          <radialGradient id="t114-yolk" cx="38%" cy="32%" r="80%"><stop offset="0" stopColor="#fef08a" /><stop offset="1" stopColor="#f59e0b" /></radialGradient>
        </defs>
        <ellipse cx="110" cy="98" rx="54" ry="70" fill="#fff7ed" stroke="#a16207" strokeWidth="2.5" />
        <circle cx="110" cy="108" r={r} fill="url(#t114-yolk)" stroke="#b45309" strokeWidth="1.5" style={{ transition: "r 0.4s" }} />
        <ellipse cx="110" cy="62" rx="8" ry="6" fill="#bbf7d0" stroke="#15803d" />
        <text x="110" y="180" fontSize="11">One egg</text>

        <g>
          <text x="270" y="56" style={{ fontSize: 34 }}>{full ? "🐥" : "🐛"}</text>
          <text x="270" y="92" fontSize="12">{full ? "A young one" : "A larva"}</text>
          <text x="270" y="112" fontSize="11">{full ? "grows inside the egg" : "hatches early"}</text>
        </g>
        <path d="M178 98H214" stroke="#64748b" strokeWidth="2" markerEnd="none" />
        <path d="M208 92L216 98L208 104" fill="none" stroke="#64748b" strokeWidth="2" />
      </svg>

      <div style={{ textAlign: "center", fontWeight: 700, margin: "6px 0" }}>
        Yolk per egg: {pct >= 1 ? pct.toFixed(0) : pct.toFixed(2)}% of the mother's yolk
      </div>

      <div className="t114-feedback correct" aria-live="polite">
        {full
          ? "Few eggs, so each egg gets a lot of yolk. The embryo can grow into a young one before it hatches."
          : "The mother's body cannot supply so much yolk for so many eggs. Each egg has just enough to make a larva, which hatches and finds its own food."}
      </div>
      <small>The yolk sizes are drawn to show the idea, not measured values.</small>
    </div>
  );
}

function SlideYolk() {
  return (
    <div className="t114-section">
      <h2>Many eggs or lots of yolk?</h2>
      <p>Fish, amphibians and insects produce several hundred to several thousand eggs at a time. Each egg has <b>yolk</b>, which holds the food that nourishes the developing embryo. A mother's body cannot make that much yolk for so many eggs.</p>
      <YolkLab />
      <div className="t114-callout good">
        <b>The strategy</b>
        These animals put just enough yolk in each egg to make a <span className="t114-term">larva</span>. The larva hatches and finds its own food.
      </div>
    </div>
  );
}

/* ================= SLIDE 3 : butterfly life cycle (Fig. 11.17) ================= */
const STAGES = [
  ["Egg", "The egg has just enough yolk to make a larva."],
  ["Larva", "The larva hatches and feeds. It eats and grows. This is an intermediate stage in development, essentially a feeding stage."],
  ["Pupa", "Once enough food is stored, a transformation takes place. The adult body is formed."],
  ["Adult", "The adult emerges, with a fully formed body."],
];

function Leaf({ bites = 0 }) {
  return (
    <g>
      <path d="M40 150C70 90 180 70 320 120C250 170 120 190 40 150Z" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
      <path d="M44 148C130 130 230 122 316 120" fill="none" stroke="#15803d" strokeWidth="1.5" opacity="0.6" />
      {[[300, 124, 14], [276, 138, 12], [256, 148, 10]].slice(0, bites).map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#f8fafc" />)}
    </g>
  );
}

function ButterflyScene({ s }) {
  return (
    <svg key={s} className="t114-svg" viewBox="0 0 360 200" role="img" aria-label={STAGES[s][0]}>
      <defs>
        <linearGradient id="t114-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#f0f9ff" /></linearGradient>
        <linearGradient id="t114-wing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fb923c" /><stop offset="1" stopColor="#f59e0b" /></linearGradient>
      </defs>
      <rect width="360" height="200" fill="url(#t114-sky)" />

      {s === 0 && <>
        <Leaf />
        {[[140, 128], [160, 132], [152, 144], [176, 140], [128, 142]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="5" fill="#fefce8" stroke="#a16207" strokeWidth="1.2">
            <animate attributeName="r" values="5;5.8;5" dur="2s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
          </circle>
        ))}
        <text x="180" y="44">Tiny eggs on a leaf</text>
      </>}

      {s === 1 && <>
        <Leaf bites={3} />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;22 -6;0 0" dur="4s" repeatCount="indefinite" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <circle key={i} cx={130 + i * 13} cy={112} r={i === 6 ? 10 : 9} fill={i === 6 ? "#facc15" : i % 2 ? "#86efac" : "#22c55e"} stroke="#14532d" strokeWidth="1.3">
              <animate attributeName="cy" values="112;106;112" dur="0.9s" begin={`${i * 0.12}s`} repeatCount="indefinite" />
            </circle>
          ))}
          <circle cx="223" cy="109" r="1.6" fill="#000" />
        </g>
        <text x="180" y="44">The larva eats and grows</text>
      </>}

      {s === 2 && <>
        <path d="M60 40H300" stroke="#78350f" strokeWidth="7" strokeLinecap="round" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-4 180 44;4 180 44;-4 180 44" dur="3s" repeatCount="indefinite" />
          <path d="M180 44V70" stroke="#a16207" strokeWidth="2" />
          <ellipse cx="180" cy="116" rx="22" ry="46" fill="#a3e635" stroke="#3f6212" strokeWidth="2" />
          {[84, 100, 116, 132, 148].map((y) => <path key={y} d={`M${160 + Math.abs(y - 116) * 0.1} ${y}Q180 ${y + 7} ${200 - Math.abs(y - 116) * 0.1} ${y}`} fill="none" stroke="#3f6212" strokeWidth="1.2" />)}
        </g>
        <text x="180" y="190">Inside the pupa, the body is rebuilt</text>
      </>}

      {s === 3 && <>
        <path d="M60 170Q180 150 300 170" fill="none" stroke="#4d7c0f" strokeWidth="5" strokeLinecap="round" />
        <g transform="translate(180 100)">
          <g>
            <animateTransform attributeName="transform" type="scale" values="1 1;0.3 1;1 1" dur="0.7s" repeatCount="indefinite" />
            {[-1, 1].map((d) => (
              <g key={d}>
                <path d={`M0 -4C${d * 40} -66 ${d * 100} -52 ${d * 84} -6C${d * 70} 4 ${d * 26} 2 0 -4Z`} fill="url(#t114-wing)" stroke="#7c2d12" strokeWidth="2" />
                <path d={`M0 6C${d * 34} 4 ${d * 70} 12 ${d * 56} 48C${d * 30} 56 ${d * 8} 34 0 6Z`} fill="#fbbf24" stroke="#7c2d12" strokeWidth="2" />
                <circle cx={d * 58} cy="-26" r="7" fill="#fff7ed" stroke="#7c2d12" />
              </g>
            ))}
          </g>
          <ellipse rx="5" ry="30" cy="6" fill="#292524" />
          <path d="M-2 -24Q-14 -48 -22 -52M2 -24Q14 -48 22 -52" stroke="#292524" strokeWidth="1.8" fill="none" />
        </g>
        <text x="180" y="22">The adult butterfly</text>
      </>}
    </svg>
  );
}

function ButterflyLab() {
  const [s, setS] = useState(0);
  return (
    <div className="t114-lab">
      <b>Life cycle of a butterfly · Fig. 11.17</b>
      <Chips items={STAGES.map(([t], i) => [i, `${i + 1}. ${t}`])} value={s} onPick={setS} />
      <ButterflyScene s={s} />
      <div className="t114-feedback correct" aria-live="polite"><b>{STAGES[s][0]}.</b> {STAGES[s][1]}</div>
      <div className="t114-btns">
        <button type="button" className="t114-btn ghost" disabled={s === 0} onClick={() => setS(s - 1)}>← Previous</button>
        <button type="button" className="t114-btn" onClick={() => setS((s + 1) % 4)}>{s === 3 ? "Start again ↻" : "Next stage ➜"}</button>
      </div>
    </div>
  );
}

function SlideCycle() {
  return (
    <div className="t114-section">
      <h2>The larva: a feeding stage</h2>
      <p>The larva gets its food on its own, for example by eating organic wastes such as rotten food and manure, and it grows. It is an <b>intermediate stage</b> in development. When enough food has been stored, a transformation takes place and the adult body forms, as in a butterfly.</p>
      <ButterflyLab />
      <div className="t114-ponder">
        <Flip q="Why is the larva called a 'feeding stage'?"
          a="Its job is to eat and build up enough food. Once enough nutrition has accumulated, it transforms into the adult." />
      </div>
    </div>
  );
}

/* ================= SLIDE 4 : reptiles, birds and mammals ================= */
const PICS = {
  bird: [FertBird, GrowBird, AlmostBird, HatchBird],
  rep: [FertRep, GrowRep, AlmostRep, HatchRep],
  mam: [FertMam, GrowMam, AlmostMam, HatchMam],
};

const ALT = {
  bird: [
    "Bird egg after fertilisation: a tiny embryo on the yolk",
    "Bird egg with a growing embryo, blood vessels and yolk",
    "Bird egg with a well-formed chick and nearly used yolk",
    "A chick hatching from its egg in the nest",
  ],
  rep: [
    "Reptile egg after fertilisation: a tiny embryo on the yolk",
    "Reptile egg with a growing embryo, blood vessels and yolk",
    "Reptile egg with a well-formed baby reptile and nearly used yolk",
    "A baby reptile hatching from its leathery egg",
  ],
  mam: [
    "Cow's womb after fertilisation: a tiny calf embryo",
    "Cow's womb with a growing calf fetus",
    "Cow's womb with a fully formed calf",
    "A newborn calf being licked and nursed by its mother",
  ],
};

const KINDS = [["bird", "🐔 Bird"], ["rep", "🦎 Reptile"], ["mam", "🐄 Mammal"]];
const STAGE_NAMES = {
  egg: ["Fertilised", "Growing", "Fully formed", "Hatching"],
  mam: ["Fertilised", "Growing", "Fully formed", "Birth"],
};
const STAGE_TEXT = {
  egg: [
    "Fertilisation has happened. A tiny embryo begins to grow on the yolk.",
    "The embryo uses the yolk as food. The yolk shrinks as the embryo grows.",
    "The young one is fully formed and most of the yolk has been used.",
    "The young one hatches. The yolk was enough to feed it until now.",
  ],
  mam: [
    "The zygote forms inside the female's body.",
    "The zygote grows and develops inside the female's body, and the mother supplies its food.",
    "The young one is fully developed and is still fed by the mother.",
    "The young one is born. Mammals typically feed their young on breast milk for some time.",
  ],
};

function GrowLab() {
  const [m, setM] = useState("bird");
  const [st, setSt] = useState(0);
  const g = m === "mam" ? "mam" : "egg";

  return (
    <div className="t114-lab">
      <b>Where does the embryo get its food?</b>
      <Chips items={KINDS} value={m} onPick={(v) => { setM(v); setSt(0); }} />
       <img
  src={PICS[m][st]}
  alt={ALT[m][st]}
  style={{ display: "block", width: "85%", maxWidth: 480, height: "auto", borderRadius: 12, margin: "10px auto" }}
/>
      <Chips items={STAGE_NAMES[g].map((n, i) => [i, `${i + 1}. ${n}`])} value={st} onPick={setSt} />
      <div className="t114-feedback correct" aria-live="polite">{STAGE_TEXT[g][st]}</div>
      <div className="t114-btns">
        <button type="button" className="t114-btn ghost" disabled={st === 0} onClick={() => setSt(st - 1)}>← Previous</button>
        <button type="button" className="t114-btn" onClick={() => setSt((st + 1) % 4)}>{st === 3 ? "Start again ↻" : "Next stage ➜"}</button>
      </div>
    </div>
  );
}

function SlideYoung() {
  return (
    <div className="t114-section">
      <h2>Reptiles, birds and mammals</h2>
      <p>Reptiles and birds lay fewer eggs, and each egg has <b>enough yolk to nourish the embryo until it hatches</b> into a young one. In mammals, the zygote grows and develops inside the female body.</p>
      <GrowLab />
      <div className="t114-callout good">
        <b>After hatching or birth</b>
        In some species the young ones are ready to find their own food as soon as they are born. In others, a longer period of feeding and care is needed. This depends on how long the embryo develops inside the egg or the mother's body.
      </div>
      <div className="t114-ponder">
        <Flip q="Why might a young one that spent longer developing inside the egg or mother need less care afterwards?"
          a="A longer development means it is more fully formed when it hatches or is born, so it is better able to find its own food." />
      </div>
    </div>
  );
}

/* ================= SLIDE 5 : quick check ================= */
const QUIZ = [
  ["Which animal in Table 11.4 produces the most eggs at a time?", ["Fish", "Frog", "Lizard"], 1],
  ["What is the estimated survival of young ones in birds?", ["Low", "Moderate", "Moderate to high"], 2],
  ["Why do fish and frogs put only a little yolk in each egg?", ["The mother's body cannot make so much yolk for so many eggs", "Their eggs are very large", "Males supply the food"], 0],
  ["The larva is mainly a", ["Resting stage", "Feeding stage", "Adult stage"], 1],
  ["The correct order in a butterfly's life cycle is", ["Egg, larva, pupa, adult", "Egg, pupa, larva, adult", "Larva, egg, adult, pupa"], 0],
  ["How does a bird embryo get its food?", ["From yolk in the egg", "From breast milk", "From rotten food"], 0],
  ["How do mammals typically feed their young after birth?", ["With yolk", "With breast milk", "As larvae feed"], 1],
];

function QuizAll() {
  const [picks, setPicks] = useState(Array(QUIZ.length).fill(null));
  const answered = picks.filter((p) => p !== null).length;
  const score = picks.filter((p, i) => p === QUIZ[i][2]).length;
  const choose = (i, k) => setPicks((p) => (p[i] === null ? p.map((v, j) => (j === i ? k : v)) : p));

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {QUIZ.map(([q, opts, right], i) => (
        <div key={q} className="t114-challenge">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 28, height: 28, flex: "none", borderRadius: "50%", background: "#10b981", color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14 }}>{i + 1}</span>
            <b>{q}</b>
          </div>
          <div className="t114-cards">
            {opts.map((o, k) => (
              <button key={o} type="button" aria-disabled={picks[i] !== null}
                className={`t114-m-item${picks[i] !== null && k === right ? " ok" : ""}${picks[i] === k && k !== right ? " bad" : ""}`}
                onClick={() => choose(i, k)}>{o}</button>
            ))}
          </div>
          {picks[i] !== null && (
            <div className={`t114-feedback ${picks[i] === right ? "correct" : "try-again"}`} aria-live="polite">
              {picks[i] === right ? "✅ Correct!" : `❌ Answer: ${opts[right]}`}
            </div>
          )}
        </div>
      ))}
      <div className="t114-challenge">
        <b>{answered === QUIZ.length ? `You scored ${score} / ${QUIZ.length} 🎉` : `Answered ${answered} / ${QUIZ.length}`}</b>
        <div className="t114-btns">
          <button type="button" className="t114-btn ghost" onClick={() => setPicks(Array(QUIZ.length).fill(null))}>Try again</button>
        </div>
      </div>
    </div>
  );
}

function SlideQuiz() {
  return (
    <div className="t114-section">
      <h2>Quick check</h2>
      <p>Answer all {QUIZ.length} questions. Tap an answer to see if you are right.</p>
      <QuizAll />
    </div>
  );
}

/* ================= main ================= */
const SLIDES = [
  ["Table 11.4: four strategies", SlideTable],
  ["Many eggs or lots of yolk?", SlideYolk],
  ["The larva and the butterfly", SlideCycle],
  ["Reptiles, birds and mammals", SlideYoung],
  ["Quick check", SlideQuiz],
];

export default function ReproductionVariations() {
  const [[page, dir], setNav] = useState([0, 1]);
  const go = (n) => setNav([n, n > page ? 1 : -1]);
  const [title, Slide] = SLIDES[page];

  return (
    <div className="t114-page">
      <header className="t114-hero">
        <span className="t114-tag">Chapter 11 · Class 9</span>
        <h1>11.4 Variations in Reproduction in Animals</h1>
        <p>{title}</p>
      </header>
      <nav className="t114-bars" aria-label="Slides">
        {SLIDES.map(([t], i) => (
          <button key={t} type="button" className={`t114-bar${i === page ? " now" : ""}`}
            aria-label={`Slide ${i + 1}: ${t}`} aria-current={i === page} onClick={() => go(i)} />
        ))}
      </nav>
      <main key={page} className="t114-slide" style={{ "--dir": dir }}>
        <Slide />
      </main>
      <footer className="t114-footer">
        <button type="button" className="t114-btn ghost" disabled={page === 0} onClick={() => go(page - 1)}>← Back</button>
        <span>{page + 1} / {SLIDES.length}</span>
        <button type="button" className="t114-btn" disabled={page === SLIDES.length - 1} onClick={() => go(page + 1)}>Next →</button>
      </footer>
    </div>
  );
}