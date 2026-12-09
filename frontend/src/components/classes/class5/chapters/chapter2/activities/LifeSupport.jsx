import React, { useState } from "react";
import Wally from "../../../components/Wally.jsx";
import "./LifeSupport.css";

const sections = [
  {
    id: "village",
    label: "Village life",
    emoji: "🏡",
    title: "Water for everyday life",
    description:
      "Rivers provide water for people living in villages and towns. Water is used for drinking, cooking, washing, and keeping schools and homes clean.",
    fact: "Water reaches homes through pumps, tanks, and underground pipes.",
    speech:
      "Tap the pump button or click a building to see how families use river water!",
    activeSpeech:
      "Splash! Clean river water is flowing right into the village homes and school!",
    controlTitle: "Try the village water pump",
    controlSubtitle: "Send river water through pipes to homes and the school.",
    actionOnLabel: "Turn water pump on 🚰",
    actionOffLabel: "Turn water pump off",
    hotspots: [
      {
        id: "home",
        emoji: "🏠",
        label: "Family Home",
        message: "Used for drinking, cooking meals, and bathing!",
        positionClass: "spot-house-one",
      },
      {
        id: "tap",
        emoji: "🚰",
        label: "Village Tap",
        message: "Pipes carry filtered river water right to the street tap.",
        positionClass: "spot-house-two",
      },
      {
        id: "school",
        emoji: "🏫",
        label: "Village School",
        message: "Students need clean water for drinking and washing hands.",
        positionClass: "spot-school",
      },
    ],
  },
  {
    id: "farming",
    label: "Farming",
    emoji: "🌾",
    title: "Growing food with river water",
    description:
      "Farmers use river water to irrigate their fields. This helps seeds sprout, crops grow tall, and provides food for millions of people.",
    fact: "Water travels from rivers to faraway farms through canals and channels.",
    speech:
      "The soil looks thirsty! Open the irrigation canal to water the crops.",
    activeSpeech:
      "Woohoo! Watch the tiny sprouts grow into tall, healthy crops!",
    controlTitle: "Try the irrigation canal",
    controlSubtitle:
      "Open the gate to let river water flow into the farmer's field.",
    actionOnLabel: "Open irrigation canal 🌊",
    actionOffLabel: "Close irrigation canal",
    hotspots: [
      {
        id: "canal",
        emoji: "🛶",
        label: "Canal Gate",
        message: "Canals guide river water gently across big farms.",
        positionClass: "spot-canal",
      },
      {
        id: "farmer",
        emoji: "🧑‍🌾",
        label: "Farmer",
        message: "Farmers check soil moisture so crops get just enough water.",
        positionClass: "spot-farmer",
      },
    ],
  },
  {
    id: "factory",
    label: "Factories",
    emoji: "🏭",
    title: "Water helps make things",
    description:
      "Factories use river water to cool machines, clean materials, and make everyday items like paper, cloth, and food products.",
    fact: "Responsible factories clean their used water before returning it to nature.",
    speech:
      "Factories need water to run smoothly. Turn on the supply pipe to see it work!",
    activeSpeech:
      "Gears are spinning! Water helps machines stay cool and make useful goods!",
    controlTitle: "Try the factory water supply",
    controlSubtitle:
      "Supply water to cool machines and run the production line.",
    actionOnLabel: "Turn water supply on ⚙️",
    actionOffLabel: "Turn water supply off",
    hotspots: [
      {
        id: "pipe",
        emoji: "🔧",
        label: "Intake Pipe",
        message: "Pumps draw water from the river into factory cooling tanks.",
        positionClass: "spot-pipe",
      },
      {
        id: "goods",
        emoji: "📦",
        label: "Finished Goods",
        message: "Paper, cloth, and packaged food all need water to be made.",
        positionClass: "spot-goods",
      },
    ],
  },
  {
    id: "livelihood",
    label: "Livelihoods",
    emoji: "🛶",
    title: "The river supports livelihoods",
    description:
      "Many people earn their living because of the river—boatmen, fisherfolk, farmers, and nature guides who welcome visitors responsibly.",
    fact: "Ecotourism means visiting natural places carefully without harming wildlife.",
    speech:
      "Click 'Row the boat' or tap the river creatures to explore river jobs!",
    activeSpeech:
      "Look at the boat glide! A clean river keeps jobs and wildlife thriving!",
    controlTitle: "Explore river activities",
    controlSubtitle:
      "Row the boat across the Godavari and spot river wildlife.",
    actionOnLabel: "Row the boat 🚣",
    actionOffLabel: "Dock the boat",
    hotspots: [
      {
        id: "boatman",
        emoji: "🧑‍✈️",
        label: "Boat Guide",
        message:
          "Boatmen help people cross the river and take tourists on eco-rides.",
        positionClass: "spot-boatman",
      },
      {
        id: "bird",
        emoji: "🦩",
        label: "River Bird",
        message:
          "Healthy rivers attract birds, bringing nature lovers and photographers.",
        positionClass: "spot-bird",
      },
    ],
  },
];

const dryRiverImpacts = [
  {
    id: "homes",
    emoji: "🏠",
    title: "Homes run dry",
    consequence:
      "Taps stop flowing, so families have to walk long distances to fetch buckets of water.",
  },
  {
    id: "crops",
    emoji: "🌾",
    title: "Crops wither",
    consequence:
      "Without canal irrigation, fields dry up and villages face food shortages.",
  },
  {
    id: "factories",
    emoji: "🏭",
    title: "Machines stop",
    consequence:
      "Factories cannot cool their machines or make paper, cloth, and daily goods.",
  },
  {
    id: "jobs",
    emoji: "🛶",
    title: "Livelihoods lost",
    consequence:
      "Boatmen, fisherfolk, and eco-guides lose their daily work and income.",
  },
];

export default function LifeSupport() {
  const [activeSection, setActiveSection] = useState("village");
  const [actionActive, setActionActive] = useState(false);
  const [visited, setVisited] = useState(["village"]);
  const [completedActions, setCompletedActions] = useState([]);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [showActivity1, setShowActivity1] = useState(false);
  const [showActivityCard, setShowActivityCard] = useState(false);
  // Think & Imagine interactive state
  const [riverDry, setRiverDry] = useState(false);
  const [selectedImpact, setSelectedImpact] = useState("homes");
  const [quizAnswer, setQuizAnswer] = useState(null);

  const active =
    sections.find((item) => item.id === activeSection) || sections[0];

  function exploreSection(id) {
    setActiveSection(id);
    setVisited((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActionActive(false);
    setSelectedHotspot(null);
  }

  function handleToggleAction() {
    const nextState = !actionActive;
    setActionActive(nextState);
    if (nextState) {
      setCompletedActions((prev) =>
        prev.includes(activeSection) ? prev : [...prev, activeSection],
      );
    }
  }

  const totalStars = visited.length + completedActions.length;
  const isAllComplete = totalStars === 8;

  return (
    <div className="life-support">
      {/* Intro Hero */}
      <section className="life-support-intro">
        <div>
          <span className="life-eyebrow">LIFE AROUND THE GODAVARI</span>
          <h2>How does a river support people? 🌍</h2>
          <p>
            A river is more than flowing water—it is a lifeline! Explore four
            places along the river, turn on water systems, and tap objects to
            discover how everyone depends on it.
          </p>
        </div>

        <div className="life-intro-landscape">
          <svg
            viewBox="0 0 300 190"
            role="img"
            aria-label="A flowing river passing through green hills and a village"
          >
            <defs>
              <linearGradient id="riverWater" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#75d4d2" />
                <stop offset="100%" stopColor="#269db5" />
              </linearGradient>
              <linearGradient id="riverHill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b8dda0" />
                <stop offset="100%" stopColor="#79b982" />
              </linearGradient>
            </defs>

            <circle cx="252" cy="34" r="19" fill="#ffda83" />
            <path
              d="M25 42 Q30 22 49 34 Q60 14 78 34 Q98 32 98 48 Q75 57 25 50Z"
              fill="#fff"
            />
            <path
              d="M0 105 L48 49 L92 103 L142 42 L198 105 L244 57 L300 110 L300 190 L0 190Z"
              fill="#a9c99e"
            />
            <path
              d="M0 115 Q70 75 145 116 T300 108 L300 190 L0 190Z"
              fill="url(#riverHill)"
            />

            <g className="landscape-village">
              <path d="M32 102 L51 83 L70 102 V126 H32Z" fill="#fff0d2" />
              <path
                d="M27 103 L51 79 L75 103"
                fill="none"
                stroke="#bd795a"
                strokeWidth="7"
                strokeLinejoin="round"
              />
              <rect
                x="44"
                y="108"
                width="13"
                height="18"
                rx="2"
                fill="#a96e55"
              />
              <rect x="35" y="105" width="8" height="8" fill="#8bcbd0" />
              <path d="M82 119 L96 105 L110 119 V135 H82Z" fill="#f9e3b6" />
              <path
                d="M78 120 L96 101 L114 120"
                fill="none"
                stroke="#c78c61"
                strokeWidth="6"
              />
            </g>

            <g className="landscape-tree">
              <rect
                x="135"
                y="104"
                width="7"
                height="25"
                rx="3"
                fill="#946c49"
              />
              <circle cx="139" cy="98" r="15" fill="#5baf77" />
              <circle cx="128" cy="105" r="10" fill="#78c58b" />
              <circle cx="149" cy="107" r="10" fill="#78c58b" />
            </g>
            <g>
              <rect
                x="263"
                y="105"
                width="7"
                height="27"
                rx="3"
                fill="#946c49"
              />
              <circle cx="267" cy="98" r="15" fill="#55a978" />
              <circle cx="256" cy="105" r="10" fill="#82c98a" />
              <circle cx="278" cy="105" r="10" fill="#82c98a" />
            </g>

            <g className="landscape-river-group">
              <path
                d="M112 105 C145 99 165 111 151 127 C137 143 115 143 132 158 C150 174 184 169 176 190 L116 190 C125 175 101 165 108 151 C114 137 145 130 132 120 C124 113 112 115 96 118Z"
                fill="#368f79"
                opacity=".3"
              />
              <path
                d="M112 105 C145 99 165 111 151 127 C137 143 115 143 132 158 C150 174 184 169 176 190 L119 190 C128 175 105 165 113 151 C120 137 148 130 135 120 C126 113 111 115 96 118Z"
                fill="url(#riverWater)"
              />
              <path
                className="river-reflection reflection-one"
                d="M117 109 Q139 105 145 114"
              />
              <path
                className="river-reflection reflection-two"
                d="M123 148 Q139 153 145 162"
              />
              <path
                className="river-reflection reflection-three"
                d="M140 177 Q154 181 161 188"
              />
            </g>
          </svg>
        </div>
      </section>

      {/* Interactive Explorer */}
      <section className="life-explorer">
        <div className="life-explorer-heading">
          <div>
            <span className="life-eyebrow">
              STEP 1: PICK A PLACE & EXPERIMENT
            </span>
            <h2>Discover life around the river</h2>
          </div>
          <div className="life-badges">
            <span className="life-progress">🗺️ {visited.length}/4 Places</span>
            <span className="life-progress gold">
              ⭐ {completedActions.length}/4 Experiments
            </span>
          </div>
        </div>

        <div className="life-explorer-tabs">
          {sections.map((section) => {
            const doneExperiment = completedActions.includes(section.id);
            return (
              <button
                key={section.id}
                type="button"
                className={`life-tab ${
                  activeSection === section.id ? "active" : ""
                } ${visited.includes(section.id) ? "visited" : ""}`}
                onClick={() => exploreSection(section.id)}
              >
                <span>{section.emoji}</span>
                <span>{section.label}</span>
                {doneExperiment ? (
                  <span
                    className="life-visited-mark"
                    title="Experiment completed!"
                  >
                    ⭐
                  </span>
                ) : visited.includes(section.id) ? (
                  <span className="life-visited-mark">✓</span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Interactive Stage */}
        <div
          className={`life-world life-world-${activeSection} ${
            actionActive ? "is-active" : ""
          }`}
        >
          <div className="life-sky">
            <span className="life-sun">☀️</span>
            <span className="life-cloud cloud-one">☁️</span>
            <span className="life-cloud cloud-two">☁️</span>
          </div>

          <div className="life-hills">
            <div className="life-hill hill-one" />
            <div className="life-hill hill-two" />
          </div>

          <div className="life-scene-content">
            {/* VILLAGE SCENE */}
            {activeSection === "village" && (
              <>
                <div
                  className={`village-pipeline ${actionActive ? "flowing" : ""}`}
                >
                  <div className="pipe-stream" />
                </div>
                <div className="life-scene-object house-one">
                  🏠
                  {actionActive && <span className="water-sparkle">💧</span>}
                </div>
                <div className="life-scene-object house-two">
                  🏡
                  {actionActive && <span className="water-sparkle">💧</span>}
                </div>
                <div className="life-scene-object school">
                  🏫
                  {actionActive && <span className="water-sparkle">💧</span>}
                </div>
                <div className="life-scene-object person">🧑‍🌾</div>
              </>
            )}

            {/* FARMING SCENE */}
            {activeSection === "farming" && (
              <>
                <div className="life-field">
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <div
                      key={index}
                      className={`crop-stalk ${actionActive ? "grown" : ""}`}
                      style={{ animationDelay: `${index * 0.12}s` }}
                    >
                      <span className="crop-emoji">
                        {actionActive ? "🌾" : "🌱"}
                      </span>
                      {actionActive && <span className="crop-splash">💦</span>}
                    </div>
                  ))}
                </div>
                {actionActive && (
                  <div className="harvest-basket" title="Healthy harvest!">
                    🧺🌽🍅
                  </div>
                )}
                <div
                  className={`life-irrigation ${
                    actionActive ? "canal-open" : ""
                  }`}
                >
                  <span className={actionActive ? "water-flowing" : ""}>
                    {actionActive ? "💧 💧 💧 💧 💧 💧" : "〰️ 〰️ 〰️ 〰️"}
                  </span>
                </div>
              </>
            )}

            {/* FACTORY SCENE */}
            {activeSection === "factory" && (
              <>
                {actionActive && (
                  <div className="factory-smoke">
                    <span>☁️</span>
                    <span>☁️</span>
                  </div>
                )}
                <div className="life-factory-building">
                  🏭
                  <span
                    className={`factory-gear ${actionActive ? "spinning" : ""}`}
                  >
                    ⚙️
                  </span>
                </div>
                <div
                  className={`life-factory-pipe ${
                    actionActive ? "flowing" : ""
                  }`}
                >
                  {actionActive ? "💧 💧 💧" : "〰️"}
                </div>
                <div
                  className={`factory-conveyor ${
                    actionActive ? "running" : ""
                  }`}
                >
                  <span>📦</span>
                  <span>🧵</span>
                  <span>📄</span>
                </div>
              </>
            )}

            {/* LIVELIHOOD SCENE */}
            {activeSection === "livelihood" && (
              <>
                <div className={`life-boat ${actionActive ? "rowing" : ""}`}>
                  🛶
                  {actionActive && <span className="boat-wake">〰️</span>}
                </div>
                <div className="life-person-one">🧑‍✈️</div>
                <div className="life-tree-one">🌳</div>
                <div className={`life-bird ${actionActive ? "flying" : ""}`}>
                  🦩
                </div>
              </>
            )}

            {/* Clickable Hotspots inside every scene */}
            <div className="life-hotspots" aria-label="Interactive scene items">
              {active.hotspots.map((spot) => {
                const isSelected = selectedHotspot === spot.id;
                return (
                  <div
                    key={spot.id}
                    className={`hotspot-wrapper ${spot.positionClass}`}
                  >
                    <button
                      type="button"
                      className={`hotspot-pin ${isSelected ? "selected" : ""}`}
                      onClick={() =>
                        setSelectedHotspot(isSelected ? null : spot.id)
                      }
                      aria-expanded={isSelected}
                    >
                      <span>{spot.emoji}</span>
                      <span className="hotspot-label">{spot.label}</span>
                    </button>
                    {isSelected && (
                      <div className="hotspot-popover" role="status">
                        <strong>{spot.label}:</strong> {spot.message}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="life-scene-caption">
              <strong>
                {actionActive
                  ? `${active.label} in action!`
                  : `Tap a pin or try the button below`}
              </strong>
              <span>
                {actionActive
                  ? active.activeSpeech
                  : "Click any pin in the scene to learn what happens here."}
              </span>
            </div>
          </div>

          <div className="life-river">
            <div className="life-river-shimmer" />
            <span className="life-fish fish-one">🐟</span>
            <span className="life-fish fish-two">🐠</span>
          </div>

          <div className={`life-wally ${actionActive ? "wally-cheer" : ""}`}>
            <Wally label="Wally" mood={actionActive ? "excited" : "happy"} />
          </div>
        </div>

        {/* Interactive Action Control (Available for ALL 4 sections!) */}
        <div className="life-control">
          <div>
            <strong>{active.controlTitle}</strong>
            <p>{active.controlSubtitle}</p>
          </div>
          <button
            type="button"
            className={`life-switch ${actionActive ? "on" : ""}`}
            onClick={handleToggleAction}
            aria-pressed={actionActive}
          >
            {actionActive ? active.actionOffLabel : active.actionOnLabel}
          </button>
        </div>

        {/* Discovery & Wally Speech */}
        <div className="life-discovery">
          <div className="life-discovery-text">
            <span className="life-eyebrow">WALLY'S DISCOVERY</span>
            <h3>{active.title}</h3>
            <p>{active.description}</p>
            <div className="life-fact">
              💡 <strong>Did you know?</strong> {active.fact}
            </div>
          </div>
          <div className="life-wally-message">
            <span>💧 Wally says</span>
            <p>{actionActive ? active.activeSpeech : active.speech}</p>
          </div>
        </div>
      </section>

      {/* Textbook Activity 1 */}
      <section className="life-activity-section">
        <button
          type="button"
          className="life-activity-trigger"
          onClick={() => setShowActivityCard((prev) => !prev)}
          aria-expanded={showActivityCard}
        >
          <span>🎨</span>
          Activity 1
          <span className="activity-trigger-arrow">
            {showActivityCard ? "−" : "+"}
          </span>
        </button>

        {showActivityCard && (
          <div className="life-activity-card-wrapper">
            <button
              type="button"
              className="life-activity-card"
              onClick={() => setShowActivity1(true)}
            >
              <span className="life-activity-icon">🖍️</span>

              <span className="life-activity-card-text">
                <strong>Make your own River Poster</strong>
                <small>Show how rivers help people through drawings!</small>
              </span>

              <span className="life-activity-arrow">→</span>
            </button>
          </div>
        )}
      </section>

      {/* Interactive Think & Imagine Challenge */}
      <section className={`life-thinking ${riverDry ? "dry-mode" : ""}`}>
        <div className="life-thinking-header">
          <div>
            <span className="life-eyebrow">STEP 2: THINK AND IMAGINE</span>
            <h2>What if the river disappeared? 🤔</h2>
            <p>
              Toggle the simulator to see what happens when the river dries up,
              then click each card to investigate!
            </p>
          </div>
          <button
            type="button"
            className={`dry-toggle-btn ${riverDry ? "is-dry" : ""}`}
            onClick={() => setRiverDry((prev) => !prev)}
            aria-pressed={riverDry}
          >
            {riverDry ? "🌊 Restore the River" : "🏜️ Simulate Dry River"}
          </button>
        </div>

        <div className="life-thinking-options">
          {dryRiverImpacts.map((impact) => {
            const isOpen = selectedImpact === impact.id;
            return (
              <button
                key={impact.id}
                type="button"
                className={`impact-card ${isOpen ? "open" : ""} ${
                  riverDry ? "dry" : ""
                }`}
                onClick={() => setSelectedImpact(impact.id)}
              >
                <div className="impact-card-top">
                  <span>
                    {impact.emoji} {impact.title}
                  </span>
                  <span className="impact-arrow">{isOpen ? "−" : "+"}</span>
                </div>
                {isOpen && (
                  <p className="impact-consequence">{impact.consequence}</p>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Class 5 Check-In Question */}
        <div className="life-mini-quiz">
          <strong>🧠 Quick Challenge:</strong> How can we make sure our river
          never disappears or gets polluted?
          <div className="quiz-choices">
            {[
              {
                id: "a",
                text: "Save water at home & keep garbage out of rivers",
                correct: true,
              },
              {
                id: "b",
                text: "Leave taps open all day because rivers never end",
                correct: false,
              },
            ].map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={`quiz-btn ${
                  quizAnswer === choice.id
                    ? choice.correct
                      ? "correct"
                      : "wrong"
                    : ""
                }`}
                onClick={() => setQuizAnswer(choice.id)}
              >
                {choice.text}
              </button>
            ))}
          </div>
          {quizAnswer === "a" && (
            <p className="quiz-feedback success">
              🎉 Spot on! Saving water and keeping rivers clean protects homes,
              farms, animals, and jobs!
            </p>
          )}
          {quizAnswer === "b" && (
            <p className="quiz-feedback retry">
              💧 Not quite! Even big rivers like the Godavari can run low if we
              waste water. Try the other choice!
            </p>
          )}
        </div>
      </section>

      {/* Progress & Celebration */}
      <section
        className={`life-completion ${isAllComplete ? "celebrate" : ""}`}
      >
        <span>{isAllComplete ? "🏆" : "🌟"}</span>
        <div>
          <strong>
            {isAllComplete
              ? "River Explorer Champion!"
              : "Your exploration progress"}
          </strong>
          <p>
            {isAllComplete
              ? "Amazing work! You explored all 4 places and tried every water experiment."
              : `Complete ${
                  8 - totalStars
                } more place or water experiments to earn your River Champion badge!`}
          </p>
        </div>
        <div className="life-progress-track">
          <div style={{ width: `${(totalStars / 8) * 100}%` }} />
        </div>
      </section>
      {/* Activity 1 Modal */}
      {showActivity1 && (
        <div
          className="life-activity-overlay"
          onClick={() => setShowActivity1(false)}
        >
          <div
            className="life-activity-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="life-activity-close"
              onClick={() => setShowActivity1(false)}
            >
              ×
            </button>

            <span className="life-activity-label">CLASSROOM ACTIVITY · 01</span>

            <h2>Let's Make a River Poster! 🎨</h2>

            <p>
              Make a poster in your classroom showing all the ways rivers help
              people.
            </p>

            <div className="life-poster-instructions">
              <strong>Include drawings of:</strong>

              <div className="life-poster-items">
                <span>🏠 Homes</span>
                <span>🌾 Farms</span>
                <span>⛵ Boats</span>
                <span>🎣 Fishermen</span>
                <span>🌳 Nature</span>
                <span>And more!</span>
              </div>
            </div>

            <div className="life-poster-tip">
              💡 <strong>Wally's tip:</strong>
              <p>
                Think about how people use rivers every day. Show your ideas
                through drawings and colours!
              </p>
            </div>

            <button
              type="button"
              className="life-activity-done"
              onClick={() => setShowActivity1(false)}
            >
              Got it! Let's create ✨
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
