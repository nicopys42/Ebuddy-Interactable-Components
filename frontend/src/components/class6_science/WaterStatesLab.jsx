import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles, Droplets, CloudRain, Wind, Flame } from 'lucide-react';

// Section 8.2: States of Water Properties
const WATER_STATES = [
  {
    id: 'solid',
    name: 'Ice (Solid)',
    shape: 'Fixed shape (keeps cube shape)',
    volume: 'Fixed volume',
    flow: 'Does not flow; rigid and hard',
    detail: 'In ice, water particles vibrate tightly in a fixed arrangement, giving it a definite shape and volume.',
  },
  {
    id: 'liquid',
    name: 'Water (Liquid)',
    shape: 'No fixed shape (takes container shape)',
    volume: 'Fixed volume',
    flow: 'Flows freely and spreads on a flat surface',
    detail: 'In liquid water, particles slide smoothly past each other—so it flows and takes the shape of the glass or plate, while keeping the same volume.',
  },
  {
    id: 'gas',
    name: 'Water Vapour (Gas)',
    shape: 'No fixed shape',
    volume: 'No fixed volume (spreads to fill space)',
    flow: 'Spreads rapidly in all directions in air',
    detail: 'In water vapour, particles move fast in all directions and spread throughout the surrounding air.',
  },
];

// Section 8.5: Water Cycle Stages (Activity 8.9)
const WATER_CYCLE_STAGES = [
  {
    id: 'evaporation',
    step: '1. Evaporation & Transpiration',
    title: 'Water Rises as Vapour',
    desc: 'Heat from the Sun warms oceans, rivers, and lakes, turning liquid water into invisible water vapour. Plants also release water vapour through transpiration.',
  },
  {
    id: 'condensation',
    step: '2. Condensation & Clouds',
    title: 'Vapour Cools into Cloud Droplets',
    desc: 'As warm air rises higher, it cools down. Water vapour condenses around tiny dust particles in the air to form millions of tiny water droplets that float together as clouds.',
  },
  {
    id: 'precipitation',
    step: '3. Precipitation (Rain / Snow)',
    title: 'Droplets Join & Fall to Earth',
    desc: 'Tiny cloud droplets merge into larger, heavier drops and fall back to Earth as rain (or as hail/snow in very cold regions).',
  },
  {
    id: 'collection',
    step: '4. Collection & Groundwater',
    title: 'Water Returns to Rivers & Seas',
    desc: 'Rainwater flows into streams, rivers, lakes, and oceans, and seeps into the soil to recharge groundwater—completing the continuous water cycle!',
  },
];

export default function WaterStatesLab({
  initialSection = '8.1',
  activeSection,
  onSectionChange,
  // 8.1 Optional voice-control props
  tumblerMode: externalTumblerMode,
  onTumblerModeChange,
  // 8.2 Optional voice-control props
  stateId: externalStateId,
  onStateChange,
  // 8.3 Optional voice-control props
  heatLevel: externalHeatLevel,
  onHeatLevelChange,
  coolPlateHeld: externalCoolPlateHeld,
  onCoolPlateChange,
  // 8.4 Optional voice-control props
  containerType: externalContainerType,
  onContainerTypeChange,
  sunlightOn: externalSunlightOn,
  onSunlightOnChange,
  windOn: externalWindOn,
  onWindOnChange,
  humidityHigh: externalHumidityHigh,
  onHumidityHighChange,
  // 8.5 Optional voice-control props
  cycleStageId: externalCycleStageId,
  onCycleStageChange,
} = {}) {
  const [internalSection, setInternalSection] = useState(initialSection);
  const section = activeSection ?? internalSection;
  const setSection = (nextSection) => {
    setInternalSection(nextSection);
    if (onSectionChange) onSectionChange(nextSection);
  };

  // Continuous animation clock for dynamic simulations
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => (t + 1) % 10000);
    }, 60);
    return () => clearInterval(interval);
  }, []);

  // 8.1 Condensation on Cold Tumbler (Activities 8.1 & 8.2)
  const [internalTumblerMode, setInternalTumblerMode] = useState('ice_water'); // 'room_water' | 'ice_water'
  const tumblerMode = externalTumblerMode ?? internalTumblerMode;
  const setTumblerMode = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(tumblerMode) : valOrFn;
    setInternalTumblerMode(next);
    if (onTumblerModeChange) onTumblerModeChange(next);
  };

  // 8.2 States of Water (Activities 8.3 & 8.4)
  const [internalStateId, setInternalStateId] = useState('solid');
  const stateId = externalStateId ?? internalStateId;
  const setStateId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(stateId) : valOrFn;
    setInternalStateId(next);
    if (onStateChange) onStateChange(next);
  };
  const activeWaterState = WATER_STATES.find((s) => s.id === stateId) || WATER_STATES[0];

  // 8.3 Changing States by Heating & Cooling (Activity 8.5)
  const [internalHeatLevel, setInternalHeatLevel] = useState(100);
  const heatLevel = externalHeatLevel ?? internalHeatLevel;
  const setHeatLevel = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(heatLevel) : valOrFn;
    setInternalHeatLevel(next);
    if (onHeatLevelChange) onHeatLevelChange(next);
  };

  const [internalCoolPlateHeld, setInternalCoolPlateHeld] = useState(true);
  const coolPlateHeld = externalCoolPlateHeld ?? internalCoolPlateHeld;
  const setCoolPlateHeld = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(coolPlateHeld) : valOrFn;
    setInternalCoolPlateHeld(next);
    if (onCoolPlateChange) onCoolPlateChange(next);
  };

  // 8.4 Factors Affecting Evaporation (Activities 8.6–8.8)
  const [internalContainerType, setInternalContainerType] = useState('plate'); // 'plate' | 'cap'
  const containerType = externalContainerType ?? internalContainerType;
  const setContainerType = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(containerType) : valOrFn;
    setInternalContainerType(next);
    if (onContainerTypeChange) onContainerTypeChange(next);
  };

  const [internalSunlightOn, setInternalSunlightOn] = useState(true);
  const sunlightOn = externalSunlightOn ?? internalSunlightOn;
  const setSunlightOn = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(sunlightOn) : valOrFn;
    setInternalSunlightOn(next);
    if (onSunlightOnChange) onSunlightOnChange(next);
  };

  const [internalWindOn, setInternalWindOn] = useState(true);
  const windOn = externalWindOn ?? internalWindOn;
  const setWindOn = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(windOn) : valOrFn;
    setInternalWindOn(next);
    if (onWindOnChange) onWindOnChange(next);
  };

  const [internalHumidityHigh, setInternalHumidityHigh] = useState(false);
  const humidityHigh = externalHumidityHigh ?? internalHumidityHigh;
  const setHumidityHigh = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(humidityHigh) : valOrFn;
    setInternalHumidityHigh(next);
    if (onHumidityHighChange) onHumidityHighChange(next);
  };

  // Calculate relative evaporation rate score (1 to 10)
  const evapScore = Math.max(
    1,
    Math.min(
      10,
      (containerType === 'plate' ? 4 : 1) +
        (sunlightOn ? 3 : 1) +
        (windOn ? 2 : 0) +
        (humidityHigh ? -2 : 1)
    )
  );

  // Dynamic remaining water level for Section 8.4 (cycles smoothly based on evapScore)
  const evapProgress = ((tick * (0.3 + evapScore * 0.14)) % 100) / 100;
  const remainingWaterRatio = Math.max(0.12, 1 - evapProgress * 0.88);

  // 8.5 Water Cycle (Activity 8.9)
  const [internalCycleStageId, setInternalCycleStageId] = useState('evaporation');
  const cycleStageId = externalCycleStageId ?? internalCycleStageId;
  const setCycleStageId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(cycleStageId) : valOrFn;
    setInternalCycleStageId(next);
    if (onCycleStageChange) onCycleStageChange(next);
  };
  const activeCycle = WATER_CYCLE_STAGES.find((c) => c.id === cycleStageId) || WATER_CYCLE_STAGES[0];

  const handleReset = () => {
    setTumblerMode('ice_water');
    setStateId('solid');
    setHeatLevel(100);
    setCoolPlateHeld(true);
    setContainerType('plate');
    setSunlightOn(true);
    setWindOn(true);
    setHumidityHigh(false);
    setCycleStageId('evaporation');
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 8 (Complete)</span>
          <h3 style={styles.title}>A Journey through States of Water — Interactive Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      {/* Section Tabs (8.1 – 8.5) */}
      <div style={styles.tabs}>
        {[
          { id: '8.1', label: '8.1 Evaporation & Condensation' },
          { id: '8.2', label: '8.2 Solid, Liquid & Gas' },
          { id: '8.3', label: '8.3 Heating & Cooling Cycles' },
          { id: '8.4', label: '8.4 Evaporation Speed Factors' },
          { id: '8.5', label: '8.5 Rain & Water Cycle' },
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

      {/* ==================== SECTION 8.1: DYNAMIC CONDENSATION ON COLD TUMBLER ==================== */}
      {section === '8.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Droplets size={13} style={{ verticalAlign: 'middle' }} /> Activity 8.2: Watch Air Water Vapour Condense on a Cold Tumbler:
            </label>
            <div style={styles.btnGroup}>
              <button
                type="button"
                onClick={() => setTumblerMode('room_water')}
                style={tumblerMode === 'room_water' ? styles.pillActive : styles.pill}
              >
                Steel Tumbler with Room-Temp Water
              </button>
              <button
                type="button"
                onClick={() => setTumblerMode('ice_water')}
                style={tumblerMode === 'ice_water' ? styles.pillActive : styles.primaryActionBtn}
              >
                Steel Tumbler with Cold Water + Ice Cubes
              </button>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 165" style={styles.svg}>
              <rect x="0" y="0" width="520" height="165" fill="#f8fafc" rx="10" />

              {/* Animated Invisible Air Vapour Particles Drifting Toward Tumbler */}
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const phase = ((tick * 1.4 + idx * 17) % 100) / 100;
                const isLeft = idx % 2 === 0;
                const startX = isLeft ? 75 : 445;
                const endX = isLeft ? 198 : 322;
                const x = startX + (endX - startX) * (tumblerMode === 'ice_water' ? phase : phase * 0.6);
                const baseY = 44 + Math.floor(idx / 2) * 26;
                const y = baseY + Math.sin(tick * 0.15 + idx) * 4;
                return (
                  <g key={idx}>
                    <circle
                      cx={x}
                      cy={y}
                      r={tumblerMode === 'ice_water' && phase > 0.85 ? 4.2 : 3}
                      fill="#38bdf8"
                      fillOpacity={0.35 + phase * 0.55}
                    />
                  </g>
                );
              })}

              {/* Steel Tumbler */}
              <rect x="205" y="32" width="110" height="90" rx="6" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
              <rect
                x="209"
                y="46"
                width="102"
                height="72"
                rx="4"
                fill={tumblerMode === 'ice_water' ? '#7dd3fc' : '#bae6fd'}
              />

              {/* Ice Cubes Floating Gently & Outer Droplets Growing + Sliding Downward */}
              {tumblerMode === 'ice_water' && (
                <>
                  <rect
                    x="222"
                    y={50 + Math.sin(tick * 0.1) * 2}
                    width="22"
                    height="18"
                    rx="3"
                    fill="#ffffff"
                    stroke="#0284c7"
                  />
                  <rect
                    x="256"
                    y={52 + Math.cos(tick * 0.1) * 2}
                    width="22"
                    height="18"
                    rx="3"
                    fill="#ffffff"
                    stroke="#0284c7"
                  />

                  {/* Dynamic Condensing & Sliding Water Droplets on Both Outer Walls (Falling Downward) */}
                  {[0, 1, 2, 3].map((dIdx) => {
                    const leftProgress = ((tick * 0.9 + dIdx * 25) % 100) / 100;
                    const rightProgress = ((tick * 0.9 + dIdx * 25 + 12) % 100) / 100;
                    const leftY = 42 + leftProgress * 72;
                    const rightY = 42 + rightProgress * 72;
                    const leftR = 2 + Math.sin(leftProgress * Math.PI) * 2.5;
                    const rightR = 2 + Math.sin(rightProgress * Math.PI) * 2.5;
                    return (
                      <g key={dIdx}>
                        <ellipse cx="201" cy={leftY} rx={leftR * 0.85} ry={leftR * 1.15} fill="#0284c7" />
                        <ellipse cx="319" cy={rightY} rx={rightR * 0.85} ry={rightR * 1.15} fill="#0284c7" />
                      </g>
                    );
                  })}

                  <text x="102" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">
                    Air water vapour cools &amp; condenses →
                  </text>
                  <text x="418" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">
                    ← Droplets grow &amp; slide down
                  </text>
                </>
              )}

              <text x="260" y="148" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {tumblerMode === 'ice_water'
                  ? 'Condensation in Action: Water vapour in air loses heat on the cold tumbler and forms liquid droplets!'
                  : 'Room-temp tumbler: Air vapour bounces off without condensing—outer wall stays dry.'}
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 8.2: DYNAMIC MOLECULAR MOTION ==================== */}
      {section === '8.2' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Select a State of Water to Watch Particle Arrangement &amp; Motion (Activity 8.4):</label>
            <div style={styles.btnGroup}>
              {WATER_STATES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStateId(s.id)}
                  style={stateId === s.id ? styles.pillActive : styles.pill}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />

              {/* Left Animated Particle Box */}
              <rect x="35" y="20" width="165" height="106" rx="8" fill="#ffffff" stroke="#cbd5e1" />
              {stateId === 'solid' && (
                <>
                  <rect x="75" y="38" width="84" height="72" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
                  {[0, 1, 2].map((row) =>
                    [0, 1, 2].map((col) => {
                      const jitterX = Math.sin(tick * 0.45 + row + col) * 1.4;
                      const jitterY = Math.cos(tick * 0.45 + row * 2 + col) * 1.4;
                      return (
                        <circle
                          key={`${row}-${col}`}
                          cx={93 + col * 24 + jitterX}
                          cy={54 + row * 20 + jitterY}
                          r="6"
                          fill="#0284c7"
                        />
                      );
                    })
                  )}
                </>
              )}

              {stateId === 'liquid' && (
                <>
                  <path d="M 42 74 Q 118 68, 193 74 L 193 120 L 42 120 Z" fill="#bae6fd" />
                  {Array.from({ length: 10 }).map((_, idx) => {
                    const cx = 56 + ((idx * 14 + Math.sin(tick * 0.1 + idx) * 8) % 126);
                    const cy = 84 + (idx % 3) * 12 + Math.cos(tick * 0.14 + idx) * 3;
                    return <circle key={idx} cx={cx} cy={cy} r="5.5" fill="#0284c7" />;
                  })}
                </>
              )}

              {stateId === 'gas' && (
                <>
                  {Array.from({ length: 9 }).map((_, idx) => {
                    const cx = 117 + Math.sin(tick * (0.09 + idx * 0.015) + idx * 1.3) * 64;
                    const cy = 73 + Math.cos(tick * (0.11 + idx * 0.012) + idx * 1.9) * 38;
                    return <circle key={idx} cx={cx} cy={cy} r="5" fill="#0ea5e9" fillOpacity="0.8" />;
                  })}
                </>
              )}

              {/* Right Property Breakdown */}
              <rect x="220" y="20" width="265" height="106" rx="8" fill="#ecfdf5" stroke="#a7f3d0" />
              <text x="234" y="46" fontSize="11.5" fontWeight="700" fill="#065f46">
                Shape: {activeWaterState.shape}
              </text>
              <text x="234" y="70" fontSize="11.5" fontWeight="700" fill="#065f46">
                Volume: {activeWaterState.volume}
              </text>
              <text x="234" y="94" fontSize="11.5" fontWeight="700" fill="#047857">
                Motion: {activeWaterState.flow}
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{activeWaterState.detail}</span>
          </p>
        </>
      )}

      {/* ==================== SECTION 8.3: DYNAMIC HEATING, BOILING & CONDENSING PLATE ==================== */}
      {section === '8.3' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Flame size={13} style={{ verticalAlign: 'middle' }} /> Adjust Temperature ({heatLevel} °C) &amp; Cool Steel Plate (Activity 8.5):
            </label>
            <input
              type="range"
              min="-10"
              max="105"
              value={heatLevel}
              onChange={(e) => setHeatLevel(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#059669' }}
            />
            <div style={styles.btnGroup}>
              {[
                { label: 'Freeze (−5 °C)', val: -5 },
                { label: 'Melt Ice (5 °C)', val: 5 },
                { label: 'Warm Water (65 °C)', val: 65 },
                { label: 'Boil Water (100 °C)', val: 100 },
              ].map((p) => (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => setHeatLevel(p.val)}
                  style={heatLevel === p.val ? styles.pillActive : styles.pill}
                >
                  {p.label}
                </button>
              ))}
              {heatLevel >= 85 && (
                <button
                  type="button"
                  onClick={() => setCoolPlateHeld((p) => !p)}
                  style={coolPlateHeld ? styles.pillActive : styles.primaryActionBtn}
                >
                  {coolPlateHeld ? 'Remove Cool Steel Plate' : 'Hold Cool Steel Plate Above Steam'}
                </button>
              )}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 165" style={styles.svg}>
              <rect x="0" y="0" width="520" height="165" fill="#f8fafc" rx="10" />

              {/* Cool Steel Plate with Animated Condensing & Dripping Droplets */}
              {heatLevel >= 85 && coolPlateHeld && (
                <>
                  <rect x="180" y="14" width="160" height="10" rx="4" fill="#64748b" />
                  {[215, 245, 275, 305].map((px, idx) => {
                    const dripPhase = ((tick * 1.3 + idx * 23) % 100) / 100;
                    const dropY = 27 + dripPhase * 52;
                    return (
                      <circle
                        key={px}
                        cx={px}
                        cy={dropY}
                        r={dripPhase < 0.25 ? 3.5 : 2.6}
                        fill="#0284c7"
                      />
                    );
                  })}
                  <text x="415" y="23" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">
                    ← Steam condenses &amp; drips back!
                  </text>
                </>
              )}

              {/* Beaker */}
              <rect x="200" y="54" width="120" height="72" rx="6" fill="#ffffff" stroke="#475569" strokeWidth="2" />

              {heatLevel <= 0 ? (
                <rect x="206" y="74" width="108" height="48" rx="4" fill="#bae6fd" stroke="#0284c7" />
              ) : (
                <>
                  <rect x="206" y="80" width="108" height="42" rx="3" fill="#38bdf8" />
                  {/* Animated Boiling Bubbles inside Water */}
                  {heatLevel >= 80 &&
                    [225, 248, 272, 295].map((bx, idx) => {
                      const bPhase = ((tick * 1.8 + idx * 25) % 100) / 100;
                      return (
                        <circle
                          key={bx}
                          cx={bx}
                          cy={118 - bPhase * 34}
                          r="3.2"
                          fill="#ffffff"
                          fillOpacity="0.85"
                        />
                      );
                    })}
                </>
              )}

              {/* Animated Rising Steam / Vapour Puffs */}
              {heatLevel >= 55 &&
                [225, 248, 272, 295].map((sx, idx) => {
                  const sPhase = ((tick * 1.5 + idx * 24) % 100) / 100;
                  const topLimit = heatLevel >= 85 && coolPlateHeld ? 28 : 16;
                  const sy = 76 - sPhase * (76 - topLimit);
                  return (
                    <circle
                      key={sx}
                      cx={sx + Math.sin(tick * 0.15 + idx) * 4}
                      cy={sy}
                      r={3 + sPhase * 3}
                      fill="#94a3b8"
                      fillOpacity={0.75 - sPhase * 0.55}
                    />
                  );
                })}

              {/* Burner Glow when Heating */}
              {heatLevel >= 40 && (
                <ellipse
                  cx="260"
                  cy="131"
                  rx={28 + Math.sin(tick * 0.3) * 3}
                  ry="4"
                  fill="#f97316"
                />
              )}

              <text x="260" y="152" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {heatLevel <= 0
                  ? 'Freezing (0 °C and below): Liquid water freezes into solid ice.'
                  : heatLevel < 100
                  ? `Liquid State (${heatLevel} °C): Water warms up and slowly evaporates from the surface.`
                  : coolPlateHeld
                  ? 'Boiling + Condensation: Rising steam cools on the steel plate and drips back as liquid water!'
                  : 'Boiling (100 °C): Vigorous bubbles form throughout as water turns into steam.'}
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 8.4: DYNAMIC EVAPORATION SPEED FACTORS ==================== */}
      {section === '8.4' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Wind size={13} style={{ verticalAlign: 'middle' }} /> Toggle Conditions &amp; Watch Drying Speed (Activities 8.6 – 8.8):
              </label>
              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setContainerType((c) => (c === 'plate' ? 'cap' : 'plate'))}
                  style={containerType === 'plate' ? styles.pillActive : styles.pill}
                >
                  Surface Area: {containerType === 'plate' ? 'Wide Plate (Large)' : 'Bottle Cap (Small)'}
                </button>
                <button
                  type="button"
                  onClick={() => setSunlightOn((s) => !s)}
                  style={sunlightOn ? styles.pillActive : styles.pill}
                >
                  Temperature: {sunlightOn ? 'Warm Sunlight' : 'Cool Shade'}
                </button>
                <button
                  type="button"
                  onClick={() => setWindOn((w) => !w)}
                  style={windOn ? styles.pillActive : styles.pill}
                >
                  Air Movement: {windOn ? 'Windy / Fan ON' : 'Still Air'}
                </button>
                <button
                  type="button"
                  onClick={() => setHumidityHigh((h) => !h)}
                  style={!humidityHigh ? styles.pillActive : styles.pill}
                >
                  Humidity: {humidityHigh ? 'High (Rainy Day)' : 'Low (Dry Air)'}
                </button>
              </div>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />

              {/* Animated Sun Rays when Sunlight ON */}
              {sunlightOn && (
                <g>
                  <circle cx="52" cy="30" r="14" fill="#facc15" />
                  <line x1="72" y1="36" x2="115" y2="58" stroke="#facc15" strokeWidth="2" strokeDasharray="4 3" />
                </g>
              )}

              {/* Animated Wind Streaks when Wind ON */}
              {windOn &&
                [48, 64].map((wy, idx) => {
                  const wx = 40 + ((tick * 4 + idx * 45) % 210);
                  return (
                    <line
                      key={wy}
                      x1={wx}
                      y1={wy}
                      x2={wx + 28}
                      y2={wy}
                      stroke="#38bdf8"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  );
                })}

              {/* Animated Rising Vapour Particles Proportional to evapScore */}
              {Array.from({ length: Math.max(2, Math.ceil(evapScore / 2)) }).map((_, idx) => {
                const vPhase = ((tick * (0.7 + evapScore * 0.16) + idx * 21) % 100) / 100;
                const vx = containerType === 'plate' ? 105 + idx * 28 : 155 + (idx % 2) * 18;
                const vy = 90 - vPhase * 58;
                return (
                  <circle
                    key={idx}
                    cx={vx + Math.sin(tick * 0.15 + idx) * 3}
                    cy={vy}
                    r="3.2"
                    fill="#0284c7"
                    fillOpacity={0.8 - vPhase * 0.65}
                  />
                );
              })}

              {/* Container with Dynamically Shrinking Water Level */}
              {containerType === 'plate' ? (
                <>
                  <ellipse cx="165" cy="102" rx="95" ry="15" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
                  <ellipse
                    cx="165"
                    cy="101"
                    rx={88 * remainingWaterRatio}
                    ry={12 * remainingWaterRatio}
                    fill="#38bdf8"
                  />
                  <text x="165" y="134" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">
                    Wide Plate (Large Surface Area)
                  </text>
                </>
              ) : (
                <>
                  <rect x="145" y="80" width="40" height="26" rx="4" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
                  <rect
                    x="147"
                    y={104 - 22 * remainingWaterRatio}
                    width="36"
                    height={22 * remainingWaterRatio}
                    rx="2"
                    fill="#38bdf8"
                  />
                  <text x="165" y="134" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">
                    Bottle Cap (Small Surface Area)
                  </text>
                </>
              )}

              {/* Evaporation Speed Meter */}
              <rect x="295" y="34" width="190" height="82" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
              <text x="390" y="58" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#065f46">
                Evaporation Speed: {evapScore} / 10
              </text>
              <text x="390" y="82" textAnchor="middle" fontSize="12" fontWeight="800" fill={evapScore >= 7 ? '#059669' : '#d97706'}>
                {evapScore >= 7 ? 'FAST EVAPORATION!' : evapScore >= 4 ? 'MODERATE SPEED' : 'SLOW EVAPORATION'}
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              <strong>Cooling Effect:</strong> Evaporation absorbs heat from its surroundings—that is why water stays cool in an earthen pot (<em>matka</em>) and why sweating or hand sanitiser cools your skin!
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 8.5: DYNAMIC WATER CYCLE ==================== */}
      {section === '8.5' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <CloudRain size={13} style={{ verticalAlign: 'middle' }} /> Trace the Continuous Water Cycle (Activity 8.9):
            </label>
            <div style={styles.btnGroup}>
              {WATER_CYCLE_STAGES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setCycleStageId(st.id)}
                  style={cycleStageId === st.id ? styles.pillActive : styles.pill}
                >
                  {st.step}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 160" style={styles.svg}>
              <rect x="0" y="0" width="520" height="160" fill="#f0f9ff" rx="10" />

              {/* Pulsing Sun */}
              <circle cx="72" cy="36" r={18 + Math.sin(tick * 0.15) * 2} fill="#facc15" />

              {/* Gently Drifting Cloud */}
              {(() => {
                const cloudDrift = Math.sin(tick * 0.05) * 14;
                const cloudFill =
                  cycleStageId === 'condensation' || cycleStageId === 'precipitation' ? '#64748b' : '#cbd5e1';
                return (
                  <g transform={`translate(${cloudDrift}, 0)`}>
                    <circle cx="255" cy="40" r="18" fill={cloudFill} />
                    <circle cx="280" cy="34" r="22" fill={cloudFill} />
                    <circle cx="306" cy="40" r="18" fill={cloudFill} />
                  </g>
                );
              })()}

              {/* Mountain & Ocean */}
              <polygon points="355,126 425,52 495,126" fill="#94a3b8" />
              <rect x="25" y="108" width="215" height="22" rx="4" fill="#0284c7" />

              {/* Animated Rising Evaporation Droplets */}
              {[95, 135, 175].map((ex, idx) => {
                const ePhase = ((tick * 1.4 + idx * 30) % 100) / 100;
                return (
                  <circle
                    key={ex}
                    cx={ex + Math.sin(tick * 0.1 + idx) * 4}
                    cy={104 - ePhase * 54}
                    r={cycleStageId === 'evaporation' ? 3.8 : 2.4}
                    fill="#0284c7"
                    fillOpacity={0.85 - ePhase * 0.65}
                  />
                );
              })}

              {/* Animated Falling Raindrops */}
              {[258, 278, 298, 318].map((rx, idx) => {
                const rPhase = ((tick * 2.1 + idx * 22) % 100) / 100;
                const ry = 60 + rPhase * 52;
                return (
                  <line
                    key={rx}
                    x1={rx}
                    y1={ry}
                    x2={rx - 3}
                    y2={ry + 8}
                    stroke="#2563eb"
                    strokeWidth={cycleStageId === 'precipitation' ? 2.5 : 1.4}
                    strokeOpacity={cycleStageId === 'precipitation' ? 0.95 : 0.45}
                  />
                );
              })}

              {/* Animated River Runoff Returning to Ocean */}
              {[0, 1, 2].map((fIdx) => {
                const fPhase = ((tick * 1.5 + fIdx * 33) % 100) / 100;
                const fx = 365 - fPhase * 125;
                return (
                  <circle
                    key={fIdx}
                    cx={fx}
                    cy="118"
                    r={cycleStageId === 'collection' ? 4 : 2.5}
                    fill="#0369a1"
                  />
                );
              })}

              <text x="260" y="148" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {activeCycle.title}: Water circulates continuously between Earth&apos;s surface and the atmosphere!
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{activeCycle.desc}</span>
          </p>
        </>
      )}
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