import { useEffect, useState } from "react";
import "./9.1 Matter.css";

/* =====================================================================
   Section 9.1 – Law of Conservation of Mass
   Activities 9.1, 9.2 (two set-ups), 9.3, Think as a Scientist,
   Examples 9.1 & 9.2, Pause and Ponder 1–2
   ===================================================================== */

const fmt = (n) => n.toFixed(3);
const FLASK =
  "M-12 -118 L-12 -63 L-48 -8 Q-50 0 -42 0 L42 0 Q50 0 48 -8 L12 -63 L12 -118 Z";
const BUBBLES = [[-30, 0], [-14, 0.5], [2, 1], [18, 0.25], [30, 0.8], [-4, 1.4], [10, 1.8], [-22, 1.2]];

/* ------------------------------------------------------------------ */
/* Experiment data (follows the textbook procedure and figure readings) */
/* ------------------------------------------------------------------ */
const EXPERIMENTS = [
  {
    id: "a91",
    tag: "Activity 9.1",
    title: "Does mass change when salt dissolves? (a physical change)",
    mode: "beaker",
    objective: "Find out whether the mass changes when salt dissolves in water.",
    materials: ["100 mL beaker", "Water (about 50 mL)", "Common salt", "Spatula", "Digital weighing balance"],
    before: 2,
    stages: [
      { title: "Tare the balance", reading: 0, obs: "The balance reads 0.000 g. From now on it weighs only what we add to the beaker." },
      { title: "Pour about 50 mL of water", reading: 50.012, obs: "Water has mass too: the balance now reads about 50 g." },
      { title: "Add a spatula of salt and record the reading", reading: 55.01, obs: "The salt sinks to the bottom. Reading: 55.010 g ." },
      { title: "Swirl until the salt dissolves and record again", reading: 55.011, obs: "The salt disappears and the solution is clear. Reading: 55.011 g ." },
    ],
    why: "When salt dissolves, its particles spread out between the water particles. Nothing enters or leaves the beaker, so the mass cannot change. The 0.001 g difference is the ±1 uncertainty in the last digit of the balance.",
    conclusion: "There is practically no change in mass when a solution forms. This is true for all physical changes. Try it yourself: weigh a sheet of paper before and after tearing it.",
  },
  {
    id: "a92a",
    tag: "Activity 9.2 · Set-up 1",
    title: "Vinegar + baking soda in an open flask (a chemical change)",
    mode: "open",
    solid: "soda",
    objective: "Check whether the mass stays the same before and after a chemical reaction.",
    materials: ["100 mL conical flask", "Medium-sized balloon", "20 mL vinegar or lemon juice", "2 g baking soda (sodium hydrogencarbonate)", "Digital weighing balance"],
    before: 0,
    stages: [
      { title: "Set up and record the initial reading", reading: 22.14, obs: "Flask and balloon are tared, then vinegar goes in the flask and baking soda in the balloon. Initial reading: 22.140 g ." },
      { title: "Pour the baking soda into the vinegar", reading: null, obs: "Brisk effervescence! A gas, carbon dioxide, forms and bubbles out into the air." },
      { title: "Put the flask and balloon back and record the final reading", reading: 21.238, obs: "Final reading: 21.238 g . It is not the same as the initial reading." },
    ],
    why: "Carbon dioxide was produced and, because the flask is open, it escaped into the air. The balance weighs only what stays on it, so the reading drops. The mass did not vanish. It left as gas.",
    conclusion: "This is an open system, where gas can escape. To test the law fairly we must trap the gas, which is exactly what set-up 2 does.",
    note: "Keep the flask and balloon on the balance. Tiny traces of baking soda stuck to the balloon would otherwise cause errors.",
  },
  {
    id: "a92b",
    tag: "Activity 9.2 · Set-up 2",
    title: "The same reaction in a closed flask",
    mode: "closed",
    solid: "soda",
    objective: "Repeat the experiment, but trap the gas that is produced.",
    materials: ["100 mL conical flask", "Medium-sized balloon", "Thread", "20 mL vinegar or lemon juice", "2 g baking soda", "Digital weighing balance"],
    before: 0,
    stages: [
      { title: "Tie the balloon (with baking soda) to the flask and weigh", reading: 22.512, obs: "The soda is in the balloon, not yet touching the vinegar. Initial reading: 22.512 g ." },
      { title: "Lift the balloon so the soda falls into the vinegar", reading: null, obs: "Brisk effervescence again, but now the gas rushes into the balloon and inflates it." },
      { title: "Record the final reading", reading: 22.51, obs: "Final reading: 22.510 g . It is practically equal to the initial 22.512 g." },
    ],
    why: "The balloon traps the carbon dioxide, so nothing leaves the system. The mass of vinegar and baking soda before the reaction equals the mass of carbon dioxide and other substances after it.",
    conclusion: "In a closed system the total mass stays the same. Mass is conserved in a chemical reaction.",
  },
  {
    id: "a93",
    tag: "Activity 9.3 · Group activity",
    title: "Sodium sulfate + barium chloride",
    mode: "two",
    objective: "Verify the law with a reaction that makes a solid (a precipitate) but no gas.",
    materials: ["Two 100 mL conical flasks (A and B)", "10 mL of 1 % m/v sodium sulfate solution", "10 mL of 1 % m/v barium chloride solution", "Digital weighing balance"],
    before: 0,
    stages: [
      { title: "Weigh both flasks before mixing", reading: 20.218, obs: "Flask A holds sodium sulfate and flask B holds barium chloride. Total: 20.218 g ." },
      { title: "Pour the solution from B into A and mix", reading: null, obs: "A white precipitate of barium sulfate forms at once." },
      { title: "Place both flasks on the balance again", reading: 20.217, obs: "Total: 20.217 g . There is no change in the reading." },
    ],
    why: "Sodium sulfate + barium chloride → barium sulfate (white solid) + sodium chloride. No gas forms, so nothing escapes. The atoms only rearrange into new substances.",
    conclusion: "The Law of Conservation of Mass is verified again.",
    note: "Keep both flasks on the balance so that solution stuck to the walls is not lost. This was done in an open system because no gas is formed.",
  },
];

/* ------------------------------------------------------------------ */
/* SVG building blocks                                                 */
/* ------------------------------------------------------------------ */
function Balance({ reading }) {
  return (
    <g>
      <rect x="170" y="238" width="260" height="56" rx="10" fill="#cbd5e1" />
      <rect x="215" y="254" width="170" height="28" rx="5" fill="#052e22" />
      <text className="s91-lcd" x="300" y="274">
        {reading === null ? "- - - -" : fmt(reading)} g
      </text>
      <ellipse cx="300" cy="232" rx="105" ry="12" fill="#94a3b8" />
      <ellipse cx="300" cy="229" rx="105" ry="10" fill="#e2e8f0" />
    </g>
  );
}

function Flask({ x = 0, y = 228, s = 1, id, liquid = 32, tint, children }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <clipPath id={`s91-clip-${id}`}>
        <path d={FLASK} />
      </clipPath>
      <g clipPath={`url(#s91-clip-${id})`}>
        <rect
          className="s91-liq"
          x="-60" y="-70" width="120" height="70"
          fill={tint}
          style={{ transform: `scaleY(${liquid / 70})` }}
        />
        {children}
      </g>
      <path d={FLASK} fill="rgba(255,255,255,.1)" stroke="#e2e8f0" strokeWidth="2.5" />
      <rect x="-15" y="-123" width="30" height="6" rx="3" fill="#e2e8f0" />
    </g>
  );
}

function Bubbles({ fast }) {
  return BUBBLES.map(([bx, d], i) => (
    <circle
      key={i}
      className={fast ? "s91-bub" : "s91-bub slow"}
      cx={bx} cy={-8} r={3 + (i % 3)}
      style={{ animationDelay: `${d}s` }}
    />
  ));
}

function ZincBits({ n = 4 }) {
  const bits = [[-22, -6], [-6, -9], [12, -5], [26, -8]].slice(0, n);
  return bits.map(([bx, by], i) => (
    <rect key={i} x={bx} y={by} width="9" height="5" rx="1" fill="#94a3b8" stroke="#475569" />
  ));
}

function Puffs({ x, y, label }) {
  const dx = [-26, -8, 12, 28];
  return (
    <g>
      {dx.map((d, i) => (
        <circle
          key={i} className="s91-puff"
          cx={x + i * 3 - 4} cy={y} r={6 + (i % 2) * 2}
          style={{ "--dx": `${d}px`, animationDelay: `${i * 0.45}s` }}
        />
      ))}
      <text x={x} y={y - 38}>{label}</text>
    </g>
  );
}

function FallingDots({ x, y, dist = 90, n = 5 }) {
  return [...Array(n)].map((_, i) => (
    <circle
      key={i} className="s91-fall" cx={x + (i % 2 ? 3 : -3)} cy={y} r="2.5"
      style={{ "--fall": `${dist}px`, animationDelay: `${i * 0.25}s` }}
    />
  ));
}

/* ------------------------- individual scenes ------------------------ */
function BeakerScene({ stage }) {
  const grains = [[-24, -4], [-10, -6], [6, -4], [22, -6], [-17, -10], [0, -9], [15, -10], [28, -3]];
  return (
    <g transform="translate(300,228)">
      <g className="s91-water" style={{ transform: `scaleY(${stage >= 1 ? 1 : 0})` }}>
        <rect x="-37" y="-64" width="74" height="64" fill="rgba(125,211,252,.5)" />
        <rect
          x="-37" y="-64" width="74" height="64" fill="rgba(255,255,255,.22)"
          style={{ opacity: stage >= 3 ? 1 : 0, transition: "opacity 2.2s" }}
        />
      </g>
      {stage >= 2 &&
        grains.map(([gx, gy], i) => (
          <circle
            key={i} className="s91-grain" cx={gx} cy={gy} r="2.6" fill="#fff"
            style={{ opacity: stage >= 3 ? 0 : 1, animationDelay: `${i * 0.12}s` }}
          />
        ))}
      {stage === 3 && (
        <g className="s91-swirl">
          <ellipse cx="0" cy="-32" rx="26" ry="9" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="30 18" />
        </g>
      )}
      <rect x="-40" y="-88" width="80" height="88" rx="4" fill="rgba(255,255,255,.07)" stroke="#e2e8f0" strokeWidth="2.5" />
      <line x1="-40" y1="-88" x2="-48" y2="-92" stroke="#e2e8f0" strokeWidth="2.5" />
      {stage === 2 && <text x="0" y="-112">Salt</text>}
    </g>
  );
}

function SodaBalloon({ stage }) {
  const pos = [
    "translate(352px,214px) rotate(0deg)",
    "translate(245px,104px) rotate(-60deg)",
    "translate(352px,214px) rotate(0deg)",
  ][stage];
  return (
    <g className="s91-mv" style={{ transform: pos }}>
      <path d="M0 0 L8 -4 Q40 -16 70 -6 Q80 0 70 6 Q40 16 8 4 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
      {stage === 0 && [[30, -2], [42, 2], [52, -2], [38, 0]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="2.4" fill="#fff" />)}
    </g>
  );
}

function OpenScene({ stage, solid }) {
  const soda = solid === "soda";
  const fx = soda ? 245 : 300;
  return (
    <>
      <Flask x={fx} id="o" liquid={34} tint={soda ? "rgba(253,230,138,.5)" : "rgba(186,230,253,.45)"}>
        {!soda && <ZincBits n={stage === 2 ? 1 : 4} />}
        {stage === 1 && <Bubbles fast />}
      </Flask>
      {soda && <SodaBalloon stage={stage} />}
      {soda && stage === 1 && <FallingDots x={fx} y={104} dist={95} />}
      {stage === 1 && <Puffs x={fx} y={86} label={soda ? "CO₂ gas escapes" : "H₂ gas escapes"} />}
      {stage === 2 && <text x={fx} y={72}>{soda ? "CO₂ has escaped into the air" : "H₂ has escaped into the air"}</text>}
    </>
  );
}

function ClosedScene({ stage, solid }) {
  const soda = solid === "soda";
  const sc = [1, 1.55, 1.95][stage];
  return (
    <>
      <Flask x={300} id="c" liquid={34} tint={soda ? "rgba(253,230,138,.5)" : "rgba(186,230,253,.45)"}>
        {!soda && <ZincBits n={stage === 2 ? 1 : 4} />}
        {stage === 1 && <Bubbles fast />}
      </Flask>
      <g transform="translate(300,110)">
        <g className="s91-bln" style={{ transform: `scale(${sc})` }}>
          <ellipse cx="0" cy="-26" rx="16" ry="26" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          {soda && stage === 0 && [[-5, -44], [4, -48], [0, -40], [7, -38]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="2.3" fill="#fff" />)}
        </g>
        <rect x="-13" y="-4" width="26" height="8" rx="3" fill="#a16207" />
      </g>
      {soda && stage === 1 && <FallingDots x={300} y={96} dist={90} />}
      {stage >= 1 && <text x="450" y="70">{soda ? "CO₂ is trapped" : "H₂ is trapped"}</text>}
    </>
  );
}

function TwoScene({ stage }) {
  const poured = stage >= 1;
  const bPos = stage === 1 ? "translate(320px,172px) rotate(-38deg)" : "translate(358px,228px) rotate(0deg)";
  return (
    <>
      <Flask id="a" x={254} s={0.8} liquid={poured ? 62 : 32} tint={poured ? "rgba(255,255,255,.88)" : "rgba(186,230,253,.4)"}>
        {poured && [[-24, -8], [-8, -12], [10, -7], [24, -14], [0, -20]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="2.5" fill="#cbd5e1" />)}
      </Flask>
      <g className="s91-mv" style={{ transform: bPos }}>
        <Flask id="b" x={0} y={0} s={0.8} liquid={poured ? 0 : 32} tint="rgba(253,224,71,.28)" />
        <text x="0" y="-104">B</text>
      </g>
      <text x="254" y="118">A</text>
      {stage === 1 && <FallingDots x={258} y={100} dist={28} n={4} />}
      {poured && <text x="254" y="86">White precipitate (BaSO₄)</text>}
    </>
  );
}

function Scene({ exp, stage, reading }) {
  return (
    <svg className="s91-scene" viewBox="0 0 600 320" role="img" aria-label={`Virtual lab: ${exp.title}`}>
      <Balance reading={reading} />
      {exp.mode === "beaker" && <BeakerScene stage={stage} />}
      {exp.mode === "open" && <OpenScene stage={stage} solid={exp.solid} />}
      {exp.mode === "closed" && <ClosedScene stage={stage} solid={exp.solid} />}
      {exp.mode === "two" && <TwoScene stage={stage} />}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Experiment lab                                                      */
/* ------------------------------------------------------------------ */
function Lab({ exp }) {
  const last = exp.stages.length - 1;
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    if (stage >= last) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setStage((s) => s + 1), 2600);
    return () => clearTimeout(t);
  }, [playing, stage, last]);

  const cur = exp.stages[stage];
  const done = stage === last;
  const before = exp.stages[exp.before].reading;
  const after = exp.stages[last].reading;
  const diff = Math.abs(before - after);
  const same = diff <= 0.003;

  const reset = () => { setStage(0); setPlaying(false); };
  const replay = () => { setStage(0); setPlaying(true); };

  return (
    <div className="s91-lab">
      <div className="s91-labhead">
        <h2>{exp.title}</h2>
      </div>

      <details className="s91-info" open={stage === 0}>
        <summary>Objective and materials</summary>
        <p><b>Objective:</b> {exp.objective}</p>
        <p><b>Materials:</b> {exp.materials.join(", ")}.</p>
      </details>

      <Scene exp={exp} stage={stage} reading={cur.reading} />

      <div className="s91-row">
        <button type="button" className="s91-btn" onClick={() => setPlaying((p) => !p)} disabled={done}>
          {playing ? "Pause" : "Play all steps"}
        </button>
        <button type="button" className="s91-btn alt" onClick={() => { setPlaying(false); setStage((s) => Math.min(s + 1, last)); }} disabled={done}>Next step</button>
        <button type="button" className="s91-btn alt" onClick={replay}>Replay</button>
        <button type="button" className="s91-btn alt" onClick={reset}>Reset</button>
      </div>

      <ol className="s91-steps">
        {exp.stages.map((st, i) => (
          <li key={st.title} className={i < stage || (done && i === last) ? "past" : i === stage ? "now" : ""}>
            <button type="button" onClick={() => { setPlaying(false); setStage(i); }}>
              <span className="s91-stepno">{i < stage || (done && i === last) ? "✓" : i + 1}</span>{st.title}
            </button>
          </li>
        ))}
      </ol>

      <div className="s91-box"><b>What we observe</b>{cur.obs}</div>

      {done && (
        <div className="s91-result">
          <div className="s91-cmp">
            <div><span>Before</span><b>{fmt(before)} g</b></div>
            <div><span>After</span><b>{fmt(after)} g</b></div>
          </div>
          <p className={`s91-badge${same ? " ok" : " bad"}`}>
            {same
              ? `Difference: ${fmt(diff)} g. That is within experimental error, so the mass is the same.`
              : `The reading dropped by ${fmt(diff)} g. Where did that mass go?`}
          </p>
          <div className="s91-box"><b>Why does this happen?</b>{exp.why}</div>
          <div className="s91-box"><b>Conclusion</b>{exp.conclusion}</div>
          {exp.note && <div className="s91-note"><b>Note: </b>{exp.note}</div>}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The Law – Lavoisier and the "where did the mass go?" slider         */
/* ------------------------------------------------------------------ */
function MiniBalance({ cx, reading }) {
  return (
    <g>
      <rect x={cx - 95} y="240" width="190" height="42" rx="9" fill="#cbd5e1" />
      <rect x={cx - 60} y="250" width="120" height="24" rx="4" fill="#052e22" />
      <text className="s91-lcd" x={cx} y="267">{reading === null ? "- - - -" : fmt(reading)} g</text>
      <ellipse cx={cx} cy="232" rx="85" ry="10" fill="#94a3b8" />
      <ellipse cx={cx} cy="229" rx="85" ry="8" fill="#e2e8f0" />
    </g>
  );
}

/* A simple balance scale: heavier side tips down. Used on slides 5 and 7. */
function Beam({ cx = 150, angle = 0, title, left, right, cloud }) {
  const lines = (arr, x) => arr.map((t, i) => <text key={i} x={x} y={150 + i * 18}>{t}</text>);
  return (
    <g>
      {title && <text x={cx} y="26">{title}</text>}
      <path d={`M${cx} 70 L${cx - 20} 128 L${cx + 20} 128 Z`} fill="#94a3b8" />
      <rect x={cx - 44} y="128" width="88" height="8" rx="3" fill="#cbd5e1" />
      <g className="s91-tilt" style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${cx}px 70px` }}>
        <rect x={cx - 100} y="66" width="200" height="8" rx="4" fill="#e2e8f0" />
        {[-100, 100].map((dx) => (
          <g key={dx}>
            <line x1={cx + dx} y1="74" x2={cx + dx} y2="98" stroke="#e2e8f0" strokeWidth="2" />
            <rect x={cx + dx - 26} y="98" width="52" height="7" rx="3" fill="#cbd5e1" />
          </g>
        ))}
        {cloud && (
          <g className="s91-pop">
            {[[-12, 88, 8], [2, 84, 9], [14, 90, 7]].map(([dx, y, r], i) => (
              <circle key={i} cx={cx + 100 + dx} cy={y} r={r} fill="rgba(255,255,255,.7)" />
            ))}
          </g>
        )}
        <circle cx={cx} cy="70" r="6" fill="#fbbf24" />
      </g>
      {lines(left, cx - 100)}
      {lines(right, cx + 100)}
    </g>
  );
}

function LawLab() {
  const [phase, setPhase] = useState(0); // 0 ready, 1 reacting, 2 finished
  const [reveal, setReveal] = useState(false);
  const [lav, setLav] = useState(false);

  useEffect(() => {
    if (phase !== 1) return undefined;
    const t = setTimeout(() => setPhase(2), 2800);
    return () => clearTimeout(t);
  }, [phase]);

  const openReading = phase === 1 ? null : phase === 0 ? 22.14 : 21.238;
  const closedReading = phase === 1 ? null : 22.14;
  const sc = [1, 1.5, 1.9][phase];

  return (
    <div className="s91-lab">
      <div className="s91-law">
        <b>Law of Conservation of Mass:</b> in a chemical reaction, matter can neither be created
        nor destroyed. The total mass of the reactants equals the total mass of the products.
      </div>

      <svg className="s91-scene" viewBox="0 0 600 300" role="img" aria-label="Open flask and closed flask side by side">
        <text x="150" y="32">Open flask</text>
        <text x="450" y="32">Closed flask (balloon)</text>
        <MiniBalance cx={150} reading={openReading} />
        <MiniBalance cx={450} reading={closedReading} />

        <Flask id="lo" x={150} s={0.85} liquid={34} tint="rgba(253,230,138,.5)">
          {phase === 1 && <Bubbles fast />}
        </Flask>
        {phase === 1 && <Puffs x={150} y={100} label="CO₂ escapes" />}

        <Flask id="lc" x={450} s={0.85} liquid={34} tint="rgba(253,230,138,.5)">
          {phase === 1 && <Bubbles fast />}
        </Flask>
        <g transform="translate(450,126) scale(.85)">
          <g className="s91-bln" style={{ transform: `scale(${sc})` }}>
            <ellipse cx="0" cy="-26" rx="16" ry="26" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          </g>
          <rect x="-13" y="-4" width="26" height="8" rx="3" fill="#a16207" />
        </g>
      </svg>

      <div className="s91-row">
        <button type="button" className="s91-btn" disabled={phase !== 0} onClick={() => setPhase(1)}>
          {phase === 1 ? "Reacting…" : "Run the reaction"}
        </button>
        <button type="button" className="s91-btn alt" onClick={() => { setPhase(0); setReveal(false); }}>Reset</button>
      </div>

      {phase === 2 && (
        <>
          <svg className="s91-scene" viewBox="0 0 600 205" role="img" aria-label="Balance scales comparing mass before and after">
            <Beam
              cx={150} title="Open flask" angle={reveal ? 0 : -7} cloud={reveal}
              left={["Before", "22.140 g"]}
              right={reveal ? ["After", "21.238 g", "+ 0.902 g CO₂ in air"] : ["After", "21.238 g"]}
            />
            <Beam cx={450} title="Closed flask" left={["Before", "22.140 g"]} right={["After", "22.140 g"]} />
          </svg>
          {!reveal ? (
            <div className="s91-row">
              <button type="button" className="s91-btn" onClick={() => setReveal(true)}>Where did the mass go?</button>
            </div>
          ) : (
            <div className="s91-box s91-pop">
              <b>The total is 22.140 g in both flasks</b>
              The open flask only seemed to lose mass because the gas escaped and was not weighed. Matter was not destroyed.
            </div>
          )}
        </>
      )}

      <button type="button" className="s91-btn alt s91-fit" onClick={() => setLav((v) => !v)} aria-expanded={lav}>
        {lav ? "Hide" : "Meet a Scientist: Antoine Lavoisier"}
      </button>
      {lav && (
        <div className="s91-box s91-pop">
          <b>Antoine Lavoisier, Father of Modern Chemistry</b>
          He proposed this law in 1789, and it applies to every chemical reaction.
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Think as a Scientist – design a test for zinc + hydrochloric acid   */
/* ------------------------------------------------------------------ */
function Think() {
  const [setup, setSetup] = useState(null);
  const [phase, setPhase] = useState(0);
  const [ran, setRan] = useState({});

  useEffect(() => {
    if (phase !== 1) return undefined;
    const t = setTimeout(() => { setPhase(2); setRan((r) => ({ ...r, [setup]: true })); }, 2800);
    return () => clearTimeout(t);
  }, [phase, setup]);

  const finalReading = setup === "open" ? 31.4 : 31.42;
  const reading = phase === 1 ? null : phase === 0 ? 31.42 : finalReading;
  const choose = (s) => { setSetup(s); setPhase(0); };

  return (
    <div className="s91-lab">
      <div className="s91-labhead">
        <h2>Test the hypothesis: mass is conserved</h2>
      </div>
      <div className="s91-box">
        <b>The reaction</b>
        Zinc + Hydrochloric acid (dilute) → Zinc chloride + Hydrogen. Choose how to set up your
        experiment, run it, then compare both designs.
      </div>
      <div className="s91-row">
        <button type="button" className={`s91-chip${setup === "open" ? " on" : ""}`} onClick={() => choose("open")}>Open flask on the balance</button>
        <button type="button" className={`s91-chip${setup === "balloon" ? " on" : ""}`} onClick={() => choose("balloon")}>Flask with balloon on its mouth</button>
      </div>

      {setup && (
        <>
          <svg className="s91-scene" viewBox="0 0 600 320" role="img" aria-label="Zinc and acid experiment">
            <Balance reading={reading} />
            {setup === "open" ? <OpenScene stage={phase} solid="zinc" /> : <ClosedScene stage={phase} solid="zinc" />}
          </svg>
          <div className="s91-row">
            <button type="button" className="s91-btn" disabled={phase === 1} onClick={() => setPhase(phase === 2 ? 0 : 1)}>
              {phase === 2 ? "Reset" : phase === 1 ? "Reacting…" : "Add the zinc and run"}
            </button>
          </div>
          {phase === 2 && (
            <div className="s91-box">
              <b>{setup === "open" ? "The mass seems to drop (31.420 g → 31.400 g)" : "The mass stays the same (31.420 g → 31.420 g)"}</b>
              {setup === "open"
                ? "Hydrogen gas escaped into the air, so it was not weighed. The missing mass is in the hydrogen that left."
                : "The balloon trapped the hydrogen, so nothing left the system. This supports the hypothesis."}
            </div>
          )}
        </>
      )}
      {ran.open && ran.balloon && (
        <div className="s91-box s91-pop">
          <b>Your conclusion</b>
          A fair test of the law needs a closed system that traps every product. Tell your teacher
          which set-up gave misleading results and why.
        </div>
      )}
      <div className="s91-note"><b>Safety: </b>Use only tiny pieces of zinc and dilute acid. Hydrogen is flammable, so keep flames away.</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Worked examples 9.1 and 9.2                                         */
/* ------------------------------------------------------------------ */
const EX1 = { r: [["Calcium carbonate", 4.0], ["Hydrochloric acid", 2.92]], p: [["Carbon dioxide", 1.76], ["Water", 0.72], ["Calcium chloride", 4.44]] };

function Examples() {
  const [r, setR] = useState(EX1.r.map((x) => x[1]));
  const [p, setP] = useState(EX1.p.map((x) => x[1]));
  const [c, setC] = useState(2.4);
  const sum = (a) => a.reduce((s, v) => s + (Number(v) || 0), 0);
  const tr = sum(r), tp = sum(p);
  const eq = Math.abs(tr - tp) < 0.005;
  const co2 = Number(((44 / 12) * c).toFixed(2));
  const o2 = Number(((32 / 12) * c).toFixed(2));
  const upd = (arr, set, i, v) => set(arr.map((x, k) => (k === i ? v : x)));

  return (
    <>
      <div className="s91-lab">
        <h2>Example 9.1: Verify the law with masses</h2>
        <p>Calcium carbonate reacts with hydrochloric acid in a closed container. Change any mass and watch the balance.</p>
        <div className="s91-cols">
          <div>
            <b>Reactants</b>
            {EX1.r.map(([n], i) => (
              <label key={n} className="s91-num-in">{n}
                <input type="number" step="0.01" min="0" value={r[i]} onChange={(e) => upd(r, setR, i, e.target.value)} /> g
              </label>
            ))}
          </div>
          <div>
            <b>Products</b>
            {EX1.p.map(([n], i) => (
              <label key={n} className="s91-num-in">{n}
                <input type="number" step="0.01" min="0" value={p[i]} onChange={(e) => upd(p, setP, i, e.target.value)} /> g
              </label>
            ))}
          </div>
        </div>
        <svg className="s91-scene" viewBox="0 0 600 205" role="img" aria-label="Balance comparing reactants and products">
          <Beam cx={300} angle={eq ? 0 : tr > tp ? -7 : 7} left={["Reactants", `${tr.toFixed(2)} g`]} right={["Products", `${tp.toFixed(2)} g`]} />
        </svg>
        <p className={`s91-badge${eq ? " ok" : " bad"}`}>
          {eq
            ? "Mass of reactants = mass of products, so the Law of Conservation of Mass is obeyed."
            : "The two sides are not equal. In a closed container they must match, so check your values."}
        </p>
        <button type="button" className="s91-btn alt s91-fit" onClick={() => { setR(EX1.r.map((x) => x[1])); setP(EX1.p.map((x) => x[1])); }}>Reset to textbook values</button>
      </div>

      <div className="s91-lab">
        <h2>Example 9.2: How much carbon dioxide?</h2>
        <p>12 g of carbon combines with 32 g of oxygen to make 44 g of carbon dioxide. How much carbon reacts?</p>
        <div className="s91-row">
          {[1.2, 2.4, 6, 12].map((v) => (
            <button key={v} type="button" className={`s91-chip${c === v ? " on" : ""}`} onClick={() => setC(v)}>{v} g</button>
          ))}
        </div>
        <svg className="s91-scene" viewBox="0 0 600 205" role="img" aria-label="Balance: carbon and oxygen against carbon dioxide">
          <Beam cx={300} left={["Carbon + oxygen", `${c} g + ${o2} g`]} right={["Carbon dioxide", `${co2} g`]} />
        </svg>
        <div className="s91-box">
          <b>Working</b>
          1 g of carbon gives 44/12 g of CO₂, so {c} g gives (44/12) × {c} = <b>{co2} g</b> of CO₂.
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Pause and Ponder                                                    */
/* ------------------------------------------------------------------ */
const QUIZ = [
  {
    tag: "Pause and Ponder 1",
    text: "A student burns 10 g of ethanol in an open beaker. After the reaction no residue is left. Is the Law of Conservation of Mass violated?",
    options: [
      "Yes, 10 g of matter has disappeared",
      "No, the ethanol changed into gases (carbon dioxide and water vapour) that spread into the air",
      "No, the ethanol only evaporated and did not react",
    ],
    answer: 1,
    why: "Burning is a chemical reaction. Ethanol reacts with oxygen from the air to form carbon dioxide and water vapour, which escape. Their mass equals the mass of ethanol plus the oxygen used. The law is not violated. We just did not weigh the gases.",
  },
  {
    tag: "Pause and Ponder 2",
    text: "20 g of hydrogen reacts completely with 160 g of oxygen. How much water is formed?",
    options: ["140 g", "180 g", "3200 g"],
    answer: 1,
    why: "Mass of reactants = 20 g + 160 g = 180 g. By the Law of Conservation of Mass, mass of water = 180 g.",
  },
  {
    tag: "Quick check",
    text: "In set-up 2 the reading did not change. Why?",
    options: [
      "The balloon trapped the carbon dioxide, so nothing left the system",
      "No reaction took place",
      "Carbon dioxide has no mass",
    ],
    answer: 0,
    why: "Gases have mass. The balloon kept the CO₂ on the balance, so the total mass stayed the same.",
  },
];

function Quiz({ q, num }) {
  const [pick, setPick] = useState(null);
  const done = pick !== null;
  return (
    <div className="s91-q">
      <div className="s91-qhead"><span className="s91-num">{num}</span><div><small>{q.tag}</small><br />{q.text}</div></div>
      <div className="s91-opts">
        {q.options.map((o, i) => (
          <button
            key={o} type="button" disabled={done}
            className={`s91-opt${done ? (i === q.answer ? " ok" : i === pick ? " bad" : "") : ""}`}
            onClick={() => setPick(i)}
          >{o}</button>
        ))}
      </div>
      {done && (
        <div className="s91-box">
          <b>{pick === q.answer ? "Correct!" : "Not quite."}</b>{q.why}
          <div><button type="button" className="s91-btn alt s91-fit" onClick={() => setPick(null)}>Try again</button></div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
const STEPS = [
  { label: "Activity 9.1" },
  { label: "Activity 9.2 · Set-up 1" },
  { label: "Activity 9.2 · Set-up 2" },
  { label: "Activity 9.3" },
  { label: "The Law" },
  { label: "Think as a Scientist" },
  { label: "Examples 9.1 and 9.2" },
  { label: "Pause and Ponder" },
];

export default function Section91() {
  const [step, setStep] = useState(0);
  const go = (n) => setStep(Math.max(0, Math.min(STEPS.length - 1, n)));

  let body;
  if (step <= 3) body = <Lab key={EXPERIMENTS[step].id} exp={EXPERIMENTS[step]} />;
  else if (step === 4) body = <LawLab />;
  else if (step === 5) body = <Think />;
  else if (step === 6) body = <Examples />;
  else body = <div className="s91-lab">{QUIZ.map((q, i) => <Quiz key={q.text} q={q} num={i + 1} />)}</div>;

  return (
    <div className="s91-page">
      <span className="s91-tag">Section 9.1</span>
      <h1>Law of Conservation of Mass</h1>
      <p className="s91-stepname">{STEPS[step].label}</p>
      <div className="s91-bars" role="tablist" aria-label="Steps">
        {STEPS.map((s, i) => (
          <button key={s.label} type="button" role="tab" aria-selected={i === step} aria-label={s.label} className={i === step ? "on" : ""} onClick={() => go(i)} />
        ))}
      </div>
      {body}
      <div className="s91-foot">
        <button type="button" className="s91-btn alt" onClick={() => go(step - 1)} disabled={step === 0}>Back</button>
        <span>{step + 1} / {STEPS.length}</span>
        <button type="button" className="s91-btn" onClick={() => go(step + 1)} disabled={step === STEPS.length - 1}>Next</button>
      </div>
    </div>
  );
}