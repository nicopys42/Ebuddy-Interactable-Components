import React, { useEffect, useState } from "react";
import "./DayAndNight.css";

const stages = [
  "Meet the Sun and Earth",
  "Explore day and night",
  "Try the classroom activity",
  "Explore the globe",
  "Check what you learned",
];

const questions = [
  {
    question: "What causes day and night?",
    options: [
      "The Sun moves around the Earth",
      "The Earth rotates",
      "The Moon covers the Sun",
    ],
    answer: 1,
    explanation:
      "The Earth rotates. The side facing the Sun has day, while the side away from the Sun has night.",
  },
  {
    question: "Which side of the Earth experiences daytime?",
    options: [
      "The side facing the Sun",
      "The side away from the Sun",
      "Both sides equally",
    ],
    answer: 0,
    explanation:
      "The side receiving sunlight experiences day. The other side experiences night.",
  },
  {
    question: "What does the torch represent in the textbook demonstration?",
    options: ["The Moon", "The Sun", "The Earth"],
    answer: 1,
    explanation:
      "The torch represents the Sun and the globe represents the Earth.",
  },
];

function DayAndNight() {
  const [stage, setStage] = useState(0);
  const [rotating, setRotating] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [demoStep, setDemoStep] = useState(0);
  const [demoRunning, setDemoRunning] = useState(false);
  const [selectedSide, setSelectedSide] = useState("");
  const [activityMessage, setActivityMessage] = useState("");
  const [country, setCountry] = useState("");
  const [nightCountries, setNightCountries] = useState([]);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const [showFact, setShowFact] = useState(false);

  useEffect(() => {
    if (!demoRunning) return;

    const timer = setInterval(() => {
      setDemoStep((previous) => {
        if (previous >= 3) {
          setDemoRunning(false);
          return 0;
        }
        return previous + 1;
      });
    }, 2500);

    return () => clearInterval(timer);
  }, [demoRunning]);

  const nextStage = () => {
    setStage((previous) => Math.min(previous + 1, stages.length - 1));
    setDemoRunning(false);
  };

  const previousStage = () => {
    setStage((previous) => Math.max(previous - 1, 0));
    setDemoRunning(false);
  };

  const turnEarth = () => {
    setRotation((previous) => (previous + 45) % 360);
    setRotating(true);
  };

  const startDemo = () => {
    setDemoStep(0);
    setDemoRunning(true);
  };

  const addCountry = () => {
    const cleanCountry = country.trim();
    if (!cleanCountry) return;

    setNightCountries((previous) => [...previous, cleanCountry]);
    setCountry("");
  };

  const score = questions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.answer ? 1 : 0),
    0,
  );

  return (
    <div className="daynight">
      <header className="dn-intro">
        <div className="dn-eyebrow">
          <span className="dn-eyebrow-dot" />
          CHAPTER 9 · DISCOVERY 02
        </div>

        <h1>Day and Night</h1>
        <p className="dn-intro-text">
          Why does the day change into night, and the night become day? Let's
          explore the movement of our Earth.
        </p>

        <div className="dn-progress-info">
          <span>YOUR DISCOVERY JOURNEY</span>
          <strong>
            {stage + 1} / {stages.length}
          </strong>
        </div>

        <div className="dn-progress">
          <div style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
        </div>

        <div className="dn-stage-list">
          {stages.map((item, index) => (
            <button
              key={item}
              className={
                stage === index ? "active" : stage > index ? "done" : ""
              }
              onClick={() => {
                setStage(index);
                setDemoRunning(false);
              }}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {item}
            </button>
          ))}
        </div>
      </header>

      {stage === 0 && (
        <section className="dn-stage">
          <div className="dn-section-heading">
            <span>01 · LOOK AROUND YOU</span>
            <h2>The world keeps changing</h2>
            <p>
              The day changes into night and the night becomes day. The Sun
              seems to rise in the east, move across the sky and set in the
              west. So, is the Sun moving?
            </p>
          </div>

          <div className="dn-sky-scene">
            <div className="dn-sky-sun" />
            <div className="dn-sky-horizon" />
            <div className="dn-sky-hill dn-hill-one" />
            <div className="dn-sky-hill dn-hill-two" />
            <div className="dn-sky-house">
              <span />
            </div>
            <div className="dn-sky-caption">
              THE SUN APPEARS TO MOVE ACROSS THE SKY
            </div>
          </div>

          <div className="dn-question-card">
            <div className="dn-question-number">THINK ABOUT IT</div>
            <h3>What do you think causes day and night?</h3>
            <div className="dn-choice-grid">
              {[
                "The Sun moves around the Earth",
                "The Earth rotates",
                "The clouds cover the Sun",
              ].map((choice, index) => (
                <button
                  key={choice}
                  className={selectedSide === String(index) ? "selected" : ""}
                  onClick={() => {
                    setSelectedSide(String(index));
                    setActivityMessage(
                      index === 1
                        ? "Good thinking! Let's explore how the Earth rotates."
                        : "Interesting thought! Let's investigate using our Earth model.",
                    );
                  }}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {choice}
                </button>
              ))}
            </div>
            {activityMessage && (
              <div className="dn-feedback">{activityMessage}</div>
            )}
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="dn-stage">
          <div className="dn-section-heading">
            <span>02 · INTERACTIVE EARTH MODEL</span>
            <h2>One side has day. One side has night.</h2>
            <p>
              The Sun stays in one place. The Earth rotates. The side where
              sunlight falls has day, and the side with no sunlight has night.
            </p>
          </div>

          <div className="dn-space-lab">
            <div className="dn-sun-unit">
              <div className="dn-sun-rays" />
              <div className="dn-sun-ball" />
              <span>THE SUN</span>
              <small>Stays in one place</small>
            </div>

            <div className="dn-light-beam">
              <span />
              <span />
              <span />
            </div>

            <div className="dn-earth-unit">
              <div
                className={`dn-earth ${rotating ? "is-rotating" : ""}`}
                style={{
                  "--earth-angle": `${rotation}deg`,
                }}
              >
                <div className="dn-continent dn-continent-one" />
                <div className="dn-continent dn-continent-two" />
                <div className="dn-continent dn-continent-three" />
                <div className="dn-india-marker" />
                <div className="dn-night-shade" />
                <div className="dn-earth-shine" />
              </div>
              <div className="dn-earth-axis" />
              <span>THE EARTH</span>
              <small>Rotates on its axis</small>
            </div>

            <div className="dn-day-label">DAY</div>
            <div className="dn-night-label">NIGHT</div>
          </div>

          <div className="dn-model-controls">
            <button className="dn-primary-btn" onClick={turnEarth}>
              Rotate the Earth
              <span>↻</span>
            </button>
            <button
              className="dn-secondary-btn"
              onClick={() => {
                setRotation(0);
                setRotating(false);
              }}
            >
              Reset model
            </button>
          </div>

          <div className="dn-observation">
            <strong>Observe carefully</strong>
            <p>
              As the Earth turns, different parts face the Sun. A place moves
              into sunlight and experiences day. When it turns away from
              sunlight, it experiences night.
            </p>
          </div>

          <button
            className="dn-fact-toggle"
            onClick={() => setShowFact(!showFact)}
          >
            {showFact ? "Hide the explanation" : "Why does this happen?"}
            <span>{showFact ? "−" : "+"}</span>
          </button>

          {showFact && (
            <div className="dn-fact-panel">
              Like the torch in the demonstration, the Sun stays in one place.
              It is actually the Earth that rotates.
            </div>
          )}
        </section>
      )}

      {stage === 2 && (
        <section className="dn-stage">
          <div className="dn-section-heading">
            <span>03 · TEXTBOOK ACTIVITY 1</span>
            <h2>Become the Sun and the Earth</h2>
            <p>
              Try the classroom game. One student is the Sun and another student
              is the Earth.
            </p>
          </div>

          <div className="dn-roleplay">
            <div className="dn-role-sun">
              <div className="dn-role-sun-core" />
              <strong>THE SUN</strong>
              <span>Stand at the centre and stay in one place.</span>
            </div>
            <div className="dn-role-earth">
              <div className="dn-role-earth-ball">
                <span />
              </div>
              <strong>THE EARTH</strong>
              <span>Stand at a distance and slowly turn around.</span>
            </div>
          </div>

          <div className="dn-classroom-instructions">
            <h3>Let's play!</h3>
            <ol>
              <li>One student stands as the Sun at the centre.</li>
              <li>Another student stands at a distance as the Earth.</li>
              <li>The Earth student slowly turns around.</li>
              <li>
                When facing the Sun, say <strong>“Day, day, day!”</strong>
              </li>
              <li>
                When not facing the Sun, say{" "}
                <strong>“Night, night, night!”</strong>
              </li>
            </ol>
          </div>

          <div className="dn-simulation">
            <div className="dn-simulation-top">
              <span>TRY THE ROTATION</span>
              <strong>{demoStep % 2 === 0 ? "DAY" : "NIGHT"}</strong>
            </div>

            <div className={`dn-mini-scene ${demoRunning ? "playing" : ""}`}>
              <div className="dn-mini-sun" />
              <div className="dn-mini-earth">
                <div className="dn-mini-half" />
              </div>
              <div className="dn-mini-status">
                {demoRunning
                  ? demoStep % 2 === 0
                    ? "The Earth is facing the Sun"
                    : "The Earth is turned away from the Sun"
                  : "Press start to watch the demonstration"}
              </div>
            </div>

            <button
              className="dn-primary-btn"
              onClick={startDemo}
              disabled={demoRunning}
            >
              {demoRunning ? "Demonstration running..." : "Start demonstration"}
            </button>
          </div>
        </section>
      )}

      {stage === 3 && (
        <section className="dn-stage">
          <div className="dn-section-heading">
            <span>04 · DO YOU KNOW?</span>
            <h2>Let's explore our globe</h2>
            <p>
              A globe is a model that represents our Earth. It is shaped like a
              ball, just like the real Earth.
            </p>
          </div>

          <div className="dn-globe-facts">
            <div className="dn-fact-globe">
              <div className="dn-fact-globe-ball">
                <span className="dn-fact-land land-one" />
                <span className="dn-fact-land land-two" />
                <span className="dn-fact-land land-three" />
              </div>
              <span>OUR GLOBE</span>
            </div>

            <div className="dn-fact-copy">
              <div className="dn-fact-item">
                <span className="dn-fact-blue" />
                <div>
                  <strong>Seas and oceans</strong>
                  <p>
                    The blue part of the globe represents seas and oceans. They
                    cover about three-fourths of the Earth.
                  </p>
                </div>
              </div>
              <div className="dn-fact-item">
                <span className="dn-fact-green" />
                <div>
                  <strong>Land masses</strong>
                  <p>
                    The remaining parts are land masses, where we have all the
                    countries.
                  </p>
                </div>
              </div>
              <div className="dn-fact-item">
                <span className="dn-fact-gold" />
                <div>
                  <strong>Seas and oceans</strong>
                  <p>
                    Seas are usually smaller than oceans and partly enclosed by
                    land. Oceans are vast and open water bodies.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="dn-dong-card">
            <div className="dn-dong-sunrise">
              <div className="dn-dong-sun" />
              <div className="dn-dong-mountain" />
            </div>
            <div className="dn-dong-copy">
              <span>THE FIRST SUNRISE</span>
              <h3>Dong, Arunachal Pradesh</h3>
              <p>
                Dong is known as India's “First Village of the Sunrise”. It is
                the very first place where the Sun's rays touch Indian land each
                morning.
              </p>
            </div>
          </div>

          <div className="dn-findout">
            <span>TEXTBOOK · FIND OUT</span>
            <h3>
              When it is daytime in India, which countries will have night?
            </h3>
            <p>Study a globe and write down the countries you find.</p>
            <div className="dn-country-entry">
              <input
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") addCountry();
                }}
                placeholder="Enter a country you found..."
              />
              <button onClick={addCountry}>Add</button>
            </div>
            {nightCountries.length > 0 && (
              <div className="dn-country-list">
                {nightCountries.map((item, index) => (
                  <span key={`${item}-${index}`}>
                    {item}
                    <button
                      onClick={() =>
                        setNightCountries((previous) =>
                          previous.filter((_, i) => i !== index),
                        )
                      }
                      aria-label={`Remove ${item}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 4 && (
        <section className="dn-stage">
          <div className="dn-section-heading">
            <span>05 · QUICK KNOWLEDGE CHECK</span>
            <h2>Are you a day-and-night expert?</h2>
            <p>Choose the correct answer for each question.</p>
          </div>

          <div className="dn-quiz">
            {questions.map((item, index) => (
              <div className="dn-quiz-question" key={item.question}>
                <span>QUESTION {index + 1}</span>
                <h3>{item.question}</h3>
                <div className="dn-quiz-options">
                  {item.options.map((option, optionIndex) => (
                    <button
                      key={option}
                      className={
                        answers[index] === optionIndex ? "selected" : ""
                      }
                      onClick={() => {
                        setAnswers((previous) => ({
                          ...previous,
                          [index]: optionIndex,
                        }));
                        setChecked(false);
                      }}
                    >
                      <span>{String.fromCharCode(65 + optionIndex)}</span>
                      {option}
                    </button>
                  ))}
                </div>
                {checked && (
                  <div
                    className={`dn-answer-feedback ${
                      answers[index] === item.answer ? "correct" : "incorrect"
                    }`}
                  >
                    <strong>
                      {answers[index] === item.answer
                        ? "Correct!"
                        : "Not quite. Try to remember:"}
                    </strong>
                    <p>{item.explanation}</p>
                  </div>
                )}
              </div>
            ))}

            <button
              className="dn-primary-btn dn-check-btn"
              onClick={() => setChecked(true)}
              disabled={Object.keys(answers).length !== questions.length}
            >
              Check my answers
            </button>

            {checked && (
              <div className="dn-score">
                You got{" "}
                <strong>
                  {score} out of {questions.length}
                </strong>{" "}
                correct!
                <button
                  onClick={() => {
                    setAnswers({});
                    setChecked(false);
                  }}
                >
                  Try again
                </button>
              </div>
            )}
          </div>

          <div className="dn-finish-card">
            <div className="dn-finish-orbit">
              <div />
            </div>
            <h3>Discovery complete!</h3>
            <p>
              You explored how the Earth rotates and how this causes day and
              night.
            </p>
            <button
              className="dn-primary-btn"
              onClick={() => {
                setStage(0);
                setAnswers({});
                setChecked(false);
              }}
            >
              Explore again
            </button>
          </div>
        </section>
      )}

      <footer className="dn-navigation">
        <button
          className="dn-secondary-btn"
          onClick={previousStage}
          disabled={stage === 0}
        >
          ← Previous
        </button>
        <span>{stages[stage]}</span>
        <button
          className="dn-primary-btn"
          onClick={nextStage}
          disabled={stage === stages.length - 1}
        >
          Next discovery →
        </button>
      </footer>
    </div>
  );
}

export default DayAndNight;
