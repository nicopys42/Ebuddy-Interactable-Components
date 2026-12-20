import React, { useEffect, useState } from "react";
import "./EnergyAllAroundUs.css";

const zones = [
  { title: "Energy in our surroundings", time: 18 },
  { title: "Build an energy chain", time: 0 },
  { title: "Did you know?", time: 15 },
  { title: "Energy detective", time: 0 },
  { title: "My energy mission", time: 0 },
];

const sceneActions = [
  {
    id: "schoolbag",
    title: "A child carrying a school bag",
    source: "Food",
    detail: "Food gives our body energy to walk and carry things.",
    kind: "person",
  },
  {
    id: "car",
    title: "A moving vehicle",
    source: "Fuel",
    detail:
      "Many vehicles use fuel to move. Some vehicles can also run on electricity.",
    kind: "car",
  },
  {
    id: "sun",
    title: "Sunlight reaching the fields",
    source: "Sun",
    detail:
      "The Sun provides light and heat. Plants also use sunlight to grow.",
    kind: "sun",
  },
  {
    id: "bulb",
    title: "A light glowing inside a house",
    source: "Electricity",
    detail: "Electricity powers lights and many household devices.",
    kind: "bulb",
  },
  {
    id: "cook",
    title: "Food being cooked",
    source: "Fuel",
    detail:
      "Fuel is used for cooking. The source of energy depends on the cooking method.",
    kind: "cook",
  },
  {
    id: "cycle",
    title: "A person riding a bicycle",
    source: "Food",
    detail: "The rider uses energy from food to pedal and move.",
    kind: "cycle",
  },
];

const chains = [
  {
    source: "Sun",
    type: "Heat",
    use: "Drying clothes",
    explanation: "The Sun's heat helps water evaporate and dries clothes.",
  },
  {
    source: "Wind",
    type: "Movement",
    use: "Turning a turbine",
    explanation:
      "Moving air turns windmill blades and can generate electricity.",
  },
  {
    source: "Water",
    type: "Movement",
    use: "Turning a water wheel",
    explanation: "Flowing water pushes the wheel and makes it rotate.",
  },
  {
    source: "Food",
    type: "Movement",
    use: "Running",
    explanation: "Our body gets energy from food to walk, run and work.",
  },
];

const gameCards = {
  source: ["Sun", "Wind", "Water", "Food", "Fuel", "Electricity"],
  type: ["Heat", "Light", "Movement", "Sound"],
  use: [
    "Drying clothes",
    "Turning a turbine",
    "Turning a water wheel",
    "Running",
    "Lighting a bulb",
    "Cooking",
  ],
};

const reflections = [
  {
    question:
      "What might happen if there is no electricity in your house for a day?",
    options: [
      "Some electrical devices will not work",
      "The Sun will stop shining",
      "Food will stop giving energy",
    ],
    answer: 0,
    why: "Lights and electrical devices may not work, so we need to think about how we use and save electricity.",
  },
  {
    question:
      "Why is solar or wind energy better than energy produced by burning coal?",
    options: [
      "They produce more smoke",
      "They are clean sources and do not pollute with smoke or waste",
      "They can only be used at night",
    ],
    answer: 1,
    why: "The textbook describes electricity from the Sun, wind and water as clean energy because it does not pollute the planet with smoke or waste.",
  },
  {
    question: "Which pair shows stored energy?",
    options: [
      "A battery and food stored in our body",
      "An empty cup and a stone",
      "A shadow and a window",
    ],
    answer: 0,
    why: "Our body stores energy from food, and batteries also contain stored energy.",
  },
  {
    question: "What is one useful way to save energy at home?",
    options: [
      "Leave lights on in empty rooms",
      "Keep devices running all day",
      "Switch off lights and devices when they are not needed",
    ],
    answer: 2,
    why: "Using energy wisely and avoiding unnecessary use helps save energy.",
  },
];

export default function EnergyAllAroundUs() {
  const [zone, setZone] = useState(0);
  const [seconds, setSeconds] = useState(zones[0].time);
  const [selectedAction, setSelectedAction] = useState(null);
  const [actionAnswers, setActionAnswers] = useState({});
  const [gameRound, setGameRound] = useState(0);
  const [gameStep, setGameStep] = useState(0);
  const [gamePicks, setGamePicks] = useState([]);
  const [gameMessage, setGameMessage] = useState("");
  const [gameScore, setGameScore] = useState(0);
  const [facts, setFacts] = useState({});
  const [reflectionIndex, setReflectionIndex] = useState(0);
  const [reflectionAnswer, setReflectionAnswer] = useState(null);
  const [reflectionDone, setReflectionDone] = useState(0);
  const [homeChoices, setHomeChoices] = useState([]);
  const [diary, setDiary] = useState(["", "", ""]);
  const [missionComplete, setMissionComplete] = useState(false);

  const isTimed = zone === 0 || zone === 2;
  const isPaused = selectedAction !== null || reflectionAnswer !== null;

  useEffect(() => {
    if (!isTimed || seconds <= 0 || isPaused) return;

    const timer = setInterval(() => {
      setSeconds((s) => Math.max(0, s - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [zone, seconds, isTimed, isPaused]);

  const moveTo = (next) => {
    const safe = Math.max(0, Math.min(next, zones.length - 1));
    setZone(safe);
    setSeconds(zones[safe].time);
    setSelectedAction(null);
    setReflectionAnswer(null);
    setSelectedAction(null);
  };

  const chooseAction = (action) => {
    setSelectedAction(action);
    setActionAnswers((old) => ({ ...old, [action.id]: action.source }));
  };

  const selectGameCard = (value) => {
    if (gamePicks.includes(value) || gamePicks.length >= 3) return;

    const next = [...gamePicks, value];
    setGamePicks(next);

    if (next.length === 3) {
      const target = chains[gameRound];
      const correct =
        next[0] === target.source &&
        next[1] === target.type &&
        next[2] === target.use;

      if (correct) {
        setGameMessage(target.explanation);
        setGameScore((s) => s + 1);
      } else {
        setGameMessage(
          "Let's try again. Remember: source → type of energy → use.",
        );
      }
    }
  };

  const nextGame = () => {
    if (gamePicks.length !== 3) return;

    const target = chains[gameRound];
    const correct =
      gamePicks[0] === target.source &&
      gamePicks[1] === target.type &&
      gamePicks[2] === target.use;

    if (correct) {
      if (gameRound === chains.length - 1) {
        moveTo(2);
      } else {
        setGameRound((r) => r + 1);
      }
    }

    setGamePicks([]);
    setGameMessage("");
  };

  const answerReflection = (index) => {
    if (reflectionAnswer !== null) return;
    setReflectionAnswer(index);
    setReflectionDone((n) => n + 1);
  };

  const nextReflection = () => {
    if (reflectionIndex < reflections.length - 1) {
      setReflectionIndex((n) => n + 1);
      setReflectionAnswer(null);
    } else {
      moveTo(4);
    }
  };

  const toggleHomeChoice = (value) => {
    setHomeChoices((old) =>
      old.includes(value)
        ? old.filter((item) => item !== value)
        : [...old, value],
    );
  };

  const restart = () => {
    setZone(0);
    setSeconds(zones[0].time);
    setSelectedAction(null);
    setActionAnswers({});
    setGameRound(0);
    setGamePicks([]);
    setGameMessage("");
    setGameScore(0);
    setFacts({});
    setReflectionIndex(0);
    setReflectionAnswer(null);
    setReflectionDone(0);
    setHomeChoices([]);
    setDiary(["", "", ""]);
    setMissionComplete(false);
  };

  const currentReflection = reflections[reflectionIndex];

  return (
    <main className="energy-all">
      <header className="eaa-hero">
        <div className="eaa-hero-copy">
          <span className="eaa-kicker">
            CLASS 5 · CHAPTER 7 · FINAL DISCOVERY
          </span>
          <h1>Energy All Around Us</h1>
          <p>Look closely! Energy is at work everywhere around us.</p>
          <div className="eaa-hero-tags">
            <span>Observe</span>
            <span>Match</span>
            <span>Discover</span>
            <span>Create</span>
          </div>
        </div>
        <div className="eaa-hero-art" aria-hidden="true">
          <div className="eaa-hero-sun" />
          <div className="eaa-hero-cloud" />
          <div className="eaa-hero-house">
            <i />
            <i />
            <i />
          </div>
          <div className="eaa-hero-tree">
            <i />
            <b />
          </div>
          <div className="eaa-hero-hill" />
        </div>
      </header>

      <section className="eaa-progress">
        <div className="eaa-progress-top">
          <span>YOUR FINAL CHAPTER JOURNEY</span>
          <strong>
            {zone + 1} / {zones.length}
          </strong>
        </div>
        <div className="eaa-progress-track">
          <div style={{ width: `${((zone + 1) / zones.length) * 100}%` }} />
        </div>
        <div className="eaa-zone-nav">
          {zones.map((item, i) => (
            <button
              key={item.title}
              className={zone === i ? "active" : zone > i ? "visited" : ""}
              onClick={() => moveTo(i)}
            >
              <span>{i + 1}</span>
              <small>{item.title}</small>
            </button>
          ))}
        </div>
      </section>

      <div className="eaa-stage-heading">
        <div>
          <span>DISCOVERY {zone + 1}</span>
          <h2>{zones[zone].title}</h2>
        </div>
        {isTimed && (
          <div className={`eaa-clock ${isPaused ? "paused" : ""}`}>
            <i />{" "}
            {isPaused
              ? "Paused for you"
              : seconds > 0
                ? `${seconds}s`
                : "Explore now"}
          </div>
        )}
      </div>

      {zone === 0 && (
        <section className="eaa-panel">
          <div className="eaa-intro-row">
            <div>
              <span className="eaa-label">LOOK AT THE NEIGHBOURHOOD</span>
              <h3>What is happening around us?</h3>
              <p>
                Explore the scene. Select each activity to discover the source
                of energy it uses.
              </p>
            </div>
            <div className="eaa-scene-sun" />
          </div>

          <div className="eaa-neighbourhood">
            <div className="eaa-scene-sky">
              <div className="eaa-sun-disc" />
              <div className="eaa-cloud cloud-a" />
              <div className="eaa-cloud cloud-b" />
              <div className="eaa-field" />
              <div className="eaa-road" />
              <button
                className="eaa-scene-object schoolbag"
                onClick={() => chooseAction(sceneActions[0])}
                aria-label="Child carrying a school bag"
              >
                <i className="person-head" />
                <i className="person-body" />
                <i className="person-bag" />
                <span />
              </button>
              <button
                className="eaa-scene-object car"
                onClick={() => chooseAction(sceneActions[1])}
                aria-label="Moving vehicle"
              >
                <i />
                <b />
                <span />
              </button>
              <button
                className="eaa-scene-object field-sun"
                onClick={() => chooseAction(sceneActions[2])}
                aria-label="Sunlight on fields"
              >
                <i />
              </button>
              <button
                className="eaa-scene-object house-bulb"
                onClick={() => chooseAction(sceneActions[3])}
                aria-label="Light inside a house"
              >
                <i />
                <b />
              </button>
              <button
                className="eaa-scene-object cooking"
                onClick={() => chooseAction(sceneActions[4])}
                aria-label="Cooking"
              >
                <i />
                <b />
                <span />
              </button>
              <button
                className="eaa-scene-object bicycle"
                onClick={() => chooseAction(sceneActions[5])}
                aria-label="Person riding a bicycle"
              >
                <i />
                <b />
                <span />
              </button>
              <div className="eaa-scene-caption">
                SELECT AN ACTIVITY TO EXPLORE
              </div>
            </div>
          </div>

          <div className="eaa-action-grid">
            {sceneActions.map((action) => (
              <button
                key={action.id}
                className={selectedAction?.id === action.id ? "selected" : ""}
                onClick={() => chooseAction(action)}
              >
                <span>{action.title}</span>
                <small>
                  {actionAnswers[action.id]
                    ? `Energy source: ${actionAnswers[action.id]}`
                    : "Tap to discover"}
                </small>
              </button>
            ))}
          </div>

          {selectedAction && (
            <div className="eaa-action-detail">
              <button
                className="eaa-close"
                onClick={() => setSelectedAction(null)}
              >
                ×
              </button>
              <span className="eaa-label">ENERGY DISCOVERED</span>
              <h4>{selectedAction.title}</h4>
              <strong>{selectedAction.source}</strong>
              <p>{selectedAction.detail}</p>
            </div>
          )}

          <div className="eaa-note">
            <strong>Remember:</strong> Energy makes things move, light up,
            produce sound, do work and change temperature.
          </div>
          <button className="eaa-primary" onClick={() => moveTo(1)}>
            Play the Energy Flow Game →
          </button>
        </section>
      )}

      {zone === 1 && (
        <section className="eaa-panel eaa-game">
          <div className="eaa-game-top">
            <div>
              <span className="eaa-label">TEXTBOOK ACTIVITY 9</span>
              <h3>Energy Flow Game</h3>
              <p>
                Build a correct energy chain by choosing one card from each
                column.
              </p>
            </div>
            <div className="eaa-score">
              <strong>{gameScore}</strong>
              <small>Chains built</small>
            </div>
          </div>

          <div className="eaa-chain-progress">
            {chains.map((_, i) => (
              <span
                key={i}
                className={
                  i < gameRound ? "done" : i === gameRound ? "current" : ""
                }
              />
            ))}
          </div>
          {gameRound < chains.length && (
            <>
              <div className="eaa-round-title">
                Challenge {gameRound + 1} of {chains.length}
              </div>
              <div className="eaa-chain-columns">
                {[
                  { title: "1. SOURCE", values: gameCards.source },
                  { title: "2. ENERGY TYPE", values: gameCards.type },
                  { title: "3. USE", values: gameCards.use },
                ].map((column, col) => (
                  <div className="eaa-chain-column" key={column.title}>
                    <h4>{column.title}</h4>
                    {column.values.map((value) => (
                      <button
                        key={value}
                        disabled={
                          gamePicks.length > col || gamePicks.includes(value)
                        }
                        className={gamePicks[col] === value ? "picked" : ""}
                        onClick={() => selectGameCard(value)}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              <div className="eaa-chain-preview">
                {["Source", "Type", "Use"].map((label, i) => (
                  <div key={label}>
                    <small>{label}</small>
                    <strong>{gamePicks[i] || "Choose a card"}</strong>
                  </div>
                ))}
              </div>
              {gameMessage && (
                <div
                  className={`eaa-feedback ${gameMessage.includes("Let's") ? "retry" : "correct"}`}
                >
                  {gameMessage}
                </div>
              )}
              <div className="eaa-game-actions">
                <button
                  className="eaa-secondary"
                  onClick={() => {
                    setGamePicks([]);
                    setGameMessage("");
                  }}
                >
                  Reset chain
                </button>
                <button
                  className="eaa-primary"
                  disabled={
                    gamePicks.length !== 3 ||
                    !gameMessage ||
                    gameMessage.startsWith("Let's")
                  }
                  onClick={nextGame}
                >
                  {gameRound === chains.length - 1
                    ? "Finish game"
                    : "Next chain →"}
                </button>
              </div>
            </>
          )}
          {gameRound >= chains.length && (
            <div className="eaa-complete-card">
              <h3>All energy chains completed!</h3>
              <p>You matched sources, types of energy and their uses.</p>
              <button className="eaa-primary" onClick={() => moveTo(2)}>
                Discover more →
              </button>
            </div>
          )}
        </section>
      )}

      {zone === 2 && (
        <section className="eaa-panel">
          <span className="eaa-label">OPEN A DISCOVERY CARD</span>
          <h3>Did you know?</h3>
          <p>Tap each card to reveal an interesting fact from your textbook.</p>
          <div className="eaa-fact-grid">
            <button
              className={facts.body ? "open" : ""}
              onClick={() => setFacts((f) => ({ ...f, body: !f.body }))}
            >
              <span className="eaa-fact-number">01</span>
              <strong>Our body stores energy</strong>
              <small>{facts.body ? "Close fact −" : "Reveal fact +"}</small>
              {facts.body && (
                <p>
                  Our body stores energy for future use. We can still run or
                  walk even if we skip a meal because our body uses stored
                  energy. Batteries in torches and toys also contain stored
                  energy.
                </p>
              )}
            </button>
            <button
              className={facts.vaastu ? "open" : ""}
              onClick={() => setFacts((f) => ({ ...f, vaastu: !f.vaastu }))}
            >
              <span className="eaa-fact-number">02</span>
              <strong>Buildings and nature</strong>
              <small>{facts.vaastu ? "Close fact −" : "Reveal fact +"}</small>
              {facts.vaastu && (
                <p>
                  Vaastu Shastra describes planning buildings in harmony with
                  nature. Room and window placement, open spaces and courtyards
                  can make use of sunlight, wind and heat.
                </p>
              )}
            </button>
            <button
              className={facts.sun ? "open" : ""}
              onClick={() => setFacts((f) => ({ ...f, sun: !f.sun }))}
            >
              <span className="eaa-fact-number">03</span>
              <strong>The Sun's amazing energy</strong>
              <small>{facts.sun ? "Close fact −" : "Reveal fact +"}</small>
              {facts.sun && (
                <p>
                  The textbook explains that the Sun gives Earth more energy in
                  one hour than all humans use in a whole year.
                </p>
              )}
            </button>
            <button
              className={facts.plants ? "open" : ""}
              onClick={() => setFacts((f) => ({ ...f, plants: !f.plants }))}
            >
              <span className="eaa-fact-number">04</span>
              <strong>A clever plant strategy</strong>
              <small>{facts.plants ? "Close fact −" : "Reveal fact +"}</small>
              {facts.plants && (
                <p>
                  Some plants in deserts open only at night to save water and
                  energy.
                </p>
              )}
            </button>
          </div>
          <div className="eaa-note">
            <strong>Think about it:</strong> Energy is all around us—in food,
            fuel, electricity and natural sources such as the Sun, wind and
            water.
          </div>
          <button className="eaa-primary" onClick={() => moveTo(3)}>
            Become an energy detective →
          </button>
        </section>
      )}

      {zone === 3 && (
        <section className="eaa-panel">
          <span className="eaa-label">LET US REFLECT</span>
          <h3>Energy Detective</h3>
          <p>
            Think carefully and choose an answer. The explanation will help you
            understand the idea.
          </p>
          <div className="eaa-question-count">
            Question {reflectionIndex + 1} of {reflections.length}
          </div>
          <div className="eaa-question-card">
            <h4>{currentReflection.question}</h4>
            <div className="eaa-answer-list">
              {currentReflection.options.map((option, i) => (
                <button
                  key={option}
                  disabled={reflectionAnswer !== null}
                  className={
                    reflectionAnswer === i
                      ? i === currentReflection.answer
                        ? "correct"
                        : "wrong"
                      : ""
                  }
                  onClick={() => answerReflection(i)}
                >
                  <span>{String.fromCharCode(65 + i)}</span>
                  {option}
                </button>
              ))}
            </div>
            {reflectionAnswer !== null && (
              <div
                className={`eaa-feedback ${reflectionAnswer === currentReflection.answer ? "correct" : "retry"}`}
              >
                <strong>
                  {reflectionAnswer === currentReflection.answer
                    ? "Well done!"
                    : "Good try!"}
                </strong>
                <p>{currentReflection.why}</p>
              </div>
            )}
            {reflectionAnswer !== null && (
              <button className="eaa-primary" onClick={nextReflection}>
                {reflectionIndex === reflections.length - 1
                  ? "Continue to my mission →"
                  : "Next question →"}
              </button>
            )}
          </div>
        </section>
      )}

      {zone === 4 && (
        <section className="eaa-panel">
          <span className="eaa-label">CREATE AND SHARE</span>
          <h3>My Energy Mission</h3>
          <p>
            Use what you have learned to plan a home that makes wise use of
            energy.
          </p>

          <div className="eaa-mission-grid">
            <div className="eaa-home-builder">
              <h4>Build a clean-energy home</h4>
              <p>Select features you would include in your home.</p>
              <div className="eaa-home-scene">
                <div className="eaa-home-sun" />
                <div className="eaa-home-roof" />
                <div className="eaa-home-body">
                  <i />
                  <i />
                  <b />
                </div>
                <div className="eaa-home-tree" />
              </div>
              <div className="eaa-home-options">
                {[
                  "Solar panels",
                  "Windows for sunlight",
                  "Open spaces for fresh air",
                  "Use wind energy",
                  "Save electricity",
                ].map((choice) => (
                  <button
                    key={choice}
                    className={homeChoices.includes(choice) ? "chosen" : ""}
                    onClick={() => toggleHomeChoice(choice)}
                  >
                    <span>{homeChoices.includes(choice) ? "✓" : "+"}</span>
                    {choice}
                  </button>
                ))}
              </div>
              <p className="eaa-selection-count">
                {homeChoices.length} features selected
              </p>
            </div>

            <div className="eaa-diary">
              <h4>My energy diary</h4>
              <p>Record three ways you used energy today.</p>
              {diary.map((entry, i) => (
                <label key={i}>
                  <span>Activity {i + 1}</span>
                  <input
                    value={entry}
                    onChange={(e) =>
                      setDiary((old) =>
                        old.map((v, j) => (j === i ? e.target.value : v)),
                      )
                    }
                    placeholder={
                      [
                        "Example: Used a fan",
                        "Example: Walked to school",
                        "Example: Cooked food",
                      ][i]
                    }
                  />
                </label>
              ))}
              <div className="eaa-note">
                Also think about how often you used electricity and fuel today.
              </div>
            </div>
          </div>

          <button
            className="eaa-primary eaa-finish-button"
            disabled={homeChoices.length === 0 || diary.every((v) => !v.trim())}
            onClick={() => setMissionComplete(true)}
          >
            Complete my energy mission
          </button>

          {missionComplete && (
            <div className="eaa-finish-card">
              <div className="eaa-finish-sun" />
              <span className="eaa-label">CHAPTER 7 COMPLETE</span>
              <h3>You are an Energy Explorer!</h3>
              <p>
                You explored energy in everyday life, built energy chains,
                discovered stored energy and planned a cleaner home.
              </p>
              <strong>
                Use energy wisely. Choose clean sources whenever possible.
              </strong>
              <div>
                <button className="eaa-primary" onClick={restart}>
                  Explore again ↻
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <footer className="eaa-footer">
        <button
          className="eaa-secondary"
          disabled={zone === 0}
          onClick={() => moveTo(zone - 1)}
        >
          ← Previous
        </button>
        <span>Energy — How Things Work</span>
        <button
          className="eaa-primary"
          disabled={zone === 4}
          onClick={() => moveTo(zone + 1)}
        >
          Next discovery →
        </button>
      </footer>
    </main>
  );
}
