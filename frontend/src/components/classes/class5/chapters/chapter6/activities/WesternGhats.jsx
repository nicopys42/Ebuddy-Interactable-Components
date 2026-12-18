import React, { useEffect, useState } from "react";
import "./WesternGhats.css";

const BASE = "/images/chapter6/";

const stages = [
  "The Western Ghats",
  "Forest Wildlife",
  "Rivers & Hills",
  "People & Plants",
  "Fruit Discoveries",
  "Save Silent Valley",
];

const states = [
  "Gujarat",
  "Maharashtra",
  "Goa",
  "Karnataka",
  "Kerala",
  "Tamil Nadu",
];

const wildlife = [
  {
    name: "Indian Giant Squirrel",
    type: "Mammal",
    description:
      "A large tree-dwelling squirrel. It is also found in the Western Ghats and was introduced in an earlier grade's learning.",
    className: "giant-squirrel",
  },
  {
    name: "Lion-tailed Macaque",
    type: "Mammal",
    description:
      "A rare monkey with a silver-white mane around its face and a tail ending in a tuft. The textbook explains that it is found only in this region.",
    className: "macaque",
  },
  {
    name: "Birds of the forest",
    type: "Birds",
    description:
      "The forest illustration shows several birds living among the trees, hills and streams. Forest habitats support many kinds of life.",
    className: "forest-bird",
  },
];

const riverOptions = [
  { name: "Godavari", correct: true },
  { name: "Krishna", correct: true },
  { name: "Kaveri", correct: true },
  { name: "Ganga", correct: false },
  { name: "Yamuna", correct: false },
];

const questionBank = [
  {
    question: "What makes the Western Ghats special?",
    options: [
      "Rich plant and animal life",
      "Only deserts and sand dunes",
      "A region without forests",
    ],
    answer: 0,
    explanation:
      "The Western Ghats are a mountain range with rich plant and animal life. Many species found here are not found elsewhere.",
  },
  {
    question:
      "Which animal is found only in the Western Ghats according to the textbook?",
    options: ["Lion-tailed macaque", "Camel", "Polar bear"],
    answer: 0,
    explanation:
      "The textbook highlights the lion-tailed macaque as an animal found only in this region.",
  },
  {
    question: "What did researchers record in the Western Ghats?",
    options: [
      "Over 200 types of mangoes",
      "Over 200 types of snow",
      "Over 200 types of deserts",
    ],
    answer: 0,
    explanation:
      "Students, schools, farmers and experts helped record over 200 types of mangoes. They were also studying jackfruit and jamun.",
  },
  {
    question: "What happened during the Save Silent Valley Movement?",
    options: [
      "People worked together to stop a dam that would have flooded the forest",
      "People cut down the rainforest",
      "People built a road through the forest",
    ],
    answer: 0,
    explanation:
      "Villagers, students and scientists joined together. Their efforts helped stop the planned dam and protect Silent Valley.",
  },
];

function ImagePanel({ file, alt, className = "", label }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`wg-image-panel ${className}`}>
      {!failed ? (
        <img src={`${BASE}${file}`} alt={alt} onError={() => setFailed(true)} />
      ) : (
        <div className="wg-image-placeholder">
          <span className="wg-placeholder-mountain" />
          <span className="wg-placeholder-forest" />
          <small>ADD IMAGE: {file}</small>
        </div>
      )}
      {label && <span className="wg-image-label">{label}</span>}
    </div>
  );
}

function MountainScene() {
  return (
    <div className="wg-mountain-scene">
      <div className="wg-scene-sun" />
      <div className="wg-scene-cloud cloud-one" />
      <div className="wg-scene-cloud cloud-two" />
      <div className="wg-mountain mountain-one" />
      <div className="wg-mountain mountain-two" />
      <div className="wg-mountain mountain-three" />
      <div className="wg-waterfall">
        <i />
        <i />
        <i />
      </div>
      <div className="wg-scene-trees">
        {Array.from({ length: 14 }).map((_, index) => (
          <i key={index} style={{ "--tree": index }} />
        ))}
      </div>
      <div className="wg-scene-river">
        <i />
        <i />
        <i />
      </div>
      <div className="wg-scene-title">THE WESTERN GHATS</div>
    </div>
  );
}

function ForestScene() {
  return (
    <div className="wg-forest-scene">
      <div className="wg-forest-sky" />
      <div className="wg-forest-canopy canopy-back" />
      <div className="wg-forest-canopy canopy-front" />
      <div className="wg-forest-trunks">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="wg-forest-ground" />
      <div className="wg-forest-stream">
        <i />
        <i />
        <i />
      </div>
      <div className="wg-forest-firefly firefly-one" />
      <div className="wg-forest-firefly firefly-two" />
      <div className="wg-forest-firefly firefly-three" />
      <span className="wg-forest-caption">A LIVING FOREST HABITAT</span>
    </div>
  );
}

function RiverScene() {
  return (
    <div className="wg-river-scene">
      <div className="wg-river-mountain mountain-back" />
      <div className="wg-river-mountain mountain-front" />
      <div className="wg-river-source" />
      <div className="wg-river-water">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="wg-river-bank bank-left" />
      <div className="wg-river-bank bank-right" />
      <span className="wg-river-label">FROM THE HILLS TO THE PLAINS</span>
    </div>
  );
}

function PlantScene() {
  return (
    <div className="wg-plant-scene">
      <div className="wg-plant-sun" />
      <div className="wg-plant-hill" />
      <div className="wg-herb herb-one">
        <i />
        <i />
        <i />
      </div>
      <div className="wg-herb herb-two">
        <i />
        <i />
        <i />
      </div>
      <div className="wg-herb herb-three">
        <i />
        <i />
        <i />
      </div>
      <div className="wg-plant-ground" />
      <span className="wg-plant-caption">FOREST PLANTS AND HERBS</span>
    </div>
  );
}

function SilentValleyScene() {
  return (
    <div className="wg-silent-scene">
      <div className="wg-silent-sky" />
      <div className="wg-silent-hill hill-back" />
      <div className="wg-silent-hill hill-front" />
      <div className="wg-silent-trees">
        {Array.from({ length: 10 }).map((_, index) => (
          <i key={index} style={{ "--tree": index }} />
        ))}
      </div>
      <div className="wg-silent-river">
        <i />
        <i />
        <i />
      </div>
      <div className="wg-silent-mist" />
      <span className="wg-silent-caption">SILENT VALLEY · KERALA</span>
    </div>
  );
}

function StageHeader({ number, eyebrow, title, description }) {
  return (
    <div className="wg-stage-header">
      <span className="wg-eyebrow">
        STOP {number} · {eyebrow}
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function QuestionCard({ question, onAttempt, disabled = false }) {
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="wg-question-card">
      <span className="wg-eyebrow">PAUSE AND THINK</span>
      <h3>{question.question}</h3>
      <div className="wg-options">
        {question.options.map((option, index) => (
          <button
            key={option}
            className={selected === index ? "selected" : ""}
            disabled={submitted || disabled}
            onClick={() => setSelected(index)}
          >
            <span>{String.fromCharCode(65 + index)}</span>
            {option}
          </button>
        ))}
      </div>
      {!submitted ? (
        <button
          className="wg-primary"
          disabled={selected === null || disabled}
          onClick={() => {
            setSubmitted(true);
            onAttempt?.(selected, question.answer);
          }}
        >
          Submit answer
        </button>
      ) : (
        <div
          className={`wg-feedback ${selected === question.answer ? "correct" : "review"}`}
        >
          <strong>
            {selected === question.answer ? "Correct!" : "Good attempt!"}
          </strong>
          <p>{question.explanation}</p>
        </div>
      )}
    </div>
  );
}

function RiverSelectionGame({ onComplete }) {
  const [selected, setSelected] = useState([]);
  const [checked, setChecked] = useState(false);

  const toggle = (name) => {
    setSelected((previous) =>
      previous.includes(name)
        ? previous.filter((item) => item !== name)
        : [...previous, name],
    );
    setChecked(false);
  };

  const check = () => {
    setChecked(true);
    onComplete?.();
  };

  const correctCount = riverOptions.filter((item) => item.correct).length;
  const isCorrect =
    selected.length === correctCount &&
    selected.every(
      (name) => riverOptions.find((item) => item.name === name)?.correct,
    );

  return (
    <div className="wg-game-card">
      <span className="wg-eyebrow">RIVER DETECTIVE · SELECT ALL THREE</span>
      <h3>Which of these rivers begin in the Western Ghats?</h3>
      <p>Select the three correct rivers.</p>
      <div className="wg-river-options">
        {riverOptions.map((item) => (
          <button
            key={item.name}
            className={selected.includes(item.name) ? "selected" : ""}
            disabled={checked}
            onClick={() => toggle(item.name)}
          >
            <span>{selected.includes(item.name) ? "✓" : "+"}</span>
            {item.name}
          </button>
        ))}
      </div>
      {!checked ? (
        <button
          className="wg-primary"
          disabled={!selected.length}
          onClick={check}
        >
          Check rivers
        </button>
      ) : (
        <div className={`wg-feedback ${isCorrect ? "correct" : "review"}`}>
          <strong>
            {isCorrect ? "Excellent river detective!" : "Good attempt!"}
          </strong>
          <p>
            Examples of rivers that originate in the Western Ghats include
            Godavari, Krishna and Kaveri. Try to remember their names.
          </p>
        </div>
      )}
    </div>
  );
}

function FruitSurveyActivity({ onComplete }) {
  const [fruit, setFruit] = useState("Mango");
  const [varieties, setVarieties] = useState("");
  const [localName, setLocalName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="wg-survey-card">
      <span className="wg-eyebrow">ACTIVITY · BECOME A YOUNG RESEARCHER</span>
      <h3>Discover fruits and vegetables in your region</h3>
      <p>
        Researchers recorded over 200 types of mangoes in the Western Ghats.
        They were also studying jackfruit and jamun. Now investigate what grows
        in your own state.
      </p>
      <div className="wg-survey-fields">
        <label>
          Choose a fruit or vegetable
          <select
            value={fruit}
            onChange={(event) => setFruit(event.target.value)}
          >
            <option>Mango</option>
            <option>Jackfruit</option>
            <option>Jamun</option>
            <option>Banana</option>
            <option>Other fruit or vegetable</option>
          </select>
        </label>
        <label>
          Name a local variety
          <input
            value={localName}
            onChange={(event) => setLocalName(event.target.value)}
            placeholder="e.g. a variety known locally"
          />
        </label>
        <label>
          How many varieties do you know?
          <input
            type="number"
            min="1"
            value={varieties}
            onChange={(event) => setVarieties(event.target.value)}
            placeholder="Enter a number"
          />
        </label>
      </div>
      {!submitted ? (
        <button
          className="wg-primary"
          disabled={!localName.trim() || !varieties || Number(varieties) < 1}
          onClick={() => {
            setSubmitted(true);
            onComplete?.();
          }}
        >
          Save my survey
        </button>
      ) : (
        <div className="wg-feedback correct">
          <strong>Survey entry saved in this lesson!</strong>
          <p>
            You recorded {varieties} variety/varieties of {fruit.toLowerCase()}.
            Ask a teacher or elder to help you discover more local varieties.
            This entry stays in the lesson only until it is refreshed.
          </p>
        </div>
      )}
    </div>
  );
}

function ProtectionPlan({ onComplete }) {
  const [choices, setChoices] = useState([]);
  const [checked, setChecked] = useState(false);

  const actions = [
    { text: "Protect trees and forest habitats", good: true },
    { text: "Avoid disturbing wild animals", good: true },
    { text: "Teach others why forests matter", good: true },
    { text: "Cut trees to make more space", good: false },
    { text: "Harm animals for fun", good: false },
  ];

  const toggle = (text) => {
    setChoices((previous) =>
      previous.includes(text)
        ? previous.filter((item) => item !== text)
        : [...previous, text],
    );
    setChecked(false);
  };

  const check = () => {
    setChecked(true);
    onComplete?.();
  };

  const correct = actions.filter((item) => item.good).map((item) => item.text);
  const allCorrect =
    choices.length === correct.length &&
    choices.every((item) => correct.includes(item));

  return (
    <div className="wg-game-card">
      <span className="wg-eyebrow">FOREST GUARDIAN GAME</span>
      <h3>Build a protection plan</h3>
      <p>
        Select all the actions that can help protect an animal, bird or forest.
      </p>
      <div className="wg-river-options">
        {actions.map((item) => (
          <button
            key={item.text}
            className={choices.includes(item.text) ? "selected" : ""}
            disabled={checked}
            onClick={() => toggle(item.text)}
          >
            <span>{choices.includes(item.text) ? "✓" : "+"}</span>
            {item.text}
          </button>
        ))}
      </div>
      {!checked ? (
        <button
          className="wg-primary"
          disabled={!choices.length}
          onClick={check}
        >
          Submit protection plan
        </button>
      ) : (
        <div className={`wg-feedback ${allCorrect ? "correct" : "review"}`}>
          <strong>
            {allCorrect
              ? "A thoughtful protection plan!"
              : "Let's improve the plan."}
          </strong>
          <p>
            Protecting habitats, avoiding disturbance and teaching others are
            useful ways to care for wildlife.
          </p>
        </div>
      )}
    </div>
  );
}

export default function WesternGhats() {
  const [stage, setStage] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [stateAttempted, setStateAttempted] = useState(false);
  const [stateAnswer, setStateAnswer] = useState("");
  const [forestQuestionDone, setForestQuestionDone] = useState(false);
  const [riverGameDone, setRiverGameDone] = useState(false);
  const [peopleQuestionDone, setPeopleQuestionDone] = useState(false);
  const [fruitSurveyDone, setFruitSurveyDone] = useState(false);
  const [silentQuestionDone, setSilentQuestionDone] = useState(false);
  const [protectionPlanDone, setProtectionPlanDone] = useState(false);
  const [finalAnswers, setFinalAnswers] = useState({});
  const [finalSubmitted, setFinalSubmitted] = useState(false);
  const [showDidYouKnow, setShowDidYouKnow] = useState(false);

  const finalQuestions = [
    {
      question:
        "Which animal is highlighted as found only in the Western Ghats?",
      options: ["Lion-tailed macaque", "Camel", "Polar bear"],
      answer: 0,
      explanation:
        "The lion-tailed macaque is a special animal of this region.",
    },
    {
      question: "What did researchers record over 200 types of?",
      options: ["Mangoes", "Rivers", "Bird nests"],
      answer: 0,
      explanation: "Researchers recorded over 200 types of mangoes.",
    },
    {
      question: "Where is Silent Valley National Park?",
      options: ["Kerala", "Rajasthan", "Punjab"],
      answer: 0,
      explanation: "Silent Valley National Park is in Kerala.",
    },
    {
      question: "What is a protected area?",
      options: [
        "A place kept safe to protect nature and wildlife",
        "A place where all trees are cut",
        "A place where animals are harmed",
      ],
      answer: 0,
      explanation:
        "Protected areas safeguard plants, animals and natural habitats.",
    },
  ];

  const finalScore = finalQuestions.reduce(
    (score, item, index) =>
      score + (finalAnswers[index] === item.answer ? 1 : 0),
    0,
  );

  const stageBlocked =
    (stage === 0 && !stateAttempted) ||
    (stage === 1 && !forestQuestionDone) ||
    (stage === 2 && !riverGameDone) ||
    (stage === 3 && !peopleQuestionDone) ||
    (stage === 4 && !fruitSurveyDone) ||
    (stage === 5 &&
      (!silentQuestionDone || !protectionPlanDone || !finalSubmitted));

  useEffect(() => {
    if (!autoTour || stageBlocked) return undefined;

    const timer = setInterval(() => {
      setSeconds((previous) => {
        if (previous >= 14) {
          setStage((current) => Math.min(current + 1, stages.length - 1));
          return 0;
        }
        return previous + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [autoTour, stageBlocked]);

  const goToStage = (next) => {
    setStage(next);
    setSeconds(0);
  };

  const resetLesson = () => {
    setStage(0);
    setAutoTour(false);
    setSeconds(0);
    setStateAttempted(false);
    setStateAnswer("");
    setForestQuestionDone(false);
    setRiverGameDone(false);
    setPeopleQuestionDone(false);
    setFruitSurveyDone(false);
    setSilentQuestionDone(false);
    setProtectionPlanDone(false);
    setFinalAnswers({});
    setFinalSubmitted(false);
    setShowDidYouKnow(false);
  };

  return (
    <section className="wg-lesson">
      <div className="wg-stage-nav">
        {stages.map((name, index) => (
          <button
            key={name}
            className={`${stage === index ? "active" : ""} ${stage > index ? "done" : ""}`}
            onClick={() => goToStage(index)}
          >
            <span>{index + 1}</span>
            <small>{name}</small>
          </button>
        ))}
      </div>

      <div className="wg-tour-bar">
        <div>
          <strong>Western Ghats Explorer</strong>
          <small>
            {stageBlocked
              ? "Timer paused — complete or attempt the activity to continue."
              : autoTour
                ? `Next stage in ${15 - seconds} seconds`
                : "Start the guided tour. Questions pause the timer."}
          </small>
        </div>
        <button
          className={autoTour ? "running" : ""}
          onClick={() => {
            setAutoTour((value) => !value);
            setSeconds(0);
          }}
        >
          {autoTour ? "Pause tour" : "Start auto tour"}
        </button>
      </div>
      <div className="wg-progress">
        <span style={{ width: `${(seconds / 15) * 100}%` }} />
      </div>

      {stage === 0 && (
        <div className="wg-welcome-stage">
          <div className="wg-hero-copy">
            <span className="wg-eyebrow">CHAPTER 6 · SOME UNIQUE PLACES</span>
            <h2>Western Ghats: A World of Forests and Wildlife</h2>
            <p>
              Travel along a long chain of forested hills. Discover unique
              animals, rivers, medicinal plants, fruit varieties and the people
              who work together to protect these natural treasures.
            </p>
            <div className="wg-tags">
              <span>Mountain range</span>
              <span>Rich biodiversity</span>
              <span>Nature hotspot</span>
            </div>
            <button className="wg-primary" onClick={() => goToStage(0)}>
              Explore the hills
            </button>
          </div>

          <MountainScene />

          <div className="wg-map-section">
            <div>
              <span className="wg-eyebrow">FIND IT ON THE MAP</span>
              <h3>Where are the Western Ghats?</h3>
              <p>
                The Western Ghats are a long chain of forested hills along the
                western side of India. The textbook asks you to locate the range
                and identify the six states it passes through.
              </p>
            </div>
            <ImagePanel
              file="western-ghats-map.png"
              alt="Textbook map showing the location of the Western Ghats in India"
              //   label="WESTERN GHATS · INDIA"
              className="wg-map-image"
            />
          </div>

          <div className="wg-state-panel">
            <span className="wg-eyebrow">EXPLORE THE SIX STATES</span>
            <div className="wg-state-chips">
              {states.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </div>
          </div>

          <div className="wg-question-card">
            <span className="wg-eyebrow">TEXTBOOK WRITE ACTIVITY</span>
            <h3>Name any two states through which the Western Ghats pass.</h3>
            <input
              value={stateAnswer}
              onChange={(event) => {
                setStateAnswer(event.target.value);
                setStateAttempted(false);
              }}
              placeholder="Enter two state names..."
            />
            {!stateAttempted ? (
              <button
                className="wg-primary"
                disabled={!stateAnswer.trim()}
                onClick={() => setStateAttempted(true)}
              >
                Submit attempt
              </button>
            ) : (
              <div className="wg-feedback correct">
                The six states are Gujarat, Maharashtra, Goa, Karnataka, Kerala
                and Tamil Nadu. Check your answer against this list.
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 1 && (
        <div className="wg-wildlife-stage">
          <StageHeader
            number="01"
            eyebrow="BIODIVERSITY"
            title="A Forest Full of Life"
            description="The Western Ghats are a nature hotspot. Many plants and animals found here are not found anywhere else in the world."
          />
          <ImagePanel
            file="western-ghats-forest.png"
            alt="Textbook illustration of the Western Ghats forest"
            label="A FOREST HABITAT"
            className="wg-wide-image"
          />
          <ForestScene />

          <div className="wg-wildlife-cards">
            {[
              {
                name: "Indian Giant Squirrel",
                type: "MAMMAL",
                image: "indian-giant-squirrel.png",
                description:
                  "A large tree-dwelling squirrel found in the Western Ghats.",
                fact: "It spends much of its life among the trees.",
              },
              {
                name: "Lion-tailed Macaque",
                type: "MAMMAL",
                image: "lion-tailed-macaque.png",
                description:
                  "A rare monkey with a silver-white mane around its face and a tail ending in a tuft.",
                fact: "It is found only in the Western Ghats region, as described in the textbook.",
              },
              {
                name: "Birds of the Forest",
                type: "BIRDS",
                image: "western-ghats-birds.png",
                description:
                  "Birds live among the trees, hills and streams of the forest.",
                fact: "Forests provide food, shelter and nesting places for birds.",
              },
            ].map((animal, index) => (
              <article className="wg-animal-card" key={animal.name}>
                <div className={`wg-animal-visual animal-visual-${index + 1}`}>
                  <div className="wg-animal-sun" />
                  <div className="wg-animal-hill" />
                  <div className="wg-animal-tree tree-left" />
                  <div className="wg-animal-tree tree-right" />
                  <div className="wg-animal-image-wrap">
                    <img
                      src={`/images/chapter6/${animal.image}`}
                      alt={animal.name}
                    />
                  </div>
                  <div className="wg-animal-ground" />
                </div>

                <div className="wg-animal-info">
                  <span className="wg-eyebrow">{animal.type}</span>
                  <h3>{animal.name}</h3>
                  <p>{animal.description}</p>

                  <div className="wg-animal-fact">
                    <strong>DISCOVER</strong>
                    <span>{animal.fact}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <ImagePanel
            file="western-ghats-wildlife.png"
            alt="Textbook forest illustration showing animals and birds"
            label="OBSERVE THE TEXTBOOK PICTURE"
            className="wg-wide-image"
          />

          <div className="wg-observation">
            <span className="wg-eyebrow">
              LOOK CLOSELY · TEXTBOOK PICTURE ACTIVITY
            </span>
            <h3>What animals and birds can you spot in the forest picture?</h3>
            <p>
              Look at the picture and identify the different animals, birds and
              other living things. Notice where they are found — in trees, near
              the stream or on the forest floor.
            </p>
          </div>

          <QuestionCard
            question={questionBank[0]}
            onAttempt={() => setForestQuestionDone(true)}
          />
        </div>
      )}

      {stage === 2 && (
        <div className="wg-rivers-stage">
          <StageHeader
            number="02"
            eyebrow="WATER AND LANDSCAPE"
            title="Rivers Born in the Hills"
            description="Several rivers of India begin in the Western Ghats. These hills are important sources of water."
          />
          <RiverScene />
          <div className="wg-river-learning">
            <div>
              <span className="wg-eyebrow">FROM THE MOUNTAINS</span>
              <h3>Hills, streams and rivers</h3>
              <p>
                Rainwater flows down the slopes. Small streams join to form
                larger rivers, carrying water towards other regions. Forests and
                healthy hills help protect these water sources.
              </p>
            </div>
            <ImagePanel
              file="western-ghats-forest.png"
              alt="Western Ghats hills and forest landscape"
              label="HILLS AND STREAMS"
            />
          </div>
          <RiverSelectionGame onComplete={() => setRiverGameDone(true)} />
          <div className="wg-write-prompt">
            <strong>Textbook Write activity</strong>
            <p>Can you name three rivers that start from the Western Ghats?</p>
            <span>Godavari · Krishna · Kaveri</span>
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="wg-people-stage">
          <StageHeader
            number="03"
            eyebrow="PEOPLE AND NATURE"
            title="People, Plants and Forests"
            description="The forests are home to many plants used in traditional medicine and to communities who have lived here for generations."
          />
          <ImagePanel
            file="western-ghats-plants.png"
            alt="Textbook illustration of plants and vegetation in the Western Ghats"
            // label="PLANTS OF THE WESTERN GHATS"
            className="wg-wide-image"
          />
          <PlantScene />
          <div className="wg-people-facts">
            <div className="wg-fact-card">
              <span className="wg-fact-number">01</span>
              <h3>Medicinal plants</h3>
              <p>
                Many plants in these hills are used in traditional medicine.
                Some of these plants grow only in this region.
              </p>
            </div>
            <div className="wg-fact-card">
              <span className="wg-fact-number">02</span>
              <h3>Forest communities</h3>
              <p>
                Many tribal communities and other forest-dwelling people have
                lived here for generations.
              </p>
            </div>
            <div className="wg-fact-card">
              <span className="wg-fact-number">03</span>
              <h3>Forest livelihoods</h3>
              <p>
                People depend on the forest and its plants for food, medicine
                and their livelihood.
              </p>
            </div>
          </div>
          <div className="wg-connection-panel">
            <h3>Everything is connected</h3>
            <div className="wg-connection-flow">
              <span>Forests</span>
              <i />
              <span>Plants</span>
              <i />
              <span>People</span>
              <i />
              <span>Livelihoods</span>
            </div>
            <p>
              Healthy forests support plants, animals, rivers and people. Caring
              for the forest helps protect all these connections.
            </p>
          </div>
          <QuestionCard
            question={{
              question:
                "How do forest-dwelling communities depend on the forests?",
              options: [
                "For food, medicine and livelihood",
                "Only for building roads",
                "Only for sports",
              ],
              answer: 0,
              explanation:
                "The textbook explains that forest communities depend on forest plants for food, medicine and livelihood.",
            }}
            onAttempt={() => setPeopleQuestionDone(true)}
          />
        </div>
      )}

      {stage === 4 && (
        <div className="wg-fruit-stage">
          <StageHeader
            number="04"
            eyebrow="DISCOVERY AND RESEARCH"
            title="A World of Fruit Varieties"
            description="Students, schools, farmers and experts worked together to record the many fruit varieties found in the Western Ghats."
          />
          <ImagePanel
            file="western-ghats-fruit-survey.png"
            alt="Textbook illustration of students documenting fruit varieties"
            // label="STUDENTS AND RESEARCHERS"
            className="wg-wide-image"
          />
          <div className="wg-fruit-discovery">
            <div className="wg-fruit-number">
              <strong>200+</strong>
              <span>types of mangoes recorded</span>
            </div>
            <div>
              <span className="wg-eyebrow">A REMARKABLE SURVEY</span>
              <h3>More than 200 types of mangoes!</h3>
              <p>
                With help from schools, farmers and experts, researchers
                recorded over 200 types of mangoes in the Western Ghats. They
                were also looking at jackfruit and jamun.
              </p>
            </div>
          </div>
          <div className="wg-fruit-strip">
            <div className="wg-fruit mango">
              <i />
            </div>
            <div className="wg-fruit jackfruit">
              <i />
            </div>
            <div className="wg-fruit jamun">
              <i />
            </div>
          </div>
          <div className="wg-fruit-labels">
            <span>Mango</span>
            <span>Jackfruit</span>
            <span>Jamun</span>
          </div>
          <FruitSurveyActivity onComplete={() => setFruitSurveyDone(true)} />
        </div>
      )}

      {stage === 5 && (
        <div className="wg-silent-stage">
          <StageHeader
            number="05"
            eyebrow="CONSERVATION STORY"
            title="Save Silent Valley"
            description="A rainforest in Kerala became a symbol of how people can work together to protect nature."
          />
          <ImagePanel
            file="silent-valley.png"
            alt="Textbook illustration of Silent Valley rainforest in Kerala"
            label="SILENT VALLEY NATIONAL PARK · KERALA"
            className="wg-wide-image"
          />
          <SilentValleyScene />
          <div className="wg-silent-story">
            <div className="wg-story-card">
              <span className="wg-eyebrow">THE FOREST</span>
              <h3>A special rainforest</h3>
              <p>
                Silent Valley National Park is a wonderful rainforest in Kerala
                and home to many rare plants and animals.
              </p>
              <p>
                Unlike many rainforests that are full of the sound of cicada
                insects, this rainforest was silent, giving the valley its name.
              </p>
            </div>
            <div className="wg-story-card">
              <span className="wg-eyebrow">THE MOVEMENT</span>
              <h3>People united to protect it</h3>
              <p>
                A dam was planned that would have flooded this special forest.
                Villagers, students and scientists joined the Save Silent Valley
                Movement.
              </p>
              <p>
                Their efforts helped stop the dam. Today, Silent Valley remains
                a protected forest.
              </p>
            </div>
          </div>
          <div className="wg-timeline">
            <div>
              <span>01</span>
              <strong>A dam was proposed</strong>
              <p>The plan threatened to flood the forest.</p>
            </div>
            <i />
            <div>
              <span>02</span>
              <strong>People came together</strong>
              <p>Villagers, students and scientists joined the movement.</p>
            </div>
            <i />
            <div>
              <span>03</span>
              <strong>The forest was protected</strong>
              <p>The movement helped stop the dam.</p>
            </div>
          </div>

          <QuestionCard
            question={questionBank[3]}
            onAttempt={() => setSilentQuestionDone(true)}
          />

          <div className="wg-protected-panel">
            <div>
              <span className="wg-eyebrow">DO YOU KNOW?</span>
              <h3>What are protected areas?</h3>
              <p>
                Protected areas are special places such as forests, rivers or
                hills kept safe by the government to protect animals, plants and
                nature. People are not allowed to cut trees or harm animals in
                these areas.
              </p>
              <p>
                The Western Ghats have over 50 protected areas, including
                wildlife sanctuaries, national parks and tiger reserves.
              </p>
            </div>
            <ImagePanel
              file="western-ghats-protected-areas.png"
              alt="Protected forest habitat and wildlife in the Western Ghats"
              label="PROTECTING NATURE"
            />
          </div>

          <div className="wg-protected-wildlife">
            <h3>Wildlife protected in these areas</h3>
            <div>
              <span>Lion-tailed macaque</span>
              <span>Tiger</span>
              <span>Elephant</span>
              <span>Hornbill</span>
            </div>
            <p>
              Protected areas help keep forests and rivers healthy and provide
              safe habitats for rare animals.
            </p>
          </div>

          <ProtectionPlan onComplete={() => setProtectionPlanDone(true)} />

          <div className="wg-final-quiz">
            <span className="wg-eyebrow">FINAL CHALLENGE</span>
            <h3>Western Ghats Explorer Quiz</h3>
            {!finalSubmitted ? (
              <>
                {finalQuestions.map((item, index) => (
                  <div className="wg-final-question" key={item.question}>
                    <small>QUESTION {index + 1}</small>
                    <h4>{item.question}</h4>
                    <div className="wg-options">
                      {item.options.map((option, optionIndex) => (
                        <button
                          key={option}
                          className={
                            finalAnswers[index] === optionIndex
                              ? "selected"
                              : ""
                          }
                          onClick={() =>
                            setFinalAnswers((previous) => ({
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
                  className="wg-primary"
                  disabled={
                    Object.keys(finalAnswers).length !== finalQuestions.length
                  }
                  onClick={() => setFinalSubmitted(true)}
                >
                  Submit final quiz
                </button>
              </>
            ) : (
              <div className="wg-final-result">
                <strong>
                  {finalScore} / {finalQuestions.length}
                </strong>
                <h3>
                  {finalScore === 4 ? "Nature Champion!" : "Well explored!"}
                </h3>
                <p>You have completed the Western Ghats journey.</p>
                {finalQuestions.map((item) => (
                  <div className="wg-review" key={item.question}>
                    <b>{item.question}</b>
                    <p>{item.explanation}</p>
                  </div>
                ))}
                <button
                  className="wg-primary"
                  onClick={() => {
                    setFinalAnswers({});
                    setFinalSubmitted(false);
                  }}
                >
                  Try quiz again
                </button>
              </div>
            )}
          </div>

          <div className="wg-reflection">
            <span className="wg-eyebrow">LET US REFLECT</span>
            <h3>Think about your journey</h3>
            <p>What surprised you most about the Western Ghats, and why?</p>
            <p>How can people help protect forests and wildlife?</p>
            <p>
              Which place would you like to visit, and what would you do there?
            </p>
          </div>
          <div className="wg-completion">
            <MountainScene />
            <div>
              <span className="wg-eyebrow">JOURNEY COMPLETE</span>
              <h3>Every part of nature is connected</h3>
              <p>
                From tiny herbs to great rivers, rare animals to people,
                everything is connected. We can help protect these wonderful
                places by learning, respecting and caring for nature.
              </p>
              <button className="wg-primary" onClick={resetLesson}>
                Explore again
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="wg-bottom-nav">
        <button
          className="wg-secondary"
          disabled={stage === 0}
          onClick={() => goToStage(stage - 1)}
        >
          ← Previous
        </button>
        <span>
          STAGE {stage + 1} / {stages.length}
        </span>
        {stage < stages.length - 1 ? (
          <button className="wg-primary" onClick={() => goToStage(stage + 1)}>
            Next stage →
          </button>
        ) : (
          <button className="wg-primary" onClick={resetLesson}>
            Restart ↻
          </button>
        )}
      </div>
    </section>
  );
}
