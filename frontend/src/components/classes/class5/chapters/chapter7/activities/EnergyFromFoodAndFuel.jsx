import React, { useEffect, useState } from "react";
import "./EnergyFromFoodAndFuel.css";

const stages = [
  "Food gives us energy",
  "Animals need food too",
  "Energy from fuel",
  "How fuel works",
  "Let's play",
  "Energy detective",
];

const fuelItems = [
  {
    name: "Petrol",
    type: "Vehicle fuel",
    fact: "Cars and scooters use petrol.",
  },
  {
    name: "Diesel",
    type: "Vehicle fuel",
    fact: "Diesel is another fuel used by vehicles.",
  },
  {
    name: "Cooking gas",
    type: "Home fuel",
    fact: "Cooking gas is used to cook food.",
  },
  {
    name: "Wood",
    type: "Home fuel",
    fact: "Wood can be burnt for cooking, but it creates smoke.",
  },
  {
    name: "Coal",
    type: "Home fuel",
    fact: "Coal is used as a fuel, but burning it causes pollution.",
  },
];

const quiz = [
  {
    question: "What gives our body the energy it needs to move and play?",
    options: ["Food", "A school bag", "A chair"],
    answer: "Food",
    explain:
      "Food gives us the energy we need to move, play and do our daily activities.",
  },
  {
    question: "Where do animals get the energy they need to run and fly?",
    options: ["Only from sunlight", "From food", "From vehicles"],
    answer: "From food",
    explain:
      "Animals also get energy from food. Food is a source of energy for all living things.",
  },
  {
    question: "Which of these is a fuel used by cars and scooters?",
    options: ["Petrol", "Water", "Cotton"],
    answer: "Petrol",
    explain: "Petrol and diesel are fuels that provide energy for vehicles.",
  },
  {
    question: "What is the fuel in the textbook's second diya?",
    options: ["The cotton wick", "The oil", "The clay diya"],
    answer: "The oil",
    explain: "The oil acts as the fuel. It helps the diya keep burning.",
  },
];

export default function EnergyFromFoodAndFuel() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(24);
  const [paused, setPaused] = useState(false);
  const [doYouKnow, setDoYouKnow] = useState(false);
  const [brainFact, setBrainFact] = useState(false);
  const [answer, setAnswer] = useState("");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState("");
  const [quizDone, setQuizDone] = useState(false);
  const [fuelChoice, setFuelChoice] = useState(null);
  const [fuelRevealed, setFuelRevealed] = useState(false);
  const [diyaChoice, setDiyaChoice] = useState("");
  const [diyaChecked, setDiyaChecked] = useState(false);
  const [homeFuel, setHomeFuel] = useState("");
  const [reflection, setReflection] = useState("");
  const [completed, setCompleted] = useState(false);

  const isQuestionStage = stage === 3 || stage === 4 || stage === 5;
  const currentQuiz = quiz[quizIndex];

  useEffect(() => {
    if (paused || doYouKnow || brainFact || completed || isQuestionStage)
      return;

    const timer = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          setStage((previous) => Math.min(previous + 1, stages.length - 1));
          return 24;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [paused, doYouKnow, brainFact, completed, isQuestionStage, stage]);

  useEffect(() => {
    setSeconds(24);
    setPaused(false);
  }, [stage]);

  function goNext() {
    setPaused(false);
    setStage((current) => {
      if (current >= stages.length - 1) {
        setCompleted(true);
        return current;
      }
      return current + 1;
    });
  }

  function chooseQuiz(option) {
    if (quizFeedback) return;
    setAnswer(option);
    setPaused(true);

    if (option === currentQuiz.answer) {
      setQuizFeedback("correct");
    } else {
      setQuizFeedback("try-again");
    }
  }

  function nextQuiz() {
    setAnswer("");
    setQuizFeedback("");
    if (quizIndex === quiz.length - 1) {
      setQuizDone(true);
    } else {
      setQuizIndex((current) => current + 1);
    }
  }

  function checkDiya() {
    if (!diyaChoice) return;
    setDiyaChecked(true);
    setPaused(true);
  }

  function continueAfterDiya() {
    setDiyaChecked(false);
    setDiyaChoice("");
    setPaused(false);
  }

  function resetLesson() {
    setStage(0);
    setSeconds(24);
    setPaused(false);
    setDoYouKnow(false);
    setBrainFact(false);
    setAnswer("");
    setQuizIndex(0);
    setQuizFeedback("");
    setQuizDone(false);
    setFuelChoice(null);
    setFuelRevealed(false);
    setDiyaChoice("");
    setDiyaChecked(false);
    setHomeFuel("");
    setReflection("");
    setCompleted(false);
  }

  return (
    <main className="eff-shell">
      <header className="eff-hero">
        <div className="eff-hero-copy">
          <span className="eff-kicker">
            CHAPTER 7 · ENERGY — HOW THINGS WORK
          </span>
          <h1>
            Energy from Food <span>&amp; Fuel</span>
          </h1>
          <p>
            Discover what gives living things energy and what keeps vehicles
            moving!
          </p>
          <div className="eff-hero-tags">
            <span>Explore</span>
            <span>Observe</span>
            <span>Play & learn</span>
          </div>
        </div>

        <div className="eff-hero-art" aria-hidden="true">
          <div className="eff-sun-glow" />
          <div className="eff-energy-orbit orbit-one" />
          <div className="eff-energy-orbit orbit-two" />
          <div className="eff-plate">
            <span className="eff-food food-one" />
            <span className="eff-food food-two" />
            <span className="eff-food food-three" />
            <span className="eff-plate-center" />
          </div>
          <div className="eff-energy-spark spark-one" />
          <div className="eff-energy-spark spark-two" />
          <div className="eff-energy-spark spark-three" />
          <span className="eff-art-label">POWER UP!</span>
        </div>
      </header>

      <section className="eff-progress">
        <div className="eff-progress-top">
          <span>YOUR LEARNING JOURNEY</span>
          <strong>
            {completed ? "Completed" : `Stage ${stage + 1} of ${stages.length}`}
          </strong>
        </div>
        <div className="eff-progress-track">
          <div
            className="eff-progress-fill"
            style={{
              width: `${((stage + (completed ? 1 : 0)) / stages.length) * 100}%`,
            }}
          />
        </div>
        <div className="eff-stage-dots">
          {stages.map((name, index) => (
            <button
              key={name}
              className={
                index === stage
                  ? "active"
                  : index < stage || completed
                    ? "done"
                    : ""
              }
              onClick={() => {
                setStage(index);
                setCompleted(false);
              }}
              title={name}
              aria-label={`Go to ${name}`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </section>

      <div className="eff-toolbar">
        <div>
          <span className="eff-mini-label">NOW EXPLORING</span>
          <h2>{stages[stage]}</h2>
        </div>
        <div className="eff-timer">
          <span className="eff-timer-pulse" />
          {isQuestionStage ? "Your turn!" : paused ? "Paused" : `${seconds}s`}
        </div>
      </div>

      {stage === 0 && (
        <section className="eff-section eff-food-stage">
          <div className="eff-section-heading">
            <span className="eff-number">01</span>
            <div>
              <span className="eff-mini-label">LET'S GET MOVING</span>
              <h2>Where does our energy come from?</h2>
              <p>
                Stretch your arms, jump or run in place. What helps your body do
                all this?
              </p>
            </div>
          </div>

          <div className="eff-motion-scene">
            <div className="eff-kid">
              <div className="eff-kid-head">
                <span />
              </div>
              <div className="eff-kid-body" />
              <div className="eff-kid-arm left" />
              <div className="eff-kid-arm right" />
              <div className="eff-kid-leg left" />
              <div className="eff-kid-leg right" />
            </div>
            <div className="eff-motion-lines">
              <i />
              <i />
              <i />
            </div>
            <div className="eff-energy-label">ENERGY!</div>
            <div className="eff-ground" />
          </div>

          <div className="eff-discovery-card">
            <div className="eff-discovery-icon">
              <span className="eff-plate-small" />
            </div>
            <div>
              <span className="eff-mini-label">THE BIG IDEA</span>
              <h3>Food gives us energy.</h3>
              <p>
                When we do not eat, we may feel tired. When we eat, we feel
                active and ready to play. The food we eat gives us the energy we
                need.
              </p>
            </div>
          </div>

          <button
            className="eff-fact-trigger"
            onClick={() => setBrainFact(true)}
          >
            <span className="eff-brain-icon">
              <i />
            </span>
            <span>
              <small>QUICK FACT</small>
              <strong>Does your brain need energy too?</strong>
            </span>
            <b>Explore</b>
          </button>
        </section>
      )}

      {stage === 1 && (
        <section className="eff-section">
          <div className="eff-section-heading">
            <span className="eff-number">02</span>
            <div>
              <span className="eff-mini-label">ANIMALS NEED ENERGY TOO</span>
              <h2>Food powers all living things</h2>
              <p>
                Animals need energy to move, fly, swim, run, find food and
                protect themselves.
              </p>
            </div>
          </div>

          <div className="eff-animal-scene">
            <div className="eff-animal-card">
              <div className="eff-animal-visual dog">
                <div className="animal-body" />
                <div className="animal-head" />
                <div className="animal-tail" />
                <div className="animal-leg leg-a" />
                <div className="animal-leg leg-b" />
                <span className="animal-motion">〰</span>
              </div>
              <strong>Dog</strong>
              <small>Runs and plays</small>
            </div>
            <div className="eff-animal-card">
              <div className="eff-animal-visual bird">
                <div className="bird-body" />
                <div className="bird-wing" />
                <div className="bird-beak" />
                <div className="bird-wing second" />
                <span className="bird-flight">✦</span>
              </div>
              <strong>Bird</strong>
              <small>Flies through the sky</small>
            </div>
            <div className="eff-animal-card">
              <div className="eff-animal-visual fish">
                <div className="fish-body" />
                <div className="fish-tail" />
                <div className="fish-fin" />
                <span className="fish-bubble b1" />
                <span className="fish-bubble b2" />
              </div>
              <strong>Fish</strong>
              <small>Swims in water</small>
            </div>
          </div>

          <div className="eff-callout">
            <span className="eff-callout-mark">!</span>
            <p>
              <strong>Remember:</strong> Food is a source of energy for all
              living things. Animals get energy from food too, just like us.
            </p>
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="eff-section">
          <div className="eff-section-heading">
            <span className="eff-number">03</span>
            <div>
              <span className="eff-mini-label">ENERGY FROM FUEL</span>
              <h2>What keeps vehicles moving?</h2>
              <p>
                Cars and scooters need fuel to keep running. Petrol and diesel
                are sources of energy for vehicles.
              </p>
            </div>
          </div>

          <div className="eff-road-scene">
            <div className="eff-road-sun" />
            <div className="eff-road-cloud cloud-a" />
            <div className="eff-road-cloud cloud-b" />
            <div className="eff-road">
              <div className="eff-road-line" />
              <div className="eff-car">
                <div className="eff-car-window" />
                <div className="eff-car-wheel wheel-a" />
                <div className="eff-car-wheel wheel-b" />
              </div>
              <div className="eff-scooter">
                <div className="eff-scooter-body" />
                <div className="eff-scooter-wheel wheel-a" />
                <div className="eff-scooter-wheel wheel-b" />
              </div>
            </div>
            <span className="eff-road-caption">FUEL → MOVEMENT</span>
          </div>

          <div className="eff-fuel-grid">
            {fuelItems.slice(0, 2).map((fuel) => (
              <button
                className={`eff-fuel-tile ${fuelChoice === fuel.name ? "selected" : ""}`}
                key={fuel.name}
                onClick={() => {
                  setFuelChoice(fuel.name);
                  setFuelRevealed(true);
                }}
              >
                <span className={`eff-fuel-can ${fuel.name.toLowerCase()}`}>
                  <i />
                </span>
                <strong>{fuel.name}</strong>
                <small>{fuel.type}</small>
                {fuelChoice === fuel.name && fuelRevealed && (
                  <em>{fuel.fact}</em>
                )}
              </button>
            ))}
          </div>

          <div className="eff-home-fuel-note">
            <div className="eff-flame">
              <i />
            </div>
            <div>
              <strong>Fuel is used at home too!</strong>
              <p>
                Cooking gas is a fuel. In some places, people use wood or coal
                to cook food.
              </p>
            </div>
          </div>
        </section>
      )}

      {stage === 3 && (
        <section className="eff-section">
          <div className="eff-section-heading">
            <span className="eff-number">04</span>
            <div>
              <span className="eff-mini-label">TEXTBOOK ACTIVITY 4</span>
              <h2>Understanding how fuel works</h2>
              <p>
                Observe the two diyas. Which one do you think will burn longer?
              </p>
            </div>
          </div>

          <div className="eff-diya-lab">
            <div className="eff-diya-card">
              <span className="eff-lab-tag">DIYA 1</span>
              <div className="eff-diya-scene">
                <div className="eff-flame-shape unlit" />
                <div className="eff-wick" />
                <div className="eff-diya-bowl">
                  <i />
                </div>
              </div>
              <strong>Wick without oil</strong>
              <small>Cotton wick only</small>
            </div>
            <div className="eff-diya-card">
              <span className="eff-lab-tag">DIYA 2</span>
              <div className="eff-diya-scene lit">
                <div className="eff-flame-shape">
                  <i />
                </div>
                <div className="eff-wick" />
                <div className="eff-diya-bowl oil">
                  <i />
                </div>
                <div className="eff-flame-glow" />
              </div>
              <strong>Wick with oil</strong>
              <small>Cotton wick + oil</small>
            </div>
          </div>

          <div className="eff-safety-note">
            <strong>Safety first:</strong> The textbook activity involves
            lighting diyas. It must only be done by an adult or under adult
            supervision. Never light a diya on your own.
          </div>

          <div className="eff-question-panel">
            <span className="eff-mini-label">MAKE A PREDICTION</span>
            <h3>Which diya will burn longer?</h3>
            <div className="eff-choice-row">
              {["Diya 1", "Diya 2", "Both the same"].map((choice) => (
                <button
                  key={choice}
                  className={diyaChoice === choice ? "chosen" : ""}
                  onClick={() => {
                    setDiyaChoice(choice);
                    setDiyaChecked(false);
                  }}
                >
                  {choice}
                </button>
              ))}
            </div>
            {!diyaChecked ? (
              <button
                className="eff-primary-btn"
                disabled={!diyaChoice}
                onClick={checkDiya}
              >
                Check my prediction
              </button>
            ) : (
              <div className="eff-answer-reveal">
                <strong>
                  {diyaChoice === "Diya 2"
                    ? "Great prediction!"
                    : "Let's understand why."}
                </strong>
                <p>
                  Diya 2 burns longer because the oil acts as fuel. The cotton
                  wick helps the oil burn.
                </p>
                <button className="eff-primary-btn" onClick={continueAfterDiya}>
                  Continue learning
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 4 && (
        <section className="eff-section">
          <div className="eff-section-heading">
            <span className="eff-number">05</span>
            <div>
              <span className="eff-mini-label">ENERGY CHALLENGE</span>
              <h2>Fuel finder game</h2>
              <p>
                Choose a fuel to discover how it is used. Then answer the quick
                questions!
              </p>
            </div>
          </div>

          {!quizDone ? (
            <div className="eff-game-card">
              <div className="eff-game-top">
                <span>
                  QUESTION {quizIndex + 1} / {quiz.length}
                </span>
                <span className="eff-game-stars">✦ ✦ ✦</span>
              </div>
              <div className="eff-game-progress">
                <i
                  style={{ width: `${((quizIndex + 1) / quiz.length) * 100}%` }}
                />
              </div>
              <h3>{currentQuiz.question}</h3>
              <div className="eff-quiz-options">
                {currentQuiz.options.map((option, index) => (
                  <button
                    key={option}
                    disabled={Boolean(quizFeedback)}
                    className={`${answer === option ? "picked" : ""} ${quizFeedback && option === currentQuiz.answer ? "right" : ""}`}
                    onClick={() => chooseQuiz(option)}
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    {option}
                  </button>
                ))}
              </div>
              {quizFeedback && (
                <div className={`eff-quiz-feedback ${quizFeedback}`}>
                  <strong>
                    {quizFeedback === "correct"
                      ? "Brilliant! That's right."
                      : "Good try! Let's learn it."}
                  </strong>
                  <p>{currentQuiz.explain}</p>
                  <button className="eff-primary-btn" onClick={nextQuiz}>
                    {quizIndex === quiz.length - 1
                      ? "Finish game"
                      : "Next question"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="eff-game-complete">
              <div className="eff-trophy">
                <i />
              </div>
              <h3>Fuel Finder completed!</h3>
              <p>You explored how food and fuels provide energy.</p>
              <button
                className="eff-primary-btn"
                onClick={() => {
                  setQuizDone(false);
                  setQuizIndex(0);
                  setQuizFeedback("");
                  setAnswer("");
                  setPaused(false);
                }}
              >
                Play again
              </button>
            </div>
          )}
        </section>
      )}

      {stage === 5 && (
        <section className="eff-section">
          <div className="eff-section-heading">
            <span className="eff-number">06</span>
            <div>
              <span className="eff-mini-label">THINK LIKE A SCIENTIST</span>
              <h2>Energy detective</h2>
              <p>Let's connect what we learned with everyday life.</p>
            </div>
          </div>

          <div className="eff-pollution-scene">
            <div className="eff-house">
              <div className="eff-roof" />
              <div className="eff-chimney">
                <i />
                <i />
                <i />
              </div>
              <div className="eff-house-door" />
              <div className="eff-house-window" />
            </div>
            <div className="eff-smoke">
              <i />
              <i />
              <i />
            </div>
            <div className="eff-pollution-caption">
              Burning wood or coal creates smoke and pollution.
            </div>
          </div>

          <div className="eff-reflection-card">
            <span className="eff-mini-label">TEXTBOOK DISCUSSION</span>
            <h3>What kind of fuel is used for cooking at your home?</h3>
            <div className="eff-choice-row wrap">
              {["Cooking gas", "Wood", "Coal", "Other / Not sure"].map(
                (fuel) => (
                  <button
                    key={fuel}
                    className={homeFuel === fuel ? "chosen" : ""}
                    onClick={() => setHomeFuel(fuel)}
                  >
                    {fuel}
                  </button>
                ),
              )}
            </div>
            <label htmlFor="eff-reflection">
              How can using too much wood or coal cause problems?
            </label>
            <textarea
              id="eff-reflection"
              value={reflection}
              onChange={(event) => setReflection(event.target.value)}
              placeholder="Write your thoughts here..."
              rows={3}
            />
            <p className="eff-hint">
              Think about the smoke and pollution created when wood or coal is
              burnt.
            </p>
          </div>
        </section>
      )}

      {completed && (
        <section className="eff-finish-card">
          <div className="eff-finish-sun" />
          <span className="eff-mini-label">MISSION COMPLETE</span>
          <h2>You are an Energy Explorer!</h2>
          <p>
            You discovered how food gives energy to living things, how fuels
            power vehicles and homes, and why fuels must be used carefully.
          </p>
          <div className="eff-finish-stats">
            <span>6 learning stages</span>
            <span>1 fuel game</span>
            <span>1 science activity</span>
          </div>
          <button className="eff-primary-btn" onClick={resetLesson}>
            Explore again
          </button>
        </section>
      )}

      <footer className="eff-navigation">
        <button
          className="eff-back-btn"
          disabled={stage === 0}
          onClick={() => {
            setStage((current) => Math.max(0, current - 1));
            setCompleted(false);
          }}
        >
          ← Back
        </button>
        <div className="eff-navigation-hint">
          {isQuestionStage
            ? "Take your time to answer!"
            : "Keep exploring to unlock the next stage."}
        </div>
        <button
          className="eff-primary-btn"
          onClick={goNext}
          disabled={completed}
        >
          {stage === stages.length - 1 ? "Finish lesson" : "Next stage →"}
        </button>
      </footer>

      <button className="eff-do-you-trigger" onClick={() => setDoYouKnow(true)}>
        <span className="eff-question-mark">?</span>
        <span>
          <small>CURIOUS MINDS</small>
          <strong>Do you know?</strong>
        </span>
        <span className="eff-trigger-arrow">↗</span>
      </button>

      {doYouKnow && (
        <div
          className="eff-modal-backdrop"
          role="presentation"
          onClick={() => setDoYouKnow(false)}
        >
          <section
            className="eff-know-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="eff-know-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="eff-modal-close"
              onClick={() => setDoYouKnow(false)}
              aria-label="Close"
            >
              ×
            </button>
            <div className="eff-know-ribbon">
              <span className="eff-question-mark">?</span> DO YOU KNOW?
            </div>
            <div className="eff-know-content">
              <div className="eff-know-copy">
                <span className="eff-mini-label">
                  A CLEVER WAY TO STAY WARM
                </span>
                <h2 id="eff-know-title">Warm homes in cold mountains</h2>
                <p>
                  In some places of Himachal Pradesh, Uttarakhand and Ladakh,
                  people often keep their cattle on the ground floor of their
                  houses, while the family lives on the floor above.
                </p>
                <p>
                  The heat from the animals helps keep the rooms warm during
                  winter. This is a clever way to stay warm in cold regions
                  without using extra firewood or electricity.
                </p>
              </div>
              <div
                className="eff-know-illustration"
                aria-label="Illustration of a mountain house with cattle on the ground floor and family living above"
              >
                <div className="eff-mountain mountain-one" />
                <div className="eff-mountain mountain-two" />
                <div className="eff-snow-house">
                  <div className="eff-house-top">
                    <span />
                    <span />
                  </div>
                  <div className="eff-house-floor">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="eff-house-base" />
                </div>
                <div className="eff-snow-ground" />
              </div>
            </div>
            <div className="eff-know-bottom">
              <span>ENERGY SMART · LIVING WITH NATURE</span>
              <button onClick={() => setDoYouKnow(false)}>Got it!</button>
            </div>
          </section>
        </div>
      )}

      {brainFact && (
        <div className="eff-modal-backdrop" onClick={() => setBrainFact(false)}>
          <section
            className="eff-brain-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="eff-modal-close"
              onClick={() => setBrainFact(false)}
            >
              ×
            </button>
            <div className="eff-brain-visual">
              <div className="eff-brain-shape">
                <i />
                <i />
                <i />
              </div>
              <span className="brain-spark s1" />
              <span className="brain-spark s2" />
              <span className="brain-spark s3" />
            </div>
            <span className="eff-mini-label">DID YOU NOTICE?</span>
            <h2>Your brain is always using energy!</h2>
            <p>
              Our brain uses energy even when we are simply sitting, sleeping or
              thinking.
            </p>
            <button
              className="eff-primary-btn"
              onClick={() => setBrainFact(false)}
            >
              Amazing! Continue
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
