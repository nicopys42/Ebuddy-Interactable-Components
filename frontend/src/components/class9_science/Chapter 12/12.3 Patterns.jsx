import { useState } from "react";
import animalsImg from "../asset/Animals.png"; // put Animals.png in the same folder
import "./12.3 Patterns.css";

const W = 2576, H = 1237;
const WHEN = { day: "Day", night: "Night", both: "Both" };
const WHERE = { tree: "Tree", ground: "Ground", water: "Water", air: "Air" };
const FOOD = { plants: "Plants", animals: "Animals", both: "Plants and animals" };

// x, y, rx, ry = hot-zone position on the picture (picture units 2576 x 1237)
// t = when seen, w = where it lives, f = what it eats
const A = [
  { id: "peacock", n: "Peacock", x: 105, y: 330, rx: 110, ry: 170, t: "day", w: "tree", f: "both" },
  { id: "leopard", n: "Leopard", x: 410, y: 480, rx: 180, ry: 110, t: "both", w: "ground", f: "animals" },
  { id: "chital", n: "Spotted deer", x: 330, y: 600, rx: 90, ry: 140, t: "day", w: "ground", f: "plants" },
  { id: "macaque", n: "Lion-tailed macaque", x: 490, y: 690, rx: 140, ry: 130, t: "day", w: "tree", f: "both" },
  { id: "bear", n: "Sloth bear", x: 790, y: 570, rx: 140, ry: 100, t: "both", w: "ground", f: "both" },
  { id: "tiger", n: "Tiger", x: 1150, y: 470, rx: 150, ry: 150, t: "both", w: "ground", f: "animals" },
  { id: "langur", n: "Grey langur", x: 1230, y: 140, rx: 150, ry: 140, t: "day", w: "tree", f: "plants" },
  { id: "eagle", n: "Black eagle", x: 820, y: 160, rx: 90, ry: 75, t: "day", w: "air", f: "animals" },
  { id: "dragonfly", n: "Dragonfly", x: 750, y: 365, rx: 55, ry: 50, t: "day", w: "air", f: "animals" },
  { id: "rabbit", n: "Rabbit", x: 1260, y: 900, rx: 90, ry: 100, t: "day", w: "ground", f: "plants" },
  { id: "python", n: "Python", x: 1700, y: 480, rx: 200, ry: 130, t: "night", w: "tree", f: "animals" },
  { id: "porcupine", n: "Porcupine", x: 1990, y: 700, rx: 90, ry: 80, t: "night", w: "ground", f: "plants" },
  { id: "owl", n: "Owl", x: 2140, y: 340, rx: 60, ry: 80, t: "night", w: "tree", f: "animals" },
  { id: "bat", n: "Bat", x: 1990, y: 290, rx: 120, ry: 60, t: "night", w: "air", f: "animals" },
  { id: "loris", n: "Slender loris", x: 2420, y: 590, rx: 110, ry: 120, t: "night", w: "tree", f: "both" },
  { id: "civet", n: "Civet", x: 2010, y: 960, rx: 170, ry: 70, t: "night", w: "ground", f: "both" },
  { id: "frog", n: "Frog", x: 1695, y: 1075, rx: 45, ry: 35, t: "night", w: "ground", f: "animals" },
  { id: "gharial", n: "Gharial", x: 2000, y: 1190, rx: 240, ry: 50, t: "night", w: "water", f: "animals" },
];
const byId = Object.fromEntries(A.map((a) => [a.id, a]));

/* ---------- shared pieces ---------- */
function Photo({ cls, onPick, cap }) {
  const sel = A.find((a) => cls(a) === "sel");
  const pct = (v, m) => `${(v / m) * 100}%`;
  const below = sel && sel.y - sel.ry < 90;
  const lx = sel ? Math.min(88, Math.max(12, (sel.x / W) * 100)) : 0;
  return (
    <div className="d121-photo">
      <img src={animalsImg} alt="A jungle: day on the left, night on the right, with many animals" />
      <svg className="d121-ov" viewBox={`0 0 ${W} ${H}`}>
        {sel && (
          <>
            <defs>
              <filter id="d121-blur"><feGaussianBlur stdDeviation="22" /></filter>
              <mask id="d121-mask">
                <rect width={W} height={H} fill="#fff" />
                <ellipse cx={sel.x} cy={sel.y} rx={sel.rx * 1.25} ry={sel.ry * 1.25} fill="#000" filter="url(#d121-blur)" />
              </mask>
            </defs>
            <rect className="d121-dim" width={W} height={H} mask="url(#d121-mask)" />
          </>
        )}
        {A.map((a) => (
          <ellipse
            key={a.id} className="d121-hit" cx={a.x} cy={a.y} rx={a.rx} ry={a.ry}
            onClick={() => onPick(a.id)}
          />
        ))}
      </svg>
      {A.map((a) => (
        <button
          key={a.id}
          className={`d121-pin ${cls(a) || ""} ${a.t}`}
          style={{ left: pct(a.x, W), top: pct(a.y, H) }}
          aria-label={a.n}
          onClick={() => onPick(a.id)}
        ><i /></button>
      ))}
      {sel && (
        <div className={`d121-label${below ? " below" : ""}`}
          style={{ left: `${lx}%`, top: pct(below ? sel.y + sel.ry : sel.y - sel.ry, H) }}>
          {sel.n}
        </div>
      )}
      {cap && <span className="d121-cap">{cap}</span>}
    </div>
  );
}

function Thumb({ a, size = 64 }) {
  const s = Math.min(H, Math.max(220, 2 * Math.max(a.rx, a.ry) * 1.25));
  const cx = Math.min(Math.max(a.x, s / 2), W - s / 2);
  const cy = Math.min(Math.max(a.y, s / 2), H - s / 2);
  return (
    <span
      className="d121-thumb"
      style={{
        width: size, height: size,
        backgroundImage: `url(${animalsImg})`,
        backgroundSize: `${(W / s) * 100}% auto`,
        backgroundPosition: `${((cx - s / 2) / (W - s)) * 100}% ${((cy - s / 2) / (H - s)) * 100}%`,
      }}
    />
  );
}

/* ---------- slide 1: spot and filter ---------- */
function Spot() {
  const [f, setF] = useState(null);
  const [sel, setSel] = useState(null);
  const [seen, setSeen] = useState([]);
  const pick = (id) => { setSel(id); setSeen((s) => (s.includes(id) ? s : [...s, id])); };
  return (
    <>
      <h2>Let us observe</h2>
      <p>Tap the animals to meet them. Then use the filters to light up the animals active in the day, at night, or at both times.</p>
      <div className="d121-lab">
        <Photo
          cap="Day side  |  Night side"
          onPick={pick}
          cls={(a) => (a.id === sel ? "sel" : f ? (a.t === f ? "hot" : "off") : seen.includes(a.id) ? "done" : "")}
        />
        <div className="d121-row">
          {Object.keys(WHEN).map((k) => (
            <button key={k} className={`d121-chip${f === k ? " on" : ""}`} onClick={() => setF(f === k ? null : k)}>
              {WHEN[k]} animals
            </button>
          ))}
        </div>
        <div className="d121-box">
          <b>{sel ? byId[sel].n : "Tap an animal"}</b>
          Met {seen.length} of {A.length} animals
          {f && <> · {A.filter((a) => a.t === f).length} animals are lit up for "{WHEN[f]}"</>}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 2: Table 12.1 ---------- */
function Table1() {
  const [pick, setPick] = useState(null);
  const [w, setW] = useState(null);
  const [t, setT] = useState(null);
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState("Tap an animal in the picture to begin.");
  const choose = (id) => { setPick(id); setW(null); setT(null); setMsg(`${byId[id].n}: where does it live, and when is it seen?`); };
  const check = () => {
    const a = byId[pick];
    if (w === a.w && t === a.t) {
      setRows((r) => [...r.filter((x) => x.id !== a.id), { id: a.id, w, t }]);
      setMsg(`Correct! ${a.n} is added to Table 12.1.`);
      setPick(null); setW(null); setT(null);
    } else if (w !== a.w) setMsg("Not quite. Look at where it is standing, hanging or flying in the picture.");
    else setMsg("Not quite. Which half of the picture is it in? Big hunters like the tiger are active at both times.");
  };
    const show = () => {
    const a = byId[pick];
    setW(a.w); setT(a.t);
    setRows((r) => [...r.filter((x) => x.id !== a.id), { id: a.id, w: a.w, t: a.t }]);
    setMsg(`${a.n}: found on the ${WHERE[a.w].toLowerCase()}, seen ${WHEN[a.t].toLowerCase()}. Added to the table.`);
  };
  const showAll = () => {
    setRows(A.map((a) => ({ id: a.id, w: a.w, t: a.t })));
    setPick(null); setW(null); setT(null);
    setMsg("All animals are added to Table 12.1.");
  };
  return (
    <>
      <h2>Fill Table 12.1</h2>
      <p>Choose an animal, decide where it is found and when it is seen, then check your answer.</p>
      <div className="d121-lab">
        <Photo onPick={choose} cls={(a) => (a.id === pick ? "sel" : rows.some((r) => r.id === a.id) ? "done" : "")} />
        <div className="d121-row">
          <b>Where:</b>
          {Object.keys(WHERE).map((k) => (
            <button key={k} disabled={!pick} className={`d121-chip${w === k ? " on" : ""}`} onClick={() => setW(k)}>{WHERE[k]}</button>
          ))}
        </div>
        <div className="d121-row">
          <b>When:</b>
          {Object.keys(WHEN).map((k) => (
            <button key={k} disabled={!pick} className={`d121-chip${t === k ? " on" : ""}`} onClick={() => setT(k)}>{WHEN[k]}</button>
          ))}
          <button className="d121-btn" disabled={!pick || !w || !t} onClick={check}>Check</button>
          <button className="d121-chip" disabled={!pick} onClick={show}>Show</button>
          <button className="d121-chip" onClick={showAll}>Show all</button>
        </div>
        <div className={`d121-box${msg.startsWith("Not") ? " warn" : ""}`}>{msg}</div>
               {rows.length > 0 && (
          <div className="d121-tblwrap">
            <table className="d121-tbl">
              <thead><tr><th>Organism</th><th>Where found</th><th>When seen</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="d121-pop">
                    <td><div className="d121-who"><Thumb a={byId[r.id]} size={36} /><span>{byId[r.id].n}</span></div></td>
                    <td><span className="d121-badge">{WHERE[r.w]}</span></td>
                    <td><span className={`d121-badge ${r.t}`}>{WHEN[r.t]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 3: Table 12.2 grouping criteria ---------- */
const CRIT = {
  f: { label: "What it eats", key: "f", map: FOOD },
  w: { label: "Where it lives", key: "w", map: WHERE },
  t: { label: "When it is active", key: "t", map: WHEN },
};
const BAR = ["#f97316", "#0ea5e9", "#22c55e", "#a855f7"];
function Group() {
  const [c, setC] = useState("f");
  const { key, map } = CRIT[c];
  const cols = Object.keys(map).map((k) => ({ k, items: A.filter((a) => a[key] === k) })).filter((g) => g.items.length);
  const big = cols.reduce((m, g) => (g.items.length > m.items.length ? g : m), cols[0]);
  const keys = Object.keys(CRIT);
  const surprise = () => { const o = keys.filter((k) => k !== c); setC(o[Math.floor(Math.random() * o.length)]); };
  let n = 0;
  return (
    <>
      <h2>Group the organisms</h2>
      <p>Pick a criterion and watch all 18 animals jump into their groups. Hover over an animal to make it wiggle.</p>
      <div className="d121-lab">
        <div className="d121-row">
          {keys.map((k) => (
            <button key={k} className={`d121-chip${c === k ? " on" : ""}`} onClick={() => setC(k)}>{CRIT[k].label}</button>
          ))}
          <button className="d121-btn" onClick={surprise}>Surprise me</button>
        </div>
        <div className="d121-cols" key={c}>
          {cols.map((g, i) => (
            <div key={g.k} className="d121-col">
              <div className="d121-colhead" style={{ background: BAR[i % BAR.length] }}>
                {map[g.k]} <span>{g.items.length}</span>
              </div>
              <div className="d121-meter"><div className="d121-fill" style={{ width: `${(g.items.length / A.length) * 100}%`, background: BAR[i % BAR.length] }} /></div>
              <div className="d121-stickers">
                {g.items.map((a) => (
                  <div key={a.id} className="d121-sticker" style={{ animationDelay: `${n++ * 0.05}s` }}>
                    <Thumb a={a} size={52} />{a.n}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="d121-def">Biggest group: <b>{map[big.k]}</b> with {big.items.length} animals. Change the criterion and the groups change too.</div>
      </div>
    </>
  );
}
/* ---------- slide 4: odd one out ---------- */
const ROUNDS = [
  { q: "Eats only plants", ids: ["chital", "python", "rabbit", "langur"], odd: "python", why: "A python eats animals." },
  { q: "Seen at night", ids: ["owl", "bat", "peacock", "loris"], odd: "peacock", why: "The peacock is seen in the day." },
  { q: "Can fly", ids: ["eagle", "tiger", "dragonfly", "bat"], odd: "tiger", why: "The tiger walks on the ground." },
  { q: "Lives on trees", ids: ["rabbit", "langur", "macaque", "loris"], odd: "rabbit", why: "The rabbit lives on the ground." },
];
function Odd() {
  const [r, setR] = useState(0);
  const [p, setP] = useState(null);
  const [score, setScore] = useState(0);
  if (r >= ROUNDS.length)
    return (
      <>
        <h2>Odd one out</h2>
        <div className="d121-lab">
          <div className="d121-def">You scored {score} out of {ROUNDS.length}. Every group follows one criterion, and the odd one out breaks it.</div>
          <div className="d121-row"><button className="d121-btn" onClick={() => { setR(0); setP(null); setScore(0); }}>Play again</button></div>
        </div>
      </>
    );
  const R = ROUNDS[r];
  const done = p !== null;
  return (
    <>
      <h2>Odd one out</h2>
      <p>Round {r + 1} of {ROUNDS.length}. Three animals match the criterion. Tap the one that does not.</p>
      <div className="d121-lab">
        <div className="d121-def"><b>Criterion: {R.q}</b></div>
        <div className="d121-opts">
          {R.ids.map((id) => (
            <button
              key={id}
              disabled={done}
              className={`d121-opt${done && id === R.odd ? " ok" : ""}${p === id && id !== R.odd ? " bad" : ""}`}
              onClick={() => { setP(id); if (id === R.odd) setScore((s) => s + 1); }}
              style={{ opacity: 1 }}
            >
              <Thumb a={byId[id]} size={96} />
              {byId[id].n}
            </button>
          ))}
        </div>
        {done && (
          <div className="d121-box">
            <b>{p === R.odd ? "Correct!" : "Not this time."}</b>
            {byId[R.odd].n} is the odd one out. {R.why}
          </div>
        )}
        <div className="d121-row">
          <button className="d121-btn" disabled={!done} onClick={() => { setR(r + 1); setP(null); }}>
            {r === ROUNDS.length - 1 ? "See score" : "Next round"}
          </button>
        </div>
      </div>
    </>
  );
}

/* ---------- slide 5: criteria detective (12.3.1) ---------- */
const BASES = ["General features", "Mode of nutrition", "Internal structures", "Cell structure", "Ecological role", "Reproduction", "Genetic similarity"];
const CLUES = [
  { c: "Has a backbone and a bony skeleton", b: 2, d: "Skeletal patterns and the organs or tissues inside are internal structures." },
  { c: "Cannot make its own food and must eat others", b: 1, d: "Mode of nutrition: autotrophic (makes food) or heterotrophic (eats others)." },
  { c: "Long slender body, no legs, about 3 m long", b: 0, d: "Shape, size and body organisation are general features." },
  { c: "Single-celled, with no nucleus", b: 3, d: "Cell structure: unicellular or multicellular, eukaryotic or prokaryotic, cell wall present or absent." },
  { c: "Reproduces by budding or by laying eggs", b: 5, d: "Reproduction can be asexual, sexual, or both." },
  { c: "DNA sequences are almost identical", b: 6, d: "Scientists study inherited features in detail using DNA: genetic similarity." },
  { c: "Recycles dead matter as a decomposer", b: 4, d: "Ecological role: producer, consumer or decomposer." },
];
const BCOL = ["#f97316", "#0ea5e9", "#22c55e", "#a855f7", "#ec4899", "#eab308", "#14b8a6"];
function Detective() {
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState([]);
  const [bad, setBad] = useState(null);
  const [note, setNote] = useState("Pick a clue card, then tap the basis tile it belongs to.");
  const solvedBy = Object.fromEntries(done.map((i) => [CLUES[i].b, i]));
  const tryBase = (i) => {
    if (solvedBy[i] !== undefined) return;
    if (sel === null) return setNote("Pick a clue card first.");
    if (CLUES[sel].b === i) { setDone((d) => [...d, sel]); setNote(`Correct! ${CLUES[sel].d}`); setSel(null); setBad(null); }
    else { setBad(i); setNote("Not that one. Read the clue again."); }
  };
  return (
    <>
      <h2>Basis detective</h2>
      <p>Scientists classify living things using several criteria. Match each clue to its basis.</p>
      <div className="d121-lab">
        <div className="d121-meter"><div className="d121-fill" style={{ width: `${(done.length / CLUES.length) * 100}%`, background: "#22c55e" }} /></div>
        <b>{done.length} of {CLUES.length} solved</b>
        <div className="d121-clues">
          {CLUES.map((k, i) => (
            <button key={i} disabled={done.includes(i)} className={`d121-clue2${sel === i ? " on" : ""}`} onClick={() => { setSel(i); setBad(null); }}>
              <span className="d121-num">{i + 1}</span>{k.c}
            </button>
          ))}
        </div>
        <div className="d121-tiles">
          {BASES.map((b, i) => {
            const s = solvedBy[i];
            return (
              <button key={b} className={`d121-tile${s !== undefined ? " solved" : ""}${bad === i ? " bad" : ""}`} style={{ "--c": BCOL[i] }} onClick={() => tryBase(i)}>
                <b>{b}</b>
                {s !== undefined && <small className="d121-pop">{CLUES[s].c}</small>}
              </button>
            );
          })}
        </div>
        <div className={`d121-box${note.startsWith("Not") ? " warn" : ""}`}>{note}</div>
        {done.length === CLUES.length && <div className="d121-def d121-pop">All seven bases found. Classification uses many criteria together.</div>}
      </div>
    </>
  );
}
/* ---------- slide 6: similarity and ancestry (Pause and ponder) ---------- */
function Ancestry() {
  const [on, setOn] = useState([]);
  const [ans, setAns] = useState(null);
  const toggle = (i) => setOn((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));
  const n = on.length;
  const stage = n <= 2 ? 0 : n <= 5 ? 1 : 2;
  const STAGES = ["Strangers", "Cousins", "Close family"];
  const opts = ["They must live in the same place", "They may have evolved from common ancestors", "They are not related at all"];
  return (
    <>
      <h2>Pause and ponder</h2>
      <p>Tiger and leopard: tap each basis on which they are alike and watch the link grow.</p>
      <div className="d121-lab">
        <div className="d121-pair">
          <div className="d121-who2"><Thumb a={byId.tiger} size={96} /><b>Tiger</b></div>
          <div className="d121-link"><div className="d121-fill" style={{ width: `${(n / BASES.length) * 100}%`, background: "#f472b6" }} /></div>
          <div className="d121-who2"><Thumb a={byId.leopard} size={96} /><b>Leopard</b></div>
        </div>
        <div className="d121-stages">
          {STAGES.map((s, i) => <span key={s} className={`d121-stage${n > 0 && i === stage ? " on" : ""}`}>{s}</span>)}
        </div>
        <div className="d121-tiles">
          {BASES.map((b, i) => (
            <button key={b} className={`d121-tile${on.includes(i) ? " solved" : ""}`} style={{ "--c": BCOL[i] }} onClick={() => toggle(i)}>
              <b>{on.includes(i) ? "✓ " : ""}{b}</b>
            </button>
          ))}
        </div>
        <p><b>If two organisms share many features, what can we say?</b></p>
        <div className="d121-row">
          {opts.map((o, i) => (
            <button key={o} className={`d121-chip${ans === i ? (i === 1 ? " ok" : " bad") : ""}`} onClick={() => setAns(i)}>{o}</button>
          ))}
        </div>
        {ans === 1 && (
          <div className="d121-def d121-pop">
            Similar organisms are placed together. Scientists say they have evolved from common ancestors, and this helps us understand the diversity of life.
            <div className="d121-tree">
              <svg viewBox="0 0 300 130">
                <text x="150" y="14" className="d121-tt">Common ancestor</text>
                <circle cx="150" cy="40" r="10" fill="#f472b6" />
                <path className="d121-branch" d="M150 50 L70 100" />
                <path className="d121-branch" d="M150 50 L230 100" />
                <text x="70" y="120" className="d121-tt">Tiger</text>
                <text x="230" y="120" className="d121-tt">Leopard</text>
              </svg>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- main ---------- */
const SLIDES = [
  { t: "Observe", C: Spot },
  { t: "Table 12.1", C: Table1 },
  { t: "Table 12.2", C: Group },
  { t: "Odd one out", C: Odd },
  { t: "Bases", C: Detective },
  { t: "Ponder", C: Ancestry },
];

export default function Classify() {
  const [i, setI] = useState(0);
  const { C } = SLIDES[i];
  return (
    <div className="d121-page">
      <div className="d121-head">
        <span className="d121-tag">12.3</span>
        <h1>How to Classify Organisms?</h1>
      </div>
      <div className="d121-bars">
        {SLIDES.map((s, k) => (
          <button key={s.t} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={s.t} />
        ))}
      </div>
      <C key={i} />
      <div className="d121-foot">
        <button className="d121-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{SLIDES[i].t} · {i + 1} / {SLIDES.length}</span>
        <button className="d121-btn" disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next</button>
      </div>
    </div>
  );
}