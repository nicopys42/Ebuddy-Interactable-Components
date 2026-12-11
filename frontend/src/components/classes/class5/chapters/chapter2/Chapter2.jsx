import React from "react";
import "./Chapter2.css";
import RiverJourney from "./activities/RiverJourney.jsx";
import LifeIHold from "./activities/LifeIHold.jsx";
import LifeSupport from "./activities/LifeSupport.jsx";
import Dams from "./activities/Dams.jsx";
import Pollution from "./activities/Pollution.jsx";
import RiverFloods from "./activities/RiverFloods.jsx";
import RiverRunsDry from "./activities/RiverRunsDry.jsx";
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

      {activeTopic === 0 && <RiverJourney />}

      {activeTopic === 1 && <LifeIHold />}
      {activeTopic === 2 && <LifeSupport />}
      {activeTopic === 3 && <Dams />}
      {activeTopic === 4 && <Pollution />}
      {activeTopic === 5 && <RiverFloods />}
      {activeTopic === 6 && <RiverRunsDry />}
      {activeTopic > 6 && (
        <div className="chapter2-coming-soon">
          <h3>🌱 This topic is coming soon!</h3>
          <p>We're building this interactive lesson. Stay tuned!</p>
        </div>
      )}
    </div>
  );
}
