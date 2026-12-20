import React, { useEffect, useState } from "react";
import "./ChangesAroundUs.css";

const stages = [
  "A world full of changes",
  "Day and night",
  "The Earth and the Sun",
  "Explore the globe",
  "Day or night detective",
];

const observations = [
  {
    title: "Growing taller",
    detail: "You grow taller each year.",
    time: "YEARS",
    kind: "growth",
  },
  {
    title: "Leaves changing",
    detail: "Leaves fall off trees and grow again.",
    time: "REPEATS",
    kind: "leaves",
  },
  {
    title: "Flowers blooming",
    detail: "Flowers bloom, dry up and bloom again.",
    time: "REPEATS",
    kind: "flower",
  },
  {
    title: "The changing sky",
    detail: "The sky changes colour.",
    time: "A DAY",
    kind: "sky",
  },
  {
    title: "Sunrise and sunset",
    detail: "The Sun appears to rise and set every day.",
    time: "A DAY",
    kind: "sun",
  },
];

const gameQuestions = [
  {
    question: "Which side of the Earth has day?",
    options: ["The side facing the Sun", "The side away from the Sun"],
    answer: 0,
    explain: "The side receiving sunlight has day.",
  },
  {
    question: "What causes day and night?",
    options: ["The Earth rotating", "The Sun going around the Earth"],
    answer: 0,
    explain: "The Earth rotates while the Sun stays in one place.",
  },
  {
    question: "What happens when a place turns away from the Sun?",
    options: ["It becomes day", "It becomes night"],
    answer: 1,
    explain: "The side without sunlight experiences night.",
  },
  {
    question: "What does a globe represent?",
    options: ["The Sun", "The Earth"],
    answer: 1,
    explain: "A globe is a model of our Earth.",
  },
];

function SunScene() {
  return (
    <div className="cau-sky-scene">
      <div className="cau-sun">
        <span />
      </div>
      <div className="cau-hill cau-hill-back" />
      <div className="cau-hill cau-hill-front" />
      <div className="cau-scene-label">THE WORLD KEEPS CHANGING</div>
    </div>
  );
}

function EarthSimulation({ rotating, onToggle }) {
  return (
    <div className="cau-space-scene">
      <div className="cau-simulation-sun">
        <div className="cau-sun-rays" />
        <div className="cau-sun-core" />
        <span>SUN</span>
      </div>

      <div className="cau-light-beam" />

      <div className="cau-earth-wrap">
        <div className={`cau-earth ${rotating ? "is-rotating" : ""}`}>
          <div className="cau-earth-land cau-land-one" />
          <div className="cau-earth-land cau-land-two" />
          <div className="cau-earth-land cau-land-three" />
          <div className="cau-earth-equator" />
          <div className="cau-earth-day-label">DAY</div>
          <div className="cau-earth-night-label">NIGHT</div>
        </div>
        <div className="cau-earth-axis" />
      </div>

      <div className="cau-scene-caption">
        {rotating
          ? "The Earth is rotating"
          : "Select the button to rotate the Earth"}
      </div>

      <button className="cau-primary-btn" onClick={onToggle}>
        {rotating ? "Pause rotation" : "Rotate the Earth"}
      </button>
    </div>
  );
}

function GlobeFact({ onClose }) {
  return (
    <div className="cau-modal-backdrop" onClick={onClose}>
      <div
        className="cau-fact-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Do you know?"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="cau-modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <div className="cau-fact-mark">?</div>
        <span className="cau-eyebrow">DO YOU KNOW?</span>
        <h2>What is a globe?</h2>
        <div className="cau-mini-globe">
          <div className="cau-mini-land" />
        </div>
        <p>
          A globe is a model that represents our Earth. It is shaped like a
          ball, just like the real Earth.
        </p>
        <p>
          The blue part of the globe represents the seas and oceans. They cover
          about three-fourth part of the Earth. Seas are usually smaller than
          oceans and are partly enclosed by land, while oceans are vast and open
          water bodies. The remaining parts are the land masses, where we have
          all the countries.
        </p>
        <button className="cau-primary-btn" onClick={onClose}>
          Got it!
        </button>
      </div>
    </div>
  );
}

export default function ChangesAroundUs() {
  const [stage, setStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [seconds, setSeconds] = useState(25);
  const [rotating, setRotating] = useState(false);
  const [showFact, setShowFact] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const [gameIndex, setGameIndex] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [globeAnswer, setGlobeAnswer] = useState("");
  const [globeSubmitted, setGlobeSubmitted] = useState(false);

  const isLastStage = stage === stages.length - 1;
  const currentQuestion = gameQuestions[gameIndex];

  useEffect(() => {
    if (!autoPlay || isLastStage) return undefined;

    const timer = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          setStage((previous) => Math.min(previous + 1, stages.length - 1));
          return 25;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [autoPlay, isLastStage, stage]);

  useEffect(() => {
    setSeconds(25);
    setChecked(false);
    setSelectedAnswers({});
    setGlobeAnswer("");
    setGlobeSubmitted(false);
    setRotating(false);
  }, [stage]);

  function goToStage(next) {
    setStage(Math.max(0, Math.min(next, stages.length - 1)));
    setAutoPlay(false);
  }

  function chooseAnswer(index, option) {
    if (checked) return;
    setSelectedAnswers((previous) => ({ ...previous, [index]: option }));
  }

  function checkObservationAnswers() {
    setChecked(true);
  }

  function answerGame(optionIndex) {
    if (gameFinished || selectedAnswers[gameIndex] !== undefined) return;

    setSelectedAnswers((previous) => ({
      ...previous,
      [gameIndex]: optionIndex,
    }));

    if (optionIndex === currentQuestion.answer) {
      setGameScore((score) => score + 1);
    }
  }

  function nextGameQuestion() {
    if (gameIndex === gameQuestions.length - 1) {
      setGameFinished(true);
    } else {
      setGameIndex((index) => index + 1);
    }
  }

  function restartGame() {
    setGameIndex(0);
    setGameScore(0);
    setGameFinished(false);
    setSelectedAnswers({});
  }

  function resetLesson() {
    setStage(0);
    setAutoPlay(false);
    setSeconds(25);
    setRotating(false);
    setShowFact(false);
    setSelectedAnswers({});
    setChecked(false);
    setGameIndex(0);
    setGameScore(0);
    setGameFinished(false);
    setGlobeAnswer("");
    setGlobeSubmitted(false);
  }

  return (
    <div className="cau-lesson">
      <header className="cau-lesson-header">
        <div>
          <span className="cau-eyebrow">CHAPTER 09 · RHYTHMS OF NATURE</span>
          <h1>Changes Around Us</h1>
          <p>
            Notice the changes around you and discover why day changes into
            night.
          </p>
        </div>
        <div className="cau-stage-counter">
          <strong>{String(stage + 1).padStart(2, "0")}</strong>
          <span>OF {String(stages.length).padStart(2, "0")}</span>
        </div>
      </header>

      <div className="cau-progress-track">
        <div
          className="cau-progress-fill"
          style={{ width: `${((stage + 1) / stages.length) * 100}%` }}
        />
      </div>

      <nav className="cau-stage-nav" aria-label="Lesson stages">
        {stages.map((name, index) => (
          <button
            key={name}
            className={`cau-stage-pill ${index === stage ? "active" : ""} ${
              index < stage ? "completed" : ""
            }`}
            onClick={() => goToStage(index)}
          >
            <span>{index + 1}</span>
            {name}
          </button>
        ))}
      </nav>

      <div className="cau-timer-bar">
        <div className="cau-timer-copy">
          <span className="cau-timer-dot" />
          {autoPlay ? "AUTO LEARNING ON" : "SELF-PACED LEARNING"}
          <strong>{autoPlay ? `${seconds}s` : "Ready"}</strong>
        </div>
        <div className="cau-timer-actions">
          <button
            className="cau-small-btn"
            onClick={() => setAutoPlay((value) => !value)}
            disabled={isLastStage}
          >
            {autoPlay ? "Pause timer" : "Auto play"}
          </button>
          <button
            className="cau-small-btn cau-reset-btn"
            onClick={() => {
              setSeconds(25);
              setAutoPlay(false);
            }}
          >
            Reset timer
          </button>
        </div>
      </div>

      <main className="cau-stage-content" key={stage}>
        {stage === 0 && (
          <section className="cau-discovery">
            <div className="cau-section-heading">
              <span className="cau-eyebrow">DISCOVERY 01 · LOOK AROUND</span>
              <h2>Everything around us keeps changing</h2>
              <p>
                You grow taller each year. Leaves fall off trees and grow again.
                Flowers bloom, dry up and bloom again. The sky changes colour.
                The Sun appears to rise and set every day.
              </p>
            </div>

            <SunScene />

            <div className="cau-observation-area">
              <div className="cau-subheading">
                <div>
                  <span className="cau-eyebrow">OBSERVE THE CHANGES</span>
                  <h3>When do these changes happen?</h3>
                </div>
                <span className="cau-instruction">Select each observation</span>
              </div>

              <div className="cau-observation-grid">
                {observations.map((item, index) => (
                  <button
                    key={item.title}
                    className={`cau-observation-card ${
                      selectedAnswers[index] !== undefined ? "selected" : ""
                    }`}
                    onClick={() => chooseAnswer(index, 1)}
                  >
                    <div className={`cau-observation-art art-${item.kind}`}>
                      {item.kind === "growth" && (
                        <div className="cau-growing-plant">
                          <span />
                          <i />
                          <b />
                        </div>
                      )}
                      {item.kind === "leaves" && (
                        <div className="cau-leaf-scene">
                          <span />
                          <i />
                          <b />
                        </div>
                      )}
                      {item.kind === "flower" && (
                        <div className="cau-flower-scene">
                          <span />
                          <i />
                          <b />
                        </div>
                      )}
                      {item.kind === "sky" && (
                        <div className="cau-sky-art">
                          <span />
                          <i />
                        </div>
                      )}
                      {item.kind === "sun" && (
                        <div className="cau-sun-art">
                          <span />
                          <i />
                        </div>
                      )}
                    </div>
                    <span className="cau-observation-time">{item.time}</span>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                    <span className="cau-card-tick">
                      {selectedAnswers[index] !== undefined ? "✓" : "+"}
                    </span>
                  </button>
                ))}
              </div>
              <div className="cau-observation-note">
                {Object.keys(selectedAnswers).length === observations.length
                  ? "Great observing! You have explored all five changes."
                  : "Tap the observation cards as you explore them."}
              </div>
            </div>

            <div className="cau-thinking-box">
              <span className="cau-eyebrow">THINK ABOUT IT</span>
              <h3>Can you think of changes that happen at different speeds?</h3>
              <p>
                What takes years? What happens every year? What can change in
                just a few minutes or seconds?
              </p>
            </div>
          </section>
        )}

        {stage === 1 && (
          <section className="cau-discovery">
            <div className="cau-section-heading">
              <span className="cau-eyebrow">DISCOVERY 02 · DAY AND NIGHT</span>
              <h2>Why does day change into night?</h2>
              <p>
                The Sun seems to rise in the east, move across the sky and set
                in the west. But is the Sun moving?
              </p>
            </div>

            <div className="cau-day-night-scene">
              <div className="cau-day-half">
                <div className="cau-scene-sun" />
                <div className="cau-scene-hill" />
                <strong>DAY</strong>
                <span>Light falls on this side</span>
              </div>
              <div className="cau-night-half">
                <div className="cau-scene-moon" />
                <div className="cau-stars">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <i key={i} style={{ "--i": i }} />
                  ))}
                </div>
                <div className="cau-scene-hill" />
                <strong>NIGHT</strong>
                <span>This side has no sunlight</span>
              </div>
            </div>

            <div className="cau-explain-strip">
              <div className="cau-explain-icon">01</div>
              <p>
                The side of the Earth facing the Sun experiences day. The side
                away from the Sun experiences night.
              </p>
            </div>
          </section>
        )}

        {stage === 2 && (
          <section className="cau-discovery">
            <div className="cau-section-heading">
              <span className="cau-eyebrow">DISCOVERY 03 · DEMONSTRATION</span>
              <h2>Let's make day and night!</h2>
              <p>
                The torch represents the Sun. The globe represents the Earth.
                Keep the torch steady and rotate the globe.
              </p>
            </div>

            <EarthSimulation
              rotating={rotating}
              onToggle={() => setRotating((value) => !value)}
            />

            <div className="cau-steps-grid">
              <div className="cau-step-card">
                <span>STEP 01</span>
                <h3>Place the globe</h3>
                <p>
                  Place a globe on a table and flash a torch on one side of the
                  globe.
                </p>
              </div>
              <div className="cau-step-card">
                <span>STEP 02</span>
                <h3>Rotate</h3>
                <p>Slowly rotate the globe while keeping the torch steady.</p>
              </div>
              <div className="cau-step-card">
                <span>STEP 03</span>
                <h3>Observe</h3>
                <p>
                  Observe how different parts of the globe face the light as it
                  rotates.
                </p>
              </div>
            </div>

            <div className="cau-key-learning">
              <span className="cau-eyebrow">WHAT DID YOU NOTICE?</span>
              <h3>The Sun stays in one place. The Earth rotates.</h3>
              <p>
                The light makes day on one side of the globe and night on the
                other.
              </p>
            </div>
          </section>
        )}

        {stage === 3 && (
          <section className="cau-discovery">
            <div className="cau-section-heading">
              <span className="cau-eyebrow">DISCOVERY 04 · GLOBE EXPLORER</span>
              <h2>Explore our Earth</h2>
              <p>
                Look at the globe and discover the blue parts and the land
                masses.
              </p>
            </div>

            <div className="cau-globe-explorer">
              <div className="cau-large-globe">
                <div className="cau-large-land land-a" />
                <div className="cau-large-land land-b" />
                <div className="cau-large-land land-c" />
                <div className="cau-globe-shine" />
              </div>
              <div className="cau-globe-details">
                <div className="cau-globe-detail">
                  <span className="cau-detail-swatch ocean" />
                  <div>
                    <strong>Seas and oceans</strong>
                    <p>
                      The blue part represents seas and oceans. They cover about
                      three-fourth part of the Earth.
                    </p>
                  </div>
                </div>
                <div className="cau-globe-detail">
                  <span className="cau-detail-swatch land" />
                  <div>
                    <strong>Land masses</strong>
                    <p>The remaining parts are the land masses.</p>
                  </div>
                </div>
              </div>
            </div>

            <button
              className="cau-fact-trigger"
              onClick={() => setShowFact(true)}
            >
              <span className="cau-fact-question">?</span>
              <span>
                <strong>Do you know?</strong>
                <small>Discover an interesting fact about the globe</small>
              </span>
              <b>Open fact ↗</b>
            </button>

            <div className="cau-find-out">
              <span className="cau-eyebrow">FIND OUT · USE A GLOBE</span>
              <h3>Which countries will have night?</h3>
              <p>
                Study a globe. When it is day time in India, find the countries
                on the side of the Earth that is not facing the Sun.
              </p>
              <label htmlFor="cau-globe-answer">
                Write one country you find:
              </label>
              <input
                id="cau-globe-answer"
                value={globeAnswer}
                onChange={(e) => {
                  setGlobeAnswer(e.target.value);
                  setGlobeSubmitted(false);
                }}
                placeholder="Type a country name"
              />
              <button
                className="cau-primary-btn"
                onClick={() => setGlobeSubmitted(true)}
                disabled={!globeAnswer.trim()}
              >
                Save my discovery
              </button>
              {globeSubmitted && (
                <p className="cau-success-message">
                  Discovery saved! Check your answer using a globe.
                </p>
              )}
            </div>
          </section>
        )}

        {stage === 4 && (
          <section className="cau-discovery">
            <div className="cau-section-heading">
              <span className="cau-eyebrow">
                FINAL GAME · DAY-NIGHT DETECTIVE
              </span>
              <h2>Can you solve the day and night mystery?</h2>
              <p>
                Read each question and choose the correct answer. Complete all
                four questions to finish your discovery.
              </p>
            </div>

            {!gameFinished ? (
              <div className="cau-game-panel">
                <div className="cau-game-top">
                  <span>
                    QUESTION {gameIndex + 1} OF {gameQuestions.length}
                  </span>
                  <strong>SCORE: {gameScore}</strong>
                </div>
                <div className="cau-game-progress">
                  <span
                    style={{
                      width: `${((gameIndex + 1) / gameQuestions.length) * 100}%`,
                    }}
                  />
                </div>
                <div className="cau-game-orbit">
                  <div className="cau-game-sun" />
                  <div className="cau-game-earth">
                    <span />
                  </div>
                </div>
                <h3>{currentQuestion.question}</h3>
                <div className="cau-game-options">
                  {currentQuestion.options.map((option, index) => {
                    const selected = selectedAnswers[gameIndex] === index;
                    const correct = currentQuestion.answer === index;
                    const answered = selectedAnswers[gameIndex] !== undefined;

                    return (
                      <button
                        key={option}
                        className={`cau-game-option ${
                          selected ? "chosen" : ""
                        } ${answered && correct ? "correct" : ""} ${
                          answered && selected && !correct ? "incorrect" : ""
                        }`}
                        onClick={() => answerGame(index)}
                        disabled={answered}
                      >
                        <span>{String.fromCharCode(65 + index)}</span>
                        {option}
                        {answered && correct && <b>✓</b>}
                      </button>
                    );
                  })}
                </div>

                {selectedAnswers[gameIndex] !== undefined && (
                  <div className="cau-game-feedback">
                    <strong>
                      {selectedAnswers[gameIndex] === currentQuestion.answer
                        ? "Correct!"
                        : "Let's learn from this!"}
                    </strong>
                    <p>{currentQuestion.explain}</p>
                    <button
                      className="cau-primary-btn"
                      onClick={nextGameQuestion}
                    >
                      {gameIndex === gameQuestions.length - 1
                        ? "See my result"
                        : "Next question"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="cau-game-result">
                <div className="cau-result-medal">
                  <span>{gameScore}</span>
                  <small>/{gameQuestions.length}</small>
                </div>
                <span className="cau-eyebrow">MYSTERY SOLVED</span>
                <h3>
                  {gameScore === gameQuestions.length
                    ? "Excellent observation!"
                    : "Well done, nature explorer!"}
                </h3>
                <p>
                  You completed the Day-Night Detective game and explored how
                  the Earth rotates.
                </p>
                <button className="cau-primary-btn" onClick={restartGame}>
                  Play again
                </button>
              </div>
            )}

            <div className="cau-completion-note">
              <span className="cau-completion-star">✦</span>
              <div>
                <strong>Your discovery journey is complete!</strong>
                <p>
                  You explored changes around you, day and night, and the
                  rotation of the Earth.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="cau-navigation">
        <button
          className="cau-nav-btn cau-prev-btn"
          onClick={() => goToStage(stage - 1)}
          disabled={stage === 0}
        >
          ← Previous
        </button>
        <span>
          {stage + 1} / {stages.length}
        </span>
        {isLastStage ? (
          <button className="cau-nav-btn cau-next-btn" onClick={resetLesson}>
            Explore again ↻
          </button>
        ) : (
          <button
            className="cau-nav-btn cau-next-btn"
            onClick={() => goToStage(stage + 1)}
          >
            Next discovery →
          </button>
        )}
      </footer>

      {showFact && <GlobeFact onClose={() => setShowFact(false)} />}
    </div>
  );
}
