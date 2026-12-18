import { useState, useEffect, useRef, Fragment } from "react";
import "./12.5 Patterns.css";
import amoebaImg from "../asset/amoeba.webp";
import parameciumImg from "../asset/Paramecium.jpg";
import bacteriumImg from "../asset/bacterium.png";

/* ============================================================
   12.5  Biological Classification Systems Over Time
   8 slides, each with its own interaction:
   1 Library sort  2 Habitat lanes  3 Two-question sorter  4 Misfit dish
   5 Pond-water lens  6 Zoom microscope  7 Mushroom detective  8 Timeline order
   ============================================================ */

const TOTAL = 8;

const KINGDOMS = {
  monera:   { name: "Monera",   icon: "🦠", note: "Bacteria · no true nucleus",         c: "#ea580c" },
  protista: { name: "Protista", icon: "🔬", note: "Mostly unicellular · true nucleus",  c: "#9333ea" },
  fungi:    { name: "Fungi",    icon: "🍄", note: "Absorb food from dead matter",       c: "#b45309" },
  plantae:  { name: "Plantae",  icon: "🌿", note: "Make their own food",                c: "#16a34a" },
  animalia: { name: "Animalia", icon: "🐾", note: "Depend on others for food",          c: "#2563eb" },
};

const SCIENTISTS = {
  aristotle: { name: "Aristotle",           when: "4th century BCE", system: "Artificial System",     line: "Grouped animals by habitat: land, water, air" },
  linnaeus:  { name: "Carolus Linnaeus",    when: "1758",            system: "Two Kingdom System",    line: "Plantae and Animalia" },
  haeckel:   { name: "Ernst Haeckel",       when: "1866",            system: "Three Kingdom System",  line: "Added Protista for microscopic life" },
  copeland:  { name: "Herbert F. Copeland", when: "1938",            system: "Four Kingdom System",   line: "Monera, Protista, Plantae, Animalia" },
  whittaker: { name: "Robert H. Whittaker", when: "1969",            system: "Five Kingdom System",   line: "Monera, Protista, Fungi, Plantae, Animalia" },
};

/* ---------------- small shared pieces ---------------- */

function Portrait({ who, size = 64 }) {
  return (
    <div className="d125-crop d125-round" style={{ width: size }}>
      <img src={PORTRAITS[who]} alt={SCIENTISTS[who].name} />
    </div>
  );
}

function Who({ who }) {
  const s = SCIENTISTS[who];
  return (
    <div className="d125-who">
      <Portrait who={who} />
      <div>
        <b>{s.name}</b>
        <small>{s.system}: {s.line}</small>
      </div>
      <span className="d125-tag">{s.when}</span>
    </div>
  );
}

function KingdomRow({ show, fresh }) {
  return (
    <div className="d125-kgrid">
      {show.map((k) => {
        const K = KINGDOMS[k];
        return (
          <div key={k} className={"d125-kc" + (k === fresh ? " fresh" : "")} style={{ "--c": K.c }}>
            <span className="d125-kc-i">{K.icon}</span>
            <b>{K.name}</b>
            <small>{K.note}</small>
          </div>
        );
      })}
    </div>
  );
}




/* microscopic creatures: real photos */
const Photo = ({ src, alt }) => <img className="d125-photo" src={src} alt={alt} draggable="false" />;
const Amoeba = () => <Photo src={amoebaImg} alt="Amoeba" />;
const Paramecium = () => <Photo src={parameciumImg} alt="Paramecium" />;
const Bacterium = () => <Photo src={bacteriumImg} alt="Bacterium" />;

/* ============================================================
   SLIDE 1 - Why classify? (library)
   ============================================================ */
const GENRES = [
  { name: "Science", icon: "🔬", c: "#2563eb" },
  { name: "Stories", icon: "📖", c: "#ea580c" },
  { name: "History", icon: "🏺", c: "#16a34a" },
];
const BOOK_GENRE = [0, 1, 2, 1, 2, 0, 1, 2, 0, 2, 0, 1];
const BOOKS = BOOK_GENRE.map((g, i) => ({ g, j: BOOK_GENRE.slice(0, i).filter((x) => x === g).length }));
const MESSY = [[8,10,-8],[30,6,6],[54,12,-4],[76,8,9],[4,40,5],[26,44,-7],[52,38,8],[74,46,-5],[10,70,-6],[32,72,7],[56,68,-9],[78,74,4]];
const TARGET = 10; /* the 🧫 Cells book */
const SCIENCE_SHELF = [0, 5, 8, 10];
const BANYAN = [["Bargad", "Hindi"], ["Vad", "Marathi"], ["Aala Maram", "Tamil"], ["Marri", "Telugu"]];

function SlideLibrary({ onDone }) {
  const [sorted, setSorted] = useState(false);
  const [scan, setScan] = useState(-1);
  const [checked, setChecked] = useState(0);
  const [hit, setHit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [counts, setCounts] = useState({ messy: null, sorted: null });
  const [names, setNames] = useState([]);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const search = () => {
    const path = sorted ? SCIENCE_SHELF : Array.from({ length: TARGET + 1 }, (_, i) => i);
    let n = 0;
    setBusy(true); setHit(false); setScan(-1); setChecked(0);
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      setScan(path[n]);
      setChecked(n + 1);
      if (path[n] === TARGET) {
        clearInterval(timer.current);
        setHit(true); setBusy(false);
        setCounts((o) => ({ ...o, [sorted ? "sorted" : "messy"]: path.length }));
        if (sorted) onDone();
        return;
      }
      n++;
    }, sorted ? 420 : 200);
  };
  const sortIt = () => { setSorted(true); setScan(-1); setHit(false); setChecked(0); };

  return (
    <>
      <div className={"d125-lib" + (sorted ? " sorted" : "")}>
        {GENRES.map((g, k) => (
          <div key={g.name}>
            <div className="d125-board" style={{ top: 12 + k * 30 + 17.8 + "%" }} />
            <div className="d125-slabel" style={{ top: 12 + k * 30 + 4 + "%" }}>{g.icon} {g.name}</div>
          </div>
        ))}
        {BOOKS.map((b, i) => (
          <div
            key={i}
            className={"d125-book" + (scan === i ? (hit ? " hit" : " checking") : "")}
            style={{
              "--c": GENRES[b.g].c,
              left: (sorted ? 8 + b.j * 13 : MESSY[i][0]) + "%",
              top: (sorted ? 12 + b.g * 30 : MESSY[i][1]) + "%",
              transform: `rotate(${sorted ? 0 : MESSY[i][2]}deg)`,
            }}
          >
            {i === TARGET ? "🧫" : GENRES[b.g].icon}
          </div>
        ))}
      </div>

      <div className="d125-count" key={checked}>
        {checked}
        <small>books checked</small>
      </div>

      <div className="d125-row">
        <button className="d125-btn" onClick={search} disabled={busy || (sorted && hit)}>
          🔍 {sorted ? "Find the 🧫 Cells book again" : "Find the 🧫 Cells book"}
        </button>
        {!sorted && counts.messy && (
          <button className="d125-btn" onClick={sortIt} disabled={busy}>📚 Sort by type</button>
        )}
      </div>

      {counts.messy && !sorted && (
        <div className="d125-box warn"><b>Messy shelf: {counts.messy} books checked!</b>Nothing is grouped, so you must look at every book. Now try sorting them.</div>
      )}
      {counts.sorted && (
        <>
          <div className="d125-box"><b>Sorted shelf: only {counts.sorted} checked!</b>Same books, but grouping by similarity made the search {counts.messy - counts.sorted} steps shorter.</div>
          <div className="d125-def"><b>Classification</b> is grouping living things by their similarities. One common system lets scientists across the world talk about the same organism.</div>
          <div className="d125-box">
            <b>🌳 One tree, many names. Tap them all:</b>
            <div className="d125-row" style={{ marginTop: 6 }}>
              {BANYAN.map(([n, l]) => (
                <button key={n} className={"d125-chip" + (names.includes(n) ? " ok" : "")} onClick={() => setNames((a) => (a.includes(n) ? a : [...a, n]))}>
                  {n} <span style={{ fontWeight: 500 }}>({l})</span>
                </button>
              ))}
            </div>
            {names.length === BANYAN.length && (
              <p className="d125-pop" style={{ marginTop: 8 }}>All of them are the same tree, <i>Ficus benghalensis</i>, a name every scientist understands.</p>
            )}
          </div>
        </>
      )}
    </>
  );
}

/* ============================================================
   SLIDE 2 - Aristotle (habitat lanes)
   ============================================================ */
const CREATURES = [
  { e: "🐟", n: "Fish", a: "water" },
  { e: "🦅", n: "Eagle", a: "air" },
  { e: "🐅", n: "Tiger", a: "land" },
  { e: "🦀", n: "Crab", a: "water" },
  { e: "🦜", n: "Parrot", a: "air" },
  { e: "🐘", n: "Elephant", a: "land" },
  { e: "🦇", n: "Bat", a: "air", tricky: "A bat flies, so it joins the air group, right next to birds. But it is not a bird!" },
  { e: "🐬", n: "Dolphin", a: "water", tricky: "A dolphin lives in water, so it lands with the fish. Looks can mislead!" },
];
const LANES = [
  { k: "land", label: "Land", icon: "🌍", c: "#16a34a" },
  { k: "water", label: "Water", icon: "🌊", c: "#0284c7" },
  { k: "air", label: "Air", icon: "☁️", c: "#7c3aed" },
];

function SlideAristotle({ onDone }) {
  const [i, setI] = useState(0);
  const [placed, setPlaced] = useState({ land: [], water: [], air: [] });
  const [bad, setBad] = useState("");
  const [msg, setMsg] = useState("");
  const finished = i >= CREATURES.length;
  const cur = CREATURES[i];
  useEffect(() => { if (finished) onDone(); }, [finished]);

  const place = (k) => {
    if (finished) return;
    if (k === cur.a) {
      setPlaced((p) => ({ ...p, [k]: [...p[k], cur.e] }));
      setMsg(cur.tricky || "");
      setI(i + 1);
    } else {
      setBad(k);
      setMsg(`Where does a ${cur.n.toLowerCase()} spend its life? Try another group.`);
      setTimeout(() => setBad(""), 450);
    }
  };

  return (
    <>
      <Who who="aristotle" />
      <div className="d125-stage">
        {!finished ? (
          <>
            <div key={i} className="d125-pop"><div className="d125-big">{cur.e}</div></div>
            <b>{cur.n}</b>
            <span className="d125-tag soft">{i >= 6 ? "Tricky round" : "Round 1"} · {i + 1}/{CREATURES.length}</span>
          </>
        ) : (
          <div className="d125-big">🏛️</div>
        )}
      </div>
      <div className="d125-lanes">
        {LANES.map((l) => (
          <button key={l.k} className={"d125-lane" + (bad === l.k ? " bad" : "")} style={{ "--c": l.c }} onClick={() => place(l.k)} disabled={finished}>
            <span>{l.icon} {l.label}</span>
            <span className="d125-lane-items">{placed[l.k].map((e, n) => <span key={n}>{e}</span>)}</span>
          </button>
        ))}
      </div>
      <div className="d125-msg">{msg && <div className="d125-box warn">{msg}</div>}</div>
      {finished && (
        <>
          <div className="d125-def"><b>Artificial system:</b> it sorts by easy-to-see outer features such as habitat. It is quick, but it can group very different animals together.</div>
          <div className="d125-box">
            <b>🪔 India's scientific contribution</b>
            The Rigveda and the Brihat Samhita also sorted animals by habitat, plus their behaviour and ecological roles.
            <div className="d125-india">
              <span>Terrestrial = Land</span><span>Aquatic = Water</span><span>Aerial = Air</span>
            </div>
          </div>
        </>
      )}
    </>
  );
}

/* ============================================================
   SLIDE 3 - Linnaeus (two-question sorter)
   ============================================================ */
const ORGS = [
  { e: "🌹", n: "Rose",         k: "plantae",  why: "stays in one place and makes its own food." },
  { e: "🐕", n: "Dog",          k: "animalia", why: "moves about and depends on others for food." },
  { e: "🌳", n: "Banyan tree",  k: "plantae",  why: "stays in one place and makes its own food." },
  { e: "🐟", n: "Fish",         k: "animalia", why: "moves about and depends on others for food." },
  { e: "🌴", n: "Coconut palm", k: "plantae",  why: "stays in one place and makes its own food." },
  { e: "🐄", n: "Cow",          k: "animalia", why: "moves about and depends on others for food." },
];

function SlideLinnaeus({ onDone }) {
  const [i, setI] = useState(0);
  const [bad, setBad] = useState("");
  const [why, setWhy] = useState("");
  const finished = i >= ORGS.length;
  const o = ORGS[i];
  useEffect(() => { if (finished) onDone(); }, [finished]);

  const pick = (k) => {
    if (k === o.k) { setWhy(`${o.n} ${o.why}`); setI(i + 1); }
    else { setBad(k); setWhy(""); setTimeout(() => setBad(""), 450); }
  };

  return (
    <>
      <Who who="linnaeus" />
      <div className="d125-two">
        <div className="d125-rule plantae"><b>Plantae</b><span>Stay in one place. Make their own food.</span></div>
        <div className="d125-rule animalia"><b>Animalia</b><span>Move about. Depend on others for food.</span></div>
      </div>
      {!finished ? (
        <div className="d125-card" key={i}>
          <div className="d125-card-e">{o.e}</div>
          <b>{o.n}</b>
          <div className="d125-row">
            <button className={"d125-chip plantae" + (bad === "plantae" ? " bad" : "")} onClick={() => pick("plantae")}>Plantae</button>
            <button className={"d125-chip animalia" + (bad === "animalia" ? " bad" : "")} onClick={() => pick("animalia")}>Animalia</button>
          </div>
          <small>{i + 1} of {ORGS.length}</small>
        </div>
      ) : (
        <div className="d125-def"><b>Two Kingdom System (1758).</b> Every living thing went into Plantae or Animalia. Simple, until microscopic life showed up.</div>
      )}
      {why && <div className="d125-box">{why}</div>}
    </>
  );
}
/* ============================================================
   SLIDE 4 - The misfits (trait checker)
   ============================================================ */
/* ============================================================
   SLIDE 4 - The misfits (trait checker)
   ============================================================ */
const FACTS = ["Moves from place to place", "Depends on others for food", "Made of one cell"];
const FIT = { plantae: [false, false, false], animalia: [true, true, false] };
const MICROBES = [
  { k: "amoeba", n: "Amoeba",     C: Amoeba },
  { k: "para",   n: "Paramecium", C: Paramecium },
  { k: "bact",   n: "Bacterium",  C: Bacterium },
];

function SlideMisfits({ onDone }) {
  const [m, setM] = useState(0);
  const [tests, setTests] = useState([{}, {}, {}]);
  const cur = MICROBES[m];
  const t = tests[m];
  const isDone = (x) => x.plantae && x.animalia;
  const allDone = tests.every(isDone);
  useEffect(() => { if (allDone) onDone(); }, [allDone]);
  const test = (k) => setTests((arr) => arr.map((x, i) => (i === m ? { ...x, [k]: true } : x)));

  return (
    <>
      <div className="d125-def">A kingdom fits only when <b>all 3 traits</b> match. Test each microbe against both.</div>
      <div className="d125-row">
        {MICROBES.map((x, i) => (
          <button key={x.k} className={"d125-chip" + (i === m ? " on" : "")} onClick={() => setM(i)}>
            {x.n}{isDone(tests[i]) ? " ✔" : ""}
          </button>
        ))}
      </div>
      <div className="d125-card" key={cur.k}>
        <div className="d125-mini"><cur.C /></div>
        <b>{cur.n}</b>
        <div className="d125-traits">
          {FACTS.map((f, i) => (
            <div className="d125-trow" key={i}>
              <span>{f}</span>
              <span className="d125-marks">
                {["plantae", "animalia"].map((k) =>
                  t[k] ? (
                    <i key={k} className={"d125-mk " + k + (FIT[k][i] ? " ok" : " no")}>
                      {k === "plantae" ? "Plantae" : "Animalia"} {FIT[k][i] ? "✔" : "✖"}
                    </i>
                  ) : null
                )}
              </span>
            </div>
          ))}
        </div>
        <div className="d125-row">
          <button className="d125-chip plantae" onClick={() => test("plantae")} disabled={t.plantae}>Test Plantae</button>
          <button className="d125-chip animalia" onClick={() => test("animalia")} disabled={t.animalia}>Test Animalia</button>
        </div>
        <small>
          {t.plantae && "Plantae: 0 of 3 match. "}
          {t.animalia && "Animalia: 2 of 3 match, but the cell count does not."}
        </small>
        {isDone(t) && m < MICROBES.length - 1 && (
          <button className="d125-btn" onClick={() => setM(m + 1)}>Next microbe →</button>
        )}
      </div>
      {allDone && (
        <div className="d125-box">
          <b>Two kingdoms are not enough.</b> These microbes move and depend on others like animals, but they are single cells, while plants and animals are multicellular. Scientists needed a third group.
        </div>
      )}
    </>
  );
}

/* ============================================================
   SLIDE 5 - Haeckel (pond-water lens)
   ============================================================ */
const SWARM = [
  { t: "a", l: "14%", tp: "20%", s: "26%", d: "0s" },
  { t: "p", l: "52%", tp: "14%", s: "28%", d: "-1.5s" },
  { t: "b", l: "30%", tp: "52%", s: "22%", d: "-3s" },
  { t: "a", l: "62%", tp: "56%", s: "24%", d: "-4.5s" },
  { t: "p", l: "10%", tp: "62%", s: "24%", d: "-2s" },
  { t: "b", l: "68%", tp: "34%", s: "18%", d: "-5s" },
  { t: "b", l: "42%", tp: "74%", s: "18%", d: "-1s" },
];

function SlideHaeckel({ onDone }) {
  const [lens, setLens] = useState(false);
  const [seen, setSeen] = useState(false);
  const [added, setAdded] = useState(false);
  useEffect(() => { if (added) onDone(); }, [added]);
  const look = (v) => { setLens(v); if (v) setSeen(true); };
  const n = added ? 3 : 2;

  return (
    <>
      <Who who="haeckel" />
      <div className="d125-row">
        <button className={"d125-chip" + (!lens ? " on" : "")} onClick={() => look(false)}>👁️ Naked eye</button>
        <button className={"d125-chip" + (lens ? " on" : "")} onClick={() => look(true)}>🔬 Microscope</button>
      </div>
      <div className={"d125-drop" + (lens ? "" : " eye")}>
        <div className="d125-clear">💧 Just a drop<br />of clear water…</div>
        {SWARM.map((s, i) => (
          <div key={i} className="d125-swim" style={{ "--l": s.l, "--t": s.tp, "--s": s.s, "--d": s.d }}>
            {s.t === "a" ? <Amoeba /> : s.t === "p" ? <Paramecium /> : <Bacterium />}
          </div>
        ))}
      </div>
      {seen && !added && <div className="d125-box d125-pop">So many tiny, unicellular lives, and they fit neither Plantae nor Animalia!</div>}
      <div className="d125-count" key={n}>{n}<small>kingdoms</small></div>
      <KingdomRow show={added ? ["plantae", "animalia", "protista"] : ["plantae", "animalia"]} fresh={added ? "protista" : null} />
      <div className="d125-row">
        <button className="d125-btn" onClick={() => setAdded(true)} disabled={!seen || added}>➕ Give them their own kingdom</button>
      </div>
      {added && <div className="d125-def"><b>Protista (1866):</b> Haeckel added this third kingdom to hold unicellular, microscopic organisms.</div>}
    </>
  );
}

/* ============================================================
   SLIDE 6 - Copeland (zoom microscope)
   ============================================================ */
function SlideCopeland({ onDone }) {
  const [high, setHigh] = useState(false);
  const [reached, setReached] = useState(false);
  const [bad, setBad] = useState("");
  const [solved, setSolved] = useState(false);
  useEffect(() => { if (high) setReached(true); }, [high]);
  useEffect(() => { if (solved) onDone(); }, [solved]);
  const pick = (a) => {
    if (a === "amoeba") setSolved(true);
    else { setBad(a); setTimeout(() => setBad(""), 450); }
  };
  const sc = high ? 1.2 : 0.6;
  const n = solved ? 4 : 3;

  return (
    <>
      <Who who="copeland" />
      <div className="d125-lenses">
        <div className="d125-lensbox">
          <div className={"d125-scope" + (high ? "" : " blur")}>
            <div className="d125-view" style={{ transform: `scale(${sc})` }}><Amoeba detail={high} /></div>
            <span className={"d125-badge" + (high ? " ok" : "")}>{high ? "✔ True nucleus" : "❓ Too small to tell"}</span>
            <span className="d125-scale">{high ? "400×" : "80×"}</span>
          </div>
          <b>Amoeba</b>
          <div className={"d125-lensnote" + (high ? " show" : "")}>Dark ring around the DNA: a <b>true nucleus</b></div>
        </div>
        <div className="d125-lensbox">
          <div className={"d125-scope" + (high ? "" : " blur")}>
            <div className="d125-view" style={{ transform: `scale(${sc})` }}><Bacterium detail={high} /></div>
            <span className={"d125-badge" + (high ? " no" : "")}>{high ? "✖ No nucleus membrane" : "❓ Too small to tell"}</span>
            <span className="d125-scale">{high ? "400×" : "80×"}</span>
          </div>
          <b>Bacterium</b>
          <div className={"d125-lensnote" + (high ? " show" : "")}>DNA floats free: <b>no membrane</b> around it</div>
        </div>
      </div>
      <div className="d125-row">
        <button className={"d125-chip" + (!high ? " on" : "")} onClick={() => setHigh(false)}>🔍 Low zoom (80×)</button>
        <button className={"d125-chip" + (high ? " on" : "")} onClick={() => setHigh(true)}>🔬 High zoom (400×)</button>
      </div>
      <div className="d125-box">
        <b>Which cell has a true (membrane-bound) nucleus?</b>
        {!reached && <span>Switch to High zoom to find out.</span>}
        <div className="d125-row" style={{ marginTop: 6 }}>
          <button className={"d125-chip" + (solved ? " ok" : bad === "amoeba" ? " bad" : "")} onClick={() => pick("amoeba")} disabled={!reached || solved}>Amoeba</button>
          <button className={"d125-chip" + (bad === "bact" ? " bad" : "")} onClick={() => pick("bact")} disabled={!reached || solved}>Bacterium</button>
        </div>
      </div>
      {solved && (
        <>
          <div className="d125-def"><b>Monera (1938):</b> both are unicellular, but bacteria lack a true nucleus, so Copeland gave them their own kingdom. <b>Protista</b> now means mostly unicellular organisms <i>with</i> a true nucleus.</div>
          <div className="d125-count" key={n}>{n}<small>kingdoms</small></div>
          <KingdomRow show={["monera", "protista", "plantae", "animalia"]} fresh="monera" />
        </>
      )}
    </>
  );
}

/* ============================================================
   SLIDE 7 - Whittaker (mushroom detective)
   ============================================================ */
const CLUES = [
  { q: "Does a mushroom move?", a: "No, it stays fixed in one place.", plant: true },
  { q: "Can it make its own food?", a: "No. It has a heterotrophic mode of nutrition.", plant: false },
  { q: "Where do its nutrients come from?", a: "It absorbs them from dead and decayed matter.", plant: false },
  { q: "Does it ever live on others?", a: "Some are symbiotic, some are parasitic.", plant: false },
];

function SlideWhittaker({ onDone }) {
  const [open, setOpen] = useState([]);
  const [bad, setBad] = useState("");
  const [solved, setSolved] = useState(false);
  const allOpen = open.length === CLUES.length;
  useEffect(() => { if (solved) onDone(); }, [solved]);
  const toggle = (i) => setOpen((o) => (o.includes(i) ? o : [...o, i]));
  const pick = (a) => {
    if (a === "own") setSolved(true);
    else { setBad(a); setTimeout(() => setBad(""), 450); }
  };
  const n = solved ? 5 : 4;

  return (
    <>
      <Who who="whittaker" />
      <div className="d125-row"><span className="d125-tag">🍄 Mushroom case file</span></div>
      <div className="d125-tiles">
        {CLUES.map((c, i) => (
          <button key={i} className={"d125-tile" + (open.includes(i) ? " open" : "")} style={{ "--c": "#b45309" }} onClick={() => toggle(i)}>
            <span className="d125-num">{i + 1}</span>
            <span>
              {c.q}
              {open.includes(i) && (
                <small>{c.a} {c.plant ? "🌿 plant-like" : "🚫 not plant-like"}</small>
              )}
            </span>
          </button>
        ))}
      </div>
      {!allOpen && <p style={{ textAlign: "center" }}>Open all {CLUES.length} clue cards ({open.length}/{CLUES.length})</p>}
      {allOpen && (
        <div className="d125-box d125-pop">
          <b>Verdict: where does a mushroom belong?</b>
          <div className="d125-row" style={{ marginTop: 6 }}>
            <button className={"d125-chip" + (bad === "plantae" ? " bad" : "")} onClick={() => pick("plantae")} disabled={solved}>🌿 Plantae</button>
            <button className={"d125-chip" + (solved ? " ok" : "")} onClick={() => pick("own")} disabled={solved}>🍄 Its own kingdom</button>
          </div>
          {bad === "plantae" && <p>Plants make their own food, but a mushroom can't. Think again.</p>}
        </div>
      )}
      {solved && (
        <>
          <div className="d125-def"><b>Fungi (1969):</b> Whittaker placed these absorbers of dead and decayed matter in a separate kingdom. Result: the <b>five kingdom classification</b>.</div>
          <div className="d125-count" key={n}>{n}<small>kingdoms</small></div>
          <KingdomRow show={["monera", "protista", "fungi", "plantae", "animalia"]} fresh="fungi" />
        </>
      )}
    </>
  );
}

/* ============================================================
   SLIDE 8 - Timeline (put the systems in order)
   ============================================================ */
const ORDER = ["aristotle", "linnaeus", "haeckel", "copeland", "whittaker"];
const KCOUNT = [0, 2, 3, 4, 5];
const SCRAMBLE = ["copeland", "aristotle", "whittaker", "haeckel", "linnaeus"];
const HINTS = [
  "Think oldest: no microscope, just eyes and a habitat.",
  "Next: all life sorted into just two kingdoms.",
  "Next: microscopes revealed tiny unicellular life.",
  "Next: a true nucleus separated bacteria from amoeba.",
  "Last: mushrooms finally got their own kingdom.",
];

function SlideTimeline({ onDone }) {
  const [step, setStep] = useState(0);
  const [bad, setBad] = useState("");
  const [msg, setMsg] = useState("Tap the systems in the order they were proposed, oldest first.");
  const finished = step === ORDER.length;
  useEffect(() => { if (finished) onDone(); }, [finished]);
  const pick = (w) => {
    if (w === ORDER[step]) { setStep(step + 1); setMsg(step + 1 < ORDER.length ? "Correct! Who comes next?" : ""); }
    else { setBad(w); setMsg("Not yet. " + HINTS[step]); setTimeout(() => setBad(""), 450); }
  };
  const left = SCRAMBLE.filter((w) => ORDER.indexOf(w) >= step);
  const kc = KCOUNT[Math.max(0, step - 1)] * (step > 0 ? 1 : 0);

  return (
    <>
      <div>
        <div className="d125-meterlab"><span>Kingdoms recognised</span><span>{kc}</span></div>
        <div className="d125-meter"><div className="d125-fill" style={{ width: (kc / 5) * 100 + "%", background: "#16a34a" }} /></div>
      </div>
      <div className="d125-tl">
        {ORDER.slice(0, step).map((w) => (
          <div key={w} className="d125-tli">
            <Portrait who={w} size={44} />
            <div><b>{SCIENTISTS[w].name}</b>{SCIENTISTS[w].system}</div>
            <span className="d125-tag">{SCIENTISTS[w].when}</span>
          </div>
        ))}
      </div>
      {!finished && (
        <div className="d125-tiles">
          {left.map((w) => (
            <button key={w} className={"d125-tile" + (bad === w ? " bad" : "")} style={{ "--c": "#16a34a" }} onClick={() => pick(w)}>
              <Portrait who={w} size={46} />
              <span>{SCIENTISTS[w].name}<small>{SCIENTISTS[w].line}</small></span>
            </button>
          ))}
        </div>
      )}
      <div className="d125-msg">{msg && <div className="d125-box">{msg}</div>}</div>
      {finished && (
        <>
          <KingdomRow show={["monera", "protista", "fungi", "plantae", "animalia"]} />
          <div className="d125-def"><b>The big idea:</b> classification changes as we discover more, from habitat-only to five kingdoms. Next up: <b>12.6 Five Kingdom Classification</b>.</div>
        </>
      )}
    </>
  );
}

/* ============================================================
   Lesson shell
   ============================================================ */
const SLIDES = [
  { title: "Why do we classify?",           hint: "Hunt for one book, first in a mess, then in order.",             C: SlideLibrary },
  { title: "Aristotle: sort by habitat",    hint: "Send each animal to land, water or air.",                        C: SlideAristotle },
  { title: "Linnaeus: two kingdoms",        hint: "Ask two questions about each organism to find its kingdom.",     C: SlideLinnaeus },
  { title: "The microbes that don't fit",   hint: "Try to squeeze each microbe into Plantae or Animalia.",          C: SlideMisfits },
  { title: "Haeckel: a third kingdom",      hint: "Look at pond water with and without a microscope.",              C: SlideHaeckel },
  { title: "Copeland: four kingdoms",       hint: "Zoom in and compare the cells.",                                 C: SlideCopeland },
  { title: "Whittaker: five kingdoms",      hint: "Investigate the mushroom with four clues.",                      C: SlideWhittaker },
  { title: "Timeline: put it in order",     hint: "Rebuild the story of classification, oldest to newest.",         C: SlideTimeline },
];

export default function ClassificationSystems() {
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState(Array(TOTAL).fill(false));
  const finish = (i) => setDone((d) => (d[i] ? d : d.map((v, j) => (j === i ? true : v))));
  const firstOpen = done.indexOf(false);
  const maxOpen = TOTAL - 1;
  const S = SLIDES[idx];
  const Slide = S.C;

  return (
    <div className="d125-page">
      <div className="d125-head">
        <h1>12.5 Biological Classification Systems Over Time</h1>
        
      </div>
      <div className="d125-bars" role="tablist">
        {SLIDES.map((s, i) => (
          <button key={i} className={i === idx ? "on" : done[i] ? "seen" : ""} onClick={() => setIdx(i)} disabled={i > maxOpen} aria-label={`Slide ${i + 1}: ${s.title}`} />
        ))}
      </div>
      <h2>{S.title}</h2>
      <p>{S.hint}</p>
      <div className="d125-lab" key={idx}>
        <Slide onDone={() => finish(idx)} />
       </div>
      <div className="d125-foot">
        <button className="d125-btn ghost" onClick={() => setIdx(idx - 1)} disabled={idx === 0}>← Back</button>
        <button className="d125-btn" onClick={() => setIdx(idx + 1)} disabled={idx === TOTAL - 1}>Next →</button>
      </div>
    </div>
  );
}

/* Portraits cropped from your images (embedded so no extra files are needed) */
const PORTRAITS = {
  whittaker: "data:image/jpeg;base64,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",
  copeland: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5Ojf/2wBDAQoKCg0MDRoPDxo3JR8lNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzf/wAARCADIAMgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCwmFYipJG/d9apyyBWDfnTXlyODQA2eQhun1pm/IqG4YgE5/KoIJCTjJoA09/yVWdsHPcUquAPrUTnLc+tAEgf5qHYkVCHwafnI5z0oAhZuv8ASiM5IFI3BNNXIINAFgE8/wBKC5YYPamBhjNRu+D7UAOBz160qvz6VAsgY09WG/rQBeilxxmrKH5cg/hWepyRj1q9GcjHNAE4k6ClYkrnNQ5HBqeNgB60ALC204NW4peOKpOfmGKmgbtmgCxLNwMiqby8kinztlcd6qPJ6ZoAmaUbRzVaSU5zUbSY654qB2LEc0AWGlHAFFV2BzlaKAJJpCyg9sVB5uBz2qSRlx1qrM20H09aAHTNnpxVaAkSn61MGDpUK8PmgC+Mke1MlyDTVfI+tJIeBQAA5qQEY5qo77TnpTbi9jtozJK2FFAFmRgFJ6Y71Rmv4IhjeGYdga5zUNcnuWKp8kX90H+dZZmaRvnJNAHbQXr3OBaqrE+uay9U1O8tZCgK8dQV4/nVnw1dxmFoXXIHQDgn8qyfEU0sl0yuhQDsc0ARya9duPkCIe5A602LWb8NuE272IFZWMGp4BnHY+tAHU6b4hQnbdpsP99en5V09vPHLEHiYOp6EHivP7aNmLDyiwUZIA5HvWxbPLprbojuR8FcHKt9aAOs3c4qaMkDNZllfJcqBjZKByh61qIwYUAOH3hnpUw46VXbAxxmpGbC5xn6UAErAnHSqjkAmnOWZj7VExOaAGS4LY54pFQHk091JIphJHrQAuMEUU7Ibk9/aigCq6njNRTLkEVemUDAxUBHJBoAqohUA80bCG6VbdQIxUKtn86AEUYAz60SNkU5j8vHrUe8HrQBXuMKhJ6DvXLazetcSiNcBE4/Gt3Xbpbe2Jzyeg9TXISyhgAB9T60AOG0gDBJ700RnPSowT2rsPCvhhtQxNdZWH+dAGBp7OsoCBic9iRWtf2d1eFWIdiBwWB/KvSLTQrC1iC29sgJ/iIq6LGNQDHGvy9WIoA8NuLWSJyrIQR1pLcEH2r1jVtAjud8pjAduTxXD6hoMtm7fISvUECgCTRkjBEhnVGTmNiPmU/4VPqN8xClFC4OWAwUJ9vrVC1RAjLMGjcDg4yKrXJRZMjIyPvIetAF4Tm5v45rVisvAIycZ/wrq9Pu0uF2kFZF+8jda8+inMU6SIw3KQVYjFddbaraXSLNvC3gI46Zz1oA6IAHpyRSHqKbBIHUMpHI704ct7UAQOMtn+VN285xUp+9jGTSEcgUARkcmo3XA5qyy8jjmmOAR70AVmbaODRSOATgiigCwxDHB7VDMmTkY6VM2VfgcUBCxJIoApz/AHAM1CqHk/j1q7LHuXAqEDyyQeaAIjwvFVnJyAo/OrUhyOKqXLCGCWQ9FXNAHKeIbrz7ry1PypwKoW1pNcyKkaE5PX0qN3MkrMepOa6fw9DtjBxy1ADdF8Ok3Ye8/wBWp+7/AHq9O0u3AiHlqAo4Cj0rBsbfJVsZHrium09TGpXOKAL0UZY59KmVFClcZFNjPoKsqgZcZ5oArNEG+UqCKzb3SRMhUAM3bPpW8yCgjpxxQB5Zq2i3EMx2xHBHKH+lcrdI0IaOWIlQ33hwVPvXvk9lBcxbJVBFY0vhOwa5ExG7HDIwyGFAHh6Ws82TDGXGccVOLO9t1+0eUyiMgkjtXucXh/S4HLQ2kKEjDKF+VvqKw/F+nxpDJLbooAjIMeOoHpQBzeg6rFfxcDbIoAcZ7+ta0b5frXA6DOtvqvyHCucYNd0jDfQA9x8+R0poYZpzHLYpqrz0oAfnJGKY4/GnnGBnimNycDtQBUkBEn1op04755ooAtS5B5FRh2DEVZnAXBqo7AHIzQAxtwOahfJap2JZfaq5HOegoAjfgcVk+IXxpcgUnJIHFa0g9fSqN/CslrKhzhgeRQBwcZw2a7PQoyturMMZ6VxyriYJ/tYrubZ1SJAOMAUAdTYHEIPetiJCzLtBwRXn58RiGTbbfPjhjj9K0IPH8dtGqyW2WA6g0AeiQLwPX3q4oG0e1cLp3xC0qZ9syyxZ4DHBFdXaarbXUPm28yshHUGgC8Dls077xwKz7u/js4WlkPyjniuavfiLY2cmxIJJfcHHNAHdr92kbpgVxFt8Q7adgixHJPPNa1v4ngmILEAE8gf0oA25c/41ynjaYx2bYwG2nHvXTJcRXEZkhcMp9K5X4gRGTQmnRiGhbP1BoA8kikKX6OpwfMBGPrXoqZGMntXnmnwG4vowo/jBzXpCAFFHegB4+tKFJYkUbcEZ4FTRjp0oAhl/pULcP2qzKN3X8arv97igCvcc55xRUV02D7iigDTuWyeOlU3ySfWrrDPB71UkXa5oAiRuxpjMC5Gaeg5NV7hNsmRQAO2f/rVXc8HB60/kjNRlT1oA4q9ilW6a4ZQF8zHHY5roJ0kuVjiRtofqwrP1yF4rlsD93OM49GFbmnR/6PFJ1IQd6AJLKKw0uMeYivKx+UHv7n0FPudQ0KQ7boOfmAzEny89efaobrSpLpkkZtsWeVHUitu58PaZqdom59u1QPl+Vhj04NAGJq2j2FqjXdttntlYCRHUpJFnuRwa0tAuorKRFjLeW/QA0vjSe3NjaW0btPOrZkdySzDFZFiS1/bRpx84wD6UAepTxxXNgvmLkHtXLajZaWkqpNFFkfMxxnaK6VWOxUOeF5IrnNRsbCDXYZLgMzS4cpKfkYdD+NAC6deeExIEW6WB/wC8Hx/TFatwlrG0P2mSG5tJjiK5Cj73ocdD7isaz8JxnXZLu0nWOGZGSSMgFSp/ken41u3Ohf6ZmwRPKcDzoT/q5B647N7igCUWj6dcrNZszwycSRHkAeoql46nEfhe7OB82ABXS21u0cKqwxgdK5zxbYHUls7LnZJP+8K9lHWgDj/CmgPFpLaleYiWQfut38VbEbYVeOam1EF9Se2U7bTT4QkSDoXb/AUyNTgUAKW/Onh8YNMZD2oxnAP40APZtxweDVWRwHxirDHGTVSQ5YkdaAKN6STxn8qKfcjJ70UAauCDxUE6kNuq0xCn61XuSDigCnnDUyTlsVKwyetRkZYigCD+LGKGHYdPWpCmPakK+vNAFS6tI7iOMydI23Zp1ht2BUGEHSrRUMjLyMiq0MBtpAuRsP3e9AHRWloDEpc8HpVxUht1PP0FQafcqIsEAgCql08k05wcKenNAGXqcaTSGYqQoPAIqDw/AJ9egGBhCWIxVvUFMcTM+cDp71f8Iaf8321lO9jxn0oA65ogJyQByO1PutOgvrcJPGCRyp9KiZzHyf0q/YnzEDDkHigCtZ2KQgKEx+FakcaouVxgUzuBipQMpigAm4UH2rImiEtxFKBnEm38/wD9VaNw+Iupz0qrbRkqJDgBSWoA53XkRLySOMY+fcx9TVSFflxUuoSefdyPngk4qOIHqPTvQA1+Gx0FMYfMRzihySwz69qe2CQSDzQA1k4wKrtHg89KvBPlB6/WopEy3T/61AGbMnOO1FWpoiW6YooAlbBFQOnzAE5Bqdx8x9KbMpOCO1AFbysNjGahZcPVzORjvVdxkkk896AIZFyMdBSAfL83XFSEZ5JpuMUARjgkdagudygPyQG6+lWSvzUXUYa2fA6UAOsJCCcN3rUiC8ZArCs3Kkc/jVm4vvLG0Hk/pQAeIZD5Q8gByhztJxmtPwxrsDWa286CKaMcHP3q5ieZpXEYzgmtnStAF1C8kwYMpyo9aAOnvdTZrf8AcWry7R/CQM/StfSN/wBkRpk2OwyUzkr7Vn6ZEi26MiYOMY96uRXHkvtLdfWgDSZgMcU3cQDjrURnWQEKeR2pd3H1oAinbcDluBWXe6xG1mYbfcHxtOR09a0bo7YZGrlVT5m96AE2ApubrSx8YAqVhlRimbSCaAK7/e/wqUDOBml25Yc1KEHFACoOcY6elNZOcjr6VMqmpNgI4FAFPyxjJH0oq2yfLnFFAFExnPHenPHhBnGakTBxmllHy4x2oAoMpRqikTPTjNWHBNV2bbgY6nFAEBTAzQi55xnHapXHU9qQDC5oAjdAMN2p7Krow9RSgDbz3/SkUENjIxQBlg7CccEcGm3KSMPNTk46Z61PqEBhl85T8r/eyOhqrHd7ZAuAeenagCmdSltSsklqx5+XpitvTfG0kX7mfT5BG/UoCSKhubT7WhaOLt6U+yn1Swj8sWQdRwCSOlAG/pviK7kDGw0yaaNT/GMfqcVfGo315EzLpEkUi8kM6jP0NUbC81R0VZLRI1buGziuk05CgLTLlz/KgAsd0qrK6FWI5FWWI3cYqMyBGO0ACm+av3ycAUAV9Xm22+xerHFY6rgZwKv3m+VlZgQp4FUmHOAeKAI3yUYIV3Y43dM+9Lt+X3NLGMDacEA9akTGMUAVY1y/0qcjBGKjK5lPpUwAPSgCaIccdaeRgU2AZTj+VShfl70ANIAGD0+lFPZQBz1ooAyoj0BqWTDICO1QK3zD3qxwB1oArSL3A/GqcygnPpV+T72D0qlOu1sigCPtzTD93BqUjjIxUTL0oAcAT0yKXGME/jSoT3pJpUgieSZgqKMkntQA2aI3MEkIHzFCwHrjmuaZGinXd0PIOOtaPgm8bV/FF1ckkQQQ7Y0PoTjP6Vua/oiANKnEDHJYD/VmgCvol7EVWOVQQffk10SnzNrDCqMceteeyibT5MTZ+Xo4+6a0bTxEpVA8m3aemeDQB6HEEaMDjHUcdKsPMiL8vXviuNXXIxtxcDHrmrcGrG8j22sbzMRyVHH50Aat3dAYUEZPpViwhaYK8oJUdB6mq2naYzyCW8OWJ4QdBXTW8IjA+XGOg9KAMrxKr2Xh2W6hjEjW5Err6r0b9P5VzFrf2+owrNbt7Mp6iu91IxnSb3zseX9nk3Z9NprwTR9Ql01rec5KEYdc/eFAHoSj5sVJ39qrW88VxEk0LbkcZBqwrEpjIFADMgPmnxnmojktkdKFk+cj39aANBDjpx7U8P07Gq6y5WlRx0JzQBM756nkUVDu5IzzjpRQBSKDjHY04+mKeAeMUxxgmgCJzyOtQSgtwatgAjkVGyfNxzQBSC4Jz+FIeODVh0Ic/LWTqurWWn5+1TgN/cXlj+FAF5SecVxnjHW/PkbT7Vv3an96w/iPpVfU/Flxco0NmnkRnILk5Yj+lc7nJ570AdV8ONQSy8RrFMcR3aeVk9m6r/h+NezRIrIUcAqRgg96+doCyujIxVwcqw7EdDXung7VxrejwXLH98PknA7OOv59fxoAytb8PXtpJ5unRm6tHzmAHMkXrtz95fbqK586faTbz5K7x95Sm1lPuDyK3L/xVbWviSe+Y+dbWYNoiq+PmyC7Ad/T8K1D4t8NX0YkulYDA2vJCckEkDBHI5FAFDQNM0p1Ba3j3+hUV1CmC3VY4o8sfuxRjk/h/U1jWVz4dmnLW+qfIeAmNpz/ALxHSr2v6rYabo0sVszwzXKbY3RSCCf4sn0oA3LO3ZHEs+PM7KOifT1+taIGRxWD4X1KXU9N/wBLI+227eVcADGWwCDjtkEHH1rXuLmK0tpbidtsUalmJ7AUAYHxB1MWWgyWiOBcXv7pfZf4j+X868evAvlqidFGK2fEOty6zqMly+QrHbEn9xB/U1hzElT160AbXhPVFty1ncuAhP7snoD6V1zMOx49q8sckHH61JDrd/ZOPJuGKf3W5FAHpnmc9OaQsN2TXKaX4rSYhbpBGxHLjkV0kdxHNFvjdWHqpoAspJj6dqcJCDjuaqLJtBz+FOWVd2c4xQBcEm1s0VTabc/U0UAaC/c4zmkde5oHHeory/tLNC1zcxR/VuT+FADyMZNVL67t7KMz3UixoO7Gue1TxtBHG0djC0j9nfgCuG1K/ur+Uy3czSMfU8D6CgDoNe8aSzbodLUxJ/z1P3j9B2rkZHkmcySuzsxyWY5JpApdgB3qZl5GB04FAEQWgDmpQtNIIagCVDgj2rovD/iabw7BqPlAk3MI8n0WXoG/Ik/gK5tB3qWZd8GO680ARK/mS7icbjkk/wA66W5eKXTWdSNgCxKgHX7v9FJ/H3NcnyK3dGvBaeZl8nAwpP3vagBscciEM1wGXI7j5uemOvSux1PUjPZxwtCxmcAqwc/ez1Ark7aEy3KRxKNzngE4ruoILayhsZppo2uUaPaDyOTzgjIOB60AO8Jar/YXihNKvpXSa8G2WJo8BHPKMXz8xPI/EUnxA8VG7u5NJsn/ANHgOJ2H8bj+H6CuG8YaidT8RXF/E5ALjyyOCoHTFVbZjIxLkszHLEnkn1NAGjDln3OMk85p7Kdpz0JqKMgFeccHtUxAZD9elAGfMuD0qncJ8pOa05cc896pTrkemaAK0XAFalndz2xzDKy4568GsqI9OKuxHIFAHTWXiAvhbpCP9pf61qRXSTj90wb0wa41CASTmpIJWhkDo5BoA7iHJP8AWisbT9ZIwtwNw9RwaKAOZuNRvJWO65lJ6/fNUcvIxLksT3JzRRQAyYgCqpBc8CiigB8aFDk45GKfkE89KKKADGc80MmFOetFFADB8jYq3ANykDuMUUUAUpozFIyMOlWlSRrcTIFxGOcDB/8Ar0UUAdBpM9xDeJbWcQa7ilLkSxKeQAMc/jXWrp93LBFHbInmxkMZP4E/2ifSiigDzS9h8m9mt1cOIpCm4dGwcZqxbrg859qKKALXmAYOMkVLGyHILCiigBjqAhJI6cVSkJyM9jg0UUAU0PJHvWhbqdoJoooAnK4UgHPuKA2ODyKKKALELLuAHHHU0UUUAf/Z",
  haeckel: "data:image/jpeg;base64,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",
  linnaeus: "data:image/jpeg;base64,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",
  aristotle: "data:image/jpeg;base64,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",
};