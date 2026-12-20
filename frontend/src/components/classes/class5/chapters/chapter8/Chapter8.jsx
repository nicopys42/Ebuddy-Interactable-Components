import React from "react";
import "./Chapter8.css";

import PatternsWithThreads from "./activities/PatternsWithThreads.jsx";
import TraditionsOfWeaving from "./activities/TraditionsOfWeaving.jsx";
import Spinning from "./activities/FromFibresToThreads.jsx";
import NaturalAndSyntheticFibres from "./activities/NaturalAndSyntheticFibres.jsx";
import CraftingWithNeedleAndThread from "./activities/CraftingWithNeedleAndThread.jsx";
import TraditionalEmbroidery from "./activities/TraditionalEmbroidery.jsx";
import RecycleCreateExhibit from "./activities/RecycleCreateExhibit.jsx"; // import RecycleCreateExhibit from "./activities/RecycleCreateExhibit.jsx";

const topics = [
  "Patterns with Threads",
  "Traditions of Weaving",
  "From Fibres to Threads – Spinning",
  "Natural and Synthetic Fibres",
  "Crafting with Needle and Thread",
  "Stitch and Decorate – Traditional Embroidery",
  "Recycle, Create and Exhibit",
];

function Chapter8({ activeTopic = 0 }) {
  const safeTopic = Math.min(
    Math.max(Number(activeTopic) || 0, 0),
    topics.length - 1,
  );

  const topic = topics[safeTopic];

  return (
    <div className="chapter8">
      <div className="chapter8-heading">
        <div className="chapter8-kicker">UNIT 4 · TEXTILES AND CRAFTS</div>

        <h1>Clothes: How Things are Made</h1>

        <p>
          Discover how fibres become threads, how fabrics are woven, and how
          creativity transforms cloth into beautiful designs.
        </p>

        <div className="chapter8-topic-progress">
          <span>YOUR EXPLORATION</span>
          <strong>
            TOPIC {safeTopic + 1} OF {topics.length}
          </strong>
        </div>

        <div className="chapter8-progress-track">
          <div
            style={{
              width: `${((safeTopic + 1) / topics.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {safeTopic === 0 && <PatternsWithThreads />}
      {safeTopic === 1 && <TraditionsOfWeaving />}
      {safeTopic === 2 && <Spinning />}
      {safeTopic === 3 && <NaturalAndSyntheticFibres />}
      {safeTopic === 4 && <CraftingWithNeedleAndThread />}
      {safeTopic === 5 && <TraditionalEmbroidery />}
      {safeTopic === 6 && <RecycleCreateExhibit />}
      {safeTopic > 6 && (
        <div className="chapter8-coming-soon">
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

export default Chapter8;
