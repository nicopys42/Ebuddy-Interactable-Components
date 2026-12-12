import React, { useState } from "react";
import "./FoodPreservation.css";

const methods = [
  {
    id: "dry",
    name: "Drying & dehydration",
    icon: "☀️",
    color: "sun",
    food: "🌶️",
    title: "The Solar Dryer",
    description: "Sunlight helps remove moisture from food.",
    science: "Without enough moisture, microbes cannot grow easily.",
    examples: "Chillies, papads, fish, fruits and vegetables.",
    action: "Start the sunshine!",
  },
  {
    id: "pickle",
    name: "Pickling & oiling",
    icon: "🫙",
    color: "pickle",
    food: "🥭",
    title: "The Pickle Sealer",
    description: "Oil forms a covering that keeps air away.",
    science: "Keeping air away helps stop the growth of microbes.",
    examples: "Green mango pickle and lemon pickle.",
    action: "Seal the pickle jar!",
  },
  {
    id: "cold",
    name: "Refrigeration & freezing",
    icon: "❄️",
    color: "cold",
    food: "🥛",
    title: "The Chill Chamber",
    description: "Cold temperatures slow down microbial growth.",
    science: "A refrigerator keeps food cold. Freezing makes it even colder.",
    examples: "Milk, vegetables, butter and cake.",
    action: "Cool the food!",
  },
  {
    id: "traditional",
    name: "Salt, sugar & spices",
    icon: "🧂",
    color: "spice",
    food: "🍋",
    title: "The Spice Workshop",
    description: "Salt, sugar and spices have been used to preserve food.",
    science: "These traditional ingredients help preserve many foods.",
    examples: "Pickles, jams and other traditional preparations.",
    action: "Prepare the food!",
  },
  {
    id: "airtight",
    name: "Airtight packaging",
    icon: "🥫",
    color: "pack",
    food: "🥫",
    title: "The Air-Lock Machine",
    description: "Airtight cans and packaging help keep microbes away.",
    science: "Sealed packaging protects food from outside contamination.",
    examples: "Canned juice and other packaged foods.",
    action: "Lock the package!",
  },
];

const gamePairs = [
  { food: "Chillies", icon: "🌶️", answer: "dry", method: "Drying in the sun" },
  {
    food: "Green mango",
    icon: "🥭",
    answer: "pickle",
    method: "Pickling and oiling",
  },
  { food: "Milk", icon: "🥛", answer: "cold", method: "Refrigeration" },
  {
    food: "Juice",
    icon: "🧃",
    answer: "airtight",
    method: "Airtight packaging",
  },
  { food: "Fish", icon: "🐟", answer: "dry", method: "Drying" },
];

const activityOneAnswers = [
  "Mango pickle",
  "Aam papad",
  "Mango chutney",
  "Dried mango slices",
];

const activityMethods = [
  { id: "dry", label: "Drying", icon: "☀️" },
  { id: "pickle", label: "Pickling", icon: "🫙" },
  { id: "cold", label: "Cooling", icon: "❄️" },
  { id: "airtight", label: "Airtight packing", icon: "🥫" },
];

export default function FoodPreservation() {
  const [factOpen, setFactOpen] = useState(null);
  const [activeMethod, setActiveMethod] = useState("dry");
  const [machineActivated, setMachineActivated] = useState(false);
  const [activityOpen, setActivityOpen] = useState(null);
  const [mangoIdeas, setMangoIdeas] = useState([]);
  const [tomatoStage, setTomatoStage] = useState(0);
  const [familyPractice, setFamilyPractice] = useState("");
  const [familyMethod, setFamilyMethod] = useState("");
  const [savedPractice, setSavedPractice] = useState(false);
  const [gameIndex, setGameIndex] = useState(0);
  const [gameAnswer, setGameAnswer] = useState("");
  const [gameChecked, setGameChecked] = useState(false);
  const [matched, setMatched] = useState([]);
  const [gheeStage, setGheeStage] = useState(0);
  const [showIdli, setShowIdli] = useState(false);

  const current = methods.find((method) => method.id === activeMethod);
  const currentGame = gamePairs[gameIndex];
  const gameComplete = matched.length === gamePairs.length;

  const selectMethod = (id) => {
    setActiveMethod(id);
    setMachineActivated(false);
  };

  const activateMachine = () => setMachineActivated(true);

  const toggleMangoIdea = (idea) => {
    setMangoIdeas((old) =>
      old.includes(idea) ? old.filter((item) => item !== idea) : [...old, idea],
    );
  };

  const checkGame = () => {
    setGameChecked(true);
    if (gameAnswer === currentGame.answer && !matched.includes(gameIndex)) {
      setMatched((old) => [...old, gameIndex]);
    }
  };

  const nextGame = () => {
    setGameIndex((old) => (old + 1) % gamePairs.length);
    setGameAnswer("");
    setGameChecked(false);
  };

  const resetGame = () => {
    setGameIndex(0);
    setGameAnswer("");
    setGameChecked(false);
    setMatched([]);
  };

  return (
    <div className="preserve-lab">
      {/* HERO */}
      <section className="preserve-hero">
        <div className="preserve-hero-copy">
          <span className="preserve-kicker">
            FOOD SCIENCE STUDIO · MISSION 003
          </span>
          <h2>Save the food. Preserve the goodness!</h2>
          <p>
            How did people keep food safe long before refrigerators? Step inside
            the preservation studio and discover clever ways to make food last
            longer.
          </p>
          <div className="preserve-hero-stats">
            <span>🌞 Traditional wisdom</span>
            <span>🧪 Science in action</span>
          </div>
        </div>
        <div className="preserve-hero-scene">
          <div className="preserve-sun">☀️</div>
          <div className="preserve-orbit orbit-a" />
          <div className="preserve-orbit orbit-b" />
          <div className="preserve-hero-food food-chilli">🌶️</div>
          <div className="preserve-hero-food food-jar">🫙</div>
          <div className="preserve-hero-food food-cold">🧊</div>
          <span className="preserve-spark spark-a">✦</span>
          <span className="preserve-spark spark-b">✧</span>
          <span className="preserve-spark spark-c">✳</span>
          <div className="preserve-hero-caption">
            A world of clever food-saving ideas
          </div>
        </div>
      </section>

      {/* TEXTBOOK ACTIVITIES AT TOP */}
      <section className="preserve-activities-bar">
        <div>
          <span className="preserve-kicker">YOUR TEXTBOOK ACTIVITIES</span>
          <h3>Try these three activities!</h3>
        </div>
        <div className="preserve-activity-buttons">
          <button onClick={() => setActivityOpen("mango")}>
            <span>🥭</span> Activity 1
          </button>
          <button onClick={() => setActivityOpen("tomato")}>
            <span>🍅</span> Activity 2
          </button>
          <button onClick={() => setActivityOpen("family")}>
            <span>🏡</span> Activity 3
          </button>
        </div>
      </section>
      {/* DO YOU KNOW FACTS */}
      <section className="preserve-activities-bar preserve-facts-bar">
        <div>
          <span className="preserve-kicker">
            DISCOVER SOMETHING INTERESTING
          </span>
          <h3>Do you know?</h3>
        </div>

        <div className="preserve-activity-buttons">
          <button onClick={() => setFactOpen("pepper")}>
            <span>🌶️</span> Black Pepper
          </button>

          <button onClick={() => setFactOpen("wasps")}>
            <span>🐝</span> Hunting Wasps
          </button>
        </div>
      </section>

      {/* ACTIVITY POPUPS */}
      {(activityOpen || factOpen) && (
        <div
          className="preserve-modal-backdrop"
          onClick={() => {
            setActivityOpen(null);
            setFactOpen(null);
          }}
        >
          <section
            className="preserve-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="preserve-modal-close"
              onClick={() => {
                setActivityOpen(null);
                setFactOpen(null);
              }}
              aria-label="Close popup"
            >
              ×
            </button>

            {/* ACTIVITY 1 – MANGOES */}
            {activityOpen === "mango" && (
              <>
                <span className="preserve-modal-icon">🥭</span>
                <span className="preserve-kicker">TEXTBOOK ACTIVITY 1</span>
                <h3>What can we make from mangoes?</h3>
                <p>
                  Think of foods made from mangoes that we can enjoy for a
                  longer time. Select the ideas you know.
                </p>
                <div className="mango-idea-grid">
                  {activityOneAnswers.map((idea, index) => (
                    <button
                      key={idea}
                      className={
                        mangoIdeas.includes(idea) ? "idea-selected" : ""
                      }
                      onClick={() => toggleMangoIdea(idea)}
                    >
                      <span>{["🫙", "🍬", "🥣", "☀️"][index]}</span>
                      {idea}
                      {mangoIdeas.includes(idea) && <b>✓</b>}
                    </button>
                  ))}
                </div>
                <div className="preserve-modal-note">
                  {mangoIdeas.length
                    ? `You found ${mangoIdeas.length} mango product ideas!`
                    : "Select the mango products you can think of."}
                </div>
                <p className="preserve-source-note">
                  Textbook prompt: Write the names of items made from mangoes
                  that can be enjoyed for longer durations.
                </p>
              </>
            )}

            {/* ACTIVITY 2 – TOMATO EXPERIMENT */}
            {activityOpen === "tomato" && (
              <>
                <span className="preserve-modal-icon">🍅</span>
                <span className="preserve-kicker">TEXTBOOK ACTIVITY 2</span>
                <h3>Tomato in the sunshine experiment</h3>
                <p>
                  The textbook asks you to cut a tomato into slices, place them
                  on a tray in sunlight, and observe the changes. Explore the
                  stages below.
                </p>
                <div className={`tomato-experiment stage-${tomatoStage}`}>
                  <div className="tomato-tray">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <span key={index} className="tomato-slice">
                        🍅
                      </span>
                    ))}
                  </div>
                  <div className="tomato-sun">☀️</div>
                  <div className="tomato-stage-label">
                    {
                      [
                        "Fresh tomato slices",
                        "Sunlight warms the slices",
                        "Moisture begins to leave",
                        "The slices become drier",
                      ][tomatoStage]
                    }
                  </div>
                </div>
                <div className="tomato-stage-controls">
                  <span>OBSERVATION {tomatoStage + 1} / 4</span>
                  <button
                    disabled={tomatoStage === 0}
                    onClick={() => setTomatoStage((old) => old - 1)}
                  >
                    ←
                  </button>
                  <button
                    disabled={tomatoStage === 3}
                    onClick={() => setTomatoStage((old) => old + 1)}
                  >
                    Next observation →
                  </button>
                </div>
                <div className="preserve-modal-note">
                  Drying removes moisture. Without enough moisture, microbes
                  cannot grow easily.
                </div>
                <p className="preserve-source-note">
                  Try the real activity with an adult's guidance. Observe and
                  record changes; do not taste the experimental slices.
                </p>
              </>
            )}

            {/* ACTIVITY 3 – FAMILY FOOD TRADITIONS */}
            {activityOpen === "family" && (
              <>
                <span className="preserve-modal-icon">🏡</span>
                <span className="preserve-kicker">TEXTBOOK ACTIVITY 3</span>
                <h3>Food traditions in your family</h3>
                <p>
                  Ask an elder at home about one way your family preserves food.
                  Record what you discover!
                </p>
                <label className="preserve-field-label">
                  What food is preserved?
                </label>
                <input
                  value={familyPractice}
                  onChange={(event) => {
                    setFamilyPractice(event.target.value);
                    setSavedPractice(false);
                  }}
                  placeholder="e.g. Mango pickle, dried chillies..."
                />
                <label className="preserve-field-label">
                  Which method is used?
                </label>
                <select
                  value={familyMethod}
                  onChange={(event) => {
                    setFamilyMethod(event.target.value);
                    setSavedPractice(false);
                  }}
                >
                  <option value="">Choose a method</option>
                  {activityMethods.map((method) => (
                    <option key={method.id} value={method.id}>
                      {method.icon} {method.label}
                    </option>
                  ))}
                  <option value="salt-sugar">Salt, sugar or spices</option>
                  <option value="other">Another family method</option>
                </select>
                <button
                  className="preserve-save-button"
                  disabled={!familyPractice.trim() || !familyMethod}
                  onClick={() => setSavedPractice(true)}
                >
                  Save my family discovery
                </button>
                {savedPractice && (
                  <div className="family-saved">
                    <strong>📖 Your family food diary</strong>
                    <p>
                      {familyPractice} — {familyMethod}
                    </p>
                    Remember to discuss this method with your family!
                  </div>
                )}
              </>
            )}

            {/* DO YOU KNOW 1 – BLACK PEPPER */}
            {factOpen === "pepper" && (
              <>
                <span className="preserve-modal-icon">🌶️</span>
                <span className="preserve-kicker">
                  DO YOU KNOW? · FOOD HISTORY
                </span>
                <h3>The journey of black pepper!</h3>

                <div className="fact-illustration pepper-illustration">
                  <span>🌍</span>
                  <span className="fact-arrow">✦</span>
                  <span>🌶️</span>
                  <span className="fact-arrow">✦</span>
                  <span>⛵</span>
                </div>

                <p>
                  Black pepper is a common spice in our homes. In the past, it
                  became so popular that Vasco da Gama crossed oceans to collect
                  it from India.
                </p>

                <div className="preserve-modal-note">
                  India was an important source of this valuable spice!
                </div>
              </>
            )}

            {/* DO YOU KNOW 2 – SOLITARY WASPS */}
            {factOpen === "wasps" && (
              <>
                <span className="preserve-modal-icon">🐝</span>
                <span className="preserve-kicker">
                  DO YOU KNOW? · NATURE'S SECRET
                </span>
                <h3>Nature's tiny food preservers!</h3>

                <div className="fact-illustration wasp-illustration">
                  <span>🐝</span>
                  <span>🌿</span>
                  <span>🐛</span>
                </div>

                <p>
                  Insects preserved food long before humans did! Solitary wasps,
                  particularly hunting wasps, preserve food for their larvae.
                </p>

                <div className="preserve-modal-note">
                  Isn't it amazing that insects also have their own ways of
                  storing food?
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* PRESERVATION GALLERY */}
      <section className="preserve-gallery">
        <div className="preserve-section-heading">
          <span className="preserve-kicker">EXPLORE THE METHODS</span>
          <h3>Five ways to preserve food</h3>
          <p>
            Choose a station. Activate its machine and discover the science!
          </p>
        </div>

        <div className="preserve-method-tabs">
          {methods.map((method, index) => (
            <button
              key={method.id}
              className={`${activeMethod === method.id ? "active" : ""} method-${method.color}`}
              onClick={() => selectMethod(method.id)}
            >
              <span>{method.icon}</span>
              <small>0{index + 1}</small>
              <strong>{method.name}</strong>
            </button>
          ))}
        </div>

        <div className={`preserve-machine machine-${current.color}`}>
          <div className="machine-header">
            <div>
              <span>INTERACTIVE MACHINE</span>
              <h4>{current.title}</h4>
            </div>
            <div className={`machine-light ${machineActivated ? "lit" : ""}`}>
              <i /> {machineActivated ? "RUNNING" : "STANDBY"}
            </div>
          </div>

          <div
            className={`machine-scene scene-${current.color} ${machineActivated ? "machine-running" : ""}`}
          >
            <div className="machine-sky-glow" />
            {activeMethod === "dry" && (
              <>
                <div className="dryer-sun">☀️</div>
                <div className="dryer-rays" />
                <div className="dryer-mat">
                  {Array.from({ length: 7 }).map((_, index) => (
                    <span key={index} style={{ "--item": index }}>
                      🌶️
                    </span>
                  ))}
                </div>
                <div className="dryer-air air-one">〰</div>
                <div className="dryer-air air-two">〰</div>
                <div className="machine-scene-label">SUNLIGHT + TIME</div>
              </>
            )}
            {activeMethod === "pickle" && (
              <>
                <div className="pickle-machine-jar">
                  <div className="pickle-machine-lid" />
                  <div className="pickle-machine-glass">
                    <div className="pickle-machine-oil" />
                    <span>🥭</span>
                    <span>🥭</span>
                    <span>🥭</span>
                  </div>
                </div>
                <div className="oil-droplets">✦ ✦ ✦</div>
                <div className="machine-scene-label">OIL FORMS A COVERING</div>
              </>
            )}
            {activeMethod === "cold" && (
              <>
                <div className="cold-fridge">
                  <div className="fridge-freezer">❄️</div>
                  <div className="fridge-door">
                    <span>🥛</span>
                    <span>🥕</span>
                    <span>🧈</span>
                    <span>🍰</span>
                  </div>
                </div>
                <div className="cold-crystals">❄ ✧ ❄ ✧ ❄</div>
                <div className="machine-scene-label">COOL TEMPERATURE</div>
              </>
            )}
            {activeMethod === "traditional" && (
              <>
                <div className="spice-bowls">
                  <div>
                    🧂<small>SALT</small>
                  </div>
                  <div>
                    🍯<small>SUGAR</small>
                  </div>
                  <div>
                    🌶️<small>SPICES</small>
                  </div>
                </div>
                <div className="spice-swirl">✦ ✧ ✦</div>
                <div className="machine-scene-label">
                  TRADITIONAL INGREDIENTS
                </div>
              </>
            )}
            {activeMethod === "airtight" && (
              <>
                <div className="airtight-can">
                  <div className="can-top" />
                  <span>🧃</span>
                  <small>SEALED</small>
                </div>
                <div className="airtight-lock">🔒</div>
                <div className="machine-scene-label">AIR-TIGHT SEAL</div>
              </>
            )}
            {machineActivated && (
              <div className="machine-success">
                <span>✨</span> MACHINE ACTIVATED!
              </div>
            )}
          </div>

          <div className="machine-details">
            <div className="machine-food">
              <span>{current.food}</span>
              <div>
                <small>FOOD EXAMPLE</small>
                <strong>{current.examples}</strong>
              </div>
            </div>
            <div className="machine-science">
              <strong>🔬 What's happening?</strong>
              <p>
                {current.description} {current.science}
              </p>
            </div>
            <button
              className="activate-machine"
              onClick={activateMachine}
              disabled={machineActivated}
            >
              {machineActivated ? "✓ Experiment complete" : current.action}
            </button>
          </div>
        </div>
      </section>

      {/* EXTRA TEXTBOOK DISCOVERIES */}
      <section className="preserve-discoveries">
        <div className="preserve-section-heading">
          <span className="preserve-kicker">DID YOU KNOW?</span>
          <h3>More clever food discoveries</h3>
        </div>
        <div className="discovery-grid">
          <article className="discovery-card matka-card">
            <span>🏺</span>
            <div>
              <h4>The matka cooler</h4>
              <p>
                Clay pots, called matkas, are used to keep water cool. A
                traditional way to cool water!
              </p>
            </div>
          </article>
          <article className="discovery-card ghee-card">
            <span>🧈</span>
            <div>
              <h4>From butter to ghee</h4>
              <p>
                Heating butter separates water from it. The water evaporates and
                ghee is prepared.
              </p>
              <div className="ghee-steps">
                {[
                  "Heat butter",
                  "Water separates",
                  "Water evaporates",
                  "Ghee!",
                ].map((step, index) => (
                  <button
                    key={step}
                    className={gheeStage === index ? "active" : ""}
                    onClick={() => setGheeStage(index)}
                  >
                    <span>{["🔥", "💧", "♨️", "✨"][index]}</span>
                    <small>
                      {index + 1}. {step}
                    </small>
                  </button>
                ))}
              </div>
              <div className="ghee-explanation">
                {
                  [
                    "Butter is heated.",
                    "Water separates from the butter.",
                    "The water evaporates.",
                    "Ghee is prepared!",
                  ][gheeStage]
                }
              </div>
            </div>
          </article>
          <article className="discovery-card idli-card">
            <span>🍚</span>
            <div>
              <h4>How do idlis become fluffy?</h4>
              <p>
                The textbook asks us to investigate what makes idli batter rise.
                Microbes in the air help make idli batter rise.
              </p>
              <button onClick={() => setShowIdli((old) => !old)}>
                {showIdli ? "Hide explanation ↑" : "Discover the answer ↓"}
              </button>
              {showIdli && (
                <div className="idli-answer">
                  Tiny microbes help the batter rise and become fluffy. This is
                  an example of microbes helping us make food!
                </div>
              )}
            </div>
          </article>
        </div>
      </section>

      {/* PANTRY RESCUE GAME */}
      <section className="pantry-game">
        <div className="pantry-game-heading">
          <span className="preserve-kicker">LEVEL UP · FOOD RESCUE GAME</span>
          <h3>Rescue the pantry!</h3>
          <p>
            Match each food to a suitable preservation method. Make the right
            choice to save the food!
          </p>
        </div>

        {!gameComplete ? (
          <>
            <div className="pantry-progress">
              <span>FOODS SAVED</span>
              <strong>
                {matched.length} / {gamePairs.length}
              </strong>
              <div>
                <i
                  style={{
                    width: `${(matched.length / gamePairs.length) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div className="pantry-food-card">
              <span className="pantry-food-icon">{currentGame.icon}</span>
              <div>
                <small>FOOD ITEM {gameIndex + 1}</small>
                <h4>{currentGame.food}</h4>
                <p>Which method can help preserve this food?</p>
              </div>
            </div>
            <div className="pantry-method-options">
              {activityMethods.map((method) => (
                <button
                  key={method.id}
                  className={gameAnswer === method.id ? "chosen" : ""}
                  onClick={() => {
                    setGameAnswer(method.id);
                    setGameChecked(false);
                  }}
                >
                  <span>{method.icon}</span>
                  {method.label}
                </button>
              ))}
            </div>
            {gameChecked && (
              <div
                className={`pantry-feedback ${gameAnswer === currentGame.answer ? "right" : "wrong"}`}
              >
                <strong>
                  {gameAnswer === currentGame.answer
                    ? "🎉 Food rescued!"
                    : "Not quite! Try again."}
                </strong>
                <p>
                  {gameAnswer === currentGame.answer
                    ? `${currentGame.food} can be preserved by ${currentGame.method.toLowerCase()}.`
                    : "Think about which method is suitable for this food."}
                </p>
              </div>
            )}
            <div className="pantry-game-actions">
              <button onClick={resetGame}>↻ Restart</button>
              <button
                disabled={
                  !gameAnswer ||
                  (gameChecked && gameAnswer !== currentGame.answer)
                }
                onClick={() => {
                  if (!gameChecked) checkGame();
                  else nextGame();
                }}
              >
                {gameChecked ? "Next food →" : "Check my choice →"}
              </button>
            </div>
          </>
        ) : (
          <div className="pantry-victory">
            <span>🏆</span>
            <h4>Pantry rescued!</h4>
            <p>You matched all five foods with preservation methods.</p>
            <button onClick={resetGame}>Play again ↻</button>
          </div>
        )}
      </section>

      {/* TAKEAWAY */}
      <section className="preserve-takeaway">
        <span>💡</span>
        <div>
          <span className="preserve-kicker">Disha's DISCOVERY #3</span>
          <h3>We can preserve food in many ways!</h3>
          <p>
            Drying removes moisture, oil keeps air away, cold temperatures slow
            microbes, and airtight packaging helps keep microbes out.
            Traditional ingredients like salt, sugar and spices are also used.
          </p>
        </div>
      </section>
      <footer className="preserve-footer">
        FOOD SCIENCE STUDIO · MISSION 003
        <strong>Tradition + Science = Less food waste ✦</strong>
      </footer>
    </div>
  );
}
