import { useState } from "react";
import "./8.1 Atoms.css";
import humanImg from "../asset/human.avif";
import heartImg from "../asset/heart.avif";
import cardiacImg from "../asset/cardiac.png";
import cellImg from "../asset/cell.jpg";
import proteinImg from "../asset/protien.png"; 

const Info = ({ title, children }) => (
  <div className="p81-box" aria-live="polite"><b>{title}</b>{children}</div>
);

/* 1. Tap the object to zoom in until you reach atoms */
const PATHS = {
  House: ["House", "Room", "Wall", "Brick", "Silicates", "Atoms"],
  "Human body": ["Human body", "Organ", "Tissue", "Cell", "Protein", "Atoms"],
};
const dots = (pts, r, fill, cls = "p81-float") =>
  pts.map(([x, y], k) => (
    <circle key={k} className={cls} style={{ animationDelay: `${k * 0.2}s` }} cx={x} cy={y} r={r} fill={fill} />
  ));
const Pic = ({ src, alt }) => (
  <>
    <clipPath id="p81-clip"><circle cx="200" cy="105" r="92" /></clipPath>
    <circle cx="200" cy="105" r="92" fill="#fff" />
    <image href={src} alt={alt} x="108" y="13" width="184" height="184"
      preserveAspectRatio="xMidYMid meet" clipPath="url(#p81-clip)" />
  </>
);

const ART = {
  House: (
    <>
      <path d="M128 160 H272" stroke="#4ade80" strokeWidth="8" strokeLinecap="round" />
      <rect x="226" y="52" width="14" height="30" fill="#b45309" />
      <circle className="p81-float" cx="236" cy="42" r="6" fill="#e2e8f0" />
      <rect x="146" y="92" width="108" height="66" fill="#fde68a" />
      <path d="M134 94 L200 46 L266 94Z" fill="#dc2626" />
      <circle cx="200" cy="76" r="8" fill="#bae6fd" stroke="#fff" strokeWidth="2" />
      <rect x="188" y="120" width="24" height="38" rx="3" fill="#92400e" />
      <circle cx="206" cy="140" r="2" fill="#facc15" />
      {[155, 221].map((x) => (
        <g key={x}>
          <rect className="p81-blink" x={x} y="108" width="24" height="22" fill="#38bdf8" />
          <path d={`M${x + 12} 108 V130 M${x} 119 H${x + 24}`} stroke="#fff" strokeWidth="2" />
        </g>
      ))}
    </>
  ),
   Room: (
    <>
      {/* ceiling, side walls, back wall, floor */}
      <path d="M135 55 H265 L240 72 H160Z" fill="#e2e8f0" />
      <path d="M135 55 L160 72 V128 L135 155Z" fill="#fcd9a8" />
      <path d="M265 55 L240 72 V128 L265 155Z" fill="#f5c27f" />
      <rect x="160" y="72" width="80" height="56" fill="#fef3c7" />
      <path d="M160 128 H240 L265 155 H135Z" fill="#b45309" />
      <path d="M180 128 L167 155 M200 128 V155 M220 128 L233 155" stroke="#92400e" strokeWidth="1.5" />

      {/* window with sun */}
      <rect x="168" y="80" width="28" height="24" fill="#7dd3fc" stroke="#92400e" strokeWidth="2" />
      <circle className="p81-float" cx="188" cy="87" r="4" fill="#facc15" />
      <path d="M182 80 V104 M168 92 H196" stroke="#92400e" strokeWidth="1.5" />

      {/* picture frame */}
      <rect x="209" y="82" width="22" height="16" fill="#a7f3d0" stroke="#92400e" strokeWidth="2" />
      <path d="M211 96 L218 87 L224 96Z" fill="#059669" />

      {/* hanging lamp */}
      <path d="M200 55 V66" stroke="#334155" strokeWidth="2" />
      <circle className="p81-blink" cx="200" cy="75" r="10" fill="#fde04766" />
      <path d="M191 73 L195 65 H205 L209 73Z" fill="#334155" />

      {/* bed */}
      <rect x="196" y="112" width="8" height="30" rx="2" fill="#78350f" />
      <rect x="202" y="126" width="48" height="14" rx="3" fill="#6366f1" />
      <rect x="205" y="121" width="14" height="8" rx="3" fill="#fff" />
      <path d="M205 140 V147 M247 140 V147" stroke="#78350f" strokeWidth="3" />

      {/* plant */}
      <path d="M156 134 C146 122 152 114 158 128 C160 112 174 118 160 134Z" fill="#16a34a" />
      <path d="M151 134 H166 L163 147 H154Z" fill="#dc2626" />
    </>
  ),
   Wall: (
    <>
      <rect x="136" y="55" width="128" height="100" fill="#e7e5e4" />
      {[0, 1, 2, 3, 4].map((row) =>
        (row % 2 ? [[138, 19], [159, 41], [202, 41], [245, 17]] : [[138, 40], [180, 40], [222, 40]]).map(([x, w]) => (
          <rect key={`${row}-${x}`} className="p81-pop"
            style={{ animationDelay: `${(4 - row) * 0.12}s`, animationFillMode: "backwards" }}
            x={x} y={57 + row * 20} width={w} height="16" rx="2" fill={row % 2 ? "#c2410c" : "#ea580c"} />
        ))
      )}
    </>
  ),
   Brick: (
    <g className="p81-float">
      <path d="M132 92 L164 68 H268 L236 92Z" fill="#fb923c" />
      <path d="M236 92 L268 68 V116 L236 140Z" fill="#9a3412" />
      <rect x="132" y="92" width="104" height="48" fill="#ea580c" />
      {[174, 214].map((x) => (
        <ellipse key={x} cx={x} cy="80" rx="13" ry="5" fill="#9a3412" />
      ))}
      <path d="M145 105 h6 M170 125 h8 M205 110 h5 M218 130 h7" stroke="#c2410c" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  Silicates: (
    <>
      <path d="M200 105 L200 52 M200 105 L148 132 M200 105 L252 132 M200 105 L212 158" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
      {dots([[200, 52], [148, 132], [252, 132], [212, 158]], 15, "#fb7185")}
      <circle className="p81-beat" cx="200" cy="105" r="22" fill="#2dd4bf" stroke="#ccfbf1" strokeWidth="3" />
      {[["Si", 200, 110], ["O", 200, 57], ["O", 148, 137], ["O", 252, 137], ["O", 212, 163]].map(([t, x, y], k) => (
        <text key={k} x={x} y={y} style={{ fill: "#0f172a" }}>{t}</text>
      ))}
    </>
  ),
    "Human body": <g className="p81-img p81-zoomin"><g className="p81-img p81-breathe"><Pic src={humanImg} /></g></g>,
    Organ:        <g className="p81-img p81-zoomin"><g className="p81-img p81-heartbeat"><Pic src={heartImg} /></g></g>,
    Tissue:       <g className="p81-img p81-zoomin"><g className="p81-img p81-squeeze"><Pic src={cardiacImg} /></g></g>,
    Cell:         <g className="p81-img p81-zoomin"><g className="p81-img p81-wobble"><Pic src={cellImg} /></g></g>,
    Protein:      <g className="p81-img p81-zoomin"><g className="p81-img p81-sway"><Pic src={proteinImg} /></g></g>,
    Atoms: (
    <>
      {[
        ["C", 165, 72, "#475569"], ["O", 232, 70, "#ef4444"], ["N", 254, 125, "#3b82f6"],
        ["Si", 212, 160, "#ec4899"], ["P", 152, 135, "#f97316"], ["H", 200, 112, "#e2e8f0"],
      ].map(([t, x, y, fill], k) => (
        <g key={t} className="p81-float" style={{ animationDelay: `${k * 0.25}s` }}>
          <circle cx={x} cy={y} r="19" fill={fill} stroke="#ffffff80" strokeWidth="2" />
          <text x={x} y={y + 5} style={{ fill: t === "H" ? "#0f172a" : "#fff" }}>{t}</text>
        </g>
      ))}
    </>
  ),
};
function Zoom() {
  const [path, setPath] = useState("House");
  const [i, setI] = useState(0);
  const steps = PATHS[path];
  const end = i === steps.length - 1;
  return (
    <>
      <p>Everything around you is matter, and matter is made of tiny particles called <b>atoms</b>. Tap the circle to zoom in.</p>
      <div className="p81-row">
        {Object.keys(PATHS).map((k) => (
          <button key={k} className={`p81-chip ${k === path ? "on" : ""}`} onClick={() => { setPath(k); setI(0); }}>{k}</button>
        ))}
      </div>
      <svg className="p81-scene" viewBox="0 0 400 220" role="button" tabIndex={0} aria-label="Zoom in"
        onClick={() => setI(end ? 0 : i + 1)}
        onKeyDown={(e) => e.key === "Enter" && setI(end ? 0 : i + 1)}>
                <circle cx="200" cy="105" r="95" fill="#ffffff14" stroke="#7dd3fc" strokeWidth="3" />
        <g key={path + i} className="p81-pop">

          
          {ART[steps[i]]}
        </g>
        <text x="200" y="215">{end ? "Tap to start again" : "Tap to zoom in"}</text>
      </svg>
      <Info title={steps.slice(0, i + 1).join(" › ")}>
        {end ? "Living and non-living things are both made of atoms, too small to see with the naked eye." : "Keep going. What is this made of?"}
      </Info>
    </>
  );
}

/* 2. Kanada and the Greeks: keep dividing matter */
function Split() {
  const [n, setN] = useState(0);
  const [busy, setBusy] = useState(false);
  const end = n === 5;
  const r = 80 - n * 13;
  const cy = 95;

  const cut = () => {
    if (busy || end) return;
    setBusy(true);
    setTimeout(() => { setN(n + 1); setBusy(false); }, 1100);
  };
  const reset = () => { setN(0); setBusy(false); };

  const left = `M200 ${cy - r} A${r} ${r} 0 0 0 200 ${cy + r}Z`;
  const right = `M200 ${cy - r} A${r} ${r} 0 0 1 200 ${cy + r}Z`;

  return (
    <>
      <p>More than 2,000 years ago, thinkers asked: <b>what is everything made of?</b> Cut the lump of matter (dravya) and see.</p>
      <svg className="p81-scene" viewBox="0 0 400 200" role="img" aria-label={`Matter after ${n} cuts`}>
        {/* pile of set-aside halves */}
        {Array.from({ length: n }, (_, k) => (
          <circle key={k} className="p81-pop" cx={28 + k * 20} cy="168" r={Math.max(4, 11 - k * 1.5)} fill="#fbbf2466" />
        ))}

        {!busy && !end && (
          <g key={`lump${n}`} className="p81-img p81-pop">
            <g className="p81-img p81-float">
              <circle cx="200" cy={cy} r={r} fill="#fbbf24" stroke="#fde68a" strokeWidth="3" />
              <circle cx={200 - r * 0.3} cy={cy - r * 0.3} r={r * 0.25} fill="#fff6" />
            </g>
          </g>
        )}

        {busy && (
          <>
            <path className="p81-img p81-drop" d={left} fill="#fbbf24" />
            <path className="p81-img p81-keep" d={right} fill="#fbbf24" />
            <path className="p81-knife" pathLength="1"
              d={`M200 ${cy - r - 14} V${cy + r + 14}`} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {end && (
          <g key="parmanu">
            {[0, 1, 2].map((k) => (
              <circle key={k} className="p81-img p81-ring" style={{ animationDelay: `${k * 0.6}s` }}
                cx="200" cy={cy} r="15" fill="none" stroke="#fde68a" strokeWidth="2" />
            ))}
            <circle className="p81-img p81-glow" cx="200" cy={cy} r="15" fill="#fbbf24" stroke="#fff" strokeWidth="2" />
          </g>
        )}

        <text x="200" y="190">{end ? "Parmanu: cannot be divided" : busy ? "Cutting..." : `Cuts made: ${n}`}</text>
      </svg>
      <div className="p81-row">
        <button className="p81-btn" disabled={end || busy} onClick={cut}>Cut in half</button>
        <button className="p81-chip" onClick={reset}>Reset</button>
      </div>
      <Info title={end ? "You reached the smallest particle" : "Keep one half and cut again"}>
        {end
          ? "Acharya Kanada called it parmanu (Vaisesika Sutras). Leucippus and Democritus in Greece called it atomos, meaning indivisible. Real atoms are far too small to cut like this; this is a model of the idea."
          : "The faded halves pile up at the bottom-left as you set them aside."}
      </Info>
    </>
  );
}
/* 3. Parmanus combine */
function Combine() {
  const [n, setN] = useState(1);
  const [t, setT] = useState(0); // replay counter
  const names = { 1: "Parmanu", 2: "Dyad", 3: "Triad" };

  const SHAPE = {
    1: [[200, 75]],
    2: [[165, 75], [235, 75]],
    3: [[200, 45], [165, 105], [235, 105]],
  };
  const FROM = { // where each parmanu starts before joining
    1: [[0, -60]],
    2: [[-110, 0], [110, 0]],
    3: [[0, -90], [-110, 50], [110, 50]],
  };
  const pts = SHAPE[n];
  const r = n === 1 ? 34 : 28;
  const bonds = n === 2 ? [[0, 1]] : n === 3 ? [[0, 1], [1, 2], [2, 0]] : [];

  const pick = (k) => { setN(k); setT(t + 1); };

  return (
    <>
      <p>According to Kanada, parmanus join in groups, and these groups build the whole material universe, including living bodies.</p>
      <svg className="p81-scene" viewBox="0 0 400 170" role="img" aria-label={names[n]}>
        <g key={`${n}-${t}`}>
          {/* single parmanu: glowing rings */}
          {n === 1 && [0, 1].map((k) => (
            <circle key={k} className="p81-img p81-ring" style={{ animationDelay: `${0.8 + k * 0.7}s` }}
              cx="200" cy="75" r="24" fill="none" stroke="#7dd3fc" strokeWidth="2" />
          ))}

          <g className="p81-img p81-spin">
            {/* bonds draw after the parmanus arrive */}
            {bonds.map(([a, b], k) => (
              <line key={k} className="p81-bond" pathLength="1"
                style={{ animationDelay: `${0.7 + k * 0.15}s` }}
                x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]}
                stroke="#e0f2fe" strokeWidth="5" strokeLinecap="round" />
            ))}

            {pts.map(([x, y], k) => (
              <g key={k} className="p81-img p81-join"
                style={{ "--dx": `${FROM[n][k][0]}px`, "--dy": `${FROM[n][k][1]}px`, animationDelay: `${k * 0.12}s` }}>
                <g className="p81-img p81-bob" style={{ animationDelay: `${k * 0.3}s` }}>
                  <circle cx={x} cy={y} r={r} fill="#38bdf8" stroke="#bae6fd" strokeWidth="3" />
                  <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#fff6" />
                </g>
              </g>
            ))}
          </g>
        </g>
        <text x="200" y="155">{names[n]}: {n} parmanu{n > 1 ? "s" : ""}</text>
      </svg>
      <div className="p81-row">
        {[1, 2, 3].map((k) => (
          <button key={k} className={`p81-chip ${k === n ? "on" : ""}`} onClick={() => pick(k)}>{names[k]}</button>
        ))}
      </div>
      <Info title="What was missing?">Kanada did not say in what proportions parmanus combine to form different substances.</Info>
    </>
  );
}
/* 4. From idea to science */
const TIME = [
  ["Kanada", "Over 2,000 years ago, India", "Matter divided again and again gives parmanus, which the senses cannot perceive."],
  ["Greek thinkers", "Over 2,000 years ago, Greece", "Leucippus and Democritus proposed indivisible particles called atomos."],
  ["Dalton", "1808", "All matter is made of indivisible atoms. Based on experiments of his time, it was the first scientific description of matter."],
  ["Next questions", "After Dalton", "What are atoms made of? What would they look like? What makes atoms of different elements different?"],
];

function Timeline() {
  const [i, setI] = useState(0);
  const [who, when, what] = TIME[i];
  return (
    <>
      <p>The atom began as an <b>imagined idea</b>, not from experiments. Tap each stop to see how it became science.</p>
      <div className="p81-row">
        {TIME.map(([name], k) => (
          <button key={name} className={`p81-chip ${k === i ? "on" : ""}`} onClick={() => setI(k)}>{name}</button>
        ))}
      </div>
      <Info title={`${who} (${when})`}>{what}</Info>
    </>
  );
}

/* 5. Quiz */
const QUIZ = [
  ["Pause and ponder: why can't we keep cutting a lump of matter forever, according to Kanada?",
    ["The knife becomes too hot", "It reaches a smallest particle, the parmanu", "The pieces become too heavy"], 1],
  ["Which of these is made of atoms?",
    ["Only non-living things", "Only living things", "Both living and non-living things"], 2],
  ["Who used the word atomos for indivisible particles?",
    ["Dalton", "Kanada", "Leucippus and Democritus"], 2],
  ["A group of two parmanus is called a",
    ["Triad", "Dyad", "Atomos"], 1],
  ["Pause and ponder: why is Dalton's theory called scientific, while the earlier ideas were not?",
    ["It was much older", "It was only imagined", "It was based on experiments"], 2],
  ["A lump of matter is cut in half 3 times, keeping one half each time. What fraction of the original is left?",
    ["1/4", "1/8", "1/6"], 1],
  ["What did Kanada not explain about parmanus?",
    ["That they join in groups", "The proportions in which they combine", "That matter is made of tiny particles"], 1],
  ["Which question was still open after Dalton?",
    ["Is matter made of anything?", "What are atoms made of?", "Is matter real?"], 1],
];
function Quiz() {
  const [picked, setPicked] = useState({});
  const score = QUIZ.filter(([, , a], q) => picked[q] === a).length;
  return (
    <>
      <p>Choose the correct answer for each question.</p>
      {QUIZ.map(([q, opts, a], n) => (
        <div className="p81-q" key={q}>
          <div className="p81-qhead"><span className="p81-num">{n + 1}</span><b>{q}</b></div>
          <div className="p81-opts">
            {opts.map((o, k) => {
              const done = picked[n] !== undefined;
              const cls = done && k === a ? "ok" : picked[n] === k ? "bad" : "";
              return (
                <button key={o} className={`p81-opt ${cls}`} disabled={done}
                  onClick={() => setPicked({ ...picked, [n]: k })}>{o}</button>
              );
            })}
          </div>
        </div>
      ))}
      <p><b>Score: {score} / {QUIZ.length}</b></p>
      <button className="p81-chip" onClick={() => setPicked({})}>Try again</button>
    </>
  );
}

const SLIDES = [
  ["What is everything made of?", Zoom],
  ["Cut until you cannot", Split],
  ["Parmanus join together", Combine],
  ["From idea to theory", Timeline],
  ["Check yourself", Quiz],
];

export default function Section81() {
  const [s, setS] = useState(0);
  const [title, Slide] = SLIDES[s];
  return (
    <div className="p81-page">
      <header className="p81-hero">
        <h1>8.1 Rediscovering the Roots of Atomic Theory</h1>
        <p>{title}</p>
      </header>
      <div className="p81-bars">
        {SLIDES.map(([t], k) => (
          <button key={t} aria-label={t} className={k === s ? "on" : ""} onClick={() => setS(k)} />
        ))}
      </div>
      <section className="p81-lab">
        <Slide />
      </section>
      <div className="p81-foot">
        <button className="p81-btn" disabled={s === 0} onClick={() => setS(s - 1)}>Back</button>
        <span>{s + 1} / {SLIDES.length}</span>
        <button className="p81-btn" disabled={s === SLIDES.length - 1} onClick={() => setS(s + 1)}>Next</button>
      </div>
    </div>
  );
}