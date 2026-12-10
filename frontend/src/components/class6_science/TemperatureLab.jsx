import React, { useState, useEffect } from 'react';
import { RotateCcw, Thermometer, Sparkles, AlertTriangle, Sun, Activity } from 'lucide-react';

// Section 7.3: Clinical Thermometer Scenarios (Activity 7.2)
const CLINICAL_CASES = [
  { id: 'healthy', name: 'Healthy Student (Rest)', tempC: 37.0, status: 'Normal Body Temperature (37.0 °C / 98.6 °F)', isFever: false },
  { id: 'mild', name: 'Student with Mild Fever', tempC: 38.4, status: 'Fever Detected (Above 37.5 °C — Consult a Doctor)', isFever: true },
  { id: 'high', name: 'High Fever Case', tempC: 39.8, status: 'High Fever (Requires Medical Care & Rest)', isFever: true },
  { id: 'morning', name: 'Early Morning Normal', tempC: 36.6, status: 'Normal Variation (Body temp varies slightly by time & activity)', isFever: false },
];

// Section 7.4: Laboratory Thermometer Samples (Activities 7.3 & 7.4)
const LAB_SAMPLES = [
  { id: 'ice_water', name: 'Crushed Ice & Water', tempC: 0, note: 'Pure ice melts at 0 °C under normal conditions.' },
  { id: 'tap_water', name: 'Room Tap Water', tempC: 26, note: 'Matches surrounding room air temperature.' },
  { id: 'warm_water', name: 'Warm Water Beaker', tempC: 58, note: 'Read the scale while the bulb is still immersed in warm water!' },
  { id: 'boiling_water', name: 'Boiling Water', tempC: 100, note: 'Pure water boils at 100 °C at sea level.' },
];

// Section 7.5: 5-Day Weather Max/Min Data (Activity 7.6)
const WEATHER_DAYS = [
  { day: 'Day 1 (Mon)', minC: 18, maxC: 31, condition: 'Clear & Sunny' },
  { day: 'Day 2 (Tue)', minC: 19, maxC: 33, condition: 'Warm Afternoon' },
  { day: 'Day 3 (Wed)', minC: 17, maxC: 28, condition: 'Partly Cloudy' },
  { day: 'Day 4 (Thu)', minC: 16, maxC: 26, condition: 'Light Rain Showers' },
  { day: 'Day 5 (Fri)', minC: 18, maxC: 30, condition: 'Pleasant Breeze' },
];

export default function TemperatureLab({
  initialSection = '7.1',
  activeSection,
  onSectionChange,
  // 7.1 Optional voice-control props
  handsInTap: externalHandsInTap,
  onHandsInTapChange,
  // 7.2 Optional voice-control props
  celsiusVal: externalCelsiusVal,
  onCelsiusValChange,
  // 7.3 Optional voice-control props
  clinicalCaseId: externalClinicalCaseId,
  onClinicalCaseChange,
  thermometerType: externalThermometerType,
  onThermometerTypeChange,
  // 7.4 Optional voice-control props
  labSampleId: externalLabSampleId,
  onLabSampleChange,
  bulbPlacement: externalBulbPlacement,
  onBulbPlacementChange,
  // 7.5 Optional voice-control props
  weatherDayIdx: externalWeatherDayIdx,
  onWeatherDayChange,
} = {}) {
  const [internalSection, setInternalSection] = useState(initialSection);
  const section = activeSection ?? internalSection;
  const setSection = (nextSection) => {
    setInternalSection(nextSection);
    if (onSectionChange) onSectionChange(nextSection);
  };

  // Continuous animation tick for steam, bubbles, and sensory waves
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => (t + 1) % 10000), 65);
    return () => clearInterval(timer);
  }, []);

  // 7.1 Hot or Cold Touch Experiment (Activity 7.1)
  const [internalHandsInTap, setInternalHandsInTap] = useState(false);
  const handsInTap = externalHandsInTap ?? internalHandsInTap;
  const setHandsInTap = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(handsInTap) : valOrFn;
    setInternalHandsInTap(next);
    if (onHandsInTapChange) onHandsInTapChange(next);
  };

  // 7.2 Temperature Scales (°C, °F, K)
  const [internalCelsiusVal, setInternalCelsiusVal] = useState(37);
  const celsiusVal = externalCelsiusVal ?? internalCelsiusVal;
  const setCelsiusVal = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(celsiusVal) : valOrFn;
    setInternalCelsiusVal(next);
    if (onCelsiusValChange) onCelsiusValChange(next);
  };
  const fahrenheitVal = ((celsiusVal * 9) / 5 + 32).toFixed(1);
  const kelvinVal = (celsiusVal + 273.15).toFixed(2);

  // 7.3 Clinical Thermometer (Activity 7.2)
  const [internalClinicalCaseId, setInternalClinicalCaseId] = useState('healthy');
  const clinicalCaseId = externalClinicalCaseId ?? internalClinicalCaseId;
  const setClinicalCaseId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(clinicalCaseId) : valOrFn;
    setInternalClinicalCaseId(next);
    if (onClinicalCaseChange) onClinicalCaseChange(next);
  };

  const [internalThermometerType, setInternalThermometerType] = useState('digital');
  const thermometerType = externalThermometerType ?? internalThermometerType;
  const setThermometerType = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(thermometerType) : valOrFn;
    setInternalThermometerType(next);
    if (onThermometerTypeChange) onThermometerTypeChange(next);
  };
  const activeClinical = CLINICAL_CASES.find((c) => c.id === clinicalCaseId) || CLINICAL_CASES[0];

  // 7.4 Laboratory Thermometer (Activities 7.3–7.5)
  const [internalLabSampleId, setInternalLabSampleId] = useState('warm_water');
  const labSampleId = externalLabSampleId ?? internalLabSampleId;
  const setLabSampleId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(labSampleId) : valOrFn;
    setInternalLabSampleId(next);
    if (onLabSampleChange) onLabSampleChange(next);
  };

  const [internalBulbPlacement, setInternalBulbPlacement] = useState('immersed');
  const bulbPlacement = externalBulbPlacement ?? internalBulbPlacement;
  const setBulbPlacement = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(bulbPlacement) : valOrFn;
    setInternalBulbPlacement(next);
    if (onBulbPlacementChange) onBulbPlacementChange(next);
  };
  const activeLabSample = LAB_SAMPLES.find((s) => s.id === labSampleId) || LAB_SAMPLES[0];

  // Target temperature based on placement, with smooth real-time column rise/drop
  const targetLabTemp =
    bulbPlacement === 'taken_out'
      ? 26 // Returns toward room air temperature when lifted out!
      : bulbPlacement === 'touching_bottom'
      ? Math.min(110, activeLabSample.tempC + 4)
      : activeLabSample.tempC;

  const [animatedLabTemp, setAnimatedLabTemp] = useState(targetLabTemp);
  useEffect(() => {
    const stepTimer = setInterval(() => {
      setAnimatedLabTemp((curr) => {
        const diff = targetLabTemp - curr;
        if (Math.abs(diff) < 0.4) return targetLabTemp;
        return +(curr + diff * 0.18).toFixed(1);
      });
    }, 60);
    return () => clearInterval(stepTimer);
  }, [targetLabTemp]);

  // 7.5 Air Temperature & Weather
  const [internalWeatherDayIdx, setInternalWeatherDayIdx] = useState(0);
  const weatherDayIdx = externalWeatherDayIdx ?? internalWeatherDayIdx;
  const setWeatherDayIdx = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(weatherDayIdx) : valOrFn;
    setInternalWeatherDayIdx(next);
    if (onWeatherDayChange) onWeatherDayChange(next);
  };
  const activeWeather = WEATHER_DAYS[weatherDayIdx] || WEATHER_DAYS[0];

  const handleReset = () => {
    setHandsInTap(false);
    setCelsiusVal(37);
    setClinicalCaseId('healthy');
    setThermometerType('digital');
    setLabSampleId('warm_water');
    setBulbPlacement('immersed');
    setAnimatedLabTemp(58);
    setWeatherDayIdx(0);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 7 (Complete)</span>
          <h3 style={styles.title}>Temperature and Its Measurement — Interactive Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      {/* Section Tabs (7.1 – 7.5) */}
      <div style={styles.tabs}>
        {[
          { id: '7.1', label: '7.1 Hot or Cold? (Touch)' },
          { id: '7.2', label: '7.2 Temperature Scales' },
          { id: '7.3', label: '7.3 Clinical Thermometer' },
          { id: '7.4', label: '7.4 Laboratory Thermometer' },
          { id: '7.5', label: '7.5 Air & Weather Temp' },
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

      {/* ==================== SECTION 7.1: DYNAMIC HOT OR COLD TOUCH EXPERIMENT ==================== */}
      {section === '7.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Activity 7.1: Test Why Sense of Touch Alone Can Fool Us:</label>
            <div style={styles.btnGroup}>
              <button
                type="button"
                onClick={() => setHandsInTap(false)}
                style={!handsInTap ? styles.pillActive : styles.pill}
              >
                Step 1: Left Hand in Warm Water, Right in Cold Water
              </button>
              <button
                type="button"
                onClick={() => setHandsInTap(true)}
                style={handsInTap ? styles.pillActive : styles.primaryActionBtn}
              >
                Step 2: Move Both Hands into Container B (Tap Water)
              </button>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 160" style={styles.svg}>
              <rect x="0" y="0" width="520" height="160" fill="#f8fafc" rx="10" />

              {/* Container A: Warm Water with Rising Heat Wisps */}
              <rect x="40" y="46" width="120" height="72" rx="8" fill="#fee2e2" stroke="#ef4444" strokeWidth="2" />
              {[75, 100, 125].map((sx, idx) => {
                const phase = ((tick * 1.4 + idx * 30) % 100) / 100;
                return (
                  <circle
                    key={sx}
                    cx={sx + Math.sin(tick * 0.15 + idx) * 3}
                    cy={44 - phase * 18}
                    r="2.8"
                    fill="#ef4444"
                    fillOpacity={0.7 - phase * 0.55}
                  />
                );
              })}
              <text x="100" y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">
                A: Warm Water (45 °C)
              </text>

              {/* Container B: Tap Water */}
              <rect x="200" y="46" width="120" height="72" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <text x="260" y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369a1">
                B: Tap Water (26 °C)
              </text>

              {/* Container C: Ice-Cold Water with Floating Ice Cubes */}
              <rect x="360" y="46" width="120" height="72" rx="8" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              <rect x="378" y={52 + Math.sin(tick * 0.12) * 2} width="18" height="14" rx="3" fill="#ffffff" stroke="#2563eb" />
              <rect x="438" y={54 + Math.cos(tick * 0.12) * 2} width="18" height="14" rx="3" fill="#ffffff" stroke="#2563eb" />
              <text x="420" y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">
                C: Ice-Cold Water (8 °C)
              </text>

              {/* Animated Left & Right Hand Markers Transitioning Smoothly into Container B */}
              <g
                transform={`translate(${handsInTap ? 232 : 100}, 84)`}
                style={{ transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                <rect x="-26" y="-14" width="52" height="28" rx="14" fill="#ef4444" />
                <text x="0" y="4" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                  {handsInTap ? 'COOL!' : 'Left Hand'}
                </text>
              </g>

              <g
                transform={`translate(${handsInTap ? 288 : 420}, 84)`}
                style={{ transition: 'transform 0.55 cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                <rect x="-26" y="-14" width="52" height="28" rx="14" fill="#2563eb" />
                <text x="0" y="4" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                  {handsInTap ? 'WARM!' : 'Right Hand'}
                </text>
              </g>

              <text x="260" y="142" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {handsInTap
                  ? 'Same tap water feels COOL to Left Hand and WARM to Right Hand! Touch is relative.'
                  : 'Keep hands in A and C for 1 minute, then click Step 2 to move both into Container B.'}
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 7.2: TEMPERATURE SCALES ==================== */}
      {section === '7.2' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Thermometer size={13} style={{ verticalAlign: 'middle' }} /> Drag Slider or Pick a Reference Point ({celsiusVal} °C):
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={celsiusVal}
              onChange={(e) => setCelsiusVal(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#059669' }}
            />
            <div style={styles.btnGroup}>
              {[
                { label: 'Melting Ice (0 °C)', val: 0 },
                { label: 'Room Temp (25 °C)', val: 25 },
                { label: 'Human Body (37 °C)', val: 37 },
                { label: 'Boiling Water (100 °C)', val: 100 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => setCelsiusVal(preset.val)}
                  style={celsiusVal === preset.val ? styles.pillActive : styles.pill}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 150" style={styles.svg}>
              <rect x="0" y="0" width="520" height="150" fill="#f8fafc" rx="10" />

              <rect x="30" y="26" width="140" height="82" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
              <text x="100" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
                Celsius Scale (°C)
              </text>
              <text x="100" y="80" textAnchor="middle" fontSize="20" fontWeight="800" fill="#065f46">
                {celsiusVal} °C
              </text>

              <rect x="190" y="26" width="140" height="82" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="260" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">
                Fahrenheit Scale (°F)
              </text>
              <text x="260" y="80" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1e3a8a">
                {fahrenheitVal} °F
              </text>

              <rect x="350" y="26" width="140" height="82" rx="10" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
              <text x="420" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b45309">
                Kelvin Scale (SI Unit)
              </text>
              <text x="420" y="80" textAnchor="middle" fontSize="20" fontWeight="800" fill="#78350f">
                {kelvinVal} K
              </text>

              <text x="260" y="132" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#334155">
                SI Unit of Temperature is Kelvin (K): K = °C + 273.15 | °F = (°C × 9/5) + 32
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 7.3: CLINICAL THERMOMETER (ACTIVITY 7.2) ==================== */}
      {section === '7.3' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>1. Select Person / Patient Case (Activity 7.2):</label>
              <div style={styles.btnGroup}>
                {CLINICAL_CASES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setClinicalCaseId(c.id)}
                    style={clinicalCaseId === c.id ? styles.pillActive : styles.pill}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>2. Clinical Thermometer Type (Range: 35 °C – 42 °C):</label>
              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setThermometerType('digital')}
                  style={thermometerType === 'digital' ? styles.pillActive : styles.pill}
                >
                  Digital Clinical Thermometer (Safe &amp; Easy)
                </button>
                <button
                  type="button"
                  onClick={() => setThermometerType('mercury')}
                  style={thermometerType === 'mercury' ? styles.pillActive : styles.pill}
                >
                  Mercury Clinical Thermometer (Glass)
                </button>
              </div>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 150" style={styles.svg}>
              <rect x="0" y="0" width="520" height="150" fill="#f8fafc" rx="10" />

              {thermometerType === 'digital' ? (
                <>
                  <rect x="95" y="44" width="330" height="44" rx="22" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
                  <polygon points="65,66 95,54 95,78" fill="#94a3b8" />
                  <rect x="175" y="52" width="130" height="28" rx="5" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
                  <text x="240" y="71" textAnchor="middle" fontSize="15" fontWeight="800" fill={activeClinical.isFever ? '#dc2626' : '#065f46'}>
                    {activeClinical.tempC.toFixed(1)} °C
                  </text>
                  <circle cx="345" cy="66" r="8" fill="#0284c7" />
                </>
              ) : (
                <>
                  <rect x="75" y="50" width="370" height="32" rx="16" fill="#ffffff" stroke="#475569" strokeWidth="2" />
                  <circle cx="92" cy="66" r="10" fill="#dc2626" />
                  <rect
                    x="100"
                    y="62"
                    width={((activeClinical.tempC - 35) / 7) * 310}
                    height="8"
                    fill="#dc2626"
                  />
                  {[35, 36, 37, 38, 39, 40, 41, 42].map((deg) => {
                    const x = 110 + ((deg - 35) / 7) * 300;
                    return (
                      <g key={deg}>
                        <line x1={x} y1="50" x2={x} y2="58" stroke="#334155" strokeWidth="1.2" />
                        <text x={x} y="43" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                          {deg}
                        </text>
                      </g>
                    );
                  })}
                </>
              )}

              <text
                x="260"
                y="124"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={activeClinical.isFever ? '#dc2626' : '#059669'}
              >
                {activeClinical.status}
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <AlertTriangle size={15} style={{ flexShrink: 0, color: '#d97706' }} />
            <span>
              Never wash a clinical thermometer in hot water or use it to measure boiling liquids—its range is only 35 °C to 42 °C and it will break! Digital thermometers are preferred today because mercury is toxic.
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 7.4: DYNAMIC LABORATORY THERMOMETER ==================== */}
      {section === '7.4' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Activity size={13} style={{ verticalAlign: 'middle' }} /> 1. Select Liquid in Beaker (Range: −10 °C to 110 °C):
              </label>
              <div style={styles.btnGroup}>
                {LAB_SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setLabSampleId(s.id)}
                    style={labSampleId === s.id ? styles.pillActive : styles.pill}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>2. Thermometer Placement Rule (Activity 7.4):</label>
              <div style={styles.btnGroup}>
                {[
                  { id: 'immersed', label: 'Suspended in Liquid (Correct)' },
                  { id: 'touching_bottom', label: 'Touching Beaker Bottom (Wrong)' },
                  { id: 'taken_out', label: 'Removed from Water (Wrong)' },
                ].map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setBulbPlacement(pos.id)}
                    style={bulbPlacement === pos.id ? styles.pillActive : styles.pill}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 165" style={styles.svg}>
              <rect x="0" y="0" width="520" height="165" fill="#f8fafc" rx="10" />

              {/* Beaker */}
              <rect x="150" y="54" width="120" height="84" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />

              {/* Animated Boiling Bubbles or Ice Cubes inside Beaker */}
              {activeLabSample.id === 'boiling_water' &&
                [172, 195, 228, 250].map((bx, idx) => {
                  const bPhase = ((tick * 1.9 + idx * 24) % 100) / 100;
                  return (
                    <circle key={bx} cx={bx} cy={132 - bPhase * 70} r="3.2" fill="#ffffff" fillOpacity="0.85" />
                  );
                })}
              {activeLabSample.id === 'ice_water' && (
                <>
                  <rect x="166" y={62 + Math.sin(tick * 0.12) * 2} width="20" height="15" rx="3" fill="#ffffff" stroke="#0284c7" />
                  <rect x="234" y={64 + Math.cos(tick * 0.12) * 2} width="20" height="15" rx="3" fill="#ffffff" stroke="#0284c7" />
                </>
              )}

              {/* Smoothly Moving Vertical Laboratory Thermometer */}
              {(() => {
                const yOffset = bulbPlacement === 'taken_out' ? -44 : bulbPlacement === 'touching_bottom' ? 14 : 0;
                const fillHeight = Math.max(4, ((animatedLabTemp + 10) / 120) * 74);
                return (
                  <g
                    transform={`translate(210, ${22 + yOffset})`}
                    style={{ transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  >
                    <rect x="-7" y="0" width="14" height="92" rx="7" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="0" cy="94" r="9" fill="#ef4444" />
                    <rect x="-3" y={88 - fillHeight} width="6" height={fillHeight} fill="#ef4444" />
                  </g>
                );
              })()}

              {/* Live Readout Info */}
              <text x="385" y="66" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={bulbPlacement === 'immersed' ? '#059669' : '#dc2626'}>
                Live Reading: {animatedLabTemp.toFixed(1)} °C
              </text>
              <text x="385" y="88" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
                {bulbPlacement === 'immersed'
                  ? 'Correct! Read while bulb is immersed.'
                  : bulbPlacement === 'taken_out'
                  ? 'Column drops toward room air (26 °C)!'
                  : 'Beaker bottom skews reading!'}
              </text>

              <text x="260" y="155" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e293b">
                {activeLabSample.note}
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 7.5: AIR TEMPERATURE & WEATHER (ACTIVITY 7.6) ==================== */}
      {section === '7.5' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Sun size={13} style={{ verticalAlign: 'middle' }} /> Activity 7.6: Track Daily Maximum &amp; Minimum Air Temperatures:
            </label>
            <div style={styles.btnGroup}>
              {WEATHER_DAYS.map((w, idx) => (
                <button
                  key={w.day}
                  type="button"
                  onClick={() => setWeatherDayIdx(idx)}
                  style={weatherDayIdx === idx ? styles.pillActive : styles.pill}
                >
                  {w.day}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 145" style={styles.svg}>
              <rect x="0" y="0" width="520" height="145" fill="#f8fafc" rx="10" />

              <rect x="40" y="24" width="205" height="78" rx="10" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.5" />
              <text x="142" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">
                Minimum Temp (Early Morning)
              </text>
              <text x="142" y="78" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1e3a8a">
                {activeWeather.minC} °C
              </text>

              <rect x="275" y="24" width="205" height="78" rx="10" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.5" />
              <text x="377" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">
                Maximum Temp (Afternoon)
              </text>
              <text x="377" y="78" textAnchor="middle" fontSize="20" fontWeight="800" fill="#991b1b">
                {activeWeather.maxC} °C
              </text>

              <text x="260" y="126" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {activeWeather.day} ({activeWeather.condition}) — Daily Temperature Range: {activeWeather.maxC - activeWeather.minC} °C
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              Air temperature is measured using a room/weather thermometer placed in the <strong>shade</strong> (direct sunlight heats the thermometer itself and gives an artificially high reading).
            </span>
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