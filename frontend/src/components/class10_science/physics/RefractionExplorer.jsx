import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, FlaskConical, RotateCcw, Target, Trophy, Waves } from 'lucide-react';
import { calculateRefraction } from './opticsCalculations.js';
import './RefractionExplorer.css';

const MEDIA = [
  { name: 'Water', n: 1.33, icon: '💧' },
  { name: 'Glass', n: 1.5, icon: '◈' },
  { name: 'Diamond', n: 2.42, icon: '✦' },
];

const QUESTIONS = [
  { scenario: 'rare-to-dense', material: 'Water', angle: 50, answer: 'towards', prompt: 'A ray travels from air into water. Which way does it bend?' },
  { scenario: 'dense-to-rare', material: 'Glass', angle: 35, answer: 'away', prompt: 'A ray leaves glass and enters air. Which way does it bend?' },
  { scenario: 'rare-to-dense', material: 'Glass', angle: 40, answer: 'towards', prompt: 'Air to glass: predict the ray before revealing it.' },
  { scenario: 'dense-to-rare', material: 'Water', angle: 25, answer: 'away', prompt: 'Water to air: predict the ray before revealing it.' },
  { scenario: 'dense-to-rare', material: 'Glass', angle: 50, answer: 'total', prompt: 'A ray hits the glass–air boundary at 50°. What happens?' },
];

const TABS = [
  { id: 'simulation', label: 'Simulation', Icon: FlaskConical },
  { id: 'learn', label: 'Learn', Icon: BookOpen },
  { id: 'practice', label: 'Practice', Icon: Target },
  { id: 'challenge', label: 'Challenge', Icon: Trophy },
];

function polarPoint(cx, cy, radius, degrees) {
  const radians = degrees * Math.PI / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

function RayDiagram({ incidentAngle, refractedAngle, showAngles, totalInternalReflection, upperName, lowerName, upperDensity, lowerDensity, onIncidentAngleChange }) {
  const dragging = useRef(false);
  const cx = 420;
  const cy = 212;
  const incomingEnd = { x: cx - Math.sin(incidentAngle * Math.PI / 180) * 225, y: cy - Math.cos(incidentAngle * Math.PI / 180) * 225 };
  const outgoingEnd = totalInternalReflection
    ? { x: cx + Math.sin(incidentAngle * Math.PI / 180) * 225, y: cy - Math.cos(incidentAngle * Math.PI / 180) * 225 }
    : { x: cx + Math.sin(refractedAngle * Math.PI / 180) * 225, y: cy + Math.cos(refractedAngle * Math.PI / 180) * 225 };
  const incidentArcEnd = polarPoint(cx, cy, 48, -90 - incidentAngle);
  const refractedArcEnd = polarPoint(cx, cy, 48, totalInternalReflection ? -90 + incidentAngle : 90 - refractedAngle);

  return (
    <svg className="refraction-ray-svg" viewBox="0 0 840 420" role="img" aria-label={`Light travels from ${upperName} into ${lowerName}. Incident angle ${incidentAngle} degrees${totalInternalReflection ? ', total internal reflection' : `, refracted angle ${Math.round(refractedAngle)} degrees`}.`} onPointerMove={(event) => {
      if (!dragging.current) return;
      const svg = event.currentTarget;
      const point = svg.createSVGPoint();
      point.x = event.clientX; point.y = event.clientY;
      const local = point.matrixTransform(svg.getScreenCTM().inverse());
      onIncidentAngleChange(Math.max(5, Math.min(85, Math.round(Math.atan2(Math.abs(local.x - cx), Math.abs(cy - local.y)) * 180 / Math.PI))));
    }} onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }}>
      <defs>
        <linearGradient id="refraction-air" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#dbeaf0" /><stop offset="1" stopColor="#b8dce4" /></linearGradient>
        <linearGradient id="refraction-water" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#80c2c9" /><stop offset="1" stopColor="#4f919e" /></linearGradient>
        <marker id="ray-arrow-yellow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ffd86d" /></marker>
        <marker id="ray-arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#67f2f5" /></marker>
        <pattern id="water-ripples" width="74" height="16" patternUnits="userSpaceOnUse"><path d="M0 8 Q18 0 37 8 T74 8" fill="none" stroke="#9beaff" strokeOpacity=".32" strokeWidth="2" /></pattern>
      </defs>
      <rect width="840" height="212" fill="url(#refraction-air)" />
      <rect y="212" width="840" height="208" fill="url(#refraction-water)" />
      <rect y="202" width="840" height="22" fill="url(#water-ripples)" />
      <path d="M0 212 Q42 200 84 212 T168 212 T252 212 T336 212 T420 212 T504 212 T588 212 T672 212 T756 212 T840 212" fill="none" stroke="#72e0ff" strokeWidth="3" />
      <line x1={cx} y1="48" x2={cx} y2="374" className="refraction-normal" />
      <line x1={incomingEnd.x} y1={incomingEnd.y} x2={cx} y2={cy} className="refraction-ray incident" markerEnd="url(#ray-arrow-yellow)" />
      <circle cx={incomingEnd.x} cy={incomingEnd.y} r="15" className="ray-drag-handle" role="slider" aria-label="Drag to change the incident angle" aria-valuemin="5" aria-valuemax="85" aria-valuenow={incidentAngle} tabIndex="0" onPointerDown={(event) => { dragging.current = true; event.currentTarget.setPointerCapture(event.pointerId); }} onKeyDown={(event) => { if (event.key === 'ArrowUp' || event.key === 'ArrowRight') onIncidentAngleChange(Math.min(85, incidentAngle + 1)); if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') onIncidentAngleChange(Math.max(5, incidentAngle - 1)); }} />
      <line x1={cx} y1={cy} x2={outgoingEnd.x} y2={outgoingEnd.y} className={`refraction-ray ${totalInternalReflection ? 'reflected' : 'bent'}`} markerEnd="url(#ray-arrow-cyan)" />
      <circle cx={cx} cy={cy} r="6" className="refraction-contact" />
      <rect x="370" y="32" width="100" height="34" rx="17" className="normal-label-bg" />
      <text x="420" y="54" textAnchor="middle" className="normal-label">NORMAL</text>
      <rect x="625" y="92" width="174" height="56" rx="15" className="medium-label-bg" />
      <text x="712" y="116" textAnchor="middle" className="medium-label-title">{upperName}</text>
      <text x="712" y="136" textAnchor="middle" className="medium-label-sub">{upperDensity.toUpperCase()}</text>
      <rect x="625" y="280" width="174" height="56" rx="15" className="medium-label-bg" />
      <text x="712" y="304" textAnchor="middle" className="medium-label-title">{lowerName}</text>
      <text x="712" y="324" textAnchor="middle" className="medium-label-sub">{lowerDensity.toUpperCase()}</text>
      {showAngles && <>
        <path d={`M ${cx} ${cy - 48} A 48 48 0 0 0 ${incidentArcEnd.x} ${incidentArcEnd.y}`} className="angle-arc incident-arc" />
        <path d={totalInternalReflection
          ? `M ${cx} ${cy - 48} A 48 48 0 0 1 ${refractedArcEnd.x} ${refractedArcEnd.y}`
          : `M ${cx} ${cy + 48} A 48 48 0 0 0 ${refractedArcEnd.x} ${refractedArcEnd.y}`} className="angle-arc refracted-arc" />
        <text x="340" y="147" className="angle-text">i = {incidentAngle}°</text>
        <text x="462" y={totalInternalReflection ? '145' : '286'} className="angle-text">{totalInternalReflection ? `i = ${incidentAngle}°` : `r = ${Math.round(refractedAngle)}°`}</text>
      </>}
      {totalInternalReflection && <text x="420" y="393" textAnchor="middle" className="tir-label">TOTAL INTERNAL REFLECTION · NO REFRACTED RAY</text>}
    </svg>
  );
}

export default function RefractionExplorer({
  mode,
  onModeChange,
  embedded = false,
  paused = true,
  showMeasurements: measurementOverride,
  initialXp = 0,
  topicId = 'refraction-of-light',
  onExperimentStateChange,
  onSimulationActivity,
}) {
  const [tab, setTab] = useState('simulation');
  const [scenario, setScenario] = useState('rare-to-dense');
  const [materialName, setMaterialName] = useState('Water');
  const [incidentAngle, setIncidentAngle] = useState(45);
  const [showAngles, setShowAngles] = useState(true);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [xpBaseline, setXpBaseline] = useState(initialXp);
  const activityStartedAtRef = useRef(Date.now());
  const selectedTab = mode || tab;
  const measurementVisible = measurementOverride === undefined ? showAngles : measurementOverride;
  const xp = initialXp + sessionXp;

  useEffect(() => {
    const earnedElsewhere = initialXp - xpBaseline;
    if (earnedElsewhere) setSessionXp((value) => Math.max(0, value - earnedElsewhere));
    setXpBaseline(initialXp);
  }, [initialXp, xpBaseline]);

  const material = MEDIA.find((medium) => medium.name === materialName) || MEDIA[0];
  const upper = scenario === 'rare-to-dense' ? { name: 'Air', n: 1 } : material;
  const lower = scenario === 'rare-to-dense' ? material : { name: 'Air', n: 1 };
  const opticalResult = calculateRefraction({ incidentIndex: upper.n, refractedIndex: lower.n, incidentAngle });
  const { totalInternalReflection, criticalAngle } = opticalResult;
  const refractedAngle = totalInternalReflection ? incidentAngle : opticalResult.refractedAngle;
  const bending = opticalResult.bending === 'towards' ? 'towards' : 'away';
  const quizQuestion = QUESTIONS[questionIndex % QUESTIONS.length];
  const quizMaterial = MEDIA.find((medium) => medium.name === quizQuestion.material);
  const quizUpperN = quizQuestion.scenario === 'rare-to-dense' ? 1 : quizMaterial.n;
  const quizLowerN = quizQuestion.scenario === 'rare-to-dense' ? quizMaterial.n : 1;
  const quizIsTir = calculateRefraction({ incidentIndex: quizUpperN, refractedIndex: quizLowerN, incidentAngle: quizQuestion.angle }).totalInternalReflection;

  useEffect(() => {
    onExperimentStateChange?.({
      simulationType: 'refraction',
      medium1: { name: upper.name, refractiveIndex: upper.n },
      medium2: { name: lower.name, refractiveIndex: lower.n },
      incidentAngle,
      refractedAngle: totalInternalReflection ? null : Number(refractedAngle.toFixed(2)),
      criticalAngle: criticalAngle === null ? null : Number(criticalAngle.toFixed(2)),
      totalInternalReflection,
      bending: totalInternalReflection ? 'internal-reflection' : bending,
      learningMode: selectedTab,
    });
  }, [upper.name, upper.n, lower.name, lower.n, incidentAngle, refractedAngle, criticalAngle, totalInternalReflection, bending, selectedTab, onExperimentStateChange]);

  function recordAnswer(correct, xpPoints, answerContext = {}) {
    if (correct) {
      setScore((value) => value + 1);
      setSessionXp((value) => value + xpPoints);
    }
    const activityType = selectedTab === 'practice' ? 'practice-answer' : selectedTab === 'challenge' ? 'challenge-answer' : 'quick-quiz';
    const elapsedTimeMs = Math.max(0, Date.now() - activityStartedAtRef.current);
    activityStartedAtRef.current = Date.now();
    onSimulationActivity?.({ topicId, activityType, correct, xpEarned: correct ? xpPoints : 0, elapsedTimeMs, ...answerContext });
  }

  const currentView = selectedTab === 'learn' ? <LearnPanel />
    : selectedTab === 'practice' ? <QuestionPanel question={quizQuestion} answer={answer} onAnswer={submitAnswer} onNext={nextQuestion} feedback={feedbackFor(quizQuestion, answer)} />
      : selectedTab === 'challenge' ? <ChallengePanel question={quizQuestion} answer={answer} onAnswer={submitAnswer} onNext={nextQuestion} feedback={feedbackFor(quizQuestion, answer)} score={score} />
        : <QuickQuiz onResult={(correct, selectedAnswer) => recordAnswer(correct, 20, { studentPrediction: selectedAnswer, correctAnswer: 'towards', question: 'Which transition bends light towards the normal?' })} />;

  function feedbackFor(question, chosen) {
    if (!chosen) return '';
    if (chosen === 'total' && quizIsTir) return 'Correct! Above the critical angle, the ray reflects back inside the denser medium.';
    if (chosen === question.answer && !quizIsTir) return `Correct! The ray bends ${question.answer} the normal.`;
    return quizIsTir ? 'Not quite. At this angle the ray undergoes total internal reflection.' : `Not quite. It bends ${question.answer} the normal.`;
  }

  function submitAnswer(choice) {
    if (!answer) {
      setAnswer(choice);
      const correct = (quizIsTir && choice === 'total') || (!quizIsTir && choice === quizQuestion.answer);
      recordAnswer(correct, 25, {
        studentPrediction: choice,
        correctAnswer: quizIsTir ? 'total' : quizQuestion.answer,
        question: quizQuestion.prompt,
      });
    }
  }

  function nextQuestion() {
    const nextIndex = questionIndex + 1;
    setQuestionIndex(nextIndex);
    applyQuestion(QUESTIONS[nextIndex % QUESTIONS.length]);
    setAnswer('');
  }

  function applyQuestion(question) {
    setScenario(question.scenario);
    setMaterialName(question.material);
    setIncidentAngle(question.angle);
  }

  function resetExplorer() {
    setScenario('rare-to-dense');
    setMaterialName('Water');
    setIncidentAngle(45);
    setShowAngles(true);
  }

  return (
    <section className={`refraction-explorer ${paused ? '' : 'is-playing'} ${embedded ? 'is-embedded' : ''}`} aria-label="Refraction Explorer learning game">
      <header className="explorer-topbar">
        <div className="explorer-brand-mark"><Waves size={27} /></div>
        <div className="explorer-brand"><h2>Refraction Explorer</h2><p>See it. Understand it. Play it!</p></div>
        {!embedded && <nav className="explorer-tabs" aria-label="Explorer modes">{TABS.map(({ id, label, Icon }) => <button type="button" key={id} className={selectedTab === id ? 'active' : ''} onClick={() => { setTab(id); onModeChange?.(id); setAnswer(''); if (id === 'practice' || id === 'challenge') applyQuestion(quizQuestion); }}><Icon size={17} /><span>{label}</span></button>)}</nav>}
        <div className="explorer-xp"><span>✦</span> XP <strong>{xp}</strong></div>
      </header>

      <div className="explorer-main-grid">
        <div className="explorer-stage">
          <div className="ray-stage-toolbar"><div className="direction-chip"><Waves size={19} /><span><strong>{upper.name} to {lower.name}</strong><small>{upper.n < lower.n ? 'Less dense → More dense' : 'More dense → Less dense'}</small></span></div>{!embedded && <button type="button" className={`angle-toggle ${measurementVisible ? 'on' : ''}`} aria-pressed={measurementVisible} onClick={() => setShowAngles((value) => !value)}>Show angles <span /></button>}</div>
          <RayDiagram incidentAngle={incidentAngle} refractedAngle={refractedAngle} showAngles={measurementVisible} totalInternalReflection={totalInternalReflection} upperName={upper.name} lowerName={lower.name} upperDensity={upper.n < lower.n ? 'less dense' : 'more dense'} lowerDensity={lower.n < upper.n ? 'less dense' : 'more dense'} onIncidentAngleChange={setIncidentAngle} />
          <div className="stage-caption"><span className="caption-dot" />Drag the ray end or use the angle slider. Change material and notice the measured angles.</div>
        </div>
        <aside className="explorer-side">
          <div className="happening-card"><h3><span>✦</span> What’s happening?</h3><p>When light travels from a <strong>{upper.n < lower.n ? 'less dense' : 'more dense'}</strong> medium ({upper.name}) to a <strong>{lower.n < upper.n ? 'less dense' : 'more dense'}</strong> medium ({lower.name}), it bends <b>{totalInternalReflection ? 'back into the denser medium' : `${bending} the normal`}</b>.</p><div className="mini-rule"><span>i = {incidentAngle}°</span><span className="mini-normal" /><span>{totalInternalReflection ? 'TIR' : `r ≈ ${Math.round(refractedAngle)}°`}</span></div></div>
          <div className="direction-card"><div><Waves size={19} /><span><strong>{upper.name} → {lower.name}</strong><small>Refractive index: {upper.n.toFixed(2)} → {lower.n.toFixed(2)}</small></span></div><p>{totalInternalReflection ? 'The incident angle is greater than the critical angle.' : `The ray bends ${bending} the normal.`}</p><div className="ray-measurements"><span>Speed in {upper.name}<b>{(300 / upper.n).toFixed(0)} million m/s</b></span><span>Speed in {lower.name}<b>{(300 / lower.n).toFixed(0)} million m/s</b></span></div></div>
        </aside>
      </div>

      <div className="refraction-controls">
        <fieldset className="scenario-control">
          <legend>Choose the scenario</legend>
          <div className="scenario-buttons">
            <button type="button" className={scenario === 'rare-to-dense' ? 'selected' : ''} onClick={() => setScenario('rare-to-dense')}><Waves size={18} />Rare → Dense<span>Air to {material.name}</span></button>
            <button type="button" className={scenario === 'dense-to-rare' ? 'selected' : ''} onClick={() => setScenario('dense-to-rare')}><span className="droplet-icon">◉</span>Dense → Rare<span>{material.name} to Air</span></button>
          </div>
        </fieldset>
        <div className="angle-control">
          <label htmlFor="incident-angle">Incident angle <output>{incidentAngle}°</output></label>
          <input id="incident-angle" type="range" min="5" max="85" value={incidentAngle} onChange={(event) => setIncidentAngle(Number(event.target.value))} />
          <label htmlFor="refraction-medium">Second medium</label>
          <select id="refraction-medium" value={materialName} onChange={(event) => setMaterialName(event.target.value)}>{MEDIA.map((medium) => <option key={medium.name} value={medium.name}>{medium.icon} {medium.name} · n = {medium.n.toFixed(2)}</option>)}</select>
        </div>
      </div>
      <div className="explorer-footnote">Snell’s law: <strong>n₁ sin i = n₂ sin r</strong>{criticalAngle && <span> · Critical angle {criticalAngle.toFixed(1)}°</span>}</div>

      <div className="explorer-bottom">
        <div className="explorer-mode-panel">{currentView}</div>
        <div className="explorer-score-panel"><div className="score-check"><Check size={24} /></div><strong>{score ? `${score} correct!` : 'Ready to explore?'}</strong><span>Earn XP with each correct answer</span><button type="button" onClick={resetExplorer}><RotateCcw size={14} /> Reset simulation</button></div>
      </div>
      <p className="refraction-attribution">Ray paths follow Snell’s law. PhET Geometric Optics Basics is also available in the mirror lessons.</p>
    </section>
  );
}

function LearnPanel() {
  return <div className="learn-panel"><div className="learn-intro"><span className="learn-icon">✦</span><div><h3>Why does light bend?</h3><p>Light changes speed when it crosses into a different transparent material. That speed change can turn its path.</p></div></div><div className="learn-facts"><article><strong>Towards the normal</strong><span>Air → water or glass: light slows down and bends closer to the normal.</span></article><article><strong>Away from the normal</strong><span>Water or glass → air: light speeds up and bends farther from the normal.</span></article><article><strong>At right angles</strong><span>A ray along the normal changes speed but keeps travelling straight.</span></article></div></div>;
}

function QuestionPanel({ question, answer, onAnswer, onNext, feedback }) {
  return <div className="question-panel"><p className="panel-eyebrow">PRACTICE · PREDICT THE RAY</p><h3>{question.prompt}</h3><div className="answer-buttons"><button type="button" className={answer === 'towards' ? 'chosen' : ''} onClick={() => onAnswer('towards')}>Towards the normal</button><button type="button" className={answer === 'away' ? 'chosen' : ''} onClick={() => onAnswer('away')}>Away from the normal</button><button type="button" className={answer === 'total' ? 'chosen' : ''} onClick={() => onAnswer('total')}>Reflects back inside</button></div>{answer && <p className="answer-feedback" role="status">{feedback}</p>}<button type="button" className="next-question" onClick={onNext}>Next question →</button></div>;
}

function ChallengePanel({ question, answer, onAnswer, onNext, feedback, score }) {
  return <div className="challenge-panel"><div><p className="panel-eyebrow">CHALLENGE {score + 1} · EARN 25 XP</p><h3>{question.prompt}</h3><p>Choose the path before checking the rule.</p></div><div className="answer-buttons"><button type="button" className={answer === 'towards' ? 'chosen' : ''} onClick={() => onAnswer('towards')}>Bends towards</button><button type="button" className={answer === 'away' ? 'chosen' : ''} onClick={() => onAnswer('away')}>Bends away</button><button type="button" className={answer === 'total' ? 'chosen' : ''} onClick={() => onAnswer('total')}>Total reflection</button></div>{answer && <p className="answer-feedback" role="status">{feedback}</p>}<button type="button" className="next-question" onClick={onNext}>Next challenge →</button></div>;
}

function QuickQuiz({ onResult }) {
  const [selected, setSelected] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const correct = selected === 'towards';
  function choose(value) { if (submitted) return; setSelected(value); }
  function check() { if (!selected || submitted) return; setSubmitted(true); onResult(correct, selected); }
  return <div className="quick-quiz"><h3><Target size={17} /> Quick quiz</h3><p>Light bends towards the normal when it travels from:</p><div className="quick-choices">{[['towards', 'Air to Water'], ['away', 'Water to Air'], ['straight', 'Along the normal']].map(([value, label]) => <button type="button" key={value} className={`${selected === value ? 'selected' : ''} ${submitted && value === 'towards' ? 'correct' : ''}`} onClick={() => choose(value)}><span>{submitted && value === 'towards' ? '✓' : selected === value ? '●' : '○'}</span>{label}</button>)}</div>{submitted ? <p className={`quick-feedback ${correct ? 'good' : 'try-again'}`} role="status">{correct ? 'Correct! +20 XP' : 'Answer: Air to Water bends towards the normal.'}</p> : <button type="button" className="quick-check" disabled={!selected} onClick={check}>Check answer</button>}</div>;
}
