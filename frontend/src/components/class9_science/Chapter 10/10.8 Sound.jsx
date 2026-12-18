import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import "./10.8 Sound.css";

/* =====================================================================
   10.8 Echolocation and Sonar
   Steps: bat echolocation · locating prey · sonar (Example 10.6) ·
          what if we heard ultrasound? · check
   Sound: Web Audio only (no files). Audio starts after a tap/click.
   Bat calls are really ultrasonic, so the chirp is lowered in pitch and
   slowed down so the gap before the echo can be heard.
   ===================================================================== */

const STEPS = ["Echolocation", "Position", "Sonar", "What if", "Check"];

const TITLES = [
  "Bats find prey with echoes",
  "How a bat locates its prey",
  "Sonar: echoes under water",
  "What if we could hear ultrasound?",
  "Check yourself",
];

const V = 340; // speed of sound in air, m/s
const VS = 1530; // speed of sound in seawater, m/s (Example 10.6)
const SLOW = 15; // slow-motion factor for the bat demos

/* ---------------- audio ---------------- */
function useAudio() {
  const ctxRef = useRef(null);

  const ctx = () => {
    if (!ctxRef.current) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctxRef.current = new AC();
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  };

  const route = (c, last, pan) => {
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = pan;
      last.connect(p);
      p.connect(c.destination);
    } else {
      last.connect(c.destination);
    }
  };

  /* a bat-like chirp: a quick downward sweep */
  const chirp = (delay = 0, level = 1, pan = 0) => {
    const c = ctx();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    const s = c.currentTime + delay + 0.01;
    o.type = "sine";
    o.frequency.setValueAtTime(5200, s);
    o.frequency.exponentialRampToValueAtTime(2200, s + 0.07);
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(0.5 * level, s + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.08);
    o.connect(g);
    route(c, g, pan);
    o.start(s);
    o.stop(s + 0.1);
  };

  /* a sonar "ping": a clean tone with a slow fade */
  const ping = (delay = 0, level = 1, freq = 900) => {
    const c = ctx();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    const s = c.currentTime + delay + 0.01;
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(0.55 * level, s + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.6);
    o.connect(g).connect(c.destination);
    o.start(s);
    o.stop(s + 0.65);
  };

  const beep = (freqs, dur = 0.12, type = "sine", vol = 0.15) => {
    const c = ctx();
    if (!c) return;
    const t0 = c.currentTime;
    freqs.forEach((fr, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      const s = t0 + i * dur;
      o.type = type;
      o.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(vol, s + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
      o.connect(g).connect(c.destination);
      o.start(s);
      o.stop(s + dur + 0.02);
    });
  };

  const fx = useMemo(
    () => ({
      ok: () => beep([660, 880], 0.1),
      bad: () => beep([180], 0.2, "square", 0.06),
      win: () => beep([523, 659, 784, 1047], 0.1),
    }),
    [] // eslint-disable-line
  );

  useEffect(
    () => () => {
      if (ctxRef.current) { ctxRef.current.close(); ctxRef.current = null; }
    },
    []
  );

  return { fx, chirp, ping };
}

/* delayed state changes that are cleaned up when the component unmounts */
function useLater() {
  const ids = useRef([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return useCallback((fn, ms) => { ids.current.push(setTimeout(fn, ms)); }, []);
}

/* ---------------- shared bits ---------------- */
function Defs() {
  return (
    <defs>
      <marker id="s108c" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.5" markerHeight="3.5" orient="auto">
        <path d="M0 0L6 3L0 6z" fill="#06b6d4" />
      </marker>
      <marker id="s108p" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.5" markerHeight="3.5" orient="auto">
        <path d="M0 0L6 3L0 6z" fill="#7c3aed" />
      </marker>
    </defs>
  );
}

function Meter({ label, value }) {
  return (
    <div className="s108-meter">
      <label>{label}</label>
      <div><span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
    </div>
  );
}

function Legend({ items }) {
  return (
    <div className="s108-legend">
      {items.map(([c, t]) => (<span key={t}><i style={{ background: c }} />{t}</span>))}
    </div>
  );
}

function Calc({ title, rows, ans }) {
  return (
    <div className="s108-calc">
      {title && <div className="t">{title}</div>}
      {rows.map((r, i) => (<div key={i}>{r}</div>))}
      {ans && <div className="ans">{ans}</div>}
    </div>
  );
}

function Bat({ x, y, ring }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {ring && <circle r="28" fill="none" stroke="#06b6d4" strokeWidth="3" opacity=".7" />}
      <path d="M-6 0 Q-16 -14 -32 -8 Q-26 -2 -24 6 Q-17 0 -12 6 Q-9 2 -6 4Z" fill="#0f172a" />
      <path d="M6 0 Q16 -14 32 -8 Q26 -2 24 6 Q17 0 12 6 Q9 2 6 4Z" fill="#0f172a" />
      <ellipse rx="8" ry="10" fill="#0f172a" />
      <path d="M-6 -8 L-9 -18 L-2 -11Z M6 -8 L9 -18 L2 -11Z" fill="#0f172a" />
    </g>
  );
}

function Prey({ x, y, ring }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {ring && <circle r="22" fill="none" stroke="#7c3aed" strokeWidth="3" opacity=".8" />}
      <ellipse cx="-7" cy="-3" rx="8" ry="5" fill="#b45309" />
      <ellipse cx="7" cy="-3" rx="8" ry="5" fill="#b45309" />
      <ellipse rx="2.5" ry="8" fill="#78350f" />
    </g>
  );
}

/* ---------------- 1 · bat echolocation ---------------- */
function BatSlide({ onDone, audio, later }) {
  const [d, setD] = useState(2);
  const [flash, setFlash] = useState({ a: false, b: false });
  const [tried, setTried] = useState([]);
  useEffect(() => { if (tried.length >= 2) onDone(); }, [tried, onDone]);

  const t = (2 * d) / V;
  const px = 100 + (d / 5) * 170;
  const play = () => {
    const delay = t * SLOW;
    audio.chirp(0, 1);
    audio.chirp(delay, Math.max(0.25, 1 / (0.5 + d * 0.4)));
    setFlash({ a: true, b: false });
    later(() => setFlash((f) => ({ ...f, b: true })), delay * 1000);
    later(() => setFlash({ a: false, b: false }), delay * 1000 + 900);
    setTried((p) => (p.includes(d) ? p : [...p, d]));
  };

  return (
    <>
      <p><b>10.8.1 Echolocation.</b> Bats fly at night and still catch insects in the dark. They send out <b>ultrasonic waves</b> and listen for the echo reflected from nearby objects. The echo tells them where an object is. Dolphins, whales and some birds also use echolocation.</p>
      <div className="s108-lab">
        <div className="s108-bench">
          <div className="s108-scene wide">
            <svg className="s108-svg" viewBox="0 0 320 160" role="img" aria-label="A bat sends an ultrasonic pulse to an insect and the echo returns">
              <Defs />
              <rect width="320" height="160" fill="#f8fafc" />
              <Bat x={40} y={80} ring={flash.a} />
              <text className="s108-lbl" x="40" y="116" textAnchor="middle">bat</text>
              <Prey x={px} y={80} ring={flash.b} />
              <text className="s108-lbl" x={px} y="116" textAnchor="middle">prey</text>
              <text className="s108-lbl" x={(70 + px - 18) / 2} y="42" textAnchor="middle">pulse goes</text>
              <line x1="70" y1="52" x2={px - 22} y2="52" stroke="#06b6d4" strokeWidth="4" markerEnd="url(#s108c)" />
              <line x1={px - 22} y1="66" x2="70" y2="66" stroke="#7c3aed" strokeWidth="4" markerEnd="url(#s108p)" />
              <text className="s108-lbl" x={(70 + px - 18) / 2} y="86" textAnchor="middle">echo returns</text>
              <line x1="40" y1="134" x2={px} y2="134" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="40" y1="128" x2="40" y2="140" stroke="#0f172a" strokeWidth="1.5" />
              <line x1={px} y1="128" x2={px} y2="140" stroke="#0f172a" strokeWidth="1.5" />
              <text className="s108-lbl big" x={(40 + px) / 2} y="153" textAnchor="middle">d = {d} m</text>
            </svg>
          </div>
          <div className="s108-side">
            <Calc title="Echo delay" rows={["t = 2d / v", `t = 2 × ${d} / ${V}`]} ans={`t = ${(t * 1000).toFixed(1)} ms`} />
            <div className="s108-lights">
              <span className={"snd" + (flash.a ? " on" : "")}>Pulse sent</span>
              <span className={"snd" + (flash.b ? " on" : "")}>Echo heard</span>
            </div>
          </div>
        </div>
        <div className="s108-row-c">
          <span className="s108-chiplabel">Distance to prey</span>
          {[1, 2, 5].map((v) => (
            <button key={v} className={"s108-chip" + (d === v ? " on" : "")} onClick={() => setD(v)}>{v} m</button>
          ))}
        </div>
        <div className="s108-row-c">
          <button className="s108-btn" onClick={play}>Send pulse</button>
        </div>
        <div className="s108-note">Real bat calls are above 20 kHz, so people cannot hear them. This chirp is lowered in pitch and slowed down {SLOW} times so you can hear the gap before the echo. A farther insect gives a later, fainter echo. Try two distances.</div>
      </div>
    </>
  );
}

/* ---------------- 2 · locating prey ---------------- */
const DIRS = [["Left", -35, -0.9], ["Ahead", 0, 0], ["Right", 35, 0.9]];
const DISTS = [2, 6];

function PositionSlide({ onDone, audio, later }) {
  const [dir, setDir] = useState(1);
  const [di, setDi] = useState(0);
  const [flash, setFlash] = useState({ a: false, b: false });
  const [tried, setTried] = useState([]);
  useEffect(() => { if (tried.length >= 3) onDone(); }, [tried, onDone]);

  const [name, deg, pan] = DIRS[dir];
  const d = DISTS[di];
  const t = (2 * d) / V;
  const a = (deg * Math.PI) / 180;
  const sc = 22, bx = 160, by = 160;
  const ux = Math.sin(a), uy = -Math.cos(a); // direction to prey
  const nx = Math.cos(a), ny = Math.sin(a); // sideways
  const px = bx + d * sc * ux, py = by + d * sc * uy;

  const play = () => {
    const delay = t * SLOW;
    audio.chirp(0, 1, 0);
    audio.chirp(delay, 0.8, pan);
    setFlash({ a: true, b: false });
    later(() => setFlash((f) => ({ ...f, b: true })), delay * 1000);
    later(() => setFlash({ a: false, b: false }), delay * 1000 + 900);
    setTried((p) => (p.includes(dir) ? p : [...p, dir]));
  };
  const reset = () => setFlash({ a: false, b: false });

  const g0 = [bx - nx * 5 + ux * 26, by - ny * 5 + uy * 26];
  const g1 = [px - nx * 5 - ux * 18, py - ny * 5 - uy * 18];
  const r0 = [px + nx * 5 - ux * 18, py + ny * 5 - uy * 18];
  const r1 = [bx + nx * 5 + ux * 26, by + ny * 5 + uy * 26];

  return (
    <>
      <p><b>Finding the prey.</b> The time before the echo returns tells the bat how far away the insect is. Which ear hears the echo first and louder tells it which side the insect is on.</p>
      <div className="s108-lab">
        <div className="s108-bench">
          <div className="s108-scene wide">
            <svg className="s108-svg" viewBox="0 0 320 180" role="img" aria-label="Top view of a bat sending a pulse towards an insect">
              <Defs />
              <rect width="320" height="180" fill="#f8fafc" />
              <line x1="160" y1="150" x2="160" y2="10" stroke="#cbd5e1" strokeDasharray="4 4" />
              <line x1={g0[0]} y1={g0[1]} x2={g1[0]} y2={g1[1]} stroke="#06b6d4" strokeWidth="3.5" markerEnd="url(#s108c)" />
              <line x1={r0[0]} y1={r0[1]} x2={r1[0]} y2={r1[1]} stroke="#7c3aed" strokeWidth="3.5" markerEnd="url(#s108p)" />
              <Prey x={px} y={py} ring={flash.b} />
              <Bat x={bx} y={by} ring={flash.a} />
              <text className="s108-lbl" x="160" y="178" textAnchor="middle">bat (top view)</text>
              <text className="s108-lbl big" x={px + (dir === 2 ? -10 : 14)} y={py - 22} textAnchor={dir === 2 ? "end" : "start"}>{d} m, {name.toLowerCase()}</text>
            </svg>
          </div>
          <div className="s108-side">
            <Calc title="Distance from the delay" rows={["delay = 2d / v", `= 2 × ${d} / ${V}`]} ans={`= ${(t * 1000).toFixed(1)} ms`} />
            <div className="s108-lights">
              <span className={"snd" + (flash.b && dir === 0 ? " on" : "")}>Left ear first</span>
              <span className={"snd" + (flash.b && dir === 1 ? " on" : "")}>Both together</span>
              <span className={"snd" + (flash.b && dir === 2 ? " on" : "")}>Right ear first</span>
            </div>
          </div>
        </div>
        <Legend items={[["#06b6d4", "Pulse going out"], ["#7c3aed", "Echo coming back"]]} />
        <div className="s108-row-c">
          <span className="s108-chiplabel">Direction</span>
          {DIRS.map(([n], i) => (
            <button key={n} className={"s108-chip" + (dir === i ? " on" : "")} onClick={() => { setDir(i); reset(); }}>{n}</button>
          ))}
        </div>
        <div className="s108-row-c">
          <span className="s108-chiplabel">Distance</span>
          {DISTS.map((v, i) => (
            <button key={v} className={"s108-chip" + (di === i ? " on" : "")} onClick={() => { setDi(i); reset(); }}>{v} m</button>
          ))}
        </div>
        <div className="s108-row-c">
          <button className="s108-btn" onClick={play}>Send pulse</button>
        </div>
        <div className="s108-note">Use headphones if you can. The echo from the left reaches your left ear first, and the echo from the right reaches your right ear first. Send a pulse to the left, ahead and to the right.</div>
      </div>
    </>
  );
}

/* ---------------- 3 · sonar (Example 10.6) ---------------- */
function SonarSlide({ onDone, audio, later }) {
  const [tm, setTm] = useState(0.9);
  const [flash, setFlash] = useState({ a: false, b: false });
  const [played, setPlayed] = useState([]);
  useEffect(() => { if (played.length >= 3) onDone(); }, [played, onDone]);

  const half = tm / 2;
  const depth = Number((VS * half).toFixed(2));
  const sy = 78 + (depth / 1150) * 96; // submarine y
  const play = () => {
    audio.ping(0, 1);
    audio.ping(tm, 0.6);
    setFlash({ a: true, b: false });
    later(() => setFlash((f) => ({ ...f, b: true })), tm * 1000);
    later(() => setFlash({ a: false, b: false }), tm * 1000 + 900);
    setPlayed((p) => (p.includes(tm) ? p : [...p, tm]));
  };
  const pick = (v) => { setTm(v); setFlash({ a: false, b: false }); };

  return (
    <>
      <p><b>Sonar.</b> Humans use the same idea under water. A ship sends an ultrasonic signal into the sea. The reflected waves are analysed to find the distance, direction and speed of objects such as submarines and shipwrecks.</p>
      <div className="s108-lab">
        <div className="s108-bench">
          <div className="s108-scene wide">
            <svg className="s108-svg" viewBox="0 0 320 190" role="img" aria-label="A ship sends a sonar signal down to a submarine and the echo returns">
              <Defs />
              <rect width="320" height="190" fill="#f8fafc" />
              <rect x="0" y="52" width="320" height="138" fill="#e0f2fe" />
              <path d="M0 52 Q20 46 40 52 T80 52 T120 52 T160 52 T200 52 T240 52 T280 52 T320 52" fill="none" stroke="#38bdf8" strokeWidth="2" />
              <path d="M60 36 L160 36 L148 52 L72 52Z" fill="#334155" />
              <rect x="98" y="24" width="30" height="12" fill="#475569" />
              {flash.a && <circle cx="110" cy="54" r="12" fill="none" stroke="#06b6d4" strokeWidth="3" />}
              <text className="s108-lbl" x="110" y="18" textAnchor="middle">ship</text>
              <g transform={`translate(110 ${sy})`}>
                {flash.b && <circle r="22" fill="none" stroke="#7c3aed" strokeWidth="3" />}
                <ellipse rx="26" ry="9" fill="#475569" />
                <rect x="-6" y="-16" width="12" height="9" rx="2" fill="#475569" />
              </g>
              <text className="s108-lbl" x="110" y={sy + 24} textAnchor="middle">submarine</text>
              <line x1="100" y1="58" x2="100" y2={sy - 12} stroke="#06b6d4" strokeWidth="4" markerEnd="url(#s108c)" />
              <line x1="120" y1={sy - 12} x2="120" y2="58" stroke="#7c3aed" strokeWidth="4" markerEnd="url(#s108p)" />
              <text className="s108-lbl" x="140" y={(sy + 58) / 2 - 6}>signal goes down</text>
              <text className="s108-lbl" x="140" y={(sy + 58) / 2 + 8}>echo comes up</text>
              <line x1="250" y1="52" x2="250" y2={sy} stroke="#0f172a" strokeWidth="1.5" />
              <line x1="244" y1="52" x2="256" y2="52" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="244" y1={sy} x2="256" y2={sy} stroke="#0f172a" strokeWidth="1.5" />
              <text className="s108-lbl big" x="258" y={(52 + sy) / 2 + 4}>d</text>
            </svg>
          </div>
          <div className="s108-side">
            <Calc title="Time to reach the object" rows={[`go and return = ${tm} s`, "one way = t / 2", `= ${tm} / 2`]} ans={`= ${half} s`} />
            <Calc title={`Distance (v = ${VS} m/s)`} rows={["d = speed × time", `d = ${VS} × ${half}`]} ans={`d = ${depth} m`} />
          </div>
        </div>
        <div className="s108-row-c">
          <span className="s108-chiplabel">Signal returns after</span>
          {[0.2, 0.5, 0.9, 1.5].map((v) => (
            <button key={v} className={"s108-chip" + (tm === v ? " on" : "")} onClick={() => pick(v)}>{v} s</button>
          ))}
        </div>
        <div className="s108-row-c">
          <button className="s108-btn" onClick={play}>Send signal</button>
        </div>
        <div className="s108-def"><b>Example 10.6:</b> a signal returns after 0.90 s and sound travels at 1530 m/s in seawater. The time to reach the object is half of 0.90 s, so d = 1530 × 0.45 = 688.5 m. Send the signal at three different return times.</div>
      </div>
    </>
  );
}

/* ---------------- 4 · what if ---------------- */
const IDEAS = [
  { t: "We could sense nearby objects in complete darkness, as bats do.", adv: true },
  { t: "We could hear ultrasonic leaks or faint machine faults before they get serious.", adv: true },
  { t: "Many machines and gadgets would sound constantly noisy to us.", adv: false },
  { t: "Even quiet places would rarely feel silent.", adv: false },
];

function WhatIfSlide({ onDone, audio }) {
  const [right, setRight] = useState({});
  const [wrong, setWrong] = useState({});
  const pick = (i, isAdv) => {
    if (IDEAS[i].adv === isAdv) {
      const next = { ...right, [i]: true };
      setRight(next);
      if (Object.keys(next).length === IDEAS.length) { audio.fx.win(); onDone(); } else audio.fx.ok();
    } else {
      setWrong((w) => ({ ...w, [`${i}-${isAdv}`]: true }));
      audio.fx.bad();
    }
  };
  return (
    <>
      <p><b>What if humans could detect ultrasonic waves, as dogs can?</b> Decide whether each idea is an advantage or a disadvantage.</p>
      <div className="s108-lab">
        {IDEAS.map((x, i) => (
          <div className="s108-q" key={i}>
            <p>{x.t}</p>
            <div className="s108-row-c">
              {[[true, "Advantage"], [false, "Disadvantage"]].map(([v, n]) => (
                <button key={n} disabled={!!right[i]}
                  className={"s108-opt" + (right[i] && x.adv === v ? " right" : "") + (wrong[`${i}-${v}`] ? " wrongpick" : "")}
                  style={{ flex: 1 }} onClick={() => pick(i, v)}>{n}</button>
              ))}
            </div>
          </div>
        ))}
        <div className="s108-note">There is no single right answer to a "what if", but these ideas are the ones most people agree on.</div>
      </div>
    </>
  );
}

/* ---------------- 5 · check ---------------- */
const QUIZ = [
  {
    q: "How do bats find insects in the dark?",
    o: ["They send out ultrasonic waves and listen for the echo", "They look for the heat of the insects", "They smell the insects from far away"],
    a: 0,
    why: "Bats send out ultrasonic waves and use the reflected echo to locate objects.",
  },
  {
    q: "A sonar signal returns after 0.90 s. The speed of sound in seawater is 1530 m/s. How far is the object?",
    o: ["1377 m", "688.5 m", "344.25 m"],
    a: 1,
    why: "The one-way time is 0.90 / 2 = 0.45 s, so d = 1530 × 0.45 = 688.5 m.",
  },
  {
    q: "Why do we use half of the total time in a sonar calculation?",
    o: ["The signal travels to the object and back", "Sound is twice as fast in water", "The ship is moving"],
    a: 0,
    why: "The echo time covers the trip to the object and the trip back, so one way is half.",
  },
  {
    q: "What do sonar operators work out from the reflected waves?",
    o: ["Only the colour of the object", "Distance, direction and speed of the object", "Only the temperature of the water"],
    a: 1,
    why: "The reflected waves are analysed to find the distance, direction and speed of underwater objects.",
  },
  {
    q: "Which animals use echolocation?",
    o: ["Cows and horses", "Frogs and snakes", "Bats and dolphins"],
    a: 2,
    why: "Bats, dolphins, whales and some birds use echolocation.",
  },
];

function CheckSlide({ onDone, audio }) {
  const [right, setRight] = useState({});
  const [wrong, setWrong] = useState({});
  const answer = (qi, oi) => {
    if (oi === QUIZ[qi].a) {
      const next = { ...right, [qi]: true };
      setRight(next);
      if (Object.keys(next).length === QUIZ.length) { audio.fx.win(); onDone(); }
      else audio.fx.ok();
    } else {
      setWrong((w) => ({ ...w, [`${qi}-${oi}`]: true }));
      audio.fx.bad();
    }
  };
  return (
    <>
      <p><b>Check yourself.</b> Answer all five to finish.</p>
      <div className="s108-lab">
        {QUIZ.map((item, qi) => (
          <div className="s108-q" key={qi}>
            <p>{qi + 1}. {item.q}</p>
            <div className="s108-opts">
              {item.o.map((t, oi) => (
                <button key={oi} disabled={!!right[qi]}
                  className={"s108-opt" + (right[qi] && oi === item.a ? " right" : "") + (wrong[`${qi}-${oi}`] ? " wrongpick" : "")}
                  onClick={() => answer(qi, oi)}>{t}</button>
              ))}
            </div>
            {right[qi] && <div className="s108-box">{item.why}</div>}
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- shell ---------------- */
export default function Section108({ onComplete }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(() => STEPS.map(() => false));
  const audio = useAudio();
  const later = useLater();
  const announced = useRef({});

  const last = STEPS.length - 1;
  const markDone = useCallback((i) => setDone((d) => (d[i] ? d : d.map((v, k) => (k === i ? true : v)))), []);
  const onDone = useCallback(() => markDone(step), [markDone, step]);

  useEffect(() => {
    if (done[step] && !announced.current[step]) {
      announced.current[step] = true;
      if (step !== last && step !== 3) audio.fx.ok();
    }
  }, [done, step, last, audio.fx]);

  const canGo = (i) => i <= step || done.slice(0, i).every(Boolean);
  const Slides = [BatSlide, PositionSlide, SonarSlide, WhatIfSlide, CheckSlide];
  const Slide = Slides[step];

  return (
    <div className="s108-page">
      <div className="s108-head">
        <span className="s108-tag">10.8 Echolocation and Sonar</span>
      </div>
      <div className="s108-bars">
        {STEPS.map((n, i) => (
          <button key={n} aria-label={`Go to step ${i + 1}: ${n}`} aria-current={i === step ? "step" : undefined}
            disabled={!canGo(i)} className={i === step ? "on" : ""} onClick={() => setStep(i)} />
        ))}
      </div>
      <h2>{TITLES[step]}</h2>
      <Slide key={step} onDone={onDone} audio={audio} later={later} />

      <div className="s108-foot">
        <button className="s108-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <span>{step + 1} / {STEPS.length}</span>
        {step < last ? (
          <button className="s108-btn" disabled={!done[step]} onClick={() => setStep(step + 1)}>Next</button>
        ) : (
          <button className="s108-btn" disabled={!done[step]} onClick={() => onComplete && onComplete()}>Finish</button>
        )}
      </div>
    </div>
  );
}