import { useEffect, useState } from "react";
import rufous from "../asset/Rufous-necked hornbill.jpg";
import oriental from "../asset/Oriental pied hornbill.webp";
import great from "../asset/Great hornbill.webp";
import wreathed from "../asset/Wreathed hornbill.jpg";
import "./12.4 Patterns.css";

/* ---------- data ---------- */
// head / body / tail = where to zoom on each photo (x, y = centre as a fraction of the photo, s = crop size)
const B = [
  { id: "rufous", fig: "a", n: "Rufous-necked hornbill", src: rufous, w: 452, h: 678,
    head: { x: .51, y: .31, s: .5 }, body: { x: .66, y: .59, s: .6 }, tail: { x: .46, y: .83, s: .5 },
    cap: { head: "Striped pale beak and a blue patch near the eye", body: "Black body, orange-brown neck", tail: "Black tail with pale feather tips" },
    clue: "Orange-brown head and neck with a blue patch near the eye" },
  { id: "oriental", fig: "b", n: "Oriental pied hornbill", src: oriental, w: 533, h: 800,
    head: { x: .56, y: .30, s: .5 }, body: { x: .32, y: .70, s: .7 }, tail: { x: .22, y: .81, s: .45 },
    cap: { head: "Pale yellow beak with a dark casque", body: "Black back and a white belly", tail: "Long pale tail feathers" },
    clue: "Black and white with a white belly" },
  { id: "great", fig: "c", n: "Great hornbill", src: great, w: 1920, h: 1080,
    head: { x: .34, y: .16, s: .42 }, body: { x: .42, y: .46, s: .65 }, tail: { x: .44, y: .83, s: .5 },
    cap: { head: "Huge orange-yellow beak with a tall casque", body: "Black body with white bands", tail: "White tail with a black band" },
    clue: "Huge yellow beak topped by a big casque, and a yellow neck" },
  { id: "wreathed", fig: "d", n: "Wreathed hornbill", src: wreathed, w: 2576, h: 2576,
    head: { x: .47, y: .25, s: .36 }, body: { x: .6, y: .54, s: .6 }, tail: { x: .7, y: .78, s: .45 },
    cap: { head: "Ridged beak, red eye and a yellow throat pouch", body: "Dark blue-black body", tail: "Plain white tail" },
    clue: "Yellow throat pouch with a dark stripe and a red eye" },
];
const byId = Object.fromEntries(B.map((b) => [b.id, b]));
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

// a square zoomed piece of a photo
function Crop({ b, part = "head", style, className = "" }) {
  const p = b[part];
  const S = p.s * Math.min(b.w, b.h);
  const cx = clamp(p.x * b.w, S / 2, b.w - S / 2);
  const cy = clamp(p.y * b.h, S / 2, b.h - S / 2);
  return (
    <div className={`d124-crop ${className}`} style={style}>
      <img src={b.src} alt={b.n}
        style={{ width: `${(b.w / S) * 100}%`, left: `${(-(cx - S / 2) / S) * 100}%`, top: `${(-(cy - S / 2) / S) * 100}%` }} />
    </div>
  );
}

/* ---------- slide 1: the library problem ---------- */
const SUBS = { sci: ["Science", "#16a34a"], his: ["History", "#d97706"], mat: ["Maths", "#0284c7"], sto: ["Stories", "#db2777"] };
const SHELVES = ["sci", "his", "mat", "sto"];
const BOOKS = ["sci", "his", "mat", "sto", "sci", "mat", "his", "sto", "sci", "his", "mat", "sto"];
const TARGET = 4; // "On the Origin of Species"
const MESSY = [[8, 10, -8], [30, 6, 6], [55, 12, -4], [75, 4, 10], [12, 40, 5], [40, 34, -12], [64, 42, 8], [84, 30, -6], [6, 68, -9], [28, 72, 7], [52, 66, -3], [76, 70, 11]];
const ORDER_MESSY = [3, 7, 1, 6, 10, 2, 5, 11, 4];
const ORDER_SHELF = [0, 4, 8];
const sortedPos = (id) => {
  const s = BOOKS[id];
  const col = BOOKS.slice(0, id).filter((x) => x === s).length;
  return { left: 24 + col * 13, top: 4 + SHELVES.indexOf(s) * 25 };
};

function Library() {
  const [sorted, setSorted] = useState(false);
  const [step, setStep] = useState(-1);
  const [found, setFound] = useState(false);
  const [res, setRes] = useState({});
  const order = sorted ? ORDER_SHELF : ORDER_MESSY;
  const scanning = step >= 0 && !found;
  useEffect(() => {
    if (!scanning) return;
    const t = setTimeout(() => {
      if (order[step] === TARGET) { setFound(true); setRes((r) => ({ ...r, [sorted ? "sorted" : "messy"]: step + 1 })); }
      else setStep((s) => s + 1);
    }, 420);
    return () => clearTimeout(t);
  }, [step, found, sorted]);
  const flip = (v) => { setSorted(v); setStep(-1); setFound(false); };
  const msg = found ? `Found "On the Origin of Species" after ${step + 1} checks.`
    : scanning ? `Checking book ${step + 1}...`
    : sorted ? "The books are on shelves by subject. Now search again." : "Thousands of books are scattered on the floor. Try to find Darwin's book.";
  return (
    <>
      <h2>A library with no order</h2>
      <p>Imagine a library where all the books are scattered on the floor. Where would you begin to look for "On the Origin of Species"?</p>
      <div className="d124-lab">
        <div className={`d124-lib${sorted ? " sorted" : ""}`}>
          {SHELVES.map((s, r) => (
            <div key={s}>
              <div className="d124-board" style={{ top: `${21 + r * 25}%` }} />
              <div className="d124-slabel" style={{ top: `${9 + r * 25}%` }}>{SUBS[s][0]}</div>
            </div>
          ))}
          {BOOKS.map((s, id) => {
            const [ml, mt, mr] = MESSY[id];
            const p = sortedPos(id);
            const checking = scanning && order[step] === id;
            return (
              <div key={id} className={`d124-book${checking ? " checking" : ""}${found && id === TARGET ? " hit" : ""}`}
                style={{ left: `${sorted ? p.left : ml}%`, top: `${sorted ? p.top : mt}%`, transform: `rotate(${sorted ? 0 : mr}deg)`, "--c": SUBS[s][1] }}>
                {sorted ? SUBS[s][0][0] : ""}
              </div>
            );
          })}
        </div>
        <div className="d124-row">
          <button className="d124-btn" disabled={scanning} onClick={() => { setStep(0); setFound(false); }}>Find the book</button>
          <button className="d124-chip" disabled={scanning} onClick={() => flip(!sorted)}>{sorted ? "Scatter the books again" : "Sort books into groups"}</button>
        </div>
        <div className="d124-box"><b>{msg}</b>
          {res.messy && res.sorted && `Scattered: ${res.messy} checks. Sorted: ${res.sorted} checks. Grouping makes finding things faster.`}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 2: Pakke Tiger Reserve numbers ---------- */
const TARGETS = [1300, 300, 4];
const STAGE_TXT = [
  "India has about 1,300 bird species. Each dot is 10 species.",
  "Pakke Tiger Reserve in Arunachal Pradesh has recorded nearly 300 bird species. Scientists keep records of every one.",
  "Four of them are hornbills. They nest in large, old trees and feed on specific fruits.",
];
const STAGE_LAB = ["bird species in India", "bird species in Pakke", "hornbill species studied"];
function Pakke() {
  const [st, setSt] = useState(0);
  const [n, setN] = useState(1300);
  useEffect(() => {
    const to = TARGETS[st];
    const id = setInterval(() => setN((v) => {
      const d = to - v;
      if (Math.abs(d) <= 1) { clearInterval(id); return to; }
      return v + Math.sign(d) * Math.max(1, Math.ceil(Math.abs(d) / 8));
    }), 40);
    return () => clearInterval(id);
  }, [st]);
  return (
    <>
      <h2>Pakke Tiger Reserve</h2>
      <p>Activity 12.2: read the case study. Tap a button to zoom in from all of India down to four hornbills.</p>
      <div className="d124-lab">
        <div className="d124-row">
          {["India", "Pakke Tiger Reserve", "Hornbills"].map((l, i) => (
            <button key={l} className={`d124-chip${st === i ? " on" : ""}`} onClick={() => setSt(i)}>{l}</button>
          ))}
        </div>
        <div className="d124-count">{n.toLocaleString()}<small>{STAGE_LAB[st]}</small></div>
        <div className="d124-dots">
          {Array.from({ length: 130 }, (_, i) => (
            <span key={i} className={`d124-dot${st >= 1 ? (i < 30 ? (st === 2 && [3, 11, 19, 27].includes(i) ? " star" : " pakke") : " dim") : ""}`}
              style={{ transitionDelay: `${i * 6}ms` }} />
          ))}
        </div>
                <div className={`d124-avatars${st === 2 ? "" : " off"}`}>
          {B.map((b, i) => (
            <div key={b.id} className="d124-av" style={{ transitionDelay: `${i * 0.1}s` }}>
              <Crop b={b} part="head" className="d124-round" />
              ({b.fig}) {b.n}
            </div>
          ))}
        </div>
         <div className="d124-box d124-fixbox">{STAGE_TXT[st]}</div>
      </div>
    </>
  );
}

/* ---------- slide 3: tell the hornbills apart ---------- */
const PARTS = { head: "Head and beak", body: "Body", tail: "Tail" };
const CLUE_ORDER = ["rufous", "great", "wreathed", "oriental"];
function Spot() {
  const [part, setPart] = useState("head");
  const [mode, setMode] = useState("explore");
  const [qi, setQi] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const q = CLUE_ORDER[qi];
  const spot = mode === "spot" && qi < CLUE_ORDER.length;
  const answer = (id) => { if (pick) return; setPick(id); if (id === q) setScore((s) => s + 1); };
  const start = (m) => { setMode(m); setQi(0); setPick(null); setScore(0); };
  return (
    <>
      <h2>Tell them apart</h2>
      <p>The four hornbills look similar in some ways. Zoom in on each part and find the features that tell them apart.</p>
      <div className="d124-lab">
        <div className="d124-row">
          <button className={`d124-chip${mode === "explore" ? " on" : ""}`} onClick={() => start("explore")}>Explore</button>
          <button className={`d124-chip${mode === "spot" ? " on" : ""}`} onClick={() => start("spot")}>Spot it</button>
          <span>|</span>
          {Object.keys(PARTS).map((k) => (
            <button key={k} className={`d124-chip${part === k ? " on" : ""}`} onClick={() => setPart(k)}>{PARTS[k]}</button>
          ))}
        </div>
        {spot && <div className="d124-scn green" key={qi}>Clue {qi + 1} of {CLUE_ORDER.length}: {byId[q].clue}. Which bird is it?</div>}
        <div className="d124-grid4">
          {B.map((b) => {
            const cls = spot && pick ? (b.id === q ? " ok" : b.id === pick ? " bad" : "") : "";
            return (
              <button key={b.id} className={`d124-card${spot && !pick ? " pick" : ""}${cls}`} onClick={() => spot && answer(b.id)}>
                <Crop b={b} part={part} />
                <b>{mode === "explore" || pick ? `(${b.fig}) ${b.n}` : `Bird (${b.fig})`}</b>
                {mode === "explore" && <small>{b.cap[part]}</small>}
              </button>
            );
          })}
        </div>
        {spot && pick && (
          <div className="d124-row">
            <span>{pick === q ? "Correct!" : `Not quite. It was the ${byId[q].n}.`}</span>
            <button className="d124-btn" onClick={() => { setQi(qi + 1); setPick(null); }}>{qi === CLUE_ORDER.length - 1 ? "See score" : "Next clue"}</button>
          </div>
        )}
        {mode === "spot" && qi >= CLUE_ORDER.length && (
          <div className="d124-def d124-pop">You spotted {score} of {CLUE_ORDER.length}. Scientists use features like these to tell similar species apart.</div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 4: what if the old trees disappear ---------- */
const XS = [100, 300, 500, 700];
const TREE_BIRDS = ["rufous", "oriental", "great", "wreathed"];
const THINK = [
  "(i) How can scientists keep track of so many species? By grouping them using their similarities and differences.",
  "(ii) What features help scientists distinguish them? Beak and casque shape, head and neck colour, throat pouch, body colour and tail.",
  "(iii) What if the large, old trees disappeared? The hornbills would lose nesting places and fruit, and the forest would change.",
];
function Forest() {
  const [cut, setCut] = useState([]);
  const [q, setQ] = useState(null);
  const toggle = (k) => setCut((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));
  const left = XS.length - cut.length;
  const last = cut.length ? byId[TREE_BIRDS[cut[cut.length - 1]]].n : "";
  return (
    <>
      <h2>If the old trees disappear</h2>
      <p>These large birds nest only in large, old trees with suitable cavities. Tap a tree to cut it. Tap it again to grow it back.</p>
      <div className="d124-lab">
        <div className="d124-forest">
          <svg className="d124-scene" viewBox="0 0 800 350">
            <defs>
              <linearGradient id="d124-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7dd3fc" /><stop offset="1" stopColor="#e0f2fe" />
              </linearGradient>
            </defs>
            <rect width="800" height="350" fill="url(#d124-sky)" />
            <circle cx="740" cy="45" r="26" fill="#fde047" />
            <rect y="318" width="800" height="32" fill="#4d7c0f" />
            {[200, 400, 600].map((x) => (
              <g key={x}><rect x={x - 5} y="280" width="10" height="40" fill="#92400e" /><circle cx={x} cy="275" r="22" fill="#65a30d" /></g>
            ))}
            {XS.map((x, k) => (
              <g key={x} className={`d124-tree${cut.includes(k) ? " fell" : ""}`} onClick={() => toggle(k)}
                role="button" tabIndex={0} aria-label={`Old tree ${k + 1}`}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle(k))}>
                <rect x={x - 16} y="120" width="32" height="230" rx="10" fill="#7c4a21" />
                <g className="d124-leaf">
                  <circle cx={x} cy="105" r="78" fill="#15803d" />
                  <circle cx={x - 48} cy="145" r="50" fill="#16a34a" />
                  <circle cx={x + 48} cy="145" r="50" fill="#16a34a" />
                  {[[-30, 80], [25, 100], [-5, 130], [45, 70]].map(([dx, y], i) => <circle key={i} cx={x + dx} cy={y} r="7" fill="#f97316" />)}
                </g>
                <ellipse cx={x} cy="205" rx="13" ry="19" fill="#2b1708" />
              </g>
            ))}
          </svg>
          {TREE_BIRDS.map((id, k) => (
            <div key={id} className={`d124-bird${cut.includes(k) ? " gone" : ""}`} style={{ left: `${XS[k] / 8}%`, top: `${(205 / 350) * 100}%` }}>
              <Crop b={byId[id]} part="head" className="d124-round" />
            </div>
          ))}
        </div>
        <div className="d124-meter"><div className="d124-fill" style={{ width: `${(left / 4) * 100}%`, background: left > 2 ? "#22c55e" : left > 0 ? "#f59e0b" : "#ef4444" }} /></div>
        <div className={`d124-box${left < 4 ? " warn" : ""}`}>
          <b>Old trees left: {left} of 4</b>
          {cut.length === 0 && "Every hornbill has a nesting tree and fruit to eat."}
          {cut.length > 0 && left > 0 && `The ${last} lost its nest tree and its fruit. The forest is changing.`}
          {left === 0 && " No old trees means no nests and no fruit, so the hornbills disappear from the forest."}
        </div>
        <div className="d124-row">
          <button className="d124-btn" disabled={!cut.length} onClick={() => setCut([])}>Grow the forest again</button>
        </div>
        <div className="d124-row">
          {THINK.map((t, i) => (
            <button key={i} className={`d124-chip${q === i ? " on" : ""}`} onClick={() => setQ(q === i ? null : i)}>Think ({["i", "ii", "iii"][i]})</button>
          ))}
        </div>
        {q !== null && <div className="d124-def d124-pop" key={q}>{THINK[q]}</div>}
      </div>
    </>
  );
}

/* ---------- slide 5: why we classify ---------- */
const BCOL = ["#f97316", "#0ea5e9", "#22c55e", "#a855f7", "#ec4899", "#eab308"];
const BEN = [
  { s: "A more organised study", f: "It makes the study of living organisms more organised and systematic.", sc: "Scientists keep records of millions of organisms, and the records are arranged in groups." },
  { s: "Similarities and differences", f: "It helps us understand the similarities and differences among living beings.", sc: "You compare a tiger and a leopard and note what is alike and what is different." },
  { s: "How organisms are related", f: "It helps us understand how different organisms are related to one another and how they interact.", sc: "Scientists learn which species depend on each other for food and shelter." },
  { s: "Naming new organisms", f: "It helps us in identifying and naming the newly discovered organisms.", sc: "A frog that no one has seen before is found in a forest. It needs a name and a group." },
  { s: "Protecting biodiversity", f: "It supports biodiversity conservation by identifying the organisms that are under the threat of extinction.", sc: "A bird species is found to be almost extinct, so a plan is made to protect it." },
  { s: "A common system", f: "It allows scientists all over the world to discuss about organisms using a common system.", sc: "Scientists in India and in Brazil use the same system to talk about one species." },
];
function Benefits() {
  const [mode, setMode] = useState("explore");
  const [open, setOpen] = useState(null);
  const [seen, setSeen] = useState([]);
  const [qi, setQi] = useState(0);
  const [bad, setBad] = useState(null);
  const [okI, setOkI] = useState(null);
  const [score, setScore] = useState(0);
  const [slip, setSlip] = useState(false);
  const start = (m) => { setMode(m); setQi(0); setBad(null); setOkI(null); setScore(0); setSlip(false); };
  const tap = (i) => {
    if (mode === "explore") { setOpen(i); setSeen((s) => (s.includes(i) ? s : [...s, i])); return; }
    if (qi >= BEN.length || okI !== null) return;
    if (i === qi) { setOkI(i); if (!slip) setScore((s) => s + 1); setTimeout(() => { setQi((v) => v + 1); setOkI(null); setSlip(false); setBad(null); }, 900); }
    else { setBad(i); setSlip(true); }
  };
  return (
    <>
      <h2>Why classify?</h2>
      <p>Biological classification helps in many ways. Explore the six benefits, then test yourself.</p>
      <div className="d124-lab">
        <div className="d124-row">
          <button className={`d124-chip${mode === "explore" ? " on" : ""}`} onClick={() => start("explore")}>Explore</button>
          <button className={`d124-chip${mode === "test" ? " on" : ""}`} onClick={() => start("test")}>Test me</button>
        </div>
        {mode === "test" && qi < BEN.length && <div className="d124-scn" key={qi}>Scenario {qi + 1} of {BEN.length}: {BEN[qi].sc}</div>}
        {mode === "test" && qi >= BEN.length && <div className="d124-def d124-pop">You matched {score} of {BEN.length} on the first try.</div>}
        <div className="d124-tiles">
          {BEN.map((b, i) => (
            <button key={b.s} style={{ "--c": BCOL[i] }}
              className={`d124-tile${mode === "explore" && open === i ? " open" : ""}${okI === i ? " ok" : ""}${bad === i ? " bad" : ""}`}
              onClick={() => tap(i)} onAnimationEnd={() => setBad(null)}>
              <span className="d124-num">{i + 1}</span>{b.s}
            </button>
          ))}
        </div>
        {mode === "explore" && (
          <>
            <div className="d124-meter"><div className="d124-fill" style={{ width: `${(seen.length / BEN.length) * 100}%`, background: "#22c55e" }} /></div>
            <div className="d124-box"><b>{seen.length} of {BEN.length} explored</b>{open === null ? "Tap a tile to read the benefit." : BEN[open].f}</div>
          </>
        )}
      </div>
    </>
  );
}

/* ---------- slide 6: build the definition ---------- */
const WORDS = "Biological classification is the scientific system of grouping living organisms based on their similarities and differences".split(" ");
const BANK = [9, 3, 13, 0, 6, 11, 2, 15, 7, 10, 4, 14, 1, 12, 5, 8];
function Define() {
  const [n, setN] = useState(0);
  const [bad, setBad] = useState(null);
  const done = n === WORDS.length;
  const tap = (i) => { if (i === n) { setN(n + 1); setBad(null); } else setBad(i); };
  return (
    <>
      <h2>Build the definition</h2>
      <p>Tap the words in the right order to complete the sentence.</p>
      <div className="d124-lab">
        <div className="d124-sentence">
          {WORDS.slice(0, n).map((w, i) => <span key={i} className="d124-word">{w}</span>)}
          {!done && <span style={{ color: "#94a3b8" }}>...</span>}
        </div>
        <div className="d124-bank">
          {BANK.map((i) => (
            <button key={i} disabled={i < n} className={`d124-chip${bad === i ? " bad" : ""}`} onClick={() => tap(i)} onAnimationEnd={() => setBad(null)}>{WORDS[i]}</button>
          ))}
        </div>
        <div className="d124-row"><button className="d124-chip" onClick={() => { setN(0); setBad(null); }}>Start again</button></div>
        {done && (
          <>
            <div className="d124-def d124-pop">Well done! The four hornbills share many features, so they are grouped together as hornbills.</div>
            <div className="d124-avatars">
              {B.map((b, i) => (
                <div key={b.id} className="d124-av d124-pop" style={{ animationDelay: `${i * 0.15}s` }}>
                  <Crop b={b} part="head" className="d124-round" />{b.n}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

/* ---------- main ---------- */
const SLIDES = [
  { t: "Library", C: Library },
  { t: "Pakke", C: Pakke },
  { t: "Tell apart", C: Spot },
  { t: "Old trees", C: Forest },
  { t: "Why classify", C: Benefits },
  { t: "Definition", C: Define },
];

export default function Patterns() {
  const [i, setI] = useState(0);
  const { C } = SLIDES[i];
  return (
    <div className="d124-page">
      <div className="d124-head">
        <span className="d124-tag">12.4</span>
        <h1>The Need for Classification</h1>
      </div>
      <div className="d124-bars">
        {SLIDES.map((s, k) => (
          <button key={s.t} className={k === i ? "on" : k < i ? "seen" : ""} onClick={() => setI(k)} aria-label={s.t} />
        ))}
      </div>
      <C key={i} />
      <div className="d124-foot">
        <button className="d124-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{SLIDES[i].t} · {i + 1} / {SLIDES.length}</span>
        <button className="d124-btn" disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next</button>
      </div>
    </div>
  );
}