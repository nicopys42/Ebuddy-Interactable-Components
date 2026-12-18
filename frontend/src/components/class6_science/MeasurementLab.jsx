import React, { useState, useEffect } from 'react';
import { RotateCcw, Eye, Activity, CheckCircle2, Sparkles } from 'lucide-react';
import ParallaxScaleGame from './ParallaxScaleGame.jsx';

const BODY_UNITS = [
  {
    id: 'handspan',
    name: 'Handspan (Balisht)',
    description: 'Distance from tip of thumb to tip of little finger when stretched.',
    studentA: 8.5,
    studentB: 7.2,
    standardCm: 150,
  },
  {
    id: 'angula',
    name: 'Angula (Finger Width)',
    description: 'Traditional Indian unit equal to the width of one finger.',
    studentA: 88,
    studentB: 76,
    standardCm: 150,
  },
  {
    id: 'footstep',
    name: 'Footstep (Pace)',
    description: 'Length of one normal walking step.',
    studentA: 2.4,
    studentB: 2.1,
    standardCm: 150,
  },
];

const CURVED_OBJECTS = [
  { id: 'leaf', name: 'Curved Leaf Edge', lengthCm: 11.4, pathD: 'M 40 110 Q 130 25, 220 95 T 390 70' },
  { id: 'bangle', name: 'Half Bangle Arc', lengthCm: 14.8, pathD: 'M 60 115 C 95 20, 325 20, 360 115' },
  { id: 'river', name: 'Winding Trail on Map', lengthCm: 17.6, pathD: 'M 35 65 C 115 15, 165 130, 255 55 S 360 95, 410 50' },
];

const MOTION_EXAMPLES = [
  { id: 'train', name: 'Train on a Straight Track', type: 'linear', hint: 'Moves along a straight line.' },
  { id: 'fan', name: 'Blades of a Ceiling Fan', type: 'circular', hint: 'Moves in a circular path around a fixed centre.' },
  { id: 'swing', name: 'Child on a Playground Swing', type: 'oscillatory', hint: 'Moves to-and-fro about a mean position.' },
  { id: 'apple', name: 'Apple Falling from a Tree', type: 'linear', hint: 'Falls straight downward along a straight line.' },
  { id: 'merry', name: 'Merry-Go-Round Ride', type: 'circular', hint: 'Riders move along a circular path.' },
  { id: 'pendulum', name: 'Clock Pendulum', type: 'oscillatory', hint: 'Repeats back-and-forth motion at regular intervals.' },
  { id: 'bicycle', name: 'Rolling Bicycle Wheel', type: 'combined', hint: 'Moves forward in a straight line (linear) while rotating around its axle (circular)!' },
];

export default function MeasurementLab({
  initialSection = '5.1',
  activeSection,
  onSectionChange,
  // 5.1 Optional voice-control props
  unitId: externalUnitId,
  onUnitChange,
  cmInput: externalCmInput,
  onCmInputChange,
  // 5.2 Optional voice-control props
  brokenZero: externalBrokenZero,
  onBrokenZeroChange,
  eyeAngle: externalEyeAngle,
  onEyeAngleChange,
  // 5.3 Optional voice-control props
  curvedId: externalCurvedId,
  onCurvedIdChange,
  threadPlaced: externalThreadPlaced,
  onThreadPlacedChange,
  threadStraightened: externalThreadStraightened,
  onThreadStraightenedChange,
  // 5.4 Optional voice-control props
  refPoint: externalRefPoint,
  onRefPointChange,
  // 5.5 Optional voice-control props
  motionSim: externalMotionSim,
  onMotionSimChange,
  selectedExampleId: externalExampleId,
  onExampleChange,
  userGuess: externalUserGuess,
  onUserGuessChange,
} = {}) {
  const [internalSection, setInternalSection] = useState(initialSection);
  const section = activeSection ?? internalSection;
  const setSection = (nextSection) => {
    setInternalSection(nextSection);
    if (onSectionChange) onSectionChange(nextSection);
  };

  // 5.1 Non-standard vs Standard SI Units
  const [internalUnitId, setInternalUnitId] = useState('handspan');
  const unitId = externalUnitId ?? internalUnitId;
  const setUnitId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(unitId) : valOrFn;
    setInternalUnitId(next);
    if (onUnitChange) onUnitChange(next);
  };

  const [internalCmInput, setInternalCmInput] = useState(250);
  const cmInput = externalCmInput ?? internalCmInput;
  const setCmInput = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(cmInput) : valOrFn;
    setInternalCmInput(next);
    if (onCmInputChange) onCmInputChange(next);
  };
  const activeUnit = BODY_UNITS.find((u) => u.id === unitId) || BODY_UNITS[0];

  // 5.2 Correct Scale Placement & Parallax Error (Activities 5.2 & 5.3)
  const [internalBrokenZero, setInternalBrokenZero] = useState(false);
  const brokenZero = externalBrokenZero ?? internalBrokenZero;
  const setBrokenZero = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(brokenZero) : valOrFn;
    setInternalBrokenZero(next);
    if (onBrokenZeroChange) onBrokenZeroChange(next);
  };

  const [internalEyeAngle, setInternalEyeAngle] = useState('vertical');
  const eyeAngle = externalEyeAngle ?? internalEyeAngle;
  const setEyeAngle = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(eyeAngle) : valOrFn;
    setInternalEyeAngle(next);
    if (onEyeAngleChange) onEyeAngleChange(next);
  };

  const trueLength = 6.4;
  const startMark = brokenZero ? 2.0 : 0.0;
  const rawEndMark = +(startMark + trueLength).toFixed(1);
  const observedEndMark =
    eyeAngle === 'left'
      ? +(rawEndMark + 0.3).toFixed(1)
      : eyeAngle === 'right'
      ? +(rawEndMark - 0.3).toFixed(1)
      : rawEndMark;

  // 5.3 Measuring a Curved Line (Activity 5.4)
  const [internalCurvedId, setInternalCurvedId] = useState('leaf');
  const curvedId = externalCurvedId ?? internalCurvedId;
  const setCurvedId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(curvedId) : valOrFn;
    setInternalCurvedId(next);
    if (onCurvedIdChange) onCurvedIdChange(next);
  };

  const [internalThreadPlaced, setInternalThreadPlaced] = useState(false);
  const threadPlaced = externalThreadPlaced ?? internalThreadPlaced;
  const setThreadPlaced = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(threadPlaced) : valOrFn;
    setInternalThreadPlaced(next);
    if (onThreadPlacedChange) onThreadPlacedChange(next);
  };

  const [internalThreadStraightened, setInternalThreadStraightened] = useState(false);
  const threadStraightened = externalThreadStraightened ?? internalThreadStraightened;
  const setThreadStraightened = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(threadStraightened) : valOrFn;
    setInternalThreadStraightened(next);
    if (onThreadStraightenedChange) onThreadStraightenedChange(next);
  };
  const activeCurve = CURVED_OBJECTS.find((c) => c.id === curvedId) || CURVED_OBJECTS[0];

  // 5.4 Describing Position & Reference Point
  const [internalRefPoint, setInternalRefPoint] = useState('school');
  const refPoint = externalRefPoint ?? internalRefPoint;
  const setRefPoint = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(refPoint) : valOrFn;
    setInternalRefPoint(next);
    if (onRefPointChange) onRefPointChange(next);
  };

  const studentPosKm = 2.4;
  const refPositions = {
    school: { label: 'School Gate', km: 0.0 },
    busStop: { label: 'Bus Stop', km: 1.0 },
    garden: { label: 'Public Garden', km: 3.6 },
  };
  const activeRef = refPositions[refPoint] || refPositions.school;
  const distanceFromRef = Math.abs(studentPosKm - activeRef.km).toFixed(1);
  const directionFromRef =
    studentPosKm > activeRef.km ? 'East (ahead)' : studentPosKm < activeRef.km ? 'West (before)' : 'At';

  // 5.5 Types of Motion Simulator & Classifier (Activities 5.5 & 5.6)
  const [internalMotionSim, setInternalMotionSim] = useState('linear');
  const motionSim = externalMotionSim ?? internalMotionSim;
  const setMotionSim = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(motionSim) : valOrFn;
    setInternalMotionSim(next);
    if (onMotionSimChange) onMotionSimChange(next);
  };

  const [tick, setTick] = useState(0);
  const [internalExampleId, setInternalExampleId] = useState('train');
  const selectedExampleId = externalExampleId ?? internalExampleId;
  const setSelectedExampleId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(selectedExampleId) : valOrFn;
    setInternalExampleId(next);
    if (onExampleChange) onExampleChange(next);
  };

  const [internalUserGuess, setInternalUserGuess] = useState(null);
  const userGuess = externalUserGuess ?? internalUserGuess;
  const setUserGuess = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(userGuess) : valOrFn;
    setInternalUserGuess(next);
    if (onUserGuessChange) onUserGuessChange(next);
  };

  useEffect(() => {
    if (section !== '5.5') return;
    const timer = setInterval(() => setTick((t) => t + 1), 60);
    return () => clearInterval(timer);
  }, [section]);

  const activeExample = MOTION_EXAMPLES.find((e) => e.id === selectedExampleId) || MOTION_EXAMPLES[0];

  const handleReset = () => {
    setUnitId('handspan');
    setCmInput(250);
    setBrokenZero(false);
    setEyeAngle('vertical');
    setCurvedId('leaf');
    setThreadPlaced(false);
    setThreadStraightened(false);
    setRefPoint('school');
    setMotionSim('linear');
    setSelectedExampleId('train');
    setUserGuess(null);
  };

  // Motion coordinates for 5.5 animation
  const linearX = 60 + ((tick * 4) % 340);
  const angleRad = (tick * 0.08) % (Math.PI * 2);
  const circX = 240 + Math.cos(angleRad) * 52;
  const circY = 85 + Math.sin(angleRad) * 52;
  const swingRad = Math.sin(tick * 0.09) * 0.65;
  const bobX = 240 + Math.sin(swingRad) * 85;
  const bobY = 20 + Math.cos(swingRad) * 85;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 5 (Complete)</span>
          <h3 style={styles.title}>Measurement of Length and Motion</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      {/* Section Tabs (5.1 – 5.5) */}
      <div style={styles.tabs}>
        {[
          { id: '5.1', label: '5.1 Standard & Body Units' },
          { id: '5.2', label: '5.2 Scale & Parallax Error' },
          { id: '5.3', label: '5.3 Curved Line Length' },
          { id: '5.4', label: '5.4 Reference Point' },
          { id: '5.5', label: '5.5 Types of Motion' },
          { id: 'bonus', label: 'Bonus: Parallax & Broken Scale' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            style={section === tab.id ? styles.tabActive : styles.tab}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ==================== SECTION 5.1: STANDARD & BODY UNITS ==================== */}
      {section === '5.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Select a Traditional Body-Part Unit (Activity 5.1):</label>
            <div style={styles.btnGroup}>
              {BODY_UNITS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUnitId(u.id)}
                  style={unitId === u.id ? styles.pillActive : styles.pill}
                >
                  {u.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />
              <rect x="45" y="42" width="430" height="22" rx="4" fill="#cbd5e1" stroke="#64748b" />
              <text x="260" y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e293b">
                Classroom Table Length: {activeUnit.standardCm} cm (1.5 m) — Same Table, Different Body Counts!
              </text>
              <text x="260" y="57" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0f172a">
                SI Standard Measurement = {activeUnit.standardCm} cm (1.50 m)
              </text>

              <rect x="45" y="80" width="205" height="54" rx="8" fill="#eff6ff" stroke="#93c5fd" />
              <text x="147" y="101" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">
                Student A (Smaller Hand/Step)
              </text>
              <text x="147" y="121" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a">
                {activeUnit.studentA} {activeUnit.name.split(' ')[0]}s
              </text>

              <rect x="270" y="80" width="205" height="54" rx="8" fill="#ecfdf5" stroke="#6ee7b7" />
              <text x="372" y="101" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
                Student B (Larger Hand/Step)
              </text>
              <text x="372" y="121" textAnchor="middle" fontSize="12" fontWeight="700" fill="#064e3b">
                {activeUnit.studentB} {activeUnit.name.split(' ')[0]}s
              </text>
            </svg>
          </div>

          <div style={styles.controlBox}>
            <label style={styles.label}>
              SI Unit Converter (1 km = 1000 m | 1 m = 100 cm | 1 cm = 10 mm) — Drag Length: {cmInput} cm
            </label>
            <input
              type="range"
              min="10"
              max="500"
              step="10"
              value={cmInput}
              onChange={(e) => setCmInput(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#059669' }}
            />
            <div style={styles.metricRow}>
              <span style={styles.metricPill}>Millimetres: {(cmInput * 10).toLocaleString()} mm</span>
              <span style={styles.metricPill}>Centimetres: {cmInput} cm</span>
              <span style={styles.metricPill}>Metres: {(cmInput / 100).toFixed(2)} m</span>
              <span style={styles.metricPill}>Kilometres: {(cmInput / 100000).toFixed(5)} km</span>
            </div>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              Body-part units like handspan (balisht) or footstep vary from person to person. The International System of Units (SI) uses the <strong>metre (m)</strong> as the standard unit of length everywhere!
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 5.2: SCALE & PARALLAX ERROR ==================== */}
      {section === '5.2' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>1. Ruler Condition (Activity 5.3):</label>
              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setBrokenZero(false)}
                  style={!brokenZero ? styles.pillActive : styles.pill}
                >
                  Intact Scale (Start at 0.0 cm)
                </button>
                <button
                  type="button"
                  onClick={() => setBrokenZero(true)}
                  style={brokenZero ? styles.pillActive : styles.pill}
                >
                  Broken Zero Edge (Start at 2.0 cm)
                </button>
              </div>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Eye size={13} style={{ verticalAlign: 'middle' }} /> 2. Eye Viewing Position (Activity 5.2):
              </label>
              <div style={styles.btnGroup}>
                {[
                  { id: 'left', label: 'Left Angle (Parallax)' },
                  { id: 'vertical', label: 'Directly Above (Correct)' },
                  { id: 'right', label: 'Right Angle (Parallax)' },
                ].map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setEyeAngle(pos.id)}
                    style={eyeAngle === pos.id ? styles.pillActive : styles.pill}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 175" style={styles.svg}>
              <rect x="0" y="0" width="520" height="175" fill="#f8fafc" rx="10" />

              {(() => {
                const trueEndX = 50 + rawEndMark * 42;
                const eyeX = eyeAngle === 'left' ? trueEndX - 55 : eyeAngle === 'right' ? trueEndX + 55 : trueEndX;
                const obsEndX = 50 + observedEndMark * 42;
                return (
                  <>
                    <circle cx={eyeX} cy="24" r="10" fill={eyeAngle === 'vertical' ? '#10b981' : '#f59e0b'} />
                    <circle cx={eyeX} cy="24" r="4" fill="#ffffff" />
                    <text x={eyeX} y="11" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                      Eye ({eyeAngle === 'vertical' ? '90° Vertical' : eyeAngle === 'left' ? 'Tilted Left' : 'Tilted Right'})
                    </text>
                    <line
                      x1={eyeX}
                      y1="34"
                      x2={obsEndX}
                      y2="112"
                      stroke={eyeAngle === 'vertical' ? '#10b981' : '#ef4444'}
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  </>
                );
              })()}

              <rect
                x={50 + startMark * 42}
                y="74"
                width={trueLength * 42}
                height="22"
                rx="3"
                fill="#fbbf24"
                stroke="#b45309"
                strokeWidth="1.5"
              />
              <text
                x={50 + (startMark + trueLength / 2) * 42}
                y="89"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#78350f"
              >
                Pencil (True Length = {trueLength} cm)
              </text>

              <rect
                x={brokenZero ? 50 + 1.4 * 42 : 42}
                y="102"
                width={brokenZero ? 395 : 445}
                height="36"
                rx="4"
                fill="#e0f2fe"
                stroke="#0284c7"
                strokeWidth="1.5"
              />
              {Array.from({ length: 11 }).map((_, cm) => {
                if (brokenZero && cm < 2) return null;
                const xPos = 50 + cm * 42;
                return (
                  <g key={cm}>
                    <line x1={xPos} y1="102" x2={xPos} y2="117" stroke="#0369a1" strokeWidth="1.5" />
                    <text x={xPos} y="131" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0c4a6e">
                      {cm}
                    </text>
                  </g>
                );
              })}

              <text
                x="260"
                y="160"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={eyeAngle === 'vertical' ? '#059669' : '#dc2626'}
              >
                Reading = {observedEndMark} cm − {startMark.toFixed(1)} cm = {(observedEndMark - startMark).toFixed(1)} cm{' '}
                {eyeAngle === 'vertical' ? '(Accurate!)' : '(Parallax Error! Keep eye vertically above mark)'}
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 5.3: CURVED LINE LENGTH ==================== */}
      {section === '5.3' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Step 1: Choose Curved Object & Use Thread (Activity 5.4):</label>
            <div style={styles.btnGroup}>
              {CURVED_OBJECTS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCurvedId(c.id);
                    setThreadPlaced(false);
                    setThreadStraightened(false);
                  }}
                  style={curvedId === c.id ? styles.pillActive : styles.pill}
                >
                  {c.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setThreadPlaced(true)}
                style={threadPlaced ? styles.pillActive : styles.primaryActionBtn}
              >
                1. Trace with Thread
              </button>
              <button
                type="button"
                disabled={!threadPlaced}
                onClick={() => setThreadStraightened(true)}
                style={
                  !threadPlaced
                    ? styles.disabledBtn
                    : threadStraightened
                    ? styles.pillActive
                    : styles.primaryActionBtn
                }
              >
                2. Straighten on Metre Scale
              </button>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 165" style={styles.svg}>
              <rect x="0" y="0" width="520" height="165" fill="#f8fafc" rx="10" />

              {!threadStraightened ? (
                <>
                  <path d={activeCurve.pathD} fill="none" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
                  {threadPlaced && (
                    <path
                      d={activeCurve.pathD}
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="3"
                      strokeDasharray="6 3"
                      strokeLinecap="round"
                    />
                  )}
                  <text x="260" y="148" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#334155">
                    {threadPlaced
                      ? 'Thread marked at both ends! Now click "2. Straighten on Metre Scale".'
                      : 'A rigid ruler cannot bend along a curve. Click "1. Trace with Thread".'}
                  </text>
                </>
              ) : (
                <>
                  <line
                    x1="50"
                    y1="56"
                    x2={50 + activeCurve.lengthCm * 22}
                    y2="56"
                    stroke="#e11d48"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="50" cy="56" r="4" fill="#1e293b" />
                  <circle cx={50 + activeCurve.lengthCm * 22} cy="56" r="4" fill="#1e293b" />

                  <rect x="42" y="72" width="445" height="36" rx="4" fill="#fef3c7" stroke="#d97706" />
                  {Array.from({ length: 20 }).map((_, cm) => {
                    const x = 50 + cm * 22;
                    return (
                      <g key={cm}>
                        <line x1={x} y1="72" x2={x} y2="85" stroke="#92400e" strokeWidth="1.2" />
                        {cm % 2 === 0 && (
                          <text x={x} y="100" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#78350f">
                            {cm}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  <text x="260" y="142" textAnchor="middle" fontSize="12" fontWeight="700" fill="#059669">
                    Measured Curved Length of {activeCurve.name} = {activeCurve.lengthCm} cm!
                  </text>
                </>
              )}
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 5.4: REFERENCE POINT ==================== */}
      {section === '5.4' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Choose a Fixed Reference Point to Describe Deepa&apos;s Position:</label>
            <div style={styles.btnGroup}>
              {Object.entries(refPositions).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRefPoint(key)}
                  style={refPoint === key ? styles.pillActive : styles.pill}
                >
                  Reference: {val.label} ({val.km} km)
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />
              <line x1="50" y1="82" x2="470" y2="82" stroke="#64748b" strokeWidth="4" />

              {[
                { key: 'school', label: 'School (0.0 km)', km: 0.0, color: '#2563eb' },
                { key: 'busStop', label: 'Bus Stop (1.0 km)', km: 1.0, color: '#7c3aed' },
                { key: 'garden', label: 'Garden (3.6 km)', km: 3.6, color: '#059669' },
              ].map((lm) => {
                const x = 60 + lm.km * 100;
                const isSelected = refPoint === lm.key;
                return (
                  <g key={lm.key}>
                    <circle cx={x} cy="82" r={isSelected ? 9 : 6} fill={lm.color} />
                    <text x={x} y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill={lm.color}>
                      {lm.label}
                    </text>
                  </g>
                );
              })}

              {(() => {
                const deepaX = 60 + studentPosKm * 100;
                const refX = 60 + activeRef.km * 100;
                return (
                  <>
                    <line x1={refX} y1="54" x2={deepaX} y2="54" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="5 3" />
                    <circle cx={deepaX} cy="82" r="8" fill="#e11d48" />
                    <text x={deepaX} y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#be123c">
                      Deepa (2.4 km)
                    </text>
                    <text x="260" y="138" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e293b">
                      With respect to {activeRef.label}, Deepa is {distanceFromRef} km {directionFromRef}.
                    </text>
                  </>
                );
              })()}
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 5.5: TYPES OF MOTION ==================== */}
      {section === '5.5' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Activity size={13} style={{ verticalAlign: 'middle' }} /> 1. Live Motion Simulator:
              </label>
              <div style={styles.btnGroup}>
                {[
                  { id: 'linear', label: 'Linear Motion' },
                  { id: 'circular', label: 'Circular Motion' },
                  { id: 'oscillatory', label: 'Oscillatory Motion' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMotionSim(m.id)}
                    style={motionSim === m.id ? styles.pillActive : styles.pill}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>2. Classify Real-Life Examples (Table 5.4):</label>
              <div style={styles.btnGroup}>
                {MOTION_EXAMPLES.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      setSelectedExampleId(ex.id);
                      setUserGuess(null);
                    }}
                    style={selectedExampleId === ex.id ? styles.pillActive : styles.pill}
                  >
                    {ex.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />

              {motionSim === 'linear' && (
                <>
                  <line x1="50" y1="95" x2="470" y2="95" stroke="#94a3b8" strokeWidth="3" strokeDasharray="8 4" />
                  <rect x={linearX - 24} y="67" width="48" height="24" rx="5" fill="#2563eb" />
                  <circle cx={linearX - 14} cy="93" r="5" fill="#1e293b" />
                  <circle cx={linearX + 14} cy="93" r="5" fill="#1e293b" />
                  <text x="260" y="135" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1d4ed8">
                    Linear Motion: Object moves along a straight line (e.g., car on straight road, falling stone).
                  </text>
                </>
              )}

              {motionSim === 'circular' && (
                <>
                  <circle cx="240" cy="85" r="52" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 4" />
                  <circle cx="240" cy="85" r="5" fill="#475569" />
                  <line x1="240" y1="85" x2={circX} y2={circY} stroke="#10b981" strokeWidth="2" />
                  <circle cx={circX} cy={circY} r="9" fill="#059669" />
                  <text x="395" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
                    Circular Motion:
                  </text>
                  <text x="395" y="93" textAnchor="middle" fontSize="10.5" fill="#334155">
                    Fixed distance from centre
                  </text>
                </>
              )}

              {motionSim === 'oscillatory' && (
                <>
                  <line x1="190" y1="20" x2="290" y2="20" stroke="#475569" strokeWidth="4" />
                  <line x1="240" y1="20" x2="240" y2="108" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" />
                  <line x1="240" y1="20" x2={bobX} y2={bobY} stroke="#7c3aed" strokeWidth="2.5" />
                  <circle cx={bobX} cy={bobY} r="11" fill="#7c3aed" />
                  <text x="260" y="140" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#6d28d9">
                    Oscillatory Motion: Moves to-and-fro repeatedly about a fixed mean position.
                  </text>
                </>
              )}
            </svg>
          </div>

          <div style={styles.controlBox}>
            <label style={styles.label}>
              Quick Check — Identify Motion Type for &ldquo;{activeExample.name}&rdquo;:
            </label>
            <div style={styles.btnGroup}>
              {[
                { id: 'linear', label: 'Linear' },
                { id: 'circular', label: 'Circular' },
                { id: 'oscillatory', label: 'Oscillatory' },
                { id: 'combined', label: 'Combined (Linear + Circular)' },
              ].map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => setUserGuess(choice.id)}
                  style={userGuess === choice.id ? styles.pillActive : styles.pill}
                >
                  {choice.label}
                </button>
              ))}
            </div>
            {userGuess && (
              <p style={styles.observationNote}>
                <CheckCircle2
                  size={15}
                  style={{ flexShrink: 0, color: userGuess === activeExample.type ? '#059669' : '#d97706' }}
                />
                <span>
                  {userGuess === activeExample.type
                    ? `Correct! ${activeExample.name} exhibits ${activeExample.type} motion — ${activeExample.hint}`
                    : `Not quite! ${activeExample.name} is ${activeExample.type} motion because it ${activeExample.hint.toLowerCase()}`}
                </span>
              </p>
            )}
          </div>
        </>
      )}

      {/* ==================== BONUS MINI-GAME: PARALLAX & BROKEN SCALE ==================== */}
      {section === 'bonus' && <ParallaxScaleGame />}
    </div>
  );
}

const styles = {
  container: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '14px',
    padding: '16px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    color: '#0f172a',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
    flexWrap: 'wrap',
  },
  badge: {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: 700,
    color: '#047857',
    background: '#ecfdf5',
    border: '1px solid #a7f3d0',
    padding: '2px 8px',
    borderRadius: '999px',
    marginBottom: '4px',
  },
  title: {
    margin: 0,
    fontSize: '17px',
    fontWeight: 700,
    color: '#0f172a',
  },
  resetBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 11px',
    fontSize: '12px',
    fontWeight: 600,
    background: '#f8fafc',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    cursor: 'pointer',
    color: '#334155',
  },
  tabs: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '12px',
  },
  tab: {
    padding: '6px 11px',
    fontSize: '12px',
    fontWeight: 500,
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    background: '#f8fafc',
    color: '#475569',
    cursor: 'pointer',
  },
  tabActive: {
    padding: '6px 11px',
    fontSize: '12px',
    fontWeight: 700,
    borderRadius: '8px',
    border: '1px solid #10b981',
    background: '#ecfdf5',
    color: '#065f46',
    cursor: 'pointer',
  },
  controlsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '10px',
    marginBottom: '10px',
  },
  controlBox: {
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '10px 12px',
    marginBottom: '10px',
  },
  label: {
    display: 'block',
    fontSize: '12px',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '7px',
  },
  btnGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  pill: {
    padding: '5px 10px',
    fontSize: '12px',
    borderRadius: '7px',
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#334155',
    cursor: 'pointer',
  },
  pillActive: {
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: 600,
    borderRadius: '7px',
    border: '1px solid #10b981',
    background: '#ecfdf5',
    color: '#065f46',
    cursor: 'pointer',
  },
  primaryActionBtn: {
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: 600,
    borderRadius: '7px',
    border: '1px solid #0284c7',
    background: '#e0f2fe',
    color: '#0369a1',
    cursor: 'pointer',
  },
  disabledBtn: {
    padding: '5px 10px',
    fontSize: '12px',
    borderRadius: '7px',
    border: '1px solid #e2e8f0',
    background: '#f1f5f9',
    color: '#94a3b8',
    cursor: 'not-allowed',
  },
  stageWrapper: {
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    overflow: 'hidden',
    marginBottom: '10px',
  },
  svg: {
    width: '100%',
    maxHeight: '195px',
    height: 'auto',
    display: 'block',
  },
  metricRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '8px',
  },
  metricPill: {
    fontSize: '11.5px',
    fontWeight: 600,
    background: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    padding: '4px 8px',
    color: '#0f172a',
  },
  observationNote: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '8px',
    marginBottom: 0,
    padding: '8px 10px',
    fontSize: '12px',
    fontWeight: 500,
    background: '#ecfdf5',
    border: '1px solid #a7f3d0',
    borderRadius: '8px',
    color: '#065f46',
  },
};