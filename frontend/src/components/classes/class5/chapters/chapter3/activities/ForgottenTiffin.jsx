
import React, { useState } from "react";
import "./ForgottenTiffin.css";

const clues = [
  {
    id: "smell",
    icon: "👃",
    title: "A strange smell",
    label: "CLUE 01",
    description:
      "A foul smell comes from the forgotten uttapam. Food can develop an unpleasant smell when it spoils.",
    evidence: "The food has changed its smell.",
  },
  {
    id: "patches",
    icon: "🔬",
    title: "Coloured patches",
    label: "CLUE 02",
    description:
      "Look closely! The uttapam has coloured patches. This visible growth is mould, made up of many tiny microbes.",
    evidence: "Mould has grown on the food.",
  },
  {
    id: "time",
    icon: "📅",
    title: "Three days forgotten",
    label: "CLUE 03",
    description:
      "Disha left her lunchbox at school on Friday and found it on Monday. The food was left for three days.",
    evidence: "The food was left for several days.",
  },
];

const microbeCards = [
  {
    id: "curd",
    icon: "🥣",
    title: "Making curd",
    type: "helpful",
    explanation:
      "Some microbes help us make curd by changing milk into curd.",
  },
  {
    id: "mould",
    icon: "🍞",
    title: "Spoiling food",
    type: "spoil",
    explanation:
      "Some microbes grow on food and cause changes in its smell, taste and appearance.",
  },
  {
    id: "digestion",
    icon: "🫃",
    title: "Helping digestion",
    type: "helpful",
    explanation:
      "Some microbes live inside us and help us digest food.",
  },
  {
    id: "uttapam",
    icon: "🍱",
    title: "Spoiling uttapam",
    type: "spoil",
    explanation:
      "Microbes growing on forgotten food can cause it to spoil.",
  },
];

const finalQuestions = [
  {
    question: "What were the coloured patches on Disha's uttapam?",
    options: ["Spices", "Mould", "Paint"],
    answer: "Mould",
    explanation:
      "Correct! The coloured patches were mould, which is made up of a colony of tiny microbes.",
  },
  {
    question: "What do we need to see microbes clearly?",
    options: ["Telescope", "Binoculars", "Microscope"],
    answer: "Microscope",
    explanation:
      "That's right! Microbes are so tiny that we need an instrument called a microscope to see them.",
  },
  {
    question: "Are all microbes harmful?",
    options: ["Yes, all are harmful", "No, some are helpful", "None are helpful"],
    answer: "No, some are helpful",
    explanation:
      "Exactly! Some microbes help make curd and help us digest food.",
  },
];

export default function ForgottenTiffin() {
  const [activeStage, setActiveStage] = useState(0);
  const [openedClues, setOpenedClues] = useState([]);
  const [microscopeZoom, setMicroscopeZoom] = useState(1);
  const [microbeAnswers, setMicrobeAnswers] = useState({});
  const [showMicrobeResult, setShowMicrobeResult] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizChecked, setQuizChecked] = useState(false);
  const [upsetAnswer, setUpsetAnswer] = useState("");
  const [upsetRevealed, setUpsetRevealed] = useState(false);

  const allCluesFound = openedClues.length === clues.length;
  const currentQuestion = finalQuestions[questionIndex];
  const quizScore = finalQuestions.filter(
    (question, index) => quizAnswers[index] === question.answer
  ).length;

  const stages = [
    "The Mystery",
    "Collect Clues",
    "Microscope Lab",
    "Microbe Sorting",
    "Final Report",
  ];

  const openClue = (id) => {
    setOpenedClues((old) => old.includes(id) ? old : [...old, id]);
  };

  const assignMicrobe = (id, type) => {
    setMicrobeAnswers((old) => ({ ...old, [id]: type }));
    setShowMicrobeResult(false);
  };

  const checkMicrobes = () => setShowMicrobeResult(true);

  const nextQuestion = () => {
    if (questionIndex < finalQuestions.length - 1) {
      setQuestionIndex((old) => old + 1);
    } else {
      setQuizChecked(true);
    }
  };

  const restartQuiz = () => {
    setQuestionIndex(0);
    setQuizAnswers({});
    setQuizChecked(false);
  };

  return (
    <div className="tiffin-lesson">
      {/* CHAPTER INTRO */}
      <header className="tiffin-hero">
        <div className="tiffin-hero-copy">
          <div className="tiffin-case-number">
            <span>CASE FILE</span>
            <strong>001</strong>
          </div>
          <span className="tiffin-kicker">FOOD DETECTIVE ACADEMY</span>
          <h1>The Forgotten<br />Tiffin Box!</h1>
          <p>
            A lunchbox, a strange smell and some mysterious coloured
            patches. Can you help Detective Disha solve the case?
          </p>
          <div className="tiffin-hero-stamp">
            <span>🔎</span> INVESTIGATION IN PROGRESS
          </div>
        </div>

        <div className="tiffin-hero-scene" aria-label="Detective investigation scene">
          <div className="hero-spark spark-a">✦</div>
          <div className="hero-spark spark-b">✧</div>
          <div className="hero-moon">☀️</div>
          <div className="hero-shelf" />
          <div className="hero-lunchbox">
            <div className="lunchbox-handle" />
            <div className="lunchbox-lid">DISH A'S LUNCH</div>
            <div className="lunchbox-body">
              <span>🍘</span>
              <span className="mould-dot">●</span>
              <span className="mould-dot dot-two">●</span>
            </div>
          </div>
          <div className="hero-magnifier">🔍</div>
          <div className="hero-notebook">CASE #001<br /><small>THE UTTAPAM</small></div>
          <div className="hero-scene-caption">Something is not right...</div>
        </div>
      </header>

      {/* PROGRESS NAVIGATION */}
      <nav className="tiffin-progress">
        <div className="tiffin-progress-top">
          <div>
            <span className="tiffin-eyebrow">YOUR INVESTIGATION</span>
            <strong>Follow the evidence</strong>
          </div>
          <span className="tiffin-stage-count">
            {activeStage + 1} / {stages.length}
          </span>
        </div>
        <div className="tiffin-stage-track">
          {stages.map((stage, index) => (
            <button
              key={stage}
              className={`tiffin-stage ${activeStage === index ? "active" : ""} ${activeStage > index ? "completed" : ""}`}
              onClick={() => setActiveStage(index)}
            >
              <span>{activeStage > index ? "✓" : `0${index + 1}`}</span>
              <small>{stage}</small>
            </button>
          ))}
        </div>
      </nav>

      {/* STAGE 1: THE MYSTERY */}
      {activeStage === 0 && (
        <section className="case-stage stage-enter">
          <div className="stage-heading">
            <span className="tiffin-eyebrow">CHAPTER 01 · THE CASE BEGINS</span>
            <h2>A forgotten lunchbox...</h2>
            <p>
              It was Monday morning. Disha found the lunchbox she had
              forgotten at school last Friday. Inside was her favourite
              food — uttapam!
            </p>
          </div>

          <div className="mystery-scene">
            <div className="mystery-scene-top">
              <span>MONDAY MORNING</span>
              <span className="scene-weather">☀️ A sunny day</span>
            </div>
            <div className="mystery-table">
              <div className="scene-notebook">
                <span>DETECTIVE NOTES</span>
                <strong>Friday → Monday</strong>
                <small>3 days later...</small>
                <div className="notebook-lines">〰️ 〰️ 〰️</div>
              </div>
              <div className="mystery-lunchbox">
                <div className="mystery-lid">
                  <span>MY TIFFIN</span>
                  <i />
                </div>
                <div className="mystery-food">
                  <div className="uttapam">
                    <span className="uttapam-patch patch-a" />
                    <span className="uttapam-patch patch-b" />
                    <span className="uttapam-patch patch-c" />
                    <span className="uttapam-vegetable">● ●</span>
                  </div>
                  <span className="food-smell smell-a">〰</span>
                  <span className="food-smell smell-b">〰</span>
                </div>
              </div>
              <div className="scene-disha">
                <div className="disha-hair">●</div>
                <div className="disha-face">
                  <span className="disha-eye">•</span>
                  <span className="disha-eye">•</span>
                  <span className="disha-mouth">○</span>
                </div>
                <div className="disha-body">
                  <span>🔎</span>
                </div>
                <div className="disha-name">DETECTIVE DISHA</div>
              </div>
            </div>
            <div className="mystery-dialogue">
              <span className="dialogue-icon">💬</span>
              <p>
                "Oh no! My uttapam has coloured patches and a strange smell.
                What happened to my food?"
              </p>
            </div>
          </div>

          <div className="safety-note">
            <span>⚠️</span>
            <p>
              <strong>Detective safety rule:</strong> Never taste or eat food
              that looks or smells spoiled. Observe it safely and tell an adult.
            </p>
          </div>

          <div className="stage-action-row">
            <span className="stage-hint">Ready to investigate?</span>
            <button className="tiffin-primary" onClick={() => setActiveStage(1)}>
              Open the case file <span>→</span>
            </button>
          </div>
        </section>
      )}

      {/* STAGE 2: COLLECT CLUES */}
      {activeStage === 1 && (
        <section className="case-stage stage-enter">
          <div className="stage-heading">
            <span className="tiffin-eyebrow">INVESTIGATION 02 · EVIDENCE BOARD</span>
            <h2>Every mystery leaves clues.</h2>
            <p>
              Explore the three clues Disha discovered. Select each evidence
              card to reveal what it tells us.
            </p>
          </div>

          <div className="clue-board">
            <div className="clue-board-title">
              <span>📌</span> EVIDENCE BOARD
              <span className="clue-progress">{openedClues.length}/3 FOUND</span>
            </div>
            <div className="clue-grid">
              {clues.map((clue, index) => {
                const opened = openedClues.includes(clue.id);
                return (
                  <button
                    key={clue.id}
                    className={`clue-card ${opened ? "revealed" : ""}`}
                    onClick={() => openClue(clue.id)}
                  >
                    <span className="clue-label">{clue.label}</span>
                    <span className="clue-icon">{clue.icon}</span>
                    <strong>{opened ? clue.title : "?"}</strong>
                    <small>{opened ? clue.description : "Tap to investigate"}</small>
                    {opened && <span className="clue-stamp">EVIDENCE FOUND ✓</span>}
                    {!opened && <span className="clue-search">Inspect clue ↗</span>}
                  </button>
                );
              })}
            </div>
            <div className="clue-board-footer">
              <div className="clue-dots">
                {clues.map((clue) => (
                  <span key={clue.id} className={openedClues.includes(clue.id) ? "found" : ""} />
                ))}
              </div>
              <span>{allCluesFound ? "All clues collected!" : "Find all three clues to continue."}</span>
            </div>
          </div>

          {allCluesFound && (
            <div className="clue-conclusion">
              <span>🧩</span>
              <div>
                <strong>What do the clues tell us?</strong>
                <p>
                  The uttapam was left for three days. It developed a strange
                  smell and coloured patches. Something tiny may have grown on it!
                </p>
              </div>
            </div>
          )}

          <div className="stage-action-row">
            <button className="tiffin-secondary" onClick={() => setActiveStage(0)}>
              ← Back
            </button>
            <button
              className="tiffin-primary"
              disabled={!allCluesFound}
              onClick={() => setActiveStage(2)}
            >
              Enter the microscope lab <span>→</span>
            </button>
          </div>
        </section>
      )}

      {/* STAGE 3: MICROSCOPE LAB */}
      {activeStage === 2 && (
        <section className="case-stage stage-enter">
          <div className="stage-heading">
            <span className="tiffin-eyebrow">INVESTIGATION 03 · SCIENCE LAB</span>
            <h2>Look closer. Much closer!</h2>
            <p>
              Disha's brother Aditya explains that the coloured patches are
              mould. Mould is made up of thousands of tiny microbes.
            </p>
          </div>

          <div className="microscope-lab">
            <div className="lab-topline">
              <span>🔬 DISHA'S MICROSCOPY LAB</span>
              <span className="lab-live"><i /> SPECIMEN READY</span>
            </div>
            <div className="microscope-layout">
              <div className="microscope-visual">
                <div className="microscope-frame">
                  <div
                    className={`microbe-world zoom-${microscopeZoom}`}
                  >
                    <div className="microbe-thread thread-one" />
                    <div className="microbe-thread thread-two" />
                    <div className="microbe-thread thread-three" />
                    <div className="microbe-cluster cluster-one">
                      <i /><i /><i /><i /><i />
                    </div>
                    <div className="microbe-cluster cluster-two">
                      <i /><i /><i /><i />
                    </div>
                    <div className="microbe-cluster cluster-three">
                      <i /><i /><i />
                    </div>
                    <div className="microbe-spore spore-one">✳</div>
                    <div className="microbe-spore spore-two">✳</div>
                    <div className="microbe-spore spore-three">✳</div>
                    <div className="microbe-label label-one">MICROBE</div>
                    <div className="microbe-label label-two">MOULD</div>
                  </div>
                  <div className="microscope-crosshair">+</div>
                  <span className="microscope-view-label">MICROSCOPE VIEW</span>
                </div>
                <div className="zoom-control">
                  <span>🔍 Zoom level</span>
                  <div>
                    {[1, 2, 3].map((zoom) => (
                      <button
                        key={zoom}
                        className={microscopeZoom === zoom ? "active" : ""}
                        onClick={() => setMicroscopeZoom(zoom)}
                      >
                        {zoom}×
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lab-facts">
                <div className="lab-fact">
                  <span className="fact-icon">🦠</span>
                  <div>
                    <strong>What are microbes?</strong>
                    <p>
                      Microbes are tiny living things. They are so small that
                      we need a microscope to see them.
                    </p>
                  </div>
                </div>
                <div className="lab-fact">
                  <span className="fact-icon">🌍</span>
                  <div>
                    <strong>Where are they found?</strong>
                    <p>
                      In soil, water, air, plants, animals and even inside us!
                    </p>
                  </div>
                </div>
                <div className="lab-fact">
                  <span className="fact-icon">🍄</span>
                  <div>
                    <strong>What is mould?</strong>
                    <p>
                      Mould is made up of a colony of many tiny microbes.
                      It can grow on food and change its smell and appearance.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="lab-discovery">
              <span>💡</span>
              <p>
                <strong>Discovery:</strong> We can see the mould on the food,
                but the individual microbes are too tiny to see without a microscope.
              </p>
            </div>
          </div>

          <div className="stage-action-row">
            <button className="tiffin-secondary" onClick={() => setActiveStage(1)}>
              ← Back
            </button>
            <button className="tiffin-primary" onClick={() => setActiveStage(3)}>
              Meet the microbes <span>→</span>
            </button>
          </div>
        </section>
      )}

      {/* STAGE 4: MICROBE SORTING */}
      {activeStage === 3 && (
        <section className="case-stage stage-enter">
          <div className="stage-heading">
            <span className="tiffin-eyebrow">INVESTIGATION 04 · CLASSIFICATION GAME</span>
            <h2>Not all microbes are villains!</h2>
            <p>
              Some microbes help us, while others spoil our food.
              Sort each card into the correct group.
            </p>
          </div>

          <div className="sorting-game">
            <div className="sorting-intro">
              <span>🧫</span>
              <div>
                <strong>MICROBE CLASSIFICATION LAB</strong>
                <small>Choose a card, then classify it.</small>
              </div>
              <span className="sorting-count">
                {Object.keys(microbeAnswers).length}/4
              </span>
            </div>

            <div className="microbe-card-grid">
              {microbeCards.map((card) => (
                <div
                  key={card.id}
                  className={`sorting-card ${microbeAnswers[card.id] ? "sorted" : ""}`}
                >
                  <span className="sorting-card-icon">{card.icon}</span>
                  <strong>{card.title}</strong>
                  <div className="sorting-card-actions">
                    <button
                      className={microbeAnswers[card.id] === "helpful" ? "picked helpful-picked" : ""}
                      onClick={() => assignMicrobe(card.id, "helpful")}
                    >
                      Helpful
                    </button>
                    <button
                      className={microbeAnswers[card.id] === "spoil" ? "picked spoil-picked" : ""}
                      onClick={() => assignMicrobe(card.id, "spoil")}
                    >
                      Spoils food
                    </button>
                  </div>
                  {showMicrobeResult && (
                    <small className={`sort-result ${microbeAnswers[card.id] === card.type ? "right" : "wrong"}`}>
                      {microbeAnswers[card.id] === card.type
                        ? "✓ Correct"
                        : "↻ Try again"}
                    </small>
                  )}
                </div>
              ))}
            </div>

            <div className="sorting-footer">
              <div className="sorting-bins">
                <div className="sorting-bin helpful-bin">
                  <span>🌱</span>
                  <strong>Helpful microbes</strong>
                  <small>Help make food or digest it</small>
                </div>
                <div className="sorting-bin spoil-bin">
                  <span>🍂</span>
                  <strong>Food-spoiling microbes</strong>
                  <small>Change food and cause spoilage</small>
                </div>
              </div>
              <button
                className="tiffin-primary"
                disabled={Object.keys(microbeAnswers).length !== 4}
                onClick={checkMicrobes}
              >
                Check my sorting →
              </button>
              {showMicrobeResult && (
                <div className="sorting-feedback">
                  <strong>
                    {microbeCards.every((card) => microbeAnswers[card.id] === card.type)
                      ? "🎉 Excellent detective work!"
                      : "🔍 Some cards need another look."}
                  </strong>
                  <p>
                    {microbeCards.every((card) => microbeAnswers[card.id] === card.type)
                      ? "You discovered that microbes can be helpful as well as responsible for food spoilage."
                      : "Remember: microbes help make curd and digest food, while mould can spoil forgotten food."}
                  </p>
                  <div className="sorting-explanations">
                    {microbeCards.map((card) => (
                      <div key={card.id}>
                        <span>{card.icon}</span>
                        <p><strong>{card.title}</strong>{card.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="stage-action-row">
            <button className="tiffin-secondary" onClick={() => setActiveStage(2)}>
              ← Back
            </button>
            <button
              className="tiffin-primary"
              disabled={!microbeCards.every((card) => microbeAnswers[card.id] === card.type)}
              onClick={() => setActiveStage(4)}
            >
              Write the final report <span>→</span>
            </button>
          </div>
        </section>
      )}

      {/* STAGE 5: FINAL REPORT */}
      {activeStage === 4 && (
        <section className="case-stage stage-enter">
          <div className="stage-heading">
            <span className="tiffin-eyebrow">INVESTIGATION 05 · CASE CONCLUSION</span>
            <h2>Detective, solve the mystery!</h2>
            <p>
              You have collected the evidence and explored the science.
              Answer these questions to close Case File 001.
            </p>
          </div>

          {!quizChecked ? (
            <div className="final-case">
              <div className="final-case-header">
                <span>📋</span>
                <div>
                  <strong>DETECTIVE'S FINAL REPORT</strong>
                  <small>Question {questionIndex + 1} of {finalQuestions.length}</small>
                </div>
                <span className="final-case-seal">CASE 001</span>
              </div>
              <div className="final-question-progress">
                <div style={{ width: `${((questionIndex + 1) / finalQuestions.length) * 100}%` }} />
              </div>
              <h3>{currentQuestion.question}</h3>
              <div className="final-options">
                {currentQuestion.options.map((option) => (
                  <button
                    key={option}
                    className={quizAnswers[questionIndex] === option ? "selected" : ""}
                    onClick={() => setQuizAnswers((old) => ({ ...old, [questionIndex]: option }))}
                  >
                    <span>{quizAnswers[questionIndex] === option ? "●" : "○"}</span>
                    {option}
                  </button>
                ))}
              </div>
              {quizAnswers[questionIndex] && (
                <div className="final-answer-note">
                  Your answer: <strong>{quizAnswers[questionIndex]}</strong>
                </div>
              )}
              <div className="final-case-actions">
                <button
                  className="tiffin-secondary"
                  disabled={questionIndex === 0}
                  onClick={() => setQuestionIndex((old) => old - 1)}
                >
                  ← Previous
                </button>
                <button
                  className="tiffin-primary"
                  disabled={!quizAnswers[questionIndex]}
                  onClick={nextQuestion}
                >
                  {questionIndex === finalQuestions.length - 1 ? "Submit report" : "Next question →"}
                </button>
              </div>
            </div>
          ) : (
            <div className="case-complete">
              <div className="case-confetti">✦ ✧ ✦ ✧ ✦</div>
              <div className="case-trophy">🏆</div>
              <span className="tiffin-eyebrow">CASE FILE 001 · CLOSED</span>
              <h2>Mystery solved!</h2>
              <p>
                You helped Disha discover what happened to her forgotten
                uttapam. The coloured patches were mould, made up of tiny
                microbes. Some microbes spoil food, while others are helpful.
              </p>
              <div className="case-score">
                <strong>{quizScore} / 3</strong>
                <span>Correct answers</span>
              </div>
              <div className="case-certificate">
                <span>🔎</span>
                <div>
                  <strong>JUNIOR FOOD DETECTIVE</strong>
                  <small>AWARDED FOR SOLVING CASE 001</small>
                </div>
                <span>★</span>
              </div>
              <button className="tiffin-primary" onClick={restartQuiz}>
                Investigate again ↻
              </button>
            </div>
          )}
        </section>
      )}

      {/* TEXTBOOK THINK PROMPT */}
      <section className="think-corner">
        <div className="think-corner-icon">💭</div>
        <div className="think-corner-copy">
          <span className="tiffin-eyebrow">FROM YOUR TEXTBOOK · THINK</span>
          <h3>Have you ever had an upset stomach?</h3>
          <p>
            What could have caused it? What could happen if spoiled food
            is eaten by mistake? What did you do to get well?
          </p>
          <textarea
            value={upsetAnswer}
            onChange={(event) => {
              setUpsetAnswer(event.target.value);
              setUpsetRevealed(false);
            }}
            placeholder="Write your thoughts here..."
            rows={3}
          />
          <button
            className="think-reveal"
            disabled={!upsetAnswer.trim()}
            onClick={() => setUpsetRevealed(true)}
          >
            Save my reflection →
          </button>
          {upsetRevealed && (
            <div className="think-thanks">
              <strong>Thoughtful observation!</strong>
              <p>
                Thank you for reflecting. Spoiled food may contain microbes
                that can make us ill. If you feel unwell, tell a trusted adult
                and seek appropriate medical advice.
              </p>
            </div>
          )}
        </div>
      </section>

      <footer className="tiffin-footer">
        <span>FOOD DETECTIVE ACADEMY</span>
        <strong>Every clue leads to a discovery. ✦</strong>
        <small>CASE FILE 001 · THE FORGOTTEN TIFFIN BOX</small>
      </footer>
    </div>
  );
}
