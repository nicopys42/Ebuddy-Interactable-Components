import React, { useState, useEffect, useRef } from "react";
import "./3.2 Tissue.css";
import Lottie from "lottie-react";
import plantGrowth from "../asset/Cell_Growth_Zoom_Animation_v4.json";
import jarsAnim from "../asset/Onion_Root_Growth_Textbook_Animation_v1.json";
import rootTipImg from "../asset/apical.svg";
import plantCutAnim from "../asset/Young_Plant_Growth_Textbook_Illustration_v2.json";
import recapAnim from "../asset/Botanical_Plant_Anatomy_Illustration_Series_v1.json";
import lawnAnim from "../asset/Botanical_Garden_Lawn_Side_View_v1.json";
import sunflowerImg from "../asset/sunflower-ts.png";
import parenImg from "../asset/parenchyma.png";
import collenImg from "../asset/collenchyma.png";
import sclerImg from "../asset/sclerenchyma.png";
import xylemImg from "../asset/xylem.png";
import phloemImg from "../asset/phloem.png";
import systemsImg from "../asset/tissue-systems.png";

/* =====================================================================
   3.2 Tissues for Growth in Plants  (Class 9, Chapter 3)
   React + SVG + CSS, with lottie-react for the animations.
   ===================================================================== */

// Intro, Apical, Root tip, Lateral, Intercalary, Permanent A, Permanent B, Quick check
const SLIDES = 8;
const SLIDE_TITLES = [
  "How do plants grow?",
  "Apical meristem: growing longer",
  "Inside a root tip",
  "Lateral meristem: growing thicker",
  "Intercalary meristem: growing back",
  "Permanent tissues",
  "Conducting tissues and tissue systems",
  "Quick check",
];

const DAYS = 7;
const CUT_DAY = 4;
/* Root length (cm), read from Fig. 3.2 and the animation */
const JAR_A = [0.2, 0.8, 1.8, 2.9, 3.8, 4.9, 5.8];
const JAR_B = [0.2, 0.7, 1.6, 1.6, 1.6, 1.6, 1.6]; // Day 4 = after the cut
const B_BEFORE_CUT = 2.6; // Jar B on Day 4 before cutting

/* Animation frames for each day: [first, last] */
const DAY_FRAMES = [
  [90, 180], [180, 270], [270, 360], [360, 450],
  [450, 540], [540, 585], [585, 630],
];
const MICRO_FRAMES = [630, 720];

/* ---------------------------------------------------------------- */
/* Small layout helpers                                             */
/* ---------------------------------------------------------------- */

function SlideBars({ now, go }) {
  return (
    <nav className="t32-bars" aria-label="Slides">
      {Array.from({ length: SLIDES }).map((_, i) => (
        <button
          key={i}
          type="button"
          className={"t32-bar" + (i === now ? " now" : "")}
          onClick={() => go(i)}
          aria-label={"Slide " + (i + 1) + ": " + SLIDE_TITLES[i]}
          aria-current={i === now ? "step" : undefined}
        />
      ))}
    </nav>
  );
}

function Section({ id, tag, children }) {
  return (
    <section id={id} className="t32-section">
      {tag && (
        <header className="t32-sec-head">
          <span className="t32-tag">{tag}</span>
        </header>
      )}
      {children}
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* 3.2.1 APICAL MERISTEM  -  Activity 3.1                           */
/* ---------------------------------------------------------------- */

function RootGraph({ day }) {
  const X = (d) => 44 + (d - 1) * 40;
  const Y = (v) => 172 - v * (150 / 6);

  const ptsA = JAR_A.slice(0, day).map((v, i) => [i + 1, v]);
  const ptsB = [];
  JAR_B.slice(0, day).forEach((v, i) => {
    if (i + 1 === CUT_DAY) ptsB.push([CUT_DAY, B_BEFORE_CUT]);
    ptsB.push([i + 1, v]);
  });
  const line = (p) => p.map(([d, v]) => X(d) + "," + Y(v)).join(" ");

  return (
    <svg viewBox="0 0 300 210" className="t32-graph" role="img" aria-label="Growth of onion roots">
      {[0, 1, 2, 3, 4, 5, 6].map((v) => (
        <g key={v}>
          <line x1="40" x2="290" y1={Y(v)} y2={Y(v)} stroke="#E0E0E0" />
          <text x="34" y={Y(v) + 4} textAnchor="end" fontSize="10" fill="#546E7A">{v}</text>
        </g>
      ))}
      {[1, 2, 3, 4, 5, 6, 7].map((d) => (
        <g key={d}>
          <line x1={X(d)} x2={X(d)} y1="20" y2="172" stroke="#F0F0F0" />
          <text x={X(d)} y="186" textAnchor="middle" fontSize="10" fill="#546E7A">{d}</text>
        </g>
      ))}
      <line x1="40" y1="172" x2="290" y2="172" stroke="#263238" strokeWidth="1.5" />
      <line x1="40" y1="20" x2="40" y2="172" stroke="#263238" strokeWidth="1.5" />
      <text x="165" y="204" textAnchor="middle" fontSize="10" fill="#37474F">Days</text>
      <text x="9" y="96" fontSize="9" fill="#37474F" transform="rotate(-90 9 96)" textAnchor="middle">
        Length of roots (cm)
      </text>
      <text x="20" y="96" fontSize="9" fill="#37474F" transform="rotate(-90 20 96)" textAnchor="middle">
        from the base of the bulb
      </text>

      <polyline points={line(ptsA)} fill="none" stroke="#2E7D32" strokeWidth="3" strokeLinejoin="round" />
      <polyline points={line(ptsB)} fill="none" stroke="#EF6C00" strokeWidth="3" strokeLinejoin="round" strokeDasharray="6 3" />
      {ptsA.map(([d, v], i) => <circle key={"a" + i} cx={X(d)} cy={Y(v)} r="4" fill="#2E7D32" />)}
      {ptsB.map(([d, v], i) => <circle key={"b" + i} cx={X(d)} cy={Y(v)} r="4" fill="#EF6C00" />)}

      {day >= CUT_DAY && (
        <text x={X(CUT_DAY) + 6} y={Y(B_BEFORE_CUT) - 6} fontSize="9" fill="#C2570C">tips cut</text>
      )}
    </svg>
  );
}

const GAP_MS = 900; // pause after each day

function JarsActivity() {
  const ref = useRef(null);
  const dayRef = useRef(1);
  const playingRef = useRef(false);
  const timer = useRef(null);
  const microRef = useRef(false);
  const [day, setDay] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [micro, setMicro] = useState(false);
  const [ready, setReady] = useState(false);

  const clearTimer = () => clearTimeout(timer.current);
  useEffect(() => clearTimer, []);

  const setPlay = (v) => {
    playingRef.current = v;
    setPlaying(v);
  };

  const runDay = (d) => {
    dayRef.current = d;
    microRef.current = false;
    setDay(d);
    setMicro(false);
    ref.current?.playSegments(DAY_FRAMES[d - 1], true);
  };

  const onDone = () => {
    if (!playingRef.current) return;

    if (microRef.current) {
      setPlay(false);
      return;
    }

    clearTimer();
    timer.current = setTimeout(() => {
      if (!playingRef.current) return;
      if (dayRef.current >= DAYS) startMicro();
      else runDay(dayRef.current + 1);
    }, GAP_MS);
  };

  const toggle = () => {
    if (playing) {
      clearTimer();
      ref.current?.pause();
      setPlay(false);
      return;
    }
    setPlay(true);
    if (micro || dayRef.current >= DAYS) runDay(1);
    else runDay(dayRef.current);
  };

  const replay = () => {
    clearTimer();
    setPlay(true);
    runDay(1);
  };

  const jump = (d) => {
    clearTimer();
    setPlay(false);
    runDay(d);
  };

  const startMicro = () => {
    dayRef.current = DAYS;
    microRef.current = true;
    setDay(DAYS);
    setMicro(true);
    ref.current?.playSegments(MICRO_FRAMES, true);
  };

  useEffect(() => {
    if (ready) ref.current?.goToAndStop(DAY_FRAMES[0][0], true);
  }, [ready]);

  return (
    <div className="t32-card t32-activity">
      <div className="t32-act-head">
        <span className="t32-badge">Activity 3.1</span>
        <h3>Let us design experiments</h3>
      </div>
      <p className="t32-note">
        Two onion bulbs sit on two jars of water. On Day {CUT_DAY}, about 1 cm of the root tips of Jar B is cut off.
        Press Play and watch the roots and the graph for seven days.
      </p>

      <div className="t32-lottie">
        <Lottie
          lottieRef={ref}
          animationData={jarsAnim}
          loop={false}
          autoplay={false}
          onDOMLoaded={() => setReady(true)}
          onComplete={onDone}
          role="img"
          aria-label="Two onion bulbs on jars of water, Jar A and Jar B"
        />
      </div>

      <div className="t32-slider-row">
        <button className="t32-btn" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
        <button className="t32-btn ghost" onClick={replay}>Replay</button>
        <input
          type="range" min="1" max={DAYS} value={day} aria-label="Day"
          onChange={(e) => jump(Number(e.target.value))}
        />
        <span className="t32-day-lbl">Day {day}</span>
      </div>

      <div className="t32-table">
        <div className="t32-tr head"><span>Day {day}</span><span>Jar A</span><span>Jar B</span></div>
        <div className="t32-tr">
          <span>Root length</span>
          <span>{JAR_A[day - 1].toFixed(1)} cm</span>
          <span>
            {day === CUT_DAY
              ? B_BEFORE_CUT.toFixed(1) + " cm − 1 cm cut = " + JAR_B[day - 1].toFixed(1) + " cm"
              : JAR_B[day - 1].toFixed(1) + " cm"}
          </span>
        </div>
      </div>

      <RootGraph day={day} />
      <div className="t32-legend">
        <span><i style={{ background: "#2E7D32" }} /> Jar A (uncut)</span>
        <span><i style={{ background: "#EF6C00" }} /> Jar B (tips cut)</span>
      </div>

      {day === DAYS && !playing && (
        <div className="t32-callout good">
          Roots in Jar A kept growing, but roots in Jar B stopped growing after the tips were cut. Roots grow
          only from their tips, where cells divide continuously. This growing region is the <b>apical meristem</b>.
        </div>
      )}
    </div>
  );
}

/* top / height = where each zone sits on the picture, in % of its height */
const TIP_ZONES = [
  {
    id: "mature",
    name: "Zone of maturation",
    top: 9, height: 27,
    text: "Cells here have finished growing and become permanent tissue. Root hairs grow out to absorb water.",
  },
  {
    id: "elong",
    name: "Zone of elongation",
    top: 36, height: 22,
    text: "Cells absorb water, form a big vacuole and become longer. This pushes the root deeper into the soil.",
  },
  {
    id: "mer",
    name: "Apical meristem",
    top: 58, height: 16,
    text: "Small, square cells with thin walls and big nuclei divide again and again. This makes new cells for the root.",
  },
  {
    id: "cap",
    name: "Root cap",
    top: 74, height: 17,
    text: "A cap of loose cells protects the delicate meristem as the root pushes through the soil.",
  },
];

function RootTipZoom() {
  const [sel, setSel] = useState("mer");
  const info = TIP_ZONES.find((z) => z.id === sel);

  return (
    <div className="t32-card">
      <h3>Zoom into a root tip</h3>
      <p className="t32-note">Tap a zone on the picture to see what happens there.</p>
      <div className="t32-tip-wrap">
        <div className="t32-tip-img">
          <img src={rootTipImg} alt="Longitudinal section of an onion root tip" draggable="false" />
          {TIP_ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              className={"t32-hot" + (sel === z.id ? " is-sel" : "")}
              style={{ top: z.top + "%", height: z.height + "%" }}
              onClick={() => setSel(z.id)}
              aria-label={z.name}
              aria-pressed={sel === z.id}
              
            />
          ))}
        </div>

        <div className="t32-tip-info">
          <h4>{info.name}</h4>
          <p>{info.text}</p>
          <div className="t32-chips">
            {TIP_ZONES.map((z) => (
              <button key={z.id} className={"t32-chip" + (sel === z.id ? " is-on" : "")} onClick={() => setSel(z.id)}>
                {z.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* 3.2.2 LATERAL MERISTEM                                            */
/* ---------------------------------------------------------------- */

const LAYER_INFO = {
  bark: { name: "Bark", text: "The outer protective layer. It is pushed outward and renewed as the trunk gets thicker." },
  phloem: { name: "Phloem", text: "Carries food made in the leaves to other parts of the plant." },
    cambium: {
    name: "Lateral meristem",
    text: "A ring of actively dividing cells. They make new cells inside and outside in a concentric manner, so the stem grows in diameter.",
  },
  xylem: {
    name: "Annual growth rings",
    text: "Some rings are wide and some are narrow. This shows favourable or unfavourable growth conditions in that year. Counting the rings tells the age of the tree.",
  },
  pith: { name: "Pith", text: "The soft centre of the stem." },
};

function Trunk({ years, onLayer, active }) {
  const R = 6 + years * 12;
  const hit = (l) => (onLayer ? () => onLayer(l) : undefined);
  const cl = (l) => "t32-layer" + (active === l ? " is-sel" : "") + (onLayer ? " is-click" : "");
  return (
    <svg viewBox="-140 -140 280 280" className="t32-trunk" role="img" aria-label="Cross-section of a tree trunk">
      <circle className={cl("bark")} r={R + 22} fill="#9E8B7E" stroke="#263238" strokeWidth="2" onClick={hit("bark")} />
      <circle className={cl("phloem")} r={R + 12} fill="#26A69A" stroke="#263238" strokeWidth="1.5" onClick={hit("phloem")} />
      <circle className={cl("cambium") + " t32-pulse"} r={R + 4} fill="#DCE775" stroke="#9E9D24" strokeWidth="1.5" onClick={hit("cambium")} />
      {Array.from({ length: years }).map((_, k) => {
        const i = years - k;
        const r = 6 + i * 12;
        return (
          <g key={i} className="t32-ring" onClick={hit("xylem")}>
            <circle className={cl("xylem")} r={r} fill="#8D6E43" stroke="#5D4037" strokeWidth="0.8" />
            <circle className={cl("xylem")} r={r - 3.5} fill="#E8D3A8" />
          </g>
        );
      })}
      <circle className={cl("pith")} r="6" fill="#A1887F" onClick={hit("pith")} />
    </svg>
  );
}

function TrunkExplorer() {
  const [years, setYears] = useState(3);
  const [layer, setLayer] = useState("cambium");
  const info = LAYER_INFO[layer];

  return (
    <div className="t32-card">
      <h3>Inside a tree trunk</h3>
      <p className="t32-note">Tap a layer to learn about it. Slide the years to watch the trunk grow thicker.</p>
      <div className="t32-trunk-wrap">
        <Trunk years={years} onLayer={setLayer} active={layer} />
        <div className="t32-tip-info">
          <h4>{info.name}</h4>
          <p>{info.text}</p>
        </div>
      </div>
      <div className="t32-slider-row">
        <button className="t32-btn" disabled={years >= 8} onClick={() => setYears((y) => Math.min(8, y + 1))}>
          Add a year
        </button>
        <input type="range" min="1" max="8" value={years} onChange={(e) => setYears(Number(e.target.value))} aria-label="Years" />
        <span className="t32-day-lbl">{years} yr</span>
      </div>
    </div>
  );
}

function RingGame() {
  const newTarget = () => 2 + Math.floor(Math.random() * 6);
  const [target, setTarget] = useState(newTarget);
  const [guess, setGuess] = useState(null);
  const [shake, setShake] = useState(0);
  const done = guess === target;

  const pick = (n) => {
    setGuess(n);
    if (n !== target) setShake((s) => s + 1);
  };
  const next = () => {
    setTarget(newTarget());
    setGuess(null);
  };

  return (
    <div className="t32-card">
      <h3>How old is this tree?</h3>
      <p className="t32-note">Count the dark brown rings inside the green layer. One dark ring is added every year.</p>
      <div className="t32-trunk-wrap">
        <Trunk years={target} />
        <div className="t32-tip-info">
          <div className="t32-chips">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button
                key={n + "-" + (guess === n ? shake : 0)}
                className={"t32-chip" + (guess === n ? (n === target ? " ok" : " bad") : "")}
                onClick={() => pick(n)}
                disabled={done}
              >
                {n}
              </button>
            ))}
          </div>
          {guess !== null && !done && <p className="t32-msg bad">Not quite. Count the rings again.</p>}
          {done && (
            <>
              <p className="t32-msg ok">Correct! This tree is {target} years old.</p>
              <button className="t32-btn" onClick={next}>
                Next tree
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}




/* ---------------------------------------------------------------- */
/* Picture with numbered tap pins (x, y are % of the picture)       */
/* ---------------------------------------------------------------- */
function PinImage({ src, alt, pins, sel, onSel, maxWidth = 300 }) {
  return (
    <div className="t32-pic" style={{ maxWidth }}>
      <img src={src} alt={alt} draggable="false" />
      {pins.map((p, i) => (
        <button
          key={p.id}
          type="button"
          className={"t32-pin" + (sel === p.id ? " is-sel" : "")}
          style={{ left: p.x + "%", top: p.y + "%" }}
          onClick={() => onSel(p.id)}
          aria-label={p.name}
          aria-pressed={sel === p.id}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Fig 3.7  Sunflower stem T.S.  (x, y are estimates: nudge them)   */
/* ---------------------------------------------------------------- */
const SUN_PARTS = [
  { id: "hair", name: "Epidermal hair", x: 49, y: 8, text: "Hair-like projections of the epidermis. In roots they are called root hairs and they increase the surface area for absorbing water and minerals." },
  { id: "epi", name: "Epidermis", x: 23, y: 25, text: "PROTECTIVE TISSUE. The outermost layer of the plant body: a tightly packed, single layer of flat, rectangular cells covered by a waxy layer of cutin called the cuticle. It protects against mechanical injury and invasion by parasites. In dry habitats a thick cuticle reduces water loss. Leaves have pores called stomata." },
  { id: "coll", name: "Collenchyma", x: 30, y: 20, text: "SUPPORTING TISSUE. Living cells with unevenly thickened corners (pectin). It gives support and flexibility, so stems and tendrils can bend without breaking." },
  { id: "par", name: "Parenchyma", x: 46, y: 22, text: "SUPPORTING TISSUE. Living cells with thin walls, loosely packed with intercellular spaces. They mainly store food and photosynthesise in the green parts of the plant." },
  { id: "scl", name: "Sclerenchyma", x: 35, y: 30, text: "SUPPORTING TISSUE. Cells with thick walls hardened by lignin. Most of these cells are dead. They make the plant hard and strong." },
  { id: "phl", name: "Phloem", x: 40, y: 33, text: "CONDUCTING TISSUE. Carries food made in the leaves to other parts of the plant." },
  { id: "lat", name: "Lateral meristem", x: 38, y: 38, text: "A thin band of dividing cells between phloem and xylem. It adds new cells and makes the stem thicker." },
  { id: "xyl", name: "Xylem", x: 51, y: 39, text: "CONDUCTING TISSUE. Carries water and minerals from the roots to the rest of the plant." },
  { id: "gnd", name: "Ground tissue", x: 54, y: 54, text: "Forms the main body of the plant between the dermal and conducting tissues. It includes parenchyma, collenchyma and sclerenchyma." },
];

function SunflowerExplorer() {
  const [sel, setSel] = useState("epi");
  const info = SUN_PARTS.find((p) => p.id === sel);
  return (
    <div className="t32-card">
      <h3>Inside a sunflower stem</h3>
      <p className="t32-note">Tap a numbered pin to see which tissue it is and what it does.</p>
      <div className="t32-pin-wrap">
        <PinImage src={sunflowerImg} alt="Transverse section of a sunflower stem" pins={SUN_PARTS} sel={sel} onSel={setSel} />
        <div className="t32-tip-info">
          <h4>{info.name}</h4>
          <p>{info.text}</p>
          <div className="t32-chips">
            {SUN_PARTS.map((p) => (
              <button key={p.id} className={"t32-chip" + (sel === p.id ? " is-on" : "")} onClick={() => setSel(p.id)}>
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Simple permanent tissues (Fig 3.8)                               */
/* ---------------------------------------------------------------- */
const SIMPLE = [
  { id: "par", name: "Parenchyma", img: parenImg, alive: "Living", wall: "Thin walls, loosely packed with intercellular spaces",
    job: "Mainly stores food. Also photosynthesises in the green parts of the plant. In aquatic plants, specialised parenchyma forms air spaces that help them float." },
  { id: "col", name: "Collenchyma", img: collenImg, alive: "Living", wall: "Corners unevenly thickened by pectin (gives flexibility like rubber)",
    job: "Gives support and flexibility, so stems and tendrils bend without breaking." },
  { id: "scl", name: "Sclerenchyma", img: sclerImg, alive: "Most cells are dead", wall: "Thick walls hardened by lignin",
    job: "Makes parts hard and strong. Found in stems, leaf veins, and the hard coverings of seeds and nuts, such as coconut husk and walnut shell." },
];
function SimpleTissues() {
  const [id, setId] = useState("par");
  const t = SIMPLE.find((s) => s.id === id);
  return (
    <div className="t32-card">
      <h3>Supporting tissues</h3>
      <p className="t32-note">A plant needs support to stand upright. Pick a tissue to compare.</p>
      <div className="t32-tabs">
        {SIMPLE.map((s) => (
          <button key={s.id} className={"t32-tab" + (id === s.id ? " is-on" : "")} onClick={() => setId(s.id)}>
            {s.name}
          </button>
        ))}
      </div>
      <div className="t32-tip-wrap">
        <div className="t32-pic" style={{ maxWidth: 260 }}>
          <img src={t.img} alt={t.name + " cells"} draggable="false" />
        </div>
        <div className="t32-tip-info">
          <h4>{t.name}</h4>
          <p><b>Cells:</b> {t.alive}</p>
          <p><b>Walls:</b> {t.wall}</p>
          <p><b>Job:</b> {t.job}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Conducting tissues: xylem and phloem (Fig 3.9)                   */
/* ---------------------------------------------------------------- */
const CONDUCT = {
  xylem: {
    name: "Xylem", img: xylemImg,
    summary: "Carries water and minerals from the roots to other parts. Also gives the plant strength.",
    parts: [
      { id: "xpa", name: "Xylem parenchyma", x: 21, y: 40, text: "The only living component of xylem." },
      { id: "xfi", name: "Xylem fibres", x: 31, y: 50, text: "Primarily sclerenchymatous cells that add to the strength of xylem." },
      { id: "ves", name: "Vessels", x: 54, y: 55, text: "Tubular, thick-walled cells that help transport water and minerals." },
      { id: "tra", name: "Tracheids", x: 67, y: 35, text: "Tubular, thick-walled cells that help transport water and minerals." },
    ],
  },
  phloem: {
    name: "Phloem", img: phloemImg,
    summary: "Carries food made in the leaves to other parts of the plant. Mostly made of living cells.",
    parts: [
      { id: "ppa", name: "Phloem parenchyma", x: 25, y: 35, text: "Store food, resins, tannins and latex." },
      { id: "sie", name: "Sieve tubes", x: 47, y: 62, text: "Long, tubular cells joined end to end. Sieve pores in their end walls let food pass through." },
      { id: "spo", name: "Sieve pore", x: 38, y: 49, text: "The perforations in the walls between sieve tube cells, which join the cells end to end so food can pass through." },
      { id: "com", name: "Companion cells", x: 72, y: 55, text: "Specialised parenchyma cells that control loading and unloading of sugars in the sieve tubes." },
      { id: "pfi", name: "Phloem fibres", x: 90, y: 40, text: "Sclerenchyma cells that give strength and support." },
    ],
  },
};

function ConductingTissue() {
  const [which, setWhich] = useState("xylem");
  const [part, setPart] = useState("ves");
  const c = CONDUCT[which];
  const p = c.parts.find((x) => x.id === part) || c.parts[0];
  return (
    <div className="t32-card">
      <h3>Conducting tissues</h3>
      <p className="t32-note">
        Xylem and phloem together are called complex permanent tissues because they have several kinds of cells.
        Tap a numbered pin to see each cell type.
      </p>
      <div className="t32-tabs">
        {Object.keys(CONDUCT).map((k) => (
          <button
            key={k}
            className={"t32-tab" + (which === k ? " is-on" : "")}
            onClick={() => { setWhich(k); setPart(CONDUCT[k].parts[0].id); }}
          >
            {CONDUCT[k].name}
          </button>
        ))}
      </div>
      <div className="t32-pin-wrap">
        <PinImage
          key={which}
          src={c.img}
          alt={c.name + " cells"}
          pins={c.parts}
          sel={p.id}
          onSel={setPart}
          maxWidth={320}
        />
        <div className="t32-tip-info">
          <h4>{p.name}</h4>
          <p>{p.text}</p>
          <div className="t32-chips">
            {c.parts.map((x) => (
              <button key={x.id} className={"t32-chip" + (p.id === x.id ? " is-on" : "")} onClick={() => setPart(x.id)}>
                {x.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Tissue systems (Fig 3.10)                                        */
/* ---------------------------------------------------------------- */
const SYS_PARTS = [
  { id: "leaf", name: "Leaf", x: 79, y: 16, text: "In a leaf, the vascular tissue forms the veins in the middle. Ground tissue fills the space and the epidermis covers the outside." },
  { id: "stem", name: "Stem", x: 79, y: 46, text: "In a stem, xylem and phloem are arranged in a ring of bundles around the centre." },
  { id: "root", name: "Root", x: 80, y: 80, text: "In a root, xylem forms a cross shape in the centre with phloem between its arms." },
];
const SYSTEMS = [
  { name: "Dermal tissue system", text: "The outer covering. It protects the inner parts and reduces water loss. Epidermis." },
  { name: "Ground tissue system", text: "The main body of the plant between dermal and vascular tissue. Parenchyma, collenchyma and sclerenchyma." },
  { name: "Vascular tissue system", text: "The conducting tissues. Xylem and phloem." },
];

function TissueSystems() {
  const [sel, setSel] = useState("stem");
  const info = SYS_PARTS.find((p) => p.id === sel);
  return (
    <div className="t32-card">
      <h3>Tissue systems in a plant</h3>
      <p className="t32-note">Plant tissues are organised into three tissue systems. Tap a cross-section.</p>
      <div className="t32-pin-wrap">
        <PinImage src={systemsImg} alt="Cross-sections of a leaf, stem and root" pins={SYS_PARTS} sel={sel} onSel={setSel} maxWidth={320} />
        <div className="t32-tip-info">
          <h4>{info.name}</h4>
          <p>{info.text}</p>
        </div>
      </div>
      {SYSTEMS.map((s) => (
        <div key={s.name} className="t32-callout good"><b>{s.name}.</b> {s.text}</div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* QUICK CHECK                                                       */
/* ---------------------------------------------------------------- */

const MATCH_LEFT = [
  { id: "apical", name: "Apical meristem" },
  { id: "lateral", name: "Lateral meristem" },
  { id: "inter", name: "Intercalary meristem" },
];
const MATCH_RIGHT = [
  { id: "inter", text: "At the base of leaves and at the nodes. Helps grass grow back after cutting." },
  { id: "apical", text: "At the tips of roots and shoots. Increases length." },
  { id: "lateral", text: "Along the sides of stems and roots. Increases girth." },
];
const TISSUE_LEFT = [
  { id: "par", name: "Parenchyma" },
  { id: "col", name: "Collenchyma" },
  { id: "scl", name: "Sclerenchyma" },
  { id: "xyl", name: "Xylem" },
  { id: "phl", name: "Phloem" },
];
const TISSUE_RIGHT = [
  { id: "xyl", text: "Carries water and minerals from the roots. Also gives strength." },
  { id: "scl", text: "Thick, lignified walls. Most cells are dead. Makes parts hard and strong." },
  { id: "phl", text: "Carries food from the leaves. Has sieve tubes and companion cells." },
  { id: "par", text: "Thin-walled living cells. Mainly stores food." },
  { id: "col", text: "Corners thickened with pectin. Lets stems and tendrils bend." },
];

function MatchGame({
  title = "Match the meristem",
  note = "Tap a meristem, then tap where it is found and what it does.",
  leftItems = MATCH_LEFT,
  rightItems = MATCH_RIGHT,
}) {
  const [sel, setSel] = useState(null);
  const [matched, setMatched] = useState({});
  const [wrong, setWrong] = useState(null);
  const all = Object.keys(matched).length === leftItems.length;

  const pickRight = (id) => {
    if (!sel || matched[id]) return;
    if (sel === id) {
      setMatched((m) => ({ ...m, [id]: true }));
      setSel(null);
    } else {
      setWrong(id + Date.now());
      setTimeout(() => setWrong(null), 500);
    }
  };

  return (
    <div className="t32-card">
      <h3>{title}</h3>
      <p className="t32-note">{note}</p>
            <div className="t32-match">
        {leftItems.map((l, i) => {
          const r = rightItems[i];
          return (
            <React.Fragment key={l.id}>
              <button
                className={"t32-m-item" + (sel === l.id ? " is-sel" : "") + (matched[l.id] ? " ok" : "")}
                disabled={!!matched[l.id]}
                onClick={() => setSel(l.id)}
              >
                {l.name}
              </button>
              <button
                className={"t32-m-item" + (matched[r.id] ? " ok" : "") + (wrong && wrong.startsWith(r.id) ? " bad" : "")}
                disabled={!!matched[r.id]}
                onClick={() => pickRight(r.id)}
              >
                {r.text}
              </button>
            </React.Fragment>
          );
        })}
      </div>
      {all && (
        <>
          <p className="t32-msg ok">All matched! Great work.</p>
          <div className="t32-confetti" aria-hidden="true">
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                style={{
                  left: ((i * 37) % 100) + "%",
                  animationDelay: (i % 7) * 0.12 + "s",
                  background: ["#4CAF50", "#FFEB3B", "#26A69A", "#FF7043"][i % 4],
                }}
              />
            ))}
          </div>
        </>
      )}
      <button
        className="t32-btn ghost"
        onClick={() => {
          setMatched({});
          setSel(null);
        }}
      >
        Reset
      </button>
    </div>
  );
}

const PONDER = [
  {
    q: "Why is a thick cuticle on the epidermis good for a desert plant but not for a plant living underwater?",
    a: "In a desert, a thick cuticle cuts down water loss. Underwater there is no risk of drying out, and a thick cuticle would make it harder to take in water, minerals and gases directly through the surface.",
  },
  {
    q: "Xylem cells are dead. How do they work with the living cells of leaves to keep water moving up?",
    a: "Dead xylem cells form hollow, continuous pipes. Water evaporates from the living leaf cells, and this pulls the water column up through the pipes, all the way from the roots.",
  },
  {
    q: "What would happen if there were no stomata in the epidermis of the stem or leaves?",
    a: "Gases like carbon dioxide and oxygen could not move in and out easily, so photosynthesis would slow down. Water would also not be lost as vapour, so the pull that moves water upward would be weak.",
  },
];

function PonderCard({ q, a }) {
  const [flip, setFlip] = useState(false);
  return (
    <button className={"t32-flip" + (flip ? " is-flip" : "")} onClick={() => setFlip((f) => !f)}>
      <span className="t32-flip-in">
        <span className="t32-face front">
          <small>Pause and Ponder</small>
          {q}
          <em>Tap to see the answer</em>
        </span>
        <span className="t32-face back">{a}</span>
      </span>
    </button>
  );
}

/* ---------------------------------------------------------------- */
/* Step animations                                                   */
/* ---------------------------------------------------------------- */

const GROWTH_STEPS = [
  { frames: [0, 24], text: "A seed in the soil begins to sprout." },
  { frames: [24, 120], text: "The plant increases in length. The stem grows taller and the roots grow deeper." },
  { frames: [120, 210], text: "The stem increases in girth. It becomes thicker." },
  { frames: [210, 260], text: "A branch has been cut, and a grazing animal eats the top of the grass." },
  { frames: [260, 330], text: "Regrowth takes place. New shoots grow from the cut branch and the grass grows again." },
  { frames: [330, 450], text: "These changes need actively dividing cells. Together they form meristematic tissue." },
];

function GrowthSteps() {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const last = GROWTH_STEPS.length - 1;

  const play = (i) => ref.current?.playSegments(GROWTH_STEPS[i].frames, true);

  useEffect(() => {
    if (ready) play(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, ready]);

  return (
    <div className="t32-card">
      <div className="t32-lottie">
        <Lottie
          lottieRef={ref}
          animationData={plantGrowth}
          loop={false}
          autoplay={false}
          onDOMLoaded={() => setReady(true)}
          role="img"
          aria-label={GROWTH_STEPS[step].text}
        />
      </div>
      <div className="t32-callout t32-step-text" aria-live="polite">
        <b>Step {step + 1}.</b> {GROWTH_STEPS[step].text}
      </div>
      <div className="t32-btns">
        <button className="t32-btn ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </button>
        <button className="t32-btn" disabled={step === last} onClick={() => setStep(step + 1)}>
          Next step
        </button>
        <button className="t32-btn ghost" onClick={() => play(step)}>
          Replay
        </button>
      </div>
    </div>
  );
}

const PLANT_STEPS = [
  { frames: [0, 90], text: "A young stem has swollen joints called nodes. The part of the stem between two nodes is the internode." },
  { frames: [90, 180], text: "The tip of the stem is cut off. The stem stops growing in length." },
  { frames: [180, 270], text: "The intercalary meristem is at the base of the internode, just above the node. Its cells keep dividing." },
  { frames: [270, 360], text: "New branches arise from the nodes of the stem." },
  { frames: [360, 450], text: "A garden hedge does the same. After it is cut, many new shoots appear and it becomes bushy again." },
];
const LAWN_STEPS = [
  { frames: [0, 90], text: "Grass has intercalary meristem at the base of its leaves, just above the node." },
  { frames: [90, 180], text: "The lawn is mowed. The tops of the leaves are cut off." },
  { frames: [180, 270], text: "At the base of the leaf, the intercalary meristem cells keep dividing and adding new cells." },
  { frames: [270, 360], text: "The leaf lengthens from the bottom, so the grass grows back." },
  { frames: [360, 450], text: "Grass also regrows after it is grazed by animals." },
];
const RECAP_STEPS = [
  { frames: [0, 90], text: "Plants have three types of meristematic tissue." },
  { frames: [90, 190], text: "The apical meristem, at the root and shoot tips, increases length." },
  { frames: [190, 290], text: "The lateral meristem, along the circumference of stems, increases girth." },
  { frames: [290, 390], text: "The intercalary meristem, at the base of leaves of grasses and at the nodes, helps plants regenerate after cutting." },
  { frames: [390, 480], text: "Together, these meristems account for growth in length, girth and branching." },
];

function StepAnimation({ data, steps, label }) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const last = steps.length - 1;

  const play = (i) => ref.current?.playSegments(steps[i].frames, true);

  useEffect(() => {
    if (ready) play(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, ready]);

  return (
    <div className="t32-card">
      <div className="t32-lottie">
        <Lottie
          lottieRef={ref}
          animationData={data}
          loop={false}
          autoplay={false}
          onDOMLoaded={() => setReady(true)}
          role="img"
          aria-label={label}
        />
      </div>
      <div className="t32-callout t32-step-text" aria-live="polite">
        <b>Step {step + 1} of {steps.length}.</b> {steps[step].text}
      </div>
      <div className="t32-btns">
        <button className="t32-btn ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </button>
        <button className="t32-btn" disabled={step === last} onClick={() => setStep(step + 1)}>
          Next step
        </button>
        <button className="t32-btn ghost" onClick={() => play(step)}>
          Replay
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* PAGE                                                              */
/* ---------------------------------------------------------------- */

export default function Tissue32() {
  const [slide, setSlide] = useState(0);
  const [max, setMax] = useState(0); // furthest slide reached
  const [dir, setDir] = useState(1);
  const top = useRef(null);

  const go = (i) => {
    const n = Math.max(0, Math.min(SLIDES - 1, i));
    setDir(n >= slide ? 1 : -1);
    setSlide(n);
    setMax((m) => Math.max(m, n));
  };

  useEffect(() => {
    if (max > 0) top.current?.scrollIntoView({ block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide]);

  return (
    <div className="t32-page" ref={top}>
      <header className="t32-hero">
  <h1>3.2 Tissues for Growth in Plants</h1>
  <div className="t32-subline">{SLIDE_TITLES[slide]}</div>
</header>
<div className="t32-nav">
  <SlideBars now={slide} go={go} />
</div>

      <div className="t32-slide" key={slide} style={{ "--dir": dir }}>
        {slide === 0 && (
          <Section id="t32-intro" tag="Start here" title="How do plants grow?">
            <p className="t32-p">
              A small seedling grows into a tall tree. Plants increase in length and girth, and can grow
              again after cutting or grazing.
            </p>
            <GrowthSteps />
          </Section>
        )}

        {slide === 1 && (
          <Section id="t32-apical" tag="3.2.1" title="Apical meristem: growing longer">
            <p className="t32-p">
              Apical meristems are at the tips of roots and shoots. They increase the length of the plant.
            </p>
            <JarsActivity />
          </Section>
        )}

        {slide === 2 && (
          <Section id="t32-roottip" tag="3.2.1" title="Inside a root tip">
            <p className="t32-p">
              Roots grow only from their tips. Look inside a root tip to see where the new cells are made.
            </p>
            <RootTipZoom />
          </Section>
        )}

        {slide === 3 && (
          <Section id="t32-lateral" tag="3.2.2" title="Lateral meristem: growing thicker">
            <p className="t32-p">
              In the stem, actively dividing cells are arranged in a ring. They divide and make new cells inside and
  outside in a concentric manner, so the stem grows in diameter. This meristematic tissue is called the
  lateral meristem.
            </p>
            <TrunkExplorer />
            <RingGame />
          </Section>
        )}

        {slide === 4 && (
          <Section id="t32-inter" tag="3.2.3" title="Intercalary meristem: growing back">
            <p className="t32-p">
              Intercalary meristems are found at the base of leaves and at the nodes. They help grasses
              regrow after being cut or grazed.
            </p>
            <StepAnimation data={plantCutAnim} steps={PLANT_STEPS} label="A potted plant is cut and grows new branches from its nodes" />
            <StepAnimation data={lawnAnim} steps={LAWN_STEPS} label="A lawn is mowed and grazed and grows back from the base of its leaves" />
            <h3 className="t32-sub">All three meristems together</h3>
            <StepAnimation data={recapAnim} steps={RECAP_STEPS} label="Apical, lateral and intercalary meristems on one plant" />
          </Section>
        )}

        {slide === 5 && (
          <Section id="t32-perm" tag="3.2.4" title="Permanent tissues">
            <p className="t32-p">
             Meristematic tissue keeps adding new cells to the plant body. Some new cells stay meristematic, while
  others lose the ability to divide and change in structure and function. This process is called
  differentiation, and it is how meristematic tissue becomes permanent tissue. Permanent tissues can be
  simple (one type of cell) or complex (more than one type of cell).
             
            </p>
            
            <SunflowerExplorer />
            <SimpleTissues />
          </Section>
        )}

        {slide === 6 && (
          <Section id="t32-conduct" tag="3.2.4" title="Conducting tissues and tissue systems">
            <p className="t32-p">
              How does water reach the leaves of a tall tree? Plants have special tissues that carry water and food.
            </p>
            <ConductingTissue />
            <TissueSystems />
          </Section>
        )}

        {slide === 7 && (
          <Section id="t32-check" tag="Practice" title="Quick check">
            <MatchGame />
            <MatchGame
              title="Match the permanent tissue"
              note="Tap a tissue, then tap its description."
              leftItems={TISSUE_LEFT}
              rightItems={TISSUE_RIGHT}
            />
            <div className="t32-ponder">
              {PONDER.map((p) => (
                <PonderCard key={p.q} q={p.q} a={p.a} />
              ))}
            </div>
          </Section>
        )}
      </div>

    <div className="t32-footer">
  <button className="t32-btn ghost" disabled={slide === 0} onClick={() => go(slide - 1)}>
    Back
  </button>
  <button className="t32-btn" disabled={slide === SLIDES - 1} onClick={() => go(slide + 1)}>
    Next
  </button>
</div>
    </div>
  );
}