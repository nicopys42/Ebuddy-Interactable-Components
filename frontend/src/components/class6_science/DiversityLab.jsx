import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles, Trees, Leaf, Footprints, Mountain } from 'lucide-react';

// Section 2.1: Grouping Plants by Stem & Height (Activity 2.2)
const PLANT_GROUPS = [
  {
    id: 'herb',
    name: 'Herbs (e.g., Tomato, Coriander)',
    stem: 'Soft, green, and tender stem',
    height: 'Short plants (usually shorter than you)',
    branches: 'Few or no woody branches',
  },
  {
    id: 'shrub',
    name: 'Shrubs (e.g., Rose, Hibiscus)',
    stem: 'Hard, thin, woody stem (not very thick)',
    height: 'Medium-sized bushy plants',
    branches: 'Branches arise close to the ground',
  },
  {
    id: 'tree',
    name: 'Trees (e.g., Mango, Banyan)',
    stem: 'Thick, hard, woody trunk',
    height: 'Tall plants',
    branches: 'Branches appear higher up on the main trunk',
  },
  {
    id: 'climber_creeper',
    name: 'Climbers & Creepers (e.g., Money Plant, Pumpkin)',
    stem: 'Weak stem that cannot stand upright on its own',
    height: 'Climbers climb nearby support; creepers spread along the ground',
    branches: 'Uses tendrils or ground spread',
  },
];

// Section 2.2: Leaf Venation, Root Type & Seed Cotyledons (Activities 2.3–2.5)
const VENATION_MATCHES = [
  {
    id: 'dicot',
    title: 'Reticulate Venation + Taproot + Dicot Seed',
    examples: 'Hibiscus, Mango, Chickpea (Chana), Mustard',
    leafDesc: 'Net-like web of veins on both sides of a central midrib.',
    rootDesc: 'One thick main primary root growing deep down with smaller side roots.',
    seedDesc: 'Seed splits easily into TWO halves (cotyledons), like chickpea or rajma.',
  },
  {
    id: 'monocot',
    title: 'Parallel Venation + Fibrous Root + Monocot Seed',
    examples: 'Grass, Wheat, Maize, Banana',
    leafDesc: 'Veins run parallel to one another along the length of the leaf.',
    rootDesc: 'A bunch of thin, similar-sized roots spreading out from the base of the stem.',
    seedDesc: 'Seed has a SINGLE cotyledon and does not split into two halves, like wheat or maize.',
  },
];

// Section 2.3: Habitats & Adaptations (Activity 2.6)
const HABITATS = [
  {
    id: 'desert',
    name: 'Hot Desert (Camel & Cactus)',
    organism: 'Camel & Cactus',
    adaptation: 'Camels have long legs to stay away from hot sand, store fat in humps, and excrete very little water. Cacti have fleshy green stems to store water and spines instead of leaves to prevent water loss.',
  },
  {
    id: 'mountain',
    name: 'Snowy Mountains (Deodar & Yak)',
    organism: 'Deodar Tree & Mountain Goat / Yak',
    adaptation: 'Deodar trees are cone-shaped with sloping branches and needle-like leaves so snow slides off easily. Yaks have thick fur to survive freezing cold.',
  },
  {
    id: 'aquatic',
    name: 'Pond & Ocean (Fish & Lotus)',
    organism: 'Fish & Lotus Plant',
    adaptation: 'Fish have streamlined bodies, fins for swimming, and gills to breathe oxygen dissolved in water. Lotus plants have broad waxy floating leaves and hollow stems.',
  },
];

export default function DiversityLab({
  initialSection = '2.1',
  activeSection,
  onSectionChange,
  plantGroupId: externalPlantGroupId,
  onPlantGroupChange,
  venationId: externalVenationId,
  onVenationChange,
  habitatId: externalHabitatId,
  onHabitatChange,
} = {}) {
  const [internalSection, setInternalSection] = useState(initialSection);
  const section = activeSection ?? internalSection;
  const setSection = (nextSection) => {
    setInternalSection(nextSection);
    if (onSectionChange) onSectionChange(nextSection);
  };

  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => (t + 1) % 10000), 65);
    return () => clearInterval(timer);
  }, []);

  const [internalPlantGroupId, setInternalPlantGroupId] = useState('tree');
  const plantGroupId = externalPlantGroupId ?? internalPlantGroupId;
  const setPlantGroupId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(plantGroupId) : valOrFn;
    setInternalPlantGroupId(next);
    if (onPlantGroupChange) onPlantGroupChange(next);
  };
  const activePlantGroup = PLANT_GROUPS.find((p) => p.id === plantGroupId) || PLANT_GROUPS[2];

  const [internalVenationId, setInternalVenationId] = useState('dicot');
  const venationId = externalVenationId ?? internalVenationId;
  const setVenationId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(venationId) : valOrFn;
    setInternalVenationId(next);
    if (onVenationChange) onVenationChange(next);
  };
  const activeVenation = VENATION_MATCHES.find((v) => v.id === venationId) || VENATION_MATCHES[0];

  const [internalHabitatId, setInternalHabitatId] = useState('desert');
  const habitatId = externalHabitatId ?? internalHabitatId;
  const setHabitatId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(habitatId) : valOrFn;
    setInternalHabitatId(next);
    if (onHabitatChange) onHabitatChange(next);
  };
  const activeHabitat = HABITATS.find((h) => h.id === habitatId) || HABITATS[0];

  const handleReset = () => {
    setPlantGroupId('tree');
    setVenationId('dicot');
    setHabitatId('desert');
  };

  const breezeSway = Math.sin(tick * 0.12) * 3;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 2 (Complete)</span>
          <h3 style={styles.title}>Diversity in the Living World — Interactive Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      <div style={styles.tabs}>
        {[
          { id: '2.1', label: '2.1 Herbs, Shrubs & Trees' },
          { id: '2.2', label: '2.2 Leaf Venation, Roots & Seeds' },
          { id: '2.3', label: '2.3 Habitats & Adaptations' },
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

      {/* ==================== SECTION 2.1: PLANT GROUPS ==================== */}
      {section === '2.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Trees size={13} style={{ verticalAlign: 'middle' }} /> Group Plants by Stem &amp; Branching (Activity 2.2):
            </label>
            <div style={styles.btnGroup}>
              {PLANT_GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setPlantGroupId(g.id)}
                  style={plantGroupId === g.id ? styles.pillActive : styles.pill}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            {/* Animated Plant Silhouette Lineup */}
            <svg viewBox="0 0 520 135" style={styles.svg}>
              <rect x="0" y="0" width="520" height="135" fill="#f0fdf4" rx="10" />
              <rect x="20" y="106" width="480" height="16" rx="4" fill="#92400e" />

              {/* 1. Herb (Short Green Stem) */}
              <g
                onClick={() => setPlantGroupId('herb')}
                style={{ cursor: 'pointer', opacity: plantGroupId === 'herb' ? 1 : 0.45 }}
              >
                <line x1="80" y1="106" x2={80 + breezeSway * 0.8} y2="78" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" />
                <ellipse cx={72 + breezeSway} cy="84" rx="8" ry="4" fill="#16a34a" />
                <ellipse cx={88 + breezeSway} cy="80" rx="8" ry="4" fill="#16a34a" />
                <text x="80" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065f46">
                  Herb
                </text>
              </g>

              {/* 2. Shrub (Medium Woody Branches Near Base) */}
              <g
                onClick={() => setPlantGroupId('shrub')}
                style={{ cursor: 'pointer', opacity: plantGroupId === 'shrub' ? 1 : 0.45 }}
              >
                <path d="M 195 106 L 182 78 M 195 106 L 195 72 M 195 106 L 208 78" stroke="#78350f" strokeWidth="3" />
                <circle cx={195 + breezeSway * 0.7} cy="72" r="22" fill="#16a34a" />
                <circle cx={182 + breezeSway * 0.7} cy="82" r="14" fill="#22c55e" />
                <circle cx={208 + breezeSway * 0.7} cy="82" r="14" fill="#22c55e" />
                <text x="195" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065f46">
                  Shrub
                </text>
              </g>

              {/* 3. Tree (Tall Thick Trunk with High Crown) */}
              <g
                onClick={() => setPlantGroupId('tree')}
                style={{ cursor: 'pointer', opacity: plantGroupId === 'tree' ? 1 : 0.45 }}
              >
                <rect x="313" y="54" width="14" height="52" fill="#78350f" />
                <circle cx={320 + breezeSway * 0.6} cy="40" r="28" fill="#15803d" />
                <circle cx={302 + breezeSway * 0.6} cy="48" r="19" fill="#16a34a" />
                <circle cx={338 + breezeSway * 0.6} cy="48" r="19" fill="#16a34a" />
                <text x="320" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065f46">
                  Tree
                </text>
              </g>

              {/* 4. Climber & Creeper */}
              <g
                onClick={() => setPlantGroupId('climber_creeper')}
                style={{ cursor: 'pointer', opacity: plantGroupId === 'climber_creeper' ? 1 : 0.45 }}
              >
                <rect x="425" y="42" width="5" height="64" fill="#a16207" />
                <path
                  d="M 427 104 Q 416 88, 428 74 Q 440 60, 427 46"
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="2.5"
                />
                {/* Creeper along ground */}
                <path d="M 432 104 Q 456 98, 480 104" fill="none" stroke="#22c55e" strokeWidth="2.5" />
                <circle cx="468" cy="100" r="6" fill="#f97316" />
                <text x="445" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065f46">
                  Climber &amp; Creeper
                </text>
              </g>
            </svg>

            <div style={{ padding: '12px', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px', borderTop: '1px solid #e2e8f0' }}>
              <div><strong>Stem Type:</strong> {activePlantGroup.stem}</div>
              <div><strong>Height &amp; Form:</strong> {activePlantGroup.height}</div>
              <div><strong>Branching Pattern:</strong> {activePlantGroup.branches}</div>
            </div>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>Grouping plants and animals based on shared features makes it much easier to study biodiversity!</span>
          </p>
        </>
      )}

      {/* ==================== SECTION 2.2: VENATION, ROOTS & SEEDS ==================== */}
      {section === '2.2' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Leaf size={13} style={{ verticalAlign: 'middle' }} /> Discover the Leaf–Root–Seed Connection (Activities 2.3 – 2.5):
            </label>
            <div style={styles.btnGroup}>
              {VENATION_MATCHES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVenationId(v.id)}
                  style={venationId === v.id ? styles.pillActive : styles.pill}
                >
                  {v.title}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 155" style={styles.svg}>
              <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />

              {/* Left: Leaf Venation Diagram */}
              <rect x="28" y="22" width="140" height="106" rx="8" fill="#ecfdf5" stroke="#10b981" />
              <ellipse cx="98" cy="70" rx="26" ry="38" fill="#22c55e" />
              {venationId === 'dicot' ? (
                <>
                  <line x1="98" y1="34" x2="98" y2="108" stroke="#fef08a" strokeWidth="2" />
                  <path d="M 98 52 L 80 44 M 98 68 L 76 60 M 98 84 L 82 76 M 98 52 L 116 44 M 98 68 L 120 60 M 98 84 L 114 76" stroke="#fef08a" strokeWidth="1.4" />
                </>
              ) : (
                <>
                  {[86, 92, 98, 104, 110].map((lx) => (
                    <line key={lx} x1={lx} y1="38" x2={lx} y2="102" stroke="#fef08a" strokeWidth="1.3" />
                  ))}
                </>
              )}
              <text x="98" y="121" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065f46">
                {venationId === 'dicot' ? 'Reticulate Leaf' : 'Parallel Leaf'}
              </text>

              {/* Middle: Root System Diagram */}
              <rect x="190" y="22" width="140" height="106" rx="8" fill="#fffbeb" stroke="#f59e0b" />
              <line x1="205" y1="46" x2="315" y2="46" stroke="#92400e" strokeWidth="2" />
              {venationId === 'dicot' ? (
                <>
                  <line x1="260" y1="46" x2="260" y2="104" stroke="#b45309" strokeWidth="4" />
                  <path d="M 260 60 L 238 74 M 260 76 L 234 90 M 260 64 L 282 78 M 260 82 L 284 96" stroke="#b45309" strokeWidth="1.8" />
                </>
              ) : (
                <>
                  {[-24, -12, 0, 12, 24].map((dx) => (
                    <path key={dx} d={`M 260 46 Q ${260 + dx} 76, ${260 + dx * 1.4} 102`} stroke="#b45309" strokeWidth="2" fill="none" />
                  ))}
                </>
              )}
              <text x="260" y="121" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400e">
                {venationId === 'dicot' ? 'Taproot System' : 'Fibrous Roots'}
              </text>

              {/* Right: Seed Cotyledons */}
              <rect x="352" y="22" width="140" height="106" rx="8" fill="#eff6ff" stroke="#3b82f6" />
              {venationId === 'dicot' ? (
                <>
                  <ellipse cx="406" cy="70" rx="14" ry="20" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
                  <ellipse cx="438" cy="70" rx="14" ry="20" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
                </>
              ) : (
                <ellipse cx="422" cy="70" rx="16" ry="22" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
              )}
              <text x="422" y="121" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e40af">
                {venationId === 'dicot' ? '2 Cotyledons (Dicot)' : '1 Cotyledon (Monocot)'}
              </text>

              <text x="260" y="146" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                Examples: {activeVenation.examples}
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              <strong>Rule of Thumb:</strong> {activeVenation.leafDesc} {activeVenation.rootDesc} {activeVenation.seedDesc}
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 2.3: HABITATS & ADAPTATIONS ==================== */}
      {section === '2.3' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Mountain size={13} style={{ verticalAlign: 'middle' }} /> Explore How Plants &amp; Animals Adapt to Their Habitat (Activity 2.6):
            </label>
            <div style={styles.btnGroup}>
              {HABITATS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setHabitatId(h.id)}
                  style={habitatId === h.id ? styles.pillActive : styles.pill}
                >
                  {h.name}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            {/* Animated Habitat Diorama */}
            <svg viewBox="0 0 520 135" style={styles.svg}>
              {habitatId === 'desert' && (
                <>
                  <rect x="0" y="0" width="520" height="135" fill="#fef3c7" rx="10" />
                  <circle cx="455" cy="28" r="16" fill="#f59e0b" />
                  <path d="M 0 105 Q 160 85, 320 105 Q 420 116, 520 98 L 520 135 L 0 135 Z" fill="#facc15" />
                  {/* Cactus with Spines */}
                  <rect x="115" y="54" width="14" height="48" rx="6" fill="#16a34a" />
                  <path d="M 115 76 L 103 76 L 103 62 M 129 70 L 141 70 L 141 56" stroke="#16a34a" strokeWidth="6" fill="none" strokeLinecap="round" />
                  {/* Camel Walking Gently */}
                  {(() => {
                    const walkX = 240 + Math.sin(tick * 0.05) * 35;
                    const legSwing = Math.sin(tick * 0.25) * 3;
                    return (
                      <g transform={`translate(${walkX}, 62)`}>
                        <ellipse cx="0" cy="14" rx="22" ry="12" fill="#b45309" />
                        <circle cx="-4" cy="2" r="8" fill="#b45309" />
                        <path d="M 18 12 L 28 -4 L 35 -4" stroke="#b45309" strokeWidth="5" fill="none" strokeLinecap="round" />
                        <line x1="-12" y1="22" x2={-12 + legSwing} y2="42" stroke="#92400e" strokeWidth="3.5" />
                        <line x1="12" y1="22" x2={12 - legSwing} y2="42" stroke="#92400e" strokeWidth="3.5" />
                      </g>
                    );
                  })()}
                  <text x="260" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#78350f">
                    Cactus stores water in thick stem; Camel’s long legs keep body above hot sand!
                  </text>
                </>
              )}

              {habitatId === 'mountain' && (
                <>
                  <rect x="0" y="0" width="520" height="135" fill="#e0f2fe" rx="10" />
                  <polygon points="80,115 210,24 340,115" fill="#94a3b8" />
                  <polygon points="175,50 210,24 245,50" fill="#ffffff" />
                  {/* Cone-Shaped Deodar Tree */}
                  <rect x="366" y="88" width="8" height="26" fill="#78350f" />
                  <polygon points="342,92 370,56 398,92" fill="#15803d" />
                  <polygon points="348,70 370,36 392,70" fill="#16a34a" />
                  {/* Falling Snowflakes */}
                  {[140, 220, 310, 370, 430].map((sx, idx) => {
                    const sy = 16 + ((tick * 1.3 + idx * 23) % 92);
                    return <circle key={sx} cx={sx + Math.sin(tick * 0.1 + idx) * 4} cy={sy} r="2.8" fill="#ffffff" />;
                  })}
                  <text x="260" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">
                    Cone-shaped Deodar trees let snow slide off easily; Yaks have thick insulating fur!
                  </text>
                </>
              )}

              {habitatId === 'aquatic' && (
                <>
                  <rect x="0" y="0" width="520" height="135" fill="#bae6fd" rx="10" />
                  {/* Floating Lotus Leaf & Flower */}
                  <ellipse cx="145" cy="42" rx="34" ry="8" fill="#16a34a" />
                  <circle cx="145" cy="34" r="9" fill="#f472b6" />
                  {/* Streamlined Fish Swimming Across Pond */}
                  {(() => {
                    const fishX = 220 + Math.sin(tick * 0.06) * 85;
                    const tailWag = Math.sin(tick * 0.4) * 4;
                    return (
                      <g transform={`translate(${fishX}, 82)`}>
                        <ellipse cx="0" cy="0" rx="24" ry="11" fill="#f97316" />
                        <polygon points={`-22,0 -34,${-9 + tailWag} -34,${9 + tailWag}`} fill="#ea580c" />
                        <circle cx="13" cy="-3" r="2.5" fill="#0f172a" />
                      </g>
                    );
                  })()}
                  <text x="260" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">
                    Streamlined fish swim with fins &amp; breathe via gills; Lotus has waxy floating leaves!
                  </text>
                </>
              )}
            </svg>

            <div style={{ padding: '13px', background: '#f8fafc', fontSize: '12.5px', lineHeight: 1.55, borderTop: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 700, color: '#065f46', marginBottom: '4px' }}>
                <Footprints size={14} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                Key Organisms: {activeHabitat.organism}
              </div>
              <div>{activeHabitat.adaptation}</div>
            </div>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              Protecting natural habitats (forests, grasslands, deserts, and oceans) and sacred groves preserves biodiversity!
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
  stageWrapper: {
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    overflow: 'hidden',
    marginBottom: '10px',
  },
  svg: {
    width: '100%',
    maxHeight: '175px',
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