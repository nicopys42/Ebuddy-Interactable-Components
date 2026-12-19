import { useState } from "react";
import "./9.3 Matter.css";

/* 9.3 Dalton's Atomic Theory (Class 9 Science, Chapter 9)
   Hydrogen = orange, oxygen = indigo everywhere. No sliders. */

const f = (n, d = 2) => String(+Number(n).toFixed(d));
const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

const EL = {
  H: { fill: "#f97316", r: 12, m: 1, name: "Hydrogen" },
  C: { fill: "#475569", r: 16, m: 12, name: "Carbon" },
  N: { fill: "#0ea5e9", r: 15, m: 14, name: "Nitrogen" },
  O: { fill: "#6366f1", r: 18, m: 16, name: "Oxygen" },
  Na: { fill: "#a855f7", r: 20, m: 23, name: "Sodium" },
  Mg: { fill: "#0d9488", r: 20, m: 24, name: "Magnesium" },
  Cl: { fill: "#16a34a", r: 20, m: 35.5, name: "Chlorine" },
};

function Ball({ e, onClick, on, title }) {
  const d = EL[e];
  const s = 22 + d.r * 1.1;
  const st = { width: s, height: s, background: d.fill };
  if (onClick) {
    return (
      <button className={`s93-ball ${on ? "on" : ""}`} style={st} onClick={onClick} title={title} aria-label={title || d.name}>{e}</button>
    );
  }
  return <span className="s93-ball" style={st} title={title}>{e}</span>;
}

function Info({ objective, materials, steps, safety }) {
  return (
    <details className="s93-info">
      <summary>Lab notes: objective, materials and procedure</summary>
      <p><b>Objective:</b> {objective}</p>
      <p><b>Materials:</b> {materials}</p>
      <ol>{steps.map((t) => <li key={t}>{t}</li>)}</ol>
      {safety && <p><b>Safety:</b> {safety}</p>}
    </details>
  );
}

function Bond({ a, b, order, on }) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * 3.5;
  const ny = (dx / L) * 3.5;
  const offs = order === 2 ? [-1, 1] : [0];
  return (
    <g className="s93-fade" style={{ opacity: on ? 1 : 0 }}>
      {offs.map((o) => (
        <line key={o} x1={a[0] + nx * o} y1={a[1] + ny * o} x2={b[0] + nx * o} y2={b[1] + ny * o} stroke="#e2e8f0" strokeWidth="3" />
      ))}
    </g>
  );
}

/* ---------------------------------------------------------------- 1 and 5: atoms rearrange */
const WATER = {
  eq: "Hydrogen + Oxygen → Water     (2 H₂ + O₂ → 2 H₂O)",
  atoms: [
    { e: "H", p: [[55, 95], [250, 80], [450, 98]] },
    { e: "H", p: [[83, 95], [320, 70], [510, 98]] },
    { e: "H", p: [[55, 165], [265, 185], [450, 188]] },
    { e: "H", p: [[83, 165], [335, 190], [510, 188]] },
    { e: "O", p: [[150, 130], [270, 130], [480, 70]] },
    { e: "O", p: [[192, 130], [330, 130], [480, 160]] },
  ],
  bonds0: [[0, 1, 1], [2, 3, 1], [4, 5, 2]],
  bonds2: [[4, 0, 1], [4, 1, 1], [5, 2, 1], [5, 3, 1]],
  g0: [
    { cx: 69, cy: 95, rx: 30, ry: 20, lx: 69, ly: 129, t: "H₂" },
    { cx: 69, cy: 165, rx: 30, ry: 20, lx: 69, ly: 199, t: "H₂" },
    { cx: 171, cy: 130, rx: 42, ry: 28, lx: 171, ly: 172, t: "O₂" },
  ],
  g2: [
    { cx: 480, cy: 86, rx: 54, ry: 38, lx: 566, ly: 90, t: "H₂O" },
    { cx: 480, cy: 176, rx: 54, ry: 38, lx: 566, ly: 180, t: "H₂O" },
  ],
  units: [3, 6, 2],
  obs: [
    <>Two hydrogen molecules (H₂) and one oxygen molecule (O₂). Count the atoms: <b>4 hydrogen</b> and <b>2 oxygen</b>.</>,
    <>The old bonds break. The atoms are <b>not destroyed or changed</b>. They are only free for a moment. Still 4 H and 2 O.</>,
    <>New bonds form. The same 4 H and 2 O atoms now make <b>2 water molecules</b>. The atoms were only rearranged.</>,
  ],
  why: <><b>Why?</b> Atoms are not created or destroyed, so the total mass cannot change (Law of Conservation of Mass). Every water molecule has 2 H atoms (2 u) and 1 O atom (16 u), so H : O is always 2 : 16 = <b>1 : 8</b> by mass (Law of Constant Proportions).</>,
};

const MAG = {
  eq: "Magnesium + Oxygen → Magnesium oxide     (2 Mg + O₂ → 2 MgO)",
  atoms: [
    { e: "Mg", p: [[60, 95], [250, 90], [445, 95]] },
    { e: "Mg", p: [[60, 165], [250, 175], [445, 170]] },
    { e: "O", p: [[150, 130], [330, 115], [487, 95]] },
    { e: "O", p: [[192, 130], [330, 160], [487, 170]] },
  ],
  bonds0: [[2, 3, 2]],
  bonds2: [],
  g0: [{ cx: 171, cy: 130, rx: 42, ry: 28, lx: 171, ly: 172, t: "O₂" }],
  g2: [
    { cx: 466, cy: 95, rx: 56, ry: 32, lx: 566, ly: 99, t: "MgO" },
    { cx: 466, cy: 170, rx: 56, ry: 32, lx: 566, ly: 174, t: "MgO" },
  ],
  units: [3, 4, 2],
  obs: [
    <>A shiny magnesium ribbon is made of Mg atoms. Air has oxygen molecules (O₂). Count: <b>2 Mg</b> and <b>2 O</b> atoms.</>,
    <>The O₂ bond breaks and the magnesium burns with a dazzling white flame. The atoms themselves stay the same.</>,
    <>Each Mg atom has combined with an O atom. A <b>white powder, magnesium oxide (MgO)</b>, is formed. Still 2 Mg and 2 O atoms.</>,
  ],
  why: <><b>Why?</b> The atoms of magnesium have combined with atoms of oxygen. Nothing is lost, so the mass of the white powder equals the mass of the magnesium plus the oxygen that joined it. Mg : O = 24 : 16 = <b>3 : 2</b> by mass, every time.</>,
  note: <>MgO is an ionic compound. It is a crystal of ions, not separate molecules. You will see how in 9.4.</>,
};

function Reaction({ d, info }) {
  const [stage, setStage] = useState(0);
  const cnt = {};
  d.atoms.forEach((a) => { cnt[a.e] = (cnt[a.e] || 0) + 1; });
  const mass = d.atoms.reduce((s, a) => s + EL[a.e].m, 0);
  const btn = ["Break the bonds", "Form new bonds", "Start again"][stage];
  const act = () => setStage(stage === 2 ? 0 : stage + 1);
  const heads = ["Before", "Atoms regroup", "After"];

  return (
    <div className="s93-lab">
      {info}
      <div className="s93-eq">{d.eq}</div>
      <svg className="s93-scene" viewBox="0 0 600 250" role="img" aria-label="Atoms before a reaction, separated, and regrouped into products. The numbers of atoms stay the same.">
        <rect x="0" y="225" width="600" height="25" fill="#0b1724" />
        {[90, 300, 510].map((x, k) => (
          <text key={k} x={x} y="22" style={{ opacity: stage === k ? 1 : 0.4 }}>{heads[k]}</text>
        ))}
        {d.g0.map((g, k) => (
          <g key={`g0${k}`} className="s93-fade" style={{ opacity: stage === 0 ? 1 : 0 }}>
            <ellipse cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} fill="none" stroke="#7dd3fc" strokeWidth="2" strokeDasharray="5 4" />
            <text x={g.lx} y={g.ly} className="s93-dim">{g.t}</text>
          </g>
        ))}
        {d.g2.map((g, k) => (
          <g key={`g2${k}`} className="s93-fade" style={{ opacity: stage === 2 ? 1 : 0 }}>
            <ellipse cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} fill="none" stroke="#7dd3fc" strokeWidth="2" strokeDasharray="5 4" />
            <text x={g.lx} y={g.ly} className="s93-dim">{g.t}</text>
          </g>
        ))}
        {d.bonds0.map(([i, j, o]) => <Bond key={`b0${i}${j}`} a={d.atoms[i].p[0]} b={d.atoms[j].p[0]} order={o} on={stage === 0} />)}
        {d.bonds2.map(([i, j, o]) => <Bond key={`b2${i}${j}`} a={d.atoms[i].p[2]} b={d.atoms[j].p[2]} order={o} on={stage === 2} />)}
        <path d="M262 215 H340" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" opacity="0" />
        {d.atoms.map((a, k) => (
          <g key={k} className="s93-atom" style={{ transform: `translate(${a.p[stage][0]}px, ${a.p[stage][1]}px)` }}>
            <circle r={EL[a.e].r} fill={EL[a.e].fill} stroke="#fff" strokeWidth="1.5" />
            <text y="4">{a.e}</text>
          </g>
        ))}
      </svg>

      <div className="s93-row">
        <button className="s93-btn" onClick={act}>{btn}</button>
        <button className="s93-btn alt" onClick={() => setStage(0)} disabled={stage === 0}>Reset</button>
      </div>
      <div className="s93-obs" aria-live="polite"><b>Observation:</b> {d.obs[stage]}</div>
      <div className="s93-readout">
        {Object.keys(cnt).map((e) => <span key={e}>{EL[e].name} atoms <b>{cnt[e]}</b></span>)}
        <span>Total mass <b>{f(mass)} u</b></span>
        <span>Particles <b>{d.units[stage]}</b></span>
      </div>
      {stage === 2 && (
        <div className="s93-result s93-pop">
          <div className="s93-box">{d.why}</div>
          <p>The number of <b>particles</b> changed, but the number of <b>atoms</b> of each kind did not. (u = atomic mass unit; you will meet it again in 9.7.)</p>
          {d.note && <div className="s93-warn">{d.note}</div>}
        </div>
      )}
    </div>
  );
}

function Rearrange() {
  return (
    <div>
      <div className="s93-lab">
        <div className="s93-law">
          The two laws you just met (conservation of mass and constant proportions) led to <b>Dalton’s Atomic Theory</b>. It tries to explain
          <b> why</b> substances combine in fixed proportions and <b>why</b> there is no loss or gain of mass in a chemical reaction.
        </div>
        <details className="s93-info">
          <summary>Dalton’s answer (tap to reveal)</summary>
          <p>During a chemical reaction, atoms are indivisible and merely <b>rearrange</b>. They are not created or destroyed. Watch it happen below.</p>
        </details>
      </div>
      <Reaction d={WATER} info={
        <Info
          objective="Find out what happens to atoms when hydrogen and oxygen form water."
          materials="A virtual model with hydrogen atoms (orange) and oxygen atoms (indigo)."
          steps={[
            "Count the hydrogen and oxygen atoms before the reaction.",
            "Press Break the bonds and watch the atoms separate.",
            "Press Form new bonds and watch the water molecules form.",
            "Count the atoms and the total mass again and compare.",
          ]}
        />
      } />
    </div>
  );
}

/* ---------------------------------------------------------------- 2: postulates */
const POST = [
  { short: "Atoms", t: "All matter is made up of very tiny particles called atoms, which participate in chemical reactions.", law: "The starting idea: everything is built from atoms." },
  { short: "Indivisible", t: "Atoms are indivisible particles, which cannot be created or destroyed in a chemical reaction.", law: "Explains the Law of Conservation of Mass: no atoms are lost or gained, so no mass is lost or gained." },
  { short: "Same element", t: "Atoms of a given element are identical in mass and chemical properties.", law: "Every atom of an element has the same mass, so a given number of atoms always has the same mass." },
  { short: "Different elements", t: "Atoms of different elements have different masses and chemical properties.", law: "This is why hydrogen and oxygen combine as 1 : 8 by mass and not 1 : 1." },
  { short: "Whole numbers", t: "Atoms combine in the ratio of simple whole numbers to form compounds.", law: "Part of the explanation for the Law of Constant Proportions." },
  { short: "Constant", t: "The relative number and kinds of atoms are constant in a given compound.", law: "Explains the Law of Constant Proportions: the same atoms in the same ratio, from any source." },
];

function Mol({ x, y }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <line x1="0" y1="0" x2="-28" y2="26" stroke="#e2e8f0" strokeWidth="3" />
      <line x1="0" y1="0" x2="28" y2="26" stroke="#e2e8f0" strokeWidth="3" />
      <circle r="18" fill={EL.O.fill} stroke="#fff" strokeWidth="1.5" /><text y="4">O</text>
      <circle cx="-28" cy="26" r="12" fill={EL.H.fill} stroke="#fff" strokeWidth="1.5" /><text x="-28" y="30">H</text>
      <circle cx="28" cy="26" r="12" fill={EL.H.fill} stroke="#fff" strokeWidth="1.5" /><text x="28" y="30">H</text>
    </g>
  );
}

function V1() {
  const [z, setZ] = useState(false);
  return (
    <>
      <svg className="s93-scene" viewBox="0 0 600 190" role="img" aria-label="A drop of water, and the same drop zoomed in to show water molecules made of atoms">
        <g className="s93-fade" style={{ opacity: z ? 0 : 1 }}>
          <path d="M300 30 C340 85 352 110 300 150 C248 110 260 85 300 30 Z" fill="#7dd3fc" stroke="#fff" strokeWidth="2" />
          <text x="300" y="178">A drop of water: what we see</text>
        </g>
        <g className="s93-fade" style={{ opacity: z ? 1 : 0 }}>
          {[[150, 50], [300, 50], [450, 50], [150, 115], [300, 115], [450, 115]].map(([x, y]) => <Mol key={`${x}${y}`} x={x} y={y} />)}
          <text x="300" y="182" className="s93-dim">Zoomed in: molecules made of hydrogen and oxygen atoms</text>
        </g>
      </svg>
      <div className="s93-row">
        <button className="s93-btn" onClick={() => setZ(!z)}>{z ? "Zoom out" : "Zoom in"}</button>
      </div>
    </>
  );
}

function V2() {
  const [w, setW] = useState(null);
  const [n, setN] = useState(0);
  const msg = {
    split: "Try to split it: the atom stays whole. In a chemical reaction atoms are only rearranged.",
    destroy: "Try to destroy it: the atom does not vanish. It just joins other atoms in a new substance.",
    create: "Try to create one: no new atom appears. The atoms at the end are the atoms you started with.",
  };
  const go = (k) => { setW(k); setN(n + 1); };
  return (
    <>
      <svg className="s93-scene" viewBox="0 0 600 150" role="img" aria-label="One atom that cannot be split, destroyed or created in a chemical reaction">
        <g transform="translate(300,70)">
          <g key={n} className={w ? "s93-shake" : ""}>
            <circle r="38" fill={EL.O.fill} stroke="#fff" strokeWidth="2" />
            <text y="7" style={{ fontSize: 22 }}>O</text>
          </g>
        </g>
        <text x="300" y="138" className="s93-dim">An atom in a chemical reaction</text>
      </svg>
      <div className="s93-row">
        <button className="s93-chip" onClick={() => go("split")}>Try to split it</button>
        <button className="s93-chip" onClick={() => go("destroy")}>Try to destroy it</button>
        <button className="s93-chip" onClick={() => go("create")}>Try to create one</button>
      </div>
      {w && <div className="s93-obs s93-pop" key={n}><b>Result:</b> {msg[w]}</div>}
      <div className="s93-warn">In Chapter 8 you learnt that atoms contain electrons, protons and neutrons. Dalton’s idea holds for <b>chemical reactions</b>: the atom stays whole, and only its outer electrons are shared or transferred (see 9.4).</div>
    </>
  );
}

function V3() {
  const [sel, setSel] = useState(null);
  const src = ["air", "water", "sand", "a rock", "a plant", "a metal oxide"];
  return (
    <>
      <p>Oxygen atoms collected from six different places. Tap any atom.</p>
      <div className="s93-blkrow">
        {src.map((s, k) => <Ball key={s} e="O" on={sel === k} title={`Oxygen atom from ${s}`} onClick={() => setSel(k)} />)}
      </div>
      <div className="s93-obs">
        {sel === null ? "Tap an atom to inspect it." : <>Oxygen atom from <b>{src[sel]}</b>: mass <b>16 u</b>, same chemical properties as every other oxygen atom.</>}
      </div>
    </>
  );
}

function V4() {
  const [sel, setSel] = useState("H");
  return (
    <>
      <p>Atoms of different elements. Tap each one.</p>
      <div className="s93-blkrow">
        {Object.keys(EL).map((e) => <Ball key={e} e={e} on={sel === e} title={EL[e].name} onClick={() => setSel(e)} />)}
      </div>
      <div className="s93-obs">
        <b>{EL[sel].name}</b> atom: mass <b>{EL[sel].m} u</b>. No other element has this mass and these properties.
      </div>
    </>
  );
}

const SIMPLE = [
  { n: "Water", f: "H₂O", a: [["H", 2], ["O", 1]] },
  { n: "Carbon dioxide", f: "CO₂", a: [["C", 1], ["O", 2]] },
  { n: "Ammonia", f: "NH₃", a: [["N", 1], ["H", 3]] },
  { n: "Methane", f: "CH₄", a: [["C", 1], ["H", 4]] },
  { n: "Sodium chloride", f: "NaCl", a: [["Na", 1], ["Cl", 1]] },
];

function V5() {
  const [k, setK] = useState(0);
  const c = SIMPLE[k];
  return (
    <>
      <div className="s93-row">
        {SIMPLE.map((x, j) => <button key={x.f} className={`s93-chip ${k === j ? "on" : ""}`} onClick={() => setK(j)}>{x.f}</button>)}
      </div>
      <div className="s93-obs">
        <div className="s93-blkrow" key={k}>
          {c.a.map(([e, n]) => rep(n, (i) => <span className="s93-pop" key={`${e}${i}`}><Ball e={e} /></span>))}
        </div>
      </div>
      <div className="s93-readout">
        <span>{c.n}</span>
        <span>Atoms {c.a.map(([e]) => e).join(" : ")} = <b>{c.a.map(([, n]) => n).join(" : ")}</b></span>
      </div>
      <p>The numbers of atoms are always whole numbers. You never get half an atom.</p>
    </>
  );
}

function V6() {
  const names = ["River", "Borewell", "Ocean"];
  const [s, setS] = useState(0);
  return (
    <>
      <div className="s93-row">
        {names.map((x, j) => <button key={x} className={`s93-chip ${s === j ? "on" : ""}`} onClick={() => setS(j)}>{x} water</button>)}
      </div>
      <div className="s93-samples" key={s}>
        {rep(3, (i) => (
          <div className="s93-sample s93-pop" key={i}>
            <span className="s93-mol"><Ball e="H" /><Ball e="O" /><Ball e="H" /></span>
            Molecule {i + 1} from {names[s].toLowerCase()} water
          </div>
        ))}
      </div>
      <div className="s93-obs">Every molecule has <b>2 H atoms and 1 O atom</b>. Mass: 2 × 1 u : 1 × 16 u = 2 : 16 = <b>1 : 8</b>. This is the 1 : 8 you found in 9.2.</div>
    </>
  );
}

const VIS = [V1, V2, V3, V4, V5, V6];

function Postulates() {
  const [k, setK] = useState(0);
  const [seen, setSeen] = useState({ 0: true });
  const pick = (j) => { setK(j); setSeen((s) => ({ ...s, [j]: true })); };
  const V = VIS[k];
  return (
    <div className="s93-lab">
      <p><b>John Dalton postulated that…</b> A postulate is a basic assumption accepted as true, from which further ideas are developed. Open each one and test it.</p>
      <div className="s93-row">
        {POST.map((p, j) => (
          <button key={p.short} className={`s93-chip ${k === j ? "on" : ""}`} onClick={() => pick(j)}>{j + 1}. {p.short}</button>
        ))}
      </div>
      <div className="s93-post" key={`t${k}`}>{POST[k].t}</div>
      <V key={k} />
      <div className="s93-box"><b>Connection:</b> {POST[k].law}</div>
      <div className="s93-row">
        <span className="s93-rowlabel">Postulates opened: {Object.keys(seen).length} of 6</span>
        <button className="s93-btn alt" onClick={() => pick(Math.min(5, k + 1))} disabled={k === 5}>Next postulate</button>
      </div>
      <div className="s93-sci">
        <div className="s93-face">JD</div>
        <div>
          <b>Meet a Scientist: John Dalton</b>
          <p>Dalton was born in England. In 1793 he moved to Manchester to teach mathematics, physics and chemistry at a college, and spent most of his life teaching and researching there. In 1808 he presented his atomic theory, a turning point in the study of matter.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 3: fixed ratios */
const CMP = [
  { n: "Water", f: "H₂O", a: [["H", 2], ["O", 1]], ratio: "1 : 8" },
  { n: "Carbon dioxide", f: "CO₂", a: [["C", 1], ["O", 2]], ratio: "3 : 8" },
  { n: "Carbon monoxide", f: "CO", a: [["C", 1], ["O", 1]], ratio: "3 : 4" },
  { n: "Sodium chloride", f: "NaCl", a: [["Na", 1], ["Cl", 1]], ratio: "23 : 35.5", note: "NaCl is ionic and forms a crystal, so we count formula units (see 9.8). The mass ratio works in the same way." },
];

function Proportions() {
  const [ci, setCi] = useState(0);
  const [n, setN] = useState(1);
  const c = CMP[ci];
  const rows = c.a.map(([e, k]) => ({ e, k: k * n, m: EL[e].m, tot: EL[e].m * k * n }));
  const [A, B] = rows;
  return (
    <div className="s93-lab">
      <p><b>Why are the masses always in a fixed ratio?</b> Atoms of an element have a fixed mass, and a compound always has the same atoms in the same ratio. Choose a compound and how many units of it to make.</p>
      <Info
        objective="Show that the mass ratio in a compound does not change, however many units are made."
        materials="A virtual set of atoms and a table of atomic masses (in u)."
        steps={[
          "Choose a compound.",
          "Choose how many units of it to build.",
          "Read the number of atoms and the total mass of each element.",
          "Compare the mass ratio for 1, 2 and 5 units.",
        ]}
      />
      <div className="s93-row">
        <span className="s93-rowlabel">Compound:</span>
        {CMP.map((x, k) => <button key={x.f} className={`s93-chip ${ci === k ? "on" : ""}`} onClick={() => setCi(k)}>{x.n} ({x.f})</button>)}
      </div>
      <div className="s93-row">
        <span className="s93-rowlabel">Units built:</span>
        {[1, 2, 5].map((v) => <button key={v} className={`s93-chip ${n === v ? "on" : ""}`} onClick={() => setN(v)}>{v}</button>)}
      </div>
      <div className="s93-obs">
        <div className="s93-blkrow" key={`${ci}-${n}`}>
          {rows.map((r) => rep(r.k, (i) => <span className="s93-pop" key={`${r.e}${i}`}><Ball e={r.e} /></span>))}
        </div>
      </div>
      <div className="s93-scroll">
        <table className="s93-table">
          <thead><tr><th>Element</th><th>Atoms</th><th>Mass of one atom</th><th>Total mass</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.e}><td>{EL[r.e].name}</td><td>{r.k}</td><td>{r.m} u</td><td>{f(r.tot)} u</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="s93-readout">
        <span>Mass ratio {A.e} : {B.e} = <b>{f(A.tot)} : {f(B.tot)}</b></span>
        <span>Simplest <b>{c.ratio}</b></span>
        <span>Per 1 u of {A.e}: <b>{f(B.tot / A.tot)} u</b> of {B.e}</span>
      </div>
      {c.note && <div className="s93-warn">{c.note}</div>}
      <div className="s93-box">
        <b>Dalton’s explanation:</b> every unit has the same atoms, and every atom of an element has the same mass. So the mass ratio cannot change. Try 1, 2 and 5 units: the masses grow, the ratio stays put.
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 4: what if */
function WhatIf() {
  const [mode, setMode] = useState("dalton");
  const names = ["River", "Borewell", "Ocean"];
  const S = mode === "dalton" ? [[2, 1], [2, 1], [2, 1]] : [[2, 1], [3, 1], [1, 1]];
  const [open, setOpen] = useState(false);
  return (
    <div className="s93-lab">
      <div className="s93-law"><b>What if…</b> atoms could combine in any ratio and not in a fixed ratio? How would this affect the substances around us?</div>
      <div className="s93-row">
        <button className={`s93-chip ${mode === "dalton" ? "on" : ""}`} onClick={() => setMode("dalton")}>Real world: fixed ratio</button>
        <button className={`s93-chip ${mode === "any" ? "on" : ""}`} onClick={() => setMode("any")}>Imaginary world: any ratio</button>
      </div>
      <div className="s93-samples" key={mode}>
        {S.map(([h, o], i) => (
          <div className="s93-sample s93-pop" key={i}>
            <b>{names[i]} “water”</b>
            <span className="s93-blkrow">
              {rep(h, (j) => <Ball key={`h${j}`} e="H" />)}
              {rep(o, (j) => <Ball key={`o${j}`} e="O" />)}
            </span>
            {h} H : {o} O
            <span>Mass ratio H : O = {h} : {16 * o} = <b>1 : {f((16 * o) / h)}</b></span>
          </div>
        ))}
      </div>
      {mode === "dalton" ? (
        <div className="s93-box s93-pop"><b>Fixed ratio:</b> all three samples are 1 : 8. They are the same substance, so we can recognise it, make it and rely on it.</div>
      ) : (
        <div className="s93-bad-box s93-pop"><b>Any ratio:</b> three samples, three different ratios. We could not tell whether they are the same substance. Their properties could change from sample to sample.</div>
      )}
      <div className="s93-row">
        <button className="s93-btn alt" onClick={() => setOpen(!open)}>{open ? "Hide the thinking prompt" : "Think it through"}</button>
      </div>
      {open && (
        <div className="s93-obs s93-pop">
          Medicines, foods and fuels would differ each time they were made. One formula could not describe a substance. In reality, a different ratio of the same atoms gives a <b>different compound with different properties</b>. For example, hydrogen peroxide (H₂O₂) is not water.
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- 6: ponder */
function ChoiceQ({ n, text, opts, correct, why }) {
  const [pick, setPick] = useState(null);
  return (
    <div className="s93-q">
      <div className="s93-qhead"><span className="s93-num">{n}</span><span>{text}</span></div>
      <div className="s93-opts">
        {opts.map((t, i) => (
          <button key={t} disabled={pick !== null}
            className={`s93-opt ${pick !== null && i === correct ? "ok" : ""} ${pick === i && i !== correct ? "bad" : ""}`}
            onClick={() => setPick(i)}>{t}</button>
        ))}
      </div>
      {pick !== null && <div className="s93-box s93-pop"><b>{pick === correct ? "Correct." : "Not quite."}</b> {why}</div>}
    </div>
  );
}

function Ponder() {
  return (
    <div className="s93-lab">
      <p><b>Pause and Ponder.</b> Question 7 is from your textbook. The next two are extra checks.</p>
      <ChoiceQ n={7}
        text={<><b>Assertion (A):</b> 2 g of hydrogen combines with 16 g of oxygen to form 18 g of water.<br /><b>Reason (R):</b> According to Dalton’s Atomic Theory, atoms combine in a simple whole number ratio by mass to form compounds.</>}
        opts={[
          "(i) Both A and R are true, and R is the correct explanation of A.",
          "(ii) Both A and R are true, but R is not the correct explanation of A.",
          "(iii) A is true, but R is false.",
          "(iv) A is false, but R is true.",
        ]}
        correct={2}
        why="A is true: 2 g + 16 g = 18 g, and H : O = 1 : 8. R is false: Dalton said atoms combine in simple whole-number ratios of their numbers, not of their masses. Atoms have different masses, so the mass ratio is not a simple whole-number ratio (water is 1 : 8, NaCl is 23 : 35.5)." />
      <ChoiceQ n="★"
        text="Which postulate explains why no mass is lost or gained in a chemical reaction?"
        opts={[
          "Atoms cannot be created or destroyed in a chemical reaction.",
          "Atoms of different elements have different masses.",
          "All matter is made up of very tiny particles.",
        ]}
        correct={0}
        why="If atoms are only rearranged, the same atoms (and the same mass) are present before and after." />
      <ChoiceQ n="★"
        text="In the reaction 2 H₂ + O₂ → 2 H₂O, how many hydrogen atoms are there in the products?"
        opts={["2", "4", "6"]}
        correct={1}
        why="The atoms are only rearranged: 4 hydrogen atoms went in, so 4 hydrogen atoms are in the 2 water molecules." />

      <div className="s93-recap">
        <div><span className="s93-blkrow"><Ball e="H" /><Ball e="O" /></span><span>Atoms are rearranged, never created or destroyed</span></div>
        <div><span className="s93-blkrow"><Ball e="Na" /><Ball e="Cl" /></span><span>Same atoms in a fixed ratio give a fixed mass ratio</span></div>
        <div><span className="s93-mol"><Ball e="H" /><Ball e="O" /><Ball e="H" /></span><span>Next: how atoms combine to form molecules (9.4)</span></div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- page */
const STEPS = [
  { name: "From the laws to atoms", c: "#0ea5e9", C: Rearrange },
  { name: "Dalton’s six postulates", c: "#f97316", C: Postulates },
  { name: "Why mass ratios are fixed", c: "#6366f1", C: Proportions },
  { name: "What if atoms combined in any ratio?", c: "#ec4899", C: WhatIf },
  { name: "Magnesium burns in air", c: "#ef4444", C: () => (
    <Reaction d={MAG} info={
      <Info
        objective="See that magnesium atoms combine with oxygen atoms to form magnesium oxide, and that no atoms are lost."
        materials="A virtual model with magnesium atoms (teal) and oxygen atoms (indigo)."
        steps={[
          "Count the magnesium and oxygen atoms before burning.",
          "Press Break the bonds and watch the O₂ molecule separate.",
          "Press Form new bonds to see the white powder form.",
          "Count the atoms again and compare.",
        ]}
        safety="Burning magnesium gives a dazzling flame that can damage the eyes. This is a virtual lab only."
      />
    } />
  ) },
  { name: "Pause and Ponder", c: "#a855f7", C: Ponder },
];

export default function Section93() {
  const [i, setI] = useState(0);
  const Cur = STEPS[i].C;
return (
  <div className="s93-page">
    <header className="s93-hero">
      <h1>9.3 Dalton’s Atomic Theory</h1>
      <p>{STEPS[i].name}</p>
    </header>

    <ol className="s93-bars" aria-label="Steps">
      {STEPS.map((s, k) => (
        <li key={s.name} className={k === i ? "on" : ""}>
          <button
            aria-label={`Step ${k + 1}: ${s.name}`}
            aria-current={k === i ? "step" : undefined}
            title={s.name}
            onClick={() => setI(k)}
          />
        </li>
      ))}
    </ol>

    <Cur key={i} />
    <div className="s93-foot">
      <button className="s93-btn alt" onClick={() => setI(i - 1)} disabled={i === 0}>Back</button>
      <span>Step {i + 1} of {STEPS.length}</span>
      <button className="s93-btn" onClick={() => setI(i + 1)} disabled={i === STEPS.length - 1}>Next</button>
    </div>
  </div>
);
}