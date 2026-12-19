import { useCallback, useEffect, useState } from "react";
import "./10.2 Sound.css";
import airImg from "../asset/air.png";
import deskImg from "../asset/heard.png";

/* ================= sound effects (Web Audio, no files needed) ================= */
let ctx;
function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone({ f = 440, f2, t = 0.3, g = 0.2, type = "sine", delay = 0, lp }) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const v = c.createGain();
  const s = c.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(f, s);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + t);
  v.gain.setValueAtTime(Math.max(g, 0.0002), s);
  v.gain.exponentialRampToValueAtTime(0.0001, s + t);
  if (lp) {
    const b = c.createBiquadFilter();
    b.type = "lowpass";
    b.frequency.value = lp;
    o.connect(b);
    b.connect(v);
  } else o.connect(v);
  v.connect(c.destination);
  o.start(s);
  o.stop(s + t + 0.05);
}
function noise({ t = 0.12, g = 0.3, lp = 1500, delay = 0 }) {
  const c = ac();
  if (!c) return;
  const n = Math.floor(c.sampleRate * t);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / n);
  const s = c.createBufferSource();
  s.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = lp;
  const v = c.createGain();
  v.gain.value = g;
  s.connect(f);
  f.connect(v);
  v.connect(c.destination);
  s.start(c.currentTime + delay);
}
const SFX = {
  beep: () => tone({ f: 1100, t: 0.07, g: 0.08 }),
  ding: () => { tone({ f: 660, t: 0.18, g: 0.15 }); tone({ f: 990, t: 0.3, g: 0.15, delay: 0.12 }); },
  buzz: () => tone({ f: 140, t: 0.25, g: 0.08, type: "square" }),
  knock: (loud) => {
    noise({ t: 0.14, g: loud ? 0.6 : 0.12, lp: loud ? 2200 : 500 });
    tone({ f: 160, f2: 60, t: 0.16, g: loud ? 0.5 : 0.1, lp: loud ? 900 : 300 });
  },
  clink: (wet) => {
    tone({ f: 2300, t: 0.7, g: wet ? 0.1 : 0.14, lp: wet ? 2000 : undefined });
    tone({ f: 3500, t: 0.4, g: wet ? 0.04 : 0.07, lp: wet ? 2000 : undefined });
    noise({ t: 0.04, g: 0.1, lp: 6000 });
    if (wet) noise({ t: 0.35, g: 0.05, lp: 700, delay: 0.05 });
  },
 bell: (level) => {
  const g = 0.28 * level * level * level;
  if (g < 0.004) return;
  tone({ f: 1900, t: 0.1, g, type: "triangle" });
  tone({ f: 2850, t: 0.08, g: g * 0.6, type: "triangle" });
},
  pump: () => noise({ t: 0.35, g: 0.18, lp: 800 }),
  whoosh: () => noise({ t: 0.6, g: 0.25, lp: 2500 }),
  radio: () => { tone({ f: 1200, t: 0.08, g: 0.1 }); tone({ f: 1600, t: 0.08, g: 0.1, delay: 0.12 }); tone({ f: 1200, t: 0.08, g: 0.1, delay: 0.24 }); },
  silence: () => {},
};

/* ================= small helpers ================= */
const Rip = ({ k, x, y, cls = "", n = 3 }) =>
  Array.from({ length: n }, (_, j) => (
    <circle key={`${k}-${j}`} className={`s102-rip ${cls}`} cx={x} cy={y} r="10" style={{ animationDelay: `${j * 0.22}s` }} />
  ));

const Meter = ({ label, pct }) => (
  <div className="s102-meter">
    <label>{label}</label>
    <div><span style={{ width: `${pct}%`, background: "#22c55e" }} /></div>
  </div>
);

const TITLES = [
  "How does sound reach you?",
  "Activity 10.3: Let us investigate",
  "Activity 10.4: Let us investigate",
  "What is a medium?",
  "10.2.1 Sound needs a medium to propagate",
  "Sound in outer space",
];

/* ================= slide 1: hook + prediction ================= */
function Hook({ play, finish, guess, setGuess }) {
  const [rang, setRang] = useState(0);
  const opts = [["Air", "💨"], ["Wood", "🪵"], ["Water", "💧"], ["Metal", "🔩"], ["Empty space", "🌌"]];
  const vacuum = guess.includes("Empty space");

  const toggle = (n) => {
    setRang(0);
    setGuess((g) => {
      if (n === "Empty space") return g.includes(n) ? [] : [n];   // empty space excludes the others
      const rest = g.filter((x) => x !== "Empty space");
      return rest.includes(n) ? rest.filter((x) => x !== n) : [...rest, n];
    });
  };

  const ring = () => {
    setRang((r) => r + 1);
    if (!vacuum) play("bell", 1);   // plays once; silent in empty space
  };

  useEffect(() => { if (rang && guess.length) finish(0); }, [rang, guess, finish]);

  return (
    <>
      <p>You have seen that sound is produced by vibrating objects. How does sound reach your ear from the source? Sound travels through air, but does it also travel through solids and liquids?</p>
      <div className="s102-lab">
        <div className="s102-bench">
          <div className="s102-scene">
            <svg className="s102-svg" viewBox="0 0 320 150" role="img" aria-label="A bell on the left and an ear on the right with an unknown space between them">
              <text x="26" y="96" fontSize="52">🔔</text>
              <text x="248" y="96" fontSize="52">👂</text>
              <rect x="120" y="50" width="86" height="50" rx="10"
                fill={vacuum ? "#0f172a" : "#f1f5f9"} stroke="#94a3b8" strokeDasharray="5 4" />
              <text x="163" y="85" fontSize="32" textAnchor="middle" fontWeight="700" fill="#475569">
                {vacuum ? "🌌" : "?"}
              </text>
              {rang > 0 && !vacuum && <Rip k={rang} x={62} y={72} />}
              <text className="s102-lbl" x="160" y="132" textAnchor="middle">
                {vacuum ? "Nothing between bell and ear" : "What carries the sound from bell to ear?"}
              </text>
            </svg>
          </div>
          <div className="s102-side">
            <button className="s102-btn s102-go" onClick={ring}>🔔 Ring the bell</button>
            <p className="s102-hint">
              {rang === 0
                ? "Ring it and listen."
                : vacuum
                ? "Silence! With empty space there is nothing to carry the sound."
                : "Hear it? Something carried it to you."}
            </p>
          </div>
        </div>
        <p><b>Predict:</b> tap everything you think can carry sound.</p>
        <div className="s102-row-c">
          {opts.map(([n, e]) => (
            <button key={n} className={`s102-chip ${guess.includes(n) ? "on" : ""}`} onClick={() => toggle(n)}>{e} {n}</button>
          ))}
        </div>
        {!(rang && guess.length) && <p className="s102-hint">Ring the bell and make your prediction to continue.</p>}
      </div>
    </>
  );
}
/* ================= slide 2: Activity 10.3 (desk knock) ================= */
function Desk({ play, finish }) {
  const [ear, setEar] = useState("air");   // "air" | "desk" | "none"
  const [k, setK] = useState(0);
  const [jolt, setJolt] = useState(false);
  const [heard, setHeard] = useState({ air: false, desk: false });
  const [triedNone, setTriedNone] = useState(false);

  const knock = () => {
    setK((n) => n + 1);
    setJolt(true);
    setTimeout(() => setJolt(false), 350);
    if (ear === "none") { setTriedNone(true); return; }   // no medium = no sound at all
    play("knock", ear === "desk");
    setHeard((h) => ({ ...h, [ear]: true }));
  };

  useEffect(() => { if (heard.air && heard.desk) finish(1); }, [heard, finish]);
  const loud = k === 0 || ear === "none" ? 0 : ear === "desk" ? 88 : 22;
  return (
    <>
      <p>Your friend stands on the other side of the desk and gently knocks on it. First listen with your ear in the air, then with your ear against the desk.</p>
      <div className="s102-lab">
        <div className="s102-row-c">
          <button className={`s102-chip ${ear === "air" ? "on" : ""}`} onClick={() => setEar("air")}>1 · Ear in the air</button>
          <button className={`s102-chip ${ear === "desk" ? "on" : ""}`} onClick={() => setEar("desk")}>2 · Ear on the desk</button>
        </div>
        <div className="s102-bench">
          <div className="s102-scene wide">
            <div className={`s102-photo ${jolt ? "jolt" : ""}`}>
              <img src={airImg} alt="Friend knocks the desk while you stand and listen"
                   className={`s102-pic ${ear === "air" ? "show" : ""}`} />
              <img src={deskImg} alt="Friend knocks the desk while you listen with your ear on it"
                   className={`s102-pic ${ear === "desk" ? "show" : ""}`} />

              {/* sound overlay, same 4:3 shape as the images */}
              <svg className="s102-over" viewBox="0 0 400 300" aria-hidden="true">
                {k > 0 && ear === "air" && <Rip k={`a${k}`} x={272} y={142} cls="faint" n={3} />}
                {k > 0 && ear === "desk" && [0, 1, 2].map((j) => (
                  <circle key={`t${k}-${j}`} className="s102-pulse"
                    style={{ "--d": "-145px", animationDelay: `${j * 0.15}s` }}
                    cx="276" cy="129" r="5" fill="#38bdf8" />
                ))}
              </svg>
            </div>
          </div>
          <div className="s102-side">
            <button className="s102-btn s102-go" onClick={knock}>✊ Friend knocks</button>
            <Meter label="Loudness at your ear" pct={loud} />
          </div>
        </div>
        <div className="s102-lights">
          <span className={`snd ${heard.air ? "on" : ""}`}>Heard through air</span>
          <span className={`snd ${heard.desk ? "on" : ""}`}>Heard through the desk</span>
        </div>
        {k > 0 && (
          <div className="s102-box heard" key={`${ear}${k}`}>
            {ear === "air" ? "Faint. The sound crossed the air to reach your ear." : "Louder! The wood of the desk (a solid) carried the sound to your ear."}
          </div>
        )}
        {!(heard.air && heard.desk) && <p className="s102-hint">Knock once with each ear position to continue.</p>}
        {heard.air && heard.desk && <div className="s102-key"><b>This shows:</b> sound can also travel through solids.</div>}
      </div>
    </>
  );
}

/* ================= slide 3: Activity 10.4 (spoons) ================= */
function Spoons({ play, finish }) {
  const [mode, setMode] = useState("air");
  const [k, setK] = useState(0);
  const [heard, setHeard] = useState({ air: false, water: false });
  const tap = () => {
    play("clink", mode === "water");
    setK((n) => n + 1);
    setHeard((h) => ({ ...h, [mode]: true }));
  };
  useEffect(() => { if (heard.air && heard.water) finish(2); }, [heard, finish]);
  const wet = mode === "water";
  return (
    <>
      <p>Take a tub of water and two metal spoons. Tap the spoons together, listening from the side of the tub. Then tap them again under the water.</p>
      <div className="s102-lab">
        <div className="s102-row-c">
          <button className={`s102-chip ${!wet ? "on" : ""}`} onClick={() => setMode("air")}>Spoons above the water</button>
          <button className={`s102-chip ${wet ? "on" : ""}`} onClick={() => setMode("water")}>Spoons under the water</button>
        </div>
        <div className="s102-bench">
          <div className="s102-scene wide">
            <svg className="s102-svg" viewBox="0 0 320 220" role="img" aria-label="Two spoons being tapped above or under water in a tub">
              <path d="M100 90 L112 200 L208 200 L220 90 Z" fill="#e0f2fe" stroke="#0369a1" strokeWidth="3" />
              <path d="M104 122 L112 200 L208 200 L216 122 Z" fill="#7dd3fc" opacity=".7" />
              <text className="s102-lbl" x="160" y="214" textAnchor="middle">Tub of water</text>
              <g style={{ transform: `translateY(${wet ? 82 : 0}px)`, transition: "transform .5s" }}>
                <g key={`l${k}`} className={k ? "s102-spL" : ""}>
                  <line x1="146" y1="-4" x2="146" y2="52" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
                  <ellipse cx="146" cy="62" rx="9" ry="12" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
                </g>
                <g key={`r${k}`} className={k ? "s102-spR" : ""}>
                  <line x1="174" y1="-4" x2="174" y2="52" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
                  <ellipse cx="174" cy="62" rx="9" ry="12" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
                </g>
              </g>
              {k > 0 && <Rip k={`s${mode}${k}`} x={160} y={wet ? 146 : 66} cls={wet ? "" : "faint"} />}
              <text x="256" y="156" fontSize="38">👂</text>
              <line x1="224" y1="150" x2="250" y2="150" stroke="#f59e0b" strokeWidth="3" strokeDasharray="4 3" />
              <text className="s102-lbl" x="270" y="176" textAnchor="middle">Ear at the side</text>
            </svg>
          </div>
          <div className="s102-side">
            <button className="s102-btn s102-go" onClick={tap}>🥄 Tap the spoons</button>
            <Meter label="Sound reaching your ear" pct={k === 0 ? 0 : wet ? 70 : 35} />
          </div>
        </div>
        <div className="s102-lights">
          <span className={`snd ${heard.air ? "on" : ""}`}>Heard in air</span>
          <span className={`snd ${heard.water ? "on" : ""}`}>Heard through water</span>
        </div>
        {k > 0 && wet && <div className="s102-box heard" key={`w${k}`}>You heard it! The sound travelled through water, a liquid, to the side of the tub and then to your ear.</div>}
        {k > 0 && !wet && <div className="s102-box heard" key={`a${k}`}>The clink reaches you through the air.</div>}
        {heard.air && heard.water ? (
          <div className="s102-ponder"><b>Ponder:</b> if sound could not travel through liquids, would you have heard the submerged spoons? No. So sound travels through liquids too.</div>
        ) : (
          <p className="s102-hint">Tap the spoons in the air and under the water to continue.</p>
        )}
      </div>
    </>
  );
}

/* ================= slide 4: medium sorter ================= */
const ITEMS = [
  { n: "Wooden desk", e: "🪑", a: "Solid", why: "Wood is a solid. It carried your friend's knock." },
  { n: "Water in the tub", e: "💧", a: "Liquid", why: "Water is a liquid. It carried the clink of the spoons." },
  { n: "Air in the room", e: "💨", a: "Gas", why: "Air is a gas. It carries most of the sounds you hear every day." },
  { n: "Steel spoon", e: "🥄", a: "Solid", why: "Metal is a solid, so sound can travel through it." },
  { n: "Milk", e: "🥛", a: "Liquid", why: "Milk is a liquid, so it can carry sound." },
  { n: "Space with no matter", e: "🌌", a: "No medium", why: "With no matter at all, there is nothing to carry sound. This is a vacuum." },
];
const CHOICES = ["Solid", "Liquid", "Gas", "No medium"];
function Sorter({ play, finish }) {
  const [idx, setIdx] = useState(0);
  const [ok, setOk] = useState(false);
  const [wrong, setWrong] = useState(null);
  const it = ITEMS[idx];
  const pick = (c) => {
  if (ok) return;
  if (c === it.a) { setOk(true); setWrong(null); } else { setWrong(c); }
};
  const next = () => {
    if (idx === ITEMS.length - 1) finish(3);
    else { setIdx(idx + 1); setOk(false); setWrong(null); }
  };
  const last = idx === ITEMS.length - 1 && ok;
  return (
    <>
      <div className="s102-def"><b>Medium:</b> the material through which sound propagates, from its source to the listener. It can be a solid, a liquid or a gas. A space with no medium (no matter) is a <b>vacuum</b>.</div>
      <div className="s102-lab">
        <div className="s102-dots">
          {ITEMS.map((_, j) => <span key={j} className={j < idx ? "done" : j === idx ? "now" : ""} />)}
        </div>
        <div className="s102-box" style={{ textAlign: "center", fontSize: 18 }}>
          <div style={{ fontSize: 44 }}>{it.e}</div>
          <b>{it.n}</b>
          <p>Can sound travel through it? What kind of medium is it?</p>
        </div>
        <div className="s102-row-c">
          {CHOICES.map((c) => (
            <button key={c} className={`s102-chip ${ok && c === it.a ? "on" : ""}`} onClick={() => pick(c)} disabled={ok && c !== it.a}>{c}</button>
          ))}
        </div>
        {wrong && <div className="s102-box bad">Not quite. Think about what the thing is made of, then try again.</div>}
        {ok && <div className="s102-box heard">{it.why}</div>}
        {ok && <button className="s102-btn s102-go" style={{ alignSelf: "center" }} onClick={next}>{last ? "Finish sorting" : "Next item"}</button>}
      </div>
    </>
  );
}

/* ================= slide 5: vacuum bell jar ================= */
function BellJar({ play, finish }) {
  const [on, setOn] = useState(false);
  const [level, setLevel] = useState(5); // 5 = full air, 0 = almost none
  const [pumps, setPumps] = useState(0);
  const [flags, setFlags] = useState({ heard: false, silent: false, back: false });

  useEffect(() => {
    if (!on) return;
    setFlags((f) => {
      const n = { ...f };
      if (level >= 3 && !f.silent) n.heard = true;
      if (level === 0) n.silent = true;
      if (f.silent && level >= 3) n.back = true;
      return n.heard === f.heard && n.silent === f.silent && n.back === f.back ? f : n;
    });
  }, [on, level]);
  useEffect(() => { if (flags.back) finish(4); }, [flags, finish]);
  useEffect(() => {
    if (!on || level <= 1) return undefined;
    const id = setInterval(() => play("bell", level / 5), 150);
    return () => clearInterval(id);
  }, [on, level, play]);

  const pump = () => { play("pump"); setPumps((p) => p + 1); setLevel((l) => Math.max(0, l - 1)); };
  const vent = () => { play("whoosh"); setLevel(5); };
  const loud = on ? Math.round(Math.pow(level / 5, 3) * 100) : 0;
  const parts = Array.from({ length: level * 6 }, (_, n) => n);
  return (
    <>
      <p>Fig 10.7: an electric bell sits inside a bell jar. A vacuum pump sucks the air out. Switch the bell on and watch, and listen, as the air disappears.</p>
      <div className="s102-lab">
        <div className="s102-bench">
          <div className="s102-scene wide">
            <svg className="s102-svg" viewBox="0 0 330 250" role="img" aria-label="An electric bell inside a bell jar connected to a vacuum pump">
              {[0, 1, 2].map((j) => (
                <path key={j} className="s102-arc" d={`M${50 - j * 12} ${105 - j * 10} Q${40 - j * 12} 140 ${50 - j * 12} ${175 + j * 10}`} style={{ opacity: on ? (level / 5) * (1 - j * 0.2) : 0 }} />
              ))}
              <path d="M80 206 V100 Q80 40 160 40 Q240 40 240 100 V206" fill="rgba(186,230,253,.3)" stroke="#0369a1" strokeWidth="3" />
              <rect x="60" y="206" width="200" height="12" rx="3" fill="#94a3b8" />
              <line x1="160" y1="44" x2="160" y2="70" stroke="#64748b" strokeWidth="3" />
              <path className={`s102-bellbody ${on ? "vib" : ""}`} d="M140 102 Q140 72 160 72 Q180 72 180 102 Z" />
              <circle cx="160" cy="108" r="4" fill="#475569" />
              {parts.map((n) => (
                <circle key={n} className={`s102-pt ${on ? "vib" : ""}`} cx={92 + ((n * 53) % 136)} cy={118 + ((n * 37) % 78)} r="3" style={{ animationDelay: `${(n % 7) * 0.03}s` }} />
              ))}
              <path d="M160 218 V236 H36" fill="none" stroke="#475569" strokeWidth="2" />
              <text className="s102-lbl" x="36" y="248">To power supply</text>
              <path d="M240 196 H276" stroke="#64748b" strokeWidth="5" fill="none" />
              <rect x="276" y="178" width="40" height="58" rx="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
              <g key={pumps} className={`s102-handle ${pumps ? "pumped" : ""}`}>
                <rect x="291" y="150" width="10" height="30" rx="3" fill="#475569" />
                <rect x="282" y="144" width="28" height="8" rx="4" fill="#0f172a" />
              </g>
              <text className="s102-lbl" x="296" y="248" textAnchor="middle">Pump</text>
              <text className="s102-lbl" x="160" y="30" textAnchor="middle">Bell jar</text>
            </svg>
          </div>
          <div className="s102-side">
            <button className={`s102-chip ${on ? "on" : ""}`} onClick={() => setOn((v) => !v)}>🔔 Bell: {on ? "ON" : "OFF"}</button>
            <button className="s102-btn s102-go" onClick={pump} disabled={level === 0}>⚙️ Pump out air</button>
            <button className="s102-chip" onClick={vent} disabled={level === 5}>💨 Let air in</button>
            <Meter label="Air inside the jar" pct={level * 20} />
            <Meter label="Loudness you hear" pct={loud} />
          </div>
        </div>
        <ol className="s102-steps">
          <li className={flags.heard ? "ok" : ""}>Switch the bell on and hear it ring.</li>
          <li className={flags.silent ? "ok" : ""}>Pump out the air until you hear almost nothing.</li>
          <li className={flags.back ? "ok" : ""}>Let the air back in and hear it return.</li>
        </ol>
        <div className="s102-box" key={`${on}${level}`}>
          {!on && "Switch the bell on to begin."}
          {on && level === 5 && "Loud and clear. Air carries the sound from the bell to the jar wall."}
          {on && level > 0 && level < 5 && "Fainter. With less air, less sound gets through."}
          {on && level === 0 && "The bell is still shaking, but you hear almost nothing. With no air to carry the vibrations, sound cannot propagate in a vacuum."}
        </div>
        {flags.back && <div className="s102-key"><b>This shows:</b> sound cannot propagate through a vacuum. It needs a medium: a solid, a liquid or a gas.</div>}
      </div>
    </>
  );
}

/* ================= slide 6: outer space ================= */
function Space({ play, finish, guess }) {
  const [mode, setMode] = useState("shout");
  const [k, setK] = useState(0);
  const [tried, setTried] = useState({ shout: false, radio: false });
  const send = () => {
    play(mode === "radio" ? "radio" : "silence");
    setK((n) => n + 1);
    setTried((t) => ({ ...t, [mode]: true }));
  };
  useEffect(() => { if (tried.shout && tried.radio) finish(5); }, [tried, finish]);
  const stars = Array.from({ length: 22 }, (_, n) => ({ x: (n * 71) % 320, y: (n * 43) % 150, d: (n % 5) * 0.4 }));
  return (
    <>
      <p>In outer space there is a near vacuum. Two astronauts float apart. Try to get a message across.</p>
      <div className="s102-lab">
        <div className="s102-row-c">
          <button className={`s102-chip ${mode === "shout" ? "on" : ""}`} onClick={() => setMode("shout")}>📢 Shout</button>
          <button className={`s102-chip ${mode === "radio" ? "on" : ""}`} onClick={() => setMode("radio")}>📻 Use suit device</button>
        </div>
        <div className="s102-bench" style={{ background: "#0f172a", borderColor: "#38bdf8" }}>
          <div className="s102-scene wide">
            <svg className="s102-svg" viewBox="0 0 320 160" role="img" aria-label="Two astronauts floating in space">
              {stars.map((s, n) => <circle key={n} className="s102-twinkle" cx={s.x} cy={s.y} r="1.4" style={{ animationDelay: `${s.d}s` }} />)}
              <text x="14" y="100" fontSize="52">🧑‍🚀</text>
              <text x="254" y="100" fontSize="52">🧑‍🚀</text>
              {k > 0 && mode === "shout" && (
                <>
                  <text key={`s${k}`} className="s102-pop" x="30" y="40" fontSize="22" fill="#fff">📢 Hello!</text>
                  <text x="160" y="84" textAnchor="middle" fontSize="12" fontWeight="700" fill="#94a3b8">no air, no sound</text>
                </>
              )}
              {k > 0 && mode === "radio" && (
                <>
                  {[0, 1, 2].map((j) => (
                    <circle key={`${k}-${j}`} className="s102-travel" style={{ "--d": "170px", animationDelay: `${j * 0.18}s` }} cx="76" cy="80" r="5" fill="#38bdf8" />
                  ))}
                  <text x="236" y="40" textAnchor="end" fontSize="16" fontWeight="700" fill="#4ade80">Message received!</text>
                </>
              )}
            </svg>
          </div>
          <div className="s102-side">
            <button className="s102-btn s102-go" onClick={send}>{mode === "radio" ? "Send message" : "Shout"}</button>
          </div>
        </div>
        <div className="s102-lights">
          <span className={`no ${tried.shout ? "on" : ""}`}>Shout: not heard</span>
          <span className={`snd ${tried.radio ? "on" : ""}`}>Suit device: heard</span>
        </div>
        {k > 0 && mode === "shout" && <div className="s102-box bad" key={`b${k}`}>The shout never reaches the other astronaut. There is no medium in space to carry it.</div>}
        {k > 0 && mode === "radio" && <div className="s102-box heard" key={`g${k}`}>Special devices fitted into spacesuits let astronauts communicate.</div>}
        {tried.shout && tried.radio ? (
          <div className="s102-ponder">
            <b>Ponder:</b> you predicted that {guess.includes("Empty space") ? "sound could cross empty space. The bell jar and this scene show it cannot." : "sound needs matter to travel. The bell jar and this scene back that up."}
          </div>
        ) : (
          <p className="s102-hint">Try both ways to continue.</p>
        )}
      </div>
    </>
  );
}

/* ================= main ================= */
export default function Sound102() {
  const [i, setI] = useState(0);
  const [done, setDone] = useState({});
  const [guess, setGuess] = useState([]);
  const play = useCallback((name, ...a) => { if (name !== "beep") SFX[name](...a); }, []);
  const finish = useCallback((k) => setDone((d) => (d[k] ? d : { ...d, [k]: true })), []);
  const unlocked = (n) => { for (let k = 0; k < n; k++) if (!done[k]) return false; return true; };
  const last = TITLES.length - 1;

  const body = [
    <Hook key="0" play={play} finish={finish} guess={guess} setGuess={setGuess} />,
    <Desk key="1" play={play} finish={finish} />,
    <Spoons key="2" play={play} finish={finish} />,
    <Sorter key="3" play={play} finish={finish} />,
    <BellJar key="4" play={play} finish={finish} />,
    <Space key="5" play={play} finish={finish} guess={guess} />,
  ][i];

  return (
  <div className="s102-page">
    <header className="s102-hero">
      <h1>10.2 Propagation of Sound</h1>
      <p>{TITLES[i]}</p>
    </header>

    <div className="s102-bars">
      {TITLES.map((t, n) => (
        <button key={t} className={n === i ? "on" : ""} onClick={() => setI(n)} aria-label={`Go to slide ${n + 1}: ${t}`} />
      ))}
    </div>

    {body}

    <div className="s102-foot">
      <button className="s102-btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
      <span>{i + 1} / {TITLES.length}</span>
      <button className="s102-btn" disabled={i === last} onClick={() => setI(i + 1)}>Next</button>
    </div>
  </div>
);
}