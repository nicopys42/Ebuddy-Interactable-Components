import React from "react";
import "./Chapter9.css";

import ChangesAroundUs from "./activities/ChangesAroundUs.jsx";
import DayAndNight from "./activities/DayAndNight.jsx";
import ObservingNatureThroughYear from "./activities/ObservingNatureThroughYear.jsx";
import DiscoveringSixSeasons from "./activities/DiscoveringSixSeasons.jsx";
import CelebratingSeasons from "./activities/CelebratingSeasons.jsx";
const topics = [
  "Changes Around Us",
  "Day and Night – The Earth's Rotation",
  "Observing Nature Through the Year",
  "Discovering the Six Seasons of India",
  "Celebrating Seasons",
];

function Chapter9({ activeTopic = 0 }) {
  const safeTopic = Math.min(
    Math.max(Number(activeTopic) || 0, 0),
    topics.length - 1,
  );

  const topic = topics[safeTopic];

  return (
    <div className="chapter9">
      <div className="chapter9-heading">
        <div className="chapter9-kicker">UNIT 4 · RHYTHMS OF NATURE</div>

        <h1>Rhythms of Nature</h1>

        <p>
          Explore the changes around us, discover the rhythms of day and night,
          and understand the changing seasons.
        </p>

        <div className="chapter9-topic-progress">
          <span>YOUR EXPLORATION</span>
          <strong>
            TOPIC {safeTopic + 1} OF {topics.length}
          </strong>
        </div>

        <div className="chapter9-progress-track">
          <div
            style={{
              width: `${((safeTopic + 1) / topics.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {safeTopic === 0 && <ChangesAroundUs />}
      {safeTopic === 1 && <DayAndNight />}
      {safeTopic === 2 && <ObservingNatureThroughYear />}
      {safeTopic === 3 && <DiscoveringSixSeasons />}
      {safeTopic === 4 && <CelebratingSeasons />}
      {safeTopic === 5 && (
        <div className="chapter9-coming-soon">
          <span>UP NEXT</span>
          <h2>{topic}</h2>
          <p>
            This interactive learning experience is being prepared. Choose
            another topic from the topic dropdown.
          </p>
        </div>
      )}
    </div>
  );
}

export default Chapter9;
