import React, { useState } from "react";
import "./LifeBeneathTheSea.css";

const stages = [
  "Dive In",
  "Marine Life",
  "Coral Reef Lab",
  "Sea Safety",
  "Ocean Challenge",
];

const creatures = [
  {
    name: "Sea Turtle",
    image: "/images/chapter6/sea-turtle.png",
    habitat: "Warm oceans and coral reefs",
    detail:
      "Sea turtles swim through the ocean and may visit coral reefs for food and shelter.",
    clue: "A hard shell protects its body.",
    role: "Part of the marine food web.",
  },
  {
    name: "Clownfish",
    image: "/images/chapter6/clownfish.png",
    habitat: "Tropical coral reefs",
    detail:
      "Clownfish are small, colourful fish often seen living among sea anemones.",
    clue: "Look for its bright orange body and white bands.",
    role: "A small but important reef resident.",
  },
  {
    name: "Octopus",
    image: "/images/chapter6/octopus.png",
    habitat: "Seafloors and rocky reefs",
    detail: "An octopus has eight arms and can squeeze into small spaces.",
    clue: "It has eight flexible arms.",
    role: "A clever hunter in the sea.",
  },
  {
    name: "Seahorse",
    image: "/images/chapter6/seahorse.png",
    habitat: "Shallow coastal waters",
    detail: "A seahorse is a small fish with a head that resembles a horse.",
    clue: "Its tail can curl around sea plants.",
    role: "Part of the variety of life found in the sea.",
  },
  {
    name: "Jellyfish",
    image: "/images/chapter6/jellyfish.png",
    habitat: "Open ocean and coastal waters",
    detail: "Jellyfish have soft, transparent bodies and trailing tentacles.",
    clue: "Its body can look like a floating umbrella.",
    role: "An important part of ocean food webs.",
  },
  {
    name: "Starfish",
    image: "/images/chapter6/starfish.png",
    habitat: "Ocean floors and reefs",
    detail: "A starfish, also called a sea star, usually has five arms.",
    clue: "Its body has a star-like shape.",
    role: "Helps maintain balance in some sea-floor ecosystems.",
  },
];

const reefPieces = [
  {
    id: "coral",
    name: "Coral",
    description: "Tiny living animals build hard structures.",
  },
  {
    id: "fish",
    name: "Fish",
    description: "Fish use reef spaces for food and shelter.",
  },
  {
    id: "plant",
    name: "Sea plants",
    description: "Sea plants provide food and oxygen.",
  },
  {
    id: "shell",
    name: "Sea creatures",
    description: "Many creatures live in and around the reef.",
  },
];

const questions = [
  {
    question: "What gives shelter to many creatures in the sea?",
    options: ["Coral reefs", "Deserts", "Snow mountains"],
    answer: 0,
    explanation:
      "Coral reefs provide shelter and living spaces for many sea creatures.",
  },
  {
    question:
      "Where did Shanti and her family learn about marine life through pictures and models?",
    options: [
      "A railway station",
      "Marine Interpretation Centre",
      "A forest school",
    ],
    answer: 1,
    explanation: "Rani took them to the Marine Interpretation Centre.",
  },
  {
    question: "When should you wear a life jacket on a ferry?",
    options: [
      "Only when you cannot swim",
      "Only when the sea is rough",
      "Every time, even if you can swim",
    ],
    answer: 2,
    explanation:
      "Everyone must wear a life jacket. It helps keep a person afloat if they fall into the water.",
  },
  {
    question: "Why should visitors not go to North Sentinel Island?",
    options: [
      "The island has no trees",
      "The people wish to remain isolated and do not want visitors",
      "There are no beaches",
    ],
    answer: 1,
    explanation:
      "The people of North Sentinel Island do not want visitors. Their wish to remain isolated must be respected.",
  },
  {
    question:
      "What might have helped the people of North Sentinel Island survive the 2004 tsunami?",
    options: [
      "Noticing changes in nature",
      "Building tall buildings",
      "Travelling by train",
    ],
    answer: 0,
    explanation:
      "The textbook suggests they may have noticed changes in the wind, sea and animal behaviour.",
  },
];

function StageProgress({ stage, setStage }) {
  return (
    <div className="sea-stage-nav">
      {stages.map((name, index) => (
        <button
          key={name}
          className={`sea-stage-tab ${stage === index ? "active" : ""} ${stage > index ? "done" : ""}`}
          onClick={() => setStage(index)}
        >
          <span>{index + 1}</span>
          {name}
        </button>
      ))}
    </div>
  );
}

function SeaCreatureCard({ creature, onClick }) {
  return (
    <button className="sea-creature-card" onClick={onClick}>
      <div className="sea-creature-art">
        <img
          src={creature.image}
          alt={creature.name}
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
        <div className="sea-creature-fallback">{creature.name}</div>
      </div>
      <div className="sea-creature-card-info">
        <strong>{creature.name}</strong>
        <span>Discover creature ↗</span>
      </div>
    </button>
  );
}

export default function LifeBeneathTheSea() {
  const [stage, setStage] = useState(0);
  const [selectedCreature, setSelectedCreature] = useState(null);
  const [reefSelected, setReefSelected] = useState([]);
  const [showReefFact, setShowReefFact] = useState(false);
  const [safetyChoice, setSafetyChoice] = useState("");
  const [showSafetyAnswer, setShowSafetyAnswer] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [modal, setModal] = useState("");
  const [reflection, setReflection] = useState("");
  const [favourite, setFavourite] = useState("");
  const [lifeJacket, setLifeJacket] = useState(false);

  const score = questions.reduce(
    (total, question, index) =>
      total + (quizAnswers[index] === question.answer ? 1 : 0),
    0,
  );

  const toggleReef = (id) => {
    setReefSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
    setShowReefFact(false);
  };

  const resetLesson = () => {
    setStage(0);
    setSelectedCreature(null);
    setReefSelected([]);
    setShowReefFact(false);
    setSafetyChoice("");
    setShowSafetyAnswer(false);
    setQuizAnswers({});
    setShowResults(false);
    setModal("");
    setReflection("");
    setFavourite("");
    setLifeJacket(false);
  };

  return (
    <section className="sea-lesson">
      <StageProgress stage={stage} setStage={setStage} />

      {stage === 0 && (
        <div className="sea-dive-stage">
          <div className="sea-dive-hero">
            <div className="sea-dive-copy">
              <span className="sea-eyebrow">UNDERWATER EXPEDITION · 01</span>
              <h2>Life Beneath the Sea</h2>
              <p>
                Ready to dive into a world full of colourful fish, amazing
                creatures and wonderful coral reefs? Let's explore!
              </p>
              <button
                className="sea-primary-button"
                onClick={() => setStage(1)}
              >
                Start exploring →
              </button>
              <div className="sea-dive-note">
                <span className="sea-live-dot" />
                Discover why the ocean matters to our whole planet.
              </div>
            </div>

            <div className="sea-underwater-scene">
              <div className="sea-sun-rays" />
              <div className="sea-light-beam beam-a" />
              <div className="sea-light-beam beam-b" />
              <div className="sea-bubble bubble-a" />
              <div className="sea-bubble bubble-b" />
              <div className="sea-bubble bubble-c" />
              <div className="sea-fish fish-a">
                <span />
              </div>
              <div className="sea-fish fish-b">
                <span />
              </div>
              <div className="sea-fish fish-c">
                <span />
              </div>
              <div className="sea-plant plant-a">
                <i />
                <i />
                <i />
              </div>
              <div className="sea-plant plant-b">
                <i />
                <i />
                <i />
              </div>
              <div className="sea-floor" />
              <div className="sea-coral coral-a">
                <i />
                <i />
                <i />
              </div>
              <div className="sea-coral coral-b">
                <i />
                <i />
                <i />
              </div>
              <div className="sea-rock rock-a" />
              <div className="sea-scene-label">THE BLUE WORLD</div>
            </div>
          </div>

          <div className="sea-intro-grid">
            <article className="sea-intro-card">
              <span className="sea-card-number">01</span>
              <h3>A world full of life</h3>
              <p>
                The sea is home to many living things, from tiny organisms to
                large animals.
              </p>
            </article>
            <article className="sea-intro-card">
              <span className="sea-card-number">02</span>
              <h3>More than water</h3>
              <p>
                Marine life is important not just for the sea, but for the whole
                Earth.
              </p>
            </article>
            <article className="sea-intro-card">
              <span className="sea-card-number">03</span>
              <h3>Explore and protect</h3>
              <p>
                Every sea creature and habitat is part of a connected natural
                world.
              </p>
            </article>
          </div>

          <div className="sea-dyk-card">
            <span className="sea-dyk-tag">THINK ABOUT IT</span>
            <h3>Can you name three living things found in the sea?</h3>
            <p>
              Think of fish, plants and other creatures. You will meet some of
              them in the next activity!
            </p>
            <button
              className="sea-text-button"
              onClick={() => setModal("sea-life")}
            >
              Reveal examples ↗
            </button>
          </div>
        </div>
      )}

      {stage === 1 && (
        <div className="sea-life-stage">
          <div className="sea-section-heading">
            <span className="sea-eyebrow">DISCOVERY ZONE · 02</span>
            <h2>Meet the marine residents</h2>
            <p>
              Tap each sea creature to discover where it lives and what makes it
              special.
            </p>
          </div>

          <div className="sea-creature-grid">
            {creatures.map((creature) => (
              <SeaCreatureCard
                key={creature.name}
                creature={creature}
                onClick={() => setSelectedCreature(creature)}
              />
            ))}
          </div>

          {selectedCreature && (
            <div className="sea-creature-detail">
              <button
                className="sea-close-button"
                onClick={() => setSelectedCreature(null)}
                aria-label="Close creature details"
              >
                ×
              </button>
              <div className="sea-detail-art">
                <img
                  src={selectedCreature.image}
                  alt={selectedCreature.name}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <div className="sea-detail-copy">
                <span className="sea-eyebrow">CREATURE DISCOVERED</span>
                <h3>{selectedCreature.name}</h3>
                <p>{selectedCreature.detail}</p>
                <div className="sea-detail-fact">
                  <strong>HABITAT</strong>
                  <span>{selectedCreature.habitat}</span>
                </div>
                <div className="sea-detail-fact">
                  <strong>LOOK CLOSER</strong>
                  <span>{selectedCreature.clue}</span>
                </div>
                <div className="sea-detail-fact">
                  <strong>ROLE IN NATURE</strong>
                  <span>{selectedCreature.role}</span>
                </div>
              </div>
            </div>
          )}

          <div className="sea-write-activity">
            <div>
              <span className="sea-eyebrow">TEXTBOOK WRITE ACTIVITY</span>
              <h3>Draw or write about your favourite sea animal.</h3>
              <p>
                Choose one creature you discovered and tell us why you like it.
              </p>
            </div>
            <div className="sea-write-controls">
              <input
                value={favourite}
                onChange={(event) => setFavourite(event.target.value)}
                placeholder="My favourite sea animal is..."
              />
              <button
                className="sea-primary-button"
                onClick={() => setModal("favourite")}
                disabled={!favourite.trim()}
              >
                Save my choice
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="sea-reef-stage">
          <div className="sea-section-heading">
            <span className="sea-eyebrow">
              MARINE INTERPRETATION CENTRE · 03
            </span>
            <h2>Enter the world of coral reefs</h2>
            <p>
              Rani took Shanti and her family to the Marine Interpretation
              Centre. Through pictures, models and information, they learned how
              tiny corals give shelter to many creatures.
            </p>
          </div>

          <div className="sea-reef-hero">
            <div className="reef-water-light" />
            <div className="reef-fish reef-fish-a" />
            <div className="reef-fish reef-fish-b" />
            <div className="reef-fish reef-fish-c" />
            <div className="reef-coral reef-coral-a">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="reef-coral reef-coral-b">
              <i />
              <i />
              <i />
            </div>
            <div className="reef-coral reef-coral-c">
              <i />
              <i />
              <i />
            </div>
            <div className="reef-seabed" />
            <div className="reef-hero-caption">
              <span>THE CORAL REEF</span>
              <strong>A living neighbourhood under the sea</strong>
            </div>
          </div>

          <div className="sea-reef-explainer">
            <div>
              <span className="sea-eyebrow">HOW DOES A REEF HELP?</span>
              <h3>Small corals, big homes</h3>
              <p>
                Corals are tiny living animals. Over time, they build hard
                structures that create spaces where many sea creatures can find
                shelter.
              </p>
            </div>
            <div className="reef-fact-visual">
              <div className="reef-ring ring-one" />
              <div className="reef-ring ring-two" />
              <div className="reef-core" />
              <span>
                REEF
                <br />
                HOME
              </span>
            </div>
          </div>

          <div className="reef-builder">
            <div className="reef-builder-heading">
              <span className="sea-eyebrow">INTERACTIVE ACTIVITY</span>
              <h3>Build a thriving reef!</h3>
              <p>
                Select the elements that make a reef a home for marine life.
                Watch your underwater habitat come alive.
              </p>
            </div>

            <div className="reef-builder-options">
              {reefPieces.map((piece) => (
                <button
                  key={piece.id}
                  className={`reef-piece ${reefSelected.includes(piece.id) ? "selected" : ""}`}
                  onClick={() => toggleReef(piece.id)}
                >
                  <span className={`reef-piece-art ${piece.id}`} />
                  <strong>{piece.name}</strong>
                  <small>
                    {reefSelected.includes(piece.id)
                      ? "Added to reef ✓"
                      : "Add to reef +"}
                  </small>
                </button>
              ))}
            </div>

            <div
              className={`reef-builder-result ${reefSelected.length ? "has-life" : ""}`}
            >
              <div className="reef-builder-scene">
                <div className="builder-waterline" />
                {reefSelected.includes("coral") && (
                  <div className="builder-coral">
                    <i />
                    <i />
                    <i />
                  </div>
                )}
                {reefSelected.includes("fish") && (
                  <div className="builder-fish">
                    <i />
                  </div>
                )}
                {reefSelected.includes("plant") && (
                  <div className="builder-plant">
                    <i />
                    <i />
                    <i />
                  </div>
                )}
                {reefSelected.includes("shell") && (
                  <div className="builder-shell" />
                )}
                <div className="builder-sand" />
              </div>
              <div className="reef-builder-feedback">
                <strong>
                  {reefSelected.length === 4
                    ? "A lively reef!"
                    : `${reefSelected.length} of 4 elements added`}
                </strong>
                <p>
                  {reefSelected.length === 4
                    ? "Your reef is full of life. Coral structures provide shelter for many creatures."
                    : "Keep exploring the elements that make an underwater habitat."}
                </p>
                <button
                  className="sea-text-button"
                  onClick={() => setShowReefFact((value) => !value)}
                >
                  {showReefFact ? "Hide reef fact" : "Why are reefs important?"}
                </button>
                {showReefFact && (
                  <div className="reef-fact-popup">
                    Coral reefs provide shelter and living spaces for many
                    creatures. Marine life is important for the whole Earth.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="sea-discuss-card">
            <span className="sea-eyebrow">LET'S DISCUSS</span>
            <h3>
              Why is life under the sea just as important as life in forests?
            </h3>
            <textarea
              value={reflection}
              onChange={(event) => setReflection(event.target.value)}
              placeholder="I think marine life is important because..."
              rows={3}
            />
            <button
              className="sea-primary-button"
              disabled={!reflection.trim()}
              onClick={() => setModal("reflection")}
            >
              Save my thought
            </button>
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="sea-safety-stage">
          <div className="sea-section-heading">
            <span className="sea-eyebrow">BEFORE THE FERRY RIDE · 04</span>
            <h2>Safety first, every time!</h2>
            <p>
              Before getting on the ferry to a nearby island, Shanti and her
              family were given important safety instructions.
            </p>
          </div>

          <div className="sea-ferry-scene">
            <div className="ferry-sky" />
            <div className="ferry-sun" />
            <div className="ferry-cloud" />
            <div className="ferry-boat">
              <div className="ferry-deck" />
              <div className="ferry-cabin">
                <i />
                <i />
                <i />
              </div>
              <div className="ferry-hull" />
              <div className="ferry-life-ring" />
            </div>
            <div className="ferry-water">
              <i />
              <i />
              <i />
            </div>
          </div>

          <div className="sea-lifejacket-card">
            <div className="lifejacket-illustration">
              <div className="lifejacket-body">
                <i />
                <i />
              </div>
              <div className="lifejacket-strap strap-one" />
              <div className="lifejacket-strap strap-two" />
            </div>
            <div className="lifejacket-copy">
              <span className="sea-eyebrow">IMPORTANT SAFETY MEASURE</span>
              <h3>Wear your life jacket!</h3>
              <p>
                Everyone must wear a life jacket, even if they know how to swim.
                A life jacket helps keep a person afloat if they fall into the
                water.
              </p>
              <button
                className={`sea-primary-button ${lifeJacket ? "safety-checked" : ""}`}
                onClick={() => setLifeJacket((value) => !value)}
              >
                {lifeJacket ? "Safety checked ✓" : "Put on your life jacket"}
              </button>
              {lifeJacket && (
                <div className="safety-confirmation">
                  Great! Always follow the crew's instructions and wear your
                  life jacket on the ferry.
                </div>
              )}
            </div>
          </div>

          <div className="sea-safety-game">
            <span className="sea-eyebrow">QUICK DECISION GAME</span>
            <h3>You are about to board a ferry. What should you do?</h3>
            <div className="sea-safety-options">
              {[
                "Wear a life jacket, even if I can swim",
                "Wear it only if the water looks rough",
                "Skip it because I know how to swim",
              ].map((choice) => (
                <button
                  key={choice}
                  className={safetyChoice === choice ? "chosen" : ""}
                  onClick={() => {
                    setSafetyChoice(choice);
                    setShowSafetyAnswer(false);
                  }}
                >
                  {choice}
                </button>
              ))}
            </div>
            <button
              className="sea-primary-button"
              disabled={!safetyChoice}
              onClick={() => setShowSafetyAnswer(true)}
            >
              Check my decision
            </button>
            {showSafetyAnswer && (
              <div
                className={`sea-safety-feedback ${safetyChoice.startsWith("Wear a life jacket") ? "correct" : "incorrect"}`}
              >
                {safetyChoice.startsWith("Wear a life jacket")
                  ? "Correct! Everyone should wear a life jacket, even if they know how to swim."
                  : "Not quite. The textbook says everyone must wear a life jacket, even if they can swim."}
              </div>
            )}
          </div>

          <div className="sea-sentinel-card">
            <div className="sentinel-visual">
              <div className="sentinel-island" />
              <div className="sentinel-sea" />
              <div className="sentinel-palm">
                <i />
                <i />
                <i />
              </div>
              <div className="sentinel-boundary" />
              <span>RESPECT THEIR HOME</span>
            </div>
            <div className="sentinel-copy">
              <span className="sea-eyebrow">A PLACE TO RESPECT</span>
              <h3>North Sentinel Island</h3>
              <p>
                The people of North Sentinel Island live in a traditional
                hunter-gatherer way. They do not want visitors, so people are
                not allowed to visit the island.
              </p>
              <p>
                Their deep connection with nature may have helped them notice
                signs of the 2004 tsunami.
              </p>
              <button
                className="sea-text-button"
                onClick={() => setModal("sentinel")}
              >
                Learn about their knowledge of nature ↗
              </button>
            </div>
          </div>

          <div className="sea-reflection-question">
            <span className="sea-eyebrow">THINK AND DISCUSS</span>
            <h3>
              How might noticing changes in the wind, sea and animal behaviour
              have helped people stay safe?
            </h3>
            <textarea
              rows={3}
              value={reflection}
              onChange={(event) => setReflection(event.target.value)}
              placeholder="I think observing nature can help because..."
            />
            <button
              className="sea-primary-button"
              disabled={!reflection.trim()}
              onClick={() => setModal("nature")}
            >
              Save my answer
            </button>
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="sea-quiz-stage">
          <div className="sea-section-heading">
            <span className="sea-eyebrow">FINAL DIVE · 05</span>
            <h2>Ocean Explorer Challenge</h2>
            <p>
              Let's see what you discovered. Choose the best answer for each
              question.
            </p>
          </div>

          {!showResults ? (
            <>
              {questions.map((question, index) => (
                <div className="sea-question-card" key={question.question}>
                  <div className="sea-question-meta">
                    <span>QUESTION 0{index + 1}</span>
                    <span>
                      {quizAnswers[index] !== undefined
                        ? "ANSWERED"
                        : "PICK ONE"}
                    </span>
                  </div>
                  <h3>{question.question}</h3>
                  <div className="sea-answer-list">
                    {question.options.map((option, optionIndex) => (
                      <button
                        key={option}
                        className={
                          quizAnswers[index] === optionIndex ? "selected" : ""
                        }
                        onClick={() =>
                          setQuizAnswers((previous) => ({
                            ...previous,
                            [index]: optionIndex,
                          }))
                        }
                      >
                        <span>{String.fromCharCode(65 + optionIndex)}</span>
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button
                className="sea-primary-button sea-check-quiz"
                disabled={Object.keys(quizAnswers).length !== questions.length}
                onClick={() => setShowResults(true)}
              >
                Submit my answers
              </button>
            </>
          ) : (
            <div className="sea-result-card">
              <div className="sea-result-score">
                {score}/{questions.length}
              </div>
              <h3>
                {score === questions.length
                  ? "Ocean Expert!"
                  : "Great exploring!"}
              </h3>
              <p>
                You got {score} out of {questions.length} correct.
              </p>
              <div className="sea-answer-review">
                {questions.map((question, index) => (
                  <div key={question.question}>
                    <strong>
                      {quizAnswers[index] === question.answer
                        ? "Correct"
                        : "Learn this"}
                      : {question.question}
                    </strong>
                    <p>{question.explanation}</p>
                  </div>
                ))}
              </div>
              <button className="sea-primary-button" onClick={resetLesson}>
                Explore again ↻
              </button>
            </div>
          )}
        </div>
      )}

      <div className="sea-bottom-nav">
        <button
          className="sea-secondary-button"
          onClick={() => setStage((value) => Math.max(0, value - 1))}
          disabled={stage === 0}
        >
          ← Previous
        </button>
        <span>
          STAGE {stage + 1} OF {stages.length}
        </span>
        {stage < stages.length - 1 ? (
          <button
            className="sea-primary-button"
            onClick={() =>
              setStage((value) => Math.min(stages.length - 1, value + 1))
            }
          >
            Next stage →
          </button>
        ) : (
          <button className="sea-primary-button" onClick={resetLesson}>
            Restart lesson ↻
          </button>
        )}
      </div>

      {modal && (
        <div className="sea-modal-backdrop" onClick={() => setModal("")}>
          <div
            className="sea-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="sea-modal-close" onClick={() => setModal("")}>
              ×
            </button>
            {modal === "sea-life" && (
              <>
                <span className="sea-eyebrow">DID YOU KNOW?</span>
                <h2>The sea is full of life!</h2>
                <p>
                  Fish, sea turtles, octopuses, corals, sea plants and many
                  other living things make their homes in the sea.
                </p>
              </>
            )}
            {modal === "favourite" && (
              <>
                <span className="sea-eyebrow">YOUR DISCOVERY NOTE</span>
                <h2>Wonderful choice!</h2>
                <p>
                  You chose {favourite}. Draw it in your notebook and write two
                  things you learned about it.
                </p>
              </>
            )}
            {modal === "reflection" && (
              <>
                <span className="sea-eyebrow">THOUGHT SAVED</span>
                <h2>Keep thinking like a scientist!</h2>
                <p>{reflection}</p>
              </>
            )}
            {modal === "sentinel" && (
              <>
                <span className="sea-eyebrow">NATURE AND KNOWLEDGE</span>
                <h2>Learning from nature</h2>
                <p>
                  The textbook suggests that the people may have noticed changes
                  in the wind, sea and animal behaviour before the 2004 tsunami.
                  Their knowledge of the natural world might have helped them
                  recognise danger.
                </p>
                <p>
                  Their wish to remain isolated must be respected. North
                  Sentinel Island is not a place for visitors or exploration.
                </p>
              </>
            )}
            {modal === "nature" && (
              <>
                <span className="sea-eyebrow">YOUR REFLECTION</span>
                <h2>Good observation!</h2>
                <p>{reflection}</p>
                <p>
                  Observing nature can help people notice changes around them.
                  We should also follow official safety warnings.
                </p>
              </>
            )}
            <button className="sea-primary-button" onClick={() => setModal("")}>
              Continue exploring
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
