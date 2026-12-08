
import React, { useState } from "react";
import { RotateCcw, Check, ArrowRight } from "lucide-react";
import "./FoodChainActivity.css";

const ROLES = [
  { id: "small-fish", name: "Small fish", emoji: "🐟" },
  { id: "big-fish", name: "Big fish", emoji: "🐠" },
  { id: "frog", name: "Frog", emoji: "🐸" },
  { id: "bird", name: "Bird", emoji: "🪿" },
  { id: "human", name: "Human", emoji: "🧒" },
  { id: "crocodile", name: "Crocodile", emoji: "🐊" },
  { id: "otter", name: "Otter", emoji: "🦦" },
];

export default function FoodChainActivity() {
  const [selected, setSelected] = useState([]);
  const [connections, setConnections] = useState([]);
  const [reflection, setReflection] = useState(false);

  function chooseRole(id) {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function addConnection() {
    if (selected.length !== 2) return;

    const [first, second] = selected;

    setConnections((previous) => [
      ...previous,
      {
        id: `${first}-${second}-${previous.length}`,
        first,
        second,
      },
    ]);

    setSelected([]);
  }

  function resetGame() {
    setSelected([]);
    setConnections([]);
    setReflection(false);
  }

  function getRole(id) {
    return ROLES.find((role) => role.id === id);
  }

  return (
    <div className="fc-activity">
      <div className="fc-heading">
        <span className="fc-kicker">TEXTBOOK ACTIVITY 10</span>
        <h2>Who Eats Whom?</h2>
        <p>A River Food Chain Game</p>
      </div>

      <div className="fc-instructions">
        <span className="fc-instruction-icon">🧵</span>
        <div>
          <strong>Let's build a food web!</strong>
          <p>
            Imagine that each of us is a living being in a river.
            Think about what we eat and who eats us. Connect the
            living beings that depend on one another for food.
          </p>
        </div>
      </div>

      <div className="fc-step-heading">
        <div>
          <span className="fc-kicker">STEP 1</span>
          <h3>Choose your living beings</h3>
        </div>
        <span className="fc-counter">
          {selected.length} / 2 selected
        </span>
      </div>

      <div className="fc-role-grid">
        {ROLES.map((role) => (
          <button
            key={role.id}
            className={`fc-role-card ${
              selected.includes(role.id) ? "selected" : ""
            }`}
            onClick={() => chooseRole(role.id)}
          >
            <span className="fc-role-emoji">{role.emoji}</span>
            <strong>{role.name}</strong>
            {selected.includes(role.id) && (
              <span className="fc-selected-check">
                <Check size={14} />
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="fc-connect-area">
        <div>
          <span className="fc-kicker">STEP 2</span>
          <h3>Connect two living beings</h3>
          <p>
            Select two roles and discuss how they may depend
            on each other for food.
          </p>
        </div>

        <button
          className="fc-connect-button"
          disabled={selected.length !== 2}
          onClick={addConnection}
        >
          Connect them <ArrowRight size={16} />
        </button>
      </div>

      <div className="fc-web-board">
        <div className="fc-web-title">
          <span>🕸️</span>
          <strong>Our River Food Web</strong>
        </div>

        {connections.length === 0 ? (
          <div className="fc-empty">
            <span>🧵</span>
            <p>
              Your food web will appear here.
              Select two living beings to begin!
            </p>
          </div>
        ) : (
          <div className="fc-connections">
            {connections.map((connection) => {
              const first = getRole(connection.first);
              const second = getRole(connection.second);

              return (
                <div className="fc-connection" key={connection.id}>
                  <div className="fc-connection-role">
                    <span>{first.emoji}</span>
                    <strong>{first.name}</strong>
                  </div>

                  <div className="fc-string">
                    <span>depends on</span>
                  </div>

                  <div className="fc-connection-role">
                    <span>{second.emoji}</span>
                    <strong>{second.name}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="fc-discussion">
        <span>🤔</span>
        <div>
          <strong>Think and discuss!</strong>
          <p>
            What would happen if all the fish disappeared?
            How would this affect the other living beings
            that depend on them for food?
          </p>
          <button onClick={() => setReflection(!reflection)}>
            {reflection ? "Hide reflection" : "Explore the question"}
          </button>

          {reflection && (
            <div className="fc-reflection-answer">
              If all the fish disappeared, animals and people
              that depend on fish for food could be affected.
              This shows how living beings depend on one another.
            </div>
          )}
        </div>
      </div>

      <div className="fc-bottom">
        <button className="fc-reset" onClick={resetGame}>
          <RotateCcw size={15} /> Start again
        </button>
        <span>{connections.length} connections made</span>
      </div>
    </div>
  );
}
