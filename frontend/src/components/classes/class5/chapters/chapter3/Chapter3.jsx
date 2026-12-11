
import React from "react";
import ForgottenTiffin from "./activities/ForgottenTiffin.jsx";
import "./Chapter3.css";

const topics = [
  "The Forgotten Tiffin Box!",
  "Why Does Food Spoil?",
  "How Do We Preserve Food?",
  "Food Choices and Seasonal Foods",
  "Chew Right!",
  "Food in Our Body",
];

export default function Chapter3({ activeTopic = 0 }) {
  return (
    <div className="chapter3-container">
      <div className="chapter3-heading">
        <span>CHAPTER 3 · HEALTH AND WELL-BEING</span>
        <h1>The Mystery of Food 🔎</h1>
        <p>Become a food detective and uncover the science behind what we eat!</p>
      </div>

      <div className="chapter3-topic-heading">
        <span>TOPIC {activeTopic + 1} OF {topics.length}</span>
        <h2>{topics[activeTopic]}</h2>
      </div>

      {activeTopic === 0 && <ForgottenTiffin />}

      {activeTopic > 0 && (
        <div className="chapter3-coming-soon">
          <h3>🔎 New case files are being prepared!</h3>
          <p>More food mysteries will be available soon.</p>
        </div>
      )}
    </div>
  );
}
