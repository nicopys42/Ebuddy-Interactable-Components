
import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Sun,
  Globe2,
  CalendarDays,
  Move,
  Lightbulb,
  Compass,
  Info,
  Eye,
  EyeOff,
} from "lucide-react";

const CENTER = { x: 400, y: 260 };
const RX = 285;
const RY = 175;

const STAGES = [
  {
    title: "Observe the Earth and Sun",
    subtitle: "Explore Earth's orbital path",
    description:
      "Earth revolves around the Sun along an orbital path called its orbit. Observe the Sun and the oval-shaped path shown in this side-view model.",
    discovery:
      "The path along which Earth revolves around the Sun is called its orbit.",
  },
  {
    title: "Explore Earth's Revolution",
    subtitle: "Move Earth around the Sun",
    description:
      "Start the simulation or drag Earth along its orbital path. Watch how Earth travels around the Sun.",
    discovery:
      "Earth completes one revolution around the Sun in about 365 days and 6 hours.",
  },
  {
    title: "One Complete Revolution",
    subtitle: "Understand how a year is formed",
    description:
      "Follow Earth through all four important positions. When it returns to its starting position, one complete revolution has taken place.",
    discovery:
      "One complete revolution of Earth represents approximately one year.",
  },
  {
    title: "Earth's Tilted Axis",
    subtitle: "Observe Earth's constant tilt",
    description:
      "Earth's axis is tilted with respect to its orbit. Notice that the axis continues pointing in approximately the same direction as Earth revolves.",
    discovery:
      "Earth's axis is tilted approximately 23.5° and maintains nearly the same direction in space.",
  },
  {
    title: "Seasons on the Earth",
    subtitle: "Discover why seasons change",
    description:
      "Select March, June, September or December. Observe which hemisphere is tilted towards the Sun and compare the sunlight received by both hemispheres.",
    discovery:
      "The tilt of Earth's axis and its revolution around the Sun together give rise to seasons.",
  },
];

const SEASONS = [
  {
    name: "March",
    date: "Around 20 March",
    angle: 0,
    north: "Spring",
    south: "Autumn",
    relation: "Equinox",
    direction: "Neither hemisphere is tilted strongly towards the Sun.",
    sunlight:
      "Both hemispheres receive nearly equal sunlight. Day and night are approximately equal in length.",
    intensity:
      "Sunlight is distributed more evenly between the two hemispheres.",
    daylight: "Day and night are approximately 12 hours each.",
  },
  {
    name: "June",
    date: "Around 21 June",
    angle: 90,
    north: "Summer",
    south: "Winter",
    relation: "Summer solstice in the Northern Hemisphere",
    direction:
      "The Northern Hemisphere is tilted towards the Sun, while the Southern Hemisphere is tilted away.",
    sunlight:
      "The Northern Hemisphere receives more direct sunlight. The same amount of sunlight is spread over a smaller area.",
    intensity:
      "Sunrays are more concentrated in the Northern Hemisphere, heating it more.",
    daylight:
      "The Northern Hemisphere receives sunlight for more than 12 hours. The North Pole receives sunlight throughout the day.",
  },
  {
    name: "September",
    date: "Around 22 September",
    angle: 180,
    north: "Autumn",
    south: "Spring",
    relation: "Equinox",
    direction: "Neither hemisphere is tilted strongly towards the Sun.",
    sunlight:
      "Both hemispheres receive nearly equal sunlight. Day and night are approximately equal in length.",
    intensity:
      "Sunlight is distributed more evenly between the two hemispheres.",
    daylight: "Day and night are approximately 12 hours each.",
  },
  {
    name: "December",
    date: "Around 21 December",
    angle: 270,
    north: "Winter",
    south: "Summer",
    relation: "Winter solstice in the Northern Hemisphere",
    direction:
      "The Northern Hemisphere is tilted away from the Sun, while the Southern Hemisphere is tilted towards it.",
    sunlight:
      "The Northern Hemisphere receives less direct sunlight. The same amount of sunlight is spread over a larger area.",
    intensity:
      "Sunrays are less concentrated in the Northern Hemisphere, heating it less.",
    daylight:
      "The Northern Hemisphere receives sunlight for less than 12 hours. The North Pole remains in darkness.",
  },
];

function normalizeAngle(angle) {
  return ((angle % 360) + 360) % 360;
}

// Position sequence: March -> June -> September -> December.
function getPosition(angle) {
  const rad = (angle * Math.PI) / 180;

  return {
    x: CENTER.x - RX * Math.sin(rad),
    y: CENTER.y - RY * Math.cos(rad),
  };
}

function getSeasonIndex(angle) {
  const normalized = normalizeAngle(angle);

  return SEASONS.findIndex(
    (season) => Math.abs(
      ((normalized - season.angle + 540) % 360) - 180
    ) < 12
  );
}

function Earth({ x, y, showAxis = true, size = 22, highlight = false }) {
  // The North Pole always points in the same direction.
  const axisAngle = (-66.5 * Math.PI) / 180;
  const axisLength = size * 1.65;
  const axisX = Math.cos(axisAngle) * axisLength;
  const axisY = Math.sin(axisAngle) * axisLength;

  const clipId = `earth-${Math.round(x)}-${Math.round(y)}`;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <circle cx={x} cy={y} r={size} />
        </clipPath>
        <linearGradient id="earthBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>

      <circle
        cx={x}
        cy={y}
        r={size}
        fill="#020617"
        opacity="0.4"
        transform="translate(3 4)"
      />

      <circle
        cx={x}
        cy={y}
        r={size}
        fill="url(#earthBlue)"
        stroke={highlight ? "#fbbf24" : "#93c5fd"}
        strokeWidth={highlight ? 3 : 1.5}
      />

      <g clipPath={`url(#${clipId})`} fill="#4ade80">
        <path d={`M ${x - size * 0.65} ${y - size * 0.5} l ${size * 0.45} -${size * 0.3} l ${size * 0.45} ${size * 0.2} l -${size * 0.15} ${size * 0.5} l -${size * 0.45} ${size * 0.2} Z`} />
        <path d={`M ${x + size * 0.15} ${y - size * 0.7} l ${size * 0.65} ${size * 0.25} l ${size * 0.2} ${size * 0.4} l -${size * 0.4} ${size * 0.3} l -${size * 0.4} -${size * 0.3} Z`} />
        <path d={`M ${x - size * 0.15} ${y + size * 0.15} l ${size * 0.35} ${size * 0.15} l ${size * 0.1} ${size * 0.55} l -${size * 0.3} ${size * 0.35} Z`} />
      </g>

      {/* Night-side shading */}
      <path
        d={`M ${x} ${y - size} A ${size} ${size} 0 0 0 ${x} ${y + size} A ${size} ${size} 0 0 1 ${x} ${y - size}`}
        fill="#020617"
        opacity="0.25"
      />

      {showAxis && (
        <g>
          <line
            x1={x - axisX}
            y1={y - axisY}
            x2={x + axisX}
            y2={y + axisY}
            stroke="#fbbf24"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle
            cx={x + axisX}
            cy={y + axisY}
            r="3"
            fill="#fbbf24"
          />
        </g>
      )}
    </g>
  );
}

function SeasonDiagram({ season }) {
  const isJune = season.name === "June";
  const isDecember = season.name === "December";

  return (
    <svg viewBox="0 0 320 190" className="w-full">
      <defs>
        <marker id="rayArrow" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
          <path d="M0 0 L6 3 L0 6" fill="#fbbf24" />
        </marker>
      </defs>

      <text x="12" y="18" fill="#94a3b8" fontSize="10">
        Sunlight reaching Earth
      </text>

      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={i}
          x1="10"
          y1={45 + i * 23}
          x2="120"
          y2={45 + i * 23}
          stroke="#fbbf24"
          strokeWidth="2"
          markerEnd="url(#rayArrow)"
        />
      ))}

      <circle
        cx="165"
        cy="90"
        r="48"
        fill="#2563eb"
        stroke="#93c5fd"
        strokeWidth="1.5"
      />

      <path
        d="M165 42 A48 48 0 0 0 165 138 A48 48 0 0 1 165 42"
        fill="#020617"
        opacity="0.28"
      />

      <path
        d="M135 75 Q145 60 155 76 L150 94 L135 105 L125 88 Z"
        fill="#4ade80"
      />
      <path
        d="M174 60 L196 70 L205 91 L187 100 L176 86 Z"
        fill="#4ade80"
      />

      {/* Tilted axis */}
      <line
        x1="145"
        y1="130"
        x2="185"
        y2="50"
        stroke="#fbbf24"
        strokeWidth="2.5"
      />

      <text x="190" y="48" fill="#fbbf24" fontSize="10">
        North Pole
      </text>

      <text x="220" y="85" fill="#e2e8f0" fontSize="11">
        {isJune ? "More direct" : isDecember ? "Less direct" : "Nearly equal"}
      </text>
      <text x="220" y="100" fill="#e2e8f0" fontSize="11">
        sunlight
      </text>

      <text x="10" y="170" fill="#94a3b8" fontSize="10">
        {isJune
          ? "Northern Hemisphere: Summer"
          : isDecember
            ? "Northern Hemisphere: Winter"
            : "Equinox: Both hemispheres receive nearly equal sunlight"}
      </text>
    </svg>
  );
}

export default function RevolutionOfEarth() {
  const [stage, setStage] = useState(0);
  const [angle, setAngle] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showAxis, setShowAxis] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  const [dragging, setDragging] = useState(false);

  const svgRef = useRef(null);
  const dragRef = useRef(false);

  const position = getPosition(angle);
  const seasonIndex = getSeasonIndex(angle);
  const selectedSeason =
    seasonIndex >= 0 ? SEASONS[seasonIndex] : null;

  const progress = normalizeAngle(angle);
  const elapsedDays = Math.round((progress / 360) * 365.25);

  useEffect(() => {
    if (!playing) return;

    const timer = setInterval(() => {
      setAngle((previous) => normalizeAngle(previous + 0.5));
    }, 35);

    return () => clearInterval(timer);
  }, [playing]);

  function updateAngle(event) {
    if (!svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 800;
    const y = ((event.clientY - rect.top) / rect.height) * 520;

    const p = Math.atan2(
      -(x - CENTER.x) / RX,
      -(y - CENTER.y) / RY
    );

    setAngle(normalizeAngle((p * 180) / Math.PI));
  }

  function handlePointerMove(event) {
    if (dragRef.current) updateAngle(event);
  }

  function handlePointerUp() {
    dragRef.current = false;
    setDragging(false);
  }

  function selectSeason(index) {
    setPlaying(false);
    setAngle(SEASONS[index].angle);
  }

  function reset() {
    setPlaying(false);
    setAngle(0);
    setStage(0);
  }

  function goToStage(index) {
    setPlaying(false);
    setStage(index);

    if (index === 4) {
      setShowMarkers(true);
    }
  }

  const seasonLabels = [
    { name: "March", x: 400, y: 60, index: 0 },
    { name: "June", x: 75, y: 260, index: 1 },
    { name: "September", x: 400, y: 465, index: 2 },
    { name: "December", x: 725, y: 260, index: 3 },
  ];

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-5">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold mb-2">
              <Globe2 size={17} />
              CLASS 7 SCIENCE · CHAPTER 12
            </div>
            <h1 className="text-2xl md:text-3xl font-bold">
              Revolution of the Earth
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Explore Earth's orbit and discover the seasons.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
            <CalendarDays className="text-amber-400" size={22} />
            <div>
              <div className="text-xs text-slate-400">One revolution</div>
              <div className="font-semibold">365 days and 6 hours</div>
            </div>
          </div>
        </header>

        {/* Stage navigation */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
          <div className="flex gap-2 overflow-x-auto">
            {STAGES.map((item, index) => (
              <button
                key={item.title}
                onClick={() => goToStage(index)}
                className={`min-w-[145px] shrink-0 rounded-xl p-3 text-left transition ${
                  stage === index
                    ? "bg-amber-400 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <div className="text-xs opacity-70">
                  STAGE {index + 1}
                </div>
                <div className="font-semibold text-sm mt-1">
                  {item.title}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">

          {/* Main simulation */}
          <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 flex flex-wrap justify-between items-center gap-3 border-b border-slate-800">
              <div>
                <h2 className="font-semibold text-lg">
                  {STAGES[stage].subtitle}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Interactive model · Side view of Earth's orbit
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowAxis(!showAxis)}
                  className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 rounded-lg px-3 py-2"
                >
                  {showAxis ? <Eye size={15} /> : <EyeOff size={15} />}
                  Axis
                </button>
                <button
                  onClick={() => setShowMarkers(!showMarkers)}
                  className="text-xs bg-slate-800 hover:bg-slate-700 rounded-lg px-3 py-2"
                >
                  {showMarkers ? "Hide positions" : "Show positions"}
                </button>
                <button
                  onClick={reset}
                  className="bg-slate-800 hover:bg-slate-700 rounded-lg p-2"
                  title="Reset"
                >
                  <RotateCcw size={17} />
                </button>
              </div>
            </div>

            {/* Oval orbit diagram */}
            <div className="bg-[#080f20] relative">
              <svg
                ref={svgRef}
                viewBox="0 0 800 520"
                className="w-full select-none"
                style={{ touchAction: "none" }}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={handlePointerUp}
              >
                <defs>
                  <radialGradient id="sunGlow">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.8" />
                    <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="sunCore">
                    <stop offset="0%" stopColor="#fff7cc" />
                    <stop offset="70%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f97316" />
                  </radialGradient>
                </defs>

                {/* Stars */}
                {Array.from({ length: 45 }, (_, i) => (
                  <circle
                    key={i}
                    cx={(i * 137 + 29) % 800}
                    cy={(i * 79 + 31) % 520}
                    r={i % 3 === 0 ? 1.5 : 1}
                    fill="#94a3b8"
                    opacity="0.35"
                  />
                ))}

                {/* Elliptical orbit */}
                <ellipse
                  cx={CENTER.x}
                  cy={CENTER.y}
                  rx={RX}
                  ry={RY}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeDasharray="7 7"
                />

                {/* Direction arrows */}
                <path
                  d="M 400 85 Q 280 85 180 140"
                  fill="none"
                  stroke="#64748b"
                  strokeWidth="2"
                />
                <path
                  d="M 180 140 l 11 -1 l -5 10"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
                <text x="210" y="105" fill="#94a3b8" fontSize="12">
                  Direction of revolution
                </text>

                {/* Seasonal positions */}
                {showMarkers &&
                  SEASONS.map((season, index) => {
                    const p = getPosition(season.angle);
                    const active = seasonIndex === index;

                    return (
                      <g
                        key={season.name}
                        onClick={() => selectSeason(index)}
                        style={{ cursor: "pointer" }}
                      >
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="31"
                          fill={active ? "#fbbf24" : "#64748b"}
                          opacity={active ? 0.14 : 0.06}
                        />
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="26"
                          fill="none"
                          stroke={active ? "#fbbf24" : "#64748b"}
                          strokeWidth={active ? 2 : 1}
                          strokeDasharray={active ? "0" : "4 4"}
                        />
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="4"
                          fill={active ? "#fbbf24" : "#94a3b8"}
                        />
                        <text
                          x={seasonLabels[index].x}
                          y={seasonLabels[index].y}
                          textAnchor="middle"
                          fill={active ? "#fbbf24" : "#cbd5e1"}
                          fontSize="15"
                          fontWeight={active ? "bold" : "normal"}
                        >
                          {season.name}
                        </text>
                      </g>
                    );
                  })}

                {/* Sun */}
                <circle cx={400} cy={260} r="90" fill="url(#sunGlow)" />
                <circle cx={400} cy={260} r="36" fill="url(#sunCore)" />
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i * 30 * Math.PI) / 180;
                  return (
                    <line
                      key={i}
                      x1={400 + Math.cos(a) * 43}
                      y1={260 + Math.sin(a) * 43}
                      x2={400 + Math.cos(a) * 54}
                      y2={260 + Math.sin(a) * 54}
                      stroke="#fbbf24"
                      strokeWidth="2"
                    />
                  );
                })}
                <text
                  x="400"
                  y="315"
                  fill="#fbbf24"
                  fontWeight="bold"
                  fontSize="14"
                  textAnchor="middle"
                >
                  SUN
                </text>

                {/* Earth: draggable */}
                <g
                  onPointerDown={(event) => {
                    event.preventDefault();
                    event.currentTarget.ownerSVGElement.setPointerCapture(
                      event.pointerId
                    );
                    dragRef.current = true;
                    setDragging(true);
                    setPlaying(false);
                  }}
                  style={{ cursor: dragging ? "grabbing" : "grab" }}
                >
                  <circle
                    cx={position.x}
                    cy={position.y}
                    r="32"
                    fill="transparent"
                  />
                  <Earth
                    x={position.x}
                    y={position.y}
                    showAxis={showAxis}
                    highlight
                  />
                </g>

                <text
                  x={position.x}
                  y={position.y + 48}
                  textAnchor="middle"
                  fill="#bfdbfe"
                  fontSize="14"
                  fontWeight="bold"
                >
                  EARTH
                </text>

                {/* Axis direction reference */}
                {stage >= 3 && showAxis && (
                  <g>
                    <line
                      x1="90"
                      y1="405"
                      x2="120"
                      y2="345"
                      stroke="#fbbf24"
                      strokeWidth="2"
                    />
                    <text x="65" y="425" fill="#fbbf24" fontSize="12">
                      Earth's tilted axis
                    </text>
                    <text x="65" y="442" fill="#94a3b8" fontSize="11">
                      23.5°
                    </text>
                  </g>
                )}
              </svg>

              <div className="absolute top-3 left-3 bg-slate-950/80 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-300">
                <Move size={13} className="inline mr-1" />
                Drag Earth around the oval
              </div>
            </div>

            {/* Controls */}
            <div className="p-4 space-y-4">
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setPlaying(!playing)}
                  className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold rounded-xl px-5 py-3"
                >
                  {playing ? <Pause size={18} /> : <Play size={18} />}
                  {playing ? "Pause" : "Start Revolution"}
                </button>

                <button
                  onClick={() => {
                    setPlaying(false);
                    setAngle((previous) => normalizeAngle(previous + 45));
                  }}
                  className="bg-slate-800 hover:bg-slate-700 rounded-xl px-4 py-3 text-sm"
                >
                  Move Earth
                </button>
                <button
                  onClick={reset}
                  className="bg-slate-800 hover:bg-slate-700 rounded-xl p-3"
                >
                  <RotateCcw size={18} />
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Position in orbit</span>
                  <span>{Math.round(progress)}° / 360°</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="359.9"
                  step="0.1"
                  value={progress}
                  onChange={(event) => {
                    setAngle(Number(event.target.value));
                    setPlaying(false);
                  }}
                  className="w-full accent-amber-400"
                  aria-label="Earth's position in orbit"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>March</span>
                  <span>June</span>
                  <span>September</span>
                  <span>December</span>
                  <span>March</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-slate-800 rounded-xl p-3">
                  <div className="text-xs text-slate-400">Elapsed time</div>
                  <div className="text-xl font-bold text-amber-400 mt-1">
                    {elapsedDays}
                    <span className="text-xs text-slate-400 ml-1">days</span>
                  </div>
                </div>
                <div className="bg-slate-800 rounded-xl p-3">
                  <div className="text-xs text-slate-400">Orbit completed</div>
                  <div className="text-xl font-bold mt-1">
                    {Math.round((progress / 360) * 100)}%
                  </div>
                </div>
                <div className="bg-slate-800 rounded-xl p-3 col-span-2 md:col-span-1">
                  <div className="text-xs text-slate-400">Current position</div>
                  <div className="font-semibold mt-2">
                    {selectedSeason?.name || "Between positions"}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Learning panel */}
          <aside className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-amber-400 mb-3">
                <Info size={18} />
                <span className="text-xs font-bold">LEARN AND EXPLORE</span>
              </div>
              <h3 className="text-xl font-bold mb-3">
                {STAGES[stage].title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {STAGES[stage].description}
              </p>
            </div>

            <div className="bg-amber-400/10 border border-amber-400/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-amber-400 mb-3">
                <Lightbulb size={18} />
                <span className="font-bold text-sm">DISCOVER</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {STAGES[stage].discovery}
              </p>
            </div>

            {/* Seasons explorer */}
            {stage === 4 && (
              <>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                  <h3 className="font-semibold mb-3">
                    Explore the four positions
                  </h3>

                  <div className="grid grid-cols-2 gap-2">
                    {SEASONS.map((season, index) => (
                      <button
                        key={season.name}
                        onClick={() => selectSeason(index)}
                        className={`rounded-xl p-3 text-left border transition ${
                          seasonIndex === index
                            ? "bg-amber-400/10 border-amber-400"
                            : "bg-slate-800 border-slate-700 hover:border-slate-500"
                        }`}
                      >
                        <div className="font-semibold text-sm">
                          {season.name}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {season.date}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedSeason && (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                    <div>
                      <div className="text-amber-400 text-xs font-semibold">
                        {selectedSeason.relation}
                      </div>
                      <h3 className="text-xl font-bold mt-1">
                        {selectedSeason.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        {selectedSeason.date}
                      </p>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed">
                      {selectedSeason.direction}
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-slate-800 rounded-xl p-3">
                        <div className="text-xs text-slate-400">
                          Northern Hemisphere
                        </div>
                        <div className="font-semibold mt-1">
                          {selectedSeason.north}
                        </div>
                      </div>
                      <div className="bg-slate-800 rounded-xl p-3">
                        <div className="text-xs text-slate-400">
                          Southern Hemisphere
                        </div>
                        <div className="font-semibold mt-1">
                          {selectedSeason.south}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-700 pt-3">
                      <div className="text-xs text-amber-400 font-semibold mb-1">
                        SUNLIGHT INTENSITY
                      </div>
                      <p className="text-sm text-slate-300">
                        {selectedSeason.intensity}
                      </p>
                    </div>

                    <div className="border-t border-slate-700 pt-3">
                      <div className="text-xs text-amber-400 font-semibold mb-1">
                        LENGTH OF DAY
                      </div>
                      <p className="text-sm text-slate-300">
                        {selectedSeason.daylight}
                      </p>
                    </div>

                    <div className="border-t border-slate-700 pt-3">
                      <div className="text-xs text-amber-400 font-semibold mb-1">
                        SUNLIGHT EXPLAINED
                      </div>
                      <p className="text-sm text-slate-300">
                        {selectedSeason.sunlight}
                      </p>
                    </div>

                    <SeasonDiagram season={selectedSeason} />
                  </div>
                )}
              </>
            )}

            {stage === 3 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold mb-3">Earth's axial tilt</h3>
                <div className="flex items-center justify-between bg-slate-800 rounded-xl p-4">
                  <div>
                    <div className="text-3xl font-bold text-amber-400">
                      23.5°
                    </div>
                    <div className="text-xs text-slate-400">
                      Approximate tilt
                    </div>
                  </div>
                  <Compass size={38} className="text-amber-400" />
                </div>
                <p className="text-sm text-slate-300 leading-relaxed mt-3">
                  Earth's axis is an imaginary line passing through
                  the North and South Poles. It is tilted with respect
                  to the perpendicular to its orbital plane.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed mt-3">
                  Move Earth around the orbit and observe how the
                  yellow axis maintains approximately the same direction.
                </p>
              </div>
            )}
          </aside>
        </div>

        {/* Stage footer */}
        <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <button
            onClick={() => goToStage(Math.max(0, stage - 1))}
            disabled={stage === 0}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 rounded-xl px-4 py-2 text-sm"
          >
            <ChevronLeft size={17} />
            Previous
          </button>

          <span className="text-xs text-slate-400">
            Stage {stage + 1} of 5
          </span>

          <button
            onClick={() => goToStage(Math.min(4, stage + 1))}
            disabled={stage === 4}
            className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold disabled:opacity-30 rounded-xl px-4 py-2 text-sm"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>

        {/* Scientific note */}
        <div className="flex gap-3 items-start bg-slate-900 border border-slate-800 rounded-xl p-4">
          <Info size={18} className="text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200">NCERT concept:</strong>{" "}
            The orbit is nearly circular when viewed from above. It appears
            elongated in the side-view diagram. The sizes and distances in
            this simulation are not to scale. Seasons are caused by Earth's
            axial tilt and revolution, not simply by its distance from the Sun.
          </p>
        </div>
      </div>
    </div>
  );
}
