import React, { useMemo, useState } from "react";
import "./FoodInOurBody.css";

const missions = [
  { id: "microbes", number: "01", title: "The Microbe Mystery", icon: "🔬" },
  { id: "food", number: "02", title: "Food & Body Detective", icon: "🍽️" },
  { id: "trip", number: "03", title: "The Two-Day Field Trip", icon: "🎒" },
  {
    id: "world",
    number: "04",
    title: "A World Without Preservation",
    icon: "🌍",
  },
];

const microbeCards = [
  {
    id: "curd",
    name: "Curd",
    emoji: "🥣",
    answer: "helpful",
    explanation:
      "Some helpful microbes are used to make curd. The textbook also explains that microbes in curd can support the helpful microbes in our stomach.",
  },
  {
    id: "mould",
    name: "Mouldy uttapam",
    emoji: "🫓",
    answer: "spoil",
    explanation:
      "Mould is made up of tiny microbes. It can grow on food and change its smell and appearance. Never taste food that looks or smells spoiled.",
  },
  {
    id: "idli",
    name: "Idli batter",
    emoji: "🍚",
    answer: "helpful",
    explanation:
      "Microbes in the air help idli batter rise. Some microbes are useful in making food.",
  },
  {
    id: "pickle",
    name: "Food with visible mould",
    emoji: "🫙",
    answer: "spoil",
    explanation:
      "Visible mould can be a sign that food has spoiled. Do not eat it.",
  },
];

const foodChoices = [
  { id: "fruit", name: "Fresh fruit", emoji: "🍎" },
  { id: "nuts", name: "Nuts", emoji: "🥜" },
  { id: "sandwich", name: "Sandwich", emoji: "🥪" },
  { id: "curd", name: "Curd", emoji: "🥣" },
  { id: "water", name: "Drinking water", emoji: "💧" },
  { id: "pickle", name: "Pickle", emoji: "🫙" },
  { id: "chips", name: "Chips", emoji: "🥔" },
  { id: "banana", name: "Banana", emoji: "🍌" },
];

const quizQuestions = [
  {
    question: "What happens when we chew food properly?",
    options: [
      "It breaks into smaller pieces",
      "It becomes colder",
      "It disappears immediately",
    ],
    answer: 0,
    explanation:
      "Chewing breaks food into smaller pieces and releases saliva, which helps in digestion.",
  },
  {
    question: "Which microbes help idli batter rise?",
    options: ["Only harmful microbes", "Microbes in the air", "No microbes"],
    answer: 1,
    explanation:
      "The textbook explains that microbes in the air help idli batter rise.",
  },
  {
    question: "What should you do to avoid choking?",
    options: [
      "Eat very quickly",
      "Talk while chewing",
      "Take small mouthfuls and chew properly",
    ],
    answer: 2,
    explanation:
      "Eat slowly, take smaller mouthfuls and chew properly before swallowing.",
  },
  {
    question: "What should you do if a food item has visible mould?",
    options: ["Taste a little", "Do not eat it", "Mix it with fresh food"],
    answer: 1,
    explanation:
      "Visible mould can indicate spoilage. Do not taste or eat spoiled food.",
  },
  {
    question: "Which is an example of a traditional fermented rice food?",
    options: ["Pakhala or kanji", "Fresh apple", "Plain sugar"],
    answer: 0,
    explanation:
      "The textbook mentions fermented rice, such as pakhala and kanji, eaten in many parts of India.",
  },
];

function FoodInOurBody() {
  const [activeMission, setActiveMission] = useState("microbes");
  const [classified, setClassified] = useState({});
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [tripNote, setTripNote] = useState("");
  const [worldThought, setWorldThought] = useState("");
  const [reflection, setReflection] = useState(["", "", ""]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  const completedMicrobes = microbeCards.filter(
    (card) => classified[card.id] === card.answer,
  ).length;
  const tripComplete = selectedFoods.length === 5 && tripNote.trim().length > 5;
  const worldComplete = worldThought.trim().length > 8;
  const reflectionComplete = reflection.every((item) => item.trim().length > 5);

  const progress = useMemo(() => {
    const tasks = [
      completedMicrobes === microbeCards.length,
      tripComplete,
      worldComplete,
      reflectionComplete,
      quizSubmitted,
    ];
    return Math.round((tasks.filter(Boolean).length / tasks.length) * 100);
  }, [
    completedMicrobes,
    tripComplete,
    worldComplete,
    reflectionComplete,
    quizSubmitted,
  ]);

  const currentMission =
    missions.find((mission) => mission.id === activeMission) || missions[0];

  const toggleFood = (id) => {
    setSelectedFoods((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 5) return current;
      return [...current, id];
    });
  };

  const setReflectionAnswer = (index, value) => {
    setReflection((current) =>
      current.map((item, i) => (i === index ? value : item)),
    );
  };

  const score = quizQuestions.reduce(
    (total, question, index) =>
      total + (quizAnswers[index] === question.answer ? 1 : 0),
    0,
  );

  const goToNextMission = () => {
    const index = missions.findIndex((mission) => mission.id === activeMission);
    setActiveMission(missions[(index + 1) % missions.length].id);
  };

  return (
    <main className="fib">
      <div className="fib-shell">
        {/* HERO */}
        <section className="fib-hero">
          <div className="fib-hero-glow fib-glow-one" />
          <div className="fib-hero-glow fib-glow-two" />

          <div className="fib-hero-copy">
            <span className="fib-kicker">
              <span className="fib-kicker-dot" />
              CHAPTER 03 · FINAL DISCOVERY
            </span>

            <h1>
              Food in
              <br />
              <span>Our Body!</span>
            </h1>

            <p>
              Detective, the food mystery is almost solved! Explore the clues,
              discover helpful microbes and complete your final missions.
            </p>

            <div className="fib-hero-tags">
              <span>🧠 Think</span>
              <span>🔍 Explore</span>
              <span>🎮 Play</span>
            </div>
          </div>

          <div
            className="fib-hero-art"
            aria-label="Food detective illustration"
          >
            <div className="fib-orbit fib-orbit-one" />
            <div className="fib-orbit fib-orbit-two" />
            <span className="fib-float fib-float-apple">🍎</span>
            <span className="fib-float fib-float-bowl">🥣</span>
            <span className="fib-float fib-float-microbe">🦠</span>
            <div className="fib-detective">
              <span className="fib-detective-face">🕵️‍♀️</span>
              <span className="fib-detective-label">Disha's Lab</span>
            </div>
            <span className="fib-spark fib-spark-one">✦</span>
            <span className="fib-spark fib-spark-two">✧</span>
          </div>

          <div className="fib-hero-bottom">
            <div>
              <span className="fib-small-label">YOUR INVESTIGATION</span>
              <strong>{progress}% completed</strong>
            </div>
            <div className="fib-progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        </section>

        {/* MISSION NAVIGATION */}
        <section className="fib-mission-section">
          <div className="fib-section-heading">
            <div>
              <span className="fib-eyebrow">YOUR CASE FILE</span>
              <h2>Choose your mission</h2>
              <p>Complete each mission to solve the food mystery.</p>
            </div>
            <span className="fib-case-stamp">CASE #03</span>
          </div>

          <div className="fib-mission-grid">
            {missions.map((mission) => (
              <button
                type="button"
                key={mission.id}
                className={`fib-mission-card ${
                  activeMission === mission.id ? "is-active" : ""
                }`}
                onClick={() => setActiveMission(mission.id)}
              >
                <span className="fib-mission-number">{mission.number}</span>
                <span className="fib-mission-icon">{mission.icon}</span>
                <strong>{mission.title}</strong>
                <span className="fib-mission-open">
                  {activeMission === mission.id
                    ? "YOU ARE HERE"
                    : "OPEN MISSION"}
                  <span>↗</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* ACTIVE MISSION */}
        <section className="fib-lab">
          <div className="fib-lab-top">
            <div>
              <span className="fib-eyebrow">
                MISSION {currentMission.number}
              </span>
              <h2>{currentMission.title}</h2>
            </div>
            <span className="fib-lab-icon">{currentMission.icon}</span>
          </div>

          {activeMission === "microbes" && (
            <div className="fib-mission-content">
              <div className="fib-story-panel fib-story-orange">
                <span className="fib-story-icon">🕵️‍♀️</span>
                <div>
                  <strong>Disha found some mysterious food samples!</strong>
                  <p>
                    Some microbes help us make food, while some spoil it. Can
                    you identify which samples show helpful microbes and which
                    show food spoilage?
                  </p>
                </div>
              </div>

              <div className="fib-instruction">
                <span>🔎</span>
                Examine each sample and classify it.
              </div>

              <div className="fib-microbe-grid">
                {microbeCards.map((card) => {
                  const answer = classified[card.id];
                  const correct = answer === card.answer;

                  return (
                    <article
                      key={card.id}
                      className={`fib-sample-card ${
                        answer ? (correct ? "is-correct" : "is-wrong") : ""
                      }`}
                    >
                      <div className="fib-sample-art">
                        <span>{card.emoji}</span>
                        <span className="fib-sample-magnify">⌕</span>
                      </div>
                      <h3>{card.name}</h3>

                      {!answer ? (
                        <div className="fib-choice-row">
                          <button
                            type="button"
                            onClick={() =>
                              setClassified((old) => ({
                                ...old,
                                [card.id]: "helpful",
                              }))
                            }
                          >
                            Helpful
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setClassified((old) => ({
                                ...old,
                                [card.id]: "spoil",
                              }))
                            }
                          >
                            Spoils food
                          </button>
                        </div>
                      ) : (
                        <div className="fib-feedback">
                          <strong>
                            {correct ? "✓ Correct discovery!" : "↻ Try again"}
                          </strong>
                          <p>{card.explanation}</p>
                          {!correct && (
                            <button
                              type="button"
                              onClick={() =>
                                setClassified((old) => {
                                  const next = { ...old };
                                  delete next[card.id];
                                  return next;
                                })
                              }
                            >
                              Re-examine sample
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              <div className="fib-discovery-note">
                <span>💡</span>
                <div>
                  <strong>Remember this!</strong>
                  <p>
                    Microbes are found all around us. Some spoil food, while
                    some help us make food and digest it.
                  </p>
                </div>
              </div>

              {completedMicrobes === microbeCards.length && (
                <div className="fib-success-banner">
                  <span>🏆</span>
                  <div>
                    <strong>Sample investigation completed!</strong>
                    <p>You examined all four food samples.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeMission === "food" && (
            <div className="fib-mission-content">
              <div className="fib-story-panel fib-story-green">
                <span className="fib-story-icon">🥗</span>
                <div>
                  <strong>What have we discovered about food?</strong>
                  <p>
                    Food is not just about eating! Our earlier investigations
                    taught us about chewing, saliva, teeth, oral hygiene and
                    helpful microbes.
                  </p>
                </div>
              </div>

              <div className="fib-body-journey">
                <div className="fib-journey-heading">
                  <span className="fib-eyebrow">REVISIT YOUR DISCOVERIES</span>
                  <h3>What happens when we eat?</h3>
                  <p>Explore each discovery to reveal the clue.</p>
                </div>

                <div className="fib-journey-list">
                  <details className="fib-journey-item" open>
                    <summary>
                      <span className="fib-journey-emoji">😁</span>
                      <span>
                        <strong>Teeth help us chew</strong>
                        <small>Different teeth have different uses.</small>
                      </span>
                      <span className="fib-plus">+</span>
                    </summary>
                    <div className="fib-journey-detail">
                      <div className="fib-teeth-grid">
                        <span>
                          <b>Incisors</b>Cut
                        </span>
                        <span>
                          <b>Canines</b>Tear
                        </span>
                        <span>
                          <b>Premolars</b>Crush
                        </span>
                        <span>
                          <b>Molars</b>Grind
                        </span>
                      </div>
                      <p>Chewing breaks food into smaller pieces.</p>
                    </div>
                  </details>

                  <details className="fib-journey-item">
                    <summary>
                      <span className="fib-journey-emoji">💧</span>
                      <span>
                        <strong>Saliva helps digestion</strong>
                        <small>Chewing releases saliva.</small>
                      </span>
                      <span className="fib-plus">+</span>
                    </summary>
                    <div className="fib-journey-detail">
                      <p>
                        When we chew properly, saliva is released. It helps in
                        digestion.
                      </p>
                      <div className="fib-saliva-animation">
                        <span>🍞</span>
                        <span>→</span>
                        <span>💧</span>
                        <span>→</span>
                        <span>🥣</span>
                      </div>
                    </div>
                  </details>

                  <details className="fib-journey-item">
                    <summary>
                      <span className="fib-journey-emoji">🪥</span>
                      <span>
                        <strong>Keep your mouth clean</strong>
                        <small>Small habits protect our teeth.</small>
                      </span>
                      <span className="fib-plus">+</span>
                    </summary>
                    <div className="fib-journey-detail">
                      <ul>
                        <li>Rinse your mouth after eating.</li>
                        <li>Brush your teeth regularly.</li>
                        <li>Eat fewer sweets.</li>
                        <li>Visit a dentist for a check-up or toothache.</li>
                      </ul>
                    </div>
                  </details>

                  <details className="fib-journey-item">
                    <summary>
                      <span className="fib-journey-emoji">🐢</span>
                      <span>
                        <strong>Eat slowly and safely</strong>
                        <small>Avoid gulping down food.</small>
                      </span>
                      <span className="fib-plus">+</span>
                    </summary>
                    <div className="fib-journey-detail">
                      <ul>
                        <li>Take smaller mouthfuls.</li>
                        <li>Chew properly before swallowing.</li>
                        <li>Do not talk or laugh with food in your mouth.</li>
                      </ul>
                    </div>
                  </details>

                  <details className="fib-journey-item">
                    <summary>
                      <span className="fib-journey-emoji">🦠</span>
                      <span>
                        <strong>Some microbes are helpful</strong>
                        <small>They help make certain foods.</small>
                      </span>
                      <span className="fib-plus">+</span>
                    </summary>
                    <div className="fib-journey-detail">
                      <p>
                        Helpful microbes are involved in making curd and
                        fermented foods. The textbook also mentions fermented
                        rice such as pakhala and kanji.
                      </p>
                      <div className="fib-fermented-foods">
                        <span>🥣 Curd</span>
                        <span>🍚 Pakhala</span>
                        <span>🥛 Buttermilk</span>
                      </div>
                    </div>
                  </details>
                </div>
              </div>

              <div className="fib-safety-card">
                <span>🚦</span>
                <div>
                  <strong>Detective's safety rule</strong>
                  <p>
                    Never taste food to check whether it has spoiled. If food
                    looks or smells unusual, tell an adult.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeMission === "trip" && (
            <div className="fib-mission-content">
              <div className="fib-story-panel fib-story-blue">
                <span className="fib-story-icon">🎒</span>
                <div>
                  <strong>Mission: Pack a two-day field trip tiffin!</strong>
                  <p>
                    Disha is going on a two-day field trip. Help her choose five
                    food items and explain how she can keep them from getting
                    spoiled.
                  </p>
                </div>
              </div>

              <div className="fib-trip-counter">
                <div>
                  <span className="fib-eyebrow">YOUR FOOD BAG</span>
                  <h3>Choose exactly five items</h3>
                </div>
                <strong>{selectedFoods.length}/5</strong>
              </div>

              <div className="fib-food-picker">
                {foodChoices.map((food) => {
                  const selected = selectedFoods.includes(food.id);
                  return (
                    <button
                      type="button"
                      key={food.id}
                      className={`fib-food-option ${selected ? "selected" : ""}`}
                      onClick={() => toggleFood(food.id)}
                      aria-pressed={selected}
                    >
                      <span>{food.emoji}</span>
                      <strong>{food.name}</strong>
                      <small>{selected ? "✓ Added" : "＋ Add to bag"}</small>
                    </button>
                  );
                })}
              </div>

              <div className="fib-trip-bag">
                <span className="fib-bag-emoji">🧺</span>
                <div className="fib-bag-items">
                  {selectedFoods.length === 0 ? (
                    <span className="fib-muted">
                      Your bag is empty. Choose five food items above.
                    </span>
                  ) : (
                    selectedFoods.map((id) => {
                      const food = foodChoices.find((item) => item.id === id);
                      return (
                        <span key={id}>
                          {food.emoji} {food.name}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              <label className="fib-field-label" htmlFor="fib-trip-note">
                📝 How will you keep your selected food items from getting
                spoiled?
              </label>
              <textarea
                id="fib-trip-note"
                className="fib-textarea"
                rows="4"
                value={tripNote}
                onChange={(event) => setTripNote(event.target.value)}
                placeholder="Write your plan. Think about storage, temperature and how long each food can be kept..."
              />

              <p className="fib-helper">
                Think about what you learned from the chapter and discuss your
                plan with an adult.
              </p>

              {tripComplete && (
                <div className="fib-success-banner">
                  <span>🎒</span>
                  <div>
                    <strong>Field trip bag is ready!</strong>
                    <p>You selected five items and wrote a storage plan.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeMission === "world" && (
            <div className="fib-mission-content">
              <div className="fib-story-panel fib-story-purple">
                <span className="fib-story-icon">🌍</span>
                <div>
                  <strong>Imagine a world without food preservation!</strong>
                  <p>
                    People use different methods to preserve food. But what if
                    nobody could preserve food anymore?
                  </p>
                </div>
              </div>

              <div className="fib-world-scene">
                <div className="fib-world-side">
                  <span className="fib-world-label">WITH PRESERVATION</span>
                  <div className="fib-world-foods">
                    <span>🫙</span>
                    <span>🍯</span>
                    <span>🥭</span>
                  </div>
                  <p>Food can be kept for longer using preservation methods.</p>
                </div>
                <div className="fib-world-divider">
                  <span>VS</span>
                </div>
                <div className="fib-world-side fib-world-side-muted">
                  <span className="fib-world-label">WITHOUT PRESERVATION</span>
                  <div className="fib-world-foods">
                    <span>🍞</span>
                    <span>🥛</span>
                    <span>🍓</span>
                  </div>
                  <p>More food could spoil, leading to greater food waste.</p>
                </div>
              </div>

              <div className="fib-think-box">
                <span className="fib-eyebrow">THINK & IMAGINE</span>
                <h3>What might happen?</h3>
                <p>
                  Imagine families, farmers, shops and people travelling without
                  ways to preserve food. What difficulties might they face?
                </p>
                <textarea
                  className="fib-textarea"
                  rows="4"
                  value={worldThought}
                  onChange={(event) => setWorldThought(event.target.value)}
                  placeholder="I think a world without food preservation would..."
                />
                {worldComplete && (
                  <div className="fib-inline-success">
                    ✓ Your imagination is part of the investigation!
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="fib-lab-footer">
            <span>
              {activeMission === "microbes"
                ? `${completedMicrobes} of 4 samples examined`
                : activeMission === "trip"
                  ? `${selectedFoods.length} of 5 food items selected`
                  : activeMission === "world"
                    ? worldComplete
                      ? "Reflection written"
                      : "Your thoughts matter"
                    : "Explore each discovery"}
            </span>
            <button type="button" onClick={goToNextMission}>
              Next mission <span>→</span>
            </button>
          </div>
        </section>

        {/* TEXTBOOK REFLECTION */}
        <section className="fib-reflection">
          <div className="fib-reflection-heading">
            <span className="fib-eyebrow">FROM YOUR TEXTBOOK</span>
            <h2>Let us reflect</h2>
            <p>
              Detective Disha has three final questions. Think carefully and
              write your own answers.
            </p>
          </div>

          <div className="fib-reflection-list">
            <label className="fib-reflection-question">
              <span className="fib-question-number">01</span>
              <span className="fib-question-content">
                <strong>
                  Why do some food items last for weeks and others spoil in just
                  a few days?
                </strong>
                <textarea
                  className="fib-textarea"
                  rows="3"
                  value={reflection[0]}
                  onChange={(event) =>
                    setReflectionAnswer(0, event.target.value)
                  }
                  placeholder="Write what you have learned about microbes and food preservation..."
                />
              </span>
            </label>

            <label className="fib-reflection-question">
              <span className="fib-question-number">02</span>
              <span className="fib-question-content">
                <strong>
                  You are going on a field trip for two days. List five food
                  items you will carry. How will you keep them from getting
                  spoiled?
                </strong>
                <textarea
                  className="fib-textarea"
                  rows="3"
                  value={reflection[1]}
                  onChange={(event) =>
                    setReflectionAnswer(1, event.target.value)
                  }
                  placeholder="List five food items and explain how you would store them..."
                />
              </span>
            </label>

            <label className="fib-reflection-question">
              <span className="fib-question-number">03</span>
              <span className="fib-question-content">
                <strong>
                  What if food cannot be preserved? Imagine a world without food
                  preservation and discuss the consequences.
                </strong>
                <textarea
                  className="fib-textarea"
                  rows="3"
                  value={reflection[2]}
                  onChange={(event) =>
                    setReflectionAnswer(2, event.target.value)
                  }
                  placeholder="Imagine what could happen to food, families and shops..."
                />
              </span>
            </label>
          </div>

          <div className="fib-reflection-progress">
            <span>
              {reflection.filter((item) => item.trim().length > 5).length}/3
              reflections completed
            </span>
            <div className="fib-mini-progress">
              <span
                style={{
                  width: `${
                    (reflection.filter((item) => item.trim().length > 5)
                      .length /
                      3) *
                    100
                  }%`,
                }}
              />
            </div>
          </div>
        </section>

        {/* FINAL QUIZ */}
        <section className="fib-quiz">
          <div className="fib-quiz-heading">
            <span className="fib-eyebrow">FINAL DETECTIVE TEST</span>
            <h2>Are you ready to solve the mystery?</h2>
            <p>Answer these five questions to test your discoveries.</p>
          </div>

          <div className="fib-quiz-questions">
            {quizQuestions.map((question, index) => (
              <article className="fib-quiz-card" key={question.question}>
                <span className="fib-quiz-number">QUESTION {index + 1}</span>
                <h3>{question.question}</h3>
                <div className="fib-quiz-options">
                  {question.options.map((option, optionIndex) => {
                    const selected = quizAnswers[index] === optionIndex;
                    const correct = question.answer === optionIndex;
                    const showResult = quizSubmitted;

                    return (
                      <button
                        type="button"
                        key={option}
                        disabled={quizSubmitted}
                        className={[
                          selected ? "selected" : "",
                          showResult && correct ? "correct" : "",
                          showResult && selected && !correct ? "incorrect" : "",
                        ].join(" ")}
                        onClick={() =>
                          setQuizAnswers((old) => ({
                            ...old,
                            [index]: optionIndex,
                          }))
                        }
                      >
                        <span className="fib-option-letter">
                          {String.fromCharCode(65 + optionIndex)}
                        </span>
                        {option}
                        {showResult && correct && <span>✓</span>}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="fib-quiz-explanation">{question.explanation}</p>
                )}
              </article>
            ))}
          </div>

          {!quizSubmitted ? (
            <button
              type="button"
              className="fib-primary-button"
              disabled={
                Object.keys(quizAnswers).length !== quizQuestions.length
              }
              onClick={() => setQuizSubmitted(true)}
            >
              Check my answers <span>→</span>
            </button>
          ) : (
            <div className="fib-quiz-result">
              <span className="fib-result-icon">
                {score >= 4 ? "🏆" : "🌱"}
              </span>
              <div>
                <strong>
                  You scored {score} out of {quizQuestions.length}!
                </strong>
                <p>
                  {score === 5
                    ? "Amazing! You solved every clue correctly."
                    : "Great effort! Read the explanations and learn from every clue."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
              >
                Try again
              </button>
            </div>
          )}
        </section>

        {/* FINAL DISCOVERY */}
        <section className="fib-finale">
          <div className="fib-finale-stars">✦　✧　✦</div>
          <span className="fib-eyebrow">THE FINAL DISCOVERY</span>
          <h2>
            Mystery
            <br />
            <span>Solved!</span>
          </h2>
          <p>
            Some microbes spoil our food while some help us make food items.
            They also help us digest food.
          </p>

          <div className="fib-final-rules">
            <span>🥗 Eat right</span>
            <span>🫙 Preserve and store right</span>
            <span>😁 Chew well</span>
            <span>🦠 Thank the good microbes</span>
          </div>

          <div className="fib-disha-signoff">
            <span>🕵️‍♀️</span>
            <div>
              <strong>Case closed by Detective Disha!</strong>
              <small>Curiosity makes every discovery possible.</small>
            </div>
          </div>

          <button
            type="button"
            className="fib-finish-button"
            onClick={() => setShowCertificate(true)}
          >
            Complete chapter mission <span>✦</span>
          </button>
        </section>

        {showCertificate && (
          <div
            className="fib-modal-backdrop"
            role="presentation"
            onClick={() => setShowCertificate(false)}
          >
            <div
              className="fib-certificate"
              role="dialog"
              aria-modal="true"
              aria-labelledby="fib-certificate-title"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="fib-modal-close"
                onClick={() => setShowCertificate(false)}
                aria-label="Close certificate"
              >
                ×
              </button>
              <div className="fib-certificate-star">🏅</div>
              <span className="fib-eyebrow">CERTIFICATE OF CURIOSITY</span>
              <h2 id="fib-certificate-title">Food Detective!</h2>
              <p>
                You explored the mysteries of food, discovered helpful microbes
                and completed the final learning experience.
              </p>
              <div className="fib-certificate-score">
                Quiz score: {quizSubmitted ? `${score}/5` : "Not attempted"}
              </div>
              <strong>Keep observing. Keep questioning. Keep learning!</strong>
              <button
                type="button"
                className="fib-primary-button"
                onClick={() => setShowCertificate(false)}
              >
                Wonderful! <span>✦</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default FoodInOurBody;
