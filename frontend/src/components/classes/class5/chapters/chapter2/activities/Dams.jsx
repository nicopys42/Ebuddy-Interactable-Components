
import React, { useState } from "react";
import Wally from "../../../components/Wally.jsx";
import "./Dams.css";

const benefits = [
  {
    id: "drinking",
    icon: "🚰",
    title: "Drinking water",
    description:
      "Stored water can be supplied to homes, schools and towns, even when rainfall is low.",
  },
  {
    id: "farming",
    icon: "🌾",
    title: "Growing crops",
    description:
      "Water can be released through canals to help farmers irrigate their fields.",
  },
  {
    id: "electricity",
    icon: "⚡",
    title: "Making electricity",
    description:
      "Moving water can turn turbines in a power station to generate electricity.",
  },
];

const challenges = [
  {
    icon: "🌳",
    title: "Forests may be flooded",
    description:
      "Land that was once covered with trees can go underwater.",
  },
  {
    icon: "🐾",
    title: "Animals lose habitats",
    description:
      "Animals living in the flooded area may lose their homes.",
  },
  {
    icon: "🏡",
    title: "People may have to move",
    description:
      "Families living in the area may need to leave their homes and settle elsewhere.",
  },
];

export default function Dams() {
  const [gateOpen, setGateOpen] = useState(35);
  const [activeTab, setActiveTab] = useState("benefits");
  const [showImpact, setShowImpact] = useState(false);
  const [visited, setVisited] = useState([]);

  const waterLevel = 35 + (100 - gateOpen) * 0.48;
  const downstreamFlow = gateOpen;

  const wallyMessage =
    gateOpen < 20
      ? "The gates are nearly closed! Water is collecting behind the dam."
      : gateOpen > 75
        ? "Look! The gates are open and more water is flowing downstream!"
        : "Try moving the gate control. Watch how the water changes!";

  function exploreBenefit(id) {
    setVisited((previous) =>
      previous.includes(id) ? previous : [...previous, id],
    );
  }

  return (
    <div className="dams-lesson">
      {/* INTRODUCTION */}
      <section className="dams-intro">
        <div>
          <span className="dams-eyebrow">LET'S EXPLORE · TOPIC 04</span>
          <h2>Can a giant wall change a river? 🏞️</h2>
          <p>
            Imagine a river flowing through a valley. What happens when
            people build a giant wall across its path? Let's find out!
          </p>
        </div>
        <div className="dams-intro-art" aria-hidden="true">
          <span>⛰️</span>
          <span>🌊</span>
          <span>🧱</span>
        </div>
      </section>

      {/* DAM SIMULATOR */}
      <section className="dam-simulator">
        <div className="dam-simulator-heading">
          <div>
            <span className="dams-eyebrow">INTERACTIVE EXPERIMENT</span>
            <h2>Become the dam controller!</h2>
            <p>Move the gate slider and observe what happens.</p>
          </div>
          <div className="dam-live-indicator">
            <span />
            LIVE SIMULATION
          </div>
        </div>

        <div className="dam-scene">
          <div className="dam-sky">
            <span className="dam-sun">☀️</span>
            <span className="dam-cloud cloud-one">☁️</span>
            <span className="dam-cloud cloud-two">☁️</span>
          </div>

          <div className="dam-mountains">
            <span className="dam-mountain mountain-one" />
            <span className="dam-mountain mountain-two" />
            <span className="dam-mountain mountain-three" />
          </div>

          <div className="dam-hill dam-left-hill" />
          <div className="dam-hill dam-right-hill" />

          {/* Reservoir water */}
          <div
            className="dam-reservoir"
            style={{ height: `${waterLevel}%` }}
          >
            <div className="dam-water-shimmer" />
            <span className="reservoir-label">RESERVOIR</span>
            <span className="reservoir-wave wave-one">〰</span>
            <span className="reservoir-wave wave-two">〰</span>
            <span className="reservoir-wave wave-three">〰</span>
          </div>

          {/* Dam structure */}
          <div className="dam-wall">
            <div className="dam-wall-top" />
            <div className="dam-gate">
              <div className="dam-gate-opening">
                <div
                  className="dam-gate-panel"
                  style={{ height: `${100 - gateOpen}%` }}
                />
                <div className="dam-outflow">
                  <span className="outflow-stream stream-one" />
                  <span className="outflow-stream stream-two" />
                  <span className="outflow-stream stream-three" />
                </div>
              </div>
            </div>
            <div className="dam-wall-shading" />
          </div>

          {/* Downstream river */}
          <div className="dam-downstream">
            <div
              className="downstream-water"
              style={{
                height: `${Math.max(12, downstreamFlow * 0.58)}px`,
                opacity: 0.45 + downstreamFlow / 180,
              }}
            />
            <div className="downstream-current">
              <span>〰</span>
              <span>〰</span>
              <span>〰</span>
              <span>〰</span>
            </div>
            <span className="downstream-label">RIVER CONTINUES</span>
          </div>

          <div className="dam-scene-label reservoir-scene-label">
            <span>💧</span> Water stored behind the dam
          </div>
          <div className="dam-scene-label downstream-scene-label">
            <span>🌊</span> Water flowing out
          </div>

          <div className="dam-scene-wally">
            <Wally
              mood={gateOpen > 75 ? "excited" : "happy"}
              label="Wally"
            />
          </div>
        </div>

        {/* Gate controls */}
        <div className="dam-controls">
          <div className="dam-control-top">
            <div>
              <span className="dam-control-label">DAM GATE CONTROL</span>
              <strong>{gateOpen}% open</strong>
            </div>
            <button
              className="dam-reset-button"
              onClick={() => setGateOpen(35)}
            >
              ↺ Reset
            </button>
          </div>

          <input
            className="dam-gate-slider"
            type="range"
            min="0"
            max="100"
            step="5"
            value={gateOpen}
            onChange={(event) => setGateOpen(Number(event.target.value))}
            aria-label="Dam gate opening"
          />

          <div className="dam-slider-labels">
            <span>🔒 Closed</span>
            <span>🚪 Fully open</span>
          </div>

          <div className="dam-observation">
            <span className="observation-icon">💡</span>
            <p>{wallyMessage}</p>
          </div>

          <div className="dam-meter-grid">
            <div className="dam-meter">
              <span>Reservoir level</span>
              <strong>
                {waterLevel > 75
                  ? "High"
                  : waterLevel > 45
                    ? "Medium"
                    : "Low"}
              </strong>
              <div className="dam-meter-track">
                <div
                  className="dam-meter-fill reservoir-meter-fill"
                  style={{ width: `${waterLevel}%` }}
                />
              </div>
            </div>

            <div className="dam-meter">
              <span>Downstream flow</span>
              <strong>
                {gateOpen > 70
                  ? "Strong"
                  : gateOpen > 30
                    ? "Moderate"
                    : "Slow"}
              </strong>
              <div className="dam-meter-track">
                <div
                  className="dam-meter-fill flow-meter-fill"
                  style={{ width: `${gateOpen}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT IS A DAM? */}
      <section className="dams-explanation">
        <span className="dams-eyebrow">UNDERSTAND THE IDEA</span>
        <h2>So, what exactly is a dam?</h2>
        <div className="dam-definition">
          <div className="dam-definition-icon">🧱</div>
          <div>
            <p>
              A <strong>dam</strong> is like a giant wall built across a
              river. It blocks the river's flow and stores water in a
              large water body called a <strong>reservoir</strong>.
            </p>
          </div>
        </div>
        <div className="dam-word-pair">
          <div>
            <span>🏞️</span>
            <strong>Dam</strong>
            <small>The wall that holds back water</small>
          </div>
          <div>
            <span>💧</span>
            <strong>Reservoir</strong>
            <small>The large water body formed behind it</small>
          </div>
        </div>
      </section>

      {/* BENEFITS AND CHALLENGES */}
      <section className="dam-impact-section">
        <span className="dams-eyebrow">LOOK AT BOTH SIDES</span>
        <h2>Are dams helpful?</h2>
        <p>
          Dams can help many people, but building one can also affect
          nature and communities.
        </p>

        <div className="dam-impact-tabs">
          <button
            className={activeTab === "benefits" ? "active" : ""}
            onClick={() => setActiveTab("benefits")}
          >
            <span>✨</span> How dams help
          </button>
          <button
            className={activeTab === "challenges" ? "active" : ""}
            onClick={() => setActiveTab("challenges")}
          >
            <span>🌱</span> What can change
          </button>
        </div>

        <div className="dam-impact-grid">
          {activeTab === "benefits"
            ? benefits.map((item) => (
                <button
                  className={`dam-impact-card ${
                    visited.includes(item.id) ? "explored" : ""
                  }`}
                  key={item.id}
                  onClick={() => exploreBenefit(item.id)}
                >
                  <span className="dam-impact-icon">{item.icon}</span>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                  <small>
                    {visited.includes(item.id)
                      ? "✓ Explored"
                      : "Tap to explore"}
                  </small>
                </button>
              ))
            : challenges.map((item) => (
                <div className="dam-impact-card challenge-card" key={item.title}>
                  <span className="dam-impact-icon">{item.icon}</span>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </div>
              ))}
        </div>
      </section>

      {/* THINK AND RESPOND */}
      <section className="dam-thinking">
        <div className="dam-thinking-art">🤔</div>
        <div className="dam-thinking-content">
          <span className="dams-eyebrow">THINK LIKE A PROBLEM SOLVER</span>
          <h2>Imagine a village near a river...</h2>
          <p>
            A dam is going to be built nearby. The reservoir may cover
            some homes and forests. What should people do?
          </p>

          <button
            className="dam-reveal-button"
            onClick={() => setShowImpact((previous) => !previous)}
          >
            {showImpact ? "Hide suggestions" : "Explore possible solutions"}
            <span>{showImpact ? "↑" : "↓"}</span>
          </button>

          {showImpact && (
            <div className="dam-solutions">
              <p>Some things people can plan for:</p>
              <ul>
                <li>Help families move safely to suitable new homes.</li>
                <li>Plan ways to protect animals and their habitats.</li>
                <li>Listen to the people who live in the affected area.</li>
                <li>Plan carefully before building the dam.</li>
              </ul>
            </div>
          )}
        </div>
      </section>

      <div className="dams-finish">
        <span>🌊</span>
        <p>
          A dam stores water, but every change to a river affects the
          land and the lives around it. We must think about both!
        </p>
      </div>
    </div>
  );
}
