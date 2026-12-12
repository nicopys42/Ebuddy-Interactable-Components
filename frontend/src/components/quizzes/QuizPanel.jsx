import React, { useState } from 'react';
import { CheckCircle2, CircleHelp } from 'lucide-react';

export default function QuizPanel({ quiz, previousAttempt, onSubmit }) {
  const [selectedAnswer, setSelectedAnswer] = useState(previousAttempt?.selectedAnswer || '');
  const [attemptResult, setAttemptResult] = useState(previousAttempt || null);
  const submitted = Boolean(attemptResult);

  function handleSubmit(event) {
    event.preventDefault();
    if (!selectedAnswer || submitted) return;
    setAttemptResult({
      selectedAnswer,
      correct: selectedAnswer === quiz.correctAnswer,
    });
    onSubmit(quiz, selectedAnswer);
  }

  const isCorrect = attemptResult?.correct;

  return (
    <section className="quiz-panel" aria-labelledby="quiz-title">
      <header className="quiz-panel-header">
        <div>
          <p>CHECK YOUR UNDERSTANDING · NCERT p. {quiz.ncertPages.join(', ')}</p>
          <h2 id="quiz-title"><CircleHelp size={17} /> Quick check</h2>
        </div>
        {attemptResult?.correct && <CheckCircle2 size={18} aria-label="Topic completed" />}
      </header>
      <p className="quiz-question">{quiz.question}</p>
      <form onSubmit={handleSubmit}>
        <fieldset disabled={submitted}>
          <legend className="visually-hidden">Choose an answer</legend>
          {quiz.options.map((option) => (
            <label className="quiz-option" key={option}>
              <input
                type="radio"
                name={quiz.quizId}
                value={option}
                checked={selectedAnswer === option}
                onChange={() => setSelectedAnswer(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
        {!submitted ? (
          <button type="submit" className="quiz-submit" disabled={!selectedAnswer}>
            Submit answer
          </button>
        ) : (
          <div className={`quiz-feedback ${isCorrect ? 'correct' : 'incorrect'}`} role="status">
            <strong>{isCorrect ? 'Correct' : 'Not quite'}</strong>
            <p>{quiz.explanation}</p>
            {!isCorrect && <p>Correct answer: {quiz.correctAnswer}</p>}
            {!isCorrect && (
              <button
                type="button"
                className="quiz-retry"
                onClick={() => {
                  setSelectedAnswer('');
                  setAttemptResult(null);
                }}
              >
                Try again
              </button>
            )}
          </div>
        )}
      </form>
    </section>
  );
}
