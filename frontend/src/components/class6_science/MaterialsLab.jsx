import React, { useState } from 'react';
import { RotateCcw, Sparkles, Eye, Droplets, Scale, Layers } from 'lucide-react';

// Section 6.1: Objects & Materials (Activities 6.1 & 6.2)
const EVERYDAY_OBJECTS = [
  { id: 'tumbler', name: 'Drinking Tumbler', materials: ['Glass', 'Steel', 'Plastic'], note: 'A tumbler can be made from glass, stainless steel, or plastic depending on use (water vs. hot tea).' },
  { id: 'chair', name: 'Classroom Chair', materials: ['Wood', 'Metal', 'Plastic'], note: 'Chairs can be crafted from wood, iron/steel frames, or moulded plastic.' },
  { id: 'shoe', name: 'School Shoe', materials: ['Leather', 'Rubber', 'Cotton'], note: 'A single shoe combines multiple materials: leather/canvas upper, rubber sole, and cotton laces.' },
  { id: 'spoon', name: 'Cooking Spoon', materials: ['Steel', 'Wood', 'Plastic'], note: 'Metal spoons conduct heat, while wooden or silicone handles stay cool.' },
  { id: 'notebook', name: 'Science Notebook', materials: ['Paper', 'Cardboard', 'Metal'], note: 'Made from wood-pulp paper sheets, cardboard cover, and steel staple pins.' },
];

// Section 6.2: Lustre & Hardness Samples (Activities 6.3 & 6.4)
const SURFACE_SAMPLES = [
  { id: 'copper', name: 'Copper Wire', hasLustre: true, isHard: true, rawColor: '#92400e', polishedColor: '#f97316', detail: 'Dull oxide layer on outside; shines brightly (lustrous) when freshly cut or rubbed with sandpaper!' },
  { id: 'iron', name: 'Iron Rod', hasLustre: true, isHard: true, rawColor: '#475569', polishedColor: '#cbd5e1', detail: 'Hard metal that cannot be scratched easily; shows metallic shine on a freshly rubbed surface.' },
  { id: 'aluminium', name: 'Aluminium Foil/Strip', hasLustre: true, isHard: true, rawColor: '#94a3b8', polishedColor: '#f1f5f9', detail: 'Lustrous and hard compared to chalk or wax.' },
  { id: 'wood', name: 'Wooden Block', hasLustre: false, isHard: true, rawColor: '#b45309', polishedColor: '#b45309', detail: 'Non-lustrous (does not shine like metals) and hard to compress.' },
  { id: 'chalk', name: 'Chalk Piece', hasLustre: false, isHard: false, rawColor: '#f8fafc', polishedColor: '#f8fafc', detail: 'Non-lustrous and soft—easily scratched and powdered with a key or fingernail.' },
  { id: 'candle', name: 'Candle Wax', hasLustre: false, isHard: false, rawColor: '#fef3c7', polishedColor: '#fef3c7', detail: 'Soft material—can be scratched or compressed easily without metallic lustre.' },
];

// Section 6.3: Transparency Samples (Activity 6.5)
const TRANSPARENCY_SAMPLES = [
  { id: 'clear_glass', name: 'Clear Glass Sheet', category: 'Transparent', opacity: 0.15, tint: '#bae6fd', desc: 'Light passes completely through; object behind is seen clearly.' },
  { id: 'frosted_glass', name: 'Frosted Glass / Oiled Paper', category: 'Translucent', opacity: 0.65, tint: '#e2e8f0', desc: 'Light passes partially; object behind looks blurred/fuzzy.' },
  { id: 'wood_plank', name: 'Wooden Plank', category: 'Opaque', opacity: 1.0, tint: '#92400e', desc: 'Blocks light completely; nothing can be seen through it.' },
  { id: 'clean_water', name: 'Clean Water in Beaker', category: 'Transparent', opacity: 0.2, tint: '#7dd3fc', desc: 'Allows light to pass clearly so submerged objects are visible.' },
  { id: 'steel_plate', name: 'Stainless Steel Plate', category: 'Opaque', opacity: 1.0, tint: '#64748b', desc: 'Opaque metal—completely blocks light.' },
];

// Section 6.4: Solubility in Water (Activity 6.6)
const WATER_MIXTURES = [
  { id: 'salt', name: 'Common Salt', type: 'Solid', soluble: true, behavior: 'Dissolves completely on stirring; disappears into clear water.', color: 'transparent', floats: false },
  { id: 'sugar', name: 'Sugar Crystals', type: 'Solid', soluble: true, behavior: 'Soluble in water; forms a uniform clear solution.', color: 'transparent', floats: false },
  { id: 'chalk', name: 'Chalk Powder', type: 'Solid', soluble: false, behavior: 'Insoluble in water; makes water cloudy and settles at the bottom.', color: '#f1f5f9', floats: false },
  { id: 'sand', name: 'River Sand', type: 'Solid', soluble: false, behavior: 'Insoluble and heavier than water; sinks to the bottom.', color: '#d97706', floats: false },
  { id: 'sawdust', name: 'Sawdust', type: 'Solid', soluble: false, behavior: 'Insoluble in water and floats on top of the surface.', color: '#b45309', floats: true },
  { id: 'vinegar', name: 'Vinegar', type: 'Liquid', soluble: true, behavior: 'Miscible liquid—mixes completely with water.', color: 'transparent', floats: false },
  { id: 'oil', name: 'Mustard Oil', type: 'Liquid', soluble: false, behavior: 'Immiscible liquid—does not mix and forms a separate floating layer on top.', color: '#eab308', floats: true },
];

// Section 6.5: Mass & Volume Comparison (Activities 6.7 & 6.8)
const MASS_CUBES = [
  { id: 'wood_cube', name: 'Wooden Cube (100 cm³)', massGrams: 70, color: '#b45309' },
  { id: 'iron_cube', name: 'Iron Cube (100 cm³)', massGrams: 785, color: '#475569' },
  { id: 'cotton_bag', name: 'Loose Cotton Bag (100 cm³)', massGrams: 15, color: '#f1f5f9' },
];

export default function MaterialsLab({
  initialSection = '6.1',
  activeSection,
  onSectionChange,
  // 6.1 Optional voice-control props
  selectedObjId: externalObjId,
  onObjChange,
  // 6.2 Optional voice-control props
  surfaceId: externalSurfaceId,
  onSurfaceChange,
  rubbedSurface: externalRubbedSurface,
  onRubbedSurfaceChange,
  scratchedSurface: externalScratchedSurface,
  onScratchedSurfaceChange,
  // 6.3 Optional voice-control props
  transSampleId: externalTransSampleId,
  onTransSampleChange,
  // 6.4 Optional voice-control props
  mixtureId: externalMixtureId,
  onMixtureChange,
  isStirred: externalIsStirred,
  onIsStirredChange,
  // 6.5 Optional voice-control props
  cubeId: externalCubeId,
  onCubeChange,
  addedVolumeMl: externalAddedVolumeMl,
  onAddedVolumeChange,
} = {}) {
  const [internalSection, setInternalSection] = useState(initialSection);
  const section = activeSection ?? internalSection;
  const setSection = (nextSection) => {
    setInternalSection(nextSection);
    if (onSectionChange) onSectionChange(nextSection);
  };

  // 6.1 Observing & Grouping Objects
  const [internalObjId, setInternalObjId] = useState('tumbler');
  const selectedObjId = externalObjId ?? internalObjId;
  const setSelectedObjId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(selectedObjId) : valOrFn;
    setInternalObjId(next);
    if (onObjChange) onObjChange(next);
  };
  const activeObj = EVERYDAY_OBJECTS.find((o) => o.id === selectedObjId) || EVERYDAY_OBJECTS[0];

  // 6.2 Lustre & Hardness
  const [internalSurfaceId, setInternalSurfaceId] = useState('copper');
  const surfaceId = externalSurfaceId ?? internalSurfaceId;
  const setSurfaceId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(surfaceId) : valOrFn;
    setInternalSurfaceId(next);
    if (onSurfaceChange) onSurfaceChange(next);
  };

  const [internalRubbedSurface, setInternalRubbedSurface] = useState(false);
  const rubbedSurface = externalRubbedSurface ?? internalRubbedSurface;
  const setRubbedSurface = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(rubbedSurface) : valOrFn;
    setInternalRubbedSurface(next);
    if (onRubbedSurfaceChange) onRubbedSurfaceChange(next);
  };

  const [internalScratchedSurface, setInternalScratchedSurface] = useState(false);
  const scratchedSurface = externalScratchedSurface ?? internalScratchedSurface;
  const setScratchedSurface = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(scratchedSurface) : valOrFn;
    setInternalScratchedSurface(next);
    if (onScratchedSurfaceChange) onScratchedSurfaceChange(next);
  };
  const activeSurface = SURFACE_SAMPLES.find((s) => s.id === surfaceId) || SURFACE_SAMPLES[0];

  // 6.3 Transparency
  const [internalTransSampleId, setInternalTransSampleId] = useState('clear_glass');
  const transSampleId = externalTransSampleId ?? internalTransSampleId;
  const setTransSampleId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(transSampleId) : valOrFn;
    setInternalTransSampleId(next);
    if (onTransSampleChange) onTransSampleChange(next);
  };
  const [testedTransIds, setTestedTransIds] = useState(['clear_glass', 'wood_plank']);
  const activeTrans = TRANSPARENCY_SAMPLES.find((t) => t.id === transSampleId) || TRANSPARENCY_SAMPLES[0];

  // 6.4 Solubility in Water
  const [internalMixtureId, setInternalMixtureId] = useState('salt');
  const mixtureId = externalMixtureId ?? internalMixtureId;
  const setMixtureId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(mixtureId) : valOrFn;
    setInternalMixtureId(next);
    if (onMixtureChange) onMixtureChange(next);
  };

  const [internalIsStirred, setInternalIsStirred] = useState(false);
  const isStirred = externalIsStirred ?? internalIsStirred;
  const setIsStirred = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(isStirred) : valOrFn;
    setInternalIsStirred(next);
    if (onIsStirredChange) onIsStirredChange(next);
  };
  const [testedMixIds, setTestedMixIds] = useState(['salt', 'sand']);
  const activeMix = WATER_MIXTURES.find((m) => m.id === mixtureId) || WATER_MIXTURES[0];

  // 6.5 Mass & Volume (Matter)
  const [internalCubeId, setInternalCubeId] = useState('iron_cube');
  const cubeId = externalCubeId ?? internalCubeId;
  const setCubeId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(cubeId) : valOrFn;
    setInternalCubeId(next);
    if (onCubeChange) onCubeChange(next);
  };

  const [internalAddedVolumeMl, setInternalAddedVolumeMl] = useState(20);
  const addedVolumeMl = externalAddedVolumeMl ?? internalAddedVolumeMl;
  const setAddedVolumeMl = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(addedVolumeMl) : valOrFn;
    setInternalAddedVolumeMl(next);
    if (onAddedVolumeChange) onAddedVolumeChange(next);
  };
  const activeCube = MASS_CUBES.find((c) => c.id === cubeId) || MASS_CUBES[0];

  const handleSelectTrans = (id) => {
    setTransSampleId(id);
    if (!testedTransIds.includes(id)) {
      setTestedTransIds((prev) => [...prev, id]);
    }
  };

  const handleSelectMixture = (id) => {
    setMixtureId(id);
    setIsStirred(false);
    if (!testedMixIds.includes(id)) {
      setTestedMixIds((prev) => [...prev, id]);
    }
  };

  const handleReset = () => {
    setSelectedObjId('tumbler');
    setSurfaceId('copper');
    setRubbedSurface(false);
    setScratchedSurface(false);
    setTransSampleId('clear_glass');
    setTestedTransIds(['clear_glass', 'wood_plank']);
    setMixtureId('salt');
    setIsStirred(false);
    setTestedMixIds(['salt', 'sand']);
    setCubeId('iron_cube');
    setAddedVolumeMl(20);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 6 (Complete)</span>
          <h3 style={styles.title}>Materials Around Us — Interactive Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      {/* Section Navigation Tabs (6.1 – 6.5) */}
      <div style={styles.tabs}>
        {[
          { id: '6.1', label: '6.1 Grouping Materials' },
          { id: '6.2', label: '6.2 Lustre & Hardness' },
          { id: '6.3', label: '6.3 Transparency' },
          { id: '6.4', label: '6.4 Soluble in Water?' },
          { id: '6.5', label: '6.5 Mass, Volume & Matter' },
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

      {/* ==================== SECTION 6.1: GROUPING OBJECTS & MATERIALS ==================== */}
      {section === '6.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Layers size={13} style={{ verticalAlign: 'middle' }} /> Select an Everyday Object to Inspect Its Materials (Activities 6.1 & 6.2):
            </label>
            <div style={styles.btnGroup}>
              {EVERYDAY_OBJECTS.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => setSelectedObjId(obj.id)}
                  style={selectedObjId === obj.id ? styles.pillActive : styles.pill}
                >
                  {obj.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />
              {/* Center Object Card */}
              <rect x="35" y="45" width="155" height="64" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
              <text x="112" y="73" textAnchor="middle" fontSize="13" fontWeight="700" fill="#065f46">
                {activeObj.name}
              </text>
              <text x="112" y="92" textAnchor="middle" fontSize="10.5" fill="#047857">
                Object Around Us
              </text>

              {/* Connecting lines to Materials */}
              {activeObj.materials.map((mat, idx) => {
                const yPos = 24 + idx * 44;
                return (
                  <g key={mat}>
                    <line x1="190" y1="77" x2="275" y2={yPos + 15} stroke="#059669" strokeWidth="2" strokeDasharray="4 3" />
                    <rect x="275" y={yPos} width="195" height="30" rx="7" fill="#ffffff" stroke="#93c5fd" strokeWidth="1.5" />
                    <text x="372" y={yPos + 19} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1d4ed8">
                      Material {idx + 1}: {mat}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              <strong>Key Idea:</strong> {activeObj.note} Grouping objects based on shared properties is called <strong>classification</strong>.
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 6.2: LUSTRE & HARDNESS ==================== */}
      {section === '6.2' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>1. Choose Material Sample (Activities 6.3 & 6.4):</label>
              <div style={styles.btnGroup}>
                {SURFACE_SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSurfaceId(s.id);
                      setRubbedSurface(false);
                      setScratchedSurface(false);
                    }}
                    style={surfaceId === s.id ? styles.pillActive : styles.pill}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>2. Perform Physical Property Tests:</label>
              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setRubbedSurface((p) => !p)}
                  style={rubbedSurface ? styles.pillActive : styles.primaryActionBtn}
                >
                  {rubbedSurface ? 'Reset Surface' : 'Rub with Sandpaper (Lustre)'}
                </button>
                <button
                  type="button"
                  onClick={() => setScratchedSurface((p) => !p)}
                  style={scratchedSurface ? styles.pillActive : styles.primaryActionBtn}
                >
                  {scratchedSurface ? 'Clear Scratch' : 'Scratch with Metal Key (Hardness)'}
                </button>
              </div>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />
              {/* Material Block */}
              <rect
                x="150"
                y="34"
                width="220"
                height="68"
                rx="10"
                fill={rubbedSurface ? activeSurface.polishedColor : activeSurface.rawColor}
                stroke="#334155"
                strokeWidth="2"
              />
              {/* Metallic Shine Glint if Lustrous & Rubbed */}
              {rubbedSurface && activeSurface.hasLustre && (
                <>
                  <line x1="185" y1="42" x2="215" y2="94" stroke="#ffffff" strokeWidth="6" strokeOpacity="0.8" />
                  <line x1="225" y1="42" x2="255" y2="94" stroke="#ffffff" strokeWidth="3" strokeOpacity="0.7" />
                </>
              )}
              {/* Scratch Mark if Soft & Scratched */}
              {scratchedSurface && !activeSurface.isHard && (
                <path d="M 210 56 L 310 78 M 220 82 L 300 54" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
              )}

              <text
                x="260"
                y="72"
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={activeSurface.id === 'chalk' || activeSurface.id === 'candle' || (rubbedSurface && activeSurface.id === 'aluminium') ? '#0f172a' : '#ffffff'}
              >
                {activeSurface.name}
              </text>

              <text x="260" y="128" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e293b">
                Lustre: {activeSurface.hasLustre ? 'Lustrous (Shiny Metal)' : 'Non-lustrous (Dull)'} | Hardness:{' '}
                {activeSurface.isHard ? 'Hard (Resists Scratching)' : 'Soft (Easily Scratched/Compressed)'}
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{activeSurface.detail}</span>
          </p>
        </>
      )}

      {/* ==================== SECTION 6.3: TRANSPARENCY (ACTIVITY 6.5) ==================== */}
      {section === '6.3' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Eye size={13} style={{ verticalAlign: 'middle' }} /> Place a Material Sheet in Front of the Glowing Star (Activity 6.5):
            </label>
            <div style={styles.btnGroup}>
              {TRANSPARENCY_SAMPLES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTrans(t.id)}
                  style={transSampleId === t.id ? styles.pillActive : styles.pill}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />
              {/* Object Behind Sheet (Bright Sun/Star) */}
              <circle cx="260" cy="72" r="32" fill="#f59e0b" />
              <text x="260" y="76" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
                OBJECT
              </text>

              {/* Material Sheet Overlay */}
              <rect
                x="185"
                y="22"
                width="150"
                height="100"
                rx="8"
                fill={activeTrans.tint}
                fillOpacity={activeTrans.opacity}
                stroke="#334155"
                strokeWidth="2"
              />

              <text x="260" y="142" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {activeTrans.name}: {activeTrans.category.toUpperCase()} — {activeTrans.desc}
              </text>
            </svg>
          </div>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Material Tested</th>
                  <th style={styles.th}>Visibility Through Material</th>
                  <th style={styles.th}>Classification</th>
                </tr>
              </thead>
              <tbody>
                {TRANSPARENCY_SAMPLES.filter((t) => testedTransIds.includes(t.id)).map((t) => (
                  <tr key={t.id}>
                    <td style={styles.td}>{t.name}</td>
                    <td style={styles.td}>
                      {t.category === 'Transparent' ? 'Clearly visible' : t.category === 'Translucent' ? 'Partially / blurred' : 'Not visible at all'}
                    </td>
                    <td style={styles.td}>
                      <span style={t.category === 'Transparent' ? styles.tagGreen : styles.tagGray}>{t.category}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ==================== SECTION 6.4: SOLUBILITY IN WATER (ACTIVITY 6.6) ==================== */}
      {section === '6.4' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Droplets size={13} style={{ verticalAlign: 'middle' }} /> Add Sample to Beaker of Water & Stir (Activity 6.6):
            </label>
            <div style={styles.btnGroup}>
              {WATER_MIXTURES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMixture(m.id)}
                  style={mixtureId === m.id ? styles.pillActive : styles.pill}
                >
                  {m.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setIsStirred(true)}
                style={isStirred ? styles.pillActive : styles.primaryActionBtn}
              >
                {isStirred ? 'Stirred Well!' : 'Stir Beaker with Glass Rod'}
              </button>
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />
              {/* Beaker Outline */}
              <rect x="205" y="24" width="110" height="96" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />

              {/* Mixture Visual Inside Beaker */}
              {!isStirred ? (
                <circle cx="260" cy="68" r="14" fill={activeMix.color === 'transparent' ? '#cbd5e1' : activeMix.color} />
              ) : activeMix.soluble ? (
                <text x="260" y="75" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">
                  Clear Solution
                </text>
              ) : activeMix.floats ? (
                <rect x="207" y="26" width="106" height="14" fill={activeMix.color} />
              ) : (
                <rect x="207" y="102" width="106" height="16" fill={activeMix.color} />
              )}

              <text x="260" y="142" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">
                {activeMix.name}: {activeMix.behavior}
              </text>
            </svg>
          </div>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Substance</th>
                  <th style={styles.th}>State</th>
                  <th style={styles.th}>Result in Water</th>
                </tr>
              </thead>
              <tbody>
                {WATER_MIXTURES.filter((m) => testedMixIds.includes(m.id)).map((m) => (
                  <tr key={m.id}>
                    <td style={styles.td}>{m.name}</td>
                    <td style={styles.td}>{m.type}</td>
                    <td style={styles.td}>
                      <span style={m.soluble ? styles.tagGreen : styles.tagGray}>
                        {m.soluble ? 'Soluble / Miscible' : m.floats ? 'Insoluble (Floats on top)' : 'Insoluble (Settles at bottom)'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ==================== SECTION 6.5: MASS, VOLUME & MATTER ==================== */}
      {section === '6.5' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Scale size={13} style={{ verticalAlign: 'middle' }} /> 1. Compare Mass of Equal-Sized Cubes (100 cm³):
              </label>
              <div style={styles.btnGroup}>
                {MASS_CUBES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCubeId(c.id)}
                    style={cubeId === c.id ? styles.pillActive : styles.pill}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>
                2. Measuring Cylinder Volume (Water Base = 50 mL + Object = {addedVolumeMl} mL):
              </label>
              <input
                type="range"
                min="10"
                max="40"
                step="5"
                value={addedVolumeMl}
                onChange={(e) => setAddedVolumeMl(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#059669' }}
              />
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />

              {/* Left Side: Mass Comparison */}
              <rect x="35" y="24" width="215" height="105" rx="8" fill="#ffffff" stroke="#cbd5e1" />
              <rect
                x="112"
                y="42"
                width="56"
                height="46"
                rx="6"
                fill={activeCube.color}
                stroke="#334155"
                strokeWidth="1.5"
              />
              <text x="142" y="106" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                {activeCube.name}
              </text>
              <text x="142" y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">
                Mass = {activeCube.massGrams} g
              </text>

              {/* Right Side: Measuring Cylinder Volume */}
              <rect x="270" y="24" width="215" height="105" rx="8" fill="#ffffff" stroke="#cbd5e1" />
              <rect x="325" y="34" width="38" height="84" rx="4" fill="#f1f5f9" stroke="#475569" strokeWidth="1.5" />
              <rect
                x="327"
                y={116 - (50 + addedVolumeMl) * 0.8}
                width="34"
                height={(50 + addedVolumeMl) * 0.8}
                fill="#38bdf8"
              />
              <text x="425" y="65" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369a1">
                Initial: 50 mL
              </text>
              <text x="425" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">
                Final: {50 + addedVolumeMl} mL
              </text>
              <text x="425" y="101" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
                Volume = {addedVolumeMl} cm³
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              <strong>Definition of Matter:</strong> Anything that occupies space (has <strong>volume</strong>, measured in L, mL, or cm³) and has <strong>mass</strong> (measured in g or kg) is called <strong>matter</strong>.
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
  tableWrapper: {
    overflowX: 'auto',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    marginBottom: '10px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '12px',
    textAlign: 'left',
  },
  th: {
    background: '#f1f5f9',
    padding: '7px 10px',
    fontWeight: 600,
    color: '#334155',
    borderBottom: '1px solid #e2e8f0',
  },
  td: {
    padding: '6px 10px',
    borderBottom: '1px solid #f1f5f9',
  },
  tagGreen: {
    background: '#ecfdf5',
    color: '#065f46',
    padding: '2px 7px',
    borderRadius: '999px',
    fontWeight: 600,
    fontSize: '11px',
  },
  tagGray: {
    background: '#f1f5f9',
    color: '#475569',
    padding: '2px 7px',
    borderRadius: '999px',
    fontWeight: 500,
    fontSize: '11px',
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