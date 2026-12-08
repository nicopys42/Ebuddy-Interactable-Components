import { useState, useEffect, useRef } from "react";
import LottieModule from "lottie-react";

import "./2.3 Cell.css";
import cellImg from "../asset/slide1.svg";
import animalImg from "../asset/animal_cell.svg";
import plantImg from "../asset/plant_cell.svg";
import bactImg from "../asset/bacteria_cell.svg";
import nucleusImg from "../asset/nucleus.svg";
import chromatinAnim from "../asset/Mitosis_Cell_Division_Animation_v2.json";
import secretoryAnim from "../asset/Protein_Secretory_Pathway_Animation_v3.json";
import lysoAnim from "../asset/Lysosome_Digests_Cell_Waste_v2.json";
import mitoAnim from "../asset/Mitochondria_ATP_Animation_v2.json";
import vacAnim from "../asset/Vacuole_Hydration_Cell_Cycle_v1.json";
import chloroAnim from "../asset/Chloroplast_Food_Production_Biology_Illustration_v2.json";
const Lottie = LottieModule.default || LottieModule;

const VAC = [
  [0, 70, "Water is short: the vacuole loses water and shrinks."],
  [70, 112, "With less water the cell is less firm, and the plant wilts."],
  [112, 180, "When water returns, the vacuole refills and the cell becomes firm again."],
];
const CHLORO = [
  [0, 75, "Chlorophyll in the grana absorbs sunlight."],
  [75, 150, "Carbon dioxide and water enter the chloroplast."],
  [150, 225, "Food (sugar) is made and oxygen is released."],
  [225, 300, "Sugar is stored in the stroma, along with starch granules."],
];
const LYSO = [
  [0, 75, "Waste is carried towards the lysosome."],
  [75, 135, "The lysosome membrane wraps around the waste and fuses with it."],
  [135, 225, "Enzymes break the waste down into small pieces."],
  [225, 300, "Products are released into the cytoplasm for reuse."],
];
const MITO = [
  [0, 75, "Glucose and oxygen enter the mitochondrion."],
  [75, 150, "Inside, glucose is broken down along the folded inner membrane (cristae)."],
  [150, 225, "Energy is released and captured as ATP."],
  [225, 300, "ATP leaves to power the cell: the powerhouse of the cell."],
];

/* ---------- shared helpers: drawn SVG art with depth, detail and motion ---------- */
const bb = (a) => (a.r ? [a.cx, a.cy, a.r, a.r] : a.rx ? [a.cx, a.cy, a.rx, a.ry] : [a.x + a.width / 2, a.y + a.height / 2, a.width / 2, a.height / 2]);
const BASE = ["mem", "cyt", "wall", "env"];
const DRIFT = [[60, 50], [120, 200], [330, 60], [350, 190], [250, 35], [80, 130], [310, 120]];

const Defs = () => (
  <defs>
    <radialGradient id="ci-gloss" cx="35%" cy="28%" r="80%">
      <stop offset="0" stopColor="#fff" stopOpacity=".6" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".22" />
    </radialGradient>
    <filter id="ci-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity=".28" /></filter>
  </defs>
);

const Shape = ({ s, on, onClick }) => {
  const T = s.t;
  return (
    <>
      <T {...s.a} className={"ci-shape" + (on ? " ci-hot" : "")} style={{ fill: `var(--ci-${s.c})` }} onClick={onClick} />
      <T {...s.a} fill="url(#ci-gloss)" pointerEvents="none" />
    </>
  );
};

const D = (d, k) => <path key={k} d={d} className="ci-det" />;
function Deco({ s }) {
  const [x, y, rx, ry] = bb(s.a);
  const dots = (n, f) => Array.from({ length: n }, (_, i) => <circle key={i} className="ci-dot" r="2.2" {...f(i)} />);
  let g = null;
  if (s.id === "nuc" || s.id === "env")
    g = <>{Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * 6.283; return <circle key={i} className="ci-pore" cx={x + Math.cos(t) * rx} cy={y + Math.sin(t) * ry} r="3.5" />; })}
      {s.id === "nuc" && D(`M${x - rx * 0.5} ${y + ry * 0.35}q${rx * 0.2} ${-ry * 0.6} ${rx * 0.4} 0t${rx * 0.4} 0t${rx * 0.3} ${-ry * 0.2}`, "c")}</>;
  else if (s.id === "er")
    g = <>{D(`M${x - rx * 0.8} ${y}q${rx * 0.2} ${-ry} ${rx * 0.4} 0t${rx * 0.4} 0t${rx * 0.4} 0t${rx * 0.4} 0`, "w")}{dots(6, (i) => ({ cx: x - rx * 0.7 + i * rx * 0.28, cy: y - ry * 0.55 }))}</>;
  else if (s.id === "golgi")
    g = <>{[-0.5, 0, 0.5].map((k) => D(`M${x - rx * 0.8} ${y + k * ry * 1.2}q${rx * 0.8} ${-ry * 0.5} ${rx * 1.6} 0`, k))}</>;
  else if (s.id === "mito" || s.id === "c")
    g = D(`M${x - rx * 0.8} ${y}` + Array.from({ length: 8 }, (_, i) => `L${x - rx * 0.8 + (i + 1) * rx * 0.2} ${y + (i % 2 ? 1 : -1) * ry * 0.6}`).join(""), "z");
  else if (s.id === "chl")
    g = <>{[-0.5, 0, 0.5].map((k) => <g key={k}>{[-1, 0, 1].map((j) => <ellipse key={j} className="ci-det" cx={x + k * rx * 0.9} cy={y + j * ry * 0.45} rx={rx * 0.17} ry={ry * 0.16} />)}</g>)}</>;
  else if (s.id === "lyso")
    g = <>{dots(5, (i) => ({ cx: x + Math.cos(i * 1.3) * rx * 0.5, cy: y + Math.sin(i * 1.3) * rx * 0.5 }))}</>;
  return g && <g pointerEvents="none">{g}</g>;
}

/* Tap a part (shape or chip): the camera zooms to it, it glows, and the cell keeps moving */
function Parts({ items, vb = "0 0 400 240" }) {
  const [sel, setSel] = useState(items[0].id);
  const cur = items.find((i) => i.id === sel) || items[0];
  const [cx, cy] = bb(cur.a);
  const whole = items.some((i) => i.id === "cyt");
  return (
    <>
      <svg className="ci-svg" viewBox={vb} role="img" aria-label="Cell diagram. Tap a part to learn about it.">
        <Defs />
        <g className="ci-cam" style={{ transformOrigin: `${cx}px ${cy}px`, transform: BASE.includes(cur.id) ? "none" : "scale(1.3)" }}>
          <g filter="url(#ci-sh)">
            {items.map((s, i) => (
              <g key={s.id} className={BASE.includes(s.id) ? (s.id === "mem" ? "ci-breathe" : "") : "ci-float"} style={{ animationDelay: `${-i * 0.7}s` }}>
                <Shape s={s} on={s.id === cur.id} onClick={() => setSel(s.id)} />
                <Deco s={s} />
              </g>
            ))}
          </g>
          {whole && DRIFT.map(([x, y], i) => <circle key={i} className="ci-drift" cx={x} cy={y} r={2 + (i % 3)} style={{ animationDelay: `${-i * 0.9}s` }} />)}
        </g>
      </svg>
      <div className="ci-row">
        {items.map((s) => (
          <button key={s.id} className={"ci-chip" + (s.id === cur.id ? " on" : "")} onClick={() => setSel(s.id)}>{s.name}</button>
        ))}
      </div>
      <div className="ci-callout"><b>{cur.name}.</b> {cur.txt}</div>
    </>
  );
}

const E = (id, name, txt, c, cx, cy, rx, ry, t = "ellipse") => ({ id, name, txt, c, t, a: t === "circle" ? { cx, cy, r: rx } : { cx, cy, rx, ry } });

const SLIDE1_VB = "-84.48 -46.08 1576.96 860.16";
const HOT = {
  mem: { cx: 704, cy: 372, rx: 571, ry: 339 },
  cyt: { cx: 704, cy: 340, rx: 520, ry: 276 },
  nuc: { cx: 704, cy: 356, rx: 213, ry: 173 },
};

function ImgParts({ items, img, vb, hot }) {
  const [sel, setSel] = useState(items[0].id);
  const cur = items.find((i) => i.id === sel) || items[0];
  const h = hot[cur.id];
  const [x, y, w, ht] = vb.split(" ");
  const ox = h.width ? h.x + h.width / 2 : h.cx;
  const oy = h.width ? h.y + h.height / 2 : h.cy;
  const big = ["mem", "cyt", "wall","env"].includes(cur.id);
  const hit = (id) => {
    const p = hot[id];
    const cls = "ci-shape ci-hotspot" + (id === cur.id ? " ci-hot" : "");
    const props = { key: id, ...p, fill: "transparent", className: cls, onClick: () => setSel(id) };
    return p.width ? <rect {...props} /> : <ellipse {...props} />;
  };
  return (
    <>
      <svg className="ci-svg" viewBox={vb} role="img" aria-label="Cell diagram. Tap a part to learn about it.">
        <g className="ci-cam" style={{ transformOrigin: `${ox}px ${oy}px`, transform: big ? "none" : "scale(1.3)" }}>
          <image href={img} x={x} y={y} width={w} height={ht} pointerEvents="none" />
          {Object.keys(hot).map(hit)}
        </g>
      </svg>
      <div className="ci-row">
        {items.map((s) => (
          <button key={s.id} className={"ci-chip" + (s.id === cur.id ? " on" : "")} onClick={() => setSel(s.id)}>{s.name}</button>
        ))}
      </div>
      <div className="ci-callout"><b>{cur.name}.</b> {cur.txt}</div>
    </>
  );
}
/* ---------- data ---------- */
const ANIMAL = [
  E("mem", "Plasma membrane", "A selectively permeable boundary: it decides what enters and leaves.", "mem", 200, 120, 185, 105),
  E("cyt", "Cytoplasm", "A semi-fluid, jelly-like substance that holds all the organelles.", "cell", 200, 120, 172, 93),
  E("nuc", "Nucleus", "Prominent, with a double membrane. It holds the genetic material.", "nuc", 165, 105, 48, 42),
  E("er", "Endoplasmic reticulum", "A network of membranes that makes and moves proteins and fats.", "er", 235, 130, 38, 20),
  E("golgi", "Golgi apparatus", "Stacked sacs that modify, sort and package.", "golgi", 285, 95, 30, 14),
  E("mito", "Mitochondrion", "Releases energy as ATP.", "mito", 110, 165, 30, 14),
  E("lyso", "Lysosome", "A sac of enzymes that breaks down waste.", "lyso", 290, 170, 12, 12, "circle"),
];
const PLANT = [
  { id: "wall", name: "Cell wall", txt: "A rigid outer layer that gives the plant cell its shape.", c: "wall", t: "rect", a: { x: 20, y: 15, width: 360, height: 210, rx: 18 } },
  { id: "mem", name: "Plasma membrane", txt: "Lies just inside the wall and controls entry and exit.", c: "mem", t: "rect", a: { x: 30, y: 25, width: 340, height: 190, rx: 14 } },
  { id: "cyt", name: "Cytoplasm", txt: "The jelly-like fill that holds the organelles.", c: "cell", t: "rect", a: { x: 38, y: 33, width: 324, height: 174, rx: 12 } },
  E("vac", "Large central vacuole", "Stores water, minerals and sugars; keeps the cell firm.", "vac", 190, 120, 95, 65),
  E("nuc", "Nucleus", "Holds the DNA and directs the cell.", "nuc", 300, 70, 32, 28),
  E("chl", "Chloroplast", "Makes food by photosynthesis.", "chl", 90, 70, 26, 13),
  E("mito", "Mitochondrion", "Powerhouse of the cell.", "mito", 95, 175, 24, 12),
];
const BACT = [
  E("wall", "Cell wall", "Present in bacteria too, outside the membrane.", "wall", 200, 120, 190, 100),
  E("mem", "Cell membrane", "Selectively permeable boundary.", "mem", 200, 120, 180, 90),
  E("cyt", "Cytoplasm", "Where most cell activities take place directly.", "bact", 200, 120, 170, 80),
  E("nucleoid", "Nucleoid", "Genetic material without a membrane around it. No true nucleus.", "nuc", 190, 115, 60, 28),
  E("ribo", "Ribosomes", "Tiny protein-making dots, free in the cytoplasm.", "nuc2", 290, 130, 9, 9, "circle"),
];

const ROWS = [
  ["Cell membrane", [1, 1, 1]], ["Cell wall", [1, 1, 0]], ["Cytoplasm", [1, 1, 1]],
  ["Well-defined nucleus", [0, 1, 1]], ["Nucleoid (no membrane)", [1, 0, 0]], ["Membrane-bound organelles", [0, 1, 1]],
];
const T22 = [
  ["Primitive nucleus", "Present", "Absent"], ["Typical diameter", "1 to 10 µm", "10 to 100 µm"],
  ["Cells in an organism", "Usually unicellular", "Uni- or multicellular"],
  ["Membrane-bound organelles", "Absent", "Present"], ["Membrane-bound nucleus", "Absent", "Present"],
];
const QUIZ = [
  ["Which organelle is the powerhouse of the cell?", ["Golgi apparatus", "Mitochondria", "Lysosome"], 1, "Mitochondria break down glucose to release ATP."],
  ["Which organelle looks rough because of ribosomes on its surface?", ["Smooth ER", "Vacuole", "Rough ER"], 2, "Ribosomes on the RER make proteins for secretion."],
  ["Colourless plastids that store starch are called…", ["Chromoplasts", "Leucoplasts", "Chloroplasts"], 1, "Leuko means white: leucoplasts store starch, oils or proteins."],
  ["A plant is short of water. What happens in its vacuoles?", ["They lose water and cells get less firm", "They make more sugar", "They burst"], 0, "Less water means less pressure, so the plant wilts."],
  ["Which cell lacks a membrane-bound nucleus?", ["Plant cell", "Animal cell", "Bacterial cell"], 2, "Bacteria are prokaryotic: their DNA sits in the nucleoid."],
];

const FIG = {
  intro: { img: cellImg, vb: "-84.48 -46.08 1576.96 860.16",
    hot: {
      mem: { cx: 704, cy: 372, rx: 571, ry: 339 },
      cyt: { cx: 704, cy: 340, rx: 520, ry: 276 },
      nuc: { cx: 704, cy: 356, rx: 213, ry: 173 },
    } },

  animal: { img: animalImg, vb: "0 0 1408 768",
    hot: {
      mem:   { cx: 704, cy: 380, rx: 355, ry: 345 },
      cyt:   { cx: 704, cy: 331, rx: 338, ry: 275 },
      er:    { cx: 605, cy: 345, rx: 95,  ry: 150 },
      golgi: { cx: 855, cy: 476, rx: 95,  ry: 80 },
      mito:  { cx: 673, cy: 552, rx: 62,  ry: 32 },
      lyso:  { cx: 634, cy: 115, rx: 32,  ry: 30 },
      nuc:   { cx: 711, cy: 303, rx: 118, ry: 118 },
    } },

  plant: { img: plantImg, vb: "0 0 1408 768",
    hot: {
      wall: { x: 49,  y: 42,  width: 1309, height: 683, rx: 40 },
      mem:  { x: 92,  y: 77,  width: 1225, height: 612, rx: 30 },
      cyt:  { x: 113, y: 96,  width: 1183, height: 573, rx: 24 },
      vac:  { cx: 814, cy: 373, rx: 400, ry: 205 },
      chl:  { cx: 694, cy: 134, rx: 78,  ry: 40 },
      mito: { cx: 887, cy: 134, rx: 70,  ry: 38 },
      nuc:  { cx: 346, cy: 273, rx: 138, ry: 135 },
    } },

  bacterial: { img: bactImg, vb: "-84.48 -46.08 1576.96 860.16",
    hot: {
      wall:     { x: 551, y: 56,  width: 306, height: 587, rx: 150 },
      mem:      { x: 575, y: 83,  width: 259, height: 536, rx: 125 },
      cyt:      { x: 594, y: 104, width: 221, height: 484, rx: 105 },
      nucleoid: { cx: 704, cy: 350, rx: 80, ry: 140 },
      ribo:     { cx: 797, cy: 372, rx: 22, ry: 22 },
    } },
  nucleus: { img: nucleusImg, vb: "-84.48 -46.08 1576.96 860.16",
    hot: {
      env:  { cx: 690, cy: 380, rx: 336, ry: 336 },
      chr:  { cx: 712, cy: 300, rx: 255, ry: 185 },
      pore: { cx: 709, cy: 565, rx: 24,  ry: 18 },
      nole: { cx: 614, cy: 332, rx: 87,  ry: 87 },
    } },

};
/* ---------- slides ---------- */
function Intro() {
  
  return (
    <>
      <p className="ci-lead">Most cells have three basic parts. Tap each one.</p>
      <ImgParts items={ANIMAL.slice(0, 3)} {...FIG.intro} />
     
      <p className="ci-note">In addition to the nucleus, the cytoplasm contains sub-cellular components called organelles, mostly visible only with an electron microscope.</p>
    </>
  );
}

function Explorer() {
  const [k, setK] = useState("animal");
  const map = { bacterial: BACT, plant: PLANT, animal: ANIMAL };
  return (
    <>
      <p className="ci-lead">Activity 2.4: study the three cells and spot the differences.</p>
      <div className="ci-row">
        {Object.keys(map).map((n) => <button key={n} className={"ci-chip" + (k === n ? " on" : "")} onClick={() => setK(n)}>{n[0].toUpperCase() + n.slice(1)} cell</button>)}
      </div>
      <ImgParts key={k} items={map[k]} {...FIG[k]} />
    </>
  );
}

function Table21() {
  const [g, setG] = useState({});
  const [checked, setChecked] = useState(false);
  const cyc = (k) => { setChecked(false); setG({ ...g, [k]: ((g[k] || 0) + 1) % 3 }); };
  const right = ROWS.reduce((n, [, a], r) => n + a.filter((v, c) => (g[`${r}${c}`] || 0) === (v ? 1 : 2)).length, 0);
  return (
    <>
      <p className="ci-lead">Table 2.1: tap a box to mark it ✓ (present) or ✗ (absent).</p>
      <table className="ci-table">
        <thead><tr><th>Structure</th><th>Bacterial</th><th>Plant</th><th>Animal</th></tr></thead>
        <tbody>
          {ROWS.map(([n, a], r) => (
            <tr key={n}><th>{n}</th>
              {a.map((v, c) => {
                const s = g[`${r}${c}`] || 0;
                const cls = checked && s ? (s === (v ? 1 : 2) ? "ci-ok" : "ci-bad") : "";
                return <td key={c} className={cls}><button className={"ci-cellbtn " + (s === 1 ? "ci-yes" : "ci-no")} onClick={() => cyc(`${r}${c}`)} aria-label={`${n}, column ${c + 1}`}>{["·", "✓", "✗"][s]}</button></td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ci-row">
        <button className="ci-btn" onClick={() => setChecked(true)}>Check table</button>
        <button className="ci-btn ci-ghost" onClick={() => { setG({}); setChecked(false); }}>Reset</button>
        {checked && <b>{right} of 18 correct{right === 18 ? " 🎉" : ""}</b>}
      </div>
    </>
  );
}

function ProEu() {
  const [side, setSide] = useState(1);
  const [pick, setPick] = useState({});
  const sort = [["Bacterial cell", 1], ["Plant cell", 2], ["Animal cell", 2]];
  return (
    <>
      <p className="ci-lead">Prokaryotic cells (pro = primitive) and eukaryotic cells (eu = true) compared.</p>
      <div className="ci-row">
        <button className={"ci-chip" + (side === 1 ? " on" : "")} onClick={() => setSide(1)}>Prokaryotic</button>
        <button className={"ci-chip" + (side === 2 ? " on" : "")} onClick={() => setSide(2)}>Eukaryotic</button>
      </div>
      <div className="ci-bar" style={{ width: side === 1 ? "10%" : "100%", minWidth: 90 }}>{side === 1 ? "1–10 µm" : "10–100 µm"}</div>
      <table className="ci-table">
        <thead><tr><th>Characteristic</th><th>Prokaryotic</th><th>Eukaryotic</th></tr></thead>
        <tbody>{T22.map((r) => <tr key={r[0]}><th>{r[0]}</th><td className={side === 1 ? "lit" : ""}>{r[1]}</td><td className={side === 2 ? "lit" : ""}>{r[2]}</td></tr>)}</tbody>
      </table>
      <p className="ci-lead"><b>Which of the cells in Fig. 2.10 are prokaryotic or eukaryotic?</b></p>
      {sort.map(([n, a]) => (
        <div className="ci-row" key={n}>
          <span style={{ minWidth: 110 }}>{n}</span>
          {[[1, "Prokaryotic"], [2, "Eukaryotic"]].map(([v, l]) => (
            <button key={v} className={"ci-chip" + (pick[n] === v ? (v === a ? " ci-ok" : " ci-bad") : "")} onClick={() => setPick({ ...pick, [n]: v })}>{l}</button>
          ))}
        </div>
      ))}
      <details className="ci-beyond"><summary>Ready to go beyond: viruses, viroids, prions</summary>
        <p>These are acellular. Viruses have genetic material in a protein coat; viroids are bare genetic material; prions are misfolded proteins with no genetic material.</p></details>
      <details className="ci-beyond"><summary>Ready to go beyond: the cytoskeleton</summary>
        <p>A network of fine fibres gives support, keeps cell shape, and helps movement and transport. Cells may also hold inclusions such as starch or crystals.</p></details>
    </>
  );
}

const hx = (ph) => Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${20 + i * 9} ${60 + Math.sin(i / 3 + ph) * 24}`).join("");
let dnaCache = null;
function DnaHelix({ highlight }) {
  const [data, setData] = useState(dnaCache);
  useEffect(() => {
    if (dnaCache) return;
    import("../asset/DNA_Double_Helix_Animation_v1.json")
      .then((m) => { dnaCache = m.default; setData(m.default); })
      .catch(() => {});
  }, []);
  return (
    <>
      {data ? <Lottie animationData={data} loop style={{ width: "100%", height: "100%" }} /> : <p className="ci-note" style={{ padding: 16 }}>Loading DNA…</p>}
    </>
  );
}

function ZoomAnim({ v }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.goToAndStop(Math.min(1, Math.max(0, v)) * 130, true); // slider 0..1 -> frames 0..130
  }, [v]);
  return <Lottie lottieRef={ref} animationData={chromatinAnim} loop={false} autoplay={false} style={{ width: "100%", height: "100%" }} />;
}
function Nucleus() {
  const [v, setV] = useState(0); // continuous 0..3
  const [rbc, setRbc] = useState(true);
  const st = Math.round(v);
  const cl = (x) => Math.min(1, Math.max(0, x));
  const names = ["Chromatin (tangled threads in a non-dividing cell)", "Chromosome (rod-shaped, visible when the cell divides)", "DNA (double helix)", "A gene: a functional segment of DNA"];
  return (
    <>
      <p className="ci-lead">The nucleus holds the coded instructions. Drag to zoom in.</p>
      <ImgParts {...FIG.nucleus} items={[
        E("env", "Double-layered nuclear membrane", "Has pores that let material pass between nucleus and cytoplasm.", "nuc", 200, 120, 105, 100),
        E("chr", "Chromatin", "Entangled threads of DNA and protein.", "er", 200, 130, 62, 50),
        E("pore", "Nuclear pore", "A channel in the membrane that lets material pass between the nucleus and the cytoplasm.", "nuc", 200, 120, 10, 10),
        E("nole", "Nucleolus", "Dense body where ribosomal subunits are made. They exit through pores and assemble into ribosomes.", "nuc2", 190, 105, 22, 22, "circle"),
      ]} />

      <label className="ci-slider" htmlFor="ci-zoom">Zoom in</label>
      <input id="ci-zoom" className="ci-zoom" type="range" min="0" max="3" step="0.01"
        value={v} onChange={(e) => setV(+e.target.value)} aria-valuetext={names[st]} />
      <div className="ci-zoomname">{names[st]}</div>

      <div className="ci-lottie" role="img" aria-label={names[st]}
  style={{ position: "relative", width: "100%", maxWidth: 340, aspectRatio: "1 / 1", margin: "8px auto", overflow: "hidden", borderRadius: 10, isolation: "isolate" }}>
  <div className="ci-layer" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: cl(2 - v) }}><ZoomAnim v={v} /></div>
  <div className="ci-layer" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: cl(v - 1) }}><DnaHelix highlight={v > 2.5} /></div>
</div>
      <div className="ci-callout"><b>Threads of curiosity.</b> Mature red blood cells have no nucleus, leaving more room for haemoglobin.
        <div className="ci-row">
          <button className="ci-btn ci-ghost" onClick={() => setRbc(!rbc)}>{rbc ? "Add nucleus" : "Remove nucleus"}</button>
          <svg width="190" height="70" viewBox="0 0 190 70" role="img" aria-label={rbc ? "Red blood cell without a nucleus" : "Red blood cell with a nucleus"}>
            <circle cx="35" cy="35" r="28" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            {rbc ? <circle cx="35" cy="35" r="10" fill="#fecaca" fillOpacity=".7" /> : <circle cx="35" cy="35" r="10" fill="var(--ci-nuc2)" />}
            {rbc
              ? <path transform="translate(85 0)" d="M0 35 C0 8 35 8 50 26 C65 8 100 8 100 35 C100 62 65 62 50 44 C35 62 0 62 0 35 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              : <><ellipse cx="135" cy="35" rx="50" ry="24" fill="#ef4444" stroke="#991b1b" strokeWidth="2" /><circle cx="135" cy="35" r="11" fill="var(--ci-nuc2)" /></>}
          </svg>
          <span>{rbc ? "Biconcave disc, no nucleus: survives about 120 days; cannot repair or divide." : "With a nucleus it could repair itself, but carry less oxygen."}</span>
        </div>
        Prokaryotes have a nucleoid instead: a single loop of DNA with specific proteins and no membrane.
      </div>
    </>
  );
}
const STEPS = [
  [0, 105, "Rough ER: ribosomes make the protein"],
  [105, 240, "Vesicle carries it to the Golgi"],
  [240, 315, "Golgi modifies, sorts and packs it"],
  [315, 420, "Secreted through the plasma membrane"],
];

function Factory() {
  const [i, setI] = useState(0);
  const ref = useRef(null);
  const play = () => ref.current && ref.current.playSegments([STEPS[i][0], STEPS[i][1]], true);
  useEffect(() => { play(); }, [i]);
  return (
    <>
      <p className="ci-lead">Follow a protein through the cell's factory.</p>
      <div className="ci-anim" role="img" aria-label={STEPS[i][2]}>
        <Lottie lottieRef={ref} animationData={secretoryAnim} loop={false} autoplay={false} />
      </div>
      <p className="ci-note">Smooth ER also makes fats and hormones.</p>
      <div className="ci-callout"><b>Step {i + 1}.</b> {STEPS[i][2]}</div>
      <div className="ci-row">
        <button className="ci-btn ci-ghost" disabled={!i} onClick={() => setI(i - 1)}>Back</button>
        <button className="ci-btn" disabled={i === 3} onClick={() => setI(i + 1)}>Next step</button>
        <button className="ci-btn ci-ghost" onClick={play}>Replay</button>
      </div>
      <details className="ci-beyond"><summary>Meet a scientist: Camillo Golgi</summary>
        <p>In 1898 the Italian scientist saw a thread-like network in barn-owl nerve cells. Early microscopes could not resolve it, so many doubted it, until electron microscopes confirmed it decades later. It was named the Golgi apparatus in his honour.</p></details>
    </>
  );
}
function StepAnim({ data, steps,max }) {
  const [i, setI] = useState(0);
  const ref = useRef(null);
  const play = () => { if (ref.current) ref.current.playSegments([steps[i][0], steps[i][1]], true); };
  useEffect(() => { play(); }, [i]);
  return (
    <>
      <div className="ci-anim" role="img" aria-label={steps[i][2]} style={max ? { maxWidth: max, margin: "8px auto" } : undefined} >
        <Lottie lottieRef={ref} animationData={data} loop={false} autoplay={false} />
      </div>
      <div className="ci-callout"><b>Step {i + 1}.</b> {steps[i][2]}</div>
      <div className="ci-row">
        <button className="ci-btn ci-ghost" disabled={!i} onClick={() => setI(i - 1)}>Back</button>
        <button className="ci-btn" disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>Next step</button>
        <button className="ci-btn ci-ghost" onClick={play}>Replay</button>
      </div>
    </>
  );
}

function Energy() {
  return (
    <>
      <p className="ci-lead"><b>Lysosomes</b> are the clean-up system. Follow the waste step by step.</p>
      <StepAnim data={lysoAnim} steps={LYSO} />
      <p className="ci-note">Worn-out parts and unwanted proteins, fats and carbohydrates are broken down into small products for reuse.</p>

      <p className="ci-lead"><b>Mitochondria</b> are the powerhouses: glucose is broken down to release energy stored as ATP.</p>
      <StepAnim data={mitoAnim} steps={MITO} />

    
    </>
  );
}

function Plastids() {
  return (
    <>
      <p className="ci-lead">Plastids: food synthesis and storage in plant cells.</p>
      <StepAnim data={chloroAnim} steps={CHLORO} />
      <p className="ci-note">
        <b>Chromoplasts</b> hold yellow, orange or red pigments that attract pollinators. <b>Leucoplasts</b> are colourless and store starch, oils or proteins.
      </p>

      <p className="ci-lead"><b>Vacuoles</b> store water, minerals, sugars and waste. A plant cell has one large central vacuole filled with cell sap.</p>
      <StepAnim data={vacAnim} steps={VAC} max={360} />
    </>
  );
}

function Ponder() {
  const [a, setA] = useState({});
  const [show, setShow] = useState(false);
  const score = QUIZ.filter((q, i) => a[i] === q[2]).length;
  return (
    <>
      <p className="ci-lead"><b>Pause and ponder.</b> Q4: Do white flowers contain any pigment?</p>
      <button className="ci-btn ci-ghost" onClick={() => setShow(!show)}>{show ? "Hide hint" : "Show hint"}</button>
      {show && <div className="ci-callout">Think about leucoplasts: colourless plastids that hold no colour pigment.</div>}
      {QUIZ.map(([q, o, r, why], i) => (
        <div key={q} className="ci-card" style={{ marginTop: 12 }}>
          <b>{i + 1}. {q}</b>
          <div className="ci-opts">
            {o.map((t, n) => <button key={t} className={"ci-opt" + (a[i] !== undefined ? (n === r ? " right" : a[i] === n ? " wrong" : "") : "")} disabled={a[i] !== undefined} onClick={() => setA({ ...a, [i]: n })}>{t}</button>)}
          </div>
          {a[i] !== undefined && <p className="ci-note">{why}</p>}
        </div>
      ))}
      {Object.keys(a).length === QUIZ.length && <div className="ci-score">{score} / {QUIZ.length}</div>}
    </>
  );
}

const SLIDES = [
  ["Three basic parts", Intro], ["Activity 2.4: Cell explorer", Explorer], ["Table 2.1", Table21],
  ["Prokaryotic vs eukaryotic", ProEu], ["Nucleus and DNA", Nucleus], ["Protein factory", Factory],
  ["Energy and clean-up", Energy], ["Plastids and vacuoles", Plastids], ["Pause and ponder", Ponder],
];

export default function Cell23() {
  const [n, setN] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (i) => { setDir(i > n ? 1 : -1); setN(i); };
  const [title, Body] = SLIDES[n];
  return (
    <div className="ci23">
      <header className="ci-hero">
       
        <h1>2.3 The cell interior: a coordinated working system</h1>
      </header>
      <nav className="ci-steps" aria-label="Slides">
        {SLIDES.map(([t], i) => <button key={t} className={"ci-step" + (i === n ? " now" : i < n ? " done" : "")} onClick={() => go(i)} aria-label={`${i + 1}. ${t}`} />)}
      </nav>
      <section className="ci-card" key={n} style={{ "--dir": dir }}>
        <h2>{title}</h2>
        <Body />
      </section>
      <footer className="ci-nav">
        <button className="ci-btn ci-ghost" disabled={!n} onClick={() => go(n - 1)}>Back</button>
        <span className="ci-nav-mid">{n + 1} of {SLIDES.length}</span>
        <button className="ci-btn" disabled={n === SLIDES.length - 1} onClick={() => go(n + 1)}>Next</button>
      </footer>
    </div>
  );
}