import { useState } from "react";
import "./12.8 Patterns.css";

const LANGS = [
  { k: "hi", lang: "Hindi", name: "bagh", color: "#f97316" },
  { k: "ta", lang: "Tamil", name: "puli", color: "#16a34a" },
  { k: "en", lang: "English", name: "tiger", color: "#0ea5e9" },
  { k: "fr", lang: "French", name: "tigre", color: "#a855f7" },
];
const ROWS = [
  { k: "tiger", e: "🐅", common: "Tiger", genus: "Panthera", species: "tigris" },
  { k: "mango", e: "🥭", common: "Mango", genus: "Mangifera", species: "indica" },
];
const CATS = [
  { k: "tigris", e: "🐅", common: "Tiger", species: "tigris" },
  { k: "leo", e: "🦁", common: "Lion", species: "leo" },
];

/* ---------- 1. one animal, many names ---------- */
function Names() {
  const [sci, setSci] = useState(false);
  return (
    <>
      <div className="p128-row-c">
        <button type="button" className={"p128-chip" + (!sci ? " on" : "")} onClick={() => setSci(false)}>Local names</button>
        <button type="button" className={"p128-chip" + (sci ? " on" : "")} onClick={() => setSci(true)}>Scientific name</button>
      </div>
      <div className="p128-center">🐅</div>
      <div className="p128-names">
        {LANGS.map((l, i) => (
          <div key={l.k + sci} className={"p128-bub" + (sci ? " sci" : "")} style={{ "--c": l.color, animationDelay: i * 0.08 + "s" }}>
            <small>{l.lang}</small>
            <b>{sci ? "Panthera tigris" : l.name}</b>
          </div>
        ))}
      </div>
      {sci ? (
        <div className="p128-box"><b>One name everywhere.</b> Whatever the language, scientists see the same name, so there is no confusion.</div>
      ) : (
        <div className="p128-box bad"><b>Confusion may arise!</b> People in different regions use different names for the same animal.</div>
      )}
    </>
  );
}

/* ---------- 2. Table 12.3 ---------- */
function Table() {
  const [pick, setPick] = useState(null);
  const r = pick && ROWS.find((x) => x.k === pick.k);
  return (
    <>
      <p>Table 12.3: tap the first or the second word of a scientific name.</p>
      <div className="p128-scroll">
        <table className="p128-tbl">
          <thead><tr><th>S. No.</th><th>Common name</th><th>Scientific name</th></tr></thead>
          <tbody>
            {ROWS.map((x, i) => (
              <tr key={x.k}>
                <td>{i + 1}</td>
                <td>{x.e} {x.common}</td>
                <td>
                  <button type="button" className={"p128-part g" + (pick && pick.k === x.k && pick.part === "g" ? " on" : "")} onClick={() => setPick({ k: x.k, part: "g" })}>{x.genus}</button>{" "}
                  <button type="button" className={"p128-part s" + (pick && pick.k === x.k && pick.part === "s" ? " on" : "")} onClick={() => setPick({ k: x.k, part: "s" })}>{x.species}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {r ? (
        <div className="p128-def" key={pick.k + pick.part}>
          {pick.part === "g"
            ? <><b><i>{r.genus}</i> is the genus.</b> A genus groups closely related species that share common features.</>
            : <><b><i>{r.species}</i> is the species.</b> A species is a group of similar individuals capable of interbreeding and producing offspring.</>}
        </div>
      ) : <p className="p128-hint">Tap a word to see what it means.</p>}
    </>
  );
}

/* ---------- 3. genus ring ---------- */
function Genus() {
  const [sel, setSel] = useState(null);
  const c = CATS.find((x) => x.k === sel);
  return (
    <>
      <p>Tiger and lion belong to the same genus, so they share the first word. Tap a cat.</p>
      <div className="p128-genus">
        <h3>Genus <i>Panthera</i> <small>the roaring cats</small></h3>
        <div className="p128-spcards">
          {CATS.map((x) => (
            <button key={x.k} type="button" className={"p128-sp" + (sel === x.k ? " on" : "")} onClick={() => setSel(sel === x.k ? null : x.k)}>
              <span>{x.e}</span><b>{x.common}</b><small>species <i>{x.species}</i></small>
            </button>
          ))}
        </div>
      </div>
      {c ? (
        <div className="p128-eq" key={c.k}>
          <span className="g">Panthera</span><i>+</i><span className="s">{c.species}</span><i>=</i><b>Panthera {c.species}</b>
        </div>
      ) : <p className="p128-hint">Tap a cat to build its scientific name.</p>}
      <div className="p128-meet"><b>Remember:</b> the genus and species names together form a unique scientific name used worldwide. Members of <i>Panthera</i> can roar and have a similar skull structure.</div>
    </>
  );
}

/* ---------- 4. write it correctly ---------- */
function Writer() {
  const [org, setOrg] = useState("tiger");
  const [mode, setMode] = useState("print");
  const [cap, setCap] = useState(false);
  const [low, setLow] = useState(false);
  const [style, setStyle] = useState("plain");
  const o = ROWS.find((x) => x.k === org);
  const genus = cap ? o.genus : o.genus.toLowerCase();
  const species = low ? o.species : o.species[0].toUpperCase() + o.species.slice(1);
  const need = mode === "print" ? "italic" : "underline";
  const okStyle = style === need;
  const done = cap && low && okStyle;
  const css = { fontStyle: style === "italic" ? "italic" : "normal", textDecoration: style === "underline" ? "underline" : "none" };
  const rules = [
    [true, "The name has two parts: genus and species."],
    [cap && low, "The genus comes first and starts with a capital letter. The species follows in small letters."],
    [okStyle, "Italics when printed, underlined when handwritten."],
  ];
  return (
    <>
      <p>Rules for writing scientific names. Fix the name below with the switches.</p>
      <div className="p128-row-c">
        {ROWS.map((x) => <button key={x.k} type="button" className={"p128-chip" + (org === x.k ? " on" : "")} onClick={() => setOrg(x.k)}>{x.e} {x.common}</button>)}
      </div>
      <div className="p128-row-c">
        <button type="button" className={"p128-chip" + (mode === "print" ? " on" : "")} onClick={() => setMode("print")}>🖨 Printed</button>
        <button type="button" className={"p128-chip" + (mode === "hand" ? " on" : "")} onClick={() => setMode("hand")}>✍ Handwritten</button>
      </div>
      <div className={"p128-pre" + (mode === "hand" ? " hand" : "") + (done ? " ok" : "")} style={css}>{genus} {species}</div>
      <div className="p128-row-c">
        <button type="button" className={"p128-chip" + (cap ? " on" : "")} onClick={() => setCap(!cap)}>Genus: capital letter</button>
        <button type="button" className={"p128-chip" + (low ? " on" : "")} onClick={() => setLow(!low)}>Species: small letters</button>
      </div>
      <div className="p128-row-c">
        {[["plain", "Plain"], ["italic", "Italics"], ["underline", "Underline"]].map(([k, t]) => (
          <button key={k} type="button" className={"p128-chip" + (style === k ? " on" : "")} onClick={() => setStyle(k)}>{t}</button>
        ))}
      </div>
      <ul className="p128-rules">
        {rules.map(([ok, t]) => <li key={t} className={ok ? "ok" : ""}><i>{ok ? "✔" : "✘"}</i> {t}</li>)}
      </ul>
      {style !== "plain" && !okStyle && <div className="p128-box bad">{mode === "print" ? "Printed names are written in italics." : "Handwritten names are underlined."}</div>}
      {done && <div className="p128-box">🎉 <b>Correct!</b> <i>{o.genus} {o.species}</i> follows all three rules.</div>}
    </>
  );
}

export default function Patterns128() {
  return (
    <div className="p128-page">
      <div><span className="p128-tag">12.8</span></div>
      <h1>Scientific naming: the binomial system</h1>
      <div className="p128-lab">
        <p>A tiger is called <i>bagh</i> in Hindi, <i>puli</i> in Tamil, tiger in English and <i>tigre</i> in French. To avoid confusion, scientists use a universal system called binomial nomenclature, introduced by Carolus Linnaeus in the 18th century. Every organism gets a two-part name in Latin or a Latinised form.</p>
        <div className="p128-key"><b>Key idea:</b> Genus + species = one scientific name for the whole world.</div>
        <Names />
        <hr />
        <Table />
        <hr />
        <Genus />
        <hr />
        <Writer />
      </div>
    </div>
  );
}