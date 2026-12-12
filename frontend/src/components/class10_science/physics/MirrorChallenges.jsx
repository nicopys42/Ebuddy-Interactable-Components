import React, { useState } from 'react';
import { calculateMirrorImage, getImagePositionLabel } from './mirrorCalculations.js';
import { createImageQuestion, getRayRuleOptions } from './physicsQuestionGenerator.js';
import { getFocusAlignment } from './rayTracing.js';
import MirrorCanvas from './MirrorCanvas.jsx';

const GAMES = [
  { id: 'ray-master', title: 'Ray Master' },
  { id: 'mirror-detective', title: 'Mirror Detective' },
  { id: 'image-challenge', title: 'Image Challenge' },
  { id: 'catch-focus', title: 'Catch the Focus' },
];

const IMAGE_POSITIONS = [
  'Beyond C',
  'At C',
  'Between C and F',
  'At F',
  'Between F and P',
  'At F behind the mirror',
  'Between P and F, behind the mirror',
  'At infinity',
];

const ORIENTATIONS = ['erect', 'inverted'];
const NATURES = ['real', 'virtual', 'real (at infinity)'];
const IMAGE_SIZES = ['diminished', 'same-sized', 'magnified', 'infinitely magnified'];
const RAY_TYPES = ['parallel', 'focus', 'center'];

function AnswerSelect({ label, value, options, onChange, disabled }) {
  return (
    <label className="challenge-answer-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled}>
        <option value="">Choose…</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function MirrorQuestionSummary({ question }) {
  return (
    <p className="challenge-prompt">
      {question.mirrorType === 'concave' ? 'Concave' : 'Convex'} mirror · object {question.objectDistance} cm away · focal length {question.focalLength} cm
    </p>
  );
}

function RayMasterGame({ difficulty, onResult }) {
  const [question, setQuestion] = useState(() => createImageQuestion({ difficulty }));
  const [rayType, setRayType] = useState('parallel');
  const [answers, setAnswers] = useState({ ray: '', position: '', orientation: '', nature: '', size: '' });
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  function nextQuestion() {
    setQuestion(createImageQuestion({ difficulty }));
    setRayType(RAY_TYPES[Math.floor(Math.random() * RAY_TYPES.length)]);
    setAnswers({ ray: '', position: '', orientation: '', nature: '', size: '' });
    setSubmitted(false);
    setShowHint(false);
  }

  const expectedRay = getRayRuleOptions(question.mirrorType, rayType);
  const expected = question.expected;
  const results = {
    ray: answers.ray === expectedRay,
    position: answers.position === expected.position,
    orientation: answers.orientation === expected.orientation,
    nature: answers.nature === expected.nature,
    size: difficulty === 'beginner' || answers.size === expected.size,
  };
  const correctCount = Object.values(results).filter(Boolean).length;
  const complete = correctCount === Object.keys(results).length;

  function handleSubmit(event) {
    event.preventDefault();
    if (submitted || Object.values(answers).some((answer, index) => index < 4 && !answer)) return;
    if (difficulty !== 'beginner' && !answers.size) return;
    setSubmitted(true);
    onResult({ correct: complete, points: correctCount });
  }

  return (
    <section className="challenge-game" aria-labelledby="ray-master-title">
      <div className="challenge-game-heading">
        <div><p>GAME 1 · RAY TRACING</p><h3 id="ray-master-title">Ray Master</h3></div>
        <button type="button" className="challenge-hint-button" onClick={() => setShowHint((value) => !value)}>
          {showHint ? 'Hide hint' : 'Hint'}
        </button>
      </div>
      <MirrorQuestionSummary question={question} />
      <p className="challenge-prompt">
        A ray {rayType === 'parallel' ? 'parallel to the principal axis' : rayType === 'focus' ? `directed through F for this ${question.mirrorType} mirror` : 'aimed through C'} strikes the mirror. What happens after reflection?
      </p>
      {showHint && <p className="challenge-hint">Measure distances from the pole. For concave mirrors, C is twice the focal length from P.</p>}
      <form className="challenge-answer-grid" onSubmit={handleSubmit}>
        <AnswerSelect label="Principal ray" value={answers.ray} disabled={submitted} options={[...new Set([
          getRayRuleOptions(question.mirrorType, rayType),
          getRayRuleOptions(question.mirrorType, 'parallel'),
          getRayRuleOptions(question.mirrorType, 'focus'),
          getRayRuleOptions(question.mirrorType, 'center'),
        ])]} onChange={(value) => setAnswers((previous) => ({ ...previous, ray: value }))} />
        <AnswerSelect label="Image position" value={answers.position} disabled={submitted} options={IMAGE_POSITIONS} onChange={(value) => setAnswers((previous) => ({ ...previous, position: value }))} />
        <AnswerSelect label="Orientation" value={answers.orientation} disabled={submitted} options={ORIENTATIONS} onChange={(value) => setAnswers((previous) => ({ ...previous, orientation: value }))} />
        <AnswerSelect label="Nature" value={answers.nature} disabled={submitted} options={NATURES} onChange={(value) => setAnswers((previous) => ({ ...previous, nature: value }))} />
        {difficulty !== 'beginner' && <AnswerSelect label="Relative size" value={answers.size} disabled={submitted} options={IMAGE_SIZES} onChange={(value) => setAnswers((previous) => ({ ...previous, size: value }))} />}
        {!submitted ? (
          <button type="submit" className="challenge-submit">Check prediction</button>
        ) : (
          <div className={`challenge-feedback ${complete ? 'correct' : 'incorrect'}`} role="status">
            <strong>{complete ? 'All correct' : `${correctCount} answers correct`}</strong>
            <p>{complete ? 'The ray rule and image properties agree with the mirror equation.' : `Review: ${expected.position}, ${expected.orientation}, ${expected.nature}, ${expected.size}.`}</p>
            <button type="button" className="challenge-submit" onClick={nextQuestion}>Next round</button>
          </div>
        )}
      </form>
    </section>
  );
}

function MirrorDetectiveGame({ onResult }) {
  const [mirrorType, setMirrorType] = useState(() => Math.random() < 0.5 ? 'concave' : 'convex');
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const correct = answer === mirrorType;

  function nextQuestion() {
    setMirrorType((previous) => previous === 'concave' ? 'convex' : 'concave');
    setAnswer('');
    setSubmitted(false);
    setShowHint(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!answer || submitted) return;
    setSubmitted(true);
    onResult({ correct, points: correct ? 2 : 0 });
  }

  const focusX = mirrorType === 'concave' ? 100 : 300;
  const mirrorPath = mirrorType === 'concave' ? 'M 320 22 Q 385 130 320 238' : 'M 335 22 Q 275 130 335 238';

  return (
    <section className="challenge-game" aria-labelledby="detective-title">
      <div className="challenge-game-heading">
        <div><p>GAME 2 · OBSERVE THE RAYS</p><h3 id="detective-title">Mirror Detective</h3></div>
        <button type="button" className="challenge-hint-button" onClick={() => setShowHint((value) => !value)}>
          {showHint ? 'Hide hint' : 'Hint'}
        </button>
      </div>
      <svg className="detective-diagram" viewBox="0 0 400 260" role="img" aria-label="Parallel rays approach an unknown curved mirror and reflect.">
        {[74, 130, 186].map((y) => (
          <g key={y}>
            <line x1="20" y1={y} x2="320" y2={y} className="detective-incoming-ray" />
            {mirrorType === 'concave' ? (
              <line x1="320" y1={y} x2={focusX} y2="130" className="detective-reflected-ray" />
            ) : (
              <line x1="320" y1={y} x2="220" y2={y + (y - 130) * 0.55} className="detective-reflected-ray" />
            )}
          </g>
        ))}
        <path d={mirrorPath} className="detective-mirror" />
        {mirrorType === 'convex' && <line x1="320" y1="130" x2="260" y2="130" className="detective-virtual-focus" />}
        <text x="24" y="250" className="detective-label">Incoming parallel rays</text>
      </svg>
      {showHint && <p className="challenge-hint">If the reflected rays meet, the mirror is converging. If they spread apart, it is diverging.</p>}
      <form className="detective-form" onSubmit={handleSubmit}>
        <AnswerSelect label="Mirror type" value={answer} disabled={submitted} options={['concave', 'convex']} onChange={setAnswer} />
        {!submitted ? (
          <button type="submit" className="challenge-submit" disabled={!answer}>Identify mirror</button>
        ) : (
          <div className={`challenge-feedback ${correct ? 'correct' : 'incorrect'}`} role="status">
            <strong>{correct ? 'Correct identification' : 'Try another observation'}</strong>
            <p>This is a {mirrorType} mirror; its reflected rays {mirrorType === 'concave' ? 'converge toward F' : 'diverge as if from F behind the mirror'}.</p>
            <button type="button" className="challenge-submit" onClick={nextQuestion}>Next mirror</button>
          </div>
        )}
      </form>
    </section>
  );
}

function ImageChallengeGame({ difficulty, onResult }) {
  const [question, setQuestion] = useState(() => createImageQuestion({ difficulty }));
  const [answers, setAnswers] = useState({ position: '', orientation: '', nature: '' });
  const [submitted, setSubmitted] = useState(false);
  const image = calculateMirrorImage({
    mirrorType: question.mirrorType,
    objectDistance: question.objectDistance,
    focalLength: question.focalLength,
    objectHeight: 4,
  });
  const expected = {
    position: getImagePositionLabel(image),
    orientation: image.orientation,
    nature: image.nature,
  };
  const correct = Object.keys(expected).every((key) => answers[key] === expected[key]);

  function nextQuestion() {
    setQuestion(createImageQuestion({ difficulty }));
    setAnswers({ position: '', orientation: '', nature: '' });
    setSubmitted(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (submitted || Object.values(answers).some((answer) => !answer)) return;
    setSubmitted(true);
    onResult({ correct, points: Object.keys(expected).filter((key) => answers[key] === expected[key]).length });
  }

  return (
    <section className="challenge-game" aria-labelledby="image-challenge-title">
      <div className="challenge-game-heading">
        <div><p>GAME 3 · PREDICT BEFORE REVEAL</p><h3 id="image-challenge-title">Image Challenge</h3></div>
      </div>
      <MirrorQuestionSummary question={question} />
      <MirrorCanvas
        mirrorType={question.mirrorType}
        objectDistance={question.objectDistance}
        focalLength={question.focalLength}
        objectHeight={4}
        image={image}
        showAxis
        showFocus
        showCenter
        showRays={submitted}
        showImage={submitted}
        draggable={false}
        onObjectDistanceChange={() => {}}
      />
      <form className="challenge-answer-grid" onSubmit={handleSubmit}>
        <AnswerSelect label="Image position" value={answers.position} disabled={submitted} options={IMAGE_POSITIONS} onChange={(value) => setAnswers((previous) => ({ ...previous, position: value }))} />
        <AnswerSelect label="Orientation" value={answers.orientation} disabled={submitted} options={ORIENTATIONS} onChange={(value) => setAnswers((previous) => ({ ...previous, orientation: value }))} />
        <AnswerSelect label="Nature" value={answers.nature} disabled={submitted} options={NATURES} onChange={(value) => setAnswers((previous) => ({ ...previous, nature: value }))} />
        {!submitted ? (
          <button type="submit" className="challenge-submit">Reveal image</button>
        ) : (
          <div className={`challenge-feedback ${correct ? 'correct' : 'incorrect'}`} role="status">
            <strong>{correct ? 'Good prediction' : 'Compare your prediction with the diagram'}</strong>
            <p>{expected.position}; {expected.orientation}; {expected.nature}.</p>
            <button type="button" className="challenge-submit" onClick={nextQuestion}>Next image</button>
          </div>
        )}
      </form>
    </section>
  );
}

function CatchTheFocusGame({ onResult }) {
  const [angle, setAngle] = useState(8);
  const [submitted, setSubmitted] = useState(false);
  const alignment = getFocusAlignment({ incomingAngleDegrees: angle });
  const scale = 8;
  const screenPoint = {
    x: 290 + alignment.point.x * scale,
    y: 120 - alignment.point.y * scale,
  };
  const incomingStart = {
    x: 45,
    y: screenPoint.y + Math.tan((angle * Math.PI) / 180) * (screenPoint.x - 45),
  };
  const reflectedEnd = {
    x: screenPoint.x + alignment.direction.x * 105,
    y: screenPoint.y - alignment.direction.y * 105,
  };
  const focus = { x: 194, y: 120 };

  function handleSubmit() {
    if (submitted) return;
    setSubmitted(true);
    onResult({ correct: alignment.aligned, points: alignment.aligned ? 3 : 0 });
  }

  function reset() {
    setAngle(8);
    setSubmitted(false);
  }

  return (
    <section className="challenge-game" aria-labelledby="catch-focus-title">
      <div className="challenge-game-heading">
        <div><p>GAME 4 · ALIGN THE REFLECTION</p><h3 id="catch-focus-title">Catch the Focus</h3></div>
      </div>
      <p className="challenge-prompt">Adjust the incident direction so the reflected ray crosses the focal region.</p>
      <svg className="catch-focus-diagram" viewBox="0 0 400 250" role="img" aria-label="Adjustable incident ray reflecting from a concave spherical mirror toward the focus.">
        <line x1="28" y1="120" x2="372" y2="120" className="mirror-axis" />
        <path d="M 302 22 Q 350 120 302 218" className="detective-mirror concave" />
        <circle cx={focus.x} cy={focus.y} r="15" className="focal-region" />
        <circle cx={focus.x} cy={focus.y} r="4" className="mirror-point-focus" />
        <line x1={incomingStart.x} y1={incomingStart.y} x2={screenPoint.x} y2={screenPoint.y} className="detective-incoming-ray" />
        <line x1={screenPoint.x} y1={screenPoint.y} x2={reflectedEnd.x} y2={reflectedEnd.y} className="detective-reflected-ray" />
        <text x={focus.x - 6} y="154" className="detective-label">F</text>
        <text x="315" y="231" className="detective-label">Mirror</text>
      </svg>
      <label className="focus-angle-control">
        <span>Incoming angle</span>
        <input type="range" min="-15" max="15" step="0.5" value={angle} onChange={(event) => { setAngle(Number(event.target.value)); setSubmitted(false); }} />
        <output>{angle.toFixed(1)}°</output>
      </label>
      {!submitted ? (
        <button type="button" className="challenge-submit" onClick={handleSubmit}>Check alignment</button>
      ) : (
        <div className={`challenge-feedback ${alignment.aligned ? 'correct' : 'incorrect'}`} role="status">
          <strong>{alignment.aligned ? 'Focus caught' : 'Not aligned yet'}</strong>
          <p>At the focal plane, the ray misses the axis by {alignment.focusError.toFixed(2)} cm.</p>
          <button type="button" className="challenge-submit" onClick={reset}>Try another angle</button>
        </div>
      )}
    </section>
  );
}

export default function MirrorChallenges({ difficulty, onDifficultyChange, score = 0, streak = 0, onResult }) {
  const [activeGame, setActiveGame] = useState('ray-master');

  function recordResult(result) {
    onResult?.({
      ...result,
      score: score + result.points,
      streak: result.correct ? streak + 1 : 0,
    });
  }

  return (
    <section className="mirror-challenges" aria-label="Spherical mirror games">
      <header className="mirror-challenges-header">
        <div><p>PHYSICS CHALLENGES</p><h2>Choose a challenge</h2></div>
        <div className="challenge-score"><strong>{score}</strong><span>points</span><strong>{streak}</strong><span>streak</span></div>
      </header>
      <label className="challenge-difficulty">
        <span>DIFFICULTY</span>
        <select value={difficulty} onChange={(event) => onDifficultyChange(event.target.value)}>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </label>
      <div className="challenge-tabs" role="tablist" aria-label="Mirror games">
        {GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            role="tab"
            aria-selected={activeGame === game.id}
            className={activeGame === game.id ? 'active' : ''}
            onClick={() => setActiveGame(game.id)}
          >
            {game.title}
          </button>
        ))}
      </div>
      {activeGame === 'ray-master' && <RayMasterGame key={difficulty} difficulty={difficulty} onResult={recordResult} />}
      {activeGame === 'mirror-detective' && <MirrorDetectiveGame onResult={recordResult} />}
      {activeGame === 'image-challenge' && <ImageChallengeGame key={difficulty} difficulty={difficulty} onResult={recordResult} />}
      {activeGame === 'catch-focus' && <CatchTheFocusGame onResult={recordResult} />}
    </section>
  );
}
