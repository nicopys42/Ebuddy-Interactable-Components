import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./9.5 Matter.css";

/* ============================================================
   Section 9.5 – Writing Chemical Formulae   (Class 9 · Atomic Foundations of Matter)
   Steps:  0 Valency toolkit (Table 9.1)   1 Covalent formulae (9.5.1)
           2 Ionic formulae (9.5.2)        3 Why criss-cross works
           4 Brackets for polyatomic ions  5 Check yourself (Pause and Ponder 16-18)
   All classes are prefixed s95-.
   ============================================================ */

/* ───────────────────────── DATA (Table 9.1) ───────────────────────── */
const cat = (id, sym, name, label, v, z, poly = false) => ({ id, sym, name, label, v, z, poly, kind: "cation", sign: "+" });
const ani = (id, sym, name, label, v, z, poly = false) => ({ id, sym, name, label, v, z, poly, kind: "anion", sign: "–" });

const CATIONS = [
  cat("Na", "Na", "Sodium", "Sodium", 1, 11),
  cat("Li", "Li", "Lithium", "Lithium", 1, 3),
  cat("K", "K", "Potassium", "Potassium", 1, 19),
  cat("Ag", "Ag", "Silver", "Silver", 1, 47),
  cat("Ca", "Ca", "Calcium", "Calcium", 2, 20),
  cat("Ba", "Ba", "Barium", "Barium", 2, 56),
  cat("Fe2", "Fe", "Ferrous", "Iron (Ferrous)", 2, 26),
  cat("Fe3", "Fe", "Ferric", "Iron (Ferric)", 3, 26),
  cat("Cu1", "Cu", "Cuprous", "Copper (Cuprous)", 1, 29),
  cat("Cu2", "Cu", "Cupric", "Copper (Cupric)", 2, 29),
  cat("Mg", "Mg", "Magnesium", "Magnesium", 2, 12),
  cat("Zn", "Zn", "Zinc", "Zinc", 2, 30),
  cat("Al", "Al", "Aluminium", "Aluminium", 3, 13),
  cat("NH4", "NH4", "Ammonium", "Ammonium", 1, null, true),
];
const ANIONS = [
  ani("F", "F", "Fluoride", "Fluoride", 1, 9),
  ani("Cl", "Cl", "Chloride", "Chloride", 1, 17),
  ani("Br", "Br", "Bromide", "Bromide", 1, 35),
  ani("I", "I", "Iodide", "Iodide", 1, 53),
  ani("O", "O", "Oxide", "Oxide", 2, 8),
  ani("S", "S", "Sulfide", "Sulfide", 2, 16),
  ani("OH", "OH", "Hydroxide", "Hydroxide", 1, null, true),
  ani("NO3", "NO3", "Nitrate", "Nitrate", 1, null, true),
  ani("HCO3", "HCO3", "Hydrogencarbonate", "Hydrogencarbonate", 1, null, true),
  ani("CO3", "CO3", "Carbonate", "Carbonate", 2, null, true),
  ani("SO4", "SO4", "Sulfate", "Sulfate", 2, null, true),
];
const ION = Object.fromEntries([...CATIONS, ...ANIONS].map((i) => [i.id, i]));

/* electron shells (K, L, M, N ...) of each neutral atom, used for the atom-wise pictures */
const SHELLS = {
  Na: [2, 8, 1], Li: [2, 1], K: [2, 8, 8, 1], Ag: [2, 8, 18, 18, 1], Ca: [2, 8, 8, 2], Ba: [2, 8, 18, 18, 8, 2],
  Fe2: [2, 8, 14, 2], Fe3: [2, 8, 14, 2], Cu1: [2, 8, 18, 1], Cu2: [2, 8, 18, 1], Mg: [2, 8, 2], Zn: [2, 8, 18, 2], Al: [2, 8, 3],
  F: [2, 7], Cl: [2, 8, 7], Br: [2, 8, 18, 7], I: [2, 8, 18, 18, 7], O: [2, 6], S: [2, 8, 6],
};
/* returns the ion's shells and how many electrons were removed from / added to each shell */
function ionShells(ion) {
  const atom = SHELLS[ion.id];
  const changed = atom.map(() => 0);
  const out = [...atom];
  if (ion.kind === "cation") {
    let left = ion.v;
    for (let i = out.length - 1; i >= 0 && left > 0; i--) {
      const take = Math.min(out[i], left);
      out[i] -= take;
      changed[i] = take;
      left -= take;
    }
  } else {
    out[out.length - 1] += ion.v;
    changed[out.length - 1] = ion.v;
  }
  return { atom, ion: out.filter((n, i) => n > 0 || i < atom.length - 1), changed };
}

/* atoms that form covalent bonds: ve = valence electrons, goal = duplet (2) or octet (8) */
const el = (id, name, v, ve, goal) => ({ id, sym: id, name, label: name, v, ve, goal, poly: false, sign: "" });
const EL = {
  H: el("H", "Hydrogen", 1, 1, 2),
  C: el("C", "Carbon", 4, 4, 8),
  Cl: el("Cl", "Chlorine", 1, 7, 8),
  O: el("O", "Oxygen", 2, 6, 8),
  S: el("S", "Sulfur", 2, 6, 8),
};
const COVALENT_NAMES = {
  HCl: "Hydrogen chloride",
  H2S: "Hydrogen sulfide",
  H2O: "Water (its common name)",
  CCl4: "Carbon tetrachloride",
  CO2: "Carbon dioxide",
  CS2: "Carbon disulfide",
};

/* ───────────────────────── HELPERS ───────────────────────── */
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/* "Al2(SO4)3" -> [{t:"Al"},{t:"2",sub},{t:"(SO"},{t:"4",sub},{t:")"},{t:"3",sub}] */
const segsOf = (s) => s.split(/(\d+)/).filter(Boolean).map((t) => (/^\d+$/.test(t) ? { t, sub: true } : { t }));
const plain = (segs) => segs.map((s) => s.t).join("");
const fullCharge = (i) => `${i.v}${i.sign}`;
const chargeText = (i) => (i.sign ? (i.v > 1 ? i.v : "") + i.sign : "");
const SUBD = "₀₁₂₃₄₅₆₇₈₉";
const SUPD = { 0: "⁰", 1: "¹", 2: "²", 3: "³", "+": "⁺", "–": "⁻" };
const prettyIon = (i) => i.sym.replace(/\d/g, (d) => SUBD[d]) + chargeText(i).replace(/[\d+–]/g, (c) => SUPD[c]);
const norm = (s) => s.replace(/\s+/g, "").replace(/[\u2080-\u2089]/g, (c) => String(c.charCodeAt(0) - 8320));

function F({ s }) {
  return (
    <span className="s95-formula">
      {segsOf(s).map((p, i) => (p.sub ? <sub key={i}>{p.t}</sub> : <span key={i}>{p.t}</span>))}
    </span>
  );
}
function FS({ segs }) {
  return (
    <span className="s95-formula">
      {segs.map((p, i) => (p.sub ? <sub key={i}>{p.t}</sub> : <span key={i}>{p.t}</span>))}
    </span>
  );
}
function IonLabel({ ion }) {
  return (
    <span className="s95-formula">
      <F s={ion.sym} />
      <sup>{chargeText(ion)}</sup>
    </span>
  );
}

/* the criss-cross maths: the valency of one partner becomes the subscript of the other */
function calc(L, R) {
  const rawL = R.v;
  const rawR = L.v;
  const g = gcd(rawL, rawR);
  return { rawL, rawR, g, subL: rawL / g, subR: rawR / g };
}
function formulaSegs(L, R, subL, subR, brackets) {
  const part = (ion, sub) => {
    const body = segsOf(ion.sym);
    const wrap = brackets && ion.poly && sub > 1;
    const inner = wrap ? [{ t: "(" }, ...body, { t: ")" }] : body;
    return sub > 1 ? [...inner, { t: String(sub), sub: true }] : inner;
  };
  return [...part(L, subL), ...part(R, subR)];
}
function addCounts(map, sym, mult) {
  sym.replace(/([A-Z][a-z]?)(\d*)/g, (m, e, d) => {
    map[e] = (map[e] || 0) + (d ? +d : 1) * mult;
    return m;
  });
}
const compoundFormula = (L, R) => {
  const k = calc(L, R);
  return plain(formulaSegs(L, R, k.subL, k.subR, true));
};
const tspans = (segs, size) =>
  segs.map((s, i) =>
    s.sub ? (
      <tspan key={i} dy={size * 0.2} style={{ fontSize: size * 0.62 }}>
        {s.t}
      </tspan>
    ) : (
      <tspan key={i} dy={i > 0 && segs[i - 1].sub ? -size * 0.2 : 0}>
        {s.t}
      </tspan>
    )
  );

/* ───────────────────────── SMALL SHARED PIECES ───────────────────────── */
function MiniQ({ q, options, answer, why, formula = false, n = 1 })  {
  const [pick, setPick] = useState(null);
  const done = pick !== null;
  return (
    <div className="s95-q">
      <div className="s95-qhead">
        <span className="s95-num">{n}</span>
        <b>{q}</b>
      </div>
      <div className="s95-opts">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            disabled={done}
            className={"s95-opt" + (done ? (o === answer ? " ok" : o === pick ? " bad" : "") : "")}
            onClick={() => setPick(o)}
          >
            {formula ? <F s={o} /> : o}
          </button>
        ))}
      </div>
      {done && (
        <div className="s95-box s95-pop">
          <b>{pick === answer ? "Correct!" : "Not quite."}</b> {why}
          {pick !== answer && (
            <button type="button" className="s95-btn alt s95-retry" onClick={() => setPick(null)}>
              Try again
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function PickSelect({ label, value, onChange, list }) {
  const mono = list.filter((i) => !i.poly);
  const poly = list.filter((i) => i.poly);
  const text = (i) => `${i.label} (${prettyIon(i)})`;
  return (
    <label className="s95-sel">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <optgroup label={poly.length ? "Monoatomic" : "Choose"}>
          {mono.map((i) => (
            <option key={i.id} value={i.id}>
              {text(i)}
            </option>
          ))}
        </optgroup>
        {poly.length > 0 && (
          <optgroup label="Polyatomic">
            {poly.map((i) => (
              <option key={i.id} value={i.id}>
                {text(i)}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </label>
  );
}

/* A <text> whose width is measured, so subscripts and brackets can sit exactly beside it */
function Sym({ x, y, segs, size, onW, dep }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    try {
      if (ref.current && onW) {
        const w = ref.current.getBBox().width;
        if (w > 0) onW(w);
      }
    } catch (e) {
      /* getBBox can be unavailable in non-browser environments */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep]);
  return (
    <text ref={ref} x={x} y={y} style={{ fontSize: size }}>
      {tspans(segs, size)}
    </text>
  );
}

function Bohr({ cx, cy, shells, mark, z }) {
  const rings = shells.map((n, i) => ({ n, r: 27 + i * 13, m: mark ? mark[i] || 0 : 0 }));
  return (
    <g>
      {rings.map((rg, i) => (
        <circle key={"r" + i} cx={cx} cy={cy} r={rg.r} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1" />
      ))}
      {rings.map((rg, i) => (
        <g key={"o" + i}>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${cx} ${cy}`}
            to={`${i % 2 ? -360 : 360} ${cx} ${cy}`}
            dur={`${7 + i * 3}s`}
            begin={`-${i * 1.7}s`}
            repeatCount="indefinite"
          />
          {Array.from({ length: rg.n }, (_, k) => {
            const a = -Math.PI / 2 + (k * 2 * Math.PI) / rg.n;
            const moving = k >= rg.n - rg.m;
            return (
              <circle key={`e${i}-${k}`} cx={cx + rg.r * Math.cos(a)} cy={cy + rg.r * Math.sin(a)} r="3.4" fill={moving ? "#fde047" : "#4ade80"}>
                {moving && <animate attributeName="r" values="3.4;5.2;3.4" dur="1.2s" repeatCount="indefinite" />}
              </circle>
            );
          })}
        </g>
      ))}
      <circle cx={cx} cy={cy} r="16" fill="#0f172a" stroke="rgba(255,255,255,.5)" />
      <text x={cx} y={cy + 4} style={{ fontSize: 10 }}>{z}p⁺</text>
    </g>
  );
}
function IonAtoms({ ion }) {
  const { atom, ion: after, changed } = ionShells(ion);
  const isCat = ion.kind === "cation";
  const eA = atom.reduce((a, b) => a + b, 0);
  const eI = isCat ? eA - ion.v : eA + ion.v;
  const lostMark = isCat ? changed : null;
  const gainMark = isCat ? null : changed;
  const z = ion.z;
  const cfg = (a) => a.join(", ");
  return (
    <svg className="s95-scene" viewBox="0 0 600 262" role="img" aria-label={`${ion.sym} atom and ${ion.sym} ion shells`}>
      <text x="160" y="18" style={{ fontSize: 14 }}>{ion.sym} atom</text>
      <text x="440" y="18" style={{ fontSize: 14 }}>{prettyIon(ion)} ion</text>
      <Bohr cx={160} cy={134} shells={atom} mark={lostMark} z={z} />
      <Bohr cx={440} cy={134} shells={after} mark={gainMark} z={z} />
      <line x1="262" y1="134" x2="338" y2="134" stroke="#fde047" strokeWidth="2" strokeLinecap="round" markerEnd="url(#s95-ah-ion)" />
<defs>
  <marker id="s95-ah-ion" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto">
    <path d="M0 1 L9 5 L0 9 z" fill="#fde047" />
  </marker>
</defs>
      <text x="300" y="116" style={{ fontSize: 13, fill: "#fde047" }}>{isCat ? "loses" : "gains"} {ion.v} e⁻</text>
      <text x="160" y="254" style={{ fontSize: 12, fill: "#cbd5e1" }}>{cfg(atom)} · {eA} e⁻</text>
      <text x="440" y="254" style={{ fontSize: 12, fill: "#cbd5e1" }}>{cfg(after)} · {eI} e⁻</text>
    </svg>
  );
}

/* ───────────────────────── STEP 0 · VALENCY TOOLKIT ───────────────────────── */
function ToolkitStep() {
  const [sel, setSel] = useState("Na");
  const ion = ION[sel];
  const counts = {};
  addCounts(counts, ion.sym, 1);
  const atomsText = Object.entries(counts)
    .map(([e, n]) => `${n} ${e}`)
    .join(" + ");
  const isCat = ion.kind === "cation";
  const chip = (i) => (
    <button
      key={i.id}
      type="button"
      className={`s95-chip s95-ionchip ${i.kind === "cation" ? "pos" : "neg"}${i.poly ? " poly" : ""}${sel === i.id ? " on" : ""}`}
      onClick={() => setSel(i.id)}
      aria-pressed={sel === i.id}
    >
      <IonLabel ion={i} />
    </button>
  );
  return (
    <div className="s95-lab">
      <div className="s95-box">
        <b>Big idea</b> Every ion has a <b>valency</b>, the number of electrons an atom <b>loses, gains or shares</b> to become stable. The size of an
        ion&apos;s charge <em>is</em> its valency. With valencies from Table 9.1 you can write a formula in seconds.
      </div>

      <p className="s95-stepname">Table 9.1 · tap an ion to explore it</p>
      <div className="s95-legend">
        <span>
          <u className="b" />
          Cations (+) lose electrons
        </span>
        <span>
          <u className="c" />
          Anions (–) gain electrons
        </span>
        <span>
          <u className="d" />
          Dashed outline = polyatomic ion
        </span>
      </div>
      <div className="s95-row">{CATIONS.map(chip)}</div>
      <div className="s95-row">{ANIONS.map(chip)}</div>

      <div className="s95-card s95-pop" key={sel}>
        <div className="s95-cardhead">
          <b className="s95-bigion">
            <IonLabel ion={ion} />
          </b>
          <span className="s95-tag">{ion.label}</span>
          <span className="s95-tag alt">Valency {ion.v}</span>
        </div>
        {!ion.poly ? (
          <>
            <IonAtoms ion={ion} />
            <p className="s95-small">
              Rings are electron shells. <span className="s95-yel">Yellow dots</span> are the electrons that {isCat ? "leave the atom" : "are gained by the atom"}.
              {ion.z > 20 && <> Shell arrangement beyond calcium is more complex; it is shown here for reference.</>}
            </p>
            <div className="s95-cmp">
              <div>
                <b>
                  {ion.sym} atom <span className="s95-dim">(neutral)</span>
                </b>
                <span>Protons: {ion.z}</span>
                <span>Electrons: {ion.z}</span>
                <span>Net charge: 0</span>
              </div>
              <div>
                <b>
                  <IonLabel ion={ion} /> ion
                </b>
                <span>Protons: {ion.z}</span>
                <span>Electrons: {isCat ? ion.z - ion.v : ion.z + ion.v}</span>
                <span>
                  Net charge: {isCat ? "+" : "–"}
                  {ion.v}
                </span>
              </div>
            </div>
            <p>
              The {ion.sym} atom <b>{isCat ? "loses" : "gains"} {ion.v} electron{ion.v > 1 ? "s" : ""}</b> to reach a stable (octet) arrangement, so the ion
              carries a charge of <b>{fullCharge(ion)}</b> and its valency is <b>{ion.v}</b>.
            </p>
          </>
        ) : (
          <p>
            <IonLabel ion={ion} /> is a <b>polyatomic ion</b>: a group of atoms ({atomsText}) that stay bonded together and carry an overall charge of{" "}
            <b>{fullCharge(ion)}</b>. The group moves around as <b>one unit</b>, so its valency is <b>{ion.v}</b>. Its name usually does not end in -ide.
          </p>
        )}
      </div>

      <MiniQ
        q="Which of these ions has a valency of 3?"
        options={["Mg²⁺", "Al³⁺", "Na⁺"]}
        answer="Al³⁺"
        why="Aluminium forms Al³⁺ (valency 3). Magnesium is 2 and sodium is 1."
      />
    </div>
  );
}

/* ───────────────────────── THE CRISS-CROSS BUILDER (animated) ───────────────────────── */
const CXL = 195;
const CXR = 405;
const SYM_Y = 120;
const SYM_SIZE = 54;
const BADGE_Y = 214;
const SUB_Y = 144;

function Builder({ mode }) {
  const ionic = mode === "ionic";
  const lefts = ionic ? CATIONS : [EL.H, EL.C];
  const rights = ionic ? ANIONS : [EL.Cl, EL.O, EL.S];
  const lookup = (id) => (ionic ? ION[id] : EL[id]);
  const [l, setL] = useState(ionic ? "Ca" : "H");
  const [r, setR] = useState("Cl");
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [wL, setWL] = useState(70);
  const [wR, setWR] = useState(70);

  const L = lookup(l);
  const R = lookup(r);
  const k = calc(L, R);
  const { rawL, rawR, g, subL, subR } = k;

  useEffect(() => {
    if (!playing) return undefined;
    if (stage >= 4) {
      setPlaying(false);
      return undefined;
    }
    const t = setTimeout(() => setStage((s) => s + 1), 1900);
    return () => clearTimeout(t);
  }, [playing, stage]);

  const choose = (nl, nr) => {
    setL(nl);
    setR(nr);
    setStage(0);
    setPlaying(false);
  };
  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (stage >= 4) setStage(0);
    setPlaying(true);
  };

  const examples = ionic
    ? [["Ca", "Cl"], ["Al", "O"], ["Mg", "O"], ["Mg", "OH"], ["Ca", "CO3"], ["Al", "OH"], ["Al", "SO4"]]
    : [["H", "Cl"], ["H", "S"], ["C", "Cl"], ["H", "O"], ["C", "O"], ["C", "S"]];

  /* what the scene shows at the current stage */
  const vL = stage >= 3 ? subL : rawL;
  const vR = stage >= 3 ? subR : rawR;
  const brL = stage >= 4 && ionic && L.poly && vL > 1;
  const brR = stage >= 4 && ionic && R.poly && vR > 1;
  const subX = (cx, w, br) => cx + w / 2 + (br ? 22 : 0) + 6;
  const sxL = subX(CXL, wL, brL);
  const sxR = subX(CXR, wR, brR);
  const colL = ionic ? "#4ade80" : "#7dd3fc";
  const colR = ionic ? "#f87171" : "#7dd3fc";
  const showSub = (v) => !(stage >= 4 && v === 1);
  const segL = segsOf(L.sym);
  const segR = segsOf(R.sym);
  const finalSegs = formulaSegs(L, R, subL, subR, ionic);
  const finalStr = plain(finalSegs);

  const needBracket = ionic && ((L.poly && subL > 1) || (R.poly && subR > 1));
  const caption = [
    <>
      Write the symbol of the {ionic ? <><b>cation first</b>, then the <b>anion</b></> : <>two elements side by side</>}: <F s={L.sym} /> and <F s={R.sym} />.
    </>,
    <>
      Write the {ionic ? "charges" : "valencies"} <b>under</b> the symbols{ionic && " (only the numbers matter)"}: <b>{L.v}</b> under <F s={L.sym} /> and <b>{R.v}</b> under <F s={R.sym} />.
    </>,
    <>
      <b>Criss-cross!</b> The number under one {ionic ? "ion" : "atom"} becomes the <b>subscript of the other</b>: <F s={L.sym} /> gets <b>{rawL}</b> (from {R.v}) and <F s={R.sym} /> gets <b>{rawR}</b> (from {L.v}).
    </>,
    g > 1 ? (
      <>
        {ionic ? "A formula shows the simplest ratio" : "Check for a common factor"}. {rawL} and {rawR} can both be divided by <b>{g}</b>, which gives <b>{subL}</b> and <b>{subR}</b>.
        {!ionic && <> (For C and O the real molecule is CO₂, not C₂O₄.)</>}
      </>
    ) : (
      <>
        {rawL} and {rawR} have no common factor other than 1, so the ratio is already the simplest. Nothing to divide.
      </>
    ),
    <>
      A subscript of <b>1 is never written</b>.{" "}
      {needBracket ? (
        <>The polyatomic ion appears more than once, so we put it in <b>brackets</b>. The subscript then multiplies the whole group.</>
      ) : ionic && (L.poly || R.poly) ? (
        <>Only one polyatomic ion of each kind is present, so <b>no brackets</b> are needed.</>
      ) : null}{" "}
      Formula: <b><FS segs={finalSegs} /></b>
    </>,
  ];
  const stepNames = ionic
    ? ["Cation first, then anion", "Write the charges below", "Criss-cross the numbers", "Divide by the common factor", "Drop the 1s · add brackets"]
    : ["Write the symbols", "Write the valencies below", "Criss-cross the valencies", "Divide by the common factor", "Drop the 1s · formula ready"];

  const arrowCls = "s95-arrow" + (stage >= 4 ? " faint" : "");
  const covName = !ionic ? COVALENT_NAMES[finalStr] : null;

  return (
    <div className="s95-lab">
      <div className="s95-row">
        <span className="s95-stepname s95-inline">Textbook examples:</span>
        {examples.map(([a, b]) => {
          const A = lookup(a);
          const B = lookup(b);
          const on = a === l && b === r;
          return (
            <button key={a + b} type="button" className={"s95-chip" + (on ? " on" : "")} onClick={() => choose(a, b)} aria-pressed={on}>
              <F s={compoundFormula(A, B)} />
            </button>
          );
        })}
      </div>
      <div className="s95-pickers">
        <PickSelect label={ionic ? "Cation (+)" : "First element"} value={l} list={lefts} onChange={(v) => choose(v, r)} />
        <PickSelect label={ionic ? "Anion (–)" : "Second element"} value={r} list={rights} onChange={(v) => choose(l, v)} />
      </div>

      <svg className="s95-scene" viewBox="0 0 600 270" role="img" aria-label={`Criss-cross method for ${finalStr}`}>
        <defs>
          <marker id={`s95-ahL-${mode}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto">
  <path d="M0 1 L9 5 L0 9 z" fill={colL} />
</marker>
<marker id={`s95-ahR-${mode}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto">
  <path d="M0 1 L9 5 L0 9 z" fill={colR} />
</marker>
        </defs>
        <text x={CXL} y="34" style={{ fontSize: 13, fill: "#93c5fd" }}>{ionic ? "CATION (+)" : "FIRST ELEMENT"}</text>
        <text x={CXR} y="34" style={{ fontSize: 13, fill: "#93c5fd" }}>{ionic ? "ANION (–)" : "SECOND ELEMENT"}</text>

        <Sym x={CXL} y={SYM_Y} segs={segL} size={SYM_SIZE} onW={setWL} dep={L.sym} />
        <Sym x={CXR} y={SYM_Y} segs={segR} size={SYM_SIZE} onW={setWR} dep={R.sym} />

        {brL && (
          <g className="s95-pop">
            <text x={CXL - wL / 2 - 10} y={SYM_Y + 4} style={{ fontSize: 66, fill: "#fde047" }}>(</text>
            <text x={CXL + wL / 2 + 10} y={SYM_Y + 4} style={{ fontSize: 66, fill: "#fde047" }}>)</text>
          </g>
        )}
        {brR && (
          <g className="s95-pop">
            <text x={CXR - wR / 2 - 10} y={SYM_Y + 4} style={{ fontSize: 66, fill: "#fde047" }}>(</text>
            <text x={CXR + wR / 2 + 10} y={SYM_Y + 4} style={{ fontSize: 66, fill: "#fde047" }}>)</text>
          </g>
        )}

        {/* valency / charge badges */}
        {stage >= 1 && (
          <g className="s95-pop" key={`b${l}${r}`}>
            <circle cx={CXL} cy={BADGE_Y} r="22" fill={ionic ? "#10b981" : "#0ea5e9"} />
            <circle cx={CXR} cy={BADGE_Y} r="22" fill={ionic ? "#ef4444" : "#0ea5e9"} />
            <text x={CXL} y={BADGE_Y + 6} style={{ fontSize: 18 }}>{ionic ? `${L.v}${L.sign}` : L.v}</text>
            <text x={CXR} y={BADGE_Y + 6} style={{ fontSize: 18 }}>{ionic ? `${R.v}${R.sign}` : R.v}</text>
            <text x={CXL} y="260" style={{ fontSize: 12, fill: "#cbd5e1" }}>{ionic ? "charge" : "valency"}</text>
            <text x={CXR} y="260" style={{ fontSize: 12, fill: "#cbd5e1" }}>{ionic ? "charge" : "valency"}</text>
          </g>
        )}

                {/* crossing arrows */}
        {stage >= 2 && (
          <g key={`arrows${l}${r}`}>
            <path className={arrowCls} pathLength="1" fill="none"
              d={`M ${CXL} ${BADGE_Y - 26} C ${CXL} ${BADGE_Y - 70}, ${sxR + 8} ${SUB_Y + 52}, ${sxR + 8} ${SUB_Y + 14}`}
              stroke={colL} markerEnd={`url(#s95-ahL-${mode})`} />
            <path className={arrowCls} pathLength="1" fill="none"
              d={`M ${CXR} ${BADGE_Y - 26} C ${CXR} ${BADGE_Y - 70}, ${sxL + 8} ${SUB_Y + 52}, ${sxL + 8} ${SUB_Y + 14}`}
              stroke={colR} markerEnd={`url(#s95-ahR-${mode})`} />
          </g>
        )}

        {/* subscripts (each one comes from the OTHER partner's number) */}
        {stage >= 2 && showSub(vL) && (
          <text key={`sl${stage}${l}${r}`} className={stage === 2 ? "s95-fly" : "s95-pop"} x={sxL} y={SUB_Y}
            style={{ fontSize: 36, textAnchor: "start", fill: stage >= 4 ? "#fff" : colR, opacity: stage === 3 && vL === 1 ? 0.45 : 1, "--fx": `${CXR - sxL}px`, "--fy": "60px" }}>
            {vL}
          </text>
        )}
        {stage >= 2 && showSub(vR) && (
          <text key={`sr${stage}${l}${r}`} className={stage === 2 ? "s95-fly" : "s95-pop"} x={sxR} y={SUB_Y}
            style={{ fontSize: 36, textAnchor: "start", fill: stage >= 4 ? "#fff" : colL, opacity: stage === 3 && vR === 1 ? 0.45 : 1, "--fx": `${CXL - sxR}px`, "--fy": "60px" }}>
            {vR}
          </text>
        )}
      </svg>
      <div className="s95-box s95-pop" key={stage + l + r} aria-live="polite">
        <b>Step {stage + 1}</b> {caption[stage]}
      </div>

      <ol className="s95-steps">
        {stepNames.map((n, i) => (
          <li key={n} className={i === stage ? "now" : i < stage ? "past" : ""}>
            <button type="button" onClick={() => { setPlaying(false); setStage(i); }}>
              <span className="s95-stepno">{i < stage ? "✓" : i + 1}</span>
              {n}
            </button>
          </li>
        ))}
      </ol>

      <div className="s95-row">
        <button type="button" className="s95-btn alt" disabled={stage === 0} onClick={() => { setPlaying(false); setStage((s) => Math.max(0, s - 1)); }}>◀ Back</button>
        <button type="button" className="s95-btn" onClick={togglePlay}>{playing ? "⏸ Pause" : stage >= 4 ? "↻ Replay" : "▶ Play"}</button>
        <button type="button" className="s95-btn alt" disabled={stage >= 4} onClick={() => { setPlaying(false); setStage((s) => Math.min(4, s + 1)); }}>Next ▶</button>
        <button type="button" className="s95-btn alt" onClick={() => { setPlaying(false); setStage(0); }}>Reset</button>
      </div>

      {stage >= 4 && (
        <div className="s95-result s95-pop" key={"res" + l + r}>
          <div className="s95-formulabig">
            <FS segs={finalSegs} />
            <span className="s95-fname">{ionic ? `${L.name} ${R.name.toLowerCase()}` : covName || ""}</span>
          </div>
          {ionic ? (
            <>
              <div className="s95-tiles" aria-label="ions in one formula unit">
                {Array.from({ length: subL }, (_, i) => (
                  <span key={"c" + i} className="s95-pill pos"><IonLabel ion={L} /></span>
                ))}
                {Array.from({ length: subR }, (_, i) => (
                  <span key={"a" + i} className="s95-pill neg"><IonLabel ion={R} /></span>
                ))}
              </div>
              <div className="s95-readout">
                <span>Positive: {subL} × {L.v} = <b>+{subL * L.v}</b></span>
                <span>Negative: {subR} × {R.v} = <b>–{subR * R.v}</b></span>
              </div>
              <div className="s95-badge ok">The charges cancel (+{subL * L.v} and –{subR * R.v}), so the compound is electrically neutral ✓</div>
              <p className="s95-small">Remember: the charges on the ions are <b>not</b> written in the formula of the compound.</p>
            </>
          ) : (
            <>
              <div className="s95-readout">
                <span>{L.sym}: {subL} × {L.v} = <b>{subL * L.v}</b></span>
                <span>{R.sym}: {subR} × {R.v} = <b>{subR * R.v}</b></span>
              </div>
              <div className="s95-badge ok">
                The {subL} {L.name.toLowerCase()} atom{subL > 1 ? "s" : ""} and {subR} {R.name.toLowerCase()} atom{subR > 1 ? "s" : ""} offer the same number of electrons to share, so every atom completes its {L.goal === 2 || R.goal === 2 ? "duplet/octet" : "octet"} ✓
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── STEP 1 · COVALENT ───────────────────────── */
const SLOTS = [[9, -27], [27, -9], [27, 9], [9, 27], [-9, 27], [-27, 9], [-27, -9], [-9, -27]];
function ValenceTile({ e }) {
  const slots = e.goal === 2 ? SLOTS.slice(0, 2) : SLOTS;
  return (
    <div className="s95-eltile">
      <svg viewBox="0 0 100 100" role="img" aria-label={`${e.name}: ${e.ve} valence electrons, needs ${e.goal - e.ve} more`}>
        <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="1.5" />
        <circle cx="50" cy="50" r="28.5" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="1" />
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="16s" repeatCount="indefinite" />
          {slots.map(([dx, dy], i) =>
            i < e.ve ? (
              <circle key={i} cx={50 + dx} cy={50 + dy} r="5" fill="#4ade80" />
            ) : (
              <circle key={i} cx={50 + dx} cy={50 + dy} r="5" fill="none" stroke="#f87171" strokeWidth="2" strokeDasharray="3 2" />
            )
          )}
        </g>
        <text x="50" y="57" style={{ fontSize: 22 }}>{e.sym}</text>
      </svg>
      <span>
        <b>{e.name}</b>
        <br />
        {e.ve} valence e⁻, needs <b>{e.goal - e.ve}</b>
        <br />
        Valency = <b>{e.v}</b>
      </span>
    </div>
  );
}
function CovalentStep() {
  return (
    <div className="s95-lab">
      <div className="s95-box">
        <b>Where do valencies come from?</b> In a covalent bond atoms <b>share</b> electrons (section 9.4.1). The number of electrons an atom must share to complete
        its octet (or duplet for hydrogen) is its valency.
      </div>
      <div className="s95-legend">
        <span><u className="b" />Filled dot = electron it already has</span>
        <span><u className="c" />Dashed ring = electron it still needs (shared)</span>
      </div>
      <div className="s95-elrow">
        {Object.values(EL).map((e) => (
          <ValenceTile key={e.id} e={e} />
        ))}
      </div>
      <p className="s95-stepname">9.5.1 · Build a covalent formula</p>
      <Builder mode="covalent" />
      <MiniQ
        q="Hydrogen has valency 1 and sulfur has valency 2. What is the formula of hydrogen sulfide?"
        options={["HS2", "H2S", "H2S2"]}
        answer="H2S"
        formula
        why="Criss-cross: hydrogen gets the 2 from sulfur, sulfur gets the 1 from hydrogen, and the 1 is not written. That gives H₂S."
      />
    </div>
  );
}

/* ───────────────────────── STEP 2 · IONIC ───────────────────────── */
function IonicStep() {
  return (
    <div className="s95-lab">
      <div className="s95-box">
        <b>9.5.2 · Ionic compounds</b> Same trick, but now you cross over the <b>charges</b> (just the numbers) of the cation and the anion. Finally divide by any
        common factor, because a formula shows the <b>simplest ratio</b> of ions.
      </div>
      <Builder mode="ionic" />
      <MiniQ
        q="Barium (Ba²⁺) combines with chloride (Cl⁻). What is the formula of barium chloride?"
        options={["BaCl", "BaCl2", "Ba2Cl"]}
        answer="BaCl2"
        formula
        why="Ba²⁺ gets the 1 from Cl⁻ and Cl⁻ gets the 2 from Ba²⁺. The 1 is not written, so the formula is BaCl₂: one Ba²⁺ is balanced by two Cl⁻."
      />
    </div>
  );
}

/* ───────────────────────── STEP 3 · WHY IT WORKS ───────────────────────── */
function BalanceStep() {
  const [c, setC] = useState("Ca");
  const [a, setA] = useState("Cl");
  const [nc, setNc] = useState(1);
  const [na, setNa] = useState(1);
  const [guess, setGuess] = useState(null);
  const C = ION[c];
  const A = ION[a];
  const tp = nc * C.v;
  const tn = na * A.v;
  const bal = tp === tn;
  const { subL, subR } = calc(C, A);
  const f = formulaSegs(C, A, subL, subR, true);
  const smallest = bal && nc === subL && na === subR;
  const step = (set, cur, d) => set(Math.min(6, Math.max(1, cur + d)));
  const reset = (nc2, na2) => {
    setC(nc2);
    setA(na2);
    setNc(1);
    setNa(1);
  };
const ionCircle = (ion, i, n, y, cls) => {
  const gap = Math.min(84, 500 / n);
  const x = 300 + (i - (n - 1) / 2) * gap;
  const rx = ion.poly ? 32 : 24;
  return (
    <g key={cls + i} transform={`translate(${x} ${y})`}>
      <g className="s95-pop">
        <g className="s95-float" style={{ animationDelay: `${i * 0.3}s` }}>
          <ellipse rx={rx} ry="24" fill={ion.kind === "cation" ? "#10b981" : "#ef4444"} stroke="rgba(255,255,255,.55)" strokeWidth="1.5" />
          <text y="-3" style={{ fontSize: 14 }}>{tspans(segsOf(ion.sym), 14)}</text>
          <text y="13" style={{ fontSize: 11 }}>{chargeText(ion)}</text>
        </g>
      </g>
    </g>
  );
};
  const tot = tp + tn;
  return (
    <div className="s95-lab">
      <div className="s95-predict">
        <b>Warm-up: predict first</b>
        <span>
          One Ca²⁺ ion carries <b>2+</b>. Each Cl⁻ ion carries <b>1–</b>. How many Cl⁻ ions are needed to cancel it?
        </span>
        <div className="s95-row">
          {[1, 2, 3].map((n) => (
            <button key={n} type="button" className={"s95-chip" + (guess === n ? " on" : "")} onClick={() => setGuess(n)}>
              {n}
            </button>
          ))}
        </div>
        {guess !== null && (
          <span className="s95-verdict s95-pop">
            {guess === 2 ? "Yes! 2 × (1–) = 2–, which cancels 2+. Test it below, then try other ions." : "Not yet. Try building it below and watch the charge bars."}
          </span>
        )}
      </div>

      <div className="s95-pickers">
        <PickSelect label="Cation (+)" value={c} list={CATIONS} onChange={(v) => reset(v, a)} />
        <PickSelect label="Anion (–)" value={a} list={ANIONS} onChange={(v) => reset(c, v)} />
      </div>

      <svg className="s95-scene" viewBox="0 0 600 250" role="img" aria-label="Ions added to balance charge">
  <text x="300" y="24" style={{ fontSize: 12, fill: "#93c5fd", letterSpacing: 1.5 }}>POSITIVE IONS (CATIONS)</text>
  {Array.from({ length: nc }, (_, i) => ionCircle(C, i, nc, 70, "c"))}
  <line x1="60" y1="125" x2="540" y2="125" stroke="rgba(255,255,255,.12)" strokeDasharray="4 6" />
  <text x="300" y="148" style={{ fontSize: 12, fill: "#93c5fd", letterSpacing: 1.5 }}>NEGATIVE IONS (ANIONS)</text>
  {Array.from({ length: na }, (_, i) => ionCircle(A, i, na, 196, "a"))}
</svg>

      <div className="s95-counters">
        <div className="s95-counter">
          <span>Number of <IonLabel ion={C} /></span>
          <div>
            <button type="button" className="s95-chip" onClick={() => step(setNc, nc, -1)} disabled={nc <= 1} aria-label="fewer cations">–</button>
            <b>{nc}</b>
            <button type="button" className="s95-chip" onClick={() => step(setNc, nc, 1)} disabled={nc >= 6} aria-label="more cations">+</button>
          </div>
        </div>
        <div className="s95-counter">
          <span>Number of <IonLabel ion={A} /></span>
          <div>
            <button type="button" className="s95-chip" onClick={() => step(setNa, na, -1)} disabled={na <= 1} aria-label="fewer anions">–</button>
            <b>{na}</b>
            <button type="button" className="s95-chip" onClick={() => step(setNa, na, 1)} disabled={na >= 6} aria-label="more anions">+</button>
          </div>
        </div>
      </div>

      <div className="s95-readout">
        <span>Total +: {nc} × {C.v} = <b>+{tp}</b></span>
        <span>Total –: {na} × {A.v} = <b>–{tn}</b></span>
      </div>
      <div className="s95-stack" aria-hidden="true">
        <i className="b" style={{ width: `${(tp / tot) * 100}%` }}>+{tp}</i>
        <i className="c" style={{ width: `${(tn / tot) * 100}%` }}>–{tn}</i>
      </div>
      <div className={"s95-badge " + (bal ? "ok" : "bad")}>
        {bal
          ? smallest
            ? <>Balanced with the smallest whole numbers, so this is the formula: <b><FS segs={f} /></b></>
            : <>Balanced, but {nc}:{na} is not the simplest ratio. Divide by {gcd(nc, na)} to get the formula <b><FS segs={f} /></b>.</>
          : <>Not neutral yet: the net charge is {tp > tn ? "+" : "–"}{Math.abs(tp - tn)}. Add more {tp > tn ? "negative" : "positive"} ions.</>}
      </div>

      <div className="s95-row">
        <button type="button" className="s95-btn alt" onClick={() => { setNc(subL); setNa(subR); }}>Show the smallest balanced set</button>
        <button type="button" className="s95-btn alt" onClick={() => { setNc(1); setNa(1); }}>Reset</button>
      </div>

      <details className="s95-info">
        <summary>Why does criss-cross work?</summary>
        <p>
          For a neutral compound, <b>(number of cations × cation charge) = (number of anions × anion charge)</b>. The smallest whole numbers that make this true are
          exactly the charges <b>swapped</b> and then divided by their common factor.
        </p>
        <p>
          Here: <b>{A.v}</b> is the charge of <IonLabel ion={A} />, so we need {A.v}/{gcd(A.v, C.v)} = <b>{subL}</b> of <IonLabel ion={C} />. And <b>{C.v}</b> is the charge of <IonLabel ion={C} />, so we need {C.v}/{gcd(A.v, C.v)} = <b>{subR}</b> of <IonLabel ion={A} />.
        </p>
      </details>
    </div>
  );
}

/* ───────────────────────── STEP 4 · BRACKETS ───────────────────────── */
function BracketStep() {
  const [c, setC] = useState("Mg");
  const [a, setA] = useState("OH");
  const C = ION[c];
  const A = ION[a];
  const { rawL, rawR, g, subL, subR } = calc(C, A);
  const withSegs = formulaSegs(C, A, subL, subR, true);
  const needs = (C.poly && subL > 1) || (A.poly && subR > 1);
  const wrongStr = C.sym + (subL > 1 ? subL : "") + A.sym + (subR > 1 ? subR : "");
  const good = {};
  addCounts(good, C.sym, subL);
  addCounts(good, A.sym, subR);
  const bad = {};
  addCounts(bad, wrongStr, 1);
  const keys = Array.from(new Set([...Object.keys(good), ...Object.keys(bad)]));
  const ex = [["Mg", "OH"], ["Al", "OH"], ["Al", "SO4"], ["Ca", "CO3"], ["Na", "OH"], ["NH4", "SO4"]];
  return (
    <div className="s95-lab">
      <div className="s95-box">
        <b>Rule</b> Use brackets when <b>two or more</b> of the same polyatomic ion are needed. The subscript outside the bracket multiplies <b>every atom</b> inside.
        Brackets are not needed for a single polyatomic ion.
      </div>
      <div className="s95-row">
        <span className="s95-stepname s95-inline">Try:</span>
        {ex.map(([x, y]) => (
          <button key={x + y} type="button" className={"s95-chip" + (x === c && y === a ? " on" : "")} onClick={() => { setC(x); setA(y); }}>
            <F s={compoundFormula(ION[x], ION[y])} />
          </button>
        ))}
      </div>
      <div className="s95-pickers">
        <PickSelect label="Cation (+)" value={c} list={CATIONS} onChange={setC} />
        <PickSelect label="Anion (–)" value={a} list={ANIONS} onChange={setA} />
      </div>

      <div className="s95-formulabig s95-pop" key={c + a}>
        <FS segs={withSegs} />
        <span className="s95-fname">{C.name} {A.name.toLowerCase()}</span>
      </div>
      <p className="s95-small">
        Criss-cross gives <F s={plain(formulaSegs(C, A, rawL, rawR, false))} />
        {g > 1 && <> which simplifies by {g}</>}.
      </p>

      {needs ? (
        <>
          <div className="s95-cmp">
            <div className="s95-good">
              <b>✔ With brackets</b>
              <span className="s95-formulabig small"><FS segs={withSegs} /></span>
              <span>The whole group is repeated, so the atoms are counted correctly.</span>
            </div>
            <div className="s95-bad">
              <b>✘ Without brackets</b>
              <span className="s95-formulabig small"><F s={wrongStr} /></span>
              <span>The subscript touches only the last atom. This is a different (wrong) formula.</span>
            </div>
          </div>
          <table className="s95-tbl">
            <caption>Atoms counted in one formula unit</caption>
            <thead>
              <tr><th>Atom</th><th>With brackets</th><th>Without</th></tr>
            </thead>
            <tbody>
              {keys.map((e) => (
                <tr key={e} className={good[e] === bad[e] ? "" : "diff"}>
                  <td>{e}</td>
                  <td>{good[e] || 0}</td>
                  <td>{bad[e] || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <div className="s95-badge ok">
          {C.poly || A.poly
            ? g > 1
              ? <>After dividing by {g}, only one polyatomic ion is left, so the brackets disappear. That is why Ca₂(CO₃)₂ is simply written CaCO₃.</>
              : <>Only one polyatomic ion appears, so brackets are not required.</>
            : <>There is no polyatomic ion here, so brackets are never needed. Pick Mg²⁺ with OH⁻ to see them.</>}
        </div>
      )}
      <p className="s95-small">Note: write <b>Al(OH)₃</b>, not AlOH₃. Check: AlOH₃ would have only one oxygen atom.</p>
    </div>
  );
}

/* ───────────────────────── STEP 5 · PRACTICE ───────────────────────── */
function Work({ ids }) {
  const [L, R] = ids.map((i) => ION[i]);
  const k = calc(L, R);
  const segs = formulaSegs(L, R, k.subL, k.subR, true);
  return (
    <div className="s95-box s95-pop">
      <b>Working</b> <IonLabel ion={L} /> and <IonLabel ion={R} />: criss-cross gives {k.rawL} for <F s={L.sym} /> and {k.rawR} for <F s={R.sym} />
      {k.g > 1 && <>, divide by {k.g} → {k.subL} and {k.subR}</>}. Result: <b><FS segs={segs} /></b>
    </div>
  );
}
function Typed({ prompt, ans, ions, note, n = 1 })  {
  const answer = ions ? compoundFormula(ION[ions[0]], ION[ions[1]]) : ans;
  const [v, setV] = useState("");
  const [st, setSt] = useState(null);
  const [show, setShow] = useState(false);
  const check = () => setSt(norm(v) === norm(answer) ? "ok" : "bad");
  return (
    <div className="s95-q">
      <div className="s95-qhead">
        <span className="s95-num">{n}</span>
        <b>{prompt}</b>
      </div>
      <div className="s95-num-in">
        <input
          value={v}
          placeholder="e.g. Ca(OH)2"
          aria-label="Type the formula"
          onChange={(e) => { setV(e.target.value); setSt(null); }}
          onKeyDown={(e) => e.key === "Enter" && v.trim() && check()}
        />
        <button type="button" className="s95-btn" disabled={!v.trim()} onClick={check}>Check</button>
        <button type="button" className="s95-btn alt" onClick={() => setShow((s) => !s)}>{show ? "Hide working" : "Show working"}</button>
      </div>
      {st === "ok" && <div className="s95-badge ok s95-pop">Correct: <b><F s={answer} /></b></div>}
      {st === "bad" && <div className="s95-badge bad s95-pop">Not quite. Check the valencies, the common factor and the brackets, then try again.</div>}
      {show && (ions ? <Work ids={ions} /> : <div className="s95-box s95-pop"><b>Working</b> {note} Answer: <b><F s={answer} /></b></div>)}
    </div>
  );
}

const nameQ = (f, options, answer, why) => ({ type: "mc", f, options, answer, why });
const SETS = [
  {
    id: "name",
    title: "Q16 · Name them",
    items: [
      nameQ("CO2", ["carbon dioxide", "carbon monoxide", "monocarbon dioxide"], "carbon dioxide", "One C (mono- is dropped for the first element) and two O, so di-: carbon dioxide."),
      nameQ("NO2", ["nitrogen dioxide", "dinitrogen tetroxide", "nitrogen monoxide"], "nitrogen dioxide", "One N and two O: nitrogen dioxide. (N₂O₄ would be dinitrogen tetroxide.)"),
      nameQ("SF6", ["sulfur hexafluoride", "sulfur pentafluoride", "monosulfur hexafluoride"], "sulfur hexafluoride", "Six fluorine atoms, so hexa-, and the second element ends in -ide: sulfur hexafluoride."),
      nameQ("PCl3", ["phosphorus trichloride", "phosphorus dichloride", "phosphorus tetrachloride"], "phosphorus trichloride", "Three chlorine atoms, so tri-: phosphorus trichloride."),
    ],
  },
  {
    id: "write",
    title: "Q17 · Write formulae",
    items: [
      { type: "typed", prompt: "Sodium hydrogencarbonate", ions: ["Na", "HCO3"] },
      { type: "typed", prompt: "Sulfur dioxide", ans: "SO2", note: "This is a covalent compound named with prefixes: di- means 2 oxygen atoms for 1 sulfur atom." },
      { type: "typed", prompt: "Ferric chloride", ions: ["Fe3", "Cl"] },
      { type: "typed", prompt: "Cuprous oxide", ions: ["Cu1", "O"] },
    ],
  },
  {
    id: "ions",
    title: "Q18 · From ions",
    items: [
      { type: "typed", prompt: <>Write the formula formed by <IonLabel ion={ION.Fe3} /> and <IonLabel ion={ION.OH} /></>, ions: ["Fe3", "OH"] },
      { type: "typed", prompt: <>Write the formula formed by <IonLabel ion={ION.K} /> and <IonLabel ion={ION.CO3} /></>, ions: ["K", "CO3"] },
    ],
  },
  {
    id: "more",
    title: "More practice",
    items: [
      { type: "typed", prompt: "Aluminium nitrate", ions: ["Al", "NO3"] },
      { type: "typed", prompt: "Calcium oxide", ions: ["Ca", "O"] },
      { type: "typed", prompt: "Ferric oxide", ions: ["Fe3", "O"] },
      { type: "typed", prompt: <><IonLabel ion={ION.Ca} /> and <IonLabel ion={ION.Br} /></>, ions: ["Ca", "Br"] },
      { type: "typed", prompt: <><IonLabel ion={ION.Al} /> and <IonLabel ion={ION.CO3} /></>, ions: ["Al", "CO3"] },
      { type: "typed", prompt: <><IonLabel ion={ION.NH4} /> and <IonLabel ion={ION.Cl} /></>, ions: ["NH4", "Cl"] },
    ],
  },
];

function PracticeStep() {
  const [setId, setSetId] = useState("name");
  const set = SETS.find((s) => s.id === setId);
  return (
    <div className="s95-lab">
      <div className="s95-row">
        {SETS.map((s) => (
          <button key={s.id} type="button" className={"s95-chip" + (s.id === setId ? " on" : "")} onClick={() => setSetId(s.id)} aria-pressed={s.id === setId}>
            {s.title}
          </button>
        ))}
      </div>
      {setId === "write" && <p className="s95-small">Type digits normally, for example <b>Fe(OH)3</b>. Capital and small letters matter.</p>}
      {set.items.map((it, i) =>
  it.type === "mc" ? (
    <MiniQ key={setId + i} n={i + 1} q={<>Name the compound <F s={it.f} /></>} options={it.options} answer={it.answer} why={it.why} />
  ) : (
    <Typed key={setId + i} n={i + 1} prompt={it.prompt} ans={it.ans} ions={it.ions} note={it.note} />
  )
)}
      <div className="s95-law">
        <b>The recipe</b>
        <ol className="s95-recipe">
          <li>Write the symbols (cation first for ionic compounds).</li>
          <li>Write the valencies or charges (numbers only) below them.</li>
          <li>Criss-cross: each number becomes the subscript of the other partner.</li>
          <li>Divide by the common factor, drop every 1 and add brackets for 2 or more polyatomic ions.</li>
        </ol>
      </div>
    </div>
  );
}

/* ───────────────────────── PAGE ───────────────────────── */
const STEPS = [
  { name: "Valency toolkit", C: ToolkitStep },
  { name: "Covalent formulae", C: CovalentStep },
  { name: "Ionic formulae", C: IonicStep },
  { name: "Why criss-cross works", C: BalanceStep },
  { name: "Brackets", C: BracketStep },
  { name: "Check yourself", C: PracticeStep },
];

export default function Section95() {
  const [step, setStep] = useState(0);
  const Step = STEPS[step].C;
  return (
    <div className="s95-page">
      <div className="s95-head">
        <span className="s95-tag">Section 9.5</span>
        <h1>Writing Chemical Formulae</h1>
      </div>
      <p className="s95-stepname s95-top">{STEPS[step].name}</p>
      <div className="s95-bars" role="tablist" aria-label="Section steps">
        {STEPS.map((s, i) => (
          <button key={s.name} type="button" role="tab" aria-selected={i === step} aria-label={s.name} className={i === step ? "on" : ""} onClick={() => setStep(i)} />
        ))}
      </div>

      <Step key={step} />

      <div className="s95-foot">
        <button type="button" className="s95-btn alt" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
        <span>{step + 1} / {STEPS.length}</span>
        <button type="button" className="s95-btn" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Next →</button>
      </div>
    </div>
  );
}