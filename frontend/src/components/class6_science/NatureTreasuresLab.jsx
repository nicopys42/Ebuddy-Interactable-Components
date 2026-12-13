import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles, Wind, Droplets, Sun, Trees, Fuel } from 'lucide-react';

// Section 11.1: Air Composition (Fig. 11.2)
const AIR_GASES = [
  { id: 'nitrogen', name: 'Nitrogen (78%)', color: '#3b82f6', role: 'Makes up the largest share of air; essential for plant and soil nutrition.' },
  { id: 'oxygen', name: 'Oxygen (21%)', color: '#10b981', role: 'Essential for breathing/respiration in living beings and for burning.' },
  { id: 'others', name: 'CO₂, Argon, Water Vapour & Dust (1%)', color: '#f59e0b', role: 'Plants use carbon dioxide for photosynthesis; water vapour brings rain.' },
];

// Section 11.5: Renewable vs Non-Renewable Resources
const RESOURCES_LIST = [
  {
    id: 'sunlight',
    name: 'Sunlight (Solar)',
    type: 'Renewable',
    detail: 'Replenished naturally every day; inexhaustible and produces zero air pollution.',
  },
  {
    id: 'wind',
    name: 'Wind & Flowing Water',
    type: 'Renewable',
    detail: 'Continuously renewed by nature’s wind currents and the water cycle.',
  },
  {
    id: 'forests',
    name: 'Forests & Soil',
    type: 'Renewable (if used wisely)',
    detail: 'Can regenerate over time through Van Mahotsav tree planting and soil care, but take years to recover if overexploited.',
  },
  {
    id: 'coal',
    name: 'Coal',
    type: 'Non-Renewable',
    detail: 'A fossil fuel formed over millions of years from buried ancient plants; once used up, it cannot be replaced quickly.',
  },
  {
    id: 'petroleum',
    name: 'Petroleum & Natural Gas',
    type: 'Non-Renewable',
    detail: 'Formed over millions of years from ancient marine organisms; limited reserves and burning them causes air pollution.',
  },
];

export default function NatureTreasuresLab({
  initialSection = '11.1',
  activeSection,
  onSectionChange,
  // 11.1 Optional voice-control props
  windSpeed: externalWindSpeed,
  onWindSpeedChange,
  selectedGasId: externalGasId,
  onGasChange,
  // 11.2 Optional voice-control props
  harvestingOn: externalHarvestingOn,
  onHarvestingOnChange,
  // 11.3 Optional voice-control props
  solarSky: externalSolarSky,
  onSolarSkyChange,
  // 11.4 Optional voice-control props
  forestIntact: externalForestIntact,
  onForestIntactChange,
  // 11.5 Optional voice-control props
  resourceId: externalResourceId,
  onResourceChange,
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

  // 11.1 Air & Windmill
  const [internalWindSpeed, setInternalWindSpeed] = useState(7);
  const windSpeed = externalWindSpeed ?? internalWindSpeed;
  const setWindSpeed = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(windSpeed) : valOrFn;
    setInternalWindSpeed(next);
    if (onWindSpeedChange) onWindSpeedChange(next);
  };

  const [internalGasId, setInternalGasId] = useState('oxygen');
  const selectedGasId = externalGasId ?? internalGasId;
  const setSelectedGasId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(selectedGasId) : valOrFn;
    setInternalGasId(next);
    if (onGasChange) onGasChange(next);
  };
  const activeGas = AIR_GASES.find((g) => g.id === selectedGasId) || AIR_GASES[1];

  // 11.2 Rainwater Harvesting
  const [internalHarvestingOn, setInternalHarvestingOn] = useState(true);
  const harvestingOn = externalHarvestingOn ?? internalHarvestingOn;
  const setHarvestingOn = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(harvestingOn) : valOrFn;
    setInternalHarvestingOn(next);
    if (onHarvestingOnChange) onHarvestingOnChange(next);
  };

  // 11.3 Solar Energy
  const [internalSolarSky, setInternalSolarSky] = useState('sunny'); // 'sunny' | 'cloudy'
  const solarSky = externalSolarSky ?? internalSolarSky;
  const setSolarSky = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(solarSky) : valOrFn;
    setInternalSolarSky(next);
    if (onSolarSkyChange) onSolarSkyChange(next);
  };

  // 11.4 Forests & Soil Erosion
  const [internalForestIntact, setInternalForestIntact] = useState(true);
  const forestIntact = externalForestIntact ?? internalForestIntact;
  const setForestIntact = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(forestIntact) : valOrFn;
    setInternalForestIntact(next);
    if (onForestIntactChange) onForestIntactChange(next);
  };

  // 11.5 Renewable vs Non-Renewable
  const [internalResourceId, setInternalResourceId] = useState('sunlight');
  const resourceId = externalResourceId ?? internalResourceId;
  const setResourceId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(resourceId) : valOrFn;
    setInternalResourceId(next);
    if (onResourceChange) onResourceChange(next);
  };
  const activeResource = RESOURCES_LIST.find((r) => r.id === resourceId) || RESOURCES_LIST[0];

  const handleReset = () => {
    setWindSpeed(7);
    setSelectedGasId('oxygen');
    setHarvestingOn(true);
    setSolarSky('sunny');
    setForestIntact(true);
    setResourceId('sunlight');
  };

  const bladeAngle = (tick * windSpeed * 1.4) % 360;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 11 (Complete)</span>
          <h3 style={styles.title}>Nature&apos;s Treasures — Interactive Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      {/* Section Tabs (11.1 – 11.5) */}
      <div style={styles.tabs}>
        {[
          { id: '11.1', label: '11.1 Air & Windmills' },
          { id: '11.2', label: '11.2 Water & Rainwater Harvesting' },
          { id: '11.3', label: '11.3 Energy from the Sun' },
          { id: '11.4', label: '11.4 Forests, Soil & Rocks' },
          { id: '11.5', label: '11.5 Renewable vs Non-Renewable' },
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

      {/* ==================== SECTION 11.1: AIR & WIND ENERGY ==================== */}
      {section === '11.1' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Wind size={13} style={{ verticalAlign: 'middle' }} /> 1. Windmill Speed ({windSpeed} / 10 — Activities 11.1 &amp; 11.2):
              </label>
              <input
                type="range"
                min="0"
                max="10"
                value={windSpeed}
                onChange={(e) => setWindSpeed(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#059669' }}
              />
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>2. Composition of Air (Fig. 11.2):</label>
              <div style={styles.btnGroup}>
                {AIR_GASES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGasId(g.id)}
                    style={selectedGasId === g.id ? styles.pillActive : styles.pill}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f0f9ff" rx="10" />

              {/* Animated Wind Streaks */}
              {windSpeed > 0 &&
                [38, 62, 86].map((wy, idx) => {
                  const wx = 25 + ((tick * (1.2 + windSpeed * 0.45) + idx * 55) % 240);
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

              {/* Windmill Tower & Rotating Blades */}
              <polygon points="152,126 168,126 163,56 157,56" fill="#64748b" />
              <g transform={`translate(160, 56) rotate(${bladeAngle})`}>
                {[0, 90, 180, 270].map((deg) => (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <polygon points="0,-3 34,-6 34,6 0,3" fill="#0284c7" />
                  </g>
                ))}
                <circle cx="0" cy="0" r="5" fill="#0f172a" />
              </g>

              {/* Right Panel: Air Composition Bar */}
              <rect x="275" y="24" width="215" height="94" rx="8" fill="#ffffff" stroke="#cbd5e1" />
              <text x="382" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                Air Composition by Volume
              </text>
              {/* 78% Nitrogen | 21% Oxygen | 1% Other */}
              <rect x="292" y="56" width="140" height="16" fill="#3b82f6" rx="3" />
              <rect x="433" y="56" width="38" height="16" fill="#10b981" rx="2" />
              <rect x="472" y="56" width="5" height="16" fill="#f59e0b" rx="1" />
              <text x="382" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill={activeGas.color}>
                {activeGas.name}
              </text>

              <text x="260" y="144" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {windSpeed >= 4
                  ? `Windmills harness moving air to generate electricity and pump water!`
                  : 'Increase wind speed slider to spin the windmill blades faster.'}
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{activeGas.role}</span>
          </p>
        </>
      )}

      {/* ==================== SECTION 11.2: WATER & RAINWATER HARVESTING ==================== */}
      {section === '11.2' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Droplets size={13} style={{ verticalAlign: 'middle' }} /> Activity 11.4: Rooftop Rainwater Harvesting &amp; Groundwater Recharge:
            </label>
            <div style={styles.btnGroup}>
              <button
                type="button"
                onClick={() => setHarvestingOn(true)}
                style={harvestingOn ? styles.pillActive : styles.primaryActionBtn}
              >
                Rainwater Harvesting ON (Collect &amp; Recharge)
              </button>
              <button
                type="button"
                onClick={() => setHarvestingOn(false)}
                style={!harvestingOn ? styles.pillActive : styles.pill}
              >
                Rainwater Harvesting OFF (Wasted Runoff)
              </button>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 160" style={styles.svg}>
              <rect x="0" y="0" width="520" height="160" fill="#f0f9ff" rx="10" />

              {/* Rain Cloud & Animated Falling Raindrops */}
              <circle cx="170" cy="24" r="16" fill="#64748b" />
              <circle cx="195" cy="20" r="20" fill="#64748b" />
              <circle cx="220" cy="24" r="16" fill="#64748b" />
              {[155, 178, 200, 222].map((rx, idx) => {
                const phase = ((tick * 2 + idx * 24) % 100) / 100;
                return (
                  <line
                    key={rx}
                    x1={rx}
                    y1={42 + phase * 32}
                    x2={rx - 2}
                    y2={49 + phase * 32}
                    stroke="#2563eb"
                    strokeWidth="2"
                  />
                );
              })}

              {/* House with Sloped Roof */}
              <polygon points="135,76 195,48 255,76" fill="#dc2626" />
              <rect x="148" y="76" width="94" height="44" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />

              {/* Ground & Underground Recharge Tank */}
              <rect x="25" y="120" width="470" height="18" fill="#78350f" />

              {harvestingOn ? (
                <>
                  {/* Pipe from Roof Gutter into Underground Storage/Recharge Tank */}
                  <polyline points="252,76 285,76 285,118" fill="none" stroke="#0284c7" strokeWidth="4" />
                  <rect x="275" y="102" width="76" height="32" rx="4" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
                  <text x="313" y="122" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0f172a">
                    Saved Water
                  </text>
                  <text x="415" y="74" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
                    Clean rainwater stored
                  </text>
                  <text x="415" y="89" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
                    &amp; recharges groundwater!
                  </text>
                </>
              ) : (
                <>
                  <line x1="255" y1="118" x2="430" y2="118" stroke="#38bdf8" strokeWidth="4" strokeDasharray="6 4" />
                  <text x="375" y="82" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b91c1c">
                    Rainwater runs off into drains
                  </text>
                  <text x="375" y="97" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b91c1c">
                    instead of recharging groundwater!
                  </text>
                </>
              )}

              <text x="260" y="152" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                Only a tiny fraction of Earth&apos;s water is freshwater—rainwater harvesting prevents water scarcity!
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 11.3: ENERGY FROM THE SUN ==================== */}
      {section === '11.3' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Sun size={13} style={{ verticalAlign: 'middle' }} /> Activity 11.5: Observe How the Sun Powers Life &amp; Clean Energy:
            </label>
            <div style={styles.btnGroup}>
              <button
                type="button"
                onClick={() => setSolarSky('sunny')}
                style={solarSky === 'sunny' ? styles.pillActive : styles.primaryActionBtn}
              >
                Bright Sunny Sky (Full Solar Output)
              </button>
              <button
                type="button"
                onClick={() => setSolarSky('cloudy')}
                style={solarSky === 'cloudy' ? styles.pillActive : styles.pill}
              >
                Heavy Cloud Cover (Low Output)
              </button>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill={solarSky === 'sunny' ? '#fefce8' : '#e2e8f0'} rx="10" />

              {/* Sun */}
              <circle cx="72" cy="36" r={20 + Math.sin(tick * 0.15) * 2} fill="#facc15" />
              {solarSky === 'cloudy' && (
                <>
                  <circle cx="75" cy="40" r="18" fill="#94a3b8" />
                  <circle cx="98" cy="38" r="20" fill="#94a3b8" />
                </>
              )}

              {/* 1. Solar Panel */}
              <rect x="145" y="54" width="90" height="48" rx="5" fill="#1e3a8a" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="175" y1="54" x2="175" y2="102" stroke="#60a5fa" />
              <line x1="205" y1="54" x2="205" y2="102" stroke="#60a5fa" />
              <line x1="145" y1="78" x2="235" y2="78" stroke="#60a5fa" />
              <text x="190" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">
                Solar Panel: {solarSky === 'sunny' ? 'High Electricity' : 'Low Electricity'}
              </text>

              {/* 2. Green Plant (Photosynthesis) */}
              <rect x="290" y="72" width="8" height="32" fill="#15803d" />
              <circle cx="294" cy="64" r="18" fill={solarSky === 'sunny' ? '#22c55e' : '#86efac'} />
              <text x="294" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#166534">
                Plants Make Food
              </text>

              {/* 3. Solar Water Heater */}
              <rect x="375" y="58" width="95" height="40" rx="6" fill={solarSky === 'sunny' ? '#f97316' : '#94a3b8'} />
              <text x="422" y="82" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
                {solarSky === 'sunny' ? 'Hot Water (60 °C)' : 'Lukewarm (28 °C)'}
              </text>
              <text x="422" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9a3412">
                Solar Water Heater
              </text>

              <text x="260" y="144" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                The Sun is Earth&apos;s main source of heat and light—supporting all plants, animals, and solar devices!
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 11.4: FORESTS, SOIL & ROCKS ==================== */}
      {section === '11.4' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Trees size={13} style={{ verticalAlign: 'middle' }} /> Activities 11.6 &amp; 11.7: How Tree Roots Protect Topsoil from Rain Erosion:
            </label>
            <div style={styles.btnGroup}>
              <button
                type="button"
                onClick={() => setForestIntact(true)}
                style={forestIntact ? styles.pillActive : styles.primaryActionBtn}
              >
                Healthy Forest Cover (Roots Hold Soil)
              </button>
              <button
                type="button"
                onClick={() => setForestIntact(false)}
                style={!forestIntact ? styles.pillActive : styles.pill}
              >
                Trees Cut Down (Soil Erosion in Rain)
              </button>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />

              {/* Soil Layers Cross-Section */}
              <rect x="35" y="76" width="295" height="16" fill="#78350f" />
              <rect x="35" y="92" width="295" height="18" fill="#a16207" />
              <rect x="35" y="110" width="295" height="20" fill="#64748b" />

              {forestIntact ? (
                <>
                  {[85, 165, 245].map((tx) => (
                    <g key={tx}>
                      <rect x={tx - 4} y="44" width="8" height="32" fill="#713f12" />
                      <circle cx={tx} cy="36" r="18" fill="#16a34a" />
                      <path d={`M ${tx} 76 L ${tx - 10} 90 M ${tx} 76 L ${tx + 10} 90`} stroke="#fef08a" strokeWidth="1.5" />
                    </g>
                  ))}
                  <rect x="345" y="76" width="140" height="54" rx="6" fill="#bae6fd" stroke="#0284c7" />
                  <text x="415" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">
                    Clear Stream Water
                  </text>
                </>
              ) : (
                <>
                  {/* Bare Stumps & Muddy Runoff Washing Topsoil into Stream */}
                  {[85, 165, 245].map((tx) => (
                    <rect key={tx} x={tx - 4} y="66" width="8" height="10" fill="#713f12" />
                  ))}
                  <rect x="345" y="76" width="140" height="54" rx="6" fill="#92400e" fillOpacity="0.75" stroke="#78350f" />
                  <text x="415" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">
                    Muddy Eroded Soil!
                  </text>
                </>
              )}

              <text x="260" y="146" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {forestIntact
                  ? 'Forests provide homes for wildlife, enrich soil with humus, and prevent soil erosion!'
                  : 'Without roots holding it, fertile topsoil (which takes thousands of years to form) washes away!'}
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 11.5: RENEWABLE VS NON-RENEWABLE RESOURCES ==================== */}
      {section === '11.5' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Fuel size={13} style={{ verticalAlign: 'middle' }} /> Classify Natural Resources &amp; Conservation Habits:
            </label>
            <div style={styles.btnGroup}>
              {RESOURCES_LIST.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setResourceId(r.id)}
                  style={resourceId === r.id ? styles.pillActive : styles.pill}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <div style={{ padding: '14px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>{activeResource.name}</div>
                <div style={{ fontSize: '12px', color: '#334155', marginTop: '4px' }}>{activeResource.detail}</div>
              </div>
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: '999px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  background: activeResource.type.startsWith('Renewable') ? '#dcfce7' : '#fef3c7',
                  color: activeResource.type.startsWith('Renewable') ? '#166534' : '#92400e',
                }}
              >
                {activeResource.type}
              </span>
            </div>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              <strong>Conservation Tip:</strong> Walk or cycle for short distances, switch off unused lights/fans, plant trees, and avoid wasting water and paper so Earth&apos;s treasures last for future generations!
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