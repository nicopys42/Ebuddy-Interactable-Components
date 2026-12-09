
import React, { useState, useRef, useMemo } from "react";
import {
  Sun,
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Compass,
  CalendarDays,
  Globe2,
  Move,
  Lightbulb,
  Eye,
  EyeOff,
  Info,
} from "lucide-react";

const STAGES = [
  {
    title: "Observe the Earth and Sun",
    subtitle: "Discover Earth's orbital path",
    description:
      "Earth is one of the planets that revolves around the Sun. Observe the Sun at the centre and the path along which Earth travels.",
    discovery: "Earth moves around the Sun along a fixed orbital path.",
  },
  {
    title: "Explore Earth's Revolution",
    subtitle: "Move Earth around the Sun",
    description:
      "Start the simulation or drag Earth along its orbital path. Observe the direction in which Earth revolves around the Sun.",
    discovery:
      "Earth revolves around the Sun in a fixed direction.",
  },
  {
    title: "One Complete Revolution",
    subtitle: "Understand how a year is formed",
    description:
      "Follow Earth as it travels around the Sun. When it returns to its starting position, one complete revolution has taken place.",
    discovery:
      "One complete revolution takes approximately 365¼ days. This is about one year.",
  },
  {
    title: "Earth's Tilted Axis",
    subtitle: "Observe Earth's orientation",
    description:
      "Earth rotates around an imaginary axis that is tilted. As Earth revolves around the Sun, its axis remains pointed in approximately the same direction in space.",
    discovery:
      "Earth's axis is tilted approximately 23.5° and maintains nearly the same orientation throughout its revolution.",
  },
  {
    title: "How Seasons Occur",
    subtitle: "Explore sunlight in both hemispheres",
    description:
      "Select the important positions in Earth's orbit. Observe how the Northern and Southern Hemispheres receive different amounts of direct sunlight.",
    discovery:
      "Seasons occur because of Earth's axial tilt combined with its revolution around the Sun.",
  },
];

const SEASONS = [
  {
    name: "March Equinox",
    date: "Around 20 March",
    angle: 23.5,
    north: "Spring",
    south: "Autumn",
    relation: "Neither hemisphere is tilted strongly towards the Sun.",
    sunlight: "Both hemispheres receive nearly equal sunlight.",
  },
  {
    name: "June Solstice",
    date: "Around 21 June",
    angle: 113.5,
    north: "Summer",
    south: "Winter",
    relation: "The Northern Hemisphere is tilted towards the Sun.",
    sunlight:
      "The Northern Hemisphere receives more direct sunlight and has longer days.",
  },
  {
    name: "September Equinox",
    date: "Around 22 September",
    angle: 203.5,
    north: "Autumn",
    south: "Spring",
    relation: "Neither hemisphere is tilted strongly towards the Sun.",
    sunlight: "Both hemispheres receive nearly equal sunlight.",
  },
  {
    name: "December Solstice",
    date: "Around 21 December",
    angle: 293.5,
    north: "Winter",
    south: "Summer",
    relation: "The Northern Hemisphere is tilted away from the Sun.",
    sunlight:
      "The Southern Hemisphere receives more direct sunlight and has longer days.",
  },
];

const ORBIT_RADIUS = 195;
const CENTER = { x: 400, y: 270 };
const AXIS_ANGLE = -66.5;

function getPosition(angle) {
  const rad = (angle * Math.PI) / 180;

  return {
    x: CENTER.x + ORBIT_RADIUS * Math.cos(rad),
    y: CENTER.y + ORBIT_RADIUS * Math.sin(rad),
  };
}

function getSeasonIndex(angle) {
  let closest = 0;
  let difference = Infinity;

  SEASONS.forEach((season, index) => {
    const diff = Math.abs(
      ((angle - season.angle + 540) % 360) - 180
    );

    if (diff < difference) {
      difference = diff;
      closest = index;
    }
  });

  return difference < 13 ? closest : -1;
}

function Earth({ x, y, showAxis = true, highlight = false }) {
  const axisLength = 37;
  const axisRad = (AXIS_ANGLE * Math.PI) / 180;

  const axisX = Math.cos(axisRad) * axisLength;
  const axisY = Math.sin(axisRad) * axisLength;

  return (
    <g>
      {/* Earth's shadow */}
      <circle
        cx={x}
        cy={y}
        r="22"
        fill="#0f172a"
        opacity="0.16"
        transform="translate(3 4)"
      />

      {/* Earth */}
      <defs>
        <clipPath id="earthClip">
          <circle cx={x} cy={y} r="22" />
        </clipPath>
        <linearGradient id="earthGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>

      <circle
        cx={x}
        cy={y}
        r="22"
        fill="url(#earthGradient)"
        stroke={highlight ? "#fbbf24" : "#93c5fd"}
        strokeWidth={highlight ? 3 : 1.5}
      />

      {/* Simplified continents */}
      <g clipPath="url(#earthClip)" fill="#4ade80">
        <path d={`M ${x - 15} ${y - 12} l 9 -5 8 5 -2 8 -7 4 -5 -5 Z`} />
        <path d={`M ${x + 5} ${y - 15} l 11 4 4 8 -6 4 -5 -5 -7 -2 Z`} />
        <path d={`M ${x - 2} ${y + 3} l 8 3 2 9 -6 7 -5 -9 Z`} />
        <path d={`M ${x + 13} ${y + 7} l 8 2 3 8 -8 2 Z`} />
      </g>

      {/* Day and night indication */}
      <path
        d={`M ${x} ${y - 22} A 22 22 0 0 0 ${x} ${y + 22} A 22 22 0 0 1 ${x} ${y - 22}`}
        fill="#0f172a"
        opacity="0.22"
      />

      {/* Axis */}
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

function SeasonMarker({ season, active, onClick }) {
  const pos = getPosition(season.angle);

  return (
    <g
      onClick={onClick}
      style={{ cursor: "pointer" }}
      role="button"
      aria-label={season.name}
    >
      <circle
        cx={pos.x}
        cy={pos.y}
        r="31"
        fill={active ? "#fbbf24" : "#64748b"}
        opacity={active ? 0.16 : 0.08}
      />
      <circle
        cx={pos.x}
        cy={pos.y}
        r="26"
        fill="none"
        stroke={active ? "#f59e0b" : "#94a3b8"}
        strokeWidth={active ? 2 : 1}
        strokeDasharray={active ? "0" : "4 4"}
      />
      <circle
        cx={pos.x}
        cy={pos.y}
        r="5"
        fill={active ? "#f59e0b" : "#94a3b8"}
      />
    </g>
  );
}

export default function RevolutionOfEarth() {
  const [stage, setStage] = useState(0);
  const [angle, setAngle] = useState(113.5);
  const [playing, setPlaying] = useState(false);
  const [showAxis, setShowAxis] = useState(true);
  const [showSeasonMarkers, setShowSeasonMarkers] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [dragging, setDragging] = useState(false);

  const svgRef = useRef(null);
  const dragRef = useRef(false);

  const position = useMemo(() => getPosition(angle), [angle]);
  const seasonIndex = getSeasonIndex(angle);
  const selected = SEASONS[selectedSeason];

  const progress = ((angle % 360) + 360) % 360;
  const completedDays = Math.round((progress / 360) * 365.25);
  const completedYears = Math.floor(angle / 360);

  const currentSeason =
    seasonIndex >= 0 ? SEASONS[seasonIndex] : null;

  React.useEffect(() => {
    if (!playing) return;

    const interval = setInterval(() => {
      setAngle((previous) => {
        const next = previous + 0.45;

        if (next >= 360) {
          return next - 360;
        }

        return next;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [playing]);

  function updateAngleFromPointer(event) {
    if (!svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();

    const x = ((event.clientX - rect.left) / rect.width) * 800;
    const y = ((event.clientY - rect.top) / rect.height) * 540;

    const dx = x - CENTER.x;
    const dy = y - CENTER.y;

    const nextAngle =
      (Math.atan2(dy, dx) * 180) / Math.PI;

    setAngle((nextAngle + 360) % 360);
  }

  function handlePointerMove(event) {
    if (!dragRef.current) return;
    updateAngleFromPointer(event);
  }

  function handlePointerUp() {
    dragRef.current = false;
    setDragging(false);
  }

  function resetSimulation() {
    setPlaying(false);
    setAngle(113.5);
    setSelectedSeason(1);
  }

  function selectSeason(index) {
    setSelectedSeason(index);
    setAngle(SEASONS[index].angle);
    setPlaying(false);
  }

  function nextStage() {
    setPlaying(false);
    setStage((previous) => Math.min(previous + 1, 4));

    if (stage === 3) {
      setShowSeasonMarkers(true);
      selectSeason(0);
    }
  }

  function previousStage() {
    setPlaying(false);
    setStage((previous) => Math.max(previous - 1, 0));
  }

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-5">

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold mb-2">
              <Globe2 size={17} />
              CLASS 7 SCIENCE · CHAPTER 12
            </div>

            <h1 className="text-2xl md:text-3xl font-bold">
              Revolution of the Earth
            </h1>

            <p className="text-slate-400 mt-1 text-sm">
              Explore Earth's journey around the Sun.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
            <CalendarDays size={18} className="text-amber-400" />
            <div>
              <div className="text-slate-400 text-xs">One revolution</div>
              <div className="font-semibold">365¼ days</div>
            </div>
          </div>
        </header>

        {/* Stage navigation */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {STAGES.map((item, index) => (
              <button
                key={item.title}
                onClick={() => {
                  setStage(index);
                  setPlaying(false);

                  if (index === 4) {
                    setShowSeasonMarkers(true);
                  }
                }}
                className={`shrink-0 rounded-xl px-4 py-3 text-left transition-all min-w-[145px] ${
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

        {/* Main simulation */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">

          <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="font-semibold text-lg">
                  {STAGES[stage].subtitle}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Interactive orbital simulation
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowAxis(!showAxis)}
                  className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700"
                >
                  {showAxis ? <Eye size={15} /> : <EyeOff size={15} />}
                  Axis
                </button>

                <button
                  onClick={resetSimulation}
                  className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700"
                >
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>
            </div>

            {/* Orbital diagram */}
            <div className="relative bg-[#080f20]">
              <svg
                ref={svgRef}
                viewBox="0 0 800 540"
                className="w-full select-none"
                style={{ touchAction: "none" }}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
              >
                <defs>
                  <radialGradient id="sunGlow">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
                    <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>

                  <radialGradient id="sunCore">
                    <stop offset="0%" stopColor="#fff7cc" />
                    <stop offset="65%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f97316" />
                  </radialGradient>

                  <marker
                    id="orbitArrow"
                    markerWidth="8"
                    markerHeight="8"
                    refX="5"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0,0 L6,3 L0,6" fill="#64748b" />
                  </marker>
                </defs>

                {/* Background stars */}
                {Array.from({ length: 45 }, (_, i) => (
                  <circle
                    key={i}
                    cx={(i * 137 + 29) % 800}
                    cy={(i * 79 + 31) % 540}
                    r={(i % 3) + 0.5}
                    fill="#94a3b8"
                    opacity="0.35"
                  />
                ))}

                {/* Orbit */}
                <circle
                  cx={CENTER.x}
                  cy={CENTER.y}
                  r={ORBIT_RADIUS}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth="2"
                  strokeDasharray="7 7"
                />

                {/* Orbit direction indicator */}
                <path
                  d="M 510 104 A 195 195 0 0 1 580 195"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  markerEnd="url(#orbitArrow)"
                />

                <text
                  x="567"
                  y="115"
                  fill="#94a3b8"
                  fontSize="13"
                >
                  Direction of revolution
                </text>

                {/* Season markers */}
                {stage === 4 && showSeasonMarkers &&
                  SEASONS.map((season, index) => (
                    <SeasonMarker
                      key={season.name}
                      season={season}
                      active={selectedSeason === index}
                      onClick={() => selectSeason(index)}
                    />
                  ))}

                {/* Sun glow */}
                <circle
                  cx={CENTER.x}
                  cy={CENTER.y}
                  r="95"
                  fill="url(#sunGlow)"
                />

                {/* Sun */}
                <circle
                  cx={CENTER.x}
                  cy={CENTER.y}
                  r="37"
                  fill="url(#sunCore)"
                />

                <text
                  x={CENTER.x}
                  y={CENTER.y + 62}
                  fill="#fbbf24"
                  fontSize="16"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  SUN
                </text>

                {/* Sun rays */}
                {Array.from({ length: 12 }, (_, i) => {
                  const rad = (i * 30 * Math.PI) / 180;
                  const x1 = CENTER.x + Math.cos(rad) * 43;
                  const y1 = CENTER.y + Math.sin(rad) * 43;
                  const x2 = CENTER.x + Math.cos(rad) * 54;
                  const y2 = CENTER.y + Math.sin(rad) * 54;

                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#fbbf24"
                      strokeWidth="2"
                      opacity="0.8"
                    />
                  );
                })}

                {/* Seasonal labels */}
                {stage === 4 && showSeasonMarkers &&
                  SEASONS.map((season, index) => {
                    const pos = getPosition(season.angle);

                    const labelX =
                      pos.x + (pos.x > CENTER.x ? 42 : -42);
                    const labelY =
                      pos.y + (pos.y > CENTER.y ? 40 : -35);

                    return (
                      <text
                        key={season.name}
                        x={labelX}
                        y={labelY}
                        fill={selectedSeason === index ? "#fbbf24" : "#cbd5e1"}
                        fontSize="13"
                        fontWeight={selectedSeason === index ? "bold" : "normal"}
                        textAnchor={pos.x > CENTER.x ? "start" : "end"}
                      >
                        {season.name}
                      </text>
                    );
                  })}

                {/* Earth and axis */}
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
                  style={{ cursor: "grab" }}
                >
                  <circle
                    cx={position.x}
                    cy={position.y}
                    r="31"
                    fill="transparent"
                  />
                  <Earth
                    x={position.x}
                    y={position.y}
                    showAxis={showAxis}
                    highlight
                  />
                </g>

                {/* Earth label */}
                <text
                  x={position.x}
                  y={position.y + 49}
                  fill="#bfdbfe"
                  fontSize="14"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  EARTH
                </text>

                {/* Axis orientation indicator */}
                {stage >= 3 && showAxis && (
                  <g>
                    <path
                      d="M 90 425 L 120 360"
                      stroke="#fbbf24"
                      strokeWidth="2"
                    />
                    <text x="75" y="447" fill="#fbbf24" fontSize="13">
                      Tilted axis
                    </text>
                    <text x="75" y="464" fill="#94a3b8" fontSize="12">
                      23.5°
                    </text>
                  </g>
                )}
              </svg>

              <div className="absolute top-3 left-3 rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2 text-xs text-slate-300">
                <Move size={13} className="inline mr-1" />
                Drag Earth to move it
              </div>
            </div>

            {/* Simulation controls */}
            <div className="p-4 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setPlaying(!playing)}
                  className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold rounded-xl px-5 py-3 transition"
                >
                  {playing ? <Pause size={18} /> : <Play size={18} />}
                  {playing ? "Pause" : "Start Revolution"}
                </button>

                <button
                  onClick={() => {
                    setAngle((previous) => (previous + 45) % 360);
                    setPlaying(false);
                  }}
                  className="rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-3 text-sm"
                >
                  Move Earth
                </button>

                <button
                  onClick={resetSimulation}
                  className="rounded-xl bg-slate-800 hover:bg-slate-700 p-3"
                  title="Reset simulation"
                >
                  <RotateCcw size={18} />
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Orbital position</span>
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
                  className="w-full accent-amber-400 cursor-pointer"
                  aria-label="Earth orbital position"
                />

                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>0°</span>
                  <span>90°</span>
                  <span>180°</span>
                  <span>270°</span>
                  <span>360°</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-slate-800 rounded-xl p-3">
                  <div className="text-xs text-slate-400">Elapsed time</div>
                  <div className="text-xl font-bold text-amber-400 mt-1">
                    {completedDays}
                    <span className="text-xs text-slate-400 ml-1">days</span>
                  </div>
                </div>

                <div className="bg-slate-800 rounded-xl p-3">
                  <div className="text-xs text-slate-400">Revolution</div>
                  <div className="text-xl font-bold mt-1">
                    {Math.round(progress)}%
                    <span className="text-xs text-slate-400 ml-1">of orbit</span>
                  </div>
                </div>

                <div className="bg-slate-800 rounded-xl p-3 col-span-2 md:col-span-1">
                  <div className="text-xs text-slate-400">Current position</div>
                  <div className="text-sm font-bold mt-2">
                    {currentSeason?.name || "Between key positions"}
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
                <span className="text-xs font-bold tracking-wide">
                  EXPLORE THE CONCEPT
                </span>
              </div>

              <h3 className="text-xl font-bold mb-3">
                {STAGES[stage].title}
              </h3>

              <p className="text-sm text-slate-300 leading-relaxed">
                {STAGES[stage].description}
              </p>

              <div className="mt-5 bg-slate-800 rounded-xl p-4">
                <div className="text-xs text-amber-400 font-semibold mb-2">
                  WHAT TO OBSERVE
                </div>

                {stage === 0 && (
                  <p className="text-sm text-slate-300">
                    Notice the Sun at the centre and the circular path
                    around it. Earth travels along this path.
                  </p>
                )}

                {stage === 1 && (
                  <p className="text-sm text-slate-300">
                    Start the movement. Watch Earth travel around the
                    Sun. You can also drag Earth yourself.
                  </p>
                )}

                {stage === 2 && (
                  <p className="text-sm text-slate-300">
                    Observe how Earth returns to its starting position
                    after travelling through the complete orbit.
                  </p>
                )}

                {stage === 3 && (
                  <p className="text-sm text-slate-300">
                    Watch the yellow axis line. It keeps nearly the
                    same direction even as Earth changes its position.
                  </p>
                )}

                {stage === 4 && (
                  <p className="text-sm text-slate-300">
                    Select the four important orbital positions and
                    compare which hemisphere is tilted towards the Sun.
                  </p>
                )}
              </div>
            </div>

            {/* Discovery */}
            <div className="bg-amber-400/10 border border-amber-400/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-amber-400 mb-3">
                <Lightbulb size={18} />
                <span className="font-bold text-sm">DISCOVER</span>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed">
                {STAGES[stage].discovery}
              </p>
            </div>

            {/* Season details */}
            {stage === 4 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold mb-4">
                  Seasonal positions
                </h3>

                <div className="space-y-2">
                  {SEASONS.map((season, index) => (
                    <button
                      key={season.name}
                      onClick={() => selectSeason(index)}
                      className={`w-full text-left rounded-xl p-3 border transition ${
                        selectedSeason === index
                          ? "bg-amber-400/10 border-amber-400/60"
                          : "bg-slate-800 border-slate-700 hover:border-slate-500"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold">
                          {season.name}
                        </span>
                        <ChevronRight
                          size={16}
                          className={
                            selectedSeason === index
                              ? "text-amber-400"
                              : "text-slate-500"
                          }
                        />
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {season.date}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="mt-4 border-t border-slate-700 pt-4">
                  <div className="text-amber-400 font-semibold text-sm">
                    {selected.name}
                  </div>

                  <p className="text-xs text-slate-400 mt-1">
                    {selected.relation}
                  </p>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <div className="bg-slate-800 rounded-lg p-3">
                      <div className="text-xs text-slate-400">
                        Northern Hemisphere
                      </div>
                      <div className="font-semibold mt-1">
                        {selected.north}
                      </div>
                    </div>

                    <div className="bg-slate-800 rounded-lg p-3">
                      <div className="text-xs text-slate-400">
                        Southern Hemisphere
                      </div>
                      <div className="font-semibold mt-1">
                        {selected.south}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 text-xs text-slate-300 leading-relaxed">
                    {selected.sunlight}
                  </div>
                </div>
              </div>
            )}

            {/* Axis explanation */}
            {stage === 3 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold mb-3">
                  Earth's tilted axis
                </h3>

                <div className="flex items-center justify-between bg-slate-800 rounded-xl p-4">
                  <div>
                    <div className="text-2xl font-bold text-amber-400">
                      23.5°
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Axial tilt
                    </div>
                  </div>

                  <Compass size={36} className="text-amber-400" />
                </div>

                <p className="text-sm text-slate-300 leading-relaxed mt-3">
                  Earth's axis is an imaginary line passing through
                  the North and South Poles. It is tilted relative
                  to the perpendicular to Earth's orbital plane.
                </p>
              </div>
            )}
          </aside>
        </div>

        {/* Stage navigation footer */}
        <div className="flex justify-between items-center bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <button
            onClick={previousStage}
            disabled={stage === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-sm"
          >
            <ChevronLeft size={17} />
            Previous
          </button>

          <div className="text-xs text-slate-400">
            Stage {stage + 1} of 5
          </div>

          <button
            onClick={nextStage}
            disabled={stage === 4}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold disabled:opacity-30 disabled:cursor-not-allowed text-sm"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>

        {/* Important scientific note */}
        <div className="flex gap-3 items-start bg-slate-900/70 border border-slate-800 rounded-xl p-4">
          <Info size={18} className="text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200">Remember:</strong>{" "}
            This is a simplified educational model. Earth's orbit is
            slightly elliptical, and the simulation is not drawn to
            scale. Seasons are caused by Earth's axial tilt and
            revolution together, not simply by its distance from the Sun.
          </p>
        </div>
      </div>
    </div>
  );
}
