import React, { useEffect, useState } from "react";
import "./TraditionalEmbroidery.css";

const embroidery = [
  {
    name: "Chikan / Chikankari",
    place: "Lucknow, Uttar Pradesh",
    short: "Chikankari",
    code: "01",
    style: "chikan",
    pattern: "Floral threadwork",
  },
  {
    name: "Banjara",
    place: "Rajasthan",
    short: "Banjara",
    code: "02",
    style: "banjara",
    pattern: "Colourful geometric decoration",
  },
  {
    name: "Kantha",
    place: "West Bengal, Odisha and Tripura",
    short: "Kantha",
    code: "03",
    style: "kantha",
    pattern: "Rows of running stitches",
  },
  {
    name: "Gota",
    place: "Rajasthan",
    short: "Gota",
    code: "04",
    style: "gota",
    pattern: "Decorative fabric work",
  },
  {
    name: "Phulkari",
    place: "Punjab",
    short: "Phulkari",
    code: "05",
    style: "phulkari",
    pattern: "Floral patterns",
  },
  {
    name: "Toda",
    place: "Tamil Nadu",
    short: "Toda",
    code: "06",
    style: "toda",
    pattern: "Traditional embroidery",
  },
  {
    name: "Kashmiri",
    place: "Kashmir",
    short: "Kashmiri",
    code: "07",
    style: "kashmiri",
    pattern: "Decorative embroidery",
  },
  {
    name: "Khneng embroidery",
    place: "Meghalaya",
    short: "Khneng",
    code: "08",
    style: "khneng",
    pattern: "Traditional embroidery",
  },
];

const stages = [
  "Discover",
  "Embroidery gallery",
  "Pattern explorer",
  "Bandhani studio",
  "Challenge",
  "Recap",
];

const questions = [
  {
    q: "Which embroidery originated from Lucknow, Uttar Pradesh?",
    options: ["Kantha", "Chikan or Chikankari", "Phulkari"],
    answer: 1,
  },
  {
    q: "Phulkari originated from which state?",
    options: ["Punjab", "Rajasthan", "Meghalaya"],
    answer: 0,
  },
  {
    q: "Which embroidery is associated with Meghalaya?",
    options: ["Gota", "Toda", "Khneng"],
    answer: 2,
  },
  {
    q: "Kantha originated from which group of states?",
    options: [
      "West Bengal, Odisha and Tripura",
      "Punjab and Rajasthan",
      "Tamil Nadu and Kashmir",
    ],
    answer: 0,
  },
  {
    q: "Where did Toda embroidery originate?",
    options: ["Kashmir", "Tamil Nadu", "Lucknow"],
    answer: 1,
  },
  {
    q: "Banjara embroidery originated from which state?",
    options: ["Rajasthan", "Punjab", "Meghalaya"],
    answer: 0,
  },
];

const bandhaniDots = [
  [18, 24],
  [38, 18],
  [58, 26],
  [78, 19],
  [27, 48],
  [48, 45],
  [69, 51],
  [15, 73],
  [39, 77],
  [61, 72],
  [83, 77],
  [50, 93],
];

function EmbroideryPattern({ type = "phulkari", large = false }) {
  return (
    <div
      className={`te-pattern te-pattern-${type} ${large ? "te-pattern-large" : ""}`}
    >
      <div className="te-pattern-grid">
        {Array.from({ length: 25 }, (_, i) => (
          <span key={i} className={`te-motif te-motif-${i % 5}`}>
            {type === "kantha" ? <i /> : type === "gota" ? <b /> : <i />}
          </span>
        ))}
      </div>
      <div className="te-pattern-shine" />
    </div>
  );
}

export default function TraditionalEmbroidery() {
  const [stage, setStage] = useState(0);
  const [selectedEmbroidery, setSelectedEmbroidery] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const [bandhaniTied, setBandhaniTied] = useState([]);
  const [bandhaniDyed, setBandhaniDyed] = useState(false);
  const [patternChoice, setPatternChoice] = useState("phulkari");
  const [showFact, setShowFact] = useState(false);
  const [seconds, setSeconds] = useState(90);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setSeconds(90);
    setChecked(false);
    setShowFact(false);
  }, [stage]);

  useEffect(() => {
    if (stage === 5 || seconds <= 0) return;
    const timer = setInterval(() => {
      setSeconds((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, seconds]);

  useEffect(() => {
    if (seconds === 0 && stage < 5) {
      const timeout = setTimeout(
        () => setStage((s) => Math.min(5, s + 1)),
        1200,
      );
      return () => clearTimeout(timeout);
    }
  }, [seconds, stage]);

  const goTo = (next) => {
    setStage(Math.max(0, Math.min(5, next)));
    setShowFact(false);
  };

  const chooseAnswer = (questionIndex, optionIndex) => {
    if (checked) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const checkAnswers = () => {
    const total = questions.reduce(
      (sum, q, i) => sum + (selectedAnswers[i] === q.answer ? 1 : 0),
      0,
    );
    setScore(total);
    setChecked(true);
  };

  const toggleTie = (index) => {
    if (bandhaniDyed) return;
    setBandhaniTied((prev) =>
      prev.includes(index)
        ? prev.filter((item) => item !== index)
        : [...prev, index],
    );
  };

  const resetBandhani = () => {
    setBandhaniTied([]);
    setBandhaniDyed(false);
  };

  const formatTime = (value) =>
    `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;

  return (
    <div className="te-lesson">
      <header className="te-hero">
        <div className="te-hero-copy">
          <span className="te-eyebrow">CHAPTER 08 · TEXTILE TRADITIONS</span>
          <h2>Stitch and Decorate</h2>
          <p>
            Discover how stitches become beautiful decorations and learn about
            traditional embroideries from different parts of India.
          </p>
          <div className="te-hero-tags">
            <span>Traditional embroidery</span>
            <span>Patterns</span>
            <span>Bandhani</span>
          </div>
        </div>
        <div className="te-hero-art" aria-label="Animated embroidery pattern">
          <div className="te-hoop">
            <div className="te-hoop-cloth">
              <EmbroideryPattern type="phulkari" large />
            </div>
          </div>
          <div className="te-needle" />
          <div className="te-thread-tail" />
        </div>
      </header>

      <div className="te-toolbar">
        <div className="te-stage-count">
          <span>YOUR LEARNING JOURNEY</span>
          <strong>{stage + 1} / 6</strong>
        </div>
        <div className="te-progress-track">
          <div style={{ width: `${((stage + 1) / 6) * 100}%` }} />
        </div>
        <div className={`te-timer ${seconds < 15 ? "te-timer-low" : ""}`}>
          <span className="te-timer-pulse" />
          {stage === 5 ? "COMPLETE" : formatTime(seconds)}
        </div>
      </div>

      <nav className="te-stage-nav" aria-label="Lesson stages">
        {stages.map((name, index) => (
          <button
            key={name}
            className={stage === index ? "active" : stage > index ? "done" : ""}
            onClick={() => goTo(index)}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            {name}
          </button>
        ))}
      </nav>

      {stage === 0 && (
        <section className="te-stage te-discover">
          <div className="te-section-heading">
            <span className="te-kicker">
              DISCOVERY 01 · THE ART OF DECORATION
            </span>
            <h2>Every stitch can tell a story</h2>
            <p>
              In different parts of India, people use many different kinds of
              stitches. They use them not just to join cloth, but to decorate it
              beautifully too.
            </p>
          </div>
          <div className="te-discover-grid">
            <div className="te-large-art">
              <EmbroideryPattern type={patternChoice} large />
              <span className="te-art-label">
                A pattern comes alive, stitch by stitch
              </span>
            </div>
            <div className="te-discover-side">
              <h3>Explore the patterns</h3>
              <p>Select a design to see how the embroidered surface changes.</p>
              <div className="te-pattern-options">
                {["phulkari", "kantha", "gota", "kashmiri"].map((item) => (
                  <button
                    key={item}
                    className={patternChoice === item ? "selected" : ""}
                    onClick={() => setPatternChoice(item)}
                  >
                    <span className={`te-swatch te-swatch-${item}`} />
                    <span>{item.charAt(0).toUpperCase() + item.slice(1)}</span>
                    <span className="te-choice-arrow">→</span>
                  </button>
                ))}
              </div>
              <button
                className="te-fact-trigger"
                onClick={() => setShowFact((v) => !v)}
              >
                {showFact ? "Close textbook fact" : "Discover a textbook fact"}
              </button>
              {showFact && (
                <div className="te-fact-pop">
                  <span>TEXTBOOK FACT</span>
                  Each stitch tells us a story of a place, people and their
                  tradition.
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="te-stage">
          <div className="te-section-heading">
            <span className="te-kicker">
              DISCOVERY 02 · TRADITIONAL EMBROIDERIES OF INDIA
            </span>
            <h2>Explore the embroidery gallery</h2>
            <p>
              Select each textile tradition to discover where it originated.
            </p>
          </div>
          <div className="te-gallery-layout">
            <div className="te-gallery-grid">
              {embroidery.map((item, index) => (
                <button
                  key={item.code}
                  className={`te-gallery-card ${selectedEmbroidery === index ? "selected" : ""}`}
                  onClick={() => setSelectedEmbroidery(index)}
                >
                  <div className="te-gallery-art">
                    <EmbroideryPattern type={item.style} />
                    <span className="te-gallery-number">{item.code}</span>
                  </div>
                  <span className="te-gallery-name">{item.name}</span>
                  <span className="te-gallery-hint">Explore tradition ↗</span>
                </button>
              ))}
            </div>
            <aside className="te-gallery-detail">
              <span className="te-kicker">
                TRADITION {embroidery[selectedEmbroidery].code}
              </span>
              <div className="te-detail-art">
                <EmbroideryPattern
                  type={embroidery[selectedEmbroidery].style}
                  large
                />
              </div>
              <h3>{embroidery[selectedEmbroidery].name}</h3>
              <div className="te-origin-label">ORIGIN</div>
              <p>{embroidery[selectedEmbroidery].place}</p>
              <div className="te-detail-rule" />
              <span className="te-origin-label">EXPLORE THE DESIGN</span>
              <p className="te-detail-small">
                {embroidery[selectedEmbroidery].pattern}
              </p>
              <div className="te-gallery-count">
                {selectedEmbroidery + 1} <span>of 8 traditions</span>
              </div>
            </aside>
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="te-stage">
          <div className="te-section-heading">
            <span className="te-kicker">DISCOVERY 03 · PATTERN EXPLORER</span>
            <h2>Look closely at the details</h2>
            <p>
              Choose an embroidery and observe its decorative pattern. Each one
              belongs to a tradition from a different part of India.
            </p>
          </div>
          <div className="te-pattern-lab">
            <div className="te-pattern-lab-art">
              <EmbroideryPattern type={patternChoice} large />
              <div className="te-stitching-needle" />
              <span className="te-lab-caption">THE EMBROIDERY CANVAS</span>
            </div>
            <div className="te-pattern-lab-controls">
              <span className="te-kicker">CHOOSE A PATTERN</span>
              <h3>Which design will you explore?</h3>
              <div className="te-pattern-select-grid">
                {embroidery.map((item) => (
                  <button
                    key={item.style}
                    className={patternChoice === item.style ? "selected" : ""}
                    onClick={() => setPatternChoice(item.style)}
                  >
                    <span className={`te-mini-pattern te-mini-${item.style}`} />
                    {item.short}
                  </button>
                ))}
              </div>
              <div className="te-pattern-note">
                <strong>
                  {
                    embroidery.find((item) => item.style === patternChoice)
                      ?.name
                  }
                </strong>
                <span>
                  Origin:{" "}
                  {
                    embroidery.find((item) => item.style === patternChoice)
                      ?.place
                  }
                </span>
              </div>
              <button
                className="te-fact-trigger"
                onClick={() => setShowFact((v) => !v)}
              >
                {showFact
                  ? "Hide the fact"
                  : "Why are these traditions special?"}
              </button>
              {showFact && (
                <div className="te-fact-pop">
                  Different kinds of stitches are used not just to join cloth,
                  but to decorate it beautifully.
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {stage === 3 && (
        <section className="te-stage">
          <div className="te-section-heading">
            <span className="te-kicker">DISCOVERY 04 · BANDHANI</span>
            <h2>Tie, dip and reveal a pattern</h2>
            <p>
              Bandhani is a type of tie-dye. Small parts of the cloth are tied
              and dyed to make dots, circles and patterns. It is done by hand
              using just fingers and thread.
            </p>
          </div>
          <div className="te-bandhani-layout">
            <div className={`te-bandhani-cloth ${bandhaniDyed ? "dyed" : ""}`}>
              <div className="te-bandhani-fabric">
                {bandhaniDots.map(([x, y], index) => (
                  <button
                    key={index}
                    className={`te-bandhani-dot ${bandhaniTied.includes(index) ? "tied" : ""} ${bandhaniDyed ? "revealed" : ""}`}
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                      animationDelay: `${index * 70}ms`,
                    }}
                    onClick={() => toggleTie(index)}
                    aria-label={`Tie cloth section ${index + 1}`}
                  >
                    <span />
                  </button>
                ))}
              </div>
              <span className="te-bandhani-caption">
                {bandhaniDyed
                  ? "THE PATTERN IS REVEALED"
                  : `${bandhaniTied.length} SMALL PARTS TIED`}
              </span>
            </div>
            <div className="te-bandhani-instructions">
              <span className="te-kicker">YOUR HANDS-ON ACTIVITY</span>
              <h3>
                {bandhaniDyed
                  ? "Look at the pattern!"
                  : "Tie small parts of the cloth"}
              </h3>
              <p>
                {bandhaniDyed
                  ? "The tied sections have resisted the dye, leaving a pattern of dots and circles."
                  : "Select the small circles on the cloth to tie them with thread. Then reveal the dyed pattern."}
              </p>
              <div className="te-bandhani-steps">
                <div className={bandhaniTied.length ? "complete" : "current"}>
                  <span>01</span>
                  <p>Tie small parts of the cloth</p>
                </div>
                <div className={bandhaniDyed ? "complete" : ""}>
                  <span>02</span>
                  <p>Colour the cloth by dyeing it</p>
                </div>
                <div className={bandhaniDyed ? "complete" : ""}>
                  <span>03</span>
                  <p>Reveal dots and circles</p>
                </div>
              </div>
              {!bandhaniDyed ? (
                <button
                  className="te-primary-button"
                  disabled={bandhaniTied.length < 3}
                  onClick={() => setBandhaniDyed(true)}
                >
                  Dye the cloth <span>→</span>
                </button>
              ) : (
                <button className="te-primary-button" onClick={resetBandhani}>
                  Make another pattern <span>↻</span>
                </button>
              )}
              <button className="te-text-button" onClick={resetBandhani}>
                Reset activity
              </button>
            </div>
          </div>
        </section>
      )}

      {stage === 4 && (
        <section className="te-stage">
          <div className="te-section-heading">
            <span className="te-kicker">
              DISCOVERY 05 · THE EMBROIDERY CHALLENGE
            </span>
            <h2>Can you match the traditions?</h2>
            <p>
              Choose the correct place for each embroidery. Complete all six
              questions and check your answers.
            </p>
          </div>
          <div className="te-quiz">
            {questions.map((question, index) => (
              <div
                className={`te-question ${checked ? (selectedAnswers[index] === question.answer ? "correct" : "incorrect") : ""}`}
                key={question.q}
              >
                <div className="te-question-top">
                  <span>QUESTION {String(index + 1).padStart(2, "0")}</span>
                  {checked && (
                    <strong>
                      {selectedAnswers[index] === question.answer
                        ? "CORRECT"
                        : "TRY AGAIN"}
                    </strong>
                  )}
                </div>
                <h3>{question.q}</h3>
                <div className="te-answer-options">
                  {question.options.map((option, optionIndex) => (
                    <button
                      key={option}
                      className={
                        selectedAnswers[index] === optionIndex ? "chosen" : ""
                      }
                      onClick={() => chooseAnswer(index, optionIndex)}
                      disabled={checked}
                    >
                      <span className="te-answer-letter">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      {option}
                    </button>
                  ))}
                </div>
                {checked && selectedAnswers[index] !== question.answer && (
                  <p className="te-correct-answer">
                    Correct answer: {question.options[question.answer]}
                  </p>
                )}
              </div>
            ))}
            {!checked ? (
              <button
                className="te-primary-button"
                disabled={
                  Object.keys(selectedAnswers).length !== questions.length
                }
                onClick={checkAnswers}
              >
                Check my answers <span>→</span>
              </button>
            ) : (
              <div className="te-score-panel">
                <div className="te-score-number">
                  {score}
                  <small>/6</small>
                </div>
                <div>
                  <strong>
                    {score === 6
                      ? "Embroidery expert!"
                      : "Challenge completed!"}
                  </strong>
                  <p>You matched {score} out of 6 correctly.</p>
                </div>
                <button
                  className="te-text-button"
                  onClick={() => {
                    setSelectedAnswers({});
                    setChecked(false);
                    setScore(0);
                  }}
                >
                  Try again
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 5 && (
        <section className="te-stage te-finish">
          <div className="te-finish-art">
            <EmbroideryPattern type="phulkari" large />
            <div className="te-finish-ring" />
          </div>
          <span className="te-kicker">DISCOVERY COMPLETE</span>
          <h2>Every stitch carries a tradition.</h2>
          <p>
            You explored eight traditional embroideries from India and
            discovered how Bandhani uses tying and dyeing to create patterns.
          </p>
          <div className="te-finish-summary">
            <div>
              <strong>08</strong>
              <span>Embroidery traditions</span>
            </div>
            <div>
              <strong>01</strong>
              <span>Bandhani activity</span>
            </div>
            <div>
              <strong>{score}/6</strong>
              <span>Challenge score</span>
            </div>
          </div>
          <button
            className="te-primary-button"
            onClick={() => {
              setStage(0);
              setSelectedEmbroidery(0);
              setSelectedAnswers({});
              setChecked(false);
              setScore(0);
              resetBandhani();
            }}
          >
            Explore again <span>↻</span>
          </button>
        </section>
      )}

      <footer className="te-footer">
        <button
          className="te-nav-button"
          disabled={stage === 0}
          onClick={() => goTo(stage - 1)}
        >
          ← Previous
        </button>
        <span>
          {stages[stage]} · {stage + 1} of 6
        </span>
        <button
          className="te-nav-button te-next-button"
          disabled={stage === 5}
          onClick={() => goTo(stage + 1)}
        >
          Next discovery →
        </button>
      </footer>
    </div>
  );
}
