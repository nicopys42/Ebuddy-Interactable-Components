import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Droplets,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowRight,
  Check,
} from "lucide-react";
import "./WaterImportance.css";

const STATIONS = {
  intro: {
    id: "intro",
    label: "Start",
    x: 50,
    y: 26,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "💧",
    dialogue:
      "Hi explorer! I'm Wally! Drag me onto a character, hold 'Pour Water' to fill their meter, or tap the Sun, Clouds, and Lily Pad for surprises!",
  },
  people: {
    id: "people",
    label: "People",
    emoji: "🧒",
    x: 28,
    y: 23,
    targetX: 14,
    targetY: 20,
    facing: "left",
    speaker: "Wally",
    speakerEmoji: "💧",
    beforeDialogue:
      "Look, it's Aarav! Hold 'Pour Water' (or drag me onto Aarav) to fill his glass from 0% to 100%!",
    afterDialogue:
      'Aarav says: "Ahh, so refreshing!" People need freshwater every day for drinking, cooking food, bathing, and staying healthy.',
    replyBubble: "Ahh, cool & refreshing! Thank you, Wally! 😊",
    actionLabel: "Hold to Pour Water",
    factTitle: "People Need Water Every Day",
    factText:
      "Our bodies are mostly water! We need clean freshwater for drinking, preparing meals, washing, and staying active.",
  },
  animals: {
    id: "animals",
    label: "Animals",
    emoji: "🐘",
    x: 46,
    y: 21,
    targetX: 59,
    targetY: 20,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "💧",
    beforeDialogue:
      "Meet Ellie the elephant and Pip the bluebird! Hold 'Splash Water' (or drag me over Ellie) to fill the pond and cool them down!",
    afterDialogue:
      "Ellie trumpets happily! Animals drink freshwater to survive, cool down on hot days, and many creatures live inside rivers and lakes!",
    replyBubble: "Wheee! Splash time! 🐘♪",
    actionLabel: "Hold to Splash Water",
    factTitle: "Animals & Birds Depend on Water",
    factText:
      "Land animals and birds drink from rivers, ponds, and puddles, while fish and frogs need clean freshwater habitats to live in.",
  },
  plants: {
    id: "plants",
    label: "Plants",
    emoji: "🌻",
    x: 72,
    y: 23,
    targetX: 85,
    targetY: 22,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "💧",
    beforeDialogue:
      "Notice how these flowers are drooping? Hold 'Water Roots' (or drag me onto the tree) and watch them rise and bloom in real time!",
    afterDialogue:
      "Woohoo! Watch the flowers bloom and the tree perk up! Plants use water and sunlight to make their own food and grow tall and green.",
    replyBubble: "Mmm, my roots love this! 🌸",
    actionLabel: "Hold to Water Roots",
    factTitle: "Plants Drink Through Their Roots",
    factText:
      "Roots absorb water from the soil and carry nutrients up to the leaves so plants can grow, bloom, and make food.",
  },
  celebrate: {
    id: "celebrate",
    label: "All Done!",
    x: 50,
    y: 28,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "🌟",
    dialogue:
      "Hooray, Water Hero! You helped People, Animals, and Plants reach 100%! Every living thing on Earth depends on freshwater!",
  },
};

const TOUR_ORDER = ["people", "animals", "plants"];

export default function WaterImportance() {
  const [activeStation, setActiveStation] = useState("intro");
  const [hydration, setHydration] = useState({
    people: 0,
    animals: 0,
    plants: 0,
  });
  const [isMoving, setIsMoving] = useState(false);
  const [isPouring, setIsPouring] = useState(false);
  const [facing, setFacing] = useState("right");
  const [autoPlay, setAutoPlay] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);

  // Character comic reply bubble
  const [charBubble, setCharBubble] = useState(null);

  // Background Easter eggs
  const [sunWink, setSunWink] = useState(false);
  const [cloudRain, setCloudRain] = useState(null); // 1 | 2 | null
  const [frogPopped, setFrogPopped] = useState(false);

  // Dragging Wally state
  const [isDragging, setIsDragging] = useState(false);
  const [dragPos, setDragPos] = useState(null); // { x: %, y: % }
  const [dropTarget, setDropTarget] = useState(null);

  const stageRef = useRef(null);
  const prevXRef = useRef(STATIONS.intro.x);
  const moveTimerRef = useRef(null);
  const pourIntervalRef = useRef(null);
  const autoTimerRef = useRef(null);
  const bubbleTimerRef = useRef(null);
  const easterTimersRef = useRef({});
  const dragMetaRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
  });
  const dropTargetRef = useRef(null);

  const watered = {
    people: hydration.people >= 100,
    animals: hydration.animals >= 100,
    plants: hydration.plants >= 100,
  };
  const wateredCount = Object.values(watered).filter(Boolean).length;
  const allWatered = wateredCount === 3;
  const station = STATIONS[activeStation];

  function getCurrentDialogue() {
    if (activeStation === "intro" || activeStation === "celebrate") {
      return station.dialogue;
    }
    return watered[activeStation]
      ? station.afterDialogue
      : station.beforeDialogue;
  }

  const showCharacterBubble = useCallback((stationId) => {
    setCharBubble(stationId);
    clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = setTimeout(() => {
      setCharBubble(null);
    }, 3400);
  }, []);

  // Optional Read-Aloud when toggled on
  useEffect(() => {
    if (
      !voiceOn ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(getCurrentDialogue());
    utterance.rate = 1.0;
    utterance.pitch = 1.15;
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [activeStation, watered.people, watered.animals, watered.plants, voiceOn]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearTimeout(moveTimerRef.current);
      clearInterval(pourIntervalRef.current);
      clearTimeout(autoTimerRef.current);
      clearTimeout(bubbleTimerRef.current);
      Object.values(easterTimersRef.current).forEach(clearTimeout);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const moveWallyTo = useCallback((targetId) => {
    const target = STATIONS[targetId];
    if (!target) return;

    if (target.x !== prevXRef.current) {
      setFacing(target.x < prevXRef.current ? "left" : "right");
      setIsMoving(true);
      clearTimeout(moveTimerRef.current);
      moveTimerRef.current = setTimeout(() => {
        setIsMoving(false);
        setFacing(target.facing);
      }, 750);
    } else {
      setFacing(target.facing);
    }

    prevXRef.current = target.x;
    setActiveStation(targetId);
  }, []);

  const stopPouring = useCallback(() => {
    clearInterval(pourIntervalRef.current);
    pourIntervalRef.current = null;
    setIsPouring(false);
  }, []);

  const startPouring = useCallback(
    (stationId, initialBoost = 16) => {
      if (!TOUR_ORDER.includes(stationId)) return;

      clearInterval(pourIntervalRef.current);
      setIsPouring(true);

      const applyDelta = (delta) => {
        setHydration((prev) => {
          const current = prev[stationId];
          if (current >= 100) return prev;
          const nextVal = Math.min(100, current + delta);
          const next = { ...prev, [stationId]: nextVal };

          if (current < 100 && nextVal === 100) {
            showCharacterBubble(stationId);
            clearInterval(pourIntervalRef.current);
            pourIntervalRef.current = null;
            setIsPouring(false);

            const totalDone = TOUR_ORDER.filter((id) => next[id] >= 100).length;
            if (totalDone === 3) {
              clearTimeout(autoTimerRef.current);
              autoTimerRef.current = setTimeout(() => {
                setAutoPlay(false);
                moveWallyTo("celebrate");
              }, 2600);
            }
          }
          return next;
        });
      };

      if (initialBoost > 0) {
        applyDelta(initialBoost);
      }

      pourIntervalRef.current = setInterval(() => {
        applyDelta(4);
      }, 45);
    },
    [moveWallyTo, showCharacterBubble],
  );

  function handleSelectCharacter(stationId) {
    setAutoPlay(false);
    stopPouring();
    moveWallyTo(stationId);
    if (watered[stationId]) {
      showCharacterBubble(stationId);
    }
  }

  function handleNextStep() {
    setAutoPlay(false);
    stopPouring();
    if (activeStation === "intro") {
      moveWallyTo("people");
      return;
    }
    if (activeStation === "celebrate") {
      handleReset();
      return;
    }
    const idx = TOUR_ORDER.indexOf(activeStation);
    const nextUnwatered = TOUR_ORDER.find((id) => hydration[id] < 100);
    if (idx < TOUR_ORDER.length - 1) {
      moveWallyTo(TOUR_ORDER[idx + 1]);
    } else if (nextUnwatered) {
      moveWallyTo(nextUnwatered);
    } else {
      moveWallyTo("celebrate");
    }
  }

  // Guided Auto-Play story loop
  useEffect(() => {
    if (!autoPlay) return;
    clearTimeout(autoTimerRef.current);

    if (activeStation === "intro") {
      autoTimerRef.current = setTimeout(() => moveWallyTo("people"), 2100);
    } else if (TOUR_ORDER.includes(activeStation)) {
      if (!watered[activeStation]) {
        autoTimerRef.current = setTimeout(() => {
          startPouring(activeStation, 10);
        }, 1600);
      } else {
        const idx = TOUR_ORDER.indexOf(activeStation);
        if (idx < TOUR_ORDER.length - 1) {
          autoTimerRef.current = setTimeout(
            () => moveWallyTo(TOUR_ORDER[idx + 1]),
            2900,
          );
        } else {
          autoTimerRef.current = setTimeout(() => {
            setAutoPlay(false);
            moveWallyTo("celebrate");
          }, 2700);
        }
      }
    }

    return () => clearTimeout(autoTimerRef.current);
  }, [
    autoPlay,
    activeStation,
    watered.people,
    watered.animals,
    watered.plants,
    moveWallyTo,
    startPouring,
  ]);

  function handleToggleAutoPlay() {
    stopPouring();
    if (autoPlay) {
      setAutoPlay(false);
      return;
    }
    if (allWatered || activeStation === "celebrate") {
      handleReset();
      setTimeout(() => setAutoPlay(true), 120);
      return;
    }
    setAutoPlay(true);
  }

  function handleReset() {
    setAutoPlay(false);
    stopPouring();
    clearTimeout(autoTimerRef.current);
    clearTimeout(bubbleTimerRef.current);
    setCharBubble(null);
    setHydration({ people: 0, animals: 0, plants: 0 });
    moveWallyTo("intro");
  }

  // Easter Egg Handlers
  function triggerSunEaster() {
    setSunWink(true);
    clearTimeout(easterTimersRef.current.sun);
    easterTimersRef.current.sun = setTimeout(() => setSunWink(false), 1800);
  }

  function triggerCloudEaster(cloudIndex) {
    setCloudRain(cloudIndex);
    clearTimeout(easterTimersRef.current.cloud);
    easterTimersRef.current.cloud = setTimeout(() => setCloudRain(null), 2000);
  }

  function triggerFrogEaster() {
    setFrogPopped(true);
    clearTimeout(easterTimersRef.current.frog);
    easterTimersRef.current.frog = setTimeout(() => setFrogPopped(false), 2300);
  }

  // Drag-Wally Pointer Handlers
  function findNearestDropTarget(xPct, yPct) {
    let closest = null;
    let minDist = 17; // % distance threshold on stage
    TOUR_ORDER.forEach((id) => {
      const s = STATIONS[id];
      const dist = Math.hypot(xPct - s.targetX, yPct - s.targetY);
      if (dist < minDist) {
        minDist = dist;
        closest = id;
      }
    });
    return closest;
  }

  function handleWallyPointerDown(e) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    setAutoPlay(false);
    dragMetaRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
    };
  }

  useEffect(() => {
    function handleWindowMove(e) {
      if (!dragMetaRef.current.active || !stageRef.current) return;

      const distMoved = Math.hypot(
        e.clientX - dragMetaRef.current.startX,
        e.clientY - dragMetaRef.current.startY,
      );

      if (!dragMetaRef.current.moved && distMoved < 7) return;

      if (!dragMetaRef.current.moved) {
        dragMetaRef.current.moved = true;
        setIsDragging(true);
      }

      const rect = stageRef.current.getBoundingClientRect();
      const xPct = Math.max(
        8,
        Math.min(92, ((e.clientX - rect.left) / rect.width) * 100),
      );
      const yPct = Math.max(
        10,
        Math.min(68, ((rect.bottom - e.clientY) / rect.height) * 100 - 10),
      );

      setFacing(xPct < prevXRef.current ? "left" : "right");
      prevXRef.current = xPct;
      setDragPos({ x: xPct, y: yPct });

      const hit = findNearestDropTarget(xPct, yPct);
      if (hit !== dropTargetRef.current) {
        dropTargetRef.current = hit;
        setDropTarget(hit);
        stopPouring();
        if (hit) {
          setActiveStation(hit);
          if (hydration[hit] < 100) {
            startPouring(hit, 8);
          }
        }
      }
    }

    function handleWindowUp() {
      if (!dragMetaRef.current.active) return;
      const wasDrag = dragMetaRef.current.moved;
      const landedOn = dropTargetRef.current;

      dragMetaRef.current.active = false;
      dragMetaRef.current.moved = false;
      setIsDragging(false);
      setDragPos(null);
      setDropTarget(null);
      dropTargetRef.current = null;
      stopPouring();

      if (wasDrag && landedOn) {
        moveWallyTo(landedOn);
        if (hydration[landedOn] >= 100) {
          showCharacterBubble(landedOn);
        }
      }
    }

    window.addEventListener("pointermove", handleWindowMove);
    window.addEventListener("pointerup", handleWindowUp);
    window.addEventListener("pointercancel", handleWindowUp);
    return () => {
      window.removeEventListener("pointermove", handleWindowMove);
      window.removeEventListener("pointerup", handleWindowUp);
      window.removeEventListener("pointercancel", handleWindowUp);
    };
  }, [hydration, moveWallyTo, showCharacterBubble, startPouring, stopPouring]);

  const wallyMood =
    allWatered || isPouring
      ? "excited"
      : activeStation === "intro"
        ? "wave"
        : "teach";

  const wallyCoords = dragPos || { x: station.x, y: station.y };

  // Dynamic visual levels based on 0-100 hydration
  const cupWaterHeight = (hydration.people / 100) * 12; // 0..12 in SVG
  const flowerScale = 0.9 + (hydration.plants / 100) * 0.16;
  const flowerTilt = -16 + (hydration.plants / 100) * 16;

  return (
    <div className="water-importance">
      {/* Top Toolbar */}
      <div className="wi-toolbar">
        <div className="wi-progress-pills" aria-label="Living things helped">
          <span className="wi-progress-label">Watered:</span>
          {TOUR_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={`wi-mini-pill ${watered[id] ? "done" : ""} ${
                activeStation === id ? "current" : ""
              }`}
              onClick={() => handleSelectCharacter(id)}
            >
              <span>{STATIONS[id].emoji}</span>
              <span>{STATIONS[id].label}</span>
              {watered[id] ? (
                <Check size={12} />
              ) : hydration[id] > 0 ? (
                <span className="wi-mini-pct">{hydration[id]}%</span>
              ) : null}
            </button>
          ))}
        </div>

        <div className="wi-toolbar-actions">
          <button
            type="button"
            className={`wi-ctrl-btn ${autoPlay ? "active" : ""}`}
            onClick={handleToggleAutoPlay}
          >
            {autoPlay ? <Pause size={14} /> : <Play size={14} />}
            <span>{autoPlay ? "Pause Tour" : "Watch Wally Teach"}</span>
          </button>

          <button
            type="button"
            className={`wi-icon-btn ${voiceOn ? "active" : ""}`}
            onClick={() => setVoiceOn((v) => !v)}
            title={voiceOn ? "Mute Wally's voice" : "Read dialogue aloud"}
            aria-label={voiceOn ? "Mute Wally's voice" : "Read dialogue aloud"}
          >
            {voiceOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className="wi-icon-btn"
            onClick={handleReset}
            title="Replay story"
            aria-label="Replay story"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Cartoon Storybook Stage */}
      <div className="wi-stage" ref={stageRef}>
        <svg
          className="wi-backdrop-svg"
          viewBox="0 0 900 420"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="wiSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93c5fd" />
              <stop offset="55%" stopColor="#dbeafe" />
              <stop offset="100%" stopColor="#f0f9ff" />
            </linearGradient>
            <linearGradient id="wiHillFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="100%" stopColor="#6ee7b7" />
            </linearGradient>
            <linearGradient id="wiMeadowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="50%" stopColor="#4ade80" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
            <linearGradient id="wiRiverGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="55%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            <radialGradient id="wiSunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Sky */}
          <rect width="900" height="420" fill="url(#wiSkyGrad)" />

          {/* EASTER EGG 1: Clickable Cartoon Sun */}
          <g
            className={`wi-sun-group wi-easter-node ${sunWink ? "winking" : ""}`}
            transform="translate(88, 68)"
            role="button"
            tabIndex={0}
            aria-label="Tap the Sun"
            onClick={triggerSunEaster}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") triggerSunEaster();
            }}
          >
            <circle r={sunWink ? 68 : 58} fill="url(#wiSunGlow)" />
            <g className="wi-sun-rays">
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
                (deg) => (
                  <line
                    key={deg}
                    x1="0"
                    y1="-36"
                    x2="0"
                    y2={sunWink ? "-50" : "-46"}
                    stroke="#facc15"
                    strokeWidth="4"
                    strokeLinecap="round"
                    transform={`rotate(${deg})`}
                  />
                ),
              )}
            </g>
            <circle r="28" fill="#fde047" stroke="#f59e0b" strokeWidth="2.5" />
            <circle cx="-9" cy="-4" r="2.8" fill="#92400e" />
            {sunWink ? (
              <path
                d="M 5 -4 Q 9 -9 13 -4"
                fill="none"
                stroke="#92400e"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            ) : (
              <circle cx="9" cy="-4" r="2.8" fill="#92400e" />
            )}
            <path
              d={sunWink ? "M -11 5 Q 0 17 11 5" : "M -8 6 Q 0 13 8 6"}
              fill="none"
              stroke="#92400e"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <ellipse
              cx="-14"
              cy="3"
              rx="4"
              ry="2.2"
              fill="#fb923c"
              opacity="0.5"
            />
            <ellipse
              cx="14"
              cy="3"
              rx="4"
              ry="2.2"
              fill="#fb923c"
              opacity="0.5"
            />
            {sunWink && (
              <text
                x="26"
                y="-26"
                fontSize="13"
                fill="#b45309"
                fontWeight="bold"
              >
                ✨ Sunny!
              </text>
            )}
          </g>

          {/* EASTER EGG 2: Clickable Drifting Clouds (Rain Shower!) */}
          <g
            className="wi-cloud wi-cloud-1 wi-easter-node"
            transform="translate(245, 62)"
            role="button"
            tabIndex={0}
            aria-label="Tap cloud for rain shower"
            onClick={() => triggerCloudEaster(1)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") triggerCloudEaster(1);
            }}
          >
            <ellipse
              cx="0"
              cy="10"
              rx="42"
              ry="18"
              fill={cloudRain === 1 ? "#e0f2fe" : "#ffffff"}
            />
            <circle
              cx="-18"
              cy="2"
              r="18"
              fill={cloudRain === 1 ? "#e0f2fe" : "#ffffff"}
            />
            <circle
              cx="8"
              cy="-4"
              r="22"
              fill={cloudRain === 1 ? "#e0f2fe" : "#ffffff"}
            />
            <circle
              cx="28"
              cy="6"
              r="14"
              fill={cloudRain === 1 ? "#e0f2fe" : "#ffffff"}
            />
            {cloudRain === 1 && (
              <g className="wi-rain-shower">
                <line
                  x1="-22"
                  y1="30"
                  x2="-26"
                  y2="48"
                  stroke="#0284c7"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1="0"
                  y1="34"
                  x2="-4"
                  y2="52"
                  stroke="#38bdf8"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1="20"
                  y1="30"
                  x2="16"
                  y2="48"
                  stroke="#0284c7"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>

          <g
            className="wi-cloud wi-cloud-2 wi-easter-node"
            transform="translate(610, 48)"
            role="button"
            tabIndex={0}
            aria-label="Tap cloud for rain shower"
            onClick={() => triggerCloudEaster(2)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") triggerCloudEaster(2);
            }}
          >
            <ellipse
              cx="0"
              cy="12"
              rx="48"
              ry="18"
              fill={cloudRain === 2 ? "#e0f2fe" : "#ffffff"}
              opacity="0.95"
            />
            <circle
              cx="-20"
              cy="2"
              r="19"
              fill={cloudRain === 2 ? "#e0f2fe" : "#ffffff"}
              opacity="0.95"
            />
            <circle
              cx="6"
              cy="-6"
              r="24"
              fill={cloudRain === 2 ? "#e0f2fe" : "#ffffff"}
              opacity="0.95"
            />
            <circle
              cx="30"
              cy="6"
              r="16"
              fill={cloudRain === 2 ? "#e0f2fe" : "#ffffff"}
              opacity="0.95"
            />
            {cloudRain === 2 && (
              <g className="wi-rain-shower">
                <line
                  x1="-22"
                  y1="32"
                  x2="-26"
                  y2="50"
                  stroke="#0284c7"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1="2"
                  y1="36"
                  x2="-2"
                  y2="54"
                  stroke="#38bdf8"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1="24"
                  y1="32"
                  x2="20"
                  y2="50"
                  stroke="#0284c7"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>

          {/* Far Rolling Hills */}
          <path
            d="M 0 285 Q 190 215 410 270 T 900 250 L 900 420 L 0 420 Z"
            fill="url(#wiHillFar)"
          />

          {/* Foreground Meadow */}
          <path
            d="M 0 300 Q 250 265 520 295 T 900 285 L 900 420 L 0 420 Z"
            fill="url(#wiMeadowGrad)"
          />

          {/* Winding Sparkling Stream & Pond */}
          <path
            d="M 325 288 C 350 315, 315 348, 380 375 C 450 400, 580 398, 640 420 L 395 420 C 340 392, 295 355, 302 322 C 306 305, 314 294, 325 288 Z"
            fill="url(#wiRiverGrad)"
          />
          <ellipse
            cx="445"
            cy="364"
            rx="135"
            ry="33"
            fill="url(#wiRiverGrad)"
          />
          <ellipse
            cx="445"
            cy="364"
            rx="122"
            ry="25"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="2"
            strokeDasharray="10 8"
            className="wi-water-ripple"
          />

          {/* EASTER EGG 3: Clickable Lily Pad + Pop-Up Frog */}
          <g
            className="wi-easter-node"
            transform="translate(362, 360)"
            role="button"
            tabIndex={0}
            aria-label="Tap the lily pad"
            onClick={triggerFrogEaster}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") triggerFrogEaster();
            }}
          >
            <ellipse
              cx="0"
              cy="0"
              rx="26"
              ry="10"
              fill="#16a34a"
              stroke="#15803d"
              strokeWidth="1.5"
            />
            <path d="M 0 0 L 20 -4 L 20 5 Z" fill="#0ea5e9" />
            {/* Lotus flower */}
            <path d="M -14 -2 Q -9 -14 -4 -2 Z" fill="#f472b6" />
            <path d="M -18 0 Q -11 -9 -7 -1 Z" fill="#fbcfe8" />

            {/* Pop-up Cartoon Frog */}
            {frogPopped && (
              <g className="wi-frog-pop" transform="translate(2, -16)">
                <ellipse
                  cx="0"
                  cy="4"
                  rx="13"
                  ry="10"
                  fill="#22c55e"
                  stroke="#15803d"
                  strokeWidth="1.5"
                />
                <circle
                  cx="-6"
                  cy="-5"
                  r="4.5"
                  fill="#22c55e"
                  stroke="#15803d"
                  strokeWidth="1.2"
                />
                <circle
                  cx="6"
                  cy="-5"
                  r="4.5"
                  fill="#22c55e"
                  stroke="#15803d"
                  strokeWidth="1.2"
                />
                <circle cx="-6" cy="-5" r="2" fill="#0f172a" />
                <circle cx="6" cy="-5" r="2" fill="#0f172a" />
                <path
                  d="M -5 5 Q 0 10 5 5"
                  fill="none"
                  stroke="#14532d"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <text
                  x="14"
                  y="-8"
                  fontSize="12"
                  fill="#065f46"
                  fontWeight="bold"
                >
                  Ribbit! 🐸
                </text>
              </g>
            )}
          </g>

          {/* Little Grass Tufts */}
          {[
            [65, 375],
            [230, 355],
            [670, 345],
            [835, 375],
          ].map(([gx, gy], idx) => (
            <g key={idx} transform={`translate(${gx}, ${gy})`}>
              <path
                d="M -6 0 Q -9 -10 -12 -14 M 0 0 Q 0 -12 2 -16 M 6 0 Q 9 -9 13 -12"
                fill="none"
                stroke="#15803d"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>

        {/* CHARACTER 1: PEOPLE (Aarav) */}
        <button
          type="button"
          className={`wi-character wi-people ${
            activeStation === "people" ? "focused" : ""
          } ${dropTarget === "people" ? "drop-target" : ""} ${
            watered.people ? "hydrated" : "thirsty"
          }`}
          onClick={() => handleSelectCharacter("people")}
          onPointerDown={() => {
            if (activeStation === "people" && !watered.people) {
              startPouring("people", 14);
            }
          }}
          onPointerUp={stopPouring}
          onPointerLeave={stopPouring}
          aria-label="Aarav - People need water"
        >
          {/* Comic Character Reply Bubble */}
          {charBubble === "people" && (
            <div className="wi-char-bubble">{STATIONS.people.replyBubble}</div>
          )}

          {/* Status / Hydration Meter */}
          {!watered.people &&
            hydration.people === 0 &&
            charBubble !== "people" && (
              <span className="wi-need-tag">
                {dropTarget === "people" ? "Drop to water! 💧" : "Thirsty! 💧"}
              </span>
            )}
          {!watered.people && hydration.people > 0 && (
            <div
              className="wi-meter-wrap"
              aria-label={`Hydration ${hydration.people}%`}
            >
              <div className="wi-meter-bar">
                <div
                  className="wi-meter-fill"
                  style={{ width: `${hydration.people}%` }}
                />
              </div>
              <span>{hydration.people}%</span>
            </div>
          )}
          {watered.people && charBubble !== "people" && (
            <span className="wi-happy-tag">Refreshed! ✨</span>
          )}

          <svg viewBox="0 0 120 150" className="wi-char-svg" aria-hidden="true">
            <ellipse cx="60" cy="140" rx="28" ry="7" fill="rgba(0,0,0,0.14)" />
            <ellipse cx="48" cy="134" rx="10" ry="6" fill="#1e293b" />
            <ellipse cx="72" cy="134" rx="10" ry="6" fill="#1e293b" />
            <rect x="43" y="106" width="10" height="26" rx="5" fill="#1d4ed8" />
            <rect x="67" y="106" width="10" height="26" rx="5" fill="#1d4ed8" />

            <path
              d="M 38 72 Q 60 66 82 72 L 85 110 Q 60 115 35 110 Z"
              fill="#f97316"
              stroke="#ea580c"
              strokeWidth="2"
            />
            <rect x="40" y="88" width="40" height="6" rx="3" fill="#fed7aa" />

            <path
              d="M 38 76 Q 23 88 28 102"
              fill="none"
              stroke="#f5c6a5"
              strokeWidth="9"
              strokeLinecap="round"
            />

            <path
              className="wi-kid-arm"
              d={
                watered.people
                  ? "M 82 76 Q 98 72 92 58"
                  : "M 82 76 Q 97 86 98 98"
              }
              fill="none"
              stroke="#f5c6a5"
              strokeWidth="9"
              strokeLinecap="round"
            />

            {/* Cup fills up dynamically 0% -> 100% */}
            <g
              transform={
                watered.people ? "translate(84, 46)" : "translate(90, 90)"
              }
            >
              <path
                d="M 0 0 L 14 0 L 12 18 L 2 18 Z"
                fill="#e0f2fe"
                stroke="#0284c7"
                strokeWidth="1.8"
              />
              {hydration.people > 0 && (
                <rect
                  x="2.2"
                  y={17 - cupWaterHeight}
                  width="9.6"
                  height={cupWaterHeight}
                  rx="1.5"
                  fill="#38bdf8"
                />
              )}
            </g>

            <circle
              cx="60"
              cy="46"
              r="24"
              fill="#f5c6a5"
              stroke="#e5a882"
              strokeWidth="1.5"
            />
            <path
              d="M 36 44 C 35 20, 85 18, 84 44 C 77 32, 66 30, 56 32 C 47 33, 41 36, 36 44 Z"
              fill="#1e293b"
            />
            <path d="M 52 24 Q 60 14 68 24" fill="#1e293b" />

            <g className="wi-blink">
              <circle cx="51" cy="46" r="3.2" fill="#0f172a" />
              <circle cx="69" cy="46" r="3.2" fill="#0f172a" />
              <circle cx="52" cy="45" r="1.1" fill="#ffffff" />
              <circle cx="70" cy="45" r="1.1" fill="#ffffff" />
            </g>

            <ellipse
              cx="43"
              cy="53"
              rx="4.5"
              ry="2.5"
              fill="#fb7185"
              opacity="0.45"
            />
            <ellipse
              cx="77"
              cy="53"
              rx="4.5"
              ry="2.5"
              fill="#fb7185"
              opacity="0.45"
            />

            {watered.people ? (
              <path
                d="M 52 55 Q 60 64 68 55"
                fill="#ef4444"
                stroke="#991b1b"
                strokeWidth="1.5"
              />
            ) : (
              <path
                d="M 54 58 Q 60 55 66 58"
                fill="none"
                stroke="#7c2d12"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            )}
          </svg>
          <span className="wi-char-label">Aarav (People)</span>
        </button>

        {/* CHARACTER 2: ANIMALS (Ellie & Pip) */}
        <button
          type="button"
          className={`wi-character wi-animals ${
            activeStation === "animals" ? "focused" : ""
          } ${dropTarget === "animals" ? "drop-target" : ""} ${
            watered.animals ? "hydrated" : "thirsty"
          }`}
          onClick={() => handleSelectCharacter("animals")}
          onPointerDown={() => {
            if (activeStation === "animals" && !watered.animals) {
              startPouring("animals", 14);
            }
          }}
          onPointerUp={stopPouring}
          onPointerLeave={stopPouring}
          aria-label="Ellie the elephant and Pip the bird - Animals need water"
        >
          {charBubble === "animals" && (
            <div className="wi-char-bubble">{STATIONS.animals.replyBubble}</div>
          )}

          {!watered.animals &&
            hydration.animals === 0 &&
            charBubble !== "animals" && (
              <span className="wi-need-tag">
                {dropTarget === "animals"
                  ? "Drop to splash! 💦"
                  : "Needs water! 💦"}
              </span>
            )}
          {!watered.animals && hydration.animals > 0 && (
            <div
              className="wi-meter-wrap"
              aria-label={`Hydration ${hydration.animals}%`}
            >
              <div className="wi-meter-bar">
                <div
                  className="wi-meter-fill"
                  style={{ width: `${hydration.animals}%` }}
                />
              </div>
              <span>{hydration.animals}%</span>
            </div>
          )}
          {watered.animals && charBubble !== "animals" && (
            <span className="wi-happy-tag">Splash time! 🌈</span>
          )}

          <svg viewBox="0 0 175 155" className="wi-char-svg" aria-hidden="true">
            <ellipse cx="88" cy="142" rx="48" ry="8" fill="rgba(0,0,0,0.14)" />

            {watered.animals && (
              <g className="wi-elephant-spray">
                <circle cx="144" cy="48" r="4" fill="#38bdf8" />
                <circle cx="155" cy="38" r="3" fill="#7dd3fc" />
                <circle cx="163" cy="52" r="3.5" fill="#0ea5e9" />
                <circle cx="136" cy="34" r="2.8" fill="#bae6fd" />
                <circle cx="150" cy="64" r="2.8" fill="#38bdf8" />
              </g>
            )}

            <path
              d="M 42 100 Q 28 106 32 118"
              fill="none"
              stroke="#64748b"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <ellipse cx="32" cy="120" rx="4" ry="5" fill="#475569" />

            <rect x="52" y="108" width="16" height="30" rx="7" fill="#64748b" />
            <rect x="86" y="108" width="16" height="30" rx="7" fill="#64748b" />
            <rect x="48" y="106" width="17" height="32" rx="7" fill="#94a3b8" />
            <rect x="94" y="106" width="17" height="32" rx="7" fill="#94a3b8" />

            <ellipse
              cx="80"
              cy="96"
              rx="38"
              ry="30"
              fill="#94a3b8"
              stroke="#64748b"
              strokeWidth="2"
            />

            <g className="wi-elephant-ear">
              <ellipse
                cx="84"
                cy="70"
                rx="22"
                ry="27"
                fill="#94a3b8"
                stroke="#64748b"
                strokeWidth="2"
              />
              <ellipse
                cx="84"
                cy="72"
                rx="14"
                ry="18"
                fill="#f9a8d4"
                opacity="0.65"
              />
            </g>

            <circle
              cx="108"
              cy="72"
              r="24"
              fill="#cbd5e1"
              stroke="#64748b"
              strokeWidth="2"
            />

            <path
              className="wi-elephant-trunk"
              d={
                hydration.animals >= 60
                  ? "M 127 74 Q 148 72 142 52"
                  : "M 127 76 Q 140 94 128 106"
              }
              fill="none"
              stroke="#94a3b8"
              strokeWidth="12"
              strokeLinecap="round"
            />

            <g className="wi-blink">
              <circle cx="115" cy="65" r="3.5" fill="#0f172a" />
              <circle cx="116" cy="64" r="1.2" fill="#ffffff" />
            </g>
            <ellipse
              cx="109"
              cy="75"
              rx="5"
              ry="2.8"
              fill="#fb7185"
              opacity="0.45"
            />

            <path
              d="M 112 82 Q 119 86 123 80"
              fill="none"
              stroke="#475569"
              strokeWidth="2"
              strokeLinecap="round"
            />

            <g className="wi-bird-group" transform="translate(62, 46)">
              <ellipse
                cx="12"
                cy="14"
                rx="12"
                ry="9"
                fill="#38bdf8"
                stroke="#0284c7"
                strokeWidth="1.5"
              />
              <circle
                cx="20"
                cy="8"
                r="7"
                fill="#38bdf8"
                stroke="#0284c7"
                strokeWidth="1.5"
              />
              <path
                className="wi-bird-wing"
                d="M 4 12 Q 12 4 17 14 Z"
                fill="#0284c7"
              />
              <polygon points="26,7 33,10 26,12" fill="#f59e0b" />
              <circle cx="22" cy="7" r="1.5" fill="#0f172a" />
              {watered.animals && (
                <text
                  x="26"
                  y="-4"
                  fontSize="14"
                  fill="#0284c7"
                  fontWeight="bold"
                >
                  ♪
                </text>
              )}
            </g>
          </svg>
          <span className="wi-char-label">Ellie & Pip (Animals)</span>
        </button>

        {/* CHARACTER 3: PLANTS (Tree & Flowers) */}
        <button
          type="button"
          className={`wi-character wi-plants ${
            activeStation === "plants" ? "focused" : ""
          } ${dropTarget === "plants" ? "drop-target" : ""} ${
            watered.plants ? "hydrated" : "thirsty"
          }`}
          onClick={() => handleSelectCharacter("plants")}
          onPointerDown={() => {
            if (activeStation === "plants" && !watered.plants) {
              startPouring("plants", 14);
            }
          }}
          onPointerUp={stopPouring}
          onPointerLeave={stopPouring}
          aria-label="Tree and flowers - Plants need water"
        >
          {charBubble === "plants" && (
            <div className="wi-char-bubble">{STATIONS.plants.replyBubble}</div>
          )}

          {!watered.plants &&
            hydration.plants === 0 &&
            charBubble !== "plants" && (
              <span className="wi-need-tag">
                {dropTarget === "plants" ? "Drop to water! 🌱" : "Drooping! 🌱"}
              </span>
            )}
          {!watered.plants && hydration.plants > 0 && (
            <div
              className="wi-meter-wrap"
              aria-label={`Hydration ${hydration.plants}%`}
            >
              <div className="wi-meter-bar">
                <div
                  className="wi-meter-fill"
                  style={{ width: `${hydration.plants}%` }}
                />
              </div>
              <span>{hydration.plants}%</span>
            </div>
          )}
          {watered.plants && charBubble !== "plants" && (
            <span className="wi-happy-tag">Blooming! 🌸</span>
          )}

          <svg viewBox="0 0 185 215" className="wi-char-svg" aria-hidden="true">
            <ellipse cx="95" cy="202" rx="58" ry="9" fill="rgba(0,0,0,0.14)" />

            <path
              d="M 88 190 Q 75 200 62 202 M 102 190 Q 115 200 128 202 M 95 192 L 95 204"
              fill="none"
              stroke={hydration.plants > 30 ? "#38bdf8" : "#92400e"}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.75"
            />

            <path
              d="M 78 196 C 83 160, 84 130, 80 100 L 110 100 C 106 130, 107 160, 114 196 Z"
              fill="#92400e"
              stroke="#78350f"
              strokeWidth="2"
            />
            <path
              d="M 85 128 Q 62 112 52 96 M 105 122 Q 128 106 138 92"
              fill="none"
              stroke="#92400e"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <ellipse cx="95" cy="148" rx="7" ry="10" fill="#451a03" />

            <g className="wi-tree-canopy">
              <circle
                cx="54"
                cy="86"
                r="34"
                fill={hydration.plants > 50 ? "#22c55e" : "#84cc16"}
              />
              <circle
                cx="136"
                cy="84"
                r="34"
                fill={hydration.plants > 50 ? "#22c55e" : "#84cc16"}
              />
              <circle
                cx="95"
                cy="54"
                r="42"
                fill={hydration.plants > 50 ? "#4ade80" : "#a3e635"}
              />
              <circle
                cx="70"
                cy="68"
                r="30"
                fill={hydration.plants > 50 ? "#16a34a" : "#65a30d"}
                opacity="0.45"
              />
              <circle
                cx="118"
                cy="68"
                r="28"
                fill={hydration.plants > 50 ? "#16a34a" : "#65a30d"}
                opacity="0.45"
              />

              <circle
                cx="62"
                cy="78"
                r="6"
                fill={watered.plants ? "#ef4444" : "#fca5a5"}
              />
              <circle
                cx="102"
                cy="48"
                r="6"
                fill={watered.plants ? "#ef4444" : "#fca5a5"}
              />
              <circle
                cx="128"
                cy="86"
                r="6"
                fill={watered.plants ? "#ef4444" : "#fca5a5"}
              />

              <circle cx="85" cy="68" r="3" fill="#14532d" />
              <circle cx="105" cy="68" r="3" fill="#14532d" />
              {watered.plants ? (
                <path
                  d="M 87 77 Q 95 84 103 77"
                  fill="none"
                  stroke="#14532d"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M 89 80 Q 95 77 101 80"
                  fill="none"
                  stroke="#14532d"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              )}
            </g>

            {/* Flowers rise and bloom smoothly in real time as hydration increases */}
            <g transform="translate(40, 196)">
              <g
                className="wi-flower"
                style={{
                  transform: `rotate(${flowerTilt}deg) scale(${flowerScale})`,
                }}
              >
                <path
                  d="M 0 0 Q -3 -20 0 -36"
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <ellipse
                  cx="-8"
                  cy="-16"
                  rx="7"
                  ry="4"
                  transform="rotate(-25 -8 -16)"
                  fill="#22c55e"
                />
                <ellipse
                  cx="8"
                  cy="-20"
                  rx="7"
                  ry="4"
                  transform="rotate(25 8 -20)"
                  fill="#22c55e"
                />
                <g transform="translate(0, -38)">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="0"
                      cy="-10"
                      rx="4.5"
                      ry="8"
                      fill="#facc15"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  <circle r="7" fill="#78350f" />
                </g>
              </g>
            </g>

            <g transform="translate(145, 196)">
              <g
                className="wi-flower"
                style={{
                  transform: `rotate(${-flowerTilt * 0.7}deg) scale(${flowerScale})`,
                }}
              >
                <path
                  d="M 0 0 Q 2 -16 0 -28"
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <g transform="translate(0, -30)">
                  {[0, 60, 120, 180, 240, 300].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="0"
                      cy="-8"
                      rx="4"
                      ry="6.5"
                      fill="#f472b6"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  <circle r="5.5" fill="#fde047" />
                </g>
              </g>
            </g>

            {watered.plants && (
              <g className="wi-butterfly" transform="translate(28, 122)">
                <ellipse cx="-5" cy="0" rx="6" ry="4" fill="#c084fc" />
                <ellipse cx="5" cy="0" rx="6" ry="4" fill="#c084fc" />
                <line
                  x1="0"
                  y1="-4"
                  x2="0"
                  y2="5"
                  stroke="#4c1d95"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            )}
          </svg>
          <span className="wi-char-label">Tree & Flowers (Plants)</span>
        </button>

        {/* WALLY THE DRAGGABLE & MOVING WATER BUDDY */}
        <div
          className={`wi-wally-mover ${isMoving ? "moving" : ""} ${
            isDragging ? "dragging" : ""
          } ${isPouring ? "pouring" : ""} facing-${facing}`}
          style={{
            left: `${wallyCoords.x}%`,
            bottom: `${wallyCoords.y}%`,
          }}
          onPointerDown={handleWallyPointerDown}
        >
          {isPouring && (
            <div className="wi-splash-stream" aria-hidden="true">
              <span className="wi-drop d1">💧</span>
              <span className="wi-drop d2">💧</span>
              <span className="wi-drop d3">✨</span>
            </div>
          )}

          <button
            type="button"
            className={`wi-wally-btn mood-${wallyMood}`}
            onClick={() => {
              if (!isDragging) {
                if (
                  TOUR_ORDER.includes(activeStation) &&
                  !watered[activeStation]
                ) {
                  startPouring(activeStation, 25);
                  setTimeout(stopPouring, 350);
                } else {
                  handleNextStep();
                }
              }
            }}
            aria-label="Wally the Water Buddy - drag onto a character or click to continue"
            title="Drag Wally onto a character, or click to continue!"
          >
            <svg
              viewBox="0 0 180 190"
              className="wi-wally-svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="wiWallyGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7dd3fc" />
                  <stop offset="55%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
                <linearGradient id="wiWallyShine" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
              </defs>

              <ellipse
                cx="90"
                cy="184"
                rx="40"
                ry="7"
                fill="rgba(2, 132, 199, 0.18)"
              />

              <path
                className="wi-wally-arm-left"
                d="M 48 106 Q 18 102 16 78"
                fill="none"
                stroke="#0284c7"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <path
                className="wi-wally-arm-right"
                d="M 132 106 Q 160 100 163 72"
                fill="none"
                stroke="#0284c7"
                strokeWidth="11"
                strokeLinecap="round"
              />

              <path
                d="M 90 10 C 72 40 30 82 30 118 C 30 156 56 178 90 178 C 124 178 150 156 150 118 C 150 82 108 40 90 10 Z"
                fill="url(#wiWallyGrad)"
                stroke="#0369a1"
                strokeWidth="3"
              />

              <ellipse
                cx="58"
                cy="90"
                rx="10"
                ry="22"
                transform="rotate(28 58 90)"
                fill="url(#wiWallyShine)"
              />

              <ellipse
                className="wi-wally-eye"
                cx="72"
                cy="112"
                rx="6.5"
                ry="9"
                fill="#0f172a"
              />
              <ellipse
                className="wi-wally-eye"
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

              {wallyMood === "excited" ? (
                <path
                  d="M 74 128 Q 90 150 106 128 Z"
                  fill="#be123c"
                  stroke="#0f172a"
                  strokeWidth="2.5"
                />
              ) : (
                <path
                  d="M 76 131 Q 90 145 104 131"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              )}
            </svg>
            <span className="wi-wally-tag">
              {isDragging ? "Drop on a friend!" : "Wally (Drag me!)"}
            </span>
          </button>
        </div>
      </div>

      {/* Interactive Cartoon Dialogue Bar */}
      <div className="wi-dialogue-panel">
        <div className="wi-speaker-badge">
          <span className="wi-speaker-avatar">{station.speakerEmoji}</span>
          <strong>{station.speaker}</strong>
        </div>

        <p
          className="wi-dialogue-text"
          key={`${activeStation}-${watered[activeStation]}`}
        >
          {getCurrentDialogue()}
        </p>

        <div className="wi-dialogue-actions">
          {TOUR_ORDER.includes(activeStation) && !watered[activeStation] ? (
            <button
              type="button"
              className={`wi-action-btn primary ${isPouring ? "pouring" : ""}`}
              onPointerDown={() => {
                setAutoPlay(false);
                startPouring(activeStation, 16);
              }}
              onPointerUp={stopPouring}
              onPointerLeave={stopPouring}
              onPointerCancel={stopPouring}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  startPouring(activeStation, 25);
                  setTimeout(stopPouring, 260);
                }
              }}
            >
              <Droplets size={16} />
              <span>
                {hydration[activeStation] > 0
                  ? `Pouring... ${hydration[activeStation]}%`
                  : station.actionLabel}
              </span>
            </button>
          ) : (
            <button
              type="button"
              className="wi-action-btn next"
              onClick={handleNextStep}
            >
              <span>
                {activeStation === "celebrate"
                  ? "Play Again"
                  : activeStation === "intro"
                    ? "Start Journey"
                    : allWatered
                      ? "Celebrate!"
                      : "Next Living Thing"}
              </span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Discovery Summary Card */}
      {TOUR_ORDER.includes(activeStation) && watered[activeStation] && (
        <div className="wi-discovery-banner" key={`fact-${activeStation}`}>
          <Sparkles size={18} className="wi-discovery-icon" />
          <div>
            <strong>{station.factTitle}</strong>
            <p>{station.factText}</p>
          </div>
        </div>
      )}
    </div>
  );
}
