import React, { useState } from 'react';
import './ElectromagnetExperiment.css';

/** A qualitative illustration of the experiment in Curiosity, chapter 4. */
export default function ElectromagnetExperiment() {
  const [currentOn, setCurrentOn] = useState(false);

  return (
    <section className="electromagnet-experiment" aria-labelledby="electromagnet-title">
      <div className="electromagnet-heading">
        <span className="electromagnet-eyebrow">CLASS 8 SCIENCE · ELECTRICITY</span>
        <h2 id="electromagnet-title">Can electricity make a magnet?</h2>
        <p>Close the switch and watch what happens to the iron clips.</p>
      </div>

      <div className="electromagnet-scene">
        <svg
          viewBox="0 0 640 340"
          role="img"
          aria-label={currentOn
            ? 'The switch is closed. Current flows through a coil around an iron nail and the clips are attracted to it.'
            : 'The switch is open. No current flows through the coil and the iron clips rest below the nail.'}
        >
          {/* A single series circuit, interrupted by the switch. */}
          <path className="electromagnet-wire" d="M 134 265 H 82 V 125 H 183 M 457 125 H 558 V 265 H 500 M 451 265 H 153" />

          {/* Cell: long plate is positive. */}
          <line className="electromagnet-cell" x1="134" y1="248" x2="134" y2="282" />
          <line className="electromagnet-cell" x1="153" y1="254" x2="153" y2="276" />
          <text className="electromagnet-symbol" x="125" y="236">+</text>
          <text className="electromagnet-symbol" x="158" y="236">−</text>
          <text className="electromagnet-label" x="143" y="309" textAnchor="middle">Cell</text>

          {/* Iron core and the insulated wire around it. */}
          <path className="electromagnet-nail" d="M 194 112 H 434 L 457 125 L 434 138 H 194 Z" />
          <rect className="electromagnet-nail-head" x="185" y="104" width="11" height="42" rx="3" />
          <path
            className="electromagnet-winding"
            d={`M 183 125 H 200 ${Array.from({ length: 9 }, (_, index) => {
              const x = 200 + index * 25;
              return `C ${x - 9} 92, ${x + 9} 92, ${x + 9} 125 C ${x + 9} 158, ${x - 9} 158, ${x + 25} 125`;
            }).join(' ')} H 457`}
          />
          <text className="electromagnet-label" x="320" y="63" textAnchor="middle">Insulated wire around an iron nail</text>

          <g className="electromagnet-clips" transform={currentOn ? 'translate(458 137)' : 'translate(476 190)'}>
            <path d="M 3 2 l 12 10 a 6 6 0 0 1 -8 9 l -11 -10 a 4 4 0 0 1 5 -6 l 10 9" />
            <path d="M 4 19 l 12 10 a 6 6 0 0 1 -8 9 l -11 -10 a 4 4 0 0 1 5 -6 l 10 9" />
            <path d="M 2 36 l 12 10 a 6 6 0 0 1 -8 9 l -11 -10 a 4 4 0 0 1 5 -6 l 10 9" />
          </g>
          <text className="electromagnet-label" x="535" y="207" textAnchor="middle">Iron clips</text>

          {/* The blade meets the second contact only in the closed state. */}
          <circle className="electromagnet-contact" cx="451" cy="265" r="4" />
          <circle className="electromagnet-contact" cx="500" cy="265" r="4" />
          <line className="electromagnet-switch" x1="451" y1="265" x2={currentOn ? 500 : 491} y2={currentOn ? 265 : 239} />
          <text className="electromagnet-label" x="476" y="309" textAnchor="middle">Switch</text>
        </svg>
      </div>

      <div className="electromagnet-controls">
        <button type="button" className="electromagnet-button" aria-pressed={currentOn} onClick={() => setCurrentOn((on) => !on)}>
          {currentOn ? 'Open switch' : 'Close switch'}
        </button>
        <p className="electromagnet-observation" aria-live="polite">
          <strong>{currentOn ? 'Switch closed:' : 'Switch open:'}</strong>{' '}
          {currentOn
            ? 'Current flows through the coil, and the nail attracts the clips.'
            : 'The current stops, and the clips fall away.'}
        </p>
      </div>
      <p className="electromagnet-caption">A simplified model of an electromagnet. Inspired by Activity 4.2 in <em>Curiosity</em>, Chapter 4.</p>
    </section>
  );
}
