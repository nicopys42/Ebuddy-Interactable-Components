import { useState } from "react";
import "./9.2 Matter.css";

/* 9.2 Law of Constant Proportions (Class 9 Science, Chapter 9)
   Hydrogen = orange, oxygen = indigo everywhere. 1 tile = 1 g. No sliders, no bar graphics. */

const f = (n, d = 2) => String(+Number(n).toFixed(d));
const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const HS = "#fdba74"; // hydrogen on dark scenes
const OS = "#a5b4fc"; // oxygen on dark scenes

function T({ k, children, big, style }) {
  return <span className={`s92-blk ${k}${big ? " big" : ""}`} style={style}>{children}</span>;
}

function Pack({ label }) {
  return (
    <div className="s92-packwrap">
      <div className="s92-pack">
        <T k="h">H</T>
        {rep(8, (i) => <T k="o" key={i}>O</T>)}
      </div>
      {label && <span className="s92-packlab">{label}</span>}
    </div>
  );
}

function Legend() {
  return (
    <div className="s92-legend">
      <span><u className="h" />Hydrogen (1 tile = 1 g)</span>
      <span><u className="o" />Oxygen (1 tile = 1 g)</span>
    </div>
  );
}

function Info({ objective, materials, steps, safety }) {
  return (
    <details className="s92-info">
      <summary>Lab notes: objective, materials and procedure</summary>
      <p><b>Objective:</b> {objective}</p>
      <p><b>Materials:</b> {materials}</p>
      <ol>{steps.map((t) => <li key={t}>{t}</li>)}</ol>
      {safety && <p><b>Safety:</b> {safety}</p>}
    </details>
  );
}

/* ---------------------------------------------------------------- 1 */
const SOURCES = [
  { id: "river", name: "River", tint: "#8b6b3d", dirt: "mud, leaves and dissolved salts", p: { fill: "#4a3418", shape: "c", n: 8, r: 4 } },
  { id: "bore", name: "Borewell", tint: "#7f9c9a", dirt: "dissolved minerals", p: { fill: "#e2e8f0", shape: "r", n: 5, r: 4 } },
  { id: "sea", name: "Ocean", tint: "#1e6fb8", dirt: "a lot of dissolved salt", p: { fill: "#ffffff", shape: "r", n: 8, r: 3 } },
  { id: "rain", name: "Rain", tint: "#b6c6d6", dirt: "dust and dissolved gases", p: { fill: "#64748b", shape: "c", n: 4, r: 2.5 } },
  { id: "tap", name: "Tap", tint: "#7fc8e8", dirt: "traces of chemicals added to clean it", p: { fill: "#fef08a", shape: "c", n: 3, r: 2.5 } },
];
const SPOTS = [[62, 150], [80, 172], [98, 156], [70, 192], [104, 188], [88, 140], [110, 172], [58, 178]];

function SourceIcon({ id }) {
  return (
    <g transform="translate(85,56)" className="s92-pop">
      {id === "river" && (<>
        <path d="M-32 -2 Q-16 -24 0 -6 Q14 -20 32 -2 V4 H-32 Z" fill="#15803d" />
        <path d="M-32 10 q8 -7 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#38bdf8" strokeWidth="3" />
        <path d="M-32 20 q8 -7 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#38bdf8" strokeWidth="3" />
      </>)}
      {id === "bore" && (<>
        <rect x="-4" y="-22" width="8" height="40" rx="2" fill="#cbd5e1" />
        <path d="M0 -20 L24 -30" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
        <path d="M4 4 H20" stroke="#cbd5e1" strokeWidth="4" />
        <circle cx="20" cy="13" r="3" fill="#7dd3fc" />
        <rect x="-14" y="18" width="28" height="6" rx="2" fill="#64748b" />
      </>)}
      {id === "sea" && (<>
        <circle cx="22" cy="-12" r="8" fill="#fde047" />
        <polygon points="-10,-4 -10,-22 6,-4" fill="#fff" />
        <path d="M-14 -2 H10 L6 6 H-10 Z" fill="#94a3b8" />
        <path d="M-32 12 q8 -7 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#38bdf8" strokeWidth="3" />
        <path d="M-32 22 q8 -7 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#0ea5e9" strokeWidth="3" />
      </>)}
      {id === "rain" && (<>
        <ellipse cx="0" cy="-12" rx="24" ry="10" fill="#cbd5e1" />
        <ellipse cx="-14" cy="-8" rx="12" ry="8" fill="#cbd5e1" />
        <ellipse cx="14" cy="-8" rx="12" ry="8" fill="#cbd5e1" />
        {[-14, 0, 14].map((x) => <path key={x} d={`M${x} 8 l-3 10`} stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" />)}
      </>)}
      {id === "tap" && (<>
        <path d="M-26 -16 H6 q14 0 14 14 v4" fill="none" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
        <path d="M20 12 c4 6 5 9 0 12 c-5 -3 -4 -6 0 -12 z" fill="#7dd3fc" />
      </>)}
    </g>
  );
}

function WaterLab() {
  const [src, setSrc] = useState("river");
  const [mass, setMass] = useState(9);
  const [stage, setStage] = useState(0);
  const [log, setLog] = useState({});
  const s = SOURCES.find((x) => x.id === src);
  const h = mass / 9;
  const o = (mass * 8) / 9;

  const choose = (fn) => { fn(); setStage(0); };
  const next = () => {
    const ns = stage + 1;
    setStage(ns);
    if (ns === 3) setLog((l) => ({ ...l, [src]: { mass, h, o } }));
  };
  const part = (i) => (stage === i || stage === 3 ? 1 : 0.4);
  const btn = ["Purify the water", "Decompose the water", "Weigh the gases"][stage];
  const finished = SOURCES.filter((x) => log[x.id]);

  const obs = [
    <>This is {s.name.toLowerCase()} water. It carries {s.dirt}, so samples from different places are <b>not</b> identical yet.</>,
    <>After purifying, only water is left. Every source now looks the same.</>,
    <>The pure water is decomposed (split) into two different gases: hydrogen and oxygen.</>,
    <><b>{mass} g</b> of purified water gave <b>{f(h)} g</b> of hydrogen and <b>{f(o)} g</b> of oxygen. H : O = 1 : 8.</>,
  ][stage];

  return (
    <div className="s92-lab">
      <p><b>Think it over:</b> are water samples from different places chemically identical? Pick a source, purify it, split it and weigh the gases.</p>
      <Info
        objective="Find out whether purified water from different sources always contains hydrogen and oxygen in the same mass ratio."
        materials="Water samples (river, borewell, ocean, rain, tap), purification set-up, decomposition cell, two weighing balances."
        steps={[
          "Pick a water source and the mass of purified water to analyse.",
          "Purify the sample to remove everything except water.",
          "Decompose the pure water into hydrogen and oxygen.",
          "Weigh each gas and record the result in the table.",
          "Repeat with another source and compare the ratios.",
        ]}
      />

      <div className="s92-row">
        <span className="s92-rowlabel">Source:</span>
        {SOURCES.map((x) => (
          <button key={x.id} className={`s92-chip ${src === x.id ? "on" : ""} ${log[x.id] ? "done" : ""}`}
            onClick={() => choose(() => setSrc(x.id))}>{x.name}</button>
        ))}
      </div>
      <div className="s92-row">
        <span className="s92-rowlabel">Pure water analysed:</span>
        {[9, 18, 36].map((m) => (
          <button key={m} className={`s92-chip ${mass === m ? "on" : ""}`} onClick={() => choose(() => setMass(m))}>{m} g</button>
        ))}
      </div>

      <svg className="s92-scene" viewBox="0 0 600 250" role="img"
        aria-label="Water is purified, decomposed into hydrogen and oxygen, and the gases are weighed">
        <rect x="0" y="225" width="600" height="25" fill="#0b1724" />
        <text x="85" y="22" opacity={part(0)}>1 Purify</text>
        <text x="300" y="22" opacity={part(1)}>2 Decompose</text>
        <text x="487" y="22" opacity={part(2)}>3 Weigh</text>

        {/* jar, with a source picture that changes with the source */}
        <g opacity={part(0)} className="s92-fade">
          <SourceIcon key={src} id={src} />
          <rect className="s92-liq" x="49" y="125" width="72" height="84"
            style={{ fill: stage >= 1 ? "#7dd3fc" : s.tint, transform: stage >= 2 ? "scaleY(0)" : "scaleY(1)" }} />
          {SPOTS.slice(0, s.p.n).map(([x, y], i) => {
            const st = { opacity: stage >= 1 ? 0 : 1, transform: stage >= 1 ? "translateY(30px)" : "none" };
            return s.p.shape === "r"
              ? <rect key={i} className="s92-dirt" x={x - s.p.r} y={y - s.p.r} width={s.p.r * 2} height={s.p.r * 2} fill={s.p.fill} style={st} />
              : <circle key={i} className="s92-dirt" cx={x} cy={y} r={s.p.r} fill={s.p.fill} style={st} />;
          })}
          <path d="M45 95 V205 a8 8 0 0 0 8 8 H117 a8 8 0 0 0 8 -8 V95" fill="none" stroke="#fff" strokeWidth="3" />
          <text x="85" y="243" className="s92-dim">{s.name} water</text>
        </g>

        <path d="M135 150 H222" stroke="#94a3b8" strokeWidth="3" />
        <polygon points="228,150 218,144 218,156" fill="#94a3b8" />

        {/* decomposition cell */}
        <g opacity={part(1)} className="s92-fade">
          <rect className="s92-water" x="239" y="130" width="122" height="79" fill="#7dd3fc"
            style={{ transform: stage === 2 ? "scaleY(1)" : "scaleY(0)" }} />
          <rect x="280" y="100" width="7" height="100" rx="2" fill="#cbd5e1" />
          <rect x="313" y="100" width="7" height="100" rx="2" fill="#cbd5e1" />
          {stage === 2 && [0, 0.5, 1].map((d) => (
            <g key={d}>
              <circle className="s92-bub" cx="283" cy="190" r="4" fill={HS} style={{ animationDelay: `${d}s` }} />
              <circle className="s92-bub" cx="316" cy="190" r="4" fill={OS} style={{ animationDelay: `${d + 0.25}s` }} />
            </g>
          ))}
          <rect x="235" y="95" width="130" height="118" rx="10" fill="none" stroke="#fff" strokeWidth="3" />
          <text x="300" y="243" className="s92-dim">Decomposition cell</text>
        </g>

        <path d="M368 150 H384" stroke="#94a3b8" strokeWidth="3" />
        <polygon points="392,150 382,144 382,156" fill="#94a3b8" />

        {/* balances */}
        <g opacity={part(2)} className="s92-fade">
          {[["Hydrogen", 437, HS, h], ["Oxygen", 530, OS, o]].map(([name, cx, col, val]) => (
            <g key={name}>
              <path d={`M${cx - 22} 110 V176 a6 6 0 0 0 6 6 H${cx + 16} a6 6 0 0 0 6 -6 V110`} fill="none" stroke="#fff" strokeWidth="3" />
              <rect className="s92-liq" x={cx - 18} y="116" width="36" height="62" fill={col}
                style={{ transform: stage >= 3 ? "scaleY(1)" : "scaleY(0)" }} />
              <rect x={cx - 42} y="186" width="84" height="34" rx="6" fill="#334155" />
              <rect x={cx - 36} y="192" width="72" height="20" rx="4" fill="#052e22" />
              <text x={cx} y="207" className="s92-lcd">{stage >= 3 ? `${val.toFixed(2)} g` : "-- g"}</text>
              <text x={cx} y="100" style={{ fill: col }}>{name}</text>
            </g>
          ))}
        </g>
      </svg>

      <div className="s92-row">
        <button className="s92-btn" onClick={next} disabled={stage === 3}>{stage === 3 ? "All stages done" : btn}</button>
        <button className="s92-btn alt" onClick={() => setStage(0)}>Reset</button>
      </div>
      <div className="s92-obs" aria-live="polite"><b>Observation:</b> {obs}</div>

      {finished.length > 0 && (
        <div className="s92-scroll">
          <table className="s92-table">
            <thead><tr><th>Source</th><th>Water</th><th>Hydrogen</th><th>Oxygen</th><th>H : O</th></tr></thead>
            <tbody>
              {finished.map((x) => {
                const r = log[x.id];
                return (
                  <tr key={x.id}>
                    <td>{x.name}</td><td>{f(r.mass)} g</td><td>{f(r.h)} g</td><td>{f(r.o)} g</td><td>1 : {f(r.o / r.h)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {finished.length === SOURCES.length ? (
        <div className="s92-box s92-pop">
          <b>Conclusion:</b> every source gave hydrogen and oxygen in the ratio 1 : 8 by mass. Once purified, all the samples are chemically identical.
        </div>
      ) : (
        <p>Sources analysed: {finished.length} of {SOURCES.length}.</p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- 2 */
function Ratio() {
  const [packs, setPacks] = useState(1);
  return (
    <div className="s92-lab">
      <svg className="s92-scene" viewBox="0 0 600 220" role="img"
        aria-label="Water from five different sources all give the same pattern: one part hydrogen and eight parts oxygen">
        <text x="55" y="22">Any source</text>
        {SOURCES.map((x, k) => (
          <g key={x.id}>
            <path transform={`translate(34,${50 + k * 38})`} d="M0 -14 C10 0 12 8 0 14 C-12 8 -10 0 0 -14 Z" fill={x.tint} stroke="#fff" strokeWidth="1.5" />
            <text x="58" y={55 + k * 38} style={{ textAnchor: "start" }} className="s92-dim">{x.name}</text>
            <path d={`M118 ${50 + k * 38} Q200 ${50 + k * 38} 238 110`} fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="5 5" />
          </g>
        ))}
        <circle cx="270" cy="110" r="36" fill="#0f1f30" stroke="#7dd3fc" strokeWidth="3" />
        <text x="270" y="106">Purify</text>
        <text x="270" y="122">and split</text>
        <path d="M310 110 H368" stroke="#94a3b8" strokeWidth="3" />
        <polygon points="376,110 366,104 366,116" fill="#94a3b8" />
        <text x="470" y="22">Always the same</text>
        {rep(9, (i) => (
          <g key={i}>
            <rect x={420 + (i % 3) * 36} y={62 + Math.floor(i / 3) * 36} width="32" height="32" rx="7" fill={i === 0 ? "#f97316" : "#6366f1"} />
            <text x={436 + (i % 3) * 36} y={83 + Math.floor(i / 3) * 36}>{i === 0 ? "H" : "O"}</text>
          </g>
        ))}
        <text x="472" y="192" className="s92-dim">1 g H + 8 g O = 9 g water</text>
      </svg>

      <div className="s92-law">
        <b>Law of Constant Proportions</b> (Law of Definite Proportions, Proust’s Law): a compound always has its elements
        in a fixed ratio by mass, whatever its source.
      </div>

      <p><b>Try amounts.</b> Each pack of 9 g of water holds 1 g of hydrogen and 8 g of oxygen. More water simply means more packs.</p>
      <div className="s92-row">
        <span className="s92-rowlabel">Water decomposed:</span>
        {[1, 2, 3, 4].map((p) => (
          <button key={p} className={`s92-chip ${packs === p ? "on" : ""}`} onClick={() => setPacks(p)}>{p * 9} g</button>
        ))}
      </div>
      <div className="s92-obs">
        <div className="s92-packs" key={packs}>
          {rep(packs, (i) => <span className="s92-pop" key={i}><Pack label="9 g water" /></span>)}
        </div>
      </div>
      <Legend />
      <div className="s92-readout">
        <span>Hydrogen <b>{packs} g</b></span>
        <span>Oxygen <b>{packs * 8} g</b></span>
        <span>Ratio <b>1 : 8</b></span>
      </div>

      <div className="s92-sci">
        <div className="s92-face">JP</div>
        <div>
          <b>Meet a Scientist: Joseph Louis Proust</b>
          <p>A French chemist known for careful experiments. He showed that copper carbonate always has copper, carbon and oxygen in the same proportion by mass, however it was made.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 3 */
function Combine() {
  const [H, setH] = useState(2);
  const [O, setO] = useState(8);
  const [done, setDone] = useState(false);
  const hu = Math.round(Math.min(H, O / 8));
  const ou = hu * 8;
  const water = hu * 9;
  const lh = H - hu;
  const lo = O - ou;
  const pick = (fn) => { fn(); setDone(false); };

  const lvlH = (done ? lh : H) / 3;
  const lvlO = (done ? lo : O) / 24;
  const note = lh > 0 ? `More hydrogen than 1 : 8 allows, so ${lh} g of hydrogen is left over.`
    : lo > 0 ? `More oxygen than 1 : 8 allows, so ${lo} g of oxygen is left over.`
    : "A perfect match: both gases were used up completely.";

  return (
    <div className="s92-lab">
      <p>Can hydrogen and oxygen combine in <b>any</b> ratio? Choose the amounts, then combine them.</p>
      <Info
        objective="Test whether hydrogen and oxygen can combine in any ratio by mass."
        materials="Hydrogen gas, oxygen gas, a reaction vessel, a weighing balance."
        steps={[
          "Choose the mass of hydrogen and the mass of oxygen.",
          "Press Combine and watch the gases react.",
          "Read the mass of water formed and any gas left over.",
          "Check the ratio of hydrogen to oxygen inside the water.",
        ]}
      />
      <div className="s92-row">
        <span className="s92-rowlabel">Hydrogen:</span>
        {[1, 2, 3].map((v) => (
          <button key={v} className={`s92-chip ${H === v ? "on" : ""}`} onClick={() => pick(() => setH(v))}>{v} g</button>
        ))}
        <span className="s92-rowlabel">Oxygen:</span>
        {[8, 16, 24].map((v) => (
          <button key={v} className={`s92-chip ${O === v ? "on" : ""}`} onClick={() => pick(() => setO(v))}>{v} g</button>
        ))}
      </div>

      <svg className="s92-scene" viewBox="0 0 600 250" role="img" aria-label="Hydrogen and oxygen jars and a vessel where water forms">
        <rect x="0" y="225" width="600" height="25" fill="#0b1724" />
        {[["Hydrogen", 75, HS, lvlH, done ? lh : H, 40], ["Oxygen", 185, OS, lvlO, done ? lo : O, 150]].map(([name, cx, col, lvl, val, x0]) => (
          <g key={name}>
            <rect className="s92-liq" x={x0 + 4} y="64" width="62" height="140" fill={col} style={{ transform: `scaleY(${lvl})` }} />
            <path d={`M${x0} 60 V200 a8 8 0 0 0 8 8 H${x0 + 62} a8 8 0 0 0 8 -8 V60`} fill="none" stroke="#fff" strokeWidth="3" />
            <text x={cx} y="48" className="s92-lcd">{f(val)} g</text>
            <text x={cx} y="243" className="s92-dim">{done ? `${name} left` : name}</text>
          </g>
        ))}
        <path d="M245 140 H300" stroke="#94a3b8" strokeWidth="3" />
        <polygon points="310,140 300,134 300,146" fill="#94a3b8" />
        <rect className="s92-water" x="334" y="94" width="112" height="110" fill="#7dd3fc"
          style={{ transform: `scaleY(${done ? water / 27 : 0})` }} />
        <path d="M330 90 V200 a8 8 0 0 0 8 8 H442 a8 8 0 0 0 8 -8 V90" fill="none" stroke="#fff" strokeWidth="3" />
        <text x="390" y="78" className="s92-lcd">{done ? `${f(water)} g` : ""}</text>
        <text x="390" y="243" className="s92-dim">Water formed</text>
        <text x="520" y="140" className="s92-dim">{done ? "H : O in water" : ""}</text>
        <text x="520" y="162" className="s92-lcd">{done ? "1 : 8" : ""}</text>
      </svg>

      <div className="s92-row">
        <button className="s92-btn" onClick={() => setDone(true)} disabled={done}>Combine</button>
        <button className="s92-btn alt" onClick={() => setDone(false)}>Reset</button>
      </div>

      <div className="s92-obs">
        <div className="s92-barlab">{done ? "After: water packs and anything left over" : "Before: the gases you chose"}</div>
        {!done ? (
          <div className="s92-blkrow">
            {rep(H, (i) => <T k="h" key={`h${i}`}>H</T>)}
            {rep(O, (i) => <T k="o" key={`o${i}`}>O</T>)}
          </div>
        ) : (
          <div className="s92-packs s92-pop">
            {rep(hu, (i) => <Pack key={i} label="9 g water" />)}
            {(lh > 0 || lo > 0) && (
              <div className="s92-left">
                <div className="s92-leftbox">
                  {rep(lh, (i) => <T k="h" key={`lh${i}`}>H</T>)}
                  {rep(lo, (i) => <T k="o" key={`lo${i}`}>O</T>)}
                </div>
                <span className="s92-packlab">Left over</span>
              </div>
            )}
          </div>
        )}
      </div>
      <Legend />

      {done && (
        <div className="s92-result s92-pop">
          <div className="s92-box"><b>Observation:</b> {note} Every water pack has the same pattern: 1 H tile and 8 O tiles.</div>
          <div className="s92-badge ok">
            Before: {H + O} g. After: {water} g water + {lh + lo} g left over = {water + lh + lo} g. Mass is conserved.
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- 4 */
const RING = 2 * Math.PI * 44;

function Cinnabar() {
  const [amt, setAmt] = useState(100);
  const [stage, setStage] = useState(0);
  const hg = amt * 0.8622;
  const sg = amt * 0.1378;
  const btn = ["Heat the cinnabar", "Grind them together", "Start again"][stage];
  const act = () => (stage === 2 ? setStage(0) : setStage(stage + 1));
  const obs = [
    <>You have <b>{amt} g</b> of cinnabar, a red rock used as a pigment. In India it was called hingula.</>,
    <>Heating splits it into <b>{f(hg)} g</b> of mercury and <b>{f(sg)} g</b> of sulfur. Together: {f(hg + sg)} g.</>,
    <>Grinding mercury and sulfur in this same ratio makes red cinnabar again.</>,
  ][stage];

  return (
    <div className="s92-lab">
      <Info
        objective="See that cinnabar always breaks into mercury and sulfur in the same proportions, and forms again when they are ground together in that ratio."
        materials="Cinnabar, heating set-up, mortar and pestle, weighing balance."
        steps={[
          "Choose an amount of cinnabar.",
          "Heat it and weigh the mercury and sulfur obtained.",
          "Grind the two elements together in the same ratio.",
          "Repeat with another amount and compare the percentages.",
        ]}
        safety="Mercury and sulfur are toxic. This is a virtual lab only."
      />
      <div className="s92-row">
        <span className="s92-rowlabel">Cinnabar:</span>
        {[100, 50, 20, 10].map((v) => (
          <button key={v} className={`s92-chip ${amt === v ? "on" : ""}`} onClick={() => { setAmt(v); setStage(0); }}>{v} g</button>
        ))}
      </div>

      <svg className="s92-scene" viewBox="0 0 600 250" role="img" aria-label="Cinnabar is heated into mercury and sulfur, which are ground back into cinnabar">
        <rect x="0" y="225" width="600" height="25" fill="#0b1724" />
        <text x="100" y="36">Cinnabar</text>
        <text x="300" y="36">Elements obtained</text>
        <text x="500" y="36">Cinnabar again</text>

        <path d="M40 150 H160 Q150 195 100 195 Q50 195 40 150 Z" fill="#cbd5e1" />
        <polygon className="s92-fade" points="70,150 82,126 104,120 126,132 132,150" fill="#b91c1c" style={{ opacity: stage === 0 ? 1 : 0 }} />
        <path className="s92-flame" d="M100 232 C84 218 92 208 100 198 C108 208 116 218 100 232 Z" fill="#f59e0b" style={{ opacity: stage === 1 ? 1 : 0 }} />

        <path d="M172 170 H222" stroke="#94a3b8" strokeWidth="3" />
        <polygon points="228,170 218,164 218,176" fill="#94a3b8" />
        <text x="198" y="190" className="s92-dim">Heat</text>

        <g className="s92-fade" style={{ opacity: stage === 1 ? 1 : 0 }}>
          <path d="M240 120 V205 a6 6 0 0 0 6 6 H284 a6 6 0 0 0 6 -6 V120" fill="none" stroke="#fff" strokeWidth="3" />
          {[[252, 198], [265, 198], [278, 198], [258, 185], [271, 185], [265, 172]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill="#e2e8f0" />
          ))}
          <polygon points="320,208 350,152 380,208" fill="#facc15" />
          {[[335, 200], [350, 196], [366, 201], [345, 184], [358, 186]].map(([x, y]) => (
            <circle key={`s${x}${y}`} cx={x} cy={y} r="3.5" fill="#fde047" />
          ))}
          <text x="265" y="104" className="s92-lcd">{f(hg)} g</text>
          <text x="350" y="104" className="s92-lcd">{f(sg)} g</text>
          <text x="265" y="243" className="s92-dim">Mercury</text>
          <text x="350" y="243" className="s92-dim">Sulfur</text>
        </g>

        <path d="M395 170 H438" stroke="#94a3b8" strokeWidth="3" />
        <polygon points="446,170 436,164 436,176" fill="#94a3b8" />
        <text x="420" y="190" className="s92-dim">Grind</text>

        <path d="M450 160 H560 Q550 205 505 205 Q460 205 450 160 Z" fill="#94a3b8" />
        <ellipse className="s92-fade" cx="505" cy="158" rx="36" ry="12" fill="#b91c1c" style={{ opacity: stage === 2 ? 1 : 0 }} />
        {stage === 2 && (
          <path className="s92-swirl" d="M505 158 m-30 0 a30 10 0 1 0 60 0 a30 10 0 1 0 -60 0" fill="none" stroke="#fde047" strokeWidth="4" strokeDasharray="6 6" />
        )}
        <path d="M530 96 L500 162" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      </svg>

      <div className="s92-row">
        <button className="s92-btn" onClick={act}>{btn}</button>
      </div>
      <div className="s92-obs" aria-live="polite"><b>Observation:</b> {obs}</div>

      <div className="s92-donutrow">
        <svg width="130" height="130" viewBox="0 0 120 120" role="img" aria-label="Ring: 86.22 percent mercury and 13.78 percent sulfur">
          <circle cx="60" cy="60" r="44" fill="none" stroke="#475569" strokeWidth="18" />
          <circle cx="60" cy="60" r="44" fill="none" stroke="#facc15" strokeWidth="18"
            strokeDasharray={`${0.1378 * RING} ${RING}`} transform="rotate(-90 60 60)" />
          <text x="60" y="58" className="s92-ringtxt">{amt} g</text>
          <text x="60" y="73" className="s92-ringtxt sm">cinnabar</text>
        </svg>
        <div>
          <div><span className="s92-dotkey" style={{ background: "#475569" }} />Mercury 86.22 % = <b>{f(hg)} g</b></div>
          <div><span className="s92-dotkey" style={{ background: "#facc15" }} />Sulfur 13.78 % = <b>{f(sg)} g</b></div>
          <div>Try every amount: the ring never changes.</div>
        </div>
      </div>
      <div className="s92-warn">Mercury and sulfur are toxic, which is why this never became widespread. Never try it yourself.</div>
    </div>
  );
}

/* ---------------------------------------------------------------- 5 */
const CARDS = [
  { id: 1, text: "Sugar stirred into water: one, two or five spoons all work.", kind: "mixture", why: "The parts are only mixed, so any amount works." },
  { id: 2, text: "Water: always 1 g of hydrogen for every 8 g of oxygen.", kind: "compound", why: "The elements are chemically combined in a fixed ratio." },
  { id: 3, text: "Sand and salt jumbled together in any amounts.", kind: "mixture", why: "No fixed ratio is needed." },
  { id: 4, text: "Sodium chloride: sodium and chlorine always in the mass ratio 23 : 35.5.", kind: "compound", why: "A fixed ratio by mass marks a compound." },
  { id: 5, text: "Cinnabar: always about 86.22 % mercury and 13.78 % sulfur.", kind: "compound", why: "Same ratio in every sample, as Proust found." },
  { id: 6, text: "A fruit salad with more apple one day and more grapes the next.", kind: "mixture", why: "A mixture can be made in any proportion." },
];

function Jar({ x, a, b, ca, cb, mode }) {
  const n = a + b;
  return (
    <g>
      <path d={`M${x} 78 V172 a6 6 0 0 0 6 6 H${x + 54} a6 6 0 0 0 6 -6 V78`} fill="none" stroke="#fff" strokeWidth="3" />
      {rep(n, (i) => {
        const idx = mode === "mix" ? (i * 3 + 2) % n : i;
        return <circle key={i} cx={x + 10 + (i % 6) * 8} cy={166 - Math.floor(i / 6) * 8} r="3.2" fill={idx < a ? ca : cb} />;
      })}
    </g>
  );
}

function Sort() {
  const [ans, setAns] = useState({});
  const answered = Object.keys(ans).length;
  const score = CARDS.filter((c) => ans[c.id] === c.kind).length;
  return (
    <div className="s92-lab">
      <svg className="s92-scene" viewBox="0 0 600 210" role="img"
        aria-label="Mixture jars hold the two parts in different ratios; compound jars always hold the same ratio">
        <text x="130" y="30">Mixture: any ratio</text>
        <text x="470" y="30">Compound: fixed ratio</text>
        <path d="M300 20 V190" stroke="#334155" strokeWidth="2" strokeDasharray="5 5" />
        {[[30, 2, "2 : 8"], [110, 5, "5 : 5"], [190, 8, "8 : 2"]].map(([x, a, lab]) => (
          <g key={x}>
            <Jar x={x} a={a} b={10 - a} ca="#d6a35a" cb="#f8fafc" mode="mix" />
            <text x={x + 30} y="198" className="s92-dim">{lab}</text>
          </g>
        ))}
        {[[350, 1, "1 : 8"], [430, 2, "2 : 16"], [510, 3, "3 : 24"]].map(([x, a, lab]) => (
          <g key={x}>
            <Jar x={x} a={a} b={a * 8} ca="#fb923c" cb="#a5b4fc" mode="fix" />
            <text x={x + 30} y="198" className="s92-dim">{lab}</text>
          </g>
        ))}
      </svg>
      <p>Decide for each sample: mixture or compound?</p>
      <ul className="s92-cards">
        {CARDS.map((c) => {
          const a = ans[c.id];
          const ok = a === c.kind;
          return (
            <li key={c.id} className="s92-card">
              <span>{c.text}</span>
              {!a ? (
                <div className="s92-row">
                  <button className="s92-chip" onClick={() => setAns({ ...ans, [c.id]: "mixture" })}>Mixture</button>
                  <button className="s92-chip" onClick={() => setAns({ ...ans, [c.id]: "compound" })}>Compound</button>
                </div>
              ) : (
                <div className={`s92-badge s92-pop ${ok ? "ok" : "bad"}`}>
                  {ok ? "Correct. " : `Not quite, this is a ${c.kind}. `}{c.why}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="s92-row">
        <span className="s92-rowlabel">Score: {score} of {answered} answered</span>
        <button className="s92-btn alt" onClick={() => setAns({})}>Reset</button>
      </div>
      {answered === CARDS.length && (
        <div className="s92-box s92-pop">
          <b>Why the law fits compounds only:</b> in a compound the elements are chemically combined in a fixed ratio. In a
          mixture the parts are only mixed, so any ratio is possible.
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- 6 */
function Example93() {
  const [shown, setShown] = useState(1);
  const [n, setN] = useState(2);
  const [val, setVal] = useState("46");
  const steps = [
    <>Sodium and chlorine combine in the mass ratio <b>23 : 35.5</b>.</>,
    <>So 1 g of sodium needs <b>35.5 ÷ 23</b> g of chlorine.</>,
    <>46 g of sodium needs (35.5 ÷ 23) × 46 = <b>71 g</b> of chlorine.</>,
  ];
  const x = parseFloat(val);
  const valid = !Number.isNaN(x) && x > 0;
  const k = 2; // pixels per gram for the tiles

  return (
    <div className="s92-lab">
      <div className="s92-box">
        <b>Example 9.3:</b> NaCl has sodium and chlorine in the mass ratio 23 : 35.5. How much chlorine is needed for 46 g of sodium?
      </div>

      <p><b>Build it from bricks.</b> One brick of sodium (23 g) always pairs with one brick of chlorine (35.5 g). Tile size matches mass.</p>
      <div className="s92-row">
        <span className="s92-rowlabel">Sodium bricks:</span>
        {[1, 2, 3, 4].map((v) => (
          <button key={v} className={`s92-chip ${n === v ? "on" : ""}`} onClick={() => setN(v)}>{v} ({23 * v} g)</button>
        ))}
      </div>
      <div className="s92-obs">
        <div className="s92-pairs" key={n}>
          {rep(n, (i) => (
            <div className="s92-pair s92-pop" key={i}>
              <T k="na" big style={{ width: 23 * k }}><span>Na<br />23 g</span></T>
              <span>+</span>
              <T k="cl" big style={{ width: 35.5 * k }}><span>Cl<br />35.5 g</span></T>
              <span>=</span>
              <T k="nacl" big style={{ width: 58.5 * k }}><span>NaCl<br />58.5 g</span></T>
            </div>
          ))}
        </div>
      </div>
      <div className="s92-readout">
        <span>Sodium <b>{f(23 * n)} g</b></span>
        <span>Chlorine <b>{f(35.5 * n)} g</b></span>
        <span>NaCl <b>{f(58.5 * n)} g</b></span>
      </div>

      <ol className="s92-steps">
        {steps.slice(0, shown).map((t, i) => (
          <li key={i} className="s92-pop"><span className="s92-stepno">{i + 1}</span><span>{t}</span></li>
        ))}
      </ol>
      <div className="s92-row">
        <button className="s92-btn" onClick={() => setShown(Math.min(3, shown + 1))} disabled={shown === 3}>Show next step</button>
        <button className="s92-btn alt" onClick={() => setShown(1)}>Start again</button>
      </div>

      <div className="s92-num-in">
        <label htmlFor="s92-na">Try your own. Sodium (g):</label>
        <input id="s92-na" type="number" min="0" step="any" value={val} onChange={(e) => setVal(e.target.value)} />
        <b>{valid ? `Chlorine needed = ${f((35.5 / 23) * x)} g, NaCl formed = ${f(x + (35.5 / 23) * x)} g` : "Enter a number above zero."}</b>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 7 */
function NumQ({ n, text, ans, hint, why, visual }) {
  const [v, setV] = useState("");
  const [res, setRes] = useState(null);
  const check = () => {
    const x = parseFloat(v);
    if (Number.isNaN(x)) return;
    setRes(Math.abs(x - ans) < 0.01 ? "ok" : "bad");
  };
  return (
    <div className="s92-q">
      <div className="s92-qhead"><span className="s92-num">{n}</span><span>{text}</span></div>
      <div className="s92-num-in">
        <input type="number" step="any" value={v} aria-label={`Answer to question ${n}`}
          onChange={(e) => { setV(e.target.value); setRes(null); }} />
        <span>g</span>
        <button className="s92-btn alt" onClick={check} disabled={res === "ok"}>Check</button>
      </div>
      {visual && (
        <details className="s92-info"><summary>Picture it</summary><div className="s92-obs">{visual}</div></details>
      )}
      {res === "bad" && <div className="s92-badge bad s92-pop">Not quite. Hint: {hint}</div>}
      {res === "ok" && <div className="s92-box s92-pop"><b>Correct.</b> {why}</div>}
    </div>
  );
}

function ChoiceQ({ n, text, opts, correct, why, visual }) {
  const [pick, setPick] = useState(null);
  return (
    <div className="s92-q">
      <div className="s92-qhead"><span className="s92-num">{n}</span><span>{text}</span></div>
      {visual && (
        <details className="s92-info"><summary>Picture it</summary><div className="s92-obs">{visual}</div></details>
      )}
      <div className="s92-opts">
        {opts.map((t, i) => (
          <button key={t} disabled={pick !== null}
            className={`s92-opt ${pick !== null && i === correct ? "ok" : ""} ${pick === i && i !== correct ? "bad" : ""}`}
            onClick={() => setPick(i)}>{t}</button>
        ))}
      </div>
      {pick !== null && <div className="s92-box s92-pop"><b>{pick === correct ? "Correct." : "Not quite."}</b> {why}</div>}
    </div>
  );
}

function Ponder() {
  return (
    <div className="s92-lab">
      <p><b>Pause and Ponder.</b> Think in tiles and ratios, as in Example 9.3.</p>
      <NumQ n={3}
        text="A compound has 40 % sulfur and 60 % oxygen by mass. A sample has 20 g of sulfur. How much oxygen is in it?"
        ans={30}
        hint="40 g of sulfur goes with 60 g of oxygen. How much oxygen goes with 1 g of sulfur?"
        why="Oxygen = (60 ÷ 40) × 20 = 30 g."
        visual={<div className="s92-blkrow">{rep(4, (i) => <T k="s" key={`s${i}`}>S</T>)}{rep(6, (i) => <T k="o" key={`o${i}`}>O</T>)}<span>1 tile = 10 g</span></div>} />
      <NumQ n={4}
        text="Carbon monoxide (CO) has carbon and oxygen in the mass ratio 3 : 4. How much oxygen combines with 9 g of carbon?"
        ans={12}
        hint="3 g of carbon needs 4 g of oxygen. How many times bigger is 9 g?"
        why="Oxygen = (4 ÷ 3) × 9 = 12 g."
        visual={<div className="s92-blkrow">{rep(3, (i) => <T k="c" key={`c${i}`}>C</T>)}{rep(4, (i) => <T k="o" key={`o${i}`}>O</T>)}<span>1 tile = 1 g</span></div>} />
      <ChoiceQ n={5}
        text="The Law of Definite Proportions holds for compounds but not for mixtures. Why?"
        opts={[
          "A compound has its elements chemically combined in a fixed mass ratio; a mixture can have its parts in any ratio.",
          "A mixture has only one kind of atom, so its ratio cannot be measured at all.",
          "A compound can be separated by hand, so its ratio is not fixed for it.",
        ]}
        correct={0}
        why="In a mixture the parts are only physically mixed, so any proportion is possible." />
      <ChoiceQ n={6}
        text="Students X and Y made an oxide of copper from copper and oxygen in the ratios 4 : 1 and 8 : 2. Do their results justify the Law of Constant Proportions?"
        opts={[
          "Yes, because 8 : 2 simplifies to 4 : 1, the same ratio.",
          "No, because 4 and 8 are different numbers of grams.",
          "No, because 1 and 2 are different amounts of oxygen.",
        ]}
        correct={0}
        why="Dividing 8 : 2 by 2 gives 4 : 1, so both agree with the law."
        visual={<>
          <div className="s92-blkrow"><b>X:</b>{rep(4, (i) => <T k="cu" key={`a${i}`}>Cu</T>)}{rep(1, (i) => <T k="o" key={`b${i}`}>O</T>)}</div>
          <div className="s92-blkrow"><b>Y:</b>{rep(8, (i) => <T k="cu" key={`c${i}`}>Cu</T>)}{rep(2, (i) => <T k="o" key={`d${i}`}>O</T>)}</div>
        </>} />

      <div className="s92-recap">
        <div><Pack /><span>Water is always 1 : 8 by mass</span></div>
        <div><span className="s92-blkrow"><T k="na">Na</T><T k="cl">Cl</T></span><span>Every compound has its own fixed ratio</span></div>
        <div><span className="s92-blkrow"><T k="h">H</T><T k="o">O</T><T k="s">S</T></span><span>Next, Dalton’s Atomic Theory (9.3) explains why</span></div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- page */
const STEPS = [
  { name: "Water from every source", short: "Sources", C: WaterLab },
  { name: "What does 1 : 8 mean?", short: "1 : 8", c: "#f97316", C: Ratio },
  { name: "Combine hydrogen and oxygen", short: "Combine", c: "#6366f1", C: Combine },
  { name: "Cinnabar: heat and grind", short: "Cinnabar", c: "#ef4444", C: Cinnabar },
  { name: "Compound or mixture?", short: "Sort", c: "#10b981", C: Sort },
  { name: "Example 9.3: salt", short: "Example", c: "#ca8a04", C: Example93 },
  { name: "Pause and Ponder", short: "Ponder", c: "#a855f7", C: Ponder },
];

export default function Section92() {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState({ 0: true });
  const go = (k) => { setI(k); setSeen((s) => ({ ...s, [k]: true })); };
  const Cur = STEPS[i].C;
  return (
    <div className="s92-page">
      <div className="s92-head">
  <span className="s92-tag">Section 9.2</span>
  <h1>Law of Constant Proportions</h1>
</div>
<p className="s92-stepname">{STEPS[i].name}</p>
<ol className="s92-bars" aria-label="Steps">
  {STEPS.map((s, k) => (
    <li key={s.name} className={k === i ? "on" : ""}>
      <button
        aria-label={`Step ${k + 1}: ${s.name}`}
        aria-current={k === i ? "step" : undefined}
        title={s.short}
        onClick={() => go(k)}
      />
    </li>
  ))}
</ol>
   
      <Cur key={i} />
      <div className="s92-foot">
        <button className="s92-btn alt" onClick={() => go(i - 1)} disabled={i === 0}>Previous</button>
        <span>Step {i + 1} of {STEPS.length}</span>
        <button className="s92-btn" onClick={() => go(i + 1)} disabled={i === STEPS.length - 1}>Next</button>
      </div>
    </div>
  );
}