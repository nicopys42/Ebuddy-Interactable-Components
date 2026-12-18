
import React, { useState } from "react";
import "./IslandsOfIndia.css";

const stages = [
  "Island Explorer",
  "Wildlife Discovery",
  "Nature's Design",
  "Explorer Challenge",
];

const birds = [
  {
    name: "Andaman Hornbill",
    image: "/images/chapter6/andaman-hornbill.png",
    detail:
      "The Andaman hornbill is a special bird found only in the Andaman Islands.",
    clue: "Look at its large, curved beak!",
  },
  {
    name: "Andaman Wood Pigeon",
    image: "/images/chapter6/andaman-wood-pigeon.png",
    detail:
      "The Andaman wood pigeon is another bird found only in these islands.",
    clue: "It lives among the island forests.",
  },
];

const questions = [
  {
    question: "What is an island?",
    options: [
      "Land surrounded by water on all sides",
      "A mountain covered with snow",
      "Land surrounded by forests",
    ],
    answer: 0,
    explanation:
      "An island is a piece of land surrounded by water on all sides.",
  },
  {
    question: "What is the southernmost point of India?",
    options: ["Kanyakumari", "Indira Point", "Sri Vijaya Puram"],
    answer: 1,
    explanation:
      "Indira Point is the southernmost tip of India, in the Andaman and Nicobar Islands.",
  },
  {
    question: "Which birds are found only in the Andaman Islands?",
    options: [
      "Peacock and parrot",
      "Andaman hornbill and Andaman wood pigeon",
      "Crow and sparrow",
    ],
    answer: 1,
    explanation:
      "Both the Andaman hornbill and Andaman wood pigeon are unique to these islands.",
  },
  {
    question: "Why do some trees have wide supporting roots?",
    options: [
      "To help them stand upright",
      "To make flowers colourful",
      "To help birds fly",
    ],
    answer: 0,
    explanation:
      "Wide supporting roots help trees remain upright, just like a strong base supports a structure.",
  },
];

export default function IslandsOfIndia() {
  const [stage, setStage] = useState(0);
  const [selectedBird, setSelectedBird] = useState(0);
  const [experimentDone, setExperimentDone] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const score = questions.reduce(
    (total, question, index) =>
      total + (quizAnswers[index] === question.answer ? 1 : 0),
    0
  );

  const nextStage = () => {
    setStage((current) => Math.min(current + 1, stages.length - 1));
  };

  const previousStage = () => {
    setStage((current) => Math.max(current - 1, 0));
  };

  const restart = () => {
    setStage(0);
    setSelectedBird(0);
    setExperimentDone(false);
    setQuizAnswers({});
    setShowResults(false);
  };

  return (
    <section className="island-lesson">
      <div className="island-stage-nav">
        {stages.map((name, index) => (
          <button
            key={name}
            className={`island-stage-button ${
              stage === index ? "active" : ""
            } ${stage > index ? "completed" : ""}`}
            onClick={() => setStage(index)}
          >
            <span>{index + 1}</span>
            {name}
          </button>
        ))}
      </div>

      {stage === 0 && (
        <div className="island-explore">
          <div className="island-hero">
            <div className="island-hero-copy">
              <span className="island-kicker">DESTINATION 01 · INDIA</span>
              <h2>Welcome to the Andaman Islands!</h2>
              <p>
                Shanti and her family begin their journey from the
                southernmost tip of India. Let's explore these wonderful
                islands together.
              </p>
              <div className="island-fact-pill">
                <span className="fact-dot" />
                More than a thousand islands surround India.
              </div>
            </div>

            <div className="island-scene" aria-label="Animated tropical island">
              <div className="island-sun" />
              <div className="island-cloud cloud-one" />
              <div className="island-cloud cloud-two" />
              <div className="island-bird bird-one" />
              <div className="island-bird bird-two" />
              <div className="island-sea sea-back" />
              <div className="island-sea sea-front" />
              <div className="island-land">
                <div className="island-hill hill-back" />
                <div className="island-hill hill-front" />
                <div className="island-palm palm-one">
                  <span className="palm-trunk" />
                  <i /><i /><i /><i /><i />
                </div>
                <div className="island-palm palm-two">
                  <span className="palm-trunk" />
                  <i /><i /><i /><i /><i />
                </div>
                <div className="island-beach" />
              </div>
              <div className="island-wave wave-one" />
              <div className="island-wave wave-two" />
            </div>
          </div>

          <div className="island-info-grid">
            <article className="island-info-card">
              <span className="info-number">01</span>
              <h3>What is an island?</h3>
              <p>
                An island is a piece of land surrounded by water on all sides.
              </p>
            </article>

            <article className="island-info-card">
              <span className="info-number">02</span>
              <h3>Find Indira Point</h3>
              <p>
                Indira Point is the southernmost tip of India, located in the
                Andaman and Nicobar Islands.
              </p>
            </article>

            <article className="island-info-card">
              <span className="info-number">03</span>
              <h3>Our island journey</h3>
              <p>
                The family starts from Sri Vijaya Puram, the capital city of
                the Andaman and Nicobar Islands.
              </p>
            </article>
          </div>

          <div className="island-map-card">
            <div>
              <span className="island-kicker">MAP EXPLORER</span>
              <h3>Where are the Andaman and Nicobar Islands?</h3>
              <p>
                They are located in the Bay of Bengal, to the east of mainland
                India.
              </p>
            </div>
            <img
              src="/images/chapter6/andaman-map.png"
              alt="Map showing the Andaman and Nicobar Islands"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </div>

          <div className="island-do-you-know">
            <span className="do-you-know-label">DO YOU KNOW?</span>
            <p>
              There are over a thousand islands in the seas around India
              that are part of our country.
            </p>
          </div>
        </div>
      )}

      {stage === 1 && (
        <div className="island-wildlife">
          <div className="island-section-heading">
            <span className="island-kicker">MEET THE ISLAND RESIDENTS</span>
            <h2>Wildlife found nowhere else!</h2>
            <p>
              The forests are home to unique animals, colourful birds,
              butterflies and insects.
            </p>
          </div>

          <div className="island-bird-layout">
            <div className="island-bird-selector">
              {birds.map((bird, index) => (
                <button
                  key={bird.name}
                  className={`island-bird-tab ${
                    selectedBird === index ? "selected" : ""
                  }`}
                  onClick={() => setSelectedBird(index)}
                >
                  <span className="bird-tab-number">0{index + 1}</span>
                  <span>{bird.name}</span>
                  <span className="bird-tab-arrow">↗</span>
                </button>
              ))}
            </div>

            <div className="island-bird-detail">
              <div className="island-bird-image">
                <div className="bird-image-glow" />
                <img
                  src={birds[selectedBird].image}
                  alt={birds[selectedBird].name}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
                <div className="bird-image-fallback">
                  <span>{birds[selectedBird].name}</span>
                  <small>Add the bird illustration to public/images/chapter6</small>
                </div>
              </div>
              <div className="island-bird-copy">
                <span className="island-kicker">ISLAND SPECIES</span>
                <h3>{birds[selectedBird].name}</h3>
                <p>{birds[selectedBird].detail}</p>
                <div className="bird-clue">
                  <strong>LOOK CLOSER</strong>
                  <span>{birds[selectedBird].clue}</span>
                </div>
                <span className="endemic-stamp">FOUND ONLY HERE</span>
              </div>
            </div>
          </div>

          <div className="island-concept-note">
            <strong>Why are these islands special?</strong>
            <p>
              Some plants and animals are found only in a particular place.
              Protecting their natural homes helps these unique species survive.
            </p>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="island-roots">
          <div className="island-section-heading">
            <span className="island-kicker">ACTIVITY 01 · TRY IT YOURSELF</span>
            <h2>Nature's clever design: Supporting roots</h2>
            <p>
              Some island trees have large roots that spread out around the
              bottom and support the tree.
            </p>
          </div>

          <div className="root-experiment">
            <div className="root-visual">
              <div className={`paper-roll ${experimentDone ? "supported" : ""}`}>
                <div className="roll-top" />
                <div className="roll-body" />
                {experimentDone && (
                  <div className="roll-supports">
                    <i /><i /><i /><i />
                  </div>
                )}
              </div>
              <div className="root-ground" />
              <div className="root-status">
                {experimentDone ? "SUPPORTED BASE" : "NARROW BASE"}
              </div>
            </div>

            <div className="root-instructions">
              <span className="island-kicker">PAPER TUBE CHALLENGE</span>
              <h3>Can you help the paper tube stand?</h3>
              <ol>
                <li>Roll a rectangular piece of paper into a thin tube.</li>
                <li>Stand it upright on a flat surface.</li>
                <li>Notice whether it stays upright.</li>
                <li>
                  Cut 3–4 small triangles from thick paper and stick them
                  evenly around the bottom.
                </li>
                <li>Try standing it again.</li>
              </ol>
              <button
                className="island-primary-button"
                onClick={() => setExperimentDone((done) => !done)}
              >
                {experimentDone
                  ? "Show the first attempt"
                  : "Add supporting triangles"}
              </button>
              <p className="root-result">
                {experimentDone
                  ? "Great! The wider base helps the tube stand upright."
                  : "Try adding the supporting pieces to see what changes."}
              </p>
            </div>
          </div>

          <div className="island-root-connection">
            <div className="root-mini-illustration">
              <div className="root-tree-trunk" />
              <div className="root-tree-crown" />
              <i /><i /><i /><i />
            </div>
            <div>
              <strong>CONNECT IT TO NATURE</strong>
              <p>
                Just like the paper supports help the tube stand, wide roots
                help support a tree and keep it upright.
              </p>
            </div>
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="island-quiz">
          <div className="island-section-heading">
            <span className="island-kicker">FINAL STOP · KNOWLEDGE CHECK</span>
            <h2>Island Explorer Challenge</h2>
            <p>Answer all four questions to complete your first journey.</p>
          </div>

          {!showResults ? (
            <>
              {questions.map((question, index) => (
                <div className="island-question" key={question.question}>
                  <div className="question-topline">
                    <span>QUESTION 0{index + 1}</span>
                    <span>{quizAnswers[index] !== undefined ? "ANSWERED" : "CHOOSE ONE"}</span>
                  </div>
                  <h3>{question.question}</h3>
                  <div className="island-answer-options">
                    {question.options.map((option, optionIndex) => (
                      <button
                        key={option}
                        className={
                          quizAnswers[index] === optionIndex ? "chosen" : ""
                        }
                        onClick={() =>
                          setQuizAnswers((previous) => ({
                            ...previous,
                            [index]: optionIndex,
                          }))
                        }
                      >
                        <span>{String.fromCharCode(65 + optionIndex)}</span>
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <button
                className="island-primary-button island-submit"
                disabled={Object.keys(quizAnswers).length !== questions.length}
                onClick={() => setShowResults(true)}
              >
                Check my answers
              </button>
            </>
          ) : (
            <div className="island-result-card">
              <div className="result-score">{score}/{questions.length}</div>
              <h3>{score === 4 ? "Amazing Island Explorer!" : "Well explored!"}</h3>
              <p>
                You answered {score} out of {questions.length} questions
                correctly.
              </p>
              <div className="island-answer-review">
                {questions.map((question, index) => (
                  <div key={question.question}>
                    <strong>
                      {quizAnswers[index] === question.answer
                        ? "Correct"
                        : "Let's learn"}
                      : {question.question}
                    </strong>
                    <p>{question.explanation}</p>
                  </div>
                ))}
              </div>
              <button className="island-primary-button" onClick={restart}>
                Explore again
              </button>
            </div>
          )}
        </div>
      )}

      <div className="island-navigation">
        <button
          className="island-secondary-button"
          onClick={previousStage}
          disabled={stage === 0}
        >
          ← Previous
        </button>
        <span>STAGE {stage + 1} / {stages.length}</span>
        {stage < stages.length - 1 ? (
          <button className="island-primary-button" onClick={nextStage}>
            Next activity →
          </button>
        ) : (
          <button className="island-primary-button" onClick={restart}>
            Restart lesson ↻
          </button>
        )}
      </div>
    </section>
  );
}
