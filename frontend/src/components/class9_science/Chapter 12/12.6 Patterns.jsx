import { useState } from "react";
import "./12.6 Patterns.css";

import amoeba from "../asset/amoeba.webp";
import ant from "../asset/Ant.webp";
import aspergillus from "../asset/Aspergillus.webp";
import bacterium from "../asset/Bacterium.png";
import bird from "../asset/bird.jpg";
import cat from "../asset/cat.jpg";
import chlamydomonas from "../asset/Chlamydomonas.jpg";
import euglena from "../asset/Euglena.jpeg";
import ferns from "../asset/ferns.jpg";
import frog from "../asset/frog.jpg";
import grasses from "../asset/grasses.jpg";
import monera from "../asset/monera.webp";
import mosses from "../asset/mosses.jpg";
import mushroom from "../asset/mushroom.jpg";
import paramecium from "../asset/Paramecium.jpg";
import pines from "../asset/pines.jpg";
import roses from "../asset/roses.jpg";
import snake from "../asset/snake.jpg";
import human from "../asset/human_body.jpg";
import yeast from "../asset/Yeast_01.jpg";
import sponge from "../asset/Sponge__Porifera__.jpg";
import jellyfish from "../asset/Jellyfish__Cnidaria_.jpg";
import flatworm from "../asset/Flatworm__Platyhelminthes_.jpg";
import roundworm from "../asset/Roundworm__Nematoda_.jpg";
import earthworm from "../asset/Earthworm__Annelida_.jpg";
import arthropod from "../asset/arthropod.jpg";
import mollusc from "../asset/Snail_or_squid__Mollusca_.jpg";
import starfish from "../asset/Starfish__Echinodermata_.webp";
import amphioxus from "../asset/Amphioxus.jpg";
import hydra from "../asset/hydra.jpg"; // 


/* ================= DATA ================= */

/* Flow chart 1: five kingdoms. Each row is one question.
   outs = answers that END in a kingdom; cont = the answer that goes down to the next question. */
const KROWS = [
  { q: "Does the cell have a true nucleus?", cont: "Yes", outs: [{ ans: "No", key: "monera" }] },
  { q: "Is the body a single cell?", cont: "No", outs: [{ ans: "Yes", key: "protista" }] },
  { q: "Do the cells have a cell wall?", cont: "Yes", outs: [{ ans: "No", key: "animalia" }] },
  { q: "Does it make its own food (photosynthesis)?", outs: [{ ans: "Yes", key: "plantae" }, { ans: "No", key: "fungi" }] },
];

const KING = {
  monera: {
    name: "Monera", sub: "No nucleus", color: "#f97316",
    imgs: [{ src: bacterium, cap: "Bacterium (cut open)" }, { src: monera, cap: "Rod-shaped bacteria" }],
    traits: ["Prokaryotes: no membrane-bound nucleus", "Single-celled and microscopic", "Found in soil, water, air and inside bodies", "Some make their own food, some feed on others"],
  },
  protista: {
    name: "Protista", sub: "Single cell, nucleus", color: "#0ea5e9",
    imgs: [{ src: amoeba, cap: "Amoeba" }, { src: paramecium, cap: "Paramecium" }, { src: euglena, cap: "Euglena" }, { src: chlamydomonas, cap: "Chlamydomonas" }],
    traits: ["Single-celled eukaryotes with a true nucleus", "Mostly live in water", "Move using false feet (Amoeba), cilia (Paramecium) or flagella (Euglena, Chlamydomonas)", "Some make food, some feed on others"],
  },
  fungi: {
    name: "Fungi", sub: "Cell wall, no chlorophyll", color: "#a855f7",
    imgs: [{ src: aspergillus, cap: "Aspergillus (mould)" }, { src: mushroom, cap: "Mushroom" }],
    traits: ["Eukaryotes with a cell wall but no chlorophyll", "Cannot make food: they absorb it from dead or living matter", "Body of thread-like hyphae (moulds) or mushrooms", "Most are multicellular; yeast is single-celled"],
  },
  plantae: {
    name: "Plantae", sub: "Make own food", color: "#16a34a",
    imgs: [{ src: mosses, cap: "Mosses" }, { src: ferns, cap: "Ferns" }, { src: pines, cap: "Pine" }, { src: roses, cap: "Rose" }, { src: grasses, cap: "Grass" }],
    traits: ["Multicellular eukaryotes with a cell wall", "Have chlorophyll and make food by photosynthesis", "Fixed in one place"],
  },
  animalia: {
    name: "Animalia", sub: "No cell wall", color: "#e11d48",
    imgs: [{ src: ant, cap: "Ant" }, { src: frog, cap: "Frog" }, { src: snake, cap: "Snake" }, { src: bird, cap: "Bird" }, { src: cat, cap: "Cat" }, { src: human, cap: "Human" }],
    traits: ["Multicellular eukaryotes with no cell wall", "Cannot make food: they eat other organisms", "Most can move from place to place"],
  },
};

/* Flow chart 2: inside Plantae */
const PROWS = [
  { q: "Does it have vascular tissue to carry water and food?", cont: "Yes", outs: [{ ans: "No", key: "bryo" }] },
  { q: "Does it make seeds?", cont: "Yes", outs: [{ ans: "No", key: "pteri" }] },
  { q: "Are the seeds enclosed in a fruit?", outs: [{ ans: "Yes", key: "angio" }, { ans: "No", key: "gymno" }] },
];
const PLANT = {
  bryo: { name: "Bryophyta", sub: "Mosses", color: "#65a30d", imgs: [{ src: mosses, cap: "Mosses" }], traits: ["No vascular tissue; small and close to damp ground", "No true roots, only tiny root-like threads", "Reproduce by spores"] },
  pteri: { name: "Pteridophyta", sub: "Ferns", color: "#16a34a", imgs: [{ src: ferns, cap: "Ferns" }], traits: ["Vascular tissue, true roots, stem and leaves", "No seeds: they reproduce by spores", "Prefer shady, damp places"] },
  gymno: { name: "Gymnosperms", sub: "Pines", color: "#0f766e", imgs: [{ src: pines, cap: "Pine with cones" }], traits: ["Naked seeds, not enclosed in a fruit", "Seeds develop on the scales of cones", "Mostly evergreen trees with needle-like leaves"] },
  angio: { name: "Angiosperms", sub: "Rose, grass", color: "#db2777", imgs: [{ src: roses, cap: "Rose (two seed leaves)" }, { src: grasses, cap: "Grass (one seed leaf)" }], traits: ["Flowering plants: seeds are enclosed in a fruit", "The largest group of plants", "Dicots such as rose have two seed leaves; monocots such as grass have one"] },
};

/* Flow chart 3: inside Animalia */
const AROWS = [
  { q: "Does it have a backbone?", cont: "Yes", outs: [{ ans: "No", key: "arthro" }] },
  { q: "Is the body covered with feathers?", cont: "No", outs: [{ ans: "Yes", key: "aves" }] },
  { q: "Does it have hair and feed its young on milk?", cont: "No", outs: [{ ans: "Yes", key: "mamm" }] },
  { q: "Does it have dry, scaly skin?", outs: [{ ans: "Yes", key: "rept" }, { ans: "No", key: "amph" }] },
];
const ANIM = {
  arthro: { name: "Arthropoda", sub: "No backbone", color: "#b45309", imgs: [{ src: ant, cap: "Ant" }], traits: ["Invertebrate: no backbone (one of several such groups)", "Jointed legs and a hard outer skeleton", "Insects such as ants have 6 legs and 3 body parts"] },
  aves: { name: "Aves", sub: "Birds", color: "#0284c7", imgs: [{ src: bird, cap: "Bird" }], traits: ["Body covered with feathers", "Forelimbs are wings; most can fly", "Lay hard-shelled eggs; warm-blooded"] },
  mamm: { name: "Mammalia", sub: "Cat, human", color: "#e11d48", imgs: [{ src: cat, cap: "Cat" }, { src: human, cap: "Human" }], traits: ["Hair or fur on the body", "Mammary glands: young are fed on milk", "Most give birth to live young; warm-blooded"] },
  rept: { name: "Reptilia", sub: "Snake", color: "#15803d", imgs: [{ src: snake, cap: "Snake" }], traits: ["Dry, scaly skin", "Lay eggs with leathery shells on land", "Cold-blooded"] },
  amph: { name: "Amphibia", sub: "Frog", color: "#0d9488", imgs: [{ src: frog, cap: "Frog" }], traits: ["Moist, smooth skin without scales", "Live part of life in water and part on land", "Lay jelly-coated eggs in water; cold-blooded"] },
};

/* Organisms for the Sort-the-organism slide */
const ORGS = [
  { id: "bact", name: "Bacterium", img: bacterium, k: "monera", note: "A cut-open bacterial cell with loose DNA." },
  { id: "rods", name: "Bacilli", img: monera, k: "monera", note: "Rod-shaped bacteria seen under a microscope." },
  { id: "amoe", name: "Amoeba", img: amoeba, k: "protista", note: "A shape-changing cell with false feet." },
  { id: "para", name: "Paramecium", img: paramecium, k: "protista", note: "A slipper-shaped cell covered in tiny cilia." },
  { id: "eugl", name: "Euglena", img: euglena, k: "protista", note: "A single cell that swims with a flagellum." },
  { id: "chla", name: "Chlamydomonas", img: chlamydomonas, k: "protista", note: "A green, single-celled swimmer with two flagella." },
  { id: "aspe", name: "Aspergillus", img: aspergillus, k: "fungi", note: "A mould with thread-like hyphae and spore heads." },
  { id: "mush", name: "Mushroom", img: mushroom, k: "fungi", note: "Fruiting bodies growing on a rotting log." },
  { id: "moss", name: "Moss", img: mosses, k: "plantae", note: "Soft green cushions on damp ground." },
  { id: "fern", name: "Fern", img: ferns, k: "plantae", note: "Green fronds with many small leaflets." },
  { id: "pine", name: "Pine", img: pines, k: "plantae", note: "Needle-like leaves with a woody cone." },
  { id: "rose", name: "Rose", img: roses, k: "plantae", note: "A flowering shrub." },
  { id: "gras", name: "Grass", img: grasses, k: "plantae", note: "Green blades covered in dew." },
  { id: "ant", name: "Ant", img: ant, k: "animalia", note: "Six legs, antennae and jaws." },
  { id: "frog", name: "Frog", img: frog, k: "animalia", note: "Moist skin; lives near water." },
  { id: "snak", name: "Snake", img: snake, k: "animalia", note: "Scaly, legless, coiled on a branch." },
  { id: "bird", name: "Bird", img: bird, k: "animalia", note: "Feathers and wings in flight." },
  { id: "cat", name: "Cat", img: cat, k: "animalia", note: "Furry; feeds its kittens milk." },
  { id: "huma", name: "Human", img: human, k: "animalia", note: "A mammal with hair and a backbone." },
];

/* True answer ("Yes" = true) to each flow-chart question, by kingdom */
const FACTS = {
  monera: [false],
  protista: [true, true],
  animalia: [true, false, false],
  plantae: [true, false, true, true],
  fungi: [true, false, true, false],
};
/* what is true for the organism when the answer is Yes / No */
const STATE = [
  ["has a true nucleus enclosed in a membrane", "has no true nucleus; its DNA lies loose in the cell"],
  ["is a single cell", "is made of many cells"],
  ["has a cell wall around its cells", "has no cell wall"],
  ["makes its own food using chlorophyll", "cannot make food; it takes it from other living or dead matter"],
];

const TABLE = {
  monera: ["No nucleus", "Single cell", "Present", "Some make food, some feed on others"],
  protista: ["True nucleus", "Single cell", "Present in some", "Some make food, some feed on others"],
  fungi: ["True nucleus", "Mostly many cells", "Present", "Absorb food; no chlorophyll"],
  plantae: ["True nucleus", "Many cells", "Present", "Make food by photosynthesis"],
  animalia: ["True nucleus", "Many cells", "Absent", "Eat other organisms"],
};
const COLS = ["Nucleus", "Body", "Cell wall", "Food"];

/* ================= HELPERS ================= */

/* keys lit up when a route ends in kingdom `key` */
function routeTo(rows, key) {
  const s = new Set(["s", "ds"]);
  for (let i = 0; i < rows.length; i++) {
    s.add("q" + i);
    if (rows[i].outs.some((o) => o.key === key)) { s.add("o:" + key); break; }
    s.add("d" + i);
  }
  return s;
}
/* keys lit up for the answers given so far */
function routeSteps(rows, steps) {
  const s = new Set(["s", "ds"]);
  steps.forEach((a, i) => {
    s.add("q" + i);
    const o = rows[i].outs.find((x) => x.ans === a);
    s.add(o ? "o:" + o.key : "d" + i);
  });
  return s;
}

/* ================= FLOW CHART ================= */

function Pic({ src, cap }) {
  return (
    <span className="p126-pic" style={{ "--bg": `url("${src}")` }}>
      <img src={src} alt={cap || ""} />
    </span>
  );
}

const QCOL = ["#fff7ed", "#f0f9ff", "#faf5ff", "#f0fdf4"];

function Flow({ rows, cards, start, hl, ask, pick, sel }) {
  const on = (k) => (hl && hl.has(k) ? " on" : "");
  return (
    <div className={"p126-flow" + (hl ? " has" : "")}>
      <div className="p126-row"><div className={"p126-q p126-start" + on("s")}>{start}</div></div>
      {rows.map((r, i) => (
        <div key={i}>
          <div className={"p126-down" + on(i === 0 ? "ds" : "d" + (i - 1))}>
            {i > 0 && <i>{rows[i - 1].cont}</i>}
          </div>
          <div className="p126-row">
            <div
  className={"p126-q" + on("q" + i) + (ask === i ? " ask" : "")}
  style={{ background: on("q" + i) ? undefined : QCOL[i % 4] }}
>{r.q}</div>
            <div className="p126-outs">
              {r.outs.map((o) => {
                const c = cards[o.key];
                return (
                  <div className="p126-out" key={o.key}>
                    <span className={"p126-link" + on("o:" + o.key)}><i>{o.ans}</i></span>
                    <button
                      type="button"
                      className={"p126-card" + (pick ? " tap" : "") + on("o:" + o.key) + (sel === o.key ? " pop" : "")}
                      style={{ "--c": c.color }}
                      onClick={() => pick && pick(o.key)}
                    >
                      <img src={c.imgs[0].src} cap={c.name}/>
                      <span><b>{c.name}</b><small>{c.sub}</small></span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* flow chart + tap a card to see its route, traits and photos */
function Explorer({ rows, cards, start, hint }) {
  const [sel, setSel] = useState(null);
  const [zoom, setZoom] = useState(null);
  const c = sel && cards[sel];
  return (
    <>
      <Flow
        rows={rows} cards={cards} start={start} sel={sel}
        hl={sel ? routeTo(rows, sel) : null}
        pick={(k) => { setZoom(null); setSel(sel === k ? null : k); }}
      />
      {c ? (
        <div className="p126-detail" style={{ "--c": c.color }}>
          <h2>{c.name}<span>{c.sub}</span></h2>
          <ul>{c.traits.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="p126-photos">
            {c.imgs.map((m) => (
             <figure key={m.cap} className={zoom === m.src ? "big" : ""}
        onClick={() => setZoom(zoom === m.src ? null : m.src)}>
  <img src={m.src} alt={m.cap} />
  {m.cap}
</figure>
            ))}
          </div>
        </div>
      ) : (
        <p className="p126-hint">{hint}</p>
      )}
    </>
  );
}

/* ================= SLIDES ================= */

function SlideFlow() {
  return (
    <>
      <p>Scientists sort every living thing into five kingdoms by asking a few questions about its cells. Follow the questions from the top until you reach a kingdom.</p>
      <div className="p126-key"><b>Key idea:</b> Nucleus → cell number → cell wall → food. Four questions place any organism.</div>
      <Explorer rows={KROWS} cards={KING} start="Living organism" hint="Tap a kingdom card to light up its route and see its members." />
      <div className="p126-def"><b>Prokaryote:</b> a cell with no membrane-bound nucleus. <b>Eukaryote:</b> a cell with a true nucleus enclosed in a membrane.</div>
      <div className="p126-def"><b>Kingdom:</b> one of the five large groups into which all living organisms are classified (Monera, Protista, Fungi, Plantae, Animalia).</div>
    </>
  );
}

function SlideSort() {
  const [id, setId] = useState(null);
  const [steps, setSteps] = useState([]);
  const [msg, setMsg] = useState(null);
  const [done, setDone] = useState({});

  const org = ORGS.find((o) => o.id === id);
  const facts = org && FACTS[org.k];
  const finished = !!org && steps.length === facts.length;
  const king = org && KING[org.k];

  const choose = (o) => { setId(o.id); setSteps([]); setMsg(null); };
  const answer = (a) => {
    const i = steps.length;
    const truth = facts[i];
    const text = STATE[i][truth ? 0 : 1];
    if ((a === "Yes") !== truth) {
      setMsg({ bad: true, t: `Look again: ${org.name} ${text}. Try the other answer.` });
      return;
    }
    const next = [...steps, a];
    setSteps(next);
    setMsg({ bad: false, t: `Right: ${org.name} ${text}.` });
    if (next.length === facts.length) setDone((d) => ({ ...d, [org.id]: true }));
  };
  const nextOrg = () => {
    const n = ORGS.find((o) => !done[o.id]);
    if (n) choose(n);
  };
  const count = Object.keys(done).length;

  return (
    <>
      <p>Pick an organism, then answer the flow-chart questions for it. The route lights up as you go.</p>
      <div className="p126-score">Sorted {count} of {ORGS.length}</div>
      <div className="p126-pick">
        {ORGS.map((o) => (
          <button
            key={o.id} type="button"
            className={"p126-th" + (id === o.id ? " on" : "") + (done[o.id] ? " done" : "")}
            style={{ "--c": KING[o.k].color }}
            onClick={() => choose(o)}
          >
            <img src={o.img}/>
            {o.name}
          </button>
        ))}
      </div>

      {org ? (
        <>
          <div className="p126-ask">
            <Pic src={org.img} cap={org.name} />
            <div>
              <b>{org.name}</b>
              <p>{org.note}</p>
              {finished ? (
                <>
                  <p className="p126-qtext" style={{ color: king.color }}>Kingdom {king.name}</p>
                  <div className="p126-row-c">
                    <button type="button" className="p126-chip" onClick={() => choose(org)}>Try again</button>
                    {count < ORGS.length && <button type="button" className="p126-chip on" onClick={nextOrg}>Next organism</button>}
                  </div>
                </>
              ) : (
                <>
                  <p className="p126-qtext">{KROWS[steps.length].q}</p>
                  <div className="p126-row-c">
                    <button type="button" className="p126-chip yes" onClick={() => answer("Yes")}>Yes</button>
                    <button type="button" className="p126-chip no" onClick={() => answer("No")}>No</button>
                  </div>
                </>
              )}
            </div>
          </div>
          {msg && <div className={"p126-box" + (msg.bad ? " bad" : "")}>{msg.t}</div>}
          <Flow rows={KROWS} cards={KING} start="Living organism" hl={routeSteps(KROWS, steps)} ask={finished ? null : steps.length} sel={finished ? org.k : null} />
        </>
      ) : (
        <p className="p126-hint">Tap an organism above to begin.</p>
      )}
    </>
  );
}

function SlideTable() {
  const [col, setCol] = useState(null);
  const thumbs = {
    monera: [bacterium, monera], protista: [amoeba, paramecium, euglena, chlamydomonas], fungi: [aspergillus, mushroom],
    plantae: [mosses, ferns, pines, roses, grasses], animalia: [ant, frog, snake, bird, cat, human],
  };
  return (
    <>
      <p>Compare the kingdoms one feature at a time. Tap a feature to highlight that column.</p>
      <div className="p126-row-c">
        {COLS.map((c, i) => (
          <button key={c} type="button" className={"p126-chip" + (col === i ? " on" : "")} onClick={() => setCol(col === i ? null : i)}>{c}</button>
        ))}
      </div>
      <div className="p126-scroll">
        <table>
          <thead>
            <tr>
              <th>Kingdom</th>
              {COLS.map((c, i) => <th key={c} className={col === i ? "lit" : col === null ? "" : "dim"}>{c}</th>)}
              <th>Members</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(TABLE).map((k) => (
              <tr key={k}>
                <td className="k" style={{ "--c": KING[k].color }}>{KING[k].name}</td>
                {TABLE[k].map((v, i) => <td key={i} className={col === i ? "lit" : col === null ? "" : "dim"}>{v}</td>)}
                <td><div className="p126-mini">{thumbs[k].map((s, i) => <Pic key={i} src={s}/>)}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p126-def"><b>Autotroph:</b> an organism that makes its own food. <b>Heterotroph:</b> an organism that depends on other organisms for food.</div>
      <div className="p126-meet"><b>Remember:</b> the flow chart is a simple key. A few organisms are exceptions, for example yeast is a single-celled fungus.</div>
    </>
  );
}

function SlidePlants() {
  return (
    <>
      <p>Plantae is split again with three more questions. Tap a group to see its route.</p>
      <div className="p126-key"><b>Key idea:</b> Vascular tissue → seeds → fruit.</div>
      <Explorer rows={PROWS} cards={PLANT} start="Plantae" hint="Tap a plant group to light up its route." />
      <div className="p126-def"><b>Vascular tissue:</b> tubes inside a plant that carry water, minerals and food from one part to another.</div>
    </>
  );
}

function SlideAnimals() {
  return (
    <>
      <p>Animalia is split by body features. Tap a group to see its route.</p>
      <div className="p126-key"><b>Key idea:</b> Backbone → feathers → hair and milk → scaly skin.</div>
      <Explorer rows={AROWS} cards={ANIM} start="Animalia" hint="Tap an animal group to light up its route." />
      <div className="p126-def"><b>Vertebrate:</b> an animal with a backbone (birds, mammals, reptiles, amphibians). <b>Invertebrate:</b> an animal without a backbone.</div>
    </>
  );
}

const FUNGI = {
  yeast: {
    name: "Yeast", sub: "Single-celled", color: "#a855f7", img: yeast,
    traits: ["A unicellular fungus", "Placed in fungi because its cell wall is made of chitin", "Multiplies by budding: a small new cell grows out of the parent"],
  },
  asper: {
    name: "Aspergillus", sub: "Mould", color: "#7c3aed", img: aspergillus,
    traits: ["Body of fine filaments (hyphae) that form a network called mycelium", "Reproduces by spores", "Used to make enzymes and antibiotics"],
  },
  mush: {
    name: "Mushroom", sub: "Large fungus", color: "#a16207", img: mushroom,
    traits: ["Big enough to see easily and reproduces by spores", "Grows best in warm, moist places", "Wild edible mushrooms are valuable, nutritious food"],
  },
};

const RECYCLE = [
  { t: "Spores of a fungus land on a dead, fallen log.", btn: "🌬 Let the spores land" },
  { t: "Fine threads (hyphae) grow into the wood and spread as a network called the mycelium.", btn: "🕸 Grow the hyphae", tip: "Fungi cannot make food, so they absorb it." },
  { t: "The fungus breaks the complex dead matter into simpler substances and absorbs what it needs. A mushroom pops up.", btn: "🧪 Break down the wood" },
  { t: "The leftover minerals enter the soil, and the plant takes them up and grows.", btn: "🌱 Release minerals to the soil" },
];

function Recycle({ i }) {
  const hy = [
    "M66 158 Q98 146 130 156 T196 154", "M58 164 Q95 171 125 163 T200 165", "M108 150 Q126 140 152 146",
    "M120 168 Q113 186 124 204", "M150 168 Q159 190 150 212", "M180 168 Q192 188 184 207", "M90 168 Q83 182 92 198",
  ];
  const twigs = ["M98 148 Q92 140 96 134", "M140 156 Q146 166 142 172", "M170 154 Q178 146 176 140", "M124 190 Q132 192 136 198", "M152 196 Q144 200 142 206"];
  const spores = [[78, 134], [98, 132], [118, 135], [140, 133], [160, 135], [182, 133]];
  const flows = [
    "M118 196 Q170 214 238 204", "M150 204 Q200 218 252 208", "M180 192 Q220 200 246 196", "M96 190 Q160 222 262 210",
  ];
  const grass = [12, 30, 52, 214, 232, 296, 308];
  return (
    <svg viewBox="0 0 320 230" className="p126-svg">
      <defs>
        <linearGradient id="rcSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7dd3fc" /><stop offset="1" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id="rcSoil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c4a21" /><stop offset="1" stopColor="#3b2210" />
        </linearGradient>
        <linearGradient id="rcLog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7791f" /><stop offset=".5" stopColor="#92400e" /><stop offset="1" stopColor="#6b2f0b" />
        </linearGradient>
        <linearGradient id="rcLogDead" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b5b4b" /><stop offset="1" stopColor="#3f342a" />
        </linearGradient>
        <radialGradient id="rcCap" cx=".4" cy=".3" r=".9">
          <stop offset="0" stopColor="#f87171" /><stop offset="1" stopColor="#991b1b" />
        </radialGradient>
        <radialGradient id="rcMin">
          <stop offset="0" stopColor="#fef08a" /><stop offset="1" stopColor="#f59e0b" />
        </radialGradient>
      </defs>

      {/* sky, sun, clouds */}
      <rect width="320" height="175" fill="url(#rcSky)" />
      <circle cx="285" cy="30" r="16" fill="#fde047" />
      <circle cx="285" cy="30" r="24" fill="#fde047" opacity=".25" className="p126-sun" />
      <g className="p126-cloud"><ellipse cx="60" cy="34" rx="22" ry="8" fill="#fff" opacity=".9" /><ellipse cx="76" cy="30" rx="14" ry="8" fill="#fff" opacity=".9" /><ellipse cx="46" cy="30" rx="12" ry="7" fill="#fff" opacity=".9" /></g>

      {/* ground */}
      <rect y="170" width="320" height="60" fill="url(#rcSoil)" />
      <path d="M0 171 Q40 164 80 171 T160 170 T240 171 T320 169 V176 H0Z" fill="#4d7c0f" />
      {grass.map((x, n) => (
        <path key={n} d={`M${x} 172 q-3 -10 -6 -14 M${x} 172 q1 -12 3 -16 M${x} 172 q4 -8 8 -11`} stroke="#65a30d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      ))}
      {[[24, 200], [70, 214], [210, 218], [300, 196], [40, 188], [290, 218]].map(([x, y], n) => <circle key={n} cx={x} cy={y} r={n % 2 ? 2 : 3} fill="#a8a29e" opacity=".55" />)}
      {[[100, 215], [135, 222], [175, 216], [226, 192], [14, 220], [196, 200]].map(([x, y], n) => <circle key={n} cx={x} cy={y} r="1.2" fill="#d6a56a" opacity=".5" />)}

      {/* dead log */}
      <g className="p126-mv" style={{ transformOrigin: "120px 172px", transform: `scaleY(${i >= 4 ? 0.62 : i >= 3 ? 0.8 : 1})`, transitionDuration: "3s" }}>
        <rect x="42" y="134" width="164" height="38" rx="15" fill="url(#rcLog)" />
        <rect x="42" y="134" width="164" height="38" rx="15" fill="url(#rcLogDead)" style={{ opacity: i >= 3 ? 1 : 0, transition: "opacity 3s" }} />
        <ellipse cx="50" cy="153" rx="9" ry="17" fill="#d6a56a" />
        <ellipse cx="50" cy="153" rx="6" ry="12" fill="none" stroke="#92400e" strokeWidth="1" />
        <ellipse cx="50" cy="153" rx="3" ry="6" fill="none" stroke="#92400e" strokeWidth="1" />
        {["M70 142 Q110 139 150 143", "M64 150 Q120 147 190 151", "M72 162 Q130 165 196 160"].map((d, n) => (
          <path key={n} d={d} stroke="#451a03" strokeWidth="1" opacity=".45" fill="none" />
        ))}
        {["M100 136 L104 150 L99 160", "M160 137 L156 152 L162 166"].map((d, n) => (
          <path key={n} d={d} stroke="#1c1917" strokeWidth="1.4" fill="none" style={{ opacity: i >= 3 ? 0.8 : 0, transition: "opacity 3s" }} />
        ))}
      </g>
      {i < 2 && <text x="88" y="128" fontSize="9" fill="#334155" fontWeight="700">dead log</text>}

      {/* hyphae: main threads, then fine side branches */}
      {[...hy, ...twigs].map((d, n) => (
        <path key={n} d={d} pathLength="1" fill="none" stroke="#fafaf9" strokeWidth={n < hy.length ? 1.8 : 1} strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: i >= 2 ? 0 : 1, transition: `stroke-dashoffset 2.2s ease ${n * 0.18}s`, filter: "drop-shadow(0 0 1.5px rgba(255,255,255,.9))" }} />
      ))}
      {i === 2 && <text x="206" y="196" fontSize="9" fill="#fef3c7" fontWeight="700">hyphae</text>}

      {/* spores drifting down */}
      {i >= 1 && spores.map(([x, y], n) => (
        <g key={n} className="p126-spore" style={{ animationDelay: n * 0.25 + "s", opacity: i >= 2 ? 0 : 1, transition: "opacity 1.2s", transform: `translate(${x}px, ${y}px)` }}>
          <circle r="3.2" fill="#c084fc" /><circle r="1.2" cx="-1" cy="-1" fill="#f3e8ff" />
        </g>
      ))}

      {/* enzyme drops while the wood is being broken down */}
      {i >= 3 && [[84, 142], [122, 140], [150, 141], [176, 143]].map(([x, y], n) => (
        <circle key={n} cx={x} cy={y} r="2" fill="#fbbf24" className="p126-drip" style={{ animationDelay: n * 0.5 + "s" }} />
      ))}

      {/* mushrooms growing from the log */}
      {[[150, 1, 0], [112, 0.62, 0.5], [182, 0.7, 0.9]].map(([x, sc, dl], n) => (
        <g key={n} className="p126-mv" style={{ transformOrigin: `${x}px 138px`, transform: `scale(${i >= 3 ? sc : 0})`, transitionDuration: "1.6s", transitionDelay: dl + "s" }}>
          <path d={`M${x - 4} 138 Q${x - 2} 124 ${x - 3} 114 H${x + 3} Q${x + 2} 124 ${x + 4} 138 Z`} fill="#fef3c7" stroke="#d6c08a" strokeWidth=".6" />
          <path d={`M${x - 20} 116 Q${x} 86 ${x + 20} 116 Q${x} 121 ${x - 20} 116 Z`} fill="url(#rcCap)" />
          <path d={`M${x - 18} 116 Q${x} 123 ${x + 18} 116`} stroke="#fde68a" strokeWidth="1" fill="none" />
          <circle cx={x - 8} cy="105" r="2.2" fill="#fff" opacity=".9" /><circle cx={x + 3} cy="100" r="2" fill="#fff" opacity=".9" />
          <circle cx={x + 11} cy="108" r="1.7" fill="#fff" opacity=".9" />
        </g>
      ))}

      {/* minerals: settle in the soil, then flow to the roots */}
      {i >= 3 && [[110, 192], [135, 202], [160, 196], [186, 204], [145, 214]].map(([x, y], n) => (
        <circle key={n} cx={x} cy={y} r="3.2" fill="url(#rcMin)" className="p126-twinkle" style={{ animationDelay: n * 0.3 + "s", opacity: i >= 4 ? 0 : 1, transition: "opacity 1.5s" }} />
      ))}
      {i >= 4 && flows.map((d, n) =>
        [0, 1, 2].map((k) => (
          <circle key={n + "-" + k} r="3" fill="url(#rcMin)">
            <animateMotion dur="4s" repeatCount="indefinite" begin={`${n * 0.6 + k * 1.3}s`} path={d} />
          </circle>
        ))
      )}
      {i >= 3 && i < 4 && <text x="112" y="228" fontSize="9" fill="#fde68a" fontWeight="700">minerals</text>}

      {/* plant: roots first, then the shoot grows */}
      {["M262 172 Q250 190 236 202", "M262 172 Q268 192 278 208", "M262 172 Q256 196 250 214", "M262 176 Q282 186 300 190"].map((d, n) => (
        <path key={n} d={d} pathLength="1" fill="none" stroke="#e7c9a0" strokeWidth="1.8" strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: i >= 4 ? 0 : 1, transition: `stroke-dashoffset 2s ease ${n * 0.3}s` }} />
      ))}
      <g className="p126-mv" style={{ transformOrigin: "262px 172px", transform: `scaleY(${i >= 4 ? 1 : 0.35})`, transitionDuration: "3s", transitionDelay: i >= 4 ? "1.2s" : "0s" }}>
        <path d="M262 172 Q259 140 263 104" stroke="#15803d" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M261 150 Q240 146 232 132 Q250 130 261 150Z" fill="#22c55e" />
        <path d="M262 134 Q284 132 292 116 Q272 114 262 134Z" fill="#16a34a" />
        <path d="M263 118 Q246 112 242 98 Q258 98 263 118Z" fill="#4ade80" />
        <path d="M263 106 Q276 94 274 80 Q262 90 263 106Z" fill="#86efac" />
      </g>
      {i >= 4 && <text x="226" y="70" fontSize="9" fill="#14532d" fontWeight="700" className="p126-fadein">new growth</text>}
    </svg>
  );
}
function SlideFungi() {
  const [sel, setSel] = useState(null);
  const [i, setI] = useState(0);
  const c = sel && FUNGI[sel];
  const n = RECYCLE.length;
  const fin = i === n;
  const s = RECYCLE[i];
  return (
    <>
      <p>Fungi cannot make their own food. They absorb it from dead or living matter. Tap a fungus to meet it.</p>
      <div className="p126-pick fill">
        {Object.keys(FUNGI).map((k) => (
          <button key={k} type="button" className={"p126-th" + (sel === k ? " on" : "")} style={{ "--c": FUNGI[k].color }}
            onClick={() => setSel(sel === k ? null : k)}>
            <Pic src={FUNGI[k].img} cap={FUNGI[k].name} />
            {FUNGI[k].name}
          </button>
        ))}
      </div>

      {c ? (
        <div className="p126-detail" style={{ "--c": c.color }}>
          <h2>{c.name}<span>{c.sub}</span></h2>
          <ul>{c.traits.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="p126-photos">
            <figure><img src={c.img} alt={c.name} />{c.name}</figure>
          </div>
          {sel === "yeast" && (
            <>
              <svg viewBox="0 0 120 60" className="p126-bud">
                <circle cx="44" cy="30" r="18" fill="#e9d5ff" stroke="#a855f7" strokeWidth="2" />
                <circle className="b" cx="66" cy="30" r="10" fill="#e9d5ff" stroke="#a855f7" strokeWidth="2" />
              </svg>
              <small className="p126-budcap">Budding: a new yeast cell grows out of the parent.</small>
            </>
          )}
        </div>
      ) : (
        <p className="p126-hint">Tap a fungus above to see its features.</p>
      )}

      <div className="p126-key"><b>Key idea:</b> Fungi are decomposers. Watch how they turn dead matter back into food for plants.</div>
      <div className="p126-dots">
        {RECYCLE.map((_, x) => <span key={x} className={x < i ? "done" : x === i ? "now" : ""} />)}
      </div>
      <div className="p126-bench">
        <div className="p126-scene"><Recycle i={i} /></div>
      </div>

      {fin ? (
        <div className="p126-box">
          ♻️ <b>Nutrients recycled!</b> Without fungi, dead plants and animals would pile up and the soil would lose its fertility.
          <div className="p126-row-c" style={{ marginTop: 8 }}>
            <button type="button" className="p126-chip on" onClick={() => setI(0)}>Watch again</button>
          </div>
        </div>
      ) : (
        <div className="p126-def">
          <b>Step {i + 1} of {n}:</b> {s.t}
          {s.tip && <div style={{ marginTop: 4 }}>💡 {s.tip}</div>}
          <div className="p126-row-c" style={{ marginTop: 8 }}>
            <button type="button" className="p126-chip" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
            <button type="button" className="p126-chip on p126-go" onClick={() => setI(i + 1)}>{s.btn}</button>
          </div>
        </div>
      )}
    </>
  );
}
/* ============ PLANT CLASSES ============ */
const PILLS = ["Lives on land", "True root, stem, leaf", "Vascular tissue", "Makes seeds", "Seeds in a fruit", "Needs water to reproduce"];
const CLS = [
  { k: "thallo", name: "Thallophyta", sub: "Algae", color: "#0d9488", has: [0, 0, 0, 0, 0, 1], imgs: [],
    feats: ["Body is a simple thallus: no true root, stem or leaf", "Absorbs water and nutrients and exchanges gases directly with the surroundings", "Mostly lives in water or very moist places, for example Spirogyra"],
    adv: ["The simple body helps it survive and spread in water"],
    exc: ["Cannot live on land"] },
  { k: "bryo", name: "Bryophyta", sub: "Mosses", color: "#65a30d", has: [1, 0, 0, 0, 0, 1], imgs: [{ src: mosses, cap: "Moss" }],
    feats: ["First plants to begin colonising land, but they still depend strongly on moisture", "Body shows slight differentiation, but no true root, stem or leaf", "No vascular tissue to carry water and food", "Male reproductive cells must swim to the female cells, so water is needed"],
    adv: ["Called the amphibians of the plant kingdom", "Body is adapted to live on moist land"],
    exc: ["Always need moisture"] },
  { k: "pteri", name: "Pteridophyta", sub: "Ferns", color: "#16a34a", has: [1, 1, 1, 0, 0, 1], imgs: [{ src: ferns, cap: "Fern" }],
    feats: ["True roots, stem and leaves", "Vascular tissue (xylem and phloem) carries water and food through the plant", "Still depend on water for reproduction", "Do not make seeds"],
    adv: ["Live on land", "Transport food and water to all parts of the plant"],
    exc: ["Reproduction cannot take place without water"] },
  { k: "gymno", name: "Gymnosperm", sub: "Pine", color: "#0f766e", has: [1, 1, 1, 1, 0, 0], imgs: [{ src: pines, cap: "Pine with cones" }],
    feats: ["Live on land", "Needle-like leaves reduce water loss", "Water is not essential for fertilisation", "Seeds are not enclosed in a fruit: they sit exposed on cones"],
    adv: ["Leaves are adapted to dry conditions", "Do not need water for reproduction", "Form seeds, so the species continues"],
    exc: ["Seeds are not covered by a fruit"] },
  { k: "angio", name: "Angiosperm", sub: "Flowering plants", color: "#db2777", has: [1, 1, 1, 1, 1, 0], imgs: [{ src: roses, cap: "Rose" }, { src: grasses, cap: "Grass" }],
    feats: ["Well-developed roots, stems and leaves", "Sexual reproduction through flowers", "Seeds are enclosed in fruits", "Seeds are spread by insects, birds, animals, wind or water"],
    adv: ["Produce flowers, fruits and seeds", "Have a well-developed system for reproduction", "Seeds are covered and protected"],
    exc: ["Reproduction depends on pollination by different agents", "Complex processes and a well-developed tissue system are needed"] },
];
const CLUES = [
  { t: "My simple body helps me survive and spread in water.", a: "thallo" },
  { t: "I am called the amphibian of the plant kingdom.", a: "bryo" },
  { t: "I have vascular tissue and true roots, but I make no seeds.", a: "pteri" },
  { t: "My seeds sit naked on the scales of cones.", a: "gymno" },
  { t: "My seeds are enclosed in a fruit that grows from a flower.", a: "angio" },
];

function SpiroPic({ size }) {
  return (
    <span className="p126-pic p126-svgpic" style={size ? { "--s": size + "px" } : undefined}>
      <svg viewBox="0 0 60 60">
        <rect width="60" height="60" fill="#bae6fd" />
        <g className="p126-sway">
          {[14, 31, 48].map((y) => (
            <g key={y}>
              <rect x="-6" y={y - 6} width="72" height="12" rx="6" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1" />
              <path d={`M-4 ${y - 3} ` + "l5 6 l5 -6 ".repeat(8)} fill="none" stroke="#15803d" strokeWidth="1.6" />
            </g>
          ))}
        </g>
      </svg>
    </span>
  );
}

function SlideClasses() {
  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState(0);
  const [qi, setQi] = useState(0);
  const [msg, setMsg] = useState(null);
  const c = CLS.find((x) => x.k === sel);
  const q = CLUES[qi];
  const ans = (k) => {
    if (!q) return;
    if (k === q.a) {
      setMsg({ bad: false, t: `Correct: ${CLS.find((x) => x.k === k).name}.` });
      setQi(qi + 1);
    } else setMsg({ bad: true, t: "Not quite. Think about land, vascular tissue and seeds." });
  };
  const list = c ? [c.feats, c.adv, c.exc][tab] : [];
  return (
    <>
      <p>All plants belong to Kingdom Plantae, which is divided into five classes. From algae to flowering plants, each class solves the problems of life on land a little better.</p>
      <div className="p126-key"><b>Key idea:</b> Water → damp land → dry land. Vascular tissue, then seeds, then fruits help plants spread.</div>
      <div className="p126-row-c"><div className="p126-q p126-start">Plantae</div></div>
      <div className="p126-pick fill">
        {CLS.map((x) => (
          <button key={x.k} type="button" className={"p126-th" + (sel === x.k ? " on" : "")} style={{ "--c": x.color }}
            onClick={() => { setSel(sel === x.k ? null : x.k); setTab(0); }}>
            {x.k === "thallo" ? <SpiroPic /> : <Pic src={x.imgs[0].src} cap={x.name} />}
            {x.name}
          </button>
        ))}
      </div>

      {c ? (
        <div className="p126-detail" style={{ "--c": c.color }} key={c.k}>
          <h2>{c.name}<span>{c.sub}</span></h2>
          <div className="p126-pills">
            {PILLS.map((p, n) => (
              <span key={p} className={"p126-pill" + (c.has[n] ? " on" : "")} style={{ "--c": c.color, animationDelay: n * 0.08 + "s" }}>
                <i>{c.has[n] ? "✔" : "✘"}</i> {p}
              </span>
            ))}
          </div>
          <div className="p126-row-c" style={{ margin: "10px 0 0" }}>
            {["Salient features", "Advantages", "Exceptions"].map((t, n) => (
              <button key={t} type="button" className={"p126-chip" + (tab === n ? " on" : "")} onClick={() => setTab(n)}>{t}</button>
            ))}
          </div>
          <ul>{list.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="p126-photos">
            {c.k === "thallo"
              ? <figure><SpiroPic size={120} />Spirogyra</figure>
              : c.imgs.map((m) => <figure key={m.cap}><img src={m.src} alt={m.cap} />{m.cap}</figure>)}
          </div>
        </div>
      ) : (
        <p className="p126-hint">Tap a class to see its features, advantages and exceptions.</p>
      )}

      <div className="p126-def">
        <b>Activity 12.9: Which group am I?</b>
        {q ? (
          <>
            <p className="p126-qtext" style={{ fontSize: 15 }}>Clue {qi + 1} of {CLUES.length}: {q.t}</p>
            <div className="p126-row-c">
              {CLS.map((x) => <button key={x.k} type="button" className="p126-chip" onClick={() => ans(x.k)}>{x.name}</button>)}
            </div>
          </>
        ) : (
          <p className="p126-qtext" style={{ fontSize: 15 }}>🎉 All five matched!</p>
        )}
        {msg && <div className={"p126-box" + (msg.bad ? " bad" : "")} style={{ marginTop: 8 }}>{msg.t}</div>}
        {!q && <div className="p126-row-c" style={{ marginTop: 8 }}><button type="button" className="p126-chip on" onClick={() => { setQi(0); setMsg(null); }}>Play again</button></div>}
      </div>
      <div className="p126-meet"><b>Bridging Science and Society:</b> Lichens are a partnership between an alga and a fungus. They are natural indicators of clean air, because they cannot grow where the air is polluted.</div>
    </>
  );
}

/* ============ ACTIVITY 12.6: MOSS ============ */
const MOSS_STEPS = [
  { t: "Collect some moss from a damp wall, rock or tree trunk.", btn: "🧺 Collect the moss", tip: "Take only a small patch and leave the rest to grow." },
  { t: "Observe the moss with a hand lens.", btn: "🔎 Look through the hand lens", tip: "Hold the lens close to your eye and move the moss until it is sharp." },
  { t: "Place the moss in a watch glass.", btn: "🥣 Place in the watch glass" },
  { t: "Put a drop of water on the moss with a dropper.", btn: "💧 Add a drop of water" },
  { t: "Observe it under a dissecting microscope.", btn: "🔬 Observe through the microscope", tip: "A dissecting microscope gives a magnified view of live specimens." },
];

function Tuft({ dry }) {
  const st = [[-14, -20], [-8, -27], [-2, -22], [4, -29], [10, -24], [16, -19], [-11, -13], [7, -15]];
  const lf = dry ? "#ca8a04" : "#65a30d";
  return (
    <g>
      <ellipse cx="1" cy="1" rx="22" ry="4" style={{ fill: dry ? "#8a7a3a" : "#3f6212", transition: "fill 2s" }} />
      {st.map(([x, h], n) => (
        <g key={n} transform={`translate(${x} 0)`}>
          <path d={`M0 0 V${h}`} fill="none" strokeWidth="1.5" strokeLinecap="round" style={{ stroke: dry ? "#a3a34a" : "#4d7c0f", transition: "stroke 2s" }} />
          {[0.35, 0.6, 0.85].map((f, m) => (
            <g key={m} style={{ fill: lf, transition: "fill 2s" }}>
              <ellipse cx="-2.6" cy={h * f} rx="3" ry="1.1" transform={`rotate(-25 -2.6 ${h * f})`} />
              <ellipse cx="2.6" cy={h * f} rx="3" ry="1.1" transform={`rotate(25 2.6 ${h * f})`} />
            </g>
          ))}
          <circle cx="0" cy={h} r="1.6" style={{ fill: lf, transition: "fill 2s" }} />
        </g>
      ))}
    </g>
  );
}

function MossLab({ i }) {
  let wall = "";
  for (let r = 0; r < 8; r++) {
    wall += `M0 ${r * 29}H320`;
    for (let x = r % 2 ? 0 : 20; x < 320; x += 40) wall += `M${x} ${r * 29}v29`;
  }
  const bench = (
    <>
      <rect width="320" height="230" fill="#e2e8f0" />
      <rect y="176" width="320" height="54" fill="#cbd5e1" />
    </>
  );
  if (i === 0)
    return (
      <svg viewBox="0 0 320 230" className="p126-svg p126-appear">
        <rect width="320" height="230" fill="#c08a64" />
        <path d={wall} stroke="#8a5a3a" strokeWidth="2" fill="none" />
        {[[50, 176, 44, 15], [150, 202, 64, 17], [255, 184, 46, 14], [100, 140, 26, 9], [222, 128, 22, 8]].map(([x, y, rx, ry], n) => (
          <g key={n} className={n === 1 ? "p126-blink" : ""}>
            <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#4d7c0f" />
            <ellipse cx={x - 4} cy={y - 2} rx={rx * 0.6} ry={ry * 0.5} fill="#65a30d" />
            <circle cx={x + rx * 0.4} cy={y} r="2" fill="#a3e635" />
          </g>
        ))}
        <text x="14" y="22" fontSize="11" fontWeight="700" fill="#fff7ed">A damp wall with moss</text>
      </svg>
    );
  if (i === 1 || i === 2)
    return (
      <svg viewBox="0 0 320 230" className="p126-svg">
        {bench}
        <ellipse cx="160" cy="180" rx="70" ry="9" fill="#f8fafc" stroke="#94a3b8" />
        <g transform="translate(160 178) scale(2.4)"><Tuft /></g>
        {i === 2 && (
          <g className="p126-lensin">
            <clipPath id="mlens"><circle cx="160" cy="118" r="44" /></clipPath>
            <circle cx="160" cy="118" r="44" fill="#e0f2fe" opacity=".55" />
            <g clipPath="url(#mlens)"><g transform="translate(160 178) scale(5.2)"><Tuft /></g></g>
            <circle cx="160" cy="118" r="44" fill="none" stroke="#475569" strokeWidth="6" />
            <path d="M192 150 L228 190" stroke="#334155" strokeWidth="9" strokeLinecap="round" />
          </g>
        )}
      </svg>
    );
  if (i === 3 || i === 4)
    return (
      <svg viewBox="0 0 320 230" className="p126-svg">
        {bench}
        <path d="M70 150 Q82 200 160 204 Q238 200 250 150" fill="rgba(224,242,254,.5)" stroke="#38bdf8" strokeWidth="3" />
        {i >= 4 && <path className="p126-appear" d="M90 172 Q160 192 230 172 Q226 198 160 202 Q94 198 90 172Z" fill="#7dd3fc" opacity=".75" />}
        <g transform="translate(160 190)">
          <g className="p126-mv" style={{ transform: i >= 4 ? "scale(2.2,1.9)" : "scale(1.5)", transitionDuration: "2.5s" }}><Tuft dry={i < 4} /></g>
        </g>
        <ellipse cx="160" cy="150" rx="90" ry="12" fill="none" stroke="#38bdf8" strokeWidth="3" />
        {i === 3 && (
          <g className="p126-appear">
            <ellipse cx="160" cy="26" rx="12" ry="10" fill="#334155" />
            <rect x="154" y="30" width="12" height="40" rx="5" fill="#94a3b8" />
            <path d="M156 70 L160 96 L164 70Z" fill="#cbd5e1" />
            <circle className="p126-drip" cx="160" cy="104" r="3.5" fill="#38bdf8" style={{ animationDuration: "1.4s" }} />
          </g>
        )}
      </svg>
    );
  return (
    <svg viewBox="0 0 320 230" className="p126-svg p126-appear">
      {bench}
      <rect x="90" y="206" width="140" height="12" rx="5" fill="#475569" />
      <rect x="195" y="60" width="12" height="148" fill="#64748b" />
      <rect x="130" y="56" width="75" height="14" rx="5" fill="#64748b" />
      <rect x="118" y="36" width="44" height="46" rx="8" fill="#334155" />
      <rect x="122" y="10" width="12" height="30" rx="3" fill="#0f172a" />
      <rect x="146" y="10" width="12" height="30" rx="3" fill="#0f172a" />
      <rect x="132" y="82" width="16" height="28" rx="3" fill="#0f172a" />
      <rect x="100" y="172" width="90" height="8" rx="2" fill="#94a3b8" />
      <ellipse cx="140" cy="170" rx="30" ry="5" fill="rgba(186,230,253,.7)" stroke="#38bdf8" />
      <g transform="translate(140 170) scale(.7)"><Tuft /></g>
      <circle cx="140" cy="194" r="6" fill="#fde047" className="p126-blink" />
    </svg>
  );
}

function SlideMoss() {
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const n = MOSS_STEPS.length;
  const fin = i === n;
  const s = MOSS_STEPS[i];
  const eye = i === 2 || fin;
  return (
    <>
      <p>Bryophytes such as mosses grow on damp ground. Do the activity yourself: tap the glowing button for each step.</p>
      <div className="p126-dots">
        {MOSS_STEPS.map((_, x) => <span key={x} className={x < i ? "done" : x === i ? "now" : ""} />)}
      </div>
      <div className="p126-bench">
        <div className="p126-scene"><MossLab i={i} /></div>
        {eye && (
          <div className="p126-eyewrap">
            <div className="p126-eye">
              <img src={mosses} alt="Moss magnified" className="p126-eyeimg"
                style={{ filter: `blur(${fin ? 0 : 3}px)`, transform: `scale(${fin ? 2.2 : 1.5})` }} />
            </div>
            <small>{fin ? "Through the dissecting microscope" : "Through the hand lens"}</small>
          </div>
        )}
      </div>

      {fin ? (
        <div className="p126-box">
          🎉 <b>Activity complete!</b> You saw tiny stalks covered in small leaf-like parts, held to the ground by root-like threads called rhizoids.
          <div className="p126-row-c" style={{ marginTop: 8 }}>
            <button type="button" className="p126-chip" onClick={() => setShow(!show)}>How do they differ from the leaves around you?</button>
            <button type="button" className="p126-chip on" onClick={() => { setI(0); setShow(false); }}>Do it again</button>
          </div>
          {show && <div className="p126-def" style={{ marginTop: 8 }}>Moss has only tiny leaf-like parts and no vascular tissue, so there are no veins carrying water and food. Usual leaves, such as a rose leaf, are bigger and have veins. Mosses stay small and close to damp ground and need water to reproduce, which is why they are called amphibians of the plant kingdom.</div>}
        </div>
      ) : (
        <div className="p126-def">
          <b>Step {i + 1} of {n}:</b> {s.t}
          {s.tip && <div style={{ marginTop: 4 }}>💡 {s.tip}</div>}
          <div className="p126-row-c" style={{ marginTop: 8 }}>
            <button type="button" className="p126-chip" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
            <button type="button" className="p126-chip on p126-go" onClick={() => setI(i + 1)}>{s.btn}</button>
          </div>
        </div>
      )}
    </>
  );
}

/* ============ ACTIVITIES 12.7 AND 12.8 ============ */
function StemSection({ kind, hi }) {
  const xc = hi === "xylem" ? "p126-pulse2" : "";
  const pc = hi === "phloem" ? "p126-pulse2" : "";
  const ring = Array.from({ length: 8 }, (_, n) => {
    const a = (n * Math.PI) / 4;
    return { x: 100 + 52 * Math.cos(a), y: 100 + 52 * Math.sin(a), deg: n * 45 };
  });
  return (
    <svg viewBox="0 0 200 200" style={{ width: "100%", height: "100%", display: "block" }}>
      <circle cx="100" cy="100" r="98" fill="#f1f5f9" />
      <circle cx="100" cy="100" r="86" fill="#86efac" stroke="#15803d" strokeWidth="3" />
      <circle cx="100" cy="100" r="76" fill="#d9f99d" />
      {kind === "fern" ? (
        <>
          <circle cx="100" cy="100" r="46" fill="#bef264" stroke="#65a30d" strokeWidth="2" />
          <circle cx="100" cy="100" r="38" fill="#f9a8d4" className={pc} />
          <path className={xc} d="M100 74 Q124 80 126 100 Q124 122 100 126 Q76 120 74 100 Q76 80 100 74Z" fill="#fde047" />
          {[[92, 92], [108, 90], [100, 104], [90, 112], [110, 112]].map(([x, y], n) => <circle key={n} cx={x} cy={y} r="3.5" fill="#fff" opacity=".85" />)}
        </>
      ) : (
        <>
          <circle cx="100" cy="100" r="32" fill="#ecfccb" stroke="#a3e635" />
          {[[92, 92], [108, 96], [100, 110], [88, 106], [112, 108], [100, 90]].map(([x, y], n) => <circle key={n} cx={x} cy={y} r="4" fill="none" stroke="#bef264" />)}
          {ring.map((b, n) => (
            <g key={n} transform={`translate(${b.x} ${b.y}) rotate(${b.deg})`}>
              <ellipse cx="9" cy="0" rx="6" ry="8" fill="#f9a8d4" className={pc} />
              <ellipse cx="-3" cy="0" rx="7" ry="6" fill="#fde047" className={xc} />
              <circle cx="-3" cy="0" r="2" fill="#fff" opacity=".85" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

function StemLab() {
  const [kind, setKind] = useState("fern");
  const [st, setSt] = useState(0);
  const [hi, setHi] = useState(null);
  const [seen, setSeen] = useState({});
  const fern = kind === "fern";
  const go = () => {
    if (st === 0) setSt(1);
    else if (st === 1) { setSt(2); setSeen((s) => ({ ...s, [kind]: true })); }
    else { setKind(fern ? "sun" : "fern"); setSt(0); setHi(null); }
  };
  const label = st === 0 ? "✂ Cut a thin slice" : st === 1 ? "🔬 View under the microscope" : seen.fern && seen.sun ? "↺ Start again" : "➡ Try the other stem";
  const msg = st === 0 ? "Take the stem and cut a very thin cross section with a blade." : st === 1 ? "Place the thin slice on a slide, add a cover slip and put it under the microscope." : "Tap Xylem or Phloem to light them up.";
  const frond = (d, k) => <path key={k} d={d} stroke="#16a34a" strokeWidth="7" strokeDasharray="1.5 3" fill="none" strokeLinecap="round" />;
  return (
    <>
      <p>Compare the cross section of a fern stem with that of a sunflower stem. Pick a stem and follow the steps.</p>
      <div className="p126-row-c">
        <button type="button" className={"p126-chip" + (fern ? " on" : "")} onClick={() => { setKind("fern"); setSt(0); setHi(null); }}>Fern stem</button>
        <button type="button" className={"p126-chip" + (!fern ? " on" : "")} onClick={() => { setKind("sun"); setSt(0); setHi(null); }}>Sunflower stem</button>
      </div>
      <div className="p126-bench">
        <div className="p126-scene">
          <svg viewBox="0 0 320 230" className="p126-svg" key={kind}>
            <rect width="320" height="230" fill="#f0f9ff" />
            <ellipse cx="100" cy="204" rx="60" ry="8" fill="#a16207" opacity=".5" />
            <rect x="93" y="132" width="14" height="72" fill="#4d7c0f" />
            <g className="p126-mv" style={{ transform: st >= 1 ? "translate(0,-10px)" : "none" }}>
              <rect x="93" y="62" width="14" height="64" fill="#65a30d" />
              {fern ? (
                <>{frond("M100 62 Q82 38 52 38", 1)}{frond("M100 62 Q118 38 148 38", 2)}{frond("M100 62 V26", 3)}</>
              ) : (
                <>
                  <ellipse cx="78" cy="96" rx="16" ry="7" fill="#22c55e" transform="rotate(-20 78 96)" />
                  <ellipse cx="122" cy="84" rx="16" ry="7" fill="#22c55e" transform="rotate(20 122 84)" />
                  {Array.from({ length: 10 }, (_, n) => <ellipse key={n} cx="100" cy="36" rx="5" ry="12" fill="#facc15" transform={`rotate(${n * 36} 100 52)`} />)}
                  <circle cx="100" cy="52" r="11" fill="#78350f" />
                </>
              )}
            </g>
            {st === 1 && (
              <g className="p126-blade">
                <rect x="2" y="124" width="36" height="14" rx="4" fill="#334155" />
                <path d="M38 126 L150 130 L150 134 L38 138Z" fill="#cbd5e1" stroke="#64748b" />
              </g>
            )}
            <rect x="200" y="176" width="90" height="26" rx="3" fill="rgba(186,230,253,.55)" stroke="#38bdf8" />
            {st >= 1 && <ellipse className="p126-slicemove" cx="245" cy="186" rx="14" ry="3" fill={fern ? "#bef264" : "#d9f99d"} stroke="#4d7c0f" />}
            <text x="206" y="216" fontSize="9" fill="#475569">glass slide</text>
          </svg>
        </div>
        {st === 2 && (
          <div className="p126-eyewrap">
            <div className="p126-eye"><StemSection kind={kind} hi={hi} /></div>
            <small>Cross section under the microscope</small>
          </div>
        )}
      </div>
      {st === 2 && (
        <div className="p126-row-c">
          <button type="button" className={"p126-chip" + (hi === "xylem" ? " on" : "")} onClick={() => setHi(hi === "xylem" ? null : "xylem")}>🟡 Xylem</button>
          <button type="button" className={"p126-chip" + (hi === "phloem" ? " on" : "")} onClick={() => setHi(hi === "phloem" ? null : "phloem")}>🌸 Phloem</button>
        </div>
      )}
      {hi && <div className="p126-def">{hi === "xylem" ? <><b>Xylem:</b> carries water and minerals up through the plant.</> : <><b>Phloem:</b> carries food made in the leaves to all parts of the plant.</>}</div>}
      <div className="p126-def">
        <b>{st === 2 ? "Observe" : "Step " + (st + 1) + " of 2"}:</b> {msg}
        <div className="p126-row-c" style={{ marginTop: 8 }}>
          <button type="button" className="p126-chip on p126-go" onClick={go}>{label}</button>
        </div>
      </div>
      {seen.fern && seen.sun && (
        <div className="p126-box">
          <b>What is different?</b> In the fern stem the xylem sits in the middle with the phloem around it. In the sunflower stem many separate bundles of xylem and phloem are arranged in a ring around the pith. Both have vascular tissue, so both can carry water and food to all parts.
        </div>
      )}
    </>
  );
}

const SHAPES = {
  par: { body: "M4 40 Q60 22 116 40 Q60 58 4 40Z", main: ["M6 40 H114", "M10 35 Q60 28 108 38", "M10 45 Q60 52 108 42", "M16 31 Q60 25 100 36", "M16 49 Q60 55 100 44"], net: [] },
  ovate: { body: "M6 40 Q22 10 62 14 Q104 18 114 40 Q104 62 62 66 Q22 70 6 40Z", main: ["M6 40 H114", "M28 40 L44 20", "M28 40 L44 60", "M52 40 L70 18", "M52 40 L70 62", "M78 40 L94 24", "M78 40 L94 56"], net: ["M36 30 L52 34", "M36 50 L52 46", "M60 28 L74 36", "M60 52 L74 44", "M84 32 L98 38", "M84 48 L98 42", "M44 20 L60 24", "M44 60 L60 56"] },
  heart: { body: "M60 74 C20 62 2 36 20 20 C36 6 54 16 60 30 C66 16 84 6 100 20 C118 36 100 62 60 74Z", main: ["M60 74 V26", "M60 66 L28 34", "M60 66 L92 34", "M60 54 L34 26", "M60 54 L86 26"], net: ["M60 60 L40 56", "M60 60 L80 56", "M60 42 L44 40", "M60 42 L76 40", "M44 40 L34 32", "M76 40 L86 32"] },
  lance: { body: "M4 40 Q40 6 116 40 Q40 74 4 40Z", main: ["M4 40 H116", "M24 40 L40 22", "M24 40 L40 58", "M46 40 L66 22", "M46 40 L66 58", "M70 40 L90 28", "M70 40 L90 52"], net: ["M34 31 L46 36", "M34 49 L46 44", "M56 28 L68 34", "M56 52 L68 46", "M80 32 L92 37", "M80 48 L92 43"] },
};
const LEAVES = [
  { id: "grass", name: "Grass", sh: "par", k: 0.55, fill: "#86efac", g: "mono" },
  { id: "maize", name: "Maize", sh: "par", k: 1.3, fill: "#4ade80", g: "mono" },
  { id: "paddy", name: "Paddy", sh: "par", k: 0.8, fill: "#a3e635", g: "mono" },
  { id: "rose", name: "Rose", sh: "ovate", k: 1, fill: "#22c55e", g: "di" },
  { id: "peepal", name: "Peepal", sh: "heart", k: 1, fill: "#4ade80", g: "di" },
  { id: "mango", name: "Mango", sh: "lance", k: 1, fill: "#16a34a", g: "di" },
];

function LeafSvg({ l, glow }) {
  const S = SHAPES[l.sh];
  return (
    <svg viewBox="0 0 120 80" className="p126-leaf">
      <g transform={`translate(0 ${40 * (1 - l.k)}) scale(1 ${l.k})`}>
        <path d={S.body} fill={l.fill} stroke="#15803d" strokeWidth="1.5" />
        {S.main.map((d) => <path key={d} d={d} pathLength="1" fill="none" stroke="#14532d" strokeWidth="1.5" strokeLinecap="round" className={glow ? "p126-vein" : ""} />)}
        {S.net.map((d) => <path key={d} d={d} pathLength="1" fill="none" stroke="#166534" strokeWidth="0.9" strokeLinecap="round" className={glow ? "p126-vein" : ""} />)}
      </g>
    </svg>
  );
}

function LeafLab() {
  const [sel, setSel] = useState(null);
  const [placed, setPlaced] = useState({});
  const [msg, setMsg] = useState(null);
  const cur = LEAVES.find((l) => l.id === sel);
  const left = LEAVES.filter((l) => !placed[l.id]);
  const drop = (g) => {
    if (!cur) { setMsg({ bad: true, t: "Pick a leaf first." }); return; }
    if (cur.g === g) {
      setPlaced((p) => ({ ...p, [cur.id]: true }));
      setMsg({ bad: false, t: `Right! ${cur.name} has ${g === "mono" ? "parallel veins, so it is a monocot" : "a net of veins, so it is a dicot"}.` });
      setSel(null);
    } else setMsg({ bad: true, t: `Look at the veins of ${cur.name} again. Do they run side by side or branch like a net?` });
  };
  return (
    <>
      <p>Activity 12.8: collect different leaves and observe their shape and venation. Then group them as monocots or dicots.</p>
      <div className="p126-pick">
        {left.map((l) => (
          <button key={l.id} type="button" className={"p126-th" + (sel === l.id ? " on" : "")} onClick={() => { setSel(l.id); setMsg(null); }}>
            <LeafSvg l={l} />{l.name}
          </button>
        ))}
      </div>
      {cur ? (
        <div className="p126-ask">
          <div className="p126-bigleaf"><LeafSvg l={cur} glow key={cur.id} /></div>
          <div>
            <b>{cur.name} leaf</b>
            <p>Follow the veins. Do they run side by side, or branch like a net?</p>
          </div>
        </div>
      ) : left.length > 0 ? <p className="p126-hint">Tap a leaf to observe its veins, then tap the right box.</p> : null}
      <div className="p126-bins">
        {[["mono", "Parallel veins", "Monocot"], ["di", "Net veins", "Dicot"]].map(([g, a, b]) => (
          <button key={g} type="button" className="p126-bin" onClick={() => drop(g)}>
            <b>{a}</b><small>{b}</small>
            <div className="p126-in">{LEAVES.filter((l) => placed[l.id] && l.g === g).map((l) => <LeafSvg key={l.id} l={l} />)}</div>
          </button>
        ))}
      </div>
      {msg && <div className={"p126-box" + (msg.bad ? " bad" : "")}>{msg.t}</div>}
      {left.length === 0 && (
        <div className="p126-box">
          🎉 <b>All leaves sorted!</b> Monocots, such as grass, have one seed leaf and parallel veins. Dicots, such as rose, have two seed leaves and net-like veins.
          <div className="p126-row-c" style={{ marginTop: 8 }}><button type="button" className="p126-chip on" onClick={() => { setPlaced({}); setMsg(null); }}>Sort again</button></div>
        </div>
      )}
    </>
  );
}

function SlideStems() {
  const [tab, setTab] = useState(0);
  return (
    <>
      <div className="p126-row-c">
        <button type="button" className={"p126-chip" + (tab === 0 ? " on" : "")} onClick={() => setTab(0)}>Activity 12.7: Compare stems</button>
        <button type="button" className={"p126-chip" + (tab === 1 ? " on" : "")} onClick={() => setTab(1)}>Activity 12.8: Sort leaves</button>
      </div>
      {tab === 0 ? <StemLab /> : <LeafLab />}
    </>
  );
}
const LAB = {
  monera: {
    tab: "Activity 12.4", title: "Observe bacteria",
    steps: [
      { t: "Take the permanent slide of bacteria from the slide box.", btn: "🖐 Pick up the slide", tip: "Hold the slide by its edges." },
      { t: "Place the slide on the microscope stage.", btn: "⬇ Place on stage", tip: "Keep the specimen over the hole in the stage." },
      { t: "Look through the eyepiece and turn the focus knob until the picture is clear (low power).", btn: "🔧 Turn the focus knob", tip: "Always start with low power." },
      { t: "Switch to the high-power lens to see the bacteria larger.", btn: "🔍 Switch to high power", tip: "Use only the fine focus now." },
      { t: "Observe the bacteria through the eyepiece and compare them with the figure in your book.", btn: "🔬 Focus and observe", tip: "Bacteria are very small, so you see them only under high power." },
    ],
  },
  protista: {
    tab: "Activity 12.5", title: "Pond water / hay infusion",
    steps: [
      { t: "Take a small sample of grass or hay and put it in the beaker.", btn: "🌾 Add grass to the beaker", tip: "Fill about one fourth of the beaker." },
      { t: "Add water to the beaker.", btn: "💧 Pour in water" },
      { t: "Keep the beaker in a warm place for a few days.", btn: "☀️ Wait a few days", tip: "The water turns cloudy as tiny organisms multiply." },
      { t: "Put one drop of the water on a clean glass slide.", btn: "🧪 Place a drop", tip: "Use a dropper." },
      { t: "Cover the drop with a cover slip.", btn: "🪟 Lower the cover slip", tip: "Lower it slowly so no air bubbles are trapped." },
      { t: "Place the slide on the microscope stage.", btn: "⬇ Place on stage" },
      { t: "Focus the microscope and observe the moving cells.", btn: "🔬 Focus and observe" },
    ],
  },
};

function Scope({ pos, spin, hi, lit }) {
  const mv = pos === "box" ? "translate(-92px,57px)" : pos === "lift" ? "translate(-20px,-22px)" : "translate(0,0)";
  return (
    <svg viewBox="0 0 320 230" className="p126-svg">
      <rect x="15" y="195" width="60" height="22" rx="4" fill="#e2e8f0" stroke="#94a3b8" />
      <text x="45" y="210" fontSize="9" textAnchor="middle" fill="#475569">slide box</text>
      <polygon points="130,188 160,188 150,153 140,153" fill="#fde047" style={{ opacity: lit ? 0.85 : 0, transition: "opacity .6s" }} />
      <rect x="90" y="205" width="120" height="14" rx="5" fill="#475569" />
      <path d="M190 205 V95 Q190 52 150 52" stroke="#64748b" strokeWidth="14" fill="none" strokeLinecap="round" />
      <rect x="128" y="28" width="26" height="72" rx="6" fill="#334155" />
      <rect x="132" y="14" width="18" height="16" rx="3" fill="#0f172a" />
      <rect x="134" y="100" width="14" height="34" rx="3" fill="#0f172a" className="p126-mv"
        style={{ transformOrigin: "141px 100px", transform: `scaleY(${hi ? 1 : 0.6})` }} />
      <rect x="100" y="145" width="90" height="8" rx="2" fill="#94a3b8" />
      <g className="p126-mv" style={{ transform: mv }}>
        <rect x="121" y="137" width="40" height="8" rx="1" fill="#bae6fd" stroke="#0284c7" />
        <circle cx="141" cy="141" r="2.5" fill="#7c3aed" />
      </g>
      <g className="p126-mv" style={{ transformOrigin: "205px 150px", transform: spin ? "rotate(720deg)" : "rotate(0deg)", transitionDuration: "1.4s" }}>
        <circle cx="205" cy="150" r="10" fill="#0ea5e9" />
        <line x1="205" y1="150" x2="205" y2="142" stroke="#fff" strokeWidth="2" />
      </g>
    </svg>
  );
}
const GRASS = ["#166534", "#15803d", "#22c55e", "#4d7c0f", "#a3a34a"];
const BLADES = Array.from({ length: 20 }, (_, n) => {
  const x = 118 + n * 4.6;
  const h = 34 + ((n * 37) % 32);          // different heights
  const lean = ((n * 53) % 28) - 14;       // different bends
  const tip = Math.max(116, Math.min(204, x + lean));
  return {
    d: `M${x} 203 Q${x + lean * 0.2} ${203 - h * 0.55} ${tip} ${203 - h} Q${x + lean * 0.2 + 4} ${203 - h * 0.5} ${x + 4.5} 203 Z`,
    f: GRASS[n % 5],
  };
});
function Beaker({ i }) {
  return (
    <svg viewBox="0 0 320 230" className="p126-svg">
      <defs><clipPath id="bk"><rect x="112" y="60" width="96" height="145" /></clipPath></defs>
      <g clipPath="url(#bk)">
        <rect x="112" y="105" width="96" height="100" className="p126-mv"
          style={{ transformOrigin: "160px 205px", transform: `scaleY(${i >= 2 ? 1 : 0})`, fill: i >= 3 ? "#a3b86c" : "#7dd3fc", transition: "transform 1s, fill 2.5s" }} />
      </g>
      <g className="p126-mv" style={{ opacity: i >= 1 ? 1 : 0, transform: i >= 1 ? "translateY(0)" : "translateY(-90px)", transitionDuration: "1s" }}>
        {BLADES.map((b, n) => <path key={n} d={b.d} fill={b.f} opacity="0.95" />)}
      </g>
      <path d="M110 60 V190 Q110 205 125 205 H195 Q210 205 210 190 V60" fill="none" stroke="#64748b" strokeWidth="4" />
      <text x="260" y="70" fontSize="34" className={i === 2 || i === 3 ? "p126-sun" : ""} style={{ opacity: i >= 2 ? 1 : 0 }}>☀️</text>
      {i >= 3 && <text x="160" y="40" fontSize="12" textAnchor="middle" fontWeight="700" fill="#475569">A few days later: cloudy water</text>}
    </svg>
  );
}

function SlideBench({ i }) {
  return (
    <svg viewBox="0 0 320 230" className="p126-svg">
      <rect x="70" y="140" width="180" height="50" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
      <circle cx="160" cy="165" r="16" className="p126-mv" fill="#7dd3fc" stroke="#0ea5e9"
        style={{ transformOrigin: "160px 165px", transform: `scale(${i >= 4 ? 1 : 0})` }} />
      <rect x="130" y="148" width="60" height="34" rx="2" fill="rgba(255,255,255,.55)" stroke="#475569" className="p126-mv"
        style={{ opacity: i >= 4 ? 1 : 0, transform: i >= 5 ? "translateY(0)" : "translateY(-50px)", transitionDuration: "1s" }} />
      {i === 3 && (
        <g className="p126-bob">
          <rect x="155" y="40" width="10" height="50" rx="4" fill="#64748b" />
          <path d="M160 90 L156 112 L164 112 Z" fill="#94a3b8" />
          <circle cx="160" cy="122" r="5" fill="#38bdf8" />
        </g>
      )}
    </svg>
  );
}

const ORG = [
  { s: amoeba, top: "18%", left: "20%", d: "5s" },
  { s: paramecium, top: "52%", left: "55%", d: "4s" },
  { s: euglena, top: "60%", left: "15%", d: "6s" },
  { s: chlamydomonas, top: "22%", left: "58%", d: "3.5s" },
];

function SlideCloser() {
  const [k, setK] = useState("monera");
  const [i, setI] = useState(0);
  const lab = LAB[k];
  const n = lab.steps.length;
  const fin = i === n;
  const s = lab.steps[i];

  const pick = (key) => { setK(key); setI(0); };
  const mon = k === "monera";

  let scene;
  if (mon) scene = <Scope pos={i === 0 ? "box" : i === 1 ? "lift" : "on"} spin={i >= 3} hi={i >= 4} lit={i >= 2} />;
  else if (i <= 2) scene = <Beaker i={i} />;
  else if (i <= 5) scene = <SlideBench i={i} />;
  else scene = <Scope pos="on" spin={fin} hi={false} lit />;

  const showEye = mon ? i >= 2 : i >= 6;
  const blur = mon ? (i >= 5 ? 0 : i >= 3 ? 4 : 10) : fin ? 0 : 10;
  const zoom = mon && i >= 4 ? 2.2 : 1;

  return (
    <>
      <p>Do the activity yourself. Tap the glowing button to perform each step on the apparatus.</p>
      <div className="p126-row-c">
        {Object.keys(LAB).map((key) => (
          <button key={key} type="button" className={"p126-chip" + (k === key ? " on" : "")} onClick={() => pick(key)}>{LAB[key].tab}</button>
        ))}
      </div>
      <div className="p126-dots">
        {lab.steps.map((_, x) => <span key={x} className={x < i ? "done" : x === i ? "now" : ""} />)}
      </div>

      <div className="p126-bench">
        <div className="p126-scene">{scene}</div>
        {showEye && (
          <div className="p126-eyewrap">
            <div className="p126-eye">
              {mon ? (
                <img src={monera} alt="Bacteria under the microscope" className="p126-eyeimg"
                  style={{ filter: `blur(${blur}px)`, transform: `scale(${zoom})` }} />
              ) : (
                <div className="p126-eyein" style={{ filter: `blur(${blur}px)` }}>
                  {ORG.map((o, x) => (
                    <img key={x} src={o.s} alt="" className="p126-org" style={{ top: o.top, left: o.left, animationDuration: o.d }} />
                  ))}
                </div>
              )}
            </div>
            <small>View through the eyepiece</small>
          </div>
        )}
      </div>

      {fin ? (
        <div className="p126-box">
          🎉 <b>Activity complete!</b>{" "}
          {mon ? "Bacteria are tiny, single-celled and have no true nucleus." : "You saw tiny single-celled organisms moving in the pond water: Amoeba, Paramecium, Euglena and Chlamydomonas."}
          
          <div className="p126-row-c" style={{ marginTop: 8 }}>
            <button type="button" className="p126-chip on" onClick={() => setI(0)}>Do it again</button>
          </div>
        </div>
      ) : (
        <div className="p126-def">
          <b>Step {i + 1} of {n}:</b> {s.t}
          {s.tip && <div style={{ marginTop: 4 }}>💡 {s.tip}</div>}
          <div className="p126-row-c" style={{ marginTop: 8 }}>
            <button type="button" className="p126-chip" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
            <button type="button" className="p126-chip on p126-go" onClick={() => setI(i + 1)}>{s.btn}</button>
          </div>
        </div>
      )}
    </>
  );
}

/* ============ INVERTEBRATES: DATA ============ */
const LEVELS = [
  { n: "Cellular", d: "Cells work mostly on their own. There are no true tissues." },
  { n: "Tissue", d: "Similar cells join to form tissues that do one job together." },
  { n: "Organ", d: "Different tissues join to form organs." },
  { n: "Organ system", d: "Organs work together as systems, such as the digestive system." },
];

const INV = [
  {
    k: "pori", name: "Porifera", sub: "Pore-bearers (sponges)", color: "#d97706", img: sponge, lvl: 0,
    hab: "Water (marine)", skel: "none", skelTxt: "No skeleton", skelSay: "no skeleton",
    facts: ["Body has many pores through which water flows continuously", "Water brings food and oxygen to each cell and carries waste away", "Low organisation: cells are not grouped into true tissues", "Fixed in one place, so they depend on moving water"],
  },
  {
    k: "cnid", name: "Cnidaria", sub: "Hydra, jellyfish, corals", color: "#0ea5e9", img: jellyfish, lvl: 1,
    hab: "Water (fresh and marine)", skel: "none", skelTxt: "No skeleton", skelSay: "no skeleton",
    facts: ["Tissue-level organisation: cells form specialised tissues", "Tentacles help capture prey", "A single opening takes in food and removes waste", "Examples: Hydra, jellyfish, corals"],
  },
  {
    k: "platy", name: "Platyhelminthes", sub: "Flatworms", color: "#a855f7", img: flatworm, lvl: 2,
    hab: "Water / inside a host", skel: "none", skelTxt: "No skeleton", skelSay: "no skeleton",
    facts: ["Bilateral symmetry: the body splits into two halves along one plane", "Distinct head-tail and front-back ends allow directional movement", "Organ-level organisation, but still a single opening for food and waste", "Parasitic forms use hooks and suckers to stick to the host"],
  },
  {
    k: "nema", name: "Nematoda", sub: "Roundworms", color: "#16a34a", img: roundworm, lvl: 3,
    hab: "Soil / water / inside a host", skel: "none", skelTxt: "No skeleton", skelSay: "no skeleton",
    facts: ["Long, cylindrical body", "Two openings: a mouth and an anus", "Organ system level (digestive system)", "Male and female worms are separate"],
  },
  {
    k: "anne", name: "Annelida", sub: "Segmented worms", color: "#e11d48", img: earthworm, lvl: 3,
    hab: "Moist soil / water", skel: "none", skelTxt: "No skeleton", skelSay: "no skeleton",
    facts: ["Cylindrical body divided into segments", "Muscles help in movement", "A nerve cord controls and coordinates the body", "A body cavity is present"],
  },
  {
    k: "arth", name: "Arthropoda", sub: "Insects, crabs, spiders", color: "#b45309", img: arthropod, lvl: 3,
    hab: "Land / water", skel: "exo", skelTxt: "Exoskeleton", skelSay: "an exoskeleton: a hard covering outside the body",
    facts: ["Jointed appendages (arthro = limbs, poda = appendages)", "Segmented body, with segments specialised for different jobs", "Hard outer exoskeleton protects and supports the body", "Helps them survive in both dry and wet environments"],
  },
  {
    k: "moll", name: "Mollusca", sub: "Snails, squids, octopuses", color: "#0d9488", img: mollusc, lvl: 3,
    hab: "Water / moist land", skel: "exo", skelTxt: "Exoskeleton", skelSay: "an exoskeleton: a hard shell outside the body",
    facts: ["Soft body, often protected by a shell", "Body has a distinct head, a muscular foot and a hump", "Organ system level of organisation", "The basic body plan is modified in different ways"],
  },
  {
    k: "echi", name: "Echinodermata", sub: "Starfish, sea urchins", color: "#ea580c", img: starfish, lvl: 3,
    hab: "Marine water", skel: "endo", skelTxt: "Endoskeleton", skelSay: "an endoskeleton: a hard framework inside the body",
    facts: ["Spiny skin (echinos = spiny, derma = skin)", "Internal skeleton made of calcium carbonate", "No notochord, but the internal skeleton protects and supports the body", "Shows a shift towards internal skeletal support"],
  },
];

/* ============ SLIDE 1: LADDER ============ */
function SlideLadder() {
  const [sel, setSel] = useState(null);
  const [show, setShow] = useState(false);
  const c = INV.find((x) => x.k === sel);
  const idx = c ? INV.indexOf(c) : -1;
  const next = () => { setSel(INV[(idx + 1) % INV.length].k); setShow(false); };
  return (
    <>
      <p>Invertebrates are animals without a backbone. Tap a phylum, or keep pressing the glowing button, and watch how far up the ladder of organisation each one climbs.</p>
      <div className="p126-key"><b>Key idea:</b> Cells → tissues → organs → organ systems. More organisation means better feeding, movement and protection.</div>

      <div className="p126-pick fill inv-big">
        {INV.map((x) => (
          <button key={x.k} type="button" className={"p126-th" + (sel === x.k ? " on" : "")} style={{ "--c": x.color }}
            onClick={() => { setSel(sel === x.k ? null : x.k); setShow(false); }}>
            <Pic src={x.img} cap={x.name} />
            {x.name}
          </button>
        ))}
      </div>
      <div className="p126-row-c">
        <button type="button" className="p126-chip on p126-go" onClick={next}>{c ? "Next phylum ➜" : "Start climbing ➜"}</button>
      </div>

      <div className="inv-wrap">
        <div className="inv-ladder" style={c ? { "--c": c.color } : undefined}>
          <small className="inv-lt">Level of organisation</small>
          {[3, 2, 1, 0].map((l) => (
            <div key={l} className={"inv-rung" + (c && l <= c.lvl ? " lit" : "")}>
              <span>{LEVELS[l].n}</span>
              {c && l === c.lvl && <span className="inv-mark inv-mini" key={c.k}><Pic src={c.img} cap={c.name} /></span>}
            </div>
          ))}
        </div>

        <div className="inv-main">
          {c ? (
            <div className="p126-detail" style={{ "--c": c.color }} key={c.k}>
              <h2>{c.name}<span>{c.sub}</span></h2>
              <div className="p126-pills">
                <span className="p126-pill on" style={{ "--c": c.color }}><i>🌊</i> {c.hab}</span>
                <span className="p126-pill on" style={{ "--c": c.color, animationDelay: ".1s" }}><i>🪜</i> {LEVELS[c.lvl].n}</span>
                <span className="p126-pill on" style={{ "--c": c.color, animationDelay: ".2s" }}><i>🦴</i> {c.skelTxt}</span>
              </div>
              <ul>{c.facts.map((t) => <li key={t}>{t}</li>)}</ul>
              <div className="p126-photos"><figure><img src={c.img} alt={c.name} />{c.name}</figure></div>
            </div>
          ) : (
            <p className="p126-hint">Tap a phylum to light up its rung on the ladder.</p>
          )}
        </div>
      </div>

      {c && <div className="p126-def"><b>{LEVELS[c.lvl].n} level:</b> {LEVELS[c.lvl].d}</div>}

      <div className="p126-ponder">
        <b>Think:</b> Do you think a sponge would be able to survive on land? Why or why not?
        <div className="p126-row-c" style={{ marginTop: 8 }}>
          <button type="button" className="p126-chip" onClick={() => setShow(!show)}>{show ? "Hide answer" : "Show answer"}</button>
        </div>
        {show && <div style={{ marginTop: 8 }}>No. A sponge is fixed in one place and depends on water flowing through its pores to bring food and oxygen and to carry waste away. It has no tissues or organs to make up for this on land.</div>}
      </div>
    </>
  );
}

/* ============ SLIDE 2: BODY PLANS IN ACTION ============ */
function SpongeSvg({ blocked }) {
  const ys = [120, 150, 180];
  const left = [[104, 120], [102, 150], [103, 180]];
  const right = [[216, 125], [217, 150], [215, 175]];
  return (
    <svg viewBox="0 0 320 230" className="p126-svg">
      <rect width="320" height="230" fill="#bae6fd" />
      <rect y="206" width="320" height="24" fill="#a16207" />
      <path d="M104 208 Q94 130 114 84 H206 Q226 130 216 208Z" fill="#f59e0b" stroke="#b45309" strokeWidth="3" />
      <path d="M128 208 Q122 140 130 90 H190 Q198 140 192 208Z" fill="#fde68a" />
      <ellipse cx="160" cy="84" rx="46" ry="9" fill="#92400e" />
      <ellipse cx="160" cy="86" rx="30" ry="5" fill="#fde68a" />
      {[...left, ...right].map(([x, y], n) => (
        <ellipse key={n} cx={x} cy={y} rx="3.6" ry="2.6" fill={blocked ? "#64748b" : "#78350f"} />
      ))}
      {!blocked && ys.map((y, n) =>
        [0, 1, 2].map((k) => (
          <circle key={n + "-" + k} r="3.5" fill={k === 0 ? "#16a34a" : "#0284c7"}>
            <animateMotion dur="4.5s" repeatCount="indefinite" begin={`${n * 0.7 + k * 1.5}s`} path={`M6 ${y} L118 ${y} Q160 ${y} 160 ${y - 30} L160 8`} />
          </circle>
        ))
      )}
      {blocked && [[118, 120], [118, 150], [118, 180]].map(([x, y], n) => (
        <text key={n} x={x - 8} y={y + 4} fontSize="13" fontWeight="700" fill="#b91c1c">✕</text>
      ))}
      <text x="8" y="108" fontSize="10" fontWeight="700" fill="#075985">water + food in</text>
      <text x="196" y="30" fontSize="10" fontWeight="700" fill="#075985">water + waste out</text>
      <text x="160" y="224" fontSize="10" fontWeight="700" textAnchor="middle" fill="#fef3c7">fixed to the sea floor</text>
    </svg>
  );
}

function GutSvg({ two }) {
  if (!two)
    return (
      <svg viewBox="0 0 320 230" className="p126-svg">
        <rect width="320" height="230" fill="#e0f2fe" />
        {[[134, 50, 108, 22], [146, 50, 138, 14], [160, 50, 160, 10], [174, 50, 182, 14], [186, 50, 212, 22]].map(([x, y, x2, y2], n) => (
          <path key={n} d={`M${x} ${y + 20} Q${(x + x2) / 2} ${y2 + 8} ${x2} ${y2 + 14}`} stroke="#fb923c" strokeWidth="5" fill="none" strokeLinecap="round" />
        ))}
        <path d="M130 70 H190 V190 Q190 206 174 206 H146 Q130 206 130 190Z" fill="#fdba74" stroke="#c2410c" strokeWidth="3" />
        <rect x="142" y="70" width="36" height="120" rx="12" fill="#fff7ed" />
        <ellipse cx="160" cy="70" rx="18" ry="5" fill="#7c2d12" />
        <circle className="inv-hin" cx="160" cy="150" r="7" fill="#f97316" />
        <circle className="inv-hout" cx="160" cy="150" r="7" fill="#78350f" />
        <text x="204" y="80" fontSize="10" fontWeight="700" fill="#9a3412">ONE opening:</text>
        <text x="204" y="93" fontSize="10" fontWeight="700" fill="#9a3412">food in, waste out</text>
        <text x="14" y="216" fontSize="10" fontWeight="700" fill="#075985">Hydra</text>
      </svg>
    );
  return (
    <svg viewBox="0 0 320 230" className="p126-svg">
      <rect width="320" height="230" fill="#ecfccb" />
      <rect x="46" y="90" width="232" height="50" rx="25" fill="#bbf7d0" stroke="#15803d" strokeWidth="3" />
      <rect x="66" y="105" width="192" height="20" rx="10" fill="#fff" />
      <ellipse cx="46" cy="115" rx="5" ry="9" fill="#14532d" />
      <ellipse cx="278" cy="115" rx="5" ry="9" fill="#14532d" />
      {[0, 1.5, 3, 4.5].map((d, n) => (
        <circle key={n} className="inv-tube" cx="70" cy="115" r="6" fill="#f97316" style={{ animationDelay: d + "s" }} />
      ))}
      <text x="6" y="80" fontSize="10" fontWeight="700" fill="#166534">mouth (in)</text>
      <text x="246" y="80" fontSize="10" fontWeight="700" fill="#166534">anus (out)</text>
      <text x="160" y="170" fontSize="10" fontWeight="700" textAnchor="middle" fill="#166534">TWO openings: food moves one way</text>
      <text x="14" y="216" fontSize="10" fontWeight="700" fill="#166534">Roundworm</text>
    </svg>
  );
}

function WormSvg({ seg, sel, onSel }) {
  const N = 10;
  const ys = [48, 188, 206];
  return (
    <svg viewBox="0 0 320 230" className="p126-svg">
      <rect width="320" height="230" fill="#a16a3c" />
      <g className={seg ? "inv-scroll" : ""}>
        {Array.from({ length: 12 }, (_, n) => (
          <circle key={n} cx={n * 40 + 10} cy={ys[n % 3]} r={n % 2 ? 4 : 6} fill={n % 2 ? "#d6a56a" : "#6b4423"} />
        ))}
      </g>
      {seg ? (
        <g>
          {Array.from({ length: N }, (_, i) => (
            <ellipse key={i} className="inv-seg" cx={70 + i * 20} cy="120" rx="13" ry="17"
              fill={i === 0 ? "#be185d" : i % 2 ? "#f9a8d4" : "#f472b6"}
              stroke={sel === i ? "#0f172a" : "#9d174d"} strokeWidth={sel === i ? 3 : 1.2}
              style={{ animationDelay: (N - 1 - i) * 0.18 + "s", cursor: "pointer" }}
              onClick={() => onSel(sel === i ? null : i)} />
          ))}
          <line x1="62" y1="120" x2="270" y2="120" stroke="#fde047" strokeWidth="2.5" strokeDasharray="4 3" pointerEvents="none" />
          <text x="40" y="84" fontSize="10" fontWeight="700" fill="#fff7ed">head</text>
          <text x="262" y="84" fontSize="10" fontWeight="700" fill="#fff7ed">tail</text>
          <text x="160" y="170" fontSize="10" fontWeight="700" textAnchor="middle" fill="#fef9c3">yellow line = nerve cord</text>
        </g>
      ) : (
        <g>
          <rect className="inv-wob" x="58" y="102" width="216" height="36" rx="18" fill="#f9a8d4" stroke="#9d174d" strokeWidth="1.5" />
          <text x="166" y="170" fontSize="10" fontWeight="700" textAnchor="middle" fill="#fef9c3">no segments: the whole body swells together</text>
        </g>
      )}
    </svg>
  );
}

function SlidePlans() {
  const [tab, setTab] = useState(0);
  const [kg, setKg] = useState(1);
  const [blocked, setBlocked] = useState(false);
  const [two, setTwo] = useState(false);
  const [seg, setSeg] = useState(true);
  const [sel, setSel] = useState(null);
  const [show, setShow] = useState(false);
  const TABS = ["Sponge: pores", "Gut: one or two openings", "Earthworm: segments"];
  const go = (n) => { setTab(n); setShow(false); setSel(null); };

  return (
    <>
      <p>Each animal body plan solves a problem in its own way. Pick a body plan and watch it work.</p>
      <div className="p126-row-c">
        {TABS.map((t, n) => (
          <button key={t} type="button" className={"p126-chip" + (tab === n ? " on" : "")} onClick={() => go(n)}>{t}</button>
        ))}
      </div>

      {tab === 0 && (
        <>
          <div className="p126-bench">
            <div className="p126-scene"><SpongeSvg blocked={blocked} /></div>
            <div className="inv-faces inv-cover"><figure><Pic src={sponge} cap="Sponge" />Sponge</figure></div>
          </div>
          <div className="p126-row-c">
            <button type="button" className={"p126-chip" + (blocked ? " on" : "")} onClick={() => setBlocked(!blocked)}>{blocked ? "Open the pores again" : "🚫 Block the pores"}</button>
          </div>
          {blocked ? (
            <div className="p126-box bad"><b>No water flow!</b> Without water passing through, no food or oxygen reaches the cells and waste cannot be carried away. A sponge cannot move to find better water, so it would not survive.</div>
          ) : (
            <div className="p126-def"><b>Pores at work:</b> water flows in through the many pores, food and oxygen reach the cells, and waste leaves with the water.</div>
          )}
          <div className="p126-key">
            <b>Threads of curiosity:</b> up to 24,000 litres of sea water a day for every kilogram of sponge.
            <div className="inv-slider">
              <label>Sponge mass: <b>{kg} kg</b></label>
              <input type="range" min="1" max="5" value={kg} onChange={(e) => setKg(+e.target.value)} />
              <div>filters up to <b>{(kg * 24000).toLocaleString("en-US")} litres</b> a day, about {(kg * 1200).toLocaleString("en-US")} buckets of 20 litres.</div>
            </div>
          </div>
        </>
      )}

      {tab === 1 && (
        <>
          <div className="p126-row-c">
            <button type="button" className={"p126-chip" + (!two ? " on" : "")} onClick={() => setTwo(false)}>One opening</button>
            <button type="button" className={"p126-chip" + (two ? " on" : "")} onClick={() => setTwo(true)}>Two openings</button>
          </div>
          <div className="p126-bench">
            <div className="p126-scene" key={two ? "t" : "o"}><GutSvg two={two} /></div>
            <div className="inv-faces inv-cover">
              {two
                ? <figure><Pic src={roundworm} cap="Roundworm" />Roundworm</figure>
                : <>
                    <figure><Pic src={hydra} cap="Hydra" />Hydra</figure>
                    <figure><Pic src={flatworm} cap="Flatworm" />Flatworm</figure>
                  </>}
            </div>
          </div>
          <div className="p126-def">
            {two
              ? <><b>Roundworm (Nematoda):</b> food goes in at the mouth and waste leaves at the anus. Food moves one way, so new food can enter while old waste is leaving.</>
              : <><b>Hydra and flatworms:</b> the same opening takes in food and removes waste. Watch the orange food go in, then the brown waste come back out the same way.</>}
          </div>
          <div className="p126-ponder">
            <b>Think:</b> What limitation might a body with a single opening have?
            <div className="p126-row-c" style={{ marginTop: 8 }}>
              <button type="button" className="p126-chip" onClick={() => setShow(!show)}>{show ? "Hide answer" : "Show answer"}</button>
            </div>
            {show && <div style={{ marginTop: 8 }}>Food and waste share one door, so the animal cannot keep feeding while waste is leaving. With two openings the food moves in one direction, so the body can feed continuously and each part of the gut can specialise.</div>}
          </div>
        </>
      )}

      {tab === 2 && (
        <>
          <div className="p126-row-c">
            <button type="button" className={"p126-chip" + (seg ? " on" : "")} onClick={() => { setSeg(true); setSel(null); }}>With segments</button>
            <button type="button" className={"p126-chip" + (!seg ? " on" : "")} onClick={() => { setSeg(false); setSel(null); }}>Without segments</button>
          </div>
          <div className="p126-bench">
            <div className="p126-scene"><WormSvg seg={seg} sel={sel} onSel={setSel} /></div>
            <div className="inv-faces inv-cover"><figure><Pic src={earthworm} cap="Earthworm" />Earthworm</figure></div>
          </div>
          {seg ? (
            <div className="p126-def">
              {sel !== null
                ? <><b>Segment {sel + 1}:</b> it has its own muscles, so it can squeeze or stretch on its own while its neighbours do something different.</>
                : <><b>Crawling:</b> a wave of squeezing and stretching runs along the segments and pushes the worm forward. Tap a segment to look closer.</>}
            </div>
          ) : (
            <div className="p126-box bad"><b>Stuck!</b> With no segments, the whole body can only swell and shrink together. It wriggles on the spot and cannot crawl through the soil.</div>
          )}
          <div className="p126-key"><b>Key idea:</b> Segmentation gives greater flexibility and more precise control of movement. Muscles move the body, and the nerve cord controls and coordinates them. Annelids also have a body cavity.</div>
        </>
      )}
    </>
  );
}

/* ============ SLIDE 3: SKELETONS AND THE ROAD TO VERTEBRATES ============ */
const BINS = [
  ["none", "No skeleton", "Soft body"],
  ["exo", "Exoskeleton", "Hard cover outside"],
  ["endo", "Endoskeleton", "Framework inside"],
];

function SkelSort() {
  const [sel, setSel] = useState(null);
  const [placed, setPlaced] = useState({});
  const [msg, setMsg] = useState(null);
  const cur = INV.find((x) => x.k === sel);
  const left = INV.filter((x) => !placed[x.k]);
  const drop = (b) => {
    if (!cur) { setMsg({ bad: true, t: "Pick an animal first." }); return; }
    if (cur.skel === b) {
      setPlaced((p) => ({ ...p, [cur.k]: true }));
      setMsg({ bad: false, t: `Right! ${cur.name} has ${cur.skelSay}.` });
      setSel(null);
    } else {
      setMsg({ bad: true, t: `Not quite. Look at the ${cur.name} again: is there a hard covering outside, a framework inside, or no hard parts at all?` });
    }
  };
  return (
    <>
      <p>Pick an invertebrate, then tap the box where its skeleton belongs.</p>
      <div className="p126-pick fill inv-big">
        {left.map((x) => (
          <button key={x.k} type="button" className={"p126-th" + (sel === x.k ? " on" : "")} style={{ "--c": x.color }}
            onClick={() => { setSel(x.k); setMsg(null); }}>
            <Pic src={x.img} cap={x.name} />{x.name}
          </button>
        ))}
      </div>
      {cur ? (
        <div className="p126-ask">
          <Pic src={cur.img} cap={cur.name} />
          <div><b>{cur.name}</b><p>{cur.sub}. Where does its support come from?</p></div>
        </div>
      ) : left.length > 0 ? <p className="p126-hint">Tap an animal, then a box.</p> : null}
      <div className="inv-bins3">
        {BINS.map(([b, a, s]) => (
          <button key={b} type="button" className="p126-bin" onClick={() => drop(b)}>
            <b>{a}</b><small>{s}</small>
            <div className="p126-in inv-mini">
              {INV.filter((x) => placed[x.k] && x.skel === b).map((x) => <Pic key={x.k} src={x.img} cap={x.name} />)}
            </div>
          </button>
        ))}
      </div>
      {msg && <div className={"p126-box" + (msg.bad ? " bad" : "")}>{msg.t}</div>}
      {left.length === 0 && (
        <div className="p126-box">
          🎉 <b>All sorted!</b> Sponges, cnidarians, flatworms, roundworms and earthworms have no skeleton. Arthropods and molluscs have an exoskeleton. Echinoderms have an endoskeleton made of calcium carbonate.
          <div className="p126-row-c" style={{ marginTop: 8 }}><button type="button" className="p126-chip on" onClick={() => { setPlaced({}); setMsg(null); }}>Sort again</button></div>
        </div>
      )}
    </>
  );
}

const ROAD = [
  { t: "No notochord", d: "Invertebrates have no notochord. Their bodies are supported in other ways: a soft body, an exoskeleton, or an internal skeleton like the starfish's.", btn: "🧬 Add a notochord" },
  { t: "A notochord appears", d: "Protochordates such as Amphioxus have a notochord at least once during life. It is a flexible rod along the body and an early step towards the chordates.", btn: "🦴 Turn it into a backbone" },
  { t: "Notochord to backbone", d: "In some chordates the notochord is the starting point for the vertebral column. In vertebrates the backbone supports the body and protects the spinal cord.", btn: "🐟 Meet the vertebrate groups" },
  { t: "Five vertebrate groups", d: "Vertebrates are grouped by habitat, body covering and reproduction. Tap a group.", btn: "↺ Start again" },
];
const VERT = [
  { k: "fish", name: "Fish", e: "🐟", t: "Live in water. Body covered with scales. Lay eggs in water." },
  { k: "amph", name: "Amphibians", e: "🐸", t: "Live partly in water and partly on land. Moist, smooth skin. Lay jelly-coated eggs in water." },
  { k: "rept", name: "Reptiles", e: "🐍", t: "Live mostly on land. Dry, scaly skin. Lay eggs with leathery shells on land." },
  { k: "bird", name: "Birds", e: "🐦", t: "Body covered with feathers and forelimbs are wings. Lay hard-shelled eggs." },
  { k: "mamm", name: "Mammals", e: "🐈", t: "Body has hair or fur. Young are fed on milk. Most give birth to live young." },
];

function ChordSvg({ s }) {
  return (
    <svg viewBox="0 0 320 130" className="p126-svg">
      <rect width="320" height="130" fill="#e0f2fe" />
      <path d="M14 66 Q60 22 170 30 Q270 36 308 66 Q270 96 170 102 Q60 108 14 66Z" fill="#fecaca" stroke="#ef4444" strokeWidth="2" />
      <line x1="40" y1="42" x2="282" y2="42" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round"
        style={{ opacity: s >= 2 ? 1 : 0, transition: "opacity .8s ease .9s" }} />
      <path d="M30 66 H292" pathLength="1" fill="none" stroke="#f59e0b" strokeWidth="9" strokeLinecap="round"
        style={{ strokeDasharray: 1, strokeDashoffset: s >= 1 ? 0 : 1, opacity: s >= 2 ? 0.2 : 1, transition: "stroke-dashoffset 1.6s ease, opacity 1s ease" }} />
      {Array.from({ length: 12 }, (_, n) => (
        <rect key={n} x={42 + n * 20} y="52" width="14" height="28" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5"
          style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${s >= 2 ? 1 : 0})`, transition: `transform .5s ease ${n * 0.08}s` }} />
      ))}
      {s === 0 && <text x="160" y="70" fontSize="11" fontWeight="700" textAnchor="middle" fill="#991b1b">no rod inside</text>}
      {s === 1 && <text x="160" y="124" fontSize="11" fontWeight="700" textAnchor="middle" fill="#92400e">notochord</text>}
      {s >= 2 && <text x="160" y="124" fontSize="11" fontWeight="700" textAnchor="middle" fill="#92400e">backbone (vertebrae)</text>}
      {s >= 2 && <text x="160" y="26" fontSize="10" fontWeight="700" textAnchor="middle" fill="#6d28d9">spinal cord</text>}
    </svg>
  );
}

function Road() {
  const [s, setS] = useState(0);
  const [g, setG] = useState(null);
  const r = ROAD[s];
  const v = VERT.find((x) => x.k === g);
  return (
    <>
      <p>Follow the support rod of the body: from none, to a notochord, to a backbone.</p>
      <div className="p126-dots">
        {ROAD.map((_, x) => <span key={x} className={x < s ? "done" : x === s ? "now" : ""} />)}
      </div>
      <div className="p126-bench">
        <div className="p126-scene"><ChordSvg s={s} /></div>
        {s < 3 && (
          <div className="inv-faces inv-cover">
            <figure key={s === 0 ? "e" : "a"}>
              <Pic src={s === 0 ? earthworm : amphioxus} cap={s === 0 ? "Earthworm" : "Amphioxus"} />
              {s === 0 ? "Earthworm" : "Amphioxus"}
            </figure>
          </div>
        )}
      </div>
      <div className="p126-def">
        <b>{r.t}:</b> {r.d}
        {s === 3 && (
          <div className="p126-row-c" style={{ margin: "8px 0 0" }}>
            {VERT.map((x) => (
              <button key={x.k} type="button" className={"p126-chip" + (g === x.k ? " on" : "")} onClick={() => setG(g === x.k ? null : x.k)}>{x.e} {x.name}</button>
            ))}
          </div>
        )}
        {s === 3 && v && <div style={{ marginTop: 8 }}><b>{v.name}:</b> {v.t}</div>}
        <div className="p126-row-c" style={{ marginTop: 8 }}>
          <button type="button" className="p126-chip" disabled={s === 0} onClick={() => setS(s - 1)}>Back</button>
          <button type="button" className="p126-chip on p126-go" onClick={() => { setS(s === 3 ? 0 : s + 1); setG(null); }}>{r.btn}</button>
        </div>
      </div>
      <div className="p126-meet"><b>Remember:</b> a vertebral column (backbone) is an internal skeleton. It supports the body, protects the brain and spinal cord, and allows a larger body size and efficient movement.</div>
    </>
  );
}

const CLUES2 = [
  { t: "I have a hard outer skeleton and jointed legs.", a: "arth" },
  { t: "My body is full of pores and I stay fixed in one place.", a: "pori" },
  { t: "I have spiny skin and an internal skeleton of calcium carbonate.", a: "echi" },
  { t: "My cylindrical body is divided into segments and I crawl in moist soil.", a: "anne" },
  { t: "I have tentacles, tissues and one opening for food and waste.", a: "cnid" },
  { t: "My round body has two openings, a mouth and an anus.", a: "nema" },
  { t: "I have a soft body with a muscular foot, and I may carry a shell.", a: "moll" },
  { t: "My flat body has a head end and a tail end, and I have only one opening.", a: "platy" },
];

function WhoAmI() {
  const [qi, setQi] = useState(0);
  const [msg, setMsg] = useState(null);
  const q = CLUES2[qi];
  const ans = (k) => {
    if (!q) return;
    if (k === q.a) {
      setMsg({ bad: false, t: `Correct: ${INV.find((x) => x.k === k).name}.` });
      setQi(qi + 1);
    } else setMsg({ bad: true, t: "Not quite. Think about the openings, the skeleton and the level of organisation." });
  };
  return (
    <>
      <p>Read the clue and pick the phylum.</p>
      <div className="p126-def">
        {q ? (
          <>
            <p className="p126-qtext" style={{ fontSize: 15 }}>Clue {qi + 1} of {CLUES2.length}: {q.t}</p>
            <div className="p126-row-c">
              {INV.map((x) => <button key={x.k} type="button" className="p126-chip" onClick={() => ans(x.k)}>{x.name}</button>)}
            </div>
          </>
        ) : <p className="p126-qtext" style={{ fontSize: 15 }}>🎉 All {CLUES2.length} matched!</p>}
        {msg && <div className={"p126-box" + (msg.bad ? " bad" : "")} style={{ marginTop: 8 }}>{msg.t}</div>}
        {!q && <div className="p126-row-c" style={{ marginTop: 8 }}><button type="button" className="p126-chip on" onClick={() => { setQi(0); setMsg(null); }}>Play again</button></div>}
      </div>
      <div className="p126-meet"><b>Bridging Science and Society:</b> From sponges to starfish, animal bodies show a pattern of rising complexity. New structures improve feeding, movement and protection, and often bring new challenges.</div>
    </>
  );
}

function SlideSkeleton() {
  const [tab, setTab] = useState(0);
  const TABS = ["Skeleton sorter", "Notochord to backbone", "Which phylum am I?"];
  return (
    <>
      <div className="p126-row-c">
        {TABS.map((t, n) => (
          <button key={t} type="button" className={"p126-chip" + (tab === n ? " on" : "")} onClick={() => setTab(n)}>{t}</button>
        ))}
      </div>
      {tab === 0 ? <SkelSort /> : tab === 1 ? <Road /> : <WhoAmI />}
    </>
  );
}

/* =====================================================================
   PART C: add these three lines inside SLIDES, after "Inside Animalia"
   =====================================================================
  { title: "Invertebrates: the ladder of organisation", node: <SlideLadder /> },
  { title: "Body plans in action", node: <SlidePlans /> },
  { title: "Skeletons and the road to vertebrates", node: <SlideSkeleton /> },
*/

const SLIDES = [
  { title: "Classifying living organisms: five kingdoms", node: <SlideFlow /> },
  { title: "Sort the organism", node: <SlideSort /> },
  { title: "Compare the kingdoms", node: <SlideTable /> },
  { title: "Inside Plantae", node: <SlidePlants /> },
  { title: "Inside Animalia", node: <SlideAnimals /> },
  { title: "Activities 12.4 and 12.5", node: <SlideCloser /> },
  { title: "Inside Fungi", node: <SlideFungi /> },

  { title: "Five classes of Plantae", node: <SlideClasses /> },
  { title: "Activity 12.6: Explore bryophytes", node: <SlideMoss /> },
  { title: "Activities 12.7 and 12.8", node: <SlideStems /> },
   { title: "Invertebrates: the ladder of organisation", node: <SlideLadder /> },
  { title: "Body plans in action", node: <SlidePlans /> },
  { title: "Skeletons and the road to vertebrates", node: <SlideSkeleton /> },
];
/* ================= PAGE ================= */

export default function Patterns126() {
  const [n, setN] = useState(0);
  return (
    <div className="p126-page">
      <div><span className="p126-tag">12.6</span></div>
      <h1>{SLIDES[n].title}</h1>
      <div className="p126-bars">
        {SLIDES.map((s, i) => (
          <button key={s.title} type="button" aria-label={s.title} className={i === n ? "on" : ""} onClick={() => setN(i)} />
        ))}
      </div>
      <div className="p126-lab" key={n}>{SLIDES[n].node}</div>
      <div className="p126-foot">
        <button type="button" className="p126-btn" disabled={n === 0} onClick={() => setN(n - 1)}>Back</button>
        <span>{n + 1} / {SLIDES.length}</span>
        <button type="button" className="p126-btn" disabled={n === SLIDES.length - 1} onClick={() => setN(n + 1)}>Next</button>
      </div>
    </div>
  );
}