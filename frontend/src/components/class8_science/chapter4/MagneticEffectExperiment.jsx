import React, { useState } from 'react';
import './MagneticEffectExperiment.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

/** Qualitative model of Curiosity, chapter 4, activity 4.1. */
export default function MagneticEffectExperiment() {
  const [currentOn, setCurrentOn] = useState(false);
  const [reversed, setReversed] = useState(false);
  useObservation('field', currentOn && reversed,
    'Reverse the cell with the switch closed. Watch the compass.',
    'Reversing the current reverses its magnetic effect.');

  return (
    <section className="magnetic-effect" aria-labelledby="magnetic-effect-title">
      <div className="magnetic-effect-heading">
        <p className="magnetic-effect-kicker">ACTIVITY 4.1</p>
        <h2 id="magnetic-effect-title">Can electricity move a compass?</h2>
        <p>Close the switch, then tap the arrows above the cell to reverse it.</p>
      </div>

      <div className="magnetic-effect-stage">
        <svg
          viewBox="0 0 640 380"
          role="img"
          aria-label={currentOn
            ? `A compass lies beneath a straight wire. The switch is closed and the needle points ${reversed ? 'west' : 'east'} of north.`
            : 'A compass lies beneath a straight wire connected to a cell. The switch is open and the compass needle points north.'}
        >
          <title>Compass beneath a straight wire in a simple electric circuit</title>

          {/* The wires, cell and switch form a single series circuit. */}
          <path className="magnetic-effect-wire" d="M 105 310 H 70 V 55 H 325 V 258 H 550 V 310 H 500 M 450 310 H 155" />

          {/* Cardboard supports hold the straight wire just above the compass. */}
          <ellipse className="magnetic-effect-post-shadow" cx="325" cy="77" rx="13" ry="5" />
          <ellipse className="magnetic-effect-post-shadow" cx="325" cy="248" rx="13" ry="5" />
          <circle className="magnetic-effect-post" cx="325" cy="73" r="5" />
          <circle className="magnetic-effect-post" cx="325" cy="244" r="5" />

          <circle className="magnetic-effect-compass-shadow" cx="325" cy="163" r="73" />
          <circle className="magnetic-effect-compass-rim" cx="325" cy="158" r="70" />
          <circle className="magnetic-effect-compass-face" cx="325" cy="158" r="62" />
          <path className="magnetic-effect-compass-marks" d="M325 104 V111 M325 205 V212 M271 158 H278 M372 158 H379" />
          <text className="magnetic-effect-direction" x="325" y="99" textAnchor="middle">N</text>
          <text className="magnetic-effect-direction" x="325" y="231" textAnchor="middle">S</text>
          <text className="magnetic-effect-direction" x="245" y="163" textAnchor="middle">W</text>
          <text className="magnetic-effect-direction" x="405" y="163" textAnchor="middle">E</text>
          <g className={`magnetic-effect-needle${currentOn ? (reversed ? ' magnetic-effect-needle-reversed' : ' magnetic-effect-needle-on') : ''}`}>
            <path className="magnetic-effect-needle-north" d="M 325 117 L 332 158 L 325 164 L 318 158 Z" />
            <path className="magnetic-effect-needle-south" d="M 325 199 L 318 158 L 325 152 L 332 158 Z" />
            <circle className="magnetic-effect-pivot" cx="325" cy="158" r="4" />
          </g>

          {/* This wire is drawn on top of the compass to show its height. */}
          <path className="magnetic-effect-wire-shadow" d="M 328 75 V 245" />
          <path className={`magnetic-effect-straight-wire${currentOn ? ' magnetic-effect-straight-wire-on' : ''}`} d="M 325 73 V 244" />
          <path className="magnetic-effect-leader" d="M 335 94 L 400 68 H 459" />
          <text className="magnetic-effect-label" x="465" y="65">Wire above</text>
          <text className="magnetic-effect-label" x="465" y="82">the compass</text>

          <g transform={reversed ? 'translate(255 0) scale(-1 1)' : undefined}>
            <rect className="magnetic-effect-cell-shadow" x="103" y="297" width="55" height="28" rx="6" />
            <rect className="magnetic-effect-cell" x="100" y="293" width="55" height="28" rx="6" />
            <rect className="magnetic-effect-cell-end" x="100" y="293" width="16" height="28" rx="6" />
            <path className="magnetic-effect-cell-mark" d="M 104 306 H 111 M 107.5 302.5 V 309.5 M 143 306 H 150" />
          </g>
          <text className="magnetic-effect-label" x="127" y="348" textAnchor="middle">Cell</text>

          <circle className="magnetic-effect-contact" cx="450" cy="310" r="5" />
          <circle className="magnetic-effect-contact" cx="500" cy="310" r="5" />
          <line className="magnetic-effect-switch" x1="450" y1="310" x2={currentOn ? 500 : 495} y2={currentOn ? 310 : 285} />
          <text className="magnetic-effect-label" x="475" y="348" textAnchor="middle">Switch</text>
        </svg>
        <button
          type="button"
          className="magnetic-effect-flip"
          aria-label="Reverse the cell"
          aria-pressed={reversed}
          title="Reverse the cell"
          onClick={() => setReversed((value) => !value)}
        >
          <svg className="magnetic-effect-flip-icon" viewBox="0 0 28 24" aria-hidden="true" focusable="false">
            <path d="M 3 11 C 3 4, 20 3, 24 9 M 20 5 L 24 9 L 19 11" />
            <path d="M 25 13 C 25 20, 8 21, 4 15 M 8 19 L 4 15 L 9 13" />
          </svg>
        </button>
      </div>

      <div className="magnetic-effect-controls">
        <button
          type="button"
          className="magnetic-effect-button"
          aria-pressed={currentOn}
          onClick={() => setCurrentOn((on) => !on)}
        >
          {currentOn ? 'Open switch' : 'Close switch'}
        </button>
        <p className="magnetic-effect-observation" aria-live="polite">
          <strong>{currentOn ? 'Current on:' : 'Current off:'}</strong>{' '}
          {currentOn
            ? `The needle turns ${reversed ? 'west' : 'east'} of north. Reverse the cell to change its direction.`
            : 'The needle points in its original direction.'}
        </p>
      </div>
    </section>
  );
}
