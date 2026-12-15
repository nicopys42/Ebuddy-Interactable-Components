import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles, Search, HelpCircle, Lightbulb, FlaskConical, CheckCircle2 } from 'lucide-react';

// Section 1.1: Everyday Science Mysteries (Scientific Method Scenarios)
const MYSTERY_CASES = [
  {
    id: 'pen_ink',
    title: 'Mystery 1: Why Did My Pen Stop Writing?',
    observation: 'You press your ballpoint pen on paper during class, and no ink comes out.',
    question: 'Why has the pen stopped writing?',
    hypothesis: 'Hypothesis A: The ink refill is empty. (Alternative: The ink tip is dried/clogged.)',
    testAction: 'Open the pen barrel to inspect the refill level and scribble on rough paper.',
    conclusion: 'Refill is completely empty! Replacing the refill solves the problem—scientific thinking in everyday life!',
  },
  {
    id: 'milk_boil',
    title: 'Mystery 2: Why Does Boiling Milk Overflow?',
    observation: 'Water boils calmly in a pan, whereas milk rises rapidly and spills over the rim when heated.',
    question: 'What makes boiling milk overflow while boiling water does not?',
    hypothesis: 'A thin layer of cream (fats & proteins) forms on top of heated milk and traps rising steam bubbles underneath.',
    testAction: 'Heat milk gently and watch steam bubbles push against the top cream layer (or place a wooden spoon across the rim).',
    conclusion: 'Trapped steam pushes the cream layer upward until it overflows—observing and testing explains kitchen science!',
  },
  {
    id: 'dal_cook',
    title: 'Mystery 3: Why Does Soaked Dal Cook Faster?',
    observation: 'Whole moong or chana soaked in water overnight cooks much faster than dry dal.',
    question: 'How does soaking affect cooking time?',
    hypothesis: 'Dry seeds absorb water during soaking, softening their tough seed coat and inner starch.',
    testAction: 'Compare boiling time of 1 cup soaked chana vs. 1 cup unsoaked dry chana in equal water.',
    conclusion: 'Soaked dal absorbs water and softens beforehand, cutting cooking time and saving fuel!',
  },
];

// Section 1.2: 5-Step Scientific Method Sequence
const METHOD_STEPS = [
  { step: 1, label: '1. Observe', detail: 'Notice something interesting or puzzling in the world around you using your senses.' },
  { step: 2, label: '2. Ask a Question', detail: 'Turn your curiosity into a clear "Why?" or "How?" question.' },
  { step: 3, label: '3. Guess (Hypothesis)', detail: 'Propose a logical possible answer that can be tested.' },
  { step: 4, label: '4. Test & Experiment', detail: 'Carry out a careful experiment or observation to check whether your guess works.' },
  { step: 5, label: '5. Analyse & Conclude', detail: 'Study the result—if it fails, form a new guess and test again!' },
];

export default function WonderOfScienceLab({
  initialSection = '1.1',
  activeSection,
  onSectionChange,
  caseId: externalCaseId,
  onCaseChange,
  methodStep: externalMethodStep,
  onMethodStepChange,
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

  const [internalCaseId, setInternalCaseId] = useState('pen_ink');
  const caseId = externalCaseId ?? internalCaseId;
  const setCaseId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(caseId) : valOrFn;
    setInternalCaseId(next);
    if (onCaseChange) onCaseChange(next);
  };
  const activeCase = MYSTERY_CASES.find((c) => c.id === caseId) || MYSTERY_CASES[0];

  const [internalMethodStep, setInternalMethodStep] = useState(1);
  const methodStep = externalMethodStep ?? internalMethodStep;
  const setMethodStep = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(methodStep) : valOrFn;
    setInternalMethodStep(next);
    if (onMethodStepChange) onMethodStepChange(next);
  };
  const currentStepObj = METHOD_STEPS[methodStep - 1] || METHOD_STEPS[0];

  const handleReset = () => {
    setCaseId('pen_ink');
    setMethodStep(1);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 1 (Complete)</span>
          <h3 style={styles.title}>The Wonderful World of Science — Scientific Detective Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} /> Reset Lab
        </button>
      </div>

      <div style={styles.tabs}>
        {[
          { id: '1.1', label: '1.1 Everyday Science Mysteries' },
          { id: '1.2', label: '1.2 How Science Works (5 Steps)' },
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

      {/* ==================== SECTION 1.1: EVERYDAY MYSTERIES ==================== */}
      {section === '1.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>
              <Search size={13} style={{ verticalAlign: 'middle' }} /> Pick an Everyday Puzzle to Solve Like a Scientist:
            </label>
            <div style={styles.btnGroup}>
              {MYSTERY_CASES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setCaseId(m.id);
                    setMethodStep(1);
                  }}
                  style={caseId === m.id ? styles.pillActive : styles.pill}
                >
                  {m.title}
                </button>
              ))}
            </div>
          </div>

          {/* Live Animated Visual Simulation for Selected Mystery */}
          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 135" style={styles.svg}>
              <rect x="0" y="0" width="520" height="135" fill="#f8fafc" rx="10" />

              {caseId === 'pen_ink' && (
                <>
                  {/* Notebook Sheet */}
                  <rect x="35" y="18" width="205" height="98" rx="6" fill="#ffffff" stroke="#cbd5e1" />
                  <line x1="50" y1="42" x2="220" y2="42" stroke="#e2e8f0" />
                  <line x1="50" y1="64" x2="220" y2="64" stroke="#e2e8f0" />
                  <line x1="50" y1="86" x2="220" y2="86" stroke="#e2e8f0" />

                  {/* Empty Pen Scribbling Left (No Ink) */}
                  {(() => {
                    const scribbleX = 85 + Math.sin(tick * 0.25) * 18;
                    return (
                      <g transform={`translate(${scribbleX}, 54)`}>
                        <rect x="-5" y="-34" width="10" height="26" rx="2" fill="#e2e8f0" stroke="#64748b" />
                        <polygon points="-5,-8 5,-8 0,4" fill="#94a3b8" />
                      </g>
                    );
                  })()}
                  <text x="135" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#dc2626">
                    Empty Refill → Blank Scratch!
                  </text>

                  {/* Refilled Pen Drawing Smooth Blue Line Right */}
                  <rect x="285" y="18" width="200" height="98" rx="6" fill="#ffffff" stroke="#10b981" />
                  {(() => {
                    const drawProgress = ((tick * 1.4) % 100) / 100;
                    const penX = 315 + drawProgress * 135;
                    return (
                      <>
                        <line x1="315" y1="68" x2={penX} y2="68" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
                        <g transform={`translate(${penX}, 64)`}>
                          <rect x="-5" y="-34" width="10" height="26" rx="2" fill="#93c5fd" stroke="#1d4ed8" />
                          <polygon points="-5,-8 5,-8 0,4" fill="#1e3a8a" />
                        </g>
                      </>
                    );
                  })()}
                  <text x="385" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669">
                    New Ink Refill → Writes Smoothly!
                  </text>
                </>
              )}

              {caseId === 'milk_boil' && (
                <>
                  {/* Left: Boiling Water (Steam Escapes Freely) */}
                  <rect x="75" y="42" width="115" height="68" rx="6" fill="#e0f2fe" stroke="#475569" strokeWidth="2" />
                  {[95, 120, 145, 168].map((bx, idx) => {
                    const phase = ((tick * 1.8 + idx * 24) % 100) / 100;
                    return <circle key={bx} cx={bx} cy={104 - phase * 68} r="3" fill="#38bdf8" />;
                  })}
                  <ellipse cx="132" cy="116" rx="26" ry="4" fill="#f97316" />
                  <text x="132" y="130" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369a1">
                    Water: Steam escapes calmly
                  </text>

                  {/* Right: Boiling Milk (Trapped Steam Pushes Cream Layer Up) */}
                  {(() => {
                    const rise = Math.abs(Math.sin(tick * 0.08)) * 22;
                    return (
                      <>
                        <rect x="315" y="42" width="115" height="68" rx="6" fill="#fefce8" stroke="#475569" strokeWidth="2" />
                        <rect x="317" y={54 - rise} width="111" height={54 + rise} rx="4" fill="#fef9c3" />
                        {/* Cream Skin Layer Being Pushed Upward */}
                        <rect x="316" y={51 - rise} width="113" height="5" rx="2" fill="#fde047" stroke="#ca8a04" />
                        {[338, 365, 392, 412].map((bx, idx) => {
                          const bY = 102 - ((tick * 1.4 + idx * 20) % (42 + rise));
                          return <circle key={bx} cx={bx} cy={bY} r="3.5" fill="#ffffff" stroke="#eab308" />;
                        })}
                        <ellipse cx="372" cy="116" rx="26" ry="4" fill="#f97316" />
                        <text x="372" y="130" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b45309">
                          Milk: Cream traps steam &amp; rises!
                        </text>
                      </>
                    );
                  })()}
                </>
              )}

              {caseId === 'dal_cook' && (
                <>
                  {/* Left: Dry Hard Chana */}
                  <rect x="75" y="34" width="125" height="76" rx="8" fill="#ffffff" stroke="#cbd5e1" />
                  {[105, 135, 165].map((cx, i) => (
                    <circle key={cx} cx={cx} cy={72 + (i % 2) * 8} r="7" fill="#b45309" />
                  ))}
                  <text x="137" y="124" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#78350f">
                    Dry Seeds: Hard &amp; slow to cook
                  </text>

                  {/* Right: Water-Soaked Swollen Soft Chana */}
                  <rect x="310" y="34" width="135" height="76" rx="8" fill="#e0f2fe" stroke="#0284c7" />
                  {[342, 378, 414].map((cx, i) => {
                    const pulse = Math.sin(tick * 0.15 + i) * 1.2;
                    return (
                      <circle
                        key={cx}
                        cx={cx}
                        cy={72 + (i % 2) * 8}
                        r={10.5 + pulse}
                        fill="#f59e0b"
                        stroke="#b45309"
                        strokeWidth="1.5"
                      />
                    );
                  })}
                  <text x="377" y="124" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065f46">
                    Soaked Seeds: Swollen, soft &amp; cooks fast!
                  </text>
                </>
              )}
            </svg>

            <div style={{ padding: '12px', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid #e2e8f0' }}>
              <div style={styles.stepRow}>
                <HelpCircle size={15} color="#0284c7" style={{ flexShrink: 0 }} />
                <span><strong>1. Observation &amp; Question:</strong> {activeCase.observation} — <em>{activeCase.question}</em></span>
              </div>
              <div style={styles.stepRow}>
                <Lightbulb size={15} color="#d97706" style={{ flexShrink: 0 }} />
                <span><strong>2. Possible Guess (Hypothesis):</strong> {activeCase.hypothesis}</span>
              </div>
              <div style={styles.stepRow}>
                <FlaskConical size={15} color="#7c3aed" style={{ flexShrink: 0 }} />
                <span><strong>3. Experiment / Check:</strong> {activeCase.testAction}</span>
              </div>
              <div style={{ ...styles.stepRow, background: '#ecfdf5', borderColor: '#a7f3d0' }}>
                <CheckCircle2 size={15} color="#059669" style={{ flexShrink: 0 }} />
                <span><strong>4. Conclusion:</strong> {activeCase.conclusion}</span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ==================== SECTION 1.2: 5-STEP SCIENTIFIC METHOD ==================== */}
      {section === '1.2' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Click Each Step of the Scientific Method to Trace How Discoveries Happen:</label>
            <div style={styles.btnGroup}>
              {METHOD_STEPS.map((st) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setMethodStep(st.step)}
                  style={methodStep === st.step ? styles.pillActive : styles.pill}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 140" style={styles.svg}>
              <rect x="0" y="0" width="520" height="140" fill="#f8fafc" rx="10" />
              <line
                x1="65"
                y1="62"
                x2="455"
                y2="62"
                stroke="#10b981"
                strokeWidth="3"
                strokeDasharray="6 4"
                strokeDashoffset={-tick * 1.2}
              />
              {METHOD_STEPS.map((st, idx) => {
                const cx = 65 + idx * 97.5;
                const active = methodStep === st.step;
                const pulseR = active ? 24 + Math.sin(tick * 0.25) * 2 : 19;
                return (
                  <g
                    key={st.step}
                    onClick={() => setMethodStep(st.step)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx={cx}
                      cy="62"
                      r={pulseR}
                      fill={active ? '#10b981' : '#ffffff'}
                      stroke={active ? '#065f46' : '#94a3b8'}
                      strokeWidth="2"
                    />
                    <text
                      x={cx}
                      y="66"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill={active ? '#ffffff' : '#334155'}
                    >
                      {st.step}
                    </text>
                    <text x={cx} y="98" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">
                      {st.label.replace(/^\d+\.\s*/, '')}
                    </text>
                  </g>
                );
              })}
              <text x="260" y="126" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#065f46">
                Science is an endless jigsaw puzzle—every new answer opens fresh questions!
              </text>
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>{currentStepObj.detail}</span>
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
  stepRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 10px',
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#1e293b',
  },
  svg: {
    width: '100%',
    maxHeight: '165px',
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