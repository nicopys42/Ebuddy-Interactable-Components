
import React, { useState } from "react";
import Chapter1 from "./chapters/chapter1/Chapter1.jsx";
import "./Class5.css";

function Class5() {
  const [selectedChapter, setSelectedChapter] = useState("");

  return (
    <div className="class5-container">
      <div className="class5-chapter-selector">
        <label htmlFor="chapter-select">SELECT CHAPTER</label>

        <select
          id="chapter-select"
          value={selectedChapter}
          onChange={(e) => setSelectedChapter(e.target.value)}
        >
          <option value="">Choose a chapter</option>
          <option value="chapter1">
            Chapter 1: Water – The Essence of Life
          </option>
        </select>
      </div>

      {selectedChapter === "chapter1" ? (
        <Chapter1 />
      ) : (
        <div className="class5-empty-state">
          <h2>Welcome to Class 5! 🌍</h2>
          <p>
            Select a chapter above to begin your learning journey.
          </p>
        </div>
      )}
    </div>
  );
}

export default Class5;
