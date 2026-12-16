import { useState, useRef, useEffect } from "react";
import "./5.1 Mixture.css";

/* deterministic pseudo-random so particles don't jump on re-render */
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const inWater = (i, level, r = 3) => ({
  x: 36 + rnd(i) * 88,
  y: 160 - r - rnd(i + 99) * Math.max(level - 8, 4),
});
function WaterGlass() {
  return (
    <svg viewBox="0 0 40 48" aria-hidden="true">
      <path d="M6 4 H34 L30 44 H10 Z" fill="#ffffff" fillOpacity=".55" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M7.4 18 H32.6 L30 44 H10 Z" fill="#6ec3ee" />
    </svg>
  );
}
/* drag and drop: the container follows your finger, snaps above the beaker and tilts to pour */
function useDrag(onDrop) {
  const [g, setG] = useState(null);
  const cb = useRef(onDrop);
  cb.current = onDrop;
  const start = (e, item) => {
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY;
    let moved = false;
    const zoneAt = (ev) => document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-drop]");
     const place = (ev, z = zoneAt(ev)) => {
      if (!z) return { icon: item.icon, x: ev.clientX, y: ev.clientY, mode: "free" };
      const r = z.getBoundingClientRect();
      return item.id === "spoon"
        ? { icon: item.icon, x: r.left + r.width / 2, y: r.top + r.height * 0.68, mode: "stir" }
        : { icon: item.icon, x: r.left + r.width * 0.575 + 28, y: r.top + r.height * 0.05, mode: "pour" };
    };   
    const mv = (ev) => { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) moved = true; setG(place(ev)); };
    const up = (ev) => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      const tapped = !moved;
      const z = tapped ? document.querySelector("[data-drop]") : zoneAt(ev);
      cb.current(item, tapped ? "tap" : z?.dataset.drop ?? null);
      if (item.id === "spoon" || !z) { setG(null); return; }
      setG(place(ev, z));
      setTimeout(() => setG((p) => p && { ...p, mode: "back" }), 900);
      setTimeout(() => setG(null), 1500);
    }; 
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    setG(place(e));
  };
  const ghost = g && <div className={`t51-ghost ${g.mode}`} style={{ left: g.x, top: g.y }}>{g.icon}</div>;
  return [start, ghost];
}

function Tray({ items, start, counts = {} }) {
  return (
    <div className="t51-tray">
      {items.map((it) => (
        <div key={it.id} className={`t51-slot ${it.disabled ? "is-off" : ""}`} role="button"
          tabIndex={it.disabled ? -1 : 0} aria-disabled={!!it.disabled} aria-label={it.name}
          onPointerDown={(e) => { if (!it.disabled) start(e, it); }}>
          <span>{it.icon}</span><small>{it.name}</small>{counts[it.id] > 0 && <i>{counts[it.id]}</i>}
        </div>
      ))}
    </div>
  );
}
/* ---------- reusable beaker ---------- */
function Beaker({ level = 0, tint = "#bfe3f5", op = 0.75, dots = [], label, pour = null }) {
  return (
    <svg viewBox="0 0 160 180" className="t51-beaker" role="img" aria-label={label}>
      <rect x="30" y={160 - level} width="100" height={level} fill={tint} opacity={op}
        style={{ transition: "y .5s, height .5s, fill 1.6s, opacity 1.6s" }} />
      {dots.map((d, i) => (
        <circle key={i} className={`t51-dot ${d.slow ? "t51-settle" : ""}`} cx={d.x} cy={d.y} r={d.r}
          fill={d.c} stroke={d.s} strokeWidth={d.s ? 0.6 : 0} opacity={d.o ?? 1} />
      ))}
      {pour && <rect key={pour.key} className="t51-stream" x="86" y="0" width="12"
        height={Math.max(166 - level, 14)} rx="5" fill={pour.color} />}
      <path className="t51-glass" d="M30 20 V160 Q30 166 36 166 H124 Q130 166 130 160 V20" />
    </svg>
  );
}

/* ---------- Slide 1: build a solution ---------- */
const NEED = { water: 2, salt: 2 };

function SlideBuild() {
  const [water, setWater] = useState(0);
  const [salt, setSalt] = useState(0);
  const [stirred, setStirred] = useState(false);
  const [spoonOn, setSpoonOn] = useState(false);
  const [pour, setPour] = useState(null);
  const level = water * 40;
  const exact = water === NEED.water && salt === NEED.salt;
  const dissolved = stirred && exact;

  const [start, ghost] = useDrag((item, tgt) => {
    if (tgt !== "beaker" && tgt !== "tap") return;
    if (item.id === "spoon") {
      if (exact && !spoonOn && !stirred) {
        setPour(null);
        setSpoonOn(true);
        setTimeout(() => { setSpoonOn(false); setStirred(true); }, 1300);
      }
      return;
    }
    if (item.id === "water" && water < NEED.water) setWater(water + 1);
    else if (item.id === "salt" && salt < NEED.salt) setSalt(salt + 1);
    else return;
    setPour({ key: Date.now(), color: item.id === "water" ? "#8fd0ef" : "#e5e7eb" });
  });

  let dots = [];
  if (salt > 0 && !dissolved) {
    dots = Array.from({ length: salt * 12 }, (_, i) => ({
      x: 44 + rnd(i + 7) * 72, y: 158 - rnd(i + 3) * (4 + salt * 3), r: 2.4, c: "#6b7280",
    }));
  } else if (dissolved) {
    dots = Array.from({ length: 30 }, (_, i) => ({
      x: 36 + ((i % 6) + 0.5) * 14.6, y: 160 - level + 8 + Math.floor(i / 6) * (Math.max(level - 16, 6) / 5),
      r: 1.6, c: "#38a3d8", o: 0.45,
    }));
  }

  const left = [];
  if (water < NEED.water) left.push(`${NEED.water - water} more glass${NEED.water - water > 1 ? "es" : ""} of water`);
  if (salt < NEED.salt) left.push(`${NEED.salt - salt} more shake${NEED.salt - salt > 1 ? "s" : ""} of salt`);
  const busy = spoonOn || stirred;

  return (
    <section className="t51-section">
      <h2>Make a solution: salt + water</h2>
      <p>Follow the recipe. Pour the water and salt in, then stir with the spoon.</p>

      <div className="t51-recipe">
        <b>Recipe</b>
        <span className={`t51-need ${water === NEED.water ? "ok" : ""}`}>💧 Water: {water} / {NEED.water} glasses</span>
        <span className={`t51-need ${salt === NEED.salt ? "ok" : ""}`}>🧂 Salt: {salt} / {NEED.salt} shakes</span>
      </div>

      <div className={`t51-lab ${spoonOn ? "t51-shaking" : ""}`} key={stirred ? "s" : "n"}>
        <div className="t51-stage">
          <div className="t51-zone" data-drop="beaker" style={{ maxWidth: 200 }}>
            <Beaker level={level} dots={dots} pour={pour} label="Beaker with salt and water" />
            {spoonOn && <span className="t51-spoon-in">🥄</span>}
          </div>
        </div>
        <Tray start={start} counts={{ water, salt }} items={[
          { id: "water", icon: <WaterGlass />, name: "Water", disabled: water >= NEED.water || busy },
          { id: "salt", icon: "🧂", name: "Salt", disabled: salt >= NEED.salt || busy },
          { id: "spoon", icon: "🥄", name: "Stir", disabled: !exact || busy },
        ]} />
        <div className="t51-btns" style={{ justifyContent: "center" }}>
          <button className="t51-btn ghost" onClick={() => { setWater(0); setSalt(0); setStirred(false); setSpoonOn(false); setPour(null); }}>Reset</button>
        </div>
      </div>

      {dissolved ? (
        <div className="t51-callout good"><b>Homogeneous mixture (a solution)</b>
          The salt is spread evenly, so the first sip and the last sip taste equally salty.</div>
      ) : exact ? (
        <div className="t51-callout"><b>Recipe complete</b>Tap the 🥄 spoon to stir the beaker.</div>
      ) : (
        <div className="t51-callout"><b>Still needed</b>Add {left.join(" and ")}.</div>
      )}
      {ghost}
    </section>
  );
}
/* ---------- mixtures shared by slides 2-4 ---------- */
const MIX = {
  A: { name: "Group A · Salt", emoji: "🧂", tint: "#d6eef9", kind: "Homogeneous", beam: 0,
       note: "Clear. No particles are visible, even up close.", c: "#38a3d8", n: 0, r: 0 },
  B: { name: "Group B · Chalk powder", emoji: "🪨", tint: "#e6e0d2", kind: "Heterogeneous", beam: 0.9,
       note: "Cloudy. Visible particles float around.", c: "#9a8f78", n: 34, r: 2.6 },
  C: { name: "Group C · Milk", emoji: "🥛", tint: "#f8f4ea", kind: "Heterogeneous", beam: 1,
       note: "Whitish and cloudy. The particles are too tiny to pick out one by one.", c: "#ffffff", n: 70, r: 1.3 },
};
const spread = (m, level, t = 0) =>
  Array.from({ length: m.n }, (_, i) => {
    const p = inWater(i + m.n, level, m.r + 1);
    const settle = m === MIX.B ? t : 0;
    return { x: p.x, y: p.y + (160 - m.r - 1 - p.y) * settle * 0.9 - (m === MIX.B ? 0 : 0) * 1, r: m.r, c: m.c, o: 0.9 };
  });

/* ---------- Slide 2: group activity ---------- */
const GR = {
  A: { icon: "🧂", name: "Salt", unit: "shakes", pour: "#e5e7eb" },
  B: { icon: "🥣", name: "Chalk powder", unit: "scoops", pour: "#e8e2d2" },
  C: { icon: "🥛", name: "Milk", unit: "pours", pour: "#fbf8ef" },
};
const NEED2 = 2;
function Lens({ g, phase }) {
  const bg = g === "A" ? "#cfeaf8" : g === "B" ? "#cbbd9c" : "#fbf8ef";
  const label = g === "A" ? "No particles" : g === "B" ? "Big particles" : "Tiny particles";
  const dots =
    g === "B"
      ? Array.from({ length: 9 }, (_, i) => ({
          x: 18 + rnd(i + 40) * 64,
          y: phase === "settled" ? 62 + rnd(i + 60) * 24 : 16 + rnd(i + 60) * 68,
          r: 6 + rnd(i) * 3, c: "#efe9da", s: "#8f846c",
        }))
      : g === "C"
      ? Array.from({ length: 50 }, (_, i) => ({ x: 10 + rnd(i + 70) * 80, y: 10 + rnd(i + 90) * 80, r: 1.6, c: "#ffffff", s: "#9ca3af" }))
      : [];
  return (
    <div className="t51-lens">
      <svg viewBox="0 0 100 100" aria-label={`Magnified view: ${label}`}>
        <defs><clipPath id="t51-lc"><circle cx="50" cy="50" r="47" /></clipPath></defs>
        <g clipPath="url(#t51-lc)">
          <rect width="100" height="100" fill={bg} />
          {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.c} stroke={d.s} strokeWidth=".8" />)}
        </g>
        <circle cx="50" cy="50" r="47" fill="none" stroke="#475569" strokeWidth="5" />
      </svg>
      <small>{label}</small>
    </div>
  );
}
function SlideGroup() {
  const [g, setG] = useState("A");
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState("add");   // add -> mixed -> settled (chalk only)
  const [spoonOn, setSpoonOn] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [pour, setPour] = useState(null);
  const m = GR[g];
  const mixed = phase !== "add";
  const busy = spoonOn;

  const pick = (k) => { setG(k); setN(0); setPhase("add"); setSpoonOn(false); setZoom(false); setPour(null); };

  useEffect(() => {
    if (g !== "B" || phase !== "mixed") return;
    const t = setTimeout(() => setPhase("settled"), 2500);
    return () => clearTimeout(t);
  }, [g, phase]);

  const [start, ghost] = useDrag((item, tgt) => {
    if (tgt !== "beaker" && tgt !== "tap") return;
    if (item.id === "spoon") {
      if (n === NEED2 && !mixed && !spoonOn) {
        setPour(null);
        setSpoonOn(true);
        setTimeout(() => { setSpoonOn(false); setPhase("mixed"); }, 1300);
      }
      return;
    }
    if (n >= NEED2) return;
    setN(n + 1);
    setPour({ key: Date.now(), color: m.pour });
  });

  /* how the beaker looks for each group */
  let tint = "#bfe3f5", op = 0.75, dots = [];
  if (g === "A") {
    dots = !mixed
      ? Array.from({ length: n * 10 }, (_, i) => ({ x: 44 + rnd(i + 7) * 72, y: 158 - rnd(i + 3) * (3 + n * 3), r: 2.3, c: "#f3f4f6", s: "#9ca3af" }))
      : Array.from({ length: 24 }, (_, i) => ({ x: 36 + ((i % 6) + 0.5) * 14.6, y: 68 + Math.floor(i / 6) * 22, r: 1.6, c: "#38a3d8", o: 0.45 }));
  }
  if (g === "B") {
    if (phase === "mixed") { tint = "#cbbd9c"; op = 0.85; }
    dots = Array.from({ length: n * 16 }, (_, i) => {
      const pile = { x: 40 + rnd(i + 20) * 80, y: 158 - (i % 4) * 2.8 - rnd(i) * 2 };
      const p = phase === "mixed" ? inWater(i + 5, 100, 2.6) : pile;
      return { ...p, r: 2.7, c: "#efe9da", s: "#8f846c", slow: phase === "settled" };
    });
  }
     if (g === "C") {
    tint = mixed ? "#fbf8ef" : ["#bfe3f5", "#d9e8ee", "#eef2ee"][n];
    op = mixed ? 0.97 : 0.75;
  }

  const remaining = NEED2 - n;
  return (
    <section className="t51-section">
      <h2>Activity 5.1: three groups, three mixtures</h2>
      <p>Pick a group, pour in its ingredient, then stir with the spoon.</p>

      <div className="t51-groups">
        {Object.entries(GR).map(([k, v]) => (
          <button key={k} className={`t51-chip ${g === k ? "is-on" : ""}`} onClick={() => pick(k)}>
            <span className="t51-gicon">{v.icon}</span>
            <span>Group {k}<br />{v.name}</span>
          </button>
        ))}
      </div>

      <div className="t51-recipe">
        <b>50 mL water +</b>
        <span className={`t51-need ${n === NEED2 ? "ok" : ""}`}>{m.icon} {m.name}: {n} / {NEED2} {m.unit}</span>
      </div>

      <div className={`t51-lab ${spoonOn ? "t51-shaking" : ""}`} key={g + mixed}>
        <div className="t51-stage">
          <div className="t51-zone" data-drop="beaker" style={{ maxWidth: 200 }}>
            <Beaker level={100} tint={tint} op={op} dots={dots} pour={pour} label={`Group ${g} beaker`} />
            {spoonOn && <span className="t51-spoon-in">🥄</span>}
          </div>
          {zoom && mixed && <Lens g={g} phase={phase} />}
        </div>
        
        <Tray start={start} counts={{ ing: n }} items={[
  { id: "ing", icon: m.icon, name: n >= NEED2 ? "Added ✓" : m.name, disabled: n >= NEED2 || busy || mixed },
  { id: "spoon", icon: "🥄", name: mixed ? "Stirred ✓" : "Stir", disabled: n < NEED2 || mixed || busy },
]} />
        <div className="t51-btns" style={{ justifyContent: "center" }}>
          <button className={`t51-btn ghost ${zoom ? "is-on" : ""}`} aria-pressed={zoom} disabled={!mixed} onClick={() => setZoom(!zoom)}>🔍 Magnifier</button>
          <button className="t51-btn ghost" onClick={() => pick(g)}>Reset</button>
        </div>
      </div>

      {!mixed ? (
        <div className="t51-callout">
          <b>{n < NEED2 ? "Still needed" : "Ready to stir"}</b>
          {n < NEED2 ? `Add ${remaining} more ${remaining > 1 ? m.unit : m.unit.replace(/s$/, "")} of ${m.name.toLowerCase()}.` : "Tap the 🥄 spoon to stir the beaker."}
        </div>
      ) : g === "A" ? (
        <div className="t51-callout good"><b>Homogeneous</b>The salt dissolved. The water is clear and no particles are visible, even up close.</div>
      ) : g === "B" ? (
        <div className="t51-callout t51-red"><b>Heterogeneous</b>
          {phase === "settled" ? "The chalk sank to the bottom. Its particles are big enough to see and they settle." : "Cloudy and beige, with visible particles floating around."}</div>
      ) : (
        <div className="t51-callout t51-red"><b>Heterogeneous</b>Milky white and opaque. The particles are too tiny to see one by one. Tap 🔍 to look closer.</div>
      )}
      {ghost}
    </section>
  );
}
/* ---------- Slide 3: laser test ---------- */
function SlideLaser() {
  const [on, setOn] = useState(false);
  const [seen, setSeen] = useState({});
  return (
    <section className="t51-section">
      <h2>Shine a laser through each beaker</h2>
      <p>Switch the laser on, then tap a beaker to record what you observe from the side.</p>
      <div className={`t51-lab ${on ? "t51-dim" : ""}`}>
        <div className={`t51-emitter ${on ? "is-on" : ""}`}>🔦 Laser {on ? "ON" : "OFF"}</div>
        <div className="t51-stage">
          {Object.entries(MIX).map(([k, m]) => (
            <button key={k} className={`t51-beamwrap ${seen[k] ? "is-on" : ""}`}
              onClick={() => on && setSeen({ ...seen, [k]: true })} aria-label={`Observe beaker ${k}`}>
              <div className="t51-bx">
                <Beaker level={110} tint={m.tint} dots={spread(m, 110)} label={m.name} />
                <span className={`t51-pen ${on ? "on" : ""}`} />
                <span className={`t51-ray ${on ? "on" : ""}`} style={{ "--lvl": m.beam === 0 ? 0.2 : m.beam }}>
                  <i className="t51-flare l" /><i className="t51-flare r" />
                </span>
                {on && m.beam > 0 && Array.from({ length: 8 }, (_, i) => (
                  <b key={i} className="t51-spark"
                    style={{ left: `${24 + rnd(i + k.charCodeAt(0)) * 52}%`, top: `${53 + rnd(i + 30) * 10}%`, animationDelay: `${rnd(i + 9) * 1.2}s` }} />
                ))}
              </div>
              <div className="t51-label">{k}: {m.emoji}</div>
            </button>
          ))}
        </div>
        <div className="t51-btns t51-one">
          <button className="t51-btn" onClick={() => setOn(!on)}>{on ? "Switch off" : "Switch on laser"}</button>
        </div>
      </div>
      <p className="t51-hint">Safety first: never look directly into a laser beam.</p>
      {Object.keys(seen).map((k) => (
        <div key={k} className={`t51-callout ${MIX[k].beam ? "t51-red" : "good"}`}>
          <b>{MIX[k].name}</b>{MIX[k].beam ? "The beam lights up a clear path. Particles scatter the light." : "The beam passes straight through. No visible path."}
        </div>
      ))}
    </section>
  );
}

/* ---------- Slide 4: predict ---------- */
function SlideSettle() {
  const [clock, setClock] = useState(0);
  const [on, setOn] = useState(false);
  const id = useRef(null);
  useEffect(() => () => clearInterval(id.current), []);

  const run = () => {
    clearInterval(id.current);
    setOn(true); setClock(0);
    let c = 0;
    id.current = setInterval(() => { c++; setClock(c); if (c >= 10) clearInterval(id.current); }, 600);
  };
  const reset = () => { clearInterval(id.current); setOn(false); setClock(0); };

  const ions = Array.from({ length: 24 }, (_, i) => ({ x: 36 + ((i % 6) + 0.5) * 14.6, y: 68 + Math.floor(i / 6) * 22, r: 1.6, c: "#38a3d8", o: 0.55 }));
  const chalk = Array.from({ length: 26 }, (_, i) => {
    const pile = { x: 40 + rnd(i + 20) * 80, y: 158 - (i % 4) * 2.8 - rnd(i) * 2 };
    return { ...(on ? pile : inWater(i + 5, 110, 2.7)), r: 2.7, c: "#efe9da", s: "#8f846c", slow: on };
  });
  const beakers = [
    { k: "A", name: "Salt water", tint: "#bfe3f5", op: 0.8, dots: ions },
    { k: "B", name: "Chalk powder", tint: on ? "#bfe3f5" : "#cbbd9c", op: on ? 0.8 : 0.9, dots: chalk },
    { k: "C", name: "Milk", tint: "#fbf8ef", op: 1, dots: [] },
  ];

  return (
    <section className="t51-section">
      <h2>Predict: leave them undisturbed</h2>
      <p>These three beakers were just stirred. Guess what will happen, then press the button.</p>
      <div className="t51-lab">
        <div className="t51-stage">
          {beakers.map((b) => (
            <div key={b.k} className="t51-tank">
              <Beaker level={110} tint={b.tint} op={b.op} dots={b.dots} label={b.name} />
              <div className="t51-label">{b.k} · {b.name}</div>
            </div>
          ))}
        </div>
                <div className="t51-btns t51-row3">
          <button className="t51-btn" disabled={on && clock < 10} onClick={run}>⏩ Wait 10 minutes</button>
          <span className="t51-clock">⏱ {clock} min</span>
          <button className="t51-btn ghost" onClick={reset}>Stir again</button>
        </div>
      </div>
      {clock >= 10 && (
        <div className="t51-callout t51-red"><b>Only the chalk settled</b>
          Salt water stays the same throughout. Milk stays cloudy. The chalk sank to the bottom, so you can separate it by filtering and find residue on the filter paper.</div>
      )}
    </section>
  );
}

/* ---------- Slide 5: sort game ---------- */
/* ---------- quiz in the numbered-card format ---------- */
function Quiz({ title, intro, qs }) {
  const [picked, setPicked] = useState({});
  const [done, setDone] = useState({});
  const choose = (qi, oi) => {
    if (done[qi]) return;
    setPicked({ ...picked, [qi]: oi });
    if (oi === qs[qi].a) setDone({ ...done, [qi]: true });
  };
  const score = Object.keys(done).length;
  return (
    <section className="t51-section">
      <h2>{title}</h2>
      <p>{intro}</p>
      <div className="t51-qlist">
        {qs.map((q, qi) => (
          <div key={qi} className="t51-q">
            <div className="t51-qh"><span className="t51-qn">{qi + 1}</span><b>{q.q}</b></div>
            <div className="t51-opts">
              {q.o.map((o, oi) => {
                const st = picked[qi] === oi ? (oi === q.a ? "ok" : "bad") : "";
                return (
                  <button key={oi} className={`t51-opt ${st}`} disabled={!!done[qi]} onClick={() => choose(qi, oi)}>{o}</button>
                );
              })}
            </div>
            {done[qi] && <p className="t51-why">{q.why}</p>}
          </div>
        ))}
      </div>
      <div className={`t51-callout ${score === qs.length ? "good" : ""}`}>
        <b>{score} of {qs.length} correct</b>
        {score === qs.length ? "Well done!" : "Tap an answer for each question."}
      </div>
    </section>
  );
}

const SORT_QS = [
  { q: "Sugar dissolved in water is a", o: ["Heterogeneous mixture", "Homogeneous mixture", "Not a mixture"], a: 1, why: "The sugar is spread evenly, so it is a solution." },
  { q: "Sand stirred into water is a", o: ["Homogeneous mixture", "Solution", "Heterogeneous mixture"], a: 2, why: "The sand particles are visible and settle down." },
  { q: "Vinegar (acetic acid in water) is a", o: ["Homogeneous mixture", "Heterogeneous mixture", "Pure sand"], a: 0, why: "It looks the same throughout, so it is a solution." },
  { q: "Oil and water form a", o: ["Solution", "Heterogeneous mixture", "Homogeneous mixture"], a: 1, why: "The oil floats on top as a separate layer." },
  { q: "Soda (carbon dioxide in water) is a", o: ["Heterogeneous mixture", "Not a mixture", "Homogeneous mixture"], a: 2, why: "The gas is dissolved evenly in the water." },
  { q: "Chalk powder in water is a", o: ["Heterogeneous mixture", "Homogeneous mixture", "Solution"], a: 0, why: "The chalk particles are visible and sink to the bottom." },
];

const SlideSort = () => <Quiz title="Sort it: homogeneous or heterogeneous?" intro="Choose the correct answer for each question." qs={SORT_QS} />;
/* ---------- Slide 6: ponder ---------- */
const PONDER = [
  ["Is oil and water homogeneous or heterogeneous?", "Heterogeneous. The oil floats and forms a separate layer."],
  ["Can you think of another heterogeneous mixture?", "Examples: muddy water, salad, sand and iron filings."],
  ["Do you expect residue on filter paper for each mixture?", "Chalk and sand leave residue. A solution like salt water passes through."],
];
function SlidePonder() {
  const [flip, setFlip] = useState({});
  return (
    <section className="t51-section">
      <h2>Pause and ponder</h2>
      <p>Tap a card to reveal the answer.</p>
      <div className="t51-ponder">
        {PONDER.map(([q, a], i) => (
          <button key={i} className={`t51-flip ${flip[i] ? "is-flip" : ""}`} onClick={() => setFlip({ ...flip, [i]: !flip[i] })}>
            <span className="t51-flip-in">
              <span className="t51-face front"><small>Question</small>{q}<em>Tap to flip</em></span>
              <span className="t51-face back"><small>Answer</small>{a}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
/* ---------- shell ---------- */
const SLIDES = [
  ["Make a solution", SlideBuild], ["Three groups", SlideGroup], ["Laser test", SlideLaser],
  ["Predict", SlideSettle], ["Sort it", SlideSort], ["Ponder", SlidePonder],
];

export default function T51Mixtures() {
  const [n, setN] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (k) => { setDir(k > n ? 1 : -1); setN(k); };
  const [title, Slide] = SLIDES[n];
  return (
    <div className="t51-page">
      <header className="t51-hero">
        <span className="t51-tag">5.1</span>
        <h1>How can we classify mixtures?</h1>
        <p>{title} · slide {n + 1} of {SLIDES.length}</p>
      </header>
      <nav className="t51-bars" aria-label="Slides">
        {SLIDES.map(([t], k) => (
          <button key={t} className={`t51-bar ${k === n ? "now" : ""}`} aria-label={t} onClick={() => go(k)} />
        ))}
      </nav>
      <div className="t51-slide" key={n} style={{ "--dir": dir }}><Slide /></div>
      <footer className="t51-footer">
        <button className="t51-btn ghost" disabled={n === 0} onClick={() => go(n - 1)}>Back</button>
        <button className="t51-btn" disabled={n === SLIDES.length - 1} onClick={() => go(n + 1)}>Next</button>
      </footer>
    </div>
  );
}