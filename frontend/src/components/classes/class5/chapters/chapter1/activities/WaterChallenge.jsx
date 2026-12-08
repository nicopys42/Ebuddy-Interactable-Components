
import React, { useState } from "react";
import { RotateCcw, ArrowLeft, Check, Droplets, Trophy } from "lucide-react";
import Wally from "../../../components/Wally.jsx";
import "./WaterChallenge.css";

const PAIRS = [
  {
    id: "ocean",
    question: "Ocean water",
    answer: "Not fit for drinking",
    emoji: "🌊",
    answerEmoji: "🚫",
    explanation:
      "Excellent! Ocean water contains salt, so it is not suitable for drinking directly.",
  },
  {
    id: "snow",
    question: "Snow",
    answer: "Solid form of water",
    emoji: "❄️",
    answerEmoji: "🧊",
    explanation:
      "Wonderful! Snow is frozen water. It is the solid form of water.",
  },
  {
    id: "steam",
    question: "Steam",
    answer: "Vapour form of water",
    emoji: "♨️",
    answerEmoji: "☁️",
    explanation:
      "That's right! Steam is water in its vapour form.",
  },
  {
    id: "rainwater",
    question: "Rainwater",
    answer: "Freshwater",
    emoji: "🌧️",
    answerEmoji: "💧",
    explanation:
      "Correct! Rainwater is freshwater and an important source of water.",
  },
];

const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

export default function WaterChallenge({ onBack }) {
  const [answers, setAnswers] = useState(() => shuffle(PAIRS));
  const [matched, setMatched] = useState([]);
  const [selected, setSelected] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [feedback, setFeedback] = useState(
    "Let's match the water pairs! Choose a card or drag it to its matching answer."
  );
  const [feedbackType, setFeedbackType] = useState("info");
  const [mistakes, setMistakes] = useState(0);

  const completed = matched.length === PAIRS.length;
  const score = matched.length * 10;

  function tryMatch(questionId, answerId) {
    if (matched.includes(questionId) || matched.includes(answerId)) return;

    if (questionId === answerId) {
      const pair = PAIRS.find((item) => item.id === questionId);

      setMatched((previous) => [...previous, questionId]);
      setSelected(null);
      setFeedback(pair.explanation);
      setFeedbackType("success");
    } else {
      setMistakes((previous) => previous + 1);
      setSelected(null);
      setFeedback(
        "Not quite! Try again. Think about the form or type of water."
      );
      setFeedbackType("error");
    }
  }

  function chooseQuestion(id) {
    if (matched.includes(id)) return;
    setSelected(id);
    setFeedback("Now choose the matching answer on the right!");
    setFeedbackType("info");
  }

  function chooseAnswer(id) {
    if (matched.includes(id)) return;

    if (!selected) {
      setFeedback("First choose a water card from the left side.");
      setFeedbackType("info");
      return;
    }

    tryMatch(selected, id);
  }

  function handleDrop(answerId) {
    if (!dragged) return;
    tryMatch(dragged, answerId);
    setDragged(null);
  }

  function restartGame() {
    setAnswers(shuffle(PAIRS));
    setMatched([]);
    setSelected(null);
    setDragged(null);
    setMistakes(0);
    setFeedback("Let's try again! Match all four pairs.");
    setFeedbackType("info");
  }

  return (
    <div className="wc-container">
      <div className="wc-header">
        <button className="wc-back-button" onClick={onBack}>
          <ArrowLeft size={16} /> Back to celebration
        </button>

        <span className="wc-label">WALLY'S WATER CHALLENGE</span>
        <h2>Match the Water Pairs! 💧</h2>
        <p>Can you match all four correctly?</p>
      </div>

      <div className="wc-progress">
        <div className="wc-progress-info">
          <strong>Matching progress</strong>
          <span>{matched.length} / 4 pairs</span>
        </div>
        <div className="wc-progress-track">
          <div
            className="wc-progress-fill"
            style={{ width: `${(matched.length / 4) * 100}%` }}
          />
        </div>
      </div>

      {!completed ? (
        <>
          <div className="wc-instruction">
            <span>👆</span>
            <p>
              Drag a card to its matching answer, or tap one card on
              each side to connect them.
            </p>
          </div>

          <div className="wc-match-board">
            <div className="wc-column">
              <h3>WATER ITEMS</h3>
              {PAIRS.map((pair) => {
                const isMatched = matched.includes(pair.id);

                return (
                  <button
                    key={pair.id}
                    className={`wc-card wc-question-card ${
                      selected === pair.id ? "selected" : ""
                    } ${isMatched ? "matched" : ""}`}
                    draggable={!isMatched}
                    onClick={() => chooseQuestion(pair.id)}
                    onDragStart={() => setDragged(pair.id)}
                    onDragEnd={() => setDragged(null)}
                    disabled={isMatched}
                  >
                    <span className="wc-card-emoji">{pair.emoji}</span>
                    <strong>{pair.question}</strong>
                    {isMatched && <Check size={18} />}
                  </button>
                );
              })}
            </div>

            <div className="wc-column">
              <h3>MATCH THE FOLLOWING</h3>
              {answers.map((pair) => {
                const isMatched = matched.includes(pair.id);

                return (
                  <button
                    key={pair.id}
                    className={`wc-card wc-answer-card ${
                      isMatched ? "matched" : ""
                    }`}
                    onClick={() => chooseAnswer(pair.id)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => handleDrop(pair.id)}
                    disabled={isMatched}
                  >
                    <span className="wc-card-emoji">
                      {pair.answerEmoji}
                    </span>
                    <strong>{pair.answer}</strong>
                    {isMatched && <Check size={18} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`wc-feedback ${feedbackType}`}>
            <div className="wc-wally-avatar">
              <Wally />
            </div>
            <div>
              <strong>Wally says:</strong>
              <p>{feedback}</p>
            </div>
          </div>

          <div className="wc-score-row">
            <span><Droplets size={16} /> Water drops earned: {score}</span>
            <span>Attempts: {matched.length + mistakes}</span>
          </div>
        </>
      ) : (
        <div className="wc-complete">
          <div className="wc-trophy"><Trophy size={48} /></div>
          <span className="wc-label">CHALLENGE COMPLETED</span>
          <h2>You did it! Water expert! 🎉</h2>
          <p>
            You matched all four pairs. Wally is so proud of you!
          </p>
          <div className="wc-final-score">
            <strong>{score} / 40</strong>
            <span>Water drops earned</span>
          </div>
          <p className="wc-mistakes">
            Incorrect attempts: {mistakes}
          </p>
          <button className="wc-primary-button" onClick={restartGame}>
            <RotateCcw size={16} /> Play again
          </button>
          <button className="wc-secondary-button" onClick={onBack}>
            Return to lesson celebration
          </button>
        </div>
      )}
    </div>
  );
}
