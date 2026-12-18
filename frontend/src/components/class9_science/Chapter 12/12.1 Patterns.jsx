import { useState } from "react";
import "./12.1 Patterns.css";
import imgHim from "../asset/snow_lepoard.jpg";
import imgDes from "../asset/Thar_Dessert.avif";
import imgGha from "../asset/Lion.webp";
import imgSun from "../asset/Tiger_Sundarbans.webp";
import indiaMap from "../asset/India.avif";

const P = "d121-";

/* ---------- Slide 1 : many habitats ---------- */
const HAB = [
  { id: "him", name: "Himalaya", a: "Snow leopard", sky: ["#8fc1ea", "#e6f2fb"], note: "Mountains in the north: snow, glaciers and cold forests.", img: imgHim, pos: "60% 50%" },
  { id: "des", name: "Thar Desert", a: "Camel", sky: ["#f6c77a", "#fdecc4"], note: "The hot, dry west: sandy soil and very little rain.", img: imgDes, pos: "50% 55%" },
  { id: "gha", name: "Western Ghats", a: "Lion-tailed macaque", sky: ["#a5dbbd", "#e6f6ec"], note: "Rainy forests along the south-west, close to the Arabian Sea.", img: imgGha, pos: "50% 35%" },
  { id: "sun", name: "Sundarbans", a: "Tiger", sky: ["#b9dce4", "#eaf6f8"], note: "Mangrove forests where rivers meet the Bay of Bengal.", img: imgSun, pos: "52% 70%" },
];

function Scenery({ id }) {
  if (id === "him") return (
    <g>
      <polygon points="0,165 90,60 175,165" fill="#cbd6e3" />
      <polygon points="110,165 230,35 350,165" fill="#aebdd0" />
      <polygon points="300,165 360,90 400,165" fill="#cbd6e3" />
      <polygon points="90,60 75,84 105,84" fill="#fff" />
      <polygon points="230,35 208,70 252,70" fill="#fff" />
      <rect y="165" width="400" height="45" fill="#f3f7fb" />
    </g>
  );
  if (id === "des") return (
    <g>
      <circle cx="330" cy="48" r="22" fill="#fff3c4" />
      <path d="M0 175 Q90 128 190 172 T400 155 V210 H0Z" fill="#e0b25f" />
      <path d="M0 190 Q120 160 260 190 T400 185 V210 H0Z" fill="#d49f48" />
      <g stroke="#4f8a4a" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M55 180 V142 M55 163 H43 V150 M55 155 H67 V146" />
      </g>
    </g>
  );
  if (id === "gha") return (
    <g>
      <path d="M0 150 Q80 70 170 140 T330 115 T400 140 V210 H0Z" fill="#3f9462" />
      <path d="M0 180 Q120 130 250 175 T400 165 V210 H0Z" fill="#2d7a4d" />
      {[[40, 140], [90, 128], [300, 118], [350, 132]].map(([x, y]) => (
        <g key={x}><rect x={x - 2} y={y} width="4" height="20" fill="#5b4430" /><circle cx={x} cy={y - 4} r="14" fill="#1f6b43" /></g>
      ))}
      <path d="M120 150 H290" stroke="#6b4e34" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <rect y="165" width="400" height="45" fill="#5aa6b0" />
      <ellipse cx="200" cy="170" rx="110" ry="10" fill="#8a7a5a" />
      {[40, 110, 300, 360].map((x) => (
        <g key={x}>
          <path d={`M${x} 168 Q${x - 12} 150 ${x - 16} 140 M${x} 168 Q${x + 12} 150 ${x + 16} 140`} stroke="#5b4430" strokeWidth="3" fill="none" />
          <circle cx={x} cy="128" r="20" fill="#2f7d4f" />
        </g>
      ))}
    </g>
  );
}

function Animal({ id }) {
  if (id === "him") return (
    <g>
      <path d="M-30 -22 Q-60 -34 -52 -6" stroke="#cdd3da" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="0" cy="-22" rx="32" ry="13" fill="#dfe4ea" />
      {[[-16, -24], [-4, -18], [8, -26], [18, -20], [-24, -18]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill="#5b6470" />)}
      <rect x="-22" y="-14" width="7" height="14" rx="3" fill="#cfd5dc" />
      <rect x="14" y="-14" width="7" height="14" rx="3" fill="#cfd5dc" />
      <polygon points="30,-38 34,-48 40,-39" fill="#cfd5dc" />
      <circle cx="38" cy="-30" r="11" fill="#dfe4ea" />
      <circle cx="42" cy="-32" r="1.8" fill="#0f172a" />
    </g>
  );
  if (id === "des") return (
    <g>
      <ellipse cx="0" cy="-36" rx="30" ry="14" fill="#c89b5a" />
      <ellipse cx="-10" cy="-52" rx="9" ry="11" fill="#c89b5a" />
      <ellipse cx="12" cy="-52" rx="9" ry="11" fill="#c89b5a" />
      <path d="M26 -42 Q44 -58 46 -76" stroke="#c89b5a" strokeWidth="9" fill="none" strokeLinecap="round" />
      <ellipse cx="53" cy="-78" rx="11" ry="6" fill="#b88a4c" />
      <circle cx="52" cy="-81" r="1.6" fill="#0f172a" />
      {[-20, -10, 14, 24].map((x) => <line key={x} x1={x} y1="-28" x2={x} y2="0" stroke="#b88a4c" strokeWidth="5" strokeLinecap="round" />)}
    </g>
  );
  if (id === "gha") return (
    <g>
      <path d="M-10 -14 Q-42 -10 -34 -44" stroke="#25201e" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="-34" cy="-46" r="5" fill="#a8a8a8" />
      <ellipse cx="0" cy="-24" rx="13" ry="17" fill="#25201e" />
      <circle cx="4" cy="-50" r="15" fill="#b9b9b9" />
      <circle cx="4" cy="-50" r="9" fill="#2c2522" />
      <circle cx="7" cy="-52" r="1.6" fill="#fff" />
      <path d="M-8 -8 L-18 2 M8 -8 L18 2" stroke="#25201e" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <path d="M-30 -24 Q-56 -30 -50 -6" stroke="#e8892b" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="0" cy="-24" rx="32" ry="14" fill="#e8892b" />
      {[-18, -8, 2, 12, 22].map((x) => <path key={x} d={`M${x} -37 L${x + 3} -20`} stroke="#1f1a14" strokeWidth="3" />)}
      <rect x="-22" y="-14" width="8" height="14" rx="3" fill="#d97a1f" />
      <rect x="14" y="-14" width="8" height="14" rx="3" fill="#d97a1f" />
      <polygon points="30,-42 34,-52 41,-43" fill="#e8892b" />
      <circle cx="38" cy="-32" r="12" fill="#f0993a" />
      <path d="M32 -40 L34 -34 M38 -42 L39 -36" stroke="#1f1a14" strokeWidth="2" />
      <circle cx="42" cy="-34" r="1.8" fill="#0f172a" />
      <ellipse cx="46" cy="-28" rx="4" ry="3" fill="#fff" />
    </g>
  );
}

function Habitats() {
  const [id, setId] = useState("him");
  const h = HAB.find((x) => x.id === id);
  return (
    <>
      <p>Tap a region of India and see who lives there.</p>
      <div className={P + "lab"}>
        <div className={P + "photo"} key={id}>
  <img src={h.img} alt={h.a + " in " + h.name} style={{ objectPosition: h.pos }} />
  <span className={P + "cap"}>{h.name}: {h.a}</span>
</div>
        <div className={P + "row"}>
          {HAB.map((x) => (
            <button key={x.id} className={P + "chip" + (x.id === id ? " on" : "")} onClick={() => setId(x.id)}>{x.name}</button>
          ))}
        </div>
        <div className={P + "box"}><b>{h.name}</b>{h.note} Different soil and climate support different living things.</div>
      </div>
    </>
  );
}

//* ---------- shared map ---------- */
/* ---------- shared map (photo map, 740 x 740) ---------- */
const LBL = { fill: "#fff", stroke: "#0f172a", strokeWidth: 4, paintOrder: "stroke", fontSize: 17 };
const CAP = { fontSize: 18 };
const SEA = { fill: "#4b7a9a", fontStyle: "italic", fontSize: 18 };

function IndiaMap({ label, children }) {
  return (
    <svg className={P + "scene"} viewBox="0 0 740 740" role="img" aria-label={label}>
      <image href={indiaMap} x="0" y="0" width="740" height="740" />
      {/* hides the "INDIA" word printed on the image */}
      <rect x="535" y="630" width="150" height="48" fill="#fdfcf9" />
      {/* Andaman, Nicobar and Lakshadweep */}
      <g fill="#465a78">
        <ellipse cx="588" cy="598" rx="5" ry="30" transform="rotate(-6 588 598)" />
        <ellipse cx="598" cy="684" rx="5" ry="10" />
        <ellipse cx="602" cy="703" rx="6" ry="9" />
        <circle cx="188" cy="567" r="4" /><circle cx="180" cy="585" r="3.5" /><circle cx="192" cy="548" r="3" />
      </g>
      <text x="95" y="520" style={SEA}>Arabian Sea</text>
      <text x="520" y="480" style={SEA}>Bay of Bengal</text>
      {children}
    </svg>
  );
}

/* ---------- Slide 2 : endemic species ---------- */
const SP = [
  { id: "ltm", name: "Lion-tailed macaque", zone: "Western Ghats", at: [262, 600] },
  { id: "gib", name: "Great Indian bustard", zone: "dry western India (almost all live here)", at: [195, 272] },
  { id: "nfs", name: "Namdapha flying squirrel", zone: "North-East India", at: [640, 247] },
  { id: "awp", name: "Andaman wild pig", zone: "Andaman Islands", at: [588, 598] },
];

function Endemic() {
  const [sel, setSel] = useState(null);
  const s = SP.find((x) => x.id === sel);
  return (
    <>
      <div className={P + "def"}><b>Endemic species:</b> species that are restricted to a particular region and are not found naturally anywhere else in the world.</div>
      <div className={P + "lab"}>
        <IndiaMap label="Map of India">
          {SP.map((x) => <circle key={x.id} cx={x.at[0]} cy={x.at[1]} r="6" fill="#fff" fillOpacity=".6" />)}
          {s && (
            <g key={s.id}>
              <circle className={P + "pulse"} cx={s.at[0]} cy={s.at[1]} r="22" fill="none" stroke="#ef4444" strokeWidth="4" />
              <g className={P + "drop"}>
                <path d={`M${s.at[0]} ${s.at[1]} l-12 -30 a13.5 13.5 0 1 1 24 0 z`} fill="#ef4444" stroke="#fff" strokeWidth="2" />
                <circle cx={s.at[0]} cy={s.at[1] - 36} r="5" fill="#fff" />
              </g>
            </g>
          )}
          <text x="240" y="728" style={CAP}>{s ? s.name + ": only here" : "Pick a species below"}</text>
        </IndiaMap>
        <div className={P + "row"}>
          {SP.map((x) => (
            <button key={x.id} className={P + "chip" + (x.id === sel ? " on" : "")} onClick={() => setSel(x.id)}>{x.name}</button>
          ))}
        </div>
        <div className={P + "box"}>
          {s ? <><b>{s.name}</b>Found naturally only in: {s.zone}.</> : "Each species lives in a small part of the map. Tap one to drop its pin."}
        </div>
      </div>
    </>
  );
}

/* ---------- Slide 3 : biodiversity hotspots ---------- */
const HS = [
  { id: "him", name: "Himalaya", c: [360, 205], rx: 150, ry: 24, rot: 30, lab: [440, 205], dots: [[290, 160], [340, 200], [395, 240], [460, 268]], note: "High mountains with many species found nowhere else." },
  { id: "ib", name: "Indo-Burma", c: [610, 275], rx: 70, ry: 62, rot: 0, lab: [610, 190], dots: [[590, 255], [635, 240], [600, 300], [645, 290]], note: "North-East India joins this hotspot, with forests being cleared." },
  { id: "wg", name: "Western Ghats", c: [250, 535], rx: 17, ry: 125, rot: -13, lab: [135, 470], dots: [[232, 450], [238, 500], [252, 560], [268, 615]], note: "A thin strip of rainforest with a huge number of endemic species." },
  { id: "sd", name: "Sundaland (Nicobar Islands)", c: [600, 693], rx: 18, ry: 26, rot: 0, lab: [505, 700], dots: [[598, 684], [603, 705]], note: "Island forests with many unique species." },
];

function Hotspots() {
  const [endemic, setEndemic] = useState(false);
  const [loss, setLoss] = useState(false);
  const [pick, setPick] = useState(null);
  const hot = endemic && loss;
  const p = HS.find((h) => h.id === pick);
  return (
    <>
      <div className={P + "def"}><b>Biodiversity hotspot:</b> a region with a large number of endemic species that also faces significant habitat loss.</div>
      <div className={P + "lab"}>
        <IndiaMap label="Biodiversity hotspots of India">
          {HS.map((h) => (
            <g key={h.id} className={P + "zone"} tabIndex="0" role="button" aria-label={h.name} onClick={() => setPick(h.id)} onKeyDown={(e) => e.key === "Enter" && setPick(h.id)}>
              <g transform={`rotate(${h.rot} ${h.c[0]} ${h.c[1]})`}>
                <ellipse cx={h.c[0]} cy={h.c[1]} rx={h.rx} ry={h.ry} className={hot ? P + "hot " + P + "glow" : P + "zone-off"} />
              </g>
              {endemic && h.dots.map(([x, y], i) => <circle key={i} className={P + "pop"} cx={x} cy={y} r="7" fill="#10b981" stroke="#fff" strokeWidth="2" />)}
              {loss && h.dots.map(([x, y], i) => (
                <path key={i} className={P + "pop"} d={`M${x + 10} ${y - 5} l10 10 m0 -10 l-10 10`} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
              ))}
              {hot && <text x={h.lab[0]} y={h.lab[1]} style={LBL}>{h.name.split(" (")[0]}</text>}
            </g>
          ))}
        </IndiaMap>
        <div className={P + "row"}>
          <button className={P + "chip" + (endemic ? " on" : "")} onClick={() => setEndemic(!endemic)}>Many endemic species</button>
          <button className={P + "chip" + (loss ? " on" : "")} onClick={() => setLoss(!loss)}>Habitat loss</button>
        </div>
        <div className={P + "box"}>
          {hot
            ? <><b>Hotspots found!</b>Both conditions meet in these four regions. {p ? p.name + ": " + p.note : "Tap a region to read about it."}</>
            : "Switch on both layers. A region becomes a hotspot only when it has many endemic species and is losing habitat."}
        </div>
      </div>
    </>
  );
}
const SLIDES = [
  { tag: "12.1", t: "India: a land of many habitats", C: Habitats },
  { tag: "12.1", t: "Species found only in India", C: Endemic },
  { tag: "12.1", t: "India as a biodiversity hotspot", C: Hotspots },
];

export default function Diversity121() {
  const [i, setI] = useState(0);
  const S = SLIDES[i];
  return (
    <div className={P + "page"}>
      <span className={P + "tag"}>{S.tag}</span>
      <h1>India as a Biodiversity Hotspot</h1>
      <div className={P + "bars"}>
        {SLIDES.map((_, k) => <button key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={"Slide " + (k + 1)} />)}
      </div>
      <div className={P + "lab"} style={{ background: "transparent", border: 0, padding: 0 }}>
        <h2>{S.t}</h2>
        <S.C key={i} />
      </div>
      <div className={P + "foot"}>
        <button className={P + "btn"} disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
        <span>{i + 1} / {SLIDES.length}</span>
        <button className={P + "btn"} disabled={i === SLIDES.length - 1} onClick={() => setI(i + 1)}>Next</button>
      </div>
    </div>
  );
}