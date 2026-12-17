import { useState, useEffect } from "react";
import "./8.8 Atoms.css";

/* ---------- data (first eighteen elements) ---------- */
const EL = [
  ["Hydrogen", "H", 0], ["Helium", "He", 2], ["Lithium", "Li", 4], ["Beryllium", "Be", 5],
  ["Boron", "B", 6], ["Carbon", "C", 6], ["Nitrogen", "N", 7], ["Oxygen", "O", 8],
  ["Fluorine", "F", 10], ["Neon", "Ne", 10], ["Sodium", "Na", 12], ["Magnesium", "Mg", 12],
  ["Aluminium", "Al", 14], ["Silicon", "Si", 14], ["Phosphorus", "P", 16], ["Sulphur", "S", 16],
  ["Chlorine", "Cl", 18], ["Argon", "Ar", 22],
];
const VAL = [1, 0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1, 0];
const SH = ["K", "L", "M"];
const R = [34, 56, 78];
const COL = ["#38bdf8", "#a78bfa", "#fbbf24"];

const dist = (z) => [Math.min(z, 2), Math.min(Math.max(z - 2, 0), 8), Math.max(z - 10, 0)];
const outerIdx = (c) => { let o = 0; c.forEach((v, s) => { if (v > 0) o = s; }); return o; };
const targetOf = (z) => (z <= 2 ? 2 : 8);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* ---------- animated atom ---------- */
function Atom({ counts, nuc, rings = 3, hi = -1, valenceS = -1, ghost = null, extra = null, lastKey = 0, lastShell = -1 }) {
  return (
    <svg className="p88-scene" viewBox="0 0 400 210" role="img" aria-label="Bohr model of the atom">
      {R.slice(0, rings).map((r, s) => (
        <circle key={s} cx="200" cy="105" r={r} fill="none"
          stroke={hi === s ? "#10b981" : "rgba(255,255,255,.28)"} strokeWidth={hi === s ? 3 : 1.5} />
      ))}

      {counts.slice(0, rings).map((c, s) => {
        const slots = ghost && ghost.s === s ? ghost.total : c;
        return (
          <g key={s} className={`p88-orbit ${s % 2 ? "rev" : ""}`} style={{ "--t": `${8 + s * 5}s` }}>
            {Array.from({ length: slots }).map((_, i) => {
              const a = (i / slots) * Math.PI * 2 - Math.PI / 2 + s * 0.5;
              const x = 200 + R[s] * Math.cos(a);
              const y = 105 + R[s] * Math.sin(a);
              if (i >= c) {
                return <circle key={`g${s}-${i}`} cx={x} cy={y} r="5.5" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.5" strokeDasharray="3 3" />;
              }
              const isNew = extra && ghost && ghost.s === s && i >= c - extra.n;
              const isLast = lastShell === s && i === c - 1;
              return (
                <circle
                  key={isLast ? `${s}-${i}-${lastKey}` : `${s}-${i}`}
                  className={isLast ? "p88-pop" : valenceS === s ? "p88-glow" : ""}
                  cx={x} cy={y} r="5.5"
                  fill={isNew ? extra.color : COL[s]}
                  stroke={valenceS === s ? "#10b981" : "#fff"} strokeWidth={valenceS === s ? 2.5 : 1}
                />
              );
            })}
          </g>
        );
      })}

      <circle cx="200" cy="105" r="24" fill="#f87171" stroke="#fff" strokeWidth="2" />
      {nuc && (
        <>
          <text x="200" y="104" className="p88-sm">{nuc[0]}</text>
          <text x="200" y="116" className="p88-sm">{nuc[1]}</text>
        </>
      )}

      {counts.slice(0, rings).map((c, s) => (
        <g key={`l${s}`}>
          <circle cx="14" cy={20 + s * 17} r="4.5" fill={COL[s]} />
          <text x="24" y={24 + s * 17} className="p88-leg" style={{ textAnchor: "start" }}>{SH[s]}: {c}</text>
        </g>
      ))}
    </svg>
  );
}

/* ---------- slide 1: combining capacity ---------- */
const BONDS = [
  { sym: "Cl", name: "Chlorine", p: "H", pcol: "#38bdf8", ccol: "#34d399", max: 1, f: "HCl", slots: [0] },
  { sym: "O", name: "Oxygen", p: "H", pcol: "#38bdf8", ccol: "#f87171", max: 2, f: "H₂O", slots: [-40, -140] },
  { sym: "N", name: "Nitrogen", p: "H", pcol: "#38bdf8", ccol: "#a78bfa", max: 3, f: "NH₃", slots: [-90, 30, 150] },
  { sym: "C", name: "Carbon", p: "H", pcol: "#38bdf8", ccol: "#94a3b8", max: 4, f: "CH₄", slots: [-135, -45, 135, 45] },
  { sym: "Mg", name: "Magnesium", p: "Cl", pcol: "#34d399", ccol: "#fbbf24", max: 2, f: "MgCl₂", slots: [-40, -140] },
];
const SUB = ["", "", "₂", "₃", "₄"];

function Combine() {
  const [i, setI] = useState(1);
  const [n, setN] = useState(0);
  const [found, setFound] = useState({});
  const [msg, setMsg] = useState(null);
  const [shake, setShake] = useState(0);
  const b = BONDS[i];

  useEffect(() => {
    if (!shake) return;
    const t = setTimeout(() => setShake(0), 900);
    return () => clearTimeout(t);
  }, [shake]);

  const pick = (k) => { setI(k); setN(0); setMsg(null); };
  const add = () => {
    if (n < b.max) {
      const to = n + 1;
      setN(to);
      if (to === b.max) {
        setFound((f) => ({ ...f, [b.sym]: true }));
        setMsg({ ok: true, text: `${b.name} is full: one atom of ${b.name.toLowerCase()} combined with ${plural(to, b.p === "H" ? "hydrogen atom" : "chlorine atom")} to make ${b.f}.` });
      } else {
        setMsg(null);
      }
    } else {
      setShake(Date.now());
      setFound((f) => ({ ...f, [b.sym]: true }));
      setMsg({ ok: false, text: `No room. One ${b.name.toLowerCase()} atom can hold only ${b.max}, so its combining capacity is ${b.max}.` });
    }
  };

  const partial = n === 0 ? b.sym : n === b.max ? b.f : `${b.sym}${b.p}${SUB[n]}`;

  return (
    <>
      <div className="p88-def">
        The number of atoms of hydrogen or chlorine with which one atom of an element can combine to form a compound is
        called its <b>combining capacity</b>. It is expressed in terms of hydrogen and chlorine because both possess a
        combining capacity of one.
      </div>

      <div className="p88-lab">
        <div className="p88-row" role="group" aria-label="Choose the central atom">
          {BONDS.map((x, k) => (
            <button key={x.sym} className={`p88-chip ${i === k ? "on" : ""} ${found[x.sym] ? "done" : ""}`} aria-pressed={i === k} onClick={() => pick(k)}>
              {x.sym}{found[x.sym] ? ` = ${x.max}` : ""}
            </button>
          ))}
        </div>

        <svg className="p88-scene" viewBox="0 0 400 210" role="img" aria-label={`${b.name} atom with ${n} ${b.p} atoms attached`}>
          {b.slots.slice(0, n).map((deg, k) => {
            const a = (deg * Math.PI) / 180;
            const x = 200 + 82 * Math.cos(a);
            const y = 105 + 82 * Math.sin(a);
            return (
              <g key={`${b.sym}-${k}`} className="p88-pop">
                <line x1="200" y1="105" x2={x} y2={y} stroke="#fff" strokeWidth="4" />
                <circle cx={x} cy={y} r="18" fill={b.pcol} stroke="#fff" strokeWidth="2" />
                <text x={x} y={y + 5}>{b.p}</text>
              </g>
            );
          })}
          <g className={shake ? "p88-shake" : ""} key={shake}>
            <circle cx="200" cy="105" r="32" fill={b.ccol} stroke="#fff" strokeWidth="3" />
            <text x="200" y="112" className="p88-big">{b.sym}</text>
          </g>
        </svg>

        <div className="p88-math">
          {partial}
          <small>{n} of {b.p === "H" ? "hydrogen" : "chlorine"} atom{n === 1 ? "" : "s"} attached</small>
        </div>

        <div className="p88-row">
          <button className="p88-btn" onClick={add}>Add {b.p === "H" ? "hydrogen" : "chlorine"} atom</button>
          <button className="p88-btn alt" disabled={n === 0} onClick={() => { setN(n - 1); setMsg(null); }}>Remove one</button>
          <button className="p88-btn alt" disabled={n === 0} onClick={() => { setN(0); setMsg(null); }}>Reset</button>
        </div>

        {msg ? (
          msg.ok ? <div className="p88-meet"><b>Compound made.</b> {msg.text}</div> : <div className="p88-bad"><b>Full.</b> {msg.text}</div>
        ) : (
          <div className="p88-meet"><b>Try it:</b> keep adding atoms to {b.name.toLowerCase()} until it refuses. Then try the other atoms. MgCl₂ is magnesium chloride and NH₃ is ammonia.</div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 2: valence shell and valence electrons ---------- */
function Valence() {
  const [z, setZ] = useState(8);
  const c = dist(z);
  const s = outerIdx(c);
  const v = c[s];
  const target = targetOf(z);
  const e = EL[z - 1];
  const full = v === target;

  return (
    <>
      <div className="p88-def">
        The outermost shell containing electrons of an atom is known as its <b>valence shell</b>. The electrons present in it
        are known as <b>valence electrons</b>. If the outermost shell has 8 electrons, it is called an <b>octet</b>.
      </div>

      <div className="p88-lab">
        <div className="p88-gal" role="group" aria-label="Choose an element">
          {EL.map((x, k) => (
            <button key={x[1]} className={`p88-chip ${z === k + 1 ? "on" : ""}`} aria-pressed={z === k + 1} aria-label={x[0]} onClick={() => setZ(k + 1)}>{x[1]}</button>
          ))}
        </div>

        <Atom counts={c} nuc={[`${z}p`, `${e[2]}n`]} rings={s + 1} hi={s} valenceS={s} />

        <div className="p88-stats">
          <div className="p88-stat"><b>{SH[s]}</b>Valence shell</div>
          <div className="p88-stat"><b>{v}</b>Valence electrons</div>
          <div className="p88-stat"><b>{target - v}</b>Needed to complete {target === 2 ? "the shell" : "the octet"}</div>
        </div>

        {full ? (
          <div className="p88-meet">
            <b>{e[0]} ({e[1]}): {z === 2 ? "2 electrons in the K-shell" : "complete octet"}.</b> Elements with a complete octet
            (8 electrons), or 2 electrons in the case of helium, are largely unreactive and more stable.
          </div>
        ) : (
          <div className="p88-meet">
            <b>{e[0]} ({e[1]}): incomplete valence shell.</b> Atoms with incomplete valence shells are usually more reactive.
            They lose, gain or share electrons to complete their octet.
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 3: valency, lose, gain or share ---------- */
function Valency() {
  const [z, setZ] = useState(11);
  const [kind, setKind] = useState(null);
  const [m, setM] = useState(0);
  const [warn, setWarn] = useState(null);
  const [key, setKey] = useState(0);

  const c = dist(z);
  const s = outerIdx(c);
  const v = c[s];
  const target = targetOf(z);
  const e = EL[z - 1];
  const full = v === target;
  const rule = v < 4 ? "lose" : v > 4 ? "gain" : "share";
  const ruleText = v < 4
    ? `it has fewer than four valence electrons, so it tends to lose them`
    : v > 4
      ? `it has more than four valence electrons, so it tends to gain electrons`
      : `it has four valence electrons and cannot easily gain or lose, so it shares them`;

  const choose = (k) => { setZ(k); setKind(null); setM(0); setWarn(null); };

  const act = (k) => {
    setWarn(null);
    if (full) {
      setWarn(`${e[0]} already has a complete ${z === 2 ? "K-shell" : "octet"}. There is no need to lose, gain or share, so it stays stable and unreactive. Its valency is 0.`);
      return;
    }
    const base = kind === k ? m : 0;
    const to = base + 1;
    if (k === "lose" && to > v) { setWarn(`${e[0]} has only ${v} valence electron${v === 1 ? "" : "s"} to lose.`); return; }
    if (k !== "lose" && v + to > target) { setWarn(`The valence shell holds at most ${target} electrons.`); return; }
    setKind(k); setM(to); setKey(Date.now());
  };

  const back = () => {
    if (m === 0) return;
    setWarn(null);
    if (m === 1) { setKind(null); setM(0); } else setM(m - 1);
  };

  const counts = [...c];
  if (kind === "lose") counts[s] = v - m;
  if (kind === "gain" || kind === "share") counts[s] = v + m;
  const done = kind && (kind === "lose" ? m === v : v + m === target);
  const lostAll = done && kind === "lose";
  const extra = kind === "gain" ? { n: m, color: "#f472b6" } : kind === "share" ? { n: m, color: "#fb923c" } : null;

  const verb = { lose: "lost", gain: "gained", share: "shared" };

  return (
    <>
      <div className="p88-def">
        The number of electrons gained, lost or shared to complete the octet is called the <b>valency</b> of the element.
        If an element has fewer than four electrons in its valence shell, it tends to lose them. If it has more than four,
        it tends to gain electrons to complete its octet.
      </div>

      <div className="p88-lab">
        <div className="p88-gal" role="group" aria-label="Choose an element">
          {EL.map((x, k) => (
            <button key={x[1]} className={`p88-chip ${z === k + 1 ? "on" : ""}`} aria-pressed={z === k + 1} aria-label={x[0]} onClick={() => choose(k + 1)}>{x[1]}</button>
          ))}
        </div>

        <Atom
          counts={counts} nuc={[`${z}p`, `${e[2]}n`]}
          rings={lostAll ? Math.max(1, s) : s + 1}
          hi={lostAll && s > 0 ? s - 1 : s}
          ghost={lostAll ? null : { s, total: target }}
          extra={extra}
          lastShell={kind && kind !== "lose" ? s : -1} lastKey={key}
        />

        <div className="p88-row">
          <button className="p88-btn" onClick={() => act("lose")}>Lose 1 electron</button>
          <button className="p88-btn" onClick={() => act("gain")}>Gain 1 electron</button>
          <button className="p88-btn" onClick={() => act("share")}>Share 1 electron</button>
          <button className="p88-btn alt" disabled={m === 0} onClick={back}>Undo</button>
          <button className="p88-btn alt" disabled={m === 0} onClick={() => { setKind(null); setM(0); setWarn(null); }}>Reset</button>
        </div>

        {warn && <div className="p88-bad"><b>{full ? "Think." : "Not possible."}</b> {warn}</div>}

        {done && (
          <div className="p88-box">
            <b>Valency of {e[0]} = {m}</b>
            {e[0]} {verb[kind]} {plural(m, "electron")}.{" "}
            {kind === "lose"
              ? s > 0 ? `The ${SH[s - 1]}-shell, already full, is now the outermost shell.` : "No valence electron is left."
              : `The valence shell now has ${target}.`}{" "}
            {kind === rule ? `This is what the atom tends to do: ${ruleText}.` : `This is not the usual route, because ${ruleText}.`}
          </div>
        )}

        {!done && !warn && (
          <div className="p88-meet">
            {full
              ? <><b>Think:</b> {e[0]} already has {z === 2 ? "2 electrons in its only shell" : "eight electrons in its outermost shell"}. Will it still try to lose or gain electrons? Press a button to test it.</>
              : <><b>Your move:</b> {e[0]} has {plural(v, "valence electron")}. Complete the {target === 2 ? "shell" : "octet"} by losing, gaining or sharing, then read off its valency.</>}
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 4: fill the valency column ---------- */
function Column() {
  const [vals, setVals] = useState(Array(18).fill(null));
  const [checked, setChecked] = useState(false);

  const cycle = (k) => {
    setChecked(false);
    setVals((a) => a.map((x, j) => (j === k ? (x === null ? 0 : x === 4 ? null : x + 1) : x)));
  };
  const right = vals.filter((x, k) => x === VAL[k]).length;
  const filled = vals.filter((x) => x !== null).length;

  return (
    <>
      <div className="p88-def">
        Examine Table 8.4 and add one more column to it: the common valency of each element. Tap a cell to set its valency.
        Use the valence electrons to decide.
      </div>

      <div className="p88-lab">
        <div className="p88-row">
          <button className="p88-btn" disabled={filled === 0} onClick={() => setChecked(true)}>Check my column</button>
          <button className="p88-btn alt" onClick={() => { setVals(VAL.slice()); setChecked(true); }}>Show answers</button>
          <button className="p88-btn alt" disabled={filled === 0} onClick={() => { setVals(Array(18).fill(null)); setChecked(false); }}>Clear</button>
        </div>

        <div className="p88-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Symbol</th><th>Distribution</th><th>Valence electrons</th><th>Valency</th></tr>
            </thead>
            <tbody>
              {EL.map((x, k) => {
                const c = dist(k + 1);
                const ve = c[outerIdx(c)];
                const st = checked && vals[k] !== null ? (vals[k] === VAL[k] ? "ok" : "no") : "";
                return (
                  <tr key={x[1]}>
                    <td>{x[0]}</td><td>{x[1]}</td>
                    <td>{c.filter((q) => q > 0).join(", ")}</td>
                    <td>{ve}</td>
                    <td className={st}>
                      <button className={`p88-cyc ${vals[k] !== null ? "set" : ""}`} aria-label={`Valency of ${x[0]}`} onClick={() => cycle(k)}>
                        {vals[k] === null ? "?" : vals[k]}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {checked ? (
          <div className="p88-meet"><b>{right} of 18 correct.</b> {right === 18 ? "Now look at the pattern in your column." : "Red cells need another look. Check the valence electrons and whether the atom loses, gains or shares."}</div>
        ) : (
          <div className="p88-meet"><b>Note:</b> some compounds appear to violate the usual valency rule. You will learn about them in higher grades.</div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 5: same protons, different neutrons ---------- */
const NUC = [
  { z: 1, sym: "H", name: "Hydrogen", base: 0 },
  { z: 6, sym: "C", name: "Carbon", base: 6 },
  { z: 17, sym: "Cl", name: "Chlorine", base: 18 },
];

function Neutrons() {
  const [k, setK] = useState(0);
  const [n, setN] = useState(NUC[0].base);
  const [seen, setSeen] = useState({ H: [0] });
  const [key, setKey] = useState(0);
  const el = NUC[k];
  const hi = el.base + 2;

  const pick = (j) => {
    setK(j); setN(NUC[j].base); setKey(0);
    setSeen((s) => ({ ...s, [NUC[j].sym]: s[NUC[j].sym] || [NUC[j].base] }));
  };
  const set = (to) => {
    setN(to); setKey(Date.now());
    setSeen((s) => {
      const a = s[el.sym] || [];
      return a.includes(to) ? s : { ...s, [el.sym]: [...a, to].sort((x, y) => x - y) };
    });
  };

  let pc = 0, nc = 0;
  const list = [];
  for (let i = 0; i < el.z + n; i++) {
    const wantP = (i % 2 === 0 && pc < el.z) || nc >= n;
    if (wantP && pc < el.z) { list.push("p"); pc++; } else { list.push("n"); nc++; }
  }

  return (
    <>
      <div className="p88-def">
        All the atoms of an element have the same number of protons and electrons, equal to its atomic number. Scientists have
        observed that atoms of the same element can have <b>different numbers of neutrons</b>.
      </div>

      <div className="p88-lab">
        <div className="p88-row" role="group" aria-label="Choose an element">
          {NUC.map((x, j) => (
            <button key={x.sym} className={`p88-chip ${k === j ? "on" : ""}`} aria-pressed={k === j} onClick={() => pick(j)}>{x.name}</button>
          ))}
        </div>

        <svg className="p88-scene" viewBox="0 0 400 210" role="img" aria-label={`Nucleus of ${el.name} with ${el.z} protons and ${n} neutrons`}>
          <circle cx="200" cy="105" r="92" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="1.5" />
          <g className="p88-orbit" style={{ "--t": "9s" }}>
            {Array.from({ length: el.z }).map((_, i) => {
              const a = (i / el.z) * Math.PI * 2 - Math.PI / 2;
              return <circle key={i} cx={200 + 92 * Math.cos(a)} cy={105 + 92 * Math.sin(a)} r={el.z > 10 ? 3.5 : 5} fill="#38bdf8" stroke="#fff" strokeWidth="1" />;
            })}
          </g>
          {list.map((t, i) => {
            const rr = 7 * Math.sqrt(i + 0.5);
            const a = i * 2.39996;
            const x = 200 + rr * Math.cos(a);
            const y = 105 + rr * Math.sin(a);
            const isNewest = t === "n" && i === list.lastIndexOf("n");
            return (
              <circle key={isNewest ? `${i}-${key}` : i} className={isNewest && key ? "p88-pop" : ""}
                cx={x} cy={y} r="5" fill={t === "p" ? "#f87171" : "#cbd5e1"} stroke="#fff" strokeWidth="1" />
            );
          })}
          <circle cx="14" cy="20" r="4.5" fill="#f87171" /><text x="24" y="24" className="p88-leg" style={{ textAnchor: "start" }}>Proton</text>
          <circle cx="14" cy="37" r="4.5" fill="#cbd5e1" /><text x="24" y="41" className="p88-leg" style={{ textAnchor: "start" }}>Neutron</text>
          <circle cx="14" cy="54" r="4.5" fill="#38bdf8" /><text x="24" y="58" className="p88-leg" style={{ textAnchor: "start" }}>Electron</text>
        </svg>

        <div className="p88-row">
          <button className="p88-btn" disabled={n >= hi} onClick={() => set(n + 1)}>Add a neutron</button>
          <button className="p88-btn alt" disabled={n <= el.base} onClick={() => set(n - 1)}>Remove a neutron</button>
        </div>

        <div className="p88-stats">
          <div className="p88-stat"><b>{el.z}</b>Protons = atomic number</div>
          <div className="p88-stat"><b>{n}</b>Neutrons</div>
          <div className="p88-stat"><b>{el.z}</b>Electrons</div>
        </div>

        <div className="p88-box">
          <b>Still {el.name.toLowerCase()}</b>
          Atoms of {el.name.toLowerCase()} you have made so far have {(seen[el.sym] || [n]).join(", ")} neutrons. The protons and electrons never changed.
        </div>

        <div className="p88-meet"><b>Think:</b> what effect does this difference have on the properties of the element? Let us try to find out!</div>
      </div>
    </>
  );
}

/* ---------- page shell ---------- */
const SLIDES = [
  { title: "Combining capacity", el: <Combine /> },
  { title: "Valence shell and valence electrons", el: <Valence /> },
  { title: "Valency: lose, gain or share", el: <Valency /> },
  { title: "Add the valency column", el: <Column /> },
  { title: "Same protons, different neutrons", el: <Neutrons /> },
];

export default function Valency88() {
  const [i, setI] = useState(0);
  return (
    <div className="p88-page">
      <span className="p88-tag">8.8</span>
      <h1>Combining Capacity of an Atom: Valency</h1>

      <div className="p88-bars" role="tablist" aria-label="Slides">
        {SLIDES.map((s, k) => (
          <button key={s.title} role="tab" aria-selected={i === k} aria-label={s.title} className={i === k ? "on" : ""} onClick={() => setI(k)} />
        ))}
      </div>

      <h2 style={{ marginTop: 12 }}>{SLIDES[i].title}</h2>
      <div key={i}>{SLIDES[i].el}</div>

      <div className="p88-foot">
        <button className="p88-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="p88-btn" disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next</button>
      </div>
    </div>
  );
}