import React, { useState } from "react";
import { riverData } from "../data/riverData.js";
import RiverStageScene from "./RiverStageScene.jsx";

export default function RiverMap() {
  const [selected, setSelected] = useState("origin");

  const sections = [
    { id: "origin", label: "Origin" },
    { id: "states", label: "States" },
    { id: "tributaries", label: "Tributaries" },
    { id: "landmarks", label: "Landmarks" },
    { id: "destination", label: "Destination" },
  ];

  return (
    <section className="river-map-section" data-wally-section="river-map">
      <div className="river-section-heading">
        <span>EXPLORE THE MAP</span>
        <h2>Follow the Journey of Godavari 🗺️</h2>
        <p>Select each stop to discover more about the river's journey.</p>
      </div>

      <div className="river-map-layout">
        <div className="river-map-visual">
          <div className="river-map-title">
            <span>🌊</span>
            <strong>Godavari River Journey</strong>
          </div>

          <div className="river-route">
            {sections.map((section, index) => (
              <React.Fragment key={section.id}>
                <button
                  className={`river-route-stop ${
                    selected === section.id ? "active" : ""
                  }`}
                  onClick={() => setSelected(section.id)}
                >
                  <span className="river-route-number">{index + 1}</span>
                  <span>{section.label}</span>
                </button>

                {index !== sections.length - 1 && (
                  <div className="river-route-line" />
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="river-map-note">
            <span>💡</span>
            This is a learning route diagram, not a geographical map.
          </div>
        </div>

        <div className="river-map-details">
          <RiverStageScene selected={selected} />
        </div>
      </div>
    </section>
  );
}
