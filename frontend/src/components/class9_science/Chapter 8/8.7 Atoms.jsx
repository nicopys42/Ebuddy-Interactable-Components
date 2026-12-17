import { useState, useEffect } from "react";
import "./8.7 Atoms.css";

/* ---------- data (first eighteen elements, Table 8.4) ---------- */
const EL = [
  ["Hydrogen", "H", 0], ["Helium", "He", 2], ["Lithium", "Li", 4], ["Beryllium", "Be", 5],
  ["Boron", "B", 6], ["Carbon", "C", 6], ["Nitrogen", "N", 7], ["Oxygen", "O", 8],
  ["Fluorine", "F", 10], ["Neon", "Ne", 10], ["Sodium", "Na", 12], ["Magnesium", "Mg", 12],
  ["Aluminium", "Al", 14], ["Silicon", "Si", 14], ["Phosphorus", "P", 16], ["Sulphur", "S", 16],
  ["Chlorine", "Cl", 18], ["Argon", "Ar", 22],
];
const SH = ["K", "L", "M", "N"];
const R = [34, 56, 78, 98];
const COL = ["#38bdf8", "#a78bfa", "#fbbf24", "#34d399"];
const CAP = [2, 8, 8]; // room available while building the first 18 atoms (outermost shell max 8)

const dist18 = (z) => [Math.min(z, 2), Math.min(Math.max(z - 2, 0), 8), Math.max(z - 10, 0)];
const nextShell = (c) => CAP.findIndex((cap, s) => c[s] < cap);
const outerFull = (c) => {
  let last = -1;
  c.forEach((v, s) => { if (v > 0) last = s; });
  return last >= 0 && c[last] === CAP[last];
};

/* ---------- big animated atom ---------- */
function Atom({ counts, nuc, rings = 3, hi = -1, shake = null, lastShell = -1, lastKey = 0, spin = true }) {
  return (
    <svg className="p87-scene" viewBox="0 0 400 210" role="img" aria-label="Bohr model of the atom">
      {R.slice(0, rings).map((r, s) => (
        <circle
          key={`${s}-${shake && shake.s === s ? shake.k : 0}`}
          cx="200" cy="105" r={r} fill="none"
          stroke={hi === s ? "#10b981" : "rgba(255,255,255,.28)"}
          strokeWidth={hi === s ? 3 : 1.5}
          className={shake && shake.s === s ? "p87-shake" : ""}
        />
      ))}

      {counts.slice(0, rings).map((c, s) => (
        <g key={s} className={`p87-orbit ${s % 2 ? "rev" : ""} ${spin ? "" : "off"}`} style={{ "--t": `${8 + s * 5}s` }}>
          {Array.from({ length: c }).map((_, i) => {
            const a = (i / c) * Math.PI * 2 - Math.PI / 2 + s * 0.5;
            const isLast = s === lastShell && i === c - 1;
            return (
              <circle
                key={isLast ? `${s}-${i}-${lastKey}` : `${s}-${i}`}
                className={isLast ? "p87-pop" : ""}
                cx={200 + R[s] * Math.cos(a)} cy={105 + R[s] * Math.sin(a)}
                r={c > 12 ? 4 : 5.5} fill={COL[s]} stroke="#fff" strokeWidth="1"
              />
            );
          })}
        </g>
      ))}

      <circle cx="200" cy="105" r="24" fill="#f87171" stroke="#fff" strokeWidth="2" className="p87-glow" />
      {nuc ? (
        <>
          <text x="200" y="104" className="p87-sm">{nuc[0]}</text>
          <text x="200" y="116" className="p87-sm">{nuc[1]}</text>
        </>
      ) : (
        <text x="200" y="110">+</text>
      )}

      {counts.slice(0, rings).map((c, s) => (
        <g key={`l${s}`}>
          <circle cx="14" cy={20 + s * 17} r="4.5" fill={COL[s]} />
          <text x="24" y={24 + s * 17} className="p87-leg" style={{ textAnchor: "start" }}>{SH[s]}: {c}</text>
        </g>
      ))}
    </svg>
  );
}

/* ---------- small static atom (Fig. 8.11 style) ---------- */
function MiniAtom({ z }) {
  const c = dist18(z);
  const rr = [11, 19, 27];
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <rect width="60" height="60" rx="8" fill="#12283d" />
      {rr.map((r, s) => (c[s] > 0 || s === 0 ? <circle key={s} cx="30" cy="30" r={r} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth=".8" /> : null))}
      {c.map((n, s) =>
        Array.from({ length: n }).map((_, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2 + s * 0.5;
          return <circle key={`${s}-${i}`} cx={30 + rr[s] * Math.cos(a)} cy={30 + rr[s] * Math.sin(a)} r="2.2" fill={COL[s]} />;
        })
      )}
      <circle cx="30" cy="30" r="5" fill="#f87171" />
    </svg>
  );
}

/* ---------- slide 1: rules for shells ---------- */
function Rules() {
  const [n, setN] = useState(1);
  const [outer, setOuter] = useState(false);
  const [k, setK] = useState(0);
  const max = 2 * n * n;
  const cap = outer ? Math.min(max, 8) : max;
  const counts = [0, 0, 0, 0];
  counts[n - 1] = k;

  const pick = (i) => { setN(i); setK(0); };
  const flip = () => { setOuter((o) => !o); setK(0); };

  return (
    <>
      <div className="p87-def">
        <b>Bohr and Bury suggested:</b> the maximum number of electrons in a shell is given by the formula <b>2n²</b>, where
        n is the number of the shell (K = 1, L = 2, M = 3, N = 4). The outermost shell can hold at most <b>8</b> electrons.
        Electrons fill the shells step by step, starting from the shell nearest the nucleus.
      </div>

      <div className="p87-lab">
        <Atom counts={counts} rings={4} hi={n - 1} nuc={null} lastShell={n - 1} lastKey={k} />

        <div className="p87-row" role="group" aria-label="Choose a shell">
          {SH.map((s, i) => (
            <button key={s} className={`p87-chip ${n === i + 1 ? "on" : ""}`} onClick={() => pick(i + 1)}>{s}-shell (n = {i + 1})</button>
          ))}
          <button className={`p87-chip ${outer ? "on" : ""}`} aria-pressed={outer} onClick={flip}>Make it the outermost shell</button>
        </div>

        <div className="p87-math">
          2n² = 2 × {n}² = {max}
          <small>
            {outer && cap < max
              ? `As the outermost shell it can hold only ${cap}`
              : outer ? `As the outermost shell the limit is ${cap}` : `The ${SH[n - 1]}-shell can hold ${cap}`}
          </small>
        </div>

        <div className="p87-row">
          <button className="p87-btn" disabled={k >= cap} onClick={() => setK(k + 1)}>+ Add electron</button>
          <button className="p87-btn alt" disabled={k >= cap} onClick={() => setK(cap)}>Fill the shell</button>
          <button className="p87-btn alt" disabled={k === 0} onClick={() => setK(0)}>Empty</button>
        </div>

        {k >= cap ? (
          <div className="p87-bad"><b>Shell full.</b> The {SH[n - 1]}-shell holds {k} electrons. No more can enter, so the next electron goes to the next shell.</div>
        ) : (
          <div className="p87-meet"><b>{SH[n - 1]}-shell:</b> {k} of {cap} electrons. Keep adding until it is full.</div>
        )}
      </div>
    </>
  );
}

/* ---------- slide 2: place electrons yourself ---------- */
function Place() {
  const [z, setZ] = useState(0);
  const [note, setNote] = useState(null);
  const [last, setLast] = useState(-1);
  const [shake, setShake] = useState(null);
  const c = dist18(z);
  const nxt = nextShell(c);

  useEffect(() => {
    if (!shake) return;
    const t = setTimeout(() => setShake(null), 900);
    return () => clearTimeout(t);
  }, [shake]);

  const add = (s) => {
    const to = z + 1;
    setZ(to);
    setLast(s);
    const e = EL[to - 1];
    const d = dist18(to);
    const dd = d.filter((v) => v > 0).join(", ");
    let text = `${e[0]} (${e[1]}) has ${to} electron${to > 1 ? "s" : ""}: distribution ${dd}.`;
    if (to === 2) text += " The K-shell is now full.";
    if (to === 10) text += " The L-shell is now full.";
    if (to === 18) text += " The outermost M-shell has 8, the maximum for an outermost shell.";
    setNote({ ok: true, text });
  };

  const place = (s) => {
    if (nxt === -1) { setNote({ ok: true, text: "All 18 electrons are placed. Reset to build again." }); return; }
    if (s === nxt) { add(s); return; }
    const full = c[s] >= CAP[s];
    setShake({ s, k: Date.now() });
    setNote({
      ok: false,
      text: full
        ? `The ${SH[s]}-shell is already full (${CAP[s]}). Choose a shell with room.`
        : `Fill the ${SH[nxt]}-shell first. Electrons go to the shell nearest the nucleus that still has room.`,
    });
  };

  const undo = () => {
    if (z === 0) return;
    setZ(z - 1); setLast(-1); setNote(null);
  };

  return (
    <>
      <div className="p87-def">
        Electrons are filled in shells step by step, starting from the one closest to the nucleus: K, then L, then M.
        Tap the shell where the next electron should go. Each electron you add also adds one proton to the nucleus,
        so the atom stays neutral.
      </div>

      <div className="p87-lab">
        <Atom counts={c} nuc={z ? [`${z}p`, `${EL[z - 1][2]}n`] : null} shake={shake} lastShell={last} lastKey={z} />

        <div className="p87-row" role="group" aria-label="Place the next electron">
          {[0, 1, 2].map((s) => (
            <button key={s} className={`p87-chip ${c[s] >= CAP[s] ? "full" : ""}`} onClick={() => place(s)}>
              {SH[s]}-shell · {c[s]}/{CAP[s]}
            </button>
          ))}
        </div>

        <div className="p87-row">
          <button className="p87-btn alt" disabled={z === 0} onClick={undo}>Remove electron</button>
          <button className="p87-btn alt" disabled={nxt === -1} onClick={() => add(nxt)}>Show me</button>
          <button className="p87-btn alt" disabled={z === 0} onClick={() => { setZ(0); setNote(null); setLast(-1); }}>Reset</button>
        </div>

        {note ? (
          note.ok ? <div className="p87-meet"><b>{z}.</b> {note.text}</div> : <div className="p87-bad"><b>Not there.</b> {note.text}</div>
        ) : (
          <div className="p87-meet"><b>Start:</b> The atom is empty. Where does the first electron go?</div>
        )}
        {nxt === -1 && <div className="p87-box"><b>Argon built.</b> Distribution 2, 8, 8.</div>}
      </div>
    </>
  );
}

/* ---------- slide 3: building up atoms (Fig. 8.11) ---------- */
function Build() {
  const [z, setZ] = useState(1);
  const [spin, setSpin] = useState(true);
  const e = EL[z - 1];
  const c = dist18(z);
  const dd = c.filter((v) => v > 0).join(", ");

  return (
    <>
      <div className="p87-def">
        We can draw 2-D atomic structures by adding one electron to the appropriate energy level each time the atomic number
        goes up by 1. The distribution of electrons among the various shells is the <b>electronic configuration</b> of the atom.
      </div>

      <div className="p87-lab">
        <div className="p87-gal" role="group" aria-label="First eighteen elements">
          {EL.map((el, i) => (
            <button key={el[1]} className={`p87-mini ${z === i + 1 ? "on" : ""}`} aria-pressed={z === i + 1} aria-label={el[0]} onClick={() => setZ(i + 1)}>
              <MiniAtom z={i + 1} />
              {el[1]}
            </button>
          ))}
        </div>

        <Atom counts={c} nuc={[`${z}p`, `${e[2]}n`]} spin={spin} />

        <div className="p87-row">
          <button className="p87-btn alt" disabled={z === 1} onClick={() => setZ(z - 1)}> Previous</button>
          <b>{e[0]} ({e[1]})</b>
          <button className="p87-btn alt" disabled={z === 18} onClick={() => setZ(z + 1)}>Next </button>
          <button className={`p87-chip ${spin ? "on" : ""}`} aria-pressed={spin} onClick={() => setSpin(!spin)}>Spin electrons</button>
        </div>

        <div className="p87-stats">
          <div className="p87-stat"><b>{z}</b>Atomic number</div>
          <div className="p87-stat"><b>{z}</b>Protons</div>
          <div className="p87-stat"><b>{e[2]}</b>Neutrons</div>
          <div className="p87-stat"><b>{z}</b>Electrons</div>
        </div>

        <div className="p87-box">
          <b>Electron distribution: {dd}</b>
          {z === 1 && "The only electron of hydrogen has to be in the K-shell."}
          {z === 2 && "Helium has two protons, so two electrons. Both sit in the K-shell, which can hold only 2, so the shell is full."}
          {z > 2 && z < 10 && `The K-shell is full with 2, so the remaining ${z - 2} go into the L-shell.`}
          {z === 10 && "Both K (2) and L (8) are full."}
          {z > 10 && z < 18 && `K (2) and L (8) are full, so the remaining ${z - 10} go into the M-shell.`}
          {z === 18 && "K (2), L (8) and M (8) are all complete."}
          {outerFull(c) && " The outermost shell is complete."}
        </div>
      </div>
    </>
  );
}

/* ---------- slide 4: Table 8.4 ---------- */
const HID = ["p", "n", "e", "K", "L", "M"];

function Table84() {
  const [cover, setCover] = useState(false);
  const [shown, setShown] = useState({});
  const [sel, setSel] = useState(1);

  const reveal = (key) => setShown((s) => ({ ...s, [key]: true }));
  const toggle = () => { setCover((v) => !v); setShown({}); };
  const e = EL[sel - 1];

  const cell = (z, col, text) => {
    const key = `${z}-${col}`;
    if (cover && !shown[key]) {
      return <td key={col} className="cover" tabIndex={0} aria-label="Hidden, tap to reveal" onClick={() => reveal(key)} onKeyDown={(ev) => ev.key === "Enter" && reveal(key)}>?</td>;
    }
    return <td key={col}>{text}</td>;
  };

  return (
    <>
      <div className="p87-def">
        <b>Table 8.4</b> lists the composition of the atoms of the first eighteen elements: symbol, atomic number, number of
        protons, neutrons and electrons, and the distribution of electrons in the shells.
      </div>

      <div className="p87-lab">
        <div className="p87-row">
          <button className={`p87-chip ${cover ? "on" : ""}`} aria-pressed={cover} onClick={toggle}>Cover the answers</button>
          <button className="p87-btn alt" disabled={!cover} onClick={() => { const all = {}; EL.forEach((_, i) => HID.forEach((h) => (all[`${i + 1}-${h}`] = true))); setShown(all); }}>Reveal all</button>
        </div>

        <div className="p87-split">
          <div className="p87-wrap">
            <table>
              <thead>
                <tr>
                  <th rowSpan="2">Name</th><th rowSpan="2">Symbol</th><th rowSpan="2">Atomic number</th>
                  <th rowSpan="2">Protons</th><th rowSpan="2">Neutrons</th><th rowSpan="2">Electrons</th>
                  <th colSpan="3">Distribution</th>
                </tr>
                <tr><th>K</th><th>L</th><th>M</th></tr>
              </thead>
              <tbody>
                {EL.map((el, i) => {
                  const z = i + 1;
                  const d = dist18(z);
                  return (
                    <tr key={el[1]} className={sel === z ? "on" : ""} tabIndex={0} onClick={() => setSel(z)} onKeyDown={(ev) => ev.key === "Enter" && setSel(z)}>
                      <td>{el[0]}</td><td>{el[1]}</td><td>{z}</td>
                      {cell(z, "p", z)}
                      {cell(z, "n", el[2])}
                      {cell(z, "e", z)}
                      {cell(z, "K", d[0] || "-")}
                      {cell(z, "L", d[1] || "-")}
                      {cell(z, "M", d[2] || "-")}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p87-box">
            <b>{e[0]} ({e[1]})</b>
            <MiniAtom z={sel} />
            <p>Distribution: {dist18(sel).filter((v) => v > 0).join(", ")}</p>
          </div>
        </div>

        <div className="p87-meet"><b>Spot the pattern:</b> in every row, protons = electrons = atomic number. Tap a row to see its atom.</div>
      </div>
    </>
  );
}

/* ---------- page shell ---------- */
const SLIDES = [
  { title: "Rules for filling the shells", el: <Rules /> },
  { title: "Place the electrons yourself", el: <Place /> },
  { title: "Building up atoms", el: <Build /> },
  { title: "Table 8.4: the first eighteen elements", el: <Table84 /> },
];

export default function Atoms87() {
  const [i, setI] = useState(0);
  return (
    <div className="p87-page">
      <span className="p87-tag">8.7</span>
      <h1>How Are Electrons Distributed in Different Energy Levels?</h1>

      <div className="p87-bars" role="tablist" aria-label="Slides">
        {SLIDES.map((s, k) => (
          <button key={s.title} role="tab" aria-selected={i === k} aria-label={s.title} className={i === k ? "on" : ""} onClick={() => setI(k)} />
        ))}
      </div>

      <h2 style={{ marginTop: 12 }}>{SLIDES[i].title}</h2>
      <div key={i}>{SLIDES[i].el}</div>

      <div className="p87-foot">
        <button className="p87-btn" disabled={i === 0} onClick={() => setI(i - 1)}> Back</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="p87-btn" disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next </button>
      </div>
    </div>
  );
}