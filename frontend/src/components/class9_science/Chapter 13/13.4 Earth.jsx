import { useState } from "react";
import "./13.4 Earth.css";

/* ---------- small helpers ---------- */
const Meter = ({ label, v, color }) => (
  <div className="p13-meter">
    <span>{label}</span>
    <div><i style={{ width: `${Math.max(0, Math.min(100, v))}%`, background: color }} /></div>
    <span>{Math.round(Math.max(0, Math.min(100, v)))}%</span>
  </div>
);

/* ---------- Slide 1: CO2 -> ocean acidification ---------- */
function Slide1() {
  const [n, setN] = useState(10);
  const steps = [
    [10, "Burning fossil fuels releases more CO₂ into the air"],
    [35, "Ocean absorbs extra CO₂, so sea water becomes more acidic"],
    [60, "Acidic water threatens plankton and coral reefs"],
    [85, "Food chains weaken and biodiversity is lost"],
  ];
  const plankton = 1 - Math.max(0, (n - 35) / 65);
  return (
    <div className="p13-lab">
      <h2>Fossil fuels, CO₂ and the ocean</h2>
      <p className="p13-hint">Drag to burn more fossil fuels.</p>
      <input className="p13-range" type="range" min="0" max="100" value={n} onChange={(e) => setN(+e.target.value)} />
      <div className="p13-tank">
        <svg viewBox="0 0 600 260">
          <rect width="600" height="110" fill="#1e3a54" />
          {Array.from({ length: Math.round(n / 6) + 1 }).map((_, i) => (
            <circle key={i} cx={40 + ((i * 97) % 520)} cy={25 + ((i * 41) % 70)} r="9" fill="#94a3b8" opacity=".85" />
          ))}
          <text x="14" y="18">Atmosphere: CO₂</text>
          <rect y="110" width="600" height="150" fill={`hsl(${190 - n * 0.6} 55% ${30 - n * 0.05}%)`} />
          <text x="14" y="132">Ocean: {n > 35 ? "more acidic" : "balanced"}</text>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <circle key={i} className="p13-fade" cx={60 + i * 68} cy={180 + (i % 3) * 25} r="9" fill="#34d399" opacity={Math.max(0.1, plankton)} />
          ))}
          <path className="p13-flow" d="M300 100 L300 150" stroke="#fbbf24" strokeWidth="3" fill="none" />
          <text x="150" y="250">Plankton</text>
        </svg>
      </div>
      <div className="p13-chain">
        {steps.filter(([t]) => n >= t).map(([t, s]) => <p key={t}>{s}</p>)}
      </div>
      <div className="p13-note"><b>Also remember</b>Warmer ocean water absorbs less CO₂, so the ocean's carbon-sink ability falls.</div>
    </div>
  );
}

/* ---------- Slide 2: carbon sinks saturate ---------- */
function Slide2() {
  const [fuel, setFuel] = useState(0);
  const [cuts, setCuts] = useState(0);
  const air = 10 + fuel * 12 + cuts * 14;
  const forest = 100 - cuts * 20;
  const ocean = 100 - fuel * 10 - cuts * 4;
  return (
    <div className="p13-lab">
      <h2>Carbon sinks reach saturation</h2>
      <p className="p13-hint">Press the buttons and watch the sinks fill up.</p>
      <div className="p13-btns">
        <button className="p13-btn" disabled={fuel >= 5} onClick={() => setFuel(fuel + 1)}>Burn fossil fuels</button>
        <button className="p13-btn" disabled={cuts >= 5} onClick={() => setCuts(cuts + 1)}>Cut forest</button>
        <button className="p13-chip" onClick={() => { setFuel(0); setCuts(0); }}>Reset</button>
      </div>
      <div className="p13-meters">
        <Meter label="CO₂ in air" v={air} color="#ef4444" />
        <Meter label="Forest sink" v={forest} color="#10b981" />
        <Meter label="Ocean sink" v={ocean} color="#2563eb" />
      </div>
      <div className="p13-result">
        {air >= 80 ? "Sinks can't absorb it all: the carbon cycle is disrupted and greenhouse gases keep rising."
          : air > 40 ? "Sinks are weakening, so more CO₂ stays in the atmosphere."
          : "Forests and oceans are still absorbing most of the extra CO₂."}
      </div>
      <div className="p13-note"><b>India's case</b>A large share of India's electricity still comes from fossil fuels, so its emissions add to the rapid growth of CO₂.</div>
    </div>
  );
}

/* ---------- Slide 3: eutrophication ---------- */
const FISH_COLORS = ["#fb923c", "#facc15", "#f472b6", "#38bdf8"];
const Fish = ({ x, y, dead, color, delay }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={dead ? "p13-fish-dead" : "p13-fish"} style={{ "--rise": `${-(y - 135)}px`, animationDelay: dead ? "0s" : `${delay}s` }}>
      <ellipse rx="18" ry="9" fill={dead ? "#94a3b8" : color} />
      <path d="M16 0 L30 -9 L30 9 Z" fill={dead ? "#94a3b8" : color} />
      {dead
        ? <path d="M-13 -5 l6 6 M-7 -5 l-6 6" stroke="#0f172a" strokeWidth="1.5" />
        : <><circle cx="-9" cy="-2" r="2.4" fill="#fff" /><circle cx="-9" cy="-2" r="1" fill="#0f172a" /></>}
    </g>
  </g>
);

function Slide3() {
  const [lvl, setLvl] = useState(0);
  const names = ["No fertiliser", "Little", "Medium", "Too much"];
  const fish = [4, 3, 1, 0][lvl];
  const algae = lvl / 3;
  return (
    <div className="p13-lab">
      <h2>Fertiliser run-off and eutrophication</h2>
      <div className="p13-btns">
        {names.map((n, i) => (
          <button key={n} className={`p13-chip ${lvl === i ? "on" : ""}`} onClick={() => setLvl(i)}>{n}</button>
        ))}
      </div>
      <div className="p13-tank">
        <svg viewBox="0 0 600 240">
          <rect width="600" height="80" fill="#3f6212" />
          <text x="14" y="22">Field + nitrogen/phosphorus fertiliser</text>
          {lvl > 0 && <path className="p13-flow" d="M300 60 Q300 100 340 110" stroke="#fbbf24" strokeWidth="3" fill="none" />}
          <rect y="90" width="600" height="150" fill="#1d4ed8" />
          <rect className="p13-fade" y="90" width="600" height="150" fill="#65a30d" opacity={algae * 0.5} />
          <text x="14" y="112">Pond {lvl === 3 ? "(algal bloom, sunlight blocked)" : ""}</text>
          {Array.from({ length: Math.round(algae * 14) }).map((_, i) => (
            <circle key={i} className="p13-pulse" style={{ animationDelay: `${i * 0.12}s` }} cx={30 + ((i * 53) % 540)} cy={125 + ((i * 17) % 20)} r="11" fill="#84cc16" opacity=".85" />
          ))}
          {lvl < 3 && [0, 1, 2, 3].map((i) => (
            <circle key={i} className="p13-bubble" style={{ animationDelay: `${i * 0.6}s` }} cx={120 + i * 110} cy="215" r="4" fill="#bae6fd" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <Fish key={i} x={80 + i * 110} y={190 + (i % 2) * 24} dead={i >= fish} color={FISH_COLORS[i]} delay={i * 0.4} />
          ))}
          {fish === 0 && <text x="200" y="225">Fish die: no oxygen</text>}
        </svg>
      </div>
      <div className="p13-meters">
        <Meter label="Algae" v={algae * 100} color="#65a30d" />
        <Meter label="Dissolved oxygen" v={100 - lvl * 30} color="#38bdf8" />
      </div>
      <div className="p13-result">
        {lvl === 0 ? "A healthy pond with enough oxygen for fish."
          : lvl < 3 ? "Extra nutrients make algae grow faster and oxygen begins to fall."
          : "Algae deplete oxygen and kill fish. This is eutrophication, and nearby land and water living things suffer."}
      </div>
    </div>
  );
}

/* ---------- Slide 4: spheres table ---------- */
const SPHERES = [
  ["Atmosphere", "More CO₂ and greenhouse gases; ground-level ozone from vehicle emissions", "Global warming, climate change"],
  ["Hydrosphere", "Ocean acidification; fertiliser run-off causes algal bloom", "Plankton lost, fish die, eutrophication"],
  ["Biosphere", "Deforestation, reduced photosynthesis, habitat destruction", "Biodiversity loss"],
  ["Geosphere", "Trees' roots no longer hold soil; surface albedo changes", "Soil erosion, decline in soil health"],
];
function Slide4() {
  const [sel, setSel] = useState(null);
  return (
    <div className="p13-lab">
      <h2>Humans affect all of Earth's spheres</h2>
      <p className="p13-hint">Tap a row to see what happens.</p>
      <table className="p13-table">
        <thead><tr><th>Sphere</th><th>Cause</th></tr></thead>
        <tbody>
          {SPHERES.map((r, i) => (
            <tr key={r[0]} className={sel === i ? "on" : ""} onClick={() => setSel(i)}>
              <td>{r[0]}</td><td>{r[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="p13-note">
        {sel === null ? <b>Choose a sphere</b> : <><b>Result</b>{SPHERES[sel][2]}</>}
        All spheres are connected, so damage to one passes to the others.
      </div>
    </div>
  );
}

/* ---------- Slide 5: What if photosynthesis stopped ---------- */
const WHATIF = [
  "Producers stop making food (glucose)",
  "Oxygen is no longer released into air",
  "CO₂ is not absorbed and keeps rising",
  "Herbivores starve, then carnivores",
  "Food chains collapse and Earth warms further",
];
const LEAF = ["#22c55e", "#84cc16", "#ca8a04", "#a16207", "#78350f", "#57534e"];
function Slide5() {
  const [k, setK] = useState(0);
  const run = k < 1;
  const droop = k >= 4 ? 40 : k >= 3 ? 22 : 0;
  const leafFill = { fill: LEAF[Math.min(k, 5)], transition: "fill 1s" };
  const leafG = (dir) => ({ transform: `rotate(${dir * droop}deg)`, transformOrigin: "300px 112px", transition: "transform 1.2s ease" });
  return (
    <div className="p13-lab">
      <h2>What if photosynthesis stopped?</h2>
      <div className="p13-tank">
        <svg viewBox="0 0 600 200">
          <rect y="170" width="600" height="30" fill={k >= 4 ? "#44403c" : "#3f6212"} className="p13-fade" />
          {/* sun */}
          {run && (
            <g className="p13-spin" style={{ transformOrigin: "70px 60px" }}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <line key={i} x1="70" y1="22" x2="70" y2="12" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 45} 70 60)`} />
              ))}
            </g>
          )}
          <circle cx="70" cy="60" r="26" style={{ fill: run ? "#fbbf24" : "#64748b", transition: "fill 1s" }} />
          <text x="40" y="115">Sunlight</text>
          {run && <path className="p13-flow" d="M100 66 L268 96" stroke="#fbbf24" strokeWidth="3" fill="none" />}
          {/* plant */}
          <path d="M300 170 L300 70" stroke="#4d7c0f" strokeWidth="6" />
          <g style={leafG(-1)}><ellipse cx="266" cy="112" rx="34" ry="13" style={leafFill} /></g>
          <g style={leafG(1)}><ellipse cx="334" cy="112" rx="34" ry="13" style={leafFill} /></g>
          <ellipse cx="300" cy="72" rx="14" ry="26" style={leafFill} />
          {/* gases while photosynthesis runs */}
          {run && [0, 1, 2].map((i) => (
            <g key={"o" + i} className="p13-o2" style={{ animationDelay: `${i * 0.8}s` }}>
              <circle cx="268" cy="100" r="10" fill="#38bdf8" />
              <text x="262" y="103" style={{ fontSize: 9 }}>O₂</text>
            </g>
          ))}
          {run && [0, 1, 2].map((i) => (
            <g key={"c" + i} className="p13-co2" style={{ animationDelay: `${i * 0.8}s` }}>
              <circle cx="345" cy="108" r="11" fill="#94a3b8" />
              <text x="337" y="111" style={{ fontSize: 9 }}>CO₂</text>
            </g>
          ))}
          {/* CO2 piling up after it stops */}
          {k >= 3 && Array.from({ length: Math.min(12, (k - 2) * 4) }).map((_, i) => (
            <circle key={i} className="p13-pulse" style={{ animationDelay: `${i * 0.15}s` }} cx={400 + (i % 4) * 38} cy={50 + Math.floor(i / 4) * 30} r="11" fill="#94a3b8" />
          ))}
          {k >= 3 && <text x="420" y="28">CO₂ builds up</text>}
          <text x="420" y="192">{run ? "Photosynthesis running" : "Photosynthesis stopped"}</text>
        </svg>
      </div>
      <div className="p13-chain">
        {WHATIF.slice(0, k).map((s) => <p key={s}>{s}</p>)}
      </div>
      <div className="p13-btns">
        <button className="p13-btn" disabled={k >= WHATIF.length} onClick={() => setK(k + 1)}>
          {k === 0 ? "Stop photosynthesis" : "Next effect"}
        </button>
        <button className="p13-chip" onClick={() => setK(0)}>Reset</button>
      </div>
    </div>
  );
}

/* ---------- Slide 6: Mission LIFE ---------- */
const ACTIONS = [
  ["Save energy", 20, "Use less electricity and fuel"],
  ["Use solar / renewables", 25, "Replace fossil fuels with clean energy"],
  ["Plant trees", 20, "Trees absorb CO₂ and hold soil"],
  ["Recycle & reuse", 15, "Less waste and less resource use"],
  ["Save water", 20, "Protect water and energy together"],
];
function Slide6() {
  const [on, setOn] = useState([]);
  const toggle = (i) => setOn(on.includes(i) ? on.filter((x) => x !== i) : [...on, i]);
  const bal = on.reduce((s, i) => s + ACTIONS[i][1], 0);
  const [saveE, solar, trees, recycle, water] = [0, 1, 2, 3, 4].map((i) => on.includes(i));
  const smoke = solar ? 0 : saveE ? 1 : 3;
  const sky = `hsl(${30 + bal * 1.75} ${25 + bal * 0.4}% ${32 + bal * 0.25}%)`;
  return (
    <div className="p13-lab">
      <h2>Mission LIFE: Lifestyle for Environment</h2>
      <p className="p13-hint">Pick mindful habits and watch the town heal.</p>
      <div className="p13-btns">
        {ACTIONS.map((a, i) => (
          <button key={a[0]} className={`p13-chip ${on.includes(i) ? "on" : ""}`} onClick={() => toggle(i)}>{a[0]}</button>
        ))}
      </div>
      <div className="p13-tank">
        <svg viewBox="0 0 600 240">
          {/* sky, smog, sun */}
          <rect width="600" height="190" style={{ fill: sky, transition: "fill .8s" }} />
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} className="p13-pulse" style={{ animationDelay: `${i * 0.3}s` }} cx={90 + i * 140} cy={45 + (i % 2) * 20} rx="55" ry="18" fill="#57534e" opacity={(1 - bal / 100) * 0.8} />
          ))}
          <g className="p13-fade" opacity={bal >= 50 ? 1 : 0}>
            <circle cx="545" cy="48" r="22" fill="#fbbf24" />
          </g>
          <text x="14" y="22">{bal >= 80 ? "Balanced Earth" : bal > 0 ? "Getting better" : "Polluted and stressed"}</text>
          {/* ground */}
          <rect y="190" width="600" height="50" style={{ fill: trees ? "#3f7d20" : "#5b4a2e", transition: "fill .8s" }} />

          {/* house */}
          <rect x="60" y="100" width="12" height="24" fill="#78716c" />
          {Array.from({ length: smoke }).map((_, i) => (
            <circle key={i} className="p13-puff" style={{ animationDelay: `${i * 0.5}s` }} cx="66" cy="98" r="6" fill="#78716c" />
          ))}
          <rect x="40" y="140" width="110" height="50" fill="#e2e8f0" />
          <polygon points="30,140 95,100 160,140" fill="#b45309" />
          {solar && (
            <g className="p13-fade">
              <g transform="rotate(31.6 127 124)">
                <rect x="105" y="118" width="22" height="12" fill="#2563eb" stroke="#cbd5e1" />
                <rect x="129" y="118" width="22" height="12" fill="#2563eb" stroke="#cbd5e1" />
              </g>
            </g>
          )}
          <rect x="80" y="158" width="20" height="32" fill="#78350f" />
          <rect x="46" y="152" width="22" height="18" fill={saveE ? "#fef3c7" : "#fde047"} />
          {/* leaking tap */}
          {!water && [0, 1, 2].map((i) => (
            <circle key={i} className="p13-drip" style={{ animationDelay: `${i * 0.4}s` }} cx="156" cy="170" r="3.5" fill="#38bdf8" />
          ))}
          <rect x="150" y="164" width="8" height="4" fill="#94a3b8" />

          {/* recycling */}
          {recycle ? (
            <g className="p13-treegrow">
              <rect x="190" y="166" width="24" height="24" rx="3" fill="#16a34a" />
              <g className="p13-spin" style={{ transformOrigin: "202px 152px" }}>
                <circle cx="202" cy="152" r="8" fill="none" stroke="#4ade80" strokeWidth="3" strokeDasharray="12 6" />
              </g>
            </g>
          ) : (
            [0, 1, 2, 3].map((i) => <circle key={i} cx={190 + i * 8} cy={186 - (i % 2) * 5} r="4" fill="#9ca3af" />)
          )}

          {/* wind turbine */}
          {solar && (
            <g className="p13-treegrow">
              <path d="M262 190 L262 112" stroke="#e2e8f0" strokeWidth="4" />
              <g className="p13-spin" style={{ transformOrigin: "262px 108px", animationDuration: "3s" }}>
                {[0, 120, 240].map((a) => (
                  <line key={a} x1="262" y1="108" x2="262" y2="68" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" transform={`rotate(${a} 262 108)`} />
                ))}
              </g>
              <circle cx="262" cy="108" r="5" fill="#cbd5e1" />
            </g>
          )}

          {/* pond */}
          <ellipse cx="345" cy="215" rx={water ? 60 : 26} ry="12" fill={water ? "#38bdf8" : "#a16207"} />
          {water && <ellipse className="p13-pulse" cx="345" cy="215" rx="30" ry="5" fill="none" stroke="#e0f2fe" strokeWidth="2" />}

          {/* forest or stumps */}
          {[0, 1, 2, 3, 4].map((i) => {
            const x = 435 + i * 30;
            return trees ? (
              <g key={i} className="p13-treegrow" style={{ animationDelay: `${i * 0.12}s` }}>
                <rect x={x - 3} y="162" width="6" height="28" fill="#92400e" />
                <circle cx={x} cy="150" r="19" fill="#16a34a" />
              </g>
            ) : (
              i % 2 === 0 && <rect key={i} x={x - 5} y="180" width="10" height="10" fill="#78350f" />
            );
          })}
        </svg>
      </div>
      <div className="p13-meters"><Meter label="Earth's balance" v={bal} color={bal >= 80 ? "#10b981" : "#f59e0b"} /></div>
      <div className="p13-result">
        {on.length ? on.map((i) => ACTIONS[i][2]).join(" • ") : "Sustainable habits save energy, resources and the environment."}
      </div>
      <div className="p13-note"><b>Launched by India (UN Climate Change Conference)</b>Individual and community actions together help build a sustainable future.</div>
    </div>
  );
}

/* ---------- Slide 7: ground-level ozone ---------- */
function Slide7() {
  const [sun, setSun] = useState(false);
  const [cars, setCars] = useState(false);
  const smog = sun && cars;
  return (
    <div className="p13-lab">
      <h2>Vehicle emissions and ground-level ozone</h2>
      <div className="p13-btns">
        <button className={`p13-chip ${cars ? "on" : ""}`} onClick={() => setCars(!cars)}>Vehicle emissions</button>
        <button className={`p13-chip ${sun ? "on" : ""}`} onClick={() => setSun(!sun)}>Sunlight</button>
      </div>
      <div className="p13-tank">
        <svg viewBox="0 0 600 220">
          <rect width="600" height="50" fill="#1e3a54" />
          <text x="14" y="30">Stratosphere: ozone layer blocks UV (protective)</text>
          <rect className="p13-fade" y="50" width="600" height="110" fill="#a16207" opacity={smog ? 0.55 : 0} />
          {sun && (
            <>
              <g className="p13-spin" style={{ transformOrigin: "540px 95px" }}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <line key={i} x1="540" y1="57" x2="540" y2="47" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 45} 540 95)`} />
                ))}
              </g>
              <circle cx="540" cy="95" r="26" fill="#fbbf24" />
              <path className="p13-flow" d="M520 115 L430 150" stroke="#fbbf24" strokeWidth="3" fill="none" />
            </>
          )}
          <rect y="160" width="600" height="60" fill="#334155" />
          <path d="M0 190 H600" stroke="#cbd5e1" strokeWidth="3" strokeDasharray="22 14" />
          <text x="14" y="212">Ground: where we breathe</text>
          {cars && (
            <g className="p13-drive">
              <g transform="translate(0 154)">
                {[0, 1, 2].map((i) => (
                  <circle key={i} className="p13-puff" style={{ animationDelay: `${i * 0.45}s` }} cx="-38" cy="-8" r="5" fill="#94a3b8" />
                ))}
                <rect x="-34" y="-18" width="68" height="16" rx="4" fill="#ef4444" />
                <path d="M-18 -18 L-10 -32 L12 -32 L22 -18 Z" fill="#ef4444" />
                <path d="M-12 -19 L-7 -29 L0 -29 L0 -19 Z M4 -19 L4 -29 L11 -29 L17 -19 Z" fill="#bae6fd" />
                <circle cx="-20" cy="-2" r="7" fill="#0f172a" />
                <circle cx="20" cy="-2" r="7" fill="#0f172a" />
              </g>
            </g>
          )}
          {cars && <text x="14" y="75">NOₓ + hydrocarbons</text>}
          {smog && [0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} className="p13-pulse" style={{ animationDelay: `${i * 0.2}s` }}>
              <circle cx={140 + i * 60} cy={110 + (i % 2) * 22} r="13" fill="#dc2626" />
              <text x={131 + i * 60} y={114 + (i % 2) * 22} style={{ fontSize: 10 }}>O₃</text>
            </g>
          ))}
          {smog && <text x="200" y="85">Ground-level O₃ forms</text>}
        </svg>
      </div>
      <div className="p13-result">
        {smog ? "Sunlight + emissions form ground-level ozone, which is harmful to health. Remember: ozone high up protects us, ozone at ground level harms us."
          : "Turn on both vehicle emissions and sunlight to see what forms."}
      </div>
    </div>
  );
}

/* ---------- Slide 8: global cooperation ---------- */
const DEALS = [
  ["Montreal Protocol", "Started the process of recovery of the ozone layer through global cooperation."],
  ["Kyoto Protocol", "Countries agreed to reduce their CO₂ emissions, but results were limited."],
  ["Paris Agreement", "Countries agreed to cut emissions and limit warming. Progress is still slow."],
];
function Slide8() {
  const [i, setI] = useState(0);
  return (
    <div className="p13-lab">
      <h2>Local and global cooperation</h2>
      <p className="p13-hint">Tap an agreement to learn what it did.</p>
      <div className="p13-btns">
        {DEALS.map((d, j) => (
          <button key={d[0]} className={`p13-chip ${i === j ? "on" : ""}`} onClick={() => setI(j)}>{d[0]}</button>
        ))}
      </div>
      <div className="p13-card"><b>{DEALS[i][0]}</b><br />{DEALS[i][1]}</div>
      <div className="p13-note"><b>Balance of Earth</b>Conserving energy and resources, switching to renewables, planting trees, saving water and farming sustainably all help keep Earth's spheres in balance. India has planted billions of trees and expanded renewable energy.</div>
    </div>
  );
}

/* ---------- Page shell ---------- */
const SLIDES = [
  ["Fossil fuels & ocean", Slide1],
  ["Carbon sinks", Slide2],
  ["Eutrophication", Slide3],
  ["Spheres connected", Slide4],
  ["What if...", Slide5],
  ["Mission LIFE", Slide6],
  ["Ground-level ozone", Slide7],
  ["Global agreements", Slide8],
];

export default function HumanImpact() {
  const [s, setS] = useState(0);
  const Cur = SLIDES[s][1];
  return (
    <div className="p13-page">
      <span className="p13-tag">13.4</span>
      <h1>Human Impact on Earth's Processes</h1>
      <div className="p13-bars">
        {SLIDES.map((x, i) => (
          <button key={x[0]} title={x[0]} className={i === s ? "now" : i < s ? "done" : ""} onClick={() => setS(i)} />
        ))}
      </div>
      <Cur key={s} />
      <div className="p13-footer">
        <button className="p13-btn" disabled={s === 0} onClick={() => setS(s - 1)}>← Back</button>
        <span>{s + 1} / {SLIDES.length}: {SLIDES[s][0]}</span>
        <button className="p13-btn" disabled={s === SLIDES.length - 1} onClick={() => setS(s + 1)}>Next →</button>
      </div>
    </div>
  );
}