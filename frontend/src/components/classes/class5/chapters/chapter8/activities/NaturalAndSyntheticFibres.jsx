import React, { useEffect, useState } from "react";
import "./NaturalAndSyntheticFibres.css";

const stages = [
  { label: "Discover fibres", duration: 12, automatic: true },
  { label: "Natural fibres", duration: 18, automatic: true },
  { label: "The silk journey", duration: 18, automatic: true },
  { label: "Silkworm life cycle", duration: 0, automatic: false },
  { label: "Synthetic fibres", duration: 16, automatic: true },
  { label: "Fibre detective", duration: 0, automatic: false },
  { label: "Discovery complete", duration: 0, automatic: false },
];

const naturalFibres = [
  { name: "Bamboo", type: "bamboo", detail: "A natural source of fibre." },
  { name: "Cotton", type: "cotton", detail: "A natural source of fibre." },
  { name: "Linen", type: "linen", detail: "A natural source of fibre." },
  { name: "Wool", type: "wool", detail: "A natural source of fibre." },
  {
    name: "Silk",
    type: "silk",
    detail: "Silk comes from the cocoon of the silk moth.",
  },
];

const syntheticFibres = [
  { name: "Nylon", type: "nylon" },
  { name: "Rayon", type: "rayon" },
  { name: "Polyester", type: "polyester" },
  { name: "Terylene", type: "terylene" },
];

const cycle = [
  { name: "Eggs", detail: "The silk moth lays eggs.", className: "eggs" },
  {
    name: "Caterpillar",
    detail:
      "The eggs hatch into caterpillars. They eat mulberry leaves and grow.",
    className: "caterpillar",
  },
  {
    name: "Cocoon",
    detail: "The caterpillar spins a cocoon around itself.",
    className: "cocoon",
  },
  {
    name: "Moth",
    detail: "An adult moth comes out of the cocoon. The cycle begins again.",
    className: "moth",
  },
];

const gameQuestions = [
  { item: "Cotton", answer: "natural" },
  { item: "Nylon", answer: "synthetic" },
  { item: "Wool", answer: "natural" },
  { item: "Polyester", answer: "synthetic" },
  { item: "Silk", answer: "natural" },
  { item: "Rayon", answer: "synthetic" },
  { item: "Linen", answer: "natural" },
  { item: "Terylene", answer: "synthetic" },
];

function FibreIllustration({ type }) {
  return (
    <div className={`fibre-illustration fibre-illustration-${type}`}>
      {type === "cotton" && (
        <div className="cotton-bolls">
          <i />
          <i />
          <i />
          <span />
        </div>
      )}
      {type === "wool" && (
        <div className="wool-ball">
          <span />
          <span />
          <span />
        </div>
      )}
      {type === "silk" && (
        <div className="silk-cocoon">
          <span />
        </div>
      )}
      {type === "bamboo" && (
        <div className="bamboo-stalks">
          <i />
          <i />
          <i />
        </div>
      )}
      {type === "linen" && (
        <div className="linen-stems">
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      {type === "nylon" && (
        <div className="synthetic-spool">
          <span />
        </div>
      )}
      {type === "rayon" && (
        <div className="rayon-fabric">
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      {type === "polyester" && (
        <div className="polyester-spool">
          <span />
        </div>
      )}
      {type === "terylene" && (
        <div className="terylene-fibres">
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
    </div>
  );
}

export default function NaturalAndSyntheticFibres() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(stages[0].duration);
  const [showFact, setShowFact] = useState(false);
  const [cycleOrder, setCycleOrder] = useState([]);
  const [cycleFeedback, setCycleFeedback] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);

  const currentStage = stages[stage];
  const isQuestionStage = !currentStage.automatic;
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState(false);
  useEffect(() => {
    setSeconds(currentStage.duration);
  }, [stage]);

  useEffect(() => {
    if (!currentStage.automatic) return;

    const timer = window.setInterval(() => {
      setSeconds((remaining) => {
        if (remaining <= 1) {
          window.clearInterval(timer);
          setStage((current) => Math.min(current + 1, stages.length - 1));
          return 0;
        }
        return remaining - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [stage, currentStage.automatic]);

  function goNext() {
    setStage((current) => Math.min(current + 1, stages.length - 1));
  }

  function goPrevious() {
    setStage((current) => Math.max(current - 1, 0));
  }

  function restart() {
    setStage(0);
    setSeconds(stages[0].duration);
    setCycleOrder([]);
    setCycleFeedback("");
    setQuestionIndex(0);
    setScore(0);
    setAnswered(false);
    setGameComplete(false);
    setShowFact(false);
  }

  function chooseCycleStep(index) {
    if (cycleOrder.includes(index)) return;

    const updated = [...cycleOrder, index];
    setCycleOrder(updated);

    if (updated.length === 4) {
      const correct = updated.every((value, position) => value === position);
      setCycleFeedback(
        correct
          ? "Excellent! You arranged the silkworm life cycle correctly."
          : "Not quite. Try again: eggs, caterpillar, cocoon, then moth.",
      );
    }
  }

  function answerGame(answer) {
    if (answered || gameComplete) return;

    const correct = answer === gameQuestions[questionIndex].answer;
    setLastAnswerCorrect(correct);

    if (correct) {
      setScore((value) => value + 1);
    }

    setAnswered(true);
  }

  function nextGameQuestion() {
    if (questionIndex === gameQuestions.length - 1) {
      setGameComplete(true);
      return;
    }
    setQuestionIndex((value) => value + 1);
    setAnswered(false);
  }

  const progress = ((stage + 1) / stages.length) * 100;

  return (
    <main className="nfs">
      <header className="nfs-header">
        <div>
          <span className="nfs-eyebrow">CHAPTER 8 · DISCOVERY 04</span>
          <h1>Natural and Synthetic Fibres</h1>
          <p>Discover different fibres and follow the journey of silk.</p>
        </div>

        <div className="nfs-progress-card">
          <span>YOUR DISCOVERY</span>
          <strong>
            {stage + 1} / {stages.length}
          </strong>
          <div className="nfs-progress-track">
            <div style={{ width: `${progress}%` }} />
          </div>
          <div className="nfs-timer">
            <span className={isQuestionStage ? "paused" : ""}>
              {isQuestionStage ? "Activity paused" : "Next discovery in"}
            </span>
            {!isQuestionStage && <strong>{seconds}s</strong>}
          </div>
        </div>
      </header>

      <nav className="nfs-stage-nav">
        {stages.map((item, index) => (
          <button
            key={item.label}
            className={index === stage ? "active" : index < stage ? "done" : ""}
            onClick={() => setStage(index)}
            aria-label={`Go to ${item.label}`}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            <small>{item.label}</small>
          </button>
        ))}
      </nav>

      {stage === 0 && (
        <section className="nfs-scene nfs-intro">
          <div className="nfs-intro-art">
            <div className="intro-fabric">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="intro-thread intro-thread-a" />
            <div className="intro-thread intro-thread-b" />
            <div className="intro-spool">
              <i />
            </div>
            <div className="intro-cotton">
              <i />
              <i />
              <i />
            </div>
          </div>
          <div className="nfs-copy">
            <span className="nfs-kicker">A WORLD OF FIBRES</span>
            <h2>Where do the threads in our clothes come from?</h2>
            <p>
              We do not get fibres only from cotton. There are many other
              natural sources too. We also use fibres made by humans.
            </p>
            <button
              className="nfs-fact-button"
              onClick={() => setShowFact(true)}
            >
              Do you know?
            </button>
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="nfs-scene">
          <div className="nfs-copy nfs-wide-copy">
            <span className="nfs-kicker">FIBRES FROM NATURE</span>
            <h2>Natural fibres</h2>
            <p>
              Explore the five natural fibre sources shown in your textbook.
              Select each sample to discover its name.
            </p>
          </div>

          <div className="nfs-fibre-grid">
            {naturalFibres.map((fibre) => (
              <details className="nfs-fibre-card" key={fibre.name}>
                <summary>
                  <FibreIllustration type={fibre.type} />
                  <strong>{fibre.name}</strong>
                  <span>Explore sample</span>
                </summary>
                <p>{fibre.detail}</p>
              </details>
            ))}
          </div>

          <div className="nfs-note">
            <strong>Textbook fact</strong>
            <span>India is the largest producer of jute in the world.</span>
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="nfs-scene nfs-silk-scene">
          <div className="nfs-copy">
            <span className="nfs-kicker">FROM COCOON TO THREAD</span>
            <h2>How is silk obtained?</h2>
            <p>
              Silk comes from the cocoon of a small insect called the silk moth.
              The cocoons are put in hot water. The silk thread is gently pulled
              out and then made into thread used to make silk fabric.
            </p>
            <div className="nfs-process">
              <div>
                <span>01</span>
                <strong>Silk moth cocoon</strong>
              </div>
              <i />
              <div>
                <span>02</span>
                <strong>Hot water</strong>
              </div>
              <i />
              <div>
                <span>03</span>
                <strong>Silk thread pulled out</strong>
              </div>
            </div>
          </div>

          <div className="nfs-silk-art">
            <div className="silk-pot">
              <div className="silk-water">
                <i />
                <i />
                <i />
              </div>
              <div className="silk-steam">
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="silk-reel">
              <span />
            </div>
            <div className="silk-unwinding-thread" />
            <div className="silk-caption">COCOON TO SILK THREAD</div>
          </div>
        </section>
      )}

      {stage === 3 && (
        <section className="nfs-scene nfs-cycle-scene">
          <div className="nfs-copy nfs-wide-copy">
            <span className="nfs-kicker">WATCH THE CYCLE</span>
            <h2>The life cycle of a silkworm</h2>
            <p>
              Arrange the four stages in the correct order. The timer pauses
              while you complete this activity.
            </p>
          </div>

          <div className="nfs-cycle-board">
            <div className="nfs-cycle-track">
              {cycle.map((item, index) => (
                <div
                  className={`cycle-illustration ${item.className}`}
                  key={item.name}
                >
                  {item.className === "eggs" && (
                    <div className="cycle-eggs">
                      {Array.from({ length: 7 }).map((_, i) => (
                        <i key={i} />
                      ))}
                    </div>
                  )}
                  {item.className === "caterpillar" && (
                    <div className="cycle-worm">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <i key={i} />
                      ))}
                    </div>
                  )}
                  {item.className === "cocoon" && (
                    <div className="cycle-cocoon">
                      <i />
                    </div>
                  )}
                  {item.className === "moth" && (
                    <div className="cycle-moth">
                      <i />
                      <i />
                      <span />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="nfs-cycle-choices">
              {cycle.map((item, index) => (
                <button
                  key={item.name}
                  disabled={cycleOrder.includes(index)}
                  className={cycleOrder.includes(index) ? "selected" : ""}
                  onClick={() => chooseCycleStep(index)}
                >
                  <span>
                    {cycleOrder.indexOf(index) >= 0
                      ? cycleOrder.indexOf(index) + 1
                      : "?"}
                  </span>
                  {item.name}
                </button>
              ))}
            </div>

            {cycleFeedback && (
              <div className="nfs-feedback">
                <p>{cycleFeedback}</p>
                {cycleOrder.every((value, position) => value === position) ? (
                  <button onClick={goNext}>Continue</button>
                ) : (
                  <button
                    onClick={() => {
                      setCycleOrder([]);
                      setCycleFeedback("");
                    }}
                  >
                    Try again
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="nfs-cycle-details">
            {cycle.map((item, index) => (
              <div key={item.name}>
                <strong>
                  {index + 1}. {item.name}
                </strong>
                <p>{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {stage === 4 && (
        <section className="nfs-scene">
          <div className="nfs-copy nfs-wide-copy">
            <span className="nfs-kicker">MADE BY HUMANS</span>
            <h2>Synthetic fibres</h2>
            <p>
              Synthetic fibres are made by humans using artificial materials. We
              use things made from both natural and synthetic fibres.
            </p>
          </div>

          <div className="nfs-fibre-grid nfs-synthetic-grid">
            {syntheticFibres.map((fibre) => (
              <details
                className="nfs-fibre-card synthetic-card"
                key={fibre.name}
              >
                <summary>
                  <FibreIllustration type={fibre.type} />
                  <strong>{fibre.name}</strong>
                  <span>Explore sample</span>
                </summary>
                <p>{fibre.name} is a synthetic fibre.</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {stage === 5 && (
        <section className="nfs-scene nfs-game-scene">
          <div className="nfs-copy nfs-wide-copy">
            <span className="nfs-kicker">INTERACTIVE GAME</span>
            <h2>Fibre detective</h2>
            <p>
              Decide whether each fibre is natural or synthetic. Choose your
              answer to unlock the next sample.
            </p>
          </div>

          {!gameComplete ? (
            <div className="nfs-game-card">
              <div className="nfs-game-top">
                <span>
                  SAMPLE {questionIndex + 1} OF {gameQuestions.length}
                </span>
                <strong>Score: {score}</strong>
              </div>
              <div className="nfs-game-progress">
                <span
                  style={{
                    width: `${((questionIndex + 1) / gameQuestions.length) * 100}%`,
                  }}
                />
              </div>
              <div className="nfs-game-sample">
                <div className="game-thread-ball">
                  <i />
                  <i />
                  <i />
                </div>
                <span>IDENTIFY THIS FIBRE</span>
                <h3>{gameQuestions[questionIndex].item}</h3>
              </div>

              <div className="nfs-game-options">
                <button
                  disabled={answered}
                  onClick={() => answerGame("natural")}
                >
                  Natural fibre
                </button>
                <button
                  disabled={answered}
                  onClick={() => answerGame("synthetic")}
                >
                  Synthetic fibre
                </button>
              </div>

              {answered && (
                <div className="nfs-feedback">
                  <p>
                    {gameQuestions[questionIndex].answer ===
                    (score > 0 && gameQuestions[questionIndex].answer)
                      ? "Answer recorded. Continue to the next sample."
                      : "Answer recorded. Continue to the next sample."}
                  </p>
                  <button onClick={nextGameQuestion}>
                    {questionIndex === gameQuestions.length - 1
                      ? "See result"
                      : "Next sample"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="nfs-game-result">
              <span>FIBRE DETECTIVE COMPLETE</span>
              <h3>
                {score} / {gameQuestions.length}
              </h3>
              <p>You have classified all the fibre samples.</p>
              <button onClick={goNext}>Finish discovery</button>
            </div>
          )}
        </section>
      )}

      {stage === 6 && (
        <section className="nfs-scene nfs-finish">
          <div className="finish-weave">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
          <span className="nfs-kicker">DISCOVERY COMPLETE</span>
          <h2>From natural sources to synthetic fibres</h2>
          <p>
            You explored natural fibres, learned how silk is obtained, followed
            the life cycle of a silkworm and identified synthetic fibres.
          </p>
          <button className="nfs-primary-button" onClick={restart}>
            Explore again
          </button>
        </section>
      )}

      <footer className="nfs-controls">
        <button onClick={goPrevious} disabled={stage === 0}>
          ← Previous
        </button>
        <span>
          {isQuestionStage
            ? "Timer paused for your activity"
            : "Learning continues automatically"}
        </span>
        {stage < 6 && (
          <button className="nfs-next" onClick={goNext}>
            Next discovery →
          </button>
        )}
      </footer>

      {showFact && (
        <div className="nfs-modal-backdrop" onClick={() => setShowFact(false)}>
          <section
            className="nfs-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="nfs-modal-close"
              onClick={() => setShowFact(false)}
            >
              ×
            </button>
            <span className="nfs-kicker">DO YOU KNOW?</span>
            <h2>Khadi</h2>
            <p>
              Gandhi ji showed us how important it is to become self-sufficient.
              Making our own cloth by spinning thread from cotton and weaving it
              into fabric became a symbol of the freedom struggle and the path
              to becoming atmanirbhar. The cloth made this way is known as
              khadi.
            </p>
            <button
              className="nfs-primary-button"
              onClick={() => setShowFact(false)}
            >
              Continue learning
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
