import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import "./10.6 Sound.css";

/* =====================================================================
   10.6 Characteristics of a Sound Wave
   Steps: wavelength · frequency & period · amplitude · intensity ·
          speed · pitch & hearing range · check
   Sound: Web Audio only (no files). Audio starts after a tap/click,
   so browsers allow it. The speaker button mutes the little effects
   (tick / right / wrong); lab tones always play when asked.
   ===================================================================== */

const STEPS = ["Wavelength", "Frequency", "Amplitude", "Intensity", "Speed", "Pitch", "Check"];

const TITLES = [
  "Wavelength: distance between crests",
  "Frequency and time period",
  "Amplitude sets the loudness",
  "Intensity falls with distance",
  "Speed of sound: v = λ × ν",
  "Pitch and the range of hearing",
  "Check yourself",
];

/* ---------------- audio ---------------- */
function useAudio(muted) {
  const ctxRef = useRef(null);
  const oscRef = useRef(null);
  const gainRef = useRef(null);
  const mutedRef = useRef(muted);
  const [playing, setPlaying] = useState(false);
  mutedRef.current = muted;

  const ctx = () => {
    if (!ctxRef.current) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctxRef.current = new AC();
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  };

  const beep = (freqs, dur = 0.12, type = "sine", vol = 0.08) => {
    if (mutedRef.current) return;
    const c = ctx();
    if (!c) return;
    const t0 = c.currentTime;
    freqs.forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      const s = t0 + i * dur;
      o.type = type;
      o.frequency.value = f;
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
      tick: () => beep([1200], 0.04, "square", 0.03),
      ok: () => beep([660, 880], 0.1),
      bad: () => beep([180], 0.2, "square", 0.04),
      win: () => beep([523, 659, 784, 1047], 0.1),
    }),
    [] // eslint-disable-line
  );

  const stop = useCallback(() => {
    const c = ctxRef.current;
    if (!oscRef.current || !c) return;
    const t = c.currentTime;
    gainRef.current.gain.cancelScheduledValues(t);
    gainRef.current.gain.setTargetAtTime(0, t, 0.02);
    oscRef.current.stop(t + 0.15);
    oscRef.current = null;
    gainRef.current = null;
    setPlaying(false);
  }, []);

  /* level is 0..1, capped so it never gets loud */
  const start = (freq, level) => {
    stop();
    const c = ctx();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(0.2 * level, c.currentTime + 0.04);
    o.connect(g).connect(c.destination);
    o.start();
    oscRef.current = o;
    gainRef.current = g;
    setPlaying(true);
  };

  const set = (freq, level) => {
    const c = ctxRef.current;
    if (!oscRef.current || !c) return;
    const t = c.currentTime;
    if (freq != null) oscRef.current.frequency.setTargetAtTime(freq, t, 0.02);
    if (level != null) gainRef.current.gain.setTargetAtTime(0.2 * level, t, 0.02);
  };

  useEffect(
    () => () => {
      stop();
      if (ctxRef.current) ctxRef.current.close();
    },
    [stop]
  );

  return { fx, start, set, stop, playing };
}

/* ---------------- shared drawing ---------------- */
const W = 320;
const UNIT = 40; // px per wavelength unit

function WaveSVG({ amp = 32, lam = 3, mark = "lam", contrast = 1 }) {
  const px = lam * UNIT;
  let d = "";
  for (let x = 0; x <= W; x += 2) {
    const y = 70 - amp * Math.sin((2 * Math.PI * x) / px);
    d += (x ? "L" : "M") + x + " " + y.toFixed(1);
  }
  const strip = [];
  for (let x = 0; x < W; x += 4) {
    const s = Math.sin((2 * Math.PI * (x + 2)) / px);
    strip.push(
      <line key={x} x1={x + 2} x2={x + 2} y1="138" y2="156" stroke="#6d28d9" strokeWidth="2.5"
        opacity={(0.5 + 0.45 * contrast * s).toFixed(2)} />
    );
  }
  const c1 = px / 4;
  const c2 = c1 + px;
  const ya = 70 - amp - 10;
  return (
    <svg className="s106-svg" viewBox={`0 0 ${W} 164`} role="img"
      aria-label="Sound wave drawn as a curve with a strip showing air density below it">
      <rect x="0" y="0" width={W} height="164" fill="#f8fafc" />
      <line x1="0" x2={W} y1="70" y2="70" stroke="#94a3b8" strokeDasharray="4 4" />
      <path d={d} fill="none" stroke="url(#s106g)" strokeWidth="4" strokeLinecap="round" />
      {mark === "lam" && (
        <g>
          <line x1={c1} x2={c1} y1={ya} y2={70 - amp} stroke="#64748b" strokeDasharray="2 3" />
          <line x1={c2} x2={c2} y1={ya} y2={70 - amp} stroke="#64748b" strokeDasharray="2 3" />
          <line x1={c1} x2={c2} y1={ya} y2={ya} stroke="#0f172a" strokeWidth="2" markerStart="url(#s106a)" markerEnd="url(#s106a)" />
          <text className="s106-lbl big" x={(c1 + c2) / 2} y={ya - 4} textAnchor="middle">wavelength λ</text>
          <circle cx={c1} cy={70 - amp} r="4" fill="#0f172a" />
          <circle cx={c2} cy={70 - amp} r="4" fill="#0f172a" />
        </g>
      )}
      {mark === "amp" && (
        <g>
          <line x1={c1} x2={c1} y1="70" y2={70 - amp} stroke="#0f172a" strokeWidth="2" markerStart="url(#s106a)" markerEnd="url(#s106a)" />
          <text className="s106-lbl big" x={c1 + 8} y={70 - amp / 2 + 5}>A</text>
        </g>
      )}
      <defs>
        <linearGradient id="s106g" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#06b6d4" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
        <marker id="s106a" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L6 3L0 6z" fill="#0f172a" />
        </marker>
      </defs>
      <text className="s106-lbl" x="4" y="134">air density: darker = compression, lighter = rarefaction</text>
      {strip}
    </svg>
  );
}

function Meter({ label, value, color }) {
  return (
    <div className="s106-meter">
      <label>{label}</label>
      <div><span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
    </div>
  );
}

/* ---------------- 1 · wavelength ---------------- */
function WavelengthSlide({ onDone }) {
  const [lam, setLam] = useState(3);
  const [seen, setSeen] = useState({ s: false, l: false });
  const upd = (v) => {
    setLam(v);
    setSeen((p) => ({ s: p.s || v <= 2, l: p.l || v >= 5 }));
  };
  useEffect(() => { if (seen.s && seen.l) onDone(); }, [seen, onDone]);
  return (
    <>
      <p><b>10.6.1 Wavelength.</b> A sound wave is a pattern of compressions and rarefactions. The distance between two successive crests (or two successive troughs) is the <b>wavelength</b>.</p>
      <div className="s106-lab">
        <div className="s106-bench">
          <div className="s106-scene wide"><WaveSVG lam={lam} amp={32} mark="lam" /></div>
        </div>
        <div className="s106-row-c">
          {[["Short", 1.5], ["Medium", 3], ["Long", 5.5]].map(([n, v]) => (
            <button key={n} className={"s106-chip" + (lam === v ? " on" : "")} onClick={() => upd(v)}>{n} wavelength</button>
          ))}
        </div>
        <div className="s106-readout">λ = {lam.toFixed(1)} units (crest to crest)</div>
        <div className="s106-def"><b>Wavelength (λ)</b> is measured in metres (m). Try one short and one long wavelength to continue.</div>
      </div>
    </>
  );
}

/* ---------------- 2 · frequency & time period ---------------- */
function FrequencySlide({ onDone, audio }) {
  const [f, setF] = useState(1);
  const [run, setRun] = useState(false);
  const [ph, setPh] = useState(0);
  const [tried, setTried] = useState([]);
  const acc = useRef(0);
  const fr = useRef(f);
  fr.current = f;

  useEffect(() => {
    if (!run) return;
    let last = performance.now();
    let id;
    const loop = (t) => {
      const dt = (t - last) / 1000;
      last = t;
      const prev = acc.current;
      acc.current += dt * fr.current;
      if (Math.floor(acc.current) !== Math.floor(prev)) audio.fx.tick();
      setPh(acc.current % 1);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [run, audio.fx]);

  const note = (v) => setTried((p) => (p.includes(v) ? p : [...p, v]));
  const pick = (v) => { setF(v); if (run) note(v); };
  const toggle = () => { if (!run) note(f); setRun(!run); };
  useEffect(() => { if (tried.length >= 2) onDone(); }, [tried, onDone]);

  const y = 70 - 45 * Math.sin(2 * Math.PI * ph);
  return (
    <>
      <p><b>Frequency and time period.</b> A particle of the medium moves back and forth as the wave passes. Each full back-and-forth is one <b>oscillation</b>.</p>
      <div className="s106-lab">
        <div className="s106-bench">
          <div className="s106-scene">
            <svg className="s106-svg" viewBox="0 0 320 140" role="img" aria-label="A particle moving up and down">
              <rect width="320" height="140" fill="#f8fafc" />
              <line x1="160" x2="160" y1="15" y2="125" stroke="#cbd5e1" strokeWidth="2" />
              <line x1="110" x2="210" y1="70" y2="70" stroke="#94a3b8" strokeDasharray="4 4" />
              <circle cx="160" cy={y} r="11" fill="#7c3aed" />
              <text className="s106-lbl" x="215" y="70">rest position</text>
            </svg>
          </div>
          <div className="s106-side">
            <div className="s106-readout">f = {f} Hz</div>
            <div className="s106-readout">T = 1 / f = {(1 / f).toFixed(2)} s</div>
           
          </div>
        </div>
        <div className="s106-row-c">
          <span className="s106-chiplabel">Frequency</span>
          {[1, 2, 4].map((v) => (
            <button key={v} className={"s106-chip" + (f === v ? " on" : "")} onClick={() => pick(v)}>{v} Hz</button>
          ))}
        </div>
        <div className="s106-row-c">
          <button className={"s106-btn" + (run ? " stop" : "")} onClick={toggle}>{run ? "Stop" : "Start"}</button>
        </div>
        <div className="s106-def"><b>Frequency (ν)</b> is the number of oscillations per second, in hertz (Hz). <b>Time period (T)</b> is the time for one oscillation, in seconds, so T = 1/ν. Run it at two different frequencies.</div>
      </div>
    </>
  );
}

/* ---------------- 3 · amplitude & loudness ---------------- */
function AmplitudeSlide({ onDone, audio }) {
  const [amp, setAmp] = useState(30);
  const [seen, setSeen] = useState({ lo: false, hi: false });
  const upd = (v) => {
    setAmp(v);
    setSeen((p) => ({ lo: p.lo || v <= 14, hi: p.hi || v >= 56 }));
    audio.set(null, v / 60);
  };
  useEffect(() => { if (seen.lo && seen.hi) onDone(); }, [seen, onDone]);
  const toggle = () => (audio.playing ? audio.stop() : audio.start(440, amp / 60));
  return (
    <>
      <p><b>10.6.2 Amplitude.</b> The amplitude is the largest change in air density from the average. A bigger amplitude carries more energy, and we hear a louder sound.</p>
      <div className="s106-lab">
        <div className="s106-bench">
          <div className="s106-scene wide"><WaveSVG amp={amp} lam={3} mark="amp" contrast={amp / 60} /></div>
        </div>
        <div className="s106-row-c">
          {[["Small", 10], ["Medium", 30], ["Large", 58]].map(([n, v]) => (
            <button key={n} className={"s106-chip" + (amp === v ? " on" : "")} onClick={() => upd(v)}>{n} amplitude</button>
          ))}
        </div>
        <Meter label="Loudness" value={(amp / 60) * 100} color="#16a34a" />
        <div className="s106-row-c">
          <button className={"s106-btn" + (audio.playing ? " stop" : "")} onClick={toggle}>
            {audio.playing ? "Stop tone" : "Play tone"}
          </button>
        </div>
        <div className="s106-note">Frequency stays the same. Only the amplitude changes, so the pitch does not. Try the smallest and the largest amplitude.</div>
      </div>
    </>
  );
}

/* ---------------- 4 · intensity & distance ---------------- */
function IntensitySlide({ onDone, audio }) {
  const [d, setD] = useState(2);
  const [seen, setSeen] = useState({ n: false, f: false });
  const upd = (v) => {
    setD(v);
    setSeen((p) => ({ n: p.n || v <= 1, f: p.f || v >= 4 }));
    audio.set(null, 1 / (v * v));
  };
  useEffect(() => { if (seen.n && seen.f) onDone(); }, [seen, onDone]);
  const toggle = () => (audio.playing ? audio.stop() : audio.start(300, 1 / (d * d)));
  const x = 20 + d * 70;
  const hh = d * 17.5;
  return (
    <>
      <p><b>Intensity.</b> As sound travels from its source, the same energy spreads over a larger area. So the intensity falls as you move away.</p>
      <div className="s106-lab">
        <div className="s106-bench">
          <div className="s106-scene wide">
            <svg className="s106-svg" viewBox="0 0 320 170" role="img" aria-label="Sound spreading out from a source">
              <rect width="320" height="170" fill="#f8fafc" />
              <polygon points="20,85 300,15 300,155" fill="#e0f2fe" />
              {[1, 2, 3, 4].map((k) => (
                <line key={k} x1={20 + k * 70} x2={20 + k * 70} y1={85 - k * 17.5} y2={85 + k * 17.5}
                  stroke="#94a3b8" strokeDasharray="3 4" />
              ))}
              <line x1={x} x2={x} y1={85 - hh} y2={85 + hh} stroke="#7c3aed" strokeWidth="5" strokeLinecap="round" />
              <circle cx="20" cy="85" r="9" fill="#0f172a" />
              <text className="s106-lbl" x="8" y="108">source</text>
              <text className="s106-lbl big" x={Math.min(x, 270)} y="168" textAnchor="middle">you are here</text>
            </svg>
          </div>
          <div className="s106-side">
            <div className="s106-readout">distance = {d}</div>
            <div className="s106-readout">area covered × {d * d}</div>
            <Meter label="Intensity" value={100 / (d * d)} color="#16a34a" />
          </div>
        </div>
        <div className="s106-row-c">
          <span className="s106-chiplabel">Distance</span>
          {[1, 2, 3, 4].map((v) => (
            <button key={v} className={"s106-chip" + (d === v ? " on" : "")} onClick={() => upd(v)}>{v}</button>
          ))}
        </div>
        <div className="s106-row-c">
          <button className={"s106-btn" + (audio.playing ? " stop" : "")} onClick={toggle}>
            {audio.playing ? "Stop tone" : "Play tone"}
          </button>
        </div>
        <div className="s106-def"><b>Intensity</b> is the sound energy passing per second through a unit area. Double the distance and the intensity drops to one quarter. Go from nearest to farthest.</div>
      </div>
    </>
  );
}

/* ---------------- 5 · speed of sound ---------------- */
const MEDIA = [
  { name: "Air (0 °C)", v: 331 },
  { name: "Air (22 °C)", v: 344 },
  { name: "Water", v: 1500 },
  { name: "Steel", v: 5000 },
];

function SpeedSlide({ onDone }) {
  const [m, setM] = useState(1);
  const [f, setF] = useState(500);
  const [seen, setSeen] = useState([1]);
  const pick = (i) => { setM(i); setSeen((p) => (p.includes(i) ? p : [...p, i])); };
  useEffect(() => { if (seen.length >= 3) onDone(); }, [seen, onDone]);
  const v = MEDIA[m].v;
  return (
    <>
      <p><b>10.6.3 Speed of sound.</b> Speed is how fast a point on the wave, such as a crest, travels. For one wave, <b>v = λ × ν</b>.</p>
      <div className="s106-lab">
        <div className="s106-row-c">
          {MEDIA.map((x, i) => (
            <button key={x.name} className={"s106-chip" + (m === i ? " on" : "")} onClick={() => pick(i)}>{x.name}</button>
          ))}
        </div>
        <div className="s106-row-c">
          <span className="s106-chiplabel">Frequency</span>
          {[100, 250, 500, 1000].map((v) => (
            <button key={v} className={"s106-chip" + (f === v ? " on" : "")} onClick={() => setF(v)}>{v} Hz</button>
          ))}
        </div>
        <div className="s106-readout">v = {v} m/s &nbsp;·&nbsp; λ = v / ν = {(v / f).toFixed(2)} m</div>
        <Meter label="Speed of sound in this medium" value={(v / 5000) * 100} color="#16a34a" />
        <div className="s106-tablewrap">
          <table className="s106-table">
            <thead><tr><th>Medium</th><th>v (m/s)</th><th>λ at {f} Hz (m)</th></tr></thead>
            <tbody>
              {MEDIA.map((x, i) => (
                <tr key={x.name} className={m === i ? "sel" : ""}>
                  <td>{x.name}</td><td>{x.v}</td><td>{(x.v / f).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="s106-note">Sound is fastest in solids, slower in liquids and slowest in gases. It also speeds up as air gets warmer. Water and steel values are approximate. Look at three media.</div>
      </div>
    </>
  );
}

/* ---------------- 6 · pitch & hearing range (Activity 10.8) ---------------- */
const toF = (p) => Math.round(5 * Math.pow(6000, p / 100));
const toP = (f) => (100 * Math.log(f / 5)) / Math.log(6000);

function PitchSlide({ onDone, audio }) {
  const [p, setP] = useState(toP(100));
  const [zones, setZones] = useState({ i: false, a: true, u: false });
  const f = toF(p);
  const zone = f < 20 ? "i" : f > 20000 ? "u" : "a";
  const level = f > 8000 ? 0.4 : 0.7;
  const move = (np) => {
    setP(np);
    const nf = toF(np);
    audio.set(nf, nf > 8000 ? 0.4 : 0.7);
    const z = nf < 20 ? "i" : nf > 20000 ? "u" : "a";
    setZones((s) => ({ ...s, [z]: true }));
  };
  useEffect(() => { if (zones.i && zones.u) onDone(); }, [zones, onDone]);
  const toggle = () => (audio.playing ? audio.stop() : audio.start(f, level));
  return (
    <>
      <p><b>10.6.4 Pitch.</b> Pitch is how high or low a sound seems. It follows frequency: higher frequency, higher pitch. Humans hear roughly 20 Hz to 20 000 Hz.</p>
      <div className="s106-lab">
        <div className="s106-row-c">
          <span className="s106-chiplabel">Jump to</span>
          {[10, 50, 100, 500, 1000, 5000, 15000, 25000].map((v) => (
            <button key={v} className={"s106-chip" + (Math.abs(f - v) < 1 ? " on" : "")} onClick={() => move(toP(v))}>
              {v >= 1000 ? v / 1000 + " kHz" : v + " Hz"}
            </button>
          ))}
        </div>
        <div className="s106-readout">{f.toLocaleString()} Hz</div>
        <Meter label="Pitch" value={p} color="#16a34a" />
        <div className="s106-lights">
          <span className={"no" + (zone === "i" ? " on" : "")}>Infrasound (below 20 Hz)</span>
          <span className={"snd" + (zone === "a" ? " on" : "")}>Audible</span>
          <span className={"no" + (zone === "u" ? " on" : "")}>Ultrasound (above 20 kHz)</span>
        </div>
        <div className="s106-row-c">
          <button className={"s106-btn" + (audio.playing ? " stop" : "")} onClick={toggle}>
            {audio.playing ? "Stop tone" : "Play tone"}
          </button>
        </div>
        <div className="s106-note">Keep your device volume low. Phone speakers may not play very low notes, and no one hears infrasound or ultrasound. Dogs, bats and elephants hear beyond our range. Try both the lowest and the highest note to continue.</div>
      </div>
    </>
  );
}

/* ---------------- 7 · check ---------------- */
const QUIZ = [
  {
    q: "Which property of a sound wave decides its pitch?",
    o: ["Frequency", "Amplitude", "Speed of sound"],
    a: 0,
    why: "Higher frequency gives a higher pitch.",
  },
  {
    q: "Which change makes a sound louder without changing its pitch?",
    o: ["Larger amplitude", "Higher frequency", "Longer wavelength"],
    a: 0,
    why: "Amplitude sets loudness. Pitch stays with the frequency.",
  },
  {
    q: "A sound wave has a frequency of 200 Hz. What is its time period?",
    o: ["0.005 s", "0.5 s", "200 s"],
    a: 0,
    why: "T = 1 / ν = 1 / 200 = 0.005 s.",
  },
  {
    q: "Sound travels at 344 m/s and has a frequency of 344 Hz. What is its wavelength?",
    o: ["0.5 m", "1 m", "344 m"],
    a: 1,
    why: "λ = v / ν = 344 / 344 = 1 m.",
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
      <p><b>Check yourself.</b> Answer all four to finish.</p>
      <div className="s106-lab">
        {QUIZ.map((item, qi) => (
          <div className="s106-q" key={qi}>
            <p>{qi + 1}. {item.q}</p>
            <div className="s106-opts">
              {item.o.map((t, oi) => (
                <button key={oi} disabled={!!right[qi]}
                  className={"s106-opt" + (right[qi] && oi === item.a ? " right" : "") + (wrong[`${qi}-${oi}`] ? " wrongpick" : "")}
                  onClick={() => answer(qi, oi)}>{t}</button>
              ))}
            </div>
            {right[qi] && <div className="s106-box">{item.why}</div>}
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- shell ---------------- */
export default function Section106({ onComplete }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(() => STEPS.map(() => false));
  const audio = useAudio(false);
  const announced = useRef({});

  const last = STEPS.length - 1;
  const markDone = useCallback((i) => setDone((d) => (d[i] ? d : d.map((v, k) => (k === i ? true : v)))), []);
  const onDone = useCallback(() => markDone(step), [markDone, step]);

  useEffect(() => { audio.stop(); }, [step]); // eslint-disable-line
  useEffect(() => {
    if (done[step] && !announced.current[step]) {
      announced.current[step] = true;
      if (step !== last) audio.fx.ok();
    }
  }, [done, step, last, audio.fx]);

  const canGo = (i) => i <= step || done.slice(0, i).every(Boolean);
  const slideProps = { onDone, audio };
  const Slides = [WavelengthSlide, FrequencySlide, AmplitudeSlide, IntensitySlide, SpeedSlide, PitchSlide, CheckSlide];
  const Slide = Slides[step];

  return (
    <div className="s106-page">
      <div className="s106-head">
        <span className="s106-tag">10.6 Characteristics of a Sound Wave</span>
      </div>
      <div className="s106-bars">
        {STEPS.map((n, i) => (
          <button key={n} aria-label={`Go to step ${i + 1}: ${n}`} aria-current={i === step ? "step" : undefined}
            disabled={!canGo(i)} className={i === step ? "on" : ""} onClick={() => setStep(i)} />
        ))}
      </div>
      <h2>{TITLES[step]}</h2>
      <Slide key={step} {...slideProps} />

      <div className="s106-foot">
        <button className="s106-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <span>{step + 1} / {STEPS.length}</span>
        {step < last ? (
          <button className="s106-btn" disabled={!done[step]} onClick={() => setStep(step + 1)}>Next</button>
        ) : (
          <button className="s106-btn" disabled={!done[step]} onClick={() => onComplete && onComplete()}>Finish</button>
        )}
      </div>
    </div>
  );
}