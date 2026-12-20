import React, { useEffect, useState } from "react";
import "./FoodJourney.css";

const stages = [
  "A World of Flavours",
  "The Travelling Chilli",
  "The Sweet Story of Sugar",
  "Indian Foods Around the World",
  "Become a Food Explorer",
];

const quiz = [
  {
    question: "Where did chilli originally come from?",
    options: ["India", "South America", "China", "Brazil"],
    answer: 1,
    explanation:
      "Chilli plants were originally found in South America. They travelled to India with Portuguese travellers.",
  },
  {
    question: "Who brought chillies to India?",
    options: [
      "Chinese traders",
      "Portuguese travellers",
      "Indian farmers",
      "Brazilian sailors",
    ],
    answer: 1,
    explanation:
      "Portuguese travellers brought chillies from South America to India around 400–500 years ago.",
  },
  {
    question: "What did Indians use to spice food before chillies arrived?",
    options: ["Sugar", "Cardamom only", "Black pepper", "Salt"],
    answer: 2,
    explanation:
      "Black pepper was used to spice food before chillies became popular in Indian kitchens.",
  },
  {
    question: "What is jaggery made from?",
    options: ["Milk", "Sugarcane juice", "Wheat", "Rice"],
    answer: 1,
    explanation: "Jaggery is made by extracting and boiling sugarcane juice.",
  },
  {
    question: "Which Indian foods travelled to other parts of the world?",
    options: [
      "Rice, mangoes and bananas",
      "Only potatoes",
      "Only wheat",
      "Only apples",
    ],
    answer: 0,
    explanation:
      "Rice, mangoes and bananas from India found their way to other lands.",
  },
  {
    question: "How did food and food-making knowledge travel?",
    options: [
      "Only through rivers",
      "Through trade and travel",
      "Only through farming",
      "Through television",
    ],
    answer: 1,
    explanation:
      "People carried foods, plants, seeds and knowledge to new places through trade and travel.",
  },
];

const discoveries = [
  {
    name: "Potato",
    origin: "South America",
    detail:
      "Potatoes travelled from South America to other parts of the world and became an important food in many countries, including India.",
    art: "potato",
  },
  {
    name: "Tomato",
    origin: "South America",
    detail:
      "Tomatoes travelled across continents and became an essential ingredient in many Indian dishes.",
    art: "tomato",
  },
  {
    name: "Peanut",
    origin: "South America",
    detail:
      "Peanuts spread to many countries and became popular in snacks, cooking and farming.",
    art: "peanut",
  },
  {
    name: "Cashew",
    origin: "Brazil",
    detail:
      "The cashew tree originated in Brazil and was introduced to India. It is now grown in several Indian states.",
    art: "cashew",
  },
];

function FoodIllustration({ type, className = "" }) {
  return (
    <svg
      className={`fj-illustration ${className}`}
      viewBox="0 0 180 150"
      role="img"
      aria-label={`${type} illustration`}
    >
      {type === "chilli" && (
        <>
          <path d="M88 31 Q99 9 119 19 Q108 35 92 39" fill="#438c55" />
          <path
            d="M89 35 C63 37 37 59 45 91 C51 118 79 126 101 106 C120 88 117 60 94 41 Z"
            fill="#e84f43"
          />
          <path
            d="M49 84 Q69 105 100 98"
            fill="none"
            stroke="#ff9b77"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M90 37 Q95 25 107 23"
            fill="none"
            stroke="#34794a"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </>
      )}
      {type === "pepper" && (
        <>
          <path
            d="M90 25 Q97 12 111 19"
            stroke="#4a8751"
            strokeWidth="6"
            fill="none"
          />
          {[
            [-15, -5],
            [15, -15],
            [-35, 17],
            [24, 20],
            [0, 35],
          ].map(([x, y], i) => (
            <circle key={i} cx={90 + x} cy={75 + y} r="19" fill="#353b38" />
          ))}
        </>
      )}
      {type === "cane" && (
        <>
          {[0, 1, 2].map((n) => (
            <g
              key={n}
              transform={`translate(${35 + n * 42},0) rotate(${n === 1 ? 0 : -8},30,80)`}
            >
              <path
                d="M30 20 L30 130"
                stroke="#6c9f48"
                strokeWidth="19"
                strokeLinecap="round"
              />
              {[45, 72, 99].map((y) => (
                <path
                  key={y}
                  d={`M19 ${y} L41 ${y}`}
                  stroke="#c5d98a"
                  strokeWidth="4"
                />
              ))}
              <path d="M30 28 Q5 9 2 0 Q25 7 30 28" fill="#438d52" />
              <path d="M30 28 Q51 4 64 5 Q53 27 30 28" fill="#65a65b" />
            </g>
          ))}
        </>
      )}
      {type === "sugar" && (
        <>
          <path d="M42 43 L90 17 L138 43 L90 69 Z" fill="#fff" />
          <path d="M42 43 L90 69 L90 126 L42 99 Z" fill="#e8e7dd" />
          <path d="M90 69 L138 43 L138 99 L90 126 Z" fill="#d4d7d3" />
          <path
            d="M42 43 L90 17 L138 43"
            fill="none"
            stroke="#bfc6c1"
            strokeWidth="2"
          />
          {[0, 1, 2].map((n) => (
            <circle
              key={n}
              cx={75 + n * 16}
              cy={47 + n * 3}
              r="3"
              fill="#fff"
            />
          ))}
        </>
      )}
      {type === "jaggery" && (
        <>
          <path
            d="M45 60 L65 35 L119 35 L137 60 L123 111 L54 111 Z"
            fill="#b97b38"
          />
          <path d="M65 35 L119 35 L137 60 L85 71 Z" fill="#d99c50" />
          <path d="M85 71 L137 60 L123 111 L85 111 Z" fill="#a96d30" />
          <path d="M58 64 L80 71" stroke="#edc17c" strokeWidth="4" />
        </>
      )}
      {type === "rice" && (
        <>
          <path d="M42 82 Q90 135 138 82 Z" fill="#77a7bd" />
          <path
            d="M45 81 Q90 101 135 81"
            fill="none"
            stroke="#4d7d95"
            strokeWidth="4"
          />
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse
              key={i}
              cx={54 + (i % 4) * 23}
              cy={58 + Math.floor(i / 4) * 9}
              rx="7"
              ry="3"
              fill="#fff"
              transform={`rotate(${i % 2 ? 25 : -25} ${54 + (i % 4) * 23} ${58 + Math.floor(i / 4) * 9})`}
            />
          ))}
        </>
      )}
      {type === "mango" && (
        <>
          <path
            d="M87 35 Q53 15 34 58 Q24 109 75 117 Q133 115 137 66 Q133 35 87 35Z"
            fill="#f5ad32"
          />
          <path d="M91 35 Q104 13 129 23 Q115 43 91 45" fill="#4d9854" />
          <path
            d="M52 73 Q65 47 89 45"
            stroke="#ffdc78"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      {type === "banana" && (
        <>
          <path
            d="M36 33 Q41 105 115 112 Q141 112 150 86 Q119 101 94 81 Q60 57 53 26 Z"
            fill="#f4d13f"
          />
          <path
            d="M36 33 Q40 25 52 26 M150 86 Q157 85 161 77"
            stroke="#82662e"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M55 41 Q63 90 120 98"
            fill="none"
            stroke="#ffe986"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      )}
      {type === "potato" && (
        <path
          d="M37 79 Q27 43 66 32 Q91 18 123 38 Q156 60 130 105 Q94 132 56 111 Q34 100 37 79Z"
          fill="#b68b5a"
          stroke="#8d683f"
          strokeWidth="3"
        />
      )}
      {type === "tomato" && (
        <>
          <path
            d="M90 42 Q55 18 34 52 Q15 101 57 119 Q90 137 124 116 Q161 91 139 51 Q119 21 90 42Z"
            fill="#e94d43"
          />
          <path
            d="M90 43 L79 20 L95 32 L111 19 L104 41 L125 34 L108 52 L90 43"
            fill="#43884e"
          />
        </>
      )}
      {type === "peanut" && (
        <>
          <path
            d="M83 30 Q42 15 38 62 Q33 92 66 108 Q88 123 100 94 Q114 117 137 90 Q161 50 126 29 Q102 15 83 30Z"
            fill="#c99857"
            stroke="#9b6f3c"
            strokeWidth="3"
          />
          <path
            d="M87 35 Q68 65 87 96 M103 37 Q124 60 104 91"
            stroke="#e6c18a"
            strokeWidth="3"
            fill="none"
          />
        </>
      )}
      {type === "cashew" && (
        <>
          <path
            d="M51 31 Q96 13 128 49 Q149 75 118 107 Q86 132 55 100 Q31 77 51 31Z"
            fill="#e4b77a"
            stroke="#b58a50"
            strokeWidth="4"
          />
          <path
            d="M61 41 Q83 31 109 51 Q127 68 111 90"
            stroke="#f6d8a9"
            strokeWidth="6"
            fill="none"
          />
        </>
      )}
    </svg>
  );
}

function FoodJourney() {
  const [stage, setStage] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [autoPlay, setAutoPlay] = useState(true);
  const [selectedPose, setSelectedPose] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [journeyStep, setJourneyStep] = useState(0);
  const [sugarStep, setSugarStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  const completedQuestions = Object.keys(answers).length;
  const score = quiz.filter((q, i) => answers[i] === q.answer).length;

  useEffect(() => {
    if (!autoPlay || finished) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          setStage((current) => {
            if (current >= stages.length - 1) {
              setAutoPlay(false);
              return current;
            }
            return current + 1;
          });
          return 60;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [autoPlay, finished]);

  const goToStage = (next) => {
    setStage(Math.max(0, Math.min(next, stages.length - 1)));
    setTimeLeft(60);
  };

  const selectAnswer = (index, option) => {
    setAnswers((previous) => ({
      ...previous,
      [index]: option,
    }));
  };

  const restart = () => {
    setStage(0);
    setTimeLeft(60);
    setAnswers({});
    setJourneyStep(0);
    setSugarStep(0);
    setExpanded(null);
    setSelectedPose(null);
    setFinished(false);
    setAutoPlay(true);
  };

  const renderChilli = () => (
    <>
      <div className="fj-scene fj-chilli-scene">
        <div className="fj-scene-sun" />
        <div className="fj-land fj-land-left" />
        <div className="fj-land fj-land-right" />

        <div className="fj-map-label fj-south-label">SOUTH AMERICA</div>
        <div className="fj-map-label fj-india-label">INDIA</div>

        <div className="fj-route">
          <span className="fj-route-dot" />
          <span className="fj-route-plane">✈</span>
          <span className="fj-route-end" />
        </div>

        <div className="fj-chilli-plant">
          <div className="fj-plant-stem" />
          <div className="fj-plant-leaf leaf-a" />
          <div className="fj-plant-leaf leaf-b" />
          <FoodIllustration type="chilli" />
        </div>

        <div className="fj-chilli-caption">
          <strong>A little chilli, a big journey!</strong>
          <span>From South America to Indian kitchens</span>
        </div>
      </div>

      <div className="fj-story">
        <span className="fj-story-tag">STORY 3 · THE TRAVELLING CHILLI</span>
        <h3>How did chilli reach India?</h3>
        <p>
          Long ago, chilli plants were found only in South America. Around
          400–500 years ago, Portuguese travellers brought chillies from South
          America to India.
        </p>
        <p>
          The plants found new soil and a new climate. People in India loved
          their spicy taste, and chillies slowly became a favourite ingredient
          in Indian kitchens.
        </p>
      </div>

      <div className="fj-interactive">
        <h3>Explore the journey</h3>
        <p>Tap each step to discover what happened.</p>

        <div className="fj-timeline">
          {[
            ["01", "South America", "Chilli plants originally grew here."],
            [
              "02",
              "Portuguese travellers",
              "They carried chillies across the sea.",
            ],
            ["03", "India", "Chillies grew in new soil and climate."],
            [
              "04",
              "Indian kitchens",
              "People loved chillies and began using them.",
            ],
          ].map(([number, title, detail], index) => (
            <button
              key={number}
              className={`fj-timeline-step ${journeyStep === index ? "active" : ""} ${journeyStep > index ? "visited" : ""}`}
              onClick={() => setJourneyStep(index)}
            >
              <span>{number}</span>
              <strong>{title}</strong>
            </button>
          ))}
        </div>

        <div className="fj-discovery-box">
          <span className="fj-discovery-number">STEP {journeyStep + 1}</span>
          <h4>
            {
              [
                "The journey begins",
                "Across the ocean",
                "A new home",
                "A new favourite",
              ][journeyStep]
            }
          </h4>
          <p>
            {
              [
                "Chilli plants originally came from South America.",
                "Portuguese travellers carried chillies from South America to India.",
                "Chilli plants adjusted to the soil and climate in India.",
                "Indian people enjoyed chillies so much that they became a common part of our food.",
              ][journeyStep]
            }
          </p>
          <button onClick={() => setJourneyStep((journeyStep + 1) % 4)}>
            {journeyStep === 3 ? "Explore again" : "Next discovery"}
          </button>
        </div>
      </div>

      <div className="fj-before-after">
        <h3>Before and after chilli arrived</h3>
        <div className="fj-compare-grid">
          <div>
            <FoodIllustration type="pepper" />
            <strong>Before</strong>
            <p>Black pepper was used to spice Indian food.</p>
          </div>
          <div>
            <FoodIllustration type="chilli" />
            <strong>After</strong>
            <p>Chillies became a popular spice in Indian kitchens.</p>
          </div>
        </div>
      </div>

      <div className="fj-think">
        <span>THINK AND DISCUSS</span>
        <h3>Imagine a week without chillies!</h3>
        <p>
          What would happen if chillies disappeared from our kitchens for one
          week?
        </p>
        {[
          "Our food might taste different.",
          "We would use other spices.",
          "Both of these could happen.",
        ].map((answer, i) => (
          <button
            key={answer}
            className={selectedPose === i ? "chosen" : ""}
            onClick={() => setSelectedPose(i)}
          >
            {answer}
          </button>
        ))}
        {selectedPose !== null && (
          <div className="fj-feedback">
            Great thinking! Food habits can change when an ingredient is
            unavailable. People may use other spices, such as black pepper.
          </div>
        )}
      </div>
    </>
  );

  const renderSugar = () => (
    <>
      <div className="fj-sugar-scene">
        <div className="fj-sugar-sky" />
        <div className="fj-sugar-sun" />
        <div className="fj-field">
          {Array.from({ length: 7 }, (_, i) => (
            <div className="fj-cane" key={i} style={{ "--i": i }}>
              <div className="fj-cane-leaf" />
              <div className="fj-cane-stalk" />
              <div className="fj-cane-joint" />
            </div>
          ))}
        </div>
        <div className="fj-factory">
          <div className="fj-factory-smoke" />
          <div className="fj-factory-roof" />
          <div className="fj-factory-body">
            <div className="fj-factory-window" />
            <div className="fj-factory-door" />
          </div>
        </div>
        <div className="fj-sugar-scene-label">
          <strong>From sugarcane to sweetness</strong>
          <span>A discovery that travelled around the world</span>
        </div>
      </div>

      <div className="fj-story">
        <span className="fj-story-tag">STORY 4 · THE SWEET STORY OF SUGAR</span>
        <h3>Did you know sugar has an Indian story?</h3>
        <p>
          Long ago, people in many parts of the world used honey and other
          naturally sweet things to make their food sweet. They did not know how
          to make sugar as we do today.
        </p>
        <p>
          In India, people discovered how to make jaggery from sugarcane juice.
          Over time, they developed a way to turn jaggery into sugar.
        </p>
        <p>
          This knowledge and technique travelled to other parts of the world
          through trade and travel.
        </p>
      </div>

      <div className="fj-interactive">
        <h3>Let's make sugarcane's journey!</h3>
        <p>
          Tap the stages in the correct order to learn how sweetness is made.
        </p>

        <div className="fj-process">
          {[
            ["Growing sugarcane", "cane", "Sugarcane grows in fields."],
            [
              "Extracting juice",
              "juice",
              "Sugarcane is crushed to obtain its juice.",
            ],
            [
              "Making jaggery",
              "jaggery",
              "The juice is heated until it thickens and becomes jaggery.",
            ],
            [
              "Making sugar",
              "sugar",
              "Further processing produces sugar crystals.",
            ],
          ].map(([name, type, description], i) => (
            <button
              key={name}
              className={`fj-process-card ${sugarStep === i ? "active" : ""} ${sugarStep > i ? "done" : ""}`}
              onClick={() => setSugarStep(i)}
            >
              <FoodIllustration type={type} />
              <span>STEP {i + 1}</span>
              <strong>{name}</strong>
              {sugarStep > i && <i>Completed</i>}
            </button>
          ))}
        </div>

        <div className="fj-discovery-box">
          <span className="fj-discovery-number">
            DISCOVERY {sugarStep + 1} OF 4
          </span>
          <h4>
            {
              [
                "Sugarcane grows in the field",
                "The juice is extracted",
                "Jaggery is prepared",
                "Sugar is produced",
              ][sugarStep]
            }
          </h4>
          <p>
            {
              [
                "Farmers grow sugarcane plants, which store sweet juice inside their stalks.",
                "The sugarcane stalks are crushed to release their sweet juice.",
                "The juice is heated and thickened to make jaggery.",
                "Over time, people in India developed techniques to turn jaggery into sugar.",
              ][sugarStep]
            }
          </p>
          <button onClick={() => setSugarStep((sugarStep + 1) % 4)}>
            {sugarStep === 3 ? "See the journey again" : "Next step"}
          </button>
        </div>
      </div>

      <div className="fj-trade-scene">
        <div className="fj-trade-port">
          <div className="fj-port-building" />
          <div className="fj-port-crane" />
        </div>
        <div className="fj-trade-ship">
          <div className="fj-ship-sail" />
          <div className="fj-ship-body" />
        </div>
        <div className="fj-trade-port fj-other-port">
          <div className="fj-port-building" />
          <div className="fj-port-crane" />
        </div>
        <div className="fj-trade-caption">
          <strong>India shares its sweet discovery</strong>
          <span>Knowledge travels with people, ships and trade.</span>
        </div>
      </div>

      <div className="fj-fact">
        <span>IMPORTANT DISCOVERY</span>
        <p>
          India did not just share food. It also shared the knowledge and
          techniques used to prepare sugar.
        </p>
      </div>
    </>
  );

  const renderIndianFoods = () => (
    <>
      <div className="fj-food-world">
        <div className="fj-world-sun" />
        <div className="fj-world-land world-land-one" />
        <div className="fj-world-land world-land-two" />
        <div className="fj-world-land world-land-three" />
        <div className="fj-world-route route-one" />
        <div className="fj-world-route route-two" />
        <div className="fj-world-route route-three" />
        <div className="fj-world-food food-rice">
          <FoodIllustration type="rice" />
          <span>RICE</span>
        </div>
        <div className="fj-world-food food-mango">
          <FoodIllustration type="mango" />
          <span>MANGOES</span>
        </div>
        <div className="fj-world-food food-banana">
          <FoodIllustration type="banana" />
          <span>BANANAS</span>
        </div>
        <div className="fj-world-caption">
          <strong>Indian foods travel across the world</strong>
          <span>Flavours connect people and places.</span>
        </div>
      </div>

      <div className="fj-story">
        <span className="fj-story-tag">FOOD CONNECTS COUNTRIES</span>
        <h3>India's gifts to the world's kitchens</h3>
        <p>
          Chilli and sugar are not the only foods with interesting journeys.
          Rice, mangoes and bananas from India also found their way to other
          lands.
        </p>
        <p>
          Today, people in many countries enjoy these foods. Their journeys
          remind us that our meals carry stories and flavours from around the
          globe.
        </p>
      </div>

      <div className="fj-interactive">
        <h3>Meet the travelling foods</h3>
        <p>Select each food to discover its connection with the world.</p>

        <div className="fj-food-cards">
          {[
            [
              "rice",
              "Rice",
              "A food enjoyed in many parts of the world.",
              "Rice is an important food in India and many other countries. It is one of the foods mentioned in the textbook as an Indian gift that reached other lands.",
            ],
            [
              "mango",
              "Mango",
              "The king of fruits!",
              "Mangoes from India travelled to other lands. People across the world enjoy this delicious fruit.",
            ],
            [
              "banana",
              "Banana",
              "A fruit enjoyed around the globe.",
              "Bananas from India also travelled to other countries and became part of meals in different places.",
            ],
          ].map(([type, name, short, detail]) => (
            <button
              key={name}
              className={`fj-food-card ${expanded === name ? "expanded" : ""}`}
              onClick={() => setExpanded(expanded === name ? null : name)}
            >
              <FoodIllustration type={type} />
              <strong>{name}</strong>
              <span>{short}</span>
              {expanded === name && <p>{detail}</p>}
              <small>
                {expanded === name ? "Tap to close" : "Discover more"}
              </small>
            </button>
          ))}
        </div>
      </div>

      <div className="fj-think">
        <span>YOUR TURN</span>
        <h3>
          If you could share one Indian food with the world, what would it be?
        </h3>
        <p>
          Think of your favourite Indian food. Imagine someone in another
          country tasting it for the first time!
        </p>
        {[
          "Puran poli",
          "Idli and dosa",
          "Biryani",
          "Another favourite food",
        ].map((v, i) => (
          <button
            key={v}
            className={selectedPose === i ? "chosen" : ""}
            onClick={() => setSelectedPose(i)}
          >
            {v}
          </button>
        ))}
        {selectedPose !== null && (
          <div className="fj-feedback">
            Wonderful choice! Every food has a story, and sharing food helps
            people discover new flavours and cultures.
          </div>
        )}
      </div>
    </>
  );

  const renderExplorer = () => (
    <>
      <div className="fj-explorer-hero">
        <div className="fj-explorer-globe">
          <div className="fj-globe-land" />
          <div className="fj-globe-route" />
        </div>
        <div>
          <span>FOOD DETECTIVE MISSION</span>
          <h3>Not all our favourite foods started here!</h3>
          <p>
            Many foods travelled across the world before becoming part of our
            everyday meals.
          </p>
        </div>
      </div>

      <div className="fj-story">
        <h3>Discover more travelling foods</h3>
        <p>
          The textbook also asks us to investigate potatoes, tomatoes, peanuts
          and cashews. Select each food to discover its journey.
        </p>
      </div>

      <div className="fj-discover-grid">
        {discoveries.map((item) => (
          <button
            key={item.name}
            className={`fj-discover-card ${expanded === item.name ? "expanded" : ""}`}
            onClick={() =>
              setExpanded(expanded === item.name ? null : item.name)
            }
          >
            <FoodIllustration type={item.art} />
            <strong>{item.name}</strong>
            <span>Origin: {item.origin}</span>
            {expanded === item.name && <p>{item.detail}</p>}
            <small>
              {expanded === item.name ? "Close discovery" : "Investigate food"}
            </small>
          </button>
        ))}
      </div>

      <div className="fj-interactive">
        <h3>Food journey challenge</h3>
        <p>
          Which of these foods travelled from India to other lands according to
          the textbook?
        </p>
        {[
          ["Rice", true],
          ["Mangoes", true],
          ["Bananas", true],
          ["Chilli", false],
        ].map(([name, correct]) => (
          <button
            key={name}
            className={`fj-choice ${selectedPose === name ? "chosen" : ""}`}
            onClick={() => setSelectedPose(name)}
          >
            {name}
            <span>
              {selectedPose === name
                ? correct
                  ? "Correct! This is mentioned in the textbook."
                  : "Think again! Chilli travelled to India from South America."
                : "Select"}
            </span>
          </button>
        ))}
      </div>

      <div className="fj-quiz">
        <div className="fj-quiz-title">
          <span>FINAL KNOWLEDGE CHECK</span>
          <h3>Food Explorer Quiz</h3>
          <p>Answer all six questions to complete your adventure.</p>
          <div className="fj-quiz-progress">
            <div
              style={{ width: `${(completedQuestions / quiz.length) * 100}%` }}
            />
          </div>
          <small>
            {completedQuestions} of {quiz.length} answered
          </small>
        </div>

        {quiz.map((q, i) => (
          <div className="fj-question" key={q.question}>
            <span>QUESTION {i + 1}</span>
            <h4>{q.question}</h4>
            <div className="fj-quiz-options">
              {q.options.map((option, j) => (
                <button
                  key={option}
                  disabled={answers[i] !== undefined}
                  className={
                    answers[i] === j
                      ? j === q.answer
                        ? "correct"
                        : "incorrect"
                      : answers[i] !== undefined && j === q.answer
                        ? "correct"
                        : ""
                  }
                  onClick={() => selectAnswer(i, j)}
                >
                  {option}
                  {answers[i] === j && (j === q.answer ? " ✓" : " ✕")}
                </button>
              ))}
            </div>
            {answers[i] !== undefined && (
              <div className="fj-answer-explanation">
                {answers[i] === q.answer ? "Well done! " : "Let's learn! "}
                {q.explanation}
              </div>
            )}
          </div>
        ))}

        {completedQuestions === quiz.length && (
          <div className="fj-result">
            <div className="fj-result-star">✦</div>
            <h3>
              {score === 6 ? "Amazing Food Explorer!" : "Great Learning!"}
            </h3>
            <strong>{score} / 6</strong>
            <p>
              {score === 6
                ? "You have mastered the food journeys!"
                : "You have completed the quiz. Read the explanations to strengthen your learning."}
            </p>
            <button onClick={() => setFinished(true)}>
              Complete my lesson
            </button>
          </div>
        )}
      </div>
    </>
  );

  if (finished) {
    return (
      <div className="fj-complete">
        <div className="fj-celebration">✦ ✧ ✦ ✧ ✦</div>
        <div className="fj-complete-art">
          <FoodIllustration type="mango" />
          <FoodIllustration type="chilli" />
          <FoodIllustration type="sugar" />
        </div>
        <span>MISSION COMPLETED</span>
        <h2>You are a Food Explorer!</h2>
        <p>
          You discovered how foods travel, how India shared its food-making
          knowledge and how meals connect people across the world.
        </p>
        <div className="fj-score">
          <strong>{score}/6</strong>
          <span>Quiz score</span>
        </div>
        <button onClick={restart}>Explore the lesson again</button>
      </div>
    );
  }

  return (
    <div className="food-journey">
      <div className="fj-topbar">
        <div className="fj-progress-info">
          <div>
            <span>YOUR FOOD EXPLORATION</span>
            <strong>
              {stage + 1} / {stages.length}
            </strong>
          </div>
          <div className="fj-progress-track">
            <div style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
          </div>
        </div>
        <div className="fj-timer">
          <span className="fj-timer-icon">◷</span>
          <strong>00:{String(timeLeft).padStart(2, "0")}</strong>
          <button
            title={
              autoPlay
                ? "Pause automatic progression"
                : "Resume automatic progression"
            }
            onClick={() => setAutoPlay(!autoPlay)}
          >
            {autoPlay ? "Ⅱ" : "▶"}
          </button>
        </div>
      </div>

      <div className="fj-stage-nav">
        {stages.map((name, i) => (
          <button
            key={name}
            className={`${stage === i ? "active" : ""} ${stage > i ? "visited" : ""}`}
            onClick={() => goToStage(i)}
          >
            <span>{stage > i ? "✓" : `0${i + 1}`}</span>
            <small>{name}</small>
          </button>
        ))}
      </div>

      <section className="fj-content" key={stage}>
        <div className="fj-heading">
          <span>CHAPTER 10 · TOPIC 04 · STAGE 0{stage + 1}</span>
          <h2>
            {
              [
                "A World of Flavours",
                "The Travelling Chilli",
                "The Sweet Story of Sugar",
                "Indian Foods Around the World",
                "Become a Food Explorer",
              ][stage]
            }
          </h2>
          <p>
            {
              [
                "Have you ever wondered where the food on your plate comes from? Let's travel across the world to find out!",
                "Discover how a small spicy fruit travelled from South America and became an important part of Indian cooking.",
                "Follow the journey of sugarcane and discover India's sweet contribution to the world.",
                "Explore the Indian foods that travelled to different lands and connected people through food.",
                "Become a food detective, investigate travelling foods and test what you have learned.",
              ][stage]
            }
          </p>
        </div>

        {stage === 0 && (
          <>
            <div className="fj-opening-scene">
              <div className="fj-opening-sun" />
              <div className="fj-opening-plate">
                <div className="fj-plate-rice" />
                <div className="fj-plate-curry" />
                <div className="fj-plate-vegetable" />
              </div>
              <div className="fj-opening-food">
                <FoodIllustration type="chilli" />
                <FoodIllustration type="mango" />
                <FoodIllustration type="rice" />
              </div>
              <div className="fj-opening-caption">
                <strong>Every meal tells a story.</strong>
                <span>Some ingredients travel thousands of kilometres!</span>
              </div>
            </div>

            <div className="fj-story">
              <span className="fj-story-tag">LET'S BEGIN</span>
              <h3>Where does our food come from?</h3>
              <p>
                Look around your kitchen. The rice, spices, fruits and
                vegetables we eat may have travelled from different parts of the
                world.
              </p>
              <p>
                Some foods came to India from other countries. Some Indian foods
                travelled to other lands. People carried seeds, plants, foods
                and knowledge through trade and travel.
              </p>
            </div>

            <div className="fj-interactive">
              <h3>Can you recognise these foods?</h3>
              <p>Select each food to explore it.</p>
              <div className="fj-recognition">
                {[
                  ["chilli", "Chilli", "A spicy ingredient"],
                  ["mango", "Mango", "A sweet fruit"],
                  ["rice", "Rice", "A staple food"],
                ].map(([type, name, description]) => (
                  <button
                    key={name}
                    className={expanded === name ? "selected" : ""}
                    onClick={() => setExpanded(expanded === name ? null : name)}
                  >
                    <FoodIllustration type={type} />
                    <strong>{name}</strong>
                    <small>
                      {expanded === name ? description : "Tap to explore"}
                    </small>
                  </button>
                ))}
              </div>
            </div>

            <div className="fj-fact">
              <span>REMEMBER</span>
              <p>
                Food travels through nature, trade and human journeys. As people
                move, they share the foods and traditions they know.
              </p>
            </div>
          </>
        )}

        {stage === 1 && renderChilli()}
        {stage === 2 && renderSugar()}
        {stage === 3 && renderIndianFoods()}
        {stage === 4 && renderExplorer()}
      </section>

      <div className="fj-navigation">
        <button disabled={stage === 0} onClick={() => goToStage(stage - 1)}>
          ← Previous
        </button>
        <span>
          STAGE {stage + 1} OF {stages.length}
        </span>
        <button
          onClick={() => {
            if (stage < stages.length - 1) {
              goToStage(stage + 1);
            } else if (completedQuestions === quiz.length) {
              setFinished(true);
            }
          }}
        >
          {stage === stages.length - 1 ? "Finish lesson" : "Next stage →"}
        </button>
      </div>
    </div>
  );
}

export default FoodJourney;
