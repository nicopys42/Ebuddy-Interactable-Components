
import React, { useEffect, useState } from "react";
import "./TraditionsOfWeaving.css";

const fabrics = [
  {
    id: "kanjeevaram",
    name: "Kanjeevaram",
    region: "Tamil Nadu",
    material: "Silk tradition",
    description:
      "Kanjeevaram is a famous weaving tradition from Tamil Nadu. Its rich colours and decorative woven patterns make it distinctive.",
    detail: "Look closely at the rich silk-like body and the decorative golden border.",
  },
  {
    id: "pashmina",
    name: "Pashmina",
    region: "Kashmir",
    material: "Fine wool tradition",
    description:
      "Pashmina is a famous weaving tradition from Kashmir. Its fabric is known for its soft, delicate appearance.",
    detail: "Notice the soft, flowing surface and the delicate woven pattern.",
  },
  {
    id: "ikat",
    name: "Ikat",
    region: "Odisha and Gujarat",
    material: "Patterned weaving tradition",
    description:
      "Ikat is a traditional weaving technique found in Odisha and Gujarat. Its characteristic patterns create a beautiful visual effect.",
    detail: "Notice the repeated geometric shapes and the slightly blurred edges of the pattern.",
  },
];

const stages = [
  { name: "The weaving story", duration: 18 },
  { name: "Inside a handloom", duration: 20 },
  { name: "Meet India's traditions", duration: 18 },
  { name: "Explore the fabrics", duration: null },
  { name: "Weaving detective", duration: null },
  { name: "What did we discover?", duration: null },
];

function FabricArtwork({ type, large = false }) {
  return (
    <div
      className={`weave-art weave-art-${type} ${large ? "weave-art-large" : ""}`}
      aria-label={`${type} inspired fabric illustration`}
    >
      <div className="fabric-shimmer" />
      <div className="fabric-pattern">
        {Array.from({ length: 9 }).map((_, index) => (
          <span key={index} />
        ))}
      </div>
      <div className="fabric-border fabric-border-top" />
      <div className="fabric-border fabric-border-bottom" />
    </div>
  );
}

function LoomIllustration() {
  return (
    <div className="weaving-loom-scene">
      <div className="loom-sunlight" />
      <div className="loom-frame">
        <div className="loom-frame-top" />
        <div className="loom-frame-left" />
        <div className="loom-frame-right" />
        <div className="loom-frame-bottom" />

        <div className="loom-warp-threads">
          {Array.from({ length: 13 }).map((_, index) => (
            <span key={index} style={{ animationDelay: `${index * 0.08}s` }} />
          ))}
        </div>

        <div className="loom-shuttle">
          <span />
        </div>

        <div className="loom-woven-cloth">
          {Array.from({ length: 8 }).map((_, index) => (
            <span key={index} />
          ))}
        </div>
      </div>

      <div className="loom-floor" />
      <div className="loom-scene-caption">THREADS CROSS TO FORM CLOTH</div>
    </div>
  );
}

export default function TraditionsOfWeaving() {
  const [activeStage, setActiveStage] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(stages[0].duration);
  const [activeFabric, setActiveFabric] = useState(0);
  const [showFact, setShowFact] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [gameSubmitted, setGameSubmitted] = useState(false);
  const [gameScore, setGameScore] = useState(0);
  const [visitedFabrics, setVisitedFabrics] = useState([]);
  const [reflection, setReflection] = useState("");

  const currentStage = stages[activeStage];
  const isQuestionStage = activeStage === 4;
  const isManualStage = currentStage.duration === null;

  useEffect(() => {
    setSecondsLeft(currentStage.duration);
  }, [activeStage, currentStage.duration]);

  useEffect(() => {
    if (currentStage.duration === null || showFact) return;

    const timer = setInterval(() => {
      setSecondsLeft((previous) => {
        if (previous <= 1) {
          setActiveStage((stage) =>
            Math.min(stage + 1, stages.length - 1)
          );
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeStage, currentStage.duration, showFact]);

  function goNext() {
    if (activeStage === 4 && !gameSubmitted) return;
    setActiveStage((stage) => Math.min(stage + 1, stages.length - 1));
  }

  function goPrevious() {
    setActiveStage((stage) => Math.max(stage - 1, 0));
  }

  function chooseFabric(index) {
    setActiveFabric(index);
    setVisitedFabrics((previous) =>
      previous.includes(index) ? previous : [...previous, index]
    );
  }

  function submitGame() {
    if (!selectedAnswer) return;

    setGameScore(
      selectedAnswer === "Kanjeevaram – Tamil Nadu" ? 1 : 0
    );
    setGameSubmitted(true);
  }

  function restartLesson() {
    setActiveStage(0);
    setActiveFabric(0);
    setSecondsLeft(stages[0].duration);
    setSelectedAnswer("");
    setGameSubmitted(false);
    setGameScore(0);
    setVisitedFabrics([]);
    setReflection("");
    setShowFact(false);
  }

  return (
    <div className="weaving-topic">
      <header className="weaving-header">
        <div className="weaving-eyebrow">
          CHAPTER 8 <span /> TRADITIONS AND TEXTILES
        </div>
        <h1>Traditions of Weaving</h1>
        <p>
          Travel through India's weaving heritage and discover how
          skilled hands turn threads into beautiful fabrics.
        </p>

        <div className="weaving-progress-info">
          <span>YOUR LEARNING JOURNEY</span>
          <strong>
            STAGE {activeStage + 1} OF {stages.length}
          </strong>
        </div>

        <div className="weaving-progress-track">
          <div
            style={{
              width: `${((activeStage + 1) / stages.length) * 100}%`,
            }}
          />
        </div>
      </header>

      <div className="weaving-navigation">
        <button
          className="weaving-nav-button"
          onClick={goPrevious}
          disabled={activeStage === 0}
        >
          ← Previous
        </button>

        <div className="weaving-timer">
          {currentStage.duration !== null && !showFact ? (
            <>
              <span className="timer-pulse" />
              CONTINUING IN <strong>{secondsLeft}s</strong>
            </>
          ) : (
            <>
              <span className="timer-paused-dot" />
              {isQuestionStage && !gameSubmitted
                ? "PAUSED · YOUR TURN"
                : "EXPLORE AT YOUR PACE"}
            </>
          )}
        </div>

        <button
          className="weaving-nav-button weaving-next-button"
          onClick={goNext}
          disabled={
            activeStage === stages.length - 1 ||
            (isQuestionStage && !gameSubmitted)
          }
        >
          Next →
        </button>
      </div>

      {activeStage === 0 && (
        <section className="weaving-stage">
          <div className="weaving-welcome-scene">
            <div className="welcome-thread welcome-thread-a" />
            <div className="welcome-thread welcome-thread-b" />
            <div className="welcome-fabric-roll">
              <div className="roll-cloth" />
              <div className="roll-core" />
            </div>
            <div className="welcome-loom-label">A STORY 4,000 YEARS OLD</div>
          </div>

          <div className="weaving-copy">
            <span className="weaving-kicker">A HERITAGE OF HANDS</span>
            <h2>India has been weaving for thousands of years!</h2>
            <p>
              People in India knew how to weave even 4,000 years ago.
              Weaving is the process of crossing threads over and under
              one another to make cloth.
            </p>
            <p>
              Traditional weaving is done by hand on an instrument
              called a <strong>loom</strong>. Cloth made this way is
              called <strong>handloom fabric</strong>.
            </p>

            <div className="weaving-highlight">
              <span className="highlight-line" />
              <div>
                <strong>Think about it</strong>
                <p>
                  A single thread is thin. What happens when many
                  threads are joined together?
                </p>
              </div>
            </div>

            <button
              className="weaving-fact-button"
              onClick={() => setShowFact(true)}
            >
              Discover a weaving fact
            </button>
          </div>
        </section>
      )}

      {activeStage === 1 && (
        <section className="weaving-stage loom-stage">
          <div className="weaving-copy">
            <span className="weaving-kicker">HOW A LOOM WORKS</span>
            <h2>Over, under, over, under!</h2>
            <p>
              A loom holds threads in place while other threads are
              passed across them. The threads cross one another to
              create a strong piece of cloth.
            </p>
            <div className="loom-steps">
              <div><span>01</span> Threads are arranged on the loom.</div>
              <div><span>02</span> Another thread passes across them.</div>
              <div><span>03</span> The crossing threads form fabric.</div>
            </div>
            <div className="weaving-highlight">
              <span className="highlight-line" />
              <div>
                <strong>Remember</strong>
                <p>
                  Traditional handloom weaving is done by hand.
                  Modern textile mills use machines to weave cloth
                  in large quantities.
                </p>
              </div>
            </div>
          </div>
          <LoomIllustration />
        </section>
      )}

      {activeStage === 2 && (
        <section className="weaving-traditions-stage">
          <div className="traditions-intro">
            <span className="weaving-kicker">THREE BEAUTIFUL TRADITIONS</span>
            <h2>One country. Many weaving stories.</h2>
            <p>
              Different parts of India are known for their own
              weaving techniques and patterns. Let's meet three
              traditions from the textbook.
            </p>
          </div>

          <div className="tradition-preview-grid">
            {fabrics.map((fabric, index) => (
              <button
                key={fabric.id}
                className={`tradition-preview tradition-${fabric.id}`}
                onClick={() => {
                  chooseFabric(index);
                  setActiveStage(3);
                }}
              >
                <FabricArtwork type={fabric.id} />
                <div className="tradition-preview-copy">
                  <span>{fabric.region}</span>
                  <h3>{fabric.name}</h3>
                  <p>Explore this weaving tradition →</p>
                </div>
              </button>
            ))}
          </div>

          <button
            className="weaving-fact-button"
            onClick={() => setShowFact(true)}
          >
            Do you know?
          </button>
        </section>
      )}

      {activeStage === 3 && (
        <section className="fabric-explorer-stage">
          <div className="traditions-intro">
            <span className="weaving-kicker">THE FABRIC EXPLORER</span>
            <h2>Look closely. Can you spot the differences?</h2>
            <p>
              Select each fabric to explore its appearance and
              discover where the weaving tradition comes from.
            </p>
          </div>

          <div className="fabric-explorer">
            <div className="fabric-selector">
              {fabrics.map((fabric, index) => (
                <button
                  key={fabric.id}
                  className={activeFabric === index ? "selected" : ""}
                  onClick={() => chooseFabric(index)}
                >
                  <span className={`fabric-mini fabric-mini-${fabric.id}`} />
                  <span>{fabric.name}</span>
                  {visitedFabrics.includes(index) && (
                    <span className="fabric-seen">VIEWED</span>
                  )}
                </button>
              ))}
            </div>

            <div className={`fabric-detail fabric-detail-${fabrics[activeFabric].id}`}>
              <div className="fabric-large-view">
                <FabricArtwork type={fabrics[activeFabric].id} large />
                <span className="fabric-view-caption">
                  {fabrics[activeFabric].name.toUpperCase()} · FABRIC STUDY
                </span>
              </div>

              <div className="fabric-detail-copy">
                <span className="weaving-kicker">WEAVING TRADITION</span>
                <h3>{fabrics[activeFabric].name}</h3>
                <div className="fabric-region">
                  {fabrics[activeFabric].region}
                </div>
                <p>{fabrics[activeFabric].description}</p>
                <div className="fabric-observation">
                  <strong>LOOK CAREFULLY</strong>
                  <p>{fabrics[activeFabric].detail}</p>
                </div>
                <div className="fabric-counter">
                  {visitedFabrics.length} OF 3 FABRICS EXPLORED
                </div>
              </div>
            </div>
          </div>

          <p className="fabric-explorer-hint">
            Explore all three fabrics before moving to the game.
          </p>
        </section>
      )}

      {activeStage === 4 && (
        <section className="weaving-game-stage">
          <div className="game-intro">
            <span className="weaving-kicker">THE WEAVING DETECTIVE</span>
            <h2>Can you match the tradition to its home?</h2>
            <p>
              A visitor has mixed up the labels in the textile gallery.
              Help put the correct label on the Kanjeevaram display.
            </p>
          </div>

          <div className="game-display">
            <div className="game-fabric-preview">
              <FabricArtwork type="kanjeevaram" large />
              <span>FABRIC CLUE</span>
            </div>

            <div className="game-question">
              <span className="game-question-number">QUESTION 01</span>
              <h3>Kanjeevaram is a weaving tradition from which state?</h3>

              <div className="game-options">
                {[
                  "Kashmir",
                  "Tamil Nadu",
                  "Odisha and Gujarat",
                ].map((answer) => (
                  <button
                    key={answer}
                    className={
                      selectedAnswer === `Kanjeevaram – ${answer}`
                        ? "chosen"
                        : ""
                    }
                    disabled={gameSubmitted}
                    onClick={() =>
                      setSelectedAnswer(`Kanjeevaram – ${answer}`)
                    }
                  >
                    <span className="option-radio" />
                    {answer}
                  </button>
                ))}
              </div>

              {!gameSubmitted ? (
                <button
                  className="weaving-submit-button"
                  disabled={!selectedAnswer}
                  onClick={submitGame}
                >
                  Check my answer
                </button>
              ) : (
                <div
                  className={`game-feedback ${
                    gameScore ? "correct" : "incorrect"
                  }`}
                >
                  <strong>
                    {gameScore ? "Wonderful work!" : "Good try! Let's learn."}
                  </strong>
                  <p>
                    Kanjeevaram is from Tamil Nadu. Remember the
                    three matches: Kanjeevaram – Tamil Nadu,
                    Pashmina – Kashmir, and Ikat – Odisha and Gujarat.
                  </p>
                  <button onClick={goNext}>Continue learning →</button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {activeStage === 5 && (
        <section className="weaving-finish-stage">
          <div className="finish-fabric-art">
            <FabricArtwork type="kanjeevaram" />
            <FabricArtwork type="pashmina" />
            <FabricArtwork type="ikat" />
          </div>

          <span className="weaving-kicker">DISCOVERY COMPLETE</span>
          <h2>Every thread carries a story.</h2>
          <p>
            You explored India's handloom heritage, learned how
            threads are woven on a loom, and discovered three
            traditional weaving styles.
          </p>

          <div className="finish-summary">
            <div><strong>4,000 years</strong><span>Weaving heritage</span></div>
            <div><strong>3 traditions</strong><span>Explored</span></div>
            <div><strong>{gameSubmitted ? "1 game" : "Explore more"}</strong><span>Learning challenge</span></div>
          </div>

          <label className="reflection-label" htmlFor="weaving-reflection">
            Which fabric tradition did you find most interesting? Why?
          </label>
          <textarea
            id="weaving-reflection"
            value={reflection}
            onChange={(event) => setReflection(event.target.value)}
            placeholder="Write your thoughts here..."
            rows={3}
          />

          <button className="weaving-restart-button" onClick={restartLesson}>
            Explore again ↻
          </button>
        </section>
      )}

      {showFact && (
        <div
          className="weaving-modal-backdrop"
          role="presentation"
          onClick={() => setShowFact(false)}
        >
          <div
            className="weaving-fact-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="weaving-fact-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="weaving-modal-close"
              onClick={() => setShowFact(false)}
              aria-label="Close fact"
            >
              ×
            </button>
            <div className="fact-decoration">
              <span />
              <span />
              <span />
            </div>
            <span className="weaving-kicker">DO YOU KNOW?</span>
            <h2 id="weaving-fact-title">A tradition woven through time</h2>
            <p>
              India has many handloom traditions. Kanjeevaram from
              Tamil Nadu, Pashmina from Kashmir, and Ikat from Odisha
              and Gujarat each have their own unique techniques and
              patterns.
            </p>
            <p>
              Weaving also provides work to many families and helps
              keep traditional skills and designs alive.
            </p>
            <button
              className="weaving-submit-button"
              onClick={() => setShowFact(false)}
            >
              Back to discovery
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
