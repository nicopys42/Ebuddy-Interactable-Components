import { useState } from "react";
import "./5.3 Mixture.css";

/* ================= helpers ================= */
const rep = (s, n) => Array.from({ length: n }, (_, i) => ({ ...s, text: `${s.text} (${i + 1}/${n})` }));
const T = (id, icon, label, warn) => ({ id, icon, label, warn });
const BLUE = "rgba(91,178,234,.45)";

const Glass = ({ x, y, w, h, lv = 0, fill = BLUE }) => (
  <g>
    <rect className="t53-liq" x={x + 2} y={y + h - lv * h} width={w - 4} height={lv * h} fill={fill} />
    <path className="t53-glass" d={`M${x} ${y}V${y + h}H${x + w}V${y}`} />
  </g>
);
const Dots = ({ pts, fill = "#3b82f6", r = 3.5 }) =>
  pts.map(([x, y], i) => <circle key={i} className="t53-dot" cx={x} cy={y} r={r} style={{ fill }} />);
const Line = ({ d, c = "#e6f0f7", w = 3, dash }) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
);

/* ================= generic hands-on bench ================= */
function Bench({ steps, tools, zones, Scene, unlock }) {
  const [n, setN] = useState(0);
  const [sel, setSel] = useState(null);
  const [fb, setFb] = useState(null);
  const [hand, setHand] = useState(null);
  const done = n >= steps.length;
  const cur = steps[n];

  const use = (zid) => {
    if (done) return;
    if (!sel) return setFb({ ok: false, msg: "Pick a tool from the shelf first, then click where it goes." });
    const tool = tools.find((t) => t.id === sel);
    if (sel !== cur.tool) return setFb({ ok: false, msg: tool.warn || "That tool is not needed for this step." });
    if (zid !== cur.zone) return setFb({ ok: false, msg: cur.zh || "Right tool, wrong place. Try another spot on the bench." });
    const z = zones.find((q) => q[0] === zid);
    setHand({ k: Date.now(), x: (z[2] + z[4] / 2) / 5.6, y: z[3] / 3, e: tool.icon, kind: cur.kind || "pour" });
    setFb({ ok: true, msg: cur.ok });
    setSel(null);
    setN(n + 1);
    if (n + 1 === steps.length) unlock();
  };

  return (
    <div className="t53-lab">
      <div className={"t53-callout" + (done ? " good" : "")}>
        <b>{done ? "Experiment complete" : `Step ${n + 1} of ${steps.length}`}</b>
        {done ? "Well done. You performed every step yourself." : cur.text}
      </div>
      <div className="t53-bench" style={{ aspectRatio: "560 / 300" }}>
        <svg className="t53-svg" viewBox="0 0 560 300"><Scene n={n} /></svg>
        {zones.map(([id, label, x, y, w, h]) => (
          <button key={id} className={"t53-zone" + (!done && sel && sel === cur.tool && id === cur.zone ? " hot" : "")}
            style={{ left: x / 5.6 + "%", top: y / 3 + "%", width: w / 5.6 + "%", height: h / 3 + "%" }}
            onClick={() => use(id)} aria-label={label}><span>{label}</span></button>
        ))}
        {hand && <div key={hand.k} className={"t53-hand " + hand.kind} style={{ left: hand.x + "%", top: hand.y + "%" }}>{hand.e}</div>}
      </div>
      <div className="t53-shelf">
        {tools.map((t) => (
          <button key={t.id} className={"t53-tool" + (sel === t.id ? " is-on" : "")} onClick={() => setSel(sel === t.id ? null : t.id)}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>
      
      {fb && <div className={"t53-feedback " + (fb.ok ? "correct" : "try-again")}>{fb.msg}</div>}
      <div className="t53-btns">
        <button className="t53-btn ghost" onClick={() => { setN(0); setSel(null); setFb(null); setHand(null); }}>Start over</button>
      </div>
    </div>
  );
}

/* ================= 1 · Crystallization concept ================= */
function Concept({ unlock }) {
  const [cool, setCool] = useState(false);
  const [v, setV] = useState("");
  const [fb, setFb] = useState(null);
  const pts = [[70, 60], [95, 75], [120, 55], [145, 80], [80, 95], [110, 90], [135, 100], [90, 65], [125, 70], [100, 105], [75, 80], [150, 62]];
  const check = () => {
    if (parseFloat(v) === 46) { setFb({ ok: true, msg: "Correct. 287 − 241 = 46 g of compound B forms crystals." }); unlock(); }
    else setFb({ ok: false, msg: "Not yet. Subtract what stays dissolved at 40 °C from what was dissolved at 60 °C." });
  };
  return (
    <div className="t53-section">
      <h2>5.3.1 Crystallization</h2>
      <p>A saturated solution of compound B holds 287 g in 100 g water at 60 °C. At 40 °C only 241 g can stay dissolved. The rest comes out as crystals.</p>
      <div className="t53-lab">
        <div className="t53-stage">
          <div className={"t53-tank " + (cool ? "solution" : "solute")}>
            <svg className="t53-svg" viewBox="0 0 200 140">
              <Glass x={40} y={20} w={120} h={100} lv={0.8} />
              {pts.map(([x, y], i) => {
                const fall = cool && i >= 10;
                return <rect key={i} className="t53-dot" x={fall ? 62 + (i - 10) * 70 : x - 4} y={fall ? 108 : y - 4} width="8" height="8" rx={fall ? 1 : 4} style={{ fill: "#f5b82e", transition: "all .9s" }} />;
              })}
              <text x="100" y="14" textAnchor="middle">{cool ? "40 °C" : "60 °C"}</text>
            </svg>
            <div className="t53-label">{cool ? "Crystals settle" : "Saturated solution"}</div>
          </div>
        </div>
        <div className="t53-btns">
          <button className="t53-btn" disabled={!cool} onClick={() => setCool(false)}>Heat to 60 °C</button>
          <button className="t53-btn" disabled={cool} onClick={() => setCool(true)}>Cool to 40 °C</button>
        </div>
      </div>
      <p>Crystallization separates solids from a solution using their different solubility at different temperatures.</p>
      <div className="t53-answer">
        <span>Mass of crystals formed (g):</span>
        <input inputMode="numeric" value={v} onChange={(e) => setV(e.target.value)} aria-label="grams of crystals" />
        <button className="t53-btn" onClick={check}>Check</button>
      </div>
      {fb && <div className={"t53-feedback " + (fb.ok ? "correct" : "try-again")}>{fb.msg}</div>}
    </div>
  );
}

/* ================= 2 · Activity 5.3: make a saturated solution ================= */
const L1 = {
  tools: [T("spatula", "🥄", "Copper sulfate"), T("cylinder", "🧪", "Water (25 mL)"), T("acid", "💧", "Dil. H₂SO₄ drop"),
    T("burner", "🔥", "Burner"), T("rod", "🥢", "Glass rod"), 
   ],
  zones: [["beaker", "100 mL beaker", 225, 95, 110, 105], ["bath", "Burner and tripod", 200, 205, 160, 90]],
  steps: [
    { tool: "spatula", zone: "beaker", kind: "drop", text: "Take 1 g of copper sulfate and place it in the 100 mL beaker.", ok: "1 g of blue copper sulfate is in the beaker." },
    { tool: "cylinder", zone: "beaker", text: "Add 25 mL of water to the beaker.", ok: "Water added." },
    { tool: "acid", zone: "beaker", kind: "drop", text: "Safety: the teacher adds one drop of dilute sulfuric acid. It prevents unwanted reactions.", ok: "One drop added. Handle sulfuric acid very carefully." },
    { tool: "burner", zone: "bath", text: "Place the beaker in a water bath and light the burner to heat gently.", ok: "The water bath is heating." },
    { tool: "rod", zone: "beaker", kind: "stir", text: "Stir the mixture with the glass rod.", ok: "Some copper sulfate dissolves." },
    { tool: "spatula", zone: "beaker", kind: "drop", text: "Gradually add more copper sulfate.", ok: "More added." },
    { tool: "rod", zone: "beaker", kind: "stir", text: "Stir to dissolve it.", ok: "It dissolves." },
    { tool: "spatula", zone: "beaker", kind: "drop", text: "Add more copper sulfate.", ok: "More added." },
    { tool: "rod", zone: "beaker", kind: "stir", text: "Stir again.", ok: "Still dissolving." },
    { tool: "spatula", zone: "beaker", kind: "drop", text: "Add a last portion of copper sulfate.", ok: "Added." },
    { tool: "rod", zone: "beaker", kind: "stir", text: "Stir. If some blue powder stays at the bottom, the solution is saturated.", ok: "Powder remains undissolved. The solution is saturated." },
  ],
  Scene: ({ n }) => {
    const a = n < 2 ? 0 : Math.min(0.8, 0.25 + 0.07 * (n - 2));
    const show = [1, 2, 3, 4, 6, 8, 10, 11].includes(n);
    return (
      <g>
        <Glass x={170} y={60} w={220} h={140} lv={0.6} fill="rgba(91,178,234,.25)" />
        <Glass x={225} y={95} w={110} h={105} lv={n >= 2 ? 0.55 : 0} fill={`rgba(40,110,230,${a})`} />
        {show && <Dots pts={[[250, 192], [270, 195], [290, 192], [310, 195], [280, 188]]} />}
        <Line d="M190 205L165 280M370 205L395 280M170 205H390" c="#94a3b8" w={4} />
        <rect x="250" y="255" width="60" height="30" rx="4" fill="#475569" />
        {n >= 4 && <><path d="M280 255q-15-18 0-36q15 18 0 36" fill="#f5b82e" /><Line d="M235 85q8-12 0-24M285 85q8-12 0-24M325 85q8-12 0-24" c="#f5b82e" w={2} /></>}
      </g>
    );
  },
};

/* ================= 3 · Filter hot solution, cool slowly, collect crystals ================= */
const L2 = {
  tools: [T("funnel", "🔻", "Conical funnel"), T("paper", "📄", "Filter paper"), T("rod", "🥢", "Glass rod"),
    T("hotsol", "🥃", "Hot solution"), T("watch", "🧫", "Watch glass"), T("wait", "⏳", "Leave undisturbed"),
    
    T("cold", "🚰", "Cold water"), T("spatula", "🥄", "Spatula")],
  zones: [["funnel", "Funnel on stand", 235, 70, 115, 75], ["recv", "Beaker", 250, 165, 85, 100], ["dish", "Watch glass", 430, 200, 110, 80]],
  steps: [
    { tool: "funnel", zone: "funnel", text: "Fix the conical funnel in the ring of the laboratory stand, above a clean beaker.", ok: "Funnel is in place." },
    { tool: "paper", zone: "funnel", text: "Fold the filter paper and fit it into the funnel.", ok: "Filter paper fitted." },
    { tool: "rod", zone: "funnel", kind: "drop", text: "Rest the glass rod against the funnel to guide the liquid.", ok: "Rod in position." },
    { tool: "hotsol", zone: "funnel", text: "Filter the hot solution to remove insoluble impurities.", ok: "Impurities stay on the paper. A clear blue filtrate collects." },
    { tool: "watch", zone: "recv", kind: "drop", text: "Collect the filtrate in a clean beaker and cover it with a watch glass.", ok: "Beaker covered." },
    { tool: "wait", zone: "recv", kind: "drop", text: "Let the solution cool slowly, without disturbing it.", ok: "Large, well-shaped blue crystals have formed.", zh: "Click the covered beaker." },
    { tool: "cold", zone: "recv", text: "Filter the crystals and rinse them with cold water.", ok: "Crystals rinsed." },
    { tool: "spatula", zone: "dish", kind: "drop", text: "Move the crystals to a watch glass to dry.", ok: "Pure blue crystals of copper sulfate." },
  ],
  Scene: ({ n }) => (
    <g>
      <Glass x={40} y={150} w={90} h={100} lv={n < 4 ? 0.7 : 0.03} fill="rgba(40,110,230,.55)" />
      <rect x="215" y="40" width="6" height="228" fill="#94a3b8" /><rect x="180" y="268" width="100" height="8" fill="#94a3b8" />
      {n >= 1 && <path className="t53-glass" d="M240 80H340L300 140H280Z" />}
      {n >= 2 && <Line d="M250 86L290 134L330 86" c="#f8fafc" w={2} dash="4 3" />}
      {n >= 4 && <Dots pts={[[275, 100], [295, 108], [310, 98]]} fill="#78716c" r={3} />}
      {n >= 3 && <Line d="M365 55L305 118" w={4} />}
      <Glass x={255} y={175} w={70} h={85} lv={n >= 4 && n < 7 ? 0.55 : 0} fill="rgba(40,110,230,.5)" />
      {n >= 4 && n < 7 && <path d="M280 140V175" stroke="#3b82f6" strokeWidth="3" />}
      {n >= 5 && n < 8 && <Line d="M250 175Q290 160 330 175" />}
      {n >= 6 && n < 8 && <Dots pts={[[272, 250], [288, 252], [304, 249], [316, 252]]} fill="#60a5fa" r={6} />}
      <path className="t53-glass" d="M440 255Q485 280 530 255" />
      {n >= 8 && <Dots pts={[[470, 258], [485, 262], [500, 258], [490, 250]]} fill="#60a5fa" r={7} />}
    </g>
  ),
};

/* ================= 4 · Distillation set-up ================= */
const L4 = {
  tools: [T("tripod", "⚗️", "Tripod and gauze"), T("burner", "🔥", "Burner"), T("dflask", "🫙", "Distillation flask"),
    T("mix", "🧪", "Acetone + water"), T("thermo", "🌡️", "Thermometer"), T("cond", "🛠️", "Water condenser"),
    T("hose", "🚰", "Water tube"), T("recv", "🍶", "Conical flask"), T("light", "🕯️", "Light the burner"),
    T("watch", "👀", "Observe"), T("funnel", "🔻", "Funnel", "A funnel is for filtering. It is not needed in a distillation set-up.")],
  zones: [["base", "Tripod and burner", 110, 205, 120, 90], ["flaskz", "Flask", 120, 105, 100, 100], ["neck", "Neck", 140, 20, 60, 80],
    ["cond", "Condenser", 230, 68, 200, 44], ["inlet", "Water inlet", 405, 112, 45, 55], ["outlet", "Water outlet", 245, 10, 50, 56], ["recv", "Receiver", 440, 125, 90, 135]],
  steps: [
    { tool: "tripod", zone: "base", text: "Place the tripod stand with a wire gauze on the bench.", ok: "Tripod ready." },
    { tool: "burner", zone: "base", text: "Put the burner under the tripod.", ok: "Burner in position." },
    { tool: "dflask", zone: "base", text: "Rest the distillation flask on the wire gauze.", ok: "Flask supported.", zh: "The flask sits on the gauze." },
    { tool: "mix", zone: "flaskz", text: "Pour the mixture of acetone and water into the flask.", ok: "Mixture is in the flask." },
    { tool: "thermo", zone: "neck", kind: "drop", text: "Fit the thermometer in the neck of the flask.", ok: "Thermometer bulb sits at the side arm." },
    { tool: "cond", zone: "cond", kind: "drop", text: "Attach the water condenser to the side arm.", ok: "Condenser attached." },
    { tool: "hose", zone: "inlet", text: "Connect the water inlet at the lower end of the condenser.", ok: "Cold water will enter at the bottom.", zh: "Cold water enters at the lower end." },
    { tool: "hose", zone: "outlet", text: "Connect the water outlet at the upper end.", ok: "Water leaves from the top, so the jacket stays full.", zh: "Water leaves at the upper end." },
    { tool: "recv", zone: "recv", kind: "drop", text: "Place a conical flask at the end of the condenser.", ok: "Receiver in place." },
    { tool: "light", zone: "base", kind: "drop", text: "Light the burner and heat the mixture slowly.", ok: "Heating. The thermometer starts to rise." },
    { tool: "watch", zone: "neck", kind: "drop", text: "Watch the thermometer. Acetone boils at 56 °C, water at 100 °C.", ok: "At 56 °C acetone vapour condenses and collects. Water stays in the flask." },
  ],
  Scene: ({ n }) => (
    <g>
      {n >= 1 && <Line d="M115 205H225M125 205L105 290M215 205L235 290" c="#94a3b8" w={4} />}
      {n >= 2 && <rect x="150" y="262" width="40" height="26" rx="4" fill="#475569" />}
      {n >= 10 && <path d="M170 262q-12-14 0-28q12 14 0 28" fill="#f5b82e" />}
      {n >= 3 && <><circle className="t53-glass" cx="170" cy="150" r="48" /><path className="t53-glass" d="M160 105V60M180 105V60" /><Line d="M178 90H230" /></>}
      {n >= 4 && <><clipPath id="fl"><circle cx="170" cy="150" r="46" /></clipPath><rect x="120" y={n >= 11 ? 170 : 150} width="100" height="60" clipPath="url(#fl)" fill="rgba(100,180,230,.5)" style={{ transition: "y .8s" }} /></>}
      {n >= 5 && <><rect x="166" y="40" width="8" height="100" rx="4" fill="#f8fafc" /><text x="188" y="48">{n >= 11 ? "56 °C" : n >= 10 ? "rising…" : ""}</text></>}
      {n >= 6 && <><rect className="t53-glass" x="230" y="68" width="220" height="44" rx="6" /><Line d="M230 90H480V135" /></>}
      {n >= 10 && <rect x="232" y="70" width="216" height="40" rx="5" fill="rgba(91,178,234,.3)" />}
      {n >= 7 && <Line d="M425 112V165" c="#5bb2ea" />}
      {n >= 8 && <Line d="M265 68V25" c="#5bb2ea" />}
      {n >= 9 && <path className="t53-glass" d="M470 135V160L440 255H520L490 160V135" />}
      {n >= 11 && <path d="M452 225H508L520 255H440Z" fill="rgba(191,227,248,.7)" />}
    </g>
  ),
};

/* ================= 5 · Fractional distillation tower ================= */
const FR = [
  ["Petroleum gas", "Liquefied in cylinders as LPG (cooking fuel)", "#fde68a", "46%"],
  ["Petrol", "Fuel for cars", "#fdba74", "56%"],
  ["Aviation fuel (kerosene)", "Fuel for aeroplanes", "#fca5a5", "66%"],
  ["Diesel", "Fuel for trucks and buses", "#d8b4fe", "76%"],
  ["Lubricating oil", "Lubricates machines", "#a5b4fc", "86%"],
  ["Bitumen", "Surfacing roads", "#cbd5e1", "100%"],
];
function Tower({ unlock }) {
  const [hot, setHot] = useState(false);
  const [got, setGot] = useState(0);
  const [fb, setFb] = useState(null);
  const pick = (i) => {
    if (i !== got) return setFb({ ok: false, msg: "Fractions with the lowest boiling points rise highest. Collect from the top, going down." });
    setFb({ ok: true, msg: `${FR[i][0]}: ${FR[i][1]}.` });
    setGot(got + 1);
    if (got + 1 === FR.length) unlock();
  };
  return (
    <div className="t53-section">
      <h2>Ready to go beyond: fractional distillation</h2>
      <p>Crude oil is a mixture of useful gases and liquids whose boiling points differ by less than 25 °C. Heat it in the furnace, then collect each fraction as it condenses.</p>
      <div className="t53-lab">
        <div className="t53-tower">
          {FR.map(([name, , c, w], i) => (
            <button key={name} className={"t53-lvl" + (got > i ? " is-on" : "")} style={{ "--w": w, "--c": c }} disabled={!hot} onClick={() => pick(i)}>
              {got > i ? "✔ " : ""}{name}
            </button>
          ))}
          <div className="t53-furnace">{hot ? "🔥 Furnace: crude oil is vaporising" : "Furnace: crude oil enters here"}</div>
        </div>
        <div className="t53-btns">
          <button className="t53-btn" disabled={hot} onClick={() => setHot(true)}>Heat crude oil</button>
          <button className="t53-btn ghost" onClick={() => { setHot(false); setGot(0); setFb(null); }}>Start over</button>
        </div>
        {fb && <div className={"t53-feedback " + (fb.ok ? "correct" : "try-again")}>{fb.msg}</div>}
      </div>
    </div>
  );
}

/* ================= 6 · Paper chromatography ================= */
const L6 = {
  tools: [T("scissors", "✂️", "Scissors"), T("pencil", "✏️", "Pencil"),
    T("ink", "🖊️", "Black sketch pen"), T("water", "💧", "Water"), T("hang", "🧷", "Hang the strip"), T("wait", "⏳", "Wait and watch")],
  zones: [["paper", "Chromatographic paper", 40, 60, 100, 200], ["jar", "Gas jar", 225, 40, 130, 230]],
  steps: [
    { tool: "scissors", zone: "paper", text: "Cut a 3 cm wide strip of chromatographic paper.", ok: "Strip cut." },
    { tool: "pencil", zone: "paper", kind: "drop", text: "Draw a straight line 2 cm from the bottom with a pencil.", ok: "Pencil line drawn." },
    { tool: "ink", zone: "paper", kind: "drop", text: "Mark a spot with the black sketch pen at the centre of the line.", ok: "Ink spot placed." },
    { tool: "water", zone: "jar", text: "Pour enough water into the gas jar to make a thin layer at the bottom.", ok: "Thin layer of water." },
    { tool: "hang", zone: "jar", kind: "drop", text: "Hang the strip so its lower end dips in the water, with the spot above the water level.", ok: "The spot is above the water." },
    { tool: "wait", zone: "jar", kind: "drop", text: "Wait and watch the water rise through the paper.", ok: "The ink separates into different coloured spots. Black ink is a mixture of dyes." },
  ],
  Scene: ({ n }) => {
    const inJar = n >= 5;
    const x = inJar ? 270 : 60, top = inJar ? 40 : 70, w = n >= 1 ? 50 : 90, h = inJar ? 190 : 180;
    const ly = top + h - 30;
    return (
      <g>
        <Glass x={230} y={40} w={120} h={220} lv={n >= 4 ? 0.18 : 0} />
        <rect x={x} y={top} width={w} height={h} rx="2" fill="#f8fafc" style={{ transition: "all .5s" }} />
        {n >= 6 && <rect x={x} y={top + 40} width={w} height={h - 40} fill="rgba(91,178,234,.3)" />}
        {n >= 2 && <Line d={`M${x} ${ly}H${x + w}`} c="#64748b" w={2} />}
        {n >= 3 && n < 6 && <circle cx={x + w / 2} cy={ly} r="6" fill="#111827" />}
        {n >= 6 && <Dots pts={[[x + w / 2, ly - 20], [x + w / 2, ly - 55], [x + w / 2, ly - 90]]} fill="#3b82f6" r={7} />}
        {n >= 6 && <circle cx={x + w / 2} cy={ly - 55} r="7" fill="#ec4899" /> }
        {n >= 6 && <circle cx={x + w / 2} cy={ly - 90} r="7" fill="#eab308" />}
      </g>
    );
  },
};

/* ================= 7 · Pause and ponder ================= */
const QS = [
  { q: "(i) Salt can be separated from a salt solution by evaporation or distillation.", o: ["True", "False"], a: 0, why: "True. Evaporation or distillation leaves the dissolved salt behind." },
  { q: "(ii) Distillation can separate two liquids even when they have the same boiling point.", o: ["True", "False"], a: 1, why: "False. The liquids must differ in boiling point by at least 25 °C." },
  { q: "(iii) In paper chromatography the solvent level should be above the sample spot at the start.", o: ["True", "False"], a: 1, why: "False. It must be below the spot, or the ink dissolves into the solvent." },
  { q: "(iv) Evaporation and crystallization are the same process.", o: ["True", "False"], a: 1, why: "False. Evaporation removes the solvent. Crystallization uses cooling a saturated solution to form pure crystals." },
  { q: "If the rate of evaporation of a salt solution is increased, the crystals will be…", o: ["Larger", "Smaller", "The same size"], a: 1, why: "Smaller. Fast evaporation gives particles little time to join into large, well-formed crystals." },
];
function Quiz({ unlock }) {
  const [ans, setAns] = useState({});
  const [bad, setBad] = useState({});
  const pick = (qi, oi) => {
    if (ans[qi] !== undefined) return;
    if (oi === QS[qi].a) {
      const next = { ...ans, [qi]: oi };
      setAns(next);
      if (Object.keys(next).length === QS.length) unlock();
    } else setBad({ ...bad, [qi]: oi });
  };
  return (
    <div className="t53-section">
      <h2>Pause and Ponder</h2>
      <p>State whether each statement is True or False. Try again if you get it wrong.</p>
      <div className="t53-qlist">
        {QS.map((q, qi) => (
          <div key={qi} className="t53-q">
            <div className="t53-qh"><span className="t53-qn">{qi + 1}</span><span>{q.q}</span></div>
            <div className="t53-opts">
              {q.o.map((o, oi) => (
                <button key={o} disabled={ans[qi] !== undefined}
                  className={"t53-opt" + (ans[qi] === oi ? " ok" : bad[qi] === oi ? " bad" : "")} onClick={() => pick(qi, oi)}>{o}</button>
              ))}
            </div>
            {ans[qi] !== undefined && <p className="t53-why">{q.why}</p>}
          </div>
        ))}
      </div>
      {Object.keys(ans).length === QS.length && <div className="t53-callout good"><b>All done</b>You separated crystals, liquids and inks like a chemist.</div>}
    </div>
  );
}

/* ================= page ================= */
const LabIntro = (p) => <p>{p}</p>;
const SLIDES = [
  { tag: "5.3.1", title: "Crystallization", sub: "Cool a saturated solution and watch crystals appear.", node: (u) => <Concept unlock={u} /> },
  { tag: "Activity 5.3 · A", title: "Prepare a saturated solution", sub: "Dissolve copper sulfate in a heated water bath.",
    node: (u) => <div className="t53-section">{LabIntro("Safety: copper sulfate is toxic. Do not touch it with your hands. Work under adult supervision.")}<Bench {...L1} unlock={u} /></div> },
  { tag: "Activity 5.3 · B", title: "Filter, cool and collect crystals", sub: "Remove impurities, then grow crystals slowly.",
    node: (u) => <div className="t53-section">{LabIntro("Pick the right tool from the shelf, then click the place on the bench where it is used.")}<Bench {...L2} unlock={u} /></div> },
  { tag: "5.3.2", title: "Distillation", sub: "Build the set-up and separate acetone from water.",
    node: (u) => <div className="t53-section">{LabIntro("Two miscible liquids that differ in boiling point by at least 25 °C can be separated by distillation.")}<Bench {...L4} unlock={u} /></div> },
  { tag: "Beyond", title: "Fractional distillation", sub: "Collect the fractions of crude oil.", node: (u) => <Tower unlock={u} /> },
  { tag: "5.3.3", title: "Paper chromatography", sub: "Separate the dyes in black ink.",
    node: (u) => <div className="t53-section">{LabIntro("Different components travel at different speeds with the solvent, so they separate on the paper.")}<Bench {...L6} unlock={u} /></div> },
  { tag: "Check", title: "Pause and Ponder", sub: "Test what you learned.", node: (u) => <Quiz unlock={u} /> },
];

export default function Mixture53() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [ok, setOk] = useState({});
  const reach = SLIDES.findIndex((_, k) => !ok[k]);
  const max = reach === -1 ? SLIDES.length - 1 : reach;
  const go = (k) => { if (k < 0 || k > max) return; setDir(k > i ? 1 : -1); setI(k); };
  const s = SLIDES[i];
  return (
    <div className="t53-page">
      <div className="t53-hero">
        <span className="t53-tag">{s.tag}</span>
        <h1>5.3 Methods of Separation of Homogeneous Mixtures</h1>
        <p>{s.title}: {s.sub}</p>
      </div>
      <div className="t53-bars">
        {SLIDES.map((x, k) => (
          <button key={k} className={"t53-bar" + (k === i ? " now" : "")} onClick={() => go(k)} aria-label={x.title} />
        ))}
      </div>
      <div key={i} className="t53-slide" style={{ "--dir": dir }}>
        {s.node(() => setOk((o) => ({ ...o, [i]: true })))}
      </div>
      <div className="t53-footer">
        <button className="t53-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
        <span className="t53-hint"><span className="t53-hint-n">{i + 1}</span> / {SLIDES.length}</span>
        <button className="t53-btn" disabled={i === SLIDES.length - 1 || !ok[i]} onClick={() => go(i + 1)}>Next</button>
      </div>
    </div>
  );
}