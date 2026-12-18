import { useState } from "react";
import "./12.9 Patterns.css";

/* a simplified example of rock layers, newest at the top */
const LAYERS = [
  { name: "Top layer", sub: "Newest", color: "#e7cfa5", fossils: ["🦣", "🦬"], cx: 4, txt: "Mammals and early humans: the most complex forms are found in the newest layer." },
  { name: "Upper-middle layer", sub: "Newer", color: "#c9a574", fossils: ["🦖", "🦕"], cx: 3, txt: "Giant dinosaurs from long ago." },
  { name: "Lower-middle layer", sub: "Older", color: "#a98355", fossils: ["🐟", "🌿"], cx: 2, txt: "Fish and ancient plants." },
  { name: "Bottom layer", sub: "Oldest", color: "#7d5f3f", fossils: ["🦠", "🐚"], cx: 1, txt: "Simple organisms: older layers contain simpler organisms." },
];

function Layers() {
  const [sel, setSel] = useState(null);
  const c = sel !== null ? LAYERS[sel] : null;
  return (
    <>
      <div className="p129-dig">
        <div className="p129-strata">
          <div className="p129-grass">🌳 Ground level 🌱</div>
          {LAYERS.map((l, i) => (
            <button key={l.name} type="button" className={"p129-layer" + (sel === i ? " on" : "")} style={{ background: l.color }}
              onClick={() => setSel(sel === i ? null : i)}>
              <span className="p129-fos">{l.fossils.map((f) => <span key={f}>{f}</span>)}</span>
              <span className="p129-name"><b>{l.name}</b><small>{l.sub}</small></span>
              <span className="p129-cx" title="Complexity of organisms">{"●".repeat(l.cx) + "○".repeat(4 - l.cx)}</span>
            </button>
          ))}
        </div>
        <div className="p129-arrow">
          <span>Newer<br />More complex</span>
          <i />
          <span>Older<br />Simpler</span>
        </div>
      </div>
      {c ? (
        <div className="p129-def" key={sel}><b>{c.name} ({c.sub.toLowerCase()}):</b> {c.txt} <span className="p129-cxn">Complexity {"●".repeat(c.cx)}{"○".repeat(4 - c.cx)}</span></div>
      ) : <p className="p129-hint">Tap a layer to read about it.</p>}
    </>
  );
}

export default function Patterns129() {
  const [show, setShow] = useState(false);
  return (
    <div className="p129-page">
      <div><span className="p129-tag">12.9</span></div>
      <h1>Fossils as evidence</h1>
      <div className="p129-lab">
        <p>How do we know that diversity changes over time? Fossils are preserved remains of plants and animals found in layers of rocks, sand and mud. Tap the layers below (a simplified example) to see what each one holds.</p>
        <div className="p129-key"><b>Key idea:</b> Deeper layer → older → simpler organisms. Higher layer → newer → more complex forms.</div>
        <Layers />
        <div className="p129-meet"><b>In India:</b> some important fossils have been discovered in India, from giant dinosaurs to early humans and ancient plants.</div>
        <div className="p129-ponder">
          <b>Think:</b> Why are fossils called natural records?
          <div className="p129-row-c" style={{ marginTop: 8 }}>
            <button type="button" className="p129-chip" onClick={() => setShow(!show)}>{show ? "Hide answer" : "Show answer"}</button>
          </div>
          {show && <div style={{ marginTop: 8 }}>Fossils act as natural records that help us understand how life has changed over millions of years.</div>}
        </div>
      </div>
    </div>
  );
}