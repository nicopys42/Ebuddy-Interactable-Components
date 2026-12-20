import React, { useEffect, useState } from "react";
import "./OneEarthConnections.css";

const stages = [
  { title: "Meet our Blue Planet", subtitle: "Look at the Earth from space." },
  {
    title: "One planet, many places",
    subtitle: "Discover our home in the universe.",
  },
  {
    title: "Nature has no boundaries",
    subtitle: "See how nature connects the world.",
  },
  { title: "We are all connected", subtitle: "Discover the things we share." },
  { title: "Let's explore!", subtitle: "Test what you have learned." },
];

const discoveries = [
  {
    title: "Air",
    description: "Air moves across different parts of the Earth.",
    className: "air",
  },
  {
    title: "Water",
    description: "Oceans are connected with one another.",
    className: "water",
  },
  {
    title: "Clouds",
    description: "Clouds travel across the sky and over places.",
    className: "cloud",
  },
  {
    title: "Seeds and animals",
    description: "Seeds and animals can move across different regions.",
    className: "seed",
  },
];

const connections = [
  {
    icon: "C",
    title: "Clothes",
    text: "The clothes we wear may come from different parts of the world.",
  },
  {
    icon: "F",
    title: "Food",
    text: "The food we eat can have travelled from faraway places.",
  },
  {
    icon: "T",
    title: "Toys",
    text: "The toys we play with may be made in another country.",
  },
  {
    icon: "I",
    title: "Ideas",
    text: "Ideas, music, stories and inventions are shared around the world.",
  },
];

const quizQuestions = [
  {
    question: "What do we call Earth because of its large water bodies?",
    options: ["The Red Planet", "The Blue Planet", "The Ringed Planet"],
    answer: "The Blue Planet",
    explanation: "Earth looks blue from space because of its vast oceans.",
  },
  {
    question: "What does nature do across country borders?",
    options: [
      "It stops at borders",
      "It moves only within one country",
      "It has no boundaries",
    ],
    answer: "It has no boundaries",
    explanation: "Air, water, clouds, seeds and animals move across the world.",
  },
  {
    question: "Which of these connects people around the world?",
    options: ["Only buildings", "Food, music and ideas", "Only roads"],
    answer: "Food, music and ideas",
    explanation:
      "People share food, music, stories, inventions and many other things.",
  },
];

function OneEarthConnections() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(35);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(-1);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [showFact, setShowFact] = useState(false);
  const [addressLevel, setAddressLevel] = useState(0);

  const finished =
    stage === stages.length - 1 && quizIndex === quizQuestions.length;

  useEffect(() => {
    if (paused || finished) return;

    const timer = setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          setStage((currentStage) => {
            if (currentStage < stages.length - 1) return currentStage + 1;
            return currentStage;
          });
          return 35;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, finished, stage]);

  useEffect(() => {
    setSeconds(35);
    setExpanded(-1);
  }, [stage]);

  const goToStage = (next) => {
    setStage(Math.max(0, Math.min(stages.length - 1, next)));
    setPaused(false);
  };

  const resetLesson = () => {
    setStage(0);
    setSeconds(35);
    setPaused(false);
    setExpanded(-1);
    setQuizIndex(0);
    setSelected("");
    setShowAnswer(false);
    setScore(0);
    setAnswered(false);
    setShowFact(false);
    setAddressLevel(0);
  };

  const chooseAnswer = (option) => {
    if (answered) return;
    setSelected(option);
    setShowAnswer(true);
    setAnswered(true);
    setPaused(true);
    if (option === quizQuestions[quizIndex].answer) {
      setScore((value) => value + 1);
    }
  };

  const nextQuestion = () => {
    setQuizIndex((value) => value + 1);
    setSelected("");
    setShowAnswer(false);
    setAnswered(false);
    setPaused(false);
  };

  return (
    <main className="one-earth">
      <header className="oe-topbar">
        <div>
          <span className="oe-eyebrow">
            CHAPTER 10 · EARTH — OUR SHARED HOME
          </span>
          <h2>One Earth, Many Connections</h2>
          <p>Let's explore the wonderful planet we all call home.</p>
        </div>
        <div className="oe-timer">
          <span className="oe-timer-label">TIME LEFT</span>
          <strong>
            {String(Math.floor(seconds / 60)).padStart(2, "0")}:
            {String(seconds % 60).padStart(2, "0")}
          </strong>
          <button type="button" onClick={() => setPaused((value) => !value)}>
            {paused ? "Resume" : "Pause"}
          </button>
        </div>
      </header>

      <nav className="oe-progress" aria-label="Lesson stages">
        {stages.map((item, index) => (
          <button
            type="button"
            key={item.title}
            className={`oe-progress-step ${index === stage ? "active" : ""} ${index < stage ? "done" : ""}`}
            onClick={() => goToStage(index)}
            aria-label={`Go to stage ${index + 1}: ${item.title}`}
          >
            <span>{index < stage ? "✓" : index + 1}</span>
            <small>{item.title}</small>
          </button>
        ))}
      </nav>

      <section className="oe-stage-heading">
        <div>
          <span className="oe-stage-count">
            STEP {stage + 1} OF {stages.length}
          </span>
          <h3>{stages[stage].title}</h3>
          <p>{stages[stage].subtitle}</p>
        </div>
        <div className="oe-stage-controls">
          <button
            type="button"
            onClick={() => goToStage(stage - 1)}
            disabled={stage === 0}
          >
            Previous
          </button>
          <button
            type="button"
            className="oe-primary-btn"
            onClick={() => goToStage(stage + 1)}
            disabled={stage === stages.length - 1}
          >
            Next stage →
          </button>
        </div>
      </section>

      {stage === 0 && (
        <section className="oe-hero-scene">
          <div className="oe-space-stars" />
          <div className="oe-earth-wrap">
            <div className="oe-earth">
              <div className="oe-earth-land" />
              <div className="oe-earth-shine" />
            </div>
            <div className="oe-earth-orbit" />
          </div>
          <div className="oe-hero-copy">
            <span className="oe-pill">OUR HOME</span>
            <h3>
              One planet.
              <br />
              One shared home.
            </h3>
            <p>
              From high up in space, Earth looks like a beautiful blue planet.
              We may live in different places, but we all share this one home.
            </p>
            <button
              type="button"
              className="oe-light-btn"
              onClick={() => setShowFact(true)}
            >
              Discover an astronaut fact
            </button>
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="oe-panel oe-address-panel">
          <div className="oe-panel-intro">
            <span className="oe-pill oe-pill-blue">
              ACTIVITY 1 · EXPLORE YOUR ADDRESS
            </span>
            <h3>Where do you live?</h3>
            <p>
              We all have an address. An address tells people where to find us.
              Follow the path from your home to our planet!
            </p>
          </div>

          <div className="oe-address-path">
            {[
              "House",
              "Street",
              "City / Town",
              "District",
              "State",
              "Country",
              "Planet Earth",
            ].map((place, index) => (
              <button
                type="button"
                key={place}
                className={`oe-address-node ${addressLevel >= index ? "reached" : ""}`}
                onClick={() => setAddressLevel(index)}
              >
                <span>{index + 1}</span>
                <strong>{place}</strong>
              </button>
            ))}
          </div>
          <div className="oe-address-message">
            <strong>
              {addressLevel === 6
                ? "You made it to Earth!"
                : `Next: ${["House", "Street", "City / Town", "District", "State", "Country", "Planet Earth"][addressLevel]}`}
            </strong>
            <p>
              {addressLevel === 6
                ? "Every one of us lives somewhere on this planet. Our addresses are different, but our planet is the same."
                : "Select each level to explore how an address takes us from a home to the whole planet."}
            </p>
            <button
              type="button"
              onClick={() => setAddressLevel((value) => (value + 1) % 7)}
            >
              {addressLevel === 6 ? "Start again" : "Continue the journey →"}
            </button>
          </div>

          <div className="oe-globe-question">
            <div className="oe-mini-globe">
              <span />
            </div>
            <div>
              <strong>Now explore a globe!</strong>
              <p>
                Can you find India? Are all the oceans on Earth connected with
                each other?
              </p>
              <span className="oe-hint">
                Think about how large water bodies meet and connect.
              </span>
            </div>
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="oe-panel">
          <div className="oe-panel-intro">
            <span className="oe-pill oe-pill-blue">DISCOVER NATURE</span>
            <h3>Nature has no boundaries!</h3>
            <p>
              When we look at Earth from far above, we do not see borders
              between countries. Nature moves across the world. Tap each
              discovery to learn more.
            </p>
          </div>
          <div className="oe-nature-grid">
            {discoveries.map((item, index) => (
              <button
                type="button"
                key={item.title}
                className={`oe-nature-card ${item.className} ${expanded === index ? "selected" : ""}`}
                onClick={() => setExpanded(expanded === index ? -1 : index)}
              >
                <span className={`oe-nature-art ${item.className}`}>
                  <i />
                </span>
                <strong>{item.title}</strong>
                <span className="oe-card-hint">
                  {expanded === index ? "Close discovery" : "Tap to discover"}
                </span>
                {expanded === index && <p>{item.description}</p>}
              </button>
            ))}
          </div>
          <div className="oe-callout">
            <strong>Remember:</strong> Nature does not stop at the borders drawn
            by people.
          </div>
        </section>
      )}

      {stage === 3 && (
        <section className="oe-panel">
          <div className="oe-panel-intro">
            <span className="oe-pill oe-pill-blue">OUR SHARED WORLD</span>
            <h3>We are connected in many ways</h3>
            <p>
              The clothes we wear, the food we eat and the toys we play with may
              come from different parts of the world. Ideas travel too!
            </p>
          </div>
          <div className="oe-connection-grid">
            {connections.map((item, index) => (
              <article className="oe-connection-card" key={item.title}>
                <div className={`oe-connection-symbol symbol-${index}`}>
                  {item.icon}
                </div>
                <div>
                  <h4>{item.title}</h4>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="oe-flow-animation">
            <span>Nature</span>
            <i />
            <span>Trade</span>
            <i />
            <span>Travel</span>
            <i />
            <span>Sharing</span>
          </div>
          <p className="oe-flow-caption">
            Nature, trade, travel and the way we care for our planet connect us
            all.
          </p>
        </section>
      )}

      {stage === 4 && (
        <section className="oe-panel oe-quiz-panel">
          {quizIndex < quizQuestions.length ? (
            <>
              <div className="oe-panel-intro">
                <span className="oe-pill oe-pill-blue">
                  QUICK KNOWLEDGE CHECK
                </span>
                <h3>What have you discovered?</h3>
                <p>
                  Choose the correct answer. You can try only once for each
                  question.
                </p>
              </div>
              <div className="oe-quiz-card">
                <div className="oe-quiz-number">
                  QUESTION {quizIndex + 1} / {quizQuestions.length}
                </div>
                <h4>{quizQuestions[quizIndex].question}</h4>
                <div className="oe-options">
                  {quizQuestions[quizIndex].options.map((option) => (
                    <button
                      type="button"
                      key={option}
                      disabled={answered}
                      className={`oe-option ${selected === option ? "chosen" : ""} ${
                        showAnswer && option === quizQuestions[quizIndex].answer
                          ? "correct"
                          : ""
                      } ${showAnswer && selected === option && selected !== quizQuestions[quizIndex].answer ? "incorrect" : ""}`}
                      onClick={() => chooseAnswer(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                {showAnswer && (
                  <div
                    className={`oe-feedback ${selected === quizQuestions[quizIndex].answer ? "good" : "try-again"}`}
                  >
                    <strong>
                      {selected === quizQuestions[quizIndex].answer
                        ? "Well done!"
                        : "Let's learn from that!"}
                    </strong>
                    <p>{quizQuestions[quizIndex].explanation}</p>
                    <button
                      type="button"
                      className="oe-primary-btn"
                      onClick={nextQuestion}
                    >
                      {quizIndex === quizQuestions.length - 1
                        ? "See my result"
                        : "Next question →"}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="oe-completion">
              <div className="oe-completion-orbit">
                <div />
              </div>
              <span className="oe-pill oe-pill-blue">LESSON COMPLETE</span>
              <h3>You explored our shared home!</h3>
              <p>
                You answered {score} out of {quizQuestions.length} questions
                correctly.
              </p>
              <p>
                Earth is our shared home. Nature, people and ideas connect us
                across the world.
              </p>
              <button
                type="button"
                className="oe-primary-btn"
                onClick={resetLesson}
              >
                Explore again
              </button>
            </div>
          )}
        </section>
      )}

      <footer className="oe-bottom-nav">
        <span>Keep exploring — every discovery connects to another!</span>
        <div>
          <button
            type="button"
            onClick={() => goToStage(stage - 1)}
            disabled={stage === 0}
          >
            ← Back
          </button>
          <button
            type="button"
            className="oe-primary-btn"
            onClick={() => goToStage(stage + 1)}
            disabled={stage === stages.length - 1}
          >
            Continue →
          </button>
        </div>
      </footer>

      {showFact && (
        <div
          className="oe-modal-backdrop"
          role="presentation"
          onClick={() => setShowFact(false)}
        >
          <section
            className="oe-fact-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="oe-fact-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="oe-modal-close"
              onClick={() => setShowFact(false)}
              aria-label="Close"
            >
              ×
            </button>
            <span className="oe-pill oe-pill-blue">DID YOU KNOW?</span>
            <h3 id="oe-fact-title">A view from space!</h3>
            <p>
              Wing Commander Rakesh Sharma was the first Indian to see Earth
              from space. When asked how India looked from above, he replied,
              “Saare Jahaan Se Achcha”.
            </p>
            <div className="oe-fact-note">
              The textbook also shares Group Captain Shubhanshu Shukla's
              reflection that Earth looks like one home, without visible
              borders.
            </div>
            <button
              type="button"
              className="oe-primary-btn"
              onClick={() => setShowFact(false)}
            >
              Got it!
            </button>
          </section>
        </div>
      )}
    </main>
  );
}

export default OneEarthConnections;
