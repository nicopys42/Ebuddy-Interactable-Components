import React from "react";
import "./Chapter4.css";

import GreenSchool from "./activities/GreenSchool.jsx";
import WasteManagement from "./activities/WasteManagement.jsx";
import LetUsBeCool from "./activities/LetUsBeCool.jsx";
import DrippingWater from "./activities/DrippingWater.jsx";
import GreeneryAroundUs from "./activities/GreeneryAroundUs.jsx";
import TrafficSigns from "./activities/TrafficSigns.jsx";
import FireSafety from "./activities/FireSafety.jsx";
import WhatWeDoMatters from "./activities/WhatWeDoMatters.jsx";
const chapter4Topics = [
  {
    title: "Green School",
    subtitle: "Our Happy Place",
    icon: "🏫",
  },
  {
    title: "Waste Management",
    subtitle: "Reduce, Reuse and Recycle",
    icon: "♻️",
  },
  {
    title: "Let Us Be Cool!",
    subtitle: "Keeping Our Surroundings Cool",
    icon: "☀️",
  },
  {
    title: "Dripping Water",
    subtitle: "Every Drop Matters",
    icon: "💧",
  },
  {
    title: "Greenery Around Us",
    subtitle: "Caring for Plants and Trees",
    icon: "🌳",
  },
  {
    title: "Traffic Signs",
    subtitle: "Road Safety Around School",
    icon: "🚸",
  },
  {
    title: "Fire Safety",
    subtitle: "Learning to Stay Safe",
    icon: "🧯",
  },
  {
    title: "What We Do Matters!",
    subtitle: "Kindness, Respect and Responsibility",
    icon: "💚",
  },
];

function Chapter4({ activeTopic = 0 }) {
  const selectedTopic = chapter4Topics[activeTopic];

  if (!selectedTopic) {
    return (
      <div className="chapter4">
        <div className="chapter4-not-found">
          <span>🌱</span>
          <h2>Let's explore our happy school!</h2>
          <p>This learning adventure is not available yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chapter4">
      {activeTopic === 0 ? (
        <GreenSchool />
      ) : activeTopic === 1 ? (
        <WasteManagement />
      ) : activeTopic === 2 ? (
        <LetUsBeCool />
      ) : activeTopic === 3 ? (
        <DrippingWater />
      ) : activeTopic === 4 ? (
        <GreeneryAroundUs />
      ) : activeTopic === 5 ? (
        <TrafficSigns />
      ) : activeTopic === 6 ? (
        <FireSafety />
      ) : activeTopic === 7 ? (
        <WhatWeDoMatters />
      ) : (
        <div className="chapter4-placeholder">
          <div className="chapter4-placeholder-art">
            <span className="chapter4-placeholder-icon">
              {selectedTopic.icon}
            </span>
            <span className="chapter4-placeholder-sparkle sparkle-one">✦</span>
            <span className="chapter4-placeholder-sparkle sparkle-two">✧</span>
            <span className="chapter4-placeholder-sparkle sparkle-three">
              ✦
            </span>
          </div>

          <span className="chapter4-placeholder-label">
            CHAPTER 04 · COMING SOON
          </span>

          <h2>{selectedTopic.title}</h2>

          <p>{selectedTopic.subtitle}</p>

          <div className="chapter4-placeholder-message">
            <span>🌼</span>
            <div>
              <strong>Something exciting is growing!</strong>
              <p>
                This interactive learning adventure is being prepared. Come back
                soon to explore it!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Chapter4;
