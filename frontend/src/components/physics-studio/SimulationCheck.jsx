import React, { useRef, useState } from 'react';
import '../class10_science/physics/OpticsLabs.css';

export default function SimulationCheck({ topicId, question, choices, answer, explanation, onActivity, xp = 10 }) {
  const [selected, setSelected] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const startedAt = useRef(Date.now());

  function submit() {
    if (!selected || submitted) return;
    const correct = selected === answer;
    setResult(correct);
    setSubmitted(true);
    onActivity?.({
      topicId,
      activityType: 'simulation-check',
      correct,
      xpEarned: correct ? xp : 0,
      elapsedTimeMs: Math.max(0, Date.now() - startedAt.current),
      studentPrediction: selected,
      correctAnswer: answer,
      question,
    });
  }

  function nextCheck() {
    setSelected('');
    setSubmitted(false);
    setResult(null);
    startedAt.current = Date.now();
  }

  return <section className="simulation-check" aria-label="Quick understanding check">
    <div><span className="simulation-check-kicker">QUICK CHECK</span><h3>{question}</h3></div>
    <div className="simulation-check-choices" role="group" aria-label="Choose an answer">
      {choices.map((choice) => <button key={choice.value} type="button" disabled={submitted} className={`${selected === choice.value ? 'selected' : ''} ${submitted && choice.value === answer ? 'correct-answer' : ''}`} aria-pressed={selected === choice.value} onClick={() => setSelected(choice.value)}>{choice.label}</button>)}
    </div>
    {submitted ? <div className={`simulation-check-feedback ${result ? 'is-correct' : 'is-incorrect'}`} role="status"><span>{result ? `Correct · +${xp} XP` : 'Not quite · 0 XP'}</span><p>{explanation}</p><button type="button" onClick={nextCheck}>Try again</button></div> : <button className="simulation-check-submit" type="button" disabled={!selected} onClick={submit}>Check answer</button>}
  </section>;
}
