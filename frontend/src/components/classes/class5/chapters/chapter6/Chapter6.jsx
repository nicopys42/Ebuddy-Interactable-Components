import React from "react";
import "./Chapter6.css";

import IslandsOfIndia from "./activities/IslandsOfIndia.jsx";
import LifeBeneathTheSea from "./activities/LifeBeneathTheSea.jsx";
import SundarbansMangroves from "./activities/SundarbansMangroves.jsx";
import NortheastIndia from "./activities/NortheastIndia.jsx";
import WesternGhats from "./activities/WesternGhats.jsx";
const chapterTopics = [
  "Islands of India",
  "Life Beneath the Sea",
  "Sundarbans – Home of the Mangroves",
  "Northeast India",
  "Western Ghats",
  "Our Natural Heritage",
];

export default function Chapter6({ activeTopic = 0 }) {
  const topicComponents = [
    <IslandsOfIndia key="islands" />,
    <LifeBeneathTheSea key="marine" />,
    <SundarbansMangroves key="sundarbans" />,
    <NortheastIndia key="northeast" />,
    <WesternGhats key="western-ghats" />,
    <ComingSoon title="Our Natural Heritage" key="heritage" />,
  ];

  const safeTopic = Math.min(
    Math.max(Number(activeTopic) || 0, 0),
    chapterTopics.length - 1,
  );

  return (
    <div className="chapter6-container">
      <div className="chapter6-heading">
        <div className="chapter6-eyebrow">CLASS 5 • OUR WONDROUS WORLD</div>
        <h1>Some Unique Places</h1>
        <p>
          Travel across India and discover the wonderful places, plants, animals
          and people that make our country unique.
        </p>

        <div className="chapter6-progress">
          <div className="chapter6-progress-track">
            <div
              className="chapter6-progress-fill"
              style={{
                width: `${((safeTopic + 1) / chapterTopics.length) * 100}%`,
              }}
            />
          </div>
          <span>
            Journey stop {safeTopic + 1} of {chapterTopics.length}
          </span>
        </div>
      </div>

      <div className="chapter6-topic-label">
        <span>YOUR CURRENT DESTINATION</span>
        <h2>{chapterTopics[safeTopic]}</h2>
      </div>

      <div className="chapter6-activity">{topicComponents[safeTopic]}</div>
    </div>
  );
}

function ComingSoon({ title }) {
  return (
    <div className="chapter6-coming-soon">
      <span>UP NEXT ON OUR JOURNEY</span>
      <h2>{title}</h2>
      <p>This learning destination is being prepared.</p>
    </div>
  );
}
