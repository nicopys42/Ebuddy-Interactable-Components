import { useState } from "react";
import "./5.2 Mixture.css";

/* ---------- shared bits ---------- */
function Choice({ n, q, opts, ans, why }) {
  const [p, setP] = useState(null);
  const done = p === ans;
  return (
    <div className="t52-q">
      <div className="t52-qh"><span className="t52-qn">{n}</span><span>{q}</span></div>
      <div className="t52-opts">
        {opts.map((o) => (
          <button key={o} disabled={done} onClick={() => setP(o)}
            className={"t52-opt" + (done && o === ans ? " ok" : p === o && !done ? " bad" : "")}>{o}</button>
        ))}
      </div>
      {done && <p className="t52-why">{why}</p>}
      {p && !done && <p className="t52-hint">Not quite. Try another option.</p>}
    </div>
  );
}

function NumQ({ n, q, ans, unit, why }) {
  const [v, setV] = useState("");
  const [r, setR] = useState(null);
  return (
    <div className="t52-q">
      <div className="t52-qh"><span className="t52-qn">{n}</span><span>{q}</span></div>
      <div className="t52-answer">
        <input type="number" inputMode="decimal" value={v} aria-label={`Answer for question ${n}`}
          onChange={(e) => { setV(e.target.value); setR(null); }} />
        <b>{unit}</b>
        <button className="t52-btn" disabled={v === ""} onClick={() => setR(Number(v) === ans)}>Check answer</button>
      </div>
      {r === true && <p className="t52-feedback correct">Correct! {why}</p>}
      {r === false && <p className="t52-feedback try-again">Not yet. Put the percentage over 100, then multiply.</p>}
    </div>
  );
}

function Stepper({ label, unit, val, set, min, max, step }) {
  return (
    <div className="t52-step">
      <span>{label}</span>
      <button className="t52-btn ghost" aria-label={`Decrease ${label}`} disabled={val <= min} onClick={() => set(val - step)}>−</button>
      <output>{val} {unit}</output>
      <button className="t52-btn ghost" aria-label={`Increase ${label}`} disabled={val >= max} onClick={() => set(val + step)}>+</button>
    </div>
  );
}

/* ---------- 1 · solute, solvent, solution ---------- */
function Intro() {
  const [stir, setStir] = useState(false);
  const [role, setRole] = useState("solute");
  const R = {
    solute: ["Sugar is the solute", "The substance that gets dissolved."],
    solvent: ["Water is the solvent", "The substance that dissolves the solute."],
    solution: ["Sugar water is the solution", "A homogeneous mixture: you cannot see where one ends and the other begins."],
  };
  return (
    <section className="t52-section">
      <h2>Stir it, then name the parts</h2>
      <p>Press <b>Stir</b> and watch the sugar spread out. Then tap a part to see its role.</p>
      <div className="t52-lab">
        <div className="t52-stage">
          <div className={"t52-tank " + role}>
            <svg viewBox="0 0 160 170" className="t52-svg" role="img" aria-label="Beaker of sugar and water">
              <rect className="t52-water" x="31" y="60" width="98" height="91" />
              <path className="t52-glass" d="M30 20V140Q30 152 42 152H118Q130 152 130 140V20" />
              {Array.from({ length: 14 }, (_, i) => (
                <circle key={i} className="t52-dot" r="4"
                  style={{ cx: stir ? 44 + ((i * 37) % 72) : 52 + (i % 7) * 9, cy: stir ? 72 + ((i * 53) % 68) : 144 - Math.floor(i / 7) * 9 }} />
              ))}
            </svg>
            <div className="t52-label">{stir ? "Dissolved evenly" : "Sugar settled at the bottom"}</div>
          </div>
        </div>
        <div className="t52-btns">
          <button className="t52-btn" onClick={() => setStir(!stir)}>{stir ? "Reset" : "Stir"}</button>
        </div>
        <div className="t52-btns">
          {[["solute", "Sugar"], ["solvent", "Water"], ["solution", "Sugar water"]].map(([k, l]) => (
            <button key={k} className={"t52-chip" + (role === k ? " is-on" : "")} aria-pressed={role === k} onClick={() => setRole(k)}>{l}</button>
          ))}
        </div>
      </div>
      <div className="t52-callout good"><b>{R[role][0]}</b>{R[role][1]}</div>
      <div className="t52-qlist">
        <Choice n="1" q="In a mixture of salt and water, which one is the solvent?" opts={["Salt", "Water", "Both"]} ans="Water"
          why="Water dissolves the salt, so water is the solvent." />
      </div>
    </section>
  );
}

/* ---------- 2 · concentration ---------- */
function Conc() {
  const [s, setS] = useState(3);
  const [g, setG] = useState(2);
  const [p, setP] = useState(null);
  const st = (v, t) => (v < t ? ["too little", ""] : v > t ? ["too much", "over"] : ["just right", "ok"]);
  const [sa, sc] = st(s, 1), [ga, gc] = st(g, 6);
  const ok = s === 1 && g === 6;
  const items = [...Array(s).fill("salt"), ...Array(g).fill("sugar")];
  const out = {
    less: "Too little pesticide: pests are not controlled and the crop is not protected.",
    right: "Right proportion: pests are controlled and the crop, soil and environment stay safe.",
    more: "Too much pesticide: it damages crops, soil and the environment.",
  };
  return (
    <section className="t52-section">
      <h2>Concentration: how much solute in the solvent?</h2>
      <p>The amount of solute dissolved in a given amount of solvent or solution is its <b>concentration</b>. Make ORS in one litre of water by choosing the right scoops.</p>
      <div className="t52-lab">
        <div className="t52-stage">
          <div className="t52-tank">
            <svg viewBox="0 0 160 170" className="t52-svg" role="img" aria-label={`Jug with ${s} salt units and ${g} sugar units`}>
              <rect className="t52-water" x="31" y="40" width="98" height="111" />
              <path className="t52-glass" d="M30 20V140Q30 152 42 152H118Q130 152 130 140V20" />
              {items.map((k, i) => (
                <circle key={i} className={"t52-dot" + (k === "sugar" ? " gold" : "")} r="4.5"
                  style={{ cx: 44 + (i % 8) * 10.5, cy: 142 - Math.floor(i / 8) * 11 }} />
              ))}
              <text x="80" y="34" textAnchor="middle">1 litre of water</text>
            </svg>
            <div className="t52-label">White = salt · Gold = sugar</div>
          </div>
        </div>
        <div className="t52-steps">
          <Stepper label="Salt (½ tsp)" unit="" val={s} set={setS} min={0} max={4} step={1} />
          <Stepper label="Sugar (tsp)" unit="" val={g} set={setG} min={0} max={10} step={1} />
        </div>
        <div className="t52-needs">
          <span className={"t52-need " + sc}>Salt: {sa}</span>
          <span className={"t52-need " + gc}>Sugar: {ga}</span>
        </div>
      </div>
      {ok ? (
        <div className="t52-callout good"><b>That is ORS!</b>The salt and sugar are in the right proportion for the same amount of water.</div>
      ) : (
        <div className="t52-callout t52-red"><b>Not ORS yet</b>Change the salt or sugar without changing the water, and the concentration changes.</div>
      )}
      <h2>Farmers and pesticides</h2>
      <p>Tap what happens when a farmer mixes pesticide with a fixed amount of water.</p>
      <div className="t52-btns">
        {[["less", "Too little"], ["right", "Right amount"], ["more", "Too much"]].map(([k, l]) => (
          <button key={k} className={"t52-chip" + (p === k ? " is-on" : "")} aria-pressed={p === k} onClick={() => setP(k)}>{l}</button>
        ))}
      </div>
      {p && <div className={"t52-callout " + (p === "right" ? "good" : "t52-red")}>{out[p]}</div>}
    </section>
  );
}

/* ---------- 3-5 · three ways to express concentration ---------- */
const CALC = {
  mm: {
    h: "A. Mass by mass (% m/m)", note: "Milk powder packs list their composition as % m/m. Here, milk powder is mixed with water.",
    f: "Mass of solute ÷ Mass of solution × 100", target: 10, goal: "Make a 10% m/m milk powder mixture.",
    a: { label: "Milk powder", unit: "g", min: 5, max: 40, step: 5, v: 30 }, b: { label: "Water", unit: "g", min: 30, max: 190, step: 10, v: 60 },
    tot: (a, b) => a + b, sol: "Mass of mixture = milk powder + water", u: "g",
  },
  mv: {
    h: "B. Mass by volume (% m/v)", note: "Used for medicines like 5% glucose solution, because measuring volume is easier than weighing.",
    f: "Mass of solute ÷ Volume of solution × 100", target: 5, goal: "Make a 5% m/v glucose solution.",
    a: { label: "Glucose", unit: "g", min: 1, max: 15, step: 1, v: 9 }, b: { label: "Solution", unit: "mL", min: 50, max: 200, step: 50, v: 100 },
    tot: (a, b) => b, sol: "Volume of solution is set directly", u: "mL",
  },
  vv: {
    h: "C. Volume by volume (% v/v)", note: "Vinegar is about 5% v/v acetic acid. Here, glacial acetic acid (100% acid) is diluted with water.",
    f: "Volume of solute ÷ Volume of solution × 100", target: 5, goal: "Make a 5% v/v vinegar.",
    a: { label: "Acetic acid", unit: "mL", min: 1, max: 15, step: 1, v: 8 }, b: { label: "Solution", unit: "mL", min: 50, max: 200, step: 50, v: 100 },
    tot: (a, b) => b, sol: "Volume of solution is set directly", u: "mL",
  },
};

function Viz({ k, a, b, tot, pct, mix, nm, added }) {
  if (k === "mm") {
  const wh = 10 + (b / 190) * 50, wy = 128 - wh;
  const reading = added ? a + b : b;
  return (
    <div className="t52-tank t52-scale" role="img" aria-label={`Scale reads ${reading} g`}>
      <svg viewBox="0 0 200 170" className="t52-svg">
        <rect className="t52-water t52-band" x="66" y={wy} width="68" height={wh}
          style={{ fill: added ? "rgba(255,255,255,.6)" : undefined }} />
        {added && Array.from({ length: Math.min(8, Math.max(1, Math.round(a / 5))) }, (_, i) => (
          <circle key={i} className="t52-dot" r="3.5" style={{ cx: 76 + i * 7, cy: 122 - (i % 2) * 5 }} />
        ))}
        <path className="t52-glass" d="M65 56V118Q65 128 75 128H125Q135 128 135 118V56" />
        <rect x="30" y="128" width="140" height="8" rx="3" fill="#cbd5e1" />
        <rect x="20" y="136" width="160" height="26" rx="7" fill="#64748b" />
        <rect x="112" y="141" width="60" height="16" rx="3" fill="#06130d" />
        <text x="142" y="153" textAnchor="middle" style={{ fill: "#5cc88d", fontSize: 11 }}>{reading} g</text>
        <text x="40" y="153" style={{ fontSize: 9 }}>SCALE</text>
      </svg>
      <div className="t52-label">{added ? "Water + milk powder" : "Beaker with water"}</div>
    </div>
  );
}
  const h = 40 + ((tot - 50) / 150) * 70, y = 150 - h;
  if (k === "mv")
    return (
      <div className="t52-tank" style={{ margin: "0 auto" }}>
        <svg viewBox="0 0 160 170" className="t52-svg" role="img" aria-label={`${a} g glucose in ${tot} mL`}>
          <rect className="t52-water t52-band" x="31" y={y} width="98" height={h} />
          <path className="t52-glass" d="M30 20V140Q30 152 42 152H118Q130 152 130 140V20" />
          {Array.from({ length: a }, (_, i) => (
            <circle key={i} className="t52-dot gold" r="4" style={{ cx: 44 + (i % 8) * 10.5, cy: 142 - Math.floor(i / 8) * 11 }} />
          ))}
          <text x="80" y="14" textAnchor="middle">{tot} mL</text>
        </svg>
      </div>
    );
  const hp = Math.max(4, (h * a) / tot);
  return (
    <div className="t52-tank" style={{ margin: "0 auto" }}>
      <svg viewBox="0 0 160 170" className="t52-svg" role="img" aria-label={`${a} mL acetic acid in ${tot} mL`}>
        <rect className="t52-water t52-band" x="31" y={y} width="98" height={h} style={{ opacity: mix ? 0 : 1 }} />
        <rect className="t52-band" x="31" y={150 - hp} width="98" height={hp} fill="#e8b04a" style={{ opacity: mix ? 0 : 1 }} />
        <rect className="t52-band" x="31" y={y} width="98" height={h} fill="#e8b04a" style={{ opacity: mix ? 0.15 + pct / 12 : 0 }} />
        <path className="t52-glass" d="M30 20V140Q30 152 42 152H118Q130 152 130 140V20" />
        <text x="80" y="14" textAnchor="middle">{tot} mL</text>
      </svg>
    </div>
  );
}

function Calc({ k }) {
  const c = CALC[k];
  const [a, setA] = useState(c.a.v);
  const [b, setB] = useState(c.b.v);
  const [mix, setMix] = useState(false);
  const [added, setAdded] = useState(false);
  const tot = c.tot(a, b);
  const pct = Math.round((a / tot) * 1000) / 10;
  const hit = pct === c.target;
  return (
    <section className="t52-section">
      <h2>{c.h}</h2>
      <p>{c.note}</p>
      <div className="t52-math">{c.f}</div>
      <div className="t52-lab">
        <p className="t52-hint-n">Goal: {c.goal}</p>
        <Viz k={k} a={a} b={b} tot={tot} pct={pct} mix={mix} nm={c.a.label} added={added} />
        {k === "vv" && (
          <div className="t52-btns t52-one">
            <button className="t52-btn" onClick={() => setMix(!mix)}>{mix ? "Unmix" : "Mix liquids"}</button>
          </div>
        )}
        {k === "mm" && (
  <div className="t52-btns t52-one">
    <button className="t52-btn" onClick={() => setAdded(!added)}>
      {added ? "Remove powder" : "Add milk powder"}
    </button>
  </div>
)}
        <div className="t52-steps">
          <Stepper {...c.a} val={a} set={setA} />
          <Stepper {...c.b} val={b} set={setB} />
        </div>
        <div className="t52-math">
          {a} {c.a.unit} ÷ {tot} {c.u} × 100 = {pct}% {k === "mm" ? "m/m" : k === "mv" ? "m/v" : "v/v"}
        </div>
        <p className="t52-hint">{c.sol}</p>
      </div>
      {hit ? (
        <div className="t52-callout good"><b>{c.target}% reached!</b>Several amounts can give the same percentage. Try another pair that also works.</div>
      ) : (
        <div className="t52-callout"><b>{pct}% so far</b>{pct > c.target ? "Too concentrated. Use less solute or more solvent." : "Too dilute. Add more solute or use less solvent."}</div>
      )}
    </section>
  );
}

/* ---------- 6 · pause and ponder ---------- */
function Ponder() {
  return (
    <section className="t52-section">
      <h2>Pause and ponder</h2>
      <p>Use the formulas from the last three slides.</p>
      <div className="t52-qlist">
        <NumQ n="1" q="A talcum powder has 4% m/m zinc oxide. How much zinc oxide is in 300 g of the powder?" ans={12} unit="g"
          why="4 ÷ 100 × 300 = 12 g." />
        <NumQ n="2" q="Two tablespoons of orange concentrate (15 mL each) are mixed into a 150 mL glass. What is the % v/v of concentrate?" ans={20} unit="% v/v"
          why="30 mL ÷ 150 mL × 100 = 20%." />
        <Choice n="3" q="To make 100 mL of 5% v/v vinegar from glacial acetic acid (100% acid), what do you do?"
          opts={["Mix 5 mL acid with water to make 100 mL", "Mix 5 mL acid with 100 mL water", "Mix 95 mL acid with 5 mL water"]}
          ans="Mix 5 mL acid with water to make 100 mL" why="5 mL is 5% of 100 mL, and the total solution must be 100 mL." />
      </div>
    </section>
  );
}

/* ---------- 7 · solubility ---------- */
const T = [10, 20, 30, 40, 50, 60, 70, 80];
const A = [35, 37, 40, 43, 46, 49, 52, 55];
const B = [185, 195, 210, 228, 250, 283, 318, 355];
const X = (t) => 40 + (t / 80) * 260;
const Y = (g) => 170 - (g / 400) * 160;

function Solubility() {
  const [t, setT] = useState(20);
  const i = T.indexOf(t);
  const pts = (d) => T.map((x, j) => `${X(x)},${Y(d[j])}`).join(" ");
  return (
    <section className="t52-section">
      <h2>5.2.3 Solubility of substances</h2>
      <p>Solubility is the maximum amount of solute that dissolves in 100 mL or 100 g of solvent at a given temperature. A solution that cannot dissolve any more solute is <b>saturated</b>. Move along the curves with the temperature buttons.</p>
      <div className="t52-lab">
        <svg viewBox="0 0 320 200" className="t52-graph" role="img" aria-label="Solubility curves of compounds A and B in water">
          {[100, 200, 300, 400].map((g) => (<g key={g}><line className="t52-grid" x1="40" x2="300" y1={Y(g)} y2={Y(g)} /><text x="34" y={Y(g) + 3} textAnchor="end">{g}</text></g>))}
          {T.map((x) => (<text key={x} x={X(x)} y="183" textAnchor="middle">{x}</text>))}
          <line className="t52-axis" x1="40" x2="40" y1="10" y2="170" /><line className="t52-axis" x1="40" x2="300" y1="170" y2="170" />
          <polyline className="t52-curve b" points={pts(B)} /><polyline className="t52-curve a" points={pts(A)} />
          <line className="t52-grid" x1={X(t)} x2={X(t)} y1="10" y2="170" strokeDasharray="3 3" />
          <circle className="t52-pt" r="5" cx={X(t)} cy={Y(B[i])} fill="var(--t52-accent)" />
          <circle className="t52-pt" r="5" cx={X(t)} cy={Y(A[i])} fill="var(--t52-bad)" />
          <text x="296" y={Y(B[7]) - 6} textAnchor="end">Compound B</text>
          <text x="296" y={Y(A[7]) - 6} textAnchor="end">Compound A</text>
          <text x="170" y="196" textAnchor="middle">Temperature (°C)</text>
          <text transform="rotate(-90 9 90)" x="9" y="90" textAnchor="middle">Solubility (g per 100 g water)</text>
        </svg>
        <div className="t52-steps">
          <Stepper label="Temperature" unit="°C" val={t} set={setT} min={10} max={80} step={10} />
        </div>
        <div className="t52-readout">
          <div className="a">A dissolves about {A[i]} g</div>
          <div className="b">B dissolves about {B[i]} g</div>
        </div>
        <p className="t52-hint">Values are read approximately from Fig. 5.6.</p>
      </div>
      <div className="t52-qlist">
        <Choice n="1" q="Solubility of A at 20 °C is ___ its solubility at 60 °C." opts={["less than", "more than", "similar to"]} ans="less than"
          why="A dissolves about 37 g at 20 °C and about 49 g at 60 °C." />
        <Choice n="2" q="Solubility of B at 20 °C is ___ its solubility at 60 °C." opts={["less than", "more than", "similar to"]} ans="less than"
          why="B rises from about 195 g to about 283 g." />
        <Choice n="3" q="The solubility of ___ increases more than that of ___ as temperature rises." opts={["A, then B", "B, then A"]} ans="B, then A"
          why="B's curve climbs far more steeply than A's." />
      </div>
      <div className="t52-callout"><b>Predict</b>What will happen if a saturated solution at a higher temperature is cooled slowly? Keep your guess for the next experiment.</div>
    </section>
  );
}

/* ---------- shell ---------- */
const SL = [
  { t: "Solutions", c: <Intro /> },
  { t: "Concentration", c: <Conc /> },
  { t: "Mass by mass", c: <Calc k="mm" /> },
  { t: "Mass by volume", c: <Calc k="mv" /> },
  { t: "Volume by volume", c: <Calc k="vv" /> },
  { t: "Pause and ponder", c: <Ponder /> },
  { t: "Solubility", c: <Solubility /> },
];

export default function Mixture52() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (n) => { if (n < 0 || n >= SL.length) return; setDir(n > i ? 1 : -1); setI(n); };
  return (
    <div className="t52-page">
      <div className="t52-hero">
        <span className="t52-tag">5.2 Solutions</span>
        <h1>{SL[i].t}</h1>
        <div className="t52-bars" role="tablist" aria-label="Slides">
          {SL.map((s, n) => (
            <button key={s.t} role="tab" aria-selected={n === i} aria-label={`Slide ${n + 1}: ${s.t}`}
              className={"t52-bar" + (n === i ? " now" : "")} onClick={() => go(n)} />
          ))}
        </div>
      </div>
      <div className="t52-slide" key={i} style={{ "--dir": dir }}>{SL[i].c}</div>
      <div className="t52-footer">
        <button className="t52-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
        <span className="t52-hint-n">{i + 1} / {SL.length}</span>
        <button className="t52-btn" disabled={i === SL.length - 1} onClick={() => go(i + 1)}>Next</button>
      </div>
    </div>
  );
}