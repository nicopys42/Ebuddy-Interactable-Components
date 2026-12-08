import React from "react";
import "./Chapter2.css";
import RiverJourney from "./activities/RiverJourney.jsx";

const topics = [
  "Where I Begin, Where I Flow",
  "The Life I Hold",
  "The Many Ways I Support Lives",
  "Dams – Storing My Water, Changing My Flow",
  "What Pollutes Me and Why It Matters",
  "When a River Floods",
  "When a River Runs Dry!",
];

export default function Chapter2({ activeTopic = 0 }) {
  return (
    <div className="chapter2-container">
      <div className="chapter2-heading">
        <span>CHAPTER 2 · LIFE AROUND US</span>
        <h1>Journey of a River 🌊</h1>
        <p>Follow the incredible journey of the Godavari!</p>
      </div>

      <div className="chapter2-topic-heading">
        <span>
          TOPIC {activeTopic + 1} OF {topics.length}
        </span>
        <h2>{topics[activeTopic]}</h2>
      </div>

      {activeTopic === 0 ? (
        <RiverJourney />
      ) : (
        <div className="chapter2-coming-soon">
          <h3>🌱 This topic is coming soon!</h3>
          <p>
            We're building this lesson with interactive activities and
            discoveries. Stay tuned!
          </p>
        </div>
      )}
    </div>
  );
}
