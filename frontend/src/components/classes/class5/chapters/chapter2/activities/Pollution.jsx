//topic 5

import React, { useState } from "react";
import Wally from "../../../components/Wally.jsx";
import "./Pollution.css";

const activities = [
  {
    id: 1,
    title: "Waste Detective",
    icon: "🕵️",
    subtitle: "Where would this waste go?",
  },
  {
    id: 2,
    title: "Dissolve or Float?",
    icon: "🧪",
    subtitle: "Explore what happens in water.",
  },
  {
    id: 3,
    title: "Spot the Healthy River",
    icon: "🌿",
    subtitle: "Compare two river scenes.",
  },
];

const wasteItems = [
  {
    name: "Plastic wrapper",
    icon: "🍬",
    impact: "Animals may mistake it for food or become trapped in it.",
    harmful: true,
  },
  {
    name: "Plastic bag",
    icon: "🛍️",
    impact: "It can float in water and harm fish, birds and other animals.",
    harmful: true,
  },
  {
    name: "Vegetable peels",
    icon: "🥕",
    impact: "They can rot and make the water dirty if dumped in large amounts.",
    harmful: true,
  },
  {
    name: "Used battery",
    icon: "🔋",
    impact: "Harmful chemicals can leak out and contaminate water.",
    harmful: true,
  },
  {
    name: "Paper scrap",
    icon: "📄",
    impact: "Large amounts of waste paper can make the water dirty.",
    harmful: true,
  },
];

const pollutionSources = [
  {
    id: "plastic",
    label: "Plastic waste",
    icon: "🛍️",
    description:
      "Plastic waste can remain in the environment and harm river animals.",
  },
  {
    id: "factory",
    label: "Factory waste",
    icon: "🏭",
    description:
      "Waste from factories can make river water unsafe for living beings.",
  },
  {
    id: "soapy",
    label: "Dirty soapy water",
    icon: "🫧",
    description:
      "Dirty water mixed with soaps and cleaners can carry harmful substances.",
  },
  {
    id: "fertiliser",
    label: "Fertilisers",
    icon: "🌾",
    description:
      "Rain can wash fertilisers from fields into rivers. They can cause too much plant growth.",
  },
];

export default function Pollution() {
  const [activeActivity, setActiveActivity] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [discovered, setDiscovered] = useState([]);
  const [selectedWaste, setSelectedWaste] = useState(null);
  const [sugarAdded, setSugarAdded] = useState(false);
  const [oilAdded, setOilAdded] = useState(false);
  const [stirred, setStirred] = useState(false);
  const [riverComparison, setRiverComparison] = useState(null);
  const [cleanupItems, setCleanupItems] = useState([]);
  const [showCleanupResult, setShowCleanupResult] = useState(false);

  const openSource = (source) => {
    setSelectedSource(source);
    setDiscovered((old) =>
      old.includes(source.id) ? old : [...old, source.id],
    );
  };

  const addCleanup = (item) => {
    setCleanupItems((old) => (old.includes(item) ? old : [...old, item]));
  };
  const resetCleanup = () => {
    setCleanupItems([]);
    setShowCleanupResult(false);
  };

  const closeActivity = () => setActiveActivity(null);

  return (
    <div className="pollution-lesson">
      <div className="pollution-intro">
        <div className="pollution-intro-copy">
          <span className="pollution-kicker">
            TOPIC 5 · BE A RIVER GUARDIAN
          </span>
          <h2>What Pollutes Me and Why It Matters</h2>
          <p>
            Rivers give life to people, plants and animals. But what happens
            when waste and harmful substances enter the water?
          </p>
          <div className="pollution-intro-note">
            <span>💧</span>
            <span>
              Explore the river, discover what harms it, and learn how to
              protect it.
            </span>
          </div>
        </div>
        <div className="pollution-intro-art" aria-hidden="true">
          <span className="pollution-art-sun">☀️</span>
          <span className="pollution-art-leaf leaf-one">🍃</span>
          <span className="pollution-art-drop">💧</span>
          <span className="pollution-art-fish">🐟</span>
          <span className="pollution-art-leaf leaf-two">🌿</span>
        </div>
      </div>

      <div className="pollution-activity-bar">
        <div className="pollution-activity-label">
          <span>📚</span>
          <div>
            <strong>Textbook Activities</strong>
            <small>Tap to open an activity</small>
          </div>
        </div>
        <div className="pollution-activity-buttons">
          {activities.map((activity) => (
            <button
              key={activity.id}
              className="pollution-activity-button"
              onClick={() => setActiveActivity(activity.id)}
            >
              <span>{activity.icon}</span>
              <span>{activity.title}</span>
              <span className="activity-open-arrow">↗</span>
            </button>
          ))}
        </div>
      </div>

      <section className="pollution-story">
        <div className="pollution-section-heading">
          <span className="pollution-eyebrow">EXPLORE THE RIVER</span>
          <h3>Something is changing in my water...</h3>
          <p>
            Tap each source near the river to discover how it can cause
            pollution.
          </p>
        </div>

        <div className="pollution-scene redesigned-scene">
          <div className="scene-sky">
            <span className="scene-sun">☀️</span>
            <span className="scene-cloud cloud-a">☁️</span>
            <span className="scene-cloud cloud-b">☁️</span>
            <span className="scene-bird bird-one">🕊️</span>
            <span className="scene-bird bird-two">🕊️</span>
          </div>

          {/* Distant landscape */}
          <div className="scene-mountain mountain-one" />
          <div className="scene-mountain mountain-two" />
          <div className="scene-ground ground-back" />
          <div className="scene-ground ground-front" />

          {/* Factory */}
          <div className="eco-factory">
            <div className="factory-smoke smoke-one" />
            <div className="factory-smoke smoke-two" />
            <div className="factory-smoke smoke-three" />
            <div className="factory-main">
              <div className="factory-roof" />
              <div className="factory-chimney chimney-one" />
              <div className="factory-chimney chimney-two" />
              <div className="factory-windows">▦ ▦ ▦</div>
              <span>FACTORY</span>
            </div>
            <button
              className="scene-object factory-outlet"
              onClick={() => openSource(pollutionSources[1])}
              aria-label="Explore factory waste"
            >
              <span>🏭</span>
              <small>Tap factory outlet</small>
            </button>
            <div className="factory-pollution-stream" />
          </div>

          {/* Farm */}
          <div className="eco-farm">
            <div className="farm-sunflower">🌻 🌾 🌱</div>
            <div className="farm-field">
              <span>🌱</span>
              <span>🌾</span>
              <span>🌱</span>
              <span>🌾</span>
            </div>
            <div className="farm-runoff">
              <span className="runoff-drop">💧</span>
              <span className="runoff-drop">💧</span>
              <span className="runoff-drop">💧</span>
            </div>
            <button
              className="scene-object farm-object"
              onClick={() => openSource(pollutionSources[3])}
              aria-label="Explore fertiliser runoff"
            >
              <span>🌾</span>
              <small>Tap farm runoff</small>
            </button>
          </div>

          {/* Village and drainage */}
          <div className="eco-village">
            <div className="village-house house-one">🏠</div>
            <div className="village-house house-two">🏡</div>
            <div className="village-tree">🌳</div>
            <div className="drain-pipe">
              <div className="pipe-mouth" />
              <div className="drain-water" />
            </div>
            <button
              className="scene-object drain-object"
              onClick={() => openSource(pollutionSources[2])}
              aria-label="Explore dirty soapy water"
            >
              <span>🫧</span>
              <small>Tap drainage pipe</small>
            </button>
          </div>

          {/* Bridge */}
          <div className="eco-bridge">
            <div className="bridge-road" />
            <div className="bridge-rail" />
            <div className="bridge-support support-one" />
            <div className="bridge-support support-two" />
          </div>

          {/* River */}
          <div className="eco-river">
            <div className="river-shimmer shimmer-one" />
            <div className="river-shimmer shimmer-two" />
            <div className="river-shimmer shimmer-three" />

            <span className="river-animal fish-a">🐟</span>
            <span className="river-animal fish-b">🐠</span>
            <span className="river-animal turtle-a">🐢</span>
            <span className="river-plant plant-a">🪷</span>
            <span className="river-plant plant-b">🌿</span>

            <div className="floating-litter litter-a">🥤</div>
            <div className="floating-litter litter-b">🛍️</div>
            <div className="floating-litter litter-c">🧴</div>

            <button
              className="scene-object litter-object"
              onClick={() => openSource(pollutionSources[0])}
              aria-label="Explore plastic waste"
            >
              <span>🛍️</span>
              <small>Tap floating litter</small>
            </button>
          </div>

          {/* Foreground riverbank */}
          <div className="riverbank riverbank-left">
            <span>🪨</span>
            <span>🌿</span>
            <span>🌼</span>
            <span>🌳</span>
          </div>
          <div className="riverbank riverbank-right">
            <span>🌳</span>
            <span>🌾</span>
            <span>🪨</span>
            <span>🌿</span>
          </div>

          <div className="scene-instruction">
            <span>🔍</span>
            <div>
              <strong>Explore the river!</strong>
              <small>Tap the factory, farm, drain and floating waste.</small>
            </div>
            <div className="scene-discovery-count">
              {discovered.length}/4
              <small>found</small>
            </div>
          </div>
        </div>

        {selectedSource && (
          <div className="pollution-source-info">
            <button
              className="source-close"
              onClick={() => setSelectedSource(null)}
              aria-label="Close"
            >
              ×
            </button>
            <span className="source-info-icon">{selectedSource.icon}</span>
            <div>
              <strong>{selectedSource.label}</strong>
              <p>{selectedSource.description}</p>
            </div>
          </div>
        )}

        <div className="pollution-wally-row">
          <Wally mood="concerned" label="Wally" interactive />
          <div className="pollution-wally-bubble">
            {discovered.length === 0
              ? "Oh no! Something is entering my river. Can you find out what?"
              : discovered.length < 4
                ? `Great discovery! You found ${discovered.length} of the 4 sources. Keep exploring!`
                : "You found them all! Now let's understand why keeping rivers clean matters. 💧"}
          </div>
        </div>
      </section>

      <section className="pollution-hidden-harm">
        <div className="pollution-section-heading">
          <span className="pollution-eyebrow">LOOKS CAN BE DECEIVING</span>
          <h3>Can clean-looking water still be harmful?</h3>
          <p>
            Some harmful substances dissolve in water and may be difficult to
            see.
          </p>
        </div>
        <div className="hidden-harm-cards">
          <div className="hidden-harm-card">
            <span>🧴</span>
            <strong>Chemicals</strong>
            <p>Some chemicals can hide in water even when it looks clear.</p>
          </div>
          <div className="hidden-harm-card">
            <span>🫧</span>
            <strong>Dirty soapy water</strong>
            <p>Water mixed with cleaners can hurt living beings in rivers.</p>
          </div>
          <div className="hidden-harm-card">
            <span>🐟</span>
            <strong>Living beings</strong>
            <p>
              Polluted water can make it difficult for fish and other animals to
              live.
            </p>
          </div>
        </div>
      </section>

      <section className="pollution-green-blanket">
        <div className="pollution-section-heading">
          <span className="pollution-eyebrow">ANOTHER KIND OF POLLUTION</span>
          <h3>When a river gets covered in a green blanket</h3>
          <p>
            Too many nutrients from fertilisers can make plants and other
            organisms grow very fast.
          </p>
        </div>
        <div className="green-blanket-explainer">
          <div className="green-blanket-visual">
            <div className="blanket-river">
              <span className="blanket-fish">🐟</span>
              <span className="blanket-fish fish-low">🐠</span>
              <div className="blanket-growth">🌿 🌱 🍀 🌿 🌱 🍀 🌿</div>
              <span className="blanket-label">Too much growth</span>
            </div>
          </div>
          <div className="green-blanket-steps">
            <div>
              <span>1</span>
              <p>Fertilisers wash from fields into the river.</p>
            </div>
            <div>
              <span>2</span>
              <p>Plants and other organisms grow very fast.</p>
            </div>
            <div>
              <span>3</span>
              <p>A green blanket covers the surface.</p>
            </div>
            <div>
              <span>4</span>
              <p>
                Fish find it harder to breathe and the water becomes unsafe to
                drink.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="pollution-cleanup">
        <div className="pollution-section-heading">
          <span className="pollution-eyebrow">YOUR TURN, RIVER GUARDIAN</span>
          <h3>Help Wally protect the river!</h3>
          <p>Choose the actions that can help keep a river clean.</p>
        </div>
        <div className="cleanup-options">
          {[
            { id: "bin", icon: "🗑️", text: "Put waste in a bin" },
            { id: "plastic", icon: "♻️", text: "Use less plastic" },
            {
              id: "chemicals",
              icon: "🚫",
              text: "Stop harmful waste entering rivers",
            },
            { id: "litter", icon: "🛍️", text: "Throw wrappers into the river" },
            { id: "fertiliser", icon: "🌱", text: "Use fertilisers carefully" },
          ].map((item) => (
            <button
              key={item.id}
              className={`cleanup-option ${cleanupItems.includes(item.id) ? "selected" : ""}`}
              onClick={() => addCleanup(item.id)}
            >
              <span>{item.icon}</span>
              <span>{item.text}</span>
              {cleanupItems.includes(item.id) && <b>✓</b>}
            </button>
          ))}
        </div>
        <div className="cleanup-actions">
          <button
            className="cleanup-check-button"
            onClick={() => setShowCleanupResult(true)}
          >
            Check my river-saving actions →
          </button>

          <button className="cleanup-reset-button" onClick={resetCleanup}>
            ↻ Reset activity
          </button>
        </div>
        {showCleanupResult && (
          <div className="cleanup-result">
            {cleanupItems.includes("bin") &&
            cleanupItems.includes("plastic") &&
            cleanupItems.includes("chemicals") &&
            cleanupItems.includes("fertiliser") &&
            !cleanupItems.includes("litter")
              ? "Wonderful! You chose actions that help protect rivers. Wally is proud of you! 🌟"
              : "Good try! Remember: put waste in bins, reduce plastic, keep harmful substances out of rivers and use fertilisers carefully. Try again!"}
          </div>
        )}
      </section>

      <div className="pollution-takeaway">
        <span>💚</span>
        <div>
          <strong>Remember, every river needs a guardian!</strong>
          <p>
            Waste, chemicals, dirty soapy water and excess plant growth can harm
            river life. Small responsible actions can help keep water bodies
            clean.
          </p>
        </div>
      </div>

      {activeActivity !== null && (
        <div className="pollution-modal-backdrop" onClick={closeActivity}>
          <div
            className="pollution-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="pollution-modal-close"
              onClick={closeActivity}
              aria-label="Close activity"
            >
              ×
            </button>

            {activeActivity === 1 && (
              <div className="activity-content">
                <span className="activity-modal-icon">🕵️</span>
                <span className="pollution-eyebrow">TEXTBOOK ACTIVITY 2</span>
                <h3>Waste Detective</h3>
                <p>
                  Think about things we throw into a waste bin at home or
                  school. What could happen if they were thrown into a river or
                  pond?
                </p>
                <div className="waste-item-grid">
                  {wasteItems.map((item) => (
                    <button
                      key={item.name}
                      className={`waste-item ${selectedWaste === item.name ? "active" : ""}`}
                      onClick={() => setSelectedWaste(item.name)}
                    >
                      <span>{item.icon}</span>
                      <strong>{item.name}</strong>
                    </button>
                  ))}
                </div>
                {selectedWaste && (
                  <div className="activity-feedback">
                    <strong>{selectedWaste}</strong>
                    <p>
                      {
                        wasteItems.find((item) => item.name === selectedWaste)
                          ?.impact
                      }
                    </p>
                  </div>
                )}
                <div className="activity-question">
                  <strong>Think about it:</strong>
                  <p>
                    How could this waste harm animals, plants and people who use
                    the water?
                  </p>
                </div>
              </div>
            )}

            {activeActivity === 2 && (
              <div className="activity-content">
                <span className="activity-modal-icon">🧪</span>
                <span className="pollution-eyebrow">TEXTBOOK ACTIVITY 3</span>
                <h3>Dissolve or Float?</h3>
                <p>
                  Imagine two clear glasses of water. Add a spoonful of sugar to
                  one and a spoonful of cooking oil to the other. Stir both and
                  observe.
                </p>
                <div className="experiment-glasses">
                  <div className="experiment-glass-card">
                    <strong>Glass 1 · Sugar</strong>
                    <div
                      className={`experiment-glass ${sugarAdded ? "sugar-added" : ""} ${stirred ? "stirred" : ""}`}
                    >
                      <div className="glass-water"></div>
                      {sugarAdded && <span className="glass-sugar">✦ ✦ ✦</span>}
                      {sugarAdded && stirred && (
                        <span className="glass-clear-label">Looks clear</span>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setSugarAdded(true);
                        setStirred(false);
                      }}
                    >
                      Add sugar
                    </button>
                  </div>
                  <div className="experiment-glass-card">
                    <strong>Glass 2 · Cooking oil</strong>
                    <div
                      className={`experiment-glass ${oilAdded ? "oil-added" : ""} ${stirred ? "stirred" : ""}`}
                    >
                      <div className="glass-water"></div>
                      {oilAdded && <div className="glass-oil-layer"></div>}
                      {oilAdded && stirred && (
                        <span className="glass-oil-label">Oil separates</span>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setOilAdded(true);
                        setStirred(false);
                      }}
                    >
                      Add oil
                    </button>
                  </div>
                </div>
                <button
                  className="experiment-stir-button"
                  onClick={() => setStirred(true)}
                  disabled={!sugarAdded && !oilAdded}
                >
                  Stir the glasses
                </button>
                {stirred && (
                  <div className="activity-feedback">
                    <strong>What do you observe?</strong>
                    <p>
                      Sugar dissolves in water and the mixture appears clear.
                      Cooking oil does not dissolve in water and forms a
                      separate layer.
                    </p>
                  </div>
                )}
                <div className="activity-question">
                  <strong>Now think:</strong>
                  <p>
                    Can you name some other things that dissolve in water and
                    some that do not?
                  </p>
                </div>
                <small className="experiment-safety">
                  This is a digital demonstration. If you try the experiment,
                  use adult supervision and do not drink the experiment water.
                </small>
              </div>
            )}

            {activeActivity === 3 && (
              <div className="activity-content">
                <span className="activity-modal-icon">🌿</span>
                <span className="pollution-eyebrow">TEXTBOOK ACTIVITY 4</span>
                <h3>Spot the Healthy River</h3>
                <p>
                  Look at these two river scenes. Which river looks healthy and
                  why? What happens when too many plants grow in a river?
                </p>
                <div className="river-comparison">
                  <button
                    className={`comparison-card clean-river-card ${riverComparison === "clean" ? "chosen" : ""}`}
                    onClick={() => setRiverComparison("clean")}
                  >
                    <div className="comparison-art clean-art">
                      <span>☀️</span>
                      <span>🐟</span>
                      <span>🪷</span>
                      <span>🐠</span>
                      <div className="clean-water"></div>
                    </div>
                    <strong>River with clean water</strong>
                    <small>Tap to choose</small>
                  </button>
                  <button
                    className={`comparison-card green-river-card ${riverComparison === "green" ? "chosen" : ""}`}
                    onClick={() => setRiverComparison("green")}
                  >
                    <div className="comparison-art green-art">
                      <span>🌿</span>
                      <span>🍀</span>
                      <span>🌱</span>
                      <div className="green-water"></div>
                    </div>
                    <strong>River with a green blanket</strong>
                    <small>Tap to choose</small>
                  </button>
                </div>
                {riverComparison && (
                  <div className="activity-feedback">
                    {riverComparison === "clean" ? (
                      <>
                        <strong>Good observation!</strong>
                        <p>
                          A clean river can support fish and other living
                          beings. Water quality matters for people, animals and
                          plants.
                        </p>
                      </>
                    ) : (
                      <>
                        <strong>Look closely!</strong>
                        <p>
                          Too many plants and other organisms can cover the
                          river surface. This can make it hard for fish to
                          breathe and make water unsafe to drink.
                        </p>
                      </>
                    )}
                  </div>
                )}
                <div className="activity-question">
                  <strong>Think about it:</strong>
                  <p>How can fertilisers used on farms reach rivers?</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
