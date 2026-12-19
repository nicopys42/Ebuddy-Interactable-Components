import React, { useState, useRef, useLayoutEffect } from "react";
import "./ScientificInquiryLab.css";

const STAGES = [
  { id: 1, label: "1. Observe & Measure" },
  { id: 2, label: "2. Split Model View" },
  { id: 3, label: "3. Cricket Six" },
  { id: 4, label: "4. Bicycle Path" },
  { id: 5, label: "5. SI Units" },
  { id: 6, label: "6. Laws, Theories & Principles" },
  { id: 7, label: "7. Predictions & Estimates" },
];

const STAGE_GUIDANCE = {
  1: { goal: "Observe a change, measure it, and look for a pattern.", takeaway: "Measurements help turn observations into evidence. This spring drawing uses an illustrative scale; real springs need calibration, and proportional stretch only holds within the elastic range." },
  2: { goal: "Compare an observable event with models that explain it at different scales.", takeaway: "Each scientific model highlights selected details to help explain what we observe. The chemistry, biology, and physics views focus on different parts of the same event." },
  3: { goal: "Explore how changing conditions can affect a ball’s flight.", takeaway: "This cricket simulation is illustrative, not a measured or reliable prediction of a real shot." },
  4: { goal: "Compare routes and describe motion using position and distance.", takeaway: "The path diagram is illustrative, not a map or measured journey." },
  5: { goal: "Use standard units so measurements can be compared clearly.", takeaway: "Always state the quantity and unit. A unit mismatch can make a calculation unclear or wrong." },
  6: { goal: "Distinguish scientific laws, theories, and principles by the roles they play.", takeaway: "A theory is a well-supported explanation, not a guess. Laws describe patterns; theories explain them. These examples are simplified introductions." },
  7: { goal: "Use evidence to evaluate predictions and estimates, and state their limits.", takeaway: "Predictions and estimates depend on evidence and assumptions. Compare them with observations, and revise them when needed." },
};

const BALL_COLORS = [
  { name: "Red", hex: "#d64545" },
  { name: "White", hex: "#f8fafc" },
  { name: "Pink", hex: "#ec6a96" },
];

export default function ScientificInquiryLab() {
  const [activeStage, setActiveStage] = useState(1);

  // Stage 1: Suitcase + Spring Balance pattern
  const [suitcaseMass, setSuitcaseMass] = useState(6);
  const [showEquation, setShowEquation] = useState(true);
  const springExtension = (suitcaseMass * 1.4).toFixed(1);

  // Stage 2: Split window (real outdoor boy walking & kicking ball vs scientific model lenses)
  const [modelLens, setModelLens] = useState("air"); // "air" | "blood" | "force"

  // Stage 3: Cricket six
  const [clickedProp, setClickedProp] = useState(null);
  const [ballColorIdx, setBallColorIdx] = useState(0);
  const [hitPower, setHitPower] = useState(72);
  const [ballMass, setBallMass] = useState(160);
  const [launchAngle, setLaunchAngle] = useState(34);
  const [batPosition, setBatPosition] = useState(0);
  const [includeAirDrag, setIncludeAirDrag] = useState(false);
  const [includeSpin, setIncludeSpin] = useState(true);
  const [grassDensity, setGrassDensity] = useState(2);

  // Stage 4: School to home bicycle path
  const [routeMode, setRouteMode] = useState("curved");
  const [riderProgress, setRiderProgress] = useState(55);

  // Stage 5: SI Units
  const [unitScenario, setUnitScenario] = useState("vendor");
  const [flightUnit, setFlightUnit] = useState("kg/L");
  const [vendorUnit, setVendorUnit] = useState("kg");

  // Stage 6: Laws, Theories & Principles (Interactive visual examples)
  const [conceptTab, setConceptTab] = useState("law"); // "law" | "theory" | "principle"
  const [busStopped, setBusStopped] = useState(false);
  const [theoryRevised, setTheoryRevised] = useState(false);
  const [stairStep, setStairStep] = useState(2); // 0 to 3

  // Stage 7: Testable Predictions & Daily Breaths Estimate
  const [evidenceChecks, setEvidenceChecks] = useState({
    clouds: true,
    humidity: true,
    wind: false,
    tempDrop: false,
  });
  const [breathsPerMin, setBreathsPerMin] = useState(14);
  const [litersPerBreath, setLitersPerBreath] = useState(0.5);
  const [predictionMode, setPredictionMode] = useState("rain");
  const [estimateMode, setEstimateMode] = useState("breathing");
  const [showClaimCheck, setShowClaimCheck] = useState(false);
  const [dailyEnergyKcal, setDailyEnergyKcal] = useState(2100);
  const [riceKcalPer100g, setRiceKcalPer100g] = useState(360);

  const estimatedDailyLiters = Math.round(breathsPerMin * 1440 * litersPerBreath);
  const estimatedRiceKg = Math.round((4 * 30 * dailyEnergyKcal * 100) / riceKcalPer100g) / 1000;
  const activeBallColor = BALL_COLORS[ballColorIdx];

  // An illustrative flight model: power, angle, spin, and drag all move the ball.
  const dragPenalty = includeAirDrag ? 34 : 0;
  const spinLift = includeSpin ? 12 : 0;
  const ballX = Math.max(
    105,
    Math.min(270, 90 + hitPower * 2.2 * (160 / ballMass) - Math.abs(launchAngle - 38) * 1.1 - dragPenalty + spinLift)
  );
  const ballY = Math.max(
    50,
    Math.min(148, 165 - launchAngle * 1.7 - (hitPower - 25) * 0.3 - spinLift + (includeAirDrag ? 8 : 0))
  );
  const clearsBoundary = ballX >= 242;
  const wheelSpinDeg = riderProgress * 7.2;

  const roadRef = useRef(null);
  const [riderPos, setRiderPos] = useState({ x: 52, y: 152 });
useLayoutEffect(() => {
  if (routeMode === "direct") { setRiderPos({ x: 52 + (riderProgress / 100) * 240, y: 152 }); return; }
  const el = roadRef.current;
  if (!el) return;
  const p = el.getPointAtLength((riderProgress / 100) * el.getTotalLength());
  setRiderPos({ x: p.x, y: p.y });
}, [riderProgress, routeMode, activeStage]);
  const evidenceCount = Object.values(evidenceChecks).filter(Boolean).length;
  const compassAngle = -45 + evidenceCount * 30;

  const toggleEvidence = (key) => {
    setEvidenceChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCycleBallColor = () => {
    const nextIdx = (ballColorIdx + 1) % BALL_COLORS.length;
    setBallColorIdx(nextIdx);
    setClickedProp(
      `Ball colour is now ${BALL_COLORS[nextIdx].name}. Colour does not change the flight: ${clearsBoundary ? "it is still a six and clears the boundary!" : "it still falls short of the boundary."}`
    );
  };

  return (
    <section className="inquiry-lab" aria-label="Chapter 1 Interactive Science Sketchpad">
      <div className="inquiry-header">
        <div className="inquiry-title-group">
          
          <h2 className="inquiry-title">Entering the World of Secondary Science</h2>
        </div>

        <div className="stage-progress">
  <div className="stage-progress-title">{STAGES[activeStage - 1].label.replace(/^\d+\.\s*/, "")}</div>
 <nav className="stage-bars" aria-label="Lesson stages">
  {STAGES.map((stage) => (
    <button
      key={stage.id}
      type="button"
      title={stage.label}
      aria-current={activeStage === stage.id ? "step" : undefined}
      aria-label={`Go to stage ${stage.label}`}
      className="stage-bar"
      onClick={() => setActiveStage(stage.id)}
    >
      <span
        className="stage-bar-fill"
        style={{ background: stage.id === activeStage ? "#111111" : "#d1d5db" }}
      />
    </button>
  ))}
</nav>
</div>


      </div>
      

      {/* STAGE 1: Observation -> Measurement -> Symbolic Pattern */}
      {activeStage === 1 && (
        <div className="sketch-board">
          <div className="lesson-question"><strong>Chapter question:</strong> How do scientists turn curiosity into reliable knowledge?
            <span>Observe → measure → model → test → revise</span></div>
          <div className="sketch-grid-2">
            <div className="sketch-panel">
              <svg viewBox="0 0 280 185" width="100%" height="185" role="img" aria-label={`A suitcase hanging from a spring balance showing ${springExtension} centimetres of extension`}>
                <line x1="90" y1="10" x2="190" y2="10" stroke="#2f3e46" strokeWidth="2.5" />
                <line x1="140" y1="10" x2="140" y2="24" stroke="#2f3e46" strokeWidth="2" />
                <polyline points={`140,24 126,32 154,40 126,48 154,56 140,${60 + suitcaseMass * 2.1}`} fill="none" stroke="#2a9d8f" strokeWidth="2.5" />
                <line x1="158" y1={58 + suitcaseMass * 2.1} x2="176" y2={58 + suitcaseMass * 2.1} stroke="#e76f51" strokeWidth="2.2" />
                <text x="182" y={62 + suitcaseMass * 2.1} fontSize="11" fontWeight="600" fill="#e76f51">{springExtension} cm</text>
                <g transform={`translate(95, ${64 + suitcaseMass * 2.1})`}>
                  <rect x="25" y="-11" width="40" height="11" rx="4" fill="none" stroke="#2f3e46" strokeWidth="2" />
                  <rect x="5" y="0" width="80" height="52" rx="8" fill="#f1f5f4" stroke="#2f3e46" strokeWidth="2.2" />
                  <line x1="25" y1="0" x2="25" y2="52" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
                  <line x1="65" y1="0" x2="65" y2="52" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
                  <text x="45" y="31" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1f2933">{suitcaseMass} kg</text>
                </g>
              </svg>
            </div>

            <div className="sketch-controls">
              <div className="control-row">
                <div className="control-label">
                  <span> Added Mass (m)</span>
                  <span className="control-value">{suitcaseMass} kg</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="16"
                  value={suitcaseMass}
                  onChange={(e) => setSuitcaseMass(Number(e.target.value))}
                  className="sketch-slider"
                />
              </div>

              <div className="chip-group">
                <button
                  type="button"
                  className={`sketch-chip ${showEquation ? "selected" : ""}`}
                  aria-pressed={showEquation}
                  onClick={() => setShowEquation((v) => !v)}
                >
                  {showEquation ? "Symbolic equation: On" : "Symbolic equation: Off"}
                </button>
              </div>

              <div className="sketch-note">
               <strong>Observation → measurement:</strong> Notice the spring stretch, then measure its extension in centimetres. Add more load and compare the readings. <strong>Model note:</strong> The slider uses mass in kg; a spring balance measures force in N. The displayed stretch is illustrative and assumes the spring stays within its elastic range.
                {showEquation && (
                  <>
                    {" "}
                    Illustrative pattern: <code>Δx = k · m</code> (proportional stretch within the spring elastic range).
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2: One kick, shown as a real scene and through science lenses */}
      {activeStage === 2 && (
        <div className="sketch-board">
          <div className="sketch-grid-2">
            {/* Observable scene: the same boy, kick, ball, and field */}
            <div className="sketch-panel">
              <svg viewBox="0 0 340 220" width="100%" role="img" aria-label="A boy kicks a football across a grassy field">
                <defs>
                  <linearGradient id="skyScene" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#dff2ff" />
                    <stop offset="1" stopColor="#f8fbff" />
                  </linearGradient>
                  <linearGradient id="shirtScene" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#32a89b" />
                    <stop offset="1" stopColor="#16796f" />
                  </linearGradient>
                  <linearGradient id="shortsScene" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#334e68" />
                    <stop offset="1" stopColor="#243b53" />
                  </linearGradient>
                </defs>
                <rect width="340" height="176" fill="url(#skyScene)" />
                <circle cx="294" cy="38" r="18" fill="#ffd166" />
                <path d="M0 146 Q80 130 160 145 T340 140 V220 H0Z" fill="#c8ead8" />
                <path d="M0 166 Q90 152 180 166 T340 160 V220 H0Z" fill="#8ac7a0" />
                <path d="M0 178 H340" stroke="#547b65" strokeWidth="2" />
                <text x="16" y="24" fontSize="12" fontWeight="700" fill="#334e68">REAL SCENE · What we can observe</text>
                <ellipse cx="144" cy="169" rx="47" ry="7" fill="#41634f" opacity=".18" />

                {/* A single, consistent kicking pose */}
                <path d="M111 54 Q111 42 122 41 Q135 42 136 55 L133 67 Q125 73 116 67Z" fill="#b96f48" stroke="#8e4c35" strokeWidth=".8" />
                {/* Face details: profile eye, brow, nose, smile and ear */}
                <path d="M115 56 Q109 54 111 61 Q113 65 117 62" fill="#b96f48" stroke="#8e4c35" strokeWidth="1.2" />
                <path d="M126 51 Q130 49 133 51" fill="none" stroke="#283747" strokeWidth="1.2" strokeLinecap="round" />
                <ellipse cx="130" cy="54" rx="1.6" ry="2.1" fill="#202b35" />
                <circle cx="130.5" cy="53.5" r=".55" fill="#fff" />
                <path d="M134 57 Q139 60 134 62" fill="none" stroke="#8e4c35" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M130 65 Q133 67 136 64" fill="none" stroke="#713d32" strokeWidth="1.1" strokeLinecap="round" />
                <path d="M111 53 Q111 42 121 40 Q132 39 137 49 L133 52 Q126 47 118 51 L115 57Z" fill="#283747" />
                <path d="M115 48 Q121 43 128 44" fill="none" stroke="#52606d" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M116 68 L133 68 L139 111 Q128 119 105 111 L108 76Z" fill="url(#shirtScene)" stroke="#14665f" strokeWidth="1.5" />
                <path d="M111 74 Q101 83 95 99" fill="none" stroke="#b96f48" strokeWidth="8" strokeLinecap="round" />
                <path d="M133 74 Q143 82 148 92" fill="none" stroke="#b96f48" strokeWidth="8" strokeLinecap="round" />
                <path d="M106 109 L139 109 L144 127 L121 130 L105 123Z" fill="url(#shortsScene)" />
                {/* planted leg */}
                <path d="M111 122 Q107 137 104 151 L99 164" fill="none" stroke="#b96f48" strokeWidth="11" strokeLinecap="round" />
                <path d="M98 163 Q104 160 110 165 L116 170 Q118 174 111 175 L87 175 Q84 173 88 170Z" fill="#f7fafc" stroke="#334e68" strokeWidth="1.6" />
                <path d="M86 173 Q101 176 116 173" fill="none" stroke="#16796f" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M100 166 L108 169 M98 169 L106 172" fill="none" stroke="#647b8e" strokeWidth="1" />
                {/* kicking leg, angled toward the ball */}
                <path d="M133 122 Q145 132 159 143 L173 149" fill="none" stroke="#b96f48" strokeWidth="11" strokeLinecap="round" />
                <path d="M168 146 Q179 143 187 149 Q191 152 186 157 L166 156 Q163 153 168 146Z" fill="#f7fafc" stroke="#334e68" strokeWidth="1.6" />
                <path d="M164 155 Q175 159 188 155" fill="none" stroke="#e76f51" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M173 148 L180 152 M171 151 L178 154" fill="none" stroke="#647b8e" strokeWidth="1" />
                <path d="M163 151 L177 153" stroke="#e76f51" strokeWidth="2" strokeDasharray="3 3" />
                {/* football */}
                <circle cx="201" cy="157" r="15" fill="#fff" stroke="#334e68" strokeWidth="2" />
                <path d="M197 151 L205 151 L209 157 L205 163 L197 163 L193 157Z" fill="#334e68" />
                <path d="M197 151 L191 146 M205 151 L211 146 M193 157 L186 158 M209 157 L216 158 M197 163 L193 169 M205 163 L210 169" stroke="#647b8e" strokeWidth="1.2" />
                <text x="191" y="190" fontSize="10" fill="#334e68">football</text>
              </svg>
            </div>

            {/* The same kick, with one scientific scale highlighted at a time */}
            <div className="sketch-panel">
              <div className="model-tilt-stage">
                <svg viewBox="0 0 340 220" width="100%" role="img" aria-label={`Scientific model of the same kick: ${modelLens === "air" ? "air molecules in the atmosphere" : modelLens === "blood" ? "blood circulation and working muscles" : "force and ball motion"}`}>
                  <defs>
                    <linearGradient id="modelSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#f3f8fc" />
                      <stop offset="1" stopColor="#ffffff" />
                    </linearGradient>
                  </defs>
                  <rect x="5" y="5" width="330" height="210" rx="13" fill="url(#modelSky)" stroke="#2a9d8f" strokeWidth="2" strokeDasharray="6 4" />
                  <path d="M7 164 Q90 151 170 164 T333 159 V213 H7Z" fill="#e6f4f1" />
                  <path d="M7 178 H333" stroke="#8ba99a" strokeWidth="1.5" />
                  <text x="18" y="24" fontSize="12" fontWeight="700" fill="#16796f">MODEL VIEW · Same boy, same kick</text>

                  {/* Boy repeated in the matching pose */}
                  <ellipse cx="144" cy="168" rx="44" ry="6" fill="#365c4a" opacity=".13" />
                  <path d="M111 54 Q111 42 122 41 Q135 42 136 55 L133 67 Q125 73 116 67Z" fill="#b96f48" stroke="#8e4c35" strokeWidth=".8" />
                  {/* Face details: profile eye, brow, nose, smile and ear */}
                  <path d="M115 56 Q109 54 111 61 Q113 65 117 62" fill="#b96f48" stroke="#8e4c35" strokeWidth="1.2" />
                  <path d="M126 51 Q130 49 133 51" fill="none" stroke="#283747" strokeWidth="1.2" strokeLinecap="round" />
                  <ellipse cx="130" cy="54" rx="1.6" ry="2.1" fill="#202b35" />
                  <circle cx="130.5" cy="53.5" r=".55" fill="#fff" />
                  <path d="M134 57 Q139 60 134 62" fill="none" stroke="#8e4c35" strokeWidth="1.2" strokeLinecap="round" />
                  <path d="M130 65 Q133 67 136 64" fill="none" stroke="#713d32" strokeWidth="1.1" strokeLinecap="round" />
                  <path d="M111 53 Q111 42 121 40 Q132 39 137 49 L133 52 Q126 47 118 51 L115 57Z" fill="#283747" />
                  <path d="M115 48 Q121 43 128 44" fill="none" stroke="#52606d" strokeWidth="1.2" strokeLinecap="round" />
                  <path d="M116 68 L133 68 L139 111 Q128 119 105 111 L108 76Z" fill="#32a89b" stroke="#14665f" strokeWidth="1.5" />
                  <path d="M111 74 Q101 83 95 99 M133 74 Q143 82 148 92" fill="none" stroke="#b96f48" strokeWidth="8" strokeLinecap="round" />
                  <path d="M106 109 L139 109 L144 127 L121 130 L105 123Z" fill="#334e68" />
                  <path d="M111 122 Q107 137 104 151 L99 164" fill="none" stroke="#b96f48" strokeWidth="11" strokeLinecap="round" />
                  <path d="M98 163 Q104 160 110 165 L116 170 Q118 174 111 175 L87 175 Q84 173 88 170Z" fill="#f7fafc" stroke="#334e68" strokeWidth="1.6" />
                <path d="M86 173 Q101 176 116 173" fill="none" stroke="#16796f" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M100 166 L108 169 M98 169 L106 172" fill="none" stroke="#647b8e" strokeWidth="1" />
                  <path d="M133 122 Q145 132 159 143 L173 149" fill="none" stroke="#b96f48" strokeWidth="11" strokeLinecap="round" />
                  <path d="M168 146 Q179 143 187 149 Q191 152 186 157 L166 156 Q163 153 168 146Z" fill="#f7fafc" stroke="#334e68" strokeWidth="1.6" />
                <path d="M164 155 Q175 159 188 155" fill="none" stroke="#e76f51" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M173 148 L180 152 M171 151 L178 154" fill="none" stroke="#647b8e" strokeWidth="1" />
                  <circle cx="201" cy="157" r="15" fill="#fff" stroke="#334e68" strokeWidth="2" />
                  <path d="M197 151 L205 151 L209 157 L205 163 L197 163 L193 157Z" fill="#334e68" />

                  {/* Chemistry lens: show molecules as bonded atoms, with a key */}
                  {modelLens === "air" && (
                    <>
                      <g fill="#e8f5ff" stroke="#377ba8" strokeWidth="1.5">
                        <circle cx="48" cy="57" r="6" /><circle cx="64" cy="57" r="6" />
                        <circle cx="252" cy="55" r="6" /><circle cx="268" cy="55" r="6" />
                        <circle cx="60" cy="111" r="6" /><circle cx="76" cy="111" r="6" />
                      </g>
                      <g stroke="#377ba8" strokeWidth="2"><line x1="54" y1="57" x2="58" y2="57"/><line x1="258" y1="55" x2="262" y2="55"/><line x1="66" y1="111" x2="70" y2="111"/></g>
                      <g fill="#ffe5e2" stroke="#d64545" strokeWidth="1.5">
                        <circle cx="288" cy="91" r="6" /><circle cx="304" cy="91" r="6" />
                        <circle cx="232" cy="112" r="6" /><circle cx="248" cy="112" r="6" />
                      </g>
                      <g stroke="#d64545" strokeWidth="1.8"><line x1="298" y1="91" x2="294" y2="91"/><line x1="242" y1="112" x2="238" y2="112"/></g>
                      <text x="44" y="47" fontSize="8" fontWeight="700" fill="#245b7b">N₂</text><text x="284" y="80" fontSize="8" fontWeight="700" fill="#9d3833">O₂</text>
                      <text x="18" y="199" fontSize="10" fontWeight="600" fill="#245b7b">CHEMISTRY · Air is mostly N₂ and O₂ molecules (with other gases too)</text>
                    </>
                  )}

                  {/* Biology lens: circulation and active muscles shown inside the same body */}
                  {modelLens === "blood" && (
                    <>
                      <path d="M115 79 Q122 87 127 97 L130 111 M117 91 L105 104 L103 119 L105 138 L101 157 M127 99 L137 113 L153 137 L168 149" fill="none" stroke="#2c7fb8" strokeWidth="2.5" opacity=".9" className="blood-flow vein-flow" />
                      <path d="M124 80 Q119 88 119 99 L120 111 M116 94 L99 105 L96 119 M121 111 L114 128 L109 150 M129 108 L141 123 L160 143" fill="none" stroke="#d64545" strokeWidth="2.5" opacity=".9" className="blood-flow artery-flow" />
                      <g transform="translate(121 93) scale(.5)">
                        <g className="heart-beat">
                           <path d="M-4 -12 C-5 -27 11 -30 13 -19 L11 -11" fill="none" stroke="#b3342f" strokeWidth="5" strokeLinecap="round"/>
                           <path d="M3 -12 C7 -21 17 -19 16 -10" fill="none" stroke="#5a8fc2" strokeWidth="4" strokeLinecap="round"/>
                           <path d="M-10 -11 C-17 -8 -15 0 -13 4" fill="none" stroke="#5a8fc2" strokeWidth="4" strokeLinecap="round"/>
                           <path d="M-14 -8 C-19 5 -10 19 2 25 C15 19 21 4 15 -8 C12 -14 4 -14 0 -9 C-4 -14 -11 -14 -14 -8Z" fill="#c0392b" stroke="#7d1f1a" strokeWidth="1.5"/>
                           <path d="M-1 -8 C2 4 3 14 2 25" fill="none" stroke="#7d1f1a" strokeWidth="1.2"/>
                           <path d="M-12 -6 C-6 -2 -4 6 -6 15" fill="none" stroke="#e8a09a" strokeWidth="1.4"/>
                          <path d="M-9 0 C-9 6 -6 11 -3 14" fill="none" stroke="#e57c73" strokeWidth="2" opacity=".6"/>
                       </g>
                      </g>
                      <path d="M135 123 Q147 130 158 141" fill="none" stroke="#f4a6a0" strokeWidth="8" opacity=".55" strokeLinecap="round" />
                      <path d="M108 125 Q106 140 102 152" fill="none" stroke="#f4a6a0" strokeWidth="7" opacity=".55" strokeLinecap="round" />
                      <text x="18" y="191" fontSize="9" fontWeight="600" fill="#9d3833">BIOLOGY · Blood supplies oxygen to working muscles</text>
                      <g fontSize="8" fill="#334e68"><circle cx="176" cy="207" r="3" fill="#d64545"/><text x="183" y="210">artery</text><circle cx="237" cy="207" r="3" fill="#2c7fb8"/><text x="244" y="210">vein</text></g>
                    </>
                  )}

                  {/* Physics lens: force at contact and the resulting ball motion */}
                  {modelLens === "force" && (
                    <>
                      <path d="M177 148 Q222 84 298 115" fill="none" stroke="#16796f" strokeWidth="3" strokeDasharray="7 5" className="trajectory-flow" />
                      <line x1="169" y1="135" x2="211" y2="112" stroke="#e76f51" strokeWidth="4" />
                      <polygon points="211,105 223,106 216,117" fill="#e76f51" />
                      <text x="177" y="100" fontSize="11" fontWeight="700" fill="#b9472e">kick force</text>
                      <line x1="212" y1="146" x2="243" y2="134" stroke="#377ba8" strokeWidth="3" />
                      <polygon points="243,130 252,131 246,139" fill="#377ba8" />
                      <text x="216" y="159" fontSize="9" fill="#245b7b">ball velocity</text>
                      <circle cx="298" cy="115" r="8" fill="#fff" stroke="#334e68" strokeWidth="2" />
                      <text x="18" y="199" fontSize="10" fontWeight="600" fill="#b9472e">PHYSICS · Contact force changes the ball’s motion</text>
                    </>
                  )}
                </svg>
              </div>
            </div>
          </div>

          <div className="sketch-controls">
            <div className="chip-group" role="group" aria-label="Choose a science lens">
              <button type="button" className={`sketch-chip ${modelLens === "air" ? "selected" : ""}`} aria-pressed={modelLens === "air"} onClick={() => setModelLens("air")}>
                Chemistry · Air molecules
              </button>
              <button type="button" className={`sketch-chip ${modelLens === "blood" ? "selected" : ""}`} aria-pressed={modelLens === "blood"} onClick={() => setModelLens("blood")}>
                Biology · Blood &amp; muscles
              </button>
              <button type="button" className={`sketch-chip ${modelLens === "force" ? "selected" : ""}`} aria-pressed={modelLens === "force"} onClick={() => setModelLens("force")}>
                Physics · Kick force
              </button>
            </div>

            <div className="sketch-note" aria-live="polite">
              {modelLens === "air" && <><strong>Chemistry:</strong> Air is made mostly of nitrogen and oxygen molecules. The paired circles stand for molecules.</>}
              {modelLens === "blood" && <><strong>Biology:</strong> Blood carries oxygen from the heart to the leg muscles. Red and blue show vessels in this simplified view.</>}
              {modelLens === "force" && <><strong>Physics:</strong> The foot pushes the ball. That force changes its motion; the dotted arc shows a possible path.</>}
            </div>
          </div>
         
        </div>
      )}

      {/* STAGE 3: Cricket Six — explore how spin and air change flight */}
      {activeStage === 3 && (
        <div className="sketch-board">
          <div className="sketch-grid-2">
            <div className="sketch-panel">
              <svg viewBox="0 0 290 185" width="100%" height="185" role="img" aria-label={`Cricket ball flight: ${clearsBoundary ? "clears the boundary" : "falls short"}; spin ${includeSpin ? "on" : "off"}; air resistance ${includeAirDrag ? "on" : "off"}`}>
                <defs>
                  <linearGradient id="cricketSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dff3ff"/><stop offset="1" stopColor="#fffdf6"/></linearGradient>
                  <linearGradient id="cricketGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#74bd79"/><stop offset="1" stopColor="#3c8f58"/></linearGradient>
                  <marker id="dragArrowHead" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto"><path d="M0 0 L4 2.5 L0 5Z" fill="#4285a5"/></marker>
                </defs>
                <rect width="290" height="155" fill="url(#cricketSky)" />
                <circle cx="255" cy="28" r="13" fill="#ffd166" />
                <path d="M10 53 Q18 43 27 53 Q37 45 43 54" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
                <path d="M0 111 Q55 91 105 108 T205 103 T290 101 V155 H0Z" fill="#c9e8d1" />
                {/* simplified stands and crowd make the scene feel like a match */}
                <path d="M0 83 Q75 69 145 82 T290 78 L290 101 Q145 112 0 105Z" fill="#e8edf4" />
                <g fill="#e76f51"><circle cx="22" cy="89" r="2.5"/><circle cx="49" cy="84" r="2.5"/><circle cx="78" cy="83" r="2.5"/><circle cx="108" cy="86" r="2.5"/><circle cx="138" cy="87" r="2.5"/><circle cx="169" cy="84" r="2.5"/><circle cx="199" cy="84" r="2.5"/><circle cx="229" cy="82" r="2.5"/><circle cx="258" cy="82" r="2.5"/></g>
                <rect x="0" y="155" width="290" height="30" fill="url(#cricketGround)" />
                <path d="M10 161 Q70 157 130 162 T280 160" fill="none" stroke="#c4e7a4" strokeWidth="2" opacity=".75" />
                <line x1="10" y1="155" x2="280" y2="155" stroke="#315c43" strokeWidth="2" />
                <line x1="242" y1="155" x2="242" y2="126" stroke="#e76f51" strokeWidth="2.5" strokeDasharray="3 2" />
                <text x="242" y="120" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b9472e">BOUNDARY</text>
                <path d={`M ${65 + batPosition} 135 Q ${80 + batPosition + hitPower * 1.5} ${Math.max(28, ballY - 62)} ${ballX} ${ballY}`} fill="none" stroke={clearsBoundary ? "#16856f" : "#d64545"} strokeWidth="3" strokeDasharray="7 5" className="trajectory-flow" />
                {includeAirDrag && (
                  <g className="air-streams" stroke="#4285a5" strokeWidth="1.7" strokeLinecap="round" markerEnd="url(#dragArrowHead)" opacity=".9">
                    <line x1={Math.min(282, ballX + 25)} y1={ballY - 12} x2={Math.min(270, ballX + 12)} y2={ballY - 12} />
                    <line x1={Math.min(282, ballX + 29)} y1={ballY} x2={Math.min(270, ballX + 13)} y2={ballY} />
                    <line x1={Math.min(282, ballX + 25)} y1={ballY + 12} x2={Math.min(270, ballX + 12)} y2={ballY + 12} />
                  </g>
                )}
                {includeSpin && (
                  <g transform={`translate(${ballX}, ${ballY})`} className="spin-orbit" fill="none" stroke="#7b4ab0" strokeWidth="1.5">
                    <circle r="19" strokeDasharray="5 4" opacity=".95" strokeWidth="2.4" />
                    <path d="M10 -17 A20 20 0 0 1 19 -3" strokeWidth="3" />
                    <path d="M16 -8 L20 -2 L13 -2" fill="#6b32a8" stroke="#6b32a8" strokeWidth="2" />
                  </g>
                )}
                <g transform={`translate(${ballX}, ${ballY})`} className="cricket-ball" role="button" tabIndex="0" aria-label={`Change ball colour, currently ${activeBallColor.name}`} onClick={handleCycleBallColor} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleCycleBallColor(); } }} style={{ cursor: "pointer" }}>
                  <g>
                    <circle cx="0" cy="0" r="11" fill={activeBallColor.hex} stroke="#2f3e46" strokeWidth="1.8" />
                    <path className={includeSpin ? "ball-seam-spin" : ""} d="M -7 -5 Q 0 0 7 -5 M -7 5 Q 0 0 7 5" fill="none" stroke={activeBallColor.name === "White" ? "#d64545" : "#ffffff"} strokeWidth="1.8" strokeDasharray="2.5 1.5" />
                    <circle cx="-4" cy="-5" r="2.6" fill="#fff" opacity=".55" />
                  </g>
                </g>
                <g className="bat-hit-area" transform={`translate(${batPosition} 0) rotate(${launchAngle - 34} 48 152)`} role="button" tabIndex="0" aria-label="Learn what the bat changes" style={{ cursor: "pointer" }} onClick={() => setClickedProp("The bat transfers a force to the ball. Bat angle changes the launch direction; hit speed changes how fast the ball leaves.")} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setClickedProp("The bat transfers a force to the ball. Bat angle changes the launch direction; hit speed changes how fast the ball leaves."); } }}>
                  <rect x="40" y="105" width="42" height="54" rx="8" fill="transparent" />
                  <line x1="48" y1="152" x2="74" y2="112" stroke="#2f3e46" strokeWidth="8" strokeLinecap="round" />
                  <line x1="47" y1="153" x2="74" y2="112" stroke="#c68b4a" strokeWidth="4" strokeLinecap="round" />
                </g>
                <g className="grass-hit-area" role="button" tabIndex="0" aria-label={`Grass patch: ${grassDensity === 1 ? "sparse" : grassDensity === 2 ? "medium" : "dense"}. Activate to change its amount.`} style={{ cursor: "pointer" }} onClick={() => { const next = grassDensity % 3 + 1; setGrassDensity(next); setClickedProp(`Grass amount: ${next === 1 ? "sparse (3 tufts)" : next === 2 ? "medium (6 tufts)" : "dense (9 tufts)"}. Grass does not affect the ball before it lands.`); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const next = grassDensity % 3 + 1; setGrassDensity(next); setClickedProp(`Grass amount: ${next === 1 ? "sparse (3 tufts)" : next === 2 ? "medium (6 tufts)" : "dense (9 tufts)"}. Grass does not affect the ball before it lands.`); } }}>
                  <rect x="103" y="139" width="47" height="16" rx="4" fill="transparent" />
                  {Array.from({ length: grassDensity * 3 }, (_, i) => <path key={i} d={`M${108 + i * 4} 155 l${(i % 2) * 1} ${-7 - (i % 3) * 2}`} stroke={i % 2 ? "#b5f3b8" : "#eefcef"} strokeWidth="2.7" strokeLinecap="round" />)}
                </g>
                <text x="12" y="178" fontSize="9" fill="#fff">Tap the bat, ball, or grass patch</text>
              </svg>
              <div className="sketch-legend" aria-label="Flight path key">
                {includeAirDrag && <span><i className="legend-mark drag-mark" /> Air drag acts backward</span>}
                {includeSpin && <span><i className="legend-mark spin-mark" /> Spin can curve or lift</span>}
                <span><i className="legend-mark path-mark" /> Predicted path (simplified)</span>
              </div>
            </div>

            <div className="sketch-controls">
              <div className="scene-feedback" aria-live="polite">{clickedProp || "Tap the bat, ball, or grass patch to explore the scene."}</div>
<p className="learning-prompt">
  Predict what will happen to the ball’s path. Change one control at a time,
  then compare the result with your prediction.
</p>
              <div className="control-row">
                <div className="control-label"><label htmlFor="hit-power">Hit speed</label><span className="control-value">{hitPower}%</span></div>
                <input id="hit-power" type="range" min="25" max="100" value={hitPower} onChange={(e) => { setHitPower(Number(e.target.value)); setClickedProp(null); }} className="sketch-slider" />
              </div>
              <div className="control-row">
                <div className="control-label"><label htmlFor="launch-angle">Bat / launch angle</label><span className="control-value">{launchAngle}°</span></div>
                <input id="launch-angle" type="range" min="10" max="70" value={launchAngle} onChange={(e) => { setLaunchAngle(Number(e.target.value)); setClickedProp(null); }} className="sketch-slider" />
              </div>
              <div className="control-row">
                <div className="control-label"><label htmlFor="bat-position">Bat position</label><span className="control-value">{batPosition === 0 ? "Ready" : `${batPosition} steps`}</span></div>
                <input id="bat-position" type="range" min="0" max="26" step="2" value={batPosition} onChange={(e) => { setBatPosition(Number(e.target.value)); setClickedProp("The bat position shifts the contact point. Compare the predicted path as you move it."); }} className="sketch-slider" />
              </div>
              <div className="control-row">
                <div className="control-label"><label htmlFor="ball-mass">Ball mass (model)</label><span className="control-value">{ballMass} g</span></div>
                <input id="ball-mass" type="range" min="120" max="200" step="10" value={ballMass} onChange={(e) => { setBallMass(Number(e.target.value)); setClickedProp(null); }} className="sketch-slider" />
              </div>
              <div className="chip-group" role="group" aria-label="Ball flight effects">
                <button type="button" className={`sketch-chip ${includeSpin ? "selected" : ""}`} aria-pressed={includeSpin} onClick={() => { setIncludeSpin((v) => !v); setClickedProp(null); }}>
                  {includeSpin ? "🌀 Spin: on" : "Spin: off"}
                </button>
                <button type="button" className={`sketch-chip ${includeAirDrag ? "selected" : ""}`} aria-pressed={includeAirDrag} onClick={() => { setIncludeAirDrag((v) => !v); setClickedProp(null); }}>
                  {includeAirDrag ? "💨 Air drag: on" : "Air drag: off"}
                </button>
              </div>
               <div className={`sketch-note ${clearsBoundary ? "success" : "fail"}`} aria-live="polite">
                {clearsBoundary ? <strong>🏏 Six! The ball clears the boundary.</strong> : <strong>The ball drops short. Try a different hit speed, angle, or air setting.</strong>}
              </div>
              <div className="sketch-note" aria-live="polite">
                <p><strong>Air resistance {includeAirDrag ? "on" : "off"}:</strong> {includeAirDrag ? "Air pushes backward, so the ball travels a shorter distance. Blue arrows show the push." : "With air resistance off, the model lets the ball travel farther."}</p>
                <p><strong>Spin {includeSpin ? "on" : "off"}:</strong> {includeSpin ? "The seam turns. This simulation adds spin as an extra exploration; the textbook model treats seam stitching as a small effect that can be ignored. This is qualitative, not a measured prediction." : "The seam stays still; the model removes the spin effect."}</p>
                <p><strong>What matters?</strong> Hit speed, direction, and mass change the flight in this model. Bat brand, ball colour, and grass before landing do not.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 4: Bicycle From School to Home */}
      {activeStage === 4 && (
        <div className="sketch-board">
          <div className="sketch-grid-2">
            <div className="sketch-panel">
             <svg viewBox="0 0 340 230" width="100%" role="img" aria-label="A student cycles along a winding road from school to home; a dashed straight line shows the displacement">
  <defs>
    <linearGradient id="rideSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfe9fb"/><stop offset="1" stopColor="#f4fbff"/></linearGradient>
    <linearGradient id="rideGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd1a5"/><stop offset="1" stopColor="#6fb07f"/></linearGradient>
    <marker id="displacementArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="#0b4f49"/></marker>
  </defs>
  <rect width="340" height="230" rx="12" fill="url(#rideSky)" />
  <circle cx="308" cy="34" r="13" fill="#ffd166" />
  <path d="M0 128 Q60 104 125 124 T250 116 T340 124 V160 H0Z" fill="#b7dcc0" />
  <path d="M0 150 H340 V218 Q340 230 328 230 H12 Q0 230 0 218Z" fill="url(#rideGrass)" />
  <text x="16" y="22" fontSize="11" fontWeight="700" fill="#334e68">SCHOOL → HOME</text>

  {/* School */}
  <rect x="12" y="92" width="80" height="60" fill="#e9d3b0" stroke="#5a4636" strokeWidth="1.5" />
  <path d="M8 94 L52 64 L96 94Z" fill="#a8523c" stroke="#5a4636" strokeWidth="1.5" />
  <path d="M52 64 V46 M52 47 L64 51 L52 55" fill="#d64545" stroke="#5a4636" strokeWidth="1.2" />
  <circle cx="52" cy="82" r="6" fill="#fff" stroke="#5a4636" /><path d="M52 78 V82 L55 83" stroke="#5a4636" fill="none" />
  <rect x="26" y="96" width="52" height="9" rx="2" fill="#fff7df" stroke="#a8844f" /><text x="52" y="103" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#5a4636">SCHOOL</text>
  {[18, 34, 62, 78].map((x) => <g key={x}><rect x={x} y="110" width="12" height="14" fill="#cfe8f3" stroke="#5a4636" /><path d={`M${x + 6} 110 V124 M${x} 117 H${x + 12}`} stroke="#5a4636" strokeWidth=".8" /></g>)}
  <rect x="45" y="128" width="14" height="24" rx="2" fill="#7a4b32" stroke="#4d2f1f" /><circle cx="56" cy="141" r="1" fill="#f1d58a" />
  <rect x="41" y="150" width="22" height="3" fill="#b9b2a5" />

  {/* Home */}
  <rect x="312" y="76" width="9" height="18" fill="#a8523c" stroke="#5a4636" />
  <rect x="256" y="100" width="72" height="52" fill="#f1e2cc" stroke="#5a4636" strokeWidth="1.5" />
  <path d="M250 102 L292 72 L334 102Z" fill="#5f7ea0" stroke="#4a3d33" strokeWidth="1.5" />
  {[264, 306].map((x) => <g key={x}><rect x={x - 3} y="109" width="3" height="16" fill="#3f7a6c" /><rect x={x + 14} y="109" width="3" height="16" fill="#3f7a6c" /><rect x={x} y="109" width="14" height="16" fill="#cfe8f3" stroke="#5a4636" /><path d={`M${x + 7} 109 V125`} stroke="#5a4636" strokeWidth=".8" /></g>)}
  <rect x="285" y="126" width="14" height="26" rx="2" fill="#7a4b32" stroke="#4d2f1f" /><circle cx="296" cy="140" r="1" fill="#f1d58a" />
  <ellipse cx="102" cy="150" rx="9" ry="6" fill="#4f9a62" /><ellipse cx="246" cy="150" rx="9" ry="6" fill="#4f9a62" />

  {/* Road (actual distance) */}
  <path d="M52 152 C58 198 112 206 140 178 C168 150 198 146 222 176 C240 198 280 198 292 152" fill="none" stroke="#3f4b53" strokeWidth="17" strokeLinecap="round" />
  <path ref={roadRef} d="M52 152 C58 198 112 206 140 178 C168 150 198 146 222 176 C240 198 280 198 292 152" fill="none" stroke="#5d6b75" strokeWidth="14" strokeLinecap="round" />
  <path d="M52 152 C58 198 112 206 140 178 C168 150 198 146 222 176 C240 198 280 198 292 152" fill="none" stroke="#f4efd2" strokeWidth="1.6" strokeDasharray="7 6" />

  {/* Straight-line displacement */}
  <line x1="52" y1="152" x2="292" y2="152" stroke="#fff" strokeWidth="5" opacity=".7" />
  <line x1="52" y1="152" x2="292" y2="152" stroke="#0b4f49" strokeWidth="2.5" strokeDasharray="7 5" markerEnd="url(#displacementArrow)" />
  <circle cx="52" cy="152" r="3.5" fill="#0b4f49" stroke="#fff" strokeWidth="1.2" /><circle cx="292" cy="152" r="3.5" fill="#0b4f49" stroke="#fff" strokeWidth="1.2" />
  <rect x="118" y="132" width="114" height="14" rx="7" fill="#f1fbf9" stroke="#b8dcd5" />
  <text x="175" y="142" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#126a61">STRAIGHT-LINE DISPLACEMENT</text>
  <text x="170" y="222" textAnchor="middle" fontSize="9" fill="#2f4a3a">Road distance follows every bend · displacement is the straight start-to-home line</text>

  {/* Rider */}
<g transform={`translate(${riderPos.x} ${riderPos.y}) scale(.62) translate(0 -18)`}>
  <g transform={`translate(-20, 0) rotate(${wheelSpinDeg})`}><circle r="18" fill="#f7fafb" stroke="#263b49" strokeWidth="3"/><circle r="3.5" fill="#e76f51"/><path d="M-16 0 H16 M0 -16 V16 M-11 -11 L11 11 M11 -11 L-11 11" stroke="#168f83" strokeWidth="1.5"/></g>
  <g transform={`translate(20, 0) rotate(${wheelSpinDeg})`}><circle r="18" fill="#f7fafb" stroke="#263b49" strokeWidth="3"/><circle r="3.5" fill="#e76f51"/><path d="M-16 0 H16 M0 -16 V16 M-11 -11 L11 11 M11 -11 L-11 11" stroke="#168f83" strokeWidth="1.5"/></g>
  <path d="M-20 0 L-5 -23 L20 0 L-20 0 M-5 -23 L9 -29 M20 0 L27 -7" fill="none" stroke="#e76f51" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>
  <path d="M-5 -23 L-11 -43" stroke="#16796f" strokeWidth="7" strokeLinecap="round"/>
  <path d="M-11 -41 L10 -35 L20 -26" fill="none" stroke="#b96f48" strokeWidth="4.5" strokeLinecap="round"/>
  <path d="M-11 -41 L-23 -29" fill="none" stroke="#b96f48" strokeWidth="4" strokeLinecap="round"/>
  <circle cx="-14" cy="-56" r="10" fill="#b96f48" stroke="#8e4c35" strokeWidth="1"/>
  <path d="M-24 -56 Q-22 -68 -11 -66 L-4 -59 L-14 -61 L-23 -53Z" fill="#283747"/>
  <circle cx="-9" cy="-57" r="1.4" fill="#202b35"/><path d="M-8 -52 Q-5 -51 -3 -53" fill="none" stroke="#713d32" strokeWidth="1"/>
  <path d="M-11 -8 L-20 0 M-11 -8 L2 0 M15 -20 L20 0" stroke="#334e68" strokeWidth="3" strokeLinecap="round"/>
  <path d="M-24 1 H-15 M-3 1 H6 M16 1 H26" stroke="#f7fafc" strokeWidth="4" strokeLinecap="round"/>
</g>
</svg>
            </div>

            <div className="sketch-controls">
              <div className="chip-group">
                <button
                  type="button"
                  className={`sketch-chip ${routeMode === "curved" ? "selected" : ""}`}
                  aria-pressed={routeMode === "curved"}
                  onClick={() => setRouteMode("curved")}
                >
                  Follow the actual road
                </button>
                <button
                  type="button"
                  className={`sketch-chip ${routeMode === "direct" ? "selected" : ""}`}
                  aria-pressed={routeMode === "direct"}
                  onClick={() => setRouteMode("direct")}
                >
                  Show straight-line displacement
                </button>
              </div>

              <div className="control-row">
                <div className="control-label">
                  <span>Ride From School to Home</span>
                  <span className="control-value">{riderProgress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={riderProgress}
                  onChange={(e) => setRiderProgress(Number(e.target.value))}
                  className="sketch-slider"
                />
              </div>

              <div className="sketch-note">
                {routeMode === "curved" ? <><strong>Road distance:</strong> the longer, winding path. <strong>Displacement:</strong> the straight line from school to home.</> : <><strong>Displacement:</strong> the shortest straight start-to-home change. The road distance still follows the bends.</>} Trip time depends on the route and cycling speed.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 5: Standard SI Units */}
      {activeStage === 5 && (
        <div className="sketch-board">
          <div className="sketch-grid-2">
            <div className="sketch-panel">
              {unitScenario === "vendor" ? (
                <svg viewBox="0 0 340 220" width="100%" role="img" aria-label={vendorUnit === "kg" ? "A market balance using standard kilogram weights" : "A market balance with mismatched local weights"}>
                  <rect width="340" height="220" rx="12" fill="#f7fafb" />
                  <path d="M14 61 L27 26 H313 L326 61Z" fill="#f4d27f" stroke="#40596a" strokeWidth="2" />
                  <path d="M27 27 H313" stroke="#d96e53" strokeWidth="13" strokeDasharray="28 8" />
                  <line x1="32" y1="61" x2="32" y2="160" stroke="#886f53" strokeWidth="4"/><line x1="308" y1="61" x2="308" y2="160" stroke="#886f53" strokeWidth="4"/>
                  <rect x="20" y="151" width="300" height="26" rx="5" fill="#d9ae6b" stroke="#886f53" strokeWidth="2" />
                  <path d="M27 151 Q43 134 59 151Z" fill="#e76f51"/><path d="M52 151 Q68 134 84 151Z" fill="#6cad67"/><circle cx="37" cy="146" r="5" fill="#f4bf43"/><circle cx="75" cy="145" r="5" fill="#d84343"/>
                  <path d="M257 151 Q273 134 289 151Z" fill="#9abd55"/><circle cx="266" cy="146" r="5" fill="#f4bf43"/><circle cx="283" cy="145" r="5" fill="#e76f51"/>
                  <text x="170" y="20" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334e68">A MARKET SELLER WEIGHS PRODUCE</text>
                  <line x1="170" y1="69" x2="170" y2="141" stroke="#334e68" strokeWidth="5"/><path d="M150 145 L190 145 L181 134 H159Z" fill="#334e68"/>
                  <g className="smooth-rotate" style={{ transform: `rotate(${vendorUnit === "kg" ? 0 : -10}deg)` }}>
                    <line x1="82" y1="82" x2="258" y2="82" stroke="#334e68" strokeWidth="4" strokeLinecap="round"/><circle cx="170" cy="82" r="7" fill="#e09f3e" stroke="#334e68" strokeWidth="1.5"/>
                    <line x1="96" y1="83" x2="83" y2="124" stroke="#718797" strokeWidth="2"/><line x1="96" y1="83" x2="112" y2="124" stroke="#718797" strokeWidth="2"/><path d="M78 124 Q97 139 117 124Z" fill="#edf5f7" stroke="#334e68" strokeWidth="2"/>
                    {/* Fruit being weighed on the left pan; standard kg weights on the right */}
                    <circle cx="91" cy="119" r="6" fill="#e76f51"/><circle cx="103" cy="119" r="6" fill="#78a85a"/><path d="M91 112 l2 -3 M103 112 l2 -3" stroke="#527b43" strokeWidth="1.5"/>
                    <rect x="236" y="111" width="15" height="12" rx="2" fill="#4c7083"/><path d="M240 111 v-4 h7 v4" fill="none" stroke="#4c7083" strokeWidth="2"/><text x="243.5" y="120" textAnchor="middle" fontSize="5.5" fontWeight="700" fill="#fff">1 kg</text>
                    <line x1="244" y1="83" x2="228" y2="124" stroke="#718797" strokeWidth="2"/><line x1="244" y1="83" x2="261" y2="124" stroke="#718797" strokeWidth="2"/><path d="M223 124 Q244 139 266 124Z" fill="#fff3d2" stroke="#334e68" strokeWidth="2"/>
                  </g>
                  <text x="170" y="198" textAnchor="middle" fontSize="11" fontWeight="700" fill={vendorUnit === "kg" ? "#16796f" : "#b9472e"}>{vendorUnit === "kg" ? "Standard kg means the same amount everywhere" : "Different local weights can give unfair measures"}</text>
                </svg>
              ) : (
                <svg viewBox="0 0 340 220" width="100%" role="img" aria-label={flightUnit === "kg/L" ? "Airplane with correctly matched fuel density units" : "Airplane fuel example with a kilogram and pound unit mix-up"}>
                  <defs><linearGradient id="flightSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3f4ff"/><stop offset="1" stopColor="#fff"/></linearGradient></defs>
                  <rect width="340" height="220" rx="12" fill="url(#flightSky)" />
                  <path d="M16 59 Q24 48 34 58 Q44 47 54 59 M278 45 Q287 35 297 45 Q308 35 318 47" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round"/>
                  <text x="18" y="22" fontSize="12" fontWeight="700" fill="#334e68">FUEL UNITS MUST MATCH</text>
                  {/* side-view passenger aircraft with tail, wings, engines and windows */}
                  <path d="M37 104 Q53 94 78 96 L270 96 Q299 96 324 108 Q301 121 270 121 H78 Q53 123 37 112Z" fill={flightUnit === "kg/L" ? "#f8fbfd" : "#fff1ed"} stroke="#334e68" strokeWidth="2.2"/>
                  <path d="M75 98 L53 69 L82 72 L105 98Z" fill="#8eb1c4" stroke="#334e68" strokeWidth="1.8"/>
                  <path d="M100 119 L68 151 L113 142 L147 119Z" fill="#789bb0" stroke="#334e68" strokeWidth="1.8"/>
                  <path d="M163 98 L211 49 L235 50 L216 101Z" fill="#7fa9be" stroke="#334e68" strokeWidth="1.8"/>
                  <path d="M164 119 L210 163 L234 163 L216 117Z" fill="#7fa9be" stroke="#334e68" strokeWidth="1.8"/>
                  <path d="M183 96 Q200 80 215 96 Q201 102 184 102Z" fill="#d6e7ee" stroke="#547488" strokeWidth="1.5"/><path d="M183 119 Q200 136 215 119 Q201 114 184 114Z" fill="#d6e7ee" stroke="#547488" strokeWidth="1.5"/>
                  <path d="M91 103 H282" stroke="#16796f" strokeWidth="3"/><path d="M280 103 H298" stroke="#e76f51" strokeWidth="3"/>
                  {[112,128,144,160,176,192,208,224,240,256,272].map((x) => <circle key={x} cx={x} cy="101" r="2.2" fill="#547488"/>)}
                  <text x="91" y="116" fontSize="7" fontWeight="800" fill="#334e68">SCHOOL FLIGHT</text>
                  <text x="19" y="183" fontSize="10" fontWeight="700" fill={flightUnit === "kg/L" ? "#16796f" : "#b9472e"}>{flightUnit === "kg/L" ? "22,300 kg fuel · units match" : "Unit mix-up · about 15,000 L short"}</text>
                  <rect x="18" y="190" width="304" height="13" rx="6" fill="#e1eaf0"/><rect x="18" y="190" width={flightUnit === "kg/L" ? "304" : "185"} height="13" rx="6" fill={flightUnit === "kg/L" ? "#2a9d8f" : "#e76f51"}/>
                </svg>
              )}
            </div>

            <div className="sketch-controls">
              <div className="scenario-prompt">Choose an example. Its matching unit choices appear below.</div>
              <div className="chip-group" role="group" aria-label="Choose a measurement example">
                <button
                  type="button"
                  className={`sketch-chip ${unitScenario === "vendor" ? "selected" : ""}`}
                  aria-pressed={unitScenario === "vendor"}
                  onClick={() => setUnitScenario("vendor")}
                >
                  Market Pan Balance
                </button>
                <button
                  type="button"
                  className={`sketch-chip ${unitScenario === "flight" ? "selected" : ""}`}
                  aria-pressed={unitScenario === "flight"}
                  onClick={() => setUnitScenario("flight")}
                >
                  Airplane Fuel Case
                </button>
              </div>

              {unitScenario === "vendor" ? (
                <div className="chip-group unit-choices" role="group" aria-label="Market mass units">
                  <button
                    type="button"
                    className={`sketch-chip ${vendorUnit === "kg" ? "selected" : ""}`}
                    aria-pressed={vendorUnit === "kg"}
                    onClick={() => setVendorUnit("kg")}
                  >
                    SI mass: kilogram (kg)
                  </button>
                  <button
                    type="button"
                    className={`sketch-chip ${vendorUnit === "local" ? "warn" : ""}`}
                    aria-pressed={vendorUnit === "local"}
                    onClick={() => setVendorUnit("local")}
                  >
                    Local weight units
                  </button>
                </div>
              ) : (
                <div className="chip-group unit-choices" role="group" aria-label="Airplane fuel density units">
                  <button
                    type="button"
                    className={`sketch-chip ${flightUnit === "kg/L" ? "selected" : ""}`}
                    aria-pressed={flightUnit === "kg/L"}
                    onClick={() => setFlightUnit("kg/L")}
                  >
                    Density in kg/L
                  </button>
                  <button
                    type="button"
                    className={`sketch-chip ${flightUnit === "lb/L" ? "warn" : ""}`}
                    aria-pressed={flightUnit === "lb/L"}
                    onClick={() => setFlightUnit("lb/L")}
                  >
                    Mix-up: lb/L vs kg
                  </button>
                </div>
              )}

              <div
                className={`sketch-note ${
                  (unitScenario === "vendor" && vendorUnit === "local") ||
                  (unitScenario === "flight" && flightUnit === "lb/L")
                    ? "alert"
                    : ""
                }`}
              >
                Shared SI units prevent conversion errors across science, markets, and aviation.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 6: Laws, Theories & Principles (Dedicated Stage) */}
      {activeStage === 6 && (
        <div className="sketch-board">
          <div className="sketch-grid-2">
            <div className="sketch-panel">
              {conceptTab === "law" && (
                <svg viewBox="0 0 340 210" width="100%" role="img" aria-label={busStopped ? "A school bus brakes and a passenger lurches forward because of inertia" : "A school bus moving steadily with a seated passenger"}>
                  <defs><marker id="lawArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="#d95143"/></marker><linearGradient id="busPaint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe27a"/><stop offset="1" stopColor="#f5b942"/></linearGradient><clipPath id="passengerWindowClip"><rect x="170" y="80" width="48" height="39" rx="5"/></clipPath></defs>
                  <rect width="340" height="210" rx="12" fill="#f4f9fc" />
                  <path d="M0 165 H340" stroke="#7fa38c" strokeWidth="2"/><path d="M0 169 H340 V210 H0Z" fill="#e4f2e7"/>
                  <text x="18" y="25" fontSize="13" fontWeight="700" fill="#263b49">NEWTON'S FIRST LAW · INERTIA</text>
                  {busStopped ? <g stroke="#d95143" strokeWidth="2.5" strokeLinecap="round"><path d="M29 73 L19 68 M29 91 L15 91 M29 109 L19 115"/><path d="M273 77 L283 72 M275 96 L290 96"/></g> : <g stroke="#4d91a3" strokeWidth="2" strokeLinecap="round"><path d="M25 77 H44 M19 91 H43 M25 105 H44"/></g>}
                  <g className={busStopped ? "school-bus braking" : "school-bus cruising"}>
                    <rect x="42" y="70" width="250" height="83" rx="16" fill="url(#busPaint)" stroke="#324b5c" strokeWidth="2.5"/>
                    <path d="M221 72 H268 Q286 74 291 96 V126 H221Z" fill="#e8f6fb" stroke="#324b5c" strokeWidth="2"/>
                    <rect x="58" y="81" width="48" height="34" rx="5" fill="#dff3fa" stroke="#547488"/><rect x="114" y="81" width="48" height="34" rx="5" fill="#dff3fa" stroke="#547488"/><rect x="170" y="81" width="48" height="34" rx="5" fill="#b8d9e6" stroke="#547488" strokeWidth="1.5"/>
                    <path d="M48 119 H286" stroke="#324b5c" strokeWidth="2"/><rect x="52" y="122" width="28" height="10" rx="3" fill="#e76f51"/><rect x="263" y="122" width="22" height="10" rx="3" fill="#fff4c2"/>
                    <text x="70" y="147" fontSize="8" fontWeight="700" fill="#324b5c">SCHOOL BUS</text>
                    <circle cx="98" cy="155" r="15" fill="#253846"/><circle cx="98" cy="155" r="6" fill="#dce5eb"/><circle cx="247" cy="155" r="15" fill="#253846"/><circle cx="247" cy="155" r="6" fill="#dce5eb"/>
                    <g clipPath="url(#passengerWindowClip)">
                    <g className="bus-passenger" transform={busStopped ? "translate(5 0) rotate(5 194 117)" : undefined}>
                      <circle cx="194" cy="92" r="8.5" fill="#b96f48" stroke="#8e4c35" strokeWidth=".8"/>
                      <path d="M185.5 92 Q187 82 195 83 Q202 85 203 91 L199 90 Q193 87 187 94Z" fill="#283747"/>
                      <circle cx="197" cy="92" r="1.2" fill="#202b35"/><path d="M197 97 Q200 98 202 96" fill="none" stroke="#713d32" strokeWidth="1"/>
                      <path d="M183 116 Q184 102 194 101 Q204 102 205 116Z" fill="#16796f" stroke="#105e57" strokeWidth="1.2"/>
                      <path d="M185 106 L178 114 M202 106 L210 113" stroke="#b96f48" strokeWidth="3.2" strokeLinecap="round"/>
                    </g>
                    </g>
                  </g>
                  {busStopped && <path d="M160 58 H207" stroke="#d95143" strokeWidth="2.5" markerEnd="url(#lawArrow)"/>}
                  <text x="170" y="190" textAnchor="middle" fontSize="11" fontWeight="700" fill={busStopped ? "#b9472e" : "#16796f"}>{busStopped ? "Bus brakes · passenger moves forward" : "Bus moves · passenger moves with it"}</text>
                </svg>
              )}

              {conceptTab === "theory" && (
                <svg viewBox="0 0 340 210" width="100%" role="img" aria-label="An early simple atom model compared with a more detailed model showing a nucleus and electrons">
                  <defs><marker id="modelArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="#718797"/></marker></defs>
                  <rect width="340" height="210" rx="12" fill="#f8fbfd" />
                  <text x="18" y="24" fontSize="13" fontWeight="700" fill="#263b49">MODELS CHANGE AS EVIDENCE GROWS</text>
                  <g opacity={theoryRevised ? ".55" : "1"}><circle cx="88" cy="99" r="39" fill="#b7e1d9" stroke="#16796f" strokeWidth="2.5"/><text x="88" y="105" textAnchor="middle" fontSize="12" fontWeight="700" fill="#174e49">atom</text><text x="88" y="157" textAnchor="middle" fontSize="10" fill="#425767">Early: one tiny sphere</text></g>
                  <path d="M142 98 H187" stroke="#718797" strokeWidth="2.5" markerEnd="url(#modelArrow)" />
                  <g opacity={theoryRevised ? "1" : ".55"}><ellipse cx="253" cy="99" rx="53" ry="30" fill="none" stroke="#5594bd" strokeWidth="2" transform="rotate(-28 253 99)"/><ellipse cx="253" cy="99" rx="53" ry="30" fill="none" stroke="#8b72bd" strokeWidth="2" transform="rotate(28 253 99)"/><circle cx="253" cy="99" r="14" fill="#f5b2a3" stroke="#c65549" strokeWidth="1.5"/><circle cx="250" cy="96" r="4" fill="#d64545"/><circle cx="257" cy="102" r="4" fill="#427ba4"/><circle cx="205" cy="71" r="4.5" fill="#16796f"/><circle cx="299" cy="127" r="4.5" fill="#16796f"/><text x="253" y="157" textAnchor="middle" fontSize="10" fill="#425767">More detail: nucleus + electrons</text></g>
                  <text x="170" y="188" textAnchor="middle" fontSize="9" fill="#667987">Every drawing is still a simplified model.</text>
                </svg>
              )}

              {conceptTab === "principle" && (
                <svg viewBox="0 0 340 210" width="100%" role="img" aria-label={`A student climbing step ${stairStep + 1} of four; chemical energy is transferred to gravitational potential energy`}>
                  <defs><linearGradient id="stepWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f8fa"/><stop offset="1" stopColor="#e9f1f4"/></linearGradient></defs>
                  <rect width="340" height="210" rx="12" fill="url(#stepWall)" />
                  <text x="18" y="24" fontSize="13" fontWeight="700" fill="#263b49">CLIMB THE STAIRS · ENERGY CHANGES</text>
                  <path d="M25 180 H90 V153 H148 V126 H206 V99 H278 V185 H25Z" fill="#cfdae1" stroke="#526875" strokeWidth="2.2" strokeLinejoin="round" />
                  <path d="M25 180 H90 M90 153 H148 M148 126 H206 M206 99 H278" stroke="#fff" strokeWidth="4" />
                  <path d="M38 192 H300" stroke="#7f98a6" strokeWidth="2" />
                  <g transform={`translate(${57 + stairStep * 58}, ${178 - stairStep * 27})`}>
                    {/* head, hair, face */}
                    <circle cx="0" cy="-48" r="9" fill="#b96f48" stroke="#8e4c35" strokeWidth=".8"/><path d="M-9 -49 Q-7 -60 2 -58 Q9 -56 10 -49 L5 -51 L-4 -52Z" fill="#283747"/><circle cx="4" cy="-48" r="1.2" fill="#202b35"/><path d="M4 -44 Q7 -43 8 -45" fill="none" stroke="#713d32" strokeWidth="1"/>
                    {/* shirt, arms and shorts */}
                    <path d="M-6 -37 Q0 -41 7 -36 L12 -18 L-10 -18Z" fill="#248f83" stroke="#14665f" strokeWidth="1.2"/>
                    <path d="M-5 -34 L-14 -24 M7 -33 L15 -29" stroke="#b96f48" strokeWidth="3.5" strokeLinecap="round"/>
                    <path d="M-10 -19 L12 -19 L9 -8 L-1 -7 L-9 -10Z" fill="#334e68"/>
                    {/* Clearly bent legs: one shoe planted, the other stepping up */}
                    <path d="M-6 -9 L-12 -2 L-17 0 M7 -9 L13 -15 L21 -20" fill="none" stroke="#263b49" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M-19 0 Q-17 -4 -13 -3 L-8 -1 Q-7 1 -11 2 L-20 2Z M19 -20 Q21 -24 24 -22 L29 -20 Q30 -18 26 -17 L19 -17Z" fill="#f7fafc" stroke="#334e68" strokeWidth="1.2"/>
                    <path d="M-17 0 H-10 M21 -20 H27" stroke="#e76f51" strokeWidth="1.1" strokeLinecap="round"/>
                  </g>
                  <text x="298" y="49" textAnchor="end" fontSize="10" fontWeight="700" fill="#16796f">STEP {stairStep + 1} / 4</text>
                  <text x="170" y="202" textAnchor="middle" fontSize="10" fill="#526875">Chemical energy → gravitational potential energy</text>
                </svg>
              )}
            </div>

            <div className="sketch-controls">
              <div className="chip-group">
                <button
                  type="button"
                  className={`sketch-chip ${conceptTab === "law" ? "selected" : ""}`}
                  aria-pressed={conceptTab === "law"}
                  onClick={() => setConceptTab("law")}
                >
                  Law
                </button>
                <button
                  type="button"
                  className={`sketch-chip ${conceptTab === "theory" ? "selected" : ""}`}
                  aria-pressed={conceptTab === "theory"}
                  onClick={() => setConceptTab("theory")}
                >
                  Theory
                </button>
                <button
                  type="button"
                  className={`sketch-chip ${conceptTab === "principle" ? "selected" : ""}`}
                  aria-pressed={conceptTab === "principle"}
                  onClick={() => setConceptTab("principle")}
                >
                  Principle
                </button>
              </div>

              {conceptTab === "law" && (
                <>
                  <button
                    type="button"
                    className={`sketch-chip ${busStopped ? "warn" : "selected"}`}
                    aria-pressed={busStopped}
                    onClick={() => setBusStopped((v) => !v)}
                  >
                    {busStopped ? "Bus Brake: Applied (Reset)" : "Bus Brake: Steady (Apply Brake)"}
                  </button>
                  <div className="sketch-note">
                    <strong>Law:</strong> A law describes a regular pattern in nature. When a bus brakes, your body tends to keep moving forward; Newton's first law describes this inertia.
                  </div>
                </>
              )}

              {conceptTab === "theory" && (
                <>
                  <button
                    type="button"
                    className={`sketch-chip ${theoryRevised ? "selected" : ""}`}
                    aria-pressed={theoryRevised}
                    onClick={() => setTheoryRevised((v) => !v)}
                  >
                    {theoryRevised ? "Model State: Revised" : "Model State: Early (Revise)"}
                  </button>
                  <div className="sketch-note">
                    <strong>Theory:</strong> A theory is an evidence-based explanation, not a guess. Atomic theory helps explain how atoms combine to form molecules; explanations can be refined when new evidence appears.
                  </div>
                  <div className="short-saha-card">
                    <svg viewBox="0 0 70 60" role="img" aria-label="A bright star"><circle cx="31" cy="28" r="20" fill="#ffe8a3"/><circle cx="31" cy="28" r="13" fill="#ffc857"/><path d="M31 3 V0 M31 56 V53 M6 28 H3 M59 28 H56 M13 10 L10 7 M52 49 L49 46 M49 10 L52 7 M10 49 L13 46" stroke="#e7a23d" strokeWidth="2" strokeLinecap="round"/></svg>
                    <p><strong>Meghnad Saha:</strong> He treated stars as hot gas and focused on temperature and pressure to explain their colours. A model leaves out details to focus on one question.</p>
                  </div>
                </>
              )}

              {conceptTab === "principle" && (
                <>
                  <div className="control-row">
                    <div className="control-label">
                      <span>Climb Stairs</span>
                      <span className="control-value">Step {stairStep + 1} / 4</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="3"
                      value={stairStep}
                      onChange={(e) => setStairStep(Number(e.target.value))}
                      className="sketch-slider"
                    />
                  </div>
                  <div className="sketch-note">
                    <strong>Principle of conservation of energy:</strong> Energy is not created or destroyed; it is transferred or transformed. As you climb, chemical energy in your body is transferred mainly into gravitational potential energy, with some becoming heat.
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 7: Test predictions, estimate, and connect science */}
      {activeStage === 7 && (
        <div className="sketch-board stage-seven">
          <div className="learning-grid">
            <section className="learning-card" aria-labelledby="prediction-heading">
              <div className="section-heading">
                <div><span className="section-kicker">EVIDENCE LAB</span><h3 id="prediction-heading">Can we test a prediction?</h3></div>
                <div className="evidence-meter" aria-label={`${evidenceCount} of 4 evidence clues selected`}>{evidenceCount}<small>/ 4 clues</small></div>
              </div>
              <div className="mode-switch" role="group" aria-label="Choose a prediction example">
                <button type="button" className={predictionMode === "rain" ? "selected" : ""} aria-pressed={predictionMode === "rain"} onClick={() => setPredictionMode("rain")}>Rain forecast</button>
                <button type="button" className={predictionMode === "eclipse" ? "selected" : ""} aria-pressed={predictionMode === "eclipse"} onClick={() => setPredictionMode("eclipse")}>Eclipse claim</button>
              </div>
              {predictionMode === "rain" ? (
                <>
                  <p className="learning-prompt">“It will rain because the clouds look dark.” Select other evidence a scientist would check:</p>
                  <div className="chip-group evidence-choices" role="group" aria-label="Weather evidence">
                    {[["clouds", "Dark clouds"], ["humidity", "Humidity > 80%"], ["wind", "Wind direction"], ["tempDrop", "Temperature drop"]].map(([key, label]) => (
                      <button key={key} type="button" className={`sketch-chip ${evidenceChecks[key] ? "selected" : ""}`} aria-pressed={evidenceChecks[key]} onClick={() => toggleEvidence(key)}>{label}</button>
                    ))}
                  </div>
                  <div className="evidence-progress" aria-label={`${evidenceCount} of 4 evidence clues selected`}><span style={{ width: `${evidenceCount * 25}%` }} /></div>
                  <div className="sketch-note" aria-live="polite"><strong>{evidenceCount === 0 ? "Start with observations." : `${evidenceCount} of 4 clues selected.`}</strong> {evidenceCount < 4 ? "Compare these with measurements from earlier rainy days; selecting clues does not prove rain." : "You have several clues to compare with past rainy days. A forecast is still not certain."}</div>
                  <p className="fine-print">Real forecasts use many measurements and models; this activity does not calculate a rain probability.</p>
                </>
              ) : (
                <>
                  <p className="learning-prompt">A viral claim says food becomes harmful during an eclipse. What evidence would help check it?</p>
                  <div className="eclipse-scene" role="img" aria-label="The Moon passes between the Sun and Earth, making a shadow">
                    <span className="eclipse-sun">Sun</span><span className="eclipse-ray" /><span className="eclipse-moon">Moon</span><span className="eclipse-earth">Earth</span>
                  </div>
                  <button type="button" className={`sketch-chip ${showClaimCheck ? "selected" : ""}`} aria-pressed={showClaimCheck} onClick={() => setShowClaimCheck((v) => !v)}>{showClaimCheck ? "Hide the evidence check" : "Reveal the evidence check"}</button>
                  {showClaimCheck && <div className="sketch-note"><strong>Conclusion:</strong> An eclipse is a shadow and does not itself make food harmful. The textbook notes no physical, chemical, or biological mechanism by which an eclipse would spoil food. A claim needs evidence for a real mechanism.</div>}
                  <p className="fine-print">Good questions compare observations; they don’t rely on a scary-sounding claim.</p>
                </>
              )}
            </section>

            <section className="learning-card" aria-labelledby="estimate-heading">
              <div className="section-heading"><div><span className="section-kicker">ESTIMATION STUDIO</span><h3 id="estimate-heading">Is the answer reasonable?</h3></div></div>
              <div className="mode-switch" role="group" aria-label="Choose an estimate">
                <button type="button" className={estimateMode === "breathing" ? "selected" : ""} aria-pressed={estimateMode === "breathing"} onClick={() => setEstimateMode("breathing")}>Daily breathing</button>
                <button type="button" className={estimateMode === "rice" ? "selected" : ""} aria-pressed={estimateMode === "rice"} onClick={() => setEstimateMode("rice")}>Rice for a family</button>
              </div>
              {estimateMode === "breathing" ? (
                <div className="estimate-content">
                  <div className="control-row"><div className="control-label"><label htmlFor="breaths-per-minute">Breaths each minute (at rest)</label><span className="control-value">{breathsPerMin}</span></div><input id="breaths-per-minute" type="range" min="8" max="24" value={breathsPerMin} onChange={(e) => setBreathsPerMin(Number(e.target.value))} className="sketch-slider" /></div>
                  <div className="control-row"><div className="control-label"><label htmlFor="litres-per-breath">Air in each breath</label><span className="control-value">{litersPerBreath.toFixed(1)} L</span></div><input id="litres-per-breath" type="range" min="0.2" max="1.2" step="0.1" value={litersPerBreath} onChange={(e) => setLitersPerBreath(Number(e.target.value))} className="sketch-slider" /></div>
                  <div className="estimate-result"><span>Estimated air in one day</span><strong>≈ {estimatedDailyLiters.toLocaleString()} L</strong><small>{breathsPerMin} breaths/min × 1,440 min/day × {litersPerBreath.toFixed(1)} L/breath</small></div>
                  <p className="fine-print">A rough estimate is enough to check whether the answer is near 10,000 L/day; a person’s breathing varies. Use exact measurements when a small error would matter.</p>
                </div>
              ) : (
                <div className="estimate-content">
                  <div className="assumption-banner">Try the textbook’s simplifying assumption: all 4 family members get their energy from rice for 30 days.</div>
                  <div className="control-row"><div className="control-label"><label htmlFor="daily-energy">Energy per person each day</label><span className="control-value">{dailyEnergyKcal} kcal</span></div><input id="daily-energy" type="range" min="1600" max="2800" step="100" value={dailyEnergyKcal} onChange={(e) => setDailyEnergyKcal(Number(e.target.value))} className="sketch-slider" /></div>
                  <div className="control-row"><div className="control-label"><label htmlFor="rice-energy">Energy in 100 g uncooked rice</label><span className="control-value">{riceKcalPer100g} kcal</span></div><input id="rice-energy" type="range" min="320" max="400" step="5" value={riceKcalPer100g} onChange={(e) => setRiceKcalPer100g(Number(e.target.value))} className="sketch-slider" /></div>
                  <div className="estimate-result"><span>Rice for four people · one month</span><strong>≈ {estimatedRiceKg.toFixed(1)} kg</strong><small>4 people × 30 days × daily energy ÷ energy per 100 g</small></div>
                  <p className="fine-print">This is deliberately approximate. Real meals include many foods, and needs differ by person.</p>
                </div>
              )}
            </section>
          </div>

          <section className="science-practice-card" aria-labelledby="science-practice-heading">
            <div><span className="section-kicker">SCIENCE CONNECTS</span><h3 id="science-practice-heading">Real questions use more than one subject</h3><p>Science grows through curiosity, creative collaboration, careful questions, experiments, shared results, and correcting ideas when evidence disagrees. It connects with mathematics, technology, arts, and social sciences to explore climate, medicines, and sustainable solutions.</p></div>
            <div className="mask-example"><strong>Example: How does a mask filter air?</strong><span>Physics: particle motion · Chemistry: polymer fibres · Biology: viruses · Maths: airflow and filtering</span></div>
          </section>
        </div>
      )}

      <div className="stage-takeaway" aria-live="polite" aria-atomic="true">
        <strong>What this stage shows</strong><p>{STAGE_GUIDANCE[activeStage].takeaway}</p>
      </div>
      <div className="lab-nav">
  <button
    type="button"
    className="lab-btn lab-btn-ghost"
    disabled={activeStage === 1}
    onClick={() => setActiveStage((s) => Math.max(1, s - 1))}
  >
    Back
  </button>
  <button
    type="button"
    className="lab-btn"
    disabled={activeStage === STAGES.length}
    onClick={() => setActiveStage((s) => Math.min(STAGES.length, s + 1))}
  >
    Next
  </button>
</div>
    </section>
  );
}
