import { useEffect, useState } from "react";
import "./9.4 Matter.css";

/* 9.4 How Atoms Combine? (Class 9 Science, Chapter 9)
   Shared engines: shell drawer (steps 1 and 4), covalent molecule builder (step 2),
   ionic transfer animator (step 5). No sliders. */

const f = (n, d = 2) => String(+Number(n).toFixed(d));
const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

/* electrons per shell */
const CFG = {
  H: [1], He: [2], Li: [2, 1], C: [2, 4], N: [2, 5], O: [2, 6], F: [2, 7], Ne: [2, 8],
  Na: [2, 8, 1], Mg: [2, 8, 2], Al: [2, 8, 3], S: [2, 8, 6], Cl: [2, 8, 7], K: [2, 8, 8, 1], Ca: [2, 8, 8, 2],
};
const NM = { H: "Hydrogen", He: "Helium", Li: "Lithium", C: "Carbon", N: "Nitrogen", O: "Oxygen", F: "Fluorine", Ne: "Neon", Na: "Sodium", Mg: "Magnesium", Al: "Aluminium", S: "Sulfur", Cl: "Chlorine", K: "Potassium", Ca: "Calcium" };
const COL = { H: "#f97316", He: "#a78bfa", Li: "#8b5cf6", C: "#94a3b8", N: "#0ea5e9", O: "#6366f1", F: "#14b8a6", Ne: "#f472b6", Na: "#a855f7", Mg: "#0d9488", Al: "#64748b", S: "#eab308", Cl: "#16a34a", K: "#ec4899", Ca: "#f43f5e" };
const Zof = (e) => CFG[e].reduce((a, b) => a + b, 0);
const VAL = (e) => CFG[e][CFG[e].length - 1];
const FULL = (e) => (CFG[e].length === 1 ? 2 : 8);
const sup = (n, pos) => `${n > 1 ? ["", "", "²", "³"][n] : ""}${pos ? "⁺" : "⁻"}`;
const ionSym = (e, ch) => `${e}${sup(Math.abs(ch), ch > 0)}`;
const chg = (n, pos) => `${n > 1 ? n : ""}${pos ? "+" : "−"}`;
const ring = (s, i, n) => {
  const an = -Math.PI / 2 + (2 * Math.PI * i) / n + s * 0.5;
  const r = 20 + 16 * s;
  return [r * Math.cos(an), r * Math.sin(an)];
};

function Info({ objective, materials, steps }) {
  return (
    <details className="s94-info">
      <summary>Lab notes: objective, materials and procedure</summary>
      <p><b>Objective:</b> {objective}</p>
      <p><b>Materials:</b> {materials}</p>
      <ol>{steps.map((t) => <li key={t}>{t}</li>)}</ol>
    </details>
  );
}

/* ---------------------------------------------------------------- 1 */
function Why() {
  const [e, setE] = useState("Na");
  const [bonded, setBonded] = useState(false);
  const cfg = CFG[e];
  const v = VAL(e);
  const need = FULL(e) - v;
  let verdict;
  if (need === 0) verdict = `${NM[e]} already has a full outer shell, so it is stable. It stays as single atoms and neither shares nor transfers electrons.`;
  else if (e === "H") verdict = "Needs 1 more electron to fill its K shell (a duplet). It shares one electron with another atom.";
  else if (v < 4) verdict = `Has only ${v} valence electron${v > 1 ? "s" : ""}. Giving ${v > 1 ? "them" : "it"} away is easiest, so it transfers ${v > 1 ? "them" : "it"} to another atom.`;
  else verdict = `Needs ${need} more electron${need > 1 ? "s" : ""} to complete its octet. It shares or gains electrons.`;

  return (
    <div className="s94-lab">
      <div className="s94-law">
        A <b>molecule</b> is an electrically neutral entity of more than one atom that can exist on its own and shows all the properties of that substance.
        Some elements, like helium, exist only as atoms because their atoms are already stable.
      </div>
      <p><b>Pick an atom.</b> Yellow dots are its valence electrons (outer shell).</p>
      <div className="s94-row">
        {["H", "He", "O", "Cl", "Na", "Ne"].map((x) => (
          <button key={x} className={`s94-chip ${e === x ? "on" : ""}`} onClick={() => setE(x)}>{x}</button>
        ))}
      </div>
      <svg className="s94-scene" viewBox="0 0 600 170" role="img" aria-label={`Electron shells of ${NM[e]}`}>
        <g transform="translate(300,85)">
          {cfg.map((n, s) => <circle key={s} r={20 + 16 * s} fill="none" stroke="#7dd3fc" strokeWidth="1.5" />)}
          <circle r="10" fill="#f87171" />
          <text y="4" style={{ fontSize: 9 }}>{Zof(e)}+</text>
          {cfg.flatMap((n, s) => rep(n, (i) => {
            const [x, y] = ring(s, i, n);
            return <circle key={`${s}${i}`} cx={x} cy={y} r="4.5" fill={s === cfg.length - 1 ? "#facc15" : "#fff"} stroke="#0f1f30" />;
          }))}
        </g>
        <text x="300" y="164" className="s94-dim">{NM[e]} atom: {cfg.join(", ")}</text>
      </svg>
      <div className="s94-readout">
        <span>Valence electrons <b>{v}</b></span>
        <span>Outer shell holds <b>{FULL(e)}</b></span>
        <span>Needs <b>{need}</b></span>
      </div>
      <div className="s94-box s94-pop" key={e}><b>{NM[e]}:</b> {verdict}</div>

      <div className="s94-law">
        Atoms that are not stable <b>share</b> electrons (covalent bond) or <b>transfer</b> them (ionic bond). The force that holds atoms together is a <b>chemical bond</b>.
        When atoms combine, the total energy of the system becomes lower than the energy of the separate atoms, so the result is more stable.
      </div>
      <svg className="s94-scene" viewBox="0 0 600 200" role="img" aria-label="Two atoms roll down an energy slope and bond at a lower energy">
        <path d="M20 70 H170 C230 70 250 160 320 160 H580" fill="none" stroke="#7dd3fc" strokeWidth="3" />
        <text x="95" y="40" className="s94-fade" style={{ opacity: bonded ? 0.4 : 1 }}>Separate atoms: higher energy</text>
        <text x="450" y="192" className="s94-fade" style={{ opacity: bonded ? 1 : 0.4 }}>Bonded atoms: lower energy, more stable</text>
        <circle className="s94-atom" r="11" fill="#f97316" stroke="#fff" style={{ transform: bonded ? "translate(418px,148px)" : "translate(70px,58px)" }} />
        <circle className="s94-atom" r="11" fill="#f97316" stroke="#fff" style={{ transform: bonded ? "translate(442px,148px)" : "translate(125px,58px)" }} />
      </svg>
      <div className="s94-row">
        <button className="s94-btn" onClick={() => setBonded(!bonded)}>{bonded ? "Separate the atoms" : "Let the atoms combine"}</button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 2 */
const MOL = [
  { id: "H2", f: "H₂", kind: 0, A: [["H", -21, 0], ["H", 21, 0]], B: [[0, 1, 1]], sf: "H—H" },
  { id: "Cl2", f: "Cl₂", kind: 0, A: [["Cl", -26, 0], ["Cl", 26, 0]], B: [[0, 1, 1]], sf: "Cl—Cl" },
  { id: "O2", f: "O₂", kind: 0, A: [["O", -27, 0], ["O", 27, 0]], B: [[0, 1, 2]], sf: "O=O" },
  { id: "N2", f: "N₂", kind: 0, A: [["N", -24, 0], ["N", 24, 0]], B: [[0, 1, 3]], sf: "N≡N" },
  { id: "F2", f: "F₂", kind: 0, A: [["F", -26, 0], ["F", 26, 0]], B: [[0, 1, 1]], sf: "F—F" },
  { id: "HCl", f: "HCl", kind: 1, A: [["H", -30, 0], ["Cl", 22, 0]], B: [[0, 1, 1]], sf: "H—Cl" },
  { id: "H2O", f: "H₂O", kind: 1, A: [["O", 0, -18], ["H", -38, 22], ["H", 38, 22]], B: [[0, 1, 1], [0, 2, 1]], sf: "H—O—H", why: "Hydrogen needs only one electron, but oxygen needs two. So two hydrogen atoms each share one electron with one oxygen atom." },
  { id: "CO2", f: "CO₂", kind: 1, A: [["O", -52, 0], ["C", 0, 0], ["O", 52, 0]], B: [[0, 1, 2], [1, 2, 2]], sf: "O=C=O" },
  { id: "H2S", f: "H₂S", kind: 1, A: [["S", 0, -18], ["H", -38, 22], ["H", 38, 22]], B: [[0, 1, 1], [0, 2, 1]], sf: "H—S—H" },
  { id: "NH3", f: "NH₃", kind: 1, A: [["N", 0, -8], ["H", 0, 44], ["H", -45, -34], ["H", 45, -34]], B: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], sf: "N with 3 H—N bonds" },
];
const S0 = 1.9;
const ad = (p, q) => { const d = Math.abs(p - q) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };

function build(m) {
  const at = m.A.map(([e, x, y]) => ({ e, R: e === "H" ? 26 : 34, p1: [300 + x, 135 + y], p0: [300 + x * S0, 135 + y * S0], dirs: [], sum: 0 }));
  const el = [];
  m.B.forEach(([i, j, o]) => {
    const a = at[i];
    const b = at[j];
    const ang = Math.atan2(b.p1[1] - a.p1[1], b.p1[0] - a.p1[0]);
    const mid = [(a.p1[0] + b.p1[0]) / 2, (a.p1[1] + b.p1[1]) / 2];
    const al = [Math.cos(ang), Math.sin(ang)];
    const pe = [-al[1], al[0]];
    a.dirs.push(ang); b.dirs.push(ang + Math.PI); a.sum += o; b.sum += o;
    const sp = o === 3 ? 9 : 11;
    const rg = (t, an) => [t.p0[0] + t.R * Math.cos(an), t.p0[1] + t.R * Math.sin(an)];
    for (let k = 0; k < o; k++) {
      const off = k - (o - 1) / 2;
      const c = [mid[0] + al[0] * off * sp, mid[1] + al[1] * off * sp];
      el.push({ sh: 1, p0: rg(a, ang + off * 0.38), p1: [c[0] + pe[0] * 5, c[1] + pe[1] * 5] });
      el.push({ sh: 1, p0: rg(b, ang + Math.PI - off * 0.38), p1: [c[0] - pe[0] * 5, c[1] - pe[1] * 5] });
    }
  });
  at.forEach((a) => {
    const lone = VAL(a.e) - a.sum;
    const slots = rep(12, (k) => (k * Math.PI) / 6).map((an) => ({ an, s: Math.min(...a.dirs.map((d) => ad(an, d))) }));
    slots.sort((p, q) => q.s - p.s).slice(0, lone).forEach(({ an }) => {
      el.push({ sh: 0, p0: [a.p0[0] + a.R * Math.cos(an), a.p0[1] + a.R * Math.sin(an)], p1: [a.p1[0] + a.R * Math.cos(an), a.p1[1] + a.R * Math.sin(an)] });
    });
    a.oct = lone + 2 * a.sum;
  });
  return { at, el };
}

function Covalent() {
  const [id, setId] = useState("H2");
  const [st, setSt] = useState(0);
  const m = MOL.find((x) => x.id === id);
  const { at, el } = build(m);
  const P = m.B.reduce((s, b) => s + b[2], 0);
  const mx = Math.max(...m.B.map((b) => b[2]));
  const bondName = ["", "single", "double", "triple"][mx];
  const uniq = [...new Set(at.map((a) => a.e))];
  const pick = (x) => { setId(x); setSt(0); };
  const chips = (kind) => MOL.filter((x) => x.kind === kind).map((x) => (
    <button key={x.id} className={`s94-chip ${id === x.id ? "on" : ""}`} onClick={() => pick(x.id)}>{x.f}</button>
  ));
  return (
    <div className="s94-lab">
      <Info
        objective="See how atoms share electrons to complete their outer shell and form a covalent bond."
        materials="A virtual set of atoms. Yellow dots are the electrons that will be shared."
        steps={["Choose a molecule.", "Read how many electrons each atom needs.", "Press Share electrons and watch the shared pairs form.", "Check that every atom has a full outer shell."]}
      />
      <div className="s94-row"><span className="s94-rowlabel">Molecules of elements:</span>{chips(0)}</div>
      <div className="s94-row"><span className="s94-rowlabel">Molecules of compounds:</span>{chips(1)}</div>

      <svg className="s94-scene" viewBox="0 0 600 270" role="img" aria-label={`Formation of ${m.f} by sharing electrons`}>
        <text x="300" y="24">{st ? "Atoms share electrons" : "Separate atoms"}</text>
        {at.map((a, k) => (
          <g key={k} className="s94-atom" style={{ transform: `translate(${(st ? a.p1 : a.p0)[0]}px, ${(st ? a.p1 : a.p0)[1]}px)` }}>
            <circle r={a.R} fill={COL[a.e]} fillOpacity=".28" stroke={COL[a.e]} strokeWidth="3" />
            <text y="5" style={{ fontSize: 15 }}>{a.e}</text>
          </g>
        ))}
        {el.map((d, k) => (
          <circle key={k} className="s94-atom" r="4.2" fill={d.sh ? "#facc15" : "#fff"} stroke="#0f1f30"
            style={{ transform: `translate(${(st ? d.p1 : d.p0)[0]}px, ${(st ? d.p1 : d.p0)[1]}px)` }} />
        ))}
      </svg>

      <div className="s94-row">
        <button className="s94-btn" onClick={() => setSt(1)} disabled={st === 1}>Share electrons</button>
        <button className="s94-btn alt" onClick={() => setSt(0)} disabled={st === 0}>Reset</button>
      </div>
      <div className="s94-obs" aria-live="polite">
        <b>Observation:</b>{" "}
        {st === 0
          ? <>{uniq.map((e) => `${NM[e]}: ${VAL(e)} valence electron${VAL(e) > 1 ? "s" : ""}, needs ${FULL(e) - VAL(e)} more${e === "H" ? " (duplet)" : ""}`).join(". ")}.</>
          : <>{m.why ? `${m.why} ` : ""}{P} shared pair{P > 1 ? "s" : ""} of electrons attract both nuclei and hold the atoms together: a <b>{bondName} covalent bond</b>.</>}
      </div>
      {st === 1 && (
        <div className="s94-result s94-pop">
          <div className="s94-readout">
            <span>Shared pairs <b>{P}</b></span>
            <span>Drawn as <b>{m.sf}</b></span>
            {uniq.map((e) => <span key={e}>{e} has <b>{at.find((a) => a.e === e).oct}</b> ✓</span>)}
          </div>
          <div className="s94-box">Every atom now has a full outer shell (2 for hydrogen, 8 for the others), so the molecule is stable.</div>
        </div>
      )}
      <details className="s94-info">
        <summary>Together we are strong</summary>
        <p>Just as atoms share electrons to form covalent bonds, we can share and care to build strong relationships. Sharing brings unity and stability, and lays the foundation for a stronger community and a strong nation.</p>
      </details>
      <details className="s94-info">
        <summary>Bridging Science and Society: atomic energy</summary>
        <p>Atoms can release enormous energy when their nuclei split or combine to form new elements. This atomic or nuclear energy is used to generate electricity, and also in medicine, research and space exploration. In a nuclear power plant, heat from nuclear reactions makes steam that drives turbines, a cleaner alternative to fossil fuels. In India, scientists like Raja Ramanna (often called the Father of the Indian Nuclear Programme) helped develop the Nuclear Energy Programme and promote its peaceful use.</p>
      </details>
    </div>
  );
}

/* ---------------------------------------------------------------- 3 */
const PRE = ["", "mono", "di", "tri", "tetra", "penta", "hexa"];
const NAMING = [
  ["CO", "carbon", 1, "oxide", 1], ["CO₂", "carbon", 1, "oxide", 2], ["CS₂", "carbon", 1, "sulfide", 2], ["NO₂", "nitrogen", 1, "oxide", 2],
  ["PCl₃", "phosphorus", 1, "chloride", 3], ["SF₆", "sulfur", 1, "fluoride", 6], ["N₂O₄", "nitrogen", 2, "oxide", 4], ["N₂O₅", "nitrogen", 2, "oxide", 5],
  ["H₂S", "hydrogen", 2, "sulfide", 1, "hydrogen sulfide"], ["H₂O", "hydrogen", 2, "oxide", 1, "", "water"], ["NH₃", "nitrogen", 1, "hydride", 3, "", "ammonia"],
];

function NamingCov() {
  const [k, setK] = useState(1);
  const [st, setSt] = useState(0);
  const [fm, a, c1, b, c2, ov, common] = NAMING[k];
  const first = (c1 > 1 && a !== "hydrogen" ? PRE[c1] : "") + a;
  const raw = ov ? "" : PRE[c2];
  const drop = /[oa]$/.test(raw) && /^[aeiou]/.test(b);
  const second = (drop ? raw.slice(0, -1) : raw) + b;
  const full = ov || `${first} ${second}`;
  const btn = st === 3 ? "Start over" : "Next step";
  return (
    <div className="s94-lab">
      <p>Covalent compounds are named by the number of atoms of each element. Choose a compound and build its name step by step.</p>
      <div className="s94-row">
        {NAMING.map((x, j) => <button key={x[0]} className={`s94-chip ${k === j ? "on" : ""}`} onClick={() => { setK(j); setSt(0); }}>{x[0]}</button>)}
      </div>
      <div className="s94-formula">{fm}</div>
      <div className="s94-name" aria-live="polite">
        {st >= 1 && <span className="s94-tok a s94-pop">{first}</span>}
        {st >= 2 && <span className="s94-tok b s94-pop">{ov ? "sulfide" : second}</span>}
      </div>
      <div className="s94-obs">
        {st === 0 && <>The formula has <b>{c1}</b> atom{c1 > 1 ? "s" : ""} of the first element and <b>{c2}</b> of the second.</>}
        {st === 1 && (a === "hydrogen"
          ? <>The first element keeps its name. <b>Hydrogen never gets a prefix</b> when it is first, even with {c1} atoms.</>
          : c1 === 1
            ? <>The first element keeps its regular name. <b>mono-</b> is usually left off the first element.</>
            : <>The first element keeps its name. The prefix <b>{PRE[c1]}-</b> shows {c1} atoms.</>)}
        {st === 2 && (ov
          ? <>The second element ends in <b>-ide</b>. In H₂S no prefix is used: hydrogen sulfide, not dihydrogen sulfide.</>
          : <>The second element ends in <b>-ide</b> and takes the prefix <b>{raw}-</b> for {c2} atom{c2 > 1 ? "s" : ""}.
            {drop && <> The prefix ends in a vowel and the element starts with one, so drop the last vowel: <b>{second}</b> (not {raw}{b}).</>}
            {!drop && /i$/.test(raw) && <> The prefix ends in “i”, so it stays for pronunciation.</>}</>)}
        {st === 3 && <>The name is <b>{full}</b>.{common && <> Its usual systematic name would be {first} {second}, but it is known only as <b>{common}</b>.</>}</>}
      </div>
      <div className="s94-row">
        <button className="s94-btn" onClick={() => setSt(st === 3 ? 0 : st + 1)}>{btn}</button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 4 */
const IONS = [["Li", 1], ["Na", 1], ["K", 1], ["Mg", 2], ["Ca", 2], ["Al", 3], ["F", -1], ["Cl", -1], ["O", -2], ["S", -2]];
const ISN = { Li: "Lithium", Na: "Sodium", K: "Potassium", Mg: "Magnesium", Ca: "Calcium", Al: "Aluminium", F: "Fluoride", Cl: "Chloride", O: "Oxide", S: "Sulfide" };

function Ions() {
  const [sel, setSel] = useState(1);
  const [st, setSt] = useState(0);
  const [e, ch] = IONS[sel];
  const a = CFG[e];
  const n = Math.abs(ch);
  const b = ch > 0 ? a.slice(0, -1) : a.map((v, i) => (i === a.length - 1 ? v + n : v));
  const Z = Zof(e);
  const dots = a.flatMap((na, s) => {
    const ni = b[s] || 0;
    return rep(Math.max(na, ni), (i) => {
      const enter = i >= na;
      const leave = i >= ni;
      const pa = enter ? null : ring(s, i, na);
      const pb = leave ? null : ring(s, i, ni);
      return {
        p0: enter ? [pb[0] + 150, pb[1]] : pa,
        p1: leave ? [pa[0] + 150, pa[1]] : pb,
        o0: enter ? 0 : 1, o1: leave ? 0 : 1, mv: enter || leave,
      };
    });
  });
  const h = 20 + 16 * (b.length - 1) + 16;
  const label = `${ISN[e]} ${ch > 0 ? "cation" : "anion"}`;
  return (
    <div className="s94-lab">
      <p>Atoms with fewer than 4 valence electrons usually <b>lose</b> them. Atoms with more than 4 usually <b>gain</b> or share. Pick an atom and watch it become an ion.</p>
      <div className="s94-row">
        {IONS.map(([x, c], j) => <button key={x} className={`s94-chip ${sel === j ? "on" : ""}`} onClick={() => { setSel(j); setSt(0); }}>{x}</button>)}
      </div>
      <svg className="s94-scene" viewBox="0 0 600 210" role="img" aria-label={`${NM[e]} atom becoming an ion`}>
        <g transform="translate(260,102)">
          {a.map((_, s) => <circle key={s} className="s94-fade" r={20 + 16 * s} fill="none" stroke="#7dd3fc" strokeWidth="1.5" style={{ opacity: st && s >= b.length ? 0 : 1 }} />)}
          <circle r="10" fill="#f87171" /><text y="4" style={{ fontSize: 9 }}>{Z}+</text>
          {dots.map((d, i) => {
            const p = st ? d.p1 : d.p0;
            return <circle key={i} className="s94-atom" r="4.5" fill={d.mv ? "#facc15" : "#fff"} stroke="#0f1f30"
              style={{ transform: `translate(${p[0]}px, ${p[1]}px)`, opacity: st ? d.o1 : d.o0 }} />;
          })}
          <g className="s94-fade" style={{ opacity: st ? 1 : 0 }}>
            <path d={`M${-h + 12} ${-h} H${-h} V${h} H${-h + 12} M${h - 12} ${-h} H${h} V${h} H${h - 12}`} fill="none" stroke="#e2e8f0" strokeWidth="2" />
            <text x={h + 18} y={-h + 12} style={{ fontSize: 16 }}>{sup(n, ch > 0)}</text>
          </g>
        </g>
        <text x="500" y="100" className="s94-dim" style={{ opacity: st ? 0.9 : 0 }}>{ch > 0 ? "e⁻ leaves" : ""}</text>
        <text x="300" y="204" className="s94-dim">{st ? `${label}: ${ionSym(e, ch)}` : `${NM[e]} atom: ${a.join(", ")}`}</text>
      </svg>
      <div className="s94-row">
        <button className="s94-btn" onClick={() => setSt(1)} disabled={st === 1}>{ch > 0 ? "Lose" : "Gain"} {n} electron{n > 1 ? "s" : ""}</button>
        <button className="s94-btn alt" onClick={() => setSt(0)} disabled={st === 0}>Reset</button>
      </div>
      <div className="s94-readout">
        <span>Protons <b>{Z}</b></span>
        <span>Electrons <b>{st ? Z - ch : Z}</b></span>
        <span>Charge <b>{st ? `${Z} − ${Z - ch} = ${ch > 0 ? "+" : ""}${ch}` : "0 (neutral)"}</b></span>
      </div>
      <div className="s94-obs" aria-live="polite">
        {st === 0
          ? <>{NM[e]} has <b>{VAL(e)}</b> valence electron{VAL(e) > 1 ? "s" : ""}. It {ch > 0 ? `can reach a stable shell by losing ${n === 1 ? "it" : "them"}` : `needs ${n} more to complete its octet`}.</>
          : <>{NM[e]} {ch > 0 ? "loses" : "gains"} {n} electron{n > 1 ? "s" : ""}. The number of protons does not change, so it now has {Z} protons and {Z - ch} electrons. It is a <b>{ch > 0 ? "positive" : "negative"} ion</b>, the {label}, written <b>{ionSym(e, ch)}</b>.</>}
      </div>
      <div className="s94-box">Positive ions are <b>cations</b> and negative ions are <b>anions</b>. Together they are called <b>ions</b>. Metals generally form cations and non-metals form anions.</div>
    </div>
  );
}

/* ---------------------------------------------------------------- 5 */
const IONIC = [
  { f: "NaCl", n: "Sodium chloride", m: "Na", x: "Cl", nm: 1, nx: 1, cm: 1, cx: 1, eq: "Na + Cl → Na⁺ + Cl⁻ → NaCl" },
  { f: "KCl", n: "Potassium chloride", m: "K", x: "Cl", nm: 1, nx: 1, cm: 1, cx: 1, eq: "K + Cl → K⁺ + Cl⁻ → KCl" },
  { f: "MgCl₂", n: "Magnesium chloride", m: "Mg", x: "Cl", nm: 1, nx: 2, cm: 2, cx: 1, eq: "Mg + 2 Cl → Mg²⁺ + 2 Cl⁻ → MgCl₂" },
  { f: "CaCl₂", n: "Calcium chloride", m: "Ca", x: "Cl", nm: 1, nx: 2, cm: 2, cx: 1, eq: "Ca + 2 Cl → Ca²⁺ + 2 Cl⁻ → CaCl₂" },
  { f: "Na₂S", n: "Sodium sulfide", m: "Na", x: "S", nm: 2, nx: 1, cm: 1, cx: 2, eq: "2 Na + S → 2 Na⁺ + S²⁻ → Na₂S" },
  { f: "MgO", n: "Magnesium oxide", m: "Mg", x: "O", nm: 1, nx: 1, cm: 2, cx: 2, eq: "Mg + O → Mg²⁺ + O²⁻ → MgO" },
];

function Ionic() {
  const [k, setK] = useState(0);
  const [st, setSt] = useState(0);
  const d = IONIC[k];
  const N = d.nm + d.nx;
  const ys = (c) => (c === 1 ? [130] : [80, 180]);
  const order = d.nm === d.nx ? [0, d.nm] : d.nm === 1 ? [d.nm, 0, d.nm + 1] : [0, d.nm, 1];
  const pos = rep(N, (i) => {
    const isM = i < d.nm;
    const y = ys(isM ? d.nm : d.nx)[isM ? i : i - d.nm];
    const r = order.indexOf(i);
    return [[isM ? 100 : 500, y], [isM ? 100 : 500, y], [300 + (r - (order.length - 1) / 2) * 72, 130]];
  });
  const T = d.nm * d.cm;
  const es = rep(T, (t) => {
    const g = Math.floor(t / d.cm);
    const r = d.nm + Math.floor(t / d.cx);
    const jg = (t % d.cm) - (d.cm - 1) / 2;
    const jr = (t % d.cx) - (d.cx - 1) / 2;
    return [
      [pos[g][0][0] + 34, pos[g][0][1] + jg * 14],
      [pos[r][1][0] - 34, pos[r][1][1] + jr * 14],
      [pos[r][2][0] + jr * 16, pos[r][2][1] - 38],
    ];
  });
  const btn = ["Transfer electrons", "Let the ions attract", "Start again"][st];
  return (
    <div className="s94-lab">
      <Info
        objective="See how a metal atom gives electrons to a non-metal atom and how the ions then hold together."
        materials="A virtual set of metal atoms (electron donors) and non-metal atoms (electron acceptors)."
        steps={["Choose an ionic compound.", "Read how many electrons each atom gives or takes.", "Press Transfer electrons.", "Press Let the ions attract to form the ionic bond."]}
      />
      <div className="s94-row">
        {IONIC.map((x, j) => <button key={x.f} className={`s94-chip ${k === j ? "on" : ""}`} onClick={() => { setK(j); setSt(0); }}>{x.f}</button>)}
      </div>
      <div className="s94-eq">{d.eq}</div>
      <svg className="s94-scene" viewBox="0 0 600 240" role="img" aria-label={`Electron transfer forming ${d.n}`}>
        <text x="300" y="24">{["Atoms", "Electrons move: ions form", "Ionic bond"][st]}</text>
        {order.slice(1).map((idx, r) => (
          <line key={r} className="s94-fade" x1={pos[order[r]][2][0] + 26} y1="130" x2={pos[idx][2][0] - 26} y2="130"
            stroke="#facc15" strokeWidth="3" strokeDasharray="4 4" style={{ opacity: st === 2 ? 1 : 0 }} />
        ))}
        {pos.map((p, i) => {
          const isM = i < d.nm;
          const e = isM ? d.m : d.x;
          const c = isM ? d.cm : d.cx;
          return (
            <g key={i} className="s94-atom" style={{ transform: `translate(${p[st][0]}px, ${p[st][1]}px)` }}>
              <circle r="26" fill={COL[e]} fillOpacity=".35" stroke={COL[e]} strokeWidth="3" />
              <text y="5" style={{ fontSize: 14 }}>{st ? ionSym(e, isM ? c : -c) : e}</text>
              <g className="s94-fade" style={{ opacity: st ? 1 : 0 }}>
                <circle cx="22" cy="-22" r="11" fill={isM ? "#ef4444" : "#0ea5e9"} />
                <text x="22" y="-18" style={{ fontSize: 11 }}>{chg(c, isM)}</text>
              </g>
              <text y="46" className="s94-dim">{st === 0 ? (isM ? `gives ${c} e⁻` : `takes ${c} e⁻`) : isM ? "cation" : "anion"}</text>
            </g>
          );
        })}
        {es.map((p, t) => (
          <circle key={t} className="s94-atom" r="5" fill="#facc15" stroke="#0f1f30" style={{ transform: `translate(${p[st][0]}px, ${p[st][1]}px)` }} />
        ))}
        <text x="300" y="228" className="s94-dim" style={{ opacity: st === 2 ? 1 : 0 }}>Attraction between opposite charges</text>
      </svg>
      <div className="s94-row">
        <button className="s94-btn" onClick={() => setSt(st === 2 ? 0 : st + 1)}>{btn}</button>
      </div>
      <div className="s94-obs" aria-live="polite">
        {st === 0 && <>Each {d.m} atom has {d.cm} valence electron{d.cm > 1 ? "s" : ""} to give. Each {d.x} atom needs {d.cx} to complete its octet.</>}
        {st === 1 && <>{T} electron{T > 1 ? "s" : ""} moved from {d.m} to {d.x}. The metal atoms became <b>cations</b> and the non-metal atoms became <b>anions</b>.</>}
        {st === 2 && <>Opposite charges attract. The <b>electrostatic force of attraction between oppositely charged ions</b> is the <b>ionic bond</b>. The compound is <b>{d.n}</b> ({d.f}).</>}
      </div>
      {st >= 1 && (
        <div className="s94-readout s94-pop">
          <span>Electrons transferred <b>{T}</b></span>
          <span>Positive charge <b>+{T}</b></span>
          <span>Negative charge <b>−{T}</b></span>
          <span>Net charge <b>0</b></span>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- 6 */
const GRID = (() => {
  const g = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) g.push({ x, y, z, na: (x + y + z) % 2 === 0 });
  return g;
})();
const PAIRS = [];
GRID.forEach((p, i) => GRID.forEach((q, j) => { if (j > i && Math.abs(p.x - q.x) + Math.abs(p.y - q.y) + Math.abs(p.z - q.z) === 1) PAIRS.push([i, j]); }));

function Crystal() {
  const [yaw, setYaw] = useState(35);
  const [spin, setSpin] = useState(false);
  const [dots, setDots] = useState(false);
  const [sel, setSel] = useState(13);
  useEffect(() => {
    if (!spin) return undefined;
    const t = setInterval(() => setYaw((y) => (y + 1.5) % 360), 50);
    return () => clearInterval(t);
  }, [spin]);
  const th = (yaw * Math.PI) / 180;
  const ph = 0.4;
  const P = GRID.map((g, i) => {
    const x1 = g.x * Math.cos(th) + g.z * Math.sin(th);
    const z1 = -g.x * Math.sin(th) + g.z * Math.cos(th);
    const y1 = g.y * Math.cos(ph) - z1 * Math.sin(ph);
    const z2 = g.y * Math.sin(ph) + z1 * Math.cos(ph);
    return { i, g, sx: 300 + x1 * 62, sy: 125 + y1 * 62, z: z2 };
  });
  const nb = PAIRS.filter(([i, j]) => i === sel || j === sel).map(([i, j]) => (i === sel ? j : i));
  const S = GRID[sel];
  return (
    <div className="s94-lab">
      <p>Ionic compounds do not stay as single units. Their ions form a regular, repeating <b>3-D crystal</b>. This small piece of a sodium chloride crystal shows 27 ions. Tap any ion.</p>
      <svg className="s94-scene" viewBox="0 0 600 250" role="img" aria-label="Rotating model of a sodium chloride crystal">
        {PAIRS.map(([i, j]) => {
          const hot = i === sel || j === sel;
          if (!dots && !hot) return null;
          return <line key={`${i}-${j}`} x1={P[i].sx} y1={P[i].sy} x2={P[j].sx} y2={P[j].sy} stroke={hot ? "#facc15" : "#64748b"} strokeWidth={hot ? 3 : 1.5} />;
        })}
        {[...P].sort((p, q) => p.z - q.z).map((p) => {
          const hot = p.i === sel || nb.includes(p.i);
          const r = (dots ? 5 : p.g.na ? 10 : 16) * (1 + p.z * 0.08);
          return (
            <circle key={p.i} className="s94-ion" cx={p.sx} cy={p.sy} r={r} fill={p.g.na ? "#cbd5e1" : "#16a34a"}
              stroke={p.i === sel ? "#facc15" : "#fff"} strokeWidth={p.i === sel ? 3 : 1} opacity={hot ? 1 : 0.4} onClick={() => setSel(p.i)} />
          );
        })}
        <circle cx="40" cy="226" r="6" fill="#cbd5e1" /><text x="58" y="230" style={{ textAnchor: "start" }} className="s94-dim">Na⁺</text>
        <circle cx="110" cy="226" r="8" fill="#16a34a" /><text x="126" y="230" style={{ textAnchor: "start" }} className="s94-dim">Cl⁻</text>
      </svg>
      <div className="s94-row">
        <button className="s94-btn alt" onClick={() => setYaw((yaw + 330) % 360)}>◀ Rotate</button>
        <button className="s94-btn alt" onClick={() => setYaw((yaw + 30) % 360)}>Rotate ▶</button>
        <button className="s94-btn" onClick={() => setSpin(!spin)}>{spin ? "Pause" : "Play spin"}</button>
        <button className="s94-btn alt" onClick={() => setDots(!dots)}>{dots ? "Show ions" : "Show lattice"}</button>
      </div>
      <div className="s94-obs" aria-live="polite">
        Selected: <b>{S.na ? "sodium ion (Na⁺)" : "chloride ion (Cl⁻)"}</b>. Its {nb.length} highlighted neighbour{nb.length === 1 ? " is" : "s are"} all {S.na ? "Cl⁻" : "Na⁺"}.
        {nb.length < 6 && " It sits at the edge of this small piece. Deep inside a real crystal, every ion has six neighbours."}
        {nb.length === 6 && " In sodium chloride, each Na⁺ is surrounded by six Cl⁻ ions, and each Cl⁻ by six Na⁺ ions."}
      </div>
      <div className="s94-box">The <b>crystal lattice</b> shows the ions as points or dots, which makes the arrangement easier to see. You will learn more about crystal structure in higher grades.</div>
      <details className="s94-info">
        <summary>Threads of Curiosity: sulfur forms S²⁻</summary>
        <p>Sulfur has six electrons in its outer shell and needs two more to complete its octet. When a sulfur atom gains two electrons it acquires two units of negative charge, S²⁻.</p>
      </details>
    </div>
  );
}

/* ---------------------------------------------------------------- 7 */
const CAT = [["Na⁺", "sodium"], ["K⁺", "potassium"], ["Mg²⁺", "magnesium"], ["Ca²⁺", "calcium"], ["Al³⁺", "aluminium"], ["NH₄⁺", "ammonium"]];
const ANI = [["Cl⁻", "chloride"], ["O²⁻", "oxide"], ["S²⁻", "sulfide"], ["OH⁻", "hydroxide"], ["NO₃⁻", "nitrate"], ["SO₄²⁻", "sulfate"]];
const T_MONO = [
  ["Sodium", "Na⁺", 1], ["Lithium", "Li⁺", 1], ["Potassium", "K⁺", 1], ["Silver", "Ag⁺", 1], ["Calcium", "Ca²⁺", 2], ["Barium", "Ba²⁺", 2],
  ["Iron (Ferrous)", "Fe²⁺", 2], ["Iron (Ferric)", "Fe³⁺", 3], ["Copper (Cuprous)", "Cu⁺", 1], ["Copper (Cupric)", "Cu²⁺", 2], ["Magnesium", "Mg²⁺", 2],
  ["Zinc", "Zn²⁺", 2], ["Aluminium", "Al³⁺", 3], ["Fluoride", "F⁻", 1], ["Chloride", "Cl⁻", 1], ["Bromide", "Br⁻", 1], ["Iodide", "I⁻", 1], ["Oxide", "O²⁻", 2], ["Sulfide", "S²⁻", 2],
];
const T_POLY = [["Hydroxide", "OH⁻", 1], ["Nitrate", "NO₃⁻", 1], ["Hydrogencarbonate", "HCO₃⁻", 1], ["Carbonate", "CO₃²⁻", 2], ["Sulfate", "SO₄²⁻", 2], ["Ammonium", "NH₄⁺", 1]];

function NamingIonic() {
  const [c, setC] = useState(0);
  const [a, setA] = useState(0);
  const [poly, setPoly] = useState(false);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const simple = a < 3 && a !== 3;
  const isPolyAnion = a >= 3;
  return (
    <div className="s94-lab">
      <p>In an ionic compound the <b>cation is named first</b>, then the anion. Simple anions end in <b>-ide</b>. Pick one of each.</p>
      <div className="s94-row"><span className="s94-rowlabel">Cation:</span>{CAT.map((x, j) => <button key={x[0]} className={`s94-chip ${c === j ? "on" : ""}`} onClick={() => setC(j)}>{x[0]}</button>)}</div>
      <div className="s94-row"><span className="s94-rowlabel">Anion:</span>{ANI.map((x, j) => <button key={x[0]} className={`s94-chip ${a === j ? "on" : ""}`} onClick={() => setA(j)}>{x[0]}</button>)}</div>
      <div className="s94-name" key={`${c}${a}`}>
        <span className="s94-tok a s94-pop">{cap(CAT[c][1])}</span>
        <span className="s94-tok b s94-pop">{ANI[a][1]}</span>
      </div>
      <div className="s94-obs">
        {simple && <>A simple (single-atom) anion: its name ends in <b>-ide</b>.</>}
        {a === 3 && <>Hydroxide is a polyatomic ion. Polyatomic ion names generally do not end in -ide, and hydroxide is the exception you will meet most.</>}
        {a > 3 && <>A <b>polyatomic ion</b> is a group of atoms with one charge. Its name generally does not end in -ide.</>}
        {" "}Metals form cations and non-metals form anions. Ionic compounds usually form when metals combine with non-metals.
        {isPolyAnion || c === 5 ? " Here, at least one ion is polyatomic." : ""}
      </div>
      <div className="s94-row">
        <button className={`s94-chip ${!poly ? "on" : ""}`} onClick={() => setPoly(false)}>Table 9.1 (a): monoatomic ions</button>
        <button className={`s94-chip ${poly ? "on" : ""}`} onClick={() => setPoly(true)}>Table 9.1 (b): polyatomic ions</button>
      </div>
      <div className="s94-scroll">
        <table className="s94-table">
          <thead><tr><th>Name of ion</th><th>Formula</th><th>Valency</th></tr></thead>
          <tbody>{(poly ? T_POLY : T_MONO).map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 8 */
function ChoiceQ({ n, text, opts, correct, why }) {
  const [pick, setPick] = useState(null);
  return (
    <div className="s94-q">
      <div className="s94-qhead"><span className="s94-num">{n}</span><span>{text}</span></div>
      <div className="s94-opts">
        {opts.map((t, i) => (
          <button key={t} disabled={pick !== null}
            className={`s94-opt ${pick !== null && i === correct ? "ok" : ""} ${pick === i && i !== correct ? "bad" : ""}`}
            onClick={() => setPick(i)}>{t}</button>
        ))}
      </div>
      {pick !== null && <div className="s94-box s94-pop"><b>{pick === correct ? "Correct." : "Not quite."}</b> {why}</div>}
    </div>
  );
}

function Ponder() {
  return (
    <div className="s94-lab">
      <p><b>Pause and Ponder.</b> These checks match questions 8, 9, 11, 12, 13 and 16 of the textbook. Questions 10, 14 and 15 are answered in the builders above.</p>
      <ChoiceQ n={8} text="Nitrogen has five valence electrons. How many electrons do two nitrogen atoms share in N₂?"
        opts={["2", "4", "6"]} correct={2}
        why="Each nitrogen needs 3 more electrons, so each shares 3. Three shared pairs make a triple bond: N≡N." />
      <ChoiceQ n={9} text="Fluorine (atomic number 9) has the configuration 2, 7. How does F₂ form?"
        opts={["Each atom shares one electron: a single bond", "Each atom shares two electrons: a double bond", "One atom gives an electron to the other: an ionic bond"]} correct={0}
        why="Each fluorine needs one more electron. Sharing one pair gives both atoms an octet: F—F." />
      <ChoiceQ n={11} text="Neon (atomic number 10) neither transfers nor shares its valence electrons. Why?"
        opts={["Its outer shell already has 8 electrons, so it is stable", "It has only one valence electron", "It has no electrons in its outer shell"]} correct={0}
        why="Neon is 2, 8. A full octet means it has no need to change, so it exists as single atoms." />
      <ChoiceQ n={12} text="What kind of ion will oxygen form?"
        opts={["O²⁻ (gains 2 electrons)", "O²⁺ (loses 2 electrons)", "O⁻ (gains 1 electron)"]} correct={0}
        why="Oxygen (2, 6) needs two more electrons for an octet, so it becomes the oxide ion O²⁻." />
      <ChoiceQ n={13} text="Magnesium gives two electrons to become Mg²⁺. Chlorine takes one to become Cl⁻. How many chloride ions combine with one Mg²⁺?"
        opts={["1", "2", "3"]} correct={1}
        why="One Mg²⁺ has charge +2, so it needs two Cl⁻ (−1 each) to be neutral: magnesium chloride." />
      <ChoiceQ n={16} text="NO₂ is named:"
        opts={["nitrogen dioxide", "mononitrogen dioxide", "nitrogen oxide"]} correct={0}
        why="Mono- is usually dropped on the first element, and di- shows two oxygen atoms: nitrogen dioxide." />
      <div className="s94-recap">
        <div><b>Share → covalent</b><br />Non-metal atoms share electron pairs and form molecules.</div>
        <div><b>Transfer → ionic</b><br />Metal atoms give electrons to non-metal atoms. Ions form crystals.</div>
        <div><b>Next: 9.5</b><br />Writing chemical formulae quickly.</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- page */
const STEPS = [
  { name: "Why atoms combine", C: Why },
  { name: "Sharing electrons: the covalent bond", C: Covalent },
  { name: "Naming covalent compounds", C: NamingCov },
  { name: "Making ions", C: Ions },
  { name: "Transferring electrons: the ionic bond", C: Ionic },
  { name: "Inside a salt crystal", C: Crystal },
  { name: "Naming ionic compounds", C: NamingIonic },
  { name: "Pause and Ponder", C: Ponder },
];

export default function Section94() {
  const [i, setI] = useState(0);
  const Cur = STEPS[i].C;
  return (
    <div className="s94-page">
      <div className="s94-head">
        <span className="s94-tag">Section 9.4</span>
        <h1>How Atoms Combine?</h1>
      </div>
      <p className="s94-stepname">{STEPS[i].name}</p>
      <ol className="s94-bars" aria-label="Steps">
        {STEPS.map((s, k) => (
          <li key={s.name} className={k === i ? "on" : ""}>
            <button aria-label={`Step ${k + 1}: ${s.name}`} aria-current={k === i ? "step" : undefined} title={s.name} onClick={() => setI(k)} />
          </li>
        ))}
      </ol>
      <Cur key={i} />
      <div className="s94-foot">
        <button className="s94-btn alt" onClick={() => setI(i - 1)} disabled={i === 0}>Previous</button>
        <span>Step {i + 1} of {STEPS.length}</span>
        <button className="s94-btn" onClick={() => setI(i + 1)} disabled={i === STEPS.length - 1}>Next</button>
      </div>
    </div>
  );
}