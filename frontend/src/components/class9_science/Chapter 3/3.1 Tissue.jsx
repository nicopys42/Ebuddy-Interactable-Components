import { useEffect, useMemo, useRef, useState } from "react";
import "./3.1 Tissue.css";

/* ------------------------------------------------------------------
   3.1 Why are Plant and Animal Tissues Different?
   Slide 1: "Tissues in Action" (tap the skipping girl's body parts)
   Slide 2: plant vs animal comparison (4 tabs)
------------------------------------------------------------------- */

import boneImg from '../asset/bones.webp';
import girlImg from '../asset/girl.jpg';
import heartImg from '../asset/heart.avif';
import kneeImg from '../asset/knee.jpg';
import neuronImg from '../asset/neuron.webp';
import skinImg from '../asset/skin.avif';
import stomachImg from '../asset/stomach.jpg';
import plantCell from "../asset/plant_cell.svg";
import animalCell from "../asset/animal_cell.svg";
import leafSection from "../asset/leaf-section.svg";
import digestiveWall from "../asset/digestive-wall.svg";
import stemVascular from "../asset/stem-vascular.svg";
import bloodVessels from "../asset/blood-vessels.svg";
import plantGrowth from "../asset/plant-growth.svg";
import childGrowth from "../asset/child-growth.svg";

/* hot = position of the numbered dot on the girl (400x400 SVG space)
   thumb = y position of the circle on the right-hand arc */
const TISSUES = [
  {
    key: "nervous", label: "Nervous tissue", part: "Brain and nerves",
    img: neuronImg, hot: [136, 40], thumbY: 46, cell: false,
    job: "Carries messages from the brain to every part of the body. Her brain tells the leg muscles when to jump.",
    facts: ["Made of neurons with a cell body, dendrites and a long axon", "A message travels dendrites, cell body, axon, then the next cell"],
  },
  {
    key: "skin", label: "Epithelial tissue (skin)", part: "Skin",
    img: skinImg, hot: [203, 153], thumbY: 104, cell: true,
    job: "Covers the body and protects what is inside. Its cells sit close together in layers.",
    facts: ["Cells packed tightly with very little space between them", "Outer cells are flat and worn away; new cells grow from below"],
  },
  {
    key: "heart", label: "Cardiac muscle", part: "Heart",
    img: heartImg, hot: [147, 128], thumbY: 162, cell: true,
    job: "Pumps blood all day without tiring. It beats faster while she skips.",
    facts: ["Branched fibres with stripes (striations)", "One nucleus per cell; intercalated discs join cells", "Involuntary: she cannot switch it on or off"],
  },
  {
    key: "stomach", label: "Digestive organs", part: "Stomach and intestines",
    img: stomachImg, hot: [138, 176], thumbY: 220, cell: true,
    job: "Smooth muscle in the wall squeezes food along the gut. This slow squeeze is called peristalsis.",
    facts: ["Spindle-shaped cells, one central nucleus", "No stripes", "Involuntary: it works without her thinking"],
  },
  {
    key: "bone", label: "Bone (connective tissue)", part: "Thigh bone (femur)",
    img: boneImg, hot: [149, 232], thumbY: 278, cell: true,
    job: "Gives her body a strong frame, protects organs and gives muscles something to pull on.",
    facts: ["Cells sit in a hard matrix of minerals", "Blood vessels run through central canals", "Stays rigid; it only moves at joints"],
  },
  {
    key: "knee", label: "Skeletal muscle and joint", part: "Leg muscle and knee",
    img: kneeImg, hot: [137, 262], thumbY: 336, cell: true,
    job: "Muscles pull on bones to bend and straighten the knee. Tendons attach muscle to bone; ligaments join bone to bone.",
    facts: ["Long, unbranched fibres with stripes", "Many nuclei lie at the edge of each fibre", "Voluntary: she decides to move", "Muscle shortens when it contracts"],
  },
];

const BY_KEY = Object.fromEntries(TISSUES.map((t) => [t.key, t]));
const thumbX = (y) => 342 - Math.pow((y - 191) / 150, 2) * 34; /* curved arc */

/* ------------ simple cell-level drawings (schematic, not to scale) ------------ */
function CellView({ k }) {
  if (k === "heart")
    return (
      <g className="ts-beat">
        <rect width="200" height="200" fill="#fbe4e4" />
        {[[0, 55, 200, 55], [0, 110, 200, 110], [0, 160, 200, 160]].map((l, i) => (
          <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#d96b7a" strokeWidth="30" strokeLinecap="round" opacity="0.9" />
        ))}
        {/* branches that join the fibres (cardiac muscle is branched) */}
        <path d="M70 55 L95 110 M130 110 L110 160 M150 55 L125 110" stroke="#d96b7a" strokeWidth="22" strokeLinecap="round" fill="none" />
        {/* striations */}
        {[20, 40, 60, 80, 100, 120, 140, 160, 180].map((x) => (
          <g key={x} stroke="#9c2f45" strokeOpacity="0.35" strokeWidth="2">
            <line x1={x} y1="42" x2={x} y2="68" /><line x1={x} y1="97" x2={x} y2="123" /><line x1={x} y1="147" x2={x} y2="173" />
          </g>
        ))}
        {/* nuclei, one per cell */}
        {[[40, 55], [150, 55], [60, 110], [150, 110], [45, 160], [155, 160]].map((n, i) => (
          <ellipse key={i} cx={n[0]} cy={n[1]} rx="10" ry="7" fill="#5b2a86" />
        ))}
        {/* intercalated discs (dark zigzag lines between cells) */}
        {[[100, 55], [105, 110], [100, 160]].map((d, i) => (
          <polyline key={i} points={`${d[0]},${d[1] - 15} ${d[0] + 5},${d[1] - 7} ${d[0] - 5},${d[1]} ${d[0] + 5},${d[1] + 7} ${d[0]},${d[1] + 15}`} fill="none" stroke="#3a0f1f" strokeWidth="3.5" />
        ))}
        <text x="100" y="22" textAnchor="middle" className="ts-svgtxt">Intercalated discs join the cells</text>
      </g>
    );
  if (k === "stomach")
    return (
      <g className="ts-squeeze">
        <rect width="200" height="200" fill="#fde8dc" />
        {[[40, 50, -25], [105, 40, 20], [160, 60, -10], [60, 105, 15], [130, 100, -30], [35, 150, 5], [95, 150, -20], [160, 140, 25]].map((c, i) => (
          <g key={i} transform={`rotate(${c[2]} ${c[0]} ${c[1]})`}>
            <ellipse cx={c[0]} cy={c[1]} rx="38" ry="11" fill="#e98c8c" stroke="#b9525b" strokeWidth="1.5" />
            <ellipse cx={c[0]} cy={c[1]} rx="6" ry="4" fill="#6a2c91" />
          </g>
        ))}
        <text x="100" y="192" textAnchor="middle" className="ts-svgtxt">Spindle cells, one nucleus, no stripes</text>
      </g>
    );
  if (k === "knee")
    return (
      <g className="ts-pull">
        <rect width="200" height="200" fill="#fbe9e4" />
        {[28, 68, 108, 148].map((y) => (
          <g key={y}>
            <rect x="0" y={y} width="200" height="32" rx="14" fill="#d9626d" />
            {Array.from({ length: 19 }).map((_, i) => (
              <line key={i} x1={10 + i * 10} y1={y + 3} x2={10 + i * 10} y2={y + 29} stroke="#8e2b3a" strokeOpacity="0.35" strokeWidth="2" />
            ))}
            {/* many nuclei, at the edge of the fibre */}
            {[30, 75, 120, 165].map((x, j) => (
              <ellipse key={x} cx={x + (y % 3) * 4} cy={j % 2 ? y + 6 : y + 26} rx="8" ry="3.5" fill="#5b2a86" />
            ))}
          </g>
        ))}
        <text x="100" y="16" textAnchor="middle" className="ts-svgtxt">Long, unbranched, many nuclei at the edge</text>
      </g>
    );
  if (k === "skin")
    return (
      <g className="ts-shimmer">
        <rect width="200" height="200" fill="#fbeee6" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <ellipse key={`t${i}`} cx={14 + i * 25} cy="36" rx="15" ry="5" fill="#f1cdbb" stroke="#c98d73" />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <ellipse key={`m${i}`} cx={26 + i * 25} cy="62" rx="14" ry="10" fill="#efb99f" stroke="#c98d73" />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <g key={`b${i}`}>
            <circle cx={14 + i * 25} cy="100" r="12" fill="#e79f84" stroke="#c98d73" />
            <circle cx={14 + i * 25} cy="100" r="4.5" fill="#6a2c91" />
          </g>
        ))}
        <rect x="0" y="125" width="200" height="75" fill="#f5d9c7" />
        <path d="M0 150 Q50 135 100 155 T200 145 M0 175 Q60 160 110 178 T200 170" stroke="#d9a98f" strokeWidth="3" fill="none" />
        <text x="100" y="16" textAnchor="middle" className="ts-svgtxt">Tightly packed cells in layers</text>
      </g>
    );
  if (k === "bone")
    return (
      <g className="ts-glow">
        <rect width="200" height="200" fill="#f4ead3" />
        {[[100, 100, 0]].map(() => null)}
        {[78, 62, 46, 30].map((r, i) => (
          <circle key={r} cx="100" cy="100" r={r} fill={i % 2 ? "#e9d6a4" : "#f0e2b9"} stroke="#b89a56" strokeWidth="1.5" />
        ))}
        <circle cx="100" cy="100" r="14" fill="#c4474c" stroke="#8d2a30" strokeWidth="2" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2, r = i % 2 ? 54 : 70;
          return <ellipse key={i} cx={100 + Math.cos(a) * r} cy={100 + Math.sin(a) * r} rx="4.5" ry="3" fill="#5a4320" />;
        })}
        <text x="100" y="192" textAnchor="middle" className="ts-svgtxt">Rings around a central canal</text>
      </g>
    );
  return null;
}
function SlideBars({ current, total = 2, canGo, onGo }) {
  return (
    <div className="sb" role="tablist" aria-label="Slides">
      {Array.from({ length: total }).map((_, i) => {
        const n = i + 1;
        return (
          <button key={n} role="tab" aria-selected={current === n} aria-label={`Slide ${n}`}
            disabled={!canGo(n)}
            className={`sb-step ${n < current ? "done" : ""} ${n === current ? "now" : ""}`}
            onClick={() => onGo(n)} />
        );
      })}
    </div>
  );
}
/* ================= SLIDE 2: plant vs animal ================= */
/* Set to true, then click anywhere on a picture: it prints the x% y%
   to paste into the `points` below. Turn it off when you are done. */
const DEBUG = false;

/* points: x and y are percentages of the picture (0 to 100) */
const TABS = [
  {
    id: "support", label: "Support and movement",
    lead: "Plant cells have a cell wall that gives rigidity and strength, so plants stay firm and fixed in one place. Animal cells have no cell wall, so they can change shape and animals can move.",
    plant: {
      title: "Plant cell", img: plantCell,
      points: [
        { label: "Cell wall", x: 5, y: 50, text: "A tough wall outside the membrane. It gives rigidity and strength, so the plant stays upright." },
        { label: "Chloroplast", x: 13, y: 26, text: "Traps sunlight to make food by photosynthesis." },
        { label: "Large vacuole", x: 60, y: 48, text: "Stores water and presses outwards against the wall, which helps keep the cell firm." },
        { label: "Nucleus", x: 24, y: 35, text: "Controls the cell's activities." },
      ],
    },
    animal: {
      title: "Animal cell", img: animalCell,
      points: [
        { label: "Cell membrane", x: 26, y: 51, text: "The only outer boundary. It is flexible, so the cell can change shape." },
        { label: "Nucleus", x: 53, y: 39, text: "Controls the cell's activities." },
        { label: "Mitochondrion", x: 37, y: 23, text: "Releases energy, which muscle cells use to contract and cause movement." },
      ],
    },
    think: "Why can a rabbit run but a tree cannot, even though both are made of cells?",
  },
  {
    id: "nutrition", label: "Nutrition",
    lead: "Animals have tissues that help them digest food taken from outside. Plants have tissues that use sunlight to make food by photosynthesis.",
    plant: {
      title: "Leaf tissues", img: leafSection,
      points: [
        { label: "Upper epidermis", x: 45, y: 44, text: "A thin protective layer of flat cells that lets light through." },
        { label: "Palisade cells", x: 40, y: 54, text: "Tall cells packed with chloroplasts. Most photosynthesis happens here." },
        { label: "Spongy cells", x: 35, y: 68, text: "Loosely packed cells with air spaces so gases can move around." },
        { label: "Vascular bundle", x: 52, y: 71, text: "Xylem brings water in; phloem carries the food away." },
        { label: "Stoma", x: 36, y: 80, text: "A tiny pore between two guard cells. Gases enter and leave here." },
      ],
    },
    animal: {
      title: "Gut wall tissues", img: digestiveWall,
      points: [
        { label: "Villi", x: 50, y: 30, text: "Finger-like folds of epithelial tissue. They give a large surface to absorb digested food." },
        { label: "Blood capillary", x: 55, y: 45, text: "Inside each villus. It carries absorbed food into the blood." },
        { label: "Smooth muscle", x: 50, y: 68, text: "Squeezes the wall to push food along (peristalsis)." },
      ],
    },
    think: "The plant makes its own food. Where does the animal's food come from?",
  },
  {
    id: "transport", label: "Transport",
    lead: "Plants and animals both have tissues that carry food and water to different parts of the body, but the tissues are different.",
    plant: {
      title: "Stem: xylem and phloem", img: stemVascular,
      points: [
        { label: "Xylem", x: 42, y: 58, text: "Hollow tubes that carry water and minerals from the roots up to the leaves." },
        { label: "Phloem", x: 58, y: 58, text: "Living tubes that carry the food made in the leaves to all other parts." },
        { label: "Cambium", x: 50, y: 66, text: "A thin layer between xylem and phloem where new cells are made." },
      ],
    },
    animal: {
      title: "Blood vessels", img: bloodVessels,
      points: [
        { label: "Artery", x: 22, y: 50, text: "Thick muscular wall. Carries blood away from the heart." },
        { label: "Vein", x: 52, y: 50, text: "Thinner wall with valves. Carries blood back to the heart." },
        { label: "Capillary", x: 82, y: 50, text: "One cell thick, so food, oxygen and wastes can pass through." },
      ],
    },
    think: "Which plant tube carries water, and which animal tissue carries food and oxygen?",
  },
  {
    id: "growth", label: "Growth",
    lead: "The tissues responsible for growth differ. Plants grow mainly at special regions called growth tips, where cells keep dividing. Animals grow all over the body.",
    plant: {
      title: "Seedling growth tips", img: plantGrowth,
      points: [
        { label: "Shoot tip", x: 50, y: 12, text: "Cells here keep dividing, so the shoot grows taller." },
        { label: "Root tip", x: 50, y: 90, text: "Cells here keep dividing, so the root grows deeper." },
      ],
    },
    animal: {
      title: "Child growing up", img: childGrowth,
      points: [
        { label: "Age 3", x: 20, y: 62, text: "Small body. Every part is still growing." },
        { label: "Age 8", x: 50, y: 52, text: "The whole body is larger: bones, muscles and organs have all grown." },
        { label: "Age 15", x: 80, y: 42, text: "Growth happens everywhere, not at one tip, and slows down in adulthood." },
      ],
    },
    think: "Where on a plant would you mark a stem to see it grow longer? Would marking work on a child?",
  },
];

/* --------- tiny helpers --------- */
function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
    const f = (e) => setR(e.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return r;
}

/* dots that travel along an SVG path (skipped when reduced motion is on) */
function Dots({ path, n = 4, dur = 4, fill, r = 3.2, off = false, reverse = false }) {
  if (off) return null;
  return Array.from({ length: n }).map((_, i) => (
    <circle key={i} r={r} fill={fill} stroke="#fff" strokeWidth="0.8">
      <animateMotion dur={`${dur}s`} begin={`-${((i * dur) / n).toFixed(2)}s`} repeatCount="indefinite" path={path}
        keyPoints={reverse ? "1;0" : "0;1"} keyTimes="0;1" calcMode="linear" />
    </circle>
  ));
}

/* --------- the small animated strip under each picture --------- */
function Strip({ id, side, reduced }) {
  if (id === "support")
    return side === "plant" ? (
      <svg viewBox="0 0 320 90" className="ts2-strip" role="img" aria-label="A plant cell with a wall keeps its shape when pushed">
        <rect x="110" y="30" width="100" height="50" rx="4" className="ts2-wall" />
        <g className="ts2-push"><path d="M160 2 v18 M152 12 l8 9 l8 -9" className="ts2-arrow" /></g>
      </svg>
    ) : (
      <svg viewBox="0 0 320 90" className="ts2-strip" role="img" aria-label="An animal cell without a wall changes shape when pushed">
        <ellipse cx="160" cy="55" rx="52" ry="26" className="ts2-squish" />
        <g className="ts2-push"><path d="M160 2 v18 M152 12 l8 9 l8 -9" className="ts2-arrow" /></g>
      </svg>
    );

  if (id === "nutrition")
    return side === "plant" ? (
      <svg viewBox="0 0 320 90" className="ts2-strip" role="img" aria-label="Sunlight reaches a leaf, which makes food">
        <circle cx="34" cy="45" r="13" className="ts2-sun" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1="34" y1="45" x2="34" y2="25" className="ts2-ray" transform={`rotate(${a} 34 45)`} />
        ))}
        <path d="M120 65 C130 20, 190 20, 200 65 C180 75, 140 75, 120 65 Z" className="ts2-leaf" />
        <path d="M122 64 L198 64" className="ts2-vein" />
        <Dots path="M52 45 L120 45" n={3} dur={2.4} fill="#f5b82e" off={reduced} />
        <Dots path="M205 52 L300 52" n={3} dur={3} fill="#e8832a" off={reduced} />
      </svg>
    ) : (
      <svg viewBox="0 0 320 90" className="ts2-strip" role="img" aria-label="Food moves through the gut and is digested">
        <path d="M14 45 C70 5, 120 85, 180 45 S270 45 306 45" className="ts2-gut" />
        <Dots path="M14 45 C70 5, 120 85, 180 45" n={3} dur={4} fill="#8b5a2b" off={reduced} />
        <Dots path="M180 45 S270 45 306 45" n={3} dur={3} fill="#d44a55" off={reduced} />
      </svg>
    );

  if (id === "transport")
    return side === "plant" ? (
      <svg viewBox="0 0 320 90" className="ts2-strip" role="img" aria-label="Water rises in xylem and food moves in phloem">
        <rect x="95" y="8" width="16" height="74" rx="8" className="ts2-xylem" />
        <rect x="205" y="8" width="16" height="74" rx="8" className="ts2-phloem" />
        <Dots path="M103 78 L103 12" n={4} dur={3.2} fill="#3a8fd4" off={reduced} />
        <Dots path="M213 12 L213 78" n={4} dur={3.6} fill="#e8832a" off={reduced} />
        <text x="125" y="48" className="ts2-svgtxt">water up</text>
        <text x="230" y="48" className="ts2-svgtxt">food</text>
      </svg>
    ) : (
      <svg viewBox="0 0 320 90" className="ts2-strip" role="img" aria-label="Blood circulating in a loop">
        <path d="M70 45 C70 6, 250 6, 250 45 C250 84, 70 84, 70 45 Z" className="ts2-loop" />
        <circle cx="70" cy="45" r="9" className="ts2-heart" />
        <Dots path="M70 45 C70 6, 250 6, 250 45 C250 84, 70 84, 70 45 Z" n={7} dur={6} fill="#c8333f" r={3.6} off={reduced} />
      </svg>
    );

  /* growth: simple bars made of segments (HTML, not SVG) */
  return side === "plant" ? (
    <div className="ts2-gbar" role="img" aria-label="A stem that grows only at its tip">
      {[0, 1, 2, 3, 4].map((i) => <span key={i} className="ts2-seg old" />)}
      <span className="ts2-seg tip" />
    </div>
  ) : (
    <div className="ts2-gbar" role="img" aria-label="A body that grows everywhere at once">
      {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="ts2-seg all" />)}
    </div>
  );
}

const CAPTION = {
  support: { plant: "The cell wall holds the shape.", animal: "No wall, so the shape can change." },
  nutrition: { plant: "Sunlight to leaf tissue to food.", animal: "Food to digestive tissue to nutrients in the blood." },
  transport: { plant: "Xylem carries water up. Phloem carries food.", animal: "Blood moves around the body in vessels." },
  growth: { plant: "Growth happens mainly at the tips.", animal: "Growth happens all over the body." },
};

/* --------- one picture with tap dots --------- */
function Fig({ data, sel, setSel, color }) {
  const [dbg, setDbg] = useState("");
  const p = sel != null ? data.points[sel] : null;
  const onPic = (e) => {
    if (!DEBUG) return;
    const b = e.currentTarget.getBoundingClientRect();
    setDbg(`x: ${Math.round(((e.clientX - b.left) / b.width) * 100)}, y: ${Math.round(((e.clientY - b.top) / b.height) * 100)}`);
  };
  return (
    <>
      <div className={`ts2-fig ${color}`} onClick={onPic}>
        <img src={data.img} alt={data.title} />
        {data.points.map((pt, i) => (
          <button key={pt.label} className={`ts2-dot ${sel === i ? "on" : ""}`} style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
            aria-label={pt.label} onClick={(e) => { e.stopPropagation(); setSel(sel === i ? null : i); }}>
            {i + 1}
          </button>
        ))}
        {DEBUG && dbg && <span className="ts2-debug">{dbg}</span>}
      </div>
      <div className="ts2-note" aria-live="polite">
        {p ? (<><strong>{p.label}.</strong> {p.text}</>) : "Tap a numbered dot to learn about a part."}
      </div>
    </>
  );
}

function PlantAnimal32({ onNext, onBack }) {
  const [tab, setTab] = useState(0);
  const [dir, setDir] = useState(1);
  const [mode, setMode] = useState("side"); /* side | wipe */
  const [selP, setSelP] = useState(null);
  const [selA, setSelA] = useState(null);
  const [wipe, setWipe] = useState(50);
  const reduced = useReduced();

  const T = TABS[tab];
  const go = (n) => { setDir(n > tab ? 1 : -1); setTab(n); setSelP(null); setSelA(null); };

  return (
    <div className="ts2" style={{ "--dir": dir }}>
      <div className="ts2-hero">
        <h1>3.1 Why are plant and animal tissues different?</h1>
      </div>
      <SlideBars current={2} canGo={() => true} onGo={(n) => n === 1 && onBack && onBack()} />

      <div className="ts2-tabs" role="tablist" aria-label="Comparisons">
        {TABS.map((t, i) => (
          <button key={t.id} role="tab" aria-selected={tab === i} className={`ts2-tab ${tab === i ? "now" : ""} ${i < tab ? "done" : ""}`} onClick={() => go(i)}>
            {t.label}
          </button>
        ))}
      </div>

      <section className="ts2-card" key={T.id}>
        <p className="ts2-lead">{T.lead}</p>

        <div className="ts2-row">
          <button className={`ts2-chip ${mode === "side" ? "on" : ""}`} onClick={() => setMode("side")}>Side by side</button>
          <button className={`ts2-chip ${mode === "wipe" ? "on" : ""}`} onClick={() => setMode("wipe")}>Slide to compare</button>
        </div>

        {mode === "side" ? (
          <div className="ts2-grid">
            <div className="ts2-pane">
              <h3 className="ts2-ptitle plant">Plant: {T.plant.title}</h3>
              <Fig data={T.plant} sel={selP} setSel={setSelP} color="plant" />
              <Strip id={T.id} side="plant" reduced={reduced} />
              <p className="ts2-cap">{CAPTION[T.id].plant}</p>
            </div>
            <div className="ts2-pane">
              <h3 className="ts2-ptitle animal">Animal: {T.animal.title}</h3>
              <Fig data={T.animal} sel={selA} setSel={setSelA} color="animal" />
              <Strip id={T.id} side="animal" reduced={reduced} />
              <p className="ts2-cap">{CAPTION[T.id].animal}</p>
            </div>
          </div>
        ) : (
          <div className="ts2-wipewrap">
            <div className="ts2-wipe">
              <img className="ts2-wimg" src={T.animal.img} alt={T.animal.title} />
              <img className="ts2-wimg top" src={T.plant.img} alt={T.plant.title} style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }} />
              <span className="ts2-wline" style={{ left: `${wipe}%` }} aria-hidden="true" />
              <span className="ts2-wtag l">Plant</span>
              <span className="ts2-wtag r">Animal</span>
            </div>
            <label className="ts2-slider">
              Drag to compare plant and animal
              <input type="range" min="0" max="100" value={wipe} onChange={(e) => setWipe(+e.target.value)} />
            </label>
          </div>
        )}

        <div className="ts2-callout"><strong>Think it over.</strong> {T.think}</div>
      </section>

      <div className="ts2-nav">
        <button className="ts2-btn ts2-ghost" disabled={tab === 0 && !onBack} onClick={() => (tab === 0 ? onBack() : go(tab - 1))}>Back</button>
        <span className="ts2-nav-mid">Comparison {tab + 1} of {TABS.length}</span>
       {tab < TABS.length - 1 ? (
  <button className="ts2-btn" onClick={() => go(tab + 1)}>Next</button>
) : (
  <button className="ts2-btn" disabled>Next slide</button>
)}
      </div>
    </div>
  );
}


/* ================= SLIDE 1 + switcher ================= */
export default function Tissue31({ onNext }) {
  const [step, setStep] = useState(0); /* 0 = explore, 1 = check */
  const [dir, setDir] = useState(1);
  const [sel, setSel] = useState(null);
  const [seen, setSeen] = useState(() => new Set());
  const [view, setView] = useState("organ");
  const [tour, setTour] = useState(false);
  const [slide, setSlide] = useState(1); /* 1 = tissues, 2 = plant vs animal */
  const tourRef = useRef(null);

  const t = sel ? BY_KEY[sel] : null;
  const allSeen = seen.size === TISSUES.length;

  const choose = (k) => {
    setSel(k);
    setView("organ");
    setSeen((s) => new Set(s).add(k));
  };

  /* auto tour, one tissue every 4 seconds */
  useEffect(() => {
    if (!tour) return undefined;
    let i = sel ? TISSUES.findIndex((x) => x.key === sel) : -1;
    tourRef.current = setInterval(() => {
      i += 1;
      if (i >= TISSUES.length) { setTour(false); return; }
      choose(TISSUES[i].key);
    }, 4000);
    if (!sel) { i = 0; choose(TISSUES[0].key); }
    return () => clearInterval(tourRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour]);

  const go = (n) => { setDir(n > step ? 1 : -1); setStep(n); };

  const paths = useMemo(
    () => TISSUES.map((x) => {
      const tx = thumbX(x.thumbY);
      return { k: x.key, d: `M${x.hot[0] + 9} ${x.hot[1]} C${x.hot[0] + 70} ${x.hot[1]}, ${tx - 80} ${x.thumbY}, ${tx - 27} ${x.thumbY}` };
    }),
    []
  );

  const keyAct = (fn) => (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } };

  if (slide === 2) return <PlantAnimal32 onNext={onNext} onBack={() => setSlide(1)} />;

  return (
    <div className="ts31" style={{ "--dir": dir }}>
      <div className="ts-hero">
        <h1>3.1 Why are plant and animal tissues different?</h1>
      </div>
      <SlideBars current={1} canGo={(n) => n === 1 || allSeen} onGo={setSlide} />

      {step === 0 && (
        <section className="ts-card" key="explore">
          <h2>Tissues in action</h2>
          <p className="ts-lead">
            While she skips, many tissues work together. Tap a numbered dot on the girl, or a circle on the arc, to meet each tissue.
          </p>

          <div className="ts-stage">
            <svg viewBox="0 0 400 400" className="ts-svg" role="img"
              aria-label="A girl skipping rope with six numbered body parts linked to six tissue circles">
              <defs>
                {TISSUES.map((x) => (
                  <clipPath key={x.key} id={`ts-clip-${x.key}`}>
                    <circle cx={thumbX(x.thumbY)} cy={x.thumbY} r="23" />
                  </clipPath>
                ))}
              </defs>

              {/* gym floor */}
              <rect x="0" y="352" width="400" height="48" className="ts-floor" />
              <path d="M0 352 H400" className="ts-floorline" />

              {/* curved dark arc like the textbook */}
              <path d={`M${thumbX(30) + 4} 8 Q${thumbX(190) + 36} 190 ${thumbX(350) + 4} 372`} className="ts-arc" />

              {/* connecting arrows */}
              {paths.map((p) => (
                <path key={p.k} d={p.d} className={`ts-link ${sel === p.k ? "on" : ""}`} />
              ))}

              {/* shadow + bouncing girl */}
              <ellipse cx="136" cy="368" rx="42" ry="6" className="ts-shadow" />
              <g className="ts-bounce">
                <image href={girlImg} x="30" y="20" width="217" height="360" className="ts-girl" />
                {TISSUES.map((x, i) => (
                  <g key={x.key} role="button" tabIndex={0} aria-label={`${x.label}, ${x.part}`}
                    className={`ts-hot ${sel === x.key ? "on" : ""} ${seen.has(x.key) ? "seen" : ""}`}
                    onClick={() => choose(x.key)} onKeyDown={keyAct(() => choose(x.key))}>
                    <circle cx={x.hot[0]} cy={x.hot[1]} r="9" className="ts-hotring" />
                    <circle cx={x.hot[0]} cy={x.hot[1]} r="9" className="ts-hotdot" />
                    <text x={x.hot[0]} y={x.hot[1] + 3.5} textAnchor="middle" className="ts-hotnum">{i + 1}</text>
                  </g>
                ))}
              </g>

              {/* tissue circles on the arc */}
              {TISSUES.map((x) => {
                const cx = thumbX(x.thumbY);
                return (
                  <g key={x.key} role="button" tabIndex={0} aria-label={x.label}
                    className={`ts-thumb ${sel === x.key ? "on" : ""}`}
                    onClick={() => choose(x.key)} onKeyDown={keyAct(() => choose(x.key))}>
                    <circle cx={cx} cy={x.thumbY} r="26" className="ts-thumbring" />
                    <circle cx={cx} cy={x.thumbY} r="23" fill="#fff" />
                    <image href={x.img} x={cx - 23} y={x.thumbY - 23} width="46" height="46"
                      preserveAspectRatio="xMidYMid meet" clipPath={`url(#ts-clip-${x.key})`} />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="ts-row">
            <button className="ts-btn ts-ghost" onClick={() => setTour((v) => !v)}>
              {tour ? "Stop tour" : "Play tour"}
            </button>
            <span className="ts-count" aria-live="polite">{seen.size} of {TISSUES.length} tissues explored</span>
          </div>

          {t ? (
            <div className="ts-detail" key={t.key}>
              <div className={`ts-pic ts-anim-${t.key}`}>
                {view === "organ" || !t.cell ? (
                  <img src={t.img} alt={t.label} />
                ) : (
                  <svg viewBox="0 0 200 200" role="img" aria-label={`Schematic of ${t.label} cells`}>
                    <CellView k={t.key} />
                  </svg>
                )}
                <span className="ts-sweep" aria-hidden="true" />
              </div>
              <div className="ts-info">
                <h3>{t.label}</h3>
                <p className="ts-part">Found in: {t.part}</p>
                <p>{t.job}</p>
                <ul>{t.facts.map((f) => <li key={f}>{f}</li>)}</ul>
                {t.cell && (
                  <div className="ts-row">
                    <button className={`ts-chip ${view === "organ" ? "on" : ""}`} onClick={() => setView("organ")}>Body part</button>
                    <button className={`ts-chip ${view === "cell" ? "on" : ""}`} onClick={() => setView("cell")}>Zoom in to cells</button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="ts-callout">
              <strong>Think it over.</strong> How is the division of labour in a multicellular organism linked to the structure and
              function of its cells?
            </div>
          )}

          <div className="ts-callout">
            A <strong>tissue</strong> is a group of similar cells that work together to do one job. Different tissues form organs,
            and organs form organ systems.
          </div>
        </section>
      )}

      <div className="ts-nav">
        <span className="ts-nav-mid">
          {allSeen ? "All six tissues explored" : "Explore all six tissues to continue"}
        </span>
        <button className="ts-btn" disabled={!allSeen} onClick={() => setSlide(2)}>
          Next slide
        </button>
      </div>
    </div>
  );
}