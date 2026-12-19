import { useState } from "react";
import "./8.2 Atoms.css";

const Info = ({ title, children }) => (
  <div className="p82-box" aria-live="polite"><b>{title}</b>{children}</div>
);
const Def = ({ t, children }) => <div className="p82-def"><b>{t}:</b> {children}</div>;
const Meet = ({ name, children }) => <div className="p82-meet"><b>Meet a scientist: {name}.</b> {children}</div>;
const E = ({ x = 0, y = 0, r = 5 }) => <circle cx={x} cy={y} r={r} fill="#60a5fa" stroke="#dbeafe" strokeWidth="1.5" />;
const Nucleus = ({ r = 10 }) => (
  <g><circle cx="200" cy="105" r={r} fill="#ef4444" stroke="#fecaca" strokeWidth="2" />
    <text x="200" y="109" style={{ fontSize: 12 }}>+</text></g>
);

/* 1. Cathode ray tube (Fig. 8.1) */
function Cathode() {
  const [on, setOn] = useState(false);
  const [plates, setPlates] = useState(false);
  const d = plates ? "M86 92 H170 Q200 92 230 86 L300 72" : "M86 92 H300";
  return (
    <>
      <p>In 1897, J. J. Thomson passed electricity through gases at very low pressure in a glass tube. Switch it on and see what happens.</p>
     <svg className="p82-scene" viewBox="0 0 400 220" role="img" aria-label="Cathode ray tube">
  <defs>
    <linearGradient id="p82-glass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7dd3fc" stopOpacity=".28" />
      <stop offset="1" stopColor="#7dd3fc" stopOpacity=".06" />
    </linearGradient>
  </defs>

  {/* power supply + wires */}
  <rect x="135" y="4" width="130" height="24" rx="5" fill="#334155" stroke="#94a3b8" />
  <text x="200" y="20" className="p82-sm" style={{ fontSize: 11 }}>High voltage supply</text>
  <path d="M82 68 V16 H135 M265 16 H304 V68" fill="none" stroke="#94a3b8" strokeWidth="2" />

  {/* glass tube */}
  <rect x="60" y="45" width="290" height="95" rx="40" fill="url(#p82-glass)" stroke="#7dd3fc" strokeWidth="3" />

  {/* electrodes */}
  <rect x="78" y="70" width="8" height="44" rx="2" fill="#cbd5e1" />
  <rect x="300" y="70" width="8" height="44" rx="2" fill="#cbd5e1" />
  <text x="82" y="158" className="p82-sm">Cathode (−)</text>
  <text x="304" y="158" className="p82-sm">Anode (+)</text>

  {/* vacuum pump */}
  <rect x="190" y="140" width="20" height="16" fill="#64748b" />
  <text x="200" y="172" className="p82-sm">Vacuum pump</text>

  {/* charged plates: labels sit beside the plates */}
  {plates && (
  <g className="p82-pop">
    <rect x="170" y="58" width="60" height="5" rx="2" fill="#f87171" />
    <text x="240" y="65" className="p82-sm"
      style={{ textAnchor: "start", fill: "#fca5a5" }}>+ plate</text>

    <rect x="170" y="122" width="60" height="5" rx="2" fill="#60a5fa" />
    <text x="240" y="130" className="p82-sm"
      style={{ textAnchor: "start", fill: "#93c5fd" }}>− plate</text>
  </g>
)}

  {/* beam */}
  {on && (
    <>
      <path key={d} className="p82-beam" d={d} fill="none" stroke="#a7f3d0" strokeWidth="4"
        strokeLinecap="round" style={{ filter: "drop-shadow(0 0 4px #6ee7b7)" }} />
      <text x="120" y="82" className="p82-sm" style={{ fill: "#a7f3d0" }}>Cathode rays</text>
    </>
  )}

  <text x="200" y="208">Fig. 8.1: Line diagram of cathode ray tube</text>
</svg>
      <div className="p82-row">
        <button className="p82-btn" onClick={() => setOn(!on)}>{on ? "Switch off" : "Switch on high voltage"}</button>
        <button className="p82-chip" disabled={!on} onClick={() => setPlates(!plates)}>{plates ? "Remove plates" : "Add charged plates"}</button>
      </div>
      <Def t="Cathode rays">streams of tiny negatively charged particles that travel from the cathode (negative electrode) to the anode (positive electrode).</Def>
              <Info title={plates ? "The beam bends towards the positive plate" : on ? "Rays travel from cathode to anode" : "Nothing yet"}>
        {plates ? "Only negative particles are pulled towards a positive plate. So cathode rays carry negative charge."
          : on ? "These particles are much smaller than atoms. They were named electrons, and the same rays appeared whatever gas or cathode material was used."
          : "Press the button to apply high voltage across the cathode and anode."}
        {" "}Charge of an electron = −1.602 × 10⁻¹⁹ C, taken as −1.
      </Info>
      <Meet name="J. J. Thomson">Discovered the electron, the first subatomic particle identified. Nobel Prize in Physics, 1906. He worked at the Cavendish Laboratory, Cambridge, and guided Ernest Rutherford.</Meet>
    </>
  );
}

/* 2. Thomson's model (Fig. 8.2 and 8.3) */
const EL = [[175, 85], [225, 85], [200, 122], [158, 125], [242, 125]];
const PL = (() => {
  const out = [];
  for (let r = 0; r < 7; r++)
    for (let x = 120 + (r % 2) * 10; x <= 280; x += 20) {
      const y = 45 + r * 20;
      const inside = Math.hypot(x - 200, y - 105) < 68;
      const clear = EL.every(([ex, ey]) => Math.hypot(x - ex, y - ey) > 20);
      if (inside && clear) out.push([x, y]);
    }
  return out;
})();
function Thomson() {
  const [n, setN] = useState(0);
  const [melon, setMelon] = useState(false);
  const net = 5 - n;
  return (
    <>
      <p>Atoms are neutral, but electrons are negative. So where is the positive charge? Embed electrons until the atom is balanced.</p>
      <div className="p82-row">
        {["Plum pudding model", "Watermelon picture"].map((t, k) => (
          <button key={t} className={`p82-chip ${melon === !!k ? "on" : ""}`} onClick={() => setMelon(!!k)}>{t}</button>
        ))}
      </div>
     <svg className="p82-scene" viewBox="0 0 400 220" role="img" aria-label="Thomson model">
  <defs>
    <radialGradient id="p82-pud" cx=".4" cy=".35" r=".8">
      <stop offset="0" stopColor="#fecdd3" /><stop offset="1" stopColor="#e11d48" stopOpacity=".85" />
    </radialGradient>
    <radialGradient id="p82-plum" cx=".35" cy=".3" r=".8">
      <stop offset="0" stopColor="#c4b5fd" /><stop offset="1" stopColor="#6d28d9" />
    </radialGradient>
    <radialGradient id="p82-flesh" cx=".4" cy=".35" r=".8">
      <stop offset="0" stopColor="#fda4af" /><stop offset="1" stopColor="#ef4444" />
    </radialGradient>
  </defs>

  {melon ? (
    <g className="p82-pop" key="melon">
      <circle cx="200" cy="105" r="90" fill="#166534" />
      <circle cx="200" cy="105" r="83" fill="#bbf7d0" />
      <circle cx="200" cy="105" r="78" fill="url(#p82-flesh)" />
      {PL.map(([x, y], k) => (
        <text key={k} x={x} y={y + 4} style={{ fill: "#fff", fontSize: 12, opacity: 0.45 }}>+</text>
      ))}
    </g>
  ) : (
    <g className="p82-pop" key="pudding">
      <ellipse cx="200" cy="192" rx="104" ry="8" fill="#e2e8f0" opacity=".85" />
      <ellipse cx="200" cy="190" rx="104" ry="6" fill="#94a3b8" opacity=".5" />
      <circle cx="200" cy="105" r="84" fill="url(#p82-pud)" stroke="#fecdd3" strokeWidth="2.5" />
      {PL.map(([x, y], k) => (
        <text key={k} x={x} y={y + 5} style={{ fill: "#7f1d1d", fontSize: 15, fontWeight: 700 }}>+</text>
      ))}
    </g>
  )}

  {EL.slice(0, n).map(([x, y], k) => (
    <g key={`${melon}${k}`} className="p82-pop">
      {melon ? (
        <g transform={`rotate(${k * 47 - 30} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="4.5" ry="8" fill="#1f2937" />
          <ellipse cx={x - 1.5} cy={y - 2.5} rx="1.2" ry="3" fill="#fff" opacity=".35" />
        </g>
      ) : (
        <>
          <circle cx={x} cy={y} r="10" fill="url(#p82-plum)" stroke="#ddd6fe" strokeWidth="1.5" />
          <text x={x} y={y + 4.5} style={{ fontSize: 14, fill: "#fff", fontWeight: 700 }}>−</text>
        </>
      )}
    </g>
  ))}

  <text x="200" y="213" className={net === 0 ? "p82-glow" : ""}>
    {melon ? "Red pulp = positive matter, seeds = electrons" : `Positive +5   Electrons −${n}   Net ${net === 0 ? "0 (neutral)" : net > 0 ? "+" + net : net}`}
  </text>
</svg>
      <div className="p82-row">
        <button className="p82-btn" disabled={n === 5} onClick={() => setN(n + 1)}>Embed an electron</button>
        <button className="p82-chip" onClick={() => setN(0)}>Reset</button>
      </div>
      <Def t="Thomson's model (1904)">an atom is a sphere of positive charge with electrons embedded in it, like a plum pudding. The positive and negative charges balance, so the atom is neutral.</Def>
      <Info title={net === 0 ? "Balanced: the atom is neutral" : "Keep adding electrons"}>
        Thomson's model was the first genuine attempt to describe how the atom's positive and negative charges stay balanced. It failed later, when the gold foil experiment gave results it could not explain.
      </Info>
    </>
  );
}
// hex-packed gold atoms: [x, y, column]
const ATOMS = [];
for (let c = 0; c < 5; c++)
  for (let i = 0; i < 9; i++)
    ATOMS.push([166 + c * 15.6, 30 + i * 18 + (c % 2) * 9, c]);
const MID = ATOMS.filter(([, y]) => y > 55 && y < 160);   // atoms the beam can actually hit
const pick = (f) => { const a = MID.filter(f); return a[Math.floor(Math.random() * a.length)]; };
const clamp = (v) => Math.max(30, Math.min(185, v));
/* 3. Gold foil experiment (Fig. 8.4) */
function Foil() {
  const [shots, setShots] = useState([]);
  const [t, setT] = useState({ s: 0, d: 0, b: 0 });
  const fire = (c) => {
  const tt = { ...t }, list = [];
  for (let i = 0; i < c; i++) {
    const s = Math.random() < 0.5 ? -1 : 1, r = Math.random();
    let d, k;
    if (r < 0.85) {                                   // straight through
      const y = 55 + Math.random() * 105;
      d = `M30 ${y} L372 ${y}`; k = "s";
    } else if (r < 0.97) {                            // sharp deflection at a nucleus inside the foil
      const [ax, ay] = pick(([, , col]) => col > 0 && col < 4);
      d = `M30 ${ay} L${ax} ${ay} L355 ${clamp(ay + s * 45)}`; k = "d";
    } else {                                          // head-on hit with a front-layer nucleus
      const [ax, ay] = pick(([, , col]) => col === 0);
      d = `M30 ${ay} L${ax - 4} ${ay} L60 ${clamp(ay + s * 35)}`; k = "b";
    }
    tt[k]++; list.push({ id: Math.random(), d, i, k });
  }
  setT(tt); setShots(list);
};
  return (
    <>
      <p>In 1911, Geiger and Marsden, working under Ernest Rutherford, fired a narrow beam of α-particles at a very thin gold foil. Thomson's model predicted that all of them would go straight through.</p>
      <svg className="p82-scene" viewBox="0 0 400 220" role="img" aria-label="Gold foil experiment">
  {/* source slit and faint beam lines, like the book */}
  <rect x="4" y="50" width="10" height="115" rx="3" fill="#64748b" />
  {[60, 78, 96, 114, 132, 150].map((y) => (
    <line key={y} x1="14" x2="160" y1={y} y2={y} stroke="#7dd3fc" strokeOpacity=".3" strokeDasharray="5 5" />
  ))}
  <text x="85" y="186" className="p82-sm">Beam of α-particles</text>

  {/* detector screen */}
  <rect x="378" y="20" width="4" height="170" rx="2" fill="#94a3b8" opacity=".5" />

  {/* gold foil: packed atoms, each with a tiny nucleus */}
  <text x="197" y="14" className="p82-sm">Thin gold foil</text>
  {ATOMS.map(([x, y], k) => (
    <g key={k}>
      <circle cx={x} cy={y} r="9" fill="#fbbf24" stroke="#fde68a" strokeWidth="1.2" />
      <circle cx={x} cy={y} r="1.8" fill="#dc2626" />
    </g>
  ))}

  {shots.map((s) => (
    <circle key={s.id} className="p82-travel" r="4.5" fill="#fde047" stroke="#fff" strokeWidth="1.5"
      style={{ offsetPath: `path("${s.d}")`, animationDelay: `${s.i * 0.18}s` }} />
  ))}
  <text x="200" y="210">Fig. 8.4: Schematic view of the gold foil experiment</text>
</svg>
      <div className="p82-row">
        <button className="p82-btn" onClick={() => fire(1)}>Fire 1 α-particle</button>
        <button className="p82-btn" onClick={() => fire(10)}>Fire 10</button>
        <button className="p82-chip" onClick={() => { setT({ s: 0, d: 0, b: 0 }); setShots([]); }}>Reset</button>
      </div>
      <table><thead><tr><th>Passed straight</th><th>Deflected sharply</th><th>Bounced back</th></tr></thead>
        <tbody><tr><td>{t.s}</td><td>{t.d}</td><td>{t.b}</td></tr></tbody></table>
      <Def t="Scattering">the deflection of α-particles from their straight path. That is why this is also called the α-ray scattering experiment. (An α-particle is a tiny positive particle, the nucleus of a helium atom with 2 protons and 2 neutrons.)</Def>
      <Info title="The surprise">Most particles passed undeflected, some were sharply deflected, and a few bounced straight back. Thomson's model could not explain large-angle deflection or the bounce-back.</Info>
    </>
  );
}

/* 4. Rutherford's model (Fig. 8.5) */
function Rutherford() {
  const [v, setV] = useState("model");
  const [zoom, setZoom] = useState(false);
  return (
    <>
      <p>From the gold foil experiment, Rutherford concluded that the positive charge of an atom is not spread throughout it. It stays concentrated in an extremely small region called the nucleus. Switch between the model and its scale.</p>
      <div className="p82-row">
        {[["model", "Planetary model"], ["scale", "Real scale"]].map(([k, t]) => (
          <button key={k} className={`p82-chip ${v === k ? "on" : ""}`} onClick={() => {setV(k); setZoom(false);}}>{t}</button>
        ))}
      </div>
      <svg className="p82-scene" viewBox="0 0 400 220" role="img" aria-label="Rutherford model">
        {v === "model" ? (
          <g key="m" className="p82-pop">
            {[34, 60, 86].map((r, k) => (
              <g key={r}><circle cx="200" cy="105" r={r} fill="none" stroke="#7dd3fc" strokeDasharray="4 4" />
                <g className="p82-orbit" style={{ "--t": `${4 + k * 2.5}s` }}><E x={200 + r} y={105} r={6} /></g></g>
            ))}
            <Nucleus />
            <text x="200" y="213">Fig. 8.5: Planetary model suggested by Rutherford</text>
          </g>
        ) : (
          <g key="s" className="p82-pop">
  <text x="200" y="12" className="p82-sm">Atom ≈ 10⁻¹⁰ m  =  cricket ground (about 100 m)</text>

  {/* mowed grass bands */}
  {[150, 125, 100, 75, 50].map((rx, k) => (
    <ellipse key={rx} cx="200" cy="100" rx={rx} ry={rx * 0.53}
      fill={k % 2 ? "#15803d" : "#166534"} />
  ))}
  {/* boundary rope and 30-yard circle */}
  <ellipse cx="200" cy="100" rx="150" ry="80" fill="none" stroke="#fff" strokeWidth="2" opacity=".9" />
  <ellipse cx="200" cy="100" rx="90" ry="48" fill="none" stroke="#fff" strokeDasharray="4 4" opacity=".35" />
  {/* pitch with creases */}
  <rect x="192" y="62" width="16" height="76" rx="2" fill="#d6b97b" />
  <line x1="189" x2="211" y1="70" y2="70" stroke="#fff" strokeWidth="1" />
  <line x1="189" x2="211" y1="130" y2="130" stroke="#fff" strokeWidth="1" />
  {/* the nucleus at true scale: barely a dot */}
  <circle cx="200" cy="100" r="1.4" fill="#111827" stroke="#fff" strokeWidth=".7" />

  {zoom && (
    <g className="p82-pop">
      <line x1="201" y1="101" x2="291" y2="125" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="4 3" />
      <circle cx="200" cy="100" r="5" fill="none" stroke="#fde68a" strokeWidth="1.5" />
      <circle cx="318" cy="130" r="34" fill="#0f1f30" stroke="#fde68a" strokeWidth="2.5" />
      <circle cx="318" cy="130" r="13" fill="#111827" stroke="#9ca3af" strokeWidth="1.5" />
      <circle cx="313" cy="125" r="3.5" fill="#fff" opacity=".35" />
      <text x="318" y="178" className="p82-sm" style={{ fill: "#fde68a" }}>Nucleus</text>
    </g>
  )}

  <text x="200" y="206" className="p82-sm">Nucleus ≈ 10⁻¹⁵ m  =  pepper grain (a few mm)</text>
</g>
        )}
      </svg>
      {v === "scale" && (
  <div className="p82-row">
    <button className="p82-btn" onClick={() => setZoom(!zoom)}>
      {zoom ? "Zoom out" : "Zoom in on the centre"}
    </button>
  </div>
)}
      <Def t="Nucleus">the extremely small, dense, positively charged centre of an atom. It holds all the positive charge and most of the mass.</Def>
        <Info title={v === "model" ? "Rutherford's atomic model" : "The atom is mostly empty space"}>
        {v === "model" ? (
          <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
            <li>Most of an atom is empty space, as most α-particles passed through the gold foil without any deflection.</li>
            <li>The nucleus is dense. It contains all the positive charge and most of the mass of the atom.</li>
            <li>The electrons revolve around the nucleus, somewhat like planets orbiting the Sun. Hence, this is called the planetary model of the atom.</li>
          </ul>
        ) : zoom ? (
          "Even magnified, it is only a pepper grain in a whole stadium. Nearly all of the atom's volume is empty space."
        ) : (
          "The nucleus is about one lakh (10⁵) times smaller than the atom. A tiny positive nucleus can turn back a fast α-particle that hits it almost head-on."
        )}
      </Info>
      <Meet name="Ernest Rutherford">Born in New Zealand, he moved to Cambridge to work with J. J. Thomson and is called the Father of Nuclear Physics. Nobel Prize in Chemistry, 1908.</Meet>
    </>
  );
}

/* 5. Limitation: spiral collapse (Fig. 8.6) */
const SPIRAL = (() => {
  let d = "";
  for (let i = 0; i <= 120; i++) {
    const t = i / 120, r = 78 - 70 * t, a = t * 6 * Math.PI;
    d += `${i ? "L" : "M"}${(200 + r * Math.cos(a)).toFixed(1)} ${(105 + r * Math.sin(a)).toFixed(1)} `;
  }
  return d;
})();
function Collapse() {
  const [ph, setPh] = useState(0);
  const run = () => { setPh(1); setTimeout(() => setPh(2), 4000); };
  return (
    <>
      <p>Rutherford's model had a problem. Release the electron and watch what the physics of that time predicts.</p>
      <svg className="p82-scene" viewBox="0 0 400 220" role="img" aria-label="Spiral path of electron">
        <circle cx="200" cy="105" r="78" fill="none" stroke="#7dd3fc55" strokeDasharray="4 4" />
        {ph > 0 && <path key={ph > 0} className="p82-trail" pathLength="1" d={SPIRAL} fill="none" stroke="#fbbf24" strokeWidth="2" />}
        {ph === 0 && <E x={278} y={105} r={6} />}
        {ph === 1 && <circle r="6" fill="#60a5fa" stroke="#dbeafe" strokeWidth="1.5" className="p82-travel"
          style={{ offsetPath: `path("${SPIRAL}")`, animationDuration: "4s", animationTimingFunction: "linear" }} />}
        <g className={ph === 2 ? "p82-shake" : ""}><Nucleus /></g>
        <text x="200" y="203" style={{ fontSize: 12 }}>{ph === 2 ? "The atom collapses!" : "Fig. 8.6: Spiral path followed by a charged particle"}</text>
{ph !== 2 && <text x="200" y="217" style={{ fontSize: 12 }}>on losing energy</text>}
      </svg>
      <div className="p82-row">
        <button className="p82-btn" disabled={ph === 1} onClick={run}>{ph === 0 ? "Release electron" : "Try again"}</button>
      </div>
      <Def t="Acceleration of a charged particle">an electron moving in a circle is constantly changing direction, so it is accelerating. An accelerating charged particle gives out energy.</Def>
      <Info title="Limitation of Rutherford's model">
        Losing energy, the electron would spiral into the nucleus and the atom would collapse. But atoms are stable. The model also could not say how electrons are arranged around the nucleus.
      </Info>
    </>
  );
}

/* 6. Protons (Rutherford's discovery) */
const EL_DATA = { Hydrogen: [1, [1]], Helium: [2, [2]], Sodium: [11, [2, 8, 1]] };
function Proton() {
  const [name, setName] = useState("Hydrogen");
  const [z, rings] = EL_DATA[name];
  return (
    <>
      <p>Rutherford showed the nucleus carries positive charge made of particles called protons. Pick an element and count.</p>
      <div className="p82-row">
        {Object.keys(EL_DATA).map((k) => (
          <button key={k} className={`p82-chip ${k === name ? "on" : ""}`} onClick={() => setName(k)}>{k}</button>
        ))}
      </div>
      <svg className="p82-scene" viewBox="0 0 400 220" role="img" aria-label={`${name} atom`}>
        <g key={name} className="p82-pop">
          {rings.map((n, ri) => {
            const r = 40 + ri * 22;
            return (
              <g key={ri}><circle cx="200" cy="105" r={r} fill="none" stroke="#7dd3fc55" strokeDasharray="4 4" />
                <g className="p82-orbit" style={{ "--t": `${5 + ri * 3}s` }}>
                  {Array.from({ length: n }, (_, k) => {
                    const a = (k / n) * 2 * Math.PI;
                    return <E key={k} x={200 + r * Math.cos(a)} y={105 + r * Math.sin(a)} r={5} />;
                  })}
                </g></g>
            );
          })}
          <circle cx="200" cy="105" r="26" fill="#7f1d1d55" />
          {Array.from({ length: z }, (_, i) => (
            <circle key={i} cx={200 + 6.5 * Math.sqrt(i + 0.5) * Math.cos(i * 2.4)} cy={105 + 6.5 * Math.sqrt(i + 0.5) * Math.sin(i * 2.4)} r="5" fill="#ef4444" stroke="#fecaca" />
          ))}
        </g>
        <text x="200" y="213">{name}: {z} proton{z > 1 ? "s" : ""} (+) and {z} electron{z > 1 ? "s" : ""} (−)</text>
      </svg>
      <Def t="Proton">a positively charged particle in the nucleus. Its charge equals that of an electron but is opposite in sign. Protons are much heavier than electrons.</Def>
      <Info title="Why is the atom neutral?">The number of protons equals the number of electrons. Hydrogen has 1 proton and 1 electron, helium has 2 and 2, and sodium has 11 and 11. The charges cancel, so every atom is electrically neutral.</Info>
    </>
  );
}

/* 7. Bohr's model (Fig. 8.7) */
const R = [26, 50, 74, 94], SH = ["K", "L", "M", "N"];
const LY = [178, 138, 108, 84];   // ladder heights: K lowest energy, N highest
function Bohr() {
  const [s, setS] = useState(0);
  const [mv, setMv] = useState({ d: "", k: 0, from: 0 });
  const [no, setNo] = useState(false);
const go = (n) => { if (n === s) return; setMv({ d: n > s ? "up" : "down", k: mv.k + 1, from: s }); setS(n); };
  return (
    <>
      <p>To explain why atoms are stable, Niels Bohr proposed a new model in 1913. Electrons do not move randomly around the nucleus. They follow fixed paths. Move the electron between shells by giving or taking energy.</p>
      <svg className="p82-scene" viewBox="0 0 400 220" role="img" aria-label="Bohr model">
  <defs>
    <marker id="p82-up" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0 0 L10 5 L0 10 z" fill="#fde047" /></marker>
    <marker id="p82-dn" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0 0 L10 5 L0 10 z" fill="#f472b6" /></marker>
  </defs>

  {/* ---- energy ladder (left) ---- */}
  <text x="54" y="62" className="p82-sm">Energy ↑</text>
  {mv.d ? (
    <g key={mv.k} className="p82-pop">
      <text x="54" y="26" className="p82-sm" style={{ fill: mv.d === "up" ? "#fde047" : "#f472b6" }}>
        {mv.d === "up" ? "Energy absorbed" : "Energy emitted"}
      </text>
      <text x="54" y="44" style={{ fontSize: 15, fontWeight: 700, fill: "#fff" }}>{SH[mv.from]} → {SH[s]}</text>
    </g>
  ) : (
    <text x="54" y="34" className="p82-sm">Move the electron</text>
  )}
  {LY.map((y, k) => (
    <g key={k}>
      <line x1="24" x2="84" y1={y} y2={y} stroke={k === s ? "#fbbf24" : "#7dd3fc88"} strokeWidth={k === s ? 3 : 2} />
      <text x="92" y={y + 4} style={{ textAnchor: "start", fontSize: 11, fill: k === s ? "#fbbf24" : "#7dd3fc" }}>{SH[k]}</text>
    </g>
  ))}
  {mv.d && (
    <line key={`a${mv.k}`} className="p82-pop" x1="34" x2="34"
      y1={LY[mv.from]} y2={LY[s] + (mv.d === "up" ? 6 : -6)}
      stroke={mv.d === "up" ? "#fde047" : "#f472b6"} strokeWidth="2.5"
      markerEnd={`url(#p82-${mv.d === "up" ? "up" : "dn"})`} />
  )}
  <circle cx="58" r="5" fill="#60a5fa" stroke="#dbeafe" strokeWidth="1.5"
    style={{ cy: LY[s] - 7, transition: "cy .5s" }} />

  {/* ---- the atom (shifted right) ---- */}
  <g transform="translate(40 0)">
    {R.map((r, k) => {
      const wasHere = mv.d && k === mv.from;
      return (
        <g key={r}>
          <circle cx="200" cy="105" r={r} fill="none"
            stroke={k === s ? "#fbbf24" : wasHere ? "#f9a8d4" : "#7dd3fc88"}
            strokeWidth={k === s ? 2.5 : 1.5} strokeDasharray="5 4" />
          <text x="200" y={105 - r + 4}
            style={{ fill: "#7dd3fc", fontSize: 11, paintOrder: "stroke", stroke: "#0f1f30", strokeWidth: 3 }}>{SH[k]}</text>
        </g>
      );
    })}
    <Nucleus r={9} />
        {no && (() => {
      const gap = s < 3 ? (R[s] + R[s + 1]) / 2 : (R[s] + R[s - 1]) / 2;
      return (
        <g className="p82-pop">
          <circle cx={200 + gap} cy="105" r="7" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="3 2" />
          <text x={200 + gap} y="109" style={{ fill: "#ef4444", fontSize: 12, fontWeight: 700 }}>✗</text>
        </g>
      );
    })()}
    <g className="p82-orbit" style={{ "--t": "5s" }}>
      <circle className="p82-move" cy="105" r="6" fill="#60a5fa" stroke="#dbeafe" strokeWidth="1.5"
        style={{ cx: `${200 + R[s]}px` }} />
    </g>
  </g>

  <text x="200" y="214">Fig. 8.7: Energy levels in an atom</text>
</svg>
      <div className="p82-row">
        <button className="p82-btn" disabled={s === 3} onClick={() => go(s + 1)}>Absorb energy</button>
        <button className="p82-btn" disabled={s === 0} onClick={() => go(s - 1)}>Emit energy</button>
        {SH.map((k, i) => <button key={k} className={`p82-chip ${i === s ? "on" : ""}`} onClick={() => go(i)}>{k} (n = {i + 1})</button>)}
                <button className="p82-chip" onClick={() => { setNo(true); setTimeout(() => setNo(false), 1800); }}>Try between shells</button>
      </div>
      <Def t="Stationary states (orbits, shells or energy levels)">fixed circular paths around the nucleus in which an electron has constant energy and does not lose it. Shells are labelled K, L, M, N or n = 1, 2, 3, 4. An electron can revolve only in these allowed shells, never in between.</Def>
            <Info title={`Electron in the ${SH[s]} shell (n = ${s + 1})`}>
        {no && <b>Not allowed! An electron cannot stay between shells. </b>}
        {mv.d && (
          <b>
            {mv.d === "up"
              ? `The electron absorbed energy and jumped from ${SH[mv.from]} to ${SH[s]}. `
              : `The electron emitted energy and dropped from ${SH[mv.from]} to ${SH[s]}. `}
          </b>
        )}
        The K shell is closest to the nucleus and has the least energy. Energy increases as you move outward. An electron jumps to another shell by absorbing or releasing a fixed amount of energy, equal to the difference between the energies of the two levels. The farther a shell is from the nucleus, the higher its energy. Each shell holds only a certain number of electrons. The letters K, L, M, N come from Charles Barkla's X-ray work; he started naming at K.
      </Info>
      <Meet name="Niels Bohr">A physics professor at Copenhagen University, Denmark, curious about why atoms stay stable when old models could not explain it. Nobel Prize, 1922.</Meet>
    </>
  );
}

/* 8. Quiz */
const QUIZ = [
  ["Pause and ponder: what did Thomson conclude cathode rays are?", ["Beams of light", "Streams of negatively charged particles", "Streams of whole atoms"], 1, "They bent towards a positive plate and were much smaller than atoms: electrons."],
  ["In Thomson's model, the positive charge is", ["Concentrated in a nucleus", "Carried by the electrons", "Spread through the whole atom"], 2, "Like the red pulp of a watermelon, with electrons as seeds."],
  ["In the gold foil experiment, most α-particles", ["Passed straight through", "Bounced back", "Were absorbed by gold"], 0, "This showed that most of the atom is empty space."],
  ["A few α-particles bounced back because", ["Electrons are heavy", "Gold atoms are solid balls", "The positive charge and mass sit in a tiny nucleus"], 2, "Only a head-on hit with the tiny, dense nucleus could turn them back."],
  ["The atom is about 10⁻¹⁰ m wide. The nucleus is about", ["10⁻¹⁵ m", "10⁻¹² m", "10⁻²⁰ m"], 0, "That is about one lakh times smaller."],
  ["A sodium atom has 11 protons. How many electrons does it have?", ["1", "11", "22"], 1, "Protons equal electrons, so the atom is neutral."],
  ["Why did Rutherford's model fail?", ["The nucleus has no charge", "Electrons would lose energy and spiral into the nucleus", "Protons were not found"], 1, "An orbiting electron accelerates and loses energy, but real atoms are stable."],
  ["An electron moves from the K shell to the L shell when it", ["Absorbs a fixed amount of energy", "Emits energy", "Loses its charge"], 0, "Higher shells have more energy."],
];
function Quiz() {
  const [p, setP] = useState({});
  const score = QUIZ.filter(([, , a], q) => p[q] === a).length;
  return (
    <>
      <p>Choose the correct answer for each question.</p>
      {QUIZ.map(([q, opts, a, why], n) => {
        const done = p[n] !== undefined;
        return (
          <div className="p82-q" key={q}>
            <div className="p82-qt"><span className="p82-num">{n + 1}</span><b>{q}</b></div>
            <div className="p82-opts">
              {opts.map((o, k) => (
                <button key={o} className={`p82-opt ${done && k === a ? "ok" : p[n] === k ? "bad" : ""}`} disabled={done}
                  onClick={() => setP({ ...p, [n]: k })}>{o}</button>
              ))}
            </div>
            {done && <p className="p82-why">{why}</p>}
          </div>
        );
      })}
      <p className="p82-score">Score: {score} / {QUIZ.length}</p>
      <div className="p82-row"><button className="p82-chip" onClick={() => setP({})}>Try again</button></div>
    </>
  );
}

const SLIDES = [
  ["Thomson's cathode ray tube", Cathode],
  ["Thomson's model of an atom", Thomson],
  ["Testing it: the gold foil experiment", Foil],
  ["Rutherford's model of an atom", Rutherford],
  ["Why Rutherford's model fails", Collapse],
  ["Discovery of the proton", Proton],
  ["Bohr's model of the atom", Bohr],
  ["Check yourself", Quiz],
];

export default function Section82() {
  const [s, setS] = useState(0);
  const [title, Slide] = SLIDES[s];
  return (
    <div className="p82-page">
      <header className="p82-hero">
        <h1>8.2 A Short Historical Journey Through Atomic Models</h1>
        <p>{title} </p>
      </header>
      <div className="p82-bars">
        {SLIDES.map(([t], k) => <button key={t} aria-label={t} className={k === s ? "on" : ""} onClick={() => setS(k)} />)}
      </div>
      <section className="p82-lab">
        <Slide key={s} />
      </section>
      <div className="p82-foot">
        <button className="p82-btn" disabled={s === 0} onClick={() => setS(s - 1)}>Back</button>
        <span>{s + 1} / {SLIDES.length}</span>
        <button className="p82-btn" disabled={s === SLIDES.length - 1} onClick={() => setS(s + 1)}>Next</button>
      </div>
    </div>
  );
}