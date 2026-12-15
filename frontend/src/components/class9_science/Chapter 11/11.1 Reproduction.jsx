import { useState } from "react";
import "./11.1 Reproduction.css";

/* ================= helpers ================= */
function svgPoint(e) {
  const svg = e.currentTarget.ownerSVGElement || e.currentTarget;
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
}

function Chips({ items, value, onPick }) {
  return (
    <div className="t111-btns">
      {items.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={value === id}
          className={`t111-chip${value === id ? " is-on" : ""}`} onClick={() => onPick(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function Flip({ q, a }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className={`t111-flip${on ? " is-flip" : ""}`} onClick={() => setOn(!on)}>
      <span className="t111-flip-in">
        <span className="t111-face front" aria-hidden={on}><small>Think it over</small><b>{q}</b><em>Think first, then tap</em></span>
        <span className="t111-face back" aria-hidden={!on}>{a}</span>
      </span>
    </button>
  );
}

/* ================= SLIDE 1 : Life continues ================= */
const MangoSeed = (
  <svg viewBox="0 0 64 64" width="1.2em" height="1.2em" aria-hidden="true">
    <path d="M30 52q-2 6-8 9M30 52q3 5 2 10" fill="none" stroke="#c9a66b" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 40C6 28 20 19 37 20s23 10 19 20-17 15-30 13S9 48 8 40Z" fill="#d9b67a" stroke="#8a6134" strokeWidth="1.5" />
    <path d="M13 40q18-14 39-9M13 45q19-10 40-6M20 50q14-4 28-3M16 33q10-8 24-9" fill="none" stroke="#a87c46" strokeLinecap="round" />
    <path d="M36 22q-3-9 3-15" fill="none" stroke="#4c8c3f" strokeWidth="3" strokeLinecap="round" />
    <path d="M39 8q-11-8-17 1 9 6 17-1ZM39 8q7-10 18-5-5 11-18 5Z" fill="#5cb85c" />
  </svg>
);
const STAGES = [
  ["Born", MangoSeed, "A mango seed sprouts. A new life begins."],
  ["Grows", "🌱", "The seedling makes food and becomes bigger."],
  ["Matures", "🌳", "The tree is now ready to reproduce."],
  ["Reproduces", "🥭", "It forms fruits with seeds. Each seed can become a new mango plant."],
  ["Dies", "🍂", "The old tree dies, but its seeds carry life forward."],
];
const A = { petal: "#f5b82e", shape: "round", centre: "#7c4a12" };
const B = { petal: "#60a5fa", shape: "pointed", centre: "#ffffff" };
const KIDS = [
  { petal: A.petal, shape: B.shape, centre: A.centre, note: "Colour and centre from A, petal shape from B." },
  { petal: B.petal, shape: A.shape, centre: B.centre, note: "Colour and centre from B, petal shape from A." },
  { petal: A.petal, shape: A.shape, centre: B.centre, note: "Colour and petal shape from A, centre from B." },
];

function Flower({ x, y, petal, shape, centre }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0V46" className="t111-stem" />
      <path d="M0 34q-22-2-24-16 20-2 24 16ZM0 30q22-2 24-16-20-2-24 16Z" fill="#4caf50" />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <g key={r} transform={`rotate(${r})`}>
          {shape === "round"
            ? <circle cy="-16" r="10" fill={petal} stroke="#111827" />
            : <path d="M0-4Q-11-17 0-31Q11-17 0-4Z" fill={petal} stroke="#111827" />}
        </g>
      ))}
      <circle r="8" fill={centre} stroke="#111827" />
    </g>
  );
}

function Family({ mode }) {
  const [pick, setPick] = useState(null);
  const sexual = mode === "s";
  const kids = sexual ? KIDS : [A, A, A];
  const note = pick === null ? "Tap a young plant to see where its features came from."
    : sexual ? KIDS[pick].note : "Same colour, shape and centre as the parent. It is a copy.";

  return (
    <>
      <svg className="t111-svg" viewBox="0 0 360 230" aria-label="Parent flowers and their young plants">
        {(sexual ? [[100, A, "Parent A"], [260, B, "Parent B"]] : [[180, A, "Parent"]]).map(([x, f, label]) => (
          <g key={label}>
            <Flower x={x} y={46} {...f} />
            <text x={x + (sexual ? (x < 180 ? -58 : 58) : 58)} y="50">{label}</text>
          </g>
        ))}
        {[70, 180, 290].map((x, i) => (
          <g key={x}>
            <path d={sexual ? `M100 96L${x} 130L260 96` : `M180 96L${x} 130`} pathLength="1" className="t111-link t111-draw" />
            <g className="t111-grow" style={{ animationDelay: `${0.6 + i * 0.3}s`, cursor: "pointer" }}
              role="button" tabIndex={0} aria-label={`Young plant ${i + 1}`} onClick={() => setPick(i)}
              onKeyDown={(e) => e.key === "Enter" && setPick(i)}>
              <rect x={x - 36} y="132" width="72" height="92" rx="10"
                fill="transparent" stroke={pick === i ? "#059669" : "none"} strokeWidth="3" />
              <Flower x={x} y={166} {...kids[i]} />
            </g>
          </g>
        ))}
      </svg>
      <div className="t111-feedback correct" aria-live="polite">{note}</div>
    </>
  );
}
function SlideLife() {
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState("a");
  const [run, setRun] = useState(0);

  return (
    <>
      <div className="t111-section">
        <h2>Why does life not stop?</h2>
        <p><b>Reproduction</b> is the biological process by which living beings produce new individuals of their own kind.
          Every organism has a definite <b>life span</b>, but reproduction keeps its kind alive on Earth. Cows have calves, dogs have puppies, cats have kittens and humans have children.</p>

        <div className="t111-lab">
          <b>Walk the life cycle of a mango tree</b>
          <div className="t111-cycle">
            {STAGES.map(([name, icon], i) => (
              <button key={name} type="button" className={`t111-node n${i}${stage === i ? " is-on" : ""}`} onClick={() => setStage(i)}>
                <span>{icon}</span>{name}
              </button>
            ))}
            <div key={stage} className="t111-cycle-mid">{STAGES[stage][1]}</div>
          </div>
          <div className="t111-feedback correct" aria-live="polite">{STAGES[stage][2]}</div>
          <button type="button" className="t111-btn" onClick={() => setStage((stage + 1) % STAGES.length)}>Next stage ↻</button>
        </div>

        <h3>Two ways to reproduce</h3>
        <Chips items={[["a", "Asexual (1 parent)"], ["s", "Sexual (2 parents)"]]} value={mode}
          onPick={(m) => { setMode(m); setRun(run + 1); }} />
        <Family key={mode} mode={mode} />
        <div className="t111-callout">
          {mode === "a"
            ? "A single parent gives offspring that are almost exact copies of it."
            : "Offspring get a mix of characteristics from two parents, so they differ a little from them and from each other."}
        </div>
        <p>Over many generations these small differences add up. They help living beings <b>adapt</b> to changing environments and can sometimes give rise to <b>new species</b>.</p>

        <div className="t111-ponder">
          <Flip q="When would a farmer choose asexual, and when sexual reproduction, for crops?"
            a="Asexual: to get many copies of a good variety quickly. Sexual (seeds): to mix traits and create new or hardier varieties." />
          <Flip q="Why do complex animals and flowering plants use sexual reproduction, while yeast and hydra mostly reproduce asexually?"
            a="Sexual reproduction creates variation that helps in changing surroundings. Simple organisms gain from multiplying fast with just one parent." />
        </div>
      </div>
    </>
  );
}

/* ================= SLIDE 2 : Vegetative propagation + cutting ================= */
const PARTS = [
  ["potato", "🥔 Potato", "Underground stem. Buds called 'eyes' sprout into new plants."],
  ["ginger", "🫚 Ginger", "Fleshy underground stem that sends up new shoots."],
  ["money", "🪴 Money plant", "A stem cutting with a node grows roots and becomes a new plant."],
  ["cane", "🎋 Sugarcane", "Pieces of stem with nodes are planted to raise a new crop."],
  ["bryo", "🍃 Bryophyllum", "Tiny plantlets grow along the edge of the leaf."],
];

function Leaf({ x, y, a, s = 1, delay, fill = "#4fae4a" }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <g className="t111-unfurl" style={{ animationDelay: `${delay}s` }}>
        <path d="M0 0C6-11 20-12 30 0C20 12 6 11 0 0Z" fill={fill} stroke="#2e7d32" />
        <path d="M0 0H25" stroke="#2e7d32" fill="none" />
      </g>
    </g>
  );
}

function Shoot({ x, y, h = 40, bend = 8, delay = 0 }) {
  const tx = x + bend / 2, ty = y - h;
  return (
    <g>
      <path d={`M${x} ${y}q${-bend} ${-h / 2} ${bend / 2} ${-h}`} pathLength="1"
        className="t111-stem t111-draw" style={{ animationDelay: `${delay}s`, animationDuration: "1.4s" }} />
      <Leaf x={tx} y={ty} a={-150} s={0.7} delay={delay + 1.2} />
      <Leaf x={tx} y={ty} a={-35} s={0.7} delay={delay + 1.4} />
      <Leaf x={tx} y={ty} a={-92} s={0.45} delay={delay + 1.7} fill="#8ed16b" />
    </g>
  );
}

function Roots({ x, y, delay = 0, color = "#b08d57" }) {
  return (
    <path d={`M${x} ${y}q-3 12-14 22M${x} ${y}q2 14-1 28M${x} ${y}q5 10 15 20M${x - 8} ${y + 13}l-9 3M${x + 8} ${y + 11}l10 2`}
      pathLength="1" className="t111-root t111-draw"
      style={{ stroke: color, strokeWidth: 2, animationDelay: `${delay}s`, animationDuration: "1.6s" }} />
  );
}

function PartPicture({ id }) {
  return (
    <svg key={id} className="t111-svg" viewBox="0 0 360 190" role="img" aria-label={`${id} growing new plants`}>
      <defs>
        <radialGradient id="t111-potato" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#e6c28a" /><stop offset="1" stopColor="#a8753d" />
        </radialGradient>
        <radialGradient id="t111-ginger" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#efd9a7" /><stop offset="1" stopColor="#bd9558" />
        </radialGradient>
      </defs>

      {id === "potato" && <>
        <path d="M100 135C95 100 135 88 175 92C215 80 268 100 262 133C260 165 215 174 178 167C135 176 104 162 100 135Z" fill="url(#t111-potato)" stroke="#8a5a2b" strokeWidth="2" />
        {[[135, 108], [190, 100], [236, 112], [160, 145], [222, 148]].map(([x, y]) => (
          <path key={x} d={`M${x - 6} ${y}q6 5 12 0`} fill="none" stroke="#6d4520" strokeWidth="2.5" strokeLinecap="round" />
        ))}
        <Shoot x={135} y={106} h={46} bend={-12} delay={0.2} />
        <Shoot x={190} y={98} h={60} bend={6} delay={0.7} />
        <Shoot x={236} y={110} h={42} bend={14} delay={1.2} />
      </>}

      {id === "ginger" && <>
        <path d="M95 140C88 122 108 112 126 120C124 96 152 92 160 114C176 104 196 108 200 118C202 92 232 90 236 116C256 104 278 118 266 136C280 154 252 170 234 156C222 176 188 170 184 154C166 172 136 168 134 152C118 166 98 158 95 140Z" fill="url(#t111-ginger)" stroke="#8f6c38" strokeWidth="2" />
        <path d="M128 122q8 12 4 28M178 112q-6 20 4 42M232 118q-10 16-2 36" fill="none" stroke="#a98248" strokeWidth="1.5" />
        <Roots x={115} y={155} delay={0.2} />
        <Roots x={235} y={158} delay={0.5} />
        <Shoot x={143} y={104} h={52} bend={-8} delay={0.6} />
        <Shoot x={218} y={102} h={66} bend={8} delay={1.1} />
      </>}

      {id === "money" && <>
        <path d="M140 100V168q0 12 12 12h56q12 0 12-12V100" fill="#bfe3f5" fillOpacity="0.45" stroke="#6b93a8" strokeWidth="2.5" />
        <path d="M180 148C178 110 186 80 172 40" pathLength="1" className="t111-stem t111-draw" style={{ animationDuration: "1.6s" }} />
        <circle cx="180" cy="128" r="5" fill="#6b8e23" />
        <Roots x={180} y={132} delay={1.2} color="#8d7a55" />
        {[[181, 100, -20, 1.2, 0.8], [179, 78, -160, 1.3, 1.2], [180, 58, -30, 1, 1.6], [172, 42, -120, 0.8, 2]].map(([x, y, a, s, d]) => (
          <Leaf key={y} x={x} y={y} a={a} s={s} delay={d} fill="#6fbf3f" />
        ))}
      </>}

      {id === "cane" && <>
        <rect x="20" y="132" width="320" height="50" rx="8" fill="#7a5134" />
        <rect x="65" y="112" width="230" height="28" rx="7" fill="#a9b94a" stroke="#5f7324" strokeWidth="2" />
        <path d="M70 119H290" stroke="#d3dc8a" strokeWidth="3" />
        {[110, 180, 250].map((x, i) => (
          <g key={x}>
            <rect x={x - 4} y="110" width="8" height="32" rx="3" fill="#6f7f2a" />
            <circle cx={x} cy="113" r="4" fill="#d8c66a" />
            <Roots x={x} y={142} delay={0.2 + i * 0.3} color="#e8d3a2" />
            <Shoot x={x} y={112} h={44 + i * 10} bend={i * 8 - 8} delay={0.7 + i * 0.4} />
          </g>
        ))}
      </>}

      {id === "bryo" && <>
        <path d="M40 112q30 2 52 0" className="t111-stem" />
        <path d="M90 112q6-22 25-26q8-20 32-18q14-18 40-10q22-12 42 4q26-4 36 16q28 4 55 34q-27 30-55 34q-10 20-36 16q-20 16-42 4q-26 8-40-10q-24 2-32-18q-19-4-25-26Z" fill="#57ad52" stroke="#2e7d32" strokeWidth="2.5" />
        <path d="M92 112H305M140 112l22-30M140 112l22 30M195 112l24-36M195 112l24 36M250 112l18-24M250 112l18 24" fill="none" stroke="#2e7d32" strokeWidth="1.5" />
        {[[147, 68], [229, 62], [147, 156], [229, 162], [265, 78]].map(([x, y], i) => (
          <g key={`${x}-${y}`}>
            <Roots x={x} y={y} delay={0.3 + i * 0.4} color="#c49a62" />
            <Shoot x={x} y={y} h={18} bend={4} delay={0.6 + i * 0.4} />
          </g>
        ))}
      </>}
    </svg>
  );
}

const CUT_STEPS = [
  ["Take a cutting in the morning", "Cut a healthy shoot from the parent plant."],
  ["Remove lower leaves", "Take off the leaves from the lower half."],
  ["Plant it at a slant", "Choose the angle below."],
  ["Water regularly", "Keep the soil moist and watch for changes."],
  ["New plant!", "Roots and new leaves appear. It is identical to its one parent."],
];

const ANGLE_WHY = {
  90: "Not the best. Standing straight, the lower end goes deep, where the soil has less air. It may rot.",
  50: "Right! A 45–60° slant keeps more of the stem, with its nodes, in the moist and airy upper soil. So more roots can grow, while the top leaves stay clear of the ground.",
  10: "Not the best. Almost flat, the leaves touch wet soil and can rot, and the shoot cannot stand up well.",
};

function CuttingLab() {
  const [step, setStep] = useState(0);
  const [angle, setAngle] = useState(null);
  const planted = step >= 2 && angle !== null;
  const deg = planted ? angle : 90;
  const rad = (deg * Math.PI) / 180;
  const baseY = planted ? 135 + 55 * Math.sin(rad) : 122;
  const at = (d) => [150 + d * Math.cos(rad), baseY - d * Math.sin(rad)];
  const cx = 150 + 55 * Math.cos(rad);
  const blocked = step === 2 && angle !== 50;

  return (
    <div className="t111-lab">
      <b>Activity 11.1 · Be the gardener</b>
      <svg className="t111-svg" viewBox="0 -10 360 230" role="img" aria-label="Planting a stem cutting">
        <rect x="30" y="135" width="300" height="80" rx="10" fill="#7a5134" />

        <g className="t111-tilt" style={{ transform: `translate(150px, ${baseY}px) rotate(${90 - deg}deg)` }}>
          <path d="M-5 0L-4-110H4L5-6Z" fill="#6f9e45" stroke="#476b27" strokeWidth="1.5" />
          <path d="M-1-4V-106" stroke="#a5c978" strokeWidth="2" />
          {[15, 38, 75, 102].map((d, i) => (
            <g key={d}>
              <rect x="-7" y={-d - 3} width="14" height="6" rx="3" fill="#8a7a3a" />
              <g className={`t111-leaf${i < 2 && step >= 1 ? " gone" : ""}`}>
                <path d={`M0 ${-d}l${i % 2 ? 11 : -11}-6`} stroke="#476b27" strokeWidth="2.5" />
                <Leaf x={i % 2 ? 11 : -11} y={-d - 6} a={i % 2 ? -22 : -158} s={1.2} delay={0} />
              </g>
            </g>
          ))}
          {step === 4 && <>
            <Leaf x={0} y={-110} a={-115} s={0.9} delay={1.4} fill="#9be079" />
            <Leaf x={0} y={-110} a={-60} s={0.9} delay={1.8} fill="#9be079" />
          </>}
        </g>

        {/* soil drawn again, see-through, so the buried part looks inside the soil */}
        <rect x="30" y="135" width="300" height="80" rx="10" fill="#7a5134" opacity="0.35" />
        {Array.from({ length: 36 }, (_, i) => (
          <circle key={i} cx={40 + ((i * 53) % 280)} cy={142 + ((i * 29) % 66)} r={1.5 + (i % 3)} fill={i % 4 ? "#4e3220" : "#b98d5f"} />
        ))}

        {step === 4 && [0, 15, 38].map((d, i) => (
          <Roots key={d} x={at(d)[0]} y={at(d)[1]} delay={i * 0.4} color="#f1e1b4" />
        ))}

        {planted && step < 4 && <>
          <path d={`M${cx + 26} 135A26 26 0 0 0 ${cx + 26 * Math.cos(rad)} ${135 - 26 * Math.sin(rad)}`}
            fill="none" stroke="#dc2626" strokeWidth="2.5" />
          <text x={cx + 46} y="124">{deg}°</text>
        </>}

        {step === 3 && <g>
          <path d="M270 36h44v36h-44zM314 44q22 6 0 22M270 62L232 46" fill="#94a3b8" stroke="#475569" strokeWidth="3" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={230 - i * 7} cy={50 + (i % 2) * 8} r="3.5" className="t111-drop" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </g>}
      </svg>

      <div className="t111-feedback correct" aria-live="polite">Step {step + 1}/5 · {CUT_STEPS[step][0]}: {CUT_STEPS[step][1]}</div>
      {step === 2 && (
        <>
          <Chips items={[[90, "90° upright"], [50, "45–60° slant"], [10, "Almost flat"]]} value={angle} onPick={setAngle} />
          {angle !== null && <div className={`t111-feedback ${angle === 50 ? "correct" : "try-again"}`}>{ANGLE_WHY[angle]}</div>}
        </>
      )}
      <div className="t111-btns">
        <button type="button" className="t111-btn" disabled={blocked || step === 4} onClick={() => setStep(step + 1)}>Do this step ➜</button>
        <button type="button" className="t111-btn ghost" onClick={() => { setStep(0); setAngle(null); }}>Start again</button>
      </div>
    </div>
  );
}
function SlidePlants() {
  const [part, setPart] = useState("potato");
  return (
    <div className="t111-section">
      <h2>11.1 Asexual reproduction</h2>
      <p>Asexual reproduction is seen in unicellular organisms (bacteria, amoeba, yeast), in simple multicellular organisms (hydra, sponge) and in many plants. It needs only <b>one parent</b>, so the offspring are <b>genetically identical</b>.</p>
      <h3>Vegetative propagation</h3>
      <p>New plants arise from the <b>vegetative parts</b> (growing parts such as stem, root or leaf), without seeds. Tap a plant and watch it sprout.</p>
      <Chips items={PARTS.map(([id, label]) => [id, label])} value={part} onPick={setPart} />
      <PartPicture id={part} />
      <div className="t111-callout good">{PARTS.find((p) => p[0] === part)[2]}</div>
      <h3>11.1.1 How does it help in agriculture?</h3>
      <p>Scientists and horticulturists use this natural process as <b>cutting, grafting, layering and tissue culture</b>. Farmers can grow crops with the qualities they want, on a large scale.</p>
      <CuttingLab />
      <div className="t111-callout">
        <b>Ask a gardener</b>
        Are overgrown branches cut at the end of the growing season? (It differs from plant to plant.) How long is each cutting? Count its <b>nodes</b> (where leaves arise) and <b>internodes</b> (gaps between nodes). Record it in your notebook.
      </div>
    </div>
  );
}

/* ================= SLIDE 3 : Grafting, layering, tissue culture ================= */
function Rose({ x, y, delay }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="t111-unfurl" style={{ animationDelay: `${delay}s` }}>
        {[0, 72, 144, 216, 288].map((r) => <circle key={r} cy="-8" r="8" transform={`rotate(${r})`} fill="#f472b6" stroke="#be185d" />)}
        <circle r="7" fill="#ec4899" stroke="#be185d" />
        <path d="M-3 0q3-6 6 0q-3 4-5 1" fill="none" stroke="#9d174d" />
      </g>
    </g>
  );
}

function Grafting() {
  const home = { x: 280, y: 130 };
  const slit = { x: 100, y: 92 };
  const [pos, setPos] = useState(home);
  const [drag, setDrag] = useState(false);
  const [step, setStep] = useState(0); // 0 make slit, 1 insert, 2 wrap, 3 trim, 4 grown

  const drop = () => {
    if (!drag) return;
    setDrag(false);
    if (Math.hypot(pos.x - slit.x, pos.y - slit.y) < 35) { setPos(slit); setStep(2); }
    else setPos(home);
  };
  const info = [
    "Plant A is a healthy rooted plant, say a wild rose. Make a small slit on its twig.",
    "Drag the stem of Plant B (a yellow or pink rose) into the slit.",
    "Now protect the joint with cotton cloth or film, so pests cannot enter until it heals.",
    "Cut off the other branches of Plant A and water regularly.",
    "Plant B's flowers now grow on Plant A's strong roots!",
  ];

  return (
    <div className="t111-lab">
      <b>Grafting · join two plants</b>
      <svg className="t111-svg t111-touch" viewBox="0 -12 360 242" role="img" aria-label="Grafting two rose plants"
        onPointerMove={(e) => { if (drag) { const p = svgPoint(e); setPos({ x: p.x, y: p.y }); } }}
        onPointerUp={drop} onPointerCancel={drop} onPointerLeave={drop}>
        <path d="M58 182H142L132 224H68Z" fill="#c2673f" stroke="#8a3f22" strokeWidth="2" />
        <rect x="52" y="174" width="96" height="12" rx="3" fill="#d9794c" stroke="#8a3f22" strokeWidth="2" />
        <path d="M58 175q42-12 84 0Z" fill="#5a3b25" />
        <path d="M94 174L96 92H104L106 174Z" fill="#7a5a35" stroke="#553d22" />

        <g className={`t111-leaf${step >= 3 ? " fall" : ""}`}>
          <path d="M99 146Q76 138 58 114M101 128Q124 122 142 98" fill="none" stroke="#7a5a35" strokeWidth="4" />
          <Leaf x={58} y={114} a={-150} delay={0} /><Leaf x={58} y={114} a={-80} delay={0} />
          <Leaf x={142} y={98} a={-30} delay={0} /><Leaf x={142} y={98} a={-105} delay={0} />
          <Leaf x={76} y={134} a={160} s={0.8} delay={0} /><Leaf x={124} y={119} a={20} s={0.8} delay={0} />
        </g>
        {step >= 1 && <path d="M93 82L100 100L107 82" className="t111-slit" />}
        <text x="40" y="24">Plant A</text>
        {step === 1 && <circle cx={slit.x} cy={slit.y} r="24" className="t111-target" />}

        <g transform={`translate(${pos.x} ${pos.y})`} className={step === 1 ? "t111-grab" : undefined}
          onPointerDown={(e) => { if (step === 1) { e.preventDefault(); setDrag(true); } }}>
          <rect x="-32" y="-64" width="64" height="76" fill="transparent" />
          <path d="M-4-2L-3-44H3L4-2L0 10Z" fill="#6f9e45" stroke="#476b27" />
          <Leaf x={-2} y={-20} a={-165} s={0.9} delay={0} /><Leaf x={2} y={-32} a={-20} s={0.9} delay={0} />
          <Leaf x={0} y={-44} a={-100} s={0.7} delay={0} />
          {step === 4 && <>
            <path d="M0-42q-20-8-30-26M0-42q4-20 2-42M0-36q22-6 34-22" pathLength="1" className="t111-stem t111-draw" style={{ strokeWidth: 3 }} />
            <Leaf x={-18} y={-54} a={-170} s={0.8} delay={0.7} /><Leaf x={22} y={-48} a={10} s={0.8} delay={0.9} />
            <Rose x={-30} y={-70} delay={1} /><Rose x={2} y={-86} delay={1.4} /><Rose x={35} y={-60} delay={1.8} />
          </>}
        </g>

        {step >= 3 && <g className="t111-unfurl">
          {[80, 87, 94].map((y) => <rect key={y} x="89" y={y} width="22" height="7" rx="3" fill="#fde68a" stroke="#b45309" />)}
        </g>}
        {step === 0 && <text x="280" y="164">Plant B stem</text>}
      </svg>
      <div className="t111-feedback correct" aria-live="polite">{info[step]}</div>
      <div className="t111-btns">
        {step === 0 && <button type="button" className="t111-btn" onClick={() => setStep(1)}>✂ Make the slit</button>}
        {step === 1 && <button type="button" className="t111-btn ghost" onClick={() => { setPos(slit); setStep(2); }}>Insert for me</button>}
        {step === 2 && <button type="button" className="t111-btn" onClick={() => setStep(3)}>🩹 Wrap the joint</button>}
        {step === 3 && <button type="button" className="t111-btn" onClick={() => setStep(4)}>💧 Trim A and water</button>}
        {step > 0 && <button type="button" className="t111-btn ghost" onClick={() => { setStep(0); setPos(home); }}>Start again</button>}
      </div>
    </div>
  );
}

function Layering() {
  const [day, setDay] = useState(0);
  const [cut, setCut] = useState(false);
  return (
    <div className="t111-lab">
      <b>Layering · roots before separation</b>
      <svg className="t111-svg" viewBox="0 0 360 210" role="img" aria-label="Layering a lemon twig">
        <rect x="10" y="140" width="340" height="65" rx="10" fill="#7a5134" />
        <path d="M68 140Q76 100 72 62H86Q84 100 94 140Z" fill="#7a5a35" />
        {!cut && <path d="M82 88C120 66 140 110 165 142" fill="none" stroke="#7a5a35" strokeWidth="5" />}
        {cut && <path d="M82 88q22-13 40-6" fill="none" stroke="#7a5a35" strokeWidth="5" />}
        {Array.from({ length: 28 }, (_, i) => (
          <Leaf key={i} x={78 + ((i * 37) % 70) - 35} y={52 + ((i * 23) % 52) - 26} a={(i * 67) % 360} delay={0} fill={i % 3 ? "#3f9e4d" : "#5cb85c"} />
        ))}
        {[[55, 60], [100, 45], [88, 78]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="9" ry="7" fill="#fde047" stroke="#ca8a04" />)}

        <path d="M165 142C192 185 232 185 250 140C262 112 262 98 266 76" fill="none" stroke="#6f7f35" strokeWidth="5" strokeLinecap="round" />
        <rect x="10" y="140" width="340" height="65" rx="10" fill="#7a5134" opacity="0.35" />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={20 + ((i * 53) % 320)} cy={150 + ((i * 29) % 48)} r={1.5 + (i % 3)} fill="#4e3220" />)}

        <Leaf x={258} y={112} a={-160} delay={0} /><Leaf x={263} y={94} a={-20} delay={0} /><Leaf x={266} y={76} a={-110} delay={0} />
        {day >= 5 && <><Leaf x={255} y={126} a={-15} delay={0.2} fill="#9be079" /><Leaf x={266} y={78} a={-45} delay={0.5} fill="#9be079" /></>}
        {day >= 10 && <>
          <Roots x={192} y={168} delay={0} color="#f1e1b4" />
          <Roots x={210} y={174} delay={0.4} color="#f1e1b4" />
          <Roots x={228} y={169} delay={0.8} color="#f1e1b4" />
        </>}
        {day > 0 && day < 10 && [225, 245, 265, 285].map((x, i) => (
          <circle key={x} cx={x} cy="25" r="3.5" className="t111-drop" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
        {cut && <text x="145" y="108" className="t111-big">✂️</text>}
        {cut && <text x="262" y="40">New plant</text>}
      </svg>
      <div className="t111-feedback correct" aria-live="polite">
        {cut ? "The rooted twig is now a new, independent plant."
          : day === 0 ? "Bend a thin, flexible lemon twig and bury its middle part in soil."
            : day === 5 ? "Day 5: water regularly. New leaves are seen on the buried twig."
              : "Day 10–15: roots have grown from the buried part. Now it can be cut."}
      </div>
      <div className="t111-btns">
        <button type="button" className="t111-btn" disabled={day >= 10} onClick={() => setDay(day + 5)}>Water and wait 💧</button>
        <button type="button" className="t111-btn" disabled={day < 10 || cut} onClick={() => setCut(true)}>Cut from parent ✂</button>
        <button type="button" className="t111-btn ghost" onClick={() => { setDay(0); setCut(false); }}>Start again</button>
      </div>
    </div>
  );
}

function Banana({ x, y, s = 1, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="t111-unfurl" style={{ animationDelay: `${delay}s` }}>
        <path d="M-3 0L-2-28H2L3 0Z" fill="#8fae4a" />
        {[-160, -125, -90, -55, -20].map((r) => (
          <g key={r} transform={`translate(0 -26) rotate(${r})`}>
            <path d="M0 0C8-9 28-9 36 2C26 9 8 7 0 0Z" fill="#4fae4a" stroke="#2e7d32" />
            <path d="M0 0L32 1" stroke="#2e7d32" />
          </g>
        ))}
      </g>
    </g>
  );
}

const TISSUE_TEXT = ["A healthy banana plant. Its shoot tip has actively dividing cells.", "The shoot tip is put in a clean jar with nutrient jelly.", "The cells divide. Now there are 2 plantlets.", "4 plantlets.", "8 plantlets.", "16 identical, virus-free plantlets.", "Planted in the field: healthy plants and a high yield."];

function TissueCulture() {
  const [n, setN] = useState(0);
  const jars = n >= 1 && n <= 5 ? 2 ** (n - 1) : 0;
  return (
    <div className="t111-lab">
      <b>Tissue culture · many plants from a tiny tip</b>
      <svg className="t111-svg" viewBox="0 0 360 160" role="img" aria-label="Banana tissue culture">
        {n === 0 && <>
          <rect x="20" y="132" width="320" height="20" rx="6" fill="#7a5134" />
          <Banana x={120} y={134} s={2} />
          <circle cx="120" cy="66" r="10" className="t111-target" />
          <path d="M132 66H215" className="t111-link" /><text x="265" y="70">Shoot tip</text>
        </>}
        {Array.from({ length: jars }, (_, i) => {
          const perRow = Math.min(jars, 8);
          const x = 180 + ((i % 8) - (perRow - 1) / 2) * 42;
          const y = jars > 8 ? 70 + Math.floor(i / 8) * 72 : 105;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path d="M-17-42V4q0 6 6 6h22q6 0 6-6V-42" fill="#bfe3f5" fillOpacity="0.35" stroke="#6b93a8" strokeWidth="2" />
              <rect x="-15" y="-6" width="30" height="14" rx="3" fill="#f3dc8b" />
              <rect x="-19" y="-49" width="38" height="8" rx="2" fill="#64748b" />
              <Banana x={0} y={-5} s={0.38} delay={(i % 8) * 0.08} />
            </g>
          );
        })}
        {n === 6 && <>
          <rect x="10" y="132" width="340" height="22" rx="6" fill="#7a5134" />
          {[50, 115, 180, 245, 310].map((x, i) => <Banana key={x} x={x} y={136} s={1.3} delay={i * 0.25} />)}
        </>}
      </svg>
      <div className="t111-feedback correct" aria-live="polite">{TISSUE_TEXT[n]}</div>
      <p>The <b>shoot tip (apical meristem)</b> gives many healthy banana plantlets. This is also asexual reproduction.</p>
      <div className="t111-btns">
        <button type="button" className="t111-btn" disabled={n === 6} onClick={() => setN(n + 1)}>
          {n === 0 ? "Take the shoot tip" : n >= 5 ? "Plant in the field" : "Multiply ×2"}
        </button>
        <button type="button" className="t111-btn ghost" onClick={() => setN(0)}>Start again</button>
      </div>
    </div>
  );
}

function SlideMethods() {
  const [tab, setTab] = useState("g");
  return (
    <div className="t111-section">
      <h2>Grow better plants</h2>
      <p>Pick a method and do it yourself.</p>
      <Chips items={[["g", "🌹 Grafting"], ["l", "🍋 Layering"], ["t", "🧫 Tissue culture"]]} value={tab} onPick={setTab} />
      {tab === "g" && <Grafting />}
      {tab === "l" && <Layering />}
      {tab === "t" && <TissueCulture />}
      <div className="t111-callout">
        <b>Science and society</b>
        Krishi Vigyan Kendras (KVKs) under the Indian Council of Agricultural Research (ICAR) train farmers in modern grafting to grow high-yield fruits, and help them learn marketing strategies and about government programmes to raise their income.
      </div>
    </div>
  );
}

/* ================= SLIDE 4 : Budding + mitosis ================= */
const BUD_TEXT = ["Parent cell (or body).", "A small outgrowth appears at one spot.", "Repeated cell division makes the bud bigger.", "The bud separates and lives on its own."];
function YeastCell({ rx = 58, ry = 50, nucleus = true }) {
  return (
    <g>
      <ellipse rx={rx} ry={ry} fill="url(#t111-yeast)" stroke="#8a6a2f" strokeWidth="3" />
      <ellipse rx={rx - 5} ry={ry - 5} fill="none" stroke="#fff6d8" strokeWidth="2" />
      <ellipse cx={-rx * 0.28} cy={-ry * 0.2} rx={rx * 0.28} ry={ry * 0.3} fill="#fffaf0" opacity="0.8" stroke="#c9a65c" />
      {[[0.3, -0.45], [0.45, 0.25], [-0.35, 0.45], [0.05, 0.6], [-0.6, 0.1]].map(([a, b]) => (
        <circle key={a} cx={rx * a} cy={ry * b} r={rx / 20} fill="#a9823a" />
      ))}
      {nucleus && <circle cx={rx * 0.15} cy={ry * 0.15} r={rx * 0.2} fill="#8b4a9c" />}
    </g>
  );
}

function HydraBody() {
  return (
    <g>
      {[-75, -45, -15, 15, 45, 75].map((a, i) => (
        <g key={a} transform={`translate(0 -86) rotate(${a})`}>
          <path d="M0 0C-8-20 9-32 0-52" className="t111-wave" fill="none" stroke="#7fa86a" strokeWidth="4"
            strokeLinecap="round" style={{ animationDelay: `${-i * 0.4}s` }} />
        </g>
      ))}
      <path d="M-11 0C-18-30-9-60-13-86Q0-100 13-86C9-60 18-30 11 0Z" fill="url(#t111-hydra)" stroke="#4f7a3f" strokeWidth="2" />
      <ellipse cy="1" rx="18" ry="5" fill="#6f9a55" />
      {[-20, -38, -56, -72].map((y, i) => <circle key={y} cx={i % 2 ? 4 : -4} cy={y} r="2" fill="#4f7a3f" />)}
    </g>
  );
}

function Budding() {
  const [who, setWho] = useState("yeast");
  const [s, setS] = useState(0);
  const next = () => setS((s + 1) % 4);
  return (
    <div className="t111-lab">
      <b>Watch it bud · 4 stages</b>
      <Chips items={[["yeast", "Yeast"], ["hydra", "Hydra"]]} value={who} onPick={(w) => { setWho(w); setS(0); }} />
      <button type="button" className="t111-stage" onClick={next} aria-label="Next budding stage">
        <svg className="t111-svg" viewBox="0 0 360 200">
          <defs>
            <radialGradient id="t111-yeast" cx="35%" cy="30%" r="80%">
              <stop offset="0" stopColor="#fff1c4" /><stop offset="1" stopColor="#dcae52" />
            </radialGradient>
            <linearGradient id="t111-hydra">
              <stop offset="0" stopColor="#8fbb74" /><stop offset="0.45" stopColor="#d3e8bd" /><stop offset="1" stopColor="#7ea766" />
            </linearGradient>
          </defs>
          {who === "yeast" ? (
            <>
              <g transform="translate(130 110)"><YeastCell /></g>
              <g className="t111-move" style={{ transform: `translate(${[178, 188, 209, 265][s]}px, ${[82, 75, 62, 52][s]}px) scale(${[0, 0.35, 0.7, 0.75][s]})` }}>
                <YeastCell nucleus={s >= 2} />
              </g>
            </>
          ) : (
            <>
              <path d="M0 185Q90 172 180 185T360 180V200H0Z" fill="#8a6a48" />
              <g transform="translate(140 180) scale(1.15)"><HydraBody /></g>
              <g className="t111-move" style={{ transform: `translate(${[151, 153, 154, 275][s]}px, ${[132, 132, 132, 180][s]}px) rotate(${[55, 55, 55, 0][s]}deg) scale(${[0, 0.28, 0.6, 0.65][s]})` }}>
                <HydraBody />
              </g>
            </>
          )}
        </svg>
      </button>
      <div className="t111-feedback correct" aria-live="polite">Stage {s + 1}/4 · {BUD_TEXT[s]}</div>
      <div className="t111-btns">
        {["Parent", "Small bud", "Growing", "Separates"].map((t, i) => (
          <button key={t} type="button" className={`t111-chip${s === i ? " is-on" : ""}`} onClick={() => setS(i)}>{i + 1}. {t}</button>
        ))}
        <button type="button" className="t111-btn" onClick={next}>Next stage ➜</button>
      </div>
      <p>{who === "yeast" ? "Under a microscope you can see small round buds on parent yeast cells." : "Hydra is multicellular. You can often see many buds growing on one parent at the same time."}</p>
    </div>
  );
}

const YEAST_STEPS = [
  "Put sugar solution (1 g in 10 mL) into a test tube. Take 20 mL.",
  "Add a pinch of yeast granules.",
  "Put a cotton plug on the mouth of the tube.",
  "Keep it undisturbed in a warm place for 1–2 hours.",
  "Put a drop on a glass slide, add a coverslip and observe under a compound microscope at different magnifications. Draw what you see.",
];

function YeastLab() {
  const [n, setN] = useState(0);
  return (
    <div className="t111-lab">
      <b>Activity 11.2 · Wake up the yeast</b>
      <svg className="t111-svg" viewBox="0 0 360 220" role="img" aria-label="Yeast activity">
        {n < 4 ? (
          <>
            {n === 3 && <>
              <path d="M95 105V195q0 10 10 10h150q10 0 10-10V105" fill="#fdba74" fillOpacity="0.45" stroke="#c2410c" strokeWidth="2" />
              <text x="310" y="150">Warm</text><text x="310" y="168">⏱ 1–2 h</text>
            </>}
            <rect x="163" y="80" width="34" height="108" rx="14" fill="#cfe8f7" className="t111-fill" />
            <path d="M160 40V175a20 20 0 0 0 40 0V40M154 40h52" fill="none" stroke="#5b7f95" strokeWidth="3" />
            {n === 0 && <text x="260" y="120">Sugar solution</text>}
            {n >= 1 && Array.from({ length: 14 }, (_, i) => (
              <circle key={i} cx={168 + ((i * 37) % 24)} cy={n >= 3 ? 115 + ((i * 23) % 65) : 172 + ((i * 5) % 13)} r="3"
                fill="#b7791f" className="t111-fallin" style={{ animationDelay: `${i * 0.07}s` }} />
            ))}
            {n >= 2 && <g className="t111-fallin">
              {[[170, 42], [182, 36], [192, 43], [180, 50]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="12" fill="#f8fafc" stroke="#94a3b8" />)}
            </g>}
            {n === 3 && Array.from({ length: 12 }, (_, i) => (
              <circle key={i} cx={168 + ((i * 13) % 26)} cy="170" r={2 + (i % 3)} fill="#fff" stroke="#38bdf8"
                className="t111-bubble" style={{ animationDelay: `${i * 0.18}s` }} />
            ))}
          </>
        ) : (
          <>
            <circle cx="180" cy="110" r="100" fill="#fdf8e7" stroke="#111827" strokeWidth="8" />
            {[[135, 85, 1], [215, 75, 0.8], [190, 140, 1.1], [125, 150, 0.7], [240, 135, 0.9]].map(([x, y, k], i) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
                <g className="t111-unfurl" style={{ animationDelay: `${i * 0.3}s` }}>
                  <ellipse rx="22" ry="19" fill="#f3d58a" stroke="#8a6a2f" strokeWidth="2" />
                  <circle cx="22" cy="-12" r="10" fill="#f3d58a" stroke="#8a6a2f" strokeWidth="2" />
                  <circle cx="-3" cy="3" r="5" fill="#8b4a9c" />
                </g>
              </g>
            ))}
          </>
        )}
      </svg>
      <div className="t111-feedback correct" aria-live="polite">Step {n + 1}/5 · {YEAST_STEPS[n]}</div>
      <div className="t111-btns">
        <button type="button" className="t111-btn" disabled={n === 4} onClick={() => setN(n + 1)}>Next step ➜</button>
        <button type="button" className="t111-btn ghost" onClick={() => setN(0)}>Start again</button>
      </div>
      {n === 4 && <p>The small outgrowths on the cells are <b>buds</b>. This shows that the yeast is reproducing.</p>}
    </div>
  );
}
function MitosisLab() {
  const [n, setN] = useState(1);
  const cols = Math.min(n, n >= 16 ? 8 : 4);
  const rows = Math.ceil(n / cols);
  const r = Math.min(150 / rows / 2, 340 / cols / 2, 48) * 0.88;
  const spot = (i, total) => {
    const c = Math.min(total, total >= 16 ? 8 : 4);
    const rw = Math.ceil(total / c);
    const rr = Math.min(150 / rw / 2, 340 / c / 2, 48);
    return [180 + ((i % c) - (c - 1) / 2) * rr * 2.1, 85 + (Math.floor(i / c) - (rw - 1) / 2) * rr * 2.1];
  };
  const divisions = Math.log2(n);

  return (
    <div className="t111-lab">
      <b>Tap the cells · mitosis again and again</b>
      <button type="button" className="t111-stage" disabled={n >= 32} onClick={() => setN(n * 2)} aria-label="Divide every cell">
        <svg className="t111-svg" viewBox="0 0 360 170">
          <defs>
            <radialGradient id="t111-mito" cx="35%" cy="30%" r="80%">
              <stop offset="0" stopColor="#dbeafe" /><stop offset="1" stopColor="#7fb0f0" />
            </radialGradient>
          </defs>
          {Array.from({ length: 32 }, (_, i) => {
            const [x, y] = i < n ? spot(i, n) : spot(i % n, n);
            return (
              <g key={i} className="t111-move" style={{ transform: `translate(${x}px, ${y}px) scale(${i < n ? r / 45 : 0})` }}>
                <circle r="45" fill="url(#t111-mito)" stroke="#1e3a8a" strokeWidth="3" />
                <circle r="22" fill="#c4b5fd" fillOpacity="0.6" stroke="#6d28d9" strokeWidth="2" />
                <path d="M-10-8l7 16M-3-9l-6 17M4-8l7 16M11-9l-6 17" stroke="#6d28d9" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            );
          })}
        </svg>
      </button>
      <div className="t111-feedback correct" aria-live="polite">
        {n === 1 ? "1 cell. Tap to divide it." : `${divisions} division${divisions > 1 ? "s" : ""} → ${n} cells. All have the same 4 chromosomes as the parent.`}
      </div>
      <div className="t111-btns">
        <button type="button" className="t111-btn" disabled={n >= 32} onClick={() => setN(n * 2)}>Divide ×2</button>
        <button type="button" className="t111-btn ghost" disabled={n === 1} onClick={() => setN(1)}>Start again</button>
      </div>
      <div className="t111-callout good">All these genetically identical cells are clones of the first one.</div>
    </div>
  );
}
function SlideBudding() {
  
  return (
    <div className="t111-section">
      <h2>Budding: a small part becomes a new life</h2>
      <p>In organisms such as <b>yeast</b> and <b>hydra</b>, cell division at a site on the parent makes a small outgrowth called a <b>bud</b>. It enlarges, separates and lives independently. This is <b>budding</b>.</p>
      <Budding />
      <YeastLab />
      <h3>Mitosis and clones</h3>
      <p>In all the organisms studied so far, the key process is <b>mitosis</b>: one cell divides into two daughter cells, each with the <b>same number of chromosomes</b> as the parent.</p>
      
      <MitosisLab />
      <p>Asexual reproduction is <b>fast</b>. It lets a population grow quickly, especially when conditions are favourable.</p>
    </div>
  );
}

/* ================= SLIDE 5 : Fungi, spores, recap ================= */
/* ================= SLIDE 5 : Fungi, spores, recap ================= */
const BREAD_STEPS = [
  ["Moisten", "Moisten a small slice of bread or roti with a few drops of water."],
  ["Prepare the box", "In a plastic box or steel dabba, spread thin cotton, cover it with tissue paper and moisten with pre-boiled water. Place the bread on it."],
  ["Keep it warm and dark", "Keep it in a warm, dark place away from direct sunlight. Add a few drops of water if it dries."],
  ["Observe daily", "Observe every day without touching. Record changes. After 3 days look with a magnifying glass. Drag the glass over the bread."],
  ["Go to the lab", "When enough mould grows, take the box to the school lab."],
  ["Make a slide", "With a needle, move a little mould to a slide. With your teacher's help, add cotton blue stain."],
  ["Use the microscope", "Observe under the microscope, draw, compare with Rhizopus and Aspergillus, and share."],
];

const SLIDE_TEXT = [
  "With the needle, pick a little mould from the bread.",
  "Move the mould onto a clean glass slide.",
  "Add one drop of cotton blue stain (ask your teacher to help).",
  "Lower a coverslip gently so no air bubbles get trapped.",
];
const SLIDE_CAPTION = [
  "Pick mould with a needle",
  "Move it onto the slide",
  "Add a drop of cotton blue",
  "Lower the coverslip gently",
];
const SLIDE_BTN = ["Move to slide ➜", "Add cotton blue ➜", "Lower coverslip ➜", "Slide ready ✓"];

const SPOTS = [[95, 70], [150, 115], [205, 65], [255, 110], [175, 90], [120, 105], [240, 70]];
const MUTED = { fill: "#e5e7eb" };

function BreadLab() {
  const [step, setStep] = useState(0);
  const [sub, setSub] = useState(0); // step 6 only: 0 pick mould, 1 move to slide, 2 add stain, 3 coverslip
  const [day, setDay] = useState(0);
  const [cold, setCold] = useState(false);
  const [lens, setLens] = useState({ x: 300, y: 40 });
  const [drag, setDrag] = useState(false);
  const count = [0, 2, 4, 7][day];
  const grown = !cold;
  const move = (e) => { const p = svgPoint(e); setLens({ x: p.x, y: p.y }); };

  const pickMode = (m) => {
    setSub(0);
    if (m === "micro") { setCold(false); setDay(3); setStep(6); }
    else { setCold(m === "cold"); setDay(0); setStep(3); }
  };
  const chipValue = step === 6 ? "micro" : cold ? "cold" : "warm";

  const message =
    step === 3
      ? `Day ${day}: ` + (day === 0 ? "Fresh bread. No mould to see."
        : cold ? "Hardly any change. Cold slows or stops reproduction."
          : "Fuzzy patches appear. Drag the magnifying glass over them. You will see thread-like hyphae with round spore sacs!")
      : cold && step >= 4
        ? "No mould grew in the fridge, so there is nothing to observe. Switch to Warm."
        : step === 5 ? SLIDE_TEXT[sub]
          : BREAD_STEPS[step][1];
  const bad = cold && ((step === 3 && day > 0) || step >= 4);

  const bread = (x, y, w, h, wet = 0) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="26" fill="#e9c58b" stroke="#a86f35" strokeWidth="8" />
      {wet > 0 && <rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} rx="20" fill="#9a6a30" opacity={wet} />}
    </g>
  );

  return (
    <div className="t111-lab">
      <b>Activity 11.3 · Grow mould and observe it</b>
      <Chips items={[["warm", "🌤 Warm 25–35 °C"], ["cold", "❄ Fridge"], ["micro", "🔬 Microscope"]]}
        value={chipValue} onPick={pickMode} />

      <div className="t111-btns">
        {BREAD_STEPS.map(([name], i) => (
          <button key={name} type="button" aria-label={`Step ${i + 1}: ${name}`}
            className={`t111-chip${step === i ? " is-on" : ""}`}
            onClick={() => { if (i === 3 && step !== 3) setDay(0); setStep(i); setSub(0); }}>
            {i + 1}
          </button>
        ))}
      </div>

      <svg key={step === 3 ? "obs" : step === 5 ? `s5-${sub}` : step}
        className={`t111-svg${step === 3 ? " t111-touch" : ""}`} viewBox="0 0 360 200"
        role="img" aria-label={`Step ${step + 1}: ${BREAD_STEPS[step][0]}`}
        onPointerDown={(e) => { if (step === 3) { setDrag(true); move(e); } }}
        onPointerMove={(e) => step === 3 && drag && move(e)}
        onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)} onPointerLeave={() => setDrag(false)}>

        {/* STEP 1: moisten the bread */}
        {step === 0 && <>
          <rect x="0" y="165" width="360" height="35" fill="#b98d5f" />
          {bread(100, 95, 160, 70, 0.25)}
          <ellipse cx="150" cy="130" rx="10" ry="5" fill="#7dd3fc" opacity="0.6" className="t111-grow" />
          <ellipse cx="205" cy="118" rx="12" ry="5" fill="#7dd3fc" opacity="0.6" className="t111-grow" />
          <path d="M170 14h20v26q0 8-10 8t-10-8Z" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <path d="M180 48v10" stroke="#475569" strokeWidth="3" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx="180" cy={62 + i * 6} r="4" className="t111-drop" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
          <text x="180" y="190">Bread with a few drops of water</text>
        </>}

        {/* STEP 2: prepare the box */}
        {step === 1 && <>
          <rect x="60" y="60" width="240" height="115" rx="8" fill="#bfe3f5" fillOpacity="0.35" stroke="#6b93a8" strokeWidth="3" />
          {Array.from({ length: 11 }, (_, i) => (
            <circle key={i} cx={80 + i * 20} cy="160" r="13" fill="#fff" stroke="#cbd5e1" className="t111-grow" style={{ animationDelay: `${i * 0.05}s` }} />
          ))}
          <rect x="68" y="136" width="224" height="10" rx="3" fill="#e0f2fe" stroke="#7dd3fc" className="t111-grow" style={{ animationDelay: "0.6s" }} />
          <g className="t111-grow" style={{ animationDelay: "1s" }}>
            <rect x="110" y="86" width="140" height="50" rx="20" fill="#e9c58b" stroke="#a86f35" strokeWidth="6" />
          </g>
          <text x="180" y="50">Plastic box or steel dabba</text>
          <text x="330" y="165" textAnchor="end">Cotton</text>
          <text x="330" y="132" textAnchor="end">Tissue</text>
          <text x="180" y="196">Cotton → tissue paper → bread</text>
        </>}

        {/* STEP 3: warm dark place */}
        {step === 2 && <>
          <rect x="30" y="15" width="300" height="170" rx="10" fill="#1f2937" stroke="#111827" strokeWidth="4" />
          <rect x="115" y="95" width="120" height="65" rx="6" fill="#bfe3f5" fillOpacity="0.35" stroke="#94a3b8" strokeWidth="2.5" />
          <rect x="135" y="115" width="80" height="30" rx="12" fill="#e9c58b" stroke="#a86f35" strokeWidth="4" />
          <text x="62" y="62" className="t111-big">☀️</text>
          <path d="M45 28L95 72" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
          <text x="70" y="90" style={MUTED}>No sunlight</text>
          <rect x="275" y="35" width="14" height="95" rx="7" fill="#f8fafc" />
          <rect x="278" y={cold ? 105 : 55} width="8" height={cold ? 25 : 75} rx="4" fill={cold ? "#38bdf8" : "#ef4444"} className="t111-grow" />
          <circle cx="282" cy="136" r="10" fill={cold ? "#38bdf8" : "#ef4444"} />
          <text x="282" y="165" style={MUTED}>{cold ? "~4 °C" : "25–35 °C"}</text>
          <text x="175" y="178" style={MUTED}>Warm, dark place</text>
        </>}

        {/* STEP 4: observe + magnifier */}
        {step === 3 && <>
          <rect x="60" y="35" width="240" height="120" rx="30" fill="#e9c58b" stroke="#a86f35" strokeWidth="8" />
          {!cold && SPOTS.slice(0, count).map(([x, y]) => (
            <g key={x} className="t111-grow">
              <circle cx={x} cy={y} r={8 + day * 3} fill="#6b7b6a" opacity="0.85" />
              <circle cx={x + 3} cy={y - 2} r={4 + day * 1.5} fill="#8a9a88" opacity="0.8" />
            </g>
          ))}
          {cold && day > 0 && [[110, 70], [200, 110], [250, 70]].map(([x, y]) => (
            <text key={x} x={x} y={y} style={{ fill: "#38bdf8" }}>❄</text>
          ))}
          <clipPath id="t111-lens"><circle cx={lens.x} cy={lens.y} r="36" /></clipPath>
          {!cold && day > 0 && <g clipPath="url(#t111-lens)">
            <circle cx={lens.x} cy={lens.y} r="36" fill="#fdf3df" />
            {[-22, -4, 14, 28].map((d, i) => (
              <g key={d}>
                <path d={`M${lens.x + d} ${lens.y + 36}q-6-20 0-${34 + i * 5}`} fill="none" stroke="#7a6a55" strokeWidth="2" />
                <circle cx={lens.x + d} cy={lens.y + 2 - i * 5} r="7" fill="#263238" />
              </g>
            ))}
          </g>}
          <circle cx={lens.x} cy={lens.y} r="36" className="t111-glass" />
          <path d={`M${lens.x + 26} ${lens.y + 26}l22 22`} stroke="#111827" strokeWidth="8" strokeLinecap="round" />
          <text x="300" y="185" textAnchor="end">Day {day} / 3</text>
        </>}

        {/* STEP 5: carry to lab */}
        {step === 4 && <>
          <rect x="0" y="165" width="360" height="35" fill="#cbd5e1" />
          <rect x="215" y="25" width="130" height="140" rx="8" fill="#e0e7ff" stroke="#6366f1" strokeWidth="3" />
          <rect x="260" y="95" width="40" height="70" rx="4" fill="#818cf8" />
          <text x="280" y="50">School lab</text>
          <text x="280" y="68" className="t111-big">🔬</text>
          <g>
            <animateTransform attributeName="transform" type="translate" from="0 0" to="150 0" dur="2.2s" fill="freeze" />
            <rect x="30" y="115" width="80" height="45" rx="6" fill="#bfe3f5" fillOpacity="0.5" stroke="#6b93a8" strokeWidth="3" />
            <rect x="42" y="125" width="56" height="20" rx="9" fill={grown ? "#9aa597" : "#e9c58b"} stroke="#a86f35" strokeWidth="3" />
            <path d="M45 115q25-25 50 0" fill="none" stroke="#6b93a8" strokeWidth="3" />
          </g>
        </>}

        {/* STEP 6: make slide (4 sub-actions) */}
        {step === 5 && <>
          {/* bench */}
          <rect x="0" y="165" width="360" height="35" fill="#cbd5e1" />

          {/* mouldy bread piece */}
          <rect x="15" y="118" width="95" height="47" rx="16" fill="#e9c58b" stroke="#a86f35" strokeWidth="5" />
          {grown && <g>
            <circle cx="55" cy="136" r="11" fill="#6b7b6a" opacity="0.9" />
            <circle cx="76" cy="144" r="8" fill="#6b7b6a" opacity="0.9" />
            <circle cx="44" cy="149" r="6" fill="#7d8c7b" opacity="0.9" />
            <path d="M52 128l-2-8M58 127l2-9M70 137l4-7" stroke="#4b5a4a" strokeWidth="1.5" strokeLinecap="round" />
          </g>}
          <text x="62" y="181" style={{ fontSize: 11 }}>Mouldy bread</text>

          {/* glass slide */}
          <rect x="135" y="126" width="200" height="40" rx="3" fill="#7dd3fc" opacity="0.5" />
          <rect x="135" y="122" width="200" height="40" rx="3" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2.5" />
          <rect x="303" y="124" width="30" height="36" rx="2" fill="#fff" opacity="0.75" />
          <text x="235" y="181" style={{ fontSize: 11 }}>Glass slide</text>

          {/* mould left on the slide */}
          {sub >= 1 && grown && (
            <g opacity={sub === 1 ? 0 : 1}>
              {sub === 1 && <animate attributeName="opacity" from="0" to="1" begin="1.1s" dur="0.3s" fill="freeze" />}
              <path d="M192 143q8-8 14 0t14-2" fill="none" stroke="#6b7b6a" strokeWidth="3" strokeLinecap="round" />
              <circle cx="199" cy="138" r="3" fill="#263238" />
              <circle cx="214" cy="146" r="2.5" fill="#263238" />
            </g>
          )}

          {/* cotton blue stain spreads */}
          {sub >= 2 && (
            <ellipse cx="206" cy="142" rx={sub >= 3 ? 24 : 3} ry={sub >= 3 ? 13 : 2} fill="#2563eb" opacity="0.45">
              {sub === 2 && <>
                <animate attributeName="rx" from="3" to="24" begin="0.9s" dur="0.8s" fill="freeze" />
                <animate attributeName="ry" from="2" to="13" begin="0.9s" dur="0.8s" fill="freeze" />
              </>}
            </ellipse>
          )}

          {/* coverslip lowers */}
          {sub >= 3 && (
            <g>
              <animateTransform attributeName="transform" type="translate" from="0 -28" to="0 0" dur="1s" fill="freeze" />
              <rect x="184" y="127" width="44" height="30" rx="2" fill="#fff" fillOpacity="0.55" stroke="#64748b" strokeWidth="2" />
              <path d="M190 132h10" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {/* needle: picks mould, then carries it to the slide */}
          {sub <= 1 && (
            <g>
              <animateTransform attributeName="transform" type="translate"
                from={sub === 0 ? "62 100" : "62 132"} to={sub === 0 ? "62 132" : "206 140"}
                begin={sub === 0 ? "0s" : "0.2s"} dur={sub === 0 ? "0.8s" : "0.9s"} fill="freeze" />
              <path d="M0 0L70-85" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
              <circle cx="73" cy="-89" r="6" fill="#475569" />
              {grown && <circle cx="0" cy="0" r="3.5" fill="#6b7b6a">
                {sub === 1 && <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.85;1" begin="0.2s" dur="1.2s" fill="freeze" />}
              </circle>}
            </g>
          )}

          {/* dropper with cotton blue */}
          {sub === 2 && (
            <g>
              <path d="M206 92V62" stroke="#94a3b8" strokeWidth="7" strokeLinecap="round" />
              <path d="M203 92L206 106L209 92Z" fill="#94a3b8" />
              <circle cx="206" cy="50" r="12" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <rect x="199" y="56" width="14" height="10" fill="#64748b" />
              <circle cx="206" cy="108" r="4.5" fill="#2563eb">
                <animate attributeName="cy" from="108" to="138" begin="0.2s" dur="0.7s" fill="freeze" />
                <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.9;1" begin="0.2s" dur="0.7s" fill="freeze" />
              </circle>
            </g>
          )}

          <text x="180" y="197" style={{ fontSize: 12 }}>{SLIDE_CAPTION[sub]}</text>
        </>}

        {/* STEP 7: microscope */}
        {/* STEP 7: microscope */}
{step === 6 && <>
  <rect x="25" y="170" width="105" height="12" rx="4" fill="#475569" />
  <path d="M60 170V75Q60 45 95 45" fill="none" stroke="#64748b" strokeWidth="12" strokeLinecap="round" />
  <rect x="90" y="30" width="18" height="70" rx="4" fill="#334155" />
  <rect x="93" y="18" width="12" height="14" rx="3" fill="#0f172a" />
  <rect x="62" y="135" width="75" height="6" rx="2" fill="#94a3b8" />
  <path d="M99 100V135" stroke="#facc15" strokeWidth="3" strokeDasharray="4 4" />
  <circle cx="255" cy="100" r="82" fill="#fdf8e7" stroke="#111827" strokeWidth="8" />

  {grown ? (
    <g className="t111-unfurl">
      <path d="M190 140Q220 110 250 130T318 100M200 75Q240 95 275 62M215 155Q250 140 300 150" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      <path d="M228 125V85M290 105V68M250 130V108" stroke="#3b82f6" strokeWidth="2.5" />
      <circle cx="228" cy="80" r="14" fill="#263238" />
      <circle cx="290" cy="62" r="11" fill="#263238" />
      <circle cx="250" cy="104" r="8" fill="#263238" />
      {[[215, 70], [240, 62], [270, 82], [305, 85], [205, 105]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" fill="#1d4ed8" />)}
    </g>
  ) : (
    <g className="t111-unfurl">
      {/* only a few bread crumbs, no hyphae and no spore sacs */}
      {[[215, 80, 3], [262, 70, 2], [300, 110, 3.5], [230, 135, 2.5], [275, 145, 2], [245, 108, 1.8]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#d6c7a1" opacity="0.8" />
      ))}
    </g>
  )}

    <text x="255" y="192">{grown ? "Hyphae (blue) and spore sacs" : "Empty field: no mould grew"}</text>
</>}
      </svg>

      <div className={`t111-feedback ${bad ? "try-again" : "correct"}`} aria-live="polite">
        <b>Step {step + 1}/7 · {BREAD_STEPS[step][0]}.</b> {message}
      </div>

      <div className="t111-btns">
        <button type="button" className="t111-btn ghost" disabled={step === 0}
          onClick={() => { setStep(step - 1); setSub(0); }}>← Previous</button>

        {step === 3 && (
          <button type="button" className="t111-btn" disabled={day === 3} onClick={() => setDay(day + 1)}>Next day ➜</button>
        )}

        {step === 5 && (
          <button type="button" className="t111-btn" disabled={sub === 3} onClick={() => setSub(sub + 1)}>
            {SLIDE_BTN[sub]}
          </button>
        )}

        <button type="button" className="t111-btn"
          disabled={step === 6 || (step === 3 && day < 3) || (step === 5 && sub < 3)}
          onClick={() => { setStep(step + 1); setSub(0); }}>
          {step === 3 && day < 3 ? "Observe 3 days first" : step === 5 && sub < 3 ? "Finish the slide first" : "Next step ➜"}
        </button>

        <button type="button" className="t111-btn ghost"
          onClick={() => { setStep(0); setDay(0); setCold(false); setSub(0); }}>Start again</button>
      </div>
    </div>
  );
}


function Spores() {
  const [puff, setPuff] = useState(0);
  return (
    <div className="t111-lab">
      <b>Blow the spores</b>
      <svg key={puff} className="t111-svg" viewBox="0 0 360 170" role="img" aria-label="Rhizopus and Aspergillus releasing spores">
        <path d="M20 145H340M90 145V70M270 145V70" className="t111-stem brown" />
        <circle cx="90" cy="55" r="20" fill="#263238" />
        <circle cx="270" cy="62" r="11" fill="#6d4c41" />
        {[-60, -30, 0, 30, 60].map((a) => <circle key={a} cx={270 + 20 * Math.sin((a * Math.PI) / 180)} cy={62 - 20 * Math.cos((a * Math.PI) / 180)} r="6" fill="#263238" />)}
        <text x="90" y="164">Rhizopus (sac)</text><text x="270" y="164">Aspergillus (vesicle)</text>
        {puff > 0 && Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={i % 2 ? 90 : 270} cy="52" r="3" className="t111-spore"
            style={{ "--x": `${((i * 47) % 180) - 90}px`, "--y": `${((i * 31) % 90) - 45}px`, animationDelay: `${(i % 6) * 0.08}s` }} />
        ))}
      </svg>
      <button type="button" className="t111-btn" onClick={() => setPuff(puff + 1)}>🌬 Release spores</button>
      <p>Spores form in a <b>sac-like structure</b> or on a <b>swollen vesicle</b> at the end of a fungal thread (<b>hypha</b>). They are made in millions, are very light and usually single-celled. They float in air and wait for moisture and nutrients, then quickly grow into new individuals.</p>
    </div>
  );
}

const QUIZ = [
  ["Offspring of one parent that are genetically identical are called", ["Clones", "Buds", "Spores"], 0],
  ["Hydra usually reproduces by", ["Grafting", "Budding", "Layering"], 1],
  ["Which method buries a twig while it is still on the parent?", ["Cutting", "Grafting", "Layering"], 2],
  ["Why does mould appear on bread?", ["Bread turns into fungus", "Spores from air settle and grow", "Water makes new life"], 1],
  ["Which plant grows plantlets on its leaves?", ["Bryophyllum", "Sugarcane", "Ginger"], 0],
];

function QuizAll() {
  const [picks, setPicks] = useState(Array(QUIZ.length).fill(null));
  const answered = picks.filter((p) => p !== null).length;
  const score = picks.filter((p, i) => p === QUIZ[i][2]).length;
  const choose = (i, k) => setPicks((p) => (p[i] === null ? p.map((v, j) => (j === i ? k : v)) : p));

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {QUIZ.map(([q, opts, right], i) => (
        <div key={q} className="t111-challenge">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{
              width: 28, height: 28, flex: "none", borderRadius: "50%", background: "#10b981",
              color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14,
            }}>{i + 1}</span>
            <b>{q}</b>
          </div>
          <div className="t111-cards">
            {opts.map((o, k) => (
              <button key={o} type="button" aria-disabled={picks[i] !== null}
                className={`t111-m-item${picks[i] !== null && k === right ? " ok" : ""}${picks[i] === k && k !== right ? " bad" : ""}`}
                onClick={() => choose(i, k)}>
                {o}
              </button>
            ))}
          </div>
          {picks[i] !== null && (
            <div className={`t111-feedback ${picks[i] === right ? "correct" : "try-again"}`} aria-live="polite">
              {picks[i] === right ? "✅ Correct!" : `❌ Answer: ${opts[right]}`}
            </div>
          )}
        </div>
      ))}

      <div className="t111-challenge">
        <b>{answered === QUIZ.length ? `You scored ${score} / ${QUIZ.length} 🎉` : `Answered ${answered} / ${QUIZ.length}`}</b>
        <div className="t111-btns">
          <button type="button" className="t111-btn ghost" onClick={() => setPicks(Array(QUIZ.length).fill(null))}>Try again</button>
        </div>
      </div>
    </div>
  );
}

function SlideQuiz() {
  return (
    <div className="t111-section">
      <h2>Quick check</h2>
      <p>Answer all 5 questions. Tap an answer to see if you are right.</p>
      <QuizAll />
    </div>
  );
}

function SlideFungi() {
  return (
    <div className="t111-section">
      <h2>Where do microbes come from?</h2>
      <p>Cooked food left out on a warm day smells and grows fuzzy patches, and damp walls get black patches. People once believed that such life arose on its own from non-living matter.</p>
      <div className="t111-callout good">
        <b>Louis Pasteur</b>
        His experiments proved that new life comes from pre-existing life. He proposed the germ theory of disease, strengthened the cell theory (all cells come from pre-existing cells) and led to sterilising food and instruments.
      </div>
      <BreadLab />
      <p>The mould was not on the bread at first. Spores already in the air settled on the moist bread and reproduced rapidly. The same happens on rotting fruit and in manure.</p>
      <Spores />
      <div className="t111-callout">
        <b>Why do we use fridges?</b>
        Moulds reproduce well in warmth and moisture. About 100 years ago, before fridges were common, fresh food lasted only 1–2 days. Refrigeration and deep freezing let us keep fruits, vegetables and dairy products all year and prevent spoilage.
      </div>
      <div className="t111-callout good">
        <b>Fungi are friends too</b>
        They grow fast, break down organic wastes and pollutants, and help remove heavy metals from industrial waste. Many antibiotics, such as penicillin and amoxicillin, come from fungi.
      </div>
      <div className="t111-ponder">
        <Flip q="Do you know any fungus that can degrade plastic?" a="Scientists have found that Aspergillus tubingensis and Pestalotiopsis microspora can break down a plastic called polyurethane." />
      </div>
      
    </div>
  );
}

/* ================= main ================= */
const SLIDES = [
  ["Life continues", SlideLife],
  ["New plants without seeds", SlidePlants],
  ["Gardener's workshop", SlideMethods],
  ["Budding and mitosis", SlideBudding],
  ["Spores and fungi", SlideFungi],
  ["Quick check", SlideQuiz],
];

export default function Reproduction() {
  const [[page, dir], setNav] = useState([0, 1]);
  const go = (n) => setNav([n, n > page ? 1 : -1]);
  const [title, Slide] = SLIDES[page];

  return (
    <div className="t111-page">
      <header className="t111-hero">
       
        <h1>11.1 Reproduction: How Life Continues</h1>
        <p>{title}</p>
      </header>
      <nav className="t111-bars" aria-label="Slides">
        {SLIDES.map(([t], i) => (
          <button key={t} type="button" className={`t111-bar${i === page ? " now" : ""}`}
            aria-label={`Slide ${i + 1}: ${t}`} aria-current={i === page} onClick={() => go(i)} />
        ))}
      </nav>
      <main key={page} className="t111-slide" style={{ "--dir": dir }}>
        <Slide />
      </main>
      <footer className="t111-footer">
        <button type="button" className="t111-btn ghost" disabled={page === 0} onClick={() => go(page - 1)}>← Back</button>
        <span>{page + 1} / {SLIDES.length}</span>
        <button type="button" className="t111-btn" disabled={page === SLIDES.length - 1} onClick={() => go(page + 1)}>Next →</button>
      </footer>
    </div>
  );
}