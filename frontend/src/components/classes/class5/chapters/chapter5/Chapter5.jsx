import React from "react";
import RepublicDay from "./activities/RepublicDay.jsx";
import IndependenceConstitution from "./activities/IndependenceConstitution.jsx";
import CurrencyDetective from "./activities/CurrencyDetective.jsx";
import NationalSymbolQuest from "./activities/NationalSymbolQuest.jsx";
import LanguagesOfIndia from "./activities/LanguagesOfIndia.jsx";
import TraditionalClothing from "./activities/TraditionalClothing.jsx";
import IndianMusicDance from "./activities/IndianMusicDance.jsx";
import IndianHeritage from "./activities/IndianHeritage.jsx";
import CulturalFair from "./activities/CulturalFair.jsx";
const topics = [
  "A Special Day in School – Republic Day",
  "Independence Day and the Constitution",
  "Finding India in Currency Notes",
  "National Symbols of India",
  "Languages of India",
  "Traditional Clothing and Headgears",
  "Indian Music and Dance Forms",
  "India's Heritage and Shared Identity",
  "Cultural Fair – Celebrating Unity in Diversity",
];

function Chapter5({ activeTopic = 0 }) {
  const topic = topics[activeTopic];

  return (
    <div className="chapter5">
      <div className="chapter5-heading">
        <div className="chapter5-kicker">UNIT 3 · INCREDIBLE INDIA</div>

        <h1>Our Vibrant Country</h1>

        <p>
          Discover the colours, traditions, people and stories that make India
          special.
        </p>

        <div className="chapter5-topic-progress">
          <span>YOUR EXPLORATION</span>
          <strong>TOPIC {activeTopic + 1} OF 9</strong>
        </div>

        <div className="chapter5-progress-track">
          <div style={{ width: `${((activeTopic + 1) / 9) * 100}%` }} />
        </div>
      </div>

      {activeTopic === 0 && <RepublicDay />}

      {activeTopic === 1 && <IndependenceConstitution />}
      {activeTopic === 2 && <CurrencyDetective />}

      {activeTopic === 3 && <NationalSymbolQuest />}
      {activeTopic === 4 && <LanguagesOfIndia />}
      {activeTopic === 5 && <TraditionalClothing />}
      {activeTopic === 6 && <IndianMusicDance />}
      {activeTopic === 7 && <IndianHeritage />}
      {activeTopic === 8 && <CulturalFair />}
      {activeTopic > 8 && (
        <div className="chapter5-coming-soon">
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

export default Chapter5;
