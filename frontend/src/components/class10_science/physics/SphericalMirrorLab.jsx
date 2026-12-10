import React, { useEffect, useMemo, useState } from 'react';
import { calculateMirrorImage, getImagePositionLabel } from './mirrorCalculations.js';
import MirrorCanvas from './MirrorCanvas.jsx';
import MirrorChallenges from './MirrorChallenges.jsx';

const STAGES = [
  { id: 'discover-reflection', title: 'Discover Reflection', description: 'Compare the angle of incidence with the angle of reflection.' },
  { id: 'meet-spherical-mirrors', title: 'Meet Spherical Mirrors', description: 'Switch between a concave and a convex reflecting surface.' },
  { id: 'mirror-components', title: 'Explore Mirror Components', description: 'Reveal P, F, C, the principal axis, and the curvature radius.' },
  { id: 'principal-rays', title: 'Understand Principal Rays', description: 'Turn on the principal rays and follow each path.' },
  { id: 'experiment-concave', title: 'Experiment with Concave Mirrors', description: 'Move the object and observe the image change.' },
  { id: 'experiment-convex', title: 'Experiment with Convex Mirrors', description: 'Explore the virtual, erect image for different object distances.' },
  { id: 'image-formation', title: 'Master Image Formation', description: 'Use the object-at-C case to test image properties.' },
  { id: 'mirror-formula', title: 'Mirror Formula', description: 'Calculate image distance using the Cartesian sign convention.' },
  { id: 'physics-challenges', title: 'Physics Challenges', description: 'Earn five challenge points to unlock the final assessment.' },
  { id: 'final-assessment', title: 'Final Assessment', description: 'Apply the image-formation rule for an object between F and P.' },
];

const PRESETS = [
  { label: 'At infinity', distance: Infinity },
  { label: 'Beyond C', multiplier: 3 },
  { label: 'At C', multiplier: 2 },
  { label: 'Between C and F', multiplier: 1.5 },
  { label: 'At F', multiplier: 1 },
  { label: 'Between F and P', multiplier: 0.5 },
];

const COMPONENT_TOGGLES = [
  { key: 'axis', label: 'Principal axis', state: 'showAxis' },
  { key: 'focus', label: 'Focus F', state: 'showFocus' },
  { key: 'center', label: 'Centre C', state: 'showCenter' },
  { key: 'rays', label: 'Principal rays', state: 'showRays' },
];

function formatDistance(value) {
  if (!Number.isFinite(value)) return value < 0 ? '−∞' : '∞';
  return `${value.toFixed(1)} cm`;
}

function StageCheck({ stageIndex, onVerified, completed }) {
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [imageAnswer, setImageAnswer] = useState({ position: '', orientation: '', nature: '' });
  const [formulaAnswer, setFormulaAnswer] = useState('');
  const [finalAnswer, setFinalAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSubmitted(false);
    setReflectionAnswer('');
    setImageAnswer({ position: '', orientation: '', nature: '' });
    setFormulaAnswer('');
    setFinalAnswer('');
  }, [stageIndex]);

  function finish() {
    if (submitted) return;
    setSubmitted(true);
    onVerified();
  }

  if (stageIndex === 0) {
    return (
      <div className="stage-check">
        <p>When measured from the normal, the angle of incidence is…</p>
        <div className="stage-answer-buttons">
          <button type="button" className={reflectionAnswer === 'equal' ? 'selected' : ''} onClick={() => setReflectionAnswer('equal')}>equal to the angle of reflection</button>
          <button type="button" className={reflectionAnswer === 'different' ? 'selected' : ''} onClick={() => setReflectionAnswer('different')}>different from the angle of reflection</button>
        </div>
        {reflectionAnswer && !submitted && <button type="button" className="stage-complete-button" disabled={reflectionAnswer !== 'equal'} onClick={finish}>Check answer</button>}
        {submitted && <p className="stage-success" role="status">Correct. Both angles are measured from the normal.</p>}
      </div>
    );
  }

  if (stageIndex === 6) {
    const correct = imageAnswer.position === 'At C'
      && imageAnswer.orientation === 'inverted'
      && imageAnswer.nature === 'real';
    return (
      <div className="stage-check">
        <p>A concave mirror has an object at C. Predict its image.</p>
        <div className="stage-answer-grid">
          <label>Position<select value={imageAnswer.position} disabled={submitted} onChange={(event) => setImageAnswer((previous) => ({ ...previous, position: event.target.value }))}>
            <option value="">Choose…</option><option>At C</option><option>Between C and F</option><option>Behind the mirror</option>
          </select></label>
          <label>Orientation<select value={imageAnswer.orientation} disabled={submitted} onChange={(event) => setImageAnswer((previous) => ({ ...previous, orientation: event.target.value }))}>
            <option value="">Choose…</option><option>erect</option><option>inverted</option>
          </select></label>
          <label>Nature<select value={imageAnswer.nature} disabled={submitted} onChange={(event) => setImageAnswer((previous) => ({ ...previous, nature: event.target.value }))}>
            <option value="">Choose…</option><option>real</option><option>virtual</option>
          </select></label>
        </div>
        {!submitted && <button type="button" className="stage-complete-button" disabled={Object.values(imageAnswer).some((answer) => !answer) || !correct} onClick={finish}>Check answer</button>}
        {submitted && <p className="stage-success" role="status">Correct. The image is at C, real, inverted, and the same size.</p>}
      </div>
    );
  }

  if (stageIndex === 7) {
    const correct = Math.abs(Number(formulaAnswer) + 30) < 0.01;
    return (
      <div className="stage-check">
        <p>Concave mirror: f = −15 cm and u = −30 cm. Find v from 1/v + 1/u = 1/f.</p>
        <label className="stage-numeric-answer">Image distance v (cm)
          <input type="number" value={formulaAnswer} disabled={submitted} onChange={(event) => setFormulaAnswer(event.target.value)} />
        </label>
        {!submitted && <button type="button" className="stage-complete-button" disabled={!correct} onClick={finish}>Check and continue</button>}
        {submitted && <p className="stage-success" role="status">Correct: v = −30 cm, so the real image forms in front of the mirror.</p>}
      </div>
    );
  }

  if (stageIndex === 9) {
    return (
      <div className="stage-check">
        <p>For a concave mirror, what kind of image forms when the object is between F and P?</p>
        <div className="stage-answer-buttons">
          {['virtual', 'real'].map((answer) => (
            <button key={answer} type="button" className={finalAnswer === answer ? 'selected' : ''} onClick={() => setFinalAnswer(answer)}>{answer}</button>
          ))}
        </div>
        {!submitted && <button type="button" className="stage-complete-button" disabled={finalAnswer !== 'virtual'} onClick={finish}>Submit final answer</button>}
        {submitted && <p className="stage-success" role="status">Correct. The image is virtual, erect, and magnified behind the mirror.</p>}
      </div>
    );
  }

  return completed
    ? <p className="stage-success">Stage completed.</p>
    : <p className="stage-requirement">Complete the experiment or interaction described above to unlock this stage.</p>;
}

export default function SphericalMirrorLab({ progress, onCompleteStage, onExperimentStateChange, onChallengeResult, mode }) {
  const [view, setView] = useState('lab');
  const [mirrorType, setMirrorType] = useState('concave');
  const [focalLength, setFocalLength] = useState(12);
  const [objectDistance, setObjectDistance] = useState(36);
  const [showAxis, setShowAxis] = useState(true);
  const [showFocus, setShowFocus] = useState(true);
  const [showCenter, setShowCenter] = useState(true);
  const [showRays, setShowRays] = useState(true);
  const [activeStageIndex, setActiveStageIndex] = useState(() =>
    Math.min(STAGES.length - 1, progress?.completedMirrorStages?.length || 0),
  );
  const [mirrorsSeen, setMirrorsSeen] = useState(['concave']);
  const [exploredComponents, setExploredComponents] = useState([]);
  const [raysExplored, setRaysExplored] = useState(false);
  const [concaveExperimented, setConcaveExperimented] = useState(false);
  const [convexExperimented, setConvexExperimented] = useState(false);
  const [imageFormationCorrect, setImageFormationCorrect] = useState(false);
  const [formulaCorrect, setFormulaCorrect] = useState(false);
  const [finalCheckCorrect, setFinalCheckCorrect] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [challengeDifficulty, setChallengeDifficulty] = useState('beginner');

  useEffect(() => {
    setView(mode === 'challenge' ? 'games' : 'lab');
  }, [mode]);

  const completedStages = progress?.completedMirrorStages || [];
  const challengeScore = progress?.mirrorChallengeScore || 0;
  const challengeStreak = progress?.mirrorChallengeStreak || 0;
  const maxUnlockedStage = Math.min(STAGES.length - 1, completedStages.length);
  const activeStage = STAGES[activeStageIndex];
  const objectHeight = focalLength * 0.42;
  const image = useMemo(() => calculateMirrorImage({
    mirrorType,
    objectDistance,
    focalLength,
    objectHeight,
  }), [mirrorType, objectDistance, focalLength, objectHeight]);

  const experimentState = {
    mirrorType,
    objectDistance: objectDistance === Infinity ? 'infinity' : objectDistance,
    objectDistanceSigned: image.objectDistanceSigned,
    focalLength: image.focalLength,
    imageDistance: Number.isFinite(image.imageDistanceSigned) ? image.imageDistanceSigned : 'infinity',
    imageOrientation: image.orientation,
    imageNature: image.nature,
    imageSize: image.size,
    imagePosition: getImagePositionLabel(image),
    learningStage: activeStage.title,
  };

  useEffect(() => {
    onExperimentStateChange?.(experimentState);
  }, [mirrorType, objectDistance, focalLength, image.imageDistanceSigned, image.orientation, image.nature, image.size, activeStageIndex, onExperimentStateChange]);

  const stageReady = [
    reflectionAnswer === 'equal',
    mirrorsSeen.includes('concave') && mirrorsSeen.includes('convex'),
    exploredComponents.length === COMPONENT_TOGGLES.length,
    raysExplored,
    concaveExperimented,
    convexExperimented,
    imageFormationCorrect,
    formulaCorrect,
    challengeScore >= 5,
    finalCheckCorrect,
  ][activeStageIndex];

  function chooseMirror(nextMirror) {
    setMirrorType(nextMirror);
    setMirrorsSeen((previous) => previous.includes(nextMirror) ? previous : [...previous, nextMirror]);
  }

  function updateObjectDistance(nextDistance) {
    setObjectDistance(nextDistance);
    if (mirrorType === 'concave') setConcaveExperimented(true);
    if (mirrorType === 'convex') setConvexExperimented(true);
  }

  function choosePreset(preset) {
    updateObjectDistance(preset.distance === Infinity ? Infinity : preset.multiplier * focalLength);
  }

  function toggleComponent(toggle) {
    setExploredComponents((previous) => previous.includes(toggle.key) ? previous : [...previous, toggle.key]);
    if (toggle.state === 'showAxis') setShowAxis((value) => !value);
    if (toggle.state === 'showFocus') setShowFocus((value) => !value);
    if (toggle.state === 'showCenter') setShowCenter((value) => !value);
    if (toggle.state === 'showRays') {
      setShowRays((value) => !value);
      setRaysExplored(true);
    }
  }

  function completeActiveStage() {
    if (!stageReady || completedStages.includes(activeStage.id)) return;
    onCompleteStage?.(activeStage.id);
    setActiveStageIndex((index) => Math.min(STAGES.length - 1, index + 1));
  }

  function verifyActiveStage() {
    if (activeStageIndex === 0) setReflectionAnswer('equal');
    if (activeStageIndex === 6) setImageFormationCorrect(true);
    if (activeStageIndex === 7) setFormulaCorrect(true);
    if (activeStageIndex === 9) setFinalCheckCorrect(true);
  }

  function resetExperiment() {
    chooseMirror('concave');
    setFocalLength(12);
    setObjectDistance(36);
    setShowAxis(true);
    setShowFocus(true);
    setShowCenter(true);
    setShowRays(true);
  }

  function randomExperiment() {
    const nextMirror = Math.random() < 0.5 ? 'concave' : 'convex';
    chooseMirror(nextMirror);
    const multipliers = [0.5, 1.5, 2, 3, 4];
    let multiplier = multipliers[Math.floor(Math.random() * multipliers.length)];
    if (nextMirror === 'concave' && multiplier === 1) multiplier = 1.5;
    updateObjectDistance(multiplier * focalLength);
  }

  return (
    <section className="spherical-mirror-lab" aria-label="Spherical mirrors physics laboratory">
      <header className="spherical-lab-header">
        <div>
          <p>NCERT CLASS 10 · CHAPTER 9 · SECTION 9.2</p>
          <h2>Spherical mirror laboratory</h2>
        </div>
        <div className="spherical-lab-context">
          <span>Experiment context for Oden questions</span>
          <strong>{mirrorType} · u={Number.isFinite(image.objectDistanceSigned) ? `${image.objectDistanceSigned.toFixed(1)} cm` : '−∞'} · v={formatDistance(image.imageDistanceSigned)}</strong>
        </div>
      </header>

      <div className="mirror-stage-rail" aria-label="Learning progression">
        {STAGES.map((stage, index) => {
          const unlocked = index <= maxUnlockedStage;
          const stageCompleted = completedStages.includes(stage.id);
          return (
            <button
              key={stage.id}
              type="button"
              className={`${index === activeStageIndex ? 'active' : ''} ${stageCompleted ? 'completed' : ''}`}
              disabled={!unlocked}
              onClick={() => setActiveStageIndex(index)}
              title={stage.title}
              aria-current={index === activeStageIndex ? 'step' : undefined}
            >
              <span>{stageCompleted ? '✓' : index + 1}</span>
              <small>{stage.title}</small>
            </button>
          );
        })}
      </div>

      <div className="mirror-view-switch" role="tablist" aria-label="Mirror lesson views">
        <button type="button" role="tab" aria-selected={view === 'lab'} className={view === 'lab' ? 'active' : ''} onClick={() => setView('lab')}>Laboratory</button>
        <button type="button" role="tab" aria-selected={view === 'games'} className={view === 'games' ? 'active' : ''} onClick={() => setView('games')}>Challenges</button>
      </div>

      {view === 'lab' ? (
        <div className="mirror-lab-workspace">
          <aside className="mirror-control-panel">
            <div className="mirror-control-section">
              <p className="mirror-control-label">MIRROR TYPE</p>
              <div className="mirror-type-switch">
                {['concave', 'convex'].map((type) => (
                  <button key={type} type="button" className={mirrorType === type ? 'active' : ''} onClick={() => chooseMirror(type)}>{type}</button>
                ))}
              </div>
            </div>

            <label className="mirror-range-control">
              <span>Focal length <strong>{focalLength} cm</strong></span>
              <input type="range" min="8" max="20" step="1" value={focalLength} onChange={(event) => setFocalLength(Number(event.target.value))} />
            </label>

            <label className="mirror-range-control">
              <span>Object distance <strong>{objectDistance === Infinity ? '∞' : `${objectDistance.toFixed(1)} cm`}</strong></span>
              <input type="range" min={focalLength * 0.22} max={focalLength * 5} step={focalLength * 0.025} value={objectDistance === Infinity ? focalLength * 5 : objectDistance} onChange={(event) => updateObjectDistance(Number(event.target.value))} />
            </label>

            <div className="mirror-presets" aria-label="Object position presets">
              {PRESETS.map((preset) => (
                <button key={preset.label} type="button" onClick={() => choosePreset(preset)}>{preset.label}</button>
              ))}
            </div>

            <div className="mirror-component-toggles">
              <p className="mirror-control-label">DIAGRAM LAYERS</p>
              {COMPONENT_TOGGLES.map((toggle) => (
                <button key={toggle.key} type="button" aria-pressed={{ showAxis, showFocus, showCenter, showRays }[toggle.state]} onClick={() => toggleComponent(toggle)}>
                  <span className="mirror-toggle-indicator" />{toggle.label}
                </button>
              ))}
            </div>

            <div className="mirror-action-buttons">
              <button type="button" onClick={randomExperiment}>New experiment</button>
              <button type="button" onClick={resetExperiment}>Reset</button>
            </div>
          </aside>

          <div className="mirror-main-column">
            <MirrorCanvas
              mirrorType={mirrorType}
              objectDistance={objectDistance}
              focalLength={focalLength}
              objectHeight={objectHeight}
              image={image}
              showAxis={showAxis}
              showFocus={showFocus}
              showCenter={showCenter}
              showRays={showRays}
              onObjectDistanceChange={updateObjectDistance}
            />

            <section className="mirror-stage-card" aria-label={`Stage ${activeStageIndex + 1}: ${activeStage.title}`}>
              <div className="mirror-stage-card-heading">
                <div><p>STAGE {activeStageIndex + 1} OF 10</p><h3>{activeStage.title}</h3></div>
                {completedStages.includes(activeStage.id) && <span>Completed</span>}
              </div>
              <p>{activeStage.description}</p>
              <StageCheck
                stageIndex={activeStageIndex}
                onVerified={verifyActiveStage}
                completed={completedStages.includes(activeStage.id)}
              />
              {stageReady && !completedStages.includes(activeStage.id) && (
                <button type="button" className="stage-complete-button" onClick={completeActiveStage}>Complete stage</button>
              )}
            </section>
          </div>

          <aside className="mirror-image-panel" aria-label="Live image properties">
            <p className="mirror-control-label">LIVE IMAGE</p>
            <h3>{image.nature}</h3>
            <dl>
              <div><dt>Position</dt><dd>{getImagePositionLabel(image)}</dd></div>
              <div><dt>Orientation</dt><dd>{image.orientation}</dd></div>
              <div><dt>Relative size</dt><dd>{image.size}</dd></div>
              <div><dt>Object u</dt><dd>{formatDistance(image.objectDistanceSigned)}</dd></div>
              <div><dt>Image v</dt><dd>{formatDistance(image.imageDistanceSigned)}</dd></div>
              <div><dt>Focal length f</dt><dd>{formatDistance(image.focalLength)}</dd></div>
              <div><dt>Radius R</dt><dd>{image.radiusOfCurvature} cm</dd></div>
              <div><dt>Magnification m</dt><dd>{Number.isFinite(image.magnification) ? image.magnification.toFixed(2) : '−∞'}</dd></div>
            </dl>
            <div className="mirror-formula-card">
              <p>NEW CARTESIAN SIGN CONVENTION</p>
              <strong>1/v + 1/u = 1/f</strong>
              <strong>m = hᵢ/hₒ = −v/u</strong>
              <span>Concave f is negative; convex f is positive. Object distance u is negative.</span>
            </div>
            <details className="mirror-definitions">
              <summary>Mirror parts and terms</summary>
              <dl>
                <div><dt>Pole P</dt><dd>Centre point of the reflecting surface.</dd></div>
                <div><dt>Principal axis</dt><dd>Line through P and C.</dd></div>
                <div><dt>Centre C</dt><dd>Centre of the sphere of which the mirror is a part.</dd></div>
                <div><dt>Radius R</dt><dd>Distance PC; for a small-aperture spherical mirror, R = 2f.</dd></div>
                <div><dt>Focus F</dt><dd>Parallel paraxial rays converge at F, or appear to diverge from it.</dd></div>
                <div><dt>Focal length f</dt><dd>Distance PF, with sign set by the Cartesian convention.</dd></div>
                <div><dt>Aperture</dt><dd>Effective diameter of the reflecting surface.</dd></div>
              </dl>
            </details>
          </aside>
        </div>
      ) : (
        <MirrorChallenges
          difficulty={challengeDifficulty}
          onDifficultyChange={setChallengeDifficulty}
          score={challengeScore}
          streak={challengeStreak}
          onResult={onChallengeResult}
        />
      )}
    </section>
  );
}
