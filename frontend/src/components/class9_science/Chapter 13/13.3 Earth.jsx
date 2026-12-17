import { useState } from "react";
import "./13.3 Earth.css";

/* ======================================================================
   Shared UI
   ====================================================================== */
const Read = ({ h, children }) => <div className="c13-read"><b>{h}</b><p>{children}</p></div>;
const Chips = ({ items, v, set }) => (
  <div className="c13-chips">{items.map((t, i) => <button key={t} className={v === i ? "on" : ""} onClick={() => set(i)}>{t}</button>)}</div>
);

/* arrow heads: one marker per colour, so every head follows its curve exactly */
const Marks = () => (
  <defs>
    <marker id="c13-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#111827" /></marker>
    <marker id="c13-ab" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#3567b5" /></marker>
    <marker id="c13-an" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#2f3f9e" /></marker>
    <marker id="c13-ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#dc2626" /></marker>
  </defs>
);
const Stage = ({ children }) => <div className="c13-stage"><svg viewBox="0 0 560 300"><Marks />{children}</svg></div>;

/* name tag that sits on a line, so text never has to cross a line */
const Pill = ({ x, y, t, w }) => {
  const ww = w || t.length * 6.2 + 20;
  return (
    <g>
      <rect x={x - ww / 2} y={y - 11} width={ww} height="22" rx="11" fill="#fff" opacity=".95" stroke="#111827" strokeWidth="1" />
      <text x={x} y={y + 4} style={{ fill: "#0f172a", fontSize: 10.5, fontStyle: "italic", textAnchor: "middle" }}>{t}</text>
    </g>
  );
};

/* yellow dots that travel along a path: shows the whole process, not only its name */
const Dots = ({ d, n = 3, dur = 2.6 }) => (
  <g>
    {Array.from({ length: n }, (_, k) => (
      <circle key={k} r="5" fill="#facc15" stroke="#111827" strokeWidth="1.2">
        <animateMotion dur={`${dur}s`} begin={`${-(k * dur) / n}s`} repeatCount="indefinite" path={d} />
      </circle>
    ))}
  </g>
);

const Flow = ({ d, on, mk = "c13-ah", w = 2, color = "#111827" }) => (
  <g>
    <path d={d} fill="none" stroke={color} strokeWidth={on ? w + 1.5 : w} strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#${mk})`} />
    {on && <Dots d={d} />}
  </g>
);

/* ======================================================================
   Shared drawings: animals, tree, factory, pumpjack
   ====================================================================== */
/* feet are at y + 51 * s; faces right unless flip */
const Cow = ({ x, y, s = 1, flip = false, coat = "#fbf7ee", patch = "#7a4a2a", shade = "#d6cfc2" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={flip ? "translate(80 0) scale(-1 1)" : undefined} stroke="#3f2f22" strokeWidth="1" strokeLinejoin="round">
      <path d="M8 18Q-4 22 -1 40" fill="none" strokeWidth="2" />
      <path d="M-1 38q-4 7 0 10q4 -3 0 -10Z" fill="#3f2f22" />
      <path d="M16 32L15 50H20L22 33ZM42 33L43 50H48L48 32Z" fill={shade} />
      <path d="M8 18Q9 9 22 11Q34 14 46 10Q58 10 58 22Q58 36 44 37Q32 42 20 36Q7 34 8 18Z" fill={coat} />
      <path d="M17 13Q29 13 28 23Q21 29 14 23Q11 15 17 13ZM40 24Q50 19 53 28Q48 36 41 33Z" fill={patch} stroke="none" />
      <path d="M10 28L9 50H15L18 33ZM48 32L50 50H56L56 27Z" fill={coat} />
      <path d="M9 47H15V51H9ZM50 47H56V51H50ZM15 47H20V50H15ZM43 47H48V50H43Z" fill="#3f2f22" />
      <path d="M30 38q6 9 12 -1Z" fill="#f4a9a8" />
      <path d="M48 12L60 3L70 10L58 28Z" fill={coat} />
      <path d="M59 3Q66 -3 72 2L79 17Q79 24 72 23Q64 19 59 3Z" fill={coat} />
      <path d="M60 3Q65 -1 68 4L66 11Q61 9 60 3Z" fill={patch} stroke="none" />
      <path d="M70 17Q76 13 79 18Q80 24 73 23Z" fill="#f4a9a8" />
      <circle cx="68" cy="8" r="1.5" fill="#111" stroke="none" />
      <circle cx="75" cy="20" r="1" fill="#111" stroke="none" />
      <path d="M59 4L50 3Q53 10 60 8ZM70 2L77 -2Q77 4 72 5Z" fill="#c9956f" />
      <path d="M62 1Q58 -6 63 -9M68 0Q70 -7 75 -7" fill="none" stroke="#8b7355" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  </g>
);

/* centred on x,y, about 48 wide; dead = belly up and grey */
const Fish = ({ x, y, s = 1, flip = false, dead = false, color = "#f59e0b" }) => {
  const c = dead ? "#a3acb5" : color;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${dead ? -s : s})`} stroke="#1f2937" strokeWidth=".8" strokeLinejoin="round">
      <path d="M-14 0L-27 -10Q-22 0 -27 10Z" fill={c} />
      <path d="M-16 0Q-4 -12 12 -6Q19 -3 21 0Q19 3 12 6Q-4 12 -16 0Z" fill={c} />
      <path d="M-14 2Q-2 10 12 5Q-2 5 -14 2Z" fill="#fff" opacity=".55" stroke="none" />
      <path d="M-3 -9Q2 -17 9 -7Z" fill={c} />
      <path d="M2 4Q-1 10 6 8Z" fill={c} />
      <path d="M8 -5Q5 0 8 5" fill="none" />
      {dead
        ? <path d="M11 -4l4 4M15 -4l-4 4" fill="none" strokeWidth="1.2" />
        : <g><circle cx="14" cy="-1.5" r="2.2" fill="#fff" /><circle cx="14.4" cy="-1.5" r="1.1" fill="#111" stroke="none" /><path d="M-8 -5L-6 5M-2 -7L0 7" fill="none" opacity=".35" /></g>}
    </g>
  );
};

/* x,y = base of the trunk; about 100 tall and 110 wide at s = 1 */
const Tree = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-8 0Q-4 -22 -5 -42L5 -42Q4 -22 9 0Z" fill="#6b421f" stroke="#3f2713" strokeWidth=".8" />
    <path d="M-1 -30L-15 -47M2 -34L16 -50" stroke="#5a3718" strokeWidth="3" strokeLinecap="round" />
    <g fill="#245f2e"><circle cx="0" cy="-70" r="30" /><circle cx="-24" cy="-52" r="22" /><circle cx="25" cy="-52" r="22" /></g>
    <g fill="#3a8a43"><circle cx="-6" cy="-78" r="20" /><circle cx="-22" cy="-58" r="14" /><circle cx="20" cy="-60" r="15" /></g>
    <g fill="#63b35a" opacity=".85"><circle cx="-10" cy="-86" r="10" /><circle cx="10" cy="-72" r="8" /><circle cx="-26" cy="-62" r="6" /></g>
  </g>
);

/* x,y = left end of the base */
const Factory = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="0" y="-26" width="56" height="26" fill="#6b7280" stroke="#374151" />
    <rect x="6" y="-62" width="12" height="36" fill="#57534e" stroke="#292524" />
    <rect x="32" y="-52" width="11" height="26" fill="#57534e" stroke="#292524" />
    <rect x="4" y="-66" width="16" height="5" fill="#292524" />
    <rect x="30" y="-56" width="15" height="5" fill="#292524" />
    {[10, 24, 38].map((k) => <rect key={k} x={k} y="-17" width="7" height="8" fill="#fde68a" />)}
  </g>
);

const Smoke = ({ x, y }) => (
  <g fill="#4b5563">
    {[0, 1, 2].map((k) => (
      <circle key={k} cx={x + k * 4} cy={y} r={7 + k * 2}>
        <animate attributeName="cy" values={`${y};${y - 40}`} dur="3s" begin={`${-k}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values=".85;0" dur="3s" begin={`${-k}s`} repeatCount="indefinite" />
      </circle>
    ))}
  </g>
);

/* x,y = pivot of the rocking beam; ground is at y + 45; the well is at x - 44 */
const Pump = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-32" y="39" width="64" height="6" rx="2" fill="#374151" />
    <path d="M-14 40L0 0L14 40Z" fill="#4b5563" />
    <g>
      <animateTransform attributeName="transform" type="rotate" values="-7 0 0;7 0 0;-7 0 0" dur="3s" repeatCount="indefinite" />
      <rect x="-38" y="-6" width="76" height="9" rx="4" fill="#dc2626" />
      <path d="M-38 -10Q-52 -4 -50 18L-39 18Q-40 4 -30 2Z" fill="#dc2626" />
      <rect x="24" y="-14" width="14" height="26" rx="3" fill="#1f2937" />
    </g>
    <circle r="5" fill="#fbbf24" />
    <path d="M-44 18V38" stroke="#9ca3af" strokeWidth="2" />
    <rect x="-49" y="36" width="10" height="9" fill="#374151" />
  </g>
);

const Bones = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill="#f1e9d8" stroke="#8b7d62" strokeWidth="1.2" strokeLinecap="round">
    <ellipse cx="-4" cy="2" rx="9" ry="6" />
    <circle cx="-6" cy="0" r="1.6" fill="#44403c" stroke="none" />
    <path d="M4 3H48" fill="none" strokeWidth="2.5" />
    <path d="M12 3Q12 17 18 17M22 3Q22 19 28 19M32 3Q32 17 38 17" fill="none" />
    <path d="M8 3L6 18M46 3L48 18" fill="none" />
  </g>
);
const FishBones = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill="#f1e9d8" stroke="#8b7d62" strokeWidth="1.2" strokeLinecap="round">
    <ellipse cx="0" cy="0" rx="9" ry="6" />
    <circle cx="-3" cy="-1" r="1.5" fill="#44403c" stroke="none" />
    <path d="M9 0H46" fill="none" strokeWidth="2.2" />
    <path d="M15 0L13 -8M21 0L19 -9M27 0L25 -8M33 0L31 -7M15 0L13 8M21 0L19 9M27 0L25 8M33 0L31 7" fill="none" />
    <path d="M46 0L58 -9L58 9Z" />
  </g>
);

/* ======================================================================
   1. Biogeochemical cycles: the five spheres
   ====================================================================== */
const SPHERES = [
  ["Geosphere", "Soil and rocks, including mountains. Water dissolves minerals from them."],
  ["Hydrosphere", "Rivers, lakes and oceans. Water dissolves and carries nutrients."],
  ["Cryosphere", "Snow and glaciers, the frozen water on Earth."],
  ["Atmosphere", "Air. It holds gases such as nitrogen, oxygen, carbon dioxide and water vapour."],
  ["Biosphere", "Living things. They constantly exchange matter and energy with air, water, soil and rocks."],
];

function Intro() {
  const [i, set] = useState(null);
  const [name, text] = i === null ? [null, "Tap a sphere to highlight it."] : SPHERES[i];
  const lit = (s) => ({ style: { filter: !name || s === name ? "none" : "brightness(.45) saturate(.4)", transition: "filter .4s" } });

  return (
    <>
      <Read h="Biogeochemical cycle">The cyclic movement of matter and energy between abiotic (non-living) and biotic (living) components. It recycles nutrients such as carbon, nitrogen and oxygen, links ecosystems and helps them recover from disturbance.</Read>
      <Stage>
        <defs>
          <linearGradient id="c13i-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4d9fe0" /><stop offset="1" stopColor="#cdeafb" /></linearGradient>
          <linearGradient id="c13i-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a7769" /><stop offset="1" stopColor="#453a33" /></linearGradient>
          <linearGradient id="c13i-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#74a843" /><stop offset="1" stopColor="#2f5a24" /></linearGradient>
          <linearGradient id="c13i-water" gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2="300"><stop offset="0" stopColor="#c9ecff" /><stop offset=".65" stopColor="#3fa3dc" /><stop offset="1" stopColor="#0b4478" /></linearGradient>
        </defs>

        <g {...lit("Atmosphere")}>
          <rect width="560" height="300" fill="url(#c13i-sky)" />
          <circle cx="505" cy="45" r="32" fill="#fde68a" opacity=".45" /><circle cx="505" cy="45" r="17" fill="#facc15" />
          {[[265, 42, 0.8], [410, 52, 1.2]].map(([x, y, s]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff"><ellipse rx="42" ry="11" /><circle cx="-12" cy="-8" r="13" /><circle cx="10" cy="-12" r="17" /></g>
          ))}
        </g>

        <g {...lit("Geosphere")}>
          <path d="M0 170L60 115L130 165L250 90L340 170L440 120L560 180V300H0Z" fill="#7f9db8" />
          <path d="M20 220L150 45L285 220Z" fill="url(#c13i-rock)" />
          <path d="M150 45L285 220H180L170 130Z" fill="#000" opacity=".2" />
          <path d="M230 230L340 90L455 230Z" fill="url(#c13i-rock)" />
          <path d="M340 90L455 230H370L362 160Z" fill="#000" opacity=".2" />
          <path d="M0 275Q170 258 340 285V300H0Z" fill="#6b4f33" />
        </g>

        <g {...lit("Cryosphere")}>
          <path d="M150 45L111 96L130 90L145 108L158 92L172 104L190 97Z" fill="#fff" />
          <path d="M340 90L310 128L326 123L338 138L348 124L370 126Z" fill="#fff" />
        </g>

        <g {...lit("Biosphere")}>
          <path d="M0 215Q110 192 215 222Q310 242 420 232L320 300H0Z" fill="url(#c13i-grass)" />
          {[[25,240,1.2],[52,232,1],[75,254,1.3],[108,236,1.2],[134,252,1.4],[160,232,.9],[268,224,.8],[292,220,.9],[40,270,1]].map(([x, y, s]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
              <path d="M0 -30L11 -10H5L15 7H6L17 22H-17L-6 7H-15L-5 -10H-11Z" fill="#1f5c34" />
              <rect x="-2" y="22" width="4" height="7" fill="#5b3a1e" />
            </g>
          ))}
          <path d="M300 58q7 -7 13 0q6 -7 13 0M332 74q6 -6 11 0q5 -6 11 0" fill="none" stroke="#1f2937" strokeWidth="2" />
        </g>

        <g {...lit("Hydrosphere")}>
          <g fill="url(#c13i-water)">
            <path d="M149 108C146 135 128 160 140 180C155 202 215 205 240 225C265 245 300 258 375 246L360 288C300 288 260 265 225 240C195 218 135 214 122 186C112 162 142 135 149 108Z" />
            <path d="M290 300C335 286 335 240 405 230Q480 215 560 226V300Z" />
          </g>
          <path className="c13-flow" d="M148 116C142 140 122 164 132 184C145 208 205 210 232 232C262 257 300 272 360 268" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2" />
          <path d="M405 250q10 -6 20 0t20 0M475 266q10 -6 20 0t20 0M420 282q10 -6 20 0t20 0M500 240q10 -6 20 0t20 0" fill="none" stroke="#dbeafe" strokeWidth="2" />
          <Fish x={448} y={262} s={0.55} color="#f59e0b" />
          <Fish x={506} y={282} s={0.5} flip color="#ef6c3c" />
        </g>
      </Stage>
      <Chips items={SPHERES.map((s) => s[0])} v={i} set={(n) => set(n === i ? null : n)} />
      <Read h={name || "The five spheres"}>{text}</Read>
    </>
  );
}

/* ======================================================================
   2. Water cycle
   ====================================================================== */
const WATER = [
  ["Evaporation", "Liquid water from rivers, lakes and oceans changes into water vapour."],
  ["Transpiration", "Plants release water vapour, mainly through their leaves."],
  ["Condensation", "Water vapour cools into tiny droplets that form clouds."],
  ["Precipitation", "Water returns to the surface as rain, hail or snow."],
  ["Surface run-off", "Water flows over land back to the ocean, carrying nutrients that support marine life."],
  ["Infiltration", "Water seeps into soil and rocks, dissolving minerals that land organisms need."],
  ["Groundwater", "Water stored beneath the surface in soil and rocks. Infiltration recharges it."],
];

function Water() {
  const [i, set] = useState(null);
  const [name, text] = i === null ? [null, "Tap a process to highlight it."] : WATER[i];
  const is = (n) => name === n;
  const lit = (...ids) => ({ style: { filter: !name ? "none" : ids.includes(name) ? "saturate(1.3) drop-shadow(0 0 5px #fde047)" : "brightness(.6) saturate(.5)", transition: "filter .4s" } });
  const label = (x, y, t) => <Pill x={x} y={y} t={t} />;
  const arrow = (d, on) => <Flow d={d} on={on} mk="c13-ab" w={5} color="#3567b5" />;
  const pine = (x, y, s) => <path key={x + "-" + y} d={`M${x} ${y - 14 * s}L${x + 5 * s} ${y}H${x - 5 * s}Z`} fill="#2f6b34" stroke="#173d1e" strokeWidth=".6" />;

  return (
    <>
      <Stage>
        <defs>
          <linearGradient id="c13w-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6db7e8" /><stop offset="1" stopColor="#e6f6fd" /></linearGradient>
          <linearGradient id="c13w-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b7e3f2" /><stop offset="1" stopColor="#2f86bd" /></linearGradient>
          <linearGradient id="c13w-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c3cbd3" /><stop offset="1" stopColor="#5d6b70" /></linearGradient>
        </defs>

        <g {...lit("scene")}>
          <rect width="560" height="300" fill="url(#c13w-sky)" />
          <path d="M0 150L60 128L130 150L200 135L270 160H0Z" fill="#9db8c9" />
          <path d="M170 195L245 125L272 135L318 80L340 92L362 55L392 98L410 90L450 140L480 130L560 195Z" fill="url(#c13w-rock)" stroke="#48555c" />
          <path d="M362 55L392 98L410 90L450 140L480 130L560 195H420L385 130Z" fill="#000" opacity=".18" />
          <path d="M362 55L338 93L350 90L354 112L366 92L378 118L383 96L392 98ZM318 80L300 101L314 98L321 112L328 95L340 92Z" fill="#fff" />
          <path d="M362 70L345 130L325 165M362 70L385 135L430 180M318 90L285 150M450 140L470 185" fill="none" stroke="#48555c" strokeWidth="1.2" />
          <path d="M150 185Q300 160 560 180V225Q280 250 150 215Z" fill="#8dbb45" />
          {/* cut-away layers */}
          <path d="M0 207Q280 245 560 215V300H0Z" fill="#6e4526" />
          <path d="M0 218Q280 256 560 226V300H0Z" fill="#c99a52" />
          <path d="M0 240Q280 272 560 244V300H0Z" fill="#a9793f" />
          <path d="M0 262Q280 292 560 262V300H0Z" fill="#4a4a48" />
          {Array.from({ length: 90 }, (_, k) => <ellipse key={k} cx={(k * 41) % 560} cy={281 + ((k * 7) % 18)} rx={5 + (k % 4)} ry="4" fill={["#8a8a86", "#6d6d69", "#a19d94"][k % 3]} stroke="#2e2e2c" />)}
          {Array.from({ length: 70 }, (_, k) => <circle key={k} cx={(k * 53) % 560} cy={238 + ((k * 11) % 28)} r="1.3" fill="#6e4526" />)}
        </g>

        {/* sun, sea and fish: the heat source and the water that evaporates */}
        <g {...lit("Evaporation")}>
          <circle cx="530" cy="28" r="26" fill="#fde68a" opacity=".5" /><circle cx="530" cy="28" r="14" fill="#facc15" />
          <path d="M0 160Q120 150 215 175Q190 190 240 200Q170 222 0 208Z" fill="url(#c13w-sea)" />
          <path d="M20 172q8 -4 16 0t16 0M120 178q8 -4 16 0t16 0" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
          <Fish x={78} y={190} s={0.5} color="#f59e0b" />
          <Fish x={150} y={194} s={0.45} flip color="#ef6c3c" />
          {arrow("M40 168C30 120 60 85 112 66", is("Evaporation"))}
          {label(104, 112, "Evaporation")}
        </g>

        <g {...lit("Condensation")}>
          {[[150, 52, 0.7], [300, 42, 1.1]].map(([x, y, s]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" stroke="#b6cde0">
              <path d="M-55 14Q-72 -4 -40 -8Q-38 -32 -10 -24Q8 -46 32 -24Q62 -28 56 -4Q72 14 44 16H-42Z" />
            </g>
          ))}
          {arrow("M196 50C214 36 228 34 242 40", is("Condensation"))}
          {label(190, 14, "Condensation")}
        </g>

        <g {...lit("Precipitation")}>
          {Array.from({ length: 36 }, (_, k) => <path key={k} className="c13-flow" d={`M${268 + (k % 12) * 11} ${62 + Math.floor(k / 12) * 20 + (k % 3) * 4}l-4 13`} stroke="#3567b5" strokeWidth="1.5" />)}
          {arrow("M372 36C470 30 520 80 520 166", is("Precipitation"))}
          {label(440, 100, "Precipitation")}
        </g>

        <g {...lit("Transpiration")}>
          {Array.from({ length: 22 }, (_, k) => pine(150 + k * 6, 186 - (k % 3) * 4, 0.8 + (k % 2) * 0.3))}
          {arrow("M215 170C210 150 220 135 215 110", is("Transpiration"))}
          {label(215, 92, "Transpiration")}
        </g>

        <g {...lit("Surface run-off")}>
          <path d="M360 118C350 150 390 165 355 185S290 195 215 190L205 200C290 212 355 208 375 192S372 150 364 118Z" fill="#6fc3e6" stroke="#2f86bd" />
          {[[280, 214, 24], [430, 205, 18], [460, 222, 14]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry="4" fill="#6fc3e6" />)}
          {label(430, 190, "Run-off")}
        </g>

        <g {...lit("Infiltration")}>
          {[120, 180, 300, 360, 430, 480].map((x) => <path key={x} className="c13-flow" d={`M${x} 228V258M${x - 4} 252l4 7l4 -7`} fill="none" stroke="#dff4ff" strokeWidth="2.5" />)}
        </g>

        <g {...lit("Groundwater")}>
          <path d="M60 256Q150 252 250 265T500 254Q450 280 300 284T60 256Z" fill="#6cc4ea" stroke="#2f86bd" />
          {label(280, 276, "Groundwater")}
        </g>
      </Stage>
      <Chips items={WATER.map((w) => w[0])} v={i} set={(n) => set(n === i ? null : n)} />
      <Read h={name || "Water cycle"}>{text}</Read>
    </>
  );
}

/* ======================================================================
   3. Climate and water
   ====================================================================== */
function Climate() {
  const [v, set] = useState(0);
  const hot = v === 1;
  const ease = { transition: "all 1s ease" };
  const label = (x, y, t) => (
    <g key={t}>
      <rect x={x - 56} y={y - 12} width="112" height="22" rx="11" fill="#0f172a" opacity=".85" />
      <text x={x} y={y + 3} style={{ fill: "#fff", fontSize: 11 }}>{t}</text>
    </g>
  );
  return (
    <>
      <Stage>
        <defs>
          <linearGradient id="c13k-cool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e7fe0" /><stop offset="1" stopColor="#d9f3ff" /></linearGradient>
          <linearGradient id="c13k-hot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4a6e" /><stop offset="1" stopColor="#ffc178" /></linearGradient>
          <linearGradient id="c13k-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#35d0e8" /><stop offset="1" stopColor="#075a9c" /></linearGradient>
        </defs>

        <rect width="560" height="300" fill="url(#c13k-cool)" />
        <rect width="560" height="300" fill="url(#c13k-hot)" style={{ ...ease, opacity: hot ? 1 : 0 }} />
        <circle cx="300" cy="40" r={hot ? 38 : 27} fill={hot ? "#ff8a3d" : "#fff3a8"} opacity=".5" style={ease} />
        <circle cx="300" cy="40" r={hot ? 22 : 16} fill={hot ? "#ff6b1f" : "#ffd21f"} style={ease} />

        {/* mountain and glacier */}
        <path d="M0 215L130 50L285 220Z" fill="#76675c" />
        <path d="M130 50L285 220H185L165 130Z" fill="#000" opacity=".2" />
        <path d={hot ? "M130 50L117 67L126 64L133 74L141 65L147 69Z" : "M130 50L85 107L110 100L126 130L145 103L163 120L190 116Z"} fill="#fff" style={ease} />
        <path d={hot ? "M133 72C128 130 175 165 225 195S300 225 350 232" : "M126 128C130 155 175 170 225 195S300 225 350 232"} fill="none" stroke="#4fc3f7" strokeWidth={hot ? 14 : 6} strokeLinecap="round" style={ease} />

        {/* land */}
        <path d="M0 195Q120 172 240 205T370 232V300H0Z" fill={hot ? "#b08a45" : "#5fae3c"} style={ease} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <g key={k} transform={`translate(${22 + k * 27} ${232 + (k % 2) * 10})`} stroke={hot ? "#7a5a22" : "#ffe36b"} strokeWidth="3" fill="none">
            <path d={hot ? "M0 16Q2 6 10 8M0 16Q-3 8 -9 11" : "M0 16V-6M0 4L-7 -4M0 4L7 -4M0 -6L-6 -13M0 -6L6 -13"} />
          </g>
        ))}
        {hot && <path d="M20 266l14 10l-4 12M80 262l18 14l14 -4M150 270l-8 14l10 10" fill="none" stroke="#5c3b16" strokeWidth="2" />}

        {/* sea and city */}
        <path d="M340 262H560V300H362Z" fill="#c9a66b" />
        {[[405, 70], [443, 95], [481, 60], [519, 82]].map(([x, h]) => (
          <g key={x}>
            <rect x={x} y={245 - h} width="30" height={h + 20} rx="2" fill="#44546a" />
            {[0, 1, 2, 3].map((r) => <rect key={r} x={x + 7} y={253 - h + r * 14} width="16" height="6" fill="#ffe58a" />)}
          </g>
        ))}

        {/* water: one flat surface that moves up */}
        <rect x="350" y="245" width="210" height="55" fill="url(#c13k-sea)" opacity=".85"
          style={{ transition: "transform 1.2s ease", transformOrigin: "0 300px", transform: hot ? "scaleY(1.5)" : "scaleY(1)" }} />
        <g style={{ ...ease, transform: hot ? "translateY(-28px)" : "none" }}>
          <path d="M350 245q13 -6 26 0t26 0t26 0t26 0t26 0t26 0t26 0t28 0" fill="none" stroke="#fff" strokeWidth="2.5" />
        </g>

        {/* old level and rise marker */}
        <path d="M350 245H560" stroke="#fde047" strokeWidth="2" strokeDasharray="6 5" />
        <text x="375" y="261" style={{ fill: "#fff", fontSize: 10 }}>Old level</text>
        <g style={{ ...ease, opacity: hot ? 1 : 0 }}>
          <path d="M366 243V220M360 228L366 219L372 228" fill="none" stroke="#fde047" strokeWidth="3" />
          <text x="375" y="208" style={{ fill: "#fff", fontSize: 10 }}>New level</text>
        </g>

        {/* clouds and rain */}
        <g transform={`translate(430 62) scale(${hot ? 1.6 : 0.8})`} fill={hot ? "#4b5563" : "#fff"}>
          <ellipse rx="45" ry="13" /><circle cx="-16" cy="-9" r="17" /><circle cx="12" cy="-15" r="23" />
        </g>
        {Array.from({ length: hot ? 30 : 5 }, (_, k) => (
          <path key={k} className="c13-flow" d={`M${385 + (k % 10) * 12} ${84 + Math.floor(k / 10) * 26}l-6 16`} stroke="#dbeafe" strokeWidth="2.5" />
        ))}

        {hot
          ? [label(125, 28, "Glacier melts"), label(465, 20, "Heavier rain"), label(75, 205, "Drought"), label(470, 282, "Sea level rises")]
          : [label(125, 28, "Glacier"), label(465, 20, "Normal rain"), label(75, 205, "Healthy crops"), label(470, 282, "Stable sea")]}
      </Stage>
      <Chips items={["Balanced climate", "Warmer climate"]} v={v} set={set} />
      <Read h={hot ? "Global warming disturbs the water cycle" : "A linked system"}>
        {hot
          ? "Warmer air holds more moisture, bringing heavier rain in some places and droughts in others. Melting glaciers raise rivers and sea level, threatening Mumbai and Chennai. Intense bursts of rain increase run-off and soil erosion, reduce groundwater recharge and make farming harder in dry months."
          : "The water cycle links the cryosphere (glaciers), hydrosphere, atmosphere (moisture), geosphere (soil) and biosphere (crops and fisheries)."}
      </Read>
    </>
  );
}

/* ======================================================================
   4. Carbon cycle: fast
   ====================================================================== */
const CARBON = [
  ["CO₂ in air", "The atmosphere holds only about 1% of global carbon."],
  ["Absorption", "Ocean and air exchange CO₂ continuously. About 71% of global carbon is in oceans."],
  ["Decomposition", "Dead organisms are broken down and CO₂ returns to the air."],
  ["Photosynthesis", "Plants use sunlight to change CO₂ into glucose."],
  ["Respiration", "Plants and animals release CO₂ back into the air."],
  ["Combustion", "Burning fossil fuels such as coal, oil and gas releases CO₂ very quickly."],
  ["Plankton", "Phytoplankton use CO₂ for photosynthesis. Some marine organisms make shells that sink and store carbon."],
];

function Carbon() {
  const [i, set] = useState(null);
  const [name, text] = i === null ? [null, "Tap a process to highlight it."] : CARBON[i];
  const is = (n) => name === n;
  const ALL = CARBON.map((c) => c[0]);
  /* a group lights up when the tapped process needs it, otherwise it dims */
  const lit = (...ids) => ({ style: { filter: !name ? "none" : ids.includes(name) ? "saturate(1.25) drop-shadow(0 0 4px #fde047)" : "brightness(.55) saturate(.5)", transition: "filter .4s" } });

  return (
    <>
      <Read h="Carbon: backbone of life">Every protein, carbohydrate, fat and DNA molecule contains carbon. It is stored as CO₂ gas, in living things (about 49% of dry weight), carbonate rocks, coal, oil, dissolved CO₂ and marine shells.</Read>
      <Stage>
        <defs>
          <linearGradient id="c13c-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fa8dc" /><stop offset="1" stopColor="#eef6e6" /></linearGradient>
          <linearGradient id="c13c-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fdcec" /><stop offset="1" stopColor="#14668f" /></linearGradient>
          <clipPath id="c13c-dome"><path d="M330 292Q415 205 500 292Z" /></clipPath>
        </defs>

        {/* sky, hills and grassy land */}
        <g {...lit("scene")}>
          <rect width="560" height="300" fill="url(#c13c-sky)" />
          <path d="M0 150L70 122L150 148L240 126L330 152L420 130L560 150V190H0Z" fill="#8fb0bd" />
          <path d="M170 190Q300 166 560 182V300H170Z" fill="#78ab48" />
          {Array.from({ length: 26 }, (_, k) => <path key={k} d={`M${180 + k * 14} ${190 - (k % 3)}q1 -7 3 -9M${183 + k * 14} ${190 - (k % 3)}q0 -6 -2 -9`} stroke="#3f7a2c" strokeWidth="1.5" fill="none" />)}
        </g>

        {/* the sea with live fish */}
        <g {...lit("Absorption", "Plankton", "Decomposition")}>
          <path d="M0 152H176Q168 178 190 200L118 300H0Z" fill="url(#c13c-sea)" />
          <path d="M0 152H176" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
          <path d="M14 160q8 -4 16 0t16 0M110 162q8 -4 16 0t16 0" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" />
          <Fish x={128} y={176} s={0.7} color="#f59e0b" />
          <Fish x={146} y={230} s={0.6} flip color="#ef6c3c" />
        </g>

        {/* soil and rock layers */}
        <g {...lit("scene")}>
          <path d="M90 300Q165 214 250 212Q400 200 560 208V300Z" fill="#7a5a3c" />
          <path d="M150 300Q230 238 330 236Q450 222 560 232V300Z" fill="#9a9a94" />
          <path d="M190 300Q270 252 350 250Q460 236 560 248V300Z" fill="#d2a650" />
          <path d="M230 300Q310 266 380 266Q470 254 560 268V300Z" fill="#26262a" />
          {Array.from({ length: 22 }, (_, k) => <ellipse key={k} cx={150 + ((k * 43) % 400)} cy={220 + ((k * 11) % 12)} rx={3 + (k % 3)} ry="2.5" fill={k % 2 ? "#a08a6a" : "#5e4630"} />)}
        </g>

        {/* plankton and shells that sink to the sea floor */}
        <g {...lit("Plankton")}>
          {Array.from({ length: 14 }, (_, k) => <circle key={k} cx={20 + (k * 17) % 66} cy={248 + (k * 7) % 16} r="3.2" fill="#a3e635" stroke="#3f6212" />)}
          {[0, 1, 2].map((k) => (
            <path key={k} d="M0 0Q6 -9 12 0Z" fill="#f8fafc" stroke="#64748b">
              <animateTransform attributeName="transform" type="translate" values={`${24 + k * 22} 262;${24 + k * 22} 292`} dur="3s" begin={`${-k}s`} repeatCount="indefinite" />
            </path>
          ))}
          <Pill x={50} y={230} w={62} t="Plankton" />
        </g>

        {/* decomposition: a dead fish in the sea and a rotting log on land */}
        <g {...lit("Decomposition")}>
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={108 + (k % 2) * 5} cy="268" r="3" fill="#e0f2fe" stroke="#7dd3fc">
              <animate attributeName="cy" values="268;160" dur="3.6s" begin={`${-k * 1.2}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0" dur="3.6s" begin={`${-k * 1.2}s`} repeatCount="indefinite" />
            </circle>
          ))}
          <Fish x={108} y={277} s={0.9} dead />
          {[[94, 283], [122, 284], [100, 271]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="1.6" fill="#a3e635" />)}
          <g transform="translate(192 196)">
            <rect x="0" y="0" width="46" height="11" rx="5" fill="#6b4a2b" stroke="#3b2a18" />
            <ellipse cx="46" cy="5.5" rx="3.5" ry="5.5" fill="#c99a62" stroke="#3b2a18" />
            <path d="M12 0q3 -7 8 0M28 0q3 -9 9 0" fill="#e7dcc5" stroke="#8b7d62" strokeWidth=".8" />
            <g><rect x="3" y="-8" width="2.4" height="8" fill="#f5efe4" /><path d="M-2 -8Q4 -18 10 -8Z" fill="#dc2626" /><circle cx="3" cy="-11" r="1.2" fill="#fff" /></g>
            <g><rect x="38" y="-6" width="2" height="6" fill="#f5efe4" /><path d="M34 -6Q39 -14 44 -6Z" fill="#dc2626" /><circle cx="39" cy="-9" r="1" fill="#fff" /></g>
          </g>
          <Flow d="M214 192C176 152 174 92 226 52" on={is("Decomposition")} />
          <Pill x={128} y={118} w={92} t="Decomposition" />
          <Pill x={152} y={258} w={66} t="Dead fish" />
        </g>

        {/* photosynthesis: sun, tree, roots */}
        <g {...lit("Photosynthesis")}>
          <circle cx="525" cy="30" r="26" fill="#fde68a" opacity=".5" /><circle cx="525" cy="30" r="14" fill="#facc15" />
          <path d="M255 206q-16 14 -30 32M255 206q4 20 2 36M255 206q22 10 38 26" fill="none" stroke="#4a2f16" strokeWidth="2.2" opacity=".8" />
          <Tree x={255} y={206} />
          <Flow d="M262 50C264 72 258 90 257 104" on={is("Photosynthesis")} />
          <Pill x={259} y={80} w={88} t="Photosynthesis" />
        </g>

        {/* respiration: the cow breathes out CO₂ */}
        <g {...lit("Respiration")}>
          <Cow x={292} y={170} s={0.75} />
          <Flow d="M318 172C346 134 346 92 330 52" on={is("Respiration")} />
          <Pill x={344} y={116} w={82} t="Respiration" />
        </g>

        {/* combustion: fire, factory, pumpjack and the oil and gas below */}
        <g {...lit("Combustion")}>
          <path d="M352 190L392 186M356 186L388 191" stroke="#5a3718" strokeWidth="3" strokeLinecap="round" />
          <g transform="translate(356 188) scale(.6) translate(-335 -188)">
            <path d="M335 188Q330 160 345 150Q345 168 355 160Q352 135 370 125Q368 150 382 155Q392 150 390 140Q405 165 390 188Z" fill="#f97316" />
            <path d="M345 188Q350 168 362 165Q362 180 375 170Q385 180 378 188Z" fill="#fde047" />
          </g>

          <Factory x={500} y={192} />
          <Smoke x={512} y={126} />
          <Smoke x={538} y={138} />

          <Pump x={446} y={160} />
          <g clipPath="url(#c13c-dome)">
            <rect x="330" y="240" width="170" height="22" fill="#e2e8f0" />
            <rect x="330" y="262" width="170" height="16" fill="#3a2312" />
            <rect x="330" y="278" width="170" height="16" fill="#3b82c4" />
            <circle cx="395" cy="256" r="2.5" fill="#fff" /><circle cx="425" cy="252" r="2" fill="#fff" /><circle cx="440" cy="258" r="2.5" fill="#fff" />
          </g>
          <path d="M330 292Q415 205 500 292Z" fill="none" stroke="#111827" strokeWidth="2" />
          <rect x="400" y="205" width="4" height="66" fill="#111827" />
          <path d="M448 256L504 244M470 270L504 270" stroke="#111827" strokeWidth="1.2" />

          <Pill x={528} y={244} w={48} t="Gas" />
          <Pill x={528} y={270} w={48} t="Oil" />
          <Pill x={452} y={222} w={100} t="Oil pump station" />
          <Pill x={285} y={286} w={44} t="Coal" />

          <Flow d="M496 108C484 58 430 32 342 30" on={is("Combustion")} />
          <Pill x={447} y={51} w={84} t="Combustion" />
        </g>

        {/* absorption: CO₂ dissolves in the ocean */}
        <g {...lit("Absorption")}>
          <Flow d="M220 22C120 14 48 64 40 176" on={is("Absorption")} />
          <Pill x={95} y={54} w={78} t="Absorption" />
          <Pill x={56} y={200} w={76} t="CO₂ in water" />
        </g>

        {/* the atmosphere box lights up for every process */}
        <g {...lit(...ALL)}>
          <rect x="220" y="10" width="120" height="38" rx="8" fill="#fff" opacity=".95" />
          <text x="280" y="26" style={{ fill: "#0f172a", fontSize: 12, textAnchor: "middle" }}>CO₂ in</text>
          <text x="280" y="41" style={{ fill: "#0f172a", fontSize: 12, textAnchor: "middle" }}>atmosphere</text>
        </g>
      </Stage>
      <Chips items={ALL} v={i} set={(n) => set(n === i ? null : n)} />
      <Read h={name || "Fast carbon cycle"}>{text}</Read>
    </>
  );
}

/* ======================================================================
   5. Carbon cycle: slow
   ====================================================================== */
const SLOW = [
  ["Today", "Plants and animals die."],
  ["Burial", "Their remains are buried under layers of sediment."],
  ["Millions of years", "Heat and pressure turn them into fossil fuels: coal, oil and natural gas."],
  ["Combustion", "Burning fuels for heating, cooking, transport and industry releases CO₂ in a very short time."],
];

function Slow() {
  const [n, set] = useState(0);
  const f = (on) => ({ style: { opacity: on ? 1 : 0, transition: "opacity 1s ease" } });
  return (
    <>
      <Stage>
        <defs>
          <linearGradient id="c13s-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7bbcee" /><stop offset="1" stopColor="#d7eefc" /></linearGradient>
          <clipPath id="c13s-dome"><path d="M300 292Q420 215 540 292Z" /></clipPath>
        </defs>
        <rect width="560" height="300" fill="url(#c13s-sky)" />
        <circle cx="60" cy="40" r="26" fill="#fde68a" opacity=".5" /><circle cx="60" cy="40" r="14" fill="#facc15" />

        {/* sediment piles up on top of the old surface */}
        <g {...f(n >= 1)}>
          <rect y="100" width="560" height="22" fill="#6b8f3f" />
          <rect y="122" width="560" height="30" fill="#8a6a3f" />
          <rect y="152" width="560" height="40" fill="#b99863" />
          <path d="M0 136Q140 130 280 138T560 134M0 170Q140 164 280 172T560 168" fill="none" stroke="#000" strokeOpacity=".15" />
        </g>
        <rect y="190" width="560" height="12" style={{ fill: n === 0 ? "#6b8f3f" : "#5a4630", transition: "fill 1s" }} />
        <rect y="202" width="560" height="38" fill="#805f41" />
        <rect y="240" width="560" height="60" fill="#4a3728" />
        {Array.from({ length: 34 }, (_, k) => <ellipse key={k} cx={(k * 61) % 560} cy={208 + ((k * 13) % 80)} rx={3 + (k % 4)} ry="2.6" fill={k % 2 ? "#a08a6a" : "#3b2a1c"} opacity=".7" />)}

        {/* the living world before burial */}
        <g {...f(n === 0)}>
          <Tree x={110} y={190} s={0.9} />
          <Cow x={215} y={145} s={0.9} />
          {Array.from({ length: 14 }, (_, k) => <path key={k} d={`M${20 + k * 38} 190q1 -7 3 -9M${23 + k * 38} 190q0 -6 -2 -9`} stroke="#3f7a2c" strokeWidth="1.5" fill="none" />)}
        </g>

        {/* the dead remains: they stay put while the layers grow above them */}
        <g {...f(n <= 1)}>
          <g transform="translate(372 178)">
            <rect x="0" y="0" width="52" height="13" rx="6" fill="#6b4a2b" stroke="#3b2a18" />
            <ellipse cx="52" cy="6.5" rx="4" ry="6.5" fill="#c99a62" stroke="#3b2a18" />
          </g>
          <Bones x={446} y={172} />
        </g>
        <g {...f(n === 1)}>
          <FishBones x={340} y={262} />
        </g>

        {/* the living world on the new surface */}
        <g {...f(n >= 1)}>
          <Tree x={150} y={100} s={0.55} />
          <Cow x={250} y={72} s={0.55} />
          {Array.from({ length: 14 }, (_, k) => <path key={k} d={`M${20 + k * 38} 100q1 -7 3 -9M${23 + k * 38} 100q0 -6 -2 -9`} stroke="#3f7a2c" strokeWidth="1.5" fill="none" />)}
        </g>

        {/* heat and pressure turn remains into fossil fuels */}
        <g {...f(n >= 2)}>
          <path d="M330 190Q430 168 540 188Q430 206 330 190Z" fill="#0b0b0d" />
          <path d="M350 188Q430 176 520 187" fill="none" stroke="#6b7280" strokeWidth="1.2" opacity=".6" />
          <g clipPath="url(#c13s-dome)">
            <rect x="300" y="240" width="240" height="22" fill="#e2e8f0" />
            <rect x="300" y="262" width="240" height="16" fill="#3a2312" />
            <rect x="300" y="278" width="240" height="16" fill="#3b82c4" />
          </g>
          <path d="M300 292Q420 215 540 292Z" fill="none" stroke="#111827" strokeWidth="2" />
          <path d="M284 258L372 258M284 278L336 278" stroke="#111827" strokeWidth="1.2" />
          <Pill x={262} y={258} w={44} t="Gas" />
          <Pill x={262} y={278} w={44} t="Oil" />
          <Pill x={440} y={152} w={44} t="Coal" />
        </g>
        <g {...f(n === 2)}>
          {[60, 110].map((x) => <path key={x} d={`M${x} 112V172`} stroke="#111827" strokeWidth="3" strokeLinecap="round" fill="none" markerEnd="url(#c13-ah)" />)}
          {[60, 110].map((x) => <path key={x} d={`M${x} 298q-8 -10 0 -20t0 -20`} stroke="#dc2626" strokeWidth="3" strokeLinecap="round" fill="none" markerEnd="url(#c13-ar)" />)}
          <Pill x={190} y={140} w={74} t="Pressure" />
          <Pill x={190} y={272} w={50} t="Heat" />
        </g>

        {/* we dig it up and burn it */}
        <g {...f(n === 3)}>
          <Pump x={430} y={55} />
          <rect x="384" y="100" width="4" height="172" fill="#111827" />
          <Factory x={480} y={100} s={0.9} />
          <Smoke x={514} y={58} />
          <Pill x={440} y={24} w={96} t="CO₂ released" />
        </g>
      </Stage>
      <div className="c13-time">{SLOW.map(([t], i) => <button key={t} className={i === n ? "on" : ""} onClick={() => set(i)}>{t}</button>)}</div>
      <Read h="Slow carbon cycle">{SLOW[n][1]}</Read>
    </>
  );
}

/* ======================================================================
   6. Rising carbon dioxide
   ====================================================================== */
const CO2 = [[1960, 315], [1980, 339], [2000, 370], [2020, 414], [2025, 425]];
function Keeling() {
  const [n, set] = useState(0);
  const px = (y) => 60 + (y - 1960) * 7, py = (v) => 270 - (v - 300) * 1.8;
  return (
    <>
      <Stage>
        <rect width="560" height="300" fill="#fff" />
        <path d="M55 20V270H530" stroke="#0f172a" fill="none" />
        <polyline fill="none" stroke="#dc2626" strokeWidth="3" points={Array.from({ length: 131 }, (_, i) => {
          const y = 1960 + i / 2, k = CO2.findIndex((p) => p[0] >= y) || 1, [a, va] = CO2[k - 1], [b, vb] = CO2[k];
          return `${px(y)},${py(va + ((vb - va) * (y - a)) / (b - a) + (i % 2 ? 3 : -3))}`;
        }).join(" ")} />
        {CO2.slice(0, 4).map(([y]) => <text key={y} x={px(y) + 12} y="288">{y}</text>)}
        <circle cx={px(CO2[n][0])} cy={py(CO2[n][1])} r="7" />
        <text x="70" y="35" fill="#0f172a" textAnchor="start">CO₂ (ppm: parts per million)</text>
      </Stage>
      <Chips items={CO2.slice(0, 4).map((p) => String(p[0]))} v={n} set={set} />
      <Read h={`${CO2[n][0]}: about ${CO2[n][1]} ppm`}>The Keeling curve. Fossil fuels and deforestation raised CO₂ by about 35% since 1960. The zigzag shows Northern Hemisphere plants absorbing CO₂ each growing season.</Read>
      <div className="c13-grid">
        <Read h="Greenhouse effect">Some CO₂ keeps Earth warm enough for life. Excess traps more heat: global warming.</Read>
        <Read h="Impacts">Melting glaciers and Arctic ice, sea-level rise, extreme weather, intense monsoons and threats to farming.</Read>
        <Read h="What helps">India is rapidly increasing renewable energy, though fossil fuels still supply much of its electricity.</Read>
      </div>
    </>
  );
}

/* ======================================================================
   7. Nitrogen cycle (drawn like textbook Fig. 13.15)
   ====================================================================== */
/* [name, text, arrows that light up, boxes and pictures that light up] */
const NSTEPS = [
  ["Nitrogen fixation", "N₂ is unreactive, so it must be made soluble. Rhizobium (legume root nodules) and Azotobacter (soil) turn it into ammonia.", ["fix"], ["n2", "nh3", "soil"]],
  ["Nitrification I", "Nitrosomonas changes ammonia into nitrite.", ["nit1"], ["nh3", "no2"]],
  ["Nitrification II", "Nitrobacter changes nitrite into nitrate.", ["nit2"], ["no2", "no3"]],
  ["Assimilation", "Plants absorb nitrogen compounds to build proteins and nucleic acids. Animals get them by eating.", ["asm1", "asm2"], ["no3", "grass", "goat"]],
  ["Death and waste", "Dead matter and waste reach decomposers: bacteria and fungi.", ["dead1", "dead2"], ["goat", "grass", "dec"]],
  ["Ammonification", "Decomposers return nitrogen to the soil as ammonia.", ["amm"], ["dec", "nh3"]],
  ["Denitrification", "Pseudomonas turns some nitrates back into N₂ gas, completing the cycle.", ["den"], ["no3", "n2"]],
];
/* [path, label x, label y, label rotation, label text] */
const NARR = {
  den: ["M48 262H30V52Q30 28 54 28H203", 14, 150, -90, "Denitrification"],
  fix: ["M355 28H446Q470 28 470 52V112", 493, 62, 90, "Nitrogen fixation"],
  nit1: ["M470 143V247", 493, 196, 90, "Nitrification"],
  nit2: ["M406 262H174", 290, 284, 0, "Nitrification"],
  asm1: ["M128 249V234", 176, 243, 0, "Assimilation"],
  asm2: ["M120 150V128"],
  dead1: ["M143 98Q190 98 205 135", 200, 84, 0, "Death and waste"],
  dead2: ["M160 190Q182 184 195 166"],
  amm: ["M288 146C310 84 360 92 406 128"],
};
const NBOXES = [["n2", 280, 28, 150, "Atmospheric N₂"], ["nh3", 470, 128, 124, "Ammonia (NH₃)"], ["no2", 470, 262, 124, "Nitrite (NO₂⁻)"], ["no3", 110, 262, 124, "Nitrate (NO₃⁻)"], ["dec", 235, 150, 104, "Decomposers"]];

function Nitrogen() {
  const [n, set] = useState(null);
  const step = n === null ? null : NSTEPS[n];
  const arrOn = (id) => !!step && step[2].includes(id);
  const nodeOn = (id) => !!step && step[3].includes(id);
  const fade = (dim) => ({ opacity: dim ? 0.28 : 1, transition: "opacity .4s" });
  const lab = (x, y, r, t, on) => (
    <text x={x} y={y} transform={r ? `rotate(${r} ${x} ${y})` : undefined}
      style={{ fill: "#0f172a", fontSize: 11, fontStyle: "italic", fontWeight: on ? 800 : 500, textAnchor: "middle", stroke: "#f5f1e6", strokeWidth: 3, paintOrder: "stroke" }}>{t}</text>
  );
  const arrow = (id, extra) => {
    const [d, lx, ly, r, t] = NARR[id];
    const on = arrOn(id);
    return (
      <g key={id} style={fade(!!step && !on)}>
        <Flow d={d} on={on} mk="c13-an" w={4} color="#2f3f9e" />
        {t && lab(lx, ly, r, t, on)}
        {extra}
      </g>
    );
  };

  return (
    <>
      <Read h="Nitrogen: essential for proteins and nucleic acids">The atmosphere is its largest reservoir. The nitrogen cycle is its movement between air, soil, water and living things.</Read>
      <Stage>
        <defs>
          <radialGradient id="c13n-soil" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#a47a50" /><stop offset="1" stopColor="#4d3220" /></radialGradient>
          <path id="c13n-amm-l" d="M284 124C316 62 372 70 414 104" fill="none" />
        </defs>
        <rect width="560" height="300" fill="#f5f1e6" />

        {/* soil with a legume root and nodules (nitrogen-fixing bacteria) */}
        <g style={fade(!!step && !nodeOn("soil"))}>
          <path d="M380 188L420 143" stroke="#2f3f9e" strokeWidth="1.5" fill="none" />
          <path d="M352 178V158M352 168Q340 160 334 164M352 164Q364 156 372 160" stroke="#3f8f45" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <ellipse cx="333" cy="163" rx="6" ry="3" fill="#5aa84b" /><ellipse cx="371" cy="159" rx="6" ry="3" fill="#5aa84b" />
          <circle cx="352" cy="208" r="34" fill="url(#c13n-soil)" stroke="#5a3d24" strokeWidth="1.5" />
          <path d="M352 178V196M352 190Q338 196 332 210M352 192Q366 198 372 214M352 196Q350 214 346 228" stroke="#e8d5b0" strokeWidth="1.6" fill="none" />
          {[[334, 204], [340, 212], [370, 208], [372, 218], [350, 224]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="2.8" fill="#f3e3c3" stroke="#7a5a34" />)}
        </g>

        {/* tall grass that takes up nitrate */}
        <g style={fade(!!step && !nodeOn("grass"))}>
          {Array.from({ length: 16 }, (_, k) => {
            const x0 = 96 + k * 5, h = 56 + ((k * 37) % 30), lean = (k % 2 ? 1 : -1) * (6 + (k % 4) * 3);
            return <g key={k}>
              <path d={`M${x0} 232Q${x0 + lean / 2} ${232 - h * 0.55} ${x0 + lean} ${232 - h}`} fill="none" stroke={k % 3 ? "#5a8f3c" : "#86b04a"} strokeWidth="2.6" strokeLinecap="round" />
              <ellipse cx={x0 + lean} cy={232 - h - 3} rx="2.4" ry="5" fill="#d9cfa5" />
            </g>;
          })}
        </g>

        {/* goat grazing: realistic and facing the grass */}
        <g style={fade(!!step && !nodeOn("goat"))}>
          <ellipse cx="108" cy="118" rx="52" ry="8" fill="#6aa84f" />
          {Array.from({ length: 12 }, (_, k) => <path key={k} d={`M${62 + k * 9} 118q1 -7 3 -9`} stroke="#3f7a2c" strokeWidth="1.5" fill="none" />)}
          <Cow x={72} y={70} s={0.9} flip coat="#9a5b34" patch="#6e3b1c" shade="#5d3419" />
        </g>

        {/* arrows */}
        {["den", "fix", "nit1", "nit2", "asm1", "asm2", "dead1", "dead2"].map((id) => arrow(id))}
        {arrow("amm", (
          <text style={{ fill: "#0f172a", fontSize: 11, fontStyle: "italic", fontWeight: arrOn("amm") ? 800 : 500, textAnchor: "middle", stroke: "#f5f1e6", strokeWidth: 3, paintOrder: "stroke" }}>
            <textPath href="#c13n-amm-l" startOffset="50%">Ammonification</textPath>
          </text>
        ))}

        {/* textbook-style boxes */}
        {NBOXES.map(([id, x, y, w, t]) => {
          const on = nodeOn(id);
          return (
            <g key={id} style={fade(!!step && !on)}>
              <rect x={x - w / 2} y={y - 13} width={w} height="26" rx="4" fill={on ? "#2f3f9e" : "#fff4c9"} stroke={on ? "#1b255f" : "#8a7a3d"} strokeWidth="1.5" />
              <text x={x} y={y + 4} style={{ fill: on ? "#fff" : "#1f2937", fontSize: 12, fontStyle: "italic", textAnchor: "middle" }}>{t}</text>
            </g>
          );
        })}
      </Stage>
      <Chips items={NSTEPS.map((s) => s[0])} v={n} set={(k) => set(k === n ? null : k)} />
      <Read h={step ? step[0] : "Nitrogen cycle"}>{step ? step[1] : "Tap a step to follow nitrogen around the cycle."}</Read>
    </>
  );
}

/* ======================================================================
   8. Nitrogen: ready to go beyond
   ====================================================================== */
function Flip({ cards }) {
  const [open, set] = useState(null);
  return (
    <div className="c13-grid">
      {cards.map(([q, a], i) => (
        <button key={q} className="c13-card" onClick={() => set(open === i ? null : i)}>
          <b>{open === i ? "Answer" : "Tap to flip"}</b><span>{open === i ? a : q}</span>
        </button>
      ))}
    </div>
  );
}
const Beyond = () => (
  <>
    <Read h="Nitrogen: essential for proteins and nucleic acids">The atmosphere is its largest reservoir. The nitrogen cycle is its movement between air, soil, water and living things.</Read>
    <Flip cards={[
      ["⚡ What can lightning do?", "It fixes a tiny amount of N₂ into nitrogen oxides."],
      ["🏭 What is the Haber-Bosch process?", "An early 1900s method of making ammonia from N₂. It produces most fertilisers used today."],
      ["🌾 Why 'Bread from Air'?", "It revolutionised farming, enabled India's Green Revolution and feeds billions. Over half the nitrogen in our bodies comes from it."],
      ["⚠️ What is the cost?", "It uses about 1–2% of global energy, and overusing fertilisers degrades soil and water."],
    ]} />
  </>
);

/* ======================================================================
   9. Oxygen cycle (drawn like textbook Fig. 13.16)
   ====================================================================== */
const OXY = [
  ["Photosynthesis", "Plants use sunlight, water and CO₂ to make glucose and release O₂."],
  ["Plant respiration", "Plants also use O₂ to release energy from food, and give out CO₂."],
  ["Animal respiration", "Animals breathe in O₂ and breathe out CO₂."],
  ["Industrial combustion", "Burning fuels in industry uses up O₂ and releases CO₂."],
];

function Oxygen() {
  const [i, set] = useState(null);
  const [name, text] = i === null ? [null, "The balance of production and consumption circulates O₂ between air, land, oceans and organisms. Tap a process to follow it."] : OXY[i];
  const is = (n) => name === n;
  const ALL = OXY.map((o) => o[0]);
  const lit = (...ids) => ({ style: { filter: !name ? "none" : ids.includes(name) ? "saturate(1.25) drop-shadow(0 0 4px #fde047)" : "brightness(.55) saturate(.5)", transition: "filter .4s" } });

  return (
    <>
      <Read h="Oxygen: about 21% of the atmosphere">Part of carbohydrates, proteins, nucleic acids and fats. It is also combined in crust oxides and minerals, and in CO₂.</Read>
      <Stage>
        <defs>
          <linearGradient id="c13o-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5aa9e6" /><stop offset="1" stopColor="#dcefff" /></linearGradient>
          <linearGradient id="c13o-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8cc152" /><stop offset="1" stopColor="#3f7a2c" /></linearGradient>
        </defs>

        <g {...lit("scene")}>
          <rect width="560" height="300" fill="url(#c13o-sky)" />
          <path d="M0 170L60 118L100 140L170 84L250 150L330 100L420 152L500 120L560 150V210H0Z" fill="#9db8c9" />
          <path d="M0 190L90 130L150 160L220 100L300 168L380 128L470 175L560 140V215H0Z" fill="#6f8b9c" />
          <path d="M170 84L156 104L166 100L172 110L180 99L188 106ZM220 100L208 117L216 113L222 121L229 112L236 118ZM330 100L318 118L326 114L332 122L340 113L346 119Z" fill="#fff" />
          <path d="M0 200Q140 186 300 198T560 194V300H0Z" fill="url(#c13o-grass)" />
          <path d="M0 262Q280 246 560 262V300H0Z" fill="#3c6b2a" />
          {Array.from({ length: 30 }, (_, k) => <path key={k} d={`M${14 + k * 19} ${236 + (k % 4) * 12}q1 -7 3 -9M${17 + k * 19} ${236 + (k % 4) * 12}q0 -6 -2 -9`} stroke="#2f5f22" strokeWidth="1.6" fill="none" />)}
        </g>

        {/* industry */}
        <g {...lit("Industrial combustion")}>
          <Factory x={30} y={216} s={1.1} />
          <Smoke x={71} y={150} />
          <Flow d="M205 30C110 24 46 66 44 138" on={is("Industrial combustion")} />
          <Pill x={90} y={55} w={128} t="Industrial combustion" />
        </g>

        {/* tree */}
        <g {...lit("Plant respiration", "Photosynthesis")}>
          <Tree x={480} y={232} s={1.4} />
        </g>

        {/* cow */}
        <g {...lit("Animal respiration")}>
          <Cow x={190} y={178} s={1} />
          <Flow d="M258 44C262 96 238 140 228 182" on={is("Animal respiration")} />
          <Pill x={248} y={117} w={116} t="Animal respiration" />
        </g>

        {/* CO₂ made by industry and animals, taken up by plants */}
        <g {...lit("Industrial combustion", "Photosynthesis")}>
          <Flow d="M94 226C190 268 340 270 460 238" on={is("Industrial combustion") || is("Photosynthesis")} />
          <Pill x={268} y={260} w={44} t="CO₂" />
        </g>
        <g {...lit("Animal respiration", "Photosynthesis")}>
          <Flow d="M274 202C340 214 400 218 464 212" on={is("Animal respiration") || is("Photosynthesis")} />
          <Pill x={370} y={214} w={44} t="CO₂" />
        </g>

        <g {...lit("Plant respiration")}>
          <Flow d="M330 42C362 62 400 90 434 118" on={is("Plant respiration")} />
          <Pill x={381} y={77} w={112} t="Plant respiration" />
        </g>

        <g {...lit("Photosynthesis")}>
          <circle cx="532" cy="30" r="24" fill="#fde68a" opacity=".5" /><circle cx="532" cy="30" r="13" fill="#facc15" />
          <Flow d="M470 92C472 34 424 16 357 28" on={is("Photosynthesis")} />
          <Pill x={440} y={34} w={100} t="Photosynthesis" />
        </g>

        <g {...lit(...ALL)}>
          <rect x="205" y="15" width="150" height="28" rx="8" fill="#fff" opacity=".96" />
          <text x="280" y="33" style={{ fill: "#0f172a", fontSize: 12, textAnchor: "middle" }}>O₂ in the atmosphere</text>
        </g>
      </Stage>
      <Chips items={ALL} v={i} set={(n) => set(n === i ? null : n)} />
      <Read h={name || "Oxygen cycle"}>{text}</Read>
    </>
  );
}

/* ======================================================================
   10. Pause and ponder
   ====================================================================== */
const Ponder = () => (
  <Flip cards={[
    ["4. The CO₂ dissolved in the ocean is disturbed when global temperature rises. What happens to marine life?", "Warmer water holds less dissolved gas, while extra CO₂ in the air makes oceans more acidic. Shell-forming organisms struggle, affecting food chains."],
    ["5. What if biogeochemical cycles were disrupted and stopped? Give examples.", "Nutrients would not be recycled. Plants would run short of CO₂ and nitrates, animals of food and O₂, and fresh water would not be renewed."],
  ]} />
);

const SLIDES = [["Biogeochemical cycles", Intro], ["Water cycle", Water], ["Climate and water", Climate], ["Carbon cycle: fast", Carbon], ["Carbon cycle: slow", Slow], ["Rising carbon dioxide", Keeling], ["Nitrogen cycle", Nitrogen], ["Nitrogen: ready to go beyond", Beyond], ["Oxygen cycle", Oxygen], ["Pause and ponder", Ponder]];

export default function Cycles133() {
  const [i, set] = useState(0);
  const [title, Slide] = SLIDES[i];
  return (
    <div className="c13-page">
      <h1><span>13.3</span>Biogeochemical Cycles</h1>
      <nav>{SLIDES.map(([t], n) => <button key={t} aria-label={t} className={n === i ? "on" : ""} onClick={() => set(n)} />)}</nav>
      <h2>{title}</h2>
      <main key={i}><Slide /></main>
      <footer>
        <button className="c13-btn" disabled={i === 0} onClick={() => set(i - 1)}>Back</button>
        <button className="c13-btn" disabled={i === SLIDES.length - 1} onClick={() => set(i + 1)}>Next</button>
      </footer>
    </div>
  );
}