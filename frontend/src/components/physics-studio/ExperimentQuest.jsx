import React, { useEffect, useState } from 'react';
import { Check, Flame, LockKeyhole, Sparkles } from 'lucide-react';

const QUESTS = [
  { match: /atmospheric-refraction/, title: 'Atmosphere Tracker', prediction: 'A light ray enters denser lower air. It bends…', predictionChoices: ['Towards the normal', 'Away from the normal', 'Without changing direction'], predictionAnswer: 'Towards the normal', question: 'Why can a star seem higher than it really is?', choices: ['The eye traces the bent ray backward in a straight line', 'The star moves upward', 'The air reflects the whole ray'], answer: 'The eye traces the bent ray backward in a straight line', explain: 'Air bends the starlight gradually. The eye assumes the last part traveled straight, so it sees the star in a higher apparent position.', experiment: 'Change the layer contrast twice and compare the apparent-angle readout.' },
  { match: /reflection|mirror/, title: 'Mirror Match', prediction: 'A ray hits a plane mirror at 35°. What is its angle of reflection?', predictionChoices: ['35°', '55°', 'It depends on the mirror size'], predictionAnswer: '35°', question: 'Angles of incidence and reflection are measured from…', choices: ['The normal', 'The mirror surface', 'The reflected ray'], answer: 'The normal', explain: 'Both angles are measured from the normal, and the law of reflection gives equal angles.', experiment: 'Change the ray angle twice. Watch the reflected ray follow it.' },
  { match: /glass-slab|glass-slab|refraction-through-glass/, title: 'Slab Tracker', prediction: 'After crossing a parallel-sided glass slab, the ray usually…', predictionChoices: ['Emerges parallel to its first direction', 'Turns back toward the source', 'Stops inside the glass'], predictionAnswer: 'Emerges parallel to its first direction', question: 'What does the slab change even though the ray emerges parallel?', choices: ['Its sideways position', 'Its colour', 'Its frequency'], answer: 'Its sideways position', explain: 'The ray is laterally displaced as it travels through the slab, while the emergent ray stays parallel to the incident ray.', experiment: 'Change the angle or thickness twice. Compare the sideways shift.' },
  { match: /refraction|refractive-index/, title: 'Bending Light', prediction: 'Light goes from air into water. It bends…', predictionChoices: ['Towards the normal', 'Away from the normal', 'Along the surface'], predictionAnswer: 'Towards the normal', question: 'Why does the ray bend toward the normal in water?', choices: ['It slows in the denser medium', 'It speeds up in the denser medium', 'The normal pushes it'], answer: 'It slows in the denser medium', explain: 'Light travels more slowly in water than in air, so its direction changes toward the normal.', experiment: 'Try two incident angles, then change the second medium.' },
  { match: /lens/, title: 'Image Finder', prediction: 'A convex lens has an object at 2F. The image is…', predictionChoices: ['Same size and inverted', 'Larger and upright', 'Virtual and smaller'], predictionAnswer: 'Same size and inverted', question: 'Where does this image form?', choices: ['At 2F on the far side', 'Between F and the lens', 'At the object'], answer: 'At 2F on the far side', explain: 'For an object at 2F, the convex lens forms a real, inverted, same-size image at 2F on the other side.', experiment: 'Move the object to two different positions and compare each image.' },
  { match: /eye|accommodation|vision|prism|dispersion|atmosphere|scattering|sky|tyndall/, title: 'Vision Detective', prediction: 'To focus on something nearby, the eye lens becomes…', predictionChoices: ['More curved', 'Flatter', 'Unchanged'], predictionAnswer: 'More curved', question: 'What does this do to the eye lens focal length?', choices: ['Makes it shorter', 'Makes it longer', 'Does not change it'], answer: 'Makes it shorter', explain: 'A more curved eye lens has a shorter focal length, helping focus a nearby object on the retina.', experiment: 'Switch between near and far objects and compare the eye diagram.' },
  { match: /electric|circuit|resist|ohm|potential|heating|power/, title: 'Current Detective', prediction: 'At the same battery voltage, adding more resistance makes current…', predictionChoices: ['Smaller', 'Larger', 'Stay the same'], predictionAnswer: 'Smaller', question: 'Which relation explains that result?', choices: ['I = V/R', 'I = V × R', 'I = R/V'], answer: 'I = V/R', explain: 'Ohm’s law gives I = V/R. If voltage stays fixed while resistance rises, current falls.', experiment: 'Change resistance or add a component, then compare the current reading.' },
  { match: /magnet|solenoid|field|conductor|domestic/, title: 'Field Flipper', prediction: 'If the current in an electromagnet is reversed, its field direction…', predictionChoices: ['Reverses', 'Stays the same', 'Disappears forever'], predictionAnswer: 'Reverses', question: 'What can show the field direction in the model?', choices: ['A compass', 'A thermometer', 'A ruler'], answer: 'A compass', explain: 'A compass needle turns to align with the magnetic field; reversing current reverses the field direction.', experiment: 'Reverse the current once and compare the field or compass direction.' },
  { match: /.*/, title: 'Science Explorer', prediction: 'For a fair test, change…', predictionChoices: ['One condition at a time', 'Every control together', 'Nothing and guess'], predictionAnswer: 'One condition at a time', question: 'Why change one condition at a time?', choices: ['To see what caused the change', 'To finish faster', 'To make every result identical'], answer: 'To see what caused the change', explain: 'Changing one condition at a time helps connect the cause to the result.', experiment: 'Change a control twice. Notice which measurement responds.' },
];

function readCompleted(topicId) {
  try { return JSON.parse(localStorage.getItem('ebuddy.physics.quests') || '{}')[topicId] === true; } catch { return false; }
}

function saveCompleted(topicId) {
  try { const values = JSON.parse(localStorage.getItem('ebuddy.physics.quests') || '{}'); values[topicId] = true; localStorage.setItem('ebuddy.physics.quests', JSON.stringify(values)); } catch { /* progress still works for this visit */ }
}

export default function ExperimentQuest({ topicId, quest: providedQuest, onActivity, onExplored, onExploreStart, exploredCount = 0, streak = 0, onStreakChange }) {
  const quest = providedQuest || QUESTS.find((item) => item.match.test(topicId || '')) || QUESTS[QUESTS.length - 1];
  const [step, setStep] = useState(() => readCompleted(topicId) ? 3 : 0);
  const [prediction, setPrediction] = useState('');
  const [answer, setAnswer] = useState('');
  const [completed, setCompleted] = useState(() => readCompleted(topicId));

  useEffect(() => {
    setCompleted(readCompleted(topicId)); setStep(readCompleted(topicId) ? 3 : 0); setPrediction(''); setAnswer(''); onExploreStart?.(false);
  }, [topicId]);

  function choosePrediction(choice) {
    if (step !== 0) return;
    setPrediction(choice); setStep(1); onExploreStart?.(true);
  }

  function checkAnswer(choice) {
    if (completed) return;
    setAnswer(choice);
    const correct = choice === quest.answer;
    if (correct) {
      setCompleted(true); setStep(3); saveCompleted(topicId); onStreakChange?.(streak + 1);
    } else onStreakChange?.(0);
    onExploreStart?.(false);
    onActivity?.({ topicId, activityType: 'experiment-quest', correct, xpEarned: correct ? 25 : 0, elapsedTimeMs: 0, studentPrediction: choice, correctAnswer: quest.answer, question: quest.question });
  }

  return <section className={`experiment-quest ${completed ? 'quest-complete' : ''}`} aria-label={`${quest.title} experiment mission`}>
    <header className="experiment-quest-header"><div className="quest-title-icon"><Sparkles size={17}/></div><div className="quest-title"><span>EXPERIMENT MISSION</span><h3>{quest.title}</h3></div><div className="quest-streak"><Flame size={15}/><strong>{streak}</strong><small>streak</small></div><div className="quest-reward"><strong>+25</strong><small>XP</small></div></header>
    <div className="quest-progress" aria-label={`Mission stage ${completed ? 3 : step} of 3`}><span className={step >= 1 ? 'done' : ''}/><span className={step >= 2 ? 'done' : ''}/><span className={completed ? 'done' : ''}/></div>
    <div className="quest-body">
      {step === 0 && <div className="quest-step"><span className="quest-step-label">1 · PREDICT</span><p>{quest.prediction}</p><div className="quest-options">{quest.predictionChoices.map((choice) => <button key={choice} type="button" onClick={() => choosePrediction(choice)}>{choice}</button>)}</div></div>}
      {step === 1 && <div className="quest-step"><span className="quest-step-label">2 · EXPLORE {exploredCount}/2</span><p>{quest.experiment}</p><p className="quest-prediction-note">Your prediction: <strong>{prediction}</strong> · Test it with the controls above.</p><div className="quest-explore-status">{exploredCount >= 2 ? <><Check size={16}/> Nice comparison. The final question is ready.</> : <><LockKeyhole size={15}/> Change a control {2 - exploredCount} more {2 - exploredCount === 1 ? 'time' : 'times'} in the simulation.</>}</div>{exploredCount >= 2 && <button className="quest-continue" type="button" onClick={() => setStep(2)}>Continue to the final question →</button>}{onExplored && <button className="quest-report-explore" type="button" onClick={onExplored}>I made a change in PhET</button>}</div>}
      {step === 2 && <div className="quest-step"><span className="quest-step-label">3 · EXPLAIN</span><p>{quest.question}</p><div className="quest-options">{quest.choices.map((choice) => <button key={choice} type="button" disabled={Boolean(answer)} className={answer === choice ? 'chosen' : ''} onClick={() => checkAnswer(choice)}>{choice}</button>)}</div>{answer && <p className={`quest-feedback ${answer === quest.answer ? 'correct' : 'try-again'}`} role="status">{answer === quest.answer ? `Correct! +25 XP · ${quest.explain}` : `Not quite. ${quest.explain}`} {answer !== quest.answer && <button type="button" onClick={() => setAnswer('')}>Try again</button>}</p>}</div>}
      {completed && <div className="quest-finish" role="status"><span>★</span><div><strong>Mission complete{streak > 1 ? ` · ${streak} in a row` : ''}</strong><small>You predicted, tested and explained the result.</small></div><b>+25 XP</b></div>}
    </div>
  </section>;
}
