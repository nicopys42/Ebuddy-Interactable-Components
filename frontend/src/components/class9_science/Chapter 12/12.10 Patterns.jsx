import { useState } from "react";
import "./12.10 Patterns.css";

/* 24 species icons (illustrative) */
const SP = ["🐝", "🦋", "🐦", "🦜", "🐅", "🦌", "🐘", "🐢", "🐟", "🐸", "🌳", "🌴", "🌺", "🌾", "🍄", "🦠", "🐛", "🦉", "🐒", "🐍", "🦎", "🌻", "🐞", "🦅"];
const THREATS = [
  { k: "pol", e: "🏭", name: "Pollution", hit: [0, 1, 7, 8, 9, 15] },
  { k: "def", e: "🪓", name: "Deforestation", hit: [2, 3, 4, 5, 10, 11, 17, 18] },
  { k: "over", e: "🎣", name: "Overuse of resources", hit: [4, 5, 6, 7, 8, 10] },
  { k: "clim", e: "🌡️", name: "Climate change", hit: [0, 1, 9, 12, 13, 19, 20, 21] },
];

const WEB = [
  { k: "micro", e: "🦠", name: "Microorganisms", role: "Recycle nutrients", needs: [] },
  { k: "plant", e: "🌳", name: "Plants", role: "Produce food and oxygen", needs: ["micro", "pollin", "disp"] },
  { k: "pollin", e: "🐝", name: "Pollinators", role: "Pollinate flowers", needs: ["plant"] },
  { k: "disp", e: "🐦", name: "Seed dispersers", role: "Disperse seeds", needs: ["plant"] },
  { k: "herb", e: "🦌", name: "Plant-eating animals", role: "Feed on plants", needs: ["plant"] },
  { k: "carn", e: "🐅", name: "Meat-eating animals", role: "Feed on other animals", needs: ["herb"] },
];
const NAME = Object.fromEntries(WEB.map((w) => [w.k, w.name.toLowerCase()]));

/* how many steps after the removed species each group starts to decline */
function levels(gone) {
  const lv = { [gone]: 0 };
  let fr = [gone], n = 0;
  while (fr.length) {
    n++;
    const nx = [];
    WEB.forEach((w) => {
      if (lv[w.k] === undefined && w.needs.some((x) => fr.includes(x))) { lv[w.k] = n; nx.push(w.k); }
    });
    fr = nx;
  }
  return lv;
}

function Threats() {
  const [on, setOn] = useState({});
  const gone = new Set();
  THREATS.forEach((t) => on[t.k] && t.hit.forEach((i) => gone.add(i)));
  const pct = Math.round(((SP.length - gone.size) / SP.length) * 100);
  const col = pct > 66 ? "#16a34a" : pct > 33 ? "#f59e0b" : "#dc2626";
  return (
    <>
      <p>Human activities reduce biodiversity. Switch on a threat and watch the species disappear.</p>
      <div className="p1210-row-c">
        {THREATS.map((t) => (
          <button key={t.k} type="button" className={"p1210-chip" + (on[t.k] ? " on" : "")} onClick={() => setOn({ ...on, [t.k]: !on[t.k] })}>{t.e} {t.name}</button>
        ))}
      </div>
      <div className="p1210-grid">
        {SP.map((e, i) => <span key={i} className={"p1210-sp" + (gone.has(i) ? " gone" : "")}>{e}</span>)}
      </div>
      <div className="p1210-meter">
        <label>Biodiversity left: <b>{pct}%</b></label>
        <div><span style={{ width: pct + "%", background: col }} /></div>
      </div>
      {pct < 100 && <div className="p1210-box bad">The more threats, the fewer species survive. Each species plays an important role in nature.</div>}
    </>
  );
}

function Web() {
  const [gone, setGone] = useState(null);
  const lv = gone ? levels(gone) : {};
  const hit = Object.keys(lv).length - 1;
  return (
    <>
      <p>Species depend on each other. Tap a group to make it disappear and watch the others.</p>
      <div className="p1210-web">
        {WEB.map((w) => {
          const l = lv[w.k];
          const cls = l === 0 ? " gone" : l > 0 ? " dec" : "";
          return (
            <button key={w.k + (gone || "")} type="button" className={"p1210-node" + cls} style={{ "--d": (l || 0) * 0.6 + "s" }}
              onClick={() => setGone(gone === w.k ? null : w.k)}>
              <span className="e">{w.e}</span>
              <b>{w.name}</b>
              <small>{w.role}</small>
              {w.needs.length > 0 && <small className="nd">Depends on: {w.needs.map((x) => NAME[x]).join(", ")}</small>}
              {l === 0 && <em>Gone</em>}
              {l > 0 && <em>Declines (step {l})</em>}
            </button>
          );
        })}
      </div>
      {gone ? (
        <div className="p1210-box bad" key={gone}><b>Chain reaction!</b> When {NAME[gone]} disappear, {hit} other group{hit === 1 ? "" : "s"} that depend on them (directly or indirectly) may also decline in number and eventually disappear.</div>
      ) : <p className="p1210-hint">Tap a group to remove it.</p>}
      {gone && <div className="p1210-row-c"><button type="button" className="p1210-chip on" onClick={() => setGone(null)}>↺ Bring it back</button></div>}
    </>
  );
}

export default function Patterns1210() {
  const [show, setShow] = useState(false);
  return (
    <div className="p1210-page">
      <div><span className="p1210-tag">12.10</span></div>
      <h1>Biodiversity under threat</h1>
      <div className="p1210-lab">
        <p>Each species, large or small, plays an important role in nature. Plants produce food and oxygen, animals pollinate flowers and disperse seeds, and microorganisms recycle nutrients.</p>
        <div className="p1210-key"><b>Key idea:</b> When one species disappears, others that depend on it may also decline in number and eventually disappear.</div>
        <Threats />
        <hr />
        <Web />
        <div className="p1210-ponder">
          <b>Think:</b> What could we do to protect biodiversity?
          <div className="p1210-row-c" style={{ marginTop: 8 }}>
            <button type="button" className="p1210-chip" onClick={() => setShow(!show)}>{show ? "Hide answer" : "Show answer"}</button>
          </div>
          {show && <div style={{ marginTop: 8 }}>The threats are pollution, deforestation, overuse of resources and climate change, so we can reduce pollution, protect forests, use resources wisely and help slow climate change.</div>}
        </div>
      </div>
    </div>
  );
}