import React, { useEffect, useRef, useState } from "react";
import "./3.5 Tissue.css";
import skeletonImg from "../asset/skelteon.png";
import ballImg from "../asset/ball_joint.png";
import fixedImg from "../asset/fixed_joint.png";
import hingeImg from "../asset/hinge_joint.png";
import pivotImg from "../asset/pivot_joint.png";
import Lottie from "lottie-react";
import sidewaysAnim from "../asset/sideways.json";
import forwardAnim from "../asset/forward.json";
import circleAnim from "../asset/circle.json";
import neckAnim from "../asset/neck.json";
import elbowAnim from "../asset/elbow.json";
import kneeAnim from "../asset/knee.json";

/* ---------- data ---------- */
const TYPES = {
  ball: { name: "Ball and socket", color: "#e8710a", moves: "Forward, backward, sideways and in circles" },
  hinge: { name: "Hinge", color: "#059669", moves: "Bends and straightens in one direction, like a door" },
  pivot: { name: "Pivot", color: "#1e88e5", moves: "Turns from side to side, like a doorknob" },
  fixed: { name: "Fixed", color: "#c0392b", moves: "No movement" },
};

/* ---------- small helpers ---------- */
const press = (fn) => ({
  role: "button",
  tabIndex: 0,
  onClick: fn,
  onKeyDown: (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  },
});
function Head({ tag }) {
  return (
    <div className="t35-sec-head">
      <span className="t35-tag">{tag}</span>
    </div>
  );
}

const Bone = ({ d, w = 12 }) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke="#8d7b63" strokeWidth={w + 3} />
    <path d={d} stroke="#f3ead8" strokeWidth={w} />
  </g>
);

/* ---------- slide 1: warm-up ---------- */
const TRIES = [
  { emoji: "🙆", ask: "Swing your whole arm in a big circle. Can you?", yes: true, why: "Your shoulder lets the arm travel all the way round." },
  { emoji: "💪", ask: "Now swing only your lower arm in a circle from the elbow, keeping the upper arm still. Can you?", yes: false, why: "The elbow mainly bends and straightens." },
  { emoji: "🙅", ask: "Shake your head to say 'no'. Can you?", yes: true, why: "Your neck lets your head turn side to side." },
];

function WarmUp() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const q = TRIES[i];
  const go = (n) => { setI(n); setPick(null); };

  return (
    <section className="t35-section">
      <Head tag="3.5" title="Types of Joints" />
      <p className="t35-p">A <b>joint</b> is a place where bones meet. Try these moves yourself.</p>
      <div className="t35-card t35-warm">
        <div className="t35-emoji" aria-hidden="true">{q.emoji}</div>
        <p className="t35-prompt">{q.ask}</p>
        <div className="t35-big-row">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              type="button"
              className={`t35-big ${pick === v ? (v === q.yes ? "ok" : "bad") : ""}`}
              onClick={() => setPick(v)}
            >
              {v ? "Yes, I can" : "No, I can't"}
            </button>
          ))}
        </div>
        {pick !== null && (
          <div className="t35-callout">
            {pick === q.yes ? "" : "Try the move once more. "}
            {q.why}
          </div>
        )}
        <div className="t35-dots">
          {TRIES.map((_, n) => (
            <button key={n} type="button" aria-label={`Move ${n + 1}`} className={`t35-dotbtn ${n === i ? "is-on" : ""}`} onClick={() => go(n)} />
          ))}
        </div>
      </div>
      <p className="t35-note">Different joints allow different movements. Let's find out why.</p>
    </section>
  );
}

/* ---------- slide 2: magic skeleton ---------- */
/* x, y = pixel position of each joint on skelteon.png, measured on a 1655 x 2212 grid.
   Change these numbers if a dot sits in the wrong place. */
const SKEL_W = 1655;
const SKEL_H = 2212;

const MAGIC = [
  { id: "fixed", img: fixedImg, where: "Skull", card: { left: 1, top: 4 }, anchor: [27, 14],
    text: "Skull bones are locked together. They do not move, so the brain stays safe.",
    spots: [[829, 170]] },
  { id: "pivot", img: pivotImg, where: "Neck", card: { left: 73, top: 4 }, anchor: [73, 14],
    text: "The skull turns on the backbone, so you can shake your head 'no'.",
    spots: [[829, 410]] },
  { id: "hinge", img: hingeImg, where: "Elbows and knees", card: { left: 1, top: 63 }, anchor: [27, 73],
    text: "Like a door hinge, these bend and straighten in one direction.",
    spots: [[580, 838], [1078, 838], [725, 1535], [932, 1535]] },
  { id: "ball", img: ballImg, where: "Shoulders and hips", card: { left: 73, top: 63 }, anchor: [73, 73],
    text: "A round ball sits in a hollow, so these can move many ways, even in circles.",
    spots: [[645, 520], [1015, 520], [715, 1080], [945, 1080]] },
];

/* image fills the height of a square stage and is centred */
const IMG_W = (SKEL_W / SKEL_H) * 100;
const toStage = ([x, y]) => [(100 - IMG_W) / 2 + (x / SKEL_W) * IMG_W, (y / SKEL_H) * 100];

function SkeletonExplorer() {
  const [sel, setSel] = useState("ball");
  const [n, setN] = useState(0);
  const [seen, setSeen] = useState(["ball"]);
  const [xray, setXray] = useState(false);
  const [tour, setTour] = useState(false);

  const joint = MAGIC.find((m) => m.id === sel);
  const info = TYPES[sel];
  const [zx, zy] = joint.spots[n % joint.spots.length];

  const show = (id, index = 0) => {
    setSel(id);
    setN(index);
    setSeen((old) => (old.includes(id) ? old : [...old, id]));
  };

  useEffect(() => {
    if (!tour) return undefined;
    const timer = setTimeout(() => {
      const next = MAGIC[(MAGIC.findIndex((m) => m.id === sel) + 1) % MAGIC.length];
      show(next.id);
    }, 3500);
    return () => clearTimeout(timer);
  }, [tour, sel]);

  const pick = (id, index) => { setTour(false); show(id, index); };

  return (
    <section className="t35-section" style={{ "--joint": info.color }}>
      <Head tag="Explore" title="skeleton" />
      <p className="t35-note">Tap a joint model or a glowing dot. Discovered {seen.length} of {MAGIC.length}.</p>

      <div className={`t35-magic ${xray ? "is-xray" : ""}`}>
        <img className="t35-magic-skel" src={skeletonImg} alt="Human skeleton" />

        <svg className="t35-magic-lines" viewBox="0 0 100 100" aria-hidden="true" key={sel}>
          {joint.spots.map((spot, i) => {
            const [x, y] = toStage(spot);
            const [ax, ay] = joint.anchor;
            const d = `M${ax} ${ay} Q ${(ax + x) / 2} ${Math.min(ay, y) - 4} ${x} ${y}`;
            return (
              <g key={i}>
                <path className="t35-magic-line" d={d} pathLength="1" />
                <circle className="t35-magic-spark" r="1.1">
                  <animateMotion dur="1.4s" begin={`${i * 0.2}s`} repeatCount="indefinite" path={d} />
                </circle>
              </g>
            );
          })}
        </svg>

        {MAGIC.map((m) =>
          m.spots.map((spot, i) => {
            const [x, y] = toStage(spot);
            return (
              <button
                key={`${m.id}-${i}`}
                type="button"
                aria-label={`${TYPES[m.id].name} joint: ${m.where}`}
                className={`t35-magic-dot ${sel === m.id ? "is-on" : ""}`}
                style={{ left: `${x}%`, top: `${y}%` }}
                onClick={() => pick(m.id, i)}
              />
            );
          })
        )}

        {MAGIC.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={sel === m.id}
            className={`t35-magic-card ${m.id} ${sel === m.id ? "is-on" : ""}`}
            style={{ left: `${m.card.left}%`, top: `${m.card.top}%`, "--c": TYPES[m.id].color }}
            onClick={() => pick(m.id, 0)}
          >
            <span className="t35-magic-pic"><img src={m.img} alt="" /></span>
            <b>{TYPES[m.id].name}</b>
          </button>
        ))}
      </div>

      <div className="t35-btns">
        <button type="button" className="t35-btn" onClick={() => setTour((v) => !v)}>
          {tour ? "Stop tour" :  "Tour"}
        </button>
        <button type="button" className="t35-btn ghost" aria-pressed={xray} onClick={() => setXray((v) => !v)}>
          {xray ? "Normal view" : "X-ray view"}
        </button>
      </div>

      <div className="t35-magic-info" key={`${sel}-${n}`}>
        <button
          type="button"
          className="t35-magic-lens"
          aria-label="Zoomed joint. Tap to see the next one"
          onClick={() => pick(sel, (n + 1) % joint.spots.length)}
        >
          <img src={skeletonImg} alt="" style={{ left: `${50 - (zx * 700) / SKEL_W}%`, top: `${50 - (zy * 700) / SKEL_W}%` }} />
        </button>
        <div className="t35-magic-text">
          <h4>{info.name} joint: {joint.where}</h4>
          <p>{joint.text}</p>
          <p><b>Movement:</b> {info.moves}.</p>
          {joint.spots.length > 1 && <p className="t35-note">Tap the lens to jump to the next one.</p>}
        </div>
      </div>
    </section>
  );
}

/* ---------- Lottie player ---------- */
function LottieBox({ data, playing, label }) {
  const anim = useRef(null);

  useEffect(() => {
    if (playing) anim.current?.play();
    else anim.current?.pause();
  }, [playing, data]);

  return (
    <div
      role="img"
      aria-label={label}
      style={{ width: "100%", maxWidth: 460, aspectRatio: "6 / 5", margin: "8px auto", background: "#fff", borderRadius: 10, overflow: "hidden" }}
    >
      <Lottie key={label} lottieRef={anim} animationData={data} loop autoplay={playing} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}

/* ---------- slide 3: ball and socket ---------- */
const BALL_MODES = [
  { id: "side", label: "Sideways", data: sidewaysAnim, note: "The arm lifts out to the side and comes down." },
  { id: "front", label: "Forward and back", data: forwardAnim, note: "The arm swings in front of and behind the body." },
  { id: "circle", label: "Circle", data: circleAnim, note: "The arm sweeps round in a full circle." },
];

function BallSocket() {
  const [mode, setMode] = useState("side");
  const [playing, setPlaying] = useState(true);
  const current = BALL_MODES.find((m) => m.id === mode);

  return (
    <section className="t35-section">
      <Head tag="3.5.1" title="Ball and socket joint" />
      <p className="t35-p">
        The rounded top of the upper arm bone (the <b>ball</b>) fits into a shallow hollow of the shoulder bone (the <b>socket</b>).
        With the collarbone, the shoulder forms the <b>shoulder girdle</b>, which joins the arm to the skeleton.
      </p>
      <div className="t35-tabs">
        {BALL_MODES.map((m) => (
          <button key={m.id} type="button" className={`t35-tab ${mode === m.id ? "is-on" : ""}`} onClick={() => setMode(m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      <LottieBox data={current.data} playing={playing} label={`Arm moving: ${current.label}`} />
      <div className="t35-btns">
        <button type="button" className="t35-btn" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
        <span>{current.note}</span>
      </div>
    </section>
  );
}

/* ---------- slide 4: hinge ---------- */
/* ---------- slide 4: hinge ---------- */
const HINGES = [
  { id: "elbow", label: "Elbow", data: elbowAnim, note: "The lower arm bends up and straightens again." },
  { id: "knee", label: "Knee", data: kneeAnim, note: "The lower leg bends backwards. The kneecap protects the knee." },
];

function Hinge() {
  const [part, setPart] = useState("elbow");
  const [playing, setPlaying] = useState(true);
  const current = HINGES.find((h) => h.id === part);

  return (
    <section className="t35-section">
      <Head tag="3.5.2" title="Hinge joint" />
      <p className="t35-p">The elbow and knee bend and straighten in <b>one direction only</b>, like a door hinge.</p>
      <div className="t35-tabs">
        {HINGES.map((h) => (
          <button key={h.id} type="button" className={`t35-tab ${part === h.id ? "is-on" : ""}`} onClick={() => setPart(h.id)}>
            {h.label}
          </button>
        ))}
      </div>
      <LottieBox data={current.data} playing={playing} label={`${current.label} bending`} />
      <div className="t35-btns">
        <button type="button" className="t35-btn" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
        <span>{current.note}</span>
      </div>
    </section>
  );
}

/* ---------- slide 5: pivot ---------- */
function Pivot() {
  const [playing, setPlaying] = useState(true);

  return (
    <section className="t35-section">
      <Head tag="3.5.3" title="Pivot joint" />
      <p className="t35-p">
        Keep a hand on the back of your neck and shake your head 'no'. The skull joins the backbone through a <b>pivot joint</b>,
        so the head can turn from side to side.
      </p>
      <LottieBox data={neckAnim} playing={playing} label="Head shaking no" />
      <div className="t35-btns">
        <button type="button" className="t35-btn" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
      </div>
      <div className="t35-callout good">Think of a doorknob turning in its socket. That is how a pivot works.</div>
    </section>
  );
}

/* ---------- slide 6: fixed ---------- */
function Fixed() {
  const [tries, setTries] = useState(0);
  const [open, setOpen] = useState(false);

  return (
    <section className="t35-section">
      <Head tag="3.5.4" title="Fixed joints" />
      <p className="t35-p">
        The skull is a hard case of flat bones joined tightly by <b>fixed joints</b>. It protects the brain, eyes and ears,
        even while your body moves.
      </p>
      <svg className="t35-svg" viewBox="0 0 260 250" aria-label="Skull with fixed joints">
        <g key={tries} className={tries ? "t35-shake" : ""}>
          <path d="M55 120 C45 10 215 10 205 120 L190 158 L165 166 L162 184 L98 184 L95 166 L70 158Z" fill="#f3ead8" stroke="#8d7b63" strokeWidth="3" />
          <path d="M130 32 l-7 12 10 10 -9 12 8 10 M62 92 l14 -6 8 10 14 -8 12 8 12 -8 10 8 14 -10 12 8 12 -10 10 8 18 -2" fill="none" stroke="#c0392b" strokeWidth="3" />
          <ellipse cx="100" cy="128" rx="18" ry="20" fill="#5d5141" />
          <ellipse cx="160" cy="128" rx="18" ry="20" fill="#5d5141" />
          <path d="M130 144 l-9 20 h18z" fill="#5d5141" />
        </g>
        <path
          className="t35-jaw"
          style={{ transform: open ? "translateY(20px)" : "none" }}
          d="M82 180 L98 190 L162 190 L178 180 L170 212 Q130 232 90 212Z"
          fill="#f3ead8" stroke="#8d7b63" strokeWidth="3"
        />
        <text x="12" y="22" fontSize="13" fill="#c0392b">Red lines = fixed joints</text>
      </svg>
      <div className="t35-btns">
        <button type="button" className="t35-btn" onClick={() => setTries((n) => n + 1)}>Try to move a skull bone</button>
        <button type="button" className="t35-btn ghost" onClick={() => setOpen((o) => !o)}>{open ? "Close jaw" : "Open jaw"}</button>
      </div>
      {tries > 0 && <p className="t35-msg ok" role="status">The whole skull shakes together. No bone slides past another.</p>}
      {open && <div className="t35-callout">Good to know: the lower jaw is the one skull bone that moves freely. That is how you chew and talk.</div>}
    </section>
  );
}

/* ---------- slide 7: pause and ponder (dance poses) ---------- */
const POSES = [
  {
    name: "Pose A",
    head: [120, 45],
    limbs: ["M120 66 L120 140", "M120 80 L80 70 L72 30", "M120 80 L166 96 L204 86", "M120 140 L84 170 L96 220", "M120 140 L156 170 L144 220"],
    points: [
      { x: 80, y: 70, part: "elbow", type: "hinge" },
      { x: 120, y: 80, part: "shoulder", type: "ball" },
      { x: 84, y: 170, part: "knee", type: "hinge" },
    ],
  },
  {
    name: "Pose B",
    head: [134, 46],
    limbs: ["M126 66 L116 138", "M124 80 L88 110 L112 126", "M124 80 L162 54 L196 26", "M116 138 L112 182 L108 222", "M116 138 L164 148 L152 196"],
    points: [
      { x: 130, y: 62, part: "neck", type: "pivot" },
      { x: 116, y: 138, part: "hip", type: "ball" },
      { x: 164, y: 148, part: "knee", type: "hinge" },
    ],
  },
];

function Ponder() {
  const [p, setP] = useState(0);
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState(null);
  const pose = POSES[p];
  const point = pose.points[at];
  const choose = (n) => { setAt(n); setPick(null); };

  return (
    <section className="t35-section">
      <Head tag="Pause and Ponder" title="Joints in dance" />
      <p className="t35-p">Indian classical and folk dances use many joints at once. Pick a numbered joint and name its type.</p>
      <div className="t35-tabs">
        {POSES.map((x, n) => (
          <button key={x.name} type="button" className={`t35-tab ${p === n ? "is-on" : ""}`} onClick={() => { setP(n); choose(0); }}>
            {x.name}
          </button>
        ))}
      </div>
      <svg className="t35-svg" viewBox="0 0 260 240" aria-label={`Dancer ${pose.name}`}>
        <g fill="none" stroke="#6d28d9" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
          {pose.limbs.map((d) => <path key={d} d={d} />)}
        </g>
        <circle cx={pose.head[0]} cy={pose.head[1]} r="20" fill="#f0b98a" />
        {pose.points.map((pt, n) => (
          <g key={pt.part} className="t35-hit" aria-label={`Joint ${n + 1}: ${pt.part}`} {...press(() => choose(n))}>
            <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />
            <circle cx={pt.x} cy={pt.y} r="12" fill={at === n ? "#f5b82e" : "#111827"} stroke="#fff" strokeWidth="3" />
            <text x={pt.x} y={pt.y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={at === n ? "#111827" : "#fff"}>{n + 1}</text>
          </g>
        ))}
      </svg>
      <p className="t35-prompt">Joint {at + 1} is the {point.part}. What type is it?</p>
      <div className="t35-chips">
        {Object.entries(TYPES).map(([id, info]) => (
          <button
            key={id}
            type="button"
            className={`t35-chip ${pick === id ? (id === point.type ? "ok" : "bad") : ""}`}
            onClick={() => setPick(id)}
          >
            {info.name}
          </button>
        ))}
      </div>
      {pick && (
        <p className={`t35-msg ${pick === point.type ? "ok" : "bad"}`} role="status">
          {pick === point.type ? `Correct! Movement: ${TYPES[point.type].moves}.` : "Not quite. Move your own " + point.part + " and try again."}
        </p>
      )}
    </section>
  );
}

/* ---------- slide 8: quick check + go beyond ---------- */
const LEFT = ["shoulder", "elbow", "neck", "skull"];
const RIGHT = [
  { key: "neck", text: "Pivot: turns side to side" },
  { key: "skull", text: "Fixed: does not move" },
  { key: "shoulder", text: "Ball and socket: moves in circles" },
  { key: "elbow", text: "Hinge: bends one way" },
];

function QuickCheck() {
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [flip, setFlip] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const answer = (key) => {
    if (!sel) return;
    if (key === sel) {
      setDone((d) => [...d, key]);
      setSel(null);
      return;
    }
    setWrong(key);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setWrong(null), 500);
  };

  return (
    <section className="t35-section">
      <Head tag="Quick check" title="Match the joint" />
      <p className="t35-note">Tap a body part, then tap its joint.</p>
      <div className="t35-card">
        <div className="t35-match">
          <div className="t35-col">
            {LEFT.map((k) => (
              <button key={k} type="button" disabled={done.includes(k)} className={`t35-m-item ${sel === k ? "is-sel" : ""} ${done.includes(k) ? "ok" : ""}`} onClick={() => setSel(k)}>
                {k[0].toUpperCase() + k.slice(1)}
              </button>
            ))}
          </div>
          <div className="t35-col">
            {RIGHT.map((r) => (
              <button key={r.key} type="button" disabled={done.includes(r.key)} className={`t35-m-item ${done.includes(r.key) ? "ok" : ""} ${wrong === r.key ? "bad" : ""}`} onClick={() => answer(r.key)}>
                {r.text}
              </button>
            ))}
          </div>
        </div>
        {done.length === LEFT.length && (
          <>
            <p className="t35-msg ok" role="status">All matched. Well done!</p>
            <div className="t35-confetti" aria-hidden="true">
              {Array.from({ length: 24 }, (_, n) => (
                <span key={n} style={{ left: `${(n * 41) % 100}%`, animationDelay: `${(n % 6) * 0.12}s`, background: Object.values(TYPES)[n % 4].color }} />
              ))}
            </div>
          </>
        )}
      </div>

      <h3 className="t35-sub">Ready to go beyond</h3>
      <button type="button" className={`t35-flip ${flip ? "is-flip" : ""}`} aria-pressed={flip} onClick={() => setFlip((f) => !f)}>
        <span className="t35-flip-in">
          <span className="t35-face front" aria-hidden={flip}>
            <small>Think</small>
            <b>Bone marrow can help people with some blood diseases. How?</b>
            <em>Tap to flip</em>
          </span>
          <span className="t35-face back" aria-hidden={!flip}>
            <span>
              Bone marrow has <b>stem cells</b>, which can divide and make new cells. In a marrow transplant, a healthy donor's
              stem cells are given to patients with diseases such as leukaemia or thalassaemia.
            </span>
          </span>
        </span>
      </button>
    </section>
  );
}

/* ---------- page shell ---------- */
const SLIDES = [WarmUp, SkeletonExplorer, BallSocket, Hinge, Pivot, Fixed, Ponder, QuickCheck];
const SLIDE_TITLES = [
  "Types of joints",
  "Explore the skeleton",
  "Ball and socket joint",
  "Hinge joint",
  "Pivot joint",
  "Fixed joints",
  "Joints in dance",
  "Match the joint",
];

export default function TypesOfJoints() {
  const [[i, dir], setPos] = useState([0, 1]);
  const Slide = SLIDES[i];
  const go = (n) => setPos([n, n > i ? 1 : -1]);

  return (
    <div className="t35-page">
      <header className="t35-hero">
  <h1>3.5 Types of Joints</h1>
  <div className="t35-subline">{SLIDE_TITLES[i]}</div>
</header>

<nav className="t35-bars" aria-label="Slides">
  {SLIDES.map((_, n) => (
    <button
      key={n}
      type="button"
      aria-label={`Slide ${n + 1}: ${SLIDE_TITLES[n]}`}
      aria-current={n === i ? "step" : undefined}
      className={`t35-bar ${n === i ? "now" : ""}`}
      onClick={() => go(n)}
    />
  ))}
</nav>
      <div className="t35-slide" key={i} style={{ "--dir": dir }}>
        <Slide />
      </div>
      <footer className="t35-footer">
  <button type="button" className="t35-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
  <button type="button" className="t35-btn" disabled={i === SLIDES.length - 1} onClick={() => go(i + 1)}>Next</button>
</footer>
    </div>
  );
}