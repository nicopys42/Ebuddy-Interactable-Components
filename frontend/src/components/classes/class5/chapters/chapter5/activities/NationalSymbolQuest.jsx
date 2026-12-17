import React, { useState } from "react";
import "./NationalSymbolQuest.css";

const stages = [
  "Welcome",
  "Riddle quest",
  "Fruit discussion",
  "State symbols",
  "School symbol",
  "Quest complete",
];

const riddles = [
  {
    id: "animal",
    category: "NATIONAL ANIMAL",
    emoji: "🐅",
    clues: [
      "I wear orange with black stripes bold.",
      "I walk in the forest, deep and old.",
      "With a mighty roar, I rule the land.",
      "Who am I, strong and grand?",
    ],
    options: ["Elephant", "Tiger", "Lion", "Leopard"],
    answer: "Tiger",
    reveal: "The tiger is the national animal of India.",
    scene: "tiger",
  },
  {
    id: "bird",
    category: "NATIONAL BIRD",
    emoji: "🦚",
    clues: [
      "I dance in the rain in the morning light.",
      "With green and blue feathers bright.",
      "With a crown upon my head, I stand so tall.",
      "It is a joy to watch when I move my tail.",
    ],
    options: ["Parrot", "Sparrow", "Peacock", "Kingfisher"],
    answer: "Peacock",
    reveal: "The peacock is the national bird of India.",
    scene: "peacock",
  },
];

const stateFields = [
  {
    key: "animal",
    label: "State animal",
    icon: "🐾",
    placeholder: "Name your state's animal",
  },
  {
    key: "bird",
    label: "State bird",
    icon: "🕊️",
    placeholder: "Name your state's bird",
  },
  {
    key: "tree",
    label: "State tree",
    icon: "🌳",
    placeholder: "Name your state's tree",
  },
  {
    key: "flower",
    label: "State flower",
    icon: "🌸",
    placeholder: "Name your state's flower",
  },
];

const schoolChoices = [
  {
    id: "tree",
    label: "Tree",
    emoji: "🌳",
    description: "It gives shade and makes our surroundings green.",
  },
  {
    id: "bird",
    label: "Bird",
    emoji: "🐦",
    description: "It brings life, colour and music to our surroundings.",
  },
  {
    id: "animal",
    label: "Animal",
    emoji: "🦋",
    description: "It reminds us to care for living beings.",
  },
  {
    id: "flower",
    label: "Flower",
    emoji: "🌼",
    description: "It adds beauty and colour to our school.",
  },
  {
    id: "object",
    label: "Object",
    emoji: "⭐",
    description: "A special object can represent what our school stands for.",
  },
];

function NationalSymbolQuest() {
  const [stage, setStage] = useState(0);
  const [riddleIndex, setRiddleIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [fruit, setFruit] = useState("");
  const [fruitReason, setFruitReason] = useState("");
  const [fruitSubmitted, setFruitSubmitted] = useState(false);
  const [stateName, setStateName] = useState("");
  const [stateAnswers, setStateAnswers] = useState({});
  const [stateSaved, setStateSaved] = useState(false);
  const [schoolChoice, setSchoolChoice] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [schoolReason, setSchoolReason] = useState("");
  const [schoolSaved, setSchoolSaved] = useState(false);
  const [popup, setPopup] = useState("");

  const currentRiddle = riddles[riddleIndex];
  const correctCount = riddles.filter(
    (riddle) => answers[riddle.id] === riddle.answer,
  ).length;
  const selectedSchool = schoolChoices.find((item) => item.id === schoolChoice);

  const goTo = (next) => setStage(Math.max(0, Math.min(5, next)));

  const chooseAnswer = (id, value) => {
    setAnswers((previous) => ({ ...previous, [id]: value }));
    setChecked((previous) => ({ ...previous, [id]: false }));
  };

  const checkAnswer = () => {
    setChecked((previous) => ({ ...previous, [currentRiddle.id]: true }));
  };

  const nextRiddle = () => {
    if (riddleIndex === 0) {
      setRiddleIndex(1);
    } else {
      setRiddleIndex(0);
      goTo(2);
    }
  };

  const updateStateAnswer = (key, value) => {
    setStateAnswers((previous) => ({ ...previous, [key]: value }));
    setStateSaved(false);
  };

  const restart = () => {
    setStage(0);
    setRiddleIndex(0);
    setAnswers({});
    setChecked({});
    setFruit("");
    setFruitReason("");
    setFruitSubmitted(false);
    setStateName("");
    setStateAnswers({});
    setStateSaved(false);
    setSchoolChoice("");
    setSchoolName("");
    setSchoolReason("");
    setSchoolSaved(false);
    setPopup("");
  };

  return (
    <div className="nsq">
      <header className="nsq-header">
        <div>
          <span className="nsq-eyebrow">CHAPTER 5 · DISCOVERY QUEST 04</span>
          <h2>Symbols that Speak</h2>
          <p>Every symbol has a story. Let's discover ours!</p>
        </div>
        <div className="nsq-header-art" aria-hidden="true">
          <span>✦</span>
          <b className="nsq-india-flag">
            <i className="nsq-chakra" />
          </b>
          <i>✧</i>
        </div>
      </header>

      <div className="nsq-shortcuts">
        <button type="button" onClick={() => setPopup("national")}>
          What are national symbols?
        </button>
        <button type="button" onClick={() => setPopup("school")}>
          🏫 Why have a school symbol?
        </button>
      </div>

      <nav className="nsq-progress" aria-label="Learning stages">
        {stages.map((label, index) => (
          <button
            type="button"
            key={label}
            className={`${stage === index ? "active" : ""} ${stage > index ? "done" : ""}`}
            onClick={() => goTo(index)}
          >
            <span>{stage > index ? "✓" : `0${index + 1}`}</span>
            <small>{label}</small>
          </button>
        ))}
      </nav>

      <main className="nsq-main" key={stage}>
        {stage === 0 && (
          <section className="nsq-panel">
            <div className="nsq-scene-label">WELCOME, SYMBOL EXPLORER!</div>

            <div className="nsq-welcome-scene">
              <div className="nsq-welcome-sun" />
              <div className="nsq-welcome-cloud cloud-a" />
              <div className="nsq-welcome-cloud cloud-b" />
              <div className="nsq-welcome-badge">✦</div>
              <div className="nsq-welcome-symbols">
                <span className="symbol-tiger">🐅</span>
                <span className="symbol-peacock">🦚</span>
                <span className="symbol-flower">🌼</span>
              </div>
              <div className="nsq-welcome-ground" />
              <span className="nsq-welcome-caption">
                THE SYMBOL DISCOVERY GARDEN
              </span>
            </div>

            <span className="nsq-chip">YOUR MISSION</span>
            <h3>Can you recognise the symbols around you?</h3>
            <p>
              A symbol is a picture or sign that represents something. Our
              country has national symbols. States have their own symbols too.
              Even your school can have a special symbol!
            </p>

            <div className="nsq-mission-cards">
              <div>
                <span>🧩</span>
                <strong>Solve</strong>
                <small>Guess the national symbols.</small>
              </div>
              <div>
                <span>🌺</span>
                <strong>Discover</strong>
                <small>Find your state's symbols.</small>
              </div>
              <div>
                <span>🎨</span>
                <strong>Create</strong>
                <small>Choose a school symbol.</small>
              </div>
            </div>

            <div className="nsq-note">
              <span>👩‍🏫</span>
              <div>
                <strong>Learning together</strong>
                <p>
                  Some activities need your teacher's help. You can discuss your
                  ideas with your classmates too.
                </p>
              </div>
            </div>

            <button
              className="nsq-primary"
              type="button"
              onClick={() => goTo(1)}
            >
              Start the symbol quest <span>→</span>
            </button>
          </section>
        )}

        {stage === 1 && (
          <section className="nsq-panel">
            <div className="nsq-scene-label">ACTIVITY · READ THE RIDDLES</div>
            <span className="nsq-chip">NATIONAL SYMBOL MYSTERY</span>
            <h3>Who am I?</h3>
            <p>
              Read each clue carefully. Think about the animal or bird being
              described, then choose your answer.
            </p>

            <div className="nsq-riddle-progress">
              <span className={riddleIndex === 0 ? "current" : "complete"}>
                1
              </span>
              <div />
              <span className={riddleIndex === 1 ? "current" : ""}>2</span>
              <small>{riddleIndex + 1} of 2 riddles</small>
            </div>

            <div className={`nsq-riddle-scene ${currentRiddle.scene}`}>
              <div className="nsq-riddle-sun" />
              <div className="nsq-riddle-animal">{currentRiddle.emoji}</div>
              <div className="nsq-riddle-leaves">🌿　🍃　🌱</div>
              <span>{currentRiddle.category}</span>
            </div>

            <div className="nsq-clues">
              {currentRiddle.clues.map((clue, index) => (
                <div key={clue} className="nsq-clue">
                  <span>{index + 1}</span>
                  <p>{clue}</p>
                </div>
              ))}
            </div>

            <div className="nsq-answer-area">
              <strong>Choose your answer</strong>
              <div className="nsq-answer-options">
                {currentRiddle.options.map((option) => (
                  <button
                    type="button"
                    key={option}
                    className={
                      answers[currentRiddle.id] === option ? "selected" : ""
                    }
                    onClick={() => chooseAnswer(currentRiddle.id, option)}
                  >
                    {answers[currentRiddle.id] === option ? "●" : "○"} {option}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="nsq-check"
                disabled={!answers[currentRiddle.id]}
                onClick={checkAnswer}
              >
                Check my guess
              </button>

              {checked[currentRiddle.id] && (
                <div
                  className={
                    answers[currentRiddle.id] === currentRiddle.answer
                      ? "nsq-feedback correct"
                      : "nsq-feedback retry"
                  }
                >
                  {answers[currentRiddle.id] === currentRiddle.answer ? (
                    <>
                      <span>🎉</span>
                      <div>
                        <strong>Wonderful detective work!</strong>
                        <p>{currentRiddle.reveal}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <span>🔎</span>
                      <div>
                        <strong>Look at the clues once more.</strong>
                        <p>Read the riddle again and try another answer.</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="nsq-primary"
              disabled={
                !checked[currentRiddle.id] ||
                answers[currentRiddle.id] !== currentRiddle.answer
              }
              onClick={nextRiddle}
            >
              {riddleIndex === 0 ? "Next riddle" : "Continue the quest"}{" "}
              <span>→</span>
            </button>
            <small className="nsq-hint">
              You need to solve this riddle correctly to move ahead.
            </small>
          </section>
        )}

        {stage === 2 && (
          <section className="nsq-panel">
            <div className="nsq-scene-label">DISCUSS · THINK AND SHARE</div>
            <span className="nsq-chip">A FRUITY QUESTION</span>
            <h3>What if India had a national fruit?</h3>
            <p>
              The textbook asks: If we had to choose a national fruit for our
              country, which one would you suggest? Tell us why.
            </p>

            <div className="nsq-fruit-garden">
              <div className="nsq-fruit-sun" />
              <div className="nsq-fruit-basket">
                {["🥭", "🍌", "🍎", "🍇", "🍍", "🍊"].map(
                  (fruitEmoji, index) => (
                    <span
                      key={fruitEmoji}
                      style={{ "--fruit-delay": `${index * 0.12}s` }}
                    >
                      {fruitEmoji}
                    </span>
                  ),
                )}
              </div>
              <span className="nsq-fruit-caption">THE FRUIT GARDEN</span>
            </div>

            <div className="nsq-question-card">
              <span>💭</span>
              <div>
                <strong>There is no fixed answer to this question.</strong>
                <p>
                  Choose a fruit you would suggest and explain your reason.
                  Listen to the different ideas shared by your classmates.
                </p>
              </div>
            </div>

            <div className="nsq-fruit-options">
              {[
                { name: "Mango", emoji: "🥭" },
                { name: "Banana", emoji: "🍌" },
                { name: "Apple", emoji: "🍎" },
                { name: "Grapes", emoji: "🍇" },
                { name: "Pineapple", emoji: "🍍" },
                { name: "Orange", emoji: "🍊" },
              ].map((item) => (
                <button
                  type="button"
                  key={item.name}
                  className={fruit === item.name ? "selected" : ""}
                  onClick={() => {
                    setFruit(item.name);
                    setFruitSubmitted(false);
                  }}
                >
                  <span>{item.emoji}</span>
                  <strong>{item.name}</strong>
                </button>
              ))}
            </div>

            <label className="nsq-text-label">
              Why would you choose this fruit?
              <textarea
                rows={3}
                value={fruitReason}
                onChange={(event) => {
                  setFruitReason(event.target.value);
                  setFruitSubmitted(false);
                }}
                placeholder="I would suggest this fruit because..."
              />
            </label>

            <button
              type="button"
              className="nsq-primary"
              disabled={!fruit || !fruitReason.trim()}
              onClick={() => setFruitSubmitted(true)}
            >
              Share my idea <span>→</span>
            </button>

            {fruitSubmitted && (
              <div className="nsq-feedback correct">
                <span>💬</span>
                <div>
                  <strong>Your idea is ready to share!</strong>
                  <p>
                    You suggested {fruit} because: “{fruitReason}” Remember,
                    this is an open discussion question.
                  </p>
                </div>
              </div>
            )}
          </section>
        )}

        {stage === 3 && (
          <section className="nsq-panel">
            <div className="nsq-scene-label">FIND OUT · YOUR STATE</div>
            <span className="nsq-chip">STATE SYMBOL DISCOVERY BOARD</span>
            <h3>Every state has its own symbols!</h3>
            <p>
              With the help of your teacher, find out the symbols of your state.
              Fill in the four discoveries below.
            </p>

            <label className="nsq-text-label">
              Which state are you exploring?
              <input
                value={stateName}
                onChange={(event) => {
                  setStateName(event.target.value);
                  setStateSaved(false);
                }}
                placeholder="Enter your state name"
              />
            </label>

            <div className="nsq-state-map">
              <div className="nsq-state-map-sun" />
              <div className="nsq-state-map-art">
                <span>🌳</span>
                <span>🕊️</span>
                <span>🌺</span>
                <span>🐾</span>
              </div>
              <div className="nsq-map-label">
                A STATE FULL OF LIFE AND SYMBOLS
              </div>
            </div>

            <div className="nsq-state-grid">
              {stateFields.map((field, index) => (
                <label className="nsq-state-field" key={field.key}>
                  <span className="nsq-state-number">0{index + 1}</span>
                  <span className="nsq-state-icon">{field.icon}</span>
                  <strong>{field.label}</strong>
                  <input
                    value={stateAnswers[field.key] || ""}
                    onChange={(event) =>
                      updateStateAnswer(field.key, event.target.value)
                    }
                    placeholder={field.placeholder}
                  />
                </label>
              ))}
            </div>

            <div className="nsq-note">
              <span>👩‍🏫</span>
              <div>
                <strong>Explore with your teacher</strong>
                <p>
                  State symbols can be different from national symbols. Ask your
                  teacher to help you find the correct names.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="nsq-primary"
              disabled={
                !stateName.trim() ||
                !stateFields.some((field) => stateAnswers[field.key]?.trim())
              }
              onClick={() => setStateSaved(true)}
            >
              Save my state discoveries <span>→</span>
            </button>

            {stateSaved && (
              <div className="nsq-feedback correct">
                <span>🌟</span>
                <div>
                  <strong>{stateName} discovery board saved!</strong>
                  <p>
                    Keep discussing the remaining symbols with your teacher.
                  </p>
                </div>
              </div>
            )}
          </section>
        )}

        {stage === 4 && (
          <section className="nsq-panel">
            <div className="nsq-scene-label">DRAW · ACTIVITY</div>
            <span className="nsq-chip">YOUR SCHOOL, YOUR SYMBOL</span>
            <h3>What represents your school?</h3>
            <p>
              Spot a tree, bird, animal, flower or object near your school.
              Choose one as your school symbol. Draw it and write one line on
              why it can be your school's symbol.
            </p>

            <div className="nsq-school-scene">
              <div className="nsq-school-sun" />
              <div className="nsq-school-building">
                <div className="nsq-school-roof" />
                <div className="nsq-school-window window-one" />
                <div className="nsq-school-window window-two" />
                <div className="nsq-school-door" />
              </div>
              <div className="nsq-school-tree">🌳</div>
              <div className="nsq-school-bird">🐦</div>
              <div className="nsq-school-flower">🌼</div>
              <div className="nsq-school-ground" />
              <span className="nsq-school-caption">
                LOOK AROUND YOUR SCHOOL
              </span>
            </div>

            <strong className="nsq-select-title">
              Choose what you spotted
            </strong>
            <div className="nsq-school-choices">
              {schoolChoices.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={schoolChoice === item.id ? "selected" : ""}
                  onClick={() => {
                    setSchoolChoice(item.id);
                    setSchoolSaved(false);
                  }}
                >
                  <span>{item.emoji}</span>
                  <strong>{item.label}</strong>
                </button>
              ))}
            </div>

            {selectedSchool && (
              <div className="nsq-choice-description">
                <span>{selectedSchool.emoji}</span>
                <p>{selectedSchool.description}</p>
              </div>
            )}

            <label className="nsq-text-label">
              Name your school symbol
              <input
                value={schoolName}
                onChange={(event) => {
                  setSchoolName(event.target.value);
                  setSchoolSaved(false);
                }}
                placeholder="e.g. The Banyan Tree"
              />
            </label>

            <label className="nsq-text-label">
              Why can it represent your school?
              <textarea
                rows={3}
                value={schoolReason}
                onChange={(event) => {
                  setSchoolReason(event.target.value);
                  setSchoolSaved(false);
                }}
                placeholder="It can represent our school because..."
              />
            </label>

            <div className="nsq-drawing-tip">
              <span>✏️</span>
              <div>
                <strong>Now make your drawing!</strong>
                <p>
                  Use your notebook or a sheet of paper to draw the symbol you
                  spotted. Add its name and your one-line explanation.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="nsq-primary"
              disabled={
                !schoolChoice || !schoolName.trim() || !schoolReason.trim()
              }
              onClick={() => setSchoolSaved(true)}
            >
              Complete my school symbol <span>✦</span>
            </button>

            {schoolSaved && (
              <div className="nsq-school-result">
                <div className="nsq-result-symbol">{selectedSchool.emoji}</div>
                <div>
                  <strong>{schoolName}</strong>
                  <p>{schoolReason}</p>
                  <span>YOUR SCHOOL SYMBOL IDEA</span>
                </div>
              </div>
            )}
          </section>
        )}

        {stage === 5 && (
          <section className="nsq-panel nsq-finish">
            <div className="nsq-finish-scene">
              <span>🐅</span>
              <span>🦚</span>
              <span>🌳</span>
              <span>🌼</span>
              <div>✦</div>
            </div>
            <span className="nsq-chip">QUEST COMPLETE</span>
            <h3>You discovered the language of symbols!</h3>
            <p>
              Symbols help us represent our country, our state and the places
              that are special to us.
            </p>

            <div className="nsq-summary">
              <h4>WHAT YOU DISCOVERED</h4>
              <div>
                <span>01</span>
                <p>The tiger is India's national animal.</p>
              </div>
              <div>
                <span>02</span>
                <p>The peacock is India's national bird.</p>
              </div>
              <div>
                <span>03</span>
                <p>You shared your idea for a national fruit.</p>
              </div>
              <div>
                <span>04</span>
                <p>You explored your state's animal, bird, tree and flower.</p>
              </div>
              <div>
                <span>05</span>
                <p>You selected a symbol that could represent your school.</p>
              </div>
            </div>

            <div className="nsq-personal-summary">
              <strong>YOUR QUEST RECORD</strong>
              <p>Riddles solved: {correctCount}/2</p>
              <p>Fruit suggestion: {fruit || "Not recorded"}</p>
              <p>State explored: {stateName || "Not recorded"}</p>
              <p>School symbol: {schoolName || "Not recorded"}</p>
            </div>

            <button className="nsq-primary" type="button" onClick={restart}>
              ↻ Play the quest again
            </button>
          </section>
        )}
      </main>

      <footer className="nsq-footer">
        <button
          type="button"
          disabled={stage === 0}
          onClick={() => goTo(stage - 1)}
        >
          ← Previous
        </button>
        <span>STAGE {stage + 1} / 6</span>
        <button
          type="button"
          disabled={stage === 5}
          onClick={() => goTo(stage + 1)}
        >
          Next →
        </button>
      </footer>

      {popup && (
        <div className="nsq-popup-backdrop" onClick={() => setPopup("")}>
          <div
            className="nsq-popup"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="nsq-popup-close"
              onClick={() => setPopup("")}
              aria-label="Close"
            >
              ×
            </button>
            <span className="nsq-popup-icon">
              {popup === "national" ? (
                <b className="nsq-india-flag">
                  <i className="nsq-chakra" />
                </b>
              ) : (
                "🏫"
              )}
            </span>
            <span className="nsq-popup-label">DID YOU KNOW?</span>
            <h3>
              {popup === "national"
                ? "Symbols of our country"
                : "A symbol for your school"}
            </h3>
            <p>
              {popup === "national"
                ? "A national symbol represents our country. The national animal and national bird are two examples explored in this lesson."
                : "A school symbol can be something found near your school, such as a tree, bird, animal, flower or object. It can represent something special about your school."}
            </p>
            <div className="nsq-popup-extra">
              {popup === "national"
                ? "Look at the clues in the riddles. Can you recognise the national animal and national bird?"
                : "Choose something you can actually spot around your school. Draw it and explain why you chose it."}
            </div>
            <button
              className="nsq-primary"
              type="button"
              onClick={() => setPopup("")}
            >
              Let's continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default NationalSymbolQuest;
