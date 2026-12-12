import { useState, useMemo } from "react";
import "./3.4 Tissue.css";
import bodyImg from "../asset/msk-body-flipped-original.jpg"
import armImg from "../asset/hand.png";
import armRelaxedImg from "../asset/relaxed.png";
import armMidImg from "../asset/mid.png";

/* ================= data ================= */
const PARTS = [
  { id: "bones", n: 1, x: 56, y: 31, title: "Bones", text: "The hard frame. Bones help you stand upright and protect delicate organs. The adult skeleton is about 12–15% of body weight." },
  { id: "cartilage", n: 2, x: 59, y: 11, title: "Cartilage", text: "Smooth, flexible tissue that cushions the ends of bones at a joint." },
  { id: "muscles", n: 3, x: 35, y: 32, title: "Muscles", text: "Muscles contract and pull on bones to make them move. They cannot push." },
  { id: "tendon", n: 4, x: 44, y: 74, title: "Tendon", text: "A strong, flexible band that joins a muscle to a bone and passes the pulling force on." },
  { id: "joint", n: 5, x: 65, y: 34, title: "Joint", text: "A junction between two or more bones. Joints allow movement." },
  { id: "ligament", n: 6, x: 37, y: 89, title: "Ligament", text: "A tough band that joins one bone to another bone and keeps the joint stable." },
];

const MOVES = ["Complete rotation", "Partial rotation", "Bending", "Turning / side-raising / up-down"];
const ROWS = [
  { part: "Elbow", ans: [0, 0, 1, 0], why: "Hinge joint: moves in one direction.", fixed: true },
  { part: "Shoulder", ans: [1, 1, 1, 1], why: "Ball-and-socket joint: moves in many directions." },
  { part: "Knee", ans: [0, 0, 1, 0], why: "Hinge joint: bends and straightens." },
  { part: "Neck", ans: [0, 1, 1, 1], why: "Pivot joint at the top: turns side to side, nods." },
  { part: "Fingers", ans: [0, 0, 1, 1], why: "Hinge and gliding joints: bend and spread." },
  { part: "Toes", ans: [0, 0, 1, 1], why: "Hinge and gliding joints: bend and wiggle." },
  { part: "Wrist", ans: [0, 1, 1, 1], why: "Gliding joint: small movements in several directions." },
];

const PAIRS = [
  { k: "Tendon", v: "Joins muscle to bone" },
  { k: "Ligament", v: "Joins bone to bone" },
  { k: "Cartilage", v: "Cushions the ends of bones" },
  { k: "Muscle", v: "Contracts to pull a bone" },
];
const SHUFFLED = [PAIRS[2], PAIRS[0], PAIRS[3], PAIRS[1]];

const PONDER = [
  { q: "Why can your elbow move in only one direction, but your shoulder in many?", a: "The joints are different types. Elbow is a hinge. Shoulder is a ball-and-socket." },
  { q: "Why can't muscles push a bone back?", a: "Muscles only pull when they contract. Another muscle on the other side pulls the bone back." },
];

/* ================= slide 1: parts ================= */
function Parts() {
  const [sel, setSel] = useState(PARTS[0]);
  return (
    <section className="t34-section">
      <div className="t34-sec-head"><span className="t34-tag">3.4</span><h2>The musculoskeletal system</h2></div>
      <p className="t34-p">Bones, muscles, joints, cartilage, tendons and ligaments work together so you can stand, move and keep your posture. The nervous system controls them. Tap a number.</p>
      <div className="t34-card t34-pin-wrap">
        <div className="t34-pic" style={{ maxWidth: 280 }}>
          <img src={bodyImg} alt="Human body: skeleton on one half, muscles on the other" draggable="false" />
           
          {PARTS.map((p) => (
            <button key={p.id} className={"t34-pin" + (sel.id === p.id ? " is-sel" : "")} style={{ left: p.x + "%", top: p.y + "%" }}
              aria-label={p.title} aria-pressed={sel.id === p.id} onClick={() => setSel(p)}>{p.n}</button>
          ))}
        </div>
        <div className="t34-callout good" key={sel.id}>
          <h4>{sel.n}. {sel.title}</h4>
          <p>{sel.text}</p>
        </div>
      </div>
    </section>
  );
}


/* ================= slide 2: arm lab ================= */
const ARM_STEPS = [
  { title: "1. Muscle contracts", text: "The biceps muscle gets shorter and thicker.", label: "Biceps muscle", lx: 468, ly: 205, tx: 405, ty: 235 },
  { title: "2. Tendon pulls", text: "The tendon passes the pull to the forearm bone.", label: "Tendon", lx: 485, ly: 525, tx: 440, ty: 445 },
  { title: "3. Bone moves", text: "The forearm bone swings up toward the shoulder.", label: "Forearm bones", lx: 640, ly: 345, tx: 600, ty: 285 },
  { title: "4. Joint is the pivot", text: "The elbow joint lets the bone turn. Bone alone cannot move.", label: "Elbow joint", lx: 215, ly: 560, tx: 370, ty: 505 },
];

/* ================= slide 2: arm lab ================= */
function ArmLab() {
  const [pull, setPull] = useState(0); // 0 to 100

  let currentImg = armRelaxedImg;
  let stageLabel = "Relaxed";
  let statusTitle = "1. Relaxed";
  let statusText = "The biceps muscle is relaxed, long, and thin. Forearm rests downward.";

  if (pull >= 34 && pull < 67) {
    currentImg = armMidImg;
    stageLabel = "Pulling";
    statusTitle = "2. Pulling";
    statusText = "The biceps shortens and pulls the tendon, raising the forearm closer to the shoulder.";
  } else if (pull >= 67) {
    currentImg = armImg;
    stageLabel = "Contracted";
    statusTitle = "3. Contracted";
    statusText = "The biceps is fully contracted, short, and thick, pulling the forearm bone up at the elbow joint.";
  }

  return (
    <section className="t34-section">
      <div className="t34-sec-head">
        <span className="t34-tag">Try it</span>
        <h2>Muscles pull bones</h2>
      </div>
      <p className="t34-p">
        When a muscle contracts, the tendon passes the pull to the bone. The bone moves at the joint.
      </p>

      <div className="t34-card">
        <svg
          className="t34-armfig"
          viewBox="0 0 800 600"
          role="img"
          aria-label={`${statusTitle}: ${statusText}`}
        >
          <image
            href={currentImg}
            x="0"
            y="0"
            width="800"
            height="600"
          />
        </svg>

        {/* Slider row with current state label */}
     <div className="t34-slider-row">
  <span className="t34-lbl">Muscle {m}%</span>
  <span>{range[0]}%</span>
  <input type="range" min={range[0]} max={range[1]} step="1" value={m} aria-label="Muscle percentage" onChange={(e) => setMus(+e.target.value)} />
  <span>{range[1]}%</span>
</div>
        {/* Quick buttons */}
        <div className="t34-btns" style={{ justifyContent: "flex-start", marginTop: 12 }}>
          <button
            type="button"
            className={"t34-btn" + (pull < 34 ? "" : " ghost")}
            onClick={() => setPull(0)}
          >
            Relaxed
          </button>
          <button
            type="button"
            className={"t34-btn" + (pull >= 34 && pull < 67 ? "" : " ghost")}
            onClick={() => setPull(50)}
          >
            Pulling
          </button>
          <button
            type="button"
            className={"t34-btn" + (pull >= 67 ? "" : " ghost")}
            onClick={() => setPull(100)}
          >
            Contract
          </button>
        </div>

        <div className="t34-callout good" style={{ marginTop: 12 }}>
          <h4>{statusTitle}</h4>
          <p>{statusText}</p>
        </div>
      </div>
    </section>
  );
}
/* ================= slide 3: activity 3.4 ================= */
/* ================= slide 3: activity 3.4 ================= */
function Calc() {
  const [w, setW] = useState(50);
  const [sex, setSex] = useState("f");
  const [bone, setBone] = useState(13.5);
  const [mus, setMus] = useState(35);
  const [mates, setMates] = useState("");

  const range = sex === "m" ? [40, 50] : [30, 40];
  const m = Math.min(Math.max(mus, range[0]), range[1]);
  const bKg = (w * bone) / 100;
  const mKg = (w * m) / 100;

  const bonePct = ((bone - 12) / (15 - 12)) * 100;
  const musPct = ((m - range[0]) / (range[1] - range[0])) * 100;

  const switchSex = (nextSex) => {
    setSex(nextSex);
    setMus(nextSex === "m" ? 45 : 35);
  };

  const avg = useMemo(() => {
    const v = mates.split(",").map((s) => parseFloat(s)).filter((x) => !isNaN(x) && x > 0);
    return v.length ? ((v.reduce((s, x) => s + x, 0) + mKg) / (v.length + 1)).toFixed(1) : null;
  }, [mates, mKg]);

  return (
    <section className="t34-section">
      <div className="t34-sec-head"><span className="t34-tag">Activity 3.4</span><h2>Let us investigate</h2></div>
      <p className="t34-p">What share of your body weight comes from bones and muscles? Enter your weight and estimate.</p>
      <div className="t34-card">
        <label className="t34-field">Body weight (kg)
          <input type="number" min="10" max="150" value={w} onChange={(e) => setW(Math.max(0, +e.target.value))} />
        </label>
        <div className="t34-tabs" role="group" aria-label="Body type">
          <button type="button" className={"t34-tab" + (sex === "f" ? " is-on" : "")} onClick={() => switchSex("f")}>Female</button>
          <button type="button" className={"t34-tab" + (sex === "m" ? " is-on" : "")} onClick={() => switchSex("m")}>Male</button>
        </div>
        <div className="t34-slider-row">
  <span className="t34-lbl">Bone {bone}%</span>
  <span>12%</span>
  <input type="range" min="12" max="15" step="0.5" value={bone} aria-label="Bone percentage" onChange={(e) => setBone(+e.target.value)} />
  <span>15%</span>
</div>
<div className="t34-slider-row">
  <span className="t34-lbl">Muscle {m}%</span>
  <span>{range[0]}%</span>
  <input type="range" min={range[0]} max={range[1]} step="1" value={m} aria-label="Muscle percentage" onChange={(e) => setMus(+e.target.value)} />
  <span>{range[1]}%</span>
</div>
<p className="t34-note">
  Typical adult range: bones 12–15%, muscles {range[0]}–{range[1]}% ({sex === "m" ? "male" : "female"}). You can't go below or above these.
</p>

    <div className="t34-stack">
  <div className="t34-seg bone" style={{ width: bone + "%" }}>Bones</div>
  <div className="t34-seg muscle" style={{ width: m + "%" }}>Muscles</div>
  <div className="t34-seg rest" style={{ flex: 1 }}>Everything else</div>
</div>
     
        <div className="t34-table">
          <div className="t34-tr head"><span>Part</span><span>Share</span><span>Weight</span></div>
          <div className="t34-tr"><span>Bones</span><span>{bone}%</span><span>{bKg.toFixed(1)} kg</span></div>
          <div className="t34-tr"><span>Muscles</span><span>{m}%</span><span>{mKg.toFixed(1)} kg</span></div>
        </div>
        <p className="t34-note">These are estimates. Averages vary with age, gender and body type.</p>
        <label className="t34-field">Classmates' muscle weights (kg), comma separated
          <input type="text" placeholder="e.g. 17, 19.5, 16" value={mates} onChange={(e) => setMates(e.target.value)} />
        </label>
        {avg && <div className="t34-callout good"><p>Class average muscle weight (with yours): <strong>{avg} kg</strong></p></div>}
        <div className="t34-callout">
          <p>Think: why do bone and muscle mass differ between people, and how do they affect overall weight?</p>
        </div>
      </div>
    </section>
  );
}
/* ================= slide 4: activity 3.5 ================= */
function Moves() {
  const [g, setG] = useState(() => ROWS.map((r) => (r.fixed ? r.ans.slice() : [null, null, null, null])));
  const [checked, setChecked] = useState(false);
  const cycle = (i, j) => setG((p) => p.map((row, ri) => (ri !== i ? row : row.map((v, ci) => (ci !== j ? v : v === null ? 1 : v === 1 ? 0 : null)))));
  const done = g.flat().every((v) => v !== null);
  const label = (v) => (v === null ? "–" : v ? "Yes" : "No");
  return (
    <section className="t34-section">
      <div className="t34-sec-head"><span className="t34-tag">Activity 3.5</span><h2>Let us observe</h2></div>
      <p className="t34-p">Move each body part. Tap a box to mark Yes or No. Then check.</p>
      <div className="t34-scroll">
        <table className="t34-grid">
          <thead><tr><th>Body part</th>{MOVES.map((m) => <th key={m}>{m}</th>)}</tr></thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={r.part}>
                <td>{r.part}{checked && <span className="t34-why">{r.why}</span>}</td>
                {g[i].map((v, j) => (
                  <td key={j}>
                    <button className={"t34-cellbtn" + (checked && !r.fixed ? (v === r.ans[j] ? " ok" : " bad") : "")}
                      disabled={r.fixed || checked} onClick={() => cycle(i, j)}>{label(v)}</button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="t34-btns">
        <button className="t34-btn" disabled={!done || checked} onClick={() => setChecked(true)}>Check answers</button>
        <button className="t34-btn ghost" onClick={() => { setChecked(false); setG(ROWS.map((r) => (r.fixed ? r.ans.slice() : [null, null, null, null]))); }}>Reset</button>
      </div>
      {!done && <p className="t34-note">Fill every box to check.</p>}
      {checked && (
        <div className="t34-callout good">
          <h4>Why the difference?</h4>
          <p>Joints allow movement, but bones cannot move on their own. The joint type decides the directions. Muscles supply the pull.</p>
        </div>
      )}
    </section>
  );
}

/* ================= slide 5: quick check ================= */
function Check() {
  const [pick, setPick] = useState(null);
  const [done, setDone] = useState({});
  const [bad, setBad] = useState(null);
  const [flip, setFlip] = useState({});
  const all = Object.keys(done).length === PAIRS.length;
  const choose = (v) => {
    if (!pick) return;
    if (pick.v === v) { setDone((d) => ({ ...d, [pick.k]: true })); setPick(null); setBad(null); }
    else { setBad(v); setTimeout(() => setBad(null), 450); }
  };
  const matched = (v) => PAIRS.some((p) => p.v === v && done[p.k]);
  return (
    <section className="t34-section">
      <div className="t34-sec-head"><span className="t34-tag">Quick check</span><h2>Match and ponder</h2></div>
      <p className="t34-p">Tap a part on the left. Then tap what it does.</p>
      <div className="t34-match">
        <div className="t34-col">
          {PAIRS.map((p) => (
            <button key={p.k} disabled={done[p.k]} className={"t34-m-item" + (done[p.k] ? " ok" : pick?.k === p.k ? " is-sel" : "")} onClick={() => setPick(p)}>{p.k}</button>
          ))}
        </div>
        <div className="t34-col">
          {SHUFFLED.map((p) => (
            <button key={p.v} disabled={matched(p.v)} className={"t34-m-item" + (matched(p.v) ? " ok" : bad === p.v ? " bad" : "")} onClick={() => choose(p.v)}>{p.v}</button>
          ))}
        </div>
      </div>
      {all && <p className="t34-msg ok">All matched. Well done!</p>}
      <h3 className="t34-p" style={{ fontWeight: 600, margin: "16px 0 4px" }}>Ponder</h3>
      <div className="t34-ponder">
        {PONDER.map((c, i) => (
          <button key={i} className={"t34-flip" + (flip[i] ? " is-flip" : "")} onClick={() => setFlip((f) => ({ ...f, [i]: !f[i] }))} aria-label="Flip card">
            <span className="t34-flip-in">
              <span className="t34-face front"><small>Think</small><strong>{c.q}</strong><em>Tap to flip</em></span>
              <span className="t34-face back"><small>Answer</small><span>{c.a}</span></span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ================= shell ================= */
const SLIDES = [
  { name: "Parts", C: Parts },
  { name: "Muscles pull", C: ArmLab },
  { name: "Activity 3.4", C: Calc },
  { name: "Activity 3.5", C: Moves },
  { name: "Quick check", C: Check },
];

export default function MusculoskeletalSystem() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (n) => { setDir(n > i ? 1 : -1); setI(n); };
  const { C } = SLIDES[i];
  return (
    <div className="t34-page">
      <header className="t34-hero">
        <h1>3.4 The musculoskeletal system</h1>
        <p>How bones, muscles and joints help you move.</p>
      </header>
      <nav className="t34-nav" aria-label="Slides">
        <div className="t34-bars">
          {SLIDES.map((s, n) => (
            <button key={s.name} className={"t34-bar" + (n === i ? " now" : "")} aria-label={s.name} aria-current={n === i} onClick={() => go(n)} />
          ))}
        </div>
      </nav>
      <div className="t34-slide" key={i} style={{ "--dir": dir }}>
        <C />
      </div>
      <footer className="t34-footer">
        <button className="t34-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
        <span>{i + 1} / {SLIDES.length} · {SLIDES[i].name}</span>
        <button className="t34-btn" disabled={i === SLIDES.length - 1} onClick={() => go(i + 1)}>Next</button>
      </footer>
    </div>
  );
}