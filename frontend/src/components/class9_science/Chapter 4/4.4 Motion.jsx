import { useEffect, useState } from "react";
import "./4.4 Motion.css";

const BLUE = "#2563eb", RED = "#dc2626", GREEN = "#059669";
const Btn = ({ ghost, ...p }) => <button className={`t41-btn ${ghost ? "ghost" : ""}`} {...p} />;
const Note = ({ children }) => <div className="t41-callout good g43-pop">{children}</div>;
const Chips = ({ label, items, value, onPick, unit = "" }) => (
  <div className="t41-btns">
    {label}
    {items.map((i) => (
      <button key={i} className={`t41-chip ${value === i ? "is-on" : ""}`} onClick={() => onPick(i)}>{i}{unit}</button>
    ))}
  </div>
);

/* Seconds since the clock started; `on` false pauses it. */
function useClock(on) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setT((x) => x + 0.03), 30);
    return () => clearInterval(id);
  }, [on]);
  return [t, () => setT(0)];
}

/* ---------- Slide 1: line or plane ---------- */
function useTick(on) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!on) return;
    let raf, last = performance.now();
    const frame = (now) => {
      setT((x) => x + (now - last) / 1000);
      last = now;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  return t;
}

const ITEMS = [
  ["car", "Car on a straight road", "line"],
  ["overtake", "Car overtaking a truck", "plane"],
  ["ball", "Ball thrown to a friend", "plane"],
  ["wheel", "Giant wheel seat", "plane"],
  ["lift", "Lift going up and down", "line"],
  ["earth", "Earth going round the Sun", "plane"],
  ["apple", "Apple falling from a tree", "line"],
];

const smooth = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };

/* Standing person. x = centre, g = ground level, arm = how high the front hand is raised */
const Person = ({ x, g, shirt = "#2563eb", pants = "#1e293b", hair = "#3b2a1a", skin = "#f1c27d", flip = 1, arm = 0, scale = 1 }) => (
  <g transform={`translate(${x} ${g}) scale(${flip * scale} ${scale})`} strokeLinecap="round">
    <line x1="-2" y1="-14" x2="-4" y2="0" stroke={pants} strokeWidth="3.2" />
    <line x1="2" y1="-14" x2="4" y2="0" stroke={pants} strokeWidth="3.2" />
    <line x1="-4" y1="0" x2="-7" y2="0" stroke="#111827" strokeWidth="2" />
    <line x1="4" y1="0" x2="7" y2="0" stroke="#111827" strokeWidth="2" />
    <line x1="-3" y1="-27" x2="-7" y2="-19" stroke={skin} strokeWidth="2.4" />
    <rect x="-5" y="-32" width="10" height="19" rx="4" fill={shirt} />
    <line x1="3" y1="-28" x2="9" y2={-24 - arm} stroke={skin} strokeWidth="2.4" />
    <rect x="-1.6" y="-35" width="3.2" height="4" fill={skin} />
    <circle cx="0" cy="-39" r="5.5" fill={skin} />
    <path d="M-5.6 -39.5 a5.6 5.6 0 0 1 11.2 0 q-5.6 -3 -11.2 0z" fill={hair} />
    <circle cx="2" cy="-39" r="0.7" fill="#111827" />
  </g>
);

/* Side-view car */
const Car = ({ x, g, color = "#2563eb", spin = 0 }) => (
  <g transform={`translate(${x} ${g})`}>
    <rect x="0" y="-13" width="36" height="9" rx="3" fill={color} stroke="#111827" strokeWidth="1" />
    <path d="M7 -13 L12 -21 H25 L30 -13Z" fill={color} stroke="#111827" strokeWidth="1" />
    <path d="M13 -13 L15.5 -19.5 H19 V-13Z" fill="#bae6fd" />
    <path d="M21 -13 V-19.5 H24 L27 -13Z" fill="#bae6fd" />
    <rect x="33" y="-11" width="3" height="2.5" fill="#fde68a" />
    {[8, 28].map((cx) => (
      <g key={cx} transform={`translate(${cx} -4.5) rotate(${spin})`}>
        <circle r="4.5" fill="#111827" /><circle r="1.8" fill="#cbd5e1" />
        <line x1="-3.5" x2="3.5" stroke="#cbd5e1" strokeWidth="0.8" />
      </g>
    ))}
  </g>
);

function Scene({ kind, on }) {
  const t = useTick(on);
  const grey = "#94a3b8";
  let body = null;

  if (kind === "car") {
    body = (
      <>
        <rect x="0" y="62" width="160" height="20" fill="#cbd5e1" />
        <line x1="0" y1="72" x2="160" y2="72" stroke="#fff" strokeWidth="2" strokeDasharray="10 7" />
        <Car x={((t * 30) % 200) - 40} g={74} spin={t * 600} />
      </>
    );
  }

  if (kind === "overtake") {
    const tt = t % 8;
    const carX = -34 + 30 * tt, truckX = 20 + 10 * tt;
    const carY = 67 - 30 * (smooth(0.3, 1.0, tt) - smooth(5.2, 6.0, tt));
    body = (
      <>
        <rect x="0" y="22" width="160" height="60" fill="#cbd5e1" />
        <line x1="0" y1="52" x2="160" y2="52" stroke="#fff" strokeWidth="2" strokeDasharray="10 7" />
        <line x1="0" y1="23" x2="160" y2="23" stroke="#64748b" strokeWidth="1.5" />
        <line x1="0" y1="81" x2="160" y2="81" stroke="#64748b" strokeWidth="1.5" />
        <g transform={`translate(${truckX} 59)`}>
          <rect x="0" y="0" width="32" height="16" rx="2" fill="#e2e8f0" stroke="#111827" strokeWidth="1" />
          <rect x="32" y="1" width="13" height="14" rx="3" fill="#f59e0b" stroke="#111827" strokeWidth="1" />
          <rect x="38" y="3" width="5" height="10" fill="#bae6fd" />
        </g>
        <g transform={`translate(${carX} ${carY - 7})`}>
          <rect x="0" y="0" width="28" height="14" rx="4" fill="#dc2626" stroke="#111827" strokeWidth="1" />
          <rect x="16" y="2" width="7" height="10" rx="1.5" fill="#bae6fd" />
          <rect x="4" y="2" width="5" height="10" rx="1.5" fill="#7f1d1d" opacity="0.5" />
          <rect x="26" y="2" width="2" height="3" fill="#fde68a" /><rect x="26" y="9" width="2" height="3" fill="#fde68a" />
        </g>
        <text x="80" y="14" fontSize="8" textAnchor="middle" fill="#475569">top view: the red car overtakes</text>
      </>
    );
  }

  if (kind === "ball") {
    const p = Math.min(1, (t % 2.4) / 2);
    const x = 36 + 88 * p, y = 52 - 152 * p * (1 - p);
    body = (
      <>
        <rect x="0" y="78" width="160" height="12" fill="#bbf7d0" />
        <path d="M36 52 Q80 -24 124 52" fill="none" stroke={grey} strokeWidth="1" strokeDasharray="3 3" />
        <Person x={22} g={80} shirt="#2563eb" arm={p < 0.15 ? 12 : 2} />
        <Person x={138} g={80} shirt="#16a34a" hair="#111827" flip={-1} arm={p > 0.85 ? 10 : 3} />
        <circle cx={x} cy={y} r="4.5" fill="#f97316" stroke="#111827" strokeWidth="1" />
        <path d={`M${x - 4.5} ${y} H${x + 4.5}`} stroke="#111827" strokeWidth="0.6" />
      </>
    );
  }

  if (kind === "wheel") {
    const R = 30, cx = 80, cy = 40;
    const seats = Array.from({ length: 8 }, (_, i) => t * 0.6 + (i * Math.PI) / 4);
    body = (
      <>
        <rect x="0" y="84" width="160" height="6" fill="#bbf7d0" />
        <line x1={cx} y1={cy} x2="62" y2="86" stroke="#64748b" strokeWidth="3" />
        <line x1={cx} y1={cy} x2="98" y2="86" stroke="#64748b" strokeWidth="3" />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#64748b" strokeWidth="2" />
        {seats.map((a, i) => {
          const px = cx + R * Math.cos(a), py = cy + R * Math.sin(a);
          return (
            <g key={i}>
              <line x1={cx} y1={cy} x2={px} y2={py} stroke="#94a3b8" strokeWidth="1" />
              <line x1={px} y1={py} x2={px} y2={py + 4} stroke="#475569" strokeWidth="1" />
              <rect x={px - 5} y={py + 4} width="10" height="10" rx="2" fill={i === 0 ? "#fca5a5" : "#cbd5e1"} stroke="#111827" strokeWidth="0.8" />
              {i === 0 && (
                <>
                  <circle cx={px} cy={py + 8.5} r="2.3" fill="#f1c27d" />
                  <rect x={px - 3} y={py + 10.5} width="6" height="3.5" rx="1.5" fill="#2563eb" />
                </>
              )}
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r="3" fill="#475569" />
      </>
    );
  }

  if (kind === "lift") {
    const p = 0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / 5);
    const y = 54 - 48 * p;
    body = (
      <>
        <rect x="52" y="4" width="56" height="82" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
        {[20, 46, 72].map((fy) => <line key={fy} x1="52" y1={fy} x2="108" y2={fy} stroke="#cbd5e1" strokeWidth="1" />)}
        <line x1="80" y1="4" x2="80" y2={y} stroke="#475569" strokeWidth="1.5" />
        <rect x="60" y={y} width="40" height="30" rx="2" fill="#fef3c7" stroke="#111827" strokeWidth="1.2" />
        <Person x={80} g={y + 28} scale={0.58} shirt="#dc2626" />
        <line x1="80" y1={y} x2="80" y2={y + 30} stroke="#111827" strokeWidth="0.6" opacity="0.35" />
      </>
    );
  }

  if (kind === "earth") {
    const a = t * 0.9;
    body = (
      <>
        <circle cx="80" cy="45" r="36" fill="none" stroke={grey} strokeDasharray="4 4" />
        <circle cx="80" cy="45" r="14" fill="#fbbf24" opacity="0.35" />
        <circle cx="80" cy="45" r="9" fill="#f59e0b" />
        <g transform={`translate(${80 + 36 * Math.cos(a)} ${45 + 36 * Math.sin(a)})`}>
          <circle r="6" fill="#2563eb" stroke="#111827" strokeWidth="0.8" />
          <path d="M-3 -2 q2 -3 4 0 q1 3 -2 4 q-3 0 -2 -4z" fill="#22c55e" />
        </g>
      </>
    );
  }

  if (kind === "apple") {
    const ph = Math.min(1, (t % 3) / 1.3);
    const y = 42 + 34 * ph * ph;
    const apple = (ax, ay, k) => (
      <g key={k}>
        <circle cx={ax} cy={ay} r="3.6" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.6" />
        <circle cx={ax - 1.2} cy={ay - 1.2} r="0.9" fill="#fff" opacity="0.6" />
        <line x1={ax} y1={ay - 3.4} x2={ax + 0.8} y2={ay - 5.6} stroke="#78350f" strokeWidth="0.8" />
      </g>
    );
    body = (
      <>
        <rect x="0" y="80" width="160" height="10" fill="#86efac" />
        <path d="M52 82 C54 66 54 56 51 44 L65 44 C62 56 64 66 68 82Z" fill="#7c4a21" />
        <path d="M58 60 L48 50 M59 56 L72 46" stroke="#7c4a21" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="42" cy="36" r="15" fill="#2f855a" />
        <circle cx="74" cy="36" r="15" fill="#2f855a" />
        <circle cx="58" cy="24" r="17" fill="#38a169" />
        <circle cx="52" cy="40" r="13" fill="#38a169" />
        <circle cx="66" cy="42" r="13" fill="#48bb78" />
        <circle cx="50" cy="22" r="7" fill="#68d391" opacity="0.7" />
        {[[46, 40], [66, 30], [60, 47], [38, 30]].map(([ax, ay], i) => apple(ax, ay, i))}
        {apple(80, y, "fall")}
        <ellipse cx="80" cy="80" rx="5" ry="1.2" fill="#000" opacity={0.08 + 0.15 * ph} />
      </>
    );
  }

  return <svg className="ln-scene" viewBox="0 0 160 90" aria-hidden="true">{body}</svg>;
}

function Sort() {
  const [ans, setAns] = useState({});
  const [on, setOn] = useState({});
  const pick = (id, k) => { setAns({ ...ans, [id]: k }); setOn({ ...on, [id]: true }); };
  return (
    <>
      <h2>Line or plane?</h2>
      <p>Tap an option to see the motion. A straight line needs one direction. A plane needs two.</p>
      <div className="ln-stack">
        {ITEMS.map(([id, name, right]) => {
          const a = ans[id];
          const state = !a ? "" : a === right ? "ok" : "bad";
          return (
            <div key={id} className={`ln-row ${state}`}>
              <Scene kind={id} on={!!on[id]} />
              <div className="ln-info">
                <b>{name}</b>
                <div className="ln-btns">
                  {[["line", "Straight line"], ["plane", "Plane"]].map(([k, label]) => (
                    <button key={k} className={`t41-chip ln-chip ${a === k ? "is-on" : ""}`} onClick={() => pick(id, k)}>{label}</button>
                  ))}
                  <button className="t41-chip ln-chip" onClick={() => setOn({ ...on, [id]: !on[id] })}>{on[id] ? "⏸ Pause" : "▶ Play"}</button>
                </div>
                {state === "ok" && <small>✅ Correct, this is motion in {right === "line" ? "a straight line" : "a plane"}.</small>}
                {state === "bad" && <small>❌ Not quite, try the other one.</small>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Lap() {
  const [goal, setGoal] = useState(0);
  const [p, setP] = useState(0); // laps completed
  useEffect(() => {
    if (p >= goal) return;
    const id = setTimeout(() => setP(Math.min(goal, p + 0.01)), 30);
    return () => clearTimeout(id);
  }, [p, goal]);
  const at = (f) => [250 + 90 * Math.cos(Math.PI + f * 2 * Math.PI), 120 + 90 * Math.sin(Math.PI + f * 2 * Math.PI)];
  const [x, y] = at(p);
  const run = (laps) => { setP(0); setGoal(laps); };
  return (
    <>
      <h2>Run the circular track</h2>
      <p>The track has radius 7 m. Compare the path covered with the straight gap from the start.</p>
      <div className="t41-btns"><Btn onClick={() => run(0.5)}>Half lap</Btn><Btn onClick={() => run(1)}>Full lap</Btn></div>
      <svg className="g43-svg" viewBox="0 0 500 240">
        <circle cx="250" cy="120" r="90" fill="none" stroke="#cbd5e1" strokeWidth="18" />
        <polyline points={Array.from({ length: 51 }, (_, i) => at((p * i) / 50).join()).join(" ")} fill="none" stroke={GREEN} strokeWidth="5" />
        <path d={`M160 120L${x} ${y}`} stroke={RED} strokeWidth="4" strokeDasharray="7 5" />
        <circle cx="160" cy="120" r="6" /><text x="118" y="124">Start</text>
        <text x={x} y={y + 8} fontSize="24" textAnchor="middle">🏃‍♀️</text>
      </svg>
      <output className="t41-msg">Distance {(p * 44).toFixed(1)} m · Displacement {(14 * Math.abs(Math.sin(p * Math.PI))).toFixed(1)} m</output>
      {p === 0.5 && <Note>Distance = πr = 22 m, displacement = 2r = 14 m.</Note>}
      {p === 1 && <Note>Distance = 2πr = 44 m, but displacement is 0 because she is back at the start.</Note>}
    </>
  );
}

function Spin() {
  const [r, setR] = useState(1);
  const [T, setT] = useState(4);
  const [t] = useClock(true);
  const a = (t / T) * 2 * Math.PI;
  return (
    <>
      <h2>Speed lab</h2>
      <p>Uniform circular motion means moving in a circle at constant speed. In one time period T the object covers 2πr.</p>
      <Chips label="Radius:" items={[1, 2, 3]} value={r} onPick={setR} unit=" m" />
      <Chips label="Time for one round:" items={[2, 4, 8]} value={T} onPick={setT} unit=" s" />
      <svg className="g43-svg" viewBox="0 0 500 240">
        <circle cx="250" cy="120" r={r * 34} fill="none" stroke="#94a3b8" strokeDasharray="6 5" />
        <path d={`M250 120l${Math.cos(a) * r * 34} ${Math.sin(a) * r * 34}`} stroke="#64748b" strokeWidth="2" />
        <circle cx={250 + Math.cos(a) * r * 34} cy={120 + Math.sin(a) * r * 34} r="12" fill={BLUE} />
      </svg>
      <Note>v = 2πr ÷ T = 2 × 3.14 × {r} ÷ {T} = <strong>{((6.28 * r) / T).toFixed(2)} m/s</strong></Note>
    </>
  );
}

function Release() {
  const [cut, setCut] = useState(null); // time of release
  const [shots, setShots] = useState(0);
  const [show, setShow] = useState(false);
  const [t, reset] = useClock(true);
  const a = (cut ?? t) * 2.5;
  const fly = cut === null ? 0 : (t - cut) * 200;
  const x = 180 + 80 * Math.cos(a), y = 130 + 80 * Math.sin(a);
  const dx = -Math.sin(a), dy = Math.cos(a);
  const ahead = (440 - x) * dx + (130 - y) * dy;
  const hit = cut !== null && ahead > 0 && Math.abs((440 - x) * dy - (130 - y) * dx) < 22;

  /* the exact release point: the tangent there passes through the target */
  const A = 2 * Math.PI - Math.acos(80 / 260);
  const ax = 180 + 80 * Math.cos(A), ay = 130 + 80 * Math.sin(A);

  return (
    <>
      <h2>🎯 Cut the string</h2>
      <p>A stone whirls on a string. Cut it at the right moment to hit the target.</p>
      <svg className="g43-svg" viewBox="0 0 500 260">
        <circle cx="180" cy="130" r="80" fill="none" stroke="#cbd5e1" strokeDasharray="6 5" />
        {show && (
          <>
            <line x1="180" y1="130" x2={ax} y2={ay} stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" />
            <line x1={ax} y1={ay} x2="440" y2="130" stroke={BLUE} strokeWidth="3" strokeDasharray="7 5" />
            <circle cx={ax} cy={ay} r="10" fill="none" stroke={BLUE} strokeWidth="3" />
            <text x={ax - 8} y={ay - 16} fontSize="14" fontWeight="700" fill={BLUE}>Cut here</text>
          </>
        )}
        {cut === null && <path d={`M180 130L${x} ${y}`} stroke="#92400e" strokeWidth="3" />}
        <path d={`M${x} ${y}l${dx * 55} ${dy * 55}`} stroke={GREEN} strokeWidth="4" />
        <text x="440" y="142" fontSize="34" textAnchor="middle">🎯</text>
        <circle cx={x + dx * fly} cy={y + dy * fly} r="11" fill={RED} />
      </svg>
      <div className="t41-btns">
        <Btn disabled={cut !== null} onClick={() => { setCut(t); setShots(shots + 1); }}>✂️ Cut</Btn>
        <Btn ghost onClick={() => { setCut(null); reset(); }}>Try again</Btn>
        <Btn ghost onClick={() => setShow(!show)}>{show ? "Hide answer" : "💡 Show answer"}</Btn>
        Shots: {shots}
      </div>
      <p className="t41-callout">The green arrow shows velocity. It points along the tangent and keeps changing direction.</p>
      {cut !== null && !hit && fly > 380 && (
        <p className="t41-callout t41-red">Missed! Tap Try again, or tap Show answer to see where to cut.</p>
      )}
      {show && (
        <Note>
          The stone flies off along the tangent, which is at 90° to the string. Cut when the string is at the
          marked spot, because the tangent from that point (blue dashed line) points straight at the target.
        </Note>
      )}
      {hit && fly > ahead && <Note>Direct hit! The stone leaves along the tangent, in the direction it had at that instant.</Note>}
    </>
  );
}
const QUIZ = [
  {
    question: "In uniform circular motion, which stays constant?",
    options: ["Speed", "Velocity", "Direction"],
    answer: "Speed",
  },
  {
    question: "Is an object in uniform circular motion accelerating?",
    options: [
      "Yes, its direction changes",
      "No, its speed is fixed",
      "Only when it starts",
    ],
    answer: "Yes, its direction changes",
  },
  {
    question: "What is the displacement after one full round?",
    options: ["Zero", "2πr", "2r"],
    answer: "Zero",
  },
  {
    question: "What direction does velocity point at any point on a circle?",
    options: ["Along the tangent", "Towards the centre", "Away from the centre"],
    answer: "Along the tangent",
  },
];

function Quiz() {
  const [solved, setSolved] = useState({});
  const [wrongTries, setWrongTries] = useState(0);

  const solvedCount = Object.keys(solved).length;

  function chooseAnswer(questionIndex, option) {
    const question = QUIZ[questionIndex];

    // Don't count another answer after the question is solved.
    if (solved[questionIndex]) return;

    if (option === question.answer) {
      setSolved((current) => ({
        ...current,
        [questionIndex]: true,
      }));
    } else {
      setWrongTries((count) => count + 1);
    }
  }

  function playAgain() {
    setSolved({});
    setWrongTries(0);
  }

  return (
    <>
      <h2>Quiz</h2>

      <div className="quiz-progress" aria-live="polite">
        <span>✅ {solvedCount} of {QUIZ.length} solved</span>
        <span className="quiz-divider">·</span>
        <span>❌ {wrongTries} wrong tries</span>
      </div>

      <div className="quiz-list">
        {QUIZ.map((question, questionIndex) => {
          const isSolved = Boolean(solved[questionIndex]);

          return (
            <section
              key={question.question}
              className={`quiz-question ${isSolved ? "is-solved" : ""}`}
            >
              <div className="quiz-question-heading">
                <span className="quiz-number">{questionIndex + 1}</span>
                <strong>{question.question}</strong>
              </div>

              <div className="quiz-options">
                {question.options.map((option) => {
                  const isCorrect = option === question.answer;

                  return (
                    <button
                      key={option}
                      type="button"
                      className={[
                        "quiz-option",
                        isSolved && isCorrect ? "is-correct" : "",
                      ].filter(Boolean).join(" ")}
                      disabled={isSolved}
                      onClick={() => chooseAnswer(questionIndex, option)}
                    >
                      {option}
                      {isSolved && isCorrect && <span aria-hidden="true"> ✓</span>}
                    </button>
                  );
                })}
              </div>

              {isSolved && (
                <p className="quiz-feedback">Correct — question solved!</p>
              )}
            </section>
          );
        })}
      </div>

      {solvedCount === QUIZ.length && (
        <div className="quiz-complete">
          <Note>Quiz complete! You solved all {QUIZ.length} questions.</Note>
          <Btn onClick={playAgain}>Play again</Btn>
        </div>
      )}
    </>
  );
}
const SLIDES = [["Line or plane?", Sort], ["Distance on a circle", Lap], ["Uniform circular motion", Spin],
  ["Direction of velocity", Release], ["Final challenge", Quiz]];

export default function Plane() {
  const [[tab, dir], setView] = useState([0, 1]);
  const Page = SLIDES[tab][1];
  const go = (i) => setView([i, i < tab ? -1 : 1]);
  return (
    <main className="t41-page">
      <header className="t41-hero"><h1>4.4 Motion in a Plane</h1><p>{SLIDES[tab][0]}</p></header>
      <nav className="t41-bars" aria-label="Lesson sections">
        {SLIDES.map(([name], i) => (
          <button key={name} className={`t41-bar ${tab === i ? "now" : ""}`} aria-label={name} onClick={() => go(i)} />
        ))}
      </nav>
      <section key={tab} className="t41-section t41-slide" style={{ "--dir": dir }}><Page /></section>
      <footer className="t41-footer">
        <Btn ghost disabled={tab === 0} onClick={() => go(tab - 1)}>Back</Btn>
        <span>{tab + 1} of {SLIDES.length}</span>
        <Btn disabled={tab === SLIDES.length - 1} onClick={() => go(tab + 1)}>Next</Btn>
      </footer>
    </main>
  );
}