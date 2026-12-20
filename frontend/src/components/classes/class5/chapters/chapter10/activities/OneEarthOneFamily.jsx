import React, { useEffect, useState } from "react";
import "./OneEarthOneFamily.css";

const stages = [
  "Meet Our One Earth",
  "Vasudhaiva Kutumbakam",
  "One Big Family",
  "The Web of Life",
  "Protect Our Shared Home",
  "Young Earth Guardian",
];

const familyMembers = [
  {
    id: "people",
    title: "People",
    detail:
      "People live together, learn from one another and care for their shared home.",
    className: "people",
  },
  {
    id: "animals",
    title: "Animals",
    detail:
      "Animals share the Earth with us. They depend on their surroundings to live.",
    className: "animals",
  },
  {
    id: "trees",
    title: "Trees",
    detail:
      "Trees are part of our Earth's living family. We must care for and protect them.",
    className: "trees",
  },
  {
    id: "rivers",
    title: "Rivers",
    detail:
      "Rivers are important parts of our shared home. People, animals and plants depend on water.",
    className: "rivers",
  },
  {
    id: "air",
    title: "Air",
    detail: "Air surrounds us and is part of the natural world we all share.",
    className: "air",
  },
  {
    id: "sky",
    title: "Sky",
    detail: "The sky is shared by every person, animal and plant on Earth.",
    className: "sky",
  },
];

const quizQuestions = [
  {
    question: "What does Vasudhaiva Kutumbakam mean?",
    options: [
      "The world is one family",
      "The world belongs to one country",
      "Everyone must live in one house",
    ],
    answer: 0,
    explanation:
      "Correct! Vasudhaiva Kutumbakam means the world is one family.",
  },
  {
    question: "Who belongs to our Earth's family?",
    options: [
      "Only human beings",
      "Only plants and animals",
      "People, animals, trees, rivers, air and sky",
    ],
    answer: 2,
    explanation: "Wonderful! All of these are part of our shared Earth.",
  },
  {
    question: "Which planet is the only one we know that has life?",
    options: ["Mars", "Earth", "Jupiter"],
    answer: 1,
    explanation:
      "That's right! Earth is the only planet we know that has life.",
  },
  {
    question: "What does caring for Earth mean?",
    options: [
      "Caring only for ourselves",
      "Caring for each other and our future",
      "Using everything without thinking",
    ],
    answer: 1,
    explanation:
      "Exactly! Caring for Earth means caring for everyone who shares it.",
  },
  {
    question: "What does the MoEFCC logo remind us of?",
    options: [
      "Humans and nature must live in harmony",
      "Nature is separate from humans",
      "Only humans are important",
    ],
    answer: 0,
    explanation:
      "Correct! The logo represents the balance between nature and human life.",
  },
];

function OneEarthOneFamily() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(50);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState(false);

  const [selectedMember, setSelectedMember] = useState(null);
  const [revealed, setRevealed] = useState([]);
  const [selectedCare, setSelectedCare] = useState([]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [reflections, setReflections] = useState(["", "", ""]);

  const totalStages = stages.length;
  const progress = completed
    ? 100
    : ((stage + (50 - seconds) / 50) / totalStages) * 100;

  const finishStage = () => {
    if (stage === totalStages - 1) {
      setCompleted(true);
      setPaused(true);
    } else {
      setStage((prev) => prev + 1);
      setSeconds(50);
      setSelectedMember(null);
    }
  };

  useEffect(() => {
    if (paused || completed) return;

    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);

          if (stage === totalStages - 1) {
            setCompleted(true);
            setPaused(true);
          } else {
            setStage((current) => current + 1);
          }

          return 50;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, paused, completed]);

  const goToStage = (index) => {
    setStage(Math.max(0, Math.min(index, totalStages - 1)));
    setSeconds(50);
    setPaused(false);
    setCompleted(false);
    setSelectedMember(null);
  };

  const toggleReveal = (id) => {
    setRevealed((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleCare = (id) => {
    setSelectedCare((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const score = quizQuestions.reduce(
    (total, question, index) =>
      total + (quizAnswers[index] === question.answer ? 1 : 0),
    0,
  );

  const careActions = [
    { id: "tree", title: "Care for trees and plants", good: true },
    { id: "river", title: "Keep rivers and surroundings clean", good: true },
    {
      id: "respect",
      title: "Treat people and other living beings with respect",
      good: true,
    },
    {
      id: "waste",
      title: "Waste things without thinking about the future",
      good: false,
    },
  ];

  if (completed) {
    return (
      <div className="oef-container">
        <div className="oef-completion">
          <div className="oef-celebration">
            <div className="oef-celebration-earth">
              <div className="oef-land land-one" />
              <div className="oef-land land-two" />
            </div>
            <span className="oef-spark spark-one" />
            <span className="oef-spark spark-two" />
            <span className="oef-spark spark-three" />
          </div>

          <span className="oef-kicker">MISSION ACCOMPLISHED</span>
          <h2>You Are an Earth Guardian!</h2>
          <p>
            You discovered that our Earth is one big family. Every person,
            animal, tree and river is part of our shared home.
          </p>

          <div className="oef-final-score">
            <strong>
              {score}/{quizQuestions.length}
            </strong>
            <span>Your quiz score</span>
          </div>

          <div className="oef-final-message">
            "The world is one family. Let's care for it together!"
          </div>

          <button
            className="oef-primary-btn"
            onClick={() => {
              setStage(0);
              setSeconds(50);
              setPaused(false);
              setCompleted(false);
              setQuizAnswers({});
              setShowResults(false);
              setRevealed([]);
              setSelectedCare([]);
              setReflections(["", "", ""]);
            }}
          >
            Explore Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="oef-container">
      {/* Learning progress */}
      <div className="oef-progress-panel">
        <div className="oef-progress-top">
          <div>
            <span className="oef-kicker">YOUR LEARNING JOURNEY</span>
            <h3>{stages[stage]}</h3>
          </div>

          <div className="oef-timer">
            <span className="oef-timer-ring">⏱</span>
            <strong>00:{String(seconds).padStart(2, "0")}</strong>
          </div>
        </div>

        <div className="oef-progress-track">
          <div
            className="oef-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="oef-progress-bottom">
          <span>
            STAGE {stage + 1} OF {totalStages}
          </span>
          <span>{Math.round(progress)}% COMPLETED</span>
        </div>

        <div className="oef-stage-dots">
          {stages.map((item, index) => (
            <button
              key={item}
              className={
                index === stage ? "active" : index < stage ? "done" : ""
              }
              onClick={() => goToStage(index)}
              title={item}
              aria-label={`Go to ${item}`}
            />
          ))}
        </div>
      </div>

      {/* Stage 1 */}
      {stage === 0 && (
        <section className="oef-stage">
          <div className="oef-hero-scene">
            <div className="oef-stars">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>

            <div className="oef-orbit orbit-a" />
            <div className="oef-orbit orbit-b" />

            <div className="oef-earth">
              <div className="oef-earth-land land-a" />
              <div className="oef-earth-land land-b" />
              <div className="oef-earth-land land-c" />
              <div className="oef-earth-shine" />
            </div>

            <div className="oef-floating-label label-a">OUR HOME</div>
            <div className="oef-floating-label label-b">ONE PLANET</div>
          </div>

          <div className="oef-content">
            <span className="oef-kicker">WELCOME, LITTLE EXPLORER!</span>
            <h2>One Earth, One Family!</h2>
            <p>
              Look at our beautiful blue planet. It is home to millions of
              living things. People, animals and plants all share this wonderful
              place.
            </p>
            <div className="oef-thought-box">
              <strong>Think about it!</strong>
              <p>
                Do you live on a different planet from animals and trees? No! We
                all share the same Earth.
              </p>
            </div>
            <button className="oef-primary-btn" onClick={finishStage}>
              Let's Discover <span>→</span>
            </button>
          </div>
        </section>
      )}

      {/* Stage 2 */}
      {stage === 1 && (
        <section className="oef-stage">
          <div className="oef-content">
            <span className="oef-kicker">DISCOVER AN ANCIENT INDIAN IDEA</span>
            <h2>What Does One Family Mean?</h2>

            <div className="oef-quote-scene">
              <div className="oef-quote-decoration">“</div>
              <h2>Vasudhaiva Kutumbakam</h2>
              <div className="oef-quote-divider" />
              <p>THE WORLD IS ONE FAMILY</p>
              <div className="oef-quote-decoration closing">”</div>
            </div>

            <p>
              This beautiful saying comes from ancient India. It teaches us that
              the whole world is one big family.
            </p>

            <div className="oef-discovery-card">
              <div className="oef-discovery-icon">01</div>
              <div>
                <strong>Respect</strong>
                <p>Respect people, even when they are different from us.</p>
              </div>
            </div>

            <div className="oef-discovery-card">
              <div className="oef-discovery-icon">02</div>
              <div>
                <strong>Care</strong>
                <p>Care for one another and for the Earth.</p>
              </div>
            </div>

            <div className="oef-discovery-card">
              <div className="oef-discovery-icon">03</div>
              <div>
                <strong>Love</strong>
                <p>Live together with kindness and love.</p>
              </div>
            </div>

            <div className="oef-thought-box">
              <strong>Remember this!</strong>
              <p>
                We may be different, but we all share one home. That is the
                meaning of Vasudhaiva Kutumbakam.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Stage 3 */}
      {stage === 2 && (
        <section className="oef-stage">
          <div className="oef-content">
            <span className="oef-kicker">EXPLORE OUR EARTH FAMILY</span>
            <h2>Who Belongs to Our Family?</h2>
            <p>
              Tap each member of our Earth family to discover why they are
              important.
            </p>

            <div className="oef-family-grid">
              {familyMembers.map((member) => (
                <button
                  key={member.id}
                  className={`oef-family-card ${member.className} ${
                    selectedMember === member.id ? "selected" : ""
                  }`}
                  onClick={() => setSelectedMember(member.id)}
                >
                  <div className={`oef-family-art art-${member.id}`}>
                    {member.id === "people" && (
                      <svg viewBox="0 0 100 100">
                        <circle cx="35" cy="26" r="11" />
                        <circle cx="67" cy="26" r="11" />
                        <path d="M17 81 Q18 48 35 48 Q52 48 53 81 Z" />
                        <path d="M49 81 Q50 48 67 48 Q84 48 85 81 Z" />
                      </svg>
                    )}
                    {member.id === "animals" && (
                      <svg viewBox="0 0 100 100">
                        <path d="M22 47 Q13 31 28 24 L38 35 L61 35 L72 24 Q88 31 78 47 L75 76 Q50 91 25 76 Z" />
                        <circle cx="39" cy="53" r="4" />
                        <circle cx="62" cy="53" r="4" />
                      </svg>
                    )}
                    {member.id === "trees" && (
                      <svg viewBox="0 0 100 100">
                        <path d="M43 57 L57 57 L60 91 L40 91 Z" />
                        <circle cx="50" cy="36" r="27" />
                        <circle cx="30" cy="48" r="15" />
                        <circle cx="70" cy="48" r="15" />
                      </svg>
                    )}
                    {member.id === "rivers" && (
                      <svg viewBox="0 0 100 100">
                        <path
                          d="M15 12 Q75 32 40 51 Q8 72 85 90"
                          fill="none"
                          strokeWidth="13"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                    {member.id === "air" && (
                      <svg viewBox="0 0 100 100">
                        <path
                          d="M10 35 Q38 12 63 35 Q78 47 92 29"
                          fill="none"
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                        <path
                          d="M10 56 Q35 37 58 56 Q74 68 92 51"
                          fill="none"
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                        <path
                          d="M10 76 Q32 59 54 76"
                          fill="none"
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                    {member.id === "sky" && (
                      <svg viewBox="0 0 100 100">
                        <path d="M18 68 Q8 51 27 42 Q35 20 56 34 Q77 21 85 46 Q104 66 81 72 Z" />
                        <circle cx="30" cy="20" r="7" />
                        <circle cx="72" cy="15" r="5" />
                      </svg>
                    )}
                  </div>
                  <strong>{member.title}</strong>
                  <span>
                    {selectedMember === member.id
                      ? "Selected ✓"
                      : "Tap to discover +"}
                  </span>
                </button>
              ))}
            </div>

            {selectedMember && (
              <div className="oef-member-detail">
                <span className="oef-kicker">DISCOVERY UNLOCKED</span>
                <h3>
                  {familyMembers.find((m) => m.id === selectedMember).title}
                </h3>
                <p>
                  {familyMembers.find((m) => m.id === selectedMember).detail}
                </p>
              </div>
            )}

            <div className="oef-thought-box">
              <strong>Did you discover?</strong>
              <p>
                All these are part of our family. We live together and share the
                same home — Earth.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Stage 4 */}
      {stage === 3 && (
        <section className="oef-stage">
          <div className="oef-content">
            <span className="oef-kicker">EVERYTHING IS CONNECTED</span>
            <h2>The Web of Life</h2>
            <p>
              We depend on one another. Explore the connections that make Earth
              our shared home.
            </p>

            <div className="oef-web-scene">
              <div className="oef-web-lines">
                <span className="web-line line-1" />
                <span className="web-line line-2" />
                <span className="web-line line-3" />
                <span className="web-line line-4" />
                <span className="web-line line-5" />
                <span className="web-line line-6" />
              </div>

              <div className="oef-web-center">
                <div className="oef-web-earth">
                  <div className="oef-web-land" />
                </div>
                <strong>EARTH</strong>
              </div>

              {familyMembers.map((member, index) => (
                <button
                  key={member.id}
                  className={`oef-web-node node-${index} ${
                    revealed.includes(member.id) ? "unlocked" : ""
                  }`}
                  onClick={() => toggleReveal(member.id)}
                >
                  <span className="oef-node-number">0{index + 1}</span>
                  <strong>{member.title}</strong>
                  <small>
                    {revealed.includes(member.id) ? "Connected ✓" : "Explore +"}
                  </small>
                </button>
              ))}
            </div>

            <div className="oef-web-message">
              {revealed.length === 0 ? (
                <>
                  <strong>Build the connection!</strong>
                  <p>Tap the six members around Earth to reveal the web.</p>
                </>
              ) : (
                <>
                  <strong>
                    {revealed.length} of 6 connections discovered!
                  </strong>
                  <p>
                    {revealed.length === 6
                      ? "Amazing! You discovered all the members of our Earth family."
                      : "Keep exploring. Every member is part of our shared home."}
                  </p>
                </>
              )}
            </div>

            <div className="oef-thought-box">
              <strong>What does this teach us?</strong>
              <p>
                Earth is a living web of life. People, animals, plants and
                nature are connected. Caring for Earth means caring for each
                other.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Stage 5 */}
      {stage === 4 && (
        <section className="oef-stage">
          <div className="oef-content">
            <span className="oef-kicker">OUR EARTH NEEDS US</span>
            <h2>Let's Protect Our Shared Home</h2>

            <div className="oef-protection-scene">
              <div className="oef-protection-sun" />
              <div className="oef-protection-cloud cloud-a" />
              <div className="oef-protection-cloud cloud-b" />
              <div className="oef-protection-tree tree-a" />
              <div className="oef-protection-tree tree-b" />
              <div className="oef-protection-ground" />
              <div className="oef-protection-earth">
                <div className="oef-protection-land" />
              </div>
            </div>

            <p>
              Earth has supported people, animals and plants for thousands of
              years. It is a gift that we must protect for ourselves, for others
              and for the future.
            </p>

            <div className="oef-care-question">
              <h3>Choose the actions that show care for our Earth.</h3>
              <p>Select all the correct actions.</p>

              {careActions.map((action) => (
                <button
                  key={action.id}
                  className={`oef-care-option ${
                    selectedCare.includes(action.id) ? "chosen" : ""
                  }`}
                  onClick={() => toggleCare(action.id)}
                >
                  <span className="oef-care-checkbox">
                    {selectedCare.includes(action.id) ? "✓" : ""}
                  </span>
                  {action.title}
                </button>
              ))}

              <div className="oef-care-feedback">
                {selectedCare.length > 0 && (
                  <p>
                    {selectedCare.length === 3 &&
                    selectedCare.every(
                      (id) => careActions.find((a) => a.id === id)?.good,
                    )
                      ? "Excellent! You selected all three caring actions."
                      : "Think about how each action affects our shared home. You can change your choices!"}
                  </p>
                )}
              </div>
            </div>

            <div className="oef-fact-card">
              <span className="oef-kicker">DID YOU KNOW?</span>
              <h3>Humans and Nature Must Live in Harmony</h3>
              <p>
                The Ministry of Environment, Forest and Climate Change (MoEFCC)
                logo represents the balance between nature and human life. It
                reminds us that caring for the environment means caring for
                ourselves too.
              </p>
              <div className="oef-harmony-symbol">
                <div className="harmony-circle">
                  <span className="harmony-leaf" />
                  <span className="harmony-person" />
                </div>
                <strong>HARMONY WITH NATURE</strong>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Stage 6 */}
      {stage === 5 && (
        <section className="oef-stage">
          <div className="oef-content">
            <span className="oef-kicker">FINAL CHALLENGE</span>
            <h2>Young Earth Guardian</h2>
            <p>
              You have explored our one big family. Now let's see what you have
              learned!
            </p>

            <div className="oef-quiz">
              <div className="oef-quiz-heading">
                <span>KNOWLEDGE CHECK</span>
                <strong>
                  {Object.keys(quizAnswers).length} / {quizQuestions.length}{" "}
                  ANSWERED
                </strong>
              </div>

              {quizQuestions.map((question, index) => (
                <div className="oef-question" key={index}>
                  <h3>
                    <span>{index + 1}</span>
                    {question.question}
                  </h3>

                  <div className="oef-options">
                    {question.options.map((option, optionIndex) => (
                      <button
                        key={optionIndex}
                        disabled={showResults}
                        className={`oef-quiz-option ${
                          quizAnswers[index] === optionIndex ? "selected" : ""
                        } ${
                          showResults && optionIndex === question.answer
                            ? "correct"
                            : ""
                        } ${
                          showResults &&
                          quizAnswers[index] === optionIndex &&
                          optionIndex !== question.answer
                            ? "incorrect"
                            : ""
                        }`}
                        onClick={() =>
                          setQuizAnswers((prev) => ({
                            ...prev,
                            [index]: optionIndex,
                          }))
                        }
                      >
                        <span>{String.fromCharCode(65 + optionIndex)}</span>
                        {option}
                      </button>
                    ))}
                  </div>

                  {showResults && (
                    <div className="oef-answer-explanation">
                      {question.explanation}
                    </div>
                  )}
                </div>
              ))}

              {!showResults ? (
                <button
                  className="oef-primary-btn"
                  disabled={
                    Object.keys(quizAnswers).length !== quizQuestions.length
                  }
                  onClick={() => setShowResults(true)}
                >
                  Check My Answers
                </button>
              ) : (
                <div className="oef-quiz-result">
                  <strong>
                    {score} / {quizQuestions.length}
                  </strong>
                  <p>
                    {score === 5
                      ? "Perfect! You are an amazing Earth Guardian!"
                      : "Good effort! Read the explanations and remember what you learned."}
                  </p>
                </div>
              )}
            </div>

            <div className="oef-reflection">
              <span className="oef-kicker">TEXTBOOK REFLECTION</span>
              <h3>Think, Write and Reflect</h3>

              {[
                "What does Vasudhaiva Kutumbakam teach us?",
                "How can we live like one big family, even when we are different?",
                "Write one way you can care for the Earth.",
              ].map((prompt, index) => (
                <label key={index} className="oef-reflection-question">
                  <strong>
                    {index + 1}. {prompt}
                  </strong>
                  <textarea
                    value={reflections[index]}
                    onChange={(e) =>
                      setReflections((prev) => {
                        const next = [...prev];
                        next[index] = e.target.value;
                        return next;
                      })
                    }
                    placeholder="Write your thoughts here..."
                    rows={2}
                  />
                </label>
              ))}
            </div>

            <div className="oef-thought-box">
              <strong>Your final mission</strong>
              <p>
                Remember: Earth is not just our home. It is a gift we must
                protect for ourselves, for others and for the future.
              </p>
            </div>

            <button
              className="oef-primary-btn"
              onClick={() => {
                setCompleted(true);
                setPaused(true);
              }}
            >
              Complete Chapter 10 Topic <span>→</span>
            </button>
          </div>
        </section>
      )}

      {/* Navigation */}
      <div className="oef-navigation">
        <button
          className="oef-secondary-btn"
          disabled={stage === 0}
          onClick={() => goToStage(stage - 1)}
        >
          ← Previous
        </button>

        <button
          className="oef-pause-btn"
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? "▶ Resume" : "Ⅱ Pause"}
        </button>

        <button className="oef-primary-btn" onClick={finishStage}>
          {stage === totalStages - 1 ? "Finish →" : "Next →"}
        </button>
      </div>

      {paused && (
        <div className="oef-paused-note">
          Learning paused. Take your time and resume when you're ready!
        </div>
      )}
    </div>
  );
}

export default OneEarthOneFamily;
