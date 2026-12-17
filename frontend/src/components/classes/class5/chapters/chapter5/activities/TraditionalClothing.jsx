
import React, { useMemo, useState } from "react";
import "./TraditionalClothing.css";

const lessons = [
  { title: "Welcome", subtitle: "A colourful journey across India" },
  { title: "Explore", subtitle: "Discover clothing and headgear" },
  { title: "Detective", subtitle: "Can you identify the headgear?" },
  { title: "Purpose", subtitle: "Why do people wear headgear?" },
  { title: "Create", subtitle: "Design your own headgear" },
  { title: "Challenge", subtitle: "Show what you have learnt" },
];

const headgear = [
  {
    name: "Saafa / Pagri",
    place: "Rajasthan",
    description:
      "A colourful traditional headgear worn by men in Rajasthan.",
    className: "saafa",
    fact: "The textbook describes the saafa or pagri as colourful.",
  },
  {
    name: "Topi",
    place: "Himachal Pradesh",
    description: "A traditional topi worn by people in Himachal Pradesh.",
    className: "topi",
    fact: "The textbook highlights the topi worn in Himachal Pradesh.",
  },
];

const questions = [
  {
    question: "Which traditional headgear is associated with Rajasthan?",
    options: ["Topi", "Saafa / Pagri", "Safety helmet"],
    answer: "Saafa / Pagri",
    explanation:
      "The textbook mentions the colourful saafa or pagri worn by men in Rajasthan.",
  },
  {
    question: "Which headgear is mentioned for Himachal Pradesh?",
    options: ["Topi", "Saafa", "Construction helmet"],
    answer: "Topi",
    explanation: "People in Himachal Pradesh wear a topi.",
  },
  {
    question: "What can headgear tell us?",
    options: [
      "Only someone's favourite colour",
      "Where someone is from, what they believe in or their occupation",
      "Only someone's age",
    ],
    answer:
      "Where someone is from, what they believe in or their occupation",
    explanation:
      "Headgear can reflect a person's region, beliefs or occupation.",
  },
  {
    question: "When can headgear be a symbol of tradition and honour?",
    options: [
      "Only during sports",
      "At weddings and formal occasions",
      "Only while sleeping",
    ],
    answer: "At weddings and formal occasions",
    explanation:
      "The textbook describes headgear as a symbol of tradition, honour and cultural heritage, particularly at weddings and formal occasions.",
  },
  {
    question: "Why should people wear helmets on two-wheelers?",
    options: [
      "To prevent serious head injuries",
      "To look colourful",
      "To keep their hair tidy",
    ],
    answer: "To prevent serious head injuries",
    explanation:
      "Road safety helmets help prevent serious head injuries and must be worn on two-wheelers.",
  },
];

const purposes = [
  {
    id: "tradition",
    title: "Tradition and honour",
    description: "A symbol of cultural heritage at weddings and formal events.",
    icon: "✦",
    answer: "cultural",
  },
  {
    id: "work",
    title: "Protection at work",
    description: "Helmets protect workers from injuries while on duty.",
    icon: "⬡",
    answer: "safety",
  },
  {
    id: "road",
    title: "Road safety",
    description: "Helmets help protect cyclists and motorcyclists.",
    icon: "◈",
    answer: "safety",
  },
];

const craftPatterns = [
  { name: "Royal stripes", value: "stripes" },
  { name: "Colourful dots", value: "dots" },
  { name: "Golden waves", value: "waves" },
  { name: "Classic plain", value: "plain" },
];

function ProgressBar({ current, total }) {
  return (
    <div className="tc-progress">
      <div
        className="tc-progress-fill"
        style={{ width: `${((current + 1) / total) * 100}%` }}
      />
    </div>
  );
}

function Character({ variant = "traveller" }) {
  return (
    <div className={`tc-character ${variant}`} aria-hidden="true">
      <div className="tc-character-shadow" />
      <div className="tc-character-body">
        <div className="tc-character-neck" />
        <div className="tc-character-face">
          <span className="tc-eye left" />
          <span className="tc-eye right" />
          <span className="tc-smile" />
          <span className="tc-cheek left" />
          <span className="tc-cheek right" />
        </div>
        <div className="tc-character-hair" />
        <div className="tc-character-shirt" />
      </div>
      <span className="tc-character-spark spark-one">✦</span>
      <span className="tc-character-spark spark-two">✧</span>
    </div>
  );
}

function FabricPreview({ pattern, color }) {
  return (
    <div className={`tc-fabric-preview pattern-${pattern}`} style={{ "--fabric": color }}>
      <div className="tc-fabric-wrap">
        <div className="tc-fabric-knot" />
        <div className="tc-fabric-fold fold-one" />
        <div className="tc-fabric-fold fold-two" />
        <div className="tc-fabric-tail" />
      </div>
    </div>
  );
}

export default function TraditionalClothing() {
  const [stage, setStage] = useState(0);
  const [selectedGear, setSelectedGear] = useState(null);
  const [detectiveAnswer, setDetectiveAnswer] = useState({});
  const [purposeAnswer, setPurposeAnswer] = useState({});
  const [showPurposeResult, setShowPurposeResult] = useState(false);
  const [craftColor, setCraftColor] = useState("#d94b38");
  const [craftPattern, setCraftPattern] = useState("stripes");
  const [craftName, setCraftName] = useState("My Heritage Headgear");
  const [craftDone, setCraftDone] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showFact, setShowFact] = useState(false);

  const quizScore = useMemo(
    () =>
      questions.filter((q, i) => quizAnswers[i] === q.answer).length,
    [quizAnswers]
  );

  const goNext = () => setStage((s) => Math.min(s + 1, lessons.length - 1));
  const goBack = () => setStage((s) => Math.max(s - 1, 0));

  const allDetectiveCorrect = headgear.every(
    (item, i) => detectiveAnswer[i] === item.name
  );

  const allPurposeAnswered = purposes.every(
    (item) => purposeAnswer[item.id]
  );

  const resetLesson = () => {
    setStage(0);
    setSelectedGear(null);
    setDetectiveAnswer({});
    setPurposeAnswer({});
    setShowPurposeResult(false);
    setCraftDone(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  return (
    <main className="tc-lesson">
      <div className="tc-background-shape shape-a" />
      <div className="tc-background-shape shape-b" />

      <header className="tc-header">
        <div className="tc-header-brand">
          <div className="tc-brand-icon">✦</div>
          <div>
            <span className="tc-eyebrow">CLASS 5 • OUR VIBRANT COUNTRY</span>
            <h1>Traditional Clothing & Headgears</h1>
          </div>
        </div>
        <div className="tc-header-right">
          <span className="tc-stage-count">
            {stage + 1} / {lessons.length}
          </span>
          <span className="tc-header-star">✧</span>
        </div>
      </header>

      <ProgressBar current={stage} total={lessons.length} />

      <nav className="tc-stage-nav" aria-label="Lesson stages">
        {lessons.map((lesson, index) => (
          <button
            key={lesson.title}
            className={`tc-stage-dot ${stage === index ? "active" : ""} ${
              stage > index ? "completed" : ""
            }`}
            onClick={() => setStage(index)}
            title={lesson.title}
            type="button"
          >
            <span>{stage > index ? "✓" : index + 1}</span>
            <small>{lesson.title}</small>
          </button>
        ))}
      </nav>

      <section className="tc-content" key={stage}>
        {stage === 0 && (
          <div className="tc-welcome">
            <div className="tc-welcome-art">
              <div className="tc-sun" />
              <div className="tc-cloud cloud-one" />
              <div className="tc-cloud cloud-two" />
              <div className="tc-welcome-banner">
                <span>INDIA</span>
                <strong>A celebration of diversity!</strong>
              </div>
              <div className="tc-welcome-characters">
                <Character />
                <div className="tc-mini-flag">
                  <span />
                  <span />
                  <span />
                </div>
                <Character variant="traveller second" />
              </div>
              <div className="tc-floating-fabric fabric-one" />
              <div className="tc-floating-fabric fabric-two" />
            </div>

            <div className="tc-welcome-copy">
              <span className="tc-kicker">YOUR CULTURE QUEST BEGINS</span>
              <h2>
                One country,
                <br />
                <span>many beautiful traditions!</span>
              </h2>
              <p>
                Have you noticed the different clothes and headgears people
                wear across India? Every region has its own special traditions.
                Let's explore them together!
              </p>
              <div className="tc-welcome-points">
                <span>✦ Explore traditional styles</span>
                <span>✦ Play learning games</span>
                <span>✦ Create your own design</span>
              </div>
              <button className="tc-primary-btn" onClick={goNext}>
                Start exploring <span>→</span>
              </button>
            </div>
          </div>
        )}

        {stage === 1 && (
          <div className="tc-section">
            <div className="tc-section-heading">
              <span className="tc-kicker">DISCOVER INDIA</span>
              <h2>Every region has a story to wear!</h2>
              <p>
                People across India wear different kinds of clothing and
                headgear. These traditions are part of our country's diversity.
              </p>
            </div>

            <div className="tc-diversity-card">
              <div className="tc-diversity-illustration">
                <div className="tc-fabric-ribbon ribbon-orange" />
                <div className="tc-fabric-ribbon ribbon-pink" />
                <div className="tc-fabric-ribbon ribbon-green" />
                <div className="tc-diversity-person">
                  <Character />
                </div>
                <span className="tc-floating-word word-one">Tradition</span>
                <span className="tc-floating-word word-two">Culture</span>
                <span className="tc-floating-word word-three">Heritage</span>
              </div>
              <div className="tc-diversity-text">
                <h3>Diversity makes us stronger</h3>
                <p>
                  Our clothes and headgear can reflect the traditions and
                  identity of different regions. They help us appreciate the
                  many cultures that make India vibrant.
                </p>
                <div className="tc-note">
                  <span>✦</span>
                  <p>
                    Remember: Different traditions are special. We should
                    respect and celebrate them all.
                  </p>
                </div>
              </div>
            </div>

            <h3 className="tc-subheading">Meet two traditional headgears</h3>
            <div className="tc-gear-grid">
              {headgear.map((item, index) => (
                <button
                  type="button"
                  className={`tc-gear-card ${
                    selectedGear === index ? "selected" : ""
                  }`}
                  key={item.name}
                  onClick={() => setSelectedGear(index)}
                >
                  <div className={`tc-gear-art ${item.className}`}>
                    <div className="tc-gear-sunburst" />
                    <div className="tc-gear-cloth">
                      {item.className === "saafa" ? (
                        <>
                          <span className="saafa-layer layer-one" />
                          <span className="saafa-layer layer-two" />
                          <span className="saafa-layer layer-three" />
                          <span className="saafa-tail" />
                        </>
                      ) : (
                        <>
                          <span className="topi-crown" />
                          <span className="topi-band" />
                          <span className="topi-edge" />
                        </>
                      )}
                    </div>
                  </div>
                  <div className="tc-gear-card-copy">
                    <span className="tc-gear-place">{item.place}</span>
                    <h4>{item.name}</h4>
                    <p>{item.description}</p>
                    <span className="tc-learn-more">
                      {selectedGear === index ? "Selected ✓" : "Explore this →"}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {selectedGear !== null && (
              <div className="tc-fact-panel">
                <span className="tc-fact-icon">✦</span>
                <div>
                  <strong>{headgear[selectedGear].name}</strong>
                  <p>{headgear[selectedGear].fact}</p>
                </div>
              </div>
            )}

            <div className="tc-meaning-panel">
              <div className="tc-meaning-icon">✧</div>
              <div>
                <h3>What can headgear tell us?</h3>
                <p>
                  Headgear can tell us where someone is from, what they believe
                  in or what they do for a living. It can be a significant
                  symbol of tradition, honour and cultural heritage,
                  particularly at weddings and other formal occasions.
                </p>
              </div>
            </div>
          </div>
        )}

        {stage === 2 && (
          <div className="tc-section">
            <div className="tc-section-heading">
              <span className="tc-kicker">GAME 01 • HEADGEAR DETECTIVE</span>
              <h2>Match the headgear to its region!</h2>
              <p>
                Look carefully at the traditional headgear and choose the
                correct region. You can try again if you make a mistake.
              </p>
            </div>

            <div className="tc-detective-grid">
              {headgear.map((item, index) => {
                const correct = detectiveAnswer[index] === item.name;
                const answered = Boolean(detectiveAnswer[index]);
                return (
                  <div className="tc-detective-card" key={item.name}>
                    <div className={`tc-gear-art large ${item.className}`}>
                      <div className="tc-gear-sunburst" />
                      <div className="tc-gear-cloth">
                        {item.className === "saafa" ? (
                          <>
                            <span className="saafa-layer layer-one" />
                            <span className="saafa-layer layer-two" />
                            <span className="saafa-layer layer-three" />
                            <span className="saafa-tail" />
                          </>
                        ) : (
                          <>
                            <span className="topi-crown" />
                            <span className="topi-band" />
                            <span className="topi-edge" />
                          </>
                        )}
                      </div>
                    </div>
                    <h3>{item.name}</h3>
                    <p>Where is this headgear mentioned?</p>
                    <div className="tc-answer-options">
                      {["Rajasthan", "Himachal Pradesh"].map((place) => {
                        const right = place === item.place;
                        const chosen = detectiveAnswer[index] === item.name && right;
                        return (
                          <button
                            type="button"
                            key={place}
                            className={`tc-option ${
                              chosen ? "correct" : ""
                            } ${
                              answered && !correct && !right ? "muted" : ""
                            }`}
                            onClick={() =>
                              setDetectiveAnswer((prev) => ({
                                ...prev,
                                [index]: right ? item.name : `wrong-${index}`,
                              }))
                            }
                          >
                            {place}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div className={`tc-feedback ${correct ? "good" : "try"}`}>
                        {correct
                          ? "Brilliant! That's correct."
                          : "Not quite! Try the other region."}
                      </div>
                    )}
                    {answered && !correct && (
                      <button
                        className="tc-text-btn"
                        onClick={() =>
                          setDetectiveAnswer((prev) => ({
                            ...prev,
                            [index]: "",
                          }))
                        }
                      >
                        Try again
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {allDetectiveCorrect && (
              <div className="tc-success-banner">
                <span>✦</span>
                <div>
                  <strong>Excellent detective work!</strong>
                  <p>You matched both textbook examples correctly.</p>
                </div>
              </div>
            )}

            <div className="tc-do-you-know">
              <div className="tc-dyk-badge">DID YOU KNOW?</div>
              <h3>Headgear has many stories to tell!</h3>
              <p>
                It may represent a region, beliefs, occupation, tradition,
                honour or cultural heritage.
              </p>
            </div>
          </div>
        )}

        {stage === 3 && (
          <div className="tc-section">
            <div className="tc-section-heading">
              <span className="tc-kicker">GAME 02 • PURPOSE DETECTIVE</span>
              <h2>Not all headgear has the same purpose!</h2>
              <p>
                Some headgear represents culture and tradition. Other headgear
                protects people from injury. Match each situation to its
                purpose.
              </p>
            </div>

            <div className="tc-purpose-intro">
              <div className="tc-purpose-visual cultural">
                <div className="tc-purpose-crown">✦</div>
                <strong>Tradition</strong>
                <span>Culture • Honour • Heritage</span>
              </div>
              <div className="tc-purpose-visual safety">
                <div className="tc-helmet-illustration">
                  <span />
                </div>
                <strong>Protection</strong>
                <span>Safety • Injury prevention</span>
              </div>
            </div>

            <div className="tc-purpose-list">
              {purposes.map((item, index) => (
                <div className="tc-purpose-row" key={item.id}>
                  <div className="tc-purpose-number">0{index + 1}</div>
                  <div className="tc-purpose-description">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                  <div className="tc-purpose-options">
                    <button
                      type="button"
                      className={
                        purposeAnswer[item.id] === "cultural" ? "picked" : ""
                      }
                      onClick={() =>
                        setPurposeAnswer((prev) => ({
                          ...prev,
                          [item.id]: "cultural",
                        }))
                      }
                    >
                      Culture
                    </button>
                    <button
                      type="button"
                      className={
                        purposeAnswer[item.id] === "safety" ? "picked" : ""
                      }
                      onClick={() =>
                        setPurposeAnswer((prev) => ({
                          ...prev,
                          [item.id]: "safety",
                        }))
                      }
                    >
                      Protection
                    </button>
                  </div>
                  {showPurposeResult && (
                    <span
                      className={`tc-purpose-result ${
                        purposeAnswer[item.id] === item.answer ? "right" : "wrong"
                      }`}
                    >
                      {purposeAnswer[item.id] === item.answer
                        ? "✓ Correct"
                        : "Try again"}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <button
              className="tc-primary-btn"
              disabled={!allPurposeAnswered}
              onClick={() => setShowPurposeResult(true)}
            >
              Check my answers →
            </button>

            {showPurposeResult && (
              <div className="tc-success-banner">
                <span>✦</span>
                <div>
                  <strong>
                    {purposes.every((p) => purposeAnswer[p.id] === p.answer)
                      ? "Great matching!"
                      : "Check the answers and try again!"}
                  </strong>
                  <p>
                    Cultural headgear can represent tradition and honour.
                    Protective helmets help prevent injuries.
                  </p>
                </div>
              </div>
            )}

            <div className="tc-do-you-know">
              <div className="tc-dyk-badge">TEXTBOOK • DO YOU KNOW?</div>
              <h3>Protective headgear keeps people safe</h3>
              <p>
                Helmets are worn by soldiers, construction workers, and people
                working in mines and tunnels to protect them from injury while
                they are on duty. Road safety helmets are worn by motorcyclists
                and cyclists to help prevent serious head injuries.
              </p>
              <div className="tc-safety-reminder">
                <span className="tc-safety-symbol">!</span>
                <strong>
                  Helmets are compulsory and must be worn while travelling on
                  two-wheelers.
                </strong>
              </div>
            </div>
          </div>
        )}

        {stage === 4 && (
          <div className="tc-section">
            <div className="tc-section-heading">
              <span className="tc-kicker">CREATIVE STUDIO • ACTIVITY 6</span>
              <h2>Design your own traditional headgear!</h2>
              <p>
                The textbook suggests using a dupatta or scarf to make
                traditional headgear with friends, or creating a cap using
                waste materials. Let's plan your own design!
              </p>
            </div>

            <div className="tc-craft-layout">
              <div className="tc-craft-preview-card">
                <span className="tc-preview-label">YOUR DESIGN PREVIEW</span>
                <FabricPreview pattern={craftPattern} color={craftColor} />
                <h3>{craftName || "My Headgear"}</h3>
                <p>A one-of-a-kind creation!</p>
                <div className="tc-preview-stamp">MADE BY ME ✦</div>
              </div>

              <div className="tc-craft-controls">
                <div className="tc-control-group">
                  <label htmlFor="tc-craft-name">1. Give your design a name</label>
                  <input
                    id="tc-craft-name"
                    value={craftName}
                    onChange={(e) => setCraftName(e.target.value)}
                    maxLength={35}
                    placeholder="My beautiful headgear"
                  />
                </div>

                <div className="tc-control-group">
                  <label>2. Choose a fabric colour</label>
                  <div className="tc-colour-options">
                    {[
                      "#d94b38",
                      "#e99b24",
                      "#247a62",
                      "#4866b0",
                      "#a94d91",
                      "#593c83",
                    ].map((color) => (
                      <button
                        type="button"
                        key={color}
                        className={`tc-colour ${
                          craftColor === color ? "chosen" : ""
                        }`}
                        style={{ background: color }}
                        onClick={() => setCraftColor(color)}
                        aria-label={`Choose colour ${color}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="tc-control-group">
                  <label>3. Select a fabric pattern</label>
                  <div className="tc-pattern-options">
                    {craftPatterns.map((pattern) => (
                      <button
                        type="button"
                        key={pattern.value}
                        className={
                          craftPattern === pattern.value ? "chosen" : ""
                        }
                        onClick={() => setCraftPattern(pattern.value)}
                      >
                        <span className={`tc-pattern-swatch pattern-${pattern.value}`} />
                        {pattern.name}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  className="tc-primary-btn"
                  onClick={() => setCraftDone(true)}
                >
                  Complete my design ✦
                </button>

                {craftDone && (
                  <div className="tc-feedback good">
                    Your design is ready! Now try making it using a scarf,
                    dupatta or clean reusable materials with an adult or
                    teacher's guidance.
                  </div>
                )}
              </div>
            </div>

            <div className="tc-craft-instructions">
              <h3>✂️ Your real-world craft challenge</h3>
              <div className="tc-craft-steps">
                <div>
                  <span>01</span>
                  <strong>Gather materials</strong>
                  <p>Use a dupatta, scarf or clean waste materials.</p>
                </div>
                <div>
                  <span>02</span>
                  <strong>Work together</strong>
                  <p>Help each other make a traditional headgear.</p>
                </div>
                <div>
                  <span>03</span>
                  <strong>Share your creation</strong>
                  <p>Show your design and explain its colours and patterns.</p>
                </div>
              </div>
              <p className="tc-adult-note">
                Ask your teacher or an adult for help. Avoid sharp tools and
                unsafe materials.
              </p>
            </div>
          </div>
        )}

        {stage === 5 && (
          <div className="tc-section">
            <div className="tc-section-heading">
              <span className="tc-kicker">FINAL GAME • KNOWLEDGE QUEST</span>
              <h2>Ready for the Culture Champion challenge?</h2>
              <p>
                Answer these five questions to complete your learning journey.
              </p>
            </div>

            <div className="tc-quiz">
              {questions.map((q, index) => (
                <div className="tc-quiz-question" key={q.question}>
                  <div className="tc-quiz-question-heading">
                    <span>QUESTION {index + 1}</span>
                    <strong>{q.question}</strong>
                  </div>
                  <div className="tc-quiz-options">
                    {q.options.map((option) => (
                      <button
                        type="button"
                        key={option}
                        disabled={quizSubmitted}
                        className={
                          quizAnswers[index] === option ? "selected" : ""
                        }
                        onClick={() =>
                          setQuizAnswers((prev) => ({
                            ...prev,
                            [index]: option,
                          }))
                        }
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  {quizSubmitted && (
                    <div
                      className={`tc-quiz-explanation ${
                        quizAnswers[index] === q.answer ? "right" : "wrong"
                      }`}
                    >
                      <strong>
                        {quizAnswers[index] === q.answer
                          ? "Correct!"
                          : `Correct answer: ${q.answer}`}
                      </strong>
                      <p>{q.explanation}</p>
                    </div>
                  )}
                </div>
              ))}

              {!quizSubmitted ? (
                <button
                  className="tc-primary-btn"
                  disabled={Object.keys(quizAnswers).length !== questions.length}
                  onClick={() => setQuizSubmitted(true)}
                >
                  Submit my answers →
                </button>
              ) : (
                <div className="tc-final-result">
                  <div className="tc-trophy">🏆</div>
                  <span className="tc-kicker">CULTURE CHAMPION</span>
                  <h3>
                    You scored {quizScore} out of {questions.length}!
                  </h3>
                  <p>
                    {quizScore === questions.length
                      ? "Fantastic! You are a true Culture Champion."
                      : "Well done! Review the explanations and keep learning."}
                  </p>
                  <button className="tc-primary-btn" onClick={resetLesson}>
                    Explore again ↻
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <footer className="tc-footer">
        <button
          className="tc-back-btn"
          onClick={goBack}
          disabled={stage === 0}
        >
          ← Previous
        </button>
        <span className="tc-footer-note">
          <span>✦</span> Learn • Explore • Celebrate
        </span>
        {stage < lessons.length - 1 ? (
          <button className="tc-primary-btn tc-next-btn" onClick={goNext}>
            Next stage →
          </button>
        ) : (
          <button
            className="tc-next-btn tc-finish-btn"
            onClick={resetLesson}
          >
            Restart lesson ↻
          </button>
        )}
      </footer>
    </main>
  );
}
