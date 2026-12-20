import React, { useEffect, useState } from "react";
import "./IndiasGiftsToWorld.css";

const TOTAL_STAGES = 6;
const STAGE_TIME = 55;

const stages = [
  "Yoga: A Gift of Peace",
  "Spices, Indigo & Traditions",
  "The Sweet Story of Sugar",
  "Games & Knowledge",
  "The Cows That Travelled",
  "World Explorer Challenge",
];

const quizQuestions = [
  {
    question: "Where has yoga been practised for more than 3,000 years?",
    options: ["Brazil", "India", "Mexico", "China"],
    answer: 1,
    explanation:
      "Yoga has been practised in India since ancient times to keep the body healthy and the mind peaceful.",
  },
  {
    question:
      "Which organisation declared 21 June as International Day of Yoga in 2014?",
    options: [
      "World Health Organization",
      "UNESCO",
      "United Nations",
      "Indian Parliament",
    ],
    answer: 2,
    explanation:
      "The United Nations declared 21 June as International Day of Yoga in 2014.",
  },
  {
    question: "What was used to sweeten food before sugar became known?",
    options: ["Honey", "Salt", "Chilli", "Pepper"],
    answer: 0,
    explanation:
      "People used honey and other naturally sweet things before sugar became widely known.",
  },
  {
    question: "Which Indian cow breeds became important in Brazil?",
    options: [
      "Gir, Kankrej and Ongole",
      "Sahiwal, Red Sindhi and Tharparkar",
      "Gir, Jersey and Holstein",
      "Ongole, Yak and Buffalo",
    ],
    answer: 0,
    explanation:
      "The Indian breeds Gir, Kankrej and Ongole became important sources of milk in Brazil.",
  },
  {
    question: "Where did chillies originally come from before reaching India?",
    options: ["Africa", "Europe", "South America", "Australia"],
    answer: 2,
    explanation:
      "Travellers from Portugal brought chillies from South America to India around 400–500 years ago.",
  },
  {
    question:
      "Which Indian product was used to colour clothes in Africa and Europe?",
    options: ["Turmeric", "Indigo", "Sandalwood", "Cardamom"],
    answer: 1,
    explanation:
      "Indian indigo produced a deep blue dye that was used to colour clothes in Africa and Europe.",
  },
];

const exchangeItems = [
  { name: "Yoga", origin: "India", destination: "World", icon: "🧘" },
  {
    name: "Indian Indigo",
    origin: "India",
    destination: "Africa & Europe",
    icon: "💙",
  },
  {
    name: "Sugar-making knowledge",
    origin: "India",
    destination: "World",
    icon: "🍬",
  },
  {
    name: "Chillies",
    origin: "South America",
    destination: "India",
    icon: "🌶️",
  },
  { name: "Marigold", origin: "Mexico", destination: "India", icon: "🌼" },
  { name: "Paper", origin: "China", destination: "India", icon: "📜" },
];

function IndiasGiftsToWorld() {
  const [stage, setStage] = useState(0);
  const [remaining, setRemaining] = useState(STAGE_TIME);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState(false);

  const [pose, setPose] = useState("");
  const [selectedDiscovery, setSelectedDiscovery] = useState(null);
  const [sorted, setSorted] = useState({});
  const [selectedQuestion, setSelectedQuestion] = useState({});
  const [answers, setAnswers] = useState({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [showFacts, setShowFacts] = useState(false);

  const [matchFeedback, setMatchFeedback] = useState("");

  const quizScore = quizQuestions.reduce(
    (score, question, index) =>
      score + (answers[index] === question.answer ? 1 : 0),
    0,
  );

  useEffect(() => {
    if (paused || completed || (stage === 5 && quizFinished)) return;

    const timer = setInterval(() => {
      setRemaining((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, completed, stage, quizFinished]);

  useEffect(() => {
    if (remaining > 0 || paused || completed) return;

    if (stage < TOTAL_STAGES - 1) {
      setStage((previous) => previous + 1);
      setRemaining(STAGE_TIME);
    } else {
      setRemaining(0);
    }
  }, [remaining, paused, completed, stage]);

  const goToStage = (next) => {
    const safe = Math.max(0, Math.min(next, TOTAL_STAGES - 1));
    setStage(safe);
    setRemaining(STAGE_TIME);
    setPaused(false);
    setMatchFeedback("");
  };

  const restartLesson = () => {
    setStage(0);
    setRemaining(STAGE_TIME);
    setPaused(false);
    setCompleted(false);
    setPose("");
    setSelectedDiscovery(null);
    setSorted({});
    setSelectedQuestion({});
    setAnswers({});
    setQuizFinished(false);
    setShowFacts(false);
    setMatchFeedback("");
  };

  const answerQuiz = (index, option) => {
    if (answers[index] !== undefined) return;
    setAnswers((previous) => ({ ...previous, [index]: option }));
  };

  const handleSort = (item, direction) => {
    if (sorted[item.name]) return;

    if (direction !== item.destination) {
      setMatchFeedback(
        `Not quite! Think about where ${item.name} originally came from. Try again!`,
      );
      return;
    }

    setMatchFeedback("");
    setSorted((previous) => ({
      ...previous,
      [item.name]: direction,
    }));
  };
  const correctSorts = exchangeItems.filter(
    (item) => sorted[item.name] === item.destination,
  ).length;

  const allSorted = exchangeItems.every((item) => sorted[item.name]);

  const formatTime = (seconds) => `00:${String(seconds).padStart(2, "0")}`;

  const renderQuiz = () => (
    <div className="igw-quiz">
      <div className="igw-quiz-heading">
        <span className="igw-eyebrow">FINAL KNOWLEDGE CHECK</span>
        <h3>Are you a World Explorer?</h3>
        <p>Answer these questions to collect your explorer stars!</p>
      </div>

      {quizQuestions.map((question, index) => (
        <div className="igw-question" key={index}>
          <div className="igw-question-number">
            QUESTION {index + 1} OF {quizQuestions.length}
          </div>

          <h4>{question.question}</h4>

          <div className="igw-options">
            {question.options.map((option, optionIndex) => {
              const selected = answers[index] === optionIndex;
              const answered = answers[index] !== undefined;
              const correct = question.answer === optionIndex;

              return (
                <button
                  key={option}
                  type="button"
                  disabled={answered}
                  className={[
                    "igw-option",
                    selected && correct ? "correct" : "",
                    selected && !correct ? "incorrect" : "",
                    answered && correct ? "reveal-correct" : "",
                  ].join(" ")}
                  onClick={() => answerQuiz(index, optionIndex)}
                >
                  <span>{String.fromCharCode(65 + optionIndex)}</span>
                  {option}
                  {answered && correct && <b>✓</b>}
                  {selected && !correct && <b>✕</b>}
                </button>
              );
            })}
          </div>

          {answers[index] !== undefined && (
            <div className="igw-explanation">
              {answers[index] === question.answer ? "⭐ Correct!" : "💡 Learn:"}{" "}
              {question.explanation}
            </div>
          )}
        </div>
      ))}

      {Object.keys(answers).length === quizQuestions.length && (
        <div className="igw-quiz-result">
          <div className="igw-result-star">🏆</div>
          <h3>
            You scored {quizScore} / {quizQuestions.length}!
          </h3>
          <p>
            {quizScore === 6
              ? "Amazing! You are an India-to-the-world explorer!"
              : quizScore >= 4
                ? "Wonderful work! You have learned so much."
                : "Good effort! Explore the lesson again to discover more."}
          </p>
          <button type="button" onClick={() => setQuizFinished(true)}>
            Complete My Adventure →
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="igw">
      {/* TOP PROGRESS AND TIMER */}
      <div className="igw-control-bar">
        <div className="igw-progress-info">
          <div>
            <span>YOUR LEARNING JOURNEY</span>
            <strong>
              STAGE {stage + 1} / {TOTAL_STAGES}
            </strong>
          </div>

          <div className="igw-progress-track">
            <div
              style={{
                width: `${
                  completed ? 100 : ((stage + 1) / TOTAL_STAGES) * 100
                }%`,
              }}
            />
          </div>
        </div>

        <div className="igw-timer">
          <span>⏱</span>
          <strong>{formatTime(remaining)}</strong>
          <button
            type="button"
            onClick={() => setPaused((previous) => !previous)}
            aria-label={paused ? "Resume lesson" : "Pause lesson"}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
        </div>
      </div>

      {/* STAGE NAVIGATION */}
      <div className="igw-stage-nav">
        {stages.map((name, index) => (
          <button
            type="button"
            key={name}
            onClick={() => goToStage(index)}
            className={
              stage === index ? "active" : index < stage ? "visited" : ""
            }
          >
            <span>{index < stage ? "✓" : index + 1}</span>
            <small>{name}</small>
          </button>
        ))}
      </div>

      {paused && !completed && (
        <div className="igw-paused">
          <span>⏸️</span>
          <strong>Adventure paused!</strong>
          <p>Take your time. Press play when you are ready to continue.</p>
          <button type="button" onClick={() => setPaused(false)}>
            Resume Learning ▶
          </button>
        </div>
      )}

      {!paused && !completed && (
        <>
          {/* STAGE 1: YOGA */}
          {stage === 0 && (
            <section className="igw-stage igw-yoga">
              <div className="igw-stage-heading">
                <span className="igw-eyebrow">
                  STORY 1 · INDIA TO THE WORLD
                </span>
                <h2>Yoga – A Gift of Peace 🧘</h2>
                <p>
                  Imagine a practice that started thousands of years ago and is
                  now loved by people across the world!
                </p>
              </div>

              <div className="igw-yoga-scene">
                <div className="igw-sun" />
                <div className="igw-yoga-person">
                  <span>🧘</span>
                  <div className="igw-yoga-glow" />
                </div>
                <div className="igw-lotus">🌸</div>
                <div className="igw-cloud">☁️</div>
                <div className="igw-scene-caption">
                  A peaceful morning in ancient India
                </div>
              </div>

              <div className="igw-story-card">
                <span className="igw-story-icon">📖</span>
                <div>
                  <h3>Where did yoga begin?</h3>
                  <p>
                    Since ancient times, people in India have practised yoga to
                    keep their bodies healthy and their minds peaceful. Yoga
                    helps us live in harmony with ourselves and nature.
                  </p>
                  <strong>
                    Yoga has been practised in India for more than 3,000 years!
                  </strong>
                </div>
              </div>

              <div className="igw-journey">
                <div className="igw-journey-point">
                  <span>🇮🇳</span>
                  <strong>India</strong>
                  <small>Yoga begins</small>
                </div>
                <div className="igw-journey-line">
                  <span>✈️</span>
                </div>
                <div className="igw-journey-point">
                  <span>🌍</span>
                  <strong>The World</strong>
                  <small>People practise yoga</small>
                </div>
              </div>

              <div className="igw-fact-card">
                <span>🌟 DID YOU KNOW?</span>
                <p>
                  In 2014, the United Nations declared 21 June as
                  <strong> International Day of Yoga.</strong> Millions of
                  people around the world celebrate it together!
                </p>
              </div>

              <div className="igw-interaction">
                <h3>Try a yoga pose!</h3>
                <p>Choose a pose to discover a simple benefit.</p>
                <div className="igw-pose-options">
                  {[
                    {
                      name: "Tree Pose",
                      emoji: "🌳",
                      benefit: "Practises balance and concentration.",
                    },
                    {
                      name: "Mountain Pose",
                      emoji: "⛰️",
                      benefit: "Helps us stand tall and practise posture.",
                    },
                    {
                      name: "Lotus Pose",
                      emoji: "🪷",
                      benefit:
                        "Encourages calm breathing and peaceful sitting.",
                    },
                  ].map((item) => (
                    <button
                      type="button"
                      key={item.name}
                      className={pose === item.name ? "selected" : ""}
                      onClick={() => setPose(item.name)}
                    >
                      <span>{item.emoji}</span>
                      <strong>{item.name}</strong>
                    </button>
                  ))}
                </div>
                {pose && (
                  <div className="igw-feedback">
                    🌼 {pose}:{" "}
                    {
                      [
                        "Practises balance and concentration.",
                        "Helps us stand tall and practise posture.",
                        "Encourages calm breathing and peaceful sitting.",
                      ][
                        ["Tree Pose", "Mountain Pose", "Lotus Pose"].indexOf(
                          pose,
                        )
                      ]
                    }
                  </div>
                )}
              </div>
            </section>
          )}

          {/* STAGE 2: SPICES AND INDIGO */}
          {stage === 1 && (
            <section className="igw-stage">
              <div className="igw-stage-heading">
                <span className="igw-eyebrow">
                  DISCOVERY 2 · TRADE AND TRADITIONS
                </span>
                <h2>Spices, Indigo & Indian Traditions 🌶️</h2>
                <p>
                  Long ago, traders travelled far to discover India's wonderful
                  products.
                </p>
              </div>

              <div className="igw-discovery-grid">
                {[
                  {
                    title: "Pepper & Cardamom",
                    icon: "🌶️",
                    description:
                      "Indian spices travelled to many countries. Traders called them 'black gold' and travelled far to get them.",
                    extra:
                      "Spices added flavour to food and became valuable trade goods.",
                  },
                  {
                    title: "Indigo",
                    icon: "💙",
                    description:
                      "Indian indigo produced a deep blue dye used to colour clothes in Africa and Europe.",
                    extra:
                      "The deep blue colour was once so special that it was used only by royals.",
                  },
                  {
                    title: "Indian Ideas",
                    icon: "💡",
                    description:
                      "Ideas, practices and knowledge also travel. People in different countries learn from one another.",
                    extra: "Sharing knowledge connects people beyond borders.",
                  },
                ].map((item, index) => (
                  <button
                    type="button"
                    key={item.title}
                    className={`igw-discovery ${
                      selectedDiscovery === index ? "expanded" : ""
                    }`}
                    onClick={() =>
                      setSelectedDiscovery(
                        selectedDiscovery === index ? null : index,
                      )
                    }
                  >
                    <span className="igw-discovery-icon">{item.icon}</span>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                    <small>
                      {selectedDiscovery === index
                        ? "Hide details ↑"
                        : "Discover more ↓"}
                    </small>
                    {selectedDiscovery === index && (
                      <div className="igw-discovery-extra">{item.extra}</div>
                    )}
                  </button>
                ))}
              </div>

              <div className="igw-trade-scene">
                <div className="igw-trade-ship">⛵</div>
                <div className="igw-trade-waves">〰️ 〰️ 〰️ 〰️</div>
                <div className="igw-trade-label">
                  🚢 Traders carried Indian spices and indigo across seas.
                </div>
              </div>

              <div className="igw-learning-note">
                <strong>Remember this!</strong>
                <p>
                  Trade is the exchange of goods between people and places. When
                  traders travel, products and ideas travel too.
                </p>
              </div>
            </section>
          )}

          {/* STAGE 3: SUGAR AND FOOD */}
          {stage === 2 && (
            <section className="igw-stage">
              <div className="igw-stage-heading">
                <span className="igw-eyebrow">STORY 4 · A SWEET DISCOVERY</span>
                <h2>The Sweet Story of Sugar 🍬</h2>
                <p>
                  Did you know that an important way of making sugar developed
                  in India?
                </p>
              </div>

              <div className="igw-sugar-scene">
                <div className="igw-sugar-sun">☀️</div>
                <div className="igw-cane">🌾 🌾 🌾</div>
                <div className="igw-sugar-arrow">↓</div>
                <div className="igw-sugar-process">
                  <div>
                    🧃<span>Sugarcane juice</span>
                  </div>
                  <b>→</b>
                  <div>
                    🟤<span>Jaggery</span>
                  </div>
                  <b>→</b>
                  <div>
                    🍬<span>Sugar</span>
                  </div>
                </div>
              </div>

              <div className="igw-story-card">
                <span className="igw-story-icon">🍯</span>
                <div>
                  <h3>How did the sweet journey begin?</h3>
                  <p>
                    Long ago, people across the world used honey and other
                    naturally sweet things to sweeten their food. In India,
                    people discovered how to make jaggery from sugarcane juice.
                    Over time, they found a way to turn jaggery into sugar.
                  </p>
                  <strong>
                    This knowledge spread to other parts of the world through
                    trade and travel.
                  </strong>
                </div>
              </div>

              <h3 className="igw-subheading">
                Other gifts that travelled from India
              </h3>

              <div className="igw-food-grid">
                {[
                  ["🍚", "Rice"],
                  ["🥭", "Mangoes"],
                  ["🍌", "Bananas"],
                ].map(([emoji, name]) => (
                  <div className="igw-food-card" key={name}>
                    <span>{emoji}</span>
                    <strong>{name}</strong>
                    <small>From India to other lands</small>
                  </div>
                ))}
              </div>

              <div className="igw-interaction">
                <h3>Build the sweet journey!</h3>
                <p>Tap each step in the correct order.</p>

                <div className="igw-sugar-steps">
                  {[
                    ["Sugarcane juice", "🧃"],
                    ["Jaggery", "🟤"],
                    ["Sugar", "🍬"],
                  ].map(([name, icon], index) => (
                    <button
                      type="button"
                      key={name}
                      className={showFacts ? "completed" : ""}
                      onClick={() => {
                        if (index === 0) setShowFacts(true);
                        else if (showFacts) setShowFacts(true);
                      }}
                    >
                      {icon} {name}
                    </button>
                  ))}
                </div>
                {showFacts && (
                  <div className="igw-feedback">
                    🎉 Great! Sugarcane juice can be made into jaggery, and
                    jaggery can be processed into sugar.
                  </div>
                )}
              </div>
            </section>
          )}

          {/* STAGE 4: GAMES AND KNOWLEDGE */}
          {stage === 3 && (
            <section className="igw-stage">
              <div className="igw-stage-heading">
                <span className="igw-eyebrow">
                  DISCOVERY 4 · IDEAS THAT TRAVEL
                </span>
                <h2>Games & Knowledge ♟️</h2>
                <p>
                  Some of India's gifts are not things we can hold. They are
                  ideas, inventions and games!
                </p>
              </div>

              <div className="igw-game-cards">
                <div className="igw-game-card">
                  <div className="igw-chess-art">♟️ ♜ ♞ ♛</div>
                  <span>ANCIENT GAME</span>
                  <h3>Chess</h3>
                  <p>
                    The game of chess originated in India. It travelled beyond
                    India and became popular in many countries.
                  </p>
                </div>

                <div className="igw-game-card">
                  <div className="igw-snakes-art">🐍 🎲 🪜</div>
                  <span>TRADITIONAL GAME</span>
                  <h3>Snakes and Ladders</h3>
                  <p>
                    Snakes and Ladders also originated in India. It is an
                    example of a game that travelled across the world.
                  </p>
                </div>
              </div>

              <div className="igw-story-card">
                <span className="igw-story-icon">🌏</span>
                <div>
                  <h3>Ideas can travel too!</h3>
                  <p>
                    When travellers, teachers and people share their knowledge,
                    other communities learn new things. Games, stories, music
                    and inventions help cultures connect.
                  </p>
                </div>
              </div>

              <div className="igw-interaction">
                <h3>Guess the gift!</h3>
                <p>Which of these originated in India?</p>
                <div className="igw-guess-options">
                  {[
                    { name: "Chess", icon: "♟️", correct: true },
                    { name: "Basketball", icon: "🏀", correct: false },
                    { name: "Snakes and Ladders", icon: "🎲", correct: true },
                    { name: "Ice Hockey", icon: "🏒", correct: false },
                  ].map((item) => (
                    <button
                      type="button"
                      key={item.name}
                      onClick={() =>
                        setMatchFeedback(
                          item.correct
                            ? `⭐ Correct! ${item.name} originated in India.`
                            : `💡 Not quite! Explore the Indian games again.`,
                        )
                      }
                    >
                      {item.icon} {item.name}
                    </button>
                  ))}
                </div>
                {matchFeedback && (
                  <div className="igw-feedback">{matchFeedback}</div>
                )}
              </div>
            </section>
          )}

          {/* STAGE 5: COWS IN BRAZIL */}
          {stage === 4 && (
            <section className="igw-stage">
              <div className="igw-stage-heading">
                <span className="igw-eyebrow">
                  STORY 6 · ANIMALS THAT TRAVEL
                </span>
                <h2>The Cows That Went to Brazil! 🐄</h2>
                <p>
                  An amazing journey shows us how animals can become important
                  in a completely different country.
                </p>
              </div>

              <div className="igw-cow-scene">
                <div className="igw-country">
                  <span>🇮🇳</span>
                  <strong>India</strong>
                  <small>Home of the cow breeds</small>
                </div>
                <div className="igw-cow-flight">
                  <span>🐄</span>
                  <div>✈️ ━━━━━━━━━→</div>
                  <small>Across the oceans</small>
                </div>
                <div className="igw-country">
                  <span>🇧🇷</span>
                  <strong>Brazil</strong>
                  <small>A new home</small>
                </div>
              </div>

              <div className="igw-story-card">
                <span className="igw-story-icon">📖</span>
                <div>
                  <h3>What happened?</h3>
                  <p>
                    Long ago, Portuguese traders took some Indian cows to
                    Brazil. These cows were strong, gave good milk and could
                    adapt to Brazil's weather.
                  </p>
                  <p>
                    Over time, they increased in number and became very
                    important to Brazil's dairy farming.
                  </p>
                  <strong>
                    More than three-fourths of Brazil's milk comes from three
                    Indian cow breeds, according to the textbook.
                  </strong>
                </div>
              </div>

              <h3 className="igw-subheading">Meet the three Indian breeds</h3>

              <div className="igw-breed-grid">
                {[
                  ["🐄", "Gir"],
                  ["🐂", "Kankrej"],
                  ["🐃", "Ongole"],
                ].map(([icon, name]) => (
                  <div className="igw-breed" key={name}>
                    <span>{icon}</span>
                    <strong>{name}</strong>
                    <small>Indian cattle breed</small>
                  </div>
                ))}
              </div>

              <div className="igw-fact-card">
                <span>🌟 AMAZING FACT</span>
                <p>
                  These Indian cow breeds became so important in Brazil that
                  their pictures can even be found on stamps and coins!
                </p>
              </div>

              <div className="igw-interaction">
                <h3>Where did the cows travel?</h3>
                <div className="igw-guess-options">
                  {["India → Brazil", "Brazil → India", "India → Mexico"].map(
                    (option) => (
                      <button
                        type="button"
                        key={option}
                        onClick={() =>
                          setMatchFeedback(
                            option === "India → Brazil"
                              ? "🐄 Correct! Indian cow breeds travelled to Brazil."
                              : "Try again! Remember the story of the Indian cows.",
                          )
                        }
                      >
                        {option}
                      </button>
                    ),
                  )}
                </div>
                {matchFeedback && (
                  <div className="igw-feedback">{matchFeedback}</div>
                )}
              </div>
            </section>
          )}

          {/* STAGE 6: EXPLORER CHALLENGE */}
          {stage === 5 && (
            <section className="igw-stage">
              <div className="igw-stage-heading">
                <span className="igw-eyebrow">
                  FINAL ADVENTURE · BE A WORLD EXPLORER
                </span>
                <h2>Every Journey Connects Us! 🌍</h2>
                <p>
                  Not everything travelled from India. Countries have shared
                  plants, products and knowledge with one another.
                </p>
              </div>

              <div className="igw-exchange-intro">
                <span>🚢</span>
                <div>
                  <h3>Journeys go both ways!</h3>
                  <p>
                    Some gifts travelled from India to other lands. Others came
                    to India from different countries. Let's sort them!
                  </p>
                </div>
              </div>

              <div className="igw-sort-game">
                <h3>Where did each journey begin?</h3>
                <p>Choose the correct destination for each travelling item.</p>

                {exchangeItems.map((item) => (
                  <div className="igw-sort-item" key={item.name}>
                    <div className="igw-sort-name">
                      <span>{item.icon}</span>
                      <strong>{item.name}</strong>
                    </div>
                    <div className="igw-sort-buttons">
                      <button
                        type="button"
                        disabled={!!sorted[item.name]}
                        className={
                          sorted[item.name] === "World" ||
                          sorted[item.name] === "Africa & Europe"
                            ? "chosen"
                            : ""
                        }
                        onClick={() =>
                          handleSort(
                            item,
                            item.destination === "Africa & Europe"
                              ? "Africa & Europe"
                              : "World",
                          )
                        }
                      >
                        From India
                      </button>
                      <button
                        type="button"
                        disabled={!!sorted[item.name]}
                        className={
                          sorted[item.name] === "India" ? "chosen" : ""
                        }
                        onClick={() => handleSort(item, "India")}
                      >
                        To India
                      </button>
                    </div>
                    {sorted[item.name] && (
                      <span
                        className={
                          sorted[item.name] === item.destination
                            ? "igw-sort-result right"
                            : "igw-sort-result wrong"
                        }
                      >
                        {sorted[item.name] === item.destination
                          ? "✓ Correct"
                          : "✕ Try again"}
                      </span>
                    )}
                  </div>
                ))}

                {allSorted && (
                  <div className="igw-feedback">
                    🎉 You sorted {correctSorts} out of 6 journeys correctly!
                  </div>
                )}
              </div>

              <div className="igw-web-message">
                <span>🕸️</span>
                <div>
                  <h3>A Web of Connections</h3>
                  <p>
                    Birds, plants, food, animals, games and ideas travel across
                    the world. People learn from one another and cultures grow
                    together. We are all connected!
                  </p>
                </div>
              </div>

              {renderQuiz()}
            </section>
          )}
        </>
      )}

      {/* COMPLETION SCREEN */}
      {completed && (
        <div className="igw-completion">
          <div className="igw-confetti">🎉 ✨ 🌟 🎊 ✨</div>
          <div className="igw-completion-earth">🌍</div>
          <span className="igw-eyebrow">ADVENTURE COMPLETED</span>
          <h2>Wonderful, World Explorer!</h2>
          <p>
            You discovered how India's gifts, ideas, games and traditions have
            travelled around the world.
          </p>
          <div className="igw-completion-score">
            <strong>
              {quizScore}/{quizQuestions.length}
            </strong>
            <span>Quiz Stars</span>
          </div>
          <button type="button" onClick={restartLesson}>
            ↻ Explore Again
          </button>
        </div>
      )}

      {/* FOOTER NAVIGATION */}
      {!completed && (
        <div className="igw-footer-nav">
          <button
            type="button"
            disabled={stage === 0}
            onClick={() => goToStage(stage - 1)}
          >
            ← Previous
          </button>

          <span>
            {stage + 1} of {TOTAL_STAGES}
          </span>

          {stage < TOTAL_STAGES - 1 ? (
            <button type="button" onClick={() => goToStage(stage + 1)}>
              Next Adventure →
            </button>
          ) : (
            <button
              type="button"
              disabled={!quizFinished}
              onClick={() => setCompleted(true)}
            >
              Finish Lesson 🎉
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default IndiasGiftsToWorld;
