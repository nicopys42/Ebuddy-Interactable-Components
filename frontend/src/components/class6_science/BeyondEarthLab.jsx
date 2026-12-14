import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles, Compass, Eye, Orbit, Moon, Globe } from 'lucide-react';

// Section 12.1: Constellations & Pole Star Finder (Activities 12.1 & 12.2)
const CONSTELLATIONS = [
  {
    id: 'big_dipper',
    name: 'Big Dipper (Saptarishi) & Pole Star',
    pattern: '7 bright stars shaped like a ladle/question mark in the northern sky',
    tip: 'Follow the line through the two end stars (pointer stars) of the Big Dipper about 5 times their distance to locate the Pole Star (Dhruva Tara), which stays fixed in the North!',
  },
  {
    id: 'orion',
    name: 'Orion (The Hunter)',
    pattern: '3 bright stars in a straight row forming Orion’s belt, surrounded by 4 bright corner stars',
    tip: 'Best seen in winter evenings (December–April). Extend the line of Orion’s three belt stars eastward to spot Sirius, the brightest star in the night sky.',
  },
  {
    id: 'canis_major',
    name: 'Canis Major & Sirius',
    pattern: 'Dog-shaped constellation close to Orion containing Sirius',
    tip: 'Sirius is the brightest star visible in the night sky (unlike planets, stars appear to twinkle because of Earth’s atmosphere).',
  },
];

// Section 12.3: The 8 Planets of Our Solar System (Activity 12.4)
const PLANETS = [
  {
    id: 'mercury',
    name: '1. Mercury',
    orbitR: 34,
    size: 3.5,
    color: '#94a3b8',
    speed: 2.2,
    type: 'Inner Rocky Planet',
    fact: 'Smallest planet and closest to the Sun; has extreme day-night temperatures and no atmosphere.',
  },
  {
    id: 'venus',
    name: '2. Venus',
    orbitR: 47,
    size: 5,
    color: '#fbbf24',
    speed: 1.65,
    type: 'Inner Rocky Planet',
    fact: 'Hottest planet due to thick carbon dioxide clouds; shines brightly near dawn or dusk as the "Morning or Evening Star".',
  },
  {
    id: 'earth',
    name: '3. Earth',
    orbitR: 61,
    size: 5.4,
    color: '#38bdf8',
    speed: 1.3,
    type: 'Inner Rocky Planet',
    fact: 'The "Blue Planet"—about 70% covered with liquid water, supports life, and has 1 natural satellite (the Moon).',
  },
  {
    id: 'mars',
    name: '4. Mars',
    orbitR: 75,
    size: 4.3,
    color: '#ef4444',
    speed: 1.05,
    type: 'Inner Rocky Planet',
    fact: 'Known as the "Red Planet" because of reddish iron-rich soil; has two small moons.',
  },
  {
    id: 'jupiter',
    name: '5. Jupiter',
    orbitR: 96,
    size: 9.5,
    color: '#f97316',
    speed: 0.72,
    type: 'Outer Gas Giant',
    fact: 'Largest planet in our Solar System—so huge that over 1,300 Earths could fit inside it!',
  },
  {
    id: 'saturn',
    name: '6. Saturn',
    orbitR: 116,
    size: 8,
    color: '#eab308',
    speed: 0.56,
    type: 'Outer Gas Giant',
    hasRings: true,
    fact: 'Famous for its bright, wide rings made of ice and rock particles.',
  },
  {
    id: 'uranus',
    name: '7. Uranus',
    orbitR: 134,
    size: 6.5,
    color: '#22d3ee',
    speed: 0.43,
    type: 'Outer Ice Giant',
    fact: 'A cold blue-green giant planet that rotates tilted almost on its side.',
  },
  {
    id: 'neptune',
    name: '8. Neptune',
    orbitR: 150,
    size: 6.2,
    color: '#3b82f6',
    speed: 0.34,
    type: 'Outer Ice Giant',
    fact: 'Farthest known planet from the Sun; windswept, dark, and freezing cold.',
  },
];

// Section 12.5: Cosmic Scale Zoom Levels
const COSMIC_SCALES = [
  {
    id: 'earth',
    title: '1. Earth (Our Home Planet)',
    detail: 'Earth rotates once every 24 hours (causing day and night) and revolves around the Sun once every ~365.25 days.',
  },
  {
    id: 'solar_system',
    title: '2. The Solar System',
    detail: 'Consists of the Sun at the centre, 8 planets, their natural satellites (moons), asteroids, and comets bound by the Sun’s gravity.',
  },
  {
    id: 'milky_way',
    title: '3. Milky Way Galaxy (Akasha Ganga)',
    detail: 'A huge spiral band of billions of stars, gas, and dust—our Solar System is just one tiny part of the Milky Way!',
  },
  {
    id: 'universe',
    title: '4. The Universe',
    detail: 'Contains billions of galaxies like the Milky Way stretching across vast cosmic space.',
  },
];

export default function BeyondEarthLab({
  initialSection = '12.1',
  activeSection,
  onSectionChange,
  // 12.1 Optional voice-control props
  constellationId: externalConstellationId,
  onConstellationChange,
  showLines: externalShowLines,
  onShowLinesChange,
  // 12.2 Optional voice-control props
  skyLocation: externalSkyLocation,
  onSkyLocationChange,
  // 12.3 Optional voice-control props
  selectedPlanetId: externalPlanetId,
  onPlanetChange,
  // 12.4 Optional voice-control props
  spaceBodyTab: externalSpaceBodyTab,
  onSpaceBodyTabChange,
  // 12.5 Optional voice-control props
  cosmicScaleId: externalCosmicScaleId,
  onCosmicScaleChange,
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

  // 12.1 Constellations & Pole Star
  const [internalConstellationId, setInternalConstellationId] = useState('big_dipper');
  const constellationId = externalConstellationId ?? internalConstellationId;
  const setConstellationId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(constellationId) : valOrFn;
    setInternalConstellationId(next);
    if (onConstellationChange) onConstellationChange(next);
  };

  const [internalShowLines, setInternalShowLines] = useState(true);
  const showLines = externalShowLines ?? internalShowLines;
  const setShowLines = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(showLines) : valOrFn;
    setInternalShowLines(next);
    if (onShowLinesChange) onShowLinesChange(next);
  };
  const activeConstellation = CONSTELLATIONS.find((c) => c.id === constellationId) || CONSTELLATIONS[0];

  // 12.2 Night Sky Light Pollution
  const [internalSkyLocation, setInternalSkyLocation] = useState('village'); // 'city' | 'village'
  const skyLocation = externalSkyLocation ?? internalSkyLocation;
  const setSkyLocation = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(skyLocation) : valOrFn;
    setInternalSkyLocation(next);
    if (onSkyLocationChange) onSkyLocationChange(next);
  };

  // 12.3 Solar System Planets
  const [internalPlanetId, setInternalPlanetId] = useState('earth');
  const selectedPlanetId = externalPlanetId ?? internalPlanetId;
  const setSelectedPlanetId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(selectedPlanetId) : valOrFn;
    setInternalPlanetId(next);
    if (onPlanetChange) onPlanetChange(next);
  };
  const activePlanet = PLANETS.find((p) => p.id === selectedPlanetId) || PLANETS[2];

  // 12.4 Moon, Asteroids & Comets
  const [internalSpaceBodyTab, setInternalSpaceBodyTab] = useState('moon'); // 'moon' | 'asteroids' | 'comet'
  const spaceBodyTab = externalSpaceBodyTab ?? internalSpaceBodyTab;
  const setSpaceBodyTab = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(spaceBodyTab) : valOrFn;
    setInternalSpaceBodyTab(next);
    if (onSpaceBodyTabChange) onSpaceBodyTabChange(next);
  };

  // 12.5 Cosmic Scale
  const [internalCosmicScaleId, setInternalCosmicScaleId] = useState('milky_way');
  const cosmicScaleId = externalCosmicScaleId ?? internalCosmicScaleId;
  const setCosmicScaleId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(cosmicScaleId) : valOrFn;
    setInternalCosmicScaleId(next);
    if (onCosmicScaleChange) onCosmicScaleChange(next);
  };
  const activeScale = COSMIC_SCALES.find((s) => s.id === cosmicScaleId) || COSMIC_SCALES[2];

  const handleReset = () => {
    setConstellationId('big_dipper');
    setShowLines(true);
    setSkyLocation('village');
    setSelectedPlanetId('earth');
    setSpaceBodyTab('moon');
    setCosmicScaleId('milky_way');
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 12 (Complete)</span>
          <h3 style={styles.title}>Beyond Earth — Night Sky &amp; Solar System Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      {/* Section Tabs (12.1 – 12.5) */}
      <div style={styles.tabs}>
        {[
          { id: '12.1', label: '12.1 Stars & Constellations' },
          { id: '12.2', label: '12.2 Night Sky & Light Pollution' },
          { id: '12.3', label: '12.3 Solar System (8 Planets)' },
          { id: '12.4', label: '12.4 Moon, Asteroids & Comets' },
          { id: '12.5', label: '12.5 Milky Way & Universe' },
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

      {/* ==================== SECTION 12.1: STARS & CONSTELLATIONS ==================== */}
      {section === '12.1' && (
        <>
          <div style={styles.controlBox}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '7px' }}>
              <label style={{ ...styles.label, marginBottom: 0 }}>
                <Compass size={13} style={{ verticalAlign: 'middle' }} /> Select a Constellation Pattern (Activities 12.1 &amp; 12.2):
              </label>
              <button
                type="button"
                onClick={() => setShowLines((s) => !s)}
                style={showLines ? styles.pillActive : styles.primaryActionBtn}
              >
                {showLines ? 'Hide Connecting Lines' : 'Show Constellation Lines'}
              </button>
            </div>
            <div style={styles.btnGroup}>
              {CONSTELLATIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setConstellationId(c.id)}
                  style={constellationId === c.id ? styles.pillActive : styles.pill}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 165" style={styles.svg}>
              <rect x="0" y="0" width="520" height="165" fill="#0f172a" rx="10" />

              {/* Twinkling Background Stars */}
              {[
                [42, 26], [96, 128], [150, 24], [385, 132], [472, 34], [440, 118], [66, 86],
              ].map(([sx, sy], idx) => (
                <circle
                  key={idx}
                  cx={sx}
                  cy={sy}
                  r={1.4 + Math.sin(tick * 0.25 + idx) * 0.6}
                  fill="#cbd5e1"
                />
              ))}

              {constellationId === 'big_dipper' && (
                <>
                  {/* 7 Stars of Big Dipper (Saptarishi) + Pointer Line to Pole Star */}
                  {(() => {
                    const stars = [
                      [115, 76],
                      [155, 68],
                      [192, 78],
                      [225, 92],
                      [228, 122],
                      [272, 120],
                      [274, 88],
                    ];
                    const poleStar = [375, 36];
                    return (
                      <>
                        {showLines && (
                          <>
                            <polyline
                              points={stars.map((p) => p.join(',')).join(' ')}
                              fill="none"
                              stroke="#38bdf8"
                              strokeWidth="1.6"
                            />
                            <line
                              x1={stars[5][0]}
                              y1={stars[5][1]}
                              x2={poleStar[0]}
                              y2={poleStar[1]}
                              stroke="#facc15"
                              strokeWidth="1.4"
                              strokeDasharray="5 4"
                            />
                          </>
                        )}
                        {stars.map(([x, y], i) => (
                          <circle key={i} cx={x} cy={y} r="4.2" fill="#f8fafc" />
                        ))}
                        <circle cx={poleStar[0]} cy={poleStar[1]} r="5.5" fill="#facc15" />
                        <text x={poleStar[0]} y="22" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fde047">
                          Pole Star (Dhruva Tara — North)
                        </text>
                        <text x="195" y="144" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#7dd3fc">
                          Big Dipper (Saptarishi)
                        </text>
                      </>
                    );
                  })()}
                </>
              )}

              {constellationId === 'orion' && (
                <>
                  {(() => {
                    const shouldersFeet = [
                      [195, 36],
                      [285, 42],
                      [278, 126],
                      [198, 122],
                    ];
                    const belt = [
                      [226, 82],
                      [240, 80],
                      [254, 78],
                    ];
                    return (
                      <>
                        {showLines && (
                          <>
                            <polygon
                              points={shouldersFeet.map((p) => p.join(',')).join(' ')}
                              fill="none"
                              stroke="#38bdf8"
                              strokeWidth="1.5"
                            />
                            <line x1="226" y1="82" x2="254" y2="78" stroke="#facc15" strokeWidth="2" />
                            <line x1="254" y1="78" x2="385" y2="62" stroke="#38bdf8" strokeDasharray="4 4" />
                          </>
                        )}
                        {shouldersFeet.map(([x, y], i) => (
                          <circle key={i} cx={x} cy={y} r="4.5" fill="#f8fafc" />
                        ))}
                        {belt.map(([x, y], i) => (
                          <circle key={i} cx={x} cy={y} r="4" fill="#fde047" />
                        ))}
                        <circle cx="385" cy="62" r="5.5" fill="#7dd3fc" />
                        <text x="385" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7dd3fc">
                          Sirius (Brightest Star)
                        </text>
                        <text x="240" y="146" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e2e8f0">
                          Orion’s 3 Belt Stars point toward Sirius!
                        </text>
                      </>
                    );
                  })()}
                </>
              )}

              {constellationId === 'canis_major' && (
                <>
                  {(() => {
                    const dogStars = [
                      [230, 52], // Sirius
                      [205, 68],
                      [255, 72],
                      [235, 98],
                      [202, 124],
                      [276, 122],
                    ];
                    return (
                      <>
                        {showLines && (
                          <polyline
                            points="205,68 230,52 255,72 235,98 202,124 235,98 276,122"
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="1.6"
                          />
                        )}
                        {dogStars.map(([x, y], i) => (
                          <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r={i === 0 ? 6.5 : 3.8}
                            fill={i === 0 ? '#7dd3fc' : '#f8fafc'}
                          />
                        ))}
                        <text x="230" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#7dd3fc">
                          Sirius (Brightest Star in Night Sky)
                        </text>
                        <text x="240" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e2e8f0">
                          Canis Major (The Great Dog)
                        </text>
                      </>
                    );
                  })()}
                </>
              )}
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              <strong>Pattern:</strong> {activeConstellation.pattern}. <strong>How to Find:</strong> {activeConstellation.tip}
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 12.2: NIGHT SKY & LIGHT POLLUTION ==================== */}
      {section === '12.2' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Eye size={13} style={{ verticalAlign: 'middle' }} /> Activity 12.3: Compare Star Visibility in a Village vs. a Bright City:
            </label>
            <div style={styles.btnGroup}>
              <button
                type="button"
                onClick={() => setSkyLocation('village')}
                style={skyLocation === 'village' ? styles.pillActive : styles.primaryActionBtn}
              >
                Dark Village / Open Hilltop (Clear Sky)
              </button>
              <button
                type="button"
                onClick={() => setSkyLocation('city')}
                style={skyLocation === 'city' ? styles.pillActive : styles.pill}
              >
                Bright City (High Light Pollution)
              </button>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect
                x="0"
                y="0"
                width="520"
                height="155"
                fill={skyLocation === 'village' ? '#020617' : '#334155'}
                rx="10"
              />

              {/* Faint Milky Way Band & Extra Stars Visible Only in Dark Village Sky */}
              {skyLocation === 'village' && (
                <>
                  <path
                    d="M 45 125 Q 250 55, 475 20"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="26"
                    strokeOpacity="0.14"
                  />
                  {Array.from({ length: 28 }).map((_, idx) => {
                    const x = 35 + ((idx * 37) % 450);
                    const y = 18 + ((idx * 23) % 92);
                    return (
                      <circle
                        key={idx}
                        cx={x}
                        cy={y}
                        r={1.3 + (idx % 3) * 0.5}
                        fill="#f8fafc"
                        fillOpacity={0.55 + Math.sin(tick * 0.2 + idx) * 0.35}
                      />
                    );
                  })}
                </>
              )}

              {/* Brightest 4 Stars Visible Even in City */}
              {[
                [120, 36],
                [245, 28],
                [360, 44],
                [430, 32],
              ].map(([bx, by], i) => (
                <circle key={i} cx={bx} cy={by} r="3.2" fill="#fde047" />
              ))}

              {/* Horizon: Village Trees vs City Streetlights & Buildings */}
              {skyLocation === 'village' ? (
                <rect x="0" y="122" width="520" height="33" fill="#064e3b" />
              ) : (
                <>
                  <rect x="0" y="114" width="520" height="41" fill="#1e293b" />
                  {[75, 185, 295, 405].map((lx) => (
                    <g key={lx}>
                      <rect x={lx} y="92" width="38" height="24" fill="#475569" />
                      <circle cx={lx + 19} cy="88" r="14" fill="#fef08a" fillOpacity="0.32" />
                    </g>
                  ))}
                </>
              )}

              <text x="260" y="144" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#f8fafc">
                {skyLocation === 'village'
                  ? 'Dark, cloudless skies away from city glare reveal hundreds of faint stars and the Milky Way!'
                  : 'Excessive artificial light at night (light pollution) washes out faint stars and constellations.'}
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 12.3: SOLAR SYSTEM (8 PLANETS) ==================== */}
      {section === '12.3' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Orbit size={13} style={{ verticalAlign: 'middle' }} /> Click Any Planet to Inspect Its Orbit &amp; Features (Activity 12.4):
            </label>
            <div style={styles.btnGroup}>
              {PLANETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlanetId(p.id)}
                  style={selectedPlanetId === p.id ? styles.pillActive : styles.pill}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 175" style={styles.svg}>
              <rect x="0" y="0" width="520" height="175" fill="#090d16" rx="10" />

              {/* Sun at Centre of Left Solar Map */}
              <circle cx="175" cy="88" r={16 + Math.sin(tick * 0.15) * 1.2} fill="#facc15" />

              {/* Concentric Elliptical Orbits & Revolving Planets */}
              {PLANETS.map((p, idx) => {
                const angle = (tick * 0.025 * p.speed + idx * 0.9) % (Math.PI * 2);
                const rx = p.orbitR;
                const ry = p.orbitR * 0.48;
                const px = 175 + Math.cos(angle) * rx;
                const py = 88 + Math.sin(angle) * ry;
                const isSelected = p.id === selectedPlanetId;
                return (
                  <g
                    key={p.id}
                    onClick={() => setSelectedPlanetId(p.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <ellipse
                      cx="175"
                      cy="88"
                      rx={rx}
                      ry={ry}
                      fill="none"
                      stroke={isSelected ? '#38bdf8' : '#334155'}
                      strokeWidth={isSelected ? 1.5 : 0.9}
                    />
                    {p.hasRings && (
                      <ellipse
                        cx={px}
                        cy={py}
                        rx={p.size * 1.9}
                        ry={p.size * 0.65}
                        fill="none"
                        stroke="#fde047"
                        strokeWidth="1.4"
                      />
                    )}
                    <circle
                      cx={px}
                      cy={py}
                      r={isSelected ? p.size + 1.8 : p.size}
                      fill={p.color}
                      stroke={isSelected ? '#ffffff' : 'none'}
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}

              {/* Right Planet Info Card */}
              <rect x="342" y="20" width="164" height="134" rx="8" fill="#1e293b" stroke="#334155" />
              <text x="424" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill={activePlanet.color}>
                {activePlanet.name}
              </text>
              <text x="424" y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#94a3b8">
                {activePlanet.type}
              </text>
              <text x="424" y="92" textAnchor="middle" fontSize="10" fontWeight="600" fill="#e2e8f0">
                Orbits the Sun in a
              </text>
              <text x="424" y="107" textAnchor="middle" fontSize="10" fontWeight="600" fill="#e2e8f0">
                fixed elliptical path
              </text>
              <text x="424" y="132" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#38bdf8">
                (Shines by reflecting sunlight)
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{activePlanet.fact}</span>
          </p>
        </>
      )}

      {/* ==================== SECTION 12.4: MOON, ASTEROIDS & COMETS ==================== */}
      {section === '12.4' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Moon size={13} style={{ verticalAlign: 'middle' }} /> Explore Other Members of Our Solar System:
            </label>
            <div style={styles.btnGroup}>
              {[
                { id: 'moon', label: 'The Moon (Earth’s Satellite & Chandrayaan)' },
                { id: 'asteroids', label: 'Asteroid Belt (Between Mars & Jupiter)' },
                { id: 'comet', label: 'Comet & Glowing Tail' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSpaceBodyTab(t.id)}
                  style={spaceBodyTab === t.id ? styles.pillActive : styles.pill}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#0f172a" rx="10" />

              {spaceBodyTab === 'moon' && (
                <>
                  {/* Earth & Orbiting Moon */}
                  <circle cx="260" cy="74" r="22" fill="#38bdf8" />
                  <circle cx="260" cy="74" r="54" fill="none" stroke="#475569" strokeDasharray="4 4" />
                  {(() => {
                    const mAngle = (tick * 0.05) % (Math.PI * 2);
                    const mx = 260 + Math.cos(mAngle) * 54;
                    const my = 74 + Math.sin(mAngle) * 54;
                    return <circle cx={mx} cy={my} r="7.5" fill="#e2e8f0" />;
                  })()}
                  <text x="260" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#f8fafc">
                    The Moon orbits Earth in ~27 days; India’s Chandrayaan-3 landed near the Moon’s south pole!
                  </text>
                </>
              )}

              {spaceBodyTab === 'asteroids' && (
                <>
                  <circle cx="85" cy="74" r="18" fill="#facc15" />
                  <circle cx="165" cy="74" r="7" fill="#ef4444" />
                  <text x="165" y="96" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fca5a5">
                    Mars
                  </text>
                  {/* Rocky Asteroids Band */}
                  {Array.from({ length: 14 }).map((_, idx) => {
                    const ax = 225 + (idx % 4) * 14;
                    const ay = 34 + idx * 6 + Math.sin(tick * 0.1 + idx) * 2;
                    return <circle key={idx} cx={ax} cy={ay} r={2.2 + (idx % 2)} fill="#94a3b8" />;
                  })}
                  <circle cx="345" cy="74" r="14" fill="#f97316" />
                  <text x="345" y="102" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fdba74">
                    Jupiter
                  </text>
                  <text x="260" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#f8fafc">
                    Asteroids are small, rocky objects orbiting the Sun mostly between Mars and Jupiter.
                  </text>
                </>
              )}

              {spaceBodyTab === 'comet' && (
                <>
                  <circle cx="110" cy="74" r="22" fill="#facc15" />
                  {/* Comet Moving Near Sun with Tail Pointing Away from Sun */}
                  {(() => {
                    const cx = 250 + Math.sin(tick * 0.06) * 45;
                    return (
                      <g transform={`translate(${cx}, 68)`}>
                        <polygon points="0,-5 88,-18 88,18 0,5" fill="#7dd3fc" fillOpacity="0.45" />
                        <circle cx="0" cy="0" r="6" fill="#ffffff" />
                      </g>
                    );
                  })()}
                  <text x="260" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#f8fafc">
                    Comets are icy-dust visitors whose glowing tail always points AWAY from the Sun!
                  </text>
                </>
              )}
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 12.5: MILKY WAY & UNIVERSE ==================== */}
      {section === '12.5' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Globe size={13} style={{ verticalAlign: 'middle' }} /> Zoom Out Across Cosmic Scales:
            </label>
            <div style={styles.btnGroup}>
              {COSMIC_SCALES.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setCosmicScaleId(sc.id)}
                  style={cosmicScaleId === sc.id ? styles.pillActive : styles.pill}
                >
                  {sc.title}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 145" style={styles.svg}>
              <rect x="0" y="0" width="520" height="145" fill="#090d16" rx="10" />
              {COSMIC_SCALES.map((sc, idx) => {
                const cx = 82 + idx * 118;
                const active = cosmicScaleId === sc.id;
                return (
                  <g
                    key={sc.id}
                    onClick={() => setCosmicScaleId(sc.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx={cx}
                      cy="64"
                      r={18 + idx * 7}
                      fill={active ? '#0284c7' : '#1e293b'}
                      stroke={active ? '#38bdf8' : '#475569'}
                      strokeWidth={active ? 2.5 : 1.2}
                    />
                    <text x={cx} y="68" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
                      Scale {idx + 1}
                    </text>
                  </g>
                );
              })}
              <text x="260" y="130" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#f8fafc">
                {activeScale.title}
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{activeScale.detail}</span>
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
    maxHeight: '205px',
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