import React, { useEffect, useState } from "react";
import "./RecycleCreateExhibit.css";

const STAGES = [
  "Give Clothes a New Life",
  "Patchwork Quilt Studio",
  "Moth Life-Cycle Challenge",
  "Prepare the Exhibition",
  "Think and Reflect",
];

const mothStages = [
  "Silk moth lays eggs.",
  "Eggs hatch into tiny caterpillars.",
  "Caterpillars eat mulberry leaves and grow big.",
  "Caterpillars spin cocoons around themselves.",
  "Adult moth comes out of the cocoon.",
  "The cycle begins again.",
];

const shuffledMothStages = [
  mothStages[3],
  mothStages[1],
  mothStages[4],
  mothStages[0],
  mothStages[5],
  mothStages[2],
];

const fabricColors = [
  "#d98e72",
  "#6e927b",
  "#e7bd68",
  "#8d9eb4",
  "#c28ca0",
  "#b8a477",
  "#6b8790",
  "#d1a58a",
];

const reflectionQuestions = [
  {
    question: "Have you ever reused or recycled an old piece of cloth?",
    prompt: "What did you or your family make from it?",
  },
  {
    question:
      "If one thread breaks in a stitched cloth or in a woven mat, what might happen?",
    prompt: "Why is each thread important?",
  },
  {
    question: "Visit a tailor's shop or a handloom store with an adult.",
    prompt: "What tools or machines did you see being used there?",
  },
  {
    question:
      "What kind of weaving or stitching work is famous in your area or state?",
    prompt: "Name it.",
  },
  {
    question: "Why should we not throw old clothes away?",
    prompt: "Think about how someone else could use them.",
  },
];

export default function RecycleCreateExhibit() {
  const [stage, setStage] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [timerPaused, setTimerPaused] = useState(false);
  const [showFact, setShowFact] = useState(false);

  const [reuseChoice, setReuseChoice] = useState({});
  const [quilt, setQuilt] = useState(Array(6).fill(null));
  const [selectedFabric, setSelectedFabric] = useState(fabricColors[0]);

  const [mothOrder, setMothOrder] = useState([]);
  const [mothFeedback, setMothFeedback] = useState("");
  const [mothComplete, setMothComplete] = useState(false);

  const [exhibitItems, setExhibitItems] = useState({
    mat: true,
    stitched: true,
    leaf: true,
  });
  const [nameTag, setNameTag] = useState("My Recycled Creation");
  const [exhibitNote, setExhibitNote] = useState("");
  const [exhibitReady, setExhibitReady] = useState(false);

  const [reflectionOpen, setReflectionOpen] = useState(0);
  const [reflectionNotes, setReflectionNotes] = useState({});

  useEffect(() => {
    setTimeLeft(90);
    setTimerPaused(false);
  }, [stage]);

  useEffect(() => {
    if (timerPaused || stage === STAGES.length - 1) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          setStage((current) => Math.min(current + 1, STAGES.length - 1));
          return 90;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timerPaused, stage]);

  const goToStage = (nextStage) => {
    setStage(Math.max(0, Math.min(nextStage, STAGES.length - 1)));
    setShowFact(false);
  };

  const formatTime = (seconds) =>
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
      seconds % 60,
    ).padStart(2, "0")}`;

  const handleReuseChoice = (item, choice) => {
    setReuseChoice((previous) => ({ ...previous, [item]: choice }));
  };

  const placeFabric = (index) => {
    setQuilt((previous) =>
      previous.map((piece, pieceIndex) =>
        pieceIndex === index ? selectedFabric : piece,
      ),
    );
  };

  const clearQuilt = () => setQuilt(Array(6).fill(null));

  const chooseMothStage = (item) => {
    if (mothComplete || mothOrder.includes(item)) return;

    const expected = mothStages[mothOrder.length];

    if (item === expected) {
      const nextOrder = [...mothOrder, item];
      setMothOrder(nextOrder);
      setMothFeedback(
        nextOrder.length === mothStages.length
          ? "Well done! You have completed the life cycle."
          : "Correct! Find the next stage.",
      );
      if (nextOrder.length === mothStages.length) setMothComplete(true);
    } else {
      setMothFeedback(
        "Not quite. Think about what happens next and try again.",
      );
    }
  };

  const resetMothGame = () => {
    setMothOrder([]);
    setMothFeedback("");
    setMothComplete(false);
  };

  const selectedExhibitCount =
    Object.values(exhibitItems).filter(Boolean).length;

  return (
    <div className="recycle-topic">
      <header className="recycle-hero">
        <div className="recycle-hero-copy">
          <span className="recycle-kicker">CHAPTER 08 · FINAL DISCOVERY</span>
          <h1>Recycle, Create and Exhibit</h1>
          <p>
            Give old fabrics a new life, create something beautiful and prepare
            a display to share your work.
          </p>
          <button
            className="recycle-fact-trigger"
            onClick={() => setShowFact(true)}
          >
            <span className="fact-question-mark">?</span>
            Do you know?
          </button>
        </div>

        <div className="recycle-hero-art" aria-hidden="true">
          <div className="hero-thread hero-thread-a" />
          <div className="hero-thread hero-thread-b" />
          <div className="hero-fabric-stack">
            <span />
            <span />
            <span />
          </div>
          <div className="hero-needle" />
          <div className="hero-spool">
            <i />
          </div>
          <div className="hero-art-caption">REUSE · CREATE · SHARE</div>
        </div>
      </header>

      {showFact && (
        <div
          className="recycle-modal-backdrop"
          role="presentation"
          onClick={() => setShowFact(false)}
        >
          <section
            className="recycle-fact-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recycle-fact-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="fact-modal-decoration">
              <span>?</span>
            </div>
            <span className="recycle-kicker">DO YOU KNOW?</span>
            <h2 id="recycle-fact-title">Handloom weaving</h2>
            <p>
              Handloom weaving supports thousands of families and uses no
              electricity, making it eco-friendly and sustainable.
            </p>
            <div className="fact-modal-thread" />
            <button onClick={() => setShowFact(false)}>
              Continue exploring
            </button>
          </section>
        </div>
      )}

      <section className="recycle-stage-navigation">
        <div className="recycle-stage-topline">
          <div>
            <span className="recycle-kicker">YOUR CREATIVE JOURNEY</span>
            <h2>Discovery {String(stage + 1).padStart(2, "0")}</h2>
          </div>
          <div className="recycle-timer">
            <span className="timer-pulse" />
            <span>
              {stage === STAGES.length - 1
                ? "FINAL STAGE"
                : formatTime(timeLeft)}
            </span>
            <button onClick={() => setTimerPaused((value) => !value)}>
              {stage === STAGES.length - 1
                ? "Complete"
                : timerPaused
                  ? "Resume"
                  : "Pause"}
            </button>
          </div>
        </div>

        <div className="recycle-progress-track">
          <div
            className="recycle-progress-fill"
            style={{ width: `${((stage + 1) / STAGES.length) * 100}%` }}
          />
        </div>

        <div className="recycle-stage-dots">
          {STAGES.map((name, index) => (
            <button
              key={name}
              className={
                index === stage ? "active" : index < stage ? "done" : ""
              }
              onClick={() => goToStage(index)}
              aria-label={`Go to stage ${index + 1}: ${name}`}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <small>{name}</small>
            </button>
          ))}
        </div>
      </section>

      <main className="recycle-stage-content" key={stage}>
        {stage === 0 && (
          <section className="recycle-panel reuse-stage">
            <div className="recycle-panel-heading">
              <span className="recycle-kicker">DISCOVERY 01 · REUSE</span>
              <h2>Give clothes a new life</h2>
              <p>
                People in our country rarely throw clothes away. When clothes no
                longer fit, they can be given to someone who can use them.
              </p>
            </div>

            <div className="reuse-story">
              <div className="reuse-wardrobe" aria-hidden="true">
                <div className="wardrobe-top" />
                <div className="wardrobe-body">
                  <div className="wardrobe-shelf" />
                  <div className="wardrobe-hanger hanger-one">
                    <span />
                  </div>
                  <div className="wardrobe-hanger hanger-two">
                    <span />
                  </div>
                  <div className="wardrobe-cloth cloth-one" />
                  <div className="wardrobe-cloth cloth-two" />
                </div>
              </div>

              <div className="reuse-choice-area">
                <h3>What could you do with clothes that no longer fit?</h3>
                <p>Choose a new use for each item.</p>

                {[
                  {
                    id: "shirt",
                    label: "A shirt that is too small",
                    type: "shirt",
                  },
                  {
                    id: "dress",
                    label: "A dress that is no longer used",
                    type: "dress",
                  },
                  {
                    id: "scraps",
                    label: "Small leftover pieces of cloth",
                    type: "scraps",
                  },
                ].map((item) => (
                  <article className="reuse-question" key={item.id}>
                    <div className={`reuse-item-illustration ${item.type}`}>
                      <span />
                    </div>
                    <div className="reuse-question-copy">
                      <strong>{item.label}</strong>
                      <div className="reuse-options">
                        {[
                          ["pass", "Give it to a younger sibling"],
                          ["share", "Give it to someone who can use it"],
                          ["make", "Make something else from it"],
                        ].map(([value, label]) => (
                          <button
                            key={value}
                            className={
                              reuseChoice[item.id] === value ? "selected" : ""
                            }
                            onClick={() => handleReuseChoice(item.id, value)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
                <div className="reuse-feedback">
                  {Object.keys(reuseChoice).length === 3
                    ? "Great thinking! You found ways to give clothes another use."
                    : `${Object.keys(reuseChoice).length} of 3 choices completed`}
                </div>
              </div>
            </div>

            <div className="recycle-note-strip">
              <strong>A tradition of reuse</strong>
              <span>
                Elders may turn old clothes into something else. Small pieces
                can be joined to make beautiful quilts.
              </span>
            </div>
          </section>
        )}

        {stage === 1 && (
          <section className="recycle-panel quilt-stage">
            <div className="recycle-panel-heading">
              <span className="recycle-kicker">DISCOVERY 02 · CREATE</span>
              <h2>Patchwork Quilt Studio</h2>
              <p>
                Join small pieces of cloth to create a beautiful quilt. Choose
                colours and fill each patch in your quilt.
              </p>
            </div>

            <div className="quilt-workspace">
              <div className="quilt-board-wrap">
                <div className="quilt-board">
                  {quilt.map((color, index) => (
                    <button
                      key={index}
                      className={`quilt-patch patch-${index + 1} ${color ? "filled" : ""}`}
                      style={color ? { "--patch-color": color } : {}}
                      onClick={() => placeFabric(index)}
                      aria-label={`Quilt patch ${index + 1}${color ? ", filled" : ", empty"}`}
                    >
                      {!color && <span>+</span>}
                      {color && <i />}
                    </button>
                  ))}
                </div>
                <div className="quilt-board-caption">YOUR PATCHWORK QUILT</div>
              </div>

              <div className="quilt-tools">
                <span className="recycle-kicker">FABRIC PIECES</span>
                <h3>Choose a fabric colour</h3>
                <p>Select a colour, then tap an empty patch on the quilt.</p>
                <div className="fabric-palette">
                  {fabricColors.map((color, index) => (
                    <button
                      key={color}
                      className={selectedFabric === color ? "selected" : ""}
                      style={{ "--fabric-color": color }}
                      onClick={() => setSelectedFabric(color)}
                      aria-label={`Select fabric colour ${index + 1}`}
                    >
                      <span />
                    </button>
                  ))}
                </div>
                <div className="quilt-count">
                  <strong>{quilt.filter(Boolean).length} / 6</strong>
                  <span>fabric pieces joined</span>
                </div>
                <button
                  className="recycle-secondary-button"
                  onClick={clearQuilt}
                >
                  Start the quilt again
                </button>
                {quilt.every(Boolean) && (
                  <div className="quilt-success">
                    Your quilt is ready! Small pieces have become one creation.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {stage === 2 && (
          <section className="recycle-panel moth-stage">
            <div className="recycle-panel-heading">
              <span className="recycle-kicker">DISCOVERY 03 · LIFE CYCLE</span>
              <h2>Put the moth's life cycle in order</h2>
              <p>
                The textbook asks you to arrange these six stages. Select the
                stages in the correct order, beginning with the eggs.
              </p>
            </div>

            <div className="moth-scene">
              <div className="moth-cycle-art" aria-hidden="true">
                <div className="moth-orbit" />
                <div className="moth-leaf">
                  <span />
                  <i />
                </div>
                <div className="moth-cocoon" />
                <div className="moth-adult">
                  <span className="wing wing-left" />
                  <span className="wing wing-right" />
                  <i />
                </div>
              </div>

              <div className="moth-game">
                <div className="moth-game-heading">
                  <span>YOUR SEQUENCE</span>
                  <strong>{mothOrder.length} / 6</strong>
                </div>

                <div className="moth-sequence">
                  {mothStages.map((item, index) => (
                    <div
                      key={item}
                      className={`moth-sequence-slot ${mothOrder[index] ? "filled" : ""}`}
                    >
                      <span>{index + 1}</span>
                      <p>{mothOrder[index] || "Choose the next stage"}</p>
                    </div>
                  ))}
                </div>

                <div className="moth-choice-list">
                  <span className="recycle-kicker">SELECT THE NEXT STAGE</span>
                  {shuffledMothStages.map((item) => (
                    <button
                      key={item}
                      disabled={mothOrder.includes(item) || mothComplete}
                      onClick={() => chooseMothStage(item)}
                      className={mothOrder.includes(item) ? "used" : ""}
                    >
                      <span className="moth-choice-dot" />
                      {item}
                    </button>
                  ))}
                </div>

                {mothFeedback && (
                  <div
                    className={`moth-feedback ${mothComplete ? "success" : ""}`}
                  >
                    {mothFeedback}
                  </div>
                )}

                <button
                  className="recycle-secondary-button"
                  onClick={resetMothGame}
                >
                  Restart life-cycle game
                </button>
              </div>
            </div>
          </section>
        )}

        {stage === 3 && (
          <section className="recycle-panel exhibit-stage">
            <div className="recycle-panel-heading">
              <span className="recycle-kicker">DISCOVERY 04 · EXHIBITION</span>
              <h2>Prepare your class exhibition</h2>
              <p>
                Display your mats, stitched cloth pieces and leaf cutlery. Add
                name tags and short notes explaining how you made them. Invite
                classmates or parents to visit.
              </p>
            </div>

            <div className="exhibit-workspace">
              <div className="exhibit-display">
                <div className="exhibit-banner">
                  <span>OUR CREATIVE EXHIBITION</span>
                  <strong>Made with care</strong>
                </div>
                <div className="exhibit-table">
                  {exhibitItems.mat && (
                    <div className="exhibit-object exhibit-mat">
                      <div className="mini-patchwork">
                        {fabricColors.slice(0, 6).map((color) => (
                          <span key={color} style={{ background: color }} />
                        ))}
                      </div>
                      <small>Mat</small>
                    </div>
                  )}
                  {exhibitItems.stitched && (
                    <div className="exhibit-object exhibit-stitch">
                      <div className="mini-stitch-cloth">
                        <span />
                        <span />
                        <span />
                        <span />
                      </div>
                      <small>Stitched cloth</small>
                    </div>
                  )}
                  {exhibitItems.leaf && (
                    <div className="exhibit-object exhibit-leaf">
                      <div className="mini-leaf-plate">
                        <span />
                      </div>
                      <small>Leaf cutlery</small>
                    </div>
                  )}
                  {!selectedExhibitCount && (
                    <div className="empty-exhibit">
                      Select an item to place it on the display.
                    </div>
                  )}
                </div>
                <div className="exhibit-table-front" />
              </div>

              <div className="exhibit-editor">
                <span className="recycle-kicker">BUILD YOUR DISPLAY</span>
                <h3>Choose what to display</h3>
                {[
                  ["mat", "Mat"],
                  ["stitched", "Stitched cloth pieces"],
                  ["leaf", "Leaf cutlery"],
                ].map(([key, label]) => (
                  <label className="exhibit-check" key={key}>
                    <input
                      type="checkbox"
                      checked={exhibitItems[key]}
                      onChange={(event) =>
                        setExhibitItems((previous) => ({
                          ...previous,
                          [key]: event.target.checked,
                        }))
                      }
                    />
                    <span className="custom-check" />
                    {label}
                  </label>
                ))}

                <label className="exhibit-field-label" htmlFor="exhibit-name">
                  Name tag
                </label>
                <input
                  id="exhibit-name"
                  value={nameTag}
                  onChange={(event) => {
                    setNameTag(event.target.value);
                    setExhibitReady(false);
                  }}
                  maxLength={40}
                />

                <label className="exhibit-field-label" htmlFor="exhibit-note">
                  Short note: How did you make it?
                </label>
                <textarea
                  id="exhibit-note"
                  value={exhibitNote}
                  onChange={(event) => {
                    setExhibitNote(event.target.value);
                    setExhibitReady(false);
                  }}
                  placeholder="Write a short note about your creation..."
                  rows={3}
                  maxLength={180}
                />

                <button
                  className="recycle-primary-button"
                  disabled={
                    !selectedExhibitCount ||
                    !nameTag.trim() ||
                    !exhibitNote.trim()
                  }
                  onClick={() => setExhibitReady(true)}
                >
                  Arrange my exhibition
                </button>

                {exhibitReady && (
                  <div className="exhibit-ready">
                    <span className="exhibit-ready-stamp">READY</span>
                    <strong>{nameTag}</strong>
                    <p>{exhibitNote}</p>
                    <small>Your display is ready for visitors.</small>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {stage === 4 && (
          <section className="recycle-panel reflect-stage">
            <div className="recycle-panel-heading">
              <span className="recycle-kicker">
                DISCOVERY 05 · LET US REFLECT
              </span>
              <h2>Think about what you have learned</h2>
              <p>
                Explore the questions from your textbook. Open each card and
                think about your own answer.
              </p>
            </div>

            <div className="reflection-layout">
              <div className="reflection-art" aria-hidden="true">
                <div className="reflection-quilt">
                  {fabricColors.slice(0, 9).map((color, index) => (
                    <span key={index} style={{ "--reflection-color": color }} />
                  ))}
                </div>
                <div className="reflection-thread" />
                <div className="reflection-caption">
                  EVERY PIECE HAS A PURPOSE
                </div>
              </div>

              <div className="reflection-list">
                {reflectionQuestions.map((item, index) => (
                  <article
                    className={`reflection-card ${reflectionOpen === index ? "open" : ""}`}
                    key={item.question}
                  >
                    <button
                      onClick={() =>
                        setReflectionOpen((current) =>
                          current === index ? -1 : index,
                        )
                      }
                    >
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <strong>{item.question}</strong>
                      <i>{reflectionOpen === index ? "−" : "+"}</i>
                    </button>
                    {reflectionOpen === index && (
                      <div className="reflection-answer">
                        <p>{item.prompt}</p>
                        <textarea
                          value={reflectionNotes[index] || ""}
                          onChange={(event) =>
                            setReflectionNotes((previous) => ({
                              ...previous,
                              [index]: event.target.value,
                            }))
                          }
                          placeholder="Write or discuss your answer..."
                          rows={2}
                        />
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>

            <div className="recycle-finish">
              <div>
                <span className="recycle-kicker">
                  CHAPTER 08 · CREATIVE JOURNEY COMPLETE
                </span>
                <h3>
                  Reuse what you have. Create something new. Share it with
                  others.
                </h3>
              </div>
              <button
                className="recycle-primary-button"
                onClick={() => {
                  goToStage(0);
                  setReuseChoice({});
                  setQuilt(Array(6).fill(null));
                  resetMothGame();
                  setExhibitReady(false);
                }}
              >
                Explore again
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="recycle-footer-navigation">
        <button
          className="recycle-secondary-button"
          onClick={() => goToStage(stage - 1)}
          disabled={stage === 0}
        >
          ← Previous
        </button>

        <span>
          {stage + 1} of {STAGES.length} · {STAGES[stage]}
        </span>

        <button
          className="recycle-primary-button"
          onClick={() => goToStage(stage + 1)}
          disabled={stage === STAGES.length - 1}
        >
          Next discovery →
        </button>
      </footer>
    </div>
  );
}
