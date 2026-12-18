import React, { useState } from "react";
import Chapter1 from "./chapters/chapter1/Chapter1.jsx";
import Chapter2 from "./chapters/chapter2/Chapter2.jsx";
import Chapter3 from "./chapters/chapter3/Chapter3.jsx";
import Chapter4 from "./chapters/chapter4/Chapter4.jsx";
import Chapter5 from "./chapters/chapter5/Chapter5.jsx";
import Chapter6 from "./chapters/chapter6/Chapter6.jsx";
import "./Class5.css";
const chapters = {
  chapter1: {
    title: "Chapter 1: Water – The Essence of Life",
    topics: [
      "Why is water important?",
      "Sources of water",
      "Different forms of water",
      "The water cycle",
      "Groundwater",
      "Freshwater habitats and conservation",
    ],
  },

  chapter2: {
    title: "Chapter 2: Journey of a River",
    topics: [
      "Where I Begin, Where I Flow",
      "The Life I Hold",
      "The Many Ways I Support Lives",
      "Dams – Storing My Water, Changing My Flow",
      "What Pollutes Me and Why It Matters",
      "When a River Floods",
      "When a River Runs Dry!",
    ],
  },
  chapter3: {
    title: "Chapter 3: The Mystery of Food",
    topics: [
      "The Forgotten Tiffin Box!",
      "Why Does Food Spoil?",
      "How Do We Preserve Food?",
      "Food Choices and Seasonal Foods",
      "Chew Right!",
      "Food in Our Body",
    ],
  },
  chapter4: {
    title: "Chapter 4: Our School — A Happy Place",
    topics: [
      "Green School",
      "Waste Management",
      "Let Us Be Cool!",
      "Dripping Water",
      "Greenery Around Us",
      "Traffic Signs",
      "Fire Safety",
      "What We Do Matters!",
    ],
  },
  chapter5: {
    title: "Chapter 5: Our Vibrant Country",
    topics: [
      "A Special Day in School – Republic Day",
      "Independence Day and the Constitution",
      "Finding India in Currency Notes",
      "National Symbols of India",
      "Languages of India",
      "Traditional Clothing and Headgears",
      "Indian Music and Dance Forms",
      "India's Heritage and Shared Identity",
      "Cultural Fair – Celebrating Unity in Diversity",
    ],
  },
  chapter6: {
    title: "Chapter 6: Some Unique Places",
    topics: [
      "Islands of India",
      "Life Beneath the Sea",
      "Sundarbans – Home of the Mangroves",
      "Northeast India",
      "Western Ghats",
      "Our Natural Heritage",
    ],
  },
};

function Class5() {
  const [selectedChapter, setSelectedChapter] = useState("");
  const [activeTopic, setActiveTopic] = useState(0);

  const currentTopics = selectedChapter ? chapters[selectedChapter].topics : [];

  function handleChapterChange(e) {
    setSelectedChapter(e.target.value);
    setActiveTopic(0);
  }

  function handleTopicChange(e) {
    setActiveTopic(Number(e.target.value));
  }

  return (
    <div className="class5-container">
      {/* Chapter and Topic Dropdowns */}
      <div className="class5-selectors">
        <div className="class5-chapter-selector">
          <label htmlFor="chapter-select">SELECT CHAPTER</label>

          <select
            id="chapter-select"
            value={selectedChapter}
            onChange={handleChapterChange}
          >
            <option value="">Choose a chapter</option>

            {Object.entries(chapters).map(([key, chapter]) => (
              <option key={key} value={key}>
                {chapter.title}
              </option>
            ))}
          </select>
        </div>

        <div className="class5-chapter-selector">
          <label htmlFor="topic-select">SELECT TOPIC</label>

          <select
            id="topic-select"
            value={activeTopic}
            onChange={handleTopicChange}
            disabled={!selectedChapter}
          >
            {!selectedChapter && (
              <option value={0}>Select a chapter first</option>
            )}

            {currentTopics.map((topic, index) => (
              <option key={index} value={index}>
                {index + 1}. {topic}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chapter Content */}
      {selectedChapter === "chapter1" && (
        <Chapter1 activeTopic={activeTopic} onTopicChange={setActiveTopic} />
      )}

      {selectedChapter === "chapter2" && <Chapter2 activeTopic={activeTopic} />}
      {selectedChapter === "chapter3" && <Chapter3 activeTopic={activeTopic} />}
      {selectedChapter === "chapter4" && <Chapter4 activeTopic={activeTopic} />}
      {selectedChapter === "chapter5" && <Chapter5 activeTopic={activeTopic} />}
      {selectedChapter === "chapter6" && <Chapter6 activeTopic={activeTopic} />}
      {!selectedChapter && (
        <div className="class5-empty-state">
          <h2>Welcome to Class 5! 🌍</h2>
          <p>Select a chapter above to begin your learning journey.</p>
        </div>
      )}
    </div>
  );
}

export default Class5;
