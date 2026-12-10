
import React, { useState, useEffect, useMemo } from "react";
import {
  Sun,
  Moon,
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Clock,
  Lightbulb,
  Info,
  Sparkles,
  Compass,
} from "lucide-react";

const STAGES = [
  {
    title: "Meet Earth's Rotation",
    subtitle: "Earth spins on its axis",
    description:
      "Earth continuously spins around an imaginary line passing through its North Pole and South Pole. This movement is called rotation.",
    discovery:
      "The spinning movement of Earth around its own imaginary axis is called rotation.",
    observation:
      "Start the simulation and watch the continents move around Earth's axis.",
  },
  {
    title: "Direction of Rotation",
    subtitle: "West to East",
    description:
      "Earth rotates from west to east. This is why the Sun appears to rise in the east and set in the west.",
    discovery:
      "Earth rotates from west to east, although the Sun appears to move from east to west across the sky.",
    observation:
      "Watch the rotation arrow and notice the direction in which Earth spins.",
  },
  {
    title: "Why Do We Have Day and Night?",
    subtitle: "The Sun lights only one half",
    description:
      "The half of Earth facing the Sun receives sunlight and experiences day. The opposite half receives very little direct sunlight and experiences night.",
    discovery:
      "Day and night occur because Earth rotates on its axis.",
    observation:
      "Notice the bright half facing the Sun and the dark half facing away from it.",
  },
  {
    title: "One Complete Rotation",
    subtitle: "Approximately 24 hours",
    description:
      "Earth takes approximately 24 hours to complete one rotation on its axis. This period is called a day.",
    discovery:
      "One complete rotation of Earth takes approximately 24 hours.",
    observation:
      "Move the time slider through 24 hours and observe one complete rotation.",
  },
  {
    title: "The Apparent Movement of the Sun",
    subtitle: "Why does the Sun seem to move?",
    description:
      "The Sun appears to rise in the east, move across the sky, and set in the west. This apparent movement happens because Earth rotates from west to east.",
    discovery:
      "The Sun's apparent daily movement across the sky is caused by Earth's rotation.",
    observation:
      "Imagine watching the sky from a fixed place on Earth as the planet rotates.",
  },
  {
    title: "Rotation and Revolution",
    subtitle: "Understand the difference",
    description:
      "Rotation is Earth's movement around its own axis. Revolution is Earth's movement around the Sun. These are two different movements of our planet.",
    discovery:
      "Rotation causes the cycle of day and night. Revolution takes approximately 365 days and 6 hours.",
    observation:
      "Compare the two movements and remember what each one means.",
  },
];

function EarthSurface({ hours, showAxis, showMarker }) {
  const cx = 390;
  const cy = 260;
  const radius = 112;

  const rotation = -hours * 15;

  const markerAngle = Math.PI - (hours * Math.PI) / 12;

  const markerX = cx + Math.cos(markerAngle) * (radius - 7);
  const markerY = cy + Math.sin(markerAngle) * (radius - 7);

  return (
    <g>
      <defs>
        <clipPath id="rotation-earth-clip">
          <circle cx={cx} cy={cy} r={radius} />
        </clipPath>

        <radialGradient id="rotation-earth-ocean">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </radialGradient>

        <radialGradient id="rotation-sun-glow">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="rotation-sun-core">
          <stop offset="0%" stopColor="#fff7cc" />
          <stop offset="65%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f97316" />
        </radialGradient>
      </defs>

      {/* EARTH BASE */}
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="url(#rotation-earth-ocean)"
        stroke="#93c5fd"
        strokeWidth="2"
      />

      {/* ROTATING CONTINENTS */}
      <g
        clipPath="url(#rotation-earth-clip)"
        transform={`rotate(${rotation} ${cx} ${cy})`}
      >
        <g fill="#4ade80" stroke="#22c55e" strokeWidth="1">
          {/* North America */}
          <path d="
            M 310 190
            L 330 165
            L 360 170
            L 370 185
            L 355 205
            L 360 225
            L 340 240
            L 320 225
            L 305 210 Z
          " />

          {/* South America */}
          <path d="
            M 350 245
            L 375 250
            L 385 275
            L 375 305
            L 365 335
            L 350 320
            L 345 290
            L 335 270 Z
          " />

          {/* Europe and Asia */}
          <path d="
            M 390 175
            L 420 160
            L 455 170
            L 485 185
            L 475 205
            L 445 210
            L 430 225
            L 405 210
            L 385 205 Z
          " />

          {/* Africa */}
          <path d="
            M 410 220
            L 440 220
            L 450 245
            L 440 280
            L 420 310
            L 405 285
            L 395 250 Z
          " />

          {/* Australia */}
          <path d="
            M 470 295
            L 495 290
            L 510 305
            L 495 320
            L 475 315 Z
          " />
        </g>
      </g>

      {/* NIGHT SIDE */}
      <path
        d={`
          M ${cx} ${cy - radius}
          A ${radius} ${radius} 0 0 1 ${cx} ${cy + radius}
          L ${cx} ${cy - radius}
        `}
        fill="#020617"
        opacity="0.78"
        clipPath="url(#rotation-earth-clip)"
      />

      {/* TERMINATOR LINE */}
      <path
        d={`
          M ${cx} ${cy - radius}
          A ${radius} ${radius} 0 0 1 ${cx} ${cy + radius}
        `}
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="1.2"
        strokeDasharray="4 4"
        opacity="0.7"
      />

      {/* AXIS */}
      {showAxis && (
        <g>
          <line
            x1={cx}
            y1={cy - radius - 28}
            x2={cx}
            y2={cy + radius + 28}
            stroke="#fbbf24"
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />

          <circle
            cx={cx}
            cy={cy - radius}
            r="5"
            fill="#fbbf24"
          />

          <circle
            cx={cx}
            cy={cy + radius}
            r="5"
            fill="#fbbf24"
          />

          <text
            x={cx + 12}
            y={cy - radius - 17}
            fontSize="12"
            fill="#fbbf24"
          >
            North Pole
          </text>

          <text
            x={cx + 12}
            y={cy + radius + 24}
            fontSize="12"
            fill="#fbbf24"
          >
            South Pole
          </text>
        </g>
      )}

      {/* LOCATION MARKER */}
      {showMarker && (
        <g>
          <circle
            cx={markerX}
            cy={markerY}
            r="7"
            fill="#facc15"
            stroke="#fff"
            strokeWidth="2"
          />

          <circle
            cx={markerX}
            cy={markerY}
            r="13"
            fill="none"
            stroke="#facc15"
            strokeWidth="1.5"
            opacity="0.6"
          />
        </g>
      )}

      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke="#93c5fd"
        strokeWidth="2"
      />
    </g>
  );
}

export default function RotationOfEarthLab() {
  const [stage, setStage] = useState(0);
  const [hours, setHours] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showAxis, setShowAxis] = useState(true);
  const [showMarker, setShowMarker] = useState(true);

  const rotationDegrees = (hours * 15) % 360;

  const localTime = useMemo(() => {
    const totalMinutes = Math.round(hours * 60);
    const normalized = totalMinutes % 1440;
    const h = Math.floor(normalized / 60);
    const m = normalized % 60;

    const suffix = h >= 12 ? "PM" : "AM";
    const displayHour = h % 12 || 12;

    return `${displayHour}:${String(m).padStart(2, "0")} ${suffix}`;
  }, [hours]);

  const dayNight = hours < 6
    ? "Day"
    : hours < 18
      ? "Night"
      : "Day";

  useEffect(() => {
    if (!playing) return;

    const interval = setInterval(() => {
      setHours((previous) => {
        const next = previous + 0.05;
        return next >= 24 ? 0 : next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [playing]);

  function resetSimulation() {
    setPlaying(false);
    setHours(0);
  }

  function selectStage(index) {
    setPlaying(false);
    setStage(index);
  }

  function nextStage() {
    setPlaying(false);
    setStage((previous) => Math.min(previous + 1, STAGES.length - 1));
  }

  function previousStage() {
    setPlaying(false);
    setStage((previous) => Math.max(previous - 1, 0));
  }

  function moveForward() {
    setPlaying(false);
    setHours((previous) => (previous + 1) % 24);
  }

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-5">

        {/* HEADER */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold mb-2">
              <Globe2 size={17} />
              CLASS 7 SCIENCE · CHAPTER 12
            </div>

            <h1 className="text-2xl md:text-3xl font-bold">
              Rotation of the Earth
            </h1>

            <p className="text-slate-400 mt-1 text-sm">
              Discover how Earth's rotation creates day and night.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
            <Clock className="text-amber-400" size={23} />
            <div>
              <div className="text-xs text-slate-400">
                One complete rotation
              </div>
              <div className="font-bold">
                Approximately 24 hours
              </div>
            </div>
          </div>
        </header>

        {/* STAGE NAVIGATION */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {STAGES.map((item, index) => (
              <button
                key={item.title}
                onClick={() => selectStage(index)}
                className={`shrink-0 rounded-xl px-4 py-3 text-left min-w-[150px] transition ${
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

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">

          {/* SIMULATION */}
          <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

            <div className="p-4 border-b border-slate-800 flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="font-semibold text-lg">
                  {STAGES[stage].subtitle}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Interactive rotation simulation
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowAxis(!showAxis)}
                  className="text-xs px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700"
                >
                  {showAxis ? "Hide Axis" : "Show Axis"}
                </button>

                <button
                  onClick={() => setShowMarker(!showMarker)}
                  className="text-xs px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700"
                >
                  {showMarker ? "Hide Location" : "Show Location"}
                </button>
              </div>
            </div>

            {/* EARTH AND SUN DIAGRAM */}
            <div className="relative bg-[#080f20]">
              <svg
                viewBox="0 0 800 540"
                className="w-full"
              >
                <defs>
                  <radialGradient id="rotation-sun-halo">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* BACKGROUND STARS */}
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

                {/* SUNLIGHT */}
                <circle
                  cx="90"
                  cy="260"
                  r="100"
                  fill="url(#rotation-sun-halo)"
                />

                {Array.from({ length: 7 }, (_, i) => (
                  <line
                    key={i}
                    x1="150"
                    y1={155 + i * 35}
                    x2="270"
                    y2={155 + i * 35}
                    stroke="#fbbf24"
                    strokeWidth="2"
                    strokeDasharray="7 6"
                    opacity="0.5"
                  />
                ))}

                {/* SUN */}
                <circle
                  cx="90"
                  cy="260"
                  r="39"
                  fill="url(#rotation-sun-core)"
                />

                {Array.from({ length: 12 }, (_, i) => {
                  const rad = (i * 30 * Math.PI) / 180;

                  return (
                    <line
                      key={i}
                      x1={90 + Math.cos(rad) * 45}
                      y1={260 + Math.sin(rad) * 45}
                      x2={90 + Math.cos(rad) * 56}
                      y2={260 + Math.sin(rad) * 56}
                      stroke="#fbbf24"
                      strokeWidth="2"
                    />
                  );
                })}

                <text
                  x="90"
                  y="320"
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="17"
                  fontWeight="bold"
                >
                  SUN
                </text>

                {/* EARTH */}
                <EarthSurface
                  hours={hours}
                  showAxis={showAxis}
                  showMarker={showMarker}
                />

                {/* DAY LABEL */}
                <text
                  x="320"
                  y="410"
                  fill="#fbbf24"
                  fontSize="17"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  DAY
                </text>

                <text
                  x="320"
                  y="430"
                  fill="#cbd5e1"
                  fontSize="12"
                  textAnchor="middle"
                >
                  Sun-facing side
                </text>

                {/* NIGHT LABEL */}
                <text
                  x="500"
                  y="410"
                  fill="#93c5fd"
                  fontSize="17"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  NIGHT
                </text>

                <text
                  x="500"
                  y="430"
                  fill="#cbd5e1"
                  fontSize="12"
                  textAnchor="middle"
                >
                  Side away from Sun
                </text>

                {/* ROTATION DIRECTION */}
                <path
                  d="M 510 155 A 135 135 0 0 0 275 180"
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                  strokeDasharray="6 5"
                />

                <path
                  d="M 275 180 L 287 175 L 286 188 Z"
                  fill="#fbbf24"
                />

                <text
                  x="395"
                  y="95"
                  fill="#fbbf24"
                  fontSize="14"
                  textAnchor="middle"
                >
                  Rotation direction
                </text>

                <text
                  x="395"
                  y="485"
                  fill="#94a3b8"
                  fontSize="13"
                  textAnchor="middle"
                >
                  Simplified educational diagram · Not to scale
                </text>
              </svg>

              <div className="absolute top-3 left-3 rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2 text-xs text-slate-300">
                <Sun size={13} className="inline mr-1 text-amber-400" />
                Sunlight travels towards Earth
              </div>
            </div>

            {/* SIMULATION CONTROLS */}
            <div className="p-4 space-y-4">

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setPlaying(!playing)}
                  className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold rounded-xl px-5 py-3"
                >
                  {playing ? <Pause size={18} /> : <Play size={18} />}
                  {playing ? "Pause Rotation" : "Start Rotation"}
                </button>

                <button
                  onClick={moveForward}
                  className="rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-3 text-sm"
                >
                  Advance 1 Hour
                </button>

                <button
                  onClick={resetSimulation}
                  className="rounded-xl bg-slate-800 hover:bg-slate-700 p-3"
                  title="Reset"
                >
                  <RotateCcw size={18} />
                </button>
              </div>

              {/* TIME SLIDER */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Time elapsed</span>
                  <span>{hours.toFixed(1)} / 24 hours</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="23.95"
                  step="0.05"
                  value={hours}
                  onChange={(event) => {
                    setHours(Number(event.target.value));
                    setPlaying(false);
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                />

                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>0 h</span>
                  <span>6 h</span>
                  <span>12 h</span>
                  <span>18 h</span>
                  <span>24 h</span>
                </div>
              </div>

              {/* TIME CARDS */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-slate-800 rounded-xl p-3">
                  <div className="text-xs text-slate-400">
                    Elapsed time
                  </div>
                  <div className="text-xl font-bold text-amber-400 mt-1">
                    {hours.toFixed(1)}
                    <span className="text-xs text-slate-400 ml-1">
                      hours
                    </span>
                  </div>
                </div>

                <div className="bg-slate-800 rounded-xl p-3">
                  <div className="text-xs text-slate-400">
                    Rotation completed
                  </div>
                  <div className="text-xl font-bold mt-1">
                    {Math.round((hours / 24) * 100)}%
                  </div>
                </div>

                <div className="bg-slate-800 rounded-xl p-3 col-span-2 md:col-span-1">
                  <div className="text-xs text-slate-400">
                    Rotation angle
                  </div>
                  <div className="text-xl font-bold mt-1">
                    {Math.round(rotationDegrees)}°
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* LEARNING PANEL */}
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

                <p className="text-sm text-slate-300">
                  {STAGES[stage].observation}
                </p>
              </div>
            </div>

            {/* DISCOVERY */}
            <div className="bg-amber-400/10 border border-amber-400/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-amber-400 mb-3">
                <Lightbulb size={18} />
                <span className="font-bold text-sm">
                  DISCOVER
                </span>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed">
                {STAGES[stage].discovery}
              </p>
            </div>

            {/* DAY AND NIGHT EXPLANATION */}
            {stage === 2 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold mb-3">
                  Two sides of Earth
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-slate-800 rounded-xl p-3">
                    <Sun className="text-amber-400" size={25} />
                    <div>
                      <div className="font-semibold text-amber-300">
                        Day
                      </div>
                      <p className="text-xs text-slate-400">
                        The side facing the Sun receives sunlight.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-slate-800 rounded-xl p-3">
                    <Moon className="text-blue-300" size={25} />
                    <div>
                      <div className="font-semibold text-blue-300">
                        Night
                      </div>
                      <p className="text-xs text-slate-400">
                        The side facing away from the Sun experiences night.
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                  As Earth rotates, places on its surface move into
                  sunlight and then move away from it.
                </p>
              </div>
            )}

            {/* 24 HOUR EXPLANATION */}
            {stage === 3 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold mb-3">
                  One complete rotation
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-800 rounded-xl p-3">
                    <div className="text-2xl font-bold text-amber-400">
                      24
                    </div>
                    <div className="text-xs text-slate-400">
                      Approximate hours
                    </div>
                  </div>

                  <div className="bg-slate-800 rounded-xl p-3">
                    <div className="text-2xl font-bold text-amber-400">
                      360°
                    </div>
                    <div className="text-xs text-slate-400">
                      One complete turn
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-300 mt-4">
                  After one complete rotation, Earth returns to
                  approximately the same orientation. This gives us
                  the regular cycle of day and night.
                </p>
              </div>
            )}

            {/* APPARENT SUN MOVEMENT */}
            {stage === 4 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Sun size={19} className="text-amber-400" />
                  <h3 className="font-semibold">
                    The Sun's apparent movement
                  </h3>
                </div>

                <div className="space-y-2">
                  <div className="bg-slate-800 rounded-xl p-3">
                    <div className="font-semibold text-amber-300">
                      East
                    </div>
                    <p className="text-xs text-slate-400">
                      The Sun appears to rise.
                    </p>
                  </div>

                  <div className="bg-slate-800 rounded-xl p-3">
                    <div className="font-semibold text-amber-300">
                      Across the sky
                    </div>
                    <p className="text-xs text-slate-400">
                      The Sun appears to move during the day.
                    </p>
                  </div>

                  <div className="bg-slate-800 rounded-xl p-3">
                    <div className="font-semibold text-amber-300">
                      West
                    </div>
                    <p className="text-xs text-slate-400">
                      The Sun appears to set.
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-400 mt-3">
                  The apparent movement is caused by Earth's rotation.
                </p>
              </div>
            )}

            {/* ROTATION VS REVOLUTION */}
            {stage === 5 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold mb-3">
                  Compare the two movements
                </h3>

                <div className="space-y-3">
                  <div className="bg-slate-800 rounded-xl p-3">
                    <div className="font-semibold text-blue-300">
                      Rotation
                    </div>
                    <div className="text-sm text-slate-300 mt-1">
                      Earth spins on its own axis.
                    </div>
                    <div className="text-xs text-slate-400 mt-2">
                      Approximately 24 hours
                    </div>
                    <div className="text-xs text-slate-400">
                      Causes day and night.
                    </div>
                  </div>

                  <div className="bg-slate-800 rounded-xl p-3">
                    <div className="font-semibold text-amber-300">
                      Revolution
                    </div>
                    <div className="text-sm text-slate-300 mt-1">
                      Earth moves around the Sun.
                    </div>
                    <div className="text-xs text-slate-400 mt-2">
                      Approximately 365 days and 6 hours
                    </div>
                    <div className="text-xs text-slate-400">
                      Along with Earth's tilt, related to seasons.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CURRENT TIME DEMONSTRATION */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock size={18} className="text-amber-400" />
                <h3 className="font-semibold">
                  Rotation Clock
                </h3>
              </div>

              <div className="text-3xl font-bold text-amber-400">
                {localTime}
              </div>

              <p className="text-xs text-slate-400 mt-2">
                Illustrative local time for a marked point on the
                rotating Earth, starting at noon.
              </p>
            </div>
          </aside>
        </div>

        {/* FOOTER NAVIGATION */}
        <div className="flex justify-between items-center bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <button
            onClick={previousStage}
            disabled={stage === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-sm"
          >
            <ChevronLeft size={17} />
            Previous
          </button>

          <div className="text-xs text-slate-400">
            Stage {stage + 1} of {STAGES.length}
          </div>

          <button
            onClick={nextStage}
            disabled={stage === STAGES.length - 1}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold disabled:opacity-30 text-sm"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>

        {/* IMPORTANT NOTE */}
        <div className="flex gap-3 items-start bg-slate-900/70 border border-slate-800 rounded-xl p-4">
          <Info size={18} className="text-blue-400 shrink-0 mt-0.5" />

          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200">Remember:</strong>{" "}
            The Sun is shown as stationary in this simplified model.
            Earth rotates from west to east and completes one rotation
            in approximately 24 hours. The diagram is not to scale.
            The rotation clock is an illustrative model, not a real
            clock for every location on Earth.
          </p>
        </div>
      </div>
    </div>
  );
}
