//topic 2 of chapter2

import React, { useState } from "react";
import RiverWally from "../components/RiverWally.jsx";
import "./LifeIHold.css";

const wildlife = [
  {
    id: "tiger",
    name: "Tiger",
    emoji: "🐅",
    description:
      "Tigers live in forest habitats around the river. Forests provide shelter and support wildlife.",
  },
  {
    id: "deer",
    name: "Barking Deer",
    emoji: "🦌",
    description:
      "The barking deer is one of the animals found in the forests along the Godavari.",
  },
  {
    id: "gecko",
    name: "Indian Golden Gecko",
    emoji: "🦎",
    description:
      "The Indian golden gecko is another fascinating animal found in this rich forest habitat.",
  },
  {
    id: "tree",
    name: "Red Sandalwood",
    emoji: "🌳",
    description:
      "Red sandalwood trees are among the plants found in the forests through which the Godavari flows.",
  },
];

export default function LifeIHold() {
  const [selectedDeltaPart, setSelectedDeltaPart] = useState("river");
  const [season, setSeason] = useState("summer");
  const [riverType, setRiverType] = useState("perennial");
  const [selectedWildlife, setSelectedWildlife] = useState(null);
  const [showDeltaFact, setShowDeltaFact] = useState(false);

  return (
    <div className="life-hold-container">
      <RiverWally
        message={{
          id: "life-hold",
          message:
            "My river journey supports so many wonderful lives! Come and meet them.",
          mood: "happy",
        }}
      />

      {/* SECTION 1: PERENNIAL AND SEASONAL RIVERS */}
      <section className="life-section river-types-section">
        <span className="life-eyebrow">DISCOVER MY FLOW</span>
        <h2>Do all rivers flow throughout the year?</h2>
        <p>
          Let's travel through different seasons and observe how the water level
          of rivers changes!
        </p>

        {/* River type selector */}
        <div className="river-type-tabs">
          <button
            className={riverType === "perennial" ? "active" : ""}
            onClick={() => {
              setRiverType("perennial");
              setSeason("summer");
            }}
          >
            🌊 Perennial River
          </button>

          <button
            className={riverType === "seasonal" ? "active" : ""}
            onClick={() => {
              setRiverType("seasonal");
              setSeason("summer");
            }}
          >
            🌧️ Seasonal River
          </button>
        </div>

        {/* Season selector */}
        <div className="season-selector">
          <span>CHANGE THE SEASON</span>

          <div className="season-buttons">
            <button
              className={season === "summer" ? "active" : ""}
              onClick={() => setSeason("summer")}
            >
              ☀️ Summer
            </button>

            <button
              className={season === "rainy" ? "active" : ""}
              onClick={() => setSeason("rainy")}
            >
              🌧️ Rainy Season
            </button>

            <button
              className={season === "after-rain" ? "active" : ""}
              onClick={() => setSeason("after-rain")}
            >
              🌤️ After Rains
            </button>
          </div>
        </div>

        {/* Animated landscape */}
        <div className={`river-simulator ${riverType} ${season}`}>
          <div className="simulator-sky">
            <div className="simulator-sun">☀️</div>
            <div className="simulator-cloud cloud-one">☁️</div>
            <div className="simulator-cloud cloud-two">☁️</div>

            {season === "rainy" && (
              <div className="simulator-rain">
                {Array.from({ length: 22 }, (_, i) => (
                  <span key={i} style={{ "--drop-index": i }}>
                    💧
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="simulator-mountains">
            <div className="simulator-mountain mountain-one" />
            <div className="simulator-mountain mountain-two" />
          </div>

          <div className="simulator-hills">
            <div className="simulator-tree tree-one">🌳</div>
            <div className="simulator-tree tree-two">🌲</div>
          </div>

          <div className="simulator-riverbed">
            <div className="simulator-water">
              <div className="water-ripple ripple-one" />
              <div className="water-ripple ripple-two" />
              <div className="water-ripple ripple-three" />
            </div>

            {riverType === "seasonal" && season === "summer" && (
              <div className="dry-river-message">
                <span>🌱</span>
                <strong>Very little water!</strong>
              </div>
            )}
          </div>

          <div className="simulator-season-label">
            {season === "summer" && "Hot summer"}
            {season === "rainy" && "Rain fills the river"}
            {season === "after-rain" && "After the rains"}
          </div>
        </div>

        {/* Explanation changes with the simulation */}
        <div className="season-learning-panel" key={`${riverType}-${season}`}>
          <span className="season-learning-icon">
            {riverType === "perennial" ? "🌊" : "🌧️"}
          </span>

          <div>
            <span className="life-eyebrow">
              {riverType === "perennial" ? "PERENNIAL RIVER" : "SEASONAL RIVER"}
            </span>

            <h3>
              {riverType === "perennial"
                ? season === "rainy"
                  ? "The river gets fuller!"
                  : season === "summer"
                    ? "The river keeps flowing!"
                    : "The river is still flowing!"
                : season === "rainy"
                  ? "The river comes alive!"
                  : season === "summer"
                    ? "The river may dry up!"
                    : "The water begins to reduce!"}
            </h3>

            <p>
              {riverType === "perennial"
                ? season === "rainy"
                  ? "Rain adds more water, so the river's water level can rise. It continues to flow."
                  : season === "summer"
                    ? "Even during the hot summer, a perennial river continues to flow throughout the year. The Godavari is a perennial river."
                    : "Even after the rainy season, the river continues to flow. It does not completely dry up."
                : season === "rainy"
                  ? "Rainwater fills the river. It flows with much more water during the rainy season."
                  : season === "summer"
                    ? "With little rainfall, the river may have very little water or dry up in some stretches."
                    : "When the rains stop, the water level decreases. The river's flow may become very slow or stop."}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: WILDLIFE */}
      <section className="life-section wildlife-section">
        <span className="life-eyebrow">MEET MY FOREST FRIENDS</span>
        <h2>A forest full of life! 🌳</h2>
        <p>
          The forests around the Godavari are home to many animals and plants.
          Select a friend to learn more!
        </p>

        <div className="wildlife-grid">
          {wildlife.map((item) => (
            <button
              key={item.id}
              className={`wildlife-card ${
                selectedWildlife === item.id ? "selected" : ""
              }`}
              onClick={() =>
                setSelectedWildlife(
                  selectedWildlife === item.id ? null : item.id,
                )
              }
            >
              <span className="wildlife-emoji">{item.emoji}</span>
              <strong>{item.name}</strong>
              <small>Tap to discover</small>
            </button>
          ))}
        </div>

        {selectedWildlife && (
          <div className="wildlife-discovery">
            <span>✨ DID YOU KNOW?</span>
            <h3>
              {wildlife.find((item) => item.id === selectedWildlife).name}
            </h3>
            <p>
              {
                wildlife.find((item) => item.id === selectedWildlife)
                  .description
              }
            </p>
          </div>
        )}
      </section>

      {/* SECTION 3: DELTA FORMATION */}
      <section className="life-section delta-section">
        <span className="life-eyebrow">THE END OF MY JOURNEY</span>
        <h3>What is a delta?</h3>
        <p>
          Imagine one big river spreading out like the branches of a tree! Near
          the sea, the river divides into smaller channels called
          <strong> distributaries</strong>. It deposits tiny pieces of soil and
          sand called sediments. Over time, these materials help form a
          fan-shaped area of land called a <strong>delta</strong>.
        </p>

        <div className="delta-step-controls">
          {[
            { id: "river", number: "01", label: "River flows", icon: "🏞️" },
            {
              id: "branches",
              number: "02",
              label: "River divides",
              icon: "〰️",
            },
            { id: "delta", number: "03", label: "Delta forms", icon: "🌿" },
          ].map((step) => (
            <button
              key={step.id}
              className={selectedDeltaPart === step.id ? "active" : ""}
              onClick={() => setSelectedDeltaPart(step.id)}
            >
              <span>{step.icon}</span>
              <small>STEP {step.number}</small>
              <strong>{step.label}</strong>
            </button>
          ))}
        </div>

        {/* Animated delta landscape */}
        <div className={`delta-model delta-${selectedDeltaPart}`}>
          <div className="delta-model-sky">
            <span className="delta-model-sun">☀️</span>
            <span className="delta-model-cloud">☁️</span>
          </div>

          <div className="delta-model-land">
            {/* Background hills */}
            <div className="delta-model-hill hill-left" />
            <div className="delta-model-hill hill-right" />

            {/* Fan-shaped land formed by deposited sediment */}
            <div className="delta-sediment-fan">
              {Array.from({ length: 28 }, (_, i) => (
                <span
                  key={i}
                  className="delta-sediment"
                  style={{
                    "--i": i,
                    "--x": `${12 + ((i * 37) % 76)}%`,
                    "--y": `${35 + ((i * 23) % 55)}%`,
                  }}
                />
              ))}
            </div>

            {/* River and its branching channels */}
            <svg
              className="delta-river-system"
              viewBox="0 0 1000 300"
              preserveAspectRatio="none"
              aria-label="A river splitting into smaller channels to form a delta"
            >
              {/* Main river */}
              <path
                className="delta-river-main"
                d="M500 -20 C500 35 500 75 500 112"
              />

              {/* Branches */}
              <g className="delta-river-branches">
                <path d="M500 112 C450 145 355 150 245 260" />
                <path d="M500 112 C460 165 430 205 400 275" />
                <path d="M500 112 C500 165 500 210 500 280" />
                <path d="M500 112 C550 165 570 205 600 275" />
                <path d="M500 112 C555 145 650 150 755 260" />
                <path d="M245 260 C195 270 155 280 110 300" />
                <path d="M755 260 C805 270 845 280 890 300" />
              </g>
            </svg>

            {/* Explanation labels */}
            <div className="delta-visual-label label-mouth">River mouth</div>
            <div className="delta-visual-label label-distributaries">
              Smaller channels
            </div>
            <div className="delta-visual-label label-sediment">
              Deposited sediments
            </div>

            {/* Mangroves and wildlife */}
            <div className="delta-green-patch patch-one">🌳</div>
            <div className="delta-green-patch patch-two">🌿</div>
            <div className="delta-green-patch patch-three">🌳</div>

            <div className="delta-creature creature-one">🦩</div>
            <div className="delta-creature creature-two">🐢</div>
            <div className="delta-creature creature-three">🐟</div>
          </div>

          <div className="delta-model-sea">
            <span className="delta-sea-wave wave-one">〰️</span>
            <span className="delta-sea-wave wave-two">〰️</span>
            <span className="delta-sea-wave wave-three">〰️</span>
            <strong>🌊 BAY OF BENGAL</strong>
            <small>Salty sea water</small>
          </div>

          <div className="delta-model-label label-river">River</div>
          <div className="delta-model-label label-branches">
            Smaller streams
          </div>
          <div className="delta-model-label label-delta">Delta</div>
        </div>

        {/* Explanation */}
        <div className="delta-explanation" key={selectedDeltaPart}>
          {selectedDeltaPart === "river" && (
            <>
              <span>🏞️ STEP 1 · THE JOURNEY</span>
              <h3>The river approaches the sea</h3>
              <p>
                The Godavari carries freshwater across the land. As it reaches
                the coast, it begins spreading out.
              </p>
            </>
          )}

          {selectedDeltaPart === "branches" && (
            <>
              <span>〰️ STEP 2 · THE RIVER DIVIDES</span>
              <h3>One river becomes many streams!</h3>
              <p>
                Near the sea, the river splits into many smaller streams. These
                smaller channels are called
                <strong> distributaries</strong>.
              </p>
            </>
          )}

          {selectedDeltaPart === "delta" && (
            <>
              <span>🌿 STEP 3 · THE DELTA</span>
              <h3>A new landform takes shape!</h3>
              <p>
                The smaller streams spread out and form a<strong> delta</strong>
                . Near the Coringa Mangrove Forests, the Godavari's freshwater
                meets the salty sea.
              </p>
            </>
          )}
        </div>

        <div className="delta-discovery-tip">
          <span>💡</span>
          <p>
            <strong>Remember:</strong> A delta forms where a river spreads into
            smaller streams near its mouth.
          </p>
        </div>

        <button
          className="delta-discover-button"
          onClick={() => setShowDeltaFact(!showDeltaFact)}
        >
          {showDeltaFact ? "Hide discovery" : "Explore Coringa Mangroves 🌳"}
        </button>

        {showDeltaFact && (
          <div className="delta-discovery">
            <h3>🌱 Coringa Mangrove Forests</h3>
            <p>
              The Coringa Mangrove Forests are near the Godavari delta.
              Mangroves grow in coastal areas where freshwater and salty
              seawater meet. This habitat supports many forms of life.
            </p>
            <div className="delta-mangrove-wildlife">
              <span>🌳 Mangroves</span>
              <span>🦩 Birds</span>
              <span>🐢 Turtles</span>
              <span>🐟 Fish</span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
