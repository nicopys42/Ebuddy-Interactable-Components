import React, { useEffect, useState, useRef } from "react";
import {
  Droplets,
  Volume2,
  VolumeX,
  RotateCcw,
  Check,
  ArrowRight,
  Sparkles,
  Leaf,
  Fish,
  Waves,
} from "lucide-react";
import Wally from "../../../components/Wally.jsx";
import "./FreshwaterHabitats.css";
import FoodChainActivity from "./FoodChainActivity.jsx";
import WaterChallenge from "./WaterChallenge.jsx";

const STAGES = [
  { id: "intro", label: "Explore the pond", emoji: "🏞️" },
  { id: "animals", label: "Life in water", emoji: "🐟" },
  { id: "adaptations", label: "Animal features", emoji: "🔎" },
  { id: "plants", label: "Plants in water", emoji: "🪷" },
  { id: "foodchain", label: "Who eats whom?", emoji: "🕸️" },
  { id: "protect", label: "Protect our pond", emoji: "💚" },
];

const ANIMALS = [
  {
    id: "fish",
    name: "Fish",
    emoji: "🐟",
    position: "fish",
    title: "A swimmer of the pond",
    fact: "Fish have fins that help them swim through water.",
    dialogue:
      "Meet my little fish friend! Look at its fins. Fish use their fins to swim through water. Isn't that wonderful?",
  },
  {
    id: "frog",
    name: "Frog",
    emoji: "🐸",
    position: "frog",
    title: "A visitor on the lotus leaf",
    fact: "Frogs can be seen sitting on lotus leaves near ponds.",
    dialogue:
      "Ribbit, ribbit! Can you spot the frog sitting on the lotus leaf? The pond is home to many different living beings.",
  },
  {
    id: "heron",
    name: "Pond heron",
    emoji: "🪿",
    position: "heron",
    title: "The patient fisher",
    fact: "A pond heron has long, thin legs and a long, pointed beak. It stands still to catch fish.",
    dialogue:
      "Look at the pond heron! It has long, thin legs and a long, pointed beak. It can stand still near the water and catch fish.",
  },
  {
    id: "dragonfly",
    name: "Dragonfly",
    emoji: "🦋",
    position: "dragonfly",
    title: "A fast flyer",
    fact: "A dragonfly flies fast, lays eggs near water and eats mosquitoes.",
    dialogue:
      "There goes a dragonfly! It flies fast, lays its eggs near water and eats mosquitoes. Freshwater habitats are important even to insects!",
  },
  {
    id: "turtle",
    name: "Freshwater turtle",
    emoji: "🐢",
    position: "turtle",
    title: "A pond and river dweller",
    fact: "The textbook describes a soft-shelled turtle that lives in ponds and rivers.",
    dialogue:
      "Here is a freshwater turtle! The soft-shelled turtle in our textbook lives in ponds and rivers.",
  },
  {
    id: "snake",
    name: "Water snake",
    emoji: "🐍",
    position: "snake",
    title: "A fish and frog eater",
    fact: "The textbook describes a harmless water snake that eats fish and frogs.",
    dialogue:
      "Can you see the water snake? The water snake described in our lesson is harmless and eats fish and frogs.",
  },
];

const PLANTS = [
  {
    id: "lotus",
    name: "Lotus and water lily",
    emoji: "🪷",
    type: "Rooted floating plants",
    fact: "Their flowers and leaves float on the water, while their roots stay in the pond bed.",
    dialogue:
      "Look at the lotus and water lily! Their beautiful leaves and flowers float on the water, but their roots remain in the pond bed.",
  },
  {
    id: "hyacinth",
    name: "Water hyacinth",
    emoji: "🌿",
    type: "Free-floating plant",
    fact: "Water hyacinth floats freely on the water and can spread quickly.",
    dialogue:
      "This is water hyacinth. Unlike lotus, it floats freely on the water instead of staying rooted in the pond bed.",
  },
  {
    id: "reeds",
    name: "Reeds",
    emoji: "🎋",
    type: "Edge plants",
    fact: "Reeds are tall, grass-like plants that grow along the edges of ponds.",
    dialogue:
      "See those tall plants near the edge? They are reeds. They grow along the edges of ponds.",
  },
];

const WALLY_POSITIONS = {
  intro: { x: 12, y: 42 },
  animals: { x: 12, y: 40 },
  adaptations: { x: 80, y: 40 },
  plants: { x: 12, y: 40 },
  foodchain: { x: 50, y: 40 },
  protect: { x: 80, y: 40 },
};

const INTRO_DIALOGUE =
  "Hello, water explorers! I'm Wally. Imagine that rain has filled a pond near your school. What do you think we might find living in and around it? Let's explore this freshwater habitat together!";

const STAGE_DIALOGUES = {
  intro: INTRO_DIALOGUE,
  animals:
    "A pond is full of life! We may see tiny fish swimming, a frog sitting on a lotus leaf, birds near the water and insects flying above it. Different living beings depend on freshwater habitats.",
  adaptations:
    "Animals have special features that help them live in their surroundings. Fish use fins to swim. A pond heron has long, thin legs and a pointed beak to catch fish. Let's discover more animal friends!",
  plants:
    "Freshwater plants grow in different ways. Some float on the water, some grow under the water, and some have roots in the pond bed while their leaves and flowers appear above the water. Let's meet them!",
  foodchain:
    "Living beings in a freshwater habitat depend on one another for food. The textbook asks us to play Who Eats Whom. For example, a pond heron catches fish. What might happen if all the fish disappeared?",
  protect:
    "Our pond is a home for many plants and animals. Freshwater supports life, so we should care for it, keep the habitat clean and avoid disturbing the living things that depend on it. Let's become pond protectors!",
};

export default function FreshwaterHabitats({ onRestartChapter }) {
  //for switing tabs
  const [activeView, setActiveView] = useState("explore");
  const [stage, setStage] = useState("intro");
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [foodAnswer, setFoodAnswer] = useState("");
  const [completedActions, setCompletedActions] = useState([]);
  const [voiceOn, setVoiceOn] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  const position = WALLY_POSITIONS[stage];

  const selectedAnimalInfo = ANIMALS.find(
    (animal) => animal.id === selectedAnimal,
  );

  const selectedPlantInfo = PLANTS.find((plant) => plant.id === selectedPlant);
  const [lessonFinished, setLessonFinished] = useState(false);
  function finishLesson() {
    setLessonFinished(true);
    window.speechSynthesis?.cancel();

    setTimeout(() => {
      completionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);
  }
  const dialogue = selectedAnimalInfo
    ? selectedAnimalInfo.dialogue
    : selectedPlantInfo
      ? selectedPlantInfo.dialogue
      : stage === "foodchain" && foodAnswer === "heron"
        ? "That's right! The pond heron stands still and catches fish with its long, pointed beak. This is one example of how animals depend on one another for food!"
        : stage === "foodchain" && foodAnswer === "other"
          ? "Good thinking! The food-chain activity asks us to think about who eats whom. Different animals may depend on one another for food. Try the pond heron too!"
          : showSummary
            ? "Wonderful work, Pond Protector! You explored freshwater animals, their special features, water plants and how living beings depend on one another. Keep caring for freshwater habitats!"
            : STAGE_DIALOGUES[stage];
  const [showWaterChallenge, setShowWaterChallenge] = useState(false);
  const completionRef = useRef(null);
  useEffect(() => {
    setIsMoving(true);
    const timer = setTimeout(() => setIsMoving(false), 800);
    return () => clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (
      !voiceOn ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(dialogue);
    utterance.rate = 1;
    utterance.pitch = 1.15;
    window.speechSynthesis.speak(utterance);

    return () => window.speechSynthesis.cancel();
  }, [dialogue, voiceOn]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function changeStage(nextStage) {
    setStage(nextStage);
    setSelectedAnimal(null);
    setSelectedPlant(null);
    setFoodAnswer("");
    setShowSummary(false);
  }

  function selectAnimal(id) {
    setSelectedAnimal(id);
    setSelectedPlant(null);
  }
  function handleCreatureClick(id) {
    setSelectedAnimal(id);
    setSelectedPlant(null);
    setShowSummary(false);
  }

  function selectPlant(id) {
    setSelectedPlant(id);
    setSelectedAnimal(null);
  }

  function toggleAction(id) {
    setCompletedActions((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }

  function resetActivity() {
    setStage("intro");
    setSelectedAnimal(null);
    setSelectedPlant(null);
    setFoodAnswer("");
    setCompletedActions([]);
    setShowSummary(false);
  }

  function nextStage() {
    const currentIndex = STAGES.findIndex((item) => item.id === stage);

    if (currentIndex < STAGES.length - 1) {
      changeStage(STAGES[currentIndex + 1].id);
    } else {
      setShowSummary(true);
    }
  }

  const stageIndex = STAGES.findIndex((item) => item.id === stage);

  return (
    <div className="freshwater-habitat">
      {/* Main activity tabs */}
      <div className="fh-main-tabs">
        <button
          className={`fh-main-tab ${activeView === "explore" ? "active" : ""}`}
          onClick={() => setActiveView("explore")}
        >
          <Waves size={16} />
          Pond Explorer
        </button>

        <button
          className={`fh-main-tab ${
            activeView === "foodchain" ? "active" : ""
          }`}
          onClick={() => setActiveView("foodchain")}
        >
          <Sparkles size={16} />
          Activity 10: Who Eats Whom?
        </button>
      </div>
      {activeView === "explore" && (
        <>
          {/* Keep your existing toolbar, scene, content,
        dialogue panel and footer here, unchanged */}

          {/* Toolbar */}
          <div className="fh-toolbar">
            <div className="fh-stage-pills">
              <span className="fh-toolbar-label">POND EXPLORER</span>

              {STAGES.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`fh-pill ${stage === item.id ? "active" : ""} ${
                    index < stageIndex ? "visited" : ""
                  }`}
                  onClick={() => changeStage(item.id)}
                >
                  <span>{item.emoji}</span>
                  {item.label}
                  {index < stageIndex && <Check size={12} />}
                </button>
              ))}
            </div>

            <div className="fh-toolbar-actions">
              <button
                type="button"
                className={`fh-icon-btn ${voiceOn ? "active" : ""}`}
                onClick={() => setVoiceOn((previous) => !previous)}
                title={voiceOn ? "Turn voice off" : "Read Wally's dialogue"}
              >
                {voiceOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
              </button>

              <button
                type="button"
                className="fh-icon-btn"
                onClick={resetActivity}
                title="Restart activity"
              >
                <RotateCcw size={17} />
              </button>
            </div>
          </div>

          {/* Interactive pond scene */}
          <div className={`fh-scene fh-scene-${stage}`}>
            <svg
              viewBox="0 0 900 430"
              className="fh-scene-svg"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="A freshwater pond with fish, frog, pond heron, dragonfly and aquatic plants"
            >
              <defs>
                <linearGradient id="fhSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#bae6fd" />
                  <stop offset="100%" stopColor="#effaff" />
                </linearGradient>

                <linearGradient id="fhWater" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0369a1" />
                </linearGradient>
              </defs>

              {/* Sky and distant land */}
              <rect width="900" height="430" fill="url(#fhSky)" />

              <circle cx="760" cy="66" r="34" fill="#facc15" opacity=".95" />

              <g fill="#fff" opacity=".95">
                <ellipse cx="160" cy="83" rx="55" ry="19" />
                <ellipse cx="192" cy="68" rx="37" ry="27" />
                <ellipse cx="225" cy="83" rx="43" ry="18" />
              </g>

              <path
                d="M0 205 Q170 175 330 206 T650 195 T900 205 L900 430 L0 430Z"
                fill="#86c66b"
              />

              {/* Pond */}
              <path
                d="M0 238 Q180 214 350 238 T680 230 T900 240 L900 430 L0 430Z"
                fill="url(#fhWater)"
              />

              {/* Water ripples */}
              {[90, 220, 400, 610, 790].map((x, index) => (
                <ellipse
                  key={x}
                  cx={x}
                  cy={285 + (index % 2) * 42}
                  rx="42"
                  ry="7"
                  fill="none"
                  stroke="#bae6fd"
                  strokeWidth="2"
                  opacity=".55"
                  className="fh-ripple"
                  style={{ animationDelay: `${index * 0.4}s` }}
                />
              ))}

              {/* Pond bank */}
              <path
                d="M0 235 Q160 213 330 238 T660 230 T900 240"
                fill="none"
                stroke="#4d7c0f"
                strokeWidth="13"
              />

              {/* Reeds */}
              {[35, 65, 95, 760, 800, 840, 875].map((x, index) => (
                <g key={x} className="fh-reed">
                  <path
                    d={`M${x} 244 Q${x - 8} 195 ${x + (index % 2 ? 5 : -5)} 158`}
                    fill="none"
                    stroke="#15803d"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M${x + (index % 2 ? 5 : -5)} 180 q-20 -14 -24 -4`}
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {/* Lotus leaves */}
              <g className="fh-lily">
                <ellipse cx="270" cy="282" rx="53" ry="17" fill="#16a34a" />
                <path d="M270 282 L270 265" stroke="#166534" strokeWidth="2" />
                <path
                  d="M270 265 Q260 242 270 226 Q280 242 270 265"
                  fill="#f472b6"
                />
                <path
                  d="M270 265 Q248 246 252 231 Q268 238 270 265"
                  fill="#fb7185"
                />
                <circle cx="270" cy="250" r="7" fill="#facc15" />
              </g>

              <g className="fh-lily">
                <ellipse cx="600" cy="320" rx="52" ry="15" fill="#22c55e" />
                <ellipse cx="600" cy="316" rx="25" ry="8" fill="#4ade80" />
              </g>

              {/* Floating water hyacinth */}
              <g className="fh-hyacinth">
                <ellipse cx="720" cy="280" rx="25" ry="10" fill="#16a34a" />
                <ellipse cx="704" cy="267" rx="15" ry="10" fill="#22c55e" />
                <ellipse cx="729" cy="263" rx="15" ry="10" fill="#15803d" />
                <circle cx="718" cy="250" r="9" fill="#c084fc" />
              </g>

              {/* Fish */}
              <g
                className="fh-fish fh-creature"
                role="button"
                tabIndex={0}
                aria-label="Explore fish"
                onClick={() => handleCreatureClick("fish")}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCreatureClick("fish")
                }
              >
                <ellipse cx="410" cy="310" rx="35" ry="19" fill="#f59e0b" />
                <path d="M380 310 L350 290 L350 330Z" fill="#f97316" />
                <path d="M405 293 Q410 278 420 294" fill="#fb923c" />
                <path d="M405 327 Q415 340 423 326" fill="#ea580c" />
                <circle cx="425" cy="304" r="4" fill="#172554" />
                <circle cx="426" cy="303" r="1.5" fill="#fff" />
                <path
                  d="M402 300 Q412 309 402 318"
                  fill="none"
                  stroke="#fff7ed"
                  strokeWidth="2"
                />
                <path
                  d="M388 306 Q396 310 388 315"
                  fill="none"
                  stroke="#fff7ed"
                  strokeWidth="2"
                />
              </g>

              <g
                className="fh-fish fh-fish-two fh-creature"
                role="button"
                tabIndex={0}
                aria-label="Explore fish"
                onClick={() => handleCreatureClick("fish-two")}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCreatureClick("fish-two")
                }
              >
                <ellipse cx="520" cy="360" rx="25" ry="14" fill="#fb923c" />
                <path d="M498 360 L478 345 L478 375Z" fill="#ea580c" />
                <circle cx="531" cy="356" r="3" fill="#172554" />
              </g>

              {/* Frog on lily pad */}
              <g
                className="fh-frog fh-creature"
                role="button"
                tabIndex={0}
                aria-label="Explore frog"
                onClick={() => handleCreatureClick("frog")}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCreatureClick("frog")
                }
              >
                <ellipse cx="270" cy="218" rx="24" ry="16" fill="#22c55e" />
                <circle cx="256" cy="205" r="9" fill="#16a34a" />
                <circle cx="284" cy="205" r="9" fill="#16a34a" />
                <ellipse cx="256" cy="204" rx="3.5" ry="4.5" fill="#fff" />
                <ellipse cx="284" cy="204" rx="3.5" ry="4.5" fill="#fff" />
                <circle cx="257" cy="205" r="2" fill="#172554" />
                <circle cx="285" cy="205" r="2" fill="#172554" />
                <path
                  d="M258 222 Q270 231 282 222"
                  fill="none"
                  stroke="#14532d"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <ellipse cx="246" cy="220" rx="6" ry="4" fill="#86efac" />
                <ellipse cx="294" cy="220" rx="6" ry="4" fill="#86efac" />
              </g>

              {/* Pond heron */}
              <g className="fh-heron">
                <path
                  d="M660 230 L660 160 Q645 142 660 126 Q690 120 693 151 Q695 175 678 187 L680 230Z"
                  fill="#f8fafc"
                  stroke="#64748b"
                  strokeWidth="3"
                />
                <path d="M681 143 L718 153 L681 158Z" fill="#f59e0b" />
                <circle cx="674" cy="137" r="4" fill="#0f172a" />
                <path
                  d="M665 225 L655 244 M679 225 L685 244"
                  stroke="#d97706"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>
              <g
                className="fh-heron fh-creature"
                role="button"
                tabIndex={0}
                aria-label="Explore pond heron"
                onClick={() => handleCreatureClick("heron")}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCreatureClick("heron")
                }
              ></g>
              {/* Dragonfly */}
              <g className="fh-dragonfly">
                <ellipse cx="520" cy="125" rx="7" ry="18" fill="#0f766e" />
                <circle cx="520" cy="105" r="7" fill="#0f766e" />
                <ellipse
                  cx="500"
                  cy="111"
                  rx="18"
                  ry="6"
                  fill="#e0f2fe"
                  opacity=".9"
                  transform="rotate(-25 500 111)"
                />
                <ellipse
                  cx="540"
                  cy="111"
                  rx="18"
                  ry="6"
                  fill="#e0f2fe"
                  opacity=".9"
                  transform="rotate(25 540 111)"
                />
                <ellipse
                  cx="500"
                  cy="128"
                  rx="17"
                  ry="5"
                  fill="#bae6fd"
                  opacity=".9"
                  transform="rotate(18 500 128)"
                />
                <ellipse
                  cx="540"
                  cy="128"
                  rx="17"
                  ry="5"
                  fill="#bae6fd"
                  opacity=".9"
                  transform="rotate(-18 540 128)"
                />
              </g>
              <g
                className="fh-dragonfly fh-creature"
                role="button"
                tabIndex={0}
                aria-label="Explore dragonfly"
                onClick={() => handleCreatureClick("dragonfly")}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCreatureClick("dragonfly")
                }
              ></g>

              {/* Turtle */}
              <g
                className="fh-turtle fh-creature"
                role="button"
                tabIndex={0}
                aria-label="Explore freshwater turtle"
                onClick={() => handleCreatureClick("turtle")}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCreatureClick("turtle")
                }
              >
                <ellipse cx="120" cy="355" rx="33" ry="21" fill="#65a30d" />
                <ellipse
                  cx="120"
                  cy="354"
                  rx="25"
                  ry="16"
                  fill="#84cc16"
                  stroke="#365314"
                  strokeWidth="2"
                />
                <path
                  d="M120 339 L120 370 M98 354 L142 354 M105 343 L135 365 M135 343 L105 365"
                  stroke="#365314"
                  strokeWidth="1.5"
                  fill="none"
                />
                <circle cx="153" cy="350" r="11" fill="#a3e635" />
                <circle cx="157" cy="347" r="2.5" fill="#172554" />
                <path
                  d="M98 368 L88 377 M135 369 L143 378 M102 341 L94 335 M136 341 L144 335"
                  stroke="#65a30d"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </g>

              {/* Water snake */}
              <path
                className="fh-snake"
                d="M780 370 Q805 342 825 360 T865 355"
                fill="none"
                stroke="#84cc16"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="865" cy="355" r="8" fill="#65a30d" />
              <circle cx="868" cy="353" r="2" fill="#172554" />

              {/* Scene title */}
              <g>
                <rect
                  x="335"
                  y="20"
                  width="230"
                  height="38"
                  rx="19"
                  fill="#fff"
                  opacity=".94"
                />
                <text
                  x="450"
                  y="44"
                  textAnchor="middle"
                  className="fh-scene-title"
                >
                  A Freshwater Pond
                </text>
              </g>
            </svg>

            {/* Shared Wally character */}
            <Wally
              x={position.x}
              y={position.y}
              moving={isMoving}
              mood={stage === "protect" || showSummary ? "excited" : "happy"}
              facing={
                stage === "animals" || stage === "plants" ? "right" : "left"
              }
              label="Wally"
            />

            {/* <div className="fh-scene-hint">
          💧 Explore the plants and animals living in and around the pond!
        </div> */}
          </div>

          {/* Stage content */}
          <div className="fh-content">
            {stage === "intro" && (
              <div className="fh-intro-card">
                <span className="fh-section-kicker">WELCOME, EXPLORER!</span>
                <h3>Who lives in a freshwater pond?</h3>
                <p>
                  A pond is more than just water. It is a habitat where many
                  plants and animals live. Let's discover the life in and around
                  it.
                </p>
                <div className="fh-intro-facts">
                  <span>🐟 Fish</span>
                  <span>🐸 Frogs</span>
                  <span>🪷 Water plants</span>
                  <span>🦋 Insects</span>
                </div>
              </div>
            )}

            {stage === "animals" && (
              <div className="fh-activity-section">
                <div className="fh-section-heading">
                  <div>
                    <span className="fh-section-kicker">DISCOVER THE POND</span>
                    <h3>Tap an animal to meet it!</h3>
                  </div>
                  <span className="fh-small-note">6 pond friends</span>
                </div>

                <div className="fh-creature-grid">
                  {ANIMALS.map((animal) => (
                    <button
                      type="button"
                      key={animal.id}
                      className={`fh-creature-card ${
                        selectedAnimal === animal.id ? "selected" : ""
                      }`}
                      onClick={() => selectAnimal(animal.id)}
                    >
                      <span className="fh-creature-emoji">{animal.emoji}</span>
                      <strong>{animal.name}</strong>
                      <span className="fh-card-hint">Tap to learn</span>
                    </button>
                  ))}
                </div>

                {selectedAnimalInfo && (
                  <div className="fh-detail-card">
                    <span>{selectedAnimalInfo.emoji}</span>
                    <div>
                      <strong>{selectedAnimalInfo.title}</strong>
                      <p>{selectedAnimalInfo.fact}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {stage === "adaptations" && (
              <div className="fh-activity-section">
                <div className="fh-section-heading">
                  <div>
                    <span className="fh-section-kicker">SPECIAL FEATURES</span>
                    <h3>How do animals live near water?</h3>
                  </div>
                </div>

                <div className="fh-adaptation-grid">
                  <div className="fh-adaptation-card">
                    <span>🐟</span>
                    <strong>Fish</strong>
                    <p>Have fins that help them swim.</p>
                  </div>
                  <div className="fh-adaptation-card">
                    <span>🪿</span>
                    <strong>Pond heron</strong>
                    <p>Has long, thin legs and a pointed beak to catch fish.</p>
                  </div>
                  <div className="fh-adaptation-card">
                    <span>🦋</span>
                    <strong>Dragonfly</strong>
                    <p>Flies fast, lays eggs near water and eats mosquitoes.</p>
                  </div>
                  <div className="fh-adaptation-card">
                    <span>🦂</span>
                    <strong>Water scorpion</strong>
                    <p>Lives underwater and breathes using a tail tube.</p>
                  </div>
                </div>

                <div className="fh-discovery-note">
                  <Sparkles size={18} />
                  <p>
                    Living things have special features that help them survive
                    in their habitats.
                  </p>
                </div>
              </div>
            )}

            {stage === "plants" && (
              <div className="fh-activity-section">
                <div className="fh-section-heading">
                  <div>
                    <span className="fh-section-kicker">AQUATIC PLANTS</span>
                    <h3>Explore the plants in water!</h3>
                  </div>
                  <span className="fh-small-note">Tap a plant</span>
                </div>

                <div className="fh-plant-grid">
                  {PLANTS.map((plant) => (
                    <button
                      type="button"
                      key={plant.id}
                      className={`fh-plant-card ${
                        selectedPlant === plant.id ? "selected" : ""
                      }`}
                      onClick={() => selectPlant(plant.id)}
                    >
                      <span>{plant.emoji}</span>
                      <strong>{plant.name}</strong>
                      <small>{plant.type}</small>
                    </button>
                  ))}
                </div>

                {selectedPlantInfo && (
                  <div className="fh-detail-card plant-detail">
                    <span>{selectedPlantInfo.emoji}</span>
                    <div>
                      <strong>{selectedPlantInfo.type}</strong>
                      <p>{selectedPlantInfo.fact}</p>
                    </div>
                  </div>
                )}

                <div className="fh-wax-fact">
                  🌿{" "}
                  <span>
                    Some aquatic plant leaves have a waxy coating. It makes the
                    leaves waterproof and protects them from taking in too much
                    water.
                  </span>
                </div>
              </div>
            )}

            {stage === "foodchain" && (
              <div className="fh-activity-section">
                <div className="fh-section-heading">
                  <div>
                    <span className="fh-section-kicker">WHO EATS WHOM?</span>
                    <h3>Let's explore a pond food relationship!</h3>
                  </div>
                </div>

                <div className="fh-food-question">
                  <span className="fh-food-emoji">🐟</span>
                  <div>
                    <strong>A small fish is swimming in the pond.</strong>
                    <p>Which animal in our lesson is known to catch fish?</p>
                  </div>
                </div>

                <div className="fh-food-options">
                  <button
                    type="button"
                    className={foodAnswer === "heron" ? "correct" : ""}
                    onClick={() => setFoodAnswer("heron")}
                  >
                    🪿 Pond heron
                    {foodAnswer === "heron" && <Check size={17} />}
                  </button>

                  <button
                    type="button"
                    className={foodAnswer === "other" ? "selected" : ""}
                    onClick={() => setFoodAnswer("other")}
                  >
                    🦋 Dragonfly
                  </button>

                  <button
                    type="button"
                    className={foodAnswer === "other" ? "selected" : ""}
                    onClick={() => setFoodAnswer("other")}
                  >
                    🌿 Reeds
                  </button>
                </div>

                {foodAnswer && (
                  <div
                    className={`fh-feedback ${foodAnswer === "heron" ? "right" : ""}`}
                  >
                    {foodAnswer === "heron"
                      ? "Correct! The textbook tells us that a pond heron stands still to catch fish."
                      : "Not quite. Think about which animal has a long, pointed beak and catches fish."}
                  </div>
                )}

                <div className="fh-food-chain-note">
                  <strong>Think further:</strong>
                  <p>
                    The textbook also asks us to think about small fish, big
                    fish, frogs, birds, humans, crocodiles and otters. What
                    might happen if all the fish disappeared? How could other
                    living beings be affected?
                  </p>
                </div>
              </div>
            )}

            {stage === "protect" && (
              <div className="fh-activity-section">
                <div className="fh-section-heading">
                  <div>
                    <span className="fh-section-kicker">
                      BECOME A POND PROTECTOR
                    </span>
                    <h3>How can we care for freshwater habitats?</h3>
                  </div>
                </div>

                <p className="fh-protect-intro">
                  Freshwater habitats support many plants and animals. Choose
                  the actions that help us care for them.
                </p>

                <div className="fh-protect-list">
                  {[
                    {
                      id: "clean",
                      emoji: "🧹",
                      title: "Keep the pond clean",
                      detail: "Do not throw rubbish into the water.",
                    },
                    {
                      id: "wildlife",
                      emoji: "🐢",
                      title: "Respect pond animals",
                      detail:
                        "Observe animals without touching or disturbing them.",
                    },
                    {
                      id: "plants",
                      emoji: "🌱",
                      title: "Protect water plants",
                      detail: "Do not damage or pull out aquatic plants.",
                    },
                    {
                      id: "water",
                      emoji: "💧",
                      title: "Use water wisely",
                      detail:
                        "Remember that freshwater is important for all living beings.",
                    },
                  ].map((action) => (
                    <button
                      type="button"
                      key={action.id}
                      className={`fh-protect-option ${
                        completedActions.includes(action.id) ? "completed" : ""
                      }`}
                      onClick={() => toggleAction(action.id)}
                    >
                      <span className="fh-protect-emoji">{action.emoji}</span>
                      <span className="fh-protect-copy">
                        <strong>{action.title}</strong>
                        <small>{action.detail}</small>
                      </span>
                      <span className="fh-check">
                        {completedActions.includes(action.id) ? (
                          <Check size={17} />
                        ) : (
                          "+"
                        )}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="fh-protect-count">
                  {completedActions.length} of 4 pond-protector actions selected
                </div>
              </div>
            )}

            {showSummary && (
              <div className="fh-summary-card">
                <span>🏆</span>
                <div>
                  <strong>You are a Pond Protector!</strong>
                  <p>
                    You explored freshwater animals, their special features,
                    aquatic plants and food relationships. Remember: freshwater
                    habitats are homes for many living things.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Wally dialogue */}
          <div className="fh-dialogue-panel">
            <div className="fh-speaker">
              <span>💧</span>
              <strong>Wally</strong>
            </div>

            <p key={dialogue} className="fh-dialogue-text">
              {dialogue}
            </p>

            <button
              type="button"
              className="fh-next-btn"
              onClick={stage === "protect" ? finishLesson : nextStage}
            >
              {stage === "protect" ? "Finish lesson" : "Next step"}
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Learning progress */}
          <div className="fh-footer">
            <div className="fh-footer-heading">
              <Waves size={18} />
              <strong>Freshwater habitat discoveries</strong>
            </div>

            <div className="fh-progress-track">
              <div
                style={{
                  width: showSummary
                    ? "100%"
                    : `${((stageIndex + 1) / STAGES.length) * 100}%`,
                }}
              />
            </div>

            <span>
              {showSummary ? "6" : stageIndex + 1} / 6 stages explored
            </span>
          </div>
        </>
      )}

      {/* Lesson completion screen */}
      {lessonFinished && !showWaterChallenge && (
        <div className="fh-completion-overlay" ref={completionRef}>
          <div className="fh-confetti">
            {Array.from({ length: 55 }).map((_, i) => (
              <span
                key={i}
                style={{
                  "--left": `${(i * 37 + 11) % 100}%`,
                  "--duration": `${2.5 + (i % 7) * 0.35}s`,
                  "--delay": `${i * -0.12}s`,
                }}
              />
            ))}
          </div>

          <div className="fh-completion-card">
            <div className="fh-wally-celebration">
              <Wally />
            </div>

            <span className="fh-completion-label">LESSON COMPLETED</span>

            <h2>Hooray, Pond Protector! 🎉</h2>

            <p>
              You did it! You explored freshwater habitats, discovered pond
              plants and animals, and learned why protecting water is important.
            </p>

            <div className="fh-completion-stars">⭐ ⭐ ⭐</div>

            {/* Two action buttons */}

            <div className="fh-completion-actions">
              <button className="fh-explore-again" onClick={onRestartChapter}>
                <RotateCcw size={16} />
                Explore again
              </button>

              <button
                className="fh-play-challenge"
                onClick={() => setShowWaterChallenge(true)}
              >
                <Droplets size={17} />
                Play Wally's Water Challenge
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Water Challenge screen */}
      {lessonFinished && showWaterChallenge && (
        <div className="fh-completion-overlay">
          <WaterChallenge onBack={() => setShowWaterChallenge(false)} />
        </div>
      )}

      {/* Existing food chain activity */}
      {activeView === "foodchain" && <FoodChainActivity />}
    </div>
  );
}
