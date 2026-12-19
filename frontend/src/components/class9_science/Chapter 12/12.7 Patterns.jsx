import { useState } from "react";
import "./12.7 Patterns.css";
import tigerFan from "../asset/tiger_pyramid.png";
import peaFan from "../asset/pea_pyramid.png";

/* ============ 12.7 ADAPTATIONS ============ */
const ADAPT = [
  { k: "fish", e: "🐟", name: "Fish", env: "Water", color: "#0ea5e9",
    feats: [{ s: "Fins", f: "Help the fish move and steer through water." }, { s: "Gills", f: "Take oxygen from the water so the fish can breathe." }] },
  { k: "bird", e: "🐦", name: "Bird", env: "Air", color: "#6366f1",
    feats: [{ s: "Feathers", f: "Make flight possible and cover the body." }, { s: "Hollow bones", f: "Keep the body light, which makes flight possible." }] },
  { k: "camel", e: "🐪", name: "Camel", env: "Desert", color: "#d97706",
    feats: [{ s: "Fat storage", f: "Stores energy, so the camel survives long journeys with little food." }] },
  { k: "bear", e: "🐻‍❄️", name: "Polar bear", env: "Arctic ice", color: "#0891b2",
    feats: [{ s: "Thick fur", f: "Keeps the body warm under extreme cold." }] },
  { k: "mamm", e: "🐄", name: "Mammals", env: "Many habitats", color: "#e11d48",
    feats: [{ s: "Mammary glands", f: "Feed the young with milk, which improves their chance of survival." }] },
];

function SlideAdapt() {
  const [sel, setSel] = useState(null);
  const [show, setShow] = useState(false);
  const c = ADAPT.find((x) => x.k === sel);
  return (
    <>
      <p>Today's animal diversity is the outcome of changes in body structure over very long periods of time. Tap an animal to see how its structure helps it survive.</p>
      <div className="p127-key"><b>Key idea:</b> Structure → function → survival in a particular environment.</div>

      <div className="p127-pick adp-pick">
        {ADAPT.map((x) => (
          <button key={x.k} type="button" className={"p127-th" + (sel === x.k ? " on" : "")} style={{ "--c": x.color }}
            onClick={() => setSel(sel === x.k ? null : x.k)}>
            <span className="adp-emoji">{x.e}</span>{x.name}
          </button>
        ))}
      </div>

      {c ? (
        <div className="p127-detail" style={{ "--c": c.color }} key={c.k}>
          <h2>{c.name}<span>Lives in: {c.env}</span></h2>
          <div className="adp-flow">
            <div className="adp-step"><small>Environment</small><b>{c.env}</b></div>
            <i>➜</i>
            <div className="adp-step"><small>Structure</small><b>{c.feats.map((f) => f.s).join(" + ")}</b></div>
            <i>➜</i>
            <div className="adp-step on"><small>Result</small><b>Survives</b></div>
          </div>
          <ul>{c.feats.map((f) => <li key={f.s}><b>{f.s}:</b> {f.f}</li>)}</ul>
        </div>
      ) : (
        <p className="p127-hint">Tap an animal to see its structures.</p>
      )}

      <div className="p127-ponder">
        <b>Think:</b> Why do animals in different habitats have different body structures?
        <div className="p127-row-c" style={{ marginTop: 8 }}>
          <button type="button" className="p127-chip" onClick={() => setShow(!show)}>{show ? "Hide answer" : "Show answer"}</button>
        </div>
        {show && <div style={{ marginTop: 8 }}>Each environment poses different challenges, such as breathing in water, flying, cold or lack of food. Structures that help an animal tackle these challenges support its survival, so animal diversity reflects a wide range of body forms found in different environments.</div>}
      </div>
    </>
  );
}

/* ============ 12.7.1 HIERARCHY ============ */
/* geo: fr = outer radius of each band, from Species (centre) to Kingdom (outside), measured on the image
        k  = vertical stretch of the arcs, deg = angle of the left edge, lp = room for the left labels */
const HIER = {
  tiger: {
    name: "Tiger", tbl: "Tiger", color: "#ea580c", img: tigerFan, W: 900, H: 856,
    
    geo: { fr: [210, 395, 578, 763, 949, 1134, 1318, 1503], k: 1, deg: 72, lp: 260 },


    rows: [
      { lv: "Kingdom", v: "Animalia" },
      { lv: "Phylum", v: "Chordata" },
      { lv: "Sub-phylum", v: "Vertebrata" },
      { lv: "Class", v: "Mammalia" },
      { lv: "Order", v: "Carnivora" },
      { lv: "Family", v: "Felidae" },
      { lv: "Genus", v: "Panthera" },
      { lv: "Species", v: "P. tigris" },
    ],
  },
  pea: {
    name: "Pea plant", tbl: "Pea", color: "#16a34a", img: peaFan, W: 900, H: 828,
    
    geo: { fr: [281, 450, 703, 960, 1215, 1488, 1781], k: 1.36, deg: 45.3, lp: 320 },
    rows: [
      { lv: "Kingdom", v: "Plantae" },
      { lv: "Phylum", v: "Magnoliophyta" },
      { lv: "Class", v: "Magnoliopsida" },
      { lv: "Order", v: "Fabales" },
      { lv: "Family", v: "Fabaceae" },
      { lv: "Genus", v: "Pisum" },
      { lv: "Species", v: "P. sativum" },
    ],
  },
};
const CMP = [
  { k: "lion", e: "🦁", name: "Lion", share: "Genus" },
  { k: "cat", e: "🐈", name: "House cat", share: "Family" },
  { k: "wolf", e: "🐺", name: "Wolf", share: "Order" },
  { k: "cow", e: "🐄", name: "Cow", share: "Class" },
  { k: "frog", e: "🐸", name: "Frog", share: "Sub-phylum" },
  { k: "ant", e: "🐜", name: "Ant", share: "Kingdom" },
];
const ADDR = [
  ["Country", "Kingdom"], ["State", "Phylum"], ["District", "Class"], ["City", "Order"],
  ["Locality", "Family"], ["Street", "Genus"], ["House", "Species"],
];
const ORDER7 = ["Kingdom", "Phylum", "Class", "Order", "Family", "Genus", "Species"];
const JUMBLE = ["Family", "Kingdom", "Species", "Class", "Phylum", "Genus", "Order"];

function Build() {
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState(null);
  const tap = (lv) => {
    if (lv === ORDER7[step]) { setStep(step + 1); setMsg({ bad: false, t: `Right: ${lv}.` }); }
    else setMsg({ bad: true, t: "Not yet. Remember: start from the broadest group and move towards the most specific one." });
  };
  const left = JUMBLE.filter((x) => ORDER7.indexOf(x) >= step);
  return (
    <>
      <p>Build the pyramid from the broadest group to the most specific one. Tap the levels in order.</p>
      <div className="hier-pyr">
        {ORDER7.slice(0, step).map((lv, i) => (
          <div key={lv} className="hier-row lit static" style={{ width: 100 - i * 10 + "%", "--c": "#0ea5e9" }}><span>{lv}</span></div>
        ))}
      </div>
      {step < 7 ? (
        <div className="p127-row-c">
          {left.map((lv) => <button key={lv} type="button" className="p127-chip" onClick={() => tap(lv)}>{lv}</button>)}
        </div>
      ) : (
        <div className="p127-box">🎉 <b>Pyramid complete!</b> Kingdom → Phylum → Class → Order → Family → Genus → Species.
          <div className="p127-row-c" style={{ marginTop: 8 }}><button type="button" className="p127-chip on" onClick={() => { setStep(0); setMsg(null); }}>Build again</button></div>
        </div>
      )}
      {msg && step < 7 && <div className={"p127-box" + (msg.bad ? " bad" : "")}>{msg.t}</div>}
    </>
  );
}

/* ---------- textbook fan: your image + labels + clickable bands, all in one SVG ---------- */
const DEBUG = false; // true = show red band outlines while adjusting geo
const TOP = 200;      // room above the fan for the level names

function Fan({ d, shared = -1 }) {
  const [sel, setSel] = useState(null);
  const { rows, W, H, geo } = d;
  const n = rows.length;
  const th = (geo.deg * Math.PI) / 180;
  const s = W / geo.fr[n - 1];
  const band = (i) => {
    const j = n - 1 - i; // Species is the centre band
    return { r0: (j === 0 ? 0 : geo.fr[j - 1]) * s, r1: geo.fr[j] * s };
  };
  const P = (r, a) => [r * Math.cos(a), geo.k * r * Math.sin(a)];
  const path = (i) => {
    const { r0, r1 } = band(i);
    const [x1, y1] = P(r1, 0), [x2, y2] = P(r1, th), [x3, y3] = P(r0, th);
    let t = `M${r0} 0L${x1} ${y1}A${r1} ${geo.k * r1} 0 0 1 ${x2} ${y2}L${x3} ${y3}`;
    t += r0 > 0 ? `A${r0} ${geo.k * r0} 0 0 0 ${r0} 0Z` : "Z";
    return t;
  };
  const toggle = (i) => setSel(sel === i ? null : i);
  const r = sel !== null ? rows[sel] : null;

  return (
    <div className="hier-card">
      <div className="hier-fig">
        <svg viewBox={`${-geo.lp} ${-TOP} ${W + geo.lp + 10} ${H + TOP + 10}`} className="hier-svg" role="group" aria-label={"Classification pyramid of " + d.name}>
          <image href={d.img} x="0" y="0" width={W} height={H} />

          {rows.map((x, i) => {
            const { r0, r1 } = band(i);
            const rm = (r0 + r1) / 2;
            const [lx, ly] = P(rm, th);
            const bold = sel === i;
            return (
              <g key={x.lv}>
                <text x={rm - 6} y={-10} fontSize="27" fontWeight={bold ? 800 : 700} fill="#334155"
                  transform={`rotate(-90 ${rm - 6} -10)`} pointerEvents="none">{x.lv}</text>
                <text x={lx - 12} y={ly + 8} fontSize="27" textAnchor="end" fontStyle="italic"
                  fontWeight={bold ? 800 : 500} fill="#1e293b" pointerEvents="none">{x.v}</text>
              </g>
            );
          })}

          {rows.map((x, i) => (
            <path key={x.lv} d={path(i)}
              className={"hier-hit" + (DEBUG ? " dbg" : "")}
              style={{ fill: shared >= 0 && i > shared ? "rgba(255,255,255,.72)" : "transparent" }}
              tabIndex={0} role="button" aria-label={x.lv + ": " + x.v}
              onClick={() => toggle(i)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(i); } }} />
          ))}
          {r && <path d={path(sel)} fill="none" stroke="#0f172a" strokeWidth="6" pointerEvents="none" />}
        </svg>

        <table className="hier-tbl" style={{ "--c": d.color }}>
          <thead><tr><th colSpan="2">{d.tbl}</th></tr></thead>
          <tbody>
            {rows.map((x, i) => (
              <tr key={x.lv} className={sel === i ? "sel" : ""} onClick={() => toggle(i)}>
                <td>{x.lv}</td><td><i>{x.v}</i></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {r ? (
        <div className="p127-detail" style={{ "--c": d.color }} key={d.name + sel}>
          <h2>{r.lv}<span>{r.v}</span></h2>
          <div className="hier-meter">
            <label>Number of organisms in the group</label>
            <div><span style={{ width: 100 - (sel * 90) / (n - 1) + "%", background: "#94a3b8" }} /></div>
            <label>Features they share</label>
            <div><span style={{ width: 10 + (sel * 90) / (n - 1) + "%", background: d.color }} /></div>
          </div>
        </div>
      ) : (
        <p className="p127-hint">Tap a band or a table row to see how the group narrows down.</p>
      )}
    </div>
  );
}

function SlideHierarchy() {
  const [tab, setTab] = useState(0);
  const [cmp, setCmp] = useState(null);
  const cm = CMP.find((x) => x.k === cmp);
  const shared = cm ? HIER.tiger.rows.findIndex((r) => r.lv === cm.share) : -1;
  const TABS = ["Pyramid", "Like an address", "Build it"];

  return (
    <>
      <div className="p127-row-c">
        {TABS.map((t, i) => (
          <button key={t} type="button" className={"p127-chip" + (tab === i ? " on" : "")} onClick={() => setTab(i)}>{t}</button>
        ))}
      </div>

      {tab === 0 && (
        <>
          <p>Classification goes step by step, from very broad groups to smaller, more specific ones. At each lower level, organisms share more common features. Every lower group is a part of the group above it.</p>
          <div className="p127-key"><b>Key idea:</b> Kingdom → Phylum → Class → Order → Family → Genus → Species.</div>

          <Fan d={HIER.tiger} shared={shared} />

          <div className="p127-def">
            <b>How close is the relative?</b> Pick an animal and see how far it shares the tiger's classification.
            <div className="p127-row-c" style={{ marginTop: 8 }}>
              {CMP.map((x) => (
                <button key={x.k} type="button" className={"p127-chip" + (cmp === x.k ? " on" : "")} onClick={() => setCmp(cmp === x.k ? null : x.k)}>{x.e} {x.name}</button>
              ))}
            </div>
            {cm && <div style={{ marginTop: 8 }}>A tiger and a {cm.name.toLowerCase()} share every level down to <b>{cm.share}</b>{cm.share === "Genus" ? ", but they are different species." : ", and then they separate into different groups."}</div>}
          </div>

          <Fan d={HIER.pea} />

          <p className="hier-cap">Fig. 12.17: Pyramids showing levels, from kingdom at the top to species at the base, with the examples of a tiger and a pea plant.</p>
          <div className="p127-meet"><b>Remember:</b> the more levels two organisms share, the more closely they are related.</div>
        </>
      )}

      {tab === 1 && (
        <>
          <p>The arrangement works like an address. A house address helps us locate a place exactly, and classification helps scientists identify, compare and study organisms accurately.</p>
          <div className="hier-addr">
            {ADDR.map(([a, b], i) => (
              <div key={a} className="hier-pair" style={{ animationDelay: i * 0.08 + "s" }}>
                <span>{a}</span><i>≈</i><b>{b}</b>
              </div>
            ))}
          </div>
          <div className="p127-def"><b>Tiger's address:</b> Animalia › Chordata › Vertebrata › Mammalia › Carnivora › Felidae › Panthera › <i>P. tigris</i></div>
          <div className="p127-def"><b>Pea's address:</b> Plantae › Magnoliophyta › Magnoliopsida › Fabales › Fabaceae › Pisum › <i>P. sativum</i></div>
          <div className="p127-meet"><b>Remember:</b> this is only a comparison. Like a postal address, the classification address narrows down from the biggest area to one exact place.</div>
        </>
      )}

      {tab === 2 && <Build />}
    </>
  );
}

/* ================= SLIDES ================= */
const SLIDES = [
  { title: "Adaptations: structure helps survival", node: <SlideAdapt /> },
  { title: "The hierarchy of classification", node: <SlideHierarchy /> },
];

/* ================= PAGE ================= */
export default function Patterns127() {
  const [n, setN] = useState(0);
  return (
    <div className="p127-page">
      <div><span className="p127-tag">12.7</span></div>
      <h1>{SLIDES[n].title}</h1>
      <div className="p127-bars">
        {SLIDES.map((s, i) => (
          <button key={s.title} type="button" aria-label={s.title} className={i === n ? "on" : ""} onClick={() => setN(i)} />
        ))}
      </div>
      <div className="p127-lab" key={n}>{SLIDES[n].node}</div>
      <div className="p127-foot">
        <button type="button" className="p127-btn" disabled={n === 0} onClick={() => setN(n - 1)}>Back</button>
        <span>{n + 1} / {SLIDES.length}</span>
        <button type="button" className="p127-btn" disabled={n === SLIDES.length - 1} onClick={() => setN(n + 1)}>Next</button>
      </div>
    </div>
  );
}