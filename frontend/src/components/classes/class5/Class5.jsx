import React, { useState } from "react";
import Chapter1 from "./chapters/chapter1/Chapter1.jsx";
import Chapter2 from "./chapters/chapter2/Chapter2.jsx";
import Chapter3 from "./chapters/chapter3/Chapter3.jsx";
import Chapter4 from "./chapters/chapter4/Chapter4.jsx";
import Chapter5 from "./chapters/chapter5/Chapter5.jsx";
import Chapter6 from "./chapters/chapter6/Chapter6.jsx";
import Chapter7 from "./chapters/chapter7/Chapter7.jsx";
import Chapter8 from "./chapters/chapter8/Chapter8.jsx";
import Chapter9 from "./chapters/chapter9/Chapter9.jsx";
import Chapter10 from "./chapters/chapter10/Chapter10.jsx";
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
  chapter7: {
    title: "Chapter 7: Energy – How Things Work",
    topics: [
      "What Is Energy?",
      "Different Forms of Energy",
      "Energy from Food and Fuels",
      "Electricity in Our Daily Lives",
      "Energy from the Sun, Wind and Water",
      "Energy All Around Us – Save Energy!",
    ],
  },
  chapter8: {
    title: "Chapter 8: Clothes – How Things are Made",
    topics: [
      "Patterns with Threads",
      "Traditions of Weaving",
      "From Fibres to Threads – Spinning",
      "Natural and Synthetic Fibres",
      "Crafting with Needle and Thread",
      "Stitch and Decorate – Traditional Embroidery",
      "Recycle, Create and Exhibit",
    ],
  },
  chapter9: {
    title: "Chapter 9: Rhythms of Nature",
    topics: [
      "Changes Around Us",
      "Day and Night – The Earth's Rotation",
      "Observing Nature Through the Year",
      "Discovering the Six Seasons of India",
      "Celebrating Seasons",
    ],
  },
  chapter10: {
    title: "Chapter 10: Earth — Our Shared Home",
    topics: [
      "One Earth, Many Connections",
      "Nature Has No Boundaries",
      "India's Gifts to the World",
      "Food: A Journey Across the World",
      "Things That Travel",
      "One Earth, One Family",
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

  // Navigate from the Chapter 6 conclusion to Chapter 7
  function handleGoToChapter7() {
    setSelectedChapter("chapter7");
    setActiveTopic(0);
  }

  return (
    <div className="class5-container">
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

      {selectedChapter === "chapter1" && (
        <Chapter1 activeTopic={activeTopic} onTopicChange={setActiveTopic} />
      )}

      {selectedChapter === "chapter2" && <Chapter2 activeTopic={activeTopic} />}

      {selectedChapter === "chapter3" && <Chapter3 activeTopic={activeTopic} />}

      {selectedChapter === "chapter4" && <Chapter4 activeTopic={activeTopic} />}

      {selectedChapter === "chapter5" && <Chapter5 activeTopic={activeTopic} />}

      {selectedChapter === "chapter6" && (
        <Chapter6
          activeTopic={activeTopic}
          onGoToChapter7={handleGoToChapter7}
        />
      )}

      {selectedChapter === "chapter7" && <Chapter7 activeTopic={activeTopic} />}

      {selectedChapter === "chapter8" && <Chapter8 activeTopic={activeTopic} />}
      {selectedChapter === "chapter9" && <Chapter9 activeTopic={activeTopic} />}
      {selectedChapter === "chapter10" && (
        <Chapter10 activeTopic={activeTopic} />
      )}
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
