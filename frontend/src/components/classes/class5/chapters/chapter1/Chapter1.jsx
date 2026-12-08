import React, { useState } from "react";
import "./Chapter1.css";
import WaterImportance from "./activities/WaterImportance.jsx";
import WaterSources from "./activities/WaterSources.jsx";
import WaterForms from "./activities/WaterForms.jsx";
import WaterCycle from "./activities/WaterCycle.jsx";
import Groundwater from "./activities/Groundwater.jsx";
import FreshwaterHabitats from "./activities/FreshwaterHabitats.jsx";
const topics = [
  {
    title: "Why is water important?",
    content:
      "All living beings — people, animals, birds and plants — depend on freshwater to survive. It is essential for drinking, growing crops and daily activities.",
    question: "Why is freshwater important for living beings?",
    answer:
      "Freshwater is essential for survival, drinking, growing crops and supporting plant and animal life.",
  },
  {
    title: "Sources of water",
    content:
      "Water is found in different sources. These include rivers, lakes, ponds, glaciers and groundwater. Ocean water is salty.",
    question: "Can we directly drink ocean water?",
    answer:
      "No. Ocean water is salty and is not suitable for drinking directly.",
  },
  {
    title: "Different forms of water",
    content:
      "Water exists in three forms: solid (ice), liquid (water) and vapour (water vapour).",
    question: "What happens when ice is heated?",
    answer: "Ice melts and changes from solid water into liquid water.",
  },
  {
    title: "The water cycle",
    content:
      "The Sun's heat changes water into water vapour. As water vapour cools, it forms droplets and clouds. Water returns to Earth as rain, snow or hail.",
    question: "What provides the heat that drives the water cycle?",
    answer: "The Sun provides the heat that drives the water cycle.",
  },
  {
    title: "Groundwater",
    content:
      "Some rainwater seeps into the ground and helps recharge groundwater.",
    question: "How does rainwater reach groundwater?",
    answer: "Some rainwater seeps through the soil and collects underground.",
  },
  {
    title: "Freshwater habitats and conservation",
    content:
      "Freshwater habitats support plants and animals. Conserving water helps protect this important resource.",
    question: "Why should we conserve water?",
    answer:
      "Freshwater is limited and is essential for living beings, so we must use it wisely.",
  },
];

function Chapter1() {
  const [activeTopic, setActiveTopic] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const topic = topics[activeTopic];

  function changeTopic(index) {
    setActiveTopic(index);
    setShowAnswer(false);
  }

  return (
    <div className="chapter1-container">
      <div className="chapter1-heading">
        <span>CHAPTER 1 · LIFE AROUND US</span>
        <h1>Water – The Essence of Life 💧</h1>
        <p>Let's explore the wonderful world of water!</p>
      </div>

      <div className="chapter1-topic-list">
        {topics.map((item, index) => (
          <button
            key={item.title}
            className={
              activeTopic === index ? "chapter1-topic active" : "chapter1-topic"
            }
            onClick={() => changeTopic(index)}
          >
            {index + 1}. {item.title}
          </button>
        ))}
      </div>

      <div className="chapter1-lesson">
        <span>
          TOPIC {activeTopic + 1} OF {topics.length}
        </span>
        <h2>{topic.title}</h2>
        <p>{topic.content}</p>
        {activeTopic === 0 && <WaterImportance />}
        {activeTopic === 1 && <WaterSources />}
        {activeTopic === 2 && <WaterForms />}
        {activeTopic === 3 && <WaterCycle />}
        {activeTopic === 4 && <Groundwater />}
        {activeTopic === 5 && (
          <FreshwaterHabitats
            onRestartChapter={() => {
              setActiveTopic(0);
              setShowAnswer(false);
            }}
          />
        )}{" "}
        <div className="chapter1-question">
          <h3>🤔 Think about it!</h3>
          <p>{topic.question}</p>

          <button onClick={() => setShowAnswer((prev) => !prev)}>
            {showAnswer ? "Hide answer" : "Check your answer"}
          </button>

          {showAnswer && (
            <div className="chapter1-answer">
              <strong>Answer:</strong>
              <p>{topic.answer}</p>
            </div>
          )}
        </div>
        <div className="chapter1-navigation">
          <button
            disabled={activeTopic === 0}
            onClick={() => changeTopic(activeTopic - 1)}
          >
            Previous
          </button>

          <span>
            {activeTopic + 1} / {topics.length}
          </span>

          <button
            disabled={activeTopic === topics.length - 1}
            onClick={() => changeTopic(activeTopic + 1)}
          >
            Next topic
          </button>
        </div>
      </div>
    </div>
  );
}

export default Chapter1;
