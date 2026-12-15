import { useState } from "react";
import "./11.2 Reproduction.css";

/* ================= helpers ================= */
const START = { textAnchor: "start" };
const END = { textAnchor: "end" };
const inr = (n) => n.toLocaleString("en-IN");

function Chips({ items, value, onPick }) {
  return (
    <div className="t112-btns">
      {items.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={value === id}
          className={`t112-chip${value === id ? " is-on" : ""}`} onClick={() => onPick(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function Flip({ q, a }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className={`t112-flip${on ? " is-flip" : ""}`} onClick={() => setOn(!on)}>
      <span className="t112-flip-in">
        <span className="t112-face front" aria-hidden={on}><small>Think it over</small><b>{q}</b><em>Think first, then tap</em></span>
        <span className="t112-face back" aria-hidden={!on}>{a}</span>
      </span>
    </button>
  );
}

/* shared flower used on slide 5 and slide 6 */
function Bloom({ x, y, hue = "#f9a8d4", edge = "#be185d" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 80V0" className="t112-stem" />
      <path d="M-4 4C-40 0-52-40-42-66C-16-56-4-30-4 4Z" fill={hue} stroke={edge} />
      <path d="M4 4C40 0 52-40 42-66C16-56 4-30 4 4Z" fill={hue} stroke={edge} />
      <path d="M-3 0Q-18-20-22-44M3 0Q18-20 22-44" fill="none" stroke="#9ca3af" strokeWidth="2.5" />
      <ellipse cx="-22" cy="-48" rx="6" ry="9" fill="#f59e0b" stroke="#92400e" />
      <ellipse cx="22" cy="-48" rx="6" ry="9" fill="#f59e0b" stroke="#92400e" />
      <path d="M0 0V-52" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
      <ellipse cy="-58" rx="8" ry="5" fill="#ec4899" stroke="#9d174d" />
    </g>
  );
}

/* ================= SLIDE 1 : Meiosis and chromosome number ================= */
const MAT = "#f472b6", PAT = "#60a5fa";
const ML = ["L", MAT], MS = ["S", MAT], PL = ["L", PAT], PS = ["S", PAT];

function Cell({ x, y, r, chs, tail, delay = 0 }) {
  const n = chs.length, w = Math.max(5, r * 0.11), gap = Math.max(w + 4, r * 0.26);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="t112-unfurl" style={{ animationDelay: `${delay}s` }}>
        {tail && <path d={`M${r} 0q${r * 0.25} -10 ${r * 0.5} 0t${r * 0.5} 0`} fill="none" stroke="#475569" strokeWidth="2" />}
        <circle r={r} fill="url(#t112-cellg)" stroke="#1e3a8a" strokeWidth="2.5" />
        {chs.map(([k, c], i) => {
          const h = r * (k === "L" ? 0.62 : 0.34);
          return <rect key={i} x={(i - (n - 1) / 2) * gap - w / 2} y={-h / 2} width={w} height={h} rx={w / 2} fill={c} stroke="#111827" />;
        })}
      </g>
    </g>
  );
}

const MEI = [
  ["Parent cell", "A body cell has its chromosomes in pairs. In each pair, one chromosome came from the mother (pink) and one from the father (blue). Here 2n = 4. A human body cell has 46."],
  ["Meiosis", "In meiosis the cell divides and each new cell gets only one chromosome from every pair."],
  ["Gametes", "Meiosis makes 4 gametes. Each has half the chromosomes (n = 2 here, 23 in humans)."],
  ["Fertilisation", "Egg (n = 2) and sperm (n = 2) fuse into a zygote with 2n = 4. The full number is back."],
];
const MEI_CAP = ["2n = 4", "n = 2 in each new cell", "4 gametes, n = 2 each", "n + n = 2n = 4"];

function MeiosisLab() {
  const [s, setS] = useState(0);
  return (
    <div className="t112-lab">
      <b>Follow the chromosomes</b>
      <Chips items={MEI.map(([t], i) => [i, `${i + 1}. ${t}`])} value={s} onPick={setS} />
      <svg key={s} className="t112-svg" viewBox="0 0 360 200" role="img" aria-label={MEI[s][0]}>
        <defs>
          <radialGradient id="t112-cellg" cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#dbeafe" /><stop offset="1" stopColor="#93c5fd" />
          </radialGradient>
        </defs>
        {s === 0 && <Cell x={180} y={100} r={72} chs={[ML, PL, MS, PS]} />}
        {s === 1 && <>
          <Cell x={110} y={100} r={58} chs={[ML, PS]} />
          <Cell x={250} y={100} r={58} chs={[PL, MS]} delay={0.15} />
        </>}
        {s === 2 && [[ML, PS], [ML, PS], [PL, MS], [PL, MS]].map((c, i) => (
          <Cell key={i} x={52 + i * 85} y={100} r={36} chs={c} delay={i * 0.12} />
        ))}
        {s === 3 && <>
          <Cell x={55} y={100} r={38} chs={[ML, MS]} />
          <text x="112" y="108" className="t112-big">+</text>
          <Cell x={155} y={100} r={28} chs={[PL, PS]} tail delay={0.15} />
          <text x="238" y="108" className="t112-big">=</text>
          <Cell x={302} y={100} r={50} chs={[ML, PL, MS, PS]} delay={0.5} />
        </>}
        <text x="180" y="192">{MEI_CAP[s]}</text>
      </svg>
      <div className="t112-feedback correct" aria-live="polite">{MEI[s][1]}</div>
      <div className="t112-btns">
        <button type="button" className="t112-btn" onClick={() => setS((s + 1) % 4)}>Next stage ➜</button>
      </div>
    </div>
  );
}

function SlideMeiosis() {
  return (
    <div className="t112-section">
      <h2>11.2 Sexual reproduction: two parents, one new life</h2>
      <p>Sexual reproduction needs <b>two parents</b>. Both give genetic material to the new individual, so the offspring is a fresh mix and not a copy. This genetic material sits in <b>chromosomes</b>, thread-like structures in the nucleus of every cell.</p>
      <h3>11.2.1 How does meiosis create variation?</h3>
      <p>Each species has a fixed number of chromosomes. Humans have 23 pairs, so 46 in all. If each parent gave all 46, the number would double in every generation. <b>Meiosis</b> solves this: it makes sex cells (<b>gametes</b>) with half the number. Male gametes are <b>sperm</b> and female gametes are <b>eggs</b>. In plants, the pollen grain carries male gametes and the ovule holds the egg.</p>
      <MeiosisLab />
      <div className="t112-callout good">
        <b>Human numbers</b>
        Body cell: 46. Sperm: 23. Egg: 23. Zygote: 23 + 23 = 46.
      </div>
      <div className="t112-ponder">
        <Flip q="Why must a gamete have only half the chromosomes?"
          a="So that when two gametes fuse, the zygote gets the full number again. Otherwise the number would double in every generation." />
        <Flip q="Can a child be exactly like one parent?"
          a="No. Each gamete gets a random mix of chromosomes, so a child gets a new combination from both parents." />
      </div>
    </div>
  );
}

/* ================= SLIDE 2 : Bead mixer (Activity 11.4) ================= */
const PAIRS = [
  { name: "Pair 1 · chromosome 1", col: ["#86efac", "#15803d"], tr: ["Blonde hair", "Black hair"], bead: ["Light green", "Dark green"] },
  { name: "Pair 2 · chromosome 2", col: ["#93c5fd", "#1d4ed8"], tr: ["Straight hair", "Curly hair"], bead: ["Light blue", "Dark blue"] },
  { name: "Pair 3 · chromosome 3", col: ["#fca5a5", "#b91c1c"], tr: ["Brown eyes", "Black eyes"], bead: ["Light red", "Dark red"] },
];

function Face({ pick }) {
  const [h, c, e] = pick;
  const hair = h === null ? ["#9ca3af", "#6b7280"] : h === 0 ? ["#f2c94c", "#d9a521"] : ["#1f2937", "#0b1220"];
  const eye = e === null ? "#9ca3af" : e === 0 ? "#8b5a2b" : "#0b0f19";
  const curly = c === 1;
  const fade = <animate attributeName="opacity" from="0" to="1" dur="0.4s" fill="freeze" />;

  return (
    <svg className="t112-svg" viewBox="0 0 160 200" role="img" aria-label="Person made from your beads" style={{ maxWidth: 220 }}>
      {/* back hair */}
      <g key={`b${h}${c}`}>
        {fade}
        {curly
          ? [[38, 70], [32, 92], [34, 116], [44, 136], [116, 136], [126, 116], [128, 92], [122, 70], [50, 44], [80, 34], [110, 44], [30, 144], [130, 144]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="17" fill={hair[0]} stroke={hair[1]} />
          ))
          : <path d="M36 90Q30 22 80 20Q130 22 124 90L134 165L26 165Z" fill={hair[0]} stroke={hair[1]} strokeWidth="1.5" />}
      </g>

      {/* neck and shirt */}
      <rect x="69" y="124" width="22" height="26" rx="8" fill="#eab98f" stroke="#92643a" />
      <path d="M22 200Q26 152 68 144L92 144Q134 152 138 200Z" fill="#10b981" stroke="#047857" strokeWidth="2" />
      <path d="M68 144L80 164L92 144" fill="#f6d2b0" stroke="#047857" strokeWidth="2" />

      {/* ears and head */}
      <circle cx="44" cy="94" r="7" fill="#f6d2b0" stroke="#92643a" />
      <circle cx="116" cy="94" r="7" fill="#f6d2b0" stroke="#92643a" />
      <ellipse cx="80" cy="88" rx="36" ry="42" fill="#f6d2b0" stroke="#92643a" strokeWidth="1.5" />

      {/* cheeks, nose, mouth */}
      <circle cx="54" cy="106" r="6" fill="#f9a8a8" opacity="0.45" />
      <circle cx="106" cy="106" r="6" fill="#f9a8a8" opacity="0.45" />
      <path d="M80 92q-4 12 0 14q4 0 5-2" fill="none" stroke="#b9855a" strokeWidth="2" strokeLinecap="round" />
      <path d="M68 113Q80 123 92 113" fill="none" stroke="#9a3412" strokeWidth="3" strokeLinecap="round" />

      {/* eyes: the colour changes with the third pair */}
      <g key={`e${e}`}>
        {fade}
        {[62, 98].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="88" rx="8" ry="6.5" fill="#fff" stroke="#374151" />
            <circle cx={x} cy="88" r="4.6" fill={eye} />
            <circle cx={x} cy="88" r="2" fill="#000" />
            <circle cx={x + 1.8} cy="86.2" r="1.2" fill="#fff" />
          </g>
        ))}
      </g>

      {/* eyebrows and front hair */}
      <g key={`f${h}${c}`}>
        {fade}
        <path d="M54 76q8-6 16-1M90 75q8-5 16 1" fill="none" stroke={hair[1]} strokeWidth="3" strokeLinecap="round" />
        {curly
          ? [[52, 56], [66, 46], [82, 43], [98, 46], [111, 57]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="13" fill={hair[0]} stroke={hair[1]} />
          ))
          : <>
            <path d="M43 80Q46 38 80 36Q114 38 117 80Q104 58 84 53Q62 60 43 80Z" fill={hair[0]} stroke={hair[1]} strokeWidth="1.5" />
            <path d="M84 53Q96 44 106 46" fill="none" stroke={hair[1]} strokeWidth="2" strokeLinecap="round" />
          </>}
      </g>
    </svg>
  );
}
function BeadMixer() {
  const [pick, setPick] = useState([null, null, null]);
  const [found, setFound] = useState([]);
  const keep = (p) => {
    if (p.every((v) => v !== null)) setFound((f) => (f.includes(p.join("")) ? f : [...f, p.join("")]));
  };
  const choose = (i, k) => { const p = pick.map((v, j) => (j === i ? k : v)); setPick(p); keep(p); };
  const roll = () => { const p = PAIRS.map(() => (Math.random() < 0.5 ? 0 : 1)); setPick(p); keep(p); };
  const done = pick.every((v) => v !== null);

  return (
    <div className="t112-lab">
      <b>Activity 11.4 · Pick one bead from each pair</b>
      <div className="t112-beadrow">
        {PAIRS.map((p, i) => (
          <div key={p.name} className="t112-pair">
            <small>{p.name}</small>
            <div className="t112-btns">
              {[0, 1].map((k) => (
                <button key={k} type="button" aria-pressed={pick[i] === k}
                  className={`t112-bead${pick[i] === k ? " is-on" : ""}`} onClick={() => choose(i, k)}>
                  <span style={{ background: p.col[k] }} />{p.tr[k]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="t112-split">
        <Face pick={pick} />
        <div>
          <div className={`t112-feedback ${done ? "correct" : "try-again"}`} aria-live="polite">
            {done
              ? `Your combination: ${PAIRS.map((p, i) => p.bead[pick[i]].toLowerCase()).join(", ")}. This child has ${PAIRS.map((p, i) => p.tr[pick[i]].toLowerCase()).join(", ")}.`
              : "Choose one bead from every pair to make a combination."}
          </div>
          <div className="t112-btns">
            <button type="button" className="t112-btn" onClick={roll}>🎲 Pick at random</button>
            <button type="button" className="t112-btn ghost" onClick={() => setPick([null, null, null])}>Clear beads</button>
          </div>
        </div>
      </div>
      <b>{found.length} / 8 combinations found</b>
      <div className="t112-found">
        {Array.from({ length: 8 }, (_, n) => {
          const code = [(n >> 2) & 1, (n >> 1) & 1, n & 1];
          const hit = found.includes(code.join(""));
          return (
            <span key={n} className={`t112-slot${hit ? " on" : ""}`}>
              {code.map((k, i) => <i key={i} style={{ background: hit ? PAIRS[i].col[k] : "#cbd5e1" }} />)}
            </span>
          );
        })}
      </div>
      {found.length === 8 && <div className="t112-feedback correct">All 8 found! Every gamete is a random mix, so children differ from their parents and from each other.</div>}
    </div>
  );
}

function SlideBeads() {
  return (
    <div className="t112-section">
      <h2>Mix and match: why no two children are alike</h2>
      <p>During meiosis, the chromosomes of each pair separate at random. A gamete gets <b>one chromosome from every pair</b>, but which one is a matter of chance. Try it with beads.</p>
      <BeadMixer />
      <div className="t112-callout good">
        <b>Just 3 pairs give 2 × 2 × 2 = 8 combinations</b>
        Humans have 23 pairs, each carrying information for many characters. That gives 2<sup>23</sup> = 83,88,608 possible combinations in a single parent's gametes. So brothers and sisters are never identical copies of each other.
      </div>
    </div>
  );
}

/* ================= SLIDE 3 : Inside a flower ================= */
const FPARTS = {
  sepal: ["Sepal", "Green and leaf-like. It is the outermost whorl and protects the flower while it is still a bud."],
  petal: ["Petal", "Coloured and often scented. It attracts insects and other pollinators."],
  filament: ["Filament", "The thin stalk of the stamen. It holds the anther up."],
  anther: ["Anther", "Part of the stamen, the male organ. It makes pollen grains that contain the male gametes."],
  stigma: ["Stigma", "The tip of the pistil. It is flat or sticky so it can catch pollen."],
  style: ["Style", "The thin tube that joins the stigma to the ovary."],
  ovary: ["Ovary", "The swollen base of the pistil. It holds ovules, and each ovule has an egg cell (the female gamete)."],
};
const PEEL = [
  "Whole flower. From outside to inside the four whorls are sepals, petals, stamens and pistil.",
  "Sepals removed. Now the petals are the outermost layer.",
  "Petals removed. The stamens (male) surround the pistil.",
  "Stamens removed. Only the pistil (female) is left in the centre.",
];

function Part({ id, sel, pick, gone, children }) {
  return (
    <g className={`t112-part${sel === id ? " is-sel" : ""}${gone ? " gone" : ""}`} role="button"
      tabIndex={gone ? -1 : 0} aria-label={FPARTS[id][0]} onClick={() => pick(id)}
      onKeyDown={(e) => e.key === "Enter" && pick(id)}>
      {children}
    </g>
  );
}

function FlowerLab() {
  const [sel, setSel] = useState(null);
  const [layers, setLayers] = useState(0);
  const P = { sel, pick: setSel };

  const petalShape = "M172 214C118 202 66 146 80 78C86 54 112 56 126 80C152 118 168 160 172 214Z";
  const backShape = "M176 214C146 170 134 110 150 66C166 90 177 150 178 214Z";
  const mirror = "translate(360 0) scale(-1 1)";

  return (
    <div className="t112-lab">
      <b>Tap a part, or peel the flower</b>
      <svg className="t112-svg" viewBox="0 0 360 270" role="img" aria-label="Longitudinal section of a flower">
        <defs>
          <linearGradient id="t112-petal" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#fce7f3" />
            <stop offset="0.55" stopColor="#f9a8d4" />
            <stop offset="1" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id="t112-petal-back" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#fbcfe8" />
            <stop offset="1" stopColor="#db2777" />
          </linearGradient>
          <linearGradient id="t112-sepalg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#86efac" />
            <stop offset="1" stopColor="#16a34a" />
          </linearGradient>
          <radialGradient id="t112-ovaryg" cx="38%" cy="32%" r="75%">
            <stop offset="0" stopColor="#f0fdf4" />
            <stop offset="1" stopColor="#4ade80" />
          </radialGradient>
          <radialGradient id="t112-antherg" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fef08a" />
            <stop offset="1" stopColor="#f59e0b" />
          </radialGradient>
          <radialGradient id="t112-stigg" cx="40%" cy="30%" r="80%">
            <stop offset="0" stopColor="#fbcfe8" />
            <stop offset="1" stopColor="#be185d" />
          </radialGradient>
          <linearGradient id="t112-styleg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#bbf7d0" />
            <stop offset="1" stopColor="#4ade80" />
          </linearGradient>
        </defs>

        {/* stem + receptacle */}
        <path d="M180 270V232" stroke="#4d7c0f" strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M178 270V240" stroke="#84cc16" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
        <ellipse cx="180" cy="230" rx="17" ry="9" fill="#65a30d" stroke="#3f6212" strokeWidth="1.5" />

        <Part id="petal" gone={layers >= 2} {...P}>
          <path d={backShape} fill="url(#t112-petal-back)" stroke="#9d174d" strokeWidth="1.5" />
          <g transform={mirror}>
            <path d={backShape} fill="url(#t112-petal-back)" stroke="#9d174d" strokeWidth="1.5" />
          </g>
          <path d={petalShape} fill="url(#t112-petal)" stroke="#be185d" strokeWidth="2" />
          <path d="M168 208C128 176 98 128 90 84" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
          <path d="M170 210C140 170 116 130 108 92" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.35" />
          <g transform={mirror}>
            <path d={petalShape} fill="url(#t112-petal)" stroke="#be185d" strokeWidth="2" />
            <path d="M168 208C128 176 98 128 90 84" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
            <path d="M170 210C140 170 116 130 108 92" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.35" />
          </g>
        </Part>

        <Part id="filament" gone={layers >= 3} {...P}>
          <path d="M172 214C150 190 140 150 142 118" fill="none" stroke="#d1d5db" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M188 214C210 190 220 150 218 118" fill="none" stroke="#d1d5db" strokeWidth="4.5" strokeLinecap="round" />
        </Part>

        <Part id="anther" gone={layers >= 3} {...P}>
          {[142, 218].map((x) => (
            <g key={x}>
              <ellipse cx={x - 4} cy="104" rx="6.5" ry="15" fill="url(#t112-antherg)" stroke="#92400e" strokeWidth="1.5" transform={`rotate(-6 ${x} 104)`} />
              <ellipse cx={x + 4} cy="104" rx="6.5" ry="15" fill="url(#t112-antherg)" stroke="#92400e" strokeWidth="1.5" transform={`rotate(6 ${x} 104)`} />
              {[[x - 8, 92], [x + 9, 96], [x - 11, 106]].map(([px, py]) => (
                <circle key={`${px}-${py}`} cx={px} cy={py} r="1.8" fill="#fde047" />
              ))}
            </g>
          ))}
        </Part>

        <Part id="style" {...P}>
          <path d="M176.5 86L183.5 86L185 190L175 190Z" fill="url(#t112-styleg)" stroke="#15803d" strokeWidth="1.8" strokeLinejoin="round" />
        </Part>

        <Part id="ovary" {...P}>
          <path d="M180 168C146 172 142 226 180 228C218 226 214 172 180 168Z" fill="url(#t112-ovaryg)" stroke="#15803d" strokeWidth="2" />
          {[[170, 196], [190, 196], [180, 212]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <ellipse cx={x} cy={y} rx="6" ry="7" fill="#fde68a" stroke="#a16207" strokeWidth="1.2" />
              <circle cx={x - 1.5} cy={y - 2} r="1.6" fill="#fff" opacity="0.8" />
            </g>
          ))}
        </Part>

        <Part id="stigma" {...P}>
          <ellipse cx="180" cy="80" rx="15" ry="8" fill="url(#t112-stigg)" stroke="#9d174d" strokeWidth="1.8" />
          {[168, 180, 192].map((x) => (
            <circle key={x} cx={x} cy="74" r="5" fill="url(#t112-stigg)" stroke="#9d174d" strokeWidth="1.4" />
          ))}
          <circle cx="177" cy="72" r="1.5" fill="#fff" opacity="0.85" />
        </Part>

        <Part id="sepal" gone={layers >= 1} {...P}>
          <path d="M178 232C138 246 96 236 74 204C118 202 158 210 178 232Z" fill="url(#t112-sepalg)" stroke="#15803d" strokeWidth="2" />
          <path d="M170 228C140 222 112 214 90 206" fill="none" stroke="#14532d" strokeWidth="1.2" opacity="0.5" />
          <g transform={mirror}>
            <path d="M178 232C138 246 96 236 74 204C118 202 158 210 178 232Z" fill="url(#t112-sepalg)" stroke="#15803d" strokeWidth="2" />
            <path d="M170 228C140 222 112 214 90 206" fill="none" stroke="#14532d" strokeWidth="1.2" opacity="0.5" />
          </g>
        </Part>
      </svg>

      <Chips items={Object.keys(FPARTS).map((k) => [k, FPARTS[k][0]])} value={sel} onPick={setSel} />
      <div className="t112-feedback correct" aria-live="polite">
        {sel ? <><b>{FPARTS[sel][0]}.</b> {FPARTS[sel][1]}</> : PEEL[layers]}
      </div>
      <div className="t112-btns">
        <button type="button" className="t112-btn" disabled={layers === 3} onClick={() => { setLayers(layers + 1); setSel(null); }}>🧅 Peel a layer</button>
        <button type="button" className="t112-btn ghost" onClick={() => { setLayers(0); setSel(null); }}>Put it back</button>
      </div>
      {sel && <div className="t112-feedback correct">{PEEL[layers]}</div>}
    </div>
  );
}
function SlideFlower() {
  return (
    <div className="t112-section">
      <h2>11.2.2 Sexual reproduction in flowering plants</h2>
      <p>Flowering plants, or <b>angiosperms</b>, are the most diverse plants on Earth. Leaves make food, roots absorb water and stems give support. Flowers are the <b>reproductive organs</b>, and their colour and fragrance help them do that job.</p>
      <FlowerLab />
      <div className="t112-callout good">
        <b>Male and female</b>
        The <b>stamen</b> (anther + filament) is the male part. The <b>pistil</b> (stigma + style + ovary) is the female part. A flower with all four whorls is a complete flower.
      </div>
      <div className="t112-callout">
        <b>Activity 11.5 · Let us explore</b>
        Collect different flowers, look at each part from the outer whorl to the inner one, and note in a table which parts are present. Do all flowers have all four parts? Guess the function of each part too.
      </div>
    </div>
  );
}

/* ================= SLIDE 4 : Pea plant detective (Activity 11.6) ================= */
const TREATS = [
  ["Flower bud, wrapped in muslin", { bud: true, stamens: true, bag: true }, true, "Its own pollen reached its own stigma inside the bag (self-pollination), so a pod formed."],
  ["Flower bud, stamens removed, wrapped", { bud: true, stamens: false, bag: true }, false, "Without stamens, no pollen could reach the stigma. No fruit formed."],
  ["Open flower, stamens removed, wrapped", { bud: false, stamens: false, bag: true }, true, "Pollen had already reached the stigma before the flower opened, so removing the stamens was too late. A pod still formed."],
  ["Open flower, wrapped", { bud: false, stamens: true, bag: true }, true, "Its own pollen pollinated it inside the bag. A pod formed."],
  ["Open flower, not wrapped", { bud: false, stamens: true, bag: false }, true, "Pollen from its own anthers, or brought by insects, reached the stigma. A pod formed."],
];

function PeaScene({ cfg, fruit, waited }) {
  const { bud, stamens, bag } = cfg;
  return (
    <svg className="t112-svg" viewBox="0 0 360 210" role="img" aria-label="Pea flower experiment">
      <path d="M100 205V118" className="t112-stem" />
      <path d="M100 170q-30-4-38-26 26-2 38 26ZM100 150q30-4 38-26-26-2-38 26Z" fill="#4caf50" />
      {!waited && (bud
        ? <path d="M100 120C84 100 86 72 100 54C114 72 116 100 100 120Z" fill="#d8b4fe" stroke="#7e22ce" strokeWidth="2" />
        : <>
          <ellipse cx="100" cy="66" rx="24" ry="26" fill="#c084fc" stroke="#7e22ce" strokeWidth="2" />
          <ellipse cx="78" cy="94" rx="14" ry="20" fill="#e9d5ff" stroke="#7e22ce" strokeWidth="2" transform="rotate(20 78 94)" />
          <ellipse cx="122" cy="94" rx="14" ry="20" fill="#e9d5ff" stroke="#7e22ce" strokeWidth="2" transform="rotate(-20 122 94)" />
          <ellipse cx="100" cy="108" rx="12" ry="9" fill="#fce7f3" stroke="#7e22ce" strokeWidth="2" />
        </>)}
      {waited && fruit && <g className="t112-grow">
        <ellipse cx="100" cy="92" rx="10" ry="40" fill="#65a30d" stroke="#3f6212" strokeWidth="2" />
        {[68, 84, 100, 116].map((y) => <circle key={y} cx="100" cy={y} r="4" fill="#bef264" />)}
      </g>}
      {waited && !fruit && <g className="t112-grow">
        <path d="M100 118q-14 4-18 16M100 118q12 6 14 18" stroke="#92400e" strokeWidth="3" fill="none" strokeLinecap="round" />
        <text x="100" y="160">withered</text>
      </g>}
      {bag && <g>
        <rect x="58" y="40" width="84" height="102" rx="26" fill="#fff" fillOpacity="0.55" stroke="#64748b" strokeWidth="2" strokeDasharray="5 3" />
        <path d="M84 142h32" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
      </g>}
      <text x="100" y="26">{bag ? "Muslin bag" : "Open to insects"}</text>

      <circle cx="268" cy="100" r="76" fill="#fdf8e7" stroke="#111827" strokeWidth="6" />
      <path d="M268 70V126" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="268" cy="64" rx="11" ry="6" fill="#ec4899" stroke="#9d174d" />
      <ellipse cx="268" cy="140" rx="20" ry="24" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
      {[[261, 136], [275, 136], [268, 150]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="4" fill="#fde68a" stroke="#a16207" />)}
      {stamens
        ? [-1, 1].map((d) => (
          <g key={d}>
            <path d={`M268 126Q${268 + d * 26} 112 ${268 + d * 34} 84`} fill="none" stroke="#9ca3af" strokeWidth="3" />
            <ellipse cx={268 + d * 34} cy="76" rx="8" ry="12" fill="#f59e0b" stroke="#92400e" />
          </g>))
        : <text x="268" y="92" className="t112-big">✂️</text>}
      {waited && fruit && [0, 1, 2, 3].map((i) => <circle key={i} cx={262 + i * 4} cy="57" r="2.5" fill="#facc15" stroke="#a16207" />)}
      <text x="268" y="196">Inside the flower</text>
    </svg>
  );
}

function PeaLab() {
  const [sel, setSel] = useState(0);
  const [guess, setGuess] = useState(Array(5).fill(null));
  const [waited, setWaited] = useState(Array(5).fill(false));
  const [name, cfg, fruit, why] = TREATS[sel];
  const set = (arr, fn, v) => fn(arr.map((x, i) => (i === sel ? v : x)));
  const right = guess[sel] === (fruit ? "y" : "n");
  const all = waited.every(Boolean);

  return (
    <div className="t112-lab">
      <b>Activity 11.6 · Which flowers become pods?</b>
      <Chips items={TREATS.map((_, i) => [i, `Treatment ${i + 1}`])} value={sel} onPick={setSel} />
      <PeaScene cfg={cfg} fruit={fruit} waited={waited[sel]} />
      <div className="t112-callout"><b>{name}</b>Make a guess, then wait 10 days.</div>
      <Chips items={[["y", "🫛 Fruit forms"], ["n", "No fruit"]]} value={guess[sel]}
        onPick={(v) => !waited[sel] && set(guess, setGuess, v)} />
      <div className={`t112-feedback ${waited[sel] && !right ? "try-again" : "correct"}`} aria-live="polite">
        {waited[sel] ? `${right ? "✅ Good guess! " : "❌ Not quite. "}${why}` : "Pick your guess, then press Wait."}
      </div>
      <div className="t112-btns">
        <button type="button" className="t112-btn" disabled={guess[sel] === null || waited[sel]} onClick={() => set(waited, setWaited, true)}>Wait 10 days ⏳</button>
        <button type="button" className="t112-btn ghost" disabled={sel === 4} onClick={() => setSel(sel + 1)}>Next treatment ➜</button>
        <button type="button" className="t112-btn ghost" onClick={() => { setSel(0); setGuess(Array(5).fill(null)); setWaited(Array(5).fill(false)); }}>Start again</button>
      </div>
      <b>Table 11.2 · Fruit formation</b>
      <div className="t112-table">
        {TREATS.map(([n, , f], i) => (
          <button key={n} type="button" className={`t112-row${i === sel ? " is-on" : ""}`} onClick={() => setSel(i)}>
            <span>{i + 1}. {n}</span><b>{waited[i] ? (f ? "Yes" : "No") : "?"}</b>
          </button>
        ))}
      </div>
      {all && <div className="t112-callout good">
        <b>What can we infer?</b>
        Fruits formed everywhere except where the stamens were removed from the bud. So the transfer of pollen from the anther to the stigma (<b>pollination</b>) is necessary for fruit formation.
      </div>}
    </div>
  );
}

function SlidePea() {
  return (
    <div className="t112-section">
      <h2>Pea plant detective</h2>
      <p>The male part of a flower makes pollen, and the female part holds the ovules. But what is needed to make a fruit? Run the experiment on pea (<i>matar</i>) flowers and find out.</p>
      <PeaLab />
    </div>
  );
}

/* ================= SLIDE 5 : Pollination ================= */
function SelfCross() {
  const [m, setM] = useState("self");
  const path = m === "self" ? "M132 82C154 36 122 34 111 64" : "M132 82C170 14 230 14 259 64";
  return (
    <div className="t112-lab">
      <b>Where does the pollen go?</b>
      <Chips items={[["self", "Self-pollination"], ["cross", "Cross-pollination"]]} value={m} onPick={setM} />
      <svg key={m} className="t112-svg" viewBox="0 0 360 210" role="img" aria-label={`${m} pollination`}>
        <g opacity={m === "self" ? 0.3 : 1}><Bloom x={260} y={130} hue="#bfdbfe" edge="#1d4ed8" /></g>
        <Bloom x={110} y={130} />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} r="3.5" fill="#facc15" stroke="#a16207">
            <animateMotion dur="2.4s" begin={`${i * 0.45}s`} repeatCount="indefinite" path={path} />
          </circle>
        ))}
        <text x={m === "self" ? 120 : 195} y="18">{m === "self" ? "Same flower" : "Another flower of the same kind"}</text>
      </svg>
      <div className="t112-feedback correct" aria-live="polite">
        {m === "self"
          ? "Self-pollination: pollen moves from the anther to the stigma of the same flower, or another flower of the same plant."
          : "Cross-pollination: pollen moves from the anther of one flower to the stigma of a flower on another plant of the same kind."}
      </div>
    </div>
  );
}

const AGENTS = [
  ["wind", "🌬 Wind", "Wheat, maize and rice are wind-pollinated. Their pollen is light, small and made in large numbers, and the stigma is long and feathery to trap it."],
  ["insect", "🐝 Insects", "Bees and butterflies come for bright petals, nectar and fragrance. The pollen grains are large and sticky, so they cling to the insect's body, and the stigma is sticky too."],
  ["bird", "🐦 Birds", "Some flowers, such as coral tree and hibiscus, are pollinated by birds like the Indian white-eye and sunbirds."],
  ["water", "💧 Water", "In aquatic plants such as Vallisneria and Hydrilla, water currents carry the pollen from one flower to another."],
];

/* ---------- shared flower for the insect scene ---------- */
function Daisy({ x, y, hue, edge, core = "#fbbf24" }) {
  return (
    <g>
      <path d={`M${x} ${y}V166`} stroke="#4d7c0f" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d={`M${x} 142q-28-2-34-24 24 0 34 24Z`} fill="#4ade80" stroke="#15803d" />
      <g transform={`translate(${x} ${y})`}>
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse key={i} cy="-17" rx="7.5" ry="15" fill={hue} stroke={edge} strokeWidth="1.2"
            transform={`rotate(${i * 40})`} />
        ))}
        <circle r="10" fill={core} stroke="#92400e" strokeWidth="1.5" />
        {[[-3, -3], [3, -2], [0, 3], [-4, 2]].map(([a, b]) => (
          <circle key={a + "" + b} cx={a} cy={b} r="1.4" fill="#92400e" opacity="0.6" />
        ))}
      </g>
    </g>
  );
}

function WindArt() {
  const anthers = [[58, 74], [82, 76], [60, 90], [80, 92]];

  const branches = [[276, 72], [290, 64], [304, 72]];
  const barbs = [];
  branches.forEach(([ex, ey], b) => {
    [0.3, 0.5, 0.7, 0.9].forEach((t, j) => {
      const px = 290 + (ex - 290) * t;
      const py = 98 + (ey - 98) * t;
      barbs.push(
        <path key={`${b}-${j}`} d={`M${px} ${py}l-6 -3M${px} ${py}l6 -3`}
          stroke="#ec4899" strokeWidth="1.3" strokeLinecap="round" fill="none" />
      );
    });
  });

  const grains = Array.from({ length: 15 }, (_, i) => {
    const [sx, sy] = anthers[i % 4];
    const hit = i % 5 === 0;
    const ex = hit ? 290 : 150 + ((i * 53) % 190);
    const ey = hit ? 78 : 160;
    const d = hit
      ? `M${sx} ${sy}C${sx + 80} ${sy - 36} 220 ${ey - 24} ${ex} ${ey}`
      : `M${sx} ${sy}C${sx + 60} ${sy - 28} ${ex - 40} ${sy + 6} ${ex} ${ey}`;
    const dur = `${3 + (i % 3) * 0.5}s`;
    return { d, dur, begin: `${(i * 0.35).toFixed(2)}s`, hit };
  });

  return (
    <>
      <defs>
        <linearGradient id="t112-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#f0f9ff" />
        </linearGradient>
      </defs>
      <rect width="360" height="180" fill="url(#t112-sky)" />
      <path d="M0 152Q90 138 180 150T360 148V180H0Z" fill="#9bb07a" />

      {/* wind arrows */}
      {[52, 78, 104].map((y, i) => (
        <g key={y} opacity="0.75">
          <path d="M0 0q20-8 40 0t40 0M80 0l-7-4M80 0l-7 4" fill="none" stroke="#64748b"
            strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <animateTransform attributeName="transform" type="translate" values={`-90 ${y};400 ${y}`}
            dur="3.6s" begin={`${i * 1.1}s`} repeatCount="indefinite" />
        </g>
      ))}

      {/* male plant */}
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-2 70 165;2 70 165;-2 70 165"
          dur="2.4s" repeatCount="indefinite" />
        <path d="M70 165V62" stroke="#4d7c0f" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M70 140q-26-4-34 16M70 118q24-4 32 14" fill="none" stroke="#65a30d" strokeWidth="3.5" strokeLinecap="round" />
        {anthers.map(([x, y]) => (
          <g key={x + "" + y}>
            <path d={`M70 62Q${x} 62 ${x} ${y - 6}`} fill="none" stroke="#a3a35a" strokeWidth="1.5" />
            <ellipse cx={x} cy={y} rx="3.5" ry="7" fill="#facc15" stroke="#a16207" strokeWidth="1.2" />
          </g>
        ))}
      </g>

      {/* female plant */}
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-1.5 290 165;1.5 290 165;-1.5 290 165"
          dur="2.8s" repeatCount="indefinite" />
        <path d="M290 165V106" stroke="#4d7c0f" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M290 140q-26-4-34 16M290 128q24-4 32 14" fill="none" stroke="#65a30d" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="290" cy="100" rx="9" ry="7" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
        {branches.map(([ex, ey]) => (
          <path key={ex} d={`M290 98L${ex} ${ey}`} stroke="#ec4899" strokeWidth="2" strokeLinecap="round" fill="none" />
        ))}
        {barbs}
      </g>

      {/* pollen */}
      {grains.map((g, i) => (
        <circle key={i} r={g.hit ? 3 : 2.4} fill="#facc15" stroke="#a16207" strokeWidth="0.8" opacity="0">
          <animateMotion dur={g.dur} begin={g.begin} repeatCount="indefinite" path={g.d} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.88;1"
            dur={g.dur} begin={g.begin} repeatCount="indefinite" />
        </circle>
      ))}

      {/* labels */}
      <text x="70" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400e">Anthers (male)</text>
      <text x="280" y="46" textAnchor="middle" fontSize="9" fontWeight="700" fill="#be185d">Feathery stigma (female)</text>
      <text x="180" y="18" textAnchor="middle" fontSize="12" fontWeight="600" fill="#334155">Light pollen blown by the wind</text>
      <text x="180" y="172" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#1e293b">Most grains are lost. Only a few land on the stigma.</text>
    </>
  );
}
/* ---------- INSECT ---------- */
function InsectArt() {
  return (
    <>
      <defs>
        <linearGradient id="t112-sky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0f2fe" /><stop offset="1" stopColor="#fefce8" />
        </linearGradient>
      </defs>
      <rect width="360" height="180" fill="url(#t112-sky2)" />
      <circle cx="320" cy="30" r="14" fill="#fde047" opacity="0.8" />
      <path d="M0 152Q90 138 180 150T360 148V180H0Z" fill="#9bb07a" />

      <Daisy x={80} y={98} hue="#fde68a" edge="#b45309" core="#f59e0b" />
      <Daisy x={280} y={98} hue="#fbcfe8" edge="#be185d" core="#fbbf24" />

      {/* bee flies A -> B -> A, carrying pollen from the flower it just left */}
      <g>
        <animateMotion dur="6s" repeatCount="indefinite"
          path="M80 80C120 14 240 14 280 80C240 44 120 44 80 80Z" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 -2;0 2;0 -2" dur="0.3s" repeatCount="indefinite" />
          <text textAnchor="middle" y="8" fontSize="26">🐝</text>
          <g>
            {[-6, 0, 6].map((dx) => <circle key={dx} cx={dx} cy={14} r="2.4" fill="#facc15" stroke="#a16207" strokeWidth="0.8" />)}
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.05;0.45;0.5;1" dur="6s" repeatCount="indefinite" />
          </g>
          <g>
            {[-6, 0, 6].map((dx) => <circle key={dx} cx={dx} cy={14} r="2.4" fill="#fb923c" stroke="#9a3412" strokeWidth="0.8" />)}
            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.5;0.55;0.95;1" dur="6s" repeatCount="indefinite" />
          </g>
        </g>
      </g>
      <text x="180" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="#334155">The bee carries pollen between flowers</text>
    </>
  );
}

/* ---------- BIRD ---------- */
function BirdArt() {
  return (
    <>
      <defs>
        <linearGradient id="t112-sky3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fed7aa" /><stop offset="1" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id="t112-bird" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0ea5e9" /><stop offset="1" stopColor="#6d28d9" />
        </linearGradient>
        <radialGradient id="t112-hib" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#7f1d1d" /><stop offset="0.35" stopColor="#dc2626" /><stop offset="1" stopColor="#f87171" />
        </radialGradient>
      </defs>
      <rect width="360" height="180" fill="url(#t112-sky3)" />
      <path d="M0 152Q90 138 180 150T360 148V180H0Z" fill="#9bb07a" />

      {/* hibiscus plant */}
      <path d="M272 166V104" stroke="#4d7c0f" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M272 140q-30-6-38-26 28 0 38 26ZM272 128q28-6 36-26-26 0-36 26Z" fill="#4ade80" stroke="#15803d" />
      <g transform="translate(274 98)">
        {Array.from({ length: 5 }, (_, i) => (
          <ellipse key={i} cy="-20" rx="15" ry="20" fill="url(#t112-hib)" stroke="#991b1b" strokeWidth="1.3"
            transform={`rotate(${i * 72})`} />
        ))}
        <circle r="6" fill="#7f1d1d" />
        <path d="M0 0L-30-6" stroke="#fda4af" strokeWidth="3" strokeLinecap="round" />
        {[[-30, -6], [-27, -10], [-27, -2], [-33, -4]].map(([a, b]) => (
          <circle key={a + "" + b} cx={a} cy={b} r="2.4" fill="#fde047" stroke="#a16207" strokeWidth="0.7" />
        ))}
      </g>

      {/* sunbird: flies in, hovers at the flower, flies off with pollen on its beak */}
      <g>
        <animateTransform attributeName="transform" type="translate"
          values="-150 -50;0 0;0 0;-150 -50" keyTimes="0;0.35;0.75;1" dur="6s" repeatCount="indefinite" />
        <g transform="translate(182 90)">
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 -2;0 2;0 -2" dur="0.5s" repeatCount="indefinite" />
            <path d="M-16 0L-40 8L-38 -2L-42 -8Z" fill="#4c1d95" stroke="#2e1065" strokeWidth="1" />
            <ellipse rx="19" ry="10" fill="url(#t112-bird)" stroke="#1e1b4b" strokeWidth="1.3" />
            <ellipse cx="4" cy="4" rx="12" ry="5" fill="#fde047" opacity="0.9" />
            <circle cx="20" cy="-6" r="8" fill="#0ea5e9" stroke="#1e1b4b" strokeWidth="1.3" />
            <circle cx="23" cy="-8" r="2" fill="#fff" /><circle cx="23.5" cy="-8" r="1" fill="#000" />
            <path d="M27-6Q46-6 58 2" fill="none" stroke="#374151" strokeWidth="2.6" strokeLinecap="round" />
            <g>
              {[[54, 0], [57, 2], [51, -2]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="2" fill="#facc15" stroke="#a16207" strokeWidth="0.6" />)}
              <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.5;0.6;1" dur="6s" repeatCount="indefinite" />
            </g>
            <ellipse cx="-2" cy="-4" rx="15" ry="6" fill="#38bdf8" stroke="#1e1b4b" strokeWidth="1.2">
              <animateTransform attributeName="transform" type="rotate" values="-30 4 -4;22 4 -4;-30 4 -4" dur="0.22s" repeatCount="indefinite" />
            </ellipse>
          </g>
        </g>
      </g>
      <text x="180" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="#334155">A sunbird sips nectar and picks up pollen</text>
    </>
  );
}

/* ---------- WATER ---------- */
function WaterArt() {
  const surface = "M-60 62q15-5 30 0" + "t30 0".repeat(15);
  const grains = Array.from({ length: 7 }, (_, i) => ({
    d: `M${110 + i * 6} 60C${150 + i * 4} ${52 + (i % 3) * 4} ${210} ${64 - (i % 2) * 4} ${284} 58`,
    begin: `${(i * 0.7).toFixed(1)}s`,
  }));
  return (
    <>
      <defs>
        <linearGradient id="t112-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7dd3fc" /><stop offset="1" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      <rect width="360" height="180" fill="#f0f9ff" />
      <path d={`${surface}V180H-60Z`} fill="url(#t112-water)" opacity="0.9">
        <animateTransform attributeName="transform" type="translate" values="0 0;60 0" dur="3s" repeatCount="indefinite" />
      </path>
      <rect y="168" width="360" height="12" fill="#a8a29e" />

      {/* ribbon leaves (Vallisneria) */}
      {[44, 60, 76, 292, 308].map((x, i) => (
        <path key={x} d={`M${x} 170C${x - 10} 140 ${x + 10} 120 ${x} 90`} fill="none" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values={`-4 ${x} 170;4 ${x} 170;-4 ${x} 170`}
            dur="3s" begin={`${-i * 0.5}s`} repeatCount="indefinite" />
        </path>
      ))}

      {/* bubbles */}
      {[30, 120, 200, 250, 330].map((x, i) => (
        <circle key={x} cx={x} r="3" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0">
          <animate attributeName="cy" from="165" to="75" dur="4s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.8;0" dur="4s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* male flower: breaks off, rises, floats on the surface */}
      {[0, 3.5].map((b) => (
        <g key={b} opacity="0">
          <circle r="5" fill="#fff" stroke="#a1a1aa" strokeWidth="1.2" />
          <circle r="2" fill="#facc15" />
          <animateMotion dur="7s" begin={`${b}s`} repeatCount="indefinite"
            path="M60 150C54 110 64 82 72 60C130 54 200 64 262 58" />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.9;1" dur="7s" begin={`${b}s`} repeatCount="indefinite" />
        </g>
      ))}

      {/* pollen drifting on the surface */}
      {grains.map((g, i) => (
        <circle key={i} r="2.4" fill="#facc15" stroke="#a16207" strokeWidth="0.7" opacity="0">
          <animateMotion dur="4s" begin={g.begin} repeatCount="indefinite" path={g.d} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="4s" begin={g.begin} repeatCount="indefinite" />
        </circle>
      ))}

      {/* female flower floating on a long coiled stalk */}
      <path d="M296 60C270 88 322 112 296 140S284 164 296 172" fill="none" stroke="#4d7c0f" strokeWidth="2" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 2;0 0" dur="2s" repeatCount="indefinite" />
        {[[-8, 0], [8, 0], [0, -6]].map(([dx, dy]) => (
          <ellipse key={dx + "" + dy} cx={296 + dx} cy={56 + dy} rx="6" ry="4" fill="#fff" stroke="#be185d" strokeWidth="1.2" />
        ))}
        <circle cx="296" cy="56" r="3" fill="#f472b6" stroke="#9d174d" />
      </g>
      <text x="180" y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill="#334155">Water carries the pollen to the female flower</text>
    </>
  );
}

function Scene({ k }) {
  return (
    <svg key={k} className="t112-svg" viewBox="0 0 360 180" role="img" aria-label={`${k} pollination`}>
      {k === "wind" && <WindArt />}
      {k === "insect" && <InsectArt />}
      {k === "bird" && <BirdArt />}
      {k === "water" && <WaterArt />}
    </svg>
  );
}

function Agents() {
  const [k, setK] = useState("wind");
  return (
    <div className="t112-lab">
      <b>Who carries the pollen?</b>
      <Chips items={AGENTS.map(([id, label]) => [id, label])} value={k} onPick={setK} />
      <Scene k={k} />
      <div className="t112-feedback correct" aria-live="polite">{AGENTS.find((a) => a[0] === k)[2]}</div>
    </div>
  );
}

function SlidePollination() {
  return (
    <div className="t112-section">
      <h2>11.2.3 Pollination: pollen finds the stigma</h2>
      <p>The transfer of pollen from the anther to the stigma is called <b>pollination</b>. It is needed for fruit formation.</p>
      <SelfCross />
      <h3>11.2.4 Pollination strategies and reproductive success</h3>
      <p>Pollen cannot walk, so plants depend on external agents called <b>pollinators</b>: wind, insects, birds or water.</p>
      <Agents />
      <div className="t112-ponder">
        <Flip q="What do you think will happen if pollination does not occur?"
          a="Fertilisation cannot happen, so no seeds or fruits form. The plant cannot make new plants by sexual reproduction." />
      </div>
    </div>
  );
}

/* ================= SLIDE 6 : Pollen numbers (Activity 11.7) ================= */
const KINDS = [
  { id: "wind", name: "Wind-pollinated (maize, wheat)", pollen: 750000, seeds: 125, pr: "5,00,000 – 10,00,000", sr: "50 – 200", col: "#38bdf8" },
  { id: "insect", name: "Insect-pollinated (sunflower)", pollen: 30000, seeds: 900, pr: "20,000 – 40,000", sr: "800 – 1,000", col: "#f59e0b" },
];
const METRICS = {
  pollen: ["Pollen grains per flower", (k) => k.pollen, "Wind-pollinated flowers release about 25 times more pollen."],
  seeds: ["Seeds formed", (k) => k.seeds, "Yet insect-pollinated flowers form about 7 times more seeds."],
  ratio: ["Pollen grains needed per seed", (k) => Math.round(k.pollen / k.seeds), "Wind needs about 6,000 grains for one seed, insects only about 33. Insect pollination wastes far less pollen."],
};

function Compare() {
  const [m, setM] = useState("pollen");
  const [label, get, msg] = METRICS[m];
  const max = Math.max(...KINDS.map(get));
  return (
    <div className="t112-lab">
      <b>Activity 11.7 · Compare the two strategies</b>
      <Chips items={[["pollen", "Pollen"], ["seeds", "Seeds"], ["ratio", "Pollen per seed"]]} value={m} onPick={setM} />
      <b>{label}</b>
      {KINDS.map((k) => (
        <div key={k.id} className="t112-metric">
          <div>{k.name} <small>(range: {m === "seeds" ? k.sr : k.pr})</small></div>
          <div className="t112-track"><div className="t112-hbar" style={{ width: `${Math.max(1.5, (get(k) / max) * 100)}%`, background: k.col }} /></div>
          <b>{inr(get(k))}</b>
        </div>
      ))}
      <div className="t112-feedback correct" aria-live="polite">{msg}</div>
      <small>Numbers use the middle of each range, so they are approximate.</small>
    </div>
  );
}

const GRAINS = Array.from({ length: 36 }, (_, i) => ({ x: i === 9 ? 176 : i === 24 ? 186 : 10 + ((i * 97) % 340), d: (i % 12) * 0.18 }));

function Catch() {
  const [m, setM] = useState("wind");
  const [run, setRun] = useState(0);
  const hits = GRAINS.filter((g) => Math.abs(g.x - 180) < 12).length;
  return (
    <div className="t112-lab">
      <b>Catch the pollen</b>
      <Chips items={[["wind", "🌬 Wind"], ["insect", "🐝 Insect"]]} value={m} onPick={(v) => { setM(v); setRun(run + 1); }} />
      <svg key={m + run} className="t112-svg" viewBox="0 0 360 190" role="img" aria-label="Pollen falling towards a stigma">
        <path d="M180 190V148" className="t112-stem" />
        <ellipse cx="180" cy="140" rx="12" ry="7" fill="#ec4899" stroke="#9d174d" />
        {m === "wind"
          ? GRAINS.map((g, i) => {
            const hit = Math.abs(g.x - 180) < 12;
            return (
              <circle key={i} cx={g.x} cy="8" r="3.5" fill="#facc15" stroke="#a16207">
                <animate attributeName="cy" from="8" to={hit ? 130 : 178} begin={`${g.d}s`} dur="2s" fill="freeze" />
                {!hit && <animate attributeName="opacity" from="1" to="0.25" begin={`${g.d}s`} dur="2s" fill="freeze" />}
              </circle>
            );
          })
          : <>
            <text style={{ fontSize: 28 }}>
              <animateMotion dur="2s" fill="freeze" path="M40 20C100 10 150 60 180 100" />🐝
            </text>
            {Array.from({ length: 8 }, (_, i) => (
              <circle key={i} cx={168 + (i % 4) * 8} cy={132 - Math.floor(i / 4) * 6} r="3.5" fill="#facc15" stroke="#a16207" opacity="0">
                <animate attributeName="opacity" from="0" to="1" begin="2s" dur="0.4s" fill="freeze" />
              </circle>
            ))}
          </>}
      </svg>
      <div className="t112-feedback correct" aria-live="polite">
        {m === "wind"
          ? `${GRAINS.length} grains drifted down, but only ${hits} landed on the stigma. Most were lost.`
          : "The bee carried 8 grains straight to the stigma, so very few grains are wasted."}
      </div>
      <button type="button" className="t112-btn" onClick={() => setRun(run + 1)}>Release again ↻</button>
    </div>
  );
}

function SlideNumbers() {
  return (
    <div className="t112-section">
      <h2>Pollen numbers: a game of chance</h2>
      <p>Different pollination strategies give different results. Look at the approximate numbers for pollen made and seeds formed.</p>
      <Compare />
      <Catch />
      <div className="t112-ponder">
        <Flip q="Why can making a very large number of pollen grains still be an effective strategy?"
          a="In wind pollination most grains are blown away and never reach a stigma. Making huge numbers raises the chance that some land on a stigma of the right kind, so enough seeds still form." />
      </div>
    </div>
  );
}

/* ================= SLIDE 7 : Fertilisation and seeds ================= */
const FERT = [
  "A pollen grain of the right kind lands on the sticky stigma.",
  "The pollen grain makes a pollen tube. It grows down through the style.",
  "The tube reaches the ovule and the male germ cells slip inside.",
  "A male gamete fuses with the egg cell. This is fertilisation, and the fertilised egg is a zygote.",
  "The zygote grows into an embryo. The ovule becomes a seed and the ovary becomes a fruit.",
];

/* label with a thin leader line */
function PLbl({ x, y, to, left, children }) {
  return (
    <g>
      <line x1={left ? x + 3 : x - 3} y1={y - 3.5} x2={to[0]} y2={to[1]} stroke="#64748b" strokeWidth="0.9" />
      <text x={x} y={y} style={{ textAnchor: left ? "end" : "start", fontSize: 10.5, fontWeight: 700 }}>{children}</text>
    </g>
  );
}

/* pollen tube segment that grows when `grow` is true */
function PTube({ d, grow, delay = 0, dur = 1.6 }) {
  return (
    <path d={d} pathLength="1" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round"
      strokeDasharray="1 2" strokeDashoffset={grow ? 1 : 0}>
      {grow && <animate attributeName="stroke-dashoffset" from="1" to="0" dur={`${dur}s`} begin={`${delay}s`} fill="freeze" />}
    </path>
  );
}

function PistilLab() {
  const [s, setS] = useState(0);
  const seed = s >= 4;

  return (
    <div className="t112-lab">
      <b>Follow the pollen grain · Fig. 11.14 and 11.15</b>
      <Chips items={FERT.map((_, i) => [i, `${i + 1}`])} value={s} onPick={setS} />
      <svg key={s} className="t112-svg" viewBox="0 0 360 290" role="img" aria-label="Pollen tube and fertilisation">
        <defs>
          <radialGradient id="t112-p-stig" cx="40%" cy="30%" r="85%">
            <stop offset="0" stopColor="#fbcfe8" /><stop offset="1" stopColor="#db2777" />
          </radialGradient>
          <linearGradient id="t112-p-style" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#86efac" /><stop offset="0.5" stopColor="#dcfce7" /><stop offset="1" stopColor="#86efac" />
          </linearGradient>
          <radialGradient id="t112-p-ovary" cx="35%" cy="30%" r="85%">
            <stop offset="0" stopColor="#ecfccb" /><stop offset="1" stopColor="#84cc16" />
          </radialGradient>
          <radialGradient id="t112-p-fruit" cx="35%" cy="30%" r="85%">
            <stop offset="0" stopColor="#fed7aa" /><stop offset="1" stopColor="#f97316" />
          </radialGradient>
          <linearGradient id="t112-p-ovule" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fde68a" /><stop offset="1" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* stalk */}
        <path d="M180 270V290" stroke="#4d7c0f" strokeWidth="9" strokeLinecap="round" fill="none" />

        {/* ovary + ovule (swells into fruit and seed in step 5) */}
        <g transform="translate(180 214)">
          <g>
            {s === 4 && <animateTransform attributeName="transform" type="scale" from="1" to="1.12" dur="1s" fill="freeze" />}
            <g transform="translate(-180 -214)">
              {/* ovary wall and cavity */}
              <path d="M172 152C122 160 110 270 180 278C250 270 238 160 188 152Z"
                fill={seed ? "url(#t112-p-fruit)" : "url(#t112-p-ovary)"} stroke={seed ? "#c2410c" : "#4d7c0f"} strokeWidth="2.5" />
              <path d="M175 162C136 170 128 262 180 268C232 262 224 170 185 162Z"
                fill={seed ? "#ffedd5" : "#f7fee7"} stroke={seed ? "#fb923c" : "#a3e635"} strokeWidth="1" />

              {/* stalk of the ovule */}
              <path d="M180 256V269" stroke="#a16207" strokeWidth="5" strokeLinecap="round" />

              {/* ovule / seed */}
              <ellipse cx="180" cy="222" rx="28" ry="38"
                fill={seed ? "#a16207" : "url(#t112-p-ovule)"} stroke={seed ? "#451a03" : "#a16207"} strokeWidth="2" />
              {!seed && <ellipse cx="180" cy="186" rx="5" ry="4" fill="#f7fee7" />}

              {!seed && <>
                <ellipse cx="180" cy="224" rx="20" ry="30" fill="#fef3c7" stroke="#d97706" strokeWidth="0.9" />
                <ellipse cx="180" cy="224" rx="13" ry="20" fill="#fffbeb" stroke="#b45309" strokeWidth="1" />
                {/* synergids */}
                <g opacity={s >= 3 ? 0.35 : 1}>
                  <circle cx="173" cy="209" r="3.6" fill="#fde68a" stroke="#a16207" strokeWidth="0.8" />
                  <circle cx="187" cy="209" r="3.6" fill="#fde68a" stroke="#a16207" strokeWidth="0.8" />
                </g>
                {/* egg cell, or zygote after fertilisation */}
                {s < 3
                  ? <><circle cx="180" cy="217" r="5.5" fill="#fff" stroke="#a16207" strokeWidth="1.3" /><circle cx="180" cy="217" r="2" fill="#f59e0b" /></>
                  : <><circle cx="180" cy="217" r="6.5" fill="#fdba74" stroke="#c2410c" strokeWidth="1.5" /><circle cx="180" cy="217" r="3" fill="#7c3aed" /></>}
                {/* central cell nuclei and antipodals */}
                <circle cx="177" cy="228" r="2.2" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="0.6" />
                <circle cx="183" cy="228" r="2.2" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="0.6" />
                {[[173, 239], [180, 241], [187, 239]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.8" fill="#fde68a" stroke="#a16207" strokeWidth="0.6" />)}
              </>}

              {/* embryo inside the seed */}
              {seed && <>
                <path d="M180 200C164 202 162 228 178 236C178 224 180 212 180 200Z" fill="#bef264" stroke="#4d7c0f" strokeWidth="1.2" />
                <path d="M180 200C196 202 198 228 182 236C182 224 180 212 180 200Z" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.2" />
                <path d="M180 236V248" stroke="#84cc16" strokeWidth="3.5" strokeLinecap="round" />
              </>}
            </g>
          </g>
        </g>

        {/* fertilisation flash and sperm nucleus (step 4) */}
        {s === 3 && <>
          <circle cx="180" cy="217" r="4" fill="none" stroke="#38bdf8" strokeWidth="2">
            <animate attributeName="r" from="4" to="20" dur="1s" fill="freeze" />
            <animate attributeName="opacity" from="0.9" to="0" dur="1s" fill="freeze" />
          </circle>
        </>}

        {/* stigma, style, tube and pollen grain (fade as the flower withers) */}
        <g opacity={seed ? 0.4 : 1}>
          {/* style with a central canal */}
          <path d="M169 64L191 64L187 158L173 158Z" fill="url(#t112-p-style)" stroke="#15803d" strokeWidth="2" strokeLinejoin="round" />
          <rect x="175" y="64" width="10" height="94" fill="#bbf7d0" opacity="0.8" />

          {/* stigma with sticky papillae */}
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx={155 + i * 5.6} cy={46 + Math.abs(i - 4.5) * 1.8} rx="2.6" ry="5"
              fill="#f9a8d4" stroke="#be185d" strokeWidth="0.8" />
          ))}
          <path d="M152 66C150 50 164 44 180 44C196 44 210 50 208 66C196 62 164 62 152 66Z"
            fill="url(#t112-p-stig)" stroke="#9d174d" strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="168" cy="52" rx="8" ry="2.6" fill="#fff" opacity="0.55" />

          {/* pollen tube */}
          {s >= 1 && <PTube d="M180 42V152" grow={s === 1} />}
          {s >= 2 && <PTube d="M180 152V206" grow={s === 2} dur={1.4} />}

          {/* male germ cells travelling down the tube */}
          {s === 2 && [-3, 3].map((d) => (
            <circle key={d} cx={180 + d} cy="110" r="2.8" fill="#38bdf8" stroke="#075985" strokeWidth="1">
              <animate attributeName="cy" from="110" to="204" dur="2.4s" fill="freeze" />
            </circle>
          ))}

          {/* pollen grain */}
          <g transform="translate(180 34)">
            <g>
              {s === 0 && <animateTransform attributeName="transform" type="translate" from="0 -28" to="0 0" dur="1.2s" fill="freeze" />}
              {Array.from({ length: 10 }, (_, i) => (
                <path key={i} d="M0 -9L0 -12.5" stroke="#a16207" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${i * 36})`} />
              ))}
              <circle r="9" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
              {[[-3, -2], [3, 1], [-1, 4], [2, -4]].map(([x, y]) => <circle key={x + "" + y} cx={x} cy={y} r="1.2" fill="#a16207" opacity="0.7" />)}
            </g>
          </g>
        </g>

        {/* labels */}
        <PLbl x={146} y={30} left to={[172, 33]}>Pollen grain</PLbl>
        <PLbl x={222} y={58} to={[205, 56]}>Stigma</PLbl>
        <PLbl x={160} y={112} left to={[170, 112]}>Style</PLbl>
        {s >= 1 && <PLbl x={204} y={108} to={[181, 108]}>Pollen tube</PLbl>}
        {s === 2 && <PLbl x={262} y={164} to={[184, 198]}>Male germ cells</PLbl>}
        {!seed && <PLbl x={140} y={184} left to={[175, 186]}>Micropyle</PLbl>}
        <PLbl x={100} y={226} left to={[s === 4 ? 148 : 152, 226]}>{seed ? "Seed (ovule)" : "Ovule"}</PLbl>
        <PLbl x={264} y={190} to={[s === 4 ? 246 : 238, 190]}>{seed ? "Fruit (ovary)" : "Ovary"}</PLbl>
        <PLbl x={264} y={238} to={[186, s === 4 ? 224 : 217]}>{seed ? "Embryo" : s === 3 ? "Zygote" : "Egg cell"}</PLbl>
      </svg>
      <div className="t112-feedback correct" aria-live="polite">Step {s + 1}/5 · {FERT[s]}</div>
      <div className="t112-btns">
        <button type="button" className="t112-btn ghost" disabled={s === 0} onClick={() => setS(s - 1)}>← Previous</button>
        <button type="button" className="t112-btn" disabled={s === 4} onClick={() => setS(s + 1)}>Next ➜</button>
        <button type="button" className="t112-btn ghost" onClick={() => setS(0)}>Replay</button>
      </div>
    </div>
  );
}

const SEEDS = [
  ["Madar (Calotropis) seed", "It has a tuft of silky hairs.", 0, "madar", "Light and hairy, so the wind carries it far."],
  ["Dandelion seed", "It has a parachute of fine hairs.", 0, "dandelion", "The parachute lets the wind lift and carry it."],
  ["Coconut", "It has a light, fibrous, waterproof husk.", 1, "coconut", "It floats, so rivers and seas carry it."],
  ["Cocklebur (Xanthium)", "Its fruit has tiny hooks.", 2, "burr", "The hooks cling to fur and clothes, so animals carry it."],
  ["Mango", "It is sweet and juicy with a hard seed inside.", 2, "mango", "Animals eat the fruit and drop the seed somewhere else."],
];
const AG = ["Wind", "Water", "Animals"];



/* ---------- shared gradients (defined once per scene) ---------- */
function SeedDefs() {
  return (
    <defs>
      <linearGradient id="t112-sd-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#f0f9ff" />
      </linearGradient>
      <linearGradient id="t112-sd-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#38bdf8" /><stop offset="1" stopColor="#0369a1" />
      </linearGradient>
      <radialGradient id="t112-sd-coco" cx="35%" cy="30%" r="80%">
        <stop offset="0" stopColor="#b08968" /><stop offset="1" stopColor="#5b3a1e" />
      </radialGradient>
      <radialGradient id="t112-sd-mango" cx="35%" cy="30%" r="85%">
        <stop offset="0" stopColor="#fde047" /><stop offset="0.6" stopColor="#fb923c" /><stop offset="1" stopColor="#dc2626" />
      </radialGradient>
    </defs>
  );
}

/* ---------- the five seeds (origin = centre of the seed) ---------- */
function SeedArt({ k }) {
  if (k === "coconut") {
    return (
      <g>
        <ellipse rx="18" ry="16" fill="url(#t112-sd-coco)" stroke="#3b2412" strokeWidth="1.5" />
        {[-12, -6, 0, 6, 12].map((x) => (
          <path key={x} d={`M${x} -14Q${x * 1.15} 0 ${x} 14`} fill="none" stroke="#3b2412" strokeWidth="0.8" opacity="0.45" />
        ))}
        {[[-4, -1], [4, -1], [0, 6]].map(([x, y]) => <circle key={x + "" + y} cx={x} cy={y} r="2.2" fill="#2a170a" />)}
      </g>
    );
  }
  if (k === "mango") {
    return (
      <g transform="rotate(-20)">
        <path d="M0 -16C14 -16 20 -2 15 10C10 20 -8 22 -14 10C-19 -2 -12 -16 0 -16Z" fill="url(#t112-sd-mango)" stroke="#b45309" strokeWidth="1.3" />
        <path d="M-2 -16Q0 -22 4 -23" stroke="#4d7c0f" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M4 -21Q14 -28 20 -20Q10 -16 4 -21Z" fill="#4ade80" stroke="#15803d" />
        <ellipse cx="-6" cy="-4" rx="3" ry="6" fill="#fff" opacity="0.35" transform="rotate(15 -6 -4)" />
      </g>
    );
  }
  if (k === "burr") {
    return (
      <g>
        {Array.from({ length: 30 }, (_, i) => {
          const a = (i * 2 * Math.PI) / 30;
          const x = 9 * Math.cos(a), y = 13 * Math.sin(a);
          const x2 = x + 8 * Math.cos(a), y2 = y + 8 * Math.sin(a);
          return (
            <g key={i}>
              <path d={`M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`} stroke="#78350f" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx={x2.toFixed(1)} cy={y2.toFixed(1)} r="1.5" fill="#78350f" />
            </g>
          );
        })}
        <ellipse rx="10" ry="14" fill="#a16207" stroke="#78350f" strokeWidth="1.5" />
      </g>
    );
  }
  if (k === "dandelion") {
    return (
      <g>
        {Array.from({ length: 17 }, (_, i) => {
          const a = ((-80 + (160 * i) / 16) * Math.PI) / 180;
          const x = Math.sin(a) * 26, y = -8 - Math.cos(a) * 26;
          return (
            <g key={i}>
              <path d={`M0 -8L${x.toFixed(1)} ${y.toFixed(1)}`} stroke="#94a3b8" strokeWidth="0.9" fill="none" />
              <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="1.1" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.4" />
            </g>
          );
        })}
        <path d="M0 12V-8" stroke="#94a3b8" strokeWidth="1.2" />
        <ellipse cy="-8" rx="2.4" ry="1.6" fill="#64748b" />
        <ellipse cy="18" rx="3.2" ry="7.5" fill="#a16207" stroke="#713f12" strokeWidth="1" />
      </g>
    );
  }
  /* madar */
  return (
    <g>
      {Array.from({ length: 22 }, (_, i) => {
        const a = ((-85 + (170 * i) / 21) * Math.PI) / 180;
        const x = Math.sin(a) * 30, y = 6 - Math.cos(a) * 32;
        const cx = Math.sin(a) * 14, cy = 6 - Math.cos(a) * 22;
        return <path key={i} d={`M0 8Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`} stroke="#94a3b8" strokeWidth="0.9" fill="none" />;
      })}
      <ellipse cy="14" rx="7" ry="10" fill="#8d6e63" stroke="#4e342e" strokeWidth="1.2" />
      <path d="M0 5V23" stroke="#4e342e" strokeWidth="0.8" opacity="0.6" />
    </g>
  );
}

/* ---------- before the person answers: a close-up of the seed ---------- */
function Closeup({ art }) {
  return (
    <>
      <rect width="360" height="170" fill="#f1f5f9" />
      <text x="180" y="22" textAnchor="middle" fontSize="12" fontWeight="600" fill="#334155">Look closely at this seed</text>
      <g>
        <animateTransform attributeName="transform" type="translate" values="180 98;180 92;180 98" dur="2.4s" repeatCount="indefinite" />
        <g transform="scale(1.9)"><SeedArt k={art} /></g>
      </g>
    </>
  );
}

/* ---------- WIND: madar and dandelion ---------- */
function WindSeedScene({ k }) {
  const pod = k === "madar";
  return (
    <>
      <rect width="360" height="170" fill="url(#t112-sd-sky)" />
      <circle cx="322" cy="30" r="13" fill="#fde047" opacity="0.85" />
      <path d="M0 140Q90 122 180 136T360 130V170H0Z" fill="#9bb07a" />
      <path d="M0 154Q100 142 200 152T360 148V170H0Z" fill="#7d9460" />

      {[48, 74, 100].map((y, i) => (
        <g key={y} opacity="0.7">
          <path d="M0 0q16-7 32 0t32 0M64 0l-7-4M64 0l-7 4" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <animateTransform attributeName="transform" type="translate" values={`-80 ${y};400 ${y}`} dur="3.4s" begin={`${i * 1.1}s`} repeatCount="indefinite" />
        </g>
      ))}

      {/* parent plant */}
      <path d="M40 160V114" stroke="#4d7c0f" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M40 142q-16-2-22-14 16-2 22 14ZM40 134q16-2 22-14-16-2-22 14Z" fill="#65a30d" stroke="#3f6212" />
      {pod ? (
        <g transform="translate(40 104) rotate(-15)">
          <ellipse rx="9" ry="15" fill="#86efac" stroke="#15803d" strokeWidth="1.5" />
          <path d="M0 -14Q-4 0 0 14" stroke="#15803d" fill="none" />
          <ellipse cx="3" cy="-6" rx="6" ry="8" fill="#f8fafc" opacity="0.9" />
        </g>
      ) : (
        <g transform="translate(40 104)">
          {Array.from({ length: 18 }, (_, j) => (
            <path key={j} d="M0 0L0 -13" stroke="#cbd5e1" strokeWidth="1.2" transform={`rotate(${j * 20})`} />
          ))}
          <circle r="3" fill="#f1f5f9" />
        </g>
      )}

      {/* the seed rides the wind */}
      <g>
        <animateMotion dur="9s" repeatCount="indefinite" path="M42 98C80 40 130 24 176 52S250 96 284 72S334 100 318 142" />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.92;1" dur="9s" repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-16;16;-16" dur="2.4s" repeatCount="indefinite" />
          <g transform="scale(0.75)"><SeedArt k={k} /></g>
        </g>
      </g>
      <text x="180" y="18" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">The wind lifts the light, hairy seed and carries it away</text>
    </>
  );
}

/* ---------- WATER: coconut ---------- */
function CoconutScene() {
  const wave = "M-60 112q15-6 30 0" + "t30 0".repeat(16);
  return (
    <>
      <rect width="360" height="170" fill="url(#t112-sd-sky)" />
      <rect y="110" width="360" height="60" fill="url(#t112-sd-sea)" />
      <path d={`${wave}V170H-60Z`} fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" opacity="0.75">
        <animateTransform attributeName="transform" type="translate" values="0 0;60 0" dur="3s" repeatCount="indefinite" />
      </path>
      <path d="M0 126Q60 112 112 130L116 170H0Z" fill="#f2d49b" stroke="#d6b078" />

      {/* palm tree */}
      <path d="M52 126Q64 86 50 44" stroke="#92400e" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M54 124Q66 86 52 46" stroke="#b45309" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
      {["M50 44Q24 24 6 40", "M50 44Q30 40 16 62", "M50 44Q76 20 104 36", "M50 44Q74 40 90 62", "M50 44Q46 22 52 8"].map((d) => (
        <path key={d} d={d} stroke="#16a34a" strokeWidth="5" strokeLinecap="round" fill="none" />
      ))}
      {[[44, 51], [57, 50]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill="url(#t112-sd-coco)" stroke="#3b2412" />
      ))}

      {/* splash where it enters the sea */}
      <ellipse cx="124" cy="116" fill="none" stroke="#fff" strokeWidth="2">
        <animate attributeName="rx" values="0;0;16;16" keyTimes="0;0.39;0.5;1" dur="9s" repeatCount="indefinite" />
        <animate attributeName="ry" values="0;0;5;5" keyTimes="0;0.39;0.5;1" dur="9s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0.9;0;0" keyTimes="0;0.39;0.5;1" dur="9s" repeatCount="indefinite" />
      </ellipse>

      {/* coconut: falls, rolls, floats away */}
      <g>
        <animateMotion dur="9s" repeatCount="indefinite" path="M54 52L54 112L100 123L124 114L330 114" />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.03;0.93;1" dur="9s" repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0" dur="1.6s" repeatCount="indefinite" />
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="9s" repeatCount="indefinite" />
            <g transform="scale(0.6)"><SeedArt k="coconut" /></g>
          </g>
        </g>
      </g>
      <text x="180" y="18" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">The waterproof, floating husk lets the sea carry it</text>
    </>
  );
}

/* ---------- ANIMALS (1): cocklebur sticks to a dog ---------- */
function Dog() {
  return (
    <g>
      <path d="M-26 -8Q-36 -20 -32 -26" stroke="#92400e" strokeWidth="4" fill="none" strokeLinecap="round">
        <animateTransform attributeName="transform" type="rotate" values="-12 -26 -8;14 -26 -8;-12 -26 -8" dur="0.5s" repeatCount="indefinite" />
      </path>
      {[-17, -11, 13, 19].map((x, i) => (
        <path key={x} d={`M${x} 6V24`} stroke={i % 2 ? "#78350f" : "#92400e"} strokeWidth="5" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values={`-22 ${x} 6;22 ${x} 6;-22 ${x} 6`} dur="0.7s" begin={i % 2 ? "0s" : "-0.35s"} repeatCount="indefinite" />
        </path>
      ))}
      <ellipse rx="28" ry="12" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
      <ellipse cx="28" cy="-6" rx="10" ry="9" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
      <ellipse cx="37" cy="-2" rx="6" ry="4.5" fill="#d6a06a" stroke="#78350f" />
      <circle cx="42" cy="-4" r="1.8" fill="#111827" />
      <circle cx="30" cy="-9" r="1.6" fill="#111827" />
      <path d="M22 -12Q16 -6 20 2Q26 -2 26 -10Z" fill="#78350f" />
    </g>
  );
}

function BurrScene() {
  return (
    <>
      <rect width="360" height="170" fill="url(#t112-sd-sky)" />
      <path d="M0 138Q90 128 180 136T360 132V170H0Z" fill="#9bb07a" />
      <path d="M0 150Q100 142 200 150T360 146V170H0Z" fill="#7d9460" />

      {/* cocklebur bush covered in burrs */}
      {[[26, 122, 17], [44, 114, 19], [60, 124, 15]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#4d7c0f" stroke="#3f6212" />
      ))}
      {[[30, 112], [48, 106], [56, 122], [22, 128], [40, 126]].map(([x, y]) => (
        <g key={x + "" + y} transform={`translate(${x} ${y}) scale(0.38)`}><SeedArt k="burr" /></g>
      ))}

      {/* dog walks past, a burr hooks onto its back */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-50 116;420 116" dur="9s" repeatCount="indefinite" />
        <Dog />
        <g transform="translate(-6 -12) scale(0.45)" opacity="0">
          <SeedArt k="burr" />
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.2;0.21;0.63;0.64;1" dur="9s" repeatCount="indefinite" />
        </g>
      </g>

      {/* the burr drops off far from the bush */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.63;0.64;1" dur="9s" repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values="240 104;240 104;240 104;244 142;244 142" keyTimes="0;0.63;0.64;0.72;1" dur="9s" repeatCount="indefinite" />
        <g transform="scale(0.45)"><SeedArt k="burr" /></g>
      </g>
      <text x="180" y="18" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">Tiny hooks cling to fur, then the burr drops far away</text>
    </>
  );
}

/* ---------- ANIMALS (2): a bird eats a mango and drops the stone ---------- */
function FruitBird() {
  return (
    <g>
      <path d="M-16 0L-30 6L-28 -2L-32 -7Z" fill="#15803d" stroke="#14532d" />
      <ellipse rx="14" ry="8" fill="#16a34a" stroke="#14532d" strokeWidth="1.2" />
      <circle cx="12" cy="-5" r="6" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.1" />
      <circle cx="14" cy="-6" r="1.4" fill="#fff" /><circle cx="14.4" cy="-6" r="0.7" fill="#000" />
      <path d="M17 -7Q24 -6 21 0Q18 -2 17 -4Z" fill="#fbbf24" stroke="#92400e" strokeWidth="0.9" />
      <ellipse cx="-2" cy="-3" rx="10" ry="5" fill="#22c55e" stroke="#14532d" strokeWidth="1">
        <animateTransform attributeName="transform" type="rotate" values="-35 -2 -3;25 -2 -3;-35 -2 -3" dur="0.3s" repeatCount="indefinite" />
      </ellipse>
    </g>
  );
}

function MangoScene() {
  return (
    <>
      <rect width="360" height="170" fill="url(#t112-sd-sky)" />
      <path d="M0 140Q90 128 180 138T360 132V170H0Z" fill="#9bb07a" />
      <path d="M0 154Q100 144 200 152T360 148V170H0Z" fill="#7d9460" />

      {/* mango tree */}
      <path d="M52 150V84" stroke="#78350f" strokeWidth="10" strokeLinecap="round" fill="none" />
      {[[52, 52, 30], [26, 68, 22], [80, 66, 24], [52, 74, 24]].map(([x, y, r]) => (
        <circle key={x + "" + y} cx={x} cy={y} r={r} fill="#3f8f3a" stroke="#2f6f2c" />
      ))}
      {[[30, 96], [74, 96], [52, 104]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(0.5)`}><SeedArt k="mango" /></g>
      ))}

      {/* bird flies off with a mango */}
      <g>
        <animateMotion dur="10s" repeatCount="indefinite" path="M62 72L262 58L390 22" />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.03;0.95;1" dur="10s" repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="0.6s" repeatCount="indefinite" />
          <FruitBird />
          <g transform="translate(2 14) scale(0.4)">
            <SeedArt k="mango" />
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.6;0.61;1" dur="10s" repeatCount="indefinite" />
          </g>
        </g>
      </g>

      {/* it eats the fruit and drops the stone far away */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.6;0.61;1" dur="10s" repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values="262 70;262 70;262 70;266 140;266 140" keyTimes="0;0.6;0.61;0.7;1" dur="10s" repeatCount="indefinite" />
        <ellipse rx="6" ry="9.5" fill="#d6b98c" stroke="#7c5a2b" strokeWidth="1.2" />
        <path d="M-3 -6V6M0 -7V7M3 -6V6" stroke="#7c5a2b" strokeWidth="0.6" opacity="0.6" />
      </g>

      {/* a seedling grows where it landed */}
      <g transform="translate(266 138)">
        <g>
          <animateTransform attributeName="transform" type="scale" values="1 0;1 0;1 1;1 1" keyTimes="0;0.78;0.95;1" dur="10s" repeatCount="indefinite" />
          <path d="M0 0V-20" stroke="#4d7c0f" strokeWidth="3" strokeLinecap="round" />
          <path d="M0 -14Q-12 -16 -14 -26Q-4 -24 0 -14Z" fill="#4ade80" stroke="#15803d" />
          <path d="M0 -18Q12 -20 14 -30Q4 -28 0 -18Z" fill="#4ade80" stroke="#15803d" />
        </g>
      </g>
      <text x="180" y="18" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">Animals eat the fruit and drop the seed somewhere else</text>
    </>
  );
}

function Dispersal() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [name, clue, right, art, why] = SEEDS[i];

  return (
    <div className="t112-lab">
      <b>Seeds on the move · how will this seed travel?</b>
      <svg key={`${i}-${pick}`} className="t112-svg" viewBox="0 0 360 170" role="img" aria-label={name}>
        <SeedDefs />
        {pick === null && <Closeup art={art} />}
        {pick !== null && (art === "madar" || art === "dandelion") && <WindSeedScene k={art} />}
        {pick !== null && art === "coconut" && <CoconutScene />}
        {pick !== null && art === "burr" && <BurrScene />}
        {pick !== null && art === "mango" && <MangoScene />}
      </svg>
      <div className="t112-callout"><b>{name}</b>{clue}</div>
      <Chips items={AG.map((a, k) => [k, a])} value={pick} onPick={(k) => pick === null && setPick(k)} />
      {pick !== null && (
        <div className={`t112-feedback ${pick === right ? "correct" : "try-again"}`} aria-live="polite">
          {pick === right ? `✅ Yes, ${AG[right].toLowerCase()}. ` : `❌ It is ${AG[right].toLowerCase()}. `}{why}
        </div>
      )}
      <div className="t112-btns">
        <button type="button" className="t112-btn" onClick={() => { setI((i + 1) % SEEDS.length); setPick(null); }}>Next seed ➜</button>
        <span>{i + 1} / {SEEDS.length}</span>
      </div>
    </div>
  );
}

function SlideFertilise() {
  return (
    <div className="t112-section">
      <h2>11.2.5 Fertilisation and seed formation</h2>
      <p>Once pollen reaches a compatible stigma, a remarkable journey begins. Follow it step by step.</p>
      <PistilLab />
      <div className="t112-callout good">
        <b>New life begins</b>
        The fusion of gametes is called <b>fertilisation</b>. The fertilised egg is a <b>zygote</b>, which grows into an <b>embryo</b>. Meanwhile the ovary enlarges and becomes the fruit, and the ovules become seeds.
      </div>
      <h3>Seed dispersal</h3>
      <p>Seeds are spread by wind, water or animals. When conditions are right, a seed germinates and grows into a new plant. This keeps plants spreading, and the variation helps the species survive and evolve.</p>
      <Dispersal />
    </div>
  );
}

/* ================= SLIDE 8 : Ponder, scientist, plant breeding ================= */
const HYB = [
  ["🌾", "Choose two parent plants with traits you want, such as high yield in one and disease resistance in the other."],
  ["✂️", "Remove the stamens from the flowers of the mother plant before they release pollen."],
  ["🛍️", "Cover the flower with a bag so no pollen can reach it by itself. This stops self-pollination."],
  ["🖌️", "Collect pollen from the chosen father plant and place it on the stigma by hand."],
  ["🌱", "Cover again until seeds form. The seeds grow into hybrid plants with a new mix of traits."],
];
const METHODS = [
  ["sel", "Selective breeding", "Farmers pick plants with the best traits and breed them again and again over generations."],
  ["hyb", "Artificial hybridisation", "Pollen from a chosen plant is placed by hand on the flowers of another, as in the steps below."],
  ["gen", "Genetic engineering", "Genes (DNA) for desired characters are inserted into the selected plants."],
];

function Breeding() {
  const [m, setM] = useState("hyb");
  const [s, setS] = useState(0);
  return (
    <div className="t112-lab">
      <b>Bridging science and society · better crops</b>
      <Chips items={METHODS.map(([id, label]) => [id, label])} value={m} onPick={setM} />
      <div className="t112-feedback correct" aria-live="polite">{METHODS.find((x) => x[0] === m)[2]}</div>
      {m === "hyb" && <>
        <div className="t112-steps">
          {HYB.map(([e], i) => (
            <button key={e + i} type="button" aria-label={`Step ${i + 1}`}
              className={`t112-stepbtn${i <= s ? " done" : ""}${i === s ? " is-on" : ""}`} onClick={() => setS(i)}>{e}</button>
          ))}
        </div>
        <div className="t112-callout"><b>Step {s + 1} of {HYB.length}</b>{HYB[s][1]}</div>
        <div className="t112-btns">
          <button type="button" className="t112-btn ghost" disabled={s === 0} onClick={() => setS(s - 1)}>← Previous</button>
          <button type="button" className="t112-btn" disabled={s === HYB.length - 1} onClick={() => setS(s + 1)}>Next step ➜</button>
        </div>
      </>}
      <div className="t112-callout good">
        <b>Why it matters</b>
        New varieties can give high yields and resist diseases. This has revolutionised crop production in agriculture.
      </div>
    </div>
  );
}

function SlideBreeding() {
  return (
    <div className="t112-section">
      <h2>Pause and ponder</h2>
      <div className="t112-ponder">
        <Flip q="A china-rose flower has just been pollinated and a pollen tube is growing down the style. What happens next?"
          a="Fertilisation. The tube carries the male gamete to the ovule, where it fuses with the egg cell to make a zygote." />
        <Flip q="Madar (calotropis) and dandelion seeds have light, hairy parts. What kind of dispersal are they adapted for?"
          a="Wind dispersal. The hairs work like parachutes and keep the seeds in the air." />
        <Flip q="A farmer plants two maize varieties side by side. Seeds form when pollen from one variety reaches the stigma of the other. What type of pollination is this?"
          a="Cross-pollination, because the pollen comes from a different plant." />
      </div>
      <h3>Meet a scientist</h3>
      <div className="t112-callout good">
        <div className="t112-sci">
          <div className="t112-avatar" aria-hidden="true">🔬</div>
          <div>
            <b>P. Maheshwari</b>
            Known as the "Father of Indian Embryology". Embryology is the study of how plants develop from their reproductive organs. He fused an egg and a male gamete in a test tube to create new hybrid plants, and was among the first to grow plant embryos on artificial nutrient media. His 1950 book <i>An Introduction to the Embryology of Angiosperms</i> is still widely used.
          </div>
        </div>
      </div>
      <Breeding />
    </div>
  );
}

/* ================= SLIDE 9 : Quick check ================= */
const QUIZ = [
  ["How many chromosomes does a human gamete have?", ["23", "46", "92"], 0],
  ["Which cell division makes gametes?", ["Mitosis", "Meiosis", "Budding"], 1],
  ["Which part of a flower makes pollen?", ["Stigma", "Ovary", "Anther"], 2],
  ["Pollen moving to a flower on another plant is called", ["Self-pollination", "Cross-pollination", "Fertilisation"], 1],
  ["After fertilisation, the ovule becomes a", ["Fruit", "Seed", "Petal"], 1],
  ["Why do wind-pollinated plants make millions of pollen grains?", ["Most grains are lost on the way", "Pollen is heavy", "Their flowers are bright"], 0],
  ["A pea bud has its stamens removed and is wrapped. What happens?", ["A pod forms", "No fruit forms", "The petals fall off"], 1],
];

function QuizAll() {
  const [picks, setPicks] = useState(Array(QUIZ.length).fill(null));
  const answered = picks.filter((p) => p !== null).length;
  const score = picks.filter((p, i) => p === QUIZ[i][2]).length;
  const choose = (i, k) => setPicks((p) => (p[i] === null ? p.map((v, j) => (j === i ? k : v)) : p));

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {QUIZ.map(([q, opts, right], i) => (
        <div key={q} className="t112-challenge">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 28, height: 28, flex: "none", borderRadius: "50%", background: "#10b981", color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14 }}>{i + 1}</span>
            <b>{q}</b>
          </div>
          <div className="t112-cards">
            {opts.map((o, k) => (
              <button key={o} type="button" aria-disabled={picks[i] !== null}
                className={`t112-m-item${picks[i] !== null && k === right ? " ok" : ""}${picks[i] === k && k !== right ? " bad" : ""}`}
                onClick={() => choose(i, k)}>{o}</button>
            ))}
          </div>
          {picks[i] !== null && (
            <div className={`t112-feedback ${picks[i] === right ? "correct" : "try-again"}`} aria-live="polite">
              {picks[i] === right ? "✅ Correct!" : `❌ Answer: ${opts[right]}`}
            </div>
          )}
        </div>
      ))}
      <div className="t112-challenge">
        <b>{answered === QUIZ.length ? `You scored ${score} / ${QUIZ.length} 🎉` : `Answered ${answered} / ${QUIZ.length}`}</b>
        <div className="t112-btns">
          <button type="button" className="t112-btn ghost" onClick={() => setPicks(Array(QUIZ.length).fill(null))}>Try again</button>
        </div>
      </div>
    </div>
  );
}

function SlideQuiz() {
  return (
    <div className="t112-section">
      <h2>Quick check</h2>
      <p>Answer all {QUIZ.length} questions. Tap an answer to see if you are right.</p>
      <QuizAll />
    </div>
  );
}

/* ================= main ================= */
const SLIDES = [
  ["Two parents, one new life", SlideMeiosis],
  ["Mix and match", SlideBeads],
  ["Inside a flower", SlideFlower],
  ["Pea plant detective", SlidePea],
  ["Pollination", SlidePollination],
  ["Pollen numbers", SlideNumbers],
  ["Fertilisation and seeds", SlideFertilise],
  ["Ponder and plant breeding", SlideBreeding],
  ["Quick check", SlideQuiz],
];

export default function Reproduction() {
  const [[page, dir], setNav] = useState([0, 1]);
  const go = (n) => setNav([n, n > page ? 1 : -1]);
  const [title, Slide] = SLIDES[page];

  return (
    <div className="t112-page">
      <header className="t112-hero">
        
        <h1>11.2 Sexual Reproduction: Two Parents, New Life</h1>
        <p>{title}</p>
      </header>
      <nav className="t112-bars" aria-label="Slides">
        {SLIDES.map(([t], i) => (
          <button key={t} type="button" className={`t112-bar${i === page ? " now" : ""}`}
            aria-label={`Slide ${i + 1}: ${t}`} aria-current={i === page} onClick={() => go(i)} />
        ))}
      </nav>
      <main key={page} className="t112-slide" style={{ "--dir": dir }}>
        <Slide />
      </main>
      <footer className="t112-footer">
        <button type="button" className="t112-btn ghost" disabled={page === 0} onClick={() => go(page - 1)}>← Back</button>
        <span>{page + 1} / {SLIDES.length}</span>
        <button type="button" className="t112-btn" disabled={page === SLIDES.length - 1} onClick={() => go(page + 1)}>Next →</button>
      </footer>
    </div>
  );
}