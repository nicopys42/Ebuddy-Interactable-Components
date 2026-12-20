import React, { useEffect, useState } from "react";
import "./SourcesOfEnergy.css";

const lessons = [
  {
    eyebrow: "ENERGY SOURCE 01",
    title: "Food gives us energy",
    text: "The food we eat gives us the energy we need to move, play, learn and work. Animals also get energy from food to run, fly, swim, find food and protect themselves.",
    fact: "Our brain uses energy even when we are sitting, sleeping or thinking.",
    visual: "food",
    question: {
      text: "Where do humans and animals get energy to move?",
      options: ["From food", "From sunlight only", "From electricity"],
      answer: "From food",
      explain: "Food is a source of energy for all living things.",
    },
  },
  {
    eyebrow: "ENERGY SOURCE 02",
    title: "Energy from fuel",
    text: "Vehicles use fuels such as petrol and diesel to keep moving. At home, cooking gas is a fuel. In some places, people also use wood or coal for cooking.",
    fact: "Oil is the fuel that helps a diya keep burning.",
    visual: "fuel",
    question: {
      text: "Which of these is a fuel used by cars and scooters?",
      options: ["Petrol", "Water", "Wind"],
      answer: "Petrol",
      explain: "Petrol and diesel are sources of energy for vehicles.",
    },
  },
  {
    eyebrow: "THINK ABOUT IT",
    title: "Why should we use fuel carefully?",
    text: "Burning wood or coal creates smoke and pollution. Burning coal to produce electricity also releases harmful gases that pollute the air and affect our health and environment.",
    fact: "The textbook asks us to think about the problems caused by using too much wood or coal.",
    visual: "pollution",
    question: {
      text: "What can happen when wood or coal is burned?",
      options: ["Smoke and pollution", "Clean drinking water", "More oxygen"],
      answer: "Smoke and pollution",
      explain: "Burning wood and coal produces smoke and pollution, so they must be used carefully.",
    },
  },
  {
    eyebrow: "ENERGY SOURCE 03",
    title: "Electricity at work",
    text: "Electricity powers many things in our homes, schools and industries. It can make devices produce light, sound and heat, create movement, and provide cooling.",
    fact: "Even some vehicles can run on electricity!",
    visual: "electricity",
    question: {
      text: "What does a fan use electricity to produce?",
      options: ["Movement", "Food", "Fuel"],
      answer: "Movement",
      explain: "A fan uses electrical energy to move its blades and blow air.",
    },
  },
  {
    eyebrow: "SMART ENERGY",
    title: "Use electricity safely",
    text: "Never touch plugged-in wires or electrical devices with wet hands. Never put fingers or objects into sockets. Stay away from broken wires, fallen electric poles, electrical boxes and transformers. Tell an adult if something looks unsafe.",
    fact: "Energy efficiency means using less energy to do the same work. LED bulbs give light while using less electricity than incandescent or fluorescent bulbs.",
    visual: "safety",
    question: {
      text: "What should you do if you see a broken electric wire?",
      options: ["Stay away and tell an adult", "Touch it carefully", "Try to repair it"],
      answer: "Stay away and tell an adult",
      explain: "Stay away from broken wires and inform an adult immediately. Never try to repair electrical equipment yourself.",
    },
  },
  {
    eyebrow: "NATURAL ENERGY 01",
    title: "The power of sunlight",
    text: "The Sun gives us light and heat. Sunlight dries clothes and papads, warms water and can be used to generate electricity. Solar panels capture sunlight and turn it into electricity.",
    fact: "The Sun is the main source of energy for life on Earth. Bhadla Solar Park in Rajasthan is one of the largest solar power plants in the world.",
    visual: "sun",
    question: {
      text: "What do solar panels do?",
      options: ["Turn sunlight into electricity", "Turn wind into food", "Store flowing river water"],
      answer: "Turn sunlight into electricity",
      explain: "Solar panels capture sunlight and convert it into electricity.",
    },
  },
  {
    eyebrow: "NATURAL ENERGY 02",
    title: "The power of wind",
    text: "Moving air is wind. Wind can turn a pinwheel and spin windmills. Windmills can generate electricity. In the past, large sails helped ships travel across the seas using wind energy.",
    fact: "Traders from places like Gujarat and Tamil Nadu used wind-powered sailing ships to travel to Africa, Arabia and Southeast Asia.",
    visual: "wind",
    question: {
      text: "What makes a pinwheel rotate?",
      options: ["Moving air", "A battery", "Hot water"],
      answer: "Moving air",
      explain: "Wind pushes the pinwheel blades and makes them rotate.",
    },
  },
  {
    eyebrow: "NATURAL ENERGY 03",
    title: "The power of flowing water",
    text: "Moving water can turn a water wheel. Fast-moving rivers and falling water can also be used to generate electricity. In hilly areas, watermills called gharaats use flowing water to grind grains.",
    fact: "A simple water wheel can be made using a paper cup, spoons and a pencil.",
    visual: "water",
    question: {
      text: "What makes a water wheel turn?",
      options: ["Flowing water", "Dry sand", "Still air"],
      answer: "Flowing water",
      explain: "Flowing or falling water pushes the wheel and makes it spin.",
    },
  },
  {
    eyebrow: "CLEAN ENERGY",
    title: "Energy that cares for Earth",
    text: "Electricity generated using natural sources such as the Sun, wind and water does not pollute the planet with smoke or waste. This is called clean energy. We should use energy wisely and choose clean sources whenever possible.",
    fact: "Traditional houses in India used thick walls, small windows, open spaces and courtyards to make use of natural sunlight, wind and heat.",
    visual: "clean",
    question: {
      text: "Which group contains clean natural energy sources?",
      options: ["Sun, wind and water", "Coal, petrol and diesel", "Wood, coal and petrol"],
      answer: "Sun, wind and water",
      explain: "The textbook identifies energy from the Sun, wind and water as clean energy sources.",
    },
  },
];

const games = [
  {
    source: "Sun",
    type: "Heat",
    use: "Drying clothes",
    options: ["Heat", "Sound", "Movement"],
  },
  {
    source: "Wind",
    type: "Movement",
    use: "Turning a turbine",
    options: ["Light", "Movement", "Cooling"],
  },
  {
    source: "Water",
    type: "Movement",
    use: "Spinning a water wheel",
    options: ["Movement", "Sound", "Heat"],
  },
  {
    source: "Food",
    type: "Energy for living things",
    use: "Running and playing",
    options: ["Energy for living things", "Light", "Cooling"],
  },
];

function EnergyScene({ type }) {
  return (
    <div className={`energy-scene scene-${type}`}>
      {type === "food" && (
        <>
          <div className="food-sun" />
          <div className="food-person">
            <span className="person-head" />
            <span className="person-body" />
            <span className="person-leg leg-one" />
            <span className="person-leg leg-two" />
          </div>
          <div className="energy-rays">ENERGY IN ACTION</div>
          <div className="food-plate"><span /></div>
        </>
      )}

      {type === "fuel" && (
        <>
          <div className="fuel-road" />
          <div className="fuel-car">
            <span className="car-window" />
            <i className="car-wheel wheel-one" />
            <i className="car-wheel wheel-two" />
          </div>
          <div className="fuel-pump">
            <span className="pump-screen" />
            <span className="pump-hose" />
          </div>
        </>
      )}

      {type === "pollution" && (
        <>
          <div className="factory">
            <span className="factory-stack" />
            <span className="factory-window" />
          </div>
          <div className="smoke smoke-one" />
          <div className="smoke smoke-two" />
          <div className="smoke smoke-three" />
          <div className="pollution-ground" />
        </>
      )}

      {type === "electricity" && (
        <>
          <div className="electric-bulb"><span /></div>
          <div className="electric-wire" />
          <div className="electric-fan">
            <span className="fan-blade blade-one" />
            <span className="fan-blade blade-two" />
            <span className="fan-blade blade-three" />
            <span className="fan-centre" />
          </div>
        </>
      )}

      {type === "safety" && (
        <>
          <div className="safety-shield"><span>!</span></div>
          <div className="safety-wire" />
          <div className="safety-warning">STAY AWAY</div>
        </>
      )}

      {type === "sun" && (
        <>
          <div className="sun-disc" />
          <div className="sun-rays" />
          <div className="solar-panel">
            {Array.from({ length: 12 }, (_, i) => <span key={i} />)}
          </div>
          <div className="solar-ground" />
        </>
      )}

      {type === "wind" && (
        <>
          <div className="wind-cloud cloud-one" />
          <div className="wind-cloud cloud-two" />
          <div className="wind-turbine">
            <span className="turbine-hub" />
            <i className="turbine-blade turbine-blade-one" />
            <i className="turbine-blade turbine-blade-two" />
            <i className="turbine-blade turbine-blade-three" />
            <span className="turbine-pole" />
          </div>
          <div className="wind-lines"><i /><i /><i /></div>
        </>
      )}

      {type === "water" && (
        <>
          <div className="waterfall">
            <span /><span /><span />
          </div>
          <div className="water-wheel">
            {Array.from({ length: 8 }, (_, i) => <i key={i} />)}
            <b />
          </div>
          <div className="water-stream" />
        </>
      )}

      {type === "clean" && (
        <>
          <div className="clean-sun" />
          <div className="clean-hill hill-one" />
          <div className="clean-hill hill-two" />
          <div className="clean-turbine">
            <i /><i /><i /><b />
          </div>
          <div className="clean-panel" />
          <div className="clean-river" />
        </>
      )}
    </div>
  );
}

export default function SourcesOfEnergy() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(18);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [completed, setCompleted] = useState([]);
  const [gameIndex, setGameIndex] = useState(0);
  const [gameAnswer, setGameAnswer] = useState("");
  const [gameFeedback, setGameFeedback] = useState("");
  const [gameScore, setGameScore] = useState(0);
  const [showFact, setShowFact] = useState(false);
  const [paused, setPaused] = useState(false);

  const lesson = lessons[stage];
  const questionOpen = Boolean(feedback);

  useEffect(() => {
    if (stage >= lessons.length || paused || questionOpen || seconds <= 0) return;

    const timer = setInterval(() => {
      setSeconds((value) => Math.max(0, value - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, paused, questionOpen, seconds]);

  useEffect(() => {
    if (seconds === 0 && stage < lessons.length && !questionOpen) {
      setPaused(true);
    }
  }, [seconds, stage, questionOpen]);

  function submitAnswer(choice) {
    if (feedback) return;
    setAnswer(choice);
    setFeedback(choice === lesson.question.answer ? "correct" : "try-again");
  }

  function continueLesson() {
    setCompleted((old) => [...new Set([...old, stage])]);
    setFeedback("");
    setAnswer("");
    setPaused(false);
    setSeconds(18);
    setShowFact(false);
    setStage((old) => Math.min(old + 1, lessons.length));
  }

  function checkGame(choice) {
    if (gameFeedback) return;
    setGameAnswer(choice);
    if (choice === games[gameIndex].type) {
      setGameFeedback("correct");
      setGameScore((score) => score + 1);
    } else {
      setGameFeedback("try-again");
    }
  }

  function nextGame() {
    setGameAnswer("");
    setGameFeedback("");
    setGameIndex((old) => (old + 1) % games.length);
  }

  function restart() {
    setStage(0);
    setSeconds(18);
    setAnswer("");
    setFeedback("");
    setCompleted([]);
    setGameIndex(0);
    setGameAnswer("");
    setGameFeedback("");
    setGameScore(0);
    setPaused(false);
  }

  return (
    <div className="soe">
      <header className="soe-hero">
        <div className="soe-hero-copy">
          <span className="soe-kicker">CLASS 5 · ENERGY — HOW THINGS WORK</span>
          <h1>Sources of Energy</h1>
          <p>Discover where energy comes from and how it powers our everyday world.</p>
          <div className="soe-progress">
            <div><span style={{ width: `${(completed.length / lessons.length) * 100}%` }} /></div>
            <small>{completed.length} of {lessons.length} learning stops completed</small>
          </div>
        </div>
        <div className="soe-hero-orbit">
          <div className="orbit-sun" />
          <div className="orbit-planet" />
          <div className="orbit-ring" />
        </div>
      </header>

      {stage < lessons.length ? (
        <section className="soe-learning">
          <div className="soe-stage-top">
            <span>{lesson.eyebrow}</span>
            <span className="soe-timer">{paused ? "PAUSED" : `AUTO NEXT · ${seconds}s`}</span>
          </div>

          <div className="soe-lesson-grid">
            <div className="soe-visual-wrap">
              <EnergyScene type={lesson.visual} />
            </div>

            <div className="soe-lesson-copy">
              <span className="soe-step">STOP {stage + 1} / {lessons.length}</span>
              <h2>{lesson.title}</h2>
              <p>{lesson.text}</p>

              <button className="soe-fact-button" onClick={() => setShowFact((v) => !v)}>
                {showFact ? "Hide" : "Did you know?"}
                <span>{showFact ? "−" : "+"}</span>
              </button>
              {showFact && <div className="soe-fact-panel">{lesson.fact}</div>}

              {!questionOpen && (
                <div className="soe-question">
                  <h3>Quick check</h3>
                  <p>{lesson.question.text}</p>
                  <div className="soe-options">
                    {lesson.question.options.map((option) => (
                      <button
                        key={option}
                        onClick={() => submitAnswer(option)}
                        disabled={Boolean(feedback)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {questionOpen && (
                <div className={`soe-feedback ${feedback}`}>
                  <strong>{feedback === "correct" ? "Well done!" : "Good try!"}</strong>
                  <p>{feedback === "correct"
                    ? lesson.question.explain
                    : "Think about the explanation and try again."}</p>
                  {feedback === "try-again" ? (
                    <button onClick={() => { setFeedback(""); setAnswer(""); }}>
                      Try again
                    </button>
                  ) : (
                    <button onClick={continueLesson}>Continue learning</button>
                  )}
                </div>
              )}

              {!questionOpen && (
                <button className="soe-pause-button" onClick={() => setPaused((v) => !v)}>
                  {paused ? "Resume timer" : "Pause timer"}
                </button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="soe-game-section">
          <div className="soe-game-heading">
            <span>FINAL CHALLENGE</span>
            <h2>Energy Flow Game</h2>
            <p>Connect each energy source to the kind of energy it provides.</p>
            <div className="soe-score">Score: {gameScore}</div>
          </div>

          <div className="soe-chain">
            <div className="soe-chain-card">
              <small>SOURCE</small>
              <strong>{games[gameIndex].source}</strong>
            </div>
            <div className="soe-chain-arrow">→</div>
            <div className="soe-chain-card active">
              <small>TYPE OF ENERGY</small>
              <strong>{gameFeedback === "correct" ? games[gameIndex].type : "?"}</strong>
            </div>
            <div className="soe-chain-arrow">→</div>
            <div className="soe-chain-card">
              <small>USE</small>
              <strong>{games[gameIndex].use}</strong>
            </div>
          </div>

          <h3>Choose the correct type of energy</h3>
          <div className="soe-game-options">
            {games[gameIndex].options.map((option) => (
              <button
                key={option}
                className={gameAnswer === option ? "selected" : ""}
                onClick={() => checkGame(option)}
                disabled={gameFeedback === "correct"}
              >
                {option}
              </button>
            ))}
          </div>

          {gameFeedback && (
            <div className={`soe-feedback ${gameFeedback}`}>
              <strong>{gameFeedback === "correct" ? "Energy chain complete!" : "Not quite!"}</strong>
              <p>{gameFeedback === "correct"
                ? `${games[gameIndex].source} provides ${games[gameIndex].type.toLowerCase()} for ${games[gameIndex].use.toLowerCase()}.`
                : "Think about what this source makes happen. Try another option."}</p>
              {gameFeedback === "try-again" ? (
                <button onClick={() => { setGameAnswer(""); setGameFeedback(""); }}>Try again</button>
              ) : (
                <button onClick={nextGame}>Next energy chain</button>
              )}
            </div>
          )}

          <div className="soe-finish-card">
            <h3>Remember</h3>
            <p>Use energy wisely. Save electricity and choose clean energy sources such as the Sun, wind and water whenever possible.</p>
            <button onClick={restart}>Replay learning journey</button>
          </div>
        </section>
      )}
    </div>
  );
}