import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import "./10.7 Sound.css";

/* =====================================================================
   10.7 Reflection of Sound
   Steps: laws of reflection · echo · echo distance · surfaces ·
          reverberation · check
   Sound: Web Audio only (no files). Audio starts after a tap/click,
   so browsers allow it. Every "Play" button makes a real sound:
   pings, claps, delayed echoes and a reverb tail.
   ===================================================================== */

const STEPS = ["Reflection", "Echo", "Distance", "Surfaces", "Reverb", "Check"];

const TITLES = [
  "Laws of reflection of sound",
  "Echo: the 0.1 s rule",
  "Finding distance from an echo",
  "Hard, rough and soft surfaces",
  "Reverberation in halls",
  "Check yourself",
];

const V = 340; // speed of sound used in the textbook examples, m/s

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

  const noiseBuf = (c, dur) => {
    const n = Math.floor(c.sampleRate * dur);
    const b = c.createBuffer(1, n, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    return b;
  };

  /* a hand clap: short noise burst. delay in seconds, level 0..1, lp = low-pass Hz */
  const clap = (delay = 0, level = 1, lp = 7000, dur = 0.12) => {
    const c = ctx();
    if (!c) return;
    const src = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    src.buffer = noiseBuf(c, dur);
    f.type = "lowpass";
    f.frequency.value = lp;
    g.gain.value = 0.7 * level;
    src.connect(f).connect(g).connect(c.destination);
    src.start(c.currentTime + delay + 0.01);
  };

  /* a short sine ping, panned left (-1) to right (+1) */
  const ping = (freq = 660, delay = 0, pan = 0, level = 1) => {
    const c = ctx();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    const s = c.currentTime + delay + 0.01;
    o.type = "triangle";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(0.6 * level, s + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.4);
    let node = g;
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      node = p;
    }
    o.connect(g);
    node.connect(c.destination);
    o.start(s);
    o.stop(s + 0.45);
  };

  /* a reverb tail: many tiny noise bursts whose loudness dies away with time constant tau */
  const reverb = (tau, delay = 0.05) => {
    const c = ctx();
    if (!c) return;
    const n = Math.round(60 + tau * 80);
    for (let i = 0; i < n; i++) {
      const t = 0.02 + Math.random() * 3 * tau;
      const src = c.createBufferSource();
      const f = c.createBiquadFilter();
      const g = c.createGain();
      src.buffer = noiseBuf(c, 0.04);
      f.type = "lowpass";
      f.frequency.value = 3500;
      g.gain.value = Math.exp(-t / tau) * 0.3;
      src.connect(f).connect(g).connect(c.destination);
      src.start(c.currentTime + delay + t);
    }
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
      bad: () => beep([180], 0.2, "square", 0.04),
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

  return { fx, clap, ping, reverb };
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
      <linearGradient id="s107g" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#06b6d4" />
        <stop offset="1" stopColor="#7c3aed" />
      </linearGradient>
      <linearGradient id="s107v" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#7c3aed" />
        <stop offset="1" stopColor="#06b6d4" />
      </linearGradient>
      <marker id="s107c" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.5" markerHeight="3.5" orient="auto">
        <path d="M0 0L6 3L0 6z" fill="#06b6d4" />
      </marker>
      <marker id="s107p" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.5" markerHeight="3.5" orient="auto">
        <path d="M0 0L6 3L0 6z" fill="#7c3aed" />
      </marker>
    </defs>
  );
}

function Meter({ label, value }) {
  return (
    <div className="s107-meter">
      <label>{label}</label>
      <div><span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
    </div>
  );
}

function Legend({ items }) {
  return (
    <div className="s107-legend">
      {items.map(([c, t]) => (<span key={t}><i style={{ background: c }} />{t}</span>))}
    </div>
  );
}

function Calc({ title, rows, ans }) {
  return (
    <div className="s107-calc">
      {title && <div className="t">{title}</div>}
      {rows.map((r, i) => (<div key={i}>{r}</div>))}
      {ans && <div className="ans">{ans}</div>}
    </div>
  );
}

function Person({ x, y, ring }) {
  return (
    <g>
      {ring && <circle cx={x} cy={y} r="26" fill="none" stroke="#06b6d4" strokeWidth="3" opacity=".7" />}
      <circle cx={x} cy={y - 12} r="8" fill="#0f172a" />
      <rect x={x - 8} y={y - 2} width="16" height="22" rx="6" fill="#0f172a" />
    </g>
  );
}

/* ---------------- 1 · laws of reflection ---------------- */
function ReflectSlide({ onDone, audio }) {
  const [ang, setAng] = useState(40);
  const [p, setP] = useState(null);
  const [tried, setTried] = useState([]);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => { if (tried.length >= 2) onDone(); }, [tried, onDone]);

  const L = 115, px = 160, py = 140;
  const r = (ang * Math.PI) / 180;
  const sx = px - L * Math.sin(r), sy = py - L * Math.cos(r);
  const ex = px + L * Math.sin(r), ey = sy;

  const play = () => {
    audio.ping(660, 0, -0.8, 1);
    audio.ping(660, 0.45, 0.8, 1);
    setTried((t) => (t.includes(ang) ? t : [...t, ang]));
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const loop = (now) => {
      const u = (now - start) / 900;
      if (u >= 1) { setP(null); return; }
      setP(u);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  };
  const pick = (a) => { cancelAnimationFrame(raf.current); setP(null); setAng(a); };

  let dot = null;
  if (p !== null) {
    dot = p < 0.5
      ? [sx + (px - sx) * (p / 0.5), sy + (py - sy) * (p / 0.5)]
      : [px + (ex - px) * ((p - 0.5) / 0.5), py + (ey - py) * ((p - 0.5) / 0.5)];
  }
  const arc = (side) => {
    const a = side * r;
    return `M${px} ${py - 36} A36 36 0 0 ${side < 0 ? 0 : 1} ${px + 36 * Math.sin(a)} ${py - 36 * Math.cos(a)}`;
  };
  const lab = (side) => [px + side * 54 * Math.sin(r / 2), py - 54 * Math.cos(r / 2)];
  const [li, ti] = [lab(-1), lab(1)];

  return (
    <>
      <p><b>10.7 Reflection of sound.</b> Sound bounces off solids and liquids, just as light does. Pick an angle and play the sound. It arrives from the left and leaves to the right.</p>
      <div className="s107-lab">
        <div className="s107-bench">
          <div className="s107-scene wide">
            <svg className="s107-svg" viewBox="0 0 320 180" role="img" aria-label="A sound ray hitting a wall and reflecting at the same angle">
              <Defs />
              <rect width="320" height="180" fill="#f8fafc" />
              <rect x="0" y="140" width="320" height="26" fill="#475569" />
              <text className="s107-lbl" x="8" y="158" fill="#fff" style={{ fill: "#fff" }}>reflecting surface</text>
              <line x1={px} x2={px} y1="22" y2={py} stroke="#64748b" strokeDasharray="4 4" />
              <text className="s107-lbl" x={px + 4} y="30">normal</text>
              <line x1={sx} y1={sy} x2={px} y2={py} stroke="#06b6d4" strokeWidth="4" markerEnd="url(#s107c)" />
              <line x1={px} y1={py} x2={ex} y2={ey} stroke="#7c3aed" strokeWidth="4" markerEnd="url(#s107p)" />
              <path d={arc(-1)} fill="none" stroke="#0f172a" strokeWidth="2" />
              <path d={arc(1)} fill="none" stroke="#0f172a" strokeWidth="2" />
              <text className="s107-lbl big" x={li[0] - 24} y={li[1] + 2}>∠i</text>
              <text className="s107-lbl big" x={ti[0] + 4} y={ti[1] + 2}>∠r</text>
              <circle cx={sx} cy={sy} r="9" fill="#0f172a" />
              <text className="s107-lbl" x={Math.max(sx - 14, 2)} y={sy - 14}>source</text>
              <circle cx={ex} cy={ey} r="9" fill="#0f172a" />
              <text className="s107-lbl" x={Math.min(ex - 22, 278)} y={ey - 14}>listener</text>
              {dot && <circle cx={dot[0]} cy={dot[1]} r="7" fill={p < 0.5 ? "#06b6d4" : "#7c3aed"} />}
            </svg>
          </div>
          <div className="s107-side">
            <Calc title="Angles" rows={[`∠i = ${ang}°`]} ans={`∠r = ∠i = ${ang}°`} />
          </div>
        </div>
        <Legend items={[["#06b6d4", "Sound going to the surface (incident)"], ["#7c3aed", "Sound bouncing back (reflected)"]]} />
        <div className="s107-row-c">
          <span className="s107-chiplabel">Angle of incidence</span>
          {[20, 40, 60].map((a) => (
            <button key={a} className={"s107-chip" + (ang === a ? " on" : "")} onClick={() => pick(a)}>{a}°</button>
          ))}
        </div>
        <div className="s107-row-c">
          <button className="s107-btn" onClick={play}>Play sound</button>
        </div>
        <div className="s107-def"><b>Laws of reflection:</b> the angle of incidence equals the angle of reflection. The incident sound, the reflected sound and the normal at the point of incidence all lie in the same plane. Play it at two different angles.</div>
      </div>
    </>
  );
}

/* ---------------- 2 · echo ---------------- */
function EchoSlide({ onDone, audio, later }) {
  const [d, setD] = useState(17);
  const [flash, setFlash] = useState({ a: false, b: false });
  const [tried, setTried] = useState({ near: false, far: false });
  useEffect(() => { if (tried.near && tried.far) onDone(); }, [tried, onDone]);

  const t = (2 * d) / V;
  const echo = Math.round(t * 1000) >= 100;
  const play = () => {
    audio.clap(0, 1);
    audio.clap(t, 0.7);
    setFlash({ a: true, b: false });
    later(() => setFlash((f) => ({ ...f, b: true })), t * 1000);
    later(() => setFlash({ a: false, b: false }), t * 1000 + 900);
    setTried((s) => ({ near: s.near || d < 17, far: s.far || d >= 17 }));
  };

  return (
    <>
      <p><b>10.7.1 Echo.</b> Shout towards a cliff or a big hall and you may hear your voice again a moment later. That repeat is an <b>echo</b>. The ear holds on to a sound for about 0.1 s, so the echo must arrive at least 0.1 s after the original.</p>
      <div className="s107-lab">
        <div className="s107-bench">
          <div className="s107-scene wide">
            <svg className="s107-svg" viewBox="0 0 320 160" role="img" aria-label="A person clapping in front of a wall, sound going to the wall and back">
              <Defs />
              <rect width="320" height="160" fill="#f8fafc" />
              <Person x={40} y={78} ring={flash.a} />
              <text className="s107-lbl" x="40" y="112" textAnchor="middle">you</text>
              <rect x="272" y="24" width="14" height="88" rx="3" fill="#475569" />
              {flash.b && <rect x="264" y="24" width="8" height="88" rx="3" fill={echo ? "#7c3aed" : "#94a3b8"} opacity=".8" />}
              <text className="s107-lbl" x="279" y="18" textAnchor="middle">wall</text>
              <text className="s107-lbl" x="165" y="42" textAnchor="middle">sound goes</text>
              <line x1="66" y1="52" x2="258" y2="52" stroke="#06b6d4" strokeWidth="4" markerEnd="url(#s107c)" />
              <line x1="258" y1="84" x2="66" y2="84" stroke="#7c3aed" strokeWidth="4" markerEnd="url(#s107p)" />
              <text className="s107-lbl" x="165" y="104" textAnchor="middle">echo comes back</text>
              <line x1="40" y1="132" x2="279" y2="132" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="40" y1="126" x2="40" y2="138" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="279" y1="126" x2="279" y2="138" stroke="#0f172a" strokeWidth="1.5" />
              <text className="s107-lbl big" x="160" y="152" textAnchor="middle">d = {d} m</text>
            </svg>
          </div>
          <div className="s107-side">
            <Calc title="Round trip" rows={[`2d = 2 × ${d} = ${2 * d} m`]} />
            <Calc title="Time gap" rows={[`t = 2d / v`, `t = ${2 * d} / ${V}`]} ans={`t = ${t.toFixed(2)} s`} />
            <Meter label="Time gap (echo needs 0.1 s)" value={(t / 0.5) * 100} />
          </div>
        </div>
        <div className="s107-row-c">
          <span className="s107-chiplabel">Distance to wall</span>
          {[5, 10, 17, 34, 85].map((v) => (
            <button key={v} className={"s107-chip" + (d === v ? " on" : "")} onClick={() => setD(v)}>{v} m</button>
          ))}
        </div>
        <div className="s107-row-c">
          <button className="s107-btn" onClick={play}>Clap</button>
        </div>
        <div className="s107-lights">
          <span className={"snd" + (flash.a ? " on" : "")}>Original sound</span>
          <span className={"snd" + (flash.b && echo ? " on" : "")}>Echo heard</span>
          <span className={"no" + (flash.b && !echo ? " on" : "")}>Blends with original</span>
        </div>
        <div className="s107-def"><b>In 0.1 s</b> sound at 340 m/s travels 34 m there and back, so the wall must be at least <b>17 m</b> away. Closer than that, the echo mixes with the original. Clap at one close wall and one far wall.</div>
      </div>
    </>
  );
}

/* ---------------- 3 · distance from an echo ---------------- */
function DistanceSlide({ onDone, audio, later }) {
  const [tm, setTm] = useState(0.5);
  const [flash, setFlash] = useState(false);
  const [played, setPlayed] = useState([]);
  useEffect(() => { if (played.length >= 3) onDone(); }, [played, onDone]);

  const dist = (V * tm) / 2;
  const wallX = 110 + (dist / 255) * 160;
  const play = () => {
    audio.clap(0, 1);
    audio.clap(tm, 0.7);
    setFlash(false);
    later(() => setFlash(true), tm * 1000);
    later(() => setFlash(false), tm * 1000 + 900);
    setPlayed((p) => (p.includes(tm) ? p : [...p, tm]));
  };
  const pick = (v) => { setTm(v); setFlash(false); };

  return (
    <>
      <p><b>Example 10.5.</b> You clap in an empty corridor and hear an echo 0.5 s later. The sound went to the wall and back, so the wall is <b>half</b> the distance travelled.</p>
      <div className="s107-lab">
        <div className="s107-bench">
          <div className="s107-scene wide">
            <svg className="s107-svg" viewBox="0 0 320 160" role="img" aria-label="Wall placed at a distance that depends on the echo time">
              <Defs />
              <rect width="320" height="160" fill="#f8fafc" />
              <Person x={30} y={78} />
              <text className="s107-lbl" x="30" y="112" textAnchor="middle">you</text>
              <rect x={wallX} y="24" width="14" height="88" rx="3" fill="#475569" />
              {flash && <rect x={wallX - 8} y="24" width="8" height="88" rx="3" fill="#7c3aed" opacity=".8" />}
              <text className="s107-lbl" x={(56 + wallX) / 2} y="42" textAnchor="middle">sound goes</text>
              <line x1="56" y1="52" x2={wallX - 6} y2="52" stroke="#06b6d4" strokeWidth="4" markerEnd="url(#s107c)" />
              <line x1={wallX - 6} y1="84" x2="56" y2="84" stroke="#7c3aed" strokeWidth="4" markerEnd="url(#s107p)" />
              <text className="s107-lbl" x={(56 + wallX) / 2} y="104" textAnchor="middle">echo comes back</text>
              <line x1="30" y1="132" x2={wallX + 7} y2="132" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="30" y1="126" x2="30" y2="138" stroke="#0f172a" strokeWidth="1.5" />
              <line x1={wallX + 7} y1="126" x2={wallX + 7} y2="138" stroke="#0f172a" strokeWidth="1.5" />
              <text className="s107-lbl big" x={(30 + wallX + 7) / 2} y="152" textAnchor="middle">d = {dist} m</text>
            </svg>
          </div>
          <div className="s107-side">
            <Calc title="Echo time" rows={[`t = ${tm} s`, `v = ${V} m/s`]} />
            <Calc title="Distance" rows={[`d = v × t / 2`, `d = ${V} × ${tm} / 2`]} ans={`d = ${dist} m`} />
          </div>
        </div>
        <div className="s107-row-c">
          <span className="s107-chiplabel">Echo arrives after</span>
          {[0.2, 0.5, 1, 1.5].map((v) => (
            <button key={v} className={"s107-chip" + (tm === v ? " on" : "")} onClick={() => pick(v)}>{v} s</button>
          ))}
        </div>
        <div className="s107-row-c">
          <button className="s107-btn" onClick={play}>Clap</button>
        </div>
        <div className="s107-def"><b>Distance to the reflecting surface</b> = (speed × time) / 2. Here v = 340 m/s. Clap at three different echo times.</div>
      </div>
    </>
  );
}

/* ---------------- 4 · surfaces ---------------- */
const SURF = [
  { name: "Hard, smooth wall", gain: 0.9, lp: 7000, strength: 90, note: "A hard, smooth surface sends nearly all the sound back in one direction. The echo is loud and clear." },
  { name: "Rough rock face", gain: 0.35, lp: 3000, strength: 35, note: "A rough surface scatters the sound in many directions, so only a little returns. The echo is weak and unclear." },
  { name: "Curtain or foam", gain: 0.05, lp: 900, strength: 6, note: "A soft surface soaks up most of the sound. You can barely hear any echo." },
];

function SurfaceSlide({ onDone, audio, later }) {
  const [s, setS] = useState(0);
  const [flash, setFlash] = useState(false);
  const [played, setPlayed] = useState([]);
  useEffect(() => { if (played.length >= 3) onDone(); }, [played, onDone]);
  const m = SURF[s];

  const play = () => {
    audio.clap(0, 1);
    audio.clap(0.5, m.gain, m.lp, 0.16);
    setFlash(false);
    later(() => setFlash(true), 500);
    later(() => setFlash(false), 1300);
    setPlayed((p) => (p.includes(s) ? p : [...p, s]));
  };
  const pick = (i) => { setS(i); setFlash(false); };

  const scatter = [[60, 20], [55, 65], [70, 112], [95, 150], [130, 172]];
  return (
    <>
      <p><b>Echoes depend on the surface.</b> Hard, smooth surfaces such as walls and cliffs give strong echoes. Soft or rough surfaces scatter or soak up the sound.</p>
      <div className="s107-lab">
        <div className="s107-bench">
          <div className="s107-scene wide">
            <svg className="s107-svg" viewBox="0 0 320 190" role="img" aria-label="Sound hitting a hard, rough or soft surface">
              <Defs />
              <rect width="320" height="190" fill="#f8fafc" />
              {s === 0 && <rect x="250" y="10" width="18" height="170" rx="3" fill="#334155" />}
              {s === 1 && (
                <polyline points="256,10 266,28 252,46 268,64 254,82 270,100 252,118 268,136 254,154 266,172 256,180 270,180 270,10"
                  fill="#64748b" stroke="#475569" strokeWidth="2" />
              )}
              {s === 2 && <rect x="250" y="10" width="26" height="170" rx="12" fill="#cbd5e1" stroke="#94a3b8" strokeDasharray="3 3" />}
              {flash && <rect x="244" y="10" width="6" height="170" fill="#7c3aed" opacity=".6" />}
              <line x1="40" y1="30" x2="246" y2="95" stroke="#06b6d4" strokeWidth="4" markerEnd="url(#s107c)" />
              {s === 0 && <line x1="246" y1="95" x2="40" y2="160" stroke="#7c3aed" strokeWidth="4" markerEnd="url(#s107p)" />}
              {s === 1 && scatter.map(([x, y], i) => (
                <line key={i} x1="246" y1="95" x2={x} y2={y} stroke="#7c3aed" strokeWidth="2" opacity=".55" markerEnd="url(#s107p)" />
              ))}
              {s === 2 && <line x1="246" y1="95" x2="205" y2="108" stroke="#7c3aed" strokeWidth="3" opacity=".3" markerEnd="url(#s107p)" />}
              <circle cx="40" cy="30" r="9" fill="#0f172a" />
              <text className="s107-lbl" x="54" y="26">source</text>
            </svg>
          </div>
          <div className="s107-side">
            <div className="s107-readout">{m.name}</div>
            <Meter label="Echo strength" value={m.strength} />
          </div>
        </div>
        <Legend items={[["#06b6d4", "Sound going to the surface"], ["#7c3aed", "Sound coming back"]]} />
        <div className="s107-row-c">
          {SURF.map((x, i) => (
            <button key={x.name} className={"s107-chip" + (s === i ? " on" : "")} onClick={() => pick(i)}>{x.name}</button>
          ))}
        </div>
        <div className="s107-row-c">
          <button className="s107-btn" onClick={play}>Clap</button>
        </div>
        <div className="s107-box heard">{m.note} Clap at all three surfaces.</div>
      </div>
    </>
  );
}

/* ---------------- 5 · reverberation ---------------- */
const HALLS = [
  { name: "Bare hall, hard walls", tau: 0.7 },
  { name: "Curtains and carpets", tau: 0.25 },
  { name: "Concert hall with panels", tau: 0.1 },
];

function ReverbSlide({ onDone, audio }) {
  const [h, setH] = useState(0);
  const [played, setPlayed] = useState([]);
  useEffect(() => { if (played.length >= 2) onDone(); }, [played, onDone]);
  const tau = HALLS[h].tau;
  const linger = 3 * tau;

  const play = () => {
    audio.clap(0, 1);
    audio.reverb(tau);
    setPlayed((p) => (p.includes(h) ? p : [...p, h]));
  };

  const bars = [];
  for (let i = 0; i < 28; i++) {
    const t = (i / 27) * 2.1;
    const ht = 100 * Math.exp(-t / tau);
    bars.push(<rect key={i} x={14 + i * 10.5} y={120 - ht} width="6" height={ht} rx="2" fill="url(#s107v)" />);
  }
  return (
    <>
      <p><b>10.7.2 Reverberation.</b> In a big hall, sound reflects many times from the walls and keeps going after the source stops. This lingering sound is <b>reverberation</b>. The reflections come less than 0.1 s apart, so they blend instead of sounding like separate echoes.</p>
      <div className="s107-lab">
        <div className="s107-bench">
          <div className="s107-scene wide">
            <svg className="s107-svg" viewBox="0 0 320 150" role="img" aria-label="Bars showing how reflections fade over time in a hall">
              <Defs />
              <rect width="320" height="150" fill="#f8fafc" />
              <line x1="10" x2="310" y1="120" y2="120" stroke="#94a3b8" />
              {bars}
              <text className="s107-lbl" x="14" y="140">time after the clap, 0 to 2 s</text>
              <text className="s107-lbl" x="200" y="16">loudness of the reflections</text>
            </svg>
          </div>
          <div className="s107-side">
            <div className="s107-readout">lingers about {linger.toFixed(1)} s</div>
            <Meter label="Reverberation" value={(linger / 2.1) * 100} />
          </div>
        </div>
        <div className="s107-row-c">
          {HALLS.map((x, i) => (
            <button key={x.name} className={"s107-chip" + (h === i ? " on" : "")} onClick={() => setH(i)}>{x.name}</button>
          ))}
        </div>
        <div className="s107-row-c">
          <button className="s107-btn" onClick={play}>Clap</button>
        </div>
        <div className="s107-def"><b>Too much reverberation</b> makes speech and music garbled. Auditoriums and concert halls use sound-absorbing boards, panels, upholstered seats, curtains and carpets to control it. Clap in two different halls.</div>
      </div>
    </>
  );
}

/* ---------------- 6 · check ---------------- */
const QUIZ = [
  {
    q: "What do the laws of reflection say about the angle of incidence and the angle of reflection?",
    o: ["The angle of incidence is double the angle of reflection", "They are equal", "They always add up to 90°"],
    a: 1,
    why: "The angle of incidence equals the angle of reflection.",
  },
  {
    q: "Sound travels at 340 m/s. What is the minimum distance to a reflecting surface for a clear echo?",
    o: ["34 m", "340 m", "17 m"],
    a: 2,
    why: "In 0.1 s sound travels 34 m there and back, so the surface must be 17 m away.",
  },
  {
    q: "You clap and hear an echo after 0.5 s. The speed of sound is 340 m/s. How far is the wall?",
    o: ["85 m", "170 m", "17 m"],
    a: 0,
    why: "d = v × t / 2 = 340 × 0.5 / 2 = 85 m.",
  },
  {
    q: "An echo must arrive at least 0.2 s after the sound is made. The speed of sound is 343 m/s. What is the minimum distance to the surface?",
    o: ["68.6 m", "34.3 m", "17.2 m"],
    a: 1,
    why: "d = v × t / 2 = 343 × 0.2 / 2 = 34.3 m.",
  },
  {
    q: "Which of these helps reduce reverberation in an auditorium?",
    o: ["Bare, polished walls", "A hard marble floor", "Curtains and sound-absorbing panels"],
    a: 2,
    why: "Soft, absorbing materials soak up reflected sound, so it dies away faster.",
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
      <div className="s107-lab">
        {QUIZ.map((item, qi) => (
          <div className="s107-q" key={qi}>
            <p>{qi + 1}. {item.q}</p>
            <div className="s107-opts">
              {item.o.map((t, oi) => (
                <button key={oi} disabled={!!right[qi]}
                  className={"s107-opt" + (right[qi] && oi === item.a ? " right" : "") + (wrong[`${qi}-${oi}`] ? " wrongpick" : "")}
                  onClick={() => answer(qi, oi)}>{t}</button>
              ))}
            </div>
            {right[qi] && <div className="s107-box">{item.why}</div>}
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- shell ---------------- */
export default function Section107({ onComplete }) {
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
      if (step !== last) audio.fx.ok();
    }
  }, [done, step, last, audio.fx]);

  const canGo = (i) => i <= step || done.slice(0, i).every(Boolean);
  const Slides = [ReflectSlide, EchoSlide, DistanceSlide, SurfaceSlide, ReverbSlide, CheckSlide];
  const Slide = Slides[step];

  return (
    <div className="s107-page">
      <div className="s107-head">
        <span className="s107-tag">10.7 Reflection of Sound</span>
      </div>
      <div className="s107-bars">
        {STEPS.map((n, i) => (
          <button key={n} aria-label={`Go to step ${i + 1}: ${n}`} aria-current={i === step ? "step" : undefined}
            disabled={!canGo(i)} className={i === step ? "on" : ""} onClick={() => setStep(i)} />
        ))}
      </div>
      <h2>{TITLES[step]}</h2>
      <Slide key={step} onDone={onDone} audio={audio} later={later} />

      <div className="s107-foot">
        <button className="s107-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <span>{step + 1} / {STEPS.length}</span>
        {step < last ? (
          <button className="s107-btn" disabled={!done[step]} onClick={() => setStep(step + 1)}>Next</button>
        ) : (
          <button className="s107-btn" disabled={!done[step]} onClick={() => onComplete && onComplete()}>Finish</button>
        )}
      </div>
    </div>
  );
}