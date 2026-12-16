import { useState, useEffect, useRef } from "react";
import "./6.7 Force.css";

const G = "#10b981", R = "#ef4444", B = "#60a5fa";

const Arrow = ({ x1, y1, x2, y2, c = G }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (d) => `${x2 - 10 * Math.cos(a + d)},${y2 - 10 * Math.sin(a + d)}`;
  return (
    <g stroke={c} strokeWidth="4" strokeLinecap="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polygon points={`${x2},${y2} ${p(0.5)} ${p(-0.5)}`} fill={c} strokeWidth="1" />
    </g>
  );
};
const Btn = ({ ghost, ...p }) => <button className={"t67-btn" + (ghost ? " ghost" : "")} {...p} />;
const Chip = ({ on, ...p }) => <button className={"t67-chip" + (on ? " is-on" : "")} {...p} />;
const Tip = ({ h, children }) => <div className="t67-callout"><b>{h}</b>{children}</div>;
const Picker = ({ label, unit, value, set, options }) => (
  <div className="t67-picker">
    <span>{label}</span>
    <div className="t67-btns">
      {options.map((o) => (
        <Chip key={o} on={value === o} onClick={() => set(o)}>{o} {unit}</Chip>
      ))}
    </div>
  </div>
);

/* two boxes, string and force; d = distance moved */
function Boxes({ d = 0, m1 = 2, m2 = 2, F = 10, onPick, children }) {
  const h1 = 40 + m1 * 8, h2 = 40 + m2 * 8;
  const box = (id, x, h, name, m) => (
    <g onClick={() => onPick && onPick(id)} className="t67-pick">
      <rect x={x} y={170 - h} width="80" height={h} rx="6" fill="#fff" stroke="#0f172a" strokeWidth="2" />
      <text x={x + 40} y={170 - h / 2 - 3} textAnchor="middle">{name}</text>
      <text x={x + 40} y={170 - h / 2 + 13} textAnchor="middle">{m} kg</text>
    </g>
  );
  return (
    <div className="t67-tank">
      <svg className="t67-svg" viewBox="0 0 560 220">
        <rect y="170" width="560" height="8" fill="#64748b" />
        <g transform={`translate(${d} 0)`}>
          <line x1="150" y1="145" x2="230" y2="145" stroke="#334155" strokeWidth="2" />
          {box(2, 70, h2, "Box 2", m2)}
          {box(1, 230, h1, "Box 1", m1)}
          <Arrow x1="310" y1="145" x2={340 + F * 3} y2="145" c={B} />
          <text x={325 + F * 1.5} y="133" textAnchor="middle">F = {F} N</text>
          {children}
        </g>
        <text x="280" y="202" textAnchor="middle">frictionless surface</text>
      </svg>
    </div>
  );
}

/* 1: pull the boxes */
function Pull() {
  const [m1, setM1] = useState(2), [m2, setM2] = useState(2), [F, setF] = useState(10);
  const [d, setD] = useState(0), [busy, setBusy] = useState(false), raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const a = F / (m1 + m2);
  const reset = (set) => (v) => { set(v); setD(0); };
  const pull = () => {
    const t0 = performance.now(), ms = 3000 / Math.sqrt(a);
    setBusy(true);
    const f = (n) => {
      const p = Math.max(0, Math.min((n - t0) / ms, 1));
      setD(100 * p * p);
      if (p < 1) raf.current = requestAnimationFrame(f);
      else setBusy(false);
    };
    raf.current = requestAnimationFrame(f);
  };
  return (
    <>
      <Boxes d={d} m1={m1} m2={m2} F={F} />
      <fieldset className="t67-controls" disabled={busy}>
  <Picker label="Mass of Box 1" unit="kg" value={m1} set={reset(setM1)} options={[1, 2, 4]} />
  <Picker label="Mass of Box 2" unit="kg" value={m2} set={reset(setM2)} options={[1, 2, 4]} />
  <Picker label="Pull F" unit="N" value={F} set={reset(setF)} options={[5, 10, 20]} />
</fieldset>
      <div className="t67-btns">
        <Btn onClick={pull} disabled={busy || d > 0}>Pull the boxes</Btn>
        <Btn ghost onClick={() => setD(0)} disabled={busy || !d}>Reset</Btn>
      </div>
      <div className="t67-result">Acceleration = {F} ÷ ({m1} + {m2}) = <b>{a.toFixed(2)} m/s²</b></div>
      <Tip h="Try this">Keep F the same and increase the masses. What happens to the speed of the boxes?</Tip>
    </>
  );
}

/* 2: tap a box */
function Tap() {
  const [s, setS] = useState(0);
  const a = 10 / 4, T = 2 * a;
  return (
    <>
      <div className="t67-btns">
        <Chip on={s === 1} onClick={() => setS(1)}>Box 1</Chip>
        <Chip on={s === 2} onClick={() => setS(2)}>Box 2</Chip>
      </div>
      <Boxes onPick={setS}>
        {s === 1 && <><Arrow x1="230" y1="145" x2="195" y2="145" c={R} /><text x="205" y="133" textAnchor="middle">T</text></>}
        {s === 2 && <><Arrow x1="150" y1="145" x2="185" y2="145" /><text x="175" y="133" textAnchor="middle">T</text></>}
      </Boxes>
      <div className="t67-result">
        {s === 0 && "Tap a box to see the horizontal forces on it."}
        {s === 1 && <>Box 1: F forward, T backward.<br />10 − T = 2 × {a}, so <b>T = {T} N</b></>}
        {s === 2 && <>Box 2: only T, forward.<br />T = 2 × {a} = <b>{T} N</b></>}
      </div>
    </>
  );
}

/* 3: system view */
function SystemView() {
  const [sys, setSys] = useState(false);
  return (
    <>
      <div className="t67-btns">
        <Chip on={!sys} onClick={() => setSys(false)}>Separate boxes</Chip>
        <Chip on={sys} onClick={() => setSys(true)}>One system</Chip>
      </div>
      <Boxes>
        {sys ? (
          <rect x="55" y="88" width="270" height="92" rx="12" fill="#10b98118" stroke={G} strokeWidth="2.5" strokeDasharray="8 6" />
        ) : (
          <>
            <Arrow x1="150" y1="145" x2="180" y2="145" />
            <Arrow x1="230" y1="145" x2="200" y2="145" c={R} />
            <text x="190" y="133" textAnchor="middle">T  T</text>
          </>
        )}
      </Boxes>
      <Tip h={sys ? "External force" : "Internal forces"}>
        {sys
          ? "Only F comes from outside the system, so F = (m₁ + m₂) a."
          : "The two tension forces act inside the system. They are equal and opposite, so they cancel when we treat both boxes as one."}
      </Tip>
    </>
  );
}

/* 4: vertical forces */
function Vertical() {
  const [show, setShow] = useState(false);
  return (
    <>
      <div className="t67-tank">
        <svg className="t67-svg" viewBox="0 0 560 280">
          <rect y="170" width="560" height="8" fill="#64748b" />
          <rect x="155" y="90" width="250" height="90" rx="12" fill="none" stroke={G} strokeWidth="2" strokeDasharray="8 6" />
          <line x1="250" y1="140" x2="310" y2="140" stroke="#334155" strokeWidth="2" />
          {[[170, "Box 2"], [310, "Box 1"]].map(([x, n]) => (
            <g key={n}>
              <rect x={x} y="110" width="80" height="60" rx="6" fill="#fff" stroke="#0f172a" strokeWidth="2" />
              <text x={x + 40} y="145" textAnchor="middle">{n}</text>
            </g>
          ))}
          {show && <>
            <Arrow x1="280" y1="90" x2="280" y2="30" />
            <text x="292" y="45">N₁ + N₂ (ground pushes up)</text>
            <Arrow x1="280" y1="180" x2="280" y2="245" c={R} />
            <text x="292" y="235">(m₁ + m₂) g (weight)</text>
          </>}
        </svg>
      </div>
      <div className="t67-btns"><Btn onClick={() => setShow(!show)}>{show ? "Hide" : "Show"} vertical forces</Btn></div>
      <Tip h="Ready to go beyond">The upward normal force balances the weight. So the boxes do not move up or down.</Tip>
    </>
  );
}

/* 5: check */
function Check() {
  const [pick, setPick] = useState(null);
  return (
    <>
      <div className="t67-result">A 12 N force pulls two connected boxes of 1 kg and 3 kg. Find the acceleration.</div>
      <div className="t67-btns">
        {[12, 4, 3].map((v) => <Chip key={v} on={pick === v} onClick={() => setPick(v)}>{v} m/s²</Chip>)}
      </div>
      {pick && <Tip h={pick === 3 ? "Correct!" : "Try again"}>{pick === 3 ? "a = 12 ÷ (1 + 3) = 3 m/s²" : "Use the total mass of both boxes."}</Tip>}
      <Tip h="Threads of curiosity">When you walk, your arms and legs move in a complex way. Treating your body as one system makes the overall motion easier to study.</Tip>
    </>
  );
}

const SLIDES = [
  { t: "Pull the connected boxes", C: Pull },
  { t: "Forces on each box", C: Tap },
  { t: "Internal and external forces", C: SystemView },
  { t: "Up and down forces", C: Vertical },
  { t: "Check yourself", C: Check },
];

export default function System67() {
  const [i, setI] = useState(0);
  const { t, C } = SLIDES[i];
  return (
    <div className="t67-page">
      <span className="t67-tag">6.7</span>
      <h1>Forces Acting on a System of Objects</h1>
      <div className="t67-bars">
        {SLIDES.map((s, n) => <button key={n} aria-label={s.t} className={n === i ? "now" : n < i ? "done" : ""} onClick={() => setI(n)} />)}
      </div>
      <div key={i} className="t67-slide">
        <h2>{t}</h2>
        <div className="t67-lab"><C /></div>
      </div>
      <div className="t67-footer">
        <Btn ghost onClick={() => setI(i - 1)} disabled={i === 0}>Back</Btn>
        <span>{i + 1} / {SLIDES.length}</span>
        <Btn onClick={() => setI(i + 1)} disabled={i === SLIDES.length - 1}>Next</Btn>
      </div>
    </div>
  );
}