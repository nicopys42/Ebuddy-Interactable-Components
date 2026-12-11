import { useState } from "react";


const BASE_ACID = 4; // "acid units" in 10 mL of dilute lemon juice
const WHITE = [255, 255, 255];
const RED = [224, 69, 58];
const PURPLE = [142, 91, 216];
const BLUE = [47, 95, 224];

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
const fmt = (n) => (Number.isInteger(+n.toFixed(1)) ? n.toFixed(0) : n.toFixed(1));

/* ---------------------------- icons -------------------------------- */
const ICONS = {
  flask: ["M9 3h6", "M10 3v6L5 19a1.5 1.5 0 0 0 1.4 2h11.2A1.5 1.5 0 0 0 19 19l-5-10V3", "M7.5 14h9"],
  list: ["M10 6h11", "M10 12h11", "M10 18h11", "M3 6l1.5 1.5L7 5", "M3 12l1.5 1.5L7 11", "M3 18l1.5 1.5L7 17"],
  eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z", "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],
  book: ["M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z", "M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"],
  thermo: ["M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"],
  reset: ["M3 12a9 9 0 1 0 3-6.7", "M3 4v5h5"],
  bulb: ["M9 18h6", "M10 21h4", "M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"],
  dropper: ["M18 2l4 4", "M15 5l4 4", "M13 7l4 4-9 9H4v-4z"],
  drop: ["M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"],
  drops: ["M8 4s4.5 5 4.5 8.5a4.5 4.5 0 0 1-9 0C3.5 9 8 4 8 4z", "M17 11s3 3.2 3 5.5a3 3 0 0 1-6 0c0-2.3 3-5.5 3-5.5z"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
};

function Icon({ name, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

/* ------------------------- chemistry model -------------------------- */
// net > 0  → acid in excess, net = 0 → neutral, net < 0 → base in excess
function derive({ litmus, lime, lemon }) {
  const net = BASE_ACID + lemon - lime;
  const phase = net > 0 ? "acid" : net === 0 ? "neutral" : "base";
  const volume = 10 + 0.1 * (litmus + lime + lemon);
  const neutralised = Math.min(lime, BASE_ACID + lemon);
  const temp = 25 + Math.min(3.5, neutralised * 0.5);
  return { net, phase, volume, temp, litmus, lime, lemon };
}

function indicatorColour(net) {
  if (net >= 2) return RED;
  if (net >= 0) return mix(PURPLE, RED, net / 2);
  if (net > -2) return mix(PURPLE, BLUE, -net / 2);
  return BLUE;
}

function liquidLook(s) {
  if (s.litmus > 0) {
    const c = indicatorColour(s.net);
    return { top: rgb(mix(c, WHITE, 0.32)), bottom: rgb(c), opacity: 0.92 };
  }
  if (s.net > 0) {
    return { top: "#fbf1ad", bottom: "#f1d75a", opacity: clamp(0.35 + s.net * 0.12, 0.4, 0.9) };
  }
  return { top: "#eef5fc", bottom: "#d3e5f6", opacity: 0.55 };
}

function statusInfo(s) {
  if (s.phase === "acid") {
    return {
      label: `Acidic (Lemon Juice + ${s.lime > 0 ? "Lime Water" : "Water"})`,
      dot: s.litmus > 0 ? "#e0453a" : "#f2b83b",
    };
  }
  if (s.phase === "neutral") {
    return { label: "Neutral (Salt + Water)", dot: s.litmus > 0 ? "#8e5bd8" : "#22a06b" };
  }
  return { label: "Basic (Excess Lime Water)", dot: "#2f5fe0" };
}

/* ------------------------------ data -------------------------------- */
const STEPS = [
  {
    title: "Observe Lemon Juice + Water",
    body: "Look at the test tube. It holds dilute lemon juice (a natural acid).",
  },
  {
    title: "Add Blue Litmus Solution",
    body: (
      <>
        Use the <b className="nr-c-blue">Blue Litmus</b> dropper. Acids turn blue litmus red.
      </>
    ),
  },
  {
    title: "Add Lime Water Drop by Drop",
    body: (
      <>
        Add <b className="nr-c-blue">Lime Water</b> (base) slowly until the red solution turns blue.
      </>
    ),
  },
  {
    title: "Add Lemon Juice Again",
    body: (
      <>
        Add <b className="nr-c-orange">Lemon Juice</b> drops to see the colour change back to red!
      </>
    ),
  },
];

const DROPPERS = [
  { id: "litmus", name: "Blue Litmus", sub: "Indicator", subClass: "blue", icon: "dropper", tile: "#3b5bdb", drip: "#3b5bdb" },
  { id: "lime", name: "Lime Water", sub: "Base • +1 Drop", subClass: "blue", icon: "drop", tile: "#4aa3e8", drip: "#9fd0f3" },
  { id: "lemon", name: "Lemon Juice", sub: "Acid • +1 Drop", subClass: "orange", icon: "drops", tile: "#e9a23b", drip: "#f1d34f" },
];

const INITIAL_NOTE = {
  id: "start",
  tone: "amber",
  title: "Lemon Juice + Water Ready",
  body: "The test tube holds 10 mL of dilute lemon juice. Lemon juice contains citric acid.",
};

const initialLab = () => ({
  litmus: 0,
  lime: 0,
  lemon: 0,
  selected: "litmus",
  everBlue: false,
  finished: false,
  animId: 0,
  bubbleId: 0,
  notes: [INITIAL_NOTE],
});

const TONE_DOT = {
  amber: "#f2b83b",
  red: "#e0453a",
  purple: "#8e5bd8",
  blue: "#2f5fe0",
  green: "#22a06b",
};

/* ------------------------------ tube geometry ----------------------- */
const CX = 226;
const OUTER = "M195 118 V270 A31 31 0 0 0 257 270 V118 Z";
const INNER = "M199 122 V270 A27 27 0 0 0 253 270 V122 Z";
const surfaceY = (vol) => 277 - clamp(vol, 0, 19) * 5.6;
const TIP_Y = 108;

/* ------------------------------ component --------------------------- */
export default function NeutralisationReaction() {
  const [lab, setLab] = useState(initialLab);

  const s = derive(lab);
  const look = liquidLook(s);
  const status = statusInfo(s);
  const top = surfaceY(s.volume);
  const selectedDropper = DROPPERS.find((d) => d.id === lab.selected);

  const done = [true, lab.litmus > 0, lab.everBlue, lab.finished];
  const progress = done.filter(Boolean).length;
  const activeIdx = done.findIndex((d) => !d);

  const phPos = clamp(0.5 - s.net * 0.09, 0.05, 0.95) * 100;

  function addDrop(type) {
    setLab((prev) => {
      const next = { ...prev, [type]: prev[type] + 1, selected: type, animId: prev.animId + 1 };
      const before = derive(prev);
      const after = derive(next);
      const fresh = [];
      const push = (tone, title, body) => fresh.push({ tone, title, body });

      // first-time notes
      if (type === "litmus" && prev.litmus === 0) {
        if (after.phase === "acid")
          push("red", "Litmus turns red", "Blue litmus turns red in an acid. This confirms that lemon juice is acidic.");
        else if (after.phase === "neutral")
          push("purple", "Litmus looks purple", "Acid and base are balanced, so the litmus is neither red nor blue.");
        else push("blue", "Litmus stays blue", "Blue litmus stays blue in a base, so this solution is basic.");
      }
      if (type === "lime" && prev.lime === 0) {
        push(
          "blue",
          "Lime water added",
          "Lime water is a base. It reacts with the citric acid and releases a little heat." +
            (next.litmus === 0 ? " Add blue litmus to see the colour change." : "")
        );
      }
      if (type === "lemon" && prev.lemon === 0) {
        push("amber", "Lemon juice added", "Lemon juice is an acid. It uses up the extra lime water.");
      }

      // phase change notes (only visible once litmus is in the tube)
      next.everBlue = prev.everBlue || (next.litmus > 0 && after.phase === "base");
      if (after.phase !== before.phase && prev.litmus > 0) {
        if (after.phase === "neutral") {
          push(
            "purple",
            "Neutral point reached",
            "Acid and base have cancelled each other. Salt and water form and heat is released. The litmus looks purple."
          );
        } else if (after.phase === "base") {
          push(
            "blue",
            prev.everBlue ? "Blue again" : "Solution turns blue",
            prev.everBlue
              ? "The base is back in excess, so the litmus turns blue."
              : "Lime water is now in excess. A base turns the red litmus back to blue."
          );
        } else if (after.phase === "acid") {
          push("red", "Acid is back", "The solution is acidic again, so the colour shifts toward red.");
        }
      }

      next.finished = prev.finished;
      if (!prev.finished && prev.everBlue && after.net >= 2 && next.litmus > 0) {
        next.finished = true;
        push(
          "green",
          "Back to red!",
          "Acid is in excess again, so the litmus is red. Adding the opposite chemical reverses the colour change."
        );
      }

      // bubbles when a base drop meets acid
      next.bubbleId = type === "lime" && before.net > 0 ? prev.bubbleId + 1 : prev.bubbleId;

      const stamped = fresh.map((n, i) => ({ ...n, id: `${next.animId}-${i}` }));
      next.notes = [...stamped.reverse(), ...prev.notes].slice(0, 40);
      return next;
    });
  }

  const hint = lab.finished ? (
    <>
      <b>Well done!</b> You showed that neutralisation can be reversed. Press <b>Reset Lab</b> to try again.
    </>
  ) : lab.litmus === 0 ? (
    <>
      <b>Next:</b> Click the <b>Blue Litmus</b> dropper below the test tube to test the lemon juice.
    </>
  ) : !lab.everBlue ? (
    <>
      <b>Next:</b> Click the <b>Lime Water</b> dropper to add drops until the red solution turns blue.
    </>
  ) : (
    <>
      <b>Next:</b> Click the <b>Lemon Juice</b> dropper to add acid until the colour turns back to red.
    </>
  );

  const fallDist = Math.max(top - TIP_Y, 24);

  return (
    <div className="nr-root">
      <style>{CSS}</style>

      <div className="nr-shell">
        {/* ------------------------------ header ------------------------------ */}
        <header className="nr-card nr-header">
          <div className="nr-header-left">
            <div className="nr-logo">
              <Icon name="flask" size={22} />
            </div>
            <div>
              <div className="nr-badge-row">
                <span className="nr-badge">Class 7 • NCERT Science</span>
                <span className="nr-chapter">Chapter: Acids, Bases &amp; Salts</span>
              </div>
              <h1 className="nr-title">Neutralisation Reaction Lab</h1>
            </div>
          </div>
          <div className="nr-header-right">
            <div className="nr-progress" aria-label={`Progress ${progress} of 4`}>
              <span>Progress</span>
              <span className="nr-dots">
                {[0, 1, 2, 3].map((i) => (
                  <i key={i} className={i < progress ? "on" : ""} />
                ))}
              </span>
              <span className="nr-progress-count">{progress}/4</span>
            </div>
            <button className="nr-reset" onClick={() => setLab(initialLab())}>
              <Icon name="reset" size={15} /> Reset Lab
            </button>
          </div>
        </header>

        {/* ------------------------------- main ------------------------------- */}
        <main className="nr-main">
          {/* steps */}
          <aside className="nr-card nr-steps">
            <h2 className="nr-h2">
              <Icon name="list" size={17} /> Experiment Steps
            </h2>
            <ol className="nr-step-list">
              {STEPS.map((st, i) => {
                const state = done[i] ? "done" : i === activeIdx ? "active" : "";
                return (
                  <li key={st.title} className={`nr-step ${state}`}>
                    <span className="nr-num">{done[i] ? <Icon name="check" size={13} /> : i + 1}</span>
                    <div>
                      <div className="nr-step-title">{st.title}</div>
                      <p className="nr-step-body">{st.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className={`nr-hint ${lab.finished ? "done" : ""}`}>
              <Icon name="bulb" size={16} />
              <p>{hint}</p>
            </div>
          </aside>

          {/* lab bench */}
          <section className="nr-card nr-bench">
            <div className="nr-status">
              <div className="nr-status-label">
                <span className="nr-status-dot" style={{ background: status.dot }} />
                {status.label}
              </div>
              <div className="nr-chips">
                <span className="nr-chip">
                  <Icon name="thermo" size={13} /> {fmt(s.temp)}°C
                </span>
                <span className="nr-chip">{fmt(s.volume)} mL</span>
              </div>
            </div>

            <div className="nr-stage">
              <div className="nr-ph">
                <span className="nr-ph-red">Acidic</span>
                <div className="nr-ph-bar">
                  <span className="nr-ph-knob" style={{ left: `${phPos}%` }} />
                </div>
                <span className="nr-ph-blue">Basic</span>
              </div>

              <svg
                viewBox="0 0 452 330"
                className="nr-svg"
                role="img"
                aria-label={`Test tube holding ${fmt(s.volume)} mL of solution. ${status.label}.`}
              >
                <defs>
                  <linearGradient id="nr-wood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#dcaa68" />
                    <stop offset="1" stopColor="#b57a38" />
                  </linearGradient>
                  <linearGradient id="nr-rod" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#7d879b" />
                    <stop offset="0.5" stopColor="#b3bbcb" />
                    <stop offset="1" stopColor="#7d879b" />
                  </linearGradient>
                  <linearGradient id="nr-liquid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" style={{ stopColor: look.top, transition: "stop-color .6s" }} />
                    <stop offset="1" style={{ stopColor: look.bottom, transition: "stop-color .6s" }} />
                  </linearGradient>
                  <clipPath id="nr-inner">
                    <path d={INNER} />
                  </clipPath>
                </defs>

                {/* stand */}
                <ellipse cx={CX} cy="322" rx="100" ry="5" fill="rgba(40,50,90,.14)" />
                <rect x="139" y="302" width="175" height="16" rx="4" fill="url(#nr-wood)" />
                <rect x="141" y="303" width="171" height="3" rx="1.5" fill="rgba(255,255,255,.35)" />
                <rect x="154" y="101" width="7" height="201" rx="2" fill="url(#nr-rod)" />
                <rect x="158" y="166" width="42" height="11" rx="2" fill="#6b7487" />

                {/* tube */}
                <path d={OUTER} fill="rgba(255,255,255,.55)" />
                <g clipPath="url(#nr-inner)">
                  <g style={{ transform: `translateY(${top}px)`, transition: "transform .5s ease" }}>
                    <rect
                      x="195"
                      y="0"
                      width="66"
                      height="220"
                      fill="url(#nr-liquid)"
                      style={{ opacity: look.opacity, transition: "opacity .6s" }}
                    />
                    <ellipse cx={CX} cy="0" rx="27" ry="4" fill="rgba(255,255,255,.45)" />
                  </g>
                  {lab.bubbleId > 0 &&
                    [212, 221, 229, 238, 246].map((x, i) => (
                      <circle
                        key={`${lab.bubbleId}-${i}`}
                        className="nr-bubble"
                        cx={x}
                        cy={286 - (i % 2) * 8}
                        r={1.6 + (i % 3) * 0.5}
                        fill="rgba(255,255,255,.85)"
                        style={{ "--rise": `${-(280 - top)}px`, animationDelay: `${0.35 + i * 0.12}s` }}
                      />
                    ))}
                </g>
                <rect x="202" y="128" width="4" height="125" rx="2" fill="rgba(255,255,255,.55)" />
                <path d={OUTER} fill="none" stroke="#9fb0c8" strokeWidth="1.6" />
                <rect x="191" y="114" width="70" height="6" rx="3" fill="#f4f7fc" stroke="#9fb0c8" strokeWidth="1.2" />

                {/* graduation marks */}
                {[5, 10, 15, 20].map((v) => (
                  <g key={v}>
                    <text x="212" y={277 - v * 5.6 + 3} fontSize="8.5" fill="#8f99ae" textAnchor="start">
                      {v}
                    </text>
                    <line x1="227" x2="244" y1={277 - v * 5.6} y2={277 - v * 5.6} stroke="#a9b3c6" strokeWidth="1" />
                  </g>
                ))}

                {/* clamp ring */}
                <rect x="190" y="161" width="72" height="22" rx="7" fill="none" stroke="#4a5368" strokeWidth="3" />

                {/* dropper */}
                <g>
                  <g key={`bulb-${lab.animId}`} className={lab.animId > 0 ? "nr-bulb squeeze" : "nr-bulb"}>
                    <path d="M217 80 V64 a9 9 0 0 1 18 0 V80 Z" fill="#2b3447" />
                    <rect x="221" y="58" width="3" height="14" rx="1.5" fill="rgba(255,255,255,.18)" />
                  </g>
                  <rect x="213" y="80" width="26" height="7" rx="2" fill="#3a455c" />
                  <path d="M219 87 H233 V98 L229.5 108 H222.5 L219 98 Z" fill="rgba(255,255,255,.75)" stroke="#9fb0c8" strokeWidth="1.2" />
                  <path
                    d="M220.6 92 H231.4 V98 L228.6 106 H223.4 L220.6 98 Z"
                    style={{ fill: selectedDropper.drip, transition: "fill .3s" }}
                  />
                </g>

                {/* falling drop + ripple */}
                {lab.animId > 0 && (
                  <>
                    <circle
                      key={`fall-${lab.animId}`}
                      className="nr-fall"
                      cx={CX}
                      cy={TIP_Y}
                      r="3.2"
                      fill={selectedDropper.drip}
                      stroke="rgba(30,40,80,.25)"
                      strokeWidth=".8"
                      style={{ "--fall": `${fallDist}px` }}
                    />
                    <ellipse
                      key={`ripple-${lab.animId}`}
                      className="nr-ripple"
                      cx={CX}
                      cy={top}
                      rx="5"
                      ry="1.4"
                      fill="none"
                      stroke="rgba(255,255,255,.95)"
                      strokeWidth="1.2"
                    />
                  </>
                )}
              </svg>
            </div>

            <div className="nr-controls-head">
              <span>DROPPER CONTROLS</span>
              <span>Click a dropper to add drops</span>
            </div>
            <div className="nr-controls">
              {DROPPERS.map((d) => (
                <button
                  key={d.id}
                  className={`nr-dropper ${lab.selected === d.id ? "selected" : ""}`}
                  aria-pressed={lab.selected === d.id}
                  onClick={() => addDrop(d.id)}
                >
                  <span className="nr-tile" style={{ background: d.tile }}>
                    <Icon name={d.icon} size={18} />
                  </span>
                  <span className="nr-dropper-name">{d.name}</span>
                  <span className={`nr-dropper-sub ${d.subClass}`}>{d.sub}</span>
                  <span className="nr-count">
                    {lab[d.id]} {lab[d.id] === 1 ? "drop" : "drops"}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* right column */}
          <div className="nr-right">
            <section className="nr-card nr-obs">
              <div className="nr-obs-head">
                <h2 className="nr-h2 nr-green">
                  <Icon name="eye" size={17} /> Observations
                </h2>
                <span className="nr-note-count">
                  {lab.notes.length} {lab.notes.length === 1 ? "note" : "notes"}
                </span>
              </div>
              <div className="nr-notes" aria-live="polite">
                {lab.notes.map((n, i) => (
                  <article key={n.id} className={`nr-note ${i === 0 ? "latest" : ""}`}>
                    <h3>
                      <span className="nr-note-dot" style={{ background: TONE_DOT[n.tone] }} />
                      {n.title}
                    </h3>
                    <p>{n.body}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="nr-card nr-concept">
              <h2 className="nr-h2">
                <Icon name="book" size={17} /> What is Neutralisation?
              </h2>
              <div className="nr-equation">
                <span className="nr-eq acid">Acid</span>
                <i>+</i>
                <span className="nr-eq base">Base</span>
                <i>→</i>
                <span className="nr-eq salt">Salt</span>
                <i>+</i>
                <span className="nr-eq water">Water</span>
                <i>+</i>
                <span className="nr-eq heat">Heat</span>
              </div>
              <p>
                When an <b>acid</b> (lemon juice) and a <b>base</b> (lime water) are mixed in the right amount, they cancel
                each other&apos;s effect. This reaction forms a <b>salt</b>, <b>water</b>, and releases <b>heat</b>.
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

/* ------------------------------- styles ------------------------------ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.nr-root{
  --ink:#1c2340; --muted:#6c7491; --line:#e3e7f4;
  --blue:#3b5bdb; --red:#e0453a; --orange:#d9822b; --green:#1f9d6b;
  font-family:'Plus Jakarta Sans',Inter,system-ui,-apple-system,'Segoe UI',sans-serif;
  color:var(--ink); min-height:100vh; padding:14px; box-sizing:border-box;
  background:linear-gradient(135deg,#e8ebfb 0%,#f3f1fd 50%,#edf3fb 100%);
}
.nr-root *{box-sizing:border-box}
.nr-root h1,.nr-root h2,.nr-root h3,.nr-root p,.nr-root ol{margin:0;padding:0}
.nr-root button{font:inherit;color:inherit;cursor:pointer}
.nr-root button:focus-visible{outline:3px solid rgba(59,91,219,.45);outline-offset:2px}

.nr-shell{max-width:1240px;margin:0 auto;display:grid;gap:14px}
.nr-card{
  background:rgba(255,255,255,.74); border:1px solid rgba(255,255,255,.95); border-radius:20px;
  box-shadow:0 1px 2px rgba(40,50,100,.05),0 10px 28px rgba(60,70,140,.09);
}

/* header */
.nr-header{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 22px;flex-wrap:wrap}
.nr-header-left{display:flex;align-items:center;gap:16px}
.nr-logo{width:46px;height:46px;border-radius:14px;background:#e6ebfd;color:var(--blue);display:grid;place-items:center}
.nr-badge-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:4px}
.nr-badge{font-size:12px;font-weight:700;padding:4px 10px;border-radius:8px;background:#e9ecf8;color:#4a5273}
.nr-chapter{font-size:12.5px;color:#8b93ad;font-weight:500}
.nr-title{font-size:22px;font-weight:800;letter-spacing:-.01em}
.nr-header-right{display:flex;align-items:center;gap:14px}
.nr-progress{display:flex;align-items:center;gap:10px;padding:9px 16px;border-radius:12px;background:#f1f2f9;border:1px solid var(--line);font-size:13px;font-weight:600;color:var(--muted)}
.nr-dots{display:flex;gap:4px}
.nr-dots i{width:8px;height:8px;border-radius:50%;background:#d3d7e6;transition:background .3s}
.nr-dots i.on{background:var(--blue)}
.nr-progress-count{font-weight:700;color:#4a5273;font-variant-numeric:tabular-nums}
.nr-reset{display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;border:1px solid var(--line);background:#fff;font-weight:600;font-size:13.5px;transition:background .15s}
.nr-reset:hover{background:#f3f5fc}

/* layout */
.nr-main{display:grid;grid-template-columns:268px minmax(0,1fr) 330px;gap:14px;align-items:stretch}
.nr-h2{display:flex;align-items:center;gap:8px;font-size:15.5px;font-weight:700;color:#232b4d}
.nr-h2 svg{color:var(--blue)}
.nr-h2.nr-green svg{color:var(--green)}
.nr-c-blue{color:var(--blue)} .nr-c-orange{color:var(--orange)}

/* steps */
.nr-steps{padding:18px 16px;display:flex;flex-direction:column;gap:14px}
.nr-step-list{list-style:none;display:grid;gap:10px}
.nr-step{display:flex;gap:12px;padding:13px 14px;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.6);transition:all .25s}
.nr-step.active{background:#fff;border-color:#b3c0f5;box-shadow:0 0 0 3px rgba(59,91,219,.08)}
.nr-num{flex:none;width:20px;height:20px;margin-top:1px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;color:#4a5273}
.nr-step.active .nr-num{background:var(--blue);color:#fff}
.nr-step.done .nr-num{background:#e0f5ec;color:var(--green)}
.nr-step-title{font-size:13.5px;font-weight:700;margin-bottom:4px}
.nr-step-body{font-size:12.5px;line-height:1.5;color:var(--muted)}
.nr-hint{margin-top:auto;display:flex;gap:10px;padding:13px;border-radius:12px;background:#fbf0e6;border:1px solid #f0dcc6;color:#7a4a22;font-size:12.5px;line-height:1.5}
.nr-hint svg{flex:none;margin-top:2px;opacity:.7}
.nr-hint.done{background:#e8f7f0;border-color:#c3e8d6;color:#14694a}

/* bench */
.nr-bench{padding:16px 16px 16px;display:flex;flex-direction:column}
.nr-status{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.nr-status-label{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:700}
.nr-status-dot{width:10px;height:10px;border-radius:50%;transition:background .4s}
.nr-chips{display:flex;gap:8px}
.nr-chip{display:flex;align-items:center;gap:6px;padding:6px 11px;border-radius:9px;border:1px solid var(--line);background:#f5f6fc;font-size:12px;font-weight:600;color:#4a5273;font-variant-numeric:tabular-nums}
.nr-stage{margin-top:14px;padding:16px 18px 6px;border-radius:18px;border:1px solid var(--line);background:linear-gradient(#fff,#f5f6fc)}
.nr-ph{display:flex;align-items:center;gap:8px;font-size:11.5px;font-weight:700}
.nr-ph-red{color:#d6453b} .nr-ph-blue{color:#3b5bdb}
.nr-ph-bar{position:relative;width:120px;height:8px;border-radius:99px;background:linear-gradient(90deg,#e0453a,#f1d3d0 46%,#cfdcf7 58%,#2f5fe0)}
.nr-ph-knob{position:absolute;top:50%;width:12px;height:12px;border-radius:50%;background:#fff;border:2.5px solid #1c2340;transform:translate(-50%,-50%);transition:left .5s ease}
.nr-svg{display:block;width:100%;max-width:452px;height:auto;margin:0 auto}
.nr-controls-head{display:flex;justify-content:space-between;gap:8px;margin:18px 2px 10px;font-size:11.5px;color:#8b93ad;font-weight:600}
.nr-controls-head span:first-child{letter-spacing:.06em}
.nr-controls{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.nr-dropper{display:flex;flex-direction:column;align-items:center;gap:3px;padding:14px 8px 12px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.6);transition:transform .12s,border-color .2s,box-shadow .2s,background .2s}
.nr-dropper:hover{background:#fff}
.nr-dropper:active{transform:scale(.97)}
.nr-dropper.selected{background:#fff;border-color:#6d87f0;box-shadow:0 0 0 3px rgba(59,91,219,.12)}
.nr-tile{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;color:#fff;margin-bottom:5px}
.nr-dropper-name{font-size:13.5px;font-weight:700}
.nr-dropper-sub{font-size:11.5px;font-weight:600}
.nr-dropper-sub.blue{color:var(--blue)} .nr-dropper-sub.orange{color:var(--orange)}
.nr-count{margin-top:6px;padding:3px 12px;border-radius:7px;border:1px solid var(--line);background:#fff;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:11.5px;color:#4a5273;font-variant-numeric:tabular-nums}
.nr-dropper.selected .nr-count{color:var(--blue);border-color:#c5d0f8}

/* right column */
.nr-right{display:flex;flex-direction:column;gap:14px;min-height:0}
.nr-obs{flex:1;min-height:260px;padding:18px 16px;display:flex;flex-direction:column;gap:12px}
.nr-obs-head{display:flex;justify-content:space-between;align-items:center;padding:0 2px}
.nr-note-count{font-size:12px;color:#9aa2ba;font-variant-numeric:tabular-nums}
.nr-notes{display:flex;flex-direction:column;gap:10px;overflow-y:auto;max-height:330px;padding-right:2px}
.nr-note{padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:#fff}
.nr-note.latest{background:#eef4ff;border-color:#c9d9fb;animation:nr-in .35s ease-out}
.nr-note h3{display:flex;align-items:center;gap:9px;font-size:13.5px;font-weight:700;margin-bottom:5px}
.nr-note-dot{width:8px;height:8px;border-radius:50%;flex:none}
.nr-note p{font-size:12.5px;line-height:1.55;color:#4b5473}
.nr-concept{padding:18px 16px;display:flex;flex-direction:column;gap:12px}
.nr-equation{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:9px 10px;border-radius:12px;background:#f1f2f9;border:1px solid var(--line)}
.nr-equation i{font-style:normal;font-size:12px;color:#8b93ad}
.nr-eq{padding:3px 9px;border-radius:7px;font-size:12px;font-weight:700;border:1px solid}
.nr-eq.acid{background:#fdeceb;border-color:#f6c9c5;color:#c23a31}
.nr-eq.base,.nr-eq.water{background:#e9f1fe;border-color:#c5d8f8;color:#2f5fb8}
.nr-eq.salt{background:#e6f6ee;border-color:#bfe5d1;color:#1a7d55}
.nr-eq.heat{background:#fdf0e0;border-color:#f3d6ae;color:#b86a14}
.nr-concept p{font-size:13px;line-height:1.6;color:#4b5473}
.nr-concept b{color:var(--ink)}

/* animation */
.nr-fall{animation:nr-fall .5s cubic-bezier(.5,0,.9,.6) forwards}
@keyframes nr-fall{
  0%{transform:translateY(0) scale(.6);opacity:0}
  15%{transform:translateY(0) scale(1);opacity:1}
  92%{opacity:1}
  100%{transform:translateY(var(--fall));opacity:0}
}
.nr-ripple{transform-box:fill-box;transform-origin:center;opacity:0;animation:nr-ripple .7s ease-out .45s forwards}
@keyframes nr-ripple{0%{transform:scale(.6);opacity:.9}100%{transform:scale(4.5);opacity:0}}
.nr-bulb{transform-box:fill-box;transform-origin:50% 100%}
.nr-bulb.squeeze{animation:nr-squeeze .3s ease-out}
@keyframes nr-squeeze{0%{transform:scaleY(1)}35%{transform:scaleY(.8)}100%{transform:scaleY(1)}}
.nr-bubble{opacity:0;animation:nr-bubble 1.3s ease-out forwards}
@keyframes nr-bubble{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(var(--rise));opacity:0}}
@keyframes nr-in{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}

@media (max-width:1060px){
  .nr-main{grid-template-columns:1fr}
  .nr-hint{margin-top:0}
}
@media (max-width:520px){
  .nr-controls{gap:8px}
  .nr-dropper{padding:12px 4px 10px}
  .nr-controls-head span:last-child{display:none}
}
@media (prefers-reduced-motion:reduce){
  .nr-root *{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important}
}
`;