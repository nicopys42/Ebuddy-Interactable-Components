import { useState, useEffect, useRef } from "react";
import "./6.6 Force.css";

/* colours: green = action force, red = reaction force */
const G = "#10b981", R = "#ef4444", SK = "#b9805a", HAIR = "#1b1210";

/* ---------- helpers ---------- */
function useLater() {
  const r = useRef([]);
  useEffect(() => () => r.current.forEach(clearTimeout), []);
  return (f, ms) => r.current.push(setTimeout(f, ms));
}
function useTween(target, ms = 700) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    const a = cur.current, t0 = performance.now();
    let id;
    const f = (n) => {
      const p = Math.min((n - t0) / ms, 1), e = 1 - Math.pow(1 - p, 3);
      cur.current = a + (target - a) * e;
      setV(cur.current);
      if (p < 1) id = requestAnimationFrame(f);
    };
    id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  }, [target, ms]);
  return v;
}
const ik = (s, h, a, b) => {
  const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.min(Math.hypot(dx, dy), a + b - 0.01);
  const t = (a * a - b * b + d * d) / (2 * d), hh = Math.sqrt(Math.max(a * a - t * t, 0));
  const ux = dx / d, uy = dy / d;
  return [s[0] + ux * t - uy * hh, s[1] + uy * t + ux * hh];
};

const Defs = () => (
  <defs>
    {[["g", G], ["r", R]].map(([id, c]) => (
      <marker key={id} id={"t66" + id} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" fill={c} />
      </marker>
    ))}
  </defs>
);
const Arrow = ({ x1, y1, x2, y2, c = "g", dash, o = 1 }) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c === "g" ? G : R} strokeWidth="4" strokeLinecap="round"
    strokeDasharray={dash} opacity={o} markerEnd={`url(#t66${c})`} />
);
const Tank = ({ vb, tall, children }) => (
  <div className="t66-tank">
    <svg className={"t66-svg" + (tall ? " tall" : "")} viewBox={vb}><Defs />{children}</svg>
  </div>
);
const Btn = ({ onClick, disabled, ghost, children }) => (
  <button className={"t66-btn" + (ghost ? " ghost" : "")} onClick={onClick} disabled={disabled}>{children}</button>
);
const Chip = ({ on, onClick, disabled, children }) => (
  <button className={"t66-chip" + (on ? " is-on" : "")} onClick={onClick} disabled={disabled}>{children}</button>
);
const Hint = ({ children }) => <p className="t66-hint">{children}</p>;
const Def = ({ h, note, children }) => (
  <div className={"t66-callout" + (note ? " note" : "")}><b>{h}</b>{children}</div>
);
const Cards = ({ items, two }) => (
  <div className={"t66-readout" + (two ? " two" : "")}>
    {items.map((it, i) => (
      <div key={i} className={(it.c || "") + (it.off ? " off" : "")}>
        <small>{it.k}</small>{it.v}<small>{it.s}</small>
      </div>
    ))}
  </div>
);

/* ---------- people ---------- */
const Limb = ({ d, w = 9, c }) => (
  <g>
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth={w * 0.3} strokeLinecap="round" strokeLinejoin="round"
      transform={`translate(${-w * 0.18} ${-w * 0.1})`} />
    <path d={d} fill="none" stroke="#000" strokeOpacity=".2" strokeWidth={w * 0.35} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${w * 0.22} ${w * 0.1})`} />
  </g>
);
const GirlHead = ({ x, y, skin = SK, hair = HAIR }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* ponytail */}
    <path d="M-8 -12 C-23 -17 -28 -1 -23 11 C-20 19 -21 26 -27 30 C-15 32 -9 22 -12 10 C-14 2 -12 -3 -6 -5Z" fill={hair} />
    <path d="M-13 -10 C-22 -7 -21 6 -17 14 C-15 20 -17 25 -20 28" stroke="#fff" strokeOpacity=".2" strokeWidth="1.3" fill="none" strokeLinecap="round" />

    {/* neck */}
    <path d="M-5 8 L-5 20 Q0 24 5 20 L5 8Z" fill={skin} />
    <path d="M-5 8 L-5 20 Q0 24 5 20 L5 14 Q0 17 -5 12Z" fill="#000" opacity=".16" />

    {/* face and nose */}
    <path d="M-10.5 -2 Q-11 -13 0 -13 Q11 -13 11.5 -2 Q11.5 7 8 11 Q1 15 -6 10 Q-10 6 -10.5 -2Z" fill={skin} />
    <path d="M11 0.5 Q13.2 3 11.2 5.2 Q10.4 5.4 9.8 4.8Z" fill={skin} />

    {/* top hair */}
    <path d="M-10 8 C-16 -3 -15 -18 1 -18 C11 -18 15 -10 12.5 -2 C10 -7 7 -10 3 -11 C1 -7 -3 -5 -5 -2 C-6 2 -6 7 -10 8Z" fill={hair} />
    <path d="M-8 -12 Q-1 -17 8 -13 M-10 -6 Q-5 -11 1 -12" stroke="#fff" strokeOpacity=".25" strokeWidth="1.2" fill="none" strokeLinecap="round" />

    {/* loose strand */}
    <path d="M-3 -5 Q-6 4 -3 12" stroke={hair} strokeWidth="1.6" fill="none" strokeLinecap="round" />

    {/* hair tie */}
    <ellipse cx="-10" cy="-10" rx="2.5" ry="4" transform="rotate(40 -10 -10)" fill="#ec4899" />

    {/* ear and earring */}
    <ellipse cx="-7.5" cy="2" rx="2" ry="3" fill={skin} stroke="#0004" strokeWidth=".6" />
    <circle cx="-7.5" cy="6.5" r="1.2" fill="#fbbf24" />

    {/* eye and eyebrow */}
    <ellipse cx="5.2" cy="-0.5" rx="2.6" ry="2" fill="#fff" />
    <circle cx="5.9" cy="-0.4" r="1.5" fill="#3b2314" />
    <circle cx="6.4" cy="-1" r=".5" fill="#fff" />
    <path d="M2.4 -1.7 Q5 -3.5 8 -1.9 L9.4 -3.1" stroke="#1b1210" strokeWidth="1" fill="none" strokeLinecap="round" />
    <path d="M2.2 -4.8 Q5 -6.2 8.4 -5" stroke={hair} strokeWidth="1.1" fill="none" strokeLinecap="round" />

    {/* lips */}
    <path d="M4.6 8.3 Q6.6 9.3 8.6 8.2" stroke="#b4535f" strokeWidth="1.3" fill="none" strokeLinecap="round" />
  </g>
);
const Head = ({ x, y, skin = SK, hair = HAIR, long }) => long ? <GirlHead x={x} y={y} skin={skin} hair={hair} /> : (
  <g transform={`translate(${x} ${y})`}>
    {long && <path d="M-12 -6 Q-17 24 -7 30 L4 18Z" fill={hair} />}

    {/* neck */}
    <path d="M-5 8 L-5 20 Q0 24 5 20 L5 8Z" fill={skin} />
    <path d="M-5 8 L-5 20 Q0 24 5 20 L5 14 Q0 17 -5 12Z" fill="#000" opacity=".16" />

    {/* face: fuller front so the mouth sits inside the outline */}
    <path d="M-10.5 -2 Q-11 -13 0 -13 Q11 -13 11.5 -2 Q11.5 7 8 11 Q1 15 -6 10 Q-10 6 -10.5 -2Z" fill={skin} />

    {/* nose: small, soft bump */}
    <path d="M11 0.5 Q13.6 3 11.2 5.4 Q10.4 5.6 9.8 5Z" fill={skin} />
    <path d="M10 5.6 Q11.2 5.9 11.8 5" stroke="#000" strokeOpacity=".22" strokeWidth=".8" fill="none" strokeLinecap="round" />

    {/* ear */}
    <ellipse cx="-9" cy="1" rx="2.2" ry="3.4" fill={skin} stroke="#0004" strokeWidth=".6" />

    {/* hair */}
    <path d="M-11 -2 Q-13 -17 0 -16 Q14 -16 11.5 -3 Q9 -9 2 -9.5 Q-6 -9.5 -11 -2Z" fill={hair} />

    {/* eye + eyebrow */}
    <ellipse cx="5.2" cy="-0.5" rx="2.6" ry="2" fill="#fff" />
    <circle cx="5.9" cy="-0.5" r="1.4" fill="#2b1a10" />
    <circle cx="6.3" cy="-1" r=".45" fill="#fff" />
    <path d="M2 -4.4 Q5 -6.2 8.6 -4.6" stroke={hair} fill="none" strokeWidth="1.5" strokeLinecap="round" />

    {/* mouth: one short, slightly smiling line, inside the face */}
    <path d="M4.4 8.4 Q6.6 9.6 8.4 8.4" stroke="#7a3a2e" strokeWidth="1.2" fill="none" strokeLinecap="round" />
  </g>
);
const Shoe = ({ x, y }) => (
  <g>
    <path d={`M${x - 9} ${y - 4} Q${x - 2} ${y - 7} ${x + 6} ${y - 3} Q${x + 13} ${y - 1} ${x + 12} ${y + 3} L${x - 9} ${y + 3}Z`} fill="#f8fafc" stroke="#475569" strokeWidth="1" />
    <rect x={x - 9} y={y + 2} width="21" height="3.5" rx="1.7" fill="#334155" />
  </g>
);
const Seg = ({ a, b, w1, w2, c }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L, ny = dx / L;
  if (nx * 0.5 + ny * 0.85 < 0) { nx = -nx; ny = -ny; }   // shadow side = lower right
  const q = (p, w, s) => `${p[0] + nx * (w / 2) * s},${p[1] + ny * (w / 2) * s}`;
  return (
    <g>
      <path d={`M${q(a, w1, 1)} L${q(b, w2, 1)} L${q(b, w2, -1)} L${q(a, w1, -1)}Z`} fill={c} />
      <circle cx={a[0]} cy={a[1]} r={w1 / 2} fill={c} />
      <circle cx={b[0]} cy={b[1]} r={w2 / 2} fill={c} />
      <path d={`M${q(a, w1, 1)} L${q(b, w2, 1)} L${q(b, w2, 0.1)} L${q(a, w1, 0.1)}Z`} fill="#000" opacity=".16" />
      <path d={`M${q(a, w1, -0.9)} L${q(b, w2, -0.9)} L${q(b, w2, -0.5)} L${q(a, w1, -0.5)}Z`} fill="#fff" opacity=".12" />
    </g>
  );
};
/* standing person, hip at (0,120), feet at y=195; faces right, k=-1 mirrors */
function Stand({ x = 0, k = 1, shirt = "#e4572e", pants = "#4b6a9b", la = 0, lb = 0, ka = 0, arms = "side", skin = SK, hair = HAIR, long, children }) {
  const A = useTween(la, 350), B = useTween(lb, 350), KN = useTween(ka, 350);
  const H = [0, 120], rad = (d) => (d * Math.PI) / 180;
  const leg = (a, kb, c) => {
    const t = rad(a), s = rad(a + kb);
    const kn = [H[0] - 36 * Math.sin(t), H[1] + 36 * Math.cos(t)];
    const an = [kn[0] - 34 * Math.sin(s), kn[1] + 34 * Math.cos(s)];
    return (
      <g>
        <Seg a={H} b={kn} w1={17} w2={13} c={c} />
        <Seg a={kn} b={an} w1={13} w2={9} c={c} />
        <g transform={`translate(${an[0]} ${an[1]}) rotate(${a + kb})`}>
          <path d="M-7 -3 L-7 5 L13 5 Q16 1 9 -1 L3 -4Z" fill="#f8fafc" stroke="#475569" strokeWidth="1" strokeLinejoin="round" />
          <rect x="-7" y="3.5" width="21" height="2.5" rx="1.2" fill="#334155" />
        </g>
      </g>
    );
  };
  return (
    <g transform={`translate(${x} 0) scale(${k} 1)`}>
      <g style={{ filter: "brightness(.72)" }}>{leg(B, 0, pants)}</g>
      <path d="M-12 76 Q-13 100 -10 122 L11 122 Q13 100 12 76 Q10 68 0 67 Q-10 68 -12 76Z" fill={shirt} />
      <path d="M5 72 Q12 98 10 122 L11 122 Q13 100 12 76Z" fill="#000" opacity=".15" />
      <path d="M-4 68 Q1 74 6 68" stroke="#000" strokeOpacity=".25" strokeWidth="2" fill="none" />
      <path d="M-11 116 L12 116 L13 126 Q1 131 -12 126Z" fill={pants} />
      <Head x={3} y={48} skin={skin} hair={hair} long={long} />
      <g transform="translate(3 48)">{children}</g>
      {leg(A, KN, pants)}
      {arms === "push" ? (
        <g>
          <Seg a={[1, 77]} b={[22, 88]} w1={11} w2={8.5} c={shirt} />
          <Seg a={[22, 88]} b={[42, 86]} w1={7.5} w2={6} c={skin} />
          <ellipse cx="45" cy="86" rx="5" ry="4" fill={skin} />
        </g>
      ) : (
        <g>
          <Seg a={[0, 77]} b={[-3, 98]} w1={11} w2={8.5} c={shirt} />
          <Seg a={[-3, 98]} b={[-2, 115]} w1={7.5} w2={6} c={skin} />
          <ellipse cx="-2" cy="119" rx="4" ry="5.5" fill={skin} />
        </g>
      )}
    </g>
  );
}

/* =========================================================
   1  Kicking a ball
   ========================================================= */
function Kick() {
  const [ph, setPh] = useState(0), later = useLater();
  const kick = () => { setPh(1); later(() => setPh(2), 1200); };
  const bx = useTween(ph === 2 ? 330 : 0, 1500), spin = useTween(ph === 2 ? 900 : 0, 1500);
  const ang = [35, -35, -60][ph];
  const ka = [70, 0, 25][ph]; 
  return (
    <>
      <Tank vb="0 0 560 220">
        <rect y="195" width="560" height="25" fill="#3f7d4e" />
        <Stand x={100} la={ang} ka={ka} shirt="#e4572e" />
        <ellipse cx={172 + bx} cy="196" rx="15" ry="3" fill="#000" opacity=".25" />
        <g transform={`translate(${172 + bx} 179) rotate(${spin}) scale(${ph === 1 ? 0.86 : 1} 1)`}>
          <circle r="16" fill="#fff" stroke="#222" strokeWidth="1.5" />
          <path d="M0 -7 L6 -3 L4 5 L-4 5 L-6 -3Z" fill="#222" />
          <path d="M-14 -8 L-6 -3 M14 -8 L6 -3 M-9 12 L-4 5 M9 12 L4 5 M0 -16 L0 -7" stroke="#222" strokeWidth="1.3" />
        </g>
        {ph === 1 && (
          <g>
            <Arrow x1="180" y1="148" x2="244" y2="148" c="g" />
            <Arrow x1="156" y1="148" x2="98" y2="148" c="r" />
            <text x="212" y="136" textAnchor="middle">on ball</text>
            <text x="127" y="136" textAnchor="middle">on foot</text>
          </g>
        )}
      </Tank>
      <div className="t66-btns"><Btn onClick={kick} disabled={ph === 1}>{ph === 0 ? "Kick the ball" : "Kick again"}</Btn>
        <Btn ghost onClick={() => setPh(0)} disabled={ph !== 2}>Reset</Btn></div>
      <Cards two items={[
        { k: "Force on the ball", v: "by your foot →", s: "pushes the ball forward", c: "g", off: ph === 0 },
        { k: "Force on your foot", v: "by the ball ←", s: "you feel this push", c: "r", off: ph === 0 },
      ]} />
      <Hint>{ph === 0 ? "Press the button and watch both forces at the moment of contact." : ph === 1 ? "At contact the foot pushes the ball, and the ball pushes back on the foot." : "The ball flew away, but your foot felt a force too."}</Hint>
      <Def h="Two objects are always involved">When you strike a ball with your foot, you feel a force applied by the ball on your foot. So both objects are affected. Newton’s third law of motion explains this.</Def>
    </>
  );
}

/* =========================================================
   2  Activity 6.5 – chair and table
   ========================================================= */
function Chair() {
  const [m, setM] = useState(0);
  const off = useTween(m < 0 ? -36 : m > 0 ? 34 : 0, 900);
  const sx = 262 + off, sy = 98, hx = sx - 8, H = [326, 126], el = ik([sx, sy], H, 56, 54);
  return (
    <>
      <Tank day vb="0 0 560 220">
        <rect y="196" width="560" height="24" fill="#cbd5e1" />
        <rect x="326" y="130" width="214" height="10" rx="3" fill="#a16207" />
        <rect x="338" y="140" width="10" height="56" fill="#854d0e" /><rect x="516" y="140" width="10" height="56" fill="#854d0e" />
        <text x="430" y="168" textAnchor="middle">heavy table</text>
        <Limb d={`M${hx - 26} 152 L${hx - 30} 98`} w={7} c="#374151" />
        <Limb d={`M${hx} 158 L${hx} 190`} w={5} c="#6b7280" />
        <Limb d={`M${hx - 30} 192 L${hx + 30} 192`} w={5} c="#6b7280" />
        {[-30, 30].map((d) => <circle key={d} cx={hx + d} cy="195" r="5" fill="#111827" />)}
        <rect x={hx - 30} y="152" width="62" height="8" rx="4" fill="#4b5563" />
        <Limb d={`M${hx} 147 L${hx + 44} 147`} w={15} c="#27406b" />
        <Limb d={`M${hx + 44} 147 L${hx + 46} 190`} w={13} c="#27406b" /><Shoe x={hx + 54} y={192} />
        <Limb d={`M${hx} 150 L${sx} ${sy + 4}`} w={24} c="#0ea5a4" />
        <Head x={sx + 4} y={76} skin="#d9a27a" hair="#4a2c1a" long />
        <Limb d={`M${sx} ${sy} L${el[0]} ${el[1]}`} w={9} c="#0ea5a4" />
        <Limb d={`M${el[0]} ${el[1]} L${H[0]} ${H[1]}`} w={7.5} c="#d9a27a" />
        <circle cx={H[0]} cy={H[1]} r="5" fill="#d9a27a" />
        {m < 0 && <g><Arrow x1="350" y1="52" x2="412" y2="52" c="g" /><Arrow x1="312" y1="52" x2="250" y2="52" c="r" />
          <text x="381" y="70" textAnchor="middle">on table</text><text x="281" y="70" textAnchor="middle">on girl</text></g>}
        {m > 0 && <g><Arrow x1="420" y1="52" x2="358" y2="52" c="g" /><Arrow x1="236" y1="52" x2="298" y2="52" c="r" />
          <text x="389" y="70" textAnchor="middle">on table</text><text x="267" y="70" textAnchor="middle">on girl</text></g>}
      </Tank>
      <div className="t66-btns">
        <Btn onClick={() => setM(-1)} disabled={m < 0}>Push the table forward</Btn>
        <Btn onClick={() => setM(1)} disabled={m > 0}>Pull the table toward you</Btn>
        <Btn ghost onClick={() => setM(0)} disabled={m === 0}>Reset chair</Btn>
      </div>
      <Cards two items={[
        { k: "Action: force on the table", v: m < 0 ? "forward →" : "toward her ←", s: "applied by the girl", c: "g", off: !m },
        { k: "Reaction: force on the girl", v: m < 0 ? "backward ←" : "forward →", s: "applied by the table", c: "r", off: !m },
      ]} />
      <Hint>{m === 0 ? "The girl sits on a chair with wheels. Try pushing, then pulling the table." : m < 0 ? "She pushed the table forward, and the chair rolled backward." : "She pulled the table toward her, and the chair rolled forward."}</Hint>
      <Def h="What do you conclude?">Each time you applied a force on the table, the table applied a force upon you in the opposite direction.</Def>
    </>
  );
}

/* =========================================================
   3  Walking and cycling
   ========================================================= */
function Walk() {
  const [mode, setMode] = useState(""), [surf, setSurf] = useState("grip"), [ph, setPh] = useState(0), later = useLater();
  const grip = surf === "grip", bike = mode === "bike";
  const go = () => { setPh(1); later(() => setPh(2), 1500); };
  const wx = useTween(!bike && ph === 2 && grip ? 100 : 0, 1100), bx = useTween(bike && ph === 2 ? 170 : 0, 1800);
  const la = ph === 1 ? -20 : ph === 2 ? (grip ? 12 : -10) : 0, lb = ph === 1 ? 24 : ph === 2 ? (grip ? -12 : 55) : 0;
  const rot = !bike && ph === 2 && !grip ? -72 : 0;
  const fx = bike ? 268 : 122;
  const arm = ik([270, 80], [308, 114], 34, 34);
  const foot = ph === 2 ? [262, 172] : [268, 192];
  return (
    <>
    <div className="t66-btns">
  <Chip on={mode === "walk"} onClick={() => { setMode("walk"); setPh(0); }}>Walking</Chip>
  <Chip on={bike} onClick={() => { setMode("bike"); setPh(0); }}>On a bicycle</Chip>
</div>
{mode === "walk" && (
  <div className="t66-btns">
    <Chip on={grip} onClick={() => { setSurf("grip"); setPh(0); }}>Rough floor</Chip>
    <Chip on={!grip} onClick={() => { setSurf("slip"); setPh(0); }}>Wet polished floor</Chip>
  </div>
)}
{!mode && <Hint>Tap Walking or On a bicycle to begin.</Hint>}
      <Tank day vb="0 0 560 240">
        <rect y="195" width="560" height="45" fill={bike || grip ? "#4b5563" : "#7dd3fc"} />
        {!bike && !grip && [60, 190, 330, 450].map((x) => <path key={x} d={`M${x} 205 h60`} stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />)}
        {bike ? (
          <g transform={`translate(${bx} 0)`}>
            {[200, 320].map((cx) => (
              <g key={cx}><circle cx={cx} cy="172" r="22" fill="none" stroke="#111827" strokeWidth="5" />
                <g className={ph === 2 && bx < 169 ? "t66-spin" : ""}>
                  {[0, 60, 120].map((a) => <line key={a} x1={cx - 20 * Math.cos(a * Math.PI / 180)} y1={172 - 20 * Math.sin(a * Math.PI / 180)} x2={cx + 20 * Math.cos(a * Math.PI / 180)} y2={172 + 20 * Math.sin(a * Math.PI / 180)} stroke="#9ca3af" strokeWidth="1.2" />)}
                </g></g>
            ))}
            <path d="M200 172 L252 172 L240 128 M252 172 L300 134 L240 128 M300 134 L320 172 M300 134 L296 116 L310 114" fill="none" stroke="#c2410c" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
            <rect x="228" y="122" width="24" height="6" rx="3" fill="#111827" />
            <Limb d="M244 120 L270 74" w={22} c="#7c3aed" />
            <Head x={276} y={52} skin="#d9a27a" hair="#2a1a12" />
            <Limb d="M244 122 L274 148" w={14} c="#1f2937" /><Limb d={`M274 148 L${foot[0]} ${foot[1]}`} w={12} c="#1f2937" /><Shoe x={foot[0] + 6} y={foot[1] + 2} />
            <Limb d={`M270 80 L${arm[0]} ${arm[1]}`} w={8} c="#7c3aed" /><Limb d={`M${arm[0]} ${arm[1]} L308 114`} w={7} c="#d9a27a" />
          </g>
        ) : (
          <g style={{ transform: `rotate(${rot}deg)`, transformOrigin: "150px 195px", transition: "transform 1s ease-in" }}>
            <Stand x={150 + wx} la={la} lb={lb} shirt="#7c3aed" pants="#27406b" skin="#d9a27a" hair="#2a1a12" />
          </g>
        )}
        {ph === 1 && (
          <g>
            <Arrow x1={fx + 20} y1="209" x2={fx - 30} y2="209" c="r" />
            <Arrow x1={fx - 30} y1="226" x2={grip ? fx + 20 : fx - 6} y2="226" c="g" dash={grip ? undefined : "4 4"} />
            <text x={fx + 34} y="213">Foot pushes the ground backward</text>
            <text x={fx + 34} y="230">{grip ? "Friction: ground pushes the foot forward" : "Almost no friction: the foot slips"}</text>
          </g>
        )}
      </Tank>
      <div className="t66-btns"><Btn onClick={go} disabled={ph === 1}>{bike ? "Push the ground backward with your feet" : "Take a step"}</Btn>
        <Btn ghost onClick={() => setPh(0)} disabled={ph !== 2}>Try again</Btn></div>
      <Hint>{ph === 0 ? "Without pedalling, how can the bicycle start to move? Push the ground and see." : ph === 1 ? "You push the ground backward. The ground pushes you forward." : bike ? "The bicycle moves forward along with the rider." : grip ? "The friction force from the ground moved the walker forward." : "With no friction the foot slipped backward and the walker fell."}</Hint>
      <Def h="Bridging Science and Society">While walking or running, when your foot tries to slide backward, the force of friction acts in the forward direction. Grooves on footwear soles and on tyres increase the friction between the floor and soles, or the tyres and the road. That is why it is difficult to walk on wet polished floors or ice, and risky to drive on roads covered with water or snow.</Def>
    </>
  );
}

/* =========================================================
   4  Activity 6.6 – spring balances
   ========================================================= */
const SC = 10.8;
function Gauge({ x, val, name }) {
  return (
    <g>
      <rect x={x} y="60" width="140" height="58" rx="8" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
      <text x={x + 70} y="55" textAnchor="middle">{name}</text>
      <line x1={x + 16} y1="100" x2={x + 124} y2="100" stroke="#334155" strokeWidth="1.5" />
      {[...Array(11).keys()].map((n) => <line key={n} x1={x + 16 + n * SC} y1="96" x2={x + 16 + n * SC} y2={n % 5 ? 100 : 104} stroke="#334155" strokeWidth="1.2" />)}
      {[0, 5, 10].map((n) => <text key={n} x={x + 16 + n * SC} y="114" textAnchor="middle" style={{ fill: "#334155" }}>{n}</text>)}
      <path d={`M${x + 16 + val * SC - 5} 76 L${x + 16 + val * SC + 5} 76 L${x + 16 + val * SC} 92Z`} fill="#dc2626" />
    </g>
  );
}
function Springs() {
  const [F, setF] = useState(0), [pred, setPred] = useState(null);
  const f = useTween(F, 500), ext = f * 3;
  return (
    <>
      <Hint><b>Predict first:</b> if you pull balance B, what will balance A read?</Hint>
      <div className="t66-btns">
        {[["less", "Less than B"], ["same", "Same as B"], ["more", "More than B"]].map(([k, t]) => <Chip key={k} on={pred === k} onClick={() => setPred(k)}>{t}</Chip>)}
      </div>
      <Tank vb="0 0 560 170">
        <rect x="0" y="40" width="14" height="100" fill="#94a3b8" />
        {[50, 66, 82, 98, 114, 130].map((y) => <line key={y} x1="0" y1={y + 10} x2="14" y2={y} stroke="#475569" strokeWidth="2" />)}
        <Gauge x={14} val={f} name="Spring balance A" />
        <line x1="154" y1="90" x2={206 + ext} y2="90" stroke="#94a3b8" strokeWidth="4" />
        <circle cx="158" cy="90" r="5" fill="none" stroke="#e2e8f0" strokeWidth="2.5" /><circle cx={204 + ext} cy="90" r="5" fill="none" stroke="#e2e8f0" strokeWidth="2.5" />
        <Gauge x={210 + ext} val={f} name="Spring balance B" />
        <circle cx={356 + ext} cy="90" r="5" fill="none" stroke="#e2e8f0" strokeWidth="2.5" />
        <Limb d={`M${484 + ext * 0} 90 L${372 + ext} 90`} w={15} c="#d9a27a" />
        <Limb d="M580 90 L480 90" w={26} c="#0ea5a4" />
        <ellipse cx={372 + ext} cy="90" rx="11" ry="10" fill="#d9a27a" /><ellipse cx={366 + ext} cy="82" rx="7" ry="3.5" fill="#cf936b" />
        {F > 0 && <g>
          <Arrow x1="60" y1="146" x2={60 + F * 9} y2="146" c="g" /><text x="60" y="162">on A by B</text>
          <Arrow x1={330 + ext} y1="146" x2={330 + ext - F * 9} y2="146" c="r" /><text x={330 + ext - F * 9} y="162">on B by A</text>
        </g>}
      </Tank>
      <div className="t66-btns">
        <Btn onClick={() => setF(Math.min(F + 2, 10))} disabled={F >= 10}>Pull harder (+2 N)</Btn>
        <Btn ghost onClick={() => setF(0)} disabled={F === 0}>Let go</Btn>
      </div>
      <Cards two items={[{ k: "Balance A reads", v: `${F.toFixed(0)} N`, c: "g", off: !F }, { k: "Balance B reads", v: `${F.toFixed(0)} N`, c: "r", off: !F }]} />
      <Hint>{F === 0 ? "Pull B again and again with different strengths." : pred === "same" ? "Your prediction matched: both readings are always equal." : "Both readings are always equal, whatever the pull."}</Hint>
      <Def h="What does it indicate?">The readings of the two scales are the same every time. The forces applied by them on each other in opposite directions are equal in magnitude.</Def>
    </>
  );
}

/* =========================================================
   5  The law – two skaters
   ========================================================= */
function Law() {
  const [pushed, setPushed] = useState(false), [sel, setSel] = useState(null);
  const d = useTween(pushed ? 120 : 0, 1600);
  const Sk = ({ id, x, k, shirt, skin, hair, long }) => (
   <g onClick={() => setSel(id)} className={"pick" + (sel === id ? " glow" : "")}>
      <Stand x={x} k={k} shirt={shirt} pants="#1f2937" skin={skin} hair={hair} long={long} arms={pushed && d > 20 ? "side" : "push"} />
    </g>
  );
  return (
    <>
      <Tank vb="0 0 560 240">
        <rect y="195" width="560" height="45" fill="#cfe8f5" />
        <Sk id="L" x={238 - d} k={1} shirt="#e11d48" skin={SK} hair={HAIR} />
        <Sk id="R" x={322 + d} k={-1} shirt="#2563eb" skin="#d9a27a" hair="#4a2c1a" long />
        {pushed && d < 118 && (
          <g>
            <Arrow x1="262" y1="40" x2="326" y2="40" c="g" o={sel === "L" ? 0.35 : 1} />
            <Arrow x1="298" y1="62" x2="234" y2="62" c="r" o={sel === "R" ? 0.35 : 1} />
          </g>
        )}
        <text x={238 - d} y="226" textAnchor="middle" className="on-dark">Object 1</text>
        <text x={322 + d} y="226" textAnchor="middle" className="on-dark">Object 2</text>
      </Tank>
      <div className="t66-btns"><Btn onClick={() => setPushed(true)} disabled={pushed}>Push each other</Btn><Btn ghost onClick={() => { setPushed(false); setSel(null); }} disabled={!pushed}>Reset</Btn></div>
      <Cards two items={[
        { k: "Force on Object 2", v: "→ by Object 1", s: "tap Object 2 to focus", c: "g", off: !pushed || sel === "L" },
        { k: "Force on Object 1", v: "← by Object 2", s: "tap Object 1 to focus", c: "r", off: !pushed || sel === "R" },
      ]} />
      <Hint>{!pushed ? "Press the button, then tap a skater to see the force acting on that skater." : "Equal in size, opposite in direction, and each acts on a different skater."}</Hint>
      <Def h="Newton’s third law of motion">Whenever one object is exerting a force on a second object, the second object is simultaneously exerting an equal and opposite force on the first object.</Def>
      <Def note h="Note">The forces always occur in pairs but remember that these two forces act on two different objects.</Def>
    </>
  );
}

/* =========================================================
   6  Climbing a coconut tree
   ========================================================= */
function Tree() {
  const [pos, setPos] = useState(0), [rough, setRough] = useState(true), [act, setAct] = useState(false), later = useLater();
  const v = useTween(pos, 1400);
  const slip = useTween(act && !rough ? 1 : 0, 400);
  const climb = () => {
    setAct(true); later(() => setAct(false), 1600);
    if (rough) setPos((p) => Math.min(p + 1, 4));
  };

  // hands move first, then the body, then the feet
  const n = Math.floor(v), f = v - n;
  const part = (a, b) => n + Math.max(0, Math.min((f - a) / (b - a), 1));
  const tx = (y) => 236 + ((300 - y) * 10) / 240; // left edge of the trunk

  const hipY = 262 - 34 * part(0.25, 0.75) + slip * 8;
  const handY = 200 - 34 * part(0, 0.35);
  const footY = 292 - 34 * part(0.55, 1) + slip * 8;

  const hip = [tx(hipY) - 34, hipY];
  const sh = [tx(hipY) - 26, hipY - 40];
  const nearHand = [tx(handY) + 10, handY];
  const farHand = [tx(handY) + 26, handY - 8];
  const nearFoot = [tx(footY) - 6, footY];
  const farFoot = [tx(footY) + 8, footY - 14];

  const arm = (s, h, shade) => {
    const e = ik(s, h, 38, 36);
    return (
      <g style={{ filter: shade ? "brightness(.7)" : "none" }}>
        <Limb d={`M${s[0]} ${s[1]} L${e[0]} ${e[1]}`} w={10} c="#e4572e" />
        <Limb d={`M${e[0]} ${e[1]} L${h[0]} ${h[1]}`} w={8} c="#d9a27a" />
        <circle cx={h[0]} cy={h[1]} r="5" fill="#d9a27a" />
      </g>
    );
  };
  const leg = (foot, angle, shade) => {
    const k = ik(foot, hip, 36, 38);
    return (
      <g style={{ filter: shade ? "brightness(.7)" : "none" }}>
        <Limb d={`M${hip[0]} ${hip[1]} L${k[0]} ${k[1]}`} w={15} c="#27406b" />
        <Limb d={`M${k[0]} ${k[1]} L${foot[0]} ${foot[1]}`} w={12} c="#27406b" />
        {angle !== null && <g transform={`rotate(${angle} ${foot[0]} ${foot[1]})`}><Shoe x={foot[0]} y={foot[1]} /></g>}
      </g>
    );
  };

  return (
    <>
      <div className="t66-btns"><Chip on={rough} onClick={() => { setRough(true); setPos(0); }}>Rough trunk</Chip><Chip on={!rough} onClick={() => { setRough(false); setPos(0); }}>Smooth, slippery trunk</Chip></div>
      <Tank day tall vb="0 0 360 330">
        <rect y="300" width="360" height="30" fill="#3f7d4e" />
        {/* far arm and leg go behind the trunk */}
        {arm([sh[0] + 6, sh[1] - 2], farHand, true)}
        {leg(farFoot, null, true)}

        <path d="M236 300 Q240 170 246 60 L264 60 Q266 170 270 300Z" fill={rough ? "#8d6e63" : "#c4a484"} />
        {[...Array(12).keys()].map((i) => <path key={i} d={`M${238 + i * 0.3} ${290 - i * 20} q14 6 28 0`} stroke="#5d4037" strokeWidth="1.5" fill="none" opacity={rough ? 1 : 0.25} />)}
        {[[-60, -6], [-34, -34], [0, -42], [34, -30], [60, 0], [-48, 14], [48, 16]].map(([dx, dy], i) => <path key={i} d={`M255 52 Q${255 + dx * 0.6} ${52 + dy - 24} ${255 + dx} ${52 + dy + 10}`} stroke="#2f7d3a" strokeWidth="9" fill="none" strokeLinecap="round" />)}
        {[[246, 62], [264, 64], [255, 70]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="7" fill="#6b4423" className={pos === 4 ? "glow" : ""} />)}

        {/* body, near leg and near arm */}
        <Limb d={`M${hip[0]} ${hip[1]} L${sh[0]} ${sh[1]}`} w={22} c="#e4572e" />
        <Head x={sh[0] + 2} y={sh[1] - 20} skin="#d9a27a" hair="#2a1a12" />
        {leg(nearFoot, -20, false)}
        {arm(sh, nearHand, false)}

        {act && (
          <g>
            <Arrow x1={tx(footY) - 50} y1={footY - 26} x2={tx(footY) - 50} y2={footY + 12} c="r" />
            <Arrow x1={tx(footY) - 68} y1={footY + 12} x2={tx(footY) - 68} y2={rough ? footY - 26 : footY - 4} c="g" dash={rough ? undefined : "4 4"} />
            <text x={tx(footY) - 78} y={footY - 12} textAnchor="end">{rough ? "Friction pushes you up" : "Hardly any friction"}</text>
            <text x={tx(footY) - 78} y={footY + 8} textAnchor="end">Feet push trunk down</text>
          </g>
        )}
      </Tank>
      <div className="t66-btns"><Btn onClick={climb} disabled={act || (rough && pos === 4)}>Push the trunk down with your legs</Btn><Btn ghost onClick={() => setPos(0)} disabled={pos === 0}>Back to the ground</Btn></div>
      <Hint>{pos === 4 && !act ? "You reached the coconuts!" : act ? (rough ? "Arms hold the trunk, legs push it down, and friction pushes the climber up." : "On a smooth trunk the feet slip, so there is no climbing.") : "Climb step by step. Then try the smooth trunk."}</Hint>
      <Def h="Why is it harder on a smooth trunk?">The friction between the trunk and the legs of the person pushes the person upwards by an equal force. It is harder to climb up the smooth tree trunks that have lesser friction.</Def>
    </>
  );
}

/* =========================================================
   7  Rowing a canoe
   ========================================================= */
const waves = "M-80 154 " + Array.from({ length: 30 }, () => "q10 -7 20 0 t20 0").join(" ");
/* p = time, lean = body angle, x/y = top hand, a = paddle angle, k = paddle length */
const STROKE = [
  { p: 0,    lean: 6,  x: 148, y: 92,  a: -20, k: 1 },
  { p: 0.22, lean: 17, x: 164, y: 86,  a: -38, k: 1 },
  { p: 0.32, lean: 14, x: 162, y: 97,  a: -28, k: 1 },
  { p: 0.48, lean: 3,  x: 144, y: 101, a: 0,   k: 1 },
  { p: 0.64, lean: -8, x: 125, y: 102, a: 30,  k: 1 },
  { p: 0.76, lean: -5, x: 128, y: 88,  a: 48,  k: 0.9 },
  { p: 0.88, lean: 6,  x: 147, y: 70,  a: 10,  k: 0.68 },
  { p: 1,    lean: 6,  x: 148, y: 92,  a: -20, k: 1 },
];

const poseAt = (p) => {
  const n = STROKE.length - 1;
  let i = 0;
  while (i < n - 1 && p > STROKE[i + 1].p) i++;
  const A = STROKE[i], B = STROKE[i + 1], Z = STROKE[(i - 1 + n) % n], C = STROKE[(i + 2) % n || n];
  const u = (p - A.p) / (B.p - A.p), u2 = u * u, u3 = u2 * u;
  const out = {};
  ["lean", "x", "y", "a", "k"].forEach((key) => {
    const m1 = (B[key] - Z[key]) / 2, m2 = (C[key] - A[key]) / 2;
    out[key] = (2 * u3 - 3 * u2 + 1) * A[key] + (u3 - 2 * u2 + u) * m1 +
      (-2 * u3 + 3 * u2) * B[key] + (u3 - u2) * m2;
  });
  return out;
};

function Canoe() {
  const [hard, setHard] = useState(false);
  const [p, setP] = useState(0);
  const [cx, setCx] = useState(40);
  const [busy, setBusy] = useState(false);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const row = () => {
    const from = cx > 300 ? 40 : cx;
    const dist = hard ? 120 : 60;
    const ms = hard ? 1500 : 2100;
    const t0 = performance.now();
    setBusy(true);
    const tick = (now) => {
      const q = Math.max(0, Math.min((now - t0) / ms, 1));
      const g = Math.max(0, Math.min((q - 0.28) / 0.72, 1));
      setP(q);
      setCx(from + dist * (1 - Math.pow(1 - g, 2)) * Math.min(1, g * 3));
      if (q < 1) raf.current = requestAnimationFrame(tick);
      else { setP(0); setBusy(false); }
    };
    raf.current = requestAnimationFrame(tick);
  };

  const s = poseAt(p);
  const rl = (s.lean * Math.PI) / 180, ra = (s.a * Math.PI) / 180;
  const hip = [120, 142];
  const sh = [hip[0] + 46 * Math.sin(rl), hip[1] - 46 * Math.cos(rl)];
  const top = [s.x, s.y];
  const on = (d) => [top[0] - d * s.k * Math.sin(ra), top[1] + d * s.k * Math.cos(ra)];
  const low = on(42), blade = on(84);
  const farSh = [sh[0] + 5, sh[1] + 2];
  const e1 = ik(farSh, top, 34, 32), e2 = ik(sh, low, 34, 32);
  const pull = p > 0.27 && p < 0.7;
  const splash = p > 0.27 && p < 0.82;
  const st = Math.max(0, Math.min((p - 0.27) / 0.55, 1));
  const push = hard ? 40 : 76;

  return (
    <>
      <div className="t66-btns">
        <Chip on={!hard} onClick={() => setHard(false)} disabled={busy}>Gentle stroke</Chip>
        <Chip on={hard} onClick={() => setHard(true)} disabled={busy}>Harder stroke</Chip>
      </div>
      <Tank day vb="0 0 560 240">
        <path d="M0 150 L70 110 L130 150Z M100 150 L190 90 L270 150Z M330 150 L420 100 L520 150Z" fill="#7aa874" />
        <rect y="150" width="560" height="90" fill="#1e6fa8" />
        <g className="t66-wave" opacity=".55"><path d={waves} fill="none" stroke="#fff" strokeWidth="2" /></g>
        <g transform={`translate(${cx} 0)`}>
          <path d="M0 146 Q8 170 50 172 L180 172 Q222 170 230 146Z" fill="#c2410c" />
          <path d="M0 146 L230 146" stroke="#7c2d12" strokeWidth="4" />
          <Limb d="M120 140 L150 128 L176 144" w={14} c="#27406b" /><Shoe x={184} y={146} />

          {/* far arm */}
          <g style={{ filter: "brightness(.75)" }}>
            <Limb d={`M${farSh[0]} ${farSh[1]} L${e1[0]} ${e1[1]}`} w={9} c="#f59e0b" />
            <Limb d={`M${e1[0]} ${e1[1]} L${top[0]} ${top[1]}`} w={7.5} c="#d9a27a" />
          </g>

          {/* body and head */}
          <Limb d={`M${hip[0]} ${hip[1]} L${sh[0]} ${sh[1]}`} w={24} c="#f59e0b" />
          <Head x={sh[0] + 3} y={sh[1] - 22} skin="#d9a27a" hair="#4a2c1a" />

          {/* paddle */}
          <g transform={`translate(${top[0]} ${top[1]}) rotate(${s.a}) scale(1 ${s.k})`}>
            <line x1="0" y1="0" x2="0" y2="72" stroke="#a16207" strokeWidth="5" strokeLinecap="round" />
            <path d="M-4 68 Q-11 78 -9 94 Q0 104 9 94 Q11 78 4 68Z" fill="#d97706" stroke="#7c2d12" strokeWidth="1.5" />
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#7c2d12" strokeWidth="5" strokeLinecap="round" />
          </g>
          <circle cx={top[0]} cy={top[1]} r="4.5" fill="#d9a27a" />

          {/* near arm */}
          <Limb d={`M${sh[0]} ${sh[1]} L${e2[0]} ${e2[1]}`} w={9} c="#f59e0b" />
          <Limb d={`M${e2[0]} ${e2[1]} L${low[0]} ${low[1]}`} w={7.5} c="#d9a27a" />
          <circle cx={low[0]} cy={low[1]} r="5" fill="#d9a27a" />

          {/* water and splash */}
          {blade[1] > 150 && <rect x={blade[0] - 20} y="173" width="40" height="22" fill="#1e6fa8" opacity=".55" />}
          {splash && [-1.4, -0.7, 0.2, 0.9].map((d, n) => (
            <circle key={n} cx={blade[0] + d * 18 * st} cy={152 - Math.sin(st * Math.PI) * (hard ? 22 : 12) * (1 - n * 0.15)}
              r={hard ? 3 : 2.2} fill="#e0f2fe" opacity={1 - st} />
          ))}

          {pull && (
            <g>
              <Arrow x1="130" y1="196" x2={push} y2="196" c="r" />
              <Arrow x1={push} y1="218" x2="130" y2="218" c="g" />
              <text x="140" y="200">Paddle pushes water backward</text>
              <text x="140" y="222">Water pushes paddle forward</text>
            </g>
          )}
        </g>
      </Tank>
      <div className="t66-btns">
        <Btn onClick={row} disabled={busy}>Paddle backward</Btn>
        <Btn ghost onClick={() => setCx(40)} disabled={busy || cx === 40}>Back to start</Btn>
      </div>
      <Hint>{pull ? "The two forces act on different objects, the paddle and the water, so they do not cancel." : "Pull the paddle back through the water. Try both stroke strengths."}</Hint>
      <Def h="Harder strokes">When the canoeist pushes harder on the water, the forward force on the paddle is larger, and the canoe’s velocity increases.</Def>
      <Def note h="Threads of Curiosity">Apart from how hard one paddles, other factors such as drag, water currents, the mass of the canoe and the style of rowing also affect the speed of a canoe.</Def>
    </>
  );
}
/* =========================================================
   8  Activity 6.7 – balloon on a thread
   ========================================================= */
function Balloon() {
  const [st, setSt] = useState(0), [fly, setFly] = useState(false), later = useLater();
  const infl = useTween(st === 0 ? 0.1 : st === 1 ? 1 : 0.25, 1200), bx = useTween(st === 2 ? 410 : 130, 2300);
  const rx = 18 + 30 * infl, ry = 14 + 22 * infl;
  const release = () => { setSt(2); setFly(true); later(() => setFly(false), 2400); };
  return (
    <>
      <Tank day vb="0 0 560 210">
        <rect x="0" y="40" width="560" height="170" fill="#e2e8f0" opacity=".5" />
        {[16, 544].map((x) => <g key={x}><rect x={x - 5} y="70" width="10" height="26" rx="3" fill="#64748b" /><circle cx={x} cy="82" r="4" fill="#334155" /></g>)}
        <line x1="21" y1="82" x2="539" y2="82" stroke="#334155" strokeWidth="2" />
        <g transform={`translate(${bx} 0)`}>
          <rect x={-18} y="76" width="36" height="9" rx="4" fill="#f59e0b" />
          <ellipse cx="0" cy="130" rx={rx} ry={ry} fill="#ef4444" /><ellipse cx={rx * 0.3} cy={130 - ry * 0.4} rx={rx * 0.18} ry={ry * 0.25} fill="#fff" opacity=".35" />
          <path d={`M${-rx} 130 l${-10} -5 v10z`} fill="#b91c1c" />
          {st === 1 && <><line x1={-rx - 8} y1="130" x2={-rx - 22} y2="130" stroke="#334155" strokeWidth="3" /><circle cx={-rx - 8} cy="130" r="3" fill="#334155" /></>}
          {fly && [0, 0.18, 0.36].map((dl) => <circle key={dl} className="t66-jet" style={{ "--jx": "-70px", animationDelay: `${dl}s` }} cx={-rx - 10} cy={130 + dl * 20 - 4} r="3.5" fill="#93c5fd" />)}
          {fly && <g><Arrow x1={-rx} y1="180" x2={-rx - 60} y2="180" c="r" /><Arrow x1={-rx - 20} y1="198" x2={-rx + 40} y2="198" c="g" />
            <text x={-rx + 6} y="184">air pushed out</text><text x={-rx + 50} y="202">air pushes balloon</text></g>}
        </g>
      </Tank>
      <div className="t66-btns">
        <Btn onClick={() => setSt(1)} disabled={st !== 0}>Steps 1–3: Inflate and tie the neck</Btn>
        <Btn onClick={release} disabled={st !== 1}>Step 5: Remove the tie</Btn>
        <Btn ghost onClick={() => setSt(0)} disabled={st === 0 || fly}>Reset</Btn>
      </div>
      <Hint>{st === 0 ? "A straw on the balloon slides along a taut thread. Inflate the balloon first." : st === 1 ? "The air is trapped. Now let it go." : "The air rushes left, the balloon moves right."}</Hint>
      <Def h="Why does the balloon move?">The stretched material of the balloon applies a force on the air molecules inside to expel them as it shrinks in size. The air rushing out exerts an equal force on the balloon material in the opposite direction. This force causes the balloon to start moving in a direction opposite to the direction in which the air is rushing out.</Def>
    </>
  );
}

/* =========================================================
   9  Rocket and lander
   ========================================================= */
function Rocket() {
  const [mode, setMode] = useState("launch"), [on, setOn] = useState(false), [s, setS] = useState(0), [burn, setBurn] = useState(false), later = useLater();
  const ry = useTween(on ? 240 : 0, 3200), ly = useTween([40, 105, 165, 222][s], 1100);
  const fire = () => { setS((v) => Math.min(v + 1, 3)); setBurn(true); later(() => setBurn(false), 1400); };
  const spd = [6, 4, 2, 0][s];
  return (
    <>
      <div className="t66-btns"><Chip on={mode === "launch"} onClick={() => { setMode("launch"); setOn(false); }}>Launch</Chip><Chip on={mode === "land"} onClick={() => { setMode("land"); setS(0); setBurn(false); }}>Landing on the Moon</Chip></div>
      {mode === "launch" ? (
        <Tank space tall vb="0 0 360 340">
          <rect y="300" width="360" height="40" fill="#475569" />
          <g transform={`translate(0 ${-ry})`}>
            <path d="M180 60 Q198 90 198 120 L162 120 Q162 90 180 60Z" fill="#e5e7eb" />
            <rect x="162" y="120" width="36" height="150" fill="#f1f5f9" /><rect x="162" y="150" width="36" height="12" fill="#f97316" /><rect x="162" y="180" width="36" height="6" fill="#1d4ed8" />
            <rect x="148" y="170" width="14" height="100" rx="3" fill="#cbd5e1" /><rect x="198" y="170" width="14" height="100" rx="3" fill="#cbd5e1" />
            <path d="M148 250 L132 282 L148 270Z M212 250 L228 282 L212 270Z" fill="#64748b" />
            <path d="M168 270 h24 l6 12 h-36z" fill="#334155" />
            {on && <g><path className="t66-flame" d="M170 282 Q180 340 190 282Z" fill="#fb923c" /><path className="t66-flame" d="M174 282 Q180 316 186 282Z" fill="#fde047" />
              {[0, 0.2, 0.4].map((d) => <circle key={d} className="t66-down" style={{ animationDelay: `${d}s` }} cx={176 + d * 20} cy="296" r="4" fill="#fed7aa" />)}
              <Arrow x1="226" y1="262" x2="226" y2="210" c="g" /><Arrow x1="226" y1="290" x2="226" y2="338" c="r" />
              <text x="236" y="240" className="on-dark">Exhaust pushes</text><text x="236" y="252" className="on-dark">rocket up</text>
              <text x="236" y="314" className="on-dark">Engine pushes</text><text x="236" y="326" className="on-dark">exhaust gas down</text></g>}
          </g>
        </Tank>
      ) : (
        <Tank space tall vb="0 0 360 340">
          <path d="M0 300 Q180 270 360 300 V340 H0Z" fill="#9ca3af" /><circle cx="90" cy="310" r="9" fill="#6b7280" /><circle cx="270" cy="316" r="6" fill="#6b7280" />
          <g transform={`translate(0 ${ly})`}>
            <path d="M158 40 L202 40 L196 66 L164 66Z" fill="#d4af37" /><rect x="164" y="66" width="32" height="20" fill="#cbd5e1" />
            <path d="M164 86 L146 118 M196 86 L214 118" stroke="#e5e7eb" strokeWidth="4" strokeLinecap="round" /><path d="M138 120 h16 M206 120 h16" stroke="#e5e7eb" strokeWidth="5" strokeLinecap="round" />
            <path d="M174 86 h12 l3 8 h-18z" fill="#334155" />
            {burn && <g><path className="t66-flame" d="M174 94 Q180 140 186 94Z" fill="#fb923c" />
              <Arrow x1="230" y1="90" x2="230" y2="44" c="g" /><Arrow x1="230" y1="100" x2="230" y2="146" c="r" />
              <text x="240" y="66" className="on-dark">Gas pushes lander up</text><text x="240" y="130" className="on-dark">Engine pushes gas down</text></g>}
          </g>
        </Tank>
      )}
      {mode === "launch"
        ? <div className="t66-btns"><Btn onClick={() => setOn(true)} disabled={on}>Ignite the engine</Btn><Btn ghost onClick={() => setOn(false)} disabled={!on}>Reset</Btn></div>
        : <><div className="t66-btns"><Btn onClick={fire} disabled={s === 3 || burn}>Fire the engine downward</Btn><Btn ghost onClick={() => setS(0)} disabled={s === 0}>Reset</Btn></div>
          <div className="t66-lane"><span>Landing speed: <b>{spd}</b> {s === 3 ? "(soft landing near the south pole)" : "m/s"}</span><div className="t66-meter"><i style={{ width: `${(spd / 6) * 100}%` }} /></div></div></>}
      <Hint>{mode === "launch" ? (on ? "Gases rush out downward; the upward force is larger than the weight, so the net force is upward." : "A rocket’s engine pushes exhaust gas downward.") : "Firing the engine downward gives an upward force that opposes the motion and slows the lander."}</Hint>
      <Def note h="Note">The pair of equal and opposite forces acts on two different objects, so they do not balance each other. On the other hand, if two equal and opposite forces act on the same object, they balance each other.</Def>
    </>
  );
}

/* =========================================================
   10  Contact and non-contact forces
   ========================================================= */
function Force2() {
  const [mode, setMode] = useState(""), [pole, setPole] = useState("att"), [go, setGo] = useState(false);
  const t = useTween(go ? 1 : 0, 1600), att = pole === "att";
  const lx = att ? 60 + 100 * t : 170 - 100 * t, rx = att ? 390 - 100 * t : 290 + 100 * t;
  const Mag = ({ x, flip }) => (
    <g transform={`translate(${x} 0)`}>
      <rect x="0" y="146" width="110" height="10" rx="3" fill="#475569" />
      {[16, 94].map((cx) => <circle key={cx} cx={cx} cy="160" r="7" fill="#111827" stroke="#9ca3af" strokeWidth="2" />)}
      <rect x="8" y="116" width="46" height="30" rx="3" fill={flip ? "#2563eb" : "#dc2626"} /><rect x="54" y="116" width="46" height="30" rx="3" fill={flip ? "#dc2626" : "#2563eb"} />
      <text x="31" y="136" textAnchor="middle" className="on-dark">{flip ? "S" : "N"}</text><text x="77" y="136" textAnchor="middle" className="on-dark">{flip ? "N" : "S"}</text>
    </g>
  );
  const ang = 18 * t;
  return (
    <>
      <div className="t66-btns">
  <Chip on={mode === "mag"} onClick={() => { setMode("mag"); setGo(false); }}>Bar magnets</Chip>
  <Chip on={mode === "bal"} onClick={() => { setMode("bal"); setGo(false); }}>Charged balloons</Chip>
</div>
{mode === "mag" && (
  <div className="t66-btns">
    <Chip on={att} onClick={() => { setPole("att"); setGo(false); }}>Opposite poles face</Chip>
    <Chip on={!att} onClick={() => { setPole("rep"); setGo(false); }}>Same poles face</Chip>
  </div>
)}
{!mode && <Hint>Tap Bar magnets or Charged balloons to begin.</Hint>}
      <Tank day vb="0 0 560 220">
        {mode === "mag" ? (
          <g>
            <rect y="166" width="560" height="54" fill="#a16207" />
            <Mag x={lx} /><Mag x={rx} flip={!att} />
            {go && t < 0.98 && <g>
            <Arrow x1={lx + 55} y1="100" x2={att ? lx + 115 : lx - 5} y2="100" c="r" />
<Arrow x1={rx + 55} y1="100" x2={att ? rx - 5 : rx + 115} y2="100" c="g" />
<text x={lx + 55} y="88" textAnchor="middle">on left magnet</text>
<text x={rx + 55} y="88" textAnchor="middle">on right magnet</text> </g>}
          </g>
        ) : (
          <g>
            <rect x="200" y="26" width="160" height="8" rx="4" fill="#78350f" />
            {[[240, -1], [320, 1]].map(([x, s]) => (
              <g key={x} transform={`rotate(${s * ang} ${x} 30)`}>
                <line x1={x} y1="30" x2={x} y2="140" stroke="#334155" strokeWidth="1.5" />
                <ellipse cx={x} cy="168" rx="26" ry="32" fill="#7c3aed" /><ellipse cx={x - 8} cy="156" rx="6" ry="10" fill="#fff" opacity=".3" />
                {go && <text x={x} y="172" textAnchor="middle" className="on-dark t66-big">−  −</text>}
              </g>
            ))}
            {go && t > 0.9 && <g><Arrow x1="240" y1="205" x2="190" y2="205" c="r" /><Arrow x1="320" y1="205" x2="370" y2="205" c="g" /></g>}
          </g>
        )}
      </Tank>
      <div className="t66-btns"><Btn onClick={() => setGo(true)} disabled={go}>{mode === "mag" ? "Release the carts" : "Rub both balloons with wool"}</Btn><Btn ghost onClick={() => setGo(false)} disabled={!go}>Reset</Btn></div>
      <Hint>{mode === "mag" ? (go ? "Neither magnet touches the other, yet both feel equal and opposite forces." : "Choose which poles face each other, then release the carts.") : (go ? "Similar charges repel: each balloon pushes the other with an equal and opposite force." : "Two balloons hang side by side. Charge them and watch.")}</Hint>
      <Def h="Contact or non-contact?">Newton’s third law applies to all types of forces, contact or non-contact, as we come across in everyday mechanical situations.</Def>
    </>
  );
}

/* =========================================================
   11  Example 6.7 – Earth and fruit
   ========================================================= */
function Fruit() {
  const [f, setF] = useState(0), later = useLater();
  const fy = useTween(f ? 186 : 112, 900);
  const drop = () => { setF(1); later(() => setF(2), 1000); };
  return (
    <>
      <Tank day vb="0 0 560 290">
        <ellipse cx="280" cy="560" rx="620" ry="360" fill="#3f7d4e" /><ellipse cx="280" cy="560" rx="620" ry="360" fill="none" stroke="#2d5a38" strokeWidth="3" />
        <rect x="268" y="100" width="24" height="106" rx="6" fill="#8d6e63" />
        {[[240, 70, 46], [290, 56, 52], [330, 80, 40], [270, 92, 40]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#2f7d3a" />)}
        <line x1="322" y1="96" x2="322" y2={fy - 10} stroke="#2f7d3a" strokeWidth="2" opacity={f ? 0 : 1} />
        <ellipse cx="322" cy={fy} rx="11" ry="13" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" /><path d={`M322 ${fy - 13} q4 -8 9 -8`} stroke="#166534" strokeWidth="3" fill="none" />
        {f > 0 && <g>
          <Arrow x1="350" y1="120" x2="350" y2="166" c="g" /><text x="360" y="148">Force on fruit by Earth</text>
          <Arrow x1="150" y1="262" x2="150" y2="214" c="r" /><text x="160" y="244">Force on Earth by fruit</text>
          <text x="160" y="258">(the same size)</text>
        </g>}
      </Tank>
      <div className="t66-btns"><Btn onClick={drop} disabled={f > 0}>Let the fruit fall</Btn><Btn ghost onClick={() => setF(0)} disabled={f !== 2}>Reset</Btn></div>
      <Cards two items={[
        { k: "Force on fruit", v: "2 N ↓", s: "same size", c: "g", off: !f }, { k: "Force on Earth", v: "2 N ↑", s: "same size", c: "r", off: !f },
        { k: "Fruit: a = F ÷ m", v: "2 N ÷ 0.2 kg = 10 m/s²", s: "easy to see", c: "g", off: !f }, { k: "Earth: a = F ÷ M", v: "2 N ÷ 6×10²⁴ kg ≈ 3×10⁻²⁵ m/s²", s: "far too small to notice", c: "r", off: !f },
      ]} />
      <div className="t66-lane"><span>Fruit acceleration</span><div className="t66-meter"><i style={{ width: f ? "100%" : "0%" }} /></div></div>
      <div className="t66-lane"><span>Earth acceleration</span><div className="t66-meter"><i className="r" style={{ width: f ? "0.5%" : "0%" }} /></div></div>
      <Hint>Example values: a 0.2 kg fruit, so the pull between it and the Earth is about 2 N.</Hint>
      <Def h="Answer to Example 6.7">The forces on both the Earth and the fruit are equal in magnitude, but the mass of the Earth is so large compared to the fruit that the acceleration of the Earth caused by the force is extremely small (a = F/m). Thus, its effect on the Earth is too small to be noticed.</Def>
    </>
  );
}

/* =========================================================
   12  Example 6.8 – gun and bullet
   ========================================================= */
function Gun() {
  const [ph, setPh] = useState(0), [work, setWork] = useState(false), later = useLater();
  const fire = () => { setPh(1); later(() => setPh(2), 1000); };
  const gx = useTween(ph ? -34 : 0, 900), bx = useTween(ph ? 330 : 0, 800);
  return (
    <>
      <Tank vb="0 0 560 200">
        <rect y="160" width="560" height="40" fill="#334155" />
        <g transform={`translate(${gx} 0)`}>
          <rect x="30" y="122" width="150" height="14" rx="4" fill="#94a3b8" />
          <rect x="40" y="98" width="70" height="24" rx="5" fill="#475569" /><rect x="100" y="86" width="150" height="14" rx="3" fill="#64748b" /><rect x="98" y="100" width="12" height="22" fill="#475569" />
          {[56, 150].map((cx) => <circle key={cx} cx={cx} cy="146" r="12" fill="#111827" stroke="#9ca3af" strokeWidth="3" />)}
          <text x="75" y="115" textAnchor="middle" className="on-dark">5 kg</text>
          {ph === 1 && <path className="t66-pulse" d="M250 93 l22 -12 l-6 12 l6 12z" fill="#fde047" />}
        </g>
        <ellipse cx={256 + bx} cy="93" rx="9" ry="4.5" fill="#d4af37" /><text x={256 + bx} y="80" textAnchor="middle">0.1 kg</text>
        {ph === 1 && <g><Arrow x1="150" y1="50" x2="96" y2="50" c="r" /><Arrow x1="290" y1="50" x2="344" y2="50" c="g" /><text x="124" y="40" textAnchor="middle">on gun</text><text x="318" y="40" textAnchor="middle">on bullet</text></g>}
      </Tank>
      <div className="t66-btns"><Btn onClick={fire} disabled={ph === 1}>Fire</Btn><Btn ghost onClick={() => setPh(0)} disabled={ph !== 2}>Reset</Btn><Btn ghost onClick={() => setWork(!work)}>{work ? "Hide the calculation" : "Show the calculation"}</Btn></div>
      <Cards items={[
        { k: "Force on gun (recoil)", v: "2 N", c: "r", off: !ph }, { k: "Force on bullet", v: "2 N", c: "g", off: !ph }, { k: "Masses", v: "5 kg vs 0.1 kg", s: "different", off: !ph },
      ]} />
      <div className="t66-lane"><span>Acceleration of gun: 0.4 m/s²</span><div className="t66-meter"><i className="r" style={{ width: ph ? "2%" : "0%" }} /></div></div>
      <div className="t66-lane"><span>Acceleration of bullet: 20 m/s²</span><div className="t66-meter"><i style={{ width: ph ? "100%" : "0%" }} /></div></div>
      {work && <Def h="Example 6.8">Gun: a = force ÷ mass of gun = 2 N ÷ 5 kg = 0.4 m/s². Bullet: a = force ÷ mass of bullet = 2 N ÷ 0.1 kg = 20 m/s².</Def>}
      <Hint>Even though the pair of forces are equal, the accelerations are not, because their masses are different.</Hint>
      <Def h="The recoil force">When a 0.1 kg bullet is fired from a 5 kg gun with a force of 2 N, the recoil force on the gun is also 2 N (Newton’s third law).</Def>
    </>
  );
}

/* =========================================================
   13  Pause and Ponder
   ========================================================= */
const starXs = [10, 40, 70, 100, 30, 85], starYs = [20, 55, 90, 125, 160, 190];
function Ponder() {
  const [q, setQ] = useState(9), [open, setOpen] = useState(false), [v, setV] = useState(2), [act, setAct] = useState(0), later = useLater();
  const fx = useTween(open ? 110 : 150, 700);
  const burn = (d) => { setV((s) => Math.max(0, Math.min(5, s + d))); setAct(d); later(() => setAct(0), 1400); };
  return (
    <>
      <div className="t66-btns"><Chip on={q === 9} onClick={() => setQ(9)}>9. The fire fighter</Chip><Chip on={q === 10} onClick={() => setQ(10)}>10. The spacecraft</Chip></div>
      {q === 9 ? (
        <>
          <Hint><b>Why does a fireperson sometimes struggle when holding the pipe issuing water?</b></Hint>
          <Tank day vb="0 0 560 230">
            <rect y="195" width="560" height="35" fill="#6b7280" />
            <path d={`M${fx + 46} 90 Q${fx + 10} 100 ${fx - 30} 165 T${fx - 150} 196`} stroke="#b91c1c" strokeWidth="12" fill="none" strokeLinecap="round" />
            <g style={{ transform: `rotate(${open ? -5 : 0}deg)`, transformOrigin: `${fx}px 195px`, transition: "transform .6s" }}>
              <Stand x={fx} la={open ? 6 : 0} lb={open ? -8 : 0} shirt="#ca8a04" pants="#78350f" arms="push" skin="#d9a27a" hair="#2a1a12">
                <path d="M-14 -4 Q-14 -22 0 -22 Q14 -22 14 -4 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.5" /><rect x="-17" y="-6" width="34" height="5" rx="2" fill="#eab308" />
              </Stand>
              <path d={`M${fx - 11} 80 h22`} stroke="#e5e7eb" strokeWidth="3" />
            </g>
            <rect x={fx + 44} y="80" width="42" height="12" rx="3" fill="#374151" />
            {open && [0, 0.1, 0.2, 0.3, 0.4].map((d) => <circle key={d} className="t66-jet" style={{ "--jx": "260px", animationDelay: `${d}s` }} cx={fx + 90} cy={86 + d * 4} r="4" fill="#38bdf8" />)}
            {open && <g><Arrow x1={fx + 100} y1="20" x2={fx + 170} y2="20" c="g" /><Arrow x1={fx + 20} y1="20" x2={fx - 50} y2="20" c="r" />
  <text x={fx + 135} y="12" textAnchor="middle">on water</text><text x={fx - 15} y="12" textAnchor="middle">on hose</text></g>}
          </Tank>
          <div className="t66-btns"><Btn onClick={() => setOpen(true)} disabled={open}>Open the nozzle</Btn><Btn ghost onClick={() => setOpen(false)} disabled={!open}>Close</Btn></div>
          {open && <Def h="Think about it">The hose pushes the water forward with a large force. The water pushes the hose backward with an equal force, so the fireperson has to brace against it.</Def>}
        </>
      ) : (
        <>
          <Hint><b>A spacecraft moves where gravity is negligible. How can it change its velocity?</b></Hint>
          <Tank space vb="0 0 560 230">
            <g className="t66-stars" style={{ animationDuration: `${6 / Math.max(v, 0.5)}s`, animationPlayState: v ? "running" : "paused" }}>
              {[...Array(8).keys()].flatMap((p) => starXs.map((sx, i) => <circle key={p + "-" + i} cx={p * 120 + sx} cy={starYs[i]} r="1.6" fill="#fff" opacity=".85" />))}
            </g>
            <g transform="translate(220 110)">
              <path d="M0 -22 H90 Q130 -22 140 0 Q130 22 90 22 H0Z" fill="#e5e7eb" stroke="#94a3b8" strokeWidth="2" />
              <circle cx="72" cy="0" r="9" fill="#38bdf8" stroke="#475569" strokeWidth="2" />
              {/* main engine at the back */}
              <path d="M0 -14 L-16 -20 V20 L0 14Z" fill="#64748b" />
              {/* front thrusters, pointing forward */}
              {/* top and bottom thrusters, always visible */}
{[-27, 27].map((y) => (
  <g key={y}>
    <rect x="30" y={y - 6} width="60" height="12" rx="4" fill="#94a3b8" stroke="#475569" />
    <path d={`M30 ${y - 4} L22 ${y - 7} V${y + 7} L30 ${y + 4}Z`} fill="#64748b" />
    <path d={`M90 ${y - 4} L98 ${y - 7} V${y + 7} L90 ${y + 4}Z`} fill="#64748b" />
    {act > 0 && <path className="t66-flame" style={{ transformBox: "fill-box", transformOrigin: "right center" }} d={`M22 ${y - 6} L-20 ${y} L22 ${y + 6}Z`} fill="#fb923c" />}
    {act < 0 && <path className="t66-flame" style={{ transformBox: "fill-box", transformOrigin: "left center" }} d={`M98 ${y - 6} L140 ${y} L98 ${y + 6}Z`} fill="#fb923c" />}
  </g>
))}
              {act > 0 && <g>
                <path className="t66-flame" style={{ transformBox: "fill-box", transformOrigin: "right center" }} d="M-16 -10 L-62 0 L-16 10Z" fill="#fb923c" />
                <Arrow x1="-28" y1="54" x2="-84" y2="54" c="r" /><Arrow x1="-20" y1="72" x2="36" y2="72" c="g" />
                <text x="-84" y="46">gas goes backward</text><text x="-20" y="90">ship speeds up</text></g>}
              {act < 0 && <g>
                {[-28, 28].map((y) => <path key={y} className="t66-flame" style={{ transformBox: "fill-box", transformOrigin: "left center" }} d={`M132 ${y - 7} L170 ${y} L132 ${y + 7}Z`} fill="#fb923c" />)}
                <Arrow x1="150" y1="54" x2="206" y2="54" c="r" /><Arrow x1="150" y1="72" x2="94" y2="72" c="g" />
                <text x="150" y="46">gas goes forward</text><text x="94" y="90">ship slows down</text></g>}
            </g>
          </Tank>
          <div className="t66-btns"><Btn onClick={() => burn(1)} disabled={act !== 0 || v >= 5}>Fire exhaust backward</Btn><Btn onClick={() => burn(-1)} disabled={act !== 0 || v <= 0}>Fire exhaust forward</Btn></div>
          <div className="t66-lane"><span>Speed: <b>{v}</b></span><div className="t66-meter"><i style={{ width: `${v * 20}%` }} /></div></div>
          <Def h="Think about it">The engine pushes the exhaust gas one way; the gas pushes the spacecraft the other way. Gas thrown backward speeds the ship up, and gas thrown forward slows it down.</Def>
        </>
      )}
    </>
  );
}
/* =========================================================
   shell
   ========================================================= */
const SLIDES = [
  { t: "Kick the ball", p: "When you kick a ball you feel the ball push back. Try it and see both forces.", C: Kick },
  { t: "Activity 6.5: Chair and table", p: "Sit on a chair with wheels and push, then pull, a heavy table.", C: Chair },
  { t: "Walking and cycling", p: "How does pushing the ground backward move you forward?", C: Walk },
  { t: "Activity 6.6: Two spring balances", p: "Predict, then pull. Do the two readings ever differ?", C: Springs },
  { t: "Newton’s third law of motion", p: "Push off from a friend on smooth ice and tap each skater to see the force on them.", C: Law },
  { t: "Climbing a coconut tree", p: "Legs push the trunk down. What pushes the climber up?", C: Tree },
  { t: "Rowing a canoe", p: "The paddle and the water push on each other.", C: Canoe },
  { t: "Activity 6.7: Balloon on a thread", p: "Follow the activity steps and watch which way the balloon moves.", C: Balloon },
  { t: "Rockets and landers", p: "Launch a rocket, then slow a lander down for a soft landing.", C: Rocket },
  { t: "Contact and non-contact forces", p: "Third law pairs exist even when objects do not touch.", C: Force2 },
  { t: "Example 6.7: Earth and the fruit", p: "The Earth and the fruit pull on each other equally. Why does only the fruit seem to move?", C: Fruit },
  { t: "Example 6.8: Gun and bullet", p: "Equal forces, but very different accelerations.", C: Gun },
  { t: "Pause and Ponder", p: "Use what you have learnt to explain two real situations.", C: Ponder },
];

export default function Force66() {
  const [i, setI] = useState(0), [dir, setDir] = useState(1);
  const go = (n) => { if (n < 0 || n >= SLIDES.length) return; setDir(n > i ? 1 : -1); setI(n); };
  const S = SLIDES[i];
  return (
    <div className="t66-page">
      <div className="t66-hero">
        <span className="t66-tag">6.6</span>
        <h1>Newton’s Third Law of Motion</h1>
        <p>Green arrows show the action force, red arrows the reaction force.</p>
      </div>
      <div className="t66-bars">
        {SLIDES.map((s, n) => <button key={n} className={"t66-bar" + (n === i ? " now" : n < i ? " done" : "")} onClick={() => go(n)} aria-label={s.t} title={s.t} />)}
      </div>
      <div key={i} className="t66-slide t66-section" style={{ "--dir": dir }}>
        <h2>{S.t}</h2>
        <p>{S.p}</p>
        <div className="t66-lab"><S.C /></div>
      </div>
      <div className="t66-footer">
        <Btn ghost onClick={() => go(i - 1)} disabled={i === 0}>Back</Btn>
        <span>{i + 1} / {SLIDES.length}</span>
        <Btn onClick={() => go(i + 1)} disabled={i === SLIDES.length - 1}>Next</Btn>
      </div>
    </div>
  );
}