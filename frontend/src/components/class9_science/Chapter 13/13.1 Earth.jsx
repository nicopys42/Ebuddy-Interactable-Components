import { useState } from "react";
import "./13.1 Earth.css";

const G = "#10b981", R = "#ef4444", B = "#60a5fa";

const Chips = ({ items, value, set }) => (
  <div className="p13-btns">
    {items.map((t, i) => (
      <button key={t} className={"p13-chip" + (value === i ? " on" : "")} onClick={() => set(i)}>{t}</button>
    ))}
  </div>
);
const Note = ({ h, children }) => <div className="p13-note"><b>{h}</b>{children}</div>;
const Box = ({ children }) => <div className="p13-result">{children}</div>;
const Tank = ({ children }) => <div className="p13-tank"><svg viewBox="0 0 560 240">{children}</svg></div>;
const Ray = ({ x1, y1, x2, y2, c, w = 4 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (d) => `${x2 - 12 * Math.cos(a + d)},${y2 - 12 * Math.sin(a + d)}`;
  return (
    <g>
      <line className="p13-flow" x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} />
      <polygon points={`${x2},${y2} ${p(0.5)} ${p(-0.5)}`} fill={c} />
    </g>
  );
};

/* 1: Earth's spheres */
const SPHERES = [
  ["Geosphere", "Solid rocks, soil and landforms, like the Deccan plateau and the Thar desert, and Earth's interior."],
  ["Hydrosphere", "Liquid water: oceans, rivers (Ganga, Brahmaputra), lakes and groundwater."],
  ["Cryosphere", "Frozen water: snow and ice, like Himalayan glaciers and polar ice caps."],
  ["Atmosphere", "The air around the Earth."],
  ["Biosphere", "All living things and their habitats: mangroves, forests, farms, plankton, coral reefs."],
];
function Spheres() {
  const [s, set] = useState(null);
  const o = (i) => ({ opacity: s === null || s === i ? 1 : 0.2, onClick: () => set(i), className: "p13-pick" });
  return (
    <>
     <Tank>
  <defs>
    {[["sky", "#3b82c4", "#dbeefa"], ["rock", "#8b7d72", "#4a3f38"], ["land", "#6a9a45", "#2f5522"], ["sea", "#4fa8d8", "#0b3a6e"]].map(([id, a, b]) => (
      <linearGradient key={id} id={"p13" + id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
      </linearGradient>
    ))}
  </defs>

  {/* atmosphere */}
  <g {...o(3)}>
    <rect width="560" height="240" fill="url(#p13sky)" />
    <circle cx="505" cy="38" r="30" fill="#fff7c2" opacity=".4" />
    <circle cx="505" cy="38" r="17" fill="#fde68a" />
    {[[410, 48, 1], [265, 30, 0.6]].map(([x, y, s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".9">
        <ellipse rx="48" ry="13" /><circle cx="-14" cy="-9" r="17" /><circle cx="13" cy="-13" r="22" />
      </g>
    ))}
  </g>

  {/* geosphere */}
  <g {...o(0)}>
    <path d="M0 150L55 105L95 135L230 75L300 130L440 95L560 160V240H0Z" fill="#7f9bb5" />
    <path d="M10 180L85 100L105 90L150 40L178 75L200 88L290 180Z" fill="url(#p13rock)" />
    <path d="M150 40L178 75L200 88L290 180H185L165 110Z" fill="#000" opacity=".22" />
    <path d="M240 180L300 115L340 80L375 120L450 190Z" fill="url(#p13rock)" />
    <path d="M340 80L375 120L450 190H370Z" fill="#000" opacity=".22" />
    <path d="M0 180Q90 155 190 178T370 182L330 240H0Z" fill="url(#p13land)" />
  </g>

  {/* cryosphere */}
  <g {...o(2)}>
    <path d="M150 40L190 80L175 76L170 95L158 79L148 108L138 82L124 92L127 77L110 80Z" fill="#fff" />
    <path d="M150 40L190 80L175 76L170 95L158 79Z" fill="#bfdbfe" />
    <path d="M340 80L362 102L350 99L345 112L336 99L326 108L318 102Z" fill="#f1f5f9" />
  </g>

  {/* hydrosphere */}
  <g {...o(1)}>
    <path d="M350 180Q450 165 560 175V240H290Q320 205 350 180Z" fill="url(#p13sea)" />
    <path d="M148 106C165 135 130 155 185 176S255 215 320 222L305 236C235 230 215 200 165 185S135 140 148 106Z" fill="#4fa8d8" />
    {[[380, 195], [460, 210], [500, 188], [400, 225]].map(([x, y]) => (
      <path key={x} d={`M${x} ${y}q10 -4 20 0t20 0`} stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" fill="none" />
    ))}
  </g>

  {/* biosphere */}
  <g {...o(4)}>
    {[[25, 210, 1.1], [48, 218, 0.9], [72, 205, 1], [100, 222, 1.2], [128, 210, 0.8], [240, 182, 0.7], [262, 186, 0.9]].map(([x, y, s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x="-2" y="0" width="4" height="10" fill="#5b3a1e" />
        <path d="M0 -34L10 -16H5L13 -4H7L15 5H-15L-7 -4H-13L-5 -16H-10Z" fill="#14532d" />
      </g>
    ))}
    <path d="M300 55q6 -6 12 0q6 -6 12 0M330 70q5 -5 10 0q5 -5 10 0" stroke="#1e293b" strokeWidth="1.8" fill="none" />
  </g>
</Tank>
      <Chips items={SPHERES.map((x) => x[0])} value={s} set={set} />
      <Box>{s === null ? "Tap a sphere in the picture or a button. All five interact as one Earth system." : SPHERES[s][1]}</Box>
      <Note h="Keep in mind">The Sun is the main source of energy. Earth's hot interior and chemical reactions in air, water and soil also drive the flow of energy and matter.</Note>
    </>
  );
}

/* 2: chain reactions */
const CHAINS = [
  ["Less snowfall", "Less water in summer", "Less grass grows", "Less food for sheep"],
  ["Warmer Arabian Sea", "More evaporation", "Southwest monsoon changes", "Floods in some places, drought in others"],
  ["Atmosphere warms", "Glaciers and polar ice melt", "Sea level rises", "Coasts flood and habitats are lost"],
  ["Forest is cleared", "Less water soaks into soil", "Faster runoff", "River flow changes and soil erodes"],
  ["More carbon dioxide in air", "Ocean absorbs more of it", "Water becomes more acidic", "Shells and corals are harmed"],
];
function Chain() {
  const [c, setC] = useState(0), [n, setN] = useState(1);
  return (
    <>
      <p className="p13-hint">Think it over: change one thing and follow what happens next.</p>
      <Chips items={["Snowfall", "Arabian Sea", "Melting ice", "Forest", "CO₂"]} value={c} set={(i) => { setC(i); setN(1); }} />
      <div className="p13-chain">
        {CHAINS[c].slice(0, n).map((t, i) => <div key={c + t}>{i > 0 && <span>↓</span>}<p>{t}</p></div>)}
      </div>
      <div className="p13-btns"><button className="p13-btn" onClick={() => setN(n < 4 ? n + 1 : 1)}>{n < 4 ? "What happens next?" : "Start again"}</button></div>
      <Note h="Activity 13.1">A disturbance in one sphere can change the others.</Note>
    </>
  );
}

/* 3: EM spectrum */
const EM = [
  ["Gamma", "#7c3aed", "Highest frequency. Mostly filtered out by the upper atmosphere."],
  ["X-ray", "#4f46e5", "Mostly filtered out by the upper atmosphere."],
  ["UV", "#a855f7", "100–400 nm. Mostly absorbed by ozone. It can damage skin and eyes, so use sunscreen and UV glasses. It is also used to kill germs in water purifiers."],
  ["Visible", "#22c55e", "The light we see. It passes through the atmosphere and supports photosynthesis."],
  ["Infrared", "#ef4444", "Warms the land and water."],
  ["Microwave", "#f97316", "Carries very little of the Sun's energy to us."],
  ["Radio", "#64748b", "Longest wavelength, lowest frequency. Very little of the Sun's energy."],
];
function Spectrum() {
  const [s, set] = useState(3);
  return (
    <>
      <Tank>
  <defs>
    <linearGradient id="p13em" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="560" y2="0">
      {EM.map(([name, c], i) => <stop key={name} offset={(i + 0.5) / 7} stopColor={c} />)}
    </linearGradient>
  </defs>

  {/* selected region */}
  <rect x={s * 80} y="40" width="80" height="182" rx="8" fill="#fff" opacity=".14" />

  {/* one continuous wave: wavelength keeps increasing */}
  <path fill="none" stroke="url(#p13em)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
    d={"M0 105" + Array.from({ length: 1121 }, (_, n) => {
      const x = n / 2;
      return `L${x} ${105 - 50 * Math.sin(112 * (1 - Math.pow(20, -x / 560)))}`;
    }).join("")} />

  {/* continuous spectrum band */}
  <rect y="178" width="560" height="40" rx="8" fill="url(#p13em)" />
  {EM.map(([name], i) => (
    <g key={name} className="p13-pick" onClick={() => set(i)}>
      <rect x={i * 80} y="178" width="80" height="40" fill="transparent" stroke={s === i ? "#fff" : "none"} strokeWidth="3" />
      <text x={i * 80 + 40} y="203" textAnchor="middle">{name}</text>
    </g>
  ))}

  <text x="8" y="25">← Higher frequency</text>
  <text x="552" y="25" textAnchor="end">Longer wavelength →</text>
</Tank>
      <Chips items={EM.map((e) => e[0])} value={s} set={set} />
      <Box><b>{EM[s][0]}:</b> {EM[s][2]}</Box>
      <Note h="Electromagnetic waves">They need no medium and travel through vacuum at 3 × 10⁸ m/s. About 99% of the Sun's energy is in the UV, visible and infrared range.</Note>
    </>
  );
}

/* 4: journey of sunlight */
const STEPS = [
  "Sunlight reaches the top of the atmosphere. About 1.4 kW falls on each 1 m² facing the Sun. This is the solar constant.",
  "The ozone layer absorbs most of the harmful UV.",
  "Visible light reaches the surface and warms land and water. Plants use it for photosynthesis.",
  "The warm surface gives out infrared radiation.",
  "Greenhouse gases (CO₂, methane, water vapour) trap part of it. This keeps Earth warm enough for life.",
];
function Journey() {
  const [n, setN] = useState(0);
  return (
    <>
      <Tank>
  <defs>
    <linearGradient id="p13jsky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#020617" />
      <stop offset=".35" stopColor="#1e3a8a" />
      <stop offset="1" stopColor="#7cc4ee" />
    </linearGradient>
    <radialGradient id="p13jsun">
      <stop offset="0" stopColor="#fffbe6" />
      <stop offset=".35" stopColor="#fde047" />
      <stop offset=".55" stopColor="#fb923c" />
      <stop offset="1" stopColor="#fb923c" stopOpacity="0" />
    </radialGradient>
  </defs>

  {/* space to sky */}
  <rect width="560" height="240" fill="url(#p13jsky)" />
  {[[130, 18], [190, 40], [260, 15], [300, 45], [430, 20], [480, 50], [530, 28]].map(([x, y]) => (
    <circle key={x} cx={x} cy={y} r="1.2" fill="#fff" />
  ))}
  <circle cx="55" cy="42" r="45" fill="url(#p13jsun)" />

  {/* ozone layer */}
  <path d="M0 78Q280 60 560 78V96Q280 78 0 96Z" fill="#a78bfa" opacity=".4" />
  <text x="545" y="68" textAnchor="end">Ozone layer</text>

  {/* mountains, land and sea */}
  <path d="M0 200L60 165L105 190L160 155L235 205Z" fill="#4b6584" />
  <path d="M0 205Q110 182 230 200T390 197L360 240H0Z" fill="#3f7d3a" />
  <path d="M390 197Q470 188 560 195V240H360Z" fill="#1d5f99" />
  <path d="M390 213q12 -5 24 0t24 0M385 228q12 -5 24 0t24 0" stroke="#bfdbfe" strokeWidth="1.5" fill="none" />
  {[30, 55, 82, 250, 275].map((x) => (
    <path key={x} d={`M${x} 190L${x + 10} 214H${x - 10}Z`} fill="#14532d" />
  ))}

  {/* sunlight and UV */}
  <Ray x1={80} y1={60} x2={n > 1 ? 185 : 120} y2={n > 1 ? 198 : 80} c="#fde047" />
  <text x="70" y="122" textAnchor="middle">Sunlight</text>
  {n >= 1 && <><Ray x1={95} y1={45} x2={235} y2={78} c="#d8b4fe" /><text x="200" y="55">UV</text></>}

  {/* heat leaving the ground */}
  {n >= 3 && <g style={{ filter: "drop-shadow(0 0 3px #fff)" }}>
  <Ray x1={300} y1={200} x2={360} y2={25} c="#dc2626" w={9} />
  <text x="372" y="38" style={{ fontSize: 15 }}>Heat escapes</text>
</g>}

  {/* greenhouse gases */}
  {n >= 4 && <>
    <g fill="#e2e8f0" opacity=".55">
      <ellipse cx="450" cy="142" rx="80" ry="18" />
      <circle cx="425" cy="132" r="20" />
      <circle cx="465" cy="128" r="25" />
    </g>
    <text x="455" y="110" textAnchor="middle">Greenhouse gases</text>
    <Ray x1={320} y1={200} x2={410} y2={147} c={R} />
    <Ray x1={450} y1={158} x2={490} y2={198} c={R} />
    <g style={{ filter: "drop-shadow(0 0 3px #fff)" }}>
  <Ray x1={320} y1={200} x2={410} y2={147} c="#dc2626" w={9} />
  <Ray x1={450} y1={158} x2={490} y2={198} c="#dc2626" w={9} />
</g>
<text x="550" y="225" textAnchor="end" style={{ fontSize: 15 }}>Trapped heat</text>
  </>}
</Tank>
      <Box>{STEPS[n]}</Box>
      <div className="p13-btns"><button className="p13-btn" onClick={() => setN((n + 1) % 5)}>{n < 4 ? "Next step" : "Replay"}</button></div>
      <Note h="Insolation">The amount of the Sun's radiation that reaches the Earth's surface.</Note>
    </>
  );
}

/* 5: solar energy */
function Solar() {
  const areas = [1, 5, 10], hours = [1, 3, 5];
  const [a, setA] = useState(0), [h, setH] = useState(0);
  const kwh = areas[a] * hours[h];
  return (
    <>
      <p className="p13-hint">Example 13.1: insolation is 1 kW/m². Choose an area and a time.</p>
      <Chips items={areas.map((x) => x + " m²")} value={a} set={setA} />
      <Chips items={hours.map((x) => x + " hour")} value={h} set={setH} />
      <div className="p13-panels">{Array.from({ length: areas[a] }, (_, i) => <i key={i} />)}</div>
      <Box>E = 1000 J/s/m² × {areas[a]} m² × {hours[h] * 3600} s = <b>{(kwh * 3.6).toFixed(1)} × 10⁶ J = {kwh} kWh ({kwh} unit{kwh > 1 ? "s" : ""})</b></Box>
      <Note h="Think as a scientist">Could solar panels in part of the Thar desert meet India's electricity need? A rough estimate says a few per cent of the desert could be enough.</Note>
      <Note h="Bridging Science and Society">Anna Mani, an Indian atmospheric scientist, measured solar radiation across India. Her work helps in planning solar energy.</Note>
    </>
  );
}

/* 6 and 7: albedo */
const SURF = [
  ["Snow", "#f8fafc", 0.85, "0.80 – 0.90"],
  ["Ice", "#bae6fd", 0.6, "0.50 – 0.70"],
  ["Crushed rock", "#a8a29e", 0.28, "0.25 – 0.30"],
  ["Light soil", "#d6b88a", 0.35, "0.25 – 0.45"],
  ["Black soil", "#292524", 0.1, "0.05 – 0.15"],
  ["Ocean water", "#1d4ed8", 0.08, "0.06 – 0.10"],
];
function Albedo() {
  const [s, set] = useState(0);
  const [name, color, a] = SURF[s];
  return (
    <>
     <Tank>
  <defs>
    <linearGradient id="p13asky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1e3a8a" /><stop offset="1" stopColor="#bfe3f7" />
    </linearGradient>
    <radialGradient id="p13heat">
      <stop offset="0" stopColor="#ef4444" /><stop offset="1" stopColor="#ef4444" stopOpacity="0" />
    </radialGradient>
  </defs>
  <rect width="560" height="240" fill="url(#p13asky)" />
  <circle cx="75" cy="55" r="34" fill="#fde047" opacity=".3" />
  <circle cx="75" cy="55" r="20" fill="#fde047" />

  {/* surface */}
  <path d="M0 172Q140 162 280 172T560 170V240H0Z" fill={color} />
  {Array.from({ length: 36 }, (_, i) => {
    const x = (i * 97) % 550 + 5, y = 182 + (i * 37) % 52;
    return s === 5 || s === 1
      ? <path key={i} d={`M${x} ${y}q8 -4 16 0`} stroke="#fff" strokeOpacity=".5" fill="none" />
      : <circle key={i} cx={x} cy={y} r={s === 2 ? 5 : 2} fill={s === 0 ? "#cbd5e1" : "#78716c"} />;
  })}

  {/* heat absorbed */}
  <ellipse cx="280" cy="190" rx={50 + (1 - a) * 110} ry="42" fill="url(#p13heat)" opacity={1 - a} />

  {/* incoming and reflected light */}
  <path d="M90 50L130 44L300 174H255Z" fill="#fde047" opacity=".75" />
  <path d="M260 174H300L470 50L420 56Z" fill="#fde047" opacity={0.1 + a * 0.75} />
  <Ray x1={105} y1={52} x2={272} y2={170} c="#fff" />
  <Ray x1={290} y1={170} x2={445} y2={55} c="#fff" w={1 + a * 6} />

  <text x="135" y="30">Incoming sunlight</text>
  <text x="545" y="30" textAnchor="end">Reflected {Math.round(a * 100)}%</text>
  <text x="280" y="228" textAnchor="middle" style={{ fill: "#fff", stroke: "#000", strokeWidth: 3, paintOrder: "stroke" }}>
    Absorbed {Math.round((1 - a) * 100)}%
  </text>
</Tank>
      <Chips items={SURF.map((x) => x[0])} value={s} set={set} />
      <Box><b>{name}</b> reflects about {Math.round(a * 100)}% and absorbs {Math.round((1 - a) * 100)}% (red arrow).</Box>
      <Note h="Albedo">The fraction of sunlight a surface reflects. Light surfaces reflect more and stay cooler. Dark surfaces absorb more and heat up, which is why dark clothes feel hotter.</Note>
    </>
  );
}
function Table() {
  const [open, setOpen] = useState([]);
  return (
    <>
      <p className="p13-hint">Activity 13.2: guess the albedo, then tap the row to check.</p>
      <table className="p13-table">
        <thead><tr><th>Material</th><th>Albedo</th></tr></thead>
        <tbody>
          {SURF.map(([n, , , r], i) => (
            <tr key={n} onClick={() => setOpen([...open, i])}><td>{n}</td><td>{open.includes(i) ? r : "Tap to see"}</td></tr>
          ))}
        </tbody>
      </table>
      <Note h="Note">Values are approximate and change with the condition of the surface.</Note>
    </>
  );
}

/* 8: urban heat island */
function Island() {
  const [city, setCity] = useState(0), [night, setNight] = useState(0);
  return (
    <>
      <Chips items={["City", "Village"]} value={city} set={setCity} />
      <Chips items={["Day", "Night"]} value={night} set={setNight} />
      <Tank>
  <rect width="560" height="240" fill={night ? "#0b1530" : "#8fd3fb"} />
  <circle cx="505" cy="42" r="20" fill={night ? "#e2e8f0" : "#fbbf24"} />
  {night === 1 && [40, 110, 190, 270, 350, 430].map((x, i) => <circle key={x} cx={x} cy={15 + (i % 3) * 14} r="1.5" fill="#fff" />)}

  {city === 0 ? (
    <g>
      {[[20, 110], [95, 75], [180, 130], [260, 60], [345, 105], [430, 90]].map(([x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="62" height={200 - y} fill="#64748b" />
          <rect x={x + 46} y={y} width="16" height={200 - y} fill="#475569" />
          {Array.from({ length: Math.floor((190 - y) / 18) * 3 }, (_, i) => (
            <rect key={i} x={x + 7 + (i % 3) * 18} y={y + 8 + Math.floor(i / 3) * 18} width="9" height="10"
              fill={night ? (i % 4 ? "#fde68a" : "#1e293b") : "#dbeafe"} />
          ))}
        </g>
      ))}
      <rect y="200" width="560" height="40" fill="#334155" />
      <path d="M0 222H560" stroke="#fff" strokeWidth="2" strokeDasharray="20 14" />
      {[60, 300, 450].map((x) => (
        <g key={x}><rect x={x} y="206" width="36" height="11" rx="4" fill="#ef4444" /><circle cx={x + 8} cy="218" r="4" fill="#000" /><circle cx={x + 28} cy="218" r="4" fill="#000" /></g>
      ))}
    </g>
  ) : (
    <g>
      <path d="M0 175Q140 135 290 175T560 165V240H0Z" fill="#4d8b3f" />
      {[150, 330].map((x) => (
        <g key={x}><rect x={x} y="165" width="50" height="35" fill="#fde8c8" /><path d={`M${x - 8} 167L${x + 25} 140L${x + 58} 167Z`} fill="#b45309" /><rect x={x + 19} y="178" width="12" height="22" fill="#78350f" /></g>
      ))}
      {[40, 100, 250, 430].map((x) => (
        <g key={x}><rect x={x - 4} y="165" width="8" height="35" fill="#78350f" /><g fill="#15803d"><circle cx={x} cy="145" r="24" /><circle cx={x - 17} cy="160" r="17" /><circle cx={x + 17} cy="160" r="17" /></g></g>
      ))}
      <ellipse cx="500" cy="218" rx="50" ry="14" fill="#38bdf8" />
    </g>
  )}

  {(city === 0 ? [88, 170, 251, 335, 418] : [200, 390]).map((x) => (
    <Ray key={x} x1={x} y1={198} x2={x} y2={city === 0 ? (night ? 130 : 145) : 172} c="#dc2626" w={city === 0 ? 7 : 3} />
  ))}
</Tank>
      <Box>{city ? "Trees give shade and release water vapour, so the village stays cooler." : night ? "Concrete and roads release stored heat, so the city stays warm at night." : "Concrete and asphalt absorb a lot of sunlight. Traffic and ACs add more heat."}</Box>
      <Note h="Urban heat island">Cities are warmer than nearby rural areas. More trees, green roofs, water bodies and light-coloured roofs can reduce this.</Note>
    </>
  );
}

/* latitude and Earth's shape */
/* latitude and Earth's shape */
function Latitude() {
  const [s, set] = useState(0);
  const lat = [0, 40, 65][s];
  const rad = (lat * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
  const CX = 390, CY = 120, RR = 100, HALF = 9;           // globe centre, radius, half beam width
  const yc = CY - RR * sin, yT = yc - HALF, yB = yc + HALF;
  const xAt = (py) => CX - Math.sqrt(RR * RR - (CY - py) ** 2); // x where a horizontal ray meets the globe
  const xT = xAt(yT), xB = xAt(yB), xC = xAt(yc);
  const pct = Math.round(cos * 100);
  return (
    <>
      <Tank>
        <defs>
          {/* lit from the left, dark on the right (night side) */}
          <radialGradient id="p13globe" cx=".12" cy=".5" r=".95">
            <stop offset="0" stopColor="#7dd3fc" /><stop offset=".5" stopColor="#1d4ed8" /><stop offset="1" stopColor="#0b1e4a" />
          </radialGradient>
          <clipPath id="p13clip"><circle cx={CX} cy={CY} r={RR} /></clipPath>
        </defs>

        {/* faint parallel rays: the Sun is very far away */}
        {Array.from({ length: 9 }, (_, i) => 20 + i * 25).map((y) => (
          <line key={y} x1="0" y1={y} x2={xAt(y)} y2={y} stroke="#fde047" strokeOpacity=".15" />
        ))}

        {/* globe */}
        <circle cx={CX} cy={CY} r={RR + 6} fill="#60a5fa" opacity=".25" />
        <circle cx={CX} cy={CY} r={RR} fill="url(#p13globe)" />
        <g clipPath="url(#p13clip)">
          <path d="M335 75q35 -25 60 0t-5 45q-5 40 -30 45q-5 -35 -30 -45z" fill="#4d8b3f" opacity=".85" />
          <path d="M360 190q30 -10 55 5q-10 20 -40 18z" fill="#4d8b3f" opacity=".85" />
          {/* polar caps: edge-on latitude circles are straight lines */}
          <rect x="0" y="0" width="560" height="23.4" fill="#fff" opacity=".9" />
          <rect x="0" y="216.6" width="560" height="30" fill="#fff" opacity=".9" />
          {/* night side */}
          <rect x={CX} y="0" width="120" height="240" fill="#020617" opacity=".45" />
        </g>
        <line x1={CX - RR} y1={CY} x2={CX + RR} y2={CY} stroke="#fff" strokeDasharray="5 5" opacity=".5" />
        <text x={CX} y="14" textAnchor="middle">N</text>

        {/* the beam: same width everywhere, ends exactly on the curved surface */}
        <polygon points={`60,${yT} ${xT},${yT} ${xB},${yB} 60,${yB}`} fill="#fde047" opacity=".35" />
        {[yT, yc, yB].map((y) => <Ray key={y} x1={60} y1={y} x2={xAt(y) - 2} y2={y} c="#fde047" w={2} />)}
        <text x="60" y={yT - 8}>Sunlight</text>

        {/* latitude angle */}
        {lat > 0 && <>
          <line x1={CX} y1={CY} x2={xC} y2={yc} stroke="#fff" opacity=".8" />
          <line x1={xC} y1={yc} x2={2 * CX - xC} y2={yc} stroke="#fff" strokeDasharray="2 4" opacity=".5" />
          <path d={`M${CX - 40} ${CY}A40 40 0 0 1 ${CX - 40 * cos} ${CY - 40 * sin}`} stroke="#fff" strokeWidth="1.5" fill="none" />
          <text x={CX - 62 * Math.cos(rad / 2)} y={CY - 62 * Math.sin(rad / 2) + 4} textAnchor="middle">{lat}°</text>
        </>}

        {/* heated patch on the ground */}
        <path d={`M${xB} ${yB}A${RR} ${RR} 0 0 1 ${xT} ${yT}`} stroke="#ef4444" strokeWidth="7" strokeLinecap="round" fill="none"
          style={{ filter: "drop-shadow(0 0 4px #ef4444)" }} />

        <text x="12" y="228">Same width of sunlight</text>
        <text x="548" y="228" textAnchor="end">Red = heated area</text>
      </Tank>
      <Chips items={["Equator", "Middle latitude", "Near the pole"]} value={s} set={set} />
      <Box>
        Each square metre gets about <b>{pct}%</b> as much energy as at the equator.{" "}
        {s === 0
          ? "The rays hit the surface straight on, so the beam covers the smallest area and it is warm."
          : `The same beam hits at a slant and spreads over about ${(1 / cos).toFixed(1)}× the area, so it is cooler.`}
      </Box>
      <Note h="Uneven heating">Earth's spherical shape, tilted axis and revolution cause seasons and changing day length. Uneven heating drives winds and ocean currents.</Note>
    </>
  );
}

/* layers of the atmosphere */
/* layers of the atmosphere (heights are not to scale) */
const LAYERS = [
  ["Troposphere", 275, 65, "#7cc4ee", "0 – about 12 km", "Almost all weather happens here. Temperature falls with height, about 6.5 °C per km. Mount Everest and the cruising height of most aeroplanes are in this layer."],
  ["Stratosphere", 205, 70, "#3b82c4", "12 – 50 km", "Has the ozone layer, which absorbs UV. Temperature rises with height."],
  ["Mesosphere", 135, 70, "#1e4e8c", "50 – 80 km", "Meteors usually burn up here. It plays only a minor role in climate."],
  ["Thermosphere", 60, 75, "#172554", "80 – about 700 km", "Very thin air. Auroras appear here, and the International Space Station orbits here."],
  ["Exosphere", 0, 60, "#020617", "above about 700 km", "The outermost layer, which fades into space."],
];
const LBL = { paintOrder: "stroke", stroke: "rgba(2,6,23,.6)", strokeWidth: 3 };

function Layers() {
  const [s, set] = useState(0);
  return (
    <>
      <p className="p13-hint">Heights are not to scale. The orange line shows how temperature changes with height.</p>
      <div className="p13-tank">
        <svg viewBox="0 0 560 340">
          <defs>
            {/* one smooth sky from space to ground */}
            <linearGradient id="p13lsky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#01030f" />
              <stop offset=".2" stopColor="#0a1640" />
              <stop offset=".42" stopColor="#1b3f80" />
              <stop offset=".65" stopColor="#3b82c4" />
              <stop offset="1" stopColor="#9ad8f5" />
            </linearGradient>
            <linearGradient id="p13aur" gradientUnits="userSpaceOnUse" x1="0" y1="132" x2="0" y2="66">
              <stop offset="0" stopColor="#34d399" stopOpacity=".9" />
              <stop offset=".6" stopColor="#34d399" stopOpacity=".45" />
              <stop offset="1" stopColor="#c084fc" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="p13meteor" gradientUnits="userSpaceOnUse" x1="300" y1="185" x2="352" y2="143">
              <stop offset="0" stopColor="#fff7ed" /><stop offset="1" stopColor="#fb923c" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="p13trail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".7" />
            </linearGradient>
            <filter id="p13blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="4" /></filter>
            <filter id="p13blur2" x="-100%" y="-20%" width="300%" height="140%"><feGaussianBlur stdDeviation="1.5" /></filter>
          </defs>

          <rect width="560" height="340" fill="url(#p13lsky)" />

          {/* exosphere: stars */}
          {[[150, 12, 1.4], [215, 40, 1.1], [245, 52, 1], [270, 15, 1.5], [330, 48, 1.2], [395, 22, 1.4], [440, 10, 1], [500, 45, 1.2]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#fff" />
          ))}

          {/* thermosphere: aurora curtains and the ISS */}
          {[185, 210, 238, 266, 294].map((x, i) => (
            <path key={x} d={`M${x} 132q8 -11 0 -22t0 -22t0 -22`} stroke="url(#p13aur)" strokeWidth={9 + (i % 2) * 4}
              fill="none" opacity={0.6 + (i % 3) * 0.15} filter="url(#p13blur2)" />
          ))}
          <g transform="translate(355 98)">
            <rect x="-36" y="-1" width="72" height="2" fill="#94a3b8" />
            {[-34, -22, 14, 26].map((x) => <rect key={x} x={x} y="-9" width="8" height="18" fill="#3b82f6" />)}
            <rect x="-6" y="-4" width="12" height="8" fill="#e2e8f0" />
          </g>
          <text x="355" y="124" textAnchor="middle" style={{ ...LBL, fontSize: 10 }}>ISS</text>

          {/* mesosphere: meteor with a glowing tail */}
          <line x1="300" y1="185" x2="352" y2="143" stroke="url(#p13meteor)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="300" cy="185" r="8" fill="#fdba74" opacity=".35" />
          <circle cx="300" cy="185" r="3.5" fill="#fff7ed" />

          {/* stratosphere: soft ozone band and a weather balloon */}
          <rect x="130" y="238" width="265" height="22" rx="11" fill="#c4b5fd" opacity=".6" filter="url(#p13blur)" />
          <text x="262" y="253" textAnchor="middle" style={LBL}>Ozone layer</text>
          <g>
            <line x1="425" y1="234" x2="425" y2="252" stroke="#fff" strokeOpacity=".7" />
            <ellipse cx="425" cy="224" rx="8" ry="10" fill="#fca5a5" />
            <rect x="421" y="252" width="8" height="6" fill="#e2e8f0" />
          </g>

          {/* troposphere: mountain, plane with contrail, cloud, ground */}
          <path d="M140 334L205 290L222 306L248 298L300 334Z" fill="#57534e" />
          <path d="M205 290L196 298L203 296L208 300L214 298.5Z" fill="#fff" />
          <text x="205" y="284" textAnchor="middle" style={{ ...LBL, fontSize: 10 }}>Mt Everest</text>
          <g transform="translate(335 285)">
            <rect x="-100" y="-1.5" width="72" height="3" fill="url(#p13trail)" />
            <g fill="#fff">
              <ellipse rx="26" ry="3.6" />
              <path d="M-3 0L-13 12H-6L9 0Z" />
              <path d="M-21 0L-28 -10H-21L-12 0Z" />
            </g>
          </g>
          <g fill="#fff" opacity=".92"><ellipse cx="400" cy="318" rx="34" ry="9" /><circle cx="388" cy="311" r="11" /><circle cx="406" cy="308" r="14" /></g>
          <rect y="333" width="560" height="7" fill="#3f6b34" />

          {/* temperature profile */}
          <path d="M515 333L440 275L505 205L425 135L545 62L545 30" stroke="#fb923c" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
          {[[440, 275], [505, 205], [425, 135]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="3.5" fill="#fff" />)}
          <text x="548" y="16" textAnchor="end" style={LBL}>Temperature →</text>

          {/* clickable layers: boundary lines, labels, highlight */}
          {LAYERS.map(([n, y, h, , alt], i) => (
            <g key={n} className="p13-pick" onClick={() => set(i)}>
              {y > 0 && <line x1="0" y1={y} x2="560" y2={y} stroke="#fff" strokeOpacity=".35" strokeDasharray="6 5" />}
              <rect x="2" y={y + 2} width="556" height={h - 4} fill="#fff" fillOpacity={s === i ? 0.1 : 0}
                stroke={s === i ? "#10b981" : "none"} strokeWidth="3" />
              <text x="12" y={y + h / 2 - 1} style={LBL}>{n}</text>
              <text x="12" y={y + h / 2 + 14} style={{ ...LBL, fontSize: 11, fontWeight: 400 }}>{alt}</text>
            </g>
          ))}
        </svg>
      </div>
      <Chips items={LAYERS.map((l) => l[0])} value={s} set={set} />
      <Box><b>{LAYERS[s][0]} ({LAYERS[s][4]}):</b> {LAYERS[s][5]}</Box>
      <Note h="Meet a scientist: K. R. Ramanathan">In 1934 he climbed high in the Himalaya to measure ozone. His work helped explain how UV absorption changes with altitude.</Note>
    </>
  );
}

/* role of the atmosphere */
const LBL2 = { paintOrder: "stroke", stroke: "rgba(2,6,23,.65)", strokeWidth: 3 };
function Shield() {
  const [s, set] = useState(0);
  const air = s === 0;
  // heights of the curved layers (the Earth's curve is a big circle centred below the picture)
  const gy = (x) => 2150 - Math.sqrt(2005 ** 2 - (x - 280) ** 2);   // greenhouse gases
  const oy = (x) => 2150 - Math.sqrt(2055 ** 2 - (x - 280) ** 2);   // ozone layer
  const head = air ? [519, 95] : [485, 184];                          // where the meteor ends up
  return (
    <>
      <Chips items={["With atmosphere", "Without atmosphere"]} value={s} set={set} />
      <Tank>
        <defs>
          {/* air glows brightest at the ground and fades into space */}
          <radialGradient id="p13atm" gradientUnits="userSpaceOnUse" cx="280" cy="2150" r="2100">
            <stop offset=".938" stopColor="#7cc4ee" stopOpacity=".95" />
            <stop offset=".965" stopColor="#3b82c4" stopOpacity=".65" />
            <stop offset=".985" stopColor="#1e3a8a" stopOpacity=".25" />
            <stop offset="1" stopColor="#1e3a8a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="p13gl" gradientUnits="userSpaceOnUse" x1="0" y1="180" x2="0" y2="240">
            <stop offset="0" stopColor="#5a9e48" /><stop offset="1" stopColor="#2a4d20" />
          </linearGradient>
          <linearGradient id="p13gm" gradientUnits="userSpaceOnUse" x1="0" y1="180" x2="0" y2="240">
            <stop offset="0" stopColor="#a8a29e" /><stop offset="1" stopColor="#57534e" />
          </linearGradient>
          <linearGradient id="p13mt" gradientUnits="userSpaceOnUse" x1={head[0]} y1={head[1]} x2="545" y2="26">
            <stop offset="0" stopColor="#fff7ed" /><stop offset="1" stopColor="#fb923c" stopOpacity="0" />
          </linearGradient>
          <filter id="p13sblur" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="3" /></filter>
          <filter id="p13oblur" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="4" /></filter>
        </defs>

        {/* space and stars */}
        <rect width="560" height="240" fill="#020617" />
        {[[20, 50], [95, 15], [205, 48], [255, 22], [330, 14], [372, 52], [500, 60], [540, 40]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 1.1 : 1.5} fill="#fff" />
        ))}

        {/* air: glow, soft ozone band, greenhouse gases */}
        {air && <>
          <rect width="560" height="240" fill="url(#p13atm)" />
          <path d={`M0 ${oy(0)}A2055 2055 0 0 1 560 ${oy(560)}`} stroke="#a78bfa" strokeWidth="14" fill="none" opacity=".7" filter="url(#p13oblur)" />
          <path d={`M0 ${oy(0)}A2055 2055 0 0 1 560 ${oy(560)}`} stroke="#c4b5fd" strokeWidth="4" fill="none" opacity=".5" />
          <path d={`M0 ${gy(0)}A2005 2005 0 0 1 560 ${gy(560)}`} stroke="#e2e8f0" strokeWidth="18" fill="none" opacity=".22" filter="url(#p13oblur)" />
          {[60, 125, 185, 300, 375, 490, 530].map((x, i) => (
            <g key={x} transform={`translate(${x} ${gy(x) + (i % 2 ? -4 : 4)})`}>
              <circle cx="-6" r="3" fill="#e2e8f0" /><circle r="4" fill="#94a3b8" /><circle cx="6" r="3" fill="#e2e8f0" />
            </g>
          ))}
          <text x="12" y="124" style={LBL2}>Ozone layer</text>
          <text x="548" y="142" textAnchor="end" style={LBL2}>Greenhouse gases</text>
        </>}

        {/* ground: green with air, grey and cratered without */}
        <path d="M0 200A1970 1970 0 0 1 560 200V240H0Z" fill="url(#p13gl)" />
        
        {/* UV: absorbed by ozone, or reaches the ground */}
        <circle cx={air ? 112 : 190} cy={air ? 102 : 181} r="9" fill="#c084fc" opacity=".65" filter="url(#p13sblur)" />
        <Ray x1={40} y1={32} x2={air ? 110 : 188} y2={air ? 101 : 180} c="#c084fc" w={5} />
        <text x="40" y="24" textAnchor="middle" style={LBL2}>UV rays</text>

        {/* visible sunlight always reaches the ground and warms it */}
        <ellipse cx="282" cy="182" rx="24" ry="5" fill="#fde047" opacity=".4" filter="url(#p13sblur)" />
        <Ray x1={130} y1={30} x2={278} y2={178} c="#fde047" w={5} />
        <text x="130" y="22" textAnchor="middle" style={LBL2}>Sunlight</text>

        {/* meteor: burns up high in the air, or hits the ground and makes a crater */}
        {!air && <>
          <ellipse cx="485" cy="190" rx="15" ry="4" fill="#3b2a1a" />
          <circle cx="485" cy="184" r="12" fill="#fdba74" opacity=".5" filter="url(#p13sblur)" />
          <path d="M475 183l-9 -8M495 183l9 -8M485 180v-11" stroke="#fdba74" strokeWidth="2" />
        </>}
        <line x1={head[0]} y1={head[1]} x2="545" y2="26" stroke="url(#p13mt)" strokeWidth="4" strokeLinecap="round" />
        <circle cx={head[0]} cy={head[1]} r="9" fill="#fdba74" opacity=".4" />
        <circle cx={head[0]} cy={head[1]} r="3.5" fill="#fff7ed" />
        {air && [[511, 104, 0.5], [523, 110, 0.35], [515, 117, 0.25]].map(([x, y, o]) => (
          <circle key={x} cx={x} cy={y} r="1.6" fill="#fdba74" opacity={o} />
        ))}
        <text x="548" y="18" textAnchor="end" style={LBL2}>Meteor</text>

        {/* heat from the warm ground */}
        {air ? <>
          <Ray x1={420} y1={182} x2={420} y2={156} c={R} w={7} />
          <Ray x1={432} y1={154} x2={460} y2={185} c={R} w={7} />
          <Ray x1={345} y1={182} x2={345} y2={45} c={R} w={3} />
        </> : <>
          <Ray x1={345} y1={182} x2={345} y2={30} c={R} w={7} />
          <Ray x1={420} y1={182} x2={420} y2={30} c={R} w={7} />
        </>}
        <text x="280" y="228" textAnchor="middle" style={LBL2}>{air ? "Heat is partly trapped" : "Heat escapes to space"}</text>
      </Tank>
      <Box>{air
        ? "Ozone blocks harmful UV, most small meteors burn up, and greenhouse gases keep Earth warm (about 15 °C on average)."
        : "Harmful UV and meteors reach the ground, and heat escapes straight into space. Earth would be about −18 °C on average, too cold for life."}</Box>
      <Note h="What is air made of?">About 78% nitrogen and 21% oxygen, with small amounts of argon, carbon dioxide, water vapour and other gases. Gravity holds it in place.</Note>
      <Note h="Too much of a good thing">Extra CO₂ from human activities strengthens the greenhouse effect and causes global warming. Venus is hotter than Mercury because of its runaway greenhouse effect.</Note>
    </>
  );
}
const SLIDES = [
  ["Earth as a system", Spheres],
  ["One change leads to another", Chain],
  ["Uneven heating: the Sun's waves", Spectrum],
  ["Journey of sunlight", Journey],
  ["Energy from the Sun", Solar],
  ["Sunlight and surfaces", Albedo],
  ["Albedo table", Table],
  ["Urban heat island", Island],
  ["Latitude and Earth's shape", Latitude],
  ["Layers of the atmosphere", Layers],
  ["Role of the atmosphere", Shield],
];

export default function Patterns131() {
  const [i, setI] = useState(0);
  const [title, C] = SLIDES[i];
  return (
    <div className="p13-page">
      <span className="p13-tag">13.1</span>
      <h1>Earth as a System: Energy, Matter and Life</h1>
      <div className="p13-bars">
        {SLIDES.map(([t], n) => <button key={t} aria-label={t} className={n === i ? "now" : n < i ? "done" : ""} onClick={() => setI(n)} />)}
      </div>
      <h2>{title}</h2>
      <div key={i} className="p13-lab"><C /></div>
      <div className="p13-footer">
        <button className="p13-btn" onClick={() => setI(i - 1)} disabled={i === 0}>Back</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className="p13-btn" onClick={() => setI(i + 1)} disabled={i === SLIDES.length - 1}>Next</button>
      </div>
    </div>
  );
}