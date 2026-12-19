import React, { useState, useEffect, useRef } from "react";
import "./3.3 Tissue.css";
import Lottie from "lottie-react";
import blinkAnim from "../asset/Animated_Human_Body_Systems_Loop_v2.json";
import fistAnim from "../asset/Human_Body_System_Flat_Animation_v1.json";
import breathAnim from "../asset/Animated_Human_Anatomy_Cycle_v1.json";
import touchAnim from "../asset/Brain_Reaching_Arm_Silhouette_v1.json";
import skinAnim from "../asset/Pinching_a_Hand_v1.json";
import matrixBlood from "../asset/Fingertip_Presses_Tissue_Window_v3.json";
import matrixCart from "../asset/Tissue_Window_Animation_Flat_v1.json";
import matrixBone from "../asset/Tissue_Window_Animation_Flat_v2.json";
import epiA from "../asset/epi-a.png";
import epiB from "../asset/epi-b.png";
import epiC from "../asset/epi-c.png";
import epiD from "../asset/epi-d.png";
import epiE from "../asset/epi-e.png";
import bodyImg from "../asset/body.png";
import JointImg from '../asset/joint.svg'
import skelCell from "../asset/skeletal.png";
import skelOrgan from "../asset/hand.png";
import smoothCell from "../asset/smooth.png";
import smoothOrgan from "../asset/liver.png";
import cardCell from "../asset/cardiac.png";
import cardOrgan from "../asset/heart.png";
import neuronImg from "../asset/neuron.jpg";

/* =====================================================================
   3.3 Animal Tissues  (Class 9, Chapter 3)
   React + inline SVG + CSS, with lottie-react for the animated scenes.
   Slides: 1 warm-up, 2 epithelial, 3 connective (matrix + blood),
           4 blood activity, 5 bone/cartilage/tendon/ligament (activity 3.3),
           6 muscle, 7 nerve, 8 quick check.
   (3.4 Musculoskeletal system lives in its own file.)
   ===================================================================== */

const SLIDES = 8;
const SLIDE_TITLES = [
  "Animal tissues",
  "Epithelial tissue: structure and functions",
  "Connective tissue: how are body parts connected?",
  "Blood in everyday life",
  "Bone, cartilage, tendon and ligament",
  "Muscular tissue: can we control movement?",
  "Nervous tissue: sense, communicate and respond",
  "Quick check",
];

const TISSUES = [
  { id: "epi", name: "Epithelial" },
  { id: "con", name: "Connective" },
  { id: "mus", name: "Muscular" },
  { id: "ner", name: "Nervous" },
];

const LABEL = "#37474f";

/* ---------------------------------------------------------------- */
/* Small helpers                                                    */
/* ---------------------------------------------------------------- */

function SlideBars({ now, go }) {
  return (
    <div className="t33-bars" role="group" aria-label="Slides">
      {Array.from({ length: SLIDES }).map((_, i) => (
        <button
          key={i}
          className={"t33-bar" + (i === now ? " now" : "")}
          onClick={() => go(i)}
          aria-label={"Slide " + (i + 1) + " of " + SLIDES}
          aria-current={i === now ? "step" : undefined}
        />
      ))}
    </div>
  );
}

function Section({ id, tag, children }) {
  return (
    <section id={id} className="t33-section">
      {tag && (
        <header className="t33-sec-head">
          <span className="t33-tag">{tag}</span>
        </header>
      )}
      {children}
    </section>
  );
}

/* a tappable part inside an SVG (mouse, touch and keyboard) */
function Hit({ id, sel, onSel, label, children }) {
  const key = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSel(id);
    }
  };
  return (
    <g
      className={"t33-hit" + (sel === id ? " is-sel" : "")}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={sel === id}
      onClick={() => onSel(id)}
      onKeyDown={key}
    >
      {children}
    </g>
  );
}

function Chips({ items, sel, onSel, className = "" }) {
  return (
    <div className={"t33-chips " + className}>
      {items.map((it) => (
        <button key={it.id} className={"t33-chip" + (sel === it.id ? " is-on" : "")} onClick={() => onSel(it.id)}>
          {it.name}
        </button>
      ))}
    </div>
  );
}
/* ---------------------------------------------------------------- */
/* SLIDE 1  Warm-up: which tissue is at work? (animated scenes)     */
/* ---------------------------------------------------------------- */

function LottieScene({ data, label }) {
  const ref = useRef(null);
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [playing, setPlaying] = useState(!reduce);

  const toggle = () => {
    if (playing) ref.current?.pause();
    else ref.current?.play();
    setPlaying(!playing);
  };

  return (
    <>
      <div className="t33-stage t33-lottie" role="img" aria-label={label}>
        <Lottie lottieRef={ref} animationData={data} loop autoplay={!reduce} />
      </div>
      <button className="t33-btn ghost" onClick={toggle}>
        {playing ? "Pause animation" : "Play animation"}
      </button>
    </>
  );
}
function BlinkFace() {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [playing, setPlaying] = useState(!reduce);

  return (
    <>
        <div className="t33-face-stage" role="img" aria-label="A smiling face blinking its eyes quickly three times">
        <svg viewBox="0 0 300 300" className={"t33-blinkface" + (playing ? "" : " is-paused")}>
          {/* shoulders and neck */}
          <path d="M30 300 Q34 238 100 226 L200 226 Q266 238 270 300 Z" fill="#5b8fd1" stroke="#3d6aa8" strokeWidth="3" strokeLinejoin="round" />
          <path d="M118 190 L118 228 Q150 256 182 228 L182 190 Z" fill="#f2bf9a" stroke="#a8704a" strokeWidth="3" strokeLinejoin="round" />
          <path d="M122 226 Q150 258 178 226" fill="none" stroke="#3d6aa8" strokeWidth="3" strokeLinejoin="round" />
          {/* ears */}
          <path d="M76 140 Q58 136 58 158 Q60 182 80 182 Z" fill="#f2bf9a" stroke="#a8704a" strokeWidth="3" strokeLinejoin="round" />
          <path d="M224 140 Q242 136 242 158 Q240 182 220 182 Z" fill="#f2bf9a" stroke="#a8704a" strokeWidth="3" strokeLinejoin="round" />
          <path d="M69 148 Q64 158 70 170" fill="none" stroke="#a8704a" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M231 148 Q236 158 230 170" fill="none" stroke="#a8704a" strokeWidth="2.2" strokeLinecap="round" />
          {/* head */}
          <ellipse cx="150" cy="140" rx="84" ry="98" fill="#f7d0ae" stroke="#a8704a" strokeWidth="3" />
          {/* hair */}
          <path d="M66 138 Q56 52 150 38 Q250 46 234 138 Q228 96 204 82 Q160 98 118 84 Q86 96 66 138 Z" fill="#2f1b14" stroke="#1d0f0a" strokeWidth="3" strokeLinejoin="round" />
          <path d="M96 70 Q130 52 176 58" fill="none" stroke="#6d4636" strokeWidth="5" strokeLinecap="round" opacity=".7" />
          {/* eyebrows */}
          <g fill="none" stroke="#2f1b14" strokeWidth="6" strokeLinecap="round">
            <path d="M96 112 Q114 100 134 108" />
            <path d="M166 108 Q186 100 204 112" />
          </g>
          {/* open eyes (these squash to blink) */}
          {[[116, 1], [184, -1]].map(([cx, s]) => (
            <g key={cx} className="t33-eye">
              <ellipse cx={cx} cy="138" rx="21" ry="15" fill="#fff" stroke="#2f1b14" strokeWidth="2.5" />
              <circle cx={cx} cy="138" r="9.5" fill="#7a4a2a" />
              <circle cx={cx} cy="138" r="5" fill="#1d0f0a" />
              <circle cx={cx + 3} cy="134" r="2.4" fill="#fff" />
              <path d={`M${cx - 21} 134 Q${cx} 118 ${cx + 21} 134`} fill="none" stroke="#1d0f0a" strokeWidth="4.5" strokeLinecap="round" />
              <path
                d={`M${cx - 20 * s} 133 L${cx - 28 * s} 128 M${cx - 15 * s} 128 L${cx - 20 * s} 120 M${cx - 6 * s} 124 L${cx - 8 * s} 115`}
                stroke="#1d0f0a" strokeWidth="2.6" strokeLinecap="round" fill="none"
              />
            </g>
          ))}
          {/* closed eyes (appear during each blink) */}
          <g className="t33-eye-closed" fill="none" stroke="#1d0f0a" strokeWidth="4.5" strokeLinecap="round" opacity="0">
            <path d="M95 138 Q116 148 137 138" />
            <path d="M163 138 Q184 148 205 138" />
            <path d="M100 142 L93 148 M110 146 L106 154 M122 146 L124 154" strokeWidth="2.6" />
            <path d="M200 142 L207 148 M190 146 L194 154 M178 146 L176 154" strokeWidth="2.6" />
          </g>
          {/* nose, cheeks, smile */}
          <path d="M150 146 Q144 170 138 176 Q148 182 160 176" fill="none" stroke="#a8704a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="100" cy="176" rx="15" ry="9" fill="#f08a8a" opacity=".35" />
          <ellipse cx="200" cy="176" rx="15" ry="9" fill="#f08a8a" opacity=".35" />
          <path d="M120 200 Q150 224 180 200" fill="#fff" stroke="#a1583a" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      </div>
      <button className="t33-btn ghost" onClick={() => setPlaying(!playing)}>
        {playing ? "Pause animation" : "Play animation"}
      </button>
    </>
  );
}

const SCENES = {
  blink: { data: blinkAnim, label: "A face blinking its eyes quickly" },
  fist: { data: fistAnim, label: "A hand clenching into a fist and opening again, with the forearm muscle bulging" },
  breath: { data: breathAnim, label: "Lungs filling with air as you breathe in. A zoom shows oxygen passing through a thin layer of flat cells into the blood." },
  touch: { data: touchAnim, label: "A person touches a warm mug, then a cold ice cube. A signal travels along a nerve from the fingertip to the brain." },
  skin: { data: skinAnim, label: "Fingers pinch and lift the skin on the back of a hand. A close-up shows connective tissue fibres holding the skin in place." },
};

const WARM = [
  { id: "blink", act: "Blink your eyes quickly.", q: "Which tissue helps you move?", ans: "mus",
    why: "Muscular tissue contracts and relaxes to move parts of the body, even small ones like your eyelids." },
  { id: "fist", act: "Clench and open your fist.", q: "Which tissue helps you move?", ans: "mus",
    why: "Muscles pull on bones to move your fingers and hand. Watch the forearm muscle bulge." },
  { id: "breath", act: "Take a deep breath.", q: "Which tissue allows oxygen to enter the blood?", ans: "epi",
    why: "A thin, flat epithelial layer lines the lungs and blood vessels, so gases pass through quickly." },
  { id: "touch", act: "Touch something warm or cold.", q: "Which tissue enables you to sense heat or cold?", ans: "ner",
    why: "Nervous tissue carries the message from your skin to your brain." },
  { id: "skin", act: "Pinch the skin on the back of your hand.", q: "Which tissue holds the body together so that the skin does not fall off?", ans: "con",
    why: "Connective tissue connects and supports other tissues." },
];

function WarmUp({ go, onComplete }) {
  const [i, setI] = useState(0);
  const [done, setDone] = useState({});
  const [bad, setBad] = useState(null);
  const w = WARM[i];
  const scene = SCENES[w.id];
  const solved = !!done[w.id];
  const count = Object.keys(done).length;

  useEffect(() => {
    if (count === WARM.length) onComplete?.();
  }, [count, onComplete]);

  const pick = (id) => {
    if (solved) return;
    if (id === w.ans) {
      setDone((d) => ({ ...d, [w.id]: true }));
      setBad(null);
    } else {
      setBad({ id, n: Date.now() });
    }
  };
  const step = (n) => {
    setI(n);
    setBad(null);
  };

  return (
    <div className="t33-card t33-warm-card">
      <div className="t33-dots" role="group" aria-label="Actions">
        {WARM.map((x, k) => (
          <button
            key={x.id}
            className={"t33-dotbtn" + (i === k ? " is-on" : "") + (done[x.id] ? " done" : "")}
            onClick={() => step(k)}
            aria-label={"Action " + (k + 1) + (done[x.id] ? " (done)" : "")}
            aria-current={i === k ? "step" : undefined}
          />
        ))}
      </div>

      {w.id === "blink"
  ? <BlinkFace key={w.id} />
  : <LottieScene key={w.id} data={scene.data} label={scene.label} />}

      <p className="t33-act-text"><b>Try it:</b> {w.act}</p>
      <p className="t33-prompt">{w.q}</p>
      <div className="t33-big-row">
        {TISSUES.map((t) => {
          const isBad = bad && bad.id === t.id;
          const isOk = solved && t.id === w.ans;
          return (
            <button
              key={t.id + (isBad ? bad.n : "")}
              className={"t33-big" + (isOk ? " ok" : "") + (isBad ? " bad" : "")}
              onClick={() => pick(t.id)}
              disabled={solved}
            >
              {t.name}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {bad && !solved && <p className="t33-msg bad">Not quite. Watch the animation again.</p>}
        {solved && <p className="t33-msg ok">{w.why}</p>}
      </div>
      {solved && i < WARM.length - 1 && (
        <button className="t33-btn" onClick={() => step(i + 1)}>Next action</button>
      )}
      {count === WARM.length && (
        <>
          <div className="t33-callout good">
            Every action needed a different tissue. Each animal tissue is adapted to do a specific job. Explore them:
          </div>
          <div className="t33-fn-grid">
            {[
              ["Epithelial", "Covers and lines", 1],
              ["Connective", "Connects and supports", 2],
              ["Muscular", "Moves the body", 5],
              ["Nervous", "Senses and controls", 6],
            ].map(([t, d, s]) => (
              <button key={t} className="t33-fn" onClick={() => go(s)}>
                <b>{t}</b>{d}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* SLIDE 2  Epithelial tissue (Table 3.2, Fig. 3.11)                */
/* ---------------------------------------------------------------- */

const EPI = [
  { id: "exchange", name: "Exchange", job: "Helps in rapid diffusion of liquids and gases.",
    structure: "Single layer of thin, flat cells.", where: "Lining of the blood vessels and lungs." },
  { id: "protect", name: "Protection", job: "Protects underlying tissues from mechanical injury, friction and entry of microbes.",
    structure: "Many layers of cells. The outer cells are flat and tightly packed.", where: "Skin, mouth and oesophagus." },
  { id: "secrete", name: "Secretion", job: "Production and secretion of mucus, enzymes, hormones, sweat and saliva.",
    structure: "Cells specialised for producing and releasing substances. May be cuboidal or columnar.", where: "Salivary glands, sweat glands and stomach lining." },
  { id: "sense", name: "Sensory functions", job: "Smell, taste, sound and balance.",
    structure: "Specialised receptor cells having hair-like cilia.", where: "Nostrils, taste buds and inner ear." },
  { id: "absorb", name: "Absorption", job: "Efficient uptake of nutrients, water, etc.",
    structure: "Single layer of tall, pillar-like cells, often with hair-like structures.", where: "Lining of the small intestine." },
];

/* Numbered figure: dots on the body, curved lines, round pictures on the right.
   Everything sits in a 100 x 100 box. fx / fy = where the organ is on the body image (0 to 1). */
const EPI_ORDER = ["sense", "protect", "exchange", "secrete", "absorb"];
const BODY = { l: 4, t: 2, w: 54, h: 96 };
const BODY_ASPECT = 0.56; // body image width / height
const CIRC = { x: 84, r: 8.5 };

const EPI_FIG = {
  sense:    { img: epiD, fx: 0.58, fy: 0.17, part: "Nose" },
  protect:  { img: epiB, fx: 0.78, fy: 0.36, part: "Skin" },
  exchange: { img: epiA, fx: 0.33, fy: 0.41, part: "Lungs" },
  secrete:  { img: epiC, fx: 0.65, fy: 0.54, part: "Stomach" },
  absorb:   { img: epiE, fx: 0.45, fy: 0.70, part: "Small intestine" },
};
const cyOf = (k) => 10 + 19 * k;

function EpiExplorer() {
  const [idx, setIdx] = useState(0);
  const [seen, setSeen] = useState({ sense: true });
  const [mode, setMode] = useState("body");
  const [tour, setTour] = useState(false);

  const id = EPI_ORDER[idx];
  const e = EPI.find((x) => x.id === id);
  const F = EPI_FIG[id];
  const count = Object.keys(seen).length;

  useEffect(() => {
    setSeen((s) => (s[id] ? s : { ...s, [id]: true }));
  }, [id]);

  useEffect(() => {
    if (!tour) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % EPI_ORDER.length), 4500);
    return () => clearInterval(t);
  }, [tour]);

  const pick = (k) => { setTour(false); setIdx(k); };

  /* zoomed crop of the body image around the organ */
  const Z = 3;
  const H = Z / BODY_ASPECT;
  const px = ((F.fx * Z - 0.5) / (Z - 1)) * 100;
  const py = ((F.fy * H - 0.5) / (H - 1)) * 100;

  return (
    <div className="t33-card">
      <h3>Epithelial tissue around the body</h3>
      <p className="t33-note">Tap a numbered dot or a round picture to explore.</p>

      <div className="t33-fig">
        <img
          className="t33-fig-body" src={bodyImg} alt="Human body showing nose, lungs, stomach and intestine"
          style={{ left: BODY.l + "%", top: BODY.t + "%", width: BODY.w + "%", height: BODY.h + "%" }}
        />
        <div className="t33-fig-bar" />

        <svg className="t33-fig-lines" viewBox="0 0 100 100" aria-hidden="true">
          {EPI_ORDER.map((k, i) => {
            const f = EPI_FIG[k];
            const dx = BODY.l + f.fx * BODY.w;
            const dy = BODY.t + f.fy * BODY.h;
            const ex = CIRC.x - CIRC.r;
            const ey = cyOf(i);
            return (
              <path
                key={k}
                d={`M${dx} ${dy} C${dx + 25} ${dy}, ${ex - 15} ${ey}, ${ex} ${ey}`}
                className={"t33-line" + (i === idx ? " is-sel" : "")}
              />
            );
          })}
        </svg>

        {EPI_ORDER.map((k, i) => {
          const f = EPI_FIG[k];
          return (
            <button
              key={k + "-dot"}
              className={"t33-dot" + (i === idx ? " is-sel" : "") + (seen[k] ? " seen" : "")}
              style={{ left: BODY.l + f.fx * BODY.w + "%", top: BODY.t + f.fy * BODY.h + "%" }}
              onClick={() => pick(i)}
              aria-label={"Point " + (i + 1) + ": " + f.part}
              aria-pressed={i === idx}
            >
              {i + 1}
            </button>
          );
        })}

        {EPI_ORDER.map((k, i) => (
          <button
            key={k + "-pic"}
            className={"t33-circ" + (i === idx ? " is-sel" : "") + (seen[k] ? " seen" : "")}
            style={{
              left: CIRC.x - CIRC.r + "%",
              top: cyOf(i) - CIRC.r + "%",
              width: CIRC.r * 2 + "%",
              height: CIRC.r * 2 + "%",
            }}
            onClick={() => pick(i)}
            aria-label={"Tissue " + (i + 1)}
            aria-pressed={i === idx}
          >
            <img src={EPI_FIG[k].img} alt="" />
          </button>
        ))}
      </div>

      <div className="t33-tourbar">
        <button className="t33-btn ghost" onClick={() => setTour((t) => !t)}>
          {tour ? "Stop tour" : "Play tour"}
        </button>
        <span className="t33-note" style={{ margin: 0 }}>{count} of {EPI_ORDER.length} tissues explored</span>
      </div>

      <div className="t33-epi-card" aria-live="polite">
        <div
          className="t33-epi-pic"
          style={mode === "body"
            ? { backgroundImage: `url(${bodyImg})`, backgroundSize: Z * 100 + "% auto", backgroundPosition: px + "% " + py + "%" }
            : undefined}
          role="img"
          aria-label={mode === "body" ? F.part : "Cells of " + e.name + " tissue"}
        >
          {mode === "cells" && <img src={F.img} alt="" />}
        </div>
        <div className="t33-epi-text">
          <h4>{idx + 1}. {e.name}</h4>
          <p className="t33-note" style={{ margin: "0 0 6px" }}>Found in: {e.where}</p>
          <p style={{ margin: "0 0 6px" }}><b>Job:</b> {e.job}</p>
          <ul className="t33-epi-list">
            <li><b>Structure:</b> {e.structure}</li>
            <li><b>Body part:</b> {F.part}</li>
          </ul>
          <div className="t33-btns" style={{ margin: "8px 0 0" }}>
            <button className={"t33-btn" + (mode === "body" ? "" : " ghost")} onClick={() => setMode("body")}>Body part</button>
            <button className={"t33-btn" + (mode === "cells" ? "" : " ghost")} onClick={() => setMode("cells")}>Zoom in to cells</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* SLIDE 3  Connective tissue: matrix, blood (Fig. 3.12a)           */
/* ---------------------------------------------------------------- */

const MATRIX = [
  { id: "blood", name: "Blood", text: "Blood is a fluid. Its matrix is watery, so the cells float in it.", feel: "It flows. The matrix is watery." },
  { id: "cart", name: "Cartilage", text: "Cartilage has a soft, jelly-like matrix. It provides flexibility and cushioning.", feel: "It gives, then springs back. The matrix is soft and jelly-like." },
  { id: "bone", name: "Bone", text: "Bone is hard. Its matrix is rigid and contains calcium and phosphorus compounds.", feel: "It does not budge. The matrix is hard, solid and rigid." },
];

const MATRIX_ANIM = { blood: matrixBlood, cart: matrixCart, bone: matrixBone };

function MatrixExplorer() {
  const [id, setId] = useState("blood");
  const [pressed, setPressed] = useState(false);
  const ref = useRef(null);
  const m = MATRIX.find((x) => x.id === id);

  const press = () => {
    setPressed(true);
    ref.current?.goToAndPlay(0, true);
  };

  return (
    <div className="t33-card">
      <h3>Same family, different matrix</h3>
      <p className="t33-note">The substance around connective tissue cells is the matrix. Pick a tissue, then press its matrix.</p>
      <div className="t33-tabs">
        {MATRIX.map((x) => (
          <button
            key={x.id}
            className={"t33-tab" + (id === x.id ? " is-on" : "")}
            onClick={() => { setId(x.id); setPressed(false); }}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div className="t33-split">
        <div className="t33-stage t33-matrix" role="img" aria-label={"Animation of pressing " + m.name}>
          <Lottie key={id} lottieRef={ref} animationData={MATRIX_ANIM[id]} loop={false} autoplay={false} />
        </div>
        <div className="t33-info">
          <h4>{m.name}</h4>
          <p>{m.text}</p>
          <button className="t33-btn" onClick={press}>Press the matrix</button>
          <div aria-live="polite">{pressed && <p className="t33-msg ok">{m.feel}</p>}</div>
        </div>
      </div>
    </div>
  );
}

const BLOOD = {
  plasma: { name: "Plasma", text: "The watery fluid part of blood and its matrix. Plasma makes up 55% of the total volume." },
  formed: { name: "Formed elements", text: "The cells and platelets that float in the plasma. They make up 45% of the total volume." },
  rbc: { name: "Red blood cells (RBCs)", text: "The red colour of blood is due to haemoglobin, an iron-rich protein in the RBCs. RBCs live for about 4 months and are replaced regularly." },
  wbc: { name: "White blood cells (WBCs)", text: "WBCs collect at infected areas, causing pus formation and inflammation (redness and swelling)." },
  plt: { name: "Platelets", text: "Platelets help in blood clotting at the site of an injury." },
};
const BLOOD_CHIPS = [
  { id: "plasma", name: "Plasma" },
  { id: "formed", name: "Formed elements" },
  { id: "rbc", name: "RBCs" },
  { id: "wbc", name: "WBCs" },
  { id: "plt", name: "Platelets" },
];

function BloodSvg({ sel, onSel }) {
  return (
    <svg viewBox="0 0 330 220" className="t33-svg" role="img" aria-label="Blood in a test tube: plasma and formed elements">
      <defs>
        <clipPath id="t33-tube"><rect x="128" y="10" width="50" height="190" rx="25" /></clipPath>
      </defs>
      <g clipPath="url(#t33-tube)">
        <Hit id="plasma" sel={sel} onSel={onSel} label="Plasma">
          <rect x="128" y="10" width="50" height="104" fill="#f7c6c6" />
        </Hit>
        <Hit id="formed" sel={sel} onSel={onSel} label="Formed elements">
          <rect x="128" y="114" width="50" height="86" fill="#c62828" />
        </Hit>
      </g>
      <rect x="128" y="10" width="50" height="190" rx="25" fill="none" stroke="#546e7a" strokeWidth="2.5" style={{ pointerEvents: "none" }} />
      <path d="M120 10 H114 V113 H120" fill="none" stroke="#546e7a" strokeWidth="1.5" />
      <path d="M120 117 H114 V200 H120" fill="none" stroke="#546e7a" strokeWidth="1.5" />
      <g fontSize="11" fontWeight="700" fill={LABEL} textAnchor="end">
        <text x="108" y="52">Plasma</text>
        <text x="108" y="66" fontWeight="400">(55% of total</text>
        <text x="108" y="80" fontWeight="400">volume)</text>
        <text x="108" y="144">Formed elements</text>
        <text x="108" y="158" fontWeight="400">(45% of total</text>
        <text x="108" y="172" fontWeight="400">volume)</text>
      </g>

      <Hit id="wbc" sel={sel} onSel={onSel} label="White blood cell">
        <circle className="t33-pad" cx="245" cy="40" r="26" fill="transparent" />
        <circle cx="245" cy="40" r="20" fill="#b39ddb" stroke="#5e35b1" strokeWidth="1.5" />
        <circle className="t33-pad" cx="238" cy="36" r="6" fill="#5e35b1" />
        <circle className="t33-pad" cx="251" cy="36" r="6" fill="#5e35b1" />
        <circle className="t33-pad" cx="245" cy="48" r="6" fill="#5e35b1" />
      </Hit>
      <Hit id="plt" sel={sel} onSel={onSel} label="Platelets">
        <circle className="t33-pad" cx="245" cy="102" r="26" fill="transparent" />
        {[[-12, -8], [0, -14], [12, -6], [-6, 4], [8, 10], [-14, 10]].map(([dx, dy], k) => (
          <circle key={k} cx={245 + dx} cy={102 + dy} r="5" fill="#90caf9" stroke="#1e88e5" strokeWidth="1.2" />
        ))}
      </Hit>
      <Hit id="rbc" sel={sel} onSel={onSel} label="Red blood cells">
        <circle className="t33-pad" cx="245" cy="165" r="30" fill="transparent" />
        <ellipse cx="236" cy="158" rx="20" ry="12" fill="#e53935" stroke="#b71c1c" strokeWidth="1.2" />
        <ellipse className="t33-pad" cx="236" cy="158" rx="8" ry="5" fill="#ef9a9a" />
        <ellipse cx="254" cy="174" rx="20" ry="12" fill="#e53935" stroke="#b71c1c" strokeWidth="1.2" />
        <ellipse className="t33-pad" cx="254" cy="174" rx="8" ry="5" fill="#ef9a9a" />
      </Hit>
      <g fontSize="11" fontWeight="700" fill={LABEL} textAnchor="middle">
        <text x="245" y="72">WBC</text>
        <text x="245" y="130">Platelets</text>
        <text x="245" y="205">RBCs</text>
      </g>
    </svg>
  );
}

function BloodExplorer() {
  const [sel, setSel] = useState("rbc");
  const b = BLOOD[sel];
  return (
    <div className="t33-card">
      <h3>What is blood made of?</h3>
      <p className="t33-note">Tap the tube or a blood cell to find out what it does.</p>
      <div className="t33-split">
        <BloodSvg sel={sel} onSel={setSel} />
        <div className="t33-info" aria-live="polite">
          <h4>{b.name}</h4>
          <p>{b.text}</p>
          <Chips items={BLOOD_CHIPS} sel={sel} onSel={setSel} />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* SLIDE 4  Blood activity (Act 3.2)                                */
/* ---------------------------------------------------------------- */

const EXPER = [
  { id: "cut", exp: "You get a small cut on your skin", obs: "Red blood oozes out from the cut. A clot is formed after some time.",
    q: "What causes blood to clot?", ans: "plt",
    why: "Platelets help in blood clotting at the site of the injury. The red colour is due to haemoglobin in the RBCs." },
  { id: "inf", exp: "You get a skin infection", obs: "The area turns red and perhaps slightly swollen. You may have a fever.",
    q: "Which blood cells collect at the infected area?", ans: "wbc",
    why: "WBCs collect at infected areas, causing pus formation and inflammation (redness and swelling)." },
  { id: "run", exp: "You exercise or run", obs: "You breathe faster. Your face may turn red.",
    q: "Which blood cells give blood its red colour?", ans: "rbc",
    why: "Haemoglobin in the RBCs makes blood red. Muscles need more oxygen during exercise, so breathing becomes faster and blood flow increases, and your face looks red." },
];
const EXP_CHIPS = [
  { id: "plt", name: "Platelets" },
  { id: "wbc", name: "White blood cells" },
  { id: "rbc", name: "Red blood cells" },
];

function BloodActivity() {
  const [i, setI] = useState(0);
  const [done, setDone] = useState({});
  const [bad, setBad] = useState(null);
  const e = EXPER[i];
  const solved = !!done[e.id];

  const pick = (id) => {
    if (solved) return;
    if (id === e.ans) { setDone((d) => ({ ...d, [e.id]: true })); setBad(null); }
    else setBad({ id, n: Date.now() });
  };

  return (
    <div className="t33-card">
      <div className="t33-act-head">
        <span className="t33-badge">Activity 3.2</span>
        <h3>Let us understand further</h3>
      </div>
      <p className="t33-note">Everyday experiences are linked to blood and its components. Pick an experience.</p>
      <div className="t33-tabs">
        {EXPER.map((x, k) => (
          <button
            key={x.id}
            className={"t33-tab" + (i === k ? " is-on" : "") + (done[x.id] ? " done" : "")}
            onClick={() => { setI(k); setBad(null); }}
          >
            {done[x.id] ? "✓ " : ""}{x.exp}
          </button>
        ))}
      </div>
      <div className="t33-callout"><b>Observation.</b> {e.obs}</div>
      <p className="t33-prompt">{e.q}</p>
      <div className="t33-chips">
        {EXP_CHIPS.map((c) => {
          const isBad = bad && bad.id === c.id;
          const isOk = solved && c.id === e.ans;
          return (
            <button
              key={c.id + (isBad ? bad.n : "")}
              className={"t33-chip" + (isOk ? " ok" : "") + (isBad ? " bad" : "")}
              onClick={() => pick(c.id)}
              disabled={solved}
            >
              {c.name}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {bad && !solved && <p className="t33-msg bad">Not quite. Think again about what each blood part does.</p>}
        {solved && <p className="t33-msg ok">{e.why}</p>}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* SLIDE 5  Bone, cartilage, tendon, ligament (Act 3.3, Fig. 3.12)  */
/* ---------------------------------------------------------------- */

const ACT33 = [
  { id: "elbow", action: "Touch your elbow gently.", exp: "A hard and rigid structure.", fn: "Gives strength, support and protection.", ans: "bone" },
  { id: "ear", action: "Press and fold your ear, or gently press your nose and release.", exp: "A soft and flexible structure that retains its shape again.",
    fn: "Provides flexibility and cushions the ends of bones for shock absorption.", ans: "cart" },
  { id: "fingers", action: "Touch your forearm muscles and wiggle your fingers.", exp: "You feel movement in the forearm even though the fingers are far away.",
    fn: "Connects muscle to bone and, thus, brings fingers into movement.", ans: "tendon" },
  { id: "leg", action: "Sit on a chair and move your leg upwards till the knee allows.", exp: "The joint does not go beyond a limit.",
    fn: "Connects bone to bone and provides stability, limits movement and helps prevent dislocation.", ans: "lig" },
];
const CON = [
  { id: "bone", name: "Bone", text: "A rigid matrix containing calcium and phosphorus compounds gives bone its strength and rigidity. It supports and protects the body." },
  { id: "cart", name: "Cartilage", text: "A soft, jelly-like matrix gives flexibility and cushioning. Cartilage covers the ends of bones and absorbs shock." },
  { id: "tendon", name: "Tendon", text: "Connects muscle to bone. When the muscle pulls, the tendon passes the pull on to the bone." },
  { id: "lig", name: "Ligament", text: "Connects bone to bone. It adds stability, limits movement and helps prevent dislocation." },
];
const PARTS = [
  ...CON,
  { id: "muscle", name: "Muscle", text: "Muscle is muscular tissue, not connective tissue. It contracts and pulls on the tendon, which pulls the bone and moves the joint." },
];

/* ----- small animated scenes for Activity 3.3 ----- */

const SKIN = "#f7d0ae";
const SHADE = "#e3a97e";
const LINE = "#a8704a";
const NAIL = "#fde9dc";

/* tapered limb: [x1, y1, x2, y2, width at start, width at end]; outlines first, then fills, so joints have no seam */
function limbShape(l, k, props) {
  const [x1, y1, x2, y2, w1, w2] = l;
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  const p = [
    [x1 + (nx * w1) / 2, y1 + (ny * w1) / 2],
    [x2 + (nx * w2) / 2, y2 + (ny * w2) / 2],
    [x2 - (nx * w2) / 2, y2 - (ny * w2) / 2],
    [x1 - (nx * w1) / 2, y1 - (ny * w1) / 2],
  ];
  const poly = "M" + p.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" L") + " Z";
  return (
    <g key={k}>
      <path d={poly} {...props} />
      <circle cx={x1} cy={y1} r={w1 / 2} {...props} />
      <circle cx={x2} cy={y2} r={w2 / 2} {...props} />
    </g>
  );
}

function Limbs({ list, fill = SKIN, line = LINE }) {
  return (
    <>
      {list.map((l, i) => limbShape(l, "o" + i, { fill: line, stroke: line, strokeWidth: 3.5, strokeLinejoin: "round" }))}
      {list.map((l, i) => limbShape(l, "f" + i, { fill }))}
    </>
  );
}

/* one finger drawn along +x from its base: rounded body, two joint creases, nail at the tip */
function Fing({ len, w = 9 }) {
  const j1 = len * 0.4, j2 = len * 0.7, h = w / 2;
  return (
    <g>
      <rect x="-2" y={-h} width={len + 2} height={w} rx={h} fill={SKIN} stroke={LINE} strokeWidth="1.6" />
      <path d={`M${j1} ${-h + 2} Q${j1 + 1.5} 0 ${j1} ${h - 2}`} fill="none" stroke={SHADE} strokeWidth="1.3" strokeLinecap="round" />
      <path d={`M${j2} ${-h + 2} Q${j2 + 1.5} 0 ${j2} ${h - 2}`} fill="none" stroke={SHADE} strokeWidth="1.3" strokeLinecap="round" />
      <rect x={len - 8} y={-h + 1.8} width="6" height={w - 3.6} rx="2.4" fill={NAIL} stroke={SHADE} strokeWidth="0.9" />
    </g>
  );
}

/* pointing hand, drawn pointing RIGHT with the fingertip at (0,0), wrist and forearm to the left */
function PointHand() {
  return (
    <g>
      <Limbs list={[[-84, 9, -150, 12, 25, 29]]} />
      <rect x="-104" y="-4" width="14" height="26" rx="4" fill="#5b8fd1" stroke="#3d6aa8" strokeWidth="1.5" />
      <g transform="translate(-42 -1)"><Fing len={42} w={10.5} /></g>
      <rect x="-86" y="-9" width="50" height="34" rx="15" fill={SKIN} stroke={LINE} strokeWidth="1.8" />
      {[4, 12, 20].map((y, i) => (
        <g key={y}>
          <rect x={-46 - i * 1.5} y={y - 1} width={22 - i * 2} height="9" rx="4.5" fill={SKIN} stroke={LINE} strokeWidth="1.5" />
        </g>
      ))}
      <path d="M-70 4 Q-58 -1 -46 3" fill="none" stroke={SHADE} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M-76 20 Q-58 12 -40 15 Q-37 22 -46 25 Q-62 30 -76 26 Z" fill={SKIN} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
    </g>
  );
}

/* thumb and index finger pinching, drawn pointing RIGHT, fingertips near x = 0 */
function PinchHand() {
  return (
    <g>
      <Limbs list={[[-84, 4, -150, 8, 27, 30]]} />
      <rect x="-104" y="-8" width="14" height="28" rx="4" fill="#5b8fd1" stroke="#3d6aa8" strokeWidth="1.5" />
      <g className="t33-a t33-a-ptop"><g transform="translate(-40 -22) rotate(14)"><Fing len={42} w={10} /></g></g>
      <g className="t33-a t33-a-pbot"><g transform="translate(-36 24) rotate(-18)"><Fing len={36} w={12.5} /></g></g>
      <rect x="-90" y="-20" width="54" height="46" rx="18" fill={SKIN} stroke={LINE} strokeWidth="1.8" />
      {[-8, 2, 12].map((y) => (
        <rect key={y} x="-52" y={y} width="20" height="9" rx="4.5" fill={SKIN} stroke={LINE} strokeWidth="1.4" />
      ))}
    </g>
  );
}

function Hint({ x = 120, y = 133, text }) {
  const w = text.length * 6.3 + 18;
  return (
    <g className="t33-a t33-a-fade">
      <rect x={x - w / 2} y={y - 13} width={w} height="19" rx="9.5" fill="#fff" fillOpacity="0.92" stroke="#cbd5e1" strokeWidth="1" />
      <text x={x} y={y} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={LABEL}>{text}</text>
    </g>
  );
}

function ActScene({ kind }) {
  let body = null;
  let label = "";

  if (kind === "elbow") {
    label = "A finger taps the elbow. It feels hard and rigid.";
    body = (
      <>
        <path d="M-6 -6 H34 Q50 0 50 20 V146 H-6Z" fill="#5b8fd1" stroke="#3d6aa8" strokeWidth="1.6" />
        <Limbs list={[[40, 26, 92, 100, 31, 22], [92, 100, 168, 60, 22, 17]]} />
        <Limbs list={[[40, 24, 56, 46, 38, 34]]} fill="#5b8fd1" line="#3d6aa8" />
        <circle cx="92" cy="100" r="9" fill="#f2c39c" />
        <g transform="translate(172 56) rotate(-38)">
          <rect x="-4" y="-13" width="36" height="28" rx="11" fill={SKIN} stroke={LINE} strokeWidth="1.8" />
          {[-6, 1, 8].map((y) => <path key={y} d={`M12 ${y} H30`} stroke={SHADE} strokeWidth="1.4" strokeLinecap="round" />)}
          <rect x="-2" y="-18" width="22" height="9" rx="4.5" fill={SKIN} stroke={LINE} strokeWidth="1.5" />
        </g>
        <g transform="translate(92 100)">
          <circle className="t33-a t33-a-ring" r="16" fill="none" stroke="#f5b82e" strokeWidth="3.5" />
        </g>
        <g className="t33-a t33-a-tap">
          <g transform="translate(152 112) scale(-1 1)"><PointHand /></g>
        </g>
        <Hint x={150} y={18} text="Hard and rigid: bone" />
      </>
    );
  } else if (kind === "ear") {
    label = "A finger and thumb press the ear. It folds, then springs back.";
    body = (
      <>
        <path d="M30 140 Q40 120 86 118 L120 118 Q166 120 178 140Z" fill="#5b8fd1" stroke="#3d6aa8" strokeWidth="1.6" />
        <rect x="88" y="104" width="32" height="20" rx="8" fill={SKIN} stroke={LINE} strokeWidth="1.8" />
        <ellipse cx="102" cy="68" rx="48" ry="52" fill={SKIN} stroke={LINE} strokeWidth="2" />
        <path d="M54 62 Q52 14 104 14 Q156 16 150 64 Q148 40 128 34 Q96 28 70 40 Q58 46 54 62Z" fill="#3e2723" />
        <g transform="translate(148 66)">
          <g className="t33-a t33-a-ear">
            <path d="M0 -16 Q20 -18 19 2 Q18 20 2 22 Q-2 10 0 -16Z" fill="#f2bf9a" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M3 -8 Q13 -8 12 3 Q10 12 3 13" fill="none" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </g>
        <ellipse cx="78" cy="62" rx="3.2" ry="4" fill="#333" />
        <path d="M70 53 Q78 49 86 53" fill="none" stroke="#3e2723" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M54 72 Q46 82 54 88 Q58 89 62 87" fill="#f2bf9a" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M66 96 Q74 101 84 97" fill="none" stroke="#a1583a" strokeWidth="2" strokeLinecap="round" />
        <g className="t33-a t33-a-push">
          <g transform="translate(208 66) scale(-1 1)"><PinchHand /></g>
        </g>
        <Hint x={120} text="Soft and flexible: cartilage" />
      </>
    );
  } else if (kind === "fingers") {
    label = "A finger rests on the forearm muscle while the fingers wiggle. The muscle moves.";
    const fing = [[72, 46], [81, 50], [90, 45], [99, 36]];
    body = (
      <>
        <Limbs list={[[14, 86, 130, 86, 46, 30]]} />
        <g transform="translate(72 70)">
          <ellipse className="t33-a t33-a-bulge" rx="34" ry="6" fill="#e0917a" opacity="0.8" />
        </g>
        {fing.map(([y, len], j) => (
          <g key={j} transform={`translate(172 ${y + 14})`}>
            <g className="t33-a t33-a-wiggle" style={{ animationDelay: j * 0.07 + "s" }}>
              <Fing len={len} w={9} />
            </g>
          </g>
        ))}
        <g transform="translate(150 70) rotate(-28)"><Fing len={34} w={11} /></g>
        <rect x="124" y="68" width="52" height="46" rx="16" fill={SKIN} stroke={LINE} strokeWidth="1.8" />
        {[0, 1, 2, 3].map((j) => <circle key={j} cx="170" cy={78 + j * 9} r="1.6" fill={SHADE} />)}
        <path className="t33-a t33-a-dash" d="M96 90 H166" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" />
        <g className="t33-a t33-a-press">
          <g transform="translate(72 40) rotate(90)"><PointHand /></g>
        </g>
        <Hint x={120} text="The tendon pulls the fingers" />
      </>
    );
  } else {
    label = "A seated leg is raised until the knee stops it.";
    body = (
      <>
       
        <Limbs list={[[54, 40, 54, 31, 10, 10]]} />
        <Limbs list={[[50, 84, 52, 46, 32, 36]]} fill="#e8884f" line="#b9602d" />
        <path d="M44 52 Q52 46 62 52" fill="none" stroke="#b9602d" strokeWidth="1.4" strokeLinecap="round" />
        <Limbs list={[[48, 86, 134, 85, 30, 21]]} />
        <path d="M42 71 Q72 66 104 74 L102 96 Q72 100 42 98 Q36 85 42 71Z" fill="#5b8fd1" stroke="#3d6aa8" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M102 74 L100 96" stroke="#3d6aa8" strokeWidth="1.2" />
        <circle cx="55" cy="21" r="12.5" fill={SKIN} stroke={LINE} strokeWidth="1.8" />
        <path d="M42 22 Q40 6 55 6 Q70 6 68 20 Q64 12 56 12 Q48 12 42 22Z" fill="#3e2723" />
        <circle cx="61" cy="22" r="1.7" fill="#333" />
        <path d="M67 24 Q70 26 67 28" fill="none" stroke={LINE} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M59 28 Q63 30 66 28" fill="none" stroke="#a1583a" strokeWidth="1.3" strokeLinecap="round" />
        <Limbs list={[[56, 46, 66, 66, 13, 11]]} fill="#e8884f" line="#b9602d" />
        <Limbs list={[[66, 66, 88, 80, 10, 9]]} />
        <circle cx="90" cy="81" r="6" fill={SKIN} stroke={LINE} strokeWidth="1.5" />
        <path d="M134 126 A44 44 0 0 0 178 90" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 4" />
        <line className="t33-a t33-a-glow" x1="188" y1="76" x2="184" y2="106" stroke="#c0392b" strokeWidth="3.5" strokeLinecap="round" />
        <g transform="translate(134 84)">
          <g className="t33-a t33-a-knee">
            <Limbs list={[[0, 0, 0, 36, 21, 15]]} />
            <path d="M-7 33 H8 Q22 34 25 43 V48 H-7Z" fill="#fff" stroke="#546e7a" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M-7 43 H25" stroke="#e53935" strokeWidth="2.4" />
          </g>
        </g>
        <circle cx="134" cy="84" r="10.5" fill={SKIN} stroke={LINE} strokeWidth="1.6" />
        <ellipse className="t33-a t33-a-glow" cx="134" cy="84" rx="16" ry="13" fill="none" stroke="#d9b36a" strokeWidth="4" />
        <Hint x={150} y={56} text="Ligament stops it" />
      </>
    );
  }

   return (
    <svg
      viewBox={kind === "leg" ? "70 40 160 96" : "0 0 240 140"}
      className="t33-svg"
      role="img"
      aria-label={label}
    >
      {body}
    </svg>
  );
}
const JOINT_PINS = [
  { id: "muscle", name: "Muscle",    x: 44, y: 19 },
  { id: "tendon", name: "Tendon",    x: 46, y: 34 },
  { id: "cart",   name: "Cartilage", x: 51, y: 53 },
  { id: "lig",    name: "Ligament",  x: 58, y: 53 },
  { id: "bone",   name: "Bone",      x: 53, y: 75 },
];

function JointLab() {
  const [a, setA] = useState(0);
  const [shown, setShown] = useState({});
  const [done, setDone] = useState({});
  const [bad, setBad] = useState(null);
  const [replay, setReplay] = useState(0);
  const [part, setPart] = useState("bone");
  const act = ACT33[a];
  const solved = !!done[act.id];
  const info = PARTS.find((c) => c.id === part);

  const pick = (id) => {
    if (solved) return;
    if (id === act.ans) {
      setDone((d) => ({ ...d, [act.id]: true }));
      setPart(id);
      setBad(null);
    } else {
      setBad({ id, n: Date.now() });
    }
  };

  return (
    <>
      <div className="t33-card">
        <div className="t33-act-head">
          <span className="t33-badge">Activity 3.3</span>
          <h3>Let us perform</h3>
        </div>
        <p className="t33-note">Do the action. Then find out what you should feel and which tissue is responsible.</p>
        <div className="t33-tabs">
          {ACT33.map((x, k) => (
            <button
              key={x.id}
              className={"t33-tab" + (a === k ? " is-on" : "") + (done[x.id] ? " done" : "")}
              onClick={() => { setA(k); setBad(null); }}
            >
              {done[x.id] ? "✓ " : ""}Action {k + 1}
            </button>
          ))}
        </div>
        <p className="t33-act-text"><b>{act.action}</b></p>
        <ActScene key={act.id + "-" + replay} kind={act.id} />
        <button className="t33-btn ghost" onClick={() => setReplay((r) => r + 1)}>Watch again</button>
        {!shown[act.id] ? (
          <button className="t33-btn" onClick={() => setShown((s) => ({ ...s, [act.id]: true }))}>I tried it</button>
        ) : (
          <>
            <div className="t33-callout"><b>You feel:</b> {act.exp}</div>
            <p className="t33-prompt">Which connective tissue is this?</p>
            <div className="t33-chips">
              {CON.map((c) => {
                const isBad = bad && bad.id === c.id;
                const isOk = solved && c.id === act.ans;
                return (
                  <button
                    key={c.id + (isBad ? bad.n : "")}
                    className={"t33-chip" + (isOk ? " ok" : "") + (isBad ? " bad" : "")}
                    onClick={() => pick(c.id)}
                    disabled={solved}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">
              {bad && !solved && <p className="t33-msg bad">Not quite. Re-read what you feel.</p>}
              {solved && <p className="t33-msg ok"><b>Function:</b> {act.fn}</p>}
            </div>
          </>
        )}
      </div>

      <div className="t33-card">
        <h3>Find them in a joint</h3>
        <p className="t33-note">Tap a part of the joint to see what it is.</p>
        <div className="t33-split t33-split-joint">
          <div className="t33-joint-wrap">
            <div className="t33-joint-stage">
              <img
                src={JointImg}
                alt="A joint showing bone, cartilage, tendon, ligament and muscle"
                draggable="false"
              />
              {JOINT_PINS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={"t33-jpin" + (part === p.id ? " is-sel" : "")}
                  style={{ left: p.x + "%", top: p.y + "%" }}
                  onClick={() => setPart(p.id)}
                  aria-label={p.name}
                  aria-pressed={part === p.id}
                />
              ))}
            </div>
          </div>
          <div className="t33-info" aria-live="polite">
  <h4>{info.name}</h4>
  <p>{info.text}</p>
</div>

        </div>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- */
/* SLIDE 6  Muscular tissue (Fig. 3.13)                             */
/* ---------------------------------------------------------------- */

const MOVES = [
  { id: "gut", text: "Movement of food in the intestine", ans: "invol", note: "Smooth muscles in the stomach and intestines make slow, continuous movements like digestion." },
  { id: "write", text: "Writing", ans: "vol", note: "Skeletal muscles attached to the skeleton work under your conscious control." },
  { id: "heart", text: "Beating of the heart", ans: "invol", note: "Cardiac muscles work tirelessly and rhythmically throughout life." },
  { id: "run", text: "Running", ans: "vol", note: "Skeletal muscles move the bones of your legs when you decide to run." },
  { id: "lift", text: "Lifting objects", ans: "vol", note: "You choose to lift, so skeletal muscles do the work." },
];

function SortGame() {
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState(false);
  const [bad, setBad] = useState(null);
  const [score, setScore] = useState(0);
  const [firstTry, setFirstTry] = useState(true);
  const finished = i >= MOVES.length;
  const m = MOVES[Math.min(i, MOVES.length - 1)];

  const pick = (v) => {
    if (solved) return;
    if (v === m.ans) {
      setSolved(true);
      setBad(null);
      if (firstTry) setScore((s) => s + 1);
    } else {
      setBad({ v, n: Date.now() });
      setFirstTry(false);
    }
  };
  const next = () => { setI((n) => n + 1); setSolved(false); setBad(null); setFirstTry(true); };
  const reset = () => { setI(0); setSolved(false); setBad(null); setScore(0); setFirstTry(true); };

  return (
    <div className="t33-card">
      <h3>Voluntary or involuntary?</h3>
      <p className="t33-note">Voluntary movements are under our conscious control. Involuntary movements happen without it.</p>
      {finished ? (
        <>
          <p className="t33-msg ok">All sorted! You got {score} of {MOVES.length} right on the first try.</p>
          <button className="t33-btn ghost" onClick={reset}>Play again</button>
        </>
      ) : (
        <>
          <p className="t33-prompt">{i + 1} of {MOVES.length}: {m.text}</p>
          <div className="t33-big-row">
            {[["vol", "Voluntary"], ["invol", "Involuntary"]].map(([v, name]) => {
              const isBad = bad && bad.v === v;
              const isOk = solved && v === m.ans;
              return (
                <button
                  key={v + (isBad ? bad.n : "")}
                  className={"t33-big" + (isOk ? " ok" : "") + (isBad ? " bad" : "")}
                  onClick={() => pick(v)}
                  disabled={solved}
                >
                  {name}
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {bad && !solved && <p className="t33-msg bad">Not quite. Can you decide to do it?</p>}
            {solved && <p className="t33-msg ok">{m.note}</p>}
          </div>
          {solved && <button className="t33-btn" onClick={next}>{i === MOVES.length - 1 ? "Finish" : "Next"}</button>}
        </>
      )}
    </div>
  );
}

const MUSCLES = [
  { id: "skel", name: "Skeletal", cell: skelCell, organ: skelOrgan, organName: "Arm",
    control: "Voluntary", shape: "Long, cylindrical and unbranched fibres", nuclei: "Many (multinucleate)",
    stri: "Yes. Light and dark bands", where: "Attached to the skeleton",
    note: "Made of bundles of long cylindrical cells called muscle fibres. They move the bones when you decide to." },
  { id: "smooth", name: "Smooth", cell: smoothCell, organ: smoothOrgan, organName: "Stomach and intestines",
    control: "Involuntary", shape: "Spindle-shaped", nuclei: "One",
    stri: "No", where: "Stomach and intestines",
    note: "Helps in slow, continuous movements like digestion." },
  { id: "card", name: "Cardiac", cell: cardCell, organ: cardOrgan, organName: "Heart",
    control: "Involuntary", shape: "Cylindrical and branched", nuclei: "One",
    stri: "Faint", where: "Only in the heart",
    note: "Works tirelessly and rhythmically, so the heart beats throughout life without fatigue." },
];

function MuscleExplorer() {
  const [id, setId] = useState("skel");
  const [seen, setSeen] = useState({ skel: true });
  const m = MUSCLES.find((x) => x.id === id);
  const count = Object.keys(seen).length;

  const pick = (k) => {
    setId(k);
    setSeen((s) => (s[k] ? s : { ...s, [k]: true }));
  };

  return (
    <div className="t33-card">
      <h3>Different types of muscles</h3>
      <p className="t33-note">Tap a muscle to compare its cells and where it is found.</p>

      <div className="t33-mfig">
        {MUSCLES.map((x) => (
          <button
            key={x.id}
            type="button"
            className={"t33-mrow" + (id === x.id ? " is-sel" : "") + (seen[x.id] ? " seen" : "")}
            onClick={() => pick(x.id)}
            aria-pressed={id === x.id}
            aria-label={x.name + " muscle"}
          >
            <span className="t33-mcol">
              <img src={x.cell} alt={x.name + " muscle cells"} draggable="false" />
              <b>{x.name} muscle</b>
            </span>

            <svg className="t33-marrow" viewBox="0 0 56 12" aria-hidden="true">
              <line x1="8" y1="6" x2="54" y2="6" />
              <path d="M8 1 L1 6 L8 11 Z" />
            </svg>

            <span className="t33-mcol">
              <img src={x.organ} alt={x.organName} draggable="false" />
              <small>{x.organName}</small>
            </span>
          </button>
        ))}
      </div>

      <p className="t33-note" style={{ margin: "10px 0 0" }}>{count} of {MUSCLES.length} muscles explored</p>

      <div className="t33-info t33-mdetail" aria-live="polite">
        <h4>{m.name} muscle</h4>
        <dl className="t33-kv">
          <dt>Control</dt><dd>{m.control}</dd>
          <dt>Fibres</dt><dd>{m.shape}</dd>
          <dt>Nuclei</dt><dd>{m.nuclei}</dd>
          <dt>Striations</dt><dd>{m.stri}</dd>
          <dt>Found in</dt><dd>{m.where}</dd>
        </dl>
        <p>{m.note}</p>
      </div>
    </div>
  );
}




/* ---------------------------------------------------------------- */
/* SLIDE 7  Nervous tissue (Fig. 3.14)                              */
/* ---------------------------------------------------------------- */

const NEURON = {
  dend: { name: "Dendrites", text: "Receive signals from other neurons." },
  body: { name: "Cell body", text: "Contains the nucleus and controls the cell's activities." },
  nuc: { name: "Nucleus", text: "Sits inside the cell body and controls the cell's activities." },
  axon: { name: "Axon", text: "A long fibre that carries messages from the cell body." },
  term: { name: "Axon terminals", text: "Transmit the message to other neurons." },
};



const NEURON_PINS = [
  { id: "dend", name: "Dendrites",      x: 12, y: 45 },
  { id: "body", name: "Cell body",      x: 30, y: 50 },
  { id: "nuc",  name: "Nucleus",        x: 30, y: 50 },
  { id: "axon", name: "Axon",           x: 55, y: 50 },
  { id: "term", name: "Axon terminals", x: 90, y: 50 },
];

function NeuronExplorer() {
  const [sel, setSel] = useState("axon");
  const n = NEURON[sel];

  /* temporary helper: click the image to log x / y in % (remove when pins are placed) */
  const logPos = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    console.log(
      "x:", Math.round(((e.clientX - r.left) / r.width) * 100),
      "y:", Math.round(((e.clientY - r.top) / r.height) * 100)
    );
  };

  return (
    <div className="t33-card">
      <h3>Structure of a neuron</h3>
      <p className="t33-note">
        A neuron has three main parts: the cell body, dendrites and an axon. Tap a point to see what it does.
      </p>

      <div className="t33-neuron-stage" onClick={logPos}>
        <img src={neuronImg} alt="A neuron with dendrites, cell body, axon and axon terminals" draggable="false" />
        {NEURON_PINS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={"t33-jpin" + (sel === p.id ? " is-sel" : "")}
            style={{ left: p.x + "%", top: p.y + "%" }}
            onClick={(e) => { e.stopPropagation(); setSel(p.id); }}
            aria-label={p.name}
            aria-pressed={sel === p.id}
          />
        ))}
      </div>

      <div className="t33-info" aria-live="polite">
        <h4>{n.name}</h4>
        <p>{n.text}</p>
      </div>
    </div>
  );
}

function ExerciseDemo() {
  const [on, setOn] = useState(false);
  return (
    <div className="t33-card">
      <h3>Brain and heart at work</h3>
      <p className="t33-note">Muscles cannot work alone. They receive instructions from the nervous system.</p>
      <div className="t33-tabs">
        <button className={"t33-tab" + (!on ? " is-on" : "")} onClick={() => setOn(false)}>At rest</button>
        <button className={"t33-tab" + (on ? " is-on" : "")} onClick={() => setOn(true)}>Exercising</button>
      </div>
      <div className="t33-heart-row">
        <div className={"t33-hbeat" + (on ? " fast" : "")}>
          <span className="t33-hring" aria-hidden="true" />
          <img src={cardOrgan} alt="A human heart beating" draggable="false" />
        </div>
        <div style={{ flex: 1, minWidth: 200 }} aria-live="polite">
          <p className="t33-bpm">{on ? "About 140 beats per minute" : "About 70 beats per minute"}</p>
          <p className="t33-p" style={{ margin: 0 }}>
            {on
              ? "During exercise the body needs more oxygen. The brain signals the heart to beat faster to meet this need."
              : "At rest the heart beats slowly and steadily."}
          </p>
        </div>
      </div>
    </div>
  );
}
/* ---------------------------------------------------------------- */
/* SLIDE 8  Quick check                                             */
/* ---------------------------------------------------------------- */

const PAIRS_T = [
  { id: "epi", left: "Epithelial tissue", right: "Covers the body and lines organs. Cells are closely packed." },
  { id: "con", left: "Connective tissue", right: "Connects and supports other tissues. Blood, bone and cartilage are examples." },
  { id: "mus", left: "Muscular tissue", right: "Contracts to produce movement, both voluntary and involuntary." },
  { id: "ner", left: "Nervous tissue", right: "Senses, communicates and responds. Made of neurons." },
];
const ORDER_T = ["mus", "epi", "ner", "con"];

const PAIRS_C = [
  { id: "bone", left: "Bone", right: "Hard, rigid matrix with calcium and phosphorus." },
  { id: "cart", left: "Cartilage", right: "Soft, jelly-like matrix. Flexible and cushions bone ends." },
  { id: "tendon", left: "Tendon", right: "Connects muscle to bone." },
  { id: "lig", left: "Ligament", right: "Connects bone to bone and limits movement." },
];
const ORDER_C = ["tendon", "lig", "cart", "bone"];

const PAIRS_E = [
  { id: "exchange", left: "Exchange", right: "Lining of blood vessels and lungs" },
  { id: "protect", left: "Protection", right: "Skin, mouth and oesophagus" },
  { id: "secrete", left: "Secretion", right: "Salivary glands, sweat glands, stomach lining" },
  { id: "sense", left: "Sensory functions", right: "Nostrils, taste buds and inner ear" },
  { id: "absorb", left: "Absorption", right: "Lining of the small intestine" },
];
const ORDER_E = ["sense", "absorb", "exchange", "secrete", "protect"];

function MatchGame({ title, note, pairs, order }) {
  const [sel, setSel] = useState(null);
  const [matched, setMatched] = useState({});
  const [wrong, setWrong] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const all = Object.keys(matched).length === pairs.length;
  const rights = order.map((id) => pairs.find((p) => p.id === id));

  const pickRight = (id) => {
    if (!sel || matched[id]) return;
    if (sel === id) {
      setMatched((m) => ({ ...m, [id]: true }));
      setSel(null);
    } else {
      setWrong(id);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setWrong(null), 500);
    }
  };

  return (
    <div className="t33-card">
      <h3>{title}</h3>
      <p className="t33-note">{note}</p>
      <div className="t33-match">
        {pairs.map((l, i) => {
          const r = rights[i];
          return (
            <React.Fragment key={l.id}>
              <button
                className={"t33-m-item" + (sel === l.id ? " is-sel" : "") + (matched[l.id] ? " ok" : "")}
                disabled={!!matched[l.id]}
                onClick={() => setSel(l.id)}
              >
                {l.left}
              </button>
              <button
                className={"t33-m-item" + (matched[r.id] ? " ok" : "") + (wrong === r.id ? " bad" : "")}
                disabled={!!matched[r.id]}
                onClick={() => pickRight(r.id)}
              >
                {r.right}
              </button>
            </React.Fragment>
          );
        })}
      </div>
      {all && (
        <>
          <p className="t33-msg ok">All matched! Great work.</p>
          <div className="t33-confetti" aria-hidden="true">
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
      <button className="t33-btn ghost" onClick={() => { setMatched({}); setSel(null); }}>Reset</button>
    </div>
  );
}

const PONDER = [
  {
    q: "You can fold your ear but not your elbow. Why?",
    a: "Your ear has cartilage, which has a soft, jelly-like matrix, so it bends and springs back. Bone has a hard, rigid matrix with calcium and phosphorus.",
  },
  {
    q: "Why can muscles not work independently?",
    a: "Both voluntary and involuntary muscles receive instructions from the nervous system. For example, during exercise the brain signals the heart to beat faster.",
  },
  {
    q: "Why are the lungs and blood vessels lined with a single layer of thin, flat cells?",
    a: "A thin layer lets liquids and gases diffuse across rapidly. This is the exchange function of epithelial tissue.",
  },
];

function PonderCard({ q, a }) {
  const [flip, setFlip] = useState(false);
  return (
    <button className={"t33-flip" + (flip ? " is-flip" : "")} onClick={() => setFlip((x) => !x)}>
      <span className="t33-flip-in">
        <span className="t33-face front">
          <small>Pause and Ponder</small>
          {q}
          <em>Tap to see the answer</em>
        </span>
        <span className="t33-face back">{a}</span>
      </span>
    </button>
  );
}

/* ---------------------------------------------------------------- */
/* PAGE                                                             */
/* ---------------------------------------------------------------- */

export default function Tissue33() {
  const [slide, setSlide] = useState(0);
  const [max, setMax] = useState(0);
  const [dir, setDir] = useState(1);
  const [warmDone, setWarmDone] = useState(false);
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
    <div className="t33-page" ref={top}>
      <header className="t33-hero">
  <h1>3.3 Animal Tissues</h1>
  <div className="t33-subline">{SLIDE_TITLES[slide]}</div>
</header>
<div className="t33-nav">
  <SlideBars now={slide} go={go} />
</div>

      <div className="t33-slide" key={slide} style={{ "--dir": dir }}>
        {slide === 0 && (
          <Section id="t33-intro" tag="Start here" title="Animal tissues">
            <p className="t33-p">
              Groups of similar cells form animal tissues, and each tissue does a specific job. Watch each
              action, then pick the tissue that makes it happen.
            </p>
            <WarmUp go={go} onComplete={() => setWarmDone(true)} />
          </Section>
        )}

        {slide === 1 && (
          <Section id="t33-epi" tag="3.3.1" title="Epithelial tissue: structure and functions">
            <p className="t33-p">
              Epithelial tissue forms the outer covering of the body (skin) and lines internal organs such as the
              mouth, lungs, blood vessels and intestine. Its cells are closely packed with very little space between
              them. This prevents the entry of germs and reduces water loss. It also helps in absorption, secretion
              and movement of substances.
            </p>
            <EpiExplorer />
          </Section>
        )}

        {slide === 2 && (
          <Section id="t33-con" tag="3.3.2" title="Connective tissue: how are body parts connected?">
            <p className="t33-p">
              Blood connects different parts of the body by carrying nutrients, gases and hormones. Bones connect and
              support the body from head to toe. A tissue that connects and supports other tissues is called a
              connective tissue. Blood and bone are both connective tissues, but they differ in the matrix.
            </p>
            <MatrixExplorer />
            <BloodExplorer />
          </Section>
        )}

        {slide === 3 && (
          <Section id="t33-act32" tag="3.3.2" title="Blood in everyday life">
            <p className="t33-p">
              Everyday experiences are linked to blood and its parts. Pick an experience and find which part of the blood is at work.
            </p>
            <BloodActivity />
          </Section>
        )}

        {slide === 4 && (
          <Section id="t33-joint" tag="3.3.2" title="Bone, cartilage, tendon and ligament">
            <p className="t33-p">
              Bone has a rigid matrix containing calcium and phosphorus, which gives strength and rigidity. Cartilage
              has a soft, jelly-like matrix and provides flexibility and cushioning. Tendons connect muscles to bones.
              Ligaments connect bones to bones and prevent excessive movement.
            </p>
            <JointLab />
          </Section>
        )}

        {slide === 5 && (
          <Section id="t33-mus" tag="3.3.3" title="Muscular tissue: can we control movement?">
            <p className="t33-p">
              Some movements are under our conscious control, such as running, writing or lifting objects. These are
              voluntary movements, carried out by skeletal muscles. Others, like the movement of food in the intestine
              and the beating of the heart, happen automatically. These are involuntary movements.
            </p>
           
            <MuscleExplorer />
          </Section>
        )}

        {slide === 6 && (
          <Section id="t33-ner" tag="3.3.4" title="Nervous tissue: sense, communicate and respond">
            <p className="t33-p">
              Nervous tissue forms the body's control and coordination network. The brain is the control centre. It
              coordinates activities, memory and responses across the body. The cells of nervous tissue are called
              neurons, or nerve cells. They are specialised to receive, process and transmit messages.
            </p>
            <NeuronExplorer />
            <ExerciseDemo />
          </Section>
        )}

        {slide === 7 && (
          <Section id="t33-check" tag="Practice" title="Quick check">
            <MatchGame title="Match the tissue" note="Tap a tissue, then tap what it does." pairs={PAIRS_T} order={ORDER_T} />
            <MatchGame title="Match the connective tissue" note="Tap a tissue, then tap its description." pairs={PAIRS_C} order={ORDER_C} />
            <MatchGame title="Match the epithelial function" note="Tap a function, then tap where it is found." pairs={PAIRS_E} order={ORDER_E} />
            <div className="t33-ponder">
              {PONDER.map((p) => (
                <PonderCard key={p.q} q={p.q} a={p.a} />
              ))}
            </div>
          </Section>
        )}
      </div>
<div className="t33-footer">
  <button className="t33-btn ghost" disabled={slide === 0} onClick={() => go(slide - 1)}>Back</button>
  <button className="t33-btn" disabled={slide === SLIDES - 1} onClick={() => go(slide + 1)}>Next</button>
</div>
    </div>
  );
}