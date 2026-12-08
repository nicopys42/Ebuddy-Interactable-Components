import { useCallback, useEffect, useRef, useState } from "react";
import "./2.2 Cell.css";

/* =====================================================================
   2.2 Structure of a Cell  ·  Grade 9  ·  interactive slide deck
   Slides: border → bouncer → membrane → potato lab → osmosis →
           tonicity → microscope → cell wall → wrap-up
   ===================================================================== */

/* ---------------------------------------------------------------------
   Shared: particle simulation (canvas)
   --------------------------------------------------------------------- */
function ParticleBox({ kinds, membrane, passFn, resetKey, onCounts, leftLabel, rightLabel, label }) {
  const ref = useRef(null);
  const live = useRef({});
  live.current = { membrane, passFn, onCounts, leftLabel, rightLabel };

  useEffect(() => {
    const cv = ref.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 600, H = 260, MID = 300, GAP = 52, PORE = 20;
    cv.width = W * dpr;
    cv.height = H * dpr;
    const ctx = cv.getContext("2d");
    ctx.scale(dpr, dpr);
    const style = getComputedStyle(cv);
    const col = (v) => style.getPropertyValue(v).trim() || "#888";
    const font = style.fontFamily || "sans-serif";

    const ps = [];
    kinds.forEach((k) => {
      for (let i = 0; i < k.n; i++) {
        const onLeft = k.side === "left" ? true : k.side === "right" ? false : Math.random() < 0.5;
        const a = Math.random() * Math.PI * 2;
        const sp = 0.9 + Math.random() * 1.1;
        ps.push({
          id: k.id,
          r: k.r,
          color: col(k.color),
          sp,
          x: onLeft ? 12 + Math.random() * (MID - 36) : MID + 24 + Math.random() * (MID - 36),
          y: 30 + Math.random() * (H - 40),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
        });
      }
    });

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf;

    const frame = () => {
      const L = live.current;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = col("--cs-tint-a");
      ctx.fillRect(0, 0, MID, H);
      ctx.fillStyle = col("--cs-tint-b");
      ctx.fillRect(MID, 0, W - MID, H);

      if (L.membrane) {
        ctx.fillStyle = col("--cs-membrane");
        for (let y = 0; y < H; y += GAP) ctx.fillRect(MID - 4, y, 8, GAP - PORE);
        ctx.fillStyle = col("--cs-accent");
        for (let y = 0; y < H; y += GAP) {
          ctx.beginPath();
          ctx.arc(MID, y + GAP - PORE, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(MID, y + GAP, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.strokeStyle = col("--cs-line");
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(MID, 0);
        ctx.lineTo(MID, H);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = col("--cs-muted");
      ctx.font = `700 13px ${font}`;
      ctx.textAlign = "left";
      ctx.fillText(L.leftLabel || "", 12, 20);
      ctx.textAlign = "right";
      ctx.fillText(L.rightLabel || "", W - 12, 20);

      ps.forEach((p) => {
        if (!still) {
          p.vx += (Math.random() - 0.5) * 0.12;
          p.vy += (Math.random() - 0.5) * 0.12;
          const s = Math.hypot(p.vx, p.vy) || 1;
          p.vx = (p.vx / s) * p.sp;
          p.vy = (p.vy / s) * p.sp;

          const nx = p.x + p.vx;
          const crossing = p.x < MID !== nx < MID;
          if (crossing && L.membrane) {
            const inPore = p.y % GAP > GAP - PORE;
            const prob = L.passFn(p.id, nx >= MID);
            if (inPore && Math.random() < prob) p.x = nx;
            else p.vx *= -1;
          } else {
            p.x = nx;
          }
          p.y += p.vy;
          if (p.x < 6 || p.x > W - 6) p.vx *= -1;
          if (p.y < 6 || p.y > H - 6) p.vy *= -1;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      });
      raf = requestAnimationFrame(frame);
    };
    frame();

    const iv = setInterval(() => {
      const c = {};
      ps.forEach((p) => {
        if (!c[p.id]) c[p.id] = [0, 0];
        c[p.id][p.x < MID ? 0 : 1]++;
      });
      if (live.current.onCounts) live.current.onCounts(c);
    }, 300);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(iv);
    };
  }, [resetKey]);

  return <canvas ref={ref} className="cs-sim" width={600} height={260} role="img" aria-label={label} />;
}


function SortGame({ items, yes, no, onDone }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState(null);
  const item = items[i];

  const choose = (val) => {
    if (fb) return;
    const ok = val === item.answer;
    setFb({ ok, why: item.why });
    if (ok) setScore((s) => s + 1);
  };

  const next = () => {
    if (i + 1 >= items.length) onDone(score === items.length);
    setI(i + 1);
    setFb(null);
  };

  if (i >= items.length) {
    return (
      <div className="cs-result">
        <div className="cs-result-score">
          {score} / {items.length}
        </div>
        <p>{score === items.length ? "Perfect round! 🏆" : "Nice work. Try again for a perfect round."}</p>
        <button
          type="button"
          className="cs-btn cs-ghost"
          onClick={() => {
            setI(0);
            setScore(0);
            setFb(null);
          }}
        >
          ↻ Play again
        </button>
      </div>
    );
  }

  return (
    <div className="cs-game">
      <div className="cs-game-top">
        <span>
          Card {i + 1} of {items.length}
        </span>
        <span>Score {score}</span>
      </div>
      <div className={"cs-sortcard" + (fb ? (fb.ok ? " ok" : " no") : "")} key={i}>
        <div className="cs-sym">{item.sym}</div>
        <div className="cs-sortname">{item.name}</div>
      </div>
      {!fb ? (
        <div className="cs-row cs-center">
          <button type="button" className="cs-btn cs-yes" onClick={() => choose(true)}>
            {yes}
          </button>
          <button type="button" className="cs-btn cs-no" onClick={() => choose(false)}>
            {no}
          </button>
        </div>
      ) : (
        <div className="cs-feedback" role="status">
          <p>
            <b>{fb.ok ? "Correct! " : "Not this time. "}</b>
            {fb.why}
          </p>
          <button type="button" className="cs-btn" onClick={next}>
            {i + 1 >= items.length ? "See score" : "Next card →"}
          </button>
        </div>
      )}
    </div>
  );
}

function Legend({ items }) {
  return (
    <ul className="cs-legend">
      {items.map(([color, text]) => (
        <li key={text}>
          <i style={{ background: `var(${color})` }} />
          {text}
        </li>
      ))}
    </ul>
  );
}

function Stat({ color, label, value }) {
  return (
    <div className="cs-stat">
      <i style={{ background: `var(${color})` }} />
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function Split({ l, r, labelL, labelR }) {
  const t = l + r || 1;
  return (
    <div className="cs-split" aria-hidden="true">
      <span style={{ width: `${(l / t) * 100}%` }}>
        {labelL} {l}
      </span>
      <span className="r" style={{ width: `${(r / t) * 100}%` }}>
        {labelR} {r}
      </span>
    </div>
  );
}

function Arrow({ x, y, angle, strength = 3, blink = true }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <g className={blink ? "cs-blink" : ""}>
        <path d="M-12 0H12M5 -7L12 0L5 7" className="cs-arrow" style={{ strokeWidth: strength }} />
      </g>
    </g>
  );
}

/* ---------------------------------------------------------------------
   Slide 1 · The border
   --------------------------------------------------------------------- */
const HOOK_KINDS = [
  { id: "o2", n: 14, r: 4.5, side: "left", color: "--cs-o2" },
  { id: "salt", n: 10, r: 6.5, side: "left", color: "--cs-solute" },
];
const hookPass = (id) => (id === "o2" ? 1 : 0);

function Hook({ onDone }) {
  const [on, setOn] = useState(false);
  const [run, setRun] = useState(0);
  const [c, setC] = useState({});
  const o2 = c.o2 ? c.o2[1] : 0;
  const salt = c.salt ? c.salt[1] : 0;

  return (
    <>
     <p className="cs-lead">
  This border controls what enters and leaves the cell. Think of the <b>alveoli</b>, the tiny air
  sacs in your lungs: oxygen must pass into the blood, but salts must stay behind. Switch the
  membrane on and watch what happens.
</p>
      <ParticleBox
        kinds={HOOK_KINDS}
        membrane={on}
        passFn={hookPass}
        resetKey={run}
        onCounts={setC}
        leftLabel="Air in the alveolus"
        rightLabel="Blood"
        label="Oxygen and salt particles moving on both sides of a boundary"
      />
      <div className="cs-row">
        <button
          type="button"
          className={"cs-btn" + (on ? " cs-btn-on" : "")}
          aria-pressed={on}
          onClick={() => setOn(!on)}
        >
          {on ? "Membrane: ON" : "Membrane: OFF"}
        </button>
        <button
          type="button"
          className="cs-btn cs-ghost"
          onClick={() => {
            setRun(run + 1);
            setC({});
          }}
        >
          ↻ Restart
        </button>
        <Legend
          items={[
            ["--cs-o2", "Oxygen"],
            ["--cs-solute", "Salt"],
          ]}
        />
      </div>
      <div className="cs-stats">
        <Stat color="--cs-o2" label="Oxygen in blood" value={`${o2} / 14`} />
        <Stat color="--cs-solute" label="Salt in blood" value={`${salt} / 10`} />
      </div>
        

      <div className="cs-callout" role="status">
        {on ? (
          <>
            <b>Membrane ON:</b> oxygen passes through, but salt is blocked. A membrane that allows some
            substances and stops others is <b>selectively permeable</b>.
          </>
        ) : (
          <>
            <b>Membrane OFF:</b> with no border, everything mixes freely and the cell cannot control what
            it contains. This is why every cell needs a membrane.
          </>
        )}
      </div>
    </>
  );
}
     
  
/* ---------------------------------------------------------------------
   Slide 2 · Bouncer game
   --------------------------------------------------------------------- */
const BOUNCER = [
  { sym: "O₂", name: "Oxygen", answer: true, why: "Oxygen is small and passes across the membranes of the alveoli into the blood." },
  { sym: "CO₂", name: "Carbon dioxide", answer: true, why: "Carbon dioxide also crosses the alveoli membranes, moving out of the blood into the air." },
  { sym: "H₂O", name: "Water", answer: true, why: "Water moves in and out of cells through the membrane. This movement is called osmosis, and you will see it in the potato experiment." },
  { sym: "NaCl", name: "Salt", answer: false, why: "Dissolved salt is blocked by the membrane and cannot freely enter or leave the cell. The potato experiment will let you check this." },
  { sym: "🍬", name: "Sugar", answer: false, why: "Sugar molecules are too large to pass freely through the membrane. The potato experiment will let you check this." },
];
const FACTS = [
  [
    "7–10 nm thick",
    "A nanometre (nm) is one millionth of a millimetre. The membrane is about 10,000 times thinner than a sheet of paper.",
  ],
  [
    "Lipids + proteins",
    "Lipids (fats) form a double layer that acts as the barrier. Proteins sit in it and act as gates.",
  ],
  [
    "Universal",
    "Plant, animal, fungal and bacterial cells all have a cell membrane.",
  ],
];

function Facts() {
  const [open, setOpen] = useState([]);
  const toggle = (i) =>
    setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));

  return (
    <div className="cs-flips cs-flips3">
      {FACTS.map(([title, text], i) => (
        <button
          key={title}
          type="button"
          className={"cs-flip" + (open.includes(i) ? " on" : "")}
          onClick={() => toggle(i)}
          aria-label={open.includes(i) ? `${title}. ${text}` : `${title}. Tap to flip.`}
        >
          <span className="cs-flip-in">
            <span className="cs-face front">
              <span>
                <b>{title}</b>
                <br />
                <small>Tap to flip</small>
              </span>
            </span>
            <span className="cs-face back">{text}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function Bouncer({ onDone }) {
  return (
    <>
      <p className="cs-lead">
        The cell membrane, also called the <b>plasma membrane</b>, is a thin boundary that surrounds the
        cell and protects what is inside. It is <b>selectively permeable</b>. Be the bouncer: decide who
        gets in.
      </p>
      <Facts />
<div className="cs-callout">
  <b>Why lipids and proteins?</b> Lipids do not mix with water, so they form a thin, stable layer
  around the cell. This layer blocks most dissolved substances such as salt and sugar. Proteins are
  built into the layer and let specific substances through, like gates. Together they make the
  membrane <b>selectively permeable</b>. You will build this structure on the next slide.
</div>
      <SortGame items={BOUNCER} yes="✅ Let through" no="⛔ Block" onDone={onDone} />
    </>
  );
}

/* ---------------------------------------------------------------------
   Slide 3 · Fluid-mosaic builder
   --------------------------------------------------------------------- */
const COLS = Array.from({ length: 9 }, (_, i) => 40 + i * 52);
const PARTS = {
  head: {
    t: "Water-loving heads",
    d: "The heads are attracted to water, so they face outwards, towards the watery surroundings.",
  },
  tail: {
    t: "Water-repelling tails",
    d: "The tails avoid water, so they hide inside the bilayer, away from the watery surroundings.",
  },
  protein: {
    t: "Proteins: the gatekeepers",
    d: "Proteins embedded in the bilayer help substances pass through, like tiles set into a mosaic.",
  },
};

function Lipid({ x, y, down, i, fluid }) {
  const d = down ? 1 : -1;
  return (
    <g className={"cs-lipid" + (fluid ? " cs-wiggle" : "")} style={{ animationDelay: `${(i % 5) * 0.18}s` }}>
      <path className="cs-tail" d={`M${x - 4} ${y + 11 * d} v${34 * d} M${x + 4} ${y + 11 * d} v${34 * d}`} />
      <circle className="cs-head" cx={x} cy={y} r="11" />
    </g>
  );
}

function Mosaic({ onDone }) {
  const [layers, setLayers] = useState(0);
  const [proteins, setProteins] = useState(false);
  const [fluid, setFluid] = useState(false);
  const [hl, setHl] = useState(null);
  const part = hl ? PARTS[hl] : null;

  return (
    <>
      <p className="cs-lead">
        The <b>fluid-mosaic model</b> explains the membrane. Build it layer by layer: heads love water,
        tails run from it.
      </p>
      <svg
        viewBox="0 0 520 280"
        className={"cs-diagram cs-mosaic" + (hl ? " hl-" + hl : "")}
        role="img"
        aria-label="Lipid bilayer with embedded proteins"
      >
        <rect x="0" y="0" width="520" height="68" className="cs-waterband" />
        <rect x="0" y="212" width="520" height="68" className="cs-waterband" />
        <text x="10" y="24" className="cs-svg-note">
          Outside the cell (watery)
        </text>
        <text x="10" y="266" className="cs-svg-note">
          Inside the cell (watery)
        </text>
        {layers >= 1 && COLS.map((x, i) => <Lipid key={"a" + x} x={x} y={90} down i={i} fluid={fluid} />)}
        {layers >= 2 && COLS.map((x, i) => <Lipid key={"b" + x} x={x + 26} y={190} down={false} i={i + 2} fluid={fluid} />)}
        {proteins &&
          layers >= 2 &&
          [120, 330].map((x) => (
            <rect
              key={x}
              x={x}
              y="68"
              width="46"
              height="144"
              rx="23"
              className={"cs-protein" + (fluid ? " cs-wiggle" : "")}
            />
          ))}
        {layers === 0 && (
          <text x="260" y="145" textAnchor="middle" className="cs-svg-note">
            Press “Add outer layer” to begin
          </text>
        )}
      </svg>
      <div className="cs-row">
        <button type="button" className="cs-btn" disabled={layers >= 2} onClick={() => setLayers(layers + 1)}>
          {layers === 0 ? "1 · Add outer layer" : "2 · Add inner layer"}
        </button>
        <button type="button" className="cs-btn cs-ghost" disabled={layers < 2} onClick={() => setProteins(!proteins)}>
          {proteins ? "Remove proteins" : "3 · Add proteins"}
        </button>
        <button
          type="button"
          className={"cs-btn cs-ghost" + (fluid ? " cs-btn-on" : "")}
          disabled={layers < 2}
          aria-pressed={fluid}
          onClick={() => setFluid(!fluid)}
        >
          4 · Fluid mode: {fluid ? "on" : "off"}
        </button>
      </div>
      <div className="cs-row">
        <span className="cs-mini">Spotlight:</span>
        {[
          ["head", "Heads", layers >= 1],
          ["tail", "Tails", layers >= 1],
          ["protein", "Proteins", proteins && layers >= 2],
        ].map(([k, text, ok]) => (
          <button
            key={k}
            type="button"
            disabled={!ok}
            className={"cs-chip" + (hl === k ? " on" : "")}
            onClick={() => setHl(hl === k ? null : k)}
          >
            {text}
          </button>
        ))}
      </div>
      <div className="cs-callout" role="status">
        {part ? (
          <>
            <b>{part.t}.</b> {part.d}
          </>
        ) : (
          <>
            The molecules slide sideways, flip and rotate, so the membrane is <b>fluid</b>. Proteins are
            arranged among them like tiles in a <b>mosaic</b>. The membrane is only 7 to 10 nm thick.
          </>
        )}
      </div>
    
    </>
  );
}

/* ---------------------------------------------------------------------
   Slide 4 · Potato lab (Activity 2.2)
   --------------------------------------------------------------------- */
const SETUP_STEPS = [
  ["Take a potato", "Wash a fresh potato and place it on a clean board."],
  ["Cut it in two", "Use a knife to cut the potato into two equal pieces."],
  ["Weigh both pieces", "Check that each piece weighs 50 g, so the test is fair."],
  ["Pour in plain water", "Pour the same amount of water into Beaker A and Beaker B."],
  ["Add salt or sugar to Beaker B", "Stir it in until it dissolves. Beaker A stays plain water for comparison."],
  ["Place a potato piece in each beaker", "Put one piece in each beaker and leave them for one hour."],
];
const SALT = [[-30, 120], [-15, 140], [0, 115], [15, 150], [30, 130], [-22, 160], [8, 125], [24, 145]];

function LabSetup({ onDone }) {
  const [s, setS] = useState(0);
  const last = s === SETUP_STEPS.length - 1;
  const half = (side) => (
    <path
      d={side === "l" ? "M120 110 A70 30 0 0 0 120 170 Z" : "M120 110 A70 30 0 0 1 120 170 Z"}
      className={"cs-potato cs-half-" + side + (s === 1 ? " cut" : s >= 2 ? " apart" : "")}
    />
  );

  return (
    <>
      <p className="cs-lead">
        Before the experiment, prepare it properly. Follow the steps in order.
      </p>
      <svg viewBox="0 0 520 230" className="cs-diagram" role="img" aria-label={SETUP_STEPS[s][1]}>
        {s <= 2 && (
          <g transform="translate(140 0)">
            <rect x="10" y="172" width="220" height="14" rx="4" className="cs-board" />
            {half("l")}
            {half("r")}
            {s === 1 && (
              <g className="cs-knife">
                <rect x="114" y="70" width="12" height="90" className="cs-blade" />
                <rect x="114" y="30" width="12" height="40" rx="3" className="cs-handle" />
              </g>
            )}
            {s === 2 && (
              <>
                <text x="88" y="206" textAnchor="middle" className="cs-svg-note">50 g</text>
                <text x="152" y="206" textAnchor="middle" className="cs-svg-note">50 g</text>
              </>
            )}
          </g>
        )}

        {s >= 3 &&
          [140, 380].map((cx, k) => (
            <g key={cx}>
              <rect
                x={cx - 57}
                y="100"
                width="114"
                height="88"
                rx="6"
                className="cs-fillup"
                style={{
                  fill: k === 1 && s >= 4 ? "var(--cs-solute-fill)" : "var(--cs-water-fill)",
                  transition: "fill 1.2s",
                }}
              />
              {s >= 5 && (
                <ellipse cx={cx} cy="165" rx="28" ry="19" className="cs-potato cs-drop" />
              )}
              <path
                className="cs-glass"
                d={`M${cx - 60} 40 V170 Q${cx - 60} 190 ${cx - 40} 190 H${cx + 40} Q${cx + 60} 190 ${cx + 60} 170 V40`}
              />
              <text x={cx} y="215" textAnchor="middle" className="cs-svg-note">
                {k === 0 ? "Beaker A · plain water" : s >= 4 ? "Beaker B · water + salt" : "Beaker B"}
              </text>
            </g>
          ))}

        {s === 4 && (
          <>
            <text x="380" y="28" textAnchor="middle" className="cs-svg-note cs-fall">🧂 salt / sugar</text>
            {SALT.map(([dx, y], i) => (
              <circle
                key={i}
                cx={380 + dx}
                cy={y}
                r="4"
                className="cs-dot cs-fall"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </>
        )}
      </svg>

      <div className="cs-callout" role="status">
        <b>
          Step {s + 1} of {SETUP_STEPS.length}: {SETUP_STEPS[s][0]}.
        </b>{" "}
        {SETUP_STEPS[s][1]}
      </div>

      <div className="cs-row">
        <button type="button" className="cs-btn cs-ghost" disabled={s === 0} onClick={() => setS(s - 1)}>
          ← Previous step
        </button>
        {last ? (
          <button type="button" className="cs-btn" onClick={onDone}>
            Start the experiment →
          </button>
        ) : (
          <button type="button" className="cs-btn" onClick={() => setS(s + 1)}>
            Next step →
          </button>
        )}
        <button type="button" className="cs-btn cs-ghost" onClick={onDone}>
          Skip setup
        </button>
      </div>
    </>
  );
}
   const BASE = 50;
const POT = 5; /* simulated solute strength inside the potato cells (%) */
const rate = (c) => Math.max(-0.12, Math.min(0.08, ((POT - c) / POT) * 0.08));
const weightAt = (t, c) => BASE * (1 + rate(c) * (t / 60));

function Beaker({ name, w, liquid }) {
  const d = w - BASE;
  const s = Math.sqrt(w / BASE);
  const flow = d > 0.05 ? "in" : d < -0.05 ? "out" : null;
  const arrows = [
    [40, 100, "L"],
    [40, 126, "L"],
    [120, 100, "R"],
    [120, 126, "R"],
  ];
  return (
    <figure className="cs-beaker">
      <svg viewBox="0 0 160 170" role="img" aria-label={`${name}: potato weighs ${w.toFixed(1)} grams`}>
        <rect x="26" y="62" width="108" height="94" rx="8" fill={liquid} />
        <path d="M24 18 V146 Q24 158 36 158 H124 Q136 158 136 146 V18" className="cs-glass" />
        <ellipse cx="80" cy="113" rx={30 * s} ry={21 * s} className="cs-potato" />
        <circle cx={70} cy={108} r="1.8" className="cs-eye" />
        <circle cx={90} cy={118} r="1.8" className="cs-eye" />
        {flow &&
          arrows.map(([x, y, side], i) => {
            const toPotato = flow === "in";
            const angle = side === "L" ? (toPotato ? 0 : 180) : toPotato ? 180 : 0;
            return <Arrow key={i} x={x} y={y} angle={angle} strength={2.5} />;
          })}
      </svg>
      <figcaption>
        <strong>{name}</strong>
        <span className="cs-num">{w.toFixed(1)} g</span>
        <span className={d >= 0 ? "cs-up" : "cs-down"}>
          {d >= 0 ? "+" : ""}
          {d.toFixed(1)} g
        </span>
      </figcaption>
    </figure>
  );
}

function Lab({ onDone }) {
  const [ready, setReady] = useState(false);
  const [conc, setConc] = useState(20);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setT((v) => Math.min(60, v + 1)), 70);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (playing && t >= 60) setPlaying(false);
  }, [t, playing]);

  if (!ready) return <LabSetup onDone={() => setReady(true)} />;

  const wA = weightAt(t, 0);
  const wB = weightAt(t, conc);
  const found = conc === POT && t >= 30;

  return (
    <>
      <p className="cs-lead">
        Two equal pieces of potato start at <b>50 g</b>. Beaker A holds plain water. Set the salt or
        sugar strength for Beaker B, then press play to leave them for an hour.
      </p>
      <div className="cs-beakers">
        <Beaker name="Beaker A · plain water" w={wA} liquid="var(--cs-water-fill)" />
        <Beaker name={`Beaker B · ${conc}% solution`} w={wB} liquid="var(--cs-solute-fill)" />
      </div>
      <div className="cs-row">
        <button
          type="button"
          className="cs-btn"
          onClick={() => {
            if (t >= 60) setT(0);
            setPlaying(!playing);
          }}
        >
          {playing ? "⏸ Pause" : t >= 60 ? "↻ Run again" : "▶ Play time"}
        </button>
        <button
          type="button"
          className="cs-btn cs-ghost"
          onClick={() => {
            setPlaying(false);
            setT(0);
          }}
        >
          Reset
        </button>
      </div>
      <label className="cs-slider">
        Time: {t} minutes
        <input
          type="range"
          min="0"
          max="60"
          value={t}
          onChange={(e) => {
            setPlaying(false);
            setT(+e.target.value);
          }}
        />
      </label>
      <label className="cs-slider">
        Beaker B strength: {conc}%
        <input type="range" min="0" max="30" value={conc} onChange={(e) => setConc(+e.target.value)} />
      </label>
      <table className="cs-table">
        <thead>
          <tr>
            <th />
            <th>Initial</th>
            <th>Final</th>
            <th>Difference</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Beaker A</th>
            <td>50.0 g</td>
            <td>{wA.toFixed(1)} g</td>
            <td className={wA >= BASE ? "cs-up" : "cs-down"}>{(wA - BASE).toFixed(1)} g</td>
          </tr>
          <tr>
            <th>Beaker B</th>
            <td>50.0 g</td>
            <td>{wB.toFixed(1)} g</td>
            <td className={wB >= BASE ? "cs-up" : "cs-down"}>{(wB - BASE).toFixed(1)} g</td>
          </tr>
        </tbody>
      </table>
      <div className="cs-callout">
        <b>Why?</b> The membrane lets water move in and out, but not the salt or sugar. Water travels from the
        dilute side to the concentrated side until the concentrations balance. That is <b>osmosis</b>.
      </div>
      <div className="cs-callout">
        <b>Remember diffusion?</b> In Grade 8 (Activities 7.8 and 7.9) you saw dye spreading in water and
        fragrance spreading in air. Particles of matter intermix because of a difference in their
        concentrations, called a <b>concentration gradient</b>. <b>Diffusion</b> is the net movement of
        particles from a higher to a lower concentration, and it happens even without a membrane.{" "}
        <b>Osmosis is the diffusion of water across a selectively permeable membrane.</b>
      </div>
      <div className={"cs-challenge" + (found ? " win" : "")} role="status">
        {found
          ? "🎯 Found it! In this simulation the potato cells hold about 5% solute. With a 5% solution outside, nothing moves overall."
          : "🎯 Challenge: find the strength where Beaker B's potato stays at 50 g."}
      </div>
      <div className="cs-whatif">
        <b>What if…</b> mung bean seeds are kept in a concentrated solution after soaking in water for 12 hours?
        <div>
          <button type="button" className="cs-chip" onClick={() => setReveal(!reveal)}>
            {reveal ? "Hide answer" : "Show answer"}
          </button>
        </div>
        {reveal && (
          <p>
            The seeds lose water to the concentrated solution and shrink, just like the potato in Beaker B.
          </p>
        )}
      </div>
     
    </>
  );
}

/* ---------------------------------------------------------------------
   Slide 5 · Diffusion vs osmosis
   --------------------------------------------------------------------- */
const MODES = {
  diffusion: {
    kinds: [{ id: "dye", n: 36, r: 4.5, side: "left", color: "--cs-solute" }],
    membrane: false,
    pass: () => 1,
    left: "High concentration",
    right: "Low concentration",
    key: "dye",
    text: "No membrane needed. Particles drift from where there are many to where there are few. This net movement is called diffusion, like dye spreading in water or a fragrance spreading in air.",
  },
  osmosis: {
    kinds: [
      { id: "water", n: 30, r: 4, side: "both", color: "--cs-water" },
      { id: "solute", n: 12, r: 6.5, side: "right", color: "--cs-solute" },
    ],
    membrane: true,
    pass: (id, right) => (id === "solute" ? 0 : right ? 1 : 0.3),
    left: "Dilute (less solute)",
    right: "Concentrated (more solute)",
    key: "water",
    text: "Now there is a selectively permeable membrane. Solute particles are stuck on the right, but water can cross. Over time more water ends up on the concentrated side. That is osmosis: diffusion of water across a selectively permeable membrane.",
  },
};

function Osmosis({ onDone }) {
  const [mode, setMode] = useState("diffusion");
  const [run, setRun] = useState(0);
  const [c, setC] = useState({});
  const M = MODES[mode];
  const [l, r] = c[M.key] || [0, 0];

  return (
    <>
      <p className="cs-lead">
        Two big ideas that sound alike. Switch between them and watch what the particles do.
      </p>
      <div className="cs-tabs" role="tablist">
        {[
          ["diffusion", "Diffusion"],
          ["osmosis", "Osmosis"],
        ].map(([k, text]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={mode === k}
            className={"cs-tabbtn" + (mode === k ? " on" : "")}
            onClick={() => {
              setMode(k);
              setRun(run + 1);
              setC({});
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <ParticleBox
        kinds={M.kinds}
        membrane={M.membrane}
        passFn={M.pass}
        resetKey={`${mode}-${run}`}
        onCounts={setC}
        leftLabel={M.left}
        rightLabel={M.right}
        label={`${mode} simulation`}
      />
      <Split
        l={l}
        r={r}
        labelL={mode === "diffusion" ? "Left" : "Water left"}
        labelR={mode === "diffusion" ? "Right" : "Water right"}
      />
      <div className="cs-row">
        <button
          type="button"
          className="cs-btn cs-ghost"
          onClick={() => {
            setRun(run + 1);
            setC({});
          }}
        >
          ↻ Restart
        </button>
        <Legend
          items={
            mode === "diffusion"
              ? [["--cs-solute", "Dye particles"]]
              : [
                  ["--cs-water", "Water"],
                  ["--cs-solute", "Solute"],
                ]
          }
        />
      </div>
      <div className="cs-callout">{M.text}</div>
     
    </>
  );
}


/* ---------------------------------------------------------------------
   Slide 6 · Tonicity (before / after dishes, like NCERT Fig. 2.6)
   --------------------------------------------------------------------- */
const CELLS = [[62, 68], [138, 62], [100, 104]];
const IN_DOTS = [[-5, -3], [5, 4], [-1, 7]];

const OUT_DOTS = (() => {
  let s = 11, guard = 0;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pts = [];
  while (pts.length < 16 && guard++ < 2000) {
    const x = 20 + rnd() * 160;
    const y = 30 + rnd() * 100;
    const inDish = ((x - 100) / 78) ** 2 + ((y - 80) / 48) ** 2 < 1;
    const clear = CELLS.every(([cx, cy]) => Math.hypot(x - cx, y - cy) > 30);
    if (inDish && clear) pts.push({ x, y });
  }
  return pts;
})();

const TONIC = {
  iso: {
    name: "Isotonic", sym: "=", out: 8, pct: 50, animal: 1, plant: 0.95,
    compare: "Solute outside is equal to solute inside.",
    water: "Water moves in and out equally, so there is no overall movement.",
    result: "The cells stay the same size.",
    plantResult: "The cells stay the same. Each one just fills its wall.",
  },
  hypo: {
    name: "Hypotonic", sym: "<", out: 3, pct: 20, animal: 1.3, plant: 1.1,
    compare: "Solute outside is lower than solute inside.",
    water: "Water moves INTO the cells, from the dilute side to the concentrated side.",
    result: "The cells swell.",
    plantResult: "The cells swell, but the rigid cell wall keeps their shape.",
  },
  hyper: {
    name: "Hypertonic", sym: ">", out: 16, pct: 80, animal: 0.7, plant: 0.65,
    compare: "Solute outside is higher than solute inside.",
    water: "Water moves OUT of the cells, towards the concentrated solution.",
    result: "The cells shrink.",
    plantResult: "The inner content shrinks and pulls away from the cell wall.",
  },
};
const STAGES = ["1 · Compare", "2 · Water moves", "3 · Result"];

function Dish({ T, type, plant, scale, arrows, ghost, label }) {
  const angle = type === "hyper" ? 180 : 0;
  return (
    <svg viewBox="0 0 200 150" role="img" aria-label={label}>
      <ellipse cx="100" cy="90" rx="92" ry="58" className="cs-dishbase" />
      <ellipse cx="100" cy="80" rx="92" ry="60" className="cs-dishrim" />
      <ellipse cx="100" cy="80" rx="84" ry="52" className="cs-dishwater" />

      {OUT_DOTS.slice(0, T.out).map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="2.6" className="cs-dot" />
      ))}

      <g opacity={ghost ? 0.35 : 1}>
        {CELLS.map(([cx, cy], k) => (
          <g key={k}>
            {plant && <rect x={cx - 19} y={cy - 19} width="38" height="38" rx="6" className="cs-wallrect" />}
            <g className="cs-morph" style={{ transform: `scale(${scale})` }}>
              {plant ? (
                <rect x={cx - 16} y={cy - 16} width="32" height="32" rx="4" className="cs-cellbody" />
              ) : (
                <circle cx={cx} cy={cy} r="14" className="cs-cellbody" />
              )}
              <circle cx={cx} cy={cy} r="3.5" className="cs-nucleus" />
              {IN_DOTS.map(([dx, dy], i) => (
                <circle key={i} cx={cx + dx * 1.3} cy={cy + dy * 1.3} r="1.8" className="cs-dot" />
              ))}
            </g>
          </g>
        ))}
      </g>

      {arrows &&
        type !== "iso" &&
        CELLS.map(([cx, cy], k) => (
          <g key={k}>
            <g transform={`translate(${cx - 27} ${cy}) scale(0.7)`}>
              <Arrow x={0} y={0} angle={angle} strength={3} />
            </g>
            <g transform={`translate(${cx + 27} ${cy}) scale(0.7)`}>
              <Arrow x={0} y={0} angle={angle + 180} strength={3} />
            </g>
          </g>
        ))}
    </svg>
  );
}

function Tonicity({ onDone }) {
  const [type, setType] = useState("hypo");
  const [stage, setStage] = useState(0);
  const [plant, setPlant] = useState(false);
  const [seen, setSeen] = useState([]);
  const T = TONIC[type];

  useEffect(() => {
    if (stage === 2 && !seen.includes(type)) {
      const next = [...seen, type];
      setSeen(next);
      if (next.length === 3) onDone(true);
    }
  }, [stage, type, seen, onDone]);

  const pick = (k) => {
    setType(k);
    setStage(0);
  };

  const base = plant ? 0.95 : 1;
  const afterScale = stage === 2 ? (plant ? T.plant : T.animal) : base;

  let story;
  if (stage === 0) story = T.compare;
  else if (stage === 1) story = T.water;
  else story = plant ? T.plantResult : T.result;

  return (
    <>
      <p className="cs-lead">
        Choose a type of solution, then go through the three steps to see what happens to the cells.
      </p>

      <div className="cs-tabs" role="tablist">
        {["iso", "hypo", "hyper"].map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={type === k}
            className={"cs-tabbtn" + (type === k ? " on" : "")}
            onClick={() => pick(k)}
          >
            {TONIC[k].name}
          </button>
        ))}
      </div>

      <div className="cs-row">
        {STAGES.map((text, i) => (
          <button
            key={text}
            type="button"
            className={"cs-chip" + (stage === i ? " on" : "")}
            onClick={() => setStage(i)}
          >
            {text}
          </button>
        ))}
        <button
          type="button"
          className={"cs-btn cs-ghost" + (plant ? " cs-btn-on" : "")}
          aria-pressed={plant}
          onClick={() => setPlant(!plant)}
        >
          Cell: {plant ? "plant 🌿" : "animal 🧍"}
        </button>
      </div>

      <div className="cs-meter">
        <span>Outside</span>
        <div className="cs-meter-bar"><i style={{ width: `${T.pct}%` }} /></div>
        <b>{T.pct}</b>
      </div>
      <div className="cs-meter">
        <span>Inside</span>
        <div className="cs-meter-bar"><i style={{ width: "50%" }} /></div>
        <b>50</b>
      </div>

      <div className="cs-dishes">
        <figure className="cs-dish">
          <Dish
            T={T}
            type={type}
            plant={plant}
            scale={base}
            arrows={stage === 1}
            label={`Before: cells in ${T.name.toLowerCase()} solution`}
          />
          <figcaption>Before</figcaption>
        </figure>
        <figure className="cs-dish">
          <Dish
            T={T}
            type={type}
            plant={plant}
            scale={afterScale}
            ghost={stage < 2}
            label={`After: cells in ${T.name.toLowerCase()} solution`}
          />
          <figcaption>{stage < 2 ? "After (go to step 3)" : "After 1 hour"}</figcaption>
        </figure>
      </div>

      <div className="cs-row cs-center">
        <button type="button" className="cs-btn cs-ghost" disabled={stage === 0} onClick={() => setStage(stage - 1)}>
          ← Previous step
        </button>
        <button type="button" className="cs-btn" disabled={stage === 2} onClick={() => setStage(stage + 1)}>
          Next step →
        </button>
      </div>

      <div className="cs-callout" role="status">
        <b>
          {T.name} solution · outside {T.sym} inside.
        </b>{" "}
        {story}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------------
   Slide 7 · Microscope (Activity 2.3)
   --------------------------------------------------------------------- */
const PLANT = [];
for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) PLANT.push({ x: 76 + q * 62, y: 24 + r * 58 });
const CHEEK = [
  { x: 140, y: 70, rx: 32, ry: 22, rot: -15 },
  { x: 218, y: 62, rx: 28, ry: 20, rot: 20 },
  { x: 282, y: 104, rx: 26, ry: 20, rot: 40 },
  { x: 112, y: 128, rx: 24, ry: 19, rot: 10 },
  { x: 188, y: 128, rx: 34, ry: 24, rot: -25 },
  { x: 262, y: 168, rx: 30, ry: 22, rot: 15 },
  { x: 132, y: 192, rx: 28, ry: 21, rot: 30 },
  { x: 205, y: 208, rx: 32, ry: 23, rot: -10 },
  { x: 275, y: 222, rx: 22, ry: 17, rot: 5 },
];

const SCOPE_STEPS = {
  A: [
    { t: "Peel the leaf", d: "Peel a very thin layer from an onion leaf or a Rhoeo (cradle lily) leaf and place it flat on a clean glass slide.", kind: "plant", add: "peel" },
    { t: "Add safranin", d: "Put a drop of safranin stain on the peel.", kind: "plant", add: "safranin" },
    { t: "Lower the cover slip", d: "Lower a cover slip slowly at an angle, so no air bubbles get trapped.", kind: "plant", add: "cover" },
    { t: "Scrape your cheek", d: "Gently scrape the inside of your cheek with a cotton swab or the blunt end of a toothpick.", kind: "cheek", add: "swab" },
    { t: "Spread the cheek cells", d: "Spread the cells thinly on a clean glass slide.", kind: "cheek", add: "cheek" },
    { t: "Add a drop of water", d: "Add one drop of water to the cells.", kind: "cheek", add: "water" },
    { t: "Add methylene blue", d: "Add a few drops of methylene blue stain.", kind: "cheek", add: "blue" },
    { t: "Lower the cover slip", d: "Carefully place a cover slip over the cells.", kind: "cheek", add: "cover" },
    { t: "Observe both slides", d: "Look at both slides under the microscope. Switch between them and compare.", kind: "scope", add: "observe" },
  ],
  B: [
    { t: "Prepare fresh slides", d: "Prepare two new slides again: a Rhoeo leaf peel and human cheek cells, each stained and covered.", kind: "both", add: "fresh" },
    { t: "Add 20% sugar solution", d: "Put a few drops of 20% sugar solution on both slides.", kind: "both", add: "sugar" },
    { t: "Wait half an hour", d: "Leave both slides for 30 minutes. Press the button to fast-forward.", kind: "both", add: "wait" },
    { t: "Observe again", d: "Look at both slides under the microscope and compare with the \"before\" view.", kind: "scope", add: "observe" },
  ],
};

function MiniSlide({ cx, kind, has, now, label }) {
  const plant = kind === "plant";
  const dots = [[-30, 138], [-8, 144], [16, 136], [36, 146], [-14, 131]];
  const dropColor = now("safranin") ? "#c0392b" : now("blue") ? "#2563eb" : now("sugar") ? "var(--cs-solute)" : "var(--cs-water)";
  const showDrop = now("safranin") || now("blue") || now("sugar") || (now("water") && !plant);
  return (
    <g>
      <rect x={cx - 100} y="120" width="200" height="36" rx="4" className="cs-glassslide" />
      {plant && has("peel") && (
        <rect x={cx - 34} y="126" width="68" height="24" rx="3" className={"cs-peel cs-pop" + (has("safranin") ? " red" : "")} />
      )}
      {!plant && has("water") && <ellipse cx={cx} cy="139" rx="48" ry="12" className="cs-waterdrop cs-pop" />}
      {!plant && has("cheek") &&
        dots.map(([dx, y], k) => (
          <ellipse key={k} cx={cx + dx} cy={y} rx="9" ry="6" className={"cs-cheekdot cs-pop" + (has("blue") ? " blue" : "")} />
        ))}
      {!plant && now("swab") && (
        <g className="cs-swab">
          <line x1={cx - 70} y1="60" x2={cx - 24} y2="108" className="cs-stick" />
          <circle cx={cx - 22} cy="110" r="8" className="cs-cotton" />
        </g>
      )}
      {showDrop && <circle cx={cx} cy="112" r="6" fill={dropColor} className="cs-fall" />}
      {has("cover") && (
        <rect x={cx - 42} y="112" width="84" height="22" rx="2" className={"cs-cover" + (now("cover") ? " cs-lower" : "")} />
      )}
      <text x={cx} y="182" textAnchor="middle" className="cs-svg-note">{label}</text>
    </g>
  );
}

function ScopeView({ id, plant, sugar }) {
  return (
    <svg
      viewBox="0 0 400 280"
      className="cs-diagram cs-scope"
      role="img"
      aria-label={`${plant ? "Plant" : "Cheek"} cells ${sugar ? "in sugar solution" : "in water"} under a microscope`}
    >
      <defs>
        <clipPath id={id}>
          <circle cx="200" cy="140" r="128" />
        </clipPath>
      </defs>
      <rect width="400" height="280" className="cs-scope-outer" />
      <circle cx="200" cy="140" r="128" className="cs-scope-bg" />
      <g clipPath={`url(#${id})`}>
        {plant
          ? PLANT.map((c, i) => (
              <g key={i}>
                <rect x={c.x} y={c.y} width="62" height="58" className="cs-pwall" />
                <g className="cs-morph" style={{ transform: `scale(${sugar ? 0.6 : 1})` }}>
                  <rect x={c.x + 5} y={c.y + 5} width="52" height="48" rx="6" className="cs-cellbody" />
                  <circle cx={c.x + 31} cy={c.y + 29} r="6" className="cs-nucleus" />
                </g>
              </g>
            ))
          : CHEEK.map((c, i) => (
              <g key={i} transform={`translate(${c.x} ${c.y}) rotate(${c.rot})`}>
                <g className="cs-morph" style={{ transform: `scale(${sugar ? 0.55 : 1}, ${sugar ? 0.5 : 1})` }}>
                  <ellipse rx={c.rx} ry={c.ry} className="cs-cheek" />
                  <circle cx={c.rx * 0.1} cy="0" r="7" className="cs-nucleus" />
                </g>
              </g>
            ))}
      </g>
      <circle cx="200" cy="140" r="134" className="cs-scope-ring" />
      <text x="14" y="26" className="cs-svg-note">Stain: {plant ? "safranin" : "methylene blue"}</text>
      <text x="14" y="268" className="cs-svg-note">{sugar ? "After 30 min in 20% sugar" : "In water"}</text>
    </svg>
  );
}

function Scope({ onDone }) {
  const [part, setPart] = useState("A");
  const [i, setI] = useState(0);
  const [wait, setWait] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [why, setWhy] = useState(false);
  const [plant, setPlant] = useState(true);

  const steps = SCOPE_STEPS[part];
  const cur = steps[i];
  const last = i === steps.length - 1;
  const isObserve = cur.add === "observe";

  useEffect(() => {
    if (!waiting) return undefined;
    const id = setInterval(() => setWait((w) => Math.min(30, w + 1)), 80);
    return () => clearInterval(id);
  }, [waiting]);

  useEffect(() => {
    if (wait >= 30) setWaiting(false);
  }, [wait]);

  useEffect(() => {
    if (part === "B" && last) onDone(true);
  }, [part, last]); // eslint-disable-line

  const switchPart = (p) => {
    setPart(p);
    setI(0);
    setWait(0);
    setWaiting(false);
    setWhy(false);
  };

  /* what has been added so far, for the slide kind(s) on screen */
  const adds = steps.slice(0, i + 1).map((s) => s.add);
  const has = (k) => adds.includes(k) || (adds.includes("fresh") && k !== "sugar" && k !== "swab");
  const now = (k) => cur.add === k;
  const blocked = cur.add === "wait" && wait < 30;

  return (
    <>
      <p className="cs-lead">
        Follow the steps to prepare the slides, then look at them under the virtual microscope.
      </p>

      <div className="cs-tabs" role="tablist">
        {[["A", "Part A · Make the slides"], ["B", "Part B · Sugar solution"]].map(([k, text]) => (
          <button key={k} type="button" role="tab" aria-selected={part === k}
            className={"cs-tabbtn" + (part === k ? " on" : "")} onClick={() => switchPart(k)}>
            {text}
          </button>
        ))}
      </div>

      <div className="cs-progress" aria-hidden="true">
        <i style={{ width: `${((i + 1) / steps.length) * 100}%` }} />
      </div>

      {!isObserve ? (
        <svg viewBox="0 0 520 200" className="cs-diagram" role="img" aria-label={cur.d}>
          {cur.kind === "both" ? (
            <>
              <MiniSlide cx={130} kind="plant" has={has} now={now} label="Rhoeo peel" />
              <MiniSlide cx={390} kind="cheek" has={has} now={now} label="Cheek cells" />
            </>
          ) : (
            <MiniSlide cx={260} kind={cur.kind} has={has} now={now}
              label={cur.kind === "plant" ? "Plant peel slide" : "Cheek cell slide"} />
          )}
          {cur.add === "wait" && (
            <text x="260" y="40" textAnchor="middle" className="cs-svg-note">⏱ {wait} / 30 minutes</text>
          )}
        </svg>
      ) : (
        <>
          <div className="cs-row">
            <button type="button" className={"cs-btn" + (plant ? "" : " cs-ghost")} onClick={() => setPlant(true)}>
              🧅 Onion / Rhoeo peel
            </button>
            <button type="button" className={"cs-btn" + (!plant ? "" : " cs-ghost")} onClick={() => setPlant(false)}>
              😁 Cheek cells
            </button>
          </div>
          {part === "A" ? (
            <ScopeView id="cs-clip-a" plant={plant} sugar={false} />
          ) : (
            <div className="cs-dishes">
              <figure className="cs-dish">
                <ScopeView id="cs-clip-b1" plant={plant} sugar={false} />
                <figcaption>Before</figcaption>
              </figure>
              <figure className="cs-dish">
                <ScopeView id="cs-clip-b2" plant={plant} sugar />
                <figcaption>After 30 minutes</figcaption>
              </figure>
            </div>
          )}
        </>
      )}

      <div className="cs-callout" role="status">
        <b>Step {i + 1} of {steps.length}: {cur.t}.</b> {cur.d}
      </div>

      {isObserve && part === "A" && (
        <div className="cs-callout" role="status">
          {plant
            ? "Plant cells are box-shaped and regularly arranged."
            : "Cheek cells are irregularly arranged."}
          <div style={{ marginTop: 8 }}>
            <button type="button" className="cs-chip" onClick={() => setWhy(!why)}>
              {why ? "Hide" : "Why is there a difference?"}
            </button>
          </div>
          {why && (
            <p style={{ margin: "8px 0 0" }}>
              Plant cells have a rigid cell wall outside the membrane, which gives them a fixed box shape.
              Animal cells have no wall, so their shape is flexible and irregular.
            </p>
          )}
        </div>
      )}

      {isObserve && part === "B" && (
        <div className="cs-callout" role="status">
          {plant
            ? "The outer boundary (cell wall) stays the same, but the inner content shrinks and the gap between the inner and outer boundary grows."
            : "With no wall to hold them, cheek cells shrink considerably."}
        </div>
      )}

      <div className="cs-row cs-center">
        <button type="button" className="cs-btn cs-ghost" disabled={i === 0}
          onClick={() => { setI(i - 1); setWhy(false); }}>
          ← Previous step
        </button>

        {cur.add === "wait" && wait < 30 && (
          <button type="button" className="cs-btn cs-btn-on" disabled={waiting} onClick={() => setWaiting(true)}>
            {waiting ? "Waiting…" : "⏱ Wait 30 minutes"}
          </button>
        )}

        {!last ? (
          <button type="button" className="cs-btn" disabled={blocked} onClick={() => setI(i + 1)}>
            Next step →
          </button>
        ) : part === "A" ? (
          <button type="button" className="cs-btn" onClick={() => switchPart("B")}>
            Go to Part B →
          </button>
        ) : (
          <button type="button" className="cs-btn cs-ghost" onClick={() => switchPart("A")}>
            ↻ Start again
          </button>
        )}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------------
   Slide 8 · Cell wall
   --------------------------------------------------------------------- */
const HEX = Array.from({ length: 6 }, (_, k) => {
  const a = (Math.PI / 3) * k + Math.PI / 6;
  return `${(Math.cos(a) * 20).toFixed(1)},${(Math.sin(a) * 20).toFixed(1)}`;
}).join(" ");

const WALLS = [
  { sym: "🧅", name: "Onion peel cell", answer: true, why: "Plant cells have a cell wall made mainly of cellulose." },
  { sym: "😁", name: "Human cheek cell", answer: false, why: "Animal cells have no cell wall, so they shrink in sugar solution." },
  { sym: "🍄", name: "Fungal cell", answer: true, why: "Fungi have a cell wall for protection and structural support." },
  { sym: "🦠", name: "Bacterial cell", answer: true, why: "Bacteria also have a cell wall." },
  { sym: "🌿", name: "Rhoeo leaf cell", answer: true, why: "A plant cell. Its wall keeps its outline in sugar solution." },
  { sym: "🫁", name: "Lung alveolus cell", answer: false, why: "It is an animal cell, so it has no cell wall." },
];

function Wall({ onDone }) {
  const [units, setUnits] = useState(1);
  return (
    <>
      <p className="cs-lead">
        Plants cannot move, so they need a rigid structure to stand up to wind and rain. Plant cells have an
        extra layer outside the membrane: the <b>cell wall</b>.
      </p>
      <div className="cs-cards">
        <div>
          <strong>Rigid but permeable</strong>
          Water and some dissolved minerals pass through, which helps roots absorb water and nutrients.
        </div>
        <div>
          <strong>Keeps shape</strong>
          Helps leaves and flowers stay firm and keeps plants upright.
        </div>
        <div>
          <strong>Cellulose = roughage</strong>
          Cellulose in our diet helps digestion.
        </div>
      </div>
      <h3 className="cs-h3">What is the wall made of?</h3>
      <svg viewBox="0 0 460 90" className="cs-diagram cs-chain" role="img" aria-label={`${units} glucose units linked together`}>
        {Array.from({ length: units }, (_, i) => (
          <g key={i}>
            {i > 0 && <line x1={30 + (i - 1) * 54 + 20} y1="45" x2={30 + i * 54 - 20} y2="45" className="cs-link" />}
            <g transform={`translate(${30 + i * 54} 45)`}>
              <g className="cs-pop">
                <polygon points={HEX} className="cs-hex" />
                <text textAnchor="middle" y="5" className="cs-hextext">
                  G
                </text>
              </g>
            </g>
          </g>
        ))}
      </svg>
      <label className="cs-slider">
        Glucose units linked: {units}
        <input type="range" min="1" max="8" value={units} onChange={(e) => setUnits(+e.target.value)} />
      </label>
      <p className="cs-note">
        {units === 1
          ? "One glucose unit is just a sugar."
          : "Many glucose units linked together make cellulose, the main material of the plant cell wall."}
      </p>
      <h3 className="cs-h3">Who has a cell wall?</h3>
      <SortGame items={WALLS} yes="🧱 Has a wall" no="🚫 No wall" onDone={onDone} />
    </>
  );
}

/* ---------------------------------------------------------------------
   Slide 9 · Wrap-up
   --------------------------------------------------------------------- */
const RECAP = [
  ["What does selectively permeable mean?", "The membrane lets some substances pass and blocks others."],
  ["What is osmosis?", "Diffusion of water across a selectively permeable membrane."],
  ["Why fluid? Why mosaic?", "Molecules slide, flip and rotate. Proteins sit among the lipids like mosaic tiles."],
  ["Hypo, iso, hyper?", "Outside solute is lower than, equal to, or higher than inside."],
  ["Why do plant cells keep their shape in sugar solution?", "The rigid cellulose cell wall holds the outline. Only the inner content shrinks."],
  ["Who has a cell wall?", "Plants, fungi and bacteria. Animal cells do not."],
];

function Wrap({ onDone, xp }) {
  const [seen, setSeen] = useState([]);
  const flip = (i) => {
    if (seen.includes(i)) return;
    const next = [...seen, i];
    setSeen(next);
    if (next.length === RECAP.length) onDone(true);
  };


  return (
    <>
      <p className="cs-lead">Flip each card to check what stuck. Flip all six to finish the level.</p>
      <div className="cs-flips">
        {RECAP.map(([q, a], i) => (
          <button
            key={q}
            type="button"
            className={"cs-flip" + (seen.includes(i) ? " on" : "")}
            onClick={() => flip(i)}
            aria-label={seen.includes(i) ? `${q} Answer: ${a}` : q}
          >
            <span className="cs-flip-in">
              <span className="cs-face front">{q}</span>
              <span className="cs-face back">{a}</span>
            </span>
          </button>
        ))}
      </div>
     
      <div className="cs-whatif">
        <b>Think about it.</b> A wilted lettuce leaf turns crisp again when it sits in plain water. Using
        osmosis, the cell wall and hypotonic solutions, explain why.
      </div>
    </>
  );
}

/* ---------------------------------------------------------------------
   App shell
   --------------------------------------------------------------------- */
const SLIDES = [
  { id: "hook", title: "Every cell has a border called the cell membrane", C: Hook },
  { id: "bouncer", title: "Selectively permeable: be the bouncer", C: Bouncer },
   { id: "lab", title: "Activity 2.2: the potato experiment", C: Lab },
    { id: "osmosis", title: "Diffusion vs osmosis", C: Osmosis },
   { id: "tonic", title: "Hypotonic, isotonic, hypertonic", C: Tonicity },
  { id: "mosaic", title: "Build the fluid-mosaic membrane", C: Mosaic },
 
 
 
  { id: "scope", title: "Activity 2.3: under the microscope", C: Scope },
  { id: "wall", title: "Cell wall: the outer covering", C: Wall },
  { id: "wrap", title: "Level complete!", C: Wrap },
];

export default function CellStructure22() {
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [done, setDone] = useState({});
  const topRef = useRef(null);
  const first = useRef(true);

  const finish = useCallback(
    (id, perfect) => setDone((d) => (d[id] ? d : { ...d, [id]: perfect ? 10 : 5 })),
    []
  );
  const xp = Object.values(done).reduce((a, b) => a + b, 0);
  const slide = SLIDES[idx];
  const C = slide.C;
  const last = idx === SLIDES.length - 1;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (topRef.current) topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [idx]);

  const go = (n) => {
    const t = Math.max(0, Math.min(SLIDES.length - 1, n));
    setDir(t >= idx ? 1 : -1);
    setIdx(t);
  };

  return (
    <main className="cs22" ref={topRef}>
      <header className="cs-hero">
        <div>
       
          <h1>2.2 Structure of a Cell</h1>
        </div>
        
      </header>

      <nav className="cs-steps" aria-label="Slides">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            title={s.title}
            aria-label={`Slide ${i + 1}: ${s.title}`}
            aria-current={i === idx ? "step" : undefined}
            className={"cs-step" + (i === idx ? " now" : "") + (done[s.id] ? " done" : "")}
            onClick={() => go(i)}
          />
        ))}
      </nav>

      <section className="cs-card" key={slide.id} style={{ "--dir": dir }}>
        <header className="cs-card-head">
          
          <h2>{slide.title}</h2>
          
        </header>
        <C onDone={(perfect) => finish(slide.id, perfect)} xp={xp} />
      </section>

      <footer className="cs-nav">
        <button type="button" className="cs-btn cs-ghost" disabled={idx === 0} onClick={() => go(idx - 1)}>
          ← Back
        </button>
        
        {last ? (
          <button
            type="button"
            className="cs-btn"
            onClick={() => {
              setDone({});
              go(0);
            }}
          >
            ↻ Restart
          </button>
        ) : (
          <button type="button" className={"cs-btn" + (done[slide.id] ? " cs-pulse" : "")} onClick={() => go(idx + 1)}>
            Next →
          </button>
        )}
      </footer>
    </main>
  );
}