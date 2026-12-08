import React, { useState } from "react";
import RiverMap from "../components/RiverMap.jsx";
import { riverData } from "../data/riverData.js";
import RiverWally from "../components/RiverWally.jsx";
import RiverScene from "../components/RiverScene.jsx";
import useWallyNarration from "../hooks/useWallyNarration.js";

const questions = [
  {
    question: "Where does the Godavari begin?",
    options: [
      "Western Ghats at Trimbakeshwar",
      "Himalayan Mountains",
      "Bay of Bengal",
    ],
    answer: 0,
    explanation:
      "The Godavari begins at Trimbakeshwar in the Western Ghats of Maharashtra.",
  },
  {
    question: "What are the small rivers that join a larger river called?",
    options: ["Deltas", "Tributaries", "Oceans"],
    answer: 1,
    explanation:
      "Small streams and rivers that join a larger river are called tributaries.",
  },
  {
    question: "Where does the Godavari finally meet the sea?",
    options: ["Arabian Sea", "Indian Ocean", "Bay of Bengal"],
    answer: 2,
    explanation:
      "The Godavari travels 1,465 kilometres before joining the Bay of Bengal.",
  },
];

export default function RiverJourney() {
  const wallyMessage = useWallyNarration();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const question = questions[currentQuestion];

  function checkAnswer(index) {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(index);

    if (index === question.answer) {
      setScore((previous) => previous + 1);
    }
  }

  function nextQuestion() {
    if (currentQuestion === questions.length - 1) {
      setCompleted(true);
      return;
    }

    setCurrentQuestion((previous) => previous + 1);
    setSelectedAnswer(null);
  }

  function restartQuiz() {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setCompleted(false);
  }

  return (
    <div className="river-journey">
      <RiverScene />
      <RiverWally message={wallyMessage} />
      <section className="river-fact-strip" data-wally-section="facts">
        {/* Origin card */}
        <div className="river-fact-card river-origin-card">
          <div className="river-fact-image river-origin-image">
            <span>⛰️</span>
            <span className="river-image-decoration">☁️</span>
          </div>

          <div className="river-fact-content">
            <span className="river-fact-label">MY JOURNEY BEGINS</span>
            <strong>Trimbakeshwar</strong>
            <p>Western Ghats, Maharashtra</p>
            <small>Every great river has a beginning!</small>
          </div>
        </div>

        {/* Distance card */}
        <div className="river-fact-card river-distance-card">
          <div className="river-fact-image river-distance-image">
            <span>🌊</span>
            <span className="river-image-decoration">💧</span>
          </div>

          <div className="river-fact-content">
            <span className="river-fact-label">MY AMAZING JOURNEY</span>
            <strong>1,465 kilometres</strong>
            <p>That's how far I travel!</p>
            <small>I become wider and stronger along the way.</small>
          </div>
        </div>

        {/* Destination card */}
        <div className="river-fact-card river-destination-card">
          <div className="river-fact-image river-destination-image">
            <span>🐚</span>
            <span className="river-image-decoration">🐠</span>
          </div>

          <div className="river-fact-content">
            <span className="river-fact-label">WHERE I MEET THE SEA</span>
            <strong>Bay of Bengal</strong>
            <p>My river journey reaches the sea.</p>
            <small>What an incredible adventure!</small>
          </div>
        </div>
      </section>

      <section
        className="river-learning-card"
        data-wally-section="river-growth"
      >
        <span className="river-eyebrow">DISCOVER</span>
        <h2>How does a river grow?</h2>
        <p>
          The Godavari begins as a small stream. As it travels across the land,
          rainwater and other small streams join it. This makes the river wider
          and stronger.
        </p>

        <div className="river-concept-flow">
          <div className="river-concept-card river-stream-card">
            <div className="river-concept-image">
              <span>💧</span>
              <span className="concept-sparkle"></span>
            </div>
            <span className="river-concept-step">STEP 01</span>
            <strong>Small stream</strong>
            <small>Where the journey begins</small>
          </div>

          <span className="river-flow-arrow">➜</span>

          <div className="river-concept-card river-tributary-card">
            <div className="river-concept-image">
              <span>💦</span>
              <span className="concept-sparkle"></span>
            </div>
            <span className="river-concept-step">STEP 02</span>
            <strong>Tributaries join</strong>
            <small>More water flows in</small>
          </div>

          <span className="river-flow-arrow">➜</span>

          <div className="river-concept-card river-larger-card">
            <div className="river-concept-image">
              <span>🌊</span>
              <span className="concept-sparkle"></span>
            </div>
            <span className="river-concept-step">STEP 03</span>
            <strong>Larger river</strong>
            <small>Wider and stronger</small>
          </div>
        </div>

        <div className="river-highlight">
          <strong>Remember this!</strong>
          <p>
            Small streams and rivers that join a larger river are called{" "}
            <b>tributaries</b>.
          </p>
        </div>
      </section>

      <RiverMap />

      <section
        className="river-knowledge-check"
        data-wally-section="river-quiz"
      >
        <div className="river-quiz-heading">
          <span className="river-eyebrow">TIME TO CHECK</span>
          <h2>Wally's River Explorer Quiz 🧠</h2>
          <p>Let's see what you discovered!</p>
        </div>

        {!completed ? (
          <div className="river-question-card">
            <div className="river-question-progress">
              Question {currentQuestion + 1} of {questions.length}
            </div>

            <h3>{question.question}</h3>

            <div className="river-options">
              {question.options.map((option, index) => (
                <button
                  key={option}
                  className={`river-option ${
                    selectedAnswer === index
                      ? index === question.answer
                        ? "correct"
                        : "incorrect"
                      : ""
                  } ${
                    selectedAnswer !== null && index === question.answer
                      ? "correct"
                      : ""
                  }`}
                  onClick={() => checkAnswer(index)}
                  disabled={selectedAnswer !== null}
                >
                  {option}
                </button>
              ))}
            </div>

            {selectedAnswer !== null && (
              <div className="river-answer-feedback">
                <strong>
                  {selectedAnswer === question.answer
                    ? "🎉 Correct!"
                    : "Not quite! Let's learn."}
                </strong>
                <p>{question.explanation}</p>
                <button onClick={nextQuestion}>
                  {currentQuestion === questions.length - 1
                    ? "See my score"
                    : "Next question →"}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="river-quiz-result">
            <div className="river-result-icon">🏆</div>
            <h3>Wonderful exploring!</h3>
            <p>
              You got {score} out of {questions.length} questions correct.
            </p>
            <button onClick={restartQuiz}>Try again</button>
          </div>
        )}
      </section>
    </div>
  );
}
