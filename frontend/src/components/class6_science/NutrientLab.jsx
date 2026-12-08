import React, { useState } from 'react';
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

      {/* ==================== SECTION 3.3: VIRTUAL NUTRIENT TEST LAB ==================== */}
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

          {/* 3 Interactive Chemical/Physical Test Stations */}
          {/* 3 Interactive Chemical/Physical Test Stations (Buttons on Top for Instant Access) */}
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
              <svg viewBox="0 0 150 75" style={styles.svg}>
                <rect x="0" y="0" width="150" height="75" fill="#f8fafc" rx="6" />
                <ellipse cx="75" cy="52" rx="44" ry="13" fill="#e2e8f0" />
                <ellipse
                  cx="75"
                  cy="49"
                  rx="28"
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
                <text x="75" y="18" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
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
              <svg viewBox="0 0 150 75" style={styles.svg}>
                <rect x="0" y="0" width="150" height="75" fill="#f8fafc" rx="6" />
                <rect x="34" y="24" width="82" height="42" rx="4" fill="#ffffff" stroke="#cbd5e1" />
                {appliedTests.fat && currentFood.fat && (
                  <circle cx="75" cy="45" r="14" fill="#fef08a" fillOpacity="0.85" stroke="#eab308" strokeDasharray="3 2" />
                )}
                <text x="75" y="16" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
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
              <svg viewBox="0 0 150 75" style={styles.svg}>
                <rect x="0" y="0" width="150" height="75" fill="#f8fafc" rx="6" />
                <rect x="62" y="22" width="26" height="46" rx="11" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
                <rect
                  x="64"
                  y="38"
                  width="22"
                  height="28"
                  rx="9"
                  fill={
                    appliedTests.protein
                      ? currentFood.protein
                        ? '#7e22ce'
                        : '#38bdf8'
                      : '#cbd5e1'
                  }
                  style={{ transition: 'fill 0.4s ease' }}
                />
                <text x="75" y="15" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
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

      {/* ==================== SECTION 3.6: FOOD MILES (FARM TO PLATE) ==================== */}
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