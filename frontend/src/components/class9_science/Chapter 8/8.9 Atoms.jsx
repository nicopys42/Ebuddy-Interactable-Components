import { useState } from "react";
import "./8.9 Atoms.css";

/* ---------- shared helpers ---------- */
const R = [24, 35, 46, 57];
const COL = ["#38bdf8", "#a78bfa", "#fbbf24", "#34d399"];
const dist = (z) => [
  Math.min(z, 2),
  Math.min(Math.max(z - 2, 0), 8),
  Math.min(Math.max(z - 10, 0), 8),
  Math.max(z - 18, 0),
];
const outerIdx = (c) => { let o = 0; c.forEach((v, s) => { if (v > 0) o = s; }); return o; };
const fmt = (x) => Number(x.toFixed(3));

function Sym({ a, z, x }) {
  return (
    <span className="p89-sym" aria-label={`${x}, mass number ${a}, atomic number ${z}`}>
      <i><span>{a}</span><span>{z}</span></i>
      <b>{x}</b>
    </span>
  );
}

/* ---------- row of atoms: nucleus (protons + neutrons) and electron shells ---------- */
function Atoms({ items, sel = -1, hl = null, spin = true }) {
  const N = items.length;
  return (
    <svg className="p89-scene" viewBox="0 0 420 175" role="img" aria-label="Atoms with their nuclei and electron shells">
      {items.map((it, k) => {
        const cx = ((k + 0.5) * 420) / N;
        const cy = 82;
        const c = dist(it.z);
        const oi = outerIdx(c);
        const t = it.z + it.n;
        const dotR = t <= 3 ? 6 : t <= 14 ? 3.5 : 2.4;
        const sp = t <= 3 ? 7 : t <= 14 ? 4 : 2.9;

        const list = [];
        let pc = 0, nc = 0;
        for (let i = 0; i < t; i++) {
          const wantP = (i % 2 === 0 && pc < it.z) || nc >= it.n;
          if (wantP && pc < it.z) { list.push("p"); pc++; } else { list.push("n"); nc++; }
        }

        return (
          <g key={`${it.label}-${k}`}>
            {sel === k && <circle cx={cx} cy={cy} r="66" fill="rgba(255,255,255,.08)" stroke="#10b981" strokeWidth="2" strokeDasharray="4 4" />}

            {c.map((cnt, s) => {
              if (cnt === 0) return null;
              const ringOn = hl === "v" && s === oi;
              const eo = hl === "v" ? (s === oi ? 1 : 0.3) : hl === "e" || !hl ? 1 : 0.3;
              const glow = ringOn || hl === "e";
              return (
                <g key={s} className={`p89-spin ${s % 2 ? "rev" : ""} ${spin ? "" : "off"}`} style={{ "--t": `${7 + s * 4}s` }}>
                  <circle cx={cx} cy={cy} r={R[s]} fill="none" stroke={ringOn ? "#10b981" : "rgba(255,255,255,.3)"} strokeWidth={ringOn ? 2.5 : 1.2} />
                  {Array.from({ length: cnt }).map((_, i) => {
                    const a = (i / cnt) * Math.PI * 2 - Math.PI / 2 + s * 0.5;
                    return (
                      <circle key={i} className={`dim ${glow ? "p89-glow" : ""}`} style={{ opacity: eo }}
                        cx={cx + R[s] * Math.cos(a)} cy={cy + R[s] * Math.sin(a)} r="3.2" fill={COL[s]} stroke="#fff" strokeWidth=".8" />
                    );
                  })}
                </g>
              );
            })}

            {list.map((tp, i) => {
              const rr = sp * Math.sqrt(i + 0.5);
              const a = i * 2.39996;
              const nucDim = hl === "e" || hl === "v";
              const op = nucDim ? 0.3 : tp === "p" ? (hl === "n" ? 0.2 : 1) : hl === "p" ? 0.2 : 1;
              return (
                <circle key={i} className="dim" style={{ opacity: op }}
                  cx={cx + rr * Math.cos(a)} cy={cy + rr * Math.sin(a)} r={dotR}
                  fill={tp === "p" ? "#f87171" : "#cbd5e1"} stroke="#fff" strokeWidth=".6" />
              );
            })}

            <text x={cx} y="158" className="p89-lab2">{it.label}</text>
            <text x={cx} y="170" className="p89-lab3">{it.z}p, {it.n}n</text>
          </g>
        );
      })}
    </svg>
  );
}

const Key = () => (
  <div className="p89-row" style={{ fontSize: 12, gap: 14 }}>
    <span><b style={{ color: "#f87171" }}>●</b> proton</span>
    <span><b style={{ color: "#94a3b8" }}>●</b> neutron</span>
    <span><b style={{ color: "#38bdf8" }}>●</b> electron</span>
  </div>
);

/* ---------- slide 1: isotopes ---------- */
const FAM = [
  {
    name: "Hydrogen", x: "H", z: 1,
    iso: [
      { label: "Protium", a: 1, note: "about 99.98% of natural hydrogen" },
      { label: "Deuterium", a: 2, note: "about 0.015%" },
      { label: "Tritium", a: 3, note: "found only in traces" },
    ],
  },
  {
    name: "Carbon", x: "C", z: 6,
    iso: [
      { label: "C-12", a: 12, note: "the most abundant isotope in nature" },
      { label: "C-13", a: 13, note: "" },
      { label: "C-14", a: 14, note: "" },
    ],
  },
];

function Isotopes() {
  const [f, setF] = useState(0);
  const [sel, setSel] = useState(0);
  const [show, setShow] = useState(false);
  const fam = FAM[f];
  const cur = fam.iso[sel];
  const n = cur.a - fam.z;
  const items = fam.iso.map((i) => ({ label: i.label, z: fam.z, n: i.a - fam.z }));

  const pickFam = (k) => { setF(k); setSel(0); setShow(false); };

  return (
    <>
      <div className="p89-def">
        Dalton proposed that all atoms of an element are identical and have the same mass. But scientists later discovered atoms
        of the same element with the <b>same number of protons</b> (atomic number, Z) but <b>different numbers of neutrons</b>,
        and so different <b>mass numbers</b> (A = p⁺ + n⁰). These "twin atoms" are called <b>isotopes</b>.
      </div>

      <div className="p89-lab">
        <div className="p89-row" role="group" aria-label="Choose an element">
          {FAM.map((x, k) => (
            <button key={x.x} className={`p89-chip ${f === k ? "on" : ""}`} aria-pressed={f === k} onClick={() => pickFam(k)}>{x.name}</button>
          ))}
        </div>

        <Atoms items={items} sel={sel} />
        <Key />

        <div className="p89-row" role="group" aria-label="Choose an isotope">
          {fam.iso.map((i, k) => (
            <button key={i.label} className={`p89-chip ${sel === k ? "on" : ""}`} aria-pressed={sel === k} onClick={() => setSel(k)}>{i.label}</button>
          ))}
        </div>

        <div className="p89-symrow">
          <Sym a={cur.a} z={fam.z} x={fam.x} />
          <div>
            <b>{cur.label}</b>
            <p>{cur.note || `An isotope of ${fam.name.toLowerCase()}.`}</p>
          </div>
        </div>

        <div className="p89-formula">
          A = p⁺ + n⁰ = {fam.z} + {n} = {cur.a}
          <small>so the number of neutrons is n = A − Z = {cur.a} − {fam.z} = {n}</small>
        </div>

        <div className="p89-stats4">
          <div className="p89-stat"><b>{fam.z}</b>Atomic number Z (protons)</div>
          <div className="p89-stat"><b>{n}</b>Neutrons</div>
          <div className="p89-stat"><b>{cur.a}</b>Mass number A</div>
          <div className="p89-stat"><b>{show ? fam.z : "?"}</b>Electrons</div>
        </div>

        {fam.x === "H" && (
          <div className="p89-meet">All three contain one proton. Deuterium has one neutron and tritium has two.</div>
        )}
        {fam.x === "C" && (
          <div className="p89-meet">Each carbon isotope has six protons and six electrons. The three differ only in the number of neutrons.</div>
        )}

        <div className="p89-meet">
          <b>Think:</b> how many electrons does each of these isotopes have?{" "}
          {show
            ? <>Each has {fam.z}, the same as its protons, so every isotope of {fam.name.toLowerCase()} is electrically neutral.</>
            : <button className="p89-btn" style={{ padding: "4px 14px", marginLeft: 6 }} onClick={() => setShow(true)}>Show the answer</button>}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 2: same chemistry, different physics ---------- */
const CARB = [
  { label: "C-12", z: 6, n: 6 },
  { label: "C-13", z: 6, n: 7 },
  { label: "C-14", z: 6, n: 8 },
];
const PROPS = [
  { k: "p", label: "Protons", hl: "p", same: true, text: "6 in every carbon isotope. The atomic number Z is the same, so they are all carbon." },
  { k: "e", label: "Electrons", hl: "e", same: true, text: "6 in every isotope (electrons = protons), arranged as 2, 4." },
  { k: "v", label: "Valence electrons", hl: "v", same: true, text: "4 in every isotope. Chemical properties depend mainly on valence electrons." },
  { k: "n", label: "Neutrons", hl: "n", same: false, text: "6, 7 and 8. This is the only particle count that changes." },
  { k: "a", label: "Mass number", hl: "a", same: false, text: "12, 13 and 14, because A = p⁺ + n⁰ = 6 + 6, 6 + 7 and 6 + 8." },
  { k: "phys", label: "Melting and boiling points", hl: "a", same: false, text: "Isotopes differ in physical properties such as boiling and melting points." },
];

function Compare() {
  const [cur, setCur] = useState(null);
  const [seen, setSeen] = useState({});
  const pr = PROPS.find((p) => p.k === cur);
  const all = Object.keys(seen).length === PROPS.length;

  return (
    <>
      <div className="p89-def">
        The chemical properties of isotopes are similar because they have the <b>same number of electrons</b> and the same
        electronic configuration. Chemical properties depend mainly on the number of <b>valence electrons</b>. Isotopes differ
        in their <b>physical properties</b>, for example boiling and melting points.
      </div>

      <div className="p89-lab">
        <Atoms items={CARB} hl={pr ? pr.hl : null} />
        <Key />

        <div className="p89-row" role="group" aria-label="Choose a property to compare">
          {PROPS.map((p) => (
            <button key={p.k} className={`p89-chip ${cur === p.k ? "on" : ""} ${seen[p.k] ? "done" : ""}`} aria-pressed={cur === p.k}
              onClick={() => { setCur(p.k); setSeen((s) => ({ ...s, [p.k]: true })); }}>
              {p.label}
            </button>
          ))}
        </div>

        {pr ? (
          pr.same
            ? <div className="p89-meet"><b>Same in all three.</b> {pr.text}</div>
            : <div className="p89-box"><b>Different.</b> {pr.text}</div>
        ) : (
          <div className="p89-meet"><b>Try it:</b> tap each property. The part of the atom it describes lights up, and you see whether it is the same in C-12, C-13 and C-14.</div>
        )}

        {all && (
          <div className="p89-def">
            <b>So:</b> same protons, electrons and valence electrons give the <b>same chemical properties</b>. Different numbers of
            neutrons change the mass, so the <b>physical properties</b> differ.
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 3: average atomic mass ---------- */
const BLUE = "#38bdf8";
const ORANGE = "#fb923c";
const HEAVY = new Set([2, 7, 11, 16, 19, 23, 28, 30, 35, 38]);

function Average() {
  const [mode, setMode] = useState("w");
  const [step, setStep] = useState(0);

  const wLines = [
    "Cl-35 is 75% (3 parts) and Cl-37 is 25% (1 part): the ratio is 3 : 1",
    "Average mass = (35 × 75/100) + (37 × 25/100)",
    "= (35 × 3/4) + (37 × 1/4) = (105 + 37)/4",
    "= 142/4 = 35.5 u",
  ];

  return (
    <>
      <div className="p89-def">
        Chlorine occurs as two isotopes: one of mass 35 u and one of mass 37 u, in the ratio 3 : 1. The atomic mass of an element
        is the <b>average atomic mass</b> of its naturally occurring isotopes, worked out as a <b>weighted average</b> that uses
        the natural abundance of each isotope.
      </div>

      <div className="p89-lab">
        <svg className="p89-scene" viewBox="0 0 400 190" role="img" aria-label="Forty chlorine atoms: thirty of mass 35 and ten of mass 37">
          {Array.from({ length: 40 }).map((_, i) => {
            const x = 40 + (i % 8) * 46;
            const y = 24 + Math.floor(i / 8) * 34;
            const heavy = HEAVY.has(i);
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="14" fill={heavy ? ORANGE : BLUE} stroke="#fff" strokeWidth="1.5" />
                <text x={x} y={y + 4} className="p89-lab3" style={{ opacity: 1, fill: "#0f172a" }}>{heavy ? 37 : 35}</text>
              </g>
            );
          })}
        </svg>

        <div className="p89-row" style={{ fontSize: 13 }}>
          <span><b style={{ color: BLUE }}>●</b> Cl-35: 30 of 40 atoms = 75%</span>
          <span><b style={{ color: ORANGE }}>●</b> Cl-37: 10 of 40 atoms = 25%</span>
        </div>

        <div className="p89-row" role="group" aria-label="Choose a method">
          <button className={`p89-chip ${mode === "s" ? "on" : ""}`} aria-pressed={mode === "s"} onClick={() => { setMode("s"); setStep(0); }}>Simple average</button>
          <button className={`p89-chip ${mode === "w" ? "on" : ""}`} aria-pressed={mode === "w"} onClick={() => { setMode("w"); setStep(0); }}>Weighted average</button>
        </div>

        {mode === "s" ? (
          <>
            <div className="p89-formula">
              (35 + 37)/2 = 72/2 = 36 u
              <small>This treats both isotopes as equally common, which is not true in nature.</small>
            </div>
            <div className="p89-bad"><b>Not accurate.</b> Most chlorine atoms are Cl-35, so the simple average of 36 u is too high.</div>
          </>
        ) : (
          <>
            <div className="p89-formula">
              {step === 0 ? "Tap “Next step” to build the weighted average." : wLines.slice(0, step).map((l, i) => <div key={i}>{l}</div>)}
              <small>Average atomic mass = Σ (isotope mass × % abundance / 100)</small>
            </div>
            <div className="p89-row">
              <button className="p89-btn" disabled={step >= wLines.length} onClick={() => setStep(step + 1)}>Next step</button>
              <button className="p89-btn alt" disabled={step === 0} onClick={() => setStep(0)}>Restart</button>
            </div>
            {step >= wLines.length && (
              <div className="p89-meet"><b>Result: 35.5 u.</b> No single chlorine atom has a mass of 35.5 u. In 1 million chlorine atoms, about 7.5 lakh are Cl-35 and 2.5 lakh are Cl-37, and their weighted average mass is 35.5 u.</div>
            )}
          </>
        )}

        <div className="p89-box">
          <b>Ready to go beyond: the atomic mass unit</b>
          Atoms are far too tiny to weigh in kilograms or grams. Just as a grain of wheat is easier to weigh in milligrams,
          scientists use the unified atomic mass unit (u) for atoms. It was earlier written as amu.
        </div>
      </div>
    </>
  );
}

/* ---------- slide 4: average atomic mass calculator ---------- */
const MASSES = [
  { name: "Chlorine", rows: [["Cl-35", 35, 75], ["Cl-37", 37, 25]] },
  { name: "Bromine", rows: [["Br-79", 79, 49.7], ["Br-81", 81, 50.3]] },
];

function Calc() {
  const [e, setE] = useState(1);
  const [done, setDone] = useState({});
  const el = MASSES[e];
  const keyOf = (k) => `${e}-${k}`;
  const count = el.rows.filter((_, k) => done[keyOf(k)]).length;
  const total = el.rows.reduce((s, r) => s + (r[1] * r[2]) / 100, 0);
  const exact = fmt(total);
  const r1 = Number(total.toFixed(1));

  return (
    <>
      <div className="p89-def">
        <b>Average atomic mass</b> = (m₁ × a₁)/100 + (m₂ × a₂)/100 + …, where m is the mass of each isotope and a is its percentage abundance.
      </div>

      <div className="p89-lab">
        <div className="p89-row" role="group" aria-label="Choose an element">
          {MASSES.map((x, k) => (
            <button key={x.name} className={`p89-chip ${e === k ? "on" : ""}`} aria-pressed={e === k} onClick={() => setE(k)}>{x.name}</button>
          ))}
        </div>

        <div className="p89-wrap">
          <table>
            <thead>
              <tr><th>Isotope</th><th>Mass (u)</th><th>Abundance (%)</th><th>Mass × abundance / 100</th></tr>
            </thead>
            <tbody>
              {el.rows.map((r, k) => (
                <tr key={r[0]}>
                  <td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td>
                  <td>
                    {done[keyOf(k)]
                      ? `${r[1]} × ${r[2]}/100 = ${fmt((r[1] * r[2]) / 100)}`
                      : <button className="p89-btn" onClick={() => setDone((d) => ({ ...d, [keyOf(k)]: true }))}>Calculate</button>}
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan="3"><b>Average atomic mass</b></td>
                <td><b>{count === el.rows.length ? (exact === r1 ? `${r1} u` : `${exact} ≈ ${r1} u`) : "?"}</b></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p89-row">
          <button className="p89-btn" disabled={count === el.rows.length} onClick={() => setDone((d) => { const n = { ...d }; el.rows.forEach((_, k) => (n[keyOf(k)] = true)); return n; })}>Calculate all</button>
          <button className="p89-btn alt" disabled={count === 0} onClick={() => setDone((d) => { const n = { ...d }; el.rows.forEach((_, k) => delete n[keyOf(k)]); return n; })}>Reset</button>
        </div>

        {el.name === "Chlorine" ? (
          <div className="p89-meet"><b>Check:</b> this matches the 35.5 u you found on the last slide.</div>
        ) : (
          <div className="p89-meet"><b>Pause and ponder:</b> bromine exists as two isotopes, ⁷⁹Br (49.7%) and ⁸¹Br (50.3%). Calculate both contributions to find the average atomic mass of a bromine atom. The two isotopes are almost equally common, so the answer is close to the middle of 79 and 81.</div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 5: isobars ---------- */
const ISOB = [
  { label: "Argon", x: "Ar", z: 18, n: 22 },
  { label: "Potassium", x: "K", z: 19, n: 21 },
  { label: "Calcium", x: "Ca", z: 20, n: 20 },
];
const IHL = [
  { k: "a", label: "Mass number" },
  { k: "p", label: "Protons" },
  { k: "n", label: "Neutrons" },
  { k: "e", label: "Electrons" },
];

function Isobars() {
  const [sel, setSel] = useState(0);
  const [hl, setHl] = useState("a");
  const el = ISOB[sel];
  const A = el.z + el.n;

  const msg = {
    a: "All three have the mass number 40.",
    p: "18, 19 and 20 protons: different atomic numbers, so they are different elements.",
    n: "22, 21 and 20 neutrons. The neutrons make up the difference so that the total stays 40.",
    e: "18, 19 and 20 electrons: the same as their protons.",
  };

  return (
    <>
      <div className="p89-def">
        You have learnt that atoms with the same atomic number but different mass numbers are isotopes. What if atoms have the same
        mass number but different atomic numbers? Atoms of different elements with the <b>same mass number</b> but <b>different
        atomic numbers</b> are called <b>isobars</b>.
      </div>

      <div className="p89-lab">
        <Atoms items={ISOB} sel={sel} hl={hl} />
        <Key />

        <div className="p89-row" role="group" aria-label="Choose an element">
          {ISOB.map((x, k) => (
            <button key={x.x} className={`p89-chip ${sel === k ? "on" : ""}`} aria-pressed={sel === k} onClick={() => setSel(k)}>{x.label}</button>
          ))}
        </div>

        <div className="p89-symrow"><Sym a={A} z={el.z} x={el.x} /><b>{el.label}-{A}</b></div>

        <svg className="p89-scene" viewBox="0 0 400 64" role="img" aria-label={`${el.z} protons and ${el.n} neutrons make 40 particles`}>
          {Array.from({ length: 40 }).map((_, i) => (
            <rect key={i} x={10 + i * 9.5} y="10" width="8" height="28" rx="2" fill={i < el.z ? "#f87171" : "#cbd5e1"} />
          ))}
          <text x="200" y="56" className="p89-lab2">{el.z} protons + {el.n} neutrons = {A}</text>
        </svg>

        <div className="p89-formula">
          A = Z + n = {el.z} + {el.n} = {A}
          <small>Z changes from 18 to 19 to 20, yet A stays 40</small>
        </div>

        <div className="p89-row" role="group" aria-label="Choose a property to highlight">
          {IHL.map((h) => (
            <button key={h.k} className={`p89-chip ${hl === h.k ? "on" : ""}`} aria-pressed={hl === h.k} onClick={() => setHl(h.k)}>{h.label}</button>
          ))}
        </div>
        <div className="p89-meet">{msg[hl]}</div>

        <div className="p89-two">
          <div className="p89-box"><b>Isotopes</b>Same Z, different A. Example: C-12 and C-14 are both carbon.</div>
          <div className="p89-box"><b>Isobars</b>Same A, different Z. Example: Ar-40, K-40 and Ca-40 are different elements.</div>
        </div>
      </div>
    </>
  );
}

/* ---------- slide 6: isotope or isobar? ---------- */
const POOL = [
  { id: "H-1", x: "H", z: 1, a: 1 }, { id: "H-2", x: "H", z: 1, a: 2 }, { id: "H-3", x: "H", z: 1, a: 3 },
  { id: "C-12", x: "C", z: 6, a: 12 }, { id: "C-13", x: "C", z: 6, a: 13 }, { id: "C-14", x: "C", z: 6, a: 14 },
  { id: "Cl-35", x: "Cl", z: 17, a: 35 }, { id: "Cl-37", x: "Cl", z: 17, a: 37 },
  { id: "Ar-40", x: "Ar", z: 18, a: 40 }, { id: "K-40", x: "K", z: 19, a: 40 }, { id: "Ca-40", x: "Ca", z: 20, a: 40 },
];

function Classify() {
  const [picks, setPicks] = useState(["C-12", "C-14"]);
  const [found, setFound] = useState({ isotopes: true });
  const sel = picks.map((id) => POOL.find((p) => p.id === id));

  const toggle = (id) => {
    let next;
    if (picks.includes(id)) next = picks.filter((p) => p !== id);
    else next = [...picks.slice(-1), id];
    setPicks(next);
    if (next.length === 2) {
      const [a, b] = next.map((i) => POOL.find((p) => p.id === i));
      const kind = a.z === b.z ? "isotopes" : a.a === b.a ? "isobars" : "neither";
      setFound((f) => ({ ...f, [kind]: true }));
    }
  };

  let kind = null;
  if (sel.length === 2) kind = sel[0].z === sel[1].z ? "isotopes" : sel[0].a === sel[1].a ? "isobars" : "neither";

  return (
    <>
      <div className="p89-def">
        <b>Isotopes:</b> same atomic number (Z), different mass number (A). <b>Isobars:</b> same mass number (A), different atomic number (Z).
        Pick any two atoms and see which pair they make.
      </div>

      <div className="p89-lab">
        <div className="p89-row" role="group" aria-label="Pick two atoms">
          {POOL.map((p) => (
            <button key={p.id} className={`p89-chip ${picks.includes(p.id) ? "on" : ""}`} aria-pressed={picks.includes(p.id)} onClick={() => toggle(p.id)}>{p.id}</button>
          ))}
        </div>

        {sel.length > 0 ? (
          <Atoms items={sel.map((p) => ({ label: p.id, z: p.z, n: p.a - p.z }))} />
        ) : (
          <div className="p89-meet"><b>Start:</b> tap two atoms.</div>
        )}

        {sel.length === 2 && (
          <>
            <div className="p89-wrap">
              <table>
                <thead><tr><th></th><th>{sel[0].id}</th><th>{sel[1].id}</th><th>Same?</th></tr></thead>
                <tbody>
                  <tr><td>Atomic number Z</td><td>{sel[0].z}</td><td>{sel[1].z}</td><td>{sel[0].z === sel[1].z ? "Yes" : "No"}</td></tr>
                  <tr><td>Neutrons n = A − Z</td><td>{sel[0].a - sel[0].z}</td><td>{sel[1].a - sel[1].z}</td><td>{sel[0].a - sel[0].z === sel[1].a - sel[1].z ? "Yes" : "No"}</td></tr>
                  <tr><td>Mass number A</td><td>{sel[0].a}</td><td>{sel[1].a}</td><td>{sel[0].a === sel[1].a ? "Yes" : "No"}</td></tr>
                </tbody>
              </table>
            </div>

            {kind === "isotopes" && <div className="p89-meet"><b>Isotopes.</b> Both are {sel[0].x} (Z = {sel[0].z}) but A is {sel[0].a} and {sel[1].a}, so they differ in neutrons.</div>}
            {kind === "isobars" && <div className="p89-meet"><b>Isobars.</b> Both have A = {sel[0].a}, but Z is {sel[0].z} and {sel[1].z}, so they are different elements.</div>}
            {kind === "neither" && <div className="p89-box"><b>Neither.</b> Both Z ({sel[0].z} and {sel[1].z}) and A ({sel[0].a} and {sel[1].a}) are different.</div>}
          </>
        )}

        <div className="p89-row" style={{ fontSize: 13 }}>
          <span className={`p89-chip ${found.isotopes ? "done" : ""}`} style={{ cursor: "default" }}>Isotopes {found.isotopes ? "found" : "to find"}</span>
          <span className={`p89-chip ${found.isobars ? "done" : ""}`} style={{ cursor: "default" }}>Isobars {found.isobars ? "found" : "to find"}</span>
        </div>
      </div>
    </>
  );
}

/* ---------- slide 7: the journey continues ---------- */
const MODELS = [
  { k: "d", name: "Dalton's", sub: "Atom as an indivisible particle", text: "Atoms were imagined as solid, indivisible particles." },
  { k: "t", name: "Thomson's", sub: "Positive and negative charges", text: "The atom contains positive and negative charges." },
  { k: "r", name: "Rutherford's", sub: "The nuclear model", text: "A small, dense nucleus sits at the centre with electrons around it." },
  { k: "b", name: "Bohr's", sub: "Energy levels", text: "Electrons move in fixed energy levels (shells) around the nucleus." },
  { k: "m", name: "Modern", sub: "Quantum mechanical model", text: "Electrons do not follow fixed paths. They exist as clouds of probability: we can predict the regions where they are most likely to be, not exactly where they are." },
  { k: "u", name: "Still being discovered", sub: "?", text: "The exploration of the atom is far from over. You will learn more in higher grades." },
];
const rnd = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };

function Model({ k }) {
  return (
    <svg className="p89-scene" viewBox="0 0 400 210" role="img" aria-label="Atomic model drawing">
      {k === "d" && (
        <>
          <circle cx="200" cy="105" r="66" fill="#94a3b8" stroke="#fff" strokeWidth="3" />
          <circle cx="178" cy="82" r="22" fill="rgba(255,255,255,.25)" />
        </>
      )}
      {k === "t" && (
        <>
          <circle cx="200" cy="105" r="78" fill="#f87171" fillOpacity=".55" stroke="#fff" strokeWidth="3" />
          {[[150, 80], [190, 60], [240, 85], [170, 120], [215, 130], [260, 115], [140, 125], [205, 100]].map(([x, y], i) => (
            <g key={i}><circle cx={x} cy={y} r="8" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" /><text x={x} y={y + 4} style={{ fontSize: 11 }}>−</text></g>
          ))}
          <text x="200" y="40" style={{ fontSize: 16 }}>+</text>
        </>
      )}
      {k === "r" && (
        <>
          {[70, 52].map((r, i) => (
            <g key={r} className="p89-spin" style={{ "--t": `${7 + i * 3}s` }}>
              <circle cx="200" cy="105" r={r} fill="none" stroke="rgba(255,255,255,.2)" strokeDasharray="3 5" />
              <circle cx={200 + r} cy="105" r="6" fill="#38bdf8" stroke="#fff" strokeWidth="1.2" />
            </g>
          ))}
          <circle cx="200" cy="105" r="9" fill="#f87171" stroke="#fff" strokeWidth="2" />
        </>
      )}
      {k === "b" && (
        <>
          {[28, 52, 76].map((r, i) => (
            <g key={r} className={`p89-spin ${i % 2 ? "rev" : ""}`} style={{ "--t": `${7 + i * 4}s` }}>
              <circle cx="200" cy="105" r={r} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
              {Array.from({ length: [2, 4, 6][i] }).map((_, j) => {
                const n = [2, 4, 6][i];
                const a = (j / n) * Math.PI * 2;
                return <circle key={j} cx={200 + r * Math.cos(a)} cy={105 + r * Math.sin(a)} r="5" fill={COL[i]} stroke="#fff" strokeWidth="1" />;
              })}
            </g>
          ))}
          <circle cx="200" cy="105" r="14" fill="#f87171" stroke="#fff" strokeWidth="2" />
        </>
      )}
      {k === "m" && (
        <>
          {Array.from({ length: 150 }).map((_, i) => {
            const r = 10 + 70 * Math.pow(rnd(i), 0.8);
            const a = rnd(i + 500) * Math.PI * 2;
            return <circle key={i} cx={200 + r * Math.cos(a)} cy={105 + r * Math.sin(a) * 0.9} r="3.5" fill="#38bdf8" fillOpacity=".28" />;
          })}
          <circle cx="200" cy="105" r="7" fill="#f87171" stroke="#fff" strokeWidth="1.5" />
        </>
      )}
      {k === "u" && <text x="200" y="140" style={{ fontSize: 110, fontWeight: 800 }}>?</text>}
    </svg>
  );
}

function Journey() {
  const [i, setI] = useState(3);
  const m = MODELS[i];

  return (
    <>
      <div className="p89-def">
        Our journey into the structure of the atom does not end here. Scientists later discovered that even Bohr's model was not
        entirely correct. Today we understand that electrons exist as <b>clouds of probability</b> around the nucleus. The story
        of the atom is still being written.
      </div>

      <div className="p89-lab">
        <div className="p89-tl" role="group" aria-label="Atomic models in order">
          {MODELS.map((x, k) => (
            <button key={x.k} className={`p89-chip ${i === k ? "on" : ""} ${k < i ? "done" : ""}`} aria-pressed={i === k} onClick={() => setI(k)}>
              {x.name}<small>{x.sub}</small>
            </button>
          ))}
        </div>

        <Model k={m.k} key={m.k} />

        <div className="p89-row">
          <button className="p89-btn alt" disabled={i === 0} onClick={() => setI(i - 1)}>Earlier model</button>
          <button className="p89-btn alt" disabled={i === MODELS.length - 1} onClick={() => setI(i + 1)}>Later model</button>
        </div>

        <div className="p89-meet"><b>{m.name} model.</b> {m.text}</div>

        <div className="p89-two">
          <div className="p89-box">
            <b>Ready to go beyond: seeing atoms</b>
            Electron microscopes such as the Scanning Tunnelling Microscope (STM) and the Transmission Electron Microscope (TEM)
            produce images of materials in atomic-level detail. STMs mainly study surfaces. TEMs reveal how atoms are arranged inside very thin samples.
          </div>
          <div className="p89-box">
            <b>Meet a scientist: Homi Jehangir Bhabha</b>
            An Indian physicist, called the father of the Indian nuclear programme. He pioneered the development of atomic energy in
            India and founded the Tata Institute of Fundamental Research (TIFR) and the establishment that later became the Bhabha
            Atomic Research Centre (BARC).
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- page shell ---------- */
const SLIDES = [
  { title: "8.9.1 Isotopes", el: <Isotopes /> },
  { title: "Same chemistry, different physics", el: <Compare /> },
  { title: "Average atomic mass", el: <Average /> },
  { title: "Calculate the average atomic mass", el: <Calc /> },
  { title: "8.9.2 Isobars", el: <Isobars /> },
  { title: "Isotope or isobar?", el: <Classify /> },
  { title: "The journey continues", el: <Journey /> },
];

export default function Atoms89() {
  const [i, setI] = useState(0);
  return (
    <div className="p89-page">
      <span className="p89-tag">8.9</span>
      <h1>A Deeper Look into Atomic Structure</h1>

      <div className="p89-bars" role="tablist" aria-label="Slides">
        {SLIDES.map((s, k) => (
          <button key={s.title} role="tab" aria-selected={i === k} aria-label={s.title} className={i === k ? "on" : ""} onClick={() => setI(k)} />
        ))}
      </div>

      <h2 style={{ marginTop: 12 }}>{SLIDES[i].title}</h2>
      <div key={i}>{SLIDES[i].el}</div>

      <div className="p89-foot">
        <button className="p89-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="p89-btn" disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next</button>
      </div>
    </div>
  );
}