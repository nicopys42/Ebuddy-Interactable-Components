
import React, { useState } from "react";
import Wally from "../../../components/Wally.jsx";
import "./RiverFloods.css";

const problems = [
  { id: "dirty", label: "Dirty water", icon: "💧", effects: ["drinking", "health"] },
  { id: "roads", label: "Broken roads", icon: "🛣️", effects: ["travel"] },
  { id: "crops", label: "Lost crops", icon: "🌾", effects: ["food"] },
  { id: "power", label: "No electricity", icon: "💡", effects: ["electricity"] },
  { id: "disease", label: "Spread of diseases", icon: "🦠", effects: ["health"] },
  { id: "homes", label: "Damaged homes", icon: "🏠", effects: ["shelter"] },
  { id: "schools", label: "Schools shut", icon: "🏫", effects: ["learning"] },
];

const effects = [
  { id: "shelter", label: "Shelter for people", icon: "🏡" },
  { id: "drinking", label: "Safe drinking water", icon: "🚰" },
  { id: "learning", label: "Learning", icon: "📚" },
  { id: "travel", label: "Travel and transport", icon: "🚌" },
  { id: "electricity", label: "Lights, fans and phones", icon: "🔌" },
  { id: "health", label: "People's health", icon: "❤️" },
  { id: "food", label: "Food supply", icon: "🍚" },
];

const safetyStages = [
  {
    id: "before",
    title: "Before a flood",
    icon: "🎒",
    color: "before",
    tips: [
      { icon: "📻", title: "Stay informed", text: "Follow local news and official weather updates." },
      { icon: "🎒", title: "Prepare an emergency bag", text: "Keep food, medicines and a flashlight ready." },
      { icon: "🗺️", title: "Know safe routes", text: "Learn evacuation routes and where to go for safety." },
      { icon: "🪜", title: "Keep useful items ready", text: "Keep useful items such as sandbags, a ladder and a rope at home in flood-prone areas." },
      { icon: "🐄", title: "Prepare for animals", text: "Know how to move cattle and pets to safer places." },
      { icon: "🚶", title: "Leave early", text: "Move to a safer place before flooding begins when advised." },
    ],
  },
  {
    id: "during",
    title: "During a flood",
    icon: "🌧️",
    color: "during",
    tips: [
      { icon: "⚡", title: "Stay away from electricity", text: "Disconnect electricity and gas only if it is safe to do so." },
      { icon: "🚫", title: "Avoid floodwater", text: "Do not walk or drive through floodwater." },
      { icon: "🏔️", title: "Move to higher ground", text: "Go to a safer, higher place." },
      { icon: "📢", title: "Follow evacuation orders", text: "Listen to local authorities and emergency teams." },
      { icon: "🐕", title: "Keep animals safe", text: "Move cattle and other animals to a safer place if possible." },
    ],
  },
  {
    id: "after",
    title: "After a flood",
    icon: "🌤️",
    color: "after",
    tips: [
      { icon: "💧", title: "Avoid floodwater", text: "Do not touch or swim in floodwater." },
      { icon: "⚠️", title: "Stay away from power lines", text: "Never touch fallen or damaged electrical wires." },
      { icon: "🏠", title: "Wait for safety clearance", text: "Do not return home until authorities say it is safe." },
      { icon: "📞", title: "Contact your family", text: "Let your family know you are safe." },
      { icon: "🧼", title: "Clean carefully", text: "Clean and disinfect surfaces and items after returning home safely." },
    ],
  },
];

export default function RiverFloods() {
  const [rainfall, setRainfall] = useState(20);
  const [activeProblem, setActiveProblem] = useState(null);
  const [activeActivity, setActiveActivity] = useState(null);
  const [selectedProblem, setSelectedProblem] = useState("dirty");
  const [matches, setMatches] = useState({});
  const [checkedMatches, setCheckedMatches] = useState(false);
  const [safetyStage, setSafetyStage] = useState("before");
  const [completedTips, setCompletedTips] = useState([]);
  const [rescueChoice, setRescueChoice] = useState(null);
  const [rescueChecked, setRescueChecked] = useState(false);

  const floodLevel = Math.min(78, 12 + rainfall * 0.66);
  const isFlooding = rainfall >= 65;

  const currentProblem = problems.find((item) => item.id === activeProblem);
  const currentStage = safetyStages.find((stage) => stage.id === safetyStage);

  const toggleMatch = (effectId) => {
    setMatches((old) => {
      const current = old[selectedProblem] || [];
      const updated = current.includes(effectId)
        ? current.filter((id) => id !== effectId)
        : [...current, effectId];
      return { ...old, [selectedProblem]: updated };
    });
    setCheckedMatches(false);
  };

  const checkMatches = () => setCheckedMatches(true);

  const correctMatchCount = problems.reduce((total, problem) => {
    const selected = matches[problem.id] || [];
    const correct = problem.effects;
    const exact = selected.length === correct.length &&
      correct.every((id) => selected.includes(id));
    return total + (exact ? 1 : 0);
  }, 0);

  const toggleTip = (tipTitle) => {
    setCompletedTips((old) =>
      old.includes(tipTitle)
        ? old.filter((item) => item !== tipTitle)
        : [...old, tipTitle]
    );
  };

  const closeActivity = () => setActiveActivity(null);

  return (
    <div className="flood-lesson">
      <header className="flood-hero">
        <div className="flood-hero-copy">
          <span className="flood-kicker">TOPIC 6 · UNDERSTAND THE POWER OF NATURE</span>
          <h2>When a River Floods</h2>
          <p>
            A river usually flows gently. But when too much rain falls,
            it can grow bigger, faster and deeper. Let's discover what happens.
          </p>
          <div className="flood-hero-tag">
            <span>🌧️</span> Explore · Understand · Stay Safe
          </div>
        </div>
        <div className="flood-hero-art" aria-hidden="true">
          <span className="hero-cloud">🌧️</span>
          <span className="hero-house">🏠</span>
          <span className="hero-water">🌊</span>
          <span className="hero-tree">🌳</span>
        </div>
      </header>

      <div className="flood-activity-bar">
        <div className="flood-activity-heading">
          <span>📘</span>
          <div>
            <strong>Textbook Activities</strong>
            <small>Open an activity to explore and practise</small>
          </div>
        </div>
        <div className="flood-activity-buttons">
          <button onClick={() => setActiveActivity(5)}>
            <span>🧩</span> Activity 5 · Match the Columns
          </button>
          <button onClick={() => setActiveActivity(6)}>
            <span>🛟</span> Activity 6 · Flood Safety Tips
          </button>
        </div>
      </div>

      <section className="flood-simulator-section">
        <div className="flood-section-heading">
          <span className="flood-eyebrow">INTERACTIVE RIVER SIMULATOR</span>
          <h3>Watch the river rise!</h3>
          <p>Change the rainfall and see how the river responds.</p>
        </div>

        <div className="flood-simulator">
          <div
            className={`flood-landscape ${isFlooding ? "high-flood" : ""}`}
            style={{ "--flood-level": `${floodLevel}%` }}
          >
            <div className="flood-sky">
              <span className="flood-sun">☀️</span>
              <span className="rain-cloud cloud-left">🌧️</span>
              <span className="rain-cloud cloud-right">🌧️</span>
              {rainfall >= 40 && <div className="rainfall-streaks" />}
            </div>

            <div className="flood-hill hill-left" />
            <div className="flood-hill hill-right" />

            <div className="flood-village">
              <span className="flood-house house-left">🏠</span>
              <span className="flood-house house-middle">🏡</span>
              <span className="flood-house house-right">🏠</span>
              <span className="flood-village-tree">🌳</span>
              <span className="flood-field">🌾 🌱 🌾</span>
            </div>

            <div className="flood-river-bed">
              <div className="river-normal-bank" />
              <div className="river-water">
                <div className="flood-wave wave-one" />
                <div className="flood-wave wave-two" />
                <span className="flood-fish">🐟</span>
                <span className="flood-floating-leaf">🍃</span>
              </div>
            </div>

            <div className="flood-water-overlay">
              <div className="flood-water-wave" />
              {isFlooding && (
                <>
                  <span className="flood-debris debris-one">🍂</span>
                  <span className="flood-debris debris-two">🪵</span>
                </>
              )}
            </div>

            <div className="flood-level-label">
              {rainfall < 35 ? "Gentle river" : rainfall < 65 ? "River rising" : "Flood warning"}
            </div>

            {isFlooding && (
              <div className="flood-warning">
                <span>⚠️</span> The river is overflowing!
              </div>
            )}
          </div>

          <div className="rainfall-control">
            <div className="rainfall-control-heading">
              <div>
                <span>🌧️</span>
                <strong>How much rain is falling?</strong>
              </div>
              <strong className="rainfall-value">{rainfall}%</strong>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={rainfall}
              onChange={(event) => setRainfall(Number(event.target.value))}
              className="rainfall-slider"
              aria-label="Rainfall intensity"
            />
            <div className="rainfall-scale">
              <span>Little rain</span>
              <span>Heavy rain</span>
              <span>Very heavy rain</span>
            </div>
            <div className={`river-status ${isFlooding ? "danger-status" : rainfall >= 35 ? "rising-status" : "calm-status"}`}>
              {rainfall < 35
                ? "The river is flowing gently within its banks."
                : rainfall < 65
                ? "The river is getting deeper and faster. Keep watching!"
                : "The river has overflowed its banks and nearby areas are flooding!"}
            </div>
          </div>
        </div>

        <div className="flood-explanation">
          <div className="flood-explanation-icon">🌧️</div>
          <div>
            <strong>Why does a river flood?</strong>
            <p>
              When too much rain falls, water rushes into the river.
              The river becomes faster, deeper and bigger. When it cannot
              hold all the water within its banks, it overflows and floods
              nearby land, houses, fields and roads.
            </p>
          </div>
        </div>
      </section>

      <section className="flood-impact-section">
        <div className="flood-section-heading">
          <span className="flood-eyebrow">WHEN WATER SPREADS</span>
          <h3>What can a flood affect?</h3>
          <p>Tap each scene to discover how floods can change everyday life.</p>
        </div>

        <div className="flood-impact-grid">
          {[
            { id: "homes", icon: "🏠", title: "Homes", text: "Houses can be damaged and families may need to move to safer places." },
            { id: "fields", icon: "🌾", title: "Fields and crops", text: "Floodwater can damage crops and affect the food supply." },
            { id: "roads", icon: "🛣️", title: "Roads", text: "Broken or flooded roads can make travel difficult." },
            { id: "health", icon: "💧", title: "Health", text: "Dirty water and spread of diseases can affect people's health." },
            { id: "school", icon: "🏫", title: "Schools", text: "Schools may shut, interrupting children's learning." },
            { id: "power", icon: "💡", title: "Electricity", text: "Power supply may be disrupted, affecting lights, fans and phones." },
          ].map((item) => (
            <button
              key={item.id}
              className={`flood-impact-card ${activeProblem === item.id ? "active" : ""}`}
              onClick={() => setActiveProblem(activeProblem === item.id ? null : item.id)}
            >
              <span className="impact-card-icon">{item.icon}</span>
              <strong>{item.title}</strong>
              <span className="impact-card-arrow">↗</span>
              {activeProblem === item.id && <p>{item.text}</p>}
            </button>
          ))}
        </div>
      </section>

      <section className="flood-trees-section">
        <div className="flood-section-heading">
          <span className="flood-eyebrow">NATURE HELPS US</span>
          <h3>Why are trees important during heavy rain?</h3>
          <p>Compare what happens when rain falls on land with trees and land without trees.</p>
        </div>
        <div className="tree-comparison">
          <div className="tree-scene forest-scene">
            <div className="tree-scene-title">🌳 Land with trees</div>
            <div className="tree-illustration">🌳 🌲 🌳 🌲</div>
            <div className="tree-rain">💧 💧 💧</div>
            <div className="tree-soil">
              <span>↓</span><span>↓</span><span>↓</span>
            </div>
            <p>Trees slow down rainwater and help the soil soak up water.</p>
            <span className="tree-result">More water soaks into the soil</span>
          </div>
          <div className="tree-scene bare-scene">
            <div className="tree-scene-title">🪵 Land without trees</div>
            <div className="tree-illustration">🪨 🌱 🪨</div>
            <div className="tree-rain">💧 💧 💧</div>
            <div className="runoff-arrows">↘ ↘ ↘ ↘</div>
            <p>Without trees, water runs off the land faster and can cause flooding.</p>
            <span className="tree-result">More water flows over the land</span>
          </div>
        </div>
      </section>

      <section className="flood-rescue-section">
        <div className="flood-section-heading">
          <span className="flood-eyebrow">YOUR MISSION</span>
          <h3>Help a family make a safe decision</h3>
          <p>Imagine heavy rain is falling and the river is overflowing near a village.</p>
        </div>
        <div className="rescue-card">
          <div className="rescue-story">
            <span className="rescue-illustration">🏠 🌧️ 🌊</span>
            <div>
              <strong>The river is rising!</strong>
              <p>A family receives an evacuation warning. What should they do?</p>
            </div>
          </div>
          <div className="rescue-options">
            {[
              { id: "high", icon: "🏔️", label: "Move to higher ground and follow evacuation instructions." },
              { id: "river", icon: "🚣", label: "Walk through the floodwater to cross the river." },
              { id: "home", icon: "🏠", label: "Stay in the house even after an evacuation order." },
            ].map((choice) => (
              <button
                key={choice.id}
                className={`rescue-choice ${rescueChoice === choice.id ? "selected" : ""}`}
                onClick={() => { setRescueChoice(choice.id); setRescueChecked(false); }}
              >
                <span>{choice.icon}</span>
                {choice.label}
              </button>
            ))}
          </div>
          <button
            className="rescue-check-button"
            disabled={!rescueChoice}
            onClick={() => setRescueChecked(true)}
          >
            Check my decision →
          </button>
          {rescueChecked && (
            <div className={`rescue-feedback ${rescueChoice === "high" ? "correct" : "try-again"}`}>
              {rescueChoice === "high"
                ? "Excellent decision! Move to higher ground and follow official evacuation instructions. Never walk or drive through floodwater."
                : "That choice is unsafe. During a flood, follow evacuation instructions and move to higher ground. Never walk or drive through floodwater."}
            </div>
          )}
        </div>
      </section>

      <div className="flood-wally-row">
        <Wally mood="concerned" label="Wally" interactive />
        <div className="flood-wally-bubble">
          {isFlooding
            ? "The water is rising! Remember, safety comes first. Follow evacuation instructions and stay away from floodwater!"
            : "Rain is important, but too much rain can make a river overflow. Let's learn how to stay safe!"}
        </div>
      </div>

      <div className="flood-takeaway">
        <span>🛟</span>
        <div>
          <strong>Remember: Stay alert, stay informed and stay safe.</strong>
          <p>Floods can affect homes, roads, crops, electricity, health and learning. Trees can help slow rainwater runoff. Follow official safety instructions before, during and after a flood.</p>
        </div>
      </div>

      {activeActivity !== null && (
        <div className="flood-modal-backdrop" onClick={closeActivity}>
          <div className="flood-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <button className="flood-modal-close" onClick={closeActivity} aria-label="Close">×</button>

            {activeActivity === 5 && (
              <div className="flood-activity-content">
                <span className="flood-modal-icon">🧩</span>
                <span className="flood-eyebrow">TEXTBOOK ACTIVITY 5</span>
                <h3>Match the Columns</h3>
                <p>Choose a flood problem, then select all the things it can affect. One problem may affect more than one thing.</p>

                <div className="matching-layout">
                  <div className="matching-problems">
                    <strong>Flood problem</strong>
                    {problems.map((problem) => (
                      <button
                        key={problem.id}
                        className={`matching-problem ${selectedProblem === problem.id ? "active" : ""}`}
                        onClick={() => { setSelectedProblem(problem.id); setCheckedMatches(false); }}
                      >
                        <span>{problem.icon}</span>{problem.label}
                        {(matches[problem.id] || []).length > 0 && <b>{matches[problem.id].length}</b>}
                      </button>
                    ))}
                  </div>
                  <div className="matching-effects">
                    <strong>What it affects</strong>
                    {effects.map((effect) => (
                      <button
                        key={effect.id}
                        className={`matching-effect ${(matches[selectedProblem] || []).includes(effect.id) ? "active" : ""}`}
                        onClick={() => toggleMatch(effect.id)}
                      >
                        <span>{effect.icon}</span>
                        {effect.label}
                        {(matches[selectedProblem] || []).includes(effect.id) && <b>✓</b>}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="matching-selected">
                  Matching: <strong>{problems.find((p) => p.id === selectedProblem)?.label}</strong>
                  <span>{(matches[selectedProblem] || []).length} effects selected</span>
                </div>
                <button className="flood-primary-button" onClick={checkMatches}>Check my matches</button>
                {checkedMatches && (
                  <div className="flood-activity-feedback">
                    <strong>{correctMatchCount}/7 problems matched correctly</strong>
                    <p>
                      {correctMatchCount === 7
                        ? "Wonderful! You understood how floods can affect different parts of life."
                        : "Keep trying! Check each problem carefully. Some problems can affect more than one thing."}
                    </p>
                  </div>
                )}
                <button className="flood-reset-button" onClick={() => { setMatches({}); setCheckedMatches(false); setSelectedProblem("dirty"); }}>
                  ↻ Reset activity
                </button>
              </div>
            )}

            {activeActivity === 6 && (
              <div className="flood-activity-content">
                <span className="flood-modal-icon">🛟</span>
                <span className="flood-eyebrow">TEXTBOOK ACTIVITY 6</span>
                <h3>Flood Safety Tips</h3>
                <p>Explore what we should do before, during and after a flood. Tap each tip as you learn it.</p>
                <div className="safety-stage-tabs">
                  {safetyStages.map((stage) => (
                    <button
                      key={stage.id}
                      className={`safety-stage-tab ${stage.color} ${safetyStage === stage.id ? "active" : ""}`}
                      onClick={() => setSafetyStage(stage.id)}
                    >
                      <span>{stage.icon}</span>{stage.title}
                    </button>
                  ))}
                </div>
                <div className={`safety-tip-list ${currentStage.color}`}>
                  {currentStage.tips.map((tip) => (
                    <button
                      key={tip.title}
                      className={`safety-tip ${completedTips.includes(tip.title) ? "completed" : ""}`}
                      onClick={() => toggleTip(tip.title)}
                    >
                      <span className="safety-tip-icon">{tip.icon}</span>
                      <span className="safety-tip-copy">
                        <strong>{tip.title}</strong>
                        <small>{tip.text}</small>
                      </span>
                      <span className="safety-tip-check">{completedTips.includes(tip.title) ? "✓" : "+"}</span>
                    </button>
                  ))}
                </div>
                <div className="safety-progress">
                  {completedTips.length} safety tips explored
                </div>
                <button className="flood-reset-button" onClick={() => setCompletedTips([])}>
                  ↻ Reset explored tips
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
