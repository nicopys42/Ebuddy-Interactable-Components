import React, { useEffect, useState } from "react";
import "./EnergyFromSunWindWater.css";

const stages = [
  { title: "Discover Energy", time: 15 },
  { title: "Power of Sunlight", time: 18 },
  { title: "Power of Wind", time: 18 },
  { title: "Power of Water", time: 18 },
  { title: "Clean Energy", time: 18 },
  { title: "Energy Flow Game", time: 0 },
];

const chains = [
  { source: "Sun", form: "Heat", use: "Drying clothes" },
  { source: "Wind", form: "Movement", use: "Turning a turbine" },
  { source: "Water", form: "Movement", use: "Turning a water wheel" },
  { source: "Sun", form: "Light", use: "Helping plants grow" },
];

const gameOptions = {
  source: ["Sun", "Wind", "Water", "Food", "Fuel", "Electricity"],
  form: ["Heat", "Light", "Movement", "Sound"],
  use: [
    "Drying clothes",
    "Turning a turbine",
    "Turning a water wheel",
    "Helping plants grow",
    "Cooking",
    "Running",
  ],
};

export default function EnergyFromSunWindWater() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(stages[0].time);
  const [questionReady, setQuestionReady] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [facts, setFacts] = useState({});
  const [gameStep, setGameStep] = useState(0);
  const [gameSelections, setGameSelections] = useState([]);
  const [gameFeedback, setGameFeedback] = useState("");
  const [gameComplete, setGameComplete] = useState(false);
  const [finished, setFinished] = useState(false);

  const current = stages[stage];
  const isGame = stage === 5;

  useEffect(() => {
    if (isGame || finished || attempted || questionReady) return;

    const timer = setInterval(() => {
      setSeconds((value) => Math.max(0, value - 1));
      useEffect(() => {
        if (seconds === 0 && !isGame && !attempted) {
          setQuestionReady(true);
        }
      }, [seconds, isGame, attempted]);
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, isGame, finished, attempted, questionReady]);

  const goToStage = (next) => {
    const safe = Math.max(0, Math.min(next, stages.length - 1));
    setStage(safe);
    setSeconds(stages[safe].time);
    setQuestionReady(false);
    setAttempted(false);
    setAnswers({});
    setFacts({});
    setGameSelections([]);
    setGameFeedback("");
  };

  const answerQuestion = (key, value, correct, explanation) => {
    if (answers[key]) return;

    setAnswers((previous) => ({ ...previous, [key]: value }));
    setAttempted(true);
    setQuestionReady(true);
    setGameFeedback(
      value === correct
        ? `Correct! ${explanation}`
        : `Good try! ${explanation}`,
    );
  };

  const toggleFact = (key) => {
    setFacts((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const chooseGameOption = (value) => {
    if (gameSelections.includes(value) || gameFeedback) return;

    const next = [...gameSelections, value];
    setGameSelections(next);

    if (next.length === 3) {
      const chain = chains[gameStep];
      const correct =
        next[0] === chain.source &&
        next[1] === chain.form &&
        next[2] === chain.use;

      if (correct) {
        setGameFeedback("Wonderful! You completed the energy chain.");

        setTimeout(() => {
          if (gameStep === chains.length - 1) {
            setGameComplete(true);
            setFinished(true);
          } else {
            setGameStep((value) => value + 1);
            setGameSelections([]);
            setGameFeedback("");
          }
        }, 1200);
      } else {
        setGameFeedback(
          "Not quite! Think about the source, the energy it provides and its use.",
        );

        setTimeout(() => {
          setGameSelections([]);
          setGameFeedback("");
        }, 1500);
      }
    }
  };

  const restart = () => {
    setStage(0);
    setSeconds(stages[0].time);
    setQuestionReady(false);
    setAttempted(false);
    setAnswers({});
    setFacts({});
    setGameStep(0);
    setGameSelections([]);
    setGameFeedback("");
    setGameComplete(false);
    setFinished(false);
  };

  const question = (key, title, prompt, options, correct, explanation) => (
    <section className="energy-question">
      <div className="question-heading">
        <span className="question-mark">?</span>
        <div>
          <small>YOUR TURN</small>
          <h4>{title}</h4>
        </div>
      </div>

      <p>{prompt}</p>

      <div className="energy-answer-grid">
        {options.map((option) => (
          <button
            key={option}
            className={
              answers[key] === option
                ? option === correct
                  ? "answer-correct"
                  : "answer-wrong"
                : ""
            }
            disabled={Boolean(answers[key])}
            onClick={() => answerQuestion(key, option, correct, explanation)}
          >
            {option}
          </button>
        ))}
      </div>

      {answers[key] && (
        <div
          className={`energy-feedback ${
            answers[key] === correct ? "correct" : "retry"
          }`}
        >
          {gameFeedback}
        </div>
      )}
    </section>
  );

  const factButton = (key, title, children) => (
    <div className="energy-fact-wrap">
      <button
        className={`energy-fact-button ${facts[key] ? "opened" : ""}`}
        onClick={() => toggleFact(key)}
      >
        <span className="fact-orbit">?</span>
        {facts[key] ? "Close this discovery" : "Discover a fun fact"}
        <span className="fact-arrow">{facts[key] ? "−" : "+"}</span>
      </button>

      {facts[key] && (
        <div className="energy-fact-panel">
          <span className="fact-panel-label">DID YOU KNOW?</span>
          <h4>{title}</h4>
          {children}
        </div>
      )}
    </div>
  );

  return (
    <main className="energy-world">
      <header className="energy-hero">
        <div className="hero-copy">
          <span className="energy-eyebrow">CLASS 5 · CHAPTER 7</span>
          <h1>Energy from the Sun, Wind and Water</h1>
          <p>Follow nature's power and discover how it makes our world work.</p>
          <div className="hero-tags">
            <span>Explore</span>
            <span>Experiment</span>
            <span>Play</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-sun" />
          <div className="hero-cloud cloud-one" />
          <div className="hero-cloud cloud-two" />
          <div className="hero-hill hill-back" />
          <div className="hero-hill hill-front" />
          <div className="hero-turbine">
            <i />
            <i />
            <i />
            <b />
          </div>
        </div>
      </header>

      <section className="energy-journey">
        <div className="journey-topline">
          <span>YOUR LEARNING JOURNEY</span>
          <strong>
            {isGame ? "Final challenge" : `Discovery ${stage + 1} of 6`}
          </strong>
        </div>

        <div className="journey-track">
          <div
            className="journey-fill"
            style={{ width: `${((stage + 1) / stages.length) * 100}%` }}
          />
        </div>

        <div className="journey-stops">
          {stages.map((item, index) => (
            <button
              key={item.title}
              className={`${index === stage ? "current" : ""} ${
                index < stage ? "visited" : ""
              }`}
              onClick={() => goToStage(index)}
              aria-label={`Go to ${item.title}`}
            >
              <span>{index + 1}</span>
              <small>{item.title}</small>
            </button>
          ))}
        </div>
      </section>

      {!finished && (
        <div className="energy-stage-title">
          <div>
            <span>DISCOVERY {stage + 1}</span>
            <h2>{current.title}</h2>
          </div>

          {!isGame && (
            <div className={`energy-clock ${questionReady ? "paused" : ""}`}>
              <span />
              {questionReady ? "Your turn" : `${seconds}s`}
            </div>
          )}
        </div>
      )}

      {finished ? (
        <section className="energy-finale">
          <div className="finale-sun" />
          <span className="energy-eyebrow">MISSION COMPLETE</span>
          <h2>You are an Energy Explorer!</h2>
          <p>
            You discovered how sunlight, wind and flowing water provide energy,
            explored clean energy and completed the Energy Flow Game.
          </p>
          <div className="finale-stats">
            <div>
              <strong>3</strong>
              <span>Natural sources</span>
            </div>
            <div>
              <strong>4</strong>
              <span>Energy chains</span>
            </div>
            <div>
              <strong>1</strong>
              <span>Happy planet</span>
            </div>
          </div>
          <button className="energy-primary" onClick={restart}>
            Explore again
          </button>
        </section>
      ) : (
        <>
          {stage === 0 && (
            <section className="energy-stage-panel">
              <div className="energy-intro-grid">
                <div className="energy-text-card">
                  <span className="scene-kicker">LOOK AROUND YOU</span>
                  <h3>What makes things move, shine and work?</h3>
                  <p>
                    Look around. The Sun gives us light and heat. Wind moves
                    things, and flowing water can turn wheels.
                  </p>
                  <p>
                    Something makes all these things happen. We call it
                    <strong> energy</strong>.
                  </p>
                  <div className="energy-definition">
                    Energy makes things move, light up, produce sound, do work
                    and change temperature.
                  </div>
                </div>

                <div className="intro-illustration">
                  <div className="intro-sun" />
                  <div className="intro-rays" />
                  <div className="intro-cloud" />
                  <div className="intro-land" />
                  <div className="intro-house">
                    <div className="intro-roof" />
                    <div className="intro-house-body">
                      <i />
                      <i />
                    </div>
                  </div>
                  <div className="intro-windmill">
                    <div className="intro-blades">
                      <i />
                      <i />
                      <i />
                    </div>
                    <b />
                  </div>
                  <div className="intro-water" />
                  <span className="illustration-caption">
                    ENERGY IS ALL AROUND US
                  </span>
                </div>
              </div>

              <div className="energy-observation">
                <div>
                  <span className="scene-kicker">OBSERVE AND WONDER</span>
                  <h3>What do you notice?</h3>
                  <p>
                    Think about the things you see every day. What makes them
                    move, shine, make a sound or become warm?
                  </p>
                </div>
                <div className="observation-pills">
                  <span>Moving</span>
                  <span>Providing light</span>
                  <span>Making sound</span>
                  <span>Heating and cooling</span>
                </div>
              </div>

              {question(
                "intro",
                "What is energy?",
                "Energy helps things do which of these?",
                [
                  "Only sleep",
                  "Move, light up and do work",
                  "Only become heavy",
                ],
                "Move, light up and do work",
                "Energy makes things move, light up, produce sound, do work and change temperature.",
              )}
            </section>
          )}

          {stage === 1 && (
            <section className="energy-stage-panel">
              <div className="energy-two-column">
                <div className="energy-text-card">
                  <span className="scene-kicker">SUNLIGHT IN ACTION</span>
                  <h3>The Sun gives us heat and light</h3>
                  <p>
                    Have you seen papads being dried in sunlight or clothes hung
                    out to dry? The Sun's heat helps water evaporate.
                  </p>
                  <p>
                    Solar panels capture sunlight and turn it into electricity.
                    The Bhadla Solar Park in Rajasthan is one of the world's
                    largest solar power plants.
                  </p>

                  {factButton(
                    "bhadla",
                    "Bhadla Solar Park",
                    <p>
                      It is in Rajasthan and is one of the largest solar power
                      plants in the world.
                    </p>,
                  )}
                </div>

                <div className="solar-art">
                  <div className="solar-art-sun" />
                  <div className="solar-art-rays" />
                  <div className="solar-panel-art">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="solar-art-ground" />
                  <div className="solar-energy-beams" />
                  <span className="illustration-caption">
                    SUNLIGHT → ELECTRICITY
                  </span>
                </div>
              </div>

              <div className="energy-experiment">
                <div className="experiment-copy">
                  <span className="scene-kicker">TEXTBOOK ACTIVITY</span>
                  <h3>Sun-powered Water Warmer</h3>
                  <p>
                    Imagine two cups filled with water. Place one in sunlight
                    and the other in shade. After 15–20 minutes, which cup will
                    be warmer?
                  </p>
                </div>
                <div className="cup-comparison">
                  <div className="cup-card sunny-cup">
                    <div className="experiment-sun" />
                    <div className="experiment-cup">
                      <i />
                    </div>
                    <strong>Sunlight</strong>
                    <small>Warmer water</small>
                  </div>
                  <div className="cup-card shady-cup">
                    <div className="experiment-cloud" />
                    <div className="experiment-cup">
                      <i />
                    </div>
                    <strong>Shade</strong>
                    <small>Cooler water</small>
                  </div>
                </div>
              </div>

              {factButton(
                "magnifier",
                "Sunlight in Focus",
                <>
                  <p>
                    The textbook activity uses a magnifying glass to focus
                    sunlight onto paper.
                  </p>
                  <p className="safety-note">
                    Safety: This activity must only be done under adult
                    supervision. Never look at the Sun through a magnifying
                    glass.
                  </p>
                </>,
              )}

              {question(
                "sun",
                "Which cup becomes warmer?",
                "After 15–20 minutes, which cup of water is expected to be warmer?",
                [
                  "The cup kept in sunlight",
                  "The cup kept in shade",
                  "Both always stay equally warm",
                ],
                "The cup kept in sunlight",
                "The Sun heats the water. This shows that sunlight gives us heat energy.",
              )}
            </section>
          )}

          {stage === 2 && (
            <section className="energy-stage-panel">
              <div className="energy-two-column">
                <div className="energy-text-card">
                  <span className="scene-kicker">FEEL THE BREEZE</span>
                  <h3>Wind is moving air</h3>
                  <p>
                    Wind can make a pinwheel spin. Windmills use the movement of
                    air to generate electricity.
                  </p>
                  <p>
                    Long ago, traders from Gujarat and Tamil Nadu travelled
                    across the seas to Africa, Arabia and Southeast Asia in
                    ships with large sails powered by wind.
                  </p>
                  {factButton(
                    "ships",
                    "Sailing with the wind",
                    <p>
                      Ancient ships had massive sails that caught the wind and
                      helped them travel across vast seas.
                    </p>,
                  )}
                </div>

                <div className="wind-art">
                  <div className="wind-art-sun" />
                  <div className="wind-art-cloud cloud-a" />
                  <div className="wind-art-cloud cloud-b" />
                  <div className="wind-motion motion-a" />
                  <div className="wind-motion motion-b" />
                  <div className="wind-motion motion-c" />
                  <div className="wind-turbine-art">
                    <div className="wind-blades">
                      <i />
                      <i />
                      <i />
                    </div>
                    <b />
                  </div>
                  <div className="wind-art-ground" />
                  <span className="illustration-caption">
                    WIND TURNS THE BLADES
                  </span>
                </div>
              </div>

              <div className="energy-experiment pinwheel-experiment">
                <div>
                  <span className="scene-kicker">
                    TRY THE TEXTBOOK ACTIVITY
                  </span>
                  <h3>Make a pinwheel spin</h3>
                  <p>
                    Fold the corners of a square paper pinwheel and attach them
                    to a stick. Hold it in the wind. If there is no wind, hold
                    it up and run with it.
                  </p>
                  <p>What happens when moving air reaches the pinwheel?</p>
                </div>
                <div className="pinwheel-stage">
                  <div
                    className={`pinwheel ${answers.pinwheel ? "spinning" : ""}`}
                  >
                    <i />
                    <i />
                    <i />
                    <i />
                    <b />
                  </div>
                  <div className="pinwheel-stick" />
                  <button
                    className="energy-primary"
                    onClick={() =>
                      setAnswers((old) => ({ ...old, pinwheel: "spin" }))
                    }
                  >
                    Blow the wind
                  </button>
                  {answers.pinwheel && (
                    <p className="energy-feedback correct">
                      The moving air makes the pinwheel rotate!
                    </p>
                  )}
                </div>
              </div>

              {question(
                "wind",
                "What makes the pinwheel rotate?",
                "Choose the force that makes the pinwheel spin.",
                ["Moving air", "A shadow", "The colour of paper"],
                "Moving air",
                "Wind is moving air. Its movement can make the pinwheel rotate.",
              )}
            </section>
          )}

          {stage === 3 && (
            <section className="energy-stage-panel">
              <div className="energy-two-column">
                <div className="energy-text-card">
                  <span className="scene-kicker">FOLLOW THE FLOW</span>
                  <h3>Flowing water can do work</h3>
                  <p>
                    Fast-moving rivers or falling water can be used to generate
                    electricity. The movement of water turns turbines.
                  </p>
                  <p>
                    In hilly areas, watermills called
                    <strong> gharaats</strong> use flowing water to grind
                    grains.
                  </p>
                  {factButton(
                    "gharaat",
                    "Traditional watermills",
                    <p>
                      Gharaats are watermills found in hilly areas. Flowing
                      water turns their wheels, helping grind grains.
                    </p>,
                  )}
                </div>

                <div className="water-art">
                  <div className="water-art-sun" />
                  <div className="water-mountain mountain-one" />
                  <div className="water-mountain mountain-two" />
                  <div className="waterfall-art" />
                  <div className="water-wheel-art">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <b />
                  </div>
                  <div className="water-flow flow-one" />
                  <div className="water-flow flow-two" />
                  <span className="illustration-caption">
                    FLOWING WATER TURNS THE WHEEL
                  </span>
                </div>
              </div>

              <div className="energy-experiment">
                <div>
                  <span className="scene-kicker">TEXTBOOK ACTIVITY</span>
                  <h3>Build a Water Wheel</h3>
                  <p>
                    The textbook activity uses an empty paper cup, five spoons
                    and a pencil or straw. The spoons are fixed around the cup
                    to make a wheel. When water is poured onto it, the wheel
                    moves.
                  </p>
                </div>
                <div className="water-wheel-demo">
                  <div
                    className={`demo-water-wheel ${answers.waterWheel ? "spinning" : ""}`}
                  >
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <b />
                  </div>
                  <button
                    className="energy-primary"
                    onClick={() =>
                      setAnswers((old) => ({ ...old, waterWheel: true }))
                    }
                  >
                    Pour water
                  </button>
                  {answers.waterWheel && (
                    <p className="energy-feedback correct">
                      The water pushes the spoons and turns the wheel!
                    </p>
                  )}
                </div>
              </div>

              {question(
                "water",
                "What makes the water wheel turn?",
                "What happens when water is poured onto the spoons?",
                [
                  "The water pushes the spoons",
                  "The wheel becomes heavier",
                  "The pencil pulls it",
                ],
                "The water pushes the spoons",
                "Flowing water pushes the spoons and makes the wheel rotate.",
              )}
            </section>
          )}

          {stage === 4 && (
            <section className="energy-stage-panel">
              <div className="energy-two-column">
                <div className="energy-text-card">
                  <span className="scene-kicker">A CLEANER WAY FORWARD</span>
                  <h3>Energy that is kinder to Earth</h3>
                  <p>
                    Much of the electricity we use comes from burning fuels like
                    coal. Burning coal creates smoke and harmful gases that
                    pollute the air and harm our health and environment.
                  </p>
                  <p>
                    Electricity generated using the Sun, wind or water does not
                    pollute the planet with smoke or waste. It is called
                    <strong> clean energy</strong>.
                  </p>
                  {factButton(
                    "clean",
                    "Three natural energy sources",
                    <p>
                      Solar panels use sunlight, windmills use moving air, and
                      fast-moving rivers or falling water can turn turbines to
                      generate electricity.
                    </p>,
                  )}
                </div>

                <div className="clean-energy-art">
                  <div className="clean-art-sun" />
                  <div className="clean-art-cloud" />
                  <div className="clean-art-hills" />
                  <div className="clean-art-panel">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="clean-art-turbine">
                    <div>
                      <i />
                      <i />
                      <i />
                    </div>
                    <b />
                  </div>
                  <div className="clean-art-river" />
                  <span className="clean-caption">SUN · WIND · WATER</span>
                </div>
              </div>

              <div className="energy-compare">
                <div className="compare-card coal-card">
                  <div className="coal-smoke">
                    <i />
                    <i />
                    <i />
                  </div>
                  <h3>Burning coal</h3>
                  <p>Produces smoke and harmful gases that pollute the air.</p>
                  <span className="compare-tag">Causes air pollution</span>
                </div>
                <div className="compare-card clean-card">
                  <div className="clean-leaves">
                    <i />
                    <i />
                  </div>
                  <h3>Clean energy</h3>
                  <p>
                    Sun, wind and water can generate electricity without smoke
                    or waste.
                  </p>
                  <span className="compare-tag">Cleaner for the planet</span>
                </div>
              </div>

              {question(
                "clean",
                "Choose clean energy",
                "Which sources can generate electricity without burning coal?",
                ["Sun, wind and water", "Only coal", "Only petrol and diesel"],
                "Sun, wind and water",
                "Energy generated from the Sun, wind and water is called clean energy.",
              )}
            </section>
          )}

          {isGame && (
            <section className="energy-game-panel">
              <div className="game-heading">
                <span className="scene-kicker">ACTIVITY 9 · TEXTBOOK GAME</span>
                <h2>Energy Flow Game</h2>
                <p>
                  Build a chain: choose an energy source, its type of energy and
                  what it helps us do.
                </p>
              </div>

              {!gameComplete ? (
                <>
                  <div className="game-progress-label">
                    <span>
                      Energy chain {gameStep + 1} of {chains.length}
                    </span>
                    <div>
                      <i
                        style={{
                          width: `${(gameStep / chains.length) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="energy-chain-slots">
                    {["SOURCE", "TYPE OF ENERGY", "USE"].map((label, index) => (
                      <div className="energy-chain-slot" key={label}>
                        <small>{label}</small>
                        <strong>
                          {gameSelections[index] || "Choose a card"}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="game-instruction">
                    {gameSelections.length === 0 &&
                      "First, choose an energy source."}
                    {gameSelections.length === 1 &&
                      "Now choose the type of energy."}
                    {gameSelections.length === 2 &&
                      "Finally, choose what it helps us do."}
                  </div>

                  <div className="energy-game-options">
                    {gameOptions[
                      gameSelections.length === 0
                        ? "source"
                        : gameSelections.length === 1
                          ? "form"
                          : "use"
                    ].map((option) => (
                      <button
                        key={option}
                        disabled={
                          gameSelections.includes(option) ||
                          Boolean(gameFeedback)
                        }
                        onClick={() => chooseGameOption(option)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>

                  {gameFeedback && (
                    <div
                      className={`energy-feedback ${gameFeedback.startsWith("Wonderful") ? "correct" : "retry"}`}
                    >
                      {gameFeedback}
                    </div>
                  )}

                  <button
                    className="game-reset"
                    onClick={() => {
                      setGameSelections([]);
                      setGameFeedback("");
                    }}
                  >
                    Reset this chain
                  </button>
                </>
              ) : (
                <div className="game-won">
                  <div className="game-trophy" />
                  <h3>All energy chains completed!</h3>
                  <p>
                    You matched the sources, types of energy and their uses.
                  </p>
                  <button className="energy-primary" onClick={restart}>
                    Play again
                  </button>
                </div>
              )}
            </section>
          )}

          <footer className="energy-controls">
            <button
              className="energy-secondary"
              onClick={() => goToStage(stage - 1)}
              disabled={stage === 0}
            >
              ← Previous
            </button>

            <span>
              {isGame
                ? "Complete all four energy chains"
                : attempted
                  ? "Activity attempted"
                  : questionReady
                    ? "Your turn — answer to continue"
                    : "Explore the scene before the challenge"}
            </span>

            {!isGame && (
              <button
                className="energy-primary"
                disabled={!attempted}
                onClick={() => {
                  if (stage === stages.length - 2) {
                    goToStage(5);
                  } else {
                    goToStage(stage + 1);
                  }
                }}
              >
                Next discovery →
              </button>
            )}
          </footer>
        </>
      )}
    </main>
  );
}
