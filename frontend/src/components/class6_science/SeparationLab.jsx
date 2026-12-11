import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles, Wind, Magnet, Filter, Flame, Layers } from 'lucide-react';

// Section 9.1: Grain Separation Methods
const GRAIN_METHODS = [
  {
    id: 'handpicking',
    name: 'Handpicking (Act. 9.1)',
    principle: 'Difference in size, colour, and shape when impurities are present in small quantities.',
    example: 'Removing small stones and insects from rice, wheat, or pulses before cooking.',
  },
  {
    id: 'threshing',
    name: 'Threshing',
    principle: 'Mechanical beating or shaking loosens dry grains from harvested crop stalks.',
    example: 'Beating bundles of harvested paddy or wheat stalks on a hard surface or using threshing machines.',
  },
  {
    id: 'winnowing',
    name: 'Winnowing',
    principle: 'Wind or blowing air carries away lighter husk (chaff) further than heavier grains.',
    example: 'Farmers dropping threshed grain-and-husk mixture from a height in a steady breeze.',
  },
];

// Section 9.5: Multi-Step Mixture Separation (Iron + Sand + Salt)
const MULTI_STEPS = [
  {
    step: 0,
    title: 'Initial Mixture: Iron Filings + Sand + Salt',
    actionLabel: 'Step 1: Use a Magnet (Remove Iron)',
    detail: 'All three solids are mixed together. Start by separating the magnetic component.',
  },
  {
    step: 1,
    title: 'Step 1 Complete: Iron Filings Separated!',
    actionLabel: 'Step 2: Add Water & Filter (Remove Sand)',
    detail: 'The magnet pulled out all iron filings. Next, add water so salt dissolves while sand stays insoluble, then filter.',
  },
  {
    step: 2,
    title: 'Step 2 Complete: Sand Caught on Filter Paper!',
    actionLabel: 'Step 3: Evaporate Filtrate (Recover Salt)',
    detail: 'Sand remained as residue on the filter paper; salty water passed through as clear filtrate.',
  },
  {
    step: 3,
    title: 'All 3 Components Separated Cleanly!',
    actionLabel: 'Restart Mixture Challenge',
    detail: 'Heating evaporated the water, leaving pure white salt crystals behind—Iron, Sand, and Salt are all separated!',
  },
];

export default function SeparationLab({
  initialSection = '9.1',
  activeSection,
  onSectionChange,
  // 9.1 Optional voice-control props
  grainMethodId: externalGrainMethodId,
  onGrainMethodChange,
  winnowWind: externalWinnowWind,
  onWinnowWindChange,
  pickedStones: externalPickedStones,
  onPickedStonesChange,
  // 9.2 Optional voice-control props
  sieveActive: externalSieveActive,
  onSieveActiveChange,
  magnetSwept: externalMagnetSwept,
  onMagnetSweptChange,
  // 9.3 Optional voice-control props
  liquidStage: externalLiquidStage,
  onLiquidStageChange,
  // 9.4 Optional voice-control props
  evapHeating: externalEvapHeating,
  onEvapHeatingChange,
  churningActive: externalChurningActive,
  onChurningActiveChange,
  // 9.5 Optional voice-control props
  multiStepIdx: externalMultiStepIdx,
  onMultiStepChange,
} = {}) {
  const [internalSection, setInternalSection] = useState(initialSection);
  const section = activeSection ?? internalSection;
  const setSection = (nextSection) => {
    setInternalSection(nextSection);
    if (onSectionChange) onSectionChange(nextSection);
  };

  // Continuous animation clock
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => (t + 1) % 10000), 60);
    return () => clearInterval(timer);
  }, []);

  // 9.1 Handpicking, Threshing & Winnowing
  const [internalGrainMethodId, setInternalGrainMethodId] = useState('winnowing');
  const grainMethodId = externalGrainMethodId ?? internalGrainMethodId;
  const setGrainMethodId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(grainMethodId) : valOrFn;
    setInternalGrainMethodId(next);
    if (onGrainMethodChange) onGrainMethodChange(next);
  };

  const [internalWinnowWind, setInternalWinnowWind] = useState(7);
  const winnowWind = externalWinnowWind ?? internalWinnowWind;
  const setWinnowWind = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(winnowWind) : valOrFn;
    setInternalWinnowWind(next);
    if (onWinnowWindChange) onWinnowWindChange(next);
  };

  const [internalPickedStones, setInternalPickedStones] = useState([false, false, false, false]);
  const pickedStones = externalPickedStones ?? internalPickedStones;
  const setPickedStones = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(pickedStones) : valOrFn;
    setInternalPickedStones(next);
    if (onPickedStonesChange) onPickedStonesChange(next);
  };

  const activeGrainMethod = GRAIN_METHODS.find((m) => m.id === grainMethodId) || GRAIN_METHODS[0];

  // 9.2 Sieving & Magnetic Separation
  const [internalSieveActive, setInternalSieveActive] = useState(true);
  const sieveActive = externalSieveActive ?? internalSieveActive;
  const setSieveActive = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(sieveActive) : valOrFn;
    setInternalSieveActive(next);
    if (onSieveActiveChange) onSieveActiveChange(next);
  };

  const [internalMagnetSwept, setInternalMagnetSwept] = useState(false);
  const magnetSwept = externalMagnetSwept ?? internalMagnetSwept;
  const setMagnetSwept = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(magnetSwept) : valOrFn;
    setInternalMagnetSwept(next);
    if (onMagnetSweptChange) onMagnetSweptChange(next);
  };

  // 9.3 Sedimentation, Decantation & Filtration
  const [internalLiquidStage, setInternalLiquidStage] = useState('sedimentation');
  const liquidStage = externalLiquidStage ?? internalLiquidStage;
  const setLiquidStage = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(liquidStage) : valOrFn;
    setInternalLiquidStage(next);
    if (onLiquidStageChange) onLiquidStageChange(next);
  };

  // 9.4 Evaporation & Churning
  const [internalEvapHeating, setInternalEvapHeating] = useState(true);
  const evapHeating = externalEvapHeating ?? internalEvapHeating;
  const setEvapHeating = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(evapHeating) : valOrFn;
    setInternalEvapHeating(next);
    if (onEvapHeatingChange) onEvapHeatingChange(next);
  };

  const [internalChurningActive, setInternalChurningActive] = useState(true);
  const churningActive = externalChurningActive ?? internalChurningActive;
  const setChurningActive = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(churningActive) : valOrFn;
    setInternalChurningActive(next);
    if (onChurningActiveChange) onChurningActiveChange(next);
  };

  // 9.5 Multi-Step Mixture Solver
  const [internalMultiStepIdx, setInternalMultiStepIdx] = useState(0);
  const multiStepIdx = externalMultiStepIdx ?? internalMultiStepIdx;
  const setMultiStepIdx = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(multiStepIdx) : valOrFn;
    setInternalMultiStepIdx(next);
    if (onMultiStepChange) onMultiStepChange(next);
  };
  const currentMultiStep = MULTI_STEPS[multiStepIdx] || MULTI_STEPS[0];

  const handleReset = () => {
    setGrainMethodId('winnowing');
    setWinnowWind(7);
    setPickedStones([false, false, false, false]);
    setSieveActive(true);
    setMagnetSwept(false);
    setLiquidStage('sedimentation');
    setEvapHeating(true);
    setChurningActive(true);
    setMultiStepIdx(0);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 9 (Complete)</span>
          <h3 style={styles.title}>Methods of Separation in Everyday Life — Interactive Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      {/* Section Tabs (9.1 – 9.5) */}
      <div style={styles.tabs}>
        {[
          { id: '9.1', label: '9.1 Handpicking, Threshing & Winnowing' },
          { id: '9.2', label: '9.2 Sieving & Magnetic Separation' },
          { id: '9.3', label: '9.3 Sedimentation & Filtration' },
          { id: '9.4', label: '9.4 Evaporation & Churning' },
          { id: '9.5', label: '9.5 Multi-Step Mixture Solver' },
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

      {/* ==================== SECTION 9.1: HANDPICKING, THRESHING & WINNOWING ==================== */}
      {section === '9.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Wind size={13} style={{ verticalAlign: 'middle' }} /> Choose Grain Separation Method (Activity 9.1):
            </label>
            <div style={styles.btnGroup}>
              {GRAIN_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setGrainMethodId(m.id)}
                  style={grainMethodId === m.id ? styles.pillActive : styles.pill}
                >
                  {m.name}
                </button>
              ))}
            </div>

            {grainMethodId === 'winnowing' && (
              <div style={{ marginTop: '8px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#334155' }}>
                  Wind Speed: {winnowWind} / 10 (Adjust breeze to separate lighter husk from heavier grain)
                </span>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={winnowWind}
                  onChange={(e) => setWinnowWind(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#059669' }}
                />
              </div>
            )}

            {grainMethodId === 'handpicking' && (
              <div style={{ marginTop: '8px' }} className="btn-row">
                <button
                  type="button"
                  onClick={() => setPickedStones([true, true, true, true])}
                  style={styles.primaryActionBtn}
                >
                  Pick Out All 4 Stones ({pickedStones.filter(Boolean).length}/4 Removed)
                </button>
              </div>
            )}
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 160" style={styles.svg}>
              <rect x="0" y="0" width="520" height="160" fill="#f8fafc" rx="10" />

              {grainMethodId === 'handpicking' && (
                <>
                  <ellipse cx="260" cy="82" rx="155" ry="52" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
                  {Array.from({ length: 24 }).map((_, idx) => {
                    const gx = 155 + (idx % 8) * 28 + (idx % 2) * 5;
                    const gy = 62 + Math.floor(idx / 8) * 18;
                    return <ellipse key={idx} cx={gx} cy={gy} rx="4" ry="2" fill="#fef3c7" stroke="#d97706" strokeWidth="0.6" />;
                  })}
                  {[
                    [195, 72],
                    [245, 92],
                    [295, 68],
                    [325, 88],
                  ].map(([sx, sy], idx) => (
                    <g
                      key={idx}
                      onClick={() =>
                        setPickedStones((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                      }
                      style={{ cursor: 'pointer' }}
                    >
                      {!pickedStones[idx] ? (
                        <circle cx={sx} cy={sy} r="7.5" fill="#475569" stroke="#1e293b" strokeWidth="1.2" />
                      ) : (
                        <circle cx={455} cy={52 + idx * 20} r="6.5" fill="#64748b" />
                      )}
                    </g>
                  ))}
                  <text x="455" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
                    Picked Stones
                  </text>
                  <text x="260" y="148" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                    Click any dark stone on the plate (or button above) to handpick impurities from clean grains!
                  </text>
                </>
              )}

              {grainMethodId === 'threshing' && (
                <>
                  <rect x="225" y="102" width="110" height="28" rx="6" fill="#64748b" />
                  {(() => {
                    const swingAngle = Math.sin(tick * 0.28) * 32;
                    return (
                      <g transform={`translate(175, 95) rotate(${swingAngle})`}>
                        <line x1="0" y1="0" x2="88" y2="-28" stroke="#ca8a04" strokeWidth="6" strokeLinecap="round" />
                        <ellipse cx="95" cy="-30" rx="16" ry="7" fill="#eab308" />
                      </g>
                    );
                  })()}
                  {[0, 1, 2, 3, 4, 5].map((gIdx) => {
                    const phase = ((tick * 1.6 + gIdx * 17) % 100) / 100;
                    const gx = 285 + gIdx * 18;
                    const gy = 88 + phase * 36;
                    return <ellipse key={gIdx} cx={gx} cy={gy} rx="3.5" ry="2" fill="#d97706" />;
                  })}
                  <text x="260" y="148" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                    Threshing: Beating dry harvested stalks loosens and detaches the edible grains!
                  </text>
                </>
              )}

              {grainMethodId === 'winnowing' && (
                <>
                  {winnowWind > 0 &&
                    [42, 66, 90].map((wy, idx) => {
                      const wx = 30 + ((tick * (1.2 + winnowWind * 0.45) + idx * 55) % 360);
                      return (
                        <line
                          key={wy}
                          x1={wx}
                          y1={wy}
                          x2={wx + 32}
                          y2={wy}
                          stroke="#38bdf8"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      );
                    })}

                  <path d="M 120 26 L 165 34 L 155 46 L 120 40 Z" fill="#d97706" />

                  {[0, 1, 2, 3, 4, 5].map((idx) => {
                    const phase = ((tick * 1.5 + idx * 16) % 100) / 100;
                    const grainX = 162 + Math.sin(idx) * 6 + phase * (winnowWind * 1.4);
                    const grainY = 44 + phase * 76;
                    const huskX = 165 + phase * (winnowWind * 24);
                    const huskY = 44 + phase * 72;
                    return (
                      <g key={idx}>
                        <circle cx={grainX} cy={grainY} r="3" fill="#b45309" />
                        <ellipse cx={huskX} cy={huskY} rx="4" ry="1.8" fill="#fde047" stroke="#ca8a04" strokeWidth="0.6" />
                      </g>
                    );
                  })}

                  <path d="M 135 126 Q 168 96, 200 126 Z" fill="#d97706" />
                  <text x="168" y="138" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400e">
                    Heavy Grain Heap
                  </text>

                  {winnowWind >= 3 && (
                    <>
                      <path
                        d={`M ${245 + winnowWind * 11} 126 Q ${280 + winnowWind * 11} 104, ${315 + winnowWind * 11} 126 Z`}
                        fill="#fef08a"
                        stroke="#eab308"
                      />
                      <text
                        x={280 + winnowWind * 11}
                        y="138"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fill="#a16207"
                      >
                        Lighter Husk Heap
                      </text>
                    </>
                  )}
                </>
              )}
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              <strong>Principle:</strong> {activeGrainMethod.principle} <em>Example:</em> {activeGrainMethod.example}
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 9.2: SIEVING & MAGNETIC SEPARATION ==================== */}
      {section === '9.2' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Layers size={13} style={{ verticalAlign: 'middle' }} /> 1. Sieving (Difference in Particle Size — Act. 9.2):
              </label>
              <button
                type="button"
                onClick={() => setSieveActive((s) => !s)}
                style={sieveActive ? styles.pillActive : styles.primaryActionBtn}
              >
                {sieveActive ? 'Shaking Sieve (Passing Fine Flour)' : 'Start Shaking Sieve'}
              </button>
              <svg viewBox="0 0 240 120" style={styles.svg}>
                <rect x="0" y="0" width="240" height="120" fill="#f8fafc" rx="8" />
                {(() => {
                  const shakeX = sieveActive ? Math.sin(tick * 0.45) * 8 : 0;
                  return (
                    <g transform={`translate(${shakeX}, 0)`}>
                      <rect x="65" y="32" width="110" height="22" rx="4" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
                      <line x1="68" y1="52" x2="172" y2="52" stroke="#334155" strokeWidth="2" strokeDasharray="3 2" />
                      {[85, 108, 132, 152].map((px) => (
                        <circle key={px} cx={px} cy="45" r="4.5" fill="#92400e" />
                      ))}
                    </g>
                  );
                })()}
                {sieveActive &&
                  [85, 105, 125, 145, 160].map((fx, idx) => {
                    const phase = ((tick * 1.7 + idx * 20) % 100) / 100;
                    return <circle key={fx} cx={fx} cy={56 + phase * 42} r="1.8" fill="#cbd5e1" />;
                  })}
                <path d="M 75 104 Q 120 82, 165 104 Z" fill="#f1f5f9" stroke="#cbd5e1" />
                <text x="120" y="115" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                  Fine flour passes through; coarse bran stays on top
                </text>
              </svg>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Magnet size={13} style={{ verticalAlign: 'middle' }} /> 2. Magnetic Separation (Activity 9.6):
              </label>
              <button
                type="button"
                onClick={() => setMagnetSwept((m) => !m)}
                style={magnetSwept ? styles.pillActive : styles.primaryActionBtn}
              >
                {magnetSwept ? 'Return Magnet to Rest' : 'Move Magnet Over Sawdust + Iron Nails'}
              </button>
              <svg viewBox="0 0 240 120" style={styles.svg}>
                <rect x="0" y="0" width="240" height="120" fill="#f8fafc" rx="8" />
                <path d="M 55 104 Q 120 74, 185 104 Z" fill="#fde68a" stroke="#d97706" />
                <g
                  transform={`translate(120, ${magnetSwept ? 36 + Math.sin(tick * 0.15) * 2 : 22})`}
                  style={{ transition: 'transform 0.45s ease' }}
                >
                  <rect x="-32" y="-10" width="32" height="16" fill="#dc2626" rx="3" />
                  <rect x="0" y="-10" width="32" height="16" fill="#2563eb" rx="3" />
                  <text x="-16" y="2" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffffff">
                    N
                  </text>
                  <text x="16" y="2" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffffff">
                    S
                  </text>
                </g>
                {[-18, -6, 6, 18].map((offset, idx) => (
                  <rect
                    key={idx}
                    x={120 + offset - 2}
                    y={magnetSwept ? 44 : 88 + (idx % 2) * 5}
                    width="4"
                    height="11"
                    rx="1"
                    fill="#334155"
                    style={{ transition: 'all 0.45s ease' }}
                  />
                ))}
                <text x="120" y="115" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                  {magnetSwept ? 'Magnetic iron clings to magnet; sawdust stays!' : 'Click button to attract iron pieces'}
                </text>
              </svg>
            </div>
          </div>
        </>
      )}

      {/* ==================== SECTION 9.3: SEDIMENTATION, DECANTATION & FILTRATION ==================== */}
      {section === '9.3' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Filter size={13} style={{ verticalAlign: 'middle' }} /> Separating Insoluble Solids from Water (Activities 9.3 &amp; 9.4):
            </label>
            <div style={styles.btnGroup}>
              {[
                { id: 'stirred', label: '1. Stirred Muddy Water' },
                { id: 'sedimentation', label: '2. Sedimentation (Let Settle)' },
                { id: 'decantation', label: '3. Decantation (Pour Clear Water)' },
                { id: 'filtration', label: '4. Filtration (Filter Paper Funnel)' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setLiquidStage(st.id)}
                  style={liquidStage === st.id ? styles.pillActive : styles.pill}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 160" style={styles.svg}>
              <rect x="0" y="0" width="520" height="160" fill="#f8fafc" rx="10" />

              {liquidStage === 'stirred' && (
                <>
                  <rect x="205" y="34" width="110" height="92" rx="6" fill="#d97706" fillOpacity="0.45" stroke="#475569" strokeWidth="2" />
                  {Array.from({ length: 14 }).map((_, idx) => {
                    const cx = 220 + ((idx * 17 + Math.sin(tick * 0.16 + idx) * 14) % 82);
                    const cy = 46 + ((idx * 13 + Math.cos(tick * 0.14 + idx) * 12) % 72);
                    return <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#78350f" />;
                  })}
                  <text x="260" y="146" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                    Mud/sand particles are suspended evenly throughout the stirred water.
                  </text>
                </>
              )}

              {liquidStage === 'sedimentation' && (
                <>
                  <rect x="205" y="34" width="110" height="92" rx="6" fill="#bae6fd" stroke="#475569" strokeWidth="2" />
                  <rect x="207" y="106" width="106" height="18" rx="3" fill="#92400e" />
                  {[225, 248, 272, 295].map((sx, idx) => {
                    const phase = ((tick * 0.8 + idx * 25) % 100) / 100;
                    return <circle key={sx} cx={sx} cy={55 + phase * 48} r="2.8" fill="#78350f" />;
                  })}
                  <text x="260" y="146" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                    Sedimentation: Heavier insoluble particles settle at the bottom as sediment!
                  </text>
                </>
              )}

              {liquidStage === 'decantation' && (
                <>
                  <g transform="translate(175, 68) rotate(32)">
                    <rect x="-38" y="-42" width="76" height="84" rx="5" fill="#e0f2fe" stroke="#475569" strokeWidth="2" />
                    <rect x="-36" y="24" width="72" height="16" fill="#92400e" />
                  </g>
                  <path
                    d="M 218 66 Q 252 72, 268 106"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="4"
                    strokeDasharray="6 4"
                    strokeDashoffset={-tick * 2}
                  />
                  <rect x="245" y="74" width="84" height="56" rx="5" fill="#ffffff" stroke="#475569" strokeWidth="2" />
                  <rect x="247" y="96" width="80" height="32" rx="3" fill="#7dd3fc" />
                  <text x="260" y="148" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                    Decantation: Gently pouring out the clear upper liquid without disturbing settled sediment.
                  </text>
                </>
              )}

              {liquidStage === 'filtration' && (
                <>
                  <polygon points="215,30 305,30 268,78 252,78" fill="#ffffff" stroke="#475569" strokeWidth="2" />
                  <path d="M 236 52 L 284 52 L 268 74 L 252 74 Z" fill="#92400e" />
                  <text x="145" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400e">
                    Residue (Mud/Tea leaves) →
                  </text>
                  {[0, 1].map((dIdx) => {
                    const phase = ((tick * 1.8 + dIdx * 50) % 100) / 100;
                    return <circle key={dIdx} cx="260" cy={82 + phase * 32} r="3" fill="#0284c7" />;
                  })}
                  <rect x="225" y="96" width="70" height="36" rx="4" fill="#e0f2fe" stroke="#475569" strokeWidth="1.5" />
                  <text x="372" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">
                    ← Clear Filtrate passes pores
                  </text>
                  <text x="260" y="148" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                    Filtration: Fine pores in filter paper trap tiny solid particles that decantation misses!
                  </text>
                </>
              )}
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 9.4: EVAPORATION & CHURNING ==================== */}
      {section === '9.4' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Flame size={13} style={{ verticalAlign: 'middle' }} /> 1. Evaporation: Salt from Water (Act. 9.5):
              </label>
              <button
                type="button"
                onClick={() => setEvapHeating((h) => !h)}
                style={evapHeating ? styles.pillActive : styles.primaryActionBtn}
              >
                {evapHeating ? 'Burner ON (Evaporating Water)' : 'Turn Burner ON'}
              </button>
              <svg viewBox="0 0 240 120" style={styles.svg}>
                <rect x="0" y="0" width="240" height="120" fill="#f8fafc" rx="8" />
                <ellipse cx="120" cy="78" rx="56" ry="14" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
                {evapHeating ? (
                  <>
                    {[96, 108, 120, 132, 144].map((sx) => (
                      <rect key={sx} x={sx - 3} y="73" width="6" height="5" fill="#ffffff" stroke="#94a3b8" />
                    ))}
                    {[102, 120, 138].map((vx, idx) => {
                      const phase = ((tick * 1.6 + idx * 30) % 100) / 100;
                      return (
                        <circle
                          key={vx}
                          cx={vx + Math.sin(tick * 0.15 + idx) * 3}
                          cy={68 - phase * 44}
                          r="3"
                          fill="#94a3b8"
                          fillOpacity={0.8 - phase * 0.6}
                        />
                      );
                    })}
                    <ellipse cx="120" cy="98" rx="22" ry="4" fill="#f97316" />
                  </>
                ) : (
                  <ellipse cx="120" cy="76" rx="48" ry="10" fill="#7dd3fc" />
                )}
                <text x="120" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                  {evapHeating ? 'Water evaporates; white salt stays!' : 'Dissolved salt-water solution'}
                </text>
              </svg>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>2. Churning (Butter from Curd/Cream):</label>
              <button
                type="button"
                onClick={() => setChurningActive((c) => !c)}
                style={churningActive ? styles.pillActive : styles.primaryActionBtn}
              >
                {churningActive ? 'Churning Active (Mathani Spinning)' : 'Start Churning'}
              </button>
              <svg viewBox="0 0 240 120" style={styles.svg}>
                <rect x="0" y="0" width="240" height="120" fill="#f8fafc" rx="8" />
                <rect x="82" y="42" width="76" height="56" rx="8" fill="#f1f5f9" stroke="#475569" strokeWidth="1.5" />
                {churningActive && (
                  <rect x="85" y="46" width="70" height="12" rx="4" fill="#fef08a" stroke="#eab308" />
                )}
                {(() => {
                  const spinShift = churningActive ? Math.sin(tick * 0.5) * 6 : 0;
                  return (
                    <g transform={`translate(${120 + spinShift}, 0)`}>
                      <line x1="0" y1="18" x2="0" y2="86" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
                      <rect x="-12" y="76" width="24" height="8" rx="2" fill="#b45309" />
                    </g>
                  );
                })()}
                <text x="120" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                  {churningActive ? 'Lighter butter floats above buttermilk!' : 'Click to churn curd/cream'}
                </text>
              </svg>
            </div>
          </div>
        </>
      )}

      {/* ==================== SECTION 9.5: MULTI-STEP MIXTURE SOLVER ==================== */}
      {section === '9.5' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              Challenge Lab: Separate a 3-Part Mixture (Iron Filings + Sand + Salt):
            </label>
            <div style={styles.btnGroup}>
              <button
                type="button"
                onClick={() => setMultiStepIdx((prev) => (prev >= 3 ? 0 : prev + 1))}
                style={styles.primaryActionBtn}
              >
                {currentMultiStep.actionLabel}
              </button>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 145" style={styles.svg}>
              <rect x="0" y="0" width="520" height="145" fill="#f8fafc" rx="10" />

              <rect
                x="28"
                y="24"
                width="140"
                height="78"
                rx="8"
                fill={multiStepIdx >= 1 ? '#ecfdf5' : '#f1f5f9'}
                stroke={multiStepIdx >= 1 ? '#10b981' : '#cbd5e1'}
                strokeWidth="1.5"
              />
              <text x="98" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                1. Iron Filings
              </text>
              <text x="98" y="72" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={multiStepIdx >= 1 ? '#059669' : '#64748b'}>
                {multiStepIdx >= 1 ? 'Separated by Magnet!' : 'Mixed in Bowl'}
              </text>

              <rect
                x="190"
                y="24"
                width="140"
                height="78"
                rx="8"
                fill={multiStepIdx >= 2 ? '#ecfdf5' : '#f1f5f9'}
                stroke={multiStepIdx >= 2 ? '#10b981' : '#cbd5e1'}
                strokeWidth="1.5"
              />
              <text x="260" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                2. Insoluble Sand
              </text>
              <text x="260" y="72" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={multiStepIdx >= 2 ? '#059669' : '#64748b'}>
                {multiStepIdx >= 2 ? 'Trapped by Filtration!' : 'Mixed in Bowl'}
              </text>

              <rect
                x="352"
                y="24"
                width="140"
                height="78"
                rx="8"
                fill={multiStepIdx >= 3 ? '#ecfdf5' : '#f1f5f9'}
                stroke={multiStepIdx >= 3 ? '#10b981' : '#cbd5e1'}
                strokeWidth="1.5"
              />
              <text x="422" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                3. Soluble Salt
              </text>
              <text x="422" y="72" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={multiStepIdx >= 3 ? '#059669' : '#64748b'}>
                {multiStepIdx >= 3 ? 'Recovered by Evaporation!' : 'Mixed in Bowl'}
              </text>

              <text x="260" y="126" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {currentMultiStep.title}
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{currentMultiStep.detail}</span>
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