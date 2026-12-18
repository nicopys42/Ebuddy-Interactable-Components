
import React, { useEffect, useState } from "react";
import "./SundarbansMangroves.css";

const stages = [
  "Journey to the Delta",
  "How Mangroves Grow",
  "Explore the Roots",
  "A Forest That Protects",
  "Mangrove Mission",
];

const formationSteps = [
  {
    title: "Rivers begin the journey",
    text: "The Ganga and other great rivers carry tiny particles of soil, sand and silt from inland areas towards the sea.",
    label: "RIVER FLOW",
    scene: "river",
  },
  {
    title: "The river meets the sea",
    text: "Near the coast, river water mixes with salty seawater. The water slows down in many places, allowing some carried sediment to settle.",
    label: "RIVER MEETS SEA",
    scene: "meeting",
  },
  {
    title: "Muddy land builds up",
    text: "Layers of deposited mud and silt gradually build low-lying delta land. Tides and flowing water keep changing its shape.",
    label: "SEDIMENT DEPOSITION",
    scene: "mud",
  },
  {
    title: "Mangroves take root",
    text: "Mangrove plants suited to salty, muddy coastal conditions grow on suitable parts of this land. Their roots help hold the soft soil.",
    label: "MANGROVE GROWTH",
    scene: "forest",
  },
];

const rootTypes = [
  {
    id: "prop",
    name: "Supporting roots",
    subtitle: "Hold the tree firmly",
    description:
      "Some mangroves have strong, spreading support roots. They help anchor the tree in soft, loose mud, especially when tides move around it.",
    position: "prop",
  },
  {
    id: "breathing",
    name: "Breathing roots",
    subtitle: "Help the tree take in air",
    description:
      "Some mangroves have special roots that grow upwards above the muddy water. These are called breathing roots or pneumatophores. Tiny openings help air enter the roots.",
    position: "breathing",
  },
  {
    id: "spread",
    name: "Spreading roots",
    subtitle: "Hold the soil together",
    description:
      "A network of roots spreads through the mud. It helps hold soil together and reduces the amount of land washed away by moving water.",
    position: "spread",
  },
];

const quiz = [
  {
    question: "Where is the Sundarbans located?",
    options: [
      "Where the Ganga meets the sea",
      "High in the Himalayas",
      "In the middle of a desert",
    ],
    answer: 0,
    reason:
      "The Sundarbans is found in the delta region where the Ganga meets the sea.",
  },
  {
    question: "What do rivers carry towards the sea?",
    options: ["Only leaves", "Soil, sand and silt", "Only rocks"],
    answer: 1,
    reason:
      "Rivers carry sediment such as fine soil, sand and silt downstream.",
  },
  {
    question: "Why do some mangroves have breathing roots?",
    options: [
      "To catch fish",
      "To take in air in waterlogged muddy soil",
      "To make the tree taller",
    ],
    answer: 1,
    reason:
      "Waterlogged mud may contain very little air, so special roots grow above the surface to take in air.",
  },
  {
    question: "How do mangrove roots help the land?",
    options: [
      "They hold the soil together",
      "They turn mud into sand",
      "They make waves stronger",
    ],
    answer: 0,
    reason:
      "Mangrove roots help bind the soil and reduce erosion by waves and moving water.",
  },
  {
    question: "What is the Sundarbans?",
    options: [
      "A desert",
      "The world's largest mangrove forest",
      "A mountain range",
    ],
    answer: 1,
    reason:
      "The textbook describes the Sundarbans as the world's largest mangrove forest.",
  },
  {
    question: "Why are mangroves important to nearby people?",
    options: [
      "People depend on the forest for daily needs",
      "They provide roads to every village",
      "They stop all tides completely",
    ],
    answer: 0,
    reason:
      "Many people living near the Sundarbans depend on the forest for their daily needs.",
  },
];

const missionQuestions = [
  {
    prompt: "The river brings fine mud towards the coast.",
    answer: "sediment",
    hint: "It is the material carried by rivers.",
  },
  {
    prompt: "The sea water moves in and out along the coast.",
    answer: "tide",
    hint: "The rise and fall of sea level.",
  },
  {
    prompt: "A special root grows above the mud to take in air.",
    answer: "breathing root",
    hint: "It helps the tree breathe.",
  },
  {
    prompt: "Roots help keep this from washing away.",
    answer: "soil",
    hint: "Trees grow in it.",
  },
];

function StageBar({ stage, setStage }) {
  return (
    <div className="sm-stage-bar">
      {stages.map((item, index) => (
        <button
          key={item}
          className={`sm-stage ${stage === index ? "active" : ""} ${
            stage > index ? "completed" : ""
          }`}
          onClick={() => setStage(index)}
        >
          <span>{index + 1}</span>
          <small>{item}</small>
        </button>
      ))}
    </div>
  );
}

function DeltaScene({ scene, animated = true }) {
  return (
    <div className={`sm-delta-scene scene-${scene} ${animated ? "is-animated" : ""}`}>
      <div className="sm-sky">
        <div className="sm-sun" />
        <div className="sm-cloud cloud-one" />
        <div className="sm-cloud cloud-two" />
      </div>

      <div className="sm-distant-land" />
      <div className="sm-river">
        <span className="river-current current-one" />
        <span className="river-current current-two" />
        <span className="river-current current-three" />
      </div>
      <div className="sm-sea" />
      <div className="sm-sediment sediment-one" />
      <div className="sm-sediment sediment-two" />
      <div className="sm-delta-bank" />

      {scene !== "river" && (
        <div className="sm-mud-particles">
          {Array.from({ length: 12 }).map((_, index) => (
            <i key={index} style={{ "--particle": index }} />
          ))}
        </div>
      )}

      {["forest", "mud"].includes(scene) && (
        <div className="sm-scene-trees">
          <div className="sm-tree tree-one">
            <i className="trunk" />
            <i className="canopy" />
            <i className="roots" />
          </div>
          <div className="sm-tree tree-two">
            <i className="trunk" />
            <i className="canopy" />
            <i className="roots" />
          </div>
          <div className="sm-tree tree-three">
            <i className="trunk" />
            <i className="canopy" />
            <i className="roots" />
          </div>
        </div>
      )}

      <div className="sm-scene-caption">
        {scene === "river" && "THE RIVER CARRIES SEDIMENT"}
        {scene === "meeting" && "FRESH WATER MEETS SALTY SEA WATER"}
        {scene === "mud" && "SEDIMENT SETTLES AND BUILDS LAND"}
        {scene === "forest" && "MANGROVES GROW ON SUITABLE COASTAL LAND"}
      </div>
    </div>
  );
}

function RootIllustration({ activeRoot }) {
  return (
    <div className={`sm-root-diagram root-${activeRoot}`}>
      <div className="sm-root-sky">
        <div className="sm-root-leaves">
          <i /><i /><i /><i /><i />
        </div>
        <div className="sm-root-trunk" />
      </div>
      <div className="sm-root-water">
        <span />
        <span />
      </div>
      <div className="sm-root-mud">
        <div className="sm-root-network">
          <i className="root-prop-a" />
          <i className="root-prop-b" />
          <i className="root-prop-c" />
          <i className="root-spread-a" />
          <i className="root-spread-b" />
          <i className="root-spread-c" />
          <i className="root-breath-a" />
          <i className="root-breath-b" />
          <i className="root-breath-c" />
        </div>
      </div>
      <div className="sm-root-label label-trunk">TRUNK</div>
      <div className="sm-root-label label-water">TIDAL WATER</div>
      <div className="sm-root-label label-mud">SOFT MUD</div>
      <div className="sm-root-label label-breath">BREATHING ROOTS</div>
      <div className="sm-root-label label-prop">SUPPORTING ROOTS</div>
    </div>
  );
}

function MangroveTree({ index = 0 }) {
  return (
    <div className={`sm-mangrove-tree tree-index-${index}`}>
      <div className="sm-tree-crown">
        <i /><i /><i /><i /><i />
      </div>
      <div className="sm-tree-stem" />
      <div className="sm-tree-prop-roots">
        <i /><i /><i />
      </div>
    </div>
  );
}

export default function SundarbansMangroves() {
  const [stage, setStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [formationStep, setFormationStep] = useState(0);
  const [rootType, setRootType] = useState("breathing");
  const [rootQuiz, setRootQuiz] = useState("");
  const [rootFeedback, setRootFeedback] = useState(false);
  const [protectionChoice, setProtectionChoice] = useState("");
  const [protectionFeedback, setProtectionFeedback] = useState(false);
  const [missionAnswers, setMissionAnswers] = useState({});
  const [missionIndex, setMissionIndex] = useState(0);
  const [missionFeedback, setMissionFeedback] = useState("");
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showDidYouKnow, setShowDidYouKnow] = useState(false);
  const [reflection, setReflection] = useState("");
  const [showReflection, setShowReflection] = useState(false);
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    if (!autoPlay) return undefined;
    const interval = setInterval(() => {
      setTimer((previous) => {
        if (previous >= 9) {
          setStage((current) => Math.min(current + 1, stages.length - 1));
          return 0;
        }
        return previous + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [autoPlay]);

  const currentRoot = rootTypes.find((item) => item.id === rootType);
  const currentMission = missionQuestions[missionIndex];

  const score = quiz.reduce(
    (total, item, index) =>
      total + (quizAnswers[index] === item.answer ? 1 : 0),
    0
  );

  const chooseStage = (index) => {
    setStage(index);
    setAutoPlay(false);
    setTimer(0);
  };

  const checkMission = () => {
    if (
      missionAnswers[missionIndex]?.trim().toLowerCase() ===
      currentMission.answer
    ) {
      setMissionFeedback("correct");
    } else {
      setMissionFeedback("try-again");
    }
  };

  const resetLesson = () => {
    setStage(0);
    setAutoPlay(false);
    setTimer(0);
    setFormationStep(0);
    setRootType("breathing");
    setRootQuiz("");
    setRootFeedback(false);
    setProtectionChoice("");
    setProtectionFeedback(false);
    setMissionAnswers({});
    setMissionIndex(0);
    setMissionFeedback("");
    setQuizAnswers({});
    setQuizSubmitted(false);
    setShowDidYouKnow(false);
    setReflection("");
    setShowReflection(false);
  };

  return (
    <section className="sm-lesson">
      <StageBar stage={stage} setStage={chooseStage} />

      <div className="sm-auto-row">
        <div>
          <strong>Guided forest tour</strong>
          <small>
            {autoPlay
              ? `Moving to the next stage in ${10 - timer} seconds`
              : "Let the lesson move through its stages automatically."}
          </small>
        </div>
        <button
          className={`sm-auto-button ${autoPlay ? "playing" : ""}`}
          onClick={() => {
            setAutoPlay((value) => !value);
            setTimer(0);
          }}
        >
          {autoPlay ? "Pause tour" : "Start auto tour"}
        </button>
      </div>

      {autoPlay && (
        <div className="sm-auto-progress">
          <span style={{ width: `${timer * 10}%` }} />
        </div>
      )}

      {stage === 0 && (
        <div className="sm-intro">
          <div className="sm-hero-copy">
            <span className="sm-eyebrow">CHAPTER 6 · SOME UNIQUE PLACES</span>
            <h2>Sundarbans: Home of the Mangroves</h2>
            <p>
              Imagine a forest where trees grow in salty water, roots rise
              above the mud, and the land changes with the tides. Welcome
              to the Sundarbans!
            </p>
            <button className="sm-primary" onClick={() => chooseStage(1)}>
              Begin the journey →
            </button>
            <div className="sm-hero-facts">
              <span>Largest mangrove forest in the world</span>
              <span>Where the Ganga meets the sea</span>
            </div>
          </div>
          <div className="sm-hero-visual">
            <div className="sm-hero-sun" />
            <div className="sm-hero-hills" />
            <div className="sm-hero-water" />
            <div className="sm-hero-tree tree-a"><MangroveTree index={0} /></div>
            <div className="sm-hero-tree tree-b"><MangroveTree index={1} /></div>
            <div className="sm-hero-tree tree-c"><MangroveTree index={2} /></div>
            <div className="sm-hero-boat">
              <i />
              <span />
            </div>
            <div className="sm-hero-birds"><i /><i /><i /></div>
            <div className="sm-hero-visual-label">THE SUNDARBANS</div>
          </div>

          <div className="sm-intro-fact">
            <div className="sm-fact-icon" />
            <div>
              <span className="sm-eyebrow">DID YOU KNOW?</span>
              <h3>The Sundarbans is the world's largest mangrove forest.</h3>
              <p>
                It lies in the delta region where the Ganga meets the sea.
                Its land is muddy and salty, making it a special home for
                mangrove trees.
              </p>
            </div>
            <button onClick={() => setShowDidYouKnow(true)}>Explore fact</button>
          </div>

          <div className="sm-learning-goals">
            <h3>On this journey, you will discover</h3>
            <div>
              <span>01</span> How a delta and muddy land form
              <span>02</span> Why mangroves can live in salty, wet soil
              <span>03</span> How their special roots work
              <span>04</span> How mangroves protect land and support people
            </div>
          </div>
        </div>
      )}

      {stage === 1 && (
        <div className="sm-formation">
          <div className="sm-section-title">
            <span className="sm-eyebrow">THE STORY OF A DELTA · 02</span>
            <h2>How does a mangrove habitat form?</h2>
            <p>
              A mangrove forest does not appear in one day. First, rivers
              and the sea shape the land. Then plants suited to this
              special environment can grow.
            </p>
          </div>

          <div className="sm-formation-layout">
            <div className="sm-formation-visual">
              <DeltaScene scene={formationSteps[formationStep].scene} />
              <div className="sm-formation-count">
                STEP {formationStep + 1} OF {formationSteps.length}
              </div>
            </div>
            <div className="sm-formation-copy">
              <span className="sm-eyebrow">{formationSteps[formationStep].label}</span>
              <h3>{formationSteps[formationStep].title}</h3>
              <p>{formationSteps[formationStep].text}</p>
              <div className="sm-formation-dots">
                {formationSteps.map((item, index) => (
                  <button
                    key={item.title}
                    className={formationStep === index ? "active" : ""}
                    onClick={() => setFormationStep(index)}
                    aria-label={`Show step ${index + 1}`}
                  />
                ))}
              </div>
              <div className="sm-formation-buttons">
                <button
                  className="sm-secondary"
                  disabled={formationStep === 0}
                  onClick={() => setFormationStep((value) => value - 1)}
                >
                  ← Back
                </button>
                <button
                  className="sm-primary"
                  onClick={() =>
                    setFormationStep((value) =>
                      value === formationSteps.length - 1 ? 0 : value + 1
                    )
                  }
                >
                  {formationStep === formationSteps.length - 1
                    ? "Replay journey ↻"
                    : "Next step →"}
                </button>
              </div>
            </div>
          </div>

          <div className="sm-delta-explainer">
            <h3>What is a delta?</h3>
            <p>
              A delta is a low-lying area of land formed when a river
              deposits sediment near its mouth, where it enters a sea or
              another water body. The Ganga, Brahmaputra and Meghna rivers
              have helped form the great delta in which the Sundarbans lies.
            </p>
            <div className="sm-delta-flow">
              <div><strong>RIVER</strong><small>Carries soil and silt</small></div>
              <i>→</i>
              <div><strong>COAST</strong><small>Water slows; sediment settles</small></div>
              <i>→</i>
              <div><strong>DELTA</strong><small>Deposited material builds land</small></div>
              <i>→</i>
              <div><strong>MANGROVES</strong><small>Grow in suitable coastal mud</small></div>
            </div>
            <small className="sm-science-note">
              The exact shape of a delta keeps changing because of river flow,
              tides, waves and sediment movement.
            </small>
          </div>

          <div className="sm-why-card">
            <div className="sm-why-art">
              <div className="sm-why-water" />
              <div className="sm-why-mud" />
              <MangroveTree index={2} />
            </div>
            <div>
              <span className="sm-eyebrow">WHY MANGROVES HERE?</span>
              <h3>A tree adapted to a special place</h3>
              <p>
                Mangroves are adapted to coastal conditions where the soil
                can be soft, salty and waterlogged. Their special roots
                help them stay anchored and take in air.
              </p>
              <button
                className="sm-link-button"
                onClick={() => chooseStage(2)}
              >
                Explore the roots →
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="sm-roots-stage">
          <div className="sm-section-title">
            <span className="sm-eyebrow">BELOW THE FOREST FLOOR · 03</span>
            <h2>Look closely at mangrove roots</h2>
            <p>
              Shanti noticed tiny stick-like roots coming out of the water.
              Her father explained that these roots help mangroves breathe
              in muddy, salty water.
            </p>
          </div>

          <div className="sm-root-explorer">
            <div className="sm-root-visual-wrap">
              <RootIllustration activeRoot={rootType} />
              <div className="sm-root-visual-caption">
                A cross-section of a mangrove tree and its roots
              </div>
            </div>
            <div className="sm-root-controls">
              <span className="sm-eyebrow">TAP A ROOT TYPE</span>
              {rootTypes.map((root) => (
                <button
                  key={root.id}
                  className={`sm-root-choice ${rootType === root.id ? "active" : ""}`}
                  onClick={() => {
                    setRootType(root.id);
                    setRootQuiz("");
                    setRootFeedback(false);
                  }}
                >
                  <span className={`sm-root-mini ${root.id}`} />
                  <span><strong>{root.name}</strong><small>{root.subtitle}</small></span>
                  <i>→</i>
                </button>
              ))}
              <div className="sm-root-info">
                <span className="sm-eyebrow">ROOT DISCOVERY</span>
                <h3>{currentRoot.name}</h3>
                <p>{currentRoot.description}</p>
              </div>
            </div>
          </div>

          <div className="sm-breathing-focus">
            <div className="sm-breathing-art">
              <div className="sm-breath-air">
                <i /><i /><i /><i />
              </div>
              <div className="sm-breath-root" />
              <div className="sm-breath-ground" />
              <div className="sm-breath-water" />
              <span>OXYGEN IN AIR</span>
              <small>ROOT OPENINGS</small>
            </div>
            <div>
              <span className="sm-eyebrow">ZOOM IN · BREATHING ROOTS</span>
              <h3>How can a root breathe?</h3>
              <p>
                Mud that stays covered with water can have very little air
                for roots. In some mangrove species, special roots grow
                upwards out of the mud. Tiny openings on these roots allow
                gases to move in and out.
              </p>
              <p>
                These special upward-growing roots are called
                <strong> pneumatophores</strong>, or breathing roots.
              </p>
            </div>
          </div>

          <div className="sm-root-check">
            <span className="sm-eyebrow">QUICK ROOT CHECK</span>
            <h3>Which roots help a mangrove take in air above the muddy surface?</h3>
            <div className="sm-root-check-options">
              {["Breathing roots", "Flowers", "Fruits"].map((choice) => (
                <button
                  key={choice}
                  className={rootQuiz === choice ? "selected" : ""}
                  onClick={() => {
                    setRootQuiz(choice);
                    setRootFeedback(false);
                  }}
                >
                  {choice}
                </button>
              ))}
            </div>
            <button
              className="sm-primary"
              disabled={!rootQuiz}
              onClick={() => setRootFeedback(true)}
            >
              Check answer
            </button>
            {rootFeedback && (
              <div className={`sm-feedback ${rootQuiz === "Breathing roots" ? "good" : "try"}`}>
                {rootQuiz === "Breathing roots"
                  ? "Correct! Breathing roots rise above the mud and help the tree take in air."
                  : "Try again. Look for the special roots that grow upwards above the mud."}
              </div>
            )}
          </div>

          <div className="sm-dyk-strip">
            <span className="sm-eyebrow">DID YOU KNOW?</span>
            <p>
              Not all mangrove trees have the same-looking roots. Different
              mangrove species have different root shapes and adaptations.
            </p>
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="sm-protection-stage">
          <div className="sm-section-title">
            <span className="sm-eyebrow">A FOREST THAT CARES FOR THE COAST · 04</span>
            <h2>Mangroves protect the land</h2>
            <p>
              Mangroves are important not only because they survive in
              salty mud. Their roots also help protect the land and support
              people who live nearby.
            </p>
          </div>

          <div className="sm-protection-scene">
            <div className="sm-protect-half without">
              <span>WITHOUT ROOTS</span>
              <div className="sm-wave wave-one" />
              <div className="sm-wave wave-two" />
              <div className="sm-bank" />
              <div className="sm-eroded-soil"><i /><i /><i /></div>
              <small>Loose soil can be washed away</small>
            </div>
            <div className="sm-protect-half with">
              <span>WITH MANGROVE ROOTS</span>
              <div className="sm-wave wave-one" />
              <div className="sm-wave wave-two" />
              <div className="sm-bank" />
              <div className="sm-protect-tree"><MangroveTree index={1} /></div>
              <small>Roots help hold the soil together</small>
            </div>
          </div>

          <div className="sm-protection-fact">
            <div className="sm-shore-icon" />
            <div>
              <span className="sm-eyebrow">WHY ROOTS MATTER</span>
              <h3>Nature's own coastal protection</h3>
              <p>
                Mangrove roots hold the soil together and help reduce the
                washing away of land by waves. They do not stop every wave
                or every storm, but they are an important natural protection
                for coastal areas.
              </p>
            </div>
          </div>

          <div className="sm-dependence">
            <div className="sm-dependence-copy">
              <span className="sm-eyebrow">PEOPLE AND THE FOREST</span>
              <h3>Many lives are connected to the mangroves</h3>
              <p>
                Many people in the Sundarbans live close to the forest and
                depend on it for their daily needs. For generations, they
                have lived in harmony with nature.
              </p>
            </div>
            <div className="sm-community-scene">
              <div className="sm-community-sky" />
              <div className="sm-community-water" />
              <div className="sm-community-boat">
                <i /><i /><i />
              </div>
              <div className="sm-community-tree"><MangroveTree index={0} /></div>
              <div className="sm-community-tree second"><MangroveTree index={2} /></div>
            </div>
          </div>

          <div className="sm-people-game">
            <span className="sm-eyebrow">INTERACTIVE THINKING GAME</span>
            <h3>What happens when we care for mangroves?</h3>
            <p>Choose the best answer.</p>
            <div className="sm-choice-grid">
              {[
                "Roots help hold soil and protect the coast",
                "The forest becomes a desert",
                "All water disappears"
              ].map((choice) => (
                <button
                  key={choice}
                  className={protectionChoice === choice ? "selected" : ""}
                  onClick={() => {
                    setProtectionChoice(choice);
                    setProtectionFeedback(false);
                  }}
                >
                  {choice}
                </button>
              ))}
            </div>
            <button
              className="sm-primary"
              disabled={!protectionChoice}
              onClick={() => setProtectionFeedback(true)}
            >
              Check my choice
            </button>
            {protectionFeedback && (
              <div className={`sm-feedback ${protectionChoice.startsWith("Roots") ? "good" : "try"}`}>
                {protectionChoice.startsWith("Roots")
                  ? "Exactly! Mangrove roots help hold the soil together and reduce erosion."
                  : "Not quite. Think about what the roots do to the soft coastal soil."}
              </div>
            )}
          </div>

          <div className="sm-reflection">
            <span className="sm-eyebrow">TEXTBOOK WRITE ACTIVITY</span>
            <h3>In what ways do people in the Sundarbans depend on mangrove forests?</h3>
            <textarea
              rows={3}
              value={reflection}
              onChange={(event) => {
                setReflection(event.target.value);
                setShowReflection(false);
              }}
              placeholder="People depend on the mangrove forest because..."
            />
            <button
              className="sm-primary"
              disabled={!reflection.trim()}
              onClick={() => setShowReflection(true)}
            >
              Save my answer
            </button>
            {showReflection && (
              <div className="sm-feedback good">
                Your thought has been saved in this lesson. People living
                close to the forest depend on it for their daily needs.
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="sm-mission-stage">
          <div className="sm-section-title">
            <span className="sm-eyebrow">FINAL CHALLENGE · 05</span>
            <h2>Become a Mangrove Guardian</h2>
            <p>
              Complete the activities and show what you have learned about
              the Sundarbans.
            </p>
          </div>

          <div className="sm-mission-game">
            <div className="sm-mission-heading">
              <span className="sm-eyebrow">GAME 1 · WORD DETECTIVE</span>
              <h3>Find the missing science word</h3>
              <p>
                Read the clue, type the correct word and check your answer.
              </p>
            </div>
            <div className="sm-mission-progress">
              <span style={{ width: `${(missionIndex / missionQuestions.length) * 100}%` }} />
            </div>
            <div className="sm-mission-question">
              <small>CLUE {missionIndex + 1} OF {missionQuestions.length}</small>
              <h4>{currentMission.prompt}</h4>
              <input
                value={missionAnswers[missionIndex] || ""}
                onChange={(event) => {
                  setMissionAnswers((previous) => ({
                    ...previous,
                    [missionIndex]: event.target.value,
                  }));
                  setMissionFeedback("");
                }}
                placeholder="Type your answer..."
                onKeyDown={(event) => {
                  if (event.key === "Enter") checkMission();
                }}
              />
              <div className="sm-mission-actions">
                <button
                  className="sm-secondary"
                  onClick={() => setMissionFeedback("hint")}
                >
                  Need a hint?
                </button>
                <button
                  className="sm-primary"
                  disabled={!missionAnswers[missionIndex]?.trim()}
                  onClick={checkMission}
                >
                  Check answer
                </button>
              </div>
              {missionFeedback === "hint" && (
                <div className="sm-feedback try">{currentMission.hint}</div>
              )}
              {missionFeedback === "correct" && (
                <div className="sm-feedback good">
                  Correct! You found the science word.
                </div>
              )}
              {missionFeedback === "try-again" && (
                <div className="sm-feedback try">
                  Not quite. Read the clue and try again.
                </div>
              )}
              {missionFeedback === "correct" && (
                <button
                  className="sm-next-word"
                  onClick={() => {
                    if (missionIndex < missionQuestions.length - 1) {
                      setMissionIndex((value) => value + 1);
                      setMissionFeedback("");
                    } else {
                      setMissionFeedback("finished");
                    }
                  }}
                >
                  {missionIndex === missionQuestions.length - 1
                    ? "Finish word game"
                    : "Next word →"}
                </button>
              )}
              {missionFeedback === "finished" && (
                <div className="sm-feedback good">
                  Word detective complete! You explored four important
                  mangrove science words.
                </div>
              )}
            </div>
          </div>

          <div className="sm-habitat-game">
            <div>
              <span className="sm-eyebrow">GAME 2 · BUILD A HABITAT</span>
              <h3>What does a mangrove need?</h3>
              <p>
                Choose the conditions that describe a mangrove habitat.
              </p>
            </div>
            <HabitatBuilder />
          </div>

          <div className="sm-final-quiz">
            <span className="sm-eyebrow">FINAL KNOWLEDGE CHECK</span>
            <h3>Test your mangrove knowledge</h3>
            {!quizSubmitted ? (
              <>
                {quiz.map((item, index) => (
                  <div className="sm-quiz-card" key={item.question}>
                    <small>QUESTION {index + 1}</small>
                    <h4>{item.question}</h4>
                    <div className="sm-quiz-options">
                      {item.options.map((option, optionIndex) => (
                        <button
                          key={option}
                          className={quizAnswers[index] === optionIndex ? "selected" : ""}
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
                  className="sm-primary sm-submit-quiz"
                  disabled={Object.keys(quizAnswers).length !== quiz.length}
                  onClick={() => setQuizSubmitted(true)}
                >
                  Submit quiz
                </button>
              </>
            ) : (
              <div className="sm-quiz-result">
                <div className="sm-score">{score}/{quiz.length}</div>
                <h3>{score === quiz.length ? "Mangrove Master!" : "Well explored!"}</h3>
                <p>You answered {score} out of {quiz.length} questions correctly.</p>
                {quiz.map((item, index) => (
                  <div className="sm-review" key={item.question}>
                    <strong>
                      {quizAnswers[index] === item.answer ? "Correct" : "Review"}:
                      {" "}{item.question}
                    </strong>
                    <p>{item.reason}</p>
                  </div>
                ))}
                <button
                  className="sm-primary"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                >
                  Try quiz again
                </button>
              </div>
            )}
          </div>

          <div className="sm-completion">
            <div className="sm-completion-art">
              <div className="completion-sun" />
              <MangroveTree index={0} />
              <MangroveTree index={2} />
            </div>
            <div>
              <span className="sm-eyebrow">JOURNEY COMPLETE</span>
              <h3>You explored the world of mangroves!</h3>
              <p>
                Remember: mangroves are special trees adapted to coastal
                conditions. Their roots help them breathe, hold the soil
                together and support the lives of people and animals.
              </p>
              <button className="sm-primary" onClick={resetLesson}>
                Explore again ↻
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="sm-bottom-nav">
        <button
          className="sm-secondary"
          disabled={stage === 0}
          onClick={() => chooseStage(stage - 1)}
        >
          ← Previous
        </button>
        <span>STAGE {stage + 1} / {stages.length}</span>
        {stage < stages.length - 1 ? (
          <button
            className="sm-primary"
            onClick={() => chooseStage(stage + 1)}
          >
            Next stage →
          </button>
        ) : (
          <button className="sm-primary" onClick={resetLesson}>
            Restart lesson ↻
          </button>
        )}
      </div>

      {showDidYouKnow && (
        <div className="sm-modal-backdrop" onClick={() => setShowDidYouKnow(false)}>
          <div className="sm-modal" onClick={(event) => event.stopPropagation()}>
            <button onClick={() => setShowDidYouKnow(false)}>×</button>
            <span className="sm-eyebrow">DID YOU KNOW?</span>
            <h2>A forest between river and sea</h2>
            <p>
              The Sundarbans is part of a huge delta shaped by rivers and
              tides. Its network of waterways, muddy islands and salt-tolerant
              mangrove forests makes it a very special place.
            </p>
            <button className="sm-primary" onClick={() => setShowDidYouKnow(false)}>
              Let's explore
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function HabitatBuilder() {
  const [selected, setSelected] = useState([]);
  const [checked, setChecked] = useState(false);

  const options = [
    { id: "mud", label: "Muddy soil", correct: true },
    { id: "salty", label: "Salty or brackish water", correct: true },
    { id: "tides", label: "Tidal water", correct: true },
    { id: "dry", label: "Very dry desert soil", correct: false },
    { id: "roots", label: "Special adapted roots", correct: true },
    { id: "snow", label: "Permanent snow cover", correct: false },
  ];

  const toggle = (id) => {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
    setChecked(false);
  };

  const correct = options.filter((item) => item.correct).map((item) => item.id);
  const isCorrect =
    selected.length === correct.length &&
    correct.every((id) => selected.includes(id));

  return (
    <div className="sm-habitat-builder">
      <div className="sm-habitat-options">
        {options.map((item) => (
          <button
            key={item.id}
            className={selected.includes(item.id) ? "selected" : ""}
            onClick={() => toggle(item.id)}
          >
            <span>{selected.includes(item.id) ? "✓" : "+"}</span>
            {item.label}
          </button>
        ))}
      </div>
      <div className="sm-habitat-preview">
        <div className="sm-mini-water" />
        <div className="sm-mini-mud" />
        {selected.includes("roots") && <div className="sm-mini-root" />}
        {selected.includes("mud") && <div className="sm-mini-land" />}
        <div className={`sm-mini-tree ${selected.includes("roots") ? "grown" : ""}`} />
      </div>
      <button
        className="sm-primary"
        disabled={!selected.length}
        onClick={() => setChecked(true)}
      >
        Check habitat
      </button>
      {checked && (
        <div className={`sm-feedback ${isCorrect ? "good" : "try"}`}>
          {isCorrect
            ? "Excellent! You selected the conditions and adaptations that help mangroves live in coastal habitats."
            : "Look again. Mangroves are adapted to muddy, salty, tidal places. Select all the suitable features and avoid desert or snowy conditions."}
        </div>
      )}
    </div>
  );
}
