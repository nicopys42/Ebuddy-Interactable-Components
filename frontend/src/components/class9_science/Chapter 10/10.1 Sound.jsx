import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import "./10.1 Sound.css";

/* =====================================================================
   SOUND ENGINE (Web Audio API: every sound is made in code, no files)
   ===================================================================== */
let ctx = null, master = null, nbuf = null, muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function noiseBuf(c) {
  if (!nbuf) {
    nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = nbuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return nbuf;
}
/* short enveloped tone */
function tone(c, f, o = {}) {
  const t = c.currentTime + (o.delay || 0);
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = o.type || "sine";
  osc.frequency.setValueAtTime(f, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || o.dur || 0.2));
  const a = o.attack || 0.005, d = o.dur || 0.3, v = o.vol || 0.2;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  let n = osc;
  if (o.filter) {
    const fl = c.createBiquadFilter();
    fl.type = o.filter[0]; fl.frequency.value = o.filter[1];
    if (o.filter[2]) fl.Q.value = o.filter[2];
    osc.connect(fl); n = fl;
  }
  n.connect(g); g.connect(master);
  osc.start(t); osc.stop(t + a + d + 0.05);
}
/* noise burst */
function burst(c, o = {}) {
  const t = c.currentTime + (o.delay || 0);
  const s = c.createBufferSource(); s.buffer = noiseBuf(c);
  const fl = c.createBiquadFilter();
  fl.type = o.type || "lowpass"; fl.frequency.value = o.f || 1000; fl.Q.value = o.q || 1;
  const g = c.createGain(), d = o.dur || 0.1;
  g.gain.setValueAtTime(o.vol || 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(master);
  s.start(t); s.stop(t + d + 0.05);
}
/* a ringing, decaying tone: the sound dies away like a real vibration */
function ring(c, f, o = {}) {
  const t = c.currentTime;
  const osc = c.createOscillator(), g = c.createGain(), d = c.createGain();
  osc.type = o.type || "sine";
  osc.frequency.setValueAtTime(o.from || f, t);
  if (o.from) osc.frequency.exponentialRampToValueAtTime(f, t + 0.06);
  g.gain.setValueAtTime(o.vol || 0.2, t);
  g.gain.setTargetAtTime(0.0001, t, o.tau || 0.5);
  d.gain.value = o.dir == null ? 1 : o.dir;
  let n = osc;
  if (o.filter) {
    const fl = c.createBiquadFilter();
    fl.type = o.filter[0]; fl.frequency.value = o.filter[1];
    osc.connect(fl); n = fl;
  }
  n.connect(g); g.connect(d); d.connect(master);
  osc.start(t); osc.stop(t + (o.tau || 0.5) * 7);
  return {
    dir: (v) => d.gain.setTargetAtTime(v, c.currentTime, 0.05),
    stop: () => { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, 0.02); },
  };
}
/* a held tone with a handle */
function hold(c, f, o = {}) {
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = o.type || "sine"; osc.frequency.value = f; g.gain.value = 0;
  osc.connect(g); g.connect(master); osc.start();
  g.gain.setTargetAtTime(o.vol == null ? 0.15 : o.vol, c.currentTime, 0.03);
  return {
    f: (x) => osc.frequency.setTargetAtTime(x, c.currentTime, 0.03),
    v: (x) => g.gain.setTargetAtTime(x, c.currentTime, 0.03),
    stop: () => { g.gain.setTargetAtTime(0, c.currentTime, 0.03); setTimeout(() => { try { osc.stop(); } catch (e) { /* ok */ } }, 300); },
  };
}
const VOW = { aa: [800, 1200], ee: [300, 2300], oo: [350, 800] };
/* human-like voice: buzzing source + two formant filters */
function voiceNode(c, f) {
  const osc = c.createOscillator(); osc.type = "sawtooth"; osc.frequency.value = f;
  const lfo = c.createOscillator(), lg = c.createGain();
  lfo.frequency.value = 5.5; lg.gain.value = f * 0.01; lfo.connect(lg); lg.connect(osc.frequency);
  const out = c.createGain(); out.gain.value = 0;
  const bands = [3, 2].map((gain, i) => {
    const b = c.createBiquadFilter(); b.type = "bandpass"; b.Q.value = 5; b.frequency.value = VOW.aa[i];
    const g = c.createGain(); g.gain.value = gain;
    osc.connect(b); b.connect(g); g.connect(out);
    return b;
  });
  out.connect(master); osc.start(); lfo.start();
  const T = () => c.currentTime;
  return {
    f: (x) => { osc.frequency.setTargetAtTime(x, T(), 0.03); lg.gain.value = x * 0.01; },
    vowel: (v) => bands.forEach((b, i) => b.frequency.setTargetAtTime(VOW[v][i], T(), 0.05)),
    on: (x) => out.gain.setTargetAtTime(x, T(), 0.04),
    stop: () => {
      out.gain.setTargetAtTime(0, T(), 0.03);
      setTimeout(() => { try { osc.stop(); lfo.stop(); } catch (e) { /* ok */ } }, 300);
    },
  };
}
function breathNode(c) {
  const s = c.createBufferSource(); s.buffer = noiseBuf(c); s.loop = true;
  const fl = c.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = 1400; fl.Q.value = 0.4;
  const g = c.createGain(); g.gain.value = 0;
  s.connect(fl); fl.connect(g); g.connect(master); s.start();
  return {
    on: (x) => g.gain.setTargetAtTime(x, c.currentTime, 0.1),
    stop: () => { g.gain.setTargetAtTime(0, c.currentTime, 0.05); setTimeout(() => { try { s.stop(); } catch (e) { /* ok */ } }, 300); },
  };
}

const SFX = {
  mute(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8; },
  stop() {
    if (!ctx) return;
    const old = master;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    setTimeout(() => { try { old.disconnect(); } catch (e) { /* ok */ } }, 400);
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    master.connect(ctx.destination);
  },
  blip(f = 660) { const c = ac(); if (c) tone(c, f, { dur: 0.07, vol: 0.1, type: "triangle" }); },
  good() { const c = ac(); if (!c) return; tone(c, 660, { dur: 0.15, vol: 0.12 }); tone(c, 880, { dur: 0.3, vol: 0.12, delay: 0.12 }); },
  bad() { const c = ac(); if (c) tone(c, 150, { dur: 0.3, vol: 0.15, type: "sawtooth", filter: ["lowpass", 600] }); },
  clap() {
    const c = ac(); if (!c) return;
    burst(c, { type: "highpass", f: 1200, dur: 0.07, vol: 0.5 });
    burst(c, { type: "bandpass", f: 1800, q: 0.6, dur: 0.12, vol: 0.4, delay: 0.015 });
  },
  bell() {
    const c = ac(); if (!c) return;
    [[520, 1], [1250, 0.5], [2200, 0.3], [3400, 0.15]].forEach(([f, v]) => ring(c, f, { vol: 0.18 * v, tau: 0.7 }));
    burst(c, { type: "highpass", f: 3000, dur: 0.05, vol: 0.2 });
  },
  string(f = 196) {
    const c = ac(); if (!c) return;
    ring(c, f, { vol: 0.25, tau: 0.5, type: "triangle", from: f * 1.02 });
    ring(c, f * 2, { vol: 0.1, tau: 0.3 });
    ring(c, f * 3, { vol: 0.05, tau: 0.2 });
  },
  flute(f = 587, d = 1) {
    const c = ac(); if (!c) return;
    tone(c, f, { type: "sine", attack: 0.12, dur: d, vol: 0.2 });
    tone(c, f * 2, { type: "sine", attack: 0.12, dur: d, vol: 0.04 });
    burst(c, { type: "bandpass", f: 2500, q: 0.8, dur: 0.3, vol: 0.06 });
  },
  drum() {
    const c = ac(); if (!c) return;
    tone(c, 170, { to: 60, glide: 0.15, dur: 0.4, vol: 0.5 });
    burst(c, { type: "lowpass", f: 900, dur: 0.06, vol: 0.4 });
  },
  xylo(f = 523) {
    const c = ac(); if (!c) return;
    ring(c, f, { vol: 0.3, tau: 0.22 });
    ring(c, f * 3.9, { vol: 0.08, tau: 0.06 });
  },
  note(f) {
    const c = ac(); if (!c) return;
    tone(c, f, { attack: 0.04, dur: 0.45, vol: 0.2 });
    tone(c, f * 2, { attack: 0.04, dur: 0.3, vol: 0.03 });
  },
  tick(kind) {
    const c = ac(); if (!c) return;
    if (kind === "grass") burst(c, { type: "bandpass", f: 3200, q: 2, dur: 0.04, vol: 0.14 });
    else tone(c, 4500, { type: "square", dur: 0.025, vol: 0.03, filter: ["bandpass", 4500, 4] });
  },
  say() { const v = SFX.voice(190); if (!v) return; v.on(0.3); setTimeout(() => v.stop(), 700); },
  voice(f) { const c = ac(); return c ? voiceNode(c, f) : null; },
  breath() { const c = ac(); return c ? breathNode(c) : null; },
  hold(f, vol) { const c = ac(); return c ? hold(c, f, { vol }) : null; },
  band(f, loud, tau) {
    const c = ac(); if (!c) return;
    const fl = loud > 0.5 ? ["lowpass", 1800] : ["highpass", 700];
    ring(c, f, { vol: 0.3 * loud + 0.02, tau, type: "triangle", from: f * 1.04, filter: fl });
    ring(c, f * 2, { vol: 0.1 * loud, tau: tau * 0.6 });
  },
  fork(f, dir, tau) {
    const c = ac(); if (!c) return null;
    ring(c, f * 6.3, { vol: 0.08, tau: 0.12 });
    return ring(c, f, { vol: 0.3, tau, dir });
  },
  thud() {
    const c = ac(); if (!c) return;
    burst(c, { type: "lowpass", f: 300, dur: 0.08, vol: 0.5 });
    tone(c, 120, { dur: 0.1, vol: 0.2 });
  },
  clang() {
    const c = ac(); if (!c) return;
    burst(c, { type: "highpass", f: 2500, dur: 0.12, vol: 0.35 });
    [1800, 2750, 4100].forEach((f) => ring(c, f, { vol: 0.12, tau: 0.12, type: "sawtooth" }));
  },
  splash() {
    const c = ac(); if (!c) return;
    burst(c, { type: "bandpass", f: 1400, q: 0.7, dur: 0.25, vol: 0.25 });
    burst(c, { type: "lowpass", f: 400, dur: 0.2, vol: 0.2 });
  },
};

/* =====================================================================
   SMALL SHARED PIECES
   ===================================================================== */
const REDUCE = typeof window !== "undefined" && window.matchMedia
  ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;

/* decaying vibration: env goes 1 -> 0, y is the to-and-fro position */
function useVib(slow) {
  const [s, setS] = useState({ env: 0, y: 0 });
  const cfg = useRef({ t0: 0, A: 1, tau: 1.4, vf: 8 });
  const raf = useRef(0);
  const slowRef = useRef(slow);
  slowRef.current = slow;
  const stop = () => { cancelAnimationFrame(raf.current); setS({ env: 0, y: 0 }); };
  const kick = (A, tau, vf) => {
    cancelAnimationFrame(raf.current);
    cfg.current = { t0: performance.now(), A, tau, vf };
    const loop = (now) => {
      const c = cfg.current, e = (now - c.t0) / 1000;
      const env = c.A * Math.exp(-e / c.tau);
      if (env < 0.04) { setS({ env: 0, y: 0 }); return; }
      const f = REDUCE || slowRef.current ? 1.2 : c.vf;
      setS({ env, y: env * Math.sin(2 * Math.PI * f * e) });
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return { env: s.env, y: s.y, kick, stop };
}

function Dots({ n, i }) {
  return <div className="s101-dots">{Array.from({ length: n }, (_, x) => <span key={x} className={x < i ? "done" : x === i ? "now" : ""} />)}</div>;
}
function Waves({ o = 0, x = 0, y = 0, flip = 1 }) {
  return (
    <g opacity={Math.min(1, o)} transform={`translate(${x} ${y}) scale(${flip} 1)`} fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round">
      {[12, 24, 36].map((r) => <path key={r} d={`M${0.707 * r} ${-0.707 * r} A${r} ${r} 0 0 1 ${0.707 * r} ${0.707 * r}`} />)}
    </g>
  );
}
function Meter({ label, val, color = "#0ea5e9" }) {
  return (
    <div className="s101-meter">
      <label>{label}</label>
      <div><span style={{ width: Math.max(0, Math.min(100, val)) + "%", background: color }} /></div>
    </div>
  );
}

/* =====================================================================
   SLIDE 1: SOUND IS ENERGY
   ===================================================================== */
const SOURCES = [
  { k: "clap", e: "👏", name: "Clap your hands", chain: ["Muscle energy (from food)", "Hands move and collide", "Hands and air vibrate", "Sound energy"], play: () => SFX.clap() },
  { k: "bell", e: "🔔", name: "Strike a bell", chain: ["Muscle energy (from food)", "Moving hammer hits the bell", "The bell vibrates", "Sound energy"], play: () => SFX.bell() },
  { k: "string", e: "🎸", name: "Pluck a string", chain: ["Muscle energy (from food)", "The string is pulled and let go", "The string vibrates", "Sound energy"], play: () => SFX.string(196) },
  { k: "flute", e: "🎶", name: "Blow a bansuri", chain: ["Muscle energy (from food)", "Moving air from your lungs", "Air inside the pipe vibrates", "Sound energy"], play: () => SFX.flute(587, 1) },
  { k: "voice", e: "🗣️", name: "Speak", chain: ["Energy from food", "Air pushed out of the lungs", "Vocal cords vibrate", "Sound energy"], play: () => SFX.say() },
];
const THINK = [
  { k: "space", q: "Two astronauts are repairing the arm of a space station together during a spacewalk. Can they talk to each other and hear the sounds of metal clanking, as they do on the Earth?",
    a: "Sound is made by vibrations, but the vibrations must reach your ear through something. On the Earth that something is air, and there is almost no air in space. You will find out more in the next section. That is why astronauts talk to each other through radios in their suits." },
  { k: "bat", q: "How do bats use sound to locate their prey in the dark?",
    a: "A bat makes very high-pitched squeaks and listens for the echoes that bounce back from objects and insects. The echoes tell it where its prey is. You will study this later in the chapter." },
];

function SlideEnergy({ mark }) {
  const [sel, setSel] = useState(null);
  const [lit, setLit] = useState(0);
  const [seen, setSeen] = useState({});
  const [open, setOpen] = useState({});
  const tm = useRef([]);
  useEffect(() => () => tm.current.forEach(clearTimeout), []);
  const go = (s) => {
    tm.current.forEach(clearTimeout); tm.current = [];
    setSel(s.k); setLit(0);
    s.chain.forEach((_, i) => tm.current.push(setTimeout(() => { setLit(i + 1); }, 300 + i * 650)));
    tm.current.push(setTimeout(s.play, 300 + 3 * 650));
    const n = { ...seen, [s.k]: true };
    setSeen(n);
    if (Object.keys(n).length >= 3) mark("energy");
  };
  const c = SOURCES.find((x) => x.k === sel);
  const n = Object.keys(seen).length;
  return (
    <>
      <p>Every day we hear human voices, birds chirping, waves, rustling leaves, honking vehicles and thunder. Sound is a form of energy. Pick a source and follow how energy changes form until it reaches your ears.</p>
      <div className="s101-key"><b>Key idea:</b> Energy can neither be created nor destroyed. It only changes from one form to another. Try at least three sources.</div>
      <div className="s101-pick">
        {SOURCES.map((s) => (
          <button key={s.k} type="button" className={"s101-th" + (sel === s.k ? " on" : "") + (seen[s.k] ? " seen" : "")} onClick={() => go(s)}>
            <span>{s.e}</span>{s.name}
          </button>
        ))}
      </div>
      <p className="s101-hint">Sources tried: {n} of {SOURCES.length}</p>
      {c ? (
        <div className="s101-chain" key={c.k}>
          {c.chain.map((t, i) => (
            <Fragment key={i}>
              <div className={"s101-link" + (lit > i ? " on" : "") + (i === 3 ? " snd" : "")}>{t}{i === 3 && lit > 3 ? " 🔊" : ""}</div>
              {i < 3 && <span className={"s101-arr" + (lit > i + 1 ? " on" : "")}>➜</span>}
            </Fragment>
          ))}
        </div>
      ) : <p className="s101-hint">Tap a source to start.</p>}
      <div className="s101-def"><b>Sound energy:</b> the energy carried by vibrating objects that we hear as sound. Which form of energy gets converted into it? In each case above, the energy of motion makes something vibrate.</div>
      {THINK.map((t) => (
        <div key={t.k} className="s101-think">
          <b>Think it over:</b> {t.q}
          <div className="s101-row-c" style={{ marginTop: 8 }}>
            <button type="button" className="s101-chip" onClick={() => setOpen({ ...open, [t.k]: !open[t.k] })}>{open[t.k] ? "Hide hint" : "Show hint"}</button>
          </div>
          {open[t.k] && <div style={{ marginTop: 8 }}>{t.a}</div>}
        </div>
      ))}
    </>
  );
}

/* =====================================================================
   SLIDE 2: ACTIVITY 10.1 (RUBBER BAND AND BOX)
   ===================================================================== */
const BSTEPS = [
  { t: "Take a cardboard box with one side open and a rubber band.", btn: "Pick up the box and the band" },
  { t: "Stretch the rubber band across the open side of the box.", btn: "Stretch the band across the box" },
  { t: "Hold the box steady with one hand and pluck the band with a finger. Do you hear any sound?" },
  { t: "Pluck the band again and watch it carefully. Is it vibrating?" },
  { t: "Wait until the band stops vibrating. Do you still hear the sound?" },
  { t: "Change the tension of the band: stretch it more or loosen it slightly, and pluck it each time. Does the sound change? What changes do you notice?" },
  { t: "Remove the band from the box. Stretch it between two fingers and pluck it near your ear. Is the sound as loud as before?" },
];

function BandScene({ step, free, y, env, slow, onPluck }) {
  const stretched = step >= 2;
  const x1 = free ? 70 : 62, x2 = free ? 250 : 258, yy = 104;
  const disp = 22 * y, ext = 22 * env;
  const path = (d) => `M${x1} ${yy} Q${(x1 + x2) / 2} ${yy + 2 * d} ${x2} ${yy}`;
  return (
    <svg viewBox="0 0 320 210" className="s101-svg" role="img" aria-label="Cardboard box with a rubber band">
      <rect width="320" height="210" fill="#f1f5f9" />
      <rect y="178" width="320" height="32" fill="#cbd5e1" />
      <g style={{ opacity: free ? 0.18 : 1, transition: "opacity .4s" }}>
        <rect x="56" y="40" width="208" height="130" rx="6" fill="#d6a76a" stroke="#92602b" strokeWidth="3" />
        <rect x="74" y="58" width="172" height="94" rx="3" fill="#5b3d22" />
      </g>
      {!stretched && (
        <>
          <ellipse cx="160" cy="194" rx="30" ry="7" fill="none" stroke="#f97316" strokeWidth="4" />
          <text x="160" y="176" textAnchor="middle" className="s101-lbl">rubber band</text>
        </>
      )}
      {stretched && (
        <g>
          {env > 0 && !slow && <path d={path(ext)} className="s101-ghost" />}
          {env > 0 && !slow && <path d={path(-ext)} className="s101-ghost" />}
          <path d={path(disp)} fill="none" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
          <circle cx={x1} cy={yy} r="5" fill="#9a3412" /><circle cx={x2} cy={yy} r="5" fill="#9a3412" />
          {onPluck && <path d={path(0)} fill="none" stroke="transparent" strokeWidth="30" style={{ cursor: "pointer" }} onClick={onPluck} />}
        </g>
      )}
      {free && (
        <>
          <ellipse cx="60" cy="104" rx="14" ry="18" fill="#f5c6a5" stroke="#c08457" strokeWidth="2" />
          <ellipse cx="260" cy="104" rx="14" ry="18" fill="#f5c6a5" stroke="#c08457" strokeWidth="2" />
          <text x="160" y="150" textAnchor="middle" className="s101-lbl">band between two fingers</text>
        </>
      )}
      <Waves o={env * (free ? 0.35 : 1)} x={free ? 284 : 272} y={104} />
    </svg>
  );
}

function SlideBand({ mark }) {
  const [step, setStep] = useState(0);
  const [slow, setSlow] = useState(false);
  const [tension, setTension] = useState(50);
  const [mode, setMode] = useState("box");
  const [pl, setPl] = useState(0);
  const [tens, setTens] = useState([]);
  const [modes, setModes] = useState({});
  const [stopSeen, setStopSeen] = useState(false);
  const v = useVib(slow);
  const free = step === 6 && mode === "free";
  const freq = 110 + tension * 2.6;
  const vib = v.env > 0;

  useEffect(() => { if (step === 4 && pl > 0 && v.env === 0) setStopSeen(true); }, [v.env, step, pl]);

  const pluck = () => {
    if (step < 2 || step > 6) return;
    v.kick(1, 1.4, 6 + tension * 0.1);
    SFX.band(freq, free ? 0.2 : 1, 1.4);
    setPl((n) => n + 1);
    if (step === 5) setTens((a) => [...a, tension]);
    if (step === 6) setModes((m) => ({ ...m, [mode]: true }));
  };
  const range = tens.length > 1 && Math.max(...tens) - Math.min(...tens) >= 25;
  const can = step === 2 || step === 3 ? pl > 0 : step === 4 ? stopSeen : step === 5 ? range : step === 6 ? !!(modes.box && modes.free) : false;
  const next = () => {
    setStep(step + 1); setPl(0); setStopSeen(false); v.stop();
    if (step === 6) { mark("band"); SFX.good(); } else SFX.blip();
  };
  const reset = () => { setStep(0); setPl(0); setTens([]); setModes({}); setMode("box"); setStopSeen(false); v.stop(); };
  const obs =
    step === 2 && pl > 0 ? "Yes. You hear a sound as soon as the band is plucked." :
    step === 3 && pl > 0 ? "Yes. The band moves quickly up and down and looks blurred. It is vibrating. Switch on slow motion to see the movement." :
    step === 4 && stopSeen ? "No. When the band stopped vibrating, the sound stopped too." :
    step === 5 && range ? "A tighter band gives a higher (sharper) sound. A looser band gives a lower sound." :
    step === 6 && modes.box && modes.free ? "No. The sound is much softer. The hollow box helps to make the sound louder." : null;
  const s = BSTEPS[step];

  return (
    <>
      <p>Activity 10.1: Let us explore. You do every step yourself. Click the band to pluck it, or use the button.</p>
      <Dots n={7} i={Math.min(step, 7)} />
      <div className="s101-bench">
        <div className="s101-scene"><BandScene step={step} free={free} y={v.y} env={v.env} slow={slow} onPluck={step >= 2 && step <= 6 ? pluck : null} /></div>
        <div className="s101-side">
          <div className="s101-lights">
            <span className={vib ? "on" : ""}>Band vibrating</span>
            <span className={vib ? "on snd" : ""}>Sound heard</span>
          </div>
          {step >= 5 && step < 7 && <Meter label="Pitch (low to high)" val={tension} color="#16a34a" />}
          {step === 6 && <Meter label="Loudness" val={vib ? v.env * (free ? 25 : 100) : 0} color="#16a34a" />}
        </div>
      </div>

      {step < 7 ? (
        <div className="s101-def">
          <b>Step {step + 1} of 7:</b> {s.t}
          {step >= 2 && (
            <div className="s101-row-c" style={{ marginTop: 8 }}>
              <button type="button" className="s101-chip on s101-go" onClick={pluck}>👆 Pluck the band</button>
              <button type="button" className={"s101-chip" + (slow ? " on" : "")} onClick={() => setSlow(!slow)}>🐢 Slow motion</button>
            </div>
          )}
          {step === 5 && (
  <div style={{ marginTop: 8 }}>
    <p className="s101-hint">Pick a tension and pluck. Then pick another and pluck again.</p>
    <div className="s101-row-c">
      {[["Loose", 15], ["Medium", 50], ["Tight", 85]].map(([n, t]) => (
        <button key={n} type="button" className={"s101-chip" + (tension === t ? " on" : "")} onClick={() => setTension(t)}>{n}</button>
      ))}
    </div>
  </div>
)}
          {step === 6 && (
            <div className="s101-row-c" style={{ marginTop: 8 }}>
              <button type="button" className={"s101-chip" + (mode === "box" ? " on" : "")} onClick={() => setMode("box")}>Band on the box</button>
              <button type="button" className={"s101-chip" + (mode === "free" ? " on" : "")} onClick={() => setMode("free")}>Band between fingers</button>
            </div>
          )}
          {obs && <div className="s101-box" style={{ marginTop: 8 }}><b>You noticed:</b> {obs}</div>}
          <div className="s101-row-c" style={{ marginTop: 8 }}>
            {step < 2
              ? <button type="button" className="s101-chip on s101-go" onClick={next}>{s.btn}</button>
              : <button type="button" className="s101-chip on" disabled={!can} onClick={next}>{step === 6 ? "Finish the activity ✔" : "Next step ➜"}</button>}
          </div>
        </div>
      ) : (
        <div className="s101-box">
          🎉 <b>Activity complete!</b> The band made sound only while it was stretched and vibrating. When the vibration stopped, the sound stopped. Changing the tension changed the sound.
          <div className="s101-def" style={{ marginTop: 8 }}><b>Vibration:</b> the periodic to-and-fro motion (oscillations) of an object. <b>Conclusion:</b> sound is produced by vibrations.</div>
          <div className="s101-row-c" style={{ marginTop: 8 }}><button type="button" className="s101-chip on" onClick={reset}>Do it again</button></div>
        </div>
      )}
      <div className="s101-real"><b>Try it for real:</b> stretch a rubber band over an open box or tin at home and pluck it. Then loosen or tighten the band and listen again.</div>
    </>
  );
}

/* =====================================================================
   SLIDE 3: VIBRATION LAB (SPRING AND MASS)
   ===================================================================== */
function VibScene({ ph, f, on }) {
  const fast = f > 4;
  const A = 55, rest = 190, mw = 46;
  const x = on ? (fast ? rest : rest + A * Math.sin(ph)) : rest;
  const sx = 28, ex = x - mw / 2, n = 10;
  let d = `M${sx} 80`;
  for (let i = 0; i < n; i++) d += ` L${sx + ((i + 0.5) / n) * (ex - sx)} ${i % 2 ? 66 : 94}`;
  d += ` L${ex} 80`;
  return (
    <svg viewBox="0 0 320 170" className="s101-svg" role="img" aria-label="Mass on a spring moving to and fro">
      <rect width="320" height="170" fill="#f8fafc" />
      <rect y="132" width="320" height="38" fill="#e2e8f0" />
      <rect x="14" y="38" width="14" height="94" fill="#94a3b8" />
      {[50, 66, 82, 98, 114].map((y) => <line key={y} x1="14" y1={y} x2="6" y2={y + 8} stroke="#94a3b8" strokeWidth="2" />)}
      {[[rest - A, "A"], [rest, "rest"], [rest + A, "B"]].map(([xx, t]) => (
        <g key={t}>
          <line x1={xx} y1="44" x2={xx} y2="124" stroke="#94a3b8" strokeDasharray="4 4" />
          <text x={xx} y="38" textAnchor="middle" className="s101-lbl">{t}</text>
        </g>
      ))}
      <path d={d} fill="none" stroke="#475569" strokeWidth="3" strokeLinejoin="round" />
      {on && fast && (
        <>
          <rect x={rest - A - mw / 2} y="58" width={2 * A + mw} height="44" rx="6" fill="#0ea5e9" opacity=".18" />
          <rect x={rest - A - mw / 2} y="58" width={mw} height="44" rx="6" fill="#0ea5e9" opacity=".3" />
          <rect x={rest + A - mw / 2} y="58" width={mw} height="44" rx="6" fill="#0ea5e9" opacity=".3" />
        </>
      )}
      <rect x={x - mw / 2} y="58" width={mw} height="44" rx="6" fill="#0ea5e9" stroke="#0369a1" strokeWidth="3" />
      <Waves o={on && f >= 20 ? 1 : 0} x={rest + A + 40} y={80} />
    </svg>
  );
}
const SPEEDS = [
  { f: 2, label: "Slow" },
  { f: 10, label: "Medium" },
  { f: 220, label: "Fast" },
  { f: 880, label: "Very fast" },
];

function SlideVib({ mark }) {
  const [f, setF] = useState(2);
  const [on, setOn] = useState(false);
  const [ph, setPh] = useState(0);
  const fr = useRef(f); fr.current = f;
  const h = useRef(null);
  const audible = f >= 20;

  useEffect(() => {
    if (!on) return undefined;
    let last = performance.now(), id;
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      setPh((p) => p + 2 * Math.PI * fr.current * dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [on]);
  useEffect(() => {
    if (!on) return undefined;
    const hd = SFX.hold(Math.max(f, 20), 0);
    h.current = hd;
    return () => { if (hd) hd.stop(); h.current = null; };
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const hd = h.current;
    if (hd) { hd.f(Math.max(f, 20)); hd.v(audible ? 0.3 : 0); }
    if (on && audible) mark("vib");
  }, [f, on, audible, mark]);

  const count = Math.floor(ph / (2 * Math.PI));
  const pick = (v) => { if (!on) setPh(0); setF(v); setOn(true); };
  return (
    <>
      <p>An object vibrates when it moves to and fro again and again. Set the spring vibrating, then choose how fast it moves.</p>
      <div className="s101-def"><b>Vibration:</b> the periodic to-and-fro motion (oscillations) of an object. <b>One oscillation:</b> one complete to-and-fro, for example from A to B and back to A.</div>
      <div className="s101-bench"><div className="s101-scene wide"><VibScene ph={ph} f={f} on={on} /></div></div>
      <div className="s101-row-c">
        {SPEEDS.map((p) => (
          <button key={p.f} type="button" className={"s101-chip" + (on && f === p.f ? " on" : "")} onClick={() => pick(p.f)}>
            {p.label} ({p.f} per second)
          </button>
        ))}
      </div>
      <div className="s101-row-c">
        <button type="button" className={"s101-chip" + (on ? " on" : " s101-go")} onClick={() => { if (!on) setPh(0); setOn(!on); }}>{on ? "⏹ Stop" : "▶ Start"}</button>
      </div>
      <div className="s101-lights">
        <span className={on ? "on" : ""}>Oscillations counted: {on ? count : 0}</span>
        <span className={on && audible ? "on snd" : ""}>Sound heard</span>
      </div>
      {on && (!audible
        ? <div className="s101-box bad">You can see it move, but you hear nothing. It is too slow to make a sound you can hear.</div>
        : <div className="s101-box">It vibrates so fast that your eyes only see a blur, but your ears hear a steady musical tone. A fast vibration is heard as sound. Try "Very fast" for a higher tone.</div>)}
      {!on && <p className="s101-hint">Press a speed button to start. Try Slow first, then Fast.</p>}
      <div className="s101-meet"><b>Remember:</b> a stretched string, a membrane and the air in a pipe all make sound by vibrating, just like this spring and mass.</div>
    </>
  );
}

/* =====================================================================
   SLIDE 4: 10.1.1 TUNING FORK AND ACTIVITY 10.2
   ===================================================================== */
function Fork({ x = 160, yy = 116, rot = 0, sc = 1, y = 0, hl, onPart }) {
  const a = 7 * y;
  const tap = (p) => () => onPart && onPart(p);
  return (
    <g transform={`translate(${x} ${yy}) rotate(${rot}) scale(${sc})`}>
      <g transform={`translate(-22 0) rotate(${a})`}><rect x="-5" y="-100" width="10" height="100" rx="4" className={"s101-metal" + (hl === "prong" ? " hl" : "")} onClick={tap("prong")} /></g>
      <g transform={`translate(22 0) rotate(${-a})`}><rect x="-5" y="-100" width="10" height="100" rx="4" className={"s101-metal" + (hl === "prong" ? " hl" : "")} onClick={tap("prong")} /></g>
      <path d="M-22 0 Q-22 24 0 24 Q22 24 22 0" fill="none" stroke="#94a3b8" strokeWidth="10" />
      <rect x="-5" y="24" width="10" height="46" rx="3" className={"s101-metal" + (hl === "stem" ? " hl" : "")} onClick={tap("stem")} />
    </g>
  );
}

const FSTEPS = [
  { t: "Take a tuning fork and a soft rubber pad.", btn: "Take the fork and the pad" },
  { t: "Hold the tuning fork by its stem.", btn: "Hold it by the stem" },
  { t: "Strike one of the prongs gently against the rubber pad. Do you hear a sound? Take care not to strike it against a hard surface." },
  { t: "Now gently touch a water surface with one of the vibrating prongs. Do you see waves on the water?" },
  { t: "Repeat the strike a few times, each time bringing the prongs near your ear in different orientations. Do you hear the sound?" },
];
const PARTS = {
  prong: "Prongs (tines): the two sides of the 'U'. They vibrate when the fork is struck on a pad.",
  stem: "Stem: the handle at the bottom of the fork. You hold the fork by it.",
};

function SlideFork({ mark }) {
  const [step, setStep] = useState(0);
  const [slow, setSlow] = useState(false);
  const [orient, setOrient] = useState(0);
  const [dipped, setDipped] = useState(false);
  const [wet, setWet] = useState(false);
  const [warn, setWarn] = useState(false);
  const [msg, setMsg] = useState(null);
  const [pl, setPl] = useState(0);
  const [oris, setOris] = useState({});
  const [part, setPart] = useState(null);
  const v = useVib(slow);
  const ringRef = useRef(null);
  const tm = useRef(null);
  useEffect(() => () => { clearTimeout(tm.current); sw.current.forEach(clearTimeout); if (ringRef.current) ringRef.current.stop(); }, []);

  const gain = (deg) => 0.12 + 0.88 * Math.abs(Math.cos((2 * deg * Math.PI) / 180));
  const doStrike = () => {
    if (ringRef.current) ringRef.current.stop();
    SFX.thud();
    ringRef.current = SFX.fork(512, gain(orient), 6);
    v.kick(1, 6, 7);
    setPl((n) => n + 1); setWarn(false); setMsg(null);
    if (step === 4) setOris((o) => ({ ...o, [Math.round(orient / 45)]: true }));
  };
  const doHard = () => { SFX.clang(); setWarn(true); };
  const swing = (target, after) => {
  sw.current.forEach(clearTimeout);
  setHit({ target, id: Date.now() }); setSwinging(true);
  sw.current = [setTimeout(after, 450), setTimeout(() => setSwinging(false), 1000)];
};
const strike = () => (step === 2 ? swing("pad", doStrike) : doStrike());
const strikeHard = () => swing("table", doHard);
  const touch = () => {
    setDipped(true);
    clearTimeout(tm.current);
    tm.current = setTimeout(() => setDipped(false), 1700);
    if (v.env > 0.05) { SFX.splash(); setWet(true); setMsg(null); }
    else setMsg("Nothing happens: the prong is not vibrating. Strike it on the rubber pad first, then touch the water.");
  };
  const turn = (val) => { setOrient(val); if (ringRef.current) ringRef.current.dir(gain(val)); };
  const can = step === 2 ? pl > 0 : step === 3 ? wet : step === 4 ? Object.keys(oris).length >= 3 : false;
  const next = () => {
    setStep(step + 1); setPl(0); setWarn(false); setMsg(null);
    if (step === 4) { mark("fork"); SFX.good(); } else SFX.blip();
  };
  const reset = () => { setStep(0); setPl(0); setWet(false); setOris({}); setWarn(false); setMsg(null); setOrient(0); setHit(null); setSwinging(false); v.stop(); if (ringRef.current) ringRef.current.stop(); };
  const obs =
    step === 2 && pl > 0 ? "Yes. A clear, steady sound is heard. The pad is soft, so it does not hurt the fork." :
    step === 3 && wet ? "Waves form on the surface of the water. This shows that the prongs are really vibrating." :
    step === 4 && can ? "Yes. You hear the sound in every position, but it is louder in some orientations than in others." : null;
  const s = FSTEPS[step];
  const g = gain(orient);
  const [hit, setHit] = useState(null);
  const [swinging, setSwinging] = useState(false);
  const sw = useRef([]);

  return (
    <>
      <div className="s101-def"><b>10.1.1 Tuning fork:</b> an instrument often used for experiments with sound. A tuning fork is a U-shaped metal bar with a stem. It is usually made of steel or aluminium. The sides of the 'U' are called <b>prongs</b> or <b>tines</b>. They are struck on a pad to make them vibrate. Tap a part of the fork below to read about it.</div>
      <Dots n={5} i={Math.min(step, 5)} />
      <div className="s101-bench">
        <div className="s101-scene">
          <svg viewBox="0 0 320 220" className="s101-svg" role="img" aria-label="Tuning fork experiment">
            <rect width="320" height="220" fill="#f1f5f9" />
            {step <= 2 && (
  <>
    <rect y="190" width="320" height="30" fill="#cbd5e1" />
    <rect x="232" y="176" width="72" height="16" rx="8" fill="#475569" />
    <text x="268" y="170" textAnchor="middle" className="s101-lbl">rubber pad</text>
    <rect x="16" y="176" width="72" height="16" rx="3" fill="#a16207" />
    <text x="52" y="170" textAnchor="middle" className="s101-lbl">hard table</text>
    {hit && <ellipse key={"r" + hit.id} cx={hit.target === "pad" ? 268 : 52} cy="176" rx="10" ry="4" className="s101-hitring" style={{ stroke: hit.target === "pad" ? "#16a34a" : "#ef4444" }} />}
    <g key={hit ? hit.id : "idle"} className={hit ? "s101-strike" : ""} style={hit ? { "--dx": hit.target === "pad" ? "86px" : "-86px" } : undefined}>
      <Fork x={160} yy={112} y={v.y} hl={part} onPart={setPart} />
    </g>
    <Waves o={swinging ? 0 : v.env} x={196} y={50} />
    <Waves o={swinging ? 0 : v.env} x={124} y={50} flip={-1} />
  </>
)}
            {step === 3 && (
              <>
                <path d="M70 160 Q70 208 160 208 Q250 208 250 160 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="3" />
                <ellipse cx="160" cy="160" rx="90" ry="8" fill="#7dd3fc" stroke="#0284c7" strokeWidth="2" />
                <g style={{ transform: `translateY(${dipped ? 14 : 0}px)`, transition: "transform .3s" }}>
                  <Fork x={160} yy={74} rot={180} sc={0.8} y={v.y} />
                </g>
                {dipped && v.env > 0.05 && [142.4, 177.6].map((cx) => [0, 0.35, 0.7].map((dl) => (
                  <ellipse key={cx + "-" + dl} cx={cx} cy="160" rx="14" ry="4" className="s101-rip" style={{ animationDelay: dl + "s", "--o": Math.min(1, v.env * 1.2) }} />
                )))}
                <text x="160" y="30" textAnchor="middle" className="s101-lbl">water surface</text>
              </>
            )}
            {step === 4 && (
              <>
                <Fork x={100} yy={118} rot={orient} sc={0.9} y={v.y} />
                <text x="240" y="130" fontSize="64" textAnchor="middle">👂</text>
                <Waves o={v.env * g} x={160} y={108} />
              </>
            )}
          </svg>
        </div>
        <p className="s101-hint">Turn the fork to a position, then strike it. It is loudest at 0°, 90° and 180° and quietest near 45° and 135°. Try at least three positions ({Object.keys(oris).length} so far).</p>
<div className="s101-row-c">
  {[0, 45, 90, 135, 180].map((d) => (
    <button key={d} type="button" className={"s101-chip" + (orient === d ? " on" : "")} onClick={() => turn(d)}>{d}°</button>
  ))}
</div>
      </div>
      {step <= 2 && (
        <div className="s101-row-c">
          <button type="button" className={"s101-chip" + (part === "prong" ? " on" : "")} onClick={() => setPart(part === "prong" ? null : "prong")}>Prongs (tines)</button>
          <button type="button" className={"s101-chip" + (part === "stem" ? " on" : "")} onClick={() => setPart(part === "stem" ? null : "stem")}>Stem</button>
        </div>
      )}
      {part && step <= 2 && <div className="s101-box">{PARTS[part]}</div>}

      {step < 5 ? (
        <div className="s101-def">
          <b>Activity 10.2, step {step + 1} of 5:</b> {s.t}
          {step === 2 && (
            <div className="s101-row-c" style={{ marginTop: 8 }}>
              <button type="button" className="s101-chip on s101-go" onClick={strike}>Strike on the rubber pad</button>
              <button type="button" className="s101-chip" onClick={strikeHard}>Strike on the hard table</button>
            </div>
          )}
          {step === 3 && (
            <div className="s101-row-c" style={{ marginTop: 8 }}>
              <button type="button" className="s101-chip on" onClick={strike}>Strike on the rubber pad</button>
              <button type="button" className="s101-chip on s101-go" onClick={touch}>Touch the water with a prong</button>
            </div>
          )}
          {step === 4 && (
            <>
              <div className="s101-slider">
                <label>Orientation of the fork: <b>{orient}°</b></label>
                <input type="range" min="0" max="180" value={orient} onChange={(e) => turn(+e.target.value)} />
                <small>Strike the fork, then turn the slider while it rings. It is loudest at 0°, 90° and 180°, and quietest near 45° and 135°. Try at least three different positions ({Object.keys(oris).length} so far).</small>
              </div>
              <div className="s101-row-c" style={{ marginTop: 8 }}><button type="button" className="s101-chip on s101-go" onClick={strike}>Strike on the rubber pad</button></div>
            </>
          )}
          {step >= 2 && (
            <div className="s101-row-c" style={{ marginTop: 8 }}>
              <button type="button" className={"s101-chip" + (slow ? " on" : "")} onClick={() => setSlow(!slow)}>🐢 Slow motion</button>
            </div>
          )}
          {warn && <div className="s101-box bad" style={{ marginTop: 8 }}><b>Do not do this!</b> Striking a tuning fork on a hard surface gives a harsh clang and can damage the fork. Use the rubber pad.</div>}
          {msg && <div className="s101-box bad" style={{ marginTop: 8 }}>{msg}</div>}
          {obs && <div className="s101-box" style={{ marginTop: 8 }}><b>You noticed:</b> {obs}</div>}
          <div className="s101-row-c" style={{ marginTop: 8 }}>
            {step < 2
              ? <button type="button" className="s101-chip on s101-go" onClick={next}>{s.btn}</button>
              : <button type="button" className="s101-chip on" disabled={!can} onClick={next}>{step === 4 ? "Finish the activity ✔" : "Next step ➜"}</button>}
          </div>
        </div>
      ) : (
        <div className="s101-box">
          🎉 <b>Activity complete!</b> You heard the sound near your ear, and the vibrating prong made waves on the water. These observations suggest that <b>sound is produced by vibrating objects</b>.
          <div className="s101-row-c" style={{ marginTop: 8 }}><button type="button" className="s101-chip on" onClick={reset}>Do it again</button></div>
        </div>
      )}
      <div className="s101-real"><b>Try it for real:</b> if your lab has a tuning fork, strike one prong on a rubber pad and touch it to a water surface. Never strike it on a hard surface.</div>
    </>
  );
}

/* =====================================================================
   SLIDE 5: SOURCES OF SOUND (INSTRUMENTS)
   ===================================================================== */
const INST = [
  { k: "guitar", name: "Guitar", e: "🎸", act: "Pluck", ms: 2000, play: () => SFX.string(196),
    parts: [["Strings", "The stretched strings vibrate when plucked."], ["Wooden body", "The body vibrates along with the strings."], ["Air inside the body", "The air in the hollow body vibrates too, which helps the sound to be heard."]] },
  { k: "bansuri", name: "Bansuri", e: "🎶", act: "Blow", ms: 1400, play: () => SFX.flute(587, 1.2),
    parts: [["Air column inside the pipe", "Blowing makes the air inside the hollow pipe vibrate."]] },
  { k: "drum", name: "Drum", e: "🥁", act: "Strike", ms: 800, play: () => SFX.drum(),
    parts: [["Stretched skin (membrane)", "The skin vibrates when it is struck."], ["Air inside the drum", "The air inside the drum vibrates too."]] },
  { k: "bell", name: "Bell", e: "🔔", act: "Strike", ms: 2200, play: () => SFX.bell(),
    parts: [["Metal body", "The metal of the bell itself vibrates when it is struck."]] },
  { k: "xylo", name: "Xylophone", e: "🎵", act: "Strike", ms: 800, play: () => { SFX.xylo(392); setTimeout(() => SFX.xylo(523), 120); setTimeout(() => SFX.xylo(659), 240); },
    parts: [["Bars", "Each bar vibrates when struck."], ["Air in the tubes below (in many xylophones)", "Air in the tubes under the bars vibrates too."]] },
];

function Art({ k, vib, hl }) {
  const c = (i) => (vib ? " vib" : "") + (hl === i ? " hl" : "");
  return (
    <svg viewBox="0 0 320 170" className="s101-svg" role="img" aria-label={k}>
      <rect width="320" height="170" fill="#f8fafc" />
      {k === "guitar" && (
        <>
          <rect x="12" y="76" width="160" height="16" rx="3" fill="#8b5a2b" />
          <ellipse cx="232" cy="84" rx="76" ry="58" className={"s101-wood" + c(1)} />
          <circle cx="232" cy="84" r="22" className={"s101-air" + c(2)} />
          {[78, 82, 86, 90].map((y, i) => <line key={y} x1="14" y1={y} x2="252" y2={y} className={"s101-str" + c(0)} style={{ animationDelay: i * 0.01 + "s" }} />)}
        </>
      )}
      {k === "bansuri" && (
        <>
          <rect x="20" y="64" width="280" height="38" rx="19" fill="#d9a441" stroke="#92602b" strokeWidth="3" />
          {[190, 215, 240, 265].map((x) => <circle key={x} cx={x} cy="74" r="4" fill="#5b3d22" />)}
          {[50, 80, 110, 140, 170, 200, 230, 260].map((x, i) => <circle key={x} cx={x} cy="90" r="5" className={"s101-pt" + c(0)} style={{ animationDelay: (i % 2 ? 0.09 : 0) + "s" }} />)}
        </>
      )}
      {k === "drum" && (
        <>
          <line x1="30" y1="30" x2="140" y2="62" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <line x1="290" y1="30" x2="180" y2="62" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <rect x="100" y="76" width="120" height="62" rx="8" fill="#b45309" stroke="#78350f" strokeWidth="3" />
          <rect x="110" y="88" width="100" height="40" rx="4" className={"s101-air" + c(1)} />
          <ellipse cx="160" cy="76" rx="60" ry="12" className={"s101-skin" + c(0)} />
        </>
      )}
      {k === "bell" && (
        <>
          <circle cx="160" cy="36" r="6" fill="#78350f" />
          <g className={"s101-bell" + c(0)}>
            <path d="M112 128 Q112 62 160 46 Q208 62 208 128 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
            <rect x="104" y="124" width="112" height="10" rx="5" fill="#f59e0b" stroke="#b45309" strokeWidth="3" />
            <circle cx="160" cy="146" r="8" fill="#92400e" />
          </g>
        </>
      )}
      {k === "xylo" && (
        <>
          <line x1="50" y1="140" x2="270" y2="140" stroke="#78350f" strokeWidth="4" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Fragment key={i}>
              <rect x={64 + i * 40} y={124 - (96 - i * 14)} width="30" height={96 - i * 14} rx="4" className={"s101-bar" + c(0)} style={{ animationDelay: i * 0.012 + "s" }} />
              <rect x={72 + i * 40} y="146" width="14" height={18 - i * 2} rx="3" className={"s101-air" + c(1)} />
            </Fragment>
          ))}
        </>
      )}
    </svg>
  );
}

function SlideInst({ mark }) {
  const [sel, setSel] = useState("guitar");
  const [vib, setVib] = useState(false);
  const [hl, setHl] = useState(null);
  const [nb, setNb] = useState({});
  const [show, setShow] = useState(false);
  const tm = useRef(null);
  useEffect(() => () => clearTimeout(tm.current), []);
  const I = INST.find((x) => x.k === sel);
  const play = () => { I.play(); setVib(true); clearTimeout(tm.current); tm.current = setTimeout(() => setVib(false), I.ms); };
  const add = () => { const n = { ...nb, [I.k]: true }; setNb(n); SFX.blip(780); if (Object.keys(n).length >= 3) mark("inst"); };
  return (
    <>
      <p>Pulling a stretched string, striking a hollow object or blowing through a pipe all make things vibrate. Pick an instrument, play it, and find its vibrating parts.</p>
      <div className="s101-def"><b>Source of sound:</b> the object that produces sound. In most musical instruments more than one vibrating part is involved in producing sound, such as strings, membranes and air columns.</div>
      <div className="s101-pick">
        {INST.map((x) => (
          <button key={x.k} type="button" className={"s101-th" + (sel === x.k ? " on" : "") + (nb[x.k] ? " seen" : "")} onClick={() => { setSel(x.k); setHl(null); setVib(false); }}>
            <span>{x.e}</span>{x.name}
          </button>
        ))}
      </div>
      <div className="s101-bench"><div className="s101-scene wide"><Art k={I.k} vib={vib} hl={hl} /></div></div>
      <div className="s101-row-c">
        <button type="button" className="s101-chip on s101-go" onClick={play}>{I.act} the {I.name.toLowerCase()}</button>
      </div>
      <div className="s101-def">
        <b>Vibrating parts of the {I.name.toLowerCase()}:</b> tap a part to highlight it.
        <div className="s101-row-c" style={{ marginTop: 8 }}>
          {I.parts.map(([n], i) => <button key={n} type="button" className={"s101-chip" + (hl === i ? " on" : "")} onClick={() => setHl(hl === i ? null : i)}>{n}</button>)}
        </div>
        {hl !== null && <div className="s101-box" style={{ marginTop: 8 }}>{I.parts[hl][1]}</div>}
      </div>
      <div className="s101-ponder">
        <b>Pause and ponder, question 2:</b> make a list of different musical instruments and identify their vibrating parts. Add instruments to your list ({Object.keys(nb).length} added, add at least 3).
        <div className="s101-row-c" style={{ marginTop: 8 }}>
          <button type="button" className="s101-chip on" disabled={!!nb[I.k]} onClick={add}>{nb[I.k] ? "Already on my list" : "➕ Add " + I.name + " to my list"}</button>
        </div>
        {Object.keys(nb).length > 0 && (
          <div className="s101-scroll" style={{ marginTop: 8 }}>
            <table className="s101-tbl">
              <thead><tr><th>Instrument</th><th>How it is played</th><th>Vibrating parts</th></tr></thead>
              <tbody>{INST.filter((x) => nb[x.k]).map((x) => <tr key={x.k}><td>{x.e} {x.name}</td><td>{x.act}</td><td>{x.parts.map((p) => p[0]).join(", ")}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
      <div className="s101-ponder">
        <b>Pause and ponder, question 1:</b> explore the various ways of producing sound.
        <div className="s101-row-c" style={{ marginTop: 8 }}>
          <button type="button" className="s101-chip" onClick={() => setShow(!show)}>{show ? "Hide answer" : "Show answer"}</button>
        </div>
        {show && <div style={{ marginTop: 8 }}>Sound can be produced by plucking a string, striking a hollow object or a metal, blowing through a pipe, clapping and speaking. In every case something vibrates.</div>}
      </div>
    </>
  );
}

/* =====================================================================
   SLIDE 6: VOCAL CORDS
   ===================================================================== */
const VT = {
  aa: { o: 14, bk: 250, c1: [172, 252], c2: [212, 250], tip: 238 },
  ee: { o: 2, bk: 236, c1: [170, 222], c2: [212, 214], tip: 224 },
  oo: { o: 8, bk: 232, c1: [158, 212], c2: [196, 226], tip: 232 },
};
const VPARTS = [
  ["nose", "Nasal cavity", "The air passage behind the nose. With the mouth, it helps turn the buzzing into speech or song."],
  ["mouth", "Mouth, tongue and lips", "They shape the sound made by the vocal cords into speech or song."],
  ["larynx", "Larynx (voice box)", "Sits at the top of the windpipe and holds the vocal cords."],
  ["cords", "Vocal cords", "Two tightly stretched muscular flaps inside the voice box. When they vibrate, sound is produced."],
  ["pipe", "Windpipe", "The tube that carries air from the lungs up to the larynx."],
];
const VOICES = [["Low voice", 10], ["Medium voice", 50], ["High voice", 90]];
const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;

function Glow({ d }) {
  return (
    <path d={d} fill="none" stroke="#16a34a" strokeWidth="4" strokeDasharray="6 4" strokeLinejoin="round">
      <animate attributeName="stroke-dashoffset" from="0" to="-20" dur="1s" repeatCount="indefinite" />
    </path>
  );
}
function Badge({ n, x, y, k, part, onPart }) {
  return (
    <g onClick={() => onPart(part === k ? null : k)} style={{ cursor: "pointer" }}>
      <circle cx={x} cy={y} r="10" fill={part === k ? "#16a34a" : "#fff"} stroke="#334155" strokeWidth="2" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill={part === k ? "#fff" : "#0f172a"}>{n}</text>
    </g>
  );
}

function VoiceFigure({ mode, vow, tight, part, onPart }) {
  const [g, setG] = useState(11);
  const live = useRef({ mode, tight, cur: 11, ph: 0 });
  live.current.mode = mode; live.current.tight = tight;
  useEffect(() => {
    let id, last = performance.now();
    const loop = (now) => {
      const r = live.current, dt = Math.min(0.05, (now - last) / 1000); last = now;
      const target = r.mode === "breath" ? 22 : r.mode === "voice" ? 4 : 11;
      r.cur += (target - r.cur) * Math.min(1, dt * 8);
      if (r.mode === "voice") {
        r.ph += 2 * Math.PI * (REDUCE ? 0.8 : 2 + r.tight * 0.04) * dt;
        setG(Math.max(0, r.cur + 4 * Math.sin(r.ph)));
        id = requestAnimationFrame(loop);
      } else if (Math.abs(target - r.cur) > 0.05) {
        setG(r.cur);
        id = requestAnimationFrame(loop);
      } else { r.cur = target; setG(target); }
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [mode]);

  const t = VT[vow], o = t.o, F = 228 + o;
  const lx = vow === "oo" ? 4 : 0;
  const gs = Math.min(10, g * 0.5);
  const voicing = mode === "voice";
  const NOSE = "M270 193 C240 172 190 166 140 176 L140 198 C190 188 236 196 262 196 Z";
  const CAV = `M258 222 C228 206 180 206 146 210 L146 ${256 + o} C180 ${264 + o} 222 ${F + 8} 250 ${F} L258 ${F - 2} Z`;
  const TONGUE = `M146 ${256 + o} L146 ${t.bk} C${t.c1[0]} ${t.c1[1]} ${t.c2[0]} ${t.c2[1]} 248 ${t.tip} L250 ${F} C222 ${F + 8} 180 ${264 + o} 146 ${256 + o} Z`;
  const left = `M100 68 Q${100 - g * 0.9} 132 ${100 - g * 1.8} 196 L44 206 Q16 130 100 68 Z`;
  const right = `M100 68 Q${100 + g * 0.9} 132 ${100 + g * 1.8} 196 L156 206 Q184 130 100 68 Z`;

  return (
    <div className="s101-bench">
      <div className="s101-scene">
        <svg viewBox="0 0 320 340" className="s101-svg" role="img" aria-label="Side view of the head and throat">
          <rect width="320" height="340" fill="#f8fafc" />
          <path d="M96 336 L96 238 C66 220 50 178 52 128 C54 62 100 20 160 20 C216 20 252 62 254 112 L256 134 C266 146 284 170 284 182 C284 191 272 194 260 194 L260 206 C266 212 266 218 260 223 C266 229 266 237 257 242 C255 256 250 268 240 274 C230 282 214 286 198 282 C190 292 188 310 188 336 Z" fill="#fde6d3" stroke="#c08457" strokeWidth="3" strokeLinejoin="round" />
          <path d="M52 128 C54 62 100 20 160 20 C216 20 246 52 253 100 C230 66 186 56 146 62 C108 68 80 92 72 142 Z" fill="#4b3426" />
          <ellipse cx="230" cy="98" rx="6" ry="5" fill="#fff" stroke="#475569" />
          <circle cx="232" cy="98" r="2.6" fill="#0f172a" />
          <path d="M218 86 Q230 79 242 86" fill="none" stroke="#4b3426" strokeWidth="3" strokeLinecap="round" />
          <path d={NOSE} fill="#fde2e4" stroke="#e8a0a0" strokeWidth="2" />
          <rect x="126" y="176" width="22" height="92" rx="8" fill="#fecaca" stroke="#e8a0a0" strokeWidth="2" />
          <path d={CAV} fill="#fecaca" stroke="#e8a0a0" strokeWidth="2" />
          <path d={TONGUE} fill="#f87171" stroke="#dc2626" strokeWidth="2" strokeLinejoin="round" />
          <rect x="248" y="222" width="6" height="7" rx="1" fill="#fff" stroke="#cbd5e1" />
          <rect x="246" y={F - 7} width="6" height="7" rx="1" fill="#fff" stroke="#cbd5e1" />
          <ellipse cx={261 + lx} cy="214" rx={7 - lx / 2} ry="7" fill="#e11d48" />
          <ellipse cx={259 + lx} cy={F + 6} rx={7 - lx / 2} ry="7" fill="#e11d48" />
          <rect x="130" y="292" width="16" height="48" fill="#bfdbfe" stroke="#60a5fa" strokeWidth="2" />
          {mode !== "rest" && [0, 0.5].map((d) => (
            <path key={d} d={`M138 ${312 - d * 20} l-6 9 h12z`} fill="#2563eb">
              <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin={d + "s"} repeatCount="indefinite" />
            </path>
          ))}
          <g className={voicing ? "s101-throb" : ""}>
            <rect x="116" y="254" width="44" height="42" rx="12" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
            <rect x="126" y="262" width="24" height="28" rx="6" fill="#e0f2fe" />
            <rect x="122" y="272" width={16 - gs} height="7" rx="3" fill="#ec4899" />
            <rect x={138 + gs} y="272" width={16 - gs} height="7" rx="3" fill="#ec4899" />
          </g>
          {part === "nose" && <Glow d={NOSE} />}
          {part === "mouth" && <Glow d={CAV} />}
          {part === "larynx" && <Glow d={rr(112, 250, 52, 50, 14)} />}
          {part === "cords" && <Glow d={rr(118, 266, 40, 20, 6)} />}
          {part === "pipe" && <Glow d={rr(126, 288, 24, 52, 4)} />}
          <Badge n="1" x={205} y={182} k="nose" part={part} onPart={onPart} />
          <Badge n="2" x={205} y={232} k="mouth" part={part} onPart={onPart} />
          <Badge n="3" x={178} y={266} k="larynx" part={part} onPart={onPart} />
          <Badge n="4" x={104} y={276} k="cords" part={part} onPart={onPart} />
          <Badge n="5" x={170} y={318} k="pipe" part={part} onPart={onPart} />
          <Waves o={voicing ? 1 : 0} x={272 + lx} y={226} />
        </svg>
      </div>
      <div className="s101-scene" style={{ maxWidth: 190 }}>
        <svg viewBox="0 0 200 252" className="s101-svg" role="img" aria-label="Vocal cords seen from above">
          <rect width="200" height="252" fill="#f8fafc" />
          <text x="100" y="16" textAnchor="middle" className="s101-lbl">Vocal cords, seen from above</text>
          <ellipse cx="100" cy="138" rx="62" ry="82" fill="#450a0a" />
          <path d={left} fill="#f9a8d4" stroke="#be185d" strokeWidth="2" strokeLinejoin="round" />
          <path d={right} fill="#f9a8d4" stroke="#be185d" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="100" cy="138" rx="74" ry="94" fill="none" stroke="#fda4af" strokeWidth="24" />
          <ellipse cx="100" cy="138" rx="86" ry="106" fill="none" stroke="#be123c" strokeWidth="2" />
          {part === "cords" && <Glow d={rr(30, 60, 140, 150, 40)} />}
          <text x="100" y="244" textAnchor="middle" className="s101-lbl">
            {voicing ? "closing and opening (slowed down)" : mode === "breath" ? "wide open (breathing)" : "relaxed"}
          </text>
        </svg>
      </div>
    </div>
  );
}

function SlideVoice({ mark }) {
  const [tight, setTight] = useState(50);
  const [vow, setVow] = useState("aa");
  const [mode, setMode] = useState("rest");
  const [asked, setAsked] = useState(false);
  const [ans, setAns] = useState(null);
  const [part, setPart] = useState(null);
  const vh = useRef(null), bh = useRef(null);
  const f = 100 + tight * 2;
  const stopAll = () => { if (vh.current) vh.current.stop(); vh.current = null; if (bh.current) bh.current.stop(); bh.current = null; };
  useEffect(() => () => stopAll(), []);
  useEffect(() => { if (vh.current) vh.current.f(f); }, [f]);
  useEffect(() => { if (vh.current) vh.current.vowel(vow); }, [vow]);
  const breathe = () => {
    if (mode === "breath") { stopAll(); setMode("rest"); return; }
    stopAll(); bh.current = SFX.breath(); if (bh.current) bh.current.on(0.05); setMode("breath");
  };
  const speak = () => {
    if (mode === "voice") { stopAll(); setMode("rest"); return; }
    stopAll();
    const v = SFX.voice(f);
    if (v) { v.vowel(vow); v.on(0.32); vh.current = v; }
    setMode("voice"); setAsked(true);
  };
  const answer = (a) => { setAns(a); if (a === "yes") { mark("voice"); SFX.good(); } else SFX.bad(); };
  const P = VPARTS.find((x) => x[0] === part);

  return (
    <>
      <p>Humans and many animals produce sound with the vocal cords. Press Breathe, then Make a sound, and watch what the cords do.</p>
      <div className="s101-def"><b>Vocal cords:</b> two tightly stretched muscular flaps inside the voice box (larynx). Sound is produced by their vibration. The tongue, lips, mouth and nasal cavity help to convert the sound into speech or song.</div>
      <VoiceFigure mode={mode} vow={vow} tight={tight} part={part} onPart={setPart} />
      <div className="s101-row-c">
        <button type="button" className={"s101-chip" + (mode === "breath" ? " on" : "")} onClick={breathe}>🌬 Breathe</button>
        <button type="button" className={"s101-chip" + (mode === "voice" ? " on" : " s101-go")} onClick={speak}>{mode === "voice" ? "⏹ Stop" : "🗣 Make a sound"}</button>
      </div>
      <p className="s101-hint">Mouth shape</p>
      <div className="s101-row-c">
        {[["aa", "aah"], ["ee", "eee"], ["oo", "ooo"]].map(([k, n]) => (
          <button key={k} type="button" className={"s101-chip" + (vow === k ? " on" : "")} onClick={() => setVow(k)}>{n}</button>
        ))}
      </div>
      <p className="s101-hint">Tighter cords vibrate faster and give a higher voice</p>
      <div className="s101-row-c">
        {VOICES.map(([n, t]) => (
          <button key={n} type="button" className={"s101-chip" + (tight === t ? " on" : "")} onClick={() => setTight(t)}>{n}</button>
        ))}
      </div>
      <div className="s101-def">
        <b>Parts:</b> tap a number on the picture, or a name below.
        <div className="s101-row-c" style={{ marginTop: 8 }}>
          {VPARTS.map(([k, n], i) => (
            <button key={k} type="button" className={"s101-chip" + (part === k ? " on" : "")} onClick={() => setPart(part === k ? null : k)}>{i + 1}. {n}</button>
          ))}
        </div>
        {P && <div className="s101-box" style={{ marginTop: 8 }}>{P[2]}</div>}
      </div>
      <div className="s101-ponder">
        <b>Feel it yourself:</b> gently touch your throat and hum or speak (or press "Make a sound"). Do you feel a buzzing under your fingers?
        <div className="s101-row-c" style={{ marginTop: 8 }}>
          {asked && ans !== "yes" ? (
            <>
              <button type="button" className="s101-chip" onClick={() => answer("yes")}>Yes</button>
              <button type="button" className="s101-chip" onClick={() => answer("no")}>Not sure</button>
            </>
          ) : !asked ? <span className="s101-hint">Press "Make a sound" first.</span> : null}
        </div>
        {ans === "yes" && <div className="s101-box" style={{ marginTop: 8 }}>Right: those are your vocal cords vibrating. When you only breathe, they stay open and you feel no buzzing.</div>}
        {ans === "no" && <div className="s101-box bad" style={{ marginTop: 8 }}>Press a little more firmly near the front of your neck and hum a low note. Try again.</div>}
      </div>
    </>
  );
}

/* =====================================================================
   SLIDE 7: THREADS OF CURIOSITY (ANIMALS + WHISTLING VILLAGE)
   ===================================================================== */
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
const tuneOf = (name) => {
  const s = (name || "").toLowerCase().replace(/[^a-z]/g, "");
  if (!s) return [];
  const out = [];
  for (let i = 0; i < Math.max(8, s.length); i++) out.push((s.charCodeAt(i % s.length) * 3 + i * 2) % 10);
  return out;
};

function Insect({ kind, v }) {
  const a = v * 0.3;
  return (
    <svg viewBox="0 0 320 170" className="s101-svg" role="img" aria-label={kind}>
      <rect width="320" height="170" fill="#ecfccb" />
      <rect y="140" width="320" height="30" fill="#84cc16" opacity=".5" />
      {[30, 70, 250, 290].map((x) => <path key={x} d={`M${x} 140 q-4 -26 4 -38 M${x} 140 q6 -20 2 -34`} stroke="#4d7c0f" strokeWidth="3" fill="none" strokeLinecap="round" />)}
      <ellipse cx="170" cy="96" rx="82" ry="26" fill="#65a30d" stroke="#365314" strokeWidth="3" />
      <circle cx="260" cy="90" r="18" fill="#65a30d" stroke="#365314" strokeWidth="3" />
      <circle cx="268" cy="84" r="4" fill="#fff" /><circle cx="269" cy="84" r="2" fill="#0f172a" />
      <path d="M270 76 Q292 52 308 56" stroke="#365314" strokeWidth="2" fill="none" />
      {[210, 170, 130].map((x) => <path key={x} d={`M${x} 118 L${x - 14} 142`} stroke="#365314" strokeWidth="4" strokeLinecap="round" />)}
      {kind === "cricket" ? (
        <>
          <g style={{ transformOrigin: "120px 78px", transform: `rotate(${-a}deg)` }}><ellipse cx="170" cy="76" rx="66" ry="14" fill="#a3e635" stroke="#365314" strokeWidth="2" /></g>
          <g style={{ transformOrigin: "120px 78px", transform: `rotate(${a}deg)` }}><ellipse cx="172" cy="82" rx="62" ry="12" fill="#bef264" stroke="#365314" strokeWidth="2" opacity=".9" /></g>
          <text x="165" y="48" textAnchor="middle" className="s101-lbl">two wings rub together</text>
        </>
      ) : (
        <>
          <ellipse cx="165" cy="80" rx="66" ry="12" fill="#bef264" stroke="#365314" strokeWidth="2" />
          <g style={{ transformOrigin: "120px 108px", transform: `rotate(${-a * 0.8}deg)` }}><path d="M120 108 L196 82" stroke="#365314" strokeWidth="6" strokeLinecap="round" /></g>
          <text x="165" y="48" textAnchor="middle" className="s101-lbl">hind leg rubs against the wing</text>
        </>
      )}
      <Waves o={v > 0 && v < 100 ? 0.8 : 0} x={296} y={96} />
    </svg>
  );
}

function SlideThreads({ mark }) {
  const [tab, setTab] = useState(0);
  const [kind, setKind] = useState("cricket");
  const [v, setV] = useState(0);
  const [rubs, setRubs] = useState(0);
  
  const [name, setName] = useState("");
  const [now, setNow] = useState(-1);
  const tm = useRef([]);
  useEffect(() => () => tm.current.forEach(clearTimeout), []);
  const scrape = () => { SFX.tick(kind === "cricket" ? "cricket" : "grass"); setRubs((n) => n + 1); setV((x) => (x > 50 ? 10 : 90)); mark("insect"); };
  const chirp = () => { tm.current.forEach(clearTimeout); tm.current = []; for (let i = 0; i < 8; i++) tm.current.push(setTimeout(scrape, i * 90)); };
  const tune = tuneOf(name);
  const play = () => {
    tm.current.forEach(clearTimeout); tm.current = [];
    tune.forEach((n, i) => tm.current.push(setTimeout(() => { SFX.note(SCALE[n]); setNow(i); }, i * 380)));
    tm.current.push(setTimeout(() => setNow(-1), tune.length * 380));
    mark("whistle");
  };
  return (
    <>
      <div className="s101-row-c">
        <button type="button" className={"s101-chip" + (tab === 0 ? " on" : "")} onClick={() => setTab(0)}>🦗 Animals that rub body parts</button>
        <button type="button" className={"s101-chip" + (tab === 1 ? " on" : "")} onClick={() => setTab(1)}>🎵 The whistling village</button>
      </div>
      {tab === 0 && (
        <>
          <p>Some animals produce sound by striking or rubbing certain body parts. Grasshoppers and crickets rub their wings or legs. Drag the slider back and forth, quickly and slowly.</p>
          <div className="s101-row-c">
            <button type="button" className={"s101-chip" + (kind === "cricket" ? " on" : "")} onClick={() => { setKind("cricket"); setV(0); }}>Cricket</button>
            <button type="button" className={"s101-chip" + (kind === "grass" ? " on" : "")} onClick={() => { setKind("grass"); setV(0); }}>Grasshopper</button>
          </div>
          <div className="s101-bench"><div className="s101-scene wide"><Insect kind={kind} v={v} /></div></div>
          <div className="s101-row-c">
  <button type="button" className="s101-chip on s101-go" onClick={scrape}>Scrape once</button>
  <button type="button" className="s101-chip on" onClick={chirp}>Fast chirp</button>
</div>
<p className="s101-hint">{rubs} scrapes. Each scrape makes the {kind === "cricket" ? "wings" : "leg and wing"} vibrate. Faster scraping gives a faster chirp.</p>
          <div className="s101-meet"><b>Remember:</b> crickets and grasshoppers have no vocal cords. The vibration of the rubbed parts is what produces the sound.</div>
        </>
      )}
      {tab === 1 && (
        <>
          <p>In Kongthong village in Meghalaya, also known as the Whistling Village, every person has a "tune name" that can be sung or whistled. This unique tradition is called <i>jingrwai lawbei</i>. It is given at birth, when a mother composes a lullaby-like tune for her child.</p>
          <div className="s101-def"><b>Make a tune from your name:</b> type a name and play its tune. This is only a game, because in Kongthong each tune is composed by a mother, not by a rule.</div>
          <div className="s101-row-c">
            <input className="s101-input" maxLength={14} placeholder="Type a name" value={name} onChange={(e) => { setName(e.target.value); setNow(-1); }} />
            <button type="button" className="s101-chip on s101-go" disabled={!tune.length} onClick={play}>▶ Play the tune</button>
          </div>
          {tune.length > 0 ? (
            <div className="s101-notes">
              {tune.map((n, i) => <span key={i} className={now === i ? "on" : ""} style={{ height: 24 + n * 9 }} />)}
            </div>
          ) : <p className="s101-hint">Type a name to see its tune.</p>}
          <p className="s101-hint">Try a friend's name and compare the two tunes. Each person's tune name is unique.</p>
        </>
      )}
    </>
  );
}


/* =====================================================================
   PAGE
   ===================================================================== */
const SLIDES = [
  { title: "Sound is energy", C: SlideEnergy },
  { title: "Activity 10.1: Let us explore", C: SlideBand },
  { title: "Vibration: to-and-fro motion", C: SlideVib },
  { title: "10.1.1 Tuning fork and Activity 10.2", C: SlideFork },
  { title: "Sources of sound: musical instruments", C: SlideInst },
  { title: "How humans produce sound", C: SlideVoice },
  { title: "Threads of curiosity", C: SlideThreads },
  
];

export default function Sounds101() {
  const [n, setN] = useState(0);
  const [snd, setSnd] = useState(true);
  const [done, setDone] = useState({});
  const mark = useCallback((k) => setDone((d) => (d[k] ? d : { ...d, [k]: true })), []);
  useEffect(() => { SFX.stop(); }, [n]);
  useEffect(() => () => SFX.stop(), []);
  const toggle = () => { SFX.mute(snd); setSnd(!snd); };
  const C = SLIDES[n].C;
return (
  <div className="s101-page">
    <header className="s101-hero">
      <div className="s101-herotxt">
        <h1>10.1 Sound</h1>
        <p>{SLIDES[n].title} </p>
      </div>
      <button type="button" className="s101-snd" aria-pressed={snd} onClick={toggle}>{snd ? "🔊 Sound on" : "🔇 Sound off"}</button>
    </header>

    <div className="s101-bars" role="tablist">
      {SLIDES.map((s, i) => (
        <button key={s.title} type="button" role="tab" aria-selected={i === n} aria-label={s.title}
          className={"s101-bar" + (i === n ? " on" : "")} onClick={() => setN(i)} />
      ))}
    </div>

    <div className="s101-lab" key={n}><C mark={mark} done={done} /></div>

    <div className="s101-foot">
      <button type="button" className="s101-btn" disabled={n === 0} onClick={() => setN(n - 1)}>Prev</button>
      <span>{n + 1} / {SLIDES.length}</span>
      <button type="button" className="s101-btn" disabled={n === SLIDES.length - 1} onClick={() => setN(n + 1)}>Next</button>
    </div>
  </div>
);
}