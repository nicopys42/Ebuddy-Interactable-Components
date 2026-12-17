import { useEffect, useRef, useState } from "react";
import "./13.2 Earth.css";

/* ---------- helpers ---------- */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const A = rgb(a), B = rgb(b);
  return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t, 0, 1))).toString(16).padStart(2, "0")).join("");
};
const smooth = (pts, n = 2) => {            // Chaikin corner cutting: turns a few points into a soft curve
  let p = pts;
  for (let k = 0; k < n; k++) {
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1];
      q.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    q.push(p[p.length - 1]);
    p = q;
  }
  return p;
};

/* an animated flowing arrow along any list of points */
function Flow({ pts, c = "#fff", w = 4, op = 1, glow = false, head = true }) {
  const n = pts.length, tip = pts[n - 1], s = 7 + w * 1.4;
  const keep = pts.filter((p) => Math.hypot(p[0] - tip[0], p[1] - tip[1]) > s * 0.9);
  const ref = keep.length ? keep[keep.length - 1] : pts[0];
  const a = Math.atan2(tip[1] - ref[1], tip[0] - ref[0]);
  const base = [tip[0] - s * 0.85 * Math.cos(a), tip[1] - s * 0.85 * Math.sin(a)];
  const hp = (d) => `${tip[0] - s * Math.cos(a + d)},${tip[1] - s * Math.sin(a + d)}`;
  const line = (head ? [...keep, base] : pts).map((p) => p.join(",")).join(" ");
  return (
    <g opacity={op} className={glow ? "w13-glow" : undefined}>
      <polyline className="w13-flow" points={line} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" />
      {head && <polygon points={`${tip[0]},${tip[1]} ${hp(0.45)} ${hp(-0.45)}`} fill={c} />}
    </g>
  );
}

/* ---------- small interface pieces ---------- */
const Stage = ({ children, h = 260 }) => (
  <div className="w13-stage"><svg viewBox={`0 0 560 ${h}`} role="img">{children}</svg></div>
);
const Seg = ({ items, value, set }) => (
  <div className="w13-seg">
    {items.map((t, i) => <button key={t} className={value === i ? "on" : ""} onClick={() => set(i)}>{t}</button>)}
  </div>
);
const Quick = ({ items, set }) => (
  <div className="w13-quick">
    {items.map(([t, v]) => <button key={t} onClick={() => set(v)}>{t}</button>)}
  </div>
);
const Dial = ({ label, value, set, min = 0, max = 100, step = 1, fmt = (v) => v, lo, hi }) => (
  <label className="w13-dial">
    <span className="w13-dial-top"><b>{label}</b><output>{fmt(value)}</output></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)}
      style={{ "--p": ((value - min) / (max - min)) * 100 + "%" }} />
    {(lo || hi) && <span className="w13-dial-ends"><i>{lo}</i><i>{hi}</i></span>}
  </label>
);
const Read = ({ k, children }) => <div className="w13-read"><span>{k}</span><p>{children}</p></div>;
const Idea = ({ h, children }) => <div className="w13-idea"><b>{h}</b><span>{children}</span></div>;
const Steps = ({ n, set, total, next, last }) => (
  <div className="w13-steps" style={{ display: "flex", justifyContent: "flex-end" }}>
    <button className="w13-btn" onClick={() => set((n + 1) % total)}>{n < total - 1 ? next : last}</button>
  </div>
);

/* =====================================================================
   1  Heat makes pressure, pressure makes wind
   ===================================================================== */
function Heat() {
  const [h, setH] = useState(55);
  const k = h / 100, on = h > 6, w = 2 + 7 * k, durN = 7 - 5 * k;
  const LOOP = "M170 200H395Q425 200 425 170V95Q425 65 395 65H170Q140 65 140 95V170Q140 200 170 200Z";
  return (
    <>
      <Stage>
        <defs>
          <linearGradient id="w13h-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b8fd9" /><stop offset="1" stopColor="#cfe9fa" /></linearGradient>
          <radialGradient id="w13h-sun"><stop offset="0" stopColor="#fff7c2" /><stop offset=".5" stopColor="#fde047" /><stop offset="1" stopColor="#fde047" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="560" height="215" fill="url(#w13h-sky)" />
        <circle cx="440" cy="38" r={30 + 34 * k} fill="url(#w13h-sun)" opacity={0.5 + 0.5 * k} />
        <circle cx="440" cy="38" r="15" fill="#fde047" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i * Math.PI) / 5, r1 = 22, r2 = 26 + 20 * k;
          return <line key={i} x1={440 + r1 * Math.cos(a)} y1={38 + r1 * Math.sin(a)} x2={440 + r2 * Math.cos(a)} y2={38 + r2 * Math.sin(a)} stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" opacity={0.35 + 0.6 * k} />;
        })}
        <rect y="215" width="280" height="45" fill="#5fae8e" />
        <rect x="280" y="215" width="280" height="45" fill={mix("#d9c89a", "#f08a3c", k)} />
        {k > 0.25 && [350, 390, 430].map((x, i) => (
          <path key={x} d={`M${x} ${208 - i * 8}q5 -5 10 0t10 0t10 0t10 0t10 0`} stroke="#fff" strokeWidth="2" fill="none" opacity={(k - 0.2) * 0.9} />
        ))}
        {on && <>
          <path d={LOOP} fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="2" strokeDasharray="3 6" />
          <Flow pts={[[150, 200], [395, 200]]} c="#7dd3fc" w={w} />
          <Flow pts={[[425, 190], [425, 78]]} c="#fb923c" w={w} />
          <Flow pts={[[410, 65], [160, 65]]} c="#fcd34d" w={w} />
          <Flow pts={[[140, 78], [140, 190]]} c="#93c5fd" w={w} />
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} r="3.4" fill="#fff" opacity=".9">
              <animateMotion dur={durN.toFixed(2) + "s"} begin={`-${((i * durN) / 9).toFixed(2)}s`} repeatCount="indefinite" path={LOOP} />
            </circle>
          ))}
          <text x="440" y="130">Warm air rises</text>
          <text x="126" y="130" textAnchor="end">Cool air sinks</text>
          <text x="280" y="55" textAnchor="middle" className="sm">Air returns high up</text>
          <text x="280" y="182" textAnchor="middle" className="sm">Wind: from high to low pressure</text>
          <g><rect x="92" y="219" width="96" height="18" rx="9" fill="#0ea5e9" /><text x="140" y="232" textAnchor="middle" className="sm ns">High pressure</text></g>
          <g><rect x="372" y="219" width="96" height="18" rx="9" fill="#f59e0b" /><text x="420" y="232" textAnchor="middle" className="sm ns">Low pressure</text></g>
        </>}
        <text x="140" y="253" textAnchor="middle">Cool ground</text>
        <text x="420" y="253" textAnchor="middle">Heated ground</text>
      </Stage>
      <Dial label="Extra heating on the right" value={h} set={setH} fmt={(v) => v + "%"} lo="Both sides equal" hi="Strong Sun" />
      <Read k="WHAT IS HAPPENING">
        {on
          ? <>Air over the heated ground warms and rises, so the pressure at the surface there falls. Cooler, denser air flows in from the high pressure side. That moving air is <b>wind</b>.</>
          : <>Both sides are equally warm, so there is no pressure difference and no wind. Drag the dial to heat the right-hand ground.</>}
      </Read>
      <div className="w13-scales">
        <span><i style={{ background: "#38bdf8" }} />Valley and mountain breeze</span>
        <span><i style={{ background: "#fbbf24" }} />Planetary winds</span>
        <span><i style={{ background: "#34d399" }} />Ocean currents</span>
      </div>
      <Idea h="Land and sea breezes">Land and water heat unevenly. By day, land warms faster, so a sea breeze blows from sea to land. At night, land cools faster, so a land breeze blows from land to sea.</Idea>
      <Idea h="One idea, many scales">Uneven heating makes a pressure difference, and air moves from high to low pressure. Winds then drag ocean water along, so the same idea explains all three.</Idea>
    </>
  );
}

/* =====================================================================
   2  Valley and mountain breeze
   ===================================================================== */

const LEFT = "M0 66L22 60L40 42L54 30L66 46L80 50L96 68L108 84L126 96L138 116L152 132L170 150L184 172L202 192L232 214L250 260H0Z";
const PINES = [[30,92],[44,100],[62,88],[74,106],[92,112],[52,126],[84,134],[108,132],[122,148],[98,160],[70,158],[136,164],[150,178],[118,184],[164,192],[88,192],[46,184],[134,204],[180,206],[62,216]];
const TIMES = [
  { sky: ["#6f9fd8", "#ffd2a1"], shade: 0.12, mode: 0, sun: [70, 70] },
  { sky: ["#2f80d0", "#d6eefc"], shade: 0, mode: 1, sun: [280, 36] },
  { sky: ["#4b4f8f", "#f59e6b"], shade: 0.3, mode: 0, sun: [490, 72] },
  { sky: ["#050a1c", "#1d2c55"], shade: 0.55, mode: -1, sun: [280, 36] },
];
const STARS = [[40,18],[120,30],[190,14],[245,48],[330,20],[390,42],[455,14],[525,32],[300,70],[160,60]];

function Valley() {
  const [time, setTime] = useState(1);
  const { sky, shade, mode, sun } = TIMES[time];
  const night = time === 3;
  const up = mode === 1;
  const slope = smooth([[222,198],[190,160],[158,120],[124,82],[96,50]], 3);
  const path = up ? slope : [...slope].reverse();
  const flip = (p) => p.map(([x, y]) => [560 - x, y]);
  return (
    <>
      <Stage>
        <defs>
          <linearGradient id="w13v-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
          <linearGradient id="w13v-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8d8a86" /><stop offset=".35" stopColor="#6f7a52" /><stop offset="1" stopColor="#2c4a2b" /></linearGradient>
          <linearGradient id="w13v-field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fae55" /><stop offset="1" stopColor="#4d7a35" /></linearGradient>
          <radialGradient id="w13v-glow"><stop offset="0" stopColor={night ? "#e2e8f0" : "#fff3b0"} /><stop offset="1" stopColor={night ? "#e2e8f0" : "#fde047"} stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="560" height="260" fill="url(#w13v-sky)" />
        {night && STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.2" fill="#fff" />)}
        <circle cx={sun[0]} cy={sun[1]} r="36" fill="url(#w13v-glow)" />
        <circle cx={sun[0]} cy={sun[1]} r="12" fill={night ? "#e2e8f0" : "#ffe45c"} />
        {/* distant ranges */}
        <path d="M0 140L70 92L120 124L190 82L250 140L300 108L350 134L420 78L480 122L560 96V260H0Z" fill="#7f9cbd" />
        <path d="M0 172L90 136L170 170L235 146L290 176L360 140L440 172L560 134V260H0Z" fill="#587d8c" />
        {/* valley floor and river */}
        <path d="M150 260L205 196Q280 180 355 196L410 260Z" fill="url(#w13v-field)" />
        <path d="M278 190Q296 202 272 216T288 240T266 260H300Q322 242 298 230T292 214T284 190Z" fill="#5fb4e8" />
        {/* two main slopes */}
        {[false, true].map((m) => (
          <g key={String(m)} transform={m ? "translate(560 0) scale(-1 1)" : undefined}>
            <path d={LEFT} fill="url(#w13v-hill)" />
            <path d="M54 30L66 46L80 50L72 88L92 130L78 170L100 260H40L62 170L48 120L60 80Z" fill="#000" opacity=".16" />
            <path d="M54 30L40 42L30 52L44 50L50 60L58 48L68 58L72 50L66 46Z" fill="#fff" />
            {PINES.map(([x, y]) => (
              <path key={x + "-" + y} d={`M${x} ${y - 13}L${x + 5} ${y - 4}H${x + 2}L${x + 7} ${y + 3}H${x - 7}L${x - 2} ${y - 4}H${x - 5}Z`} fill="#1c3f27" />
            ))}
          </g>
        ))}
        {[[232,222],[250,210],[312,212],[334,226]].map(([x, y]) => (
          <g key={x}><rect x={x} y={y} width="13" height="10" fill="#f3e7cf" /><path d={`M${x - 3} ${y}L${x + 6.5} ${y - 8}L${x + 16} ${y}Z`} fill="#a4472a" /></g>
        ))}
        {/* darkness for evening and night */}
        <rect y="80" width="560" height="180" fill="#06102b" opacity={shade * 0.7} />
        {night && [[232,222],[250,210],[312,212],[334,226]].map(([x, y]) => <rect key={x} x={x + 4} y={y + 3} width="5" height="4" fill="#fde68a" />)}
        {/* wind */}
        {mode !== 0 && (
          <>
            <Flow pts={path} c={up ? "#ffb26b" : "#cfe4ff"} w={6} glow />
            <Flow pts={flip(path)} c={up ? "#ffb26b" : "#cfe4ff"} w={6} glow />
            <text x="160" y="56" className="sm">{up ? "Warm air rises" : "Cool air sinks"}</text>
            <text x="400" y="56" textAnchor="end" className="sm">{up ? "Warm air rises" : "Cool air sinks"}</text>
          </>
        )}
        <rect x="190" y="124" width="180" height="24" rx="12" fill="rgba(2,6,23,.6)" />
        <text x="280" y="140" textAnchor="middle" className="ns">{mode === 0 ? "Calm air" : up ? "Valley breeze" : "Mountain breeze"}</text>
      </Stage>
      <Seg items={["6 AM", "Noon", "6 PM", "Midnight"]} value={time} set={setTime} />
      <Read k={mode === 0 ? "SWITCHING OVER" : up ? "DAYTIME" : "NIGHT"}>
        {mode === 0
          ? <>The slopes and valley floor are at similar temperatures, so there is almost no breeze.</>
          : up
            ? <>Sunlit slopes heat faster than the valley floor. Warm air rises up the slopes, and cooler valley air moves up to replace it: a <b>valley breeze</b>.</>
            : <>After sunset the slopes cool faster, while the valley floor stays relatively warmer. Cool, dense air flows down into the valley: a <b>mountain breeze</b>.</>}
      </Read>
      <Idea h="What are local winds?">Local winds are winds produced over a particular area by uneven heating of the Earth's surface, such as valley and mountain breezes. They affect weather, farming and daily life, and are part of the Earth's atmospheric circulation.</Idea>
      <Idea h="Where you find them">Hilly regions such as Shimla, Dehradun and other Himalayan valleys. These breezes help regulate temperature and moisture, which supports soil and crop health.</Idea>
    </>
  );
}

/* =====================================================================
   3  Pressure belts and circulation cells
   ===================================================================== */
const X = (lat) => 280 - lat * 2.9;
const CELL_ARROWS = (() => {
  const out = [], R = "#fb923c", S = "#7dd3fc", A = "#fde68a", G = "#93c5fd";
  [1, -1].forEach((h) => {
    const xe = 280 - 6 * h, xs = X(30 * h) + 6 * h, a30 = X(30 * h) - 6 * h, b60 = X(60 * h) + 6 * h, c60 = X(60 * h) - 6 * h, p = X(90 * h) + 6 * h;
    out.push(
      [1, [[xe, 186], [xe, 70]], R], [2, [[xe, 62], [xs, 62]], A], [3, [[xs, 70], [xs, 184]], S], [4, [[xs, 192], [xe, 192]], G],
      [5, [[a30, 192], [b60, 192]], G], [5, [[b60, 186], [b60, 70]], R], [5, [[b60, 62], [a30, 62]], A], [5, [[a30, 70], [a30, 184]], S],
      [6, [[p, 70], [p, 184]], S], [6, [[p, 192], [c60, 192]], G], [6, [[c60, 186], [c60, 70]], R], [6, [[c60, 62], [p, 62]], A]
    );
  });
  return out;
})();
const BELTS = [[0, "L", "Equatorial low", 1], [30, "H", "Sub-tropical high", 3], [60, "L", "Sub-polar low", 5], [90, "H", "Polar high", 6]];
const CELL_TEXT = [
  "The Sun heats the equator far more than the poles. This uneven heating sets up pressure belts.",
  "Near the equator intense heating makes warm air rise. The equatorial low pressure belt forms.",
  "The rising air moves towards the poles at higher altitude.",
  "On cooling it becomes denser and sinks around 30° N and S, forming the sub-tropical high pressure belts.",
  "From these highs, air flows back to the equator along the surface. One circulation cell is complete.",
  "Part of the sinking air flows towards the poles along the surface and rises again around 60°, where it meets cold polar air. The sub-polar low pressure belts form.",
  "At the poles very cold, dense air sinks (polar high). It flows towards the sub-polar lows along the surface, completing another circulation cell.",
];
function Cloud({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".88"><ellipse rx="26" ry="8" /><circle cx="-9" cy="-6" r="10" /><circle cx="8" cy="-9" r="13" /></g>;
}
function Cells() {
  const [n, setN] = useState(0);
  const px = (lat) => 280 - lat * 2.8;
  const txt = (size, fill = "#fff") => ({ fontSize: size, fill, stroke: "none", fontWeight: 600 });
  // [rising latitude, sinking latitude, steps for: up, top, down, surface]
  const loops = [1, -1].flatMap((h) => [
    [0, 30 * h, [1, 2, 3, 4]],
    [60 * h, 30 * h, [5, 5, 5, 5]],
    [60 * h, 90 * h, [6, 6, 6, 6]],
  ]);
  const belts = [90, 60, 30, 0, -30, -60, -90];
  const info = { 0: ["Equatorial", "low", "L", 1], 30: ["Sub-tropical", "high", "H", 3], 60: ["Sub-polar", "low", "L", 5], 90: ["Polar", "high", "H", 6] };
  return (
    <>
      <Stage h={300}>
        <defs>
          <linearGradient id="w13c-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1f4d" /><stop offset=".6" stopColor="#2f6fb5" /><stop offset="1" stopColor="#a9d8f3" /></linearGradient>
          <linearGradient id="w13c-ground" x1="0" y1="0" x2="1" y2="0">
            {[[0, "#eef6fc"], [0.2, "#3f6b4c"], [0.35, "#c9ab63"], [0.5, "#23753a"], [0.65, "#c9ab63"], [0.8, "#3f6b4c"], [1, "#eef6fc"]].map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
          </linearGradient>
        </defs>
        <rect width="560" height="200" fill="url(#w13c-sky)" />
        <circle cx="330" cy="22" r="18" fill="#fde047" opacity=".3" />
        <circle cx="330" cy="22" r="10" fill="#fde047" />
        {n >= 1 && <Cloud x={px(0)} y={46} />}
        {n >= 5 && [60, -60].map((l) => <Cloud key={l} x={px(l)} y={46} s={0.8} />)}
        <path d="M0 196Q70 188 140 196T280 194T420 196T560 192V222H0Z" fill="url(#w13c-ground)" />

        {loops.map(([rise, sink, steps]) => {
          const dir = Math.sign(px(sink) - px(rise));
          const a = px(rise) + 12 * dir, b = px(sink) - 12 * dir;
          const sides = [
            [[[a, 166], [a, 80]], "#ff9d4d"],
            [[[a + 6 * dir, 68], [b - 6 * dir, 68]], "#ffe08a"],
            [[[b, 80], [b, 166]], "#8fdcff"],
            [[[b - 6 * dir, 178], [a + 6 * dir, 178]], "#ffffff"],
          ];
          return sides.map(([pts, c], i) => n >= steps[i] && (
            <Flow key={rise + "" + sink + i} pts={pts} c={c} w={3.5} glow={n === steps[i]} />
          ));
        })}

        <rect y="222" width="560" height="78" fill="#0b1628" />
        {belts.map((lat) => {
          const [l1, l2, ch, from] = info[Math.abs(lat)];
          const x = px(lat);
          return (
            <g key={lat} opacity={n >= from ? 1 : 0.3}>
              <circle cx={x} cy="208" r="10" fill={ch === "L" ? "#f59e0b" : "#0ea5e9"} stroke="#fff" strokeWidth="1.5" />
              <text x={x} y="212" textAnchor="middle" style={txt(11)}>{ch}</text>
              <text x={x} y="240" textAnchor="middle" style={txt(11)}>{l1}</text>
              <text x={x} y="254" textAnchor="middle" style={txt(11)}>{l2}</text>
              <text x={x} y="280" textAnchor="middle" style={txt(12, "#9fc3e8")}>{Math.abs(lat)}°{lat > 0 ? " N" : lat < 0 ? " S" : ""}</text>
            </g>
          );
        })}
      </Stage>
      <Read k={`STEP ${n + 1} OF 7`}>{CELL_TEXT[n]}</Read>
      <Steps n={n} set={setN} total={7} next="Next step" last="Replay" />
      <Idea h="What are planetary winds?">Planetary winds are winds that move over long distances, driven by the large pressure differences between the pressure belts of the Earth.</Idea>
      <Idea h="Result">Each hemisphere has low pressure at the equator and 60°, and high pressure at 30° and the poles. Surface winds blow from the highs towards the lows.</Idea>
    </>
  );
}

/* =====================================================================
   4  Earth's rotation bends the winds
   ===================================================================== */
const yLat = (lat) => 130 - lat * 1.2;
const WBANDS = [
  [90, 90, 1, 75, "Polar easterlies"], [30, -90, 1, 45, "Westerlies"], [30, 90, 1, 15, "NE trade winds"],
  [-30, -90, -1, -15, "SE trade winds"], [-30, 90, -1, -45, "Westerlies"], [-90, -90, -1, -75, "Polar easterlies"],
];
function windPath(x, y, deg, hemi, rot) {
  const pts = [[x, y]];
  let a = (deg * Math.PI) / 180;
  const per = (hemi * rot * 70 * Math.PI) / 180 / 10;
  for (let i = 0; i < 10; i++) { x += 2.9 * Math.cos(a); y += 2.9 * Math.sin(a); a += per; pts.push([x, y]); }
  return pts;
}
function Spin() {
  const [r, setR] = useState(70);
  const rot = r / 100;
  return (
    <>
      <Stage>
        <defs>
          <linearGradient id="w13s-map" x1="0" y1="0" x2="0" y2="1">
            {[[0, "#dbeafe"], [0.167, "#4f7f5f"], [0.333, "#c2a95f"], [0.5, "#2f8a46"], [0.667, "#c2a95f"], [0.833, "#4f7f5f"], [1, "#dbeafe"]].map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
          </linearGradient>
        </defs>
        <rect x="74" y="22" width="366" height="216" rx="10" fill="#0e3a5f" />
        <rect x="74" y="22" width="366" height="216" rx="10" fill="url(#w13s-map)" opacity=".42" />
        {[[90, "H"], [60, "L"], [30, "H"], [0, "L"], [-30, "H"], [-60, "L"], [-90, "H"]].map(([l, ch]) => (
          <g key={l}>
            <line x1="74" x2="440" y1={yLat(l)} y2={yLat(l)} stroke={ch === "H" ? "#7dd3fc" : "#fbbf24"} strokeOpacity=".75" strokeDasharray="5 5" />
            <circle cx="16" cy={yLat(l)} r="9" fill={ch === "H" ? "#38bdf8" : "#f59e0b"} stroke="#fff" strokeWidth="1.5" />
            <text x="16" y={yLat(l) + 4} textAnchor="middle" className="sm ns">{ch}</text>
            <text x="30" y={yLat(l) + 4} className="sm">{Math.abs(l)}°{l > 0 ? "N" : l < 0 ? "S" : ""}</text>
          </g>
        ))}
        {WBANDS.map(([lat, deg, hemi, mid, name]) => (
          <g key={lat + "" + deg}>
            {[118, 196, 274, 352].map((x) => <Flow key={x} pts={windPath(x, yLat(lat) + (deg === 90 ? 6 : -6), deg, hemi, rot)} c="#f8fafc" w={3} />)}
            <text x="448" y={yLat(mid) + 4} className="sm" opacity={0.25 + 0.75 * rot}>{name}</text>
          </g>
        ))}
        <text x="257" y="15" textAnchor="middle" className="sm">NORTH</text>
        <text x="257" y="252" textAnchor="middle" className="sm">SOUTH</text>
      </Stage>
      <div className="w13-dialrow">
        <i className="w13-globe" style={{ animationDuration: (6 - 4.6 * rot).toFixed(2) + "s", animationPlayState: r ? "running" : "paused" }} />
        <Dial label="Earth's rotation" value={r} set={setR} fmt={(v) => (v === 0 ? "stopped" : v + "%")} lo="Not spinning" hi="Real Earth" />
      </div>
      <Read k={r === 0 ? "NO ROTATION" : "WITH ROTATION"}>
        {r === 0
          ? <>If the Earth did not spin, air would move straight from high to low pressure, along the latitude lines' crossing path.</>
          : <>Rotation deflects the winds. They are pushed to the <b>right</b> in the Northern Hemisphere and to the <b>left</b> in the Southern Hemisphere, so planetary winds follow <b>curved paths</b>.</>}
      </Read>
      <Idea h="Look at the paths">Compare each arrow's start (high pressure) and where it is heading (low pressure). The bend is always the same way in a given hemisphere and flips at the equator.</Idea>
    </>
  );
}

/* =====================================================================
   5  What makes ocean water move?
   ===================================================================== */
const TILES = [
  ["Winds", "Strong planetary winds drag the surface water because of friction, setting surface currents in motion."],
  ["Temperature", "Warm water is lighter and tends to stay near the surface. Cold water is denser and sinks."],
  ["Salinity", "Less salty water is less dense and stays near the surface. Saltier, denser water sinks and moves at deeper levels."],
  ["Earth's rotation", "Rotation deflects the moving water masses and forms large circular patterns called gyres."],
  ["Land masses", "Continents block the moving water and redirect it."],
];
const GRAINS = [[-12, -10], [4, -16], [14, -6], [-6, 2], [10, 8], [-16, 8], [0, 14], [-2, -4], [16, 2], [-10, 16], [8, -2], [-4, 9], [13, 14], [-17, -1]];
const SEAS = [
  { name: "Tropical sea", T: 28, S: 35, y: 112, state: 0 },
  { name: "Polar sea", T: 1, S: 35, y: 208, state: 2 },
  { name: "Near a river mouth", T: 26, S: 31, y: 94, state: 0 },
  { name: "Hot and very salty", T: 30, S: 40, y: 162, state: 1 },
];
const FISH = [[96, 128, 1], [118, 140, 0.7], [452, 150, -0.9], [478, 138, -0.65], [132, 190, 0.8]];

function Density() {
  const [sea, setSea] = useState(0), [tile, setTile] = useState(0);
  const { T, S, y, state } = SEAS[sea];
  const col = T > 15 ? "#f0644f" : "#4f9df7";
  return (
    <>
      <Stage h={280}>
        <defs>
          <linearGradient id="w13d-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fbdea" /><stop offset="1" stopColor="#e3f4fd" /></linearGradient>
          <linearGradient id="w13d-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#35b4d9" /><stop offset=".45" stopColor="#11679c" /><stop offset="1" stopColor="#031a33" /></linearGradient>
          <linearGradient id="w13d-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <radialGradient id="w13d-drop" cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset=".35" stopColor={col} stopOpacity=".9" /><stop offset="1" stopColor={col} stopOpacity=".55" /></radialGradient>
        </defs>
        <rect width="560" height="62" fill="url(#w13d-sky)" />
        <circle cx="62" cy="28" r="13" fill="#ffe45c" />
        <Cloud x={420} y={34} s={1} />
        <rect y="60" width="560" height="220" fill="url(#w13d-sea)" />
        {[70, 180, 300, 430].map((x) => <path key={x} d={`M${x} 62H${x + 30}L${x + 85} 210H${x + 30}Z`} fill="url(#w13d-ray)" />)}
        <path d={"M0 62" + "q20 -7 40 0t40 0".repeat(7)} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2.5" />
        {FISH.map(([x, fy, s]) => (
          <g key={x} transform={`translate(${x} ${fy}) scale(${s} ${Math.abs(s)})`} fill="#ffd27a" opacity=".85">
            <ellipse rx="11" ry="5" /><path d="M-9 0L-18 -6V6Z" /><circle cx="6" cy="-1" r="1.2" fill="#1f2937" />
          </g>
        ))}
        <path d="M0 250Q60 232 130 246T270 250T400 240T560 246V280H0Z" fill="#8a7554" />
        <path d="M0 264Q90 252 190 266T380 262T560 268V280H0Z" fill="#5e4d38" />
        {[40, 58, 500, 522].map((x) => <path key={x} d={`M${x} 256q-10 -14 0 -28t0 -28`} fill="none" stroke="#2f8f5b" strokeWidth="5" strokeLinecap="round" />)}
        <text x="16" y="84" className="sm">Surface layer</text>
        <text x="16" y="222" className="sm">Deep water</text>
        <g className="w13-ride" style={{ transform: `translate(280px, ${y}px)` }}>
          {state === 2 && <Flow pts={[[0, -62], [0, -30]]} c="#cfe4ff" w={4} />}
          {state === 0 && <><Flow pts={[[32, 0], [88, 0]]} c="#fff1a8" w={4} /><Flow pts={[[-32, 0], [-88, 0]]} c="#fff1a8" w={4} /></>}
          <circle r="25" fill="url(#w13d-drop)" stroke="#fff" strokeOpacity=".7" />
        </g>
        <rect x="414" y="80" width="132" height="42" rx="10" fill="rgba(2,6,23,.55)" />
        <text x="480" y="97" textAnchor="middle" className="sm ns">Temperature {T} °C</text>
        <text x="480" y="113" textAnchor="middle" className="sm ns">Salinity {S} g/kg</text>
      </Stage>
      <Seg items={SEAS.map((s) => s.name)} value={sea} set={setSea} />
      <Read k="THE WATER PARCEL">
        {["Light water: it stays near the surface.", "Medium density: it settles at a middle depth.", "Dense water: it sinks and moves at deeper levels."][state]}
        {" "}Colder and saltier water is denser.
      </Read>
      <Idea h="What are ocean currents?">Ocean currents are the continuous movement of large masses of ocean water. Planetary winds, temperature, salinity, the Earth's rotation and land masses all influence them.</Idea>
      <Idea h={TILES[tile][0]}>{TILES[tile][1]}</Idea>
    </>
  );
}

/* =====================================================================
   6  Warm water goes out, cold water comes back
   ===================================================================== */
const CONV = "M90 85H470Q500 85 500 115V155Q500 185 470 185H90Q60 185 60 155V115Q60 85 90 85Z";
const WARM = [[0, 1], [45, 0.12], [55, 0], [92, 0.1], [100, 1]];
const warmAt = (t) => {
  for (let i = 0; i < WARM.length - 1; i++) {
    const [a, wa] = WARM[i], [b, wb] = WARM[i + 1];
    if (t <= b) return lerp(wa, wb, (t - a) / (b - a));
  }
  return 1;
};
const CONV_TEXT = [
  "Warm water at the equator surface. The Sun has heated it.",
  "Warm equatorial water travels over the surface towards the poles, giving heat to the air and the land nearby.",
  "Near the poles the water has cooled and become denser. It sinks.",
  "Colder, denser water flows slowly back towards the equator through deeper ocean levels.",
  "Near the equator the water slowly warms and rises, and the journey starts again.",
];
function Conveyor() {
  const [t, setT] = useState(0), [play, setPlay] = useState(false);
  const ref = useRef(null);
  const [pos, setPos] = useState([90, 85]);
  useEffect(() => {
    const p = ref.current;
    if (p) { const pt = p.getPointAtLength((p.getTotalLength() * t) / 100); setPos([pt.x, pt.y]); }
  }, [t]);
  useEffect(() => {
    if (!play) return undefined;
    const id = setInterval(() => setT((v) => (v + 0.5) % 100), 60);
    return () => clearInterval(id);
  }, [play]);
  const ph = t < 8 ? 0 : t < 45 ? 1 : t < 55 ? 2 : t < 92 ? 3 : 4;
  const col = mix("#3b82f6", "#ef4444", warmAt(t));
  return (
    <>
      <Stage>
        <defs>
          <linearGradient id="w13o-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3aa5dd" /><stop offset="1" stopColor="#06284a" /></linearGradient>
          <linearGradient id="w13o-top" gradientUnits="userSpaceOnUse" x1="90" y1="0" x2="470" y2="0"><stop offset="0" stopColor="#ef4444" /><stop offset=".55" stopColor="#f59e0b" /><stop offset="1" stopColor="#60a5fa" /></linearGradient>
          <linearGradient id="w13o-up" gradientUnits="userSpaceOnUse" x1="0" y1="185" x2="0" y2="85"><stop offset="0" stopColor="#3b82f6" /><stop offset="1" stopColor="#ef4444" /></linearGradient>
        </defs>
        <rect width="560" height="60" fill="#d9eefb" />
        <circle cx="46" cy="26" r="13" fill="#fde047" />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={46 + 19 * Math.cos((i * Math.PI) / 4)} y1={26 + 19 * Math.sin((i * Math.PI) / 4)} x2={46 + 26 * Math.cos((i * Math.PI) / 4)} y2={26 + 26 * Math.sin((i * Math.PI) / 4)} stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />)}
        <path d="M455 60l10 -14l14 6l10 -12l14 10l12 -4l-6 14z" fill="#f1f8ff" />
        <path d="M0 62H560" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
        <rect y="60" width="560" height="200" fill="url(#w13o-sea)" />
        <path d="M0 232Q70 218 150 226T310 222T470 216T560 224V260H0Z" fill="#2b2d3b" />
        {ph === 1 && [170, 250, 330, 410].map((x) => <Flow key={x} pts={[[x, 74], [x, 42]]} c="#fb923c" w={3} />)}
        {ph === 1 && <text x="290" y="30" textAnchor="middle" className="sm">Heat is given to the air</text>}
        {[["M90 85H470", "url(#w13o-top)"], ["M470 85Q500 85 500 115V155Q500 185 470 185", "#4f8ff0"], ["M470 185H90", "#2563eb"], ["M90 185Q60 185 60 155V115Q60 85 90 85", "url(#w13o-up)"]].map(([d, s]) => (
          <g key={d}>
            <path d={d} fill="none" stroke={s} strokeWidth="14" strokeOpacity=".28" strokeLinecap="round" />
            <path d={d} className="w13-flow" fill="none" stroke={s} strokeWidth="5" />
          </g>
        ))}
        <polygon points="300,85 284,77 284,93" fill="#f59e0b" />
        <polygon points="260,185 276,177 276,193" fill="#2563eb" />
        <polygon points="500,140 492,124 508,124" fill="#4f8ff0" />
        <polygon points="60,130 52,146 68,146" fill="#7a73c9" />
        <path ref={ref} d={CONV} fill="none" stroke="none" />
        <circle cx={pos[0]} cy={pos[1]} r="17" fill={col} opacity=".3" />
        <circle cx={pos[0]} cy={pos[1]} r="10" fill={col} stroke="#fff" strokeWidth="3" />
        <text x="290" y="112" textAnchor="middle">Warm surface water flows to the poles</text>
        <text x="290" y="172" textAnchor="middle">Cold, dense deep water flows back</text>
        <text x="60" y="250" textAnchor="middle">Equator</text>
        <text x="500" y="250" textAnchor="middle">Pole</text>
      </Stage>
      <Dial label="Follow one parcel of water" value={t} set={(v) => { setPlay(false); setT(v); }} min={0} max={100} step={0.5} fmt={() => ["Warm", "Cooling", "Sinking", "Deep and cold", "Warming"][ph]} lo="Equator surface" hi="Back again" />
      <div className="w13-quick"><button onClick={() => setPlay(!play)}>{play ? "Pause" : "Play the journey"}</button><button onClick={() => { setPlay(false); setT(0); }}>Reset</button></div>
      <Read k={["START", "SURFACE CURRENT", "AT THE POLE", "DEEP RETURN FLOW", "RISING AGAIN"][ph]}>{CONV_TEXT[ph]}</Read>
      <Idea h="Why it matters">By carrying heat from the equator towards the poles, ocean currents reduce temperature differences across the planet.</Idea>
    </>
  );
}

/* =====================================================================
   7  Gyres
   ===================================================================== */
const GYRE_TEXT = [
  "An ocean basin between two continents. How does water end up circling round and round?",
  "Winds drag the surface water by friction. Near the equator the wind pushes it one way, and at middle latitudes the other.",
  "Earth's rotation deflects the moving water: to the right in the Northern Hemisphere and to the left in the Southern Hemisphere. The paths curve.",
  "The continents block and redirect the water, closing the loop into a gyre: clockwise in the Northern Hemisphere and anticlockwise in the Southern.",
];
function Gyre() {
  const [hem, setHem] = useState(0), [n, setN] = useState(0);
  const sgn = hem === 0 ? 1 : -1;
  const cx = 280, cy = 130, rx = 150, ry = 78;
  const arc = (k) => Array.from({ length: 19 }, (_, j) => {
    const f = ((180 + sgn * 90 * (k + j / 18)) * Math.PI) / 180;
    return [cx + rx * Math.cos(f), cy + ry * Math.sin(f)];
  });
  const warm = "#fb923c", cool = "#7dd3fc";
  const tops = sgn === 1 ? [[200, 30], [360, 30]] : [[360, 30], [200, 30]];
  const bots = sgn === 1 ? [[360, 230], [200, 230]] : [[200, 230], [360, 230]];
  const wt = sgn === 1 ? [[240, 52], [330, 52]] : [[330, 52], [240, 52]];
  const wb = sgn === 1 ? [[330, 208], [240, 208]] : [[240, 208], [330, 208]];
  return (
    <>
      <Seg items={["Northern Hemisphere", "Southern Hemisphere"]} value={hem} set={setHem} />
      <Stage>
        <defs><linearGradient id="w13g-sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2b8bc9" /><stop offset="1" stopColor="#0f4e82" /></linearGradient></defs>
        <rect width="560" height="260" fill="url(#w13g-sea)" />
        <path d="M0 0H66Q82 36 64 78T70 150T60 205T68 260H0Z" fill="#587a52" stroke="#3a5a38" strokeWidth="2" />
        <path d="M560 0H494Q478 38 496 82T490 150T500 205T492 260H560Z" fill="#587a52" stroke="#3a5a38" strokeWidth="2" />
        <text x="26" y="134" className="sm">Land</text>
        <text x="520" y="134" textAnchor="middle" className="sm">Land</text>
        <text x="280" y="14" textAnchor="middle" className="sm">{hem === 0 ? "toward the pole ↑" : "toward the equator ↑"}</text>
        <text x="280" y="254" textAnchor="middle" className="sm">{hem === 0 ? "toward the equator ↓" : "toward the pole ↓"}</text>
        {n === 1 && <>
          <Flow pts={tops} c="#fff" w={7} op={0.9} />
          <Flow pts={bots} c="#fff" w={7} op={0.9} />
          <text x="280" y="49" textAnchor="middle" className="sm" style={{ display: "none" }}>.</text>
          <Flow pts={wt} c="#bae6fd" w={4} />
          <Flow pts={wb} c="#bae6fd" w={4} />
          <text x="280" y="22" textAnchor="middle">Wind</text>
          <text x="280" y="246" textAnchor="middle">Wind</text>
        </>}
        {n >= 2 && [1, 3].map((k) => <Flow key={k} pts={arc(k)} c={k === 3 ? warm : cool} w={5} glow={n === 2} />)}
        {n >= 3 && [0, 2].map((k) => <Flow key={k} pts={arc(k)} c={k === 0 ? warm : cool} w={5} glow />)}
        {n === 3 && <text x="280" y="134" textAnchor="middle">{sgn === 1 ? "Clockwise gyre ↻" : "Anticlockwise gyre ↺"}</text>}
      </Stage>
      <div className="w13-legend"><span><i style={{ background: warm }} />Warmer water</span><span><i style={{ background: cool }} />Cooler water</span></div>
      <Read k={`STEP ${n + 1} OF 4`}>{GYRE_TEXT[n]}</Read>
      <Steps n={n} set={setN} total={4} next="Next step" last="Start again" />
    </>
  );
}

/* =====================================================================
   8  The Gulf Stream warms Europe
   ===================================================================== */
const P = ([lo, la]) => [(lo + 100) * 4.3, (70 - la) * 4.33];
const poly = (pts) => "M" + pts.map((p) => P(p).map((v) => v.toFixed(1)).join(" ")).join("L") + "Z";
const LANDS = [
  [[[-105, 80], [-70, 80], [-64, 66], [-62, 60], [-57, 54], [-55, 50], [-53, 47], [-60, 45.5], [-66, 44.5], [-70, 42], [-74, 40.5], [-76, 37], [-75.5, 35], [-79, 33], [-81, 30.5], [-80, 27], [-80, 25.2], [-82, 26], [-83, 29], [-85, 30], [-89, 30], [-92, 29.5], [-96, 28], [-97.5, 25.5], [-97.8, 22], [-95, 19], [-91, 18.8], [-90.5, 21], [-87, 21.5], [-87.5, 18], [-88.5, 16], [-84, 15.5], [-83, 11], [-79.5, 9.3], [-77.5, 8.5], [-76, 10], [-72, 12], [-68, 10.5], [-62, 10.5], [-60, 8], [-60, 0], [-105, 0]]],
  [[[-58, 80], [-58, 70], [-55, 65], [-50, 61], [-44, 59.8], [-41, 63], [-35, 66], [-27, 70], [-20, 76], [-20, 80]]],
  [[[-24, 65.5], [-22, 66.4], [-16, 66.4], [-14, 65], [-18, 63.5], [-22, 63.8]]],
  [[[-85, 22], [-82, 23.2], [-77, 21.5], [-74.3, 20], [-77, 20], [-80, 21.8], [-83.5, 21.8]]],
  [[[-74.4, 19.8], [-72, 19.9], [-69, 19.2], [-68.4, 18.4], [-71, 17.8], [-74.4, 18.4]]],
  [[[-5, 50], [-3, 50.5], [1.4, 51], [1.7, 52.8], [0, 53.5], [-1.5, 55], [-2, 57], [-4, 57.7], [-3, 58.6], [-5, 58.6], [-6, 56.5], [-5, 55], [-3, 54.5], [-3, 53.4], [-4.5, 53.3], [-5, 51.8]]],
  [[[-10, 52], [-6.2, 52.2], [-6, 54], [-7.5, 55.2], [-10, 54]]],
  [[[30, 80], [30, 71], [25, 71], [18, 69.5], [14, 67], [10, 63], [5.5, 62], [5, 60], [6, 58.5], [7, 58], [10, 57.7], [8.2, 56.5], [8.6, 54.8], [7, 53.5], [4.5, 52.3], [3, 51.2], [1.5, 50.5], [1, 50], [-1.5, 49.5], [-1.5, 48.5], [-4.7, 48.4], [-2.5, 47.3], [-1.2, 46], [-1.3, 44.5], [-1.8, 43.4], [-4, 43.4], [-8, 43.7], [-9.3, 43], [-9, 41], [-8.8, 38.8], [-9.5, 38.7], [-8.9, 37.1], [-7.5, 37.2], [-6.3, 36.7], [-5.6, 36], [-2, 36.7], [0, 38.7], [0, 39.5], [1, 41], [3, 41.8], [3.2, 43.3], [6, 43], [7.5, 43.8], [9, 44.4], [10.5, 43], [12, 41.5], [15, 40], [16, 38], [17, 39], [18.5, 40], [17, 41.5], [13, 43.5], [12.3, 45.3], [14, 45], [17, 43], [19.5, 41.5], [21, 38.5], [23, 36.5], [24, 38], [26, 40], [30, 40]]],
  [[[-5.8, 35.8], [-2, 35.2], [3, 36.8], [10, 37.2], [11, 33], [20, 31], [30, 31], [30, 0], [-12, 0], [-14, 10], [-16.5, 12.5], [-17.4, 14.7], [-16.5, 16], [-17, 21], [-16, 24], [-13, 27.5], [-10, 29.5], [-9.5, 31], [-8.5, 33.3], [-6.5, 34.5]]],
];
const G1 = [[-80, 16], [-86, 20.5], [-88, 24], [-85, 26.5], [-84, 24.8], [-81, 24.2], [-79.7, 26], [-79, 29], [-76.5, 34]].map(P);
const G2 = [[-76.5, 34], [-73, 37.5], [-68, 39.5], [-62, 41.5], [-55, 43.5], [-48, 46], [-40, 49.5]].map(P);
const G3 = [[-40, 49.5], [-32, 53], [-24, 56.5], [-16, 59.5], [-8, 62], [-1, 64.5], [4, 65.5]].map(P);
const COOL = [[-14, 50], [-20, 40], [-23, 30], [-28, 20], [-36, 15.5], [-50, 14.5], [-66, 14.5]].map(P);
const ICE = [[4, 64, 12], [0, 66.5, 10], [-6, 68, 13], [8.5, 68.5, 9], [-2, 63, 8]];
function Atlantic() {
  const [m, setM] = useState(0);
  const withC = m === 0;
  const s1 = smooth(G1, 3), s2 = smooth(G2, 3), s3 = smooth(G3, 3), sc = smooth(COOL, 3);
  const port = P([4.2, 60.4]);
  return (
    <>
      <Seg items={["With the warm current", "Without it (imagine)"]} value={m} set={setM} />
      <Stage>
        <defs>
          <radialGradient id="w13a-sea" cx=".35" cy=".5" r=".9"><stop offset="0" stopColor="#2a86bf" /><stop offset="1" stopColor="#0e4a7b" /></radialGradient>
          <filter id="w13a-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        <rect width="560" height="260" fill="url(#w13a-sea)" />
        <ellipse cx={P([-4, 60])[0]} cy={P([-4, 60])[1]} rx="110" ry="46" fill={withC ? "#fb923c" : "#e0f2fe"} opacity={withC ? 0.2 : 0.3} />
        <line x1="0" x2="560" y1={P([0, 60])[1]} y2={P([0, 60])[1]} stroke="#fff" strokeOpacity=".35" strokeDasharray="4 6" />
        <text x="548" y={P([0, 60])[1] - 5} textAnchor="end" className="sm">60° N</text>
        {LANDS.map(([pts], i) => <path key={i} d={poly(pts)} fill="#56784f" stroke="#35503a" strokeWidth="1.5" />)}
        <text x={P([-96, 50])[0]} y={P([-96, 50])[1]} className="sm">North America</text>
        <text x={P([12, 52])[0]} y={P([12, 52])[1]} className="sm">Europe</text>
        <text x={P([4, 20])[0]} y={P([4, 20])[1]} className="sm">Africa</text>
        <text x={P([-52, 69])[0]} y={P([-52, 69])[1]} className="sm">Greenland</text>
        <polyline points={[...s1, ...s2, ...s3].map((p) => p.join(",")).join(" ")} fill="none" stroke="#fb923c" strokeWidth="16" strokeLinejoin="round" filter="url(#w13a-blur)" opacity={withC ? 0.45 : 0} />
        <g opacity={withC ? 1 : 0.14}>
          <Flow pts={s1} c="#ef4444" w={5} head={false} />
          <Flow pts={s2} c="#f97316" w={5} head={false} />
          <Flow pts={s3} c="#fbbf24" w={5} />
        </g>
        <Flow pts={sc} c="#7dd3fc" w={3} op={0.85} />
        <text x="104" y="158" className="sm">Gulf Stream</text>
        <text x="196" y="112" className="sm">North Atlantic Drift</text>
        {!withC && ICE.map(([lo, la, r], i) => { const [x, y] = P([lo, la]); return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.4} fill="#f8fafc" opacity=".92" />; })}
        <circle cx={port[0]} cy={port[1]} r="6" fill={withC ? "#34d399" : "#e0f2fe"} stroke="#fff" strokeWidth="2" />
        <text x={port[0] - 11} y={port[1] + 20} textAnchor="end">{withC ? "Port: ice-free" : "Port: may freeze"}</text>
      </Stage>
      <div className="w13-legend"><span><i style={{ background: "#ef4444" }} />Warm current</span><span><i style={{ background: "#7dd3fc" }} />Cooler current returning south</span></div>
      <Read k={withC ? "WARM WATER ARRIVES" : "IF THE CURRENT STOPPED"}>
        {withC
          ? <>The Gulf Stream carries warm water from the southern part of the North American east coast across the Atlantic. Its extension, the <b>North Atlantic Drift</b>, flows towards the north-western coast of Europe and keeps many ports ice-free in winter, even at high latitudes.</>
          : <>Without this warm water the same coast would lose its heat supply. Harbours that stay open in winter today could freeze. This view is only a picture to help you imagine the effect.</>}
      </Read>
      <Idea h="More than climate">This moderating influence also supports human activities such as trade, and ocean currents support a massive ecosystem by carrying nutrients.</Idea>
    </>
  );
}

/* =====================================================================
   9  Pause and ponder + India's contribution
   ===================================================================== */
const QA = [
  [2, "How does the cool mountain breeze benefit agriculture activity, particularly the crops and soil?",
    "Mountain and valley breezes help regulate temperature and moisture conditions in hilly regions. This supports soil and crop health, which makes farming there easier."],
  [3, "What happens to the warm surface of water from the equator as it travels toward the poles? What impact does this movement have on the area?",
    "The warm water gives its heat to the air as it moves towards the poles, and it cools and becomes denser. The coasts it passes become milder. For example, the North Atlantic Drift keeps many ports in north-western Europe ice-free in winter."],
];
const SRC = ["Satellites", "Buoys in the Indian Ocean", "Stations in Antarctica"];
function Reflect() {
  const [open, setOpen] = useState([false, false]);
  const [on, setOn] = useState([false, false, false]);
  const c = on.filter(Boolean).length;
  const flip = (a, set, i) => set(a.map((v, j) => (j === i ? !v : v)));

  const grid = (min) => ({ display: "grid", gap: 12, gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))` });
  const panel = { background: "#0f1e30", color: "#fff", borderRadius: 16, padding: 24, display: "grid", gap: 14 };
  const head = { fontWeight: 700, fontSize: 15 };
  const arrow = { textAlign: "center", fontSize: 22, color: c ? "#34d399" : "#475569" };
  const box = (lit) => ({
    padding: "14px 12px", borderRadius: 12, textAlign: "center", fontSize: 14, lineHeight: 1.4, color: "#fff",
    background: lit ? "#14532d" : "#1b3049", border: `2px solid ${lit ? "#34d399" : "#334d6e"}`,
  });

  return (
    <>
     <h3 className="w13-sub" style={{ marginBottom: 12 }}>Ponder</h3>
<div style={{ display: "grid", gap: 10, marginBottom: 24 }}>
  {QA.map(([no, q, a], i) => (
    <button
      key={no}
      onClick={() => flip(open, setOpen, i)}
      style={{
        display: "flex", flexDirection: "column", justifyContent: "center", gap: 8,
        width: "100%", minHeight: 150, padding: "18px 16px", textAlign: "left",
        font: "inherit", cursor: "pointer", borderRadius: 12,
        background: "#fef6e4", border: "1px solid #f5d99a", color: "#111827",
      }}
    >
      <b style={{ fontSize: 13, color: "#a8361c" }}>{open[i] ? "Answer" : "Think"}</b>
      <span style={{ fontSize: 15, lineHeight: 1.5, fontWeight: open[i] ? 400 : 700 }}>{open[i] ? a : q}</span>
      <i style={{ fontSize: 12, color: "#4b5563" }}>{open[i] ? "Tap to see the question" : "Tap to flip"}</i>
    </button>
  ))}
</div>

      <h3 className="w13-sub" style={{ marginBottom: 12 }}>India's scientific contributions: modelling the monsoon</h3>
      <div style={panel}>
        <div style={head}>1. Tap to add data</div>
        <div style={grid(150)}>
          {SRC.map((s, i) => (
            <button key={s} aria-pressed={on[i]} onClick={() => flip(on, setOn, i)} style={{ ...box(on[i]), cursor: "pointer" }}>
              {on[i] ? "✓ " : "+ "}{s}
            </button>
          ))}
        </div>
        <div style={arrow}>↓</div>

        <div style={head}>2. Computer model at IITM, Pune</div>
        <div style={grid(100)}>
          {[["☁️", "Atmosphere"], ["🌊", "Ocean"], ["⛰️", "Land"], ["❄️", "Ice"]].map(([icon, name]) => (
            <div key={name} style={box(c > 0)}><div style={{ fontSize: 24 }}>{icon}</div>{name}</div>
          ))}
        </div>
        <div style={{ textAlign: "center", fontSize: 13, color: "#cbd5e1" }}>Energy flows between all four</div>
        <div style={{ height: 10, borderRadius: 5, background: "#334155", overflow: "hidden" }}>
          <div style={{ height: "100%", width: 12 + c * 29 + "%", background: "#34d399", transition: "width .4s" }} />
        </div>
        <div style={{ textAlign: "center", fontSize: 12, color: "#94a3b8" }}>Model detail (illustration)</div>
        <div style={arrow}>↓</div>

        <div style={head}>3. Results</div>
        <div style={grid(200)}>
          <div style={box(c > 0)}>Seasonal forecasts</div>
          <div style={box(c === 3)}>How global warming may change monsoon rainfall</div>
        </div>
      </div>
      <Idea h="How it works">Scientists at the Indian Institute of Tropical Meteorology (IITM), Pune, run advanced models that couple the energy flows between atmosphere, oceans, land and ice to simulate the Indian monsoon. More data helps improve the forecasts.</Idea>
    </>
  );
}


/* =====================================================================
   page
   ===================================================================== */
const SECTIONS = [["13.2", "Big idea"], ["13.2.1", "Local winds"], ["13.2.2", "Planetary winds"], ["13.2.3", "Ocean currents"], ["Review", "Think and apply"]];
const SLIDES = [
  [0, "Heat makes pressure, pressure makes wind", Heat],
  [1, "Valley and mountain breeze", Valley],
  [2, "Pressure belts and circulation cells", Cells],
  [2, "Earth's rotation bends the winds", Spin],
  [3, "What makes ocean water move?", Density],
  [3, "Warm water goes out, cold water comes back", Conveyor],
  [3, "Gyres: circular ocean currents", Gyre],
  [3, "The Gulf Stream warms Europe", Atlantic],
  [4, "Pause and ponder", Reflect],
];

export default function Patterns132() {
  const [i, setI] = useState(0);
  const [sec, title, C] = SLIDES[i];
  return (
    <div className="w13-page">
      <header className="w13-head">
        <span className="w13-tag">13.2</span>
        <h1>Uneven Heating Causes Wind and Ocean Currents</h1>
      </header>
      <nav className="w13-rail">
       {SECTIONS.map(([a, b], n) => (
           <button key={a} aria-label={b} className={n === sec ? "on" : n < sec ? "done" : ""} onClick={() => setI(SLIDES.findIndex((s) => s[0] === n))} />
         ))}
      </nav>
      <h2 className="w13-title"><span>{i + 1}</span>{title}</h2>
      <div key={i} className="w13-lab"><C /></div>
     <footer className="w13-foot" style={{ display: "flex", justifyContent: "space-between" }}>
     <button className="w13-btn" onClick={() => setI(i - 1)} disabled={i === 0}>Back</button>
     <button className="w13-btn" onClick={() => setI(i + 1)} disabled={i === SLIDES.length - 1}>Next</button>
     </footer>
    </div>
  );
}