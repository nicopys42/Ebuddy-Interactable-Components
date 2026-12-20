
import React, { useEffect, useState } from "react";
import "./Chapter6Conclusion.css";

const journeyStops = [
  {
    name: "Andaman Islands",
    subtitle: "A world beneath the waves",
    description:
      "Coral reefs create colourful underwater habitats. They provide homes for many sea creatures.",
    fact: "Coral reefs are living structures formed by tiny coral animals.",
    scene: "ocean",
    challenge: "Help protect the coral reef.",
    choices: [
      { text: "Avoid damaging coral", correct: true },
      { text: "Throw plastic into the sea", correct: false },
      { text: "Break coral for decoration", correct: false },
    ],
    response:
      "Excellent! Protecting coral keeps underwater habitats safe.",
  },
  {
    name: "Living Root Bridges",
    subtitle: "Nature and people working together",
    description:
      "In the Northeast, people guide the roots of living trees across streams to create strong bridges.",
    fact: "These bridges grow stronger as their roots become thicker.",
    scene: "bridge",
    challenge: "Choose how to care for a living root bridge.",
    choices: [
      { text: "Protect the trees and roots", correct: true },
      { text: "Cut the supporting roots", correct: false },
      { text: "Damage the surrounding plants", correct: false },
    ],
    response:
      "That's right! Living bridges need healthy trees and careful maintenance.",
  },
  {
    name: "Western Ghats",
    subtitle: "Spice-filled forests",
    description:
      "The Western Ghats are known for rich forests, diverse wildlife, useful plants and rivers.",
    fact: "The region has more than 50 protected areas.",
    scene: "forest",
    challenge: "Help keep the forest healthy.",
    choices: [
      { text: "Protect plants and wildlife", correct: true },
      { text: "Harm animals and their habitats", correct: false },
      { text: "Cut trees without care", correct: false },
    ],
    response:
      "Wonderful! Healthy forests support plants, animals and people.",
  },
  {
    name: "Kanyakumari",
    subtitle: "Where three seas meet",
    description:
      "Kanyakumari is the southernmost point of mainland India, where three seas meet.",
    fact: "It is a special geographical landmark of our country.",
    scene: "coast",
    challenge: "Choose how to care for the coastline.",
    choices: [
      { text: "Keep beaches and water clean", correct: true },
      { text: "Leave waste on the beach", correct: false },
      { text: "Pollute the water", correct: false },
    ],
    response:
      "Great choice! Clean coastlines help protect marine life and people.",
  },
];

const finalChoices = [
  {
    title: "Learn",
    description: "Discover the special features of different places.",
    detail: "Learning helps us understand why each region is important.",
  },
  {
    title: "Respect",
    description: "Respect different people, cultures and ways of life.",
    detail: "Every region has its own stories, traditions and knowledge.",
  },
  {
    title: "Protect",
    description: "Care for nature, wildlife, forests, rivers and seas.",
    detail: "Our actions today help preserve these wonders for the future.",
  },
];

export default function Chapter6Conclusion() {
  const [stage, setStage] = useState("intro");
  const [stopIndex, setStopIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [completedStops, setCompletedStops] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [reflection, setReflection] = useState("");
  const [visitedPlace, setVisitedPlace] = useState("");
  const [pledges, setPledges] = useState([]);
  const [showFact, setShowFact] = useState(false);

  const currentStop = journeyStops[stopIndex];
  const isQuestionStage = stage === "challenge";
  const timerActive = stage === "intro" || stage === "explore" || stage === "transition";

  useEffect(() => {
    if (!timerActive) return;

    if (timeLeft <= 0) {
      if (stage === "intro") {
        setStage("explore");
        setTimeLeft(18);
      } else if (stage === "explore") {
        setStage("challenge");
        setTimeLeft(0);
      } else if (stage === "transition") {
        if (stopIndex < journeyStops.length - 1) {
          setStopIndex((prev) => prev + 1);
          setStage("explore");
          setTimeLeft(18);
        } else {
          setStage("reflection");
        }
      }
      return;
    }

    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timerActive, timeLeft, stage, stopIndex]);

  const startJourney = () => {
    setStage("explore");
    setTimeLeft(18);
  };

  const startChallenge = () => {
    setStage("challenge");
    setTimeLeft(0);
    setSelectedChoice(null);
  };

  const answerChallenge = (choice, index) => {
    if (selectedChoice !== null) return;

    setSelectedChoice(index);

    if (choice.correct) {
      setScore((prev) => prev + 1);
      setCompletedStops((prev) => [...prev, stopIndex]);
    }

    // The timer stays paused while the learner considers the answer.
  };

  const continueJourney = () => {
    if (stopIndex < journeyStops.length - 1) {
      setStage("transition");
      setTimeLeft(5);
    } else {
      setStage("reflection");
    }
  };

  const togglePledge = (item) => {
    setPledges((prev) =>
      prev.includes(item)
        ? prev.filter((p) => p !== item)
        : [...prev, item]
    );
  };

  const finishChapter = () => setStage("complete");

  return (
    <section className="c6-ending">
      <div className="c6-ending-header">
        <div>
          <span className="c6-kicker">CHAPTER 6 · FINAL ADVENTURE</span>
          <h2>The Great India Explorer Challenge</h2>
          <p>One country. Many wonders. One shared responsibility.</p>
        </div>
        <div className="c6-progress">
          <span>{completedStops.length}/4 places protected</span>
          <div className="c6-progress-track">
            <div
              style={{ width: `${(completedStops.length / 4) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {stage === "intro" && (
        <div className="c6-intro">
          <div className="c6-intro-art">
            <div className="c6-intro-sun" />
            <div className="c6-intro-mountain mountain-one" />
            <div className="c6-intro-mountain mountain-two" />
            <div className="c6-intro-river" />
            <div className="c6-intro-traveller" />
            <div className="c6-intro-cloud cloud-one" />
            <div className="c6-intro-cloud cloud-two" />
          </div>
          <div className="c6-intro-copy">
            <span className="c6-pill">YOUR FINAL MISSION</span>
            <h3>Shanti's journey is almost complete!</h3>
            <p>
              Travel through four special places. Discover what makes each
              one unique and make choices that help protect India's natural
              wonders.
            </p>
            <div className="c6-mission-list">
              <span>01 · Explore each destination</span>
              <span>02 · Complete its protection challenge</span>
              <span>03 · Make your Explorer Promise</span>
            </div>
            <button className="c6-primary-btn" onClick={startJourney}>
              Begin the journey <span>→</span>
            </button>
          </div>
        </div>
      )}

      {(stage === "explore" ||
        stage === "challenge" ||
        stage === "transition") && (
        <>
          <div className="c6-game-topline">
            <span>DESTINATION {stopIndex + 1} OF 4</span>
            {timerActive && (
              <span className="c6-timer">Next stage in {timeLeft}s</span>
            )}
            {isQuestionStage && (
              <span className="c6-paused">Timer paused · Your turn</span>
            )}
          </div>

          <div className={`c6-destination-scene scene-${currentStop.scene}`}>
            <div className="c6-scene-sun" />
            <div className="c6-scene-cloud cloud-a" />
            <div className="c6-scene-cloud cloud-b" />
            <div className="c6-scene-land" />
            <div className="c6-scene-detail">
              {currentStop.scene === "ocean" && (
                <>
                  <div className="c6-ocean-wave wave-a" />
                  <div className="c6-ocean-wave wave-b" />
                  <div className="c6-coral coral-a" />
                  <div className="c6-coral coral-b" />
                  <div className="c6-fish fish-a" />
                  <div className="c6-fish fish-b" />
                </>
              )}
              {currentStop.scene === "bridge" && (
                <>
                  <div className="c6-bridge-tree tree-a" />
                  <div className="c6-bridge-tree tree-b" />
                  <div className="c6-root-bridge" />
                  <div className="c6-bridge-water" />
                </>
              )}
              {currentStop.scene === "forest" && (
                <>
                  <div className="c6-forest-tree forest-a" />
                  <div className="c6-forest-tree forest-b" />
                  <div className="c6-forest-tree forest-c" />
                  <div className="c6-forest-ground" />
                </>
              )}
              {currentStop.scene === "coast" && (
                <>
                  <div className="c6-coast-sea sea-a" />
                  <div className="c6-coast-sea sea-b" />
                  <div className="c6-coast-shore" />
                  <div className="c6-coast-sail" />
                </>
              )}
            </div>
            <div className="c6-scene-label">{currentStop.name}</div>
          </div>

          {stage === "explore" && (
            <div className="c6-stop-content">
              <span className="c6-pill">EXPLORE THE PLACE</span>
              <h3>{currentStop.subtitle}</h3>
              <p>{currentStop.description}</p>
              <button
                className="c6-fact-button"
                onClick={() => setShowFact((prev) => !prev)}
              >
                {showFact ? "Hide discovery" : "Discover a special fact"}
              </button>
              {showFact && (
                <div className="c6-fact-panel">{currentStop.fact}</div>
              )}
              <button className="c6-primary-btn" onClick={startChallenge}>
                Take the protection challenge <span>→</span>
              </button>
            </div>
          )}

          {stage === "challenge" && (
            <div className="c6-stop-content c6-challenge">
              <span className="c6-pill">PROTECT THIS PLACE</span>
              <h3>{currentStop.challenge}</h3>
              <p>Choose the action that will help this place.</p>
              <div className="c6-choice-grid">
                {currentStop.choices.map((choice, index) => (
                  <button
                    key={choice.text}
                    className={`c6-choice ${
                      selectedChoice === index
                        ? choice.correct
                          ? "choice-correct"
                          : "choice-wrong"
                        : ""
                    }`}
                    disabled={selectedChoice !== null}
                    onClick={() => answerChallenge(choice, index)}
                  >
                    <span className="c6-choice-number">0{index + 1}</span>
                    {choice.text}
                  </button>
                ))}
              </div>

              {selectedChoice !== null && (
                <div
                  className={`c6-answer-feedback ${
                    currentStop.choices[selectedChoice].correct
                      ? "feedback-good"
                      : "feedback-try"
                  }`}
                >
                  <strong>
                    {currentStop.choices[selectedChoice].correct
                      ? "Well done, Explorer!"
                      : "Let's think again!"}
                  </strong>
                  <p>
                    {currentStop.choices[selectedChoice].correct
                      ? currentStop.response
                      : "Try another action. Think about how people and nature depend on each other."}
                  </p>
                  {!currentStop.choices[selectedChoice].correct && (
                    <button
                      onClick={() => setSelectedChoice(null)}
                      className="c6-retry-btn"
                    >
                      Try again
                    </button>
                  )}
                  {currentStop.choices[selectedChoice].correct && (
                    <button
                      onClick={continueJourney}
                      className="c6-primary-btn"
                    >
                      Continue journey <span>→</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {stage === "transition" && (
            <div className="c6-transition">
              <span className="c6-pill">DESTINATION PROTECTED</span>
              <h3>Another wonder awaits!</h3>
              <p>Get ready to continue Shanti's journey.</p>
            </div>
          )}
        </>
      )}

      {stage === "reflection" && (
        <div className="c6-reflection">
          <span className="c6-pill">THE JOURNEY HOME</span>
          <h3>Every place has a story. What will you remember?</h3>
          <p>
            Think about Shanti's journey and share your own thoughts.
          </p>

          <div className="c6-reflection-grid">
            <label>
              Which place would you most like to visit?
              <select
                value={visitedPlace}
                onChange={(e) => setVisitedPlace(e.target.value)}
              >
                <option value="">Choose a destination</option>
                {journeyStops.map((stop) => (
                  <option key={stop.name}>{stop.name}</option>
                ))}
              </select>
            </label>
            <label>
              What surprised you most about the journey?
              <textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Write your thoughts here..."
                rows={3}
              />
            </label>
          </div>

          <h4>Make your Explorer Promise</h4>
          <p className="c6-promise-intro">
            What can we do to keep India's wonders safe?
          </p>
          <div className="c6-pledge-list">
            {finalChoices.map((item) => (
              <button
                key={item.title}
                className={`c6-pledge ${
                  pledges.includes(item.title) ? "pledge-selected" : ""
                }`}
                onClick={() => togglePledge(item.title)}
              >
                <span className="c6-pledge-check">
                  {pledges.includes(item.title) ? "✓" : ""}
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
              </button>
            ))}
          </div>

          <button
            className="c6-primary-btn"
            disabled={!visitedPlace || !reflection.trim() || pledges.length === 0}
            onClick={finishChapter}
          >
            Complete my journey <span>→</span>
          </button>
        </div>
      )}

      {stage === "complete" && (
        <div className="c6-complete">
          <div className="c6-complete-sun" />
          <div className="c6-complete-landscape">
            <div className="c6-complete-mountain" />
            <div className="c6-complete-river" />
          </div>
          <span className="c6-pill">CHAPTER 6 COMPLETED</span>
          <h3>India's wonders are in our hands!</h3>
          <p>
            From coral reefs to living root bridges, from forests to the
            meeting of three seas — every place has something special to
            teach us.
          </p>
          <div className="c6-score-panel">
            <div>
              <strong>{score}/4</strong>
              <span>Challenges completed</span>
            </div>
            <div>
              <strong>{pledges.length}/3</strong>
              <span>Explorer promises</span>
            </div>
          </div>
          <div className="c6-final-message">
            <strong>Learn. Respect. Protect.</strong>
            <p>
              Our country is rich, beautiful and connected. Let us care for
              the land we call home.
            </p>
          </div>
          <div className="c6-completion-actions">
            <button
              className="c6-primary-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Back to top ↑
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
