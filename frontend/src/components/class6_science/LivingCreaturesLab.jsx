import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles, Sprout, Sun, Bug, CheckCircle2, XCircle } from 'lucide-react';

// Section 10.1: Living vs Non-Living Specimens (Activity 10.1)
const SPECIMENS = [
  {
    id: 'pigeon',
    name: 'Pigeon (Bird)',
    isLiving: true,
    traits: {
      movement: true,
      growth: true,
      food: true,
      respiration: true,
      excretion: true,
      stimuli: true,
      reproduction: true,
    },
    note: 'A pigeon exhibits every characteristic of living beings—flying, eating grains, breathing, growing, responding to danger, and laying eggs.',
  },
  {
    id: 'mimosa',
    name: 'Touch-Me-Not Plant (Chhui-Mui)',
    isLiving: true,
    traits: {
      movement: true,
      growth: true,
      food: true,
      respiration: true,
      excretion: true,
      stimuli: true,
      reproduction: true,
    },
    note: 'Even though plants stay rooted in one place, they show internal and stimulus movement (folding leaves when touched), make food, respire, grow, and produce seeds.',
  },
  {
    id: 'toy_car',
    name: 'Battery Toy Car',
    isLiving: false,
    traits: {
      movement: true,
      growth: false,
      food: false,
      respiration: false,
      excretion: false,
      stimuli: false,
      reproduction: false,
    },
    note: 'A toy car moves using a battery, but it does NOT grow, breathe, eat food, excrete waste, or reproduce—so it is non-living!',
  },
  {
    id: 'rock',
    name: 'River Pebble / Rock',
    isLiving: false,
    traits: {
      movement: false,
      growth: false,
      food: false,
      respiration: false,
      excretion: false,
      stimuli: false,
      reproduction: false,
    },
    note: 'A rock shows none of the life processes—it is a non-living object.',
  },
];

// Section 10.2: Seed Germination Pots (Activity 10.2)
const GERMINATION_POTS = [
  {
    id: 'pot_a',
    label: 'Pot A: Dry Soil + Air + Sunlight',
    water: false,
    air: true,
    light: true,
    germinates: false,
    result: 'No Germination — Water is essential to soften the seed coat and activate growth.',
  },
  {
    id: 'pot_b',
    label: 'Pot B: Submerged in Water (No Air)',
    water: true,
    air: false,
    light: true,
    germinates: false,
    result: 'No Germination — Excess water blocks air (oxygen) needed by the seed to respire.',
  },
  {
    id: 'pot_c',
    label: 'Pot C: Moist Soil + Air + Dark Cupboard',
    water: true,
    air: true,
    light: false,
    germinates: true,
    result: 'Germinates! Both water and air are present; sunlight is not required for initial sprouting.',
  },
  {
    id: 'pot_d',
    label: 'Pot D: Moist Soil + Air + Sunlight',
    water: true,
    air: true,
    light: true,
    germinates: true,
    result: 'Healthy Germination! Sprouts well and develops green leaves once the shoot emerges.',
  },
];

// Section 10.4: Plant Life Cycle Stages (Activity 10.4)
const PLANT_STAGES = [
  { id: 0, title: '1. Dormant Seed', detail: 'A dry bean seed contains a tiny baby plant (embryo) and stored food inside a protective seed coat.' },
  { id: 1, title: '2. Germination (Root & Shoot)', detail: 'With water and air, the seed coat splits—the root (radicle) grows downward first, followed by the upward shoot (plumule).' },
  { id: 2, title: '3. Young Seedling', detail: 'Green leaves open and start making food using sunlight, air, and water.' },
  { id: 3, title: '4. Flowering Plant', detail: 'The mature plant grows taller, branches out, and develops flowers.' },
  { id: 4, title: '5. Pod & New Seeds', detail: 'Flowers develop into fruits/pods containing new seeds that can grow into the next generation.' },
];

// Section 10.5: Animal Life Cycles (Activities 10.5 & 10.6)
const ANIMAL_CYCLES = {
  mosquito: [
    { step: 0, name: '1. Egg Raft (on Stagnant Water)', detail: 'Female mosquitoes lay tiny eggs on still, stagnant water.' },
    { step: 1, name: '2. Larva (Wriggler)', detail: 'Worm-like larvae hatch and swim near the water surface to breathe air through a tube.' },
    { step: 2, name: '3. Pupa (Tumbler)', detail: 'Comma-shaped pupae rest near the surface while transforming internally.' },
    { step: 3, name: '4. Adult Mosquito', detail: 'The pupal case splits open and a winged adult mosquito emerges into the air.' },
  ],
  frog: [
    { step: 0, name: '1. Spawn (Jelly-Coated Eggs)', detail: 'Frogs lay clusters of jelly-coated eggs (spawn) in pond water.' },
    { step: 1, name: '2. Tadpole (Tail & Gills)', detail: 'Fish-like tadpoles hatch with a swimming tail and gills to breathe underwater.' },
    { step: 2, name: '3. Froglet (Legs Grow, Tail Shrinks)', detail: 'Hind legs and front legs grow while lungs develop and the tail gradually shortens.' },
    { step: 3, name: '4. Adult Frog (Land & Water)', detail: 'Tail disappears completely—the adult frog can live both in water and on land!' },
  ],
};

export default function LivingCreaturesLab({
  initialSection = '10.1',
  activeSection,
  onSectionChange,
  // 10.1 Optional voice-control props
  specimenId: externalSpecimenId,
  onSpecimenChange,
  // 10.2 Optional voice-control props
  potId: externalPotId,
  onPotChange,
  // 10.3 Optional voice-control props
  lightSide: externalLightSide,
  onLightSideChange,
  mimosaTouched: externalMimosaTouched,
  onMimosaTouchedChange,
  // 10.4 Optional voice-control props
  plantStageIdx: externalPlantStageIdx,
  onPlantStageChange,
  // 10.5 Optional voice-control props
  animalType: externalAnimalType,
  onAnimalTypeChange,
  animalStageIdx: externalAnimalStageIdx,
  onAnimalStageChange,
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
    const timer = setInterval(() => setTick((t) => (t + 1) % 10000), 65);
    return () => clearInterval(timer);
  }, []);

  // 10.1 Living vs Non-Living
  const [internalSpecimenId, setInternalSpecimenId] = useState('pigeon');
  const specimenId = externalSpecimenId ?? internalSpecimenId;
  const setSpecimenId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(specimenId) : valOrFn;
    setInternalSpecimenId(next);
    if (onSpecimenChange) onSpecimenChange(next);
  };
  const activeSpecimen = SPECIMENS.find((s) => s.id === specimenId) || SPECIMENS[0];

  // 10.2 Seed Germination
  const [internalPotId, setInternalPotId] = useState('pot_d');
  const potId = externalPotId ?? internalPotId;
  const setPotId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(potId) : valOrFn;
    setInternalPotId(next);
    if (onPotChange) onPotChange(next);
  };
  const activePot = GERMINATION_POTS.find((p) => p.id === potId) || GERMINATION_POTS[3];

  // 10.3 Plant Tropism & Stimulus Response
  const [internalLightSide, setInternalLightSide] = useState('right'); // 'left' | 'top' | 'right'
  const lightSide = externalLightSide ?? internalLightSide;
  const setLightSide = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(lightSide) : valOrFn;
    setInternalLightSide(next);
    if (onLightSideChange) onLightSideChange(next);
  };

  const [internalMimosaTouched, setInternalMimosaTouched] = useState(false);
  const mimosaTouched = externalMimosaTouched ?? internalMimosaTouched;
  const setMimosaTouched = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(mimosaTouched) : valOrFn;
    setInternalMimosaTouched(next);
    if (onMimosaTouchedChange) onMimosaTouchedChange(next);
  };

  // 10.4 Plant Life Cycle
  const [internalPlantStageIdx, setInternalPlantStageIdx] = useState(1);
  const plantStageIdx = externalPlantStageIdx ?? internalPlantStageIdx;
  const setPlantStageIdx = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(plantStageIdx) : valOrFn;
    setInternalPlantStageIdx(next);
    if (onPlantStageChange) onPlantStageChange(next);
  };
  const activePlantStage = PLANT_STAGES[plantStageIdx] || PLANT_STAGES[0];

  // 10.5 Animal Life Cycles
  const [internalAnimalType, setInternalAnimalType] = useState('frog'); // 'mosquito' | 'frog'
  const animalType = externalAnimalType ?? internalAnimalType;
  const setAnimalType = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(animalType) : valOrFn;
    setInternalAnimalType(next);
    if (onAnimalTypeChange) onAnimalTypeChange(next);
  };

  const [internalAnimalStageIdx, setInternalAnimalStageIdx] = useState(1);
  const animalStageIdx = externalAnimalStageIdx ?? internalAnimalStageIdx;
  const setAnimalStageIdx = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(animalStageIdx) : valOrFn;
    setInternalAnimalStageIdx(next);
    if (onAnimalStageChange) onAnimalStageChange(next);
  };
  const currentAnimalStages = ANIMAL_CYCLES[animalType] || ANIMAL_CYCLES.frog;
  const activeAnimalStage = currentAnimalStages[animalStageIdx] || currentAnimalStages[0];

  const handleReset = () => {
    setSpecimenId('pigeon');
    setPotId('pot_d');
    setLightSide('right');
    setMimosaTouched(false);
    setPlantStageIdx(1);
    setAnimalType('frog');
    setAnimalStageIdx(1);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 10 (Complete)</span>
          <h3 style={styles.title}>Living Creatures: Exploring their Characteristics — Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      {/* Section Tabs (10.1 – 10.5) */}
      <div style={styles.tabs}>
        {[
          { id: '10.1', label: '10.1 Living vs Non-Living' },
          { id: '10.2', label: '10.2 Seed Germination' },
          { id: '10.3', label: '10.3 Growth & Stimulus' },
          { id: '10.4', label: '10.4 Plant Life Cycle' },
          { id: '10.5', label: '10.5 Mosquito & Frog Cycles' },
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

      {/* ==================== SECTION 10.1: LIVING VS NON-LIVING ==================== */}
      {section === '10.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Select an Object or Organism to Check Life Characteristics (Activity 10.1):</label>
            <div style={styles.btnGroup}>
              {SPECIMENS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSpecimenId(s.id)}
                  style={specimenId === s.id ? styles.pillActive : styles.pill}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <div style={{ padding: '12px', background: '#f8fafc' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>{activeSpecimen.name}</strong>
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: '999px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    background: activeSpecimen.isLiving ? '#dcfce7' : '#fee2e2',
                    color: activeSpecimen.isLiving ? '#166534' : '#991b1b',
                  }}
                >
                  {activeSpecimen.isLiving ? 'LIVING BEING' : 'NON-LIVING THING'}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: '7px' }}>
                {[
                  { key: 'movement', label: 'Movement' },
                  { key: 'growth', label: 'Growth' },
                  { key: 'food', label: 'Needs Food' },
                  { key: 'respiration', label: 'Respiration' },
                  { key: 'excretion', label: 'Excretion' },
                  { key: 'stimuli', label: 'Responds to Stimuli' },
                  { key: 'reproduction', label: 'Reproduction' },
                ].map((trait) => {
                  const hasTrait = activeSpecimen.traits[trait.key];
                  return (
                    <div
                      key={trait.key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 9px',
                        borderRadius: '7px',
                        background: '#ffffff',
                        border: `1px solid ${hasTrait ? '#86efac' : '#fecaca'}`,
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color: hasTrait ? '#166534' : '#991b1b',
                      }}
                    >
                      {hasTrait ? <CheckCircle2 size={14} color="#16a34a" /> : <XCircle size={14} color="#dc2626" />}
                      <span>{trait.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{activeSpecimen.note}</span>
          </p>
        </>
      )}

      {/* ==================== SECTION 10.2: SEED GERMINATION CONDITIONS ==================== */}
      {section === '10.2' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Sprout size={13} style={{ verticalAlign: 'middle' }} /> Activity 10.2: Test Which Conditions a Bean Seed Needs to Germinate:
            </label>
            <div style={styles.btnGroup}>
              {GERMINATION_POTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPotId(p.id)}
                  style={potId === p.id ? styles.pillActive : styles.pill}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill={activePot.light ? '#f8fafc' : '#1e293b'} rx="10" />

              {/* Sunlight Badge if Light ON */}
              {activePot.light && <circle cx="465" cy="30" r="16" fill="#facc15" />}

              {/* Pot / Beaker */}
              <polygon points="195,58 325,58 310,126 210,126" fill="#d97706" stroke="#92400e" strokeWidth="2" />
              {/* Soil or Excess Water Fill */}
              {activePot.id === 'pot_b' ? (
                <rect x="202" y="64" width="116" height="58" fill="#38bdf8" fillOpacity="0.85" />
              ) : (
                <rect x="204" y="76" width="112" height="46" fill={activePot.water ? '#78350f' : '#d6d3d1'} />
              )}

              {/* Bean Seed & Animated Sprout if Germinating */}
              <ellipse cx="260" cy="92" rx="10" ry="6" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5" />
              {activePot.germinates && (
                <>
                  {/* Downward Root */}
                  <path
                    d="M 260 98 Q 254 110, 262 120"
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {/* Upward Shoot & Leaves */}
                  {(() => {
                    const sway = Math.sin(tick * 0.14) * 3;
                    return (
                      <g transform={`translate(${sway}, 0)`}>
                        <path d="M 260 86 Q 260 62, 260 44" fill="none" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
                        <ellipse
                          cx="248"
                          cy="46"
                          rx="11"
                          ry="5"
                          fill={activePot.light ? '#16a34a' : '#fde047'}
                          transform="rotate(-20 248 46)"
                        />
                        <ellipse
                          cx="272"
                          cy="46"
                          rx="11"
                          ry="5"
                          fill={activePot.light ? '#16a34a' : '#fde047'}
                          transform="rotate(20 272 46)"
                        />
                      </g>
                    );
                  })()}
                </>
              )}

              {/* Status Checklist Box */}
              <rect x="24" y="26" width="145" height="86" rx="8" fill="#ffffff" stroke="#cbd5e1" />
              <text x="36" y="48" fontSize="11" fontWeight="700" fill={activePot.water ? '#059669' : '#dc2626'}>
                Water: {activePot.water ? 'Present' : 'Absent'}
              </text>
              <text x="36" y="68" fontSize="11" fontWeight="700" fill={activePot.air ? '#059669' : '#dc2626'}>
                Air (O₂): {activePot.air ? 'Present' : 'Blocked'}
              </text>
              <text x="36" y="88" fontSize="11" fontWeight="700" fill="#334155">
                Light: {activePot.light ? 'Sunlight' : 'Darkness'}
              </text>

              <text
                x="260"
                y="145"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={activePot.light ? '#0f172a' : '#f8fafc'}
              >
                {activePot.result}
              </text>
            </svg>
          </div>
        </>
      )}

      {/* ==================== SECTION 10.3: PLANT GROWTH & RESPONSE TO STIMULI ==================== */}
      {section === '10.3' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Sun size={13} style={{ verticalAlign: 'middle' }} /> 1. Direction of Plant Growth (Activity 10.3):
              </label>
              <div style={styles.btnGroup}>
                {[
                  { id: 'left', label: 'Window Light on Left' },
                  { id: 'top', label: 'Overhead Sun' },
                  { id: 'right', label: 'Window Light on Right' },
                ].map((dir) => (
                  <button
                    key={dir.id}
                    type="button"
                    onClick={() => setLightSide(dir.id)}
                    style={lightSide === dir.id ? styles.pillActive : styles.pill}
                  >
                    {dir.label}
                  </button>
                ))}
              </div>
              <svg viewBox="0 0 240 125" style={styles.svg}>
                <rect x="0" y="0" width="240" height="125" fill="#f8fafc" rx="8" />
                {/* Sun Position */}
                <circle
                  cx={lightSide === 'left' ? 34 : lightSide === 'right' ? 206 : 120}
                  cy="22"
                  r={12 + Math.sin(tick * 0.15) * 1.5}
                  fill="#facc15"
                />
                {/* Pot */}
                <polygon points="92,76 148,76 140,114 100,114" fill="#d97706" />
                {/* Root Always Growing Downward */}
                <path d="M 120 82 L 120 108 M 120 92 L 110 104 M 120 96 L 130 106" stroke="#fef08a" strokeWidth="2" fill="none" />
                {/* Shoot Bending Toward Light */}
                {(() => {
                  const tipX = lightSide === 'left' ? 76 : lightSide === 'right' ? 164 : 120;
                  return (
                    <>
                      <path
                        d={`M 120 76 Q 120 52, ${tipX} 36`}
                        fill="none"
                        stroke="#16a34a"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <circle cx={tipX} cy="36" r="7" fill="#22c55e" />
                    </>
                  );
                })()}
                <text x="120" y="122" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                  Shoot bends toward light; root grows downward!
                </text>
              </svg>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>2. Touch-Me-Not (Mimosa) Stimulus Response:</label>
              <button
                type="button"
                onClick={() => setMimosaTouched((t) => !t)}
                style={mimosaTouched ? styles.pillActive : styles.primaryActionBtn}
              >
                {mimosaTouched ? 'Leaves Folded! (Click to Relax)' : 'Touch the Mimosa Leaves'}
              </button>
              <svg viewBox="0 0 240 125" style={styles.svg}>
                <rect x="0" y="0" width="240" height="125" fill="#f8fafc" rx="8" />
                <line x1="120" y1="108" x2="120" y2="36" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
                {[48, 68, 88].map((ly) => {
                  const angle = mimosaTouched ? 52 : 12 + Math.sin(tick * 0.12) * 3;
                  return (
                    <g key={ly}>
                      <ellipse
                        cx="96"
                        cy={ly}
                        rx="20"
                        ry={mimosaTouched ? 3 : 6}
                        fill="#22c55e"
                        transform={`rotate(${-angle} 120 ${ly})`}
                      />
                      <ellipse
                        cx="144"
                        cy={ly}
                        rx="20"
                        ry={mimosaTouched ? 3 : 6}
                        fill="#22c55e"
                        transform={`rotate(${angle} 120 ${ly})`}
                      />
                    </g>
                  );
                })}
                <text x="120" y="122" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                  {mimosaTouched ? 'Leaflets fold inward in response to touch!' : 'Open leaflets sensitive to touch stimulus'}
                </text>
              </svg>
            </div>
          </div>
        </>
      )}

      {/* ==================== SECTION 10.4: PLANT LIFE CYCLE ==================== */}
      {section === '10.4' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Step Through the Life Cycle of a Bean Plant (Activity 10.4):</label>
            <div style={styles.btnGroup}>
              {PLANT_STAGES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setPlantStageIdx(st.id)}
                  style={plantStageIdx === st.id ? styles.pillActive : styles.pill}
                >
                  {st.title}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 145" style={styles.svg}>
              <rect x="0" y="0" width="520" height="145" fill="#f8fafc" rx="10" />
              <rect x="40" y="96" width="440" height="22" rx="4" fill="#92400e" />

              {PLANT_STAGES.map((st, idx) => {
                const cx = 85 + idx * 88;
                const active = plantStageIdx === idx;
                return (
                  <g
                    key={st.id}
                    onClick={() => setPlantStageIdx(idx)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx={cx}
                      cy="54"
                      r={active ? 28 : 22}
                      fill={active ? '#dcfce7' : '#ffffff'}
                      stroke={active ? '#16a34a' : '#cbd5e1'}
                      strokeWidth={active ? 2.5 : 1.5}
                    />
                    <text x={cx} y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#065f46">
                      Stage {idx + 1}
                    </text>
                  </g>
                );
              })}

              <text x="260" y="136" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {activePlantStage.title} — Continuous cycle from seed to new seeds!
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{activePlantStage.detail}</span>
          </p>
        </>
      )}

      {/* ==================== SECTION 10.5: ANIMAL LIFE CYCLES ==================== */}
      {section === '10.5' && (
        <>
          <div style={styles.controlBox}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <label style={{ ...styles.label, marginBottom: 0 }}>
                <Bug size={13} style={{ verticalAlign: 'middle' }} /> Compare Animal Life Cycles (Activities 10.5 &amp; 10.6):
              </label>
              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => {
                    setAnimalType('frog');
                    setAnimalStageIdx(0);
                  }}
                  style={animalType === 'frog' ? styles.pillActive : styles.pill}
                >
                  Life Cycle of a Frog
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAnimalType('mosquito');
                    setAnimalStageIdx(0);
                  }}
                  style={animalType === 'mosquito' ? styles.pillActive : styles.pill}
                >
                  Life Cycle of a Mosquito
                </button>
              </div>
            </div>

            <div style={styles.btnGroup}>
              {currentAnimalStages.map((st) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setAnimalStageIdx(st.step)}
                  style={animalStageIdx === st.step ? styles.pillActive : styles.pill}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 145" style={styles.svg}>
              <rect x="0" y="0" width="520" height="145" fill="#f0f9ff" rx="10" />
              {/* Pond Water Surface */}
              <rect x="30" y="64" width="460" height="58" rx="8" fill="#bae6fd" stroke="#38bdf8" />

              {currentAnimalStages.map((st, idx) => {
                const cx = 95 + idx * 110;
                const active = animalStageIdx === idx;
                const bobY = active ? Math.sin(tick * 0.2) * 3 : 0;
                return (
                  <g
                    key={st.step}
                    transform={`translate(${cx}, ${72 + bobY})`}
                    onClick={() => setAnimalStageIdx(idx)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx="0"
                      cy="0"
                      r={active ? 26 : 20}
                      fill={active ? '#0284c7' : '#ffffff'}
                      stroke="#0369a1"
                      strokeWidth="2"
                    />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="800"
                      fill={active ? '#ffffff' : '#0369a1'}
                    >
                      Stage {idx + 1}
                    </text>
                  </g>
                );
              })}

              <text x="260" y="138" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {activeAnimalStage.name}
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              {activeAnimalStage.detail}
              {animalType === 'mosquito' &&
                ' Tip: Preventing stagnant water stops mosquito larvae and pupae from breathing at the surface!'}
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