
import React, { useState } from "react";
import "./LetUsBeCool.css";

const coolingIdeas = [
  {
    id: "trees",
    title: "Plant trees",
    detail: "Trees give shade and help keep the surroundings cool.",
    icon: "tree",
    target: "yard",
  },
  {
    id: "breeze",
    title: "Let the breeze in",
    detail: "Open windows allow fresh air to move through a classroom.",
    icon: "window",
    target: "classroom",
  },
  {
    id: "roof",
    title: "Choose a white roof",
    detail: "A white roof reflects the Sun's heat instead of absorbing as much of it.",
    icon: "roof",
    target: "roof",
  },
  {
    id: "matka",
    title: "Use a clay pot",
    detail: "A matka can keep drinking water cool without electricity.",
    icon: "pot",
    target: "water",
  },
];

const buildChallenges = [
  {
    id: "yard",
    title: "The sunny schoolyard",
    prompt: "The playground has no shade. What could help?",
    choices: ["Plant trees", "Paint the ground black", "Close all windows"],
    answer: "Plant trees",
    explanation: "Trees provide shade and help keep the surroundings cool.",
  },
  {
    id: "classroom",
    title: "The stuffy classroom",
    prompt: "The classroom feels warm and has windows. What should we do?",
    choices: ["Block the windows", "Let the breeze in", "Paint the windows black"],
    answer: "Let the breeze in",
    explanation: "Windows let the breeze enter and help the classroom feel cooler.",
  },
  {
    id: "roof",
    title: "The hot school roof",
    prompt: "The school wants a roof that reflects more of the Sun's heat. Which colour?",
    choices: ["Black", "White", "Dark brown"],
    answer: "White",
    explanation: "A white roof reflects the Sun's heat. A black surface absorbs heat.",
  },
  {
    id: "water",
    title: "Drinking water corner",
    prompt: "The school wants cool drinking water without using electricity. What can help?",
    choices: ["A clay pot (matka)", "A black metal plate", "A paper fan"],
    answer: "A clay pot (matka)",
    explanation: "Clay pots are used to cool drinking water. They do not need electricity.",
  },
];

function LetUsBeCool() {
  const [activeTab, setActiveTab] = useState("architect");
  const [experimentStarted, setExperimentStarted] = useState(false);
  const [experimentRevealed, setExperimentRevealed] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState(0);
  const [challengeChoice, setChallengeChoice] = useState("");
  const [challengeFeedback, setChallengeFeedback] = useState("");
  const [completedChallenges, setCompletedChallenges] = useState([]);
  const [features, setFeatures] = useState([]);
  const [matkaPoured, setMatkaPoured] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  const currentChallenge = buildChallenges[selectedChallenge];
  const gameComplete = completedChallenges.length === buildChallenges.length;

  function toggleFeature(id) {
    setFeatures((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function checkChallenge() {
    if (!challengeChoice) {
      setChallengeFeedback("Choose an idea first!");
      return;
    }

    if (challengeChoice === currentChallenge.answer) {
      setChallengeFeedback("correct");
      setCompletedChallenges((current) =>
        current.includes(currentChallenge.id)
          ? current
          : [...current, currentChallenge.id]
      );
    } else {
      setChallengeFeedback("Try again! Think about what helps keep this place cool.");
    }
  }

  function nextChallenge() {
    setChallengeChoice("");
    setChallengeFeedback("");
    if (selectedChallenge < buildChallenges.length - 1) {
      setSelectedChallenge((value) => value + 1);
    } else {
      setShowCertificate(true);
    }
  }

  function restartExperiment() {
    setExperimentStarted(false);
    setExperimentRevealed(false);
  }

  return (
    <div className="cool">
      <header className="cool-hero">
        <div className="cool-hero-copy">
          <span className="cool-eyebrow">CHAPTER 4 · TOPIC 3</span>
          <h1>Let Us Be Cool!</h1>
          <h2>Become a Cool School Architect</h2>
          <p>
            The Sun can make places warm, but smart choices can help us stay
            cool. Explore, experiment and design a happier school!
          </p>
          <button className="cool-hero-cta" onClick={() => setActiveTab("architect")}>
            Start designing <span>↗</span>
          </button>
          <div className="cool-hero-facts">
            <span><i className="cool-dot sun-dot" /> Sun science</span>
            <span><i className="cool-dot breeze-dot" /> Cool ideas</span>
            <span><i className="cool-dot tree-dot" /> Hands-on fun</span>
          </div>
        </div>

        <div className="cool-hero-art" aria-hidden="true">
          <div className="cool-sun-disc"><span /></div>
          <div className="cool-sun-ray ray-1" />
          <div className="cool-sun-ray ray-2" />
          <div className="cool-sun-ray ray-3" />
          <div className="cool-hero-cloud cloud-left" />
          <div className="cool-hero-cloud cloud-right" />
          <div className="cool-hero-hill" />
          <div className="cool-hero-school">
            <div className="cool-school-roof" />
            <div className="cool-school-wall">
              <div className="cool-school-window"><i /></div>
              <div className="cool-school-door" />
              <div className="cool-school-window second"><i /></div>
            </div>
            <div className="cool-school-base" />
          </div>
          <div className="cool-hero-tree tree-left">
            <div className="cool-tree-crown" />
            <div className="cool-tree-trunk" />
          </div>
          <div className="cool-hero-tree tree-right">
            <div className="cool-tree-crown" />
            <div className="cool-tree-trunk" />
          </div>
          <div className="cool-hero-ground" />
          <div className="cool-hero-breeze breeze-one" />
          <div className="cool-hero-breeze breeze-two" />
        </div>
      </header>

      <nav className="cool-tabs">
        <button className={activeTab === "architect" ? "active" : ""} onClick={() => setActiveTab("architect")}>
          <span className="cool-tab-symbol">⌂</span> Cool School Designer
        </button>
        <button className={activeTab === "lab" ? "active" : ""} onClick={() => setActiveTab("lab")}>
          <span className="cool-tab-symbol">◉</span> Sunlight Lab
        </button>
        <button className={activeTab === "matka" ? "active" : ""} onClick={() => setActiveTab("matka")}>
          <span className="cool-tab-symbol">◒</span> Matka Corner
        </button>
        <button className={activeTab === "challenge" ? "active" : ""} onClick={() => setActiveTab("challenge")}>
          <span className="cool-tab-symbol">✧</span> Cool Challenge
        </button>
      </nav>

      {activeTab === "architect" && (
        <section className="cool-architect">
          <div className="cool-section-intro">
            <span className="cool-kicker">YOUR DESIGN STUDIO</span>
            <h2>Make this school a cooler place!</h2>
            <p>
              Select the improvements you would add. Watch your school
              transform as you make smart choices.
            </p>
          </div>

          <div className="cool-design-layout">
            <div className={`cool-campus-scene ${features.length ? "improved" : ""}`}>
              <div className="cool-scene-sun" />
              <div className="cool-scene-cloud" />
              <div className="cool-scene-skyline" />
              <div className="cool-campus-building">
                <div className={`cool-campus-roof ${features.includes("roof") ? "white-roof" : ""}`}>
                  <span>{features.includes("roof") ? "REFLECTIVE ROOF" : "HOT ROOF"}</span>
                </div>
                <div className="cool-campus-walls">
                  <div className={`cool-campus-window ${features.includes("breeze") ? "open" : ""}`}><i /></div>
                  <div className="cool-campus-door" />
                  <div className={`cool-campus-window ${features.includes("breeze") ? "open" : ""}`}><i /></div>
                </div>
                <div className="cool-campus-sign">OUR SCHOOL</div>
              </div>
              <div className="cool-campus-yard">
                <div className={`cool-campus-tree ${features.includes("trees") ? "grown" : ""}`}>
                  <div className="cool-campus-canopy"><i /><i /><i /></div>
                  <div className="cool-campus-trunk" />
                </div>
                <div className={`cool-campus-tree small ${features.includes("trees") ? "grown" : ""}`}>
                  <div className="cool-campus-canopy"><i /><i /><i /></div>
                  <div className="cool-campus-trunk" />
                </div>
                <div className="cool-campus-shadow" />
                <div className="cool-campus-pot"> <span /></div>
                <div className="cool-campus-ground" />
              </div>
              {features.includes("breeze") && (
                <div className="cool-campus-wind">
                  <i /><i /><i />
                </div>
              )}
              <div className="cool-scene-caption">
                {features.length === 0
                  ? "A sunny school needs your ideas!"
                  : `${features.length} cooling ${features.length === 1 ? "improvement" : "improvements"} added!`}
              </div>
            </div>

            <div className="cool-design-controls">
              <div className="cool-control-heading">
                <span>YOUR COOLING TOOLKIT</span>
                <strong>{features.length}/4</strong>
              </div>
              {coolingIdeas.map((idea) => (
                <button
                  key={idea.id}
                  className={`cool-idea ${features.includes(idea.id) ? "chosen" : ""}`}
                  onClick={() => toggleFeature(idea.id)}
                >
                  <span className={`cool-idea-icon ${idea.icon}`}>
                    {idea.icon === "tree" && <><i /><b /></>}
                    {idea.icon === "window" && <><i /><b /></>}
                    {idea.icon === "roof" && <><i /></>}
                    {idea.icon === "pot" && <><i /><b /></>}
                  </span>
                  <span className="cool-idea-copy">
                    <strong>{idea.title}</strong>
                    <small>{idea.detail}</small>
                  </span>
                  <span className="cool-idea-check">{features.includes(idea.id) ? "✓" : "+"}</span>
                </button>
              ))}
              <div className="cool-design-progress">
                <div><span style={{ width: `${features.length * 25}%` }} /></div>
                <small>{features.length === 4 ? "Amazing! Your school has all four cooling ideas." : "Add all four ideas to complete your design."}</small>
              </div>
              <button className="cool-reset-design" onClick={() => setFeatures([])}>Reset design ↺</button>
            </div>
          </div>

          <div className="cool-science-note">
            <div className="cool-note-mark">i</div>
            <p>
              <strong>Science discovery:</strong> Trees provide shade, windows
              let the breeze in, white roofs reflect the Sun's heat, and
              matkas cool drinking water without electricity.
            </p>
          </div>
        </section>
      )}

      {activeTab === "lab" && (
        <section className="cool-lab">
          <div className="cool-section-intro">
            <span className="cool-kicker">ACTIVITY 3 · SUNLIGHT EXPERIMENT</span>
            <h2>Black vs White: The Sun Test</h2>
            <p>
              Can the colour of a surface make a difference? Let's explore
              the textbook experiment!
            </p>
          </div>

          <div className="cool-lab-instructions">
            <div className="cool-lab-step">
              <span>01</span>
              <div><strong>Take two tiles or stones</strong><small>Choose two similar-sized tiles or stones.</small></div>
            </div>
            <div className="cool-lab-step">
              <span>02</span>
              <div><strong>Paint them different colours</strong><small>Paint one black and the other white.</small></div>
            </div>
            <div className="cool-lab-step">
              <span>03</span>
              <div><strong>Place both under the Sun</strong><small>Wait for a while, then compare their warmth carefully.</small></div>
            </div>
          </div>

          <div className={`cool-experiment-stage ${experimentStarted ? "sunny" : ""}`}>
            <div className="cool-lab-sun"><div /></div>
            <div className="cool-lab-rays"><i /><i /><i /><i /><i /></div>
            <div className="cool-lab-tile black-tile">
              <div className="cool-tile-surface" />
              <span>BLACK TILE</span>
              <div className="cool-thermometer">
                <div className="cool-thermo-glass"><i style={{ height: experimentRevealed ? "83%" : experimentStarted ? "65%" : "15%" }} /></div>
                <b />
              </div>
              <small>{experimentRevealed ? "Absorbs more heat" : experimentStarted ? "Warming up…" : "Ready"}</small>
            </div>
            <div className="cool-lab-tile white-tile">
              <div className="cool-tile-surface" />
              <span>WHITE TILE</span>
              <div className="cool-thermometer">
                <div className="cool-thermo-glass"><i style={{ height: experimentRevealed ? "38%" : experimentStarted ? "30%" : "15%" }} /></div>
                <b />
              </div>
              <small>{experimentRevealed ? "Reflects more heat" : experimentStarted ? "Warming up…" : "Ready"}</small>
            </div>
            <div className="cool-experiment-ground" />
            {!experimentStarted && <div className="cool-lab-prompt">Place both tiles in the sunshine!</div>}
            {experimentStarted && !experimentRevealed && <div className="cool-lab-prompt">The Sun is shining on both tiles…</div>}
            {experimentRevealed && <div className="cool-lab-result">The black tile feels warmer!</div>}
          </div>

          <div className="cool-lab-controls">
            {!experimentStarted ? (
              <button className="cool-primary-button" onClick={() => setExperimentStarted(true)}>☀ Start the sunlight test</button>
            ) : !experimentRevealed ? (
              <button className="cool-primary-button" onClick={() => setExperimentRevealed(true)}>Compare the tiles</button>
            ) : (
              <button className="cool-primary-button" onClick={restartExperiment}>Try the experiment again ↺</button>
            )}
          </div>

          {experimentRevealed && (
            <div className="cool-result-explanation">
              <div className="cool-result-symbol">✓</div>
              <div>
                <strong>What did we discover?</strong>
                <p>
                  The black surface absorbs more of the Sun's heat, while the
                  white surface reflects more of it. That is why a white roof
                  can help keep a building cooler.
                </p>
              </div>
            </div>
          )}

          <div className="cool-real-experiment">
            <div className="cool-real-icon">✳</div>
            <div>
              <strong>Try it in real life—with your teacher!</strong>
              <p>
                Use two similar tiles or stones, paint one black and one
                white, and leave them in the Sun for a while. Compare their
                temperature with your teacher's guidance. Do not handle
                very hot surfaces; let an adult help with the experiment.
              </p>
            </div>
          </div>
        </section>
      )}

      {activeTab === "matka" && (
        <section className="cool-matka">
          <div className="cool-section-intro">
            <span className="cool-kicker">A CLEVER EVERYDAY DESIGN</span>
            <h2>The Magic of a Matka</h2>
            <p>
              How can a simple clay pot keep drinking water cool without
              electricity? Explore this clever traditional design.
            </p>
          </div>

          <div className="cool-matka-scene">
            <div className="cool-matka-window">
              <div className="cool-window-frame"><i /><b /></div>
              <div className="cool-window-breeze"><i /><i /><i /></div>
            </div>
            <div className="cool-matka-table">
              <div className={`cool-matka-vessel ${matkaPoured ? "poured" : ""}`}>
                <div className="cool-pot-neck" />
                <div className="cool-pot-body">
                  <div className="cool-pot-rim" />
                  <div className="cool-pot-water" />
                  <div className="cool-pot-pattern"><i /><i /><i /><i /></div>
                  <div className="cool-pot-shine" />
                </div>
                <div className="cool-pot-base" />
              </div>
              <div className="cool-matka-glass">
                <div className="cool-glass-water" />
              </div>
              <div className="cool-matka-sparkles"><i /><i /><i /><i /></div>
            </div>
            <div className="cool-matka-sunlight" />
            <div className="cool-matka-caption">
              <span>NO PLUG</span><span>NO ELECTRICITY</span><span>JUST A SMART DESIGN</span>
            </div>
          </div>

          <div className="cool-matka-interaction">
            <div>
              <span className="cool-kicker">EXPLORE THE MATKA</span>
              <h3>Give the matka a little tap!</h3>
              <p>
                See how this everyday clay pot becomes a clever way to keep
                drinking water cool.
              </p>
            </div>
            <button onClick={() => setMatkaPoured((value) => !value)}>
              {matkaPoured ? "Reset the scene ↺" : "Pour a glass of water"}
            </button>
          </div>
          {matkaPoured && (
            <div className="cool-matka-fact">
              <span>✦</span>
              <p>
                <strong>Did you know?</strong> Clay pots (matkas) are used to
                cool drinking water. They do not need electricity. It is a
                smart design!
              </p>
            </div>
          )}
        </section>
      )}

      {activeTab === "challenge" && (
        <section className="cool-challenge">
          <div className="cool-section-intro">
            <span className="cool-kicker">THE COOL SCHOOL CHALLENGE</span>
            <h2>Can you solve these cooling problems?</h2>
            <p>
              Four places need your help. Choose the smart cooling idea for
              each one!
            </p>
          </div>

          <div className="cool-challenge-board">
            <div className="cool-challenge-top">
              <span>CHALLENGE {selectedChallenge + 1} OF 4</span>
              <div className="cool-challenge-dots">
                {buildChallenges.map((item, index) => (
                  <i key={item.id} className={completedChallenges.includes(item.id) ? "done" : index === selectedChallenge ? "current" : ""} />
                ))}
              </div>
            </div>
            <div className="cool-challenge-scene">
              <div className={`cool-challenge-illustration scene-${currentChallenge.id}`}>
                {currentChallenge.id === "yard" && <><div className="mini-sun" /><div className="mini-school" /><div className="mini-ground" /><div className="mini-bare-tree" /></>}
                {currentChallenge.id === "classroom" && <><div className="mini-room"><i /><b /><span /></div><div className="mini-wind"><i /><i /><i /></div></>}
                {currentChallenge.id === "roof" && <><div className="mini-sun" /><div className="mini-roof" /><div className="mini-house" /></>}
                {currentChallenge.id === "water" && <><div className="mini-matka"><i /></div><div className="mini-cup" /></>}
              </div>
              <div className="cool-challenge-question">
                <span className="cool-kicker">{currentChallenge.title}</span>
                <h3>{currentChallenge.prompt}</h3>
                <div className="cool-choice-list">
                  {currentChallenge.choices.map((choice) => (
                    <button
                      key={choice}
                      className={challengeChoice === choice ? "selected" : ""}
                      onClick={() => {
                        setChallengeChoice(choice);
                        setChallengeFeedback("");
                      }}
                    >
                      <span>{challengeChoice === choice ? "●" : "○"}</span>
                      {choice}
                    </button>
                  ))}
                </div>
                {challengeFeedback && (
                  <div className={`cool-challenge-feedback ${challengeFeedback === "correct" ? "success" : ""}`}>
                    {challengeFeedback === "correct" ? currentChallenge.explanation : challengeFeedback}
                  </div>
                )}
                <div className="cool-challenge-actions">
                  <button className="cool-primary-button" onClick={checkChallenge}>Check my choice</button>
                  {challengeFeedback === "correct" && (
                    <button className="cool-next-button" onClick={nextChallenge}>
                      {selectedChallenge === 3 ? "Finish challenge" : "Next place →"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="cool-challenge-progress">
            <span>{completedChallenges.length} of 4 places made cooler</span>
            <div><i style={{ width: `${completedChallenges.length * 25}%` }} /></div>
          </div>
        </section>
      )}

      {showCertificate && (
        <div className="cool-modal-backdrop" onClick={() => setShowCertificate(false)}>
          <div className="cool-completion-modal" onClick={(event) => event.stopPropagation()}>
            <div className="cool-medal">✦</div>
            <span className="cool-kicker">COOL SCHOOL ARCHITECT</span>
            <h2>You've made the school cooler!</h2>
            <p>
              You solved all four challenges and discovered how shade,
              breeze, white roofs and matkas help us stay cool.
            </p>
            <div className="cool-modal-stats"><strong>4/4</strong><span>cooling challenges completed</span></div>
            <button onClick={() => {
              setShowCertificate(false);
              setSelectedChallenge(0);
              setChallengeChoice("");
              setChallengeFeedback("");
              setCompletedChallenges([]);
            }}>Play again ↺</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LetUsBeCool;
