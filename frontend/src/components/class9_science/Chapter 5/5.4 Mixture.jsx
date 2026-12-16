import { useEffect, useMemo, useRef, useState } from "react";
import "./5.4 Mixture.css";

/* ---------- helpers ---------- */
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const bk = (x, y, w, h) => `M${x} ${y} V${y + h} H${x + w} V${y}`;
const GOLD = "rgba(245,184,46,.8)";
const SKY = "rgba(91,178,234,.55)";
const MUD = "rgba(150,120,80,.5)";

const Fb = ({ f }) => (f && f.msg ? <div className={`t54-feedback ${f.ok ? "correct" : "try-again"}`} role="status">{f.msg}</div> : null);

function Step({ l, v, set, min, max, fmt }) {
  return (
    <div className="t54-step">
      <span>{l}</span>
      <button className="t54-btn" aria-label={`Decrease ${l}`} disabled={v <= min} onClick={() => set(v - 1)}>−</button>
      <output aria-live="polite">{fmt(v)}</output>
      <button className="t54-btn" aria-label={`Increase ${l}`} disabled={v >= max} onClick={() => set(v + 1)}>+</button>
    </div>
  );
}

function Quiz({ n, q, opts, ans, why }) {
  const [picks, setPicks] = useState([]);
  const done = picks.includes(ans);
  return (
    <div className="t54-q">
      <div className="t54-qh"><span className="t54-qn">{n}</span><b>{q}</b></div>
      <div className="t54-opts">
        {opts.map((o, i) => (
          <button key={i} className={`t54-opt ${picks.includes(i) ? (i === ans ? "ok" : "bad") : ""}`} disabled={done}
            onClick={() => setPicks((p) => [...p, i])}>{o}</button>
        ))}
      </div>
      {done && <p className="t54-why">{why}</p>}
    </div>
  );
}

/* one item at a time, user picks a label */
function Sorter({ items, options, title }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(false);
  const [f, setF] = useState(null);
  if (i >= items.length) {
    return (
      <div className="t54-callout good" role="status">
        <b>{score} / {items.length} right on the first try</b>
        <button className="t54-btn ghost" onClick={() => { setI(0); setScore(0); setMiss(false); setF(null); }}>Try again</button>
      </div>
    );
  }
  const it = items[i];
  const pick = (o) => {
    if (f && f.ok) return;
    if (o === it.a) { if (!miss) setScore((s) => s + 1); setF({ ok: true, msg: it.why }); }
    else { setMiss(true); setF({ ok: false, msg: "Not quite. Think about it and try again." }); }
  };
  return (
    <div className="t54-q">
      <div className="t54-qh"><span className="t54-qn">{i + 1}</span><b>{title ? `${title}: ` : ""}{it.t}</b></div>
      <div className="t54-btns">
        {options.map((o) => <button key={o} className="t54-btn ghost" onClick={() => pick(o)}>{o}</button>)}
      </div>
      <Fb f={f} />
      {f && f.ok && <div className="t54-btns"><button className="t54-btn" onClick={() => { setI(i + 1); setF(null); setMiss(false); }}>{i + 1 === items.length ? "Finish" : "Next item"}</button></div>}
    </div>
  );
}
/* all items visible at once, each answered on its own */
function SortRow({ n, it, options, title, onDone }) {
  const [f, setF] = useState(null);
  const [miss, setMiss] = useState(false);
  const solved = f && f.ok;
  const pick = (o) => {
    if (solved) return;
    if (o === it.a) { setF({ ok: true, msg: it.why }); onDone(!miss); }
    else { setMiss(true); setF({ ok: false, msg: "Not quite. Think about it and try again." }); }
  };
  return (
    <div className="t54-q">
      <div className="t54-qh"><span className="t54-qn">{n}</span><b>{title ? `${title}: ` : ""}{it.t}</b></div>
      <div className="t54-btns">
        {options.map((o) => <button key={o} className="t54-btn ghost" disabled={solved && o !== it.a} onClick={() => pick(o)}>{o}</button>)}
      </div>
      <Fb f={f} />
    </div>
  );
}

function SorterList({ items, options, title, start = 1 }) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(0);
  const finish = (first) => { setDone((d) => d + 1); if (first) setScore((s) => s + 1); };
  return (
    <div>
      {items.map((it, i) => (
        <SortRow key={`${round}-${i}`} n={i + start} it={it} options={options} title={title} onDone={finish} />
      ))}
      {done === items.length && (
        <div className="t54-callout good" role="status">
          <b>{score} / {items.length} right on the first try</b>
          <button className="t54-btn ghost" onClick={() => { setRound(round + 1); setScore(0); setDone(0); }}>Try again</button>
        </div>
      )}
    </div>
  );
}


/* ---------- slide 1 · what is a heterogeneous mixture? (visual, no quiz) ---------- */
const MIX = [
  { name: "Smoke in air", kind: "Not uniform", note: "Solid particles float in air. You can see them.", bg: "rgba(120,130,150,.18)", dots: "#cbd5e1", r: 2.2, n: 26, drift: true },
  { name: "Fog", kind: "Not uniform", note: "Tiny liquid droplets hang in the air.", bg: "rgba(200,220,240,.18)", dots: "#e6f0f7", r: 3.6, n: 18, drift: true },
    { name: "Dust in air", kind: "Not uniform", note: "Solid dust is spread through a gas and can be seen.", bg: "rgba(180,160,130,.15)", dots: "#c79a5b", r: 2, n: 22, drift: true },
  { name: "Sand + water", kind: "Not uniform", note: "Sand does not dissolve. It sinks and stays visible.", bg: "rgba(91,178,234,.35)", dots: "#d9b77e", r: 2.6, n: 28, settle: true },
  { name: "Oil + water", kind: "Not uniform", note: "They do not mix. Two layers form.", layers: true },
  { name: "Iron filings + sulfur", kind: "Not uniform", note: "Two different solids side by side. Each keeps its own look.", bg: "rgba(250,230,120,.35)", dots: "#64748b", r: 2.2, n: 24, still: true },
  { name: "Hydrogen + oxygen", kind: "Uniform", note: "Gas particles mix evenly, so it looks the same everywhere.", uniform: true },
];

function MixCard({ m, k }) {
  const dots = useMemo(() => Array.from({ length: m.n || 0 }, (_, i) => ({ x: 18 + rnd(i + k * 31) * 104, y: 18 + rnd(i + 90 + k * 17) * 74, d: rnd(i + 5) * 3 })), [m, k]);
  return (
    <figure className="t54-mixcard" style={{ "--i": k }}>
      <svg viewBox="0 0 140 110" role="img" aria-label={`${m.name}: ${m.kind}`}>
        <rect x="10" y="10" width="120" height="90" rx="10" fill={m.layers ? "none" : m.bg || "rgba(160,200,230,.2)"} />
        {m.layers && (
          <>
            <rect x="10" y="10" width="120" height="42" rx="10" fill="rgba(245,184,46,.75)" />
            <rect x="10" y="52" width="120" height="48" rx="10" fill="rgba(91,178,234,.55)" />
            <text x="70" y="36" textAnchor="middle" fontSize="9">Oil</text>
            <text x="70" y="82" textAnchor="middle" fontSize="9">Water</text>
          </>
        )}
        {m.uniform && Array.from({ length: 30 }, (_, i) => (
          <circle key={i} className="t54-mixdot" cx={22 + (i % 6) * 19} cy={24 + Math.floor(i / 6) * 15} r="2.6"
            fill={i % 2 ? "#5bb2ea" : "#f5b82e"} style={{ animationDelay: `${(i % 6) * 0.15}s` }} />
        ))}
        {dots.map((d, i) => (
          <circle key={i} className={m.settle ? "t54-mixsettle" : m.drift ? "t54-mixdrift" : m.still ? "t54-mixstill" : ""}
            cx={d.x} cy={d.y} r={m.r} fill={m.dots} style={{ animationDelay: `${d.d}s` }} />
        ))}
        <rect x="10" y="10" width="120" height="90" rx="10" fill="none" stroke="#e6f0f7" strokeWidth="2" opacity=".7" />
      </svg>
      <figcaption>
        <b>{m.name}</b>
        <span className={`t54-badge ${m.uniform ? "u" : "n"}`}>{m.kind}</span>
        <small>{m.note}</small>
      </figcaption>
    </figure>
  );
}

function S1() {
  return (
    <section className="t54-section">
      <h2>How can we separate the components of heterogeneous mixtures?</h2>
      <p>Heterogeneous mixtures are not uniform. Their parts can be seen or are spread unevenly. Look at each example below.</p>
      <div className="t54-mixgrid">
        {MIX.map((m, k) => <MixCard key={m.name} m={m} k={k} />)}
      </div>
            <div className="t54-callout good">
        <b>Gas as one of the components</b>
        Gas particles move freely in all directions, so they mix easily and uniformly with other gases. Most gas mixtures are therefore homogeneous. A mixture of hydrogen and oxygen, used as rocket fuel, is an example.
      </div>
      <div className="t54-callout">
        <b>Heterogeneous mixtures with a gas</b>
        Smoke (solid particles in air), fog (tiny water droplets in air) and dust in the air are heterogeneous, because the particles are not spread as part of one uniform mixture.
      </div>
    </section>
  );
}

/* ---------- slide 2 · separating funnel (Activity 5.6) ---------- */
const F0 = { w: 0, o: 0, stood: false, open: false, ph: 0, A: { w: 0, o: 0 }, B: 0, f: null };
function Funnel() {
  const [s, setS] = useState(F0);
  useEffect(() => {
    if (!s.open) return;
    const id = setInterval(() => setS((p) => {
      if (!p.open) return p;
      let { w, o, B } = p; const A = { ...p.A };
      if (w > 0) { w -= 1; if (p.ph === 0) A.w += 1; }
      else if (o > 0) { o = Math.max(0, o - 0.5); if (p.ph === 0) A.o += 0.5; else B += 0.5; }
      else return { ...p, open: false };
      if (p.ph === 1 && o === 0) return { ...p, w, o, A, B, open: false, f: { ok: true, msg: "Both liquids are separated: water in flask A, oil in flask B." } };
      return { ...p, w, o, A, B };
    }), 220);
    return () => clearInterval(id);
  }, [s.open]);

  const poured = s.w > 0 || s.o > 0 || s.stood || s.A.w > 0;
  const pour = (k) => setS((p) => ({ ...p, [k]: k === "w" ? 20 : 5, f: null, pouredW: p.pouredW || k === "w", pouredO: p.pouredO || k === "o" }));
  const bothIn = s.pouredW && s.pouredO;
  const close = () => setS((p) => {
    const n = { ...p, open: false };
    if (p.ph === 0) {
      if (p.A.o > 0) n.f = { ok: false, msg: "Too late. Some oil slipped into the water flask. Press Reset and try again." };
      else if (p.w > 3) n.f = { ok: false, msg: `Too early. ${p.w} mL of water is still in the funnel. Open the stopcock again.` };
      else n.f = { ok: true, msg: "Well timed. Next, discard the small portion that may contain both liquids." };
    } else n.f = { ok: false, msg: "Oil is still in the funnel. Open the stopcock again." };
    return n;
  });
  const canDiscard = s.ph === 0 && s.stood && !s.open && s.A.w > 0 && s.A.o === 0 && s.w <= 3;
  const done = s.ph === 1 && s.o === 0 && s.stood;
  const K = 4.5, base = 160;

  return (
    <section className="t54-section">
      <h2>Separating two immiscible liquids</h2>
      <div className="t54-callout">
  <b>Immiscible liquids</b>
  Some liquids do not mix with each other, even when you shake them. Two liquids like this are called immiscible. Mustard oil and water are immiscible, so they separate into two layers.
</div>
<p>Try Activity 5.6 yourself. Pour 20 mL water and 5 mL mustard oil into the funnel, let them stand, then run the stopcock.</p>
      <div className="t54-lab">
        <div className="t54-tank">
          <svg className="t54-svg" viewBox="0 0 280 266" role="img" aria-label="Separating funnel on a stand with oil floating on water">
            <defs>
              <clipPath id="t54-fc"><path d="M113 22 H127 V44 Q162 66 160 105 Q158 138 126 152 L124 166 H116 L114 152 Q82 138 80 105 Q78 66 113 44 Z" /></clipPath>
              <clipPath id="t54-fa"><path d="M52 186 H68 V200 L90 240 H30 L52 200 Z" /></clipPath>
              <clipPath id="t54-fb"><path d="M172 186 H188 V200 L210 240 H150 L172 200 Z" /></clipPath>
            </defs>

            {/* table + retort stand */}
            <rect x="6" y="240" width="268" height="4" fill="rgba(230,240,247,.25)" />
            <rect x="222" y="234" width="52" height="6" rx="3" fill="#64748b" />
            <line x1="250" y1="24" x2="250" y2="234" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
            <line x1="250" y1="78" x2="158" y2="78" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
            <rect x="243" y="71" width="14" height="14" rx="3" fill="#64748b" />

            {/* liquids inside the funnel */}
            <g clipPath="url(#t54-fc)">
              {bothIn && !s.stood ? (
                <>
                  <rect className="t54-liq" x="70" y={base - K * (s.w + s.o)} width="100" height={K * (s.w + s.o)} fill="rgba(200,170,90,.6)" />
                  {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={92 + rnd(i + 1) * 56} cy={base - K * (s.w + s.o) + 6 + rnd(i + 20) * (K * (s.w + s.o) - 12)} r="2.6" fill={GOLD} />)}
                </>
              ) : (
                <>
                  <rect className="t54-liq" x="70" y={base - K * s.w} width="100" height={K * s.w} fill={SKY} />
                  <rect className="t54-liq" x="70" y={base - K * (s.w + s.o)} width="100" height={K * s.o} fill={GOLD} />
                </>
              )}
            </g>

            {/* funnel glass + stopper */}
            <path className="t54-glass" d="M113 22 H127 V44 Q162 66 160 105 Q158 138 126 152 L124 166 H116 L114 152 Q82 138 80 105 Q78 66 113 44 Z" />
            <path d="M110 22 L113 8 H127 L130 22 Z" fill="#94a3b8" stroke="#e6f0f7" strokeWidth="1.5" />

            {/* ring clamp */}
            <ellipse cx="120" cy="78" rx="40" ry="5" fill="none" stroke="#94a3b8" strokeWidth="3.5" />

            {/* stopcock */}
            <rect x="112" y="154" width="16" height="12" rx="2" fill="#cbd5e1" />
            <rect x="100" y="156" width="40" height="7" rx="3" fill="#f5b82e" transform={s.open ? "rotate(90 120 160)" : "rotate(0 120 160)"} style={{ transition: "transform .3s" }} />
            <rect x="115" y="166" width="10" height="12" fill="#e6f0f7" />
            {s.open && <line className="t54-drip" x1="120" y1="178" x2={s.ph === 0 ? 60 : 180} y2="192" stroke={s.ph === 0 && s.w > 0 ? "#5bb2ea" : "#f5b82e"} strokeWidth="2" />}

            {/* conical flask A */}
            <g clipPath="url(#t54-fa)">
              <rect className="t54-liq" x="30" y={239 - 2 * s.A.w - 3 * s.A.o} width="60" height={2 * s.A.w} fill={SKY} />
              <rect className="t54-liq" x="30" y={239 - 2 * s.A.w - 3 * s.A.o} width="60" height={3 * s.A.o} fill={GOLD} />
            </g>
            <path className={`t54-glass ${s.ph === 0 ? "live" : ""}`} d="M52 186 H68 V200 L90 240 H30 L52 200 Z" />
            <text x="60" y="258" textAnchor="middle">A</text>

            {/* conical flask B */}
            <g clipPath="url(#t54-fb)">
              <rect className="t54-liq" x="150" y={239 - 6 * s.B} width="60" height={6 * s.B} fill={GOLD} />
            </g>
            <path className={`t54-glass ${s.ph === 1 ? "live" : ""}`} d="M172 186 H188 V200 L210 240 H150 L172 200 Z" />
            <text x="180" y="258" textAnchor="middle">B</text>

            {s.stood && <text x="166" y="60">Oil (upper)</text>}
            {s.stood && s.w > 0 && <text x="166" y="124">Water</text>}
          </svg>
        </div>

        <div className="t54-btns">
          <button className="t54-btn" disabled={s.pouredW} onClick={() => pour("w")}>Pour 20 mL water</button>
          <button className="t54-btn" disabled={s.pouredO} onClick={() => pour("o")}>Pour 5 mL oil</button>
          <button className="t54-btn" disabled={!bothIn || s.stood} onClick={() => setS((p) => ({ ...p, stood: true, f: { ok: true, msg: "Two layers form. Yellow mustard oil floats on top, water sits below." } }))}>Let it stand</button>
        </div>
        <div className="t54-btns">
          <button className="t54-btn" disabled={!s.stood || s.open || done || (s.ph === 0 && s.A.o > 0)} onClick={() => setS((p) => ({ ...p, open: true, f: null }))}>Open stopcock</button>
          <button className="t54-btn ghost" disabled={!s.open} onClick={close}>Close stopcock</button>
          <button className="t54-btn ghost" disabled={!canDiscard} onClick={() => setS((p) => ({ ...p, w: 0, ph: 1, f: { ok: true, msg: "Mixed portion discarded. Flask B is under the funnel. Now collect the oil." } }))}>Discard mixed drop</button>
          <button className="t54-btn ghost" onClick={() => setS(F0)}>Reset</button>
        </div>
        <Fb f={s.f} />
        {s.open && s.ph === 0 && s.w <= 3 && <p className="t54-hint">Almost drained. Close the stopcock now!</p>}
        {!poured && <p className="t54-hint">Start by pouring the water.</p>}
      </div>
    </section>
  );
}

/* ---------- slide 3 · density & layers ---------- */
function Density() {
  const [x, setX] = useState(9);
  const [y, setY] = useState(10);
  const eq = x === y;
  const dots = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ cx: 62 + rnd(i + 1) * 76, cy: 34 + rnd(i + 50) * 92, g: i % 2 })), []);
  const lowerX = x > y;
  return (
    <section className="t54-section">
      <h2>Why do two liquids form layers?</h2>
      <p>Set the density of each liquid. Immiscible liquids do not mix, so the denser one sinks.</p>
      <div className="t54-lab">
        <div className="t54-steps">
          <Step l="Liquid X density" v={x} set={setX} min={5} max={15} fmt={(v) => `${(v / 10).toFixed(1)} g/mL`} />
          <Step l="Liquid Y density" v={y} set={setY} min={5} max={15} fmt={(v) => `${(v / 10).toFixed(1)} g/mL`} />
        </div>
        <div className="t54-tank">
          <svg className="t54-svg" viewBox="0 0 200 150" role="img" aria-label="Tank showing how two liquids settle">
            {eq ? (
              <>
                <rect className="t54-liq" x="51" y="22" width="98" height="107" fill="rgba(160,200,230,.25)" />
                {dots.map((d, i) => <circle key={i} className="t54-p" cx={d.cx} cy={d.cy} r="5" fill={d.g ? GOLD : SKY} />)}
              </>
            ) : (
              <>
                <rect className="t54-liq" x="51" y="22" width="98" height="54" fill={lowerX ? SKY : GOLD} />
                <rect className="t54-liq" x="51" y="76" width="98" height="53" fill={lowerX ? GOLD : SKY} />
                <text x="100" y="52" textAnchor="middle">{lowerX ? "Liquid Y (lighter)" : "Liquid X (lighter)"}</text>
                <text x="100" y="106" textAnchor="middle">{lowerX ? "Liquid X (denser)" : "Liquid Y (denser)"}</text>
              </>
            )}
            <path className="t54-glass" d={bk(50, 20, 100, 110)} />
          </svg>
        </div>
        <div className={`t54-callout ${eq ? "t54-red" : "good"}`} role="status">
          {eq ? <><b>What if the densities are the same?</b>Nothing pushes one liquid above the other. No clear layers form, so a separating funnel cannot separate them.</>
            : <><b>{lowerX ? "Y" : "X"} floats on top</b>The lighter liquid rests on the denser one. That is how mustard oil floats on water.</>}
        </div>
      </div>
     
    </section>
  );
}

/* ---------- slide 4 · magnet ---------- */
function Magnet() {
  const ref = useRef(null);
  const nails = useMemo(() => Array.from({ length: 8 }, (_, i) => ({ id: i, x: 36 + rnd(i + 1) * 228, y: 122 + rnd(i + 30) * 28, r: rnd(i + 60) * 80 - 40 })), []);
  const dust = useMemo(() => Array.from({ length: 80 }, (_, i) => ({ x: 14 + rnd(i + 100) * 272, y: 108 + rnd(i + 200) * 52 })), []);
  const [mag, setMag] = useState({ x: 150, y: 40 });
  const [st, setSt] = useState({ stuck: [], gone: [] });
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 300, y = ((e.clientY - r.top) / r.height) * 180;
    setMag({ x, y });
    setSt((p) => {
      const add = nails.filter((n) => !p.stuck.includes(n.id) && !p.gone.includes(n.id) && Math.hypot(n.x - x, n.y - y) < 38).map((n) => n.id);
      return add.length ? { ...p, stuck: [...p.stuck, ...add] } : p;
    });
  };
  const free = nails.filter((n) => !st.stuck.includes(n.id) && !st.gone.includes(n.id));
  return (
    <section className="t54-section">
      <h2>Separating solid from solid with a magnet</h2>
            <div className="t54-callout">
        <b>Solid-solid mixtures</b>
        Most solid-solid mixtures are heterogeneous. To separate one, use a property of one of the solids. A magnet separates iron nails from sawdust because only iron is attracted to it.
      </div>
      <p>Iron nails are mixed with sawdust. Move the magnet over the mixture with your mouse or finger.</p>
      <div className="t54-lab">
        <div className="t54-tank">
          <svg ref={ref} className="t54-svg" viewBox="0 0 300 180" onPointerMove={move} onPointerDown={move} style={{ cursor: "grab" }} role="img" aria-label="Magnet moving over nails and sawdust">
            <rect x="6" y="150" width="288" height="4" fill="rgba(230,240,247,.25)" />
            {dust.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="2.4" fill="#c79a5b" />)}
            {free.map((n) => (
              <g key={n.id} transform={`translate(${n.x} ${n.y}) rotate(${n.r})`}>
                <rect x="-11" y="-2" width="22" height="4" rx="2" fill="#94a3b8" /><circle cx="-11" cy="0" r="3" fill="#cbd5e1" />
              </g>
            ))}
            {st.stuck.map((id, k) => (
              <g key={id} transform={`translate(${mag.x + (k - (st.stuck.length - 1) / 2) * 7} ${mag.y + 22}) rotate(90)`}>
                <rect x="-11" y="-2" width="22" height="4" rx="2" fill="#94a3b8" /><circle cx="-11" cy="0" r="3" fill="#cbd5e1" />
              </g>
            ))}
            <g transform={`translate(${mag.x} ${mag.y})`}>
              <rect x="-18" y="-14" width="18" height="24" rx="3" fill="#e0483a" /><rect x="0" y="-14" width="18" height="24" rx="3" fill="#5bb2ea" />
              <text x="-9" y="3" textAnchor="middle">N</text><text x="9" y="3" textAnchor="middle">S</text>
            </g>
          </svg>
        </div>
        <div className="t54-btns">
          <button className="t54-btn" disabled={!st.stuck.length} onClick={() => setSt((p) => ({ stuck: [], gone: [...p.gone, ...p.stuck] }))}>Drop in tray</button>
          <button className="t54-btn ghost" onClick={() => setSt({ stuck: [], gone: [] })}>Reset</button>
        </div>
        <div className="t54-meter" role="progressbar" aria-valuemin={0} aria-valuemax={8} aria-valuenow={st.gone.length}><i style={{ width: `${(st.gone.length / 8) * 100}%` }} /></div>
        <p className="t54-hint">Nails in tray: {st.gone.length} / 8 · Sawdust picked up: 0</p>
        {st.gone.length === 8 && <div className="t54-callout good" role="status"><b>All nails collected</b>Only iron is attracted. Sawdust is not magnetic, so it stays behind.</div>}
      </div>
    </section>
  );
}

/* ---------- slide 5 · sublimation (Activity 5.7) ---------- */
const PARTS = [["Tripod stand", "🔺"], ["Wire gauze", "▦"], ["China dish with camphor + sand", "🥣"], ["Inverted funnel + cotton plug", "🔻"], ["Burner", "🔥"]];
const ORDER = [0,1,2,3,4];
const MSG = ["Tripod ready. Place the wire gauze on it.", "Gauze in place. Put the china dish with the camphor and sand on it.", "Dish set. Invert the glass funnel over the dish, with a cotton plug in its nozzle.", "Funnel set. Now place and light the burner under the gauze.", "Burner lit. Heat gently for 5 minutes."];
function Sublime() {
  const [b, setB] = useState(0);
  const [h, setH] = useState(0);
  const [cool, setCool] = useState(false);
  const [f, setF] = useState(null);
  const place = (k) => {
    if (k === b) { setB(b + 1); setF({ ok: true, msg: MSG[b] }); }
    else setF({ ok: false, msg: "Not yet. Build from the bottom up: stand, gauze, dish, funnel, then the burner." });
  };
  const dep = useMemo(() => Array.from({ length: 20 }, (_, i) => {
    const t = 0.12 + (Math.floor(i / 2) / 10) * 0.8;
    return i % 2 === 0 ? [104 - 42 * t + 3, 32 + 72 * t] : [116 + 42 * t - 3, 32 + 72 * t];
  }), []);
  const cam = Array.from({ length: 14 }, (_, i) => ({ x: 78 + rnd(i + 5) * 64, y: 113 + rnd(i + 40) * 11 }));
  const left = 14 - Math.round((h * 14) / 5);
  return (
    <section className="t54-section">
      <h2>Sublimation: separating camphor from sand</h2>
            <div className="t54-callout">
        Another way to separate solids. A magnet only works when one solid is magnetic. Now let us explore another technique for solid-solid mixtures, which uses a different property: whether a solid turns straight into vapour on heating.
      </div>
      <p>Set up Activity 5.7 yourself. Pick the apparatus in the right order, then heat the dish.</p>
      <div className="t54-callout">
  <b>Sublimation and deposition</b>
  When camphor is heated (below its melting point), it changes directly from a solid to a vapour without becoming a liquid. This is called <span className="t54-term">sublimation</span>. On cooling, the vapour changes back into a solid without becoming a liquid. This is called <span className="t54-term">deposition</span>.
</div>
      <div className="t54-lab">
        <div className="t54-tank">
          <svg className="t54-svg" viewBox="0 0 300 230" role="img" aria-label="Sublimation apparatus">
  <defs>
    <clipPath id="t54-dish"><path d="M70 110 H150 C148 124 138 128 124 128 H96 C82 128 72 124 70 110 Z" /></clipPath>
    <pattern id="t54-mesh" width="6" height="4" patternUnits="userSpaceOnUse">
      <path d="M0 0 H6 M0 0 V4" stroke="#cbd5e1" strokeWidth="0.8" />
    </pattern>
  </defs>

  {/* table */}
  <rect x="6" y="214" width="288" height="3" fill="rgba(230,240,247,.25)" />

  {/* tripod: legs + ring */}
  {b >= 1 && (
    <g>
      <g stroke="#e6f0f7" strokeWidth="3.5" strokeLinecap="round">
        <line x1="62" y1="136" x2="40" y2="212" />
        <line x1="158" y1="136" x2="180" y2="212" />
      </g>
      <rect x="54" y="132" width="112" height="5" rx="2.5" fill="#94a3b8" />
    </g>
  )}

  {/* wire gauze with mesh */}
  {b >= 2 && (
    <g>
      <rect x="58" y="128" width="104" height="4" rx="1" fill="#94a3b8" />
      <rect x="78" y="128" width="64" height="4" fill="url(#t54-mesh)" />
    </g>
  )}

  {/* china dish: opens upward, sand inside, camphor on top */}
  {b >= 3 && (
    <g>
      <path d="M70 110 H150 C148 124 138 128 124 128 H96 C82 128 72 124 70 110 Z" fill="rgba(230,240,247,.14)" />
      <g clipPath="url(#t54-dish)">
        <path d="M70 116 H150 V130 H70 Z" fill="#d9b77e" />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={76 + rnd(i + 9) * 68} cy={118 + rnd(i + 31) * 8} r="0.9" fill="#b8924f" />)}
      </g>
      <path d="M70 110 H150 C148 124 138 128 124 128 H96 C82 128 72 124 70 110 Z" fill="none" stroke="#e6f0f7" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="66" y="108" width="88" height="4" rx="2" fill="#e6f0f7" />
      {cam.map((c, i) => <circle key={i} className="t54-p" cx={80 + (c.x - 78) * 0.98} cy={111 + (c.y - 113) * 0.4} r="2.6" fill="#fff" opacity={i < left ? 1 : 0} />)}
    </g>
  )}

  {/* inverted glass funnel (wide mouth down) + cotton plug */}
  {b >= 4 && (
    <g>
      <path className="t54-glass" d="M104 32 H116 L158 106 H62 Z" />
      <rect x="59" y="104" width="102" height="3" rx="1.5" fill="#e6f0f7" />
      <rect x="104" y="18" width="12" height="14" fill="none" stroke="#e6f0f7" strokeWidth="2.5" />
      <g fill="#f1f5f9"><circle cx="107" cy="18" r="5" /><circle cx="113" cy="17" r="5" /><circle cx="110" cy="13" r="5" /></g>
      {dep.map(([cx, cy], i) => <circle key={i} className="t54-p" cx={cx} cy={cy} r="2.2" fill="#fff" opacity={i < h * 4 ? 1 : 0} />)}
    </g>
  )}

  {/* rising vapour */}
  {b >= 3 && h > 0 && !cool && [0, 1, 2, 3, 4].map((i) => <circle key={i} className="t54-vap" cx={84 + i * 13} cy="106" r="2" fill="#fff" style={{ animationDelay: `${i * 0.4}s` }} />)}

  {/* burner, flame touching the gauze */}
  {b >= 5 && (
    <g>
      <ellipse cx="110" cy="210" rx="24" ry="5" fill="#475569" />
      <rect x="100" y="190" width="20" height="20" rx="3" fill="#64748b" />
      <rect x="106" y="170" width="8" height="20" fill="#94a3b8" />
      {!cool && (
        <g>
          <path className="t54-flame" d="M110 172 C97 158 104 150 110 140 C116 150 123 158 110 172 Z" fill="#f5b82e" />
          <path d="M110 172 C104 164 107 158 110 152 C113 158 116 164 110 172 Z" fill="#5bb2ea" opacity=".85" />
        </g>
      )}
    </g>
  )}

  {/* labels (appear as parts are placed) */}
  <g fontSize="9">
    {b >= 4 && (<g><line x1="124" y1="15" x2="176" y2="15" stroke="#94a3b8" strokeWidth=".8" /><text x="180" y="18">Cotton plug</text></g>)}
    {b >= 4 && (<g><line x1="136" y1="66" x2="176" y2="66" stroke="#94a3b8" strokeWidth=".8" /><text x="180" y="69">Glass funnel</text></g>)}
    {b >= 3 && (<g><line x1="152" y1="118" x2="176" y2="118" stroke="#94a3b8" strokeWidth=".8" /><text x="180" y="116">China dish with</text><text x="180" y="127">camphor + sand</text></g>)}
    {b >= 2 && (<g><line x1="162" y1="130" x2="176" y2="142" stroke="#94a3b8" strokeWidth=".8" /><text x="180" y="146">Wire gauze</text></g>)}
    {b >= 1 && (<g><line x1="172" y1="180" x2="198" y2="180" stroke="#94a3b8" strokeWidth=".8" /><text x="202" y="183">Tripod stand</text></g>)}
    {b >= 5 && (<g><line x1="120" y1="202" x2="176" y2="202" stroke="#94a3b8" strokeWidth=".8" /><text x="180" y="205">Burner</text></g>)}
  </g>
</svg>
        </div>
        {b < 5 ? (
          <div className="t54-shelf">
            {ORDER.map((k) => (
              <button key={k} className={`t54-tool ${k < b ? "is-on" : ""}`} disabled={k < b} onClick={() => place(k)}>
                <span aria-hidden="true">{PARTS[k][1]}</span>{PARTS[k][0]}
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="t54-meter" role="progressbar" aria-valuemin={0} aria-valuemax={5} aria-valuenow={h}><i style={{ width: `${(h / 5) * 100}%` }} /></div>
            <p className="t54-hint">Heated for {h} / 5 minutes</p>
            <div className="t54-btns">
              <button className="t54-btn" disabled={h >= 5 || cool} onClick={() => { setH(h + 1); setF({ ok: true, msg: "Camphor turns straight into vapour without melting. Watch the funnel wall." }); }}>Heat 1 minute</button>
              <button className="t54-btn ghost" disabled={h < 1 || cool} onClick={() => { setCool(true); setF({ ok: true, msg: "Vapours cool on the funnel wall and turn back into solid camphor." }); }}>Remove flame</button>
              <button className="t54-btn ghost" onClick={() => { setB(0); setH(0); setCool(false); setF(null); }}>Reset</button>
            </div>
          </>
        )}
        <Fb f={f} />
        {cool && h > 0 && (
          <div className="t54-callout good" role="status">
            <b>Sublimation, then deposition</b>Solid camphor changed directly to vapour (sublimation). On cooling it changed directly back to solid (deposition). Sand does not sublime, so it stays in the dish.
          </div>
        )}
        {cool && h > 0 && (
  <div className="t54-callout">
    <b>Other sublimable substances</b>
    Camphor separates from sand because sand does not sublime on heating. You can also use naphthalene in place of camphor. Solid carbon dioxide, called dry ice and used for ice cream storage, also sublimes.
  </div>
)}
      </div>
      <Quiz n={1} q="Is sublimation different from evaporation?" ans={0}
        opts={["Yes. Sublimation skips the liquid state, evaporation starts from a liquid", "No. They are the same", "Yes. Evaporation needs no heat", "No. Both start from a solid"]}
        why="Sublimation goes solid to vapour directly. Evaporation turns a liquid into vapour." />
    </section>
  );
}

/* ---------- slide 6 · alloys ---------- */
const ALLOYS = { Brass: ["Copper", "Zinc"], Bronze: ["Copper", "Tin"] };
function Alloy() {
  const [kind, setKind] = useState("Brass");
  const [cu, setCu] = useState(5);
  const [melt, setMelt] = useState(false);
  const [f, setF] = useState(null);
  const [m1, m2] = ALLOYS[kind];
  const a = cu * 10;
  const choose = (k) => { setKind(k); setMelt(false); setF(null); };
  const go = () => {
    if (a === 80) { setMelt(true); setF({ ok: true, msg: `${kind} is made. The cooled solid looks like one uniform metal: a homogeneous mixture.` }); }
    else { setMelt(false); setF({ ok: false, msg: `That is not ${kind}. It needs about 80% copper and 20% ${m2.toLowerCase()}.` }); }
  };
  return (
    <section className="t54-section">
      <h2>Alloys: mixing metals</h2>
      <p>Metals do not dissolve in each other at room temperature. Melt them together and they form an alloy. Make brass or bronze with the right ratio.</p>
      <div className="t54-lab">
        <div className="t54-btns">
          {Object.keys(ALLOYS).map((k) => <button key={k} className={`t54-chip ${kind === k ? "is-on" : ""}`} aria-pressed={kind === k} onClick={() => choose(k)}>{k}</button>)}
        </div>
        <Step l={`${m1} share`} v={cu} set={(v) => { setCu(v); setMelt(false); setF(null); }} min={1} max={9} fmt={(v) => `${v * 10}%`} />
        <div className={`t54-split ${melt ? "melted" : ""}`} role="img" aria-label={`${a}% ${m1}, ${100 - a}% ${m2}`}>
          <span className="s" style={{ flexGrow: melt ? 1 : a }}>{melt ? `${kind}: one uniform solid` : `${m1} ${a}%`}</span>
          {!melt && <span className="w" style={{ flexGrow: 100 - a }}>{m2} {100 - a}%</span>}
        </div>
        <div className="t54-btns">
          <button className="t54-btn" onClick={go}>Melt and cool</button>
        </div>
        <Fb f={f} />
        <p className="t54-hint">Stainless steel is also an alloy. Check the parts of it:</p>
        <div className="t54-needs">
          {["Iron (main part)", "Carbon 0.03 to 0.8%", "Chromium 16 to 18%", "Nickel 10 to 14%", "Molybdenum 2 to 3%"].map((t) => <span key={t} className="t54-need ok">{t}</span>)}
        </div>
      </div>
      <Quiz n={2} q="Can physical methods separate the components of an alloy?" ans={1}
        opts={["Yes, by filtering", "No, it behaves like a single material", "Yes, with a magnet always", "Only by decantation"]}
        why="An alloy is a homogeneous mixture, so physical methods cannot separate its parts." />
    </section>
  );
}

/* ---------- slide 7 · suspension & filtration ---------- */
function Suspension() {
  const [st, setSt] = useState(0);
  const P = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ big: i % 3 !== 0, a: rnd(i + 1), b: rnd(i + 77) })), []);
  const pos = (p) => {
    if (st === 0) return [26 + p.a * 72, 84 + p.b * 90, p.big ? 3.4 : 1.6];
    if (st === 1) return p.big ? [26 + p.a * 72, 170 + p.b * 8, 3.4] : [26 + p.a * 72, 84 + p.b * 90, 1.6];
    return p.big ? [168 + p.a * 24, 84 + p.b * 8, 3.4] : [152 + p.a * 56, 166 + p.b * 18, 1.6];
  };
  const MS = ["Stirred muddy water. The soil particles are spread through the water.", "Heavy particles settle at the bottom. The water above still looks cloudy.", "Filter paper caught the large particles, but the filtrate is still cloudy. Tiny particles pass through."];
  return (
    <section className="t54-section">
      <h2>Suspensions: how to separate mud from water</h2>
      <p>The particles of a suspension are bigger than those of a solution, and visible. Stir, wait and filter the muddy water yourself.</p>
      <div className="t54-callout">
  <b>What is a suspension?</b>
  In a mixture like sand or mud in water, the solid particles do not dissolve. They stay spread throughout the water for a while. Heterogeneous mixtures like this are called <span className="t54-term">suspensions</span>.
</div>
      <div className="t54-lab">
        <div className="t54-tank">
          <svg className="t54-svg" viewBox="0 0 280 200" role="img" aria-label="Muddy water settling and passing through filter paper">
            <rect className="t54-liq" x="21" y="78" width="82" height="104" fill={MUD} opacity={st < 2 ? 1 : 0} style={{ transition: "opacity .6s" }} />
            <rect className="t54-liq" x="147" y="160" width="66" height="28" fill={MUD} opacity={st === 2 ? 0.5 : 0} style={{ transition: "opacity .6s" }} />
            {P.map((p, i) => { const [cx, cy, r] = pos(p); return <circle key={i} className="t54-p" cx={cx} cy={cy} r={r} fill="#8b6b3f" />; })}
            <path className="t54-glass" d={bk(20, 64, 84, 118)} />
            <path className="t54-glass" d="M146 56 H214 L186 104 H174 Z" />
            <path d={bk(146, 126, 68, 62)} className="t54-glass" transform="translate(0 0)" />
            <text x="62" y="58" textAnchor="middle">Muddy water</text>
            <text x="180" y="50" textAnchor="middle">Filter</text>
          </svg>
        </div>
        <div className="t54-btns">
          <button className="t54-btn" disabled={st === 2} onClick={() => setSt(0)}>Stir</button>
          <button className="t54-btn" disabled={st !== 0} onClick={() => setSt(1)}>Let it settle</button>
          <button className="t54-btn" disabled={st === 2} onClick={() => setSt(2)}>Pour through filter</button>
          <button className="t54-btn ghost" onClick={() => setSt(0)}>Reset</button>
        </div>
        <div className="t54-feedback correct" role="status">{MS[st]}</div>
        {st === 2 && <div className="t54-callout t54-red"><b>Filtration is not enough here</b>To clean tiny particles we use centrifugation or coagulation. Try both next.</div>}
      </div>
    </section>
  );
}

/* ---------- slide 8 · centrifugation ---------- */
const LV = ["Off", "Slow", "Fast", "Very fast"];
const ANG = [0, 35, 70, 90];
function Tube({ px, py, sign, sep, ang, parts }) {
  return (
    <g transform={`translate(${px} ${py})`}>
      <g style={{ transform: `rotate(${sign * ang}deg)`, transformOrigin: "0 0", transition: "transform .6s ease-in-out" }}>
        <rect x="-10" y="0" width="20" height="78" rx="9" fill="rgba(245,200,70,.5)" />
        {parts.map((p, i) => (
          <circle key={i} className="t54-p" r={p.r} fill={p.c}
            cx={p.x0 + (p.x1 - p.x0) * sep} cy={p.y0 + (p.y1 - p.y0) * sep} />
        ))}
        <path d="M-10 0 V69 a10 9 0 0 0 20 0 V0" fill="none" stroke="#e6f0f7" strokeWidth="2.5" />
        <rect x="-12" y="-4" width="24" height="6" rx="2" fill="#e6f0f7" />
      </g>
    </g>
  );
}

function Centri() {
  const [lv, setLv] = useState(0);
  const [sep, setSep] = useState(0);
  useEffect(() => {
    if (lv === 0) return;
    const id = setInterval(() => setSep((s) => Math.min(1, s + 0.015 * lv)), 120);
    return () => clearInterval(id);
  }, [lv]);
  const parts = useMemo(() => Array.from({ length: 24 }, (_, i) => {
    const rbc = i < 15, wbc = i >= 15 && i < 20;
    const x0 = -6 + rnd(i + 1) * 12, y0 = 10 + rnd(i + 40) * 56;
    if (rbc) return { r: 3.4, c: "#e0483a", x0, y0, x1: -6 + (i % 4) * 4, y1: 70 - Math.floor(i / 4) * 6 };
    if (wbc) return { r: 2.6, c: "#f8fafc", x0, y0, x1: -5 + (i % 5) * 2.6, y1: 46 };
    return { r: 1.4, c: "#fde68a", x0, y0, x1: -4 + (i % 3) * 4, y1: 41 };
  }), []);
  const ang = ANG[lv], done = sep >= 1;
  const spinDur = lv === 1 ? "2s" : lv === 2 ? "1s" : "0.5s";
  return (
    <section className="t54-section">
      <h2>Centrifugation: spinning to separate</h2>
      <p>Spin the blood sample. When the tubes swing outward, the heavier particles are pushed to the bottom, away from the centre.</p>
      <div className="t54-callout">
  <b>Centrifugation</b>
  Spinning a mixture in a tube at high speed is called <span className="t54-term">centrifugation</span>. During spinning, the tubes become horizontal. The <span className="t54-term">centrifugal force</span> (the outward force on a body moving in a circle) pushes the heavier particles outwards, where they settle at the bottom of the tube. The lighter liquid stays at the top.
</div>
      <div className="t54-lab">
        <div className="t54-tank">
          <svg className="t54-svg" viewBox="0 0 300 230" role="img" aria-label="Centrifuge with two blood sample tubes">
            {/* table */}
            <rect x="10" y="196" width="280" height="3" fill="rgba(230,240,247,.25)" />

            {/* motor body + base */}
            <path d="M132 78 H168 L176 170 H124 Z" fill="#64748b" />
            <rect x="140" y="92" width="20" height="6" rx="3" fill="#94a3b8" />
            <rect x="140" y="104" width="20" height="6" rx="3" fill="#94a3b8" />
            <rect x="104" y="170" width="92" height="22" rx="6" fill="#475569" />
            <circle cx="178" cy="181" r="4" fill={lv > 0 ? "#4ade80" : "#94a3b8"} />

            {/* spinning ring shows the motion */}
            {lv > 0 && (
              <circle key={lv} cx="150" cy="70" r="60" fill="none" stroke="rgba(230,240,247,.35)" strokeWidth="1.5" strokeDasharray="6 8">
                <animateTransform attributeName="transform" type="rotate" from="0 150 70" to="360 150 70" dur={spinDur} repeatCount="indefinite" />
              </circle>
            )}

            {/* rotor arm and hub */}
            <line x1="90" y1="70" x2="210" y2="70" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
            <circle cx="150" cy="70" r="11" fill="#f5b82e" />
            <circle cx="150" cy="70" r="4" fill="#92651a" />

            {/* tubes */}
            <Tube px={90} py={70} sign={1} sep={sep} ang={ang} parts={parts} />
            <Tube px={210} py={70} sign={-1} sep={sep} ang={ang} parts={parts} />

            <text x="150" y="220" textAnchor="middle">Speed: {LV[lv]}</text>
          </svg>
        </div>
        <Step l="Spin speed" v={lv} set={setLv} min={0} max={3} fmt={(v) => LV[v]} />
        <div className="t54-meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(sep * 100)}><i style={{ width: `${sep * 100}%` }} /></div>
        <p className="t54-hint">Separation: {Math.round(sep * 100)}%. Two tubes are spun together so the rotor stays balanced.</p>
        <div className="t54-btns"><button className="t54-btn ghost" onClick={() => { setLv(0); setSep(0); }}>Reset</button></div>
        <div className="t54-pgrid">
          <span className="t54-key"><i style={{ background: "#fde68a" }} />Plasma and platelets (top)</span>
          <span className="t54-key"><i style={{ background: "#f8fafc" }} />White blood cells</span>
          <span className="t54-key"><i style={{ background: "#e0483a" }} />Red blood cells (bottom)</span>
        </div>
        {done && <div className="t54-callout good" role="status"><b>Blood separated into layers</b>Red blood cells are heaviest and settle at the bottom, while the lighter plasma stays on top. Donated blood is separated this way and stored safely.</div>}
        {!done && lv === 0 && <p className="t54-hint">Increase the speed to begin.</p>}
      </div>
      <div className="t54-callout">
        <b>Activity 5.8: make a model</b>A paperfuge is a hand-powered centrifuge made of a cardboard disc and thread. It spins samples fast enough to help find diseases like malaria in remote areas.
      </div>
    </section>
  );
}

/* ---------- slide 9 · coagulation ---------- */
function Coag() {
  const [st, setSt] = useState(0);
  const P = useMemo(() => Array.from({ length: 28 }, (_, i) => ({ a: rnd(i + 3), b: rnd(i + 90), c: i % 4, j: rnd(i + 200), k: rnd(i + 300) })), []);
  const CX = [44, 66, 88, 110];
  const CY = [96, 124, 106, 134];
  const pos = (p) => {
    if (st < 2) return [26 + p.a * 86, 84 + p.b * 90, 1.8];
    if (st === 2) return [CX[p.c] + (p.j - 0.5) * 12, CY[p.c] + (p.k - 0.5) * 12, 3.4];
    return [CX[p.c] + (p.j - 0.5) * 12, 168 + (p.k - 0.5) * 7, 3.4];
  };
  const steps = ["Add alum (fitkari)", "Stir gently", "Let flocs settle", "Decant clear water"];
  const MS = ["Muddy water with very fine particles. They do not settle on their own.", "Alum crystals drop into the water.", "The alum makes the fine particles clump together into larger flocs. This is coagulation.", "The heavy clumps settle by gravity. This is sedimentation.", "The clear water is poured off (decanted). You could also filter it."];
  return (
    <section className="t54-section">
      <h2>Coagulation: clumping fine particles</h2>
      <p>Perform the steps in order. Alum is a coagulant: it helps tiny particles stick together.</p>
      <div className="t54-callout">
        <b>Alum and coagulation</b>
        Alum (fitkari) is a white crystalline chemical often used in water purification. It makes the fine suspended particles clump together. This process is called <span className="t54-term">coagulation</span>, and alum is said to act as a <span className="t54-term">coagulant</span>.
      </div>
      <div className="t54-lab">
        <div className="t54-tank">
          <svg className="t54-svg" viewBox="0 0 280 206" role="img" aria-label="Muddy water treated with alum">
            {/* table */}
            <rect x="6" y="184" width="268" height="3" fill="rgba(230,240,247,.25)" />

            {/* beaker 1 (tilts when decanting) */}
            <g style={{ transform: st >= 4 ? "rotate(18deg)" : "rotate(0deg)", transformOrigin: "120px 182px", transition: "transform .8s ease-in-out" }}>
              <rect className="t54-liq" x="21" y="78" width="98" height="104" fill={st < 3 ? MUD : SKY} opacity={st < 4 ? 1 : 0} style={{ transition: "opacity 1.2s, fill .8s" }} />
              {st >= 2 && CX.map((x, c) => (
                <circle key={c} className="t54-p" cx={x} cy={st === 2 ? CY[c] : 168} r="13" fill="rgba(190,150,100,.28)" />
              ))}
              {P.map((p, i) => { const [cx, cy, r] = pos(p); return <circle key={i} className="t54-p" cx={cx} cy={cy} r={r} fill="#8b6b3f" />; })}
              <path className="t54-glass" d={bk(20, 64, 100, 118)} />
            </g>

            {/* beaker 2 */}
            <rect className="t54-liq" x="167" y="130" width="86" height="52" fill={SKY} opacity={st >= 4 ? 1 : 0} style={{ transition: "opacity 1.4s .5s" }} />
            <path className="t54-glass" d={bk(166, 110, 88, 72)} />

            {/* alum crystals falling */}
            {st === 1 && (
              <g>
                <text x="70" y="24" textAnchor="middle">Alum (fitkari)</text>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <rect key={i} x={38 + i * 11} y="36" width="5" height="5" rx="1" fill="#fff">
                    <animate attributeName="y" from="36" to="130" dur={`${1.3 + i * 0.15}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;1;0" dur={`${1.3 + i * 0.15}s`} repeatCount="indefinite" />
                  </rect>
                ))}
              </g>
            )}

            {/* stirring rod */}
            {st === 2 && (
              <line x1="95" y1="48" x2="72" y2="168" stroke="#e6f0f7" strokeWidth="3" strokeLinecap="round">
                <animateTransform attributeName="transform" type="rotate" values="-9 95 48;9 95 48;-9 95 48" dur="0.9s" repeatCount="indefinite" />
              </line>
            )}

            {/* pouring stream */}
            {st >= 4 && (
              <path d="M158 74 Q196 76 206 128" fill="none" stroke={SKY} strokeWidth="3" strokeLinecap="round" strokeDasharray="6 4">
                <animate attributeName="stroke-dashoffset" from="20" to="0" dur="0.5s" repeatCount="indefinite" />
              </path>
            )}

            <text x="70" y="200" textAnchor="middle">{st < 3 ? "Muddy water" : st < 4 ? "Flocs settled" : "Flocs left behind"}</text>
            {st >= 4 && <text x="210" y="200" textAnchor="middle">Clear water</text>}
          </svg>
        </div>
        <div className="t54-btns t54-stepbtns">
          {steps.map((t, i) => (
            <button key={t} className={`t54-btn ${st === i ? "next-step" : ""}`} disabled={st !== i} onClick={() => setSt(i + 1)}>{i + 1}. {t}</button>
          ))}
        </div>
        <div className="t54-btns"><button className="t54-btn ghost" onClick={() => setSt(0)}>Reset</button></div>
        <div className="t54-feedback correct" role="status">{MS[st]}</div>
        {st >= 3 && (
          <div className="t54-callout good" role="status">
            <b>Sedimentation</b>
            The larger clumps formed by coagulation settle down by gravity. This is called <span className="t54-term">sedimentation</span>. The clear water can then be separated by <span className="t54-term">decantation</span> or <span className="t54-term">filtration</span>.
          </div>
        )}
      </div>
      <Quiz n={3} q="Which everyday process also uses coagulation?" ans={2}
        opts={["Melting ice", "Drying clothes", "Making paneer from milk with lemon juice", "Dissolving sugar in tea"]}
        why="Lemon juice or vinegar makes milk proteins clump together and form cheese (paneer)." />
    </section>
  );
}

/* ---------- slide 10 · colloids ---------- */
const SZ = [[0.5, "0.5 nm", 1.2], [5, "5 nm", 2], [100, "100 nm", 3.2], [1000, "1000 nm", 4.6], [5000, "5000 nm", 7]];
function Colloid() {
  const [k, setK] = useState(0);
  const [stood, setStood] = useState(false);
  const [nm, , r] = SZ[k];
  const type = nm < 1 ? "Solution" : nm <= 1000 ? "Colloid" : "Suspension";
  const P = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ a: rnd(i + 11), b: rnd(i + 55) })), []);
  const fill = type === "Solution" ? "rgba(91,178,234,.3)" : type === "Colloid" ? "rgba(240,240,245,.55)" : "rgba(160,125,85,.35)";
  const dot = type === "Solution" ? "#f5b82e" : type === "Colloid" ? "#ffffff" : "#8b6b3f";
  const settle = stood && type === "Suspension";
  const items = [
    { t: "Milk", a: "Colloid", why: "Milk particles stay evenly spread and do not settle." },
    { t: "Tomato sauce", a: "Colloid", why: "Tomato sauce is a colloid." },
    { t: "Ice cream", a: "Colloid", why: "Ice cream is a colloid." },
    { t: "Blood", a: "Colloid", why: "Blood is neither a solution nor a true suspension. It is a colloid." },
    { t: "Salt dissolved in water", a: "Solution", why: "Particles are smaller than 1 nm." },
    { t: "Sand stirred in water", a: "Suspension", why: "Large particles settle if left alone." },
  ];
  return (
    <section className="t54-section">
      <h2>Colloids: between solutions and suspensions</h2>
      <p>Change the particle size, then let the beaker stand. The size decides what kind of mixture you get.</p>
      <div className="t54-lab">
        <Step l="Particle size" v={k} set={(v) => { setK(v); setStood(false); }} min={0} max={4} fmt={(v) => SZ[v][1]} />
        <div className="t54-tank">
          <svg className="t54-svg" viewBox="0 0 200 180" role="img" aria-label={`Beaker with ${type.toLowerCase()} particles`}>
            <rect className="t54-liq" x="51" y="40" width="98" height="120" fill={fill} />
            {P.map((p, i) => <circle key={i} className="t54-p" cx={58 + p.a * 84} cy={settle ? 150 - (i % 3) * r * 1.2 - p.b * 4 : 48 + p.b * 104} r={r} fill={dot} />)}
            <path className="t54-glass" d={bk(50, 30, 100, 130)} />
          </svg>
        </div>
        <div className="t54-btns">
          <button className="t54-btn" disabled={stood} onClick={() => setStood(true)}>Let it stand</button>
          <button className="t54-btn ghost" disabled={!stood} onClick={() => setStood(false)}>Stir again</button>
        </div>
        <div className="t54-readout" role="status">
          <div>{type}<small>{type === "Solution" ? "Smaller than 1 nm" : type === "Colloid" ? "1 to 1000 nm" : "Larger than 1000 nm"}</small></div>
          <div>{type === "Suspension" ? "Visible" : "Not visible"}<small>to the naked eye</small></div>
          <div>{settle ? "Settles" : stood ? "Stays spread" : "Evenly spread"}<small>{stood ? "after standing" : "right now"}</small></div>
        </div>
      </div>
      <SorterList items={items} options={["Solution", "Colloid", "Suspension"]} title="Classify" start={4} />
    </section>
  );
}

/* ---------- slide 11 · choose the technique ---------- */
/* ---------- slide 11 · flow chart of the module ---------- */
const FLOW = [
  { head: "Two immiscible liquids", eg: "Mustard oil + water", clue: "They form layers because their densities differ.", tech: [
    { n: "Separating funnel", d: "Let the layers settle, then drain the lower liquid." },
  ]},
  { head: "Solid + solid", eg: "Iron nails + sawdust, camphor + sand", clue: "Use a property of one of the solids.", tech: [
    { n: "Magnet", d: "One solid is magnetic." },
    { n: "Sublimation", d: "One solid turns straight into vapour on heating." },
  ]},
  { head: "Suspension", eg: "Sand or mud in water", clue: "Large, visible particles that settle.", tech: [
    { n: "Settling + decantation", d: "Let it settle, then pour off the liquid." },
    { n: "Filtration", d: "Filter paper catches the large particles." },
    { n: "Centrifugation", d: "Spinning pushes heavy particles to the bottom." },
    { n: "Coagulation", d: "Alum clumps very fine particles so they settle." },
  ]},
  { head: "Colloid", eg: "Milk", clue: "Tiny particles (1 to 1000 nm) that stay spread out.", tech: [
    { n: "Centrifugation", d: "Spinning separates the heavier parts, like blood cells from plasma." },
  ]},
];

const HOMO = [
  { head: "Solid dissolved in a liquid", eg: "Salt in water", clue: "The solid dissolves, so a filter cannot catch it.", tech: [
    { n: "Evaporation", d: "Heat gently. The water turns to vapour and the solid is left behind." },
  ]},
  { head: "Two miscible liquids", eg: "Alcohol + water", clue: "They mix completely but boil at different temperatures.", tech: [
    { n: "Fractional Distillation", d: "The liquid with the lower boiling point vaporises first. Cool the vapour to collect it." },
  ]},
  { head: "Alloy", eg: "Brass, bronze, stainless steel", clue: "Metals melted together into one uniform solid.", tech: [
    { n: "No physical method", d: "It behaves like a single material, so its parts cannot be separated physically." },
  ]},
];

const Arrow = () => <div className="t54-fl-arrow" aria-hidden="true"><span /></div>;

function Pick() {
  const [br, setBr] = useState(null);
  const data = br === "homo" ? HOMO : FLOW;
  const isHomo = br === "homo";
  return (
    <section className="t54-section">
      <h2>Summary: separating mixtures</h2>
      <p>Tap <b>Homogeneous</b> or <b>Heterogeneous</b> to follow the arrows to the techniques.</p>
      <div className="t54-flow">
        <div className="t54-fl-node root" style={{ "--i": 0 }}>Mixture</div>
        <Arrow />
        <div className="t54-fl-row two">
          <button type="button" aria-pressed={isHomo} className={`t54-fl-node homo t54-fl-tap ${isHomo ? "sel" : ""} ${!br ? "hint" : ""}`} style={{ "--i": 1 }} onClick={() => setBr("homo")}>
            <b>Homogeneous</b>
            <small>Uniform. Parts cannot be seen. Examples: salt in water, gas mixtures, alloys.</small>
          </button>
          <button type="button" aria-pressed={br === "hetero"} className={`t54-fl-node hetero t54-fl-tap ${br === "hetero" ? "sel" : ""} ${!br ? "hint" : ""}`} style={{ "--i": 2 }} onClick={() => setBr("hetero")}>
            <b>Heterogeneous</b>
            <small>Not uniform. Parts can be seen or are spread unevenly.</small>
          </button>
        </div>

        {br && (
          <div className="t54-flow" key={br}>
            <Arrow />
            <div className={`t54-fl-banner ${isHomo ? "homo" : ""}`}>
              {isHomo ? "Techniques for homogeneous mixtures" : "Techniques for heterogeneous mixtures"}
            </div>
            <div className="t54-fl-cols">
              {data.map((c, k) => (
                <div key={c.head} className="t54-fl-col">
                  <div className="t54-fl-node type" style={{ "--i": 1 + k }}>
                    <b>{c.head}</b>
                    <small>{c.eg}</small>
                  </div>
                  <div className="t54-fl-clue" style={{ "--i": 1 + k }}>{c.clue}</div>
                  <Arrow />
                  {c.tech.map((t, j) => (
                    <div key={t.n} className="t54-fl-node tech" style={{ "--i": 4 + k + j }}>
                      <span className={`t54-badge ${isHomo ? "h" : "n"}`}>{isHomo ? "Homogeneous" : "Heterogeneous"}</span>
                      <b>{t.n}</b>
                      <small>{t.d}</small>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="t54-callout good" style={{ marginTop: 14, width: "100%" }}>
              <b>Key idea</b>
              Pick the technique that uses a property that is different in the two components: density, magnetism, ability to sublime, boiling point or particle size.
            </div>
          </div>
        )}
        {!br && <p className="t54-hint">Tap one of the two boxes above.</p>}
      </div>
    </section>
  );
}

/* ---------- shell ---------- */
const SL = [
  { tag: "5.4", title: "5.4 How can we separate heterogeneous mixtures?", sub: "Start by spotting which mixtures are not uniform.", C: S1 },
  { tag: "5.4.1", title: "Two immiscible liquids", sub: "Activity 5.6: separating funnel", C: Funnel },
  { tag: "5.4.1", title: "Why layers form", sub: "Density decides who floats", C: Density },
  { tag: "5.4.1", title: "Solid from solid with a magnet", sub: "Iron nails and sawdust", C: Magnet },
  { tag: "5.4.2", title: "Sublimation", sub: "Activity 5.7: camphor and sand", C: Sublime },
  { tag: "5.4.2", title: "Alloys", sub: "Metals melted into one uniform material", C: Alloy },
  { tag: "5.4.3", title: "Suspensions", sub: "Settling and filtration", C: Suspension },
  { tag: "5.4.3", title: "A. Centrifugation", sub: "Spin to separate", C: Centri },
  { tag: "5.4.3", title: "B. Coagulation", sub: "Alum clumps fine particles", C: Coag },
  { tag: "5.4.4", title: "Colloids", sub: "Size decides the type of mixture", C: Colloid },
  { tag: "5.4", title: "Quick check", sub: "Pick the technique", C: Pick },
];

export default function Topic54() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (n) => { if (n < 0 || n >= SL.length) return; setDir(n > i ? 1 : -1); setI(n); };
  const S = SL[i], C = S.C;
  return (
    <div className="t54-page">
      <header className="t54-hero">
        <span className="t54-tag">{S.tag}</span>
        <h1>{S.title}</h1>
        <p>{S.sub}</p>
      </header>
      <nav className="t54-bars" aria-label="Slides">
        {SL.map((s, k) => <button key={k} className={`t54-bar ${k === i ? "now" : ""}`} aria-label={`Slide ${k + 1}: ${s.title}`} aria-current={k === i ? "step" : undefined} onClick={() => go(k)} />)}
      </nav>
      <main className="t54-slide" key={i} style={{ "--dir": dir }}><C /></main>
      <footer className="t54-footer">
        <button className="t54-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
        <span className="t54-hint">{i + 1} / {SL.length}</span>
        <button className="t54-btn" disabled={i === SL.length - 1} onClick={() => go(i + 1)}>Next</button>
      </footer>
    </div>
  );
}