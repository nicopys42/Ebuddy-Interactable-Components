import React, { useEffect, useRef, useState } from "react";
import "./NatureHasNoBoundaries.css";

const stages = [
  { title: "Nature moves freely", label: "DISCOVER" },
  { title: "Meet the travelling birds", label: "STORY TIME" },
  { title: "A journey across countries", label: "FOLLOW THE JOURNEY" },
  { title: "Why are these birds important?", label: "DISCOVER THE CONNECTION" },
  { title: "Become a bird explorer", label: "YOUR TURN" },
  { title: "Check what you learned", label: "QUICK CHECK" },
];

const quizQuestions = [
  {
    question: "What does 'Nature has no boundaries' mean?",
    options: [
      "Nature can move freely across countries",
      "Animals must stay in one country",
      "Clouds cannot cross mountains",
    ],
    answer: 0,
    explanation:
      "Correct! Air, water, clouds, seeds and animals move freely across the world.",
  },
  {
    question: "Where do rosy starlings travel from every winter?",
    options: [
      "Australia and Africa",
      "Southern Russia, Mongolia and nearby countries",
      "South America",
    ],
    answer: 1,
    explanation:
      "Rosy starlings travel from southern Russia, Mongolia and nearby countries to India.",
  },
  {
    question: "Why do rosy starlings visit India?",
    options: [
      "To find snow",
      "To build houses",
      "To enjoy warm weather and find food",
    ],
    answer: 2,
    explanation:
      "India's warm weather and food make it a suitable winter destination for these birds.",
  },
  {
    question: "How do rosy starlings help farmers?",
    options: [
      "They eat locusts and grasshoppers",
      "They water the crops",
      "They plant seeds in fields",
    ],
    answer: 0,
    explanation:
      "They eat locusts and grasshoppers that can harm crops. This helps farmers.",
  },
];

const journeyStops = [
  { name: "Southern Russia", x: 55, y: 18 },
  { name: "Mongolia", x: 79, y: 29 },
  { name: "India", x: 66, y: 66 },
];

function NatureHasNoBoundaries() {
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [seconds, setSeconds] = useState(22);
  const [selectedRoute, setSelectedRoute] = useState("");
  const [routeChecked, setRouteChecked] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [birdChoice, setBirdChoice] = useState("");
  const [postcardRevealed, setPostcardRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef(null);

  const currentStage = stages[stage];

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const goToStage = (nextStage) => {
    stopTimer();
    setStage(Math.max(0, Math.min(nextStage, stages.length - 1)));
    setSeconds(22);
    setPlaying(nextStage < 4);
  };

  useEffect(() => {
    if (!playing || stage >= 4 || finished) {
      stopTimer();
      return;
    }

    timerRef.current = setInterval(() => {
      setSeconds((previous) => {
        if (previous <= 1) {
          setStage((current) => Math.min(current + 1, 4));
          setPlaying(false);
          return 22;
        }
        return previous - 1;
      });
    }, 1000);

    return stopTimer;
  }, [playing, stage, finished]);

  useEffect(() => {
    return () => stopTimer();
  }, []);

  const togglePlayback = () => {
    setPlaying((value) => !value);
  };

  const resetLesson = () => {
    stopTimer();
    setStage(0);
    setPlaying(true);
    setSeconds(22);
    setSelectedRoute("");
    setRouteChecked(false);
    setQuizIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setAnswers([]);
    setBirdChoice("");
    setPostcardRevealed(false);
    setFinished(false);
  };

  const checkRoute = () => {
    if (!selectedRoute) return;
    setRouteChecked(true);
  };

  const chooseAnswer = (index) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(index);
    setPlaying(false);

    const correct = index === quizQuestions[quizIndex].answer;
    if (correct) setScore((value) => value + 1);

    setAnswers((previous) => [...previous, correct]);
  };

  const nextQuestion = () => {
    if (selectedAnswer === null) return;

    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex((value) => value + 1);
      setSelectedAnswer(null);
    } else {
      setFinished(true);
    }
  };

  const restartQuiz = () => {
    setQuizIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setAnswers([]);
    setFinished(false);
  };

  const question = quizQuestions[quizIndex];

  return (
    <div className="nature-boundaries">
      <div className="nb-topbar">
        <div>
          <span className="nb-eyebrow">CHAPTER 10 · TOPIC 02</span>
          <h2>Nature Has No Boundaries</h2>
          <p>Let's follow nature as it travels around our planet!</p>
        </div>

        <div className="nb-progress-wrap">
          <span>YOUR EXPLORATION</span>
          <strong>
            {stage + 1} / {stages.length}
          </strong>
          <div className="nb-progress">
            <div style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="nb-stage-tabs">
        {stages.map((item, index) => (
          <button
            type="button"
            key={item.title}
            className={
              stage === index ? "active" : stage > index ? "completed" : ""
            }
            onClick={() => goToStage(index)}
          >
            <span>{index + 1}</span>
            <small>{item.label}</small>
          </button>
        ))}
      </div>

      <div className="nb-stage-heading">
        <div>
          <span className="nb-kicker">{currentStage.label}</span>
          <h3>{currentStage.title}</h3>
        </div>

        {stage < 4 && (
          <div className="nb-auto-control">
            <span className={playing ? "nb-live-dot" : "nb-paused-dot"} />
            {playing ? `Auto exploring · ${seconds}s` : "Paused"}
            <button type="button" onClick={togglePlayback}>
              {playing ? "Pause" : "Resume"}
            </button>
          </div>
        )}
      </div>

      {/* STAGE 1 — Nature moves freely */}
      {stage === 0 && (
        <section className="nb-scene nb-nature-scene">
          <div className="nb-scene-intro">
            <span className="nb-scene-tag">LOOK AT OUR PLANET</span>
            <h3>Can nature see country borders?</h3>
            <p>
              Imagine looking at Earth from high above. We can see land and
              oceans, but nature does not stop at the lines drawn between
              countries!
            </p>
          </div>

          <div className="nb-earth-stage">
            <div className="nb-sky-cloud cloud-a" />
            <div className="nb-sky-cloud cloud-b" />
            <div className="nb-wind wind-a" />
            <div className="nb-wind wind-b" />

            <div className="nb-earth-globe">
              <div className="nb-earth-land land-a" />
              <div className="nb-earth-land land-b" />
              <div className="nb-earth-land land-c" />
              <div className="nb-earth-shine" />
              <div className="nb-earth-orbit">
                <span className="nb-orbit-seed" />
              </div>
            </div>

            <div className="nb-nature-traveller traveller-bird">
              <svg viewBox="0 0 100 55" aria-hidden="true">
                <path d="M5 36 Q27 2 50 30 Q72 0 95 36 Q69 20 50 42 Q30 20 5 36Z" />
              </svg>
            </div>
            <div className="nb-nature-traveller traveller-seed">
              <span />
            </div>
            <div className="nb-nature-traveller traveller-cloud">
              <span />
            </div>
            <div className="nb-nature-traveller traveller-drop">
              <span />
            </div>
          </div>

          <div className="nb-nature-facts">
            {[
              ["Air", "Moves from place to place", "nb-fact-air"],
              ["Water", "Flows through connected oceans", "nb-fact-water"],
              ["Clouds", "Travel with moving air", "nb-fact-cloud"],
              ["Seeds", "Can be carried by wind", "nb-fact-seed"],
              ["Animals", "Move across different regions", "nb-fact-animal"],
            ].map(([name, description, className]) => (
              <div className={`nb-fact-card ${className}`} key={name}>
                <span className="nb-fact-icon" />
                <strong>{name}</strong>
                <small>{description}</small>
              </div>
            ))}
          </div>

          <div className="nb-teaching-note">
            <strong>Remember this!</strong>
            <p>
              Nature has no boundaries. Air, water, clouds, seeds and animals
              move freely across the world.
            </p>
          </div>
        </section>
      )}

      {/* STAGE 2 — Rosy starlings */}
      {stage === 1 && (
        <section className="nb-scene nb-bird-scene">
          <div className="nb-story-intro">
            <span className="nb-scene-tag">
              STORY 1 · THE TRAVELLING BIRDS!
            </span>
            <h3>Meet the rosy starlings</h3>
            <p>
              Have you seen pink and black birds flying together in big groups?
              They are called rosy starlings!
            </p>
          </div>

          <div className="nb-bird-sky">
            <div className="nb-sun" />
            <div className="nb-sky-cloud bird-cloud-one" />
            <div className="nb-sky-cloud bird-cloud-two" />
            <div className="nb-bird-flock flock-one">
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} style={{ "--bird-delay": `${i * 0.16}s` }}>
                  <svg viewBox="0 0 50 34">
                    <path d="M2 22 Q13 2 25 17 Q38 0 49 22 Q34 12 25 27 Q13 12 2 22Z" />
                  </svg>
                </span>
              ))}
            </div>
            <div className="nb-bird-flock flock-two">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} style={{ "--bird-delay": `${i * 0.2}s` }}>
                  <svg viewBox="0 0 50 34">
                    <path d="M2 22 Q13 2 25 17 Q38 0 49 22 Q34 12 25 27 Q13 12 2 22Z" />
                  </svg>
                </span>
              ))}
            </div>
            <div className="nb-bird-caption">
              <strong>Rosy starlings</strong>
              <span>Travelling together in flocks</span>
            </div>
            <div className="nb-sky-hill hill-back" />
            <div className="nb-sky-hill hill-front" />
          </div>

          <div className="nb-bird-story-grid">
            <article>
              <span className="nb-story-number">01</span>
              <strong>Where do they come from?</strong>
              <p>Southern Russia, Mongolia and nearby countries.</p>
            </article>
            <article>
              <span className="nb-story-number">02</span>
              <strong>When do they travel?</strong>
              <p>They travel to India every winter.</p>
            </article>
            <article>
              <span className="nb-story-number">03</span>
              <strong>Why do they visit India?</strong>
              <p>They enjoy India's warm weather and find food here.</p>
            </article>
          </div>

          <div className="nb-teaching-note">
            <strong>Amazing journey!</strong>
            <p>
              These small birds travel thousands of kilometres to reach India.
              Nature connects places that are far apart.
            </p>
          </div>
        </section>
      )}

      {/* STAGE 3 — Journey map */}
      {stage === 2 && (
        <section className="nb-scene nb-map-scene">
          <div className="nb-map-intro">
            <span className="nb-scene-tag">FOLLOW THE JOURNEY</span>
            <h3>Where do the rosy starlings travel?</h3>
            <p>
              Follow their journey from southern Russia and Mongolia towards
              India. Choose one of the starting places on the map.
            </p>
          </div>

          <div className="nb-migration-map">
            <div className="nb-map-grid" />
            <div className="nb-map-continent map-europe" />
            <div className="nb-map-continent map-asia" />
            <div className="nb-map-continent map-india" />

            <svg
              className="nb-route-lines"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <path className="nb-route-dash" d="M55 18 Q72 30 66 66" />
              <path
                className="nb-route-dash route-second"
                d="M79 29 Q73 45 66 66"
              />
            </svg>

            {journeyStops.map((stop) => (
              <button
                type="button"
                key={stop.name}
                className={`nb-map-stop ${selectedRoute === stop.name ? "selected" : ""} ${stop.name === "India" ? "destination" : ""}`}
                style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
                onClick={() => {
                  if (stop.name !== "India") {
                    setSelectedRoute(stop.name);
                    setRouteChecked(false);
                  }
                }}
                disabled={stop.name === "India"}
              >
                <span className="nb-map-pin" />
                <strong>{stop.name}</strong>
                {stop.name === "India" && <small>Destination</small>}
              </button>
            ))}

            <div className="nb-map-bird">
              <svg viewBox="0 0 50 34">
                <path d="M2 22 Q13 2 25 17 Q38 0 49 22 Q34 12 25 27 Q13 12 2 22Z" />
              </svg>
            </div>
            <span className="nb-map-label">MIGRATION ROUTE</span>
          </div>

          <div className="nb-route-question">
            <strong>Choose a starting point:</strong>
            <div className="nb-route-options">
              <button
                type="button"
                className={selectedRoute === "Southern Russia" ? "chosen" : ""}
                onClick={() => {
                  setSelectedRoute("Southern Russia");
                  setRouteChecked(false);
                }}
              >
                Southern Russia
              </button>
              <button
                type="button"
                className={selectedRoute === "Mongolia" ? "chosen" : ""}
                onClick={() => {
                  setSelectedRoute("Mongolia");
                  setRouteChecked(false);
                }}
              >
                Mongolia
              </button>
            </div>

            <button
              type="button"
              className="nb-primary-button"
              onClick={checkRoute}
              disabled={!selectedRoute}
            >
              Check the journey
            </button>

            {routeChecked && (
              <div className="nb-feedback success">
                <strong>Well done, explorer!</strong>
                <p>
                  Rosy starlings travel from {selectedRoute} towards India. Both
                  are places mentioned in the textbook.
                </p>
              </div>
            )}
          </div>

          <div className="nb-teaching-note">
            <strong>Look at the route!</strong>
            <p>
              The birds travel across large distances. Their journey reminds us
              that animals do not follow the boundaries made by people.
            </p>
          </div>
        </section>
      )}

      {/* STAGE 4 — Why birds matter */}
      {stage === 3 && (
        <section className="nb-scene nb-farmer-scene">
          <div className="nb-story-intro">
            <span className="nb-scene-tag">NATURE HELPS NATURE</span>
            <h3>Small birds, big help!</h3>
            <p>Rosy starlings do more than travel. They also help farmers!</p>
          </div>

          <div className="nb-farm-animation">
            <div className="nb-farm-sun" />
            <div className="nb-farm-cloud" />
            <div className="nb-farm-bird">
              <svg viewBox="0 0 50 34">
                <path d="M2 22 Q13 2 25 17 Q38 0 49 22 Q34 12 25 27 Q13 12 2 22Z" />
              </svg>
            </div>
            <div className="nb-farm-insects">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="nb-farm-field">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} style={{ "--plant-delay": `${i * 0.12}s` }} />
              ))}
            </div>
            <div className="nb-farm-ground" />
          </div>

          <div className="nb-help-flow">
            <div className="nb-help-card">
              <span className="nb-help-illustration nb-locust" />
              <strong>Locusts and grasshoppers</strong>
              <p>These insects can be pests on crops.</p>
            </div>
            <span className="nb-help-arrow">→</span>
            <div className="nb-help-card">
              <span className="nb-help-illustration nb-starling" />
              <strong>Rosy starlings</strong>
              <p>They feed on locusts and grasshoppers.</p>
            </div>
            <span className="nb-help-arrow">→</span>
            <div className="nb-help-card">
              <span className="nb-help-illustration nb-crops" />
              <strong>Farmers get help</strong>
              <p>Birds help by eating crop pests.</p>
            </div>
          </div>

          <div className="nb-teaching-note">
            <strong>Nature is connected!</strong>
            <p>
              Birds get food, and farmers get help because the birds eat locusts
              and grasshoppers. Every part of nature can play an important role.
            </p>
          </div>
        </section>
      )}

      {/* STAGE 5 — Bird explorer activity */}
      {stage === 4 && (
        <section className="nb-scene nb-explorer-scene">
          <div className="nb-story-intro">
            <span className="nb-scene-tag">
              ACTIVITY · IMAGINE YOU ARE A BIRD
            </span>
            <h3>Pack your wings for a journey!</h3>
            <p>
              Imagine you are a bird travelling across the world. What might
              help you on your journey?
            </p>
          </div>

          <div className="nb-explorer-art">
            <div className="nb-explorer-sun" />
            <div className="nb-explorer-bird">
              <svg viewBox="0 0 100 55">
                <path d="M5 36 Q27 2 50 30 Q72 0 95 36 Q69 20 50 42 Q30 20 5 36Z" />
              </svg>
            </div>
            <div className="nb-explorer-cloud" />
            <div className="nb-explorer-cloud cloud-two" />
            <div className="nb-explorer-hills" />
          </div>

          <div className="nb-choice-area">
            <strong>
              Choose something that can help a bird on its journey:
            </strong>
            <div className="nb-choice-grid">
              {[
                ["Wind", "wind"],
                ["Ocean currents", "ocean"],
                ["Warm weather", "warm"],
                ["A school bag", "bag"],
              ].map(([label, value]) => (
                <button
                  type="button"
                  key={value}
                  className={birdChoice === value ? "chosen" : ""}
                  onClick={() => {
                    setBirdChoice(value);
                    setPostcardRevealed(false);
                  }}
                >
                  <span className={`nb-choice-art choice-${value}`} />
                  {label}
                </button>
              ))}
            </div>

            {birdChoice && (
              <div
                className={`nb-feedback ${birdChoice === "bag" ? "try-again" : "success"}`}
              >
                {birdChoice === "bag" ? (
                  <>
                    <strong>Try another choice!</strong>
                    <p>
                      A school bag is useful for people, but it does not help a
                      bird travel through nature.
                    </p>
                  </>
                ) : (
                  <>
                    <strong>Good thinking!</strong>
                    <p>
                      The textbook asks us to think about wind, ocean currents
                      and warm weather as things that can help a travelling
                      bird.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="nb-postcard">
            <div className="nb-postcard-stamp">✦</div>
            <span className="nb-scene-tag">MY TRAVEL POSTCARD</span>
            <h4>A message from a travelling bird</h4>
            <p>
              "Hello from my journey! I am flying across faraway places. I
              travel with my flock, searching for a suitable place to rest and
              find food. The world is wide, and nature connects us all!"
            </p>
            <button
              type="button"
              className="nb-secondary-button"
              onClick={() => setPostcardRevealed((value) => !value)}
            >
              {postcardRevealed
                ? "Hide my postcard idea"
                : "Create my own postcard"}
            </button>
            {postcardRevealed && (
              <div className="nb-postcard-prompt">
                <strong>Now imagine your own journey:</strong>
                <p>
                  Where are you flying from? What do you see? What helps you
                  travel? Think of your answers and share your postcard with
                  your teacher or classmates.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            className="nb-primary-button nb-wide-button"
            onClick={() => goToStage(5)}
          >
            I am ready for the quiz →
          </button>
        </section>
      )}

      {/* STAGE 6 — Quiz */}
      {stage === 5 && (
        <section className="nb-scene nb-quiz-scene">
          {!finished ? (
            <>
              <div className="nb-quiz-top">
                <span className="nb-scene-tag">LITTLE EXPLORER QUIZ</span>
                <strong>
                  Question {quizIndex + 1} of {quizQuestions.length}
                </strong>
              </div>

              <div className="nb-quiz-progress">
                <div
                  style={{
                    width: `${((quizIndex + 1) / quizQuestions.length) * 100}%`,
                  }}
                />
              </div>

              <h3>{question.question}</h3>

              <div className="nb-quiz-options">
                {question.options.map((option, index) => {
                  let stateClass = "";
                  if (selectedAnswer !== null) {
                    if (index === question.answer) stateClass = "correct";
                    else if (index === selectedAnswer) stateClass = "incorrect";
                  }

                  return (
                    <button
                      type="button"
                      key={option}
                      className={stateClass}
                      onClick={() => chooseAnswer(index)}
                      disabled={selectedAnswer !== null}
                    >
                      <span>{String.fromCharCode(65 + index)}</span>
                      {option}
                      {stateClass === "correct" && <b>✓</b>}
                      {stateClass === "incorrect" && <b>×</b>}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <div
                  className={`nb-feedback ${selectedAnswer === question.answer ? "success" : "try-again"}`}
                >
                  <strong>
                    {selectedAnswer === question.answer
                      ? "That's correct!"
                      : "Not quite. Learn from this!"}
                  </strong>
                  <p>{question.explanation}</p>
                  <button
                    type="button"
                    className="nb-primary-button"
                    onClick={nextQuestion}
                  >
                    {quizIndex === quizQuestions.length - 1
                      ? "See my result"
                      : "Next question →"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="nb-result">
              <div className="nb-result-medal">
                <span>★</span>
              </div>
              <span className="nb-scene-tag">EXPLORATION COMPLETE</span>
              <h3>
                {score === 4
                  ? "Amazing, Nature Explorer!"
                  : "Well done, Nature Explorer!"}
              </h3>
              <strong className="nb-result-score">
                {score} / {quizQuestions.length}
              </strong>
              <p>
                {score === 4
                  ? "You understand how nature connects places across the world!"
                  : "You have learned something new. Review the explanations and try again!"}
              </p>

              <div className="nb-result-review">
                {quizQuestions.map((item, index) => (
                  <div key={item.question}>
                    <span>{answers[index] ? "✓" : "↻"}</span>
                    {item.question}
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="nb-primary-button"
                onClick={restartQuiz}
              >
                Try the quiz again
              </button>
              <button
                type="button"
                className="nb-secondary-button"
                onClick={resetLesson}
              >
                Explore the lesson again
              </button>
            </div>
          )}
        </section>
      )}

      <div className="nb-navigation">
        <button
          type="button"
          className="nb-secondary-button"
          onClick={() => goToStage(stage - 1)}
          disabled={stage === 0}
        >
          ← Previous
        </button>

        <span>
          Stage {stage + 1} of {stages.length}
        </span>

        {stage < 4 && (
          <button
            type="button"
            className="nb-primary-button"
            onClick={() => goToStage(stage + 1)}
          >
            Continue →
          </button>
        )}

        {stage === 4 && (
          <button
            type="button"
            className="nb-primary-button"
            onClick={() => goToStage(5)}
          >
            Start quiz →
          </button>
        )}

        {stage === 5 && finished && (
          <button
            type="button"
            className="nb-primary-button"
            onClick={resetLesson}
          >
            Restart lesson
          </button>
        )}
      </div>
    </div>
  );
}

export default NatureHasNoBoundaries;
