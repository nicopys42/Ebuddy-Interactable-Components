import React, { useEffect, useState } from "react";
import "./GreeneryAroundUs.css";

const natureStages = [
  {
    title: "A tree is a living home",
    text: "Look closely! A tree is not just a plant. Many living beings find a home in and around it.",
    fact: "Birds, insects and other living beings depend on trees.",
  },
  {
    title: "A breath of fresh air",
    text: "Trees help keep the air clean. They are important for healthy surroundings.",
    fact: "Trees help keep the air clean.",
  },
  {
    title: "A cool, shady place",
    text: "The branches and leaves make shade. A shady place can feel cooler than a place under the hot Sun.",
    fact: "Trees provide shade and help keep surroundings cool.",
  },
  {
    title: "Food for little visitors",
    text: "Trees and plants provide food for birds and insects. Watch carefully and you may spot many visitors!",
    fact: "Plants and trees provide food for birds and insects.",
  },
];

const ecosystemCards = [
  {
    id: "bird",
    title: "Birds",
    description: "Birds can rest, nest and find food around trees.",
    kind: "bird",
  },
  {
    id: "butterfly",
    title: "Butterflies",
    description: "Butterflies visit flowers and feed on nectar.",
    kind: "butterfly",
  },
  {
    id: "bee",
    title: "Bees",
    description: "Bees visit flowers to collect nectar and pollen.",
    kind: "bee",
  },
  {
    id: "squirrel",
    title: "Squirrels",
    description: "Squirrels can climb and find shelter in trees.",
    kind: "squirrel",
  },
];

const gardenPlants = [
  {
    id: "flower",
    name: "Flowering plants",
    role: "Flowers can provide nectar for butterflies.",
    x: 18,
    y: 65,
  },
  {
    id: "shrub",
    name: "Flowering shrubs",
    role: "Shrubs add more places for visiting insects.",
    x: 42,
    y: 55,
  },
  {
    id: "tree",
    name: "A shady tree",
    role: "Trees provide shade and homes for living beings.",
    x: 72,
    y: 34,
  },
  {
    id: "water",
    name: "A shallow water spot",
    role: "A safe, shallow water source can help visiting creatures.",
    x: 83,
    y: 78,
  },
];

const quizCards = [
  {
    question: "What do trees provide for birds and insects?",
    options: ["Food and shelter", "Television", "Plastic toys"],
    answer: 0,
    explain: "Trees and plants provide food and homes for many living beings.",
  },
  {
    question: "What do the leaves and branches provide?",
    options: ["More noise", "Shade", "Smoke"],
    answer: 1,
    explain: "The branches and leaves create shade.",
  },
  {
    question: "How do trees help our surroundings?",
    options: [
      "Make the air dirty",
      "Make everything hotter",
      "Help keep the air clean and surroundings cool",
    ],
    answer: 2,
    explain:
      "Trees help keep air clean and provide shade that helps surroundings stay cool.",
  },
];

function NatureCreature({ type, className = "" }) {
  if (type === "bird") {
    return (
      <svg
        className={`gau-creature ${className}`}
        viewBox="0 0 100 75"
        aria-hidden="true"
      >
        <path
          d="M16 42 Q35 8 64 31 Q76 42 88 26 Q82 57 52 57 Q29 58 16 42Z"
          fill="#e4a45f"
        />
        <path d="M41 37 Q58 18 70 39 Q59 55 41 37Z" fill="#bf754f" />
        <circle cx="69" cy="29" r="3" fill="#273f4b" />
        <path d="M80 33 L98 38 L81 42Z" fill="#d88b46" />
        <path d="M23 43 Q8 32 4 19 Q30 24 39 38Z" fill="#cf8554" />
        <path
          d="M49 56 L47 67 M62 55 L63 67"
          stroke="#8c654b"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === "butterfly") {
    return (
      <svg
        className={`gau-creature ${className}`}
        viewBox="0 0 100 90"
        aria-hidden="true"
      >
        <g className="gau-butterfly-wings">
          <path
            d="M48 42 Q5 -4 7 35 Q12 59 48 53Z"
            fill="#e6a2c8"
            stroke="#bd77a6"
            strokeWidth="2"
          />
          <path
            d="M52 42 Q95 -4 93 35 Q88 59 52 53Z"
            fill="#edc477"
            stroke="#c89b55"
            strokeWidth="2"
          />
          <path
            d="M48 51 Q14 51 22 79 Q42 80 49 57Z"
            fill="#8dc5b2"
            stroke="#5c9d89"
            strokeWidth="2"
          />
          <path
            d="M52 51 Q86 51 78 79 Q58 80 51 57Z"
            fill="#9cb4e0"
            stroke="#718fc2"
            strokeWidth="2"
          />
        </g>
        <path
          d="M50 36 L50 66"
          stroke="#4c5261"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M49 37 Q38 20 32 24 M51 37 Q62 20 68 24"
          fill="none"
          stroke="#4c5261"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === "bee") {
    return (
      <svg
        className={`gau-creature ${className}`}
        viewBox="0 0 100 75"
        aria-hidden="true"
      >
        <ellipse cx="50" cy="43" rx="24" ry="17" fill="#f2c34f" />
        <path
          d="M39 28 L39 58 M54 27 L54 59 M68 33 L68 53"
          stroke="#4c4b43"
          strokeWidth="7"
        />
        <ellipse cx="39" cy="20" rx="12" ry="8" fill="#fff" opacity=".8" />
        <ellipse cx="58" cy="18" rx="12" ry="8" fill="#fff" opacity=".8" />
        <circle cx="77" cy="41" r="2.5" fill="#273f4b" />
        <path d="M27 41 L16 36 L25 48Z" fill="#4c4b43" />
      </svg>
    );
  }

  return (
    <svg
      className={`gau-creature ${className}`}
      viewBox="0 0 100 80"
      aria-hidden="true"
    >
      <ellipse cx="49" cy="49" rx="29" ry="19" fill="#bd8055" />
      <circle cx="73" cy="34" r="14" fill="#d79c69" />
      <circle cx="67" cy="19" r="8" fill="#d79c69" />
      <circle cx="79" cy="19" r="8" fill="#d79c69" />
      <circle cx="78" cy="32" r="2.5" fill="#273f4b" />
      <path
        d="M21 46 Q0 34 13 19 Q27 8 31 30"
        fill="none"
        stroke="#a36e50"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M34 61 L31 72 M61 61 L63 72"
        stroke="#80583e"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GreeneryAroundUs() {
  const [activeTab, setActiveTab] = useState("forest");
  const [natureStage, setNatureStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [selectedCreature, setSelectedCreature] = useState("bird");
  const [gardenItems, setGardenItems] = useState([]);
  const [gardenChecked, setGardenChecked] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // Automatic nature story.
  useEffect(() => {
    if (activeTab !== "forest" || !autoPlay) return undefined;

    const interval = window.setInterval(() => {
      setNatureStage((current) => {
        if (current >= natureStages.length - 1) {
          setAutoPlay(false);
          return current;
        }
        return current + 1;
      });
    }, 6500);

    return () => window.clearInterval(interval);
  }, [activeTab, autoPlay]);

  // Automatic quiz transition after feedback.
  useEffect(() => {
    if (quizAnswer === null || quizDone) return undefined;

    const timeout = window.setTimeout(() => {
      if (quizIndex === quizCards.length - 1) {
        setQuizDone(true);
      } else {
        setQuizIndex((current) => current + 1);
        setQuizAnswer(null);
      }
    }, 2600);

    return () => window.clearTimeout(timeout);
  }, [quizAnswer, quizDone, quizIndex]);

  const currentQuiz = quizCards[quizIndex];
  const correctCount = gardenItems.length;

  function chooseQuizAnswer(index) {
    if (quizAnswer !== null) return;
    setQuizAnswer(index);
    if (index === currentQuiz.answer) {
      setQuizScore((score) => score + 1);
    }
  }

  function toggleGardenItem(id) {
    setGardenItems((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
    setGardenChecked(false);
  }

  function restartQuiz() {
    setQuizIndex(0);
    setQuizAnswer(null);
    setQuizScore(0);
    setQuizDone(false);
  }

  return (
    <div className="gau">
      <header className="gau-hero">
        <div className="gau-hero-copy">
          <span className="gau-eyebrow">CHAPTER 4 · TOPIC 5</span>
          <h1>
            Greenery
            <br />
            Around Us
          </h1>
          <h2>Discover the Secret Life of Trees</h2>
          <p>
            Step into a little green world! Meet the creatures that depend on
            trees, discover why shade matters, and design a garden full of
            butterflies.
          </p>
          <button
            className="gau-hero-button"
            onClick={() => setActiveTab("forest")}
          >
            Start nature adventure <span>→</span>
          </button>
          <div className="gau-hero-points">
            <span>
              <i /> Tree explorer
            </span>
            <span>
              <i /> Shade experiment
            </span>
            <span>
              <i /> Garden builder
            </span>
          </div>
        </div>

        <div className="gau-hero-scene" aria-hidden="true">
          <div className="gau-hero-sun" />
          <div className="gau-hero-cloud cloud-one" />
          <div className="gau-hero-cloud cloud-two" />
          <div className="gau-hero-hill hill-back" />
          <div className="gau-hero-hill hill-front" />
          <div className="gau-hero-tree">
            <div className="gau-trunk" />
            <div className="gau-canopy canopy-one" />
            <div className="gau-canopy canopy-two" />
            <div className="gau-canopy canopy-three" />
            <div className="gau-canopy canopy-four" />
            <div className="gau-tree-hole" />
          </div>
          <NatureCreature type="bird" className="gau-hero-bird" />
          <NatureCreature type="butterfly" className="gau-hero-butterfly" />
          <div className="gau-grass" />
          <div className="gau-hero-flower flower-one" />
          <div className="gau-hero-flower flower-two" />
        </div>
      </header>

      <nav className="gau-tabs">
        <button
          className={activeTab === "forest" ? "active" : ""}
          onClick={() => setActiveTab("forest")}
        >
          <span>01</span> Tree Explorer
        </button>
        <button
          className={activeTab === "experiment" ? "active" : ""}
          onClick={() => setActiveTab("experiment")}
        >
          <span>02</span> Shade Lab
        </button>
        <button
          className={activeTab === "garden" ? "active" : ""}
          onClick={() => setActiveTab("garden")}
        >
          <span>03</span> Butterfly Garden
        </button>
        <button
          className={activeTab === "challenge" ? "active" : ""}
          onClick={() => setActiveTab("challenge")}
        >
          <span>04</span> Nature Challenge
        </button>
      </nav>

      {activeTab === "forest" && (
        <section className="gau-forest">
          <div className="gau-section-heading">
            <span className="gau-kicker">DISCOVER THE WORLD OF TREES</span>
            <h2>One tree. So many little lives.</h2>
            <p>
              Watch the tree come alive. Each scene explains one important way
              trees help living beings and our surroundings.
            </p>
          </div>

          <div className="gau-forest-card">
            <div className="gau-forest-visual">
              <div className="gau-forest-sun" />
              <div className="gau-forest-tree">
                <div className="gau-forest-trunk" />
                <div className="gau-forest-canopy canopy-a" />
                <div className="gau-forest-canopy canopy-b" />
                <div className="gau-forest-canopy canopy-c" />
                <div className="gau-forest-canopy canopy-d" />
                <div className="gau-forest-branch branch-a" />
                <div className="gau-forest-branch branch-b" />
                <div className="gau-forest-hole" />
              </div>
              <NatureCreature
                type="bird"
                className={`gau-forest-bird ${natureStage >= 0 ? "show" : ""}`}
              />
              <NatureCreature
                type="butterfly"
                className={`gau-forest-butterfly ${natureStage >= 3 ? "show" : ""}`}
              />
              <NatureCreature
                type="bee"
                className={`gau-forest-bee ${natureStage >= 3 ? "show" : ""}`}
              />
              <NatureCreature
                type="squirrel"
                className={`gau-forest-squirrel ${natureStage >= 0 ? "show" : ""}`}
              />
              <div className="gau-forest-shade" />
              <div className="gau-forest-ground" />
              <span className="gau-scene-tag">A TREE IS A LIVING HOME</span>
            </div>

            <div className="gau-forest-content">
              <div className="gau-story-progress">
                {natureStages.map((item, index) => (
                  <button
                    key={item.title}
                    className={
                      index === natureStage
                        ? "current"
                        : index < natureStage
                          ? "done"
                          : ""
                    }
                    onClick={() => {
                      setNatureStage(index);
                      setAutoPlay(false);
                    }}
                    aria-label={`Show nature stage ${index + 1}`}
                  />
                ))}
              </div>
              <span className="gau-kicker">
                NATURE DISCOVERY {natureStage + 1}/4
              </span>
              <h3>{natureStages[natureStage].title}</h3>
              <p>{natureStages[natureStage].text}</p>
              <div className="gau-nature-fact">
                <span>✦</span>
                <strong>{natureStages[natureStage].fact}</strong>
              </div>
              <div className="gau-story-controls">
                <button
                  className="gau-soft-button"
                  onClick={() => {
                    setNatureStage(0);
                    setAutoPlay(true);
                  }}
                >
                  Replay ↺
                </button>
                <button
                  className="gau-main-button"
                  onClick={() => setAutoPlay((value) => !value)}
                >
                  {autoPlay ? "Ⅱ Pause" : "▶ Auto play"}
                </button>
                <button
                  className="gau-next-button"
                  onClick={() => {
                    setNatureStage(
                      (value) => (value + 1) % natureStages.length,
                    );
                    setAutoPlay(false);
                  }}
                >
                  Next →
                </button>
              </div>
              <small className="gau-auto-hint">
                {autoPlay
                  ? "The next nature scene appears automatically."
                  : "Paused. You can continue whenever you are ready."}
              </small>
            </div>
          </div>

          <div className="gau-benefit-grid">
            <div>
              <span className="benefit-icon air-icon">
                <i />
              </span>
              <strong>Cleaner air</strong>
              <small>Trees help keep the air clean.</small>
            </div>
            <div>
              <span className="benefit-icon shade-icon">
                <i />
              </span>
              <strong>Cool shade</strong>
              <small>Leaves and branches provide shade.</small>
            </div>
            <div>
              <span className="benefit-icon food-icon">
                <i />
              </span>
              <strong>Food</strong>
              <small>
                Trees and plants provide food for birds and insects.
              </small>
            </div>
            <div>
              <span className="benefit-icon home-icon">
                <i />
              </span>
              <strong>Living homes</strong>
              <small>Many living beings make their homes around trees.</small>
            </div>
          </div>

          <div className="gau-creature-explorer">
            <div className="gau-creature-heading">
              <span className="gau-kicker">WHO LIVES AROUND TREES?</span>
              <h3>Meet the little visitors</h3>
              <p>Choose a visitor to discover how it uses the green world.</p>
            </div>
            <div className="gau-creature-buttons">
              {ecosystemCards.map((creature) => (
                <button
                  key={creature.id}
                  className={selectedCreature === creature.id ? "active" : ""}
                  onClick={() => setSelectedCreature(creature.id)}
                >
                  <NatureCreature type={creature.kind} />
                  <strong>{creature.title}</strong>
                </button>
              ))}
            </div>
            <div className="gau-creature-detail">
              <NatureCreature
                type={
                  ecosystemCards.find((item) => item.id === selectedCreature)
                    .kind
                }
              />
              <p>
                {
                  ecosystemCards.find((item) => item.id === selectedCreature)
                    .description
                }
              </p>
            </div>
          </div>

          <div className="gau-observation-note">
            <span>FIELD EXPLORER TASK</span>
            <p>
              When you visit your school garden, look at the trees. Try to
              identify their names. Notice which birds and insects you see near
              the plants and trees.
            </p>
          </div>
        </section>
      )}

      {activeTab === "experiment" && <ShadeExperiment />}

      {activeTab === "garden" && (
        <section className="gau-garden">
          <div className="gau-section-heading">
            <span className="gau-kicker">ACTIVITY 5 · PART 2</span>
            <h2>Build a butterfly garden</h2>
            <p>
              The textbook asks us to find plants and trees that attract birds
              and butterflies, and try to create a butterfly garden in our
              school.
            </p>
          </div>

          <div className="gau-garden-layout">
            <div className="gau-garden-scene">
              <div className="gau-garden-sun" />
              <div className="gau-garden-cloud" />
              <div className="gau-garden-tree">
                <div />
                <i />
                <b />
              </div>
              <div className="gau-garden-bed">
                {gardenItems.includes("flower") && (
                  <div className="garden-flower flower-a">
                    <i />
                    <b />
                  </div>
                )}
                {gardenItems.includes("shrub") && (
                  <div className="garden-shrub">
                    <i />
                    <b />
                    <span />
                  </div>
                )}
                {gardenItems.includes("tree") && (
                  <div className="garden-small-tree">
                    <i />
                    <b />
                  </div>
                )}
                {gardenItems.includes("water") && (
                  <div className="garden-water-bowl">
                    <i />
                  </div>
                )}
                <div className="gau-garden-soil" />
              </div>
              {gardenItems.length > 0 && (
                <>
                  <NatureCreature
                    type="butterfly"
                    className="gau-garden-butterfly"
                  />
                  <NatureCreature type="bee" className="gau-garden-bee" />
                </>
              )}
              <span className="gau-garden-scene-label">YOUR SCHOOL GARDEN</span>
            </div>

            <div className="gau-garden-controls">
              <span className="gau-kicker">GARDEN DESIGNER</span>
              <h3>Choose what to add</h3>
              <p>Tap a garden feature to add or remove it from your design.</p>
              {gardenPlants.map((plant) => (
                <button
                  key={plant.id}
                  className={`gau-garden-option ${gardenItems.includes(plant.id) ? "selected" : ""}`}
                  onClick={() => toggleGardenItem(plant.id)}
                >
                  <span>{gardenItems.includes(plant.id) ? "✓" : "+"}</span>
                  <div>
                    <strong>{plant.name}</strong>
                    <small>{plant.role}</small>
                  </div>
                </button>
              ))}
              <div className="gau-garden-progress">
                <div>
                  <span
                    style={{
                      width: `${(gardenItems.length / gardenPlants.length) * 100}%`,
                    }}
                  />
                </div>
                <small>
                  {gardenItems.length} of {gardenPlants.length} features added
                </small>
              </div>
              <button
                className="gau-main-button gau-garden-check"
                onClick={() => setGardenChecked(true)}
              >
                Check my garden
              </button>
              {gardenChecked && (
                <div className="gau-garden-feedback">
                  {gardenItems.length === 0
                    ? "Let's add some plants and trees to begin your garden!"
                    : gardenItems.length < 3
                      ? "Nice beginning! Add more features to make your garden greener."
                      : "Wonderful garden! You have created a green space that can welcome butterflies and other living beings."}
                </div>
              )}
            </div>
          </div>

          <div className="gau-garden-reminder">
            <strong>Plan with your teacher</strong>
            <p>
              Find out which local trees and plants attract birds and
              butterflies. With your teacher's help, choose suitable plants and
              create a butterfly garden in your school.
            </p>
          </div>
        </section>
      )}

      {activeTab === "challenge" && (
        <section className="gau-challenge">
          <div className="gau-section-heading">
            <span className="gau-kicker">NATURE KNOWLEDGE CHECK</span>
            <h2>Can you be a tree champion?</h2>
            <p>
              Three quick challenges. Choose an answer and the next one will
              appear automatically.
            </p>
          </div>

          {!quizDone ? (
            <div className="gau-quiz-card">
              <div className="gau-quiz-top">
                <span>
                  CHALLENGE {quizIndex + 1} OF {quizCards.length}
                </span>
                <div>
                  {quizCards.map((item, index) => (
                    <i
                      key={item.question}
                      className={
                        index < quizIndex
                          ? "done"
                          : index === quizIndex
                            ? "current"
                            : ""
                      }
                    />
                  ))}
                </div>
              </div>
              <div className="gau-quiz-art">
                <div className="gau-quiz-tree">
                  <i />
                  <b />
                  <span />
                </div>
                <NatureCreature type={quizIndex === 1 ? "butterfly" : "bird"} />
              </div>
              <h3>{currentQuiz.question}</h3>
              <div className="gau-quiz-options">
                {currentQuiz.options.map((option, index) => (
                  <button
                    key={option}
                    disabled={quizAnswer !== null}
                    className={
                      quizAnswer === index
                        ? index === currentQuiz.answer
                          ? "correct"
                          : "wrong"
                        : ""
                    }
                    onClick={() => chooseQuizAnswer(index)}
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    {option}
                  </button>
                ))}
              </div>
              {quizAnswer !== null && (
                <div
                  className={`gau-quiz-feedback ${quizAnswer === currentQuiz.answer ? "correct" : "wrong"}`}
                >
                  <strong>
                    {quizAnswer === currentQuiz.answer
                      ? "Well done!"
                      : "Good try! Let's learn."}
                  </strong>
                  <p>{currentQuiz.explain}</p>
                  <small>Next challenge appears automatically…</small>
                </div>
              )}
            </div>
          ) : (
            <div className="gau-quiz-complete">
              <div className="gau-quiz-medal">✦</div>
              <span className="gau-kicker">NATURE CHAMPION</span>
              <h3>You completed the tree challenge!</h3>
              <strong>
                {quizScore} / {quizCards.length}
              </strong>
              <p>
                Keep noticing the trees, birds, insects and plants around your
                school. Nature has so much to teach us!
              </p>
              <button className="gau-main-button" onClick={restartQuiz}>
                Play again ↺
              </button>
            </div>
          )}
        </section>
      )}

      <footer className="gau-footer">
        <div className="gau-footer-leaf">✦</div>
        <div>
          <strong>Protect the green. Protect the living.</strong>
          <p>Look closely. Learn from nature. Grow a greener school.</p>
        </div>
        <button
          onClick={() => {
            setActiveTab("forest");
            setNatureStage(0);
            setAutoPlay(true);
          }}
        >
          Replay adventure ↺
        </button>
      </footer>
    </div>
  );
}

function ShadeExperiment() {
  const [phase, setPhase] = useState("intro");
  const [elapsed, setElapsed] = useState(0);
  const [startTree, setStartTree] = useState("25");
  const [startSun, setStartSun] = useState("25");
  const [endTree, setEndTree] = useState("");
  const [endSun, setEndSun] = useState("");
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    if (phase !== "waiting" || demo) return undefined;
    const interval = window.setInterval(() => {
      setElapsed((value) => {
        if (value >= 3600) {
          setPhase("record");
          return 3600;
        }
        return value + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, demo]);

  useEffect(() => {
    if (phase !== "waiting" || !demo) return undefined;
    const interval = window.setInterval(() => {
      setElapsed((value) => {
        if (value >= 60) {
          setPhase("record");
          return 60;
        }
        return value + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, demo]);

  const remaining = demo
    ? Math.max(0, 60 - elapsed)
    : Math.max(0, 3600 - elapsed);
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const progress = demo ? (elapsed / 60) * 100 : (elapsed / 3600) * 100;

  function beginExperiment(isDemo = false) {
    setDemo(isDemo);
    setElapsed(0);
    setEndTree("");
    setEndSun("");
    setPhase("waiting");
  }

  function resetExperiment() {
    setPhase("intro");
    setElapsed(0);
    setDemo(false);
    setEndTree("");
    setEndSun("");
  }

  return (
    <section className="gau-experiment">
      <div className="gau-section-heading">
        <span className="gau-kicker">TEXTBOOK ACTIVITY 5 · PART 1</span>
        <h2>Does shade make a difference?</h2>
        <p>
          Let's compare two glasses of water: one under a tree and one under the
          Sun. Follow the steps with your teacher.
        </p>
      </div>

      <div className="gau-experiment-steps">
        <div>
          <b>01</b>
          <strong>Measure</strong>
          <small>Measure both glasses using a thermometer.</small>
        </div>
        <div>
          <b>02</b>
          <strong>Wait one hour</strong>
          <small>Keep one under a tree and one under the Sun.</small>
        </div>
        <div>
          <b>03</b>
          <strong>Measure again</strong>
          <small>Record both temperatures after one hour.</small>
        </div>
      </div>

      <div className="gau-lab-scene">
        <div className="gau-lab-sun" />
        <div className="gau-lab-tree">
          <div />
          <i />
          <b />
          <span />
          <div className="gau-lab-shadow" />
        </div>
        <div className="gau-lab-glass glass-shade">
          <div className="gau-lab-water" />
          <span>TREE SHADE</span>
          <i />
        </div>
        <div className="gau-lab-glass glass-sun">
          <div className="gau-lab-water" />
          <span>UNDER SUN</span>
          <i />
        </div>
        <div className="gau-lab-ground" />
        <div className="gau-lab-rays">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="gau-lab-caption">
          {phase === "waiting"
            ? demo
              ? "SIMULATED WAIT · 1 MINUTE"
              : "OBSERVATION IN PROGRESS · 1 HOUR"
            : phase === "record"
              ? "TIME TO RECORD YOUR READINGS"
              : "TWO GLASSES · TWO LOCATIONS"}
        </div>
      </div>

      {phase === "intro" && (
        <div className="gau-timer-panel">
          <div>
            <span className="gau-kicker">READY FOR THE EXPERIMENT?</span>
            <h3>Let's set up your shade test</h3>
            <p>
              Ask your teacher to help measure the starting temperatures. Keep
              one glass under a tree and the other under the Sun.
            </p>
          </div>
          <div className="gau-timer-buttons">
            <button
              className="gau-main-button"
              onClick={() => beginExperiment(false)}
            >
              Start 1-hour timer
            </button>
            <button
              className="gau-soft-button"
              onClick={() => beginExperiment(true)}
            >
              Try 1-minute demo
            </button>
          </div>
        </div>
      )}

      {phase === "waiting" && (
        <div className="gau-timer-panel active">
          <span className="gau-kicker">
            {demo ? "DEMONSTRATION TIMER" : "ONE-HOUR OBSERVATION TIMER"}
          </span>
          <div className="gau-countdown">
            {String(minutes).padStart(2, "0")}:
            {String(seconds).padStart(2, "0")}
          </div>
          <div className="gau-timer-track">
            <span style={{ width: `${progress}%` }} />
          </div>
          <p>
            {demo
              ? "This short demonstration shows how the timer works. It does not represent a real one-hour temperature change."
              : "Keep the glasses in their places. When the hour is complete, measure both temperatures again with your teacher."}
          </p>
          <button
            className="gau-soft-button"
            onClick={() => setPhase("record")}
          >
            Finish observation early
          </button>
        </div>
      )}

      {phase === "record" && (
        <div className="gau-record-panel">
          <span className="gau-kicker">ACTIVITY RECORD</span>
          <h3>Record your thermometer readings</h3>
          <p>Enter the temperatures your teacher helped you measure.</p>
          <div className="gau-record-grid">
            <div>
              <strong>Glass under the tree</strong>
              <label>Starting temperature (°C)</label>
              <input
                type="number"
                value={startTree}
                onChange={(e) => setStartTree(e.target.value)}
              />
              <label>One hour later (°C)</label>
              <input
                type="number"
                value={endTree}
                onChange={(e) => setEndTree(e.target.value)}
                placeholder="Enter reading"
              />
            </div>
            <div>
              <strong>Glass under the Sun</strong>
              <label>Starting temperature (°C)</label>
              <input
                type="number"
                value={startSun}
                onChange={(e) => setStartSun(e.target.value)}
              />
              <label>One hour later (°C)</label>
              <input
                type="number"
                value={endSun}
                onChange={(e) => setEndSun(e.target.value)}
                placeholder="Enter reading"
              />
            </div>
          </div>
          {endTree !== "" && endSun !== "" && (
            <div className="gau-observation-result">
              <strong>Your observations</strong>
              <p>
                Tree shade: {Number(endTree) - Number(startTree) > 0 ? "+" : ""}
                {Number(endTree) - Number(startTree)}°C change.
              </p>
              <p>
                Under the Sun:{" "}
                {Number(endSun) - Number(startSun) > 0 ? "+" : ""}
                {Number(endSun) - Number(startSun)}°C change.
              </p>
              <small>
                Compare your actual readings. Results can vary depending on the
                weather, location and experiment conditions.
              </small>
            </div>
          )}
          <button className="gau-main-button" onClick={resetExperiment}>
            Run experiment again ↺
          </button>
        </div>
      )}

      <div className="gau-experiment-note">
        <strong>Important experiment note</strong>
        <p>
          The textbook asks you to wait one full hour. The one-minute demo is
          only a timer demonstration. For the real activity, use a thermometer
          under your teacher's guidance and record actual readings.
        </p>
      </div>
    </section>
  );
}

export default GreeneryAroundUs;
