
import React, { useState } from "react";
import Wally from "../../../components/Wally.jsx";
import "./RiverRunsDry.css";

const dailyNeeds = [
  { id: "drink", title: "Drinking", icon: "🥛", amount: 3, essential: true },
  { id: "cooking", title: "Cooking food", icon: "🍲", amount: 3, essential: true },
  { id: "bathing", title: "Bathing", icon: "🛁", amount: 4, essential: false },
  { id: "cleaning", title: "Cleaning", icon: "🧹", amount: 3, essential: false },
  { id: "plants", title: "Watering plants", icon: "🪴", amount: 2, essential: false },
];

const waterChoices = [
  {
    id: "store",
    icon: "🪣",
    title: "Store water carefully",
    description: "Collect and store available water safely for later use.",
    feedback: "Good idea! Storing water carefully helps families manage limited supplies.",
    score: 2,
  },
  {
    id: "waste",
    icon: "🚿",
    title: "Keep using water as usual",
    description: "Do not change any daily habits.",
    feedback: "When water is scarce, using it as usual can make the shortage worse.",
    score: 0,
  },
  {
    id: "share",
    icon: "🤝",
    title: "Share water fairly",
    description: "Make sure everyone in the family gets the water they need.",
    feedback: "Wonderful! Sharing water fairly helps everyone, especially those who need it most.",
    score: 2,
  },
  {
    id: "save",
    icon: "💧",
    title: "Avoid wasting water",
    description: "Turn off taps and use only the water that is needed.",
    feedback: "Exactly! Small steps can help save precious water.",
    score: 2,
  },
];

export default function RiverRunsDry() {
  const [waterSupply, setWaterSupply] = useState(15);
  const [selectedNeeds, setSelectedNeeds] = useState(["drink", "cooking"]);
  const [checkedBudget, setCheckedBudget] = useState(false);
  const [activeScenario, setActiveScenario] = useState("day");
  const [waterChoicesMade, setWaterChoicesMade] = useState([]);
  const [showChoiceFeedback, setShowChoiceFeedback] = useState(null);
  const [migrationChoice, setMigrationChoice] = useState(null);
  const [migrationChecked, setMigrationChecked] = useState(false);
  const [activeInfo, setActiveInfo] = useState("perennial");

  const selectedAmount = dailyNeeds
    .filter((need) => selectedNeeds.includes(need.id))
    .reduce((sum, need) => sum + need.amount, 0);

  const budgetIsEnough = selectedAmount <= waterSupply;

  const toggleNeed = (id) => {
    setSelectedNeeds((old) =>
      old.includes(id) ? old.filter((item) => item !== id) : [...old, id]
    );
    setCheckedBudget(false);
  };

  const chooseWaterAction = (choice) => {
    setWaterChoicesMade((old) =>
      old.includes(choice.id) ? old : [...old, choice.id]
    );
    setShowChoiceFeedback(choice);
  };

  const resetBudget = () => {
    setWaterSupply(15);
    setSelectedNeeds(["drink", "cooking"]);
    setCheckedBudget(false);
  };

  const resetMission = () => {
    setWaterChoicesMade([]);
    setShowChoiceFeedback(null);
  };

  const totalMissionScore = waterChoicesMade.reduce((sum, id) => {
    const choice = waterChoices.find((item) => item.id === id);
    return sum + (choice?.score || 0);
  }, 0);

  return (
    <div className="dry-lesson">
      <header className="dry-hero">
        <div className="dry-hero-copy">
          <span className="dry-kicker">TOPIC 7 · THE VALUE OF WATER</span>
          <h2>When a River Runs Dry!</h2>
          <p>
            Imagine turning on a tap and finding no water. What would happen
            if the shortage lasted not just a day, but an entire week?
          </p>
          <div className="dry-hero-tag">
            <span>💧</span> Every drop matters
          </div>
        </div>
        <div className="dry-hero-art" aria-hidden="true">
          <span className="dry-sun">☀️</span>
          <span className="dry-cloud">☁️</span>
          <span className="dry-drop">💧</span>
          <span className="dry-pot">🏺</span>
          <span className="dry-crack">〰️</span>
        </div>
      </header>

      <section className="dry-river-section">
        <div className="dry-section-heading">
          <span className="dry-eyebrow">A RIVER'S JOURNEY</span>
          <h3>What happens when water becomes scarce?</h3>
          <p>
            A river that runs dry cannot support life in the same way.
            Explore the difference between a river that flows throughout
            the year and a place facing water shortage.
          </p>
        </div>

        <div className="dry-river-compare">
          <button
            className={`dry-river-card perennial-card ${activeInfo === "perennial" ? "active" : ""}`}
            onClick={() => setActiveInfo("perennial")}
          >
            <div className="perennial-visual">
              <div className="perennial-sun">☀️</div>
              <div className="perennial-hills">⛰️ 🌳 ⛰️</div>
              <div className="perennial-water">
                <span>〰️ 〰️ 〰️</span>
                <span>🐟</span>
                <span>〰️ 〰️ 〰️</span>
              </div>
              <div className="perennial-plants">🌿 🪷 🌾</div>
            </div>
            <div className="dry-river-card-copy">
              <span className="river-card-tag">FLOWS ALL YEAR</span>
              <strong>Perennial river</strong>
              <small>Continues to flow throughout the year.</small>
            </div>
          </button>

          <button
            className={`dry-river-card dry-bed-card ${activeInfo === "dry" ? "active" : ""}`}
            onClick={() => setActiveInfo("dry")}
          >
            <div className="dry-bed-visual">
              <div className="dry-bed-sun">☀️</div>
              <div className="dry-bed-hills">⛰️ 🪨 ⛰️</div>
              <div className="dry-bed-ground">
                <span>〰️</span><span>🪨</span><span>〰️</span>
              </div>
              <div className="dry-bed-plants">🌾 🪵 🌱</div>
            </div>
            <div className="dry-river-card-copy">
              <span className="river-card-tag dry-tag">WATER SHORTAGE</span>
              <strong>When water runs dry</strong>
              <small>People and animals struggle to find water.</small>
            </div>
          </button>
        </div>

        <div className="dry-river-info">
          {activeInfo === "perennial" ? (
            <>
              <span>🌊</span>
              <div>
                <strong>The Godavari is a perennial river.</strong>
                <p>
                  As described in the textbook, it flows throughout the year
                  and can continue to support people and animals along its journey.
                </p>
              </div>
            </>
          ) : (
            <>
              <span>🏜️</span>
              <div>
                <strong>When water is unavailable for a long time...</strong>
                <p>
                  Families may have to move to places where water is available.
                  Animals also suffer because they depend on water to survive.
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="dry-scenario-section">
        <div className="dry-section-heading">
          <span className="dry-eyebrow">IMAGINE YOUR DAY</span>
          <h3>One day without water... or one whole week?</h3>
          <p>
            The textbook asks us to imagine how our lives would change.
            Select a situation and explore.
          </p>
        </div>

        <div className="dry-scenario-tabs">
          <button
            className={activeScenario === "day" ? "active" : ""}
            onClick={() => setActiveScenario("day")}
          >
            <span>🌤️</span>
            <strong>One day</strong>
            <small>24 hours without water</small>
          </button>
          <button
            className={activeScenario === "week" ? "active" : ""}
            onClick={() => setActiveScenario("week")}
          >
            <span>📅</span>
            <strong>One week</strong>
            <small>7 days without water</small>
          </button>
        </div>

        <div className={`dry-scenario-display ${activeScenario}`}>
          <div className="scenario-calendar">
            {activeScenario === "day" ? (
              <>
                <div className="scenario-day-icon">🌞</div>
                <strong>Day 1</strong>
                <small>The taps run dry</small>
              </>
            ) : (
              <>
                <div className="scenario-week-icons">
                  {["1", "2", "3", "4", "5", "6", "7"].map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>
                <strong>Seven days</strong>
                <small>The shortage continues</small>
              </>
            )}
          </div>
          <div className="scenario-impact-list">
            {activeScenario === "day" ? (
              <>
                <div><span>🥛</span><p><strong>Drinking</strong><small>Where will you get safe drinking water?</small></p></div>
                <div><span>🍲</span><p><strong>Cooking</strong><small>How will you prepare meals?</small></p></div>
                <div><span>🧼</span><p><strong>Cleaning</strong><small>How will you wash and clean?</small></p></div>
                <div><span>🛁</span><p><strong>Bathing</strong><small>What will you do without water?</small></p></div>
              </>
            ) : (
              <>
                <div><span>🚰</span><p><strong>Finding water</strong><small>Families may need to search for another water source.</small></p></div>
                <div><span>🍚</span><p><strong>Daily needs</strong><small>Drinking, cooking, bathing and cleaning become harder.</small></p></div>
                <div><span>🐄</span><p><strong>Animals</strong><small>Animals also struggle to find water.</small></p></div>
                <div><span>🚶</span><p><strong>Moving homes</strong><small>Families may have to move where water is available.</small></p></div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="water-mission-section">
        <div className="dry-section-heading">
          <span className="dry-eyebrow">INTERACTIVE GAME · MISSION 1</span>
          <h3>Water Wise Mission</h3>
          <p>
            Your family has a limited amount of water. Plan how to use it
            for daily needs. The water units are game values, not actual
            measurements of household consumption.
          </p>
        </div>

        <div className="water-mission">
          <div className="mission-header">
            <div>
              <span className="mission-label">YOUR HOUSEHOLD WATER STORE</span>
              <strong>{waterSupply} water units</strong>
            </div>
            <span className="mission-pot">🏺</span>
          </div>

          <div className="water-units">
            {Array.from({ length: 20 }, (_, i) => (
              <span
                key={i}
                className={`water-unit ${i < waterSupply ? "filled" : ""}`}
              >
                💧
              </span>
            ))}
          </div>

          <div className="water-supply-control">
            <label htmlFor="water-supply-slider">Available water</label>
            <input
              id="water-supply-slider"
              type="range"
              min="3"
              max="20"
              value={waterSupply}
              onChange={(event) => {
                setWaterSupply(Number(event.target.value));
                setCheckedBudget(false);
              }}
            />
            <div><span>Very little</span><span>More water</span></div>
          </div>

          <div className="mission-needs-heading">
            <strong>Choose your family's needs</strong>
            <small>Select what you need to use water for.</small>
          </div>

          <div className="mission-needs-grid">
            {dailyNeeds.map((need) => (
              <button
                key={need.id}
                className={`mission-need ${selectedNeeds.includes(need.id) ? "selected" : ""}`}
                onClick={() => toggleNeed(need.id)}
              >
                <span>{need.icon}</span>
                <strong>{need.title}</strong>
                <small>{need.amount} units</small>
                {selectedNeeds.includes(need.id) && <b>✓</b>}
              </button>
            ))}
          </div>

          <div className="mission-total">
            <span>Water planned</span>
            <strong>{selectedAmount} / {waterSupply} units</strong>
          </div>
          <div className="mission-meter">
            <div
              className={budgetIsEnough ? "meter-safe" : "meter-over"}
              style={{ width: `${Math.min(100, (selectedAmount / waterSupply) * 100)}%` }}
            />
          </div>

          <div className="mission-buttons">
            <button className="mission-check" onClick={() => setCheckedBudget(true)}>
              Check my water plan →
            </button>
            <button className="mission-reset" onClick={resetBudget}>
              ↻ Reset
            </button>
          </div>

          {checkedBudget && (
            <div className={`mission-feedback ${budgetIsEnough ? "success" : "warning"}`}>
              {budgetIsEnough
                ? "Your plan fits within the available water! Remember to use every drop carefully and make sure drinking water is safe."
                : "Your plan needs more water than you have. Reconsider which activities can be reduced or postponed. Keep drinking and cooking needs in mind."}
            </div>
          )}
        </div>
      </section>

      <section className="water-actions-section">
        <div className="dry-section-heading">
          <span className="dry-eyebrow">INTERACTIVE GAME · MISSION 2</span>
          <h3>Make every drop count!</h3>
          <p>
            Choose helpful actions for a family facing water shortage.
            See how each decision can make a difference.
          </p>
        </div>

        <div className="water-actions-grid">
          {waterChoices.map((choice) => (
            <button
              key={choice.id}
              className={`water-action-card ${waterChoicesMade.includes(choice.id) ? "chosen" : ""}`}
              onClick={() => chooseWaterAction(choice)}
            >
              <span>{choice.icon}</span>
              <strong>{choice.title}</strong>
              <small>{choice.description}</small>
              {waterChoicesMade.includes(choice.id) && <b>✓ Chosen</b>}
            </button>
          ))}
        </div>

        {showChoiceFeedback && (
          <div className="water-action-feedback">
            <span>{showChoiceFeedback.icon}</span>
            <div>
              <strong>{showChoiceFeedback.title}</strong>
              <p>{showChoiceFeedback.feedback}</p>
            </div>
          </div>
        )}

        <div className="water-score">
          <div>
            <strong>{totalMissionScore} points</strong>
            <small>Water-wise decisions</small>
          </div>
          <span>{waterChoicesMade.length}/4 actions explored</span>
          <button onClick={resetMission}>↻ Reset game</button>
        </div>
      </section>

      <section className="dry-migration-section">
        <div className="dry-section-heading">
          <span className="dry-eyebrow">THINK LIKE A PROBLEM SOLVER</span>
          <h3>When families have to move...</h3>
          <p>
            The textbook explains that when water is unavailable for a long
            time, families may need to leave their homes and move to places
            where water is available. Animals suffer too.
          </p>
        </div>

        <div className="migration-story">
          <div className="migration-art">
            <div className="migration-sun">☀️</div>
            <div className="migration-hills">⛰️ 🪨 ⛰️</div>
            <div className="migration-dry-land">🏠 🏺 🌾</div>
            <div className="migration-family">👨‍👩‍👧‍👦</div>
            <div className="migration-animal">🐄</div>
            <div className="migration-path">〰️ 〰️ 〰️ 〰️</div>
          </div>
          <div className="migration-question">
            <strong>Imagine this situation</strong>
            <p>
              A family and their animals are living in a place where water
              has been unavailable for a long time. What is the most helpful
              thing to understand?
            </p>
            <div className="migration-options">
              <button
                className={migrationChoice === "ignore" ? "selected" : ""}
                onClick={() => { setMigrationChoice("ignore"); setMigrationChecked(false); }}
              >
                <span>🙈</span> Only people need water.
              </button>
              <button
                className={migrationChoice === "move" ? "selected" : ""}
                onClick={() => { setMigrationChoice("move"); setMigrationChecked(false); }}
              >
                <span>🤝</span> People and animals both depend on water; families may need to move where water is available.
              </button>
              <button
                className={migrationChoice === "stay" ? "selected" : ""}
                onClick={() => { setMigrationChoice("stay"); setMigrationChecked(false); }}
              >
                <span>🏠</span> Water shortage does not affect where families live.
              </button>
            </div>
            <button
              className="migration-check"
              disabled={!migrationChoice}
              onClick={() => setMigrationChecked(true)}
            >
              Check my answer →
            </button>
            {migrationChecked && (
              <div className={`migration-feedback ${migrationChoice === "move" ? "correct" : "incorrect"}`}>
                {migrationChoice === "move"
                  ? "That's right! People and animals both need water. Long periods without water can force families to move to places where water is available."
                  : "Think again. Water is needed by both people and animals. A long-lasting shortage can affect homes and livelihoods."}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="dry-real-world-section">
        <div className="dry-section-heading">
          <span className="dry-eyebrow">DID YOU KNOW?</span>
          <h3>Two cities, two different water challenges</h3>
          <p>
            The textbook shares two examples that show how both too little
            water and too much water can affect people's lives.
          </p>
        </div>
        <div className="city-story-grid">
          <article className="city-story chennai-story">
            <div className="city-story-art">🚂 🏜️</div>
            <span className="city-year">2019 · CHENNAI</span>
            <h4>When reservoirs dried up</h4>
            <p>
              Chennai had to run special water trains from other districts
              because its reservoirs had dried up.
            </p>
            <span className="city-tag">Water shortage</span>
          </article>
          <article className="city-story bengaluru-story">
            <div className="city-story-art">🌧️ 🏙️</div>
            <span className="city-year">2022 · BENGALURU</span>
            <h4>When heavy rain caused floods</h4>
            <p>
              Heavy rains flooded homes and roads, showing how excess water
              can also affect daily life.
            </p>
            <span className="city-tag">Too much water</span>
          </article>
        </div>
      </section>

      <div className="dry-wally-row">
        <Wally mood="happy" label="Wally" interactive />
        <div className="dry-wally-bubble">
          "Water is precious! People, animals and plants all depend on it.
          Let's use it wisely and never waste it. 💧"
        </div>
      </div>

      <div className="dry-takeaway">
        <span>🌍</span>
        <div>
          <strong>Water is essential for every living being.</strong>
          <p>
            A long-lasting water shortage affects drinking, cooking, bathing,
            cleaning, people, animals and where families can live. The
            Godavari is a perennial river that flows throughout the year.
            Every drop matters!
          </p>
        </div>
      </div>
    </div>
  );
}
