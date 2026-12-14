import { useEffect, useState } from "react";
import "./4.2 Motion.css";

const RED = "#dc2626", BLUE = "#2563eb", GREEN = "#059669", PINK = "#db2777";
const EXTRA = `
.g42-pop{animation:g42pop .5s ease-out} @keyframes g42pop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.06)}}
.g42-svg{display:block;width:100%;height:auto;background:#fbfff5;border-radius:12px;margin:8px 0;color:#1f2937;user-select:none}
.g42-pedal{font:inherit;font-weight:700;color:#fff;border:0;border-radius:14px;padding:18px 26px;touch-action:none;user-select:none;cursor:pointer;box-shadow:0 5px 0 #0004}
.g42-pedal:active{transform:translateY(4px);box-shadow:0 1px 0 #0004}`;

const Btn = ({ ghost, ...p }) => <button className={`t41-btn ${ghost ? "ghost" : ""}`} {...p} />;

/* Counts 0 → max once started. */
function useTicker(max, ms = 100) {
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on || n >= max) return;
    const id = setTimeout(() => setN(n + 1), ms);
    return () => clearTimeout(id);
  }, [on, n, max, ms]);
  return [n, () => { setN(0); setOn(true); }, on];
}

function Done({ win, children }) {
  useEffect(() => { win(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="t41-callout good g42-pop"> {children}</div>;
}

/* Graph paper. Children receive X() and Y() to convert values to pixels. */
function Graph({ xmax, ymax, xs, ys, xl = "Time (s)", yl = "Position (m)", onTap, small, children }) {
  const X = (x) => 50 + (x / xmax) * 420;
  const Y = (y) => 250 - (y / ymax) * 220;
  const list = (max, step) => Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const tap = (e) => {
    const b = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - b.left) / b.width) * 500;
    const py = ((e.clientY - b.top) / b.height) * 295;
    onTap?.(((px - 50) / 420) * xmax, ((250 - py) / 220) * ymax);
  };
  return (
    <svg className="g42-svg" viewBox="0 0 500 295" onClick={tap} role="img" aria-label={`${yl} against ${xl}`}
      style={{ cursor: onTap ? "crosshair" : "default" }}>
      {list(xmax, xs).map((x) => (
        <g key={x}>
          <path d={`M${X(x)} 30V250`} stroke="#bbdd99" />
          {!small && <text x={X(x)} y="268" textAnchor="middle" fill="currentColor" fontSize="13">{x}</text>}
        </g>
      ))}
      {list(ymax, ys).map((y) => (
        <g key={y}>
          <path d={`M50 ${Y(y)}H470`} stroke="#bbdd99" />
          {!small && <text x="42" y={Y(y) + 4} textAnchor="end" fill="currentColor" fontSize="13">{y}</text>}
        </g>
      ))}
      <path d="M50 20V250H480" stroke="currentColor" strokeWidth="2.5" fill="none" />
      <text x="260" y="289" textAnchor="middle" fill="currentColor" fontSize={small ? 30 : 14}>{xl}</text>
      <text x="55" y="18" fill="currentColor" fontSize={small ? 30 : 14}>{yl}</text>
      {children(X, Y)}
    </svg>
  );
}

const Path = ({ pts, X, Y, color = BLUE }) => (
  <polyline points={pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill="none" stroke={color} strokeWidth="4" strokeLinejoin="round" />
);
const Dot = ({ x, y, color = BLUE }) => <circle className="g42-pop" cx={x} cy={y} r="6" fill={color} />;
const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i));

/* 1. Watch a story draw itself */
const walk = (t) => (t <= 4 ? t * 10 : t <= 7 ? 40 : 40 + (t - 7) * 20);
function Story({ win }) {
  const [n, start, on] = useTicker(100);
  const t = n / 10;
  return (
    <>
      <h2>Every graph tells a story</h2>
      <p>Graphs show how position, velocity or acceleration changes with time. Watch Meena’s trip write itself.</p>
      <svg className="g42-svg" viewBox="0 0 500 60">
        <path d="M30 48H470" stroke="#64748b" strokeWidth="4" />
        <text x="455" y="42" fontSize="30">🏫</text>
        <g transform={`translate(${40 + walk(t) * 4} 42) scale(-1 1)`}><text fontSize="30" textAnchor="middle">{t > 4 && t <= 7 ? "🧍‍♀️" : "🏃‍♀️"}</text></g>
      </svg>
      <Graph xmax={10} ymax={100} xs={1} ys={20}>
        {(X, Y) => <><Path X={X} Y={Y} pts={range(n, (i) => [i / 10, walk(i / 10)])} /><Dot x={X(t)} y={Y(walk(t))} color={BLUE} /></>}
      </Graph>
      <Btn onClick={start}>{on ? "Replay" : "Start the trip"}</Btn>
      <p className="t41-callout">{!on ? "Guess: what will the line do when she stops?" : t <= 4 ? "Walking: the line climbs." : t <= 7 ? "Stopped: the line is flat!" : "Running: the line is steeper."}</p>
      {n === 100 && <Done win={win}>Steeper line means faster. Flat line means at rest.</Done>}
    </>
  );
}

/* 2. Tap to plot Table 4.3 */
function Plot({ win }) {
  const [k, setK] = useState(0);
  const [miss, setMiss] = useState(0);
  const tap = (x, y) => {
    if (k > 6) return;
    if (Math.abs(x - k) < 0.4 && Math.abs(y - k * 20) < 10) setK(k + 1);
    else setMiss(miss + 1);
  };
  return (
    <>
      <h2>Point hunter</h2>
      <p>X-axis is time, Y-axis is position, and they meet at the origin O. Tap the graph paper to plot each point.</p>
      <table className="t41-grid"><tbody>
        <tr><th>Time (s)</th>{range(6, (i) => <td key={i}>{i}</td>)}</tr>
        <tr><th>Position (m)</th>{range(6, (i) => <td key={i}>{i * 20}</td>)}</tr>
      </tbody></table>
      <output className="t41-msg">{k > 6 ? "All plotted!" : `🎯 Plot (${k} s, ${k * 20} m)`}   Misses: {miss}</output>
      <Graph xmax={7} ymax={140} xs={1} ys={20} onTap={tap}>
        {(X, Y) => <>{k > 6 && <Path X={X} Y={Y} pts={[[0, 0], [7, 140]]} />}{range(6, (i) => i < k && <Dot key={i} x={X(i)} y={Y(i * 20)} />)}</>}
      </Graph>
      {k > 6 && <Done win={win}>A straight line! A graph is not a route map: it shows how position changes with time.</Done>}
    </>
  );
}

/* Reusable car for the road lanes */
const Car = ({ color = "#ef4444", spin = 0, lines = 0 }) => (
  <g>
    <path d={`M-22 -16h${-lines}M-24 -10h${-lines * 1.3}M-22 -4h${-lines}`} stroke="#64748b" strokeWidth="2" />
    <path d="M-19 -6V-13L-12 -14L-6 -22H7L13 -14L19 -12V-6Z" fill={color} />
    <path d="M-9 -14L-5 -20H0V-14ZM2 -20H6L10 -14H2Z" fill="#bae6fd" />
    {[-11, 11].map((w) => (
      <g key={w} transform={`translate(${w} -5) rotate(${spin})`}>
        <circle r="5" fill="#111827" /><path d="M-3 0H3M0 -3V3" stroke="#fff" />
      </g>
    ))}
  </g>
);

/* 3. Predict, then launch (Example 4.5) */
function Predict({ win }) {
  const [guess, setGuess] = useState(null);
  const [n, start] = useTicker(120, 100); // 12 s, in real time
  const t = n / 10;
  const s = (t / 2) ** 2;   // position
  const v = t / 2;          // used only for the car's look (tilt, speed lines, wheels)
  const rows = range(5, (k) => k + 1).filter((i) => i * 2 <= t); // intervals the car has finished
  return (
    <>
      <h2>Predict before you peek</h2>
      <p>A vehicle starts from rest at 0 m and speeds up. Its readings are below. What shape will its position-time graph be?</p>
      <table className="t41-grid"><tbody>
        <tr><th>Time (s)</th>{range(6, (i) => <td key={i}>{i * 2}</td>)}</tr>
        <tr><th>Position (m)</th>{range(6, (i) => <td key={i}>{i * i}</td>)}</tr>
      </tbody></table>

      <div className="t41-cards" style={{ marginTop: 10 }}>
        {[["📏", "Straight line"], ["📈", "Curve"], ["➖", "Flat line"]].map(([icon, g]) => (
          <button key={g} disabled={!!guess} className={`t41-m-item t41-pick ${guess === g ? (g === "Curve" ? "ok" : "bad") : ""}`}
            onClick={() => { setGuess(g); start(); }}><span>{icon}</span>{g}</button>
        ))}
      </div>

      <Graph xmax={14} ymax={40} xs={2} ys={5}>
        {(X, Y) => {
          const cx = X(t), cy = Y(s);
          // tilt the car to match the slope of the curve
          const tilt = -Math.atan2(Y(0) - Y(v), X(1) - X(0)) * (180 / Math.PI);
          return (
            <>
              {guess && (
                <>
                  <Path X={X} Y={Y} pts={range(n, (i) => [i / 10, (i / 20) ** 2])} />
                  <path d={`M${cx} ${Y(0)}V${cy}H${X(0)}`} stroke={RED} strokeDasharray="5 4" fill="none" />
                  {range(6, (i) => i * 2 <= t && <circle key={i} cx={X(i * 2)} cy={Y(i * i)} r="6" fill={BLUE} />)}
                  <g transform={`translate(${cx} ${cy}) rotate(${tilt})`}>
                    <Car color={RED} spin={s * 60} lines={v * 10} />
                  </g>
                  <text x={cx} y={cy - 34} textAnchor="middle" fontWeight="700" fontSize="14">
                    ({t.toFixed(0)} s, {s.toFixed(0)} m)
                  </text>
                </>
              )}
            </>
          );
        }}
      </Graph>

      {rows.length > 0 && (
        <table className="t41-grid"><tbody>
          <tr><th>Interval</th><th>Distance covered</th><th>Average speed = distance ÷ time</th></tr>
          {rows.map((i) => (
            <tr key={i}>
              <td>{2 * (i - 1)} to {2 * i} s</td>
              <td>{i * i} − {(i - 1) ** 2} = {2 * i - 1} m</td>
              <td>{2 * i - 1} m ÷ 2 s = <strong>{((2 * i - 1) / 2).toFixed(1)} m/s</strong></td>
            </tr>
          ))}
        </tbody></table>
      )}

      {n === 120 && (
        <Done win={win}>
          {guess === "Curve" ? "Spot on! " : "It is a curve. "}The average speed grows from 0.5 to 5.5 m/s in equal time intervals, so the vehicle is speeding up.
        </Done>
      )}
    </>
  );
}

/* 4. Match the graph to the story */
/* 4. Match the graph to the story */
const CASES = {
  steady: { label: " A cyclist at constant velocity", f: (t) => t },
  faster: { label: " A rocket speeding up", f: (t) => (t * t) / 10 },
  rest: { label: " A parked car", f: () => 4 },
};

/* Each figure sits on (0, 0) and faces right. */
const ICONS = {
  steady: (
    <g fill="none" strokeLinecap="round">
      <path d="M-13 -8L-3 -20H9L13 -8M-3 -20L2 -8H-13M2 -8L9 -20L8 -25H13" stroke="#2563eb" strokeWidth="2.5" />
      <circle cx="-13" cy="-8" r="8" stroke="#111827" strokeWidth="2.5" />
      <circle cx="13" cy="-8" r="8" stroke="#111827" strokeWidth="2.5" />
      <path d="M-4 -23L1 -35L9 -26M-4 -23L4 -17L2 -8" stroke="#dc2626" strokeWidth="3.5" />
      <circle cx="4" cy="-41" r="5" fill="#dc2626" />
    </g>
  ),
  faster: (
    <g transform="translate(0 -12)">
      <path d="M-20 -6L-36 0L-20 6Z" fill="#f59e0b" />
      <path d="M-14 -9L-24 -18L-4 -9ZM-14 9L-24 18L-4 9Z" fill="#dc2626" />
      <path d="M-20 -9H6Q20 -8 28 0Q20 8 6 9H-20Z" fill="#e5e7eb" stroke="#475569" strokeWidth="1.5" />
      <circle cx="6" r="5" fill="#38bdf8" stroke="#475569" strokeWidth="1.5" />
    </g>
  ),
  rest: (
    <g>
      <path d="M-24 -7V-17L-15 -19L-7 -29H9L17 -19L24 -16V-7Z" fill="#ef4444" />
      <path d="M-11 -19L-5 -26H0V-19ZM3 -26H7L13 -19H3Z" fill="#bae6fd" />
      <circle cx="-13" cy="-6" r="6" fill="#111827" />
      <circle cx="13" cy="-6" r="6" fill="#111827" />
    </g>
  ),
};

function CaseGraph({ id, solved, wrong, onPick }) {
  const [n, start] = useTicker(100, 60);
  useEffect(() => { if (solved) start(); }, [solved]); // eslint-disable-line react-hooks/exhaustive-deps
  const { f, label } = CASES[id];
  const t = n / 10;
  const pos = f(t);
  const vel = (f(t + 0.1) - f(t)) / 0.1;
  return (
    <button className={`t41-m-item ${solved ? "ok" : wrong ? "bad" : ""}`} onClick={onPick}
      aria-label={solved ? label : "Mystery graph"} style={{ width: "100%", textAlign: "center" }}>
      <Graph xmax={10} ymax={10} xs={2} ys={2} xl="Time (s)" yl="Position (m)">
        {(X, Y) => (
          <>
            <Path X={X} Y={Y} pts={range(50, (i) => [i / 5, f(i / 5)])} />
            {solved && (
              <>
                <path d={`M${X(t)} ${Y(0)}V${Y(pos)}`} stroke={RED} strokeDasharray="4 3" />
                <circle cx={X(t)} cy={Y(pos)} r="6" fill={RED} />
              </>
            )}
          </>
        )}
      </Graph>
      {solved && (
        <>
          <svg className="g42-svg" viewBox="0 0 500 75" style={{ marginTop: 0 }}>
            <path d="M50 58H470" stroke="#64748b" strokeWidth="4" />
            {[0, 5, 10].map((m) => <text key={m} x={50 + m * 42} y="72" fontSize="11" textAnchor="middle">{m} m</text>)}
            <g transform={`translate(${50 + pos * 42} 56) scale(.8)`}>
              {/* rocket: shift so its NOSE (not its middle) marks the position */}
              <g transform={id === "faster" ? "translate(-28 0)" : undefined}>{ICONS[id]}</g>
            </g>
          </svg>
          <div className="t41-msg">Speed: {vel.toFixed(1)} m/s {vel < 0.05 ? "(not moving)" : ""}</div>
        </>
      )}
      <strong>{solved ? label : "Which story is this?"}</strong>
    </button>
  );
}

function Match({ win }) {
  const [story, setStory] = useState(null);
  const [found, setFound] = useState([]);
  const [wrong, setWrong] = useState(null);
  const pick = (id) => {
    if (!story || found.includes(id)) return;
    if (story === id) { setFound([...found, id]); setStory(null); setWrong(null); }
    else setWrong(id);
  };
  return (
    <>
      <h2>Graph detective</h2>
      <p>Pick a story, then tap its position-time graph.</p>
      <div className="t41-btns" style={{ justifyContent: "center" }}>
        {Object.entries(CASES).map(([id, c]) => (
          <button key={id} disabled={found.includes(id)} className={`t41-chip ${story === id ? "is-on" : ""}`}
            onClick={() => { setStory(id); setWrong(null); }}>{found.includes(id) ? "✅ " : ""}{c.label}</button>
        ))}
      </div>
      <div style={{ display: "grid", gap: 16, maxWidth: 560, width: "100%", margin: "0 auto" }}>
        {["faster", "rest", "steady"].map((id) => (
          <CaseGraph key={id} id={id} solved={found.includes(id)} wrong={wrong === id} onPick={() => pick(id)} />
        ))}
      </div>
      {found.length === 3 && (
        <Done win={win}>Case closed! Flat = at rest, straight slope = constant velocity, curve = changing velocity.</Done>
      )}
    </>
  );
}

/* 5. Pick two points, discover slope */
function Slope({ win }) {
  const [sel, setSel] = useState([]);
  const [tries, setTries] = useState(0);
  const tap = (x) => {
    const t = Math.max(0, Math.min(6, Math.round(x)));
    const next = sel.length === 1 ? [...sel, t] : [t];
    if (next.length === 2 && next[0] === t) return;
    if (next.length === 2) setTries(tries + 1);
    setSel(next);
  };
  const [a, b] = [...sel].sort((p, q) => p - q);
  return (
    <>
      <h2>The slope machine</h2>
      <p>Tap two points on the line to build triangle ABC. Try 3 different pairs. What do you notice?</p>
      <Graph xmax={7} ymax={140} xs={1} ys={20} onTap={tap}>
        {(X, Y) => <>
          <Path X={X} Y={Y} pts={[[0, 0], [7, 140]]} />
          {sel.length === 2 && <><Path X={X} Y={Y} color={RED} pts={[[a, a * 20], [b, a * 20], [b, b * 20]]} />
            <text x={X((a + b) / 2)} y={Y(a * 20) + 16} textAnchor="middle" fill={RED}>CA = {b - a} s</text>
            <text x={X(b) + 8} y={Y((a + b) * 10)} fill={RED}>BC = {(b - a) * 20} m</text></>}
          {sel.map((t) => <Dot key={t} x={X(t)} y={Y(t * 20)} color={RED} />)}
        </>}
      </Graph>
      {sel.length === 2 && <p className="t41-callout">v = (s₂ − s₁) ÷ (t₂ − t₁) = BC ÷ CA = ({b * 20} − {a * 20}) ÷ ({b} − {a}) = <strong>20 m/s</strong></p>}
      {tries >= 3 && <Done win={win}>Every pair gives 20 m/s. The slope of a position-time graph is the velocity.</Done>}
    </>
  );
}

/* 6. Bet on a race (Example 4.7) */
function Race({ win }) {
  const [bet, setBet] = useState(null);
  const [n, start] = useTicker(50, 60);
  const t = n / 10;
  return (
    <>
      <h2>Place your bet</h2>
      <p>Look at the two lines. Which object has the higher velocity?</p>
      <div className="t41-btns">
        {["A", "B"].map((k) => <button key={k} className={`t41-chip ${bet === k ? "is-on" : ""}`} disabled={!!bet} onClick={() => { setBet(k); start(); }}>I bet on {k}</button>)}
      </div>
      <svg className="g42-svg" viewBox="0 0 500 90">
        {[["A", 10, BLUE], ["B", 20, RED]].map(([k, v, c], i) => (
          <g key={k} fill={c}>
            <path d={`M30 ${38 + i * 42}H470`} stroke={c} opacity=".3" strokeWidth="3" />
            <circle cx={40 + v * t * 4} cy={28 + i * 42} r="11" />
            <text x="10" y={33 + i * 42}>{k}</text>
          </g>
        ))}
      </svg>
      <Graph xmax={5} ymax={100} xs={1} ys={20}>
        {(X, Y) => <>
          <Path X={X} Y={Y} pts={[[0, 0], [5, 50]]} /><Path X={X} Y={Y} color={RED} pts={[[0, 0], [5, 100]]} />
          <text x={X(5) + 6} y={Y(50)} fill={BLUE}>A</text><text x={X(5) + 6} y={Y(100)} fill={RED}>B</text>
          {bet && <><Dot x={X(t)} y={Y(10 * t)} /><Dot x={X(t)} y={Y(20 * t)} color={RED} /></>}
        </>}
      </Graph>
      {n === 50 && <Done win={win}>{bet === "B" ? "You won! " : "B wins! "}In 5 s, A moves 50 m and B moves 100 m. The steeper line has the higher velocity.</Done>}
    </>
  );
}

/* 7. Drive and draw a velocity-time graph */
function Drive({ win }) {
  const [pedal, setPedal] = useState(0);
  const [run, setRun] = useState({ pts: [[0, 0]], seen: [] });
  const [t, v] = run.pts[run.pts.length - 1];
  const live = run.pts.length > 1 || pedal !== 0;
  useEffect(() => {
    if (!live || t >= 30) return;
    const id = setTimeout(() => setRun((r) => {
      const [t0, v0] = r.pts[r.pts.length - 1];
      const v1 = Math.max(0, Math.min(20, v0 + pedal * 0.5));
      const kind = v1 > v0 ? "up" : v1 < v0 ? "down" : v1 > 0 ? "flat" : null;
      return { pts: [...r.pts, [t0 + 0.25, v1]], seen: kind && !r.seen.includes(kind) ? [...r.seen, kind] : r.seen };
    }), 120);
    return () => clearTimeout(id);
  }, [live, t, pedal]);
  const hold = (p) => ({
    onPointerDown: () => setPedal(p), onPointerUp: () => setPedal(0), onPointerLeave: () => setPedal(0), onPointerCancel: () => setPedal(0),
    onKeyDown: (e) => (e.key === " " || e.key === "Enter") && setPedal(p), onKeyUp: () => setPedal(0),
  });
  return (
    <>
      <h2>You are the driver</h2>
      <p>Press and hold the pedals. Your driving draws the velocity-time graph. Mission: make it rise, stay flat and fall.</p>
      <Graph xmax={30} ymax={20} xs={5} ys={5} yl="Velocity (m/s)">
        {(X, Y) => <>
          <Path X={X} Y={Y} pts={run.pts} color={pedal > 0 ? GREEN : pedal < 0 ? RED : BLUE} />
          {/* flipped so the car faces right, the direction of time */}
          <g transform={`translate(${X(t)} ${Y(v) - 8}) scale(-1 1)`}>
            <text fontSize="24" textAnchor="middle">🚗</text>
          </g>
        </>}
      </Graph>
      <output className="t41-msg">{v.toFixed(1)} m/s · a = {pedal > 0 && v < 20 ? "+2" : pedal < 0 && v > 0 ? "−2" : "0"} m/s²</output>
      <div className="t41-btns">
        <button className="g42-pedal" style={{ background: GREEN }} {...hold(1)}>⛽ Accelerate</button>
        <button className="g42-pedal" style={{ background: RED }} {...hold(-1)}>🛑 Brake</button>
        <Btn ghost onClick={() => { setPedal(0); setRun({ pts: [[0, 0]], seen: [] }); }}>New drive</Btn>
      </div>
      <p>{[["up", "Rising: speeding up (constant acceleration)"], ["flat", "Flat: constant velocity (acceleration = 0)"], ["down", "Falling: slowing down (negative acceleration)"]].map(([k, s]) => <span key={k} className="t41-msg">{run.seen.includes(k) ? "✅" : "⬜"} {s}</span>)}</p>
      {run.seen.length === 3 && <Done win={win}>Mission complete! The slope of a velocity-time graph gives the acceleration. A straight sloping line means constant acceleration, and a flat line means zero.</Done>}
    </>
  );
}

/* 8. Collect the area = displacement */
function Area({ win }) {
  const [got, setGot] = useState([]);
  const add = (k) => !got.includes(k) && setGot([...got, k]);
  const total = (got.includes("rect") ? 50 : 0) + (got.includes("tri") ? 25 : 0);
  return (
    <>
      <h2>Treasure under the line</h2>
      <p>Find the displacement from 10 s to 20 s. Tap both shaded shapes to collect their area.</p>
      <Graph xmax={35} ymax={17.5} xs={5} ys={2.5} yl="Velocity (m/s)">
        {(X, Y) => <>
          {[["rect", [[10, 0], [20, 0], [20, 5], [10, 5]], "#f59e0b", "50 m", 15, 2.5],
            ["tri", [[10, 5], [20, 5], [20, 10]], PINK, "25 m", 17, 6]].map(([k, p, c, label, lx, ly]) => (
            <g key={k} onClick={() => add(k)} style={{ cursor: "pointer" }} tabIndex="0" role="button" aria-label={`Collect ${k}`}
              onKeyDown={(e) => e.key === "Enter" && add(k)}>
              <polygon points={p.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill={c} opacity={got.includes(k) ? 0.85 : 0.3} />
              <text x={X(lx)} y={Y(ly)} textAnchor="middle" fontWeight="700">{got.includes(k) ? label : ""}</text>
            </g>
          ))}
          <Path X={X} Y={Y} pts={[[0, 0], [35, 17.5]]} />
        </>}
      </Graph>
      <output className="t41-msg">Displacement collected: {total} m</output>
      {got.includes("rect") && <p className="t41-callout">Rectangle = 5 m/s × 10 s = 50 m</p>}
      {got.includes("tri") && <p className="t41-callout">Triangle = ½ × 10 s × 5 m/s = 25 m</p>}
      {got.length === 2 && <Done win={win}>Displacement = 50 + 25 = 75 m. Slope = (10 − 5) ÷ (20 − 10) = 0.5 m/s².</Done>}
    </>
  );
}


/* 9. Recap */
const SHAPES = {
  flat: "M8 22H62", up: "M8 38L62 8", down: "M8 8L62 38",
  steeper: "M8 38C32 37 52 28 62 6", flatter: "M8 38C16 14 34 9 62 8",
};
const Thumb = ({ shape, color }) => (
  <svg viewBox="0 0 70 46" aria-hidden="true">
    <path d="M5 4V42H68" stroke="#94a3b8" strokeWidth="2" fill="none" />
    <path d={SHAPES[shape]} stroke={color} strokeWidth="4" strokeLinecap="round" fill="none" />
  </svg>
);
const RecapCard = ({ color, title, sub, rows }) => (
  <div className="g42-rc" style={{ "--c": color }}>
    <h3>{title}</h3>
    <small>{sub}</small>
    {rows.map(([shape, line, meaning]) => (
      <div key={line} className="g42-row">
        <Thumb shape={shape} color={color} />
        <div><b>{line}</b><span>{meaning}</span></div>
      </div>
    ))}
  </div>
);

function Recap({ win }) {
  return (
    <>
      <h2>Recap</h2>
      <p className="t41-callout">Change in position gives <strong>velocity</strong>. Change in velocity gives <strong>acceleration</strong>.</p>
      <RecapCard color={BLUE} title="Position-time graph" sub="The slope gives the velocity" rows={[
        ["flat", "Flat line", "At rest (velocity = 0)"],
        ["up", "Straight sloping line", "Constant velocity"],
        ["steeper", "Curve getting steeper", "Changing velocity (speeding up)"],
      ]} />
      <RecapCard color={RED} title="Velocity-time graph" sub="The slope gives the acceleration" rows={[
        ["flat", "Flat line", "Constant velocity (acceleration = 0)"],
        ["up", "Straight line sloping up", "Constant acceleration (speeding up)"],
        ["down", "Straight line sloping down", "Constant negative acceleration (slowing down)"],
        ["steeper", "Curve getting steeper", "Increasing acceleration"],
        ["flatter", "Curve getting flatter", "Decreasing acceleration"],
      ]} />
      <p className="t41-callout">The area under a velocity-time graph gives the displacement.</p>
      <Done win={win}>Recap complete. Now test yourself on the next slide.</Done>
    </>
  );
}

/* 10. Quiz: every question on one slide */
const QUIZ = [
  ["A position-time graph is a flat line at 40 m. The vehicle is…", ["at rest", "at constant velocity", "speeding up"]],
  ["The slope of a position-time graph gives…", ["velocity", "acceleration", "distance"]],
  ["A straight sloping line on a position-time graph means…", ["constant velocity", "constant acceleration", "at rest"]],
  ["A position-time curve gets steeper. The velocity is…", ["increasing", "constant", "zero"]],
  ["A flat velocity-time graph above zero means acceleration is…", ["zero", "increasing", "negative"]],
  ["A velocity-time line slopes downwards. The car is…", ["slowing down", "parked", "speeding up"]],
  ["A straight sloping line on a velocity-time graph means…", ["constant acceleration", "zero acceleration", "changing acceleration"]],
  ["A velocity-time curve gets steeper and steeper. The acceleration is…", ["increasing", "decreasing", "constant"]],
  ["A velocity-time curve gets flatter and flatter. The acceleration is…", ["decreasing", "increasing", "constant"]],
  ["A car moves at 20 m/s for 6 s. The area under its graph is…", ["120 m", "26 m", "3.3 m"]],
];
function Quiz({ win }) {
  const [right, setRight] = useState({});   // question number -> true once answered correctly
  const [wrong, setWrong] = useState({});   // question number -> wrong options tried
  const solved = QUIZ.filter((_, q) => right[q]).length;
  const mistakes = Object.values(wrong).reduce((a, w) => a + w.length, 0);
  return (
    <>
      <h2>Quiz</h2>
      <div className="g42-prog"><div style={{ width: `${(solved / QUIZ.length) * 100}%` }} /></div>
      <p className="t41-msg">✅ {solved} of {QUIZ.length} solved · ❌ {mistakes} wrong {mistakes === 1 ? "try" : "tries"}</p>
      {QUIZ.map(([text, opts], q) => (
        <div key={q} className={`g42-q ${right[q] ? "is-done" : ""}`}>
          <div className="g42-qhead">
            <span className="g42-num">{right[q] ? "✓" : q + 1}</span>
            <span>{text}</span>
          </div>
          <div className="t41-cards">
            {[0, 1, 2].map((i) => opts[(i + q) % 3]).map((o) => {
              const bad = wrong[q]?.includes(o);
              return (
                <button key={o} className={`t41-m-item ${right[q] && o === opts[0] ? "ok" : bad ? "bad" : ""}`}
                  disabled={!!right[q] || bad}
                  onClick={() => {
                    if (o === opts[0]) setRight({ ...right, [q]: true });
                    else setWrong({ ...wrong, [q]: [...(wrong[q] || []), o] });
                  }}>{o}</button>
              );
            })}
          </div>
        </div>
      ))}
      {solved === QUIZ.length && <Done win={win}>All {QUIZ.length} correct with {mistakes} wrong {mistakes === 1 ? "try" : "tries"}. You are a Graph Master!</Done>}
    </>
  );
}
const LEVELS = [["Graph stories", Story], ["Plot the points", Plot], ["Predict the shape", Predict], ["Graph detective", Match],
  ["Slope and velocity", Slope], ["Compare two objects", Race], ["Velocity-time graphs", Drive], ["Area and displacement", Area],
  ["Recap", Recap], ["Quiz", Quiz]];

export default function Graphs() {
  const [[tab, dir], setView] = useState([0, 1]);
  const [stars, setStars] = useState([]);
  const Page = LEVELS[tab][1];
  const go = (i) => setView([i, i < tab ? -1 : 1]);
  const win = () => setStars((s) => (s.includes(tab) ? s : [...s, tab]));
  return (
    <main className="t41-page">
      <style>{EXTRA}</style>
      <header className="t41-hero">
        <h1>4.2 Graphical Representation of Motion</h1>
        <p>Level {tab + 1}: {LEVELS[tab][0]} </p>
      </header>
      <nav className="t41-bars" aria-label="Lesson sections">
        {LEVELS.map(([name], i) => (
          <button key={name} className={`t41-bar ${tab === i ? "now" : ""}`} aria-label={name} onClick={() => go(i)} />
        ))}
      </nav>
      <section key={tab} className="t41-section t41-slide" style={{ "--dir": dir }}>
        <Page win={win} />
      </section>
      <footer className="t41-footer">
        <Btn ghost disabled={tab === 0} onClick={() => go(tab - 1)}>Back</Btn>
        <span>{tab + 1} of {LEVELS.length}</span>
        <Btn disabled={tab === LEVELS.length - 1} onClick={() => go(tab + 1)}>
          {stars.includes(tab) ? "Next " : "Next"}
        </Btn>
      </footer>
    </main>
  );
}