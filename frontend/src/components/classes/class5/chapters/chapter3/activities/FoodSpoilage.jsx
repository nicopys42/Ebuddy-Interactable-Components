
import React, { useState } from "react";
import "./FoodSpoilage.css";

const conditions = [
  {
    id: "moisture",
    title: "Moisture",
    icon: "💧",
    description: "Water provides the moisture microbes need to grow.",
    off: "Drier conditions",
    on: "Moist conditions",
  },
  {
    id: "air",
    title: "Air",
    icon: "💨",
    description: "Air is another condition microbes need to grow.",
    off: "Air kept away",
    on: "Air available",
  },
  {
    id: "temperature",
    title: "Right temperature",
    icon: "🌡️",
    description: "Microbes need a suitable temperature to grow.",
    off: "Too cold for growth",
    on: "Suitable temperature",
  },
];

const challenges = [
  {
    title: "Bread on the balcony",
    icon: "🍞",
    detail: "A slice of bread is left outside for two days.",
    factors: { moisture: true, air: true, temperature: true },
    answer: "growth",
    feedback:
      "The bread is exposed to air and a suitable temperature. Moisture is also available in the bread, so microbes can grow.",
  },
  {
    title: "Pickle under oil",
    icon: "🥭",
    detail: "Green mango pickle is stored in a jar covered with oil.",
    factors: { moisture: true, air: false, temperature: true },
    answer: "limited",
    feedback:
      "The oil keeps air away from the pickle. This makes it difficult for microbes to grow.",
  },
  {
    title: "Food in the refrigerator",
    icon: "🥛",
    detail: "Milk is kept inside a refrigerator.",
    factors: { moisture: true, air: true, temperature: false },
    answer: "limited",
    feedback:
      "The cold temperature slows down the growth of microbes. Refrigeration helps food stay fresh for longer.",
  },
];

const quiz = [
  {
    question: "Which of these do microbes need to grow?",
    options: [
      "Moisture, air and the right temperature",
      "Only sunlight",
      "Only cold air",
    ],
    answer: 0,
    explanation:
      "Correct! The textbook explains that microbes need moisture, air and the right temperature to grow.",
  },
  {
    question: "Why can oil help preserve a pickle?",
    options: [
      "It makes the pickle sweeter",
      "It keeps air away",
      "It makes the pickle colder",
    ],
    answer: 1,
    explanation:
      "Oil forms a covering that keeps air from reaching the pickle.",
  },
  {
    question: "What does a refrigerator do to microbes?",
    options: [
      "Makes them grow faster",
      "Turns them into water",
      "Slows down their growth",
    ],
    answer: 2,
    explanation:
      "Cold temperatures slow down microbial growth. They do not necessarily destroy all microbes.",
  },
];

export default function FoodSpoilage() {
  const [activeTab, setActiveTab] = useState("compare");
  const [factors, setFactors] = useState({
    moisture: true,
    air: true,
    temperature: true,
  });
  const [experimentStarted, setExperimentStarted] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState(0);
  const [challengeAnswer, setChallengeAnswer] = useState("");
  const [challengeChecked, setChallengeChecked] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizFinished, setQuizFinished] = useState(false);

  const allConditions = Object.values(factors).every(Boolean);
  const activeCount = Object.values(factors).filter(Boolean).length;

  const growthState =
    activeCount === 3
      ? "active"
      : activeCount === 2
      ? "reduced"
      : "stopped";

  const growthMessages = {
    active: {
      title: "Growth conditions are available!",
      description:
        "Moisture, air and a suitable temperature are all present. Microbes can grow.",
      status: "GROWTH CAN HAPPEN",
    },
    reduced: {
      title: "One condition is missing!",
      description:
        "The conditions for growth have changed. Removing one of the needed conditions can stop microbial growth.",
      status: "GROWTH INTERRUPTED",
    },
    stopped: {
      title: "Several conditions are missing!",
      description:
        "Without the required conditions, microbes cannot grow as they normally would.",
      status: "GROWTH CONDITIONS MISSING",
    },
  };

  const currentGrowth = growthMessages[growthState];
  const currentChallenge = challenges[selectedChallenge];
  const currentQuiz = quiz[quizIndex];

  const quizScore = quiz.filter(
    (question, index) => quizAnswers[index] === question.answer
  ).length;

  const toggleFactor = (id) => {
    setFactors((old) => ({ ...old, [id]: !old[id] }));
    setExperimentStarted(true);
  };

  const loadChallenge = (index) => {
    setSelectedChallenge(index);
    setChallengeAnswer("");
    setChallengeChecked(false);
  };

  const testChallenge = () => setChallengeChecked(true);

  const nextQuiz = () => {
    if (quizIndex < quiz.length - 1) {
      setQuizIndex((old) => old + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const restartQuiz = () => {
    setQuizIndex(0);
    setQuizAnswers({});
    setQuizFinished(false);
  };

  return (
    <div className="spoilage-lesson">
      {/* INTRO */}
      <section className="spoilage-hero">
        <div className="spoilage-hero-copy">
          <span className="spoilage-case-label">
            FOOD SCIENCE LAB · EXPERIMENT 002
          </span>
          <h2>Why does some food spoil faster?</h2>
          <p>
            A slice of bread. A jar of pickle. Two very different stories!
            Let's discover what microbes need to grow.
          </p>
          <div className="spoilage-hero-tags">
            <span>🧪 EXPERIMENT</span>
            <span>🦠 MICROBE SCIENCE</span>
          </div>
        </div>

        <div className="spoilage-hero-art">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-food bread-art">
            <span>🍞</span>
            <i className="bread-mould mould-one" />
            <i className="bread-mould mould-two" />
            <small>BREAD</small>
          </div>
          <div className="hero-versus">VS</div>
          <div className="hero-food pickle-art">
            <span>🥭</span>
            <i className="pickle-oil" />
            <small>PICKLE</small>
          </div>
          <span className="hero-microbe microbe-a">✳</span>
          <span className="hero-microbe microbe-b">✣</span>
          <span className="hero-microbe microbe-c">✺</span>
          <div className="hero-art-caption">Same world. Different conditions.</div>
        </div>
      </section>

      {/* LEARNING NAV */}
      <div className="spoilage-tabs">
        <button
          className={activeTab === "compare" ? "selected" : ""}
          onClick={() => setActiveTab("compare")}
        >
          <span>🥖</span> Food face-off
        </button>
        <button
          className={activeTab === "lab" ? "selected" : ""}
          onClick={() => setActiveTab("lab")}
        >
          <span>🧪</span> Control room
        </button>
        <button
          className={activeTab === "challenge" ? "selected" : ""}
          onClick={() => setActiveTab("challenge")}
        >
          <span>🎯</span> Scientist challenge
        </button>
      </div>

      {/* TAB 1: COMPARE */}
      {activeTab === "compare" && (
        <section className="spoilage-section spoilage-enter">
          <div className="spoilage-section-heading">
            <span className="spoilage-eyebrow">OBSERVATION 01</span>
            <h3>Two foods. Two different outcomes.</h3>
            <p>
              Disha noticed something interesting. A slice of bread left
              on the balcony developed coloured patches, but her Paati's
              pickle was still delicious after two months.
            </p>
          </div>

          <div className="food-faceoff">
            <article className="food-case bread-case">
              <div className="food-case-top">
                <span>CASE A</span>
                <span className="food-case-time">⏳ 2 DAYS</span>
              </div>
              <div className="food-display bread-display">
                <div className="bread-slice">
                  <i className="bread-edge" />
                  <i className="bread-spot spot-one" />
                  <i className="bread-spot spot-two" />
                  <i className="bread-spot spot-three" />
                  <i className="bread-spot spot-four" />
                  <i className="bread-spot spot-five" />
                  <span className="bread-crumb">✦</span>
                </div>
                <span className="bread-floating microbe-float-a">✳</span>
                <span className="bread-floating microbe-float-b">✣</span>
                <div className="food-display-label">BALCONY</div>
              </div>
              <div className="food-case-copy">
                <h4>Forgotten bread</h4>
                <p>
                  Left outside for two days. Coloured patches appeared
                  on its surface.
                </p>
                <div className="food-outcome spoiled">
                  <span>●</span> COLOURED PATCHES
                </div>
              </div>
            </article>

            <div className="faceoff-divider">
              <span>OR</span>
              <small>COMPARE</small>
            </div>

            <article className="food-case pickle-case">
              <div className="food-case-top">
                <span>CASE B</span>
                <span className="food-case-time">⏳ 2 MONTHS</span>
              </div>
              <div className="food-display pickle-display">
                <div className="pickle-jar">
                  <div className="jar-lid" />
                  <div className="jar-glass">
                    <div className="jar-oil" />
                    <div className="pickle-piece piece-one">🥭</div>
                    <div className="pickle-piece piece-two">🥭</div>
                    <div className="pickle-bubble bubble-one" />
                    <div className="pickle-bubble bubble-two" />
                  </div>
                </div>
                <div className="food-display-label">COVERED WITH OIL</div>
              </div>
              <div className="food-case-copy">
                <h4>Paati's pickle</h4>
                <p>
                  Stored in a jar covered with oil. It was still delicious
                  after two months.
                </p>
                <div className="food-outcome preserved">
                  <span>●</span> STORED UNDER OIL
                </div>
              </div>
            </article>
          </div>

          <div className="faceoff-question">
            <div className="question-icon">💭</div>
            <div>
              <strong>Think like Disha!</strong>
              <p>
                Why do you think the bread developed coloured patches,
                while the pickle lasted longer?
              </p>
              <button onClick={() => setActiveTab("lab")}>
                Investigate the conditions →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: CONTROL ROOM */}
      {activeTab === "lab" && (
        <section className="spoilage-section spoilage-enter">
          <div className="spoilage-section-heading">
            <span className="spoilage-eyebrow">EXPERIMENT 02 · LIVE SIMULATION</span>
            <h3>Welcome to the Microbe Control Room!</h3>
            <p>
              Microbes need three things to grow. Change each condition
              and watch the microbe colony respond.
            </p>
          </div>

          <div className="control-room">
            <div className="control-room-header">
              <div>
                <span className="control-room-kicker">MICROBE OBSERVATORY</span>
                <strong>Growth environment simulator</strong>
              </div>
              <div className={`lab-status ${growthState}`}>
                <i />
                {growthState === "active" ? "ACTIVE" : growthState === "reduced" ? "INTERRUPTED" : "LOW"}
              </div>
            </div>

            <div className={`microbe-chamber ${growthState}`}>
              <div className="chamber-grid" />
              <div className="chamber-glow" />
              <div className="chamber-microbes">
                {Array.from({ length: growthState === "active" ? 24 : growthState === "reduced" ? 9 : 3 }).map((_, index) => (
                  <span
                    key={index}
                    className={`chamber-germ germ-${(index % 6) + 1}`}
                    style={{
                      "--germ-delay": `${(index % 8) * -0.35}s`,
                      "--germ-x": `${(index * 37) % 88}%`,
                      "--germ-y": `${(index * 53) % 78}%`,
                    }}
                  >
                    {["✳", "✣", "✺", "✤"][index % 4]}
                  </span>
                ))}
              </div>
              <div className="chamber-scanline" />
              <div className="chamber-caption">
                <span>LIVE MICROSCOPE VIEW</span>
                <strong>
                  {growthState === "active"
                    ? "MICROBES ARE GROWING"
                    : growthState === "reduced"
                    ? "GROWTH CONDITIONS INTERRUPTED"
                    : "GROWTH CONDITIONS MISSING"}
                </strong>
              </div>
              <div className="chamber-corners corner-one" />
              <div className="chamber-corners corner-two" />
              <div className="chamber-corners corner-three" />
              <div className="chamber-corners corner-four" />
            </div>

            <div className="microbe-readout">
              <div>
                <span>CONDITIONS AVAILABLE</span>
                <strong>{activeCount} / 3</strong>
              </div>
              <div className="readout-bars">
                {[1, 2, 3].map((number) => (
                  <i key={number} className={number <= activeCount ? "filled" : ""} />
                ))}
              </div>
              <div className={`readout-state ${growthState}`}>
                {currentGrowth.status}
              </div>
            </div>

            <div className="condition-controls">
              {conditions.map((condition) => (
                <div
                  key={condition.id}
                  className={`condition-control ${factors[condition.id] ? "condition-on" : "condition-off"}`}
                >
                  <div className="condition-icon">{condition.icon}</div>
                  <div className="condition-copy">
                    <strong>{condition.title}</strong>
                    <p>{condition.description}</p>
                    <small>
                      {factors[condition.id] ? condition.on : condition.off}
                    </small>
                  </div>
                  <button
                    className={`condition-switch ${factors[condition.id] ? "switch-on" : ""}`}
                    onClick={() => toggleFactor(condition.id)}
                    aria-label={`Toggle ${condition.title}`}
                    aria-pressed={factors[condition.id]}
                  >
                    <span />
                  </button>
                </div>
              ))}
            </div>

            <div className={`growth-explanation ${growthState}`}>
              <span className="growth-explanation-icon">
                {growthState === "active" ? "🦠" : growthState === "reduced" ? "🛑" : "🔬"}
              </span>
              <div>
                <strong>{currentGrowth.title}</strong>
                <p>{currentGrowth.description}</p>
              </div>
            </div>

            <div className="control-room-actions">
              <button
                className="reset-lab"
                onClick={() => {
                  setFactors({ moisture: true, air: true, temperature: true });
                  setExperimentStarted(false);
                }}
              >
                ↻ Reset experiment
              </button>
              <span>
                {experimentStarted
                  ? "Great experimenting! Try changing another condition."
                  : "Switch off a condition to see what changes."}
              </span>
            </div>
          </div>

          <div className="science-rule">
            <span>📘</span>
            <div>
              <strong>Remember this discovery</strong>
              <p>
                Microbes need moisture, air and the right temperature to grow.
                If we remove any one of these conditions, we can stop them
                from growing.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: CHALLENGE */}
      {activeTab === "challenge" && (
        <section className="spoilage-section spoilage-enter">
          <div className="spoilage-section-heading">
            <span className="spoilage-eyebrow">MISSION 03 · FOOD SCIENTIST</span>
            <h3>Can you predict what happens?</h3>
            <p>
              Read each food situation. Decide whether the conditions
              allow microbes to grow or whether growth is limited.
            </p>
          </div>

          <div className="scientist-game">
            <div className="scientist-game-top">
              <span>🧪 FIELD TEST</span>
              <span>CASE {selectedChallenge + 1} / 3</span>
            </div>

            <div className="challenge-selector">
              {challenges.map((challenge, index) => (
                <button
                  key={challenge.title}
                  className={selectedChallenge === index ? "active" : ""}
                  onClick={() => loadChallenge(index)}
                >
                  <span>{challenge.icon}</span>
                  <small>CASE 0{index + 1}</small>
                </button>
              ))}
            </div>

            <div className="challenge-food-scene">
              <div className="challenge-food-icon">
                {currentChallenge.icon}
              </div>
              <div>
                <span>INVESTIGATION SCENARIO</span>
                <h4>{currentChallenge.title}</h4>
                <p>{currentChallenge.detail}</p>
              </div>
            </div>

            <div className="challenge-conditions">
              <span>CHECK THE CONDITIONS</span>
              <div>
                {conditions.map((condition) => (
                  <div
                    key={condition.id}
                    className={currentChallenge.factors[condition.id] ? "present" : "absent"}
                  >
                    <span>{condition.icon}</span>
                    <small>{condition.title}</small>
                    <strong>
                      {currentChallenge.factors[condition.id] ? "Available" : "Kept away"}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="challenge-question">
              <strong>What do you predict?</strong>
              <div className="challenge-options">
                <button
                  className={challengeAnswer === "growth" ? "chosen" : ""}
                  onClick={() => {
                    setChallengeAnswer("growth");
                    setChallengeChecked(false);
                  }}
                >
                  <span>🦠</span>
                  Microbes can grow
                </button>
                <button
                  className={challengeAnswer === "limited" ? "chosen" : ""}
                  onClick={() => {
                    setChallengeAnswer("limited");
                    setChallengeChecked(false);
                  }}
                >
                  <span>🛑</span>
                  Growth is limited
                </button>
              </div>
              <button
                className="test-prediction"
                disabled={!challengeAnswer}
                onClick={testChallenge}
              >
                Test my prediction →
              </button>

              {challengeChecked && (
                <div className={`challenge-feedback ${challengeAnswer === currentChallenge.answer ? "correct" : "incorrect"}`}>
                  <strong>
                    {challengeAnswer === currentChallenge.answer
                      ? "✓ Excellent prediction!"
                      : "↻ Let's examine the conditions again."}
                  </strong>
                  <p>{currentChallenge.feedback}</p>
                </div>
              )}
            </div>
          </div>

          <div className="challenge-navigation">
            <button
              disabled={selectedChallenge === 0}
              onClick={() => loadChallenge(selectedChallenge - 1)}
            >
              ← Previous case
            </button>
            <button
              disabled={selectedChallenge === challenges.length - 1}
              onClick={() => loadChallenge(selectedChallenge + 1)}
            >
              Next case →
            </button>
          </div>
        </section>
      )}

      {/* QUICK QUIZ */}
      <section className="spoilage-quiz">
        <div className="quiz-heading">
          <span>⚡</span>
          <div>
            <span className="spoilage-eyebrow">QUICK KNOWLEDGE CHECK</span>
            <h3>Three questions. One food scientist!</h3>
          </div>
        </div>

        {!quizFinished ? (
          <div className="quiz-content">
            <div className="quiz-progress">
              <span>QUESTION {quizIndex + 1} OF {quiz.length}</span>
              <div><i style={{ width: `${((quizIndex + 1) / quiz.length) * 100}%` }} /></div>
            </div>
            <h4>{currentQuiz.question}</h4>
            <div className="quiz-options">
              {currentQuiz.options.map((option, index) => (
                <button
                  key={option}
                  className={quizAnswers[quizIndex] === index ? "selected" : ""}
                  onClick={() => setQuizAnswers((old) => ({ ...old, [quizIndex]: index }))}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {option}
                </button>
              ))}
            </div>
            {quizAnswers[quizIndex] !== undefined && (
              <div className="quiz-feedback">
                <strong>
                  {quizAnswers[quizIndex] === currentQuiz.answer
                    ? "✓ That's correct!"
                    : "Not quite. Keep learning!"}
                </strong>
                <p>{currentQuiz.explanation}</p>
              </div>
            )}
            <div className="quiz-actions">
              <button
                disabled={quizIndex === 0}
                onClick={() => setQuizIndex((old) => old - 1)}
              >
                ← Back
              </button>
              <button
                disabled={quizAnswers[quizIndex] === undefined}
                onClick={nextQuiz}
              >
                {quizIndex === quiz.length - 1 ? "Finish quiz" : "Next question →"}
              </button>
            </div>
          </div>
        ) : (
          <div className="quiz-complete">
            <span>🏅</span>
            <h4>Science check complete!</h4>
            <strong>{quizScore} / {quiz.length}</strong>
            <p>
              {quizScore === 3
                ? "Fantastic! You understand what microbes need to grow."
                : "Good effort! Revisit the control room and try again."}
            </p>
            <button onClick={restartQuiz}>↻ Try again</button>
          </div>
        )}
      </section>

      {/* TAKEAWAY */}
      <section className="spoilage-takeaway">
        <div className="takeaway-symbol">💡</div>
        <div>
          <span className="spoilage-eyebrow">Disha's Finding #2</span>
          <h3>Three things microbes need!</h3>
          <div className="takeaway-pills">
            <span>💧 Moisture</span>
            <span>💨 Air</span>
            <span>🌡️ Right temperature</span>
          </div>
          <p>
            If we remove any one of these conditions, we can stop microbes
            from growing. That's why food preservation methods work!
          </p>
        </div>
      </section>

      <footer className="spoilage-footer">
        <span>FOOD SCIENCE LAB · EXPERIMENT 002</span>
        <strong>Understand the conditions. Understand the mystery. ✦</strong>
      </footer>
    </div>
  );
}
