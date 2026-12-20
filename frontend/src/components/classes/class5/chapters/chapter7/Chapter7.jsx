import React from "react";
import "./Chapter7.css";
import WhatIsEnergy from "./activities/WhatIsEnergy.jsx";
import SourcesOfEnergy from "./activities/SourcesOfEnergy.jsx";
import EnergyFromFoodAndFuel from "./activities/EnergyFromFoodAndFuel.jsx";
import Electricity from "./activities/Electricity.jsx";
import EnergyFromSunWindWater from "./activities/EnergyFromSunWindWater.jsx";
import EnergyAllAroundUs from "./activities/EnergyAllAroundUs.jsx";

const chapterTopics = [
  "What Is Energy?",
  "Sources of Energy",
  "Energy from Food and Fuel",
  "Electricity",
  "Energy from the Sun, Wind and Water",
  "Energy All Around Us",
];

function DemoActivity({ title, description, number }) {
  return (
    <div className="chapter7-demo">
      <div className="chapter7-demo-visual">
        <div className="energy-orbit orbit-one" />
        <div className="energy-orbit orbit-two" />
        <div className="energy-core">
          <span>{number}</span>
        </div>
        <div className="energy-particle particle-one" />
        <div className="energy-particle particle-two" />
        <div className="energy-particle particle-three" />
      </div>

      <div className="chapter7-demo-content">
        <span className="chapter7-demo-label">LEARNING ACTIVITY {number}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="chapter7-demo-hint">
          Interactive learning activity coming next
        </div>
      </div>
    </div>
  );
}

export default function Chapter7({ activeTopic = 0 }) {
  const safeTopic = Math.min(
    Math.max(Number(activeTopic) || 0, 0),
    chapterTopics.length - 1,
  );

  const topicDescriptions = [
    "Explore what energy is and how it makes things move, produce sound, give light, and change temperature.",
    "Discover the different sources of energy around us, including the Sun, wind, water and food.",
    "Understand how humans and animals get energy from food and how fuels help vehicles and cooking.",
    "Explore how electricity powers appliances, machines, lights and many things in our daily lives.",
    "Discover how sunlight, moving air and flowing water can be used as sources of energy.",
    "Connect energy to everyday activities and learn why we should save energy and choose cleaner sources.",
  ];

  return (
    <div className="chapter7-container">
      <div className="chapter7-heading">
        <div className="chapter7-eyebrow">CLASS 5 • OUR WONDROUS WORLD</div>

        <h1>Energy — How Things Work</h1>

        <p>
          Discover the energy that makes our world active and alive. Explore how
          things move, shine, make sounds and do work!
        </p>

        <div className="chapter7-progress">
          <div className="chapter7-progress-track">
            <div
              className="chapter7-progress-fill"
              style={{
                width: `${((safeTopic + 1) / chapterTopics.length) * 100}%`,
              }}
            />
          </div>

          <span>
            Learning stop {safeTopic + 1} of {chapterTopics.length}
          </span>
        </div>
      </div>

      <div className="chapter7-topic-label">
        <span>YOUR CURRENT LEARNING STOP</span>
        <h2>{chapterTopics[safeTopic]}</h2>
      </div>

      <div className="chapter7-activity">
        {safeTopic === 0 ? (
          <WhatIsEnergy />
        ) : safeTopic === 1 ? (
          <SourcesOfEnergy />
        ) : safeTopic === 2 ? (
          <EnergyFromFoodAndFuel />
        ) : safeTopic === 3 ? (
          <Electricity />
        ) : safeTopic === 4 ? (
          <EnergyFromSunWindWater />
        ) : safeTopic === 5 ? (
          <EnergyAllAroundUs />
        ) : (
          <DemoActivity
            title={chapterTopics[safeTopic]}
            description={topicDescriptions[safeTopic]}
            number={safeTopic + 1}
          />
        )}
      </div>
    </div>
  );
}
