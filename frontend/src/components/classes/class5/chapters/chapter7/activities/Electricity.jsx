import React, { useEffect, useState } from "react";
import "./Electricity.css";

const devices = [
  {
    name: "Fan",
    effect: "Movement",
    detail: "A fan moves air around the room.",
    visual: "fan",
  },
  {
    name: "Bulb",
    effect: "Light",
    detail: "A bulb produces light to brighten a room.",
    visual: "bulb",
  },
  {
    name: "Television",
    effect: "Sound",
    detail: "A television produces sound.",
    visual: "tv",
  },
  {
    name: "Iron",
    effect: "Heat",
    detail: "An electric iron produces heat.",
    visual: "iron",
  },
  {
    name: "Refrigerator",
    effect: "Cooling",
    detail: "A refrigerator keeps food cool.",
    visual: "fridge",
  },
];

const stages = [
  "Welcome",
  "Electricity around us",
  "What electricity does",
  "A day without electricity",
  "Electricity in industries",
  "Energy efficiency",
  "Electricity safety",
  "Final challenge",
];

const safetyQuestions = [
  {
    scene: "You notice a broken electric wire near your street.",
    options: [
      "Go closer and look",
      "Stay away and tell an adult",
      "Touch it carefully",
    ],
    answer: 1,
    explanation: "Stay away from broken wires and immediately inform an adult.",
  },
  {
    scene: "You want to put a pen inside an electric socket.",
    options: [
      "Try it carefully",
      "Ask a friend to try",
      "Never put anything into a socket",
    ],
    answer: 2,
    explanation: "Never put fingers, pens or sticks into electrical sockets.",
  },
  {
    scene: "You see children playing near a transformer.",
    options: [
      "Join them",
      "Stay away and tell an adult",
      "Touch the electric box",
    ],
    answer: 1,
    explanation: "Never play near electric boxes or transformers.",
  },
  {
    scene: "An electrical appliance looks damaged while plugged in.",
    options: [
      "Try to repair it",
      "Keep using it",
      "Stay away and tell an adult",
    ],
    answer: 2,
    explanation: "Never try to fix an unsafe electrical appliance yourself.",
  },
];

const effects = [
  { effect: "Movement", example: "Fan", hint: "It makes the air move." },
  { effect: "Light", example: "Bulb", hint: "It brightens a dark room." },
  {
    effect: "Sound",
    example: "Television",
    hint: "It lets us hear programmes.",
  },
  { effect: "Heat", example: "Electric iron", hint: "It becomes hot." },
  { effect: "Cooling", example: "Refrigerator", hint: "It keeps food cool." },
];

export default function Electricity() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(9);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [selectedEffect, setSelectedEffect] = useState(null);
  const [blackoutAnswer, setBlackoutAnswer] = useState("");
  const [showBlackoutResult, setShowBlackoutResult] = useState(false);
  const [showKnow, setShowKnow] = useState(false);
  const [safetyIndex, setSafetyIndex] = useState(0);
  const [safetyChoice, setSafetyChoice] = useState(null);
  const [safetyDone, setSafetyDone] = useState(0);
  const [gameIndex, setGameIndex] = useState(0);
  const [gameChoice, setGameChoice] = useState(null);
  const [gameScore, setGameScore] = useState(0);
  const [visitedDevices, setVisitedDevices] = useState([]);
  const [completed, setCompleted] = useState(false);
  const handlePrevious = () => {
    setStage((previous) => Math.max(0, previous - 1));
    setSeconds(9);
  };
  const questionStages = [2, 3, 6, 7];
  const isPaused =
    questionStages.includes(stage) &&
    (stage === 2
      ? !selectedEffect
      : stage === 3
        ? !showBlackoutResult
        : stage === 6
          ? safetyChoice === null
          : gameChoice === null);

  useEffect(() => {
    if (stage === 0 || stage === 1 || stage === 4 || stage === 5) {
      setSeconds(9);
      const timer = setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) {
            clearInterval(timer);
            setStage((current) => Math.min(current + 1, 7));
            return 9;
          }
          return s - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [stage]);

  function nextStage() {
    setStage((s) => Math.min(s + 1, 7));
    setSeconds(9);
  }

  function chooseDevice(index) {
    setSelectedDevice(index);
    setVisitedDevices((old) => (old.includes(index) ? old : [...old, index]));
  }

  function chooseEffect(effect) {
    setSelectedEffect(effect);
  }

  function answerSafety(index) {
    if (safetyChoice !== null) return;
    setSafetyChoice(index);
    if (index === safetyQuestions[safetyIndex].answer) {
      setSafetyDone((n) => n + 1);
    }
  }

  function nextSafety() {
    if (safetyIndex < safetyQuestions.length - 1) {
      setSafetyIndex((n) => n + 1);
      setSafetyChoice(null);
    } else {
      nextStage();
    }
  }

  const gameQuestions = [
    {
      q: "Which device uses electricity to produce light?",
      options: ["Fan", "Bulb", "Refrigerator"],
      answer: 1,
      why: "A bulb uses electricity to produce light.",
    },
    {
      q: "Which device uses electricity for cooling?",
      options: ["Refrigerator", "Iron", "Television"],
      answer: 0,
      why: "A refrigerator uses electricity to keep food cool.",
    },
    {
      q: "Which of these uses electricity to produce movement?",
      options: ["Fan", "Bulb", "Book"],
      answer: 0,
      why: "The fan uses electricity to move its blades and air.",
    },
    {
      q: "What should you do if you see a fallen electric wire?",
      options: ["Stay away and tell an adult", "Pick it up", "Play near it"],
      answer: 0,
      why: "Always stay away from fallen wires and inform an adult.",
    },
  ];

  function answerGame(index) {
    if (gameChoice !== null) return;
    setGameChoice(index);
    if (index === gameQuestions[gameIndex].answer) {
      setGameScore((s) => s + 1);
    }
  }

  function nextGame() {
    if (gameIndex < gameQuestions.length - 1) {
      setGameIndex((n) => n + 1);
      setGameChoice(null);
    } else {
      setCompleted(true);
    }
  }

  const currentSafety = safetyQuestions[safetyIndex];
  const currentGame = gameQuestions[gameIndex];

  return (
    <div className="electricity">
      <header className="el-hero">
        <div className="el-hero-copy">
          <span className="el-kicker">
            CHAPTER 7 · ENERGY — HOW THINGS WORK
          </span>
          <h1>Electricity</h1>
          <p>Discover how electricity makes the things around us work!</p>
          <div className="el-hero-meta">
            <span>LEARN</span>
            <i />
            <span>EXPLORE</span>
            <i />
            <span>PLAY</span>
          </div>
        </div>
        <div className="el-power-scene" aria-hidden="true">
          <div className="el-sun-glow" />
          <div className="el-power-line" />
          <div className="el-power-bolt">⚡</div>
          <div className="el-city">
            <span />
            <span />
            <span />
          </div>
          <div className="el-ground" />
        </div>
      </header>

      <div className="el-progress">
        <div className="el-progress-top">
          <span>YOUR LEARNING JOURNEY</span>
          <strong>
            {stage + 1} / {stages.length}
          </strong>
        </div>
        <div className="el-progress-track">
          <div style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
        </div>
        <div className="el-stage-label">{stages[stage]}</div>
      </div>

      {stage === 0 && (
        <section className="el-panel el-welcome">
          <div className="el-welcome-art">
            <div className="el-room">
              <div className="el-room-window">
                <span />
              </div>
              <div className="el-room-lamp">
                <i />
              </div>
              <div className="el-room-fan">
                <i />
                <i />
                <i />
              </div>
              <div className="el-room-table" />
              <div className="el-room-bulb">
                <i />
              </div>
            </div>
            <div className="el-floating-label">POWERING OUR WORLD</div>
          </div>
          <div className="el-panel-copy">
            <span className="el-eyebrow">LET'S BEGIN</span>
            <h2>What makes things work?</h2>
            <p>
              Look around your home or classroom. A fan, a television and a bulb
              all need electricity to work.
            </p>
            <p>
              Electricity makes our daily lives easier. Let's discover what it
              can do!
            </p>
            <button
              className="previous-btn"
              onClick={handlePrevious}
              disabled={stage === 0}
            >
              ← Previous
            </button>
            <div className="el-auto-note">
              <span className="el-pulse" /> Moving to the next discovery in{" "}
              {seconds}s
            </div>
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="el-panel">
          <div className="el-section-heading">
            <span className="el-eyebrow">EXPLORE YOUR SURROUNDINGS</span>
            <h2>Electricity is all around us!</h2>
            <p>
              Select each device to discover what it does. Explore all five!
            </p>
          </div>
          <div className="el-device-grid">
            {devices.map((device, index) => (
              <button
                className={`el-device-card ${selectedDevice === index ? "active" : ""} ${visitedDevices.includes(index) ? "visited" : ""}`}
                key={device.name}
                onClick={() => chooseDevice(index)}
              >
                <div className={`el-device-art ${device.visual}`}>
                  {device.visual === "fan" && (
                    <div className="el-fan-visual">
                      <i />
                      <i />
                      <i />
                      <b />
                    </div>
                  )}
                  {device.visual === "bulb" && (
                    <div className="el-bulb-visual">
                      <i />
                    </div>
                  )}
                  {device.visual === "tv" && (
                    <div className="el-tv-visual">
                      <i />
                    </div>
                  )}
                  {device.visual === "iron" && (
                    <div className="el-iron-visual">
                      <i />
                    </div>
                  )}
                  {device.visual === "fridge" && (
                    <div className="el-fridge-visual">
                      <i />
                      <i />
                    </div>
                  )}
                </div>
                <strong>{device.name}</strong>
                <span>
                  {visitedDevices.includes(index)
                    ? "DISCOVERED"
                    : "TAP TO EXPLORE"}
                </span>
              </button>
            ))}
          </div>
          {selectedDevice !== null && (
            <div className="el-discovery">
              <div className="el-discovery-icon">✦</div>
              <div>
                <strong>
                  {devices[selectedDevice].name} uses electricity for{" "}
                  {devices[selectedDevice].effect.toLowerCase()}.
                </strong>
                <p>{devices[selectedDevice].detail}</p>
              </div>
            </div>
          )}
          <div className="el-footer-action">
            <span>{visitedDevices.length} of 5 devices explored</span>
            <button disabled={visitedDevices.length < 5} onClick={nextStage}>
              Continue <b>→</b>
            </button>
          </div>
          <button
            className="previous-btn"
            onClick={handlePrevious}
            disabled={stage === 0}
          >
            ← Previous
          </button>
          <div className="el-auto-note">
            Explore every device to unlock the next stage.
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="el-panel">
          <div className="el-section-heading">
            <span className="el-eyebrow">DISCOVER THE FIVE EFFECTS</span>
            <h2>What can electricity do?</h2>
            <p>
              Electricity can be used for movement, sound, heat, light and
              cooling.
            </p>
          </div>
          <div className="el-effects">
            {effects.map((item) => (
              <button
                key={item.effect}
                className={`el-effect ${selectedEffect === item.effect ? "chosen" : ""}`}
                onClick={() => chooseEffect(item.effect)}
              >
                <span className={`el-effect-art ${item.effect.toLowerCase()}`}>
                  {item.effect === "Movement" && <i className="el-mini-fan" />}
                  {item.effect === "Light" && <i className="el-mini-bulb" />}
                  {item.effect === "Sound" && <i className="el-sound-waves" />}
                  {item.effect === "Heat" && <i className="el-heat-lines" />}
                  {item.effect === "Cooling" && (
                    <i className="el-snowflake">✳</i>
                  )}
                </span>
                <strong>{item.effect}</strong>
                <small>{item.example}</small>
              </button>
            ))}
          </div>
          {selectedEffect && (
            <div className="el-discovery">
              <strong>{selectedEffect}</strong>
              <p>{effects.find((e) => e.effect === selectedEffect).hint}</p>
            </div>
          )}
          <div className="el-footer-action">
            <span>
              {selectedEffect
                ? "Great discovery!"
                : "Choose an effect to continue."}
            </span>
            <button disabled={!selectedEffect} onClick={nextStage}>
              Continue <b>→</b>
            </button>
          </div>
          <button
            className="previous-btn"
            onClick={handlePrevious}
            disabled={stage === 0}
          >
            ← Previous
          </button>
        </section>
      )}

      {stage === 3 && (
        <section className="el-panel el-blackout">
          <div className="el-blackout-art">
            <div className="el-dark-window">
              <span />
            </div>
            <div className="el-dark-house">
              <div className="el-dark-roof" />
              <div className="el-dark-door" />
              <div className="el-dark-window-small" />
            </div>
            <div className="el-blackout-moon" />
            <div className="el-blackout-stars">✦　·　✦</div>
          </div>
          <div className="el-section-heading">
            <span className="el-eyebrow">THINK AND IMAGINE</span>
            <h2>A day without electricity!</h2>
            <p>
              What would your day be like if there was no electricity at all?
            </p>
          </div>
          <div className="el-choice-list">
            {[
              "Some everyday activities would become difficult.",
              "Nothing in our lives would change.",
              "All machines would continue working normally.",
            ].map((answer, i) => (
              <button
                key={answer}
                className={blackoutAnswer === String(i) ? "selected" : ""}
                onClick={() => {
                  setBlackoutAnswer(String(i));
                  setShowBlackoutResult(true);
                }}
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {answer}
              </button>
            ))}
          </div>
          {showBlackoutResult && (
            <div className="el-feedback">
              <strong>
                {blackoutAnswer === "0"
                  ? "That's right!"
                  : "Good try! Think about it again."}
              </strong>
              <p>
                Electricity helps our homes, schools and industries. Without it,
                many everyday activities would become difficult.
              </p>
              <button onClick={nextStage}>Continue learning →</button>
              <button
                className="previous-btn"
                onClick={handlePrevious}
                disabled={stage === 0}
              >
                ← Previous
              </button>
            </div>
          )}
        </section>
      )}

      {stage === 4 && (
        <section className="el-panel el-industry">
          <div className="el-industry-art">
            <div className="el-factory-sun" />
            <div className="el-factory">
              <div className="el-chimney">
                <i />
              </div>
              <div className="el-factory-roof" />
              <div className="el-factory-body">
                <span />
                <span />
                <span />
              </div>
              <div className="el-conveyor">
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="el-factory-smoke">
              <i />
              <i />
              <i />
            </div>
          </div>
          <div className="el-panel-copy">
            <span className="el-eyebrow">BEYOND OUR HOMES</span>
            <h2>Electricity powers industries too!</h2>
            <p>
              Homes and schools are not the only places that use electricity.
              Many industries use electricity to run machines.
            </p>
            <p>These machines help produce things we need, such as:</p>
            <div className="el-product-chips">
              <span>Clothes</span>
              <span>Toys</span>
              <span>Books</span>
              <span>Food</span>
              <span>Scooters</span>
              <span>Cars</span>
            </div>
            <button
              className="previous-btn"
              onClick={handlePrevious}
              disabled={stage === 0}
            >
              ← Previous
            </button>
            <div className="el-auto-note">
              <span className="el-pulse" /> Next discovery in {seconds}s
            </div>
          </div>
        </section>
      )}

      {stage === 5 && (
        <section className="el-panel el-efficiency">
          <div className="el-section-heading">
            <span className="el-eyebrow">DO YOU KNOW?</span>
            <h2>Can we use electricity wisely?</h2>
            <p>
              Yes! Energy efficiency means using less energy to do the same
              work. This helps save resources and reduce waste.
            </p>
          </div>
          <div className="el-bulb-comparison">
            <div className="el-bulb-card old">
              <div className="el-compare-bulb">
                <i />
              </div>
              <strong>Traditional bulb</strong>
              <span>Uses more electricity</span>
            </div>
            <div className="el-compare-arrow">→</div>
            <div className="el-bulb-card led">
              <div className="el-compare-bulb">
                <i />
              </div>
              <strong>LED bulb</strong>
              <span>Same light, less electricity</span>
            </div>
          </div>
          <div className="el-fact-strip">
            <span className="el-fact-icon">★</span>
            <p>
              LED bulbs give the same amount of light while using less
              electricity than incandescent or fluorescent bulbs.
            </p>
          </div>
          <button className="el-know-button" onClick={() => setShowKnow(true)}>
            Read the textbook fact <span>↗</span>
          </button>
          <div className="el-auto-note">
            <span className="el-pulse" /> Next stage in {seconds}s
          </div>
        </section>
      )}

      {stage === 6 && (
        <section className="el-panel el-safety">
          <div className="el-section-heading">
            <span className="el-eyebrow">SAFETY MISSION</span>
            <h2>Be smart. Stay safe around electricity!</h2>
            <p>Read each situation and choose the safest action.</p>
          </div>
          <div className="el-safety-layout">
            <div className="el-safety-art">
              <div className="el-warning-sign">
                <span>!</span>
              </div>
              <div className="el-socket">
                <i />
              </div>
              <div className="el-safety-wire" />
              <div className="el-safety-caption">SAFETY FIRST</div>
            </div>
            <div className="el-safety-question">
              <div className="el-question-count">
                SITUATION {safetyIndex + 1} OF {safetyQuestions.length}
              </div>
              <h3>{currentSafety.scene}</h3>
              <div className="el-choice-list">
                {currentSafety.options.map((option, i) => (
                  <button
                    key={option}
                    disabled={safetyChoice !== null}
                    className={safetyChoice === i ? "selected" : ""}
                    onClick={() => answerSafety(i)}
                  >
                    <span>{String.fromCharCode(65 + i)}</span>
                    {option}
                  </button>
                ))}
              </div>
              {safetyChoice !== null && (
                <div
                  className={`el-feedback ${safetyChoice === currentSafety.answer ? "correct" : "try-again"}`}
                >
                  <strong>
                    {safetyChoice === currentSafety.answer
                      ? "Excellent safe choice!"
                      : "Let's remember the safety rule."}
                  </strong>
                  <p>{currentSafety.explanation}</p>
                  <button onClick={nextSafety}>
                    {safetyIndex === safetyQuestions.length - 1
                      ? "Finish safety mission →"
                      : "Next situation →"}
                  </button>
                </div>
              )}
              <div className="el-safety-score">
                Safe choices: {safetyDone} / {safetyQuestions.length}
              </div>
            </div>
          </div>
        </section>
      )}

      {stage === 7 && (
        <section className="el-panel el-game">
          {!completed ? (
            <>
              <div className="el-game-top">
                <span className="el-eyebrow">FINAL GAME</span>
                <span className="el-game-count">
                  CHALLENGE {gameIndex + 1} / {gameQuestions.length}
                </span>
              </div>
              <h2>Power Smart Challenge!</h2>
              <p>Choose the correct answer to power up your knowledge.</p>
              <div className="el-power-meter">
                <div
                  style={{
                    width: `${(gameIndex / gameQuestions.length) * 100}%`,
                  }}
                />
              </div>
              <div className="el-game-question">
                <span>QUESTION {gameIndex + 1}</span>
                <h3>{currentGame.q}</h3>
                <div className="el-choice-list">
                  {currentGame.options.map((option, i) => (
                    <button
                      key={option}
                      disabled={gameChoice !== null}
                      className={gameChoice === i ? "selected" : ""}
                      onClick={() => answerGame(i)}
                    >
                      <span>{String.fromCharCode(65 + i)}</span>
                      {option}
                    </button>
                  ))}
                </div>
                {gameChoice !== null && (
                  <div className="el-feedback">
                    <strong>
                      {gameChoice === currentGame.answer
                        ? "Power up! Correct answer!"
                        : "Nice try! Learn and try again."}
                    </strong>
                    <p>{currentGame.why}</p>
                    <button onClick={nextGame}>
                      {gameIndex === gameQuestions.length - 1
                        ? "See my result →"
                        : "Next question →"}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="el-complete">
              <div className="el-complete-sun">
                <i />
              </div>
              <span className="el-eyebrow">MISSION COMPLETE</span>
              <h2>You're an Electricity Explorer!</h2>
              <p>
                You completed the learning journey and the Power Smart
                Challenge.
              </p>
              <div className="el-result-score">
                {gameScore} <small>/ {gameQuestions.length}</small>
              </div>
              <strong>Your challenge score</strong>
              <div className="el-complete-facts">
                <span>Electricity has many uses.</span>
                <span>Use energy efficiently.</span>
                <span>Always follow electrical safety rules.</span>
              </div>
              <button
                onClick={() => {
                  setStage(0);
                  setSeconds(9);
                  setIsComplete(false);
                }}
              >
                Explore again ↻
              </button>
            </div>
          )}
        </section>
      )}

      {showKnow && (
        <div className="el-modal-backdrop" onClick={() => setShowKnow(false)}>
          <div className="el-know-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="el-modal-close"
              onClick={() => setShowKnow(false)}
            >
              ×
            </button>
            <div className="el-modal-heading">
              <span>?</span>
              <strong>DO YOU KNOW?</strong>
            </div>
            <h3>Energy efficiency</h3>
            <p>
              Energy efficiency means using less energy to do the same work.
              This helps save resources and reduce waste.
            </p>
            <div className="el-modal-example">
              <div className="el-modal-bulb">
                <i />
              </div>
              <div>
                <strong>LED bulbs</strong>
                <p>
                  LED bulbs give the same amount of light but use less
                  electricity than incandescent or fluorescent bulbs.
                </p>
              </div>
            </div>
            <button
              className="el-modal-done"
              onClick={() => setShowKnow(false)}
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
