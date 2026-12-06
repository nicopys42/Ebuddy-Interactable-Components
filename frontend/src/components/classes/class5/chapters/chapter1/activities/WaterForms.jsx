import React, { useState, useEffect, useRef } from "react";
import {
  Flame,
  Snowflake,
  Droplets,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Check,
  CloudRain,
} from "lucide-react";
import "./WaterForms.css";

function getStateFromTemp(temp) {
  if (temp <= 0) return "solid";
  if (temp >= 100) return "gas";
  return "liquid";
}

const STATE_INFO = {
  solid: {
    id: "solid",
    label: "Solid (Ice)",
    emoji: "🧊",
    speakerEmoji: "🧊",
    wallyX: 22,
    wallyY: 22,
    dialogue:
      "Brrr! At 0°C or below, I freeze into solid ICE! My particles lock tightly together, so ice has a fixed shape and can even stack!",
    shapeRule: "Fixed shape & fixed volume",
    examples: ["Ice cubes 🧊", "Snowflakes ❄️", "Mountain glaciers 🏔️"],
    factTitle: "Solid Form — Ice",
    factText:
      "When liquid water cools down to 0°C, it freezes into solid ice. Ice is hard and keeps its own shape unless heated.",
  },
  liquid: {
    id: "liquid",
    label: "Liquid (Water)",
    emoji: "💧",
    speakerEmoji: "💧",
    wallyX: 27,
    wallyY: 25,
    dialogue:
      "Splash! Between 1°C and 99°C, I'm liquid water! My particles slide past each other, so I can flow and take the shape of this beaker!",
    shapeRule: "Flows easily — takes container's shape",
    examples: ["Drinking water 🥛", "Rivers & rain 🌧️", "Ocean waves 🌊"],
    factTitle: "Liquid Form — Water",
    factText:
      "Most water we drink and see in rivers is liquid. Liquids flow smoothly and take the shape of whatever container holds them.",
  },
  gas: {
    id: "gas",
    label: "Gas (Vapour)",
    emoji: "💨",
    speakerEmoji: "☁️",
    wallyX: 30,
    wallyY: 48,
    dialogue:
      "Wheee! At 100°C, heat makes my particles zoom apart into the air as Water Vapour! Try holding the Cool Lid above the beaker to trap me!",
    shapeRule: "No fixed shape — spreads into the air",
    examples: ["Kettle steam 🫖", "Drying wet clothes 👕", "Water vapour in air ☁️"],
    factTitle: "Gas Form — Water Vapour",
    factText:
      "Heating water turns it into water vapour (a gas) that rises and spreads into the air. Pure water vapour is actually invisible!",
  },
};

// Deterministic particle coordinates for the microscope lens
const PARTICLES = [
  { sx: 26, sy: 26, lx: 22, ly: 48, gx: 18, gy: 18 },
  { sx: 40, sy: 26, lx: 38, ly: 54, gx: 62, gy: 22 },
  { sx: 54, sy: 26, lx: 56, ly: 49, gx: 44, gy: 14 },
  { sx: 26, sy: 40, lx: 28, ly: 62, gx: 25, gy: 46 },
  { sx: 40, sy: 40, lx: 46, ly: 60, gx: 66, gy: 52 },
  { sx: 54, sy: 40, lx: 60, ly: 63, gx: 42, gy: 38 },
  { sx: 26, sy: 54, lx: 20, ly: 70, gx: 16, gy: 66 },
  { sx: 40, sy: 54, lx: 40, ly: 71, gx: 56, gy: 68 },
  { sx: 54, sy: 54, lx: 58, ly: 72, gx: 70, gy: 34 },
];

const FINAL_DIALOGUE =
  "Through these experiments, we found out that water can change into ice and steam, and it can also return to its liquid form.";

export default function WaterForms() {
  const [temp, setTemp] = useState(25);
  const [coolLidOn, setCoolLidOn] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [discovered, setDiscovered] = useState({
    solid: false,
    liquid: true,
    gas: false,
    condense: false,
  });
  const [voiceOn, setVoiceOn] = useState(false);

  const animTimerRef = useRef(null);

  const waterState = getStateFromTemp(temp);
  const info = STATE_INFO[waterState];
  const isCondensing = waterState === "gas" && coolLidOn;

  const discoveredCount = Object.values(discovered).filter(Boolean).length;

  // Mark states discovered automatically when reached
  useEffect(() => {
    setDiscovered((prev) => {
      const next = { ...prev, [waterState]: true };
      if (isCondensing) {
        next.condense = true;
      }
      if (
        next.solid === prev.solid &&
        next.liquid === prev.liquid &&
        next.gas === prev.gas &&
        next.condense === prev.condense
      ) {
        return prev;
      }
      return next;
    });
  }, [waterState, isCondensing]);

  const currentDialogue = showSummary
    ? FINAL_DIALOGUE
    : isCondensing
      ? "Aha! Look underneath the cool lid—hot steam cools down and turns RIGHT BACK into liquid water droplets! That's condensation!"
      : info.dialogue;

  // Optional Read-Aloud
  useEffect(() => {
    if (
      !voiceOn ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentDialogue);
    utterance.rate = 1.0;
    utterance.pitch = 1.15;
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [currentDialogue, voiceOn]);

  useEffect(() => {
    return () => {
      clearInterval(animTimerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function animateTempTo(targetTemp) {
    clearInterval(animTimerRef.current);
    animTimerRef.current = setInterval(() => {
      setTemp((prev) => {
        if (prev === targetTemp) {
          clearInterval(animTimerRef.current);
          return prev;
        }
        const diff = targetTemp - prev;
        const step = Math.abs(diff) <= 3 ? diff : Math.sign(diff) * 3;
        return prev + step;
      });
    }, 30);
  }

  function handleSelectPreset(targetTemp) {
    setShowSummary(false);
    if (targetTemp < 100) {
      setCoolLidOn(false);
    }
    animateTempTo(targetTemp);
  }

  function handleNextExperiment() {
    if (showSummary) {
      handleReset();
      return;
    }
    if (waterState === "liquid" && !discovered.solid) {
      handleSelectPreset(-6);
    } else if (waterState === "solid") {
      handleSelectPreset(25);
    } else if (waterState === "liquid") {
      handleSelectPreset(105);
    } else if (waterState === "gas" && !coolLidOn) {
      setCoolLidOn(true);
    } else {
      setCoolLidOn(false);
      animateTempTo(25);
      setShowSummary(true);
    }
  }

  function handleReset() {
    clearInterval(animTimerRef.current);
    setShowSummary(false);
    setTemp(25);
    setCoolLidOn(false);
    setDiscovered({
      solid: false,
      liquid: true,
      gas: false,
      condense: false,
    });
  }

  const nextButtonLabel = showSummary
    ? "Replay Lab"
    : waterState === "liquid" && !discovered.solid
      ? "Freeze into Ice (-6°C)"
      : waterState === "solid"
        ? "Melt into Liquid (25°C)"
        : waterState === "liquid"
          ? "Boil into Vapour (105°C)"
          : !coolLidOn
            ? "Hold Cool Lid Over Steam"
            : "Finish & Wrap Up";

  const thermometerFillPct = Math.max(
    4,
    Math.min(100, ((temp + 10) / 120) * 100)
  );

  return (
    <div className="water-forms">
      {/* Top Progress & Controls */}
      <div className="wf-toolbar">
        <div className="wf-state-pills" aria-label="States of water discovered">
          <span className="wf-progress-label">Forms:</span>
          {[
            { id: "solid", label: "Solid", emoji: "🧊", target: -6 },
            { id: "liquid", label: "Liquid", emoji: "💧", target: 25 },
            { id: "gas", label: "Vapour", emoji: "💨", target: 105 },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`wf-mini-pill ${discovered[item.id] ? "done" : ""} ${
                waterState === item.id ? "current" : ""
              }`}
              onClick={() => handleSelectPreset(item.target)}
            >
              <span>{item.emoji}</span>
              <span>{item.label}</span>
              {discovered[item.id] && <Check size={12} />}
            </button>
          ))}

          <button
            type="button"
            className={`wf-mini-pill ${discovered.condense ? "done" : ""} ${
              isCondensing ? "current" : ""
            }`}
            onClick={() => {
              setShowSummary(false);
              if (temp < 100) animateTempTo(105);
              setCoolLidOn((v) => !v);
            }}
          >
            <span>🌧️</span>
            <span>Condense</span>
            {discovered.condense && <Check size={12} />}
          </button>
        </div>

        <div className="wf-toolbar-actions">
          <button
            type="button"
            className={`wf-icon-btn ${voiceOn ? "active" : ""}`}
            onClick={() => setVoiceOn((v) => !v)}
            title={voiceOn ? "Mute Wally's voice" : "Read dialogue aloud"}
            aria-label={voiceOn ? "Mute Wally's voice" : "Read dialogue aloud"}
          >
            {voiceOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className="wf-icon-btn"
            onClick={handleReset}
            title="Reset lab"
            aria-label="Reset lab"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Main Cartoon Science Lab Stage */}
      <div className={`wf-stage state-${waterState}`}>
        <svg
          className="wf-backdrop-svg"
          viewBox="0 0 900 400"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wfWallCool" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#f0f9ff" />
            </linearGradient>
            <linearGradient id="wfWallWarm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#fff7ed" />
            </linearGradient>
            <linearGradient id="wfBeakerWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>

          {/* Lab Wall Backdrop shifts mood with temperature */}
          <rect
            width="900"
            height="400"
            fill={waterState === "gas" ? "url(#wfWallWarm)" : "url(#wfWallCool)"}
          />

          {/* Subtle Lab Window */}
          <rect
            x="38"
            y="34"
            width="138"
            height="110"
            rx="14"
            fill="#bae6fd"
            stroke="#93c5fd"
            strokeWidth="4"
          />
          <line x1="107" y1="34" x2="107" y2="144" stroke="#ffffff" strokeWidth="3" />
          <line x1="38" y1="89" x2="176" y2="89" stroke="#ffffff" strokeWidth="3" />
          {waterState === "solid" && (
            <text x="58" y="75" fontSize="22">
              ❄️
            </text>
          )}
          {waterState === "gas" && (
            <text x="122" y="75" fontSize="22">
              ☀️
            </text>
          )}

          {/* Wooden Lab Table */}
          <rect x="0" y="328" width="900" height="72" fill="#d6b48a" />
          <rect x="0" y="328" width="900" height="10" fill="#b48a5a" />

          {/* CENTER EXPERIMENT: Heater/Freezer Base + Glass Beaker */}
          <g transform="translate(420, 120)">
            {/* Base Plate */}
            <rect
              x="40"
              y="186"
              width="140"
              height="24"
              rx="8"
              fill={waterState === "solid" ? "#0284c7" : "#334155"}
              stroke="#1e293b"
              strokeWidth="2"
            />

            {/* Frost crystals when <= 0°C */}
            {waterState === "solid" && (
              <g className="wf-frost-glow">
                <text x="52" y="204" fontSize="14">
                  ❄️ ❄️ ❄️ ❄️
                </text>
              </g>
            )}

            {/* Animated Burner Flames when heating > 45°C */}
            {temp > 45 && (
              <g className="wf-flames" transform="translate(62, 166)">
                {[0, 26, 52, 78].map((fx, i) => (
                  <path
                    key={i}
                    d={`M ${fx} 20 Q ${fx + 7} ${
                      temp >= 100 ? -4 : 6
                    } ${fx + 14} 20 Z`}
                    fill="#f97316"
                    opacity={Math.min(1, (temp - 45) / 55)}
                  />
                ))}
                {[6, 32, 58, 84].map((fx, i) => (
                  <path
                    key={i}
                    d={`M ${fx} 20 Q ${fx + 4} ${
                      temp >= 100 ? 4 : 11
                    } ${fx + 8} 20 Z`}
                    fill="#fde047"
                    opacity={Math.min(1, (temp - 45) / 55)}
                  />
                ))}
              </g>
            )}

            {/* Glass Beaker */}
            <path
              d="M 48 44 L 48 176 Q 48 186 58 186 L 162 186 Q 172 186 172 176 L 172 44"
              fill="rgba(255, 255, 255, 0.55)"
              stroke="#64748b"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Beaker lip */}
            <path
              d="M 42 44 L 178 44"
              stroke="#64748b"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Measurement lines on Beaker */}
            <line x1="56" y1="90" x2="72" y2="90" stroke="#94a3b8" strokeWidth="2" />
            <line x1="56" y1="125" x2="76" y2="125" stroke="#94a3b8" strokeWidth="2" />
            <line x1="56" y1="160" x2="72" y2="160" stroke="#94a3b8" strokeWidth="2" />

            {/* STATE CONTENT INSIDE BEAKER */}
            {waterState === "solid" && (
              <g className="wf-ice-stack">
                {/* Stacked Solid Ice Cubes */}
                <rect
                  x="64"
                  y="138"
                  width="40"
                  height="40"
                  rx="7"
                  fill="#bae6fd"
                  stroke="#0284c7"
                  strokeWidth="2.2"
                />
                <rect
                  x="112"
                  y="138"
                  width="40"
                  height="40"
                  rx="7"
                  fill="#7dd3fc"
                  stroke="#0284c7"
                  strokeWidth="2.2"
                />
                <rect
                  x="88"
                  y="96"
                  width="40"
                  height="40"
                  rx="7"
                  fill="#e0f2fe"
                  stroke="#0284c7"
                  strokeWidth="2.2"
                />
                <line x1="72" y1="146" x2="86" y2="146" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
                <line x1="96" y1="104" x2="112" y2="104" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
              </g>
            )}

            {waterState !== "solid" && (
              <g>
                {/* Liquid Water level drops slightly when boiling into gas */}
                <path
                  d={`M 52 ${waterState === "gas" ? 132 : 108} Q 82 ${
                    waterState === "gas" ? 126 : 102
                  } 110 ${waterState === "gas" ? 132 : 108} T 168 ${
                    waterState === "gas" ? 132 : 108
                  } L 168 176 Q 168 182 162 182 L 58 182 Q 52 182 52 176 Z`}
                  fill="url(#wfBeakerWater)"
                  opacity={waterState === "gas" ? 0.78 : 0.92}
                />

                {/* Rising Bubbles as temperature rises */}
                {temp >= 60 && (
                  <g className="wf-bubbles">
                    <circle cx="76" cy="166" r="4" fill="#e0f2fe" />
                    <circle cx="108" cy="158" r="5" fill="#e0f2fe" />
                    <circle cx="136" cy="168" r="3.5" fill="#e0f2fe" />
                    <circle cx="94" cy="144" r="3" fill="#ffffff" />
                  </g>
                )}
              </g>
            )}

            {/* Rising Steam / Vapour Clouds at >= 100°C */}
            {waterState === "gas" && (
              <g className="wf-steam-plumes">
                <path
                  d="M 78 100 Q 68 72 82 46 Q 94 22 80 0"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                <path
                  d="M 112 98 Q 124 68 108 42 Q 96 18 112 -4"
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <path
                  d="M 144 102 Q 134 74 148 48 Q 158 24 144 2"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>
            )}

            {/* Interactive Cool Metal Lid (Condensation) */}
            {coolLidOn && (
              <g className="wf-cool-lid" transform="translate(26, -6)">
                {/* Lid Handle */}
                <rect x="70" y="-12" width="28" height="10" rx="5" fill="#475569" />
                {/* Cool Steel Pan/Lid */}
                <rect
                  x="0"
                  y="-2"
                  width="168"
                  height="14"
                  rx="7"
                  fill="#93c5fd"
                  stroke="#1d4ed8"
                  strokeWidth="2"
                />
                <text x="84" y="8" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#1e3a8a">
                  ❄️ COOL LID
                </text>

                {/* Condensing Drops dripping back down when steam hits lid */}
                {waterState === "gas" && (
                  <g className="wf-condense-drops">
                    <circle cx="46" cy="20" r="4.5" fill="#38bdf8" />
                    <circle cx="84" cy="26" r="5" fill="#0ea5e9" />
                    <circle cx="122" cy="18" r="4.5" fill="#38bdf8" />
                  </g>
                )}
              </g>
            )}
          </g>

          {/* RIGHT PANEL: MOLECULE ZOOM LENS */}
          <g transform="translate(740, 44)">
            <rect
              x="0"
              y="0"
              width="126"
              height="128"
              rx="16"
              fill="#ffffff"
              stroke="#93c5fd"
              strokeWidth="2"
            />
            <text
              x="63"
              y="18"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="bold"
              fill="#0369a1"
            >
              Tiny Particles
            </text>
            <circle cx="63" cy="64" r="36" fill="#eff6ff" stroke="#bae6fd" strokeWidth="2" />
            {PARTICLES.map((p, idx) => {
              const cx =
                waterState === "solid"
                  ? p.sx + 23
                  : waterState === "liquid"
                    ? p.lx + 23
                    : p.gx + 21;
              const cy =
                waterState === "solid"
                  ? p.sy + 24
                  : waterState === "liquid"
                    ? p.ly + 14
                    : p.gy + 22;
              return (
                <circle
                  key={idx}
                  className={`wf-particle state-${waterState}`}
                  cx={cx}
                  cy={cy}
                  r="4.8"
                  fill={
                    waterState === "solid"
                      ? "#0284c7"
                      : waterState === "liquid"
                        ? "#0ea5e9"
                        : "#64748b"
                  }
                />
              );
            })}
            <text
              x="63"
              y="117"
              textAnchor="middle"
              fontSize="10"
              fontWeight="bold"
              fill="#475569"
            >
              {waterState === "solid"
                ? "Locked tight!"
                : waterState === "liquid"
                  ? "Sliding freely"
                  : "Zooming fast!"}
            </text>
          </g>
        </svg>

        {/* WALLY MORPHING BETWEEN ICE, LIQUID, AND STEAM! */}
        <div
          className={`wf-wally-mover state-${waterState}`}
          style={{
            left: `${info.wallyX}%`,
            bottom: `${info.wallyY}%`,
          }}
        >
          <div className="wf-wally-form-badge">
            {info.emoji} {info.label}
          </div>

          <svg viewBox="0 0 180 190" className="wf-wally-svg" aria-hidden="true">
            <defs>
              <linearGradient id="wfWallyLiquid" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="55%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
              <linearGradient id="wfWallyIce" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f0f9ff" />
                <stop offset="60%" stopColor="#bae6fd" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>

            {/* Shadow */}
            <ellipse
              cx="90"
              cy="182"
              rx={waterState === "gas" ? 24 : 38}
              ry="6"
              fill="rgba(2, 132, 199, 0.16)"
            />

            {/* Arms */}
            <path
              className="wf-wally-arm-left"
              d="M 44 108 Q 16 104 14 80"
              fill="none"
              stroke={waterState === "gas" ? "#94a3b8" : "#0284c7"}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              className="wf-wally-arm-right"
              d="M 136 108 Q 164 100 166 74"
              fill="none"
              stroke={waterState === "gas" ? "#94a3b8" : "#0284c7"}
              strokeWidth="10"
              strokeLinecap="round"
            />

            {/* BODY MORPHS BY STATE! */}
            {waterState === "solid" && (
              <g className="wf-wally-shiver">
                <rect
                  x="36"
                  y="44"
                  width="108"
                  height="118"
                  rx="20"
                  fill="url(#wfWallyIce)"
                  stroke="#0284c7"
                  strokeWidth="3.5"
                />
                <line
                  x1="50"
                  y1="58"
                  x2="78"
                  y2="58"
                  stroke="#ffffff"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <text x="120" y="64" fontSize="18">
                  ❄️
                </text>
              </g>
            )}

            {waterState === "liquid" && (
              <g>
                <path
                  d="M 90 10 C 72 40 30 82 30 118 C 30 156 56 178 90 178 C 124 178 150 156 150 118 C 150 82 108 40 90 10 Z"
                  fill="url(#wfWallyLiquid)"
                  stroke="#0369a1"
                  strokeWidth="3"
                />
                <ellipse
                  cx="58"
                  cy="90"
                  rx="10"
                  ry="22"
                  transform="rotate(28 58 90)"
                  fill="#ffffff"
                  opacity="0.55"
                />
              </g>
            )}

            {waterState === "gas" && (
              <g className="wf-wally-steam-puff">
                <ellipse
                  cx="90"
                  cy="122"
                  rx="58"
                  ry="38"
                  fill="#f1f5f9"
                  stroke="#94a3b8"
                  strokeWidth="3"
                />
                <circle
                  cx="56"
                  cy="96"
                  r="30"
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="3"
                />
                <circle
                  cx="120"
                  cy="98"
                  r="28"
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="3"
                />
                <circle cx="90" cy="84" r="36" fill="#ffffff" />
              </g>
            )}

            {/* Eyes */}
            <ellipse className="wf-wally-eye" cx="72" cy="110" rx="6.5" ry="9" fill="#0f172a" />
            <ellipse className="wf-wally-eye" cx="108" cy="110" rx="6.5" ry="9" fill="#0f172a" />
            <circle cx="74" cy="106" r="2.3" fill="#ffffff" />
            <circle cx="110" cy="106" r="2.3" fill="#ffffff" />

            {/* Cheeks */}
            <ellipse cx="54" cy="126" rx="9" ry="5" fill="#fda4af" opacity="0.85" />
            <ellipse cx="126" cy="126" rx="9" ry="5" fill="#fda4af" opacity="0.85" />

            {/* Mouth */}
            {waterState === "solid" ? (
              <path
                d="M 76 132 L 83 128 L 90 132 L 97 128 L 104 132"
                fill="none"
                stroke="#0f172a"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M 75 129 Q 90 144 105 129"
                fill="none"
                stroke="#0f172a"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
            )}
          </svg>
        </div>

        {/* LIVE THERMOMETER OVERLAY ON STAGE */}
        <div className="wf-thermo-card">
          <div className="wf-thermo-tube">
            <div
              className={`wf-thermo-fill state-${waterState}`}
              style={{ height: `${thermometerFillPct}%` }}
            />
          </div>
          <div className="wf-thermo-meta">
            <strong>{temp}°C</strong>
            <span>{info.label}</span>
          </div>
        </div>
      </div>

      {/* Interactive Temperature & Lid Controls */}
      <div className="wf-controls-bar">
        <div className="wf-slider-group">
          <label htmlFor="wf-temp-slider">
            🌡️ Change Temperature: <strong>{temp}°C</strong>
          </label>
          <input
            id="wf-temp-slider"
            type="range"
            min="-10"
            max="110"
            value={temp}
            onChange={(e) => {
              clearInterval(animTimerRef.current);
              setShowSummary(false);
              const next = Number(e.target.value);
              if (next < 100) setCoolLidOn(false);
              setTemp(next);
            }}
          />
          <div className="wf-slider-marks">
            <span>-10°C (Freezing)</span>
            <span>0°C</span>
            <span>25°C (Room)</span>
            <span>100°C (Boiling)</span>
          </div>
        </div>

        <div className="wf-preset-btns">
          <button
            type="button"
            className={`wf-preset-btn cool ${waterState === "solid" ? "active" : ""}`}
            onClick={() => handleSelectPreset(-6)}
          >
            <Snowflake size={14} />
            <span>Freeze (-6°C)</span>
          </button>

          <button
            type="button"
            className={`wf-preset-btn room ${waterState === "liquid" ? "active" : ""}`}
            onClick={() => handleSelectPreset(25)}
          >
            <Droplets size={14} />
            <span>Liquid (25°C)</span>
          </button>

          <button
            type="button"
            className={`wf-preset-btn heat ${waterState === "gas" ? "active" : ""}`}
            onClick={() => handleSelectPreset(105)}
          >
            <Flame size={14} />
            <span>Boil (105°C)</span>
          </button>

          {waterState === "gas" && (
            <button
              type="button"
              className={`wf-preset-btn lid ${coolLidOn ? "active" : ""}`}
              onClick={() => {
                setShowSummary(false);
                setCoolLidOn((v) => !v);
              }}
            >
              <CloudRain size={14} />
              <span>{coolLidOn ? "Remove Cool Lid" : "Hold Cool Lid ❄️"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Wally Dialogue Bar */}
      <div className="wf-dialogue-panel">
        <div className="wf-speaker-badge">
          <span className="wf-speaker-avatar">
            {showSummary ? "🌟" : isCondensing ? "🌧️" : info.speakerEmoji}
          </span>
          <strong>Wally</strong>
        </div>

        <p
          className="wf-dialogue-text"
          key={`${waterState}-${isCondensing}-${showSummary}`}
        >
          {currentDialogue}
        </p>

        <button
          type="button"
          className="wf-next-btn"
          onClick={handleNextExperiment}
        >
          <span>{nextButtonLabel}</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {/* State Discovery Summary */}
      <div className={`wf-discovery-banner state-${waterState}`}>
        <Sparkles size={18} className="wf-discovery-icon" />
        <div className="wf-discovery-body">
          <div className="wf-discovery-top">
            <strong>
              {isCondensing ? "Condensation — Gas Back to Liquid!" : info.factTitle}
            </strong>
            <span className="wf-rule-chip">
              {isCondensing
                ? "Cooling turns vapour into water droplets"
                : info.shapeRule}
            </span>
          </div>
          <p>
            {isCondensing
              ? "When invisible water vapour touches something cold (like a metal lid or chilly sky air), it cools down and condenses into liquid water drops!"
              : info.factText}
          </p>
          <div className="wf-examples-row">
            <span>Examples:</span>
            {info.examples.map((ex) => (
              <span key={ex} className="wf-example-chip">
                {ex}
              </span>
            ))}
            <span className="wf-discovered-count">
              {discoveredCount} / 4 experiments explored
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
