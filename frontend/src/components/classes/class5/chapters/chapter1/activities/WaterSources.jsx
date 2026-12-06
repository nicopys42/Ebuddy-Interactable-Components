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
  FlaskConical,
  X,
  Sun,
  HelpCircle,
} from "lucide-react";
import "./WaterSources.css";

const SOURCES = {
  intro: {
    id: "intro",
    label: "Start",
    x: 49,
    y: 47,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "💧",
    dialogue:
      "Welcome to Earth's Water Map! Let's travel from snowy mountains to the deep ocean! Tap any water source, drag me onto it'!",
  },
  glacier: {
    id: "glacier",
    label: "Glaciers",
    emoji: "🏔️",
    x: 23,
    y: 43,
    targetX: 12,
    targetY: 54,
    facing: "left",
    speaker: "Wally",
    speakerEmoji: "❄️",
    beforeDialogue:
      "Brrr! High up on icy mountains are Glaciers—giant frozen rivers of freshwater! Tap 'Warm with Sunlight' to see how they feed rivers!",
    afterDialogue:
      "Look at the meltwater sparkling down! Most of Earth's freshwater is locked up as ice in glaciers and snow-capped peaks.",
    replyBubble: "Freshwater ice melting into rivers! ❄️",
    actionLabel: "Warm with Sunlight",
    actionEmoji: "☀️",
    testResult: "Freshwater (Frozen Ice)",
    waterType: "fresh",
    factTitle: "Glaciers — Frozen Freshwater Giants",
    factText:
      "Glaciers and snow store a huge share of Earth's freshwater. When sunlight warms them, meltwater flows down to start rivers!",
  },
  river: {
    id: "river",
    label: "Rivers",
    emoji: "🏞️",
    x: 20,
    y: 17,
    targetX: 31,
    targetY: 23,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "💧",
    beforeDialogue:
      "Here comes a rushing River flowing down from the mountains! Tap 'Sail & Test Water' to dip my tester into the current!",
    afterDialogue:
      "0% salt—pure flowing freshwater! Rivers carry freshwater across cities, villages, and farms so people and animals can use it.",
    replyBubble: "Flowing fresh and clear! ⛵",
    actionLabel: "Sail & Test Water",
    actionEmoji: "⛵",
    testResult: "Freshwater (Drinkable after cleaning)",
    waterType: "fresh",
    factTitle: "Rivers — Flowing Freshwater Highways",
    factText:
      "Rivers begin from melting glaciers or rain in hills and flow toward the sea, supplying freshwater for drinking and farming.",
  },
  pond: {
    id: "pond",
    label: "Lakes & Ponds",
    emoji: "🦆",
    x: 39,
    y: 22,
    targetX: 50,
    targetY: 18,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "💧",
    beforeDialogue:
      "Unlike rushing rivers, Lakes and Ponds hold calm freshwater surrounded by land! Tap 'Splash & Test' to see who lives here!",
    afterDialogue:
      "Splash! Fish and ducks love calm freshwater lakes and ponds! They collect rainwater and store freshwater right on the land.",
    replyBubble: "Calm freshwater home! 🦆",
    actionLabel: "Splash & Test Pond",
    actionEmoji: "🐟",
    testResult: "Freshwater Habitat",
    waterType: "fresh",
    factTitle: "Lakes & Ponds — Still Freshwater Pools",
    factText:
      "Lakes and ponds collect rain and stream water in basins on land, creating safe freshwater homes for fish, frogs, ducks, and plants.",
  },
  groundwater: {
    id: "groundwater",
    label: "Groundwater",
    emoji: "🚰",
    x: 58,
    y: 25,
    targetX: 69,
    targetY: 18,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "💧",
    beforeDialogue:
      "Wait—where did the rainwater that soaked into the soil go? Underground! Tap 'Pump Groundwater' to pull hidden water up from deep below!",
    afterDialogue:
      "Woohoo! That's Groundwater! Water fills tiny spaces between soil and underground rocks—we reach it using wells and hand-pumps!",
    replyBubble: "Hidden fresh water below! 🚰",
    actionLabel: "Pump Groundwater",
    actionEmoji: "🚰",
    testResult: "Freshwater (Underground)",
    waterType: "fresh",
    factTitle: "Groundwater — Hidden Underground Treasure",
    factText:
      "Rainwater seeps through soil and collects in underground rock layers. Wells, tube-wells, and hand-pumps bring this freshwater up.",
  },
  ocean: {
    id: "ocean",
    label: "Oceans",
    emoji: "🌊",
    x: 77,
    y: 24,
    targetX: 88,
    targetY: 17,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "🧂",
    beforeDialogue:
      "Whoa, look at the giant Ocean! It holds almost ALL the water on Earth! Tap 'Test Ocean Water'—would you drink a cup of this?",
    afterDialogue:
      "Bleh! 🧂 It's SALTY! Oceans hold ~97% of Earth's water, so we cannot drink ocean water directly—that's why our little freshwater is so precious!",
    replyBubble: "Way too salty to drink! 🧂❌",
    actionLabel: "Test Ocean Water",
    actionEmoji: "🧪",
    testResult: "Salty Water! (Not drinkable)",
    waterType: "salty",
    factTitle: "Oceans — Giant Salty Water Worlds",
    factText:
      "Oceans cover most of Earth, but ocean water is full of dissolved salts. We cannot drink it directly without special desalination.",
  },
  celebrate: {
    id: "celebrate",
    label: "All Explored!",
    x: 49,
    y: 45,
    facing: "right",
    speaker: "Wally",
    speakerEmoji: "🌍",
    dialogue:
      "Awesome exploring! You discovered all 5 water sources—from frozen Glaciers, Rivers, Lakes, and Groundwater to the Salty Ocean! Check the Earth Water Jar below!",
  },
};

const SOURCE_ORDER = ["glacier", "river", "pond", "groundwater", "ocean"];

export default function WaterSources() {
  const [activeId, setActiveId] = useState("intro");
  const [explored, setExplored] = useState({
    glacier: false,
    river: false,
    pond: false,
    groundwater: false,
    ocean: false,
  });
  const [animatingSource, setAnimatingSource] = useState(null);
  const [isMoving, setIsMoving] = useState(false);
  const [facing, setFacing] = useState("right");
  const [autoPlay, setAutoPlay] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [charBubble, setCharBubble] = useState(null);

  // Dragging Wally state
  const [isDragging, setIsDragging] = useState(false);
  const [dragPos, setDragPos] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);

  // "Do you know?" Gujarat Salt Pans pop-up state
  const [showSaltPopup, setShowSaltPopup] = useState(false);
  const [sunDryLevel, setSunDryLevel] = useState(25);
  const [isDryingAnim, setIsDryingAnim] = useState(false);

  const stageRef = useRef(null);
  const prevXRef = useRef(SOURCES.intro.x);
  const moveTimerRef = useRef(null);
  const actionTimerRef = useRef(null);
  const autoTimerRef = useRef(null);
  const bubbleTimerRef = useRef(null);
  const popupTimerRef = useRef(null);
  const dryTimerRef = useRef(null);
  const hasAutoShownSaltRef = useRef(false);
  const dragMetaRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
  });
  const dropTargetRef = useRef(null);

  const exploredCount = Object.values(explored).filter(Boolean).length;
  const allExplored = exploredCount === SOURCE_ORDER.length;
  const station = SOURCES[activeId];

  function getCurrentDialogue() {
    if (activeId === "intro" || activeId === "celebrate") {
      return station.dialogue;
    }
    return explored[activeId] ? station.afterDialogue : station.beforeDialogue;
  }

  const showBubble = useCallback((id) => {
    setCharBubble(id);
    clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = setTimeout(() => {
      setCharBubble(null);
    }, 3500);
  }, []);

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
    const utterance = new SpeechSynthesisUtterance(getCurrentDialogue());
    utterance.rate = 1.0;
    utterance.pitch = 1.15;
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [
    activeId,
    explored.glacier,
    explored.river,
    explored.pond,
    explored.groundwater,
    explored.ocean,
    voiceOn,
  ]);

  useEffect(() => {
    return () => {
      clearTimeout(moveTimerRef.current);
      clearTimeout(actionTimerRef.current);
      clearTimeout(autoTimerRef.current);
      clearTimeout(bubbleTimerRef.current);
      clearTimeout(popupTimerRef.current);
      clearInterval(dryTimerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Close pop-up on Escape key
  useEffect(() => {
    if (!showSaltPopup) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setShowSaltPopup(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showSaltPopup]);

  function openSaltPopup() {
    setAutoPlay(false);
    setShowSaltPopup(true);
  }

  function handleAnimateSaltDrying() {
    clearInterval(dryTimerRef.current);
    setIsDryingAnim(true);
    setSunDryLevel((prev) => (prev >= 100 ? 0 : prev));
    dryTimerRef.current = setInterval(() => {
      setSunDryLevel((prev) => {
        if (prev >= 100) {
          clearInterval(dryTimerRef.current);
          setIsDryingAnim(false);
          return 100;
        }
        return Math.min(100, prev + 3);
      });
    }, 45);
  }

  const moveWallyTo = useCallback((targetId) => {
    const target = SOURCES[targetId];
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
    setActiveId(targetId);
  }, []);

  const triggerSourceAction = useCallback(
    (sourceId) => {
      if (!SOURCE_ORDER.includes(sourceId)) return;

      setAnimatingSource(sourceId);
      clearTimeout(actionTimerRef.current);
      actionTimerRef.current = setTimeout(() => {
        setAnimatingSource(null);
      }, 1600);

      showBubble(sourceId);

      if (sourceId === "ocean" && !hasAutoShownSaltRef.current) {
        hasAutoShownSaltRef.current = true;
        clearTimeout(popupTimerRef.current);
        popupTimerRef.current = setTimeout(() => {
          setShowSaltPopup(true);
        }, 1250);
      }

      setExplored((prev) => {
        const next = { ...prev, [sourceId]: true };
        const doneCount = SOURCE_ORDER.filter((id) => next[id]).length;
        if (doneCount === SOURCE_ORDER.length) {
          clearTimeout(autoTimerRef.current);
          autoTimerRef.current = setTimeout(() => {
            setAutoPlay(false);
            moveWallyTo("celebrate");
          }, 3000);
        }
        return next;
      });
    },
    [moveWallyTo, showBubble],
  );

  function handleSelectSource(sourceId) {
    setAutoPlay(false);
    moveWallyTo(sourceId);
    if (explored[sourceId]) {
      showBubble(sourceId);
    }
  }

  function handleNextStep() {
    setAutoPlay(false);
    if (activeId === "intro") {
      moveWallyTo("glacier");
      return;
    }
    if (activeId === "celebrate") {
      handleReset();
      return;
    }
    if (!explored[activeId]) {
      triggerSourceAction(activeId);
      return;
    }
    const idx = SOURCE_ORDER.indexOf(activeId);
    const nextUnexplored = SOURCE_ORDER.find((id) => !explored[id]);
    if (idx < SOURCE_ORDER.length - 1) {
      moveWallyTo(SOURCE_ORDER[idx + 1]);
    } else if (nextUnexplored) {
      moveWallyTo(nextUnexplored);
    } else {
      moveWallyTo("celebrate");
    }
  }

  // Guided Auto-Play story tour
  useEffect(() => {
    if (!autoPlay) return;
    clearTimeout(autoTimerRef.current);

    if (activeId === "intro") {
      autoTimerRef.current = setTimeout(() => moveWallyTo("glacier"), 2100);
    } else if (SOURCE_ORDER.includes(activeId)) {
      if (!explored[activeId]) {
        autoTimerRef.current = setTimeout(() => {
          triggerSourceAction(activeId);
        }, 1800);
      } else {
        const idx = SOURCE_ORDER.indexOf(activeId);
        if (idx < SOURCE_ORDER.length - 1) {
          autoTimerRef.current = setTimeout(
            () => moveWallyTo(SOURCE_ORDER[idx + 1]),
            2900,
          );
        } else {
          autoTimerRef.current = setTimeout(() => {
            setAutoPlay(false);
            moveWallyTo("celebrate");
          }, 2800);
        }
      }
    }

    return () => clearTimeout(autoTimerRef.current);
  }, [
    autoPlay,
    activeId,
    explored.glacier,
    explored.river,
    explored.pond,
    explored.groundwater,
    explored.ocean,
    moveWallyTo,
    triggerSourceAction,
  ]);

  function handleToggleAutoPlay() {
    if (autoPlay) {
      setAutoPlay(false);
      return;
    }
    if (allExplored || activeId === "celebrate") {
      handleReset();
      setTimeout(() => setAutoPlay(true), 120);
      return;
    }
    setAutoPlay(true);
  }

  function handleReset() {
    setAutoPlay(false);
    clearTimeout(autoTimerRef.current);
    clearTimeout(actionTimerRef.current);
    clearTimeout(bubbleTimerRef.current);
    clearTimeout(popupTimerRef.current);
    clearInterval(dryTimerRef.current);
    hasAutoShownSaltRef.current = false;
    setShowSaltPopup(false);
    setSunDryLevel(25);
    setIsDryingAnim(false);
    setAnimatingSource(null);
    setCharBubble(null);
    setExplored({
      glacier: false,
      river: false,
      pond: false,
      groundwater: false,
      ocean: false,
    });
    moveWallyTo("intro");
  }

  // Drag Wally Handlers
  function findNearestSource(xPct, yPct) {
    let closest = null;
    let minDist = 16;
    SOURCE_ORDER.forEach((id) => {
      const s = SOURCES[id];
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
        7,
        Math.min(93, ((e.clientX - rect.left) / rect.width) * 100),
      );
      const yPct = Math.max(
        10,
        Math.min(72, ((rect.bottom - e.clientY) / rect.height) * 100 - 10),
      );

      setFacing(xPct < prevXRef.current ? "left" : "right");
      prevXRef.current = xPct;
      setDragPos({ x: xPct, y: yPct });

      const hit = findNearestSource(xPct, yPct);
      dropTargetRef.current = hit;
      setDropTarget(hit);
    }

    function handleWindowUp() {
      if (!dragMetaRef.current.active) return;
      const wasDrag = dragMetaRef.current.moved;
      const landed = dropTargetRef.current;

      dragMetaRef.current.active = false;
      dragMetaRef.current.moved = false;
      setIsDragging(false);
      setDragPos(null);
      setDropTarget(null);
      dropTargetRef.current = null;

      if (wasDrag && landed) {
        moveWallyTo(landed);
        triggerSourceAction(landed);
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
  }, [moveWallyTo, triggerSourceAction]);

  // Wally's facial mood
  const isSaltyReaction = activeId === "ocean" && explored.ocean;
  const wallyMood = isSaltyReaction
    ? "salty"
    : allExplored || animatingSource
      ? "excited"
      : activeId === "intro"
        ? "wave"
        : "teach";

  const wallyCoords = dragPos || { x: station.x, y: station.y };

  return (
    <div className="water-sources">
      {/* Top Toolbar */}
      <div className="ws-toolbar">
        <div className="ws-progress-pills" aria-label="Water sources explored">
          <span className="ws-progress-label">Sources:</span>
          {SOURCE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={`ws-mini-pill ${explored[id] ? "done" : ""} ${
                activeId === id ? "current" : ""
              } ${SOURCES[id].waterType === "salty" && explored[id] ? "salty" : ""}`}
              onClick={() => handleSelectSource(id)}
            >
              <span>{SOURCES[id].emoji}</span>
              <span>{SOURCES[id].label}</span>
              {explored[id] && <Check size={12} />}
            </button>
          ))}
        </div>

        <div className="ws-toolbar-actions">
          {/* <button
            type="button"
            className={`ws-ctrl-btn ${autoPlay ? "active" : ""}`}
            onClick={handleToggleAutoPlay}
          >
            {autoPlay ? <Pause size={14} /> : <Play size={14} />}
            <span>{autoPlay ? "Pause Tour" : "Watch Wally Teach"}</span>
          </button> */}

          <button
            type="button"
            className="ws-dyk-pill"
            onClick={openSaltPopup}
            title="Open 'Do you know?' fun fact about Gujarat's salt pans"
          >
            <HelpCircle size={14} />
            <span>Do you know?</span>
          </button>

          <button
            type="button"
            className={`ws-icon-btn ${voiceOn ? "active" : ""}`}
            onClick={() => setVoiceOn((v) => !v)}
            title={voiceOn ? "Mute Wally's voice" : "Read dialogue aloud"}
            aria-label={voiceOn ? "Mute Wally's voice" : "Read dialogue aloud"}
          >
            {voiceOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className="ws-icon-btn"
            onClick={handleReset}
            title="Replay map"
            aria-label="Replay map"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Mountain-to-Ocean Cartoon World */}
      <div className="ws-stage" ref={stageRef}>
        <svg
          className="ws-backdrop-svg"
          viewBox="0 0 900 420"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wsSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="55%" stopColor="#dbeafe" />
              <stop offset="100%" stopColor="#f0f9ff" />
            </linearGradient>
            <linearGradient id="wsMountainGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="wsValleyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="65%" stopColor="#4ade80" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
            <linearGradient id="wsOceanGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>
          </defs>

          {/* Sky */}
          <rect width="900" height="420" fill="url(#wsSkyGrad)" />

          {/* Sun (glows extra bright when warming glacier) */}
          <g
            className={`ws-sun ${animatingSource === "glacier" ? "warming" : ""}`}
            transform="translate(215, 58)"
          >
            <circle
              r={animatingSource === "glacier" ? 42 : 30}
              fill="#fde047"
              opacity="0.35"
            />
            <circle r="22" fill="#fde047" stroke="#f59e0b" strokeWidth="2" />
          </g>

          {/* Clouds */}
          <g className="ws-cloud ws-cloud-1" transform="translate(380, 52)">
            <ellipse cx="0" cy="10" rx="44" ry="16" fill="#ffffff" />
            <circle cx="-18" cy="2" r="17" fill="#ffffff" />
            <circle cx="8" cy="-4" r="21" fill="#ffffff" />
          </g>
          <g className="ws-cloud ws-cloud-2" transform="translate(720, 62)">
            <ellipse
              cx="0"
              cy="10"
              rx="38"
              ry="14"
              fill="#ffffff"
              opacity="0.92"
            />
            <circle cx="-14" cy="2" r="15" fill="#ffffff" opacity="0.92" />
            <circle cx="10" cy="-2" r="18" fill="#ffffff" opacity="0.92" />
          </g>

          {/* Distant Mountains */}
          <polygon points="0,285 95,115 215,285" fill="url(#wsMountainGrad)" />
          <polygon points="120,285 225,145 335,285" fill="#64748b" />
          {/* Snow caps */}
          <polygon
            points="95,115 62,175 85,168 102,182 128,170"
            fill="#f8fafc"
          />
          <polygon
            points="225,145 196,190 218,184 234,195 254,188"
            fill="#f8fafc"
          />

          {/* Green Valley & Hills */}
          <path
            d="M 0 265 Q 240 230 510 262 T 735 280 L 735 420 L 0 420 Z"
            fill="url(#wsValleyGrad)"
          />

          {/* Sandy Shore before Ocean */}
          <path
            d="M 675 280 Q 730 330 700 420 L 900 420 L 900 280 Z"
            fill="#fde68a"
          />

          {/* Deep Blue Ocean on Right */}
          <path
            d="M 735 282 Q 775 335 745 420 L 900 420 L 900 278 Z"
            fill="url(#wsOceanGrad)"
          />

          {/* Winding River from Mountains down toward Valley */}
          <path
            d="M 110 218 C 145 250, 210 265, 255 305 C 295 340, 255 385, 315 420 L 265 420 C 215 385, 250 340, 215 308 C 175 270, 125 255, 96 225 Z"
            fill="#38bdf8"
          />
          <path
            d="M 105 222 C 140 252, 200 266, 240 306 C 275 340, 242 384, 290 420"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="3"
            strokeDasharray="10 10"
            className="ws-river-flow"
          />

          {/* Earth Underground Cross-Section Strip under Well area */}
          <path
            d="M 545 365 Q 625 352 700 368 L 700 420 L 545 420 Z"
            fill="#92400e"
          />
          <path
            d="M 545 390 Q 625 382 700 392 L 700 420 L 545 420 Z"
            fill="#0284c7"
            opacity="0.88"
          />
          <text
            x="622"
            y="410"
            textAnchor="middle"
            fontSize="11"
            fill="#e0f2fe"
            fontWeight="bold"
          >
            Underground Water
          </text>
        </svg>

        {/* STATION 1: GLACIERS */}
        <button
          type="button"
          className={`ws-station ws-glacier ${activeId === "glacier" ? "focused" : ""} ${
            dropTarget === "glacier" ? "drop-target" : ""
          } ${explored.glacier ? "done" : ""}`}
          onClick={() => handleSelectSource("glacier")}
          aria-label="Glaciers - Frozen freshwater"
        >
          {charBubble === "glacier" && (
            <div className="ws-char-bubble">{SOURCES.glacier.replyBubble}</div>
          )}
          <span className={`ws-badge ${explored.glacier ? "fresh" : ""}`}>
            {explored.glacier ? "❄️ Fresh (Ice)" : "Tap Glacier!"}
          </span>

          <svg
            viewBox="0 0 130 110"
            className="ws-station-svg"
            aria-hidden="true"
          >
            <polygon
              points="15,96 65,14 115,96"
              fill="#e2e8f0"
              stroke="#64748b"
              strokeWidth="2.5"
            />
            <polygon points="65,14 40,56 58,49 72,62 90,54" fill="#ffffff" />
            {/* Animated meltwater streams when warmed */}
            <path
              className={
                animatingSource === "glacier" || explored.glacier
                  ? "ws-melt-stream active"
                  : "ws-melt-stream"
              }
              d="M 60 55 Q 55 78 66 98 M 74 58 Q 82 78 78 98"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
          <span className="ws-station-label">1. Glaciers</span>
        </button>

        {/* STATION 2: RIVERS */}
        <button
          type="button"
          className={`ws-station ws-river ${activeId === "river" ? "focused" : ""} ${
            dropTarget === "river" ? "drop-target" : ""
          } ${explored.river ? "done" : ""}`}
          onClick={() => handleSelectSource("river")}
          aria-label="Rivers - Flowing freshwater"
        >
          {charBubble === "river" && (
            <div className="ws-char-bubble">{SOURCES.river.replyBubble}</div>
          )}
          <span className={`ws-badge ${explored.river ? "fresh" : ""}`}>
            {explored.river ? "✅ Fresh!" : "Tap River!"}
          </span>

          <svg
            viewBox="0 0 140 110"
            className="ws-station-svg"
            aria-hidden="true"
          >
            {/* Riverbed curve */}
            <path
              d="M 10 86 Q 70 46 130 88 L 130 102 Q 70 68 10 102 Z"
              fill="#0ea5e9"
              stroke="#0284c7"
              strokeWidth="2"
            />
            {/* Cute Boat sailing on River */}
            <g
              className={`ws-boat ${animatingSource === "river" ? "sailing" : ""}`}
              transform="translate(46, 48)"
            >
              <path
                d="M 4 22 L 44 22 L 36 34 L 12 34 Z"
                fill="#f97316"
                stroke="#c2410c"
                strokeWidth="1.5"
              />
              <line
                x1="24"
                y1="22"
                x2="24"
                y2="4"
                stroke="#78350f"
                strokeWidth="2.5"
              />
              <polygon
                points="25,4 42,18 25,18"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1"
              />
            </g>
          </svg>
          <span className="ws-station-label">2. Rivers</span>
        </button>

        {/* STATION 3: LAKES & PONDS */}
        <button
          type="button"
          className={`ws-station ws-pond ${activeId === "pond" ? "focused" : ""} ${
            dropTarget === "pond" ? "drop-target" : ""
          } ${explored.pond ? "done" : ""}`}
          onClick={() => handleSelectSource("pond")}
          aria-label="Lakes and Ponds - Still freshwater"
        >
          {charBubble === "pond" && (
            <div className="ws-char-bubble">{SOURCES.pond.replyBubble}</div>
          )}
          <span className={`ws-badge ${explored.pond ? "fresh" : ""}`}>
            {explored.pond ? "✅ Fresh!" : "Tap Pond!"}
          </span>

          <svg
            viewBox="0 0 150 115"
            className="ws-station-svg"
            aria-hidden="true"
          >
            {/* Pond oval */}
            <ellipse
              cx="75"
              cy="84"
              rx="64"
              ry="22"
              fill="#38bdf8"
              stroke="#0284c7"
              strokeWidth="2.5"
            />
            <ellipse
              cx="75"
              cy="84"
              rx="48"
              ry="14"
              fill="none"
              stroke="#bae6fd"
              strokeWidth="2"
              strokeDasharray="8 6"
              className="ws-pond-ripple"
            />
            {/* Cute Duck */}
            <g className="ws-duck" transform="translate(36, 56)">
              <ellipse cx="16" cy="20" rx="14" ry="9" fill="#facc15" />
              <circle cx="24" cy="10" r="7" fill="#facc15" />
              <polygon points="30,9 37,11 30,13" fill="#f97316" />
              <circle cx="26" cy="9" r="1.4" fill="#0f172a" />
            </g>
            {/* Jumping Fish when activated */}
            <g
              className={`ws-fish ${animatingSource === "pond" || explored.pond ? "jumping" : ""}`}
              transform="translate(96, 66)"
            >
              <ellipse cx="0" cy="0" rx="10" ry="6" fill="#fb7185" />
              <polygon points="-9,0 -16,-5 -16,5" fill="#f43f5e" />
              <circle cx="5" cy="-1.5" r="1.4" fill="#0f172a" />
            </g>
          </svg>
          <span className="ws-station-label">3. Lakes & Ponds</span>
        </button>

        {/* STATION 4: GROUNDWATER (Hand-Pump & Pipe) */}
        <button
          type="button"
          className={`ws-station ws-groundwater ${activeId === "groundwater" ? "focused" : ""} ${
            dropTarget === "groundwater" ? "drop-target" : ""
          } ${explored.groundwater ? "done" : ""}`}
          onClick={() => handleSelectSource("groundwater")}
          aria-label="Groundwater - Underground water"
        >
          {charBubble === "groundwater" && (
            <div className="ws-char-bubble">
              {SOURCES.groundwater.replyBubble}
            </div>
          )}
          <span className={`ws-badge ${explored.groundwater ? "fresh" : ""}`}>
            {explored.groundwater ? "✅ Fresh!" : "Tap Pump!"}
          </span>

          <svg
            viewBox="0 0 135 130"
            className="ws-station-svg"
            aria-hidden="true"
          >
            {/* Underground pipe going down */}
            <rect x="61" y="72" width="12" height="52" fill="#475569" />
            {/* Animated water rising up the pipe */}
            {(animatingSource === "groundwater" || explored.groundwater) && (
              <rect
                className="ws-pipe-water"
                x="63.5"
                y="72"
                width="7"
                height="50"
                fill="#38bdf8"
              />
            )}
            {/* Stone base */}
            <rect
              x="44"
              y="90"
              width="46"
              height="12"
              rx="4"
              fill="#cbd5e1"
              stroke="#64748b"
              strokeWidth="1.8"
            />
            {/* Hand-pump body */}
            <rect
              x="57"
              y="42"
              width="20"
              height="48"
              rx="4"
              fill="#ef4444"
              stroke="#b91c1c"
              strokeWidth="2"
            />
            <circle
              cx="67"
              cy="40"
              r="12"
              fill="#dc2626"
              stroke="#991b1b"
              strokeWidth="2"
            />
            {/* Spout */}
            <path
              d="M 57 58 L 38 58 L 38 66"
              fill="none"
              stroke="#991b1b"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Moving Pump Handle */}
            <line
              className={`ws-pump-handle ${animatingSource === "groundwater" ? "pumping" : ""}`}
              x1="77"
              y1="44"
              x2="112"
              y2="30"
              stroke="#334155"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Splash & Bucket */}
            {(animatingSource === "groundwater" || explored.groundwater) && (
              <path
                className="ws-pump-splash"
                d="M 38 68 Q 38 80 38 84"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="5"
                strokeLinecap="round"
              />
            )}
            <path
              d="M 27 80 L 49 80 L 46 98 L 30 98 Z"
              fill="#f59e0b"
              stroke="#b45309"
              strokeWidth="1.8"
            />
          </svg>
          <span className="ws-station-label">4. Groundwater</span>
        </button>

        {/* STATION 5: OCEANS (Salty!) */}
        <button
          type="button"
          className={`ws-station ws-ocean ${activeId === "ocean" ? "focused" : ""} ${
            dropTarget === "ocean" ? "drop-target" : ""
          } ${explored.ocean ? "done salty" : ""}`}
          onClick={() => handleSelectSource("ocean")}
          aria-label="Oceans - Salty water"
        >
          {charBubble === "ocean" && (
            <div className="ws-char-bubble salty">
              {SOURCES.ocean.replyBubble}
            </div>
          )}
          <span className={`ws-badge ${explored.ocean ? "salty" : ""}`}>
            {explored.ocean ? "🧂 Salty!" : "Tap Ocean!"}
          </span>

          <svg
            viewBox="0 0 140 120"
            className="ws-station-svg"
            aria-hidden="true"
          >
            {/* Animated Ocean Waves */}
            <path
              className="ws-wave-1"
              d="M 10 80 Q 32 68 55 80 T 100 80 T 135 80 L 135 110 L 10 110 Z"
              fill="#0ea5e9"
            />
            <path
              className="ws-wave-2"
              d="M 10 92 Q 35 82 60 92 T 110 92 T 135 92 L 135 112 L 10 112 Z"
              fill="#0369a1"
            />
            {/* Sailboat */}
            <g className="ws-ocean-ship" transform="translate(55, 34)">
              <path d="M 4 32 L 50 32 L 42 44 L 12 44 Z" fill="#ef4444" />
              <line
                x1="27"
                y1="32"
                x2="27"
                y2="4"
                stroke="#1e293b"
                strokeWidth="2.5"
              />
              <polygon points="28,4 50,26 28,26" fill="#fef08a" />
            </g>
            {/* Salt crystal badge when tested */}
            {explored.ocean && (
              <text x="16" y="42" fontSize="22">
                🧂
              </text>
            )}
          </svg>
          <span className="ws-station-label">5. Oceans (Salty)</span>
        </button>

        {/* WALLY THE EXPLORER BUDDY */}
        <div
          className={`ws-wally-mover ${isMoving ? "moving" : ""} ${
            isDragging ? "dragging" : ""
          } facing-${facing}`}
          style={{
            left: `${wallyCoords.x}%`,
            bottom: `${wallyCoords.y}%`,
          }}
          onPointerDown={handleWallyPointerDown}
        >
          <button
            type="button"
            className={`ws-wally-btn mood-${wallyMood}`}
            onClick={() => {
              if (!isDragging) {
                if (SOURCE_ORDER.includes(activeId) && !explored[activeId]) {
                  triggerSourceAction(activeId);
                } else {
                  handleNextStep();
                }
              }
            }}
            aria-label="Wally the Water Buddy - drag onto any water source or click to continue"
            title="Drag Wally onto a source or click!"
          >
            <svg
              viewBox="0 0 180 190"
              className="ws-wally-svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="wsWallyGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7dd3fc" />
                  <stop offset="55%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
                <linearGradient id="wsWallyShine" x1="0" y1="0" x2="1" y2="1">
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
                className="ws-wally-arm-left"
                d="M 48 106 Q 18 102 16 78"
                fill="none"
                stroke="#0284c7"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <path
                className="ws-wally-arm-right"
                d="M 132 106 Q 160 100 163 72"
                fill="none"
                stroke="#0284c7"
                strokeWidth="11"
                strokeLinecap="round"
              />

              <path
                d="M 90 10 C 72 40 30 82 30 118 C 30 156 56 178 90 178 C 124 178 150 156 150 118 C 150 82 108 40 90 10 Z"
                fill="url(#wsWallyGrad)"
                stroke="#0369a1"
                strokeWidth="3"
              />

              <ellipse
                cx="58"
                cy="90"
                rx="10"
                ry="22"
                transform="rotate(28 58 90)"
                fill="url(#wsWallyShine)"
              />

              {/* Eyes: squint silly if salty, blink otherwise */}
              {wallyMood === "salty" ? (
                <g>
                  <path
                    d="M 64 108 L 78 113 L 64 118"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 116 108 L 102 113 L 116 118"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <g>
                  <ellipse
                    className="ws-wally-eye"
                    cx="72"
                    cy="112"
                    rx="6.5"
                    ry="9"
                    fill="#0f172a"
                  />
                  <ellipse
                    className="ws-wally-eye"
                    cx="108"
                    cy="112"
                    rx="6.5"
                    ry="9"
                    fill="#0f172a"
                  />
                  <circle cx="74" cy="108" r="2.3" fill="#ffffff" />
                  <circle cx="110" cy="108" r="2.3" fill="#ffffff" />
                </g>
              )}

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

              {wallyMood === "salty" ? (
                <path
                  d="M 74 136 Q 82 128 90 136 T 106 136"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              ) : wallyMood === "excited" ? (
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
            <span className="ws-wally-tag">
              {isDragging ? "Drop on a source!" : "Wally (Drag me!)"}
            </span>
          </button>
        </div>
      </div>

      {/* Dialogue & Interactive Test Button */}
      <div className="ws-dialogue-panel">
        <div className="ws-speaker-badge">
          <span className="ws-speaker-avatar">{station.speakerEmoji}</span>
          <strong>{station.speaker}</strong>
        </div>

        <p
          className="ws-dialogue-text"
          key={`${activeId}-${explored[activeId]}`}
        >
          {getCurrentDialogue()}
        </p>

        <div className="ws-dialogue-actions">
          {SOURCE_ORDER.includes(activeId) && !explored[activeId] ? (
            <button
              type="button"
              className="ws-action-btn primary"
              onClick={() => {
                setAutoPlay(false);
                triggerSourceAction(activeId);
              }}
            >
              <FlaskConical size={16} />
              <span>{station.actionLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              className="ws-action-btn next"
              onClick={handleNextStep}
            >
              <span>
                {activeId === "celebrate"
                  ? "Explore Again"
                  : activeId === "intro"
                    ? "Start Map Tour"
                    : allExplored
                      ? "See Big Picture!"
                      : "Next Water Source"}
              </span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Source Fact + Water Tester Result */}
      {SOURCE_ORDER.includes(activeId) && explored[activeId] && (
        <div
          className={`ws-discovery-banner ${
            station.waterType === "salty" ? "salty" : ""
          }`}
          key={`fact-${activeId}`}
        >
          <Sparkles size={18} className="ws-discovery-icon" />
          <div className="ws-discovery-body">
            <div className="ws-discovery-top">
              <strong>{station.factTitle}</strong>
              <span
                className={`ws-test-chip ${
                  station.waterType === "salty" ? "salty" : "fresh"
                }`}
              >
                Test Result: {station.testResult}
              </span>
            </div>
            <p>{station.factText}</p>
            {activeId === "ocean" && (
              <button
                type="button"
                className="ws-dyk-inline-btn"
                onClick={openSaltPopup}
              >
                <HelpCircle size={15} />
                <span>Do you know? How do we get salt from seawater? 🧂</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Earth's Water Breakdown Bar (Always visible visual intuition!) */}
      <div className="ws-earth-bar">
        <div className="ws-earth-bar-header">
          <strong>🌍 How much of Earth's water is actually drinkable?</strong>
          <span>{exploredCount} / 5 sources tested</span>
        </div>
        <div className="ws-earth-meter" aria-label="Earth water distribution">
          <div className="ws-seg-ocean" style={{ width: "97%" }}>
            <span>97% Salty Ocean Water</span>
          </div>
          <div
            className="ws-seg-ice"
            style={{ width: "2%" }}
            title="2% Frozen in Glaciers"
          />
          <div
            className="ws-seg-fresh"
            style={{ width: "1%" }}
            title="About 1% Liquid Freshwater (Rivers, Lakes, Groundwater)"
          />
        </div>
        <div className="ws-earth-legend">
          <span>
            <i className="dot ocean" /> 97% Salty Oceans (cannot drink directly)
          </span>
          <span>
            <i className="dot ice" /> ~2% Frozen Glaciers
          </span>
          <span>
            <i className="dot fresh" /> ~1% Liquid Freshwater (Rivers, Lakes &
            Groundwater)
          </span>
        </div>
      </div>

      {/* "Do you know?" Gujarat Salt Pans Interactive Pop-Up */}
      {showSaltPopup && (
        <div
          className="ws-dyk-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ws-dyk-title"
          onClick={() => setShowSaltPopup(false)}
        >
          <div className="ws-dyk-card" onClick={(e) => e.stopPropagation()}>
            <div className="ws-dyk-badge" id="ws-dyk-title">
              <span className="ws-dyk-q">?</span>
              <span>Do you know?</span>
            </div>

            <button
              type="button"
              className="ws-dyk-close"
              onClick={() => setShowSaltPopup(false)}
              aria-label="Close pop-up"
            >
              <X size={18} />
            </button>

            <div className="ws-dyk-grid">
              <div className="ws-dyk-text-col">
                <h3>Salt Pans of Gujarat 🧂</h3>
                <p className="ws-dyk-fact">
                  The salt pans of Gujarat are vast flatlands where seawater is
                  dried to collect salt. It is one of the largest salt
                  producing areas in India.
                </p>

                <div className="ws-dyk-wally-tip">
                  <span>💧</span>
                  <p>
                    {sunDryLevel >= 95
                      ? "Ta-da! The Sun evaporated the seawater into vapour, leaving pure white salt mounds behind!"
                      : "Slide or press 'Dry Seawater in Sun' to watch how salty ocean water turns into white salt!"}
                  </p>
                </div>

                <div className="ws-dyk-controls">
                  <div className="ws-dyk-slider-row">
                    <label htmlFor="ws-sun-slider">
                      ☀️ Sun Drying: <strong>{sunDryLevel}%</strong>
                    </label>
                    <input
                      id="ws-sun-slider"
                      type="range"
                      min="0"
                      max="100"
                      value={sunDryLevel}
                      onChange={(e) => {
                        clearInterval(dryTimerRef.current);
                        setIsDryingAnim(false);
                        setSunDryLevel(Number(e.target.value));
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    className="ws-dyk-dry-btn"
                    onClick={handleAnimateSaltDrying}
                  >
                    <Sun size={16} />
                    <span>
                      {isDryingAnim
                        ? "Drying Seawater..."
                        : sunDryLevel >= 100
                          ? "Refill & Dry Again"
                          : "Dry Seawater in Sun!"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Interactive Cartoon Illustration of Gujarat Salt Pans */}
              <div className="ws-dyk-art-col">
                <svg
                  viewBox="0 0 380 250"
                  className="ws-saltpan-svg"
                  aria-label="Illustration of salt pans in Gujarat drying seawater into salt"
                >
                  <defs>
                    <linearGradient id="wsPanSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#bae6fd" />
                      <stop offset="100%" stopColor="#f0f9ff" />
                    </linearGradient>
                    <linearGradient id="wsPanWater" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#93c5fd" />
                    </linearGradient>
                  </defs>

                  {/* Sky */}
                  <rect width="380" height="250" rx="14" fill="url(#wsPanSky)" />

                  {/* Shining Sun */}
                  <g transform="translate(328, 36)">
                    <circle
                      r={18 + (sunDryLevel / 100) * 14}
                      fill="#fde047"
                      opacity={0.25 + (sunDryLevel / 100) * 0.4}
                    />
                    <circle
                      r="16"
                      fill="#fde047"
                      stroke="#f59e0b"
                      strokeWidth="2"
                    />
                  </g>

                  {/* Distant Green Treeline */}
                  <path
                    d="M 0 68 Q 45 52 90 66 Q 150 54 220 68 Q 290 50 380 66 L 380 82 L 0 82 Z"
                    fill="#4ade80"
                  />
                  <rect y="78" width="380" height="172" fill="#d6b48a" />

                  {/* Salt Pan Grid Water */}
                  <g opacity={Math.max(0.14, 0.92 - (sunDryLevel / 100) * 0.78)}>
                    <polygon points="8,88 180,88 155,126 0,126" fill="url(#wsPanWater)" />
                    <polygon points="190,88 372,88 380,126 165,126" fill="url(#wsPanWater)" />
                    <polygon points="0,134 152,134 125,182 0,182" fill="url(#wsPanWater)" />
                    <polygon points="162,134 380,134 380,182 135,182" fill="url(#wsPanWater)" />
                    <polygon points="0,190 380,190 380,250 0,250" fill="url(#wsPanWater)" />
                  </g>

                  {/* Mud Bund Dividers */}
                  <g stroke="#78350f" strokeWidth="4.5" strokeLinecap="round">
                    <line x1="0" y1="86" x2="380" y2="86" />
                    <line x1="0" y1="130" x2="380" y2="130" />
                    <line x1="0" y1="186" x2="380" y2="186" />
                    <line x1="185" y1="86" x2="122" y2="186" />
                    <line x1="78" y1="86" x2="22" y2="186" />
                    <line x1="290" y1="86" x2="345" y2="186" />
                  </g>

                  {/* Salt Crust Sparkle on Dried Pans */}
                  {sunDryLevel > 35 && (
                    <g opacity={(sunDryLevel - 35) / 65}>
                      <ellipse cx="75" cy="215" rx="68" ry="18" fill="#ffffff" opacity="0.65" />
                      <ellipse cx="275" cy="222" rx="78" ry="20" fill="#ffffff" opacity="0.65" />
                      <ellipse cx="245" cy="158" rx="52" ry="12" fill="#ffffff" opacity="0.55" />
                    </g>
                  )}

                  {/* Growing White Salt Mounds */}
                  {[
                    { x: 112, y: 184, s: 1.0 },
                    { x: 195, y: 128, s: 0.72 },
                    { x: 292, y: 126, s: 0.68 },
                    { x: 325, y: 182, s: 0.85 },
                  ].map((m, idx) => {
                    const scale = (0.15 + (sunDryLevel / 100) * 0.85) * m.s;
                    return (
                      <g
                        key={idx}
                        transform={`translate(${m.x}, ${m.y}) scale(${scale})`}
                      >
                        <path
                          d="M -30 0 Q -14 -24 0 -26 Q 15 -24 30 0 Z"
                          fill="#f8fafc"
                          stroke="#cbd5e1"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M -18 0 Q -6 -16 4 -18 Q 14 -14 22 0 Z"
                          fill="#ffffff"
                        />
                      </g>
                    );
                  })}

                  {/* Cartoon Salt Pan Workers */}
                  {/* Worker 1 with long rake */}
                  <g transform="translate(152, 134)">
                    <ellipse cx="0" cy="44" rx="14" ry="4" fill="rgba(0,0,0,0.14)" />
                    <line x1="-4" y1="24" x2="-7" y2="42" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
                    <line x1="5" y1="24" x2="9" y2="42" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
                    <rect x="-8" y="6" width="16" height="20" rx="5" fill="#c084fc" />
                    <circle cx="0" cy="-2" r="7" fill="#d97706" />
                    <path d="M -7 -5 Q 0 -11 7 -5" fill="#ef4444" />
                    {/* Rake */}
                    <line x1="6" y1="14" x2="36" y2="40" stroke="#78350f" strokeWidth="2.5" />
                    <line x1="30" y1="44" x2="42" y2="36" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                  </g>

                  {/* Worker 2 pushing salt scraper */}
                  <g transform="translate(232, 152)">
                    <ellipse cx="0" cy="48" rx="14" ry="4" fill="rgba(0,0,0,0.14)" />
                    <line x1="-4" y1="26" x2="-5" y2="46" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round" />
                    <line x1="5" y1="26" x2="7" y2="46" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round" />
                    <rect x="-8" y="6" width="16" height="22" rx="5" fill="#38bdf8" />
                    <circle cx="0" cy="-2" r="7.5" fill="#d97706" />
                    <path d="M -8 -4 Q 0 -13 8 -4 Z" fill="#10b981" />
                    {/* Scraper */}
                    <line x1="5" y1="14" x2="22" y2="48" stroke="#78350f" strokeWidth="2.8" />
                    <rect x="12" y="45" width="22" height="5" rx="2" fill="#475569" />
                  </g>

                  {/* Rising Evaporation Vapour Wisps */}
                  {sunDryLevel > 15 && sunDryLevel < 100 && (
                    <g className="ws-dyk-vapour">
                      <path d="M 85 170 Q 78 152 88 136" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 190 195 Q 198 175 188 158" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 295 165 Q 288 148 298 132" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                    </g>
                  )}

                  {/* Harvested Badge at 100% */}
                  {sunDryLevel >= 95 && (
                    <g transform="translate(18, 16)">
                      <rect width="128" height="26" rx="13" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
                      <text x="64" y="17" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#065f46">
                        🧂 Salt Harvested!
                      </text>
                    </g>
                  )}
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
