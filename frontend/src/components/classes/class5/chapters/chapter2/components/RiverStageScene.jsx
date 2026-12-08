
import React from "react";
import "./RiverStageScene.css";

const stageContent = {
  origin: {
    eyebrow: "THE BEGINNING",
    title: "Where does Godavari begin?",
    description:
      "The Godavari begins at Trimbakeshwar in the Western Ghats of Maharashtra.",
    fact: "📍 Trimbakeshwar, Maharashtra",
  },
  states: {
    eyebrow: "ACROSS INDIA",
    title: "States along its journey",
    description:
      "The Godavari travels through five states on its journey towards the Bay of Bengal.",
    fact: "Maharashtra · Chhattisgarh · Telangana · Odisha · Andhra Pradesh",
  },
  tributaries: {
    eyebrow: "RIVERS JOINING IN",
    title: "Meet the tributaries",
    description:
      "Smaller rivers join the Godavari and add more water to its flow.",
    fact: "Manjira · Indravati · Sabari",
  },
  landmarks: {
    eyebrow: "IMPORTANT PLACES",
    title: "Discover places along the journey",
    description:
      "Explore the dams, parks and wildlife areas shown on the textbook map.",
    fact: "Sriram Sagar Project · Polavaram Dam · Coringa Wildlife Sanctuary",
  },
  destination: {
    eyebrow: "THE END OF THE JOURNEY",
    title: "Where does Godavari meet the sea?",
    description:
      "After travelling 1,465 kilometres, the Godavari joins the Bay of Bengal.",
    fact: "🌊 Bay of Bengal",
  },
};

function OriginScene() {
  return (
    <svg viewBox="0 0 600 300" className="stage-art" role="img"
      aria-label="Mountain spring flowing into a river">
      <defs>
        <linearGradient id="originSky" x2="0" y2="1">
          <stop offset="0%" stopColor="#bce9f2" />
          <stop offset="100%" stopColor="#fff2d8" />
        </linearGradient>
        <linearGradient id="originWater" x2="0" y2="1">
          <stop offset="0%" stopColor="#8de5e7" />
          <stop offset="100%" stopColor="#249bb8" />
        </linearGradient>
      </defs>

      <rect width="600" height="300" rx="22" fill="url(#originSky)" />

      {/* distant hills */}
      <path d="M0 180 L110 55 L205 170 L310 35 L440 180 L520 90 L600 170 V300 H0Z"
        fill="#9abcae" />
      <path d="M110 55 L82 91 L110 78 L137 100 L158 84 L205 170Z"
        fill="#fff7e9" />
      <path d="M310 35 L276 82 L310 66 L345 94 L367 73 L440 180Z"
        fill="#fff7e9" />

      {/* foreground hills */}
      <path d="M0 190 Q130 145 245 195 T600 180 V300 H0Z" fill="#9acb91" />
      <path d="M0 230 Q150 190 300 230 T600 220 V300 H0Z" fill="#75b981" />

      {/* stream from mountain */}
      <path className="stage-stream"
        d="M310 120 C280 155 350 165 320 205 S370 235 350 300"
        fill="none" stroke="url(#originWater)" strokeWidth="25"
        strokeLinecap="round" />
      <path className="stage-stream-highlight"
        d="M310 120 C280 155 350 165 320 205 S370 235 350 300"
        fill="none" stroke="#e5ffff" strokeWidth="4"
        strokeLinecap="round" />

      {/* small rocks */}
      <ellipse cx="280" cy="248" rx="17" ry="8" fill="#a88768" />
      <ellipse cx="390" cy="270" rx="22" ry="9" fill="#b99572" />

      {/* trees */}
      <g className="stage-sway">
        <rect x="95" y="190" width="12" height="55" rx="5" fill="#956b4d" />
        <circle cx="100" cy="180" r="27" fill="#4c9b6b" />
        <circle cx="78" cy="193" r="19" fill="#70b97a" />
        <circle cx="120" cy="198" r="18" fill="#70b97a" />
      </g>

      <g className="stage-sway stage-sway-delay">
        <rect x="485" y="185" width="12" height="55" rx="5" fill="#956b4d" />
        <circle cx="490" cy="175" r="27" fill="#4c9b6b" />
        <circle cx="468" cy="190" r="19" fill="#70b97a" />
        <circle cx="510" cy="193" r="18" fill="#70b97a" />
      </g>

      <g className="stage-cloud">
        <ellipse cx="125" cy="75" rx="42" ry="14" fill="white" />
        <circle cx="105" cy="68" r="19" fill="white" />
        <circle cx="133" cy="61" r="23" fill="white" />
      </g>

      <g className="stage-sparkles">
        <circle cx="290" cy="225" r="4" fill="white" />
        <circle cx="370" cy="245" r="3" fill="white" />
        <circle cx="335" cy="265" r="3" fill="white" />
      </g>
    </svg>
  );
}

function StatesScene() {
  const states = [
    { name: "Maharashtra", x: 105, y: 100 },
    { name: "Chhattisgarh", x: 310, y: 65 },
    { name: "Telangana", x: 190, y: 195 },
    { name: "Odisha", x: 405, y: 155 },
    { name: "Andhra Pradesh", x: 420, y: 235 },
  ];

  return (
    <svg viewBox="0 0 600 300" className="stage-art" role="img"
      aria-label="Illustrated route through the five states">
      <rect width="600" height="300" rx="22" fill="#e8f4e8" />
      <path d="M0 65 Q140 15 270 65 T600 55 V300 H0Z" fill="#d4e9c9" />
      <path d="M0 230 Q150 190 300 230 T600 210 V300 H0Z" fill="#b7dba8" />

      {/* Decorative water */}
      <path d="M0 270 Q100 245 200 270 T400 260 T600 270 V300 H0Z"
        fill="#a4dce6" />

      {/* Schematic route — not to scale */}
      <path className="state-route"
        d="M105 100 Q180 65 240 120 T310 65 Q350 120 405 155 T420 235"
        fill="none" stroke="#299fbd" strokeWidth="8"
        strokeLinecap="round" strokeDasharray="12 10" />

      {states.map((state, index) => (
        <g key={state.name} className="state-marker"
          style={{ animationDelay: `${index * 0.25}s` }}>
          <circle cx={state.x} cy={state.y} r="17" fill="#fff1d6"
            stroke="#299fbd" strokeWidth="4" />
          <circle cx={state.x} cy={state.y} r="5" fill="#299fbd" />
          <text x={state.x} y={state.y + 34} textAnchor="middle"
            className="state-label">{state.name}</text>
        </g>
      ))}

      <text x="300" y="285" textAnchor="middle" className="scene-caption">
        Follow the Godavari through five states
      </text>
    </svg>
  );
}

function TributariesScene() {
  return (
    <svg viewBox="0 0 600 300" className="stage-art" role="img"
      aria-label="Three smaller streams joining a larger river">
      <rect width="600" height="300" rx="22" fill="#e6f5ed" />
      <path d="M0 50 Q160 10 300 60 T600 40 V300 H0Z" fill="#c6e5bd" />
      <path d="M0 240 Q180 205 320 245 T600 220 V300 H0Z" fill="#9ed39d" />

      {/* Tributary streams */}
      <path className="tributary-flow"
        d="M80 65 Q110 110 245 170"
        fill="none" stroke="#7bd8e3" strokeWidth="15" strokeLinecap="round" />
      <path className="tributary-flow tributary-flow-two"
        d="M300 45 Q280 100 300 170"
        fill="none" stroke="#7bd8e3" strokeWidth="15" strokeLinecap="round" />
      <path className="tributary-flow tributary-flow-three"
        d="M520 65 Q470 120 355 175"
        fill="none" stroke="#7bd8e3" strokeWidth="15" strokeLinecap="round" />

      {/* Main river */}
      <path d="M245 170 Q300 195 355 175 Q420 200 600 195 V300 H0 V265 Q150 235 245 170Z"
        fill="#38afc6" />
      <path className="stage-stream-highlight"
        d="M245 190 Q300 215 355 195 Q420 220 600 215"
        fill="none" stroke="#e8ffff" strokeWidth="5"
        strokeDasharray="15 18" />

      <text x="95" y="45" className="tributary-label">Manjira</text>
      <text x="300" y="28" textAnchor="middle" className="tributary-label">Indravati</text>
      <text x="500" y="45" textAnchor="middle" className="tributary-label">Sabari</text>
      <text x="300" y="275" textAnchor="middle" className="scene-caption">
        Smaller rivers join the Godavari
      </text>
    </svg>
  );
}

function LandmarksScene() {
  return (
    <svg viewBox="0 0 600 300" className="stage-art" role="img"
      aria-label="Illustrated dam, forest and wildlife">
      <rect width="600" height="300" rx="22" fill="#e5f3e9" />
      <circle cx="500" cy="55" r="28" fill="#ffe49a" />
      <path d="M0 190 Q150 130 300 190 T600 175 V300 H0Z" fill="#a8d59a" />

      {/* Reservoir */}
      <path d="M0 225 Q120 200 230 225 V300 H0Z" fill="#68c5d3" />
      <path d="M0 225 Q120 200 230 225"
        stroke="#d9ffff" strokeWidth="5" fill="none" />

      {/* Dam */}
      <path d="M210 115 L300 115 L320 230 L190 230Z" fill="#b99470" />
      <path d="M220 130 L292 130 L305 215 L205 215Z" fill="#d0b08a" />
      <path className="landmark-water"
        d="M250 215 Q245 245 260 265"
        fill="none" stroke="#61cddd" strokeWidth="12" strokeLinecap="round" />

      {/* Forest */}
      <g className="stage-sway">
        <rect x="410" y="155" width="12" height="60" fill="#94694c" />
        <circle cx="416" cy="145" r="33" fill="#4d9a66" />
        <circle cx="392" cy="163" r="21" fill="#71b77a" />
        <circle cx="440" cy="165" r="22" fill="#71b77a" />
      </g>
      <g className="stage-sway stage-sway-delay">
        <rect x="495" y="170" width="11" height="48" fill="#94694c" />
        <circle cx="500" cy="160" r="27" fill="#4d9a66" />
      </g>

      {/* Deer */}
      <g className="landmark-animal">
        <ellipse cx="470" cy="235" rx="25" ry="12" fill="#bd8a5c" />
        <circle cx="492" cy="218" r="10" fill="#bd8a5c" />
        <path d="M487 210 L480 196 M497 210 L505 196"
          stroke="#94694c" strokeWidth="3" fill="none" />
        <path d="M455 242 L452 260 M478 242 L481 260"
          stroke="#94694c" strokeWidth="5" />
      </g>

      <text x="250" y="95" textAnchor="middle" className="scene-caption">Dam</text>
      <text x="450" y="285" textAnchor="middle" className="scene-caption">Forest and wildlife</text>
    </svg>
  );
}

function DestinationScene() {
  return (
    <svg viewBox="0 0 600 300" className="stage-art" role="img"
      aria-label="River delta flowing into the Bay of Bengal">
      <defs>
        <linearGradient id="seaGradient" x2="0" y2="1">
          <stop offset="0%" stopColor="#82dce1" />
          <stop offset="100%" stopColor="#238eaf" />
        </linearGradient>
      </defs>
      <rect width="600" height="300" rx="22" fill="#d8f0ef" />
      <circle cx="490" cy="60" r="35" fill="#ffe49a" />

      {/* Delta land */}
      <path d="M0 65 Q150 90 240 140 Q320 165 380 300 H0Z"
        fill="#a9d49a" />
      <path d="M0 110 Q150 120 230 160 L300 300 H0Z"
        fill="#8bc58b" />

      {/* Sea */}
      <path d="M250 150 Q350 120 600 150 V300 H250Z"
        fill="url(#seaGradient)" />

      {/* River branches */}
      <path d="M0 100 Q120 125 230 160 Q290 190 350 245"
        fill="none" stroke="#4dbccc" strokeWidth="18" strokeLinecap="round" />
      <path d="M100 125 Q170 180 230 220"
        fill="none" stroke="#4dbccc" strokeWidth="11" strokeLinecap="round" />
      <path d="M200 150 Q270 135 350 175"
        fill="none" stroke="#4dbccc" strokeWidth="11" strokeLinecap="round" />

      {/* Sea waves */}
      <path className="sea-wave" d="M330 205 Q370 190 410 205 T490 205 T570 205"
        fill="none" stroke="#d8ffff" strokeWidth="5" strokeLinecap="round" />
      <path className="sea-wave sea-wave-two"
        d="M350 250 Q390 235 430 250 T510 250 T590 250"
        fill="none" stroke="#d8ffff" strokeWidth="4" strokeLinecap="round" />

      {/* Mangroves */}
      <g className="stage-sway">
        <path d="M400 150 L400 210 M400 175 L380 195 M400 175 L420 195"
          stroke="#866748" strokeWidth="7" fill="none" strokeLinecap="round" />
        <circle cx="400" cy="145" r="25" fill="#4e9b69" />
      </g>
      <g className="stage-sway stage-sway-delay">
        <path d="M465 145 L465 205 M465 170 L445 190 M465 170 L485 190"
          stroke="#866748" strokeWidth="7" fill="none" strokeLinecap="round" />
        <circle cx="465" cy="140" r="24" fill="#5aa875" />
      </g>

      <text x="450" y="285" textAnchor="middle" className="scene-caption">
        Bay of Bengal
      </text>
    </svg>
  );
}

const scenes = {
  origin: OriginScene,
  states: StatesScene,
  tributaries: TributariesScene,
  landmarks: LandmarksScene,
  destination: DestinationScene,
};

export default function RiverStageScene({ selected }) {
  const Scene = scenes[selected] || OriginScene;
  const content = stageContent[selected] || stageContent.origin;

  return (
    <div className="river-stage-content" key={selected}>
      <div className="river-stage-copy">
        <span className="river-detail-label">{content.eyebrow}</span>
        <h3>{content.title}</h3>
        <p>{content.description}</p>
        <strong>{content.fact}</strong>
      </div>

      <div className="river-stage-art-wrap">
        <Scene />
      </div>
    </div>
  );
}
