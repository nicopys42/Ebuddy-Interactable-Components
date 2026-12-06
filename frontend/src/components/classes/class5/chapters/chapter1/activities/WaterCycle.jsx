import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowRight,
  Check,
  Sun,
  CloudRain,
  Snowflake,
  CloudHail,
  ShoppingBag,
  Compass,
  X,
} from "lucide-react";
import "./WaterCycle.css";

const CYCLE_STAGES = {
  evaporation: {
    id: "evaporation",
    label: "1. Evaporation",
    emoji: "☀️",
    wallyX: 19,
    wallyY: 22,
    wallyForm: "vapour",
    actionLabel: "Heat Water with Sunlight",
    dialogue:
      "Step 1 — Evaporation! The Sun heats water in oceans and rivers, turning liquid water into invisible water vapour that rises into the sky!",
    factTitle: "Evaporation — Sun Heats Water into Vapour",
    factText:
      "Heat from the Sun causes water from oceans, rivers, and lakes to change into water vapour and rise up into the air.",
  },
  condensation: {
    id: "condensation",
    label: "2. Clouds Form",
    emoji: "☁️",
    wallyX: 46,
    wallyY: 60,
    wallyForm: "cloud",
    actionLabel: "Cool Vapour into Clouds",
    dialogue:
      "Step 2 — Cooling & Clouds! High in the cool sky, rising water vapour cools down and forms tiny water droplets that gather into clouds!",
    factTitle: "Condensation — Water Vapour Forms Clouds",
    factText:
      "When warm water vapour rises and cools high in the sky, it turns into tiny water droplets that join together to form clouds.",
  },
  precipitation: {
    id: "precipitation",
    label: "3. Rain / Snow",
    emoji: "🌧️",
    wallyX: 69,
    wallyY: 56,
    wallyForm: "rain",
    actionLabel: "Release Rain, Snow or Hail",
    dialogue:
      "Step 3 — Falling Back Down! When clouds become heavy, water falls back to Earth as rain, snow, or hail! Try switching Rain, Snow, and Hail!",
    factTitle: "Precipitation — Rain, Snow & Hail",
    factText:
      "Heavy clouds release water back down to Earth as liquid rain, or as frozen snow and hail when the air is very cold.",
  },
  collection: {
    id: "collection",
    label: "4. Flows Back",
    emoji: "🏞️",
    wallyX: 54,
    wallyY: 18,
    wallyForm: "liquid",
    actionLabel: "Flow Back to Ocean",
    dialogue:
      "Step 4 — Back to Rivers & Oceans! Rainwater and melted snow flow down mountains through rivers into lakes and oceans—ready to repeat the constant circular water cycle!",
    factTitle: "The Water Cycle — Constant Circular Movement",
    factText:
      "This continuous circular movement of water from Earth's surface to the sky and back to rivers, lakes, and oceans is called the water cycle.",
  },
};

const STAGE_ORDER = [
  "evaporation",
  "condensation",
  "precipitation",
  "collection",
];

export default function WaterCycle() {
  const [activeTab, setActiveTab] = useState("nature"); // "nature" | "bag"
  const [stageId, setStageId] = useState("evaporation");
  const [visited, setVisited] = useState({
    evaporation: true,
    condensation: false,
    precipitation: false,
    collection: false,
  });
  const [precipType, setPrecipType] = useState("rain"); // "rain" | "snow" | "hail"
  const [autoLoop, setAutoLoop] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);

  // Activity 3: Water Cycle in a Bag state
  const [bagDrawn, setBagDrawn] = useState(false);
  const [bagFilled, setBagFilled] = useState(false);
  const [bagSunHours, setBagSunHours] = useState(0); // 0 to 3
  const bagTimerRef = useRef(null);

  // Keibul Lamjao Floating Park bonus pop-up
  const [showParkPopup, setShowParkPopup] = useState(false);

  const loopTimerRef = useRef(null);

  const currentStage = CYCLE_STAGES[stageId];
  const visitedCount = Object.values(visited).filter(Boolean).length;

  function getActiveDialogue() {
    if (activeTab === "bag") {
      if (!bagDrawn) {
        return "Activity 3: Let's build a mini Water Cycle in a transparent bag! First, tap 'Draw Scene' to sketch the sun, clouds, tree, and arrows!";
      }
      if (!bagFilled) {
        return "Great drawing! Next, tap 'Fill & Seal Bag' to pour one-third blue coloured water inside and seal it tightly!";
      }
      if (bagSunHours === 0) {
        return "Now place our sealed bag in bright Sunlight! Slide or press 'Place in Sunlight' to watch what happens over a few hours!";
      }
      if (bagSunHours < 3) {
        return "Look! Sunlight heats up the water inside the bag, turning it into vapour that rises upward!";
      }
      return "Aha! Water droplets formed inside the cool top cover and fell back down—just like rain in nature's water cycle!";
    }
    return currentStage.dialogue;
  }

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
    const utterance = new SpeechSynthesisUtterance(getActiveDialogue());
    utterance.rate = 1.0;
    utterance.pitch = 1.15;
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [activeTab, stageId, bagDrawn, bagFilled, bagSunHours, voiceOn]);

  useEffect(() => {
    return () => {
      clearTimeout(loopTimerRef.current);
      clearInterval(bagTimerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!showParkPopup) return;
    const onKey = (e) => {
      if (e.key === "Escape") setShowParkPopup(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showParkPopup]);

  const goToStage = useCallback((nextId) => {
    setStageId(nextId);
    setVisited((prev) => ({ ...prev, [nextId]: true }));
  }, []);

  function handleNextStage() {
    setAutoLoop(false);
    const idx = STAGE_ORDER.indexOf(stageId);
    const nextIdx = (idx + 1) % STAGE_ORDER.length;
    goToStage(STAGE_ORDER[nextIdx]);
  }

  // Continuous circular auto-loop
  useEffect(() => {
    if (!autoLoop || activeTab !== "nature") return;
    clearTimeout(loopTimerRef.current);
    loopTimerRef.current = setTimeout(() => {
      const idx = STAGE_ORDER.indexOf(stageId);
      const nextIdx = (idx + 1) % STAGE_ORDER.length;
      goToStage(STAGE_ORDER[nextIdx]);
    }, 3100);
    return () => clearTimeout(loopTimerRef.current);
  }, [autoLoop, activeTab, stageId, goToStage]);

  function handlePlaceBagInSun() {
    clearInterval(bagTimerRef.current);
    setBagSunHours((prev) => (prev >= 3 ? 0 : prev));
    bagTimerRef.current = setInterval(() => {
      setBagSunHours((prev) => {
        if (prev >= 3) {
          clearInterval(bagTimerRef.current);
          return 3;
        }
        return prev + 1;
      });
    }, 850);
  }

  function handleReset() {
    setAutoLoop(false);
    clearTimeout(loopTimerRef.current);
    clearInterval(bagTimerRef.current);
    setStageId("evaporation");
    setVisited({
      evaporation: true,
      condensation: false,
      precipitation: false,
      collection: false,
    });
    setPrecipType("rain");
    setBagDrawn(false);
    setBagFilled(false);
    setBagSunHours(0);
  }

  return (
    <div className="water-cycle">
      {/* Top Toolbar */}
      <div className="wc-toolbar">
        <div
          className="wc-mode-tabs"
          role="tablist"
          aria-label="Water cycle modes"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "nature"}
            className={`wc-tab-btn ${activeTab === "nature" ? "active" : ""}`}
            onClick={() => setActiveTab("nature")}
          >
            <Compass size={14} />
            <span>Nature's Water Cycle</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "bag"}
            className={`wc-tab-btn ${activeTab === "bag" ? "active" : ""}`}
            onClick={() => {
              setAutoLoop(false);
              setActiveTab("bag");
            }}
          >
            <ShoppingBag size={14} />
            <span>Activity 3: Bag Experiment</span>
          </button>
        </div>

        <div className="wc-toolbar-actions">
          <button
            type="button"
            className="wc-park-pill"
            onClick={() => {
              setAutoLoop(false);
              setShowParkPopup(true);
            }}
            title="Discover India's floating national park!"
          >
            <span>🦌</span>
            <span>Floating Park Fact</span>
          </button>

          {activeTab === "nature" && (
            <button
              type="button"
              className={`wc-ctrl-btn ${autoLoop ? "active" : ""}`}
              onClick={() => setAutoLoop((v) => !v)}
            >
              {autoLoop ? <Pause size={14} /> : <Play size={14} />}
              <span>{autoLoop ? "Pause Cycle" : "Auto-Cycle Loop"}</span>
            </button>
          )}

          <button
            type="button"
            className={`wc-icon-btn ${voiceOn ? "active" : ""}`}
            onClick={() => setVoiceOn((v) => !v)}
            title={voiceOn ? "Mute Wally's voice" : "Read dialogue aloud"}
            aria-label={voiceOn ? "Mute Wally's voice" : "Read dialogue aloud"}
          >
            {voiceOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className="wc-icon-btn"
            onClick={handleReset}
            title="Reset water cycle"
            aria-label="Reset water cycle"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* TAB 1: NATURE'S WATER CYCLE */}
      {activeTab === "nature" && (
        <>
          <div className="wc-stage-pills">
            {STAGE_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                className={`wc-step-pill ${stageId === id ? "current" : ""} ${
                  visited[id] ? "done" : ""
                }`}
                onClick={() => {
                  setAutoLoop(false);
                  goToStage(id);
                }}
              >
                <span>{CYCLE_STAGES[id].emoji}</span>
                <span>{CYCLE_STAGES[id].label}</span>
                {visited[id] && <Check size={12} />}
              </button>
            ))}

            {stageId === "precipitation" && (
              <div
                className="wc-precip-switch"
                aria-label="Choose precipitation type"
              >
                {[
                  { id: "rain", label: "Rain", icon: <CloudRain size={13} /> },
                  { id: "snow", label: "Snow", icon: <Snowflake size={13} /> },
                  { id: "hail", label: "Hail", icon: <CloudHail size={13} /> },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`wc-precip-btn ${precipType === p.id ? "active" : ""}`}
                    onClick={() => setPrecipType(p.id)}
                  >
                    {p.icon}
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={`wc-stage stage-${stageId}`}>
            <svg
              className="wc-scene-svg"
              viewBox="0 0 900 420"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="wcSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7dd3fc" />
                  <stop offset="60%" stopColor="#dbeafe" />
                  <stop offset="100%" stopColor="#eff6ff" />
                </linearGradient>
                <linearGradient id="wcOcean" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
                <radialGradient id="wcSunGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fde047" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Sky */}
              <rect width="900" height="420" fill="url(#wcSky)" />

              {/* Sun (glows strongly in Evaporation) */}
              <g
                className={`wc-sun ${stageId === "evaporation" ? "active" : ""}`}
                transform="translate(155, 76)"
              >
                <circle
                  r={stageId === "evaporation" ? 72 : 52}
                  fill="url(#wcSunGlow)"
                />
                <circle
                  r="28"
                  fill="#facc15"
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                />
              </g>

              {/* Sea & Ocean at bottom */}
              <rect
                x="0"
                y="295"
                width="900"
                height="125"
                fill="url(#wcOcean)"
              />
              <path
                d="M 0 305 Q 60 296 120 305 T 240 305 T 360 305"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="2.5"
                className="wc-wave-line"
              />

              {/* Green Island & Mountains (inspired by NCERT diagram) */}
              <path
                d="M 275 330 Q 340 278 520 275 Q 720 272 805 322 Q 795 365 690 368 Q 525 372 440 355 Q 320 358 275 330 Z"
                fill="#4ade80"
                stroke="#16a34a"
                strokeWidth="2.5"
              />

              {/* Twin Mountains */}
              <polygon
                points="435,280 545,148 645,280"
                fill="#a8a29e"
                stroke="#78716c"
                strokeWidth="2"
              />
              <polygon
                points="565,282 670,158 768,282"
                fill="#94a3b8"
                stroke="#64748b"
                strokeWidth="2"
              />
              {/* Mountain Snow Caps */}
              <polygon
                points="545,148 512,188 536,182 552,192 574,184"
                fill="#f8fafc"
              />
              <polygon
                points="670,158 640,196 660,190 676,198 696,190"
                fill="#f8fafc"
              />

              {/* Winding River from Mountains down into Ocean */}
              <path
                d="M 622 276 C 655 292, 608 314, 575 332 C 538 352, 560 380, 535 415 L 495 415 C 516 378, 504 345, 544 324 C 578 306, 616 292, 595 276 Z"
                fill="#38bdf8"
              />
              {stageId === "collection" && (
                <path
                  d="M 610 278 C 632 294, 590 315, 558 334 C 525 354, 540 382, 518 412"
                  fill="none"
                  stroke="#e0f2fe"
                  strokeWidth="3.5"
                  strokeDasharray="10 10"
                  className="wc-river-dash"
                />
              )}

              {/* Lush Trees on Island */}
              {[365, 420, 475, 650, 700].map((tx, idx) => (
                <g key={idx} transform={`translate(${tx}, 286)`}>
                  <rect x="-3" y="-6" width="6" height="14" fill="#78350f" />
                  <circle cx="0" cy="-14" r="14" fill="#16a34a" />
                  <circle cx="-8" cy="-10" r="10" fill="#22c55e" />
                  <circle cx="8" cy="-10" r="10" fill="#22c55e" />
                </g>
              ))}

              {/* STAGE 1 ANIMATION: Rising Evaporation Vapour & Arrows */}
              <g
                className={`wc-evap-group ${stageId === "evaporation" ? "active" : ""}`}
              >
                {[170, 210, 250].map((ex, i) => (
                  <g key={i} transform={`translate(${ex}, 270)`}>
                    <line
                      x1="0"
                      y1="20"
                      x2="0"
                      y2="-38"
                      stroke="#ef4444"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <polygon points="0,-46 -6,-34 6,-34" fill="#ef4444" />
                    <path
                      d="M -8 10 Q -14 -12 -6 -30"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      opacity="0.85"
                    />
                  </g>
                ))}
              </g>

              {/* CLOUDS */}
              {/* Forming Light Cloud */}
              <g
                className={`wc-cloud-light ${stageId === "condensation" ? "active" : ""}`}
                transform="translate(335, 118)"
              >
                <ellipse
                  cx="0"
                  cy="14"
                  rx="54"
                  ry="20"
                  fill="#ffffff"
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                />
                <circle cx="-22" cy="4" r="22" fill="#ffffff" />
                <circle cx="10" cy="-4" r="26" fill="#ffffff" />
                <circle cx="34" cy="8" r="17" fill="#ffffff" />
              </g>

              {/* Heavy Rain/Snow Clouds over Mountains */}
              <g
                className={`wc-cloud-heavy ${
                  stageId === "condensation" || stageId === "precipitation"
                    ? "active"
                    : ""
                }`}
                transform="translate(610, 82)"
              >
                <ellipse
                  cx="0"
                  cy="16"
                  rx="82"
                  ry="26"
                  fill={stageId === "precipitation" ? "#94a3b8" : "#cbd5e1"}
                />
                <circle
                  cx="-36"
                  cy="2"
                  r="28"
                  fill={stageId === "precipitation" ? "#94a3b8" : "#e2e8f0"}
                />
                <circle
                  cx="8"
                  cy="-6"
                  r="34"
                  fill={stageId === "precipitation" ? "#cbd5e1" : "#f1f5f9"}
                />
                <circle
                  cx="52"
                  cy="6"
                  r="24"
                  fill={stageId === "precipitation" ? "#94a3b8" : "#e2e8f0"}
                />
              </g>

              {/* STAGE 3 ANIMATION: Precipitation (Rain / Snow / Hail) */}
              {stageId === "precipitation" && (
                <g className="wc-precip-fall">
                  {[545, 575, 605, 635, 665, 690].map((px, i) => {
                    const py = 126 + (i % 2) * 18;
                    if (precipType === "rain") {
                      return (
                        <g key={i}>
                          <line
                            x1={px}
                            y1={py}
                            x2={px - 4}
                            y2={py + 18}
                            stroke="#0284c7"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                          <line
                            x1={px + 12}
                            y1={py + 35}
                            x2={px + 8}
                            y2={py + 53}
                            stroke="#38bdf8"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </g>
                      );
                    }
                    if (precipType === "snow") {
                      return (
                        <text key={i} x={px} y={py + 26} fontSize="18">
                          ❄️
                        </text>
                      );
                    }
                    return (
                      <g key={i}>
                        <circle
                          cx={px}
                          cy={py + 18}
                          r="6"
                          fill="#e0f2fe"
                          stroke="#0284c7"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={px + 14}
                          cy={py + 46}
                          r="5"
                          fill="#ffffff"
                          stroke="#38bdf8"
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Circular Water Cycle Directional Arrows */}
              {/* Sky movement arrow */}
              <path
                d="M 410 104 Q 465 82 510 92"
                fill="none"
                stroke="#ef4444"
                strokeWidth="4"
                strokeLinecap="round"
                opacity={stageId === "condensation" ? 1 : 0.45}
              />
              <polygon
                points="518,94 504,84 506,100"
                fill="#ef4444"
                opacity={stageId === "condensation" ? 1 : 0.45}
              />

              {/* Return runoff arrow */}
              <path
                d="M 525 352 Q 415 385 310 355"
                fill="none"
                stroke="#ef4444"
                strokeWidth="4"
                strokeLinecap="round"
                opacity={stageId === "collection" ? 1 : 0.45}
              />
              <polygon
                points="300,352 316,348 312,364"
                fill="#ef4444"
                opacity={stageId === "collection" ? 1 : 0.45}
              />
            </svg>

            {/* WALLY RIDING THE CIRCULAR WATER CYCLE */}
            <div
              className={`wc-wally-mover form-${currentStage.wallyForm}`}
              style={{
                left: `${currentStage.wallyX}%`,
                bottom: `${currentStage.wallyY}%`,
              }}
            >
              <span className="wc-wally-badge">
                {currentStage.emoji} {currentStage.label}
              </span>
              <svg
                viewBox="0 0 180 190"
                className="wc-wally-svg"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="wcWallyGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#7dd3fc" />
                    <stop offset="55%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0284c7" />
                  </linearGradient>
                </defs>
                <path
                  className="wc-wally-arm-left"
                  d="M 48 106 Q 18 102 16 78"
                  fill="none"
                  stroke={
                    currentStage.wallyForm === "cloud" ? "#64748b" : "#0284c7"
                  }
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  className="wc-wally-arm-right"
                  d="M 132 106 Q 160 100 163 72"
                  fill="none"
                  stroke={
                    currentStage.wallyForm === "cloud" ? "#64748b" : "#0284c7"
                  }
                  strokeWidth="10"
                  strokeLinecap="round"
                />

                {currentStage.wallyForm === "cloud" ? (
                  <g>
                    <ellipse
                      cx="90"
                      cy="122"
                      rx="56"
                      ry="36"
                      fill="#f1f5f9"
                      stroke="#94a3b8"
                      strokeWidth="3"
                    />
                    <circle
                      cx="56"
                      cy="96"
                      r="28"
                      fill="#f8fafc"
                      stroke="#94a3b8"
                      strokeWidth="3"
                    />
                    <circle
                      cx="122"
                      cy="98"
                      r="26"
                      fill="#f8fafc"
                      stroke="#94a3b8"
                      strokeWidth="3"
                    />
                    <circle cx="90" cy="84" r="34" fill="#ffffff" />
                  </g>
                ) : (
                  <g opacity={currentStage.wallyForm === "vapour" ? 0.85 : 1}>
                    <path
                      d="M 90 10 C 72 40 30 82 30 118 C 30 156 56 178 90 178 C 124 178 150 156 150 118 C 150 82 108 40 90 10 Z"
                      fill="url(#wcWallyGrad)"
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

                <ellipse
                  className="wc-wally-eye"
                  cx="72"
                  cy="112"
                  rx="6.5"
                  ry="9"
                  fill="#0f172a"
                />
                <ellipse
                  className="wc-wally-eye"
                  cx="108"
                  cy="112"
                  rx="6.5"
                  ry="9"
                  fill="#0f172a"
                />
                <circle cx="74" cy="108" r="2.3" fill="#ffffff" />
                <circle cx="110" cy="108" r="2.3" fill="#ffffff" />
                <ellipse
                  cx="54"
                  cy="129"
                  rx="9"
                  ry="5"
                  fill="#fda4af"
                  opacity="0.85"
                />
                <ellipse
                  cx="126"
                  cy="129"
                  rx="9"
                  ry="5"
                  fill="#fda4af"
                  opacity="0.85"
                />
                <path
                  d="M 75 131 Q 90 146 105 131"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: ACTIVITY 3 — WATER CYCLE IN A BAG */}
      {activeTab === "bag" && (
        <div className="wc-bag-lab">
          <div className="wc-bag-visual">
            <svg
              viewBox="0 0 360 320"
              className="wc-bag-svg"
              aria-label="Activity 3: Transparent bag water cycle experiment"
            >
              <defs>
                <linearGradient id="wcBagSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fef9c3" />
                  <stop offset="100%" stopColor="#e0f2fe" />
                </linearGradient>
              </defs>

              <rect width="360" height="320" rx="16" fill="url(#wcBagSky)" />

              {/* Zip-lock Bag Outline */}
              <rect
                x="55"
                y="34"
                width="250"
                height="260"
                rx="10"
                fill="rgba(255, 255, 255, 0.72)"
                stroke="#64748b"
                strokeWidth="3"
              />
              {/* Zip-lock Seal Strip */}
              <rect
                x="55"
                y="46"
                width="250"
                height="12"
                fill={bagFilled ? "#fde047" : "#e2e8f0"}
                stroke="#94a3b8"
                strokeWidth="1.5"
              />

              {/* Step 1: Hand-drawn Marker Scene on Bag */}
              {bagDrawn && (
                <g className="wc-bag-drawing">
                  {/* Drawn Sun */}
                  <circle
                    cx="96"
                    cy="96"
                    r="18"
                    fill="#facc15"
                    stroke="#ea580c"
                    strokeWidth="2"
                  />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <line
                      key={deg}
                      x1="96"
                      y1="72"
                      x2="96"
                      y2="66"
                      stroke="#ea580c"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      transform={`rotate(${deg} 96 96)`}
                    />
                  ))}

                  {/* Drawn Clouds */}
                  <g transform="translate(185, 88)">
                    <ellipse
                      cx="0"
                      cy="8"
                      rx="26"
                      ry="12"
                      fill="#ffffff"
                      stroke="#475569"
                      strokeWidth="1.8"
                    />
                    <circle cx="-10" cy="2" r="12" fill="#ffffff" />
                    <circle cx="10" cy="2" r="11" fill="#ffffff" />
                  </g>
                  <g transform="translate(256, 92)">
                    <ellipse
                      cx="0"
                      cy="8"
                      rx="24"
                      ry="11"
                      fill="#ffffff"
                      stroke="#475569"
                      strokeWidth="1.8"
                    />
                    <circle cx="-8" cy="2" r="10" fill="#ffffff" />
                    <circle cx="9" cy="2" r="10" fill="#ffffff" />
                  </g>

                  {/* Drawn Hill & Tree */}
                  <path
                    d="M 185 292 Q 202 190 250 185 L 303 185 L 303 292 Z"
                    fill="#d97706"
                    opacity="0.72"
                    stroke="#78350f"
                    strokeWidth="2"
                  />
                  <rect x="242" y="160" width="8" height="26" fill="#78350f" />
                  <circle
                    cx="246"
                    cy="148"
                    r="18"
                    fill="#22c55e"
                    stroke="#15803d"
                    strokeWidth="2"
                  />

                  {/* Marker Arrows */}
                  <path
                    d="M 85 205 L 85 162"
                    stroke="#0f172a"
                    strokeWidth="2.5"
                    markerEnd="none"
                  />
                  <polygon points="85,155 80,164 90,164" fill="#0f172a" />
                  <path
                    d="M 105 205 L 105 162"
                    stroke="#0f172a"
                    strokeWidth="2.5"
                  />
                  <polygon points="105,155 100,164 110,164" fill="#0f172a" />
                  <path
                    d="M 125 205 L 125 162"
                    stroke="#0f172a"
                    strokeWidth="2.5"
                  />
                  <polygon points="125,155 120,164 130,164" fill="#0f172a" />

                  {/* Curved red arrow from sun/cloud down */}
                  <path
                    d="M 152 96 Q 134 115 144 134"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <polygon points="148,140 137,134 148,128" fill="#ef4444" />
                </g>
              )}

              {/* Step 2: One-Third Blue Coloured Water */}
              {bagFilled && (
                <path
                  d="M 57 215 Q 110 209 160 215 T 205 215 L 185 292 L 57 292 Z"
                  fill="#0ea5e9"
                  opacity="0.82"
                />
              )}

              {/* Step 3: Sunlight Heating & Droplets Forming Inside Bag */}
              {bagSunHours >= 1 && (
                <g className="wc-bag-vapour">
                  <path
                    d="M 88 206 Q 82 184 90 165"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 118 206 Q 124 184 116 165"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {bagSunHours >= 2 && (
                <g className="wc-bag-condense">
                  {[
                    [165, 118],
                    [184, 128],
                    [202, 115],
                    [236, 120],
                    [254, 130],
                    [272, 118],
                  ].map(([dx, dy], idx) => (
                    <circle
                      key={idx}
                      cx={dx}
                      cy={dy}
                      r="3.8"
                      fill="#38bdf8"
                      stroke="#0284c7"
                      strokeWidth="1"
                    />
                  ))}
                </g>
              )}

              {bagSunHours >= 3 && (
                <g className="wc-bag-rain">
                  {[172, 194, 244, 266].map((rx, idx) => (
                    <ellipse
                      key={idx}
                      cx={rx}
                      cy={146 + (idx % 2) * 14}
                      rx="3"
                      ry="5.5"
                      fill="#0284c7"
                    />
                  ))}
                </g>
              )}
            </svg>
          </div>

          <div className="wc-bag-panel">
            <h3>🎒 Activity 3: Make a Water Cycle in a Bag!</h3>

            <div className="wc-bag-steps">
              <button
                type="button"
                className={`wc-bag-step-btn ${bagDrawn ? "done" : ""}`}
                onClick={() => setBagDrawn(true)}
              >
                <span>1. Draw Sun, Clouds, Tree & Arrows</span>
                {bagDrawn && <Check size={15} />}
              </button>

              <button
                type="button"
                className={`wc-bag-step-btn ${bagFilled ? "done" : ""}`}
                disabled={!bagDrawn}
                onClick={() => setBagFilled(true)}
              >
                <span>2. Fill 1/3 with Blue Water & Seal Tightly</span>
                {bagFilled && <Check size={15} />}
              </button>

              <button
                type="button"
                className={`wc-bag-step-btn ${bagSunHours >= 3 ? "done" : ""}`}
                disabled={!bagFilled}
                onClick={handlePlaceBagInSun}
              >
                <Sun size={15} />
                <span>
                  {bagSunHours >= 3
                    ? "3. Observed After 3 Hours in Sun!"
                    : "3. Place Bag in Sunlight"}
                </span>
                {bagSunHours >= 3 && <Check size={15} />}
              </button>
            </div>

            {bagFilled && (
              <div className="wc-bag-slider">
                <label htmlFor="wc-sun-hours">
                  ⏰ Time in Sunlight: <strong>{bagSunHours} hours</strong>
                </label>
                <input
                  id="wc-sun-hours"
                  type="range"
                  min="0"
                  max="3"
                  value={bagSunHours}
                  onChange={(e) => {
                    clearInterval(bagTimerRef.current);
                    setBagSunHours(Number(e.target.value));
                  }}
                />
              </div>
            )}

            {/* Textbook Observation Table */}
            <table className="wc-obs-table">
              <thead>
                <tr>
                  <th>I Observe</th>
                  <th>I Wonder</th>
                  <th>It is because of...</th>
                </tr>
              </thead>
              <tbody>
                <tr className={bagSunHours >= 1 ? "revealed" : ""}>
                  <td>Water heats up</td>
                  <td>How does water heat up?</td>
                  <td>{bagSunHours >= 1 ? "Sunlight ☀️" : "—"}</td>
                </tr>
                <tr className={bagSunHours >= 2 ? "revealed" : ""}>
                  <td>Water droplets formed inside the cover</td>
                  <td>How did droplets appear?</td>
                  <td>{bagSunHours >= 2 ? "Water vapour cooling ☁️" : "—"}</td>
                </tr>
                <tr className={bagSunHours >= 3 ? "revealed" : ""}>
                  <td>Droplets fall back down</td>
                  <td>Why do they fall?</td>
                  <td>
                    {bagSunHours >= 3
                      ? "Heavy droplets fall like rain 🌧️"
                      : "—"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Wally Dialogue Bar */}
      <div className="wc-dialogue-panel">
        <div className="wc-speaker-badge">
          <span className="wc-speaker-avatar">
            {activeTab === "bag" ? "🎒" : currentStage.emoji}
          </span>
          <strong>Wally</strong>
        </div>

        <p
          className="wc-dialogue-text"
          key={`${activeTab}-${stageId}-${bagDrawn}-${bagFilled}-${bagSunHours}`}
        >
          {getActiveDialogue()}
        </p>

        {activeTab === "nature" ? (
          <button
            type="button"
            className="wc-next-btn"
            onClick={handleNextStage}
          >
            <span>
              {stageId === "collection"
                ? "Start Cycle Again"
                : currentStage.actionLabel}
            </span>
            <ArrowRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="wc-next-btn"
            onClick={() => setActiveTab("nature")}
          >
            <span>See Nature's Cycle</span>
            <ArrowRight size={16} />
          </button>
        )}
      </div>

      {/* Discovery Summary Banner */}
      {activeTab === "nature" && (
        <div className="wc-discovery-banner">
          <Sparkles size={18} className="wc-discovery-icon" />
          <div className="wc-discovery-body">
            <div className="wc-discovery-top">
              <strong>{currentStage.factTitle}</strong>
              <span className="wc-count-chip">
                {visitedCount} / 4 stages explored
              </span>
            </div>
            <p>{currentStage.factText}</p>
          </div>
        </div>
      )}

      {/* Bonus Pop-Up: Keibul Lamjao National Park (Manipur) */}
      {showParkPopup && (
        <div
          className="wc-park-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wc-park-title"
          onClick={() => setShowParkPopup(false)}
        >
          <div className="wc-park-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="wc-park-close"
              onClick={() => setShowParkPopup(false)}
              aria-label="Close pop-up"
            >
              <X size={18} />
            </button>

            <span className="wc-park-tag">
              INDIA'S UNIQUE FRESHWATER HABITAT
            </span>
            <h3 id="wc-park-title">Keibul Lamjao National Park, Manipur 🦌</h3>
            <p>
              The Keibul Lamjao National Park in Manipur is the{" "}
              <strong>only floating national park in the world</strong>! It is
              famous for its unique <strong>&lsquo;phumdis&rsquo;</strong>{" "}
              (floating islands of soil and plants on Loktak Lake) and the
              endangered <strong>Sangai deer</strong>.
            </p>
            <div className="wc-park-illustration" aria-hidden="true">
              <svg viewBox="0 0 340 120" className="wc-park-svg">
                <rect width="340" height="120" rx="12" fill="#bae6fd" />
                <rect y="64" width="340" height="56" fill="#0ea5e9" />
                {/* Floating Phumdi Island */}
                <path
                  d="M 45 72 Q 170 52 295 72 Q 285 90 170 92 Q 55 90 45 72 Z"
                  fill="#22c55e"
                  stroke="#15803d"
                  strokeWidth="2"
                />
                {/* Grass tufts */}
                <path
                  d="M 80 65 L 75 50 M 85 65 L 88 48 M 245 66 L 240 52 M 252 66 L 258 50"
                  stroke="#166534"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* Sangai Deer silhouette */}
                <g transform="translate(155, 36)">
                  <rect
                    x="0"
                    y="14"
                    width="24"
                    height="12"
                    rx="5"
                    fill="#92400e"
                  />
                  <line
                    x1="4"
                    y1="24"
                    x2="4"
                    y2="34"
                    stroke="#78350f"
                    strokeWidth="3"
                  />
                  <line
                    x1="20"
                    y1="24"
                    x2="20"
                    y2="34"
                    stroke="#78350f"
                    strokeWidth="3"
                  />
                  <line
                    x1="20"
                    y1="16"
                    x2="26"
                    y2="6"
                    stroke="#92400e"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <circle cx="28" cy="5" r="4.5" fill="#92400e" />
                  {/* Antlers */}
                  <path
                    d="M 27 1 L 24 -7 M 29 1 L 34 -6"
                    stroke="#451a03"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
