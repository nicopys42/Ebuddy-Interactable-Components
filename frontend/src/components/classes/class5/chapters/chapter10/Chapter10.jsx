import React from "react";
import "./Chapter10.css";

import OneEarthConnections from "./activities/OneEarthConnections.jsx";
import NatureHasNoBoundaries from "./activities/NatureHasNoBoundaries.jsx";
import IndiasGiftsToWorld from "./activities/IndiasGiftsToWorld.jsx";
import FoodJourney from "./activities/FoodJourney.jsx";
import ThingsThatTravel from "./activities/ThingsThatTravel.jsx";
import OneEarthOneFamily from "./activities/OneEarthOneFamily.jsx";
const topics = [
  "One Earth, Many Connections",
  "Nature Has No Boundaries",
  "India's Gifts to the World",
  "Food: A Journey Across the World",
  "Things That Travel",
  "One Earth, One Family",
];

function Chapter10({ activeTopic = 0 }) {
  const topic = topics[activeTopic];

  return (
    <div className="chapter10">
      <div className="chapter10-heading">
        <div className="chapter10-kicker">UNIT 5 · OUR AMAZING PLANET</div>

        <h1>Earth — Our Shared Home</h1>

        <p>
          One planet, countless connections. Travel across the world and
          discover how people, animals, plants and ideas bring us together.
        </p>

        <div className="chapter10-topic-progress">
          <span>YOUR EXPLORATION</span>
          <strong>TOPIC {activeTopic + 1} OF 6</strong>
        </div>

        <div className="chapter10-progress-track">
          <div
            style={{
              width: `${((activeTopic + 1) / 6) * 100}%`,
            }}
          />
        </div>
      </div>

      {activeTopic === 0 && <OneEarthConnections />}

      {activeTopic === 1 && <NatureHasNoBoundaries />}
      {activeTopic === 2 && <IndiasGiftsToWorld />}
      {activeTopic === 3 && <FoodJourney />}
      {activeTopic === 4 && <ThingsThatTravel />}
      {activeTopic === 5 && <OneEarthOneFamily />}
      {activeTopic > 5 && (
        <div className="chapter10-coming-soon">
          <span>UP NEXT</span>

          <h2>{topic}</h2>

          <p>
            This learning experience is being prepared. Choose another topic
            from the topic dropdown.
          </p>
        </div>
      )}
    </div>
  );
}

export default Chapter10;
