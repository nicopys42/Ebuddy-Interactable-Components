
import React, { useEffect, useRef, useState } from "react";
import "./WhatIsEnergy.css";

const stages = [
  { title: "A Busy Kitchen", type: "observe", duration: 14 },
  { title: "What Do You Notice?", type: "question" },
  { title: "Discover Energy", type: "learn", duration: 16 },
  { title: "The Balloon Experiment", type: "balloon", duration: 18 },
  { title: "The Rubber Band Guitar", type: "guitar", duration: 16 },
  { title: "Sun-powered Water Warmer", type: "sun", duration: 18 },
  { title: "Energy Detectives", type: "game" },
  { title: "What Have We Learned?", type: "finish" },
];

const energyClues = [
  { text: "A moving toy", answer: "Moving" },
  { text: "A shining lamp", answer: "Providing light" },
  { text: "A ringing bell", answer: "Making a sound" },
  { text: "A fan making us feel cool", answer: "Making things cool" },
  { text: "Sunlight making water warm", answer: "Making things hot" },
];

const categories = [
  "Moving",
  "Providing light",
  "Making a sound",
  "Making things cool",
  "Making things hot",
];

export default function WhatIsEnergy() {
  const [stage, setStage] = useState(0);
  const [timeLeft, setTimeLeft] = useState(14);
  const [modal, setModal] = useState("");
  const [answer, setAnswer] = useState("");
  const [questionDone, setQuestionDone] = useState(false);
  const [balloonReleased, setBalloonReleased] = useState(false);
  const [guitarPlayed, setGuitarPlayed] = useState(false);
  const [sunStarted, setSunStarted] = useState(false);
  const [gameIndex, setGameIndex] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [gameFeedback, setGameFeedback] = useState("");
  const [gameComplete, setGameComplete] = useState(false);

  const timerRef = useRef(null);
  const current = stages[stage];
  const isQuestion = current.type === "question";
  const isGame = current.type === "game";

  function goNext() {
    clearInterval(timerRef.current);
    setStage((previous) => Math.min(previous + 1, stages.length - 1));
    setAnswer("");
    setQuestionDone(false);
    setBalloonReleased(false);
    setGuitarPlayed(false);
    setSunStarted(false);
    setTimeLeft(14);
  }

  function goBack() {
    clearInterval(timerRef.current);
    setStage((previous) => Math.max(previous - 1, 0));
    setAnswer("");
    setQuestionDone(false);
    setTimeLeft(14);
  }

  useEffect(() => {
    clearInterval(timerRef.current);

    if (isQuestion || isGame || current.type === "finish") return;

    const duration = current.duration || 14;
    setTimeLeft(duration);

    timerRef.current = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          clearInterval(timerRef.current);
          setStage((old) => Math.min(old + 1, stages.length - 1));
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [stage]);

  function submitAnswer(value) {
    setAnswer(value);
    setQuestionDone(true);
  }

  function chooseGameAnswer(value) {
    if (gameFeedback) return;

    const correct = value === energyClues[gameIndex].answer;

    if (correct) {
      setGameScore((score) => score + 1);
      setGameFeedback("Correct! You found the energy clue.");
    } else {
      setGameFeedback("Not quite. Look carefully at what is happening.");
    }
  }

  function nextGameQuestion() {
    if (gameIndex === energyClues.length - 1) {
      setGameComplete(true);
    } else {
      setGameIndex((index) => index + 1);
      setGameFeedback("");
    }
  }

  function restartGame() {
    setGameIndex(0);
    setGameScore(0);
    setGameFeedback("");
    setGameComplete(false);
  }

  const progress = ((stage + 1) / stages.length) * 100;

  return (
    <div className="energy-lesson">
      <header className="energy-hero">
        <div className="energy-hero-copy">
          <span className="energy-kicker">CHAPTER 7 · DISCOVERY 01</span>
          <h1>What Is Energy?</h1>
          <p>
            Look closely, experiment and discover what makes things
            move, shine, make sounds and change temperature.
          </p>
          <div className="energy-hero-tags">
            <span>Observe</span>
            <span>Experiment</span>
            <span>Play</span>
          </div>
        </div>

        <div className="energy-hero-art" aria-hidden="true">
          <div className="energy-sun-art" />
          <div className="energy-orbit-art orbit-a" />
          <div className="energy-orbit-art orbit-b" />
          <div className="energy-hero-core" />
          <div className="energy-hero-ground" />
        </div>
      </header>

      <section className="energy-progress-section">
        <div className="energy-progress-top">
          <span>YOUR DISCOVERY JOURNEY</span>
          <strong>{stage + 1} / {stages.length}</strong>
        </div>
        <div className="energy-progress-track">
          <div
            className="energy-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="energy-stage-dots">
          {stages.map((item, index) => (
            <button
              key={item.title}
              className={index <= stage ? "active" : ""}
              onClick={() => {
                clearInterval(timerRef.current);
                setStage(index);
                setAnswer("");
                setQuestionDone(false);
              }}
              title={item.title}
              aria-label={`Go to ${item.title}`}
            />
          ))}
        </div>
      </section>

      <div className="energy-toolbar">
        <div>
          <span className="energy-small-label">NOW EXPLORING</span>
          <h2>{current.title}</h2>
        </div>

        <div className="energy-toolbar-actions">
          <button
            className="energy-info-button"
            onClick={() => setModal("activity")}
          >
            Activity guide
          </button>
          <button
            className="energy-info-button"
            onClick={() => setModal("observe")}
          >
            What to remember
          </button>
        </div>
      </div>

      <main className="energy-stage-card">
        {current.type === "observe" && (
          <div className="energy-scene">
            <div className="energy-scene-heading">
              <span className="energy-small-label">LOOK AROUND</span>
              <h3>A busy kitchen!</h3>
              <p>
                The textbook begins by asking us to observe activities
                happening in a kitchen.
              </p>
            </div>

            <div className="kitchen-scene">
              <div className="kitchen-window">
                <div className="kitchen-window-sun" />
              </div>
              <div className="kitchen-shelf" />
              <div className="kitchen-counter" />
              <div className="kitchen-pot">
                <div className="pot-lid" />
                <div className="pot-body">
                  <div className="pot-steam steam-one" />
                  <div className="pot-steam steam-two" />
                  <div className="pot-steam steam-three" />
                </div>
              </div>
              <div className="kitchen-flame">
                <i />
                <i />
                <i />
              </div>
              <div className="kitchen-cup" />
              <div className="kitchen-spoon" />
            </div>

            <div className="energy-observation-row">
              <div>
                <span>I OBSERVE</span>
                <strong>The food is getting cooked.</strong>
              </div>
              <div>
                <span>I WONDER</span>
                <strong>How is it being cooked?</strong>
              </div>
            </div>

            <p className="energy-caption">
              Observe the scene. What activities can you notice?
            </p>
          </div>
        )}

        {current.type === "question" && (
          <div className="energy-question-stage">
            <span className="energy-small-label">PAUSE AND THINK</span>
            <h3>What do you notice around you?</h3>
            <p>
              The textbook asks us to look for different activities
              happening in nature and society.
            </p>

            <div className="energy-question-options">
              {[
                "Things moving",
                "Things providing light",
                "Things making sounds",
                "Things becoming hot or cool",
              ].map((item) => (
                <button
                  key={item}
                  className={answer === item ? "selected" : ""}
                  onClick={() => submitAnswer(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            {questionDone && (
              <div className="energy-feedback success">
                Good observation! These are all examples of activities
                we can notice around us. Keep looking for more examples.
              </div>
            )}

            <p className="energy-pause-note">
              The lesson is paused until you choose an answer.
            </p>
          </div>
        )}

        {current.type === "learn" && (
          <div className="energy-learn-stage">
            <div className="energy-learn-heading">
              <span className="energy-small-label">THE BIG DISCOVERY</span>
              <h3>Meet energy!</h3>
              <p>
                Something makes things move, light up, produce sound,
                do work and change temperature. We call it energy.
              </p>
            </div>

            <div className="energy-effects-grid">
              {[
                ["move", "Moving", "A moving object"],
                ["light", "Providing light", "Things that shine"],
                ["sound", "Making a sound", "Things that produce sound"],
                ["cool", "Making things cool", "Things becoming cool"],
                ["hot", "Making things hot", "Things becoming warm"],
              ].map(([type, title, description]) => (
                <div className={`energy-effect-card ${type}`} key={type}>
                  <div className={`effect-art effect-${type}`}>
                    {type === "move" && <div className="moving-ball" />}
                    {type === "light" && <div className="glowing-lamp" />}
                    {type === "sound" && <div className="sound-rings"><i /><i /><i /></div>}
                    {type === "cool" && <div className="cool-air"><i /><i /><i /></div>}
                    {type === "hot" && <div className="heat-waves"><i /><i /><i /></div>}
                  </div>
                  <strong>{title}</strong>
                  <span>{description}</span>
                </div>
              ))}
            </div>

            <div className="energy-definition">
              Energy is what makes things move, light up, produce sound,
              do work and change temperature.
            </div>
          </div>
        )}

        {current.type === "balloon" && (
          <div className="energy-experiment-stage">
            <span className="energy-small-label">ACTIVITY 1 · BALLOON</span>
            <h3>Can air make a balloon move?</h3>
            <p>
              Fill the balloon with air, hold its mouth tightly,
              and release it. Observe what happens!
            </p>

            <div className={`balloon-lab ${balloonReleased ? "released" : ""}`}>
              <div className="balloon-string" />
              <div className="lab-balloon">
                <div className="balloon-knot" />
                <div className="balloon-shine" />
              </div>
              {balloonReleased && (
                <div className="balloon-air-stream">
                  <i /><i /><i /><i /><i />
                </div>
              )}
              {balloonReleased && <div className="balloon-motion-trail" />}
            </div>

            <button
              className="energy-primary-button"
              onClick={() => setBalloonReleased(true)}
              disabled={balloonReleased}
            >
              {balloonReleased ? "Balloon released!" : "Release the balloon"}
            </button>

            {balloonReleased && (
              <div className="energy-feedback success">
                Air rushes out of the balloon and pushes it forward.
                The movement of air generates energy.
              </div>
            )}

            <button
              className="energy-text-button"
              onClick={() => setModal("balloon")}
            >
              View textbook activity instructions
            </button>
          </div>
        )}

        {current.type === "guitar" && (
          <div className="energy-experiment-stage">
            <span className="energy-small-label">ACTIVITY 2 · RUBBER BAND GUITAR</span>
            <h3>Make the rubber bands vibrate!</h3>
            <p>
              Pluck the stretched rubber bands and observe how they
              produce sounds.
            </p>

            <button
              className={`rubber-guitar ${guitarPlayed ? "played" : ""}`}
              onClick={() => setGuitarPlayed(true)}
              aria-label="Pluck the rubber bands"
            >
              <div className="guitar-box">
                <div className="guitar-hole" />
                {[0, 1, 2, 3].map((item) => (
                  <div className={`guitar-band band-${item}`} key={item} />
                ))}
                <div className="guitar-bridge" />
              </div>
              <span>CLICK TO PLUCK</span>
            </button>

            {guitarPlayed && (
              <div className="energy-feedback success">
                The rubber bands vibrate when plucked and produce sounds.
                This is known as sound energy.
              </div>
            )}

            <button
              className="energy-text-button"
              onClick={() => setModal("guitar")}
            >
              View textbook activity instructions
            </button>
          </div>
        )}

        {current.type === "sun" && (
          <div className="energy-experiment-stage">
            <span className="energy-small-label">ACTIVITY 3 · SUNLIGHT</span>
            <h3>Which water becomes warmer?</h3>
            <p>
              Imagine two cups filled with water. One is placed in
              sunlight and the other in the shade.
            </p>

            <div className={`water-cups ${sunStarted ? "sun-active" : ""}`}>
              <div className="water-cup-wrap">
                <div className="cup-sun-rays"><i /><i /><i /><i /></div>
                <div className="water-cup">
                  <div className="water-fill warm-water" />
                </div>
                <strong>In sunlight</strong>
                <span>Sun heats the water</span>
              </div>
              <div className="water-cup-wrap">
                <div className="shade-cloud" />
                <div className="water-cup">
                  <div className="water-fill shade-water" />
                </div>
                <strong>In shade</strong>
                <span>No direct sunlight</span>
              </div>
            </div>

            <button
              className="energy-primary-button"
              onClick={() => setSunStarted(true)}
            >
              {sunStarted ? "Observation complete" : "Observe the two cups"}
            </button>

            {sunStarted && (
              <div className="energy-feedback success">
                After 15–20 minutes, the water kept in sunlight is warmer
                because the Sun heats it. This shows heat energy.
              </div>
            )}

            <button
              className="energy-text-button"
              onClick={() => setModal("sun")}
            >
              View textbook activity instructions
            </button>
          </div>
        )}

        {current.type === "game" && (
          <div className="energy-game-stage">
            <div className="energy-game-heading">
              <span className="energy-small-label">MINI GAME · ENERGY DETECTIVES</span>
              <h3>Find the energy clue!</h3>
              <p>
                Read each clue and match it with what you observe.
              </p>
            </div>

            {!gameComplete ? (
              <>
                <div className="energy-game-progress">
                  <span>CLUE {gameIndex + 1} OF {energyClues.length}</span>
                  <strong>{gameScore} correct</strong>
                </div>

                <div className="energy-clue-card">
                  <div className="clue-search-art">
                    <div className="clue-lens" />
                  </div>
                  <span>WHAT IS HAPPENING?</span>
                  <h4>{energyClues[gameIndex].text}</h4>
                </div>

                <div className="energy-game-options">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => chooseGameAnswer(category)}
                      disabled={Boolean(gameFeedback)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {gameFeedback && (
                  <div className={`energy-feedback ${gameFeedback.startsWith("Correct") ? "success" : "try-again"}`}>
                    {gameFeedback}
                    <button onClick={nextGameQuestion}>
                      {gameIndex === energyClues.length - 1 ? "See my score" : "Next clue"}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="energy-game-result">
                <div className="result-medal"><span>{gameScore}/{energyClues.length}</span></div>
                <h3>Energy detective complete!</h3>
                <p>You identified {gameScore} out of {energyClues.length} clues correctly.</p>
                <button className="energy-primary-button" onClick={restartGame}>
                  Play again
                </button>
              </div>
            )}
          </div>
        )}

        {current.type === "finish" && (
          <div className="energy-finish-stage">
            <div className="finish-sun">
              <div />
            </div>
            <span className="energy-small-label">DISCOVERY COMPLETE</span>
            <h3>You discovered energy!</h3>
            <p>
              Energy makes things move, light up, produce sound,
              do work and change temperature.
            </p>
            <div className="energy-recap">
              <span>Balloon → Movement of air</span>
              <span>Rubber bands → Sound energy</span>
              <span>Sunlight → Heat energy</span>
            </div>
            <button
              className="energy-primary-button"
              onClick={() => {
                setStage(0);
                setTimeLeft(14);
              }}
            >
              Explore again
            </button>
          </div>
        )}
      </main>

      <footer className="energy-navigation">
        <button
          className="energy-back-button"
          onClick={goBack}
          disabled={stage === 0}
        >
          Previous
        </button>

        <div className="energy-timer">
          {isQuestion ? (
            <span>{questionDone ? "Answer submitted" : "Waiting for your answer"}</span>
          ) : isGame || current.type === "finish" ? (
            <span>Explore at your own pace</span>
          ) : (
            <span>Next stage in {timeLeft}s</span>
          )}
        </div>

        <button
          className="energy-primary-button"
          onClick={goNext}
          disabled={
            stage === stages.length - 1 ||
            (isQuestion && !questionDone)
          }
        >
          {stage === stages.length - 2 ? "Finish lesson" : "Continue"}
        </button>
      </footer>

      {modal && (
        <div className="energy-modal-backdrop" onClick={() => setModal("")}>
          <div
            className="energy-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="energy-modal-close"
              onClick={() => setModal("")}
              aria-label="Close"
            >
              ×
            </button>

            {modal === "activity" && (
              <>
                <span className="energy-small-label">LEARNING GUIDE</span>
                <h3>Explore, observe and discover</h3>
                <p>
                  Watch the demonstrations and notice what happens.
                  Try each activity and think about how it connects
                  with energy.
                </p>
              </>
            )}

            {modal === "observe" && (
              <>
                <span className="energy-small-label">REMEMBER</span>
                <h3>What does energy do?</h3>
                <ul>
                  <li>Makes things move</li>
                  <li>Provides light</li>
                  <li>Makes sounds</li>
                  <li>Makes things cool</li>
                  <li>Makes things hot</li>
                </ul>
              </>
            )}

            {modal === "balloon" && (
              <>
                <span className="energy-small-label">TEXTBOOK · ACTIVITY 1</span>
                <h3>Balloon experiment</h3>
                <ol>
                  <li>Take a balloon and blow into it until it fills up.</li>
                  <li>Hold it tightly.</li>
                  <li>Release its mouth and observe what happens.</li>
                </ol>
                <p>
                  Extension: Attach an inflated balloon to a straw,
                  pass a string through the straw, hold both ends
                  and release the balloon to watch it move along the string.
                </p>
              </>
            )}

            {modal === "guitar" && (
              <>
                <span className="energy-small-label">TEXTBOOK · ACTIVITY 2</span>
                <h3>Rubber band guitar</h3>
                <ol>
                  <li>Make a hole on top of a cardboard box.</li>
                  <li>Stretch rubber bands around the box and across the hole.</li>
                  <li>Place a ruler or pencil under the bands at one end.</li>
                  <li>Pluck the bands and listen to the sounds.</li>
                </ol>
                <p>
                  Think: What happens if you use thinner or thicker
                  rubber bands? Do they sound different?
                </p>
              </>
            )}

            {modal === "sun" && (
              <>
                <span className="energy-small-label">TEXTBOOK · ACTIVITY 3</span>
                <h3>Sun-powered water warmer</h3>
                <ol>
                  <li>Fill two cups with water.</li>
                  <li>Place one cup in sunlight and the other in shade.</li>
                  <li>Wait for 15–20 minutes.</li>
                  <li>Compare the water in both cups.</li>
                </ol>
                <p>
                  The water kept in sunlight becomes warmer because
                  the Sun heats it.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
