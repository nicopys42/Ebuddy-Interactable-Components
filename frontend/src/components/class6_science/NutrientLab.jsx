import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  Utensils,
  HeartPulse,
  Wheat,
  Truck,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

// Section 3.1: Traditional Regional Foods (Table 3.2)
const REGIONAL_FOODS = [
  {
    state: 'Manipur',
    crops: 'Rice, bamboo, soya bean',
    dishes: 'Rice, eromba, utti (yellow peas & green onion curry), singju, kangsoi',
    beverages: 'Black tea',
    nutrientsHighlight: 'Carbohydrates (rice), Plant Proteins & Fibre (soya bean, utti, singju)',
  },
  {
    state: 'Punjab',
    crops: 'Maize, wheat, chickpea, pulses',
    dishes: 'Makki di roti, sarson da saag, chhole bhature, parantha, halwa, kheer',
    beverages: 'Lassi, chhach (buttermilk), milk, tea',
    nutrientsHighlight: 'Carbohydrates (maize/wheat), Proteins & Calcium (pulses, lassi), Vitamins (saag)',
  },
  {
    state: 'Karnataka',
    crops: 'Rice, ragi, urad, coconut',
    dishes: 'Idli, dosa, sambhar, coconut chutney, ragi mudde, palya, rasam, rice',
    beverages: 'Buttermilk, coffee, tea',
    nutrientsHighlight: 'Minerals & Fibre (ragi), Proteins (urad/sambhar), Healthy Fats (coconut)',
  },
];

// Section 3.2: Deficiency Diseases & Symptoms (Fig. 3.5)
const DEFICIENCY_CASES = [
  {
    id: 'vitA',
    nutrient: 'Vitamin A',
    disease: 'Loss of vision (Night blindness)',
    symptom: 'Poor vision, loss of vision in darkness (night blindness)',
    functionText: 'Keeps eyes and skin healthy',
    sources: 'Papaya, carrot, mango, milk',
  },
  {
    id: 'vitB1',
    nutrient: 'Vitamin B1',
    disease: 'Beriberi',
    symptom: 'Swelling, tingling/burning sensation in feet and hands, trouble in breathing',
    functionText: 'Keeps heart healthy and supports body functions',
    sources: 'Legumes, nuts, whole grains, seeds, milk products',
  },
  {
    id: 'vitC',
    nutrient: 'Vitamin C',
    disease: 'Scurvy',
    symptom: 'Bleeding and swollen gums, slow healing of wounds',
    functionText: 'Helps body fight diseases (lost if overcooked!)',
    sources: 'Amla, guava, green chilli, orange, lemon',
  },
  {
    id: 'vitD',
    nutrient: 'Vitamin D',
    disease: 'Rickets',
    symptom: 'Soft and bent bones',
    functionText: 'Helps body absorb calcium for bone and teeth health',
    sources: 'Exposure to sunlight, milk, butter, fish, eggs',
  },
  {
    id: 'calcium',
    nutrient: 'Calcium (Mineral)',
    disease: 'Bone and tooth decay',
    symptom: 'Weak bones, tooth decay',
    functionText: 'Keeps bones and teeth healthy',
    sources: 'Milk/soya milk, curd, cheese, paneer',
  },
  {
    id: 'iodine',
    nutrient: 'Iodine (Mineral)',
    disease: 'Goitre',
    symptom: 'Swelling at the front of the neck',
    functionText: 'Helps perform physical and mental activities',
    sources: 'Iodised salt, seaweed, water chestnut (singhada)',
  },
  {
    id: 'iron',
    nutrient: 'Iron (Mineral)',
    disease: 'Anaemia',
    symptom: 'Weakness, shortness of breath',
    functionText: 'Important component of blood',
    sources: 'Green leafy vegetables, beetroot, pomegranate',
  },
];

// Section 3.3: Food Items for Starch, Fat & Protein Tests (Table 3.3)
const TEST_FOODS = [
  { id: 'potato', name: 'Slice of Potato', starch: true, fat: false, protein: false },
  { id: 'rice', name: 'Boiled Rice', starch: true, fat: false, protein: false },
  { id: 'peanuts', name: 'Crushed Peanuts', starch: false, fat: true, protein: true },
  { id: 'gram', name: 'Boiled Gram (Chana)', starch: false, fat: false, protein: true },
  { id: 'butter', name: 'Butter', starch: false, fat: true, protein: false },
  { id: 'cucumber', name: 'Cucumber Slice', starch: false, fat: false, protein: false },
];

// Section 3.4: Balanced Thali Builder Items
const THALI_ITEMS = [
  { id: 'rice_roti', label: 'Rice / Whole Wheat Chapati', category: 'Carbohydrates (Energy)' },
  { id: 'dal_soya', label: 'Dal / Soya Bean / Paneer', category: 'Proteins (Body-building)' },
  { id: 'ghee_nuts', label: 'Ghee / Groundnuts', category: 'Fats (Stored Energy)' },
  { id: 'saag_amla', label: 'Green Leafy Veg & Amla/Lemon', category: 'Vitamins & Minerals' },
  { id: 'salad_water', label: 'Raw Cucumber Salad & Water', category: 'Roughage (Fibre) & Water' },
];

// Section 3.6: Food Miles Steps (Fig. 3.10)
const FARM_TO_PLATE_STEPS = [
  { step: 1, title: 'Farmer Growing Wheat', detail: 'Seeds sown, irrigated, and harvested on the farm.' },
  { step: 2, title: 'Threshing & Winnowing', detail: 'Grains separated from stalks and husk blown away.' },
  { step: 3, title: 'Storage of Grains', detail: 'Packed in gunny bags and stored safely in silos/godowns.' },
  { step: 4, title: 'Grinding & Packing', detail: 'Milled into wheat flour (aata) and sealed in packets.' },
  { step: 5, title: 'Transport to Retail Shop', detail: 'Carried by trucks/trains across kilometres (Food Miles).' },
  { step: 6, title: 'Food on Our Plate', detail: 'Cooked into fresh chapati — eat mindfully and avoid waste!' },
];

export default function NutrientLab({
  initialSection = '3.3',
  activeSection,
  onSectionChange,
  // 3.1 Optional voice-control props
  initialRegionIdx = 0,
  regionIdx: externalRegionIdx,
  onRegionChange,
  culinaryEra: externalCulinaryEra,
  onCulinaryEraChange,
  // 3.2 Optional voice-control props
  selectedDefId: externalDefId,
  onDefChange,
  // 3.3 Optional voice-control props
  initialFoodId = 'peanuts',
  selectedFoodId: externalFoodId,
  onFoodChange,
  appliedTests: externalAppliedTests,
  onAppliedTestsChange,
  // 3.4 Optional voice-control props
  thaliSelected: externalThaliSelected,
  onThaliChange,
  // 3.6 Optional voice-control props
  foodSourceMode: externalFoodSourceMode,
  onFoodSourceModeChange,
  activeJourneyStep: externalActiveJourneyStep,
  onActiveJourneyStepChange,
} = {}) {
  const [internalSection, setInternalSection] = useState(initialSection);
  const section = activeSection ?? internalSection;
  const setSection = (nextSection) => {
    setInternalSection(nextSection);
    if (onSectionChange) onSectionChange(nextSection);
  };

  // Continuous animation clock for dynamic reagent drops, reactions & farm-to-plate truck
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => (t + 1) % 10000);
    }, 65);
    return () => clearInterval(timer);
  }, []);

  // 3.1 Regional Food & Culinary Evolution
  const [internalRegionIdx, setInternalRegionIdx] = useState(initialRegionIdx);
  const regionIdx = externalRegionIdx ?? internalRegionIdx;
  const setRegionIdx = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(regionIdx) : valOrFn;
    setInternalRegionIdx(next);
    if (onRegionChange) onRegionChange(next);
  };

  const [internalCulinaryEra, setInternalCulinaryEra] = useState('traditional'); // 'traditional' | 'modern'
  const culinaryEra = externalCulinaryEra ?? internalCulinaryEra;
  const setCulinaryEra = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(culinaryEra) : valOrFn;
    setInternalCulinaryEra(next);
    if (onCulinaryEraChange) onCulinaryEraChange(next);
  };

  // 3.2 Deficiency Clinic
  const [internalDefId, setInternalDefId] = useState('vitC');
  const selectedDefId = externalDefId ?? internalDefId;
  const setSelectedDefId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(selectedDefId) : valOrFn;
    setInternalDefId(next);
    if (onDefChange) onDefChange(next);
  };

  // 3.3 Virtual Nutrient Lab (Activities 3.5, 3.6, 3.7)
  const [internalFoodId, setInternalFoodId] = useState(initialFoodId);
  const selectedFoodId = externalFoodId ?? internalFoodId;
  const setSelectedFoodId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(selectedFoodId) : valOrFn;
    setInternalFoodId(next);
    if (onFoodChange) onFoodChange(next);
  };

  const [internalAppliedTests, setInternalAppliedTests] = useState({ starch: false, fat: false, protein: false });
  const appliedTests = externalAppliedTests ?? internalAppliedTests;
  const setAppliedTests = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(appliedTests) : valOrFn;
    setInternalAppliedTests(next);
    if (onAppliedTestsChange) onAppliedTestsChange(next);
  };

  const [recordedRows, setRecordedRows] = useState(['potato']);

  // 3.4 Balanced Thali & Junk Food Comparison (Activities 3.8 & 3.9)
  const [internalThaliSelected, setInternalThaliSelected] = useState(['rice_roti', 'dal_soya']);
  const thaliSelected = externalThaliSelected ?? internalThaliSelected;
  const setThaliSelected = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(thaliSelected) : valOrFn;
    setInternalThaliSelected(next);
    if (onThaliChange) onThaliChange(next);
  };

  // 3.6 Food Miles
  const [internalFoodSourceMode, setInternalFoodSourceMode] = useState('local'); // 'local' | 'distant'
  const foodSourceMode = externalFoodSourceMode ?? internalFoodSourceMode;
  const setFoodSourceMode = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(foodSourceMode) : valOrFn;
    setInternalFoodSourceMode(next);
    if (onFoodSourceModeChange) onFoodSourceModeChange(next);
  };

  const [internalActiveJourneyStep, setInternalActiveJourneyStep] = useState(6);
  const activeJourneyStep = externalActiveJourneyStep ?? internalActiveJourneyStep;
  const setActiveJourneyStep = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(activeJourneyStep) : valOrFn;
    setInternalActiveJourneyStep(next);
    if (onActiveJourneyStepChange) onActiveJourneyStepChange(next);
  };

  const currentFood = TEST_FOODS.find((f) => f.id === selectedFoodId) || TEST_FOODS[0];
  const currentRegion = REGIONAL_FOODS[regionIdx] || REGIONAL_FOODS[0];
  const currentDef = DEFICIENCY_CASES.find((d) => d.id === selectedDefId) || DEFICIENCY_CASES[0];

  function handleSelectFood(id) {
    setSelectedFoodId(id);
    setAppliedTests({ starch: false, fat: false, protein: false });
  }

  function handleRunTest(testKey) {
    setAppliedTests((prev) => ({ ...prev, [testKey]: true }));
    if (!recordedRows.includes(selectedFoodId)) {
      setRecordedRows((prev) => [...prev, selectedFoodId]);
    }
  }

  function toggleThaliItem(id) {
    setThaliSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleResetAll() {
    setRegionIdx(initialRegionIdx);
    setCulinaryEra('traditional');
    setSelectedDefId('vitC');
    setSelectedFoodId(initialFoodId);
    setAppliedTests({ starch: false, fat: false, protein: false });
    setRecordedRows(['potato']);
    setThaliSelected(['rice_roti', 'dal_soya']);
    setFoodSourceMode('local');
    setActiveJourneyStep(6);
  }

  // Dynamic animation helpers for 3.3 & 3.6
  const dropPhase = (tick % 24) / 24;
  const pulse = Math.sin(tick * 0.22);
  const truckBaseX = 56 + ((activeJourneyStep - 1) / 5) * 380;
  const truckBobY = Math.sin(tick * 0.45) * 1.4;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 3 (Complete)</span>
          <h3 style={styles.title}>Mindful Eating: A Path to a Healthy Body</h3>
        </div>
        <button type="button" onClick={handleResetAll} style={styles.resetBtn}>
          <RotateCcw size={14} />
          <span>Reset Lab</span>
        </button>
      </div>

      {/* Full Chapter 3 Navigation Tabs */}
      <div style={styles.tabRow}>
        {[
          { id: '3.1', label: '3.1 Regional Food & Cooking' },
          { id: '3.2', label: '3.2 Nutrients & Deficiency Lab' },
          { id: '3.3', label: '3.3 Starch, Fat & Protein Tests' },
          { id: '3.4', label: '3.4–3.5 Balanced Diet & Millets' },
          { id: '3.6', label: '3.6 Food Miles (Farm to Plate)' },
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

      {/* ==================== SECTION 3.1: REGIONAL FOODS & CULINARY EVOLUTION ==================== */}
      {section === '3.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>3.1.1 Explore Traditional State Cuisines & Local Crops (Table 3.2):</label>
            <div style={styles.btnGroup}>
              {REGIONAL_FOODS.map((item, idx) => (
                <button
                  key={item.state}
                  type="button"
                  onClick={() => setRegionIdx(idx)}
                  style={regionIdx === idx ? styles.pillActive : styles.pill}
                >
                  {item.state}
                </button>
              ))}
            </div>

            <div style={styles.infoCard}>
              <div style={styles.infoRow}>
                <strong>Locally Grown Crops:</strong> <span>{currentRegion.crops}</span>
              </div>
              <div style={styles.infoRow}>
                <strong>Traditional Dishes:</strong> <span>{currentRegion.dishes}</span>
              </div>
              <div style={styles.infoRow}>
                <strong>Beverages:</strong> <span>{currentRegion.beverages}</span>
              </div>
              <div style={styles.infoRow}>
                <strong>Key Nutrients:</strong> <span>{currentRegion.nutrientsHighlight}</span>
              </div>
            </div>
          </div>

          <div style={styles.controlBox}>
            <label style={styles.label}>3.1.2 How Cooking (Culinary) Practices Changed Over Time (Fig. 3.1):</label>
            <div style={styles.btnGroup}>
              <button
                type="button"
                onClick={() => setCulinaryEra('traditional')}
                style={culinaryEra === 'traditional' ? styles.pillActive : styles.pill}
              >
                Traditional Tools (Chulha & Sil-Batta)
              </button>
              <button
                type="button"
                onClick={() => setCulinaryEra('modern')}
                style={culinaryEra === 'modern' ? styles.pillActive : styles.pill}
              >
                Modern Tools (Gas Stove & Electric Grinder)
              </button>
            </div>
            <p style={{ margin: 0, fontSize: '12.5px', color: '#334155', lineHeight: 1.5 }}>
              {culinaryEra === 'traditional'
                ? 'Earlier, cooking was done on an earthen chulha using firewood/cow-dung cakes, and spices were ground manually on a stone sil-batta.'
                : 'Today, modern gas/induction stoves and electrical grinders save time and effort due to technological development and better transportation.'}
            </p>
          </div>
        </>
      )}

      {/* ==================== SECTION 3.2: NUTRIENTS & DEFICIENCY CLINIC ==================== */}
      {section === '3.2' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>Major Food Components & Their Roles:</label>
              <ul style={styles.compactList}>
                <li>
                  <strong>Carbohydrates & Fats:</strong> Energy-giving foods (glucose gives instant energy; fats provide stored energy).
                </li>
                <li>
                  <strong>Proteins:</strong> Body-building foods for growth and tissue repair (pulses, soya, milk, eggs, fish).
                </li>
                <li>
                  <strong>Vitamins & Minerals:</strong> Protective nutrients needed in small amounts to prevent deficiency diseases.
                </li>
                <li>
                  <strong>Roughage (Dietary Fibre) & Water:</strong> Fibre prevents constipation; water absorbs nutrients and removes waste.
                </li>
              </ul>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>Interactive Deficiency Diagnosis Chart (Fig. 3.5):</label>
              <div style={styles.btnGroup}>
                {DEFICIENCY_CASES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDefId(d.id)}
                    style={selectedDefId === d.id ? styles.pillActive : styles.pill}
                  >
                    {d.nutrient}
                  </button>
                ))}
              </div>

              {/* Cartoon Illustration Box for Selected Deficiency */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', background: '#ffffff' }}>
                <svg viewBox="0 0 320 112" style={styles.svg}>
                  <rect x="0" y="0" width="320" height="112" fill="#f8fafc" />

                  {/* Left Panel: Cartoon Symptom Scene */}
                  <rect x="8" y="8" width="185" height="96" rx="8" fill="#fff1f2" stroke="#fecdd3" />

                  {/* Shared Cute Cartoon Character Head */}
                  <circle cx="54" cy="44" r="17" fill="#fde68a" stroke="#92400e" strokeWidth="1.5" />
                  {/* Hair */}
                  <path d="M 37 41 Q 44 23, 55 26 Q 66 23, 71 41 Q 63 33, 54 34 Q 44 33, 37 41 Z" fill="#451a03" />

                  {/* Case-Specific Cartoon Details */}
                  {currentDef.id === 'vitA' && (
                    <>
                      {/* Dim Night Window + Squinting Eyes */}
                      <rect x="14" y="14" width="20" height="24" rx="3" fill="#1e1b4b" />
                      <circle cx="24" cy="23" r="4" fill="#facc15" />
                      <path d="M 46 43 L 51 45 L 46 47 M 62 43 L 57 45 L 62 47" stroke="#451a03" strokeWidth="1.6" fill="none" />
                      <path d="M 49 52 Q 54 49, 59 52" stroke="#451a03" strokeWidth="1.5" fill="none" />
                      <rect x="38" y="62" width="32" height="28" rx="8" fill="#38bdf8" />
                      <text x="134" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        Hard to see
                      </text>
                      <text x="134" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        in dim light!
                      </text>
                    </>
                  )}

                  {currentDef.id === 'vitB1' && (
                    <>
                      {/* Sad Eyes + Tingling Feet Waves */}
                      <circle cx="48" cy="43" r="2" fill="#451a03" />
                      <circle cx="60" cy="43" r="2" fill="#451a03" />
                      <path d="M 49 53 Q 54 49, 59 53" stroke="#451a03" strokeWidth="1.5" fill="none" />
                      <rect x="39" y="61" width="30" height="22" rx="6" fill="#facc15" />
                      <line x1="46" y1="83" x2="42" y2="96" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
                      <line x1="62" y1="83" x2="66" y2="96" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
                      <path d="M 33 91 Q 36 87, 39 91 M 69 91 Q 72 87, 75 91" stroke="#dc2626" strokeWidth="1.5" fill="none" />
                      <text x="134" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        Weak muscles &amp;
                      </text>
                      <text x="134" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        tingling hands/feet!
                      </text>
                    </>
                  )}

                  {currentDef.id === 'vitC' && (
                    <>
                      {/* Open Mouth with Red Bleeding Gums */}
                      <circle cx="48" cy="41" r="2" fill="#451a03" />
                      <circle cx="60" cy="41" r="2" fill="#451a03" />
                      <ellipse cx="54" cy="52" rx="7" ry="4.5" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
                      <rect x="49" y="50" width="10" height="2.5" fill="#ffffff" />
                      <rect x="38" y="62" width="32" height="28" rx="8" fill="#4ade80" />
                      <text x="134" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        Bleeding &amp;
                      </text>
                      <text x="134" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        swollen gums!
                      </text>
                    </>
                  )}

                  {currentDef.id === 'vitD' && (
                    <>
                      {/* Smiling Face but Soft Bowed Legs */}
                      <circle cx="48" cy="42" r="2" fill="#451a03" />
                      <circle cx="60" cy="42" r="2" fill="#451a03" />
                      <path d="M 49 50 Q 54 54, 59 50" stroke="#451a03" strokeWidth="1.5" fill="none" />
                      <rect x="40" y="61" width="28" height="20" rx="6" fill="#fbbf24" />
                      <path d="M 46 81 Q 38 90, 46 98" stroke="#92400e" strokeWidth="4" fill="none" strokeLinecap="round" />
                      <path d="M 62 81 Q 70 90, 62 98" stroke="#92400e" strokeWidth="4" fill="none" strokeLinecap="round" />
                      <text x="134" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        Soft &amp; bent
                      </text>
                      <text x="134" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        bones (Rickets)!
                      </text>
                    </>
                  )}

                  {currentDef.id === 'calcium' && (
                    <>
                      {/* Toothache Cheek */}
                      <circle cx="48" cy="42" r="2" fill="#451a03" />
                      <circle cx="60" cy="42" r="2" fill="#451a03" />
                      <circle cx="64" cy="50" r="5" fill="#fca5a5" />
                      <path d="M 48 52 Q 53 49, 57 52" stroke="#451a03" strokeWidth="1.5" fill="none" />
                      <rect x="38" y="62" width="32" height="28" rx="8" fill="#60a5fa" />
                      <text x="134" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        Weak bones &amp;
                      </text>
                      <text x="134" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        tooth decay!
                      </text>
                    </>
                  )}

                  {currentDef.id === 'iodine' && (
                    <>
                      {/* Swollen Neck Highlight */}
                      <circle cx="48" cy="42" r="2" fill="#451a03" />
                      <circle cx="60" cy="42" r="2" fill="#451a03" />
                      <path d="M 49 51 Q 54 53, 59 51" stroke="#451a03" strokeWidth="1.5" fill="none" />
                      <ellipse cx="54" cy="63" rx="11" ry="6" fill="#fda4af" stroke="#e11d48" strokeWidth="1.5" />
                      <rect x="38" y="68" width="32" height="24" rx="8" fill="#a78bfa" />
                      <text x="134" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        Swelling at front
                      </text>
                      <text x="134" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        of the neck!
                      </text>
                    </>
                  )}

                  {currentDef.id === 'iron' && (
                    <>
                      {/* Tired Sleepy Eyes + Zzz */}
                      <path d="M 45 43 Q 48 46, 51 43 M 57 43 Q 60 46, 63 43" stroke="#451a03" strokeWidth="1.6" fill="none" />
                      <ellipse cx="54" cy="52" rx="3" ry="2.5" fill="#92400e" />
                      <rect x="38" y="62" width="32" height="28" rx="8" fill="#94a3b8" />
                      <text x="76" y="28" fontSize="9" fontWeight="800" fill="#475569">
                        zZ
                      </text>
                      <text x="134" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        Tiredness &amp;
                      </text>
                      <text x="134" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9f1239">
                        low blood iron!
                      </text>
                    </>
                  )}

                  {/* Right Panel: Healthy Cure Foods Badge */}
                  <rect x="200" y="8" width="112" height="96" rx="8" fill="#ecfdf5" stroke="#a7f3d0" />
                  <text x="256" y="25" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#065f46">
                    Healthy Cure
                  </text>
                  {/* Cute Food Icons (Veggie/Fruit + Milk) */}
                  <circle cx="238" cy="50" r="11" fill="#f97316" />
                  <polygon points="234,39 238,31 242,39" fill="#16a34a" />
                  <rect x="260" y="38" width="18" height="24" rx="3" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" />
                  <text x="269" y="53" textAnchor="middle" fontSize="7" fontWeight="800" fill="#0284c7">
                    +
                  </text>
                  <text x="256" y="82" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#047857">
                    Eat {currentDef.nutrient.split(' ')[0]}
                  </text>
                  <text x="256" y="94" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#047857">
                    rich foods!
                  </text>
                </svg>
              </div>

              <div style={styles.infoCard}>
                <div style={styles.infoRow}>
                  <strong>Deficiency Disease:</strong>{' '}
                  <span style={{ color: '#b91c1c', fontWeight: 700 }}>{currentDef.disease}</span>
                </div>
                <div style={styles.infoRow}>
                  <strong>Symptoms:</strong> <span>{currentDef.symptom}</span>
                </div>
                <div style={styles.infoRow}>
                  <strong>Role in Body:</strong> <span>{currentDef.functionText}</span>
                </div>
                <div style={styles.infoRow}>
                  <strong>Dietary Sources:</strong>{' '}
                  <span style={{ color: '#047857', fontWeight: 600 }}>{currentDef.sources}</span>
                </div>
              </div>
            </div>
          </div>

          <p style={styles.observationNote}>
            <HeartPulse size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              Tip: Vitamin C gets destroyed by high heat during cooking—always wash fruits and vegetables thoroughly first, then include some raw salads/fruits in your diet!
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 3.3: VIRTUAL NUTRIENT TEST LAB (DYNAMIC) ==================== */}
      {section === '3.3' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Step 1: Select a Food Sample to Test (Activities 3.5 – 3.7):</label>
            <div style={styles.btnGroup}>
              {TEST_FOODS.map((food) => (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => handleSelectFood(food.id)}
                  style={selectedFoodId === food.id ? styles.pillActive : styles.pill}
                >
                  {food.name}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Interactive Chemical/Physical Test Stations (Buttons on Top + Dynamic Animations) */}
          <div style={styles.testStationsGrid}>
            {/* Station 1: Starch (Iodine Test) */}
            <div style={styles.stationCard}>
              <div style={styles.stationTitle}>1. Starch Test (Act. 3.5)</div>
              <button
                type="button"
                onClick={() => handleRunTest('starch')}
                style={appliedTests.starch ? styles.pillActive : styles.primaryActionBtn}
              >
                <FlaskConical size={13} /> Add Iodine Drops
              </button>
              <svg viewBox="0 0 150 85" style={styles.svg}>
                <rect x="0" y="0" width="150" height="85" fill="#f8fafc" rx="6" />
                {/* Dropper Nozzle & Animated Falling Iodine Droplet */}
                <polygon points="71,21 79,21 76,29 74,29" fill="#92400e" />
                {appliedTests.starch && (
                  <circle
                    cx="75"
                    cy={31 + dropPhase * 22}
                    r={3 - dropPhase * 0.8}
                    fill="#b45309"
                    fillOpacity={1 - dropPhase * 0.4}
                  />
                )}
                {/* Watch Glass & Sample */}
                <ellipse cx="75" cy="61" rx="46" ry="13" fill="#e2e8f0" />
                <ellipse
                  cx="75"
                  cy="58"
                  rx={appliedTests.starch ? 28 + pulse * 1.5 : 28}
                  ry="9"
                  fill={
                    appliedTests.starch
                      ? currentFood.starch
                        ? '#1e1b4b'
                        : '#d97706'
                      : '#fde68a'
                  }
                  style={{ transition: 'fill 0.4s ease' }}
                />
                {/* Expanding Reaction Ripple when Starch Positive */}
                {appliedTests.starch && currentFood.starch && (
                  <ellipse
                    cx="75"
                    cy="58"
                    rx={14 + ((tick % 20) / 20) * 18}
                    ry={4 + ((tick % 20) / 20) * 6}
                    fill="none"
                    stroke="#4338ca"
                    strokeWidth="1.4"
                    strokeOpacity={1 - (tick % 20) / 20}
                  />
                )}
                <text x="75" y="14" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
                  {appliedTests.starch
                    ? currentFood.starch
                      ? 'Blue-Black Colour!'
                      : 'Remains Brown/Yellow'
                    : 'Dilute Iodine Dropper'}
                </text>
              </svg>
            </div>

            {/* Station 2: Fat (Paper Press Test) */}
            <div style={styles.stationCard}>
              <div style={styles.stationTitle}>2. Fat Test (Act. 3.6)</div>
              <button
                type="button"
                onClick={() => handleRunTest('fat')}
                style={appliedTests.fat ? styles.pillActive : styles.primaryActionBtn}
              >
                Press on Paper
              </button>
              <svg viewBox="0 0 150 85" style={styles.svg}>
                <rect x="0" y="0" width="150" height="85" fill="#f8fafc" rx="6" />
                <rect x="32" y="28" width="86" height="46" rx="4" fill="#ffffff" stroke="#cbd5e1" />
                {/* Animated Gentle Press Pulse & Spreading Translucent Oily Patch */}
                {appliedTests.fat && currentFood.fat && (
                  <>
                    <circle
                      cx="75"
                      cy="51"
                      r={14 + pulse * 2.2}
                      fill="#fef08a"
                      fillOpacity="0.88"
                      stroke="#eab308"
                      strokeDasharray="3 2"
                    />
                    <circle
                      cx="75"
                      cy="51"
                      r={8 + ((tick % 25) / 25) * 10}
                      fill="none"
                      stroke="#ca8a04"
                      strokeWidth="1.2"
                      strokeOpacity={0.9 - (tick % 25) / 25}
                    />
                  </>
                )}
                {appliedTests.fat && !currentFood.fat && (
                  <rect
                    x="56"
                    y={44 + pulse * 1.5}
                    width="38"
                    height="14"
                    rx="4"
                    fill="#f1f5f9"
                    stroke="#94a3b8"
                    strokeDasharray="2 2"
                  />
                )}
                <text x="75" y="15" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
                  {appliedTests.fat
                    ? currentFood.fat
                      ? 'Oily Translucent Patch!'
                      : 'Dry Paper (No Oil)'
                    : 'Wrap & Press on Paper'}
                </text>
              </svg>
            </div>

            {/* Station 3: Protein (CuSO4 + Caustic Soda) */}
            <div style={styles.stationCard}>
              <div style={styles.stationTitle}>3. Protein Test (Act. 3.7)</div>
              <button
                type="button"
                onClick={() => handleRunTest('protein')}
                style={appliedTests.protein ? styles.pillActive : styles.primaryActionBtn}
              >
                Add Reagents
              </button>
              <svg viewBox="0 0 150 85" style={styles.svg}>
                <rect x="0" y="0" width="150" height="85" fill="#f8fafc" rx="6" />
                {/* Animated Reagent Drop Entering Test Tube */}
                {appliedTests.protein && (
                  <circle
                    cx="75"
                    cy={20 + dropPhase * 22}
                    r="2.6"
                    fill="#2563eb"
                    fillOpacity={1 - dropPhase * 0.5}
                  />
                )}
                {/* Test Tube */}
                <rect x="61" y="25" width="28" height="52" rx="12" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
                <rect
                  x="63"
                  y="42"
                  width="24"
                  height="33"
                  rx="10"
                  fill={
                    appliedTests.protein
                      ? currentFood.protein
                        ? '#7e22ce'
                        : '#38bdf8'
                      : '#cbd5e1'
                  }
                  style={{ transition: 'fill 0.4s ease' }}
                />
                {/* Animated Reaction Bubbles Inside Test Tube */}
                {appliedTests.protein &&
                  [69, 75, 81].map((bx, idx) => {
                    const bPhase = ((tick * 1.4 + idx * 30) % 100) / 100;
                    return (
                      <circle
                        key={bx}
                        cx={bx}
                        cy={71 - bPhase * 24}
                        r="2.1"
                        fill="#ffffff"
                        fillOpacity={0.85 - bPhase * 0.6}
                      />
                    );
                  })}
                <text x="75" y="14" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
                  {appliedTests.protein
                    ? currentFood.protein
                      ? 'Turns Violet!'
                      : 'Stays Light Blue'
                    : 'CuSO4 + Caustic Soda'}
                </text>
              </svg>
            </div>
          </div>

          {/* Live Table 3.3 */}
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Food Item (Table 3.3)</th>
                  <th style={styles.th}>Starch (Blue-Black)</th>
                  <th style={styles.th}>Fat (Oily Patch)</th>
                  <th style={styles.th}>Protein (Violet)</th>
                </tr>
              </thead>
              <tbody>
                {TEST_FOODS.filter((f) => recordedRows.includes(f.id)).map((f) => (
                  <tr key={f.id}>
                    <td style={styles.td}>{f.name}</td>
                    <td style={styles.td}>{f.starch ? 'Yes' : 'No'}</td>
                    <td style={styles.td}>{f.fat ? 'Yes' : 'No'}</td>
                    <td style={styles.td}>{f.protein ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ==================== SECTION 3.4 & 3.5: BALANCED DIET, JUNK FOOD & MILLETS ==================== */}
      {section === '3.4' && (
        <>
          <div style={styles.controlsGrid}>
            {/* Activity 3.8: Balanced Thali Builder */}
            <div style={styles.controlBox}>
              <label style={styles.label}>
                <Utensils size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                Build a Balanced Diet Plate ({thaliSelected.length}/5 Components):
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {THALI_ITEMS.map((item) => {
                  const active = thaliSelected.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleThaliItem(item.id)}
                      style={active ? styles.pillActive : styles.pill}
                    >
                      <CheckCircle2 size={13} />
                      <span>
                        <strong>{item.label}</strong> — {item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: thaliSelected.length === 5 ? '#059669' : '#d97706' }}>
                {thaliSelected.length === 5
                  ? 'Complete Balanced Diet! All nutrients, roughage, and water included.'
                  : 'Select all 5 groups to complete a balanced meal.'}
              </div>
            </div>

            {/* Activity 3.9: Potato Wafers vs Roasted Chana + Section 3.5 Millets */}
            <div style={styles.controlBox}>
              <label style={styles.label}>Activity 3.9: Junk Food vs. Healthy Snack (per 100 g):</label>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Nutrient</th>
                    <th style={styles.th}>Potato Wafers</th>
                    <th style={styles.th}>Roasted Chana</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={styles.td}>Energy</td>
                    <td style={styles.td}>536 kcal</td>
                    <td style={styles.td}>355 kcal</td>
                  </tr>
                  <tr>
                    <td style={styles.td}>Fats</td>
                    <td style={{ ...styles.td, color: '#dc2626', fontWeight: 700 }}>35.0 g (High)</td>
                    <td style={{ ...styles.td, color: '#059669', fontWeight: 700 }}>6.26 g</td>
                  </tr>
                  <tr>
                    <td style={styles.td}>Proteins</td>
                    <td style={styles.td}>7.0 g</td>
                    <td style={{ ...styles.td, color: '#059669', fontWeight: 700 }}>18.64 g</td>
                  </tr>
                  <tr>
                    <td style={styles.td}>Dietary Fibre</td>
                    <td style={styles.td}>4.8 g</td>
                    <td style={{ ...styles.td, color: '#059669', fontWeight: 700 }}>16.8 g</td>
                  </tr>
                </tbody>
              </table>

              <div style={styles.infoCard}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '12px', color: '#065f46' }}>
                  <Wheat size={14} /> 3.5 Millets (Nutri-Cereals)
                </div>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#334155' }}>
                  <strong>Jowar, Bajra, Ragi, and Sanwa</strong> are native Indian crops rich in vitamins, iron, calcium, and dietary fibre—cultivable even in tough climates!
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ==================== SECTION 3.6: FOOD MILES (DYNAMIC FARM TO PLATE) ==================== */}
      {section === '3.6' && (
        <>
          <div style={styles.controlBox}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <label style={styles.label}>
                <Truck size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                Story of Chapati: From Farm to Plate (Fig. 3.10)
              </label>
              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setFoodSourceMode('local')}
                  style={foodSourceMode === 'local' ? styles.pillActive : styles.pill}
                >
                  Local Farm (Low Food Miles)
                </button>
                <button
                  type="button"
                  onClick={() => setFoodSourceMode('distant')}
                  style={foodSourceMode === 'distant' ? styles.pillActive : styles.pill}
                >
                  Faraway Import (High Food Miles)
                </button>
              </div>
            </div>

            {/* Dynamic Animated Farm-to-Plate Route Track */}
            <div style={styles.routeStage}>
              <svg viewBox="0 0 520 96" style={styles.svg}>
                <rect x="0" y="0" width="520" height="96" fill="#ffffff" rx="8" />

                {/* Route Road: Direct Green Path (Local) vs Long Winding Highway (Distant) */}
                {foodSourceMode === 'local' ? (
                  <line x1="56" y1="52" x2="436" y2="52" stroke="#10b981" strokeWidth="4" strokeDasharray="8 5" />
                ) : (
                  <path
                    d="M 56 52 Q 150 22, 246 52 T 436 52"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="4"
                    strokeDasharray="8 5"
                  />
                )}

                {/* 6 Milestone Nodes along the Route */}
                {FARM_TO_PLATE_STEPS.map((s, idx) => {
                  const cx = 56 + (idx / 5) * 380;
                  const isReached = s.step <= activeJourneyStep;
                  return (
                    <g
                      key={s.step}
                      onClick={() => setActiveJourneyStep(s.step)}
                      style={{ cursor: 'pointer' }}
                    >
                      <circle
                        cx={cx}
                        cy="52"
                        r={activeJourneyStep === s.step ? 9 : 6.5}
                        fill={isReached ? (foodSourceMode === 'local' ? '#059669' : '#d97706') : '#cbd5e1'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text x={cx} y="74" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
                        Step {s.step}
                      </text>
                    </g>
                  );
                })}

                {/* Animated Transport Vehicle Moving Along Selected Step */}
                <g
                  transform={`translate(${truckBaseX}, ${28 + truckBobY})`}
                  style={{ transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}
                >
                  {/* Exhaust Smoke Puffs (Larger in Distant Import Mode) */}
                  {[0, 1].map((pIdx) => {
                    const pPhase = ((tick * 1.6 + pIdx * 45) % 100) / 100;
                    return (
                      <circle
                        key={pIdx}
                        cx={-18 - pPhase * (foodSourceMode === 'distant' ? 24 : 10)}
                        cy={4 - pPhase * 8}
                        r={(foodSourceMode === 'distant' ? 4.2 : 2.2) * (1 - pPhase * 0.4)}
                        fill="#94a3b8"
                        fillOpacity={0.75 - pPhase * 0.6}
                      />
                    );
                  })}
                  <rect
                    x="-14"
                    y="-8"
                    width="28"
                    height="15"
                    rx="3"
                    fill={foodSourceMode === 'local' ? '#059669' : '#ea580c'}
                  />
                  <circle cx="-7" cy="8" r="3" fill="#1e293b" />
                  <circle cx="7" cy="8" r="3" fill="#1e293b" />
                </g>

                {/* Live Food Miles & Freshness Readout */}
                <text x="260" y="15" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={foodSourceMode === 'local' ? '#065f46' : '#b45309'}>
                  {foodSourceMode === 'local'
                    ? `Local Route · Est. Food Miles: ~${Math.round((activeJourneyStep / 6) * 25)} km · High Freshness`
                    : `Long-Distance Route · Est. Food Miles: ~${Math.round((activeJourneyStep / 6) * 1200)} km · High Fuel & Packaging`}
                </text>
              </svg>
            </div>

            <div style={styles.stepsGrid}>
              {FARM_TO_PLATE_STEPS.map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveJourneyStep(s.step)}
                  style={activeJourneyStep === s.step ? styles.stepCardActive : styles.stepCard}
                >
                  <div style={{ fontWeight: 700, fontSize: '11.5px', color: '#047857' }}>
                    Step {s.step}: {s.title}
                  </div>
                  <div style={{ fontSize: '11px', color: '#475569', marginTop: '3px' }}>{s.detail}</div>
                </button>
              ))}
            </div>
          </div>

          <p style={styles.observationNote}>
            {foodSourceMode === 'local' ? (
              <>
                <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
                <span>
                  <strong>Low Food Miles:</strong> Buying locally grown food reduces transport cost and fuel pollution, supports local farmers, and keeps food fresher and healthier!
                </span>
              </>
            ) : (
              <>
                <AlertTriangle size={15} style={{ flexShrink: 0, color: '#d97706' }} />
                <span>
                  <strong>High Food Miles:</strong> Long-distance transport burns extra fuel, increases packaging/storage costs, and reduces freshness. Always avoid wasting food on your plate!
                </span>
              </>
            )}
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
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    color: '#1e293b',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
  },
  badge: {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: '600',
    color: '#047857',
    background: '#ecfdf5',
    padding: '3px 8px',
    borderRadius: '999px',
    marginBottom: '4px',
  },
  title: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '700',
    color: '#0f172a',
  },
  resetBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 10px',
    fontSize: '12px',
    fontWeight: '500',
    color: '#475569',
    background: '#f8fafc',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  tabRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '10px',
  },
  tab: {
    padding: '6px 10px',
    fontSize: '11.5px',
    fontWeight: '500',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    background: '#f8fafc',
    color: '#475569',
    cursor: 'pointer',
  },
  tabActive: {
    padding: '6px 10px',
    fontSize: '11.5px',
    fontWeight: '600',
    borderRadius: '8px',
    border: '1px solid #10b981',
    background: '#ecfdf5',
    color: '#065f46',
    cursor: 'pointer',
  },
  controlsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))',
    gap: '12px',
  },
  controlBox: {
    background: '#f8fafc',
    padding: '11px 13px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '12.5px',
    fontWeight: '600',
    color: '#334155',
  },
  btnGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '6px',
  },
  pill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 9px',
    fontSize: '11.5px',
    borderRadius: '7px',
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#334155',
    cursor: 'pointer',
    textAlign: 'left',
  },
  pillActive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 9px',
    fontSize: '11.5px',
    fontWeight: '600',
    borderRadius: '7px',
    border: '1px solid #10b981',
    background: '#ecfdf5',
    color: '#065f46',
    cursor: 'pointer',
    textAlign: 'left',
  },
  primaryActionBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '5px',
    padding: '6px 11px',
    fontSize: '11.5px',
    fontWeight: '600',
    borderRadius: '7px',
    border: '1px solid #10b981',
    background: '#10b981',
    color: '#ffffff',
    cursor: 'pointer',
  },
  infoCard: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '9px 11px',
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    fontSize: '12px',
  },
  infoRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1px',
  },
  compactList: {
    margin: 0,
    paddingLeft: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '12px',
    color: '#334155',
  },
  testStationsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
    gap: '10px',
  },
  stationCard: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '9px',
    display: 'flex',
    flexDirection: 'column',
    gap: '7px',
    alignItems: 'stretch',
  },
  stationTitle: {
    fontSize: '11.5px',
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  svg: {
    width: '100%',
    height: 'auto',
    display: 'block',
  },
  tableWrapper: {
    overflowX: 'auto',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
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
    fontWeight: '600',
    color: '#334155',
    borderBottom: '1px solid #e2e8f0',
  },
  td: {
    padding: '6px 10px',
    borderBottom: '1px solid #f1f5f9',
  },
  routeStage: {
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '8px',
  },
  stepCard: {
    background: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    padding: '8px',
    textAlign: 'left',
    cursor: 'pointer',
  },
  stepCardActive: {
    background: '#ecfdf5',
    border: '1px solid #10b981',
    borderRadius: '8px',
    padding: '8px',
    textAlign: 'left',
    cursor: 'pointer',
  },
  observationNote: {
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12.5px',
    color: '#334155',
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    padding: '9px 12px',
    borderRadius: '8px',
  },
};