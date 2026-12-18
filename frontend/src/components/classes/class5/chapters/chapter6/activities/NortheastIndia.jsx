import React, { useEffect, useState } from "react";
import "./NortheastIndia.css";

const stages = [
  "Welcome",
  "Eight States",
  "Market & Festival",
  "Bamboo Homes",
  "Bhut Jolokia",
  "Hargila Guardians",
];

const states = [
  {
    name: "Arunachal Pradesh",
    short: "AR",
    fact: "Known for its mountains, forests and rich biodiversity.",
  },
  {
    name: "Assam",
    short: "AS",
    fact: "Known for the Brahmaputra, tea gardens and the Hargila conservation story.",
  },
  {
    name: "Manipur",
    short: "MN",
    fact: "Known for its hills, valleys, traditions and rich cultural life.",
  },
  {
    name: "Meghalaya",
    short: "ML",
    fact: "Known for green hills, heavy rainfall and living root bridges.",
  },
  {
    name: "Mizoram",
    short: "MZ",
    fact: "Known for green hills, bamboo and vibrant community traditions.",
  },
  {
    name: "Nagaland",
    short: "NL",
    fact: "Known for its hills, crafts and many distinct communities.",
  },
  {
    name: "Tripura",
    short: "TR",
    fact: "Known for its forests, bamboo crafts and cultural traditions.",
  },
  {
    name: "Sikkim",
    short: "SK",
    fact: "The eighth state in Northeast India, known for its Himalayan landscapes.",
  },
];

const marketQuestions = [
  {
    question: "Which items can you identify in the textbook market picture?",
    options: [
      "Baskets, pots and vegetables",
      "Cars, computers and phones",
      "Books, clocks and shoes",
    ],
    answer: 0,
    reason:
      "The illustration shows traditional market goods and handmade items.",
  },
  {
    question: "What does the festival scene show?",
    options: [
      "People celebrating together through traditional dress and dance",
      "People working in a factory",
      "A sports competition",
    ],
    answer: 0,
    reason:
      "The illustration shows a community celebration with traditional clothing, music and dance.",
  },
  {
    question: "What does the picture tell us about people in the Northeast?",
    options: [
      "Culture and nature are closely connected",
      "Everyone lives in the same kind of house",
      "People do not celebrate festivals",
    ],
    answer: 0,
    reason:
      "The textbook explains that everyday life, crafts, festivals and traditions are connected with nature.",
  },
];

const houseQuestion = {
  question: "Why are bamboo structures useful for houses in some places?",
  options: [
    "Bamboo is locally available and useful for building",
    "Bamboo makes houses float in the sky",
    "Bamboo prevents all rain and earthquakes",
  ],
  answer: 0,
  reason:
    "Bamboo is a useful local building material. House designs also respond to local weather and surroundings.",
};

const pepperQuestion = {
  question: "What is Bhut Jolokia also called?",
  options: ["Ghost pepper", "Sweet bell pepper", "Black pepper"],
  answer: 0,
  reason: "Bhut Jolokia is also known as ghost pepper.",
};

const hargilaQuestion = {
  question: "What is the Hargila?",
  options: [
    "The Greater Adjutant Stork",
    "A kind of fish",
    "A mountain flower",
  ],
  answer: 0,
  reason: "Hargila is the local name for the Greater Adjutant Stork.",
};

function StageNavigation({ stage, onSelect }) {
  return (
    <div className="ne-stage-nav">
      {stages.map((name, index) => (
        <button
          key={name}
          className={`${stage === index ? "active" : ""} ${stage > index ? "done" : ""}`}
          onClick={() => onSelect(index)}
        >
          <span>{index + 1}</span>
          <small>{name}</small>
        </button>
      ))}
    </div>
  );
}

function HillLandscape() {
  return (
    <div className="ne-landscape">
      <div className="ne-sky">
        <div className="ne-sun" />
        <div className="ne-cloud ne-cloud-a" />
        <div className="ne-cloud ne-cloud-b" />
        <div className="ne-bird-flock">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="ne-mountain mountain-back" />
      <div className="ne-mountain mountain-mid" />
      <div className="ne-mountain mountain-front" />
      <div className="ne-forest">
        {Array.from({ length: 12 }).map((_, i) => (
          <i key={i} style={{ "--tree-index": i }} />
        ))}
      </div>
      <div className="ne-river">
        <i />
        <i />
        <i />
      </div>
      <div className="ne-landscape-label">NORTHEAST INDIA</div>
    </div>
  );
}

function MarketScene() {
  return (
    <div className="ne-market-scene">
      <div className="ne-market-hills" />
      <div className="ne-market-house">
        <div className="ne-market-roof" />
        <div className="ne-market-wall">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="ne-market-stall">
        <div className="ne-stall-roof" />
        <div className="ne-stall-counter" />
        <div className="ne-market-goods">
          <i className="basket" />
          <i className="pot" />
          <i className="vegetable" />
          <i className="basket second" />
          <i className="pot second" />
        </div>
      </div>
      <div className="ne-market-people">
        <div className="market-person person-one">
          <i className="head" />
          <i className="body" />
          <i className="legs" />
        </div>
        <div className="market-person person-two">
          <i className="head" />
          <i className="body" />
          <i className="legs" />
        </div>
        <div className="market-person person-three">
          <i className="head" />
          <i className="body" />
          <i className="legs" />
        </div>
      </div>
      <div className="ne-market-ground" />
      <div className="ne-market-caption">A COMMUNITY MARKET</div>
    </div>
  );
}

function BambooHouseScene() {
  return (
    <div className="ne-bamboo-scene">
      <div className="ne-bamboo-sky">
        <div className="ne-bamboo-cloud" />
        <div className="ne-bamboo-hill" />
      </div>
      <div className="ne-bamboo-house">
        <div className="ne-house-roof" />
        <div className="ne-house-upper">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="ne-house-floor" />
        <div className="ne-house-stilts">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="ne-house-stairs" />
      </div>
      <div className="ne-bamboo-plants">
        <i />
        <i />
        <i />
      </div>
      <div className="ne-bamboo-ground" />
      <div className="ne-bamboo-label">A HOME BUILT WITH LOCAL MATERIALS</div>
    </div>
  );
}

function PepperPlant() {
  return (
    <div className="ne-pepper-plant">
      <div className="pepper-stem" />
      <div className="pepper-leaf leaf-one" />
      <div className="pepper-leaf leaf-two" />
      <div className="pepper-leaf leaf-three" />
      <div className="pepper-fruit fruit-one" />
      <div className="pepper-fruit fruit-two" />
      <div className="pepper-fruit fruit-three" />
      <div className="pepper-pot" />
    </div>
  );
}

function HargilaBird({ large = false }) {
  return (
    <div className={`ne-hargila-bird ${large ? "large" : ""}`}>
      <div className="hargila-body" />
      <div className="hargila-neck" />
      <div className="hargila-head" />
      <div className="hargila-beak" />
      <div className="hargila-pouch" />
      <div className="hargila-wing" />
      <div className="hargila-leg leg-one" />
      <div className="hargila-leg leg-two" />
      <div className="hargila-eye" />
    </div>
  );
}

function NestScene() {
  return (
    <div className="ne-nest-scene">
      <div className="ne-nest-sky" />
      <div className="ne-nest-tree">
        <div className="nest-trunk" />
        <div className="nest-branch branch-one" />
        <div className="nest-branch branch-two" />
        <div className="nest-leaves leaves-one" />
        <div className="nest-leaves leaves-two" />
        <div className="ne-bird-nest">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="ne-perched-bird">
          <HargilaBird />
        </div>
      </div>
      <div className="ne-nest-ground" />
      <div className="ne-nest-caption">PROTECTING NESTING TREES</div>
    </div>
  );
}

function ChoiceQuestion({ item, onAttempt, answered, selected, setSelected }) {
  return (
    <div className="ne-question-card">
      <span className="ne-eyebrow">THINK AND ANSWER</span>
      <h3>{item.question}</h3>
      <div className="ne-question-options">
        {item.options.map((option, index) => (
          <button
            key={option}
            className={selected === index ? "selected" : ""}
            onClick={() => setSelected(index)}
            disabled={answered}
          >
            <span>{String.fromCharCode(65 + index)}</span>
            {option}
          </button>
        ))}
      </div>
      {!answered ? (
        <button
          className="ne-primary"
          disabled={selected === null}
          onClick={onAttempt}
        >
          Submit answer
        </button>
      ) : (
        <div
          className={`ne-answer-feedback ${selected === item.answer ? "correct" : "review"}`}
        >
          <strong>
            {selected === item.answer ? "Well done!" : "Good try!"}
          </strong>
          <p>{item.reason}</p>
        </div>
      )}
    </div>
  );
}

export default function NortheastIndia() {
  const [stage, setStage] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [selectedState, setSelectedState] = useState(0);
  const [stateAttempted, setStateAttempted] = useState(false);
  const [stateAnswer, setStateAnswer] = useState("");
  const [marketAnswers, setMarketAnswers] = useState({});
  const [marketIndex, setMarketIndex] = useState(0);
  const [marketDone, setMarketDone] = useState(false);
  const [houseChoice, setHouseChoice] = useState(null);
  const [houseDone, setHouseDone] = useState(false);
  const [pepperChoice, setPepperChoice] = useState(null);
  const [pepperDone, setPepperDone] = useState(false);
  const [hargilaChoice, setHargilaChoice] = useState(null);
  const [hargilaDone, setHargilaDone] = useState(false);
  const [nestChoices, setNestChoices] = useState([]);
  const [nestChecked, setNestChecked] = useState(false);
  const [finalAnswers, setFinalAnswers] = useState({});
  const [finalSubmitted, setFinalSubmitted] = useState(false);
  const [showDidYouKnow, setShowDidYouKnow] = useState(false);

  // A stage is held until the learner has attempted its question/activity.
  const stageBlocked =
    (stage === 1 && !stateAttempted) ||
    (stage === 2 && !marketDone) ||
    (stage === 3 && !houseDone) ||
    (stage === 4 && !pepperDone) ||
    (stage === 5 && (!hargilaDone || !nestChecked));

  useEffect(() => {
    if (!autoTour || stageBlocked) return undefined;

    const interval = setInterval(() => {
      setSeconds((previous) => {
        if (previous >= 11) {
          setStage((current) => Math.min(current + 1, stages.length - 1));
          return 0;
        }
        return previous + 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [autoTour, stageBlocked]);

  const goToStage = (next) => {
    setStage(next);
    setSeconds(0);
  };

  const stateScore = states
    .slice(0, 7)
    .some((item) =>
      stateAnswer.toLowerCase().includes(item.name.toLowerCase()),
    );

  const marketQuestion = marketQuestions[marketIndex];

  const finalQuestions = [
    {
      question: "How many states make up Northeast India?",
      options: ["Seven", "Eight", "Nine"],
      answer: 1,
      reason: "The seven sister states and Sikkim make eight states.",
    },
    {
      question:
        "Which state is associated with the Hargila story in the textbook?",
      options: ["Assam", "Goa", "Punjab"],
      answer: 0,
      reason:
        "The textbook describes community efforts to protect Hargila nests in the Northeast.",
    },
    {
      question: "What is Bhut Jolokia?",
      options: ["A chilli", "A bird", "A river"],
      answer: 0,
      reason: "Bhut Jolokia is a very hot chilli also called ghost pepper.",
    },
    {
      question: "What is one important idea from this lesson?",
      options: [
        "Culture and nature grow together",
        "All places have the same traditions",
        "Wildlife does not need protection",
      ],
      answer: 0,
      reason:
        "The textbook highlights the close connection between people, culture and nature.",
    },
  ];

  const finalScore = finalQuestions.reduce(
    (score, item, index) =>
      score + (finalAnswers[index] === item.answer ? 1 : 0),
    0,
  );

  const toggleNestChoice = (choice) => {
    setNestChoices((previous) =>
      previous.includes(choice)
        ? previous.filter((item) => item !== choice)
        : [...previous, choice],
    );
    setNestChecked(false);
  };

  const checkNest = () => setNestChecked(true);

  const resetLesson = () => {
    setStage(0);
    setAutoTour(false);
    setSeconds(0);
    setSelectedState(0);
    setStateAttempted(false);
    setStateAnswer("");
    setMarketAnswers({});
    setMarketIndex(0);
    setMarketDone(false);
    setHouseChoice(null);
    setHouseDone(false);
    setPepperChoice(null);
    setPepperDone(false);
    setHargilaChoice(null);
    setHargilaDone(false);
    setNestChoices([]);
    setNestChecked(false);
    setFinalAnswers({});
    setFinalSubmitted(false);
    setShowDidYouKnow(false);
  };

  return (
    <section className="ne-lesson">
      <StageNavigation stage={stage} onSelect={goToStage} />

      <div className="ne-tour-control">
        <div>
          <strong>Guided Northeast journey</strong>
          <small>
            {stageBlocked
              ? "Tour paused — complete or attempt the activity to continue."
              : autoTour
                ? `Next stage in ${12 - seconds} seconds`
                : "Start the timed tour. Questions pause the timer."}
          </small>
        </div>
        <button
          className={autoTour ? "tour-on" : ""}
          onClick={() => {
            setAutoTour((value) => !value);
            setSeconds(0);
          }}
        >
          {autoTour ? "Pause tour" : "Start auto tour"}
        </button>
      </div>
      <div className="ne-tour-track">
        <span style={{ width: `${(seconds / 12) * 100}%` }} />
      </div>

      {stage === 0 && (
        <div className="ne-welcome">
          <div className="ne-hero-copy">
            <span className="ne-eyebrow">CHAPTER 6 · SOME UNIQUE PLACES</span>
            <h2>Northeast India: Green Hills and Great Traditions</h2>
            <p>
              Travel through green hills, flowing rivers, lively markets,
              traditional homes and wonderful wildlife. Discover how culture and
              nature grow together.
            </p>
            <button className="ne-primary" onClick={() => goToStage(1)}>
              Start exploring →
            </button>
            <div className="ne-hero-tags">
              <span>8 states</span>
              <span>Rich traditions</span>
              <span>Wildlife</span>
            </div>
          </div>
          <HillLandscape />
          <div className="ne-intro-note">
            <div className="ne-note-mark" />
            <div>
              <span className="ne-eyebrow">YOUR JOURNEY</span>
              <h3>A region full of colours, creativity and life</h3>
              <p>
                People live closely with nature. Forests, rivers, animals,
                weaving, crafts, music, dance and festivals are connected with
                everyday life.
              </p>
            </div>
          </div>
        </div>
      )}

      {stage === 1 && (
        <div className="ne-states-stage">
          <div className="ne-section-heading">
            <span className="ne-eyebrow">STOP 01 · EXPLORE THE REGION</span>
            <h2>Meet the Eight States</h2>
            <p>
              The Seven Sisters, together with Sikkim, make up Northeast India.
              Select a state to explore it.
            </p>
          </div>

          <div className="ne-state-explorer">
            <div className="ne-state-map ne-state-map-image">
              <img
                src="/images/chapter6/northeast-india-map.webp"
                alt="Illustrated map of Northeast India showing the Seven Sister states"
              />

              <div className="ne-map-caption">
                NORTHEAST INDIA · SEVEN SISTERS
              </div>
            </div>
            <div className="ne-state-detail">
              <span className="ne-state-number">
                STATE {selectedState + 1} OF 8
              </span>
              <h3>{states[selectedState].name}</h3>
              <p>{states[selectedState].fact}</p>
              <div className="ne-state-switch">
                <button onClick={() => setSelectedState((v) => (v + 7) % 8)}>
                  ←
                </button>
                <button onClick={() => setSelectedState((v) => (v + 1) % 8)}>
                  →
                </button>
              </div>
            </div>
          </div>

          <div className="ne-state-key">
            <div className="ne-key-heading">
              <h3>The Seven Sisters + Sikkim</h3>
              <span>Tap any state</span>
            </div>
            <div className="ne-state-grid">
              {states.map((item, index) => (
                <button
                  key={item.short}
                  className={selectedState === index ? "active" : ""}
                  onClick={() => setSelectedState(index)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="ne-state-question">
            <span className="ne-eyebrow">YOUR TURN · NAME THE STATES</span>
            <h3>Can you name any one of the Seven Sisters?</h3>
            <input
              value={stateAnswer}
              onChange={(event) => {
                setStateAnswer(event.target.value);
                setStateAttempted(false);
              }}
              placeholder="Type a state name..."
            />
            {!stateAttempted ? (
              <button
                className="ne-primary"
                disabled={!stateAnswer.trim()}
                onClick={() => setStateAttempted(true)}
              >
                Submit attempt
              </button>
            ) : (
              <div
                className={`ne-answer-feedback ${stateScore ? "correct" : "review"}`}
              >
                {stateScore
                  ? "Correct! That is one of the Seven Sisters."
                  : "Good attempt! The Seven Sisters are Arunachal Pradesh, Assam, Manipur, Meghalaya, Mizoram, Nagaland and Tripura. Sikkim is the eighth state."}
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="ne-market-stage">
          <div className="ne-section-heading">
            <span className="ne-eyebrow">STOP 02 · PEOPLE AND TRADITIONS</span>
            <h2>A Market Full of Life</h2>
            <p>
              Look closely at the textbook illustration. Notice the market,
              traditional clothing, people celebrating and the natural landscape
              around them.
            </p>
          </div>
          <MarketScene />
          <div className="ne-market-observe">
            <div>
              <span className="ne-eyebrow">LOOK CLOSELY</span>
              <h3>What can you spot?</h3>
              <p>
                Traditional goods, handmade items, people in colourful clothing,
                community celebrations and animals in the surroundings.
              </p>
            </div>
            <div className="ne-market-fact">
              <strong>Culture + Nature</strong>
              <span>
                Crafts, music, dance and festivals are part of life in the
                region.
              </span>
            </div>
          </div>

          <ChoiceQuestion
            item={marketQuestion}
            selected={marketAnswers[marketIndex] ?? null}
            setSelected={(value) =>
              setMarketAnswers((previous) => ({
                ...previous,
                [marketIndex]: value,
              }))
            }
            answered={marketDone}
            onAttempt={() => {
              if (marketIndex < marketQuestions.length - 1) {
                setMarketIndex((value) => value + 1);
              } else {
                setMarketDone(true);
              }
            }}
          />
          {!marketDone && (
            <div className="ne-question-progress">
              Picture question {marketIndex + 1} of {marketQuestions.length}
            </div>
          )}
          {marketDone && (
            <div className="ne-answer-feedback correct">
              Picture exploration complete! You have explored the market,
              celebration and the connection between culture and nature.
            </div>
          )}
        </div>
      )}

      {stage === 3 && (
        <div className="ne-homes-stage">
          <div className="ne-section-heading">
            <span className="ne-eyebrow">STOP 03 · SMART HOMES</span>
            <h2>Homes Close to Nature</h2>
            <p>
              Houses in different places are designed in ways that suit their
              surroundings. Explore this bamboo house.
            </p>
          </div>
          <BambooHouseScene />
          <div className="ne-house-learning">
            <div className="ne-house-feature">
              <span className="feature-bamboo" />
              <div>
                <strong>Bamboo</strong>
                <p>
                  A useful material available in many parts of the Northeast.
                </p>
              </div>
            </div>
            <div className="ne-house-feature">
              <span className="feature-stilts" />
              <div>
                <strong>Raised structures</strong>
                <p>
                  In some areas, houses are raised on stilts to suit local
                  conditions, including heavy rain and flooding.
                </p>
              </div>
            </div>
            <div className="ne-house-feature">
              <span className="feature-roof" />
              <div>
                <strong>Local design</strong>
                <p>
                  Materials and house designs reflect the weather, land and
                  resources of a place.
                </p>
              </div>
            </div>
          </div>
          <ChoiceQuestion
            item={houseQuestion}
            selected={houseChoice}
            setSelected={setHouseChoice}
            answered={houseDone}
            onAttempt={() => setHouseDone(true)}
          />
        </div>
      )}

      {stage === 4 && (
        <div className="ne-pepper-stage">
          <div className="ne-section-heading">
            <span className="ne-eyebrow">STOP 04 · DID YOU KNOW?</span>
            <h2>Meet the Bhut Jolokia</h2>
            <p>
              The Northeast is also known for remarkable plants and foods. One
              chilli has a particularly fiery reputation!
            </p>
          </div>
          <div className="ne-pepper-feature">
            <div className="ne-pepper-visual">
              <PepperPlant />
              <div className="ne-pepper-spark spark-one" />
              <div className="ne-pepper-spark spark-two" />
              <div className="ne-pepper-spark spark-three" />
            </div>
            <div className="ne-pepper-copy">
              <span className="ne-eyebrow">DID YOU KNOW?</span>
              <h3>Bhut Jolokia</h3>
              <p className="ne-pepper-alias">Also called the Ghost Pepper</p>
              <p>
                The textbook tells us that Bhut Jolokia is one of the hottest
                chillies in the world. It grows in Northeast India.
              </p>
              <div className="ne-pepper-uses">
                <span>Used in pickles</span>
                <span>Used in chutneys</span>
                <span>Can help keep elephants away from crops</span>
              </div>
            </div>
          </div>
          <div className="ne-pepper-note">
            <strong>Remember:</strong> This is an extremely hot chilli. It is a
            plant to learn about, not something to taste as a game!
          </div>
          <ChoiceQuestion
            item={pepperQuestion}
            selected={pepperChoice}
            setSelected={setPepperChoice}
            answered={pepperDone}
            onAttempt={() => setPepperDone(true)}
          />
        </div>
      )}

      {stage === 5 && (
        <div className="ne-hargila-stage">
          <div className="ne-section-heading">
            <span className="ne-eyebrow">STOP 05 · WILDLIFE CONSERVATION</span>
            <h2>Become a Hargila Guardian</h2>
            <p>
              The textbook shows women teaching children to help protect the
              nests of the Hargila bird. Let's discover why this matters.
            </p>
          </div>
          <div className="ne-hargila-intro">
            <div className="ne-hargila-art">
              <div className="ne-hargila-tree-shape" />
              <HargilaBird large />
              <div className="ne-hargila-grass" />
            </div>
            <div>
              <span className="ne-eyebrow">MEET THE HARGILA</span>
              <h3>Greater Adjutant Stork</h3>
              <p>
                Hargila is the local name for the Greater Adjutant Stork. It is
                a large bird found in parts of Northeast India.
              </p>
              <p>
                In the textbook story, women teach children how to help protect
                the birds' nests.
              </p>
            </div>
          </div>

          <div className="ne-conservation-panel">
            <div className="ne-conservation-copy">
              <span className="ne-eyebrow">COMMUNITY CONSERVATION</span>
              <h3>People working together to protect wildlife</h3>
              <p>
                Protecting nesting trees and teaching children about the birds
                helps communities care for wildlife. The Hargila conservation
                story shows how local people can make a difference.
              </p>
              <div className="ne-conservation-points">
                <span>Protect nesting trees</span>
                <span>Teach children about the bird</span>
                <span>Care for nests and young birds</span>
              </div>
            </div>
            <NestScene />
          </div>

          <ChoiceQuestion
            item={hargilaQuestion}
            selected={hargilaChoice}
            setSelected={setHargilaChoice}
            answered={hargilaDone}
            onAttempt={() => setHargilaDone(true)}
          />

          <div className="ne-nest-game">
            <span className="ne-eyebrow">
              MINI GAME · MAKE A SAFE NESTING PLACE
            </span>
            <h3>What helps protect Hargila nests?</h3>
            <p>Select all the helpful actions.</p>
            <div className="ne-nest-options">
              {[
                "Protect nesting trees",
                "Teach children about the bird",
                "Disturb the nest",
                "Care for the surrounding habitat",
              ].map((choice) => (
                <button
                  key={choice}
                  className={nestChoices.includes(choice) ? "selected" : ""}
                  onClick={() => toggleNestChoice(choice)}
                  disabled={nestChecked}
                >
                  <span>{nestChoices.includes(choice) ? "✓" : "+"}</span>
                  {choice}
                </button>
              ))}
            </div>
            {!nestChecked ? (
              <button
                className="ne-primary"
                disabled={!nestChoices.length}
                onClick={checkNest}
              >
                Check my choices
              </button>
            ) : (
              <div
                className={`ne-answer-feedback ${
                  nestChoices.length === 3 &&
                  !nestChoices.includes("Disturb the nest")
                    ? "correct"
                    : "review"
                }`}
              >
                {nestChoices.length === 3 &&
                !nestChoices.includes("Disturb the nest")
                  ? "Excellent! You chose all three helpful actions."
                  : "Good attempt! Protect nesting trees, teach children and care for the habitat. Never disturb a nest."}
              </div>
            )}
          </div>

          <div className="ne-final-quiz">
            <span className="ne-eyebrow">FINAL CHALLENGE</span>
            <h3>What have you discovered?</h3>
            {!finalSubmitted ? (
              <>
                {finalQuestions.map((item, index) => (
                  <div className="ne-final-question" key={item.question}>
                    <small>QUESTION {index + 1}</small>
                    <h4>{item.question}</h4>
                    <div className="ne-question-options">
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
                  className="ne-primary"
                  disabled={
                    Object.keys(finalAnswers).length !== finalQuestions.length
                  }
                  onClick={() => setFinalSubmitted(true)}
                >
                  Submit final quiz
                </button>
              </>
            ) : (
              <div className="ne-final-result">
                <div className="ne-score">
                  {finalScore}/{finalQuestions.length}
                </div>
                <h3>
                  {finalScore === 4 ? "Northeast Explorer!" : "Well explored!"}
                </h3>
                <p>You completed the Northeast India journey.</p>
                {finalQuestions.map((item, index) => (
                  <div className="ne-review-item" key={item.question}>
                    <strong>{item.question}</strong>
                    <p>{item.reason}</p>
                  </div>
                ))}
                <button
                  className="ne-primary"
                  onClick={() => {
                    setFinalAnswers({});
                    setFinalSubmitted(false);
                  }}
                >
                  Try again
                </button>
              </div>
            )}
          </div>

          <div className="ne-completion">
            <HillLandscape />
            <div>
              <span className="ne-eyebrow">JOURNEY COMPLETE</span>
              <h3>Culture and nature grow together</h3>
              <p>
                Northeast India is rich in forests, rivers, wildlife, weaving,
                crafts, music, dance and festivals. People and nature are
                closely connected.
              </p>
              <button className="ne-primary" onClick={resetLesson}>
                Explore again ↻
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="ne-bottom-nav">
        <button
          className="ne-secondary"
          disabled={stage === 0}
          onClick={() => goToStage(stage - 1)}
        >
          ← Previous
        </button>
        <span>
          STAGE {stage + 1} / {stages.length}
        </span>
        {stage < stages.length - 1 ? (
          <button className="ne-primary" onClick={() => goToStage(stage + 1)}>
            Next stage →
          </button>
        ) : (
          <button className="ne-primary" onClick={resetLesson}>
            Restart ↻
          </button>
        )}
      </div>
    </section>
  );
}
