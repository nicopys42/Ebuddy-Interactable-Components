import React, { useEffect, useRef, useState } from "react";
import "./3.6 Tissue.css";
import skeletonImg from "../asset/skelteon.png";
import ribcageImg from "../asset/ribcage.svg";

/* ---------- helpers ---------- */
function Head({ tag }) {
  return (
    <div className="t36-sec-head">
      <span className="t36-tag">{tag}</span>
    </div>
  );
}

/* skelteon.png drawn on a 1655 x 2212 grid, so every position below uses these units */
const Skeleton = () => <image href={skeletonImg} width="1655" height="2212" preserveAspectRatio="none" className="t36-skel" />;

/* ---------- slide 1: the framework ---------- */
const PARTS = [
  { id: "all", label: "Whole body", cx: 829, cy: 1130, s: 0.47, title: "A framework of bones",
    text: "The skeletal system is a framework of bones. It gives strength and protects delicate internal organs." },
  { id: "skull", label: "Skull", cx: 829, cy: 240, s: 2.6, ring: [829, 235, 130, 165], title: "Skull",
    text: "A hard case of bones at the top of the body. It protects the brain." },
  { id: "spine", label: "Vertebral column", cx: 829, cy: 700, s: 1.25, ring: [829, 700, 65, 350], title: "Vertebral column (backbone)",
    text: "It starts at the base of the skull. It is made of small bones called vertebrae and helps us stand upright." },
  { id: "ribs", label: "Rib cage", cx: 829, cy: 660, s: 1.9, ring: [829, 660, 215, 220], title: "Rib cage",
    text: "12 pairs of ribs form a protective cage around the heart and lungs." },
];

function Framework() {
  const [id, setId] = useState("all");
  const p = PARTS.find((x) => x.id === id);

  return (
    <section className="t36-section">
      <Head tag="3.6" title="Skeletal System" />
      <p className="t36-note">Tap a part to zoom in.</p>
      <div className="t36-tabs">
        {PARTS.map((x) => (
          <button key={x.id} type="button" className={`t36-tab ${id === x.id ? "is-on" : ""}`} onClick={() => setId(x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      <svg className="t36-svg" viewBox="0 0 1000 1100" aria-label={p.title}>
        <g className="t36-zoom" style={{ transform: `translate(${500 - p.cx * p.s}px, ${550 - p.cy * p.s}px) scale(${p.s})` }}>
          <Skeleton />
          {p.ring && (
            <ellipse key={p.id} className="t36-ring" cx={p.ring[0]} cy={p.ring[1]} rx={p.ring[2]} ry={p.ring[3]} />
          )}
        </g>
      </svg>
      <div className="t36-callout" key={id}>
        <h4>{p.title}</h4>
        <p>{p.text}</p>
      </div>
    </section>
  );
}

/* ---------- slide 2: backbone ---------- */
const SPINE_COUNT = 14;

function spineShape(bend) {
  let x = 150;
  let y = 372;
  return Array.from({ length: SPINE_COUNT }, (_, i) => {
    const curve = Math.sin((i / (SPINE_COUNT - 1)) * Math.PI * 2) * 9; /* natural S shape */
    const angle = curve + (bend * i) / (SPINE_COUNT - 1);
    const w = 58 - i * 1.9;
    const piece = { x, y, angle, w };
    const rad = (angle * Math.PI) / 180;
    x += Math.sin(rad) * 24;
    y -= Math.cos(rad) * 24;
    return piece;
  });
}

function Backbone() {
  const [bend, setBend] = useState(0);
  const [part, setPart] = useState("vertebra");
  const spine = spineShape(bend);
  const top = spine[SPINE_COUNT - 1];

  return (
    <section className="t36-section">
      <Head tag="Explore" title="The flexible backbone" />
      <p className="t36-p">
        The <b>vertebral column</b> (spine) is a flexible column of small bones called <b>vertebrae</b>.
        Between them are <b>cartilage discs</b>.
      </p>
      <div className="t36-split">
        <svg className="t36-svg" viewBox="0 0 320 400" aria-label="Bending backbone">
          <defs>
            <linearGradient id="t36-bone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#c9ab7f" />
              <stop offset="0.45" stopColor="#f6e8cc" />
              <stop offset="1" stopColor="#bd9c70" />
            </linearGradient>
          </defs>
          {spine.map((v, i) => (
            <g key={i} transform={`translate(${v.x} ${v.y}) rotate(${v.angle})`}>
              {/* disc under each vertebra */}
              <ellipse
                className="t36-hit" cx="0" cy="1" rx={v.w / 2 - 2} ry="5"
                fill={part === "disc" ? "#3b82f6" : "#b9d3e6"} stroke="#5b7f9e"
                onClick={() => setPart("disc")}
              />
              <g className="t36-hit" onClick={() => setPart("vertebra")}>
                <rect x={v.w / 2 - 6} y="-16" width="22" height="9" rx="4.5" fill="url(#t36-bone)" stroke="#8d7049" />
                <path
                  d={`M${-v.w / 2} -20 Q0 -16 ${v.w / 2} -20 Q${v.w / 2 - 6} -12 ${v.w / 2} -4 Q0 -8 ${-v.w / 2} -4 Q${-v.w / 2 + 6} -12 ${-v.w / 2} -20Z`}
                  fill="url(#t36-bone)" stroke={part === "vertebra" ? "#e8710a" : "#8d7049"} strokeWidth={part === "vertebra" ? 2 : 1.2}
                />
              </g>
            </g>
          ))}
          <ellipse cx={top.x + Math.sin((top.angle * Math.PI) / 180) * 46} cy={top.y - Math.cos((top.angle * Math.PI) / 180) * 46} rx="24" ry="20" fill="url(#t36-bone)" stroke="#8d7049" />
          <path d="M112 378 Q150 366 188 378 L170 396 Q150 402 130 396Z" fill="url(#t36-bone)" stroke="#8d7049" />
        </svg>
        <div className="t36-info">
          <div className="t36-callout" key={part}>
            <h4>{part === "disc" ? "Cartilage disc" : "Vertebra"}</h4>
            <p>
              {part === "disc"
                ? "A soft cushion between two vertebrae. It lets us bend and twist without injuring the spinal cord."
                : "One small bone of the backbone. Many vertebrae together support the body and help us stand upright."}
            </p>
          </div>
          <p className="t36-note">Tap a bone or a blue disc.</p>
        </div>
      </div>
      <label className="t36-slider-row">
        <span className="t36-day-lbl">Bend</span>
        <input type="range" min="-70" max="70" value={bend} onChange={(e) => setBend(Number(e.target.value))} />
      </label>
      <div className="t36-callout good">Each joint bends only a little. All of them together make a big, smooth bend.</div>
    </section>
  );
}

/* ---------- slide 3: rib cage ---------- */


function RibCage() {
  const [count, setCount] = useState(0);
  const [organs, setOrgans] = useState(false);

  return (
    <section className="t36-section">
      <div className="t36-sec-head">
        <span className="t36-tag">Count</span>
      
      </div>
      <p className="t36-p">
        Ribs join the <b>spine</b> at the back and the <b>breast bone (sternum)</b> in front, using flexible cartilage.
        Count the pairs.
      </p>
      {organs ? (
        <img
          src={ribcageImg}
          alt="Rib cage with lungs, heart, diaphragm, liver and stomach"
          className="t36-svg t36-fade"
          style={{ height: "auto" }}
        />
      ) : (
        <svg className="t36-svg" viewBox="0 0 320 340" aria-label={`Rib cage with ${count} pairs counted`}>
          <rect x="153" y="22" width="14" height="296" rx="7" fill="#e3cfa8" stroke="#8d7049" />
          {Array.from({ length: 12 }, (_, i) => {
            const y = 40 + i * 21;
            const w = i < 6 ? 62 + i * 13 : 127 - (i - 6) * 9;
            const floating = i >= 10;
            const reach = floating ? 40 : 14;
            const lit = i < count;
            return (
              <g key={i} fill="none" strokeLinecap="round">
                {[-1, 1].map((side) => {
                  const d = `M${160 + side * 8} ${y} C${160 + side * w} ${y - 14} ${160 + side * (w + 8)} ${y + 34} ${160 + side * reach} ${y + 30 - (i > 6 ? 8 : 0)}`;
                  return (
                    <g key={side}>
                      <path d={d} stroke={lit ? "#b45309" : "#8d7049"} strokeWidth="8" />
                      <path d={d} stroke={lit ? "#fbbf24" : "#f3e4c4"} strokeWidth="5" />
                    </g>
                  );
                })}
                {lit && <text x="12" y={y + 8} fontSize="11" fontWeight="700" fill="#b45309">{i + 1}</text>}
              </g>
            );
          })}
          <path d="M150 62 Q160 54 170 62 L167 210 Q160 232 153 210Z" fill="#dbe7f0" stroke="#6c8aa3" />
        </svg>
      )}
      <div className="t36-btns">
        <button type="button" className="t36-btn" disabled={count === 12} onClick={() => setCount((c) => c + 1)}>Count next pair</button>
        <button type="button" className="t36-btn ghost" onClick={() => setCount(0)}>Reset</button>
        <button type="button" className="t36-btn ghost" aria-pressed={organs} onClick={() => setOrgans((o) => !o)}>
          {organs ? "Hide organs" : "What is inside?"}
        </button>
      </div>
      <p className="t36-msg" role="status">{count} of 12 pairs counted{count === 12 ? ". That is the whole cage!" : ""}</p>
      {organs && <div className="t36-callout">The rib cage protects vital organs such as the <b>heart</b> and <b>lungs</b>.</div>}
    </section>
  );
}

/* ---------- slide 4: breathing ---------- */
function Breathing() {
  const [b, setB] = useState(0); /* 0 = breathed out, 1 = breathed in */
  const [auto, setAuto] = useState(true);
  const [inhaling, setInhaling] = useState(true);
  const last = useRef(0);

  useEffect(() => {
    if (!auto) return undefined;
    let frame;
    let start;
    const tick = (now) => {
      if (start === undefined) start = now;
      const value = (1 - Math.cos((now - start) / 700)) / 2;
      setInhaling(value >= last.current);
      last.current = value;
      setB(value);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [auto]);

  const grow = (sx, sy) => `translate(829 620) scale(${sx} ${sy}) translate(-829 -620)`;

  return (
    <section className="t36-section">
      <Head tag="Think" title="How can a strong cage move?" />
      <p className="t36-p">The cartilage is flexible, so the rib cage can <b>expand and contract</b> when you breathe.</p>
      <svg className="t36-svg" viewBox="490 340 678 620" aria-label="Chest moving while breathing">
        <clipPath id="t36-chest"><ellipse cx="829" cy="665" rx="200" ry="235" /></clipPath>
        <Skeleton />
        <g clipPath="url(#t36-chest)" transform={grow(1 + 0.07 * b, 1 + 0.025 * b)}>
          <Skeleton />
        </g>
        <g className="t36-lungs" transform={grow(0.88 + 0.16 * b, 0.9 + 0.12 * b)}>
          <path d="M805 500 C720 490 665 620 668 790 C710 815 770 780 805 770Z" />
          <path d="M853 500 C938 490 993 620 990 790 C948 815 888 780 853 770Z" />
        </g>
        <path d={`M650 850 Q829 ${750 + 75 * b} 1008 850`} fill="none" stroke="#b4535c" strokeWidth="10" strokeLinecap="round" />
        <g stroke="#1e88e5" strokeWidth="9" fill="none" strokeLinecap="round">
          {[-1, 1].map((s) => (
            <path key={s} d={`M${829 + s * (240 + 30 * b)} 660 l${s * 46} 0 m${inhaling ? -s * 16 : -s * 46} -14 l${inhaling ? s * 16 : -s * 16} 14 l${inhaling ? -s * 16 : s * 16} 14`} />
          ))}
        </g>
      </svg>
      <p className={`t36-msg ${inhaling ? "ok" : ""}`} role="status">
        {inhaling ? "Breathe in: the chest space increases and air moves into the lungs." : "Breathe out: the chest space decreases and air moves out."}
      </p>
      <label className="t36-slider-row">
        <span className="t36-day-lbl">Chest</span>
        <input type="range" min="0" max="100" value={Math.round(b * 100)} onChange={(e) => { setAuto(false); const v = e.target.value / 100; setInhaling(v >= b); setB(v); }} />
      </label>
      <div className="t36-btns">
        <button type="button" className="t36-btn" onClick={() => setAuto((a) => !a)}>{auto ? "Pause" : "Breathe"}</button>
      </div>
      <div className="t36-callout">An injury to the ribs can make breathing painful and difficult.</div>
    </section>
  );
}

/* ---------- slide 5: yoga ---------- */
/* each pose: head, shoulder, hip, elbow, hand, front knee, front foot, back knee, back foot */
const STAND = [152, 40, 150, 66, 150, 116, 157, 90, 171, 76, 150, 157, 150, 197, 146, 157, 144, 197];
const RAISE = [130, 50, 142, 66, 156, 116, 126, 42, 108, 22, 153, 157, 150, 197, 149, 157, 144, 197];
const BEND = [180, 172, 172, 150, 140, 116, 170, 174, 164, 196, 149, 157, 150, 197, 144, 157, 144, 197];
const LUNGE = [170, 98, 162, 122, 146, 168, 170, 158, 174, 196, 188, 164, 174, 197, 112, 190, 72, 197];
const MOUNT = [188, 172, 176, 148, 132, 110, 196, 172, 214, 197, 108, 153, 86, 197, 102, 153, 78, 197];
const EIGHT = [218, 184, 192, 184, 140, 168, 170, 168, 192, 197, 108, 195, 68, 195, 102, 195, 62, 195];
const COBRA = [196, 130, 180, 154, 140, 190, 176, 178, 188, 197, 96, 194, 52, 196, 92, 194, 46, 196];

const POSES = [
  ["Prayer pose", "Stand straight. The backbone holds you upright.", STAND],
  ["Raised arms pose", "The backbone arches gently backward.", RAISE],
  ["Standing forward bend", "The backbone bends forward. Hips bend too.", BEND],
  ["Horse riding pose", "One knee bends, the other leg stretches back.", LUNGE],
  ["Mountain pose", "Hips rise high. Arms and legs stay straight.", MOUNT],
  ["Eight limbed pose", "Feet, knees, chest, chin and hands touch the floor.", EIGHT],
  ["Cobra pose", "The chest lifts and the backbone arches.", COBRA],
  ["Mountain pose", "The hips rise again. The back stretches.", MOUNT],
  ["Horse riding pose", "Now the other leg comes forward.", LUNGE],
  ["Standing forward bend", "Both feet together, body folded forward.", BEND],
  ["Raised arms pose", "Rise up and stretch back.", RAISE],
  ["Standing pose", "Back to standing, calm and upright.", STAND],
];

function useTween(target) {
  const [now, setNow] = useState(target);
  const ref = useRef(target);
  useEffect(() => {
    const from = ref.current;
    let frame;
    let start;
    const tick = (t) => {
      if (start === undefined) start = t;
      const k = Math.min((t - start) / 800, 1);
      const e = k * k * (3 - 2 * k);
      ref.current = from.map((v, i) => v + (target[i] - v) * e);
      setNow(ref.current);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return now;
}

/* a limb with a dark outline */
const Limb = ({ pts, w, color }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <polyline points={pts.join(" ")} stroke="#1f2a44" strokeWidth={w + 2} />
    <polyline points={pts.join(" ")} stroke={color} strokeWidth={w} />
  </g>
);

function Yogi({ pose }) {
  const [hx, hy, sx, sy, px, py, ex, ey, ax, ay, k1x, k1y, f1x, f1y, k2x, k2y, f2x, f2y] = useTween(pose);
  return (
    <svg className="t36-svg t36-mat" viewBox="0 0 260 220" aria-label="Yoga pose">
      <rect x="20" y="202" width="220" height="9" rx="4.5" fill="#f59e0b" />
      <Limb pts={[px, py, k2x, k2y, f2x, f2y]} w={14} color="#2c4a7c" />
      <Limb pts={[sx - 3, sy, ex - 5, ey, ax - 6, ay]} w={8} color="#c98d66" />
      <Limb pts={[sx, sy, (sx + px) / 2, (sy + py) / 2, px, py]} w={22} color="#4f7fc9" />
      <Limb pts={[px, py, k1x, k1y, f1x, f1y]} w={15} color="#3f66a8" />
      <Limb pts={[sx, sy, hx, hy]} w={8} color="#e3a97f" />
      <circle cx={hx} cy={hy} r="14" fill="#e3a97f" stroke="#1f2a44" />
      <path d={`M${hx - 14} ${hy} A14 14 0 0 1 ${hx + 12} ${hy - 7} Q${hx} ${hy - 8} ${hx - 6} ${hy + 8} Z`} fill="#22160f" />
      <circle cx={hx + 7} cy={hy} r="1.8" fill="#22160f" />
      <Limb pts={[sx, sy, ex, ey, ax, ay]} w={9} color="#e3a97f" />
      <Limb pts={[sx, sy, (sx + ex) / 2, (sy + ey) / 2]} w={12} color="#4f7fc9" />
      <circle cx={ax} cy={ay} r="5.5" fill="#e3a97f" stroke="#1f2a44" />
      {[[f1x, f1y], [f2x, f2y]].map(([x, y], i) => <ellipse key={i} cx={x + 4} cy={y + 1} rx="9" ry="5" fill="#e3a97f" stroke="#1f2a44" />)}
    </svg>
  );
}

function Yoga() {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [name, tip, pose] = POSES[i];

  useEffect(() => {
    if (!play) return undefined;
    const timer = setTimeout(() => setI((n) => (n + 1) % POSES.length), 1800);
    return () => clearTimeout(timer);
  }, [play, i]);

  return (
    <section className="t36-section">
      <Head tag="Science and Society" title="Surya Namaskar" />
      <p className="t36-p">Yoga improves flexibility, posture and breathing, and keeps bones strong. Try the 12 poses.</p>
      <Yogi pose={pose} />
      <div className="t36-steps">
        {POSES.map((_, n) => (
          <button key={n} type="button" aria-label={`Pose ${n + 1}`} className={`t36-step ${n === i ? "is-on" : ""}`} onClick={() => { setPlay(false); setI(n); }}>
            {n + 1}
          </button>
        ))}
      </div>
      <div className="t36-callout" key={i}>
        <h4>{i + 1}. {name}</h4>
        <p>{tip}</p>
      </div>
      <div className="t36-btns">
        <button type="button" className="t36-btn" onClick={() => setPlay((p) => !p)}>{play ? "Pause" : "Play all poses"}</button>
      </div>
      <div className="t36-callout good"><b>21 June</b> is observed as the International Yoga Day.</div>
    </section>
  );
}

/* ---------- slide 6: quick check ---------- */
const QUIZ = [
  { q: "The small bones of the backbone are called…", a: ["Ribs", "Vertebrae", "Sternum"], right: 1 },
  { q: "What cushions the space between two vertebrae?", a: ["Cartilage disc", "Muscle", "Skin"], right: 0 },
  { q: "How many pairs of ribs do we have?", a: ["10", "11", "12"], right: 2 },
  { q: "Which organs does the rib cage protect?", a: ["Brain and eyes", "Heart and lungs", "Stomach and kidneys"], right: 1 },
  { q: "In front, the ribs are joined to the…", a: ["Sternum", "Skull", "Hip bone"], right: 0 },
];

function QuickCheck() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const done = i === QUIZ.length;
  const q = QUIZ[i];

  const choose = (n) => {
    setPick(n);
    if (n === q.right) setScore((s) => s + 1);
  };

  return (
    <section className="t36-section">
      <Head tag="Quick check" title="What did you learn?" />
      <div className="t36-card">
        {done ? (
          <>
            <p className="t36-prompt">You scored {score} out of {QUIZ.length}.</p>
            <button type="button" className="t36-btn" onClick={() => { setI(0); setPick(null); setScore(0); }}>Try again</button>
          </>
        ) : (
          <>
            <p className="t36-prompt">{i + 1}. {q.q}</p>
            <div className="t36-col">
              {q.a.map((text, n) => (
                <button
                  key={text} type="button" disabled={pick !== null}
                  className={`t36-m-item ${pick !== null && n === q.right ? "ok" : ""} ${pick === n && n !== q.right ? "bad" : ""}`}
                  onClick={() => choose(n)}
                >
                  {text}
                </button>
              ))}
            </div>
            {pick !== null && (
              <div className="t36-btns">
                <button type="button" className="t36-btn" onClick={() => { setI(i + 1); setPick(null); }}>
                  {i === QUIZ.length - 1 ? "See score" : "Next question"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/* ---------- page shell ---------- */
const SLIDES = [Framework, Backbone, RibCage, Breathing, Yoga, QuickCheck];
const SLIDE_TITLES = [
  "Skeletal system",
  "The flexible backbone",
  "The rib cage",
  "How can a strong cage move?",
  "Surya Namaskar",
  "Quick check",
];

export default function SkeletalSystem() {
  const [[i, dir], setPos] = useState([0, 1]);
  const Slide = SLIDES[i];
  const go = (n) => setPos([n, n > i ? 1 : -1]);

  return (
    <div className="t36-page">
      <header className="t36-hero">
  <h1>3.6 Skeletal System</h1>
  <div className="t36-subline">{SLIDE_TITLES[i]}</div>
</header>

<nav className="t36-bars" aria-label="Slides">
  {SLIDES.map((_, n) => (
    <button
      key={n}
      type="button"
      aria-label={`Slide ${n + 1}: ${SLIDE_TITLES[n]}`}
      aria-current={n === i ? "step" : undefined}
      className={`t36-bar ${n === i ? "now" : ""}`}
      onClick={() => go(n)}
    />
  ))}
</nav>
      <div className="t36-slide" key={i} style={{ "--dir": dir }}>
        <Slide />
      </div>
      <footer className="t36-footer">
  <button type="button" className="t36-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
  <button type="button" className="t36-btn" disabled={i === SLIDES.length - 1} onClick={() => go(i + 1)}>Next</button>
</footer>
    </div>
  );
}