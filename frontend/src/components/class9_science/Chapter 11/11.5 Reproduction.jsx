import { useState, useRef, useMemo, useEffect } from "react";
import "./11.5 Reproduction.css";
import femaleImg from "../asset/Female_Reproductive.png";
import maleImg from "../asset/Male_Reproductive.png";
import fetusImg from "../asset/foetus.png";

const cx = (...a) => a.filter(Boolean).join(" ");
const R = Math.random;

/* ---------- shared bits ---------- */
function Fb({ ok, children }) {
  return <div className={cx("t115-feedback", ok ? "correct" : "try-again")} role="status">{children}</div>;
}
function Judge({ items, hint }) {
  const [p, setP] = useState({});
  return (
    <>
      <p>{hint}</p>
      <div className="t115-cards">
        {items.map((it, i) => (
          <button key={i} className={cx("t115-m-item", p[i] && (it.ok ? "ok" : "bad"))} onClick={() => setP({ ...p, [i]: 1 })}>
            {it.t}
            {p[i] && <small>{it.ok ? "✓ " : "✗ "}{it.why}</small>}
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- 1 · Parts of the systems (tap a chip or the figure) ---------- */
const FEMALE = [
  ["ovary", "Ovaries", "Make eggs and female hormones. One egg is released each month after puberty."],
  ["tube", "Oviducts (fallopian tubes)", "Carry the egg to the uterus. This is where fertilisation happens."],
  ["uterus", "Uterus", "Where the foetus grows. Its lining thickens every cycle."],
  ["cervix", "Cervix", "The narrow opening between the uterus and the vagina."],
  ["vagina", "Vagina", "Receives sperm, and is the birth canal."],
];
const MALE = [
  ["testis", "Testes", "Make sperm and the hormone testosterone. The scrotum keeps them a little cooler than the body."],
  ["vas", "Vas deferens", "Long tubes that carry sperm up from each testis."],
  ["gland", "Seminal vesicles + prostate", "Add fluids that nourish sperm and help them move."],
  ["urethra", "Urethra", "A shared passage for urine and sperm."],
  ["bladder", "Urinary bladder", "Stores urine. It is not a reproductive organ."],
];

/* Shapes are drawn on a 2212 × 1659 canvas laid over the image.
   E = ellipse, P = filled path, L = thick line along a tube (centre-line + width) */
const E = (cx, cy, rx, ry, r = 0) => ({ t: "ellipse", cx, cy, rx, ry, transform: `rotate(${r} ${cx} ${cy})` });
const P = (d) => ({ t: "path", d });
const L = (d, w) => ({ t: "path", d, line: 1, style: { strokeWidth: w } });

const SHAPES = {
  f: {
    ovary: [E(620, 480, 105, 80, -10), E(1590, 480, 105, 80, 10)],
    tube: [
      L("M900 250 C800 160 640 150 540 220 C440 290 380 400 430 480 L520 500", 110),
      L("M1310 250 C1410 160 1570 150 1670 220 C1770 290 1830 400 1780 480 L1690 500", 110),
    ],
    uterus: [P("M870 400 C900 250 1000 240 1105 380 C1210 240 1310 250 1340 400 C1350 520 1290 650 1250 760 L1240 830 L970 830 C970 760 920 640 890 520 Z")],
    vagina: [P("M970 840 C950 1000 990 1100 1000 1250 L980 1450 C1000 1560 1100 1580 1105 1580 C1110 1580 1210 1560 1230 1450 L1210 1250 C1230 1100 1260 1000 1240 840 Z")],
    cervix: [E(1105, 920, 100, 80)],
  },
  m: {
    bladder: [E(1020, 660, 240, 170)],
    gland: [E(1095, 870, 110, 95), E(1265, 730, 45, 95, 25)],
    vas: [L("M860 1200 C740 1000 690 760 750 650 C800 580 950 570 1100 600 C1180 610 1230 640 1240 660", 28)],
    urethra: [L("M1080 810 C1070 900 1040 980 980 1010 C800 1030 600 1020 520 1080 C470 1150 470 1300 520 1420", 30)],
    testis: [E(760, 1330, 120, 150)],
  },
};
const DEBUG = false; // true = show every shape while you adjust them

function Diagram({ sex, on, set }) {
  const list = sex === "f" ? FEMALE : MALE;
  const shapes = Object.entries(SHAPES[sex] || {}).sort((a, b) => (a[0] === on) - (b[0] === on));
  return (
    <div className="t115-photo">
      <img
        src={sex === "f" ? femaleImg : maleImg}
        alt={`${sex === "f" ? "Female" : "Male"} reproductive system`}
        style={{ display: "block", width: "100%", maxWidth: "100%", height: "auto" }}
      />
      <svg className="t115-shapes" viewBox="0 0 2212 1659" preserveAspectRatio="xMidYMid meet">
        {shapes.flatMap(([id, arr]) =>
          arr.map(({ t, line, ...p }, k) => {
            const Tag = t;
            const name = list.find((x) => x[0] === id)?.[1] || id;
            return (
              <Tag
                key={`${id}-${k}`}
                {...p}
                className={cx("t115-sh", line && "ln", on === id && "on", DEBUG && "dbg")}
                role="button"
                tabIndex={0}
                aria-label={name}
                onClick={() => set(id)}
                onKeyDown={(e) => e.key === "Enter" && set(id)}
              />
            );
          })
        )}
      </svg>
    </div>
  );
}
function Parts() {
  const [sex, setSex] = useState("f");
  const [on, setOn] = useState(null);
  const list = sex === "f" ? FEMALE : MALE;
  const cur = list.find((p) => p[0] === on);
  return (
    <div className="t115-lab">
      <div className="t115-btns">
        {[["f", "Female system"], ["m", "Male system"]].map(([k, l]) => (
          <button key={k} className={cx("t115-chip", sex === k && "is-on")} onClick={() => { setSex(k); setOn(null); }}>{l}</button>
        ))}
      </div>
      <Diagram sex={sex} on={on} set={setOn} />
      <div className="t115-btns">
        {list.map(([id, n]) => <button key={id} className={cx("t115-chip", on === id && "is-on")} onClick={() => setOn(id)}>{n}</button>)}
      </div>
      <div className="t115-callout good">
        <b>{cur ? cur[1] : "Tap a part"}</b>{cur ? cur[2] : "Tap the figure or a label to see what each part does."}
      </div>
    </div>
  );
}

/* ---------- 2 · Gametes (real chromosomes: body cell → meiosis → gametes → zygote) ---------- */
const PAIRS = 23;
const gridPos = (i) => { const row = Math.floor(i / 6), n = row < 3 ? 6 : 5, c = i % 6; return [(c - (n - 1) / 2) * 24, (row - 1.5) * 26]; };
const rodH = (i) => 24 - i * 0.5;
const spiral = (j, n, r0 = 22) => { const r = Math.sqrt((j + 0.5) / n) * r0, a = j * 2.4; return [Math.cos(a) * r, Math.sin(a) * r]; };

const STAGES = [
  ["Body cell", "46", "Every human body cell has 46 chromosomes, in 23 pairs. One of each pair came from the mother (pink) and one from the father (blue)."],
  ["Meiosis", "46 → 23 + 23", "The pairs separate. Each new cell gets one chromosome from every pair, in a random mix of pink and blue. The number is halved."],
  ["Gametes", "23 each", "Sperm and egg each carry 23 chromosomes, but they differ greatly in size, number and structure."],
  ["Fertilisation", "23 + 23 = 46", "The sperm fuses with the egg. The zygote has the full 46 again, with half from each parent."],
];
const TABLE = [["Size", "Very small", "Large"], ["Number produced", "Millions", "Few"], ["Stored nutrients", "Absent", "Present"], ["Motility", "Actively motile", "Non-motile"]];

function Gametes() {
  const [s, setS] = useState(0);
  const flip = useMemo(() => Array.from({ length: PAIRS }, () => R() < 0.5), []);
  const early = s < 2;
  return (
    <div className="t115-lab">
      <div className="t115-btns" role="tablist">
        {STAGES.map((st, k) => (
          <button key={k} role="tab" aria-selected={k === s} className={cx("t115-chip", k === s && "is-on")} onClick={() => setS(k)}>{st[0]}</button>
        ))}
      </div>

      {early ? (
        <svg className="t115-gsvg" viewBox="0 0 360 220" role="img" aria-label={s === 0 ? "One body cell with 46 chromosomes" : "Meiosis: two cells with 23 chromosomes each"}>
          <g className="t115-cellg" style={{ transform: s === 0 ? "translate(180px,110px) scale(1)" : "translate(90px,110px) scale(0.8)" }}>
            <circle r="100" className="t115-cell" />
          </g>
          <g className="t115-cellg" style={{ transform: s === 0 ? "translate(180px,110px) scale(1)" : "translate(270px,110px) scale(0.8)", opacity: s === 0 ? 0 : 1 }}>
            <circle r="100" className="t115-cell" />
          </g>
          <circle cx="180" cy="110" r="78" className="t115-nuc" style={{ opacity: s === 0 ? 1 : 0 }} />
          {Array.from({ length: PAIRS }, (_, i) => {
            const [gx, gy] = gridPos(i), h = rodH(i);
            return [0, 1].map((k) => {
              const left = (k === 0) === flip[i];
              const x = s === 0 ? 180 + gx + (k ? 4.5 : -4.5) : (left ? 90 : 270) + gx;
              return (
                <g key={i + "-" + k} className={cx("t115-chr", k ? "f" : "m")} style={{ transform: `translate(${x}px,${110 + gy}px)`, transitionDelay: `${i * 25}ms` }}>
                  <rect x="-2.5" y={-h / 2} width="5" height={h} rx="2.5" />
                  <rect x="-2.5" y="-1" width="5" height="2" className="t115-band" />
                </g>
              );
            });
          })}
        </svg>
      ) : (
        <svg className="t115-gsvg" viewBox="0 0 360 200" role="img" aria-label="Sperm and egg">
          <circle cx="110" cy="100" r="76" className={cx("t115-zona", s === 3 && "z")} />
          <circle cx="110" cy="100" r="70" className={cx("t115-eggbody", s === 3 && "z")} />
          <circle cx="110" cy="100" r="28" className={cx("t115-eggnuc", s === 3 && "z")} />
          {Array.from({ length: 23 }, (_, j) => {
            const [x, y] = s === 3 ? spiral(2 * j, 46) : spiral(j, 23);
            return <circle key={"g" + j} r="2.6" className="t115-pip g" style={{ transform: `translate(${110 + x}px,${100 + y}px)` }} />;
          })}
          {Array.from({ length: 23 }, (_, j) => {
            const [x, y] = s === 3 ? spiral(2 * j + 1, 46) : [0, 0];
            return <circle key={"b" + j} r="2.6" className="t115-pip b" style={{ transform: `translate(${110 + x}px,${100 + y}px)`, opacity: s === 3 ? 1 : 0 }} />;
          })}
          <g className="t115-spermg" style={{ transform: `translate(${s === 3 ? -64 : 0}px,0)`, opacity: s === 3 ? 0.3 : 1 }}>
            <path d="M275 100 q12 -9 24 0 t24 0 t24 0" className="t115-tail" />
            <rect x="262" y="97.5" width="14" height="5" rx="2" className="t115-mid" />
            <ellipse cx="250" cy="100" rx="12" ry="8" className="t115-head" />
            <ellipse cx="245" cy="100" rx="5" ry="6" className="t115-acro" />
          </g>
          <text x="110" y="194">{s === 3 ? "Zygote · 46" : "Egg · 23"}</text>
          {s === 2 && <text x="298" y="128">Sperm · 23</text>}
        </svg>
      )}

      <p className="t115-legend">
        {early ? <><i className="m" /> from mother <i className="f" /> from father</> : <><i className="g" /> from egg <i className="f" /> from sperm</>}
      </p>
      <div className="t115-callout good"><b>{STAGES[s][1]}</b>{STAGES[s][2]}</div>

      {s === 2 && (
        <div className="t115-tbl-wrap">
          <table className="t115-tbl">
            <thead><tr><th>Feature</th><th>Sperm</th><th>Egg</th></tr></thead>
            <tbody>{TABLE.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      <div className="t115-btns">
        <button className="t115-btn ghost" disabled={s === 0} onClick={() => setS(s - 1)}>Back</button>
        <button className="t115-btn" disabled={s === 3} onClick={() => setS(s + 1)}>Next stage</button>
      </div>
    </div>
  );
}

/* ---------- 3 · Sperm meets egg (race → fertilisation → first divisions → implantation) ---------- */
const N = 10, LANE = (i) => 32 + i * 17, START = 46, MID = 110;
const wave = (top) => {
  let d = top ? "M0 0H400V9" : "M0 220H400V211";
  for (let i = 0; i < 20; i++) d += `q-10 ${top ? 14 : -14} -20 0`;
  return d + "Z";
};
const WALL_TOP = wave(true), WALL_BOT = wave(false);
const CELL_R = { 1: 30, 2: 19, 4: 15, 8: 11, 16: 8 };
const layout = (n, r) =>
  n === 1 ? [[0, 0]] : n === 2 ? [[-20, 0], [20, 0]] : n === 4 ? [[-15, -15], [15, -15], [-15, 15], [15, 15]]
  : Array.from({ length: n }, (_, j) => spiral(j, n, 44 - r));
const CAPS = ["Zygote · 1 cell", "2 cells", "4 cells", "8 cells", "Ball of cells"];

function Race() {
  const [pick, setPick] = useState(null);
  const [x, setX] = useState(Array(N).fill(START));
  const [ph, setPh] = useState(0);
  const [cells, setCells] = useState(1);
  const [imp, setImp] = useState(false);
  const win = useRef(0);
  const go = () => {
    win.current = Math.floor(R() * N);
    setPh(1);
    setX(x.map((_, i) => (i === win.current ? 284 : 110 + R() * 120)));
    setTimeout(() => setPh(2), 2900);
  };
  const reset = () => { setPh(0); setX(Array(N).fill(START)); setCells(1); setPick(null); setImp(false); };
  const fused = ph === 2, won = pick === win.current;
  const r = CELL_R[cells], pts = layout(cells, r);
  return (
    <div className="t115-lab">
      {ph === 0 && <p>Millions of sperm swim towards the egg, but only one can fuse with it. Tap a sperm to back it, then release them.</p>}
      <svg className="t115-scene" viewBox="0 0 400 220" role="img" aria-label="Sperm swimming through the oviduct towards an egg">
        <defs>
          <linearGradient id="t115-sc1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2a070d" /><stop offset="0.6" stopColor="#4a0f17" /><stop offset="1" stopColor="#6b1620" />
          </linearGradient>
          <radialGradient id="t115-eglow"><stop offset="0" stopColor="#fbbf24" stopOpacity="0.45" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></radialGradient>
          <radialGradient id="t115-eggg" cx="0.4" cy="0.35"><stop offset="0" stopColor="#fffbeb" /><stop offset="1" stopColor="#fde7b0" /></radialGradient>
        </defs>
        <rect width="400" height="220" fill="url(#t115-sc1)" />
        <circle cx="336" cy={MID} r="100" fill="url(#t115-eglow)" />
        <path d={WALL_TOP} className="t115-wall" />
        <path d={WALL_BOT} className="t115-wall" />

        <g transform={`translate(336 ${MID})`}>
          {Array.from({ length: 18 }, (_, k) => (
            <circle key={k} r="4.5" className="t115-corona" cx={Math.cos((k / 18) * 6.283) * 58} cy={Math.sin((k / 18) * 6.283) * 58} />
          ))}
          <circle r="54" className="t115-zona" />
          <circle r="47" fill="url(#t115-eggg)" className="t115-eggbody" />
          <circle r="15" className={cx("t115-eggnuc", fused && "z")} />
          {fused && <circle r="50" className="t115-ripple" />}
        </g>
        <text x="336" y="188">{fused ? "Zygote · 46" : "Egg · 23"}</text>

        {x.map((px, i) => {
          const w = ph > 0 && i === win.current;
          const xx = fused && w ? 336 : px, yy = w ? MID : LANE(i);
          return (
            <g key={i} role="button" tabIndex={ph === 0 ? 0 : -1} aria-label={`Sperm ${i + 1}`}
              className={cx("t115-sp", ph === 0 && "idle", ph === 1 && "go", pick === i && "me", fused && !w && "gone", fused && w && "in")}
              style={{ transform: `translate(${xx}px, ${yy}px)` }}
              onClick={() => ph === 0 && setPick(i)}
              onKeyDown={(e) => e.key === "Enter" && ph === 0 && setPick(i)}>
              <rect x="-44" y="-8" width="56" height="16" fill="transparent" />
              <circle r="9" className="halo" />
              <g className="t115-tailg" style={{ animationDelay: `${-i * 0.13}s` }}>
                <path d="M-5 0 q-5 -4 -10 0 t-10 0 t-10 0 t-10 0" className="tail" />
              </g>
              <ellipse rx="5.5" ry="3.8" className="head" />
            </g>
          );
        })}
      </svg>

      {ph === 0 && <button className="t115-btn" disabled={pick === null} onClick={go}>{pick === null ? "Pick a sperm first" : "Release sperm"}</button>}

      {fused && (
        <>
          <div className="t115-callout good">
            <b>{won ? "Your sperm won" : "A different sperm won"}</b>
            Only one sperm fuses with the egg. Its 23 chromosomes join the egg's 23 to make a zygote with 46.
          </div>
          <h3>The zygote divides</h3>
          <p className="t115-rc-cap" aria-live="polite">{CAPS[Math.log2(cells)]}{imp ? " · implanted" : ""}</p>
          <svg className="t115-scene" viewBox="0 0 360 130" role="img" aria-label="Zygote dividing into a ball of cells">
            <defs>
              <linearGradient id="t115-sc2" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#2a070d" /><stop offset="1" stopColor="#4a0f17" />
              </linearGradient>
            </defs>
            <rect width="360" height="130" fill="url(#t115-sc2)" />
            <g className="t115-ball" style={{ transform: `translate(${imp ? 268 : 110}px, 65px)` }}>
              <circle r="48" className="t115-zona" />
              {pts.map(([px, py], j) => (
                <g key={j} className="t115-cg" style={{ transform: `translate(${px}px, ${py}px)` }}>
                  <circle r={r} className="t115-cellc" />
                  <circle r={r * 0.35} className="t115-cellc n" />
                </g>
              ))}
            </g>
            <path d="M252 0 q-8 16 0 32 t0 32 t0 32 t0 34 H360 V0 Z" className="t115-lining" />
            <text x="320" y="122">Uterine lining</text>
          </svg>
          <div className="t115-btns">
            {cells < 16 && <button className="t115-btn" onClick={() => setCells(cells * 2)}>Divide</button>}
            {cells >= 16 && !imp && <button className="t115-btn" onClick={() => setImp(true)}>Implant in the uterus</button>}
            <button className="t115-btn ghost" onClick={reset}>Race again</button>
          </div>
          {imp && <div className="t115-callout good"><b>Implantation</b>The ball of cells implants in the thick uterine lining. This marks the beginning of pregnancy.</div>}
        </>
      )}
    </div>
  );
}

/* ---------- 4 · The 28-day cycle (day scrubber) ---------- */
const PH = [
  [1, 5, "Menstruation", "The lining sheds, with blood, through the vagina.", "#c0392b"],
  [6, 13, "Lining rebuilds", "The lining gradually rebuilds while an egg matures in the ovary.", "#2563eb"],
  [14, 14, "Ovulation", "The ovary releases a mature egg.", "#f5b82e"],
  [15, 28, "Lining thickens", "Thick and rich in blood vessels. With no fertilisation it starts breaking down around day 28.", "#7c3aed"],
];
const lining = (d) => (d <= 5 ? 20 : d >= 28 ? 80 : Math.min(100, 20 + (d - 5) * 5));
function Cycle() {
  const [d, setD] = useState(1);
  const [ans, setAns] = useState(null);
  const p = PH.find((x) => d >= x[0] && d <= x[1]);
  return (
    <>
      <div className="t115-lab">
        <b>Day {d}: {p[2]}</b>
        <div className="t115-track" aria-hidden>
          {PH.map((x) => <span key={x[2]} className="t115-range" style={{ left: `${((x[0] - 1) / 28) * 100}%`, width: `${((x[1] - x[0] + 1) / 28) * 100}%`, background: x[4], opacity: 0.55 }} />)}
          <span className="t115-needle" style={{ left: `${((d - 0.5) / 28) * 100}%` }} />
        </div>
        <input className="t115-slider" type="range" min="1" max="28" value={d} onChange={(e) => setD(+e.target.value)} aria-label="Day of cycle" />
        <div className="t115-scale"><span>Day 1</span><span>Day 14</span><span>Day 28</span></div>
        <div className="t115-metric"><small>Thickness of uterine lining</small>
          <div className="t115-gauge">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < Math.round(lining(d) / 10) ? "on" : ""} />)}</div>
        </div>
        <p>{p[3]}</p>
        <small>Cycles last 21–35 days (often about 28) and begin at puberty, between ages 10 and 14. They stop around age 50.</small>
      </div>
      <h3>Rina's next period</h3>
      <p>Rina's period is every 28 days. Her last one started on 5 March. When is the next?</p>
      <div className="t115-btns">
        {["1 April", "2 April", "3 April", "5 April"].map((o) => <button key={o} className={cx("t115-chip", ans === o && (o === "2 April" ? "ok" : "bad"))} onClick={() => setAns(o)}>{o}</button>)}
      </div>
      {ans && <Fb ok={ans === "2 April"}>{ans === "2 April" ? "5 March + 28 days = 2 April (March has 31 days)." : "Count 28 days on from 5 March. March has 31 days."}</Fb>}
      <Judge hint="Tap each habit to see if it is good hygiene during a period." items={[
        { t: "Change pads every 4–6 hours", ok: 1, why: "More often if the flow is heavy." },
        { t: "Wash inside with soap", ok: 0, why: "Soap disturbs the natural bacterial balance." },
        { t: "Wash hands before and after changing", ok: 1, why: "Use soap and water." },
        { t: "Flush used pads down the toilet", ok: 0, why: "Wrap them and put them in a bin." },
      ]} />
    </>
  );
}

/* ---------- 5 · Boy or girl? (Punnett + random births) ---------- */
function Sex() {
  const [rev, setRev] = useState({});
  const [t, setT] = useState({ g: 0, b: 0 });
  const total = t.g + t.b;
  const cell = (r, c) => {
    const k = r + "" + c, boy = c === 1;
    return <button key={k} className={cx("t115-m-item", rev[k] && "ok")} onClick={() => setRev({ ...rev, [k]: 1 })}>{rev[k] ? (boy ? "XY boy" : "XX girl") : "?"}</button>;
  };
  return (
    <>
      <div className="t115-lab">
        <p>The mother's eggs always carry X. The father's sperm carry X or Y. Tap each box to see the baby.</p>
        <div className="t115-punnett">
          <span /><span>Sperm X</span><span>Sperm Y</span>
          <span>Egg X</span>{cell(0, 0)}{cell(0, 1)}
          <span>Egg X</span>{cell(1, 0)}{cell(1, 1)}
        </div>
        <Fb ok>Only the father's sperm decides the baby's sex.</Fb>
      </div>
      <h3>Does it even out?</h3>
      <div className="t115-lab">
        <div className="t115-btns">
          <button className="t115-btn" onClick={() => setT(R() < 0.5 ? { ...t, g: t.g + 1 } : { ...t, b: t.b + 1 })}>One birth</button>
          <button className="t115-btn ghost" onClick={() => { let g = 0; for (let i = 0; i < 100; i++) if (R() < 0.5) g++; setT({ g: t.g + g, b: t.b + 100 - g }); }}>100 births</button>
          <button className="t115-btn ghost" onClick={() => setT({ g: 0, b: 0 })}>Reset</button>
        </div>
        <div className="t115-split">
          <span style={{ width: total ? `${(t.g / total) * 100}%` : "50%", background: "var(--t115-rose)" }}>{total ? `${t.g} girls` : "girls"}</span>
          <span style={{ width: total ? `${(t.b / total) * 100}%` : "50%", background: "var(--t115-blue)" }}>{total ? `${t.b} boys` : "boys"}</span>
        </div>
        <small>With more births the split gets close to half and half. Choosing the sex through abortion upsets this balance, so prenatal sex determination is strictly prohibited by law in India.</small>
      </div>
    </>
  );
}

/* ---------- 6 · Pregnancy (month scrubber + care check) ---------- */
/* ---------- 6 · Pregnancy (full image + short explanation) ---------- */
const TRI = [
  ["1st trimester · months 1–3", "The fertilised egg becomes an embryo. Major organs start forming in the first two months. From the ninth week it is called a foetus."],
  ["2nd trimester · months 4–6", "The foetus grows bigger and stronger. The mother can usually feel it moving."],
  ["3rd trimester · months 7–9", "The baby grows rapidly and gets ready for life outside the womb."],
];
const STEPS = [
  ["Month 2", "Embryo", "The heart, brain and limbs begin to form."],
  ["Month 3", "Early foetus", "Now called a foetus. The face and fingers take shape."],
  ["Month 4", "Rapid growth", "The foetus grows quickly and starts to move."],
  ["Month 5", "Halfway point", "The mother can usually feel the movements."],
  ["Month 7", "Viable and active", "The organs are well developed and the baby is active."],
  ["Month 9", "Full term", "The baby is head-down and ready for birth."],
];

function Pregnancy() {
  return (
    <>
      <div className="t115-lab">
        <img
          src={fetusImg}
          alt="Human foetal development inside the womb, from month 2 to month 9"
          style={{ display: "block", width: "100%", height: "auto", borderRadius: 12 }}
        />
        <p>The womb grows as the baby grows. Pregnancy lasts about nine months, split into three trimesters.</p>
        {TRI.map((x) => <div key={x[0]} className="t115-callout good"><b>{x[0]}</b>{x[1]}</div>)}
      </div>

      <h3>What the pictures show</h3>
      <div className="t115-cards">
        {STEPS.map((s) => (
          <div key={s[0]} className="t115-m-item" style={{ cursor: "default" }}>
            <b>{s[0]} · {s[1]}</b>
            <small style={{ display: "block" }}>{s[2]}</small>
          </div>
        ))}
      </div>

      <div className="t115-callout good"><b>Birth</b>Strong uterine muscle contractions push the foetus through the birth canal. If that is unsafe, doctors may use medical or surgical help.</div>

      <Judge hint="Tap to see whether each choice helps or harms the mother and baby." items={[
        { t: "Balanced diet: proteins, vitamins, minerals", ok: 1, why: "Supports the baby's growth." },
        { t: "Regular medical check-ups", ok: 1, why: "Keeps both mother and baby safe." },
        { t: "Smoking or alcohol", ok: 0, why: "Harmful habits can damage the baby." },
        { t: "Medicines without medical advice", ok: 0, why: "Take only what a doctor advises." },
        { t: "Family support and rest", ok: 1, why: "Emotional well-being matters too." },
      ]} />
    </>
  );
}
/* ---------- 7 · Safe choices (what does each method prevent?) ---------- */
const METHODS = [
  ["Condom (barrier)", 1, 1], ["Oral pill (medicine)", 1, 0], ["Copper-T (IUD)", 1, 0], ["Surgical blocking of tubes", 1, 0],
];
function Safe() {
  const [a, setA] = useState({});
  const [chk, setChk] = useState(false);
  const tog = (i, k) => { setChk(false); setA({ ...a, [i + k]: !a[i + k] }); };
  const all = METHODS.every((m, i) => !!a[i + "p"] === !!m[1] && !!a[i + "s"] === !!m[2]);
  return (
    <>
      <div className="t115-callout"><b>Ready for it?</b>Sexual maturity (sperm production, periods) comes gradually. Emotional maturity takes longer. It means handling feelings, communicating clearly and making thoughtful decisions.</div>
      <div className="t115-lab">
        <p>For each method, switch on what it prevents.</p>
        {METHODS.map((m, i) => (
          <div key={m[0]} className="t115-btns">
            <b style={{ minWidth: 190 }}>{m[0]}</b>
            <button className={cx("t115-chip", a[i + "p"] && "is-on")} aria-pressed={!!a[i + "p"]} onClick={() => tog(i, "p")}>Pregnancy</button>
            <button className={cx("t115-chip", a[i + "s"] && "is-on")} aria-pressed={!!a[i + "s"]} onClick={() => tog(i, "s")}>STIs</button>
          </div>
        ))}
        <button className="t115-btn" onClick={() => setChk(true)}>Check</button>
        {chk && <Fb ok={all}>{all ? "Right. Only condoms also help stop STIs (gonorrhoea, herpes, syphilis, HIV). The others stop pregnancy only, so risks remain." : "Not yet. Think about which methods stop sperm physically."}</Fb>}
      </div>
    </>
  );
}

/* ---------- 8 · Pause and ponder (flip cards) ---------- */
const Q = [
  ["6", "Ravi's shoulders are broadening and his voice cracks. Which stage of life is he entering?", "Puberty (adolescence)."],
  ["7", "Rina's period occurs every 28 days. Her last was on 5 March. When is the next?", "2 April."],
  ["8", "A human zygote has just formed. How many chromosomes does it have?", "46: 23 from the sperm and 23 from the egg."],
  ["9", "What protective devices can reduce the spread of STIs during sexual activity?", "Barrier methods such as condoms."],
  ["10", "A couple uses oral contraceptive pills but not condoms. Which risks remain and why?", "STIs can still spread. Pills only stop pregnancy, and they do not act as a barrier."],
  ["11", "Human babies depend on adults for a long time. What might be the advantages and disadvantages?", "Advantage: time to learn, with care and protection. Disadvantage: parents need great energy, time and resources."],
];
function Flip({ n, q, a }) {
  const [f, setF] = useState(false);
  return (
    <button className={cx("t115-flip", f && "is-flip")} onClick={() => setF(!f)} aria-label={`Question ${n}. Tap to flip.`}>
      <span className="t115-flip-in">
        <span className="t115-face front"><small>Question {n}</small>{q}<em>Tap to flip</em></span>
        <span className="t115-face back"><small>Answer</small>{a}</span>
      </span>
    </button>
  );
}
const Ponder = () => (
  <>
    <div className="t115-ponder">{Q.map((x) => <Flip key={x[0]} n={x[0]} q={x[1]} a={x[2]} />)}</div>
    <div className="t115-callout good"><b>At a glance</b>Reproduction passes on life and genetic information. Sperm and egg fuse to make a zygote, which implants in the uterus and grows for about nine months.</div>
  </>
);

/* ---------- page ---------- */
const SLIDES = [
  ["11.5.1–3", "Meet the two systems", "Tap a part to see its job.", Parts],
  ["11.5.4", "How reproductive cells are made", "Gametes carry half the chromosomes.", Gametes],
  ["11.5.5", "When a sperm meets an egg", "Race to fertilisation.", Race],
  ["11.5.6", "The 28-day cycle", "Scrub through the days.", Cycle],
  ["Curiosity", "Who decides the baby's sex?", "X and Y chromosomes.", Sex],
  ["11.5.7–8", "Pregnancy and childbirth", "Nine months, three trimesters.", Pregnancy],
  ["11.5.9–10", "Preventing pregnancies and infections", "Know what each method does.", Safe],
  ["Pause & Ponder", "Think it over", "Flip each card for the answer.", Ponder],
];
export default function Reproduction115() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (n) => { if (n < 0 || n >= SLIDES.length) return; setDir(n > i ? 1 : -1); setI(n); };
  const [tag, title, sub, Body] = SLIDES[i];
  return (
    <div className="t115-page">
      <div className="t115-bars" role="tablist">
        {SLIDES.map((s, k) => <button key={k} role="tab" aria-selected={k === i} aria-label={s[1]} className={cx("t115-bar", k === i && "now")} onClick={() => go(k)} />)}
      </div>
      <div className="t115-slide" key={i} style={{ "--dir": dir }}>
        <div className="t115-hero">
          <span className="t115-tag">{tag}</span>
          <h1>{title}</h1>
          <p>{sub}</p>
        </div>
        <div className="t115-section"><Body /></div>
      </div>
      <div className="t115-footer">
        <button className="t115-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>Back</button>
        <small>{i + 1} / {SLIDES.length}</small>
        <button className="t115-btn" disabled={i === SLIDES.length - 1} onClick={() => go(i + 1)}>Next</button>
      </div>
    </div>
  );
}