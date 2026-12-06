import React, { useEffect, useState } from "react";
import {
  CloudRain,
  Sun,
  Droplets,
  Volume2,
  VolumeX,
  RotateCcw,
  Sprout,
  Waves,
  Check,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import "./Groundwater.css";
import Wally from "../../../components/Wally.jsx";
const STAGES = [
  {
    id: "rain",
    label: "Make it Rain",
    emoji: "🌧️",
    dialogue:
      "Look! Rain is falling on the land. Some rainwater flows away, but some of it slowly enters the soil. Let's see where it goes!",
    fact: "Rainwater is an important source of groundwater recharge.",
  },
  {
    id: "infiltration",
    label: "Water seeps in",
    emoji: "💧",
    dialogue:
      "Wonderful! Some rainwater is soaking into the ground. This movement of water into the soil is called infiltration.",
    fact: "Water can move through tiny spaces between soil particles.",
  },
  {
    id: "waterTable",
    label: "Discover groundwater",
    emoji: "🌊",
    dialogue:
      "The water has moved deeper underground and collected in spaces between soil and rocks. This water is called groundwater!",
    fact: "Groundwater is water found below Earth's surface.",
  },
  {
    id: "pump",
    label: "Use a hand pump",
    emoji: "🚰",
    dialogue:
      "People can bring groundwater to the surface using wells and hand pumps. Let's operate the pump and see!",
    fact: "Wells and hand pumps can help people access groundwater.",
  },
];

export default function Groundwater() {
  const [stage, setStage] = useState("intro");
  const [rainLevel, setRainLevel] = useState(0);
  const [infiltration, setInfiltration] = useState(false);
  const [pumpCount, setPumpCount] = useState(0);
  const [treePlanted, setTreePlanted] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [showFact, setShowFact] = useState(false);
  const wallyPositions = {
    intro: { x: 50, y: 48 },
    rain: { x: 18, y: 48 },
    infiltration: { x: 35, y: 25 },
    waterTable: { x: 58, y: 12 },
    pump: { x: 78, y: 48 },
  };

  const wallyPosition = wallyPositions[stage] || wallyPositions.intro;
  const completed = [
    rainLevel > 0,
    infiltration,
    stage === "waterTable" || stage === "pump" || pumpCount > 0,
    pumpCount > 0,
  ].filter(Boolean).length;

  const currentStage = STAGES.find((item) => item.id === stage);

  const dialogue =
    stage === "intro"
      ? "Hello, explorer! I'm Wally. Have you ever wondered where rainwater goes after it falls on the ground? Let's travel underground and find out!"
      : stage === "rain"
        ? rainLevel > 0
          ? "Splish, splash! Rain is falling. Some water runs over the land, while some starts soaking into the soil. What an exciting journey!"
          : STAGES[0].dialogue
        : stage === "infiltration"
          ? infiltration
            ? "You did it! Watch the blue droplets move down through the soil. This process is called infiltration. The water is travelling deeper!"
            : STAGES[1].dialogue
          : stage === "waterTable"
            ? STAGES[2].dialogue
            : stage === "pump"
              ? pumpCount > 0
                ? "Hooray! You operated the hand pump. Groundwater has been brought up to the surface. Remember, we should use it wisely!"
                : STAGES[3].dialogue
              : "Let's protect our groundwater!";

  useEffect(() => {
    if (!voiceOn || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(dialogue);
    utterance.rate = 0.95;
    utterance.pitch = 1.15;
    window.speechSynthesis.speak(utterance);

    return () => window.speechSynthesis.cancel();
  }, [dialogue, voiceOn]);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function makeItRain() {
    setRainLevel((prev) => Math.min(prev + 1, 3));
    setStage("rain");
    setShowFact(false);
  }

  function startInfiltration() {
    setInfiltration(true);
    setStage("infiltration");
    setShowFact(false);
  }

  function discoverWaterTable() {
    setStage("waterTable");
    setShowFact(false);
  }

  function operatePump() {
    setPumpCount((prev) => prev + 1);
    setStage("pump");
    setShowFact(false);
  }

  function resetSimulation() {
    setStage("intro");
    setRainLevel(0);
    setInfiltration(false);
    setPumpCount(0);
    setTreePlanted(false);
    setShowFact(false);
  }

  function nextStep() {
    if (stage === "intro") {
      setStage("rain");
    } else if (stage === "rain") {
      if (rainLevel === 0) makeItRain();
      else startInfiltration();
    } else if (stage === "infiltration") {
      if (!infiltration) startInfiltration();
      else discoverWaterTable();
    } else if (stage === "waterTable") {
      setStage("pump");
    } else if (stage === "pump") {
      if (pumpCount === 0) operatePump();
      else setShowFact(true);
    }
  }

  return (
    <div className="groundwater">
      <div className="gw-toolbar">
        <div className="gw-progress">
          <span className="gw-toolbar-label">GROUNDWATER JOURNEY</span>
          {STAGES.map((item, index) => {
            const active = stage === item.id;
            const done =
              (index === 0 && rainLevel > 0) ||
              (index === 1 && infiltration) ||
              (index === 2 && ["waterTable", "pump"].includes(stage)) ||
              (index === 3 && pumpCount > 0);

            return (
              <button
                key={item.id}
                className={`gw-pill ${active ? "active" : ""} ${done ? "done" : ""}`}
                onClick={() => {
                  setStage(item.id);
                  setShowFact(false);
                }}
              >
                <span>{item.emoji}</span>
                {item.label}
                {done && <Check size={12} />}
              </button>
            );
          })}
        </div>

        <div className="gw-actions">
          <button
            className={`gw-icon-btn ${voiceOn ? "active" : ""}`}
            onClick={() => setVoiceOn((prev) => !prev)}
            title={voiceOn ? "Turn voice off" : "Read Wally's dialogue"}
          >
            {voiceOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            className="gw-icon-btn"
            onClick={resetSimulation}
            title="Restart simulation"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className={`gw-stage gw-stage-${stage}`}>
        <svg
          className="gw-scene"
          viewBox="0 0 900 430"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Animated underground soil cross-section showing rainwater entering the ground and collecting as groundwater"
        >
          <defs>
            <linearGradient id="gwSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#effaff" />
            </linearGradient>
            <linearGradient id="gwSoil" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b77945" />
              <stop offset="100%" stopColor="#8b5e3c" />
            </linearGradient>
            <linearGradient id="gwRock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b6a18b" />
              <stop offset="100%" stopColor="#8b7b6b" />
            </linearGradient>
            <linearGradient id="gwWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          <rect width="900" height="430" fill="url(#gwSky)" />

          {/* Sky */}
          <circle cx="760" cy="65" r="31" fill="#facc15" />
          <circle cx="760" cy="65" r="40" fill="#fde68a" opacity=".35" />

          <g fill="#ffffff" opacity=".95">
            <ellipse cx="175" cy="72" rx="55" ry="20" />
            <ellipse cx="205" cy="59" rx="35" ry="27" />
            <ellipse cx="238" cy="75" rx="40" ry="18" />
          </g>
          {/* Natural falling rain */}
          {rainLevel > 0 && (
            <g className="gw-rain-shower">
              {Array.from({ length: 30 }).map((_, index) => {
                const x = 25 + index * 30;

                return (
                  <line
                    key={index}
                    className="gw-rain-drop"
                    x1={x}
                    y1="-20"
                    x2={x - 5}
                    y2="25"
                    stroke="#0284c7"
                    strokeWidth="3"
                    strokeLinecap="round"
                    style={{
                      animationDelay: `${(index % 6) * 0.16}s`,
                    }}
                  />
                );
              })}
            </g>
          )}

          {/* Ground surface */}
          <path
            d="M0 190 Q180 174 350 190 T650 185 T900 190 L900 430 L0 430 Z"
            fill="url(#gwSoil)"
          />
          <path
            d="M0 190 Q180 174 350 190 T650 185 T900 190 L900 222 Q650 215 450 220 T0 222 Z"
            fill="#65a30d"
          />

          {/* Grass details */}
          {Array.from({ length: 38 }).map((_, index) => (
            <path
              key={index}
              d={`M${index * 25} 190 q-5 -12 -8 -17`}
              stroke="#15803d"
              strokeWidth="3"
              fill="none"
            />
          ))}

          {/* Underground soil layers */}
          <rect x="0" y="222" width="900" height="92" fill="#b77945" />
          <rect x="0" y="314" width="900" height="116" fill="url(#gwRock)" />

          <path
            d="M0 314 Q150 302 300 316 T600 311 T900 318"
            fill="none"
            stroke="#7c5b43"
            strokeWidth="5"
            opacity=".65"
          />

          {/* Soil particles */}
          {Array.from({ length: 55 }).map((_, index) => (
            <circle
              key={index}
              cx={((index * 73) % 880) + 10}
              cy={235 + ((index * 37) % 160)}
              r={2 + (index % 3)}
              fill={index % 2 ? "#6b442c" : "#d6a16d"}
              opacity=".7"
            />
          ))}

          {/* Groundwater body */}
          <g
            className={
              infiltration || stage === "waterTable" || stage === "pump"
                ? "gw-water-visible"
                : "gw-water-hidden"
            }
          >
            <path
              d="M0 348 Q120 337 240 348 T480 346 T720 350 T900 344 L900 430 L0 430 Z"
              fill="url(#gwWater)"
            />
            <path
              d="M0 348 Q120 337 240 348 T480 346 T720 350 T900 344"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="4"
              strokeDasharray="12 9"
            />
          </g>

          {/* Infiltration paths */}
          {infiltration && (
            <g className="gw-infiltration">
              {[180, 300, 430, 560, 690].map((x) => (
                <g key={x}>
                  <path
                    d={`M${x} 205 Q${x - 12} 250 ${x + 3} 285 T${x} 345`}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray="7 10"
                  />
                  <circle cx={x} cy="210" r="5" fill="#e0f2fe" />
                </g>
              ))}
            </g>
          )}

          {/* Labels */}
          <g className="gw-layer-labels">
            <text x="24" y="247">
              TOPSOIL
            </text>
            <text x="24" y="337">
              ROCK LAYER
            </text>
            {(stage === "waterTable" || stage === "pump") && (
              <text x="28" y="390" className="gw-water-label">
                GROUNDWATER
              </text>
            )}
          </g>

          {/* Tree */}
          <g transform="translate(105 95)">
            <rect x="34" y="65" width="16" height="65" rx="5" fill="#92400e" />
            <circle cx="42" cy="45" r="36" fill="#16a34a" />
            <circle cx="17" cy="59" r="24" fill="#22c55e" />
            <circle cx="66" cy="59" r="25" fill="#15803d" />
            {treePlanted && (
              <g className="gw-tree-sparkle">
                <text x="18" y="20" fontSize="22">
                  ✨
                </text>
              </g>
            )}
          </g>

          {/* Hand pump */}
          <g
            className={`gw-pump ${pumpCount > 0 ? "gw-pump-active" : ""}`}
            transform="translate(700 118)"
          >
            <rect x="32" y="90" width="90" height="14" rx="5" fill="#64748b" />
            <rect
              x="64"
              y="34"
              width="28"
              height="62"
              rx="10"
              fill="#dc2626"
              stroke="#991b1b"
              strokeWidth="3"
            />
            <circle
              cx="78"
              cy="34"
              r="15"
              fill="#ef4444"
              stroke="#991b1b"
              strokeWidth="3"
            />
            <path
              d="M78 30 L135 10"
              stroke="#334155"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M65 55 L40 55 L40 72"
              fill="none"
              stroke="#991b1b"
              strokeWidth="8"
            />
            <path d="M52 96 L52 145" stroke="#475569" strokeWidth="9" />
            {pumpCount > 0 && (
              <g className="gw-pump-water">
                <path d="M78 0 Q65 -18 78 -31 Q91 -18 78 0" fill="#38bdf8" />
                <path
                  d="M104 12 Q94 -2 104 -14 Q114 -2 104 12"
                  fill="#0ea5e9"
                />
              </g>
            )}
          </g>

          {/* Wally */}

          <g className="gw-scene-caption">
            <rect
              x="335"
              y="25"
              width="165"
              height="30"
              rx="15"
              fill="#ffffff"
              opacity=".95"
            />
            <text x="417" y="45" textAnchor="middle">
              Wally's Water Journey
            </text>
          </g>
        </svg>
        <Wally
          x={wallyPosition.x}
          y={wallyPosition.y}
          moving={false}
          mood={stage === "pump" ? "excited" : "happy"}
          facing={stage === "rain" ? "right" : "left"}
          label="Wally"
        />{" "}
        <div className="gw-well-note">
          <span>💧</span>
          {stage === "waterTable" || stage === "pump"
            ? "Water stored beneath the ground"
            : "Explore what happens beneath our feet!"}
        </div>
      </div>

      <div className="gw-control-panel">
        <div className="gw-control-intro">
          <strong>🔬 Explore the underground!</strong>
          <span>Choose an action to continue Wally's journey.</span>
        </div>

        <div className="gw-control-buttons">
          <button onClick={makeItRain} className="gw-control-btn rain">
            <CloudRain size={17} /> Make it rain
          </button>
          <button
            onClick={startInfiltration}
            className="gw-control-btn seep"
            disabled={rainLevel === 0}
          >
            <Droplets size={17} /> Let water seep in
          </button>
          <button
            onClick={discoverWaterTable}
            className="gw-control-btn discover"
            disabled={!infiltration}
          >
            <Waves size={17} /> Find groundwater
          </button>
          <button
            onClick={operatePump}
            className="gw-control-btn pump"
            disabled={stage !== "pump" && stage !== "waterTable"}
          >
            🚰 Operate pump
          </button>
        </div>

        <button
          className={`gw-tree-btn ${treePlanted ? "planted" : ""}`}
          onClick={() => setTreePlanted((prev) => !prev)}
        >
          <Sprout size={17} />
          {treePlanted ? "Tree planted! 🌳" : "Plant a tree"}
        </button>
      </div>

      <div className="gw-dialogue">
        <div className="gw-speaker">
          <span>💧</span>
          <strong>Wally</strong>
        </div>
        <p key={dialogue}>{dialogue}</p>
        <button className="gw-next-btn" onClick={nextStep}>
          Next step <ArrowRight size={16} />
        </button>
      </div>

      <div className="gw-fact-panel">
        <div className="gw-fact-heading">
          <Sparkles size={18} />
          <strong>
            {showFact ? "Great exploring!" : "What did we discover?"}
          </strong>
        </div>
        <p>
          {showFact
            ? "Groundwater is precious. We can help recharge it by allowing rainwater to soak into the ground, planting trees and protecting open spaces."
            : currentStage?.fact ||
              "Groundwater is water found beneath Earth's surface. Let's explore how it gets there!"}
        </p>
        <div className="gw-progress-track">
          <div style={{ width: `${(completed / 4) * 100}%` }} />
        </div>
        <span className="gw-progress-count">
          {completed} / 4 discoveries explored
        </span>
      </div>
    </div>
  );
}
