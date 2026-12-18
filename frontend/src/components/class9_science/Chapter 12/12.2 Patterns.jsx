import { useState } from "react";
import "./12.2 Patterns.css";
import webImg from "../asset/12.png";

const P = "d122-";

/* ---------- Slide 1 : diversity is the result of evolution ---------- */
const NODES = [
  { id: "a", s: 0, x: 200, y: 190, c: "#64748b", l: "Common ancestor" },
  { id: "p", s: 1, x: 90, y: 130, p: "a", c: "#16a34a", l: "Plants" },
  { id: "f", s: 1, x: 160, y: 120, p: "a", c: "#a16207", l: "Fungi" },
  { id: "m", s: 1, x: 240, y: 120, p: "a", c: "#7c3aed", l: "Microbes" },
  { id: "n", s: 1, x: 310, y: 130, p: "a", c: "#ea580c", l: "Animals" },
  { id: "p1", s: 2, x: 60, y: 70, p: "p", c: "#16a34a" },
  { id: "p2", s: 2, x: 105, y: 65, p: "p", c: "#16a34a" },
  { id: "f1", s: 2, x: 150, y: 62, p: "f", c: "#a16207" },
  { id: "m1", s: 2, x: 215, y: 62, p: "m", c: "#7c3aed" },
  { id: "n1", s: 2, x: 275, y: 65, p: "n", c: "#ea580c" },
  { id: "n2", s: 2, x: 325, y: 70, p: "n", c: "#ea580c" },
  ...[[40, 20, "p1"], [70, 15, "p1"], [95, 15, "p2"], [125, 20, "p2"], [145, 12, "f1"], [175, 18, "f1"], [205, 12, "m1"], [235, 18, "m1"], [265, 14, "n1"], [295, 18, "n1"], [320, 12, "n2"], [350, 20, "n2"]]
    .map(([x, y, p], k) => ({ id: "t" + k, s: 3, x, y, p, c: ["#16a34a", "#16a34a", "#16a34a", "#16a34a", "#a16207", "#a16207", "#7c3aed", "#7c3aed", "#ea580c", "#ea580c", "#ea580c", "#ea580c"][k] })),
];
const ERA = [
  "Long ago: one simple ancestor.",
  "Millions of years: living things split into major groups.",
  "More time: each group branches into many species.",
  "Today: the huge variety of life we see is the result of this long process of evolution.",
];

function Evolve() {
  const [s, setS] = useState(0);
  const shown = NODES.filter((n) => n.s <= s);
  return (
    <>
      <div className={P + "lab"}>
        <svg className={P + "scene"} viewBox="0 0 400 220" role="img" aria-label="Tree of life growing">
          {shown.filter((n) => n.p).map((n) => {
            const p = NODES.find((q) => q.id === n.p);
            return <path key={"l" + n.id} className={P + "pop"} d={`M${p.x} ${p.y} Q${p.x} ${(p.y + n.y) / 2} ${n.x} ${n.y}`} stroke={n.c} strokeWidth={n.s === 1 ? 5 : n.s === 2 ? 3 : 1.6} fill="none" strokeLinecap="round" />;
          })}
          {shown.map((n) => (
            <g key={n.id} className={P + "pop"}>
              <circle cx={n.x} cy={n.y} r={n.s === 3 ? 5 : n.s === 2 ? 6 : 9} fill={n.c} />
              {n.l && s === n.s && <text x={n.x} y={n.y - 16} className={P + "sm"}>{n.l}</text>}
            </g>
          ))}
          <text x="12" y="18" className={P + "sm"} style={{ textAnchor: "start" }}>{["Start", "Step 1", "Step 2", "Step 3"][s]}</text>
        </svg>
        <div className={P + "row"}>
          <button className={P + "btn"} disabled={s === 3} onClick={() => setS(s + 1)}>Let time pass</button>
          <button className={P + "chip"} disabled={s === 0} onClick={() => setS(0)}>Start again</button>
        </div>
        <div className={P + "box"}>{ERA[s]}</div>
      </div>
      <div className={P + "def"}><b>Biodiversity</b> that we see today is the result of millions of years of evolution.</div>
    </>
  );
}

/* ---------- Slide 2 : how vast ---------- */
const GRP = [
  { id: "ins", n: "Insects", v: 1000000, c: "#f59e0b" },
  { id: "pla", n: "Plants", v: 390000, c: "#16a34a" },
  { id: "fun", n: "Fungi", v: 150000, c: "#a16207" },
  { id: "bir", n: "Birds", v: 11000, c: "#0ea5e9" },
  { id: "mam", n: "Mammals", v: 6500, c: "#ef4444" },
];

function Vast() {
  const [on, setOn] = useState([]);
  const [india, setIndia] = useState(0);
  const tog = (id) => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);
  return (
    <>
      <p>Tap a group to add its bar. Numbers are rounded, approximate counts of species described so far.</p>
      <div className={P + "lab"}>
        {GRP.map((g) => (
          <div key={g.id} className={P + "brow"}>
            <span>{g.n}</span>
            <div className={P + "bar"}><i className={P + "fill"} style={{ width: on.includes(g.id) ? Math.max((g.v / 1000000) * 100, 0.4) + "%" : "0%", background: g.c }} /></div>
            <span>{on.includes(g.id) ? "about " + g.v.toLocaleString("en-IN") : "?"}</span>
          </div>
        ))}
        <div className={P + "row"}>
          {GRP.map((g) => <button key={g.id} className={P + "chip" + (on.includes(g.id) ? " on" : "")} onClick={() => tog(g.id)}>{g.n}</button>)}
        </div>
        <div className={P + "box"}>Birds and mammals look tiny next to insects, but every group is part of the same web of life. Many species are still undiscovered.</div>
      </div>
      <h2>Land area vs. species in India</h2>
      <div className={P + "lab"}>
        <div className={P + "brow"}><span>Land area</span><div className={P + "bar"}><i className={P + "fill"} style={{ width: india >= 1 ? "2.4%" : "0%", background: "#0ea5e9" }} /></div><span>{india >= 1 ? "about 2.4%" : "?"}</span></div>
        <div className={P + "brow"}><span>Species</span><div className={P + "bar"}><i className={P + "fill"} style={{ width: india >= 2 ? "8%" : "0%" }} /></div><span>{india >= 2 ? "about 7 to 8%" : "?"}</span></div>
        <div className={P + "row"}>
          <button className={P + "btn"} disabled={india >= 2} onClick={() => setIndia(india + 1)}>{india === 0 ? "Show land area" : "Show species"}</button>
          <button className={P + "chip"} disabled={india === 0} onClick={() => setIndia(0)}>Reset</button>
        </div>
        {india >= 2 && <div className={P + "def"}>India covers a small part of the world's land but holds a much larger share of its species, which is why it is called a biodiversity hotspot country.</div>}
      </div>
    </>
  );
}

/* ---------- Slide 3 : web of interdependence ---------- */
/* ---------- Slide 3 : web of life (uses 12.png) ---------- */
const W = 1000;
const ASPECT = 1544 / 2380;           // height / width of 12.png. Change if your file differs
const H = W * ASPECT;
const TOP = 0.07 * H;                 // hides the grey strip at the top of the picture. Use 0 if you cropped it
const VB = `120 ${TOP} 760 ${620 - TOP}`;

// centre and radius of each round picture, as fractions of the whole image
const ORG = [
  { id: "he", n: "Plant-eaters", fx: 0.3008, fy: 0.3381, fr: 0.0664, need: ["pl"], dx: 0.0 },
  { id: "bi", n: "Birds", fx: 0.645, fy: 0.2821, fr: 0.0611, need: ["pl", "be"], dx: 0.6 },
  { id: "pl", n: "Plants", fx: 0.4979, fy: 0.6788, fr: 0.0611, need: ["mi", "be"], dx: 1.2 },
  { id: "mi", n: "Soil microbes", fx: 0.2275, fy: 0.7542, fr: 0.0611, need: [], dx: 1.8 },
  { id: "be", n: "Bees", fx: 0.7687, fy: 0.7179, fr: 0.0611, need: ["pl"], dx: 2.4 },
].map((o) => ({ ...o, x: o.fx * W, y: o.fy * H, r: o.fr * W }));

const by = (id) => ORG.find((o) => o.id === id);
const EDGES = ORG.flatMap((t) => t.need.map((f) => ({ f, t: t.id })));
const MSG = {
  "mi>pl": "Plants get no nutrients from the soil, so they wilt and drop leaves.",
  "be>pl": "No pollination, so flowers never turn into fruits.",
  "pl>be": "Bees lose the nectar they feed on.",
  "pl>he": "Plant-eaters run out of food.",
  "pl>bi": "Birds lose their fruit and a place to perch and nest.",
  "be>bi": "Birds lose the insects they eat.",
};

function line(f, t) {
  const a = by(f), b = by(t);
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  const ux = dx / d, uy = dy / d;
  const two = b.need.includes(f) && a.need.includes(t);   // pair that depends on each other
  const nx = -uy * (two ? 11 : 0), ny = ux * (two ? 11 : 0);
  const s = a.r + 30, e = b.r + 36;
  const x1 = a.x + ux * s + nx, y1 = a.y + uy * s + ny;
  const x2 = b.x - ux * e + nx, y2 = b.y - uy * e + ny;
  return { x1, y1, x2, y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 };
}

function Web() {
  const [gone, setGone] = useState([]);
  const has = (id) => gone.includes(id);
  const toggle = (id) => setGone(has(id) ? gone.filter((x) => x !== id) : [...gone, id]);
  const risk = (o) => !has(o.id) && o.need.some(has);
  const lost = EDGES.filter((e) => has(e.f) && !has(e.t));
  const nRisk = ORG.filter(risk).length;
  return (
    <>
      <p>Tap a living thing in the picture, or use the buttons, to remove it. Watch what happens to the others.</p>
      <div className={P + "lab"}>
        <svg className={P + "scene"} viewBox={VB} role="img" aria-label="Plants, bees, a bird, a deer and soil microbes depend on each other">
          <defs>
            {ORG.map((o) => <clipPath key={o.id} id={"d122c-" + o.id}><circle cx={o.x} cy={o.y} r={o.r + 26} /></clipPath>)}
            <marker id="d122ok" markerWidth="4" markerHeight="4" refX="3.2" refY="2" orient="auto"><path d="M0 0 L4 2 L0 4Z" fill="#0369a1" /></marker>
            <marker id="d122bad" markerWidth="4" markerHeight="4" refX="3.2" refY="2" orient="auto"><path d="M0 0 L4 2 L0 4Z" fill="#ef4444" /></marker>
          </defs>

          {/* the five round pictures, each cut out of 12.png */}
          {ORG.map((o) => (
            <g key={o.id} className={P + "zone"} tabIndex="0" role="button" aria-label={o.n} onClick={() => toggle(o.id)} onKeyDown={(e) => e.key === "Enter" && toggle(o.id)}>
              <circle cx={o.x} cy={o.y} r={o.r + 14} fill="transparent" stroke="#94a3b8" strokeWidth="3" strokeDasharray="8 7" opacity={has(o.id) ? 1 : 0} />
              <g className={`${P}org ${P}o-${o.id}${has(o.id) ? " " + P + "gone" : ""}${risk(o) ? " " + P + "sad" : ""}`}>
                <g className={P + "bob"} style={{ animationDelay: o.dx + "s" }}>
                  <image href={webImg} x="0" y="0" width={W} height={H} preserveAspectRatio="none" clipPath={`url(#d122c-${o.id})`} />
                </g>
              </g>
            </g>
          ))}

          {/* arrows: who depends on whom */}
          {EDGES.map((e) => {
            const l = line(e.f, e.t);
            const bad = has(e.f) && !has(e.t);
            const dim = has(e.t);
            return (
              <g key={e.f + e.t} opacity={dim ? 0.12 : 1} style={{ pointerEvents: "none", transition: "opacity .5s" }}>
                <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="#fff" strokeWidth="10" strokeLinecap="round" opacity=".9" />
                <line className={bad ? "" : P + "flow"} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={bad ? "#ef4444" : "#0369a1"} strokeWidth="5" strokeLinecap="round" strokeDasharray={bad ? "6 10" : undefined} markerEnd={`url(#d122${bad ? "bad" : "ok"})`} />
                {bad && <path d={`M${l.mx - 10} ${l.my - 10} l20 20 m0 -20 l-20 20`} stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />}
              </g>
            );
          })}

          {/* name tags */}
          {ORG.map((o) => {
            const w = o.n.length * 9.2 + 26;
            return (
              <g key={o.id} style={{ pointerEvents: "none" }} opacity={has(o.id) ? 0.45 : 1}>
                <rect x={o.x - w / 2} y={o.y + o.r + 29} width={w} height="30" rx="15" fill="#fff" fillOpacity=".95" stroke="#94a3b8" strokeWidth="1.5" />
                <text x={o.x} y={o.y + o.r + 50} style={{ fontSize: 17, fontWeight: 700 }}>{o.n}</text>
              </g>
            );
          })}

          {/* at-risk rings */}
          {ORG.filter(risk).map((o) => (
            <g key={o.id} style={{ pointerEvents: "none" }}>
              <circle className={P + "ring"} cx={o.x} cy={o.y} r={o.r + 16} fill="none" stroke="#ef4444" strokeWidth="5" strokeDasharray="12 9" />
              <circle cx={o.x + o.r * 0.78} cy={o.y - o.r * 0.78} r="15" fill="#ef4444" />
              <text x={o.x + o.r * 0.78} y={o.y - o.r * 0.78 + 7} style={{ fill: "#fff", fontSize: 20 }}>!</text>
            </g>
          ))}
        </svg>
        <div className={P + "row"}>
          {ORG.map((o) => (
            <button key={o.id} className={P + "chip" + (has(o.id) ? " on" : "")} onClick={() => toggle(o.id)}>{has(o.id) ? "Bring back" : "Remove"} {o.n.toLowerCase()}</button>
          ))}
        </div>
        <div className={P + "box"}>
          {gone.length === 0 && "Blue moving arrows show who depends on whom. Remove one living thing and its arrows break."}
          {gone.length > 0 && <><b>{nRisk} group{nRisk === 1 ? "" : "s"} at risk</b>
            {lost.length ? <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>{lost.map((e) => <li key={e.f + e.t}>{MSG[e.f + ">" + e.t]}</li>)}</ul> : "Nothing else depends on what you removed. Try another one."}</>}
        </div>
      </div>
      <div className={P + "def"}>Living things depend on each other, so losing biodiversity in one place can affect many others, including people.</div>
    </>
  );
}

const SLIDES = [
  { tag: "12.2", t: "Where does biodiversity come from?", C: Evolve },
  { tag: "12.2", t: "How vast is biodiversity?", C: Vast },
  { tag: "12.2", t: "Why does every species matter?", C: Web },
];

export default function Diversity122() {
  const [i, setI] = useState(0);
  const S = SLIDES[i];
  return (
    <div className={P + "page"}>
      <span className={P + "tag"}>{S.tag}</span>
      <h1>How Vast Is Biodiversity?</h1>
      <div className={P + "bars"}>
        {SLIDES.map((_, k) => <button key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={"Slide " + (k + 1)} />)}
      </div>
      <div className={P + "lab"} style={{ background: "transparent", border: 0, padding: 0 }}>
        <h2>{S.t}</h2>
        <S.C key={i} />
      </div>
      <div className={P + "foot"}>
        <button className={P + "btn"} disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className={P + "btn"} disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next</button>
      </div>
    </div>
  );
}